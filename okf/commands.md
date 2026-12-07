---
type: Reference
description: npm scripts from package.json in commit d10d6b7.
tags: [commands, npm, vitest]
generated: {by: claude-code, at: 2026-12-07}
---

# Commands

These scripts exist in `package.json` at `d10d6b7`. They were not run: the current working tree has no `package.json`.

| Command | What it runs |
| --- | --- |
| `npm test` | `vitest run` with jsdom and `tests/setup.js` |
| `npm run test:watch` | `vitest` |
| `npm run lint` | `eslint "extension/**/*.js"` |
| `npm run lint:fix` | eslint with `--fix` |
| `npm run format` | `prettier --write` |
| `npm run format:check` | `prettier --check` |

Healthy output [GUESS]: Vitest ends with a summary like `Test Files  N passed`; eslint and prettier check print no errors and exit 0.

Gotcha: `.github/workflows/ci.yml` calls `npm run test:unit`, which is not defined in `package.json`. CI would fail at that step.
