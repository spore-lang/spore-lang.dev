import { createHighlighter } from 'shiki';
import spore from '../../../../../shared/syntax/shiki.mjs';

// Only the forms in the excerpts need local rules. Use the bundled grammars
// whenever one exists, including TOML for the platform manifest.
function excerpt(name: string, keywords: string, comment: string) {
  return {
    name,
    scopeName: 'source.' + name,
    repository: {},
    patterns: [
      { name: 'comment.line', match: comment + '.*$' },
      { name: 'string.quoted.double', match: String.raw`"(?:[^"\\]|\\.)*"` },
      { name: 'keyword.control', match: `\\b(?:${keywords})\\b` },
      { name: 'constant.numeric', match: String.raw`\b\d+(?:[un]\d*)?\b` },
      { name: 'support.type', match: String.raw`\b[A-Z]\w*\b` },
      { name: 'support.type', match: String.raw`\b(?:int|bool|string|unit|u8)\b` },
      { name: 'entity.name.function', match: String.raw`\b[a-z_]\w*(?:-\w+)*!?(?=\s*\()` },
      { name: 'keyword.operator', match: String.raw`[=:+*/<>~!|-]+` },
    ],
  };
}

const languages = {
  sp: spore,
  lean: 'lean4',
  rs: 'rust',
  agda: 'agda',
  mbt: 'moonbit',
  toml: 'toml',
  bend: excerpt('bend', 'import|type|is|def|match|case|law|for', '#'),
  kk: excerpt('koka', 'effect|fun|with|handler|var|val|ctl|fn', '//'),
  roc: excerpt('roc', 'app|platform|import|exposes|as', '#'),
  fst: excerpt('fstar', 'module|let|type|val|requires|ensures|if|then|else', '//'),
  rattle: excerpt('rattle', 'pub|fn|ensures|requires|let|result', '//'),
} as const;

const theme = 'night-owl';
const highlighter = createHighlighter({ themes: [theme], langs: Object.values(languages) });

export async function highlightSample(file: string, language: string, code: string, id: string, focus: number) {
  // The Rattle contract is quoted from its README.
  const ext = language === 'Rattle' ? 'rattle' : file.slice(file.lastIndexOf('.') + 1);
  if (!Object.hasOwn(languages, ext)) throw new Error('Missing syntax for ' + file);
  const grammar = languages[ext as keyof typeof languages];
  return (await highlighter).codeToHtml(code, {
    lang: typeof grammar === 'string' ? grammar : grammar.name,
    theme,
    transformers: [{
      code(node) { node.properties.id = id; },
      line(node, n) {
        if (n === focus) node.properties['data-focus'] = '';
      },
    }],
  });
}
