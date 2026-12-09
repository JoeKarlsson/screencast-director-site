// Screenshots scripts/share-card.html to public/og.png (link previews) and social-preview.png (the GitHub repo's
// social preview, uploaded by hand in the repo settings). Run after changing the card: `npm run share-card`
import { chromium } from '@playwright/test';

const card = new URL('share-card.html', import.meta.url).href;
const out = (name) => new URL(`../${name}`, import.meta.url).pathname;

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
try {
	for (const [name, width, height] of [['public/og.png', 1200, 630], ['social-preview.png', 1280, 640]]) {
		const page = await browser.newPage({ viewport: { width, height } });
		await page.goto(card);
		await page.addStyleTag({ content: `body{--w:${width}px;--h:${height}px}` });
		await page.evaluate(() => document.fonts.ready);
		await page.screenshot({ path: out(name) });
		console.log(`wrote ${name}`);
		await page.close();
	}
} finally {
	await browser.close();
}
