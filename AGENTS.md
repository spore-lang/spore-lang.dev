# Working on spore-lang.dev

- **Spore syntax highlighting in Astro & Markdown:** Always use `shared/syntax/shiki.mjs` (`<Code lang={spore} theme="night-owl" />` in Astro components; Starlight/AstroPaper Shiki configs in Markdown). Do not add unhighlighted `<pre><code>` blocks for static code samples.
- **Code inside Satori / SVG / PNG preview images:** Always render code blocks through `shared/syntax/highlight.mjs` (`satoriCodeBlock` / `tokenizeCode`) and vendored fonts in `shared/og/fonts.mjs` (never single-color text or host OS fonts).
- **OG & social cards:** `apps/www` and `apps/docs` generate `og-{en,zh}.png` at build time from `shared/og/cards.mjs` (never commit static `public/og-*.png` copies). Run `pnpm run render:social` to regenerate the `1280x640` GitHub social preview from the same pipeline.
- **Validation:** Run `pnpm check:syntax`, `pnpm run ci`, and `mise run check` before pushing.
