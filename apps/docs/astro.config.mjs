// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import spore from '../../shared/syntax/shiki.mjs';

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
      expressiveCode: {
        shiki: {
          langs: [spore],
        },
      },
      sidebar: [
        'getting-started',
        'language',
        'tooling',
        'applications',
        'platforms',
        {
          label: 'Runtime primitives (~>)',
          translations: { 'zh-CN': '~> 内核原语' },
          items: [
            'runtime-primitives',
            'runtime-primitives/purity-boundary',
            'runtime-primitives/ref',
            'runtime-primitives/host-handle-and-extern',
            'runtime-primitives/task-runtime',
            'runtime-primitives/design-comparisons',
          ],
        },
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
            'reference/control-exit',
            'reference/memory-and-bytes',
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
          tag: 'meta',
          attrs: {
            property: 'og:image',
            content: 'https://docs.spore-lang.dev/og-en.png',
          },
        },
        {
          tag: 'meta',
          attrs: {
            property: 'og:image:width',
            content: '1200',
          },
        },
        {
          tag: 'meta',
          attrs: {
            property: 'og:image:height',
            content: '630',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'twitter:card',
            content: 'summary_large_image',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'twitter:image',
            content: 'https://docs.spore-lang.dev/og-en.png',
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
  vite: {
    optimizeDeps: {
      exclude: ['@resvg/resvg-js'],
    },
  },
});
