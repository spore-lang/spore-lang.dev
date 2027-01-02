import type { HomepageLocale } from '../homepage-content';

export const text = (en: string, zh: string) => ({ en, 'zh-CN': zh });
export type Text = Record<HomepageLocale, string>;

export type Reference = [title: Text, url: string];

// Pin source links to the examples included in the downloads.
export const exampleRevision = 'b25929f257b56bd0bb4c0d54a86b7eb5c2e36994';
export const semantics = 'https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md';

export interface Comparison {
  slug: string;
  language: string;
  portrait: 'etch' | 'ruler' | 'silk' | 'pip' | 'orbit';
  topic: Text;
  shared: Text;
  difference: Text;
  examples: {
    question: Text;
    setup: Text;
    illustration?: 'tile-split';
    pair: [Sample, Sample];
  }[];
  design: { title: Text; body: Text };
  playground?: Text;
  choosePeer: Text;
  chooseSpore: Text;
  instructions: Text;
  references: Reference[];
}

interface Sample {
  language: string;
  file: string;
  excerpt?: [number, number];
  highlight: number;
  quotation?: string;
  explanation: Text;
  execution?: Text;
}
