// Render and package the same source files. Keep build products out of the examples.
const sources = import.meta.glob<string>('../../../examples/compare/**/*.{sp,lean,fst,rs,roc,kk,mbt,agda,bend,toml}', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export function filesFor(slug: string) {
  const root = '../../../examples/compare/';
  const folder = root + slug + '/';
  const files: Record<string, string> = {};
  for (const [path, content] of Object.entries(sources)) {
    if (path.startsWith(folder)) files[path.slice(folder.length)] = content;
  }
  // Both comparisons use the same implementation and the same failing proof.
  if (slug === 'lean' || slug === 'rust') {
    files['Switch.sp'] = sources[root + 'Switch.sp'];
    files['Stuck.sp'] = sources[root + 'Stuck.sp'];
  }
  return files;
}
