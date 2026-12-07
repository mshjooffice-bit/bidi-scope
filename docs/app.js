'use strict';
const $=id=>document.getElementById(id), {audit,visible,MAX_BYTES}=BidiScope;
const ar={eyebrow:'مفتوح المصدر / معالجة محلية',heading:'اكتشف محارف الاتجاه المخفية.',intro:'افحص ملفات الترجمة العربية والعبرية ومتعددة اللغات لاكتشاف نطاقات الاتجاه غير المغلقة ومحارف فرض الاتجاه.',privacy:'دون رفع ملفات أو تتبع أو حساب. تبقى البيانات المحددة في متصفحك.',inputTitle:'01 / اختر المدخلات',files:'اختر ملفات نصية أو JSON بترميز UTF-8',limits:'حتى 10 ملفات، 1 ميبيبايت للملف، 5 ميبيبايت إجمالًا. أو الصق عينة أدناه.',paste:'ألصق نصًا أو JSON (اختياري)',mode:'الصيغة',auto:'تلقائي (امتداد الملف؛ النص الملصق نص عادي)',text:'نص عادي',strict:'التنبيه أيضًا إلى محارف التضمين القديمة (LRE/RLE)',scan:'افحص المحتوى',demo:'جرّب مثالًا',clear:'مسح',results:'02 / النتائج',download:'تنزيل JSON',warning:'النتائج إشارات للمراجعة، وليست دليلًا على مشكلة أمنية. تظهر أسماء الملفات ومفاتيح JSON في التقارير؛ لا تشارك الأسماء السرية.',scope:'ماذا تفحص الأداة؟',scopeBody:'لا تعتبر الأداة العربية أو العبرية العادية أو نطاقات العزل المتوازنة أخطاء. تفحص محارف التحكم في النصوص وقيم JSON، لا المفاتيح أو العرض المرئي أو دلالات الشيفرة أو خوارزمية Unicode الكاملة. لا تعدّل الملفات. تحتفظ بـ200 نتيجة لكل مدخل وتحسب الباقي.',local:'معالجة محلية'};
const en=Object.fromEntries([...document.querySelectorAll('[data-t]')].map(e=>[e.dataset.t,e.textContent]));
const hints={
'directional-override':['Review whether forced direction is necessary; prefer an isolate or markup when appropriate.','راجع ضرورة فرض الاتجاه، وفضّل العزل أو وسوم العرض عند ملاءمتها.'],
'legacy-embedding':['Consider an isolate instead of an embedding, after checking rendering.','فكّر في العزل بدل التضمين بعد التحقق من العرض.'],
'unmatched-pdf':['Remove the stray PDF or pair it with its intended embedding.','أزل PDF الزائد أو اربطه بالتضمين المقصود.'],
'unmatched-pdi':['Remove the stray PDI or add the intended isolate opener.','أزل PDI الزائد أو أضف محرف بدء العزل المقصود.'],
'implicit-embedding-close':['Review the inner embedding; explicitly close it before PDI if intended.','راجع التضمين الداخلي وأغلقه صراحة قبل PDI إذا كان ذلك مقصودًا.'],
'unclosed-scope':['Review the opening control; close the intended scope before the paragraph ends (PDI for isolates, PDF for embeddings), or remove an unnecessary opener.','راجع محرف البداية؛ أغلق النطاق قبل نهاية الفقرة (PDI للعزل أو PDF للتضمين) أو أزل محرف البداية غير الضروري.']};
let arabic=false,busy=false,reports=[],notice=['Choose files or paste text.','اختر ملفات أو ألصق نصًا.'];
const tr=(e,a)=>arabic?a:e;
function node(tag,value,cls){const el=document.createElement(tag);el.textContent=value;if(cls)el.className=cls;return el;}
function render(){
  $('status').textContent=tr(...notice);$('results').replaceChildren();
  for(const r of reports){const box=node('article','', 'report');box.append(node('h3',visible(r.name)));
    if(!r.complete){box.append(node('p',tr('Not checked: ','تعذر الفحص: ')+r.error));$('results').append(box);continue;}
    box.append(node('p',tr(`${r.finding_count} findings · ${r.strings_checked} strings · ${r.omitted_findings} omitted`,`${r.finding_count} نتائج · ${r.strings_checked} نصوص · ${r.omitted_findings} غير معروضة`)));
    for(const f of r.findings){const item=node('div','','finding');item.append(node('strong',f.rule),node('code',`${visible(f.pointer)} · ${f.offset} · ${f.codepoint}`),node('p',tr(...hints[f.rule])));box.append(item);}
    $('results').append(box);
  }
  $('export').disabled=busy||!reports.length;
}
function setNotice(e,a){notice=[e,a];render();}
function lock(value){busy=value;for(const id of ['files','paste','mode','strict','scan','demo','clear'])$(id).disabled=value;render();}
$('lang').addEventListener('click',()=>{arabic=!arabic;document.documentElement.lang=arabic?'ar':'en';document.documentElement.dir=arabic?'rtl':'ltr';$('lang').textContent=arabic?'English':'العربية';$('lang').lang=arabic?'en':'ar';for(const el of document.querySelectorAll('[data-t]'))el.textContent=(arabic?ar:en)[el.dataset.t];render();});
function clear(){reports=[];$('files').value='';$('paste').value='';$('mode').value='auto';$('strict').checked=false;setNotice('Choose files or paste text.','اختر ملفات أو ألصق نصًا.');}
$('clear').addEventListener('click',clear);
$('demo').addEventListener('click',()=>{clear();$('mode').value='json';$('paste').value=JSON.stringify({welcome:'مرحبًا ABC',broken:'Hello '+String.fromCodePoint(0x2067)+'world',override:String.fromCodePoint(0x202e)+'ABC'+String.fromCodePoint(0x202c)},null,2).replace(/[\u2067\u202e\u202c]/g,c=>'\\u'+c.charCodeAt(0).toString(16));$('scan').focus();});
$('scan').addEventListener('click',async()=>{
  if(busy)return;reports=[];const files=Array.from($('files').files),paste=$('paste').value,items=files.map(f=>({name:f.name,size:f.size,file:f}));
  if(paste.length){if(paste.length>MAX_BYTES){setNotice('Pasted input exceeds size limit.','النص الملصق يتجاوز الحد.');return;}const bytes=new TextEncoder().encode(paste);items.push({name:'Pasted text',size:bytes.length,bytes});}
  if(!items.length){setNotice('Choose files or paste text.','اختر ملفات أو ألصق نصًا.');return;}
  if(items.length>10||items.reduce((n,x)=>n+x.size,0)>5*MAX_BYTES){setNotice('Batch exceeds 10 inputs or 5 MiB.','تجاوزت الدفعة 10 مدخلات أو 5 ميبيبايت.');return;}
  const mode=$('mode').value,forbidEmbeddings=$('strict').checked;lock(true);setNotice('Checking locally…','جارٍ الفحص محليًا…');
  try{for(const item of items){await new Promise(r=>setTimeout(r,0));const format=mode==='auto'?(item.file&&/\.json$/i.test(item.name)?'json':'text'):mode;
      try{if(item.size>MAX_BYTES)throw new Error('Input exceeds 1 MiB');const bytes=item.bytes||new Uint8Array(await item.file.arrayBuffer());reports.push({name:item.name,...audit(bytes,{mode:format,forbidEmbeddings,maxFindings:200})});}
      catch(e){reports.push({name:item.name,complete:false,error:e instanceof Error?e.message:'Read failed'});}
    }
    const done=reports.filter(r=>r.complete).length,count=reports.reduce((n,r)=>n+(r.finding_count||0),0);setNotice(`${done}/${items.length} inputs checked · ${count} findings · ${items.length-done} incomplete`,`${done}/${items.length} مدخلات مفحوصة · ${count} نتائج · ${items.length-done} غير مكتملة`);
  }finally{lock(false);}
});
$('export').addEventListener('click',()=>{if(busy||!reports.length)return;const json=JSON.stringify({schema_version:1,complete:reports.every(r=>r.complete),reports},null,2).replace(/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\u0085\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16));const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='bidi-scope-report.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
render();
