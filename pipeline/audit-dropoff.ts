import * as fs from 'node:fs';
import * as path from 'node:path';
import { TimelineSchema, type TimelineBeat } from '../engine/schema/timeline.schema';
import { episodeDir } from './paths';

/**
 * POST-BROADCAST RETENTION -> STORYBOARD DROP-OFF CORRELATOR
 * Usage:
 *   npm run ep:audit -- <episodeId> <dropOffSec> [<dropOffSec2> ...]
 *   npm run ep:audit -- <episodeId> --csv <retention.csv>
 */

function findShotAtTime(beats: TimelineBeat[], sec: number): TimelineBeat | undefined {
  for (let i = beats.length - 1; i >= 0; i--) {
    const b = beats[i];
    const end = b.startSec + b.durationSec + b.postPauseSec;
    if (sec >= b.startSec && sec <= end + 0.05) {
      return b;
    }
  }
  return beats[beats.length - 1];
}

function toLogicalBeatId(shotId: string): string {
  return shotId.replace(/(?:_hold|_relief|_payoff|[a-z])$/i, '');
}

function parseTopDropsFromCsv(csvPath: string): { sec: number; dropPct: number }[] {
  const lines = fs
    .readFileSync(csvPath, 'utf-8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const points: { sec: number; retention: number }[] = [];
  for (const line of lines) {
    const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    if (cols.length < 2) continue;
    const rawTime = cols[0];
    const rawRet = Number(cols[1].replace('%', ''));
    if (Number.isNaN(rawRet)) continue;

    let sec = Number(rawTime);
    if (Number.isNaN(sec) && /^\d+:\d+(\.\d+)?$/.test(rawTime)) {
      const [m, s] = rawTime.split(':').map(Number);
      sec = m * 60 + s;
    }
    if (!Number.isNaN(sec)) {
      points.push({ sec, retention: rawRet });
    }
  }

  const drops: { sec: number; dropPct: number }[] = [];
  for (let i = 1; i < points.length; i++) {
    const delta = points[i - 1].retention - points[i].retention;
    if (delta > 0) {
      drops.push({ sec: points[i].sec, dropPct: Number(delta.toFixed(2)) });
    }
  }
  return drops.sort((a, b) => b.dropPct - a.dropPct).slice(0, 3);
}

function main() {
  const args = process.argv.slice(2);
  const csvIdx = args.indexOf('--csv');
  const csvPath = csvIdx >= 0 ? args[csvIdx + 1] : undefined;
  const positional = args.filter((a, i) => !a.startsWith('--') && (csvIdx < 0 || i !== csvIdx + 1));

  const episodeId = positional[0];
  if (!episodeId) {
    console.error('Usage: npm run ep:audit -- <episodeId> <dropOffSec> | --csv <retention.csv>');
    process.exit(1);
  }

  const tlPath = path.join(episodeDir(episodeId), 'timeline.json');
  if (!fs.existsSync(tlPath)) {
    console.error(`Missing ${tlPath}. Run "npm run ep:compile -- ${episodeId}" first.`);
    process.exit(1);
  }

  const timeline = TimelineSchema.parse(JSON.parse(fs.readFileSync(tlPath, 'utf-8')));
  const targets: { sec: number; note: string }[] = [];

  if (csvPath) {
    if (!fs.existsSync(csvPath)) {
      console.error(`Missing CSV file: ${csvPath}`);
      process.exit(1);
    }
    for (const d of parseTopDropsFromCsv(csvPath)) {
      targets.push({ sec: d.sec, note: `-${d.dropPct}% drop` });
    }
  } else {
    for (const raw of positional.slice(1)) {
      const sec = Number(raw);
      if (!Number.isNaN(sec)) {
        targets.push({ sec, note: 'manual timestamp' });
      }
    }
  }

  if (targets.length === 0) {
    console.error('Provide at least one <dropOffSec> or --csv <path>.');
    process.exit(1);
  }

  console.log(`\n[Retention Audit] Episode: ${episodeId} (${timeline.beats.length} shots)\n`);
  for (const t of targets) {
    const shot = findShotAtTime(timeline.beats, t.sec);
    if (!shot) continue;
    const sbBeatId = toLogicalBeatId(shot.id);
    const endSec = Number((shot.startSec + shot.durationSec + shot.postPauseSec).toFixed(2));
    console.log(`- Drop-off @ ${t.sec}s (${t.note})`);
    console.log(`  Timeline Shot : ${shot.id} (${shot.startSec}s .. ${endSec}s, dur=${shot.durationSec}s, pause=${shot.postPauseSec}s)`);
    console.log(`  Storyboard ID : ${sbBeatId} | Delivery: ${shot.deliveryType ?? 'n/a'} | Tags: ${(shot.tags ?? []).join(', ') || 'none'}`);
    console.log(`  Camera/Light  : ${shot.camera} / ${shot.lighting} (transition=${shot.transition ?? 'cut'})`);
    console.log(`  Subtitle      : "${shot.subtitle ?? ''}"`);
    console.log(`  LEARNINGS.md  : | ${episodeId} | ${t.sec}s | ${shot.id} (${sbBeatId}) | <Diagnosa Masalah> | <Aturan Perbaikan Baru> |\n`);
  }
}

main();
