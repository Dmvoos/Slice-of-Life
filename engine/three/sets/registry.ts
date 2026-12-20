import type {
  ActorSlotId,
  CameraPresetId,
  SceneId,
} from '../../schema/timeline.schema';
import {
  KASIR_CAMERAS,
  KASIR_SLOTS,
  type CameraPresetConfig,
  type SlotTransform,
} from './KasirMinimarket';
import { LUAR_CAMERAS, LUAR_SLOTS } from './LuarMinimarket';
import { BARBERSHOP_CAMERAS, BARBERSHOP_SLOTS } from './Barbershop';
import { WARTEG_CAMERAS, WARTEG_SLOTS } from './Warteg';
import { KAFE_CAMERAS, KAFE_SLOTS } from './Kafe';
import { KOSAN_CAMERAS, KOSAN_SLOTS } from './Kosan';
export * from './spatialLayout';
export * from './stageManifest';

const DEFAULT_SLOT: SlotTransform = { position: [0, 0, 0], rotationY: 0 };

const DEFAULT_CAMERA: CameraPresetConfig = {
  position: [2.5, 2.3, 3.5],
  lookAt: [0, 1.1, 0],
  fov: 40,
};

export function resolveSlotTransform(
  scene: SceneId,
  slot: ActorSlotId,
): SlotTransform {
  if (scene === 'stage_kosan') {
    return KOSAN_SLOTS[slot] ?? KASIR_SLOTS[slot] ?? DEFAULT_SLOT;
  }
  if (scene === 'stage_kafe') {
    return KAFE_SLOTS[slot] ?? KASIR_SLOTS[slot] ?? DEFAULT_SLOT;
  }
  if (scene === 'stage_warteg') {
    return WARTEG_SLOTS[slot] ?? KASIR_SLOTS[slot] ?? DEFAULT_SLOT;
  }
  if (scene === 'barbershop') {
    return BARBERSHOP_SLOTS[slot] ?? KASIR_SLOTS[slot] ?? DEFAULT_SLOT;
  }
  if (scene === 'luar_minimarket') {
    return LUAR_SLOTS[slot] ?? KASIR_SLOTS[slot] ?? DEFAULT_SLOT;
  }
  return KASIR_SLOTS[slot] ?? LUAR_SLOTS[slot] ?? DEFAULT_SLOT;
}

export function resolveCameraPreset(
  scene: SceneId,
  preset: CameraPresetId,
): CameraPresetConfig {
  if (scene === 'stage_kosan') {
    return KOSAN_CAMERAS[preset] ?? KASIR_CAMERAS[preset] ?? DEFAULT_CAMERA;
  }
  if (scene === 'stage_kafe') {
    return KAFE_CAMERAS[preset] ?? KASIR_CAMERAS[preset] ?? DEFAULT_CAMERA;
  }
  if (scene === 'stage_warteg') {
    return WARTEG_CAMERAS[preset] ?? KASIR_CAMERAS[preset] ?? DEFAULT_CAMERA;
  }
  if (scene === 'barbershop') {
    return BARBERSHOP_CAMERAS[preset] ?? KASIR_CAMERAS[preset] ?? DEFAULT_CAMERA;
  }
  if (scene === 'luar_minimarket') {
    return LUAR_CAMERAS[preset] ?? KASIR_CAMERAS[preset] ?? DEFAULT_CAMERA;
  }
  return KASIR_CAMERAS[preset] ?? LUAR_CAMERAS[preset] ?? DEFAULT_CAMERA;
}
