import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { interpolate } from 'remotion';
import type {
  ActorSlotId,
  CameraPresetId,
  StageState,
  SurfacePropSpec,
  SurfaceSlotId,
} from '../../schema/timeline.schema';
import type { CameraPresetConfig, SlotTransform } from './KasirMinimarket';
import { useRoundedBox } from '../geometry';
import {
  getBarbershopFloorPbr,
  getBarbershopSubwayTilePbr,
  getKosanWallPlasterPbr,
  getKosanWoodPbr,
} from '../pbrTextures';
import { SurfaceProp } from '../Props';

// ============================================================================
// SEMANTIC ACTOR SLOTS FOR NEXT-GEN BARBERSHOP (Bright Pop Lokal, 360° Studio)
// Room Interior: X in [-3.15, +3.15], Z in [-2.85, +3.55], Y in [0, 3.45]
// Hero Chair faces +Z toward Front Mirror Console (+Z) so front cameras get
// 3.8m runway & see sunlit storefront + barber pole + catalog + waiting bench!
// ============================================================================
export const BARBERSHOP_SLOTS: Partial<Record<ActorSlotId, SlotTransform>> = {
  // Primary Hero sitting in Hydraulic Barber Chair #1 (seat top Y = 0.31m)
  kursi_barber: {
    position: [-0.18, 0, -0.42],
    rotationY: -0.1,
  },
  // Mas Tukang Cukur standing behind-right of Chair #1 (0.99m clear of Raka)
  samping_kursi_barber: {
    position: [0.66, 0, -0.96],
    rotationY: -0.24,
  },
  // Waiting Customer #1 sitting on back-right corner of waiting bench
  sofa_tunggu_barber: {
    position: [1.88, 0, -2.02],
    rotationY: -0.45,
  },
  // Waiting Customer #2 sitting on east waiting bench facing chair
  sofa_tunggu_barber_2: {
    position: [2.36, 0, -0.96],
    rotationY: -1.35,
  },
  // Customer entering through sunlit West storefront glass door
  pintu_barber: {
    position: [-2.05, 0, 1.15],
    rotationY: 1.25,
  },
  // Cross-world fallbacks
  depan_kasir: {
    position: [-0.18, 0, -0.42],
    rotationY: -0.1,
  },
  belakang_kasir: {
    position: [0.66, 0, -0.96],
    rotationY: -0.24,
  },
  antrean_1: {
    position: [1.88, 0, -2.02],
    rotationY: -0.45,
  },
  antrean_2: {
    position: [2.36, 0, -0.96],
    rotationY: -1.35,
  },
};

// ============================================================================
// ANTI-FLOATING SURFACE SLOTS (Side Trolley Y = 0.780m, Front Console Y = 0.800m)
// ============================================================================
export const BARBER_TROLLEY_TOP_Y = 0.78;
export const BARBER_CONSOLE_TOP_Y = 0.8;

export const BARBER_SURFACE_SLOTS: Partial<
  Record<SurfaceSlotId, { pos: [number, number, number]; rotY: number }>
> = {
  barber_trolley_left: { pos: [-1.34, BARBER_TROLLEY_TOP_Y, -0.42], rotY: 0.16 },
  barber_trolley_center: { pos: [-1.24, BARBER_TROLLEY_TOP_Y, -0.58], rotY: 0.08 },
  barber_trolley_right: { pos: [-1.14, BARBER_TROLLEY_TOP_Y, -0.74], rotY: -0.12 },
  barber_console_center: { pos: [-0.18, BARBER_CONSOLE_TOP_Y, 2.98], rotY: Math.PI },
  // Generic cross-world counter fallbacks mapped cleanly onto side trolley
  counter_left: { pos: [-1.34, BARBER_TROLLEY_TOP_Y, -0.42], rotY: 0.16 },
  counter_center: { pos: [-1.24, BARBER_TROLLEY_TOP_Y, -0.58], rotY: 0.08 },
  counter_right: { pos: [-1.14, BARBER_TROLLEY_TOP_Y, -0.74], rotY: -0.12 },
  counter_far_left: { pos: [-1.34, BARBER_TROLLEY_TOP_Y, -0.42], rotY: 0.16 },
  counter_far_right: { pos: [-1.14, BARBER_TROLLEY_TOP_Y, -0.74], rotY: -0.12 },
};

const DEFAULT_BARBER_SURFACE_PROPS: SurfacePropSpec[] = [
  { slot: 'barber_trolley_left', prop: 'spray_bottle' },
  { slot: 'barber_trolley_center', prop: 'hair_clipper' },
  { slot: 'barber_trolley_right', prop: 'barber_comb' },
  { slot: 'barber_console_center', prop: 'hand_mirror' },
];

// ============================================================================
// 18 CALIBRATED 9:16 CINEMATIC CAMERA PRESETS (Zero-Static, <=75% Head Cap)
// ============================================================================
export const BARBERSHOP_CAMERAS: Partial<Record<CameraPresetId, CameraPresetConfig>> = {
  // 1. Wide Establishing Diorama (Bright sunlit storefront + 2 chairs + sign + waiting bench, zero overlap!)
  barber_wide_establish: {
    position: [-0.85, 1.96, 3.04],
    lookAt: [0.34, 1.22, -0.88],
    dollyEndPosition: [-0.76, 1.93, 2.88],
    dollyEndLookAt: [0.34, 1.22, -0.88],
    fov: 55,
    fovEnd: 53,
    easing: 'outCubic',
  },
  // 2. Hero Medium 3/4 Mirror-POV (Raka in cape + trolley FG + Barber & bright shop BG)
  barber_mirror_ots: {
    position: [-1.18, 1.46, 2.34],
    lookAt: [-0.08, 1.16, -0.45],
    dollyEndPosition: [-1.08, 1.45, 2.18],
    dollyEndLookAt: [-0.08, 1.16, -0.45],
    fov: 40,
    fovEnd: 38,
    easing: 'outCubic',
  },
  // 3. Expressive Hero Close-Up (Dist ~2.78m, <=75% head cap, headroom >= 350px)
  barber_closeup_hero: {
    position: [-0.82, 1.32, 2.28],
    lookAt: [-0.18, 1.24, -0.42],
    dollyEndPosition: [-0.75, 1.31, 2.14],
    dollyEndLookAt: [-0.18, 1.24, -0.42],
    fov: 29.5,
    fovEnd: 28,
    easing: 'outCubic',
  },
  // 4. Counterpart Close-Up on Mas Tukang Cukur (Bright subway tile & shelf BG)
  barber_closeup_npc: {
    position: [0.02, 1.5, 1.78],
    lookAt: [0.66, 1.44, -0.96],
    dollyEndPosition: [0.08, 1.49, 1.64],
    dollyEndLookAt: [0.66, 1.44, -0.96],
    fov: 29.5,
    fovEnd: 28,
    easing: 'outCubic',
  },
  // 5. Frontal 4th-Wall Punchline Stare (Locked slow push-in)
  barber_punchline_reveal: {
    position: [-0.28, 1.28, 2.38],
    lookAt: [-0.18, 1.24, -0.42],
    dollyEndPosition: [-0.26, 1.27, 2.20],
    dollyEndLookAt: [-0.18, 1.24, -0.42],
    fov: 31,
    fovEnd: 28.5,
    disableRoll: true,
    easing: 'inOutSine',
  },
  // 6. v5.0 Social Two-Shot: Both Raka in Chair & Mas Tukang Cukur cleanly framed with breathing room
  barber_two_shot_chair: {
    position: [-0.46, 1.48, 2.94],
    lookAt: [0.16, 1.28, -0.68],
    dollyEndPosition: [-0.40, 1.47, 2.78],
    dollyEndLookAt: [0.16, 1.28, -0.68],
    fov: 48,
    fovEnd: 46,
    easing: 'outCubic',
  },
  // 7. Tech 1: Crash Pull-Out Hook (0-3s: FOV 21 -> 33 in 0.30s outExpo)
  barber_hook_pullout: {
    position: [-0.22, 1.26, 1.58],
    lookAt: [-0.18, 1.24, -0.42],
    dollyEndPosition: [-0.62, 1.34, 2.34],
    dollyEndLookAt: [-0.12, 1.2, -0.48],
    fov: 21,
    fovEnd: 33,
    disableRoll: true,
    rollRad: 0,
    easing: 'outExpo',
  },
  // 8. Tech 2: Side-Low Macro Proof onto Barber Tool Trolley (clippers, spray, bedak)
  barber_trolley_macro: {
    position: [-0.52, 1.06, 0.72],
    lookAt: [-1.24, 0.84, -0.58],
    dollyEndPosition: [-0.62, 1.04, 0.56],
    dollyEndLookAt: [-1.24, 0.84, -0.58],
    fov: 26,
    fovEnd: 24,
    easing: 'outCubic',
  },
  // 9. Tech 3: Dutch Angle Panic (rollRad 0.115 + tight FOV)
  barber_hero_panic_dutch: {
    position: [-0.88, 1.34, 2.24],
    lookAt: [-0.18, 1.24, -0.42],
    dollyEndPosition: [-0.8, 1.32, 2.1],
    dollyEndLookAt: [-0.18, 1.24, -0.42],
    fov: 29.5,
    fovEnd: 28,
    rollRad: 0.115,
    easing: 'outExpo',
  },
  // 10. Tech 4: Low-Angle Authority / Mas Barber Skakmat (Clean headroom for UI Card)
  barber_barber_skakmat_low: {
    position: [0.12, 0.86, 1.72],
    lookAt: [0.66, 1.54, -0.96],
    dollyEndPosition: [0.18, 0.88, 1.58],
    dollyEndLookAt: [0.66, 1.54, -0.96],
    fov: 32,
    fovEnd: 30,
    easing: 'outCubic',
  },
  // 11. Tech 5: 4th-Wall Snap-Zoom Lock (Frontal 0-deg snap 34 -> 26 + post-snap creep)
  barber_fourth_wall_snap: {
    position: [-0.26, 1.26, 2.66],
    lookAt: [-0.18, 1.24, -0.42],
    fov: 34,
    fovEnd: 26,
    snapDurationSec: 0.22,
    postSnapCreep: 0.032,
    disableRoll: true,
    rollRad: 0,
    easing: 'outExpo',
  },
  // 12. Tech 6: Vertigo / Hitchcock Dolly-Zoom (Clipper buzz panic!)
  barber_vertigo_panic: {
    position: [-0.42, 1.28, 1.38],
    lookAt: [-0.18, 1.24, -0.42],
    dollyEndPosition: [-0.88, 1.32, 2.68],
    dollyEndLookAt: [-0.18, 1.24, -0.42],
    fov: 44,
    fovEnd: 25.5,
    rollRad: 0.055,
    easing: 'outCubic',
  },
  // 13. Tech 7: Vertical Tilt-Reveal (Hair crown -> horrified face & cape drop)
  barber_hair_tilt_reveal: {
    position: [-0.52, 1.58, 2.02],
    lookAt: [-0.18, 1.56, -0.42],
    dollyEndPosition: [-0.48, 1.48, 1.88],
    dollyEndLookAt: [-0.18, 1.06, -0.42],
    fov: 32,
    fovEnd: 28.5,
    snapDurationSec: 0.35,
    postSnapCreep: 0.025,
    easing: 'outExpo',
  },
  // 14. Tech 8: Lateral Parallax Orbit around Hero Chair (orbitDeg 11deg)
  barber_hero_orbit_smug: {
    position: [-1.08, 1.42, 2.18],
    lookAt: [-0.18, 1.22, -0.42],
    dollyEndPosition: [-1.02, 1.41, 2.04],
    dollyEndLookAt: [-0.18, 1.22, -0.42],
    orbitDeg: 11,
    fov: 37,
    fovEnd: 35.5,
    easing: 'outCubic',
  },
  // 15. Pressure Group: Both Waiting Customers watching Raka under Price Board
  barber_waiting_pressure: {
    position: [0.35, 1.48, 1.52],
    lookAt: [2.05, 1.26, -1.48],
    dollyEndPosition: [0.46, 1.47, 1.36],
    dollyEndLookAt: [2.05, 1.26, -1.48],
    fov: 46,
    fovEnd: 44,
    easing: 'outCubic',
  },
  // 16. Price & Upsell Shock Reveal onto Giant DAFTAR HARGA Board (100% readable, zero hair overlap!)
  barber_pricelist_shock: {
    position: [-0.45, 2.24, -0.58],
    lookAt: [3.08, 1.96, -0.82],
    dollyEndPosition: [-0.18, 2.22, -0.60],
    dollyEndLookAt: [3.08, 1.96, -0.82],
    fov: 46,
    fovEnd: 43,
    easing: 'outCubic',
  },
  // 17. Haircut Catalog Reveal ("01 RAPIHIN DIKIT" — "04 CEPAK ABRI", 100% uncropped & clear of Raka's hair!)
  barber_catalog_reveal: {
    position: [-0.22, 1.76, -0.78],
    lookAt: [-0.22, 1.72, -2.78],
    dollyEndPosition: [-0.22, 1.76, -0.96],
    dollyEndLookAt: [-0.22, 1.72, -2.78],
    fov: 55,
    fovEnd: 51,
    easing: 'outCubic',
  },
  // 18. 3/4 Front-Side Hero + Sunlit Storefront & Spinning Barber Pole (clear face + window BG!)
  barber_ots_barber_to_hero: {
    position: [1.88, 1.50, 1.48],
    lookAt: [-0.45, 1.28, -0.62],
    dollyEndPosition: [1.74, 1.49, 1.34],
    dollyEndLookAt: [-0.45, 1.28, -0.62],
    fov: 44,
    fovEnd: 42,
    easing: 'outCubic',
  },
};

// ============================================================================
// HIGH-CRAFT PROCEDURAL CANVAS GRAPHICS (Indonesian Bright Lokal Barbershop)
// ============================================================================

function createBarberPoleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 256, 256);
    ctx.lineWidth = 34;
    for (let i = -256; i <= 512; i += 128) {
      ctx.strokeStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 256, 256);
      ctx.stroke();

      ctx.strokeStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.moveTo(i + 64, 0);
      ctx.lineTo(i + 64 + 256, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHeaderSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 224;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Crisp ivory-cream bright background with Warteg-level pop & red/teal barber accents
    ctx.fillStyle = '#FFFDF6';
    ctx.fillRect(0, 0, 1024, 224);

    // Top & bottom bold barber stripes (Red / Teal-Navy)
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(0, 0, 1024, 22);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(0, 202, 1024, 22);

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 28, 996, 168);

    // Left & right mini barber diagonal badges
    const drawBadge = (bx: number) => {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bx, 50, 44, 124, 14);
      ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx, 50, 44, 124);
      ctx.lineWidth = 14;
      for (let y = 20; y < 220; y += 36) {
        ctx.strokeStyle = '#DC2626';
        ctx.beginPath();
        ctx.moveTo(bx - 10, y);
        ctx.lineTo(bx + 60, y + 32);
        ctx.stroke();
        ctx.strokeStyle = '#1D4ED8';
        ctx.beginPath();
        ctx.moveTo(bx - 10, y + 18);
        ctx.lineTo(bx + 60, y + 50);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(bx, 50, 44, 124, 14);
      ctx.stroke();
    };
    drawBadge(38);
    drawBadge(942);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#0F172A';
    ctx.font = '900 58px sans-serif';
    ctx.fillText('BARBERSHOP ABANG JAYA', 512, 96);

    ctx.fillStyle = '#0F766E';
    ctx.font = '800 28px sans-serif';
    ctx.fillText('RAPIH  •  BERSIH  •  ANTI SALAH POTONG*', 512, 158);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHaircutCatalogTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 640;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, 768, 640);

    // Header strip
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(0, 0, 768, 92);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '900 40px sans-serif';
    ctx.fillText('KATALOG GAYA RAMBUT', 384, 58);

    const cards = [
      { x: 28, y: 118, num: '01', name: 'RAPIHIN DIKIT', sub: '(Ekspektasi)', hair: 'fluffy', bg: '#EFF6FF' },
      { x: 396, y: 118, num: '02', name: 'LOW FADE', sub: 'Rapi Kantoran', hair: 'fade', bg: '#F0FDF4' },
      { x: 28, y: 374, num: '03', name: 'COMMA HAIR', sub: 'Gaya Korea', hair: 'comma', bg: '#FFF7ED' },
      { x: 396, y: 374, num: '04', name: 'CEPAK ABRI', sub: '(Realita)', hair: 'buzz', bg: '#FEF2F2' },
    ];

    cards.forEach((card) => {
      ctx.fillStyle = card.bg;
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(card.x, card.y, 344, 234, 16);
      ctx.fill();
      ctx.stroke();

      // Number badge
      ctx.fillStyle = card.num === '04' ? '#DC2626' : '#0F766E';
      ctx.beginPath();
      ctx.roundRect(card.x + 14, card.y + 14, 54, 38, 10);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 22px sans-serif';
      ctx.fillText(card.num, card.x + 41, card.y + 40);

      // Stylized Chibi Head Illustration
      const cx = card.x + 172;
      const cy = card.y + 102;
      // Face
      ctx.fillStyle = '#FFD7BA';
      ctx.beginPath();
      ctx.roundRect(cx - 42, cy - 32, 84, 74, 18);
      ctx.fill();
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Eyes
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(cx - 16, cy + 4, 5, 0, Math.PI * 2);
      ctx.arc(cx + 16, cy + 4, 5, 0, Math.PI * 2);
      ctx.fill();

      // Hair Silhouette per style
      ctx.fillStyle = '#1E1D24';
      if (card.hair === 'fluffy') {
        ctx.beginPath();
        ctx.roundRect(cx - 48, cy - 52, 96, 36, 16);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx - 18, cy - 50, 18, 0, Math.PI * 2);
        ctx.arc(cx + 4, cy - 54, 20, 0, Math.PI * 2);
        ctx.arc(cx + 24, cy - 48, 16, 0, Math.PI * 2);
        ctx.fill();
      } else if (card.hair === 'fade') {
        ctx.beginPath();
        ctx.roundRect(cx - 40, cy - 50, 80, 26, 10);
        ctx.fill();
        ctx.fillStyle = '#64748B';
        ctx.fillRect(cx - 42, cy - 26, 8, 18);
        ctx.fillRect(cx + 34, cy - 26, 8, 18);
      } else if (card.hair === 'comma') {
        ctx.beginPath();
        ctx.roundRect(cx - 48, cy - 50, 96, 30, 14);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx - 20, cy - 22, 16, 0, Math.PI);
        ctx.arc(cx + 20, cy - 22, 16, 0, Math.PI);
        ctx.fill();
      } else {
        // Buzz cut (super thin crew top!)
        ctx.beginPath();
        ctx.roundRect(cx - 40, cy - 36, 80, 10, 4);
        ctx.fill();
      }

      // Label
      ctx.fillStyle = '#0F172A';
      ctx.font = '900 26px sans-serif';
      ctx.fillText(card.name, cx, card.y + 184);
      ctx.fillStyle = card.num === '04' ? '#DC2626' : '#475569';
      ctx.font = '700 18px sans-serif';
      ctx.fillText(card.sub, cx, card.y + 214);
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPriceBoardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 600;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Crisp high-contrast local barbershop price board
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 768, 600);
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, 740, 572);

    ctx.fillStyle = '#0F766E';
    ctx.fillRect(26, 26, 716, 86);
    ctx.fillStyle = '#FFFDF6';
    ctx.textAlign = 'center';
    ctx.font = '900 44px sans-serif';
    ctx.fillText('DAFTAR HARGA CUKUR', 384, 83);

    const rows: [string, string, string][] = [
      ['Potong Rambut Dewasa', 'Rp 25.000', '#F8FAFC'],
      ['Cuci + Pijat Kepala', '+Rp 15.000', '#FDE68A'],
      ['Hair Tonic Dingin', '+Rp 20.000', '#FDE68A'],
      ['Pomade + Styling', '+Rp 15.000', '#FDE68A'],
      ['Creambath Kilat', '+Rp 30.000', '#FCA5A5'],
    ];

    rows.forEach(([label, price, col], idx) => {
      const ry = 166 + idx * 74;
      if (idx % 2 === 1) {
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(36, ry - 36, 696, 64);
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '700 30px sans-serif';
      ctx.fillText(label, 52, ry + 6);

      ctx.textAlign = 'right';
      ctx.fillStyle = col;
      ctx.font = '900 32px sans-serif';
      ctx.fillText(price, 716, ry + 6);
    });

    // Bottom badge
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(140, 514, 488, 50, 12);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 24px sans-serif';
    ctx.fillText('★ BISA QRIS & TUNAI  •  FULL AC ★', 384, 547);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWindowDecalTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgba(15, 118, 110, 0.92)';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(0, 0, 512, 14);
    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(0, 114, 512, 14);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '900 40px sans-serif';
    ctx.fillText('POTONG RAMBUT', 256, 58);
    ctx.fillStyle = '#FEF08A';
    ctx.font = '800 24px sans-serif';
    ctx.fillText('FULL AC • RAPI • Rp25.000', 256, 96);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOpenSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#FFFDF6';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 236, 108);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '900 54px sans-serif';
    ctx.fillText('BUKA', 128, 82);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWallQuoteTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 10;
    ctx.strokeRect(16, 16, 480, 288);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0F172A';
    ctx.font = '900 38px sans-serif';
    ctx.fillText('"RAMBUT BISA', 256, 118);
    ctx.fillText('TUMBUH LAGI,', 256, 168);
    ctx.fillStyle = '#DC2626';
    ctx.fillText('GENGSI NGGAK."', 256, 224);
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
    const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
    g.addColorStop(0, 'rgba(15, 18, 24, 0.48)');
    g.addColorStop(1, 'rgba(15, 18, 24, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
}

// ============================================================================
// REUSABLE HYDRAULIC BARBER CHAIR (Seat Top Y = 0.31m -> matches sitting rig!)
// ============================================================================
interface HydraulicBarberChairProps {
  position: [number, number, number];
  rotationY: number;
  shadowTex: THREE.CanvasTexture;
  accentColor?: string;
}

const HydraulicBarberChair: React.FC<HydraulicBarberChairProps> = ({
  position,
  rotationY,
  shadowTex,
  accentColor = '#1E293B',
}) => {
  const seatGeom = useRoundedBox(0.58, 0.11, 0.54, 4, 0.042);
  const backGeom = useRoundedBox(0.54, 0.54, 0.11, 4, 0.04);
  const headrestGeom = useRoundedBox(0.24, 0.13, 0.085, 3, 0.03);
  const armGeom = useRoundedBox(0.08, 0.055, 0.48, 3, 0.02);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Anti-fatigue black rubber barber floor mat */}
      <mesh position={[0, 0.006, 0.05]} receiveShadow>
        <cylinderGeometry args={[0.74, 0.76, 0.012, 36]} />
        <meshStandardMaterial color="#232830" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.18, 1.18]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      {/* Chrome hydraulic base & pump column */}
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.31, 0.35, 0.045, 28]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.82} />
      </mesh>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.08, 0.24, 20]} />
        <meshStandardMaterial color="#B6C2CF" roughness={0.24} metalness={0.8} />
      </mesh>
      {/* Hydraulic foot pump pedal behind base */}
      <mesh position={[0.16, 0.08, -0.26]} rotation={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[0.26, 0.025, 0.04]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.24} metalness={0.8} />
      </mesh>

      {/* Plush leather seat cushion (top surface = 0.255 + 0.055 = 0.31m!) */}
      <mesh geometry={seatGeom} position={[0, 0.255, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={accentColor} roughness={0.52} metalness={0.05} />
      </mesh>
      {/* Chrome seat side trim */}
      <mesh position={[0, 0.215, 0]}>
        <boxGeometry args={[0.6, 0.026, 0.56]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.82} />
      </mesh>

      {/* Reclined backrest + headrest (clear behind seated hero!) */}
      <group position={[0, 0.56, -0.27]} rotation={[-0.14, 0, 0]}>
        <mesh geometry={backGeom} castShadow receiveShadow>
          <meshStandardMaterial color={accentColor} roughness={0.52} metalness={0.05} />
        </mesh>
        {/* Subtle horizontal stitching grooves */}
        {[-0.12, 0.04, 0.18].map((sy) => (
          <mesh key={sy} position={[0, sy, 0.054]}>
            <boxGeometry args={[0.46, 0.012, 0.01]} />
            <meshStandardMaterial color="#0F172A" roughness={0.7} />
          </mesh>
        ))}
        {/* Chrome headrest posts + cushion */}
        {[-0.07, 0.07].map((hx) => (
          <mesh key={hx} position={[hx, 0.31, -0.01]}>
            <cylinderGeometry args={[0.012, 0.012, 0.14, 10]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.82} />
          </mesh>
        ))}
        <mesh geometry={headrestGeom} position={[0, 0.37, -0.005]} castShadow>
          <meshStandardMaterial color={accentColor} roughness={0.5} />
        </mesh>
      </group>

      {/* Chrome armrest brackets + leather pads */}
      {[-0.33, 0.33].map((ax) => (
        <group key={ax} position={[ax, 0.44, 0.02]}>
          <mesh position={[0, -0.1, -0.15]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.22, 10]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.82} />
          </mesh>
          <mesh position={[0, -0.1, 0.16]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.22, 10]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.82} />
          </mesh>
          <mesh geometry={armGeom} castShadow>
            <meshStandardMaterial color={accentColor} roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Chrome footrest assembly */}
      <mesh position={[-0.22, 0.14, 0.29]} rotation={[0.55, 0, 0]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.22, 10]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.82} />
      </mesh>
      <mesh position={[0.22, 0.14, 0.29]} rotation={[0.55, 0, 0]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.22, 10]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.82} />
      </mesh>
      <mesh position={[0, 0.075, 0.36]} castShadow>
        <boxGeometry args={[0.48, 0.026, 0.13]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.24} metalness={0.8} />
      </mesh>
    </group>
  );
};

// ============================================================================
// MAIN NEXT-GEN 360° BARBERSHOP SET
// ============================================================================
interface BarbershopSetProps {
  stageState?: StageState;
  framesIntoBeat?: number;
  frame?: number;
  fps?: number;
}

export const BarbershopSet: React.FC<BarbershopSetProps> = ({
  stageState,
  framesIntoBeat = 0,
  frame = 0,
  fps = 30,
}) => {
  const floorPbr = useMemo(() => getBarbershopFloorPbr(5, 5), []);
  const subwayPbr = useMemo(() => getBarbershopSubwayTilePbr(6, 2), []);
  const wallPlasterPbr = useMemo(() => getKosanWallPlasterPbr('#FAF6EE', 4, 2), []);
  const oakWoodPbr = useMemo(() => getKosanWoodPbr('oak', 2, 1), []);
  const darkWoodPbr = useMemo(() => getKosanWoodPbr('walnut', 2, 1), []);

  const poleTex = useMemo(() => createBarberPoleTexture(), []);
  const headerSignTex = useMemo(() => createHeaderSignTexture(), []);
  const catalogTex = useMemo(() => createHaircutCatalogTexture(), []);
  const priceBoardTex = useMemo(() => createPriceBoardTexture(), []);
  const windowDecalTex = useMemo(() => createWindowDecalTexture(), []);
  const openSignTex = useMemo(() => createOpenSignTexture(), []);
  const quoteTex = useMemo(() => createWallQuoteTexture(), []);
  const shadowTex = useMemo(() => createContactShadowTex(), []);

  useEffect(() => {
    return () => {
      poleTex.dispose();
      headerSignTex.dispose();
      catalogTex.dispose();
      priceBoardTex.dispose();
      windowDecalTex.dispose();
      openSignTex.dispose();
      quoteTex.dispose();
      shadowTex.dispose();
    };
  }, [
    poleTex,
    headerSignTex,
    catalogTex,
    priceBoardTex,
    windowDecalTex,
    openSignTex,
    quoteTex,
    shadowTex,
  ]);

  const t = frame / fps;
  const poleRotY = t * 1.9;
  const fanOscYaw = Math.sin(t * 1.35) * 0.42;
  const fanBladeSpin = t * 15.5;

  // Animated glass storefront entrance door (doorState)
  const doorState = stageState?.doorState ?? 'closed';
  const doorOpenAngle =
    doorState === 'open'
      ? -1.12
      : doorState === 'opening'
        ? interpolate(framesIntoBeat, [0, 18], [0, -1.08], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 0;

  const activeSurfaceProps = stageState?.surfaceProps ?? DEFAULT_BARBER_SURFACE_PROPS;
  const trolleyTrayGeom = useRoundedBox(0.56, 0.04, 0.44, 3, 0.014);
  const benchSeatNorthGeom = useRoundedBox(1.56, 0.11, 0.56, 4, 0.036);
  const benchSeatEastGeom = useRoundedBox(0.56, 0.11, 1.56, 4, 0.036);
  const towelGeom = useRoundedBox(0.18, 0.042, 0.24, 2, 0.012);

  return (
    <group>
      {/* ===================================================================== */}
      {/* 1. FLOOR & CEILING (100% ENCLOSED BRIGHT STUDIO)                      */}
      {/* ===================================================================== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.35]} receiveShadow>
        <planeGeometry args={[6.4, 6.5]} />
        <meshStandardMaterial
          map={floorPbr?.map}
          normalMap={floorPbr?.normalMap}
          roughnessMap={floorPbr?.roughnessMap}
          color={floorPbr ? '#FFFFFF' : '#E8E2D5'}
          roughness={0.85}
          metalness={0.04}
        />
      </mesh>

      {/* Ceiling at Y = 3.45m with 3 Bright Overhead LED Light Panels */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.45, 0.35]}>
        <planeGeometry args={[6.4, 6.5]} />
        <meshStandardMaterial color="#F8F5EE" roughness={0.92} />
      </mesh>
      {[-1.25, 0.15, 1.55].map((lz) => (
        <group key={lz} position={[0, 3.41, lz]}>
          <mesh>
            <boxGeometry args={[3.4, 0.05, 0.34]} />
            <meshStandardMaterial color="#1E293B" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.028, 0]}>
            <boxGeometry args={[3.26, 0.014, 0.26]} />
            <meshBasicMaterial color="#FFFDF7" />
          </mesh>
        </group>
      ))}

      {/* ===================================================================== */}
      {/* 2. NORTH BACK WALL (Z = -2.85): SUBWAY TILES, SIGN, CATALOG & CHAIR 2 */}
      {/* ===================================================================== */}
      <group position={[0, 0, -2.85]}>
        {/* Upper warm ivory plaster wall */}
        <mesh position={[0, 2.5, 0]} receiveShadow>
          <boxGeometry args={[6.4, 1.9, 0.12]} />
          <meshStandardMaterial
            map={wallPlasterPbr?.map}
            normalMap={wallPlasterPbr?.normalMap}
            roughnessMap={wallPlasterPbr?.roughnessMap}
            color="#FAF6EE"
            roughness={0.9}
          />
        </mesh>
        {/* Lower bright glossy white subway tiles */}
        <mesh position={[0, 0.78, 0.015]} receiveShadow>
          <boxGeometry args={[6.4, 1.56, 0.12]} />
          <meshStandardMaterial
            map={subwayPbr?.map}
            normalMap={subwayPbr?.normalMap}
            roughnessMap={subwayPbr?.roughnessMap}
            color="#FFFFFF"
            roughness={0.8}
            metalness={0.04}
          />
        </mesh>
        {/* Iconic emerald-teal & barber-red horizontal accent dado molding */}
        <mesh position={[0, 1.57, 0.085]} castShadow>
          <boxGeometry args={[6.4, 0.07, 0.04]} />
          <meshStandardMaterial color="#0F766E" roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.52, 0.082]}>
          <boxGeometry args={[6.4, 0.025, 0.032]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} />
        </mesh>
        {/* Dark baseboard */}
        <mesh position={[0, 0.05, 0.08]}>
          <boxGeometry args={[6.4, 0.1, 0.03]} />
          <meshStandardMaterial color="#1E293B" roughness={0.65} />
        </mesh>

        {/* HERO HEADER LIGHTBOX SIGN: BARBERSHOP ABANG JAYA */}
        <group position={[0.05, 2.68, 0.09]}>
          <mesh castShadow>
            <boxGeometry args={[2.56, 0.58, 0.09]} />
            <meshStandardMaterial color="#0F172A" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0, 0.048]}>
            <planeGeometry args={[2.46, 0.51]} />
            <meshStandardMaterial
              map={headerSignTex}
              emissive="#FFF6E2"
              emissiveMap={headerSignTex}
              emissiveIntensity={0.28}
              roughness={0.35}
            />
          </mesh>
        </group>

        {/* ICONIC INDONESIAN HAIRCUT CATALOG POSTER (Readable in shots & catalog_reveal!) */}
        <group position={[-0.22, 1.72, 0.085]}>
          <mesh castShadow>
            <boxGeometry args={[1.18, 0.98, 0.04]} />
            <meshStandardMaterial color="#1E293B" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.024]}>
            <planeGeometry args={[1.1, 0.9]} />
            <meshStandardMaterial map={catalogTex} roughness={0.55} />
          </mesh>
        </group>

        {/* PRODUCT DISPLAY FLOATING SHELVES (Right of Catalog) */}
        <group position={[0.92, 1.76, 0.14]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.88, 0.04, 0.22]} />
            <meshStandardMaterial map={oakWoodPbr?.map} color="#C4925E" roughness={0.62} />
          </mesh>
          {/* Pomade tins & Hair Tonic bottles */}
          <mesh position={[-0.3, 0.065, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.048, 0.09, 16]} />
            <meshStandardMaterial color="#DC2626" roughness={0.35} metalness={0.25} />
          </mesh>
          <mesh position={[-0.16, 0.095, 0]} castShadow>
            <cylinderGeometry args={[0.036, 0.04, 0.15, 16]} />
            <meshStandardMaterial color="#10B981" roughness={0.22} transparent opacity={0.9} />
          </mesh>
          <mesh position={[-0.02, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 0.08, 16]} />
            <meshStandardMaterial color="#1D4ED8" roughness={0.35} metalness={0.25} />
          </mesh>
          {/* Folded crisp white towels */}
          <mesh geometry={towelGeom} position={[0.24, 0.042, 0]} castShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
          </mesh>
          <mesh geometry={towelGeom} position={[0.24, 0.086, 0]} castShadow>
            <meshStandardMaterial color="#F1F5F9" roughness={0.9} />
          </mesh>
        </group>

        {/* STATION #2 BACK-LEFT WALL MIRROR & MINI CONSOLE (Depth Layer!) */}
        <group position={[-1.82, 1.66, 0.09]}>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[1.08, 1.18, 0.02]} />
            <meshBasicMaterial color="#FFF1D0" />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[1.02, 1.12, 0.04]} />
            <meshStandardMaterial color="#1E293B" roughness={0.42} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <planeGeometry args={[0.92, 1.02]} />
            <meshStandardMaterial color="#D8E6F2" roughness={0.12} metalness={0.35} />
          </mesh>
        </group>
        <group position={[-1.82, 0.78, 0.24]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.06, 0.06, 0.34]} />
            <meshStandardMaterial map={oakWoodPbr?.map} color="#B8834E" roughness={0.58} />
          </mesh>
          <mesh position={[-0.32, 0.1, 0]} castShadow>
            <cylinderGeometry args={[0.042, 0.042, 0.14, 14]} />
            <meshStandardMaterial color="#38BDF8" roughness={0.2} transparent opacity={0.85} />
          </mesh>
          <mesh position={[0.26, 0.08, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.045, 0.11, 14]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
          </mesh>
        </group>
      </group>

      {/* Secondary Hydraulic Barber Chair #2 (Left-Back Background Depth) */}
      <HydraulicBarberChair
        position={[-1.82, 0, -1.82]}
        rotationY={0.22}
        shadowTex={shadowTex}
        accentColor="#0F4C4A"
      />

      {/* ===================================================================== */}
      {/* 3. EAST WALL (X = +3.15): GIANT DAFTAR HARGA, WAITING BENCH & FAN     */}
      {/* ===================================================================== */}
      <group position={[3.15, 0, 0.35]}>
        {/* Upper cream plaster */}
        <mesh position={[0, 2.5, 0]} receiveShadow>
          <boxGeometry args={[0.12, 1.9, 6.5]} />
          <meshStandardMaterial
            map={wallPlasterPbr?.map}
            normalMap={wallPlasterPbr?.normalMap}
            color="#FAF6EE"
            roughness={0.9}
          />
        </mesh>
        {/* Lower glossy subway tile */}
        <mesh position={[-0.015, 0.78, 0]} receiveShadow>
          <boxGeometry args={[0.12, 1.56, 6.5]} />
          <meshStandardMaterial
            map={subwayPbr?.map}
            normalMap={subwayPbr?.normalMap}
            roughnessMap={subwayPbr?.roughnessMap}
            color="#FFFFFF"
            roughness={0.8}
          />
        </mesh>
        <mesh position={[-0.085, 1.57, 0]}>
          <boxGeometry args={[0.04, 0.07, 6.5]} />
          <meshStandardMaterial color="#0F766E" roughness={0.45} />
        </mesh>
        <mesh position={[-0.082, 1.52, 0]}>
          <boxGeometry args={[0.032, 0.025, 6.5]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} />
        </mesh>

        {/* GIANT DAFTAR HARGA & UPSELL BOARD (local z = -1.17 -> world z = -0.82) */}
        <group position={[-0.08, 1.98, -1.17]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.48, 1.16, 0.05]} />
            <meshStandardMaterial color="#0F172A" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.028]}>
            <planeGeometry args={[1.42, 1.1]} />
            <meshStandardMaterial
              map={priceBoardTex}
              emissive="#FFF5DC"
              emissiveMap={priceBoardTex}
              emissiveIntensity={0.18}
              roughness={0.4}
            />
          </mesh>
        </group>

        {/* WALL-MOUNTED OSCILLATING FAN (Classic Indonesian Barbershop Detail!) */}
        <group position={[-0.12, 2.38, 0.72]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh>
            <boxGeometry args={[0.16, 0.22, 0.08]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
          </mesh>
          <group position={[0, 0, 0.14]} rotation={[0.25, fanOscYaw, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.22, 0.012, 8, 24]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.3} metalness={0.5} />
            </mesh>
            <group rotation={[0, 0, fanBladeSpin]}>
              {[0, 1, 2].map((b) => (
                <mesh key={b} rotation={[0, 0, (b * Math.PI * 2) / 3]} position={[0, 0, 0]}>
                  <boxGeometry args={[0.075, 0.34, 0.012]} />
                  <meshStandardMaterial color="#0F766E" roughness={0.35} />
                </mesh>
              ))}
            </group>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.048, 0.048, 0.05, 16]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
            </mesh>
          </group>
        </group>

        {/* ROUND WALL CLOCK (High readability) */}
        <group position={[-0.08, 2.48, -2.28]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.045, 28]} />
            <meshStandardMaterial color="#1E293B" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.025]}>
            <circleGeometry args={[0.175, 28]} />
            <meshBasicMaterial color="#FFFDF7" />
          </mesh>
          <mesh position={[0, 0.045, 0.028]}>
            <boxGeometry args={[0.014, 0.1, 0.005]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0.04, 0, 0.028]} rotation={[0, 0, -Math.PI / 2.2]}>
            <boxGeometry args={[0.012, 0.11, 0.005]} />
            <meshBasicMaterial color="#DC2626" />
          </mesh>
        </group>
      </group>

      {/* L-SHAPED CARAMEL-LEATHER WAITING BENCH (Seat Top Y = 0.31m!) */}
      {/* North-East Bench Section for sofa_tunggu_barber [1.88, 0, -2.02] */}
      <group position={[1.92, 0, -2.24]}>
        <mesh position={[0, 0.005, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.75, 0.85]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        <mesh geometry={benchSeatNorthGeom} position={[0, 0.255, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#8B5A3C" roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.56, -0.24]} castShadow receiveShadow>
          <boxGeometry args={[1.56, 0.52, 0.1]} />
          <meshStandardMaterial color="#7C4E33" roughness={0.62} />
        </mesh>
        {[-0.66, 0.66].map((lx) =>
          [-0.2, 0.2].map((lz) => (
            <mesh key={`n_${lx}_${lz}`} position={[lx, 0.11, lz]} castShadow>
              <cylinderGeometry args={[0.024, 0.02, 0.22, 10]} />
              <meshStandardMaterial color="#1E293B" roughness={0.45} metalness={0.5} />
            </mesh>
          )),
        )}
      </group>

      {/* East Bench Section for sofa_tunggu_barber_2 [2.36, 0, -0.96] */}
      <group position={[2.62, 0, -0.96]}>
        <mesh position={[-0.1, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.85, 1.75]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        <mesh geometry={benchSeatEastGeom} position={[0, 0.255, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#8B5A3C" roughness={0.58} />
        </mesh>
        <mesh position={[0.24, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.1, 0.52, 1.56]} />
          <meshStandardMaterial color="#7C4E33" roughness={0.62} />
        </mesh>
        {[-0.2, 0.2].map((lx) =>
          [-0.66, 0.66].map((lz) => (
            <mesh key={`e_${lx}_${lz}`} position={[lx, 0.11, lz]} castShadow>
              <cylinderGeometry args={[0.024, 0.02, 0.22, 10]} />
              <meshStandardMaterial color="#1E293B" roughness={0.45} metalness={0.5} />
            </mesh>
          )),
        )}
      </group>

      {/* Potted Lush Monstera / Ficus Plant beside Waiting Bench */}
      <group position={[2.62, 0, 0.35]}>
        <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.68, 0.68]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.21, 0.15, 0.48, 20]} />
          <meshStandardMaterial color="#E7DFD1" roughness={0.76} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.19, 0.19, 0.03, 18]} />
          <meshStandardMaterial color="#3E2D20" roughness={0.95} />
        </mesh>
        {[
          [0, 0.78, 0, 0.18, 0.2, 0.1],
          [-0.14, 0.72, 0.12, -0.35, 0.6, 0.25],
          [0.15, 0.74, -0.1, 0.3, -0.5, -0.2],
          [-0.12, 0.68, -0.14, -0.28, -0.7, 0.3],
          [0.14, 0.7, 0.14, 0.32, 0.8, -0.25],
        ].map(([lx, ly, lz, rx, ry, rz], i) => (
          <mesh key={i} position={[lx, ly, lz]} rotation={[rx, ry, rz]} castShadow>
            <sphereGeometry args={[0.16, 12, 10]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#2D6A4F' : '#40916C'} roughness={0.68} />
          </mesh>
        ))}
      </group>

      {/* ===================================================================== */}
      {/* 4. WEST WALL (X = -3.15): BRIGHT SUNLIT STOREFRONT GLASS, DOOR & POLE */}
      {/* ===================================================================== */}
      <group position={[-3.15, 0, 0]}>
        {/* Lower solid knee wall under storefront glass */}
        <mesh position={[0, 0.32, -0.78]} receiveShadow>
          <boxGeometry args={[0.14, 0.64, 4.18]} />
          <meshStandardMaterial color="#FAF6EE" roughness={0.85} />
        </mesh>
        {/* Top transom header wall */}
        <mesh position={[0, 3.02, 0.35]} receiveShadow>
          <boxGeometry args={[0.14, 0.86, 6.5]} />
          <meshStandardMaterial color="#FAF6EE" roughness={0.88} />
        </mesh>
        {/* South solid wall section next to entrance door */}
        <mesh position={[0, 1.72, 2.72]} receiveShadow>
          <boxGeometry args={[0.14, 3.45, 1.78]} />
          <meshStandardMaterial color="#FAF6EE" roughness={0.88} />
        </mesh>
        {/* North solid corner pier */}
        <mesh position={[0, 1.72, -2.52]} receiveShadow>
          <boxGeometry args={[0.14, 3.45, 0.72]} />
          <meshStandardMaterial color="#FAF6EE" roughness={0.88} />
        </mesh>

        {/* Storefront Dark-Teal Aluminum Window Frame & Mullions (z = -2.15..+0.55) */}
        {[-2.15, -0.82, 0.55, 1.82].map((mz) => (
          <mesh key={mz} position={[0.02, 1.64, mz]} castShadow>
            <boxGeometry args={[0.1, 2.68, 0.08]} />
            <meshStandardMaterial color="#134E4A" roughness={0.38} metalness={0.45} />
          </mesh>
        ))}
        <mesh position={[0.02, 2.62, -0.18]}>
          <boxGeometry args={[0.1, 0.08, 4.08]} />
          <meshStandardMaterial color="#134E4A" roughness={0.38} metalness={0.45} />
        </mesh>
        <mesh position={[0.02, 0.65, -0.8]}>
          <boxGeometry args={[0.1, 0.07, 2.74]} />
          <meshStandardMaterial color="#134E4A" roughness={0.38} metalness={0.45} />
        </mesh>

        {/* Clear bright storefront window glass */}
        <mesh position={[0, 1.64, -0.8]}>
          <boxGeometry args={[0.02, 1.94, 2.66]} />
          <meshPhysicalMaterial
            color="#E8F6FF"
            transparent
            opacity={0.18}
            roughness={0.06}
            metalness={0.1}
          />
        </mesh>
        {/* Iconic Indonesian window decal banner across storefront glass */}
        <mesh position={[0.03, 2.15, -0.82]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.65, 0.42]} />
          <meshStandardMaterial map={windowDecalTex} roughness={0.38} />
        </mesh>

        {/* ANIMATED GLASS ENTRANCE DOOR (z = 0.55..1.82, hinged at z = 0.55) */}
        <group position={[0.02, 0, 0.58]} rotation={[0, doorOpenAngle, 0]}>
          <group position={[0, 1.32, 0.6]}>
            <mesh>
              <boxGeometry args={[0.04, 2.52, 1.18]} />
              <meshPhysicalMaterial
                color="#EBF7FF"
                transparent
                opacity={0.22}
                roughness={0.08}
              />
            </mesh>
            {/* Door perimeter aluminum rails */}
            <mesh position={[0, 1.24, 0]}>
              <boxGeometry args={[0.07, 0.07, 1.2]} />
              <meshStandardMaterial color="#134E4A" roughness={0.38} metalness={0.45} />
            </mesh>
            <mesh position={[0, -1.24, 0]}>
              <boxGeometry args={[0.07, 0.09, 1.2]} />
              <meshStandardMaterial color="#134E4A" roughness={0.38} metalness={0.45} />
            </mesh>
            {/* Chrome door pull handle */}
            <mesh position={[0.08, -0.1, 0.46]} castShadow>
              <cylinderGeometry args={[0.016, 0.016, 0.42, 12]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.2} metalness={0.85} />
            </mesh>
            {/* Hanging BUKA sign */}
            <mesh position={[0.04, 0.34, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[0.38, 0.19]} />
              <meshStandardMaterial map={openSignTex} roughness={0.4} />
            </mesh>
          </group>
        </group>

        {/* ICONIC SPINNING 3D BARBER POLE (Mounted prominently by storefront!) */}
        <group position={[0.24, 1.72, -2.02]}>
          <mesh position={[-0.14, 0, 0]} castShadow>
            <boxGeometry args={[0.22, 0.68, 0.16]} />
            <meshStandardMaterial color="#1E293B" roughness={0.45} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.36, 0]} castShadow>
            <sphereGeometry args={[0.105, 20, 14]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.2} metalness={0.85} />
          </mesh>
          <mesh position={[0, -0.36, 0]} castShadow>
            <sphereGeometry args={[0.105, 20, 14]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.2} metalness={0.85} />
          </mesh>
          <mesh rotation={[0, poleRotY, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.62, 28]} />
            <meshStandardMaterial
              map={poleTex}
              emissive="#FFFFFF"
              emissiveMap={poleTex}
              emissiveIntensity={0.32}
              roughness={0.2}
            />
          </mesh>
        </group>

        {/* 3-LAYER DAYLIGHT EXTERIOR STREET BACKDROP (Outside Storefront Glass!) */}
        <group position={[-4.5, 0, 0]}>
          {/* Bright daylight sky wall */}
          <mesh position={[-3.2, 2.8, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[18, 10]} />
            <meshBasicMaterial color="#CBE8FF" />
          </mesh>
          {/* Sunny sidewalk & asphalt street */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.5, -0.02, 0]}>
            <planeGeometry args={[8, 16]} />
            <meshStandardMaterial color="#DDD6C9" roughness={0.92} />
          </mesh>
          {/* Softened-saturation across-the-street Indonesian ruko silhouettes */}
          {[
            [-2.2, 2.2, -3.4, 2.2, 4.4, 3.2, '#F2DFC6'],
            [-2.2, 2.5, 0.1, 2.2, 5.0, 3.4, '#D9E8E4'],
            [-2.2, 2.0, 3.5, 2.2, 4.0, 3.1, '#EFE5D6'],
          ].map(([rx, ry, rz, rw, rh, rd, rcol], idx) => (
            <mesh
              key={idx}
              position={[rx as number, ry as number, rz as number]}
            >
              <boxGeometry args={[rw as number, rh as number, rd as number]} />
              <meshStandardMaterial color={rcol as string} roughness={0.92} />
            </mesh>
          ))}
          {/* Stylized sunny street tree */}
          <group position={[-0.4, 0, -1.2]}>
            <mesh position={[0, 1.0, 0]}>
              <cylinderGeometry args={[0.12, 0.16, 2.0, 10]} />
              <meshStandardMaterial color="#8D6E56" roughness={0.9} />
            </mesh>
            <mesh position={[0, 2.35, 0]}>
              <sphereGeometry args={[0.92, 14, 12]} />
              <meshStandardMaterial color="#7BB388" roughness={0.85} />
            </mesh>
          </group>
        </group>
      </group>

      {/* ===================================================================== */}
      {/* 5. SOUTH WALL (Z = +3.55): MAIN LED BACKLIT BARBER MIRROR & CONSOLE   */}
      {/* ===================================================================== */}
      <group position={[0, 0, 3.55]}>
        <mesh position={[0, 1.72, 0]} receiveShadow>
          <boxGeometry args={[6.4, 3.45, 0.12]} />
          <meshStandardMaterial color="#FAF6EE" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.78, -0.015]} receiveShadow>
          <boxGeometry args={[6.4, 1.56, 0.12]} />
          <meshStandardMaterial
            map={subwayPbr?.map}
            normalMap={subwayPbr?.normalMap}
            color="#FFFFFF"
            roughness={0.8}
          />
        </mesh>
        <mesh position={[0, 1.57, -0.085]}>
          <boxGeometry args={[6.4, 0.07, 0.04]} />
          <meshStandardMaterial color="#0F766E" roughness={0.45} />
        </mesh>

        {/* GIANT BACKLIT LED BARBER MIRROR (Facing Raka at -Z!) */}
        <group position={[-0.18, 1.68, -0.11]}>
          <mesh position={[0, 0, 0.01]}>
            <boxGeometry args={[2.54, 1.44, 0.02]} />
            <meshBasicMaterial color="#FFF3D4" />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[2.46, 1.36, 0.045]} />
            <meshStandardMaterial color="#1E293B" roughness={0.4} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0, -0.025]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[2.32, 1.24]} />
            <meshStandardMaterial color="#DCEAF6" roughness={0.1} metalness={0.38} />
          </mesh>
        </group>

        {/* FRONT MIRROR CONSOLE COUNTER (Top Y = 0.80m -> world z = 3.06) */}
        <group position={[-0.18, 0.4, -0.49]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.62, 0.76, 0.46]} />
            <meshStandardMaterial map={darkWoodPbr?.map} color="#4A3526" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.39, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.7, 0.04, 0.52]} />
            <meshStandardMaterial color="#1E293B" roughness={0.38} />
          </mesh>
          {/* Stacked white towels & Barbicide comb jar */}
          <mesh geometry={towelGeom} position={[-0.95, 0.43, 0]} castShadow>
            <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
          </mesh>
          <mesh geometry={towelGeom} position={[-0.95, 0.475, 0]} castShadow>
            <meshStandardMaterial color="#F1F5F9" roughness={0.9} />
          </mesh>
          <mesh position={[0.92, 0.51, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.048, 0.18, 16]} />
            <meshStandardMaterial color="#2563EB" roughness={0.18} transparent opacity={0.82} />
          </mesh>
        </group>

        {/* Wall Humor Quote Poster (East-South Wall) */}
        <group position={[2.05, 1.92, -0.09]} rotation={[0, Math.PI, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.98, 0.64, 0.04]} />
            <meshStandardMaterial color="#1E293B" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.024]}>
            <planeGeometry args={[0.92, 0.58]} />
            <meshStandardMaterial map={quoteTex} roughness={0.55} />
          </mesh>
        </group>
      </group>

      {/* ===================================================================== */}
      {/* 6. CENTERPIECE: HERO BARBER CHAIR #1 & ROLLING SIDE TOOL TROLLEY      */}
      {/* ===================================================================== */}
      <HydraulicBarberChair
        position={[-0.18, 0, -0.42]}
        rotationY={-0.1}
        shadowTex={shadowTex}
        accentColor="#1E293B"
      />

      {/* Rolling 3-Tier Salon Tool Trolley at [-1.24, 0, -0.58] (Top Y = 0.78m!) */}
      <group position={[-1.24, 0, -0.58]} rotation={[0, 0.12, 0]}>
        <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.78, 0.68]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        {/* 4 vertical chrome frame posts */}
        {[-0.25, 0.25].map((px) =>
          [-0.19, 0.19].map((pz) => (
            <group key={`tp_${px}_${pz}`}>
              <mesh position={[px, 0.4, pz]} castShadow>
                <cylinderGeometry args={[0.014, 0.014, 0.74, 10]} />
                <meshStandardMaterial color="#CBD5E1" roughness={0.24} metalness={0.8} />
              </mesh>
              {/* Caster wheel */}
              <mesh position={[px, 0.028, pz]}>
                <cylinderGeometry args={[0.026, 0.026, 0.02, 10]} />
                <meshStandardMaterial color="#0F172A" roughness={0.6} />
              </mesh>
            </group>
          )),
        )}
        {/* 3 matte-charcoal trays (Top tray surface = 0.76 + 0.02 = 0.78m!) */}
        {[0.18, 0.48, 0.76].map((ty) => (
          <mesh key={ty} geometry={trolleyTrayGeom} position={[0, ty, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#1E293B" roughness={0.48} />
          </mesh>
        ))}
        {/* Middle tray clutter: Indonesian Talcum Powder Bottle ("BEDAK") & Towel */}
        <mesh position={[-0.14, 0.58, 0.02]} castShadow>
          <cylinderGeometry args={[0.036, 0.04, 0.15, 14]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
        <mesh position={[-0.14, 0.665, 0.02]}>
          <cylinderGeometry args={[0.022, 0.032, 0.025, 14]} />
          <meshStandardMaterial color="#2563EB" roughness={0.35} />
        </mesh>
        <mesh position={[0.12, 0.56, -0.02]} castShadow>
          <cylinderGeometry args={[0.042, 0.042, 0.12, 14]} />
          <meshStandardMaterial color="#0EA5E9" roughness={0.2} transparent opacity={0.85} />
        </mesh>
        {/* Bottom tray folded white towels */}
        <mesh geometry={towelGeom} position={[0, 0.22, 0]} castShadow>
          <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
        </mesh>
        <mesh geometry={towelGeom} position={[0, 0.265, 0]} castShadow>
          <meshStandardMaterial color="#E2E8F0" roughness={0.9} />
        </mesh>
      </group>

      {/* ===================================================================== */}
      {/* 7. DATA-DRIVEN HERO SURFACE PROPS (Anti-Floating Sockets)             */}
      {/* ===================================================================== */}
      {activeSurfaceProps.map((sp, idx) => {
        const slot = BARBER_SURFACE_SLOTS[sp.slot];
        if (!slot) return null;
        return (
          <SurfaceProp
            key={`${sp.slot}_${sp.prop}_${idx}`}
            prop={sp.prop}
            slotPosition={slot.pos}
            rotationY={sp.rotationY ?? slot.rotY}
            anim={sp.anim}
            framesIntoBeat={framesIntoBeat}
            frame={frame}
            fps={fps}
          />
        );
      })}
    </group>
  );
};
