import React, { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  Bloom,
  DepthOfField,
  EffectComposer,
  N8AO,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import type { SceneId } from '../schema/timeline.schema';

export interface StudioPostProcessingConfig {
  enabled: boolean;
  toneMappingExposure: number;
  aoRadius: number;
  aoIntensity: number;
  bloomThreshold: number;
  bloomSmoothing: number;
  bloomIntensity: number;
  vignetteOffset: number;
  defaultVignetteDarkness: number;
}

const BASELINE_POST_PROCESSING: Omit<StudioPostProcessingConfig, 'enabled'> = {
  toneMappingExposure: 0.85,
  aoRadius: 0.38,
  aoIntensity: 1.55,
  bloomThreshold: 1.8,
  bloomSmoothing: 0.15,
  bloomIntensity: 0.2,
  vignetteOffset: 0.25,
  defaultVignetteDarkness: 0.35,
};

export const STAGE_POST_PROCESSING_CONFIGS: Record<SceneId, StudioPostProcessingConfig> = {
  stage_warteg: {
    enabled: true,
    toneMappingExposure: 0.95,
    aoRadius: 0.34,
    aoIntensity: 1.78,
    bloomThreshold: 1.32,
    bloomSmoothing: 0.24,
    bloomIntensity: 0.28,
    vignetteOffset: 0.28,
    defaultVignetteDarkness: 0.26,
  },
  kasir_minimarket: {
    enabled: false,
    ...BASELINE_POST_PROCESSING,
  },
  luar_minimarket: {
    enabled: false,
    ...BASELINE_POST_PROCESSING,
  },
  barbershop: {
    enabled: true,
    ...BASELINE_POST_PROCESSING,
    toneMappingExposure: 0.9,
    aoIntensity: 1.45,
    bloomThreshold: 1.65,
    bloomIntensity: 0.22,
    defaultVignetteDarkness: 0.28,
  },
  stage_kafe: {
    enabled: true,
    ...BASELINE_POST_PROCESSING,
  },
  stage_kosan: {
    enabled: true,
    toneMappingExposure: 0.96,
    aoRadius: 0.34,
    aoIntensity: 1.85,
    bloomThreshold: 1.25,
    bloomSmoothing: 0.25,
    bloomIntensity: 0.32,
    vignetteOffset: 0.28,
    defaultVignetteDarkness: 0.32,
  },
};

export interface StudioDofSpec {
  enabled: boolean;
  target: [number, number, number];
  bokehScale: number;
  focusRange: number;
}

export interface StudioPostProcessingProps {
  scene: SceneId;
  vignetteDarkness?: number;
  dof?: StudioDofSpec;
}

/**
 * Reusable per-stage post-processing & shadow precision pipeline:
 * - PCFSoftShadowMap on WebGLRenderer with calibrated exposure (0.85)
 * - MSAA 4x EffectComposer
 * - N8AO contact & crevice ambient occlusion
 * - DepthOfField disabled by default so stylized/blocky characters stay crisp
 * - Strict Bloom (threshold 1.8, intensity 0.2) to avoid face/plate bleed
 * - Vignette + ACES Filmic ToneMapping as final pass
 */
export const StudioPostProcessing: React.FC<StudioPostProcessingProps> = ({
  scene,
  vignetteDarkness,
  dof,
}) => {
  const { gl } = useThree();
  const config = STAGE_POST_PROCESSING_CONFIGS[scene];

  useEffect(() => {
    if (!config.enabled) return;
    const prevShadowType = gl.shadowMap.type;
    const prevExposure = gl.toneMappingExposure;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.shadowMap.needsUpdate = true;
    gl.toneMappingExposure = config.toneMappingExposure;

    return () => {
      gl.shadowMap.type = prevShadowType;
      gl.shadowMap.needsUpdate = true;
      gl.toneMappingExposure = prevExposure;
    };
  }, [gl, config.enabled, config.toneMappingExposure]);

  if (!config.enabled) return null;

  return (
    <EffectComposer multisampling={4}>
      <N8AO
        aoRadius={config.aoRadius}
        intensity={config.aoIntensity}
        distanceFalloff={0.8}
        quality="medium"
      />
      {dof?.enabled ? (
        <DepthOfField
          target={dof.target}
          worldFocusRange={dof.focusRange}
          bokehScale={dof.bokehScale}
        />
      ) : (
        <></>
      )}
      <Bloom
        mipmapBlur
        luminanceThreshold={config.bloomThreshold}
        luminanceSmoothing={config.bloomSmoothing}
        intensity={config.bloomIntensity}
      />
      <Vignette
        offset={config.vignetteOffset}
        darkness={vignetteDarkness ?? config.defaultVignetteDarkness}
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
};
