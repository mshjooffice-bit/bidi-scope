# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in Bidi Scope (such as DOM XSS, parser crashes/DoS, CSP bypasses, or unexpected data disclosure in exported reports):

- **Please do not include confidential third-party text or proprietary source code** in public issue reports; reproduce the issue with minimal synthetic strings.
- Open a private security advisory on GitHub Security Advisories for `mshjooffice-bit/bidi-scope`, or report reproducible non-sensitive findings via [GitHub Issues](https://github.com/mshjooffice-bit/bidi-scope/issues).

## Security Design & Threat Model

- **Untrusted Input Assumption**: All pasted text, uploaded files (including HTML, JS, JSON, YAML, XML), and filenames are treated strictly as untrusted data.
- **No Code Execution**: Bidi Scope never executes uploaded scripts, never renders untrusted HTML via `innerHTML`/`document.write`, and uses `textContent` / safe DOM APIs everywhere.
- **Local-Only Execution**: Every HTML page ships with a strict Content-Security-Policy meta tag (`default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; worker-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'`) and `referrer="no-referrer"`.
- **Resource Limits**: Inputs are capped at 1 MiB per input, 5 MiB / 10 files per batch, 128 JSON nesting levels, 125 directional scopes, 512 code-point JSON pointers, and 200 retained findings per category.
- **Export Privacy**: Exported JSON reports strip raw text snippets by default. Filenames and JSON pointers remain in reports and may contain sensitive identifiers — keep confidential reports private.
- **GitHub Pages Limitation**: Because GitHub Pages is a static host, HTTP response headers (such as server-level `Content-Security-Policy` or `X-Frame-Options`) cannot be customized per route. Bidi Scope applies the strongest client-enforceable `<meta http-equiv="Content-Security-Policy">` available on static hosting.
