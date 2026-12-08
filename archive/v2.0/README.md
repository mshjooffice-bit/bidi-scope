# Bidi Scope

[العربية](README.ar.md) · **[Open the free web tool](https://mshjooffice-bit.github.io/bidi-scope/)**

## Web edition 2.0

Inspect invisible Unicode directional controls in plain text and JSON localization files. No installation, packages, accounts, uploads or analytics. HTML, CSS and JavaScript are served statically; selected content is processed in memory in your browser. MIT licensed.

- English and Arabic interface with RTL, localized file selection/status/error messages, and light/dark theme. The operating system's file picker itself follows device language.
- Batch selection, drag and drop, remove individual files, or paste text. Auto mode uses file extension (pasted content defaults to plain text).
- Optional JSON key inspection, counts for all supported directional controls (including non-error marks), rule filtering, code-point offsets, decoded line/column positions, and locally displayed snippets with named invisible controls. Ordinary Arabic/Hebrew, marks, joiners and balanced isolates are not policy findings by default.
- Download schema-version-2 JSON reports. Text snippets are not exported; filenames and JSON pointers can disclose private names, so keep reports private.
- **Optional normalization:** remove *all* directional scope controls (including balanced scopes) from text or JSON string values after previewing a sample near the first change. JSON keys, numeric lexemes, whitespace, unrelated escapes, direction marks, ordinary characters and joiners are preserved. Original files are never modified. This is not a semantic or guaranteed repair: stripping controls may change visual meaning, so review the downloaded copy. JSON keys are reported but never automatically altered. Do not use normalized source code without reviewing the effects.

Limits: 10 inputs / 5 MiB total, 1 MiB per input, 128 JSON nesting levels, 125 directional scopes, 512 code-point pointers and 200 retained findings per input; counts include omitted findings. Invalid UTF-8, duplicate JSON keys and malformed JSON fail explicitly. Line/column are one-based within decoded text or JSON strings, not JSON source lines. Offsets are zero-based Unicode code points. No complete Unicode layout analysis, automatic semantic repair or security certification.

To run locally, serve `docs/` with a static file server, e.g. `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open `http://127.0.0.1:8000/`. GitHub Pages uses `main` → `/docs`.

Tests: `node --test tests/web.test.cjs` (includes the new workbench suite), Python tests below. Web 2.0 does not change the Python CLI version (0.1.0).

## Python CLI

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

MIT licensed. Web 2.0 is maintained separately from the Python CLI.
