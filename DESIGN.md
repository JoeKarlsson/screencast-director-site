# Design

How the Screencast Director landing page looks, as built. Every value comes from `src/styles/global.css` unless another file is named. [DECISIONS.md](DECISIONS.md) outranks this file.

## Overview

A plain white page with one blue, set in one grotesk. It sells an AI video editor by showing the real editor: a large screenshot whose numbered areas play a recording of that feature when hovered, then a clickable timeline of a real edit. One black band (the plan file) and a black footer break up the white. It is not a SaaS template: no gradients, no glow, no cards floating on tinted backgrounds, no icon grids.

## Colors

| Name | Hex | Role | Source |
|---|---|---|---|
| bg | `#ffffff` | page background | `--bg` |
| ink | `#111111` | text, the black band, the footer | `--ink`, `--black` |
| muted | `#444444` | secondary text, notes, table headers | `--muted` |
| blue | `#1a4be0` | buttons, feature numbers, the logo, the highlighted comparison row's tint base | `--blue` |
| blue hover | `#123bb8` | button hover | `--blue-hover` |
| blue tint | `#eef2fd` | Screencast Director's row in the comparison table | `--blue-tint` |
| blue on black | `#9db4ff` | links inside the black band | `--blue-on-black` |
| surface | `#f4f4f4` | video background before the poster loads | `--surface` |
| rule | `#e6e6e6` | comparison table row lines | `--rule` |
| no | `#666666` | "No" cells in the comparison table | `--no` |
| code | `#eeeeee` on `#1d1d1d` | the CLI block in the black band | `pre` |
| footer text | `#dddddd` | footer | `--on-black` |

Blue is the only color. It marks what you can act on (buttons, feature areas and the demo asks). Text links are underlined and take the color of the text around them: ink in body copy, `#444` in notes and the sources list.

## Typography

| Role | Font | Size | Weight | Line height | Where |
|---|---|---|---|---|---|
| h1 | Host Grotesk | `clamp(2.5rem, 1.5rem + 4vw, 4.75rem)` | 700 | 1.02 | hero, max 17ch |
| section heading | Host Grotesk | `clamp(1.875rem, 1.25rem + 2vw, 2.875rem)` | 700 | 1.08 | `.sec` |
| feature heading | Host Grotesk | `clamp(1.625rem, 1.125rem + 1.6vw, 2.375rem)` | 700 | 1.1 | `.row h3` |
| closing heading | Host Grotesk | `clamp(2.25rem, 1.25rem + 3vw, 3.75rem)` | 700 | 1.02 | `.end h2` |
| lede | Host Grotesk | 20px | 400 | 1.6 | hero, max 62ch |
| body | Host Grotesk | 1.0625rem (17px) | 400 | 1.6 | everywhere |
| code | JetBrains Mono | 0.9em | 400 | inherit | inline `code`, e.g. the brew command under the hero button |
| small | Host Grotesk | 14 to 15px | 400 | 1.6 | notes, table, footer, nav |
| code block | JetBrains Mono | 13px | 400 | 1.6 | the CLI block |

Both fonts are self-hosted latin subsets in `src/assets/fonts/`, hashed by Vite, `font-display: swap`. Host Grotesk is preloaded from `src/layouts/Base.astro`.

## Layout

- One column, `max-width: 1280px`, side padding 32px (`.wrap`, `--gutter`).
- Spacing scale: `--s1` 0.5rem, `--s2` 1rem, `--s3` 1.5rem, `--s4` 2.5rem, `--s5` 3.5rem, `--s6` 4.5rem, `--s7` 6rem.
- Feature rows: text and video side by side, `5fr / 7fr`, 56px gap. The closing section: `5fr / 6fr`.
- Body sizes are in rem, so a larger default font in the browser's settings scales the page. The body fills the window height so the footer sits at the bottom of a short page (the 404).
- Order: header, hero (h1, lede, Download with one meta line, the feature map and its two-column list, "What the AI does" and "What you fine-tune"), "Try it on a real recording" (the demo timeline), the black plan band, privacy, comparison table, Questions (FAQ), "Found a bug? Want to help?", closing Download, footer.

## Responsive behavior

| Width | What changes |
|---|---|
| ≤ 924px | "Scroll the table sideways" hint appears above the comparison table (min width 860px, scrolls in its own region). |
| ≤ 860px | The logo link grows to 44px tall. The feature list, the plan band and the FAQ stack to one column; the hover note on the screenshot hides (the tapped row shows the same text); header nav keeps only GitHub; footer stacks; header button grows to a 44px tap target. |
| ≤ 400px | Gutter drops to 20px; the header nav hides, leaving the logo and Download. |

At 320 and 390px nothing scrolls sideways (`e2e/smoke.spec.ts` checks both). Feature areas are positioned in percent of the screenshot, so they stay on their targets at every width. At 2560px the column stays 1280px wide and centered; the black band's and the footer's backgrounds run full width. There are no `(hover: hover)` rules: every hover action on the feature map also runs on tap and on keyboard focus of its list row.

## Shapes and depth

- Radius 16px on the screenshot, the demo timeline and the code block; 10px on feature areas and the hover note; buttons are fully rounded (999px); feature numbers are circles.
- Feature numbers on the screenshot have a 2px white outline so they read on the dark editor; the hover note has a 1px outline instead of a shadow.
- No shadows anywhere.

## Components

**Button** (`.btn`): one style.

| Variant | Rest | Hover | Pressed | Focus | Disabled |
|---|---|---|---|---|---|
| `.btn` | blue, white 600 text, 13×22px padding | `#123bb8` | scale 0.97 in 60ms | 3px blue outline, 3px offset | not styled |
| `.btn.small` (header) | 8×16px, 15px text; 12×18px under 860px | same | same | same | not styled |

**Download**: every Download button fetches `releases/latest/download/Screencast-Director.zip` from the app repo, a version-free copy `macos/release.sh` uploads with each release. "Release notes" under the hero button opens the release page.

**Links**: underlined, the color of the surrounding text. Header and footer links drop the underline until hover; header links turn blue on hover. In the black band, links are `#9db4ff`.

**Feature map** (`.map`, `src/scripts/feature-map.js`): the editor screenshot (`src/assets/editor.png`, 1400×860, the real app on the publish-demo recording) with five numbered areas: the preview, the Ask box, the Publish button, the timeline and the inspector. While nobody is choosing, it tours through all nine features in list order as soon as any of it is on screen, each clip playing once. Hovering or tapping an area, or its row in the list under it, stops the tour, loops that clip, outlines the area in white, hides the other numbers, shows a white note beside it and plays `public/media/feature-<id>.mp4` (the same window, recorded doing that feature, muted and looping) over the screenshot. Blue numbers are what the AI does, black ones what you fine-tune. Hover waits 120ms so a pointer passing over areas doesn't light (and download) each one, and starts only when the pointer moves, so a feature scrolled under a still pointer isn't picked; click, tap and keyboard focus act at once. Choosing a row when less than half the map is on screen scrolls the map back into view. Under 860px the map sticks to the top while the list scrolls under it, the note hides and the caption under the map names the playing feature, and each area gets a hit box of at least 44px. Moving the pointer off or tabbing out of the list resumes the tour from the next feature; Escape stops it. Clips pause while the map is off screen. The chosen row has `aria-current`. Area positions live in CSS classes (`.spot-<id>`) because the CSP forbids inline style attributes; the script sets only the note's position.

**Feature list** (`.flist`): two columns, "What the AI does" and "What you fine-tune". Every row is a button that plays its clip (`FEATURES` in `src/data/site.ts`). Rows with an area on the screenshot carry its number; the rest carry an outlined play mark. Title 1.125rem bold, one muted line at 15px.

**Demo timeline** (`.demo`, `src/scripts/demo-timeline.js`): the publish-demo edit drawn as three lanes (clips, captions, titles) from its plan.json (`DEMO_*` in `src/data/site.ts`). Four ask buttons toggle cutting the dead air, captions, titles and the cards; bars slide to their new places and the length counts from 1:18.5 to 0:41.3 (cuts only) or 0:47.3 (everything), the app's own numbers. Dark `#1e1f22` panel, kept clips `#3d6ee8`, cut stretches hatched, captions `#e0a43a`, titles `#d0803a`; pressed asks turn blue with a white border and a check mark.

**FAQ** (`.faq`): a `<dl>` in two columns (one under 860px); questions bold at 1.1875rem, answers body text at most 62ch. Answers come from the app's README and privacy doc (`FAQ` in `src/data/site.ts`).

**Contribute** (`.contribute`): a sentence and three plain links (Issues, CONTRIBUTING.md, the source).

**Meta line** (`.meta`): beside the hero button, "vX, <date> | Apple silicon, macOS 15+ | What's new | First launch help", split by thin grey bars (`.sep`), version and date read from GitHub's latest release at build time. First launch help goes to the FAQ, which holds the setup and notarization steps. The closing section repeats it without the date.

**Comparison table**: plain rows split by 1px rules, Screencast Director's row tinted blue, the tool-name column sticky so it stays in view while a phone scrolls the table sideways, data from `src/data/compare.json` with a dated sources list in a `<details>`.

## Motion

- Buttons: background color 150ms ease-out; press to scale 0.97 in 60ms, release in 100ms ease-out.
- Feature map: the area outline, the other numbers and the note change over 150ms ease-out; the note grows from 0.95 out of the side nearest its area and vanishes at once. The clip fades in over 200ms once it is actually playing and out over 150ms, so a slow load shows the screenshot rather than black. The first clip downloads on arrival (about 250 KB; Lighthouse budgets clips at 300 KB, `lighthouserc.json`); the others only when their turn comes. Nothing animates on load.
- Demo timeline: each bar spans its lane and is clipped to its range, so it moves and resizes (300ms ease-in-out on `clip-path`) without re-laying out the page; captions and titles fade in over 200ms. Asks press to 0.97 like `.btn`.
- Smooth scrolling for the in-page links, off under reduced motion.
- Reduced motion: choosing an area outlines it and shows its note but plays no clip; the demo's bars jump to their places; buttons change color instantly and don't scale.

## Do's and don'ts

- Lead with what it is: an AI video editor you edit by asking, then fine-tune yourself (2026-12-09).
- Never mention "the talking rule" anywhere, in copy, alt text or captions (2026-12-09, Joe's words in DECISIONS.md).
- White, biro blue `#1a4be0`, one black band (2026-12-09).
- The logo is L2: three timeline clips and a four-point spark (2026-12-09). `public/favicon.svg` and `src/components/Logo.astro` are the same drawing.
- Show the real editor and real recordings; no invented numbers, testimonials or screenshots.
- No pills as labels, no small label above headings, no section numbering, no gradients, no glow, no negative letter-spacing.

## Example prompts

1. "Add a one-line feature under 'What you fine-tune': an entry in `MORE` in `src/data/site.ts` with `kind: 'hand'`, a title of a few words and one sentence of body."
2. "Add a tool to the comparison table: a row in `src/data/compare.json` with a source URL from the tool's own pricing or docs page and today's date in `checked`. Use 'Not listed' when the page doesn't say."
3. "After replacing `src/assets/editor.png` and re-recording the `public/media/feature-*.mp4` clips at the same window size, update `.spot-<id>` in `src/styles/global.css` (percent of the image), then screenshot at 1440, 390 and 320px with each area hovered to check it sits on its target."

## Known gaps

- The screenshot and clips are 1400×860 (captured on a 1x display), so they're slightly soft on Retina screens at full width.
- The screenshot shows the edit without its intro card (0:44.3); the demo timeline's full edit includes both cards (0:47.3). Both numbers are the app's own.
- Clips are H.264 only, so Playwright's WebKit can't play them; the iPhone test checks the clip is chosen, not that it plays.
- Disabled button state: not styled (the page has no disabled buttons).
- No dark mode: the page declares `color-scheme: only light`.
