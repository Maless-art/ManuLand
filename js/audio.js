import {voiceBank} from './voice-bank.js';
let generation=0;
let context=null;
let source=null;
const buffers=new Map();
let cancelCurrent=null;
export function normalizeSpeech(s){return String(s??'').normalize('NFC').toLowerCase().replace(/[¡!¿?.,;:]/g,'').replace(/-/g,' ').replace(/\s+/g,' ').trim()}
export function resolveClips(text,bank){
 const words=normalizeSpeech(text).split(' ').filter(Boolean);
 if(!words.length)return [];
 // Prefer a complete recording; otherwise find a full segmentation with the fewest clips.
 const best=Array(words.length+1).fill(null);best[words.length]=[];
 for(let i=words.length-1;i>=0;i--){
  for(let j=words.length;j>i;j--){
   const key=words.slice(i,j).join(' ');
   if(Object.hasOwn(bank,key)&&best[j]!==null){
    const candidate=[bank[key],...best[j]];
    if(best[i]===null||candidate.length<best[i].length)best[i]=candidate;
   }
  }
 }
 return best[0];
}
export function stopVoice(){
 generation++;
 if(cancelCurrent){const cancel=cancelCurrent;cancelCurrent=null;cancel()}
 if(source){try{source.onended=null;source.stop()}catch{}source=null}
 if('speechSynthesis'in window)window.speechSynthesis.cancel();
}
export function available(){return typeof (window.AudioContext||window.webkitAudioContext)==='function'||('speechSynthesis'in window&&'SpeechSynthesisUtterance'in window)}
function deviceVoice(text,l,g,done){
 if(g!==generation)return;
 if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window)){done();return}
 const locale=l==='es'?'es-PA':'en-US',voices=window.speechSynthesis.getVoices();
 const u=new SpeechSynthesisUtterance(text);u.lang=locale;u.rate=.83;u.pitch=1.06;
 const compatible=voices.filter(v=>v.lang.toLowerCase().startsWith(l));
 const matching=compatible.find(v=>v.lang.toLowerCase()===locale.toLowerCase()&&v.localService)||compatible.find(v=>v.localService)||compatible.find(v=>v.lang.toLowerCase()===locale.toLowerCase())||compatible[0];
 if(matching)u.voice=matching;
 let finished=false;const next=()=>{if(finished)return;finished=true;clearTimeout(watchdog);if(g===generation)done()};
 const watchdog=setTimeout(next,15000);
 // Cancel also clears the fallback watchdog on navigation.
 cancelCurrent=()=>{finished=true;clearTimeout(watchdog)};
 u.onend=next;u.onerror=next;window.speechSynthesis.speak(u);
}
function bufferFor(url){
 if(!buffers.has(url)){
  const promise=fetch(url).then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer()}).then(bytes=>context.decodeAudioData(bytes)).catch(e=>{buffers.delete(url);throw e});
  buffers.set(url,promise);
 }
 return buffers.get(url);
}
function recorded(clips,g,done,fail){
 let settled=false;
 const timeout=setTimeout(()=>finish(false),12000);
 function finish(ok){
  if(settled)return;settled=true;clearTimeout(timeout);
  if(g!==generation)return;
  if(!ok&&source){try{source.onended=null;source.stop()}catch{}source=null}
  if(ok)done();else fail();
 }
 cancelCurrent=()=>{settled=true;clearTimeout(timeout)};
 try{
  const Ctor=window.AudioContext||window.webkitAudioContext;
  if(!context)context=new Ctor();
  const resume=context.state==='running'?Promise.resolve():context.resume();
  Promise.all([resume,...clips.map(clip=>bufferFor(clip.url))]).then(([, ...decoded])=>{
   if(settled||g!==generation)return;
   function next(i){
    if(settled||g!==generation)return;
    if(i===clips.length){finish(true);return}
    const clip=clips[i],buf=decoded[i];
    if(clip.start+clip.duration>buf.duration+.06){finish(false);return}
    try{
     const node=context.createBufferSource();source=node;node.buffer=buf;node.connect(context.destination);
     node.onended=()=>{if(source===node)source=null;next(i+1)};
     node.start(0,clip.start,clip.duration);
    }catch{finish(false)}
   }
   next(0);
  }).catch(()=>finish(false));
 }catch{finish(false)}
}
export function speak(pair,language,enabled=true,onComplete=()=>{}){
 stopVoice();const g=generation;
 if(!enabled||!available()){onComplete();return}
 const langs=language==='bi'?['es','en']:[language];
 function next(i){
  if(g!==generation)return;
  if(i>=langs.length){cancelCurrent=null;onComplete();return}
  const l=langs[i],text=pair[l];if(!text){next(i+1);return}
  const clips=resolveClips(text,voiceBank[l]||{});
  const fallback=()=>deviceVoice(text,l,g,()=>next(i+1));
  if(clips?.length&&typeof (window.AudioContext||window.webkitAudioContext)==='function')recorded(clips,g,()=>next(i+1),fallback);
  else fallback();
 }
 next(0);
}
