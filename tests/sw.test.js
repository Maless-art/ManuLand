import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
test('Service Worker: precache, limpieza selectiva, fallback offline',async()=>{
 const handlers={},added=[],deleted=[];let claims=0,skips=0;
 const ctx={URL, self:{location:{origin:'https://example.com'},addEventListener:(n,h)=>handlers[n]=h,skipWaiting:()=>{skips++},clients:{claim:()=>{claims++}}},caches:{open:async()=>({addAll:async a=>added.push(...a)}),keys:async()=>['manuland-old','other-app','manuland-v0.2.0','manuland-v0.3.0-preview.1','manuland-v0.3.0-preview.2','manuland-v0.3.0-preview.3'],delete:async k=>deleted.push(k),match:async req=>'cached:'+ (typeof req==='string'?req:req.url)},fetch:async()=>{throw Error('offline')}};
 vm.runInNewContext(fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8'),ctx);
 const run=async(name,fields={})=>{let result;handlers[name]({...fields,waitUntil:p=>result=p,respondWith:p=>result=p});return await result};
 await run('install');assert.equal(skips,1);assert.equal(added.length,103);for(const a of added)if(a!=='./')assert.ok(fs.existsSync(new URL('../'+a.slice(2),import.meta.url)),a);
 await run('activate');assert.deepEqual(deleted,['manuland-old','manuland-v0.2.0','manuland-v0.3.0-preview.1','manuland-v0.3.0-preview.2']);assert.equal(claims,1);
 assert.equal(await run('fetch',{request:{url:'https://example.com/',method:'GET',mode:'navigate'}}),'cached:./index.html');
 assert.equal(await run('fetch',{request:{url:'https://example.com/js/app.js',method:'GET',mode:'cors'}}),'cached:https://example.com/js/app.js');
 assert.equal(await run('fetch',{request:{url:'https://other.example/app',method:'GET'}}),undefined);
});
