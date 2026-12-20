import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type {
  ActorSlotId,
  CameraPresetId,
  StageState,
  SurfacePropSpec,
  SurfaceSlotId,
} from '../../schema/timeline.schema';
import type { CameraPresetConfig, SlotTransform } from './KasirMinimarket';
import { useRoundedBox } from '../geometry';
import { getMicroBumpMap, getRoughnessVariationMap } from '../materials';
import { SurfaceProp } from '../Props';

// ============================================================================
// SEMANTIC ACTOR SLOTS FOR STAGE KAFE (Strict 180-Degree Rule + Anti-Clipping)
// ============================================================================
export const KAFE_SLOTS: Partial<Record<ActorSlotId, SlotTransform>> = {
  slot_kafe_hero: {
    position: [0.06, 0, 0.88],
    rotationY: Math.PI - 0.12,
  },
  slot_kafe_barista: {
    position: [-0.12, 0, -1.02],
    rotationY: 0.1,
  },
  slot_kafe_antrean: {
    position: [0.48, 0, 2.18],
    rotationY: Math.PI + 0.08,
  },
  slot_kafe_antrean_2: {
    position: [-0.15, 0, 2.98],
    rotationY: Math.PI - 0.06,
  },
  slot_kafe_antrean_3: {
    position: [0.58, 0, 3.74],
    rotationY: Math.PI + 0.1,
  },
  // Cross-world fallbacks
  depan_kasir: {
    position: [0.06, 0, 0.88],
    rotationY: Math.PI - 0.12,
  },
  belakang_kasir: {
    position: [-0.12, 0, -1.02],
    rotationY: 0.1,
  },
  antrean_1: {
    position: [0.48, 0, 2.18],
    rotationY: Math.PI + 0.08,
  },
  antrean_2: {
    position: [-0.15, 0, 2.98],
    rotationY: Math.PI - 0.06,
  },
};

// ============================================================================
// BAR COUNTER SURFACE SLOTS (Anti-Floating: Counter Top Y = 0.960m)
// ============================================================================
export const KAFE_COUNTER_TOP_Y = 0.96;

export const KAFE_SURFACE_SLOTS: Partial<
  Record<SurfaceSlotId, { pos: [number, number, number]; rotY: number }>
> = {
  kafe_counter_left: { pos: [-0.24, KAFE_COUNTER_TOP_Y, -0.34], rotY: 0.14 },
  kafe_counter_center: { pos: [0.0, KAFE_COUNTER_TOP_Y, -0.34], rotY: 0.04 },
  kafe_counter_right: { pos: [0.24, KAFE_COUNTER_TOP_Y, -0.28], rotY: 0.18 },
  kafe_counter_far_right: { pos: [0.34, KAFE_COUNTER_TOP_Y, -0.46], rotY: 0.28 },
  // Generic counter & table fallbacks mapped cleanly onto the bar counter
  counter_left: { pos: [-0.24, KAFE_COUNTER_TOP_Y, -0.34], rotY: 0.14 },
  counter_center: { pos: [0.0, KAFE_COUNTER_TOP_Y, -0.34], rotY: 0.04 },
  counter_right: { pos: [0.24, KAFE_COUNTER_TOP_Y, -0.28], rotY: 0.18 },
  counter_far_left: { pos: [-0.48, KAFE_COUNTER_TOP_Y, -0.34], rotY: 0.22 },
  counter_far_right: { pos: [0.34, KAFE_COUNTER_TOP_Y, -0.46], rotY: 0.28 },
  table_hero_plate: { pos: [-0.24, KAFE_COUNTER_TOP_Y, -0.34], rotY: 0.12 },
  table_hero_drink: { pos: [0.0, KAFE_COUNTER_TOP_Y, -0.34], rotY: 0.04 },
  table_hero_cash: { pos: [0.24, KAFE_COUNTER_TOP_Y, -0.28], rotY: 0.18 },
  table_center_kerupuk: { pos: [0.34, KAFE_COUNTER_TOP_Y, -0.46], rotY: 0.28 },
  table_neighbor_plate: { pos: [-0.24, KAFE_COUNTER_TOP_Y, -0.34], rotY: 0.1 },
  table_neighbor_drink: { pos: [0.0, KAFE_COUNTER_TOP_Y, -0.34], rotY: 0.0 },
  etalase_cash_only: { pos: [0.34, KAFE_COUNTER_TOP_Y, -0.46], rotY: 0.28 },
};

const DEFAULT_KAFE_SURFACE_PROPS: SurfacePropSpec[] = [
  { slot: 'kafe_counter_left', prop: 'cup_kopi_regular' },
  { slot: 'kafe_counter_center', prop: 'cup_kopi_large' },
  { slot: 'kafe_counter_right', prop: 'mesin_edc' },
  { slot: 'kafe_counter_far_right', prop: 'papan_promo_kafe' },
];

// ============================================================================
// 9:16 NARRATIVE CAMERA PRESETS FOR STAGE KAFE (6 Calibrated + 7 New Techniques)
// ============================================================================
export const KAFE_CAMERAS: Partial<Record<CameraPresetId, CameraPresetConfig>> = {
  kafe_wide_establish: {
    position: [2.64, 2.04, 4.46],
    lookAt: [0.08, 1.54, -0.55],
    dollyEndPosition: [2.54, 2.02, 4.28],
    dollyEndLookAt: [0.08, 1.54, -0.55],
    fov: 49.5,
    fovEnd: 48,
    easing: 'outCubic',
  },
  kafe_hero_medium: {
    position: [1.85, 1.46, -1.85],
    lookAt: [-0.06, 1.24, 0.88],
    dollyEndPosition: [1.75, 1.45, -1.7],
    dollyEndLookAt: [-0.06, 1.24, 0.88],
    fov: 42,
    fovEnd: 40.5,
    easing: 'outCubic',
  },
  kafe_hero_closeup: {
    position: [1.67, 1.4, -1.6],
    lookAt: [0.02, 1.38, 0.88],
    dollyEndPosition: [1.58, 1.39, -1.48],
    dollyEndLookAt: [0.02, 1.38, 0.88],
    fov: 29,
    fovEnd: 27.5,
    easing: 'outCubic',
  },
  kafe_hero_panic_dutch: {
    position: [1.38, 1.44, -1.9],
    lookAt: [-0.04, 1.38, 0.88],
    dollyEndPosition: [1.28, 1.43, -1.72],
    dollyEndLookAt: [-0.04, 1.38, 0.88],
    fov: 31,
    fovEnd: 29,
    rollRad: 0.06,
    easing: 'outExpo',
  },
  kafe_hero_defeat_high: {
    position: [1.54, 1.78, -1.46],
    lookAt: [0.06, 1.35, 0.88],
    dollyEndPosition: [1.46, 1.75, -1.36],
    dollyEndLookAt: [0.06, 1.35, 0.88],
    fov: 37,
    fovEnd: 35.5,
    easing: 'outCubic',
  },
  kafe_barista_reaction: {
    position: [1.52, 1.42, 1.74],
    lookAt: [-0.12, 1.44, -1.02],
    dollyEndPosition: [1.42, 1.42, 1.58],
    dollyEndLookAt: [-0.12, 1.44, -1.02],
    fov: 36.5,
    fovEnd: 35,
    easing: 'outCubic',
  },
  kafe_barista_skakmat_low: {
    position: [1.38, 1.24, 1.44],
    lookAt: [-0.12, 1.34, -1.02],
    dollyEndPosition: [1.26, 1.22, 1.26],
    dollyEndLookAt: [-0.12, 1.35, -1.02],
    fov: 32,
    fovEnd: 30.5,
    easing: 'outCubic',
  },
  kafe_ots_barista: {
    position: [1.32, 1.48, 1.85],
    lookAt: [-0.08, 1.25, -0.65],
    dollyEndPosition: [1.24, 1.47, 1.72],
    dollyEndLookAt: [-0.08, 1.25, -0.65],
    fov: 36,
    fovEnd: 34.5,
    easing: 'outCubic',
  },
  kafe_queue_pressure: {
    position: [0.92, 1.56, -0.25],
    lookAt: [0.22, 1.44, 2.96],
    dollyEndPosition: [0.9, 1.56, -0.12],
    dollyEndLookAt: [0.22, 1.44, 2.96],
    orbitDeg: 4,
    fov: 43,
    fovEnd: 41.5,
    easing: 'outCubic',
  },
  kafe_table_cup_reveal: {
    position: [1.25, 1.62, 0.72],
    lookAt: [-0.02, 1.02, -0.35],
    dollyEndPosition: [1.16, 1.58, 0.62],
    dollyEndLookAt: [-0.02, 1.02, -0.35],
    fov: 36,
    fovEnd: 34,
    easing: 'outCubic',
  },
  kafe_fourth_wall_stare: {
    position: [0.54, 1.38, -2.16],
    lookAt: [0.06, 1.38, 0.88],
    dollyEndPosition: [0.52, 1.38, -2.08],
    dollyEndLookAt: [0.06, 1.38, 0.88],
    fov: 31,
    fovEnd: 29.8,
    disableRoll: true,
    easing: 'inOutSine',
  },
  kafe_hook_pullout: {
    position: [0.44, 1.4, -1.78],
    lookAt: [0.06, 1.38, 0.88],
    dollyEndPosition: [0.58, 1.38, -2.22],
    dollyEndLookAt: [0.06, 1.38, 0.88],
    fov: 21,
    fovEnd: 33,
    disableRoll: true,
    rollRad: 0,
    easing: 'outExpo',
  },
  // --- NEW 10-TECHNIQUE LIVING CAMERA PRESETS ---
  kafe_hero_orbit_smug: {
    position: [1.58, 1.44, -1.78],
    lookAt: [-0.02, 1.26, 0.88],
    dollyEndPosition: [1.52, 1.44, -1.68],
    dollyEndLookAt: [-0.02, 1.26, 0.88],
    orbitDeg: 10,
    fov: 40,
    fovEnd: 38.5,
    easing: 'outCubic',
  },
  kafe_barista_tilt_serve: {
    position: [1.38, 1.48, 1.56],
    lookAt: [-0.1, 1.46, -0.95],
    dollyEndPosition: [1.26, 1.42, 1.38],
    dollyEndLookAt: [-0.04, 1.14, -0.45],
    fov: 36,
    fovEnd: 33.5,
    easing: 'outCubic',
  },
  kafe_vertigo_panic: {
    position: [0.89, 1.41, -0.94],
    lookAt: [-0.05, 1.38, 0.88],
    dollyEndPosition: [1.46, 1.42, -2.05],
    dollyEndLookAt: [-0.05, 1.38, 0.88],
    fov: 42.5,
    fovEnd: 27,
    rollRad: 0.11,
    easing: 'outCubic',
  },
  // --- 7 NEW CAMERA TECHNIQUES ---
  kafe_ots_barista_to_raka: {
    position: [0.5, 1.38, -1.9],
    lookAt: [-0.04, 1.3, 0.88],
    dollyEndPosition: [0.48, 1.38, -1.8],
    dollyEndLookAt: [-0.04, 1.3, 0.88],
    fov: 42,
    fovEnd: 40.5,
    easing: 'outCubic',
  },
  kafe_prop_insert_macro: {
    position: [1.02, 1.58, 0.84],
    lookAt: [0.15, 1.03, -0.35],
    dollyEndPosition: [0.96, 1.55, 0.78],
    dollyEndLookAt: [0.15, 1.03, -0.35],
    fov: 32,
    fovEnd: 30.5,
    easing: 'outCubic',
  },
  kafe_dutch_panic: {
    position: [1.38, 1.42, -1.9],
    lookAt: [-0.05, 1.38, 0.88],
    dollyEndPosition: [1.26, 1.41, -1.66],
    dollyEndLookAt: [-0.05, 1.38, 0.88],
    fov: 29.5,
    fovEnd: 28,
    rollRad: 0.122,
    easing: 'outCubic',
  },
  kafe_low_angle_menu_shock: {
    position: [-0.42, 1.44, 0.84],
    lookAt: [-0.48, 2.42, -2.11],
    dollyEndPosition: [-0.42, 1.46, 0.72],
    dollyEndLookAt: [-0.48, 2.42, -2.11],
    fov: 40,
    fovEnd: 38.5,
    easing: 'outCubic',
  },
  kafe_low_angle_menu_addon: {
    position: [0.56, 1.44, 0.84],
    lookAt: [0.54, 2.42, -2.11],
    dollyEndPosition: [0.56, 1.46, 0.72],
    dollyEndLookAt: [0.54, 2.42, -2.11],
    fov: 40,
    fovEnd: 38.5,
    easing: 'outCubic',
  },
  kafe_queue_compress: {
    position: [0.88, 1.52, -1.12],
    lookAt: [0.32, 1.46, 2.95],
    dollyEndPosition: [0.86, 1.52, -0.96],
    dollyEndLookAt: [0.32, 1.46, 2.95],
    fov: 28,
    fovEnd: 26.5,
    easing: 'outCubic',
  },
  kafe_top_down_counter: {
    position: [-0.26, 1.74, 0.16],
    lookAt: [0.15, 1.07, -0.34],
    dollyEndPosition: [-0.24, 1.7, 0.12],
    dollyEndLookAt: [0.15, 0.99, -0.34],
    fov: 42,
    fovEnd: 40.5,
    easing: 'outCubic',
  },
  kafe_fourth_wall_snap: {
    position: [0.54, 1.38, -2.16],
    lookAt: [0.06, 1.38, 0.88],
    dollyEndPosition: [0.54, 1.38, -2.16],
    dollyEndLookAt: [0.06, 1.38, 0.88],
    fov: 34,
    fovEnd: 25,
    snapDurationSec: 0.22,
    disableRoll: true,
    rollRad: 0,
    easing: 'outCubic',
  },
};

// ============================================================================
// PROCEDURAL CANVAS TEXTURES (Terrazzo Floor, Wood Slats, Menu Board)
// ============================================================================
function createKafeFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#CEC0AE';
    ctx.fillRect(0, 0, 512, 512);
    const tile = 128;
    for (let x = 0; x < 4; x++) {
      for (let y = 0; y < 4; y++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#D9CCBA' : '#D0C2AF';
        ctx.fillRect(x * tile + 2, y * tile + 2, tile - 4, tile - 4);
      }
    }
    // Subtle terrazzo speckles
    for (let i = 0; i < 240; i++) {
      const sx = (i * 73) % 512;
      const sy = (i * 137) % 512;
      ctx.fillStyle = i % 3 === 0 ? '#9E8D79' : i % 3 === 1 ? '#B8A895' : '#EFE7DB';
      ctx.fillRect(sx, sy, 4, 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKafeWoodTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#6E472D';
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 32; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(38, 22, 12, 0.16)' : 'rgba(180, 125, 82, 0.1)';
      ctx.fillRect(0, i * 8, 512, 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKafeMenuBoardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 720;
  c.height = 280;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Dark slate-espresso menu board with warm gold trim
    ctx.fillStyle = '#1E242B';
    ctx.fillRect(0, 0, 720, 280);
    ctx.strokeStyle = '#C89B5B';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 700, 260);

    // Header
    ctx.fillStyle = '#2E5344';
    ctx.fillRect(18, 18, 684, 58);
    ctx.fillStyle = '#FAF6EC';
    ctx.font = '900 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KOPI SENJA  •  MENU BAR', 360, 58);

    // Menu rows
    ctx.textAlign = 'left';
    ctx.font = '700 24px sans-serif';
    const items = [
      ['ES KOPI SUSU (REG)', '18K'],
      ['ES KOPI SUSU (LRG)', '21K'],
      ['AMERICANO ICE', '15K'],
      ['CROISSANT BUTTER', '22K'],
    ];
    items.forEach(([name, price], i) => {
      const y = 118 + i * 38;
      ctx.fillStyle = '#E5DEC9';
      ctx.fillText(name, 42, y);
      ctx.fillStyle = '#FBBF24';
      ctx.textAlign = 'right';
      ctx.fillText(price, 355, y);
      ctx.textAlign = 'left';
    });

    // Right column add-ons
    ctx.strokeStyle = 'rgba(200, 155, 91, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(385, 92);
    ctx.lineTo(385, 252);
    ctx.stroke();

    ctx.fillStyle = '#D97706';
    ctx.font = '900 22px sans-serif';
    ctx.fillText('ADD-ON FAVORIT', 415, 118);

    const addons = [
      ['OAT MILK', '+10K'],
      ['EXTRA SHOT', '+8K'],
      ['CARAMEL SYRUP', '+6K'],
    ];
    ctx.font = '700 22px sans-serif';
    addons.forEach(([name, price], i) => {
      const y = 158 + i * 38;
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(name, 415, y);
      ctx.fillStyle = '#34D399';
      ctx.textAlign = 'right';
      ctx.fillText(price, 678, y);
      ctx.textAlign = 'left';
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    g.addColorStop(0, 'rgba(18, 14, 10, 0.48)');
    g.addColorStop(1, 'rgba(18, 14, 10, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
}

function createKafePosterTexture(
  variant: 'slow_brew' | 'fresh_roast',
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 340;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = variant === 'slow_brew' ? '#F5EFE4' : '#234235';
    ctx.fillRect(0, 0, 256, 340);
    ctx.strokeStyle = variant === 'slow_brew' ? '#2E5344' : '#D4A373';
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, 224, 308);

    // Stylized Coffee Cup / Bean Minimalist Art
    ctx.fillStyle = variant === 'slow_brew' ? '#2E5344' : '#F4EAE0';
    ctx.beginPath();
    ctx.arc(128, 138, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = variant === 'slow_brew' ? '#C68B59' : '#6E472D';
    ctx.beginPath();
    ctx.ellipse(128, 138, 22, 34, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = variant === 'slow_brew' ? '#F5EFE4' : '#F4EAE0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(120, 108);
    ctx.quadraticCurveTo(136, 138, 122, 168);
    ctx.stroke();

    ctx.fillStyle = variant === 'slow_brew' ? '#1E293B' : '#FAF6EC';
    ctx.font = '900 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(variant === 'slow_brew' ? 'SLOW BREW' : 'FRESH ROAST', 128, 244);
    ctx.fillStyle = variant === 'slow_brew' ? '#8A5A36' : '#E2B887';
    ctx.font = '700 16px sans-serif';
    ctx.fillText(variant === 'slow_brew' ? 'ARABICA • EST. 2024' : 'KOPI SENJA • DAILY', 128, 276);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// TIER-3 PROCEDURAL SYRUP & BEAN SHELF CLUTTER
// ============================================================================
const SYRUP_COLORS = ['#92400E', '#D97706', '#2E5344', '#7C2D12', '#B45309', '#475569'];

const KafeBackShelfClutter: React.FC = () => {
  const items = Array.from({ length: 11 });
  return (
    <group position={[0, 1.64, -2.06]}>
      {/* Wooden Floating Shelf */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.04, 0.24]} />
        <meshStandardMaterial color="#5C3B24" roughness={0.74} />
      </mesh>
      {items.map((_, idx) => {
        const x = -1.05 + idx * 0.21;
        const isJar = idx % 3 === 0;
        const h = isJar ? 0.16 : 0.22 + (idx % 2) * 0.03;
        const color = SYRUP_COLORS[idx % SYRUP_COLORS.length];
        return (
          <group key={idx} position={[x, 0.02 + h / 2, 0]} rotation={[0, (idx % 5) * 0.08, 0]}>
            {isJar ? (
              <>
                <mesh castShadow>
                  <cylinderGeometry args={[0.048, 0.048, h, 14]} />
                  <meshStandardMaterial color="#4A3222" roughness={0.65} />
                </mesh>
                <mesh position={[0, h / 2 + 0.01, 0]}>
                  <cylinderGeometry args={[0.05, 0.05, 0.02, 14]} />
                  <meshStandardMaterial color="#CBD5E1" roughness={0.3} metalness={0.6} />
                </mesh>
              </>
            ) : (
              <>
                <mesh castShadow>
                  <cylinderGeometry args={[0.03, 0.034, h, 12]} />
                  <meshPhysicalMaterial
                    color={color}
                    roughness={0.18}
                    clearcoat={0.5}
                    clearcoatRoughness={0.15}
                  />
                </mesh>
                <mesh position={[0, h / 2 + 0.018, 0]}>
                  <cylinderGeometry args={[0.01, 0.012, 0.036, 8]} />
                  <meshStandardMaterial color="#1E293B" roughness={0.5} />
                </mesh>
              </>
            )}
          </group>
        );
      })}
    </group>
  );
};

// ============================================================================
// MAIN KAFE 3D SET
// ============================================================================
interface KafeSetProps {
  stageState?: StageState;
  framesIntoBeat: number;
  frame: number;
  fps: number;
}

export const KafeSet: React.FC<KafeSetProps> = ({
  stageState,
  framesIntoBeat,
  frame,
  fps,
}) => {
  const floorTex = useMemo(() => createKafeFloorTexture(), []);
  const woodTex = useMemo(() => createKafeWoodTexture(), []);
  const menuTex = useMemo(() => createKafeMenuBoardTexture(), []);
  const shadowTex = useMemo(() => createContactShadowTex(), []);
  const posterSlowBrewTex = useMemo(() => createKafePosterTexture('slow_brew'), []);
  const posterFreshRoastTex = useMemo(() => createKafePosterTexture('fresh_roast'), []);

  const wallRoughMap = useMemo(() => getRoughnessVariationMap('warteg_wall_matte', 3, 2), []);
  const wallBumpMap = useMemo(() => getMicroBumpMap('wall_plaster', 3, 2), []);
  const floorRoughMap = useMemo(() => getRoughnessVariationMap('warteg_floor_tile', 4, 4), []);
  const woodRoughMap = useMemo(() => getRoughnessVariationMap('warteg_wood_satin', 3, 2), []);
  const woodBumpMap = useMemo(() => getMicroBumpMap('wood_grain', 3, 2), []);
  const stoneRoughMap = useMemo(() => getRoughnessVariationMap('ceramic_glaze', 3, 2), []);
  const steelRoughMap = useMemo(() => getRoughnessVariationMap('brushed_steel', 2, 2), []);

  useEffect(() => {
    return () => {
      floorTex.dispose();
      woodTex.dispose();
      menuTex.dispose();
      shadowTex.dispose();
      posterSlowBrewTex.dispose();
      posterFreshRoastTex.dispose();
    };
  }, [floorTex, woodTex, menuTex, shadowTex, posterSlowBrewTex, posterFreshRoastTex]);

  const barCounterBaseGeom = useRoundedBox(2.6, 0.9, 0.56, 3, 0.02);
  const barCounterTopGeom = useRoundedBox(2.72, 0.06, 0.66, 3, 0.015);
  const backCounterGeom = useRoundedBox(2.8, 0.9, 0.54, 3, 0.02);
  const pastryCaseGeom = useRoundedBox(0.56, 0.36, 0.38, 3, 0.015);

  const surfaceProps = stageState?.surfaceProps ?? DEFAULT_KAFE_SURFACE_PROPS;
  const hideQrisStand = stageState?.hideQrisStand ?? false;

  return (
    <group>
      {/* ===================================================================== */}
      {/* FLOOR & 360-DEGREE ENCLOSED KAFE ROOM                                 */}
      {/* ===================================================================== */}
      <mesh position={[0, 0, 0.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8.5, 9.0]} />
        <meshPhysicalMaterial
          map={floorTex}
          roughness={1.0}
          roughnessMap={floorRoughMap}
          clearcoat={0.22}
          clearcoatRoughness={0.32}
        />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 3.2, 0.8]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.5, 9.0]} />
        <meshStandardMaterial color="#E9DFCE" roughness={0.92} />
      </mesh>

      {/* Back Wall (Z = -2.28) */}
      <mesh position={[0, 1.6, -2.28]} receiveShadow>
        <boxGeometry args={[7.4, 3.2, 0.12]} />
        <meshPhysicalMaterial
          color="#EFE6D5"
          roughness={1.0}
          roughnessMap={wallRoughMap}
          bumpMap={wallBumpMap}
          bumpScale={0.006}
        />
      </mesh>
      {/* Vertical Dark-Oak Wooden Slats Accent on Back Wall */}
      {Array.from({ length: 17 }).map((_, si) => {
        const sx = -2.8 + si * 0.35;
        return (
          <mesh key={si} position={[sx, 1.55, -2.2]} castShadow receiveShadow>
            <boxGeometry args={[0.09, 2.9, 0.04]} />
            <meshStandardMaterial color="#5A3A24" roughness={0.76} />
          </mesh>
        );
      })}
      {/* Emerald Sage Lower Wall Wainscot */}
      <mesh position={[0, 0.48, -2.19]} receiveShadow>
        <boxGeometry args={[7.2, 0.96, 0.04]} />
        <meshStandardMaterial color="#2E5344" roughness={0.82} />
      </mesh>

      {/* Right Wall (X = 3.45) with Walnut Wainscoting & Matte Plaster */}
      <mesh position={[3.45, 1.6, 0.8]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[8.5, 3.2, 0.12]} />
        <meshPhysicalMaterial color="#ECE2D0" roughness={0.88} roughnessMap={wallRoughMap} />
      </mesh>
      <mesh position={[3.38, 0.5, 0.8]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[8.4, 1.0, 0.04]} />
        <meshStandardMaterial map={woodTex} color="#8D6142" roughness={0.55} />
      </mesh>
      <mesh position={[3.36, 1.01, 0.8]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[8.4, 0.045, 0.06]} />
        <meshStandardMaterial color="#4D311E" roughness={0.52} />
      </mesh>

      {/* Left Wall with Matte-Black Storefront Window, Wooden Blinds & Cool 5500K Daylight (X = -3.35) */}
      <group position={[-3.35, 0, 0.8]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[-1.8, 1.6, 0]} receiveShadow>
          <boxGeometry args={[4.8, 3.2, 0.12]} />
          <meshPhysicalMaterial color="#ECE2D0" roughness={0.88} roughnessMap={wallRoughMap} />
        </mesh>
        <mesh position={[2.6, 1.6, 0]} receiveShadow>
          <boxGeometry args={[3.2, 3.2, 0.12]} />
          <meshPhysicalMaterial color="#ECE2D0" roughness={0.88} roughnessMap={wallRoughMap} />
        </mesh>
        {/* Walnut Wainscoting along Left Wall */}
        <mesh position={[-1.8, 0.5, 0.06]} receiveShadow>
          <boxGeometry args={[4.8, 1.0, 0.035]} />
          <meshStandardMaterial map={woodTex} color="#8D6142" roughness={0.55} />
        </mesh>
        <mesh position={[2.6, 0.5, 0.06]} receiveShadow>
          <boxGeometry args={[3.2, 1.0, 0.035]} />
          <meshStandardMaterial map={woodTex} color="#8D6142" roughness={0.55} />
        </mesh>
        <mesh position={[0.6, 2.65, 0]}>
          <boxGeometry args={[1.8, 1.1, 0.12]} />
          <meshStandardMaterial color="#ECE2D0" roughness={0.88} />
        </mesh>
        <mesh position={[0.6, 0.5, 0]}>
          <boxGeometry args={[1.8, 1.0, 0.12]} />
          <meshStandardMaterial map={woodTex} color="#8D6142" roughness={0.55} />
        </mesh>
        {/* Matte-Black Aluminum Window Frame + Blinds + Soft Cool 5500K Glass */}
        <mesh position={[0.6, 1.56, -0.04]}>
          <planeGeometry args={[1.7, 1.24]} />
          <meshBasicMaterial color="#E6F4FF" />
        </mesh>
        {[0, 0.11, 0.22, 0.33].map((by, bi) => (
          <mesh key={`lb_${bi}`} position={[0.6, 2.08 - by, 0.02]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[1.66, 0.04, 0.015]} />
            <meshStandardMaterial color="#7C5234" roughness={0.58} />
          </mesh>
        ))}
        <mesh position={[0.6, 2.18, 0.04]}>
          <boxGeometry args={[1.78, 0.055, 0.06]} />
          <meshStandardMaterial color="#1E242B" roughness={0.32} metalness={0.45} />
        </mesh>
        <mesh position={[0.6, 0.99, 0.04]}>
          <boxGeometry args={[1.78, 0.055, 0.06]} />
          <meshStandardMaterial color="#1E242B" roughness={0.32} metalness={0.45} />
        </mesh>
        <mesh position={[0.6, 1.58, 0.04]}>
          <boxGeometry args={[0.045, 1.22, 0.05]} />
          <meshStandardMaterial color="#1E242B" roughness={0.32} metalness={0.45} />
        </mesh>
      </group>

      {/* ===================================================================== */}
      {/* REAR CUSTOMER WALL (Z = 4.65): Wainscoting, Storefront Window, Posters*/}
      {/* ===================================================================== */}
      <mesh position={[0, 1.6, 4.65]} receiveShadow>
        <boxGeometry args={[7.4, 3.2, 0.12]} />
        <meshPhysicalMaterial
          color="#EAE0CE"
          roughness={0.88}
          roughnessMap={wallRoughMap}
          bumpMap={wallBumpMap}
          bumpScale={0.005}
        />
      </mesh>
      {/* Walnut Wainscoting Panel + Top Cap Molding + Baseboard Contact AO */}
      <mesh position={[0, 0.5, 4.58]} receiveShadow>
        <boxGeometry args={[7.2, 1.0, 0.036]} />
        <meshStandardMaterial map={woodTex} color="#8D6142" roughness={0.55} />
      </mesh>
      {/* Subtle vertical wainscoting grooves */}
      {Array.from({ length: 15 }).map((_, wi) => (
        <mesh key={`wg_${wi}`} position={[-3.0 + wi * 0.43, 0.5, 4.558]}>
          <boxGeometry args={[0.025, 0.96, 0.012]} />
          <meshStandardMaterial color="#583823" roughness={0.58} />
        </mesh>
      ))}
      <mesh position={[0, 1.01, 4.56]} castShadow receiveShadow>
        <boxGeometry args={[7.2, 0.048, 0.062]} />
        <meshStandardMaterial color="#4D311E" roughness={0.52} />
      </mesh>
      {/* Floor-Wall Baseboard Contact Shadow Strip (Rear Wall) */}
      <mesh position={[0, 0.005, 4.42]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.0, 0.36]} />
        <meshBasicMaterial color="#1A1510" transparent opacity={0.18} depthWrite={false} />
      </mesh>

      {/* Rear-Left Storefront Window (X = -2.18, visible in hero_medium, hero_closeup, dutch_panic!) */}
      <group position={[-2.18, 1.84, 4.56]} rotation={[0, Math.PI, 0]}>
        {/* Cool 5500K Soft Daylight Glass */}
        <mesh position={[0, 0, -0.01]}>
          <planeGeometry args={[1.46, 1.24]} />
          <meshStandardMaterial
            color="#E8F4FF"
            emissive="#D4ECFF"
            emissiveIntensity={0.68}
            roughness={0.15}
          />
        </mesh>
        {/* Half-Open Wooden Slat Blinds (Upper Half) */}
        {[0, 0.1, 0.2, 0.3, 0.4].map((by, bi) => (
          <mesh key={`rb_${bi}`} position={[0, 0.5 - by, 0.018]} rotation={[0.38, 0, 0]} castShadow>
            <boxGeometry args={[1.42, 0.036, 0.014]} />
            <meshStandardMaterial color="#7C5234" roughness={0.56} />
          </mesh>
        ))}
        {/* Matte-Black Aluminum Window Frame & Mullion */}
        <mesh position={[0, 0.64, 0.025]}>
          <boxGeometry args={[1.56, 0.06, 0.055]} />
          <meshStandardMaterial color="#1C2128" roughness={0.32} metalness={0.45} />
        </mesh>
        <mesh position={[0, -0.64, 0.025]}>
          <boxGeometry args={[1.56, 0.06, 0.055]} />
          <meshStandardMaterial color="#1C2128" roughness={0.32} metalness={0.45} />
        </mesh>
        <mesh position={[-0.75, 0, 0.025]}>
          <boxGeometry args={[0.06, 1.32, 0.055]} />
          <meshStandardMaterial color="#1C2128" roughness={0.32} metalness={0.45} />
        </mesh>
        <mesh position={[0.75, 0, 0.025]}>
          <boxGeometry args={[0.06, 1.32, 0.055]} />
          <meshStandardMaterial color="#1C2128" roughness={0.32} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[0.04, 1.24, 0.04]} />
          <meshStandardMaterial color="#1C2128" roughness={0.32} metalness={0.45} />
        </mesh>
      </group>
      {/* Cool 5500K Natural Window Fill Light (Warm Bar vs Cool Window Contrast) */}
      <pointLight
        position={[-2.1, 1.85, 4.15]}
        color="#D8EEFF"
        intensity={0.62}
        distance={5.5}
        decay={1.5}
      />

      {/* 2 Minimalist Framed Coffee Posters on Rear Wall (Visible in 4th-wall & queue shots!) */}
      {[
        { x: -0.76, tex: posterSlowBrewTex },
        { x: 0.46, tex: posterFreshRoastTex },
      ].map((p, pi) => (
        <group key={`poster_${pi}`} position={[p.x, 1.88, 4.56]} rotation={[0, Math.PI, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.64, 0.84, 0.036]} />
            <meshStandardMaterial color="#4D311E" roughness={0.54} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.56, 0.76]} />
            <meshStandardMaterial map={p.tex} roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Soft-Blocky Indoor Snake Plant in Rear-Left Corner (X = -2.95, Z = 4.22) */}
      <group position={[-2.95, 0, 4.22]}>
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.62, 0.62]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.18, 0.14, 0.44, 16]} />
          <meshStandardMaterial color="#C88A55" roughness={0.72} />
        </mesh>
        {[
          [-0.05, 0.66, 0.02, 0.08, 0.2, 0.14],
          [0.05, 0.74, -0.02, -0.06, -0.4, -0.12],
          [0.0, 0.8, 0.04, 0.04, 0.8, 0.02],
          [-0.04, 0.58, -0.05, -0.12, 1.2, 0.18],
        ].map(([lx, ly, lz, rx, ry, rz], li) => (
          <mesh key={`sp_${li}`} position={[lx, ly, lz]} rotation={[rx, ry, rz]} castShadow>
            <boxGeometry args={[0.075, 0.56, 0.018]} />
            <meshStandardMaterial color={li % 2 === 0 ? '#2E6B47' : '#3C855A'} roughness={0.62} />
          </mesh>
        ))}
      </group>

      {/* Cafe Lounge Seating, Small Round Cafe Table + Stools & Corner Plant */}
      <group position={[-1.15, 0, 3.45]}>
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.7, 0.9]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.45, 0.7, 0.64]} />
          <meshStandardMaterial color="#7C4D32" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.72, -0.24]} castShadow>
          <boxGeometry args={[1.45, 0.42, 0.16]} />
          <meshStandardMaterial color="#5E3A25" roughness={0.65} />
        </mesh>
        {/* Small Round Cafe Table + 2 Wooden Stools beside Lounge (X = -2.25, Z = 3.55 world) */}
        <group position={[-1.12, 0, 0.1]}>
          <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.85, 0.85]} />
            <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.36, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.05, 0.72, 12]} />
            <meshStandardMaterial color="#1E242B" roughness={0.35} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.045, 20]} />
            <meshStandardMaterial map={woodTex} color="#8D6142" roughness={0.55} />
          </mesh>
          {/* Decorative ceramic coffee mug on lounge table */}
          <mesh position={[0.08, 0.8, -0.05]} castShadow>
            <cylinderGeometry args={[0.036, 0.032, 0.08, 12]} />
            <meshStandardMaterial color="#FAF8F4" roughness={0.25} />
          </mesh>
          {/* 2 Wooden Stools */}
          {[-0.44, 0.44].map((sx, si) => (
            <group key={`stool_${si}`} position={[sx, 0, 0.06]}>
              <mesh position={[0, 0.24, 0]} castShadow>
                <cylinderGeometry args={[0.03, 0.035, 0.48, 10]} />
                <meshStandardMaterial color="#232931" roughness={0.4} metalness={0.4} />
              </mesh>
              <mesh position={[0, 0.49, 0]} castShadow>
                <cylinderGeometry args={[0.16, 0.16, 0.04, 16]} />
                <meshStandardMaterial color="#6E472D" roughness={0.55} />
              </mesh>
            </group>
          ))}
        </group>
        {/* Potted Cafe Plant (Rear-Right) */}
        <group position={[2.75, 0, 0.72]}>
          <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.62, 0.62]} />
            <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.13, 0.44, 16]} />
            <meshStandardMaterial color="#C88A55" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.62, 0]} castShadow>
            <dodecahedronGeometry args={[0.3, 1]} />
            <meshStandardMaterial color="#2F6B48" roughness={0.72} />
          </mesh>
          <mesh position={[0.14, 0.82, -0.08]} castShadow>
            <dodecahedronGeometry args={[0.2, 1]} />
            <meshStandardMaterial color="#3B8258" roughness={0.72} />
          </mesh>
        </group>
      </group>

      {/* ===================================================================== */}
      {/* ZONE: zone_kafe_wall (Menu Board & 3 Warm Edison Pendant Lamps)       */}
      {/* ===================================================================== */}
      <mesh position={[0, 2.34, -2.14]} castShadow>
        <boxGeometry args={[2.3, 0.9, 0.05]} />
        <meshStandardMaterial color="#232931" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.34, -2.11]}>
        <planeGeometry args={[2.22, 0.84]} />
        <meshBasicMaterial map={menuTex} />
      </mesh>

      <KafeBackShelfClutter />

      {/* 3 Hanging Pendant Lamps over Bar Counter + Warm 3000K Light Cones */}
      {[-0.75, 0, 0.75].map((lx, li) => (
        <group key={li} position={[lx, 2.65, -0.35]}>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.56, 8]} />
            <meshStandardMaterial color="#1F242B" roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh castShadow>
            <coneGeometry args={[0.12, 0.14, 16, 1, true]} />
            <meshStandardMaterial color="#222831" roughness={0.22} metalness={0.7} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <sphereGeometry args={[0.036, 12, 10]} />
            <meshStandardMaterial color="#FFF1C2" emissive="#FFCC66" emissiveIntensity={1.6} roughness={0.18} />
          </mesh>
          {/* Soft Warm 3000K Volumetric Light Cone */}
          <mesh position={[0, -0.52, 0]}>
            <coneGeometry args={[0.42, 0.92, 18, 1, true]} />
            <meshBasicMaterial
              color="#FFE2AD"
              transparent
              opacity={0.048}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
      {/* Warm 3000K Counter Pool Light */}
      <pointLight
        position={[0, 2.28, -0.32]}
        color="#FFD494"
        intensity={0.58}
        distance={3.4}
        decay={1.6}
      />

      {/* ===================================================================== */}
      {/* ZONE: zone_kafe_barista (Back Espresso Bar + Dual-Group Machine)      */}
      {/* ===================================================================== */}
      <group position={[0, 0, -1.86]}>
        <mesh geometry={backCounterGeom} position={[0, 0.45, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={woodTex}
            roughness={1.0}
            roughnessMap={woodRoughMap}
            bumpMap={woodBumpMap}
            bumpScale={0.005}
          />
        </mesh>
        {/* Espresso Machine (Brushed Stainless Steel) */}
        <group position={[-0.42, 0.9, 0]}>
          <mesh position={[0, 0.19, 0]} castShadow>
            <boxGeometry args={[0.66, 0.38, 0.36]} />
            <meshPhysicalMaterial
              color="#CBD5E1"
              roughness={1.0}
              roughnessMap={steelRoughMap}
              metalness={0.85}
              envMapIntensity={1.25}
            />
          </mesh>
          {/* Group heads */}
          {[-0.14, 0.14].map((gx, gi) => (
            <mesh key={gi} position={[gx, 0.22, 0.2]} castShadow>
              <cylinderGeometry args={[0.045, 0.045, 0.08, 14]} />
              <meshStandardMaterial color="#475569" roughness={0.3} metalness={0.85} />
            </mesh>
          ))}
        </group>
        {/* Coffee Grinder */}
        <group position={[0.22, 0.9, 0.02]}>
          <mesh position={[0, 0.14, 0]} castShadow>
            <boxGeometry args={[0.16, 0.28, 0.2]} />
            <meshStandardMaterial color="#1E293B" roughness={0.38} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.045, 0.15, 14]} />
            <meshStandardMaterial color="#3A2212" transparent opacity={0.85} roughness={0.18} />
          </mesh>
        </group>
        {/* Stacked Ceramic Mugs */}
        {[0, 0.08, 0.16].map((my, mi) => (
          <mesh key={mi} position={[0.68, 0.945 + my, 0.02]} castShadow>
            <cylinderGeometry args={[0.042, 0.036, 0.08, 14]} />
            <meshStandardMaterial color="#FAF8F4" roughness={0.25} />
          </mesh>
        ))}
      </group>

      {/* ===================================================================== */}
      {/* ZONE: zone_kafe_bar (Front Ordering Bar, POS, Pastry Case, Hero Props)*/}
      {/* ===================================================================== */}
      <group position={[0, 0, -0.35]}>
        {/* Contact Shadow */}
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.95, 0.9]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>

        {/* Wooden Bar Base */}
        <mesh geometry={barCounterBaseGeom} position={[0, 0.45, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={woodTex}
            roughness={1.0}
            roughnessMap={woodRoughMap}
            bumpMap={woodBumpMap}
            bumpScale={0.006}
          />
        </mesh>
        {/* Emerald Front Accent Panel */}
        <mesh position={[0, 0.44, 0.282]}>
          <boxGeometry args={[2.32, 0.64, 0.014]} />
          <meshStandardMaterial color="#2E5344" roughness={0.78} />
        </mesh>
        {/* Warm Cream Terrazzo/Marble Counter Top (Y = 0.93..0.96, roughness ~0.28) */}
        <mesh geometry={barCounterTopGeom} position={[0, 0.93, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#F4EEE3"
            roughness={0.3}
            roughnessMap={stoneRoughMap}
            clearcoat={0.46}
            clearcoatRoughness={0.2}
          />
        </mesh>

        {/* Pastry Glass Display Case on Left End (X = -1.05) */}
        <group position={[-1.05, KAFE_COUNTER_TOP_Y, -0.04]}>
          <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.62, 0.44]} />
            <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
          </mesh>
          <mesh geometry={pastryCaseGeom} position={[0, 0.18, 0]}>
            <meshPhysicalMaterial
              color="#EAF6FC"
              transparent
              opacity={0.24}
              roughness={0.14}
              metalness={0.12}
              clearcoat={0.8}
              depthWrite={false}
            />
          </mesh>
          {/* Curved Golden Butter Croissants inside display */}
          {[-0.14, 0.04, 0.18].map((px, pi) => (
            <group key={pi} position={[px, 0.065, 0.02]} rotation={[0, pi * 0.45, 0]}>
              <mesh castShadow>
                <capsuleGeometry args={[0.034, 0.065, 6, 10]} />
                <meshStandardMaterial color="#D49143" roughness={0.58} />
              </mesh>
              <mesh position={[-0.035, -0.008, 0.015]} rotation={[0, 0.5, 0.25]} castShadow>
                <sphereGeometry args={[0.025, 10, 8]} />
                <meshStandardMaterial color="#C07B32" roughness={0.62} />
              </mesh>
              <mesh position={[0.035, -0.008, 0.015]} rotation={[0, -0.5, -0.25]} castShadow>
                <sphereGeometry args={[0.025, 10, 8]} />
                <meshStandardMaterial color="#C07B32" roughness={0.62} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Wooden Napkin & Straw Caddy on Left-Front Counter (X = -0.68, clear of all +X Hero Cameras!) */}
        <group position={[-0.68, KAFE_COUNTER_TOP_Y + 0.06, 0.16]}>
          <mesh position={[0, -0.056, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.2, 0.18]} />
            <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
          </mesh>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.12, 0.12, 0.1]} />
            <meshStandardMaterial color="#5A3820" roughness={0.55} />
          </mesh>
          {/* White Napkin Stack */}
          <mesh position={[-0.02, 0.035, 0]}>
            <boxGeometry args={[0.05, 0.09, 0.072]} />
            <meshStandardMaterial color="#FAF8F4" roughness={0.88} />
          </mesh>
          {/* Straws sticking up */}
          {[-0.01, 0.01, 0.025].map((sx, si) => (
            <mesh key={`st_${si}`} position={[0.03 + sx * 0.4, 0.08, (si - 1) * 0.015]} rotation={[0.08, 0, -0.1 * si]}>
              <cylinderGeometry args={[0.004, 0.004, 0.12, 6]} />
              <meshStandardMaterial color={si === 1 ? '#D97706' : '#1E293B'} roughness={0.45} />
            </mesh>
          ))}
        </group>

        {/* POS Tablet Stand on Left-Rear Side (X = -0.64) so +X Hero Cameras are 100% Occluder-Free */}
        <group position={[-0.64, KAFE_COUNTER_TOP_Y, -0.14]} rotation={[0, 0.35, 0]}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <boxGeometry args={[0.06, 0.16, 0.06]} />
            <meshStandardMaterial color="#1E293B" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.19, 0.02]} rotation={[-0.32, 0, 0]} castShadow>
            <boxGeometry args={[0.26, 0.18, 0.018]} />
            <meshStandardMaterial color="#0F172A" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.19, 0.03]} rotation={[-0.32, 0, 0]}>
            <planeGeometry args={[0.23, 0.15]} />
            <meshBasicMaterial color="#38BDF8" />
          </mesh>
        </group>

        {/* Optional QRIS Stand on Far-Left Front */}
        {!hideQrisStand && (
          <group position={[-0.58, KAFE_COUNTER_TOP_Y + 0.07, 0.18]} rotation={[0, 0.25, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.1, 0.14, 0.012]} />
              <meshStandardMaterial color="#FAF8F4" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.01, 0.007]}>
              <planeGeometry args={[0.072, 0.072]} />
              <meshBasicMaterial color="#1E293B" />
            </mesh>
          </group>
        )}
      </group>

      {/* ===================================================================== */}
      {/* TIER-1 HERO PROPS ON BAR COUNTER (Dynamic surfaceProps)               */}
      {/* ===================================================================== */}
      {surfaceProps.map((sp, idx) => {
        const slotCfg = KAFE_SURFACE_SLOTS[sp.slot] ?? KAFE_SURFACE_SLOTS.kafe_counter_center!;
        if (!slotCfg) return null;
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
  );
};
