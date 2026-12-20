import * as esbuild from 'esbuild-wasm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const assetsDir = path.join(distDir, 'assets');

export function ensureDistHtml(version = Date.now()) {
  fs.mkdirSync(assetsDir, { recursive: true });
  const rawHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const distHtml = rawHtml.replace(
    '<script type="module" src="/src/main.jsx"></script>',
    `<link rel="stylesheet" href="./assets/app.css?v=${version}" />\n    <script type="module" src="./assets/app.js?v=${version}"></script>`
  );
  fs.writeFileSync(path.join(distDir, 'index.html'), distHtml, 'utf8');
}

export async function runBuild({ minify = true } = {}) {
  ensureDistHtml();
  const result = await esbuild.build({
    entryPoints: [path.join(rootDir, 'src', 'main.jsx')],
    bundle: true,
    format: 'esm',
    minify,
    sourcemap: !minify,
    outdir: assetsDir,
    entryNames: 'app',
    loader: {
      '.js': 'jsx',
      '.jsx': 'jsx',
      '.css': 'css',
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify(minify ? 'production' : 'development'),
    },
  });
  return result;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  runBuild({ minify: true })
    .then(() => {
      console.log('AquaSense AI production bundle built in dist/');
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
