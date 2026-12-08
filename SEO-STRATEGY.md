# Bidi Scope 3.0 — International SEO Strategy

## 1. Strategic Objective
Build durable, organic global visibility for **Bidi Scope** (`https://mshjooffice-bit.github.io/bidi-scope/`) targeting English-speaking developers, localization teams, and everyday users worldwide as the primary audience, paired with a native, equal-quality Arabic RTL experience (`/ar/`).

No paid links, fake reviews/ratings, keyword stuffing, doorway pages, or misleading claims (such as claiming to be an "AI Detector").

---

## 2. Verified Competitor & Landscape Research

Research conducted via live web search (`2026-12-07`) across developer tools, GitHub projects, and search results for invisible character detectors, Trojan Source linters, and Unicode cleaners:

| Competitor / Category | Strengths Observed | Gaps & Opportunities for Bidi Scope 3.0 |
|---|---|---|
| **VS Code Gremlins (`vscode-gremlins`)** | Popular editor highlighting for ambiguous whitespace and zero-width characters in source code. | Editor-bound; no zero-install browser workbench, no JSON localization pointer checks, no bilingual EN/AR UI. |
| **Anti-Trojan-Source (npm / GitHub Actions)** | Strong CI linting for CVE-2021-42574 bidi overrides. | CLI/CI only; no interactive visual inspection, no UTS #39 confusables explorer, no safe selective cleaner. |
| **Gitime / OpenReplay / PasteReady / Invisible Character Viewer** | Direct single-purpose browser tools running locally for zero-width spaces, NBSP, and soft hyphens. | Often lack strict RFC 8259 duplicate-key JSON localization checks, Arabic/Persian linguistic joiner protection (often blindly stripping ZWNJ/ZWJ), and native Arabic RTL documentation. |
| **Originality.ai / CountFlows / StegZero / Unspook** | Capture search demand around hidden characters copied from AI tools or steganography. | Frequently over-index on "AI watermark / AI detection" framing, which can mislead users. Bidi Scope addresses cleaning hidden characters from copied AI/document text transparently without claiming AI authorship detection. |
| **ArabicFix / RTL helper snippets** | Address Arabic direction pain points. | Rarely combine standards-based UAX #9 policy checking, non-destructive JSON cleaning, and English global developer tooling in one open-source product. |

### Data Limitations (Disclosed Transparently)
- **No search volume database access**: Automated keyword search volumes (e.g., Google Keyword Planner / Ahrefs / Semrush monthly volumes) and live Google Search Console query data are **not accessible** from this environment.
- Keyword selection is therefore grounded in **verified search intent**, competitor SERP terminology, official Unicode terminology, and real developer problem statements — without inventing search volume numbers.

---

## 3. Site & International URL Architecture

Hosted on GitHub Pages under the project subdirectory `/bidi-scope/` (`https://mshjooffice-bit.github.io/bidi-scope/`).

- **English (Primary Global, `hreflang="en"` & `x-default`)**: Root `/` + 7 dedicated functional tool pages + `/guides/` + 8 technical guides = **17 indexable English URLs**.
- **Arabic (Native RTL, `hreflang="ar"`)**: `/ar/` + 7 dedicated functional tool pages + `/ar/guides/` + 4 core Arabic guides = **13 indexable Arabic URLs**.
- **Total Indexable URLs**: **30 static HTML pages** + `404.html` (`noindex`) + `sitemap.xml`.
- **No JS-only language switching**: Every language variant has a dedicated crawlable URL, static HTML content readable without JavaScript, self-referencing absolute `<link rel="canonical">`, reciprocal `<link rel="alternate" hreflang="...">` + `x-default`, and visible HTML links (`<a href="..." hreflang="...">`) with zero forced redirects.

---

## 4. Technical SEO Implementation & Verification

Verified automatically by `tests/seo-and-site.test.cjs` across all 30 pages:
1. **Self-Referencing Absolute Canonicals**: Every page points to its own exact `https://mshjooffice-bit.github.io/bidi-scope/.../` URL.
2. **Reciprocal `hreflang` + `x-default`**: Verified programmatically both in HTML `<head>` and in `docs/sitemap.xml` (`xmlns:xhtml`). Every target exists and links back reciprocally.
3. **Structured Data (JSON-LD)**: Valid `WebApplication` (free, MIT, `price: "0"`) + `BreadcrumbList` on tool pages; `TechArticle` + `BreadcrumbList` on guide pages; `CollectionPage` on guide hubs. Zero fake ratings or reviews.
4. **Open Graph & Twitter Cards**: Complete `og:type`, `og:title`, `og:description`, `og:url`, `og:image`, `og:locale`, and `twitter:card` on every page.
5. **Relative Internal Links**: All internal links and static assets use depth-accurate relative paths so the exact same `docs/` build works at `/` (local preview) and `/bidi-scope/` (GitHub Pages). Zero broken links verified.
6. **GitHub Pages `robots.txt` Reality Check**: Per RFC 9309 and Google Search Central, crawlers only fetch `robots.txt` from the origin root (`https://mshjooffice-bit.github.io/robots.txt`), **not** from `/bidi-scope/robots.txt`. Therefore, we do NOT create a misleading `docs/robots.txt` pretending to control the host. Instead, indexing is managed via clean HTML metadata, `404.html` (`noindex`), and direct sitemap submission in Search Console / Bing Webmaster Tools.

---

## 5. Manual Search Console & Bing Webmaster Setup (Owner Action After Publishing)

After pushing `docs/` to GitHub Pages, complete these manual steps (do not share credentials with AI tools):

### Google Search Console
1. Open [Google Search Console](https://search.google.com/search-console/) and add a **URL prefix** property: `https://mshjooffice-bit.github.io/bidi-scope/`.
2. Verify ownership using the **HTML file upload** or **HTML meta tag** method (add the verification file/tag to `docs/` if using meta/file verification).
3. Go to **Sitemaps** → submit: `https://mshjooffice-bit.github.io/bidi-scope/sitemap.xml`.
4. Use **URL Inspection** on `/`, `/ar/`, `/invisible-character-detector/`, and `/trojan-source-detector/` to confirm canonical selection and mobile usability.

### Bing Webmaster Tools
1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters/), import the verified site from Google Search Console (or add `https://mshjooffice-bit.github.io/bidi-scope/`).
2. Submit the sitemap: `https://mshjooffice-bit.github.io/bidi-scope/sitemap.xml`.

---

## 6. Post-Launch Iteration Plan (Data-Driven)
Once 30–60 days of real Search Console impressions and click data accumulate:
1. Identify queries with high impressions and low CTR → refine page `<title>` and `<meta name="description">` wording based on real query phrasing.
2. Check if English-only guides (`nfc-vs-nfkc`, `json-localization-hidden-characters`, `unicode-confusables-mixed-script`, `visually-identical-strings`) earn Arabic demand → add native Arabic counterparts if warranted.
3. Evaluate Core Web Vitals field data (LCP, INP, CLS) in Search Console and optimize any flagged template.
4. Note: Rankings are never guaranteed; growth relies on technical utility, accurate documentation, open-source developer links, and clean crawlability.
