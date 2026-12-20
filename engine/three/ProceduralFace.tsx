import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { FaceState } from '../schema/timeline.schema';

interface ProceduralFaceProps {
  face: FaceState;
  mouthOpenness: number; // 0..1 from audio RMS envelope
  frame: number;
  fps: number;
  actorSeed: number;
  rareBlink?: boolean; // Cashier robotic deadpan mode (blinks ~1x in entire video)
  eyeTrackX?: number;
  eyeTrackY?: number;
  isFourthWallStare?: boolean;
  slowBlinkAmount?: number;
  position?: [number, number, number];
  size?: [number, number];
}

function drawFaceCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  face: FaceState,
  mouthOpenness: number,
  frame: number,
  fps: number,
  actorSeed: number,
  rareBlink: boolean,
  eyeTrackX: number,
  eyeTrackY: number,
  isFourthWallStare: boolean,
  slowBlinkAmount: number,
) {
  ctx.clearRect(0, 0, w, h);

  const t = frame / fps;
  const ink = '#1B1A1F';
  const white = '#FAF8F4';
  const sweatBlue = '#5CC4F5';
  const blushPink = 'rgba(236, 112, 99, 0.48)';
  const mouthDark = '#3A1E24';
  const tongueCoral = '#E26D6A';

  // Auto-blink cycle: natural blink every ~2.4s (72 frames); rareBlink for deadpan cashier
  // Overridden by 1 deliberate slow blink during fourth_wall_stare
  const suppressBlink = face.autoBlink === false || face.eyes === 'blank_void';
  const disableBlink =
    suppressBlink ||
    face.eyes === 'awkward_smile' ||
    face.eyes === 'happy_arc' ||
    isFourthWallStare;
  const period = rareBlink ? 960 : face.eyes === 'shocked_dots' ? 62 : 72;
  const blinkCycle = (frame + actorSeed * 31) % period;
  const autoBlinking = !disableBlink && blinkCycle >= period - 4;
  const effectiveBlink = suppressBlink
    ? 0
    : isFourthWallStare
      ? slowBlinkAmount
      : autoBlinking
        ? 1
        : 0;
  const isBlinking = effectiveBlink > 0.65;
  const trackDx = eyeTrackX * 13;
  const trackDy = -eyeTrackY * 9;

  // FX: Dark gloom forehead lines (draw behind eyes/brows)
  if (face.fx === 'dark_gloom') {
    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.48);
    grad.addColorStop(0, 'rgba(25, 22, 42, 0.72)');
    grad.addColorStop(1, 'rgba(25, 22, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h * 0.5);

    ctx.strokeStyle = 'rgba(20, 18, 36, 0.55)';
    ctx.lineWidth = 6;
    for (let i = 0; i < 9; i++) {
      const x = w * 0.14 + i * (w * 0.09);
      const len = h * (0.16 + ((i * 19) % 10) * 0.012);
      ctx.beginPath();
      ctx.moveTo(x, 12);
      ctx.lineTo(x, 12 + len);
      ctx.stroke();
    }
  }

  // FX: Embarrassed blush
  if (face.fx === 'blush_embarrassed') {
    ctx.fillStyle = blushPink;
    for (const cx of [w * 0.22, w * 0.78]) {
      ctx.beginPath();
      ctx.ellipse(cx, h * 0.62, 46, 25, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(218, 78, 68, 0.58)';
      ctx.lineWidth = 4;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.moveTo(cx + k * 14 - 5, h * 0.65);
        ctx.lineTo(cx + k * 14 + 7, h * 0.59);
        ctx.stroke();
      }
    }
  }

  // ---------------------------------------------------------------------------
  // EYES
  // ---------------------------------------------------------------------------
  const leftEyeX = w * 0.33;
  const rightEyeX = w * 0.67;
  const eyeY = h * 0.47;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawEye = (cx: number, isLeft: boolean) => {
    if (isBlinking) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(cx - 28, eyeY);
      ctx.lineTo(cx + 28, eyeY);
      ctx.stroke();
      return;
    }

    switch (face.eyes) {
      case 'neutral': {
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(cx + trackDx * 0.45, eyeY + trackDy * 0.45, 22, 27 * (1 - effectiveBlink * 0.7), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = white;
        ctx.beginPath();
        ctx.arc(cx - 7 + trackDx * 0.6, eyeY - 9 + trackDy * 0.6, 7, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'panic_wide': {
        const jitterX = Math.sin(frame * 2.1 + (isLeft ? 0 : 2)) * 4.0;
        const jitterY = Math.cos(frame * 2.6 + (isLeft ? 1 : 3)) * 2.8;
        ctx.fillStyle = white;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.ellipse(cx, eyeY, 38, 44, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tiny panicked pinpoint pupil
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(cx + jitterX + trackDx, eyeY + jitterY + trackDy, 9, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'deadpan':
      case 'deadpan_glance_up': {
        const upBiasX = face.eyes === 'deadpan_glance_up' ? 14 : 0;
        const upBiasY = face.eyes === 'deadpan_glance_up' ? -9 : 0;
        ctx.fillStyle = white;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.rect(cx - 32, eyeY - 6, 64, 24);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(cx + trackDx + upBiasX, eyeY + 6 + trackDy * 0.4 + upBiasY, 10, 0, Math.PI * 2);
        ctx.fill();

        // Heavy flat upper lid (lowers smoothly during slow blink)
        ctx.strokeStyle = ink;
        ctx.lineWidth = 12 + effectiveBlink * 10;
        ctx.beginPath();
        ctx.moveTo(cx - 36, eyeY - 6 + effectiveBlink * 10);
        ctx.lineTo(cx + 36, eyeY - 6 + effectiveBlink * 10);
        ctx.stroke();
        break;
      }
      case 'squint_sus': {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(cx - 32, eyeY - 6);
        ctx.lineTo(cx + 32, eyeY - 2);
        ctx.moveTo(cx - 28, eyeY + 11);
        ctx.lineTo(cx + 28, eyeY + 8);
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(cx + 6, eyeY + 3, 7, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'awkward_smile': {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.arc(cx, eyeY + 12, 26, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        break;
      }
      case 'shocked_dots': {
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(cx, eyeY, 10, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'pleading': {
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(cx, eyeY, 27, 32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = white;
        ctx.beginPath();
        ctx.arc(cx - 8, eyeY - 10, 10, 0, Math.PI * 2);
        ctx.arc(cx + 9, eyeY + 9, 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'side_eye_left':
      case 'side_eye_right': {
        const dir = face.eyes === 'side_eye_left' ? -15 : 15;
        ctx.fillStyle = white;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.ellipse(cx, eyeY, 34, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(cx + dir, eyeY, 12, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'happy_arc': {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(cx, eyeY + 14, 29, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
        break;
      }
      case 'sparkle_hope': {
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(cx + trackDx * 0.4, eyeY + trackDy * 0.4, 28, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        // Big glowing 4-point sparkle star inside eye
        const sx = cx - 6 + trackDx * 0.5;
        const sy = eyeY - 9 + trackDy * 0.5;
        const pulse = 1 + Math.sin(t * 9.0 + (isLeft ? 0 : 1.2)) * 0.16;
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.moveTo(sx, sy - 14 * pulse);
        ctx.quadraticCurveTo(sx + 2, sy - 2, sx + 14 * pulse, sy);
        ctx.quadraticCurveTo(sx + 2, sy + 2, sx, sy + 14 * pulse);
        ctx.quadraticCurveTo(sx - 2, sy + 2, sx - 14 * pulse, sy);
        ctx.quadraticCurveTo(sx - 2, sy - 2, sx, sy - 14 * pulse);
        ctx.fill();
        ctx.fillStyle = white;
        ctx.beginPath();
        ctx.arc(cx + 10, eyeY + 11, 5.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'squint_sharp': {
        ctx.fillStyle = white;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.roundRect(cx - 34, eyeY - 5, 68, 18, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(cx + trackDx * 0.8 + (isLeft ? 4 : -4), eyeY + 4, 8, 0, Math.PI * 2);
        ctx.fill();
        // Heavy upper + lower sharp lid strokes
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(cx - 38, eyeY - 7);
        ctx.lineTo(cx + 38, eyeY - 3);
        ctx.moveTo(cx - 34, eyeY + 15);
        ctx.lineTo(cx + 34, eyeY + 13);
        ctx.stroke();
        break;
      }
      case 'blank_void': {
        ctx.fillStyle = white;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(cx, eyeY, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, eyeY, 12, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
    }
  };

  drawEye(leftEyeX, true);
  drawEye(rightEyeX, false);

  // ---------------------------------------------------------------------------
  // EYEBROWS
  // ---------------------------------------------------------------------------
  const browY = h * 0.31;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 12;

  const drawBrow = (cx: number, isLeft: boolean) => {
    const sign = isLeft ? 1 : -1;
    ctx.beginPath();
    switch (face.brows) {
      case 'neutral':
        ctx.moveTo(cx - 26, browY);
        ctx.quadraticCurveTo(cx, browY - 10, cx + 26, browY);
        break;
      case 'worried':
        ctx.moveTo(cx - 28 * sign, browY + 12);
        ctx.quadraticCurveTo(cx, browY - 4, cx + 26 * sign, browY - 16);
        break;
      case 'flat':
        ctx.moveTo(cx - 34, browY + 12);
        ctx.lineTo(cx + 34, browY + 12);
        break;
      case 'angry':
        ctx.moveTo(cx - 28 * sign, browY - 10);
        ctx.lineTo(cx + 28 * sign, browY + 16);
        break;
      case 'raised':
        ctx.moveTo(cx - 28, browY - 14);
        ctx.quadraticCurveTo(cx, browY - 34, cx + 28, browY - 14);
        break;
      case 'skeptic_left':
        if (isLeft) {
          ctx.moveTo(cx - 28, browY - 10);
          ctx.quadraticCurveTo(cx, browY - 34, cx + 28, browY - 14);
        } else {
          ctx.moveTo(cx - 32, browY + 14);
          ctx.lineTo(cx + 32, browY + 6);
        }
        break;
      case 'skeptic_right':
        if (!isLeft) {
          ctx.moveTo(cx - 28, browY - 14);
          ctx.quadraticCurveTo(cx, browY - 34, cx + 28, browY - 10);
        } else {
          ctx.moveTo(cx - 32, browY + 6);
          ctx.lineTo(cx + 32, browY + 14);
        }
        break;
      case 'smug_arch':
        ctx.moveTo(cx - 28, browY - (isLeft ? 4 : 12));
        ctx.quadraticCurveTo(cx, browY - (isLeft ? 18 : 26), cx + 28, browY - (isLeft ? 10 : 4));
        break;
    }
    ctx.stroke();
  };

  drawBrow(leftEyeX, true);
  drawBrow(rightEyeX, false);

  // ---------------------------------------------------------------------------
  // MOUTH (Lip-Sync Driven or Static Override)
  // ---------------------------------------------------------------------------
  const mouthX = w * 0.5;
  const mouthY = h * 0.72;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 11;

  if (face.mouth === 'auto_lipsync') {
    const open = Math.max(0, Math.min(1, mouthOpenness));
    const isDeadpanTalk =
      face.eyes === 'deadpan' ||
      face.eyes === 'deadpan_glance_up' ||
      face.eyes === 'blank_void' ||
      face.brows === 'flat';
    if (open < 0.12) {
      ctx.beginPath();
      if (face.brows === 'smug_arch') {
        ctx.moveTo(mouthX - 24, mouthY + 4);
        ctx.quadraticCurveTo(mouthX + 8, mouthY + 8, mouthX + 34, mouthY - 8);
      } else if (isDeadpanTalk) {
        ctx.moveTo(mouthX - 30, mouthY + 3);
        ctx.lineTo(mouthX + 30, mouthY + 3);
      } else {
        ctx.moveTo(mouthX - 28, mouthY);
        ctx.quadraticCurveTo(mouthX, mouthY + 8, mouthX + 28, mouthY);
      }
      ctx.stroke();
    } else {
      const rx = isDeadpanTalk ? 20 + open * 14 : 24 + open * 24;
      const ry = isDeadpanTalk ? 7 + open * 16 : 10 + open * 32;
      ctx.fillStyle = mouthDark;
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY + open * 6, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (open > 0.35 && !isDeadpanTalk) {
        ctx.fillStyle = tongueCoral;
        ctx.beginPath();
        ctx.ellipse(
          mouthX,
          mouthY + open * 6 + ry * 0.45,
          rx * 0.62,
          ry * 0.42,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }
  } else if (face.mouth === 'closed_neutral') {
    ctx.beginPath();
    ctx.moveTo(mouthX - 28, mouthY);
    ctx.quadraticCurveTo(mouthX, mouthY + 9, mouthX + 28, mouthY);
    ctx.stroke();
  } else if (face.mouth === 'flat_line') {
    ctx.beginPath();
    ctx.moveTo(mouthX - 36, mouthY + 4);
    ctx.lineTo(mouthX + 36, mouthY + 4);
    ctx.stroke();
  } else if (face.mouth === 'smirk_pede') {
    ctx.beginPath();
    ctx.moveTo(mouthX - 24, mouthY + 6);
    ctx.quadraticCurveTo(mouthX + 10, mouthY + 10, mouthX + 38, mouthY - 12);
    ctx.stroke();
  } else if (face.mouth === 'grit_teeth' || face.mouth === 'awkward_grin') {
    ctx.fillStyle = white;
    ctx.beginPath();
    ctx.roundRect(mouthX - 48, mouthY - 14, 96, 30, 12);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 5;
    for (const dx of [-22, 0, 22]) {
      ctx.beginPath();
      ctx.moveTo(mouthX + dx, mouthY - 13);
      ctx.lineTo(mouthX + dx, mouthY + 15);
      ctx.stroke();
    }
    if (face.mouth === 'grit_teeth') {
      ctx.beginPath();
      ctx.moveTo(mouthX - 46, mouthY + 1);
      ctx.lineTo(mouthX + 46, mouthY + 1);
      ctx.stroke();
    }
  } else if (face.mouth === 'jaw_drop') {
    ctx.fillStyle = mouthDark;
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY + 14, 36, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = tongueCoral;
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY + 42, 22, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (face.mouth === 'pout') {
    ctx.beginPath();
    ctx.moveTo(mouthX - 24, mouthY + 12);
    ctx.quadraticCurveTo(mouthX, mouthY - 6, mouthX + 24, mouthY + 12);
    ctx.stroke();
  } else if (face.mouth === 'open_gasp') {
    ctx.fillStyle = mouthDark;
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY + 8, 32, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (face.mouth === 'wavy_panic') {
    ctx.beginPath();
    ctx.moveTo(mouthX - 44, mouthY + 4);
    ctx.bezierCurveTo(
      mouthX - 24,
      mouthY - 14,
      mouthX - 8,
      mouthY + 18,
      mouthX,
      mouthY + 2,
    );
    ctx.bezierCurveTo(
      mouthX + 10,
      mouthY - 14,
      mouthX + 26,
      mouthY + 18,
      mouthX + 44,
      mouthY + 2,
    );
    ctx.stroke();
  }

  // ---------------------------------------------------------------------------
  // FX: Animated Sweat Drops
  // ---------------------------------------------------------------------------
  const drawSweatDrop = (x: number, y: number, scale: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = sweatBlue;
    ctx.strokeStyle = '#2B7DA8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.bezierCurveTo(16, -2, 18, 16, 0, 22);
    ctx.bezierCurveTo(-18, 16, -16, -2, 0, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(-5, 4, 3.5, 7, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  if (face.fx === 'sweat_drop') {
    const slide = (t * 0.85) % 1;
    drawSweatDrop(w * 0.84, h * (0.24 + slide * 0.22), 1.05);
  } else if (face.fx === 'sweat_flood') {
    const s1 = (t * 1.3) % 1;
    const s2 = (t * 1.3 + 0.45) % 1;
    const s3 = (t * 1.3 + 0.78) % 1;
    drawSweatDrop(w * 0.85, h * (0.2 + s1 * 0.28), 1.1);
    drawSweatDrop(w * 0.16, h * (0.24 + s2 * 0.26), 0.9);
    drawSweatDrop(w * 0.79, h * (0.38 + s3 * 0.24), 0.8);
  } else if (face.fx === 'anger_vein') {
    const pulse = 1 + Math.max(0, Math.sin(t * 11)) * 0.18;
    ctx.save();
    ctx.translate(w * 0.82, h * 0.22);
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 7;
    const r = 13;
    [
      [14, 14, Math.PI, Math.PI * 1.5],
      [-14, 14, Math.PI * 1.5, Math.PI * 2],
      [-14, -14, 0, Math.PI * 0.5],
      [14, -14, Math.PI * 0.5, Math.PI],
    ].forEach(([ax, ay, a0, a1]) => {
      ctx.beginPath();
      ctx.arc(ax, ay, r, a0, a1);
      ctx.stroke();
    });
    ctx.restore();
  } else if (face.fx === 'sparkle_aura') {
    const drawStar = (sx: number, sy: number, sz: number, phase: number) => {
      const p = sz * (0.82 + Math.sin(t * 7.5 + phase) * 0.22);
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.moveTo(sx, sy - p);
      ctx.quadraticCurveTo(sx + p * 0.18, sy - p * 0.18, sx + p, sy);
      ctx.quadraticCurveTo(sx + p * 0.18, sy + p * 0.18, sx, sy + p);
      ctx.quadraticCurveTo(sx - p * 0.18, sy + p * 0.18, sx - p, sy);
      ctx.quadraticCurveTo(sx - p * 0.18, sy - p * 0.18, sx, sy - p);
      ctx.fill();
    };
    drawStar(w * 0.15, h * 0.24, 22, 0);
    drawStar(w * 0.85, h * 0.28, 18, 2.1);
  }
}

export const ProceduralFace: React.FC<ProceduralFaceProps> = ({
  face,
  mouthOpenness,
  frame,
  fps,
  actorSeed,
  rareBlink = false,
  eyeTrackX = 0,
  eyeTrackY = 0,
  isFourthWallStare = false,
  slowBlinkAmount = 0,
  position = [0, 0, 0.245],
  size = [0.46, 0.44],
}) => {
  const { canvas, texture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { canvas: c, texture: tex };
  }, []);

  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawFaceCanvas(
      ctx,
      canvas.width,
      canvas.height,
      face,
      mouthOpenness,
      frame,
      fps,
      actorSeed,
      rareBlink,
      eyeTrackX,
      eyeTrackY,
      isFourthWallStare,
      slowBlinkAmount,
    );
    texture.needsUpdate = true;
  }

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <mesh position={position}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={texture} transparent alphaTest={0.02} toneMapped={false} />
    </mesh>
  );
};
