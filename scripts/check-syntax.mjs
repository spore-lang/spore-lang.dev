import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { OG_CARDS, renderOgCard } from '../shared/og/cards.mjs';
import { tokenizeCode } from '../shared/syntax/highlight.mjs';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);

// 1. Verify shared Shiki grammar and highlighting on canonical Spore & bash snippets.
const growSource = readFileSync(path.join(ROOT, 'apps/www/public/grow.sp'), 'utf8').trim();
const sporeSample = `${growSource}\n# => 42`;
const sporeTokens = await tokenizeCode(sporeSample, 'spore');
assert.ok(
  sporeTokens.distinctColors >= 4,
  `Expected >= 4 Shiki colors for Spore grow.sp, got ${sporeTokens.distinctColors}`,
);

const flatSpore = sporeTokens.lines.flat();
const tokenColor = (substr) => flatSpore.find((t) => t.content.includes(substr))?.color?.toLowerCase();
const fnColor = tokenColor('fn');
const typeColor = tokenColor('Int');
const opColor = tokenColor('~=');
const commentColor = tokenColor('# => 42');
assert.ok(fnColor && typeColor && opColor && commentColor, 'Missing expected Spore token colors');
assert.equal(
  new Set([fnColor, typeColor, opColor, commentColor]).size,
  4,
  `Expected fn, Int, ~=, and comment to have distinct token colors, got ${[fnColor, typeColor, opColor, commentColor]}`,
);

const bashTokens = await tokenizeCode(
  'curl -fsSL https://spore-lang.dev/install.sh | sh\nspore check grow.sp && spore run grow.sp',
  'bash',
);
assert.ok(
  bashTokens.distinctColors >= 3,
  `Expected >= 3 Shiki colors for bash install snippet, got ${bashTokens.distinctColors}`,
);

// 2. Ensure www/docs OG cards are generated dynamically (no stale static PNGs) and contain Shiki colors.
for (const app of ['www', 'docs']) {
  for (const locale of ['en', 'zh']) {
    const stalePath = path.join(ROOT, `apps/${app}/public/og-${locale}.png`);
    assert.ok(
      !existsSync(stalePath),
      `Remove stale static OG image ${stalePath}; use build-time endpoint src/pages/og-${locale}.png.ts`,
    );
    const endpointPath = path.join(ROOT, `apps/${app}/src/pages/og-${locale}.png.ts`);
    assert.ok(existsSync(endpointPath), `Missing build-time OG endpoint ${endpointPath}`);
  }
}

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
for (const [id, spec] of Object.entries(OG_CARDS)) {
  const rendered = await renderOgCard(id);
  assert.ok(
    rendered.distinctColors >= 3,
    `OG card ${id} collapsed to ${rendered.distinctColors} code colors`,
  );

  const svgFills = new Set(
    [...rendered.svg.matchAll(/fill="(#[0-9a-fA-F]{3,8})"/g)].map((m) => m[1].toLowerCase()),
  );
  const renderedTokenColors = rendered.colors.filter((c) => svgFills.has(c.toLowerCase()));
  assert.ok(
    renderedTokenColors.length >= 3,
    `OG card ${id} SVG only rendered ${renderedTokenColors.length} Shiki token fill colors (${renderedTokenColors})`,
  );

  const buf = Buffer.from(rendered.png);
  assert.ok(buf.subarray(0, 8).equals(PNG_SIG), `OG card ${id} did not emit a valid PNG`);
  const pngWidth = buf.readUInt32BE(16);
  const pngHeight = buf.readUInt32BE(20);
  assert.equal(pngWidth, spec.width, `OG card ${id} width mismatch`);
  assert.equal(pngHeight, spec.height, `OG card ${id} height mismatch`);
}

// 3. Reject new unhighlighted <pre><code> blocks in Astro templates.
const ALLOWLIST = new Map([
  [
    'apps/www/src/components/OrbitHolesBand.astro',
    'Interactive animated hole/sticker DOM swapping expressions live',
  ],
  [
    'apps/www/src/pages/[...locale]/compare/[slug].astro',
    'Pending migration to shared Shiki highlighter in PR #55',
  ],
]);

function walkAstroFiles(dir, results = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkAstroFiles(full, results);
    } else if (entry.name.endsWith('.astro')) {
      results.push(full);
    }
  }
  return results;
}

const unhighlighted = [];
for (const app of ['www', 'docs', 'blog']) {
  for (const file of walkAstroFiles(path.join(ROOT, `apps/${app}/src`))) {
    const rel = path.relative(ROOT, file).replaceAll('\\', '/');
    if (ALLOWLIST.has(rel)) continue;
    const src = readFileSync(file, 'utf8');
    for (const match of src.matchAll(/<pre\b([^>]*)>\s*<code\b/g)) {
      if (!match[1].includes('data-plain-pre')) {
        unhighlighted.push(rel);
      }
    }
  }
}

assert.deepEqual(
  unhighlighted,
  [],
  `Found unhighlighted <pre><code> block(s) in Astro files: ${unhighlighted.join(', ')}. Use <Code lang={spore} theme="night-owl" /> or shared/syntax/highlight.mjs (or data-plain-pre for non-code/live DOM).`,
);

console.log(
  `Checked shared Shiki grammar, ${Object.keys(OG_CARDS).length} OG cards, and Astro code blocks.`,
);
