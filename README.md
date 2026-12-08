# Bidi Scope — Unicode Inspector & Text Security Toolkit

[العربية](README.ar.md) · **[Open Bidi Scope Web App](https://mshjooffice-bit.github.io/bidi-scope/)**

Bidi Scope is a free, open-source (MIT) toolkit for inspecting invisible Unicode characters, bidirectional text controls (RTL/LTR), Trojan Source indicators, official UTS #39 confusable characters, and UTF-8 / JSON localization files.

Everything runs **100% locally in your browser** — no accounts, no file uploads, no ads, no analytics, no external runtime CDNs, and no paid APIs.

![Bidi Scope 3.0 Overview](docs/assets/og-card.svg)

---

## Web Edition 3.0 — Key Capabilities

- **Invisible Character Inspector**: Detects Zero Width Space (`U+200B`), ZWNJ (`U+200C`), ZWJ (`U+200D`), BOM (`U+FEFF` start and mid-string), Word Joiner (`U+2060`), Soft Hyphen (`U+00AD`), Non-Breaking Spaces (`U+00A0`, `U+202F`, `U+2000–U+200A`), Variation Selectors (`VS1–VS16` & Supplement), Unicode Tag characters (`U+E0000–U+E007F`), non-whitespace C0/C1 controls, and all UAX #9 directional controls — displaying official Unicode 18.0.0 names, General Categories, positions, likely causes, and context-aware review levels.
- **Bidirectional Text Inspector (UAX #9 policy subset)**: Preserves all V2.0 rules (`directional-override`, optional `legacy-embedding`, `unmatched-pdf`, `unmatched-pdi`, `implicit-embedding-close`, `unclosed-scope`), detects mixed RTL/LTR lines, and provides a **Stored Logical Order Inspector** showing memory order and active directional scope depth.
- **Safe, Selective Unicode Text Cleaner**: Independent opt-in checkboxes per character category, live before/after diff preview, counts of removed/replaced/protected characters, copy/download cleaned copy, and optional Unicode normalization (`None` default; `NFC`, `NFD`, `NFKC`, `NFKD` opt-in). Protects Arabic diacritics (Tashkeel), legitimate Arabic/Persian shaping joiners, and Emoji ZWJ sequences by default. Never modifies original files or JSON keys.
- **Trojan Source & Official UTS #39 Confusables Review**: Screens text and source files (`.txt`, `.json`, `.csv`, `.md`, `.html`, `.xml`, `.js`, `.ts`, `.py`, `.css`, `.yaml`) as untrusted plain text for directional overrides, unbalanced scopes, non-flag Unicode tags, invisible characters inside identifiers, mixed-script identifiers, and identifier skeleton collisions using all **6,712 official mappings** from Unicode UTS #39 `confusables.txt` v18.0.0 (lazy-loaded locally on demand).
- **Unicode Text Compare**: Side-by-side code-point comparison showing UTF-8 bytes, UTF-16 code units, Unicode code points, grapheme clusters (`Intl.Segmenter`), invisible character deltas, normalization equivalence (`NFC`/`NFD`/`NFKC`/`NFKD`), and UTS #39 confusable skeleton equivalence.
- **JSON & Localization Inspector (RFC 8259 & RFC 6901)**: Rejects malformed JSON, invalid UTF-8, and duplicate member names; inspects values independently with optional key scanning; reports exact RFC 6901 JSON Pointers; cleans string values non-destructively while preserving keys, numeric lexemes, whitespace, and unrelated escapes.
- **International, Accessible & Fast**: Dedicated English (`/`) and native Arabic RTL (`/ar/`) tool pages and technical guides, light/dark theme, Simple vs. Developer workspace views, local Web Worker offloading for files > 64 KiB with Cancel support, and zero runtime external dependencies.

### Dedicated Web Tools

| Tool | English URL | Arabic URL |
|---|---|---|
| Full Toolkit Workspace | `/` | `/ar/` |
| Invisible Character Detector | `/invisible-character-detector/` | `/ar/invisible-character-detector/` |
| Unicode Text Cleaner | `/unicode-text-cleaner/` | `/ar/unicode-text-cleaner/` |
| Bidirectional RTL Inspector | `/bidi-inspector/` | `/ar/bidi-inspector/` |
| Trojan Source Detector | `/trojan-source-detector/` | `/ar/trojan-source-detector/` |
| Unicode Text Compare | `/unicode-text-compare/` | `/ar/unicode-text-compare/` |
| JSON Localization Checker | `/json-localization-checker/` | `/ar/json-localization-checker/` |
| Unicode Confusables (UTS #39) | `/unicode-confusables/` | `/ar/unicode-confusables/` |
| Technical Guides | `/guides/` | `/ar/guides/` |

---

## Standards & Data Attribution

- **Unicode Standard 18.0.0**: UAX #9 (Bidirectional Algorithm — policy subset), UAX #15 (Normalization Forms), UAX #29 (Text Segmentation), UTS #39 (Unicode Security Mechanisms).
- **UTS #39 Confusables Dataset**: Compiled into `docs/data/confusables.js` directly from official `https://www.unicode.org/Public/security/latest/confusables.txt` (Version 18.0.0, Date: 2026-08-06, 6,712 entries). Distributed under the [Unicode License v3](https://www.unicode.org/terms_of_use.html), Copyright © 1991–2026 Unicode, Inc.
- **JSON Processing**: RFC 8259 & RFC 6901 (JSON Pointer).

---

## Running Locally & Rebuilding Static Assets

The published GitHub Pages site lives entirely in `docs/` and requires **no server-side runtime or build step on GitHub Pages**.

### Preview locally with Node.js (Express preview server)
```sh
npm install
npm run dev
# Opens local preview at http://localhost:3000/ and http://localhost:3000/bidi-scope/
```

### Preview locally with Python (zero npm dependencies)
```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
# Open http://127.0.0.1:8000/
```

### Rebuild static pages or UTS #39 dataset
```sh
npm run build:confusables   # Rebuilds docs/data/confusables.js from scripts/vendor/confusables.txt
npm run build:site          # Rebuilds all EN/AR HTML pages, 404.html, and sitemap.xml into docs/
npm run build               # Rebuilds site + syntax-checks all scripts
```

### Run all tests
```sh
python3 -m unittest discover -s tests -v   # Python CLI tests (28 tests)
npm test                                    # V2 backward-compat + V3 engine + SEO tests (88 tests)
```

---

## Python CLI (`bidi_scope.py` — Version 0.1.0)

> **Web 3.0 vs. Python CLI 0.1.0**: Web 3.0 adds the Invisible Character Inspector, Flexible Safe Cleaner, Trojan Source & UTS #39 Confusables review, and Unicode Text Compare in the browser. The standalone Python CLI remains at **version 0.1.0** with full backward compatibility for CI/terminal bidirectional policy linting.

Python 3.9+, standard library only, zero dependencies:

```sh
python3 bidi_scope.py locales/ar.json
python3 bidi_scope.py message.txt --json
python3 bidi_scope.py locales/ar.json --forbid-embeddings
python3 bidi_scope.py - --mode json --json < locales/ar.json
```

Exit codes: `0` (clean), `1` (policy findings detected), `2` (invalid input, read error, or resource limit).

---

## Limits, Scope & Privacy

- **Processing Limits**: Up to 10 inputs, 1 MiB per input, 5 MiB total batch; 128 JSON nesting levels; 125 active directional scopes; 512 code-point JSON pointers; 200 retained findings per category (full counts always reported).
- **Privacy**: Selected files and pasted text stay strictly inside browser memory and are never uploaded or saved to `localStorage`/`IndexedDB`. Only optional non-sensitive UI theme preference (`light`/`dark`) is stored locally. Exported JSON reports omit raw text snippets by default, but include filenames and JSON pointers — keep confidential reports private.
- **Honest Scope**: Bidi Scope is a policy linter and Unicode inspector, not a full UAX #9 layout rendering engine, semantic compiler analyzer, or AI authorship detector. Findings are review signals, not proof of malicious intent, and a clean result is not an absolute security certification.
- **Reusable Core Engine**: `docs/engine.js` has zero DOM dependencies and is structured for reuse in Node.js, Web Workers, or future editor extensions (such as VS Code).

---

## Contributing, Security & License

- **Contributing**: See [CONTRIBUTING.md](CONTRIBUTING.md).
- **Security Policy**: See [SECURITY.md](SECURITY.md) for responsible vulnerability reporting.
- **Changelog**: See [CHANGELOG.md](CHANGELOG.md).
- **License**: [MIT License](LICENSE). Unicode UTS #39 data in `docs/data/confusables.js` is distributed under the Unicode License v3.

### Suggested GitHub Repository Metadata (for owner review)
- **Description**: `Free, open-source Unicode inspector & text security toolkit. Detect invisible characters, RTL/LTR bidi overrides, Trojan Source risks, UTS #39 confusables, and JSON localization issues locally in your browser.`
- **Topics**: `unicode`, `invisible-characters`, `unicode-security`, `bidi`, `rtl`, `trojan-source`, `text-inspector`, `json-localization`, `developer-tools`, `privacy`, `open-source`
