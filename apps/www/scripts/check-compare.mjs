import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { strFromU8, unzipSync } from 'fflate';
import { site } from '../src/data/release.mjs';

const dist = new URL('../dist/', import.meta.url);
const read = path => readFileSync(new URL('.' + path, dist), 'utf8');
const sitemap = read('/sitemap.xml');
const slugs = readdirSync(new URL('../examples/compare/', import.meta.url), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name);

const groups = new Map([
  ['use-cases/platforms', { languages: ['Roc', 'Koka', 'Spore'], peers: ['roc', 'koka'] }],
  ['use-cases/parallel', { languages: ['Bend', 'Rust', 'Spore'], peers: ['bend', 'rust'] }],
  ['use-cases/algorithms', { languages: ['Agda', 'Lean 4', 'F*', 'Spore'], peers: ['agda', 'lean', 'fstar'] }],
  ['use-cases/compilers', { languages: ['Rust', 'MoonBit', 'Rattle', 'Spore'], peers: ['rust', 'moonbit', 'rattle'] }],
]);

for (const [locale, prefix] of [['en', ''], ['zh-CN', '/zh']]) {
  const directory = prefix + '/compare/';
  const homepage = read(prefix + '/index.html');
  const linkToDirectory = 'href="' + directory + '"';
  const header = homepage.match(/<header\b.*?<\/header>/s)?.[0];
  const footer = homepage.match(/<footer\b.*?<\/footer>/s)?.[0];
  assert.ok(header?.includes(linkToDirectory), 'Missing header link to ' + directory);
  assert.ok(footer?.includes(linkToDirectory), 'Missing footer link to ' + directory);
  const index = read(directory + 'index.html');
  for (const slug of ['', ...groups.keys(), ...slugs]) {
    const path = directory + (slug ? slug + '/' : '');
    const html = read(path + 'index.html');
    assert.ok(html.includes('<html lang="' + locale + '"'), path);
    assert.ok(html.includes('rel="canonical" href="' + site + path + '"'), path);
    assert.ok(sitemap.includes('<loc>' + site + path + '</loc>'), path);
    for (const [lang, base] of [['en', ''], ['zh-CN', '/zh'], ['x-default', '']]) {
      const alternate = site + base + path.slice(prefix.length);
      assert.ok(html.includes('hreflang="' + lang + '" href="' + alternate + '"'), alternate);
    }
    assert.doesNotMatch(html, /双方实测|复现实验|实测结果|Both tested|Reproduce the results/, path);
    if (!slug) continue;
    const link = 'href="' + path + '"';
    assert.ok(index.includes(link), 'Missing index entry for ' + path);
    if (groups.has(slug)) {
      const { languages, peers } = groups.get(slug);
      assert.ok(index.includes(languages.join(' · ')), 'Missing language list for ' + path);
      const rows = [...html.matchAll(/<th scope="row"[^>]*>([^<]+)<\/th>/g)];
      assert.deepEqual(rows.map(row => row[1]), languages, 'Wrong comparison group on ' + path);
      assert.ok(html.includes('id="spore"') && html.includes('id="sources"'), path);
      for (const peer of peers) {
        const article = directory + peer + '/';
        assert.ok(html.includes('href="' + article + '"'), 'Missing link to ' + article);
        assert.ok(read(article + 'index.html').includes(link), 'Missing link from ' + article);
      }
      continue;
    }
    assert.ok(html.includes('id="design"'), 'Missing design discussion on ' + path);
    const summary = html.match(/<dl[ >].*?<\/dl>/s)?.[0];
    assert.ok(summary && index.includes(summary), 'Keep the index and article summaries in sync for ' + path);
    for (const label of locale === 'en' ? ['In common', 'Key difference'] : ['共同点', '最大差异']) {
      assert.ok(summary.includes(label), 'Missing ' + label + ' on ' + path);
    }
    if (slug === 'bend') {
      assert.match(summary, /GPU/, path);
      assert.equal(html.match(/data-focus\b/g)?.length, 4, 'Missing key lines on ' + path);
      const plans = [...html.matchAll(/<svg class="(halves|single)"[^>]*>(.*?)<\/svg>/gs)];
      assert.deepEqual(plans.map(([, name, tree]) => [
        name, tree.match(/<circle\b/g)?.length, tree.match(/<circle\b[^>]*class="longest"/g)?.length,
      ]), [['halves', 7, 3], ['single', 7, 7]], 'Wrong join tree on ' + path);
    }
    const blocks = [...html.matchAll(/<pre\b[^>]*>(.*?)<\/pre>/gs)];
    for (const [, block] of blocks) {
      assert.match(block, /<code\b[^>]*id="code-\d+-\d+"/, 'Missing copy target on ' + path);
      const colors = new Set([...block.matchAll(/\bcolor:\s*(#[a-f0-9]+)/gi)].map(match => match[1]));
      assert.ok(colors.size >= 2, 'Missing syntax colors on ' + path);
    }
    const samples = blocks.length;
    assert.equal(samples, ['rust', 'bend'].includes(slug) ? 4 : 2, 'Missing code pair on ' + path);
    assert.ok(html.includes('href="/compare/examples/' + slug + '.zip"'), path);
  }
}

for (const slug of slugs) {
  const archive = unzipSync(readFileSync(new URL('compare/examples/' + slug + '.zip', dist)));
  const readme = strFromU8(archive['README.txt']);
  const files = readme.split('\n').filter(line => /^[\w/.-]+\.(lean|fst|sp|toml|rs|roc|kk|mbt|agda|bend)$/.test(line));
  assert.ok(files.length, 'Missing examples in ' + slug);
  assert.deepEqual(files, [...new Set(files)], 'Duplicate entries in ' + slug);
  for (const file of files) {
    const folder = file === 'Switch.sp' ? '' : slug + '/';
    const source = new URL('../examples/compare/' + folder + file, import.meta.url);
    assert.ok(archive[file]?.length, 'Missing source ' + slug + '/' + file);
    assert.equal(strFromU8(archive[file]), readFileSync(source, 'utf8'), file);
  }
  if (slug === 'bend') assert.deepEqual(files, ['tiles.bend', 'Tiles.sp']);
}

console.log('Checked bilingual comparison pages and ' + slugs.length + ' example archives.');
