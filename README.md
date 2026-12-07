# Bidi Scope

[العربية](README.ar.md) · [Browser interface source](docs/index.html)

**Web edition (1.0 release candidate):** check up to 10 UTF-8 text/JSON inputs at once, paste samples, switch English/Arabic, see repair guidance, and download JSON reports. All analysis runs in the browser. No packages, uploads or analytics. The existing Python CLI remains available at version 0.1.0.

To run the web interface locally, serve `docs/` with a static file server (for example `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open `http://127.0.0.1:8000/`). For GitHub Pages, choose **Settings → Pages → Deploy from a branch → main → /docs**. The intended public URL is `https://mshjooffice-bit.github.io/bidi-scope/` once Pages is enabled.

Web limits: 10 inputs / 5 MiB total, 1 MiB per input, 128 JSON nesting levels, 200 retained findings per input. The browser engine additionally rejects overly deep JSON. Reports include filenames and pointers, not checked text values. Error inputs are marked incomplete. The web UI does not automatically change text.

Run web-engine tests with `node --test tests/web.test.cjs` (Node.js 20+).

A small, offline Python command-line checker for directional formatting controls in UTF-8 text and JSON localization **values**. It helps reviewers detect unmatched directional scopes and review explicit direction overrides without printing the text being checked. It is a policy linter, not a Unicode rendering engine or a security scanner.

## Quick start

Python 3.9+; standard library only. No installation required.

```sh
python3 bidi_scope.py locales/ar.json
python3 bidi_scope.py message.txt --json
python3 bidi_scope.py locales/ar.json --forbid-embeddings
python3 bidi_scope.py - --mode json --json < locales/ar.json
python3 -m unittest discover -s tests -v
```

Example: the JSON string below opens an isolate without closing it.

```json
{"greeting":"Hello \u2067world"}
```

The report identifies `/greeting`, code-point offset 6, and `U+2067` (`unclosed-scope`). It does not reproduce the string value. **JSON keys appear in JSON Pointers; do not share reports if keys contain private information.** Reported paths and control codes are JSON-escaped in both output formats.

## Rules

| Rule | Meaning |
|---|---|
| `directional-override` | LRO or RLO requires review, even when balanced. |
| `legacy-embedding` | Optional policy flags LRE and RLE. |
| `unmatched-pdf` | PDF without a currently active embedding/override at the top of its scope. |
| `unmatched-pdi` | PDI with no active isolate. |
| `implicit-embedding-close` | A PDI closes an embedding inside its isolate without an explicit PDF; review this intentionally stricter policy. |
| `unclosed-scope` | An opener remains at a paragraph boundary or end of the string. |

Balanced isolates and ordinary Arabic/Hebrew text are allowed. ALM, LRM, RLM, ZWJ and ZWNJ are not errors. The stricter scope-pairing policy can flag text that a Unicode implementation renders legitimately. Paragraph boundaries use Unicode bidi class B; U+2028 is not treated as a paragraph boundary.

## Exit codes and limits

- `0`: complete, no policy findings.
- `1`: complete, at least one finding.
- `2`: invalid input, read error or policy resource limit; not a clean scan.

The checker reads at most 1 MiB plus one byte, accepts UTF-8 with an optional BOM, limits active directional scopes to 125 and JSON Pointer length to 512 code points, and retains at most 1,000 findings by default (`--max-findings 1..10000`). It counts omitted findings. A limit failure yields an incomplete error rather than a clean report. JSON duplicate member names and nonstandard numeric constants are rejected. Offsets are zero-based Unicode code points, relative to the decoded string (not bytes or JSON source positions).

## Scope and privacy

- Text mode inspects the complete input; JSON mode checks string values, not member names.
- JSON mode scans each value separately and uses RFC 6901 pointer escaping.
- Does not render text, inspect HTML/ICU syntax, analyze source-code semantics, evaluate Unicode embedding levels, or certify visual correctness or security.
- No network requests, third-party dependencies, telemetry, file edits, or uploads. Only explicitly selected input is read; reports go to stdout/stderr.
- Intended for local developer review and CI. Treat findings as review signals, not proof of malicious intent.
- Tested on Linux with Python 3.13.5 in the development environment; other platforms/versions are not yet verified.

## References

- [Unicode Bidirectional Algorithm (UAX #9)](https://www.unicode.org/reports/tr9/)
- [W3C: Unicode controls for bidi text](https://www.w3.org/International/questions/qa-bidi-unicode-controls.en)
- [RFC 6901: JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901)

## Development and support

Report reproducible problems with synthetic examples. Please do not include confidential localization strings in issue reports. Funding information will be added only after the maintainer provides an approved payment link.

MIT licensed. The web edition is a release candidate pending hosted verification.
