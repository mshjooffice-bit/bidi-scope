# Changelog

All notable changes to **Bidi Scope** are documented in this file.

## [Web 3.0.0] — 2026-12-07

### Added
- **Modular Unicode Engine (`docs/engine.js`)**: Zero-DOM engine suitable for browsers, Web Workers, Node.js, and future editor extensions (e.g. VS Code).
- **Invisible Character Inspector**: Context-aware detection for ZWSP, ZWNJ, ZWJ, leading & mid-string BOM, Word Joiner, Soft Hyphen, NBSP/NNBSP/typographic spaces, Variation Selectors, Unicode Tags (distinguishing valid emoji flag tags from stray tag payloads), C0/C1 controls, and UAX #9 bidi controls.
- **Bidirectional Text Inspector Enhancements**: Mixed RTL/LTR line detection and Stored Logical Order token breakdown with active directional scope depth.
- **Safe, Selective Unicode Text Cleaner**: Independent category checkboxes, Arabic shaping/Tashkeel & Emoji ZWJ protection enabled by default, live before/after preview, copy & download cleaned copy, and optional UAX #15 normalization (`None` default; opt-in `NFC`/`NFD`/`NFKC`/`NFKD`). Supports both plain text and strict token-preserving JSON cleaning.
- **Trojan Source & Official UTS #39 Confusables Review**: Compiles all 6,712 official mappings from Unicode UTS #39 `confusables.txt` v18.0.0 into a lazy-loaded local dataset (`docs/data/confusables.js`, Unicode License v3). Detects directional overrides, unbalanced scopes, invisible characters inside identifiers, mixed-script identifiers, and identifier skeleton collisions.
- **Unicode Text Compare**: Code-point level diff with UTF-8/UTF-16/code-point/grapheme cluster counts, invisible character deltas, NFC/NFD/NFKC/NFKD equivalence checks, and UTS #39 confusable skeleton comparison.
- **Web Worker (`docs/worker.js`)**: Automatically offloads large scans (> 64 KiB) with Cancel support while keeping `connect-src 'none'`.
- **World-Class Redesign & Simple/Developer Modes**: Mobile-first light/dark UI with native English (LTR) and Arabic (RTL) typography, keyboard accessibility, search/severity/category filtering, and curated safe interactive examples.
- **International SEO Multi-Page Architecture**: Static generator (`scripts/build-site.mjs`) producing 30 indexable EN/AR pages (7 dedicated EN tool pages, 7 dedicated AR tool pages, 8 EN technical guides, 4 AR technical guides, hub pages), plus `404.html` and `sitemap.xml` with reciprocal `hreflang`, `x-default`, self-referencing `canonical`, Open Graph, Twitter Cards, and valid Schema.org JSON-LD.
- **Expanded Tests & Community Docs**: Added `tests/engine-v3.test.cjs` (15 tests), `tests/seo-and-site.test.cjs` (6 tests), `CONTRIBUTING.md`, `SECURITY.md`, issue templates, and updated CI workflow.

### Preserved (Backward Compatibility)
- `docs/core.js` (`BidiScope`), `docs/workbench.js` (`BidiWorkbench`), and all 67 V2.0 browser engine tests remain 100% compatible and passing.
- `bidi_scope.py` remains at **v0.1.0** with all 28 Python CLI tests untouched and passing.
- V2.0 files archived under `archive/v2.0/` for reference.

---

## [Web 2.0.0] — Earlier Release
- Browser workbench (`docs/workbench.js`), batch file selection, optional JSON key inspection, Schema v2 report download, and opt-in directional scope stripping.

## [CLI 0.1.0] — Initial Release
- Offline Python 3.9+ standard-library CLI (`bidi_scope.py`) for UTF-8 and JSON bidirectional scope policy linting.
