/**
 * Bidi Scope 3.0 — Bilingual Tool Page & Educational Guide Content
 * Primary global audience: English (root /)
 * Native Arabic audience: Arabic (/ar/)
 */

export const SITE_URL = 'https://mshjooffice-bit.github.io/bidi-scope';
export const REPO_URL = 'https://github.com/mshjooffice-bit/bidi-scope';

export const TOOL_PAGES = [
  {
    id: 'suite',
    tool: 'suite',
    enPath: '/',
    arPath: '/ar/',
    en: {
      title: 'Bidi Scope — Unicode Inspector & Text Security Toolkit',
      description: 'Inspect invisible Unicode characters, bidirectional text overrides, Trojan Source risks, UTS #39 confusables, and JSON localization files privately in your browser.',
      kicker: 'Free · Open source (MIT) · 100% local in your browser',
      h1: 'Inspect invisible Unicode characters and text direction safely.',
      lead: 'Detect zero-width spaces, bidirectional overrides, Trojan Source risks, homoglyphs, and JSON localization issues — and clean a copy without uploading anything.',
      exampleBtn: 'Try example',
      sections: [
        {
          h: 'Built for everyday text, localization teams, and security reviews',
          p: 'Invisible Unicode characters are not automatically harmful. Arabic Letter Marks, Zero Width Joiners in emoji sequences, and balanced directional isolates keep multilingual text readable. Bidi Scope distinguishes ordinary linguistic characters from stray controls and security review signals.'
        },
        {
          h: 'Standards-based inspection and explicit limits',
          p: 'Checks follow Unicode 18.0.0, UAX #9 (Bidirectional Algorithm policy subset), UAX #15 (Normalization Forms), UAX #29 (Grapheme segmentation), UTS #39 (official confusables.txt v18.0.0), and RFC 8259 / RFC 6901 for JSON. Up to 10 files (1 MiB each, 5 MiB total) are processed locally in memory. Findings are review signals, not proof of malicious intent or a complete security audit.'
        }
      ],
      relatedGuides: ['invisible-unicode-characters', 'bidirectional-text-and-rtl-issues', 'trojan-source-unicode-security']
    },
    ar: {
      title: 'Bidi Scope — فاحص Unicode والمحارف المخفية واتجاه النص',
      description: 'افحص محارف Unicode المخفية، وأوامر عكس الاتجاه، ومؤشرات Trojan Source، والمحارف المتشابهة، وملفات JSON محليًا في متصفحك مجانًا دون رفع بيانات.',
      kicker: 'مجاني · مفتوح المصدر (MIT) · يعمل محليًا 100% داخل متصفحك',
      h1: 'افحص محارف Unicode المخفية ومشكلات اتجاه النص بأمان.',
      lead: 'اكشف المسافات الصفرية، وأوامر عكس الاتجاه، ومؤشرات Trojan Source، والمحارف المتشابهة بصريًا، ونظّف النصوص وملفات JSON دون رفع أي ملفات.',
      exampleBtn: 'جرّب مثالًا',
      sections: [
        {
          h: 'مصمم للمستخدم العادي وفرق الترجمة ومراجعي الشيفرة',
          p: 'ليست كل المحارف المخفية ضارة؛ فعلامة الحرف العربي (ALM) ومحارف الوصل (ZWJ/ZWNJ) في العربية والفارسية والرموز التعبيرية وعزل الاتجاه المتوازن عناصر أساسية لسلامة النص. يفرّق Bidi Scope بين الاستخدام اللغوي المشروع والمحارف الزائدة أو إشارات المراجعة الأمنية.'
        },
        {
          h: 'فحص وفق معايير Unicode الرسمية وبحدود واضحة',
          p: 'يعتمد المحرك على معيار Unicode 18.0.0 وUAX #9 وUAX #15 وUAX #29 وقاعدة UTS #39 الرسمية للمحارف المتشابهة (v18.0.0) ومعياري RFC 8259 وRFC 6901 لملفات JSON. يعالج حتى 10 ملفات (1 ميبيبايت للملف، 5 ميبيبايت إجمالًا) داخل الذاكرة المحلية فقط. النتائج إشارات مراجعة وليست شهادة أمان مطلقة.'
        }
      ],
      relatedGuides: ['invisible-unicode-characters', 'bidirectional-text-and-rtl-issues', 'remove-zero-width-spaces-safely']
    }
  },
  {
    id: 'invisible',
    tool: 'invisible',
    enPath: '/invisible-character-detector/',
    arPath: '/ar/invisible-character-detector/',
    en: {
      title: 'Invisible Character Detector — Find Hidden Unicode in Text',
      description: 'Detect zero-width spaces (U+200B), soft hyphens, BOM, NBSP, variation selectors, and hidden Unicode formatting characters locally in your browser.',
      kicker: 'Invisible Character Inspector · Local UTF-8 & JSON analysis',
      h1: 'Find hidden and invisible Unicode characters in text or code.',
      lead: 'Reveal Zero Width Spaces, Soft Hyphens, Non-Breaking Spaces, mid-string BOMs, Unicode Tags, and bidirectional controls with exact line, column, and code-point positions.',
      exampleBtn: 'Load invisible characters example',
      sections: [
        {
          h: 'What this detector checks',
          p: 'Inspects Zero Width Space (U+200B), Zero Width Non-Joiner (U+200C), Zero Width Joiner (U+200D), Word Joiner (U+2060), Soft Hyphen (U+00AD), Byte Order Mark (U+FEFF), Non-Breaking Space (U+00A0), Narrow NBSP (U+202F), typographic spaces (U+2000–U+200A), variation selectors, Unicode tag characters, and all UAX #9 bidirectional controls.'
        },
        {
          h: 'Context-aware review levels (no false panic)',
          p: 'Unlike generic strippers that mark every non-ASCII control as suspicious, Bidi Scope recognizes legitimate Arabic/Persian ZWNJ shaping, Emoji ZWJ sequences, and emoji variation selectors (VS15/VS16), labeling them as Informational rather than errors. Note: hidden characters in pasted AI or document text do not prove AI authorship.'
        }
      ],
      relatedGuides: ['invisible-unicode-characters', 'remove-zero-width-spaces-safely', 'visually-identical-strings']
    },
    ar: {
      title: 'كاشف المحارف المخفية وغير المرئية في النصوص — Bidi Scope',
      description: 'اكشف المسافات الصفرية (ZWSP) والمحارف غير المرئية وعلامات BOM والواصلات اللينة ومسافات NBSP في النصوص والشيفرة محليًا داخل متصفحك.',
      kicker: 'كاشف المحارف المخفية · تحليل محلي لملفات النص وJSON',
      h1: 'اكشف المحارف المخفية وغير المرئية في النص أو الشيفرة.',
      lead: 'أظهر المسافات الصفرية، والواصلات اللينة، والمسافات غير القابلة للكسر، وعلامات BOM، ومحارف الوسوم، وأوامر الاتجاه مع رقم السطر والعمود ورمز Unicode الدقيق.',
      exampleBtn: 'تحميل مثال لمحارف مخفية',
      sections: [
        {
          h: 'المحارف التي يرصدها الكاشف',
          p: 'يفحص الكاشف المسافة الصفرية (U+200B)، ومنع الوصل (U+200C)، والوصل الصفري (U+200D)، وواصل الكلمة (U+2060)، والواصلة اللينة (U+00AD)، وعلامة BOM (U+FEFF)، والمسافة غير القابلة للكسر (U+00A0)، والمسافات الطباعية الخاصة، ومحددات المتغيرات، ومحارف الوسوم، وجميع محارف اتجاه النص.'
        },
        {
          h: 'تقييم واعٍ بالسياق دون تهويل',
          p: 'يميز Bidi Scope بين المحارف الزائدة التي تنتقل عند النسخ من المستندات أو أدوات الذكاء الاصطناعي، وبين المحارف المشروعة مثل ZWNJ في العربية والفارسية وZWJ داخل الرموز التعبيرية المركبة، فيصنف الأخيرة كمعلوماتية وليست أخطاء.'
        }
      ],
      relatedGuides: ['invisible-unicode-characters', 'remove-zero-width-spaces-safely', 'bidirectional-text-and-rtl-issues']
    }
  },
  {
    id: 'cleaner',
    tool: 'cleaner',
    enPath: '/unicode-text-cleaner/',
    arPath: '/ar/unicode-text-cleaner/',
    en: {
      title: 'Unicode Text Cleaner & Zero-Width Space Remover Online',
      description: 'Safely remove zero-width spaces, stray BOMs, soft hyphens, and unwanted controls with before/after diff preview and optional NFC/NFD/NFKC normalization.',
      kicker: 'Safe Text Cleaner · Opt-in categories · Protects Arabic & Emoji',
      h1: 'Clean invisible Unicode characters without breaking valid text.',
      lead: 'Choose exactly which character groups to remove or replace, preview every change side by side, and optionally apply Unicode normalization — while protecting Arabic diacritics, shaping joiners, and Emoji ZWJ sequences.',
      exampleBtn: 'Load text cleaning example',
      sections: [
        {
          h: 'Why selective cleaning matters',
          p: 'Blindly stripping every invisible Unicode character destroys multi-person emojis, breaks Persian and Arabic word shaping, and corrupts punctuation order in RTL interfaces. Likewise, applying NFKC normalization by default can silently alter mathematical exponents, fractions, or legal symbols. Bidi Scope keeps normalization set to None by default and lets you review every diff before copying or downloading.'
        },
        {
          h: 'Safe on JSON localization files too',
          p: 'When cleaning JSON mode inputs, Bidi Scope edits only decoded string values, leaves JSON keys untouched, preserves exact formatting, whitespace, numeric lexemes, and unrelated escape sequences, and re-validates the JSON syntax before output.'
        }
      ],
      relatedGuides: ['remove-zero-width-spaces-safely', 'unicode-normalization-nfc-vs-nfkc', 'json-localization-hidden-characters']
    },
    ar: {
      title: 'أداة تنظيف النصوص وإزالة المسافات الصفرية بأمان — Bidi Scope',
      description: 'أزل المسافات الصفرية والمحارف المخفية الزائدة مع معاينة قبل وبعد وخيارات تطبيع Unicode، مع حماية تشكيل العربية والرموز التعبيرية ومحارف الوصل.',
      kicker: 'تنظيف آمن للنصوص · خيارات مستقلة · حماية العربية والرموز التعبيرية',
      h1: 'نظّف النصوص من المحارف المخفية دون إفساد العربية أو الرموز التعبيرية.',
      lead: 'حدّد بدقة فئات المحارف المراد إزالتها أو تحويلها، وعاين الفرق قبل وبعد، مع خيار تطبيع Unicode الاختياري ودون المساس بملفك الأصلي.',
      exampleBtn: 'تحميل مثال لتنظيف النص',
      sections: [
        {
          h: 'لماذا لا نحذف كل المحارف المخفية افتراضيًا؟',
          p: 'الحذف العشوائي لجميع المحارف غير المرئية يفكك الرموز التعبيرية المركبة ويفسد رسم بعض الكلمات العربية والفارسية وقد يربك ترقيم النصوص المختلطة. كما أن تفعيل NFKC تلقائيًا قد يغير المعنى المقصود؛ لذلك يبدأ التنظيف بإعدادات محافظة وآمنة مع حماية التشكيل والوصل افتراضيًا.'
        },
        {
          h: 'يحافظ على بنية ملفات JSON دون تعديل المفاتيح',
          p: 'عند تنظيف ملف JSON، تُعالج القيم النصية فقط مع الحفاظ التام على المفاتيح والأرقام والمسافات والهروب غير المستهدف، والتحقق الصارم من صحة JSON قبل الإخراج وبعده.'
        }
      ],
      relatedGuides: ['remove-zero-width-spaces-safely', 'invisible-unicode-characters', 'bidirectional-text-and-rtl-issues']
    }
  },
  {
    id: 'bidi',
    tool: 'bidi',
    enPath: '/bidi-inspector/',
    arPath: '/ar/bidi-inspector/',
    en: {
      title: 'Bidirectional Text & RTL Debugger — UAX #9 Bidi Inspector',
      description: 'Check Arabic, Hebrew, and mixed RTL/LTR text for unclosed isolates, unmatched PDF/PDI controls, directional overrides, and stored logical character order.',
      kicker: 'Bidirectional Text Inspector · UAX #9 policy linter',
      h1: 'Debug bidirectional RTL/LTR text and invisible direction controls.',
      lead: 'Find unclosed directional isolates (LRI/RLI/FSI), stray PDF or PDI terminators, forced LRO/RLO overrides, and inspect stored logical character order alongside active scope depth.',
      exampleBtn: 'Load RTL/LTR bidi example',
      sections: [
        {
          h: 'Policy rules for clean multilingual UI',
          p: 'Bidi Scope checks six explicit rules: directional-override (LRO/RLO), optional legacy-embedding (LRE/RLE), unmatched-pdf, unmatched-pdi, implicit-embedding-close, and unclosed-scope at paragraph boundaries or string end. Ordinary Arabic and Hebrew text, balanced isolates, and LRM/RLM/ALM marks pass cleanly.'
        },
        {
          h: 'Honest scope: policy linter, not a layout engine',
          p: 'The Stored Order Inspector reveals exact memory order and directional scope nesting depth so you can verify why punctuation or brackets jump unexpectedly. Bidi Scope does not claim to implement the full UAX #9 visual glyph reordering engine.'
        }
      ],
      relatedGuides: ['bidirectional-text-and-rtl-issues', 'json-localization-hidden-characters', 'trojan-source-unicode-security']
    },
    ar: {
      title: 'فاحص اتجاه النص العربي والإنجليزي وحل مشاكل RTL — Bidi Scope',
      description: 'افحص النصوص العربية والمختلطة (RTL/LTR) لاكتشاف نطاقات العزل غير المغلقة وأوامر فرض الاتجاه وفحص الترتيب المخزن للمحارف محليًا.',
      kicker: 'فاحص اتجاه النص · قواعد UAX #9 للنصوص العربية والمختلطة',
      h1: 'افحص اتجاه النصوص العربية والإنجليزية وحل مشكلات RTL بدقة.',
      lead: 'اكشف نطاقات العزل غير المغلقة (LRI/RLI/FSI) ومحارف PDF وPDI غير المتوازنة وأوامر عكس الاتجاه (LRO/RLO)، واستعرض الترتيب المنطقي المخزن للمحارف.',
      exampleBtn: 'تحميل مثال لنص عربي وإنجليزي مختلط',
      sections: [
        {
          h: 'مصمم للنصوص العربية والواجهات ثنائية الاتجاه',
          p: 'لا تُعد العربية أو العبرية العادية أو علامات LRM/RLM/ALM أو نطاقات العزل المتوازنة أخطاء. ينبه الفاحص فقط إلى المحارف غير المتوازنة أو أوامر فرض الاتجاه التي تسبب انقلاب الترقيم أو تشوه النص عند الدمج.'
        },
        {
          h: 'توضيح الترتيب المخزن بشفافية',
          p: 'يعرض فاحص الترتيب المخزن تسلسل نقاط الترميز في الذاكرة وعمق نطاق الاتجاه النشط لكل محرف لتسهيل فهم المشكلة، مع التنبيه الواضح بأن الأداة فاحص سياسات وليست محرك عرض كامل لمعيار UAX #9.'
        }
      ],
      relatedGuides: ['bidirectional-text-and-rtl-issues', 'invisible-unicode-characters', 'trojan-source-unicode-security']
    }
  },
  {
    id: 'trojan',
    tool: 'trojan',
    enPath: '/trojan-source-detector/',
    arPath: '/ar/trojan-source-detector/',
    en: {
      title: 'Trojan Source Detector — Unicode Source Code Security Review',
      description: 'Review source code and text files for Trojan Source bidi overrides, unbalanced scopes, mixed-script identifiers, and UTS #39 confusables locally in your browser.',
      kicker: 'Trojan Source & Unicode Security Review · Official UTS #39 v18.0.0',
      h1: 'Review source code for Trojan Source and hidden Unicode risks.',
      lead: 'Scan JavaScript, TypeScript, Python, HTML, CSS, YAML, JSON, and plain text for directional overrides (RLO/LRO), unbalanced bidi scopes, mixed-script identifiers, homoglyph collisions, and non-flag Unicode tags.',
      exampleBtn: 'Load synthetic Trojan Source example',
      sections: [
        {
          h: 'What Trojan Source patterns are checked',
          p: 'In Trojan Source attacks (CVE-2021-42574 / CVE-2021-42694), invisible bidirectional overrides or homoglyphs cause human code reviewers to see different logic than compilers execute. Bidi Scope flags LRO/RLO overrides, unclosed bidi scopes, invisible characters inside identifiers, mixed Latin+Cyrillic/Greek identifiers, and identical UTS #39 identifier skeleton collisions.'
        },
        {
          h: 'Important security review disclaimer',
          p: 'All uploaded source files are treated strictly as untrusted plain text and are never executed or rendered as active HTML. Findings are review signals — not proof of malicious intent. Likewise, a clean result does not replace compiler checks, static AST analysis, or a full security audit.'
        }
      ],
      relatedGuides: ['trojan-source-unicode-security', 'unicode-confusables-mixed-script', 'invisible-unicode-characters']
    },
    ar: {
      title: 'فاحص Trojan Source ومراجعة أمان محارف Unicode في الشيفرة — Bidi Scope',
      description: 'راجع ملفات الشيفرة والنصوص لاكتشاف مؤشرات Trojan Source وأوامر عكس الاتجاه وخلط أنظمة الكتابة والمحارف المتشابهة وفق UTS #39 محليًا.',
      kicker: 'مراجعة Trojan Source وأمان النصوص · قاعدة UTS #39 v18.0.0 الرسمية',
      h1: 'راجع الشيفرة البرمجية لاكتشاف مؤشرات Trojan Source وتضليل Unicode.',
      lead: 'افحص ملفات JavaScript وTypeScript وPython وHTML وYAML وJSON لرصد أوامر فرض الاتجاه (RLO/LRO) والنطاقات غير المتوازنة وخلط الحروف والمحارف المتشابهة بصريًا دون رفع الشيفرة لأي خادم.',
      exampleBtn: 'تحميل مثال اصطناعي آمن لـ Trojan Source',
      sections: [
        {
          h: 'إشارات التضليل البرمجي التي يفحصها النظام',
          p: 'يرصد الفاحص أوامر عكس الاتجاه داخل الشيفرة، والنطاقات غير المغلقة، والمحارف غير المرئية داخل المعرّفات، وخلط اللاتينية مع السيريلية أو اليونانية داخل المعرّف نفسه، وتطابق الهيكل البصري (UTS #39 skeleton) بين معرّفين مختلفين.'
        },
        {
          h: 'حدود الفحص الأمني والشفافية',
          p: 'تُعامل جميع الملفات البرمجية كنصوص غير موثوقة ولا يُنفّذ أي كود أو HTML منها مطلقًا. النتائج إشارات للمراجعة ولا تثبت وجود نية خبيثة، كما أن غياب التنبيهات ليس بديلًا عن التحليل الدلالي أو التدقيق الأمني الشامل.'
        }
      ],
      relatedGuides: ['trojan-source-unicode-security', 'invisible-unicode-characters', 'bidirectional-text-and-rtl-issues']
    }
  },
  {
    id: 'compare',
    tool: 'compare',
    enPath: '/unicode-text-compare/',
    arPath: '/ar/unicode-text-compare/',
    en: {
      title: 'Unicode Text Compare — Spot Hidden & Normalization Differences',
      description: 'Compare two strings at the Unicode code-point level to find hidden invisible characters, NFC/NFD/NFKC normalization differences, and UTS #39 confusables.',
      kicker: 'Unicode Text Compare · Code points, graphemes, NFC/NFD/NFKC & UTS #39',
      h1: 'Compare two texts to uncover invisible Unicode differences.',
      lead: 'When two strings look identical on screen yet fail equality checks, compare them code point by code point to pinpoint hidden characters, normalization mismatches, or lookalike homoglyphs.',
      exampleBtn: 'Load hidden difference example',
      sections: [
        {
          h: 'UTF-16 units vs. Unicode code points vs. grapheme clusters',
          p: 'JavaScript string .length counts UTF-16 code units, where an emoji like 🙂 counts as 2 units while representing 1 code point and 1 visual grapheme cluster. A family ZWJ emoji can span 7 code points and 11 UTF-16 units yet render as 1 grapheme cluster. Bidi Scope reports all four measurements side by side.'
        },
        {
          h: 'Instant plain-language diagnosis',
          p: 'Automatically tells you whether two differing strings differ only in invisible characters, canonical normalization (NFC vs NFD), compatibility normalization (NFKC vs NFKD), or UTS #39 confusable lookalike skeletons.'
        }
      ],
      relatedGuides: ['visually-identical-strings', 'unicode-normalization-nfc-vs-nfkc', 'unicode-confusables-mixed-script']
    },
    ar: {
      title: 'مقارنة نصوص Unicode وكشف الفروق المخفية — Bidi Scope',
      description: 'قارن نصين على مستوى نقاط ترميز Unicode لاكتشاف المحارف المخفية واختلافات التطبيع (NFC/NFD/NFKC) والمحارف المتشابهة بصريًا محليًا.',
      kicker: 'مقارنة نصوص Unicode · نقاط الترميز والعناقيد المرئية والتطبيع',
      h1: 'قارن بين نصين واكشف الفروق المخفية غير الظاهرة بالعين.',
      lead: 'عندما يبدو نصان متطابقين على الشاشة لكنهما يفشلان في المطابقة البرمجية، قارنهما على مستوى نقاط الترميز لتعرف فورًا هل السبب محرف مخفي أم اختلاف تطبيع أم حرف متشابه بصريًا.',
      exampleBtn: 'تحميل مثال لفروق مخفية',
      sections: [
        {
          h: 'الفرق بين وحدات UTF-16 ونقاط الترميز والعناقيد المرئية',
          p: 'تعرض المقارنة حجم النص ببايت UTF-8، ووحدات UTF-16، ونقاط ترميز Unicode، وعدد العناقيد المرئية (Grapheme Clusters) لتوضيح سبب اختلاف طول النص بين اللغات والرموز التعبيرية.'
        },
        {
          h: 'تشخيص واضح لغير المتخصصين والمطورين',
          p: 'يوضح الملخص بلغة مباشرة ما إذا كان الفرق ناتجًا عن محارف مخفية فقط، أو تطبيع معياري (NFC/NFD)، أو تطبيع توافقي (NFKC)، أو تشابه بصري وفق معيار UTS #39.'
        }
      ],
      relatedGuides: ['invisible-unicode-characters', 'remove-zero-width-spaces-safely', 'trojan-source-unicode-security']
    }
  },
  {
    id: 'json',
    tool: 'json',
    enPath: '/json-localization-checker/',
    arPath: '/ar/json-localization-checker/',
    en: {
      title: 'JSON Localization & Hidden Character Checker — Bidi Scope',
      description: 'Validate UTF-8 JSON localization files for malformed syntax, duplicate keys, invisible Unicode controls, and bidirectional issues with exact RFC 6901 JSON Pointers.',
      kicker: 'JSON & Localization Inspector · RFC 8259 & RFC 6901',
      h1: 'Inspect JSON localization files for hidden Unicode and bidi bugs.',
      lead: 'Catch broken directional scopes, zero-width spaces, duplicate member names, and malformed JSON across up to 10 localization files — with exact RFC 6901 JSON Pointers and non-destructive value-only cleaning.',
      exampleBtn: 'Load JSON localization example',
      sections: [
        {
          h: 'Strict JSON parser built for localization QA',
          p: 'Standard JSON.parse silently overwrites duplicate keys. Bidi Scope uses a strict RFC 8259 streaming parser that rejects duplicate keys, non-standard numbers (NaN/Infinity), invalid UTF-8, and trailing data while scanning every string value (and optionally JSON keys) independently.'
        },
        {
          h: 'Non-destructive value cleaning',
          p: 'Optional cleaning operates strictly on string values, never mutates JSON keys, preserves original indentation, numeric lexemes, and unrelated escape spellings, and re-validates the output JSON before you download a copy.'
        }
      ],
      relatedGuides: ['json-localization-hidden-characters', 'bidirectional-text-and-rtl-issues', 'remove-zero-width-spaces-safely']
    },
    ar: {
      title: 'فاحص ملفات JSON والترجمة المحلية للمحارف المخفية — Bidi Scope',
      description: 'افحص ملفات ترجمة JSON لاكتشاف المفاتيح المكررة وJSON التالف والمحارف المخفية ومشكلات اتجاه النص مع مسار JSON Pointer الدقيق محليًا.',
      kicker: 'فاحص ملفات JSON والترجمة · معيارا RFC 8259 وRFC 6901',
      h1: 'افحص ملفات ترجمة JSON لاكتشاف المحارف المخفية وأخطاء الاتجاه.',
      lead: 'تحقق من سلامة ملفات الترجمة واكشف النطاقات غير المغلقة والمسافات الصفرية والمفاتيح المكررة وJSON التالف مع تحديد مسار JSON Pointer الدقيق وتنظيف القيم بأمان دون تعديل المفاتيح.',
      exampleBtn: 'تحميل مثال لملف ترجمة JSON',
      sections: [
        {
          h: 'محلل JSON صارم لفرق التوطين والبرمجة',
          p: 'على عكس المحللات التي تتجاهل المفاتيح المكررة بصمت، يرفض Bidi Scope المفاتيح المكررة وملفات JSON التالفة وUTF-8 غير الصالح، ويفحص كل قيمة نصية بشكل مستقل (مع خيار فحص المفاتيح أيضًا).'
        },
        {
          h: 'تنظيف غير مدمّر يحفظ بنية الملف',
          p: 'يعمل التنظيف على القيم النصية فقط ولا يعدّل مفاتيح JSON مطلقًا، مع الحفاظ على المسافات البادئة والأرقام والهروب غير المستهدف، وإعادة التحقق من صحة JSON قبل التنزيل.'
        }
      ],
      relatedGuides: ['bidirectional-text-and-rtl-issues', 'remove-zero-width-spaces-safely', 'invisible-unicode-characters']
    }
  },
  {
    id: 'confusables',
    tool: 'confusables',
    enPath: '/unicode-confusables/',
    arPath: '/ar/unicode-confusables/',
    en: {
      title: 'Unicode Confusables & Homoglyph Detector (UTS #39)',
      description: 'Detect visually confusable Unicode characters, homoglyph spoofing, and mixed-script identifiers using official Unicode UTS #39 v18.0.0 data locally.',
      kicker: 'Unicode Confusables Inspector · Official UTS #39 v18.0.0',
      h1: 'Detect Unicode confusables, homoglyphs, and mixed-script text.',
      lead: 'Identify lookalike Cyrillic, Greek, and mathematical characters inside identifiers, domains, or strings using the official Unicode Technical Standard #39 skeleton algorithm — processed 100% locally.',
      exampleBtn: 'Load confusables example',
      sections: [
        {
          h: 'Powered by official Unicode UTS #39 v18.0.0 data',
          p: 'Bidi Scope compiles all 6,712 mappings directly from the official Unicode Consortium confusables.txt (UTS #39 Version 18.0.0, Unicode License v3) and implements the official skeleton(X) algorithm (NFD -> confusable mapping -> NFD). The dataset is lazy-loaded locally on demand with zero external CDN requests.'
        },
        {
          h: 'Distinguishing multilingual prose from mixed-script spoofing',
          p: 'Writing an Arabic sentence that mentions an English library name separated by spaces is normal multilingual text and is not flagged as spoofing. Alerts focus on mixed scripts inside a single identifier token and distinct identifiers sharing an identical UTS #39 visual skeleton.'
        }
      ],
      relatedGuides: ['unicode-confusables-mixed-script', 'trojan-source-unicode-security', 'visually-identical-strings']
    },
    ar: {
      title: 'فاحص المحارف المتشابهة بصريًا وخلط أنظمة الكتابة (UTS #39) — Bidi Scope',
      description: 'اكشف المحارف المتشابهة بصريًا (Homoglyphs) وخلط الحروف اللاتينية مع السيريلية أو اليونانية اعتمادًا على بيانات Unicode UTS #39 v18.0.0 الرسمية محليًا.',
      kicker: 'فاحص المحارف المتشابهة · بيانات UTS #39 v18.0.0 الرسمية',
      h1: 'اكشف المحارف المتشابهة بصريًا وخلط أنظمة الكتابة في النصوص والمعرّفات.',
      lead: 'رصد الحروف المتطابقة شكلًا من أنظمة كتابة مختلفة (مثل السيريلية واليونانية مع اللاتينية) وتطابق الهيكل البصري للمعرّفات اعتمادًا على خوارزمية UTS #39 الرسمية بالكامل داخل متصفحك.',
      exampleBtn: 'تحميل مثال لمحارف متشابهة بصريًا',
      sections: [
        {
          h: 'اعتماد كامل على بيانات UTS #39 v18.0.0 الرسمية',
          p: 'يستخدم الفاحص جميع التطابقات الرسمية البالغ عددها 6,712 في ملف confusables.txt الصادر عن Unicode Consortium (الإصدار 18.0.0 بترخيص Unicode License v3) ويُحمّل محليًا عند الحاجة فقط دون أي اتصال خارجي.'
        },
        {
          h: 'التمييز بين النص متعدد اللغات وانتحال المعرّفات',
          p: 'كتابة جملة عربية تتضمن كلمة إنجليزية مفصولة بمسافة أمر طبيعي لا يُعد انتحالًا. يركز الفحص على خلط أنظمة الكتابة داخل المعرّف الواحد وتصادم معرّفين مختلفين لهما الهيكل البصري نفسه.'
        }
      ],
      relatedGuides: ['trojan-source-unicode-security', 'invisible-unicode-characters', 'bidirectional-text-and-rtl-issues']
    }
  }
];

export const EN_GUIDES = [
  {
    slug: 'invisible-unicode-characters',
    hasAr: true,
    title: 'What Are Invisible Unicode Characters? Complete Practical Guide',
    description: 'Learn what invisible Unicode characters are, why zero-width spaces, joiners, BOMs, and bidi controls exist, and when to keep or remove them.',
    h1: 'What Are Invisible Unicode Characters?',
    summary: 'An evidence-based guide to zero-width spaces, joiners, directional controls, soft hyphens, and variation selectors — and why not every invisible character is an error.',
    toolLink: '/invisible-character-detector/',
    toolLabel: 'Open Invisible Character Detector',
    body: [
      { h: 'Why invisible characters exist in Unicode', p: 'Unicode encodes more than visible letters and digits. To represent human languages accurately across scripts, bidirectional writing systems, typography, and modern emoji, the Unicode Standard defines format control characters (General Category Cf), special space separators (Zs), and variation selectors (Mn). Many of these code points have zero visual width on their own, yet control how neighboring characters join, break, or align.' },
      { h: 'The most common invisible characters you will encounter', list: [
        'Zero Width Space (ZWSP, U+200B): Marks an invisible word-break opportunity. Often leaks into text copied from rich editors, PDFs, or web pages, breaking URLs, identifiers, and string searches.',
        'Zero Width Non-Joiner (ZWNJ, U+200C): Essential in Persian, Arabic, and Indic scripts to prevent cursive joining between adjacent letters (for example, Persian «می‌خواهم»).',
        'Zero Width Joiner (ZWJ, U+200D): Combines multiple emoji code points into single composite emojis (such as family or profession emojis) and controls cursive joining in Arabic and Indic scripts.',
        'Byte Order Mark (BOM, U+FEFF): Valid as an optional UTF-8 signature at byte 0 of a file, though some strict parsers reject it; mid-string occurrences are almost always stray artifacts.',
        'Soft Hyphen (SHY, U+00AD): Indicates a hyphenation hint when wrapping lines; invisible until a line break occurs, frequently copied from PDFs.',
        'Non-Breaking Space (NBSP, U+00A0) and Narrow NBSP (U+202F): Look like regular spaces but prevent line wrapping. Common in typography and ICU date/time output, yet notorious for breaking CSV parsing or code indentation.',
        'Bidirectional Controls (U+061C, U+200E–U+200F, U+202A–U+202E, U+2066–U+2069): Manage mixed right-to-left (Arabic, Hebrew) and left-to-right (Latin) text per UAX #9.',
        'Variation Selectors (U+FE00–U+FE0F): Tell renderers whether to show text style (VS15) or colorful emoji style (VS16).'
      ] },
      { h: 'Are invisible characters always dangerous?', p: 'No. Treating every invisible character as malicious or "AI-generated" causes real damage: stripping ZWJ breaks emojis, stripping ZWNJ corrupts Persian and Arabic spelling, and stripping LRM/RLM/ALM ruins punctuation placement in RTL interfaces. Always inspect the specific code point and its surrounding context before deleting anything.' },
      { h: 'How to inspect them safely', p: 'Paste suspicious text or drop UTF-8 / JSON files into the Bidi Scope Invisible Character Detector. Every scan runs strictly in your browser memory without uploading confidential text to a server, showing official Unicode names, categories, positions, and context-aware recommendations.' }
    ]
  },
  {
    slug: 'remove-zero-width-spaces-safely',
    hasAr: true,
    title: 'How to Detect and Remove Zero-Width Spaces Safely',
    description: 'Step-by-step guide to finding and removing U+200B zero-width spaces, soft hyphens, and stray BOMs without breaking Arabic shaping or emojis.',
    h1: 'How to Detect and Remove Zero-Width Spaces Safely',
    summary: 'How to remove U+200B and stray formatting characters from copied text, code, or JSON without damaging valid joiners, Arabic diacritics, or emoji sequences.',
    toolLink: '/unicode-text-cleaner/',
    toolLabel: 'Open Unicode Text Cleaner',
    body: [
      { h: 'Why U+200B breaks real workflows', p: 'A single Zero Width Space (U+200B) pasted into an API key, email address, SQL query, CSS selector, or JSON localization value is invisible to human eyes yet changes the underlying UTF-8 bytes (E2 80 8B). Equality comparisons fail, URLs 404, and compilers throw cryptic syntax errors.' },
      { h: 'The danger of naive "remove all invisible characters" regexes', p: 'Many online snippets recommend stripping the entire range [\\u200B-\\u200D\\uFEFF] with a single regular expression. That shortcut silently deletes U+200C (ZWNJ) and U+200D (ZWJ) too — turning composite emojis like 👨‍👩‍👧‍👦 into four separate faces and breaking legitimate Persian and Arabic words.' },
      { h: 'A safer cleanup checklist', list: [
        'Inspect first before cleaning so you know which code points are actually present.',
        'Target U+200B (ZWSP), U+2060 (WJ), U+00AD (Soft Hyphen), and mid-string U+FEFF independently from U+200C (ZWNJ) and U+200D (ZWJ).',
        'Keep Arabic diacritics (Tashkeel, U+064B–U+065F), directional marks (LRM/RLM/ALM), and Emoji ZWJ sequences protected by default.',
        'Always review a side-by-side before/after diff and download a new copy instead of overwriting original files blindly.'
      ] },
      { h: 'Cleaning text copied from documents or AI tools', p: 'Rich-text editors, PDFs, and AI chat interfaces occasionally leave behind U+200B, U+00A0 (NBSP), or U+202F (Narrow NBSP). Cleaning those characters improves copy-paste reliability in code and CMS fields — while keeping in mind that removing or finding such characters never proves or disproves how a text was written.' }
    ]
  },
  {
    slug: 'bidirectional-text-and-rtl-issues',
    hasAr: true,
    title: 'Understanding Bidirectional Text and RTL Issues (UAX #9)',
    description: 'Practical guide to mixed Arabic, Hebrew, and English bidirectional text, isolates vs. legacy embeddings, and fixing scrambled punctuation.',
    h1: 'Understanding Bidirectional Text and RTL Issues',
    summary: 'Why mixed Arabic/Hebrew and English text jumps or flips punctuation, how UAX #9 isolates work, and how to prevent directional leaks in localization files.',
    toolLink: '/bidi-inspector/',
    toolLabel: 'Open Bidirectional Text Inspector',
    body: [
      { h: 'Stored logical order vs. visual display order', p: 'Unicode stores characters in logical reading order, regardless of script direction. When software displays mixed right-to-left (Arabic, Hebrew) and left-to-right (Latin, digits) text, the Unicode Bidirectional Algorithm (UAX #9) resolves neutral characters like parentheses, colons, and periods based on surrounding strong characters and paragraph base direction.' },
      { h: 'Why isolates (LRI/RLI/FSI + PDI) replaced legacy embeddings (LRE/RLE + PDF)', p: 'Older Unicode versions relied on LRE (U+202A), RLE (U+202B), and PDF (U+202C). Embeddings could still leak directional side effects onto neighboring neutral punctuation. Unicode 6.3 introduced Directional Isolates — LRI (U+2066), RLI (U+2067), FSI (U+2068), closed by PDI (U+2069) — which isolate an inline phrase from its neighbors cleanly.' },
      { h: 'Common bidi bugs in production apps', list: [
        'Unclosed isolates: Opening an RLI or FSI around a placeholder without appending PDI (U+2069) leaks direction across the rest of the paragraph.',
        'Stray PDF/PDI controls: Translators or copy-paste workflows delete the opening control while leaving a stray terminator behind.',
        'Forced overrides (LRO U+202D / RLO U+202E): Reversing characters visually instead of fixing logical order creates maintenance traps and security warnings.',
        'Missing LRM/RLM/ALM marks around trailing punctuation or version numbers in mixed Arabic-English UI strings.'
      ] },
      { h: 'Recommended workflow', p: 'Use HTML dir="auto" or <bdi> when rendering in the browser, and use balanced FSI/LRI/RLI + PDI isolates only in plain-text contexts where markup is unavailable. Validate localization strings with Bidi Scope before shipping.' }
    ]
  },
  {
    slug: 'trojan-source-unicode-security',
    hasAr: true,
    title: 'What Is Trojan Source and Why Should Developers Care?',
    description: 'Understand Trojan Source (CVE-2021-42574), how bidirectional overrides and homoglyphs mislead code reviewers, and how to screen files locally.',
    h1: 'What Is Trojan Source and Why Should Developers Care?',
    summary: 'How invisible bidirectional controls and Unicode confusables can make source code look different to human reviewers than to compilers, and how to add sensible review checks.',
    toolLink: '/trojan-source-detector/',
    toolLabel: 'Open Trojan Source Detector',
    body: [
      { h: 'How Trojan Source works', p: 'Published by Nicholas Boucher and Ross Anderson (CVE-2021-42574), Trojan Source exploits Unicode bidirectional control characters (especially RLO U+202E, LRO U+202D, and isolates) inside comments or string literals. Because compilers parse characters in stored logical order while editors reorder text visually according to UAX #9, code that appears commented out on screen may actually execute — or vice versa.' },
      { h: 'Related Unicode source risks: homoglyphs and invisible identifiers', p: 'Closely related CVE-2021-42694 involves homoglyphs (confusable characters from Cyrillic or Greek that look identical to Latin letters, such as Cyrillic small letter а U+0430 vs Latin a U+0061) and zero-width characters inside identifiers. Two functions can look identical in code review while resolving to completely different symbols.' },
      { h: 'Layered defense for engineering teams', list: [
        'Run automated policy checks in CI (such as Bidi Scope CLI or browser pre-commit review) to flag directional overrides and unbalanced scopes.',
        'Screen pull requests for mixed-script identifiers and UTS #39 confusable collisions.',
        'Configure editors and code review tools to highlight invisible Unicode characters visibly.',
        'Treat every automated finding as a human review signal — not proof of malicious intent, and never as a substitute for full semantic code review.'
      ] }
    ]
  },
  {
    slug: 'unicode-normalization-nfc-vs-nfkc',
    hasAr: false,
    title: 'Unicode Normalization Explained: NFC vs NFD vs NFKC vs NFKD',
    description: 'Understand Unicode UAX #15 normalization forms (NFC, NFD, NFKC, NFKD), canonical vs. compatibility equivalence, and when NFKC can change meaning.',
    h1: 'Unicode Normalization Explained: NFC vs NFKC',
    summary: 'Why the same accented letter can have two different byte sequences, what NFC, NFD, NFKC, and NFKD actually transform, and why NFKC must never be applied blindly.',
    toolLink: '/unicode-text-cleaner/',
    toolLabel: 'Try Unicode Normalization in Cleaner',
    body: [
      { h: 'Canonical equivalence: NFC vs. NFD', p: 'In Unicode (UAX #15), the character "é" can be stored either as one precomposed code point (U+00E9) or as Latin "e" (U+0065) followed by Combining Acute Accent (U+0301). Both represent the exact same character (canonical equivalence). NFC composes sequences into the shortest canonical form (standard on the web and W3C); NFD decomposes them into base characters plus combining marks (common on macOS HFS+/APFS filenames).' },
      { h: 'Compatibility equivalence: NFKC vs. NFKD', p: 'Compatibility normalization goes much further than canonical equivalence: it collapses visual or formatting distinctions. For example, NFKC converts superscript "2³" into "23", ligature "ﬁ" into "fi", fullwidth "ＡＢＣ" into "ABC", and Arabic presentation forms into base letters. While useful for search indexing or identifier canonicalization, applying NFKC by default to user content or technical documents can silently change mathematical or semantic meaning.' },
      { h: 'Practical guidance', list: [
        'Default to preserving original encoding ("None") unless you have a specific normalization requirement.',
        'Prefer NFC when standardizing web text, JSON strings, or cross-platform filenames.',
        'Use NFKC only deliberately (for example, in search indexes or identifier comparisons) and always review a diff first.'
      ] }
    ]
  },
  {
    slug: 'json-localization-hidden-characters',
    hasAr: false,
    title: 'How to Check JSON Localization Files for Hidden Characters',
    description: 'Prevent broken translations, duplicate keys, and invisible bidi leaks in i18n JSON files using strict RFC 8259 parsing and RFC 6901 JSON Pointers.',
    h1: 'How to Check JSON Localization Files for Hidden Characters',
    summary: 'A practical QA workflow for multilingual i18n JSON files: detecting duplicate keys, stray zero-width spaces, and unclosed RTL isolates without touching JSON keys.',
    toolLink: '/json-localization-checker/',
    toolLabel: 'Open JSON Localization Checker',
    body: [
      { h: 'Why JSON localization files accumulate invisible bugs', p: 'Translation files pass through spreadsheets, CAT tools, web dashboards, and multiple editors. Along the way, strings pick up stray U+200B zero-width spaces, non-breaking spaces inside placeholders (breaking interpolation like {{ count }}), unclosed RLI/LRI controls, or accidentally duplicated JSON keys.' },
      { h: 'Why standard JSON.parse misses duplicate keys', p: 'RFC 8259 notes that names within a JSON object should be unique, yet JavaScript’s built-in JSON.parse silently keeps only the last key when duplicates exist. A dedicated localization checker rejects duplicate member names explicitly so shadowed translations never slip into production.' },
      { h: 'Checking keys vs. values safely', list: [
        'Scan string values independently so an unclosed directional isolate in one message is caught even if another message later happens to contain a stray PDI.',
        'Enable optional JSON key inspection to catch hidden characters inside keys that cause runtime lookup misses.',
        'Never auto-edit JSON keys during cleanup; fix key names intentionally alongside application code references.',
        'Keep exported JSON reports private if your localization keys contain unreleased product or feature names.'
      ] }
    ]
  },
  {
    slug: 'unicode-confusables-mixed-script',
    hasAr: false,
    title: 'Unicode Confusables and Mixed-Script Text (UTS #39)',
    description: 'How Unicode UTS #39 confusables and skeleton mappings detect visually similar homoglyphs across Latin, Cyrillic, and Greek scripts.',
    h1: 'Unicode Confusables and Mixed-Script Text',
    summary: 'How visual lookalikes across scripts work, how the official Unicode UTS #39 skeleton algorithm detects them, and how to avoid false positives in multilingual text.',
    toolLink: '/unicode-confusables/',
    toolLabel: 'Open Unicode Confusables Detector',
    body: [
      { h: 'What are Unicode confusables?', p: 'Different writing systems independently evolved letters that look identical in many fonts: Latin "a" (U+0061), Cyrillic "а" (U+0430), Latin "o" (U+006F), Cyrillic "о" (U+043E), and Greek "ο" (U+03BF). Unicode Technical Standard #39 (Unicode Security Mechanisms) publishes the official confusables.txt table mapping visually confusable code points to shared prototype sequences.' },
      { h: 'How the official UTS #39 skeleton(X) algorithm works', p: 'To test whether two strings are visually confusable under UTS #39 Section 4, an engine computes skeleton(X) in three deterministic steps: (1) normalize X to NFD, (2) replace each code point using the official confusables.txt mapping, and (3) normalize the result to NFD again. If skeleton(A) === skeleton(B) while A !== B, the two strings are confusable.' },
      { h: 'Avoiding false alarms on legitimate multilingual content', p: 'An Arabic or Cyrillic document mentioning an English brand name as a separate word is completely normal. Security reviews should focus on mixed scripts inside a single identifier or domain label, or two distinct identifiers in the same codebase whose UTS #39 skeletons collide.' }
    ]
  },
  {
    slug: 'visually-identical-strings',
    hasAr: false,
    title: 'Why Two Visually Identical Strings Can Be Different in Unicode',
    description: 'Explore the 4 reasons two strings that look identical on screen fail equality checks: invisible characters, normalization, confusables, and space variants.',
    h1: 'Why Two Visually Identical Strings Can Be Different',
    summary: 'A concise reference to the four Unicode mechanisms that make two strings look identical to humans while evaluating as unequal in code, databases, and tests.',
    toolLink: '/unicode-text-compare/',
    toolLabel: 'Open Unicode Text Compare',
    body: [
      { h: '1. Hidden zero-width and formatting characters', p: 'An extra Zero Width Space (U+200B), Word Joiner (U+2060), Soft Hyphen (U+00AD), or mid-string BOM (U+FEFF) renders with zero pixels of width while adding 2 to 3 bytes in UTF-8.' },
      { h: '2. Canonical normalization differences (NFC vs. NFD)', p: 'Precomposed "café" (4 code points, U+00E9) and decomposed "cafe\u0301" (5 code points, U+0065 + U+0301) render identically in modern fonts yet fail strict === comparison until normalized.' },
      { h: '3. Lookalike Unicode confusables (homoglyphs)', p: 'Replacing Latin "a" (U+0061) with Cyrillic "а" (U+0430) produces visually indistinguishable text in most sans-serif and monospace fonts while representing completely different code points.' },
      { h: '4. Space variants and line separators', p: 'Non-Breaking Space (U+00A0), Narrow NBSP (U+202F), and En/Em spaces look like ordinary ASCII spaces (U+0020) yet fail exact string matching, regex \\x20 checks, and CSV delimiters.' },
      { h: 'Debug in seconds', p: 'Paste both strings into Bidi Scope Unicode Text Compare to see exact code-point counts, UTF-16 units, grapheme clusters, normalization equivalence, invisible character deltas, and UTS #39 skeleton comparison locally.' }
    ]
  }
];

export const AR_GUIDES = [
  {
    slug: 'invisible-unicode-characters',
    enSlug: 'invisible-unicode-characters',
    title: 'ما هي محارف Unicode المخفية وغير المرئية؟ دليل عملي شامل',
    description: 'تعرّف على المحارف المخفية في Unicode مثل المسافة الصفرية وBOM ومحارف الوصل وعلامات الاتجاه، ومتى تكون ضرورية ومتى تستدعي الإزالة.',
    h1: 'ما هي محارف Unicode المخفية وغير المرئية؟',
    summary: 'دليل عملي يوضح لماذا توجد المحارف غير المرئية في معيار Unicode، وكيف تفرّق بين المحارف اللغوية الضرورية والمحارف الزائدة التي تعطّل النصوص والشيفرة.',
    toolLink: '/ar/invisible-character-detector/',
    toolLabel: 'افتح كاشف المحارف المخفية',
    body: [
      { h: 'لماذا توجد محارف غير مرئية في معيار Unicode؟', p: 'لا يقتصر معيار Unicode على الحروف والأرقام الظاهرة، بل يضم محارف تنسيق وتحكم (الفئة العامة Cf) ومسافات خاصة (Zs) ومحددات متغيرات (Mn) لضبط اتصال الحروف العربية والفارسية، وعرض النصوص ثنائية الاتجاه، وتكوين الرموز التعبيرية المركبة. هذه المحارف لا تظهر لها مساحة مرئية مستقلة، لكنها تؤثر مباشرة في كيفية عرض النص أو معالجته.' },
      { h: 'أشهر المحارف المخفية التي تصادفها يوميًا', list: [
        'المسافة الصفرية (ZWSP · U+200B): تشير إلى موضع مسموح فيه بكسر السطر دون مسافة ظاهرة. كثيرًا ما تتسرب عند النسخ من المستندات أو الصفحات أو أدوات الذكاء الاصطناعي وتفسد المطابقة والروابط.',
        'مانع الوصل الصفري (ZWNJ · U+200C): أساسي في الفارسية وبعض السياقات العربية لمنع اتصال حرفين متجاورين دون إدخال مسافة.',
        'واصل الحروف الصفري (ZWJ · U+200D): يُستخدم لربط الرموز التعبيرية المركبة (مثل رموز العائلة والمهن) ولضبط بعض أشكال الوصل في العربية واللغات الهندية.',
        'علامة ترتيب البايتات (BOM · U+FEFF): قد توجد في بداية ملف UTF-8، لكن ظهورها في منتصف النص يكون عادةً أثرًا زائدًا يربك المعالجة.',
        'الواصلة اللينة (SHY · U+00AD) والمسافة غير القابلة للكسر (NBSP · U+00A0): شائعتان في ملفات PDF والمحررات المنسقة وقد تسببان مشكلات في الشيفرة وملفات CSV.',
        'محارف التحكم في الاتجاه (ALM وLRM وRLM وLRI/RLI/FSI/PDI وLRO/RLO): تضبط اتجاه النصوص المختلطة بين العربية والإنجليزية وفق UAX #9.'
      ] },
      { h: 'ليست كل المحارف المخفية خطيرة', p: 'حذف جميع المحارف غير المرئية دون تمييز خطأ شائع؛ لأنه يكسر الرموز التعبيرية المركبة، ويشوّه كلمات فارسية وعربية صحيحة، ويعكس علامات الترقيم في الواجهات العربية. الفحص الواعي بالسياق هو الخطوة الأولى الآمنة.' }
    ]
  },
  {
    slug: 'bidirectional-text-and-rtl-issues',
    enSlug: 'bidirectional-text-and-rtl-issues',
    title: 'فهم اتجاه النصوص المختلطة وحل مشكلات RTL والعربية (UAX #9)',
    description: 'دليل عملي لحل مشكلات اتجاه النص العربي والإنجليزي المختلط، والفرق بين محارف العزل الحديثة والتضمين القديم، وتجنب تسرب الاتجاه.',
    h1: 'فهم اتجاه النصوص المختلطة وحل مشكلات RTL والعربية',
    summary: 'لماذا تنقلب الأقواس وعلامات الترقيم عند خلط العربية والإنجليزية؟ وكيف تستخدم محارف العزل الحديثة (LRI/RLI/FSI + PDI) بأمان في التطبيقات وملفات الترجمة.',
    toolLink: '/ar/bidi-inspector/',
    toolLabel: 'افتح فاحص اتجاه النص العربي',
    body: [
      { h: 'الترتيب المخزن مقابل طريقة العرض المرئية', p: 'يُخزَّن النص في الذاكرة بترتيب القراءة المنطقي دائمًا، ثم يتولى محرك العرض تطبيق خوارزمية الاتجاه الثنائي (Unicode UAX #9) لتحديد موضع الحروف العربية (من اليمين إلى اليسار) والإنجليزية والأرقام (من اليسار إلى اليمين) وعلامات الترقيم المحايدة.' },
      { h: 'لماذا يُفضَّل العزل الحديث (Isolates) على التضمين القديم (Embeddings)؟', p: 'كانت محارف التضمين القديمة (LRE/RLE/PDF) تؤثر أحيانًا في علامات الترقيم المجاورة خارج النطاق. لذلك أضاف معيار Unicode محارف العزل الحديثة LRI (U+2066) وRLI (U+2067) وFSI (U+2068) مع محرف الإغلاق PDI (U+2069) لعزل العبارات المدمجة بنظافة.' },
      { h: 'أكثر الأخطاء شيوعًا في واجهات التطبيقات العربية', list: [
        'فتح نطاق عزل (RLI أو FSI) دون إغلاقه بمحرف PDI، مما يسرّب الاتجاه إلى بقية الجملة.',
        'استخدام أوامر فرض الاتجاه القسري (RLO/LRO) بدل إصلاح بنية النص أو استخدام وسوم HTML مثل dir="auto" و<bdi>.',
        'ترك محارف إغلاق يتيمة (PDF أو PDI) بعد تعديل نصوص الترجمة.'
      ] }
    ]
  },
  {
    slug: 'remove-zero-width-spaces-safely',
    enSlug: 'remove-zero-width-spaces-safely',
    title: 'كيفية كشف وإزالة المسافات الصفرية بأمان دون إفساد العربية',
    description: 'خطوات عملية لإزالة المسافة الصفرية (U+200B) والمحارف الزائدة من النصوص المنسوخة وملفات JSON مع حماية التشكيل العربي ومحارف الوصل والرموز التعبيرية.',
    h1: 'كيفية كشف وإزالة المسافات الصفرية بأمان دون إفساد العربية',
    summary: 'تعرّف على الطريقة الصحيحة لتنظيف النصوص المنسوخة من المستندات أو أدوات الذكاء الاصطناعي دون حذف تشكيل العربية أو إتلاف الرموز التعبيرية.',
    toolLink: '/ar/unicode-text-cleaner/',
    toolLabel: 'افتح أداة التنظيف الآمن',
    body: [
      { h: 'لماذا تفشل حلول التنظيف العشوائية مع العربية؟', p: 'كثير من أدوات تنظيف النصوص البسيطة تحذف نطاقًا واسعًا من محارف Unicode دفعة واحدة، مما يزيل محارف ZWNJ وZWJ وعلامات الاتجاه (LRM/RLM/ALM)، وقد تطبّق تطبيع NFKC تلقائيًا فيتغير شكل بعض الرموز أو الأرقام.' },
      { h: 'الطريقة الآمنة في Bidi Scope 3.0', list: [
        'افحص النص أولًا لتحديد المحارف الموجودة بالفعل ومواضعها.',
        'أزل فقط المحارف غير المرغوبة مثل المسافة الصفرية (U+200B) والواصلة اللينة (U+00AD) وعلامة BOM الوسطية.',
        'أبقِ خيار «حماية التشكيل العربي ومحارف الوصل والرموز التعبيرية» مفعّلًا، وأبقِ التطبيع على «دون تغيير» افتراضيًا.',
        'عاين الفرق قبل وبعد ثم انسخ أو نزّل نسخة جديدة مع إبقاء ملفك الأصلي دون تعديل.'
      ] }
    ]
  },
  {
    slug: 'trojan-source-unicode-security',
    enSlug: 'trojan-source-unicode-security',
    title: 'ما هو Trojan Source وكيف يراجع المطورون محارف Unicode؟',
    description: 'شرح عملي لتقنية Trojan Source وتأثير أوامر عكس الاتجاه والمحارف المتشابهة (UTS #39) في مراجعة الشيفرة البرمجية، وكيفية الفحص محليًا.',
    h1: 'ما هو Trojan Source وكيف يراجع المطورون محارف Unicode؟',
    summary: 'كيف يمكن لبعض محارف الاتجاه والمحارف المتشابهة بصريًا أن تجعل الشيفرة تبدو للمراجع البشري مختلفة عمّا ينفّذه المترجم، وكيف تفحص ملفاتك محليًا.',
    toolLink: '/ar/trojan-source-detector/',
    toolLabel: 'افتح فاحص Trojan Source',
    body: [
      { h: 'فكرة هجمات Trojan Source (CVE-2021-42574)', p: 'تستغل هذه الفئة من المشكلات الفجوة بين الترتيب المنطقي الذي يقرؤه المترجم (Compiler/Interpreter) والترتيب المرئي الذي يعرضه المحرر عند وجود محارف فرض الاتجاه مثل RLO (U+202E) داخل التعليقات أو السلاسل النصية، ما قد يخفي شرطًا برمجيًا أو يظهر سطرًا منفّذًا كأنه تعليق.' },
      { h: 'المخاطر المرافقة: المحارف المتشابهة وخلط الحروف', p: 'إلى جانب أوامر الاتجاه، يمكن استخدام حرف سيريلي مثل «а» (U+0430) بدل اللاتيني «a» (U+0061) داخل اسم متغير أو دالة (CVE-2021-42694). تعتمد أداة الفحص في Bidi Scope على بيانات UTS #39 الرسمية لكشف خلط أنظمة الكتابة وتطابق الهيكل البصري بين المعرّفات.' },
      { h: 'ممارسات مراجعة متوازنة', p: 'استخدم الفحص المحلي أو أداة سطر الأوامر ضمن المراجعة الدورية، وتعامل مع النتائج بوصفها إشارات للمراجعة البشرية وليست إثباتًا قاطعًا أو بديلًا عن التدقيق الأمني الشامل.' }
    ]
  }
];
