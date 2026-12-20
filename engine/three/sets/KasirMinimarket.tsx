import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { interpolate, spring } from 'remotion';
import { THEME } from '../../theme';
import type {
  ActorSlotId,
  CameraPresetId,
  CounterSignSpec,
  CounterState,
  StageState,
  SurfaceSlotId,
} from '../../schema/timeline.schema';
import type { CameraEasingType } from '../CameraRig';
import { useRoundedBox } from '../geometry';
import { getRoughnessVariationMap } from '../materials';
import { PropMesh, SurfaceProp } from '../Props';

export interface SlotTransform {
  position: [number, number, number];
  rotationY: number;
}

// ============================================================================
// SEMANTIC ACTOR SLOTS FOR KASIR MINIMARKET (180-Degree Rule Preserved)
// ============================================================================
export const KASIR_SLOTS: Partial<Record<ActorSlotId, SlotTransform>> = {
  depan_kasir: {
    position: [0.04, 0, 0.92],
    rotationY: Math.PI - 0.14,
  },
  belakang_kasir: {
    position: [-0.14, 0, -0.84],
    rotationY: 0.12,
  },
  antrean_1: {
    position: [1.12, 0, 2.45],
    rotationY: Math.PI + 0.12,
  },
  antrean_2: {
    position: [0.22, 0, 3.42],
    rotationY: Math.PI - 0.1,
  },
  pintu_dalam_keluar: {
    position: [2.15, 0, 2.02],
    rotationY: 0.92,
  },
};

// ============================================================================
// UNIVERSAL SURFACE SLOTS ON COUNTER (Relative to Counter Group at [0, 0, -0.15])
// ============================================================================
const COUNTER_SURFACE_SLOTS: Partial<
  Record<SurfaceSlotId, { pos: [number, number, number]; rotY: number }>
> = {
  counter_center: { pos: [-0.02, 0.976, 0.1], rotY: 0.08 },
  counter_left: { pos: [-0.21, 0.976, 0.13], rotY: 0.18 },
  counter_right: { pos: [0.15, 0.976, 0.15], rotY: -0.22 },
  counter_far_left: { pos: [-0.38, 0.976, 0.08], rotY: 0.25 },
  counter_far_right: { pos: [0.34, 0.976, 0.12], rotY: -0.28 },
};

export interface CameraPresetConfig {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  fovEnd?: number;
  rollRad?: number;
  disableRoll?: boolean;
  snapDurationSec?: number;
  postSnapCreep?: number;
  orbitDeg?: number;
  dollyEndPosition?: [number, number, number];
  dollyEndLookAt?: [number, number, number];
  shakeAmp?: number;
  easing?: CameraEasingType;
}

// ============================================================================
// 9:16 CINEMATIC EYE-LEVEL CAMERA PRESETS (180-Deg Rule + Rule of Thirds)
// Eye height = 1.44; lookAt.y = 1.28-1.36 places eyes at 30%-44% from top
// ============================================================================
export const KASIR_CAMERAS: Partial<Record<CameraPresetId, CameraPresetConfig>> = {
  wide_establish: {
    position: [2.65, 1.62, 3.65],
    lookAt: [-0.05, 1.24, 0.35],
    fov: 40,
    easing: 'outCubic',
  },
  dolly_in_establish: {
    position: [2.65, 1.6, 3.75],
    lookAt: [0.0, 1.26, 0.35],
    dollyEndPosition: [2.15, 1.52, 2.95],
    dollyEndLookAt: [0.0, 1.28, 0.35],
    fov: 41,
    fovEnd: 38,
    easing: 'outCubic',
  },
  wide_walk_out: {
    position: [2.45, 1.64, 3.95],
    lookAt: [0.85, 1.22, 1.35],
    dollyEndPosition: [2.65, 1.66, 4.1],
    dollyEndLookAt: [1.25, 1.24, 1.65],
    fov: 40,
    easing: 'outCubic',
  },
  medium_hero: {
    position: [1.72, 1.5, -1.68],
    lookAt: [0.04, 1.4, 0.92],
    dollyEndPosition: [1.62, 1.49, -1.56],
    dollyEndLookAt: [0.04, 1.41, 0.92],
    fov: 42,
    easing: 'outCubic',
  },
  ots_kasir_tight: {
    position: [1.58, 1.48, 2.28],
    lookAt: [-0.12, 1.28, -0.82],
    dollyEndPosition: [1.48, 1.47, 2.1],
    dollyEndLookAt: [-0.14, 1.29, -0.84],
    fov: 34,
    easing: 'outCubic',
  },
  kasir_push_in: {
    position: [1.55, 1.46, 2.15],
    lookAt: [-0.14, 1.28, -0.84],
    dollyEndPosition: [1.38, 1.45, 1.88],
    dollyEndLookAt: [-0.14, 1.3, -0.84],
    fov: 30,
    fovEnd: 28,
    easing: 'outCubic',
  },
  whip_pan_queue: {
    position: [2.15, 1.48, -0.35],
    lookAt: [0.16, 1.22, 2.86],
    dollyEndPosition: [1.98, 1.48, -0.25],
    dollyEndLookAt: [0.16, 1.22, 2.86],
    fov: 37,
    easing: 'outExpo',
  },
  closeup_hero_sweat: {
    position: [1.52, 1.48, -1.7],
    lookAt: [0.04, 1.48, 0.92],
    dollyEndPosition: [1.44, 1.47, -1.58],
    dollyEndLookAt: [0.04, 1.49, 0.92],
    fov: 41,
    fovEnd: 39.2,
    easing: 'outCubic',
  },
  low_angle_kasir: {
    position: [1.28, 1.22, 1.78],
    lookAt: [-0.14, 1.28, -0.84],
    dollyEndPosition: [1.14, 1.2, 1.55],
    dollyEndLookAt: [-0.14, 1.3, -0.84],
    fov: 30,
    easing: 'outCubic',
  },
  ecu_hero_eyes: {
    position: [1.28, 1.46, -1.62],
    lookAt: [0.04, 1.38, 0.92],
    dollyEndPosition: [1.18, 1.45, -1.48],
    dollyEndLookAt: [0.04, 1.39, 0.92],
    fov: 30,
    fovEnd: 28.5,
    easing: 'inOutSine',
  },
  flash_queue_glare: {
    position: [1.68, 1.46, 0.12],
    lookAt: [0.16, 1.26, 2.86],
    fov: 34,
    easing: 'outExpo',
  },
  crash_zoom_kasir: {
    position: [1.36, 1.46, 1.92],
    lookAt: [-0.14, 1.24, -0.84],
    dollyEndPosition: [1.12, 1.45, 1.5],
    dollyEndLookAt: [-0.14, 1.27, -0.84],
    fov: 30,
    fovEnd: 27,
    easing: 'outExpo',
  },
  hero_gloom_freeze: {
    position: [1.46, 1.46, -1.66],
    lookAt: [0.04, 1.38, 0.92],
    dollyEndPosition: [1.38, 1.45, -1.54],
    dollyEndLookAt: [0.04, 1.39, 0.92],
    fov: 34,
    fovEnd: 32.5,
    easing: 'inOutSine',
  },
  dutch_tilt_qris: {
    position: [1.54, 1.48, -1.66],
    lookAt: [0.08, 1.34, 0.88],
    dollyEndPosition: [1.42, 1.46, -1.52],
    dollyEndLookAt: [0.08, 1.35, 0.88],
    fov: 37,
    fovEnd: 35.3,
    rollRad: 0.06,
    easing: 'outCubic',
  },
  closeup_face_panic: {
    position: [1.46, 1.48, -1.66],
    lookAt: [0.04, 1.43, 0.92],
    dollyEndPosition: [1.38, 1.47, -1.54],
    dollyEndLookAt: [0.04, 1.44, 0.92],
    fov: 38,
    fovEnd: 36.4,
    easing: 'outCubic',
  },
  slow_zoom_in_eyes: {
    position: [1.3, 1.46, -1.5],
    lookAt: [0.04, 1.21, 0.92],
    dollyEndPosition: [1.18, 1.44, -1.32],
    dollyEndLookAt: [0.04, 1.23, 0.92],
    fov: 34,
    fovEnd: 30,
    easing: 'inOutSine',
  },
  over_shoulder_hp: {
    position: [1.52, 1.48, 2.28],
    lookAt: [-0.08, 1.22, -0.35],
    fov: 34,
    easing: 'outCubic',
  },
  kasir_deadpan: {
    position: [1.58, 1.46, 2.18],
    lookAt: [-0.14, 1.28, -0.84],
    fov: 30,
    easing: 'outCubic',
  },
  queue_pressure: {
    position: [2.42, 1.44, -0.15],
    lookAt: [0.15, 1.24, 3.1],
    dollyEndPosition: [2.28, 1.44, 0.02],
    dollyEndLookAt: [0.15, 1.24, 3.1],
    fov: 47,
    easing: 'outCubic',
  },
  dutch_tilt_chaos: {
    position: [1.58, 1.48, -1.7],
    lookAt: [0.04, 1.48, 0.92],
    dollyEndPosition: [1.48, 1.47, -1.57],
    dollyEndLookAt: [0.04, 1.49, 0.92],
    fov: 42,
    fovEnd: 40.2,
    easing: 'inOutSine',
  },
};

// Seamless adapter mapping legacy `counterState` into universal `StageState`
function resolveEffectiveStageState(
  stageState?: StageState,
  legacyCounter?: CounterState,
): StageState | undefined {
  if (stageState) return stageState;
  if (!legacyCounter) return undefined;

  const surfaceProps: NonNullable<StageState['surfaceProps']> = [];
  if (legacyCounter.hasKopi) {
    surfaceProps.push({
      slot: 'counter_center',
      prop: 'kopi',
      anim: legacyCounter.kopiPlaceIn ? 'place_down' : 'none',
    });
  }
  if (legacyCounter.hasRoti) {
    surfaceProps.push({
      slot: 'counter_left',
      prop: 'roti',
      anim: legacyCounter.rotiSlideIn ? 'slide_from_npc' : 'none',
    });
  }
  if (legacyCounter.hasCokelat) {
    surfaceProps.push({
      slot: 'counter_right',
      prop: 'cokelat',
      anim: legacyCounter.cokelatSlideIn ? 'slide_from_npc' : 'none',
    });
  }

  return {
    surfaceProps,
    tentCard:
      legacyCounter.showTentCard === false
        ? null
        : {
            topBadge: 'PROMO KASIR',
            headline: 'TEBUS',
            subheadline: 'MURAH!',
            accent: 'danger',
          },
    popupBadge: legacyCounter.hasPulsaBadge
      ? {
          topBadge: 'MEMBER + PULSA',
          headline: 'PROMO 20RB!',
          accent: 'info',
        }
      : null,
    scannerActive: legacyCounter.scannerLaser,
  };
}

function createSignCanvasTexture(
  spec: CounterSignSpec,
  variant: 'tent' | 'popup',
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = variant === 'tent' ? 192 : 128;
  const ctx = c.getContext('2d');
  const accentHex =
    spec.accent === 'warn'
      ? '#E7B448'
      : spec.accent === 'calm'
        ? '#10B981'
        : spec.accent === 'info'
          ? '#1E3A5F'
          : '#D94334';

  if (ctx) {
    if (variant === 'tent') {
      ctx.fillStyle = '#FAF6EE';
      ctx.fillRect(0, 0, 256, 192);
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 0, 256, 60);
      ctx.fillStyle = spec.accent === 'warn' ? '#141923' : '#FFFFFF';
      ctx.font = 'bold 25px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(spec.topBadge, 128, 40);
      ctx.fillStyle = '#1E293B';
      ctx.font = '900 33px sans-serif';
      ctx.fillText(spec.headline, 128, spec.subheadline ? 112 : 132);
      if (spec.subheadline) {
        ctx.fillStyle = spec.accent === 'warn' ? '#B45309' : accentHex;
        ctx.fillText(spec.subheadline, 128, 154);
      }
      ctx.fillStyle = '#E7B448';
      ctx.fillRect(0, 174, 256, 18);
    } else {
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = '#E7B448';
      ctx.fillRect(0, 0, 256, 38);
      ctx.fillStyle = '#141923';
      ctx.font = '900 21px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(spec.topBadge, 128, 27);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 29px sans-serif';
      ctx.fillText(spec.headline, 128, 88);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMinimarketDecalTexture(
  bg: string,
  fg: string,
  title: string,
  subtitle?: string,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    if (subtitle) {
      ctx.font = '900 44px sans-serif';
      ctx.fillText(title, 256, 58);
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(subtitle, 256, 102);
    } else {
      ctx.font = '900 48px sans-serif';
      ctx.fillText(title, 256, 82);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPosScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = '#1976D2';
    ctx.fillRect(0, 0, 256, 32);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('POS KASIR #02', 14, 22);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(10, 42, 150, 100);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '13px monospace';
    ctx.fillText('1x MINUMAN   5.000', 18, 66);
    ctx.fillText('1x ROTI      8.500', 18, 88);
    ctx.fillText('----------------', 18, 108);
    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('TOTAL       13.500', 18, 130);
    ctx.fillStyle = '#10B981';
    ctx.fillRect(170, 42, 76, 46);
    ctx.fillStyle = '#FBC02D';
    ctx.fillRect(170, 96, 76, 46);
    ctx.fillStyle = '#141923';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('BAYAR', 184, 70);
    ctx.fillText('QRIS', 188, 124);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSnackPackTexture(base: string, stripe: string, label: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 128, 160);
    ctx.fillStyle = stripe;
    ctx.fillRect(0, 34, 128, 38);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(14, 86, 100, 44);
    ctx.fillStyle = '#1E293B';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 64, 116);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface ProceduralShelfClutterProps {
  shelfWidth: number;
  itemCount: number;
  snackTextures: THREE.CanvasTexture[];
  rowIndex: number;
  seedOffset?: number;
  depthZ?: number;
}

/**
 * Tier-3 Background Clutter Generator:
 * Populates shelves with varied heights, widths, colors, micro-rotations,
 * micro-spacing jitter, and thin shelf-lip price labels so racks look densely stocked.
 */
const ProceduralShelfClutter: React.FC<ProceduralShelfClutterProps> = ({
  shelfWidth,
  itemCount,
  snackTextures,
  rowIndex,
  seedOffset = 0,
  depthZ = 0.02,
}) => {
  const palette = ['#E53935', '#FDD835', '#1E88E5', '#43A047', '#FB8C00', '#8E24AA', '#00897B', '#F4511E'];
  const usableW = shelfWidth - 0.28;
  const step = usableW / Math.max(1, itemCount - 1);

  return (
    <group>
      {Array.from({ length: itemCount }).map((_, idx) => {
        const hash = (rowIndex * 31 + idx * 17 + seedOffset * 13) % 97;
        const microX = ((hash % 9) - 4) * 0.0055;
        const px = -usableW / 2 + idx * step + microX;
        const yaw = ((hash % 11) - 5) * 0.016;
        const kind = (rowIndex + idx + seedOffset) % 5;
        const color = palette[(rowIndex * 3 + idx + seedOffset) % palette.length];
        const heightScale = 0.86 + (hash % 5) * 0.065;
        const priceW = 0.075 + (hash % 3) * 0.014;

        return (
          <React.Fragment key={idx}>
            {/* Thin price label on shelf lip */}
            <mesh position={[px, 0, depthZ + 0.145]}>
              <planeGeometry args={[priceW, 0.021]} />
              <meshBasicMaterial color={idx % 4 === 0 ? '#FEF08A' : '#FFFFFF'} />
            </mesh>

            {/* Varied Product Silhouettes */}
            {kind === 0 && (
              <mesh
                position={[px, 0.115 * heightScale + 0.018, depthZ]}
                rotation={[0.07, yaw, 0]}
                castShadow
              >
                <boxGeometry args={[0.16, 0.22 * heightScale, 0.085]} />
                <meshStandardMaterial
                  map={snackTextures[(rowIndex + idx) % snackTextures.length]}
                  roughness={0.78}
                />
              </mesh>
            )}
            {kind === 1 && (
              <group position={[px, 0.115 * heightScale + 0.018, depthZ]} rotation={[0, yaw, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.042, 0.046, 0.2 * heightScale, 10]} />
                  <meshStandardMaterial color={color} roughness={0.45} />
                </mesh>
                <mesh position={[0, 0.105 * heightScale, 0]}>
                  <cylinderGeometry args={[0.02, 0.022, 0.028, 8]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
                </mesh>
              </group>
            )}
            {kind === 2 && (
              <mesh
                position={[px, 0.125 * heightScale + 0.018, depthZ - 0.01]}
                rotation={[0, yaw, 0]}
                castShadow
              >
                <boxGeometry args={[0.125, 0.24 * heightScale, 0.095]} />
                <meshStandardMaterial
                  map={snackTextures[(rowIndex + idx + 1) % snackTextures.length]}
                  roughness={0.76}
                />
              </mesh>
            )}
            {kind === 3 && (
              <group position={[px, 0.062, depthZ]} rotation={[0, yaw, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.18, 0.092, 0.14]} />
                  <meshStandardMaterial color={color} roughness={0.82} />
                </mesh>
                <mesh position={[0.005, 0.09, -0.004]} rotation={[0, -yaw * 1.2, 0]} castShadow>
                  <boxGeometry args={[0.165, 0.082, 0.125]} />
                  <meshStandardMaterial color="#FFF8E1" roughness={0.82} />
                </mesh>
              </group>
            )}
            {kind === 4 && (
              <group position={[px, 0.09 * heightScale + 0.018, depthZ]} rotation={[0, yaw, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.056, 0.056, 0.16 * heightScale, 12]} />
                  <meshStandardMaterial color={color} roughness={0.55} />
                </mesh>
                <mesh position={[0, 0.082 * heightScale, 0]}>
                  <cylinderGeometry args={[0.058, 0.058, 0.014, 12]} />
                  <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
                </mesh>
              </group>
            )}
          </React.Fragment>
        );
      })}
    </group>
  );
};

interface GondolaProps {
  position: [number, number, number];
  rotationY?: number;
  snackTextures: THREE.CanvasTexture[];
  seedOffset?: number;
}

const GondolaRack: React.FC<GondolaProps> = ({
  position,
  rotationY = 0,
  snackTextures,
  seedOffset = 0,
}) => {
  const shelfY = [0.22, 0.68, 1.14, 1.6, 2.04];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Gondola Backboard & Metal Uprights */}
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 2.28, 0.06]} />
        <meshStandardMaterial color="#E6EAF0" roughness={0.78} />
      </mesh>
      {[-1.02, 1.02].map((ux, idx) => (
        <mesh key={idx} position={[ux, 1.15, 0.05]} castShadow>
          <boxGeometry args={[0.06, 2.28, 0.42]} />
          <meshStandardMaterial color="#CFD8DC" roughness={0.65} />
        </mesh>
      ))}

      {/* 5 Shelf Tiers with Price Rails & Dense Procedural Clutter */}
      {shelfY.map((sy, rIdx) => (
        <group key={`g_row_${rIdx}`} position={[0, sy, 0.19]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[2.0, 0.035, 0.34]} />
            <meshStandardMaterial color="#F2F4F7" roughness={0.7} />
          </mesh>
          {/* Red/Yellow Price Rail */}
          <mesh position={[0, 0, 0.172]}>
            <planeGeometry args={[1.98, 0.032]} />
            <meshBasicMaterial color={rIdx % 2 === 0 ? '#D32F2F' : '#FBC02D'} />
          </mesh>
          <ProceduralShelfClutter
            shelfWidth={1.92}
            itemCount={9}
            snackTextures={snackTextures}
            rowIndex={rIdx}
            seedOffset={seedOffset}
            depthZ={0.025}
          />
        </group>
      ))}
    </group>
  );
};

interface BeverageChillerProps {
  position: [number, number, number];
  rotationY?: number;
  headerTex: THREE.CanvasTexture;
}

const BeverageChiller: React.FC<BeverageChillerProps> = ({
  position,
  rotationY = 0,
  headerTex,
}) => {
  const bottleColors = ['#1E88E5', '#E53935', '#43A047', '#FDD835', '#FB8C00', '#00ACC1', '#8E24AA'];
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Recessed Chiller Back Housing (front at z=+0.05 so shelves/bottles are fully inside open bay) */}
      <mesh position={[0, 1.18, -0.16]} castShadow receiveShadow>
        <boxGeometry args={[1.56, 2.36, 0.42]} />
        <meshStandardMaterial color="#DCE4E8" roughness={0.48} metalness={0.08} />
      </mesh>
      {/* Left & Right Showcase Side Pillars, Bottom Kickplate & Top Header Housing */}
      {[-0.735, 0.735].map((sx, idx) => (
        <mesh key={`ch_side_${idx}`} position={[sx, 1.18, 0.19]} castShadow receiveShadow>
          <boxGeometry args={[0.09, 2.36, 0.28]} />
          <meshStandardMaterial color="#E6ECEF" roughness={0.45} metalness={0.1} />
        </mesh>
      ))}
      <mesh position={[0, 0.1, 0.19]} castShadow receiveShadow>
        <boxGeometry args={[1.56, 0.2, 0.28]} />
        <meshStandardMaterial color="#CFD8DC" roughness={0.5} metalness={0.12} />
      </mesh>
      <mesh position={[0, 2.14, 0.19]} castShadow receiveShadow>
        <boxGeometry args={[1.56, 0.44, 0.28]} />
        <meshStandardMaterial color="#E6ECEF" roughness={0.45} metalness={0.1} />
      </mesh>
      {/* Glowing Interior Backlight + Practical Cool Light */}
      <mesh position={[0, 1.05, 0.06]}>
        <planeGeometry args={[1.38, 1.72]} />
        <meshStandardMaterial
          color="#CFE8FA"
          emissive="#88D1FA"
          emissiveIntensity={0.55}
          roughness={0.32}
        />
      </mesh>
      <pointLight position={[0, 1.15, 0.55]} color="#B3E5FC" intensity={0.75} distance={2.8} decay={1.6} />

      {/* Header Lightbox */}
      <mesh position={[0, 2.15, 0.335]}>
        <planeGeometry args={[1.42, 0.26]} />
        <meshBasicMaterial map={headerTex} />
      </mesh>
      {/* 4 Shelves Packed with Varied Bottles & Cans + Price Strips */}
      {[0.38, 0.78, 1.18, 1.58].map((ry, rIdx) => (
        <group key={`ch_row_${rIdx}`} position={[0, ry, 0.2]}>
          <mesh>
            <boxGeometry args={[1.36, 0.025, 0.22]} />
            <meshStandardMaterial color="#CFD8DC" roughness={0.38} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.112]}>
            <planeGeometry args={[1.34, 0.02]} />
            <meshBasicMaterial color={rIdx % 2 === 0 ? '#0288D1' : '#FBC02D'} />
          </mesh>
          {[-0.56, -0.4, -0.24, -0.08, 0.08, 0.24, 0.4, 0.56].map((bx, bIdx) => {
            const isCan = (rIdx + bIdx) % 3 === 0;
            const col = bottleColors[(rIdx * 2 + bIdx) % bottleColors.length];
            return isCan ? (
              <mesh key={bIdx} position={[bx, 0.075, 0.02]}>
                <cylinderGeometry args={[0.036, 0.036, 0.125, 10]} />
                <meshStandardMaterial color={col} roughness={0.28} metalness={0.35} />
              </mesh>
            ) : (
              <group key={bIdx} position={[bx, 0.1, 0.02]}>
                <mesh>
                  <cylinderGeometry args={[0.034, 0.038, 0.18, 10]} />
                  <meshStandardMaterial color={col} roughness={0.22} metalness={0.12} />
                </mesh>
                <mesh position={[0, 0.1, 0]}>
                  <cylinderGeometry args={[0.016, 0.018, 0.025, 8]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}
      {/* Reflective Semi-Transparent Double Glass Doors + Mullion + Chrome Handles */}
      <mesh position={[0, 1.05, 0.335]}>
        <planeGeometry args={[1.38, 1.72]} />
        <meshStandardMaterial
          color="#DDF2FD"
          transparent
          opacity={0.18}
          roughness={0.06}
          metalness={0.24}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 1.05, 0.342]}>
        <boxGeometry args={[0.035, 1.74, 0.025]} />
        <meshStandardMaterial color="#37474F" roughness={0.35} metalness={0.45} />
      </mesh>
      {[-0.08, 0.08].map((hx, idx) => (
        <mesh key={idx} position={[hx, 1.05, 0.356]}>
          <boxGeometry args={[0.024, 0.38, 0.025]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.25} metalness={0.75} />
        </mesh>
      ))}
    </group>
  );
};

interface KasirMinimarketSetProps {
  stageState?: StageState;
  counterState?: CounterState;
  framesIntoBeat?: number;
  frame?: number;
  fps?: number;
}

// ============================================================================
// PROCEDURAL MINIATURE DIORAMA SET: KASIR MINIMARKET (360-Deg Anti-Void)
// ============================================================================
export const KasirMinimarketSet: React.FC<KasirMinimarketSetProps> = ({
  stageState,
  counterState,
  framesIntoBeat = 0,
  frame = 0,
  fps = 30,
}) => {
  const effectiveStage = resolveEffectiveStageState(stageState, counterState);

  const counterBase = useRoundedBox(2.8, 0.92, 0.72, 4, 0.04);
  const counterTop = useRoundedBox(2.9, 0.07, 0.8, 4, 0.025);
  const monitorGeom = useRoundedBox(0.44, 0.34, 0.05, 3, 0.015);
  const qrisBaseGeom = useRoundedBox(0.18, 0.03, 0.12, 3, 0.01);
  const qrisCardGeom = useRoundedBox(0.16, 0.24, 0.015, 3, 0.008);
  const scannerHeadGeom = useRoundedBox(0.07, 0.055, 0.14, 3, 0.015);

  const snackColors = ['#E53935', '#FDD835', '#1E88E5', '#43A047', '#FB8C00', '#8E24AA'];

  const tentKey = effectiveStage?.tentCard ? JSON.stringify(effectiveStage.tentCard) : '';
  const tentCardTex = useMemo(() => {
    if (!effectiveStage?.tentCard) return null;
    return createSignCanvasTexture(effectiveStage.tentCard, 'tent');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tentKey]);

  const popupKey = effectiveStage?.popupBadge ? JSON.stringify(effectiveStage.popupBadge) : '';
  const popupBadgeTex = useMemo(() => {
    if (!effectiveStage?.popupBadge) return null;
    return createSignCanvasTexture(effectiveStage.popupBadge, 'popup');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [popupKey]);

  const aisleSignSnackTex = useMemo(
    () => createMinimarketDecalTexture('#1976D2', '#FFFFFF', 'SNACK & BISKUIT', 'LORONG 01 · PROMO'),
    [],
  );
  const aisleSignDrinkTex = useMemo(
    () => createMinimarketDecalTexture('#0288D1', '#FFFFFF', 'MINUMAN DINGIN', 'SEGAR & HEMAT'),
    [],
  );
  const aisleSignDailyTex = useMemo(
    () => createMinimarketDecalTexture('#D32F2F', '#FFFFFF', 'KEBUTUHAN HARIAN', 'LORONG 02'),
    [],
  );
  const counterStickerTex = useMemo(
    () => createMinimarketDecalTexture('#FBC02D', '#141923', 'PROMO HARI INI', 'QRIS MIN. Rp25.000'),
    [],
  );
  const welcomeMatTex = useMemo(
    () => createMinimarketDecalTexture('#263238', '#F7F8FA', 'SELAMAT DATANG'),
    [],
  );
  const posScreenTex = useMemo(() => createPosScreenTexture(), []);
  const snackTextures = useMemo(
    () => [
      createSnackPackTexture('#E53935', '#FDD835', 'CHIPS'),
      createSnackPackTexture('#1E88E5', '#FFFFFF', 'MILK'),
      createSnackPackTexture('#43A047', '#FBC02D', 'TEA'),
      createSnackPackTexture('#FB8C00', '#1E293B', 'WAFER'),
    ],
    [],
  );

  useEffect(() => {
    return () => {
      tentCardTex?.dispose();
    };
  }, [tentCardTex]);

  useEffect(() => {
    return () => {
      popupBadgeTex?.dispose();
    };
  }, [popupBadgeTex]);

  useEffect(() => {
    return () => {
      aisleSignSnackTex.dispose();
      aisleSignDrinkTex.dispose();
      aisleSignDailyTex.dispose();
      counterStickerTex.dispose();
      welcomeMatTex.dispose();
      posScreenTex.dispose();
      snackTextures.forEach((t) => t.dispose());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const popupScale = effectiveStage?.popupBadge
    ? spring({ frame: framesIntoBeat, fps, config: THEME.springs.punch, durationInFrames: 14 })
    : 0;

  const laserPulse = effectiveStage?.scannerActive
    ? 0.65 + Math.abs(Math.sin(frame * 0.85)) * 0.35
    : 0;

  const doorMode = effectiveStage?.doorState ?? 'closed';
  const doorSlide =
    doorMode === 'open'
      ? 0.42
      : doorMode === 'opening'
        ? interpolate(framesIntoBeat, [0, Math.round(fps * 0.45)], [0, 0.42], {
            easing: THEME.easings.outCubic,
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 0;
  const showDonationJar = effectiveStage?.donationJar ?? !effectiveStage?.tentCard;
  const tileRoughMap = useMemo(() => getRoughnessVariationMap('tile_floor', 2, 2), []);
  const wallRoughMap = useMemo(() => getRoughnessVariationMap('wall_matte', 3, 2), []);
  const counterRoughMap = useMemo(() => getRoughnessVariationMap('counter_laminate', 3, 1), []);

  return (
    <group>
      {/* DIORAMA BASE PLINTH */}
      <mesh position={[0, -0.14, 1.05]} receiveShadow>
        <boxGeometry args={[7.2, 0.28, 7.2]} />
        <meshStandardMaterial color="#CFD8DC" roughness={0.9} />
      </mesh>

      {/* BRIGHT CERAMIC FLOOR TILES (#E8ECEF with #CFD8DC grout lines) */}
      <mesh position={[0, 0.001, 1.05]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.9, 6.8]} />
        <meshStandardMaterial color="#CFD8DC" roughness={0.6} />
      </mesh>
      {Array.from({ length: 8 }).map((_, ix) =>
        Array.from({ length: 8 }).map((__, iz) => (
          <mesh
            key={`tile_${ix}_${iz}`}
            position={[-2.9 + ix * 0.83, 0.003, -1.85 + iz * 0.83]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[0.8, 0.8]} />
            <meshStandardMaterial
              color={(ix + iz) % 2 === 0 ? '#E8ECEF' : '#E2E7EB'}
              roughness={0.38}
              roughnessMap={tileRoughMap}
              metalness={0.05}
            />
          </mesh>
        )),
      )}

      {/* WELCOME MAT NEAR ENTRANCE */}
      <mesh position={[2.45, 0.008, 2.02]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
        <planeGeometry args={[1.35, 0.58]} />
        <meshStandardMaterial map={welcomeMatTex} roughness={0.92} />
      </mesh>

      {/* MATTE WHITE CEILING (#F7F8FA) + 4 LED PANEL LIGHT BARS */}
      <mesh position={[0, 3.12, 1.05]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.0, 6.9]} />
        <meshStandardMaterial color="#F7F8FA" roughness={0.9} />
      </mesh>
      {[-1.35, 1.35].map((nx, xi) =>
        [-0.35, 2.25].map((nz, zi) => (
          <group key={`led_${xi}_${zi}`} position={[nx, 3.07, nz]}>
            <mesh>
              <boxGeometry args={[0.26, 0.04, 2.1]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.022, 0]}>
              <boxGeometry args={[0.18, 0.02, 2.0]} />
              <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.9} />
            </mesh>
          </group>
        )),
      )}

      {/* ===================================================================== */}
      {/* 360-DEGREE ENCLOSED BRIGHT WALLS (#EEF1F4 + Baseboard + 3-Stripe)     */}
      {/* ===================================================================== */}
      {[
        { pos: [0, 1.56, -2.2] as [number, number, number], rotY: 0, w: 6.9 },
        { pos: [0, 1.56, 4.35] as [number, number, number], rotY: Math.PI, w: 6.9 },
        { pos: [-3.35, 1.56, 1.08] as [number, number, number], rotY: Math.PI / 2, w: 6.7 },
        { pos: [3.35, 1.56, 1.08] as [number, number, number], rotY: -Math.PI / 2, w: 6.7 },
      ].map((wall, idx) => (
        <group key={`wall_${idx}`} position={wall.pos} rotation={[0, wall.rotY, 0]}>
          <mesh receiveShadow>
            <boxGeometry args={[wall.w, 3.12, 0.14]} />
            <meshStandardMaterial color="#EEF1F4" roughness={0.9} roughnessMap={wallRoughMap} />
          </mesh>
          {/* Baseboard (#B0BEC5) */}
          <mesh position={[0, -1.44, 0.075]} receiveShadow>
            <boxGeometry args={[wall.w, 0.24, 0.02]} />
            <meshStandardMaterial color="#B0BEC5" roughness={0.82} />
          </mesh>
          {/* 3-Stripe Minimarket Accent at y = 2.6-2.88 */}
          <mesh position={[0, 1.24, 0.08]}>
            <boxGeometry args={[wall.w, 0.09, 0.02]} />
            <meshStandardMaterial color="#D32F2F" roughness={0.55} />
          </mesh>
          <mesh position={[0, 1.14, 0.08]}>
            <boxGeometry args={[wall.w, 0.08, 0.02]} />
            <meshStandardMaterial color="#FBC02D" roughness={0.55} />
          </mesh>
          <mesh position={[0, 1.05, 0.08]}>
            <boxGeometry args={[wall.w, 0.08, 0.02]} />
            <meshStandardMaterial color="#1976D2" roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* RIGHT WALL ENTRANCE SLIDING GLASS DOOR (Zona Pintu Kaca, x=3.26, z=2.02) */}
      <group position={[3.26, 1.22, 2.02]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[1.72, 2.42, 0.06]} />
          <meshStandardMaterial color="#37474F" roughness={0.42} metalness={0.35} />
        </mesh>
        {/* Warm outdoor peek behind sliding doors when open */}
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[1.52, 2.24]} />
          <meshStandardMaterial color="#D6ECF8" emissive="#FFF5DF" emissiveIntensity={0.45} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * (0.37 + doorSlide), 0, 0.042]}>
            <mesh>
              <planeGeometry args={[0.74, 2.22]} />
              <meshStandardMaterial
                color="#B3E5FC"
                transparent
                opacity={0.42}
                roughness={0.06}
                metalness={0.22}
              />
            </mesh>
            <mesh position={[side * -0.24, -0.05, 0.025]}>
              <boxGeometry args={[0.04, 0.38, 0.04]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.25} metalness={0.7} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ===================================================================== */}
      {/* GONDOLA AISLES & BEVERAGE CHILLER (Anti-Void Background Density)      */}
      {/* ===================================================================== */}
      {/* Main Beverage Chiller directly visible beside & behind queue (Zona Kulkas Minuman) */}
      <BeverageChiller
        position={[-0.65, 0, 4.02]}
        rotationY={Math.PI}
        headerTex={aisleSignDrinkTex}
      />

      {/* Second Beverage Chiller along Left Wall (-X) */}
      <BeverageChiller
        position={[-2.92, 0, -0.7]}
        rotationY={Math.PI / 2}
        headerTex={aisleSignDrinkTex}
      />

      {/* Gondola 1: Behind Antrean 1 facing -Z (shifted +X so it clears central Beverage Chiller) */}
      <GondolaRack
        position={[1.95, 0, 3.92]}
        rotationY={Math.PI}
        snackTextures={snackTextures}
        seedOffset={0}
      />

      {/* Gondola 2: Left Aisle behind Hero's right shoulder */}
      <GondolaRack
        position={[-2.1, 0, 2.15]}
        rotationY={Math.PI / 2}
        snackTextures={snackTextures}
        seedOffset={2}
      />

      {/* Gondola 3: Right Wall Snack Rack */}
      <GondolaRack
        position={[2.95, 0, -0.45]}
        rotationY={-Math.PI / 2}
        snackTextures={snackTextures}
        seedOffset={1}
      />

      {/* Hanging Aisle Signs */}
      {[
        { pos: [1.95, 2.55, 3.45] as [number, number, number], rotY: Math.PI, tex: aisleSignSnackTex },
        { pos: [-1.85, 2.55, 2.15] as [number, number, number], rotY: Math.PI / 2, tex: aisleSignDailyTex },
        { pos: [-0.1, 2.55, -1.75] as [number, number, number], rotY: 0, tex: aisleSignSnackTex },
      ].map((sign, idx) => (
        <group key={`aisle_sign_${idx}`} position={sign.pos} rotation={[0, sign.rotY, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.38, 0.32, 0.05]} />
            <meshStandardMaterial color="#1976D2" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.028]}>
            <planeGeometry args={[1.34, 0.29]} />
            <meshBasicMaterial map={sign.tex} />
          </mesh>
        </group>
      ))}

      {/* BACK-COUNTER SHELVES (Dense Tier-3 Clutter behind Cashier) */}
      <group position={[-0.1, 1.2, -1.95]}>
        {[-0.25, 0.25, 0.72].map((sy, rIdx) => (
          <group key={`back_row_${rIdx}`} position={[0, sy, 0]}>
            <mesh receiveShadow castShadow>
              <boxGeometry args={[3.6, 0.05, 0.28]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0, 0.142]}>
              <planeGeometry args={[3.56, 0.036]} />
              <meshBasicMaterial color={rIdx % 2 === 0 ? '#D32F2F' : '#FBC02D'} />
            </mesh>
            <ProceduralShelfClutter
              shelfWidth={3.35}
              itemCount={13}
              snackTextures={snackTextures}
              rowIndex={rIdx + 3}
              seedOffset={rIdx + 1}
              depthZ={-0.01}
            />
          </group>
        ))}
      </group>

      {/* ===================================================================== */}
      {/* CASHIER COUNTER (Central Anchor)                                      */}
      {/* ===================================================================== */}
      <group position={[0.0, 0, -0.15]}>
        <mesh position={[0.45, 0.61, 0.366]}>
          <planeGeometry args={[0.72, 0.18]} />
          <meshBasicMaterial map={counterStickerTex} />
        </mesh>
        <mesh geometry={counterBase} position={[0, 0.46, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={THEME.colors.counterSlate} roughness={0.84} roughnessMap={wallRoughMap} />
        </mesh>
        <mesh geometry={counterTop} position={[0, 0.94, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={THEME.colors.counterTop} roughness={0.62} roughnessMap={counterRoughMap} />
        </mesh>

        <mesh position={[0, 0.81, 0.365]}>
          <boxGeometry args={[2.78, 0.055, 0.02]} />
          <meshStandardMaterial color="#D32F2F" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.75, 0.365]}>
          <boxGeometry args={[2.78, 0.04, 0.02]} />
          <meshStandardMaterial color="#FBC02D" roughness={0.6} />
        </mesh>

        {/* Mini Impulse-Buy Rack & Candy Jars on Front-Right Edge of Counter */}
        <group position={[1.05, 0.98, 0.24]}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <boxGeometry args={[0.42, 0.16, 0.18]} />
            <meshStandardMaterial color="#37474F" roughness={0.65} />
          </mesh>
          {[-0.13, 0, 0.13].map((cx, ci) => (
            <group key={ci} position={[cx, 0.19, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.045, 0.045, 0.11, 10]} />
                <meshStandardMaterial color={snackColors[ci]} roughness={0.35} />
              </mesh>
              <mesh position={[0, 0.06, 0]}>
                <cylinderGeometry args={[0.048, 0.048, 0.02, 10]} />
                <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
              </mesh>
            </group>
          ))}
        </group>

        {/* POS Monitor with Realistic POS Interface CanvasTexture + EDC Terminal */}
        <group position={[-0.76, 1.15, -0.06]} rotation={[0, 0.28, 0]}>
          <mesh geometry={monitorGeom} castShadow>
            <meshStandardMaterial color="#252A34" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, -0.027]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.38, 0.28]} />
            <meshBasicMaterial map={posScreenTex} />
          </mesh>
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.04, 0.08, 0.16, 12]} />
            <meshStandardMaterial color="#252A34" roughness={0.5} />
          </mesh>
        </group>

        {/* Detailed EDC Card Terminal & Receipt Printer beside POS */}
        <group position={[-1.08, 1.03, 0.06]} rotation={[0, 0.18, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.14, 0.11, 0.18]} />
            <meshStandardMaterial color="#1E293B" roughness={0.52} />
          </mesh>
          <mesh position={[0, 0.06, 0.035]} rotation={[-0.35, 0, 0]}>
            <planeGeometry args={[0.095, 0.052]} />
            <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[-0.028, 0.056, 0.072]}>
            <boxGeometry args={[0.024, 0.012, 0.014]} />
            <meshStandardMaterial color="#EF4444" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.056, 0.072]}>
            <boxGeometry args={[0.024, 0.012, 0.014]} />
            <meshStandardMaterial color="#FACC15" roughness={0.4} />
          </mesh>
          <mesh position={[0.028, 0.056, 0.072]}>
            <boxGeometry args={[0.024, 0.012, 0.014]} />
            <meshStandardMaterial color="#10B981" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.075, -0.045]} rotation={[-0.2, 0, 0]}>
            <planeGeometry args={[0.07, 0.06]} />
            <meshBasicMaterial color="#F8FAFC" />
          </mesh>
        </group>

        {/* Hero Prop: Transparent Donation Box/Jar on Counter Right */}
        {showDonationJar && (
          <group position={[0.58, 1.064, 0.14]} rotation={[0, -0.22, 0]}>
            <PropMesh prop="toples_donasi" frame={frame} fps={fps} />
          </group>
        )}

        {/* QRIS ACRYLIC STAND */}
        {!effectiveStage?.hideQrisStand && (
          <group position={[-0.46, 0.985, 0.16]} rotation={[0, 0.22, 0]}>
            <mesh geometry={qrisBaseGeom} castShadow>
              <meshStandardMaterial color="#2A2F38" roughness={0.55} />
            </mesh>
            <mesh
              geometry={qrisCardGeom}
              position={[0, 0.13, 0]}
              rotation={[-0.14, 0, 0]}
              castShadow
            >
              <meshStandardMaterial color="#FAF8F4" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.22, 0.011]} rotation={[-0.14, 0, 0]}>
              <planeGeometry args={[0.14, 0.036]} />
              <meshBasicMaterial color={THEME.colors.heroAccent} />
            </mesh>
            {[
              [-0.035, 0.14],
              [0.035, 0.14],
              [-0.035, 0.07],
              [0, 0.105],
              [0.035, 0.07],
            ].map(([qx, qy], idx) => (
              <mesh key={idx} position={[qx, qy, 0.012]} rotation={[-0.14, 0, 0]}>
                <planeGeometry args={[0.028, 0.028]} />
                <meshBasicMaterial color="#1B1C22" />
              </mesh>
            ))}
          </group>
        )}

        {/* BARCODE SCANNER STAND + OPTIONAL EMISSIVE RED LASER BEAM */}
        <group position={[0.22, 0.98, -0.14]} rotation={[0, -0.38, 0]}>
          <mesh position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.055, 0.068, 0.025, 14]} />
            <meshStandardMaterial color="#232832" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.11, -0.02]} rotation={[0.25, 0, 0]} castShadow>
            <cylinderGeometry args={[0.016, 0.02, 0.2, 10]} />
            <meshStandardMaterial color="#2B313D" roughness={0.55} />
          </mesh>
          <mesh
            geometry={scannerHeadGeom}
            position={[0, 0.21, 0.025]}
            rotation={[0.42, 0, 0]}
            castShadow
          >
            <meshStandardMaterial color="#323946" roughness={0.45} />
          </mesh>

          {laserPulse > 0 && (
            <group>
              <mesh position={[0, 0.12, 0.16]} rotation={[-0.95, 0, 0]}>
                <coneGeometry args={[0.14, 0.34, 16, 1, true]} />
                <meshBasicMaterial
                  color="#FF2E24"
                  transparent
                  opacity={0.28 * laserPulse}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
              <mesh position={[-0.14, 0.06, 0.22]} rotation={[-Math.PI / 2, 0, 0.35]}>
                <planeGeometry args={[0.34, 0.014]} />
                <meshBasicMaterial color="#FF3B30" toneMapped={false} />
              </mesh>
              <pointLight
                position={[-0.1, 0.14, 0.18]}
                color="#FF3B30"
                intensity={1.6 * laserPulse}
                distance={0.95}
              />
            </group>
          )}
        </group>

        {/* =================================================================== */}
        {/* UNIVERSAL DATA-DRIVEN STAGE STATE vs LEGACY DEFAULT ITEMS           */}
        {/* =================================================================== */}
        {effectiveStage ? (
          <group>
            {tentCardTex && (
              <group position={[0.56, 0.975, 0.14]} rotation={[0, -0.28, 0]}>
                <mesh position={[0, 0.08, 0.028]} rotation={[-0.24, 0, 0]} castShadow>
                  <planeGeometry args={[0.22, 0.16]} />
                  <meshStandardMaterial map={tentCardTex} roughness={0.35} />
                </mesh>
                <mesh position={[0, 0.08, -0.028]} rotation={[0.24, Math.PI, 0]} castShadow>
                  <planeGeometry args={[0.22, 0.16]} />
                  <meshStandardMaterial map={tentCardTex} roughness={0.35} />
                </mesh>
              </group>
            )}

            {popupBadgeTex && popupScale > 0.01 && (
              <group
                position={[-0.48, 1.32, -0.04]}
                rotation={[0, 0.28, 0]}
                scale={[popupScale, popupScale, popupScale]}
              >
                <mesh castShadow>
                  <boxGeometry args={[0.26, 0.13, 0.022]} />
                  <meshStandardMaterial color="#E7B448" roughness={0.4} />
                </mesh>
                <mesh position={[0, 0, 0.013]}>
                  <planeGeometry args={[0.24, 0.115]} />
                  <meshBasicMaterial map={popupBadgeTex} toneMapped={false} />
                </mesh>
              </group>
            )}

            {(effectiveStage.surfaceProps ?? []).map((sp, idx) => {
              const slotCfg =
                COUNTER_SURFACE_SLOTS[sp.slot] ?? COUNTER_SURFACE_SLOTS.counter_center!;
              return (
                <SurfaceProp
                  key={`${sp.slot}_${sp.prop}_${idx}`}
                  prop={sp.prop}
                  slotPosition={slotCfg.pos}
                  rotationY={sp.rotationY ?? slotCfg.rotY}
                  anim={sp.anim ?? 'none'}
                  framesIntoBeat={framesIntoBeat}
                  frame={frame}
                  fps={fps}
                />
              );
            })}
          </group>
        ) : (
          <group position={[-0.12, 1.07, 0.1]}>
            <mesh castShadow>
              <boxGeometry args={[0.16, 0.2, 0.1]} />
              <meshStandardMaterial color="#E7B448" roughness={0.62} />
            </mesh>
            <mesh position={[0.15, -0.02, -0.03]} castShadow>
              <cylinderGeometry args={[0.042, 0.042, 0.18, 14]} />
              <meshStandardMaterial color="#4B8AA8" roughness={0.45} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};
