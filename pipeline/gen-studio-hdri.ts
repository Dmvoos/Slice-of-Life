import * as fs from 'node:fs';
import * as path from 'node:path';
import { PUBLIC_DIR } from './paths';

/**
 * Encodes linear float32 RGB to 4-byte Radiance RGBE.
 */
function floatToRgbe(r: number, g: number, b: number): [number, number, number, number] {
  const maxVal = Math.max(r, g, b);
  if (maxVal < 1e-32) {
    return [0, 0, 0, 0];
  }
  // frexp equivalent: maxVal = m * 2^e, 0.5 <= m < 1.0
  const e = Math.floor(Math.log2(maxVal)) + 1;
  const scale = Math.pow(2, -e) * 256.0;
  return [
    Math.min(255, Math.max(0, Math.floor(r * scale))),
    Math.min(255, Math.max(0, Math.floor(g * scale))),
    Math.min(255, Math.max(0, Math.floor(b * scale))),
    Math.min(255, Math.max(0, e + 128)),
  ];
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Generates an offline-first studio softbox HDRI (.hdr) with explicit dark negative-fill
 * zones between panels so stainless steel & glass catch crisp, high-contrast reflections.
 */
function generateWartegStudioHdri(): void {
  const width = 512;
  const height = 256;

  const header = `#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${height} +X ${width}\n`;
  const headerBuf = Buffer.from(header, 'ascii');
  const pixelBuf = Buffer.alloc(width * height * 4);

  for (let y = 0; y < height; y++) {
    // v: 0 at top (+Y zenith), 1 at bottom (-Y nadir)
    const v = (y + 0.5) / height;
    const theta = v * Math.PI; // 0..PI
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);

    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const phi = (u - 0.5) * Math.PI * 2; // -PI..PI

      const dx = sinTheta * Math.cos(phi);
      const dy = cosTheta;
      const dz = sinTheta * Math.sin(phi);

      // Base studio dark negative fill (keeps metallic reflections punchy)
      let r = 0.045;
      let g = 0.042;
      let b = 0.04;

      // Subtle warm floor/table bounce in lower hemisphere
      if (dy < 0) {
        const floorFactor = smoothstep(0.0, -0.8, dy);
        r += floorFactor * 0.14;
        g += floorFactor * 0.1;
        b += floorFactor * 0.07;
      }

      // 1. Primary Warm Key Softbox (upper front-right)
      const keyDot = dx * 0.55 + dy * 0.72 + dz * 0.42;
      const keyMask = smoothstep(0.84, 0.93, keyDot);
      r += keyMask * 5.2;
      g += keyMask * 4.55;
      b += keyMask * 3.65;

      // 2. Cool Fill Softbox (left-side separation, separated by dark negative fill)
      const fillDot = dx * -0.78 + dy * 0.46 + dz * 0.42;
      const fillMask = smoothstep(0.86, 0.94, fillDot);
      r += fillMask * 1.45;
      g += fillMask * 1.75;
      b += fillMask * 2.25;

      // 3. Overhead Etalase Strip Softbox (crisp specular bar across steel trays & glass)
      const stripY = smoothstep(0.75, 0.92, dy);
      const stripZ = 1.0 - smoothstep(0.18, 0.34, Math.abs(dz));
      const stripX = 1.0 - smoothstep(0.42, 0.62, Math.abs(dx));
      const stripMask = stripY * stripZ * stripX;
      r += stripMask * 4.4;
      g += stripMask * 4.05;
      b += stripMask * 3.4;

      // 4. Doorway / Street Daylight Accent (left-front low-mid)
      const doorDot = dx * -0.88 + dy * 0.15 + dz * -0.45;
      const doorMask = smoothstep(0.88, 0.95, doorDot);
      r += doorMask * 2.8;
      g += doorMask * 2.65;
      b += doorMask * 2.2;

      // 5. Negative-fill dark rim band around horizon to sharpen silhouette & metal edge contrast
      const horizonBand = 1.0 - smoothstep(0.0, 0.25, Math.abs(dy));
      const negFill = 1.0 - horizonBand * 0.55;
      r *= negFill;
      g *= negFill;
      b *= negFill;

      const [re, ge, be, ee] = floatToRgbe(r, g, b);
      const idx = (y * width + x) * 4;
      pixelBuf[idx] = re;
      pixelBuf[idx + 1] = ge;
      pixelBuf[idx + 2] = be;
      pixelBuf[idx + 3] = ee;
    }
  }

  const outDir = path.join(PUBLIC_DIR, 'assets', 'hdri');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'warteg_studio.hdr');
  fs.writeFileSync(outPath, Buffer.concat([headerBuf, pixelBuf]));
  console.log(`[gen-studio-hdri] Generated ${outPath} (${width}x${height} RGBE)`);
}

generateWartegStudioHdri();
