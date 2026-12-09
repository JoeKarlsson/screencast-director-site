# Screencast Director site

[![Site](https://github.com/JoeKarlsson/screencast-director-site/actions/workflows/site.yml/badge.svg)](https://github.com/JoeKarlsson/screencast-director-site/actions/workflows/site.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

![The Screencast Director landing page: the headline over the editor screenshot with three numbered pins](social-preview.png)

The landing page for [Screencast Director](https://github.com/JoeKarlsson/screencast-director), a free, open-source AI video editor for Mac screen recordings.

[Visit the site](https://joekarlsson.github.io/screencast-director-site/) · [The app](https://github.com/JoeKarlsson/screencast-director)

## Quick start

Needs Node 22.23 or later.

```sh
git clone https://github.com/JoeKarlsson/screencast-director-site.git
cd screencast-director-site
npm ci
npm run dev
```

## Development

```sh
npm run build        # static site in dist/
npm run e2e          # Playwright on desktop, Pixel and iPhone, with axe (needs `npx playwright install` once)
npm run lighthouse   # Lighthouse CI against the built site
npm run lint:comments
```

Page copy is in `src/data/site.ts` and the comparison table in `src/data/compare.json`. Read [DESIGN.md](DESIGN.md) before changing the look.

A push to `main` that passes the build, the browser tests and Lighthouse deploys to GitHub Pages.

## License

[MIT](LICENSE)
