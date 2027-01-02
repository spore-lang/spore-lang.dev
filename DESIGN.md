---
version: alpha
name: Spore
description: "Spore uses a warm botanical 2D hand-inked & editorial design system for spore-lang.dev. It pairs high-clarity developer information architecture with smooth non-pixelated 2D woodland clearing plates (`clearing.webp`, `clearing-mobile.webp`), the 60fps vector Canvas Orbit proof walkthrough, the `spore-five` character cast, rounded editorial surfaces matching the flagship videos, fixed-height scrollable workbenches, and legible modern typography."

sources:
  primary-reference: "Adapted from the MongoDB DESIGN.md structure for developer-site composition"
  wordmark: "apps/www/public/spore-wordmark.svg"
  browser-icon: "apps/www/public/favicon.svg"
  illustration: "apps/www/src/components/Orbit.astro"
  verification: "scripts/check-brand.mjs"

brand-keywords:
  - organic
  - collaborative
  - dependable
  - gentle
  - growth-oriented
  - developer-facing
  - light-first

colors:
  ink: "#0F2E1F"
  ink-soft: "#244032"
  olive: "#47634F"
  edge: "#355845"
  sage: "#7FA280"
  sprout: "#C7DEA6"
  sprout-bright: "#D0E889"
  sprout-vivid: "#D1ED56"
  canvas: "#F6F6F1"
  canvas-soft: "#FBFBF8"
  shell: "#F1EDE0"
  hairline: "#D4DCD0"
  hairline-strong: "#9AB09B"
  stone: "#ABAFA9"
  on-dark: "#F1F5E9"
  on-dark-soft: "#C9DBCC"
  forest: "#12271E"
  forest-panel: "#183428"
  forest-deep: "#0C1D16"
  forest-edge: "#355845"
  success: "#245936"
  success-soft: "#E6F2DC"
  warn: "#C44123"
  warn-soft: "#FBF0EA"
  focus-ring: "#7FA280"
  code-surface: "#0C1D16"
  code-ink: "#F1F5E9"

typography:
  hero-display:
    fontFamily: "Geist Variable, Source Han Sans SC VF, ui-sans-serif, system-ui, sans-serif"
    fontSize: 72px
    fontWeight: 650
    lineHeight: 1.02
    letterSpacing: -2px
  display-lg:
    fontFamily: "Geist Variable, Source Han Sans SC VF, ui-sans-serif, system-ui, sans-serif"
    fontSize: 56px
    fontWeight: 650
    lineHeight: 1.08
    letterSpacing: -1.5px
  heading-1:
    fontFamily: "Geist Variable, Source Han Sans SC VF, ui-sans-serif, system-ui, sans-serif"
    fontSize: 44px
    fontWeight: 650
    lineHeight: 1.12
    letterSpacing: -1px
  heading-2:
    fontFamily: "Geist Variable, Source Han Sans SC VF, ui-sans-serif, system-ui, sans-serif"
    fontSize: 32px
    fontWeight: 650
    lineHeight: 1.18
    letterSpacing: -0.5px
  heading-3:
    fontFamily: "Geist Variable, Source Han Sans SC VF, ui-sans-serif, system-ui, sans-serif"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.25
  heading-4:
    fontFamily: "Geist Variable, Source Han Sans SC VF, ui-sans-serif, system-ui, sans-serif"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
  body-lg:
    fontFamily: "Geist Variable, Source Han Sans SC VF, ui-sans-serif, system-ui, sans-serif"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.65
  body-md:
    fontFamily: "Geist Variable, Source Han Sans SC VF, ui-sans-serif, system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.65
  body-sm:
    fontFamily: "Geist Variable, Source Han Sans SC VF, ui-sans-serif, system-ui, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Geist Variable, Source Han Sans SC VF, ui-sans-serif, system-ui, sans-serif"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0.04em
  code-md:
    fontFamily: '"Maple Mono Normal NF CN", "Iosevka", "SFMono-Regular", ui-monospace, monospace'
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.6

rounded:
  xs: 6px
  sm: 8px
  md: 12px
  lg: 14px
  xl: 16px
  xxl: 24px
  full: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  section: 72px
  section-lg: 112px
  hero: 136px

shadows:
  card-light: "0 10px 28px rgba(15, 46, 31, 0.08)"
  card-dark: "0 14px 36px rgba(7, 17, 11, 0.42)"
  btn-soft: "0 4px 12px rgba(15, 46, 31, 0.08)"

components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-dark}"
    typography: "{typography.body-sm}"
    fontWeight: 600
    rounded: "{rounded.full}"
    padding: "10px 22px"
    border: "1px solid {colors.ink}"
  button-primary-hover:
    backgroundColor: "{colors.olive}"
    textColor: "{colors.on-dark}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    fontWeight: 600
    rounded: "{rounded.full}"
    padding: "10px 22px"
    border: "1px solid {colors.hairline-strong}"
  button-soft:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    fontWeight: 600
    rounded: "{rounded.full}"
    padding: "10px 22px"
    border: "1px solid transparent"
  card-base:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
    border: "1px solid {colors.hairline-strong}"
    boxShadow: "{shadows.card-light}"
  card-highlight:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
    border: "1px solid rgba(127, 162, 128, 0.4)"
  tag:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.olive}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "6px 10px"
  code-block:
    backgroundColor: "{colors.code-surface}"
    textColor: "{colors.code-ink}"
    typography: "{typography.code-md}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
    border: "1px solid rgba(199, 222, 166, 0.16)"
  text-input:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
    border: "1px solid {colors.hairline}"
  text-input-focus:
    border: "2px solid {colors.focus-ring}"

layout:
  content-width: "1120px"
  reading-width: "720px"
  docs-width: "1400px"
  grid-default: "repeat(auto-fit, minmax(260px, 1fr))"

apps:
  www:
    role: "Primary brand and product narrative surface"
    rules:
      - "Lead with the language story: hole -> seed point -> sprout -> Spore."
      - "Pair the compact hero wordmark, subtitle, and two action buttons (Install Spore + Copy agent prompt) over the smooth hand-painted clearing plates (`clearing.webp`, `clearing-mobile.webp`) with the animated vector Canvas Orbit sequence grounded on the mossy ledge."
      - "Place multi-tab installation methods (`#install`) and interactive S-P-O-R-E workbenches in fixed-height frames with internal scrollbars so switching tabs causes zero layout shift."
      - "Avoid pixelation across icons, borders, backgrounds, and illustrations."
  docs:
    role: "Reference and onboarding surface"
    rules:
      - "Reading clarity beats spectacle."
      - "Keep Starlight structure and navigation utility, then add Spore color and warmth through tokens, borders, and accents."
      - "Navigation, search, code blocks, tabs, and callouts should feel calm and legible, not glossy."
      - "Avoid large decorative hero moments on deep reference pages."
  blog:
    role: "Essay and roadmap surface"
    rules:
      - "Use an editorial rhythm: generous margins, warm backgrounds, strong headings, readable long-form paragraphs."
      - "Match the page frame to the selected appearance. Keep contrast high in code and diagrams."
      - "Treat the blog as thoughtful and reflective, not as a high-velocity news feed."

dos:
  - "Use warm cream and deep pine botanical surfaces as the default visual world."
  - "Pair smooth hand-painted 2D clearing backdrops and 60fps vector Canvas Orbit proof choreography with rounded 14px frames, crisp vector icons, Geist Variable prose, and Maple Mono code."
  - "Keep the Hero compact with two actions (Install Spore + Copy agent prompt) and place the full tabbed installer in a dedicated fixed-height `#install` workbench."
  - "Keep top navigation strictly to real pages (Docs, Blog, GitHub) so users never confuse in-page anchors with cross-site routes."
  - "Preserve bilingual parity across English and Simplified Chinese pages."
  - "Keep the Hole Orbit wordmark vector-crisp and use the smooth vector sprout for compact marks."

donts:
  - "Do not use pixelated UI borders, stepped corners, crispEdges icons, or image-rendering: pixelated sprites."
  - "Do not embed oversized multi-tab install boxes inside the Hero over the clearing sky."
  - "Do not resize interactive code frames when switching tabs, values, or modes; keep container heights fixed with internal scrollbars."
  - "Do not mix in-page section anchors into the sticky top navigation bar."
  - "Do not use neon green, cyber blue, or purple gradient AI cliches."
  - "Do not turn the mascot into the whole identity; the symbol and wordmark stay primary."
---

# Spore Design System

## Core feel

Spore should feel like a programming language that grows with intent. The brand is
soft without being childish, technical without becoming cold, and organic without
drifting into lifestyle marketing. Warm paper-like backgrounds, deep botanical
greens, smooth hand-inked 2D character linework, the sunny woodland clearing, and
a clear story about emergence from a hole into a complete, collaborative organism
establish the tone.

## Visual principles

1. **Growth over velocity.** Favor images and layouts that suggest unfolding,
   refinement, and maturity rather than hype, speed lines, or aggressive launch
   energy.
2. **Smooth 2D botanical craft.** Pair hand-inked 2D illustrations (`clearing`,
   `spore-five`, and the 60fps vector Canvas `Orbit`) with clean rounded containers
   (`14px` radius), pill controls, smooth vector icons, and razor-sharp Geist
   Variable + Maple Mono typography. Avoid pixelation everywhere.
3. **Calm, zero-shift interactivity.** The `#install` workbench and S-P-O-R-E
   code workbenches use fixed heights with quiet custom scrollbars so toggling
   tabs, values, or diagnostics never pushes content down the page.
4. **Unambiguous navigation.** The sticky top header links only to separate site
   pages (`Docs`, `Blog`, `GitHub`), while the in-page S-P-O-R-E anchor rail
   immediately below the hero provides clear, explicit section previews.

## Color usage

- **Canvas** starts with `{colors.canvas}` or `{colors.canvas-soft}` in light mode.
  Use deep pine (`{colors.forest}`) and the reversed wordmark with twilight meadow
  lighting for the dark homepage.
- **Ink** is the primary heading, nav, and CTA color.
- **Olive** and **sage** are support tones for section accents, icons, and
  highlighted borders.
- **Sprout** (`#D0E889` / `#D1ED56`) marks active controls and primary actions against
  deep pine.
- **Dark surfaces** connect the `#install` workbench, code workbenches, and verification
  contrast bands cleanly in both themes.

## Typography rules

- Use **Geist Variable** with Source Han Sans SC VF and local fallbacks for UI
  text. Prefer Maple Mono Normal NF CN for code.
- Use a monospace face only for code, terminals, hashes, command snippets, and
  structured technical labels.
- Headings should feel compact and intentional, with slight negative tracking on
  large display sizes.
- Body copy should remain relaxed and readable. Spore is concept-heavy; do not
  squeeze line height for visual drama.

## Marks and clear space

Use the supplied geometric wordmark at a total height of at least 24 CSS px.
Keep the pine letters (#0F2D20) and the lime dot (#B9D263) intact. The open
**o** leaves a place for the seed. The tight 4899 × 1295 viewBox includes
no padding. Keep at least half the lowercase height clear on every side,
or 500 / 4899 of the displayed width, including any neighboring border.

Use the original wordmark in the main site header and its reversed export on
dark backgrounds. Use the smooth vector sprout (`favicon.svg`) for browser tabs
and the compact marks on Docs and Blog. The organization avatar uses the open
**o** on pine. Keep the public site exports byte-identical in their own app
directories so a preview can build independently. Update all matching copies
together and run `pnpm check:brand`.

## Imagery and illustration

The hero uses the smooth hand-inked 2D woodland clearing (`clearing.webp` on
desktop, `clearing-mobile.webp` on narrow viewports) paired with the 60fps
smooth 2D painted-puppet Canvas `Orbit` compositor (`orbit-parts.webp` seven-part
cutout atlas animated in `Orbit.astro` following `pixel-kit/motion.mjs`) anchored
to the sunlit mossy cliff ledge. Orbit plays the five proof states (`signature`,
`implementation`, `property`, `proof`, `conflict`), showing the dashed hole with
pearl tucked in Orbit's leaf pouch, tossed with `+ 1`, mirrored for `~=`,
sprouting into two sunlit leaves on reflexivity, or halting with an extra
mismatched pearl and vermilion alert on `n + 2`.

Below the hero, the S-P-O-R-E cast reads Silk (signatures), Pip (purity),
Orbit (open holes), Ruler (refinement), and Etch (equality proofs), exported at
`512 × 512` smooth transparent WebP (`friends/*.webp`) alongside the five-character
lineup (`friends-lineup.webp`). Keep lighting warm, soft, and painterly—matching
the flagship video direction—with zero pixelation and zero glossy 3D chrome.

[Desktop and mobile reference](docs/spore-sites.webp) tracks layout across
1440 and 390 CSS px with docs and blog in sync. Check the live layouts before
updating reference screenshots.

- The mascot is approved as art direction for launch and storytelling moments.
- Prefer illustrations and diagrams that reinforce the brand story:
  `hole -> seed point -> sprout -> Spore`.
- Avoid generic stock developer imagery and abstract AI blobs.

## Shared component behavior

- **Buttons** are calm pill controls (`border-radius: 999px`) with gentle elevation
  and crisp light/dark contrast.
- **Workbenches** use smooth `14px` card frames with fixed container
  heights and internal scrollbars, paired with `1px` hairline editorial grids.
- **Code blocks** use deep pine contrast with Spore Shiki syntax highlighting.
- **Focus states** use high-contrast olive or sprout outlines anchored outside the
  element perimeter.

## Page patterns

### Shared header

On `apps/www`, keep the wordmark alone at the left. Group `Docs`, `Blog` and
`GitHub` at the right, followed by the language and appearance pickers. Keep
language comparisons in the footer resources. Avoid placing in-page section
`#anchors` in the top bar. On narrow screens, keep all three destinations
visible and touch targets at least 44 px tall.

### Homepage (`apps/www`)

- Pair the hero wordmark, two primary actions (`Install Spore` and `Copy agent prompt`),
  and the clearing + animated 2D cutout-puppet Canvas `Orbit` + `GrowProof` speech
  walkthrough, followed immediately by the S-P-O-R-E five-mascot overview rail.
- Keep the hero sublead on the headline's one idea: programs, specifications, and
  proofs in one language. Platform details belong in Pip's feature.
- Follow the rail with `ProofLine`: one thick line through program, specification,
  proof, and run. Writing `n + 2` breaks it at the proof.
- Present the dedicated fixed-height `#install` workbench (`Shell script`, `uv`,
  `Archives`, `Agent prompt`).
- Introduce the friends with the five-character lineup, then keep **S-P-O-R-E** order:
  Silk beside Pip, Orbit across the full width, Ruler beside Etch. The pairs share
  `FriendFeature`, with fixed-height, internally scrollable workbenches.
- Keep the full `grow` example in Orbit's band. Draw `@{}` as a dashed slot. The
  candidate that fits settles in it, and the one that does not bounces out.
- Close with the verification boundary pipeline, one sentence linking to the language
  comparison, and the pick-your-path index.

### Docs (`apps/docs`)

- Use the design system to warm up Starlight, not to fight it.
- Navigation chrome stays simple and functional.
- Callouts, code tabs, tables, and sidebars should inherit Spore greens and warm
  surfaces, but reference content still comes first.

### Blog (`apps/blog`)

- Blog pages should feel more editorial than the docs, with wider breathing room
  and stronger article typography.
- Use brand color sparingly around headings, metadata, separators, and inline
  labels.
- Draft essays and roadmap pieces should still look like part of the same family as
  the homepage and docs.

## Explicit anti-patterns

- No blue-purple gradient hero backgrounds.
- No black-on-black default shell for the main site.
- No pixelated sprites, stepped pixel shadows, or crisp-edge icons.
- No layout-jumping variable-height tabs or accordion reveals in interactive workbenches.
- No retail-style over-branding where every surface becomes a badge, sticker, or
  promotional tile.

## Implementation note for AI agents

When asked to design or restyle `spore-lang.dev`, prefer this document over any
single external brand imitation. If you need a structural starting point, think
"MongoDB-style developer information architecture" translated into the Spore brand
board's warm cream, plant-green, growth-oriented smooth 2D visual language.
