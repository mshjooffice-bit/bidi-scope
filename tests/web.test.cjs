'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{audit,visible,MAX_BYTES}=require('../docs/core.js');
const bytes=s=>new TextEncoder().encode(s), run=(s,o)=>audit(bytes(s),o), rules=(s,o)=>run(s,o).findings.map(f=>f.rule);
for(const [name,s,expected,opts] of [
 ['ordinary Arabic','مرحبا ABC',[]],['balanced','\u2067A\u2069',[]],['marks','\u061c\u200e\u200f\u200c\u200d',[]],['nested isolates','\u2067\u2066A\u2069\u2069',[]],['override','\u202eA\u202c',['directional-override']],['legacy','\u202aA\u202c',['legacy-embedding'],{forbidEmbeddings:true}],['embedding','\u202aA\u202c',[]],['PDF','\u202c',['unmatched-pdf']],['PDI','\u2069',['unmatched-pdi']],['implicit','\u2067\u202aA\u2069',['implicit-embedding-close']],['paragraph','\u2067\n\u2069',['unclosed-scope','unmatched-pdi']],['line separator','\u2067\u2028\u2069',[]],['outer embedding','\u202a\u2069\u202c',['unmatched-pdi']],['PDF blocked','\u2067\u202c\u2069',['unmatched-pdf']]])test(name,()=>assert.deepEqual(rules(s,opts),expected));
test('code-point offset',()=>assert.equal(run('🙂\u2067').findings[0].offset,1));
test('JSON pointer and escaping',()=>assert.deepEqual(run('{"a/b~c":["abc\\u2067",42]}',{mode:'json'}).findings[0],{rule:'unclosed-scope',pointer:'/a~1b~0c/0',offset:3,codepoint:'U+2067'}));
test('JSON values independent',()=>assert.equal(run('["\\u2067","\\u2069"]',{mode:'json'}).finding_count,2));
test('JSON keys excluded',()=>assert.equal(run('{"\\u2067":"ok"}',{mode:'json'}).finding_count,0));
test('JSON no values exposed',()=>assert.ok(!JSON.stringify(run('{"a":"confidential\\u2067"}',{mode:'json'})).includes('confidential')));
for(const s of ['{"a":1,"\\u0061":2}','{"a":}','[NaN]','[01]','[1,]','{"x":1,}','true false','[1e]','{"x":"\\q"}','{"x":"\n"}'])test('reject '+JSON.stringify(s),()=>assert.throws(()=>run(s,{mode:'json'})));
test('numbers need not be representable',()=>assert.equal(run('[1e999,123456789012345678901234567890]',{mode:'json'}).strings_checked,0));
test('BOM',()=>assert.equal(run('\ufeffok').finding_count,0));
test('bad UTF8',()=>assert.throws(()=>audit(Uint8Array.of(255))));
test('input cap',()=>assert.throws(()=>audit(new Uint8Array(MAX_BYTES+1))));
test('scope cap',()=>assert.throws(()=>run('\u2067'.repeat(126))));
test('JSON depth cap',()=>assert.throws(()=>run('['.repeat(130)+'0'+']'.repeat(130),{mode:'json'})));
test('pointer cap',()=>assert.throws(()=>run(JSON.stringify({['x'.repeat(513)]:'ok'}),{mode:'json'})));
test('output cap',()=>{const r=run('\u2069'.repeat(1000),{maxFindings:2});assert.equal(r.omitted_findings,998);assert.equal(r.finding_count,1000);assert.equal(r.findings.length,2);});
test('escaping display',()=>assert.equal(visible('a\u202eb\n'),'"a\\u202eb\\n"'));
test('large JSON string',()=>assert.equal(run(JSON.stringify('a'.repeat(900000)),{mode:'json'}).finding_count,0));

require("./workbench.test.cjs");
