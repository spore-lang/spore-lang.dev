import type { HomepageLocale } from '../homepage-content';

export const text = (en: string, zh: string) => ({ en, 'zh-CN': zh });
type Text = Record<HomepageLocale, string>;

// Keep the test snapshot independent of the installer's moving default.
export const sporeVersion = '0.0.1-alpha.4';
export const sporeTag = 'v' + sporeVersion;

export interface Comparison {
  slug: string;
  language: string;
  version: string;
  portrait: 'etch' | 'ruler' | 'silk' | 'pip' | 'orbit';
  evidence: 'paired' | 'documented';
  topic: Text;
  shared: Text;
  difference: Text;
  examples: {
    question: Text;
    setup: Text;
    pair: [Sample, Sample];
  }[];
  observations: { title: Text; body: Text }[];
  limit: Text;
  choosePeer: Text;
  chooseSpore: Text;
  checks: [command: string, expected: 'pass' | 'reject', result?: string][];
  references: [title: Text, url: string][];
}

interface Sample {
  language: string;
  file: string;
  excerpt?: [number, number];
  quotation?: string;
  explanation: Text;
}
