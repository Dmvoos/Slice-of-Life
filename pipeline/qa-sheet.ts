import * as fs from 'node:fs';
import * as path from 'node:path';
import { execFileSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { TimelineSchema } from '../engine/schema/timeline.schema';
import { PUBLIC_DIR, ROOT, ensurePublicAssets, episodeDir } from './paths';
import { validateTimelineObject } from './validate';

interface TileTarget {
  frame: number;
  label: string;
  beatId: string;
  reasons: string[];
}

function countMicroChunks(text?: string, maxWords = 6): number {
  if (!text) return 0;
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 0;
  return words.length <= maxWords ? 1 : Math.ceil(words.length / maxWords);
}

function isScreenCamera(camera: string): boolean {
  return /(monitor|screen|phone_insert|phone_pov)/i.test(camera);
}

function isObjectOrEvidenceCamera(camera: string): boolean {
  return /(desk_|evidence_|macro|bed_|wall_door_silence|prop_|receipt|counter_top)/i.test(camera);
}

function isMultiChunkProofCamera(camera: string): boolean {
  return /(monitor|screen|phone_insert|phone_pov|desk_|evidence_|macro|prop_|receipt)/i.test(camera);
}

function surfacePropsSignature(beat: Timeline['beats'][number]): string {
  const props = beat.stageState?.surfaceProps ?? [];
  return props
    .map((p) => `${p.slot}:${p.prop}:${p.anim ?? 'none'}`)
    .sort()
    .join('|');
}

function actorEntranceOrShiftSignature(beat: Timeline['beats'][number]): Map<string, string> {
  const out = new Map<string, string>();
  for (const [id, st] of Object.entries(beat.actorStates ?? {})) {
    out.set(id, `${st.visible ? '1' : '0'}:${st.slotOverride ?? ''}:${st.posture ?? ''}`);
  }
  return out;
}

function activeHandProps(beat: Timeline['beats'][number]): Set<string> {
  const out = new Set<string>();
  for (const [id, st] of Object.entries(beat.actorStates ?? {})) {
    if (!st.visible) continue;
    if (st.prop && st.prop !== 'none') out.add(`${id}:R:${st.prop}`);
    if (st.leftProp && st.leftProp !== 'none') out.add(`${id}:L:${st.leftProp}`);
  }
  return out;
}

function activeFaceFx(beat: Timeline['beats'][number]): Set<string> {
  const out = new Set<string>();
  for (const [id, st] of Object.entries(beat.actorStates ?? {})) {
    if (!st.visible) continue;
    if (st.face?.fx && st.face.fx !== 'none') out.add(`${id}:${st.face.fx}`);
  }
  return out;
}

type Timeline = ReturnType<typeof TimelineSchema.parse>;

export async function renderQaSheet(
  episodeId: string,
  options: { includeAll?: boolean } = {},
): Promise<string> {
  const epDir = episodeDir(episodeId);
  const timelinePath = path.join(epDir, 'timeline.json');
  if (!fs.existsSync(timelinePath)) {
    throw new Error(`Missing ${timelinePath}`);
  }

  ensurePublicAssets(episodeId);

  const timeline = TimelineSchema.parse(JSON.parse(fs.readFileSync(timelinePath, 'utf-8')));
  const report = validateTimelineObject(timeline);
  if (!report.ok) {
    throw new Error(`Validation failed:\n${report.errors.join('\n')}`);
  }

  const fps = timeline.fps ?? 30;
  const targets: TileTarget[] = [];
  const seenFrames = new Set<number>();
  const skippedBeatIds: string[] = [];

  const pushTarget = (frame: number, label: string, beatId: string, reasons: string[]) => {
    const safeFrame = Math.max(1, frame);
    if (seenFrames.has(safeFrame)) return;
    seenFrames.add(safeFrame);
    targets.push({ frame: safeFrame, label, beatId, reasons });
  };

  let prevPropsSig = '';
  let prevActorMap = new Map<string, string>();
  let prevNightMode: boolean | undefined;
  let prevFlicker: boolean | undefined;
  let prevScanner: boolean | undefined;
  const seenHandProps = new Set<string>();
  const seenFaceFx = new Set<string>();
  let prevHookBanner = '';

  timeline.beats.forEach((beat, idx) => {
    const isFirst = idx === 0;
    const isLast = idx === timeline.beats.length - 1;
    const reasons: string[] = [];

    const propsSig = surfacePropsSignature(beat);
    const actorMap = actorEntranceOrShiftSignature(beat);
    const nightMode = beat.stageState?.nightMode;
    const flicker = beat.stageState?.electricFlicker;
    const scanner = beat.stageState?.scannerActive;
    const handProps = activeHandProps(beat);
    const faceFx = activeFaceFx(beat);
    const hookBanner = beat.hookBanner ?? '';

    if (isFirst) reasons.push('HOOK');
    if (hookBanner && hookBanner !== prevHookBanner && !isFirst) reasons.push('BANNER');
    if (beat.cameraOverride) reasons.push('OVERRIDE');
    if (beat.uiOverlay?.type && beat.uiOverlay.type !== 'none') reasons.push('HUD');
    if (isScreenCamera(beat.camera)) reasons.push('SCREEN');
    if (isObjectOrEvidenceCamera(beat.camera)) reasons.push('OBJ');

    if (idx > 0) {
      if (propsSig !== prevPropsSig) reasons.push('PROP-CHG');
      if (nightMode !== prevNightMode || flicker !== prevFlicker || scanner !== prevScanner) {
        reasons.push('STAGE');
      }
      // Flag actor entrance (visible 0 -> 1) or slot/posture shift
      let actorChanged = false;
      for (const [id, sig] of actorMap.entries()) {
        const prevSig = prevActorMap.get(id);
        if (prevSig && prevSig !== sig) {
          const [prevVis, prevSlot, prevPost] = prevSig.split(':');
          const [curVis, curSlot, curPost] = sig.split(':');
          if ((prevVis === '0' && curVis === '1') || prevSlot !== curSlot || prevPost !== curPost) {
            actorChanged = true;
            break;
          }
        }
      }
      if (actorChanged) reasons.push('ACTOR');
    }

    let hasNewHandProp = false;
    for (const p of handProps) {
      if (!seenHandProps.has(p)) {
        seenHandProps.add(p);
        hasNewHandProp = true;
      }
    }
    if (hasNewHandProp) reasons.push('PROP');

    let hasNewFx = false;
    for (const f of faceFx) {
      if (!seenFaceFx.has(f)) {
        seenFaceFx.add(f);
        hasNewFx = true;
      }
    }
    if (hasNewFx) reasons.push('FX');

    if (isLast) reasons.push('END');

    prevPropsSig = propsSig;
    prevActorMap = actorMap;
    prevNightMode = nightMode;
    prevFlicker = flicker;
    prevScanner = scanner;
    prevHookBanner = hookBanner;

    const isCrucial = options.includeAll || reasons.length > 0;
    if (!isCrucial) {
      skippedBeatIds.push(beat.id);
      return;
    }

    const tagStr = reasons.length > 0 ? `[${reasons.slice(0, 2).join('+')}]` : '[ALL]';
    const numChunks = countMicroChunks(beat.subtitle, 6);
    const shouldSplitChunks =
      numChunks > 1 && (isMultiChunkProofCamera(beat.camera) || Boolean(beat.cameraOverride));

    if (isFirst) {
      pushTarget(1, `${beat.id} f1 ${beat.camera} ${tagStr}`, beat.id, reasons);
      if (shouldSplitChunks) {
        const chunkLastMid = Math.round(
          (beat.startSec + beat.durationSec - (beat.durationSec / numChunks) * 0.5) * fps,
        );
        pushTarget(
          chunkLastMid,
          `${beat.id} c${numChunks}/${numChunks} f${chunkLastMid} ${beat.camera} ${tagStr}`,
          beat.id,
          reasons,
        );
      }
      return;
    }

    if (isLast) {
      const holdFrame = Math.round(
        (beat.startSec + (beat.subtitle ? beat.durationSec * 0.5 : beat.durationSec + beat.postPauseSec * 0.5)) * fps,
      );
      pushTarget(holdFrame, `${beat.id} f${holdFrame} ${beat.camera} ${tagStr}`, beat.id, reasons);
      return;
    }

    // Multi-chunk proof shot (e.g. "Cup mie aku singkirin. Speaker aku matiin."):
    // capture first chunk AND last chunk so neither visual proof nor subtitle chunk is missed.
    if (shouldSplitChunks) {
      const firstChunkMid = Math.round((beat.startSec + (beat.durationSec / numChunks) * 0.5) * fps);
      const lastChunkMid = Math.round(
        (beat.startSec + beat.durationSec - (beat.durationSec / numChunks) * 0.5) * fps,
      );
      pushTarget(
        firstChunkMid,
        `${beat.id} c1/${numChunks} f${firstChunkMid} ${beat.camera} ${tagStr}`,
        beat.id,
        reasons,
      );
      pushTarget(
        lastChunkMid,
        `${beat.id} c${numChunks}/${numChunks} f${lastChunkMid} ${beat.camera} ${tagStr}`,
        beat.id,
        reasons,
      );
      return;
    }

    const midFrame = Math.round((beat.startSec + beat.durationSec * 0.5) * fps);
    pushTarget(midFrame, `${beat.id} f${midFrame} ${beat.camera} ${tagStr}`, beat.id, reasons);
  });

  const tilesDir = path.join(epDir, 'qa_tiles');
  fs.rmSync(tilesDir, { recursive: true, force: true });
  fs.mkdirSync(tilesDir, { recursive: true });

  const modeLabel = options.includeAll ? 'ALL beats' : 'CRUCIAL shots';
  console.log(
    `[QA Sheet] Mode: ${modeLabel} -> ${targets.length} tiles (skipped ${skippedBeatIds.length} routine beats${skippedBeatIds.length ? `: ${skippedBeatIds.join(', ')}` : ''}).`,
  );
  console.log(`[QA Sheet] Bundling Remotion & opening single browser for ${targets.length} tiles...`);
  const serveUrl = await bundle({
    entryPoint: path.join(ROOT, 'engine', 'index.ts'),
    publicDir: PUBLIC_DIR,
  });

  const browser = await openBrowser('chrome', {
    chromiumOptions: { gl: 'angle' },
  });

  const outSheet = path.join(epDir, 'qa_contact_sheet.png');
  try {
    const composition = await selectComposition({
      serveUrl,
      id: 'SliceOfLifeEpisode',
      inputProps: { timeline },
      puppeteerInstance: browser,
    });

    for (let i = 0; i < targets.length; i++) {
      const t = targets[i];
      const clampedFrame = Math.min(composition.durationInFrames - 1, Math.max(0, t.frame));
      const rawPath = path.join(tilesDir, `raw_${String(i).padStart(3, '0')}.png`);
      const labeledPath = path.join(tilesDir, `tile_${String(i).padStart(3, '0')}.png`);

      await renderStill({
        composition,
        serveUrl,
        output: rawPath,
        frame: clampedFrame,
        inputProps: { timeline },
        puppeteerInstance: browser,
        scale: 0.35,
        chromiumOptions: { gl: 'angle' },
        overwrite: true,
      });

      const safeLabel = t.label.replace(/[:|'"\\\[\]]/g, ' ').replace(/\s+/g, ' ').trim();
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-i',
          rawPath,
          '-vf',
          `drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='${safeLabel}':x=8:y=8:fontsize=13:fontcolor=white:box=1:boxcolor=black@0.75:boxborderw=4`,
          labeledPath,
        ],
        { stdio: 'ignore' },
      );
    }

    const cols = 4;
    const tileW = 378;
    const tileH = 672;
    const pad = 8;

    const inputArgs: string[] = [];
    const layoutParts: string[] = [];
    for (let i = 0; i < targets.length; i++) {
      inputArgs.push('-i', path.join(tilesDir, `tile_${String(i).padStart(3, '0')}.png`));
      const col = i % cols;
      const row = Math.floor(i / cols);
      layoutParts.push(`${col * (tileW + pad)}_${row * (tileH + pad)}`);
    }

    const filterComplex = `${targets.map((_, i) => `[${i}:v]`).join('')}xstack=inputs=${targets.length}:layout=${layoutParts.join('|')}:fill=0x141820[out]`;

    execFileSync(
      'ffmpeg',
      [
        '-y',
        ...inputArgs,
        '-filter_complex',
        filterComplex,
        '-map',
        '[out]',
        '-frames:v',
        '1',
        outSheet,
      ],
      { stdio: 'ignore' },
    );

    const rows = Math.ceil(targets.length / cols);
    console.log(`[QA Sheet] Saved ${outSheet} (${targets.length} tiles, ${cols}x${rows} grid).`);
    return outSheet;
  } finally {
    await browser.close({ silent: true });
    fs.rmSync(tilesDir, { recursive: true, force: true });
  }
}

if (process.argv[1]?.includes('qa-sheet')) {
  const args = process.argv.slice(2);
  const episodeId = args.find((a) => !a.startsWith('--'));
  const includeAll = args.includes('--all');
  if (!episodeId) {
    console.error('Usage: npm run ep:qa -- <episodeId> [--all]');
    process.exit(1);
  }
  renderQaSheet(episodeId, { includeAll }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
