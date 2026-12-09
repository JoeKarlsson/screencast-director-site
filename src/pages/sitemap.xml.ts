import type { APIRoute } from 'astro';
import { home } from '../data/home';

// The only page meant to be found; the 404 is left out (noindex)
export const GET: APIRoute = ({ site }) => {
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${new URL(home, site).href}</loc></url>\n</urlset>\n`,
		{ headers: { 'Content-Type': 'application/xml' } },
	);
};
