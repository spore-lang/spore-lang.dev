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
