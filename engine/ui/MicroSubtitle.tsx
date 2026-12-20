import React from 'react';
import { interpolate, spring } from 'remotion';
import { THEME } from '../theme';
import { FONT_FAMILIES } from '../fonts';
import type { UiOverlay } from '../schema/timeline.schema';
import { isLargeGlassOverlay } from './GlassOverlay';

interface MicroSubtitleProps {
  text?: string;
  activeOverlay: UiOverlay;
  framesIntoBeat: number;
  speechDurationFrames: number;
  fps: number;
}

function splitMicroChunks(text: string, maxWords = 6): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.length > 0 ? [words.join(' ')] : [];

  // Balance chunks evenly so we never emit awkward 1-word orphan chunks
  const numChunks = Math.ceil(words.length / maxWords);
  const chunkSize = Math.ceil(words.length / numChunks);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize).join(' '));
  }
  return chunks;
}

export const MicroSubtitle: React.FC<MicroSubtitleProps> = ({
  text,
  activeOverlay,
  framesIntoBeat,
  speechDurationFrames,
  fps,
}) => {
  // STRICT SINGLE FOCAL POINT RULE: Auto-hide micro-subtitle whenever a large Glass Card or Phone Insert is active
  if (!text || isLargeGlassOverlay(activeOverlay)) return null;
  if (framesIntoBeat > speechDurationFrames + 6) return null;

  const chunks = splitMicroChunks(text, 6);
  if (chunks.length === 0) return null;

  const framesPerChunk = Math.max(12, speechDurationFrames / chunks.length);
  const chunkIdx = Math.min(
    chunks.length - 1,
    Math.floor(Math.max(0, framesIntoBeat) / framesPerChunk),
  );
  const chunkLocalFrame = framesIntoBeat - chunkIdx * framesPerChunk;

  const enter = spring({
    frame: Math.max(0, chunkLocalFrame),
    fps,
    config: THEME.springs.snappy,
    durationInFrames: 6,
  });

  const fastOpacity = interpolate(chunkLocalFrame, [0, 3], [0.9, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const exitStart = Math.max(6, speechDurationFrames + 1);
  const exitFade = interpolate(framesIntoBeat, [exitStart, speechDurationFrames + 5], [1, 0], {
    easing: THEME.easings.inCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const yOffset = interpolate(enter, [0, 1], [10, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(enter, [0, 1], [0.96, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const popScale = spring({
    frame: Math.max(0, chunkLocalFrame - 1),
    fps,
    config: THEME.springs.punch,
    durationInFrames: 8,
  });
  const keywordPop = interpolate(popScale, [0, 1], [0.85, 1.08], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderStyledTokens = (chunk: string) => {
    const tokens = chunk.split(/\s+/).filter(Boolean);
    return tokens.map((tok, i) => {
      const isPriceOrNumber = /^(Rp[\d.,]+[\?!.,]*|\d+[\d.,]*(rb|ribu)?[\?!.,]*)$/i.test(tok);
      const isStrong = tok.startsWith('**') && tok.endsWith('**');
      const isDangerTag = tok.startsWith('!!') && tok.endsWith('!!');
      const cleanTok = isStrong || isDangerTag ? tok.slice(2, -2) : tok;
      const highlight = isPriceOrNumber || isStrong || isDangerTag;
      return (
        <span
          key={i}
          style={{
            display: 'inline-block',
            marginLeft: highlight ? 6 : 0,
            marginRight: (i < tokens.length - 1 ? 10 : 0) + (highlight ? 6 : 0),
            fontSize: highlight ? 48 : 42,
            fontWeight: highlight ? 900 : 700,
            color: highlight
              ? isDangerTag
                ? '#FF4D4D'
                : '#FFE14D'
              : THEME.colors.textPrimary,
            transform: highlight ? `scale(${keywordPop})` : undefined,
            textShadow: highlight ? '0 3px 12px rgba(0,0,0,0.65)' : undefined,
          }}
        >
          {cleanTok}
        </span>
      );
    });
  };

  return (
    <div
      style={{
        position: 'absolute',
        // Strict 60-68% height safe zone (THEME.safeZone.subtitleBottom = 500px on 1920px canvas)
        bottom: THEME.safeZone.subtitleBottom,
        left: THEME.safeZone.left,
        right: THEME.safeZone.right,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: 'rgba(11, 14, 20, 0.94)',
          border: `1.5px solid ${THEME.colors.glassBorder}`,
          borderRadius: 20,
          padding: '15px 28px',
          boxShadow: '0 16px 40px rgba(0,0,0,0.48)',
          opacity: fastOpacity * exitFade,
          transform: `translateY(${yOffset}px) scale(${scale})`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILIES.display,
            letterSpacing: '-0.02em',
            lineHeight: 1.15,
            textAlign: 'center',
          }}
        >
          {renderStyledTokens(chunks[chunkIdx])}
        </div>
      </div>
    </div>
  );
};
