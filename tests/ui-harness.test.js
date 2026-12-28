import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
test('UI state transitions with simulated DOM, audio and storage',async()=>{
 const listeners={},stored=new Map(),spoken=[];
 const root={innerHTML:'',addEventListener:(k,v)=>listeners[k]=v};
 globalThis.document={querySelector:()=>root,documentElement:{}};
 globalThis.window={addEventListener(){},speechSynthesis:{getVoices:()=>[],cancel(){},speak(u){spoken.push([u.text,u.lang]);u.onend?.()}},prompt:()=> '15'};
 globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
 window.SpeechSynthesisUtterance=globalThis.SpeechSynthesisUtterance;window.speechSynthesis=window.speechSynthesis;
 globalThis.localStorage={getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)};
 globalThis.fetch=async path=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(new URL('../'+path.replace('./',''),import.meta.url)))});
 await import('../js/app.js');
 const click=(action,id)=>listeners.click({target:{closest:()=>({dataset:{action,id},classList:{contains:()=>false,remove(){},add(){}}})}});
 const change=(setting,value)=>listeners.change({target:{dataset:{setting},value}});
 assert.match(root.innerHTML,/v0.3.0-preview.1/);click('parents'); assert.match(root.innerHTML,/Voz del dispositivo para audios pendientes/); listeners.change({target:{dataset:{setting:'deviceFallback'},type:'checkbox',checked:true}});click('home');click('mode','learn');click('world','numbers');assert.match(root.innerHTML,/numbers:1/);click('learn-item','numbers:1');await new Promise(r=>setTimeout(r,950));assert.deepEqual(spoken.slice(-2).map(x=>x[1]),['es-PA','en-US']);click('next-page');assert.match(root.innerHTML,/numbers:7/);click('home');
 click('mode','practice');click('world','numbers');
 const count=()=>[...root.innerHTML.matchAll(/class="answer quiz-card/g)].length;
 assert.equal(count(),4);
 for(let i=0;i<5;i++){
   const prompt=root.innerHTML.match(/<h1>(.*?)<\/h1>/)[1];
   const en=prompt.split(' / ')[1].replace('Find number ','').replace('!','');
   const opts=[...root.innerHTML.matchAll(/data-action="answer" data-id="([^"]+)" aria-label="([^"]+)"/g)];
   const good=opts.find(x=>x[2].endsWith(' / '+en));assert.ok(good);
   if(i===0)click('answer',opts.find(x=>x!==good)[1]);
   click('answer',good[1]);assert.match(root.innerHTML,/Muy bien/);click('next-question');
 }
 assert.match(root.innerHTML,/Lo lograste/);assert.equal(JSON.parse(stored.get('manuland.v1')).stars,10);
 click('home');click('parents');assert.match(root.innerHTML,/83%/);assert.match(root.innerHTML,/80%/);
 change('max','50');change('options','6');click('home');click('mode','challenge');click('world','shapes');assert.equal(count(),6);assert.match(root.innerHTML,/Find the/);
 click('home');assert.equal(JSON.parse(stored.get('manuland.v1')).settings.max,50);
 click('mode','learn');assert.match(root.innerHTML,/Abecedario \/ Alphabet/);click('world','letters');
 assert.match(root.innerHTML,/letter-art/);assert.match(root.innerHTML,/letters:A/);
 click('learn-item','letters:A');await new Promise(r=>setTimeout(r,950));assert.deepEqual(spoken.slice(-2),[['Letra a','es-PA'],['Letter A','en-US']]);
 click('next-page');click('next-page');assert.match(root.innerHTML,/letters:Ñ/);
 click('learn-item','letters:Ñ');await new Promise(r=>setTimeout(r,950));assert.deepEqual(spoken.slice(-2),[['Letra eñe','es-PA'],['This letter belongs to the Spanish alphabet.','en-US']]);
 click('language');click('language');click('next-page');click('next-page');assert.doesNotMatch(root.innerHTML,/letters:Ñ/);
 click('home');click('mode','challenge');click('world','letters');assert.match(root.innerHTML,/lowercase/);
 click('home');click('parents');assert.match(root.innerHTML,/Abecedario/);
 
});
