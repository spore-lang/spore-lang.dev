import type { APIContext } from 'astro';
import { strToU8, zipSync } from 'fflate';
import license from '../../../../../../LICENSE?raw';
import { comparisons } from '../../../data/comparisons';
import { filesFor } from '../../../data/comparisons/examples';
import type { Comparison } from '../../../data/comparisons/model';

export function getStaticPaths() {
  return comparisons.map(item => ({ params: { slug: item.slug }, props: { item } }));
}

export function GET({ props: { item } }: APIContext<{ item: Comparison }>) {
  const files = filesFor(item.slug);
  const examples = item.examples.flatMap(example => example.pair)
    .filter(sample => !sample.quotation)
    .map(sample => sample.file);
  const readme = [
    'Spore vs ' + item.language,
    '',
    item.shared.en,
    item.difference.en,
    '',
    item.shared['zh-CN'],
    item.difference['zh-CN'],
    '',
    'Try it / 运行示例',
    item.instructions.en,
    item.instructions['zh-CN'],
    '',
    'Featured source files / 正文示例',
    ...new Set(examples),
    '',
    'References / 参考资料',
    ...item.references.map(([, url]) => url),
    '',
  ].join('\n');
  const entries = { ...files, 'README.txt': readme, LICENSE: license };
  const zip = zipSync(Object.fromEntries(Object.entries(entries).map(([path, src]) => [path, strToU8(src)])), {
    mtime: new Date(2000, 0, 1),
  });
  return new Response(new Uint8Array(zip), { headers: { 'Content-Type': 'application/zip' } });
}
