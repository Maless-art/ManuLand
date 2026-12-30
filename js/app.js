import {categories,modes,loadContent} from './content.js?v=0.4.0-preview.5';
import {catalog,createQuestion,simpleOption} from './engine.js';
import {load,save,addAttempt,abandon,summarize,status} from './progress.js?v=0.4.0-preview.5';
import {speak,stopVoice,available,hasRecording,configureMusic,unlockMusic,setMusicHidden} from './audio.js?v=0.4.0-preview.5';
import {initialBody,rotateBody,switchBodyView,selectBody,renderBody,nearestBodyPart} from './body.js?v=0.4.0-preview.5';
import {ANIMALS,renderAnimals,animalArt} from './animals.js?v=0.4.0-preview.5';
import {FRUITS,renderFruits,fruitArt} from './fruits.js?v=0.4.0-preview.5';
import {TRANSPORT,renderTransport,transportArt} from './transport.js?v=0.4.0-preview.5';
import {GALLERIES,renderGallery,galleryIcon} from './gallery.js?v=0.4.0-preview.5';
const app=document.querySelector('#app');
let animalSelected=null,fruitSelected=null,transportSelected=null,gallerySelected=null;
let bodyState=initialBody(),bodySwipe=null,bodySwipeUntil=0;
let state=load(),content,screen='home',mode='learn',category='colors',q=null,questionLang=null,round=0,feedback=null,filterLang='',filterMode='',filterCat='',installEvent=null,storageOK=true;
let wrong=new Set(),learnPage=0,advanceTimer=null,spoken=null,feedbackMessage=null;
const cheers=[{es:'¡Muy bien!',en:'Great job!'},{es:'¡Excelente!',en:'Excellent!'},{es:'¡Fantástico!',en:'Fantastic!'},{es:'¡Lo hiciste genial!',en:'You did great!'}];
const encouragement=[{es:'¡Inténtalo otra vez!',en:'Try again!'},{es:'¡Vamos, tú puedes!',en:'Come on, you can do it!'}];
const chooseVoice=items=>items[Math.floor(Math.random()*items.length)];
const learningVoice=x=>x.category==='letters'?{es:'Letra '+x.es,en:x.spanishOnly?'':'Letter '+x.letter}:x;
function questionVoice(){if(q.category!=='letters'||hasRecording(q.prompt,q.lang))return q.prompt;const target=catalog(content,state.settings.max,q.lang).find(x=>x.key===q.concepts[0]);return target?learningVoice(target):q.prompt;}
function scheduleAdvance(){clearTimeout(advanceTimer);if(screen==='play'&&feedback==='correct'&&state.settings.advanceDelay!=='manual')advanceTimer=setTimeout(advance,({fast:1000,normal:3000,slow:5000}[state.settings.advanceDelay]||3000));}
const tr=(es,en,l=state.settings.lang)=>l==='es'?es:l==='en'?en:es+' / '+en;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,icon,label,extra='')=>'<button type="button" class="icon-button '+extra+'" data-action="'+action+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+icon+'</button>';
function persist(){storageOK=save(state)}
function say(pair,onComplete){spoken=pair;speak(pair,questionLang||state.settings.lang,state.settings.sound,onComplete,{deviceFallback:state.settings.deviceFallback})}
function leave(){clearTimeout(advanceTimer);stopVoice();spoken=null;if(q)abandon(state,q);q=null;questionLang=null;feedback=null;feedbackMessage=null;wrong.clear();persist()}
function go(to){leave();screen=to;render()}
function label(x){return tr(x.es,x.en)}
const title=(es,en)=>'<h1>'+esc(tr(es,en))+'</h1>';
function header(){
 return '<header><div class="nav-left">'+(screen==='home'?'<span class="brand-small">ManuLand</span>':button('back','←',tr('Atrás','Back'))+button('home','⌂',tr('Inicio','Home')))+'</div><div class="nav-right"><span class="star-total" aria-label="Estrellas">⭐ <b>'+state.stars+'</b></span><button class="language" data-action="language" '+(screen==='play'?'disabled title="Cambia el idioma desde el menú"':'')+' aria-label="Cambiar idioma">'+({es:'🇵🇦 ES',en:'🇺🇸 EN',bi:'🌎 ES + EN'}[state.settings.lang])+'</button>'+button('sound',state.settings.sound?'🔊':'🔇',tr('Sonido','Sound'))+button('parents','⚙',tr('Padres','Parents'))+'</div></header>';
}
function tile(x,action){return '<button class="tile '+x.theme+'" data-action="'+action+'" data-id="'+x.id+'"><span class="tile-art" aria-hidden="true">'+(x.id==='animals'?animalArt(ANIMALS.find(a=>a.id==='lion')):x.id==='fruits'?fruitArt(FRUITS.find(f=>f.id==='apple')):x.id==='transport'?transportArt(TRANSPORT.find(v=>v.id==='train')):GALLERIES[x.id]?galleryIcon(x.id):x.icon)+'</span><strong>'+esc(tr(x.es,x.en))+'</strong></button>'}
function home(){
 return '<main class="home"><section class="hero"><div class="hero-logo" aria-label="ManuLand">'+[...'ManuLand'].map((l,i)=>'<span style="--i:'+i+'">'+l+'</span>').join('')+'</div><p>'+esc(tr('¡Aprendamos jugando!','Let’s learn through play!'))+'</p></section><section class="tiles modes">'+modes.map(m=>tile(m,'mode')).join('')+'</section><div class="home-footer"><button class="secondary" data-action="install">📲 '+esc(tr('Instalar juego','Install game'))+'</button><span class="version">v0.4.0-preview.5</span></div></main>';
}
function worlds(){return '<main class="worlds">'+title('Elige un mundo','Choose a world')+'<section class="tiles worlds-grid">'+categories.filter(c=>mode==='learn'?c.id!=='mixed':!c.learnOnly).map(c=>tile(c,'world')).join('')+'</section></main>'}
function graphic(o){
 const style='--color:'+esc(o.color||'#4984ed');
 if(o.type==='letter')return '<span class="letter-art" aria-hidden="true">'+esc(o.letter)+'</span>';
 if(o.type==='number')return '<span class="number-art" aria-hidden="true">'+o.value+'</span>';
 if(o.type==='group'){const cols=Math.min(10,Math.ceil(Math.sqrt(o.value)));return '<span class="quantity" style="--cols:'+cols+';--color:'+esc(o.color)+'" aria-hidden="true">'+Array.from({length:o.value},()=>'<i class="shape '+esc(o.shape)+'"></i>').join('')+'</span>'}
 return '<span class="shape '+(o.type==='color'?'swatch':esc(o.shape))+'" style="'+style+'" aria-hidden="true"></span>';
}
function learning(){
 if(GALLERIES[category])return renderGallery(category,learnPage,state.settings.lang,gallerySelected);
 if(category==='transport')return renderTransport(learnPage,state.settings.lang,transportSelected);
 if(category==='fruits')return renderFruits(learnPage,state.settings.lang,fruitSelected);
 if(category==='animals')return renderAnimals(learnPage,state.settings.lang,animalSelected);
 if(category==='body')return renderBody(bodyState,state.settings.lang);
 const items=catalog(content,state.settings.max,state.settings.lang).filter(x=>x.category===category);
 const per=6,pages=Math.ceil(items.length/per);learnPage=Math.min(learnPage,pages-1);
 const c=categories.find(x=>x.id===category);
 const hasAudio=state.settings.deviceFallback||items.some(x=>hasRecording(learningVoice(x),state.settings.lang));
 return '<main class="learn-view">'+title(c.es,c.en)+'<p class="instruction">'+esc(hasAudio?tr('Toca para escuchar','Tap to listen'):tr('Grabaciones pendientes','Recordings coming soon'))+'</p><section class="learn-grid">'+items.slice(learnPage*per,(learnPage+1)*per).map(x=>'<button class="answer learn-card'+(x.category==='letters'?' letter-card':'')+'" data-action="learn-item" data-id="'+x.key+'">'+graphic(simpleOption(x))+'<span'+(x.category==='letters'?' class="letter-lower"':'')+'>'+esc(x.category==='letters'?x.letter.toLowerCase():label(x))+'</span></button>').join('')+'</section><div class="pager">'+button('prev','◀',tr('Anterior','Previous'),learnPage===0?'inactive':'')+'<span>'+(learnPage+1)+' / '+pages+'</span>'+button('next-page','▶',tr('Siguiente','Next'),learnPage+1===pages?'inactive':'')+'</div></main>';
}
function newQuestion(prev){
 q=createQuestion({content,state,mode,category,lang:state.settings.lang,previous:prev});
 questionLang=q.lang;wrong.clear();feedback=null;feedbackMessage=null;screen='play';render();say(questionVoice());
}
function play(){
 const prompt=tr(q.prompt.es,q.prompt.en,q.lang);
 const canPlay=feedback!=='correct'&&state.settings.sound&&(hasRecording(questionVoice(),q.lang)||state.settings.deviceFallback);
 const repeatLabel=canPlay?tr('Repetir instrucción','Repeat instruction'):tr('Audio no disponible','Audio unavailable');
 return '<main class="play"><div class="round-top"><span class="dots">'+Array.from({length:state.settings.round},(_,i)=>'<i class="'+(i<round?'done':'')+'"></i>').join('')+'</span><span>'+round+' / '+state.settings.round+'</span></div><div class="prompt"><button class="speak" data-action="repeat" '+(canPlay?'':'disabled')+' aria-label="'+esc(repeatLabel)+'" title="'+esc(repeatLabel)+'">'+(canPlay?'🔊':'🔇')+'</button><h1>'+esc(prompt)+'</h1></div><section class="answers" style="--options:'+q.options.length+'">'+q.options.map(o=>'<button class="answer quiz-card '+(feedback==='correct'&&o.id===q.answer?'correct':wrong.has(o.id)?'try-again':'')+'" data-action="answer" data-id="'+esc(o.id)+'" aria-label="'+esc(q.kind==='quantity'?String(o.value):tr(o.es,o.en,q.lang))+'" '+(feedback==='correct'?'disabled':'')+'>'+graphic(o)+'</button>').join('')+'</section><div class="feedback" aria-live="polite">'+(feedback==='correct'?'🌟 '+esc(tr(feedbackMessage.es,feedbackMessage.en,q.lang)):feedback==='wrong'?'💛 '+esc(tr(feedbackMessage.es,feedbackMessage.en,q.lang)):'')+'</div>'+(feedback==='correct'?'<button class="primary next-question" data-action="next-question">'+esc(tr('Continuar','Continue'))+' ▶</button>':'')+'</main>';
}
function finish(){
 return '<main class="finish"><div class="celebration">🏆</div>'+title('¡Lo lograste!','You did it!')+'<p>'+esc(tr('¡Ganaste '+(round+5)+' estrellas!','You earned '+(round+5)+' stars!'))+'</p><div class="finish-buttons"><button class="primary" data-action="again">▶ '+esc(tr('Jugar otra vez','Play again'))+'</button><button class="secondary" data-action="home">⌂ '+esc(tr('Inicio','Home'))+'</button></div></main>';
}
function options(values,value){return values.map(([v,l])=>'<option value="'+esc(v)+'" '+(String(v)===String(value)?'selected':'')+'>'+esc(l)+'</option>').join('')}
function parent(){
 const filter={lang:filterLang,mode:filterMode,category:filterCat};
 const records=state.questions;const s=summarize(records,filter);
 const rows=catalog(content,state.settings.max,filterLang||'bi').filter(x=>!filterCat||x.category===filterCat).map(x=>{
 const p=summarize(records,{lang:filterLang,mode:filterMode,concept:x.key});return {x,p};
 }).sort((a,b)=>(a.p.questions<5?1:0)-(b.p.questions<5?1:0)||(a.p.percent??101)-(b.p.percent??101));
 const difficulty=rows.filter(r=>r.p.questions>=5&&r.p.percent<60);
 return '<main class="parents"><h1>Panel de papá y mamá</h1><section class="panel"><h2>Configuración</h2><div class="settings-grid"><label>Idioma<select data-setting="lang">'+options([['es','Español'],['en','English'],['bi','Bilingüe']],state.settings.lang)+'</select></label><label>Números del 1 al<select data-setting="max">'+options(content.numbers.presets.map(n=>[n,n]),state.settings.max)+'</select></label><label>Opciones por pregunta<select data-setting="options">'+options([2,3,4,5,6].map(n=>[n,n]),state.settings.options)+'</select></label><label>Preguntas por ronda<select data-setting="round">'+options([5,10,15].map(n=>[n,n]),state.settings.round)+'</select></label><label>Ritmo de avance<select data-setting="advanceDelay">'+options([['fast','Rápido · 1 s'],['normal','Normal · 3 s'],['slow','Pausado · 5 s'],['manual','Manual']],state.settings.advanceDelay)+'</select></label><label>Música de fondo<select data-setting="musicVolume">'+options([[0,'Sin música'],[6,'Muy suave · 6 %'],[12,'Suave · 12 %'],[20,'Moderada · 20 %']],state.settings.musicVolume)+'</select></label><label class="toggle"><input type="checkbox" data-setting="adaptive" '+(state.settings.adaptive?'checked':'')+'> Aprendizaje adaptativo</label><label class="toggle"><input type="checkbox" data-setting="sound" '+(state.settings.sound?'checked':'')+'> Voces naturales</label><label class="toggle"><input type="checkbox" data-setting="deviceFallback" '+(state.settings.deviceFallback?'checked':'')+'> Voz del dispositivo para audios pendientes</label></div><p class="fine">Etapa de prueba: colores, formas, números del 1 al 20 y abecedario (139 grabaciones). A partir de 21, las voces naturales están pendientes. Las instrucciones completas y felicitaciones grabadas están pendientes; las preguntas de letras usan el nombre grabado de la letra objetivo. El respaldo del dispositivo está desactivado por defecto.</p></section><section class="panel"><h2>Progreso</h2><div class="filters"><label>Idioma<select data-filter="lang">'+options([['','Todos'],['es','Español'],['en','Inglés'],['bi','Bilingüe']],filterLang)+'</select></label><label>Modo<select data-filter="mode">'+options([['','Todos'],['practice','Practicar'],['challenge','Desafío']],filterMode)+'</select></label><label>Categoría<select data-filter="cat">'+options([['','Todas'],...categories.filter(c=>c.id!=='mixed'&&!c.learnOnly).map(c=>[c.id,c.es])],filterCat)+'</select></label></div><div class="metrics"><div><strong>'+ (s.percent===null?'—':s.percent+'%') +'</strong><span>Precisión · '+s.correct+'/'+s.attempts+'</span></div><div><strong>'+(s.firstPercent===null?'—':s.firstPercent+'%')+'</strong><span>Primer acierto · '+s.first+'/'+s.questions+'</span></div><div><strong>'+s.completed+'/'+s.questions+'</strong><span>Preguntas completadas</span></div></div><div class="notice">'+(difficulty.length?'Reforzar: '+difficulty.slice(0,8).map(r=>esc(r.x.es)).join(', '):'No hay dificultades confirmadas con al menos 5 preguntas por concepto.')+'</div><div class="table-scroll"><table><thead><tr><th>Elemento</th><th>Aciertos / intentos</th><th>Primer acierto</th><th>Estado</th></tr></thead><tbody>'+rows.map(({x,p})=>'<tr><td>'+esc(x.category==='letters'?x.letter+' · '+x.es:x.es+' / '+x.en)+'</td><td>'+(p.attempts?p.correct+'/'+p.attempts+' · '+p.percent+'%':'—')+'</td><td>'+(p.questions?p.first+'/'+p.questions:'—')+'</td><td>'+status(p)+'</td></tr>').join('')+'</tbody></table></div><p class="fine">En desafíos combinados, el resultado se atribuye a ambos conceptos sin identificar cuál causó el error. Las preguntas bilingües se registran por separado. Aprender no se puntúa.</p></section><section class="panel"><h2>Datos locales</h2><p class="fine">Los datos se guardan en este navegador, no se sincronizan con otros dispositivos.</p><button class="secondary" data-action="export">Exportar progreso (JSON)</button> <button class="danger" data-action="reset">Borrar progreso</button><p class="fine">'+(available()?'Audios ElevenLabs (Beatriz y Belle B); respaldo del dispositivo opcional. Voces: elevenlabs.io.':'Este navegador no ofrece reproducción de voz.')+'</p></section></main>';
}
function render(){
 document.documentElement.lang=state.settings.lang==='en'?'en':'es';
 app.innerHTML=header()+({home,worlds,learn:learning,play,finish,parents:parent}[screen]())+(!storageOK?'<aside class="warning">No se pudo guardar el progreso local.</aside>':'');
}
function advance(){
 if(screen!=='play'||feedback!=='correct')return;
 clearTimeout(advanceTimer);stopVoice();
 if(round>=state.settings.round){state.stars+=5;persist();q=null;questionLang=null;screen='finish';render();say({es:'¡Lo lograste!',en:'You did it!'});return}
 newQuestion(q);
}
function parentGate(){if(screen==='parents')return go('home');const result=window.prompt('Solo adultos: ¿cuánto es 7 + 8?');if(result?.trim()==='15')go('parents')}
app.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;unlockMusic();const a=b.dataset.action,id=b.dataset.id;
 if(a==='home')return go('home');
 if(a==='back')return go(['learn','play','finish'].includes(screen)?'worlds':'home');
 if(a==='parents')return parentGate();
 if(a==='language'){
  if(screen==='play')return; // idioma fijo durante cada pregunta: evita mezclar estadísticas
  state.settings.lang={bi:'es',es:'en',en:'bi'}[state.settings.lang];learnPage=0;persist();stopVoice();render();return;
 }
 if(a==='sound'){state.settings.sound=!state.settings.sound;persist();stopVoice();render();if(screen==='play'&&feedback==='correct'){clearTimeout(advanceTimer);say(feedbackMessage,scheduleAdvance)}else if(state.settings.sound&&spoken)say(spoken);return}
 if(a==='mode'){mode=id;go('worlds');return}
 if(a==='world'){const world=categories.find(c=>c.id===id);if(!world||(world.learnOnly&&mode!=='learn'))return;category=id;learnPage=0;animalSelected=null;fruitSelected=null;transportSelected=null;gallerySelected=null;round=0;bodyState=initialBody();if(mode==='learn')go('learn');else{leave();newQuestion()}return}
 if(screen==='learn'&&category==='body'){if(a==='body-rotate'){bodyState=rotateBody(bodyState,Number(id));render();return}if(a==='body-part'){if(e.detail>0&&b.closest?.('[data-body-stage]'))return;if(Date.now()<bodySwipeUntil)return;bodyState=selectBody(bodyState,id);render();return}if(a==='body-view'){bodyState=switchBodyView(bodyState,id);render();return}}
 if(a==='fruit-item'&&screen==='learn'&&category==='fruits'&&FRUITS.some(x=>x.id===id)){fruitSelected=id;render();return}
 if(a==='gallery-item'&&screen==='learn'&&GALLERIES[category]?.items.some(x=>x.id===id)){gallerySelected=id;render();return}
 if(a==='transport-item'&&screen==='learn'&&category==='transport'&&TRANSPORT.some(x=>x.id===id)){transportSelected=id;render();return}
 if(a==='animal-item'&&screen==='learn'&&category==='animals'&&ANIMALS.some(x=>x.id===id)){animalSelected=id;render();return}
 if(a==='learn-item'){const x=catalog(content,state.settings.max,state.settings.lang).find(x=>x.key===id);if(x){say(learningVoice(x));b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}return}
 if(a==='prev'||a==='next-page'){if(b.classList.contains('inactive'))return;learnPage+=a==='prev'?-1:1;animalSelected=null;fruitSelected=null;transportSelected=null;gallerySelected=null;stopVoice();render();return}
 if(a==='repeat'){if(q&&feedback!=='correct')say(questionVoice());return}
 if(a==='answer'&&q&&feedback!=='correct'){
  const correct=id===q.answer;if(!addAttempt(state,q,correct))return;
  if(correct){round++;feedback='correct';feedbackMessage=chooseVoice(cheers);persist();render();say(feedbackMessage,scheduleAdvance)}
  else{wrong.add(id);feedback='wrong';feedbackMessage=chooseVoice(encouragement);persist();render();say(feedbackMessage)}return;
 }
 if(a==='next-question')return advance();
 if(a==='again'){round=0;leave();newQuestion();return}
 if(a==='install'){
  if(installEvent){installEvent.prompt();installEvent=null}else alert('iPhone/iPad: Safari → Compartir → Añadir a pantalla de inicio. Android/Chrome: menú → Instalar aplicación o Añadir a pantalla de inicio.');return;
 }
 if(a==='export'){
  const u=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=u;link.download='manuland-progreso.json';link.click();setTimeout(()=>URL.revokeObjectURL(u),1000);return;
 }
 if(a==='reset'&&confirm('¿Borrar todos los intentos y estrellas? No se puede deshacer.')){state.questions=[];state.active={};state.stars=0;persist();render()}
});
// A tap uses its initial contact position; only a deliberate horizontal swipe turns the figure.
app.addEventListener('pointerdown',e=>{
 const stage=e.target.closest('[data-body-stage]');
 if(screen==='learn'&&category==='body'&&stage&&e.isPrimary!==false&&e.button===0){
  bodySwipe={x:e.clientX,y:e.clientY,id:e.pointerId,stage};
 }else if(e.isPrimary!==false)bodySwipe=null;
});
app.addEventListener('pointerup',e=>{
 if(!bodySwipe||e.pointerId!==bodySwipe.id)return;
 const tap=bodySwipe;bodySwipe=null;
 if(screen!=='learn'||category!=='body')return;
 const dx=e.clientX-tap.x,dy=e.clientY-tap.y;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){
  bodySwipeUntil=Date.now()+250;bodyState=rotateBody(bodyState,dx<0?1:-1);render();return;
 }
 if(Math.hypot(dx,dy)>24)return;
 const points=Array.from(tap.stage.querySelectorAll('.body-pin')).map(b=>{
  const r=b.getBoundingClientRect();
  return {id:b.dataset.id,x:r.left+r.width/2,y:r.top+r.height/2,radius:Math.max(27,r.width/2,r.height/2)};
 });
 const id=nearestBodyPart(points,tap.x,tap.y);
 if(id){unlockMusic();bodyState=selectBody(bodyState,id);render()}
});
app.addEventListener('pointercancel',e=>{if(bodySwipe?.id===e.pointerId)bodySwipe=null});
app.addEventListener('change',e=>{
 const t=e.target;if(t.dataset.setting){state.settings[t.dataset.setting]=t.type==='checkbox'?t.checked:['max','options','round','musicVolume'].includes(t.dataset.setting)?Number(t.value):t.value;if(t.dataset.setting==='musicVolume'){configureMusic(state.settings.musicVolume);unlockMusic()}persist();render()}
 if(t.dataset.filter){if(t.dataset.filter==='lang')filterLang=t.value;if(t.dataset.filter==='mode')filterMode=t.value;if(t.dataset.filter==='cat')filterCat=t.value;render()}
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});
window.addEventListener('pagehide',()=>{setMusicHidden(true);stopVoice();if(q)abandon(state,q);persist()});
document.addEventListener?.('visibilitychange',()=>setMusicHidden(document.hidden));
window.addEventListener('pageshow',()=>setMusicHidden(Boolean(document.hidden)));
configureMusic(state.settings.musicVolume);
try{content=await loadContent();state.active={};state.settings.max=Math.max(2,Math.min(content.numbers.maxAllowed,Number(state.settings.max)||content.numbers.defaultMax));render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn)}catch(e){app.textContent='No se pudo cargar ManuLand. Abre la aplicación desde un servidor web.';console.error(e)}
