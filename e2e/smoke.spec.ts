// What a visitor gets, on the built site, on desktop, Pixel and iPhone: no errors, no sideways scroll,
// no serious or critical axe findings, working links to the download, and the right link-preview tags.
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const watchErrors = (page: Page) => {
	const errors: string[] = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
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

test('each Download button tells Plausible where it sits', async ({ page }) => {
	await page.goto('./');
	const where = await page.getByRole('link', { name: /^Download/ }).evaluateAll((links) =>
		links.map((a) => a.className.match(/plausible-event-where=(\S+)/)?.[1]));
	expect(where.sort()).toEqual(['end', 'footer', 'header', 'hero']);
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

test('every feature in the list has its clip', async ({ page, request }) => {
	await page.goto('./');
	const ids = await page.locator('.flist button[data-spot]').evaluateAll((rows) => rows.map((r) => (r as HTMLElement).dataset.spot));
	expect(ids.length).toBe(9);
	for (const id of ids) {
		const clip = await request.get(`media/feature-${id}.mp4`);
		expect(clip.status(), id).toBe(200);
		expect(clip.headers()['content-type'], id).toContain('video/mp4');
	}
});

test('a feature that scrolls under a still pointer is not picked', async ({ page, isMobile }) => {
	test.skip(isMobile, 'hover');
	await page.goto('./');
	const timeline = page.locator('.flist button[data-spot="timeline"]');
	await timeline.scrollIntoViewIfNeeded();
	const row = (await timeline.boundingBox())!;
	// Rest the pointer just above the row, then scroll the row up under it, as the map's own scroll does
	await page.mouse.move(row.x + row.width / 2, row.y - 40);
	await page.evaluate((by) => scrollBy(0, by), row.height / 2 + 40);
	await expect.poll(() => page.evaluate(() => document.querySelector('.flist button[data-spot="timeline"]')!.matches(':hover'))).toBe(true);
	await page.waitForTimeout(300);
	await expect(timeline).not.toHaveAttribute('aria-current');
	expect(await page.evaluate(() => ((window as any).plausible.q ?? []).length)).toBe(0);
});

// Only these tests play clips (the config turns motion off for the rest; see why there).
test.describe('with clips playing', () => {
	test.use({ reducedMotion: 'no-preference' });

	test('picking a feature or a demo ask is counted once, and the tour is not', async ({ page, isMobile }) => {
		await page.goto('./');
		const events = () => page.evaluate(() =>
			((window as any).plausible.q ?? []).map((args: any[]) => `${args[0]}:${args[1]?.props?.name}`));
		// The tour has started on its own by now, and counts nothing
		await expect(page.locator('[data-map-video]')).toHaveAttribute('src', /feature-/);
		const camera = page.locator('.flist button[data-spot="camera"]');
		for (let i = 0; i < 2; i++) {
			if (isMobile) await camera.tap();
			else await camera.click();
			await page.keyboard.press('Escape');
		}
		await page.locator('[data-ask="cut"]').click();
		await page.locator('[data-ask="cut"]').click();
		await expect.poll(events).toEqual(['Feature:camera', 'Demo ask:cut']);
	});

	test('hovering a feature lights its area and plays its clip of the app', async ({ page, browserName, isMobile }) => {
		const errors = watchErrors(page);
		await page.goto('./');
		const row = page.locator('.flist button[data-spot="camera"]');
		if (isMobile) await row.tap();
		else await row.hover();
		await expect(row).toHaveAttribute('aria-current', 'true');
		await expect(page.locator('.spot-camera')).toHaveClass(/\bon\b/);
		const video = page.locator('[data-map-video]');
		await expect(video).toHaveAttribute('src', '/media/feature-camera.mp4');
		// Playwright's WebKit can't play H.264
		if (browserName !== 'webkit') await expect(video).toHaveClass(/\bon\b/);
		await page.keyboard.press('Escape');
		await expect(row).not.toHaveAttribute('aria-current');
		expect(errors).toEqual([]);
	});

	test('the map tours the features on arrival, and a hovered one stays', async ({ page, browserName, isMobile }) => {
		test.skip(browserName === 'webkit', "Playwright's WebKit can't play H.264, so a clip never ends");
		test.skip(isMobile, 'hover');
		await page.goto('./');
		const video = page.locator('[data-map-video]');
		await expect(video).toHaveAttribute('src', '/media/feature-draft.mp4');
		await expect(video).toHaveAttribute('src', '/media/feature-ask.mp4', { timeout: 15_000 });
		await page.locator('.flist button[data-spot="camera"]').hover();
		await expect(video).toHaveAttribute('src', '/media/feature-camera.mp4');
		expect(await video.evaluate((v: HTMLVideoElement) => v.loop)).toBe(true);
	});
});

test('the demo timeline comes to the lengths the app shows', async ({ page }) => {
	await page.goto('./');
	const length = page.locator('[data-demo-length]');
	await expect(length).toHaveText('1:18.5');
	await page.locator('[data-ask="cut"]').click();
	await expect(length).toHaveText('0:41.3');
	for (const id of ['captions', 'titles', 'cards']) await page.locator(`[data-ask="${id}"]`).click();
	await expect(length).toHaveText('0:47.3');
	await page.locator('[data-demo-reset]').click();
	await expect(length).toHaveText('1:18.5');
	await expect(page.locator('[data-ask][aria-pressed="true"]')).toHaveCount(0);
});

test.describe('the narrowest phones', () => {
	test.skip(({ isMobile }) => isMobile, 'set widths on the desktop project only');

	test('every section heading starts on the same left edge as the h1', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('./');
		// The feature list's two column heads sit over their columns
		const lefts = await page.locator('h1, h2:not(.flist-h)').evaluateAll((hs) => hs.map((h) => `${h.textContent?.trim().slice(0, 24)}: ${Math.round(h.getBoundingClientRect().left)}`));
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
