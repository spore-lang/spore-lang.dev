// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://docs.spore-lang.dev',
  redirects: {
    '/': 'https://spore-lang.dev/',
    '/zh/': 'https://spore-lang.dev/zh/',
  },
  integrations: [
    starlight({
      title: {
        en: 'Spore Docs',
        'zh-CN': 'Spore 文档',
      },
      description: 'Official documentation and learning material for the Spore programming language.',
      tagline: 'Reference, onboarding, and tutorials for Spore.',
      editLink: {
        baseUrl: 'https://github.com/spore-lang/spore-lang.dev/edit/main/apps/docs/',
      },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/spore-lang/spore-lang.dev',
        },
      ],
      locales: {
        root: {
          label: 'English',
          lang: 'en',
        },
        zh: {
          label: '简体中文',
          lang: 'zh-CN',
        },
      },
      defaultLocale: 'root',
      sidebar: [
        'getting-started',
        'language',
        'tooling',
        'applications',
        'platforms',
        {
          label: 'Reference',
          translations: { 'zh-CN': '参考' },
          items: [
            'reference',
            {
              label: 'Standard library',
              translations: { 'zh-CN': '标准库' },
              items: [{ autogenerate: { directory: 'reference/stdlib' } }],
            },
            'reference/implementation-status',
            'reference/subtype-relations',
            'reference/docstrings-i18n',
          ],
        },
      ],
      head: [
        {
          tag: 'link',
          attrs: {
            rel: 'preconnect',
            href: 'https://cdn.jsdelivr.net',
            crossorigin: 'anonymous',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'dns-prefetch',
            href: 'https://cdn.jsdelivr.net',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://cdn.jsdelivr.net/npm/@fontsource-variable/geist@5.2.8/wght.css',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://cdn.jsdelivr.net/npm/cn-fontsource-source-han-sans-sc-vf@1.0.10/font.css',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://cdn.jsdelivr.net/npm/maplemono-normal-nf-cn@1.0.0/regular.css',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://cdn.jsdelivr.net/npm/maplemono-normal-nf-cn@1.0.0/italic.css',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://cdn.jsdelivr.net/npm/@fontsource/iosevka@5.2.5/latin-400.css',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://cdn.jsdelivr.net/npm/@fontsource/iosevka@5.2.5/latin-400-italic.css',
          },
        },
      ],
      customCss: ['./src/styles/fonts.css', './src/styles/brand.css'],
      components: {
        Header: './src/components/Header.astro',
        ThemeProvider: '../../shared/preferences/Head.astro',
        MobileMenuFooter: '@astrojs/starlight/components/SocialIcons.astro',
      },
      credits: false,
    }),
  ],
});
