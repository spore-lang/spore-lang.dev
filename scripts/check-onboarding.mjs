import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  agentPrompt,
  example,
  installer,
  languageRepo,
  pinnedShell,
  release,
  shell,
  uv,
  version,
} from '../apps/www/src/data/release.mjs';

const read = path => readFileSync(new URL('../apps/' + path, import.meta.url), 'utf8');
const program = read('www/public/grow.sp');
const normalize = text => text.trim().replace(/\s+/g, ' ');
const commands = ['spore check grow.sp', 'spore run grow.sp'];

for (const [locale, folder] of [['en', ''], ['zh-CN', 'zh/']]) {
  const docs = 'docs/src/content/docs/' + folder;
  const guide = read(docs + 'getting-started.md');
  const index = read(docs + 'index.md');
  const tag = 'v' + version;
  assert.ok(index.includes(languageRepo + '/blob/' + tag + '/examples/grow.sp'),
    'Update the example link on the ' + locale + ' docs homepage');
  const prompt = agentPrompt(locale);
  const download = 'curl -fsSLO ' + example;
  for (const text of [uv, shell, pinnedShell, release, languageRepo + '/tree/' + tag + '/skills/spore', [download, ...commands].join('\n')]) {
    assert.ok(guide.includes(text), 'Update the ' + locale + ' guide for ' + text);
  }
  assert.ok(guide.indexOf(shell) < guide.indexOf(uv),
    'List the curl installer before uv in the ' + locale + ' guide');
  for (const text of [uv, installer, example, version, 'SKILL.md', 'references/architecture.md',
    'references/errors.md', 'references/stdlib.md', ...commands]) {
    assert.ok(prompt.includes(text), 'Missing from the ' + locale + ' prompt: ' + text);
  }
  const examples = [...guide.matchAll(/```text\n([\s\S]*?)\n```/g)];
  assert.ok(examples.some(([, code]) => normalize(code) === normalize(program)),
    'The complete example in the ' + locale + ' guide differs from grow.sp');
}
