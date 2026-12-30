import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { strFromU8, unzipSync } from 'fflate';
import { site } from '../src/data/release.mjs';

const dist = new URL('../dist/', import.meta.url);
const read = path => readFileSync(new URL('.' + path, dist), 'utf8');
const sitemap = read('/sitemap.xml');
const slugs = readdirSync(new URL('../examples/compare/', import.meta.url), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name);

for (const [locale, prefix] of [['en', ''], ['zh-CN', '/zh']]) {
  const directory = prefix + '/compare/';
  assert.ok(read(prefix + '/index.html').includes('href="' + directory + '"'), 'Missing homepage link to ' + directory);
  const index = read(directory + 'index.html');
  for (const slug of ['', ...slugs]) {
    const path = directory + (slug ? slug + '/' : '');
    const html = read(path + 'index.html');
    assert.ok(html.includes('<html lang="' + locale + '"'), path);
    assert.ok(html.includes('rel="canonical" href="' + site + path + '"'), path);
    assert.ok(sitemap.includes('<loc>' + site + path + '</loc>'), path);
    for (const [lang, base] of [['en', ''], ['zh-CN', '/zh'], ['x-default', '']]) {
      const alternate = site + base + path.slice(prefix.length);
      assert.ok(html.includes('hreflang="' + lang + '" href="' + alternate + '"'), alternate);
    }
    if (!slug) continue;
    assert.ok(index.includes('href="' + path + '"'), 'Missing index entry for ' + path);
    const summary = html.match(/<dl[ >].*?<\/dl>/s)?.[0];
    assert.ok(summary && index.includes(summary), 'Keep the index and article summaries in sync for ' + path);
    for (const label of locale === 'en' ? ['In common', 'Key difference'] : ['共同点', '最大差异']) {
      assert.ok(summary.includes(label), 'Missing ' + label + ' on ' + path);
    }
    const samples = html.match(/<pre[ >]/g)?.length;
    assert.equal(samples, slug === 'rust' ? 4 : 2, 'Missing code pair on ' + path);
    assert.ok(html.includes('href="/compare/examples/' + slug + '.zip"'), path);
  }
}

for (const slug of slugs) {
  const archive = unzipSync(readFileSync(new URL('compare/examples/' + slug + '.zip', dist)));
  const commands = strFromU8(archive['README.txt']).split('\n').filter(line => line.includes('  # ')).join('\n');
  for (const [, file] of commands.matchAll(/\b([\w/]+\.(?:lean|fst|sp|toml|rs))\b/g)) {
    assert.ok(archive[file]?.length, 'Missing input ' + slug + '/' + file);
  }
  if (slug === 'blood') {
    assert.doesNotMatch(strFromU8(archive['noNeeds/main.blood']), /hello\(\) needs/);
    assert.match(strFromU8(archive['private/src/main.sp']), /import native;/);
  }
}

console.log('Checked bilingual comparison pages and ' + slugs.length + ' example archives.');
