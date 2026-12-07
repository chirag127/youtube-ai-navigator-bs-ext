# YouTube AI Navigator

A Manifest V3 browser extension for YouTube. It adds AI summaries (Google Gemini, bring your own key), smart segments, an interactive transcript, and SponsorBlock skipping on the watch page.

## Current state of this branch

Commit `022f7d3` (`chore: sync before VM migration`) removed the tracked source from the working tree. Later commits (`9718fe3`, `bd99c09`) only add docs. The full extension source, tests and tooling are in commit `d10d6b7`. To restore a working copy for reading, use `git show d10d6b7:<path>` or `git archive d10d6b7 | tar -x -C <dir>` into a separate folder.

## Install (from d10d6b7 source)

1. Extract the `d10d6b7` tree.
2. Open `chrome://extensions/` and enable Developer mode.
3. Click Load unpacked and select the `extension/` folder.
4. Open a YouTube video.

## Run and test (from d10d6b7 source)

```bash
npm install
npm test           # vitest run (jsdom)
npm run lint       # eslint "extension/**/*.js"
npm run format:check
```

## Configuration

Settings live in browser storage, set on the Options page: Gemini API key, model, SponsorBlock toggle and feature toggles. There are no `.env` files.

## Project layout (d10d6b7)

- `extension/manifest.json`: MV3 manifest. Permissions `storage`, `cookies`. Host permissions `*://*/*` (all sites). Content script on `*://*.youtube.com/*`.
- `extension/background/`: service worker `sw.js`, message handlers, sender checks.
- `extension/content/`: content script, transcript, segments, in-page UI.
- `extension/api/`: Gemini client, prompts, SponsorBlock and other data API clients.
- `extension/services/`: chunking, segment rules, storage, cache.
- `extension/popup/`, `options/`, `onboarding/`, `history/`: UI surfaces.
- `extension/sidepanel/`: page listed in `web_accessible_resources` for youtube.com (in-page resource; the manifest has no `side_panel` key).
- `extension/lib/`: `marked-loader.js`.
- `extension/utils/`: config, model helpers, onboarding check, `yt.js`, segment `patterns/`.
- `extension/assets/`: icons.
- `tests/`: Vitest suites. `index.html`, `privacy.html`, `CNAME`: landing page.

See `okf/index.md` for more notes. License: MIT.
