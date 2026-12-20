import 'dotenv/config';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { execFileSync } from 'node:child_process';
import { GoogleGenAI } from '@google/genai';
import {
  AudioManifestSchema,
  ScriptBeatsFileSchema,
  type AudioManifestBeat,
} from '../engine/schema/timeline.schema';
import { evaluateAbtGate } from './abt-gate';
import { EPISODES_DIR, episodeAudioDir, episodeDir, publicEpisodeAudioDir } from './paths';

/**
 * STUDIO SUARA & TIMING ENGINE (Gemini 3.8 Flash TTS + FFmpeg)
 *
 * Outputs:
 *   - episodes/<slug>/audio/*.wav              (raw TTS cache)
 *   - public/episodes/<slug>/audio/*.wav       (tempo-adjusted & trimmed WAVs)
 *   - episodes/<slug>/audio/audio_manifest.json (full data + 30fps lipSyncEnvelope for compiler)
 *   - episodes/<slug>/audio/audio_summary.json  (compact <1KB summary for LLM, zero float arrays)
 */

const FPS = 30;

interface WavMetrics {
  durationSec: number;
  lipSyncEnvelope: number[];
}

interface ParsedWavPcm {
  sampleRate: number;
  numChannels: number;
  bitsPerSample: number;
  dataOffset: number;
  dataSize: number;
}

function inspectWavHeader(wavBuffer: Buffer): ParsedWavPcm | null {
  if (
    wavBuffer.length < 44 ||
    wavBuffer.toString('ascii', 0, 4) !== 'RIFF' ||
    wavBuffer.toString('ascii', 8, 12) !== 'WAVE'
  ) {
    return null;
  }
  let sampleRate = 24000;
  let numChannels = 1;
  let bitsPerSample = 16;
  let dataOffset = -1;
  let dataSize = 0;

  let offset = 12;
  while (offset + 8 <= wavBuffer.length) {
    const chunkId = wavBuffer.toString('ascii', offset, offset + 4);
    const chunkSize = wavBuffer.readUInt32LE(offset + 4);
    if (chunkId === 'fmt ') {
      numChannels = wavBuffer.readUInt16LE(offset + 10);
      sampleRate = wavBuffer.readUInt32LE(offset + 12);
      bitsPerSample = wavBuffer.readUInt16LE(offset + 22);
    } else if (chunkId === 'data') {
      dataOffset = offset + 8;
      dataSize = Math.min(chunkSize, wavBuffer.length - dataOffset);
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }
  if (dataOffset < 0 || dataSize <= 0) return null;
  return { sampleRate, numChannels, bitsPerSample, dataOffset, dataSize };
}

function wrapPcmToWav(pcmBuffer: Buffer, sampleRate = 24000): Buffer {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

function trimAndTightenWavSilence(
  wavBuffer: Buffer,
  padLeadSec = 0.03,
  padTailSec = 0.06,
  maxMidSilenceSec = 0.24,
  threshold = 0.015,
): Buffer {
  const info = inspectWavHeader(wavBuffer);
  if (!info || info.bitsPerSample !== 16 || info.numChannels !== 1) {
    return wavBuffer;
  }

  const { sampleRate, dataOffset, dataSize } = info;
  const totalSamples = Math.floor(dataSize / 2);
  let firstActive = 0;
  let lastActive = totalSamples - 1;

  for (let i = 0; i < totalSamples; i++) {
    if (Math.abs(wavBuffer.readInt16LE(dataOffset + i * 2) / 32768) >= threshold) {
      firstActive = i;
      break;
    }
  }
  for (let i = totalSamples - 1; i >= firstActive; i--) {
    if (Math.abs(wavBuffer.readInt16LE(dataOffset + i * 2) / 32768) >= threshold) {
      lastActive = i;
      break;
    }
  }

  const startSample = Math.max(0, firstActive - Math.floor(padLeadSec * sampleRate));
  const endSample = Math.min(totalSamples, lastActive + Math.floor(padTailSec * sampleRate));
  if (endSample - startSample < Math.floor(0.18 * sampleRate)) {
    return wavBuffer;
  }

  const winSamples = Math.max(1, Math.floor(0.02 * sampleRate));
  const maxSilentWindows = Math.max(2, Math.round(maxMidSilenceSec / 0.02));
  const keptChunks: Buffer[] = [];
  let silentWinCount = 0;

  for (let s = startSample; s < endSample; s += winSamples) {
    const sEnd = Math.min(endSample, s + winSamples);
    let sumSq = 0;
    const count = sEnd - s;
    for (let k = s; k < sEnd; k++) {
      const v = wavBuffer.readInt16LE(dataOffset + k * 2) / 32768;
      sumSq += v * v;
    }
    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    if (rms < threshold * 0.75) {
      silentWinCount++;
      if (silentWinCount <= maxSilentWindows) {
        keptChunks.push(wavBuffer.subarray(dataOffset + s * 2, dataOffset + sEnd * 2));
      }
    } else {
      silentWinCount = 0;
      keptChunks.push(wavBuffer.subarray(dataOffset + s * 2, dataOffset + sEnd * 2));
    }
  }

  return wrapPcmToWav(Buffer.concat(keptChunks), sampleRate);
}

function applyTempoFfmpeg(wavBuffer: Buffer, tempo?: number, pitch = 1.0): Buffer {
  const clampedTempo = tempo ? Math.max(0.75, Math.min(1.45, tempo)) : 1.0;
  const clampedPitch = Math.max(0.75, Math.min(1.45, pitch));
  const needsTempo = Math.abs(clampedTempo - 1.0) >= 0.015;
  const needsPitch = Math.abs(clampedPitch - 1.0) >= 0.005;
  if (!needsTempo && !needsPitch) return wavBuffer;

  const sampleRate = inspectWavHeader(wavBuffer)?.sampleRate ?? 24000;
  const filters: string[] = [];
  if (needsPitch) {
    const shiftedRate = Math.round(sampleRate * clampedPitch);
    const compensatedTempo = clampedTempo / clampedPitch;
    filters.push(`asetrate=${shiftedRate}`, `aresample=${sampleRate}`);
    if (Math.abs(compensatedTempo - 1.0) >= 0.015) {
      filters.push(`atempo=${compensatedTempo.toFixed(3)}`);
    }
  } else {
    filters.push(`atempo=${clampedTempo.toFixed(3)}`);
  }

  const tmpIn = path.join(os.tmpdir(), `sol_tts_in_${process.pid}_${Date.now()}.wav`);
  const tmpOut = path.join(os.tmpdir(), `sol_tts_out_${process.pid}_${Date.now()}.wav`);
  try {
    fs.writeFileSync(tmpIn, wavBuffer);
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-v',
        'error',
        '-i',
        tmpIn,
        '-filter:a',
        filters.join(','),
        '-ac',
        '1',
        '-ar',
        '24000',
        '-c:a',
        'pcm_s16le',
        tmpOut,
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    return fs.readFileSync(tmpOut);
  } catch (err) {
    throw new Error(
      `[TTS Tempo/Pitch] FFmpeg filter (${filters.join(',')}) failed: ${err instanceof Error ? err.message : String(err)}`,
    );
  } finally {
    if (fs.existsSync(tmpIn)) fs.unlinkSync(tmpIn);
    if (fs.existsSync(tmpOut)) fs.unlinkSync(tmpOut);
  }
}

function applyInnerMonologueFilterFfmpeg(wavBuffer: Buffer): Buffer {
  const tmpIn = path.join(os.tmpdir(), `sol_inner_in_${process.pid}_${Date.now()}.wav`);
  const tmpOut = path.join(os.tmpdir(), `sol_inner_out_${process.pid}_${Date.now()}.wav`);
  // Close-Mic Crisp Broadcast EQ (Shorts storytelling narrator: dry, punchy, clear consonants)
  const filter = [
    'highpass=f=90',
    'equalizer=f=180:t=q:w=1.0:g=2.0',
    'equalizer=f=3200:t=q:w=1.2:g=2.2',
    'acompressor=threshold=-20dB:ratio=3.2:attack=5:release=60:makeup=5dB',
    'alimiter=limit=0.88',
  ].join(',');
  try {
    fs.writeFileSync(tmpIn, wavBuffer);
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-v',
        'error',
        '-i',
        tmpIn,
        '-filter:a',
        filter,
        '-ac',
        '1',
        '-ar',
        '24000',
        '-c:a',
        'pcm_s16le',
        tmpOut,
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    return fs.readFileSync(tmpOut);
  } catch (err) {
    throw new Error(
      `[TTS Inner Filter] FFmpeg inner_monologue filter failed: ${err instanceof Error ? err.message : String(err)}`,
    );
  } finally {
    if (fs.existsSync(tmpIn)) fs.unlinkSync(tmpIn);
    if (fs.existsSync(tmpOut)) fs.unlinkSync(tmpOut);
  }
}

function parseWavAndExtractEnvelope(wavBuffer: Buffer, fps = FPS): WavMetrics {
  const info = inspectWavHeader(wavBuffer);
  if (!info) {
    throw new Error('Invalid WAV buffer: missing RIFF/WAVE/data header');
  }

  const { sampleRate, numChannels, bitsPerSample, dataOffset, dataSize } = info;
  const bytesPerSample = bitsPerSample / 8;
  const frameStride = numChannels * bytesPerSample;
  const totalPcmFrames = Math.floor(dataSize / frameStride);
  const durationSec = Math.max(0.2, totalPcmFrames / sampleRate);

  const totalVideoFrames = Math.max(1, Math.ceil(durationSec * fps));
  const samplesPerVideoFrame = Math.max(1, Math.floor(sampleRate / fps));

  const rawRms: number[] = [];
  let maxRms = 0.001;

  for (let vf = 0; vf < totalVideoFrames; vf++) {
    const startSample = vf * samplesPerVideoFrame;
    const endSample = Math.min(totalPcmFrames, startSample + samplesPerVideoFrame);
    let sumSq = 0;
    let count = 0;

    for (let s = startSample; s < endSample; s++) {
      const bytePos = dataOffset + s * frameStride;
      if (bytePos + 1 < wavBuffer.length) {
        const val = wavBuffer.readInt16LE(bytePos) / 32768;
        sumSq += val * val;
        count++;
      }
    }

    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    rawRms.push(rms);
    if (rms > maxRms) maxRms = rms;
  }

  const envelope = rawRms.map((r, i) => {
    const prev = rawRms[Math.max(0, i - 1)] ?? r;
    const next = rawRms[Math.min(rawRms.length - 1, i + 1)] ?? r;
    const smoothed = (prev * 0.25 + r * 0.5 + next * 0.25) / maxRms;
    if (smoothed < 0.09) return 0;
    return Number(Math.min(1, Math.pow(smoothed, 0.72)).toFixed(3));
  });

  return {
    durationSec: Number(durationSec.toFixed(3)),
    lipSyncEnvelope: envelope,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function synthesizeBeatWav(
  client: GoogleGenAI,
  model: string,
  text: string,
  voice: string,
  style?: string,
): Promise<Buffer> {
  const supportsSpeechMetadata = model.startsWith('gemini-3.8');
  const annotations =
    style && supportsSpeechMetadata ? [{ type: 'speech_metadata' as const, style }] : undefined;

  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const interaction = await client.interactions.create({
        model,
        input: [
          {
            type: 'user_input',
            content: [
              {
                type: 'text',
                text,
                ...(annotations ? { annotations } : {}),
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [{ voice }],
        },
      } as Parameters<typeof client.interactions.create>[0]);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const audioPart = (interaction as any).output_audio;
      if (!audioPart?.data) {
        throw new Error(`Gemini TTS returned no audio payload for text: "${text.slice(0, 40)}"`);
      }

      const rawBuf = Buffer.from(audioPart.data, 'base64');
      if (rawBuf.toString('ascii', 0, 4) === 'RIFF') {
        return rawBuf;
      }
      return wrapPcmToWav(rawBuf, 24000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const isDaily = msg.toLowerCase().includes('per day');
      if (isDaily) {
        const nextModel =
          model === 'gemini-3.8-flash-tts'
            ? 'gemini-3.8-flash-lite-tts'
            : model === 'gemini-3.8-flash-lite-tts'
              ? 'gemini-3.1-flash-tts-preview'
              : null;
        if (nextModel) {
          console.warn(`[TTS Quota] ${model} hit daily limit; switching to ${nextModel}...`);
          return synthesizeBeatWav(client, nextModel, text, voice, style);
        }
      }
      const isRate = !isDaily && (msg.includes('429') || msg.toLowerCase().includes('rate'));
      if (isRate && attempt < 5) {
        const match = msg.match(/retry in (\d+)/i);
        const waitSec = match ? Number(match[1]) + 3 : 20;
        console.log(`[TTS Rate Limit] Waiting ${waitSec}s before retry (${attempt}/5)...`);
        await sleep(waitSec * 1000);
        continue;
      }
      throw err;
    }
  }
  throw new Error('Exhausted SDK TTS retries');
}

async function synthesizeBeatViaCli(
  model: string,
  text: string,
  voice: string,
  outPath: string,
  style?: string,
): Promise<Buffer> {
  const cliArgs = [
    'tts',
    text,
    '--model',
    model,
    '--voice',
    voice,
    '--language',
    'id-ID',
    '--out',
    outPath,
  ];
  if (style) {
    cliArgs.push('--style', style);
  }

  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      execFileSync('gemini-api', cliArgs, {
        stdio: ['ignore', 'pipe', 'pipe'],
        encoding: 'utf-8',
      });
      return fs.readFileSync(outPath);
    } catch (err: unknown) {
      const stderr =
        err && typeof err === 'object' && 'stderr' in err
          ? String((err as { stderr?: unknown }).stderr ?? '')
          : '';
      const isDailyLimit = stderr.includes('per day');
      if (isDailyLimit) {
        const nextModel =
          model === 'gemini-3.8-flash-tts'
            ? 'gemini-3.8-flash-lite-tts'
            : model === 'gemini-3.8-flash-lite-tts'
              ? 'gemini-3.1-flash-tts-preview'
              : null;
        if (nextModel) {
          console.warn(`[TTS Quota] ${model} hit daily limit; switching to ${nextModel}...`);
          return synthesizeBeatViaCli(nextModel, text, voice, outPath, style);
        }
      }
      const isRateLimit = !isDailyLimit && (stderr.includes('429') || stderr.includes('rate_limit'));
      if (isRateLimit && attempt < 5) {
        const match = stderr.match(/retry in (\d+)s/i);
        const waitSec = match ? Number(match[1]) + 3 : 22;
        console.log(`[TTS Rate Limit] Waiting ${waitSec}s before retry (${attempt}/5)...`);
        await sleep(waitSec * 1000);
        continue;
      }
      if (stderr) console.error(stderr);
      throw err;
    }
  }
  throw new Error('Exhausted TTS retries');
}

interface TtsCacheEntry {
  hash: string;
  text: string;
  voice: string;
  style: string;
  model: string;
}

function computeBeatCacheHash(params: {
  text: string;
  voice: string;
  style: string;
  model: string;
}): string {
  return createHash('sha256').update(JSON.stringify(params)).digest('hex');
}

const AUDITION_VOICES = ['Orus', 'Charon', 'Alnilam', 'Iapetus'] as const;
const AUDITION_TEXT =
  'Kamis sore. Evaluasi kamar kos. Semalam Bu Rohmah kirim pengumuman di grup. Penghuni kamar paling tenang, bulan depan bebas biaya tambahan. Itu cuma satu kalimat yang aku baca.';
const AUDITION_STYLE =
  'urgent crisp close-mic Indonesian male storyteller, tight punchy cadence, clear consonants, dry studio broadcast delivery, slight narrative tension without shouting';

const RAKA_V7_DEFAULT_PITCH = 1.14;
const AUDITION_DEFAULT_PITCH = RAKA_V7_DEFAULT_PITCH;
const AUDITION_DEFAULT_TEMPO = 1.28;

async function runVoiceAudition(
  client: GoogleGenAI | null,
  model: string,
  options: { pitch: number; tempo: number; force: boolean },
): Promise<void> {
  const auditionDir = path.join(EPISODES_DIR, '_voice_audition');
  const rawDir = path.join(auditionDir, '_raw');
  fs.mkdirSync(rawDir, { recursive: true });
  console.log(
    `[TTS Audition] Model=${model}, pitch=${options.pitch.toFixed(2)}x, tempo=${options.tempo.toFixed(2)}x, voices=${AUDITION_VOICES.join(', ')}`,
  );

  const rawByVoice = new Map<string, Buffer>();

  for (let i = 0; i < AUDITION_VOICES.length; i++) {
    const voice = AUDITION_VOICES[i];
    const filename = `${String(i + 1).padStart(2, '0')}_${voice}_p${Math.round(options.pitch * 100)}.wav`;
    const rawPath = path.join(rawDir, `${voice}.wav`);
    const outPath = path.join(auditionDir, filename);

    let rawWav: Buffer;
    if (fs.existsSync(rawPath) && !options.force) {
      console.log(`[TTS Audition Cache] ${voice} -> ${filename}`);
      rawWav = fs.readFileSync(rawPath);
    } else {
      console.log(`[TTS Audition Gen] ${voice} -> ${filename}...`);
      rawWav = client
        ? await synthesizeBeatWav(client, model, AUDITION_TEXT, voice, AUDITION_STYLE)
        : await synthesizeBeatViaCli(model, AUDITION_TEXT, voice, rawPath, AUDITION_STYLE);
      if (client) {
        fs.writeFileSync(rawPath, rawWav);
      }
    }
    rawByVoice.set(voice, rawWav);

    const pitchedWav = applyTempoFfmpeg(rawWav, options.tempo, options.pitch);
    const trimmedWav = trimAndTightenWavSilence(pitchedWav, 0.02, 0.04, 0.14);
    const finalWav = applyInnerMonologueFilterFfmpeg(trimmedWav);
    fs.writeFileSync(outPath, finalWav);

    const metrics = parseWavAndExtractEnvelope(finalWav, FPS);
    console.log(
      `  -> ${filename}: ${metrics.durationSec}s (${finalWav.length} bytes)`,
    );
  }

  // Generate 3-level pitch ladder on Iapetus & Orus (0 extra API calls) so user can fine-tune exact pitch
  const ladderPitches = [1.14, 1.2, 1.26];
  const ladderVoice = 'Orus';
  const baseRaw = rawByVoice.get(ladderVoice);
  if (baseRaw) {
    for (const p of ladderPitches) {
      const ladderName = `pitch_ladder_${ladderVoice}_p${Math.round(p * 100)}.wav`;
      const ladderPath = path.join(auditionDir, ladderName);
      const pitched = applyTempoFfmpeg(baseRaw, options.tempo, p);
      const trimmed = trimAndTightenWavSilence(pitched, 0.02, 0.04, 0.14);
      const finalWav = applyInnerMonologueFilterFfmpeg(trimmed);
      fs.writeFileSync(ladderPath, finalWav);
      const metrics = parseWavAndExtractEnvelope(finalWav, FPS);
      console.log(`  -> ${ladderName}: ${metrics.durationSec}s (${finalWav.length} bytes)`);
    }
  }

  console.log(`[TTS Audition] Done! Files saved to: ${auditionDir}`);
}

async function main() {
  const args = process.argv.slice(2);
  const isAudition = args.includes('--audition');
  const force = args.includes('--force');
  const modelFlagIdx = args.indexOf('--model');
  const cliModelOverride = modelFlagIdx >= 0 ? args[modelFlagIdx + 1] : undefined;
  const pitchFlagIdx = args.indexOf('--pitch');
  const cliPitchRaw = pitchFlagIdx >= 0 ? args[pitchFlagIdx + 1] : undefined;
  const cliPitch = cliPitchRaw ? Number(cliPitchRaw) : undefined;
  if (pitchFlagIdx >= 0 && (!cliPitch || Number.isNaN(cliPitch) || cliPitch < 0.75 || cliPitch > 1.45)) {
    console.error('Invalid --pitch value. Expected number between 0.75 and 1.45 (e.g. --pitch 1.20).');
    process.exit(1);
  }
  const tempoFlagIdx = args.indexOf('--tempo');
  const cliTempoRaw = tempoFlagIdx >= 0 ? args[tempoFlagIdx + 1] : undefined;
  const cliTempo = cliTempoRaw ? Number(cliTempoRaw) : undefined;
  if (tempoFlagIdx >= 0 && (!cliTempo || Number.isNaN(cliTempo) || cliTempo < 0.75 || cliTempo > 1.45)) {
    console.error('Invalid --tempo value. Expected number between 0.75 and 1.45 (e.g. --tempo 1.28).');
    process.exit(1);
  }

  const valueArgIndices = new Set<number>();
  if (modelFlagIdx >= 0) valueArgIndices.add(modelFlagIdx + 1);
  if (pitchFlagIdx >= 0) valueArgIndices.add(pitchFlagIdx + 1);
  if (tempoFlagIdx >= 0) valueArgIndices.add(tempoFlagIdx + 1);

  const episodeId = args.find((a, idx) => !a.startsWith('--') && !valueArgIndices.has(idx));

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  const model = cliModelOverride || process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts';
  const client = apiKey ? new GoogleGenAI({ apiKey, httpOptions: { apiVersion: 'v1beta' } }) : null;

  if (isAudition) {
    await runVoiceAudition(client, model, {
      pitch: cliPitch ?? AUDITION_DEFAULT_PITCH,
      tempo: cliTempo ?? AUDITION_DEFAULT_TEMPO,
      force,
    });
    return;
  }

  if (!episodeId) {
    console.error(
      'Usage: npm run tts -- <episodeId> [--force] [--model <tts-model>] [--pitch <0.75..1.45>] | --audition [--pitch <0.75..1.45>] [--tempo <0.75..1.45>]',
    );
    process.exit(1);
  }

  const envPitch = process.env.GEMINI_TTS_PITCH ? Number(process.env.GEMINI_TTS_PITCH) : undefined;
  const epMatch = episodeId.match(/^ep-(\d+)/i);
  const epNum = epMatch ? Number(epMatch[1]) : 0;

  const epDir = episodeDir(episodeId);
  const scriptPath = path.join(epDir, 'script.beats.json');
  if (!fs.existsSync(scriptPath)) {
    console.error(`Missing ${scriptPath}`);
    process.exit(1);
  }

  const scriptData = ScriptBeatsFileSchema.parse(
    JSON.parse(fs.readFileSync(scriptPath, 'utf-8')),
  );
  const isStory60s = scriptData.clipType === 'story_60s';
  const isV7Ep = scriptData.clipType === 'episode' && epNum >= 20;
  const heroPitch =
    cliPitch ??
    (envPitch && !Number.isNaN(envPitch) ? envPitch : isV7Ep ? RAKA_V7_DEFAULT_PITCH : 1.0);

  // ABT + Hook Gatekeeper (Wajib lolos 3 cek biner sebelum TTS / JSON Storyboard)
  const endingTexts = scriptData.beats.slice(-2).map((b) => b.text);
  const abtEval = evaluateAbtGate({
    episodeId: scriptData.episodeId,
    clipType: scriptData.clipType,
    abtGate: scriptData.abtGate,
    endingTexts,
  });
  for (const w of abtEval.warnings) {
    console.warn(`[TTS WARN] ${w}`);
  }
  if (abtEval.errors.length > 0) {
    for (const err of abtEval.errors) {
      console.error(`[TTS Error] ${err}`);
    }
    console.error('[TTS Error] Revisi script.beats.json / script.md sampai semua cek ABT Gatekeeper TRUE.');
    process.exit(1);
  }

  if (
    scriptData.deliveryMode === 'inner_monologue_4th_wall' ||
    scriptData.deliveryMode === 'pure_diegetic'
  ) {
    const narratorBeat = scriptData.beats.find(
      (b) => b.speaker === 'narator' || b.speaker === 'narrator',
    );
    if (narratorBeat) {
      console.error(
        `[TTS Error] deliveryMode="${scriptData.deliveryMode}" forbids third-person speaker "${narratorBeat.speaker}" on beat "${narratorBeat.id}".`,
      );
      process.exit(1);
    }
  }
  if (scriptData.deliveryMode === 'pure_diegetic') {
    const forbiddenBeat = scriptData.beats.find(
      (b) => b.deliveryType === 'raka_inner' || b.deliveryType === 'raka_fourth_wall',
    );
    if (forbiddenBeat) {
      console.error(
        `[TTS Error] deliveryMode="pure_diegetic" forbids "${forbiddenBeat.deliveryType}" on beat "${forbiddenBeat.id}". Use only "raka_spoken", "counterpart_spoken", or "silent_action".`,
      );
      process.exit(1);
    }
  }

  const audioDir = episodeAudioDir(episodeId);
  const pubAudioDir = publicEpisodeAudioDir(episodeId);
  fs.mkdirSync(audioDir, { recursive: true });
  fs.mkdirSync(pubAudioDir, { recursive: true });

  const cachePath = path.join(audioDir, '.tts_cache.json');
  let ttsCache: Record<string, TtsCacheEntry> = {};
  if (fs.existsSync(cachePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(cachePath, 'utf-8')) as Record<
        string,
        TtsCacheEntry
      >;
      if (parsed && typeof parsed === 'object') {
        ttsCache = parsed;
      }
    } catch {
      ttsCache = {};
    }
  }

  const manifestBeats: AudioManifestBeat[] = [];
  let cursorSec = 0;

  for (const beat of scriptData.beats) {
    const resolvedDeliveryType =
      beat.deliveryType ??
      (!beat.speaker || !beat.text.trim()
        ? 'silent_action'
        : beat.speaker === 'hero'
          ? 'raka_spoken'
          : 'counterpart_spoken');

    if (!beat.speaker || !beat.text.trim()) {
      const dur = beat.silenceDurationSec ?? 0.8;
      const frames = Math.max(1, Math.ceil(dur * FPS));
      manifestBeats.push({
        id: beat.id,
        speaker: null,
        deliveryType: resolvedDeliveryType,
        ...(beat.tags ? { tags: beat.tags } : {}),
        lipSync: false,
        audioEffect: 'none',
        audioFile: null,
        startSec: Number(cursorSec.toFixed(3)),
        durationSec: Number(dur.toFixed(3)),
        postPauseSec: beat.postPauseSec,
        text: '',
        subtitle: beat.subtitle,
        lipSyncEnvelope: new Array(frames).fill(0),
      });
      cursorSec += dur + beat.postPauseSec;
      continue;
    }

    const isInnerMonologue = resolvedDeliveryType === 'raka_inner';
    const lipSync = !isInnerMonologue;
    const audioEffect = isInnerMonologue ? 'inner_monologue' : 'none';

    const fallbackVoice = beat.speaker === 'hero' && isV7Ep ? 'Orus' : 'Puck';
    const voice = beat.voice || scriptData.defaultVoices[beat.speaker] || fallbackVoice;
    const beatStyle = beat.style ?? '';
    const beatPitch = beat.speaker === 'hero' ? heroPitch : 1.0;
    const wavFilename = `${beat.id}.wav`;
    const wavPath = path.join(audioDir, wavFilename);
    const publicWavPath = path.join(pubAudioDir, wavFilename);
    const cacheHash = computeBeatCacheHash({
      text: beat.text,
      voice,
      style: beatStyle,
      model,
    });
    const cacheHit = Boolean(
      fs.existsSync(wavPath) && !force && ttsCache[beat.id]?.hash === cacheHash,
    );

    let rawWavBuffer: Buffer;
    if (cacheHit) {
      console.log(
        `[TTS Cache] ${wavFilename} (type=${resolvedDeliveryType}, tempo=${beat.tempo ?? 1.0}x, pitch=${beatPitch.toFixed(2)}x)`,
      );
      rawWavBuffer = fs.readFileSync(wavPath);
    } else {
      console.log(
        `[TTS Gen] ${beat.id} (${beat.speaker}/${voice}, type=${resolvedDeliveryType}, tempo=${beat.tempo ?? 1.0}x, pitch=${beatPitch.toFixed(2)}x)`,
      );
      if (client) {
        rawWavBuffer = await synthesizeBeatWav(client, model, beat.text, voice, beat.style);
        fs.writeFileSync(wavPath, rawWavBuffer);
      } else {
        rawWavBuffer = await synthesizeBeatViaCli(model, beat.text, voice, wavPath, beat.style);
      }
      ttsCache[beat.id] = {
        hash: cacheHash,
        text: beat.text,
        voice,
        style: beatStyle,
        model,
      };
      fs.writeFileSync(cachePath, JSON.stringify(ttsCache, null, 2));
    }

    const tempoAdjustedWav = applyTempoFfmpeg(rawWavBuffer, beat.tempo, beatPitch);
    const trimmedWav = trimAndTightenWavSilence(
      tempoAdjustedWav,
      beatPitch > 1.05 ? 0.02 : 0.03,
      beatPitch > 1.05 ? 0.04 : 0.06,
      beatPitch > 1.05 ? 0.14 : 0.24,
    );
    const finalWav = isInnerMonologue
      ? applyInnerMonologueFilterFfmpeg(trimmedWav)
      : trimmedWav;
    fs.writeFileSync(publicWavPath, finalWav);
    const metrics = parseWavAndExtractEnvelope(finalWav, FPS);
    const finalEnvelope = lipSync
      ? metrics.lipSyncEnvelope
      : new Array(metrics.lipSyncEnvelope.length).fill(0);

    console.log(
      `  -> ${beat.id}: ${metrics.durationSec}s (+${beat.postPauseSec}s pause, lipSync=${lipSync}, fx=${audioEffect})`,
    );

    manifestBeats.push({
      id: beat.id,
      speaker: beat.speaker,
      deliveryType: resolvedDeliveryType,
      ...(beat.tags ? { tags: beat.tags } : {}),
      lipSync,
      audioEffect,
      audioFile: `episodes/${episodeId}/audio/${wavFilename}`,
      startSec: Number(cursorSec.toFixed(3)),
      durationSec: metrics.durationSec,
      postPauseSec: beat.postPauseSec,
      text: beat.text,
      subtitle: beat.subtitle ?? beat.text,
      lipSyncEnvelope: finalEnvelope,
    });

    cursorSec += metrics.durationSec + beat.postPauseSec;
  }

  const manifest = AudioManifestSchema.parse({
    episodeId,
    deliveryMode: scriptData.deliveryMode,
    ...(scriptData.abtGate ? { abtGate: scriptData.abtGate } : {}),
    fps: FPS,
    totalDurationSec: Number(cursorSec.toFixed(3)),
    beats: manifestBeats,
  });

  const manifestPath = path.join(audioDir, 'audio_manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  // Zero-Float Context Isolation: compact summary (<1KB) for LLM consumption
  const targetMin = isStory60s ? 52 : isV7Ep ? 45 : 18;
  const targetMax = isStory60s ? 62 : isV7Ep ? 60 : 28;
  const withinSweetSpot =
    manifest.totalDurationSec >= targetMin && manifest.totalDurationSec <= targetMax;
  const summary = {
    episodeId,
    deliveryMode: manifest.deliveryMode,
    clipType: scriptData.clipType,
    totalDurationSec: manifest.totalDurationSec,
    withinSweetSpot,
    beats: manifest.beats.map((b) => ({
      id: b.id,
      speaker: b.speaker,
      deliveryType: b.deliveryType,
      lipSync: b.lipSync,
      audioEffect: b.audioEffect,
      startSec: b.startSec,
      durationSec: b.durationSec,
      postPauseSec: b.postPauseSec,
      subtitle: b.subtitle ?? '',
    })),
  };
  const summaryPath = path.join(audioDir, 'audio_summary.json');
  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));

  console.log(
    `[TTS] Done! Total=${manifest.totalDurationSec}s (${withinSweetSpot ? `IN ${targetMin}-${targetMax}s SWEET SPOT` : `OUTSIDE ${targetMin}-${targetMax}s TARGET`}). Summary -> ${summaryPath}`,
  );
}

main().catch((err) => {
  console.error('[TTS Error]', err);
  process.exit(1);
});
