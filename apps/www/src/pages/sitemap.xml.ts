import type { APIContext } from 'astro';
import { comparisons, comparePath, locales } from '../data/comparisons';
import { useCaseRoute, useCases } from '../data/comparisons/use-cases';
import { homepagePathByLocale } from '../data/homepage-content';

export function GET({ site }: APIContext) {
  const pages = locales.flatMap(locale => [
    homepagePathByLocale[locale],
    homepagePathByLocale[locale] + 'playground/',
    comparePath(locale),
    ...useCases.map(({ slug }) => homepagePathByLocale[locale] + useCaseRoute(slug)),
    ...comparisons.map(({ slug }) => comparePath(locale) + slug + '/'),
  ]);
  const urls = pages.map(path => '<url><loc>' + new URL(path, site).href + '</loc></url>');
  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
  ].join('\n'), { headers: { 'Content-Type': 'application/xml' } });
}
