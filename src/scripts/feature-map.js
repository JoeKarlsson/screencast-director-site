// The editor screenshot plays clips of the real app. While nobody is choosing, it tours through every
// feature in list order, lighting its area and row. Hover, tap or focus a feature (an area or its row)
// and its clip loops until you leave; then the tour carries on from the next one.

const map = document.querySelector('[data-map]');
if (map) {
	const video = map.querySelector('[data-map-video]');
	const tip = map.querySelector('[data-tip]');
	const hint = document.querySelector('[data-map-hint]');
	const hintText = hint.textContent;
	const list = document.querySelector('.flist');
	const spots = [...map.querySelectorAll('.spot')];
	const rows = [...list.querySelectorAll('button[data-spot]')];
	const order = rows.map((r) => r.dataset.spot);
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
	const canHover = matchMedia('(hover: hover)');
	let current = null;
	let touring = false;
	let onScreen = false;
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

	function play() {
		if (!onScreen) return;
		// Moving to another feature pauses this play before it starts, which rejects it with AbortError
		video.play().catch((error) => {
			if (error.name !== 'AbortError') throw error;
		});
	}

	const counted = new Set();
	function light(id, { tour = false } = {}) {
		clearTimeout(pending);
		touring = tour;
		video.loop = !tour;
		// Counts each feature once per visit, and only when the visitor picked it (not the tour).
		if (!tour && id && !counted.has(id)) {
			counted.add(id);
			window.plausible?.('Feature', { props: { name: id } });
		}
		if (id === current) return;
		current = id;
		const spot = spots.find((s) => s.dataset.spot === id);
		map.classList.toggle('lit', Boolean(spot));
		for (const s of spots) s.classList.toggle('on', s === spot);
		for (const r of rows) {
			if (r.dataset.spot === id) r.setAttribute('aria-current', 'true');
			else r.removeAttribute('aria-current');
		}
		tip.classList.toggle('on', Boolean(spot));
		video.classList.remove('on');
		video.pause();
		if (!id) {
			hint.textContent = hintText;
			return;
		}

		const row = rows.find((r) => r.dataset.spot === id);
		// Names what's playing; on a phone, and for features with no area, it's the only label
		hint.textContent = row.querySelector('b').textContent;
		if (spot) {
			tip.querySelector('b').textContent = row.querySelector('b').textContent;
			tip.querySelector('span').textContent = row.querySelector('.d').textContent;
			placeTip(spot);
		}

		if (reduceMotion.matches) return;
		const src = `/media/feature-${id}.mp4`;
		if (!video.src.endsWith(src)) video.src = src;
		video.currentTime = 0;
		play();
	}

	const tourFrom = (id) => light(order[(order.indexOf(id) + 1) % order.length], { tour: true });
	video.addEventListener('ended', () => touring && tourFrom(current));

	// When the visitor lets go, the tour picks up after what they were watching
	const release = () => {
		if (reduceMotion.matches) light(null);
		else tourFrom(current ?? order.at(-1));
	};

	// A pointer passing over features on its way somewhere else shouldn't light (and download) each one
	const later = (action, ms) => {
		clearTimeout(pending);
		pending = setTimeout(action, ms);
	};

	// Hover starts on a real pointer move, not mouseenter: a scroll (the map bringing itself into view)
	// slides features under a still pointer, firing mouseenter only, and those counted as picks
	let hovered = null;
	for (const el of [...spots, ...rows]) {
		el.addEventListener('pointermove', () => {
			if (!canHover.matches || hovered === el) return;
			hovered = el;
			later(() => light(el.dataset.spot), 120);
		});
		el.addEventListener('mouseleave', () => {
			if (hovered === el) hovered = null;
			if (canHover.matches) clearTimeout(pending);
		});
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
	for (const area of [map, list]) area.addEventListener('mouseleave', () => canHover.matches && later(release, 150));
	// Moving from the list up to the map keeps the clip playing on the way
	map.addEventListener('mouseenter', () => clearTimeout(pending));
	list.addEventListener('focusout', (e) => {
		if (!list.contains(e.relatedTarget)) release();
	});
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') light(null);
	});

	// Clips play only while the map is on screen
	new IntersectionObserver(([entry]) => {
		onScreen = entry.isIntersecting;
		if (!onScreen) video.pause();
		else if (current) play();
		else if (!reduceMotion.matches) light(order[0], { tour: true });
	}).observe(map);
}
