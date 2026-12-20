import { compileStoryboard } from './compile-storyboard';
import { ensurePublicAssets } from './paths';
import { renderQaSheet } from './qa-sheet';
import { printQaReport, validateEpisodeFile } from './validate';

/**
 * ONE-COMMAND PREP (Compile -> 6-Check Automated QA Linter -> QA Contact Sheet)
 * Usage: npm run ep:prep -- <episodeId>
 */
async function main() {
  const episodeId = process.argv.slice(2).find((a) => !a.startsWith('--'));
  if (!episodeId) {
    console.error('Usage: npm run ep:prep -- <episodeId>');
    process.exit(1);
  }

  ensurePublicAssets(episodeId);
  compileStoryboard(episodeId);

  const report = validateEpisodeFile(episodeId);
  printQaReport(episodeId, report);
  if (!report.ok) {
    console.error('[ep:prep] Stopped at Automated QA Linter Gate. Fix storyboard.json and re-run.');
    process.exit(1);
  }

  await renderQaSheet(episodeId);
}

main().catch((err) => {
  console.error('[ep:prep Error]', err);
  process.exit(1);
});
