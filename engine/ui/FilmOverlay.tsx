import React from 'react';
import { Easing, interpolate } from 'remotion';
import { THEME } from '../theme';
import type { LightingPresetId } from '../schema/timeline.schema';

interface BackdropProps {
  lighting: LightingPresetId;
}

export const SceneBackdrop: React.FC<BackdropProps> = ({ lighting }) => {
  const gradient =
    lighting === 'outdoor_daylight' || lighting === 'outdoor_parking'
      ? 'linear-gradient(180deg, #4F92CA 0%, #9CCBE9 50%, #E7F0F5 100%)'
      : lighting === 'outdoor_phone_glow'
        ? `linear-gradient(180deg, #4B6584 0%, #7C98B6 48%, ${THEME.colors.bgOutdoorGlowBottom} 100%)`
        : lighting === 'night_kosan'
        ? 'radial-gradient(circle at 38% 35%, #1E2942, #0C1222 86%)'
        : lighting === 'golden_hour_kosan'
          ? 'linear-gradient(180deg, #E88B4D 0%, #F4B97B 48%, #2E241E 100%)'
          : lighting === 'interrogation_spotlight' ||
            lighting === 'dramatic_spotlight' ||
            lighting === 'tense_dilemma'
          ? `radial-gradient(circle at 50% 32%, ${THEME.colors.bgPressureTop}, ${THEME.colors.bgPressureBottom} 84%)`
          : lighting === 'panic_red_pulse' || lighting === 'panic_peak'
            ? `radial-gradient(circle at 50% 34%, #26181C, #120C0F 84%)`
            : lighting === 'pressure_vignette' ||
                lighting === 'freeze_awkward' ||
                lighting === 'comedic_freeze'
              ? `radial-gradient(circle at 50% 30%, ${THEME.colors.bgPressureTop}, ${THEME.colors.bgPressureBottom} 85%)`
              : `radial-gradient(circle at 50% 25%, ${THEME.colors.bgNormalTop}, ${THEME.colors.bgNormalBottom} 85%)`;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: gradient,
      }}
    />
  );
};

interface FilmOverlayProps {
  lighting: LightingPresetId;
  prevLighting?: LightingPresetId;
  framesIntoBeat?: number;
  frame: number;
  fps?: number;
}

function getMoodOverlaySpec(lighting: LightingPresetId): {
  vignette: number;
  coolGrade: number;
  warmTensionGrade: number;
  phoneGlow: number;
} {
  switch (lighting) {
    case 'bright_minimarket':
    case 'warm_warteg':
    case 'warm_kafe':
    case 'warm_barbershop':
    case 'golden_hour_kosan':
    case 'minimarket_normal':
    case 'outdoor_parking':
    case 'outdoor_daylight':
      return { vignette: 0.22, coolGrade: 0, warmTensionGrade: 0, phoneGlow: 0 };
    case 'night_kosan':
      return { vignette: 0.34, coolGrade: 0.05, warmTensionGrade: 0, phoneGlow: 0 };
    case 'comedic_freeze':
    case 'freeze_awkward':
    case 'pressure_vignette':
      return { vignette: 0.36, coolGrade: 0.08, warmTensionGrade: 0, phoneGlow: 0 };
    case 'tense_dilemma':
    case 'dramatic_spotlight':
    case 'interrogation_spotlight':
      return { vignette: 0.42, coolGrade: 0.06, warmTensionGrade: 0, phoneGlow: 0 };
    case 'panic_peak':
    case 'panic_red_pulse':
      return { vignette: 0.46, coolGrade: 0, warmTensionGrade: 0.09, phoneGlow: 0 };
    case 'outdoor_phone_glow':
      return { vignette: 0.38, coolGrade: 0, warmTensionGrade: 0, phoneGlow: 1 };
  }
}

export const FilmOverlay: React.FC<FilmOverlayProps> = ({
  lighting,
  prevLighting,
  framesIntoBeat = 12,
  frame,
  fps = 30,
}) => {
  // Subtle deterministic film grain + smooth 0.40s interpolated vignette & mood color grade
  const grainSeed = (frame % 12) + 1;
  const toSpec = getMoodOverlaySpec(lighting);
  const fromSpec = prevLighting ? getMoodOverlaySpec(prevLighting) : toSpec;
  const transitionFrames = Math.max(6, Math.round(fps * 0.4));
  const moodT =
    !prevLighting || prevLighting === lighting
      ? 1
      : interpolate(framesIntoBeat, [0, transitionFrames], [0, 1], {
          easing: Easing.inOut(Easing.cubic),
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const vignetteStrength = fromSpec.vignette + (toSpec.vignette - fromSpec.vignette) * moodT;
  const coolGrade = fromSpec.coolGrade + (toSpec.coolGrade - fromSpec.coolGrade) * moodT;
  const warmTensionGrade =
    fromSpec.warmTensionGrade + (toSpec.warmTensionGrade - fromSpec.warmTensionGrade) * moodT;
  const phoneGlow = fromSpec.phoneGlow + (toSpec.phoneGlow - fromSpec.phoneGlow) * moodT;

  return (
    <>
      {/* Layer 4: Smooth Mood Color Grade (zero abrupt flashes) */}
      {coolGrade > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `rgba(120, 162, 218, ${coolGrade.toFixed(3)})`,
            mixBlendMode: 'color',
            pointerEvents: 'none',
          }}
        />
      )}
      {warmTensionGrade > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at 50% 45%, transparent 48%, rgba(235, 75, 62, ${warmTensionGrade.toFixed(3)}) 100%)`,
            pointerEvents: 'none',
          }}
        />
      )}
      {phoneGlow > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: phoneGlow,
            background:
              'radial-gradient(circle at 52% 48%, rgba(135, 198, 255, 0.12) 0%, rgba(12, 18, 28, 0.22) 85%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Layer 5a: Soft Editorial Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 50% 42%, transparent 52%, rgba(7, 9, 14, ${vignetteStrength.toFixed(3)}) 100%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Layer 5b: Subtle Tactile Film Grain */}
      <svg
        width="100%"
        height="100%"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.03,
          mixBlendMode: 'overlay',
          pointerEvents: 'none',
        }}
      >
        <filter id={`filmGrain_${grainSeed}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="2"
            seed={grainSeed}
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter={`url(#filmGrain_${grainSeed})`} />
      </svg>
    </>
  );
};
