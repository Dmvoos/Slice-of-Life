// Lightweight browser shim for Remotion math primitives so engine/three components
// run 100% natively in the standalone local Stage Viewer (index.html) with zero drift.

export type EasingFn = (t: number) => number;

function clamp01(t: number): number {
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

export const Easing = {
  linear: (t: number) => t,
  quad: (t: number) => t * t,
  cubic: (t: number) => t * t * t,
  sin: (t: number) => 1 - Math.cos((t * Math.PI) / 2),
  exp: (t: number) => (t <= 0 ? 0 : Math.pow(2, 10 * (t - 1))),
  in: (fn: EasingFn): EasingFn => fn,
  out:
    (fn: EasingFn): EasingFn =>
    (t: number) =>
      1 - fn(1 - t),
  inOut:
    (fn: EasingFn): EasingFn =>
    (t: number) =>
      t < 0.5 ? fn(t * 2) / 2 : 1 - fn((1 - t) * 2) / 2,
  bezier:
    (_x1: number, y1: number, _x2: number, y2: number): EasingFn =>
    (t: number) => {
      const u = clamp01(t);
      const inv = 1 - u;
      return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
    },
};

export interface InterpolateOptions {
  easing?: EasingFn;
  extrapolateLeft?: 'extend' | 'clamp' | 'identity';
  extrapolateRight?: 'extend' | 'clamp' | 'identity';
}

export function interpolate(
  input: number,
  inputRange: readonly number[],
  outputRange: readonly number[],
  options?: InterpolateOptions,
): number {
  if (inputRange.length < 2 || outputRange.length < 2) {
    return outputRange[0] ?? 0;
  }
  let seg = 0;
  for (let i = 1; i < inputRange.length - 1; i++) {
    if (input >= inputRange[i]) seg = i;
  }
  const inMin = inputRange[seg];
  const inMax = inputRange[seg + 1];
  const outMin = outputRange[seg];
  const outMax = outputRange[seg + 1];

  let t = inMax === inMin ? 0 : (input - inMin) / (inMax - inMin);
  if (t < 0 && options?.extrapolateLeft === 'clamp') t = 0;
  if (t > 1 && options?.extrapolateRight === 'clamp') t = 1;

  if (options?.easing && t >= 0 && t <= 1) {
    t = options.easing(t);
  }
  return outMin + t * (outMax - outMin);
}

export interface SpringArgs {
  frame: number;
  fps: number;
  config?: { damping?: number; stiffness?: number; mass?: number };
  durationInFrames?: number;
}

export function spring({ frame, fps, config, durationInFrames }: SpringArgs): number {
  if (frame <= 0) return 0;
  const damping = config?.damping ?? 14;
  const stiffness = config?.stiffness ?? 120;
  const mass = config?.mass ?? 1;
  const t = frame / Math.max(1, fps);
  if (durationInFrames && frame >= durationInFrames) return 1;

  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));

  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const val = 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + (zeta * w0 / wd) * Math.sin(wd * t));
    return val;
  }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
}

export function staticFile(p: string): string {
  return `./public/${p.replace(/^\/+/, '')}`;
}

export function delayRender(_label?: string): number {
  return 0;
}

export function continueRender(_handle: number): void {
  // no-op in standalone viewer
}
