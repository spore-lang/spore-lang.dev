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

// The CSS row offsets depend on lossless, single-image WebP exports.
// The VP8L header stores width - 1 and height - 1 in two 14-bit fields.
function checkGrid(name, width, height) {
  const image = asset('www/public/' + name + '.webp');
  assert.equal(image.toString('ascii', 8, 16), 'WEBPVP8L', name + ' must use lossless WebP');
  assert.equal(image[20], 0x2f, name + ' is missing its VP8L signature');
  const size = image.readUInt32LE(21);
  assert.deepEqual([(size & 0x3fff) + 1, ((size >>> 14) & 0x3fff) + 1], [width, height], name);
}

for (const name of [
  'silk',
  'silk-action',
  'pip',
  'pip-action',
  'orbit',
  'orbit-action',
  'orbit-left',
  'ruler',
  'ruler-action',
  'etch',
  'etch-action',
]) {
  checkGrid('friends/' + name, 160, 160);
}
checkGrid('orbit', 24 * 160, 5 * 160);
checkGrid('clearing', 768, 320);
checkGrid('clearing-mobile', 416, 624);

const thread = asset('www/public/thread.webp');
assert.equal(thread.toString('ascii', 0, 4), 'RIFF', 'thread.webp must have a RIFF header');
assert.equal(thread.toString('ascii', 8, 12), 'WEBP', 'thread.webp must be a WebP image');
