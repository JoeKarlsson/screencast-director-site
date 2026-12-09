# screencast-director-site

The landing page for [Screencast Director](https://github.com/JoeKarlsson/screencast-director). Astro, static, deployed to GitHub Pages at screencast.joekarlsson.com (`public/CNAME`).

Read DESIGN.md before any visual change; update it in the same commit. DECISIONS.md holds Joe's design verdicts and outranks it.

- Page copy and links live in `src/data/site.ts`; the comparison table in `src/data/compare.json` (every claim needs a source URL and the date it was checked).
- `npm run build`, then `npm run e2e` (desktop, Pixel, iPhone) and `npm run lighthouse`.
- The CSP in `src/layouts/Base.astro` forbids inline styles and scripts: positions go in CSS classes, scripts in `src/scripts/`.
- After changing `public/favicon.svg` run `npm run icons`; after changing the share card, `npm run share-card`.
