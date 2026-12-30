import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolveClip,normalizeSpeech,speak,stopVoice,LANGUAGE_PAUSE_MS} from '../js/audio.js';
import {voiceBank} from '../js/voice-bank.js';
import {numberItems} from '../js/content.js';
const numbers=numberItems(20);
const colors=JSON.parse(fs.readFileSync(new URL('../data/colors.json',import.meta.url)));
const shapes=JSON.parse(fs.readFileSync(new URL('../data/shapes.json',import.meta.url)));
test('exact phrase only, with normalization; never cuts or concatenates',()=>{
 assert.equal(normalizeSpeech(' ¡Letra Ñ! '),'letra ñ');
 assert.equal(resolveClip('¡Rojo!',voiceBank.es).url,'./assets/audio/es/colors/red.mp3');
 assert.equal(resolveClip('Find the red',voiceBank.en),null);
 assert.equal(resolveClip('Thirty-one',{'thirty one':'full'}),'full');
 assert.equal(resolveClip('Thirty-one',{'thirty':'a','one':'b'}),null);
});
test('all 86 unique color, shape and number files and correct language paths',()=>{
 const urls=new Set();
 for(const lang of ['es','en']){
  assert.equal(Object.keys(voiceBank[lang]).length,lang==='es'?70:69);
  for(const [category,items] of Object.entries({colors,shapes,numbers}))for(const c of items){
   const clip=resolveClip(c[lang],voiceBank[lang]);
   assert.equal(clip.url,'./assets/audio/'+lang+'/'+category+'/'+c.id+'.mp3');
   assert.ok(fs.statSync(new URL('../'+clip.url.slice(2),import.meta.url)).size>1000);
   assert.equal(clip.start,undefined);assert.equal(clip.duration,undefined);urls.add(clip.url);
  }
 }
 assert.equal(urls.size,86);
});
test('53 alphabet recordings, all correct names and languages',()=>{
 const letters=JSON.parse(fs.readFileSync(new URL('../data/letters.json',import.meta.url)));
 const urls=new Set();
 for(const c of letters)for(const lang of c.spanishOnly?['es']:['es','en']){
  const clip=resolveClip(lang==='es'?'Letra '+c.es:'Letter '+c.letter,voiceBank[lang]);
  assert.equal(clip.url,'./assets/audio/'+lang+'/letters/'+(c.letter==='Ñ'?'enye':c.letter.toLowerCase())+'.mp3');
  assert.ok(fs.statSync(new URL('../'+clip.url.slice(2),import.meta.url)).size>1000);
  assert.ok(clip.generation_id); urls.add(clip.url);
 }
 assert.equal(urls.size,53);
 assert.equal(resolveClip('Letter Ñ',voiceBank.en),null);
});
test('full file playback in ES/EN, measured gap, cancellation and optional fallback',async()=>{
 const played=[],spoken=[],fetched=[];let timer;
 class AudioContextMock{
  state='running';destination={};
  decodeAudioData(bytes){return Promise.resolve({url:bytes.url,duration:2})}
  createBufferSource(){const node={connect(){},start(...args){played.push({args,url:this.buffer.url,at:Date.now()});timer=setTimeout(()=>node.onended?.(),3)},stop(){clearTimeout(timer)}};return node}
 }
 globalThis.window={AudioContext:AudioContextMock,SpeechSynthesisUtterance:class{constructor(text){this.text=text}},speechSynthesis:{getVoices:()=>[],speak(u){spoken.push(u.text);u.onend?.()},cancel(){}}};
 globalThis.fetch=async url=>{fetched.push(url);return {ok:true,arrayBuffer:async()=>({url})}};
 await new Promise(resolve=>speak({es:'rojo',en:'red'},'bi',true,resolve));
 assert.deepEqual(played.map(x=>x.url),['./assets/audio/es/colors/red.mp3','./assets/audio/en/colors/red.mp3']);
 assert.deepEqual(played.map(x=>x.args),[[0],[0]]);
 assert.ok(played[1].at-played[0].at>=LANGUAGE_PAUSE_MS-20);
 assert.deepEqual(spoken,[]);
 played.length=0;
 speak({es:'azul',en:'blue'},'bi');await new Promise(r=>setTimeout(r,30));stopVoice();
 await new Promise(r=>setTimeout(r,LANGUAGE_PAUSE_MS+30));assert.equal(played.length,1);
 await new Promise(resolve=>speak({es:'veintiuno',en:'twenty-one'},'bi',true,resolve));assert.deepEqual(spoken,[]);
 await new Promise(resolve=>speak({es:'veintiuno',en:'twenty-one'},'bi',true,resolve,{deviceFallback:true}));assert.deepEqual(spoken,['veintiuno','twenty-one']);
 assert.equal(fetched.length,3);
 played.length=0;
 await new Promise(resolve=>speak({es:'triángulo',en:'triangle'},'bi',true,resolve));
 assert.deepEqual(played.map(x=>x.url),['./assets/audio/es/shapes/triangle.mp3','./assets/audio/en/shapes/triangle.mp3']);
 assert.deepEqual(played.map(x=>x.args),[[0],[0]]);
 played.length=0;
 await new Promise(resolve=>speak({es:'veinte',en:'twenty'},'bi',true,resolve));
 assert.deepEqual(played.map(x=>x.url),['./assets/audio/es/numbers/20.mp3','./assets/audio/en/numbers/20.mp3']);
 assert.deepEqual(played.map(x=>x.args),[[0],[0]]);
 played.length=0;
 await new Promise(resolve=>speak({es:'Letra a',en:'Letter A'},'bi',true,resolve));
 assert.deepEqual(played.map(x=>x.url),['./assets/audio/es/letters/a.mp3','./assets/audio/en/letters/a.mp3']);
 assert.ok(played[1].at-played[0].at>=LANGUAGE_PAUSE_MS-20);
 played.length=0;
 await new Promise(resolve=>speak({es:'Letra eñe',en:''},'bi',true,resolve,{deviceFallback:true}));
 assert.deepEqual(played.map(x=>x.url),['./assets/audio/es/letters/enye.mp3']);
});
