'use strict';
/**
 * Bidi Scope 3.0 — Core Unicode Inspector, Cleaner, Security & Compare Engine
 *
 * Standards referenced:
 * - Unicode Standard 18.0.0
 * - UAX #9  (Unicode Bidirectional Algorithm — policy linter subset)
 * - UAX #15 (Unicode Normalization Forms: NFC, NFD, NFKC, NFKD)
 * - UAX #29 (Unicode Text Segmentation — grapheme clusters via Intl.Segmenter when available)
 * - UTS #39 (Unicode Security Mechanisms — official confusables.txt v18.0.0 skeleton mapping)
 * - RFC 8259 (JSON) & RFC 6901 (JSON Pointer)
 *
 * Designed with zero DOM dependencies for reuse in browsers, Web Workers,
 * Node.js tests, and future IDE extensions (e.g. VS Code).
 */
(function(root){
  const C = typeof module === 'object' && module.exports ? require('./core.js') : root.BidiScope;
  const W = typeof module === 'object' && module.exports ? require('./workbench.js') : root.BidiWorkbench;

  const MAX_FINDINGS_DEFAULT = 200;
  const MAX_COMPARE_BYTES = C.MAX_BYTES;
  const CODE_EXTENSIONS = new Set(['js','mjs','cjs','ts','tsx','jsx','py','css','html','htm','xml','yaml','yml','json','c','cpp','h','rs','go','java','rb','php','sh']);

  const hex = cp => 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');

  // Official Unicode 18.0.0 metadata for invisible, formatting, and unusual space characters
  const EXACT_CATALOG = Object.freeze({
    0x00AD: { short:'SHY', name:'SOFT HYPHEN', gc:'Cf', group:'zero-width', level:'review',
      causeEn:'Often introduced when copying text from PDFs, word processors, or web pages with hyphenation.',
      causeAr:'غالبًا ما ينتقل عند نسخ النصوص من ملفات PDF أو معالجات النصوص أو صفحات الويب التي تدعم تقطيع الكلمات.',
      recEn:'Review and remove in code, identifiers, URLs, or localization keys; keep only where intentional line-break hyphenation is desired.',
      recAr:'راجعه وأزله في الشيفرة البرمجية أو المعرفات أو الروابط أو مفاتيح الترجمة؛ ولا تبقه إلا حيث تقصد تقسيم الكلمة عند نهاية السطر.' },
    0x00A0: { short:'NBSP', name:'NO-BREAK SPACE', gc:'Zs', group:'space', level:'info',
      causeEn:'Common in typography, French punctuation, rich-text editors, and pasted web documents.',
      causeAr:'شائع في التنسيق الطباعي ومحررات النصوص المنسقة والصفحات المنسوخة من الويب.',
      recEn:'Usually benign in prose; consider converting to a regular space in source code, CSV, or search strings.',
      recAr:'غالبًا طبيعي في النصوص العادية؛ فكّر في تحويله إلى مسافة عادية في الشيفرة أو ملفات CSV أو نصوص البحث.' },
    0x034F: { short:'CGJ', name:'COMBINING GRAPHEME JOINER', gc:'Mn', group:'joiner', level:'info',
      causeEn:'Used in Unicode collation and canonical ordering of combining marks (for example, Hebrew or accented scripts).',
      causeAr:'يُستخدم في الترتيب المعياري لبعض علامات التشكيل والتركيب في Unicode.',
      recEn:'Preserve in linguistic text unless unexpected in identifiers or code.',
      recAr:'حافظ عليه في النصوص اللغوية ما لم يظهر بشكل غير متوقع داخل المعرفات أو الشيفرة.' },
    0x061C: { short:'ALM', name:'ARABIC LETTER MARK', gc:'Cf', group:'bidi-mark', level:'info',
      causeEn:'Standard invisible directional mark used to stabilize punctuation and numerals in Arabic/Syriac text.',
      causeAr:'علامة اتجاه قياسية غير مرئية تُستخدم لضبط علامات الترقيم والأرقام في النصوص العربية.',
      recEn:'Legitimate in Arabic localization; do not remove blindly.',
      recAr:'مشروعة ومفيدة في النصوص العربية؛ لا تحذفها عشوائيًا.' },
    0x115F: { short:'HCF', name:'HANGUL CHOSEONG FILLER', gc:'Lo', group:'filler', level:'review',
      causeEn:'Hangul filler character sometimes misused as a blank/invisible character.',
      causeAr:'محرف حشو من نظام Hangul يُستخدم أحيانًا بوصفه فراغًا مخفيًا.',
      recEn:'Review if appearing outside Korean text or inside identifiers.',
      recAr:'راجعه إذا ظهر خارج النصوص الكورية أو داخل المعرفات.' },
    0x1160: { short:'HJF', name:'HANGUL JUNGSEONG FILLER', gc:'Lo', group:'filler', level:'review',
      causeEn:'Hangul filler character sometimes misused as a blank/invisible character.',
      causeAr:'محرف حشو من نظام Hangul يُستخدم أحيانًا بوصفه فراغًا مخفيًا.',
      recEn:'Review if appearing outside Korean text or inside identifiers.',
      recAr:'راجعه إذا ظهر خارج النصوص الكورية أو داخل المعرفات.' },
    0x1680: { short:'OSPM', name:'OGHAM SPACE MARK', gc:'Zs', group:'space', level:'review',
      causeEn:'Unusual whitespace separator from the Ogham script.',
      causeAr:'مسافة غير معتادة من خط Ogham.',
      recEn:'Replace with a standard ASCII space outside Ogham text.',
      recAr:'استبدلها بمسافة عادية خارج نصوص Ogham.' },
    0x180E: { short:'MVS', name:'MONGOLIAN VOWEL SEPARATOR', gc:'Cf', group:'zero-width', level:'review',
      causeEn:'Formatting control for Mongolian script; invisible in other scripts.',
      causeAr:'محرف تنسيق للغة المنغولية ويظهر مخفيًا في النصوص الأخرى.',
      recEn:'Keep in Mongolian text; remove if stray in non-Mongolian text or code.',
      recAr:'أبقه في النصوص المنغولية، وأزله إذا كان زائدًا في نصوص أخرى أو في الشيفرة.' },
    0x200B: { short:'ZWSP', name:'ZERO WIDTH SPACE', gc:'Cf', group:'zero-width', level:'review',
      causeEn:'Frequently copied from rich text, chat apps, PDFs, or AI outputs; can break string matching, URLs, and code identifiers.',
      causeAr:'ينتقل كثيرًا عند النسخ من المحررات المنسقة أو تطبيقات المحادثة أو مخرجات أدوات الذكاء الاصطناعي، وقد يعطل المطابقة والروابط والمعرفات.',
      recEn:'Inspect context; usually safe to remove in code, JSON keys/values, and URLs unless used for intentional word wrapping (e.g. Thai/Khmer).',
      recAr:'افحص السياق؛ غالبًا ما يكون آمنًا إزالته من الشيفرة والروابط وملفات JSON ما لم يُقصد به التفاف النص في لغات لا تستخدم مسافات.' },
    0x200C: { short:'ZWNJ', name:'ZERO WIDTH NON-JOINER', gc:'Cf', group:'joiner', level:'info',
      causeEn:'Essential in Persian, Arabic, and Indic scripts to prevent unwanted cursive ligation (e.g. Persian «می‌خواهم»).',
      causeAr:'ضروري في الفارسية والعربية وبعض اللغات لمنع اتصال الحروف عند الحاجة.',
      recEn:'Preserve in Arabic/Persian/Indic prose; review only if stray inside ASCII/Latin identifiers or URLs.',
      recAr:'حافظ عليه في النصوص العربية والفارسية؛ وراجعه فقط إذا ظهر داخل معرفات لاتينية أو روابط.' },
    0x200D: { short:'ZWJ', name:'ZERO WIDTH JOINER', gc:'Cf', group:'joiner', level:'info',
      causeEn:'Essential for Emoji ZWJ sequences (e.g. 👨‍👩‍👧‍👦) and cursive script joining in Arabic/Indic languages.',
      causeAr:'ضروري لتكوين الرموز التعبيرية المركبة وبعض حالات وصل الحروف في العربية ولغات أخرى.',
      recEn:'Preserve inside emoji sequences and cursive scripts; review if isolated in source code or identifiers.',
      recAr:'حافظ عليه داخل الرموز التعبيرية المركبة واللغات المتصلة؛ وراجعه إذا ظهر معزولًا في الشيفرة.' },
    0x200E: { short:'LRM', name:'LEFT-TO-RIGHT MARK', gc:'Cf', group:'bidi-mark', level:'info',
      causeEn:'Zero-width directional mark that anchors left-to-right punctuation or numbers in bidirectional text.',
      causeAr:'علامة اتجاه غير مرئية تساعد على تثبيت اتجاه الأرقام والترقيم من اليسار إلى اليمين.',
      recEn:'Standard UAX #9 mark; preserve in multilingual localization unless stray in code.',
      recAr:'علامة UAX #9 قياسية؛ حافظ عليها في النصوص متعددة اللغات ما لم تكن زائدة في الشيفرة.' },
    0x200F: { short:'RLM', name:'RIGHT-TO-LEFT MARK', gc:'Cf', group:'bidi-mark', level:'info',
      causeEn:'Zero-width directional mark that anchors right-to-left punctuation or numbers in Arabic/Hebrew text.',
      causeAr:'علامة اتجاه غير مرئية تساعد على تثبيت اتجاه الترقيم والأرقام في النصوص العربية والعبرية.',
      recEn:'Standard UAX #9 mark; preserve in Arabic/Hebrew localization unless stray in code.',
      recAr:'علامة UAX #9 قياسية؛ حافظ عليها في النصوص العربية والعبرية ما لم تكن زائدة في الشيفرة.' },
    0x2028: { short:'LS', name:'LINE SEPARATOR', gc:'Zl', group:'space', level:'review',
      causeEn:'Unicode line separator sometimes inserted by editors or pasted from design tools; can cause unexpected behavior in older parsers.',
      causeAr:'فاصل أسطر من Unicode قد تضيفه بعض المحررات أو أدوات التصميم وقد يربك بعض المحللات.',
      recEn:'Review and consider replacing with a standard newline (\\n) if not required.',
      recAr:'راجعه وفكّر في استبداله بسطر جديد قياسي إذا لم يكن مطلوبًا.' },
    0x2029: { short:'PS', name:'PARAGRAPH SEPARATOR', gc:'Zp', group:'space', level:'review',
      causeEn:'Unicode paragraph separator; terminates bidirectional scopes per UAX #9.',
      causeAr:'فاصل فقرات من Unicode يُنهي نطاقات الاتجاه وفق معيار UAX #9.',
      recEn:'Review and consider replacing with a standard newline if unexpected.',
      recAr:'راجعه وفكّر في استبداله بسطر جديد قياسي إذا كان غير متوقع.' },
    0x202A: { short:'LRE', name:'LEFT-TO-RIGHT EMBEDDING', gc:'Cf', group:'bidi-scope', level:'review',
      causeEn:'Legacy directional embedding control (UAX #9). Must be closed with PDF (U+202C).',
      causeAr:'محرف تضمين اتجاه قديم وفق UAX #9، يجب إغلاقه بمحرف PDF.',
      recEn:'Prefer modern isolates (LRI/PDI) or markup where possible; verify balanced closure.',
      recAr:'يُفضل استخدام العزل الحديث (LRI/PDI) أو وسوم العرض عند الإمكان، مع التحقق من التوازن.' },
    0x202B: { short:'RLE', name:'RIGHT-TO-LEFT EMBEDDING', gc:'Cf', group:'bidi-scope', level:'review',
      causeEn:'Legacy directional embedding control (UAX #9). Must be closed with PDF (U+202C).',
      causeAr:'محرف تضمين اتجاه قديم من اليمين إلى اليسار، يجب إغلاقه بمحرف PDF.',
      recEn:'Prefer modern isolates (RLI/PDI) or markup where possible; verify balanced closure.',
      recAr:'يُفضل استخدام العزل الحديث (RLI/PDI) أو وسوم العرض عند الإمكان، مع التحقق من التوازن.' },
    0x202C: { short:'PDF', name:'POP DIRECTIONAL FORMATTING', gc:'Cf', group:'bidi-scope', level:'review',
      causeEn:'Closes an active LRE, RLE, LRO, or RLO scope.',
      causeAr:'يُغلق نطاقًا مفتوحًا من نوع LRE أو RLE أو LRO أو RLO.',
      recEn:'Ensure it matches an active legacy embedding or override; remove if stray.',
      recAr:'تأكد من تطابقه مع تضمين أو فرض اتجاه نشط، وأزله إن كان زائدًا.' },
    0x202D: { short:'LRO', name:'LEFT-TO-RIGHT OVERRIDE', gc:'Cf', group:'bidi-scope', level:'caution',
      causeEn:'Forces strong left-to-right visual ordering regardless of character direction; high review priority in source code (Trojan Source).',
      causeAr:'يفرض عرض المحارف من اليسار إلى اليمين قسرًا بغض النظر عن اتجاهها الأصلي؛ يتطلب مراجعة دقيقة خصوصًا في الشيفرة (Trojan Source).',
      recEn:'Review carefully; rarely justified in source code or UI localization. Prefer isolates or markup.',
      recAr:'راجعه بعناية؛ نادرًا ما يكون مبررًا في الشيفرة أو الترجمة، وفضّل العزل أو وسوم العرض.' },
    0x202E: { short:'RLO', name:'RIGHT-TO-LEFT OVERRIDE', gc:'Cf', group:'bidi-scope', level:'caution',
      causeEn:'Forces right-to-left visual reversal; commonly associated with filename spoofing and Trojan Source code obfuscation.',
      causeAr:'يفرض عكس العرض من اليمين إلى اليسار قسرًا؛ ويرتبط كثيرًا بانتحال أسماء الملفات وتضليل الشيفرة (Trojan Source).',
      recEn:'Inspect immediately. Remove if unintentional or present in source code/filenames.',
      recAr:'افحصه فورًا وأزله إذا كان غير مقصود أو موجودًا في الشيفرة أو أسماء الملفات.' },
    0x202F: { short:'NNBSP', name:'NARROW NO-BREAK SPACE', gc:'Zs', group:'space', level:'info',
      causeEn:'Used in French typography, Mongolian suffixes, and modern date/time formatters (e.g. ICU/Intl AM/PM).',
      causeAr:'تُستخدم في الطباعة الفرنسية ومخرجات تنسيق الوقت الحديثة (مثل ICU/Intl).',
      recEn:'Normal in localized UI timestamps; convert to regular space only if causing parser mismatches.',
      recAr:'طبيعية في تنسيق التواريخ والأوقات؛ حولها إلى مسافة عادية فقط إذا سببت مشكلات مطابقة.' },
    0x205F: { short:'MMSP', name:'MEDIUM MATHEMATICAL SPACE', gc:'Zs', group:'space', level:'review',
      causeEn:'Specialized mathematical spacing character.',
      causeAr:'مسافة رياضية خاصة.',
      recEn:'Replace with a normal space outside mathematical typesetting.',
      recAr:'استبدلها بمسافة عادية خارج المعادلات الرياضية.' },
    0x2060: { short:'WJ', name:'WORD JOINER', gc:'Cf', group:'zero-width', level:'review',
      causeEn:'Zero-width character that prevents line breaks without adding width; sometimes copied from documents.',
      causeAr:'محرف عديم العرض يمنع كسر السطر، وقد يُنسخ عرضًا من المستندات.',
      recEn:'Remove from code, identifiers, or keys; retain only for deliberate typography.',
      recAr:'أزله من الشيفرة والمعرفات والمفاتيح، ولا تبقه إلا للتنسيق الطباعي المقصود.' },
    0x2061: { short:'FA', name:'FUNCTION APPLICATION', gc:'Cf', group:'zero-width', level:'review',
      causeEn:'Invisible mathematical operator.',
      causeAr:'عامل رياضي غير مرئي.',
      recEn:'Remove outside MathML/mathematical text.',
      recAr:'أزله خارج النصوص الرياضية.' },
    0x2062: { short:'IT', name:'INVISIBLE TIMES', gc:'Cf', group:'zero-width', level:'review',
      causeEn:'Invisible mathematical multiplication operator.',
      causeAr:'عامل ضرب رياضي غير مرئي.',
      recEn:'Remove outside mathematical markup.',
      recAr:'أزله خارج النصوص الرياضية.' },
    0x2063: { short:'IS', name:'INVISIBLE SEPARATOR', gc:'Cf', group:'zero-width', level:'review',
      causeEn:'Invisible mathematical list separator.',
      causeAr:'فاصل رياضي غير مرئي.',
      recEn:'Remove outside mathematical markup.',
      recAr:'أزله خارج النصوص الرياضية.' },
    0x2064: { short:'IP', name:'INVISIBLE PLUS', gc:'Cf', group:'zero-width', level:'review',
      causeEn:'Invisible mathematical addition operator.',
      causeAr:'عامل جمع رياضي غير مرئي.',
      recEn:'Remove outside mathematical markup.',
      recAr:'أزله خارج النصوص الرياضية.' },
    0x2066: { short:'LRI', name:'LEFT-TO-RIGHT ISOLATE', gc:'Cf', group:'bidi-scope', level:'info',
      causeEn:'Modern UAX #9 directional isolate for embedding LTR phrases cleanly inside RTL text.',
      causeAr:'محرف عزل حديث وفق UAX #9 لإدراج عبارة يسار-إلى-يمين بأمان داخل نص عربي.',
      recEn:'Recommended for bidirectional UI strings when properly closed by PDI (U+2069).',
      recAr:'موصى به للنصوص ثنائية الاتجاه بشرط إغلاقه بمحرف PDI.' },
    0x2067: { short:'RLI', name:'RIGHT-TO-LEFT ISOLATE', gc:'Cf', group:'bidi-scope', level:'info',
      causeEn:'Modern UAX #9 directional isolate for embedding RTL phrases cleanly inside LTR text.',
      causeAr:'محرف عزل حديث لإدراج عبارة عربية أو عبرية بأمان داخل نص إنجليزي.',
      recEn:'Recommended for bidirectional UI strings when properly closed by PDI (U+2069).',
      recAr:'موصى به للنصوص متعددة اللغات بشرط إغلاقه بمحرف PDI.' },
    0x2068: { short:'FSI', name:'FIRST STRONG ISOLATE', gc:'Cf', group:'bidi-scope', level:'info',
      causeEn:'Modern UAX #9 isolate whose direction follows the first strong directional character inside.',
      causeAr:'محرف عزل يحدد اتجاهه تلقائيًا بحسب أول حرف ذي اتجاه قوي داخله.',
      recEn:'Recommended for dynamic placeholders when properly closed by PDI (U+2069).',
      recAr:'موصى به للقيم المتغيرة داخل الترجمة بشرط إغلاقه بمحرف PDI.' },
    0x2069: { short:'PDI', name:'POP DIRECTIONAL ISOLATE', gc:'Cf', group:'bidi-scope', level:'info',
      causeEn:'Closes an active LRI, RLI, or FSI directional isolate.',
      causeAr:'يُغلق نطاق عزل نشط من نوع LRI أو RLI أو FSI.',
      recEn:'Keep when paired with an isolate opener; remove if unmatched.',
      recAr:'حافظ عليه عندما يقابل بداية عزل، وأزله إذا كان غير متوازن.' },
    0x2800: { short:'BRAILLE-BLANK', name:'BRAILLE PATTERN BLANK', gc:'So', group:'filler', level:'review',
      causeEn:'Braille blank cell; sometimes used as an invisible spacer on social media or in spoofed labels.',
      causeAr:'خانة بريل فارغة تُستخدم أحيانًا كفراغ خفي في النصوص أو التسميات.',
      recEn:'Keep in Braille text; review if used in code, usernames, or identifiers.',
      recAr:'أبقها في نصوص بريل، وراجعها إذا ظهرت في الشيفرة أو أسماء المستخدمين.' },
    0x3000: { short:'IDSP', name:'IDEOGRAPHIC SPACE', gc:'Zs', group:'space', level:'info',
      causeEn:'Full-width space common in CJK (Chinese, Japanese, Korean) text.',
      causeAr:'مسافة كاملة العرض شائعة في اللغات الصينية واليابانية والكورية.',
      recEn:'Normal in CJK prose; replace with ASCII space if unintended in code or syntax.',
      recAr:'طبيعية في النصوص الآسيوية؛ استبدلها بمسافة عادية إذا كانت غير مقصودة في الشيفرة.' },
    0x3164: { short:'HF', name:'HANGUL FILLER', gc:'Lo', group:'filler', level:'review',
      causeEn:'Invisible Hangul filler often used to create blank names or hidden spacing.',
      causeAr:'محرف حشو مخفي يُستخدم أحيانًا لإنشاء أسماء فارغة أو مسافات خفية.',
      recEn:'Review and remove if unintended outside Korean text.',
      recAr:'راجعه وأزله إذا كان غير مقصود خارج النصوص الكورية.' },
    0xFEFF: { short:'BOM', name:'ZERO WIDTH NO-BREAK SPACE (BOM)', gc:'Cf', group:'bom', level:'info',
      causeEn:'UTF-8 Byte Order Mark at file start, or a stray legacy zero-width no-break space if found mid-text.',
      causeAr:'علامة ترتيب البايتات UTF-8 في بداية الملف، أو محرف زائد قديم إذا ظهر في منتصف النص.',
      recEn:'Usually harmless at offset 0 (though some JSON/shell parsers dislike it); remove mid-string occurrences.',
      recAr:'غير ضار عادة في بداية الملف، لكن يُستحسن إزالته عند ظهوره داخل النص.' },
    0xFFA0: { short:'HWHF', name:'HALFWIDTH HANGUL FILLER', gc:'Lo', group:'filler', level:'review',
      causeEn:'Halfwidth Hangul filler; renders invisibly in many fonts.',
      causeAr:'محرف حشو Hangul نصف عرض يظهر مخفيًا في كثير من الخطوط.',
      recEn:'Review if present in identifiers or non-Korean strings.',
      recAr:'راجعه إذا ظهر في المعرفات أو النصوص غير الكورية.' }
  });

  const UNICODE_SPACES_2000 = [
    'EN QUAD','EM QUAD','EN SPACE','EM SPACE','THREE-PER-EM SPACE','FOUR-PER-EM SPACE',
    'SIX-PER-EM SPACE','FIGURE SPACE','PUNCTUATION SPACE','THIN SPACE','HAIR SPACE'
  ];

  function describeInvisible(cp){
    if (Object.prototype.hasOwnProperty.call(EXACT_CATALOG, cp)) return EXACT_CATALOG[cp];
    if (cp >= 0x2000 && cp <= 0x200A) {
      return {
        short: 'SP-' + cp.toString(16).toUpperCase(),
        name: UNICODE_SPACES_2000[cp - 0x2000],
        gc: 'Zs',
        group: 'space',
        level: 'review',
        causeEn: 'Typographic Unicode space often copied from publishing tools, PDFs, or formatted web pages.',
        causeAr: 'مسافة طباعية من Unicode تنتقل غالبًا عند النسخ من مستندات أو صفحات منسقة.',
        recEn: 'Convert to a regular space in code, CSV, or identifiers; keep only for deliberate typography.',
        recAr: 'حوّلها إلى مسافة عادية في الشيفرة وملفات البيانات، ولا تبقها إلا للتنسيق الطباعي المقصود.'
      };
    }
    if (cp >= 0xFE00 && cp <= 0xFE0F) {
      const n = cp - 0xFE00 + 1;
      return {
        short: 'VS' + n,
        name: 'VARIATION SELECTOR-' + n,
        gc: 'Mn',
        group: 'variation',
        level: 'info',
        causeEn: 'Selects text (VS15) or emoji (VS16) presentation or standardized glyph variants.',
        causeAr: 'يحدد طريقة عرض الرمز (نصي VS15 أو رمز تعبيري ملون VS16) أو أشكالًا معيارية للمحرف.',
        recEn: 'Legitimate for emoji and standardized variants; preserve unless orphaned or misused for hidden data.',
        recAr: 'مشروع وضروري للرموز التعبيرية والمتغيرات المعيارية؛ حافظ عليه ما لم يكن معزولًا أو مستخدمًا لإخفاء بيانات.'
      };
    }
    if (cp >= 0xE0100 && cp <= 0xE01EF) {
      const n = cp - 0xE0100 + 17;
      return {
        short: 'VS' + n,
        name: 'VARIATION SELECTOR-' + n,
        gc: 'Mn',
        group: 'variation',
        level: 'info',
        causeEn: 'Ideographic Variation Selector (Supplement) used in CJK glyph variants.',
        causeAr: 'محدد متغيرات للخطوط الآسيوية في النطاق التكميلي.',
        recEn: 'Preserve in CJK documents; review if appearing in ASCII/Latin text (can hide payload bytes).',
        recAr:'حافظ عليه في المستندات الآسيوية، وراجعه إذا ظهر في نصوص لاتينية أو شيفرة.'
      };
    }
    if (cp >= 0xE0000 && cp <= 0xE007F) {
      const label = cp === 0xE0001 ? 'LANGUAGE TAG' : cp === 0xE007F ? 'CANCEL TAG' :
        (cp >= 0xE0020 && cp <= 0xE007E ? 'TAG ' + String.fromCharCode(cp - 0xE0000) : 'TAG CONTROL');
      return {
        short: 'TAG',
        name: label,
        gc: 'Cf',
        group: 'tag',
        level: 'caution',
        causeEn: 'Invisible Unicode Tag character. Valid only inside Emoji flag subdivision sequences (e.g. 🏴󠁧󠁢󠁥󠁮󠁧󠁿); otherwise frequently used for invisible steganography or prompt smuggling.',
        causeAr: 'محرف وسم Unicode غير مرئي. يصح فقط داخل رموز أعلام المناطق المركبة، وإلا فقد يُستخدم لإخفاء نصوص غير مرئية.',
        recEn: 'Inspect closely; remove non-flag tag characters from untrusted text and source code.',
        recAr: 'افحصه بدقة وأزل محارف الوسوم غير المرتبطة بأعلام الرموز التعبيرية.'
      };
    }
    if ((cp >= 0x0000 && cp <= 0x0008) || cp === 0x000B || cp === 0x000C ||
        (cp >= 0x000E && cp <= 0x001F) || (cp >= 0x007F && cp <= 0x009F)) {
      return {
        short: 'CTRL',
        name: cp === 0 ? 'NULL' : cp === 0x7F ? 'DELETE' : 'CONTROL ' + hex(cp),
        gc: 'Cc',
        group: 'control',
        level: 'review',
        causeEn: 'Non-printable C0/C1 control character; unexpected in modern UTF-8 text or JSON strings.',
        causeAr: 'محرف تحكم غير قابل للطباعة؛ نادرًا ما يكون مقصودًا في نصوص UTF-8 الحديثة.',
        recEn: 'Review and remove unless required by a specific protocol or terminal output.',
        recAr: 'راجعه وأزله ما لم يكن مطلوبًا لبروتوكول أو مخرجات طرفية محددة.'
      };
    }
    return null;
  }

  // Script & linguistic context helpers (standard ECMAScript Unicode Property Escapes)
  const RE_RTL_SCRIPT = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}]/u;
  const RE_LTR_SCRIPT = /[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}]/u;
  const RE_ARABIC_OR_INDIC = /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Malayalam}\p{Script=Sinhala}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Kannada}\p{Script=Gujarati}\p{Script=Gurmukhi}]/u;
  const RE_EMOJI_BASE = /\p{Extended_Pictographic}/u;
  const RE_ARABIC_TASHKEEL = /[\u064B-\u065F\u0670\u06D6-\u06ED]/;
  const RE_SCRIPT_LATIN = /\p{Script=Latin}/u;
  const RE_SCRIPT_CYRILLIC = /\p{Script=Cyrillic}/u;
  const RE_SCRIPT_GREEK = /\p{Script=Greek}/u;
  const RE_SCRIPT_ARABIC = /\p{Script=Arabic}/u;
  const RE_SCRIPT_HEBREW = /\p{Script=Hebrew}/u;
  const RE_SCRIPT_HAN = /\p{Script=Han}/u;
  const RE_SCRIPT_ARMENIAN = /\p{Script=Armenian}/u;
  const RE_SCRIPT_CHEROKEE = /\p{Script=Cherokee}/u;

  function detectScript(ch){
    if (RE_SCRIPT_LATIN.test(ch)) return 'Latin';
    if (RE_SCRIPT_CYRILLIC.test(ch)) return 'Cyrillic';
    if (RE_SCRIPT_GREEK.test(ch)) return 'Greek';
    if (RE_SCRIPT_ARABIC.test(ch)) return 'Arabic';
    if (RE_SCRIPT_HEBREW.test(ch)) return 'Hebrew';
    if (RE_SCRIPT_HAN.test(ch)) return 'Han';
    if (RE_SCRIPT_ARMENIAN.test(ch)) return 'Armenian';
    if (RE_SCRIPT_CHEROKEE.test(ch)) return 'Cherokee';
    return null;
  }

  function isCodeExtension(name){
    if (!name || typeof name !== 'string') return false;
    const m = name.toLowerCase().match(/\.([a-z0-9]+)$/);
    return !!(m && CODE_EXTENSIONS.has(m[1]));
  }

  function decodeBytes(bytes){
    if (!(bytes instanceof Uint8Array)) throw new Error('Expected UTF-8 bytes');
    if (bytes.byteLength > C.MAX_BYTES) throw new Error('Input exceeds 1 MiB');
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      throw new Error('Invalid UTF-8 input');
    }
  }

  function escapeVisible(str){
    let out = '';
    for (const ch of str) {
      const cp = ch.codePointAt(0);
      const info = describeInvisible(cp);
      if (info) out += '[' + info.short + ' ' + hex(cp) + ']';
      else out += ch;
    }
    return out;
  }

  function countGraphemes(str){
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });
      let n = 0;
      for (const _ of seg.segment(str)) n++;
      return n;
    }
    return Array.from(str).length;
  }

  function isLinguisticProtectedAt(chars, idx){
    const ch = chars[idx];
    const cp = ch.codePointAt(0);
    if (RE_ARABIC_TASHKEEL.test(ch)) return true;
    const prev = idx > 0 ? chars[idx - 1] : '';
    const next = idx + 1 < chars.length ? chars[idx + 1] : '';
    if (cp === 0x200D) {
      if ((prev && RE_EMOJI_BASE.test(prev)) || (next && RE_EMOJI_BASE.test(next))) return true;
      if (prev && (prev.codePointAt(0) === 0xFE0F || (prev.codePointAt(0) >= 0x1F3FB && prev.codePointAt(0) <= 0x1F3FF))) return true;
      if ((prev && RE_ARABIC_OR_INDIC.test(prev)) || (next && RE_ARABIC_OR_INDIC.test(next))) return true;
    }
    if (cp === 0x200C) {
      if ((prev && RE_ARABIC_OR_INDIC.test(prev)) || (next && RE_ARABIC_OR_INDIC.test(next))) return true;
    }
    if (cp >= 0xE0020 && cp <= 0xE007F) {
      // Valid Emoji flag tag sequence starts with U+1F3F4 (WAVING BLACK FLAG) within 16 code points before
      for (let k = idx - 1; k >= Math.max(0, idx - 16); k--) {
        const kcp = chars[k].codePointAt(0);
        if (kcp === 0x1F3F4) return true;
        if (kcp < 0xE0020 || kcp > 0xE007F) break;
      }
    }
    return false;
  }

  // Official UTS #39 Section 4 skeleton(X): NFD -> map each code point -> NFD
  function skeleton(str, confusablesData){
    const map = confusablesData && confusablesData.map ? confusablesData.map : confusablesData;
    if (!map) return str.normalize('NFD');
    const nfd = str.normalize('NFD');
    let mapped = '';
    for (const ch of nfd) {
      mapped += Object.prototype.hasOwnProperty.call(map, ch) ? map[ch] : ch;
    }
    return mapped.normalize('NFD');
  }

  function walkInput(text, mode, keys, visit){
    if (mode === 'text') visit('', text, 0, text.length, 'text');
    else if (mode === 'json') {
      C.jsonValues(
        text,
        (p, v, s, e) => visit(p, v, s, e, 'value'),
        keys ? (p, v, s, e) => visit(p, v, s, e, 'key') : undefined
      );
    } else throw new Error('Unsupported mode');
  }

  /**
   * Comprehensive Bidi Scope 3.0 Inspector
   * Combines V2.0 Bidi policy checks + Invisible Character Inspector +
   * Mixed-direction analysis + Trojan Source & UTS #39 Confusables security signals.
   */
  function analyze(bytes, options = {}){
    const {
      mode = 'text',
      keys = false,
      forbidEmbeddings = false,
      maxFindings = MAX_FINDINGS_DEFAULT,
      fileName = '',
      confusables = null,
      includeConfusables = !!confusables
    } = options;

    if (!Number.isInteger(maxFindings) || maxFindings < 1 || maxFindings > 1000) {
      throw new Error('Invalid findings limit');
    }

    const text = decodeBytes(bytes);
    const hasLeadingBom = bytes.byteLength >= 3 && bytes[0] === 239 && bytes[1] === 187 && bytes[2] === 191;
    const bidiReport = W.inspect(bytes, { mode, keys, forbidEmbeddings, maxFindings });
    const isCode = isCodeExtension(fileName);

    const invisibleSummary = Object.create(null); // hex -> summary object
    const invisibleOccurrences = [];
    let invisibleTotal = 0;

    if (hasLeadingBom) {
      const bomInfo = EXACT_CATALOG[0xFEFF];
      invisibleTotal++;
      invisibleSummary['U+FEFF'] = {
        codepoint: 'U+FEFF',
        cp: 0xFEFF,
        short: bomInfo.short,
        name: bomInfo.name,
        gc: bomInfo.gc,
        group: bomInfo.group,
        level: 'info',
        count: 1,
        protectedCount: 0,
        causeEn: bomInfo.causeEn,
        causeAr: bomInfo.causeAr,
        recEn: bomInfo.recEn,
        recAr: bomInfo.recAr
      };
      if (invisibleOccurrences.length < maxFindings) {
        invisibleOccurrences.push({
          codepoint: 'U+FEFF',
          short: bomInfo.short,
          name: bomInfo.name,
          gc: bomInfo.gc,
          group: bomInfo.group,
          level: 'info',
          protectedLinguistic: false,
          pointer: '',
          kind: 'bom',
          offset: 0,
          utf16Offset: 0,
          line: 1,
          column: 1,
          context: '[BOM U+FEFF]' + escapeVisible(text.slice(0, 24))
        });
      }
    }

    const mixedDirectionLines = [];
    const storedOrderSamples = [];

    const securityFindings = [];
    let securityTotal = 0;
    const severityCounts = { info: 0, review: 0, caution: 0 };

    const identifierSkeletons = new Map(); // skel -> { token, pointer, line, column }
    const confusableChars = Object.create(null); // hex -> { cp, hex, char, target, count, script }
    let confusableTotal = 0;
    const confMap = confusables && confusables.map ? confusables.map : (confusables || null);

    // Map V2.0 bidi findings into security signals as well
    for (const f of bidiReport.findings) {
      const sev = (f.rule === 'directional-override' || f.rule === 'unclosed-scope' || f.rule === 'unmatched-pdf' || f.rule === 'unmatched-pdi')
        ? 'caution' : 'review';
      securityTotal++;
      severityCounts[sev]++;
      if (securityFindings.length < maxFindings) {
        securityFindings.push({
          category: 'bidi',
          rule: f.rule === 'directional-override' ? 'trojan-bidi-override' : 'trojan-bidi-' + f.rule,
          severity: sev,
          pointer: f.pointer,
          kind: f.kind,
          offset: f.offset,
          line: f.line,
          column: f.column,
          codepoint: f.codepoint,
          control: f.control,
          context: f.context
        });
      }
    }

    const pushSecurity = (finding) => {
      securityTotal++;
      severityCounts[finding.severity] = (severityCounts[finding.severity] || 0) + 1;
      if (securityFindings.length < maxFindings) securityFindings.push(finding);
    };

    const identRe = /[\p{L}\p{N}_$\u200B-\u200D\u2060\uFEFF][\p{L}\p{N}\p{Mn}_$\u200B-\u200D\u2060\uFEFF]*/gu;

    walkInput(text, mode, keys, (pointer, value, _start, _end, kind) => {
      const chars = Array.from(value);
      let line = 1, col = 1, unit = 0, prevCR = false;

      // Track mixed-direction lines & stored-order samples
      let lineStartIdx = 0;
      let lineHasRtl = false, lineHasLtr = false, lineHasBidiCtrl = false;

      const flushLine = (endIdx) => {
        if (lineHasRtl && lineHasLtr && mixedDirectionLines.length < 30) {
          mixedDirectionLines.push({
            pointer, kind, line,
            hasBidiControls: lineHasBidiCtrl,
            sample: escapeVisible(chars.slice(lineStartIdx, Math.min(endIdx, lineStartIdx + 80)).join(''))
          });
        }
        if ((lineHasBidiCtrl || (lineHasRtl && lineHasLtr)) && storedOrderSamples.length < 6) {
          const slice = chars.slice(lineStartIdx, Math.min(endIdx, lineStartIdx + 64));
          const tokens = [];
          let depth = 0;
          for (let t = 0; t < slice.length; t++) {
            const c = slice[t];
            const tcp = c.codePointAt(0);
            if (tcp === 0x2066 || tcp === 0x2067 || tcp === 0x2068 || tcp === 0x202A || tcp === 0x202B || tcp === 0x202D || tcp === 0x202E) depth++;
            const inv = describeInvisible(tcp);
            tokens.push({
              index: t,
              codepoint: hex(tcp),
              display: inv ? '[' + inv.short + ']' : c,
              script: inv ? inv.group : (detectScript(c) || 'Common'),
              scopeDepth: depth,
              isControl: !!inv
            });
            if ((tcp === 0x2069 || tcp === 0x202C) && depth > 0) depth--;
          }
          storedOrderSamples.push({
            pointer, kind, line,
            truncated: endIdx - lineStartIdx > 64,
            tokens
          });
        }
      };

      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const cp = ch.codePointAt(0);
        if (RE_RTL_SCRIPT.test(ch)) lineHasRtl = true;
        else if (RE_LTR_SCRIPT.test(ch)) lineHasLtr = true;

        const info = describeInvisible(cp);
        if (info) {
          if (info.group === 'bidi-scope' || info.group === 'bidi-mark') lineHasBidiCtrl = true;
          let level = info.level;
          const protectedLing = isLinguisticProtectedAt(chars, i);

          if (cp === 0xFEFF) level = i === 0 ? 'info' : 'review';
          else if ((cp === 0x200C || cp === 0x200D) && !protectedLing) level = 'review';
          else if (info.group === 'tag' && protectedLing) level = 'info';
          else if (info.group === 'space' && isCode) level = 'review';

          invisibleTotal++;
          const key = hex(cp);
          if (!invisibleSummary[key]) {
            invisibleSummary[key] = {
              codepoint: key,
              cp,
              short: info.short,
              name: info.name,
              gc: info.gc,
              group: info.group,
              level,
              count: 0,
              protectedCount: 0,
              causeEn: info.causeEn,
              causeAr: info.causeAr,
              recEn: info.recEn,
              recAr: info.recAr
            };
          }
          invisibleSummary[key].count++;
          if (protectedLing) invisibleSummary[key].protectedCount++;
          // Elevate summary level if any occurrence warrants higher review
          if (level === 'caution' || (level === 'review' && invisibleSummary[key].level === 'info')) {
            invisibleSummary[key].level = level;
          }

          if (invisibleOccurrences.length < maxFindings) {
            const ctx = escapeVisible(value.slice(Math.max(0, unit - 24), unit + ch.length + 24));
            invisibleOccurrences.push({
              codepoint: key,
              short: info.short,
              name: info.name,
              gc: info.gc,
              group: info.group,
              level,
              protectedLinguistic: protectedLing,
              pointer,
              kind,
              offset: i,
              utf16Offset: unit,
              line,
              column: col,
              context: ctx
            });
          }

          // Security signals for non-flag tag characters or code spaces
          if (info.group === 'tag' && !protectedLing) {
            pushSecurity({
              category: 'steganography',
              rule: 'unicode-tag-sequence',
              severity: 'caution',
              pointer, kind, offset: i, line, column: col,
              codepoint: key, control: info.short,
              context: escapeVisible(value.slice(Math.max(0, unit - 24), unit + ch.length + 24))
            });
          } else if (info.group === 'space' && isCode && cp !== 0x3000) {
            pushSecurity({
              category: 'code-hygiene',
              rule: 'suspicious-space-in-code',
              severity: 'review',
              pointer, kind, offset: i, line, column: col,
              codepoint: key, control: info.short,
              context: escapeVisible(value.slice(Math.max(0, unit - 24), unit + ch.length + 24))
            });
          }
        }

        // Line boundary bookkeeping
        if (ch === '\r') {
          flushLine(i);
          line++; col = 1; prevCR = true;
          lineStartIdx = i + 1; lineHasRtl = false; lineHasLtr = false; lineHasBidiCtrl = false;
        } else if (ch === '\n') {
          if (!prevCR) {
            flushLine(i);
            line++;
          }
          col = 1; prevCR = false;
          lineStartIdx = i + 1; lineHasRtl = false; lineHasLtr = false; lineHasBidiCtrl = false;
        } else {
          col++; prevCR = false;
        }
        unit += ch.length;
      }
      flushLine(chars.length);

      // Identifier-level mixed-script, invisible-in-identifier, and UTS #39 confusables analysis
      // Build UTF-16 -> line/col quick lookup only when matches exist
      let m;
      identRe.lastIndex = 0;
      let lastPos = 0, curLine = 1, curCol = 1, curCp = 0;
      const advanceTo = (targetUnit) => {
        while (lastPos < targetUnit) {
          const cpAt = value.codePointAt(lastPos);
          const step = cpAt > 0xFFFF ? 2 : 1;
          if (cpAt === 10) { curLine++; curCol = 1; }
          else if (cpAt !== 13) curCol++;
          lastPos += step;
          curCp++;
        }
      };

      while ((m = identRe.exec(value)) !== null) {
        const token = m[0];
        if (token.length < 2) continue;
        const scripts = new Set();
        let hasHidden = false;
        let hiddenCp = null;
        const tokenConfusables = [];

        for (const tch of token) {
          const tcp = tch.codePointAt(0);
          const sc = detectScript(tch);
          if (sc) scripts.add(sc);
          if (tcp === 0x200B || tcp === 0x2060 || tcp === 0xFEFF) {
            hasHidden = true;
            hiddenCp = tcp;
          }
          if ((tcp === 0x200C || tcp === 0x200D) && !RE_ARABIC_OR_INDIC.test(token)) {
            hasHidden = true;
            hiddenCp = tcp;
          }
          if (includeConfusables && confMap && tcp > 0x7F && Object.prototype.hasOwnProperty.call(confMap, tch)) {
            const target = confMap[tch];
            // Flag non-ASCII characters whose UTS #39 skeleton maps to ASCII/Latin lookalikes
            if (/^[\x20-\x7E]+$/.test(target)) {
              tokenConfusables.push({ char: tch, cp: tcp, hex: hex(tcp), target, script: sc || 'Other' });
            }
          }
        }

        const isMixedLatin = scripts.size > 1 && (
          scripts.has('Latin') && (scripts.has('Cyrillic') || scripts.has('Greek') || scripts.has('Armenian') || scripts.has('Cherokee'))
        );

        if (hasHidden || isMixedLatin || tokenConfusables.length || (includeConfusables && confMap && scripts.size > 0)) {
          advanceTo(m.index);
        }

        if (hasHidden) {
          pushSecurity({
            category: 'identifier',
            rule: 'invisible-in-identifier',
            severity: 'review',
            pointer, kind, offset: curCp, line: curLine, column: curCol,
            codepoint: hex(hiddenCp),
            token: escapeVisible(token),
            context: escapeVisible(value.slice(Math.max(0, m.index - 16), m.index + token.length + 16))
          });
        }

        if (isMixedLatin) {
          pushSecurity({
            category: 'homoglyph',
            rule: 'mixed-script-identifier',
            severity: 'caution',
            pointer, kind, offset: curCp, line: curLine, column: curCol,
            scripts: Array.from(scripts),
            token: escapeVisible(token),
            context: escapeVisible(value.slice(Math.max(0, m.index - 16), m.index + token.length + 16))
          });
        }

        if (includeConfusables && confMap && tokenConfusables.length) {
          for (const tc of tokenConfusables) {
            confusableTotal++;
            if (!confusableChars[tc.hex]) {
              confusableChars[tc.hex] = { codepoint: tc.hex, cp: tc.cp, char: tc.char, target: tc.target, script: tc.script, count: 0 };
            }
            confusableChars[tc.hex].count++;
          }
          // Report confusable identifier when mixed with Latin OR when pure Cyrillic/Greek looks completely like ASCII Latin
          const skel = skeleton(token, confMap);
          const looksAscii = /^[\x20-\x7E]+$/.test(skel);
          if (isMixedLatin || (looksAscii && (isCode || scripts.has('Cyrillic') || scripts.has('Greek')))) {
            pushSecurity({
              category: 'homoglyph',
              rule: 'confusable-identifier',
              severity: isMixedLatin ? 'caution' : 'review',
              pointer, kind, offset: curCp, line: curLine, column: curCol,
              scripts: Array.from(scripts),
              token: escapeVisible(token),
              skeleton: skel,
              confusables: tokenConfusables.slice(0, 8),
              context: escapeVisible(value.slice(Math.max(0, m.index - 16), m.index + token.length + 16))
            });
          }
        }

        // Cross-identifier skeleton collision detection (e.g., "admin" and "аdmin" in same file)
        if (includeConfusables && confMap && token.length >= 2 && identifierSkeletons.size < 10000) {
          const cleanToken = token.replace(/[\u200B-\u200D\u2060\uFEFF]/g, '');
          const skel = skeleton(cleanToken, confMap);
          const prev = identifierSkeletons.get(skel);
          if (!prev) {
            identifierSkeletons.set(skel, { token: cleanToken, pointer, line: curLine, column: curCol });
          } else if (prev.token !== cleanToken && prev.token.normalize('NFC') !== cleanToken.normalize('NFC')) {
            pushSecurity({
              category: 'homoglyph',
              rule: 'confusable-collision',
              severity: 'caution',
              pointer, kind, offset: curCp, line: curLine, column: curCol,
              token: escapeVisible(cleanToken),
              collidesWith: escapeVisible(prev.token),
              skeleton: skel,
              context: escapeVisible(value.slice(Math.max(0, m.index - 16), m.index + token.length + 16))
            });
          }
        }
      }
    });

    const invisibleList = Object.values(invisibleSummary).sort((a, b) => {
      const rank = { caution: 3, review: 2, info: 1 };
      return (rank[b.level] - rank[a.level]) || (b.count - a.count) || (a.cp - b.cp);
    });

    const textChars = Array.from(text);

    return {
      schema_version: 3,
      complete: true,
      mode,
      fileName: fileName || '',
      metrics: {
        utf8_bytes: bytes.byteLength,
        utf16_units: text.length,
        code_points: textChars.length,
        graphemes: text.length <= 200000 ? countGraphemes(text) : null,
        strings_checked: bidiReport.strings_checked,
        keys_checked: bidiReport.keys_checked
      },
      bidi: bidiReport,
      mixed_direction_lines: mixedDirectionLines,
      stored_order_samples: storedOrderSamples,
      invisible: {
        total_count: invisibleTotal,
        unique_count: invisibleList.length,
        summary: invisibleList,
        omitted: Math.max(0, invisibleTotal - invisibleOccurrences.length),
        occurrences: invisibleOccurrences
      },
      security: {
        total_count: securityTotal,
        omitted: Math.max(0, securityTotal - securityFindings.length),
        severities: severityCounts,
        findings: securityFindings,
        confusables: {
          loaded: !!confMap,
          standard: confusables && confusables.standard ? confusables.standard : 'UTS #39',
          version: confusables && confusables.version ? confusables.version : null,
          total_count: confusableTotal,
          characters: Object.values(confusableChars)
        }
      },
      disclaimer: 'Review signals only, not proof of malicious intent or a security certification.'
    };
  }

  /**
   * Safe, flexible Unicode Text & JSON Cleaner.
   * Defaults are strictly conservative: NFKC is never default,
   * Arabic shaping/Tashkeel and Emoji ZWJ sequences are protected by default,
   * and JSON keys/numbers/whitespace/unrelated escapes are preserved.
   */
  function clean(bytes, options = {}){
    const {
      mode = 'text',
      removeBidiScopes = false,
      removeZeroWidth = true,
      normalizeSpaces = false,
      removeMidBom = true,
      removeLeadingBom = false,
      removeBidiMarks = false,
      removeJoiners = false,
      removeVariationSelectors = false,
      removeControls = false,
      protectLinguistic = true,
      normalization = 'none'
    } = options;

    if (!['none', 'NFC', 'NFD', 'NFKC', 'NFKD'].includes(normalization)) {
      throw new Error('Unsupported normalization form');
    }

    const text = decodeBytes(bytes);
    const hasLeadingBom = bytes.byteLength >= 3 && bytes[0] === 239 && bytes[1] === 187 && bytes[2] === 191;

    let removed = 0;
    let replaced = 0;
    let protectedCount = 0;
    const removedByType = Object.create(null);

    function shouldActOnChar(chars, idx, isStartOfDocument){
      const ch = chars[idx];
      const cp = ch.codePointAt(0);
      const info = describeInvisible(cp);
      if (!info) return null;

      if (protectLinguistic && isLinguisticProtectedAt(chars, idx)) {
        // Only count as protected if the user selected an option that would otherwise touch it
        const wouldTouch =
          (info.group === 'joiner' && removeJoiners) ||
          (info.group === 'tag' && removeZeroWidth);
        if (wouldTouch) {
          protectedCount++;
          return null;
        }
      }

      if (info.group === 'bidi-scope' && removeBidiScopes) return { action: 'remove', short: info.short };
      if (info.group === 'bidi-mark' && removeBidiMarks) return { action: 'remove', short: info.short };
      if (info.group === 'zero-width' && removeZeroWidth) return { action: 'remove', short: info.short };
      if (info.group === 'tag' && removeZeroWidth) return { action: 'remove', short: info.short };
      if (info.group === 'joiner' && removeJoiners) return { action: 'remove', short: info.short };
      if (info.group === 'variation' && removeVariationSelectors) return { action: 'remove', short: info.short };
      if (info.group === 'control' && removeControls) return { action: 'remove', short: info.short };
      if (info.group === 'bom') {
        if (idx === 0 && isStartOfDocument) {
          return removeLeadingBom ? { action: 'remove', short: 'BOM' } : null;
        }
        return removeMidBom ? { action: 'remove', short: 'BOM' } : null;
      }
      if (info.group === 'space' && normalizeSpaces) {
        if (cp === 0x2028 || cp === 0x2029) return { action: 'replace', value: '\n', short: info.short };
        return { action: 'replace', value: ' ', short: info.short };
      }
      return null;
    }

    function cleanPlainString(str, isStartOfDocument){
      const chars = Array.from(str);
      let out = '';
      for (let i = 0; i < chars.length; i++) {
        const decision = shouldActOnChar(chars, i, isStartOfDocument);
        if (!decision) {
          out += chars[i];
        } else if (decision.action === 'remove') {
          removed++;
          removedByType[decision.short] = (removedByType[decision.short] || 0) + 1;
        } else if (decision.action === 'replace') {
          replaced++;
          removedByType[decision.short] = (removedByType[decision.short] || 0) + 1;
          out += decision.value;
        }
      }
      if (normalization !== 'none') {
        out = out.normalize(normalization);
      }
      return out;
    }

    let output;
    if (mode === 'text') {
      const body = cleanPlainString(text, true);
      output = (hasLeadingBom && !removeLeadingBom ? '\ufeff' : '') + body;
    } else if (mode === 'json') {
      const parts = [];
      let last = 0;
      walkInput(text, 'json', false, (_pointer, decodedValue, start, end) => {
        const rawToken = text.slice(start, end);
        // Clean decoded value first to detect if anything changes
        const cleanedDecoded = cleanPlainString(decodedValue, false);
        if (cleanedDecoded === decodedValue) {
          // Preserve exact original JSON token spelling (including unrelated \uXXXX escapes!)
          parts.push(text.slice(last, end));
        } else if (normalization === 'none') {
          // Targeted token-preserving pass: keeps unrelated escapes intact!
          // Build a set of target code-point indices in decodedValue that were altered.
          const dChars = Array.from(decodedValue);
          const decisions = new Map();
          for (let i = 0; i < dChars.length; i++) {
            const dec = shouldActOnChar(dChars, i, false);
            if (dec) decisions.set(i, dec);
          }
          // Walk rawToken (excluding outer quotes) in sync with decoded code points
          const inner = rawToken.slice(1, -1);
          let outInner = '';
          let p = 0, cpIdx = 0;
          while (p < inner.length) {
            let tok, consumedCp = 1;
            if (inner[p] === '\\') {
              if (inner[p + 1] === 'u') {
                const hi = parseInt(inner.slice(p + 2, p + 6), 16);
                if (hi >= 0xD800 && hi <= 0xDBFF && inner.slice(p + 6, p + 8) === '\\u') {
                  tok = inner.slice(p, p + 12);
                  p += 12;
                } else {
                  tok = inner.slice(p, p + 6);
                  p += 6;
                }
              } else {
                tok = inner.slice(p, p + 2);
                p += 2;
              }
            } else {
              const cpAt = inner.codePointAt(p);
              const len = cpAt > 0xFFFF ? 2 : 1;
              tok = inner.slice(p, p + len);
              p += len;
            }
            const dec = decisions.get(cpIdx);
            if (!dec) outInner += tok;
            else if (dec.action === 'replace') outInner += dec.value === '\n' ? '\\n' : dec.value;
            cpIdx += consumedCp;
          }
          parts.push(text.slice(last, start), '"' + outInner + '"');
        } else {
          // Normalization requested and value actually changed: emit valid JSON string
          parts.push(text.slice(last, start), JSON.stringify(cleanedDecoded));
        }
        last = end;
      });
      parts.push(text.slice(last));
      const body = parts.join('');
      // Re-validate resulting JSON strictly before returning
      C.jsonValues(body, () => {});
      output = (hasLeadingBom && !removeLeadingBom ? '\ufeff' : '') + body;
    } else {
      throw new Error('Unsupported mode');
    }

    const origWithBom = (hasLeadingBom ? '\ufeff' : '') + text;
    const changed = output !== origWithBom;
    const normalizedDiff = normalization !== 'none' && changed && removed === 0 && replaced === 0;

    let first = 0;
    while (first < output.length && first < origWithBom.length && origWithBom[first] === output[first]) first++;
    const previewStart = Math.max(0, first - 120);

    return {
      text: output,
      mode,
      changed,
      removed,
      replaced,
      normalizedDiff,
      protectedCount,
      removedByType,
      normalization,
      before: escapeVisible(origWithBom.slice(previewStart, previewStart + 500)),
      after: escapeVisible(output.slice(previewStart, previewStart + 500))
    };
  }

  /**
   * Unicode Text Compare — code-point level diff, invisible diff,
   * normalization equivalence (NFC/NFD/NFKC/NFKD), and UTS #39 confusable skeleton check.
   */
  function compareTexts(textA, textB, options = {}){
    const { confusables = null, maxDiffs = 200 } = options;
    if (typeof textA !== 'string' || typeof textB !== 'string') {
      throw new Error('Both inputs must be strings');
    }
    const enc = new TextEncoder();
    const bytesA = enc.encode(textA);
    const bytesB = enc.encode(textB);
    if (bytesA.byteLength > MAX_COMPARE_BYTES || bytesB.byteLength > MAX_COMPARE_BYTES) {
      throw new Error('Input exceeds 1 MiB');
    }

    const charsA = Array.from(textA);
    const charsB = Array.from(textB);
    const identical = textA === textB;

    const stripInv = s => {
      let out = '';
      for (const ch of s) {
        const info = describeInvisible(ch.codePointAt(0));
        if (!info || info.group === 'space') out += ch;
      }
      return out;
    };

    const strippedEqual = !identical && stripInv(textA) === stripInv(textB);
    const nfcEqual = textA.normalize('NFC') === textB.normalize('NFC');
    const nfdEqual = textA.normalize('NFD') === textB.normalize('NFD');
    const nfkcEqual = textA.normalize('NFKC') === textB.normalize('NFKC');
    const nfkdEqual = textA.normalize('NFKD') === textB.normalize('NFKD');

    const confMap = confusables && confusables.map ? confusables.map : (confusables || null);
    const skeletonEqual = confMap ? skeleton(textA, confMap) === skeleton(textB, confMap) : null;

    // Count invisible characters in A and B
    const countInv = (chars) => {
      const m = Object.create(null);
      for (const ch of chars) {
        const cp = ch.codePointAt(0);
        const info = describeInvisible(cp);
        if (info) {
          const k = hex(cp);
          if (!m[k]) m[k] = { codepoint: k, short: info.short, name: info.name, count: 0 };
          m[k].count++;
        }
      }
      return m;
    };
    const invA = countInv(charsA);
    const invB = countInv(charsB);
    const allInvKeys = new Set([...Object.keys(invA), ...Object.keys(invB)]);
    const invisibleDiff = [];
    for (const k of allInvKeys) {
      const a = invA[k] ? invA[k].count : 0;
      const b = invB[k] ? invB[k].count : 0;
      if (a !== b) {
        const meta = invA[k] || invB[k];
        invisibleDiff.push({ codepoint: k, short: meta.short, name: meta.name, countA: a, countB: b, delta: b - a });
      }
    }

    // Code-point alignment using prefix/suffix trim + bounded lookahead alignment
    let prefix = 0;
    const minLen = Math.min(charsA.length, charsB.length);
    while (prefix < minLen && charsA[prefix] === charsB[prefix]) prefix++;

    let suffix = 0;
    while (
      suffix < (charsA.length - prefix) &&
      suffix < (charsB.length - prefix) &&
      charsA[charsA.length - 1 - suffix] === charsB[charsB.length - 1 - suffix]
    ) suffix++;

    const endA = charsA.length - suffix;
    const endB = charsB.length - suffix;

    // Compute starting line/col at prefix
    let lineA = 1, colA = 1;
    for (let i = 0; i < prefix; i++) {
      if (charsA[i] === '\n') { lineA++; colA = 1; }
      else if (charsA[i] !== '\r') colA++;
    }

    const differences = [];
    let totalDiffs = 0;
    let ia = prefix, ib = prefix;
    const LOOK = 12;

    const describeChar = (ch) => {
      if (ch == null) return { codepoint: null, display: '', name: '—', invisible: false };
      const cp = ch.codePointAt(0);
      const info = describeInvisible(cp);
      return {
        codepoint: hex(cp),
        display: info ? '[' + info.short + ']' : (ch === '\n' ? '\\n' : ch === '\r' ? '\\r' : ch === '\t' ? '\\t' : ch),
        name: info ? info.name : (detectScript(ch) ? detectScript(ch) + ' character' : 'Character'),
        invisible: !!info
      };
    };

    const advancePos = (ch) => {
      if (ch === '\n') { lineA++; colA = 1; }
      else if (ch !== '\r') colA++;
    };

    while (ia < endA || ib < endB) {
      if (ia < endA && ib < endB && charsA[ia] === charsB[ib]) {
        advancePos(charsA[ia]);
        ia++; ib++;
        continue;
      }
      // Small lookahead resync for insertions / deletions
      let synced = false;
      for (let d = 1; d <= LOOK && !synced; d++) {
        if (ia + d < endA && ib < endB && charsA[ia + d] === charsB[ib]) {
          for (let k = 0; k < d; k++) {
            totalDiffs++;
            if (differences.length < maxDiffs) {
              differences.push({ kind: 'delete', indexA: ia, indexB: ib, line: lineA, column: colA, a: describeChar(charsA[ia]), b: describeChar(null) });
            }
            advancePos(charsA[ia]);
            ia++;
          }
          synced = true;
        } else if (ib + d < endB && ia < endA && charsA[ia] === charsB[ib + d]) {
          for (let k = 0; k < d; k++) {
            totalDiffs++;
            if (differences.length < maxDiffs) {
              differences.push({ kind: 'insert', indexA: ia, indexB: ib, line: lineA, column: colA, a: describeChar(null), b: describeChar(charsB[ib]) });
            }
            ib++;
          }
          synced = true;
        }
      }
      if (!synced) {
        totalDiffs++;
        if (ia < endA && ib < endB) {
          if (differences.length < maxDiffs) {
            differences.push({ kind: 'replace', indexA: ia, indexB: ib, line: lineA, column: colA, a: describeChar(charsA[ia]), b: describeChar(charsB[ib]) });
          }
          advancePos(charsA[ia]);
          ia++; ib++;
        } else if (ia < endA) {
          if (differences.length < maxDiffs) {
            differences.push({ kind: 'delete', indexA: ia, indexB: ib, line: lineA, column: colA, a: describeChar(charsA[ia]), b: describeChar(null) });
          }
          advancePos(charsA[ia]);
          ia++;
        } else {
          if (differences.length < maxDiffs) {
            differences.push({ kind: 'insert', indexA: ia, indexB: ib, line: lineA, column: colA, a: describeChar(null), b: describeChar(charsB[ib]) });
          }
          ib++;
        }
      }
    }

    let summaryKey = 'different';
    if (identical) summaryKey = 'identical';
    else if (strippedEqual) summaryKey = 'invisible-only';
    else if (nfcEqual || nfdEqual) summaryKey = 'canonical-normalization';
    else if (nfkcEqual || nfkdEqual) summaryKey = 'compatibility-normalization';
    else if (skeletonEqual) summaryKey = 'confusable-skeleton';

    return {
      identical,
      summaryKey,
      strippedEqual,
      normalization: { nfcEqual, nfdEqual, nfkcEqual, nfkdEqual },
      skeletonEqual,
      statsA: {
        utf8Bytes: bytesA.byteLength,
        utf16Units: textA.length,
        codePoints: charsA.length,
        graphemes: textA.length <= 200000 ? countGraphemes(textA) : null
      },
      statsB: {
        utf8Bytes: bytesB.byteLength,
        utf16Units: textB.length,
        codePoints: charsB.length,
        graphemes: textB.length <= 200000 ? countGraphemes(textB) : null
      },
      invisibleDiff,
      totalDiffs,
      omittedDiffs: Math.max(0, totalDiffs - differences.length),
      differences,
      visibleA: escapeVisible(textA.slice(0, 4000)),
      visibleB: escapeVisible(textB.slice(0, 4000))
    };
  }

  /**
   * Privacy-preserving public JSON report (strips all text snippets/contexts by default).
   */
  function publicReportV3(report){
    const safeBidi = W.publicReport(report.bidi);
    return {
      schema_version: 3,
      complete: report.complete,
      mode: report.mode,
      fileName: report.fileName,
      metrics: report.metrics,
      bidi: safeBidi,
      invisible: {
        total_count: report.invisible.total_count,
        unique_count: report.invisible.unique_count,
        omitted: report.invisible.omitted,
        summary: report.invisible.summary.map(({ codepoint, short, name, gc, group, level, count, protectedCount }) => ({
          codepoint, short, name, gc, group, level, count, protectedCount
        })),
        occurrences: report.invisible.occurrences.map(({ context, ...rest }) => rest)
      },
      security: {
        total_count: report.security.total_count,
        omitted: report.security.omitted,
        severities: report.security.severities,
        confusables: {
          loaded: report.security.confusables.loaded,
          standard: report.security.confusables.standard,
          version: report.security.confusables.version,
          total_count: report.security.confusables.total_count
        },
        findings: report.security.findings.map(({ context, token, collidesWith, ...rest }) => rest)
      },
      disclaimer: report.disclaimer
    };
  }

  const api = Object.freeze({
    VERSION: '3.0.0',
    UNICODE_VERSION: '18.0.0',
    describeInvisible,
    escapeVisible,
    countGraphemes,
    skeleton,
    analyze,
    clean,
    compareTexts,
    publicReportV3,
    isCodeExtension,
    MAX_BYTES: C.MAX_BYTES
  });

  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BidiEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : self);
