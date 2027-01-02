import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

function findRootPackageJson() {
  for (const start of [path.dirname(fileURLToPath(import.meta.url)), process.cwd()]) {
    let dir = path.resolve(start);
    while (true) {
      if (existsSync(path.join(dir, 'pnpm-workspace.yaml'))) {
        return path.join(dir, 'package.json');
      }
      const parent = path.dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }
  return import.meta.url;
}

const require = createRequire(findRootPackageJson());

const SANS_REGULAR_PATH = require.resolve(
  '@fontpkg/source-han-sans-sc/SourceHanSansSC-Regular.otf',
);
const SANS_BOLD_PATH = require.resolve(
  '@fontpkg/source-han-sans-sc/SourceHanSansSC-Bold.otf',
);
const MONO_REGULAR_PATH = require.resolve(
  '@fontsource/iosevka/files/iosevka-latin-400-normal.woff',
);
const MONO_ITALIC_PATH = require.resolve(
  '@fontsource/iosevka/files/iosevka-latin-400-italic.woff',
);
const MONO_BOLD_PATH = require.resolve(
  '@fontsource/iosevka/files/iosevka-latin-700-normal.woff',
);

const sources = new Map();

function getSource(filePath) {
  let pending = sources.get(filePath);
  if (!pending) {
    pending = readFile(filePath);
    sources.set(filePath, pending);
  }
  return pending;
}

function toArrayBuffer(buffer) {
  const copy = new Uint8Array(buffer.byteLength);
  copy.set(buffer);
  return copy.buffer;
}

function buildSubsetText(text) {
  return `${text}
Spore
spore-lang.dev
docs.spore-lang.dev
github.com/spore-lang/spore
https://
0123456789
abcdefghijklmnopqrstuvwxyz
ABCDEFGHIJKLMNOPQRSTUVWXYZ
.,:;!?'"()[]{}<>-_/+&%#@~=>|\\ \u00A0·—→`;
}

async function loadSubset(filePath, text) {
  const subset = await subsetFont(await getSource(filePath), buildSubsetText(text), {
    targetFormat: 'woff',
  });
  return toArrayBuffer(subset);
}

/**
 * Load deterministic vendored fonts (Source Han Sans SC + Iosevka) for Satori OG cards.
 */
export async function loadOgCardFonts(text) {
  const [sansRegular, sansBold, monoRegular, monoItalic, monoBold] = await Promise.all([
    loadSubset(SANS_REGULAR_PATH, text),
    loadSubset(SANS_BOLD_PATH, text),
    loadSubset(MONO_REGULAR_PATH, text),
    loadSubset(MONO_ITALIC_PATH, text),
    loadSubset(MONO_BOLD_PATH, text),
  ]);

  return [
    { name: 'Spore Sans', data: sansRegular, weight: 400, style: 'normal' },
    { name: 'Spore Sans', data: sansBold, weight: 700, style: 'normal' },
    { name: 'Spore Mono', data: monoRegular, weight: 400, style: 'normal' },
    { name: 'Spore Mono', data: monoItalic, weight: 400, style: 'italic' },
    { name: 'Spore Mono', data: monoBold, weight: 700, style: 'normal' },
  ];
}
