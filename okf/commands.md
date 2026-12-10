---
type: Reference
description: npm scripts from package.json in commit d10d6b7, with results measured on 2026-12-10.
tags: [commands, npm, vitest, eslint]
generated: {by: claude-code, at: 2026-12-10}
stale_after: 2027-03-10
---

# Commands

These scripts exist in `package.json` at `d10d6b7`. `main` has no `package.json`
since `022f7d3`, so run them on a checkout of `d10d6b7`.

| Command | What it runs |
| --- | --- |
| `npm install` | Installs devDependencies. `npm ci` fails: the lock file is out of sync (missing `@esbuild/*` entries). |
| `npm test` | `vitest run` with jsdom and `tests/setup.js` |
| `npm run test:watch` | `vitest` |
| `npm run lint` | `eslint "extension/**/*.js"` |
| `npm run lint:fix` | eslint with `--fix` |
| `npm run format` | `prettier --write` |
| `npm run format:check` | `prettier --check` |

There is no build script. The `extension/` folder loads unpacked.

## Healthy output (target)

- Vitest: `Test Files  119 passed (119)` and `Tests  453 passed (453)`.
- ESLint: no problems, exit 0.
- Prettier: `All matched files use Prettier code style!`.

## Measured on 2026-12-10 at d10d6b7

- `npm test`: `Test Files  104 failed | 15 passed (119)`, `Tests  266 failed | 187 passed (453)`.
  Most common errors: `ReferenceError: sf is not defined` (26), `ReferenceError: sg is not defined` (21),
  `document.querySelector.mockImplementation is not a function` (15).
- `npm run lint`: 2 errors (`no-dupe-keys` for `comments` and `metadata` in `extension/utils/config.js`)
  and 1 warning (unused `extId` in `extension/content/youtube-extractor.js`); exit 1.
- `npm run format:check`: `Code style issues found in 314 files`.

## Gotchas

- `.github/workflows/ci.yml` calls `npm run test:unit`, `npm run test:e2e` and `npm run build`;
  none is defined in `package.json`. It runs `npx playwright install`, but Playwright is not a
  devDependency. Its step named "Run Biome Linter and Formatter" runs `npm run lint`, which is ESLint.
  CI fails at `test:unit`.
- `.github/workflows/megalinter.yml` runs with `APPLY_FIXES: all` and auto-commits fixes on push.
