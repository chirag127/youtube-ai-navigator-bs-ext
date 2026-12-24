# YouTube AI Navigator

A Manifest V3 browser extension for YouTube. It adds AI summaries (Google Gemini, bring your own key), smart segments, an interactive transcript, chat about the video, comment analysis and SponsorBlock skipping on the watch page.

Project page, privacy policy and guides: <https://browser-extensions-buj.pages.dev/youtube-ai-navigator/>

It is not in a browser store yet. Load it from source.

## Install

1. Clone the repository: `git clone https://github.com/chirag127/youtube-ai-navigator-bs-ext.git`
2. Open `chrome://extensions/` (or `edge://extensions/`) and turn on Developer mode.
3. Click Load unpacked and select the `extension/` folder.
4. Open a YouTube video. The setup guide asks for your Gemini API key.

## Develop

The extension has no build step. The `extension/` folder loads as is.

```sh
npm ci
npm run lint          # ESLint on extension/**/*.js
npm run format:check  # Prettier
npm test              # Vitest with jsdom
```

Known issue: many Vitest suites are out of date. They still mock a removed `extension/utils/shortcuts/` module, so `npm test` reports failures (266 of 453 tests on 2026-12-10). Lint and format checks pass.

## Configuration

Settings live in browser storage and are set on the options page: Gemini API key, model, SponsorBlock, segment actions and feature switches. There are no `.env` files.

Settings exports contain portable preferences only; API credentials, custom prompts, endpoints and channel lists are excluded. Importing a preferences file preserves existing credentials when the file omits them. Browser sync storage is unchanged: this export protection does not disable browser sync or filesystem/cloud backups.

## Layout

- `extension/manifest.json`: MV3 manifest. Permissions `storage`, `cookies`. Host permissions `*://*/*`. Content script on `*://*.youtube.com/*`.
- `extension/background/`: service worker `sw.js`, message handlers, sender checks.
- `extension/content/`: content script, transcript, segments, in-page panel.
- `extension/api/`: Gemini client, prompts, SponsorBlock and other data API clients.
- `extension/services/`: chunking, segment rules, storage, cache.
- `extension/popup/`, `options/`, `onboarding/`, `history/`, `sidepanel/`: extension pages.
- `tests/`: Vitest suites.

## History

Commit `022f7d3` (`chore: sync before VM migration`) removed the source from `main` by mistake. It was restored from commit `d10d6b7` on 2026-12-10.

More notes: [okf/index.md](okf/index.md). License: [MIT](LICENSE).
