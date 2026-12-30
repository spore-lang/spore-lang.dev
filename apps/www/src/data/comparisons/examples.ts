// Render and package the same source files. Keep build products out of the examples.
const sources = import.meta.glob<string>('../../../examples/compare/**/*.{sp,lean,fst,rs,blood,toml}', {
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
  if (slug === 'blood') {
    // The negative projects differ from their controls by exactly one edit each.
    for (const [file, content] of Object.entries(files)) {
      if (file.startsWith('greeter/')) {
        files[file.replace('greeter/', 'noNeeds/')] = content.replace('hello() needs { std.sys.Stdio }', 'hello()');
      }
      if (file.startsWith('console/')) {
        files[file.replace('console/', 'private/')] = file === 'console/src/main.sp'
          ? content.replace('import cli;', 'import cli;\nimport native;')
          : content;
      }
    }
  }
  return files;
}
