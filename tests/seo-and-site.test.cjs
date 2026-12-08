'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const docsDir = path.join(__dirname, '..', 'docs');
const SITE_URL = 'https://mshjooffice-bit.github.io/bidi-scope';

function walkHtml(dir, out = []){
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const allHtml = walkHtml(docsDir);
// Google ownership verification files are not indexable site pages.
// Only accept a root-level verification file with matching filename and content.
function isGoogleVerificationFile(filePath){
  const rel = path.relative(docsDir, filePath);
  return /^google[0-9a-f]{16}\.html$/.test(rel) &&
    fs.readFileSync(filePath, 'utf8').trim() === 'google-site-verification: ' + rel;
}

const indexableHtml = allHtml.filter(p =>
  path.basename(p) !== '404.html' && !isGoogleVerificationFile(p));

function urlPathForFile(filePath){
  const rel = path.relative(docsDir, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  return '/' + rel.replace(/index\.html$/, '');
}

test('static site generated all expected EN/AR tool pages, guides, 404, and sitemap', () => {
  assert.equal(indexableHtml.length, 30, `Expected 30 indexable pages, found ${indexableHtml.length}`);
  assert.ok(fs.existsSync(path.join(docsDir, '404.html')));
  assert.ok(fs.existsSync(path.join(docsDir, 'sitemap.xml')));
  assert.ok(fs.existsSync(path.join(docsDir, '.nojekyll')));
  assert.ok(fs.existsSync(path.join(docsDir, 'assets', 'favicon.svg')));
  assert.ok(fs.existsSync(path.join(docsDir, 'assets', 'og-card.svg')));
});

test('every indexable page has unique title, unique meta description, single H1, strict CSP, valid JSON-LD, and OG tags', () => {
  const titles = new Set();
  const descs = new Set();

  for (const file of indexableHtml) {
    const html = fs.readFileSync(file, 'utf8');
    const urlPath = urlPathForFile(file);

    // lang and dir
    const isAr = urlPath.startsWith('/ar/');
    assert.match(html, new RegExp(`<html lang="${isAr ? 'ar' : 'en'}" dir="${isAr ? 'rtl' : 'ltr'}">`), urlPath);

    // Strict CSP + no-referrer
    assert.match(html, /http-equiv="Content-Security-Policy"[^>]*connect-src 'none'/, urlPath);
    assert.match(html, /name="referrer" content="no-referrer"/, urlPath);

    // Title
    const tm = html.match(/<title>([^<]+)<\/title>/);
    assert.ok(tm, `Missing title in ${urlPath}`);
    assert.ok(!titles.has(tm[1]), `Duplicate title "${tm[1]}" in ${urlPath}`);
    titles.add(tm[1]);

    // Description
    const dm = html.match(/<meta name="description" content="([^"]+)">/);
    assert.ok(dm, `Missing description in ${urlPath}`);
    assert.ok(dm[1].length >= 90 && dm[1].length <= 185, `Description length ${dm[1].length} out of bounds in ${urlPath}`);
    assert.ok(!descs.has(dm[1]), `Duplicate description in ${urlPath}`);
    descs.add(dm[1]);

    // Single H1
    const h1s = html.match(/<h1\b[^>]*>/g) || [];
    assert.equal(h1s.length, 1, `Expected exactly 1 H1 in ${urlPath}, got ${h1s.length}`);

    // Self-referencing canonical
    const expectedCanon = SITE_URL + urlPath;
    assert.ok(html.includes(`<link rel="canonical" href="${expectedCanon}">`), `Canonical mismatch in ${urlPath}`);

    // OG & Twitter
    assert.ok(html.includes(`property="og:url" content="${expectedCanon}"`), `Missing og:url in ${urlPath}`);
    assert.ok(html.includes('property="og:image"'), `Missing og:image in ${urlPath}`);
    assert.ok(html.includes('name="twitter:card"'), `Missing twitter:card in ${urlPath}`);

    // Valid JSON-LD without fake ratings
    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ldMatch, `Missing JSON-LD in ${urlPath}`);
    const parsed = JSON.parse(ldMatch[1]);
    assert.equal(parsed['@context'], 'https://schema.org');
    assert.ok(!ldMatch[1].includes('AggregateRating'), `No fake ratings allowed in ${urlPath}`);
  }
});

test('reciprocal hreflang links and x-default are valid across all pages', () => {
  const pageMap = new Map();
  for (const file of indexableHtml) {
    const urlPath = urlPathForFile(file);
    const html = fs.readFileSync(file, 'utf8');
    const alts = {};
    for (const m of html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)) {
      alts[m[1]] = m[2];
    }
    pageMap.set(SITE_URL + urlPath, alts);
  }

  for (const [selfUrl, alts] of pageMap.entries()) {
    assert.ok(alts.en, `Missing hreflang=en on ${selfUrl}`);
    assert.ok(alts['x-default'], `Missing hreflang=x-default on ${selfUrl}`);
    for (const [lang, targetUrl] of Object.entries(alts)) {
      assert.ok(pageMap.has(targetUrl), `hreflang ${lang} target ${targetUrl} does not exist (from ${selfUrl})`);
      if (lang !== 'x-default') {
        const back = pageMap.get(targetUrl);
        const backTargets = Object.values(back);
        assert.ok(backTargets.includes(selfUrl), `Non-reciprocal hreflang: ${selfUrl} -> ${targetUrl}`);
      }
    }
  }
});

test('zero broken relative internal links or assets across all pages', () => {
  for (const file of indexableHtml) {
    const html = fs.readFileSync(file, 'utf8');
    const dir = path.dirname(file);
    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const ref = m[1];
      if (/^(https?:|mailto:|#)/i.test(ref)) continue;
      const clean = ref.split('?')[0].split('#')[0];
      if (!clean) continue;
      let resolved = path.resolve(dir, clean);
      if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
        resolved = path.join(resolved, 'index.html');
      }
      assert.ok(fs.existsSync(resolved), `Broken relative link "${ref}" in ${urlPathForFile(file)} (resolved ${resolved})`);
    }
  }
});

test('sitemap.xml contains every indexable URL with matching hreflang annotations', () => {
  const xml = fs.readFileSync(path.join(docsDir, 'sitemap.xml'), 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.equal(locs.length, indexableHtml.length);
  for (const file of indexableHtml) {
    const full = SITE_URL + urlPathForFile(file);
    assert.ok(locs.includes(full), `Missing ${full} in sitemap.xml`);
  }
});

test('zero external CDNs, analytics, unsafe innerHTML, or leaked internal prompts in docs/', () => {
  const banned = [
    /fonts\.googleapis\.com/i,
    /cdnjs\.cloudflare\.com/i,
    /unpkg\.com/i,
    /jsdelivr\.net/i,
    /googletagmanager\.com/i,
    /google-analytics\.com/i,
    /innerHTML\s*=/,
    /document\.write\s*\(/,
    /المهمة والرؤية/,
    /V3-RELEASE-REPORT\.md/
  ];
  const filesToScan = [...allHtml, 'app.js', 'core.js', 'workbench.js', 'engine.js', 'worker.js', 'style.css']
    .map(p => path.isAbsolute(p) ? p : path.join(docsDir, p));

  for (const f of filesToScan) {
    const content = fs.readFileSync(f, 'utf8');
    for (const re of banned) {
      assert.doesNotMatch(content, re, `Forbidden pattern ${re} found in ${path.relative(docsDir, f)}`);
    }
  }
});
