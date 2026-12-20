import type { AbtGate } from '../engine/schema/timeline.schema';

const LEGACY_EPISODE_IDS = new Set([
  'ep-006-kembalian-donasi-parkir',
  'ep-007-kalkulator-gaib-warteg',
  'test-inner-4th-wall',
]);

const PREACHY_MORAL_PATTERNS = [
  /\b(hikmah(?:nya)?|pesan moral|pelajaran yang bisa|moralnya)\b/i,
  /\b(jangan lupa selalu|sebaiknya kita harus|ingatlah selalu|mari kita biasakan)\b/i,
];

export function isLegacyEpisodeId(episodeId: string): boolean {
  if (LEGACY_EPISODE_IDS.has(episodeId)) return true;
  if (/^test-/i.test(episodeId)) return true;
  const epMatch = episodeId.match(/^ep-(\d+)/i);
  if (epMatch && Number(epMatch[1]) <= 7) return true;
  return false;
}

export interface AbtGateEvalResult {
  errors: string[];
  warnings: string[];
}

export function evaluateAbtGate(params: {
  episodeId: string;
  clipType?: 'episode' | 'story_60s' | 'test_clip';
  abtGate?: AbtGate;
  endingTexts?: string[];
}): AbtGateEvalResult {
  const { episodeId, clipType = 'episode', abtGate, endingTexts = [] } = params;
  const errors: string[] = [];
  const warnings: string[] = [];

  if (clipType === 'test_clip' && !abtGate) {
    return { errors, warnings };
  }

  if (!abtGate) {
    if (isLegacyEpisodeId(episodeId)) {
      warnings.push(
        `[ABT Gatekeeper] Legacy episode "${episodeId}" belum memiliki field "abtGate" (diizinkan sementara untuk kompatibilitas).`,
      );
    } else {
      errors.push(
        `[ABT Gatekeeper] Episode baru "${episodeId}" WAJIB memiliki "abtGate" dengan 3 cek biner bernilai true sebelum diproduksi.`,
      );
    }
  } else {
    if (!abtGate.inMediasRes0to3s) {
      errors.push(
        '[ABT Gatekeeper] Cek (a) FALSE: Detik 0-3 belum langsung masuk In Medias Res (revisi naskah tanpa intro/basa-basi).',
      );
    }
    if (
      !abtGate.abtStructure.andSituationDesire.trim() ||
      !abtGate.abtStructure.butMicroObstacle.trim() ||
      !abtGate.abtStructure.thereforeReaction.trim()
    ) {
      errors.push(
        '[ABT Gatekeeper] Cek (b) FALSE: Struktur ABT (AND/Situasi+Keinginan -> BUT/Hambatan Mikro -> THEREFORE/Reaksi) belum lengkap.',
      );
    }
    if (!abtGate.ironyOrOpenEnding) {
      errors.push(
        '[ABT Gatekeeper] Cek (c) FALSE: Ending belum berupa ironi, punchline, atau pertanyaan terbuka pemicu komentar.',
      );
    }
    if (!abtGate.noPreachyMoral) {
      errors.push(
        '[ABT Gatekeeper] Cek (c) FALSE: Naskah terdeteksi mengandung unsur menggurui/nasihat moral (revisi ending).',
      );
    }
  }

  for (const line of endingTexts) {
    if (!line?.trim()) continue;
    for (const pattern of PREACHY_MORAL_PATTERNS) {
      if (pattern.test(line)) {
        errors.push(
          `[ABT Gatekeeper] Ending terdeteksi menggurui/nasihat moral ("${line.trim()}"). Ganti dengan ironi/punchline/pertanyaan terbuka.`,
        );
        break;
      }
    }
  }

  return { errors, warnings };
}
