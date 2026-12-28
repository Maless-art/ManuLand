import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {resolveClips,normalizeSpeech,speak,stopVoice} from '../js/audio.js';
import {voiceBank} from '../js/voice-bank.js';
import {numberWords,categories} from '../js/content.js';
import {createQuestion,catalog} from '../js/engine.js';
import {blank} from '../js/progress.js';
const content=Object.fromEntries(['colors','shapes','numbers','letters'].map(k=>[k,JSON.parse(fs.readFileSync(new URL('../data/'+k+'.json',import.meta.url)))]));
test('resolver prefiere la grabación completa, y no mezcla audios si falta una palabra',()=>{
 assert.deepEqual(resolveClips('¡Encuentra el triángulo azul!',{'encuentra el':'a','triángulo':'b','azul':'c','encuentra el triángulo azul':'d'}),['d']);
 assert.deepEqual(resolveClips('Thirty-one',{'thirty':'a','one':'b'}),['a','b']);
 assert.equal(resolveClips('Find the orange star',{'find the':'a','orange':'b'}),null);
 assert.equal(normalizeSpeech(' ¡Letra Ñ! '),'letra ñ');
});
test('catálogo: archivos presentes y grabaciones para palabras y números',()=>{
 for(const lang of ['es','en']){
  for(const clip of Object.values(voiceBank[lang])){assert.ok(fs.existsSync(new URL('../'+clip.url.slice(2),import.meta.url)),clip.url);assert.ok(clip.start>=0&&clip.duration>0)}
  assert.ok(Object.keys(voiceBank[lang]).length>0);
  for(let n=1;n<=100;n++)assert.ok(resolveClips(numberWords(n)[lang],voiceBank[lang]),lang+':'+n);
  for(const c of catalog(content,20,lang)){
   const phrase=c.category==='letters'?(lang==='es'?'Letra '+c.es:'Letter '+c.letter):c[lang];
   assert.ok(resolveClips(phrase,voiceBank[lang]),phrase);
  }
 }
});
test('recorrido de preguntas y mundos: resolver audio en ambos idiomas',()=>{
 const state=blank();state.settings.max=100;
 for(const lang of ['es','en','bi'])for(const category of categories.map(c=>c.id))for(const mode of ['practice','challenge']){
  state.settings.lang=lang;
  for(let i=0;i<120;i++){
   const q=createQuestion({content,state,lang,mode,category});
   for(const l of lang==='bi'?['es','en']:[lang]){
    const clips=resolveClips(q.prompt[l],voiceBank[l]);
    assert.ok(clips?.length,JSON.stringify(q.prompt)+' '+l);
   }
  }
 }
});
test('reproducción secuencial bilingüe y cancelación (reproductor simulado)',async()=>{
 const played=[];let timer;
 class AudioContextMock{
  state='running';destination={};
  decodeAudioData(){return Promise.resolve({duration:999})}
  createBufferSource(){const node={connect(){},start(_when,offset,duration){played.push({offset,duration});timer=setTimeout(()=>node.onended?.(),3)},stop(){clearTimeout(timer)}};return node}
 }
 globalThis.window={AudioContext:AudioContextMock};
 globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)});
 await new Promise(resolve=>speak({es:'rojo',en:'red'},'bi',true,resolve));
 const expected=[...resolveClips('rojo',voiceBank.es),...resolveClips('red',voiceBank.en)].map(({start,duration})=>({offset:start,duration}));
 assert.deepEqual(played,expected);
 played.length=0;
 speak({es:'rojo',en:'red'},'bi');await new Promise(r=>setTimeout(r,1));stopVoice();await new Promise(r=>setTimeout(r,20));assert.equal(played.length,1);
});
