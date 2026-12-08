'use strict';
(function(){
  const $ = id => document.getElementById(id);
  const C = window.BidiScope;
  const W = window.BidiWorkbench;
  const E = window.BidiEngine;

  // Single-line Arabic translation map for root static data-t attributes (preserves V2 test compatibility)
  const ar={theme:'المظهر',eyebrow:'مجاني · مفتوح المصدر · يعمل محليًا في متصفحك',heading:'افحص محارف Unicode المخفية ومشكلات اتجاه النص بأمان.',intro:'اكشف المحارف غير المرئية، وأوامر عكس الاتجاه، ومؤشرات Trojan Source، والمحارف المتشابهة بصريًا، ونظّف النصوص وملفات JSON محليًا دون رفع أي بيانات.',privacy:'دون حسابات أو إعلانات أو تتبع أو رفع للملفات. تبقى جميع النصوص والملفات داخل ذاكرة متصفحك.',inputTitle:'1. أدخل النص أو اختر الملفات',limits:'حتى 10 ملفات، 1 ميبيبايت لكل مدخل، و5 ميبيبايت إجمالًا. يدعم TXT وJSON وCSV وMD وHTML وXML وJS وTS وPY وCSS وYAML.',pick:'اختر ملفات',drag:'اسحب الملفات هنا على الكمبيوتر أو اخترها من جهازك',paste:'أو ألصق النص أو JSON أو الشيفرة مباشرة',mode:'صيغة المدخل',auto:'تلقائي (حسب امتداد الملف)',autoHint:'يتعامل الوضع التلقائي مع النص الملصق بوصفه نصًا عاديًا ما لم تختَر JSON.',text:'نص عادي / شيفرة',strict:'التنبيه أيضًا إلى التضمين القديم (LRE/RLE)',keys:'فحص مفاتيح JSON بالإضافة إلى القيم',confOpt:'تفعيل فحص المحارف المتشابهة (UTS #39)',scan:'افحص المحتوى',demo:'جرّب مثالًا',clear:'مسح الكل',cancel:'إلغاء الفحص',results:'2. مراجعة النتائج',download:'تنزيل تقرير JSON',filter:'تصفية النتائج',all:'جميع النتائج',warning:'النتائج إشارات للمراجعة وليست إثباتًا لمحتوى خبيث، كما أن خلو النص منها لا يعد شهادة أمان مطلقة. التقارير المصدرة لا تتضمن مقتطفات النص لكنها تحتوي أسماء الملفات ومسارات JSON.',repairTitle:'3. تنظيف وتنقيح نسخة بأمان',repairHelp:'اختر بدقة أنواع المحارف المراد إزالتها أو استبدالها. يحمي التنظيف افتراضيًا تشكيل العربية ومحارف الوصل الصحيحة والرموز التعبيرية ولا يعدّل مفاتيح JSON أو ملفك الأصلي.',repairFile:'المدخل المفحوص (أو النص الملصق)',preview:'معاينة التنظيف',scope:'نطاق الأداة وحدودها',scopeBody:'أداة فحص وفق معايير Unicode (UAX #9 وUAX #15 وUTS #39) وليست محرك عرض كامل أو مدققًا أمنيًا دلاليًا شاملًا. العربية والعبرية العاديتان، وعلامات الاتجاه، ومحارف الوصل الصحيحة ليست أخطاء افتراضيًا.',sourceNotice:'تبقى أداة سطر أوامر Python (الإصدار 0.1.0) متاحة بشكل مستقل في المستودع. تتبع نافذة اختيار الملفات لغة جهازك.',license:'ترخيص MIT',issues:'الإبلاغ عن مشكلة',local:'معالجة محلية 100%',simpleMode:'وضع مبسط',devMode:'وضع المطورين',tabInspect:'الفاحص الشامل',tabClean:'التنظيف الآمن',tabCompare:'مقارنة النصوص',tabSecurity:'الأمان والتشابه',compareTitle:'مقارنة نصين على مستوى Unicode',compareHelp:'اكتشف الفروق الخفية بين نصين متطابقين ظاهريًا: المحارف غير المرئية، اختلافات التطبيع (NFC/NFD/NFKC)، والمحارف المتشابهة بصريًا.',compareRun:'قارن النصين',compareDemo:'مثال تشابه مخفي',compareSwap:'تبديل',compareClear:'مسح',cleanReset:'إعادة ضبط الخيارات'};

  const isArabicPage = document.documentElement.lang === 'ar';
  let arabic = isArabicPage;
  const basePath = (document.body && document.body.dataset.base) || './';
  const pageTool = (document.body && document.body.dataset.tool) || 'suite';

  // Restore non-sensitive theme preference only (never store user text/files)
  try {
    const savedTheme = localStorage.getItem('bidi_scope_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      document.documentElement.dataset.theme = savedTheme;
    }
  } catch {}

  const themeBtn = $('theme');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const r = document.documentElement;
      const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      const next = dark ? 'light' : 'dark';
      r.dataset.theme = next;
      try { localStorage.setItem('bidi_scope_theme', next); } catch {}
    });
  }

  // Guide-only pages do not mount the interactive workspace
  if (!E || !$('paste') && !$('cmp-a')) return;

  const en = Object.fromEntries([...document.querySelectorAll('[data-t]')].map(e => [e.dataset.t, e.textContent]));
  const tr = (e, a) => arabic ? a : e;

  const RULE_TEXT = {
    'directional-override': ['Forced direction override', 'فرض اتجاه العرض قسرًا', 'Review whether an override is genuinely needed; prefer isolates (LRI/RLI/PDI) or markup.', 'راجع مدى الحاجة إلى فرض الاتجاه؛ وفضّل العزل الحديث أو وسوم العرض.'],
    'legacy-embedding': ['Legacy directional embedding', 'تضمين اتجاه قديم', 'Legacy LRE/RLE control; prefer modern isolates after verifying rendering.', 'محرف تضمين قديم (LRE/RLE)؛ يُفضّل العزل الحديث بعد مراجعة العرض.'],
    'unmatched-pdf': ['Unmatched PDF control', 'محرف PDF غير متوازن', 'Remove stray PDF or pair it with an active embedding.', 'أزل محرف PDF الزائد أو اربطه بالتضمين المقصود.'],
    'unmatched-pdi': ['Unmatched PDI control', 'محرف PDI غير متوازن', 'Remove stray PDI or add its matching isolate opener.', 'أزل محرف PDI الزائد أو أضف بداية العزل المقصودة.'],
    'implicit-embedding-close': ['Implicit embedding closure', 'إغلاق ضمني للتضمين', 'A PDI closed an inner embedding without an explicit PDF; review intent.', 'أغلق محرف PDI تضمينًا داخليًا دون PDF صريح؛ راجع القصد.'],
    'unclosed-scope': ['Unclosed directional scope', 'نطاق اتجاه غير مغلق', 'Close the scope before paragraph end or remove if unnecessary.', 'أغلق النطاق قبل نهاية الفقرة أو أزله إن لم يكن ضروريًا.'],
    'trojan-bidi-override': ['Trojan Source review: directional override', 'إشارة مراجعة Trojan Source: فرض اتجاه', 'Overrides (LRO/RLO) can reorder displayed code differently from stored logic.', 'قد تعكس أوامر فرض الاتجاه عرض الشيفرة مقارنة بترتيبها المخزن فعليًا.'],
    'unicode-tag-sequence': ['Non-flag Unicode tag character', 'محرف وسم Unicode غير مرتبط بعلم', 'Unicode Tags outside emoji flags can conceal hidden payloads.', 'قد تُستخدم محارف الوسوم خارج أعلام الرموز التعبيرية لإخفاء نصوص غير مرئية.'],
    'mixed-script-identifier': ['Mixed-script identifier', 'معرّف يخلط أنظمة كتابة متعددة', 'Mixing Latin with Cyrillic/Greek inside a single identifier can indicate homoglyph spoofing.', 'خلط الحروف اللاتينية مع السيريلية أو اليونانية داخل معرّف واحد قد يسبب التباسًا بصريًا.'],
    'confusable-identifier': ['UTS #39 confusable character in identifier', 'محرف متشابه بصريًا (UTS #39) داخل معرّف', 'Contains a character mapped as confusable under official Unicode UTS #39.', 'يحتوي محرفًا متشابهًا بصريًا وفق معيار Unicode UTS #39 الرسمي.'],
    'confusable-collision': ['Confusable identifier collision', 'تطابق بصري بين معرّفين مختلفين', 'Two distinct identifiers share the exact same UTS #39 visual skeleton.', 'يوجد معرّفان مختلفان يتشاركان الهيكل البصري نفسه وفق UTS #39.'],
    'invisible-in-identifier': ['Invisible character inside identifier', 'محرف غير مرئي داخل معرّف', 'Hidden characters inside identifiers can break matching or disguise distinct symbols.', 'قد تعطّل المحارف المخفية داخل المعرّفات المطابقة أو تُخفي اختلاف الأسماء.'],
    'suspicious-space-in-code': ['Unusual Unicode space in code file', 'مسافة Unicode غير معتادة في ملف برمجي', 'Non-breaking or typographic spaces can trigger syntax errors or subtle mismatches.', 'قد تسبب المسافات غير القياسية أخطاء صياغة أو مشكلات مطابقة في الشيفرة.']
  };

  const ERRORS_AR = {
    'Input exceeds 1 MiB': 'المدخل يتجاوز 1 ميبيبايت',
    'Invalid UTF-8 input': 'ترميز UTF-8 غير صالح',
    'Invalid findings limit': 'حد النتائج غير صالح',
    'Unsupported mode': 'صيغة غير مدعومة',
    'JSON nesting exceeds 128 levels': 'تداخل JSON يتجاوز 128 مستوى',
    'JSON pointer exceeds 512 code points': 'مسار JSON يتجاوز 512 محرفًا',
    'Duplicate JSON member name': 'مفتاح JSON مكرر',
    'Trailing data after JSON value': 'بيانات زائدة بعد قيمة JSON',
    'Directional scope nesting exceeds 125': 'تداخل نطاقات الاتجاه يتجاوز 125 مستوى',
    'Read failed': 'تعذر قراءة الملف',
    'Scan cancelled': 'تم إلغاء الفحص'
  };

  function errorLabel(msg){
    if (!arabic) return msg;
    if (msg && msg.startsWith('Invalid JSON at UTF-16 position ')) {
      return 'JSON غير صالح عند موضع UTF-16 ' + msg.split(' ').pop();
    }
    return ERRORS_AR[msg] || msg || 'تعذر إكمال العملية';
  }

  function ruleInfo(rule){
    if (RULE_TEXT[rule]) return RULE_TEXT[rule];
    if (rule && rule.startsWith('trojan-bidi-')) {
      const base = rule.slice('trojan-bidi-'.length);
      if (RULE_TEXT[base]) return RULE_TEXT[base];
    }
    return [rule, rule, 'Review this Unicode signal in context.', 'راجع هذه الإشارة ضمن سياق النص.'];
  }

  function sevLabel(sev){
    if (sev === 'caution') return tr('High review', 'مراجعة عالية');
    if (sev === 'review') return tr('Review', 'للمراجعة');
    return tr('Info', 'معلوماتي');
  }

  function el(tag, text, cls){
    const e = document.createElement(tag);
    if (text !== undefined && text !== null) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }

  function btn(label, handler, cls){
    const e = el('button', label, cls || 'btn');
    e.type = 'button';
    e.addEventListener('click', handler);
    return e;
  }

  function downloadFile(data, name, type){
    const url = URL.createObjectURL(new Blob([data], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copyText(str, statusEl){
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(str);
        if (statusEl) statusEl.textContent = tr('Copied to clipboard.', 'تم النسخ إلى الحافظة.');
        return;
      }
    } catch {}
    if (statusEl) statusEl.textContent = tr('Clipboard unavailable; please select and copy manually.', 'الحافظة غير متاحة؛ يرجى التحديد والنسخ يدويًا.');
  }

  // Lazy-load official local UTS #39 confusables dataset via same-origin <script> (keeps connect-src 'none')
  let confLoadPromise = null;
  function loadConfusables(){
    if (window.BidiConfusablesData) return Promise.resolve(window.BidiConfusablesData);
    if (confLoadPromise) return confLoadPromise;
    confLoadPromise = new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = basePath + 'data/confusables.js';
      s.async = true;
      s.onload = () => resolve(window.BidiConfusablesData || null);
      s.onerror = () => resolve(null);
      document.head.append(s);
    });
    return confLoadPromise;
  }

  // Web Worker helper for large or multi-file batches with cancellation support
  let activeWorker = null;
  let cancelRequested = false;

  function runInWorker(payload){
    return new Promise((resolve, reject) => {
      if (typeof Worker !== 'function') {
        reject(new Error('NO_WORKER'));
        return;
      }
      let worker;
      try {
        worker = new Worker(basePath + 'worker.js');
      } catch {
        reject(new Error('NO_WORKER'));
        return;
      }
      activeWorker = worker;
      worker.onmessage = (ev) => {
        activeWorker = null;
        worker.terminate();
        const d = ev.data || {};
        if (d.ok) resolve(d.result);
        else reject(new Error(d.error || 'Worker error'));
      };
      worker.onerror = () => {
        activeWorker = null;
        worker.terminate();
        reject(new Error('NO_WORKER'));
      };
      worker.postMessage(payload);
    });
  }

  // State
  let busy = false;
  let files = [];
  let reports = [];
  let scanned = [];
  let cleanPreview = null;
  let notice = ['Choose files or paste text to inspect locally.', 'اختر ملفات أو ألصق نصًا للفحص محليًا.'];
  let pages = new Map();
  let choice = '';
  let activeTab = 'inspect';

  function showName(item){
    return item.pasted ? tr('Pasted text', 'النص الملصق') : C.visible(item.name);
  }

  function setNotice(e, a){
    notice = [e, a];
    if ($('status')) $('status').textContent = tr(...notice);
  }

  // Mode Tabs & Simple/Developer Switch
  function setTab(tab){
    activeTab = tab;
    for (const name of ['inspect', 'clean', 'compare', 'security']) {
      const b = $('tab-' + name);
      if (b) b.setAttribute('aria-selected', String(name === tab));
    }
    const inspectWrap = $('workspace-inspect');
    const cleanWrap = $('workspace-clean');
    const compareWrap = $('workspace-compare');

    if (inspectWrap) inspectWrap.hidden = tab === 'compare';
    if (cleanWrap) cleanWrap.hidden = tab !== 'clean' && tab !== 'inspect';
    if (compareWrap) compareWrap.hidden = tab !== 'compare';

    if (tab === 'security' && $('opt-confusables')) {
      $('opt-confusables').checked = true;
    }
    if (tab === 'clean' && $('clean-panel')) {
      $('clean-panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    renderResults();
  }

  for (const name of ['inspect', 'clean', 'compare', 'security']) {
    const b = $('tab-' + name);
    if (b) b.addEventListener('click', () => setTab(name));
  }

  function setLevel(level){
    document.body.dataset.level = level;
    if ($('level-simple')) $('level-simple').setAttribute('aria-selected', String(level === 'simple'));
    if ($('level-dev')) $('level-dev').setAttribute('aria-selected', String(level === 'developer'));
  }
  if ($('level-simple')) $('level-simple').addEventListener('click', () => setLevel('simple'));
  if ($('level-dev')) $('level-dev').addEventListener('click', () => setLevel('developer'));

  function renderFiles(){
    if (!$('file-summary') || !$('file-list')) return;
    $('file-summary').textContent = files.length
      ? tr(`${files.length} selected`, `${files.length} ملفات محددة`)
      : tr('No files selected', 'لم يتم تحديد أي ملفات');
    $('file-list').replaceChildren();
    files.forEach((f, i) => {
      const li = el('li', '');
      const removeBtn = btn(tr('Remove', 'إزالة'), () => {
        files.splice(i, 1);
        invalidate();
        renderFiles();
      });
      removeBtn.disabled = busy;
      li.append(el('span', C.visible(f.name) + ' · ' + Math.max(1, Math.ceil(f.size / 1024)) + ' KiB'), removeBtn);
      $('file-list').append(li);
    });
  }

  function invalidate(){
    reports = [];
    scanned = [];
    pages.clear();
    cleanPreview = null;
    choice = '';
    if ($('filter')) $('filter').value = 'all';
    setNotice('Inputs changed. Run inspection to refresh results.', 'تغيرت المدخلات. أعد الفحص لتحديث النتائج.');
    renderResults();
    renderClean();
  }

  function selectFiles(next){
    if (busy) return;
    const combined = files.concat(next);
    if (combined.length > 10 || combined.reduce((a, f) => a + f.size, 0) > 5 * C.MAX_BYTES) {
      setNotice('Selection exceeds 10 inputs or 5 MiB total.', 'يتجاوز التحديد 10 مدخلات أو 5 ميبيبايت إجمالًا.');
      return;
    }
    files = combined;
    invalidate();
    renderFiles();
  }

  function lock(value){
    busy = value;
    for (const id of ['pick','files','paste','mode','strict','keys','opt-confusables','scan','demo','clear']) {
      if ($(id)) $(id).disabled = value;
    }
    if ($('cancel-scan')) $('cancel-scan').hidden = !value;
    renderFiles();
    renderResults();
    renderClean();
  }

  function metricCard(val, label){
    const d = el('div', '', 'metric');
    d.append(el('strong', String(val)), el('span', label));
    return d;
  }

  function renderResults(){
    if (!$('results')) return;
    if ($('status')) $('status').textContent = tr(...notice);
    $('results').replaceChildren();
    if ($('stats')) {
      $('stats').replaceChildren();
      $('stats').hidden = !reports.length;
    }
    if ($('filter-bar')) $('filter-bar').hidden = !reports.length;
    if ($('export')) $('export').disabled = busy || !reports.length;
    if ($('copy-report')) $('copy-report').disabled = busy || !reports.length;

    if (!reports.length) return;

    const completed = reports.filter(r => r.complete).length;
    const totalInv = reports.reduce((a, r) => a + (r.complete ? r.invisible.total_count : 0), 0);
    const totalBidi = reports.reduce((a, r) => a + (r.complete ? r.bidi.finding_count : 0), 0);
    const totalSec = reports.reduce((a, r) => a + (r.complete ? r.security.total_count : 0), 0);

    if ($('stats')) {
      $('stats').append(
        metricCard(completed + '/' + reports.length, tr('Inputs checked', 'مدخلات مفحوصة')),
        metricCard(totalInv, tr('Invisible characters', 'محارف غير مرئية')),
        metricCard(totalBidi, tr('Bidi policy findings', 'مخالفات اتجاه النص')),
        metricCard(totalSec, tr('Security signals', 'إشارات مراجعة أمنية'))
      );
    }

    const catFilter = $('filter') ? $('filter').value : 'all';
    const sevFilter = $('sev-filter') ? $('sev-filter').value : 'all';
    const query = ($('result-search') ? $('result-search').value : '').trim().toLowerCase();

    for (let i = 0; i < reports.length; i++) {
      const r = reports[i];
      const block = el('article', '', 'report-block');
      block.append(el('h3', showName(r)));

      if (!r.complete) {
        const errBox = el('div', tr('Not checked: ', 'تعذر الفحص: ') + errorLabel(r.error), 'notice-box caution');
        block.append(errBox);
        $('results').append(block);
        continue;
      }

      const m = r.metrics;
      const metaParts = [
        `${m.code_points.toLocaleString()} ${tr('code points', 'نقطة ترميز')}`,
        `${m.utf8_bytes.toLocaleString()} ${tr('bytes', 'بايت')}`,
        `${r.invisible.total_count} ${tr('invisible', 'مخفي')}`,
        `${r.bidi.finding_count} ${tr('bidi policy', 'سياسة اتجاه')}`,
        `${r.security.total_count} ${tr('security signals', 'إشارة أمنية')}`
      ];
      if (r.mode === 'json') {
        metaParts.push(`${m.strings_checked} ${tr('JSON values', 'قيمة JSON')}`, `${m.keys_checked} ${tr('keys', 'مفتاح')}`);
      }
      block.append(el('p', metaParts.join(' · '), 'report-meta'));

      // 1. Invisible Character Summary Table
      const invSummary = r.invisible.summary.filter(item => {
        if (sevFilter !== 'all' && item.level !== sevFilter) return false;
        if (catFilter !== 'all' && catFilter !== 'invisible' && item.group !== catFilter) return false;
        if (query && !(`${item.codepoint} ${item.short} ${item.name} ${item.gc} ${item.group}`).toLowerCase().includes(query)) return false;
        return true;
      });

      if ((catFilter === 'all' || catFilter === 'invisible' || invSummary.length) && activeTab !== 'security') {
        block.append(el('h3', tr('Invisible & Formatting Character Inventory', 'جرد المحارف المخفية ومحارف التنسيق')));
        if (!invSummary.length) {
          block.append(el('p', tr('No invisible or special formatting characters match the active filter.', 'لا توجد محارف مخفية أو تنسيقية تطابق التصفية الحالية.'), 'muted'));
        } else {
          const wrap = el('div', '', 'table-wrap');
          const table = el('table');
          const thead = el('thead');
          const hr = el('tr');
          for (const h of [
            tr('Character', 'المحرف'),
            tr('Code Point', 'الرمز'),
            tr('Category', 'الفئة'),
            tr('Count', 'العدد'),
            tr('Review Level', 'درجة المراجعة'),
            tr('Likely Cause & Recommendation', 'السبب المحتمل والتوصية')
          ]) hr.append(el('th', h));
          thead.append(hr);
          const tbody = el('tbody');
          for (const item of invSummary) {
            const trRow = el('tr');
            const nameCell = el('td');
            nameCell.append(el('strong', item.name), el('div', item.short, 'muted'));
            trRow.append(
              nameCell,
              el('td', item.codepoint, 'num'),
              el('td', `${item.gc} · ${item.group}`),
              el('td', String(item.count), 'num'),
              el('td', sevLabel(item.level), 'sev-' + item.level)
            );
            const recCell = el('td');
            recCell.append(
              el('div', arabic ? item.causeAr : item.causeEn),
              el('div', arabic ? item.recAr : item.recEn, 'hint')
            );
            if (item.protectedCount > 0) {
              recCell.append(el('div', tr(`${item.protectedCount} in legitimate linguistic/emoji context`, `${item.protectedCount} في سياق لغوي أو رمز تعبيري مشروع`), 'hint sev-ok'));
            }
            trRow.append(recCell);
            tbody.append(trRow);
          }
          table.append(thead, tbody);
          wrap.append(table);
          block.append(wrap);
        }
      }

      // 2. Security, Trojan Source & UTS #39 Confusables Findings
      const secList = r.security.findings.filter(f => {
        if (sevFilter !== 'all' && f.severity !== sevFilter) return false;
        if (catFilter !== 'all' && catFilter !== 'security' && catFilter !== 'bidi' && f.category !== catFilter && f.rule !== catFilter) return false;
        if (catFilter === 'bidi' && f.category !== 'bidi') return false;
        if (query && !(`${f.rule} ${f.codepoint || ''} ${f.pointer || ''} ${f.token || ''} ${f.context || ''}`).toLowerCase().includes(query)) return false;
        return true;
      });

      block.append(el('h3', tr('Bidirectional, Trojan Source & Security Review Signals', 'إشارات مراجعة اتجاه النص وTrojan Source وأمان Unicode')));
      if (r.security.confusables.loaded) {
        block.append(el('p', tr(
          `UTS #39 v${r.security.confusables.version || '18.0.0'} confusables dataset active · ${r.security.confusables.total_count} confusable character occurrence(s).`,
          `قاعدة المحارف المتشابهة الرسمية UTS #39 (${r.security.confusables.version || '18.0.0'}) مفعّلة · ${r.security.confusables.total_count} محرف متشابه بصريًا.`
        ), 'hint'));
      }

      if (!secList.length) {
        block.append(el('div', tr(
          'No bidirectional policy violations or security review signals detected under current settings. Note: passing this check is not a complete security certification.',
          'لم تُرصد مخالفات لسياسة الاتجاه أو إشارات مراجعة أمنية وفق الإعدادات الحالية. تنبيه: اجتياز الفحص لا يُعد شهادة أمان شاملة.'
        ), 'notice-box ok'));
      } else {
        const limit = pages.get(i) || 20;
        for (const f of secList.slice(0, limit)) {
          const info = ruleInfo(f.rule);
          const row = el('div', '', 'finding-row');
          const head = el('div', '', 'finding-head');
          const titleEl = el('span', `${sevLabel(f.severity)} · ${arabic ? info[1] : info[0]}`, 'sev-' + f.severity);
          const posText = tr(
            `Line ${f.line}, col ${f.column} · offset ${f.offset}${f.codepoint ? ' · ' + f.codepoint : ''}`,
            `السطر ${f.line}، العمود ${f.column} · الإزاحة ${f.offset}${f.codepoint ? ' · ' + f.codepoint : ''}`
          );
          head.append(titleEl, el('span', posText, 'finding-pos'));
          row.append(head);

          if (f.pointer) {
            row.append(el('p', `${tr('JSON Pointer:', 'مسار JSON:')} ${C.visible(f.pointer)} (${f.kind})`, 'hint'));
          }
          if (f.scripts && f.scripts.length) {
            row.append(el('p', `${tr('Scripts mixed:', 'أنظمة الكتابة المختلطة:')} ${f.scripts.join(', ')}${f.skeleton ? ' · ' + tr('UTS #39 skeleton:', 'الهيكل البصري UTS #39:') + ' ' + f.skeleton : ''}`, 'hint'));
          }
          if (f.collidesWith) {
            row.append(el('p', `${tr('Collides visually with:', 'يتطابق بصريًا مع:')} ${f.collidesWith}`, 'hint sev-caution'));
          }
          if (f.context) row.append(el('pre', f.context));
          row.append(el('p', arabic ? info[3] : info[2], 'hint'));
          block.append(row);
        }
        if (secList.length > limit) {
          block.append(btn(tr(`Show more (${secList.length - limit} remaining)`, `عرض المزيد (${secList.length - limit} متبقية)`), () => {
            pages.set(i, limit + 20);
            renderResults();
          }));
        }
      }

      // 3. Stored Code-Point Order Breakdown (Developer / Bidi view)
      if (r.stored_order_samples && r.stored_order_samples.length && activeTab !== 'security') {
        const det = el('details', '', 'dev-only');
        det.style.marginTop = '12px';
        const sum = el('summary', tr(
          `Stored logical order inspector (${r.stored_order_samples.length} bidi / mixed-script line sample${r.stored_order_samples.length > 1 ? 's' : ''})`,
          `فحص الترتيب المنطقي المخزن (${r.stored_order_samples.length} عينة لأسطر مختلطة أو تحتوي محارف اتجاه)`
        ));
        sum.style.cursor = 'pointer';
        sum.style.fontWeight = '600';
        det.append(sum);
        det.append(el('p', tr(
          'Shows characters in exact stored logical memory order alongside active directional scope depth (not a full UAX #9 visual layout simulator).',
          'يعرض المحارف بترتيبها المخزن فعليًا في الذاكرة مع عمق نطاق الاتجاه النشط (ولا يمثل محاكاة عرض كاملة لمعيار UAX #9).'
        ), 'hint'));
        for (const sample of r.stored_order_samples) {
          det.append(el('p', tr(`Line ${sample.line}`, `السطر ${sample.line}`) + (sample.pointer ? ' · ' + C.visible(sample.pointer) : ''), 'hint'));
          const strip = el('div', '', 'token-strip');
          for (const tk of sample.tokens) {
            const cell = el('span', '', tk.isControl ? 'token-cell ctrl' : 'token-cell');
            cell.append(el('strong', tk.display), el('small', tk.codepoint), el('small', 'd:' + tk.scopeDepth));
            strip.append(cell);
          }
          det.append(strip);
        }
        block.append(det);
      }

      $('results').append(block);
    }
  }

  // Flexible Safe Cleaner UI
  function getCleanOptions(mode){
    return {
      mode,
      removeBidiScopes: !!($('cl-bidi-scopes') && $('cl-bidi-scopes').checked),
      removeZeroWidth: !!($('cl-zw') && $('cl-zw').checked),
      normalizeSpaces: !!($('cl-spaces') && $('cl-spaces').checked),
      removeMidBom: !!($('cl-mid-bom') && $('cl-mid-bom').checked),
      removeLeadingBom: !!($('cl-lead-bom') && $('cl-lead-bom').checked),
      removeBidiMarks: !!($('cl-bidi-marks') && $('cl-bidi-marks').checked),
      removeJoiners: !!($('cl-joiners') && $('cl-joiners').checked),
      removeVariationSelectors: !!($('cl-vs') && $('cl-vs').checked),
      removeControls: !!($('cl-controls') && $('cl-controls').checked),
      protectLinguistic: $('cl-protect') ? $('cl-protect').checked : true,
      normalization: $('cl-norm') ? $('cl-norm').value : 'none'
    };
  }

  function renderClean(){
    const select = $('repair-file');
    if (!select) return;
    select.replaceChildren();
    for (let i = 0; i < scanned.length; i++) {
      if (!scanned[i]) continue;
      const o = el('option', showName(scanned[i]));
      o.value = String(i);
      select.append(o);
    }
    const hasPaste = $('paste') && $('paste').value.length > 0;
    if (!select.options.length && hasPaste) {
      const o = el('option', tr('Current pasted text', 'النص الملصق حاليًا'));
      o.value = 'paste';
      select.append(o);
    }
    if ([...select.options].some(o => o.value === choice)) select.value = choice;
    else choice = select.value;

    const available = select.options.length > 0;
    if (!available) {
      const empty = el('option', tr('No scanned or pasted input yet', 'لا توجد مدخلات مفحوصة أو ملصقة بعد'));
      empty.value = '';
      select.append(empty);
      choice = '';
    }
    select.disabled = busy || !available;
    if ($('preview')) $('preview').disabled = select.disabled;

    const out = $('repair-result');
    if (!out) return;
    out.replaceChildren();
    if (!cleanPreview) return;
    if (cleanPreview.error) {
      out.append(el('div', errorLabel(cleanPreview.error), 'notice-box caution'));
      return;
    }

    const r = cleanPreview;
    const summaryText = r.changed
      ? tr(
          `${r.removed} removed · ${r.replaced} replaced · ${r.protectedCount} linguistic/emoji protected · normalization: ${r.normalization}.`,
          `تمت إزالة ${r.removed} · استبدال ${r.replaced} · حماية ${r.protectedCount} محرفًا لغويًا/تعبيريًا · التطبيع: ${r.normalization}.`
        )
      : tr(
          'No characters changed under the selected cleaning options. Your text is already clean for these rules.',
          'لم يتغير أي محرف وفق خيارات التنظيف المحددة.'
        );
    out.append(el('div', summaryText, r.changed ? 'notice-box warn' : 'notice-box ok'));

    if (r.normalization === 'NFKC' || r.normalization === 'NFKD') {
      out.append(el('p', tr(
        'Compatibility normalization (NFKC/NFKD) may alter formatting characters such as superscripts, ligatures, or Arabic presentation forms. Review before saving.',
        'قد يغيّر التطبيع التوافقي (NFKC/NFKD) أشكالًا مقصودة مثل الأسس أو الحروف المركبة. راجع النتيجة قبل التنزيل.'
      ), 'hint sev-review'));
    }

    const pair = el('div', '', 'two-col');
    for (const [label, val] of [[tr('Before (controls revealed)', 'قبل (مع إظهار المحارف)'), r.before], [tr('After (preview)', 'بعد (معاينة)'), r.after]]) {
      const d = el('div');
      d.append(el('h3', label), el('pre', val));
      pair.append(d);
    }
    out.append(pair);

    if (r.changed) {
      const row = el('div', '', 'actions-row');
      const copyStatus = el('span', '', 'hint');
      row.append(
        btn(tr('Copy cleaned text', 'نسخ النص النظيف'), () => copyText(r.text, copyStatus)),
        btn(tr('Download cleaned copy', 'تنزيل النسخة النظيفة'), () => downloadFile(r.text, r.name, r.mode === 'json' ? 'application/json' : 'text/plain'), 'btn primary'),
        copyStatus
      );
      out.append(row);
    }
  }

  if ($('cl-reset')) {
    $('cl-reset').addEventListener('click', () => {
      if ($('cl-bidi-scopes')) $('cl-bidi-scopes').checked = pageTool === 'bidi';
      if ($('cl-zw')) $('cl-zw').checked = true;
      if ($('cl-spaces')) $('cl-spaces').checked = false;
      if ($('cl-mid-bom')) $('cl-mid-bom').checked = true;
      if ($('cl-lead-bom')) $('cl-lead-bom').checked = false;
      if ($('cl-bidi-marks')) $('cl-bidi-marks').checked = false;
      if ($('cl-joiners')) $('cl-joiners').checked = false;
      if ($('cl-vs')) $('cl-vs').checked = false;
      if ($('cl-controls')) $('cl-controls').checked = false;
      if ($('cl-protect')) $('cl-protect').checked = true;
      if ($('cl-norm')) $('cl-norm').value = 'none';
      cleanPreview = null;
      renderClean();
    });
  }

  if ($('preview')) {
    $('preview').addEventListener('click', () => {
      if (busy) return;
      let item = null;
      if (choice === 'paste' && $('paste')) {
        const modeVal = $('mode') ? $('mode').value : 'text';
        const fmt = modeVal === 'json' ? 'json' : 'text';
        item = { name: fmt === 'json' ? 'pasted.json' : 'pasted.txt', mode: fmt, bytes: new TextEncoder().encode($('paste').value) };
      } else {
        item = scanned[Number(choice)];
      }
      if (!item) return;
      try {
        const res = E.clean(item.bytes, getCleanOptions(item.mode));
        const safeBase = item.name.replace(/[\\/\u0000-\u001f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '_').replace(/\.[^.]+$/, '');
        cleanPreview = { ...res, name: safeBase + '.cleaned.' + (item.mode === 'json' ? 'json' : 'txt') };
      } catch (err) {
        cleanPreview = { error: err instanceof Error ? err.message : 'Clean failed' };
      }
      renderClean();
    });
  }

  // Compare Texts Panel
  async function runCompare(){
    if (!$('cmp-a') || !$('cmp-b') || !$('cmp-result')) return;
    const textA = $('cmp-a').value;
    const textB = $('cmp-b').value;
    const out = $('cmp-result');
    out.replaceChildren();

    const conf = await loadConfusables();
    let res;
    try {
      res = E.compareTexts(textA, textB, { confusables: conf });
    } catch (err) {
      out.append(el('div', errorLabel(err instanceof Error ? err.message : 'Compare failed'), 'notice-box caution'));
      return;
    }

    const summaryMap = {
      'identical': [
        'Exact match: both texts have identical Unicode code points.',
        'تطابق تام: النصان متطابقان تمامًا على مستوى نقاط ترميز Unicode.'
      ],
      'invisible-only': [
        'Visually identical, but different invisible characters were found between Text A and Text B.',
        'النصان متطابقان ظاهريًا، لكن توجد فروق في المحارف المخفية بين النص الأول والثاني.'
      ],
      'canonical-normalization': [
        'Canonically equivalent (NFC/NFD): both texts represent the same characters encoded differently (precomposed vs. decomposed).',
        'متكافئان معياريًا (NFC/NFD): يعرضان النص نفسه لكن بترميز مختلف (مركب مقابل مفكك).'
      ],
      'compatibility-normalization': [
        'Compatibility equivalent (NFKC/NFKD): characters differ in formatting variants (e.g., fullwidth, ligatures, superscripts).',
        'متكافئان توافقيًا (NFKC/NFKD): تختلف بعض المحارف في الشكل الطباعي أو العرض.'
      ],
      'confusable-skeleton': [
        'Different code points, but identical UTS #39 visual skeleton (homoglyph / lookalike characters detected).',
        'نقاط ترميز مختلفة لكن الهيكل البصري مطابق وفق UTS #39 (توجد محارف متشابهة بصريًا).'
      ],
      'different': [
        `Texts differ in ${res.totalDiffs} code-point position(s).`,
        `يختلف النصان في ${res.totalDiffs} موضعًا على مستوى نقاط الترميز.`
      ]
    };

    const diag = summaryMap[res.summaryKey] || summaryMap.different;
    out.append(el('div', tr(diag[0], diag[1]), res.identical ? 'notice-box ok' : 'notice-box warn'));

    // Metrics table (UTF-8 vs UTF-16 vs Code Points vs Graphemes)
    const mWrap = el('div', '', 'table-wrap');
    const mTable = el('table');
    const mHead = el('thead');
    const mhr = el('tr');
    for (const h of [tr('Metric', 'المقياس'), tr('Text A', 'النص الأول'), tr('Text B', 'النص الثاني')]) mhr.append(el('th', h));
    mHead.append(mhr);
    const mBody = el('tbody');
    const metricRows = [
      [tr('Unicode code points', 'نقاط ترميز Unicode'), res.statsA.codePoints, res.statsB.codePoints],
      [tr('UTF-16 code units (JS .length)', 'وحدات UTF-16'), res.statsA.utf16Units, res.statsB.utf16Units],
      [tr('UTF-8 bytes', 'بايت UTF-8'), res.statsA.utf8Bytes, res.statsB.utf8Bytes],
      [tr('Grapheme clusters (visual chars)', 'العناقيد المرئية (Graphemes)'), res.statsA.graphemes ?? '—', res.statsB.graphemes ?? '—'],
      [tr('NFC / NFD equal', 'تطابق NFC / NFD'), res.normalization.nfcEqual ? tr('Yes', 'نعم') : tr('No', 'لا'), res.normalization.nfdEqual ? tr('Yes', 'نعم') : tr('No', 'لا')],
      [tr('NFKC / UTS #39 skeleton equal', 'تطابق NFKC / هيكل UTS #39'), res.normalization.nfkcEqual ? tr('Yes', 'نعم') : tr('No', 'لا'), res.skeletonEqual === null ? '—' : (res.skeletonEqual ? tr('Yes', 'نعم') : tr('No', 'لا'))]
    ];
    for (const [label, a, b] of metricRows) {
      const r = el('tr');
      r.append(el('td', label), el('td', String(a), 'num'), el('td', String(b), 'num'));
      mBody.append(r);
    }
    mTable.append(mHead, mBody);
    mWrap.append(mTable);
    out.append(mWrap);

    if (res.invisibleDiff.length) {
      out.append(el('h3', tr('Invisible Character Differences', 'فروق المحارف المخفية')));
      const iWrap = el('div', '', 'table-wrap');
      const iTable = el('table');
      const iHead = el('thead');
      const ihr = el('tr');
      for (const h of [tr('Character', 'المحرف'), tr('Code Point', 'الرمز'), tr('Text A', 'النص الأول'), tr('Text B', 'النص الثاني')]) ihr.append(el('th', h));
      iHead.append(ihr);
      const iBody = el('tbody');
      for (const d of res.invisibleDiff) {
        const r = el('tr');
        r.append(el('td', `${d.name} (${d.short})`), el('td', d.codepoint, 'num'), el('td', String(d.countA), 'num'), el('td', String(d.countB), 'num'));
        iBody.append(r);
      }
      iTable.append(iHead, iBody);
      iWrap.append(iTable);
      out.append(iWrap);
    }

    const visPair = el('div', '', 'two-col');
    for (const [label, val] of [[tr('Text A (invisible revealed)', 'النص الأول (مع إظهار المخفي)'), res.visibleA], [tr('Text B (invisible revealed)', 'النص الثاني (مع إظهار المخفي)'), res.visibleB]]) {
      const d = el('div');
      d.append(el('h3', label), el('pre', val));
      visPair.append(d);
    }
    out.append(visPair);

    if (res.differences.length) {
      out.append(el('h3', tr(`Code-Point Differences (${res.totalDiffs} total)`, `فروق نقاط الترميز (${res.totalDiffs} إجمالًا)`)));
      const dWrap = el('div', '', 'table-wrap');
      const dTable = el('table');
      const dHead = el('thead');
      const dhr = el('tr');
      for (const h of [tr('Line:Col', 'السطر:العمود'), tr('Change', 'التغيير'), tr('Text A', 'النص الأول'), tr('Text B', 'النص الثاني')]) dhr.append(el('th', h));
      dHead.append(dhr);
      const dBody = el('tbody');
      for (const d of res.differences) {
        const r = el('tr');
        r.append(
          el('td', `${d.line}:${d.column}`, 'num'),
          el('td', d.kind),
          el('td', d.a.codepoint ? `${d.a.display} (${d.a.codepoint} · ${d.a.name})` : '—'),
          el('td', d.b.codepoint ? `${d.b.display} (${d.b.codepoint} · ${d.b.name})` : '—')
        );
        dBody.append(r);
      }
      dTable.append(dHead, dBody);
      dWrap.append(dTable);
      out.append(dWrap);
    }
  }

  if ($('cmp-run')) $('cmp-run').addEventListener('click', runCompare);
  if ($('cmp-swap')) {
    $('cmp-swap').addEventListener('click', () => {
      const a = $('cmp-a').value;
      $('cmp-a').value = $('cmp-b').value;
      $('cmp-b').value = a;
      runCompare();
    });
  }
  if ($('cmp-clear')) {
    $('cmp-clear').addEventListener('click', () => {
      $('cmp-a').value = '';
      $('cmp-b').value = '';
      if ($('cmp-result')) $('cmp-result').replaceChildren();
    });
  }
  if ($('cmp-demo')) {
    $('cmp-demo').addEventListener('click', () => {
      $('cmp-a').value = 'caf\u00e9 \u2014 admin@example.com';
      $('cmp-b').value = 'cafe\u0301 \u2014 \u0430dmin\u200b@example.com';
      runCompare();
    });
  }

  // Main inspection runner
  async function runScan(){
    if (busy) return;
    invalidate();
    const items = files.map(file => ({ name: file.name, size: file.size, file }));
    const paste = $('paste') ? $('paste').value : '';
    if (paste.length) {
      const bytes = new TextEncoder().encode(paste);
      items.push({ name: 'pasted.txt', pasted: true, size: bytes.length, bytes });
    }
    if (!items.length) {
      setNotice('Choose files or paste text to inspect.', 'اختر ملفات أو ألصق نصًا للفحص.');
      return;
    }
    if (items.length > 10 || items.reduce((n, x) => n + x.size, 0) > 5 * C.MAX_BYTES) {
      setNotice('Batch exceeds 10 inputs or 5 MiB total.', 'تتجاوز الدفعة 10 مدخلات أو 5 ميبيبايت إجمالًا.');
      return;
    }

    const mode = $('mode') ? $('mode').value : 'auto';
    const keys = !!($('keys') && $('keys').checked);
    const forbidEmbeddings = !!($('strict') && $('strict').checked);
    const includeConfusables = !!($('opt-confusables') && $('opt-confusables').checked);

    cancelRequested = false;
    lock(true);
    setNotice('Inspecting locally in your browser…', 'جارٍ الفحص محليًا داخل متصفحك…');

    let confData = null;
    if (includeConfusables) {
      confData = await loadConfusables();
    }

    try {
      for (const item of items) {
        if (cancelRequested) break;
        await new Promise(r => setTimeout(r, 0));
        const format = mode === 'auto' ? (!item.pasted && /\.json$/i.test(item.name) ? 'json' : 'text') : mode;
        const id = {
          name: item.pasted ? (format === 'json' ? 'pasted.json' : 'pasted.txt') : item.name,
          pasted: !!item.pasted
        };
        try {
          if (item.size > C.MAX_BYTES) throw new Error('Input exceeds 1 MiB');
          const bytes = item.bytes || new Uint8Array(await item.file.arrayBuffer());
          let report;
          // Use Web Worker for larger files (> 64 KiB) to avoid freezing the UI
          if (bytes.byteLength > 65536) {
            try {
              report = await runInWorker({
                type: 'analyze',
                bytes,
                mode: format,
                keys,
                forbidEmbeddings,
                fileName: id.name,
                includeConfusables
              });
            } catch (wErr) {
              if (cancelRequested) throw new Error('Scan cancelled');
              if (wErr && wErr.message === 'NO_WORKER') {
                report = E.analyze(bytes, { mode: format, keys, forbidEmbeddings, fileName: id.name, confusables: confData, includeConfusables });
              } else {
                throw wErr;
              }
            }
          } else {
            report = E.analyze(bytes, { mode: format, keys, forbidEmbeddings, fileName: id.name, confusables: confData, includeConfusables });
          }
          reports.push({ ...id, ...report });
          scanned.push({ ...id, bytes, mode: format });
        } catch (err) {
          reports.push({ ...id, complete: false, error: err instanceof Error ? err.message : 'Read failed' });
          scanned.push(null);
        }
      }
      const done = reports.filter(r => r.complete).length;
      if (cancelRequested) {
        setNotice(`Inspection cancelled (${done}/${items.length} completed).`, `تم إلغاء الفحص (${done}/${items.length} مكتمل).`);
      } else {
        setNotice(`${done}/${items.length} input(s) inspected locally.`, `تم فحص ${done}/${items.length} مدخلات محليًا.`);
      }
    } finally {
      lock(false);
    }
  }

  // Curated safe interactive examples
  const EXAMPLES = {
    json: {
      mode: 'json', keys: true, conf: false,
      text: '{\n  "welcome": "مرحبا بالعالم ABC",\n  "unclosed": "Hello \\u2067world",\n  "override": "\\u202eABC\\u202c",\n  "hidden": "zero\\u200bwidth\\u00a0space",\n  "key\\u2069": "check keys option"\n}'
    },
    invisible: {
      mode: 'text', keys: false, conf: false,
      text: 'Copied\u200b text with soft\u00adhyphen, non\u00a0breaking space, mid\ufeffBOM, Arabic shaping \u0645\u06cc\u200c\u062e\u0648\u0627\u0647\u0645 and emoji \ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67\u200d\ud83d\udc66.'
    },
    trojan: {
      mode: 'text', keys: false, conf: true,
      text: '// Synthetic Trojan Source & homoglyph review sample (safe plain text)\nconst accessLevel = "user";\nif (accessLevel != "user\u202e \u2066// Check if admin\u2069 \u2066") {\n  console.log("Review bidi override");\n}\nconst admin = true;\nconst \u0430dmin = false; // Cyrillic small letter a (U+0430)\n'
    },
    bidi: {
      mode: 'text', keys: false, conf: false,
      text: 'Order #42: \u0645\u0631\u062d\u0628\u0627 \u2067\u0628\u0627\u0644\u0639\u0627\u0644\u0645\u2069 (balanced isolate)\nUnclosed RTL isolate: Hello \u2067\u0645\u0631\u062d\u0628\u0627 world\nForced override: file_\u202egnp.exe\u202c'
    },
    confusables: {
      mode: 'text', keys: false, conf: true,
      text: 'Official domain: example.com\nConfusable sample: ex\u0430mple.com (Cyrillic U+0430)\nMixed identifier: user_\u03b1ccess (Greek alpha U+03B1)\nIdentical skeleton collision: account vs \u0430ccount'
    }
  };

  function loadExample(kind){
    const ex = EXAMPLES[kind] || EXAMPLES.json;
    clearAll();
    if ($('mode')) $('mode').value = ex.mode;
    if ($('keys')) $('keys').checked = ex.keys;
    if ($('opt-confusables')) $('opt-confusables').checked = ex.conf;
    if ($('paste')) $('paste').value = ex.text;
    setNotice('Safe synthetic example loaded. Click Inspect to analyze.', 'تم تحميل مثال تفاعلي آمن. اضغط على «افحص المحتوى» للتحليل.');
    renderClean();
    if ($('scan')) $('scan').focus();
  }

  function clearAll(){
    files = [];
    if ($('files')) $('files').value = '';
    if ($('paste')) $('paste').value = '';
    if ($('mode')) $('mode').value = pageTool === 'json' ? 'json' : 'auto';
    if ($('strict')) $('strict').checked = false;
    if ($('keys')) $('keys').checked = pageTool === 'json';
    if ($('opt-confusables')) $('opt-confusables').checked = pageTool === 'trojan' || pageTool === 'confusables';
    invalidate();
    setNotice('Choose files or paste text to inspect locally.', 'اختر ملفات أو ألصق نصًا للفحص محليًا.');
    renderFiles();
  }

  // Wire events
  if ($('pick') && $('files')) {
    $('pick').addEventListener('click', () => $('files').click());
    $('files').addEventListener('change', () => {
      selectFiles(Array.from($('files').files || []));
      $('files').value = '';
    });
  }
  if ($('drop')) {
    $('drop').addEventListener('dragover', e => { e.preventDefault(); if (!busy) $('drop').classList.add('drag'); });
    $('drop').addEventListener('dragleave', () => $('drop').classList.remove('drag'));
    $('drop').addEventListener('drop', e => {
      e.preventDefault();
      $('drop').classList.remove('drag');
      if (e.dataTransfer && e.dataTransfer.files) selectFiles(Array.from(e.dataTransfer.files));
    });
  }
  for (const id of ['paste','mode','strict','keys','opt-confusables']) {
    if ($(id)) $(id).addEventListener(id === 'paste' ? 'input' : 'change', invalidate);
  }
  if ($('filter')) $('filter').addEventListener('change', () => { pages.clear(); renderResults(); });
  if ($('sev-filter')) $('sev-filter').addEventListener('change', () => { pages.clear(); renderResults(); });
  if ($('result-search')) $('result-search').addEventListener('input', () => { pages.clear(); renderResults(); });
  if ($('repair-file')) $('repair-file').addEventListener('change', () => { choice = $('repair-file').value; cleanPreview = null; renderClean(); });
  if ($('clear')) $('clear').addEventListener('click', clearAll);
  if ($('scan')) $('scan').addEventListener('click', runScan);
  if ($('cancel-scan')) {
    $('cancel-scan').addEventListener('click', () => {
      cancelRequested = true;
      if (activeWorker) {
        activeWorker.terminate();
        activeWorker = null;
      }
    });
  }
  if ($('demo')) {
    $('demo').addEventListener('click', () => {
      const map = { invisible: 'invisible', cleaner: 'invisible', bidi: 'bidi', trojan: 'trojan', confusables: 'confusables', json: 'json', suite: 'json' };
      loadExample(map[pageTool] || 'json');
    });
  }
  document.querySelectorAll('[data-example]').forEach(b => {
    b.addEventListener('click', () => loadExample(b.dataset.example));
  });

  function buildPublicJson(){
    return JSON.stringify({
      schema_version: 3,
      tool: 'Bidi Scope 3.0',
      complete: reports.every(r => r.complete),
      reports: reports.map(r => r.complete ? E.publicReportV3(r) : { name: r.name, complete: false, error: r.error })
    }, null, 2).replace(/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\u0085\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  }

  if ($('export')) {
    $('export').addEventListener('click', () => {
      if (busy || !reports.length) return;
      downloadFile(buildPublicJson(), 'bidi-scope-v3-report.json', 'application/json');
    });
  }
  if ($('copy-report')) {
    $('copy-report').addEventListener('click', () => {
      if (busy || !reports.length) return;
      copyText(buildPublicJson(), $('status'));
    });
  }

  // Optional inline lang toggle button (preserved on root if present)
  if ($('lang') && $('lang').tagName === 'BUTTON') {
    $('lang').addEventListener('click', () => {
      arabic = !arabic;
      document.documentElement.lang = arabic ? 'ar' : 'en';
      document.documentElement.dir = arabic ? 'rtl' : 'ltr';
      $('lang').textContent = arabic ? 'English' : 'العربية';
      $('lang').lang = arabic ? 'en' : 'ar';
      for (const e of document.querySelectorAll('[data-t]')) {
        if ((arabic ? ar : en)[e.dataset.t]) e.textContent = (arabic ? ar : en)[e.dataset.t];
      }
      renderFiles();
      renderResults();
      renderClean();
    });
  }

  // Configure initial state per dedicated tool page
  setLevel(pageTool === 'trojan' || pageTool === 'confusables' || pageTool === 'json' ? 'developer' : 'simple');
  if (pageTool === 'compare') setTab('compare');
  else if (pageTool === 'cleaner') setTab('clean');
  else if (pageTool === 'trojan' || pageTool === 'confusables') setTab('security');
  else setTab('inspect');

  if (pageTool === 'json' && $('mode')) {
    $('mode').value = 'json';
    if ($('keys')) $('keys').checked = true;
  }
  if ((pageTool === 'trojan' || pageTool === 'confusables') && $('opt-confusables')) {
    $('opt-confusables').checked = true;
  }
  if (pageTool === 'bidi' && $('cl-bidi-scopes')) {
    $('cl-bidi-scopes').checked = true;
  }

  renderFiles();
  renderClean();
})();
