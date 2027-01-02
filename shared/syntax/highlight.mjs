import { createHighlighter } from 'shiki';
import spore from './shiki.mjs';

export const SPORE_DARK_THEME = 'night-owl';
export const SPORE_LIGHT_THEME = 'min-light';
export const SPORE_CODE_SURFACE = '#0c1d16';

let highlighterPromise;

function getHighlighter() {
  return (highlighterPromise ??= createHighlighter({
    themes: [SPORE_DARK_THEME, SPORE_LIGHT_THEME],
    langs: [spore, 'bash', 'toml'],
  }));
}

/**
 * Tokenize a code snippet with the shared Spore / Shiki highlighter and refuse
 * to accept multi-token non-plain snippets that collapse to monochrome output.
 */
export async function tokenizeCode(code, lang, theme = SPORE_DARK_THEME) {
  const hl = await getHighlighter();
  if (
    lang !== 'text' &&
    lang !== 'plain' &&
    lang !== 'spore' &&
    lang !== 'sp' &&
    !hl.getLoadedLanguages().includes(lang)
  ) {
    await hl.loadLanguage(lang);
  }

  const result = hl.codeToTokens(code, { lang, theme });
  const colors = new Set();
  const nonEmptyTokens = [];

  for (const line of result.tokens) {
    for (const token of line) {
      if (token.content.trim().length > 0) {
        nonEmptyTokens.push(token);
        if (token.color) {
          colors.add(token.color.toLowerCase());
        }
      }
    }
  }

  const nonWsChars = code.replace(/\s+/g, '').length;
  const minColors =
    (lang === 'spore' || lang === 'sp' || lang === 'bash') && nonWsChars >= 15 ? 3 : 2;

  if (
    lang !== 'text' &&
    lang !== 'plain' &&
    nonEmptyTokens.length >= 2 &&
    colors.size < minColors
  ) {
    throw new Error(
      `Refusing to render unhighlighted ${lang} code block (${colors.size} color(s) found; expected >= ${minColors}).`,
    );
  }

  return {
    lines: result.tokens,
    bg: result.bg ?? SPORE_CODE_SURFACE,
    fg: result.fg ?? '#f1f5e9',
    distinctColors: colors.size,
    colors: [...colors],
  };
}

/**
 * Build a Satori-compatible highlighted code box using Shiki tokens.
 */
export async function satoriCodeBlock({
  code,
  lang,
  theme = SPORE_DARK_THEME,
  fontSize = 21,
  lineHeight = 1.45,
  fontFamily = 'Spore Mono',
  backgroundColor = SPORE_CODE_SURFACE,
  borderColor = '#355845',
  padding = '22px 28px',
  borderRadius = 16,
}) {
  const { lines, fg, distinctColors, colors } = await tokenizeCode(code, lang, theme);

  const element = {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        backgroundColor,
        border: `1.5px solid ${borderColor}`,
        borderRadius,
        padding,
        fontFamily,
        fontSize,
        lineHeight,
        color: fg,
      },
      children: lines.map((line) => ({
        type: 'div',
        props: {
          style: {
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'nowrap',
            whiteSpace: 'pre',
          },
          children:
            line.length === 0
              ? [{ type: 'span', props: { children: '\u00A0' } }]
              : line.map((token) => ({
                  type: 'span',
                  props: {
                    style: {
                      color: token.color || fg,
                      fontStyle: (token.fontStyle ?? 0) & 1 ? 'italic' : 'normal',
                      fontWeight: (token.fontStyle ?? 0) & 2 ? 700 : 400,
                      whiteSpace: 'pre',
                    },
                    children: token.content,
                  },
                })),
        },
      })),
    },
  };

  return { element, distinctColors, colors };
}
