// Hover or tap an area of the editor screenshot, or its row in the list under it, and that area
// lights up, a note appears beside it and the matching clip of the real app plays over the screenshot.

const map = document.querySelector('[data-map]');
if (map) {
	const video = map.querySelector('[data-map-video]');
	const tip = map.querySelector('[data-tip]');
	const spots = [...map.querySelectorAll('.spot')];
	const rows = [...document.querySelectorAll('.flist button[data-spot]')];
	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
	let current = null;

	const showVideo = () => video.classList.add('on');
	video.addEventListener('playing', showVideo);

	function placeTip(spot) {
		const box = map.getBoundingClientRect();
		const area = spot.getBoundingClientRect();
		const gap = 10;
		let top = area.bottom - box.top + gap;
		if (top + tip.offsetHeight > box.height) top = area.top - box.top - tip.offsetHeight - gap;
		if (top < 0) top = gap;
		const left = Math.min(Math.max(gap, area.left - box.left), box.width - tip.offsetWidth - gap);
		tip.style.left = `${left}px`;
		tip.style.top = `${top}px`;
	}

	function light(id) {
		if (id === current) return;
		current = id;
		map.classList.toggle('lit', Boolean(id));
		for (const s of spots) s.classList.toggle('on', s.dataset.spot === id);
		for (const r of rows) r.setAttribute('aria-pressed', String(r.dataset.spot === id));
		tip.classList.toggle('on', Boolean(id));
		video.classList.remove('on');
		video.pause();
		if (!id) return;

		const row = rows.find((r) => r.dataset.spot === id);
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

	for (const el of [...spots, ...rows]) {
		el.addEventListener('mouseenter', () => light(el.dataset.spot));
		el.addEventListener('click', () => light(el.dataset.spot));
	}
	for (const r of rows) r.addEventListener('focus', () => light(r.dataset.spot));
	map.addEventListener('mouseleave', () => light(null));
	document.querySelector('.flist').addEventListener('mouseleave', () => light(null));
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') light(null);
	});
}
