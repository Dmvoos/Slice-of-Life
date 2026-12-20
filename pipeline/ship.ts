import * as fs from 'node:fs';
import * as path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { TimelineSchema } from '../engine/schema/timeline.schema';
import { HASIL_DIR, LEGACY_HASIL_DIR, ROOT, ensurePublicAssets, episodeDir } from './paths';
import { printQaReport, validateEpisodeFile } from './validate';

/**
 * ONE-SHOT GPU SHIP (RTX 3060 Render -> Volumedetect -> Frame Spotcheck -> Copy Output -> Cleanup)
 * Usage:
 *   npm run ep:ship -- <episodeId>
 *   npm run ep:ship -- <episodeId> --preview
 *   npm run ep:ship -- <episodeId> --still 90
 */

function checkAudioLoudness(videoPath: string): { meanDb: number; maxDb: number } {
  const res = spawnSync(
    'ffmpeg',
    ['-i', videoPath, '-af', 'volumedetect', '-f', 'null', '-'],
    { encoding: 'utf-8' },
  );
  if (res.error) {
    throw new Error(`[Audio QA] Failed to execute ffmpeg volumedetect: ${res.error.message}`);
  }
  const stderr = res.stderr ?? '';
  if (res.status !== 0) {
    throw new Error(
      `[Audio QA] ffmpeg volumedetect failed (exit=${res.status}): ${stderr.trim() || 'no stderr output'}`,
    );
  }
  const meanMatch = stderr.match(/mean_volume:\s*([-\d.]+)\s*dB/);
  const maxMatch = stderr.match(/max_volume:\s*([-\d.]+)\s*dB/);
  if (!meanMatch || !maxMatch) {
    throw new Error(
      `[Audio QA] Could not parse mean_volume/max_volume from ffmpeg volumedetect output for ${videoPath}.`,
    );
  }
  const meanDb = Number(meanMatch[1]);
  const maxDb = Number(maxMatch[1]);
  return { meanDb, maxDb };
}

function main() {
  const args = process.argv.slice(2);
  const stillFlagIdx = args.indexOf('--still');
  const isPreview = args.includes('--preview');
  const skipValidate = args.includes('--skip-validate');
  const usage = 'Usage: npm run ep:ship -- <episodeId> [--preview] [--still <frame>]';

  let stillFrame: number | null = null;
  if (stillFlagIdx >= 0) {
    const rawStill = args[stillFlagIdx + 1];
    if (!rawStill || rawStill.startsWith('--') || !/^\d+$/.test(rawStill)) {
      console.error(`[Ship] Invalid or missing frame number for --still.\n${usage}`);
      process.exit(1);
    }
    stillFrame = Number(rawStill);
  }

  const episodeId = args.find(
    (a, idx) => !a.startsWith('--') && (stillFlagIdx < 0 || idx !== stillFlagIdx + 1),
  );

  if (!episodeId) {
    console.error(usage);
    process.exit(1);
  }

  const epDir = episodeDir(episodeId);
  const timelinePath = path.join(epDir, 'timeline.json');
  if (!fs.existsSync(timelinePath)) {
    console.error(`[Ship] Missing ${timelinePath}. Run "npm run ep:prep -- ${episodeId}" first.`);
    process.exit(1);
  }

  ensurePublicAssets(episodeId);

  const timeline = TimelineSchema.parse(JSON.parse(fs.readFileSync(timelinePath, 'utf-8')));
  const report = validateEpisodeFile(episodeId);
  if (!skipValidate) {
    printQaReport(episodeId, report);
    if (!report.ok) {
      process.exit(1);
    }
    console.log(`[QA Linter] PASS (${report.totalDurationSec}s). Starting RTX 3060 GPU render...`);
  }

  const propsPath = path.join(epDir, '.render-props.json');
  fs.writeFileSync(propsPath, JSON.stringify({ timeline }));
  const remotionCli = path.join(ROOT, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');

  try {
    if (stillFrame !== null) {
      const outStill = path.join(epDir, `check_frame_${stillFrame}.png`);
      execFileSync(
        process.execPath,
        [
          remotionCli,
          'still',
          'engine/index.ts',
          'SliceOfLifeEpisode',
          outStill,
          '--frame',
          String(stillFrame),
          '--props',
          propsPath,
          '--gl=angle',
          '--overwrite',
        ],
        { cwd: ROOT, stdio: 'inherit' },
      );
      console.log(`[Ship] Still saved: ${outStill}`);
      return;
    }

    const outVideo = path.join(epDir, isPreview ? 'preview_video.mp4' : 'final_video.mp4');
    const renderQualityFlags = isPreview
      ? ['--video-bitrate=12M', '--image-format=jpeg', '--jpeg-quality=85']
      : ['--video-bitrate=22M', '--image-format=png'];

    execFileSync(
      process.execPath,
      [
        remotionCli,
        'render',
        'engine/index.ts',
        'SliceOfLifeEpisode',
        outVideo,
        '--props',
        propsPath,
        '--gl=angle',
        '--hardware-acceleration=required',
        '--color-space=bt709',
        '--concurrency=4',
        '--codec=h264',
        ...renderQualityFlags,
        '--overwrite',
      ],
      { cwd: ROOT, stdio: 'inherit' },
    );

    // 1. Automated Audio Loudness Audit
    const { meanDb, maxDb } = checkAudioLoudness(outVideo);
    console.log(`[Audio QA] mean_volume=${meanDb} dB, max_volume=${maxDb} dB`);
    if (maxDb >= -1.0) {
      console.warn(`[Audio WARN] Audio near/at clipping (max_volume=${maxDb} dB >= -1.0 dB)!`);
    }
    if (meanDb < -18.0) {
      console.warn(`[Audio WARN] Audio too quiet (mean_volume=${meanDb} dB < -18.0 dB; target -14..-16 dB).`);
    }

    // 2. Extract 2 MP4 spotcheck frames (1s & near end)
    const endSpotSec = Math.max(1, Number((report.totalDurationSec - 1.2).toFixed(2)));
    const spotStart = path.join(epDir, 'ship_check_start.png');
    const spotEnd = path.join(epDir, 'ship_check_end.png');
    execFileSync('ffmpeg', ['-y', '-ss', '0.5', '-i', outVideo, '-frames:v', '1', spotStart], {
      stdio: 'ignore',
    });
    execFileSync(
      'ffmpeg',
      ['-y', '-ss', String(endSpotSec), '-i', outVideo, '-frames:v', '1', spotEnd],
      { stdio: 'ignore' },
    );
    console.log(`[Visual QA] Spotcheck frames saved: ${spotStart}, ${spotEnd}`);

    // 3. Cleanup old temporary check_frame_*.png files
    for (const file of fs.readdirSync(epDir)) {
      if (/^check_frame_\d+\.png$/.test(file)) {
        fs.unlinkSync(path.join(epDir, file));
      }
    }

    // 4. Copy to d:\Slice of Life\hasil\ (and sync to d:\Roger\hasil\ if present) — skip in --preview mode
    if (isPreview) {
      console.log(`[Ship] Preview render complete (hasil/ untouched): ${outVideo}`);
    } else {
      const now = new Date();
      const dateStamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const filename = `${dateStamp}_style03_${episodeId}.mp4`;

      fs.mkdirSync(HASIL_DIR, { recursive: true });
      const primaryHasil = path.join(HASIL_DIR, filename);
      fs.copyFileSync(outVideo, primaryHasil);
      console.log(`[Ship] Saved primary output: ${primaryHasil}`);

      if (fs.existsSync(path.dirname(LEGACY_HASIL_DIR))) {
        fs.mkdirSync(LEGACY_HASIL_DIR, { recursive: true });
        const legacyHasil = path.join(LEGACY_HASIL_DIR, filename);
        fs.copyFileSync(outVideo, legacyHasil);
        console.log(`[Ship] Synced centralized output: ${legacyHasil}`);
      }
    }
  } finally {
    if (fs.existsSync(propsPath)) {
      fs.unlinkSync(propsPath);
    }
  }
}

main();
