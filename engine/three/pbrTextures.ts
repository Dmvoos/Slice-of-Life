import * as THREE from 'three';

// ============================================================================
// HIGH-CRAFT PROCEDURAL MULTI-MAP PBR TEXTURE & IN-MEMORY HDRI ENGINE
// Generates synchronized Albedo + Tangent-Space Normal + Calibrated Roughness
// maps (512x512) with seamless periodic FBM noise, plus zero-XHR HalfFloat HDRI.
// ============================================================================

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
}

const PBR_SET_CACHE = new Map<string, PbrTextureSet>();
const HDRI_CACHE = new Map<string, THREE.DataTexture>();

function hash2Periodic(ix: number, iy: number, px: number, py: number, seed: number): number {
  const x = ((ix % px) + px) % px;
  const y = ((iy % py) + py) % py;
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function periodicValueNoise(
  u: number,
  v: number,
  freqX: number,
  freqY: number,
  seed: number,
): number {
  const x = u * freqX;
  const y = v * freqY;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = smoothstep(x - x0);
  const ty = smoothstep(y - y0);

  const v00 = hash2Periodic(x0, y0, freqX, freqY, seed);
  const v10 = hash2Periodic(x0 + 1, y0, freqX, freqY, seed);
  const v01 = hash2Periodic(x0, y0 + 1, freqX, freqY, seed);
  const v11 = hash2Periodic(x0 + 1, y0 + 1, freqX, freqY, seed);

  const nx0 = v00 + (v10 - v00) * tx;
  const nx1 = v01 + (v11 - v01) * tx;
  return nx0 + (nx1 - nx0) * ty;
}

function periodicFbm(
  u: number,
  v: number,
  baseFreqX: number,
  baseFreqY: number,
  octaves: number,
  seed: number,
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = baseFreqX;
  let fy = baseFreqY;
  for (let i = 0; i < octaves; i++) {
    sum += amp * periodicValueNoise(u, v, fx, fy, seed + i * 97);
    norm += amp;
    amp *= 0.5;
    fx *= 2;
    fy *= 2;
  }
  return sum / norm;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

/**
 * Converts a scalar heightfield [0..1] into a seamless tangent-space Normal DataTexture
 * using a Sobel kernel. Works in headless Chromium & file:// without external assets.
 */
function heightfieldToNormalTexture(
  height: Float32Array,
  size: number,
  strength: number,
  repeatX: number,
  repeatY: number,
): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  const sample = (x: number, y: number): number => {
    const sx = ((x % size) + size) % size;
    const sy = ((y % size) + size) % size;
    return height[sy * size + sx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;

      let nx = -dx;
      let ny = dy; // Canvas/UV Y-down orientation
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * size + x) * 4;
      data[idx] = clampByte((nx * 0.5 + 0.5) * 255);
      data[idx + 1] = clampByte((ny * 0.5 + 0.5) * 255);
      data[idx + 2] = clampByte((nz * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.NoColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function grayscaleToDataTexture(
  values: Uint8Array,
  size: number,
  repeatX: number,
  repeatY: number,
): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const v = values[i];
    const idx = i * 4;
    data[idx] = v;
    data[idx + 1] = v;
    data[idx + 2] = v;
    data[idx + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.NoColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function makeAlbedoCanvasTexture(
  pixels: Uint8ClampedArray,
  size: number,
  repeatX: number,
  repeatY: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    img.data.set(pixels);
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1. KERAMIK LANTAI KOSAN 40x40cm — Warm Cream Terrazzo Ceramic
 * Recessed beveled grout lines, mineral terrazzo flecks, per-tile tone variation,
 * glazed satin tile center (roughness 0.26..0.38) vs gritty matte grout (0.94).
 */
export function getKosanFloorTilePbr(repeatX = 5.5, repeatY = 5.5): PbrTextureSet | undefined {
  if (typeof document === 'undefined') return undefined;
  const key = `kosan_floor:${repeatX}:${repeatY}`;
  const cached = PBR_SET_CACHE.get(key);
  if (cached) return cached;

  const size = 512;
  const tilesPerAxis = 2; // 2x2 tiles per texture tile for variation
  const tilePx = size / tilesPerAxis;
  const pixels = new Uint8ClampedArray(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const ty = Math.floor(y / tilePx);
    const ly = (y % tilePx) / tilePx;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const tx = Math.floor(x / tilePx);
      const lx = (x % tilePx) / tilePx;

      const edgeDist = Math.min(lx, 1 - lx, ly, 1 - ly);
      const groutWidth = 0.018;
      const bevelWidth = 0.044;

      const tileSeed = tx * 13 + ty * 31 + 7;
      const tileTone = (hash2Periodic(tx, ty, tilesPerAxis, tilesPerAxis, 91) - 0.5) * 9;

      const fbm = periodicFbm(u, v, 8, 8, 4, 111 + tileSeed);
      const micro = periodicFbm(u, v, 32, 32, 2, 307);
      const fleck = periodicValueNoise(u, v, 48, 48, 517);

      let r = 228 + tileTone + (fbm - 0.5) * 14;
      let g = 216 + tileTone * 0.92 + (fbm - 0.5) * 13;
      let b = 198 + tileTone * 0.85 + (fbm - 0.5) * 12;

      // Subtle warm terrazzo specks inside ceramic glaze
      if (fleck > 0.86) {
        const s = (fleck - 0.86) / 0.14;
        r -= s * 22;
        g -= s * 25;
        b -= s * 28;
      } else if (fleck < 0.08) {
        r += 9;
        g += 8;
        b += 6;
      }

      let hVal = 0.88 + (fbm - 0.5) * 0.05 + (micro - 0.5) * 0.025;
      let rVal = 0.28 + fbm * 0.12 + (micro - 0.5) * 0.05;

      if (edgeDist < groutWidth) {
        // Recessed gritty warm-gray cement grout
        const gNoise = (micro - 0.5) * 18;
        r = 128 + gNoise;
        g = 118 + gNoise;
        b = 108 + gNoise;
        hVal = 0.14 + micro * 0.08;
        rVal = 0.93;
      } else if (edgeDist < bevelWidth) {
        // Rounded tile edge chamfer catching rim specular
        const t = smoothstep((edgeDist - groutWidth) / (bevelWidth - groutWidth));
        r = 152 + (r - 152) * (0.45 + 0.55 * t);
        g = 142 + (g - 142) * (0.45 + 0.55 * t);
        b = 130 + (b - 130) * (0.45 + 0.55 * t);
        hVal = 0.25 + 0.63 * t;
        rVal = 0.72 - 0.4 * t;
      }

      const idx = y * size + x;
      const p = idx * 4;
      pixels[p] = clampByte(r);
      pixels[p + 1] = clampByte(g);
      pixels[p + 2] = clampByte(b);
      pixels[p + 3] = 255;
      height[idx] = hVal;
      rough[idx] = clampByte(rVal * 255);
    }
  }

  const set: PbrTextureSet = {
    map: makeAlbedoCanvasTexture(pixels, size, repeatX, repeatY),
    normalMap: heightfieldToNormalTexture(height, size, 2.8, repeatX, repeatY),
    roughnessMap: grayscaleToDataTexture(rough, size, repeatX, repeatY),
  };
  PBR_SET_CACHE.set(key, set);
  return set;
}

/**
 * 2. DINDING PLESTER CAT KOSAN — Matte Roller Plaster + Vertical Grounding AO
 * Adds organic paint roller stipple + subtle ambient darkening near floor & ceiling
 * so walls never look like flat digital planes.
 */
export function getKosanWallPlasterPbr(
  baseHex: string,
  repeatX = 1,
  repeatY = 1,
  verticalAo = true,
): PbrTextureSet | undefined {
  if (typeof document === 'undefined') return undefined;
  const key = `kosan_wall:${baseHex}:${repeatX}:${repeatY}:${verticalAo}`;
  const cached = PBR_SET_CACHE.get(key);
  if (cached) return cached;

  const size = 512;
  const [br, bg, bb] = hexToRgb(baseHex);
  const pixels = new Uint8ClampedArray(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size; // 0 = top (ceiling), 1 = bottom (floor)
    // Subtle physical wall grounding AO (darker at floor skirting & ceiling cove)
    let aoFactor = 1.0;
    if (verticalAo) {
      const floorGrime = v > 0.78 ? ((v - 0.78) / 0.22) ** 1.7 * 0.16 : 0;
      const ceilingShade = v < 0.14 ? ((0.14 - v) / 0.14) ** 1.6 * 0.11 : 0;
      aoFactor = 1.0 - floorGrime - ceilingShade;
    }

    for (let x = 0; x < size; x++) {
      const u = x / size;
      const broad = periodicFbm(u, v, 4, 4, 3, 211);
      const roller = periodicFbm(u, v, 24, 24, 3, 419);
      const fine = periodicValueNoise(u, v, 64, 64, 613);

      const toneDelta = (broad - 0.5) * 14 + (roller - 0.5) * 6;
      const r = (br + toneDelta) * aoFactor;
      const g = (bg + toneDelta * 0.96) * aoFactor;
      const b = (bb + toneDelta * 0.92) * aoFactor;

      const idx = y * size + x;
      const p = idx * 4;
      pixels[p] = clampByte(r);
      pixels[p + 1] = clampByte(g);
      pixels[p + 2] = clampByte(b);
      pixels[p + 3] = 255;
      height[idx] = 0.5 + (broad - 0.5) * 0.18 + (roller - 0.5) * 0.22 + (fine - 0.5) * 0.12;
      rough[idx] = clampByte((0.84 + broad * 0.1 + roller * 0.05) * 255);
    }
  }

  const set: PbrTextureSet = {
    map: makeAlbedoCanvasTexture(pixels, size, repeatX, repeatY),
    normalMap: heightfieldToNormalTexture(height, size, 1.35, repeatX, repeatY),
    roughnessMap: grayscaleToDataTexture(rough, size, repeatX, repeatY),
  };
  PBR_SET_CACHE.set(key, set);
  return set;
}

/**
 * 3. KAYU JATI / OAK / WALNUT NATURAL — Warped-FBM Organic Wood Grain + Varnish Pore Roughness
 */
export function getKosanWoodPbr(
  variant: 'teak' | 'oak' | 'walnut',
  repeatX = 1.5,
  repeatY = 1.5,
): PbrTextureSet | undefined {
  if (typeof document === 'undefined') return undefined;
  const key = `kosan_wood:${variant}:${repeatX}:${repeatY}`;
  const cached = PBR_SET_CACHE.get(key);
  if (cached) return cached;

  const palettes: Record<
    'teak' | 'oak' | 'walnut',
    { light: [number, number, number]; dark: [number, number, number]; baseRough: number; seed: number }
  > = {
    teak: { light: [164, 108, 64], dark: [104, 62, 34], baseRough: 0.44, seed: 701 },
    oak: { light: [204, 162, 114], dark: [152, 112, 70], baseRough: 0.52, seed: 809 },
    walnut: { light: [108, 70, 44], dark: [56, 34, 20], baseRough: 0.40, seed: 919 },
  };
  const cfg = palettes[variant];
  const size = 512;
  const pixels = new Uint8ClampedArray(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Domain-warped organic wood growth rings along X axis
      const warp = periodicFbm(u, v, 2, 6, 4, cfg.seed) * 0.42;
      const ringCoord = (v * 9.0 + warp * 5.2) * Math.PI * 2;
      const ringWave = Math.pow(0.5 + 0.5 * Math.sin(ringCoord), 1.6);
      const fiber = periodicFbm(u, v, 8, 48, 3, cfg.seed + 53);
      const pore = periodicValueNoise(u, v, 16, 96, cfg.seed + 131);

      // Subtle horizontal plank seam across mid-V
      const seamDist = Math.min(Math.abs(v - 0.5), Math.min(v, 1 - v));
      const seamMask = seamDist < 0.006 ? seamDist / 0.006 : 1;

      const grain = Math.max(0, Math.min(1, ringWave * 0.65 + fiber * 0.35));
      const poreDip = pore < 0.14 ? 0.14 : 0;

      const t = Math.max(0, Math.min(1, grain - poreDip)) * (0.68 + 0.32 * seamMask);
      const r = cfg.dark[0] + (cfg.light[0] - cfg.dark[0]) * t;
      const g = cfg.dark[1] + (cfg.light[1] - cfg.dark[1]) * t;
      const b = cfg.dark[2] + (cfg.light[2] - cfg.dark[2]) * t;

      const idx = y * size + x;
      const p = idx * 4;
      pixels[p] = clampByte(r);
      pixels[p + 1] = clampByte(g);
      pixels[p + 2] = clampByte(b);
      pixels[p + 3] = 255;

      height[idx] = (0.42 + grain * 0.42 - poreDip * 1.2) * (0.4 + 0.6 * seamMask);
      // Matte inside pores/seams, smoother satin sheen on varnished grain ridges
      rough[idx] = clampByte(
        Math.min(0.95, cfg.baseRough + (1 - grain) * 0.18 + poreDip * 1.4 + (1 - seamMask) * 0.35) *
          255,
      );
    }
  }

  const set: PbrTextureSet = {
    map: makeAlbedoCanvasTexture(pixels, size, repeatX, repeatY),
    normalMap: heightfieldToNormalTexture(height, size, 2.2, repeatX, repeatY),
    roughnessMap: grayscaleToDataTexture(rough, size, repeatX, repeatY),
  };
  PBR_SET_CACHE.set(key, set);
  return set;
}

/**
 * 4. KAIN LINEN / SELIMUT / KARPET ANYAMAN — Crisp Woven Thread Normal & Matte Fabric
 */
export function getKosanFabricPbr(
  baseHex: string,
  accentHex: string,
  pattern: 'linen' | 'striped_blanket' | 'woven_rug',
  repeatX = 2,
  repeatY = 2,
): PbrTextureSet | undefined {
  if (typeof document === 'undefined') return undefined;
  const key = `kosan_fabric:${baseHex}:${accentHex}:${pattern}:${repeatX}:${repeatY}`;
  const cached = PBR_SET_CACHE.get(key);
  if (cached) return cached;

  const size = 256;
  const [br, bg, bb] = hexToRgb(baseHex);
  const [ar, ag, ab] = hexToRgb(accentHex);
  const pixels = new Uint8ClampedArray(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Uint8Array(size * size);

  const threadFreq = pattern === 'woven_rug' ? 28 : 44;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const warp = 0.5 + 0.5 * Math.sin(u * threadFreq * Math.PI * 2);
      const weft = 0.5 + 0.5 * Math.sin(v * threadFreq * Math.PI * 2);
      const weave = (warp * 0.52 + weft * 0.48);
      const crease = periodicFbm(u, v, 3, 3, 3, 1201);

      let mixAccent = 0;
      if (pattern === 'striped_blanket') {
        const band = (v * 6) % 1;
        if (band > 0.72 && band < 0.88) mixAccent = 0.9;
        else if (band > 0.64 && band < 0.68) mixAccent = 0.55;
      } else if (pattern === 'woven_rug') {
        const stripe = (u * 5) % 1;
        const diamond = Math.abs(((u * 10) % 1) - 0.5) + Math.abs(((v * 10) % 1) - 0.5);
        if (stripe > 0.8 || stripe < 0.08) mixAccent = 0.85;
        else if (diamond < 0.24) mixAccent = 0.6;
      } else {
        // Subtle linen slub cross-yarn
        if (weave > 0.78) mixAccent = 0.14;
      }

      const shade = 0.86 + weave * 0.16 + (crease - 0.5) * 0.12;
      const r = (br * (1 - mixAccent) + ar * mixAccent) * shade;
      const g = (bg * (1 - mixAccent) + ag * mixAccent) * shade;
      const b = (bb * (1 - mixAccent) + ab * mixAccent) * shade;

      const idx = y * size + x;
      const p = idx * 4;
      pixels[p] = clampByte(r);
      pixels[p + 1] = clampByte(g);
      pixels[p + 2] = clampByte(b);
      pixels[p + 3] = 255;

      height[idx] = 0.35 + weave * 0.45 + (crease - 0.5) * 0.2;
      rough[idx] = clampByte((0.88 + (1 - weave) * 0.09) * 255);
    }
  }

  const set: PbrTextureSet = {
    map: makeAlbedoCanvasTexture(pixels, size, repeatX, repeatY),
    normalMap: heightfieldToNormalTexture(
      height,
      size,
      pattern === 'woven_rug' ? 3.2 : 1.7,
      repeatX,
      repeatY,
    ),
    roughnessMap: grayscaleToDataTexture(rough, size, repeatX, repeatY),
  };
  PBR_SET_CACHE.set(key, set);
  return set;
}

/**
 * 5. IN-MEMORY GOLDEN HOUR & NIGHT STUDIO HDRI (HalfFloat Equirectangular DataTexture)
 * Zero network fetch / XHR — works identically in Remotion render AND double-clicked file:// index.html!
 */
export function getKosanProceduralHdri(
  mode: 'golden_hour' | 'night' = 'golden_hour',
): THREE.DataTexture {
  const cached = HDRI_CACHE.get(mode);
  if (cached) return cached;

  const width = 256;
  const height = 128;
  const data = new Uint16Array(width * height * 4);
  const toHalf = THREE.DataUtils.toHalfFloat;

  const smooth = (e0: number, e1: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };

  for (let y = 0; y < height; y++) {
    // v=0 at zenith (+Y), v=1 at nadir (-Y)
    const v = (y + 0.5) / height;
    const theta = v * Math.PI;
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);

    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const phi = (u - 0.5) * Math.PI * 2;
      const dx = sinTheta * Math.cos(phi);
      const dy = cosTheta;
      const dz = sinTheta * Math.sin(phi);

      let r: number;
      let g: number;
      let b: number;

      if (mode === 'golden_hour') {
        // Rich dark interior ambient base (keeps metallic & ceramic contrast punchy)
        r = 0.055;
        g = 0.052;
        b = 0.068;

        // Warm teak/terracotta bounce from lower hemisphere
        if (dy < 0) {
          const floorBounce = smooth(0, -0.75, dy);
          r += floorBounce * 0.24;
          g += floorBounce * 0.14;
          b += floorBounce * 0.08;
        }

        // 1. Primary Golden Hour Window Portal on West (-X) with warm orange-gold peak
        const winDot = dx * -0.92 + dy * 0.34 + dz * -0.18;
        const winCore = smooth(0.76, 0.92, winDot);
        const winHalo = smooth(0.42, 0.82, winDot);
        r += winCore * 7.2 + winHalo * 1.15;
        g += winCore * 4.4 + winHalo * 0.68;
        b += winCore * 1.9 + winHalo * 0.30;

        // 2. Cool Twilight Sky Counter-Fill (+X / +Y) for cinema warm-cool shadow contrast
        const skyDot = dx * 0.72 + dy * 0.62 + dz * 0.32;
        const skyMask = smooth(0.58, 0.9, skyDot);
        r += skyMask * 0.72;
        g += skyMask * 1.15;
        b += skyMask * 1.95;

        // 3. Soft Overhead Ceiling Diffuser Strip (subtle top specular catchlight on hair & desk)
        const topMask = smooth(0.76, 0.94, dy);
        r += topMask * 1.65;
        g += topMask * 1.48;
        b += topMask * 1.25;

        // 4. Desk Lamp Practical Specular Accent (North-Center)
        const lampDot = dx * -0.15 + dy * 0.25 + dz * -0.95;
        const lampMask = smooth(0.88, 0.96, lampDot);
        r += lampMask * 2.8;
        g += lampMask * 1.95;
        b += lampMask * 0.92;
      } else {
        // Late-Night Cozy Begadang HDRI
        r = 0.02;
        g = 0.025;
        b = 0.055;

        // Deep moonlight blue from West window
        const moonDot = dx * -0.92 + dy * 0.34 + dz * -0.15;
        const moonMask = smooth(0.7, 0.92, moonDot);
        r += moonMask * 0.55;
        g += moonMask * 0.95;
        b += moonMask * 2.1;

        // Warm amber desk lamp + fairy lights pocket
        const deskDot = dx * -0.2 + dy * 0.22 + dz * -0.95;
        const deskMask = smooth(0.76, 0.94, deskDot);
        r += deskMask * 5.2;
        g += deskMask * 3.1;
        b += deskMask * 1.15;

        // Subtle cyan monitor specular highlight
        const monDot = dx * 0.1 + dy * 0.1 + dz * -0.98;
        const monMask = smooth(0.88, 0.97, monDot);
        r += monMask * 0.5;
        g += monMask * 1.3;
        b += monMask * 2.4;
      }

      // Negative-fill dark horizon band for crisp material edge definition
      const horizon = 1.0 - smooth(0.0, 0.22, Math.abs(dy));
      const negFill = 1.0 - horizon * 0.35;
      r *= negFill;
      g *= negFill;
      b *= negFill;

      // Flip Y for equirectangular orientation in WebGL DataTexture (row 0 at bottom)
      const dstY = height - 1 - y;
      const idx = (dstY * width + x) * 4;
      data[idx] = toHalf(r);
      data[idx + 1] = toHalf(g);
      data[idx + 2] = toHalf(b);
      data[idx + 3] = toHalf(1.0);
    }
  }

  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;

  HDRI_CACHE.set(mode, tex);
  return tex;
}

/**
 * 6. BARBERSHOP SUBWAY TILE WALL — Bright Glossy White-Cream Offset Subway Tile PBR
 */
export function getBarbershopSubwayTilePbr(
  repeatX = 4,
  repeatY = 2,
): PbrTextureSet | undefined {
  if (typeof document === 'undefined') return undefined;
  const key = `barber_subway:${repeatX}:${repeatY}`;
  const cached = PBR_SET_CACHE.get(key);
  if (cached) return cached;

  const size = 512;
  const pixels = new Uint8ClampedArray(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Uint8Array(size * size);

  const cols = 4;
  const rows = 8;
  const tileW = size / cols;
  const tileH = size / rows;
  const groutW = 3.5;

  for (let y = 0; y < size; y++) {
    const row = Math.floor(y / tileH);
    const ly = y - row * tileH;
    const rowOffset = (row % 2) * (tileW * 0.5);
    for (let x = 0; x < size; x++) {
      const ox = (x + rowOffset) % size;
      const col = Math.floor(ox / tileW);
      const lx = ox - col * tileW;

      const distEdgeX = Math.min(lx, tileW - lx);
      const distEdgeY = Math.min(ly, tileH - ly);
      const distEdge = Math.min(distEdgeX, distEdgeY);
      const isGrout = distEdge < groutW;
      const bevel = Math.min(1, Math.max(0, (distEdge - groutW) / 6.5));

      const tileSeed = hash2Periodic(col, row, cols, rows, 311);
      const micro = periodicFbm(x / size, y / size, 8, 8, 3, 733);

      let r: number;
      let g: number;
      let b: number;
      let hVal: number;
      let rVal: number;

      if (isGrout) {
        r = 198 + micro * 14;
        g = 204 + micro * 14;
        b = 206 + micro * 14;
        hVal = 0.08;
        rVal = 0.92;
      } else {
        const shade = 0.955 + (tileSeed - 0.5) * 0.045 + (micro - 0.5) * 0.02;
        r = 248 * shade;
        g = 246 * shade;
        b = 240 * shade;
        hVal = 0.35 + bevel * 0.58 + micro * 0.04;
        rVal = 0.16 + (1 - bevel) * 0.18 + micro * 0.06;
      }

      const idx = y * size + x;
      const p = idx * 4;
      pixels[p] = clampByte(r);
      pixels[p + 1] = clampByte(g);
      pixels[p + 2] = clampByte(b);
      pixels[p + 3] = 255;
      height[idx] = hVal;
      rough[idx] = clampByte(rVal * 255);
    }
  }

  const set: PbrTextureSet = {
    map: makeAlbedoCanvasTexture(pixels, size, repeatX, repeatY),
    normalMap: heightfieldToNormalTexture(height, size, 2.6, repeatX, repeatY),
    roughnessMap: grayscaleToDataTexture(rough, size, repeatX, repeatY),
  };
  PBR_SET_CACHE.set(key, set);
  return set;
}

/**
 * 7. BARBERSHOP BRIGHT FLOOR TILE — Clean Warm Ivory & Soft Slate Terrazzo Checker PBR
 */
export function getBarbershopFloorPbr(
  repeatX = 5,
  repeatY = 5,
): PbrTextureSet | undefined {
  if (typeof document === 'undefined') return undefined;
  const key = `barber_floor:${repeatX}:${repeatY}`;
  const cached = PBR_SET_CACHE.get(key);
  if (cached) return cached;

  const size = 512;
  const pixels = new Uint8ClampedArray(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Uint8Array(size * size);

  const tiles = 4;
  const step = size / tiles;
  const grout = 3.0;

  for (let y = 0; y < size; y++) {
    const ty = Math.floor(y / step);
    const ly = y - ty * step;
    for (let x = 0; x < size; x++) {
      const tx = Math.floor(x / step);
      const lx = x - tx * step;
      const distEdge = Math.min(Math.min(lx, step - lx), Math.min(ly, step - ly));
      const isGrout = distEdge < grout;
      const bevel = Math.min(1, Math.max(0, (distEdge - grout) / 5.5));

      const isWarmLight = (tx + ty) % 2 === 0;
      const fbm = periodicFbm(x / size, y / size, 10, 10, 3, 941);
      const fleck = hash2Periodic(Math.floor(x / 4), Math.floor(y / 4), 128, 128, 521);

      let r: number;
      let g: number;
      let b: number;
      let hVal: number;
      let rVal: number;

      if (isGrout) {
        r = 165;
        g = 162;
        b = 156;
        hVal = 0.1;
        rVal = 0.9;
      } else {
        const baseR = isWarmLight ? 236 : 210;
        const baseG = isWarmLight ? 231 : 206;
        const baseB = isWarmLight ? 220 : 198;
        const fleckDelta = fleck > 0.93 ? -26 : fleck < 0.05 ? 12 : 0;
        const shade = 0.96 + (fbm - 0.5) * 0.08;
        r = baseR * shade + fleckDelta;
        g = baseG * shade + fleckDelta;
        b = baseB * shade + fleckDelta * 0.9;
        hVal = 0.42 + bevel * 0.48 + fbm * 0.05;
        rVal = (isWarmLight ? 0.30 : 0.36) + (1 - bevel) * 0.15 + fbm * 0.08;
      }

      const idx = y * size + x;
      const p = idx * 4;
      pixels[p] = clampByte(r);
      pixels[p + 1] = clampByte(g);
      pixels[p + 2] = clampByte(b);
      pixels[p + 3] = 255;
      height[idx] = hVal;
      rough[idx] = clampByte(rVal * 255);
    }
  }

  const set: PbrTextureSet = {
    map: makeAlbedoCanvasTexture(pixels, size, repeatX, repeatY),
    normalMap: heightfieldToNormalTexture(height, size, 1.9, repeatX, repeatY),
    roughnessMap: grayscaleToDataTexture(rough, size, repeatX, repeatY),
  };
  PBR_SET_CACHE.set(key, set);
  return set;
}

/**
 * 8. WARTEG CERAMIC FLOOR TILE — Classic Indonesian Warm Cream-Sandstone Terrazzo Ceramic PBR
 * 2x2 tile grid per 512px repeat: beveled ceramic rims catching sunlit reflections,
 * subtle mineral flecks, warm vintage patina variation, and recessed matte cement grout.
 */
export function getWartegFloorTilePbr(
  repeatX = 5.5,
  repeatY = 5.0,
): PbrTextureSet | undefined {
  if (typeof document === 'undefined') return undefined;
  const key = `warteg_floor:${repeatX}:${repeatY}`;
  const cached = PBR_SET_CACHE.get(key);
  if (cached) return cached;

  const size = 512;
  const tilesPerAxis = 2;
  const tilePx = size / tilesPerAxis;
  const pixels = new Uint8ClampedArray(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const ty = Math.floor(y / tilePx);
    const ly = (y % tilePx) / tilePx;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const tx = Math.floor(x / tilePx);
      const lx = (x % tilePx) / tilePx;

      const edgeDist = Math.min(lx, 1 - lx, ly, 1 - ly);
      const groutWidth = 0.017;
      const bevelWidth = 0.044;

      const checkerBias = (tx + ty) % 2 === 0 ? 4.5 : -4.5;
      const tileSeed = tx * 19 + ty * 37 + 11;
      const tileTone =
        checkerBias + (hash2Periodic(tx, ty, tilesPerAxis, tilesPerAxis, 149) - 0.5) * 8;

      const fbm = periodicFbm(u, v, 8, 8, 4, 227 + tileSeed);
      const micro = periodicFbm(u, v, 32, 32, 2, 431);
      const fleck = periodicValueNoise(u, v, 56, 56, 619);

      // Warm cream-bisque ceramic matching iconic Warteg Bahari warmth
      let r = 226 + tileTone + (fbm - 0.5) * 14;
      let g = 212 + tileTone * 0.92 + (fbm - 0.5) * 13;
      let b = 188 + tileTone * 0.84 + (fbm - 0.5) * 12;

      // Subtle sandstone/terrazzo mineral flecks
      if (fleck > 0.87) {
        const s = (fleck - 0.87) / 0.13;
        r -= s * 24;
        g -= s * 26;
        b -= s * 28;
      } else if (fleck < 0.07) {
        r += 10;
        g += 8;
        b += 5;
      }

      let hVal = 0.88 + (fbm - 0.5) * 0.05 + (micro - 0.5) * 0.025;
      // Satin glazed tile with organic foot-traffic micro roughness variation
      let rVal = 0.24 + fbm * 0.14 + (micro - 0.5) * 0.05;

      if (edgeDist < groutWidth) {
        const gNoise = (micro - 0.5) * 18;
        r = 126 + gNoise;
        g = 115 + gNoise;
        b = 101 + gNoise;
        hVal = 0.12 + micro * 0.07;
        rVal = 0.94;
      } else if (edgeDist < bevelWidth) {
        const t = smoothstep((edgeDist - groutWidth) / (bevelWidth - groutWidth));
        r = 150 + (r - 150) * (0.45 + 0.55 * t);
        g = 138 + (g - 138) * (0.45 + 0.55 * t);
        b = 124 + (b - 124) * (0.45 + 0.55 * t);
        hVal = 0.24 + 0.64 * t;
        rVal = 0.72 - 0.44 * t;
      }

      const idx = y * size + x;
      const p = idx * 4;
      pixels[p] = clampByte(r);
      pixels[p + 1] = clampByte(g);
      pixels[p + 2] = clampByte(b);
      pixels[p + 3] = 255;
      height[idx] = hVal;
      rough[idx] = clampByte(rVal * 255);
    }
  }

  const set: PbrTextureSet = {
    map: makeAlbedoCanvasTexture(pixels, size, repeatX, repeatY),
    normalMap: heightfieldToNormalTexture(height, size, 2.75, repeatX, repeatY),
    roughnessMap: grayscaleToDataTexture(rough, size, repeatX, repeatY),
  };
  PBR_SET_CACHE.set(key, set);
  return set;
}

/**
 * 9. WARTEG TOSCA-JADE GLAZED CERAMIC HALF-WALL TILE PBR (512x512)
 * Authentic Indonesian warteg glazed ceramic tiles: subtle kiln hue variation,
 * hand-glazed surface wave normal, beveled glossy edges, and recessed warm-cream grout.
 */
export function getWartegWallTilePbr(
  repeatX = 4.5,
  repeatY = 1.6,
): PbrTextureSet | undefined {
  if (typeof document === 'undefined') return undefined;
  const key = `warteg_wall_tile:${repeatX}:${repeatY}`;
  const cached = PBR_SET_CACHE.get(key);
  if (cached) return cached;

  const size = 512;
  const cols = 4;
  const rows = 4;
  const tileW = size / cols;
  const tileH = size / rows;
  const pixels = new Uint8ClampedArray(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const row = Math.floor(y / tileH);
    const ly = (y % tileH) / tileH;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const col = Math.floor(x / tileW);
      const lx = (x % tileW) / tileW;

      const edgeDist = Math.min(lx, 1 - lx, ly, 1 - ly);
      const groutWidth = 0.028;
      const bevelWidth = 0.088;

      const tileTone = hash2Periodic(col, row, cols, rows, 409) - 0.5;
      const tileHue = hash2Periodic(col, row, cols, rows, 719) - 0.5;
      // Subtle ceramic firing ripple inside glaze
      const glazeWave = periodicFbm(u, v, 10, 10, 3, 557 + col * 11 + row * 23);
      const micro = periodicFbm(u, v, 32, 32, 2, 811);

      let r: number;
      let g: number;
      let b: number;
      let hVal: number;
      let rVal: number;

      if (edgeDist < groutWidth) {
        // Recessed warm-cream cement grout
        const gNoise = (micro - 0.5) * 16;
        r = 216 + gNoise;
        g = 207 + gNoise;
        b = 190 + gNoise;
        hVal = 0.08 + micro * 0.06;
        rVal = 0.92;
      } else {
        const bevelT =
          edgeDist < bevelWidth
            ? smoothstep((edgeDist - groutWidth) / (bevelWidth - groutWidth))
            : 1.0;

        // Rich glazed Warteg Bahari tosca-jade with slight per-tile artisan variation
        const baseR = 38 + tileTone * 16 - tileHue * 6;
        const baseG = 148 + tileTone * 18 + tileHue * 10;
        const baseB = 135 + tileTone * 16 + tileHue * 12;

        // Slight darker pooled glaze along tile edge bevel
        const edgeShade = 0.86 + 0.14 * bevelT;
        const waveShade = 0.95 + (glazeWave - 0.5) * 0.1;

        r = baseR * edgeShade * waveShade;
        g = baseG * edgeShade * waveShade;
        b = baseB * edgeShade * waveShade;

        // Domed pillowed ceramic glaze height + subtle firing undulation
        const pillow = Math.sin(lx * Math.PI) * Math.sin(ly * Math.PI) * 0.08;
        hVal = 0.24 + bevelT * 0.64 + pillow + (glazeWave - 0.5) * 0.05;
        // Glossy ceramic glaze center (0.14..0.24), slightly rougher near grout bevel
        rVal = 0.15 + (1 - bevelT) * 0.22 + glazeWave * 0.07 + (micro - 0.5) * 0.03;
      }

      const idx = y * size + x;
      const p = idx * 4;
      pixels[p] = clampByte(r);
      pixels[p + 1] = clampByte(g);
      pixels[p + 2] = clampByte(b);
      pixels[p + 3] = 255;
      height[idx] = hVal;
      rough[idx] = clampByte(rVal * 255);
    }
  }

  const set: PbrTextureSet = {
    map: makeAlbedoCanvasTexture(pixels, size, repeatX, repeatY),
    normalMap: heightfieldToNormalTexture(height, size, 2.9, repeatX, repeatY),
    roughnessMap: grayscaleToDataTexture(rough, size, repeatX, repeatY),
  };
  PBR_SET_CACHE.set(key, set);
  return set;
}

/**
 * 10. WARTEG BRUSHED STAINLESS STEEL PBR (512x512)
 * Horizontal anisotropic brushed streaks + subtle kitchen-use patina for etalase
 * frame, shelves, dandang nasi, loyang trays, and stainless utensils.
 */
export function getWartegBrushedSteelPbr(
  repeatX = 2,
  repeatY = 2,
): PbrTextureSet | undefined {
  if (typeof document === 'undefined') return undefined;
  const key = `warteg_steel:${repeatX}:${repeatY}`;
  const cached = PBR_SET_CACHE.get(key);
  if (cached) return cached;

  const size = 512;
  const pixels = new Uint8ClampedArray(size * size * 4);
  const height = new Float32Array(size * size);
  const rough = new Uint8Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const rowStreak = (periodicValueNoise(0.25, v, 4, 96, 1031) - 0.5) * 0.28;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const fineStreak = periodicFbm(u, v, 4, 64, 3, 1103);
      const broadSmudge = periodicFbm(u, v, 6, 6, 3, 1217);

      const metalShade = 0.86 + (fineStreak - 0.5) * 0.14 + rowStreak * 0.18 + (broadSmudge - 0.5) * 0.08;
      const r = 214 * metalShade;
      const g = 220 * metalShade;
      const b = 228 * metalShade;

      const idx = y * size + x;
      const p = idx * 4;
      pixels[p] = clampByte(r);
      pixels[p + 1] = clampByte(g);
      pixels[p + 2] = clampByte(b);
      pixels[p + 3] = 255;

      height[idx] = 0.5 + (fineStreak - 0.5) * 0.34 + rowStreak * 0.25;
      // Calibrated brushed steel roughness (0.20..0.38) for crisp HDRI speculars
      const rVal = 0.22 + (1 - fineStreak) * 0.1 + broadSmudge * 0.08;
      rough[idx] = clampByte(Math.max(0.14, Math.min(0.45, rVal)) * 255);
    }
  }

  const set: PbrTextureSet = {
    map: makeAlbedoCanvasTexture(pixels, size, repeatX, repeatY),
    normalMap: heightfieldToNormalTexture(height, size, 1.35, repeatX, repeatY),
    roughnessMap: grayscaleToDataTexture(rough, size, repeatX, repeatY),
  };
  PBR_SET_CACHE.set(key, set);
  return set;
}

/**
 * 11. IN-MEMORY WARTEG BAHARI STUDIO HDRI (HalfFloat Equirectangular DataTexture)
 * Zero XHR (works in Remotion render AND file:// index.html Stage Viewer).
 * Balances bright, appetizing lunch-to-sore tropical sunlight from the West street
 * entrance (-X) with warm tungsten pendant highlights and cool sky counter-bounce.
 */
export function getWartegProceduralHdri(
  mode: 'warm_day' | 'tense' = 'warm_day',
): THREE.DataTexture {
  const key = `warteg_${mode}`;
  const cached = HDRI_CACHE.get(key);
  if (cached) return cached;

  const width = 256;
  const height = 128;
  const data = new Uint16Array(width * height * 4);
  const toHalf = THREE.DataUtils.toHalfFloat;

  const smooth = (e0: number, e1: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    const theta = v * Math.PI;
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);

    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const phi = (u - 0.5) * Math.PI * 2;
      const dx = sinTheta * Math.cos(phi);
      const dy = cosTheta;
      const dz = sinTheta * Math.sin(phi);

      const isTense = mode === 'tense';
      // Balanced bright-warm studio interior base so stainless steel & ceramic stay bright silver, never dark charcoal
      let r = isTense ? 0.10 : 0.20;
      let g = isTense ? 0.11 : 0.19;
      let b = isTense ? 0.14 : 0.185;

      // Warm teak wood & cream tile floor bounce from lower hemisphere
      if (dy < 0) {
        const floorBounce = smooth(0, -0.78, dy);
        r += floorBounce * (isTense ? 0.18 : 0.34);
        g += floorBounce * (isTense ? 0.14 : 0.27);
        b += floorBounce * (isTense ? 0.11 : 0.19);
      }

      // 1. Primary Sunny Street Entrance & Krepyak Window Portal on West (-X)
      const streetDot = dx * -0.92 + dy * 0.34 + dz * 0.18;
      const streetCore = smooth(0.74, 0.92, streetDot);
      const streetHalo = smooth(0.42, 0.82, streetDot);
      const sunScale = isTense ? 0.52 : 1.0;
      r += (streetCore * 6.5 + streetHalo * 1.35) * sunScale;
      g += (streetCore * 5.2 + streetHalo * 1.05) * sunScale;
      b += (streetCore * 3.4 + streetHalo * 0.68) * sunScale;

      // 2. Cool Tropical Sky & Beverage Chiller Counter-Fill (+X / +Y)
      const skyDot = dx * 0.74 + dy * 0.54 + dz * 0.40;
      const skyMask = smooth(0.56, 0.90, skyDot);
      r += skyMask * (isTense ? 0.78 : 1.12);
      g += skyMask * (isTense ? 1.18 : 1.52);
      b += skyMask * (isTense ? 1.92 : 2.18);

      // 3. Dual Warm Enamel Pendant Overhead Catchlights (+Y)
      const topMask = smooth(0.72, 0.95, dy);
      r += topMask * (isTense ? 1.65 : 2.55);
      g += topMask * (isTense ? 1.48 : 2.22);
      b += topMask * (isTense ? 1.25 : 1.72);

      // 4. Warm Etalase Food-Warmer Showcase Specular Strip (-Z)
      const etalaseDot = dx * 0.0 + dy * 0.18 + dz * -0.98;
      const etalaseMask = smooth(0.84, 0.96, etalaseDot);
      r += etalaseMask * (isTense ? 1.6 : 2.6);
      g += etalaseMask * (isTense ? 1.25 : 2.1);
      b += etalaseMask * (isTense ? 0.75 : 1.25);

      // Gentle horizon definition (never so dark that brushed steel turns charcoal!)
      const horizon = 1.0 - smooth(0.0, 0.22, Math.abs(dy));
      const negFill = 1.0 - horizon * 0.12;
      r *= negFill;
      g *= negFill;
      b *= negFill;

      const dstY = height - 1 - y;
      const idx = (dstY * width + x) * 4;
      data[idx] = toHalf(r);
      data[idx + 1] = toHalf(g);
      data[idx + 2] = toHalf(b);
      data[idx + 3] = toHalf(1.0);
    }
  }

  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;

  HDRI_CACHE.set(key, tex);
  return tex;
}
