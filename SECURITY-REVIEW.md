# Bidi Scope 3.0 — Security & Privacy Review

Review Date: 2026-12-07
Scope: `docs/core.js`, `docs/workbench.js`, `docs/engine.js`, `docs/worker.js`, `docs/app.js`, `docs/data/confusables.js`, generated `docs/**/*.html`, `server.js`, and `bidi_scope.py`.

## 1. Threat Model
- **Untrusted Entry Points**: Pasted user text, uploaded files (`.txt`, `.json`, `.html`, `.xml`, `.js`, `.ts`, `.py`, `.css`, `.yaml`, `.csv`, `.md`), drag-and-drop filenames, and Compare A/B textareas.
- **Trust Boundary**: 100% client-side browser execution (plus local dev preview server `server.js` serving static files only — zero backend API routes or user data persistence).
- **Sensitive Data Paths**: User-supplied localization files, source code, filenames, JSON keys/pointers, exported JSON reports.

## 2. Vulnerability Checklist & Verification

| Risk Area | Safeguard Implemented | Automated Verification |
|---|---|---|
| **DOM XSS & HTML Injection** | All dynamic rendering in `docs/app.js` uses `document.createElement`, `textContent`, and `replaceChildren`. Zero `innerHTML`, `outerHTML`, `document.write`, or `eval`. | `tests/seo-and-site.test.cjs` fails if `innerHTML =` or `document.write(` appears in `docs/`. `tests/engine-v3.test.cjs` scans `<img src=x onerror=alert(1)>` safely as plain text. |
| **Bidi Controls in Filenames / Pointers** | Filenames and JSON pointers rendered in UI pass through `BidiScope.visible(...)` which escapes bidi controls (`\u202e`, `\u2066–\u2069`, `\u061c`, etc.). Download filenames strip path separators, control chars, and bidi overrides. | Verified in `tests/web.test.cjs` & `docs/app.js` line 444. |
| **JSON Prototype Pollution** | Dynamic inventories and maps in `docs/engine.js` and `scripts/build-confusables.mjs` use `Object.create(null)` or `Map` with `Object.prototype.hasOwnProperty.call`. Strict RFC 8259 streaming parser never assigns object properties from JSON keys. | Verified in `tests/engine-v3.test.cjs` with `{"__proto__":{"polluted":true},"constructor":"\\u200b"}`. |
| **Malformed Input / Invalid UTF-8 / Duplicate Keys** | `TextDecoder('utf-8', { fatal: true })` rejects invalid UTF-8; `core.js` strict JSON parser rejects duplicate member names, `NaN`, leading zeros, trailing commas, and trailing tokens. | Verified across `tests/web.test.cjs`, `tests/workbench.test.cjs`, and `tests/engine-v3.test.cjs`. |
| **Memory & Resource Exhaustion (DoS)** | Hard limits: 1 MiB per input, 5 MiB / 10 files per batch, 128 JSON nesting levels, 125 active directional scopes, 512 code-point JSON pointers, 200 retained findings per category, 10,000 identifier skeleton map cap, 4,000-char visible compare cap. Large scans (> 64 KiB) offload to `docs/worker.js` with active Cancel (`worker.terminate()`). | Verified in `tests/web.test.cjs`, `tests/workbench.test.cjs`, and `tests/engine-v3.test.cjs` (500 KiB input + 100 repeated scans). |
| **Privacy of Exported Reports** | `publicReportV3()` strips `context`, `token`, and `collidesWith` strings from exported JSON. Explicit UI warning notes that filenames and JSON pointers remain in reports. | Verified in `tests/workbench.test.cjs` & `tests/engine-v3.test.cjs` (`TOP_SECRET_` never appears in exported JSON). |
| **Storage & Persistence** | Zero user text or file data is stored in `localStorage`, `sessionStorage`, or `IndexedDB`. Only optional non-sensitive theme preference (`light`/`dark`) is saved in `localStorage`. | Inspected `docs/app.js`; verified zero storage writes for inputs or reports. |
| **Network Isolation & CSP** | Every HTML page enforces `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; worker-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'">` and `referrer="no-referrer"`. UTS #39 confusables lazy-load via same-origin `<script>` (no `fetch()`). | Verified across all 30 HTML pages by `tests/seo-and-site.test.cjs`. |
| **Server-Side Preview (`server.js`)** | Used strictly for local/AI Studio preview (not published on GitHub Pages). Uses `express.static` strictly confined to `docsDir` with no user-supplied filesystem path concatenation. | Code-reviewed `server.js`. |
| **Dependencies** | Published GitHub Pages site (`docs/`) has **zero** npm dependencies. Local preview uses only `express` (`^5.3.0`); no lockfile is committed so `npm audit` is skipped (`ENOLOCK`). | Inspected `package.json` and verified zero external CDN references in `docs/`. |

## 3. GitHub Pages Hosting Limitations (Disclosed)
GitHub Pages serves static files without configurable custom HTTP response headers (such as HTTP-header `Content-Security-Policy`, `X-Content-Type-Options`, or `X-Frame-Options` / `frame-ancestors`). Bidi Scope therefore relies on strict `<meta http-equiv="Content-Security-Policy">` and `<meta name="referrer" content="no-referrer">` tags in every HTML file, which are the strongest security policies enforceable on GitHub Pages.
