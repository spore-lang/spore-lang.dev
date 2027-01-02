import type { BuiltinLanguage, BuiltinTheme } from 'shiki';

export declare const SPORE_DARK_THEME: BuiltinTheme;
export declare const SPORE_LIGHT_THEME: BuiltinTheme;
export declare const SPORE_CODE_SURFACE: string;

export type HighlightLanguage = 'spore' | 'sp' | 'text' | 'plain' | BuiltinLanguage;

export interface TokenizedCode {
  lines: unknown[][];
  bg: string;
  fg: string;
  distinctColors: number;
  colors: string[];
}

export interface SatoriCodeBlockOptions {
  code: string;
  lang: HighlightLanguage;
  theme?: BuiltinTheme;
  fontSize?: number;
  lineHeight?: number;
  fontFamily?: string;
  backgroundColor?: string;
  borderColor?: string;
  padding?: string;
  borderRadius?: number;
}

export interface SatoriCodeBlockResult {
  element: Record<string, unknown>;
  distinctColors: number;
  colors: string[];
}

export declare function tokenizeCode(
  code: string,
  lang: HighlightLanguage,
  theme?: BuiltinTheme,
): Promise<TokenizedCode>;

export declare function satoriCodeBlock(
  options: SatoriCodeBlockOptions,
): Promise<SatoriCodeBlockResult>;
