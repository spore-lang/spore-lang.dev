export type OgCardId = 'www-en' | 'www-zh' | 'docs-en' | 'docs-zh' | 'github-spore';

export interface RenderedOgCard {
  svg: string;
  png: Uint8Array;
  width: number;
  height: number;
  distinctColors: number;
  colors: string[];
}

export declare const OG_CARDS: Record<
  OgCardId,
  {
    width: number;
    height: number;
    badge: string | null;
    headline: string;
    subline: string;
    lang: string;
    code: string;
    footerLeft: string;
    footerRight: string;
  }
>;

export declare function renderOgCard(id: OgCardId): Promise<RenderedOgCard>;
