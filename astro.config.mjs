// @ts-check
import { defineConfig } from 'astro/config';

// A GitHub Pages project site until the domain is picked; then `site` becomes that domain and `base` goes.
export default defineConfig({
	site: 'https://joekarlsson.github.io',
	base: '/screencast-director-site',
	trailingSlash: 'always',
	build: {
		format: 'directory',
		// Every stylesheet is a hashed file, so the CSP can allow styles from 'self' without 'unsafe-inline'
		inlineStylesheets: 'never',
	},
	// Small scripts would otherwise be inlined into the page, which the CSP (script-src 'self') blocks
	vite: { build: { assetsInlineLimit: 0 } },
	// Off for the Playwright run: the toolbar adds its own headings and buttons
	devToolbar: { enabled: process.env.ASTRO_E2E !== '1' },
});
