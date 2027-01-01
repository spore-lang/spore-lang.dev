// Synced from spore-lang/hypha (grammars/textmate/syntaxes/spore.tmLanguage.json).
// Source revision: ca2f81dbc2edc270d258d85640bef36e9b6271c8 (PR #4).
import grammar from './spore.tmLanguage.json' with { type: 'json' };

export const spore = {
  ...grammar,
  name: 'spore',
  displayName: 'Spore',
  aliases: ['sp'],
};

export default spore;
