---
version: alpha
name: Spore
description: "Spore uses a warm botanical pixel-craft design system for spore-lang.dev. It combines high-clarity developer information architecture with the 2026.12.27 Spore pixel cast and D2 brand palette: warm cream canvases, layered pine greens, stepped pixel-corner frames, crisp geometric vector wordmark, and legible modern typography."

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
  edge: "#335236"
  sage: "#86A883"
  sprout: "#C7DEA6"
  sprout-bright: "#D0E889"
  canvas: "#F6F6F1"
  canvas-soft: "#FBFBF8"
  shell: "#F1EDE0"
  hairline: "#CAD4C4"
  hairline-strong: "#92AA93"
  stone: "#ABAFA9"
  on-dark: "#F1F5E9"
  on-dark-soft: "#C9DBCC"
  forest: "#14251C"
  forest-panel: "#193227"
  forest-deep: "#0E1E17"
  forest-edge: "#3D5D49"
  success: "#245936"
  success-soft: "#E6F2DC"
  warn: "#A83E20"
  warn-soft: "#FBF0EA"
  focus-ring: "#86A883"
  code-surface: "#0E1E17"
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
  none: 0px
  xs: 0px
  sm: 0px
  md: 0px
  lg: 0px
  xl: 0px
  xxl: 0px
  full: 0px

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
  pixel-frame: "0 -2px var(--px-bg), 0 2px var(--px-bg), 2px 0 var(--px-bg), -2px 0 var(--px-bg), 0 -4px var(--px-edge), 4px 0 var(--px-edge), -4px 0 var(--px-edge), 0 4px var(--px-edge), 2px 2px var(--px-edge), 2px -2px var(--px-edge), -2px 2px var(--px-edge), -2px -2px var(--px-edge), 0 7px var(--px-shadow)"
  pixel-btn: "0 -2px var(--px-bg), 0 2px var(--px-bg), 2px 0 var(--px-bg), -2px 0 var(--px-bg), 0 -4px var(--px-edge), 4px 0 var(--px-edge), -4px 0 var(--px-edge), 0 4px var(--px-edge), 2px 2px var(--px-edge), 2px -2px var(--px-edge), -2px 2px var(--px-edge), -2px -2px var(--px-edge)"

components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-dark}"
    typography: "{typography.body-sm}"
    fontWeight: 600
    rounded: "{rounded.full}"
    padding: "12px 20px"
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
    padding: "12px 20px"
    border: "1px solid {colors.hairline}"
  button-soft:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    fontWeight: 600
    rounded: "{rounded.full}"
    padding: "12px 20px"
    border: "1px solid transparent"
  card-base:
    backgroundColor: "{colors.canvas-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "{spacing.xl}"
    border: "1px solid {colors.hairline}"
    boxShadow: "{shadows.soft-card}"
  card-highlight:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "{spacing.xl}"
    border: "1px solid rgba(139, 168, 136, 0.35)"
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
    rounded: "{rounded.lg}"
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
      - "Use large warm hero surfaces, restrained copy blocks, and a few strong calls to action."
      - "Show growth metaphors through illustration, silhouette, sequence, or diagram, not through stock photos."
      - "Use cream in light mode and deep pine in dark mode. Keep the same clearing, pixel cast and proof sequence in both."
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
  - "Use warm cream and plant-green surfaces as the default visual world."
  - "Pair stepped pixel frames, crisp 16x16 pixel icons, and pixelated lossless sprites with crisp Geist Variable prose and Maple Mono code."
  - "Structure the homepage around the five S-P-O-R-E companions and verified compiler workbenches."
  - "Write concise, confident product copy with gentle warmth."
  - "Preserve bilingual parity across English and Simplified Chinese pages."
  - "Keep the Hole Orbit wordmark vector-crisp and use the pixel sprout for compact marks."

donts:
  - "Do not use neon green, cyber blue, or purple gradient AI cliches."
  - "Do not make the homepage feel like cloud infrastructure, security software, or crypto."
  - "Follow the system appearance until the visitor selects light or dark."
  - "Do not use glassmorphism, heavy blur cards, or noisy mesh gradients."
  - "Do not over-animate. Motion should feel like unfolding, sprouting, or settling."
  - "Do not turn the mascot into the whole identity; the symbol and wordmark stay primary."
---

# Spore Design System

## Core feel

Spore should feel like a programming language that grows with intent. The brand is
soft without being childish, technical without becoming cold, and organic without
drifting into lifestyle marketing. The approved board establishes the right balance:
warm paper-like backgrounds, deep botanical greens, rounded silhouettes, and a
clear story about emergence from a hole into a complete, collaborative organism.

## Visual principles

1. **Growth over velocity.** Favor images and layouts that suggest unfolding,
   refinement, and maturity rather than hype, speed lines, or aggressive launch
   energy.
2. **Botanical pixel-craft.** Match interactive containers, buttons, letter
   tiles, and 16x16 icons to the stepped pixel silhouettes of the 2026.12.27
   sprite cast, while keeping the Hole Orbit geometric wordmark, UI prose, and
   source code razor-sharp.
3. **Developer clarity.** Even when the page is brand-forward, information design
   stays crisp: strong headings, short sections, clear CTA hierarchy, obvious docs
   entry points, and code that remains readable.
4. **Trust through restraint.** The system should feel dependable and quietly
   polished. Avoid visual tricks that make the site feel trendy but unstable.

## Color usage

- **Canvas** starts with `{colors.canvas}` or `{colors.canvas-soft}` in light mode.
  Use deep pine and the reversed wordmark for the dark homepage.
- **Ink** is the primary heading, nav, and CTA color.
- **Olive** and **sage** are support tones for section accents, icons, and
  highlighted borders.
- **Sprout** marks active controls and the main action against deep pine.
- **Dark surfaces** connect the install instructions and the interactive example
  in both themes.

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

Use the pixel sprout for tabs and compact navigation across the three sites.
The organization avatar uses the open **o** on pine. The team library holds
the standard, single-ink and reversed exports. Keep the public site exports
in their own app directories so a preview can build independently. Update
all matching copies together and run `pnpm check:brand`.

## Imagery and illustration

Use the D2 leaf-pocket cast for the forest and companion strip. Read left to
right, Silk, Pip, Orbit, Ruler and Etch stand for the function signature,
call purity, open holes, refinement and equality. Their visible heights follow
64 / 84 / 100 / 76 / 79. Measure to the top of each silhouette, including
Orbit's taller leaf. Leave room for Silk's thread and Etch's brush tip.

Match the clearing's stepped edges and clusters of light on the characters.
Keep the light high on the left. Orbit carries one pearl in a gold-edged leaf
pocket. The pocket empties on release. A second image illustrates the two sides
of the equation. In a counterexample an extra seed breaks the promise. Only
the successful proof sprouts. Reserve paper texture for the illustrated book.
Keep 3D studies separate from the site.

The character portraits use 160 × 160 native pixels. Export them and the
768 × 320 and 416 × 624 forest crops as lossless WebP. Use binary alpha for
sprites. Keep smooth gradients in separate lighting layers.

The hero embeds a lossless sheet with five rows of 24 frames at 160 × 160.
The rows follow signature, implementation, property, proof and conflict.
The last frame of each row must also work with motion disabled. Move parts
in whole grid cells and check the frames against the code at 125 ms intervals.
Check the 768 px crop change and wide screens around 1821 px in both locales.
Record the current homepage with both the install and agent actions visible.

[Desktop and mobile reference](docs/spore-sites.webp) shows the proof step
at 1440 and 390 CSS px, with the documentation in light mode and the blog
in dark mode. Check the live layouts before updating the image.

- The mascot is approved as art direction for launch and storytelling moments.
- The mascot should appear as a hero or sectional anchor, not in every card,
  button, or badge.
- Prefer illustrations and diagrams that reinforce the brand story:
  `hole -> seed point -> sprout -> Spore`.
- Avoid generic stock developer imagery, abstract AI blobs, and glossy 3D chrome.

## Shared component behavior

- **Buttons** use stepped pixel frames with 2px corner notches and tactile press
  feedback. Primary actions use pine ink on light surfaces and sprout green on
  dark surfaces.
- **Workbenches and ledgers** separate sections with hairline borders or deep pine
  contrast bands rather than floating blurred cards.
- **Code blocks** use deep pine contrast with Spore Shiki syntax highlighting.
- **Focus states** use high-contrast olive or sprout outlines anchored to the
  pixel perimeter.

## Page patterns

### Shared header

Place the language picker before the appearance picker. On narrow screens,
keep both icons in the header with 44 px touch targets. Offer system, light
and dark modes. Use the same controls on the homepage, docs and blog.

### Homepage (`apps/www`)

- Pair the hero wordmark and `GrowProof` sequence with an embedded
  Terminal / Coding Agent quickstart widget and immediate S-P-O-R-E anchor rail.
- Highlight each letter of **S-P-O-R-E** (Silk signatures, Pip purity and
  platforms, Orbit open holes and `check-fill`, Ruler refinements and erasure,
  Etch real-program equality proofs) with interactive, verifiable `.sp` examples.
- Present an honest verification boundary pipeline and pick-your-path index,
  closing with the five-character thread illustration above the footer.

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
- No generic AI chat-product styling.
- No hard-edged enterprise dashboard look for narrative pages.
- No retail-style over-branding where every surface becomes a badge, sticker, or
  promotional tile.

## Implementation note for AI agents

When asked to design or restyle `spore-lang.dev`, prefer this document over any
single external brand imitation. If you need a structural starting point, think
"MongoDB-style developer information architecture" translated into the Spore brand
board's warm cream, plant-green, growth-oriented visual language.
