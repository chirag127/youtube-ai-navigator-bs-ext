---
type: Reference
description: npm scripts in package.json, with results measured on 2026-12-10 after the source restore.
tags: [commands, npm, vitest, eslint]
generated: { by: claude-code, at: 2026-12-10 }
stale_after: 2027-03-10
---

# Commands

| Command                | What it runs                                 |
| ---------------------- | -------------------------------------------- |
| `npm ci`               | Installs devDependencies from the lock file. |
| `npm test`             | `vitest run` with jsdom and `tests/setup.js` |
| `npm run test:watch`   | `vitest`                                     |
| `npm run lint`         | `eslint "extension/**/*.js"`                 |
| `npm run lint:fix`     | eslint with `--fix`                          |
| `npm run format`       | `prettier --write`                           |
| `npm run format:check` | `prettier --check`                           |

There is no build script. The `extension/` folder loads unpacked.
CI (`.github/workflows/ci.yml`) runs `npm ci`, lint, format check and tests on Node 20.

## Healthy output (target)

- Vitest: `Test Files  119 passed (119)` and `Tests  453 passed (453)`.
- ESLint: no problems, exit 0.
- Prettier: `All matched files use Prettier code style!`.

## Measured on 2026-12-10

- `npm run lint`: no problems, exit 0 (after removing the dead duplicate `comments` and
  `metadata` keys in `extension/utils/config.js` and an unused `extId`).
- `npm run format:check`: all files pass.
- `npm test`: `Test Files  104 failed | 15 passed (119)`, `Tests  266 failed | 187 passed (453)`.
  Top errors: `sg is not defined` (41), `Cannot read properties of undefined (reading 'mockImplementation')` (32),
  `sf is not defined` (27), `document.querySelector.mockImplementation is not a function` (19).
  Cause: the suites still mock `extension/utils/shortcuts/*`, which commit `7c700ad` removed.

## Gotchas

- `npm install` warns that the `esbuild` postinstall script is blocked by `allowScripts`; Vitest still runs.
- `tests/core/import-integrity.test.js` scans `extension/utils/shortcuts`, which no longer exists.
