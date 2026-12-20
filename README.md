# spore-lang.dev

Monorepo for the public Spore websites.

## Apps

- `apps/www` - `spore-lang.dev`, the primary public site and future product-facing pages, with route-based homepage locales and browser-language auto-detect on `/`.
- `apps/docs` - `docs.spore-lang.dev`, documentation, onboarding, and reference, with a manual language switcher.
- `apps/blog` - `blog.spore-lang.dev`, the official blog, using an AstroPaper-derived shell for Spore essays and draft series.
- `apps/overview` - a Chinese-language Vite app for exploring the language, Lab decisions and proof goals. The main site serves it at `/overview/`.

## Stack

- Astro
- Starlight
- AstroPaper
- pnpm
- `prek` for unified local and CI quality checks

## Commands

- `pnpm dev` - start all local app dev servers in parallel.
- `pnpm dev:www` - start the homepage and its linked overview app.
- `pnpm dev:docs` - start `apps/docs`.
- `pnpm dev:blog` - start `apps/blog`.
- `pnpm dev:overview` - start the standalone overview on port 5173. Use `pnpm dev` to follow the homepage link in development.
- `pnpm check:overview` and `pnpm build:overview` - type-check and build the standalone app in `apps/overview/dist`.
- `pnpm types` - regenerate ignored Worker binding/runtime types for the three Workers.
- `pnpm check` - regenerate Worker types and run static checks across all apps.
- `pnpm check:blog` - run static checks for `apps/blog`.
- `pnpm build` - build all sites in the workspace.
- `pnpm build:blog` - build `apps/blog`.
- `pnpm check:workers` - check the built Worker bundles and static assets without publishing. Run `pnpm build` first.
- `pnpm run ci` - run the workspace checks, build the sites and check the Worker bundles.
- `pnpm pre-commit` - run all configured hooks with `prek`.
- `pnpm pre-commit:install` - install local Git hooks.

### Overview content

Edit the Markdown in `apps/overview/src/data` and run `pnpm --dir apps/overview sync:lab` with Pandoc installed. Commit the generated `lab.json` alongside the source so builds and the clipboard use the same text without requiring Pandoc in CI. The app reuses the wordmark and portraits from `apps/www/public`.

## Deployment

Cloudflare Workers Builds checks the paths changed in each push. On `main`, it deploys the affected sites to their custom domains. On other branches, it uploads a preview version of each affected site without changing production traffic. Look for the preview links in the Cloudflare comments on the pull request. GitHub Actions runs validation only.

| Worker | Custom domains | Watch path | Build command |
| --- | --- | --- | --- |
| `spore-lang-www` | `spore-lang.dev`, `www.spore-lang.dev` | `apps/www/*`, `apps/overview/*` | `pnpm build:www` |
| `spore-lang-docs` | `docs.spore-lang.dev` | `apps/docs/*` | `pnpm build:docs` |
| `spore-lang-blog` | `blog.spore-lang.dev` | `apps/blog/*` | `pnpm build:blog` |

The www build writes the overview to `apps/www/dist/overview/` after Astro finishes. Add `apps/overview/*` to both www build triggers in Cloudflare when enabling this path; no fourth Worker is needed. All three Workers also watch `package.json`, `pnpm-lock.yaml` and `pnpm-workspace.yaml`. Editing a page under `apps/docs/src/` builds only the docs site. Updating the shared lockfile builds all three sites.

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
- Link checks run through the existing Lychee hook in both static CI and local `prek`, with the same pinned hook version, file selection and exclusions. CI and local commands pin prek to `0.5.9`.
- PR title and body validation runs as policy on PR updates, including edits, targeting `main`.
- Workflow prefixes describe triggers: `ci-` for push/PR/merge-group validation, `ce-` for scheduled/manual evaluation, `cd-` for delivery, and `policy-`/`automation-` for their event-driven tasks. No coverage or Sonar job is configured in this repository.
- `worker-configuration.d.ts` files are generated locally and ignored by Git.

### Fonts

Runtime webfonts are delivered from pinned jsDelivr package URLs so the sites can reuse pre-split CDN assets instead of shipping monolithic font files from this repository:

- UI: `Geist Variable` + `Source Han Sans SC VF`
- Code: `Maple Mono Normal NF CN` + `Iosevka`

For Chinese text, the current setup prefers pre-split CDN packages (especially `cn-fontsource-source-han-sans-sc-vf` and `maplemono-normal-nf-cn`) to reduce first-load font cost.

`apps/blog` OG image generation no longer depends on host system fonts. It subsets vendored `Source Han Sans SC` OTF assets during build so CI and local builds render the same glyph set deterministically.

## Repository standards

This repository follows the same baseline as sibling Spore repositories:

- GitHub Actions for static checks and site checks.
- `prek` as the unified hook runner.
- Vale, lychee, typos, TOML, YAML, and Markdown checks for docs quality.

## Current status

The homepage and docs site already have independent English/Simplified Chinese behavior, and the blog app now hosts the imported `vision`, `roadmap`, and `implementation` Spore draft series under `apps/blog/src/data/blog/zh/spore/`. Those blog drafts remain marked `draft: true`, so they stay private in production while remaining available for iterative writing in local development.
