// The screen recordings play while at least half of one is on screen and pause when it leaves.
// A video the visitor paused stays paused. With reduced motion they stay on their first frame,
// and their controls play them on demand.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const videos = document.querySelectorAll('video[data-loop]');
const pausedByVisitor = new WeakSet();
// The pause event arrives after pause() returns, so the script marks its own pauses first
const pausedByScript = new WeakSet();

function pauseForScroll(video) {
	if (video.paused) return;
	pausedByScript.add(video);
	video.pause();
}

const observer = new IntersectionObserver(
	(entries) => {
		for (const { target, isIntersecting } of entries) {
			if (!isIntersecting) {
				pauseForScroll(target);
			} else if (!reduceMotion.matches && !pausedByVisitor.has(target)) {
				// A browser may refuse to autoplay (Low Power Mode), and a pause interrupts a pending play;
				// the poster and controls stay either way. Anything else is a real error.
				target.play().catch((e) => {
					if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') throw e;
				});
			}
		}
	},
	{ threshold: 0.5 },
);

for (const video of videos) {
	video.addEventListener('pause', () => {
		if (!pausedByScript.delete(video)) pausedByVisitor.add(video);
	});
	video.addEventListener('play', () => pausedByVisitor.delete(video));
	observer.observe(video);
}

reduceMotion.addEventListener('change', () => {
	if (reduceMotion.matches) for (const video of videos) pauseForScroll(video);
});
