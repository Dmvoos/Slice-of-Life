import React, { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { continueRender, delayRender, staticFile } from 'remotion';
import type { LightingPresetId, SceneId } from '../schema/timeline.schema';
import { getKosanProceduralHdri, getWartegProceduralHdri } from './pbrTextures';

let rectAreaUniformsInitialized = false;

export interface StudioSoftboxSpec {
  position: [number, number, number];
  lookAt: [number, number, number];
  width: number;
  height: number;
  intensity: number;
  color: string;
}

export interface StudioEnvConfig {
  enabled: boolean;
  hdriPath?: string;
  proceduralHdri?: 'golden_hour' | 'night' | 'warteg_warm' | 'warteg_tense';
  environmentIntensity: number;
  keySoftbox?: StudioSoftboxSpec;
  accentSoftbox?: StudioSoftboxSpec;
}

export const STAGE_STUDIO_ENV_CONFIGS: Record<SceneId, StudioEnvConfig> = {
  stage_warteg: {
    enabled: true,
    proceduralHdri: 'warteg_warm',
    environmentIntensity: 0.42,
    keySoftbox: {
      position: [-3.02, 1.88, 0.72],
      lookAt: [0.32, 0.92, -0.32],
      width: 2.35,
      height: 1.55,
      intensity: 1.85,
      color: '#FFE0AE',
    },
    accentSoftbox: {
      position: [2.25, 2.58, 1.75],
      lookAt: [-0.15, 0.98, -0.62],
      width: 2.35,
      height: 1.35,
      intensity: 0.78,
      color: '#CFE6FF',
    },
  },
  kasir_minimarket: {
    enabled: false,
    environmentIntensity: 0.30,
  },
  luar_minimarket: {
    enabled: false,
    environmentIntensity: 0.30,
  },
  barbershop: {
    enabled: true,
    hdriPath: 'assets/hdri/warteg_studio.hdr',
    environmentIntensity: 0.34,
    keySoftbox: {
      position: [-2.65, 2.25, 0.35],
      lookAt: [0.15, 1.10, -0.55],
      width: 2.6,
      height: 1.55,
      intensity: 1.48,
      color: '#FFF9EC',
    },
    accentSoftbox: {
      position: [0.15, 2.62, 1.85],
      lookAt: [0.05, 1.15, -0.55],
      width: 2.35,
      height: 1.25,
      intensity: 1.28,
      color: '#F5FAFF',
    },
  },
  stage_kafe: {
    enabled: true,
    hdriPath: 'assets/hdri/warteg_studio.hdr',
    environmentIntensity: 0.30,
    keySoftbox: {
      position: [1.55, 2.55, 1.35],
      lookAt: [0, 0.96, -0.35],
      width: 2.4,
      height: 1.35,
      intensity: 1.35,
      color: '#FFF2DE',
    },
    accentSoftbox: {
      position: [0, 1.85, -1.05],
      lookAt: [0, 1.0, -1.05],
      width: 2.1,
      height: 0.5,
      intensity: 1.45,
      color: '#FFF6E6',
    },
  },
  stage_kosan: {
    enabled: true,
    proceduralHdri: 'golden_hour',
    environmentIntensity: 0.38,
    keySoftbox: {
      position: [-3.02, 1.76, -0.85],
      lookAt: [0.35, 0.82, -0.45],
      width: 2.05,
      height: 1.45,
      intensity: 1.72,
      color: '#FFB462',
    },
    accentSoftbox: {
      position: [2.45, 2.65, 2.35],
      lookAt: [-0.25, 1.05, -0.95],
      width: 2.2,
      height: 1.4,
      intensity: 0.56,
      color: '#9EC6FF',
    },
  },
};

interface StudioEnvProps {
  scene: SceneId;
  lighting?: LightingPresetId;
  nightMode?: boolean;
}

/**
 * Reusable per-stage Studio Environment (HDRI IBL via RGBELoader or zero-XHR
 * procedural HalfFloat HDRI + PMREMGenerator) and dual studio softbox RectAreaLights.
 */
export const StudioEnv: React.FC<StudioEnvProps> = ({
  scene: sceneId,
  lighting,
  nightMode = false,
}) => {
  const { gl, scene } = useThree();
  const config = STAGE_STUDIO_ENV_CONFIGS[sceneId];
  const keySoftboxRef = useRef<THREE.RectAreaLight>(null);
  const accentSoftboxRef = useRef<THREE.RectAreaLight>(null);

  const isNightKosan = sceneId === 'stage_kosan' && (lighting === 'night_kosan' || nightMode);
  const isTenseWarteg =
    sceneId === 'stage_warteg' &&
    (lighting === 'tense_dilemma' ||
      lighting === 'panic_peak' ||
      lighting === 'dramatic_spotlight' ||
      lighting === 'panic_red_pulse');

  const resolvedProceduralHdri =
    config.proceduralHdri !== undefined
      ? isNightKosan
        ? 'night'
        : isTenseWarteg
          ? 'warteg_tense'
          : config.proceduralHdri
      : undefined;
  const resolvedEnvIntensity = isNightKosan
    ? 0.24
    : isTenseWarteg
      ? config.environmentIntensity * 0.72
      : config.environmentIntensity;

  useEffect(() => {
    if (!config.enabled) return;
    if (!rectAreaUniformsInitialized) {
      RectAreaLightUniformsLib.init();
      rectAreaUniformsInitialized = true;
    }
  }, [config.enabled]);

  useEffect(() => {
    if (!config.enabled) return;
    if (keySoftboxRef.current && config.keySoftbox) {
      keySoftboxRef.current.lookAt(...config.keySoftbox.lookAt);
    }
    if (accentSoftboxRef.current && config.accentSoftbox) {
      accentSoftboxRef.current.lookAt(...config.accentSoftbox.lookAt);
    }
  }, [config.enabled, config.keySoftbox, config.accentSoftbox]);

  useEffect(() => {
    if (!config.enabled) return;

    // Fast zero-XHR in-memory procedural HDRI path (works in Remotion AND file:// index.html)
    if (resolvedProceduralHdri) {
      const pmremGenerator = new THREE.PMREMGenerator(gl);
      pmremGenerator.compileEquirectangularShader();
      const hdrTex =
        resolvedProceduralHdri === 'warteg_warm'
          ? getWartegProceduralHdri('warm_day')
          : resolvedProceduralHdri === 'warteg_tense'
            ? getWartegProceduralHdri('tense')
            : getKosanProceduralHdri(resolvedProceduralHdri);
      const envRT = pmremGenerator.fromEquirectangular(hdrTex);
      scene.environment = envRT.texture;
      scene.environmentIntensity = resolvedEnvIntensity;
      pmremGenerator.dispose();
      return () => {
        if (scene.environment === envRT.texture) {
          scene.environment = null;
        }
        envRT.dispose();
      };
    }

    if (!config.hdriPath) return;

    let cancelled = false;
    let envRT: THREE.WebGLRenderTarget | null = null;
    let hdrTex: THREE.DataTexture | null = null;
    const handle = delayRender(`studio-hdri-${sceneId}`);

    const pmremGenerator = new THREE.PMREMGenerator(gl);
    pmremGenerator.compileEquirectangularShader();

    const loader = new RGBELoader();
    loader.load(
      staticFile(config.hdriPath),
      (texture) => {
        if (cancelled) {
          texture.dispose();
          pmremGenerator.dispose();
          continueRender(handle);
          return;
        }
        hdrTex = texture;
        texture.mapping = THREE.EquirectangularReflectionMapping;
        envRT = pmremGenerator.fromEquirectangular(texture);
        scene.environment = envRT.texture;
        scene.environmentIntensity = resolvedEnvIntensity;
        pmremGenerator.dispose();
        continueRender(handle);
      },
      undefined,
      (err) => {
        console.warn(`[StudioEnv] Failed to load ${config.hdriPath}:`, err);
        pmremGenerator.dispose();
        continueRender(handle);
      },
    );

    return () => {
      cancelled = true;
      if (scene.environment === envRT?.texture) {
        scene.environment = null;
      }
      envRT?.dispose();
      hdrTex?.dispose();
    };
  }, [gl, scene, sceneId, config.enabled, config.hdriPath, resolvedProceduralHdri, resolvedEnvIntensity]);

  if (!config.enabled) return null;

  const keyIntensity = isNightKosan
    ? (config.keySoftbox?.intensity ?? 1) * 0.14
    : isTenseWarteg
      ? (config.keySoftbox?.intensity ?? 1) * 0.62
      : (config.keySoftbox?.intensity ?? 1);
  const keyColor = isNightKosan
    ? '#4F74B8'
    : isTenseWarteg
      ? '#C8DEFF'
      : config.keySoftbox?.color ?? '#FFF2DE';

  return (
    <>
      {config.keySoftbox && (
        <rectAreaLight
          ref={keySoftboxRef}
          position={config.keySoftbox.position}
          width={config.keySoftbox.width}
          height={config.keySoftbox.height}
          intensity={keyIntensity}
          color={keyColor}
        />
      )}
      {config.accentSoftbox && (
        <rectAreaLight
          ref={accentSoftboxRef}
          position={config.accentSoftbox.position}
          width={config.accentSoftbox.width}
          height={config.accentSoftbox.height}
          intensity={isNightKosan ? config.accentSoftbox.intensity * 0.45 : config.accentSoftbox.intensity}
          color={config.accentSoftbox.color}
        />
      )}
    </>
  );
};
