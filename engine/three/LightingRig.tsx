import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Easing, interpolate } from 'remotion';
import type { LightingPresetId, SceneId } from '../schema/timeline.schema';

export interface MoodLightSpec {
  ambientIntensity: number;
  ambientColor: string;
  hemiIntensity: number;
  hemiSkyColor: string;
  hemiGroundColor: string;
  keyIntensity: number;
  keyColor: string;
  rimIntensity: number;
  rimColor: string;
  spotIntensity: number;
  spotColor: string;
  frontFillIntensity: number;
  frontFillColor: string;
  aisleFillIntensity: number;
  bounceIntensity: number;
  bounceColor: string;
  isOutdoor: boolean;
  isPhoneGlow: boolean;
}

export const MOOD_LIGHTING_PRESETS: Record<LightingPresetId, MoodLightSpec> = {
  bright_minimarket: {
    ambientIntensity: 0.9,
    ambientColor: '#FFFBF4',
    hemiIntensity: 0.72,
    hemiSkyColor: '#FFF7EA',
    hemiGroundColor: '#423D38',
    keyIntensity: 1.65,
    keyColor: '#FFF8EE',
    rimIntensity: 1.25,
    rimColor: '#F0F7FF',
    spotIntensity: 0,
    spotColor: '#EEF5FF',
    frontFillIntensity: 0.56,
    frontFillColor: '#FFF6EA',
    aisleFillIntensity: 1.15,
    bounceIntensity: 0.65,
    bounceColor: '#B8E2F8',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  warm_warteg: {
    ambientIntensity: 0.62,
    ambientColor: '#FFF3DF',
    hemiIntensity: 0.56,
    hemiSkyColor: '#B8DAFF',
    hemiGroundColor: '#724D2E',
    keyIntensity: 2.32,
    keyColor: '#FFDAA0',
    rimIntensity: 0.72,
    rimColor: '#B2D6FF',
    spotIntensity: 0,
    spotColor: '#FFEBD0',
    frontFillIntensity: 0.44,
    frontFillColor: '#FFF4E2',
    aisleFillIntensity: 0,
    bounceIntensity: 1.05,
    bounceColor: '#FFD594',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  warm_kafe: {
    ambientIntensity: 0.82,
    ambientColor: '#FFF6EA',
    hemiIntensity: 0.66,
    hemiSkyColor: '#FFEEDB',
    hemiGroundColor: '#4A3B31',
    keyIntensity: 1.68,
    keyColor: '#FFF2DF',
    rimIntensity: 1.24,
    rimColor: '#D6ECFF',
    spotIntensity: 0,
    spotColor: '#FFEED9',
    frontFillIntensity: 0.58,
    frontFillColor: '#FFF4E6',
    aisleFillIntensity: 0.85,
    bounceIntensity: 0.68,
    bounceColor: '#FFCF96',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  warm_barbershop: {
    ambientIntensity: 0.92,
    ambientColor: '#FFFDF8',
    hemiIntensity: 0.74,
    hemiSkyColor: '#F5FAFF',
    hemiGroundColor: '#665A4E',
    keyIntensity: 1.82,
    keyColor: '#FFF7E8',
    rimIntensity: 1.22,
    rimColor: '#DFF0FF',
    spotIntensity: 0,
    spotColor: '#FFF5E2',
    frontFillIntensity: 0.66,
    frontFillColor: '#FFFBF2',
    aisleFillIntensity: 0.92,
    bounceIntensity: 0.72,
    bounceColor: '#E4F2FF',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  golden_hour_kosan: {
    ambientIntensity: 0.24,
    ambientColor: '#FFE8D2',
    hemiIntensity: 0.48,
    hemiSkyColor: '#8FB8E8',
    hemiGroundColor: '#6A4326',
    keyIntensity: 2.38,
    keyColor: '#FFAC54',
    rimIntensity: 0.66,
    rimColor: '#98C4FF',
    spotIntensity: 0,
    spotColor: '#FFD8A8',
    frontFillIntensity: 0.28,
    frontFillColor: '#CFE2FA',
    aisleFillIntensity: 0,
    bounceIntensity: 0.85,
    bounceColor: '#FFB870',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  night_kosan: {
    ambientIntensity: 0.14,
    ambientColor: '#A9C2EB',
    hemiIntensity: 0.26,
    hemiSkyColor: '#4A6FA8',
    hemiGroundColor: '#3C2719',
    keyIntensity: 0.68,
    keyColor: '#6F9AE8',
    rimIntensity: 0.85,
    rimColor: '#FFBE78',
    spotIntensity: 0,
    spotColor: '#FFE0B2',
    frontFillIntensity: 0.18,
    frontFillColor: '#8FB2E6',
    aisleFillIntensity: 0,
    bounceIntensity: 1.5,
    bounceColor: '#FFB35C',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  tense_dilemma: {
    ambientIntensity: 0.58,
    ambientColor: '#E4EEFA',
    hemiIntensity: 0.44,
    hemiSkyColor: '#C8DCF6',
    hemiGroundColor: '#35312D',
    keyIntensity: 1.22,
    keyColor: '#E2ECFC',
    rimIntensity: 1.35,
    rimColor: '#96C2FF',
    spotIntensity: 7.5,
    spotColor: '#EEF5FF',
    frontFillIntensity: 0.54,
    frontFillColor: '#E6F0FF',
    aisleFillIntensity: 0.55,
    bounceIntensity: 0.42,
    bounceColor: '#B8E2F8',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  panic_peak: {
    ambientIntensity: 0.5,
    ambientColor: '#FFF2EE',
    hemiIntensity: 0.38,
    hemiSkyColor: '#F6DCD8',
    hemiGroundColor: '#362B2A',
    keyIntensity: 1.08,
    keyColor: '#FFF0EC',
    rimIntensity: 1.55,
    rimColor: '#FF7A6E',
    spotIntensity: 8.5,
    spotColor: '#FFE8E2',
    frontFillIntensity: 0.54,
    frontFillColor: '#FFF2EE',
    aisleFillIntensity: 0.42,
    bounceIntensity: 0.36,
    bounceColor: '#B8E2F8',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  outdoor_parking: {
    ambientIntensity: 0.88,
    ambientColor: '#F7FAFF',
    hemiIntensity: 0.76,
    hemiSkyColor: '#B8DCFA',
    hemiGroundColor: '#544F48',
    keyIntensity: 1.92,
    keyColor: '#FFF5E0',
    rimIntensity: 0.9,
    rimColor: '#BCE0FF',
    spotIntensity: 0,
    spotColor: '#FFF7E8',
    frontFillIntensity: 0.38,
    frontFillColor: '#FFF6EA',
    aisleFillIntensity: 0,
    bounceIntensity: 0.48,
    bounceColor: '#FFE4B8',
    isOutdoor: true,
    isPhoneGlow: false,
  },
  comedic_freeze: {
    ambientIntensity: 0.68,
    ambientColor: '#E6EEF8',
    hemiIntensity: 0.52,
    hemiSkyColor: '#D4E4F8',
    hemiGroundColor: '#3B3835',
    keyIntensity: 1.24,
    keyColor: '#E8F0FA',
    rimIntensity: 1.1,
    rimColor: '#B0CCE8',
    spotIntensity: 3.8,
    spotColor: '#EEF5FF',
    frontFillIntensity: 0.5,
    frontFillColor: '#EBF2FA',
    aisleFillIntensity: 0.72,
    bounceIntensity: 0.45,
    bounceColor: '#B8E2F8',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  // Legacy preset mappings (pointing smoothly into the unified dictionary)
  minimarket_normal: {
    ambientIntensity: 0.9,
    ambientColor: '#FFFBF4',
    hemiIntensity: 0.72,
    hemiSkyColor: '#FFF7EA',
    hemiGroundColor: '#423D38',
    keyIntensity: 1.65,
    keyColor: '#FFF8EE',
    rimIntensity: 1.25,
    rimColor: '#F0F7FF',
    spotIntensity: 0,
    spotColor: '#EEF5FF',
    frontFillIntensity: 0.56,
    frontFillColor: '#FFF6EA',
    aisleFillIntensity: 1.15,
    bounceIntensity: 0.65,
    bounceColor: '#B8E2F8',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  dramatic_spotlight: {
    ambientIntensity: 0.56,
    ambientColor: '#E2ECFA',
    hemiIntensity: 0.42,
    hemiSkyColor: '#C8DCF6',
    hemiGroundColor: '#35312D',
    keyIntensity: 1.16,
    keyColor: '#DCEBFF',
    rimIntensity: 1.35,
    rimColor: '#96C2FF',
    spotIntensity: 8.2,
    spotColor: '#EEF5FF',
    frontFillIntensity: 0.56,
    frontFillColor: '#E6F0FF',
    aisleFillIntensity: 0.48,
    bounceIntensity: 0.38,
    bounceColor: '#B8E2F8',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  panic_red_pulse: {
    ambientIntensity: 0.5,
    ambientColor: '#FFF2EE',
    hemiIntensity: 0.38,
    hemiSkyColor: '#F6DCD8',
    hemiGroundColor: '#362B2A',
    keyIntensity: 1.08,
    keyColor: '#FFF0EC',
    rimIntensity: 1.55,
    rimColor: '#FF7A6E',
    spotIntensity: 8.5,
    spotColor: '#FFE8E2',
    frontFillIntensity: 0.54,
    frontFillColor: '#FFF2EE',
    aisleFillIntensity: 0.42,
    bounceIntensity: 0.36,
    bounceColor: '#B8E2F8',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  freeze_awkward: {
    ambientIntensity: 0.68,
    ambientColor: '#E6EEF8',
    hemiIntensity: 0.52,
    hemiSkyColor: '#D4E4F8',
    hemiGroundColor: '#3B3835',
    keyIntensity: 1.24,
    keyColor: '#E8F0FA',
    rimIntensity: 1.1,
    rimColor: '#B0CCE8',
    spotIntensity: 3.8,
    spotColor: '#EEF5FF',
    frontFillIntensity: 0.5,
    frontFillColor: '#EBF2FA',
    aisleFillIntensity: 0.72,
    bounceIntensity: 0.45,
    bounceColor: '#B8E2F8',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  outdoor_daylight: {
    ambientIntensity: 0.88,
    ambientColor: '#F7FAFF',
    hemiIntensity: 0.76,
    hemiSkyColor: '#B8DCFA',
    hemiGroundColor: '#544F48',
    keyIntensity: 1.92,
    keyColor: '#FFF5E0',
    rimIntensity: 0.9,
    rimColor: '#BCE0FF',
    spotIntensity: 0,
    spotColor: '#FFF7E8',
    frontFillIntensity: 0.38,
    frontFillColor: '#FFF6EA',
    aisleFillIntensity: 0,
    bounceIntensity: 0.48,
    bounceColor: '#FFE4B8',
    isOutdoor: true,
    isPhoneGlow: false,
  },
  pressure_vignette: {
    ambientIntensity: 0.64,
    ambientColor: '#E2ECFA',
    hemiIntensity: 0.48,
    hemiSkyColor: '#C8DCF6',
    hemiGroundColor: '#3B3631',
    keyIntensity: 1.25,
    keyColor: '#E2EEFC',
    rimIntensity: 1.0,
    rimColor: '#A6C2E2',
    spotIntensity: 3.8,
    spotColor: '#EEF5FF',
    frontFillIntensity: 0.48,
    frontFillColor: '#E6F0FF',
    aisleFillIntensity: 0.68,
    bounceIntensity: 0.42,
    bounceColor: '#B8E2F8',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  interrogation_spotlight: {
    ambientIntensity: 0.54,
    ambientColor: '#E2ECFA',
    hemiIntensity: 0.4,
    hemiSkyColor: '#C8DCF6',
    hemiGroundColor: '#35312D',
    keyIntensity: 1.12,
    keyColor: '#DCEBFF',
    rimIntensity: 1.35,
    rimColor: '#96C2FF',
    spotIntensity: 9.0,
    spotColor: '#EEF5FF',
    frontFillIntensity: 0.56,
    frontFillColor: '#E6F0FF',
    aisleFillIntensity: 0.45,
    bounceIntensity: 0.35,
    bounceColor: '#B8E2F8',
    isOutdoor: false,
    isPhoneGlow: false,
  },
  outdoor_phone_glow: {
    ambientIntensity: 0.42,
    ambientColor: '#D8E6FA',
    hemiIntensity: 0.34,
    hemiSkyColor: '#B8DCFA',
    hemiGroundColor: '#4E4C48',
    keyIntensity: 0.72,
    keyColor: '#DCE8F8',
    rimIntensity: 1.15,
    rimColor: '#8CC8FF',
    spotIntensity: 0,
    spotColor: '#DCE8F8',
    frontFillIntensity: 0.36,
    frontFillColor: '#DCE8F8',
    aisleFillIntensity: 0,
    bounceIntensity: 0.55,
    bounceColor: '#FFE4B8',
    isOutdoor: true,
    isPhoneGlow: true,
  },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpHex(hexA: string, hexB: string, t: number): string {
  if (hexA === hexB || t >= 1) return hexB;
  if (t <= 0) return hexA;
  const c = new THREE.Color(hexA).lerp(new THREE.Color(hexB), t);
  return `#${c.getHexString()}`;
}

interface LightingRigProps {
  preset: LightingPresetId;
  prevPreset?: LightingPresetId;
  framesIntoBeat: number;
  frame: number;
  fps: number;
  scene?: SceneId;
  nightMode?: boolean;
  electricFlicker?: boolean;
}

export const LightingRig: React.FC<LightingRigProps> = ({
  preset,
  prevPreset,
  framesIntoBeat,
  frame,
  fps,
  scene,
  nightMode = false,
  electricFlicker = false,
}) => {
  const spotRef = useRef<THREE.SpotLight>(null);
  const targetRef = useRef<THREE.Object3D>(null);

  useEffect(() => {
    if (spotRef.current && targetRef.current) {
      spotRef.current.target = targetRef.current;
    }
  }, []);

  const toSpec = MOOD_LIGHTING_PRESETS[preset] ?? MOOD_LIGHTING_PRESETS.bright_minimarket;
  const fromSpec =
    prevPreset && MOOD_LIGHTING_PRESETS[prevPreset]
      ? MOOD_LIGHTING_PRESETS[prevPreset]
      : toSpec;

  // Mandatory smooth 0.40s (12 frames @ 30fps) mood transition interpolation
  const transitionFrames = Math.max(6, Math.round(fps * 0.4));
  const moodT =
    fromSpec === toSpec
      ? 1
      : interpolate(framesIntoBeat, [0, transitionFrames], [0, 1], {
          easing: Easing.inOut(Easing.cubic),
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const t = frame / fps;
  const ambientIntensity = lerp(fromSpec.ambientIntensity, toSpec.ambientIntensity, moodT);
  const ambientColor = lerpHex(fromSpec.ambientColor, toSpec.ambientColor, moodT);
  const hemiIntensity = lerp(fromSpec.hemiIntensity, toSpec.hemiIntensity, moodT);
  const hemiSkyColor = lerpHex(fromSpec.hemiSkyColor, toSpec.hemiSkyColor, moodT);
  const hemiGroundColor = lerpHex(fromSpec.hemiGroundColor, toSpec.hemiGroundColor, moodT);
  const keyIntensity = lerp(fromSpec.keyIntensity, toSpec.keyIntensity, moodT);
  const keyColor = lerpHex(fromSpec.keyColor, toSpec.keyColor, moodT);
  const rimIntensity = lerp(fromSpec.rimIntensity, toSpec.rimIntensity, moodT);
  const rimColor = lerpHex(fromSpec.rimColor, toSpec.rimColor, moodT);
  const spotIntensity = lerp(fromSpec.spotIntensity, toSpec.spotIntensity, moodT);
  const spotColor = lerpHex(fromSpec.spotColor, toSpec.spotColor, moodT);
  const frontFillIntensity = lerp(fromSpec.frontFillIntensity, toSpec.frontFillIntensity, moodT);
  const frontFillColor = lerpHex(fromSpec.frontFillColor, toSpec.frontFillColor, moodT);
  const aisleFillIntensity = lerp(fromSpec.aisleFillIntensity, toSpec.aisleFillIntensity, moodT);
  const bounceIntensity = lerp(fromSpec.bounceIntensity, toSpec.bounceIntensity, moodT);
  const bounceColor = lerpHex(fromSpec.bounceColor, toSpec.bounceColor, moodT);

  const isOutdoor = toSpec.isOutdoor;
  const isOutdoorGlow = toSpec.isPhoneGlow;
  const isKosan = scene === 'stage_kosan';
  const isStageWarteg = scene === 'stage_warteg';
  const isLegacyStudioStage = scene === 'stage_kafe' || scene === 'barbershop';

  // Dedicated Cinematic Motivated Golden Hour / Night Kosan Rig:
  // Low-ambient, strong angled window sunlight slicing through mullions & blinds,
  // paired with cool sky counter-bounce and warm tungsten practical pools.
  if (isKosan) {
    const isNight = preset === 'night_kosan' || nightMode;
    const isTension =
      preset === 'tense_dilemma' ||
      preset === 'panic_peak' ||
      preset === 'dramatic_spotlight' ||
      preset === 'panic_red_pulse';
    const isFreeze = preset === 'comedic_freeze' || preset === 'freeze_awkward';
    const flickerFactor = electricFlicker
      ? frame % 17 === 0 || frame % 23 === 11 || frame % 31 === 4
        ? 0.44
        : 0.92 + 0.08 * Math.sin(frame * 1.9)
      : 1.0;

    const kosanAmbientInt = isNight ? Math.min(ambientIntensity, isTension ? 0.2 : 0.16) : ambientIntensity;
    const kosanAmbientCol = isNight ? '#8AA8D8' : ambientColor;
    const kosanHemiInt = isNight ? Math.min(hemiIntensity, 0.28) : hemiIntensity;
    const kosanHemiSky = isNight ? '#3E5F96' : hemiSkyColor;
    const sunIntensity = isNight
      ? isTension || isFreeze
        ? 0.48
        : keyIntensity
      : isTension
        ? keyIntensity * 0.72
        : keyIntensity;
    const kosanKeyColor = isNight ? '#638CE0' : keyColor;
    const deskLampIntensity = (isNight ? (isTension ? 2.65 : isFreeze ? 2.4 : 3.2) : isTension ? 2.1 : 1.45) * flickerFactor;
    const bedsideLampIntensity = (isNight ? (isTension || isFreeze ? 1.15 : 2.15) : isTension ? 1.15 : 0.88) * flickerFactor;
    const monitorBounceIntensity = (isNight ? 1.24 : 0.58) * (0.65 + 0.35 * flickerFactor);
    const corridorIntensity = isNight ? (isTension || isFreeze ? 0.42 : 0.95) : 1.15;

    return (
      <>
        <ambientLight intensity={kosanAmbientInt} color={kosanAmbientCol} />
        <hemisphereLight
          intensity={kosanHemiInt}
          color={kosanHemiSky}
          groundColor={hemiGroundColor}
        />

        {/* Motivated Golden Hour Sun / Moonlight slicing through West Window (X = -3.20) */}
        <directionalLight
          position={[-6.8, 3.65, -1.35]}
          intensity={sunIntensity}
          color={kosanKeyColor}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={1.2}
          shadow-camera-far={16.5}
          shadow-camera-left={-4.6}
          shadow-camera-right={4.6}
          shadow-camera-top={4.2}
          shadow-camera-bottom={-4.2}
          shadow-bias={-0.00014}
          shadow-normalBias={0.022}
        />

        {/* Cool Sky Counter-Fill from East-South so shadow faces stay crisp & dimensional */}
        <directionalLight
          position={[4.2, 3.1, 3.2]}
          intensity={rimIntensity}
          color={rimColor}
        />

        {/* Soft Front-South Facial Fill for Raka facing +Z (preserves golden cheek key!) */}
        <directionalLight
          position={[1.2, 2.2, 4.2]}
          intensity={frontFillIntensity}
          color={frontFillColor}
        />

        {/* Optional Tension Top Spotlight for Tense / Panic Beats */}
        <object3D ref={targetRef} position={[-0.22, 1.05, -1.58]} />
        <spotLight
          ref={spotRef}
          position={[-0.22, 3.25, -1.25]}
          angle={0.58}
          penumbra={0.78}
          intensity={spotIntensity}
          distance={9.5}
          decay={1.4}
          color={spotColor}
        />

        {/* Practical 1: Warm Tungsten Architect Desk Lamp Pool (right corner of creator desk) */}
        <pointLight
          position={[0.42, 1.12, -0.74]}
          intensity={deskLampIntensity}
          distance={3.2}
          decay={2.0}
          color="#FFC36E"
        />

        {/* Practical 2: Cool IPS Monitor Screen Bounce onto Desk & Raka's Right Cheek */}
        <pointLight
          position={[-0.68, 1.04, -0.96]}
          intensity={monitorBounceIntensity}
          distance={1.85}
          decay={2.0}
          color="#7CC4FF"
        />

        {/* Practical 3: Warm Bedside Mushroom Lamp & Credenza Lamp Glow */}
        <pointLight
          position={[-2.54, 0.82, -0.02]}
          intensity={bedsideLampIntensity}
          distance={3.1}
          decay={2.0}
          color="#FFAD54"
        />

        {/* Practical 4: Warm Kosan Hallway Spill outside East Door (X = +3.20) */}
        <pointLight
          position={[3.72, 2.35, 1.65]}
          intensity={corridorIntensity}
          distance={4.2}
          decay={1.8}
          color="#FFE0AE"
        />

        {/* Practical 5: Localized Cool Moonlight Rim/Key on Standing Fan (SW Corner) */}
        <pointLight
          position={[-1.48, 1.48, 2.18]}
          intensity={isNight ? 2.25 : 0.45}
          distance={2.55}
          decay={1.6}
          color="#9AD0FF"
        />

        {/* Practical 6: Localized Interior Doorway Fill on Door 07 Lock & Notice (East Wall) */}
        <pointLight
          position={[2.16, 1.44, 1.46]}
          intensity={isNight ? 2.35 : 0.55}
          distance={2.55}
          decay={1.6}
          color="#FFE4BE"
        />
      </>
    );
  }

  // Dedicated Cinematic Motivated Warteg Bahari V2 Rig (Kosan V2 Lighting Standard, Bright Feed Pop):
  // Controlled ambient for rich N8AO & crevice shadows, strong motivated golden lunch-to-sore sunlight
  // slicing through the West Street Entrance & Krepyak Window (-X), cool tropical sky counter-fill,
  // warm pendant & food-warmer etalase practical pools, and sculpted South-East backdrop accents.
  if (isStageWarteg) {
    const isTension =
      preset === 'tense_dilemma' ||
      preset === 'panic_peak' ||
      preset === 'dramatic_spotlight' ||
      preset === 'panic_red_pulse';
    const isFreeze = preset === 'comedic_freeze' || preset === 'freeze_awkward';

    const wartegAmbient = ambientIntensity * 0.55;
    const wartegKeyIntensity = isTension ? keyIntensity * 0.86 : keyIntensity;
    const pendantIntensity = isTension ? 1.05 : isFreeze ? 1.25 : 1.52;
    const etalaseIntensity = isTension ? 0.48 : 0.68;
    const doorwayBounceIntensity = isTension ? 0.68 : isFreeze ? 0.92 : 1.32;
    const chillerIntensity = isTension ? 0.52 : 0.72;
    const sconceIntensity = isTension ? 0.92 : 1.12;

    return (
      <>
        <ambientLight intensity={wartegAmbient} color={ambientColor} />
        <hemisphereLight
          intensity={hemiIntensity}
          color={hemiSkyColor}
          groundColor={hemiGroundColor}
        />

        {/* Motivated Golden Tropical Sunlight slicing through West Street Doorway & Krepyak Window (X = -3.25) */}
        <directionalLight
          position={[-6.4, 3.85, 1.25]}
          intensity={wartegKeyIntensity}
          color={keyColor}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={1.2}
          shadow-camera-far={16.5}
          shadow-camera-left={-4.4}
          shadow-camera-right={4.4}
          shadow-camera-top={4.2}
          shadow-camera-bottom={-4.2}
          shadow-bias={-0.00014}
          shadow-normalBias={0.022}
        />

        {/* Cool Tropical Sky Counter-Fill from East-South so shadow planes stay crisp & dimensional */}
        <directionalLight
          position={[4.4, 3.2, 2.6]}
          intensity={rimIntensity}
          color={rimColor}
        />

        {/* Soft Facial Key-Fill for Raka & Neighbor facing -Z (preserves sunlit golden cheek modeling!) */}
        <directionalLight
          position={[-0.6, 2.35, -3.5]}
          intensity={frontFillIntensity}
          color={frontFillColor}
        />

        {/* Soft Warm Counter-Fill for Ibu Warteg facing +Z behind the glass etalase */}
        <directionalLight
          position={[0.85, 2.25, 3.4]}
          intensity={frontFillIntensity * 0.72}
          color="#FFF2DC"
        />

        {/* Optional Tension Top Spotlight for Tense / Panic / Freeze Beats */}
        <object3D ref={targetRef} position={[-0.25, 1.05, 0.42]} />
        <spotLight
          ref={spotRef}
          position={[-0.18, 3.15, 0.35]}
          angle={0.58}
          penumbra={0.76}
          intensity={spotIntensity}
          distance={9.5}
          decay={1.4}
          color={spotColor}
        />

        {/* Practical 1 & 2: Dual Warm Tungsten Enamel Pendant Lamps over Dining Table & Etalase */}
        <pointLight
          position={[-0.55, 2.32, -0.25]}
          intensity={pendantIntensity}
          distance={3.8}
          decay={2.0}
          color="#FFD082"
        />
        <pointLight
          position={[0.55, 2.32, -0.25]}
          intensity={pendantIntensity}
          distance={3.8}
          decay={2.0}
          color="#FFD082"
        />

        {/* Practical 3 & 4: Twin Even Warm Food-Warmer Pools Inside 2-Tier Glass Etalase */}
        <pointLight
          position={[-0.68, 1.08, -0.56]}
          intensity={etalaseIntensity}
          distance={2.8}
          decay={1.4}
          color="#FFDCA0"
        />
        <pointLight
          position={[0.68, 1.08, -0.56]}
          intensity={etalaseIntensity}
          distance={2.8}
          decay={1.4}
          color="#FFDCA0"
        />

        {/* Practical 5: Warm Daylight Bounce from West Street Entrance & Krepyak Window */}
        <pointLight
          position={[-2.55, 1.48, 1.15]}
          intensity={doorwayBounceIntensity}
          distance={4.2}
          decay={2.0}
          color="#FFE0A4"
        />

        {/* Practical 6 & 7: South-East Backdrop Depth — Cool Beverage Chiller + Warm Wall Sconce behind Raka */}
        <pointLight
          position={[2.08, 1.18, 2.48]}
          intensity={chillerIntensity}
          distance={3.0}
          decay={1.8}
          color="#BCE0FF"
        />
        <pointLight
          position={[1.75, 2.34, 3.38]}
          intensity={sconceIntensity}
          distance={3.4}
          decay={2.0}
          color="#FFC978"
        />
      </>
    );
  }

  // When legacy Studio HDRI + RectAreaLights are active (Kafe / Barbershop), dial down flat ambient
  // and tighten shadow frustum (±3.5m) for crisp 2048x2048 diorama contact shadows.
  const effectiveAmbient = isLegacyStudioStage ? ambientIntensity * 0.5 : ambientIntensity;
  const shadowBounds = isLegacyStudioStage ? 3.5 : 4.4;
  const shadowNear = isLegacyStudioStage ? 0.8 : 0.5;
  const shadowFar = isLegacyStudioStage ? 12.5 : 15;
  const shadowBias = isLegacyStudioStage ? -0.00015 : -0.0002;
  const shadowNormalBias = isLegacyStudioStage ? 0.025 : 0.04;
  const rimPosition: [number, number, number] = isLegacyStudioStage
    ? [-2.4, 3.0, -2.2]
    : [-2.8, 3.2, -2.5];
  const effectiveRim = isLegacyStudioStage ? rimIntensity * 1.25 : rimIntensity;

  return (
    <>
      <ambientLight intensity={effectiveAmbient} color={ambientColor} />
      <hemisphereLight
        intensity={hemiIntensity}
        color={hemiSkyColor}
        groundColor={hemiGroundColor}
      />

      {/* Main Key Light with Tight Shadow Camera & Soft Anti-Acne Diorama Shadows */}
      <directionalLight
        position={[3.4, 5.2, 3.6]}
        intensity={keyIntensity}
        color={keyColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={shadowNear}
        shadow-camera-far={shadowFar}
        shadow-camera-left={-shadowBounds}
        shadow-camera-right={shadowBounds}
        shadow-camera-top={shadowBounds}
        shadow-camera-bottom={-shadowBounds}
        shadow-bias={shadowBias}
        shadow-normalBias={shadowNormalBias}
      />

      {/* Rim / Back Separation Light */}
      <directionalLight
        position={rimPosition}
        intensity={effectiveRim}
        color={rimColor}
      />

      {/* Top-Down Subtle Tension Spotlight aimed at Counter & Hero-Cashier Axis */}
      <object3D ref={targetRef} position={[0.0, 1.18, 0.05]} />
      <spotLight
        ref={spotRef}
        position={[0.05, 3.65, 0.25]}
        angle={0.62}
        penumbra={0.72}
        intensity={spotIntensity}
        distance={11}
        decay={1.2}
        color={spotColor}
        castShadow
        shadow-normalBias={0.04}
      />

      {/* Secondary Front Key-Fill so Hero facing -Z & Cashier facing +Z keep crisp facial legibility */}
      <directionalLight
        position={[0.5, 2.2, -3.2]}
        intensity={frontFillIntensity}
        color={frontFillColor}
      />

      {/* Practical Bounce from Beverage Fridge (indoor) or Storefront Interior Glow (outdoor) */}
      <pointLight
        position={isOutdoor ? [0, 1.6, -1.1] : [-2.1, 1.4, -0.75]}
        intensity={bounceIntensity}
        distance={5.2}
        color={bounceColor}
      />

      {/* Practical Ceiling LED Aisle & Queue Fill Light */}
      {aisleFillIntensity > 0.01 && (
        <pointLight
          position={[0.2, 2.45, 2.85]}
          intensity={aisleFillIntensity}
          distance={7.5}
          decay={1.4}
          color="#F8FBFF"
        />
      )}

      {/* Stage 4 Dedicated Phone Screen Blue-White Bounce onto Hero's Face Outside */}
      {isOutdoorGlow && (
        <pointLight
          position={[0.24, 1.08, 1.42]}
          intensity={0.36 + Math.sin(t * 5.2) * 0.04}
          distance={1.65}
          decay={1.8}
          color="#6EB8FF"
        />
      )}
    </>
  );
};

export interface RimLightActorSpec {
  id: string;
  position: [number, number, number];
  isPrimary: boolean;
}

interface CharacterRimLightsProps {
  actors: RimLightActorSpec[];
  cameraPosition: [number, number, number];
  scene: SceneId;
  preset: LightingPresetId;
}

function getContrastRimColor(scene: SceneId, preset: LightingPresetId): string {
  if (preset === 'panic_peak' || preset === 'panic_red_pulse') return '#FF8E80';
  if (scene === 'stage_kosan') {
    return preset === 'night_kosan' ? '#FFBD73' : '#8CC5FF';
  }
  if (scene === 'stage_warteg' || scene === 'stage_kafe' || scene === 'barbershop' || preset === 'warm_warteg' || preset === 'warm_kafe') {
    return '#9AD0FF';
  }
  if (preset === 'outdoor_parking' || preset === 'outdoor_daylight') return '#FFF0CC';
  if (preset === 'tense_dilemma' || preset === 'dramatic_spotlight' || preset === 'interrogation_spotlight') {
    return '#A6D4FF';
  }
  return '#FFE3BC';
}

const SingleCharacterRimLight: React.FC<{
  actorPos: [number, number, number];
  cameraPos: [number, number, number];
  color: string;
  intensity: number;
  sideSign: 1 | -1;
}> = ({ actorPos, cameraPos, color, intensity, sideSign }) => {
  const spotRef = useRef<THREE.SpotLight>(null);
  const targetRef = useRef<THREE.Object3D>(null);

  useEffect(() => {
    if (spotRef.current && targetRef.current) {
      spotRef.current.target = targetRef.current;
    }
  }, []);

  const dx = cameraPos[0] - actorPos[0];
  const dz = cameraPos[2] - actorPos[2];
  const len = Math.max(0.001, Math.hypot(dx, dz));
  const camDirX = dx / len;
  const camDirZ = dz / len;
  // Perpendicular vector for subtle side/back separation
  const perpX = -camDirZ * sideSign;
  const perpZ = camDirX * sideSign;

  // Position rim light behind & slightly to the side/above the character relative to camera
  const lightPos: [number, number, number] = [
    actorPos[0] - camDirX * 1.1 + perpX * 0.52,
    actorPos[1] + 2.05,
    actorPos[2] - camDirZ * 1.1 + perpZ * 0.52,
  ];
  const targetPos: [number, number, number] = [
    actorPos[0],
    actorPos[1] + 1.24,
    actorPos[2],
  ];

  return (
    <>
      <object3D ref={targetRef} position={targetPos} />
      <spotLight
        ref={spotRef}
        position={lightPos}
        angle={0.42}
        penumbra={0.68}
        intensity={intensity}
        distance={2.25}
        decay={2.1}
        color={color}
      />
    </>
  );
};

/**
 * Per-character subtle back/side rim separator with proximity attenuation so
 * two adjacent characters in the same frame never stack or overexpose.
 */
export const CharacterRimLights: React.FC<CharacterRimLightsProps> = ({
  actors,
  cameraPosition,
  scene,
  preset,
}) => {
  if (actors.length === 0) return null;

  const rimColor = getContrastRimColor(scene, preset);
  const isOutdoor = preset === 'outdoor_parking' || preset === 'outdoor_daylight';
  const baseIntensity = isOutdoor ? 1.15 : 1.55;

  // Prioritize primary character (hero/speaker) + at most 1 secondary active character
  const sorted = [...actors].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
  const selected = sorted.slice(0, 2);

  return (
    <>
      {selected.map((actor, idx) => {
        let nearestDist = Infinity;
        for (const other of actors) {
          if (other.id === actor.id) continue;
          const d = Math.hypot(
            actor.position[0] - other.position[0],
            actor.position[2] - other.position[2],
          );
          if (d < nearestDist) nearestDist = d;
        }

        // Anti-overexposure cap when characters stand/sit closely (< 1.2m)
        const proxRatio =
          nearestDist < 1.2
            ? Math.max(0.32, Math.min(1, (nearestDist - 0.3) / 0.9))
            : 1;
        const roleScale = idx === 0 ? 0.72 + 0.28 * proxRatio : 0.44 * proxRatio;
        const intensity = Number((baseIntensity * roleScale).toFixed(3));
        const sideSign: 1 | -1 = idx === 0 ? 1 : -1;

        return (
          <SingleCharacterRimLight
            key={`rim_${actor.id}`}
            actorPos={actor.position}
            cameraPos={cameraPosition}
            color={rimColor}
            intensity={intensity}
            sideSign={sideSign}
          />
        );
      })}
    </>
  );
};
