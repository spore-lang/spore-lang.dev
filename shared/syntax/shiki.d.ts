export interface SporeShikiLanguage {
  name: 'spore';
  displayName: string;
  scopeName: 'source.spore';
  aliases: string[];
  fileTypes: string[];
  patterns: Array<{ include: string }>;
  repository: Record<string, any>;
}

export const spore: SporeShikiLanguage;
export default spore;
