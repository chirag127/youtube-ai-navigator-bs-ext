# Contributing to YouTube AI Navigator

Thank you for helping. This file says how to set up the project and send a change.

## Report a bug or ask for a feature

- Search the [existing issues](https://github.com/chirag127/youtube-ai-navigator-bs-ext/issues) first.
- Open a new issue with the bug report template. Give the steps, what you expected, what
  happened, and your browser and extension version.
- Report security problems as described in [SECURITY.md](SECURITY.md), not in a public issue.

## Set up

You need Node.js 20 or later and npm.

```sh
git clone https://github.com/chirag127/youtube-ai-navigator-bs-ext.git
cd youtube-ai-navigator-bs-ext
npm ci
```

The extension has no build step. Open `chrome://extensions`, turn on Developer mode, click
Load unpacked and select the `extension` folder.

## Checks

```sh
npm run lint          # ESLint on extension/**/*.js
npm run format:check  # Prettier
npm test              # Vitest with jsdom
```

CI runs the same three commands on every push and pull request to `main`.

## Code style

- Plain JavaScript ES modules. No bundler and no framework.
- Prettier settings are in `.prettierrc.json`. Run `npm run format` before you commit.
- Add or update a Vitest test for each behavior change.
- Never commit API keys. Keys live in the extension's browser storage only.

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Make the change and run the checks.
3. Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) messages, for
   example `fix: correct transcript parsing`.
4. Open a pull request against `main` and describe what changed and why.

## License

By contributing, you agree that your contributions are licensed under the
[MIT License](../LICENSE).
