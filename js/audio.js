import {voiceBank} from './voice-bank.js?v=0.4.0-preview.3';

export const LANGUAGE_PAUSE_MS=900;
let generation=0,context=null,source=null,cancelCurrent=null,pauseTimer=null;
const buffers=new Map();

export const MUSIC_URL='./assets/audio/music/manuland-meadow.mp3';
export const MUSIC_DUCK_FACTOR=0.2;
let musicVolume=0,musicEnabledByGesture=false,musicHidden=false,musicSource=null,musicGain=null,musicPending=null,musicGeneration=0,voiceActive=false;
function sharedAudioContext(){
 const Ctor=window.AudioContext||window.webkitAudioContext;
 if(!context&&typeof Ctor==='function')context=new Ctor();
 return context;
}
function applyMusicGain(immediate=false){
 if(!musicGain||!context)return;
 const target=(musicVolume/100)*(voiceActive?MUSIC_DUCK_FACTOR:1);
 const g=musicGain.gain,now=context.currentTime;
 if(immediate){g.value=target;return}
 g.cancelScheduledValues(now);g.setTargetAtTime(target,now,voiceActive?0.035:0.12);
}
function voiceActivity(active){voiceActive=active;applyMusicGain()}
export function stopMusic(){
 musicGeneration++;musicPending=null;
 if(musicSource){try{musicSource.stop();musicSource.disconnect()}catch{}musicSource=null}
 if(musicGain){try{musicGain.disconnect()}catch{}musicGain=null}
}
function startMusic(){
 if(!musicEnabledByGesture||musicHidden||!musicVolume||musicPending)return;
 if(musicSource){if(context?.state!=='running')try{context.resume().catch(()=>{})}catch{}return}
 let ctx;
 try{ctx=sharedAudioContext();if(!ctx)return;const g=musicGeneration;const resume=ctx.state==='running'?Promise.resolve():ctx.resume();
   const job=Promise.all([resume,bufferFor(MUSIC_URL)]).then(([,buffer])=>{
    if(g!==musicGeneration||musicHidden||!musicVolume)return;
    const gain=ctx.createGain(),node=ctx.createBufferSource();
    node.buffer=buffer;node.loop=true;musicGain=gain;applyMusicGain(true);node.connect(gain);gain.connect(ctx.destination);node.start(0);musicSource=node;
   }).catch(()=>{if(g===musicGeneration)stopMusic()}).finally(()=>{if(musicPending===job)musicPending=null});
   musicPending=job;
 }catch{stopMusic()}
}
export function configureMusic(volume){
 musicVolume=[0,6,12,20].includes(Number(volume))?Number(volume):12;
 if(!musicVolume){stopMusic();return}applyMusicGain();startMusic();
}
export function unlockMusic(){musicEnabledByGesture=true;startMusic();}
export function setMusicHidden(hidden){musicHidden=Boolean(hidden);if(musicHidden)stopMusic();else startMusic();}


export function normalizeSpeech(s){
 return String(s??'').normalize('NFC').toLowerCase().replace(/[¡!¿?.,;:]/g,'').replace(/-/g,' ').replace(/\s+/g,' ').trim();
}
// Whole MP3 only. No timestamp slices, no inferred word combinations.
export function resolveClip(text,bank){
 const key=normalizeSpeech(text);
 return Object.hasOwn(bank,key)?bank[key]:null;
}
export function hasRecording(pair,language){
 const langs=language==='bi'?['es','en']:[language];
 return langs.some(l=>resolveClip(pair[l],voiceBank[l]||{}));
}
export function stopVoice(){
 generation++;voiceActivity(false);
 if(pauseTimer!==null){clearTimeout(pauseTimer);pauseTimer=null}
 if(cancelCurrent){const cancel=cancelCurrent;cancelCurrent=null;cancel()}
 if(source){try{source.onended=null;source.stop()}catch{}source=null}
 if('speechSynthesis'in window)window.speechSynthesis.cancel();
}
export function available(){return typeof (window.AudioContext||window.webkitAudioContext)==='function'||('speechSynthesis'in window&&'SpeechSynthesisUtterance'in window)}
function deviceVoice(text,l,g,done){
 if(g!==generation)return;
 if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window)){done();return}
 const locale=l==='es'?'es-PA':'en-US',voices=window.speechSynthesis.getVoices();
 const u=new window.SpeechSynthesisUtterance(text);u.lang=locale;u.rate=.83;u.pitch=1.06;
 const compatible=voices.filter(v=>v.lang.toLowerCase().startsWith(l));
 const matching=compatible.find(v=>v.lang.toLowerCase()===locale.toLowerCase()&&v.localService)||compatible.find(v=>v.localService)||compatible.find(v=>v.lang.toLowerCase()===locale.toLowerCase())||compatible[0];
 if(matching)u.voice=matching;
 let finished=false;
 const next=()=>{if(finished)return;finished=true;clearTimeout(watchdog);if(g===generation)done()};
 const watchdog=setTimeout(next,15000);
 cancelCurrent=()=>{finished=true;clearTimeout(watchdog)};
 u.onend=next;u.onerror=next;
 try{window.speechSynthesis.speak(u)}catch{next()}
}
function bufferFor(url){
 if(!buffers.has(url)){
  const promise=fetch(url).then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer()}).then(bytes=>context.decodeAudioData(bytes)).catch(e=>{buffers.delete(url);throw e});
  buffers.set(url,promise);
 }
 return buffers.get(url);
}
function recorded(clip,g,done,fail){
 let settled=false;
 const timeout=setTimeout(()=>finish(false),15000);
 function finish(ok){
  if(settled)return;settled=true;clearTimeout(timeout);
  if(g!==generation)return;
  if(!ok&&source){try{source.onended=null;source.stop()}catch{}source=null}
  cancelCurrent=null;
  if(ok)done();else fail();
 }
 cancelCurrent=()=>{settled=true;clearTimeout(timeout)};
 try{
  sharedAudioContext();
  const resume=context.state==='running'?Promise.resolve():context.resume();
  Promise.all([resume,bufferFor(clip.url)]).then(([,buf])=>{
   if(settled||g!==generation)return;
   try{
    const node=context.createBufferSource();source=node;node.buffer=buf;node.connect(context.destination);
    node.onended=()=>{if(source===node)source=null;finish(true)};
    node.start(0);
   }catch{finish(false)}
  }).catch(()=>finish(false));
 }catch{finish(false)}
}
export function speak(pair,language,enabled=true,onComplete=()=>{},options={}){
 stopVoice();const g=generation;
 if(!enabled||!available()){onComplete();return}
 const langs=language==='bi'?['es','en']:[language];
 const entries=langs.map(l=>({l,text:pair[l],clip:resolveClip(pair[l],voiceBank[l]||{})})).filter(x=>x.text&&(x.clip||options.deviceFallback));
 if(entries.length)voiceActivity(true);
 function next(i){
  if(g!==generation)return;
  if(i>=entries.length){cancelCurrent=null;voiceActivity(false);onComplete();return}
  const {l,text,clip}=entries[i];
  const advance=()=>{if(g!==generation)return;if(i+1<entries.length){pauseTimer=setTimeout(()=>{pauseTimer=null;next(i+1)},LANGUAGE_PAUSE_MS)}else next(i+1)};
  const fallback=()=>{if(options.deviceFallback)deviceVoice(text,l,g,advance);else advance()};
  if(clip&&typeof(window.AudioContext||window.webkitAudioContext)==='function')recorded(clip,g,advance,fallback);
  else fallback();
 }
 next(0);
}
