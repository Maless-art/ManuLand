let generation=0;
export function stopVoice(){generation++;if('speechSynthesis'in window)window.speechSynthesis.cancel()}
export function available(){return 'speechSynthesis'in window&&'SpeechSynthesisUtterance'in window}
export function speak(pair,language,enabled=true){
 stopVoice();if(!enabled||!available())return;
 const g=generation;const langs=language==='bi'?['es','en']:[language];const voices=window.speechSynthesis.getVoices();
 function next(i){
  if(g!==generation||i>=langs.length)return;
  const l=langs[i],locale=l==='es'?'es-PA':'en-US';
  const u=new SpeechSynthesisUtterance(pair[l]);u.lang=locale;u.rate=.83;u.pitch=1.06;
  const compatible=voices.filter(v=>v.lang.toLowerCase().startsWith(l));
  const matching=compatible.find(v=>v.lang.toLowerCase()===locale.toLowerCase()&&v.localService)||compatible.find(v=>v.localService)||compatible.find(v=>v.lang.toLowerCase()===locale.toLowerCase())||compatible[0];
  if(matching)u.voice=matching;
  u.onend=()=>next(i+1);u.onerror=()=>next(i+1);
  window.speechSynthesis.speak(u);
 }
 next(0);
}
