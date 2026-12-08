'use strict';
(function(root){
  const C=typeof module==='object'&&module.exports?require('./core.js'):root.BidiScope;
  const controls=Object.freeze({0x061c:'ALM',0x200e:'LRM',0x200f:'RLM',0x202a:'LRE',0x202b:'RLE',0x202c:'PDF',0x202d:'LRO',0x202e:'RLO',0x2066:'LRI',0x2067:'RLI',0x2068:'FSI',0x2069:'PDI'});
  const names=c=>controls[c.codePointAt(0)], hex=cp=>'U+'+cp.toString(16).toUpperCase().padStart(4,'0');
  const scope=/[\u202a-\u202e\u2066-\u2069]/g;
  const escapeControls=s=>s.replace(/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,c=>'['+names(c)+' '+hex(c.codePointAt(0))+']');
  function decode(bytes){if(!(bytes instanceof Uint8Array)||bytes.byteLength>C.MAX_BYTES)throw Error('Input exceeds 1 MiB');try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{throw Error('Invalid UTF-8 input');}}
  function walk(text,mode,keys,visit){if(mode==='text')visit('',text,0,text.length,'text');else if(mode==='json')C.jsonValues(text,(p,v,s,e)=>visit(p,v,s,e,'value'),keys?(p,v,s,e)=>visit(p,v,s,e,'key'):undefined);else throw Error('Unsupported mode');}
  function inspect(bytes,{mode='text',keys=false,forbidEmbeddings=false,maxFindings=200}={}){
    if(!Number.isInteger(maxFindings)||maxFindings<1||maxFindings>1000)throw Error('Invalid findings limit');
    const text=decode(bytes), findings=[], inventory={},rules={};let count=0,checked=0,keyCount=0,controlCount=0;
    walk(text,mode,keys,(pointer,value,start,end,kind)=>{
      if(kind==='key')keyCount++;else checked++;
      const local=[];
      C.check(value,(rule,offset,cp)=>{count++;rules[rule]=(rules[rule]||0)+1;if(findings.length<maxFindings){const f={rule,pointer,offset,codepoint:hex(cp),control:controls[cp],kind};findings.push(f);local.push(f);}},forbidEmbeddings);
      const targets=new Map();for(const f of local){if(!targets.has(f.offset))targets.set(f.offset,[]);targets.get(f.offset).push(f);}
      let i=0,line=1,col=1,unit=0,prevCR=false;
      for(const ch of value){const name=names(ch);if(name){inventory[name]=(inventory[name]||0)+1;controlCount++;}
        if(targets.has(i)){const context=value.slice(Math.max(0,unit-24),unit+ch.length+24);for(const f of targets.get(i)){f.line=line;f.column=col;f.context=escapeControls(context);}}
        if(ch==='\r'){line++;col=1;prevCR=true;}else if(ch==='\n'){if(!prevCR)line++;col=1;prevCR=false;}else{col++;prevCR=false;}i++;unit+=ch.length;
      }
    });
    return {schema_version:2,complete:true,mode,strings_checked:checked,keys_checked:keyCount,control_count:controlCount,inventory,rules,finding_count:count,omitted_findings:count-findings.length,findings};
  }
  // Explicit opt-in normalization, not a semantic repair. Preserve keys, numeric lexemes,
  // whitespace and all non-scope escapes. Validate JSON both before and after editing.
  function stripScopes(bytes,{mode='text'}={}){
    const text=decode(bytes),bom=bytes[0]===239&&bytes[1]===187&&bytes[2]===191;let removed=0,output;
    function stripToken(token){return token.replace(/\\(?:u[0-9a-fA-F]{4}|["\\/bfnrt])|[\u202a-\u202e\u2066-\u2069]/g,m=>{const ch=m.length===6&&m.startsWith('\\u')?String.fromCharCode(parseInt(m.slice(2),16)):m;if(ch.length===1&&/[\u202a-\u202e\u2066-\u2069]/.test(ch)){removed++;return '';}return m;});}
    if(mode==='text')output=text.replace(scope,()=>{removed++;return '';});
    else if(mode==='json'){const parts=[];let last=0;walk(text,mode,false,(_p,_v,start,end)=>{parts.push(text.slice(last,start),stripToken(text.slice(start,end)));last=end;});parts.push(text.slice(last));output=parts.join('');C.jsonValues(output,()=>{});}
    else throw Error('Unsupported mode');
    let first=0;while(first<output.length&&first<text.length&&text[first]===output[first])first++;const start=Math.max(0,first-120);return {text:(bom?'\ufeff':'')+output,removed,before:escapeControls(text.slice(start,start+500)),after:escapeControls(output.slice(start,start+500))};
  }
  function publicReport(r){const {findings=[],...rest}=r;return {...rest,findings:findings.map(({context,...f})=>f)};}
  const api=Object.freeze({inspect,stripScopes,publicReport,escapeControls,controls});if(typeof module==='object'&&module.exports)module.exports=api;else root.BidiWorkbench=api;
})(globalThis);
