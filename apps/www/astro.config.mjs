// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://spore-lang.dev',
  vite: {
    optimizeDeps: {
      exclude: ['@resvg/resvg-js'],
    },
  },
});
