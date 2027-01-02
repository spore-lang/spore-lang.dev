import { homepagePathByLocale, type HomepageLocale } from '../homepage-content';
import { rust } from './rust';
import { roc } from './roc';
import { koka } from './koka';
import { rattle } from './rattle';
import { bend } from './bend';
import { fstar } from './fstar';
import { moonbit } from './moonbit';
import { agda } from './agda';
import { lean } from './lean';

export const comparisons = [rust, roc, koka, rattle, bend, fstar, moonbit, agda, lean];

export const locales = Object.keys(homepagePathByLocale) as HomepageLocale[];
export const comparePath = (locale: HomepageLocale) => homepagePathByLocale[locale] + 'compare/';
export const localeParam = (locale: HomepageLocale) => homepagePathByLocale[locale].split('/')[1] || undefined;
export const archivePath = (slug: string) => '/compare/examples/' + slug + '.zip';
