import * as fs from 'node:fs';
import * as path from 'node:path';

export const ROOT = path.resolve(process.cwd());
export const EPISODES_DIR = path.join(ROOT, 'episodes');
export const ASSETS_AUDIO_DIR = path.join(ROOT, 'assets', 'audio');
export const PUBLIC_DIR = path.join(ROOT, 'public');
export const PUBLIC_AUDIO_DIR = path.join(PUBLIC_DIR, 'assets', 'audio');
export const HASIL_DIR = path.join(ROOT, 'hasil');
export const LEGACY_HASIL_DIR = path.resolve(ROOT, '..', 'Roger', 'hasil');

export function episodeDir(episodeId: string): string {
  return path.join(EPISODES_DIR, episodeId);
}

export function episodeAudioDir(episodeId: string): string {
  return path.join(episodeDir(episodeId), 'audio');
}

export function publicEpisodeAudioDir(episodeId: string): string {
  return path.join(PUBLIC_DIR, 'episodes', episodeId, 'audio');
}

export function syncDirectory(src: string, dest: string): void {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src)) {
    const s = path.join(src, entry);
    const d = path.join(dest, entry);
    if (fs.statSync(s).isFile()) {
      fs.copyFileSync(s, d);
    }
  }
}

export function ensurePublicAssets(episodeId: string): void {
  syncDirectory(ASSETS_AUDIO_DIR, PUBLIC_AUDIO_DIR);
  const pubEpAudio = publicEpisodeAudioDir(episodeId);
  if (!fs.existsSync(pubEpAudio) || fs.readdirSync(pubEpAudio).length === 0) {
    syncDirectory(episodeAudioDir(episodeId), pubEpAudio);
  }
}
