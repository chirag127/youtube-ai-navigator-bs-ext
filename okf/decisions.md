---
type: Reference
description: Design decisions evident from the d10d6b7 source and README.
tags: [decisions]
generated: {by: claude-code, at: 2026-12-07}
---

# Decisions

- Vanilla ES modules, no bundler. The `extension/` folder loads unpacked as is. `ci.yml` assumes a WXT `npm run build`, which conflicts with this; the workflow is stale [GUESS].
- Bring your own Gemini key, stored in browser storage. No backend server.
- Free, mostly keyless data APIs for enrichment.
- Vitest with jsdom for tests, ESLint and Prettier for style.
- Source was removed from the tree at `022f7d3` before a VM migration. `d10d6b7` is the last full tree.
