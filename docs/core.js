'use strict';
(function(root){
  const MAX_BYTES=1048576, MAX_DEPTH=125, MAX_POINTER=512;
  const openI=new Set([0x2066,0x2067,0x2068]), openE=new Set([0x202a,0x202b,0x202d,0x202e]);
  const paragraph=new Set([10,13,28,29,30,133,0x2029]);
  function fail(message){throw new Error(message);}
  // Parse JSON without silently discarding duplicate keys. Stream string values to the checker.
  function jsonValues(text,visit,visitKey){
    let p=0;
    const ws=/[ \t\r\n]*/y, str=/"(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*"/y;
    const atom=/(?:true|false|null|-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?)/y;
    function take(re){re.lastIndex=p;const m=re.exec(text);if(!m)fail('Invalid JSON at UTF-16 position '+p);p=re.lastIndex;return m[0];}
    function space(){take(ws);}
    function expect(ch){space();if(text[p++]!==ch)fail('Invalid JSON at UTF-16 position '+(p-1));}
    function string(){return JSON.parse(take(str));}
    function value(path,depth){
      if(depth>128)fail('JSON nesting exceeds 128 levels');
      if(Array.from(path).length>MAX_POINTER)fail('JSON pointer exceeds 512 code points');
      space();const ch=text[p];
      if(ch==='"'){const start=p, v=string();visit(path,v,start,p);return;}
      if(ch==='{'){
        p++;space();const keys=new Set();if(text[p]==='}'){p++;return;}
        while(true){space();const start=p,key=string(),end=p;if(keys.has(key))fail('Duplicate JSON member name');keys.add(key);const child=path+'/'+key.replace(/~/g,'~0').replace(/\//g,'~1');if(visitKey)visitKey(child,key,start,end);expect(':');value(child,depth+1);space();if(text[p]==='}'){p++;return;}expect(',');}
      }
      if(ch==='['){
        p++;space();let index=0;if(text[p]===']'){p++;return;}
        while(true){value(path+'/'+index++,depth+1);space();if(text[p]===']'){p++;return;}expect(',');}
      }
      take(atom);
    }
    value('',0);space();if(p!==text.length)fail('Trailing data after JSON value');
  }
  function check(value,emit,forbid){
    const stack=[];let offset=0;
    for(const ch of value){
      const cp=ch.codePointAt(0), i=offset++;
      if(openI.has(cp)||openE.has(cp)){
        if(stack.length>=MAX_DEPTH)fail('Directional scope nesting exceeds 125');
        stack.push([cp,i]);
        if(cp===0x202d||cp===0x202e)emit('directional-override',i,cp);
        else if(forbid&&openE.has(cp))emit('legacy-embedding',i,cp);
      }else if(cp===0x202c){
        if(stack.length&&openE.has(stack[stack.length-1][0]))stack.pop();else emit('unmatched-pdf',i,cp);
      }else if(cp===0x2069){
        let j=stack.length-1;while(j>=0&&!openI.has(stack[j][0]))j--;
        if(j<0)emit('unmatched-pdi',i,cp);
        else{for(let k=j+1;k<stack.length;k++)emit('implicit-embedding-close',stack[k][1],stack[k][0]);stack.length=j;}
      }else if(paragraph.has(cp)){
        for(const [c,o] of stack)emit('unclosed-scope',o,c);stack.length=0;
      }
    }
    for(const [c,o] of stack)emit('unclosed-scope',o,c);
  }
  function audit(bytes,{mode='text',maxFindings=200,forbidEmbeddings=false}={}){
    if(!(bytes instanceof Uint8Array))fail('Expected UTF-8 bytes');
    if(bytes.byteLength>MAX_BYTES)fail('Input exceeds 1 MiB');
    if(!Number.isInteger(maxFindings)||maxFindings<1||maxFindings>10000)fail('Invalid findings limit');
    let text;try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{fail('Invalid UTF-8 input');}
    let count=0,checked=0;const findings=[];
    function visit(pointer,value){checked++;check(value,(rule,offset,cp)=>{count++;if(findings.length<maxFindings)findings.push({rule,pointer,offset,codepoint:'U+'+cp.toString(16).toUpperCase().padStart(4,'0')});},forbidEmbeddings);}
    if(mode==='json')jsonValues(text,visit);else if(mode==='text')visit('',text);else fail('Unsupported mode');
    return {schema_version:1,complete:true,mode,strings_checked:checked,finding_count:count,omitted_findings:count-findings.length,findings};
  }
  // Keep invisible formatting controls out of the visible filename and pointer labels.
  function visible(value){return JSON.stringify(value).replace(/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\u0085\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));}
  const api=Object.freeze({audit,visible,MAX_BYTES,jsonValues,check});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BidiScope=api;
})(globalThis);
