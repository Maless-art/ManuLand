import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {configureMusic,unlockMusic,setMusicHidden,stopMusic,speak,stopVoice,MUSIC_URL,MUSIC_DUCK_FACTOR,LANGUAGE_PAUSE_MS} from '../js/audio.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
test('music loop begins only after gesture, ducks across both voices, and stops or resumes without duplicates',async()=>{
 const nodes=[],gains=[],fetches=[];
 class AudioContextMock {
  state='running';currentTime=0;destination={};
  decodeAudioData(x){return Promise.resolve(x)}
  createGain(){const param={value:1,cancelScheduledValues(){},setTargetAtTime(value){this.value=value}};
   const gain={gain:param,connect(){},disconnect(){}};gains.push(gain);return gain}
  createBufferSource(){
   const node={loop:false,stopped:false,connect(){},disconnect(){},start(){nodes.push(this);if(!this.loop)this.timer=setTimeout(()=>this.onended?.(),20)},stop(){clearTimeout(this.timer);this.stopped=true}};
   return node
  }
 }
 globalThis.window={AudioContext:AudioContextMock};
 globalThis.fetch=async url=>{fetches.push(url);return {ok:true,arrayBuffer:async()=>({url})}};
 assert.ok(fs.statSync(new URL('../'+MUSIC_URL.slice(2),import.meta.url)).size>10000);
 configureMusic(12);await wait(2);assert.equal(nodes.length,0);
 unlockMusic();unlockMusic();await wait(2);
 assert.equal(nodes.length,1);assert.equal(nodes[0].loop,true);
 assert.equal(nodes[0].buffer.url,MUSIC_URL);assert.equal(gains[0].gain.value,.12);
 let done=false;speak({es:'Letra a',en:'Letter A'},'bi',true,()=>{done=true});
 await wait(35);assert.equal(gains[0].gain.value,.12*MUSIC_DUCK_FACTOR);assert.equal(done,false);
 await wait(LANGUAGE_PAUSE_MS+40);assert.equal(done,true);assert.equal(gains[0].gain.value,.12);
 assert.equal(nodes.filter(n=>n.loop).length,1);
 speak({es:'Letra a',en:'Letter A'},'bi');await wait(5);stopVoice();assert.equal(gains[0].gain.value,.12);
 configureMusic(6);assert.equal(gains[0].gain.value,.06);
 setMusicHidden(true);assert.equal(nodes[0].stopped,true);
 setMusicHidden(false);await wait(5);assert.equal(nodes.filter(n=>n.loop).length,2);
 assert.equal(fetches.filter(x=>x===MUSIC_URL).length,1);
 configureMusic(0);assert.equal(nodes.filter(n=>n.loop).at(-1).stopped,true);
 unlockMusic();await wait(5);assert.equal(nodes.filter(n=>n.loop).length,2);
 stopMusic();
});
