# Decisions

Joe's verdicts on the site's design, newest last. These outrank DESIGN.md.

## 2026-12-09: round 1 (six directions: timeline, ask for it, marked-up transcript, shortcut, slate, before and after)

- **Positioning:** lead with what it is, an AI video editor for screen recordings: you edit by asking, then fine-tune it yourself. Round 1 buried that.
- **Headline:** A's "Your screencast, edited before you open the timeline" is the right idea; make it clearer that this is an AI editor.
- **"The talking rule": gone everywhere.** Joe strongly dislikes the name and wants it nowhere on the site. Describe what the draft does (cuts dead air, speeds up typing, zooms to clicks, captions) without naming a rule.
- **Palette:** B's (white, biro blue #1a4be0, one black band) for its cleanness.
- **Logo:** B's braces-and-play mark is out. Wants a mark with an AI signal in it.
- **Concept:** the timeline (A) is okay, but the site should read as "editor plus AI", not only a timeline.

## 2026-12-09: round 2 (R1 editor labeled, R2 ask then fine-tune, R3 timeline with an AI track; logos L1-L4)

- **Approved: R1**, "Your screen recording, edited by AI before you open the timeline": the real editor screenshot with three numbered pins (the draft, the timeline, the Ask box), features split into "What the AI does" and "What you fine-tune".
- **Logo: L2**, three timeline clips with a four-point spark beside them (picked over the chat bubble, the talking clip and the spark playhead).

## 2026-12-09: launch scope

- **Add now:** an FAQ, the version and release date beside Download, and a "report a bug or contribute" block, all from facts the app's docs already state. A demo or before-and-after video comes after the tour re-record.
- **Domain:** screencast.joekarlsson.com.
- **Public repo:** paraphrase Joe's quotes here rather than quote profanity; the clips showing his face and room stay.

## 2026-12-09: review of the built page

- **Hero note is messy:** the four lines under Download (version, requirements, setup, notarization) are too much up front.
- **"What the AI does" doesn't work:** big videos with paragraphs beside them. Wants a more concise list of features.
- **Too much text up front.**
- **Editor screenshot is out of date**, and the pins do nothing on hover. Wants the page more interactive; it reads flat.
## 2026-12-09: round 3 (A hover the editor, B pick a feature, C try the Ask box)

- **Approved: A and C together.** The shorter hero (lede, Download, one meta line; setup and notarization move to the FAQ), the editor screenshot with hover/tap areas linked to a short list (A), and the clickable publish-demo timeline drawn from its real plan.json followed by a two-column list of one-line features (C). The six big video rows go.
- **Fresh editor screenshot:** OK to take over the Mac to capture one with `macos/app-shot.sh`.

- **Links that leave the page open in a new tab** (GitHub, docs, sources, anything off-site). Download stays in place: it downloads a file.
- **Videos over stills:** it's a video app, so the features should show as videos rather than a still screenshot. (Joe, mid-build of A and C.)

## 2026-12-09: review of the hover-to-play build

- **The hero video plays on arrival**, not only on hover.
- **Clips are too slow and unclear:** gaps and pauses make it hard to see what's happening. Tighten or speed them up, and loop while hovered.
- **Every feature gets a clip,** including speed-ups, zooms on clicks, every format and saved looks, not just the five on the screenshot.
- **"It stays on your Mac" is way too long.**
