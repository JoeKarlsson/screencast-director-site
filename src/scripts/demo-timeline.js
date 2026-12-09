// The publish-demo timeline under "Try it on a real recording": each ask toggles part of the real
// edit, and the clips, captions and titles slide to their new places and the length updates.

const demo = document.querySelector('[data-demo]');
if (demo) {
	const length = demo.querySelector('[data-demo-length]');
	const asks = [...demo.querySelectorAll('[data-ask]')];
	const segments = [...demo.querySelectorAll('.seg')];
	const marks = [...demo.querySelectorAll('.cap, .ttl')];
	// The raw recording plus both cards: the most the lanes ever have to fit
	const widest = 78.5 + 6;
	const on = (id) => demo.classList.contains(`did-${id}`);

	const duration = (seg) => {
		if (seg.classList.contains('card')) return on('cards') ? 3 : 0;
		if (seg.classList.contains('cut') && on('cut')) return 0;
		return seg.dataset.b - seg.dataset.a;
	};

	// A source second's place in the edit, so captions and titles move with the cuts
	function outputTime(second) {
		let t = 0;
		for (const [i, seg] of segments.entries()) {
			if (seg.classList.contains('card')) {
				if (i === 0) t += duration(seg);
				continue;
			}
			const a = Number(seg.dataset.a);
			const b = Number(seg.dataset.b);
			if (second <= b) return t + ((second - a) * duration(seg)) / (b - a);
			t += duration(seg);
		}
		return t;
	}

	// Each bar spans the whole lane and is clipped to its range, so moving it never re-lays out the page
	const place = (el, from, to) => {
		el.style.clipPath = `inset(0 ${100 - (to / widest) * 100}% 0 ${(from / widest) * 100}% round 4px)`;
	};

	function layout() {
		let t = 0;
		for (const seg of segments) {
			place(seg, t, t + duration(seg));
			t += duration(seg);
		}
		for (const m of marks) place(m, outputTime(Number(m.dataset.a)), outputTime(Number(m.dataset.b)));
		length.textContent = `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
	}

	for (const ask of asks) {
		ask.addEventListener('click', () => {
			const pressed = ask.getAttribute('aria-pressed') !== 'true';
			ask.setAttribute('aria-pressed', String(pressed));
			demo.classList.toggle(`did-${ask.dataset.ask}`, pressed);
			layout();
			if (pressed) window.plausible?.('Demo ask', { props: { name: ask.dataset.ask } });
		});
	}
	demo.querySelector('[data-demo-reset]').addEventListener('click', () => {
		for (const ask of asks) {
			ask.setAttribute('aria-pressed', 'false');
			demo.classList.remove(`did-${ask.dataset.ask}`);
		}
		layout();
	});
	layout();
}
