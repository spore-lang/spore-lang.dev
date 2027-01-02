import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, HighlightStyle, indentUnit, StreamLanguage, syntaxHighlighting } from '@codemirror/language';
import { EditorState, StateEffect, StateField } from '@codemirror/state';
import { Decoration, EditorView, keymap, lineNumbers } from '@codemirror/view';
import { tags } from '@lezer/highlight';
import { initial, sandbox } from './shipping.mjs';
import grammar from '../../../../shared/syntax/spore.tmLanguage.json';

export type Mode = 'shipping' | 'sandbox';

const rules = grammar.repository;
const match = (rule: string) => new RegExp('^(?:' + rule + ')', 'u');
const keyword = match(rules.keyword.match);
const number = match(rules.number.match);
const operator = match(rules.operator.match);
const hole = match(rules.hole.match);

const spore = StreamLanguage.define<{ depth: number }>({
  startState: () => ({ depth: 0 }),
  token(stream, state) {
    if (stream.eatSpace()) return null;
    if (stream.match('#')) { stream.skipToEnd(); return 'comment'; }
    if (stream.match(/^"(?:[^"\\]|\\.)*"?/)) return 'string';
    if (stream.match(keyword)) return 'keyword';
    if (stream.match(hole)) return 'invalid';
    if (stream.match(number)) return 'number';
    if (stream.match(operator)) return 'operator';
    if (stream.match(/^(?:true|false)\b/)) return 'bool';
    if (stream.match(/^[\p{L}_][\p{L}\p{N}_]*/u)) {
      if (/^\p{Lu}/u.test(stream.current())) return 'typeName';
      return stream.match(/^\s*\(/, false) ? 'variableName.function' : 'variableName';
    }
    const next = stream.next();
    if (next === '{') state.depth++;
    if (next === '}') state.depth = Math.max(0, state.depth - 1);
    return null;
  },
  indent: (state, text, context) =>
    Math.max(0, state.depth - (text.startsWith('}') ? 1 : 0)) * context.unit,
  languageData: { commentTokens: { line: '#' } },
});

const colors = HighlightStyle.define([
  { tag: tags.keyword, color: '#d9adf3' },
  { tag: tags.typeName, color: '#81dfcf' },
  { tag: tags.function(tags.variableName), color: '#a8d3ff' },
  { tag: [tags.number, tags.bool], color: '#ffc18b' },
  { tag: tags.string, color: '#d0e889' },
  { tag: tags.comment, color: '#a7bdae', fontStyle: 'italic' },
  { tag: tags.operator, color: '#c4d7cb' },
  { tag: tags.invalid, color: '#ffab99', textDecoration: 'underline' },
]);

export const markError = StateEffect.define<number | null>();
const errors = StateField.define({
  create: () => Decoration.none,
  update(value, tx) {
    if (tx.docChanged) return Decoration.none;
    for (const effect of tx.effects) {
      if (effect.is(markError)) {
        if (effect.value === null) return Decoration.none;
        const line = tx.state.doc.lineAt(effect.value);
        return Decoration.set([Decoration.line({ class: 'problem' }).range(line.from)]);
      }
    }
    return value;
  },
  provide: field => EditorView.decorations.from(field),
});

export function editor(parent: HTMLElement, changed: () => void, run: () => void) {
  const extensions = [
    lineNumbers(), history(), errors, bracketMatching(), EditorView.lineWrapping,
    indentUnit.of('    '), spore, syntaxHighlighting(colors),
    keymap.of([{ key: 'Mod-Enter', run: () => { run(); return true; } },
      indentWithTab, ...defaultKeymap, ...historyKeymap]),
    EditorView.contentAttributes.of({
      'aria-label': parent.dataset.label!, 'aria-describedby': 'editor-help',
      spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off',
    }),
    EditorView.updateListener.of(update => { if (update.docChanged) changed(); }),
    EditorView.theme({}, { dark: true }),
  ];
  const documents = {
    shipping: EditorState.create({ doc: initial, extensions }),
    sandbox: EditorState.create({ doc: sandbox, extensions }),
  };
  parent.replaceChildren();
  const view = new EditorView({ state: documents.shipping, parent });

  function replace(code: string) {
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: code },
      selection: { anchor: 0 }, scrollIntoView: true,
    });
  }

  function switchTo(from: Mode, to: Mode) {
    documents[from] = view.state;
    view.setState(documents[to]);
  }

  return { view, replace, switchTo };
}
