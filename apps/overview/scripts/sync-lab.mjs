import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

// Keep copied Markdown and rendered panes in sync without requiring Pandoc at build time.
function snapshot(name) {
  const path = new URL(`../src/data/${name}.md`, import.meta.url);
  const markdown = readFileSync(path, 'utf8');
  const html = execFileSync('pandoc', [
    '--from=gfm-raw_html', '--to=html5', '--section-divs', '--wrap=none',
  ], { input: markdown, encoding: 'utf8' });
  return { markdown, html };
}

const lab = { questions: snapshot('open-questions'), goals: snapshot('proof-goals') };
writeFileSync(new URL('../src/data/lab.json', import.meta.url), JSON.stringify(lab, null, 2) + '\n');
