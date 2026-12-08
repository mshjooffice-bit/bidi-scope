# Bidi Scope 3.0 — Bilingual Keyword & Intent Map

> **Transparency Note**: Keyword entries below are intent-driven target mappings based on SERP terminology, competitor analysis, and Unicode domain vocabulary. Exact monthly search volumes were not fabricated because live Keyword Planner / Search Console volume data is unavailable in this environment.

## 1. English Target Pages (Primary Global Audience)

| URL Path | Primary Intent | Core Target Keywords | High-Intent Long-Tail Queries |
|---|---|---|---|
| `/` | Tool / Suite | unicode character inspector, unicode text analyzer, bidi scope | inspect invisible unicode characters online locally, unicode security toolkit browser |
| `/invisible-character-detector/` | Tool / Problem-Solving | invisible character detector, hidden character detector, zero width space detector | find hidden characters in text, detect zero width space online, hidden characters copied from documents or AI |
| `/unicode-text-cleaner/` | Tool / Action | unicode text cleaner, invisible character remover, zero width space remover, unicode normalization tool | remove invisible characters online safely, clean zero width spaces without breaking emojis or arabic, remove hidden characters from pasted text |
| `/bidi-inspector/` | Tool / Debugging | bidirectional text checker, bidi text inspector, rtl text debugger, arabic text direction checker | fix reversed arabic english punctuation, find unclosed RLI LRI bidi isolate, UAX 9 bidirectional control debugger |
| `/trojan-source-detector/` | Tool / Security | trojan source detector, unicode security scanner, hidden characters in source code | check code for CVE-2021-42574 bidi overrides, detect trojan source unicode attacks in browser |
| `/unicode-text-compare/` | Tool / Debugging | unicode text compare, compare two strings unicode | why two identical strings are not equal unicode, compare hidden characters between two texts, NFC vs NFD string diff |
| `/json-localization-checker/` | Tool / Dev & i18n | json localization checker, json invisible character detector | check i18n json files for hidden bidi characters, detect duplicate json keys localization |
| `/unicode-confusables/` | Tool / Security | unicode confusable characters, homoglyph detector | detect cyrillic latin homoglyphs UTS 39, mixed script identifier detector |
| `/guides/invisible-unicode-characters/` | Informational | invisible unicode characters, what are zero width characters | list of invisible unicode characters U+200B U+FEFF U+00AD |
| `/guides/remove-zero-width-spaces-safely/` | How-To | remove zero width space safely | how to strip U+200B without breaking ZWJ emojis or Persian ZWNJ |
| `/guides/bidirectional-text-and-rtl-issues/` | Informational | bidirectional text rtl issues, unicode isolates vs embeddings | how to fix mixed arabic english punctuation rtl UAX 9 |
| `/guides/trojan-source-unicode-security/` | Informational | what is trojan source | how trojan source bidi overrides trick code reviewers |
| `/guides/unicode-normalization-nfc-vs-nfkc/` | Informational | unicode normalization NFC vs NFKC | when NFKC changes mathematical meaning vs NFC |
| `/guides/json-localization-hidden-characters/` | How-To | check json localization hidden characters | prevent duplicate keys and invisible characters in i18n json |
| `/guides/unicode-confusables-mixed-script/` | Informational | unicode confusables mixed script text | how UTS 39 skeleton algorithm detects homoglyphs |
| `/guides/visually-identical-strings/` | Informational | why two visually identical strings are different | debug strings that look identical but fail equality check |

## 2. Arabic Target Pages (Native RTL Audience)

| URL Path | Primary Intent | Core Target Keywords (Arabic) | Natural Variations / Long-Tail |
|---|---|---|---|
| `/ar/` | أداة شاملة | فحص Unicode، فاحص المحارف المخفية، فاحص اتجاه النص | أداة مجانية لفحص المحارف المخفية واتجاه النص العربي محليًا |
| `/ar/invisible-character-detector/` | أداة كشف | كشف المحارف المخفية، كشف الرموز المخفية في النص، كشف المسافات المخفية | إظهار الأحرف غير المرئية في النص المنسوخ |
| `/ar/unicode-text-cleaner/` | أداة تنظيف | إزالة الأحرف غير المرئية، تنظيف النصوص، إزالة المسافات المخفية | إزالة المسافة الصفرية دون حذف التشكيل العربي أو الرموز التعبيرية |
| `/ar/bidi-inspector/` | أداة تصحيح RTL | حل مشاكل اتجاه النص العربي، إصلاح اتجاه النصوص العربية والإنجليزية | فحص انعكاس الأقواس والأرقام في النص العربي والإنجليزي المختلط |
| `/ar/trojan-source-detector/` | أداة مراجعة أمنية | فحص Trojan Source، أمان محارف Unicode في الشيفرة | كشف أوامر عكس الاتجاه والمحارف المتشابهة في الكود البرمجي |
| `/ar/unicode-text-compare/` | أداة مقارنة | مقارنة النصوص، مقارنة نصوص Unicode | كشف الفرق بين نصين متطابقين ظاهريًا |
| `/ar/json-localization-checker/` | أداة مطورين وترجمة | فحص ملفات JSON، فحص ملفات الترجمة JSON | كشف المفاتيح المكررة والمحارف المخفية في ملفات تعريب التطبيقات |
| `/ar/unicode-confusables/` | أداة أمنية | المحارف المتشابهة بصريًا، كشف خلط أنظمة الكتابة | فحص انتحال الحروف المتشابهة وفق معيار UTS 39 |
| `/ar/guides/*` | تعليمي | ما هي المحارف المخفية، فهم اتجاه RTL، إزالة المسافة الصفرية، ما هو Trojan Source | أدلة عملية عربية مبنية على معايير Unicode |

## 3. Explicitly Excluded Terms (Anti-Misleading Policy)
- **Excluded**: `AI detector`, `ChatGPT detector`, `AI text checker`, `كاشف الذكاء الاصطناعي` — Bidi Scope cannot and does not prove whether text was generated by AI. Cleaning stray formatting characters copied from documents or AI interfaces is addressed transparently without false detection claims.
