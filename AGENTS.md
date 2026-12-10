# YouTube AI Navigator agent instructions

## What this repo is

`chirag127/youtube-ai-navigator-bs-ext` is a Manifest V3 browser extension for
YouTube. It adds Gemini summaries (bring your own key), smart segments, an
interactive transcript and SponsorBlock skipping on the watch page.

- Vanilla ES modules, no bundler. The `extension/` folder loads unpacked as is.
- Tests: Vitest with jsdom. Style: ESLint 8 and Prettier.
- Default branch: `main`. Listed on the browser-extensions umbrella site
  (`chirag127/browser-extensions`), which pins this repo as a submodule.

## History

- Commit `022f7d3` (`chore: sync before VM migration`) removed the source from
  `main` by mistake. The source, tests and tooling were restored from
  `d10d6b7` on 2026-12-10. The old GitHub Pages files (`index.html`,
  `privacy.html`, `CNAME`) and the MegaLinter auto-commit workflow were not
  restored; the umbrella site holds the project and privacy pages.

## Commands

Node 20 or later.

| Job          | Command                | Notes                                       |
| ------------ | ---------------------- | ------------------------------------------- |
| Install      | `npm ci`               |                                             |
| Lint         | `npm run lint`         | `eslint "extension/**/*.js"`                |
| Format check | `npm run format:check` | `prettier --check`                          |
| Test         | `npm test`             | `vitest run`, jsdom, `tests/setup.js`       |
| Build        | none                   | No build script; load `extension/` unpacked |

CI (`.github/workflows/ci.yml`) runs install, lint, format check and tests.

Healthy output:

```text
npm run lint          -> no problems, exit 0
npm run format:check  -> All matched files use Prettier code style!
npm test              -> Test Files  119 passed (119)
```

Current results (2026-12-10): lint and format check pass. Tests do not:
`Test Files  104 failed | 15 passed (119)`, `Tests  266 failed | 187 passed (453)`.
Most suites still mock the removed `extension/utils/shortcuts/` module
(commit `7c700ad` replaced the shortcuts with native APIs) and use helpers
such as `sf` and `sg` that no longer exist. Fix the tests to match the code;
never delete or weaken them.

## Constraints

- Never commit API keys. The Gemini key lives in browser storage only.
- Keep the extension bundler-free unless the owner decides otherwise.
- `host_permissions` is `*://*/*`; justify any new permission.
- After a change to permissions, network calls or stored data, update the
  privacy data in the umbrella repo's `site/site.config.json`.
- Public repo: run betterleaks and a private-path scan before each push.
- Conventional commits, linear history, GitHub noreply commit identity.

## Knowledge

Durable notes (architecture, commands, decisions): [okf/index.md](okf/index.md).
