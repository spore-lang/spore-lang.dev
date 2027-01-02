import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Each Worker deploys from its own app. Keep exports byte-identical even
// when a path-filtered preview builds just one of the three sites.
const asset = path => readFileSync(new URL('../apps/' + path, import.meta.url));

for (const site of ['docs', 'blog']) {
  assert.ok(
    asset(site + '/public/favicon.svg').equals(asset('www/public/favicon.svg')),
    `Sync apps/${site}/public/favicon.svg with the homepage sprout`,
  );
}

// The colour switch replaces only the root ink, leaving the seed untouched.
const wordmark = readFileSync(new URL('../shared/preferences/spore-wordmark.svg', import.meta.url), 'utf8');
assert.match(wordmark, /<svg [^>]*viewBox="0 -15 4899 1295"[^>]*fill="#0F2D20"/);
assert.match(wordmark, /<circle id="seed"[^>]*fill="#B9D263"/);
assert.deepEqual([...wordmark.matchAll(/<g id="letter-([a-z])"/g)].map(match => match[1]), [...'spore']);
assert.doesNotMatch(wordmark, /<(?:image|text|script|foreignObject)\b|\bstroke=/i);

if (process.argv.includes('--built')) {
  for (const app of ['www', 'blog']) {
    const standard = asset(app + '/dist/spore-wordmark.svg').toString('utf8');
    const reversed = asset(app + '/dist/spore-wordmark-reversed.svg').toString('utf8');
    assert.equal(standard, wordmark, app + ' wordmark does not match the shared export');
    assert.match(reversed, /<svg [^>]*fill="#F7F8F3"/);
    assert.equal(reversed.replace('#F7F8F3', '#0F2D20'), standard, app + ' changed more than the ink');
  }
}

function checkWebp(relPath, minBytes) {
  const image = asset('www/public/' + relPath + '.webp');
  assert.equal(image.toString('ascii', 0, 4), 'RIFF', `${relPath}.webp must have a RIFF header`);
  assert.equal(image.toString('ascii', 8, 12), 'WEBP', `${relPath}.webp must be a WebP image`);
  assert.ok(image.length >= minBytes, `${relPath}.webp looks truncated (${image.length} bytes)`);
}

for (const name of ['silk', 'pip', 'orbit', 'ruler', 'etch']) {
  checkWebp('friends/' + name, 10_000);
}
checkWebp('friends-lineup', 50_000);
checkWebp('orbit-parts', 15_000);
checkWebp('clearing', 40_000);
checkWebp('clearing-mobile', 25_000);
