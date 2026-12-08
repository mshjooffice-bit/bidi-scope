# Security Summary

**Reviewed Files**: 9 (`docs/core.js`, `docs/workbench.js`, `docs/engine.js`, `docs/worker.js`, `docs/app.js`, `docs/data/confusables.js`, `scripts/build-site.mjs`, `scripts/build-confusables.mjs`, `server.js`)
**Issues Resolved**: 0

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Safe Text Rendering | `docs/app.js` | Renders all user text, filenames, pointers, and code snippets via `textContent` and `createElement` — never `innerHTML` or `document.write`. |
| Network & Script Isolation | `scripts/build-site.mjs`, `docs/**/*.html` | Every page sets a strict Content-Security-Policy meta tag (`default-src 'none'`, `connect-src 'none'`, `script-src 'self'`, `worker-src 'self'`) and `no-referrer`, with zero external CDNs or network calls. |
| Prototype-Safe Data Structures | `docs/engine.js`, `scripts/build-confusables.mjs` | Uses `Object.create(null)`, `Map`, and `Object.prototype.hasOwnProperty.call` for dynamic keys and counters, plus a strict streaming JSON parser that rejects duplicate keys and malformed syntax. |
| Bidi Filename Escaping | `docs/core.js`, `docs/app.js` | Escapes invisible bidirectional controls in displayed filenames and JSON pointers and sanitizes download filenames before triggering client-side blob downloads. |
| Export Privacy | `docs/engine.js`, `docs/workbench.js` | Exported JSON reports strip raw text snippets (`context`, `token`, `collidesWith`) by default while warning users that filenames and JSON pointers remain included. |
| Resource & Memory Bounds | `docs/core.js`, `docs/engine.js`, `docs/worker.js` | Enforces 1 MiB per-file, 5 MiB / 10-file batch, 128 JSON depth, 125 directional scope, 512 JSON pointer, and 200 finding retention caps; offloads files > 64 KiB to a cancellable local Web Worker. |
| Static Preview Confinement | `server.js` | Serves only the fixed `docs/` directory via `express.static` with no custom API routes, shell commands, or user-controlled file paths. |
