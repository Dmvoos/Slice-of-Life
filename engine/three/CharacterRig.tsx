import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { interpolate, spring } from 'remotion';
import { THEME } from '../theme';
import type {
  ActingId,
  ActorAccessoryId,
  ActorBeatState,
  ActorVariantId,
  BasePostureId,
  PoseId,
} from '../schema/timeline.schema';
import { useRoundedBox } from './geometry';
import { ProceduralFace } from './ProceduralFace';
import { HandProp } from './Props';
import { RakaV2Rig } from './RakaV2Rig';

interface PoseAngles {
  bodyY: number;
  bodyLeanX: number;
  bodyLeanZ: number;
  headRot: [number, number, number];
  leftArmRot: [number, number, number];
  leftElbowRot?: [number, number, number];
  rightArmRot: [number, number, number];
  rightElbowRot?: [number, number, number];
  leftLegRot: [number, number, number];
  rightLegRot: [number, number, number];
  jitterAmp?: number;
}

const ZERO3: [number, number, number] = [0, 0, 0];

const POSES: Record<PoseId, PoseAngles> = {
  idle: {
    bodyY: 0,
    bodyLeanX: 0,
    bodyLeanZ: 0,
    headRot: [0, 0, 0],
    leftArmRot: [0.06, 0, 0.14],
    rightArmRot: [0.06, 0, -0.14],
    leftLegRot: [0, 0, 0],
    rightLegRot: [0, 0, 0],
  },
  idle_tunggu: {
    bodyY: 0,
    bodyLeanX: 0.04,
    bodyLeanZ: 0.02,
    headRot: [0.04, 0, -0.05],
    leftArmRot: [-0.35, 0, 0.2],
    rightArmRot: [-0.35, 0, -0.2],
    leftLegRot: [0, 0, 0],
    rightLegRot: [0, 0, 0],
  },
  jalan: {
    bodyY: 0,
    bodyLeanX: 0.07,
    bodyLeanZ: 0,
    headRot: [0.04, 0, 0],
    leftArmRot: [-0.08, 0, 0.14],
    leftElbowRot: [-0.18, 0, 0],
    rightArmRot: [-0.68, -0.14, -0.08],
    rightElbowRot: [-0.35, 0, 0],
    leftLegRot: [0, 0, 0],
    rightLegRot: [0, 0, 0],
  },
  lihat_hp_kaget: {
    bodyY: 0,
    bodyLeanX: 0.08,
    bodyLeanZ: 0,
    headRot: [0.22, -0.06, 0.02],
    leftArmRot: [-0.45, 0.18, 0.14],
    leftElbowRot: [-0.35, 0, 0],
    rightArmRot: [-0.72, -0.18, -0.1],
    rightElbowRot: [-0.68, 0.18, 0],
    leftLegRot: [-0.03, 0, 0.02],
    rightLegRot: [0.03, 0, -0.02],
  },
  panik_pegang_hp: {
    bodyY: -0.01,
    bodyLeanX: 0.05,
    bodyLeanZ: 0,
    headRot: [0.06, 0, 0.02],
    leftArmRot: [-0.85, 0.25, 0.16],
    leftElbowRot: [-0.5, 0, 0],
    rightArmRot: [-0.92, -0.22, -0.12],
    rightElbowRot: [-0.55, 0.15, 0],
    leftLegRot: [-0.04, 0, 0.03],
    rightLegRot: [0.04, 0, -0.03],
    jitterAmp: 0.009,
  },
  angkat_hp_cari_sinyal: {
    bodyY: 0.03,
    bodyLeanX: -0.08,
    bodyLeanZ: -0.06,
    headRot: [-0.24, -0.1, 0.08],
    leftArmRot: [-0.2, 0, 0.25],
    rightArmRot: [-2.45, -0.1, -0.22],
    rightElbowRot: [-0.25, 0, 0],
    leftLegRot: [0, 0, 0.04],
    rightLegRot: [0, 0, -0.04],
    jitterAmp: 0.006,
  },
  garuk_kepala: {
    bodyY: 0,
    bodyLeanX: 0.03,
    bodyLeanZ: 0.05,
    headRot: [0.06, 0.08, -0.12],
    leftArmRot: [0.06, 0, 0.2],
    leftElbowRot: [-0.12, 0, 0],
    rightArmRot: [2.56, 0.22, -0.92],
    rightElbowRot: [0.14, 0, -0.88],
    leftLegRot: [0, 0, 0],
    rightLegRot: [0, 0, 0],
  },
  nunjuk: {
    bodyY: 0.01,
    bodyLeanX: 0.06,
    bodyLeanZ: 0,
    headRot: [-0.03, -0.06, 0],
    leftArmRot: [0.08, 0, 0.16],
    rightArmRot: [-0.95, -0.08, -0.06],
    rightElbowRot: [-0.45, 0, 0],
    leftLegRot: [-0.04, 0, 0],
    rightLegRot: [0.04, 0, 0],
  },
  nunduk_malu: {
    bodyY: -0.05,
    bodyLeanX: 0.22,
    bodyLeanZ: 0,
    headRot: [0.32, 0, 0.04],
    leftArmRot: [-0.35, 0.2, 0.08],
    leftElbowRot: [-0.3, 0, 0],
    rightArmRot: [-0.48, -0.2, -0.1],
    rightElbowRot: [-0.38, 0, 0],
    leftLegRot: [0.05, 0, 0],
    rightLegRot: [0.05, 0, 0],
  },
  tangan_di_pinggang: {
    bodyY: 0.01,
    bodyLeanX: -0.04,
    bodyLeanZ: 0.03,
    headRot: [-0.05, 0, -0.07],
    leftArmRot: [0.12, 0, 0.62],
    leftElbowRot: [0, 0, -0.55],
    rightArmRot: [0.12, 0, -0.62],
    rightElbowRot: [0, 0, 0.55],
    leftLegRot: [0, 0, 0.05],
    rightLegRot: [0, 0, -0.05],
  },
  pegang_dompet: {
    bodyY: 0,
    bodyLeanX: 0.06,
    bodyLeanZ: 0,
    headRot: [0.16, 0, 0],
    leftArmRot: [-0.52, 0.25, 0.1],
    leftElbowRot: [-0.4, 0, 0],
    rightArmRot: [-0.65, -0.2, -0.08],
    rightElbowRot: [-0.5, 0.12, 0],
    leftLegRot: [0, 0, 0],
    rightLegRot: [0, 0, 0],
  },
  cek_saku_kosong: {
    bodyY: -0.01,
    bodyLeanX: 0.08,
    bodyLeanZ: 0,
    headRot: [0.18, -0.08, 0.04],
    leftArmRot: [-0.22, 0.12, 0.2],
    leftElbowRot: [-0.48, 0.2, 0],
    rightArmRot: [-0.36, -0.18, -0.24],
    rightElbowRot: [-0.62, -0.15, 0],
    leftLegRot: [0, 0, 0.03],
    rightLegRot: [0, 0, -0.03],
  },
  dilema_tegang: {
    bodyY: -0.01,
    bodyLeanX: 0.05,
    bodyLeanZ: 0,
    headRot: [0.05, 0, 0.02],
    leftArmRot: [-0.42, 0.16, 0.12],
    leftElbowRot: [-0.46, 0, 0],
    rightArmRot: [-0.45, -0.16, -0.12],
    rightElbowRot: [-0.48, 0, 0],
    leftLegRot: [0, 0, 0.02],
    rightLegRot: [0, 0, -0.02],
    jitterAmp: 0.006,
  },
  melambaikan_tangan: {
    bodyY: 0.01,
    bodyLeanX: 0.06,
    bodyLeanZ: -0.03,
    headRot: [-0.04, -0.06, 0.04],
    leftArmRot: [-0.95, 0.25, 0.14],
    leftElbowRot: [-0.95, 0.2, 0],
    rightArmRot: [-1.25, -0.15, -0.28],
    rightElbowRot: [-0.45, 0, 0],
    leftLegRot: [-0.04, 0, 0.04],
    rightLegRot: [0.04, 0, -0.04],
  },
  terkejut_mundur: {
    bodyY: 0.03,
    bodyLeanX: -0.14,
    bodyLeanZ: 0,
    headRot: [-0.1, 0, 0.05],
    leftArmRot: [-0.72, -0.22, 0.58],
    leftElbowRot: [-0.32, 0, 0.1],
    rightArmRot: [-0.72, 0.22, -0.58],
    rightElbowRot: [-0.32, 0, -0.1],
    leftLegRot: [-0.1, 0, 0.04],
    rightLegRot: [0.08, 0, -0.04],
    jitterAmp: 0.011,
  },
  taruh_kopi: {
    bodyY: -0.01,
    bodyLeanX: 0.09,
    bodyLeanZ: -0.02,
    headRot: [0.12, 0.14, -0.04],
    leftArmRot: [-0.68, 0.28, 0.18],
    leftElbowRot: [-0.72, 0.35, -0.2],
    rightArmRot: [-0.92, -0.06, -0.05],
    rightElbowRot: [-0.38, 0, 0],
    leftLegRot: [-0.05, 0, 0],
    rightLegRot: [0.05, 0, 0],
  },
  sopan_buru_buru: {
    bodyY: 0.005,
    bodyLeanX: 0.06,
    bodyLeanZ: 0.02,
    headRot: [0.02, -0.04, 0.03],
    leftArmRot: [-0.48, 0.2, 0.16],
    leftElbowRot: [-0.55, 0.25, 0],
    rightArmRot: [-0.78, -0.1, -0.08],
    rightElbowRot: [-0.48, 0, 0],
    leftLegRot: [-0.03, 0, 0],
    rightLegRot: [0.03, 0, 0],
  },
  tolak_halus: {
    bodyY: 0,
    bodyLeanX: -0.02,
    bodyLeanZ: -0.02,
    headRot: [0.02, 0.06, -0.04],
    leftArmRot: [0.06, 0, 0.14],
    leftElbowRot: [-0.1, 0, 0],
    rightArmRot: [-1.05, -0.12, -0.16],
    rightElbowRot: [-0.75, 0, 0.08],
    leftLegRot: [0, 0, 0],
    rightLegRot: [0, 0, 0],
  },
  kasir_scan: {
    bodyY: 0,
    bodyLeanX: 0.05,
    bodyLeanZ: 0,
    headRot: [0.08, 0.04, 0],
    leftArmRot: [-0.32, 0.1, 0.15],
    leftElbowRot: [-0.35, 0, 0],
    rightArmRot: [-0.88, -0.12, -0.08],
    rightElbowRot: [-0.42, 0, 0],
    leftLegRot: [0, 0, 0],
    rightLegRot: [0, 0, 0],
  },
  kasir_geser_barang: {
    bodyY: 0,
    bodyLeanX: 0.08,
    bodyLeanZ: -0.03,
    headRot: [0.04, -0.05, 0],
    leftArmRot: [-0.28, 0.1, 0.14],
    leftElbowRot: [-0.28, 0, 0],
    rightArmRot: [-1.08, 0.08, -0.06],
    rightElbowRot: [-0.28, 0, 0],
    leftLegRot: [0, 0, 0],
    rightLegRot: [0, 0, 0],
  },
  tap_qris: {
    bodyY: -0.01,
    bodyLeanX: 0.09,
    bodyLeanZ: -0.03,
    headRot: [0.14, 0.12, -0.03],
    leftArmRot: [0.08, 0, 0.16],
    leftElbowRot: [-0.15, 0, 0],
    rightArmRot: [-1.12, 0.12, -0.12],
    rightElbowRot: [-0.28, 0, 0],
    leftLegRot: [-0.03, 0, 0],
    rightLegRot: [0.04, 0, 0],
    jitterAmp: 0.006,
  },
  cek_jam_tangan: {
    bodyY: 0,
    bodyLeanX: 0.05,
    bodyLeanZ: -0.04,
    headRot: [0.18, 0.22, -0.06],
    leftArmRot: [-0.82, 0.36, 0.22],
    leftElbowRot: [-0.88, 0.42, -0.25],
    rightArmRot: [0.08, 0, -0.16],
    rightElbowRot: [-0.12, 0, 0],
    leftLegRot: [0, 0, 0.03],
    rightLegRot: [-0.06, 0, -0.03],
  },
  antre_melotot: {
    bodyY: 0.01,
    bodyLeanX: 0.09,
    bodyLeanZ: 0.04,
    headRot: [-0.04, -0.08, -0.06],
    leftArmRot: [0.1, 0, 0.58],
    leftElbowRot: [0, 0, -0.52],
    rightArmRot: [0.1, 0, -0.58],
    rightElbowRot: [0, 0, 0.52],
    leftLegRot: [-0.04, 0, 0.04],
    rightLegRot: [0.04, 0, -0.04],
  },
  pegang_hp_syok: {
    bodyY: -0.025,
    bodyLeanX: 0.05,
    bodyLeanZ: 0.01,
    headRot: [0.08, -0.04, 0.03],
    leftArmRot: [-0.08, 0, 0.16],
    leftElbowRot: [-0.16, 0, 0],
    rightArmRot: [-0.58, -0.12, -0.1],
    rightElbowRot: [-0.74, 0.22, 0],
    leftLegRot: [-0.02, 0, 0.03],
    rightLegRot: [0.02, 0, -0.03],
    jitterAmp: 0.005,
  },
  duduk_cukur: {
    bodyY: -0.22,
    bodyLeanX: -0.04,
    bodyLeanZ: 0,
    headRot: [0.02, -0.08, 0],
    leftArmRot: [-0.35, 0.12, 0.18],
    leftElbowRot: [-0.55, 0, 0],
    rightArmRot: [-0.35, -0.12, -0.18],
    rightElbowRot: [-0.55, 0, 0],
    leftLegRot: [-1.42, 0, 0.06],
    rightLegRot: [-1.42, 0, -0.06],
  },
  duduk_kaku_cukur: {
    bodyY: -0.22,
    bodyLeanX: 0.02,
    bodyLeanZ: 0,
    headRot: [0.04, 0, 0.02],
    leftArmRot: [-0.42, 0.16, 0.12],
    leftElbowRot: [-0.72, 0, 0],
    rightArmRot: [-0.42, -0.16, -0.12],
    rightElbowRot: [-0.72, 0, 0],
    leftLegRot: [-1.45, 0, 0.03],
    rightLegRot: [-1.45, 0, -0.03],
    jitterAmp: 0.004,
  },
  pegang_clipper_cukur: {
    bodyY: 0,
    bodyLeanX: 0.08,
    bodyLeanZ: -0.04,
    headRot: [0.06, -0.14, 0],
    leftArmRot: [-0.48, 0.18, 0.16],
    leftElbowRot: [-0.45, 0, 0],
    rightArmRot: [-1.18, -0.16, -0.14],
    rightElbowRot: [-0.62, 0.22, 0],
    leftLegRot: [-0.03, 0, 0.03],
    rightLegRot: [0.03, 0, -0.03],
  },
  suap_taruh_sendok: {
    bodyY: 0,
    bodyLeanX: 0.08,
    bodyLeanZ: 0,
    headRot: [0.12, 0, 0],
    leftArmRot: [0.08, 0, 0.16],
    leftElbowRot: [-0.22, 0, 0],
    rightArmRot: [-0.52, -0.08, -0.06],
    rightElbowRot: [-0.38, 0, 0],
    leftLegRot: [0, 0, 0],
    rightLegRot: [0, 0, 0],
  },
};

interface VariantStyle {
  skin: string;
  hair: string;
  torso: string;
  sleeve: string;
  pants: string;
  shoe: string;
  hasVest?: boolean;
  vestColor?: string;
  capColor?: string;
  defaultAccessories: ActorAccessoryId[];
  rareBlink?: boolean;
  hairStyle: 'tuft' | 'cap' | 'bob' | 'bun' | 'flat';
  scale?: number;
}

const VARIANTS: Record<ActorVariantId, VariantStyle> = {
  hero_default: {
    skin: THEME.colors.skinWarm,
    hair: THEME.colors.hairDark,
    torso: THEME.colors.heroHoodie,
    sleeve: THEME.colors.heroHoodie,
    pants: THEME.colors.heroPants,
    shoe: '#EDEAE3',
    defaultAccessories: [], // Clean default; episodes opt into ['lanyard', 'wristwatch', 'sling_bag'] via JSON!
    hairStyle: 'tuft',
    scale: 1,
  },
  hero_raka_v2: {
    skin: '#FFD7BA',
    hair: '#1E1D24',
    torso: '#3B82F6',
    sleeve: '#3B82F6',
    pants: '#1E293B',
    shoe: '#F8FAFC',
    defaultAccessories: ['sling_bag', 'wristwatch'],
    hairStyle: 'tuft',
    scale: 1,
  },
  hero_casual_kaos: {
    skin: THEME.colors.skinWarm,
    hair: THEME.colors.hairDark,
    torso: '#EAE5DC',
    sleeve: THEME.colors.skinWarm, // Short-sleeve weekend t-shirt vibe
    pants: '#344256',
    shoe: '#D8D4CC',
    defaultAccessories: [],
    hairStyle: 'tuft',
    scale: 1,
  },
  pekerja_kantor: {
    skin: THEME.colors.skinLight,
    hair: THEME.colors.hairDark,
    torso: '#DCE4EE',
    sleeve: '#DCE4EE',
    pants: '#252B36',
    shoe: '#1E2026',
    defaultAccessories: ['lanyard', 'wristwatch'],
    hairStyle: 'flat',
    scale: 1.01,
  },
  driver_ojol: {
    skin: THEME.colors.skinTan,
    hair: THEME.colors.hairDark,
    torso: '#2D7D58',
    sleeve: '#26694A',
    pants: '#282C34',
    shoe: '#2B2E36',
    hasVest: true,
    vestColor: '#236346',
    capColor: '#2D7D58',
    defaultAccessories: ['sling_bag', 'wristwatch'],
    hairStyle: 'cap',
    scale: 1.0,
  },
  tukang_parkir: {
    skin: THEME.colors.skinTan,
    hair: '#1D1E24',
    torso: '#2C333F',
    sleeve: '#2C333F',
    pants: '#232730',
    shoe: '#1E2026',
    hasVest: true,
    vestColor: '#C9FA32',
    capColor: '#1E293B',
    defaultAccessories: ['rompi_neon', 'peluit'],
    hairStyle: 'cap',
    scale: 1.01,
  },
  kasir_rompi: {
    skin: THEME.colors.skinLight,
    hair: THEME.colors.hairBrown,
    torso: THEME.colors.kasirShirt,
    sleeve: THEME.colors.kasirShirt,
    pants: '#2C333F',
    shoe: '#26282E',
    hasVest: true,
    vestColor: THEME.colors.kasirVest,
    capColor: THEME.colors.kasirVest,
    defaultAccessories: ['nametag', 'apron_trim'],
    rareBlink: true,
    hairStyle: 'cap',
    scale: 1.0,
  },
  figuran_hoodie: {
    skin: THEME.colors.skinWarm,
    hair: '#1D1E24',
    torso: '#3E5C6E',
    sleeve: '#3E5C6E',
    pants: '#252932',
    shoe: '#D8D4CC',
    defaultAccessories: ['wristwatch'],
    hairStyle: 'tuft',
    scale: 1.06,
  },
  figuran_kemeja: {
    skin: THEME.colors.skinLight,
    hair: '#3A2E28',
    torso: '#6E8268',
    sleeve: '#6E8268',
    pants: '#3B3632',
    shoe: '#3A322C',
    defaultAccessories: [],
    hairStyle: 'flat',
    scale: 0.99,
  },
  figuran_ibu: {
    skin: '#C88D67',
    hair: '#5A3825',
    torso: '#B86B52',
    sleeve: '#B86B52',
    pants: '#342B30',
    shoe: '#4A3B3D',
    defaultAccessories: [],
    hairStyle: 'bun',
    scale: 0.91,
  },
  ibu_warteg: {
    skin: '#C88D67',
    hair: '#221C1A',
    torso: '#A4443F', // Classic warm daster/kebaya terracotta-maroon
    sleeve: '#A4443F',
    pants: '#3B2C28',
    shoe: '#4A3B3D',
    defaultAccessories: ['warteg_apron'],
    hairStyle: 'bun',
    scale: 0.95,
  },
  barista_kafe: {
    skin: THEME.colors.skinLight,
    hair: '#2A211B',
    torso: '#F1EBDD', // Crisp cream barista button-up shirt
    sleeve: '#F1EBDD',
    pants: '#242933',
    shoe: '#26282E',
    defaultAccessories: ['kafe_apron', 'nametag'],
    rareBlink: true,
    hairStyle: 'tuft',
    scale: 1.0,
  },
  tukang_cukur: {
    skin: THEME.colors.skinWarm,
    hair: '#1A1C22',
    torso: '#1F5E5B', // Bright emerald-teal barber shirt popping against white subway tiles!
    sleeve: '#1F5E5B',
    pants: '#1E242E',
    shoe: '#22262E',
    defaultAccessories: ['barber_apron', 'nametag'],
    rareBlink: true,
    hairStyle: 'tuft',
    scale: 1.02,
  },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerp3(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export interface CharacterRigProps {
  actorId?: string;
  speaker?: string | null;
  variant: ActorVariantId;
  accessories?: ActorAccessoryId[];
  position: [number, number, number];
  rotationY: number;
  state: ActorBeatState;
  prevState?: ActorBeatState;
  framesIntoBeat: number;
  beatDurationFrames?: number;
  frame: number;
  fps: number;
  mouthOpenness: number;
  lipSync?: boolean;
  cameraPosition?: [number, number, number];
  actorSeed: number;
}

const BASE_POSTURE_LOWER: Record<
  BasePostureId,
  { bodyY: number; leftLegRot: [number, number, number]; rightLegRot: [number, number, number] }
> = {
  standing: { bodyY: 0, leftLegRot: [0, 0, 0], rightLegRot: [0, 0, 0] },
  sitting: {
    bodyY: -0.12,
    leftLegRot: [-1.45, 0, 0.05],
    rightLegRot: [-1.45, 0, -0.05],
  },
  walking: { bodyY: 0, leftLegRot: [0, 0, 0], rightLegRot: [0, 0, 0] },
  riding: {
    bodyY: -0.18,
    leftLegRot: [-1.15, 0.14, 0.16],
    rightLegRot: [-1.15, -0.14, -0.16],
  },
};

function resolveActorPosture(state: ActorBeatState): BasePostureId {
  if (state.posture) return state.posture;
  if (state.pose === 'jalan' || state.walkFromSlot) return 'walking';
  if (state.pose === 'duduk_cukur' || state.pose === 'duduk_kaku_cukur') return 'sitting';
  return 'standing';
}

function resolveUpperBodyPoseForActing(pose: PoseId, acting?: ActingId): PoseId {
  if (pose !== 'idle' || !acting || acting === 'none') return pose;
  switch (acting) {
    case 'check_pocket':
      return 'cek_saku_kosong';
    case 'open_empty_wallet':
      return 'pegang_dompet';
    case 'nod_awkward':
      return 'sopan_buru_buru';
    case 'point_forward':
      return 'nunjuk';
    case 'micro_tremble':
    case 'frozen_tension':
      return 'dilema_tegang';
    case 'comedic_freeze':
    case 'glance_side':
    case 'look_at_camera':
    case 'fourth_wall_stare':
    case 'focus_monitor':
    case 'sigh_heavy':
    case 'head_shake_doubt':
    case 'listen_side_wall':
    case 'realization_turn_door':
    case 'mumble_self_talk':
    case 'shock_recoil':
    case 'double_take':
    case 'facepalm_slump':
    case 'plead_hands':
    case 'smug_lean':
    case 'shrug_helpless':
    case 'lean_in_curious':
      return 'idle';
  }
}

export const CharacterRig: React.FC<CharacterRigProps> = ({
  actorId,
  speaker,
  variant,
  accessories,
  position,
  rotationY,
  state,
  prevState,
  framesIntoBeat,
  beatDurationFrames,
  frame,
  fps,
  mouthOpenness,
  lipSync = true,
  cameraPosition,
  actorSeed,
}) => {
  const style = VARIANTS[variant];
  const activeAcc = new Set<ActorAccessoryId>(accessories ?? style.defaultAccessories);
  const effectiveActing = state.acting;
  const effectivePoseId = resolveUpperBodyPoseForActing(state.pose, effectiveActing);
  const prevPoseId = prevState
    ? resolveUpperBodyPoseForActing(prevState.pose, prevState.acting)
    : effectivePoseId;
  const targetPose = POSES[effectivePoseId];
  const fromPose = prevState ? POSES[prevPoseId] : targetPose;
  const activePosture = resolveActorPosture(state);
  const prevPosture = prevState ? resolveActorPosture(prevState) : activePosture;

  // v5.0 Organic Comedy Motion: Overlapping action springs (torso leads -> head +2f -> arms +3f)
  const blend = spring({
    frame: framesIntoBeat,
    fps,
    config: THEME.springs.snappy,
    durationInFrames: 12,
  });
  const headBlend = spring({
    frame: Math.max(0, framesIntoBeat - 2),
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.78 },
    durationInFrames: 15,
  });
  const armBlend = spring({
    frame: Math.max(0, framesIntoBeat - 3),
    fps,
    config: { damping: 13, stiffness: 195, mass: 0.85 },
    durationInFrames: 16,
  });

  const shadowTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
      g.addColorStop(0, 'rgba(12, 14, 20, 0.52)');
      g.addColorStop(0.55, 'rgba(12, 14, 20, 0.24)');
      g.addColorStop(1, 'rgba(12, 14, 20, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(c);
  }, []);

  useEffect(() => {
    return () => {
      shadowTex.dispose();
    };
  }, [shadowTex]);

  const t = frame / fps;
  const beatTimeSec = framesIntoBeat / fps;
  const isFourthWallStare = effectiveActing === 'fourth_wall_stare';
  const isNonSpeaker =
    (actorId ? speaker !== actorId : speaker === 'narator' || speaker === null) ||
    lipSync === false ||
    isFourthWallStare;

  // Enforce Point 2 & Inner-Monologue rule: When Narrator/silence/raka_inner is active, never lip-sync or lock mouth open
  const maxOpenFrames = Math.round(fps * 0.72);
  let effectiveMouth = state.face.mouth;
  if (isNonSpeaker && effectiveMouth === 'auto_lipsync') {
    effectiveMouth =
      state.face.eyes === 'panic_wide' || state.face.brows === 'worried'
        ? 'wavy_panic'
        : isFourthWallStare || lipSync === false
          ? 'flat_line'
          : 'closed_neutral';
  } else if (isNonSpeaker && effectiveMouth === 'open_gasp' && framesIntoBeat > maxOpenFrames) {
    effectiveMouth =
      state.face.eyes === 'panic_wide' || state.face.brows === 'worried'
        ? 'wavy_panic'
        : 'flat_line';
  }
  const effectiveState: ActorBeatState =
    effectiveMouth === state.face.mouth
      ? state
      : { ...state, face: { ...state.face, mouth: effectiveMouth } };

  const breath = Math.sin(t * 2.5 + actorSeed * 1.7) * 0.008;
  const talkBob = mouthOpenness > 0.15 ? mouthOpenness * 0.017 : 0;

  const isQueueMicro =
    state.pose === 'cek_jam_tangan' ||
    state.pose === 'antre_melotot' ||
    (variant !== 'hero_default' && variant !== 'kasir_rompi' && state.pose === 'idle_tunggu');
  const queueSwayZ = isQueueMicro ? Math.sin(t * 2.3 + actorSeed * 2.1) * 0.032 : 0;
  const footTap = state.pose === 'cek_jam_tangan' ? Math.max(0, Math.sin(t * 9.5)) * 0.14 : 0;
  const scratchWiggle = state.pose === 'garuk_kepala' ? Math.sin(t * 13.0) * 0.085 : 0;
  const pocketPat =
    (effectivePoseId === 'cek_saku_kosong' || effectiveActing === 'check_pocket') &&
    beatTimeSec < 0.95
      ? Math.sin(t * 15.0) * 0.14
      : 0;
  const pocketRevealPhase =
    effectivePoseId === 'cek_saku_kosong' || effectiveActing === 'check_pocket'
      ? interpolate(beatTimeSec, [0.85, 1.2], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const waveBeckon =
    effectivePoseId === 'melambaikan_tangan' ? Math.sin(t * 11.5) * 0.34 : 0;
  const awkwardNodPitch =
    effectiveActing === 'nod_awkward' && beatTimeSec < 0.72
      ? Math.max(0, Math.sin((beatTimeSec / 0.36) * Math.PI)) * 0.11
      : 0;
  const isPointForward = effectiveActing === 'point_forward';
  const pointBounce =
    isPointForward && beatTimeSec >= 0.6 && beatTimeSec <= 1.25
      ? Math.max(0, Math.sin(((beatTimeSec - 0.6) / 0.325) * Math.PI * 2)) * 0.2
      : 0;
  const isSuapSendok = effectivePoseId === 'suap_taruh_sendok';
  const spoonLowerT = isSuapSendok
    ? interpolate(beatTimeSec, [0.5, 1.1], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;

  // Point 1 + Tahap 4 Layer 2: Quick Attack (0..0.07s) + Smooth Decay (0.07..0.36s) micro-tremble focused on head & shoulders.
  // Never translate the character's root body on the floor, and settle into frozen tension after 0.36s!
  const isComedicFreeze = effectiveActing === 'comedic_freeze' || isFourthWallStare;
  const isFrozenTension = effectiveActing === 'frozen_tension';
  const isMicroTremble = effectiveActing === 'micro_tremble';
  const isTenseState =
    !isComedicFreeze &&
    (isMicroTremble ||
      isFrozenTension ||
      (targetPose.jitterAmp ?? 0) > 0 ||
      state.face.eyes === 'panic_wide' ||
      state.face.mouth === 'open_gasp' ||
      state.face.mouth === 'wavy_panic');
  const prevWasTense = prevState
    ? (POSES[prevPoseId].jitterAmp ?? 0) > 0 ||
      prevState.acting === 'micro_tremble' ||
      prevState.acting === 'frozen_tension' ||
      prevState.face.eyes === 'panic_wide' ||
      prevState.face.mouth === 'open_gasp' ||
      prevState.face.mouth === 'wavy_panic'
    : false;
  const shouldTriggerTremble =
    !isComedicFreeze &&
    !isFrozenTension &&
    isTenseState &&
    (isMicroTremble ||
      !prevWasTense ||
      effectivePoseId !== prevPoseId ||
      state.face.mouth === 'open_gasp');

  const attackFrames = Math.max(2, Math.round(fps * 0.07));
  const decayFrames = Math.max(attackFrames + 3, Math.round(fps * 0.36));
  let trembleEnv = 0;
  if (shouldTriggerTremble && framesIntoBeat <= decayFrames) {
    if (framesIntoBeat <= attackFrames) {
      trembleEnv = framesIntoBeat / attackFrames;
    } else {
      const d = (framesIntoBeat - attackFrames) / (decayFrames - attackFrames);
      trembleEnv = Math.pow(1 - d, 2.2);
    }
  }
  const headTrembleZ = trembleEnv > 0 ? Math.sin(frame * 2.3 + actorSeed) * 0.015 * trembleEnv : 0;
  const headTrembleY = trembleEnv > 0 ? Math.cos(frame * 2.8 + actorSeed) * 0.012 * trembleEnv : 0;
  const shoulderTrembleY = trembleEnv > 0 ? Math.sin(frame * 2.5 + actorSeed) * 0.004 * trembleEnv : 0;
  const shoulderTrembleZ = trembleEnv > 0 ? Math.cos(frame * 2.1 + actorSeed) * 0.012 * trembleEnv : 0;

  // Expressive Inner-Monologue Micro-Acting Layers (v4.2 Anti-Statue Upgrade)
  const isFocusMonitor = effectiveActing === 'focus_monitor';
  const isSighHeavy = effectiveActing === 'sigh_heavy';
  const isHeadShakeDoubt = effectiveActing === 'head_shake_doubt';
  const isListenSideWall = effectiveActing === 'listen_side_wall';
  const isRealizationTurnDoor = effectiveActing === 'realization_turn_door';
  const isMumbleSelfTalk = effectiveActing === 'mumble_self_talk';

  // v5.0 Organic Comedy Motion Acting Primitives (safe for both sitting & standing)
  const isShockRecoil = effectiveActing === 'shock_recoil';
  const isDoubleTake = effectiveActing === 'double_take';
  const isFacepalmSlump = effectiveActing === 'facepalm_slump';
  const isPleadHands = effectiveActing === 'plead_hands';
  const isSmugLean = effectiveActing === 'smug_lean';
  const isShrugHelpless = effectiveActing === 'shrug_helpless';
  const isLeanInCurious = effectiveActing === 'lean_in_curious';

  // Shock recoil: crisp anticipation -> sharp snap-back peak at 0.14s -> tense settled hold
  const recoilPeak = isShockRecoil
    ? interpolate(beatTimeSec, [0, 0.05, 0.14, 0.34], [0, 0.35, 1, 0.52], {
        easing: THEME.easings.outCubic,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const recoilBurst = isShockRecoil
    ? interpolate(beatTimeSec, [0.02, 0.12, 0.28], [0, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Double-take: quick glance (-0.42) -> brief return (+0.05) -> whip-snap back (-0.62 -> -0.54)
  const doubleTakeYaw = isDoubleTake
    ? interpolate(
        beatTimeSec,
        [0, 0.18, 0.30, 0.42, 0.54, 0.66],
        [0, -0.42, 0.04, 0.06, -0.62, -0.52],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
      )
    : 0;
  const doubleTakeSnap = isDoubleTake
    ? interpolate(beatTimeSec, [0.42, 0.54, 0.72], [0, 1, 0.65], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Facepalm slump: hand rises to forehead (0..0.28s), then torso & head sag defeated
  const facepalmArmT = isFacepalmSlump
    ? interpolate(beatTimeSec, [0.02, 0.26], [0, 1], {
        easing: THEME.easings.outCubic,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const facepalmSagT = isFacepalmSlump
    ? interpolate(beatTimeSec, [0.22, 0.85], [0, 1], {
        easing: THEME.easings.inOutCubic,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Plead hands: earnest rhythmic hand emphasis synced to speech/tempo
  const pleadT = isPleadHands
    ? interpolate(beatTimeSec, [0, 0.22], [0, 1], {
        easing: THEME.easings.outCubic,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const pleadPulse = isPleadHands
    ? Math.sin(t * 7.8 + actorSeed) * (0.08 + mouthOpenness * 0.14) * pleadT
    : 0;

  // Smug lean: relaxed lean-back + subtle confident nod
  const smugT = isSmugLean
    ? interpolate(beatTimeSec, [0, 0.28], [0, 1], {
        easing: THEME.easings.outCubic,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const smugNod =
    isSmugLean && beatTimeSec >= 0.25 && beatTimeSec <= 1.05
      ? Math.sin(((beatTimeSec - 0.25) / 0.4) * Math.PI * 2) * 0.065
      : 0;

  // Shrug helpless: shoulders lift + arms spread open + wry head tilt
  const shrugT = isShrugHelpless
    ? interpolate(beatTimeSec, [0.04, 0.24, 0.65, 1.3], [0, 1.08, 0.92, 0.82], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Lean-in curious: torso leans forward + skeptical head tilt
  const curiousT = isLeanInCurious
    ? interpolate(beatTimeSec, [0.04, 0.30], [0, 1], {
        easing: THEME.easings.outCubic,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Auto Conversational Gesture (alive hand/head/shoulder rhythm while speaking; restrained for deadpan NPCs)
  const isDeadpanSpeaker =
    style.rareBlink ||
    state.face.eyes === 'deadpan' ||
    state.face.eyes === 'deadpan_glance_up' ||
    state.face.eyes === 'blank_void';
  const hasExplicitArmActing =
    isPointForward ||
    isSuapSendok ||
    isFacepalmSlump ||
    isPleadHands ||
    isShockRecoil ||
    isShrugHelpless ||
    effectiveActing === 'check_pocket' ||
    effectiveActing === 'open_empty_wallet' ||
    effectivePoseId === 'garuk_kepala' ||
    effectivePoseId === 'pegang_clipper_cukur' ||
    effectivePoseId === 'melambaikan_tangan';
  const talkEnergy =
    !isNonSpeaker && !isComedicFreeze && mouthOpenness > 0.1
      ? Math.min(1, mouthOpenness * 1.35) * (isDeadpanSpeaker ? 0.26 : 1)
      : 0;
  const talkGestureWave = talkEnergy > 0 ? Math.sin(t * 6.4 + actorSeed * 1.9) * talkEnergy : 0;
  const talkHeadTilt = talkEnergy > 0 ? Math.sin(t * 4.3 + actorSeed) * 0.048 * talkEnergy : 0;
  const talkArmFreeRight =
    !hasExplicitArmActing && talkEnergy > 0
      ? (state.prop === 'none' ? 1 : 0.24) * talkEnergy
      : 0;
  const talkArmFreeLeft =
    !hasExplicitArmActing && talkEnergy > 0
      ? (!state.leftProp || state.leftProp === 'none' ? 0.72 : 0.18) * talkEnergy
      : 0;

  const sighWave = isSighHeavy
    ? interpolate(beatTimeSec, [0.15, 0.55, 1.35, 1.95], [0, 1, 0.85, 0.25], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const doubtShakeEnv = isHeadShakeDoubt
    ? interpolate(beatTimeSec, [0.12, 0.35, 1.75, 2.3], [0, 1, 0.85, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const doubtShakeYaw = isHeadShakeDoubt
    ? Math.sin((beatTimeSec - 0.12) * 5.2) * 0.16 * doubtShakeEnv
    : 0;
  const listenTurnT = isListenSideWall
    ? interpolate(beatTimeSec, [0.08, 0.42], [0, 1], {
        easing: THEME.easings.outCubic,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const realizationTurnT = isRealizationTurnDoor
    ? interpolate(beatTimeSec, [0.42, 1.48], [0, 1], {
        easing: THEME.easings.inOutCubic,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Frozen tension after tremble decays: slightly raised shoulders, still posture
  const frozenTensionProgress = isTenseState
    ? interpolate(framesIntoBeat, [attackFrames, decayFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const shoulderTensionLift =
    (isTenseState ? 0.014 * frozenTensionProgress : 0) +
    shoulderTrembleY -
    sighWave * 0.016 +
    recoilPeak * 0.026 +
    doubleTakeSnap * 0.016 -
    facepalmSagT * 0.02 +
    shrugT * 0.032 +
    talkEnergy * 0.006;

  // Point 1 + Tahap 4 Layer 2 Micro-acting: motivated eye-glances & head orientation
  let microGlanceX = 0;
  let headMicroGlanceY = 0;
  if (isDoubleTake) {
    microGlanceX = doubleTakeYaw < -0.15 ? -0.95 : 0;
    headMicroGlanceY = doubleTakeYaw;
  } else if (isFocusMonitor) {
    // Look naturally toward the monitor on Raka's right (-X world / -yaw)
    microGlanceX = -0.82;
    headMicroGlanceY = -0.28 * headBlend + Math.sin(t * 1.4) * 0.025;
  } else if (isSighHeavy) {
    microGlanceX = -0.45;
    headMicroGlanceY = -0.18 * headBlend;
  } else if (isHeadShakeDoubt) {
    microGlanceX = beatTimeSec < 1.1 ? -0.75 : 0.15;
    headMicroGlanceY = doubtShakeYaw - 0.1 * (1 - doubtShakeEnv);
  } else if (isListenSideWall) {
    // Sharp attentive turn & eye glance toward East side wall / door (+X)
    microGlanceX = 0.95 * listenTurnT;
    headMicroGlanceY = 0.42 * listenTurnT;
  } else if (isRealizationTurnDoor) {
    // Hold focus briefly then slowly turn head & eyes toward door (+X)
    microGlanceX = lerp(-0.35, 0.9, realizationTurnT);
    headMicroGlanceY = lerp(-0.14, 0.48, realizationTurnT);
  } else if (isMumbleSelfTalk) {
    microGlanceX = Math.sin(t * 2.1 + actorSeed) * 0.45;
    headMicroGlanceY = Math.sin(t * 1.65 + actorSeed) * 0.09;
  } else if (
    (effectiveActing === 'glance_side' || (isTenseState && isNonSpeaker)) &&
    state.face.eyes !== 'side_eye_left' &&
    state.face.eyes !== 'side_eye_right'
  ) {
    if (effectiveActing === 'glance_side') {
      const gStart = 0.2;
      const gEnd = 0.85;
      if (beatTimeSec >= gStart && beatTimeSec <= gEnd) {
        const p = Math.sin(((beatTimeSec - gStart) / (gEnd - gStart)) * Math.PI);
        microGlanceX = -p;
        headMicroGlanceY = -0.055 * p;
      }
    } else if (beatTimeSec >= 0.65 && beatTimeSec <= 1.05) {
      const p = Math.sin(((beatTimeSec - 0.65) / 0.4) * Math.PI);
      microGlanceX = -p;
      headMicroGlanceY = -0.045 * p;
    } else if (beatTimeSec >= 1.3 && beatTimeSec <= 1.72) {
      const p = Math.sin(((beatTimeSec - 1.3) / 0.42) * Math.PI);
      microGlanceX = p;
      headMicroGlanceY = 0.04 * p;
    }
  }

  const jitterX = 0;
  const jitterZ = 0;

  const isWalking = activePosture === 'walking' || effectivePoseId === 'jalan';
  const walkPhase = t * 7.8;
  const walkSwing = isWalking ? Math.sin(walkPhase) : 0;
  const walkBob = isWalking ? Math.abs(Math.sin(walkPhase)) * 0.046 : 0;

  const isDefeatedHold = effectivePoseId === 'pegang_hp_syok' || effectivePoseId === 'nunduk_malu';
  const slumpProgress = isDefeatedHold
    ? interpolate(framesIntoBeat, [0, 75], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // LAYER 1 (Base Posture lower body) + LAYER 2 (Upper body acting):
  // Sitting/riding lower-body pose stays intact regardless of upper-body acting!
  const targetPostureLower = BASE_POSTURE_LOWER[activePosture];
  const fromPostureLower = BASE_POSTURE_LOWER[prevPosture];
  const usesExplicitPostureLower = activePosture === 'sitting' || activePosture === 'riding';

  const baseBodyY = usesExplicitPostureLower
    ? lerp(fromPostureLower.bodyY, targetPostureLower.bodyY, blend)
    : lerp(fromPose.bodyY, targetPose.bodyY, blend);
  const bodyY =
    baseBodyY +
    (variant === 'hero_raka_v2' ? 0 : breath) +
    walkBob -
    slumpProgress * 0.022 -
    sighWave * 0.015 +
    recoilBurst * 0.024 -
    facepalmSagT * 0.026;
  const bodyLeanX =
    lerp(fromPose.bodyLeanX, targetPose.bodyLeanX, blend) +
    slumpProgress * 0.045 +
    awkwardNodPitch * 0.45 +
    (isFocusMonitor || isSighHeavy ? 0.085 * blend : 0) -
    recoilPeak * 0.17 -
    doubleTakeSnap * 0.06 +
    facepalmSagT * 0.18 +
    pleadT * 0.09 -
    smugT * 0.1 +
    curiousT * 0.15 +
    (isComedicFreeze ? 0 : Math.sin(t * 2.4 + actorSeed) * 0.008);
  const bodyLeanZ =
    lerp(fromPose.bodyLeanZ, targetPose.bodyLeanZ, blend) +
    queueSwayZ +
    shoulderTrembleZ +
    smugT * 0.045 +
    talkGestureWave * 0.022 +
    (isWalking ? Math.sin(walkPhase) * 0.035 : 0);

  const shoulderOutOffset =
    effectivePoseId === 'terkejut_mundur' ||
    effectivePoseId === 'garuk_kepala' ||
    effectivePoseId === 'angkat_hp_cari_sinyal' ||
    isShockRecoil ||
    isShrugHelpless
      ? 0.038 * armBlend
      : 0;

  // Head uses headBlend (2-frame lag) and arms use armBlend (3-frame lag) for organic overlapping action!
  const headRot = lerp3(fromPose.headRot, targetPose.headRot, headBlend);
  if (isSuapSendok) {
    headRot[0] = lerp(0.04, 0.16, spoonLowerT);
  }
  const leftArmRotBase = lerp3(fromPose.leftArmRot, targetPose.leftArmRot, armBlend);
  const leftElbowBase = lerp3(
    fromPose.leftElbowRot ?? ZERO3,
    targetPose.leftElbowRot ?? ZERO3,
    armBlend,
  );
  const rightArmRotBase = lerp3(fromPose.rightArmRot, targetPose.rightArmRot, armBlend);
  const rightElbowBase = lerp3(
    fromPose.rightElbowRot ?? ZERO3,
    targetPose.rightElbowRot ?? ZERO3,
    armBlend,
  );
  const rightArmPitchTarget = isSuapSendok
    ? lerp(-1.42, -0.52, spoonLowerT)
    : isPointForward
      ? -1.32
      : isFacepalmSlump
        ? lerp(rightArmRotBase[0], -1.72, facepalmArmT)
        : isShockRecoil
          ? lerp(rightArmRotBase[0], -0.96, recoilPeak)
          : isPleadHands
            ? lerp(rightArmRotBase[0], -0.88, pleadT) - pleadPulse
            : isShrugHelpless
              ? lerp(rightArmRotBase[0], -0.52, Math.min(1, shrugT))
              : isLeanInCurious
                ? lerp(rightArmRotBase[0], -0.78, curiousT)
                : isFocusMonitor || isSighHeavy
                  ? lerp(rightArmRotBase[0], -0.68, armBlend)
                  : rightArmRotBase[0];
  const rightElbowPitchTarget = isSuapSendok
    ? lerp(-1.25, -0.38, spoonLowerT)
    : isPointForward
      ? -0.12
      : isFacepalmSlump
        ? lerp(rightElbowBase[0], -1.16, facepalmArmT)
        : isShockRecoil
          ? lerp(rightElbowBase[0], -0.82, recoilPeak)
          : isPleadHands
            ? lerp(rightElbowBase[0], -0.82, pleadT) - pleadPulse * 0.65
            : isShrugHelpless
              ? lerp(rightElbowBase[0], -0.92, Math.min(1, shrugT))
              : isLeanInCurious
                ? lerp(rightElbowBase[0], -0.74, curiousT)
                : isSmugLean
                  ? lerp(rightElbowBase[0], -0.36, smugT)
                  : isFocusMonitor || isSighHeavy
                    ? lerp(rightElbowBase[0], -0.44, armBlend)
                    : rightElbowBase[0];
  const leftArmPitchTarget = isShockRecoil
    ? lerp(leftArmRotBase[0], -0.96, recoilPeak)
    : isPleadHands
      ? lerp(leftArmRotBase[0], -0.88, pleadT) + pleadPulse * 0.85
      : isShrugHelpless
        ? lerp(leftArmRotBase[0], -0.52, Math.min(1, shrugT))
        : leftArmRotBase[0];
  const leftElbowPitchTarget = isShockRecoil
    ? lerp(leftElbowBase[0], -0.82, recoilPeak)
    : isPleadHands
      ? lerp(leftElbowBase[0], -0.82, pleadT) + pleadPulse * 0.55
      : isShrugHelpless
        ? lerp(leftElbowBase[0], -0.92, Math.min(1, shrugT))
        : isSmugLean
          ? lerp(leftElbowBase[0], -0.36, smugT)
          : leftElbowBase[0];
  const leftLegRotBase = usesExplicitPostureLower
    ? lerp3(fromPostureLower.leftLegRot, targetPostureLower.leftLegRot, blend)
    : lerp3(fromPose.leftLegRot, targetPose.leftLegRot, blend);
  const rightLegRotBase = usesExplicitPostureLower
    ? lerp3(fromPostureLower.rightLegRot, targetPostureLower.rightLegRot, blend)
    : lerp3(fromPose.rightLegRot, targetPose.rightLegRot, blend);

  // Point 3: Smooth pocket-draw animation when kunci_motor newly appears
  const isLeftKey = state.leftProp === 'kunci_motor' || state.leftProp === 'kunci_dan_kantong';
  const prevWasLeftKey =
    prevState?.leftProp === 'kunci_motor' || prevState?.leftProp === 'kunci_dan_kantong';
  const isNewLeftKey = isLeftKey && !prevWasLeftKey;
  const leftPocketPhase = isNewLeftKey
    ? interpolate(framesIntoBeat, [0, 5, 12], [0, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const leftPropScale = isNewLeftKey
    ? interpolate(framesIntoBeat, [0, 4, 9], [0, 0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;

  const isRightKey = state.prop === 'kunci_motor' || state.prop === 'kunci_dan_kantong';
  const prevWasRightKey =
    prevState?.prop === 'kunci_motor' || prevState?.prop === 'kunci_dan_kantong';
  const isNewRightKey = isRightKey && !prevWasRightKey;
  const rightPocketPhase = isNewRightKey
    ? interpolate(framesIntoBeat, [0, 5, 12], [0, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const rightPropScale =
    state.prop === 'sendok_makan' && isSuapSendok
      ? interpolate(beatTimeSec, [1.05, 1.15], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : isNewRightKey
        ? interpolate(framesIntoBeat, [0, 4, 9], [0, 0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 1;

  // Point 4: When an NPC holds keranjang_belanja, relax that arm naturally at the side instead of hip-akimbo
  const holdingLeftBasket = state.leftProp === 'keranjang_belanja';
  const holdingRightBasket = state.prop === 'keranjang_belanja';

  const leftArmRot: [number, number, number] = holdingLeftBasket
    ? [0.06 - walkSwing * 0.14, 0, 0.18]
    : [
        leftArmPitchTarget -
          (!state.leftProp || state.leftProp === 'none' ? walkSwing * 0.42 : walkSwing * 0.14) +
          leftPocketPhase * 0.34 +
          pocketPat * 0.7 -
          pocketRevealPhase * 0.38 -
          talkArmFreeLeft * (0.28 + Math.max(0, -talkGestureWave) * 0.16),
        leftArmRotBase[1] + pleadT * 0.34,
        leftArmRotBase[2] +
          leftPocketPhase * 0.06 +
          pocketRevealPhase * 0.08 +
          recoilPeak * 0.28 +
          shrugT * 0.42 +
          smugT * 0.16 +
          talkArmFreeLeft * 0.08,
      ];
  const leftElbowFinal: [number, number, number] = holdingLeftBasket
    ? [-0.14, 0, 0]
    : [
        leftElbowPitchTarget -
          leftPocketPhase * 0.25 +
          pocketPat * 0.8 +
          pocketRevealPhase * 0.12 -
          talkArmFreeLeft * 0.34,
        leftElbowBase[1],
        leftElbowBase[2],
      ];

  const rightArmRot: [number, number, number] = holdingRightBasket
    ? [0.06 + walkSwing * 0.14, 0, -0.18]
    : [
        rightArmPitchTarget +
          (state.prop === 'none' ? walkSwing * 0.42 : walkSwing * 0.14) +
          rightPocketPhase * 0.34 -
          pocketPat * 0.7 -
          pocketRevealPhase * 0.45 +
          waveBeckon * 0.45 -
          pointBounce -
          talkArmFreeRight * (0.34 + Math.max(0, talkGestureWave) * 0.2),
        rightArmRotBase[1] - pleadT * 0.34 + facepalmArmT * 0.24,
        rightArmRotBase[2] -
          rightPocketPhase * 0.06 -
          pocketRevealPhase * 0.1 -
          recoilPeak * 0.28 -
          shrugT * 0.42 -
          smugT * 0.16 -
          talkArmFreeRight * 0.08,
      ];
  const rightElbowRot: [number, number, number] = holdingRightBasket
    ? [-0.14, 0, 0]
    : [
        rightElbowPitchTarget -
          rightPocketPhase * 0.25 -
          pocketPat * 0.8 +
          pocketRevealPhase * 0.14 +
          waveBeckon +
          pointBounce * 0.5 -
          talkArmFreeRight * 0.42,
        rightElbowBase[1],
        rightElbowBase[2] + scratchWiggle,
      ];

  const leftLegRot: [number, number, number] = [
    leftLegRotBase[0] + walkSwing * 0.54,
    leftLegRotBase[1],
    leftLegRotBase[2],
  ];
  const rightLegRot: [number, number, number] = [
    rightLegRotBase[0] - walkSwing * 0.54 - footTap,
    rightLegRotBase[1],
    rightLegRotBase[2],
  ];

  const scale = style.scale ?? 1;
  const isLookingAtCamera =
    Boolean(state.lookAtCamera) ||
    effectiveActing === 'look_at_camera' ||
    isFourthWallStare;
  const wasLookingAtCamera = Boolean(
    prevState &&
      (prevState.lookAtCamera ||
        prevState.acting === 'look_at_camera' ||
        prevState.acting === 'fourth_wall_stare'),
  );
  const lookTurnFrames = Math.max(4, Math.round(fps * 0.24));
  const lookBlend = isLookingAtCamera
    ? wasLookingAtCamera
      ? 1
      : interpolate(framesIntoBeat, [0, lookTurnFrames], [0, 1], {
          easing: THEME.easings.outCubic,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
    : wasLookingAtCamera
      ? interpolate(framesIntoBeat, [0, lookTurnFrames], [1, 0], {
          easing: THEME.easings.outCubic,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  let headCamPitch = 0;
  let headCamYaw = 0;
  let eyeTrackX = 0;
  let eyeTrackY = 0;
  if (lookBlend > 0.001 && cameraPosition) {
    const eyeWorldY =
      variant === 'hero_raka_v2'
        ? position[1] + (1.11 + bodyY) * 1.22
        : position[1] + (1.44 + bodyY) * scale;
    const dx = cameraPosition[0] - position[0];
    const dy = cameraPosition[1] - eyeWorldY;
    const dz = cameraPosition[2] - position[2];
    const distXZ = Math.max(0.15, Math.hypot(dx, dz));
    const worldCamYaw = Math.atan2(dx, dz);
    const rawRelYaw = Math.atan2(
      Math.sin(worldCamYaw - rotationY),
      Math.cos(worldCamYaw - rotationY),
    );
    const clampedRelYaw = Math.max(-1.25, Math.min(1.25, rawRelYaw));
    headCamYaw = Math.max(-1.02, Math.min(1.02, clampedRelYaw * 0.84));
    const residualYaw = clampedRelYaw - headCamYaw;

    const rawPitch = -Math.atan2(dy, distXZ);
    const clampedPitch = Math.max(-0.32, Math.min(0.32, rawPitch));
    headCamPitch = Math.max(-0.26, Math.min(0.26, clampedPitch * 0.8));
    const residualPitch = clampedPitch - headCamPitch;

    eyeTrackX = Math.max(-1, Math.min(1, (residualYaw / 0.26) * lookBlend));
    eyeTrackY = Math.max(-1, Math.min(1, (-residualPitch / 0.16) * lookBlend));
  }

  let slowBlinkAmount = 0;
  const suppressAllBlink = state.face.autoBlink === false || state.face.eyes === 'blank_void';
  if (suppressAllBlink) {
    slowBlinkAmount = 0;
  } else if (isFourthWallStare) {
    const totalF = Math.max(20, beatDurationFrames ?? Math.round(fps * 1.0));
    const blinkStart = Math.round(totalF * 0.38);
    const blinkDur = Math.max(7, Math.round(fps * 0.26));
    const bf = framesIntoBeat - blinkStart;
    if (bf >= 0 && bf <= blinkDur) {
      const p = bf / blinkDur;
      if (p < 0.35) slowBlinkAmount = p / 0.35;
      else if (p < 0.55) slowBlinkAmount = 1;
      else slowBlinkAmount = Math.max(0, 1 - (p - 0.55) / 0.45);
    }
  } else if (isSighHeavy) {
    // Deliberate heavy tired blink synced with shoulder sigh drop
    const blinkStart = Math.round(fps * 0.25);
    const blinkDur = Math.max(10, Math.round(fps * 0.48));
    const bf = framesIntoBeat - blinkStart;
    if (bf >= 0 && bf <= blinkDur) {
      const p = bf / blinkDur;
      if (p < 0.3) slowBlinkAmount = p / 0.3;
      else if (p < 0.65) slowBlinkAmount = 1;
      else slowBlinkAmount = Math.max(0, 1 - (p - 0.65) / 0.35);
    }
  }

  const actingHeadPitch =
    (isFocusMonitor ? 0.08 * headBlend + Math.sin(t * 1.8) * 0.018 : 0) +
    (isSighHeavy ? 0.14 * sighWave : 0) +
    (isListenSideWall ? -0.03 * listenTurnT : 0) +
    (isRealizationTurnDoor ? -0.04 * realizationTurnT : 0) -
    recoilPeak * 0.11 +
    facepalmSagT * 0.26 -
    smugT * 0.09 +
    smugNod -
    curiousT * 0.06;
  const actingHeadRoll =
    (isListenSideWall ? -0.09 * listenTurnT : 0) +
    (isHeadShakeDoubt ? doubtShakeYaw * 0.25 : 0) +
    doubleTakeSnap * 0.09 +
    pleadT * 0.07 -
    smugT * 0.065 +
    shrugT * 0.13 -
    curiousT * 0.11 +
    talkHeadTilt;

  const extraHeadPitch = lerp(prevState?.headPitchRad ?? 0, state.headPitchRad ?? 0, headBlend);
  const extraHeadYaw = lerp(prevState?.headYawRad ?? 0, state.headYawRad ?? 0, headBlend);
  const baseHeadPitch =
    headRot[0] + talkBob * 1.4 + slumpProgress * 0.085 + awkwardNodPitch + actingHeadPitch + extraHeadPitch;
  const baseHeadYaw =
    headRot[1] +
    (isComedicFreeze ? 0 : Math.sin(t * 1.35 + actorSeed) * 0.022 * (1 - lookBlend * 0.85)) +
    headTrembleY +
    headMicroGlanceY * (1 - lookBlend) +
    extraHeadYaw;
  const headFinalRot: [number, number, number] = [
    lerp(baseHeadPitch, headCamPitch + talkBob * 0.9, lookBlend),
    lerp(baseHeadYaw, headCamYaw + headTrembleY, lookBlend),
    headRot[2] + (isLookingAtCamera ? 0.025 * lookBlend : 0) + headTrembleZ + actingHeadRoll,
  ];

  const headGeom = useRoundedBox(0.54, 0.5, 0.48, 5, 0.1);
  const earGeom = useRoundedBox(0.08, 0.13, 0.09, 3, 0.035);
  const torsoGeom = useRoundedBox(0.46, 0.56, 0.3, 4, 0.08);
  const vestGeom = useRoundedBox(0.485, 0.48, 0.32, 4, 0.07);
  const upperArmGeom = useRoundedBox(0.14, 0.24, 0.14, 4, 0.05);
  const forearmGeom = useRoundedBox(0.132, 0.23, 0.132, 4, 0.048);
  const handGeom = useRoundedBox(0.12, 0.12, 0.12, 4, 0.05);
  const thighGeom = useRoundedBox(0.17, 0.25, 0.18, 4, 0.055);
  const shinGeom = useRoundedBox(0.16, 0.24, 0.17, 4, 0.05);
  const shoeGeom = useRoundedBox(0.19, 0.12, 0.28, 4, 0.045);
  const hairTopGeom = useRoundedBox(0.57, 0.16, 0.52, 4, 0.07);
  const hairBackGeom = useRoundedBox(0.56, 0.36, 0.14, 4, 0.06);
  const capBrimGeom = useRoundedBox(0.38, 0.04, 0.24, 3, 0.018);
  const badgeGeom = useRoundedBox(0.095, 0.125, 0.016, 3, 0.008);
  const nameTagGeom = useRoundedBox(0.105, 0.048, 0.014, 3, 0.006);
  const slingPouchGeom = useRoundedBox(0.18, 0.13, 0.09, 3, 0.025);

  const baseSquashY = interpolate(blend, [0, 0.35, 0.72, 1], [1, 0.976, 1.009, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const squashY =
    baseSquashY +
    recoilBurst * 0.055 -
    facepalmSagT * 0.048 +
    shrugT * 0.025 +
    doubleTakeSnap * 0.022;
  const headScaleBoost = 1 + recoilBurst * 0.04 + doubleTakeSnap * 0.03;
  const faceChanged = Boolean(
    prevState &&
      (prevState.face.eyes !== effectiveState.face.eyes ||
        prevState.face.brows !== effectiveState.face.brows ||
        prevState.face.mouth !== effectiveState.face.mouth ||
        prevState.face.fx !== effectiveState.face.fx),
  );

  const isRushing =
    isWalking || state.pose === 'taruh_kopi' || state.pose === 'sopan_buru_buru';
  const lanyardSwing =
    Math.sin(t * (isRushing ? 6.2 : 2.5) + actorSeed) * (isRushing ? 0.12 : 0.025);

  if (variant === 'hero_raka_v2') {
    return (
      <RakaV2Rig
        position={position}
        rotationY={rotationY}
        state={effectiveState}
        activeAcc={activeAcc}
        frame={frame}
        fps={fps}
        mouthOpenness={mouthOpenness}
        actorSeed={actorSeed}
        shadowTex={shadowTex}
        bodyY={bodyY}
        bodyLeanX={bodyLeanX}
        bodyLeanZ={bodyLeanZ}
        headFinalRot={headFinalRot}
        leftArmRot={leftArmRot}
        leftElbowRot={leftElbowFinal}
        rightArmRot={rightArmRot}
        rightElbowRot={rightElbowRot}
        leftLegRot={leftLegRot}
        rightLegRot={rightLegRot}
        jitterX={jitterX}
        jitterZ={jitterZ}
        shoulderTensionLift={shoulderTensionLift}
        microGlanceX={microGlanceX}
        eyeTrackX={eyeTrackX}
        eyeTrackY={eyeTrackY}
        isFourthWallStare={isFourthWallStare}
        slowBlinkAmount={slowBlinkAmount}
        leftPropScale={leftPropScale}
        rightPropScale={rightPropScale}
        breathPhase={Math.sin(t * 2.5 + actorSeed * 1.7)}
        isTenseState={isTenseState}
        framesIntoBeat={framesIntoBeat}
        faceChanged={faceChanged}
        squashY={squashY}
        headScaleBoost={headScaleBoost}
      />
    );
  }

  const sitAmount =
    activePosture === 'sitting'
      ? prevPosture === 'sitting'
        ? 1
        : blend
      : prevPosture === 'sitting'
        ? 1 - blend
        : 0;
  const legPivotY = 0.56 + sitAmount * (bodyY - 0.08);
  const kneeRotX = sitAmount * 1.42;

  return (
    <group
      position={[position[0] + jitterX, position[1], position[2] + jitterZ]}
      rotation={[0, rotationY, 0]}
      scale={[scale, scale * squashY, scale]}
    >
      {/* GROUND CONTACT SHADOW */}
      <mesh position={[0, 0.006, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.74, 0.66]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      {/* LEGS (Articulated thigh + knee + shin so sitting bends naturally without clipping!) */}
      <group position={[-0.12, legPivotY, 0]} rotation={leftLegRot}>
        <mesh geometry={thighGeom} position={[0, -0.115, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={style.pants} roughness={0.85} />
        </mesh>
        <group position={[0, -0.22, 0]} rotation={[kneeRotX, 0, 0]}>
          <mesh geometry={shinGeom} position={[0, -0.12, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={style.pants} roughness={0.85} />
          </mesh>
          <mesh geometry={shoeGeom} position={[0, -0.26, 0.045]} castShadow receiveShadow>
            <meshStandardMaterial color={style.shoe} roughness={0.7} />
          </mesh>
        </group>
      </group>

      <group position={[0.12, legPivotY, 0]} rotation={rightLegRot}>
        <mesh geometry={thighGeom} position={[0, -0.115, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={style.pants} roughness={0.85} />
        </mesh>
        <group position={[0, -0.22, 0]} rotation={[kneeRotX, 0, 0]}>
          <mesh geometry={shinGeom} position={[0, -0.12, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={style.pants} roughness={0.85} />
          </mesh>
          <mesh geometry={shoeGeom} position={[0, -0.26, 0.045]} castShadow receiveShadow>
            <meshStandardMaterial color={style.shoe} roughness={0.7} />
          </mesh>
        </group>
      </group>

      {/* UPPER BODY PIVOT */}
      <group position={[0, 0.58 + bodyY, 0]} rotation={[bodyLeanX, 0, bodyLeanZ]}>
        {/* TORSO */}
        <mesh geometry={torsoGeom} position={[0, 0.28, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={style.torso} roughness={0.82} />
        </mesh>

        {/* VEST BASE (Cashier / Driver / Uniform) */}
        {style.hasVest && (
          <group>
            <mesh geometry={vestGeom} position={[0, 0.27, 0]} castShadow receiveShadow>
              <meshStandardMaterial color={style.vestColor ?? '#C94D3B'} roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.28, 0.162]}>
              <boxGeometry args={[0.026, 0.44, 0.01]} />
              <meshStandardMaterial color="#1E242E" roughness={0.8} transparent opacity={0.35} />
            </mesh>
          </group>
        )}

        {/* MODULAR ACCESSORY: NEON SAFETY VEST STRIPES & WHISTLE (Tukang Parkir) */}
        {activeAcc.has('rompi_neon') && (
          <group>
            <mesh position={[0, 0.16, 0.164]}>
              <boxGeometry args={[0.48, 0.036, 0.012]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.35} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.28, 0.164]}>
              <boxGeometry args={[0.48, 0.036, 0.012]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.35} metalness={0.35} />
            </mesh>
          </group>
        )}
        {activeAcc.has('peluit') && (
          <group position={[0, 0.52, 0.15]}>
            <mesh position={[-0.042, -0.09, 0.006]} rotation={[0, 0, 0.34]}>
              <boxGeometry args={[0.014, 0.2, 0.008]} />
              <meshStandardMaterial color="#1E293B" roughness={0.7} />
            </mesh>
            <mesh position={[0.042, -0.09, 0.006]} rotation={[0, 0, -0.34]}>
              <boxGeometry args={[0.014, 0.2, 0.008]} />
              <meshStandardMaterial color="#1E293B" roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.19, 0.018]} castShadow>
              <cylinderGeometry args={[0.018, 0.018, 0.04, 12]} />
              <meshStandardMaterial color="#FF5A1F" roughness={0.38} />
            </mesh>
            <mesh position={[0, -0.18, 0.038]}>
              <boxGeometry args={[0.016, 0.014, 0.028]} />
              <meshStandardMaterial color="#FF5A1F" roughness={0.38} />
            </mesh>
          </group>
        )}

        {/* MODULAR ACCESSORY 1: APRON TRIM STRIPES */}
        {activeAcc.has('apron_trim') && (
          <group>
            <mesh position={[0, 0.095, 0.163]}>
              <boxGeometry args={[0.46, 0.032, 0.012]} />
              <meshStandardMaterial color={THEME.colors.minimarketStripeB} roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.062, 0.163]}>
              <boxGeometry args={[0.46, 0.024, 0.012]} />
              <meshStandardMaterial color={THEME.colors.minimarketStripeC} roughness={0.6} />
            </mesh>
          </group>
        )}

        {/* MODULAR ACCESSORY: BARBER CAPE (Kain Penutup Cukur) */}
        {activeAcc.has('barber_cape') && (
          <group>
            {/* White neck collar strip */}
            <mesh position={[0, 0.56, 0]} castShadow>
              <cylinderGeometry args={[0.175, 0.19, 0.055, 18]} />
              <meshStandardMaterial color="#F7F5EF" roughness={0.8} />
            </mesh>
            {/* Draped cape body */}
            <mesh position={[0, 0.22, 0.02]} castShadow>
              <cylinderGeometry args={[0.21, 0.34, 0.66, 20]} />
              <meshStandardMaterial color="#1F2633" roughness={0.85} />
            </mesh>
          </group>
        )}

        {/* MODULAR ACCESSORY: BARBER APRON (Celemek Tukang Cukur) */}
        {activeAcc.has('barber_apron') && (
          <group>
            <mesh position={[0, 0.24, 0.166]} castShadow>
              <boxGeometry args={[0.38, 0.46, 0.016]} />
              <meshStandardMaterial color="#4A3222" roughness={0.68} />
            </mesh>
            <mesh position={[0, 0.28, 0.176]}>
              <boxGeometry args={[0.18, 0.12, 0.01]} />
              <meshStandardMaterial color="#382518" roughness={0.72} />
            </mesh>
          </group>
        )}

        {/* MODULAR ACCESSORY: WARTEG APRON (Celemek Ibu Warteg dengan saku uang & strip kain) */}
        {activeAcc.has('warteg_apron') && (
          <group>
            {/* Neck strap loop */}
            <mesh position={[-0.08, 0.5, 0.155]} rotation={[0, 0, -0.18]}>
              <boxGeometry args={[0.024, 0.14, 0.01]} />
              <meshStandardMaterial color="#2A9D8F" roughness={0.78} />
            </mesh>
            <mesh position={[0.08, 0.5, 0.155]} rotation={[0, 0, 0.18]}>
              <boxGeometry args={[0.024, 0.14, 0.01]} />
              <meshStandardMaterial color="#2A9D8F" roughness={0.78} />
            </mesh>
            {/* Warm cream/sage cloth apron body */}
            <mesh position={[0, 0.23, 0.166]} castShadow>
              <boxGeometry args={[0.4, 0.48, 0.016]} />
              <meshStandardMaterial color="#F3E6CE" roughness={0.84} />
            </mesh>
            {/* Tosca border stripe */}
            <mesh position={[0, 0.03, 0.176]}>
              <boxGeometry args={[0.4, 0.055, 0.008]} />
              <meshStandardMaterial color="#2A9D8F" roughness={0.8} />
            </mesh>
            {/* Front pocket for cash/change */}
            <mesh position={[0, 0.19, 0.178]} castShadow>
              <boxGeometry args={[0.24, 0.15, 0.012]} />
              <meshStandardMaterial color="#E2CEAE" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.26, 0.185]}>
              <boxGeometry args={[0.24, 0.024, 0.008]} />
              <meshStandardMaterial color="#D97706" roughness={0.75} />
            </mesh>
          </group>
        )}

        {/* MODULAR ACCESSORY: KAFE APRON (Celemek Kanvas Barista Olive-Espresso) */}
        {activeAcc.has('kafe_apron') && (
          <group>
            <mesh position={[-0.08, 0.5, 0.155]} rotation={[0, 0, -0.18]}>
              <boxGeometry args={[0.022, 0.14, 0.01]} />
              <meshStandardMaterial color="#4B3424" roughness={0.72} />
            </mesh>
            <mesh position={[0.08, 0.5, 0.155]} rotation={[0, 0, 0.18]}>
              <boxGeometry args={[0.022, 0.14, 0.01]} />
              <meshStandardMaterial color="#4B3424" roughness={0.72} />
            </mesh>
            <mesh position={[0, 0.23, 0.166]} castShadow>
              <boxGeometry args={[0.4, 0.48, 0.016]} />
              <meshStandardMaterial color="#2E5344" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.19, 0.178]} castShadow>
              <boxGeometry args={[0.22, 0.14, 0.012]} />
              <meshStandardMaterial color="#234235" roughness={0.76} />
            </mesh>
            <mesh position={[0, 0.26, 0.185]}>
              <boxGeometry args={[0.22, 0.02, 0.008]} />
              <meshStandardMaterial color="#8A5A36" roughness={0.65} />
            </mesh>
          </group>
        )}

        {/* MODULAR ACCESSORY 2: CHEST NAME TAG */}
        {activeAcc.has('nametag') && (
          <group position={[0.125, 0.39, 0.166]}>
            <mesh geometry={nameTagGeom}>
              <meshStandardMaterial color="#F7F4EB" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.01, 0.008]}>
              <planeGeometry args={[0.084, 0.012]} />
              <meshBasicMaterial color={THEME.colors.minimarketStripeA} />
            </mesh>
            <mesh position={[0, -0.008, 0.008]}>
              <planeGeometry args={[0.068, 0.008]} />
              <meshBasicMaterial color="#1E293B" />
            </mesh>
          </group>
        )}

        {/* MODULAR ACCESSORY 3: LANYARD + ID CARD BADGE */}
        {activeAcc.has('lanyard') && (
          <group position={[0, 0.52, 0.148]} rotation={[0.04, 0, lanyardSwing]}>
            <mesh position={[-0.048, -0.11, 0.006]} rotation={[0, 0, 0.34]}>
              <boxGeometry args={[0.018, 0.24, 0.01]} />
              <meshStandardMaterial color="#1E293B" roughness={0.7} />
            </mesh>
            <mesh position={[0.048, -0.11, 0.006]} rotation={[0, 0, -0.34]}>
              <boxGeometry args={[0.018, 0.24, 0.01]} />
              <meshStandardMaterial color="#1E293B" roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.22, 0.01]}>
              <boxGeometry args={[0.024, 0.025, 0.014]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.35} metalness={0.5} />
            </mesh>
            <group position={[0, -0.295, 0.014]}>
              <mesh geometry={badgeGeom} castShadow>
                <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.038, 0.009]}>
                <planeGeometry args={[0.078, 0.026]} />
                <meshBasicMaterial color="#E7B448" />
              </mesh>
              <mesh position={[0, -0.012, 0.009]}>
                <planeGeometry args={[0.062, 0.042]} />
                <meshBasicMaterial color="#94A3B8" />
              </mesh>
            </group>
          </group>
        )}

        {/* MODULAR ACCESSORY 4: CROSS-BODY SLING BAG (Tas Selempang) */}
        {activeAcc.has('sling_bag') && (
          <group>
            {/* Front & Back Diagonal Strap */}
            <mesh position={[0.01, 0.29, 0.156]} rotation={[0, 0, 0.68]}>
              <boxGeometry args={[0.042, 0.56, 0.014]} />
              <meshStandardMaterial color="#1F242D" roughness={0.75} />
            </mesh>
            <mesh position={[0.01, 0.29, -0.156]} rotation={[0, 0, -0.68]}>
              <boxGeometry args={[0.042, 0.56, 0.014]} />
              <meshStandardMaterial color="#1F242D" roughness={0.75} />
            </mesh>
            {/* Compact Hip/Chest Sling Pouch */}
            <mesh
              geometry={slingPouchGeom}
              position={[-0.14, 0.12, 0.155]}
              rotation={[0, 0.18, -0.16]}
              castShadow
            >
              <meshStandardMaterial color="#272D38" roughness={0.68} />
            </mesh>
          </group>
        )}

        {/* Collar Detail */}
        <mesh position={[0, 0.56, 0.01]} castShadow>
          <cylinderGeometry args={[0.13, 0.15, 0.07, 16]} />
          <meshStandardMaterial color={style.skin} roughness={0.68} />
        </mesh>

        {/* ARTICULATED LEFT ARM */}
        <group position={[-0.31 - shoulderOutOffset, 0.48 + shoulderTensionLift, 0]} rotation={leftArmRot}>
          <mesh geometry={upperArmGeom} position={[0, -0.1, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={style.sleeve} roughness={0.82} />
          </mesh>
          <group position={[0, -0.21, 0]} rotation={leftElbowFinal}>
            <mesh geometry={forearmGeom} position={[0, -0.1, 0]} castShadow receiveShadow>
              <meshStandardMaterial color={style.sleeve} roughness={0.82} />
            </mesh>
            {/* MODULAR ACCESSORY 5: WRISTWATCH */}
            {activeAcc.has('wristwatch') && (
              <group position={[0, -0.165, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.068, 0.068, 0.026, 14]} />
                  <meshStandardMaterial color="#1E242E" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0, 0.068]}>
                  <boxGeometry args={[0.048, 0.042, 0.014]} />
                  <meshStandardMaterial color="#E2E8F0" roughness={0.3} metalness={0.5} />
                </mesh>
              </group>
            )}
            <mesh geometry={handGeom} position={[0, -0.21, 0]} castShadow>
              <meshStandardMaterial color={style.skin} roughness={0.68} />
            </mesh>
            <group position={[0, -0.22, 0.04]}>
              <HandProp
                prop={state.leftProp ?? 'none'}
                frame={frame}
                fps={fps}
                hand="left"
                propScale={leftPropScale}
              />
            </group>
          </group>
        </group>

        {/* ARTICULATED RIGHT ARM */}
        <group position={[0.31 + shoulderOutOffset, 0.48 + shoulderTensionLift, 0]} rotation={rightArmRot}>
          <mesh geometry={upperArmGeom} position={[0, -0.1, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={style.sleeve} roughness={0.82} />
          </mesh>
          <group position={[0, -0.21, 0]} rotation={rightElbowRot}>
            <mesh geometry={forearmGeom} position={[0, -0.1, 0]} castShadow receiveShadow>
              <meshStandardMaterial color={style.sleeve} roughness={0.82} />
            </mesh>
            <mesh geometry={handGeom} position={[0, -0.21, 0]} castShadow>
              <meshStandardMaterial color={style.skin} roughness={0.68} />
            </mesh>
            <group position={[0, -0.22, 0.04]}>
              <HandProp
                prop={state.prop}
                frame={frame}
                fps={fps}
                hand="right"
                phoneGlowFace={state.phoneGlowFace}
                propScale={rightPropScale}
              />
            </group>
          </group>
        </group>

        {/* HEAD GROUP */}
        <group position={[0, 0.86, 0]} rotation={headFinalRot}>
          <mesh geometry={headGeom} castShadow>
            <meshStandardMaterial color={style.skin} roughness={0.62} />
          </mesh>
          <mesh geometry={earGeom} position={[-0.28, -0.01, -0.02]} castShadow>
            <meshStandardMaterial color={style.skin} roughness={0.68} />
          </mesh>
          <mesh geometry={earGeom} position={[0.28, -0.01, -0.02]} castShadow>
            <meshStandardMaterial color={style.skin} roughness={0.68} />
          </mesh>

          {activeAcc.has('kerudung') ? (
            <group>
              {/* Modest headscarf / kerudung framing the face & neck */}
              <mesh geometry={hairTopGeom} position={[0, 0.23, -0.01]} castShadow>
                <meshStandardMaterial color="#E6CFAF" roughness={0.85} />
              </mesh>
              <mesh geometry={hairBackGeom} position={[0, 0.0, -0.21]} castShadow>
                <meshStandardMaterial color="#E6CFAF" roughness={0.85} />
              </mesh>
              <mesh position={[-0.27, -0.04, -0.03]} castShadow>
                <boxGeometry args={[0.09, 0.42, 0.38]} />
                <meshStandardMaterial color="#E6CFAF" roughness={0.85} />
              </mesh>
              <mesh position={[0.27, -0.04, -0.03]} castShadow>
                <boxGeometry args={[0.09, 0.42, 0.38]} />
                <meshStandardMaterial color="#E6CFAF" roughness={0.85} />
              </mesh>
              <mesh position={[0, -0.26, 0.12]} castShadow>
                <cylinderGeometry args={[0.18, 0.24, 0.18, 14]} />
                <meshStandardMaterial color="#DEC29C" roughness={0.85} />
              </mesh>
            </group>
          ) : style.hairStyle === 'cap' ? (
            <group position={[0, 0.24, 0]}>
              <mesh geometry={hairTopGeom} castShadow>
                <meshStandardMaterial color={style.capColor ?? '#C94D3B'} roughness={0.75} />
              </mesh>
              <mesh position={[0, -0.03, 0.255]}>
                <boxGeometry args={[0.38, 0.022, 0.02]} />
                <meshStandardMaterial color={THEME.colors.minimarketStripeB} roughness={0.6} />
              </mesh>
              <mesh geometry={capBrimGeom} position={[0, -0.05, 0.24]} castShadow>
                <meshStandardMaterial color={style.capColor ?? '#C94D3B'} roughness={0.75} />
              </mesh>
              <mesh geometry={hairBackGeom} position={[0, -0.22, -0.21]} castShadow>
                <meshStandardMaterial color={style.hair} roughness={0.85} />
              </mesh>
            </group>
          ) : (
            <group>
              <mesh geometry={hairTopGeom} position={[0, 0.23, -0.01]} castShadow>
                <meshStandardMaterial color={style.hair} roughness={0.85} />
              </mesh>
              <mesh geometry={hairBackGeom} position={[0, 0.04, -0.21]} castShadow>
                <meshStandardMaterial color={style.hair} roughness={0.85} />
              </mesh>
              {style.hairStyle === 'tuft' && (
                <mesh position={[0.08, 0.32, 0.14]} rotation={[0.2, 0.2, -0.35]} castShadow>
                  <boxGeometry args={[0.14, 0.1, 0.14]} />
                  <meshStandardMaterial color={style.hair} roughness={0.85} />
                </mesh>
              )}
              {style.hairStyle === 'bob' && (
                <>
                  <mesh position={[-0.27, -0.02, -0.05]} castShadow>
                    <boxGeometry args={[0.09, 0.34, 0.32]} />
                    <meshStandardMaterial color={style.hair} roughness={0.85} />
                  </mesh>
                  <mesh position={[0.27, -0.02, -0.05]} castShadow>
                    <boxGeometry args={[0.09, 0.34, 0.32]} />
                    <meshStandardMaterial color={style.hair} roughness={0.85} />
                  </mesh>
                </>
              )}
              {style.hairStyle === 'bun' && (
                <>
                  {/* Distinct side locks + classic top/back hair bun (sanggul) + hair pin + bangs */}
                  <mesh position={[-0.26, 0.02, -0.02]} castShadow>
                    <boxGeometry args={[0.08, 0.28, 0.28]} />
                    <meshStandardMaterial color={style.hair} roughness={0.82} />
                  </mesh>
                  <mesh position={[0.26, 0.02, -0.02]} castShadow>
                    <boxGeometry args={[0.08, 0.28, 0.28]} />
                    <meshStandardMaterial color={style.hair} roughness={0.82} />
                  </mesh>
                  <mesh position={[0, 0.27, -0.25]} castShadow>
                    <sphereGeometry args={[0.165, 16, 14]} />
                    <meshStandardMaterial color={style.hair} roughness={0.8} />
                  </mesh>
                  <mesh position={[0.12, 0.32, -0.25]} rotation={[0, 0, -0.55]}>
                    <cylinderGeometry args={[0.01, 0.01, 0.22, 8]} />
                    <meshStandardMaterial color="#D99B4E" roughness={0.35} metalness={0.45} />
                  </mesh>
                  <mesh position={[-0.1, 0.19, 0.22]} rotation={[0.1, 0, -0.18]} castShadow>
                    <boxGeometry args={[0.24, 0.07, 0.08]} />
                    <meshStandardMaterial color={style.hair} roughness={0.82} />
                  </mesh>
                </>
              )}
            </group>
          )}

          <ProceduralFace
            face={effectiveState.face}
            mouthOpenness={mouthOpenness}
            frame={frame}
            fps={fps}
            actorSeed={actorSeed}
            rareBlink={style.rareBlink}
            eyeTrackX={eyeTrackX}
            eyeTrackY={eyeTrackY}
            isFourthWallStare={isFourthWallStare}
            slowBlinkAmount={slowBlinkAmount}
            position={[0, -0.01, 0.245]}
            size={[0.45, 0.43]}
          />
        </group>
      </group>
    </group>
  );
};
