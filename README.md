# spore-lang.dev

Monorepo for the public Spore websites.

## Apps

- `apps/www` - `spore-lang.dev`, the primary public site and future product-facing pages, with route-based homepage locales and browser-language auto-detect on `/`.
- `apps/docs` - `docs.spore-lang.dev`, documentation, onboarding, and reference, with English and Simplified Chinese guides. The docs roots return to the localized homepage; link directly to `/getting-started/` or `/zh/getting-started/` to start reading.
- `apps/blog` - `blog.spore-lang.dev`, the official blog, using an AstroPaper-derived shell for Spore essays and draft series.

## Stack

- Astro
- Starlight
- AstroPaper
- pnpm
- `prek` for unified local and CI quality checks

## Commands

The main site builds the [browser playground](apps/www/playground/README.md) with Rust 1.95 or later. Run `rustup target add wasm32-unknown-unknown` once before building or developing `apps/www`. Visitors need only a browser.

- `pnpm dev` - start all local app dev servers in parallel.
- `pnpm dev:www` - start `apps/www`.
- `pnpm playground:report --links organic` - print tagged links for each channel. See the playground guide for paid placements and conversion reports.
- `pnpm dev:docs` - start `apps/docs`.
- `pnpm dev:blog` - start `apps/blog`.
- `pnpm types` - regenerate ignored Worker binding/runtime types for all apps.
- `pnpm check` - check branding, syntax highlighting, and onboarding, regenerate Worker types and run Astro static checks across all apps.
- `pnpm check:syntax` - verify Spore/bash Shiki tokenization, OG card highlighting, and Astro `<pre><code>` usage.
- `pnpm run render:social` - render the `1280x640` GitHub social preview PNG using the shared OG renderer.
- `pnpm check:onboarding` - compare both getting started guides and agent prompts with the pinned installer and complete example.
- `pnpm check:blog` - run static checks for `apps/blog`.
- `pnpm build` - build all sites in the workspace.
- `pnpm build:blog` - build `apps/blog`.
- `pnpm check:workers` - check the built Worker bundles and static assets without publishing. Run `pnpm build` first.
- `pnpm run ci` - run the workspace checks, build the sites and check the Worker bundles.
- `pnpm pre-commit` - run all configured hooks with `prek`.
- `pnpm pre-commit:install` - install local Git hooks.

## Deployment

Cloudflare Workers Builds checks the paths changed in each push. On `main`, it deploys the affected sites to their custom domains. On other branches, it uploads a preview version of each affected site without changing production traffic. Look for the preview links in the Cloudflare comments on the pull request. GitHub Actions runs validation only.

| Worker | Custom domains | Watch path | Build command |
| --- | --- | --- | --- |
| `spore-lang-www` | `spore-lang.dev`, `www.spore-lang.dev` | `apps/www/*` | `pnpm build:www` |
| `spore-lang-docs` | `docs.spore-lang.dev` | `apps/docs/*` | `pnpm build:docs` |
| `spore-lang-blog` | `blog.spore-lang.dev` | `apps/blog/*` | `pnpm build:blog` |

All three Workers also watch `shared/preferences/*`, `package.json`, `pnpm-lock.yaml` and `pnpm-workspace.yaml`. Editing a page under `apps/docs/src/` builds only the docs site. Updating a preference control or the shared lockfile builds all three sites.

### Workers Builds settings

Cloudflare stores the Git connection, watch paths and build commands for each Worker. To restore a connection, select the existing Worker in **Workers & Pages**, open **Settings → Builds** and connect `spore-lang/spore-lang.dev`. Use the repository root (`/`), production branch `main`, `NODE_VERSION=22` and the app's build command above. The root `package.json` pins pnpm. Keep the build token in Cloudflare.

Use the same build command and watch paths for both triggers. Replace `<app>` with `www`, `docs` or `blog`.

| Branch filter | Command after the build |
| --- | --- |
| Include `main` | `pnpm exec wrangler deploy --config apps/<app>/wrangler.jsonc` |
| Include `*`, exclude `main` | `pnpm exec wrangler versions upload --config apps/<app>/wrangler.jsonc` |

For a new connection, append `--dry-run` to the production command for the first build. Check the revision and assets in the build log before removing that flag.

Enable Version URLs on each Worker. The Wrangler files set `preview_urls` to `true` and keep `workers_dev` off, so reviewers can open public version links while production stays on the custom domains.

### Validate or deploy locally

Run `pnpm run ci` to check all three sites without Cloudflare credentials. The last step, `pnpm check:workers`, runs Wrangler with `--dry-run` on the existing build output. It checks packaging only. To verify a live release, compare the commit and version in the Worker's build history with its active deployment, then open the matching domain.

Manual releases require an authenticated Wrangler session. From the repository root, use `pnpm run deploy:docs` to build and publish the docs site. Replace `docs` with `www` or `blog` for the other sites. Use `pnpm run deploy` to publish all three in sequence. The explicit `run` selects the project script because pnpm has a built-in `deploy` command.

To upload a version without changing production traffic, build the app first. For example, run `pnpm build:docs` followed by `pnpm versions:docs`.

### GitHub Actions

- The `workspace` job runs `pnpm check`, `pnpm build` and `pnpm check:workers` once each. Static CI runs the remaining local hooks, including Lychee, skipping only `pnpm-check`.
- CI runs on pushes to `main`, PRs targeting `main`, and merge groups targeting `main`. The PR branch filter applies to the event's base branch.
- Link checks run through the existing Lychee hook in both static CI and local `prek`, with the same pinned hook version, file selection and exclusions.
- PR title and body validation runs as policy on PR updates, including edits, targeting `main`.
- Workflow prefixes describe triggers: `ci-` for push/PR/merge-group validation, `ce-` for scheduled/manual evaluation, `cd-` for delivery, and `policy-`/`automation-` for their event-driven tasks. No coverage or Sonar job is configured in this repository.
- `worker-configuration.d.ts` files are generated locally and ignored by Git.

### Fonts

Runtime webfonts are delivered from pinned jsDelivr package URLs so the sites can reuse pre-split CDN assets instead of shipping monolithic font files from this repository:

- UI: `Geist Variable` + `Source Han Sans SC VF`
- Code: `Maple Mono Normal NF CN` + `Iosevka`

The homepage and docs share `shared/preferences/fonts.css`. They use local fonts for Chinese and request only Latin UI and ASCII code subsets from the CDN. The blog also loads pre-split Chinese webfonts.

`apps/blog`, `apps/www`, and `apps/docs` OG image generation no longer depends on host system fonts. They subset vendored `Source Han Sans SC` and `Iosevka` assets via `shared/og/fonts.mjs` during build so CI and local builds render identical glyphs and Shiki token colors deterministically.

### Syntax highlighting and OG cards

- Markdown and Astro `<Code>` blocks use `shared/syntax/shiki.mjs` (synced from `spore-lang/hypha`).
- Satori OG cards and scripts use `shared/syntax/highlight.mjs` (`satoriCodeBlock`) and `shared/og/cards.mjs`, compiled into `og-en.png` and `og-zh.png` at build time for `www` and `docs`.
- `pnpm check:syntax` enforces token-color diversity on Spore/bash snippets and rejects unhighlighted `<pre><code>` blocks in Astro templates.

## Repository standards

This repository follows the same baseline as sibling Spore repositories:

- GitHub Actions for static checks and site checks.
- `prek` as the unified hook runner.
- Vale, lychee, typos, TOML, YAML, and Markdown checks for docs quality.

## Site preferences and onboarding

All three headers use the language and appearance controls in `shared/preferences`. A manual choice applies across the Spore domains via first-party cookies. Local builds and Worker preview URLs remember choices only on their own origin. Explicit translated paths still work. Only the homepage checks the browser language on a first visit to `/`.

When upgrading Spore, update `apps/www/src/data/release.mjs`, copy the tagged `examples/grow.sp` into `apps/www/public/` and update both translations of the getting started, language, tooling, application and platform guides. Check the example lockfiles against the matching platform version. Check that the release includes all three binary archives and the skill files named in the prompts. Run `pnpm check:onboarding` and try both installation methods in clean directories. The downloaded program should pass `spore check` and print `42` when run.

## Where to edit documentation

Keep installation, application and platform guides in both languages under `apps/docs/src/content/docs/`. Link to tagged examples for released behavior. The [compiler repository](https://github.com/spore-lang/spore) owns executable examples, CLI protocols, development and release procedures. The [specification](https://github.com/spore-lang/spore-spec) owns language rules, conformance cases and Agda models.

### Refresh the standard library

Run `node scripts/sync-stdlib.mjs /path/to/spore` with the verified release binary matching `apps/www/src/data/release.mjs`. This reads one bilingual `spore doc` export and rewrites the four module pages in each language under `reference/stdlib/`. Commit them together so the site builds without a compiler or network access to the release. Keep the hand-written overview in each `index.md`. Fix signatures, docstrings and translations in the [standard library](https://github.com/spore-lang/spore/tree/main/stdlib), not in generated Markdown.

## Blog posts

Published bilingual blog essays live under `apps/blog/src/data/blog/` (`en`) and `apps/blog/src/data/blog/zh/` (`zh`). Mark work-in-progress posts `draft: true` while drafting locally so they remain hidden in production builds.
