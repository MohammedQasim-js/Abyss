---
name: Abyss Observatory Atlas
description: A scientific editorial star atlas for learning the universe — deep ink and graphite plates, warm ivory type, restrained amber action, cyan data signals.
colors:
  ink: "#0B0F14"
  ink-deep: "#05080B"
  ink-soft: "#080C10"
  panel: "#151C24"
  panel-raised: "#1B242E"
  panel-hover: "#222D38"
  ivory: "#F1E9D8"
  ivory-soft: "#C9C6B8"
  muted: "#96A1AA"
  subtle: "#7C8892"
  amber: "#E3A64B"
  amber-hover: "#EFB65F"
  amber-soft: "#E8BE7E"
  cyan: "#62C7D6"
  cyan-soft: "#8AD6E2"
  success: "#7FC8A4"
  danger: "#E0797B"
  line: "rgba(241, 233, 216, 0.16)"
  line-subtle: "rgba(241, 233, 216, 0.08)"
typography:
  display:
    fontFamily: "Libre Caslon Display, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2.5rem, 5.6vw, 4.5rem)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Libre Caslon Display, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(1.6rem, 3vw, 2.25rem)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Libre Caslon Display, Iowan Old Style, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.68
    letterSpacing: "-0.003em"
  body-small:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Fragment Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.16em"
  control:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.01em"
rounded:
  xs: 2px
  sm: 3px
  md: 4px
  lg: 6px
  pill: 999px
spacing:
  1: 4px
  2: 8px
  3: 12px
  4: 16px
  5: 20px
  6: 24px
  8: 32px
  10: 40px
  12: 48px
  16: 64px
  20: 80px
  24: 96px
components:
  button-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "40px"
    typography: "{typography.control}"
  button-primary-hover:
    backgroundColor: "{colors.amber-hover}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.panel-raised}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "40px"
    typography: "{typography.control}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ivory}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "40px"
    typography: "{typography.control}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "40px"
    typography: "{typography.control}"
  input:
    backgroundColor: "{colors.ink-soft}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "44px"
    typography: "{typography.body}"
  card:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ivory}"
    rounded: "{rounded.lg}"
    padding: "24px"
  tab-active:
    backgroundColor: "transparent"
    textColor: "{colors.ivory}"
    rounded: "0px"
    padding: "10px 14px"
    typography: "{typography.body-small}"
  badge-technical:
    backgroundColor: "rgba(98, 199, 214, 0.10)"
    textColor: "{colors.cyan-soft}"
    rounded: "{rounded.xs}"
    padding: "2px 8px"
    typography: "{typography.label}"
---

# Design System: Abyss Observatory Atlas

## Overview
**Creative North Star: "The Observatory Atlas"**

Abyss is a scientific editorial star atlas. Pages read like plates in a printed observatory volume: deep ink and graphite surfaces, warm ivory serif display type, hairline rules, small uppercase monospace coordinates and specimen labels, and generous negative space around real astronomical imagery. Amber is reserved for the single primary action or live focus of a view; cyan is the instrument signal used for data, links and interactive feedback.

The interface rejects the previous violet-gradient SaaS look, glassmorphism stacks and oversized rounded cards. Depth comes from tonal plates and offset soft shadows rather than glow. Motion is short, directional and state-driven: presses move 1px, plates lift 1px, route transitions fade 4px, orbs and sweeps run slowly at instrument cadence and stop under reduced motion.

**Key Characteristics:**
- Deep ink canvas (`#0B0F14`) with static coordinate grid and restrained amber/cyan radial washes.
- Libre Caslon Display (single weight 400) for editorial headings and the Abyss wordmark; Archivo for all interface and body copy; Fragment Mono for labels, coordinates and readouts.
- Flat graphite plates with 1px warm hairlines and 3–6px radii; pills only for status dots, avatars and legacy tags.
- Amber fill means primary action; cyan means data or interactive focus. Neither is used as decoration.
- Navigation is an indexed sidebar with numbered destinations, an amber active rule, and a docked mobile bottom bar.

## Colors
A dark, low-chroma ink and graphite field lit by warm ivory type, amber action and cyan instrument signals.

### Primary
- **Observatory Amber** (#E3A64B): primary buttons, active navigation rule, selected filter chips, eyebrow labels and link accents. Hover lifts to #EFB65F; tinted surfaces use 8–16% alpha.
- **Amber Ink** (#E8BE7E): amber body/label text on dark plates where pure amber vibrates; soft accent for highlighted text and primary badges.

### Secondary
- **Instrument Cyan** (#62C7D6): data readouts, in-progress states, icon accents, focus rings, links inside prose and technical badges. Tinted fills use 8–12% alpha.
- **Cyan Signal** (#8AD6E2): small cyan text and code inline colors on dark backgrounds.

### Neutral
- **Deep Ink** (#0B0F14): application canvas and default body background.
- **Void** (#05080B): fixed chrome, modal overlays, public legal canvas and hero base.
- **Graphite Plate** (#151C24): cards, panels, sidebar tiles and inputs at rest.
- **Raised Graphite** (#1B242E): elevated panels, hover surfaces, secondary buttons and popovers.
- **Warm Ivory** (#F1E9D8): primary text, serif headings, active nav labels and tabular numbers.
- **Ivory Soft** (#C9C6B8): secondary body copy on dark backgrounds.
- **Muted Slate** (#96A1AA): metadata, inactive navigation, helper text and monospace captions.
- **Hairline** (rgba(241, 233, 216, 0.16)): borders, dividers and table rules.
- **Success** (#7FC8A4) and **Danger** (#E0797B): completion and destructive states only.

### Named Rules
**The One Amber Rule.** A view has one amber-filled primary action; everything else is secondary, outline or ghost. Amber text and rules may repeat, but solid amber fills do not compete.

**The Signal Not Decoration Rule.** Cyan never appears as ambient glow or gradient decoration; it appears only where there is data, interaction or focus to communicate.

## Typography
**Display Fonts:** Libre Caslon Display (fallback Iowan Old Style, Georgia, serif) — an editorial didone-adjacent serif reserved for page and section titles and the Abyss wordmark. It ships a single weight; never synthesize bold.
**Body Fonts:** Archivo (fallback ui-sans-serif, system-ui, sans-serif) — a sturdy grotesk for all interface chrome, controls, paragraphs and tables.
**Label-Mono Fonts:** Fragment Mono (fallback ui-monospace, SFMono-Regular, monospace) — uppercase tracked labels, coordinates, stage indices, timestamps and numeric readouts.

### Hierarchy
- **Display** (400, clamp(2.5rem, 5.6vw, 4.5rem), 1.02, -0.02em): landing and legal hero titles only; never set above 6rem.
- **Headline** (400, clamp(1.6rem, 3vw, 2.25rem), 1.1, -0.01em): page section titles and marketing section headers.
- **Title** (400, 1.25rem, 1.25, -0.01em): card and modal titles, with an ivory color and optional one-line description below.
- **Body** (400, 0.9375rem, 1.68, -0.003em): primary reading copy, capped at 68–72ch for comfort; secondary copy uses 0.8125rem at 1.6.
- **Label** (400, 0.6875rem, 1, 0.16em uppercase): eyebrows, instrument tags, column headers and status text; pair with cyan for structure and amber for attention.

## Layout
- **Shell:** desktop sidebar is 256px expanded / 72px collapsed, sticky full height; the top bar is 64px tall and holds a `ATLAS / Section / Subtitle` breadcrumb on the left and account + companion controls on the right.
- **Mobile:** below 1024px the sidebar becomes a slide-in drawer; a 5-slot docked bottom bar (Overview, Explorer, Physics, Journeys, More) occupies 60px plus `env(safe-area-inset-bottom)`; main content reserves `pb-24`.
- **Containers:** public max widths 1440px (landing) and 1280px (footer); app content max 1320px with gutters from 16px to 32px. Legal prose max 72ch, page shell max 960px.
- **Spacing rhythm:** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96px. Section padding uses `clamp(3.5rem, 7vw, 6rem)`; more space above a heading than below it.
- **Grid & breakpoints:** single column on mobile, 2 columns from 640px (`sm`), 3 from 1024px (`lg`); hero splits into editorial copy + instrument plate at 1024px. Static 64px coordinate grid (48px on small screens) fades out via radial mask behind content.

## Elevation & Depth
Depth is tonal first: canvas #0B0F14 → plate #151C24 → raised #1B242E → overlay #18212B. Shadows are offset and soft, used only to separate floating or raised layers; never zero-offset colored halos.

**Shadow Vocabulary**
- `shadow-surface` (`0 10px 28px -18px rgba(3, 5, 8, 0.85)`): cards and plates at rest.
- `shadow-elevated` (`0 20px 48px -28px rgba(3, 5, 8, 0.9)`): popovers, drawers and raised panels.
- `shadow-modal` (`0 30px 80px -32px rgba(2, 4, 6, 0.95)`): modal sheets.
- `shadow-focus` (`0 0 0 2px #0B0F14, 0 0 0 4px #62C7D6`): focus ring on controls, reinforced by a 2px cyan outline with 2px offset.

**The Plate Not Glass Rule.** Surfaces are opaque graphite plates with 1px warm hairlines; blur is reserved for the fixed landing header and modal overlay backdrop (4px). No animated purple nebula or floating blobs.

## Shapes
- **Radii:** 2px for badges/tags, 3px for buttons, inputs, nav items and small controls, 4px for popovers/toolbars, 6px for cards and modal panels, 999px only for status dots, avatars and pill tags.
- **Borders:** 1px `rgba(241, 233, 216, 0.16)` default; 0.08 alpha for subtle internal dividers; amber at 45% for active/hover emphasis; cyan at 40% for info states; danger at 45%.
- **Form language:** squared, plate-like controls and editorial underline tabs; no 16–24px rounded cards. Full-bleed image plates (Explorer, Journey, Learning) keep square or 4px corners with overlay labels.

## Components
- **Buttons:** `Button` with primary (amber fill, ink text), secondary (raised graphite, ivory text), outline (transparent, hairline), ghost (muted slate, no border) and danger (danger tint). Sizes: `sm` 36px, `md` 40px, `lg` 48px, `icon` 40×40; 3px radius; Archivo 600. Hover raises fill/border one step; active translates 1px down; disabled is 45% opacity; focus uses 2px cyan outline. Loading swaps in a spinner and `loadingLabel`.
- **Inputs & Selects:** `Input`, `Select` and `Textarea` use `.abyss-field`: `#0E141A` fill, 1px hairline, 3px radius, 44px min height (11px padding), ivory text with `#96A1AA` placeholder. Focus shifts border amber with a 3px amber-tinted halo plus cyan outline; invalid state uses danger border and error copy.
- **Tabs & Segmented Controls:** `TabsList` / `TabsTrigger` render as editorial underline tabs (`.abyss-tabs` / `.abyss-tab`) with a 2px amber indicator and no container; `.abyss-segmented` remains for compact filter bars with amber-filled selected chips (ink text). Arrow-key roving focus is preserved.
- **Badges & Status Labels:** `Badge` is uppercase Fragment Mono 10px, 2px radius, tinted tone fill and matching border (neutral, primary, technical, amber, success, danger). Tone encodes state, not decoration.
- **Cards & Panels:** `GlassPanel`, `GlassCard`, `Card` render flat graphite plates (`abyss-glass*` classes) with 6px radius and hairline borders. `interactive` adds a 1px lift and amber border on hover/focus. `GlassPanel` variants: default, elevated, subtle, flat, inset.
- **Navigation:** `GlassNavigation` variants sidebar/bar/floating/pill/drawer map to opaque ink chrome with hairlines. App shell uses sidebar (256/72px) and 64px top bar with breadcrumb; mobile bottom dock uses cyan/amber active states and safe-area padding. Landing header is fixed, transparent at top, ink-blurred after 28px scroll, 72px → 64px.
- **Tooltips & Popovers:** `GlassTooltip` is a raised graphite chip with 3px radius, 10px mono/11px sans text, open on hover, focus and touch-tap, dismissible with Escape. `GlassPopover` is a raised 4px-radius panel anchored to its trigger with outside-click/Escape close and preserved trigger ARIA.
- **Modals & Drawers:** `GlassModal` overlays `rgba(5,8,11,0.82)` with 4px blur, raised panel (`#121920`) with 6px radius, optional header/description and focus trap. Companion and mobile navigation drawers use full-height raised plates with zero radius on the screen edge.
- **Progress & Readouts:** progress tracks are 4–6px rounded bars on `#0E141A` with amber fill on dark tracks; numeric readouts use Archivo 600 tabular numerals or Fragment Mono cyan labels. Live value changes animate a 480ms tabular pop.
- **Empty, Error & Loading States:** loading skeletons use the same graphite plates and hairlines with `animate-pulse`; empty/error states use a serif title, muted body copy and one primary recovery action, never a lone icon-in-a-box.
- **Page Titles & Headings:** app pages lead with a mono eyebrow, a serif display title (amber only on the emphasized word), and a 68ch muted deck. The shared shell contributes the breadcrumb `ATLAS / Section / Subtitle`.

## Do's and Don'ts
### Do:
- Do use `#0B0F14` canvas, `#151C24` plates, `#F1E9D8` text, `#E3A64B` amber and `#62C7D6` cyan as the complete core palette.
- Do keep Libre Caslon Display at weight 400, clamp headings to 4.5rem max and body copy to 68–72ch.
- Do use 3px radius controls, 6px radius plates and 2px radius badges; reserve `rounded-full` for dots, avatars and pill tags.
- Do preserve a 2px cyan `:focus-visible` outline (2px offset) and 45% opacity disabled states on every interactive control.
- Do show coordinates, stage indices and section labels in Fragment Mono uppercase with 0.14–0.18em tracking.
- Do respect both `prefers-reduced-motion` and `html[data-reduced-motion="true"]` by disabling transforms, ambient loops and route slides.

### Don't:
- Don't introduce violet, indigo or neon gradient fills, animated purple nebula backdrops, glass-blur stacks or glow halos.
- Don't use `rounded-2xl`/`rounded-xl`-scale radii (anything above 8px) on cards, inputs or buttons.
- Don't fill two competing amber buttons in the same view or use amber/cyan as decoration without state meaning.
- Don't set `font-display` with bold or semibold weight; the display face has only a 400 cut.
- Don't wrap every section in a card or nest cards inside cards; use hairlines and section spacing instead.
- Don't add new routes, destinations or theme switchers as part of visual restyling.
