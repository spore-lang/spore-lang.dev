import type { APIContext } from 'astro';
import { strToU8, zipSync } from 'fflate';
import license from '../../../../../../LICENSE?raw';
import { comparisons } from '../../../data/comparisons';
import { filesFor } from '../../../data/comparisons/examples';
import { type Comparison, sporeVersion } from '../../../data/comparisons/model';

export function getStaticPaths() {
  return comparisons.map(item => ({ params: { slug: item.slug }, props: { item } }));
}

export function GET({ props: { item } }: APIContext<{ item: Comparison }>) {
  const readme = [
    'Spore ' + sporeVersion + ' / ' + item.version,
    item.evidence === 'paired' ? 'Paired examples' : 'Spore only. Rattle is documented separately.',
    '',
    ...item.checks.map(([cmd, expected, result]) => cmd + '  # ' + expected + (result ? ' · ' + result : '')),
    '',
    ...item.references.map(([, url]) => url),
    '',
  ].join('\n');
  const entries = { ...filesFor(item.slug), 'README.txt': readme, LICENSE: license };
  const zip = zipSync(Object.fromEntries(Object.entries(entries).map(([path, src]) => [path, strToU8(src)])), {
    mtime: new Date(2000, 0, 1),
  });
  return new Response(new Uint8Array(zip), { headers: { 'Content-Type': 'application/zip' } });
}
