const KEY='manuland.v1';
export const defaults={lang:'bi',max:20,options:4,adaptive:true,sound:true,deviceFallback:false,round:5,advanceDelay:"normal",musicVolume:12};
export function blank(){return {version:1,settings:{...defaults},stars:0,questions:[],active:{}}}
export function load(storage=globalThis.localStorage){
 try{const s=JSON.parse(storage.getItem(KEY));if(s?.version===1 && Array.isArray(s.questions))return {...blank(),...s,settings:{...defaults,...s.settings}}}catch{}
 return blank();
}
export function save(state,storage=globalThis.localStorage){try{storage.setItem(KEY,JSON.stringify(state));return true}catch{return false}}
export function addAttempt(state,q,correct){
 let record=state.active[q.uid];
 if(!record && state.questions.some(r=>r.id===q.uid))return false;
 if(!record){record={id:q.uid,mode:q.mode,category:q.category,lang:q.lang,concepts:q.concepts,attempts:0,correct:0,first:false,completed:false,at:Date.now()};state.active[q.uid]=record;state.questions.push(record)}
 if(record.completed)return false;
 record.attempts++;if(correct){record.correct++;record.first=record.attempts===1;record.completed=true;state.stars++;delete state.active[q.uid]}
 return true;
}
export function abandon(state,q){if(q)delete state.active[q.uid]}
export function summarize(records,filter={}){
 const rows=records.filter(r=>(!filter.lang||r.lang===filter.lang)&&(!filter.mode||r.mode===filter.mode)&&(!filter.category||r.category===filter.category)&&(!filter.concept||r.concepts.includes(filter.concept)));
 const attempts=rows.reduce((a,r)=>a+r.attempts,0),correct=rows.reduce((a,r)=>a+r.correct,0),first=rows.filter(r=>r.first).length,completed=rows.filter(r=>r.completed).length;
 return {attempts,correct,first,completed,questions:rows.length,percent:attempts?Math.round(100*correct/attempts):null,firstPercent:rows.length?Math.round(100*first/rows.length):null};
}
export function status(s){if(s.questions<5)return 'Por evaluar';if(s.percent<60)return 'Necesita refuerzo';if(s.percent<80)return 'En aprendizaje';if(s.percent<90)return 'Buen progreso';return 'Dominado'}
export function weight(state,concept,lang,mode){
 const relevant=state.questions.filter(r=>r.lang===lang&&r.mode===mode&&r.concepts.includes(concept)).slice(-20);
 const s=summarize(relevant);return s.questions<3?4:s.percent<60?6:s.percent<80?3:s.percent<90?2:1;
}
