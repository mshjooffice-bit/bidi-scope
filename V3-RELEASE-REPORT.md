# Bidi Scope 3.0 — Release Report

Date: 2026-12-07
Target Version: Web 3.0.0 (Python CLI remains 0.1.0, unmodified)
Backup Snapshot: `archive/v2.0/` (outside `docs/`)

---

## 1. Features Implemented

1. **Core Unicode V3 Engine (`docs/engine.js`, zero DOM dependencies — VS Code / Node / Browser / Worker ready)**:
   - **Invisible Character Inspector**: Full context-aware catalog covering ZWSP (`U+200B`), ZWNJ (`U+200C`), ZWJ (`U+200D`), leading & mid-string BOM (`U+FEFF`), Word Joiner (`U+2060`), Soft Hyphen (`U+00AD`), NBSP (`U+00A0`), Narrow NBSP (`U+202F`), typographic spaces (`U+2000–U+200A`, `U+1680`, `U+205F`, `U+3000`, `U+2028`, `U+2029`), Variation Selectors (`VS1–VS16` & Supplement), Unicode Tag characters (`U+E0000–U+E007F`, distinguishing valid flag tag sequences from steganography), C0/C1 controls, and all UAX #9 bidi controls.
   - **Bidirectional Text Inspector**: Preserves all 6 V2.0 UAX #9 policy rules, adds mixed RTL/LTR line detection and a **Stored Logical Order Inspector** showing memory order and active directional scope depth (explicitly clarifying it is not a full UAX #9 layout renderer).
   - **Safe Selective Unicode Text Cleaner**: Independent opt-in category checkboxes, Arabic diacritics (Tashkeel) / Persian & Arabic ZWNJ / Emoji ZWJ protection ON by default, before/after diff preview, counts of removed/replaced/protected characters, copy & download cleaned copy, optional UAX #15 normalization (`None` default; `NFC`, `NFD`, `NFKC`, `NFKD` opt-in). Preserves JSON keys, numeric lexemes, whitespace, and unrelated escapes.
   - **Trojan Source & Official UTS #39 Confusables Review**: Compiles all **6,712 official mappings** from `https://www.unicode.org/Public/security/latest/confusables.txt` (UTS #39 Version 18.0.0, Date: 2026-08-06, Unicode License v3) into lazy-loaded `docs/data/confusables.js`. Detects bidi overrides, unbalanced scopes, non-flag Unicode tags, invisible chars inside identifiers, mixed-script identifiers, and identifier UTS #39 skeleton collisions.
   - **Unicode Text Compare**: Exact code-point comparison with UTF-8 bytes, UTF-16 code units, code points, grapheme clusters (`Intl.Segmenter`), invisible character diff, NFC/NFD/NFKC/NFKD equivalence, and UTS #39 skeleton equivalence.
   - **Expanded File Format Support**: `.txt`, `.json`, `.csv`, `.md`, `.html`, `.htm`, `.xml`, `.js`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.py`, `.css`, `.yaml`, `.yml` — all non-JSON formats handled safely as untrusted plain text.
2. **Performance & Responsiveness**:
   - Local Web Worker (`docs/worker.js`) automatically offloads files > 64 KiB with Cancel support.
   - Lazy-loading of `docs/data/confusables.js` (80.7 KiB) via same-origin `<script>` tag only when needed.
3. **Redesigned Global UX (`docs/style.css`, `docs/app.js`)**:
   - Clean, high-contrast Light/Dark dual-theme design system with native English (LTR) and Arabic (RTL) typography, mobile-first layout, Simple vs. Developer view switch, live search + category/severity filters, curated safe interactive examples, and keyboard accessibility.
4. **International SEO Multi-Page Site (`scripts/build-site.mjs` → `docs/`)**:
   - 30 indexable static HTML pages (17 English + 13 Arabic): root workspace, 7 dedicated EN tool pages, 7 dedicated AR tool pages, 8 EN technical guides, 4 AR technical guides, EN/AR guide hubs, plus `404.html` and `sitemap.xml` with reciprocal `hreflang`, `x-default`, self-referencing `canonical`, Open Graph, Twitter Cards, and valid Schema.org JSON-LD.
5. **Open-Source Documentation & Governance**:
   - Updated `README.md`, `README.ar.md`, `.github/workflows/verify.yml`; added `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md`, issue templates, `SEO-STRATEGY.md`, `KEYWORD-MAP.md`, `SECURITY-REVIEW.md`, `walkthrough.md`, and `PROJECT_STATUS.md`.

---

## 2. Test Results Summary (All Executed & Verified)

| Test Suite | Command | Result |
|---|---|---|
| Python CLI (`bidi_scope.py` v0.1.0) | `python3 -m unittest discover -s tests -v` | **28 / 28 passed** |
| Web Engine V2.0 Backward Compatibility | `node --test tests/web.test.cjs` | **67 / 67 passed** |
| Web Engine V3.0, UTS #39, Cleaner, Compare & Security | `node --test tests/engine-v3.test.cjs` | **15 / 15 passed** |
| Static Site & Technical SEO Verification (30 pages) | `node --test tests/seo-and-site.test.cjs` | **6 / 6 passed** |
| Syntax Checks (`npm run lint`) | `node --check` on all 7 JS files | **Passed (0 errors)** |
| **Total Automated Tests** | | **116 / 116 passed (0 failed)** |

### Tests Not Possible in This Container (Honest Disclosure)
- **Live Headless Browser / Physical Mobile Device Rendering & Lighthouse Audit**: Neither `chromium`, `google-chrome`, nor `playwright` is installed in this container. Responsive layout rules (`320px`, `390px`, `768px`, `1440px`, RTL/LTR, touch targets `>= 44px`, `overflow-x: clip`, `16px` mobile inputs) were engineered in CSS and verified structurally, and live HTTP serving was verified via `curl` against both `/` and `/bidi-scope/`. Owner should perform a quick visual check in real Chrome/Safari/Firefox on desktop and mobile before publishing.
- **`npm audit`**: Skipped (`ENOLOCK`) because no `package-lock.json` is committed; published GitHub Pages site (`docs/`) has **zero** npm dependencies.

---

## 3. Measured Performance & Asset Footprint

Measured locally on Node.js v22.23.5 (20-run average on identical synthetic inputs):

| Operation / Metric | V2.0 Measured | V3.0 Measured | Notes |
|---|---|---|---|
| ~100 KB mixed EN/AR text scan (no confusables) | 12.39 ms | 104.05 ms | V3 runs full invisible catalog + stored-order + identifier + security pass; auto-offloaded to Web Worker > 64 KiB |
| ~100 KB mixed EN/AR text scan (with UTS #39) | N/A | 138.61 ms | Full 6,712-entry UTS #39 v18.0.0 skeleton check |
| ~50 KB JSON localization file (1,200 keys) | 4.49 ms | 30.03 ms | Strict RFC 8259 + invisible + security scan |
| ~100 KB Safe Clean | N/A | 13.33 ms | With linguistic protection enabled |
| 10 KB Unicode Text Compare (with UTS #39) | N/A | 18.19 ms | Code points + graphemes + NFC/NFD/NFKC + skeleton |

**Static Asset Sizes (uncompressed)**:
- `docs/core.js`: 4.3 KiB
- `docs/workbench.js`: 4.1 KiB
- `docs/engine.js`: 62.5 KiB
- `docs/app.js`: 51.9 KiB
- `docs/style.css`: 18.2 KiB
- `docs/worker.js`: 1.9 KiB
- `docs/data/confusables.js`: 80.7 KiB *(lazy-loaded on demand only)*
- Entire `docs/` directory (30 pages + assets + scripts + UTS #39 data): **809 KiB total**

---

## 4. Compatibility Summary
- **Backward Compatible**: `bidi_scope.py` (v0.1.0), `docs/core.js` (`BidiScope`), `docs/workbench.js` (`BidiWorkbench`), root `/` URL, and all 67 V2.0 + 28 Python tests are 100% preserved.
- **Breaking Changes**: None. Report schema upgraded to `schema_version: 3` for V3 web exports while `core.js` (`schema_version: 1`) and `workbench.js` (`schema_version: 2`) continue emitting their original formats for API consumers.

---

## 5. Deployment Readiness Decision & Manual Owner Checklist

**Decision**: **READY FOR OWNER REVIEW & MANUAL DEPLOYMENT** (all 116 automated tests pass, zero external runtime dependencies, zero security regressions, `docs/` is self-contained for GitHub Pages).

Before pushing to GitHub `main`:
1. Visually review `/` and `/ar/` in Chrome/Safari/Firefox across desktop (1440px) and mobile (320px/390px) viewports in both light and dark modes.
2. Verify that preview-only files (`server.js`, `package.json`, `metadata.json`, `archive/`, internal `*.md` reports if undesired in public repo) match what you want committed to GitHub — note that GitHub Pages publishes **only** `docs/`.
3. Push to GitHub using normal commit/PR workflow (no force push).
4. Optionally update GitHub Repository Description & Topics using the suggestions in `README.md`.
5. Submit `https://mshjooffice-bit.github.io/bidi-scope/sitemap.xml` in Google Search Console and Bing Webmaster Tools (see `SEO-STRATEGY.md`).
