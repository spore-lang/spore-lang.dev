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

assert.ok(
  asset('blog/src/assets/spore-wordmark.svg').equals(asset('www/public/spore-wordmark.svg')),
  'Sync the blog share image wordmark with the homepage export',
);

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
