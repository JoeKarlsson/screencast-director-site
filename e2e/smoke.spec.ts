// What a visitor gets, on the built site, on desktop, Pixel and iPhone: no errors, no sideways scroll,
// no serious or critical axe findings, working links to the download, and the right link-preview tags.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const watchErrors = (page: Page) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	// Playwright's macOS WebKit with an iPhone profile logs this for any <video controls>, even a bare one with no CSP:
	// it can't find its own control icons. It isn't the page's error.
	const webkitControlIcons = /^Button failed to load, iconName = \w+-placard,/;
	page.on('console', (m) => { if (m.type() === 'error' && !webkitControlIcons.test(m.text())) errors.push(m.text()); });
	return errors;
};

test('the home page loads with one h1, no errors and no sideways scroll', async ({ page }) => {
	const errors = watchErrors(page);
	await page.goto('./');
	await expect(page.locator('h1')).toHaveCount(1);
	await expect(page.locator('h1')).toContainText('edited by AI');
	await page.waitForLoadState('networkidle');
	expect(errors).toEqual([]);
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('the home page has no serious or critical axe violations', async ({ page }) => {
	await page.goto('./');
	await page.waitForLoadState('networkidle');
	const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
	const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
	expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
});

test('every Download button downloads the newest release zip', async ({ page }) => {
	await page.goto('./');
	const hrefs = await page.getByRole('link', { name: /^Download/ }).evaluateAll((links) => links.map((a) => a.getAttribute('href')));
	expect(hrefs.length).toBeGreaterThanOrEqual(2);
	for (const href of hrefs) expect(href).toBe('https://github.com/JoeKarlsson/screencast-director/releases/latest/download/Screencast-Director.zip');
});

test('every link that leaves the page opens in a new tab, except Download', async ({ page }) => {
	await page.goto('./');
	const offsite = await page.locator('a[href^="http"]').evaluateAll((links) =>
		links.filter((a) => !a.href.endsWith('/Screencast-Director.zip')).map((a) => ({ href: a.getAttribute('href'), target: a.target, rel: a.rel })));
	expect(offsite.length).toBeGreaterThan(10);
	expect(offsite.filter((l) => l.target !== '_blank' || !l.rel.includes('noopener'))).toEqual([]);
});

test('the link preview tags name an image that exists', async ({ page, request }) => {
	await page.goto('./');
	const image = await page.locator('meta[property="og:image"]').getAttribute('content');
	expect(image).toBe('https://screencast.joekarlsson.com/og.png');
	// The live URL isn't served here: fetch the same path from the local preview
	const local = await request.get(new URL(image!).pathname);
	expect(local.status()).toBe(200);
	expect(local.headers()['content-type']).toContain('image/png');
});

test('a missing page answers 404 with a way home', async ({ page }) => {
	const response = await page.goto('./no-such-page/');
	expect(response?.status()).toBe(404);
	await expect(page.locator('h1')).toHaveCount(1);
	await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('a video the visitor paused stays paused after scrolling away and back', async ({ page, browserName }) => {
	test.skip(browserName === 'webkit', "Playwright's WebKit can't play H.264");
	await page.goto('./');
	const video = page.locator('#draft video');
	await video.scrollIntoViewIfNeeded();
	await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused)).toBe(true);
	await video.evaluate((v: HTMLVideoElement) => v.pause());
	await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
	await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.getBoundingClientRect().bottom < 0)).toBe(true);
	// The page's observer was registered first, so it has acted by the time this one sees the video come back
	await video.evaluate((v: HTMLVideoElement) => new Promise<void>((resolve) => {
		const seen = new IntersectionObserver(([entry]) => { if (entry.intersectionRatio >= 0.5) { seen.disconnect(); resolve(); } }, { threshold: 0.5 });
		seen.observe(v);
		v.scrollIntoView({ block: 'center' });
	}));
	expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
	// A video the script paused for scrolling does start again
	const other = page.locator('#ask video');
	await other.scrollIntoViewIfNeeded();
	await expect.poll(() => other.evaluate((v: HTMLVideoElement) => !v.paused)).toBe(true);
	await page.evaluate(() => scrollTo(0, 0));
	await expect.poll(() => other.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
	await other.scrollIntoViewIfNeeded();
	await expect.poll(() => other.evaluate((v: HTMLVideoElement) => !v.paused)).toBe(true);
});

test.describe('the narrowest phones', () => {
	test.skip(({ isMobile }) => isMobile, 'set widths on the desktop project only');

	test('every heading starts on the same left edge as the h1', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('./');
		const lefts = await page.locator('h1, h2').evaluateAll((hs) => hs.map((h) => `${h.textContent?.trim().slice(0, 24)}: ${Math.round(h.getBoundingClientRect().left)}`));
		const edge = lefts[0].split(': ')[1];
		expect(lefts.filter((l) => !l.endsWith(`: ${edge}`))).toEqual([]);
	});

	for (const width of [320, 390]) {
		test(`no sideways scroll at ${width} px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto('./');
			await page.waitForLoadState('networkidle');
			expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
		});
	}

	for (const width of [320, 390, 1440]) {
		test(`the header spans the column at ${width} px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto('./');
			const h1 = await page.locator('h1').boundingBox();
			const brand = await page.locator('header .brand').boundingBox();
			const button = await page.locator('header .btn').boundingBox();
			expect(Math.round(brand!.x)).toBe(Math.round(h1!.x));
			// The Download button ends on the column's right edge, the mirror of the h1's left edge
			expect(Math.round(button!.x + button!.width)).toBe(Math.round(width - h1!.x));
		});
	}
});
