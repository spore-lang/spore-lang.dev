import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { satoriCodeBlock } from '../syntax/highlight.mjs';
import { loadOgCardFonts } from './fonts.mjs';

function findRepoRoot() {
  for (const start of [path.dirname(fileURLToPath(import.meta.url)), process.cwd()]) {
    let dir = path.resolve(start);
    while (true) {
      if (existsSync(path.join(dir, 'pnpm-workspace.yaml'))) {
        return dir;
      }
      const parent = path.dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }
  throw new Error('Cannot locate repository root containing pnpm-workspace.yaml.');
}

const repoRoot = findRepoRoot();
const wordmark = readFileSync(path.join(repoRoot, 'apps/www/public/spore-wordmark.svg'), 'utf8');
const logo = `data:image/svg+xml;base64,${Buffer.from(wordmark).toString('base64')}`;

const growSource = readFileSync(path.join(repoRoot, 'apps/www/public/grow.sp'), 'utf8').trim();
const growSnippet = growSource
  .split('\n')
  .filter((line) => line.trim().length > 0)
  .map((line) => (line.startsWith('fn main()') ? `${line}  # => 42` : line))
  .join('\n');

const installSnippet =
  'curl -fsSL https://spore-lang.dev/install.sh | sh\nspore check grow.sp && spore run grow.sp';

export const OG_CARDS = {
  'www-en': {
    width: 1200,
    height: 630,
    badge: null,
    headline: 'Programs, specifications, and proofs in one language.',
    subline: 'Dependently typed · Pure vs. runtime arrows · Native & WebAssembly',
    lang: 'spore',
    code: growSnippet,
    footerLeft: 'spore-lang.dev',
    footerRight: 'Rust-like syntax · Machine-checked proofs',
  },
  'www-zh': {
    width: 1200,
    height: 630,
    badge: null,
    headline: '程序、规格与证明，用同一种语言写。',
    subline: '依值类型 · 纯计算与运行时显式隔离 · 原生机器码与 WebAssembly',
    lang: 'spore',
    code: growSnippet,
    footerLeft: 'spore-lang.dev/zh/',
    footerRight: '类型检查即验证证明',
  },
  'docs-en': {
    width: 1200,
    height: 630,
    badge: 'Docs',
    headline: 'Guides, language tour, and standard library reference.',
    subline: 'Learn how pure proofs (~=, ~~), typed holes (@{}), runtime arrows (~>), and Platforms work together.',
    lang: 'bash',
    code: installSnippet,
    footerLeft: 'docs.spore-lang.dev',
    footerRight: 'Official Spore Documentation',
  },
  'docs-zh': {
    width: 1200,
    height: 630,
    badge: '文档',
    headline: 'Spore 入门指南、语言教程与标准库参考。',
    subline: '从可运行示例出发，了解等式证明 (~= / ~~)、类型洞 (@{})、纯度隔离 (~>) 与平台契约。',
    lang: 'bash',
    code: installSnippet,
    footerLeft: 'docs.spore-lang.dev/zh/',
    footerRight: 'Spore 官方文档',
  },
  'github-spore': {
    width: 1280,
    height: 640,
    badge: 'spore-lang/spore',
    headline: 'Write programs, specs, and proofs in one language.',
    subline: 'Direct proof checking · Cubical paths · Typed holes · Cranelift & WASM',
    lang: 'spore',
    code: growSnippet,
    footerLeft: 'github.com/spore-lang/spore',
    footerRight: 'spore-lang.dev',
  },
};

/**
 * Render one of the canonical OG / social preview cards with Shiki syntax highlighting.
 */
export async function renderOgCard(id) {
  const card = OG_CARDS[id];
  if (!card) {
    throw new Error(`Unknown OG card id: ${id}`);
  }

  const codeBlock = await satoriCodeBlock({
    code: card.code,
    lang: card.lang,
    fontSize: 22,
    lineHeight: 1.45,
  });

  const text = [
    card.badge ?? '',
    'Research preview',
    card.headline,
    card.subline ?? '',
    card.code,
    card.footerLeft,
    card.footerRight,
  ].join(' ');

  const tree = {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: card.height === 640 ? '50px 72px' : '48px 72px',
        backgroundColor: '#f6f6f1',
        fontFamily: 'Spore Sans',
        color: '#0f2e1f',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: { display: 'flex', alignItems: 'center', gap: 28 },
                  children: [
                    { type: 'img', props: { src: logo, width: 204, height: 54 } },
                    card.badge
                      ? {
                          type: 'span',
                          props: {
                            style: {
                              fontSize: 24,
                              fontWeight: 700,
                              color: '#2d5d2b',
                              backgroundColor: '#e6f2dc',
                              border: '1.5px solid #9ab09b',
                              borderRadius: 999,
                              padding: '6px 18px',
                            },
                            children: card.badge,
                          },
                        }
                      : null,
                  ].filter(Boolean),
                },
              },
              {
                type: 'span',
                props: {
                  style: {
                    fontSize: 22,
                    fontFamily: 'Spore Mono',
                    color: '#47634f',
                  },
                  children: 'Research preview',
                },
              },
            ],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    fontSize: card.headline.length > 48 ? 44 : 50,
                    fontWeight: 700,
                    lineHeight: 1.2,
                    color: '#0f2e1f',
                  },
                  children: card.headline,
                },
              },
              card.subline
                ? {
                    type: 'div',
                    props: {
                      style: {
                        fontSize: 26,
                        lineHeight: 1.4,
                        color: '#244032',
                      },
                      children: card.subline,
                    },
                  }
                : null,
            ].filter(Boolean),
          },
        },
        codeBlock.element,
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '2px solid #bdcebc',
              paddingTop: 18,
              fontSize: 24,
              color: '#405f49',
            },
            children: [
              { type: 'span', props: { style: { fontFamily: 'Spore Mono' }, children: card.footerLeft } },
              { type: 'span', props: { children: card.footerRight } },
            ],
          },
        },
      ],
    },
  };

  const svg = await satori(tree, {
    width: card.width,
    height: card.height,
    fonts: await loadOgCardFonts(text),
  });
  const png = new Resvg(svg).render().asPng();

  return {
    svg,
    png,
    width: card.width,
    height: card.height,
    distinctColors: codeBlock.distinctColors,
    colors: codeBlock.colors,
  };
}
