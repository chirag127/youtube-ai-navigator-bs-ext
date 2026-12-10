---
type: Reference
description: Design decisions in the extension source, and the 2026-12-10 source restore.
tags: [decisions]
generated: { by: claude-code, at: 2026-12-10 }
---

# Decisions

- Vanilla ES modules, no bundler. The `extension/` folder loads unpacked as is.
- Bring your own Gemini key, stored in browser storage. No backend server.
- Free, mostly keyless data APIs for enrichment.
- Vitest with jsdom for tests, ESLint and Prettier for style.
- 2026-12-10 (owner decision, repo cleanup round 19): restore the source that `022f7d3`
  removed by mistake, from `d10d6b7`, as a new commit on `main` (no history rewrite).
- Not restored: `index.html`, `privacy.html`, `CNAME` (old GitHub Pages site on a dead
  subdomain) and `.github/workflows/megalinter.yml` plus `.mega-linter.yml` (auto-committed
  fixes on every push). The project and privacy pages live on the browser-extensions umbrella
  site, and `homepage_url` in the manifest points there.
- CI was rewritten to the scripts that exist (lint, format check, tests). The old workflow
  called `test:unit`, `test:e2e`, `build`, Playwright and Codecov, none of which the project has.
