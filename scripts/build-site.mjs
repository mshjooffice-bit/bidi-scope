#!/usr/bin/env node
/**
 * Bidi Scope 3.0 — Static International Site Generator
 * Outputs pure static HTML, sitemap.xml, and 404.html into docs/
 * Zero runtime dependencies, 100% compatible with GitHub Pages (/bidi-scope/) and local preview (/).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_URL, REPO_URL, TOOL_PAGES, EN_GUIDES, AR_GUIDES } from './site-content.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const docsDir = path.join(__dirname, '..', 'docs');

const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; worker-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'";
const ACCEPT_EXT = '.txt,.json,.csv,.md,.html,.htm,.xml,.js,.mjs,.cjs,.ts,.tsx,.py,.css,.yaml,.yml,text/plain,application/json';
const TODAY = '2026-12-07';

function esc(str){
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function depthPrefix(urlPath){
  // "/" -> "./", "/ar/" -> "../", "/guides/foo/" -> "../../", "/ar/guides/foo/" -> "../../../"
  const clean = urlPath.replace(/^\/|\/$/g, '');
  if (!clean) return './';
  const depth = clean.split('/').length;
  return '../'.repeat(depth);
}

function relLink(fromPath, toPath){
  const base = depthPrefix(fromPath);
  const clean = toPath.replace(/^\//, '');
  return base + clean;
}

function writePage(urlPath, html){
  const rel = urlPath.replace(/^\/|\/$/g, '');
  const outPath = rel ? path.join(docsDir, rel, 'index.html') : path.join(docsDir, 'index.html');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

function renderHead({ lang, dir, urlPath, altEn, altAr, title, description, ogType = 'website', jsonLd, base }){
  const canonical = SITE_URL + urlPath;
  const hreflangs = [];
  if (altEn) hreflangs.push(`<link rel="alternate" hreflang="en" href="${SITE_URL}${altEn}">`);
  if (altAr) hreflangs.push(`<link rel="alternate" hreflang="ar" href="${SITE_URL}${altAr}">`);
  if (altEn) hreflangs.push(`<link rel="alternate" hreflang="x-default" href="${SITE_URL}${altEn}">`);

  const ogLocale = lang === 'ar' ? 'ar_AR' : 'en_US';
  const ogImg = `${SITE_URL}/assets/og-card.svg`;

  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="no-referrer">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${hreflangs.join('\n')}
<link rel="icon" type="image/svg+xml" href="${base}assets/favicon.svg">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="Bidi Scope">
<meta property="og:locale" content="${ogLocale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImg}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${ogImg}">
<link rel="stylesheet" href="${base}style.css?v=3">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>`;
}

function renderHeader({ lang, urlPath, altEn, altAr }){
  const isAr = lang === 'ar';
  const home = isAr ? '/ar/' : '/';
  const navItems = isAr
    ? [
        ['/ar/invisible-character-detector/', 'المحارف المخفية'],
        ['/ar/unicode-text-cleaner/', 'التنظيف الآمن'],
        ['/ar/bidi-inspector/', 'اتجاه النص'],
        ['/ar/trojan-source-detector/', 'الأمان'],
        ['/ar/unicode-text-compare/', 'المقارنة'],
        ['/ar/guides/', 'الأدلة']
      ]
    : [
        ['/invisible-character-detector/', 'Invisible'],
        ['/unicode-text-cleaner/', 'Cleaner'],
        ['/bidi-inspector/', 'Bidi RTL'],
        ['/trojan-source-detector/', 'Security'],
        ['/unicode-text-compare/', 'Compare'],
        ['/guides/', 'Guides']
      ];

  const langHref = isAr ? relLink(urlPath, altEn || '/') : relLink(urlPath, altAr || '/ar/');
  const langLabel = isAr ? 'English' : 'العربية';
  const langAttr = isAr ? 'en' : 'ar';
  const themeText = isAr ? 'المظهر' : 'Theme';
  const skipText = isAr ? 'تخطي إلى المحتوى الرئيسي' : 'Skip to main content';

  const navHtml = navItems.map(([href, label]) => {
    const active = urlPath === href ? ' aria-current="page"' : '';
    return `<a href="${relLink(urlPath, href)}"${active}>${esc(label)}</a>`;
  }).join('');

  return `<a class="skip-link" href="#main-content">${esc(skipText)}</a>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="${relLink(urlPath, home)}"><span class="brand-mark" aria-hidden="true">↔</span>Bidi Scope</a>
    <nav class="site-nav" aria-label="${isAr ? 'التنقل الرئيسي' : 'Primary'}">${navHtml}</nav>
    <div class="header-actions">
      <a href="${langHref}" lang="${langAttr}" hreflang="${langAttr}">${langLabel}</a>
      <button id="theme" type="button"${urlPath === '/' ? ' data-t="theme"' : ''}>${themeText}</button>
    </div>
  </div>
</header>`;
}

function renderFooter({ lang, urlPath }){
  const isAr = lang === 'ar';
  const t = (e, a) => isAr ? a : e;
  const p = (enP, arP) => relLink(urlPath, isAr ? arP : enP);
  const dt = (k) => urlPath === '/' ? ` data-t="${k}"` : '';

  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-col">
        <h3>Bidi Scope 3.0</h3>
        <p class="muted">${t('Free, open-source Unicode inspector and text security toolkit. Runs 100% locally in your browser with no uploads, accounts, ads, or analytics.', 'أداة مجانية ومفتوحة المصدر لفحص Unicode والمحارف المخفية واتجاه النصوص. تعمل محليًا 100% داخل متصفحك دون رفع بيانات أو حسابات أو تتبع.')}</p>
      </div>
      <div class="footer-col">
        <h3>${t('Tools', 'الأدوات')}</h3>
        <ul>
          <li><a href="${p('/invisible-character-detector/', '/ar/invisible-character-detector/')}">${t('Invisible Character Detector', 'كاشف المحارف المخفية')}</a></li>
          <li><a href="${p('/unicode-text-cleaner/', '/ar/unicode-text-cleaner/')}">${t('Unicode Text Cleaner', 'تنظيف النصوص بأمان')}</a></li>
          <li><a href="${p('/bidi-inspector/', '/ar/bidi-inspector/')}">${t('Bidirectional RTL Inspector', 'فاحص اتجاه النص')}</a></li>
          <li><a href="${p('/trojan-source-detector/', '/ar/trojan-source-detector/')}">${t('Trojan Source Detector', 'فاحص Trojan Source')}</a></li>
          <li><a href="${p('/unicode-text-compare/', '/ar/unicode-text-compare/')}">${t('Unicode Text Compare', 'مقارنة النصوص')}</a></li>
          <li><a href="${p('/json-localization-checker/', '/ar/json-localization-checker/')}">${t('JSON Localization Checker', 'فاحص ملفات JSON')}</a></li>
          <li><a href="${p('/unicode-confusables/', '/ar/unicode-confusables/')}">${t('Unicode Confusables (UTS #39)', 'المحارف المتشابهة (UTS #39)')}</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h3>${t('Guides & Standards', 'الأدلة والمعايير')}</h3>
        <ul>
          <li><a href="${p('/guides/', '/ar/guides/')}">${t('All Technical Guides', 'جميع الأدلة التقنية')}</a></li>
          <li><a href="${p('/guides/invisible-unicode-characters/', '/ar/guides/invisible-unicode-characters/')}">${t('Invisible Unicode Characters', 'المحارف المخفية في Unicode')}</a></li>
          <li><a href="${p('/guides/bidirectional-text-and-rtl-issues/', '/ar/guides/bidirectional-text-and-rtl-issues/')}">${t('Bidirectional Text & RTL', 'اتجاه النصوص المختلطة وRTL')}</a></li>
          <li><a href="${p('/guides/trojan-source-unicode-security/', '/ar/guides/trojan-source-unicode-security/')}">${t('Trojan Source Security', 'أمان الشيفرة وTrojan Source')}</a></li>
          <li><a href="https://www.unicode.org/reports/tr9/">Unicode UAX #9</a></li>
          <li><a href="https://www.unicode.org/reports/tr39/">Unicode UTS #39</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h3>${t('Open Source', 'المصدر المفتوح')}</h3>
        <ul>
          <li><a href="${REPO_URL}">GitHub Repository</a></li>
          <li><a href="${REPO_URL}/blob/main/LICENSE"${dt('license')}>${t('MIT License', 'ترخيص MIT')}</a></li>
          <li><a href="${REPO_URL}/issues"${dt('issues')}>${t('Report an issue', 'الإبلاغ عن مشكلة')}</a></li>
          <li><a href="${REPO_URL}/blob/main/SECURITY.md">${t('Security Policy', 'سياسة الأمان')}</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span${dt('local')}>${t('100% local processing · Unicode 18.0.0 & UTS #39 v18.0.0 data (Unicode License v3)', 'معالجة محلية 100% · بيانات Unicode 18.0.0 وUTS #39 v18.0.0 (ترخيص Unicode v3)')}</span>
      <span>${t('Python CLI 0.1.0 available separately on GitHub', 'أداة سطر أوامر Python 0.1.0 متاحة بشكل مستقل على GitHub')}</span>
    </div>
  </div>
</footer>`;
}

function renderWorkspace({ lang, urlPath, tool, exampleBtn }){
  const isAr = lang === 'ar';
  const t = (e, a) => isAr ? a : e;
  const dt = (k) => urlPath === '/' ? ` data-t="${k}"` : '';

  return `<div class="workspace-bar" role="region" aria-label="${t('Workspace mode', 'وضع مساحة العمل')}">
  <div class="tab-group" role="tablist" aria-label="${t('Tool tabs', 'أدوات الفحص')}">
    <button id="tab-inspect" class="tab-btn" type="button" role="tab" aria-selected="true"${dt('tabInspect')}>${t('Inspector', 'الفاحص الشامل')}</button>
    <button id="tab-clean" class="tab-btn" type="button" role="tab" aria-selected="false"${dt('tabClean')}>${t('Safe Cleaner', 'التنظيف الآمن')}</button>
    <button id="tab-compare" class="tab-btn" type="button" role="tab" aria-selected="false"${dt('tabCompare')}>${t('Compare Texts', 'مقارنة النصوص')}</button>
    <button id="tab-security" class="tab-btn" type="button" role="tab" aria-selected="false"${dt('tabSecurity')}>${t('Security & UTS #39', 'الأمان والتشابه')}</button>
  </div>
  <div class="tab-group" role="tablist" aria-label="${t('Detail level', 'مستوى التفاصيل')}">
    <button id="level-simple" class="tab-btn" type="button" role="tab" aria-selected="true"${dt('simpleMode')}>${t('Simple view', 'وضع مبسط')}</button>
    <button id="level-dev" class="tab-btn" type="button" role="tab" aria-selected="false"${dt('devMode')}>${t('Developer view', 'وضع المطورين')}</button>
  </div>
</div>

<div id="workspace-inspect">
  <section class="panel" aria-labelledby="input-title">
    <div class="panel-head">
      <h2 id="input-title"${dt('inputTitle')}>${t('1. Paste text or choose files', '1. أدخل النص أو اختر الملفات')}</h2>
      <span class="muted"${dt('limits')}>${t('Up to 10 files · 1 MiB each · 5 MiB total · TXT, JSON, CSV, MD, HTML, XML, JS, TS, PY, CSS, YAML', 'حتى 10 ملفات · 1 ميبيبايت لكل ملف · 5 ميبيبايت إجمالًا · TXT وJSON وCSV وMD وHTML وXML وJS وTS وPY وCSS وYAML')}</span>
    </div>

    <div class="filebox" id="drop">
      <input id="files" type="file" multiple accept="${ACCEPT_EXT}" hidden>
      <div class="filebox-row">
        <button id="pick" type="button" class="btn"${dt('pick')}>${t('Choose files', 'اختر ملفات')}</button>
        <span id="file-summary" class="muted" role="status">${t('No files selected', 'لم يتم تحديد أي ملفات')}</span>
      </div>
      <p class="hint"${dt('drag')}>${t('Drag and drop UTF-8 text, JSON, or source files here on desktop. Files are treated strictly as untrusted text and never executed.', 'اسحب ملفات النص أو JSON أو الشيفرة هنا على الكمبيوتر. تُعامل الملفات كنصوص غير موثوقة ولا يُنفّذ أي كود منها.')}</p>
      <ul id="file-list"></ul>
    </div>

    <label for="paste"${dt('paste')}>${t('Or paste text, JSON, or source code', 'أو ألصق النص أو JSON أو الشيفرة مباشرة')}</label>
    <textarea id="paste" dir="auto" rows="5" spellcheck="false" autocomplete="off" maxlength="1048576" placeholder="${t('Paste text or JSON here to inspect locally...', 'ألصق النص أو ملف JSON هنا للفحص محليًا...')}"></textarea>

    <div class="settings-grid">
      <div>
        <label for="mode"${dt('mode')}>${t('Input format', 'صيغة المدخل')}</label>
        <select id="mode">
          <option value="auto"${dt('auto')}>${t('Auto (by file extension)', 'تلقائي (حسب امتداد الملف)')}</option>
          <option value="text"${dt('text')}>${t('Plain text / source code', 'نص عادي / شيفرة')}</option>
          <option value="json">JSON</option>
        </select>
        <p class="hint"${dt('autoHint')}>${t('Auto treats pasted text as plain text unless JSON is selected.', 'يتعامل الوضع التلقائي مع النص الملصق بوصفه نصًا عاديًا ما لم تختَر JSON.')}</p>
      </div>
      <div class="check-list">
        <label class="check"><input id="opt-confusables" type="checkbox"><span${dt('confOpt')}>${t('Check Unicode confusables & homoglyphs (UTS #39 v18.0.0)', 'تفعيل فحص المحارف المتشابهة (UTS #39 v18.0.0)')}</span></label>
        <label class="check dev-only"><input id="strict" type="checkbox"><span${dt('strict')}>${t('Also flag legacy embeddings (LRE/RLE)', 'التنبيه أيضًا إلى التضمين القديم (LRE/RLE)')}</span></label>
        <label class="check dev-only"><input id="keys" type="checkbox"><span${dt('keys')}>${t('Inspect JSON keys as well as values', 'فحص مفاتيح JSON بالإضافة إلى القيم')}</span></label>
      </div>
    </div>

    <div class="actions-row">
      <button class="btn primary" id="scan" type="button"${dt('scan')}>${t('Inspect content', 'افحص المحتوى')}</button>
      <button class="btn" id="demo" type="button"${dt('demo')}>${esc(exampleBtn)}</button>
      <button class="btn" id="clear" type="button"${dt('clear')}>${t('Clear all', 'مسح الكل')}</button>
      <button class="btn danger" id="cancel-scan" type="button" hidden${dt('cancel')}>${t('Cancel scan', 'إلغاء الفحص')}</button>
    </div>

    <div class="examples-row">
      <span>${t('Interactive safe examples:', 'أمثلة تفاعلية آمنة:')}</span>
      <button class="example-btn" type="button" data-example="invisible">${t('Invisible chars + Emoji', 'محارف مخفية + رموز تعبيرية')}</button>
      <button class="example-btn" type="button" data-example="bidi">${t('Mixed Arabic / Bidi', 'عربي وإنجليزي مختلط')}</button>
      <button class="example-btn" type="button" data-example="trojan">${t('Trojan Source review', 'مثال Trojan Source')}</button>
      <button class="example-btn" type="button" data-example="confusables">${t('UTS #39 Confusables', 'محارف متشابهة UTS #39')}</button>
      <button class="example-btn" type="button" data-example="json">${t('JSON Localization', 'ملف ترجمة JSON')}</button>
    </div>
  </section>

  <section class="panel" aria-labelledby="results-title">
    <div class="panel-head">
      <h2 id="results-title"${dt('results')}>${t('2. Review results', '2. مراجعة النتائج')}</h2>
      <div class="actions-row" style="margin-top:0">
        <button id="copy-report" class="btn dev-only" type="button" disabled>${t('Copy JSON report', 'نسخ التقرير')}</button>
        <button id="export" class="btn" type="button" disabled${dt('download')}>${t('Download report', 'تنزيل تقرير JSON')}</button>
      </div>
    </div>
    <p id="status" class="muted" role="status" aria-live="polite">${t('Choose files or paste text to inspect locally.', 'اختر ملفات أو ألصق نصًا للفحص محليًا.')}</p>
    <div id="stats" class="stats-grid" hidden></div>

    <div id="filter-bar" class="filter-bar" hidden>
      <input id="result-search" type="search" placeholder="${t('Search code point, name, pointer, or rule...', 'ابحث برمز Unicode أو الاسم أو القاعدة...')}" aria-label="${t('Search findings', 'بحث في النتائج')}">
      <select id="filter" aria-label="${t('Filter by category', 'تصفية حسب الفئة')}">
        <option value="all"${dt('all')}>${t('All categories', 'جميع الفئات')}</option>
        <option value="invisible">${t('Invisible characters', 'المحارف المخفية')}</option>
        <option value="bidi">${t('Bidirectional policy', 'سياسات اتجاه النص')}</option>
        <option value="security">${t('Security & confusables', 'الأمان والتشابه')}</option>
        <option value="zero-width">${t('Zero-width & tags', 'محارف صفرية ووسوم')}</option>
        <option value="space">${t('Special spaces', 'المسافات الخاصة')}</option>
      </select>
      <select id="sev-filter" aria-label="${t('Filter by review level', 'تصفية حسب درجة المراجعة')}">
        <option value="all">${t('All review levels', 'جميع المستويات')}</option>
        <option value="caution">${t('High review', 'مراجعة عالية')}</option>
        <option value="review">${t('Review', 'للمراجعة')}</option>
        <option value="info">${t('Info', 'معلوماتي')}</option>
      </select>
    </div>

    <div id="results"></div>
    <p class="hint"${dt('warning')}>${t('Findings are review signals, not proof of malicious intent, and passing this check is not a security certification. Exported JSON reports omit raw text snippets by default, but include filenames and JSON pointers — keep confidential reports private.', 'النتائج إشارات للمراجعة وليست إثباتًا لمحتوى خبيث، كما أن خلو النص منها لا يعد شهادة أمان مطلقة. التقارير المصدرة لا تتضمن مقتطفات النص لكنها تحتوي أسماء الملفات ومسارات JSON.')}</p>
  </section>
</div>

<div id="workspace-clean">
  <section class="panel" id="clean-panel" aria-labelledby="repair-title">
    <div class="panel-head">
      <h2 id="repair-title"${dt('repairTitle')}>${t('3. Clean & normalize a copy safely (optional)', '3. تنظيف وتنقيح نسخة بأمان (اختياري)')}</h2>
      <button id="cl-reset" class="btn" type="button"${dt('cleanReset')}>${t('Reset options', 'إعادة ضبط الخيارات')}</button>
    </div>
    <p class="muted"${dt('repairHelp')}>${t('Select exactly which invisible character categories to clean. Arabic diacritics (Tashkeel), legitimate shaping joiners, and Emoji ZWJ sequences are protected by default. JSON keys and your original file are never altered.', 'اختر بدقة أنواع المحارف المراد إزالتها أو استبدالها. يحمي التنظيف افتراضيًا تشكيل العربية ومحارف الوصل الصحيحة والرموز التعبيرية ولا يعدّل مفاتيح JSON أو ملفك الأصلي.')}</p>

    <div class="settings-grid">
      <div class="check-list">
        <label class="check"><input id="cl-zw" type="checkbox" checked><span>${t('Remove zero-width spaces, word joiners, soft hyphens & stray tags (ZWSP, WJ, SHY)', 'إزالة المسافات الصفرية والواصلات اللينة ووسوم التخفي الزائدة (ZWSP, WJ, SHY)')}</span></label>
        <label class="check"><input id="cl-mid-bom" type="checkbox" checked><span>${t('Remove mid-string BOM (U+FEFF after start)', 'إزالة علامة BOM في منتصف النص')}</span></label>
        <label class="check"><input id="cl-bidi-scopes" type="checkbox"${tool === 'bidi' ? ' checked' : ''}><span>${t('Remove directional scope controls (LRE/RLE/LRO/RLO/PDF/LRI/RLI/FSI/PDI)', 'إزالة محارف نطاقات الاتجاه (LRE/RLE/LRO/RLO/PDF/LRI/RLI/FSI/PDI)')}</span></label>
        <label class="check"><input id="cl-spaces" type="checkbox"><span>${t('Replace non-breaking & unusual spaces (NBSP, NNBSP) with regular space', 'تحويل المسافات غير القياسية (NBSP/NNBSP) إلى مسافة عادية')}</span></label>
        <label class="check"><input id="cl-controls" type="checkbox"><span>${t('Remove non-whitespace C0/C1 control characters', 'إزالة محارف التحكم غير المطبوعة (C0/C1)')}</span></label>
      </div>
      <div class="check-list">
        <label class="check"><input id="cl-protect" type="checkbox" checked><span><strong>${t('Protect Arabic shaping, diacritics & Emoji ZWJ sequences (recommended)', 'حماية تشكيل العربية ومحارف الوصل الصحيحة والرموز التعبيرية (موصى به)')}</strong></span></label>
        <label class="check dev-only"><input id="cl-lead-bom" type="checkbox"><span>${t('Remove leading UTF-8 BOM at file start', 'إزالة علامة BOM في بداية الملف')}</span></label>
        <label class="check dev-only"><input id="cl-bidi-marks" type="checkbox"><span>${t('Remove direction marks (LRM/RLM/ALM — may alter RTL punctuation)', 'إزالة علامات الاتجاه (LRM/RLM/ALM — قد تغير موضع الترقيم)')}</span></label>
        <label class="check dev-only"><input id="cl-joiners" type="checkbox"><span>${t('Remove non-protected ZWJ/ZWNJ joiners', 'إزالة محارف الوصل غير المحمية (ZWJ/ZWNJ)')}</span></label>
        <label class="check dev-only"><input id="cl-vs" type="checkbox"><span>${t('Remove variation selectors (may flatten emoji style)', 'إزالة محددات المتغيرات (قد تغير مظهر الرموز التعبيرية)')}</span></label>

        <label for="cl-norm">${t('Unicode Normalization (UAX #15)', 'تطبيع Unicode (اختياري — UAX #15)')}</label>
        <select id="cl-norm">
          <option value="none" selected>${t('None — preserve original characters (default)', 'دون تطبيع — الحفاظ على الأصل (افتراضي)')}</option>
          <option value="NFC">${t('NFC — Canonical Composition (recommended for web UTF-8)', 'NFC — التركيب المعياري (مناسب للويب)')}</option>
          <option value="NFD">${t('NFD — Canonical Decomposition', 'NFD — التفكيك المعياري')}</option>
          <option value="NFKC">${t('NFKC — Compatibility Composition (caution: may alter meaning)', 'NFKC — التركيب التوافقي (تنبيه: قد يغير المعنى)')}</option>
          <option value="NFKD">${t('NFKD — Compatibility Decomposition (caution: may alter meaning)', 'NFKD — التفكيك التوافقي (تنبيه: قد يغير المعنى)')}</option>
        </select>
      </div>
    </div>

    <label for="repair-file"${dt('repairFile')}>${t('Input to clean', 'المدخل المراد تنظيفه')}</label>
    <select id="repair-file" disabled></select>
    <div class="actions-row">
      <button id="preview" class="btn primary" type="button" disabled${dt('preview')}>${t('Preview cleaned copy', 'معاينة التنظيف')}</button>
    </div>
    <div id="repair-result" aria-live="polite"></div>
  </section>
</div>

<div id="workspace-compare" hidden>
  <section class="panel" aria-labelledby="compare-title">
    <h2 id="compare-title"${dt('compareTitle')}>${t('Unicode Text Compare', 'مقارنة نصين على مستوى Unicode')}</h2>
    <p class="muted"${dt('compareHelp')}>${t('Compare two strings by exact code points, UTF-16 units, grapheme clusters, hidden invisible characters, normalization forms (NFC/NFD/NFKC/NFKD), and official UTS #39 confusable skeletons.', 'اكتشف الفروق الخفية بين نصين متطابقين ظاهريًا: المحارف غير المرئية، واختلافات التطبيع (NFC/NFD/NFKC)، والمحارف المتشابهة بصريًا وفق UTS #39.')}</p>
    <div class="two-col">
      <div>
        <label for="cmp-a">${t('Text A', 'النص الأول')}</label>
        <textarea id="cmp-a" dir="auto" rows="6" spellcheck="false" autocomplete="off" placeholder="${t('Paste first text...', 'ألصق النص الأول...')}"></textarea>
      </div>
      <div>
        <label for="cmp-b">${t('Text B', 'النص الثاني')}</label>
        <textarea id="cmp-b" dir="auto" rows="6" spellcheck="false" autocomplete="off" placeholder="${t('Paste second text...', 'ألصق النص الثاني...')}"></textarea>
      </div>
    </div>
    <div class="actions-row">
      <button id="cmp-run" class="btn primary" type="button"${dt('compareRun')}>${t('Compare texts', 'قارن النصين')}</button>
      <button id="cmp-demo" class="btn" type="button"${dt('compareDemo')}>${t('Load lookalike example', 'مثال تشابه مخفي')}</button>
      <button id="cmp-swap" class="btn" type="button"${dt('compareSwap')}>${t('Swap A/B', 'تبديل')}</button>
      <button id="cmp-clear" class="btn" type="button"${dt('compareClear')}>${t('Clear', 'مسح')}</button>
    </div>
    <div id="cmp-result" aria-live="polite" style="margin-top:16px"></div>
  </section>
</div>`;
}

function renderRelatedTools({ lang, urlPath, currentId }){
  const isAr = lang === 'ar';
  const others = TOOL_PAGES.filter(p => p.id !== currentId);
  const cards = others.map(p => {
    const target = isAr ? p.arPath : p.enPath;
    const copy = isAr ? p.ar : p.en;
    return `<a class="link-card" href="${relLink(urlPath, target)}"><strong>${esc(copy.h1)}</strong><span>${esc(copy.description)}</span></a>`;
  }).join('');
  return `<section class="directory-section">
  <h2>${isAr ? 'أدوات Bidi Scope الأخرى' : 'Other Bidi Scope tools'}</h2>
  <div class="link-grid">${cards}</div>
</section>`;
}

function renderRelatedGuides({ lang, urlPath, slugs }){
  const isAr = lang === 'ar';
  const pool = isAr ? AR_GUIDES : EN_GUIDES;
  const items = slugs.map(s => pool.find(g => g.slug === s)).filter(Boolean);
  if (!items.length) return '';
  const cards = items.map(g => {
    const target = (isAr ? '/ar/guides/' : '/guides/') + g.slug + '/';
    return `<a class="link-card" href="${relLink(urlPath, target)}"><strong>${esc(g.h1)}</strong><span>${esc(g.summary)}</span></a>`;
  }).join('');
  return `<section class="directory-section">
  <h2>${isAr ? 'أدلة تقنية ذات صلة' : 'Related technical guides'}</h2>
  <div class="link-grid">${cards}</div>
</section>`;
}

function buildToolPage(page, lang){
  const isAr = lang === 'ar';
  const urlPath = isAr ? page.arPath : page.enPath;
  const copy = isAr ? page.ar : page.en;
  const base = depthPrefix(urlPath);
  const dt = (k) => urlPath === '/' ? ` data-t="${k}"` : '';

  const ldGraph = [
    {
      '@type': 'WebApplication',
      name: copy.title,
      url: SITE_URL + urlPath,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires a modern web browser with JavaScript enabled for interactive inspection.',
      softwareVersion: '3.0.0',
      inLanguage: lang,
      isAccessibleForFree: true,
      license: 'https://opensource.org/licenses/MIT',
      description: copy.description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
    }
  ];

  if (page.id !== 'suite') {
    ldGraph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Bidi Scope', item: SITE_URL + (isAr ? '/ar/' : '/') },
        { '@type': 'ListItem', position: 2, name: copy.h1, item: SITE_URL + urlPath }
      ]
    });
  }

  const head = renderHead({
    lang,
    dir: isAr ? 'rtl' : 'ltr',
    urlPath,
    altEn: page.enPath,
    altAr: page.arPath,
    title: copy.title,
    description: copy.description,
    jsonLd: { '@context': 'https://schema.org', '@graph': ldGraph },
    base
  });

  const breadcrumbHtml = page.id === 'suite' ? '' : `<nav class="breadcrumbs" aria-label="${isAr ? 'مسار الصفحة' : 'Breadcrumb'}"><a href="${relLink(urlPath, isAr ? '/ar/' : '/')}">Bidi Scope</a><span aria-hidden="true">/</span><span>${esc(copy.h1)}</span></nav>`;

  const infoSections = copy.sections.map((s, idx) => `
    <h2${urlPath === '/' && idx === 0 ? ' data-t="scope"' : ''}>${esc(s.h)}</h2>
    <p${urlPath === '/' && idx === 0 ? ' data-t="scopeBody"' : ''}${urlPath === '/' && idx === 1 ? ' data-t="sourceNotice"' : ''}>${esc(s.p)}</p>
  `).join('');

  const html = `${head}
<body data-tool="${page.tool}" data-base="${base}" data-level="simple">
${renderHeader({ lang, urlPath, altEn: page.enPath, altAr: page.arPath })}
<main id="main-content" class="container">
  ${breadcrumbHtml}
  <section class="hero">
    <p class="kicker"${dt('eyebrow')}>${esc(copy.kicker)}</p>
    <h1${dt('heading')}>${esc(copy.h1)}</h1>
    <p class="lead"${dt('intro')}>${esc(copy.lead)}</p>
    <p class="meta-line"${dt('privacy')}>${isAr ? 'دون حسابات · دون رفع ملفات · دون إعلانات أو تتبع · معالجة محلية 100% داخل متصفحك' : 'No accounts · No file uploads · No ads or tracking · 100% local in-browser processing'}</p>
  </section>

  ${renderWorkspace({ lang, urlPath, tool: page.tool, exampleBtn: copy.exampleBtn })}

  <section class="directory-section prose">
    ${infoSections}
  </section>

  ${renderRelatedGuides({ lang, urlPath, slugs: copy.relatedGuides })}
  ${renderRelatedTools({ lang, urlPath, currentId: page.id })}
</main>
${renderFooter({ lang, urlPath })}
<script src="${base}core.js?v=3" defer></script>
<script src="${base}workbench.js?v=3" defer></script>
<script src="${base}engine.js?v=3" defer></script>
<script src="${base}app.js?v=3" defer></script>
</body>
</html>
`;
  writePage(urlPath, html);
}

function buildGuidesIndex(lang){
  const isAr = lang === 'ar';
  const urlPath = isAr ? '/ar/guides/' : '/guides/';
  const base = depthPrefix(urlPath);
  const guides = isAr ? AR_GUIDES : EN_GUIDES;
  const title = isAr ? 'الأدلة التقنية حول Unicode والمحارف المخفية واتجاه النص — Bidi Scope' : 'Unicode, Invisible Characters & Bidi Security Guides — Bidi Scope';
  const description = isAr
    ? 'أدلة عملية عربية حول محارف Unicode المخفية، وحل مشكلات اتجاه النص العربي RTL، وإزالة المسافات الصفرية بأمان، ومراجعة Trojan Source.'
    : 'Practical engineering guides covering invisible Unicode characters, safe zero-width space removal, RTL/LTR bidirectional text, Trojan Source, NFC vs NFKC, and UTS #39 confusables.';

  const head = renderHead({
    lang,
    dir: isAr ? 'rtl' : 'ltr',
    urlPath,
    altEn: '/guides/',
    altAr: '/ar/guides/',
    title,
    description,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url: SITE_URL + urlPath,
      inLanguage: lang
    },
    base
  });

  const cards = guides.map(g => {
    const href = relLink(urlPath, (isAr ? '/ar/guides/' : '/guides/') + g.slug + '/');
    return `<a class="link-card" href="${href}"><strong>${esc(g.h1)}</strong><span>${esc(g.summary)}</span></a>`;
  }).join('');

  const html = `${head}
<body data-tool="guide" data-base="${base}">
${renderHeader({ lang, urlPath, altEn: '/guides/', altAr: '/ar/guides/' })}
<main id="main-content" class="container">
  <nav class="breadcrumbs" aria-label="${isAr ? 'مسار الصفحة' : 'Breadcrumb'}"><a href="${relLink(urlPath, isAr ? '/ar/' : '/')}">Bidi Scope</a><span aria-hidden="true">/</span><span>${isAr ? 'الأدلة التقنية' : 'Guides'}</span></nav>
  <section class="hero">
    <p class="kicker">${isAr ? 'مراجع عملية مبنية على معايير Unicode' : 'Practical guides grounded in Unicode standards'}</p>
    <h1>${isAr ? 'أدلة Unicode والمحارف المخفية وأمان النصوص' : 'Unicode & Text Security Guides'}</h1>
    <p class="lead">${esc(description)}</p>
  </section>
  <section class="link-grid">${cards}</section>
  ${renderRelatedTools({ lang, urlPath, currentId: '' })}
</main>
${renderFooter({ lang, urlPath })}
<script src="${base}app.js?v=3" defer></script>
</body>
</html>
`;
  writePage(urlPath, html);
}

function buildGuideArticle(guide, lang){
  const isAr = lang === 'ar';
  const urlPath = (isAr ? '/ar/guides/' : '/guides/') + guide.slug + '/';
  const enPath = '/guides/' + (isAr ? guide.enSlug : guide.slug) + '/';
  const arPath = isAr ? urlPath : (guide.hasAr ? '/ar/guides/' + guide.slug + '/' : null);
  const base = depthPrefix(urlPath);

  const head = renderHead({
    lang,
    dir: isAr ? 'rtl' : 'ltr',
    urlPath,
    altEn: enPath,
    altAr: arPath,
    title: guide.title,
    description: guide.description,
    ogType: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'TechArticle',
          headline: guide.h1,
          description: guide.description,
          url: SITE_URL + urlPath,
          inLanguage: lang,
          datePublished: TODAY,
          dateModified: TODAY,
          publisher: { '@type': 'Organization', name: 'Bidi Scope', url: SITE_URL + '/' }
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Bidi Scope', item: SITE_URL + (isAr ? '/ar/' : '/') },
            { '@type': 'ListItem', position: 2, name: isAr ? 'الأدلة' : 'Guides', item: SITE_URL + (isAr ? '/ar/guides/' : '/guides/') },
            { '@type': 'ListItem', position: 3, name: guide.h1, item: SITE_URL + urlPath }
          ]
        }
      ]
    },
    base
  });

  const sectionsHtml = guide.body.map(sec => {
    let inner = `<h2>${esc(sec.h)}</h2>`;
    if (sec.p) inner += `<p>${esc(sec.p)}</p>`;
    if (sec.list) {
      inner += '<ul>' + sec.list.map(li => `<li>${esc(li)}</li>`).join('') + '</ul>';
    }
    return inner;
  }).join('\n');

  const html = `${head}
<body data-tool="guide" data-base="${base}">
${renderHeader({ lang, urlPath, altEn: enPath, altAr: arPath || '/ar/guides/' })}
<main id="main-content" class="container">
  <nav class="breadcrumbs" aria-label="${isAr ? 'مسار الصفحة' : 'Breadcrumb'}">
    <a href="${relLink(urlPath, isAr ? '/ar/' : '/')}">Bidi Scope</a><span aria-hidden="true">/</span>
    <a href="${relLink(urlPath, isAr ? '/ar/guides/' : '/guides/')}">${isAr ? 'الأدلة' : 'Guides'}</a><span aria-hidden="true">/</span>
    <span>${esc(guide.h1)}</span>
  </nav>
  <article class="prose">
    <header class="hero">
      <p class="kicker">${isAr ? 'دليل تقني · معايير Unicode' : 'Technical Guide · Unicode Standards'}</p>
      <h1>${esc(guide.h1)}</h1>
      <p class="lead">${esc(guide.summary)}</p>
      <div class="actions-row">
        <a class="btn primary" href="${relLink(urlPath, guide.toolLink)}">${esc(guide.toolLabel)}</a>
      </div>
    </header>
    ${sectionsHtml}
    <div class="notice-box" style="margin-top:28px">
      <strong>${isAr ? 'جرّب الفحص محليًا:' : 'Inspect your own text locally:'}</strong>
      <p class="muted" style="margin:6px 0 12px">${isAr ? 'جميع أدوات Bidi Scope تعمل محليًا داخل متصفحك دون رفع ملفاتك أو نصوصك.' : 'All Bidi Scope tools process text strictly inside your browser memory with no uploads or tracking.'}</p>
      <a class="btn primary" href="${relLink(urlPath, guide.toolLink)}">${esc(guide.toolLabel)}</a>
    </div>
  </article>
  ${renderRelatedTools({ lang, urlPath, currentId: '' })}
</main>
${renderFooter({ lang, urlPath })}
<script src="${base}app.js?v=3" defer></script>
</body>
</html>
`;
  writePage(urlPath, html);
}

function build404(){
  const html = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex">
<title>Page Not Found — Bidi Scope</title>
<link rel="icon" type="image/svg+xml" href="/bidi-scope/assets/favicon.svg">
<link rel="stylesheet" href="/bidi-scope/style.css?v=3">
</head>
<body>
<main class="container" style="padding-block:64px">
  <section class="panel" style="max-width:680px">
    <p class="kicker">404 · Page not found · الصفحة غير موجودة</p>
    <h1>We could not find that page.</h1>
    <p class="lead">The URL may have moved or been mistyped. Open Bidi Scope in English or Arabic below.</p>
    <p class="muted" dir="rtl" lang="ar">تعذر العثور على الصفحة المطلوبة. يمكنك العودة إلى الأداة الرئيسية باللغة العربية أو الإنجليزية.</p>
    <div class="actions-row">
      <a class="btn primary" href="${SITE_URL}/">Bidi Scope (English)</a>
      <a class="btn" href="${SITE_URL}/ar/" lang="ar">Bidi Scope (العربية)</a>
      <a class="btn" href="${SITE_URL}/guides/">Technical Guides</a>
    </div>
  </section>
</main>
</body>
</html>
`;
  fs.writeFileSync(path.join(docsDir, '404.html'), html, 'utf8');
}

function buildSitemap(){
  const entries = [];

  for (const page of TOOL_PAGES) {
    entries.push({ loc: page.enPath, en: page.enPath, ar: page.arPath, priority: page.id === 'suite' ? '1.0' : '0.9' });
    entries.push({ loc: page.arPath, en: page.enPath, ar: page.arPath, priority: page.id === 'suite' ? '0.9' : '0.8' });
  }
  entries.push({ loc: '/guides/', en: '/guides/', ar: '/ar/guides/', priority: '0.8' });
  entries.push({ loc: '/ar/guides/', en: '/guides/', ar: '/ar/guides/', priority: '0.8' });

  for (const g of EN_GUIDES) {
    const enP = '/guides/' + g.slug + '/';
    const arP = g.hasAr ? '/ar/guides/' + g.slug + '/' : null;
    entries.push({ loc: enP, en: enP, ar: arP, priority: '0.7' });
    if (arP) entries.push({ loc: arP, en: enP, ar: arP, priority: '0.7' });
  }

  const urlsXml = entries.map(e => {
    const alts = [
      `    <xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}${e.en}"/>`
    ];
    if (e.ar) alts.push(`    <xhtml:link rel="alternate" hreflang="ar" href="${SITE_URL}${e.ar}"/>`);
    alts.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}${e.en}"/>`);
    return `  <url>
    <loc>${SITE_URL}${e.loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <priority>${e.priority}</priority>
${alts.join('\n')}
  </url>`;
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlsXml}
</urlset>
`;
  fs.writeFileSync(path.join(docsDir, 'sitemap.xml'), xml, 'utf8');
  return entries.length;
}

// Run full build
for (const page of TOOL_PAGES) {
  buildToolPage(page, 'en');
  buildToolPage(page, 'ar');
}
buildGuidesIndex('en');
buildGuidesIndex('ar');
for (const g of EN_GUIDES) buildGuideArticle(g, 'en');
for (const g of AR_GUIDES) buildGuideArticle(g, 'ar');
build404();
const sitemapCount = buildSitemap();

console.log(`Built Bidi Scope 3.0 static site into docs/: ${sitemapCount} indexable URLs + 404.html + sitemap.xml`);
