import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {numberWords,numberItems,colorAdjective} from '../js/content.js';
import {createQuestion,catalog} from '../js/engine.js';
import {blank,addAttempt,abandon,summarize,weight,save,load,status} from '../js/progress.js';
const content=Object.fromEntries(['colors','shapes','numbers','letters'].map(k=>[k,JSON.parse(fs.readFileSync(new URL('../data/'+k+'.json',import.meta.url)))]));
test('catálogo ampliable y nombres',()=>{assert.equal(catalog(content,20).length,70);assert.equal(catalog(content,100).length,150);assert.equal(numberItems(50).at(-1).es,'cincuenta');assert.deepEqual(numberWords(21),{es:'veintiuno',en:'twenty-one'});assert.equal(numberWords(99).en,'ninety-nine');assert.equal(numberWords(100).es,'cien');assert.equal(colorAdjective(content.colors[0],content.shapes[4]),'roja')});
test('preguntas únicas y válidas en todas las combinaciones',()=>{for(const max of [10,20,50,100])for(const opts of [2,3,4,5,6])for(const mode of ['practice','challenge'])for(const category of ['colors','shapes','numbers','letters','mixed'])for(const lang of ['es','en','bi']){const state=blank();Object.assign(state.settings,{max,options:opts,lang});for(let i=0;i<6;i++){const q=createQuestion({content,state,mode,category});assert.equal(q.options.length,opts);assert.equal(new Set(q.options.map(x=>x.id)).size,opts);assert.equal(q.options.filter(x=>x.id===q.answer).length,1);assert.ok(q.prompt.es&&q.prompt.en);assert.equal(q.lang,lang);assert.ok(q.concepts.length);if(q.kind==='quantity')assert.ok(q.options.every(o=>o.value<=max&&o.value>0));}}});
test('intentos, primer acierto, abandono, idioma y duplicados',()=>{const state=blank();const q=createQuestion({content,state,mode:'challenge',category:'colors'});addAttempt(state,q,false);addAttempt(state,q,false);addAttempt(state,q,false);addAttempt(state,q,true);assert.equal(addAttempt(state,q,true),false);assert.equal(state.stars,1);assert.equal(summarize(state.questions).percent,25);assert.equal(summarize(state.questions).firstPercent,0);const q2=createQuestion({content,state,mode:'practice',category:'numbers',lang:'en'});addAttempt(state,q2,false);abandon(state,q2);assert.equal(summarize(state.questions,{lang:'en'}).completed,0);assert.equal(summarize(state.questions,{lang:'en'}).attempts,1);
});
test('precisión y pesos adaptativos',()=>{const state=blank();let target='colors:red';for(let i=0;i<6;i++){const q={uid:'x'+i,mode:'practice',category:'colors',lang:'es',concepts:[target]};for(let j=0;j<3;j++)addAttempt(state,q,false);addAttempt(state,q,true)}const s=summarize(state.questions,{lang:'es',concept:target});assert.equal(s.percent,25);assert.equal(s.firstPercent,0);assert.equal(s.attempts,24);assert.equal(s.completed,6);assert.equal(status(s),'Necesita refuerzo');assert.equal(weight(state,target,'es','practice'),6);assert.equal(weight(state,target,'en','practice'),4);assert.equal(summarize(state.questions,{lang:'bi'}).attempts,0)});
test('localStorage round trip',()=>{const mem=new Map();const storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};const s=blank();s.settings.max=50;s.stars=17;assert.ok(save(s,storage));assert.equal(load(storage).settings.max,50);assert.equal(load(storage).stars,17)});
test('abecedario: 27 letras en español y bilingüe, 26 en inglés; ejercicios de mayúsculas y minúsculas',()=>{
 for(const lang of ['es','bi','en']){
  const items=catalog(content,20,lang).filter(x=>x.category==='letters');
  assert.equal(items.length,lang==='en'?26:27);
  assert.equal(items.some(x=>x.id==='Ñ'),lang!=='en');
  if(lang!=='en')assert.equal(items[14].id,'Ñ');
  const state=blank();state.settings.lang=lang;
  for(const mode of ['practice','challenge']){
   for(let i=0;i<80;i++){
    // deterministic variation visits all targets
    const rng=()=>i/80;
    const q=createQuestion({content,state,mode,category:'letters',rng});
    assert.equal(q.kind,mode==='practice'?'letter-identify':'letter-case');
    assert.equal(q.category,'letters');
    assert.equal(q.options.length,4);
    assert.equal(q.options.every(o=>o.type==='letter'),true);
    const chosen=q.options.find(o=>o.id===q.answer);
    assert.equal(chosen.letter,mode==='practice'?q.answer.split(':')[1]:q.answer.split(':')[1].toLowerCase());
    if(lang==='en')assert.ok(q.options.every(o=>!['Ñ','ñ'].includes(o.letter)));
    if(q.answer==='letters:Ñ')assert.match(q.prompt.en,/tilde/);
   }
  }
 }
});
