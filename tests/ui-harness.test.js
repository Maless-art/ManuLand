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
 assert.match(root.innerHTML,/v0.4.0-preview.2/);click('parents'); assert.match(root.innerHTML,/Voz del dispositivo para audios pendientes/); listeners.change({target:{dataset:{setting:'deviceFallback'},type:'checkbox',checked:true}});click('home');click('mode','learn');click('world','numbers');assert.match(root.innerHTML,/numbers:1/);click('learn-item','numbers:1');await new Promise(r=>setTimeout(r,950));assert.deepEqual(spoken.slice(-2).map(x=>x[1]),['es-PA','en-US']);click('next-page');assert.match(root.innerHTML,/numbers:7/);click('home');
 click('mode','practice');click('world','numbers');
 const count=()=>[...root.innerHTML.matchAll(/class="answer quiz-card/g)].length;
 assert.equal(count(),4);
 for(let i=0;i<5;i++){
   const prompt=root.innerHTML.match(/<h1>(.*?)<\/h1>/)[1];
   const en=prompt.split(' / ')[1].replace('Find number ','').replace('!','');
   const opts=[...root.innerHTML.matchAll(/data-action="answer" data-id="([^"]+)" aria-label="([^"]+)"/g)];
   const good=opts.find(x=>x[2].endsWith(' / '+en));assert.ok(good);
   if(i===0)click('answer',opts.find(x=>x!==good)[1]);
   click('answer',good[1]);assert.match(root.innerHTML,/🌟 (¡Muy bien!|¡Excelente!|¡Fantástico!|¡Lo hiciste genial!)/);assert.doesNotMatch(root.innerHTML,/Manuelito/);click('next-question');
 }
 assert.match(root.innerHTML,/Lo lograste/);assert.equal(JSON.parse(stored.get('manuland.v1')).stars,10);
 click('home');click('parents');assert.match(root.innerHTML,/83%/);assert.match(root.innerHTML,/80%/);
 change('max','50');change('options','6');click('home');click('mode','challenge');click('world','shapes');assert.equal(count(),6);assert.match(root.innerHTML,/Find the/);
 click('home');assert.equal(JSON.parse(stored.get('manuland.v1')).settings.max,50);
 click('mode','learn');assert.match(root.innerHTML,/Abecedario \/ Alphabet/);click('world','letters');assert.match(root.innerHTML,/Toca para escuchar/);
 assert.equal((root.innerHTML.match(/class="answer learn-card letter-card"/g)||[]).length,6);assert.match(root.innerHTML,/letters:A"><span class="letter-art" aria-hidden="true">A<\/span><span class="letter-lower">a<\/span>/);
 click('learn-item','letters:A');await new Promise(r=>setTimeout(r,950));assert.deepEqual(spoken.slice(-2),[['Letra a','es-PA'],['Letter A','en-US']]);
 click('next-page');click('next-page');assert.match(root.innerHTML,/letters:Ñ/);
 click('learn-item','letters:Ñ');await new Promise(r=>setTimeout(r,950));assert.deepEqual(spoken.at(-1),['Letra eñe','es-PA']);
 click('language');click('language');click('next-page');click('next-page');assert.doesNotMatch(root.innerHTML,/letters:Ñ/);
 click('home');click('mode','challenge');click('world','letters');assert.match(root.innerHTML,/lowercase/);
 click('home');click('parents');assert.match(root.innerHTML,/Abecedario/);assert.match(root.innerHTML,/Ritmo de avance/);assert.match(root.innerHTML,/Música de fondo/);change('musicVolume','0');assert.equal(JSON.parse(stored.get('manuland.v1')).settings.musicVolume,0);
 change('advanceDelay','manual');click('home');click('mode','practice');click('world','letters');assert.match(root.innerHTML,/data-action="repeat"\s+aria-label/);const prompt=root.innerHTML.match(/<h1>(.*?)<\/h1>/)[1];const english=prompt.match(/Find the letter ([A-Z])!/);assert.ok(english);click('answer','letters:'+english[1]);assert.match(root.innerHTML,/Continu/);await new Promise(r=>setTimeout(r,3100));assert.match(root.innerHTML,/Continu/);click('next-question');assert.doesNotMatch(root.innerHTML,/next-question/);click('home');assert.equal(JSON.parse(stored.get('manuland.v1')).settings.advanceDelay,'manual');
 
 click('language');click('mode','learn');assert.match(root.innerHTML,/Partes del cuerpo/);click('world','body');assert.match(root.innerHTML,/data-body-stage/);const before=spoken.length;
 click('body-view','face');click('body-part','nose');assert.match(root.innerHTML,/<strong>Nariz \/ Nose<\/strong>/);
 const stage={querySelectorAll:()=>[{dataset:{id:'mouth'},getBoundingClientRect:()=>({left:80,top:100,width:36,height:36})},{dataset:{id:'teeth'},getBoundingClientRect:()=>({left:100,top:90,width:36,height:36})}]};
 const tap=(x,y)=>{listeners.pointerdown({target:{closest:()=>stage},clientX:x,clientY:y,pointerId:1,button:0,isPrimary:true});listeners.pointerup({clientX:x+1,clientY:y+1,pointerId:1})};
 tap(98,118);assert.match(root.innerHTML,/<strong>Boca \/ Mouth<\/strong>/);
 tap(118,108);assert.match(root.innerHTML,/<strong>Dientes \/ Teeth<\/strong>/);

 click('body-view','body');click('body-part','bottom');assert.match(root.innerHTML,/Espalda \/ Back/);assert.match(root.innerHTML,/<strong>Nalguitas \/ Buttocks<\/strong>/);
 click('body-rotate','1');assert.match(root.innerHTML,/Lateral izquierdo/);assert.equal(spoken.length,before);
 click('home');click('mode','learn');click('world','animals');assert.match(root.innerHTML,/Vaca \/ Cow/);assert.match(root.innerHTML,/Toro \/ Bull/);
 const starCount=JSON.parse(stored.get('manuland.v1')).stars;const audioCount=spoken.length;
 click('animal-item','cow');assert.match(root.innerHTML,/animal-selected[^>]*data-action="animal-item" data-id="cow"/);
 for(let i=0;i<6;i++)click('next-page');assert.match(root.innerHTML,/7 \/ 7/);assert.match(root.innerHTML,/Estegosaurio/);
 assert.equal(spoken.length,audioCount);assert.equal(JSON.parse(stored.get('manuland.v1')).stars,starCount);
 click('home');click('mode','practice');assert.doesNotMatch(root.innerHTML,/data-id="body"/);assert.doesNotMatch(root.innerHTML,/data-id="animals"/);
 click('home');click('mode','challenge');assert.doesNotMatch(root.innerHTML,/data-id="body"/);assert.doesNotMatch(root.innerHTML,/data-id="animals"/);
});
