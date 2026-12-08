# Contributing to Bidi Scope

Thank you for your interest in contributing to **Bidi Scope**!

## Core Principles

All contributions must preserve Bidi Scope's non-negotiable guarantees:

1. **Free & Open Source (MIT)** — no paywalls, tracking, analytics, ads, or external paid APIs.
2. **100% Local Processing** — user text and files must never leave the browser or be saved in `localStorage`/`IndexedDB`.
3. **Zero External Runtime CDNs** — keep all scripts, styles, icons, and Unicode datasets local under `docs/`.
4. **Standards-Grounded** — follow official Unicode specifications (UAX #9, UAX #15, UAX #29, UTS #39) and RFC 8259 / RFC 6901. Never invent ad-hoc Unicode classifications.
5. **Backward Compatibility** — keep `bidi_scope.py` (CLI 0.1.0), `docs/core.js`, `docs/workbench.js`, and existing tests passing.

## Development Workflow

```sh
# 1. Install local preview dependency (Express is used only for local preview, never by GitHub Pages)
npm install

# 2. Rebuild static site pages into docs/ after editing scripts/site-content.mjs or scripts/build-site.mjs
npm run build:site

# 3. Rebuild UTS #39 confusables dataset if scripts/vendor/confusables.txt is updated
npm run build:confusables

# 4. Run all verification tests
python3 -m unittest discover -s tests -v
npm test
npm run lint
```

## Guidelines for Pull Requests

- Use synthetic test strings only — never commit confidential localization files or proprietary source code.
- Keep `docs/engine.js` free of DOM dependencies so it remains portable to Node.js, Web Workers, and IDE extensions.
- Never use `innerHTML`, `document.write`, or `eval` on untrusted text.
- If adding new UI pages or guides, update `scripts/site-content.mjs`, run `npm run build:site`, and verify `tests/seo-and-site.test.cjs` passes cleanly.
