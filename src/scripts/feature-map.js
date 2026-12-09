// Hover or tap an area of the editor screenshot, or its row in the list under it, and that area
// lights up, a note appears beside it and the matching clip of the real app plays over the screenshot.

const map = document.querySelector('[data-map]');
if (map) {
	const video = map.querySelector('[data-map-video]');
	const tip = map.querySelector('[data-tip]');
	const hint = document.querySelector('[data-map-hint]');
	const hintText = hint.textContent;
	const list = document.querySelector('.flist');
	const spots = [...map.querySelectorAll('.spot')];
	const rows = [...list.querySelectorAll('button[data-spot]')];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
	const canHover = matchMedia('(hover: hover)');
	let current = null;
	let pending = 0;

	video.addEventListener('playing', () => video.classList.add('on'));

	function placeTip(spot) {
		const box = map.getBoundingClientRect();
		const area = spot.getBoundingClientRect();
		const gap = 10;
		const below = area.bottom - box.top + gap;
		const above = area.top - box.top - tip.offsetHeight - gap;
		let top, left, origin;
		if (below + tip.offsetHeight <= box.height) {
			top = below;
		} else if (above >= 0) {
			top = above;
		} else {
			// A tall area (the inspector): beside it, on the left
			top = area.top - box.top;
			left = area.left - box.left - tip.offsetWidth - gap;
			origin = '100% 0';
		}
		left ??= Math.min(Math.max(gap, area.left - box.left), box.width - tip.offsetWidth - gap);
		tip.style.left = `${left}px`;
		tip.style.top = `${top}px`;
		// Grow out of the area the note points at
		const originX = Math.min(Math.max(area.left + area.width / 2 - box.left - left, 0), tip.offsetWidth);
		tip.style.transformOrigin = origin ?? `${originX}px ${top === above ? '100%' : '0'}`;
	}

	function light(id) {
		clearTimeout(pending);
		if (id === current) return;
		current = id;
		map.classList.toggle('lit', Boolean(id));
		for (const s of spots) s.classList.toggle('on', s.dataset.spot === id);
		for (const r of rows) {
			if (r.dataset.spot === id) r.setAttribute('aria-current', 'true');
			else r.removeAttribute('aria-current');
		}
		tip.classList.toggle('on', Boolean(id));
		video.classList.remove('on');
		video.pause();
		if (!id) {
			hint.textContent = hintText;
			return;
		}

		const row = rows.find((r) => r.dataset.spot === id);
		// On a phone the note is hidden, so the caption under the map names what's playing
		hint.textContent = row.querySelector('b').textContent;
		tip.querySelector('b').textContent = row.querySelector('b').textContent;
		tip.querySelector('span').textContent = row.querySelector('.d').textContent;
		placeTip(spots.find((s) => s.dataset.spot === id));

		if (reduceMotion.matches) return;
		const src = `/media/feature-${id}.mp4`;
		if (!video.src.endsWith(src)) video.src = src;
		video.currentTime = 0;
		// Moving to another area pauses this play before it starts, which rejects it with AbortError
		video.play().catch((error) => {
			if (error.name !== 'AbortError') throw error;
		});
	}

	// A pointer passing over areas on its way somewhere else shouldn't light (and download) each one
	const later = (id, ms) => {
		clearTimeout(pending);
		pending = setTimeout(() => light(id), ms);
	};

	for (const el of [...spots, ...rows]) {
		el.addEventListener('mouseenter', () => canHover.matches && later(el.dataset.spot, 120));
		el.addEventListener('mouseleave', () => canHover.matches && clearTimeout(pending));
		el.addEventListener('click', () => light(el.dataset.spot));
	}
	for (const r of rows) {
		r.addEventListener('focus', () => light(r.dataset.spot));
		// A row lower down can leave the map above the screen: bring it back so the clip is seen
		for (const type of ['click', 'focus']) {
			r.addEventListener(type, () => {
				const box = map.getBoundingClientRect();
				const shown = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
				if (shown < box.height / 2) map.scrollIntoView({ block: 'nearest', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
			});
		}
	}
	for (const area of [map, list]) area.addEventListener('mouseleave', () => canHover.matches && later(null, 150));
	// Moving from the list up to the map keeps the clip playing on the way
	map.addEventListener('mouseenter', () => clearTimeout(pending));
	list.addEventListener('focusout', (e) => {
		if (!list.contains(e.relatedTarget)) light(null);
	});
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') light(null);
	});
}
