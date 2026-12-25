// Hammasi bitta papkaga: dist/index.html ni ikki marta bosib ochsa ham ishlaydi (server shart emas).
import { build } from 'esbuild';
import { copyFileSync, mkdirSync } from 'node:fs';
mkdirSync('dist', { recursive: true });
await build({
  entryPoints: ['src/main.js', 'src/style.css'], outdir: 'dist', bundle: true, minify: true,
  format: 'iife', target: 'es2020', legalComments: 'eof',
  loader: { '.glb': 'binary', '.webp': 'dataurl', '.jpg': 'dataurl', '.woff2': 'dataurl' },
});
for (const f of ['index.html', 'favicon.svg', 'share.jpg']) copyFileSync(`src/${f}`, `dist/${f}`);
