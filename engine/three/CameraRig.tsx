import React from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Easing, interpolate } from 'remotion';
import type {
  CameraDof,
  CameraOverride,
  CameraPresetId,
  CameraStyleId,
  CameraTransitionId,
  SceneId,
} from '../schema/timeline.schema';
import { resolveCameraPreset } from './sets/registry';

export type CameraEasingType =
  | 'outCubic'
  | 'outQuart'
  | 'outExpo'
  | 'inOutSine'
  | 'inOutCubic'
  | 'smoothstep';

export interface CameraRigProps {
  scene: SceneId;
  preset: CameraPresetId;
  cameraStyle?: CameraStyleId;
  cameraOverride?: CameraOverride;
  prevPreset?: CameraPresetId;
  prevCameraOverride?: CameraOverride;
  transition?: CameraTransitionId;
  framesIntoBeat: number;
  beatDurationFrames: number;
  contiguousFramesIntoBeat?: number;
  contiguousTotalFrames?: number;
  frame: number;
  fps: number;
  fourthWallPushIn?: boolean;
  isPanicPeak?: boolean;
}

export interface CameraTransform {
  position: [number, number, number];
  lookAt: [number, number, number];
  focusTarget: [number, number, number];
  fov: number;
  totalRoll: number;
  dof?: CameraDof;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Convert full-frame 9:16 portrait focal length (36mm vertical sensor) to vertical FOV degrees.
 * Matches Blender 9:16 portrait lens framing used in rick-style-short.
 */
export function focalLengthMmToVerticalFov(focalLengthMm: number, sensorHeightMm = 36): number {
  const rad = 2 * Math.atan(sensorHeightMm / (2 * focalLengthMm));
  return Math.max(15, Math.min(75, (rad * 180) / Math.PI));
}

const EASING_MAP: Record<CameraEasingType, (t: number) => number> = {
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  outQuart: (t) => 1 - Math.pow(1 - t, 4),
  outExpo: Easing.out(Easing.exp),
  inOutSine: Easing.inOut(Easing.sin),
  inOutCubic: Easing.inOut(Easing.cubic),
  smoothstep: (t) => t * t * (3 - 2 * t),
};

export function computeCameraTransform({
  scene,
  preset,
  cameraStyle = 'classic',
  cameraOverride,
  prevPreset,
  prevCameraOverride,
  transition,
  framesIntoBeat,
  beatDurationFrames,
  contiguousFramesIntoBeat,
  contiguousTotalFrames,
  frame,
  fps,
  fourthWallPushIn = false,
  isPanicPeak = false,
}: CameraRigProps): CameraTransform {
  const isRickStyle = cameraStyle === 'rick_clips';
  const baseCfg = resolveCameraPreset(scene, preset);
  const cfg = cameraOverride ? { ...baseCfg, ...cameraOverride } : baseCfg;
  const basePrevCfg = prevPreset ? resolveCameraPreset(scene, prevPreset) : baseCfg;
  const prevCfg = prevPreset
    ? prevCameraOverride
      ? { ...basePrevCfg, ...prevCameraOverride }
      : basePrevCfg
    : cfg;

  const effFramesInto = contiguousFramesIntoBeat ?? framesIntoBeat;
  const effTotalFrames = Math.max(1, contiguousTotalFrames ?? beatDurationFrames);

  const isDollyShot = Boolean(cfg.dollyEndPosition && cfg.dollyEndLookAt);
  const easingType: CameraEasingType =
    cameraOverride?.easing ?? (isRickStyle ? 'inOutCubic' : (cfg.easing ?? 'outCubic'));
  const easingFn = EASING_MAP[easingType];

  // Zero Dead-Static Motion Engine:
  // 1. Snap shots complete primary move in snapDurationSec, then keep a continuous post-snap creep.
  // 2. outExpo dolly shots hit 94% rapidly in 0.30s, then glide smoothly through the tail.
  // 3. outCubic / outQuart shots blend 32% linear momentum so motion never stalls in the final 40%.
  const rawLinear = interpolate(effFramesInto, [0, effTotalFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  let progress: number;
  let postSnapCreep = 0;
  if (cfg.snapDurationSec && cfg.snapDurationSec > 0) {
    const snapFrames = Math.max(3, Math.round(fps * cfg.snapDurationSec));
    progress = interpolate(effFramesInto, [0, snapFrames], [0, 1], {
      easing: easingFn,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    if (effFramesInto > snapFrames && effTotalFrames > snapFrames) {
      postSnapCreep = interpolate(effFramesInto, [snapFrames, effTotalFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    }
  } else if (easingType === 'outExpo' && isDollyShot) {
    const snapFrames = Math.max(4, Math.round(fps * 0.3));
    if (effFramesInto <= snapFrames) {
      progress = interpolate(effFramesInto, [0, snapFrames], [0, 0.94], {
        easing: EASING_MAP.outExpo,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    } else {
      progress = interpolate(
        effFramesInto,
        [snapFrames, Math.max(snapFrames + 1, effTotalFrames)],
        [0.94, 1],
        {
          easing: EASING_MAP.inOutSine,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        },
      );
    }
  } else {
    const eased = interpolate(effFramesInto, [0, effTotalFrames], [0, 1], {
      easing: easingFn,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    progress =
      !isRickStyle && (easingType === 'outCubic' || easingType === 'outQuart')
        ? eased * 0.68 + rawLinear * 0.32
        : eased;
  }

  // Deterministic organic cinema rig breathing (calmed tripod feel in rick_clips mode)
  const baseBreathScale = cfg.disableRoll ? 0.35 : cfg.fov <= 31 ? 0.5 : 1.0;
  const breathScale = isRickStyle ? baseBreathScale * 0.22 : baseBreathScale;
  const breathY = Math.sin(frame * 0.055) * 0.008 * breathScale;
  const breathX = Math.cos(frame * 0.041) * 0.005 * breathScale;
  const breathRoll =
    cfg.disableRoll || isRickStyle ? 0 : Math.sin(frame * 0.032) * 0.0025 * breathScale;

  // Comedic micro-shake for panic/chaos shots
  const shakeAmp = cfg.shakeAmp ?? 0;
  const shakeX = shakeAmp > 0 ? Math.sin(frame * 2.7) * shakeAmp : 0;
  const shakeY = shakeAmp > 0 ? Math.cos(frame * 3.1) * shakeAmp : 0;

  let posX = cfg.position[0];
  let posY = cfg.position[1];
  let posZ = cfg.position[2];
  let lookX = cfg.lookAt[0];
  let lookY = cfg.lookAt[1];
  let lookZ = cfg.lookAt[2];

  const hasPhysicalDolly = Boolean(
    isDollyShot &&
    cfg.dollyEndPosition &&
    cfg.dollyEndLookAt &&
    (Math.hypot(
      cfg.dollyEndPosition[0] - cfg.position[0],
      cfg.dollyEndPosition[1] - cfg.position[1],
      cfg.dollyEndPosition[2] - cfg.position[2],
    ) > 0.015 ||
      Math.hypot(
        cfg.dollyEndLookAt[0] - cfg.lookAt[0],
        cfg.dollyEndLookAt[1] - cfg.lookAt[1],
        cfg.dollyEndLookAt[2] - cfg.lookAt[2],
      ) > 0.015),
  );

  if (hasPhysicalDolly && cfg.dollyEndPosition && cfg.dollyEndLookAt) {
    posX = lerp(cfg.position[0], cfg.dollyEndPosition[0], progress);
    posY = lerp(cfg.position[1], cfg.dollyEndPosition[1], progress);
    posZ = lerp(cfg.position[2], cfg.dollyEndPosition[2], progress);
    lookX = lerp(cfg.lookAt[0], cfg.dollyEndLookAt[0], progress);
    lookY = lerp(cfg.lookAt[1], cfg.dollyEndLookAt[1], progress);
    lookZ = lerp(cfg.lookAt[2], cfg.dollyEndLookAt[2], progress);
    if (postSnapCreep > 0) {
      const creep = (cfg.postSnapCreep ?? 0.025) * postSnapCreep;
      posX = lerp(posX, lookX, creep);
      posY = lerp(posY, lookY, creep * 0.25);
      posZ = lerp(posZ, lookZ, creep);
    }
  } else if (cfg.snapDurationSec && cfg.snapDurationSec > 0) {
    // Snap preset without physical dolly (e.g. 4th-wall FOV snap): keep living forward creep post-snap
    if (postSnapCreep > 0) {
      const creep = (cfg.postSnapCreep ?? 0.032) * postSnapCreep;
      posX = lerp(posX, lookX, creep);
      posY = lerp(posY, lookY, creep * 0.25);
      posZ = lerp(posZ, lookZ, creep);
    }
  } else if (prevCfg !== cfg && framesIntoBeat < 1) {
    // Crisp editorial cut on beat boundary (0-frame snap)
    posX = cfg.position[0];
    posY = cfg.position[1];
    posZ = cfg.position[2];
  } else if (cameraOverride?.disableAutoDrift) {
    // Locked cinema tripod shot (zero accidental drift)
  } else if (isRickStyle) {
    // EaseCam deliberate micro-settle: smooth S-curve 1.4% push-in with zero lateral wobble
    const settleT = EASING_MAP.smoothstep(rawLinear);
    const drift = 0.014 * settleT;
    posX = lerp(cfg.position[0], cfg.lookAt[0], drift);
    posY = lerp(cfg.position[1], cfg.lookAt[1], drift * 0.2);
    posZ = lerp(cfg.position[2], cfg.lookAt[2], drift);
  } else {
    // Zero-Static Auto-Motion Fallback: 5.2% living push-in + subtle lateral 3D parallax
    const easedDrift = EASING_MAP.outCubic(rawLinear);
    const livingT = easedDrift * 0.65 + rawLinear * 0.35;
    const drift = 0.052 * livingT;
    posX = lerp(cfg.position[0], cfg.lookAt[0], drift);
    posY = lerp(cfg.position[1], cfg.lookAt[1], drift * 0.25);
    posZ = lerp(cfg.position[2], cfg.lookAt[2], drift);

    if (!cfg.disableRoll) {
      const fx = cfg.lookAt[0] - cfg.position[0];
      const fz = cfg.lookAt[2] - cfg.position[2];
      const fLen = Math.hypot(fx, fz) || 1;
      const rightX = -fz / fLen;
      const rightZ = fx / fLen;
      const lateralOffset = 0.035 * livingT;
      posX += rightX * lateralOffset;
      posZ += rightZ * lateralOffset;
    }
  }

  // Optional horizontal lateral orbit arc around lookAt (for Parallax / Orbit Truck shots)
  if (cfg.orbitDeg && Math.abs(cfg.orbitDeg) > 0.01) {
    const angleRad = ((cfg.orbitDeg * Math.PI) / 180) * progress;
    const relX = posX - lookX;
    const relZ = posZ - lookZ;
    const cosA = Math.cos(angleRad);
    const sinA = Math.sin(angleRad);
    posX = lookX + relX * cosA - relZ * sinA;
    posZ = lookZ + relX * sinA + relZ * cosA;
  }

  // Fast whip-pan sweep from previous camera to target camera on twist payoff beats (0.20s outExpo)
  if (transition === 'whip_pan' && prevCfg !== cfg) {
    const whipFrames = Math.max(4, Math.round(fps * 0.2));
    if (framesIntoBeat < whipFrames) {
      const whipT = interpolate(framesIntoBeat, [0, whipFrames], [0, 1], {
        easing: EASING_MAP.outExpo,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      posX = lerp(prevCfg.position[0], posX, whipT);
      posY = lerp(prevCfg.position[1], posY, whipT);
      posZ = lerp(prevCfg.position[2], posZ, whipT);
      lookX = lerp(prevCfg.lookAt[0], lookX, whipT);
      lookY = lerp(prevCfg.lookAt[1], lookY, whipT);
      lookZ = lerp(prevCfg.lookAt[2], lookZ, whipT);
    }
  }

  // Subtle slow push-in zoom dedicated to fourth_wall_stare comedic punchlines
  const starePushProgress = fourthWallPushIn
    ? interpolate(framesIntoBeat, [0, Math.max(1, beatDurationFrames)], [0, 1], {
        easing: EASING_MAP.inOutSine,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  if (fourthWallPushIn && starePushProgress > 0) {
    const pushRatio = isDollyShot ? 0.045 * starePushProgress : 0.075 * starePushProgress;
    posX = lerp(posX, lookX, pushRatio);
    posY = lerp(posY, lookY, pushRatio * 0.25);
    posZ = lerp(posZ, lookZ, pushRatio);
  }

  // Combine Dutch tilt roll (if configured or panic_peak) with organic micro-roll
  let totalRoll = breathRoll;
  const targetRollRad = cfg.disableRoll ? 0 : cfg.rollRad ?? (isPanicPeak ? 0.038 : 0);
  if (targetRollRad) {
    const rollProgress = interpolate(effFramesInto, [0, Math.max(3, Math.round(fps * 0.15))], [0, 1], {
      easing: EASING_MAP.outCubic,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    totalRoll += targetRollRad * rollProgress;
  }

  // Optical focal-length override (if provided) + smooth FOV interpolation
  const startFov =
    cameraOverride?.focalLengthMm !== undefined
      ? focalLengthMmToVerticalFov(cameraOverride.focalLengthMm)
      : cfg.fov;
  const endFov =
    cameraOverride?.focalLengthEndMm !== undefined
      ? focalLengthMmToVerticalFov(cameraOverride.focalLengthEndMm)
      : cfg.fovEnd;
  const baseTargetFov = endFov !== undefined ? lerp(startFov, endFov, progress) : startFov;
  const postSnapFov =
    postSnapCreep > 0 && !fourthWallPushIn
      ? baseTargetFov - 0.8 * postSnapCreep
      : baseTargetFov;
  const targetFov =
    fourthWallPushIn && endFov === undefined
      ? lerp(postSnapFov, postSnapFov * 0.91, starePushProgress)
      : fourthWallPushIn
        ? lerp(postSnapFov, postSnapFov * 0.96, starePushProgress)
        : postSnapFov;

  const focusTarget: [number, number, number] = cameraOverride?.focusAt ?? [lookX, lookY, lookZ];
  const resolvedDof: CameraDof | undefined =
    cameraOverride?.dof ??
    (isRickStyle ? { enabled: true, bokehScale: 1.15, focusRange: 2.8 } : undefined);

  return {
    position: [posX + breathX + shakeX, posY + breathY + shakeY, posZ],
    lookAt: [lookX, lookY, lookZ],
    focusTarget,
    fov: targetFov,
    totalRoll,
    dof: resolvedDof,
  };
}

export const CameraRig: React.FC<CameraRigProps> = (props) => {
  const { camera } = useThree();
  const tf = computeCameraTransform(props);

  camera.position.set(tf.position[0], tf.position[1], tf.position[2]);
  camera.lookAt(tf.lookAt[0], tf.lookAt[1], tf.lookAt[2]);
  camera.rotateZ(tf.totalRoll);

  if (camera instanceof THREE.PerspectiveCamera) {
    if (Math.abs(camera.fov - tf.fov) > 0.001) {
      camera.fov = tf.fov;
      camera.updateProjectionMatrix();
    }
  }

  return null;
};
