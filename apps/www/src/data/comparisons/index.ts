import { homepagePathByLocale, type HomepageLocale } from '../homepage-content';
import { lean } from './lean';
import { fstar } from './fstar';
import { rust } from './rust';
import { blood } from './blood';
import { rattle } from './rattle';

export const comparisons = [lean, fstar, rust, blood, rattle];

export const locales = Object.keys(homepagePathByLocale) as HomepageLocale[];
export const comparePath = (locale: HomepageLocale) => homepagePathByLocale[locale] + 'compare/';
export const localeParam = (locale: HomepageLocale) => homepagePathByLocale[locale].split('/')[1] || undefined;
export const archivePath = (slug: string) => '/compare/examples/' + slug + '.zip';
