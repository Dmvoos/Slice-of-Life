import * as THREE from 'three';

export type RoughnessSurfaceKind =
  | 'wall_matte'
  | 'wood_satin'
  | 'tile_floor'
  | 'asphalt_coarse'
  | 'counter_laminate'
  // Direct 1.0-multiplied PBR roughness kinds (used with material roughness={1.0})
  | 'warteg_wall_matte'
  | 'warteg_wood_satin'
  | 'warteg_floor_tile'
  | 'brushed_steel'
  | 'ceramic_glaze'
  | 'plastic_matte';

export type MicroBumpKind =
  | 'brushed_steel'
  | 'wood_grain'
  | 'ceramic_pores'
  | 'wall_plaster'
  | 'plastic_grain';

const TEXTURE_CACHE = new Map<string, THREE.CanvasTexture>();

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a cached procedural grayscale roughnessMap so background surfaces
 * (tables, floors, walls) never look uniformly plastic.
 * Remember: Three.js multiplies material.roughness * roughnessMap.g.
 */
export function getRoughnessVariationMap(
  kind: RoughnessSurfaceKind,
  repeatX = 2,
  repeatY = 2,
): THREE.CanvasTexture | undefined {
  if (typeof document === 'undefined') return undefined;
  const key = `${kind}:${repeatX}:${repeatY}`;
  const cached = TEXTURE_CACHE.get(key);
  if (cached) return cached;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;

  const ranges: Record<RoughnessSurfaceKind, { min: number; max: number; seed: number; streaks: boolean }> = {
    wall_matte: { min: 218, max: 254, seed: 101, streaks: false },
    wood_satin: { min: 175, max: 245, seed: 202, streaks: true },
    tile_floor: { min: 165, max: 242, seed: 303, streaks: false },
    asphalt_coarse: { min: 210, max: 255, seed: 404, streaks: false },
    counter_laminate: { min: 182, max: 244, seed: 505, streaks: true },
    // Direct-calibrated PBR ranges (for roughness={1.0})
    warteg_wall_matte: { min: 208, max: 244, seed: 606, streaks: false },
    warteg_wood_satin: { min: 122, max: 178, seed: 707, streaks: true },
    warteg_floor_tile: { min: 88, max: 132, seed: 808, streaks: false },
    brushed_steel: { min: 56, max: 96, seed: 909, streaks: true },
    ceramic_glaze: { min: 48, max: 82, seed: 1010, streaks: false },
    plastic_matte: { min: 124, max: 162, seed: 1111, streaks: false },
  };

  const cfg = ranges[kind];
  const rand = mulberry32(cfg.seed);
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const rowBias = cfg.streaks ? (rand() - 0.5) * 20 : 0;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const base = cfg.min + rand() * (cfg.max - cfg.min) + rowBias;
      const v = Math.max(30, Math.min(255, Math.round(base)));
      img.data[idx] = v;
      img.data[idx + 1] = v;
      img.data[idx + 2] = v;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  if (cfg.streaks) {
    ctx.globalAlpha = 0.22;
    for (let i = 0; i < 28; i++) {
      const y = rand() * size;
      const shade = Math.round(cfg.min + rand() * (cfg.max - cfg.min));
      ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
      ctx.lineWidth = 1 + rand() * 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + (rand() - 0.5) * 4);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;

  TEXTURE_CACHE.set(key, tex);
  return tex;
}

/**
 * Generates a subtle grayscale procedural bumpMap for micro-imperfections
 * (brushed steel streaks, wood grain, ceramic pores, plaster) without tangent-space artifacts.
 */
export function getMicroBumpMap(
  kind: MicroBumpKind,
  repeatX = 2,
  repeatY = 2,
): THREE.CanvasTexture | undefined {
  if (typeof document === 'undefined') return undefined;
  const key = `bump:${kind}:${repeatX}:${repeatY}`;
  const cached = TEXTURE_CACHE.get(key);
  if (cached) return cached;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;

  const cfgs: Record<MicroBumpKind, { contrast: number; streaks: boolean; seed: number }> = {
    brushed_steel: { contrast: 32, streaks: true, seed: 2101 },
    wood_grain: { contrast: 40, streaks: true, seed: 2202 },
    ceramic_pores: { contrast: 18, streaks: false, seed: 2303 },
    wall_plaster: { contrast: 28, streaks: false, seed: 2404 },
    plastic_grain: { contrast: 20, streaks: false, seed: 2505 },
  };

  const cfg = cfgs[kind];
  const rand = mulberry32(cfg.seed);
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const rowBias = cfg.streaks ? (rand() - 0.5) * cfg.contrast : 0;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const delta = (rand() - 0.5) * cfg.contrast + rowBias;
      const v = Math.max(60, Math.min(200, Math.round(128 + delta)));
      img.data[idx] = v;
      img.data[idx + 1] = v;
      img.data[idx + 2] = v;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  if (cfg.streaks) {
    ctx.globalAlpha = 0.25;
    for (let i = 0; i < 36; i++) {
      const y = rand() * size;
      const shade = Math.round(128 + (rand() - 0.5) * cfg.contrast * 1.4);
      ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;

  TEXTURE_CACHE.set(key, tex);
  return tex;
}
