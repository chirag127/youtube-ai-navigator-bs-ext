---
type: Architecture
description: Structure of the MV3 extension as found in commit d10d6b7.
tags: [architecture, mv3, extension]
generated: {by: claude-code, at: 2026-12-07}
---

# Architecture

Source is read from commit `d10d6b7`. The current `HEAD` has no source files.

- Manifest V3. Service worker `background/sw.js` is an ES module.
- Content script `content/main.js` and `content/content.css` run on `*://*.youtube.com/*` at `document_idle`.
- The content script extracts video data and transcript, then messages the service worker.
- `background/handlers/` has `analyze-video`, `cache`, `chat`, `chat-history`, `comments`, `comments-storage`, `fetch-transcript`, `get-lyrics`, `history`, `metadata`, `segments`, `settings`, `summary`, `transcribe-audio`, `video-data` and `video-info` (`.js`).
- `background/security/` holds a sender check and a validator.
- `api/` holds the Gemini client, prompt templates and clients for SponsorBlock, DeArrow, TMDB, IGDB, MusicBrainz, Genius, Wikidata, OpenLibrary, Open-Meteo, Semantic Scholar, Google Fact Check, NewsData and Datamuse.
- `services/` holds chunking, segment rules, storage and cache.
- UI surfaces: popup, options page (`options/opts.html`), onboarding, history. `sidepanel/` is only a youtube.com `web_accessible_resources` entry (no `side_panel` manifest key, no `sidePanel` permission).
- `host_permissions` is `*://*/*`.
