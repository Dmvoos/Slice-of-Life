import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Starter SFX & BGM Local Synthesizer (Deterministic 16-bit 44.1kHz Mono WAV)
 *
 * Non-destructive Drop-in Rule:
 * - Writes starter WAVs into assets/audio/ ONLY if file does not already exist (unless --force).
 * - Always mirrors assets/audio/*.wav -> public/assets/audio/*.wav for Remotion staticFile().
 */

const SAMPLE_RATE = 44100;
const ROOT = path.resolve(process.cwd());
const ASSETS_AUDIO_DIR = path.join(ROOT, 'assets', 'audio');
const PUBLIC_AUDIO_DIR = path.join(ROOT, 'public', 'assets', 'audio');

function encodeWav16(samples: Float32Array, sampleRate = SAMPLE_RATE): Buffer {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28); // Byte rate
  buffer.writeUInt16LE(2, 32); // Block align
  buffer.writeUInt16LE(16, 34); // Bits per sample
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  return buffer;
}

// Deterministic pseudo-random noise (LCG)
function makeNoise(seed = 1337): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return (state / 0xffffffff) * 2 - 1;
  };
}

function synthHeartbeatLoud(): Float32Array {
  const dur = 2.2;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const beatOffsets = [0.0, 0.22, 0.78, 1.0, 1.56, 1.78];

  for (const offset of beatOffsets) {
    const isLub = Math.round(offset * 100) % 78 === 0;
    const freqStart = isLub ? 78 : 66;
    const freqEnd = isLub ? 34 : 28;
    const pulseDur = isLub ? 0.16 : 0.13;
    const startIdx = Math.floor(offset * SAMPLE_RATE);
    const len = Math.floor(pulseDur * SAMPLE_RATE);
    let phase = 0;

    for (let i = 0; i < len && startIdx + i < out.length; i++) {
      const p = i / len;
      const env = Math.sin(Math.PI * Math.pow(p, 0.45)) * Math.exp(-p * 3.2);
      const freq = freqStart + (freqEnd - freqStart) * p;
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      out[startIdx + i] += Math.sin(phase) * env * (isLub ? 0.92 : 0.72);
    }
  }
  return out;
}

function synthVineBoom(): Float32Array {
  const dur = 1.45;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(42);
  let phase = 0;

  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const p = t / dur;
    const freq = 105 * Math.exp(-t * 4.5) + 31;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const punchEnv = Math.exp(-t * 3.1);
    const attack = Math.min(1, t / 0.008);
    const sub = Math.tanh(Math.sin(phase) * 2.2) * 0.85;
    const transient = t < 0.06 ? noise() * (1 - t / 0.06) * 0.35 : 0;
    out[i] = (sub + transient) * attack * punchEnv * (1 - p * 0.2);
  }
  return out;
}

function synthWhooshFast(): Float32Array {
  const dur = 0.38;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(99);
  let lp = 0;
  for (let i = 0; i < out.length; i++) {
    const p = i / out.length;
    const env = Math.sin(Math.PI * p) * Math.pow(1 - Math.abs(p - 0.45), 1.4);
    const cutoff = 0.04 + Math.sin(Math.PI * p) * 0.28;
    lp += (noise() - lp) * cutoff;
    out[i] = lp * env * 1.1;
  }
  return out;
}

function synthWhipPan(): Float32Array {
  const dur = 0.26;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(314);
  let lp = 0;
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const p = i / out.length;
    const env = Math.pow(Math.sin(Math.PI * p), 1.8);
    const cutoff = 0.08 + Math.sin(Math.PI * p) * 0.46;
    lp += (noise() - lp) * cutoff;
    const pitch = 180 + Math.sin(Math.PI * p) * 520;
    phase += (2 * Math.PI * pitch) / SAMPLE_RATE;
    out[i] = (lp * 0.95 + Math.sin(phase) * 0.18) * env;
  }
  return out;
}

function synthDoorChime(): Float32Array {
  // Familiar Indonesian convenience store 2-part entry chime (F#5 -> D5, A4 -> D5)
  const dur = 0.95;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const notes = [
    { start: 0.0, f: 739.99, amp: 0.26 },
    { start: 0.22, f: 587.33, amp: 0.28 },
  ];
  for (const n of notes) {
    const startIdx = Math.floor(n.start * SAMPLE_RATE);
    for (let i = startIdx; i < out.length; i++) {
      const t = (i - startIdx) / SAMPLE_RATE;
      const env = Math.min(1, t / 0.006) * Math.exp(-t * 4.4);
      const bell =
        Math.sin(2 * Math.PI * n.f * t) +
        0.35 * Math.sin(4 * Math.PI * n.f * t) * Math.exp(-t * 8);
      out[i] += bell * env * n.amp;
    }
  }
  return out;
}

function synthThudSoft(): Float32Array {
  // Tactile matte prop placement on counter
  const dur = 0.18;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(512);
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 145 * Math.exp(-t * 26) + 52;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.003) * Math.exp(-t * 24);
    const click = t < 0.015 ? noise() * (1 - t / 0.015) * 0.28 : 0;
    out[i] = (Math.sin(phase) * 0.68 + click) * env;
  }
  return out;
}

function synthClockTick(): Float32Array {
  // Crisp awkward ticking clock (3 ticks across 0.8s)
  const dur = 0.85;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const ticks = [
    { at: 0.04, f: 1680 },
    { at: 0.38, f: 1320 },
    { at: 0.72, f: 1680 },
  ];
  for (const tk of ticks) {
    const startIdx = Math.floor(tk.at * SAMPLE_RATE);
    const len = Math.floor(0.035 * SAMPLE_RATE);
    for (let i = 0; i < len && startIdx + i < out.length; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.min(1, t / 0.0015) * Math.exp(-t * 110);
      out[startIdx + i] +=
        (Math.sin(2 * Math.PI * tk.f * t) + 0.45 * Math.sin(2 * Math.PI * (tk.f * 1.9) * t)) *
        env *
        0.55;
    }
  }
  return out;
}

function synthQrisNotifTing(): Float32Array {
  // Crisp e-wallet / QRIS payment success double-chime ("ting-ting!")
  const dur = 0.65;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const notes = [
    { at: 0.0, f: 1318.51, amp: 0.34 }, // E6
    { at: 0.09, f: 1975.53, amp: 0.42 }, // B6
  ];
  for (const n of notes) {
    const startIdx = Math.floor(n.at * SAMPLE_RATE);
    for (let i = startIdx; i < out.length; i++) {
      const t = (i - startIdx) / SAMPLE_RATE;
      const env = Math.min(1, t / 0.003) * Math.exp(-t * 7.2);
      out[i] +=
        (Math.sin(2 * Math.PI * n.f * t) + 0.25 * Math.sin(4 * Math.PI * n.f * t)) * env * n.amp;
    }
  }
  return out;
}

function synthDoorSlideOpen(): Float32Array {
  const dur = 0.55;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(808);
  let lp = 0;
  for (let i = 0; i < out.length; i++) {
    const p = i / out.length;
    const env = Math.sin(Math.PI * p) * 0.55;
    lp += (noise() - lp) * (0.03 + p * 0.08);
    out[i] = lp * env;
  }
  return out;
}

function synthPhoneGlowHum(): Float32Array {
  const dur = 0.7;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const p = t / dur;
    const env = Math.min(1, p * 6) * Math.exp(-p * 2.6);
    out[i] =
      (Math.sin(2 * Math.PI * 392 * t) * 0.16 + Math.sin(2 * Math.PI * 784 * t) * 0.09) * env;
  }
  return out;
}

function synthPopUi(): Float32Array {
  const dur = 0.14;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 420 + 680 * Math.exp(-t * 36);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.003) * Math.exp(-t * 28);
    out[i] = Math.sin(phase) * env * 0.52;
  }
  return out;
}

function synthErrorBeep(): Float32Array {
  const dur = 0.48;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const tones = [
    { start: 0.0, end: 0.16, f: 420 },
    { start: 0.21, end: 0.44, f: 310 },
  ];
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    for (const tone of tones) {
      if (t >= tone.start && t <= tone.end) {
        const local = (t - tone.start) / (tone.end - tone.start);
        const env = Math.min(1, local * 18) * Math.min(1, (1 - local) * 14);
        const sq = Math.sin(2 * Math.PI * tone.f * t) + 0.35 * Math.sin(6 * Math.PI * tone.f * t);
        out[i] += sq * env * 0.42;
      }
    }
  }
  return out;
}

function synthGlassPop(): Float32Array {
  const dur = 0.22;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 580 + 420 * Math.exp(-t * 28);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 22);
    out[i] = (Math.sin(phase) * 0.65 + Math.sin(phase * 2.02) * 0.2) * env;
  }
  return out;
}

function synthCricketsAwkward(): Float32Array {
  const dur = 1.9;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const chirps = [0.1, 0.55, 1.05, 1.48];
  for (const cStart of chirps) {
    for (let pulse = 0; pulse < 3; pulse++) {
      const pStart = cStart + pulse * 0.065;
      const pLen = 0.048;
      const idx0 = Math.floor(pStart * SAMPLE_RATE);
      const n = Math.floor(pLen * SAMPLE_RATE);
      for (let i = 0; i < n && idx0 + i < out.length; i++) {
        const t = i / SAMPLE_RATE;
        const env = Math.sin((Math.PI * i) / n);
        const carrier = Math.sin(2 * Math.PI * 4350 * t) + 0.4 * Math.sin(2 * Math.PI * 4680 * t);
        out[idx0 + i] += carrier * env * 0.26;
      }
    }
  }
  return out;
}

function synthRiserTension(): Float32Array {
  const dur = 1.6;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(777);
  let phase = 0;
  let lp = 0;
  for (let i = 0; i < out.length; i++) {
    const p = i / out.length;
    const freq = 110 + Math.pow(p, 2.2) * 620;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    lp += (noise() - lp) * (0.02 + p * 0.22);
    const env = Math.pow(p, 1.8) * (p > 0.94 ? (1 - p) / 0.06 : 1);
    out[i] = (Math.sin(phase) * 0.45 + Math.sin(phase * 1.5) * 0.22 + lp * 0.45) * env;
  }
  return out;
}

function synthScannerBeep(): Float32Array {
  const dur = 0.16;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.005) * Math.min(1, (dur - t) / 0.015);
    out[i] = Math.sin(2 * Math.PI * 2480 * t) * env * 0.4;
  }
  return out;
}

function synthChimeRelief(): Float32Array {
  const dur = 0.85;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const notes = [523.25, 659.25, 783.99, 987.77]; // Cmaj7
  for (let nIdx = 0; nIdx < notes.length; nIdx++) {
    const start = nIdx * 0.055;
    const f = notes[nIdx];
    for (let i = Math.floor(start * SAMPLE_RATE); i < out.length; i++) {
      const t = i / SAMPLE_RATE - start;
      const env = Math.min(1, t / 0.008) * Math.exp(-t * 4.8);
      out[i] += Math.sin(2 * Math.PI * f * t) * env * 0.24;
    }
  }
  return out;
}

// Loopable Starter BGMs (8-second seamless loops)
function synthBgmMinimarketLoFi(): Float32Array {
  const dur = 8.0;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const chords = [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0], // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0], // G6
  ];
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const bar = Math.floor(t / 2.0) % chords.length;
    const localT = t % 2.0;
    const env = Math.min(1, localT / 0.08) * Math.exp(-localT * 0.65);
    let sample = 0;
    for (const f of chords[bar]) {
      sample += Math.sin(2 * Math.PI * f * t) * 0.11;
    }
    // Soft muted kick every 0.5s
    const beatT = t % 0.5;
    const kick =
      beatT < 0.09 ? Math.sin(2 * Math.PI * (72 - beatT * 300) * beatT) * Math.exp(-beatT * 28) * 0.22 : 0;
    out[i] = sample * env + kick;
  }
  return out;
}

function synthBgmTensionDrone(): Float32Array {
  const dur = 6.0;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const lfo = 0.75 + 0.25 * Math.sin(2 * Math.PI * 0.5 * t);
    out[i] =
      (Math.sin(2 * Math.PI * 55 * t) * 0.35 +
        Math.sin(2 * Math.PI * 56.5 * t) * 0.25 +
        Math.sin(2 * Math.PI * 110 * t) * 0.12) *
      lfo;
  }
  return out;
}

function synthBgmEpicPanic(): Float32Array {
  const dur = 6.0;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const ostinato = [146.83, 146.83, 174.61, 164.81, 146.83, 146.83, 220.0, 207.65]; // D minor dramatic pulse
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const step = Math.floor(t / 0.25) % ostinato.length;
    const stepT = t % 0.25;
    const f = ostinato[step];
    const env = Math.min(1, stepT / 0.01) * Math.exp(-stepT * 7.5);
    const brass =
      Math.sin(2 * Math.PI * f * t) * 0.28 +
      Math.sin(4 * Math.PI * f * t) * 0.14 +
      Math.sin(6 * Math.PI * f * t) * 0.07;
    out[i] = brass * env;
  }
  return out;
}

function synthClipperBuzz(): Float32Array {
  const dur = 0.85;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.04) * Math.min(1, (dur - t) / 0.08);
    // 120Hz electric clipper hum + 240Hz/360Hz harmonics
    const buzz =
      0.55 * Math.sin(2 * Math.PI * 115 * t) +
      0.3 * Math.sin(2 * Math.PI * 230 * t) +
      0.15 * Math.sin(2 * Math.PI * 345 * t);
    out[i] = buzz * env * 0.42;
  }
  return out;
}

function synthScissorsSnip(): Float32Array {
  const dur = 0.48;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(4242);
  const snips = [0.02, 0.22];
  for (const offset of snips) {
    for (let i = 0; i < Math.floor(SAMPLE_RATE * 0.1); i++) {
      const idx = Math.floor(offset * SAMPLE_RATE) + i;
      if (idx >= out.length) break;
      const t = i / SAMPLE_RATE;
      const env = Math.exp(-t * 48);
      const metallic = Math.sin(2 * Math.PI * 3100 * t) * 0.4 + noise() * 0.6;
      out[idx] += metallic * env * 0.45;
    }
  }
  return out;
}

function synthDehemAntrean(): Float32Array {
  // Two crisp impatient throat-clear pulses ("Ehem! Ehem!")
  const dur = 0.68;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(7711);
  let bp1 = 0;
  let bp2 = 0;
  const pulses = [
    { start: 0.03, len: 0.16, f0: 145 },
    { start: 0.28, len: 0.22, f0: 158 },
  ];
  for (const p of pulses) {
    const startIdx = Math.floor(p.start * SAMPLE_RATE);
    const total = Math.floor(p.len * SAMPLE_RATE);
    for (let i = 0; i < total && startIdx + i < out.length; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.sin(Math.PI * (i / total)) * Math.exp(-t * 3.5);
      const glottal =
        Math.sin(2 * Math.PI * p.f0 * t) * 0.45 +
        Math.sin(2 * Math.PI * p.f0 * 2 * t) * 0.3 +
        Math.sin(2 * Math.PI * p.f0 * 3 * t) * 0.18;
      // Throat rasp noise band
      const n = noise();
      bp1 += (n - bp1) * 0.18;
      bp2 += (bp1 - bp2) * 0.12;
      const rasp = (bp1 - bp2) * 2.2;
      out[startIdx + i] += (glottal * 0.55 + rasp * 0.65) * env * 0.8;
    }
  }
  return out;
}

function synthPeluitPriit(): Float32Array {
  // Authentic referee / tukang parkir pea-whistle ("PRIIIT!") with 42Hz pea rattle
  const dur = 0.68;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(8844);
  let lp = 0;
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.018);
    const release = t > 0.5 ? Math.max(0, 1 - (t - 0.5) / 0.18) : 1;
    const peaMod = Math.sin(2 * Math.PI * 42 * t);
    const freq = 2920 + peaMod * 240;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const whistleTone = Math.sin(phase) * (0.65 + 0.25 * peaMod) + Math.sin(phase * 2) * 0.12;
    lp += (noise() - lp) * 0.22;
    out[i] = (whistleTone * 0.72 + lp * 0.28) * attack * release * 0.78;
  }
  return out;
}

function synthTapeRewind(): Float32Array {
  // Brisk 0.34s VHS/cassette tape rewind zip + mechanical stop-click
  const dur = 0.34;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(7731);
  let lp = 0;
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const p = t / dur;
    const env = Math.sin(Math.PI * Math.min(1, p / 0.88)) * (t < 0.3 ? 1 : 0.35);
    const flutter = 1 + 0.14 * Math.sin(2 * Math.PI * 38 * t);
    const freq = (320 + 1850 * Math.pow(p, 1.35)) * flutter;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const pitchZip = (Math.sin(phase) * 0.55 + Math.sin(phase * 2.02) * 0.22) * env;
    lp += (noise() - lp) * 0.34;
    const hiss = (noise() - lp) * 0.35 * env;
    const click =
      t >= 0.295 && t <= 0.32
        ? Math.sin(2 * Math.PI * 1100 * (t - 0.295)) * Math.exp(-(t - 0.295) * 140) * 0.65
        : 0;
    out[i] = (pitchZip + hiss + click) * 0.82;
  }
  return out;
}

function synthMouseClickSoft(): Float32Array {
  // Subtle crisp mouse click + light scroll wheel notch stop
  const dur = 0.22;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(6011);
  const clicks = [
    { at: 0.015, f: 2450, amp: 0.45 },
    { at: 0.095, f: 1920, amp: 0.32 },
  ];
  for (const ck of clicks) {
    const startIdx = Math.floor(ck.at * SAMPLE_RATE);
    const len = Math.floor(0.028 * SAMPLE_RATE);
    for (let i = 0; i < len && startIdx + i < out.length; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.min(1, t / 0.0012) * Math.exp(-t * 145);
      const transient = Math.sin(2 * Math.PI * ck.f * t) * 0.55 + noise() * 0.45;
      out[startIdx + i] += transient * env * ck.amp;
    }
  }
  return out;
}

function synthElectricHum(): Float32Array {
  // Eerie 50Hz Indonesian mains electrical hum + 100Hz/150Hz/250Hz fluorescent harmonics
  const dur = 1.65;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(9102);
  let lp = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.16);
    const release = t > dur - 0.22 ? Math.max(0, (dur - t) / 0.22) : 1;
    const wobble = 0.88 + 0.12 * Math.sin(2 * Math.PI * 2.4 * t);
    const hum =
      0.42 * Math.sin(2 * Math.PI * 50 * t) +
      0.32 * Math.sin(2 * Math.PI * 100 * t) +
      0.16 * Math.sin(2 * Math.PI * 150 * t) +
      0.08 * Math.sin(2 * Math.PI * 250 * t);
    lp += (noise() - lp) * 0.06;
    out[i] = (hum + lp * 0.12) * wobble * attack * release * 0.46;
  }
  return out;
}

function synthDoorCreakWood(): Float32Array {
  // Slow chilling wooden kosan door hinge creak with resonant woody pitch bend
  const dur = 1.15;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(5523);
  let phase = 0;
  let lp = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    const p = t / dur;
    const env = Math.sin(Math.PI * Math.pow(p, 0.78)) * (0.65 + 0.35 * Math.sin(2 * Math.PI * 9.5 * t));
    // Slow stick-slip groan rising then sagging slightly
    const freq = 235 + 165 * Math.sin(Math.PI * p) + 28 * Math.sin(2 * Math.PI * 14 * t);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const sawLike =
      Math.sin(phase) * 0.5 +
      Math.sin(phase * 2) * 0.32 +
      Math.sin(phase * 3) * 0.18 +
      Math.sin(phase * 5) * 0.08;
    lp += (noise() - lp) * 0.09;
    out[i] = (sawLike * 0.58 + lp * 0.22) * env * 0.52;
  }
  return out;
}

function synthElectricSparkShort(): Float32Array {
  // Crisp chilling electrical short-circuit "BZZZZ-TZZT!" crackle for mystery cliffhanger
  const dur = 0.46;
  const out = new Float32Array(Math.floor(SAMPLE_RATE * dur));
  const noise = makeNoise(3319);
  let hpPrev = 0;
  let prevIn = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    // Two rapid arc bursts: main 0.00-0.26s + quick after-snap 0.30-0.41s
    const burst1 = t < 0.27 ? Math.min(1, t / 0.006) * Math.exp(-t * 4.8) : 0;
    const burst2 = t >= 0.29 && t < 0.43 ? Math.sin(((t - 0.29) / 0.14) * Math.PI) * 0.65 : 0;
    const env = burst1 + burst2;
    const buzz =
      Math.tanh((Math.sin(2 * Math.PI * 100 * t) + 0.7 * Math.sin(2 * Math.PI * 300 * t)) * 2.4) *
      0.52;
    const rawN = noise();
    // Simple 1-pole high-pass for crisp electric crackle
    hpPrev = 0.84 * (hpPrev + rawN - prevIn);
    prevIn = rawN;
    const crackle = Math.abs(rawN) > 0.72 ? hpPrev * 1.45 : hpPrev * 0.35;
    out[i] = Math.max(-0.95, Math.min(0.95, (buzz + crackle * 0.7) * env * 0.85));
  }
  return out;
}

const CATALOG: Record<string, () => Float32Array> = {
  heartbeat_loud: synthHeartbeatLoud,
  vine_boom: synthVineBoom,
  whoosh_fast: synthWhooshFast,
  whip_pan: synthWhipPan,
  door_chime: synthDoorChime,
  thud_soft: synthThudSoft,
  clock_tick: synthClockTick,
  qris_notif_ting: synthQrisNotifTing,
  door_slide_open: synthDoorSlideOpen,
  phone_glow_hum: synthPhoneGlowHum,
  pop_ui: synthPopUi,
  dehem_antrean: synthDehemAntrean,
  peluit_priit: synthPeluitPriit,
  error_beep: synthErrorBeep,
  glass_pop: synthGlassPop,
  crickets_awkward: synthCricketsAwkward,
  riser_tension: synthRiserTension,
  scanner_beep: synthScannerBeep,
  chime_relief: synthChimeRelief,
  clipper_buzz: synthClipperBuzz,
  scissors_snip: synthScissorsSnip,
  tape_rewind: synthTapeRewind,
  mouse_click_soft: synthMouseClickSoft,
  electric_hum: synthElectricHum,
  door_creak_wood: synthDoorCreakWood,
  electric_spark_short: synthElectricSparkShort,
  minimarket_lo_fi: synthBgmMinimarketLoFi,
  tension_drone: synthBgmTensionDrone,
  epic_panic: synthBgmEpicPanic,
};

function main() {
  const force = process.argv.includes('--force');
  fs.mkdirSync(ASSETS_AUDIO_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_AUDIO_DIR, { recursive: true });

  let created = 0;
  let kept = 0;

  for (const [id, synthFn] of Object.entries(CATALOG)) {
    const assetPath = path.join(ASSETS_AUDIO_DIR, `${id}.wav`);
    const publicPath = path.join(PUBLIC_AUDIO_DIR, `${id}.wav`);

    if (!fs.existsSync(assetPath) || force) {
      const wav = encodeWav16(synthFn());
      fs.writeFileSync(assetPath, wav);
      created++;
    } else {
      kept++;
    }

    // Mirror into public/assets/audio for Remotion staticFile()
    fs.copyFileSync(assetPath, publicPath);
  }

  // Also mirror any extra custom .wav/.mp3 dropped by the user into assets/audio
  for (const file of fs.readdirSync(ASSETS_AUDIO_DIR)) {
    if (file.endsWith('.wav') || file.endsWith('.mp3')) {
      fs.copyFileSync(path.join(ASSETS_AUDIO_DIR, file), path.join(PUBLIC_AUDIO_DIR, file));
    }
  }

  console.log(
    `[SFX Bank] Ready! Created: ${created}, Preserved custom: ${kept}. Synced to public/assets/audio/.`,
  );
}

main();
