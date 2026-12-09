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
export const REQUIREMENTS = 'Apple silicon, macOS 15+';
export const RELEASED_SHORT = new Date(release.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const TITLE = 'Screencast Director: an AI video editor for Mac screen recordings';
export const DESCRIPTION =
	'A free, open-source AI video editor for Mac screen recordings. It drafts the edit for you; ask Claude for changes, then fine-tune it on a real timeline.';

export const HEADLINE = 'Your screen recording, edited by AI before you open the timeline';
export const LEDE =
	'A free, open-source video editor for Mac. Stop recording and the first cut is done. Ask Claude for changes, then fine-tune it yourself.';

export interface Spot {
	id: string;
	kind: 'ai' | 'hand';
	title: string;
	body: string;
}

// The areas on src/assets/editor.png that play public/media/feature-<id>.mp4 when hovered or tapped.
// Clips and screenshot are the real app on the publish-demo recording (1:18.5 recorded, 0:44.3 edited).
export const SPOTS: Spot[] = [
	{ id: 'draft', kind: 'ai', title: 'The draft, done when you stop', body: 'Dead air cut, captions word by word, your name in a lower third. 1:18.5 recorded, 0:44.3 left.' },
	{ id: 'ask', kind: 'ai', title: 'Ask Claude', body: '"Tighten the pauses" takes it to 0:41.3 and lists each change. ⌘Z undoes it.' },
	{ id: 'publish', kind: 'ai', title: 'Everything you post, drafted', body: 'Captions, chapters, a transcript and thumbnails from your clearest camera frames.' },
	{ id: 'timeline', kind: 'hand', title: 'A real timeline', body: 'Every cut, zoom, layout and title is a bar you can drag. Z adds a zoom, C splits a clip.' },
	{ id: 'camera', kind: 'hand', title: 'Your camera, framed', body: 'Screen only, side by side, camera only or a bubble, anywhere on the timeline. 1 to 4 switch them.' },
];

// One-line features with no area on the screenshot, from docs/cli.md and the README
export const MORE: Spot[] = [
	{ id: 'speed', kind: 'ai', title: 'Speeds up the boring parts', body: 'Typing without talking plays at 3x and other mouse work at 1.5x. Talking stays at 1x.' },
	{ id: 'zoom', kind: 'ai', title: 'Zooms in on your clicks', body: 'Clusters of clicks and typing get a zoom, with nothing to keyframe.' },
	{ id: 'formats', kind: 'hand', title: 'Every format', body: '16:9, 9:16, square or 4:5, up to 4K.' },
	{ id: 'profiles', kind: 'hand', title: 'Your look, saved', body: 'A profile holds your fonts, colors, captions, music and logo. Share it as a .sdpack.' },
];

// The publish-demo edit from its plan.json (bin/director describe): source seconds kept or cut, plus
// the 3 s intro and outro cards, rounded to tenths so the kept parts add up to the 41.3 s the app shows.
export const DEMO_SEGMENTS: [number, number, 'card' | 'cut' | 'keep'][] = [
	[0, 3, 'card'], [0, 14.2, 'cut'], [14.2, 23.5, 'keep'], [23.5, 37.2, 'cut'], [37.2, 44.6, 'keep'],
	[44.6, 52.9, 'cut'], [52.9, 77.5, 'keep'], [77.5, 78.5, 'cut'], [0, 3, 'card'],
];
export const DEMO_TITLES: [number, number, string][] = [
	[14.6, 18.0, 'Joe Karlsson'], [39.8, 43.5, '⌃⌥⌘R records'], [59.4, 62.6, 'Chapter'],
];
export const DEMO_ASKS = [
	{ id: 'cut', label: 'Cut the dead air' },
	{ id: 'captions', label: 'Add captions' },
	{ id: 'titles', label: 'A lower third with my name, then titles' },
	{ id: 'cards', label: 'Add intro and outro cards' },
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
	{ q: 'What do I need to install?', a: 'On first launch, Getting Started shows which permissions are missing (screen and system audio recording, microphone, input monitoring, and optionally the camera) and gives you the command to download a Whisper model. If it says whisper-cli or ffmpeg is missing, run brew install whisper-cpp ffmpeg.' },
	{ q: 'Is it really free?', a: "Yes. It's open source under the MIT license, with no paid version and no account." },
	{ q: 'Do I need to pay for an AI service?', a: 'No. Recording, the drafted edit, transcription and export all run on your Mac without one. Asking for edits is optional: it uses your Claude Code login, an Anthropic API key, or any OpenAI-compatible endpoint, including a local Ollama model.' },
	{ q: 'Which Macs does it run on?', a: 'Macs with Apple silicon on macOS 15 or later. There are no Intel, Windows or Linux builds.' },
	{ q: 'Why does macOS block the first launch?', a: "The app isn't notarized by Apple yet. Click Done, then open System Settings, Privacy & Security and click Open Anyway. You only do this once. A copy you build from source doesn't need it." },
	{ q: 'How do I update?', a: "The app doesn't check for updates. Download the new zip from this page or GitHub Releases and replace the app in Applications. Your projects stay where they are." },
	{ q: 'Where do my recordings go?', a: 'Each recording is a folder in ~/Movies/Screencast Director, unless you pick another folder in Settings. The edit is a plan.json in that folder.' },
];
