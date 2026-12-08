'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../docs/engine.js');
const conf = require('../docs/data/confusables.js');

const b = s => new TextEncoder().encode(s);

test('official UTS #39 v18.0.0 confusables dataset is loaded and complete', () => {
  assert.equal(conf.standard, 'UTS #39');
  assert.equal(conf.version, '18.0.0');
  assert.ok(conf.count > 6000, 'Expected full UTS #39 confusables dataset');
  assert.equal(E.skeleton('p\u0430ypal', conf), E.skeleton('paypal', conf));
  assert.equal(E.skeleton('\u03b1dmin', conf), E.skeleton('admin', conf));
});

test('ordinary mixed Arabic, Hebrew, and English text triggers zero security or bidi findings', () => {
  const r = E.analyze(b('مرحبا بالعالم — Hello World — שלום עולם 2026'), { confusables: conf, includeConfusables: true });
  assert.equal(r.bidi.finding_count, 0);
  assert.equal(r.security.total_count, 0);
  assert.ok(r.mixed_direction_lines.length === 1);
});

test('invisible character inspector detects ZWSP, ZWNJ, ZWJ, BOM, WJ, SHY, NBSP, VS16, and Tags with context awareness', () => {
  const sample = '\ufeffHello\u200bworld\u00ad\u00a0\u2060\ufeff\u0645\u06cc\u200c\u062e\u0648\u0627\u0647\u0645 \ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67 \u2764\ufe0f \udb40\udc61';
  const r = E.analyze(b(sample));
  const byCp = Object.fromEntries(r.invisible.summary.map(x => [x.codepoint, x]));
  assert.equal(byCp['U+200B'].level, 'review');
  assert.equal(byCp['U+00AD'].level, 'review');
  assert.equal(byCp['U+2060'].level, 'review');
  assert.equal(byCp['U+00A0'].level, 'info');
  assert.equal(byCp['U+FEFF'].count, 2);
  assert.equal(byCp['U+FEFF'].level, 'review'); // elevated because second BOM is mid-string
  assert.equal(byCp['U+200C'].level, 'info');   // Persian ZWNJ protected context
  assert.equal(byCp['U+200C'].protectedCount, 1);
  assert.equal(byCp['U+200D'].level, 'info');   // Emoji ZWJ protected context
  assert.equal(byCp['U+200D'].protectedCount, 2);
  assert.equal(byCp['U+FE0F'].level, 'info');   // Emoji VS16
  assert.equal(byCp['U+E0061'].level, 'caution'); // Stray Unicode Tag character
});

test('valid emoji flag tag sequence is treated as informational, not steganography', () => {
  // England flag: U+1F3F4 + tag g, b, e, n, g + cancel tag
  const england = '\ud83c\udff4\udb40\udc67\udb40\udc62\udb40\udc65\udb40\udc6e\udb40\udc67\udb40\udc7f';
  const r = E.analyze(b(england));
  assert.equal(r.security.findings.filter(f => f.rule === 'unicode-tag-sequence').length, 0);
});

test('Trojan Source bidi override, mixed-script identifier, and confusable collision are flagged', () => {
  const code = 'const admin = true;\nconst \u0430dmin = false;\nconst access = "user\u202e \u2066// admin\u2069";';
  const r = E.analyze(b(code), { fileName: 'auth.js', confusables: conf, includeConfusables: true });
  const rules = new Set(r.security.findings.map(f => f.rule));
  assert.ok(rules.has('trojan-bidi-override'));
  assert.ok(rules.has('mixed-script-identifier'));
  assert.ok(rules.has('confusable-identifier'));
  assert.ok(rules.has('confusable-collision'));
});

test('NBSP in source code file is flagged for review', () => {
  const r = E.analyze(b('const\u00a0x = 1;'), { fileName: 'index.ts' });
  assert.ok(r.security.findings.some(f => f.rule === 'suspicious-space-in-code'));
});

test('stored logical order breakdown tracks active bidi scope depth', () => {
  const r = E.analyze(b('A\u2067\u0645\u2069B'));
  assert.equal(r.stored_order_samples.length, 1);
  const tokens = r.stored_order_samples[0].tokens;
  assert.equal(tokens[1].codepoint, 'U+2067');
  assert.equal(tokens[1].scopeDepth, 1);
  assert.equal(tokens[2].scopeDepth, 1);
  assert.equal(tokens[4].scopeDepth, 0);
});

test('safe cleaner protects Arabic Tashkeel, Persian ZWNJ, and Emoji ZWJ sequences by default', () => {
  const arabicTashkeel = '\u0645\u064e\u0631\u0652\u062d\u064e\u0628\u064b\u0627 \u0645\u06cc\u200c\u062e\u0648\u0627\u0647\u0645';
  const emojiZwj = '\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67\u200d\ud83d\udc66 \u2764\ufe0f';
  const input = arabicTashkeel + '\u200b ' + emojiZwj + '\u00ad';
  const cleaned = E.clean(b(input), {
    removeZeroWidth: true,
    removeJoiners: true,
    protectLinguistic: true,
    normalization: 'none'
  });
  assert.equal(cleaned.text, arabicTashkeel + ' ' + emojiZwj);
  assert.equal(cleaned.removed, 2);
  assert.ok(cleaned.protectedCount >= 4);
});

test('safe cleaner normalization defaults to none; NFC and NFKC work only when explicitly requested', () => {
  const input = 'cafe\u0301 2\u00b3';
  const def = E.clean(b(input));
  assert.equal(def.text, input);
  assert.equal(def.changed, false);

  const nfc = E.clean(b(input), { normalization: 'NFC' });
  assert.equal(nfc.text, 'caf\u00e9 2\u00b3');

  const nfkc = E.clean(b(input), { normalization: 'NFKC' });
  assert.equal(nfkc.text, 'caf\u00e9 23');
});

test('safe cleaner on JSON preserves keys, huge numbers, whitespace, and unrelated escapes', () => {
  const json = '{\n  "k\\u200b": "hello\\u200bworld",\n  "big": 123456789012345678901234567890,\n  "keep": "\\u0061\\u200f"\n}';
  const res = E.clean(b(json), { mode: 'json', removeZeroWidth: true, normalization: 'none' });
  assert.equal(res.removed, 1);
  assert.ok(res.text.includes('"k\\u200b"')); // key untouched!
  assert.ok(res.text.includes('"helloworld"'));
  assert.ok(res.text.includes('123456789012345678901234567890'));
  assert.ok(res.text.includes('"\\u0061\\u200f"'));
});

test('JSON duplicate keys and malformed JSON fail explicitly in V3 analyze and clean', () => {
  for (const bad of ['{"a":1,"a":2}', '{"a":}', '[NaN]', '{"a":1} trailing']) {
    assert.throws(() => E.analyze(b(bad), { mode: 'json' }));
    assert.throws(() => E.clean(b(bad), { mode: 'json' }));
  }
});

test('JSON prototype pollution keys are handled safely without mutating Object.prototype', () => {
  const payload = '{"__proto__":{"polluted":true},"constructor":"\\u200b","prototype":"ok"}';
  const r = E.analyze(b(payload), { mode: 'json', keys: true });
  assert.equal(({}).polluted, undefined);
  assert.equal(r.invisible.total_count, 1);
});

test('untrusted HTML/XSS input is analyzed as plain text and publicReportV3 strips snippets', () => {
  const secret = 'TOP_SECRET_<img src=x onerror=alert(1)>\u202e\u0430dmin';
  const r = E.analyze(b(secret), { confusables: conf, includeConfusables: true });
  const pub = JSON.stringify(E.publicReportV3(r));
  assert.ok(!pub.includes('TOP_SECRET_'));
  assert.ok(!pub.includes('onerror'));
});

test('Unicode Text Compare distinguishes invisible-only, NFC/NFD, NFKC, and UTS #39 confusables', () => {
  const inv = E.compareTexts('hello', 'hel\u200blo', { confusables: conf });
  assert.equal(inv.identical, false);
  assert.equal(inv.summaryKey, 'invisible-only');
  assert.equal(inv.invisibleDiff.length, 1);

  const nfc = E.compareTexts('caf\u00e9', 'cafe\u0301', { confusables: conf });
  assert.equal(nfc.summaryKey, 'canonical-normalization');
  assert.equal(nfc.normalization.nfcEqual, true);
  assert.equal(nfc.statsA.codePoints, 4);
  assert.equal(nfc.statsB.codePoints, 5);
  assert.equal(nfc.statsA.graphemes, 4);
  assert.equal(nfc.statsB.graphemes, 4);

  const nfkc = E.compareTexts('23', '2\u00b3', { confusables: conf });
  assert.equal(nfkc.summaryKey, 'compatibility-normalization');
  assert.equal(nfkc.normalization.nfkcEqual, true);

  const skel = E.compareTexts('paypal', 'p\u0430ypal', { confusables: conf });
  assert.equal(skel.summaryKey, 'confusable-skeleton');
  assert.equal(skel.skeletonEqual, true);

  // Surrogate pair & Emoji ZWJ counts
  const emoji = E.compareTexts('\ud83d\ude42', '\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67');
  assert.equal(emoji.statsA.utf16Units, 2);
  assert.equal(emoji.statsA.codePoints, 1);
  assert.equal(emoji.statsA.graphemes, 1);
  assert.equal(emoji.statsB.codePoints, 5);
  assert.equal(emoji.statsB.graphemes, 1);
});

test('empty input, large input (~500 KiB), and 100 repeated scans stay fast and bounded', () => {
  const empty = E.analyze(b(''));
  assert.equal(empty.invisible.total_count, 0);
  assert.equal(empty.metrics.code_points, 0);

  const large = b('a'.repeat(500000) + '\u200b\u202e');
  const t0 = performance.now();
  const res = E.analyze(large);
  const dt = performance.now() - t0;
  assert.equal(res.invisible.total_count, 2);
  assert.ok(dt < 3000, `Expected < 3000ms for 500 KiB scan, took ${dt.toFixed(1)}ms`);

  // Repeated runs stability check
  const sample = b('{"msg":"مرحبا\\u200b\\u2067world"}');
  for (let i = 0; i < 100; i++) {
    const r = E.analyze(sample, { mode: 'json', confusables: conf, includeConfusables: true });
    assert.equal(r.invisible.total_count, 2);
  }
});
