// Render and package the same source files. Keep build products out of the examples.
const sources = import.meta.glob<string>('../../../examples/compare/**/*.{sp,lean,fst,rs,roc,kk,mbt,agda,bend,toml,mod,pkg}', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export function filesFor(slug: string) {
  const folder = '../../../examples/compare/' + slug + '/';
  const files: Record<string, string> = {};
  for (const [path, content] of Object.entries(sources)) {
    if (path.startsWith(folder)) files[path.slice(folder.length)] = content;
  }
  return files;
}
