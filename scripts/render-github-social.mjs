import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { renderOgCard } from '../shared/og/cards.mjs';

const outPath = path.resolve(
  process.argv[2] ?? '.artifacts/spore-github-social-preview.png',
);

const { png, width, height, distinctColors } = await renderOgCard('github-spore');
await mkdir(path.dirname(outPath), { recursive: true });
await writeFile(outPath, png);

console.log(
  `Rendered ${outPath} (${width}x${height}, ${png.length} bytes, ${distinctColors} Shiki token colors).`,
);
