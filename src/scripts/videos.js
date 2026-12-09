// The screen recordings play while they're on screen and pause when they leave it.
// With reduced motion they stay on their first frame, and their controls play them on demand.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const videos = document.querySelectorAll('video[data-loop]');

const observer = new IntersectionObserver((entries) => {
	for (const { target, isIntersecting } of entries) {
		if (isIntersecting && !reduceMotion.matches) {
			// A browser may refuse to autoplay (Low Power Mode), and a pause interrupts a pending play;
			// the poster and controls stay either way. Anything else is a real error.
			target.play().catch((e) => {
				if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') throw e;
			});
		} else {
			target.pause();
		}
	}
});

for (const video of videos) observer.observe(video);
