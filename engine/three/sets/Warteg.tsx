import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type {
  ActorSlotId,
  CameraPresetId,
  LightingPresetId,
  StageState,
  SurfacePropSpec,
  SurfaceSlotId,
} from '../../schema/timeline.schema';
import type { CameraPresetConfig, SlotTransform } from './KasirMinimarket';
import { useRoundedBox } from '../geometry';
import {
  getKosanFabricPbr,
  getKosanWallPlasterPbr,
  getKosanWoodPbr,
  getWartegBrushedSteelPbr,
  getWartegFloorTilePbr,
  getWartegWallTilePbr,
} from '../pbrTextures';
import { getMicroBumpMap, getRoughnessVariationMap } from '../materials';
import { SurfaceProp } from '../Props';

// ============================================================================
// SEMANTIC ACTOR SLOTS FOR WARTEG BAHARI (180-Deg Rule + Seated Bench Test)
// ============================================================================
export const WARTEG_SLOTS: Partial<Record<ActorSlotId, SlotTransform>> = {
  slot_hero_sit: {
    position: [-0.42, 0, 0.82],
    rotationY: Math.PI - 0.08,
  },
  slot_neighbor_sit: {
    position: [0.54, 0, 0.82],
    rotationY: Math.PI + 0.06,
  },
  slot_ibu_warteg: {
    position: [0.05, 0, -1.36],
    rotationY: 0.06,
  },
  // Cross-world fallback mappings
  depan_kasir: {
    position: [-0.42, 0, 0.82],
    rotationY: Math.PI - 0.08,
  },
  belakang_kasir: {
    position: [0.05, 0, -1.36],
    rotationY: 0.06,
  },
};

// ============================================================================
// TABLE & ETALASE SURFACE SLOTS (Anti-Floating: Table Top Y = 0.720m)
// ============================================================================
export const WARTEG_TABLE_TOP_Y = 0.72;
export const WARTEG_ETALASE_TOP_Y = 1.125;

export const WARTEG_SURFACE_SLOTS: Partial<
  Record<SurfaceSlotId, { pos: [number, number, number]; rotY: number }>
> = {
  table_hero_plate: { pos: [-0.42, WARTEG_TABLE_TOP_Y, 0.2], rotY: 0.06 },
  table_hero_drink: { pos: [-0.64, WARTEG_TABLE_TOP_Y, 0.14], rotY: -0.15 },
  table_hero_cash: { pos: [-0.2, WARTEG_TABLE_TOP_Y, 0.25], rotY: 0.22 },
  table_center_kerupuk: { pos: [0.06, WARTEG_TABLE_TOP_Y, -0.02], rotY: 0.1 },
  table_neighbor_plate: { pos: [0.54, WARTEG_TABLE_TOP_Y, 0.2], rotY: -0.08 },
  table_neighbor_drink: { pos: [0.76, WARTEG_TABLE_TOP_Y, 0.14], rotY: 0.18 },
  etalase_cash_only: { pos: [0.88, WARTEG_ETALASE_TOP_Y, -0.52], rotY: -0.06 },
  // Generic counter fallbacks mapped cleanly onto the warteg table
  counter_center: { pos: [-0.14, WARTEG_TABLE_TOP_Y, 0.22], rotY: 0.08 },
  counter_left: { pos: [-0.34, WARTEG_TABLE_TOP_Y, 0.2], rotY: 0.12 },
  counter_right: { pos: [0.44, WARTEG_TABLE_TOP_Y, 0.2], rotY: -0.1 },
  counter_far_left: { pos: [-0.56, WARTEG_TABLE_TOP_Y, 0.14], rotY: 0.18 },
  counter_far_right: { pos: [0.06, WARTEG_TABLE_TOP_Y, -0.02], rotY: -0.14 },
  kafe_counter_left: { pos: [-0.34, WARTEG_TABLE_TOP_Y, 0.2], rotY: 0.12 },
  kafe_counter_center: { pos: [-0.14, WARTEG_TABLE_TOP_Y, 0.22], rotY: 0.08 },
  kafe_counter_right: { pos: [0.44, WARTEG_TABLE_TOP_Y, 0.2], rotY: -0.1 },
  kafe_counter_far_right: { pos: [0.06, WARTEG_TABLE_TOP_Y, -0.02], rotY: -0.14 },
};

// Default Hero Props shown when stageState.surfaceProps is omitted (e.g. studio QA preview)
const DEFAULT_WARTEG_SURFACE_PROPS: SurfacePropSpec[] = [
  { slot: 'table_hero_plate', prop: 'piring_nasi_lauk' },
  { slot: 'table_hero_drink', prop: 'es_teh_manis' },
  { slot: 'table_hero_cash', prop: 'uang_15000' },
  { slot: 'table_center_kerupuk', prop: 'toples_kerupuk' },
  { slot: 'table_neighbor_plate', prop: 'piring_nasi_lauk' },
  { slot: 'table_neighbor_drink', prop: 'es_teh_manis' },
];

// ============================================================================
// 9:16 NARRATIVE CAMERA PRESETS FOR STAGE WARTEG (Occluder-Free & Safe Headroom)
// ============================================================================
export const WARTEG_CAMERAS: Partial<Record<CameraPresetId, CameraPresetConfig>> = {
  warteg_wide_establish: {
    position: [-2.68, 1.68, 3.05],
    lookAt: [-0.15, 1.02, -0.35],
    dollyEndPosition: [-2.58, 1.66, 2.88],
    dollyEndLookAt: [-0.15, 1.02, -0.35],
    fov: 45,
    fovEnd: 43,
    easing: 'outCubic',
  },
  warteg_hero_medium: {
    position: [-2.82, 1.54, -1.62],
    lookAt: [-0.28, 1.04, 0.56],
    dollyEndPosition: [-2.68, 1.52, -1.48],
    dollyEndLookAt: [-0.28, 1.04, 0.56],
    fov: 39,
    fovEnd: 37,
    easing: 'outCubic',
  },
  warteg_hero_closeup: {
    position: [-2.86, 1.49, -1.85],
    lookAt: [-0.34, 1.31, 0.82],
    dollyEndPosition: [-2.7, 1.48, -1.68],
    dollyEndLookAt: [-0.34, 1.31, 0.82],
    fov: 32,
    fovEnd: 29.5,
    easing: 'outCubic',
  },
  warteg_ibu_reaction: {
    position: [-1.42, 1.46, 0.96],
    lookAt: [0.05, 1.24, -1.36],
    dollyEndPosition: [-1.32, 1.47, 0.84],
    dollyEndLookAt: [0.05, 1.24, -1.36],
    fov: 34,
    fovEnd: 32,
    easing: 'outCubic',
  },
  warteg_cash_only_reveal: {
    position: [1.42, 1.44, 0.66],
    lookAt: [0.54, 1.14, -0.88],
    dollyEndPosition: [1.32, 1.42, 0.54],
    dollyEndLookAt: [0.56, 1.12, -0.86],
    fov: 44,
    fovEnd: 40,
    easing: 'outCubic',
  },
  warteg_neighbor_reaction: {
    position: [2.18, 1.54, -0.78],
    lookAt: [0.42, 0.96, 0.56],
    dollyEndPosition: [2.06, 1.53, -0.66],
    dollyEndLookAt: [0.42, 0.97, 0.56],
    fov: 40,
    fovEnd: 38,
    easing: 'outCubic',
  },
  warteg_fourth_wall_stare: {
    position: [-2.64, 1.48, -1.76],
    lookAt: [-0.34, 1.33, 0.82],
    dollyEndPosition: [-2.56, 1.47, -1.68],
    dollyEndLookAt: [-0.34, 1.33, 0.82],
    fov: 34,
    fovEnd: 33,
    easing: 'inOutSine',
  },
  warteg_point_ots: {
    position: [0.32, 1.38, 1.68],
    lookAt: [-0.08, 0.94, -0.75],
    dollyEndPosition: [0.28, 1.36, 1.56],
    dollyEndLookAt: [-0.08, 0.94, -0.75],
    fov: 40,
    fovEnd: 37,
    easing: 'outCubic',
  },
  warteg_hero_panic_dutch: {
    position: [-2.58, 1.46, -1.56],
    lookAt: [-0.34, 1.32, 0.82],
    dollyEndPosition: [-2.5, 1.45, -1.48],
    dollyEndLookAt: [-0.34, 1.32, 0.82],
    fov: 35,
    fovEnd: 33.5,
    rollRad: 0.065,
    easing: 'outExpo',
  },
  warteg_ibu_reaction_tight: {
    position: [-1.24, 1.45, 0.68],
    lookAt: [0.05, 1.28, -1.36],
    dollyEndPosition: [-1.14, 1.46, 0.56],
    dollyEndLookAt: [0.05, 1.28, -1.36],
    fov: 31,
    fovEnd: 29.5,
    easing: 'outCubic',
  },
  warteg_ibu_skakmat_low: {
    position: [-1.26, 1.34, 0.64],
    lookAt: [0.05, 1.4, -1.36],
    dollyEndPosition: [-1.21, 1.35, 0.57],
    dollyEndLookAt: [0.05, 1.4, -1.36],
    fov: 31,
    fovEnd: 30,
    easing: 'outCubic',
  },
  warteg_table_money_reveal: {
    position: [-2.32, 2.04, -1.32],
    lookAt: [-0.36, 0.94, 0.32],
    dollyEndPosition: [-2.22, 2.0, -1.22],
    dollyEndLookAt: [-0.36, 0.94, 0.32],
    fov: 40,
    fovEnd: 38.5,
    easing: 'outCubic',
  },
  warteg_hero_defeat_high: {
    position: [-2.65, 1.78, -1.62],
    lookAt: [-0.34, 1.24, 0.82],
    dollyEndPosition: [-2.52, 1.75, -1.48],
    dollyEndLookAt: [-0.34, 1.24, 0.82],
    fov: 33,
    fovEnd: 31,
    easing: 'outCubic',
  },
  // Next-gen dynamic camera toolkit for ep-014+
  warteg_hook_pullout: {
    position: [-2.28, 1.48, -1.42],
    lookAt: [-0.34, 1.28, 0.82],
    dollyEndPosition: [-2.82, 1.5, -1.86],
    dollyEndLookAt: [-0.34, 1.28, 0.82],
    fov: 31,
    fovEnd: 38,
    snapDurationSec: 0.3,
    postSnapCreep: 0.02,
    easing: 'outExpo',
  },
  warteg_hero_orbit_smug: {
    position: [-2.72, 1.54, -1.62],
    lookAt: [-0.3, 1.2, 0.74],
    dollyEndPosition: [-2.56, 1.52, -1.48],
    dollyEndLookAt: [-0.3, 1.2, 0.74],
    orbitDeg: -7,
    fov: 39,
    fovEnd: 37,
    easing: 'inOutSine',
  },
  warteg_vertigo_panic: {
    position: [-2.18, 1.46, -1.16],
    lookAt: [-0.34, 1.28, 0.82],
    dollyEndPosition: [-2.9, 1.48, -1.86],
    dollyEndLookAt: [-0.34, 1.28, 0.82],
    fov: 46,
    fovEnd: 33,
    rollRad: 0.04,
    easing: 'outCubic',
  },
  warteg_bench_two_shot: {
    position: [2.36, 1.76, -1.32],
    lookAt: [0.06, 1.12, 0.64],
    dollyEndPosition: [2.18, 1.72, -1.14],
    dollyEndLookAt: [0.06, 1.12, 0.64],
    fov: 48,
    fovEnd: 45,
    easing: 'outCubic',
  },
  warteg_neighbor_plate_macro: {
    position: [1.34, 1.32, -0.78],
    lookAt: [0.36, 0.84, 0.22],
    dollyEndPosition: [1.22, 1.28, -0.64],
    dollyEndLookAt: [0.36, 0.84, 0.22],
    fov: 35,
    fovEnd: 32,
    easing: 'outExpo',
  },
  warteg_ibu_serve_tilt: {
    position: [1.74, 1.56, 1.2],
    lookAt: [0.05, 1.44, -1.36],
    dollyEndPosition: [1.58, 1.52, 1.02],
    dollyEndLookAt: [0.05, 1.28, -1.06],
    fov: 40,
    fovEnd: 37,
    snapDurationSec: 0.35,
    postSnapCreep: 0.025,
    easing: 'outExpo',
  },
  warteg_fourth_wall_snap: {
    position: [-2.72, 1.48, -1.82],
    lookAt: [-0.34, 1.24, 0.82],
    dollyEndPosition: [-2.58, 1.48, -1.7],
    dollyEndLookAt: [-0.34, 1.24, 0.82],
    fov: 38,
    fovEnd: 34.5,
    snapDurationSec: 0.22,
    postSnapCreep: 0.02,
    disableRoll: true,
    rollRad: 0,
    easing: 'outExpo',
  },
};

// ============================================================================
// HIGH-RESOLUTION PROCEDURAL CANVAS GRAPHICS (Kosan V2 Craft Standard)
// Strictly NO price lists anywhere (preserving Warteg Bahari's signature gag!)
// ============================================================================

function createWartegSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 320;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Aged warm vintage enamel cream background
    const bg = ctx.createLinearGradient(0, 0, 0, 320);
    bg.addColorStop(0, '#FDF6E7');
    bg.addColorStop(0.5, '#F9EED7');
    bg.addColorStop(1, '#F2E2C2');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 320);

    // Subtle vintage grain stipple
    for (let i = 0; i < 1200; i++) {
      const gx = (i * 173) % 1024;
      const gy = (i * 97 + Math.floor(i / 40) * 19) % 320;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 90, 48, 0.05)' : 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(gx, gy, 3, 2);
    }

    // Deep tosca top & bottom enamel bands
    ctx.fillStyle = '#156A5F';
    ctx.fillRect(0, 0, 1024, 36);
    ctx.fillRect(0, 284, 1024, 36);

    // Gold pinstriping + classic warteg ornamental double border
    ctx.fillStyle = '#D97706';
    ctx.fillRect(0, 36, 1024, 6);
    ctx.fillRect(0, 278, 1024, 6);

    ctx.strokeStyle = '#C26A18';
    ctx.lineWidth = 6;
    ctx.strokeRect(22, 54, 980, 212);
    ctx.strokeStyle = '#1C7E71';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(32, 64, 960, 192);

    // Ornamental corner diamonds
    [
      [48, 80],
      [976, 80],
      [48, 240],
      [976, 240],
    ].forEach(([cx, cy]) => {
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 10);
      ctx.lineTo(cx + 10, cy);
      ctx.lineTo(cx, cy + 10);
      ctx.lineTo(cx - 10, cy);
      ctx.closePath();
      ctx.fill();
    });

    // Drop shadow + crisp heritage typography (NO price list!)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(20, 65, 58, 0.18)';
    ctx.font = '900 94px sans-serif';
    ctx.fillText('WARTEG BAHARI', 515, 144);
    ctx.fillStyle = '#114F47';
    ctx.fillText('WARTEG BAHARI', 512, 140);

    // Warm crimson-ochre subtitle banner pill
    ctx.fillStyle = '#B83D12';
    ctx.font = '800 30px sans-serif';
    ctx.fillText('★  MASAKAN KHAS TEGAL  •  SEGAR & NIKMAT  ★', 512, 222);

    ctx.fillStyle = '#FDE68A';
    ctx.font = '800 18px sans-serif';
    ctx.fillText('BUKA SETIAP HARI  •  MENERIMA PESANAN NASI BOX', 512, 303);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createWallCalendarTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 440;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FAF5EC';
    ctx.fillRect(0, 0, 320, 440);

    // Top crimson & gold warteg promotional calendar header
    const hg = ctx.createLinearGradient(0, 0, 0, 108);
    hg.addColorStop(0, '#B91C1C');
    hg.addColorStop(1, '#991B1B');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, 320, 108);

    ctx.fillStyle = '#FDE047';
    ctx.font = '800 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WARTEG BAHARI ASLI TEGAL', 160, 28);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 34px sans-serif';
    ctx.fillText('DESEMBER', 160, 66);
    ctx.fillStyle = '#FECACA';
    ctx.font = '700 16px sans-serif';
    ctx.fillText('KALENDER 2026', 160, 94);

    // Day columns header
    const days = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
    ctx.fillStyle = '#F1E8D8';
    ctx.fillRect(10, 114, 300, 30);
    ctx.font = '800 16px sans-serif';
    days.forEach((d, i) => {
      ctx.fillStyle = i === 0 ? '#DC2626' : '#334155';
      ctx.fillText(d, 34 + i * 42, 134);
    });

    // Real numbered dates 1..31 with subtle grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1;
    for (let r = 0; r <= 5; r++) {
      ctx.beginPath();
      ctx.moveTo(12, 146 + r * 48);
      ctx.lineTo(308, 146 + r * 48);
      ctx.stroke();
    }

    ctx.font = '700 20px sans-serif';
    for (let day = 1; day <= 31; day++) {
      const col = (day + 1) % 7;
      const row = Math.floor((day + 1) / 7);
      const cx = 34 + col * 42;
      const cy = 178 + row * 48;
      ctx.fillStyle = col === 0 ? '#DC2626' : '#1E293B';
      ctx.fillText(String(day), cx, cy);

      if (day === 10) {
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, cy - 6, 17, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (day === 25) {
        ctx.strokeStyle = '#15803D';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, cy - 6, 17, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#115E54';
    ctx.font = '800 13px sans-serif';
    ctx.fillText('SEGAR • MURAH • KENYANG TIAP HARI', 160, 424);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createCashOnlyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 240;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, 384, 240);
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, 364, 220);

    ctx.fillStyle = '#DC2626';
    ctx.fillRect(16, 16, 352, 68);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 38px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PERHATIAN', 192, 63);

    ctx.fillStyle = '#111827';
    ctx.font = '900 52px sans-serif';
    ctx.fillText('CASH ONLY', 192, 148);

    ctx.fillStyle = '#B91C1C';
    ctx.font = '800 26px sans-serif';
    ctx.fillText('TUNAI SAJA • NO QRIS', 192, 200);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createMenuBoardNoPricesTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Classic warm dark chalkboard / green enamel menu board — strictly NO prices!
    const bg = ctx.createLinearGradient(0, 0, 0, 640);
    bg.addColorStop(0, '#164E46');
    bg.addColorStop(1, '#0F3833');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 640);

    ctx.strokeStyle = '#E5B25D';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, 476, 604);

    ctx.fillStyle = '#FEF3C7';
    ctx.font = '900 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MENU LAUK HARIAN', 256, 74);

    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(72, 94, 368, 4);

    const items = [
      '• AYAM GORENG LENGKUAS',
      '• OREK TEMPE BASAH / KERING',
      '• TELUR BALADO MERAH',
      '• RENDANG DAGING SAPI',
      '• TONGKOL SUWIR PEDAS',
      '• KIKIL CABE HIJAU',
      '• PERKEDEL KENTANG',
      '• TUMIS KANGKUNG / SOP',
      '• BAKWAN & TEMPE MENDOAN',
      '• ES TEH / TEH TAWAR HANGAT',
    ];
    ctx.textAlign = 'left';
    ctx.font = '700 24px sans-serif';
    items.forEach((label, idx) => {
      const y = 148 + idx * 43;
      ctx.fillStyle = idx % 2 === 0 ? '#FAF5E8' : '#E2F3EC';
      ctx.fillText(label, 48, y);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FDE68A';
    ctx.font = 'italic 700 20px sans-serif';
    ctx.fillText('— TINGGAL TUNJUK, LANGSUNG DISAJIKAN —', 256, 592);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createWartegPosterTexture(variant: 'es_teh' | 'sambal' | 'aturan'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 360;
  c.height = 480;
  const ctx = c.getContext('2d');
  if (ctx) {
    if (variant === 'es_teh') {
      ctx.fillStyle = '#FBF2DE';
      ctx.fillRect(0, 0, 360, 480);
      ctx.strokeStyle = '#156A5F';
      ctx.lineWidth = 12;
      ctx.strokeRect(16, 16, 328, 448);
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 3;
      ctx.strokeRect(28, 28, 304, 424);

      // Retro illustrated golden sun circle + glass of iced tea
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(180, 185, 88, 0, Math.PI * 2);
      ctx.fill();

      // Stylized tall iced tea glass
      ctx.fillStyle = '#9A3412';
      ctx.beginPath();
      ctx.moveTo(136, 148);
      ctx.lineTo(224, 148);
      ctx.lineTo(210, 266);
      ctx.lineTo(150, 266);
      ctx.closePath();
      ctx.fill();
      // Ice cubes
      ctx.fillStyle = 'rgba(255, 250, 235, 0.78)';
      ctx.fillRect(152, 158, 24, 22);
      ctx.fillRect(184, 164, 22, 20);
      ctx.fillRect(164, 188, 22, 20);
      // Straw
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(205, 114);
      ctx.lineTo(188, 224);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#114F47';
      ctx.font = '900 34px sans-serif';
      ctx.fillText('ES TEH MANIS', 180, 336);
      ctx.fillStyle = '#B91C1C';
      ctx.font = '800 22px sans-serif';
      ctx.fillText('SEGAR  •  MANIS  •  DINGIN', 180, 376);
      ctx.fillStyle = '#78350F';
      ctx.font = '700 16px sans-serif';
      ctx.fillText('TEMAN SETIA MAKAN SIANG', 180, 418);
    } else if (variant === 'sambal') {
      ctx.fillStyle = '#233A36';
      ctx.fillRect(0, 0, 360, 480);
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 10;
      ctx.strokeRect(16, 16, 328, 448);

      // Warm stylized steaming rice & chili bowl art
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(180, 178, 82, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.arc(180, 198, 56, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#156A5F';
      ctx.beginPath();
      ctx.moveTo(116, 198);
      ctx.lineTo(244, 198);
      ctx.lineTo(222, 244);
      ctx.lineTo(138, 244);
      ctx.closePath();
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#FEF3C7';
      ctx.font = '900 32px sans-serif';
      ctx.fillText('SAMBAL DADAK', 180, 328);
      ctx.fillStyle = '#FBBF24';
      ctx.font = '800 24px sans-serif';
      ctx.fillText('& GORENGAN HANGAT', 180, 366);
      ctx.fillStyle = '#A7F3D0';
      ctx.font = '700 16px sans-serif';
      ctx.fillText('MASAKAN RUMAHAN KHAS TEGAL', 180, 416);
    } else {
      // Friendly classic warteg wall note
      ctx.fillStyle = '#FEFCE8';
      ctx.fillRect(0, 0, 360, 480);
      ctx.fillStyle = '#156A5F';
      ctx.fillRect(0, 0, 360, 96);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FEF08A';
      ctx.font = '900 30px sans-serif';
      ctx.fillText('WARTEG BAHARI', 180, 46);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 17px sans-serif';
      ctx.fillText('SELAMAT MENIKMATI', 180, 76);

      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 4;
      ctx.strokeRect(22, 118, 316, 336);

      ctx.fillStyle = '#1E293B';
      ctx.font = '900 26px sans-serif';
      ctx.fillText('MAKAN KENYANG', 180, 184);
      ctx.fillText('HATI TENANG', 180, 222);

      ctx.fillStyle = '#B91C1C';
      ctx.font = '800 20px sans-serif';
      ctx.fillText('• SEDIAKAN UANG PAS', 180, 290);
      ctx.fillText('• JAGA BARANG BAWAAN', 180, 330);
      ctx.fillText('• TAMBAH NASI? BILANG!', 180, 370);

      ctx.fillStyle = '#156A5F';
      ctx.font = '800 18px sans-serif';
      ctx.fillText('TERIMA KASIH 🙏', 180, 424);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createChillerHeaderTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0, '#0F766E');
    g.addColorStop(0.5, '#14B8A6');
    g.addColorStop(1, '#0F766E');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 112);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 40px sans-serif';
    ctx.fillText('MINUMAN DINGIN', 256, 58);
    ctx.fillStyle = '#FEF08A';
    ctx.font = '800 22px sans-serif';
    ctx.fillText('TEH BOTOL • AIR MINERAL • ES SEGAR', 256, 98);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createBottleLabelTexture(kind: 'kecap' | 'sambal'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    if (kind === 'kecap') {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(0, 0, 256, 22);
      ctx.fillRect(0, 106, 256, 22);
      ctx.fillStyle = '#1F1612';
      ctx.font = '900 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KECAP MANIS', 128, 62);
      ctx.fillStyle = '#991B1B';
      ctx.font = '800 18px sans-serif';
      ctx.fillText('CAP WARTEG ASLI', 128, 90);
    } else {
      ctx.fillStyle = '#FFFBEB';
      ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(0, 0, 256, 24);
      ctx.fillRect(0, 104, 256, 24);
      ctx.fillStyle = '#DC2626';
      ctx.font = '900 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SAUS SAMBAL', 128, 62);
      ctx.fillStyle = '#15803D';
      ctx.font = '800 18px sans-serif';
      ctx.fillText('EKSTRA PEDAS!', 128, 90);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftShadowTex(opacity = 0.52): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    g.addColorStop(0, `rgba(18, 12, 8, ${opacity})`);
    g.addColorStop(0.55, `rgba(18, 12, 8, ${opacity * 0.42})`);
    g.addColorStop(1, 'rgba(18, 12, 8, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
}

function createSunbeamGradientTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const vg = ctx.createLinearGradient(0, 0, 0, 256);
    vg.addColorStop(0, 'rgba(255, 214, 140, 0.36)');
    vg.addColorStop(0.38, 'rgba(255, 198, 118, 0.18)');
    vg.addColorStop(1, 'rgba(255, 184, 102, 0)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 128, 256);

    ctx.globalCompositeOperation = 'destination-in';
    const hg = ctx.createLinearGradient(0, 0, 128, 0);
    hg.addColorStop(0, 'rgba(0,0,0,0)');
    hg.addColorStop(0.24, 'rgba(0,0,0,1)');
    hg.addColorStop(0.76, 'rgba(0,0,0,1)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, 128, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createExteriorStreetSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Bright tropical Jakarta lunch-to-sore warm sunlit sky
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#5FA2DB');
    g.addColorStop(0.36, '#A8D4F0');
    g.addColorStop(0.68, '#FFE1AE');
    g.addColorStop(1, '#FFF3D4');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    const sun = ctx.createRadialGradient(256, 235, 12, 256, 235, 185);
    sun.addColorStop(0, 'rgba(255, 254, 240, 1)');
    sun.addColorStop(0.28, 'rgba(255, 232, 168, 0.85)');
    sun.addColorStop(1, 'rgba(255, 200, 120, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, 512, 512);

    // Soft bright clouds
    ctx.fillStyle = 'rgba(255, 252, 244, 0.72)';
    ctx.beginPath();
    ctx.ellipse(128, 136, 98, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(384, 168, 118, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Fine sunlit atmospheric motes confined strictly inside West doorway/window sunbeams (never overlapping hero close-ups!)
const WARTEG_MOTES: { pos: [number, number, number]; speed: number; phase: number; size: number }[] =
  Array.from({ length: 16 }, (_, i) => ({
    pos: [
      -3.02 + ((i * 37) % 100) * 0.0115,
      1.08 + ((i * 53) % 100) * 0.012,
      -0.38 + ((i * 67) % 100) * 0.022,
    ],
    speed: 0.34 + (i % 5) * 0.1,
    phase: i * 1.23,
    size: 0.0045 + (i % 3) * 0.0014,
  }));

// ============================================================================
// TIER-3 PROCEDURAL ETALASE CLUTTER GENERATOR (13 Appetizing Sculpted Lauk Trays)
// ============================================================================
type DishKind =
  | 'orek_tempe'
  | 'ayam_goreng'
  | 'sayur_hijau'
  | 'rendang'
  | 'telur_balado'
  | 'perkedel'
  | 'bihun_goreng';

interface LaukTraySpec {
  kind: DishKind;
  shape: 'round_baskom' | 'rect_loyang' | 'ceramic_plate';
  mainColor: string;
  accentColor: string;
  garnishColor: string;
  bowlColor: string;
}

const LAUK_CATALOG: LaukTraySpec[] = [
  { kind: 'ayam_goreng', shape: 'rect_loyang', mainColor: '#B8621E', accentColor: '#E8A04A', garnishColor: '#22C55E', bowlColor: '#CBD5E1' },
  { kind: 'orek_tempe', shape: 'round_baskom', mainColor: '#5C2F14', accentColor: '#16A34A', garnishColor: '#DC2626', bowlColor: '#E2E8F0' },
  { kind: 'sayur_hijau', shape: 'round_baskom', mainColor: '#2D7A32', accentColor: '#66BB6A', garnishColor: '#EF4444', bowlColor: '#F1F5F9' },
  { kind: 'rendang', shape: 'rect_loyang', mainColor: '#652714', accentColor: '#9A4322', garnishColor: '#D97706', bowlColor: '#CBD5E1' },
  { kind: 'telur_balado', shape: 'ceramic_plate', mainColor: '#D62828', accentColor: '#F8FAFC', garnishColor: '#991B1B', bowlColor: '#FAF8F2' },
  { kind: 'perkedel', shape: 'ceramic_plate', mainColor: '#C98A3E', accentColor: '#8D5624', garnishColor: '#16A34A', bowlColor: '#FAF8F2' },
  { kind: 'bihun_goreng', shape: 'rect_loyang', mainColor: '#D99B4E', accentColor: '#DC2626', garnishColor: '#22C55E', bowlColor: '#CBD5E1' },
];

const WartegEtalaseClutter: React.FC<{
  tierWidth: number;
  count: number;
  tierIndex: number;
  steelPbr?: ReturnType<typeof getWartegBrushedSteelPbr>;
}> = ({ tierWidth, count, tierIndex, steelPbr }) => {
  const usableW = tierWidth - 0.34;
  const step = usableW / Math.max(1, count - 1);

  return (
    <group>
      {Array.from({ length: count }).map((_, idx) => {
        const hash = (tierIndex * 41 + idx * 19) % 89;
        const microX = ((hash % 7) - 3) * 0.004;
        const microZ = ((hash % 5) - 2) * 0.008;
        const yaw = ((hash % 9) - 4) * 0.025;
        const px = -usableW / 2 + idx * step + microX;
        const spec = LAUK_CATALOG[(tierIndex * 3 + idx) % LAUK_CATALOG.length];

        return (
          <group key={idx} position={[px, 0.024, microZ]} rotation={[0, yaw, 0]}>
            {/* Container: Brushed Stainless Loyang / Baskom / Glazed Ceramic Plate */}
            {spec.shape === 'rect_loyang' ? (
              <group>
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[0.25, 0.044, 0.24]} />
                  <meshPhysicalMaterial
                    color="#EEF3F8"
                    map={steelPbr?.map}
                    normalMap={steelPbr?.normalMap}
                    roughnessMap={steelPbr?.roughnessMap}
                    roughness={0.85}
                    metalness={0.62}
                    clearcoat={0.22}
                    envMapIntensity={1.42}
                  />
                </mesh>
                {/* Rolled Stainless Rim Flange */}
                <mesh position={[0, 0.022, 0]} castShadow>
                  <boxGeometry args={[0.268, 0.007, 0.258]} />
                  <meshStandardMaterial color="#E2E8F0" roughness={0.22} metalness={0.9} />
                </mesh>
              </group>
            ) : spec.shape === 'round_baskom' ? (
              <group>
                <mesh castShadow receiveShadow>
                  <cylinderGeometry args={[0.125, 0.095, 0.052, 18]} />
                  <meshPhysicalMaterial
                    map={steelPbr?.map}
                    roughnessMap={steelPbr?.roughnessMap}
                    color={spec.bowlColor}
                    roughness={0.9}
                    metalness={0.55}
                    clearcoat={0.35}
                    clearcoatRoughness={0.22}
                  />
                </mesh>
                <mesh position={[0, 0.026, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.125, 0.0055, 6, 20]} />
                  <meshStandardMaterial color="#E2E8F0" roughness={0.22} metalness={0.85} />
                </mesh>
              </group>
            ) : (
              <group>
                <mesh castShadow receiveShadow>
                  <cylinderGeometry args={[0.132, 0.088, 0.028, 18]} />
                  <meshPhysicalMaterial
                    color={spec.bowlColor}
                    roughness={0.18}
                    clearcoat={0.68}
                    clearcoatRoughness={0.12}
                  />
                </mesh>
                {/* Classic vintage green ceramic rim stripe */}
                <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.124, 0.0032, 6, 20]} />
                  <meshStandardMaterial color="#15803D" roughness={0.3} />
                </mesh>
              </group>
            )}

            {/* Stainless Serving Spoon resting in the back of each tray */}
            <mesh position={[0.075, 0.056, -0.065]} rotation={[-0.65, 0.2, -0.25]} castShadow>
              <boxGeometry args={[0.014, 0.11, 0.004]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.22} metalness={0.92} />
            </mesh>

            {/* Food Mound Inside Container */}
            {spec.kind === 'ayam_goreng' && (
              <group>
                {[-0.055, 0.0, 0.055].map((ax, ai) => (
                  <mesh
                    key={ai}
                    position={[ax, 0.036, (ai - 1) * 0.032]}
                    rotation={[0.22, ai * 0.65, 0.18]}
                    castShadow
                  >
                    <capsuleGeometry args={[0.026, 0.058, 6, 12]} />
                    <meshPhysicalMaterial
                      color={ai === 1 ? spec.accentColor : spec.mainColor}
                      roughness={0.44}
                      clearcoat={0.32}
                      clearcoatRoughness={0.35}
                    />
                  </mesh>
                ))}
                {/* Crispy kremesan & cucumber garnish */}
                {[-0.04, 0.04].map((gx, gi) => (
                  <mesh key={`g_${gi}`} position={[gx, 0.028, 0.065]} castShadow>
                    <cylinderGeometry args={[0.018, 0.018, 0.008, 10]} />
                    <meshStandardMaterial color={spec.garnishColor} roughness={0.42} />
                  </mesh>
                ))}
              </group>
            )}

            {spec.kind === 'telur_balado' &&
              [
                [-0.044, 0.026, -0.032],
                [0.042, 0.026, -0.024],
                [-0.022, 0.026, 0.042],
                [0.048, 0.026, 0.038],
                [0.006, 0.044, 0.002],
              ].map(([ex, ey, ez], ei) => (
                <group key={ei} position={[ex, ey, ez]}>
                  <mesh scale={[1.15, 0.85, 0.9]} castShadow>
                    <sphereGeometry args={[0.026, 12, 10]} />
                    <meshPhysicalMaterial
                      color={spec.mainColor}
                      roughness={0.24}
                      clearcoat={0.72}
                      clearcoatRoughness={0.14}
                    />
                  </mesh>
                  <mesh position={[0, 0.015, 0]} scale={[0.68, 0.36, 0.68]}>
                    <sphereGeometry args={[0.018, 8, 6]} />
                    <meshStandardMaterial color={spec.accentColor} roughness={0.45} />
                  </mesh>
                </group>
              ))}

            {spec.kind === 'perkedel' &&
              [
                [-0.044, 0.025, -0.022],
                [0.044, 0.025, -0.022],
                [-0.006, 0.026, 0.038],
                [0.01, 0.046, -0.008],
                [-0.034, 0.044, 0.014],
              ].map(([px2, py2, pz2], pi) => (
                <mesh key={pi} position={[px2, py2, pz2]} castShadow>
                  <cylinderGeometry args={[0.032, 0.034, 0.02, 14]} />
                  <meshPhysicalMaterial
                    color={pi === 3 ? spec.accentColor : spec.mainColor}
                    roughness={0.58}
                    clearcoat={0.18}
                  />
                </mesh>
              ))}

            {(spec.kind === 'orek_tempe' ||
              spec.kind === 'sayur_hijau' ||
              spec.kind === 'rendang' ||
              spec.kind === 'bihun_goreng') && (
              <group>
                <mesh position={[0, 0.028, 0]} scale={[1.12, 0.56, 1.06]} castShadow>
                  <sphereGeometry args={[0.09, 14, 10]} />
                  <meshPhysicalMaterial
                    color={spec.mainColor}
                    roughness={0.36}
                    clearcoat={0.48}
                    clearcoatRoughness={0.22}
                  />
                </mesh>
                {[
                  [-0.038, 0.056, 0.022],
                  [0.036, 0.058, -0.02],
                  [0.01, 0.06, 0.036],
                  [-0.022, 0.058, -0.034],
                ].map(([gx, gy, gz], gi) => (
                  <mesh key={gi} position={[gx, gy, gz]} rotation={[0.3 * gi, 0.5 * gi, 0.2]}>
                    <boxGeometry args={[0.024, 0.015, 0.022]} />
                    <meshPhysicalMaterial
                      color={gi % 2 === 0 ? spec.accentColor : spec.garnishColor}
                      roughness={0.35}
                      clearcoat={0.42}
                    />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};

// ============================================================================
// WARTEG BAHARI V2 3D STUDIO SET (Kosan V2 PBR, Lighting, & Storytelling Craft)
// ============================================================================
interface WartegSetProps {
  stageState?: StageState;
  lighting?: LightingPresetId;
  framesIntoBeat?: number;
  frame?: number;
  fps?: number;
}

export const WartegSet: React.FC<WartegSetProps> = ({
  stageState,
  lighting = 'warm_warteg',
  framesIntoBeat = 0,
  frame = 0,
  fps = 30,
}) => {
  // Synchronized 512x512 Multi-Map PBR Texture Sets (Kosan V2 Standard)
  const floorPbr = useMemo(() => getWartegFloorTilePbr(7.5, 6.8), []);
  const wallTilePbr = useMemo(() => getWartegWallTilePbr(4.5, 1.55), []);
  const wallTileSidePbr = useMemo(() => getWartegWallTilePbr(4.1, 1.55), []);
  const wallTilePanelPbr = useMemo(() => getWartegWallTilePbr(2.2, 0.65), []);
  const wallPlasterPbr = useMemo(() => getKosanWallPlasterPbr('#F0E3CC', 3, 1, true), []);
  const teakPbr = useMemo(() => getKosanWoodPbr('teak', 1.6, 1.2), []);
  const oakPbr = useMemo(() => getKosanWoodPbr('oak', 1.4, 1.4), []);
  const walnutPbr = useMemo(() => getKosanWoodPbr('walnut', 1.3, 1.3), []);
  const steelPbr = useMemo(() => getWartegBrushedSteelPbr(2.2, 1.8), []);
  const curtainLinenPbr = useMemo(
    () => getKosanFabricPbr('#F6E8CC', '#2A9D8F', 'striped_blanket', 2.2, 1.6),
    [],
  );
  const towelPbr = useMemo(() => getKosanFabricPbr('#4B8E7E', '#3A7466', 'linen', 2, 2), []);

  // Subtle legacy plastic maps for table caddy / tissue box
  const plasticRoughMap = useMemo(() => getRoughnessVariationMap('plastic_matte', 2, 2), []);
  const plasticBumpMap = useMemo(() => getMicroBumpMap('plastic_grain', 2, 2), []);

  // High-res custom narrative CanvasTextures
  const signTex = useMemo(() => createWartegSignTexture(), []);
  const calendarTex = useMemo(() => createWallCalendarTexture(), []);
  const cashOnlyTex = useMemo(() => createCashOnlyTexture(), []);
  const menuBoardTex = useMemo(() => createMenuBoardNoPricesTexture(), []);
  const posterEsTehTex = useMemo(() => createWartegPosterTexture('es_teh'), []);
  const posterSambalTex = useMemo(() => createWartegPosterTexture('sambal'), []);
  const posterAturanTex = useMemo(() => createWartegPosterTexture('aturan'), []);
  const chillerHeaderTex = useMemo(() => createChillerHeaderTexture(), []);
  const kecapLabelTex = useMemo(() => createBottleLabelTexture('kecap'), []);
  const sambalLabelTex = useMemo(() => createBottleLabelTexture('sambal'), []);
  const shadowTex = useMemo(() => createSoftShadowTex(0.52), []);
  const sunbeamTex = useMemo(() => createSunbeamGradientTex(), []);
  const streetSkyTex = useMemo(() => createExteriorStreetSkyTexture(), []);

  // Curved exterior street power line + pothos vine on South shelf
  const extWireGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.55, 2.72, -2.4),
      new THREE.Vector3(-4.72, 2.28, 0.85),
      new THREE.Vector3(-4.55, 2.66, 3.6),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.009, 6, false);
  }, []);

  const pothosVineGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.04, -0.04),
      new THREE.Vector3(-0.04, -0.08, -0.09),
      new THREE.Vector3(0.02, -0.22, -0.10),
      new THREE.Vector3(-0.03, -0.34, -0.08),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.005, 6, false);
  }, []);

  useEffect(() => {
    return () => {
      signTex.dispose();
      calendarTex.dispose();
      cashOnlyTex.dispose();
      menuBoardTex.dispose();
      posterEsTehTex.dispose();
      posterSambalTex.dispose();
      posterAturanTex.dispose();
      chillerHeaderTex.dispose();
      kecapLabelTex.dispose();
      sambalLabelTex.dispose();
      shadowTex.dispose();
      sunbeamTex.dispose();
      streetSkyTex.dispose();
      extWireGeo.dispose();
      pothosVineGeo.dispose();
    };
  }, [
    signTex,
    calendarTex,
    cashOnlyTex,
    menuBoardTex,
    posterEsTehTex,
    posterSambalTex,
    posterAturanTex,
    chillerHeaderTex,
    kecapLabelTex,
    sambalLabelTex,
    shadowTex,
    sunbeamTex,
    streetSkyTex,
    extWireGeo,
    pothosVineGeo,
  ]);

  const t = frame / fps;
  const fanSpin = t * 14.5;
  const fanOscillate = Math.sin(t * 0.9) * 0.34;
  const curtainBreeze = Math.sin(t * 1.25) * 0.02;
  const treeSway = Math.sin(t * 0.8) * 0.038;

  const isTension =
    lighting === 'tense_dilemma' ||
    lighting === 'panic_peak' ||
    lighting === 'dramatic_spotlight' ||
    lighting === 'panic_red_pulse';

  // Tactile Beveled Geometries
  const counterBaseGeom = useRoundedBox(2.52, 0.66, 0.56, 4, 0.022);
  const tableTopGeom = useRoundedBox(2.52, 0.05, 0.62, 4, 0.018);
  const benchTopGeom = useRoundedBox(2.36, 0.05, 0.34, 4, 0.018);
  const sideTableTopGeom = useRoundedBox(0.96, 0.042, 0.50, 3, 0.014);
  const tissueBoxGeom = useRoundedBox(0.16, 0.068, 0.105, 3, 0.015);
  const chillerBodyGeom = useRoundedBox(0.84, 1.92, 0.54, 3, 0.022);
  const basinGeom = useRoundedBox(0.46, 0.18, 0.34, 4, 0.042);

  // Calibrated Normal Scales (Kosan V2 standard)
  const floorNormalScale = useMemo(() => new THREE.Vector2(0.88, 0.88), []);
  const tileNormalScale = useMemo(() => new THREE.Vector2(0.82, 0.82), []);
  const wallNormalScale = useMemo(() => new THREE.Vector2(0.26, 0.26), []);
  const woodNormalScale = useMemo(() => new THREE.Vector2(0.76, 0.76), []);
  const steelNormalScale = useMemo(() => new THREE.Vector2(0.38, 0.38), []);

  const activeSurfaceProps =
    stageState?.surfaceProps !== undefined
      ? stageState.surfaceProps
      : DEFAULT_WARTEG_SURFACE_PROPS;
  const showCashOnlySign = stageState?.cashOnlySign ?? true;

  return (
    <group>
      {/* ===================================================================== */}
      {/* 1. ARCHITECTURAL SHELL (Floor PBR, Ceiling Beams, Cornice, Baseboard) */}
      {/* ===================================================================== */}

      {/* Diorama Sub-Base & Warm Glazed Terrazzo Ceramic Floor PBR */}
      <mesh position={[0, -0.14, 0.9]} receiveShadow>
        <boxGeometry args={[7.0, 0.28, 6.4]} />
        <meshStandardMaterial color="#9F8D74" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.001, 0.9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.6, 6.0]} />
        <meshPhysicalMaterial
          map={floorPbr?.map}
          normalMap={floorPbr?.normalMap}
          normalScale={floorNormalScale}
          roughnessMap={floorPbr?.roughnessMap}
          roughness={1.0}
          metalness={0.03}
          clearcoat={0.28}
          clearcoatRoughness={0.24}
        />
      </mesh>

      {/* Ceiling (Y = 3.15m) + Perimeter Crown Cornice + Exposed Structural Wood Beams */}
      <mesh position={[0, 3.15, 0.9]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.8, 6.2]} />
        <meshStandardMaterial color="#EFE7D8" roughness={0.94} />
      </mesh>
      {[
        { pos: [0, 3.10, -1.98] as [number, number, number], size: [6.52, 0.08, 0.08] as [number, number, number] },
        { pos: [0, 3.10, 3.78] as [number, number, number], size: [6.52, 0.08, 0.08] as [number, number, number] },
        { pos: [-3.18, 3.10, 0.9] as [number, number, number], size: [0.08, 0.08, 5.88] as [number, number, number] },
        { pos: [3.18, 3.10, 0.9] as [number, number, number], size: [0.08, 0.08, 5.88] as [number, number, number] },
      ].map((c, idx) => (
        <mesh key={`crown_${idx}`} position={c.pos} receiveShadow>
          <boxGeometry args={c.size} />
          <meshStandardMaterial color="#E2D5BE" roughness={0.82} />
        </mesh>
      ))}
      {[-1.15, 0.25, 1.65, 2.95].map((bz, idx) => (
        <mesh key={`beam_${idx}`} position={[0, 3.09, bz]} castShadow receiveShadow>
          <boxGeometry args={[6.46, 0.11, 0.10]} />
          <meshStandardMaterial
            map={walnutPbr?.map}
            normalMap={walnutPbr?.normalMap}
            roughnessMap={walnutPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
      ))}

      {/* 4 Interior Corner Pilaster Columns (Adds Real Shophouse Architectural Depth) */}
      {[
        [-3.17, 1.575, -1.97],
        [3.17, 1.575, -1.97],
        [-3.17, 1.575, 3.77],
        [3.17, 1.575, 3.77],
      ].map(([cx, cy, cz], idx) => (
        <mesh key={`col_${idx}`} position={[cx, cy, cz]} receiveShadow>
          <boxGeometry args={[0.16, 3.15, 0.16]} />
          <meshStandardMaterial
            map={wallPlasterPbr?.map}
            normalMap={wallPlasterPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallPlasterPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
      ))}

      {/* Perimeter Dark-Ceramic Floor Plint / Baseboard (Grounds Wall-Floor Junction!) */}
      {[
        { pos: [0, 0.055, -1.97] as [number, number, number], size: [6.48, 0.11, 0.024] as [number, number, number] },
        { pos: [0, 0.055, 3.77] as [number, number, number], size: [6.48, 0.11, 0.024] as [number, number, number] },
        { pos: [3.17, 0.055, 0.9] as [number, number, number], size: [0.024, 0.11, 5.84] as [number, number, number] },
        { pos: [-3.17, 0.055, -0.64] as [number, number, number], size: [0.024, 0.11, 2.74] as [number, number, number] },
        { pos: [-3.17, 0.055, 3.10] as [number, number, number], size: [0.024, 0.11, 1.42] as [number, number, number] },
      ].map((p, idx) => (
        <mesh key={`plint_${idx}`} position={p.pos} receiveShadow>
          <boxGeometry args={p.size} />
          <meshPhysicalMaterial color="#175B52" roughness={0.34} clearcoat={0.35} />
        </mesh>
      ))}

      {/* 2 UPGRADED HANGING ENAMEL WARTEG PENDANT LAMPS (Reflective Inner Lining + Bloom!) */}
      {[-0.55, 0.55].map((lx, idx) => (
        <group key={`lamp_${idx}`} position={[lx, 2.52, -0.25]}>
          {/* Ceiling Canopy Rosette */}
          <mesh position={[0, 0.61, 0]}>
            <cylinderGeometry args={[0.068, 0.075, 0.036, 16]} />
            <meshStandardMaterial color="#1F2429" roughness={0.42} metalness={0.6} />
          </mesh>
          {/* Braided Cord */}
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.58, 8]} />
            <meshStandardMaterial color="#1E2024" roughness={0.72} />
          </mesh>
          {/* Brass Socket Cap */}
          <mesh position={[0, 0.075, 0]} castShadow>
            <cylinderGeometry args={[0.028, 0.036, 0.055, 14]} />
            <meshStandardMaterial color="#C89B4C" roughness={0.28} metalness={0.82} />
          </mesh>
          {/* Outer Classic Deep-Tosca Enamel Cone */}
          <mesh castShadow>
            <coneGeometry args={[0.185, 0.125, 22, 1, true]} />
            <meshPhysicalMaterial
              color="#14695E"
              roughness={0.24}
              metalness={0.22}
              clearcoat={0.72}
              clearcoatRoughness={0.14}
              side={THREE.FrontSide}
            />
          </mesh>
          {/* Reflective Warm-White Inner Enamel Lining (Kosan Lamp Craft!) */}
          <mesh>
            <coneGeometry args={[0.181, 0.121, 22, 1, true]} />
            <meshStandardMaterial
              color="#FFF4D4"
              emissive="#FFB954"
              emissiveIntensity={isTension ? 0.8 : 1.35}
              side={THREE.BackSide}
              roughness={0.35}
            />
          </mesh>
          {/* Enamel Rim Accent */}
          <mesh position={[0, -0.062, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.185, 0.0055, 8, 24]} />
            <meshStandardMaterial color="#FAF4E6" roughness={0.3} />
          </mesh>
          {/* Glowing Filament Bulb */}
          <mesh position={[0, -0.038, 0]}>
            <sphereGeometry args={[0.046, 14, 12]} />
            <meshStandardMaterial
              color="#FFF9E6"
              emissive="#FFCC6E"
              emissiveIntensity={isTension ? 2.2 : 3.2}
              toneMapped={false}
              roughness={0.18}
            />
          </mesh>
          {/* Subtle Warm Downward Light Halo Cone */}
          <mesh position={[0, -0.14, 0]}>
            <coneGeometry args={[0.28, 0.22, 20, 1, true]} />
            <meshBasicMaterial
              color="#FFD58A"
              transparent
              opacity={isTension ? 0.03 : 0.055}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* ===================================================================== */}
      {/* 2. BACK WALL (Z = -2.05) — SIGNBOARD, CALENDAR, CAGED FAN, SPICE RACK */}
      {/* ===================================================================== */}
      <group position={[0, 0, -2.05]}>
        {/* Upper Warm Cream Plaster Wall PBR */}
        <mesh position={[0, 2.24, 0]} receiveShadow>
          <boxGeometry args={[6.6, 1.82, 0.12]} />
          <meshStandardMaterial
            map={wallPlasterPbr?.map}
            normalMap={wallPlasterPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallPlasterPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
        {/* Lower Half Glazed Tosca Ceramic Tiles PBR (y = 0..1.34) */}
        <mesh position={[0, 0.67, 0.015]} receiveShadow>
          <boxGeometry args={[6.6, 1.34, 0.13]} />
          <meshPhysicalMaterial
            map={wallTilePbr?.map}
            normalMap={wallTilePbr?.normalMap}
            normalScale={tileNormalScale}
            roughnessMap={wallTilePbr?.roughnessMap}
            roughness={1.0}
            metalness={0.04}
            clearcoat={0.46}
            clearcoatRoughness={0.16}
          />
        </mesh>
        {/* Glazed Cream Ceramic Bullnose Trim + Walnut Dado Accent */}
        <mesh position={[0, 1.352, 0.088]} receiveShadow>
          <boxGeometry args={[6.6, 0.044, 0.028]} />
          <meshPhysicalMaterial color="#EFE3CE" roughness={0.28} clearcoat={0.45} />
        </mesh>
        <mesh position={[0, 1.384, 0.082]}>
          <boxGeometry args={[6.6, 0.022, 0.018]} />
          <meshStandardMaterial map={walnutPbr?.map} roughness={0.58} />
        </mesh>

        {/* Papan Nama "WARTEG BAHARI" (NO price list!) with Beveled Teak Frame + Picture Light */}
        <group position={[0.02, 2.10, 0.08]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.02, 0.62, 0.052]} />
            <meshStandardMaterial
              map={teakPbr?.map}
              normalMap={teakPbr?.normalMap}
              normalScale={woodNormalScale}
              roughnessMap={teakPbr?.roughnessMap}
              roughness={1.0}
            />
          </mesh>
          <mesh position={[0, 0, 0.029]}>
            <planeGeometry args={[1.88, 0.52]} />
            <meshStandardMaterial map={signTex} roughness={0.44} />
          </mesh>
          {/* Brass Corner Studs */}
          {[
            [-0.96, 0.26],
            [0.96, 0.26],
            [-0.96, -0.26],
            [0.96, -0.26],
          ].map(([bx, by], bi) => (
            <mesh key={`stud_${bi}`} position={[bx, by, 0.03]}>
              <sphereGeometry args={[0.012, 8, 8]} />
              <meshStandardMaterial color="#D4A44C" roughness={0.26} metalness={0.85} />
            </mesh>
          ))}
          {/* Warm Brass Overhead Sign Picture Lamp Bar */}
          <group position={[0, 0.36, 0.08]}>
            <mesh position={[-0.38, -0.02, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.11, 8]} />
              <meshStandardMaterial color="#B8893E" roughness={0.3} metalness={0.82} />
            </mesh>
            <mesh position={[0.38, -0.02, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.11, 8]} />
              <meshStandardMaterial color="#B8893E" roughness={0.3} metalness={0.82} />
            </mesh>
            <mesh castShadow>
              <boxGeometry args={[1.05, 0.028, 0.044]} />
              <meshStandardMaterial color="#272A2F" roughness={0.36} metalness={0.72} />
            </mesh>
            <mesh position={[0, -0.015, 0]}>
              <boxGeometry args={[0.98, 0.008, 0.026]} />
              <meshStandardMaterial
                color="#FFF6DA"
                emissive="#FFCB74"
                emissiveIntensity={isTension ? 1.1 : 2.1}
                toneMapped={false}
              />
            </mesh>
          </group>
        </group>

        {/* Upgraded High-Res Numbered Indonesian Calendar 2026 + Spiral Binding */}
        <group position={[1.48, 1.76, 0.08]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.40, 0.56, 0.016]} />
            <meshStandardMaterial color="#EAE3D5" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[0.37, 0.52]} />
            <meshStandardMaterial map={calendarTex} roughness={0.74} />
          </mesh>
          {/* Spiral Binding Bar + Nail Hook */}
          <mesh position={[0, 0.278, 0.012]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.008, 0.008, 0.36, 10]} />
            <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.8} />
          </mesh>
        </group>

        {/* Upgraded Oscillating Wall Fan (Kosan V2 Cage + Spokes + Translucent Curved Blades) */}
        <group position={[-1.58, 1.98, 0.09]}>
          {/* Wall Mount Plate & Pull Cords */}
          <mesh castShadow>
            <boxGeometry args={[0.14, 0.22, 0.06]} />
            <meshPhysicalMaterial color="#F1EFEA" roughness={0.38} clearcoat={0.25} />
          </mesh>
          {[-0.028, 0.028].map((px, pi) => (
            <group key={`cord_${pi}`} position={[px, -0.22, 0.02]}>
              <mesh>
                <cylinderGeometry args={[0.0025, 0.0025, 0.22, 6]} />
                <meshStandardMaterial color="#E2E8F0" roughness={0.7} />
              </mesh>
              <mesh position={[0, -0.12, 0]}>
                <sphereGeometry args={[0.011, 8, 8]} />
                <meshStandardMaterial color={pi === 0 ? '#15803D' : '#DC2626'} roughness={0.4} />
              </mesh>
            </group>
          ))}
          <group position={[0, 0.04, 0.13]} rotation={[0.16, fanOscillate, 0]}>
            {/* Motor Housing */}
            <mesh position={[0, 0, -0.04]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.056, 0.048, 0.13, 14]} />
              <meshPhysicalMaterial color="#E5E7EB" roughness={0.38} clearcoat={0.3} />
            </mesh>
            {/* Brushed Steel Outer & Inner Guard Rings + Radial Spokes */}
            <mesh position={[0, 0, 0.035]} castShadow>
              <torusGeometry args={[0.22, 0.01, 8, 28]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.28} metalness={0.72} />
            </mesh>
            <mesh position={[0, 0, 0.058]}>
              <torusGeometry args={[0.12, 0.0045, 6, 24]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.3} metalness={0.7} />
            </mesh>
            {[0, 1, 2, 3].map((sIdx) => (
              <mesh
                key={`wfspoke_${sIdx}`}
                position={[0, 0, 0.058]}
                rotation={[0, 0, (sIdx * Math.PI) / 4]}
              >
                <boxGeometry args={[0.43, 0.0045, 0.004]} />
                <meshStandardMaterial color="#94A3B8" roughness={0.32} metalness={0.68} />
              </mesh>
            ))}
            {/* Center Brand Cap */}
            <mesh position={[0, 0, 0.064]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.014, 16]} />
              <meshStandardMaterial color="#1D4ED8" roughness={0.34} />
            </mesh>
            {/* Spinning Translucent Blue Blades */}
            <group position={[0, 0, 0.032]} rotation={[0, 0, fanSpin]}>
              {[0, 1, 2].map((bIdx) => (
                <group key={`wblade_${bIdx}`} rotation={[0, 0, (bIdx * Math.PI * 2) / 3]}>
                  <mesh position={[0, 0.105, 0]} rotation={[0.24, 0, 0]}>
                    <boxGeometry args={[0.082, 0.185, 0.006]} />
                    <meshPhysicalMaterial
                      color="#38BDF8"
                      transparent
                      opacity={0.86}
                      roughness={0.22}
                      clearcoat={0.55}
                    />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
        </group>

        {/* Wall-Mounted Wooden Spice & Seasoning Rack (Left of Signboard) */}
        <group position={[-1.08, 1.48, 0.14]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.74, 0.028, 0.14]} />
            <meshStandardMaterial map={oakPbr?.map} normalMap={oakPbr?.normalMap} roughnessMap={oakPbr?.roughnessMap} roughness={1.0} />
          </mesh>
          {[-0.24, -0.08, 0.08, 0.24].map((jx, ji) => (
            <group key={`sjar_${ji}`} position={[jx, 0.014, 0]}>
              <mesh position={[0, 0.052, 0]} castShadow>
                <cylinderGeometry args={[0.032, 0.032, 0.105, 12]} />
                <meshPhysicalMaterial
                  color={['#92400E', '#DC2626', '#CA8A04', '#15803D'][ji]}
                  transparent
                  opacity={0.82}
                  roughness={0.18}
                  clearcoat={0.65}
                />
              </mesh>
              <mesh position={[0, 0.112, 0]}>
                <cylinderGeometry args={[0.034, 0.034, 0.018, 12]} />
                <meshStandardMaterial color={ji % 2 === 0 ? '#DC2626' : '#1E293B'} roughness={0.42} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Hanging Kresek Plastic Bag Hook + Electrical Outlet on Back Wall Right */}
        <group position={[2.22, 1.48, 0.10]}>
          <mesh castShadow>
            <boxGeometry args={[0.14, 0.04, 0.025]} />
            <meshStandardMaterial map={walnutPbr?.map} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.14, 0.024]} castShadow>
            <boxGeometry args={[0.15, 0.24, 0.038]} />
            <meshPhysicalMaterial color="#38BDF8" transparent opacity={0.78} roughness={0.36} clearcoat={0.25} />
          </mesh>
        </group>
      </group>

      {/* ===================================================================== */}
      {/* 3. RIGHT WALL (X = +3.25) — MENU BOARD (NO PRICES), WASTAFEL, CHILLER */}
      {/* ===================================================================== */}
      <group position={[3.25, 0, 0.9]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 2.24, 0]} receiveShadow>
          <boxGeometry args={[6.0, 1.82, 0.12]} />
          <meshStandardMaterial
            map={wallPlasterPbr?.map}
            normalMap={wallPlasterPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallPlasterPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
        <mesh position={[0, 0.67, 0.015]} receiveShadow>
          <boxGeometry args={[6.0, 1.34, 0.13]} />
          <meshPhysicalMaterial
            map={wallTileSidePbr?.map}
            normalMap={wallTileSidePbr?.normalMap}
            normalScale={tileNormalScale}
            roughnessMap={wallTileSidePbr?.roughnessMap}
            roughness={1.0}
            metalness={0.04}
            clearcoat={0.46}
            clearcoatRoughness={0.16}
          />
        </mesh>
        {/* Tile Bullnose Trim & Walnut Dado Strip */}
        <mesh position={[0, 1.352, 0.088]} receiveShadow>
          <boxGeometry args={[6.0, 0.044, 0.028]} />
          <meshPhysicalMaterial color="#EFE3CE" roughness={0.28} clearcoat={0.45} />
        </mesh>
        <mesh position={[0, 1.384, 0.082]}>
          <boxGeometry args={[6.0, 0.022, 0.018]} />
          <meshStandardMaterial map={walnutPbr?.map} roughness={0.58} />
        </mesh>

        {/* Framed Wooden "MENU LAUK HARIAN" Board (STRICTLY NO PRICES! World Z = -0.35 -> localX = -1.25) */}
        <group position={[-1.25, 1.98, 0.085]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.88, 1.08, 0.036]} />
            <meshStandardMaterial
              map={teakPbr?.map}
              normalMap={teakPbr?.normalMap}
              roughnessMap={teakPbr?.roughnessMap}
              roughness={1.0}
            />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.80, 1.00]} />
            <meshStandardMaterial map={menuBoardTex} roughness={0.62} />
          </mesh>
        </group>

        {/* Classic Indonesian Electrical Switch & Outlet Box */}
        <group position={[-0.42, 1.48, 0.085]}>
          <mesh castShadow>
            <boxGeometry args={[0.10, 0.14, 0.024]} />
            <meshStandardMaterial color="#F1EFEA" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.025, 0.015]}>
            <boxGeometry args={[0.042, 0.024, 0.012]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.032, 0.015]}>
            <cylinderGeometry args={[0.022, 0.022, 0.01, 14]} />
            <meshStandardMaterial color="#334155" roughness={0.6} />
          </mesh>
        </group>

        {/* Iconic Warteg Hand-Washing Sink / Wastafel Cuci Tangan (World Z = +0.92 -> localX = +0.02) */}
        <group position={[0.02, 0, 0.08]}>
          {/* Ceramic Basin */}
          <mesh geometry={basinGeom} position={[0, 0.84, 0.18]} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#FAF9F6"
              roughness={0.14}
              clearcoat={0.85}
              clearcoatRoughness={0.08}
            />
          </mesh>
          {/* Inner Basin Bowl Shadow */}
          <mesh position={[0, 0.932, 0.18]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.14, 18]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.28} />
          </mesh>
          {/* Chrome Gooseneck Faucet */}
          <mesh position={[0, 1.01, 0.06]} castShadow>
            <cylinderGeometry args={[0.012, 0.014, 0.16, 12]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.16} metalness={0.92} />
          </mesh>
          <mesh position={[0, 1.08, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.058, 0.011, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.16} metalness={0.92} />
          </mesh>
          {/* Under-Sink Drain Pipe */}
          <mesh position={[0, 0.44, 0.14]} castShadow>
            <cylinderGeometry args={[0.024, 0.024, 0.62, 12]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.45} metalness={0.35} />
          </mesh>
          {/* Pink Liquid Soap Pump Bottle */}
          <mesh position={[0.16, 0.99, 0.09]} castShadow>
            <cylinderGeometry args={[0.028, 0.032, 0.11, 12]} />
            <meshPhysicalMaterial color="#EC4899" roughness={0.26} clearcoat={0.5} />
          </mesh>
          {/* Hanging Green Hand Towel on Brass Ring */}
          <mesh position={[-0.32, 1.02, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.055, 0.006, 8, 16]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.25} metalness={0.85} />
          </mesh>
          <mesh position={[-0.32, 0.84, 0.065]} castShadow receiveShadow>
            <boxGeometry args={[0.14, 0.34, 0.032]} />
            <meshPhysicalMaterial
              map={towelPbr?.map}
              normalMap={towelPbr?.normalMap}
              roughness={0.94}
              sheen={0.45}
            />
          </mesh>
          {/* Small Framed Mirror Above Wastafel */}
          <group position={[0, 1.54, 0.02]}>
            <mesh castShadow>
              <boxGeometry args={[0.48, 0.58, 0.028]} />
              <meshStandardMaterial map={oakPbr?.map} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0, 0.016]}>
              <planeGeometry args={[0.42, 0.52]} />
              <meshPhysicalMaterial
                color="#DCEEF8"
                roughness={0.04}
                metalness={0.88}
                reflectivity={1.0}
                envMapIntensity={1.4}
              />
            </mesh>
          </group>
        </group>

        {/* GLOWING GLASS BEVERAGE CHILLER (World X = +2.88, Z = +2.48 -> localX = +1.58!) */}
        {/* Visible behind Raka in hero_medium & hero_closeup for rich warm-cool cinema depth! */}
        <group position={[1.58, 0, 0.36]}>
          {/* Floor Contact Shadow */}
          <mesh position={[0, 0.004, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.06, 0.78]} />
            <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
          </mesh>
          {/* Main Refrigerated Cabinet Body */}
          <mesh geometry={chillerBodyGeom} position={[0, 0.96, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial color="#F1EFEA" roughness={0.32} clearcoat={0.42} />
          </mesh>
          {/* Recessed Cool-Lit Interior Cavity */}
          <mesh position={[0, 0.92, 0.255]}>
            <planeGeometry args={[0.72, 1.32]} />
            <meshStandardMaterial
              color="#E2F2FF"
              emissive="#A6D8FF"
              emissiveIntensity={isTension ? 0.55 : 1.05}
              roughness={0.4}
            />
          </mesh>
          {/* Glowing Illuminated Top Header Sign ("MINUMAN DINGIN") */}
          <mesh position={[0, 1.76, 0.275]}>
            <planeGeometry args={[0.76, 0.20]} />
            <meshStandardMaterial
              map={chillerHeaderTex}
              emissive="#FFFFFF"
              emissiveMap={chillerHeaderTex}
              emissiveIntensity={isTension ? 0.48 : 0.88}
              roughness={0.35}
            />
          </mesh>
          {/* 4 Interior Wire Shelves Packed with Colorful Indonesian Bottled Drinks */}
          {[0.46, 0.78, 1.10, 1.40].map((sy, sIdx) => (
            <group key={`cshelf_${sIdx}`} position={[0, sy, 0.21]}>
              <mesh>
                <boxGeometry args={[0.72, 0.014, 0.18]} />
                <meshStandardMaterial color="#CBD5E1" roughness={0.3} metalness={0.75} />
              </mesh>
              {[-0.27, -0.16, -0.05, 0.06, 0.17, 0.27].map((bx, bIdx) => {
                const colors = ['#92400E', '#0284C7', '#DC2626', '#16A34A', '#EA580C', '#0D9488'];
                const col = colors[(sIdx * 2 + bIdx) % colors.length];
                return (
                  <group key={`cbot_${bIdx}`} position={[bx, 0.095, 0.01]}>
                    <mesh castShadow>
                      <cylinderGeometry args={[0.028, 0.03, 0.17, 10]} />
                      <meshPhysicalMaterial
                        color={col}
                        roughness={0.18}
                        clearcoat={0.72}
                        clearcoatRoughness={0.12}
                      />
                    </mesh>
                    <mesh position={[0, 0.098, 0]}>
                      <cylinderGeometry args={[0.014, 0.014, 0.024, 8]} />
                      <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
                    </mesh>
                  </group>
                );
              })}
            </group>
          ))}
          {/* Reflective Glass Chiller Door Frame + Handle */}
          <mesh position={[0, 0.92, 0.276]}>
            <planeGeometry args={[0.72, 1.32]} />
            <meshPhysicalMaterial
              color="#E0F2FE"
              transparent
              opacity={0.2}
              roughness={0.05}
              metalness={0.08}
              clearcoat={1.0}
              reflectivity={0.95}
              depthWrite={false}
            />
          </mesh>
          {/* Aluminum Door Trim & Vertical Handle */}
          {[-0.37, 0.37].map((fx, fi) => (
            <mesh key={`cf_${fi}`} position={[fx, 0.92, 0.278]}>
              <boxGeometry args={[0.032, 1.38, 0.024]} />
              <meshStandardMaterial color="#1E293B" roughness={0.35} metalness={0.65} />
            </mesh>
          ))}
          <mesh position={[-0.33, 1.04, 0.305]}>
            <cylinderGeometry args={[0.011, 0.011, 0.32, 10]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.88} />
          </mesh>
        </group>
      </group>

      {/* ===================================================================== */}
      {/* 4. SOUTH WALL (Z = +3.85) — RICH HERO CLOSE-UP & 4TH-WALL BACKDROP!   */}
      {/* Directly visible behind Raka in hero_medium, hero_closeup & 4th wall! */}
      {/* ===================================================================== */}
      <group position={[0, 0, 3.85]} rotation={[0, Math.PI, 0]}>
        {/* Note: rotated Math.PI around Y => localX = -worldX, localZ points into room (-Z)! */}
        <mesh position={[0, 2.24, 0]} receiveShadow>
          <boxGeometry args={[6.6, 1.82, 0.12]} />
          <meshStandardMaterial
            map={wallPlasterPbr?.map}
            normalMap={wallPlasterPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallPlasterPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
        <mesh position={[0, 0.67, 0.015]} receiveShadow>
          <boxGeometry args={[6.6, 1.34, 0.13]} />
          <meshPhysicalMaterial
            map={wallTilePbr?.map}
            normalMap={wallTilePbr?.normalMap}
            normalScale={tileNormalScale}
            roughnessMap={wallTilePbr?.roughnessMap}
            roughness={1.0}
            metalness={0.04}
            clearcoat={0.46}
            clearcoatRoughness={0.16}
          />
        </mesh>
        {/* Tile Bullnose Trim & Walnut Dado Strip */}
        <mesh position={[0, 1.352, 0.088]} receiveShadow>
          <boxGeometry args={[6.6, 0.044, 0.028]} />
          <meshPhysicalMaterial color="#EFE3CE" roughness={0.28} clearcoat={0.45} />
        </mesh>
        <mesh position={[0, 1.384, 0.082]}>
          <boxGeometry args={[6.6, 0.022, 0.018]} />
          <meshStandardMaterial map={walnutPbr?.map} roughness={0.58} />
        </mesh>

        {/* --- SOUTH-EAST HERO BACKDROP CLUSTER (World X = +0.75..+2.90 => localX = -2.90..-0.75) --- */}

        {/* Teak Wall Shelf (World X = +1.85 => localX = -1.85, Y = 1.72) */}
        <group position={[-1.85, 1.72, 0.18]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.38, 0.038, 0.24]} />
            <meshStandardMaterial
              map={teakPbr?.map}
              normalMap={teakPbr?.normalMap}
              normalScale={woodNormalScale}
              roughnessMap={teakPbr?.roughnessMap}
              roughness={1.0}
            />
          </mesh>
          {/* Matte Black L-Brackets */}
          {[-0.50, 0.50].map((bx, i) => (
            <group key={`sbr_${i}`} position={[bx, -0.08, -0.08]}>
              <mesh>
                <boxGeometry args={[0.024, 0.14, 0.018]} />
                <meshStandardMaterial color="#1E2024" roughness={0.35} metalness={0.78} />
              </mesh>
              <mesh position={[0, 0.06, 0.06]}>
                <boxGeometry args={[0.024, 0.018, 0.13]} />
                <meshStandardMaterial color="#1E2024" roughness={0.35} metalness={0.78} />
              </mesh>
            </group>
          ))}

          {/* ICONIC KALENG KERUPUK BLEK TOSCA-BIRU (Classic Indonesian Warteg Landmark!) */}
          <group position={[0.36, 0.155, 0.01]} rotation={[0, 0.16, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.22, 0.27, 0.20]} />
              <meshPhysicalMaterial
                color="#1E88A8"
                roughness={0.28}
                metalness={0.48}
                clearcoat={0.55}
              />
            </mesh>
            {/* Round Front Glass Window + White Kerupuk Inside */}
            <mesh position={[0, -0.01, 0.102]}>
              <circleGeometry args={[0.078, 20]} />
              <meshStandardMaterial color="#FAF3DE" roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.01, 0.105]} rotation={[0, 0, 0]}>
              <torusGeometry args={[0.078, 0.008, 8, 22]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.24} metalness={0.86} />
            </mesh>
            {/* Round Tin Lid on Top */}
            <mesh position={[0, 0.145, 0]} castShadow>
              <cylinderGeometry args={[0.078, 0.082, 0.026, 18]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.24} metalness={0.86} />
            </mesh>
            <mesh position={[0, 0.166, 0]}>
              <boxGeometry args={[0.055, 0.016, 0.014]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.24} metalness={0.86} />
            </mesh>
          </group>

          {/* Glass Jar of Kacang / Peyek */}
          <group position={[0.02, 0.115, 0.0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.068, 0.066, 0.19, 16]} />
              <meshPhysicalMaterial
                color="#E5B25D"
                transparent
                opacity={0.78}
                roughness={0.14}
                clearcoat={0.82}
              />
            </mesh>
            <mesh position={[0, 0.105, 0]} castShadow>
              <cylinderGeometry args={[0.072, 0.072, 0.024, 16]} />
              <meshStandardMaterial color="#DC2626" roughness={0.42} />
            </mesh>
          </group>

          {/* Vintage Green Enamel Teapot (Teko Lurik) + Stacked Glasses */}
          <group position={[-0.28, 0.095, 0.01]} rotation={[0, -0.35, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.065, 0.08, 0.15, 16]} />
              <meshPhysicalMaterial color="#15803D" roughness={0.22} clearcoat={0.7} />
            </mesh>
            <mesh position={[0, 0.085, 0]}>
              <cylinderGeometry args={[0.068, 0.068, 0.02, 16]} />
              <meshStandardMaterial color="#FAF8F2" roughness={0.3} />
            </mesh>
            <mesh position={[0.08, 0.01, 0]} rotation={[0, 0, -0.55]}>
              <cylinderGeometry args={[0.012, 0.022, 0.09, 10]} />
              <meshPhysicalMaterial color="#15803D" roughness={0.25} clearcoat={0.6} />
            </mesh>
          </group>

          {/* Small Trailing Potted Pothos Plant (Organic Warm Touch like Kosan!) */}
          <group position={[-0.55, 0.019, 0.01]}>
            <mesh position={[0, 0.065, 0]} castShadow>
              <cylinderGeometry args={[0.068, 0.052, 0.13, 14]} />
              <meshStandardMaterial color="#C86442" roughness={0.78} />
            </mesh>
            <mesh geometry={pothosVineGeo} position={[0, 0.09, 0]} rotation={[0, Math.PI, 0]}>
              <meshStandardMaterial color="#3F6E42" roughness={0.76} />
            </mesh>
            {[
              [-0.04, 0.15, 0.02],
              [0.04, 0.16, -0.02],
              [0.0, 0.17, 0.04],
              [0.04, 0.02, 0.09],
              [-0.02, -0.12, 0.10],
            ].map(([lx, ly, lz], li) => (
              <mesh key={`wleaf_${li}`} position={[lx, ly, lz]} castShadow>
                <sphereGeometry args={[0.038, 8, 8]} />
                <meshStandardMaterial color={li % 2 === 0 ? '#4A824E' : '#65A35E'} roughness={0.55} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Retro Green-Enamel Wall Sconce Lamp Above South Shelf (Warm Golden Bokeh Behind Raka!) */}
        <group position={[-1.85, 2.34, 0.12]}>
          {/* Wall Mount Backplate */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.055, 0.028, 16]} />
            <meshStandardMaterial color="#1E2024" roughness={0.38} metalness={0.72} />
          </mesh>
          {/* Brass Gooseneck Arm */}
          <mesh position={[0, 0.04, 0.12]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
            <cylinderGeometry args={[0.009, 0.009, 0.24, 10]} />
            <meshStandardMaterial color="#C89B4C" roughness={0.28} metalness={0.84} />
          </mesh>
          {/* Enamel Shade + Glowing Bulb */}
          <group position={[0, 0.01, 0.24]}>
            <mesh castShadow>
              <coneGeometry args={[0.125, 0.095, 20, 1, true]} />
              <meshPhysicalMaterial
                color="#14695E"
                roughness={0.24}
                clearcoat={0.72}
                side={THREE.FrontSide}
              />
            </mesh>
            <mesh>
              <coneGeometry args={[0.121, 0.092, 20, 1, true]} />
              <meshStandardMaterial
                color="#FFF4D4"
                emissive="#FFB954"
                emissiveIntensity={1.4}
                side={THREE.BackSide}
              />
            </mesh>
            <mesh position={[0, -0.028, 0]}>
              <sphereGeometry args={[0.036, 12, 12]} />
              <meshStandardMaterial
                color="#FFF9E6"
                emissive="#FFCC6E"
                emissiveIntensity={isTension ? 2.1 : 3.2}
                toneMapped={false}
              />
            </mesh>
          </group>
        </group>

        {/* Framed Retro Poster "ES TEH MANIS" (World X = +2.76 => localX = -2.76) */}
        <group position={[-2.76, 1.84, 0.085]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.48, 0.64, 0.028]} />
            <meshStandardMaterial map={walnutPbr?.map} roughness={0.54} />
          </mesh>
          <mesh position={[0, 0, 0.016]}>
            <planeGeometry args={[0.43, 0.59]} />
            <meshStandardMaterial map={posterEsTehTex} roughness={0.62} />
          </mesh>
        </group>

        {/* Round Teak Vintage Wall Clock with Live Ticking Hands (World X = +0.78 => localX = -0.78) */}
        <group position={[-0.78, 2.26, 0.085]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.185, 0.185, 0.04, 24]} />
            <meshStandardMaterial map={teakPbr?.map} roughness={0.48} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <circleGeometry args={[0.162, 24]} />
            <meshStandardMaterial color="#FAF7EE" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.035, 0.025]} rotation={[0, 0, -2.4]}>
            <boxGeometry args={[0.01, 0.085, 0.004]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          <mesh position={[0, 0.045, 0.027]} rotation={[0, 0, -0.7 - t * 0.05]}>
            <boxGeometry args={[0.007, 0.115, 0.004]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          <mesh position={[0, 0.045, 0.029]} rotation={[0, 0, -t * 0.5]}>
            <boxGeometry args={[0.0035, 0.125, 0.003]} />
            <meshStandardMaterial color="#DC2626" />
          </mesh>
        </group>

        {/* Laminated Folk Wall Sign "MAKAN KENYANG HATI TENANG" (World X = +0.78 => localX = -0.78) */}
        <group position={[-0.78, 1.66, 0.085]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.54, 0.02]} />
            <meshStandardMaterial map={oakPbr?.map} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[0.38, 0.50]} />
            <meshStandardMaterial map={posterAturanTex} roughness={0.6} />
          </mesh>
        </group>

        {/* Framed Poster "SAMBAL DADAK & GORENGAN" on South-West Side (World X = -1.18 => localX = +1.18) */}
        <group position={[1.18, 1.88, 0.085]}>
          <mesh castShadow>
            <boxGeometry args={[0.50, 0.66, 0.028]} />
            <meshStandardMaterial map={oakPbr?.map} roughness={0.54} />
          </mesh>
          <mesh position={[0, 0, 0.016]}>
            <planeGeometry args={[0.45, 0.61]} />
            <meshStandardMaterial map={posterSambalTex} roughness={0.62} />
          </mesh>
        </group>

        {/* Secondary Compact Side Dining Table + 2 Tucked Warteg Plastic Stools (World X = +1.48, Z = +3.32) */}
        <group position={[-1.48, 0, 0.52]}>
          <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.22, 0.78]} />
            <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
          </mesh>
          <mesh geometry={sideTableTopGeom} position={[0, 0.699, 0]} castShadow receiveShadow>
            <meshPhysicalMaterial
              map={teakPbr?.map}
              normalMap={teakPbr?.normalMap}
              normalScale={woodNormalScale}
              roughnessMap={teakPbr?.roughnessMap}
              roughness={1.0}
              clearcoat={0.22}
            />
          </mesh>
          {[-0.40, 0.40].map((lx, li) =>
            [-0.18, 0.18].map((lz, lzi) => (
              <mesh key={`stleg_${li}_${lzi}`} position={[lx, 0.34, lz]} castShadow receiveShadow>
                <boxGeometry args={[0.048, 0.68, 0.048]} />
                <meshStandardMaterial map={walnutPbr?.map} roughness={0.64} />
              </mesh>
            )),
          )}
          {/* Mini Table Clutter: Tissue Box & Soy Sauce Bottle */}
          <mesh geometry={tissueBoxGeom} position={[0.18, 0.754, -0.04]} rotation={[0, -0.2, 0]} castShadow>
            <meshPhysicalMaterial color="#16A34A" roughness={0.48} clearcoat={0.2} />
          </mesh>
          <mesh position={[-0.24, 0.79, -0.05]} castShadow>
            <cylinderGeometry args={[0.024, 0.028, 0.15, 10]} />
            <meshPhysicalMaterial color="#1F1612" roughness={0.22} clearcoat={0.75} />
          </mesh>
          {/* 2 Classic Indonesian Warteg Plastic Stools (Kursi Bakso Merah & Hijau) */}
          {[
            [-0.24, 0.16, '#DC2626'],
            [0.26, 0.22, '#15803D'],
          ].map(([sx, sz, scol], si) => (
            <group key={`stool_${si}`} position={[sx as number, 0, sz as number]}>
              <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.28, 0.035, 0.28]} />
                <meshPhysicalMaterial color={scol as string} roughness={0.42} clearcoat={0.28} />
              </mesh>
              {[
                [-0.10, -0.10],
                [0.10, -0.10],
                [-0.10, 0.10],
                [0.10, 0.10],
              ].map(([fx, fz], fi) => (
                <mesh key={`sf_${fi}`} position={[fx, 0.22, fz]} castShadow>
                  <boxGeometry args={[0.03, 0.44, 0.03]} />
                  <meshStandardMaterial color={scol as string} roughness={0.48} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      </group>

      {/* ===================================================================== */}
      {/* 5. WEST WALL (X = -3.25) — STREET DOORWAY + KREPYAK WINDOW + EXTERIOR */}
      {/* ===================================================================== */}
      <group position={[-3.25, 0, 0.9]} rotation={[0, Math.PI / 2, 0]}>
        {/* Note: rotated +Math.PI/2 => localX = 0.9 - worldZ, localZ points into room (+X)! */}
        {/* Doorway opening: worldZ in [+0.80, +2.36] => localX in [-1.46, +0.10] */}
        {/* Krepyak Window opening: worldZ in [-0.72, +0.54] => localX in [+0.36, +1.62], Y in [1.12, 2.34] */}

        {/* Back-most Solid Pillar (localX: +1.62..+3.00 => worldZ: -2.10..-0.72) */}
        <mesh position={[2.31, 2.24, 0]} receiveShadow>
          <boxGeometry args={[1.38, 1.82, 0.14]} />
          <meshStandardMaterial
            map={wallPlasterPbr?.map}
            normalMap={wallPlasterPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallPlasterPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
        <mesh position={[2.31, 0.67, 0.015]} receiveShadow>
          <boxGeometry args={[1.38, 1.34, 0.15]} />
          <meshPhysicalMaterial
            map={wallTileSidePbr?.map}
            normalMap={wallTileSidePbr?.normalMap}
            normalScale={tileNormalScale}
            roughnessMap={wallTileSidePbr?.roughnessMap}
            roughness={1.0}
            clearcoat={0.46}
          />
        </mesh>

        {/* Below Krepyak Window Sill (localX: +0.36..+1.62, Y: 0..1.12) */}
        <mesh position={[0.99, 0.56, 0.015]} castShadow receiveShadow>
          <boxGeometry args={[1.28, 1.12, 0.15]} />
          <meshPhysicalMaterial
            map={wallTileSidePbr?.map}
            normalMap={wallTileSidePbr?.normalMap}
            normalScale={tileNormalScale}
            roughnessMap={wallTileSidePbr?.roughnessMap}
            roughness={1.0}
            clearcoat={0.46}
          />
        </mesh>
        {/* Above Krepyak Window Header (localX: +0.36..+1.62, Y: 2.34..3.15) */}
        <mesh position={[0.99, 2.745, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.28, 0.81, 0.14]} />
          <meshStandardMaterial
            map={wallPlasterPbr?.map}
            normalMap={wallPlasterPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallPlasterPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>

        {/* Pillar Between Window & Doorway (localX: +0.10..+0.36) */}
        <mesh position={[0.23, 2.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.28, 1.82, 0.14]} />
          <meshStandardMaterial
            map={wallPlasterPbr?.map}
            normalMap={wallPlasterPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallPlasterPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
        <mesh position={[0.23, 0.67, 0.015]} castShadow receiveShadow>
          <boxGeometry args={[0.28, 1.34, 0.15]} />
          <meshPhysicalMaterial
            map={wallTileSidePbr?.map}
            normalMap={wallTileSidePbr?.normalMap}
            normalScale={tileNormalScale}
            roughnessMap={wallTileSidePbr?.roughnessMap}
            roughness={1.0}
            clearcoat={0.46}
          />
        </mesh>

        {/* Front Solid Segment (localX: -3.00..-1.46 => worldZ: +2.36..+3.90) */}
        <mesh position={[-2.23, 2.24, 0]} receiveShadow>
          <boxGeometry args={[1.54, 1.82, 0.14]} />
          <meshStandardMaterial
            map={wallPlasterPbr?.map}
            normalMap={wallPlasterPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallPlasterPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
        <mesh position={[-2.23, 0.67, 0.015]} receiveShadow>
          <boxGeometry args={[1.54, 1.34, 0.15]} />
          <meshPhysicalMaterial
            map={wallTileSidePbr?.map}
            normalMap={wallTileSidePbr?.normalMap}
            normalScale={tileNormalScale}
            roughnessMap={wallTileSidePbr?.roughnessMap}
            roughness={1.0}
            clearcoat={0.46}
          />
        </mesh>
        {/* Header Above Street Doorway (localX: -1.46..+0.10, Y: 2.22..3.15) */}
        <mesh position={[-0.68, 2.685, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.58, 0.93, 0.14]} />
          <meshStandardMaterial
            map={wallPlasterPbr?.map}
            normalMap={wallPlasterPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallPlasterPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>

        {/* RECESSED WARTEG KREPYAK WINDOW + SHORT ICONIC WARTEG CURTAIN (localX = +0.99, Y = 1.73) */}
        <group position={[0.99, 1.73, 0]}>
          {/* Teak Window Frame & Protruding Sill */}
          <mesh position={[0, 0.61, 0]} castShadow>
            <boxGeometry args={[1.30, 0.058, 0.22]} />
            <meshStandardMaterial map={teakPbr?.map} normalMap={teakPbr?.normalMap} roughnessMap={teakPbr?.roughnessMap} roughness={1.0} />
          </mesh>
          <mesh position={[0, -0.61, 0.04]} castShadow receiveShadow>
            <boxGeometry args={[1.34, 0.055, 0.28]} />
            <meshStandardMaterial map={teakPbr?.map} normalMap={teakPbr?.normalMap} roughnessMap={teakPbr?.roughnessMap} roughness={1.0} />
          </mesh>
          {[-0.63, 0, 0.63].map((mx, i) => (
            <mesh key={`wm_${i}`} position={[mx, 0, 0]} castShadow>
              <boxGeometry args={[i === 1 ? 0.045 : 0.06, 1.24, 0.20]} />
              <meshStandardMaterial map={teakPbr?.map} normalMap={teakPbr?.normalMap} roughnessMap={teakPbr?.roughnessMap} roughness={1.0} />
            </mesh>
          ))}
          {/* Upper Wooden Krepyak Louver Slats (Slices Dramatic Golden Sunlight Stripes!) */}
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh
              key={`krep_${i}`}
              position={[0, 0.51 - i * 0.068, 0.03]}
              rotation={[-0.48, 0, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[1.22, 0.008, 0.056]} />
              <meshStandardMaterial color="#B98249" roughness={0.56} />
            </mesh>
          ))}
          {/* Reflective Window Glass */}
          <mesh position={[0, 0, -0.02]}>
            <planeGeometry args={[1.20, 1.16]} />
            <meshPhysicalMaterial
              color="#FFF2D6"
              transparent
              opacity={0.12}
              roughness={0.05}
              reflectivity={0.92}
              depthWrite={false}
            />
          </mesh>
          {/* Iconic Short Waist-High Warteg Privacy Curtain (Gorden Pendek Khas Warteg!) */}
          <mesh position={[0, -0.10, 0.13]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.008, 0.008, 1.32, 8]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.32} metalness={0.78} />
          </mesh>
          <group position={[0, -0.35, 0.13]} rotation={[curtainBreeze, 0, 0]}>
            {[-0.50, -0.36, -0.22, -0.08, 0.06, 0.20, 0.34, 0.48].map((fx, fi) => (
              <mesh key={`wcurt_${fi}`} position={[fx, 0, Math.sin(fi * 1.5) * 0.016]} castShadow receiveShadow>
                <cylinderGeometry args={[0.044, 0.052, 0.50, 10]} />
                <meshPhysicalMaterial
                  map={curtainLinenPbr?.map}
                  normalMap={curtainLinenPbr?.normalMap}
                  color="#FFF4DF"
                  emissive="#FFBA62"
                  emissiveIntensity={isTension ? 0.04 : 0.15}
                  roughness={0.92}
                  sheen={0.42}
                />
              </mesh>
            ))}
          </group>
        </group>

        {/* UPGRADED WOODEN STREET DOORWAY FRAME + OPEN FOLDING TOSCA WOODEN DOORS */}
        <group position={[-0.68, 1.11, 0]}>
          {/* Dark Walnut Door Jambs & Header */}
          <mesh position={[-0.78, 0, 0.01]} castShadow>
            <boxGeometry args={[0.075, 2.24, 0.18]} />
            <meshStandardMaterial map={walnutPbr?.map} normalMap={walnutPbr?.normalMap} roughnessMap={walnutPbr?.roughnessMap} roughness={1.0} />
          </mesh>
          <mesh position={[0.78, 0, 0.01]} castShadow>
            <boxGeometry args={[0.075, 2.24, 0.18]} />
            <meshStandardMaterial map={walnutPbr?.map} normalMap={walnutPbr?.normalMap} roughnessMap={walnutPbr?.roughnessMap} roughness={1.0} />
          </mesh>
          <mesh position={[0, 1.12, 0.01]} castShadow>
            <boxGeometry args={[1.64, 0.075, 0.18]} />
            <meshStandardMaterial map={walnutPbr?.map} normalMap={walnutPbr?.normalMap} roughnessMap={walnutPbr?.roughnessMap} roughness={1.0} />
          </mesh>

          {/* Left Open Folding Tosca Warteg Door Leaf (Swung neatly outward into sunlit porch!) */}
          <group position={[-0.74, 0, -0.34]} rotation={[0, 0.42, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.052, 2.16, 0.68]} />
              <meshPhysicalMaterial color="#1F8275" roughness={0.48} clearcoat={0.28} />
            </mesh>
            {/* Upper Frosted Glass Window Pane on Door */}
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[0.06, 0.72, 0.46]} />
              <meshPhysicalMaterial color="#E6F4F1" transparent opacity={0.42} roughness={0.18} />
            </mesh>
            {/* Brass Door Handle */}
            <mesh position={[0.042, -0.08, -0.22]}>
              <cylinderGeometry args={[0.01, 0.01, 0.16, 8]} />
              <meshStandardMaterial color="#D4A44C" roughness={0.26} metalness={0.85} />
            </mesh>
          </group>

          {/* Right Open Folding Door Leaf */}
          <group position={[0.74, 0, -0.32]} rotation={[0, -0.38, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.052, 2.16, 0.68]} />
              <meshPhysicalMaterial color="#1F8275" roughness={0.48} clearcoat={0.28} />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[0.06, 0.72, 0.46]} />
              <meshPhysicalMaterial color="#E6F4F1" transparent opacity={0.42} roughness={0.18} />
            </mesh>
          </group>

          {/* Classic Woven Doormat at Entrance Threshold */}
          <mesh position={[0, -1.102, 0.22]} receiveShadow>
            <boxGeometry args={[0.92, 0.016, 0.46]} />
            <meshStandardMaterial color="#8B5E3C" roughness={0.95} />
          </mesh>
        </group>
      </group>

      {/* EXTERIOR JAKARTA SUNLIT STREET DIORAMA OUTSIDE WEST WALL (X < -3.4m, Ground-Level!) */}
      <group>
        {/* Warm Tropical Sunny Sky Backdrop */}
        <mesh position={[-6.4, 2.2, 0.9]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[9.2, 6.2]} />
          <meshBasicMaterial map={streetSkyTex} />
        </mesh>
        {/* Sunlit Exterior Sidewalk & Street Asphalt (Grounded at Y = -0.02) */}
        <mesh position={[-4.85, -0.02, 0.9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[3.4, 8.2]} />
          <meshStandardMaterial color="#CFC2AC" roughness={0.9} />
        </mesh>
        {/* Sidewalk Curb Strip */}
        <mesh position={[-4.08, 0.03, 0.9]}>
          <boxGeometry args={[0.14, 0.08, 8.0]} />
          <meshStandardMaterial color="#B5A894" roughness={0.88} />
        </mesh>
        {/* Grounded Neighboring Shophouse / Ruko Facade Across the Street (X = -5.85, Y = 0..2.75) */}
        <group position={[-5.85, 0, 0.85]}>
          <mesh position={[0, 1.38, 0]}>
            <boxGeometry args={[0.6, 2.76, 7.2]} />
            <meshStandardMaterial color="#EBDCC4" roughness={0.86} />
          </mesh>
          {/* Warm Terracotta Shophouse Lower Dado Band */}
          <mesh position={[0.31, 0.52, 0]}>
            <boxGeometry args={[0.04, 1.04, 7.2]} />
            <meshStandardMaterial color="#D5C1A5" roughness={0.88} />
          </mesh>
          {/* Classic Striped Shophouse Awning Above Neighboring Door */}
          <mesh position={[0.58, 2.15, 0.6]} rotation={[0, 0, -0.34]}>
            <boxGeometry args={[0.85, 0.06, 4.4]} />
            <meshStandardMaterial color="#1F7A6E" roughness={0.72} />
          </mesh>
          {/* Proper Second-Floor Terracotta Genteng Roof Overhead (Y = 2.85, Never Floating!) */}
          <group position={[0.45, 2.88, 0]} rotation={[0, 0, -0.35]}>
            <mesh>
              <boxGeometry args={[1.45, 0.09, 7.2]} />
              <meshStandardMaterial color="#A64B2E" roughness={0.85} />
            </mesh>
            {Array.from({ length: 18 }, (_, rIdx) => (
              <mesh key={`wgenteng_${rIdx}`} position={[0, 0.06, -3.1 + rIdx * 0.36]}>
                <cylinderGeometry args={[0.048, 0.048, 1.42, 8]} />
                <meshStandardMaterial
                  color={rIdx % 2 === 0 ? '#BA5636' : '#9E4528'}
                  roughness={0.88}
                />
              </mesh>
            ))}
          </group>
        </group>
        {/* Overhead Neighborhood Power Line */}
        <mesh geometry={extWireGeo}>
          <meshStandardMaterial color="#18181B" roughness={0.7} />
        </mesh>
        {/* Grounded Tropical Street Tree Outside Entrance (Trunk firmly planted at Y = 0!) */}
        <group position={[-4.55, 0, 2.45]} rotation={[0, 0, treeSway]}>
          <mesh position={[0, 1.15, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 2.3, 10]} />
            <meshStandardMaterial color="#5A402E" roughness={0.92} />
          </mesh>
          {[
            [0, 2.48, 0, 0.62],
            [-0.26, 2.26, -0.38, 0.48],
            [0.2, 2.66, -0.32, 0.42],
            [-0.16, 2.34, 0.4, 0.5],
          ].map(([x, y, z, rad], idx) => (
            <mesh key={`wfol_${idx}`} position={[x, y, z]}>
              <dodecahedronGeometry args={[rad, 1]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#3E7A48' : '#58944C'}
                emissive="#E59A38"
                emissiveIntensity={0.12}
                roughness={0.82}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* VOLUMETRIC GOLDEN SUNBEAM SHAFTS + FINE ADDITIVE MOTES (Strictly in West Sunbeam!) */}
      {!isTension && (
        <group>
          {[-0.12, 1.15, 1.78].map((beamZ, idx) => (
            <mesh
              key={`wsunbeam_${idx}`}
              position={[-1.92, 1.38, beamZ]}
              rotation={[0.04, 0.12, 0.92]}
            >
              <planeGeometry args={[0.72, 3.25]} />
              <meshBasicMaterial
                map={sunbeamTex}
                transparent
                opacity={0.11 - idx * 0.015}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
          {WARTEG_MOTES.map((m, idx) => (
            <mesh
              key={`wmote_${idx}`}
              position={[
                m.pos[0] + Math.sin(t * m.speed + m.phase) * 0.05,
                m.pos[1] + Math.cos(t * m.speed * 0.7 + m.phase) * 0.05,
                m.pos[2] + Math.sin(t * m.speed * 0.5 + m.phase * 1.3) * 0.05,
              ]}
            >
              <sphereGeometry args={[m.size, 6, 6]} />
              <meshBasicMaterial
                color="#FFEAB8"
                transparent
                opacity={0.22 + Math.sin(t * 2.1 + m.phase) * 0.1}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* ===================================================================== */}
      {/* 6. ZONE: IBU WARTEG PREP & DRINK STATIONS (Left + Right Back Counters)*/}
      {/* ===================================================================== */}
      {/* Left Prep Table: Dandang Nasi + Ayam Jago Plate Stack + Kertas Bungkus */}
      <group position={[-1.08, 0, -1.52]}>
        <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.05, 0.82]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        {/* Teak Tabletop + Walnut Base Frame */}
        <mesh position={[0, 0.70, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.82, 0.044, 0.58]} />
          <meshPhysicalMaterial
            map={teakPbr?.map}
            normalMap={teakPbr?.normalMap}
            normalScale={woodNormalScale}
            roughnessMap={teakPbr?.roughnessMap}
            roughness={1.0}
            clearcoat={0.2}
          />
        </mesh>
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.74, 0.68, 0.52]} />
          <meshStandardMaterial
            map={walnutPbr?.map}
            normalMap={walnutPbr?.normalMap}
            roughnessMap={walnutPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
        {/* Stack of Vintage White Ceramic Warteg Plates with Green Rim */}
        {[0, 0.022, 0.044, 0.066, 0.088].map((py, pi) => (
          <group key={pi} position={[0.18, 0.735 + py, 0.04]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.13, 0.095, 0.018, 18]} />
              <meshPhysicalMaterial
                color="#FAF8F2"
                roughness={0.18}
                clearcoat={0.68}
                clearcoatRoughness={0.12}
              />
            </mesh>
            <mesh position={[0, 0.009, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.126, 0.0028, 6, 18]} />
              <meshStandardMaterial color="#15803D" roughness={0.3} />
            </mesh>
          </group>
        ))}
        {/* Stack of Brown Kertas Nasi Bungkus */}
        <mesh position={[0.20, 0.745, -0.17]} rotation={[0, 0.14, 0]} castShadow>
          <boxGeometry args={[0.22, 0.042, 0.18]} />
          <meshStandardMaterial color="#B58352" roughness={0.88} />
        </mesh>
        {/* Brushed Stainless Dandang Nasi + Handles + Lid + Rising Steam Wisps */}
        <group position={[-0.14, 0.722, -0.02]}>
          <mesh position={[0, 0.135, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.162, 0.15, 0.27, 20]} />
            <meshPhysicalMaterial
              color="#EEF3F8"
              map={steelPbr?.map}
              normalMap={steelPbr?.normalMap}
              normalScale={steelNormalScale}
              roughnessMap={steelPbr?.roughnessMap}
              roughness={0.84}
              metalness={0.66}
              envMapIntensity={1.45}
            />
          </mesh>
          {/* Side Loop Handles */}
          {[-0.17, 0.17].map((hx, hi) => (
            <mesh key={`dh_${hi}`} position={[hx, 0.20, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.032, 0.006, 6, 12, Math.PI]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.24} metalness={0.72} />
            </mesh>
          ))}
          {/* Slightly Ajar Stainless Lid */}
          <group position={[-0.02, 0.278, -0.01]} rotation={[0.06, 0, 0.05]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.168, 0.168, 0.024, 20]} />
              <meshPhysicalMaterial
                color="#EEF3F8"
                map={steelPbr?.map}
                roughnessMap={steelPbr?.roughnessMap}
                roughness={0.84}
                metalness={0.66}
                envMapIntensity={1.45}
              />
            </mesh>
            <mesh position={[0, 0.024, 0]}>
              <sphereGeometry args={[0.02, 10, 10]} />
              <meshStandardMaterial color="#1E293B" roughness={0.48} />
            </mesh>
          </group>
          {/* Gentle Animated Warm Steam Wisps */}
          {[0, 1, 2].map((si) => {
            const cycle = (t * 0.55 + si * 0.33) % 1;
            return (
              <mesh
                key={`steam_${si}`}
                position={[
                  0.04 + Math.sin(t * 1.4 + si * 2.1) * 0.035,
                  0.30 + cycle * 0.26,
                  0.03 + Math.cos(t * 1.1 + si) * 0.025,
                ]}
              >
                <sphereGeometry args={[0.024 + cycle * 0.026, 8, 8]} />
                <meshBasicMaterial
                  color="#FFFDF8"
                  transparent
                  opacity={(1 - cycle) * 0.22}
                  depthWrite={false}
                />
              </mesh>
            );
          })}
          {/* Stainless Centong Nasi */}
          <mesh position={[0.16, 0.22, 0.14]} rotation={[0.45, 0.2, 0.35]} castShadow>
            <cylinderGeometry args={[0.008, 0.008, 0.28, 8]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.22} metalness={0.9} />
          </mesh>
        </group>
      </group>

      {/* Right Back Drink-Prep Counter (Thermos, Sugar Jar, Tea Tin, Glasses — fills Ibu BG!) */}
      <group position={[1.52, 0, -1.62]}>
        <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.0, 0.72]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.70, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.82, 0.044, 0.48]} />
          <meshPhysicalMaterial
            map={teakPbr?.map}
            normalMap={teakPbr?.normalMap}
            roughnessMap={teakPbr?.roughnessMap}
            roughness={1.0}
            clearcoat={0.2}
          />
        </mesh>
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.74, 0.68, 0.42]} />
          <meshStandardMaterial map={walnutPbr?.map} roughness={0.64} />
        </mesh>
        {/* Classic Indonesian Hot-Water Thermos (Termos Air Panas) */}
        <group position={[-0.22, 0.722, -0.02]}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.072, 0.076, 0.32, 16]} />
            <meshPhysicalMaterial color="#16A34A" roughness={0.28} clearcoat={0.55} />
          </mesh>
          <mesh position={[0, 0.335, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.072, 0.045, 16]} />
            <meshStandardMaterial color="#FAF8F2" roughness={0.36} />
          </mesh>
        </group>
        {/* Clear Sugar Jar + Tea Tin */}
        <mesh position={[0.04, 0.80, -0.04]} castShadow>
          <cylinderGeometry args={[0.056, 0.056, 0.15, 14]} />
          <meshPhysicalMaterial color="#FAF8F4" transparent opacity={0.85} roughness={0.18} clearcoat={0.7} />
        </mesh>
        <mesh position={[0.04, 0.885, -0.04]}>
          <cylinderGeometry args={[0.059, 0.059, 0.02, 14]} />
          <meshStandardMaterial color="#DC2626" roughness={0.42} />
        </mesh>
        {/* Stack of Clear Warteg Tea Glasses */}
        {[0.24, 0.33].map((gx, gi) => (
          <mesh key={`dglass_${gi}`} position={[gx, 0.78, 0.06]} castShadow>
            <cylinderGeometry args={[0.036, 0.028, 0.115, 14]} />
            <meshPhysicalMaterial
              color="#E0F2FE"
              transparent
              opacity={0.42}
              roughness={0.08}
              clearcoat={0.95}
            />
          </mesh>
        ))}
      </group>

      {/* Back-Right Corner Trash Bin + Palm-Fiber Broom (Sapu Ijuk) */}
      <group position={[2.86, 0, -1.70]}>
        <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.13, 0.42, 16]} />
          <meshPhysicalMaterial color="#15803D" roughness={0.45} clearcoat={0.2} />
        </mesh>
        <mesh position={[0, 0.43, 0]}>
          <cylinderGeometry args={[0.165, 0.165, 0.035, 16]} />
          <meshStandardMaterial color="#166534" roughness={0.48} />
        </mesh>
        {/* Sapu Ijuk leaning neatly in corner */}
        <group position={[-0.24, 0.56, -0.04]} rotation={[0.12, 0.2, -0.14]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.012, 0.012, 1.10, 8]} />
            <meshStandardMaterial map={oakPbr?.map} roughness={0.62} />
          </mesh>
          <mesh position={[0, -0.52, 0]} castShadow>
            <boxGeometry args={[0.24, 0.18, 0.042]} />
            <meshStandardMaterial color="#27272A" roughness={0.95} />
          </mesh>
        </group>
      </group>

      {/* ===================================================================== */}
      {/* 7. ZONE: HERO 2-TIER GLASS ETALASE (Brushed Steel PBR + 13 Lauk Trays)*/}
      {/* ===================================================================== */}
      <group position={[0, 0, -0.78]}>
        {/* Contact Shadow */}
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.86, 0.90]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>

        {/* Lower Wooden Counter Base (Teak PBR + Inset Glazed Tosca Tile Front + Kickplate) */}
        <mesh geometry={counterBaseGeom} position={[0, 0.33, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={teakPbr?.map}
            normalMap={teakPbr?.normalMap}
            normalScale={woodNormalScale}
            roughnessMap={teakPbr?.roughnessMap}
            roughness={1.0}
            clearcoat={0.22}
            clearcoatRoughness={0.34}
          />
        </mesh>
        {/* Recessed Dark Walnut Floor Kickplate */}
        <mesh position={[0, 0.04, 0.275]}>
          <boxGeometry args={[2.46, 0.08, 0.02]} />
          <meshStandardMaterial map={walnutPbr?.map} roughness={0.72} />
        </mesh>
        {/* Inset Glazed Tosca Tile Front Panel Framed in Walnut */}
        <mesh position={[0, 0.36, 0.283]}>
          <boxGeometry args={[2.38, 0.48, 0.014]} />
          <meshStandardMaterial map={walnutPbr?.map} roughness={0.56} />
        </mesh>
        <mesh position={[0, 0.36, 0.292]}>
          <planeGeometry args={[2.30, 0.41]} />
          <meshPhysicalMaterial
            map={wallTilePanelPbr?.map}
            normalMap={wallTilePanelPbr?.normalMap}
            normalScale={tileNormalScale}
            roughnessMap={wallTilePanelPbr?.roughnessMap}
            roughness={1.0}
            clearcoat={0.48}
            clearcoatRoughness={0.16}
          />
        </mesh>

        {/* 2-Tier Brushed Stainless Steel Etalase Cabinet (y = 0.66..1.125) */}
        <mesh position={[0, 0.67, 0]} receiveShadow castShadow>
          <boxGeometry args={[2.46, 0.024, 0.52]} />
          <meshPhysicalMaterial
            color="#EEF3F8"
            map={steelPbr?.map}
            normalMap={steelPbr?.normalMap}
            normalScale={steelNormalScale}
            roughnessMap={steelPbr?.roughnessMap}
            roughness={0.86}
            metalness={0.62}
            envMapIntensity={1.45}
          />
        </mesh>
        <mesh position={[0, 0.89, 0]} receiveShadow castShadow>
          <boxGeometry args={[2.44, 0.02, 0.48]} />
          <meshPhysicalMaterial
            color="#E8EFF6"
            map={steelPbr?.map}
            normalMap={steelPbr?.normalMap}
            normalScale={steelNormalScale}
            roughnessMap={steelPbr?.roughnessMap}
            roughness={0.88}
            metalness={0.6}
            envMapIntensity={1.42}
          />
        </mesh>
        {/* Top Etalase Rim (Top Y = 1.125m) */}
        <mesh position={[0, 1.115, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.48, 0.024, 0.52]} />
          <meshPhysicalMaterial
            color="#EEF3F8"
            map={steelPbr?.map}
            normalMap={steelPbr?.normalMap}
            normalScale={steelNormalScale}
            roughnessMap={steelPbr?.roughnessMap}
            roughness={0.84}
            metalness={0.64}
            envMapIntensity={1.5}
          />
        </mesh>

        {/* Aluminum Corner Pillars (leaving center clear of Ibu Warteg's torso/face) */}
        {[-1.22, -0.44, 0.44, 1.22].map((px, idx) =>
          [-0.24, 0.24].map((pz, zIdx) => (
            <mesh key={`ep_${idx}_${zIdx}`} position={[px, 0.89, pz]} castShadow>
              <boxGeometry args={[0.028, 0.45, 0.028]} />
              <meshPhysicalMaterial
                color="#EEF3F8"
                map={steelPbr?.map}
                roughnessMap={steelPbr?.roughnessMap}
                roughness={0.82}
                metalness={0.66}
                envMapIntensity={1.5}
              />
            </mesh>
          )),
        )}

        {/* Warm Showcase Food-Warmer LED Tube Inside Etalase (Gentle Bloom!) */}
        <mesh position={[0, 1.095, 0.14]}>
          <boxGeometry args={[2.28, 0.018, 0.028]} />
          <meshStandardMaterial
            color="#FFF8DF"
            emissive="#FFDC8C"
            emissiveIntensity={isTension ? 1.45 : 2.45}
            toneMapped={false}
          />
        </mesh>

        {/* Tier-3 Procedural Lauk Clutter: 7 trays bottom tier + 6 trays top tier = 13 trays */}
        <group position={[0, 0.682, 0]}>
          <WartegEtalaseClutter tierWidth={2.36} count={7} tierIndex={0} steelPbr={steelPbr} />
        </group>
        <group position={[0, 0.902, 0]}>
          <WartegEtalaseClutter tierWidth={2.36} count={6} tierIndex={1} steelPbr={steelPbr} />
        </group>

        {/* Reflective Transparent Glass Front & Side Panels */}
        <mesh position={[0, 0.89, 0.256]}>
          <planeGeometry args={[2.42, 0.43]} />
          <meshPhysicalMaterial
            color="#E8F6FF"
            transparent
            opacity={0.16}
            roughness={0.04}
            metalness={0.06}
            ior={1.5}
            reflectivity={0.95}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
            envMapIntensity={1.65}
            depthWrite={false}
          />
        </mesh>
        {[-1.22, 1.22].map((gx, gi) => (
          <mesh key={`gside_${gi}`} position={[gx, 0.89, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.48, 0.43]} />
            <meshPhysicalMaterial
              color="#E8F6FF"
              transparent
              opacity={0.18}
              roughness={0.04}
              metalness={0.06}
              ior={1.5}
              reflectivity={0.95}
              clearcoat={1.0}
              clearcoatRoughness={0.04}
              envMapIntensity={1.65}
              depthWrite={false}
            />
          </mesh>
        ))}

        {/* Optional "CASH ONLY" Laminated Sticker on Front-Right Glass Corner with Tape Strips */}
        {showCashOnlySign && (
          <group position={[0.92, 0.96, 0.264]}>
            <mesh castShadow>
              <boxGeometry args={[0.24, 0.15, 0.006]} />
              <meshStandardMaterial color="#FFFDF8" roughness={0.42} />
            </mesh>
            <mesh position={[0, 0, 0.004]}>
              <planeGeometry args={[0.23, 0.14]} />
              <meshStandardMaterial map={cashOnlyTex} roughness={0.35} />
            </mesh>
            {/* Translucent Masking Tape Corners */}
            {[-0.095, 0.095].map((tx, ti) => (
              <mesh key={`tape_${ti}`} position={[tx, 0.07, 0.006]} rotation={[0, 0, ti === 0 ? 0.32 : -0.32]}>
                <planeGeometry args={[0.042, 0.016]} />
                <meshStandardMaterial color="#FEF3C7" transparent opacity={0.78} roughness={0.7} />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* ===================================================================== */}
      {/* 8. ZONE: LONG DINING TABLE & BENCH (512px Teak/Walnut PBR + Props)    */}
      {/* ===================================================================== */}
      {/* Long Dining Table (center z = 0.08, top y = 0.720, legs at outer ends x = ±1.14) */}
      <group position={[0, 0, 0.08]}>
        <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.82, 0.90]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        <mesh geometry={tableTopGeom} position={[0, 0.695, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={teakPbr?.map}
            normalMap={teakPbr?.normalMap}
            normalScale={woodNormalScale}
            roughnessMap={teakPbr?.roughnessMap}
            roughness={1.0}
            clearcoat={0.28}
            clearcoatRoughness={0.3}
          />
        </mesh>
        {/* Walnut Table Apron Frame (shallow 3.5cm so seated knees have huge clearance) */}
        <mesh position={[0, 0.655, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.32, 0.036, 0.48]} />
          <meshStandardMaterial
            map={walnutPbr?.map}
            normalMap={walnutPbr?.normalMap}
            roughnessMap={walnutPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
        {/* Sturdy Outer Table Legs at x = ±1.14 (zero interference with seated legs) */}
        {[-1.14, 1.14].map((tx, ti) =>
          [-0.22, 0.22].map((tz, tzi) => (
            <mesh key={`tl_${ti}_${tzi}`} position={[tx, 0.34, tz]} castShadow receiveShadow>
              <boxGeometry args={[0.068, 0.68, 0.068]} />
              <meshStandardMaterial
                map={walnutPbr?.map}
                normalMap={walnutPbr?.normalMap}
                roughnessMap={walnutPbr?.roughnessMap}
                roughness={1.0}
              />
            </mesh>
          )),
        )}
        {/* Outer End Cross-Braces (Keeps center legroom 100% unobstructed!) */}
        {[-1.14, 1.14].map((tx, ti) => (
          <mesh key={`tbrace_${ti}`} position={[tx, 0.16, 0]} castShadow>
            <boxGeometry args={[0.042, 0.042, 0.44]} />
            <meshStandardMaterial map={walnutPbr?.map} roughness={0.62} />
          </mesh>
        ))}
      </group>

      {/* Long Wooden Dining Bench (center z = 0.82, top y = 0.265) */}
      <group position={[0, 0, 0.82]}>
        <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.65, 0.60]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        <mesh geometry={benchTopGeom} position={[0, 0.24, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={teakPbr?.map}
            normalMap={teakPbr?.normalMap}
            normalScale={woodNormalScale}
            roughnessMap={teakPbr?.roughnessMap}
            roughness={1.0}
            clearcoat={0.22}
            clearcoatRoughness={0.36}
          />
        </mesh>
        {[-1.02, 0.05, 1.02].map((bx, bi) =>
          [-0.11, 0.11].map((bz, bzi) => (
            <mesh key={`bl_${bi}_${bzi}`} position={[bx, 0.11, bz]} castShadow receiveShadow>
              <boxGeometry args={[0.056, 0.22, 0.056]} />
              <meshStandardMaterial
                map={walnutPbr?.map}
                normalMap={walnutPbr?.normalMap}
                roughnessMap={walnutPbr?.roughnessMap}
                roughness={1.0}
              />
            </mesh>
          )),
        )}
        <mesh position={[0, 0.08, 0]} castShadow>
          <boxGeometry args={[2.06, 0.036, 0.042]} />
          <meshStandardMaterial map={walnutPbr?.map} roughness={0.62} />
        </mesh>
      </group>

      {/* TIER-2 UPGRADED CONTEXTUAL TABLE PROPS (Kecap, Sambal, Tusuk Gigi, Tisu, Sendok-Garpu, Teko) */}
      {/* Botol Kecap Manis (Tapered Shoulder + Labeled Wrap + Flip Cap) */}
      <group position={[-0.96, WARTEG_TABLE_TOP_Y, -0.08]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 0.072, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.033, 0.144, 14]} />
          <meshPhysicalMaterial color="#1A110E" roughness={0.18} clearcoat={0.85} clearcoatRoughness={0.1} />
        </mesh>
        <mesh position={[0, 0.158, 0]} castShadow>
          <cylinderGeometry args={[0.014, 0.03, 0.032, 14]} />
          <meshPhysicalMaterial color="#1A110E" roughness={0.18} clearcoat={0.85} />
        </mesh>
        <mesh position={[0, 0.074, 0]}>
          <cylinderGeometry args={[0.0315, 0.0325, 0.076, 16, 1, true]} />
          <meshStandardMaterial map={kecapLabelTex} roughness={0.46} />
        </mesh>
        <mesh position={[0, 0.184, 0]} castShadow>
          <cylinderGeometry args={[0.014, 0.016, 0.028, 12]} />
          <meshPhysicalMaterial color="#DC2626" roughness={0.34} clearcoat={0.45} />
        </mesh>
      </group>

      {/* Botol Saus Sambal (Tapered Squeeze Bottle + Labeled Wrap + Nozzle) */}
      <group position={[-0.86, WARTEG_TABLE_TOP_Y, -0.12]} rotation={[0, -0.25, 0]}>
        <mesh position={[0, 0.068, 0]} castShadow>
          <cylinderGeometry args={[0.027, 0.03, 0.136, 14]} />
          <meshPhysicalMaterial color="#C81E1E" roughness={0.22} clearcoat={0.72} clearcoatRoughness={0.14} />
        </mesh>
        <mesh position={[0, 0.148, 0]} castShadow>
          <cylinderGeometry args={[0.015, 0.027, 0.026, 14]} />
          <meshPhysicalMaterial color="#C81E1E" roughness={0.22} clearcoat={0.72} />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.0285, 0.0295, 0.068, 16, 1, true]} />
          <meshStandardMaterial map={sambalLabelTex} roughness={0.46} />
        </mesh>
        <mesh position={[0, 0.178, 0]} castShadow>
          <coneGeometry args={[0.014, 0.04, 12]} />
          <meshPhysicalMaterial color="#F8FAFC" roughness={0.35} clearcoat={0.35} />
        </mesh>
      </group>

      {/* Wadah Tusuk Gigi Kecil (Micro-Detail Khas Warteg!) */}
      <group position={[-0.76, WARTEG_TABLE_TOP_Y, -0.14]}>
        <mesh position={[0, 0.032, 0]} castShadow>
          <cylinderGeometry args={[0.021, 0.019, 0.064, 12]} />
          <meshPhysicalMaterial color="#FAF8F2" transparent opacity={0.58} roughness={0.14} clearcoat={0.8} />
        </mesh>
        <mesh position={[0, 0.066, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.012, 12]} />
          <meshStandardMaterial color="#16A34A" roughness={0.42} />
        </mesh>
        {[-0.005, 0.004].map((tx, ti) => (
          <mesh key={`tp_${ti}`} position={[tx, 0.042, 0]} rotation={[0, 0, ti === 0 ? 0.12 : -0.1]}>
            <cylinderGeometry args={[0.002, 0.002, 0.056, 6]} />
            <meshStandardMaterial color="#E6C38E" roughness={0.75} />
          </mesh>
        ))}
      </group>

      {/* Tempat Tisu */}
      <group position={[-0.1, WARTEG_TABLE_TOP_Y, -0.12]} rotation={[0, 0.12, 0]}>
        <mesh geometry={tissueBoxGeom} position={[0, 0.034, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#2563EB"
            roughness={1.0}
            roughnessMap={plasticRoughMap}
            bumpMap={plasticBumpMap}
            bumpScale={0.004}
            clearcoat={0.18}
            clearcoatRoughness={0.38}
          />
        </mesh>
        <mesh position={[0, 0.069, 0]}>
          <boxGeometry args={[0.095, 0.004, 0.024]} />
          <meshStandardMaterial color="#1E3A8A" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.082, 0]} rotation={[0.14, 0.22, 0.28]} castShadow>
          <boxGeometry args={[0.078, 0.032, 0.042]} />
          <meshStandardMaterial color="#FAF8F4" roughness={0.94} />
        </mesh>
      </group>

      {/* Tempat Sendok & Garpu (With Sculpted Stainless Spoon Bowls!) */}
      <group position={[0.25, WARTEG_TABLE_TOP_Y, -0.12]}>
        <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.044, 0.036, 0.12, 16]} />
          <meshPhysicalMaterial
            color="#E11D48"
            roughness={1.0}
            roughnessMap={plasticRoughMap}
            bumpMap={plasticBumpMap}
            bumpScale={0.004}
            clearcoat={0.2}
            clearcoatRoughness={0.34}
          />
        </mesh>
        {[-0.015, 0, 0.015].map((sx, si) => (
          <group
            key={si}
            position={[sx, 0.135, (si - 1) * 0.009]}
            rotation={[0.14 * (si - 1), 0.2 * si, 0.09 * (si - 1)]}
          >
            <mesh castShadow>
              <boxGeometry args={[0.009, 0.095, 0.0035]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.18} metalness={0.92} />
            </mesh>
            <mesh position={[0, 0.052, 0]} scale={[1.0, 1.5, 0.35]}>
              <sphereGeometry args={[0.013, 10, 8]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.16} metalness={0.94} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Teko Teh Plastik Besar (Translucent Body + Inner Tea Liquid + Spout + Curved Handle) */}
      <group position={[1.04, WARTEG_TABLE_TOP_Y, -0.14]} rotation={[0, -0.32, 0]}>
        {/* Inner Amber Tea Liquid */}
        <mesh position={[0, 0.088, 0]}>
          <cylinderGeometry args={[0.061, 0.053, 0.165, 16]} />
          <meshPhysicalMaterial color="#8A3B0E" roughness={0.14} clearcoat={0.8} />
        </mesh>
        {/* Outer Translucent Pitcher Wall */}
        <mesh position={[0, 0.11, 0]} castShadow>
          <cylinderGeometry args={[0.069, 0.059, 0.22, 18]} />
          <meshPhysicalMaterial
            color="#D9A066"
            transparent
            opacity={0.42}
            roughness={0.14}
            clearcoat={0.85}
            clearcoatRoughness={0.1}
          />
        </mesh>
        {/* Pouring Spout */}
        <mesh position={[-0.068, 0.185, 0]} rotation={[0, 0, 0.55]}>
          <coneGeometry args={[0.022, 0.048, 8]} />
          <meshPhysicalMaterial color="#16A34A" roughness={0.36} clearcoat={0.3} />
        </mesh>
        {/* Lid + Knob */}
        <mesh position={[0, 0.228, 0]} castShadow>
          <cylinderGeometry args={[0.073, 0.073, 0.024, 18]} />
          <meshPhysicalMaterial color="#16A34A" roughness={0.36} clearcoat={0.28} />
        </mesh>
        <mesh position={[0, 0.248, 0]}>
          <sphereGeometry args={[0.016, 10, 10]} />
          <meshStandardMaterial color="#15803D" roughness={0.4} />
        </mesh>
        {/* Curved D-Handle */}
        <mesh position={[0.072, 0.125, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <torusGeometry args={[0.064, 0.011, 8, 16, Math.PI]} />
          <meshPhysicalMaterial color="#16A34A" roughness={0.36} clearcoat={0.28} />
        </mesh>
      </group>

      {/* ===================================================================== */}
      {/* 9. TIER-1 HERO PROPS ON DINING TABLE (Toggleable via stageState)      */}
      {/* ===================================================================== */}
      {activeSurfaceProps.map((sp, idx) => {
        const slotCfg = WARTEG_SURFACE_SLOTS[sp.slot] ?? WARTEG_SURFACE_SLOTS.table_hero_plate!;
        return (
          <SurfaceProp
            key={`${sp.slot}_${sp.prop}_${idx}`}
            prop={sp.prop}
            slotPosition={slotCfg.pos}
            rotationY={sp.rotationY ?? slotCfg.rotY}
            propScale={sp.scale ?? 1}
            offset={sp.offset}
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
