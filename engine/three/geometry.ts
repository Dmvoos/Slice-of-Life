import { useMemo } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const geometryCache = new Map<string, RoundedBoxGeometry>();

export function getRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  segments = 4,
  radius = 0.06,
): RoundedBoxGeometry {
  const safeRadius = Math.min(radius, width / 2 - 0.001, height / 2 - 0.001, depth / 2 - 0.001);
  const key = `${width.toFixed(3)}_${height.toFixed(3)}_${depth.toFixed(3)}_${segments}_${safeRadius.toFixed(3)}`;
  const existing = geometryCache.get(key);
  if (existing) return existing;

  const geom = new RoundedBoxGeometry(width, height, depth, segments, Math.max(0.002, safeRadius));
  geometryCache.set(key, geom);
  return geom;
}

export function useRoundedBox(
  width: number,
  height: number,
  depth: number,
  segments = 4,
  radius = 0.06,
): RoundedBoxGeometry {
  return useMemo(
    () => getRoundedBoxGeometry(width, height, depth, segments, radius),
    [width, height, depth, segments, radius],
  );
}
