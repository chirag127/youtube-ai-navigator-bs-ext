# YouTube AI Navigator agent instructions

## What this repo is

`chirag127/youtube-ai-navigator-bs-ext` is a Manifest V3 browser extension for
YouTube. It adds Gemini summaries (bring your own key), smart segments, an
interactive transcript and SponsorBlock skipping on the watch page.

- Vanilla ES modules, no bundler. The `extension/` folder loads unpacked as is.
- Tests: Vitest with jsdom. Style: ESLint 8 and Prettier.
- Default branch: `main`. Part of the browser-extensions umbrella repo.

## State of `main` (read first)

- Commit `022f7d3` (`chore: sync before VM migration`) removed the tracked
  source from `main`. `main` now holds only docs: `README.md`, `AGENTS.md`
  and `okf/`.
- The last full tree (source, tests, tooling, CI) is commit `d10d6b7`.
  Read or run the source from that commit.
- Restoring the source onto `main` is an open decision for the owner. Do not
  restore it, rewrite history or force-push without asking.

## Commands

Run these on a checkout of `d10d6b7` (Node 20 in CI).

| Job | Command | Notes |
| --- | --- | --- |
| Install | `npm install` | `npm ci` fails: the lock file is out of sync (missing `@esbuild/*` entries) |
| Test | `npm test` | `vitest run`, jsdom, `tests/setup.js` |
| Lint | `npm run lint` | `eslint "extension/**/*.js"` |
| Format check | `npm run format:check` | `prettier --check` |
| Build | none | No build script; load `extension/` unpacked |

Healthy output (target):

```text
 Test Files  119 passed (119)
      Tests  453 passed (453)
```

`npm run lint` prints no problems and exits 0. `npm run format:check` ends
with `All matched files use Prettier code style!`.

Current results (measured 2026-12-10 at `d10d6b7`; not healthy yet):

- Tests: 104 of 119 files fail, 266 of 453 tests fail. Main causes are
  missing test helpers (`sf`, `sg` not defined) and mocks that are not
  `vi.fn()`.
- Lint: 2 errors, duplicate keys `comments` and `metadata` in
  `extension/utils/config.js`; 1 unused-variable warning.
- Format check: 314 files flagged.
- `.github/workflows/ci.yml` calls `test:unit`, `test:e2e` and `build`,
  which `package.json` does not define, so CI fails.

## Constraints

- Never commit API keys. The Gemini key lives in browser storage only.
- Keep the extension bundler-free unless the owner decides otherwise.
- `host_permissions` is `*://*/*`; justify any new permission.
- At `d10d6b7`, the MegaLinter workflow auto-commits fixes on every push.
- Public repo: scan for secrets and private paths before each push.
- Conventional commits, linear history, GitHub noreply commit identity.

## Knowledge

Durable notes (architecture, commands, decisions): [okf/index.md](okf/index.md).
