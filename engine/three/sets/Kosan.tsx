import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type {
  ActorSlotId,
  CameraPresetId,
  KosanMonitorScreenSpec,
  LightingPresetId,
  StageState,
  SurfacePropSpec,
  SurfaceSlotId,
} from '../../schema/timeline.schema';
import type { CameraPresetConfig, SlotTransform } from './KasirMinimarket';
import { useRoundedBox } from '../geometry';
import {
  getKosanFabricPbr,
  getKosanFloorTilePbr,
  getKosanWallPlasterPbr,
  getKosanWoodPbr,
} from '../pbrTextures';
import { SurfaceProp } from '../Props';

// ============================================================================
// SEMANTIC ACTOR SLOTS FOR STAGE KOSAN (Studio 9:16 Scale: 6.4m x 3.45m x 6.8m)
// Creator-Desk Facing +Z gives 3.0m-4.8m unobstructed camera runway & rich 3-layer BG!
// ============================================================================
export const KOSAN_SLOTS: Partial<Record<ActorSlotId, SlotTransform>> = {
  // Primary hero sitting at study/PC creator desk facing into room (+Z)
  slot_kosan_desk: {
    position: [-0.22, 0, -1.58],
    rotationY: 0.06,
  },
  // Sitting on the low wooden pallet bed edge facing East-North (+X/-Z)
  slot_kosan_bed: {
    position: [-1.42, 0, 1.34],
    rotationY: Math.PI / 2 + 0.18,
  },
  // Standing on woven terracotta rug near window/bed north edge (zero overlap with 4th-wall & bed shots!)
  slot_kosan_center: {
    position: [-0.88, 0, 0.24],
    rotationY: 0.78,
  },
  // Counterpart (Ibu Kos / Teman Kos / Kurir) standing inside the open doorway
  slot_kosan_door: {
    position: [2.04, 0, 1.62],
    rotationY: -Math.PI / 2 - 0.32,
  },
  // Cross-world fallbacks
  depan_kasir: {
    position: [-0.22, 0, -1.58],
    rotationY: 0.06,
  },
  belakang_kasir: {
    position: [2.04, 0, 1.62],
    rotationY: -Math.PI / 2 - 0.32,
  },
  antrean_1: {
    position: [-1.42, 0, 1.34],
    rotationY: Math.PI / 2 + 0.18,
  },
  antrean_2: {
    position: [-0.88, 0, 0.24],
    rotationY: 0.78,
  },
};

// ============================================================================
// ANTI-FLOATING SURFACE SLOTS (Desk Top Y = 0.720m, Nightstand Y = 0.460m)
// Desk center at [-0.22, 0, -0.82], facing +Z (Raka sits on -Z side at -1.58)
// ============================================================================
export const KOSAN_DESK_TOP_Y = 0.72;
export const KOSAN_NIGHTSTAND_TOP_Y = 0.46;

export const KOSAN_SURFACE_SLOTS: Partial<
  Record<SurfaceSlotId, { pos: [number, number, number]; rotY: number }>
> = {
  kosan_desk_left: { pos: [0.34, KOSAN_DESK_TOP_Y, -0.78], rotY: -0.24 },
  kosan_desk_center: { pos: [-0.14, KOSAN_DESK_TOP_Y, -0.68], rotY: 0.06 },
  kosan_desk_right: { pos: [-0.48, KOSAN_DESK_TOP_Y, -0.66], rotY: 0.22 },
  kosan_desk_far_right: { pos: [0.58, KOSAN_DESK_TOP_Y, -0.96], rotY: -0.35 },
  kosan_nightstand: { pos: [-2.48, KOSAN_NIGHTSTAND_TOP_Y, 0.02], rotY: 0.28 },
  // Generic fallbacks mapped cleanly onto the study desk
  counter_left: { pos: [0.34, KOSAN_DESK_TOP_Y, -0.78], rotY: -0.24 },
  counter_center: { pos: [-0.14, KOSAN_DESK_TOP_Y, -0.68], rotY: 0.06 },
  counter_right: { pos: [-0.48, KOSAN_DESK_TOP_Y, -0.66], rotY: 0.22 },
  counter_far_left: { pos: [0.58, KOSAN_DESK_TOP_Y, -0.96], rotY: -0.35 },
  counter_far_right: { pos: [-0.72, KOSAN_DESK_TOP_Y, -0.78], rotY: 0.32 },
  table_hero_plate: { pos: [-0.14, KOSAN_DESK_TOP_Y, -0.68], rotY: 0.08 },
  table_hero_drink: { pos: [0.34, KOSAN_DESK_TOP_Y, -0.78], rotY: -0.2 },
  table_hero_cash: { pos: [0.58, KOSAN_DESK_TOP_Y, -0.96], rotY: -0.3 },
};

const DEFAULT_KOSAN_SURFACE_PROPS: SurfacePropSpec[] = [
  { slot: 'kosan_desk_left', prop: 'mug_kopi_kos' },
  { slot: 'kosan_desk_right', prop: 'cup_mie_instan' },
  { slot: 'kosan_desk_far_right', prop: 'kertas_tagihan_kos' },
  { slot: 'kosan_nightstand', prop: 'smartphone_loading' },
];

// ============================================================================
// 9:16 CALIBRATED NARRATIVE CAMERA PRESETS (2.9m - 5.2m Studio Distances)
// Room Interior: X in [-3.18, +3.18], Z in [-3.38, +3.38], Y in [0, 3.45]
// ============================================================================
export const KOSAN_CAMERAS: Partial<Record<CameraPresetId, CameraPresetConfig>> = {
  // Role 1: Full-room golden hour diorama establishing shot (dist ~4.9m)
  kosan_wide_establish: {
    position: [2.42, 2.38, 3.02],
    lookAt: [-0.48, 1.06, -0.45],
    dollyEndPosition: [2.28, 2.32, 2.86],
    dollyEndLookAt: [-0.48, 1.06, -0.45],
    fov: 50,
    fovEnd: 48,
    easing: 'outCubic',
  },
  // Role 2: 3/4 Hero Medium at Creator Desk (dist ~3.35m, FG desk+props, MG Raka, BG corkboard+shelf)
  kosan_hero_medium: {
    position: [1.18, 1.46, 1.48],
    lookAt: [-0.20, 1.10, -1.35],
    dollyEndPosition: [1.10, 1.44, 1.32],
    dollyEndLookAt: [-0.20, 1.10, -1.35],
    fov: 40,
    fovEnd: 38.5,
    easing: 'outCubic',
  },
  // Role 3: Expressive Hero Close-Up (dist ~2.92m, fov 29 -> crisp head+shoulders, headroom >= 350px)
  kosan_hero_closeup: {
    position: [0.68, 1.34, 1.24],
    lookAt: [-0.20, 1.24, -1.56],
    dollyEndPosition: [0.62, 1.33, 1.10],
    dollyEndLookAt: [-0.20, 1.24, -1.56],
    fov: 29,
    fovEnd: 27.5,
    easing: 'outCubic',
  },
  // Role 4: Counterpart Ibu Kos / Guest at Open Doorway 07 (dist ~3.25m, unobstructed!)
  kosan_door_counterpart: {
    position: [-1.02, 1.48, 2.48],
    lookAt: [2.04, 1.36, 1.62],
    dollyEndPosition: [-0.88, 1.46, 2.42],
    dollyEndLookAt: [2.04, 1.36, 1.62],
    fov: 38,
    fovEnd: 36.5,
    easing: 'outCubic',
  },
  // Role 5: Bed + Center Friends side-by-side with Glowing Golden Window & Fairy Lights behind (v5.0 clear of doorway!)
  kosan_bed_pressure: {
    position: [2.12, 1.56, 0.22],
    lookAt: [-1.18, 1.16, 0.80],
    dollyEndPosition: [2.00, 1.54, 0.18],
    dollyEndLookAt: [-1.18, 1.16, 0.80],
    orbitDeg: 3,
    fov: 50,
    fovEnd: 48,
    easing: 'outCubic',
  },
  // Role 6: Direct 4th-Wall Deadpan Stare right across desk into Raka's eyes (dist ~3.02m)
  kosan_fourth_wall_stare: {
    position: [-0.14, 1.26, 1.44],
    lookAt: [-0.22, 1.24, -1.58],
    dollyEndPosition: [-0.15, 1.26, 1.30],
    dollyEndLookAt: [-0.22, 1.24, -1.58],
    fov: 30,
    fovEnd: 28.5,
    disableRoll: true,
    easing: 'inOutSine',
  },
  // --- ALL 10 CORE SOP CINEMATIC CAMERA TECHNIQUES (CALIBRATED FOR 9:16) ---
  // Tech 1: Crash Pull-Out / Reverse Snap Hook (0-3s: FOV 21 -> 33 in 0.30s outExpo)
  kosan_hook_pullout: {
    position: [-0.08, 1.26, 0.56],
    lookAt: [-0.22, 1.24, -1.58],
    dollyEndPosition: [0.36, 1.32, 1.54],
    dollyEndLookAt: [-0.20, 1.16, -1.48],
    fov: 21,
    fovEnd: 33,
    disableRoll: true,
    rollRad: 0,
    easing: 'outExpo',
  },
  // Tech 2: Side-Low Macro Proof (SOP: 23-25deg diagonal low angle framing mug + tagihan + keyboard!)
  kosan_desk_macro: {
    position: [-0.62, 1.12, 0.52],
    lookAt: [0.36, 0.77, -0.84],
    dollyEndPosition: [-0.52, 1.08, 0.38],
    dollyEndLookAt: [0.36, 0.77, -0.84],
    fov: 25,
    fovEnd: 23.5,
    easing: 'outCubic',
  },
  // Tech 3: Dutch Angle Panic (SOP: rollRad 0.10-0.12 + FOV 28-29.5)
  kosan_dutch_panic: {
    position: [0.84, 1.36, 1.32],
    lookAt: [-0.22, 1.24, -1.58],
    dollyEndPosition: [0.74, 1.34, 1.18],
    dollyEndLookAt: [-0.22, 1.24, -1.58],
    fov: 29.5,
    fovEnd: 28,
    rollRad: 0.115,
    easing: 'outExpo',
  },
  // Tech 4: Low-Angle Authority / Ibu Kos Skakmat (Clean headroom for Replay-Trigger Card)
  kosan_low_angle_door: {
    position: [-0.92, 0.78, 2.58],
    lookAt: [2.04, 1.52, 1.62],
    dollyEndPosition: [-0.76, 0.80, 2.52],
    dollyEndLookAt: [2.04, 1.52, 1.62],
    fov: 37,
    fovEnd: 35,
    easing: 'outCubic',
  },
  // Tech 5: 4th-Wall Snap-Zoom Lock (SOP: 0-deg frontal snap 34 -> 26 in 0.22s, <=75% head cap!)
  kosan_fourth_wall_snap: {
    position: [-0.12, 1.26, 1.96],
    lookAt: [-0.22, 1.24, -1.58],
    fov: 34,
    fovEnd: 26,
    snapDurationSec: 0.22,
    postSnapCreep: 0.032,
    disableRoll: true,
    rollRad: 0,
    easing: 'outExpo',
  },
  // Tech 6: Vertigo / Hitchcock Dolly-Zoom (Physical pull-back 2.18m->3.80m + FOV 44->25.5)
  kosan_vertigo_panic: {
    position: [0.18, 1.30, 0.56],
    lookAt: [-0.22, 1.24, -1.58],
    dollyEndPosition: [0.56, 1.32, 2.14],
    dollyEndLookAt: [-0.22, 1.24, -1.58],
    fov: 44,
    fovEnd: 25.5,
    rollRad: 0.055,
    easing: 'outCubic',
  },
  // Tech 7: Vertical Tilt-Reveal (0.35s outExpo tilt drop from Raka's face -> mug + tagihan + keyboard!)
  kosan_vertical_tilt_reveal: {
    position: [0.32, 1.62, 0.88],
    lookAt: [-0.20, 1.32, -1.52],
    dollyEndPosition: [0.28, 1.54, 0.72],
    dollyEndLookAt: [0.24, 0.78, -0.84],
    fov: 35,
    fovEnd: 30,
    snapDurationSec: 0.35,
    postSnapCreep: 0.025,
    easing: 'outExpo',
  },
  // Tech 8A: Lateral Parallax Orbit around Hero Desk (SOP: orbitDeg 11deg)
  kosan_hero_orbit_smug: {
    position: [1.08, 1.44, 1.48],
    lookAt: [-0.20, 1.12, -1.35],
    dollyEndPosition: [1.02, 1.44, 1.36],
    dollyEndLookAt: [-0.20, 1.12, -1.35],
    orbitDeg: 11,
    fov: 39,
    fovEnd: 37.5,
    easing: 'outCubic',
  },
  // Tech 8B: Lateral Parallax Orbit revealing Golden Hour Window & Sunbeams (orbitDeg -11deg)
  kosan_window_golden: {
    position: [1.72, 1.46, 1.48],
    lookAt: [-1.85, 1.22, -0.62],
    dollyEndPosition: [1.62, 1.45, 1.36],
    dollyEndLookAt: [-1.85, 1.22, -0.62],
    orbitDeg: -11,
    fov: 44,
    fovEnd: 42,
    easing: 'outCubic',
  },
  // Tech 9: OTS behind Raka's left shoulder onto glowing PC Monitor (clear of chibi ear!)
  kosan_ots_desk_screen: {
    position: [1.42, 1.72, -2.18],
    lookAt: [-0.82, 1.02, -0.76],
    dollyEndPosition: [1.30, 1.68, -2.02],
    dollyEndLookAt: [-0.82, 1.02, -0.76],
    fov: 40,
    fovEnd: 38,
    easing: 'outCubic',
  },
  // Tech 10: First-Person POV Glance clear in front of Raka's eyes onto full Monitor & Noodle Cup
  kosan_pov_desk_glance: {
    position: [0.30, 1.24, -1.22],
    lookAt: [-0.88, 1.00, -0.74],
    dollyEndPosition: [0.22, 1.20, -1.14],
    dollyEndLookAt: [-0.80, 0.96, -0.72],
    fov: 52,
    fovEnd: 49,
    easing: 'outCubic',
  },
  // --- v4.2 QUICK EVIDENCE MONTAGE & WALL-SUSPENSE CAMERAS (ep-013+) ---
  // Evidence 1: Low side-medium framing glowing PC monitor + mechanical keyboard + screen glow (clear of Raka!)
  kosan_evidence_pc_glow: {
    position: [0.46, 1.06, -1.02],
    lookAt: [-0.76, 0.96, -0.76],
    dollyEndPosition: [0.34, 1.03, -0.96],
    dollyEndLookAt: [-0.78, 0.96, -0.75],
    fov: 48,
    fovEnd: 42,
    easing: 'outCubic',
  },
  // Evidence 2: Level/slight-low close-up into bright glowing architect desk lamp bulb + fairy lights BG
  kosan_evidence_desk_lamp: {
    position: [0.36, 0.94, 0.24],
    lookAt: [0.56, 1.12, -0.64],
    dollyEndPosition: [0.39, 0.96, 0.08],
    dollyEndLookAt: [0.56, 1.12, -0.64],
    fov: 36,
    fovEnd: 31,
    easing: 'outCubic',
  },
  // Evidence 3: Dynamic push-in directly onto spinning blue-blade standing electric fan
  kosan_evidence_fan_spin: {
    position: [-1.02, 1.18, 1.54],
    lookAt: [-2.18, 1.06, 2.86],
    dollyEndPosition: [-1.22, 1.15, 1.78],
    dollyEndLookAt: [-2.18, 1.06, 2.86],
    fov: 44,
    fovEnd: 38,
    easing: 'outCubic',
  },
  // Evidence 4: Low macro push-in onto loaded under-desk power strip with red switch & plugged cables
  kosan_evidence_power_strip: {
    position: [0.46, 0.34, 0.14],
    lookAt: [0.20, 0.08, -0.76],
    dollyEndPosition: [0.40, 0.28, -0.04],
    dollyEndLookAt: [0.20, 0.08, -0.76],
    fov: 36,
    fovEnd: 31,
    easing: 'outCubic',
  },
  // Suspense Cutaway: Quiet dark East divider wall & upper doorway corner (zero bed!)
  kosan_wall_door_silence: {
    position: [0.45, 1.42, 0.42],
    lookAt: [3.15, 1.76, 1.45],
    dollyEndPosition: [0.68, 1.44, 0.50],
    dollyEndLookAt: [3.15, 1.80, 1.48],
    fov: 40,
    fovEnd: 36,
    easing: 'inOutSine',
  },
  // --- v5.0 SOCIAL INTERACTION & TWO-SHOT CAMERAS (WARTEG DNA IN KOSAN) ---
  // Depth-stacked Two-Shot: Raka (slot_kosan_center, right FG) + Ibu Kos / Tamu (slot_kosan_door, left-center)
  kosan_two_shot_door: {
    position: [-2.75, 1.60, -1.65],
    lookAt: [0.65, 1.32, 0.95],
    dollyEndPosition: [-2.62, 1.58, -1.56],
    dollyEndLookAt: [0.65, 1.32, 0.95],
    fov: 50,
    fovEnd: 48,
    easing: 'outCubic',
  },
  // Clean 3/4 Front Two-Shot: Raka sitting at Desk + Teman Kos standing at Center (both faces 100% clear!)
  kosan_two_shot_desk_friend: {
    position: [1.46, 1.54, 3.08],
    lookAt: [-0.66, 1.24, -0.56],
    dollyEndPosition: [1.36, 1.52, 2.94],
    dollyEndLookAt: [-0.66, 1.24, -0.56],
    fov: 50,
    fovEnd: 48,
    easing: 'outCubic',
  },
  // OTS Hero -> Door: Clean right-edge OTS past Raka's shoulder onto Ibu Kos at open doorway (91% clear!)
  kosan_ots_hero_to_door: {
    position: [-0.26, 1.62, -3.12],
    lookAt: [2.00, 1.38, 1.60],
    dollyEndPosition: [-0.20, 1.60, -2.98],
    dollyEndLookAt: [2.00, 1.38, 1.60],
    fov: 42,
    fovEnd: 40,
    easing: 'outCubic',
  },
  // Reverse OTS Door -> Hero: Clean right-edge OTS past Ibu Kos onto Raka's expressive face & hands
  kosan_ots_door_to_hero: {
    position: [2.42, 1.56, 3.08],
    lookAt: [-0.22, 1.24, -1.58],
    dollyEndPosition: [2.32, 1.55, 2.94],
    dollyEndLookAt: [-0.22, 1.24, -1.58],
    fov: 35,
    fovEnd: 33,
    easing: 'outCubic',
  },
  // Tight Deadpan Close-Up on Ibu Kos / Tamu at Doorway (Warteg Ibu Skakmat equivalent, <=75% head cap)
  kosan_door_counterpart_tight: {
    position: [-0.58, 1.45, 0.78],
    lookAt: [2.04, 1.42, 1.62],
    dollyEndPosition: [-0.46, 1.45, 0.82],
    dollyEndLookAt: [2.04, 1.42, 1.62],
    fov: 29,
    fovEnd: 27.5,
    easing: 'outCubic',
  },
  // --- v7.1 CALIBRATED SAFE FRAMING PRESETS (ep-021+, derived from ep-020 verified overrides) ---
  // Safe 9:16 Hook Pull-Out: wider starting FOV (28->35) & safe distance so eyes/head never crop
  kosan_hook_pullout_safe: {
    position: [-0.1, 1.28, 1.15],
    lookAt: [-0.22, 1.22, -1.58],
    dollyEndPosition: [0.36, 1.32, 1.62],
    dollyEndLookAt: [-0.2, 1.16, -1.48],
    fov: 28,
    fovEnd: 35,
    disableRoll: true,
    rollRad: 0,
    easing: 'outExpo',
  },
  // Balanced Low-Angle Door Arrival: slight authority angle without extreme upward distortion
  kosan_low_angle_door_balanced: {
    position: [-0.95, 1.18, 2.38],
    lookAt: [2.04, 1.38, 1.62],
    dollyEndPosition: [-0.82, 1.18, 2.32],
    dollyEndLookAt: [2.04, 1.38, 1.62],
    fov: 37,
    fovEnd: 35,
    easing: 'outCubic',
  },
  // Door Counterpart Gesture Framing: pulled back (fov 35->33) so expressive hand poses (nunjuk) fit fully in 9:16
  kosan_door_counterpart_gesture: {
    position: [-0.88, 1.44, 1.12],
    lookAt: [2.04, 1.36, 1.62],
    dollyEndPosition: [-0.76, 1.44, 1.16],
    dollyEndLookAt: [2.04, 1.36, 1.62],
    fov: 35,
    fovEnd: 33,
    easing: 'outCubic',
  },
  // Clean 9:16 Monitor Screen Proof: positioned in front of Raka's head (+X/-Z side) so chibi head never blocks monitorScreen chat text
  kosan_monitor_screen_clean: {
    position: [0.16, 1.12, -1.18],
    lookAt: [-0.86, 1.02, -0.74],
    dollyEndPosition: [0.06, 1.1, -1.14],
    dollyEndLookAt: [-0.86, 1.02, -0.74],
    fov: 52,
    fovEnd: 48,
    easing: 'outCubic',
  },
  // Desk Cup Mie & Studio Speaker Macro: frames -X desk side (kosan_desk_right cup_mie_instan + studio monitor speaker)
  kosan_desk_cup_speaker: {
    position: [0.22, 1.14, -0.32],
    lookAt: [-0.68, 0.82, -0.82],
    dollyEndPosition: [0.12, 1.12, -0.38],
    dollyEndLookAt: [-0.72, 0.82, -0.86],
    fov: 42,
    fovEnd: 38,
    easing: 'outCubic',
  },
};

// ============================================================================
// HIGH-RESOLUTION PROCEDURAL CANVAS GRAPHICS (Monitor, Corkboard, Calendar, Door)
// ============================================================================

function createMonitorScreenTexture(spec?: KosanMonitorScreenSpec | null): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 450;
  const ctx = c.getContext('2d');
  if (ctx) {
    const headerTime = spec?.headerTime ?? 'KOSAN-OS  •  SORE 16:48 WIB';
    const wifiStatus = spec?.wifiStatus ?? 'WiFi Kos: 1 Bar   🔋 18%';
    const fileName = spec?.fileName ?? 'budget_tanggal_tua.xlsx';
    const balanceLabel = spec?.balanceLabel ?? 'SISA SALDO REKENING (TGL 27)';
    const balanceValue = spec?.balanceValue ?? 'Rp 47.500';
    const rows: [string, string, string][] = spec?.rows
      ? spec.rows.map((r) => [r.label, r.value, r.color ?? '#CBD5E1'])
      : [
          ['Sewa Kos Kamar 07', '-Rp 1.250.000', '#F87171'],
          ['Token Listrik (Bunyi Tit-Tit)', '-Rp 100.000', '#FBBF24'],
          ['Kopi Susu "Biar Fokus"', '-Rp 285.000', '#FBBF24'],
          ['Stok Mie Instan 1 Dus', '-Rp 118.000', '#34D399'],
        ];
    const highlightIdx = spec?.highlightRowIndex;
    const chatSender = spec?.chatSender ?? 'Ibu Kos Hj. Rohmah';
    const chatLines = spec?.chatLines ?? [
      'Dek Raka, besok tgl 5 ya',
      'jangan lupa uang kos 🙏',
    ];
    const chatStatus = spec?.chatStatus ?? 'Raka sedang mengetik...';
    const musicTitle = spec?.musicTitle ?? 'Lo-Fi Sore Rantau';
    const musicSubtitle = spec?.musicSubtitle ?? 'Playlist Biar Kuat';

    const bg = ctx.createLinearGradient(0, 0, 768, 450);
    bg.addColorStop(0, '#0F172A');
    bg.addColorStop(0.55, '#1E293B');
    bg.addColorStop(1, '#2B2233');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 768, 450);

    // Top OS status bar
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.fillRect(0, 0, 768, 28);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 13px sans-serif';
    ctx.fillText(headerTime, 18, 19);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#38BDF8';
    ctx.fillText(wifiStatus, 750, 19);
    ctx.textAlign = 'left';

    // Window 1 (Left): Budget Bulanan Spreadsheet
    ctx.fillStyle = '#141D2F';
    ctx.fillRect(24, 46, 430, 344);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 46, 430, 344);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(24, 46, 430, 32);
    ['#EF4444', '#F59E0B', '#10B981'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(42 + i * 16, 62, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '800 14px sans-serif';
    ctx.fillText(fileName, 98, 67);

    // Big Balance Hero Box
    ctx.fillStyle = '#2A161A';
    ctx.fillRect(42, 94, 394, 86);
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 94, 394, 86);
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '700 14px sans-serif';
    ctx.fillText(balanceLabel, 58, 118);
    ctx.fillStyle = '#FEF2F2';
    ctx.font = '900 38px sans-serif';
    ctx.fillText(balanceValue, 58, 164);

    const rowStep = rows.length >= 5 ? 36 : 40;
    const rowHeight = rows.length >= 5 ? 30 : 32;
    rows.forEach(([label, val, col], idx) => {
      const y = 212 + idx * rowStep;
      const isHighlighted = highlightIdx === idx;
      ctx.fillStyle = isHighlighted
        ? 'rgba(56, 189, 248, 0.24)'
        : idx % 2 === 0
          ? 'rgba(30,41,59,0.6)'
          : 'rgba(15,23,42,0.4)';
      ctx.fillRect(42, y - 22, 394, rowHeight);
      if (isHighlighted) {
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(42, y - 22, 394, rowHeight);
      }
      ctx.fillStyle = isHighlighted ? '#F8FAFC' : '#CBD5E1';
      ctx.font = isHighlighted ? '800 15px sans-serif' : '600 15px sans-serif';
      ctx.fillText(label, 54, y);
      ctx.fillStyle = col;
      ctx.textAlign = 'right';
      ctx.font = '800 15px sans-serif';
      ctx.fillText(val, 424, y);
      ctx.textAlign = 'left';
    });

    // Window 2 (Right): Floating Chat Notification from Ibu Kos
    ctx.fillStyle = '#0F2520';
    ctx.fillRect(474, 58, 270, 210);
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 2;
    ctx.strokeRect(474, 58, 270, 210);
    ctx.fillStyle = '#065F46';
    ctx.fillRect(474, 58, 270, 38);
    ctx.fillStyle = '#ECFDF5';
    ctx.font = '800 16px sans-serif';
    ctx.fillText(chatSender, 490, 83);

    const bubbleH = chatLines.length >= 3 ? 82 : 68;
    ctx.fillStyle = '#1E3A34';
    ctx.fillRect(488, 108, 240, bubbleH);
    ctx.fillStyle = '#F0FDF4';
    ctx.font = '600 14px sans-serif';
    chatLines.forEach((line, lIdx) => {
      ctx.fillText(line, 498, 130 + lIdx * 23);
    });

    ctx.fillStyle = '#334155';
    ctx.fillRect(520, 204, 208, 40);
    ctx.fillStyle = '#94A3B8';
    ctx.font = 'italic 14px sans-serif';
    ctx.fillText(chatStatus, 534, 229);

    // Music player widget
    ctx.fillStyle = '#1E1B2E';
    ctx.fillRect(474, 286, 270, 104);
    ctx.strokeStyle = '#6366F1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(474, 286, 270, 104);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(490, 302, 56, 56);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 15px sans-serif';
    ctx.fillText(musicTitle, 560, 324);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 13px sans-serif';
    ctx.fillText(musicSubtitle, 560, 346);
    ctx.fillStyle = '#334155';
    ctx.fillRect(490, 372, 238, 6);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(490, 372, 152, 6);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(190, 408, 388, 32);
    ['#38BDF8', '#10B981', '#F59E0B', '#EC4899', '#A855F7', '#EF4444'].forEach((cHex, i) => {
      ctx.fillStyle = cHex;
      ctx.fillRect(216 + i * 58, 415, 20, 18);
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createCorkboardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 340;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#B88352';
    ctx.fillRect(0, 0, 512, 340);
    for (let i = 0; i < 2400; i++) {
      const x = (i * 73) % 512;
      const y = (i * 137 + Math.floor(i / 50) * 19) % 340;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(84, 52, 26, 0.25)' : 'rgba(232, 186, 134, 0.22)';
      ctx.fillRect(x, y, 3 + (i % 4), 2 + (i % 3));
    }

    // Sticky note 1 (Yellow)
    ctx.save();
    ctx.translate(42, 36);
    ctx.rotate(-0.05);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(4, 5, 134, 128);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(0, 0, 134, 128);
    ctx.fillStyle = '#B91C1C';
    ctx.font = '900 18px sans-serif';
    ctx.fillText('INGAT!!', 14, 32);
    ctx.fillStyle = '#1E293B';
    ctx.font = '700 15px sans-serif';
    ctx.fillText('• Bayar Kos Tgl 5', 12, 60);
    ctx.fillText('• Isi Galon', 12, 84);
    ctx.fillText('• Jangan Jajan', 12, 108);
    ctx.restore();

    // Sticky note 2 (Mint)
    ctx.save();
    ctx.translate(202, 44);
    ctx.rotate(0.06);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(4, 5, 132, 118);
    ctx.fillStyle = '#BBF7D0';
    ctx.fillRect(0, 0, 132, 118);
    ctx.fillStyle = '#065F46';
    ctx.font = '900 16px sans-serif';
    ctx.fillText('TARGET BULAN INI', 8, 28);
    ctx.fillStyle = '#1E293B';
    ctx.font = '700 14px sans-serif';
    ctx.fillText('1. Nabung 500rb', 10, 56);
    ctx.fillText('2. Tidur < jam 11', 10, 80);
    ctx.fillStyle = '#DC2626';
    ctx.fillText('(Wacana doang)', 10, 104);
    ctx.restore();

    // Polaroid Photo
    ctx.save();
    ctx.translate(362, 34);
    ctx.rotate(-0.04);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(4, 5, 114, 140);
    ctx.fillStyle = '#FAF8F5';
    ctx.fillRect(0, 0, 114, 140);
    const pg = ctx.createLinearGradient(10, 12, 10, 104);
    pg.addColorStop(0, '#F97316');
    pg.addColorStop(0.55, '#FDBA74');
    pg.addColorStop(1, '#334155');
    ctx.fillStyle = pg;
    ctx.fillRect(10, 12, 94, 92);
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.moveTo(10, 104);
    ctx.lineTo(44, 62);
    ctx.lineTo(74, 88);
    ctx.lineTo(94, 68);
    ctx.lineTo(104, 104);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.font = 'italic 700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Pulang Kampung', 57, 126);
    ctx.textAlign = 'left';
    ctx.restore();

    // Taped Receipt
    ctx.save();
    ctx.translate(64, 186);
    ctx.rotate(0.03);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, 110, 126);
    ctx.fillStyle = '#334155';
    ctx.font = '800 12px monospace';
    ctx.fillText('STRUK KOPI', 16, 22);
    ctx.fillStyle = '#64748B';
    ctx.font = '600 11px monospace';
    ctx.fillText('Es Kopi   18K', 10, 44);
    ctx.fillText('Oat Milk +10K', 10, 62);
    ctx.fillText('-------------', 10, 78);
    ctx.fillStyle = '#DC2626';
    ctx.font = '900 13px monospace';
    ctx.fillText('TOTAL    28K', 10, 98);
    ctx.restore();

    // Pink WiFi Note
    ctx.save();
    ctx.translate(226, 184);
    ctx.rotate(-0.04);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(4, 5, 168, 114);
    ctx.fillStyle = '#FBCFE8';
    ctx.fillRect(0, 0, 168, 114);
    ctx.fillStyle = '#9D174D';
    ctx.font = '900 16px sans-serif';
    ctx.fillText('WIFI KOS LT.2', 14, 30);
    ctx.fillStyle = '#1E293B';
    ctx.font = '700 14px monospace';
    ctx.fillText('Pass: bayartepat', 14, 58);
    ctx.fillText('waktu2026!', 14, 80);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createCalendarTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 420;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FAF5EC';
    ctx.fillRect(0, 0, 320, 420);
    ctx.fillStyle = '#C83E32';
    ctx.fillRect(0, 0, 320, 86);
    ctx.fillStyle = '#FFFDF8';
    ctx.font = '900 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DESEMBER', 160, 46);
    ctx.fillStyle = '#FDE68A';
    ctx.font = '700 16px sans-serif';
    ctx.fillText('MODE BERTAHAN HIDUP', 160, 72);

    const days = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
    ctx.font = '800 16px sans-serif';
    days.forEach((d, i) => {
      ctx.fillStyle = i === 0 ? '#DC2626' : '#475569';
      ctx.fillText(d, 34 + i * 42, 122);
    });
    ctx.font = '700 19px sans-serif';
    for (let day = 1; day <= 31; day++) {
      const col = (day + 1) % 7;
      const row = Math.floor((day + 1) / 7);
      const cx = 34 + col * 42;
      const cy = 160 + row * 48;
      ctx.fillStyle = col === 0 ? '#DC2626' : '#1E293B';
      ctx.fillText(String(day), cx, cy);

      if (day === 5) {
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy - 6, 17, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (day === 25) {
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy - 6, 17, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#DC2626';
    ctx.font = '800 13px sans-serif';
    ctx.fillText('⭕ TGL 5: BAYAR KOS   ⭕ TGL 25: GAJIAN', 160, 404);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createEditorialPosterTexture(variant: 'kopi' | 'sunset'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 440;
  const ctx = c.getContext('2d');
  if (ctx) {
    if (variant === 'kopi') {
      ctx.fillStyle = '#F5ECD8';
      ctx.fillRect(0, 0, 320, 440);
      ctx.strokeStyle = '#2B4238';
      ctx.lineWidth = 10;
      ctx.strokeRect(18, 18, 284, 404);
      ctx.fillStyle = '#D96B43';
      ctx.beginPath();
      ctx.arc(160, 178, 86, Math.PI, 0);
      ctx.lineTo(246, 260);
      ctx.lineTo(74, 260);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1E2D27';
      ctx.fillRect(114, 178, 92, 68);
      ctx.fillStyle = '#F5ECD8';
      ctx.fillRect(126, 190, 68, 10);
      ctx.fillStyle = '#1E2D27';
      ctx.font = '900 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KOPI & SKRIPSI', 160, 326);
      ctx.fillStyle = '#8C4A2F';
      ctx.font = '700 16px sans-serif';
      ctx.fillText('SURVIVAL KIT ANAK RANTAU', 160, 358);
    } else {
      ctx.fillStyle = '#1D3238';
      ctx.fillRect(0, 0, 320, 440);
      ctx.strokeStyle = '#E5B278';
      ctx.lineWidth = 8;
      ctx.strokeRect(16, 16, 288, 408);
      ctx.fillStyle = '#F59E56';
      ctx.beginPath();
      ctx.arc(160, 166, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#C85A38';
      ctx.fillRect(36, 186, 248, 34);
      ctx.fillStyle = '#2A4E52';
      ctx.fillRect(36, 220, 248, 44);
      ctx.fillStyle = '#FAF2E1';
      ctx.font = '900 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SENJA DI KOSAN', 160, 322);
      ctx.fillStyle = '#E5B278';
      ctx.font = '700 15px sans-serif';
      ctx.fillText('JAKARTA  •  KAMAR 07', 160, 354);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createDoorNoticeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FEFCE8';
    ctx.fillRect(0, 0, 256, 320);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(0, 0, 256, 62);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TATA TERTIB', 128, 40);
    ctx.fillStyle = '#1E293B';
    ctx.font = '800 18px sans-serif';
    ctx.fillText('1. BAYAR KOS TGL 5', 128, 108);
    ctx.fillText('2. MATIKAN AC/LAMPU', 128, 148);
    ctx.fillText('3. TAMU MAX 22.00', 128, 188);
    ctx.fillText('4. JAGA KEBERSIHAN', 128, 228);
    ctx.fillStyle = '#B91C1C';
    ctx.font = '900 16px sans-serif';
    ctx.fillText('— IBU KOS —', 128, 286);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNoodleBoxTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#C99B63';
    ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(14, 18, 228, 56);
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MIE RANTAU', 128, 56);
    ctx.fillStyle = '#166534';
    ctx.fillRect(14, 84, 228, 34);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 18px sans-serif';
    ctx.fillText('GORENG SPESIAL • 40 PCS', 128, 108);
    ctx.fillStyle = '#5C3A1E';
    ctx.font = '700 15px sans-serif';
    ctx.fillText('STOK TANGGAL TUA', 128, 156);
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
    vg.addColorStop(0, 'rgba(255, 198, 120, 0.44)');
    vg.addColorStop(0.35, 'rgba(255, 184, 102, 0.22)');
    vg.addColorStop(1, 'rgba(255, 170, 90, 0)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 128, 256);

    ctx.globalCompositeOperation = 'destination-in';
    const hg = ctx.createLinearGradient(0, 0, 128, 0);
    hg.addColorStop(0, 'rgba(0,0,0,0)');
    hg.addColorStop(0.22, 'rgba(0,0,0,1)');
    hg.addColorStop(0.78, 'rgba(0,0,0,1)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, 128, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createExteriorSkyTexture(isNight: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    if (isNight) {
      g.addColorStop(0, '#091124');
      g.addColorStop(0.55, '#172546');
      g.addColorStop(1, '#2B3A61');
    } else {
      g.addColorStop(0, '#4E82B8');
      g.addColorStop(0.38, '#E49B68');
      g.addColorStop(0.68, '#FFB56B');
      g.addColorStop(1, '#FFE4AE');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    if (isNight) {
      for (let i = 0; i < 42; i++) {
        const sx = (i * 89 + 23) % 490;
        const sy = (i * 53 + 17) % 280;
        ctx.fillStyle = `rgba(226, 240, 255, ${0.4 + (i % 5) * 0.14})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.2 + (i % 2) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(170, 130, 26, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const sun = ctx.createRadialGradient(240, 265, 10, 240, 265, 165);
      sun.addColorStop(0, 'rgba(255, 252, 232, 1)');
      sun.addColorStop(0.24, 'rgba(255, 214, 136, 0.88)');
      sun.addColorStop(1, 'rgba(255, 165, 86, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, 512, 512);

      ctx.fillStyle = 'rgba(255, 232, 198, 0.55)';
      ctx.beginPath();
      ctx.ellipse(120, 160, 92, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(370, 200, 110, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// PROCEDURAL CURVES & SCATTER CONFIGS
// ============================================================================

// Warm fairy lights draped across the North accent wall behind Raka!
const FAIRY_NORTH_POINTS: [number, number, number][] = [
  [-1.68, 2.38, -3.28],
  [-0.96, 2.12, -3.28],
  [-0.22, 2.04, -3.28],
  [0.54, 2.14, -3.28],
  [1.26, 2.40, -3.28],
];

// Second fairy light strand draped gently along the West wall above the bed!
const FAIRY_WEST_POINTS: [number, number, number][] = [
  [-3.10, 2.18, 0.35],
  [-3.10, 1.92, 0.96],
  [-3.10, 1.86, 1.56],
  [-3.10, 2.12, 2.18],
];

const DUST_MOTES: { pos: [number, number, number]; speed: number; phase: number; size: number }[] =
  Array.from({ length: 28 }, (_, i) => ({
    pos: [
      -2.45 + ((i * 37) % 100) * 0.032,
      0.62 + ((i * 53) % 100) * 0.017,
      -1.65 + ((i * 71) % 100) * 0.028,
    ],
    speed: 0.32 + (i % 5) * 0.11,
    phase: i * 1.17,
    size: 0.0085 + (i % 3) * 0.0035,
  }));

const SHELF_BOOKS: {
  x: number;
  w: number;
  h: number;
  d: number;
  color: string;
  tiltZ?: number;
}[] = [
  { x: -0.78, w: 0.042, h: 0.24, d: 0.18, color: '#2B4C59' },
  { x: -0.728, w: 0.052, h: 0.28, d: 0.19, color: '#C85A38' },
  { x: -0.672, w: 0.036, h: 0.21, d: 0.17, color: '#E5B25D' },
  { x: -0.622, w: 0.048, h: 0.26, d: 0.18, color: '#335C49' },
  { x: -0.562, w: 0.04, h: 0.22, d: 0.17, color: '#64748B', tiltZ: -0.18 },
  { x: 0.22, w: 0.044, h: 0.23, d: 0.18, color: '#9A3412' },
  { x: 0.275, w: 0.052, h: 0.27, d: 0.19, color: '#1E3A5F' },
  { x: 0.338, w: 0.038, h: 0.20, d: 0.17, color: '#D4A373', tiltZ: -0.14 },
];

// ============================================================================
// MAIN STAGE KOSAN 3D COMPONENT (6.4m x 3.45m x 6.8m Golden Hour Studio Diorama)
// ============================================================================
export interface KosanSetProps {
  stageState?: StageState;
  lighting?: LightingPresetId;
  framesIntoBeat: number;
  frame: number;
  fps: number;
}

export const KosanSet: React.FC<KosanSetProps> = ({
  stageState,
  lighting = 'golden_hour_kosan',
  framesIntoBeat,
  frame,
  fps,
}) => {
  const t = frame / fps;
  const isNight = lighting === 'night_kosan' || Boolean(stageState?.nightMode);
  const electricFlickerFactor = stageState?.electricFlicker
    ? frame % 17 === 0 || frame % 23 === 11 || frame % 31 === 4
      ? 0.44
      : 0.92 + 0.08 * Math.sin(frame * 1.9)
    : 1.0;

  // Synchronized multi-map PBR textures (cached globally)
  const floorPbr = useMemo(() => getKosanFloorTilePbr(7.5, 8.0), []);
  const wallNorthPbr = useMemo(() => getKosanWallPlasterPbr('#637468', 1, 1, true), []);
  const wallCreamPbr = useMemo(() => getKosanWallPlasterPbr('#EBE1D1', 1, 1, true), []);
  const teakPbr = useMemo(() => getKosanWoodPbr('teak', 1.4, 1.4), []);
  const oakPbr = useMemo(() => getKosanWoodPbr('oak', 1.5, 1.5), []);
  const walnutPbr = useMemo(() => getKosanWoodPbr('walnut', 1.2, 1.2), []);
  const linenPbr = useMemo(() => getKosanFabricPbr('#F2EAD9', '#DFD3BC', 'linen', 3, 3), []);
  const blanketPbr = useMemo(
    () => getKosanFabricPbr('#C96846', '#F2DEC1', 'striped_blanket', 2, 2),
    [],
  );
  const rugPbr = useMemo(
    () => getKosanFabricPbr('#C8724B', '#F0D9B5', 'woven_rug', 2.8, 2.4),
    [],
  );
  const chairFabricPbr = useMemo(
    () => getKosanFabricPbr('#2C3B4E', '#3D5068', 'linen', 2, 2),
    [],
  );

  // High-res custom narrative canvas textures
  const monitorSpecKey = JSON.stringify(stageState?.monitorScreen ?? null);
  const monitorTex = useMemo(
    () => createMonitorScreenTexture(stageState?.monitorScreen),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [monitorSpecKey],
  );
  const corkTex = useMemo(() => createCorkboardTexture(), []);
  const calendarTex = useMemo(() => createCalendarTexture(), []);
  const posterKopiTex = useMemo(() => createEditorialPosterTexture('kopi'), []);
  const posterSunsetTex = useMemo(() => createEditorialPosterTexture('sunset'), []);
  const doorNoticeTex = useMemo(() => createDoorNoticeTexture(), []);
  const noodleBoxTex = useMemo(() => createNoodleBoxTexture(), []);
  const shadowTex = useMemo(() => createSoftShadowTex(0.52), []);
  const sunbeamTex = useMemo(() => createSunbeamGradientTex(), []);
  const skyDayTex = useMemo(() => createExteriorSkyTexture(false), []);
  const skyNightTex = useMemo(() => createExteriorSkyTexture(true), []);

  // Curved TubeGeometries
  const fairyNorthGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      FAIRY_NORTH_POINTS.map((p) => new THREE.Vector3(...p)),
    );
    return new THREE.TubeGeometry(curve, 36, 0.005, 6, false);
  }, []);

  const fairyNorthBulbs = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      FAIRY_NORTH_POINTS.map((p) => new THREE.Vector3(...p)),
    );
    return Array.from({ length: 13 }, (_, i) => {
      const pt = curve.getPoint((i + 0.5) / 13);
      return [pt.x, pt.y - 0.024, pt.z + 0.02] as [number, number, number];
    });
  }, []);

  const fairyWestGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      FAIRY_WEST_POINTS.map((p) => new THREE.Vector3(...p)),
    );
    return new THREE.TubeGeometry(curve, 28, 0.005, 6, false);
  }, []);

  const fairyWestBulbs = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      FAIRY_WEST_POINTS.map((p) => new THREE.Vector3(...p)),
    );
    return Array.from({ length: 9 }, (_, i) => {
      const pt = curve.getPoint((i + 0.5) / 9);
      return [pt.x + 0.02, pt.y - 0.024, pt.z] as [number, number, number];
    });
  }, []);

  const extWireGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.35, 2.85, -3.4),
      new THREE.Vector3(-4.5, 2.38, -0.8),
      new THREE.Vector3(-4.35, 2.75, 2.4),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.009, 6, false);
  }, []);

  const pothosVineGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.06, 0.05),
      new THREE.Vector3(0.06, -0.06, 0.10),
      new THREE.Vector3(0.02, -0.22, 0.11),
      new THREE.Vector3(0.07, -0.38, 0.09),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.0055, 6, false);
  }, []);

  useEffect(() => {
    return () => {
      monitorTex.dispose();
    };
  }, [monitorTex]);

  useEffect(() => {
    return () => {
      corkTex.dispose();
      calendarTex.dispose();
      posterKopiTex.dispose();
      posterSunsetTex.dispose();
      doorNoticeTex.dispose();
      noodleBoxTex.dispose();
      shadowTex.dispose();
      sunbeamTex.dispose();
      skyDayTex.dispose();
      skyNightTex.dispose();
      fairyNorthGeo.dispose();
      fairyWestGeo.dispose();
      extWireGeo.dispose();
      pothosVineGeo.dispose();
    };
  }, [
    corkTex,
    calendarTex,
    posterKopiTex,
    posterSunsetTex,
    doorNoticeTex,
    noodleBoxTex,
    shadowTex,
    sunbeamTex,
    skyDayTex,
    skyNightTex,
    fairyNorthGeo,
    fairyWestGeo,
    extWireGeo,
    pothosVineGeo,
  ]);

  // Tactile Beveled Geometries
  const deskTopGeom = useRoundedBox(1.82, 0.048, 0.80, 4, 0.015);
  const mattressGeom = useRoundedBox(1.26, 0.17, 2.08, 4, 0.048);
  const blanketGeom = useRoundedBox(1.29, 0.10, 1.12, 4, 0.038);
  const pillowGeom = useRoundedBox(0.50, 0.14, 0.32, 4, 0.054);
  const chairSeatGeom = useRoundedBox(0.48, 0.068, 0.46, 4, 0.024);
  const chairBackGeom = useRoundedBox(0.46, 0.34, 0.055, 4, 0.02);
  const wardrobeBodyGeom = useRoundedBox(1.06, 2.12, 0.62, 3, 0.02);
  const suitcaseGeom = useRoundedBox(0.56, 0.26, 0.36, 4, 0.03);
  const dispenserBodyGeom = useRoundedBox(0.38, 0.94, 0.38, 3, 0.024);
  const acUnitGeom = useRoundedBox(0.96, 0.28, 0.22, 3, 0.028);
  const speakerGeom = useRoundedBox(0.11, 0.17, 0.12, 3, 0.016);

  // Live animations
  const doorState = stageState?.doorState ?? 'open';
  const doorProgress = Math.min(1, framesIntoBeat / Math.max(1, Math.round(fps * 0.48)));
  const doorAngle =
    doorState === 'closed'
      ? 0
      : doorState === 'opening'
        ? 1.08 * (1 - Math.pow(1 - doorProgress, 3))
        : 1.08;

  const fanBladeRot = t * 18.0;
  const fanOscillate = Math.sin(t * 0.85) * 0.42;
  const curtainBreeze = Math.sin(t * 1.15) * 0.022;
  const treeSway = Math.sin(t * 0.75) * 0.04;

  const surfaceProps = stageState?.surfaceProps ?? DEFAULT_KOSAN_SURFACE_PROPS;
  const wallNormalScale = useMemo(() => new THREE.Vector2(0.55, 0.55), []);
  const woodNormalScale = useMemo(() => new THREE.Vector2(0.75, 0.75), []);
  const floorNormalScale = useMemo(() => new THREE.Vector2(0.88, 0.88), []);
  const fabricNormalScale = useMemo(() => new THREE.Vector2(0.9, 0.9), []);

  return (
    <group>
      {/* ===================================================================== */}
      {/* 1. ARCHITECTURAL SHELL (6.4m x 3.45m x 6.8m Studio Diorama)           */}
      {/* ===================================================================== */}

      {/* Floor (6.44m x 6.84m) — Warm Glazed Terrazzo Ceramic Tile PBR */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.44, 6.84]} />
        <meshPhysicalMaterial
          map={floorPbr?.map}
          normalMap={floorPbr?.normalMap}
          normalScale={floorNormalScale}
          roughnessMap={floorPbr?.roughnessMap}
          roughness={1.0}
          metalness={0.02}
          clearcoat={0.28}
          clearcoatRoughness={0.24}
        />
      </mesh>

      {/* Ceiling & Crown Cornice (Y = 3.45m) */}
      <mesh position={[0, 3.45, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6.44, 6.84]} />
        <meshStandardMaterial color="#F1EAE0" roughness={0.94} />
      </mesh>
      {[
        { pos: [0, 3.40, -3.35] as [number, number, number], size: [6.42, 0.08, 0.08] as [number, number, number] },
        { pos: [0, 3.40, 3.35] as [number, number, number], size: [6.42, 0.08, 0.08] as [number, number, number] },
        { pos: [-3.15, 3.40, 0] as [number, number, number], size: [0.08, 0.08, 6.8] as [number, number, number] },
        { pos: [3.15, 3.40, 0] as [number, number, number], size: [0.08, 0.08, 6.8] as [number, number, number] },
      ].map((c, idx) => (
        <mesh key={`crown_${idx}`} position={c.pos} receiveShadow>
          <boxGeometry args={c.size} />
          <meshStandardMaterial color="#E5DCCB" roughness={0.82} />
        </mesh>
      ))}

      {/* NORTH ACCENT WALL (Z = -3.40m) — Muted Sage-Olive Plaster */}
      <mesh position={[0, 1.725, -3.40]} receiveShadow>
        <boxGeometry args={[6.44, 3.45, 0.10]} />
        <meshStandardMaterial
          map={wallNorthPbr?.map}
          normalMap={wallNorthPbr?.normalMap}
          normalScale={wallNormalScale}
          roughnessMap={wallNorthPbr?.roughnessMap}
          roughness={1.0}
        />
      </mesh>

      {/* SOUTH WALL (Z = +3.40m) — Warm Cream Plaster */}
      <mesh position={[0, 1.725, 3.40]} receiveShadow>
        <boxGeometry args={[6.44, 3.45, 0.10]} />
        <meshStandardMaterial
          map={wallCreamPbr?.map}
          normalMap={wallCreamPbr?.normalMap}
          normalScale={wallNormalScale}
          roughnessMap={wallCreamPbr?.roughnessMap}
          roughness={1.0}
        />
      </mesh>

      {/* WEST WALL (X = -3.20m) — 4 Solid Segments Forming Large Recessed Window! */}
      {/* Window Opening: Z in [-1.95, +0.25] (width 2.20m), Y in [0.94, 2.48] (height 1.54m) */}
      <group position={[-3.20, 0, 0]}>
        {/* Below Window Sill (Y: 0..0.94) */}
        <mesh position={[0, 0.47, -0.85]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 0.94, 2.22]} />
          <meshStandardMaterial
            map={wallCreamPbr?.map}
            normalMap={wallCreamPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallCreamPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
        {/* Above Window Header (Y: 2.48..3.45) */}
        <mesh position={[0, 2.965, -0.85]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 0.97, 2.22]} />
          <meshStandardMaterial
            map={wallCreamPbr?.map}
            normalMap={wallCreamPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallCreamPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
        {/* North Wall Pillar (Z: -3.42..-1.95) */}
        <mesh position={[0, 1.725, -2.685]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 3.45, 1.47]} />
          <meshStandardMaterial
            map={wallCreamPbr?.map}
            normalMap={wallCreamPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallCreamPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
        {/* South Wall Pillar (Z: +0.25..+3.42) */}
        <mesh position={[0, 1.725, 1.835]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 3.45, 3.17]} />
          <meshStandardMaterial
            map={wallCreamPbr?.map}
            normalMap={wallCreamPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallCreamPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
      </group>

      {/* EAST WALL (X = +3.20m) — 3 Solid Segments Forming Recessed Doorway Cutout! */}
      {/* Doorway Opening: Z in [+1.15, +2.15] (width 1.00m), Y in [0, 2.22] */}
      <group position={[3.20, 0, 0]}>
        <mesh position={[0, 1.725, -1.135]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 3.45, 4.57]} />
          <meshStandardMaterial
            map={wallCreamPbr?.map}
            normalMap={wallCreamPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallCreamPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
        <mesh position={[0, 1.725, 2.785]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 3.45, 1.27]} />
          <meshStandardMaterial
            map={wallCreamPbr?.map}
            normalMap={wallCreamPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallCreamPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
        <mesh position={[0, 2.835, 1.65]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 1.23, 1.00]} />
          <meshStandardMaterial
            map={wallCreamPbr?.map}
            normalMap={wallCreamPbr?.normalMap}
            normalScale={wallNormalScale}
            roughnessMap={wallCreamPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
      </group>

      {/* Wooden Baseboards / Plint Dinding */}
      {[
        { pos: [0, 0.06, -3.34] as [number, number, number], size: [6.36, 0.12, 0.028] as [number, number, number] },
        { pos: [0, 0.06, 3.34] as [number, number, number], size: [6.36, 0.12, 0.028] as [number, number, number] },
        { pos: [-3.10, 0.06, 0] as [number, number, number], size: [0.028, 0.12, 6.72] as [number, number, number] },
        { pos: [3.10, 0.06, -1.13] as [number, number, number], size: [0.028, 0.12, 4.54] as [number, number, number] },
        { pos: [3.10, 0.06, 2.78] as [number, number, number], size: [0.028, 0.12, 1.24] as [number, number, number] },
      ].map((b, idx) => (
        <mesh key={`plint_${idx}`} position={b.pos} receiveShadow>
          <boxGeometry args={b.size} />
          <meshStandardMaterial
            map={walnutPbr?.map}
            normalMap={walnutPbr?.normalMap}
            roughnessMap={walnutPbr?.roughnessMap}
            roughness={1.0}
          />
        </mesh>
      ))}

      {/* ===================================================================== */}
      {/* 2. LARGE RECESSED GOLDEN HOUR WINDOW + BLINDS + CURTAINS + GANG VIEW  */}
      {/* ===================================================================== */}
      <group position={[-3.20, 1.71, -0.85]}>
        <mesh position={[0, 0.77, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.065, 2.26]} />
          <meshStandardMaterial map={teakPbr?.map} normalMap={teakPbr?.normalMap} roughnessMap={teakPbr?.roughnessMap} roughness={1.0} />
        </mesh>
        {/* Protruding Wooden Windowsill */}
        <mesh position={[0.05, -0.77, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.32, 0.06, 2.34]} />
          <meshStandardMaterial map={teakPbr?.map} normalMap={teakPbr?.normalMap} roughnessMap={teakPbr?.roughnessMap} roughness={1.0} />
        </mesh>
        {[-1.10, 0, 1.10].map((mz, idx) => (
          <mesh key={`mullion_${idx}`} position={[0, 0, mz]} castShadow receiveShadow>
            <boxGeometry args={[0.22, 1.54, idx === 1 ? 0.052 : 0.065]} />
            <meshStandardMaterial map={teakPbr?.map} normalMap={teakPbr?.normalMap} roughnessMap={teakPbr?.roughnessMap} roughness={1.0} />
          </mesh>
        ))}

        {/* Iron Security Grille (Teralis Besi) */}
        {[-0.76, -0.38, 0.38, 0.76].map((bz, idx) => (
          <mesh key={`teralis_${idx}`} position={[-0.03, 0, bz]} castShadow>
            <cylinderGeometry args={[0.009, 0.009, 1.48, 8]} />
            <meshStandardMaterial color="#272A30" roughness={0.38} metalness={0.78} />
          </mesh>
        ))}
        <mesh position={[-0.03, -0.24, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.009, 0.009, 2.16, 8]} />
          <meshStandardMaterial color="#272A30" roughness={0.38} metalness={0.78} />
        </mesh>

        {/* Wooden Venetian Blinds at Top (Slices Dramatic Golden Shadow Stripes!) */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <mesh
            key={`blind_${i}`}
            position={[0.06, 0.67 - i * 0.06, 0]}
            rotation={[0, 0, -0.46]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.048, 0.006, 2.12]} />
            <meshStandardMaterial color="#C8935A" roughness={0.58} />
          </mesh>
        ))}

        {/* Reflective Subtle Window Glass */}
        <mesh position={[-0.01, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.12, 1.46]} />
          <meshPhysicalMaterial
            color={isNight ? '#1E3A5F' : '#FFE7C4'}
            transparent
            opacity={0.13}
            roughness={0.05}
            metalness={0.1}
            reflectivity={0.9}
            depthWrite={false}
          />
        </mesh>

        {/* Curtain Rod + Finials + Warm Backlit Sheer Linen Curtains */}
        <mesh position={[0.16, 0.87, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.013, 0.013, 2.66, 12]} />
          <meshStandardMaterial color="#1E2024" roughness={0.32} metalness={0.72} />
        </mesh>
        {[-1.33, 1.33].map((fz, i) => (
          <mesh key={`finial_${i}`} position={[0.16, 0.87, fz]}>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshStandardMaterial color="#B89052" roughness={0.28} metalness={0.82} />
          </mesh>
        ))}
        {[-1.12, 1.12].map((sideZ, sideIdx) => (
          <group
            key={`curtain_${sideIdx}`}
            position={[0.16, -0.06, sideZ]}
            rotation={[0, 0, curtainBreeze * (sideIdx === 0 ? 1 : -1)]}
          >
            {[-0.10, -0.033, 0.033, 0.10].map((foldZ, fIdx) => (
              <mesh
                key={`fold_${fIdx}`}
                position={[Math.sin(fIdx * 1.4) * 0.024, 0, foldZ]}
                castShadow
                receiveShadow
              >
                <cylinderGeometry args={[0.046, 0.06, 1.76, 10]} />
                <meshPhysicalMaterial
                  map={linenPbr?.map}
                  normalMap={linenPbr?.normalMap}
                  color={isNight ? '#D4CFC4' : '#FFF4E0'}
                  emissive={isNight ? '#000000' : '#FFAD5A'}
                  emissiveIntensity={isNight ? 0 : 0.16}
                  roughness={0.92}
                  sheen={0.4}
                  sheenRoughness={0.8}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* Windowsill Micro-Props: Succulent Pot + Mint Alarm Clock */}
        <group position={[0.08, -0.73, -0.74]}>
          <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.058, 0.042, 0.10, 14]} />
            <meshStandardMaterial color="#C65D3B" roughness={0.82} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((leafIdx) => {
            const ang = (leafIdx / 6) * Math.PI * 2;
            return (
              <mesh
                key={`succ_${leafIdx}`}
                position={[Math.cos(ang) * 0.028, 0.125, Math.sin(ang) * 0.028]}
                rotation={[Math.sin(ang) * 0.45, ang, -Math.cos(ang) * 0.45]}
                castShadow
              >
                <capsuleGeometry args={[0.015, 0.038, 4, 8]} />
                <meshStandardMaterial color="#4E8558" roughness={0.62} />
              </mesh>
            );
          })}
        </group>
        <group position={[0.08, -0.67, 0.68]} rotation={[0, Math.PI / 2 - 0.25, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 0.038, 18]} />
            <meshPhysicalMaterial color="#5BA897" roughness={0.28} clearcoat={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <circleGeometry args={[0.05, 18]} />
            <meshStandardMaterial color="#FAF8F2" roughness={0.5} />
          </mesh>
        </group>
      </group>

      {/* EXTERIOR GANG DIORAMA OUTSIDE WEST WINDOW (X < -3.4m) */}
      <group>
        <mesh position={[-5.6, 2.0, -0.75]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[8.4, 5.6]} />
          <meshBasicMaterial map={isNight ? skyNightTex : skyDayTex} />
        </mesh>
        <group position={[-4.65, 1.38, -0.85]} rotation={[0, 0, -0.38]}>
          <mesh>
            <boxGeometry args={[1.65, 0.09, 5.4]} />
            <meshStandardMaterial color={isNight ? '#3C2822' : '#A64B2E'} roughness={0.85} />
          </mesh>
          {Array.from({ length: 14 }, (_, rIdx) => (
            <mesh key={`genteng_${rIdx}`} position={[0, 0.06, -2.3 + rIdx * 0.36]}>
              <cylinderGeometry args={[0.048, 0.048, 1.62, 8]} />
              <meshStandardMaterial
                color={isNight ? '#442D26' : rIdx % 2 === 0 ? '#B85434' : '#9E4427'}
                roughness={0.88}
              />
            </mesh>
          ))}
        </group>
        <mesh geometry={extWireGeo}>
          <meshStandardMaterial color="#18181B" roughness={0.7} />
        </mesh>
        <group position={[-4.25, 1.85, 0.72]} rotation={[0, 0, treeSway]}>
          <mesh position={[0, -0.5, 0]}>
            <cylinderGeometry args={[0.07, 0.10, 1.5, 8]} />
            <meshStandardMaterial color="#4A3628" roughness={0.92} />
          </mesh>
          {[
            [0, 0.36, 0, 0.54],
            [-0.25, 0.16, -0.36, 0.42],
            [0.16, 0.54, -0.32, 0.36],
            [-0.14, 0.28, 0.38, 0.44],
          ].map(([x, y, z, rad], idx) => (
            <mesh key={`foliage_${idx}`} position={[x, y, z]}>
              <dodecahedronGeometry args={[rad, 1]} />
              <meshStandardMaterial
                color={isNight ? '#192E26' : idx % 2 === 0 ? '#3E6B47' : '#58854B'}
                emissive={isNight ? '#000000' : '#D97706'}
                emissiveIntensity={isNight ? 0 : 0.1}
                roughness={0.84}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* VOLUMETRIC GOLDEN HOUR SUNBEAM SHAFTS + DRIFTING DUST MOTES */}
      {!isNight && (
        <group>
          {[-1.42, -0.85, -0.22].map((beamZ, idx) => (
            <mesh
              key={`sunbeam_${idx}`}
              position={[-1.65, 1.38, beamZ + 0.16]}
              rotation={[0.06, 0.14, 0.94]}
            >
              <planeGeometry args={[0.78, 3.65]} />
              <meshBasicMaterial
                map={sunbeamTex}
                transparent
                opacity={0.16 - idx * 0.02}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
          {DUST_MOTES.map((m, idx) => (
            <mesh
              key={`mote_${idx}`}
              position={[
                m.pos[0] + Math.sin(t * m.speed + m.phase) * 0.09,
                m.pos[1] + Math.cos(t * m.speed * 0.7 + m.phase) * 0.07,
                m.pos[2] + Math.sin(t * m.speed * 0.5 + m.phase * 1.4) * 0.07,
              ]}
            >
              <sphereGeometry args={[m.size, 6, 6]} />
              <meshBasicMaterial
                color="#FFE4A8"
                transparent
                opacity={0.38 + Math.sin(t * 2.2 + m.phase) * 0.2}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* ===================================================================== */}
      {/* 3. ZONE: CREATOR STUDY DESK FACING +Z (HERO FG + RAKA MG + WALL BG)   */}
      {/* Desk center: [-0.22, 0, -0.82], Top Y = 0.720m                        */}
      {/* ===================================================================== */}
      <group position={[-0.22, 0, -0.82]}>
        {/* Desk Contact Shadow */}
        <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.18, 1.15]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>

        {/* Beveled Teak Desk Tabletop (Top Y = 0.720m) */}
        <mesh geometry={deskTopGeom} position={[0, 0.696, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={teakPbr?.map}
            normalMap={teakPbr?.normalMap}
            normalScale={woodNormalScale}
            roughnessMap={teakPbr?.roughnessMap}
            roughness={1.0}
            clearcoat={0.24}
            clearcoatRoughness={0.32}
          />
        </mesh>
        {/* Walnut Apron Beam */}
        <mesh position={[0.18, 0.632, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.32, 0.082, 0.70]} />
          <meshStandardMaterial map={walnutPbr?.map} normalMap={walnutPbr?.normalMap} roughnessMap={walnutPbr?.roughnessMap} roughness={1.0} />
        </mesh>
        {/* Right Tapered Wooden Legs + Crossbar */}
        {[-0.32, 0.32].map((lz, idx) => (
          <mesh key={`dleg_${idx}`} position={[0.84, 0.34, lz]} castShadow receiveShadow>
            <boxGeometry args={[0.052, 0.68, 0.052]} />
            <meshStandardMaterial map={walnutPbr?.map} roughness={0.62} />
          </mesh>
        ))}
        <mesh position={[0.84, 0.16, 0]} castShadow>
          <boxGeometry args={[0.038, 0.038, 0.64]} />
          <meshStandardMaterial map={walnutPbr?.map} roughness={0.64} />
        </mesh>
        {/* Left Side 2-Drawer Pedestal Unit (at X = -0.66) */}
        <group position={[-0.66, 0.34, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.44, 0.675, 0.70]} />
            <meshStandardMaterial map={walnutPbr?.map} normalMap={walnutPbr?.normalMap} roughnessMap={walnutPbr?.roughnessMap} roughness={1.0} />
          </mesh>
          {[0.14, -0.14].map((dy, idx) => (
            <group key={`drawer_${idx}`} position={[0, dy, 0.355]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.38, 0.24, 0.022]} />
                <meshStandardMaterial map={teakPbr?.map} normalMap={teakPbr?.normalMap} roughnessMap={teakPbr?.roughnessMap} roughness={1.0} />
              </mesh>
              <mesh position={[0, 0.03, 0.022]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.008, 0.008, 0.12, 10]} />
                <meshStandardMaterial color="#D4A44C" roughness={0.28} metalness={0.85} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Under-Desk Power Strip (with glowing red switch + 3 plugged-in power adapters & cables!) */}
        <group position={[0.42, 0.024, 0.06]} rotation={[0, -0.22, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.28, 0.038, 0.074]} />
            <meshStandardMaterial color="#E5E7EB" roughness={0.48} />
          </mesh>
          <mesh position={[0.105, 0.022, 0]}>
            <boxGeometry args={[0.024, 0.008, 0.018]} />
            <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={2.4} />
          </mesh>
          {[-0.085, -0.025, 0.035].map((px, pIdx) => (
            <group key={`plug_${pIdx}`} position={[px, 0.036, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.034, 0.034, 0.032]} />
                <meshStandardMaterial color={pIdx === 1 ? '#F8FAFC' : '#1E293B'} roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.036, -0.045]} rotation={[-1.02, 0, pIdx * 0.14]}>
                <cylinderGeometry args={[0.0045, 0.0045, 0.12, 8]} />
                <meshStandardMaterial color="#18181B" roughness={0.62} />
              </mesh>
            </group>
          ))}
        </group>

        {/* 24" Frameless IPS PC Monitor — Angled on West-Left Desk Side (Leaves Raka's Face 100% Open!) */}
        <group position={[-0.66, 0.72, 0.08]} rotation={[0, 2.52, 0]}>
          <mesh position={[0, 0.008, 0.02]} castShadow receiveShadow>
            <boxGeometry args={[0.22, 0.016, 0.15]} />
            <meshStandardMaterial color="#334155" roughness={0.34} metalness={0.72} />
          </mesh>
          <mesh position={[0, 0.14, -0.02]} rotation={[-0.1, 0, 0]} castShadow>
            <boxGeometry args={[0.048, 0.27, 0.024]} />
            <meshStandardMaterial color="#334155" roughness={0.34} metalness={0.72} />
          </mesh>
          <mesh position={[0, 0.30, 0.012]} castShadow receiveShadow>
            <boxGeometry args={[0.58, 0.345, 0.024]} />
            <meshStandardMaterial color="#181C24" roughness={0.36} metalness={0.45} />
          </mesh>
          {/* Glowing Crisp Anti-Glare Matte IPS Display facing Raka! */}
          <mesh position={[0, 0.304, 0.025]}>
            <planeGeometry args={[0.556, 0.322]} />
            <meshStandardMaterial
              map={monitorTex}
              emissive="#A8D8FF"
              emissiveMap={monitorTex}
              emissiveIntensity={(isNight ? 0.95 : 0.62) * (0.72 + 0.28 * electricFlickerFactor)}
              roughness={0.62}
              metalness={0.0}
            />
          </mesh>
          {/* Sleek Brand Badge on Back of Monitor (visible from front 3/4 shots!) */}
          <mesh position={[0, 0.31, -0.002]}>
            <boxGeometry args={[0.12, 0.022, 0.004]} />
            <meshStandardMaterial color="#475569" roughness={0.28} metalness={0.72} />
          </mesh>
        </group>

        {/* Compact Studio Monitor Speaker */}
        <group position={[-0.76, 0.805, -0.24]} rotation={[0, 1.35, 0]}>
          <mesh geometry={speakerGeom} castShadow receiveShadow>
            <meshStandardMaterial color="#272A32" roughness={0.46} />
          </mesh>
          <mesh position={[0, -0.032, 0.061]}>
            <cylinderGeometry args={[0.036, 0.036, 0.008, 16]} />
            <meshStandardMaterial color="#D97706" roughness={0.38} metalness={0.35} />
          </mesh>
        </group>

        {/* Stitched Dark Felt Deskmat + 75% Mechanical Keyboard + Mouse (Facing Raka on -Z side!) */}
        <mesh position={[0.04, 0.722, -0.14]} receiveShadow>
          <boxGeometry args={[0.68, 0.004, 0.32]} />
          <meshStandardMaterial color="#2B323C" roughness={0.92} />
        </mesh>
        <group position={[0.08, 0.733, -0.14]} rotation={[-0.07, Math.PI, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.31, 0.018, 0.118]} />
            <meshStandardMaterial color="#E5DEC9" roughness={0.55} />
          </mesh>
          {[0, 1, 2, 3].map((row) =>
            Array.from({ length: 11 }, (_, col) => {
              const isAccent = (row === 0 && col === 0) || (row === 2 && col === 10);
              const isMod = col === 0 || col === 10 || row === 3;
              return (
                <mesh
                  key={`kc_${row}_${col}`}
                  position={[-0.13 + col * 0.026, 0.012, -0.038 + row * 0.025]}
                >
                  <boxGeometry args={[0.02, 0.009, 0.019]} />
                  <meshStandardMaterial
                    color={isAccent ? '#D9623B' : isMod ? '#334155' : '#FAF6EE'}
                    roughness={0.48}
                  />
                </mesh>
              );
            }),
          )}
        </group>
        <mesh position={[-0.18, 0.736, -0.16]} scale={[1, 0.6, 1.45]} castShadow>
          <sphereGeometry args={[0.028, 14, 12]} />
          <meshPhysicalMaterial color="#F1EFEA" roughness={0.32} clearcoat={0.35} />
        </mesh>

        {/* Articulated Architect Desk Lamp (Outer Right Corner -> Clean Face Clearance!) */}
        <group position={[0.84, 0.72, 0.14]} rotation={[0, -2.18, 0]}>
          <mesh position={[0, 0.014, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.088, 0.095, 0.028, 20]} />
            <meshStandardMaterial color="#2D4A3E" roughness={0.38} metalness={0.42} />
          </mesh>
          <mesh position={[-0.02, 0.17, 0]} rotation={[0, 0, 0.22]} castShadow>
            <cylinderGeometry args={[0.009, 0.009, 0.32, 10]} />
            <meshStandardMaterial color="#1E293B" roughness={0.34} metalness={0.75} />
          </mesh>
          <mesh position={[-0.056, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.017, 0.017, 0.028, 12]} />
            <meshStandardMaterial color="#D4A44C" roughness={0.28} metalness={0.85} />
          </mesh>
          <mesh position={[0.04, 0.38, 0]} rotation={[0, 0, -0.96]} castShadow>
            <cylinderGeometry args={[0.0085, 0.0085, 0.26, 10]} />
            <meshStandardMaterial color="#1E293B" roughness={0.34} metalness={0.75} />
          </mesh>
          <group position={[0.14, 0.42, 0]} rotation={[0, 0, -0.45]}>
            <mesh castShadow>
              <coneGeometry args={[0.09, 0.125, 20, 1, true]} />
              <meshPhysicalMaterial
                color="#2D4A3E"
                roughness={0.34}
                metalness={0.38}
                side={THREE.FrontSide}
              />
            </mesh>
            {/* Warm reflective inner shade lining so the lamp reads brightly lit from low/level angles */}
            <mesh>
              <coneGeometry args={[0.087, 0.122, 20, 1, true]} />
              <meshStandardMaterial
                color="#FFE8B0"
                emissive="#FFAD42"
                emissiveIntensity={(isNight ? 1.85 : 0.95) * electricFlickerFactor}
                side={THREE.BackSide}
                roughness={0.42}
              />
            </mesh>
            <mesh position={[0, -0.032, 0]}>
              <sphereGeometry args={[0.036, 16, 16]} />
              <meshStandardMaterial
                color="#FFF8E2"
                emissive="#FFC05A"
                emissiveIntensity={(isNight ? 4.4 : 2.6) * electricFlickerFactor}
              />
            </mesh>
            {/* Soft warm halo bloom beneath the shade */}
            <mesh position={[0, -0.095, 0]}>
              <coneGeometry args={[0.16, 0.16, 18, 1, true]} />
              <meshBasicMaterial
                color="#FFC978"
                transparent
                opacity={(isNight ? 0.14 : 0.05) * electricFlickerFactor}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>

        {/* Wooden Headphone Stand + Cozy Over-Ear Headphones */}
        <group position={[0.72, 0.72, -0.22]} rotation={[0, 0.48, 0]}>
          <mesh position={[0, 0.008, 0]} castShadow>
            <cylinderGeometry args={[0.056, 0.06, 0.016, 16]} />
            <meshStandardMaterial map={oakPbr?.map} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.125, 0]} castShadow>
            <cylinderGeometry args={[0.01, 0.012, 0.23, 10]} />
            <meshStandardMaterial map={oakPbr?.map} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.215, 0]} castShadow>
            <torusGeometry args={[0.055, 0.011, 10, 18, Math.PI]} />
            <meshStandardMaterial color="#1E293B" roughness={0.48} />
          </mesh>
          {[-0.054, 0.054].map((hx, i) => (
            <mesh key={`ear_${i}`} position={[hx, 0.19, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.034, 0.034, 0.026, 14]} />
              <meshStandardMaterial color="#C85A38" roughness={0.42} />
            </mesh>
          ))}
        </group>
      </group>

      {/* MODERN KOSAN SWIVEL CHAIR (Seat Top Y = 0.280m, Backrest behind Raka at Z = -1.84!) */}
      <group position={[-0.22, 0, -1.58]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.74, 0.74]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.15, 0]} castShadow>
          <cylinderGeometry args={[0.026, 0.03, 0.20, 12]} />
          <meshStandardMaterial color="#1E2026" roughness={0.34} metalness={0.75} />
        </mesh>
        {[0, 1, 2, 3, 4].map((legIdx) => {
          const ang = (legIdx / 5) * Math.PI * 2 + 0.3;
          return (
            <group key={`cleg_${legIdx}`} rotation={[0, ang, 0]}>
              <mesh position={[0, 0.065, 0.14]} rotation={[0.18, 0, 0]} castShadow>
                <boxGeometry args={[0.028, 0.022, 0.28]} />
                <meshStandardMaterial color="#1E2026" roughness={0.38} metalness={0.68} />
              </mesh>
              <mesh position={[0, 0.024, 0.265]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.024, 0.024, 0.022, 12]} />
                <meshStandardMaterial color="#111318" roughness={0.65} />
              </mesh>
            </group>
          );
        })}
        <mesh geometry={chairSeatGeom} position={[0, 0.246, 0.02]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={chairFabricPbr?.map}
            normalMap={chairFabricPbr?.normalMap}
            normalScale={fabricNormalScale}
            roughnessMap={chairFabricPbr?.roughnessMap}
            roughness={1.0}
            sheen={0.35}
          />
        </mesh>
        <mesh position={[0, 0.34, 0.24]} rotation={[-0.14, 0, 0]} castShadow>
          <boxGeometry args={[0.05, 0.22, 0.028]} />
          <meshStandardMaterial color="#1E2026" roughness={0.36} metalness={0.72} />
        </mesh>
        <mesh geometry={chairBackGeom} position={[0, 0.50, 0.26]} rotation={[-0.08, 0, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={chairFabricPbr?.map}
            normalMap={chairFabricPbr?.normalMap}
            normalScale={fabricNormalScale}
            roughnessMap={chairFabricPbr?.roughnessMap}
            roughness={1.0}
            sheen={0.35}
          />
        </mesh>
      </group>

      {/* ===================================================================== */}
      {/* NORTH ACCENT BACKDROP WALL BEHIND RAKA (Z = -3.33m): RICH BG STORY!   */}
      {/* ===================================================================== */}
      {/* Framed Corkboard with Sticky Notes, Receipts & Polaroids */}
      <group position={[-0.22, 1.56, -3.33]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.46, 0.92, 0.038]} />
          <meshStandardMaterial map={oakPbr?.map} normalMap={oakPbr?.normalMap} roughnessMap={oakPbr?.roughnessMap} roughness={1.0} />
        </mesh>
        <mesh position={[0, 0, 0.021]}>
          <planeGeometry args={[1.36, 0.82]} />
          <meshStandardMaterial map={corkTex} roughness={0.88} />
        </mesh>
        {[
          [-0.50, 0.30, '#EF4444'],
          [-0.08, 0.28, '#F59E0B'],
          [0.42, 0.31, '#EF4444'],
          [0.08, -0.06, '#3B82F6'],
        ].map(([px, py, col], idx) => (
          <mesh key={`pin_${idx}`} position={[px as number, py as number, 0.028]}>
            <sphereGeometry args={[0.012, 8, 8]} />
            <meshStandardMaterial color={col as string} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Floating Wooden Bookshelf Above Corkboard (Y = 2.34m) */}
      <group position={[-0.22, 2.34, -3.20]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.92, 0.042, 0.26]} />
          <meshStandardMaterial map={teakPbr?.map} normalMap={teakPbr?.normalMap} roughnessMap={teakPbr?.roughnessMap} roughness={1.0} />
        </mesh>
        {[-0.70, 0.70].map((bx, i) => (
          <group key={`br_${i}`} position={[bx, -0.08, -0.08]}>
            <mesh>
              <boxGeometry args={[0.026, 0.14, 0.018]} />
              <meshStandardMaterial color="#1E2024" roughness={0.35} metalness={0.78} />
            </mesh>
            <mesh position={[0, 0.06, 0.065]}>
              <boxGeometry args={[0.026, 0.018, 0.14]} />
              <meshStandardMaterial color="#1E2024" roughness={0.35} metalness={0.78} />
            </mesh>
          </group>
        ))}
        {SHELF_BOOKS.map((b, idx) => (
          <mesh
            key={`book_${idx}`}
            position={[b.x, 0.021 + b.h / 2, 0.01]}
            rotation={[0, 0, b.tiltZ ?? 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={b.color} roughness={0.74} />
          </mesh>
        ))}
        {/* Trailing Ceramic Pothos Plant */}
        <group position={[0.74, 0.021, 0.02]}>
          <mesh position={[0, 0.072, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.076, 0.06, 0.145, 16]} />
            <meshPhysicalMaterial color="#F2E9DC" roughness={0.32} clearcoat={0.38} />
          </mesh>
          <mesh geometry={pothosVineGeo} position={[0, 0.11, 0]}>
            <meshStandardMaterial color="#3F6E42" roughness={0.78} />
          </mesh>
          {[
            [-0.045, 0.17, 0.02, 0.4, 0.2],
            [0.045, 0.18, -0.02, -0.3, -0.4],
            [0.01, 0.19, 0.045, 0.2, 0.6],
            [0.06, 0.05, 0.11, 0.6, 0.3],
            [0.02, -0.10, 0.12, 0.8, -0.4],
            [0.07, -0.25, 0.10, 0.7, 0.5],
          ].map(([lx, ly, lz, rx, ry], lIdx) => (
            <mesh key={`leaf_${lIdx}`} position={[lx, ly, lz]} rotation={[rx, ry, 0.2]} castShadow>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshStandardMaterial color={lIdx % 2 === 0 ? '#4A824E' : '#639C5C'} roughness={0.54} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Low Credenza / Storage Bookshelf Against North Wall Behind Raka (Grounds BG!) */}
      <group position={[-0.22, 0, -3.08]}>
        <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.88, 0.64, 0.42]} />
          <meshStandardMaterial map={oakPbr?.map} normalMap={oakPbr?.normalMap} roughnessMap={oakPbr?.roughnessMap} roughness={1.0} />
        </mesh>
        {/* Warm Tabletop Ceramic Lamp & Vinyl Stack on Credenza */}
        <group position={[-0.64, 0.64, 0.02]}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.075, 0.16, 16]} />
            <meshStandardMaterial color="#C86442" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.20, 0]} castShadow>
            <cylinderGeometry args={[0.085, 0.115, 0.15, 18]} />
            <meshStandardMaterial
              color="#FFF2D6"
              emissive="#FFA94D"
              emissiveIntensity={isNight ? 2.4 : 1.15}
              roughness={0.75}
            />
          </mesh>
        </group>
        {/* Woven Storage Baskets in Cubbies */}
        {[-0.45, 0.0, 0.45].map((cx, i) => (
          <mesh key={`cubby_${i}`} position={[cx, 0.28, 0.04]} castShadow>
            <boxGeometry args={[0.38, 0.36, 0.36]} />
            <meshStandardMaterial map={rugPbr?.map} color="#C7A882" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Kalender "TANGGAL TUA" on North Wall Left-Center */}
      <group position={[-1.62, 1.66, -3.33]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.56, 0.014]} />
          <meshStandardMaterial color="#FAF5EC" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.008]}>
          <planeGeometry args={[0.40, 0.54]} />
          <meshStandardMaterial map={calendarTex} roughness={0.78} />
        </mesh>
      </group>

      {/* Framed Editorial Poster "KOPI & SKRIPSI" on North Wall Right-Center */}
      <group position={[0.96, 1.66, -3.33]}>
        <mesh castShadow>
          <boxGeometry args={[0.50, 0.68, 0.028]} />
          <meshStandardMaterial color="#2C211B" roughness={0.52} />
        </mesh>
        <mesh position={[0, 0, 0.016]}>
          <planeGeometry args={[0.45, 0.63]} />
          <meshStandardMaterial map={posterKopiTex} roughness={0.64} />
        </mesh>
      </group>

      {/* Draped Warm Fairy Lights on North Wall (Visible Behind Raka in Close-ups!) */}
      <group>
        <mesh geometry={fairyNorthGeo}>
          <meshStandardMaterial color="#27272A" roughness={0.65} />
        </mesh>
        {fairyNorthBulbs.map((pos, idx) => {
          const twinkle = 0.88 + Math.sin(t * 2.4 + idx * 0.9) * 0.12;
          return (
            <mesh key={`fn_${idx}`} position={pos}>
              <sphereGeometry args={[0.02, 10, 10]} />
              <meshStandardMaterial
                color="#FFF6D8"
                emissive="#FFAE42"
                emissiveIntensity={(isNight ? 3.2 : 1.9) * twinkle}
              />
            </mesh>
          );
        })}
      </group>

      {/* ===================================================================== */}
      {/* 4. ZONE: LOW PALLET BED, LINEN, GULING, NIGHTSTAND (WEST-SOUTH SIDE)  */}
      {/* ===================================================================== */}
      <group position={[-2.38, 0, 1.38]}>
        <mesh position={[0.05, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.72, 2.48]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        {/* Low Slatted Pallet Frame */}
        <mesh position={[0, 0.095, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.36, 0.075, 2.18]} />
          <meshStandardMaterial map={oakPbr?.map} normalMap={oakPbr?.normalMap} normalScale={woodNormalScale} roughnessMap={oakPbr?.roughnessMap} roughness={1.0} />
        </mesh>
        {[
          [-0.60, -0.98],
          [0.60, -0.98],
          [-0.60, 0.98],
          [0.60, 0.98],
        ].map(([bx, bz], idx) => (
          <mesh key={`bedfoot_${idx}`} position={[bx, 0.032, bz]} castShadow>
            <boxGeometry args={[0.11, 0.064, 0.11]} />
            <meshStandardMaterial map={walnutPbr?.map} roughness={0.68} />
          </mesh>
        ))}
        {/* Wooden Headboard Against West Wall */}
        <mesh position={[-0.68, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.05, 0.68, 2.18]} />
          <meshStandardMaterial map={oakPbr?.map} normalMap={oakPbr?.normalMap} roughnessMap={oakPbr?.roughnessMap} roughness={1.0} />
        </mesh>
        {/* Plush Mattress (Top Y = 0.295m) */}
        <mesh geometry={mattressGeom} position={[0, 0.21, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={linenPbr?.map}
            normalMap={linenPbr?.normalMap}
            normalScale={fabricNormalScale}
            roughnessMap={linenPbr?.roughnessMap}
            roughness={1.0}
            sheen={0.45}
            sheenRoughness={0.78}
          />
        </mesh>
        {/* Terracotta Striped Blanket */}
        <mesh geometry={blanketGeom} position={[0.02, 0.275, 0.45]} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={blanketPbr?.map}
            normalMap={blanketPbr?.normalMap}
            normalScale={fabricNormalScale}
            roughnessMap={blanketPbr?.roughnessMap}
            roughness={1.0}
            sheen={0.5}
            sheenRoughness={0.82}
          />
        </mesh>
        <mesh position={[0.02, 0.32, -0.08]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <capsuleGeometry args={[0.046, 1.18, 6, 12]} />
          <meshPhysicalMaterial map={linenPbr?.map} color="#F7EFE0" roughness={0.92} sheen={0.4} />
        </mesh>
        {/* Pillows + Iconic Indonesian Guling */}
        <mesh geometry={pillowGeom} position={[-0.36, 0.345, -0.52]} rotation={[0.14, Math.PI / 2 - 0.08, -0.22]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#F8F3E8" normalMap={linenPbr?.normalMap} roughness={0.92} sheen={0.45} />
        </mesh>
        <mesh geometry={pillowGeom} position={[-0.35, 0.34, 0.05]} rotation={[-0.1, Math.PI / 2 + 0.1, -0.2]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#4F6B60" normalMap={linenPbr?.normalMap} roughness={0.9} sheen={0.42} />
        </mesh>
        <group position={[-0.24, 0.38, 0.62]} rotation={[Math.PI / 2, 0.08, 0.24]}>
          <mesh castShadow receiveShadow>
            <capsuleGeometry args={[0.10, 0.58, 8, 16]} />
            <meshPhysicalMaterial map={linenPbr?.map} color="#E7D8BE" normalMap={linenPbr?.normalMap} roughness={0.92} sheen={0.45} />
          </mesh>
        </group>
      </group>

      {/* Bedside Wooden Nightstand (Top Y = 0.460m) + Glowing Mushroom Night Lamp */}
      <group position={[-2.62, 0, -0.02]}>
        <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.72, 0.64]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.23, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.46, 0.44]} />
          <meshStandardMaterial map={teakPbr?.map} normalMap={teakPbr?.normalMap} roughnessMap={teakPbr?.roughnessMap} roughness={1.0} />
        </mesh>
        <group position={[-0.08, 0.46, -0.08]}>
          <mesh position={[0, 0.065, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.058, 0.13, 16]} />
            <meshPhysicalMaterial
              color="#FFF4DC"
              emissive="#FFA94D"
              emissiveIntensity={isNight ? 2.4 : 1.15}
              roughness={0.28}
              clearcoat={0.5}
            />
          </mesh>
          <mesh position={[0, 0.13, 0]} castShadow>
            <sphereGeometry args={[0.10, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshPhysicalMaterial
              color="#FFE8C2"
              emissive="#FF9E3D"
              emissiveIntensity={isNight ? 2.8 : 1.35}
              roughness={0.22}
              clearcoat={0.6}
            />
          </mesh>
        </group>
      </group>

      {/* West Wall Fairy Lights Above Bed */}
      <group>
        <mesh geometry={fairyWestGeo}>
          <meshStandardMaterial color="#27272A" roughness={0.65} />
        </mesh>
        {fairyWestBulbs.map((pos, idx) => {
          const twinkle = 0.88 + Math.sin(t * 2.1 + idx * 1.1) * 0.12;
          return (
            <mesh key={`fw_${idx}`} position={pos}>
              <sphereGeometry args={[0.019, 10, 10]} />
              <meshStandardMaterial
                color="#FFF6D8"
                emissive="#FFAE42"
                emissiveIntensity={(isNight ? 3.0 : 1.9) * twinkle}
              />
            </mesh>
          );
        })}
      </group>

      {/* ===================================================================== */}
      {/* 5. ZONE: LEMARI PAKAIAN, GALON DISPENSER & RAK MI INSTAN (EAST SIDE)  */}
      {/* ===================================================================== */}

      {/* 2-Door Wooden Wardrobe + Suitcase & Box */}
      <group position={[2.28, 0, -2.92]}>
        <mesh position={[0, 0.003, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.38, 0.94]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        <mesh geometry={wardrobeBodyGeom} position={[0, 1.06, 0]} castShadow receiveShadow>
          <meshStandardMaterial map={teakPbr?.map} normalMap={teakPbr?.normalMap} normalScale={woodNormalScale} roughnessMap={teakPbr?.roughnessMap} roughness={1.0} />
        </mesh>
        {[-0.25, 0.25].map((dx, i) => (
          <group key={`wdoor_${i}`} position={[dx, 1.08, 0.315]}>
            <mesh receiveShadow>
              <boxGeometry args={[0.45, 1.92, 0.018]} />
              <meshStandardMaterial map={oakPbr?.map} normalMap={oakPbr?.normalMap} roughnessMap={oakPbr?.roughnessMap} roughness={1.0} />
            </mesh>
            <mesh position={[i === 0 ? 0.16 : -0.16, 0.04, 0.024]}>
              <sphereGeometry args={[0.02, 12, 12]} />
              <meshStandardMaterial color="#D4A44C" roughness={0.26} metalness={0.84} />
            </mesh>
          </group>
        ))}
        <group position={[-0.16, 2.25, 0.02]} rotation={[0, 0.14, 0]}>
          <mesh geometry={suitcaseGeom} castShadow receiveShadow>
            <meshStandardMaterial color="#325368" roughness={0.62} />
          </mesh>
          {[-0.15, 0.15].map((sx, idx) => (
            <mesh key={`strap_${idx}`} position={[sx, 0, 0]}>
              <boxGeometry args={[0.04, 0.266, 0.368]} />
              <meshStandardMaterial color="#9A5B32" roughness={0.72} />
            </mesh>
          ))}
        </group>
        <mesh position={[0.28, 2.26, -0.02]} rotation={[0, -0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.32, 0.28, 0.32]} />
          <meshStandardMaterial color="#C69C6D" roughness={0.88} />
        </mesh>
      </group>

      {/* Water Dispenser + Translucent Blue 19L Water Gallon */}
      <group position={[2.82, 0, -1.12]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.64, 0.64]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        <mesh geometry={dispenserBodyGeom} position={[0, 0.47, 0]} castShadow receiveShadow>
          <meshPhysicalMaterial color="#F1EDE4" roughness={0.32} clearcoat={0.35} />
        </mesh>
        <mesh position={[0, 0.66, 0.165]}>
          <boxGeometry args={[0.26, 0.22, 0.06]} />
          <meshStandardMaterial color="#1E293B" roughness={0.55} />
        </mesh>
        <mesh position={[-0.06, 0.72, 0.192]}>
          <boxGeometry args={[0.034, 0.048, 0.03]} />
          <meshStandardMaterial color="#EF4444" roughness={0.35} />
        </mesh>
        <mesh position={[0.06, 0.72, 0.192]}>
          <boxGeometry args={[0.034, 0.048, 0.03]} />
          <meshStandardMaterial color="#3B82F6" roughness={0.35} />
        </mesh>
        <group position={[0, 1.14, 0]}>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.075, 0.07, 0.075, 16]} />
            <meshStandardMaterial color="#2563EB" roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <cylinderGeometry args={[0.132, 0.132, 0.25, 20]} />
            <meshPhysicalMaterial color="#60A5FA" transparent opacity={0.48} roughness={0.08} clearcoat={0.9} />
          </mesh>
          <mesh castShadow>
            <cylinderGeometry args={[0.145, 0.145, 0.38, 22]} />
            <meshPhysicalMaterial
              color="#93C5FD"
              transparent
              opacity={0.36}
              roughness={0.07}
              clearcoat={1.0}
              clearcoatRoughness={0.06}
              reflectivity={0.92}
            />
          </mesh>
          {[-0.09, 0.02, 0.12].map((ry, i) => (
            <mesh key={`grib_${i}`} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.145, 0.0065, 6, 22]} />
              <meshPhysicalMaterial color="#BFDBFE" transparent opacity={0.42} roughness={0.12} />
            </mesh>
          ))}
        </group>
      </group>

      {/* 3-Tier Metal & Oak Pantry Rack (Magic Com, Kettle & Dus Mie Rantau) */}
      <group position={[2.82, 0, -0.18]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.96, 0.62]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        {[
          [-0.36, -0.18],
          [0.36, -0.18],
          [-0.36, 0.18],
          [0.36, 0.18],
        ].map(([px, pz], i) => (
          <mesh key={`rp_${i}`} position={[px, 0.58, pz]} castShadow>
            <cylinderGeometry args={[0.013, 0.013, 1.16, 10]} />
            <meshStandardMaterial color="#1F242D" roughness={0.38} metalness={0.76} />
          </mesh>
        ))}
        {[0.15, 0.62, 1.10].map((sy, i) => (
          <mesh key={`rs_${i}`} position={[0, sy, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.76, 0.028, 0.40]} />
            <meshStandardMaterial map={oakPbr?.map} normalMap={oakPbr?.normalMap} roughnessMap={oakPbr?.roughnessMap} roughness={1.0} />
          </mesh>
        ))}
        {/* Magic Com + Bowls */}
        <group position={[-0.14, 1.114, 0.01]}>
          <mesh position={[0, 0.10, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.12, 0.114, 0.20, 20]} />
            <meshPhysicalMaterial color="#FAF6F0" roughness={0.28} clearcoat={0.48} />
          </mesh>
          <mesh position={[0, 0.205, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.12, 0.034, 20]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.24} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0.095, 0.116]}>
            <sphereGeometry args={[0.0085, 8, 8]} />
            <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={2.2} />
          </mesh>
        </group>
        <group position={[0.19, 1.114, 0.02]}>
          {[0, 0.04].map((by, idx) => (
            <mesh key={`bowl_${idx}`} position={[0, 0.03 + by, 0]} castShadow>
              <cylinderGeometry args={[0.078, 0.048, 0.056, 16]} />
              <meshPhysicalMaterial color={idx === 0 ? '#E2D4C0' : '#4E7062'} roughness={0.22} clearcoat={0.6} />
            </mesh>
          ))}
        </group>
        {/* Kettle & Coffee Jar */}
        <group position={[-0.16, 0.634, 0.02]} rotation={[0, 0.35, 0]}>
          <mesh position={[0, 0.105, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.078, 0.20, 16]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.82} />
          </mesh>
        </group>
        <mesh position={[0.10, 0.70, -0.02]} castShadow>
          <cylinderGeometry args={[0.048, 0.048, 0.14, 14]} />
          <meshStandardMaterial color="#4A2C1D" roughness={0.4} />
        </mesh>
        {/* Bottom Shelf: Dus Mie Rantau */}
        <mesh position={[-0.04, 0.31, 0.01]} rotation={[0, 0.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.29, 0.32]} />
          <meshStandardMaterial map={noodleBoxTex} roughness={0.84} />
        </mesh>
      </group>

      {/* ===================================================================== */}
      {/* 6. ANIMATED KOSAN DOOR (KAMAR 07) + HALLWAY CORRIDOR (X = +3.20m)     */}
      {/* ===================================================================== */}
      <group position={[3.20, 0, 1.65]}>
        <mesh position={[0, 1.11, -0.52]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 2.22, 0.06]} />
          <meshStandardMaterial map={walnutPbr?.map} roughness={0.56} />
        </mesh>
        <mesh position={[0, 1.11, 0.52]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 2.22, 0.06]} />
          <meshStandardMaterial map={walnutPbr?.map} roughness={0.56} />
        </mesh>
        <mesh position={[0, 2.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.07, 1.10]} />
          <meshStandardMaterial map={walnutPbr?.map} roughness={0.56} />
        </mesh>

        {/* Hinged Animated Door Leaf (Swings outward +Y so NEVER clips actors inside!) */}
        <group position={[0.02, 0, 0.48]} rotation={[0, doorAngle, 0]}>
          <group position={[0, 1.10, -0.48]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.052, 2.18, 0.96]} />
              <meshStandardMaterial
                map={teakPbr?.map}
                normalMap={teakPbr?.normalMap}
                normalScale={woodNormalScale}
                roughnessMap={teakPbr?.roughnessMap}
                roughness={1.0}
              />
            </mesh>
            {[0.50, -0.50].map((py, i) => (
              <mesh key={`dpan_${i}`} position={[-0.028, py, 0]} receiveShadow>
                <boxGeometry args={[0.012, 0.78, 0.70]} />
                <meshStandardMaterial map={walnutPbr?.map} roughness={0.64} />
              </mesh>
            ))}
            {/* Inner & Outer Brass Door Knob + Lock Escutcheon Plate & Deadbolt Latch */}
            {[-0.06, 0.06].map((kx, i) => (
              <mesh key={`knob_${i}`} position={[kx, -0.02, -0.36]}>
                <sphereGeometry args={[0.03, 14, 14]} />
                <meshStandardMaterial color="#E8BE68" roughness={0.24} metalness={0.78} />
              </mesh>
            ))}
            <mesh position={[-0.032, -0.045, -0.36]}>
              <boxGeometry args={[0.012, 0.17, 0.056]} />
              <meshStandardMaterial color="#D9AD58" roughness={0.28} metalness={0.76} />
            </mesh>
            <mesh position={[-0.044, -0.095, -0.36]}>
              <boxGeometry args={[0.018, 0.018, 0.042]} />
              <meshStandardMaterial color="#F3D082" roughness={0.22} metalness={0.82} />
            </mesh>
            <mesh position={[-0.036, 0.45, 0.02]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[0.26, 0.34]} />
              <meshStandardMaterial
                map={doorNoticeTex}
                emissive="#FFF8EE"
                emissiveMap={doorNoticeTex}
                emissiveIntensity={isNight ? 0.24 : 0.0}
                roughness={0.55}
              />
            </mesh>
          </group>
        </group>

        {/* Exterior Kosan Hallway Corridor */}
        <group position={[0.85, 0, 0]}>
          <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[1.65, 3.4]} />
            <meshStandardMaterial color="#9E6245" roughness={0.72} />
          </mesh>
          <mesh position={[0.82, 1.72, 0]} receiveShadow>
            <boxGeometry args={[0.08, 3.45, 3.4]} />
            <meshStandardMaterial color="#D7C9B4" roughness={0.88} />
          </mesh>
          <mesh position={[0.58, 1.02, 0]}>
            <boxGeometry args={[0.045, 0.045, 3.2]} />
            <meshStandardMaterial color="#374151" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0.22, 2.95, 0]}>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshStandardMaterial color="#FFF6E0" emissive="#FFCC78" emissiveIntensity={2.0} />
          </mesh>
        </group>
      </group>

      {/* ===================================================================== */}
      {/* 7. WOVEN RUG, STANDING FAN, TOWEL RACK, SHOES, AC, POSTERS & PENDANT  */}
      {/* ===================================================================== */}

      {/* Large Woven Terracotta-Ochre Floor Rug with Fringe Tassels */}
      <group position={[-0.12, 0.006, 0.92]}>
        <mesh receiveShadow>
          <boxGeometry args={[2.16, 0.012, 1.78]} />
          <meshPhysicalMaterial
            map={rugPbr?.map}
            normalMap={rugPbr?.normalMap}
            normalScale={fabricNormalScale}
            roughnessMap={rugPbr?.roughnessMap}
            roughness={1.0}
            sheen={0.5}
            sheenRoughness={0.85}
          />
        </mesh>
        {[-1.12, 1.12].map((fx, sIdx) =>
          Array.from({ length: 16 }, (_, i) => (
            <mesh key={`fr_${sIdx}_${i}`} position={[fx, 0.002, -0.78 + i * 0.104]}>
              <boxGeometry args={[0.08, 0.005, 0.018]} />
              <meshStandardMaterial color="#EFE5D0" roughness={0.95} />
            </mesh>
          )),
        )}
      </group>

      {/* Standing Electric Fan (Animated Spinning & Oscillating, facing into room toward desk!) */}
      <group position={[-2.18, 0, 2.86]} rotation={[0, 2.42, 0]}>
        <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.58, 0.58]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.026, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.19, 0.22, 0.052, 22]} />
          <meshStandardMaterial color="#E5E7EB" roughness={0.44} />
        </mesh>
        <mesh position={[0, 0.56, -0.02]} castShadow>
          <cylinderGeometry args={[0.019, 0.025, 1.04, 12]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.86} />
        </mesh>
        <group position={[0, 1.10, -0.01]} rotation={[-0.08, fanOscillate, 0]}>
          <mesh position={[0, 0, -0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.058, 0.05, 0.15, 14]} />
            <meshStandardMaterial color="#E5E7EB" roughness={0.42} />
          </mesh>
          <mesh position={[0, 0, 0.04]} castShadow>
            <torusGeometry args={[0.23, 0.011, 8, 28]} />
            <meshStandardMaterial
              color="#CBD5E1"
              emissive="#60A5FA"
              emissiveIntensity={isNight ? 0.18 : 0.0}
              roughness={0.26}
              metalness={0.68}
            />
          </mesh>
          <mesh position={[0, 0, 0.062]}>
            <torusGeometry args={[0.13, 0.005, 6, 24]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.3} metalness={0.65} />
          </mesh>
          {[0, 1, 2, 3].map((sIdx) => (
            <mesh key={`fspoke_${sIdx}`} position={[0, 0, 0.062]} rotation={[0, 0, (sIdx * Math.PI) / 4]}>
              <boxGeometry args={[0.45, 0.005, 0.004]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.32} metalness={0.65} />
            </mesh>
          ))}
          <mesh position={[0, 0, 0.068]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.048, 0.048, 0.016, 16]} />
            <meshStandardMaterial
              color="#3B82F6"
              emissive="#1D4ED8"
              emissiveIntensity={isNight ? 0.25 : 0.0}
              roughness={0.32}
            />
          </mesh>
          <group position={[0, 0, 0.04]} rotation={[0, 0, fanBladeRot]}>
            {[0, 1, 2].map((bIdx) => (
              <group key={`blade_${bIdx}`} rotation={[0, 0, (bIdx * Math.PI * 2) / 3]}>
                <mesh position={[0, 0.11, 0]} rotation={[0.24, 0, 0]}>
                  <boxGeometry args={[0.085, 0.195, 0.006]} />
                  <meshPhysicalMaterial
                    color="#7CC4FF"
                    emissive="#2563EB"
                    emissiveIntensity={isNight ? 0.34 : 0.04}
                    transparent
                    opacity={0.82}
                    roughness={0.2}
                    clearcoat={0.55}
                  />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>

      {/* Folding Aluminum Towel Rack + Draped Towel (South-West Wall) */}
      <group position={[-0.86, 0, 2.96]} rotation={[0, 0.08, 0]}>
        {[-0.36, 0.36].map((tx, i) => (
          <group key={`jleg_${i}`} position={[tx, 0, 0]}>
            <mesh position={[0, 0.46, -0.10]} rotation={[0.22, 0, 0]} castShadow>
              <cylinderGeometry args={[0.011, 0.011, 0.96, 8]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.28} metalness={0.82} />
            </mesh>
            <mesh position={[0, 0.46, 0.10]} rotation={[-0.22, 0, 0]} castShadow>
              <cylinderGeometry args={[0.011, 0.011, 0.96, 8]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.28} metalness={0.82} />
            </mesh>
          </group>
        ))}
        {[0.92, 0.66].map((ry, i) => (
          <mesh key={`jbar_${i}`} position={[0, ry, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.01, 0.01, 0.76, 8]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.26} metalness={0.84} />
          </mesh>
        ))}
        <mesh position={[-0.08, 0.70, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.40, 0.46, 0.052]} />
          <meshPhysicalMaterial map={linenPbr?.map} color="#588A7E" roughness={0.95} sheen={0.45} />
        </mesh>
      </group>

      {/* Wooden Shoe Rack + Sendal Jepit + Laundry Basket (South-East) */}
      <group position={[0.96, 0, 2.96]}>
        <mesh position={[0, 0.17, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.68, 0.026, 0.30]} />
          <meshStandardMaterial map={oakPbr?.map} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.68, 0.026, 0.30]} />
          <meshStandardMaterial map={oakPbr?.map} roughness={0.6} />
        </mesh>
        {[-0.31, 0.31].map((sx, i) => (
          <mesh key={`sleg_${i}`} position={[sx, 0.21, 0]} castShadow>
            <boxGeometry args={[0.034, 0.42, 0.28]} />
            <meshStandardMaterial map={walnutPbr?.map} roughness={0.62} />
          </mesh>
        ))}
        {[-0.15, 0.05].map((kx, i) => (
          <mesh key={`snk_${i}`} position={[kx, 0.44, 0.01]} rotation={[0, i === 0 ? 0.12 : -0.06, 0]} castShadow>
            <boxGeometry args={[0.11, 0.095, 0.24]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.72} />
          </mesh>
        ))}
        {/* Sendal Jepit Hijau */}
        {[-0.54, -0.40].map((fx, i) => (
          <group key={`sandal_${i}`} position={[fx, 0.012, -0.22]} rotation={[0, i === 0 ? 0.25 : -0.14, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.095, 0.018, 0.23]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.017, -0.02]}>
              <torusGeometry args={[0.036, 0.007, 6, 12, Math.PI]} />
              <meshStandardMaterial color="#16A34A" roughness={0.62} />
            </mesh>
          </group>
        ))}
        {/* Woven Round Laundry Basket */}
        <group position={[0.64, 0, -0.04]}>
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.22, 0.17, 0.56, 18]} />
            <meshStandardMaterial map={rugPbr?.map} color="#C7A882" roughness={0.9} />
          </mesh>
          <mesh position={[0.03, 0.55, -0.02]} castShadow>
            <dodecahedronGeometry args={[0.13, 1]} />
            <meshStandardMaterial color="#3B6E8C" roughness={0.92} />
          </mesh>
        </group>
      </group>

      {/* Framed Editorial Poster "SENJA DI KOSAN" on West-South Wall Above Bed */}
      <group position={[-3.08, 1.72, 1.28]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.76, 0.028]} />
          <meshStandardMaterial map={oakPbr?.map} roughness={0.54} />
        </mesh>
        <mesh position={[0, 0, 0.016]}>
          <planeGeometry args={[0.50, 0.70]} />
          <meshStandardMaterial map={posterSunsetTex} roughness={0.64} />
        </mesh>
      </group>

      {/* Wall Split AC Indoor Unit (East Wall Above Pantry) */}
      <group position={[3.00, 2.74, -0.62]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh geometry={acUnitGeom} castShadow receiveShadow>
          <meshPhysicalMaterial color="#F4F2EC" roughness={0.34} clearcoat={0.36} />
        </mesh>
        <mesh position={[0, -0.075, 0.112]}>
          <boxGeometry args={[0.82, 0.038, 0.01]} />
          <meshStandardMaterial color="#334155" roughness={0.65} />
        </mesh>
        <mesh position={[0.38, 0.035, 0.114]}>
          <sphereGeometry args={[0.009, 8, 8]} />
          <meshStandardMaterial color="#22C55E" emissive="#22C55E" emissiveIntensity={2.2} />
        </mesh>
      </group>

      {/* Round Wall Clock on South Wall */}
      <group position={[0.24, 2.26, 3.33]} rotation={[0, Math.PI, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.038, 24]} />
          <meshStandardMaterial map={oakPbr?.map} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <circleGeometry args={[0.16, 24]} />
          <meshStandardMaterial color="#FAF8F2" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.035, 0.023]} rotation={[0, 0, -2.5]}>
          <boxGeometry args={[0.01, 0.085, 0.004]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh position={[0, 0.045, 0.025]} rotation={[0, 0, -0.8 - t * 0.05]}>
          <boxGeometry args={[0.007, 0.115, 0.004]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh position={[0, 0.045, 0.027]} rotation={[0, 0, -t * 0.4]}>
          <boxGeometry args={[0.0035, 0.125, 0.003]} />
          <meshStandardMaterial color="#DC2626" />
        </mesh>
      </group>

      {/* Central Pendant Ceiling Lamp */}
      <group position={[0.0, 3.45, 0.05]}>
        <mesh position={[0, -0.02, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.04, 16]} />
          <meshStandardMaterial color="#1E2024" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.42, 8]} />
          <meshStandardMaterial color="#18181B" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.46, 0]}>
          <coneGeometry args={[0.24, 0.16, 24, 1, true]} />
          <meshPhysicalMaterial
            color="#364D43"
            roughness={0.38}
            metalness={0.22}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, -0.49, 0]}>
          <sphereGeometry args={[0.052, 14, 14]} />
          <meshStandardMaterial
            color="#FFF8E2"
            emissive="#FFC66B"
            emissiveIntensity={isNight ? 1.8 : 0.85}
          />
        </mesh>
      </group>

      {/* ===================================================================== */}
      {/* 8. DATA-DRIVEN ANTI-FLOATING SURFACE PROPS (Desk & Nightstand Slots)  */}
      {/* ===================================================================== */}
      {surfaceProps.map((sp, idx) => {
        const slotCfg = KOSAN_SURFACE_SLOTS[sp.slot] ?? KOSAN_SURFACE_SLOTS.kosan_desk_center!;
        return (
          <SurfaceProp
            key={`kosan_sp_${idx}_${sp.slot}_${sp.prop}`}
            prop={sp.prop}
            slotPosition={slotCfg.pos}
            rotationY={sp.rotationY ?? slotCfg.rotY}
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
