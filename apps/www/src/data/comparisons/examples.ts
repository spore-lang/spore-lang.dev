// Render and package the same source files. Keep build products out of the examples.
const sources = import.meta.glob<string>('../../../examples/compare/**/*.{sp,lean,fst,rs,blood,toml}', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export function filesFor(slug: string) {
  const root = '../../../examples/compare/' + slug + '/';
  const files: Record<string, string> = {};
  for (const [path, content] of Object.entries(sources)) {
    if (path.startsWith(root)) files[path.slice(root.length)] = content;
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
