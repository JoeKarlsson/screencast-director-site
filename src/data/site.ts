// The page's copy and facts, in one place. Facts come from the app's README and docs
// (github.com/JoeKarlsson/screencast-director) and the real publish-demo recording.

export const GH = 'https://github.com/JoeKarlsson/screencast-director';
// The newest release's zip: release.sh uploads it under this version-free name every time
export const DOWNLOAD = `${GH}/releases/latest/download/Screencast-Director.zip`;
export const RELEASES = `${GH}/releases/latest`;
export const DOCS = `${GH}/tree/main/docs`;
export const PRIVACY = `${GH}/blob/main/docs/privacy.md`;
export const CHANGELOG = `${GH}/blob/main/CHANGELOG.md`;
export const LICENSE = `${GH}/blob/main/LICENSE`;
export const PLAN_FORMAT = `${GH}/blob/main/docs/plan-format.md`;
export const CLI_DOCS = `${GH}/blob/main/docs/cli.md`;
export const JOE = 'https://www.joekarlsson.com';
// The version the Download button serves, read at build time so the footer and JSON-LD never lag a release
const latest = await fetch('https://api.github.com/repos/JoeKarlsson/screencast-director/releases/latest', {
	headers: { Accept: 'application/vnd.github+json', ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) },
});
if (!latest.ok) throw new Error(`Couldn't read the latest Screencast Director release: GitHub answered ${latest.status}`);
const release: { tag_name: string; published_at: string } = await latest.json();
export const VERSION = release.tag_name.replace(/^v/, '');
export const RELEASED = new Date(release.published_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const ISSUES = `${GH}/issues/new`;
export const CONTRIBUTING = `${GH}/blob/main/CONTRIBUTING.md`;
export const BUILD_FROM_SOURCE = `${GH}#build-from-source`;
export const REQUIREMENTS = 'Apple silicon, macOS 15 or later';
export const SETUP = 'On first launch, Getting Started walks you through permissions, a Whisper model and';
export const SETUP_CMD = 'brew install whisper-cpp ffmpeg';
export const NOT_NOTARIZED = 'Not notarized yet: the first launch needs Open Anyway in System Settings, Privacy & Security.';

export const TITLE = 'Screencast Director: an AI video editor for Mac screen recordings';
export const DESCRIPTION =
	'A free, open-source AI video editor for Mac screen recordings. It drafts the edit for you; ask Claude for changes, then fine-tune it on a real timeline.';

export const HEADLINE = 'Your screen recording, edited by AI before you open the timeline';
export const LEDE =
	'Screencast Director is a free, open-source AI video editor for Mac screen recordings. Record your demo and the edit is already drafted: dead air cut, typing sped up, zooms on your clicks, captions from what you said. Ask Claude for changes in plain words, then fine-tune anything yourself on a real timeline.';

// The three numbered pins on the editor screenshot, as percentages of the image
export const PINS = [
	{ n: 1, title: 'The draft', body: 'Cuts, speed-ups, zooms and captions, done when you stop recording.' },
	{ n: 2, title: 'Fine-tune by hand', body: 'Every cut, zoom, layout and title sits on a real timeline.' },
	{ n: 3, title: 'Ask Claude', body: 'Type the change you want. ⌘Z undoes it.' },
];

// publish-demo: plan.json and source.json in the recording's folder
export const RECORDED = '1:18.5';
export const EDITED = '0:47.3';

export interface Feature {
	id: string;
	title: string;
	body: string;
	hand: string;
	video: string;
	width: number;
	height: number;
	alt: string;
}

export const AI_FEATURES: Feature[] = [
	{
		id: 'draft',
		title: 'A first draft before you open it',
		body: 'Press ⌃⌥⌘R in any app, talk through your demo, press it again: the edit is already drafted. Dead air is cut, typing without talking plays fast, it zooms to your clicks and it captions what you said.',
		hand: 'C splits a clip, S changes its speed.',
		video: 'hero',
		width: 640,
		height: 360,
		alt: 'A demo edited by Screencast Director from a real recording: a title, karaoke captions, a camera bubble and a zoom',
	},
	{
		id: 'ask',
		title: 'Ask for the edit you want',
		body: "Type what you'd tell an editor. Claude changes the edit, and Claude Code checks stills of its own zooms and cuts before it answers. Use your Claude Code login, the Anthropic API or any OpenAI-compatible endpoint, local Ollama included. Skip it and everything else still works.",
		hand: '⌘Z undoes anything Claude changed.',
		video: 'ui-ai-provider',
		width: 640,
		height: 226,
		alt: 'The AI provider menu: Claude Code, the Anthropic API, or any OpenAI-compatible API',
	},
	{
		id: 'publish',
		title: 'Everything you post, drafted',
		body: 'Export 16:9, 9:16, square or 4:5, up to 4K. Publish writes captions, chapters, a timestamped transcript, a drafted description and thumbnails made from your clearest smiling frames.',
		hand: '⌘⇧E exports.',
		video: 'ui-publish',
		width: 760,
		height: 486,
		alt: 'Opening Publish and making captions, chapters and thumbnails',
	},
];

export const HAND_FEATURES: Feature[] = [
	{
		id: 'timeline',
		title: 'A real timeline when you want one',
		body: 'Clips, audio, words, zooms, layouts, titles, marks and B-roll each get a track. Split with C, add a zoom with Z, a title with T. ⌘/ lists every shortcut.',
		hand: 'Z adds a zoom; = and − change its level.',
		video: 'ui-timeline',
		width: 800,
		height: 511,
		alt: 'Trimming clips and adding a zoom on the timeline',
	},
	{
		id: 'camera',
		title: 'Your camera, framed',
		body: 'Drag to pick what stays centered, or press Center on My Face. Start from a color preset, then fine-tune. Switch between screen only, a camera bubble, side by side and camera only anywhere on the timeline.',
		hand: '1 to 4 switch the camera layout.',
		video: 'ui-camera',
		width: 800,
		height: 511,
		alt: 'Framing the camera, picking a color preset and switching layouts in the Camera inspector',
	},
	{
		id: 'profiles',
		title: 'Your look, saved and shareable',
		body: 'A profile holds your background, fonts, colors, logo, captions, music and camera settings. Export your profiles as a .sdpack and hand your look to someone else. Installing a pack never runs anything.',
		hand: 'Pick a profile in the inspector.',
		video: 'ui-profiles',
		width: 800,
		height: 511,
		alt: 'Switching between saved profiles, each with its own background, fonts and captions',
	},
];

export const PLAN_TITLE = 'The edit is a file';
export const PLAN_BODY =
	'Every project is a plan.json: cuts, speeds, zooms, layouts, captions. The director CLI runs the same Swift engine as the app, so a script or a coding agent can make the edit too.';
export const CLI_CODE = `director render ~/Movies/Screencast\\ Director/publish-demo --preset vertical
director publish ~/Movies/Screencast\\ Director/publish-demo --title "My demo"
director gif ~/Movies/Screencast\\ Director/publish-demo --from 10 --to 18`;

export const PRIVACY_TITLE = 'It stays on your Mac';
export const PRIVACY_BODY =
	"Speech is transcribed on your Mac with whisper.cpp. The app has no account, no analytics and no update check. The input log notes that a key was pressed, never what you typed. Your transcript only goes to the AI provider you picked, and the privacy page lists every network call the app can make.";

// Every answer comes from the app's README or docs/privacy.md
export const FAQ: { q: string; a: string }[] = [
	{ q: 'Is it really free?', a: "Yes. It's open source under the MIT license, with no paid version and no account." },
	{ q: 'Do I need to pay for an AI service?', a: 'No. Recording, the drafted edit, transcription and export all run on your Mac without one. Asking for edits is optional: it uses your Claude Code login, an Anthropic API key, or any OpenAI-compatible endpoint, including a local Ollama model.' },
	{ q: 'Which Macs does it run on?', a: 'Macs with Apple silicon on macOS 15 or later. There are no Intel, Windows or Linux builds.' },
	{ q: 'Why does macOS block the first launch?', a: "The app isn't notarized by Apple yet. Click Done, then open System Settings, Privacy & Security and click Open Anyway. You only do this once. A copy you build from source doesn't need it." },
	{ q: 'How do I update?', a: "The app doesn't check for updates. Download the new zip from this page or GitHub Releases and replace the app in Applications. Your projects stay where they are." },
	{ q: 'Where do my recordings go?', a: 'Each recording is a folder in ~/Movies/Screencast Director, unless you pick another folder in Settings. The edit is a plan.json in that folder.' },
];
