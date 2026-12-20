import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const shimPath = path.join(__dirname, 'remotion-shim.ts');

const remotionShimPlugin = {
  name: 'remotion-browser-shim',
  setup(build) {
    build.onResolve({ filter: /^remotion$/ }, () => ({
      path: shimPath,
    }));
  },
};

await esbuild.build({
  entryPoints: [path.join(__dirname, 'StageViewerApp.tsx')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  jsx: 'automatic',
  minify: true,
  sourcemap: false,
  outfile: path.join(__dirname, 'viewer.bundle.js'),
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  plugins: [remotionShimPlugin],
  logLevel: 'info',
});

console.log(
  `[Stage Viewer] Built standalone bundle -> ${path.join(rootDir, 'stage_viewer', 'viewer.bundle.js')}`,
);
console.log(`[Stage Viewer] Open directly in browser: ${path.join(rootDir, 'index.html')}`);
