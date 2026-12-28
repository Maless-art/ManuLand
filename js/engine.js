import {numberItems,numberWords,colorAdjective,shapePlural,speakCount} from './content.js';
import {weight} from './progress.js';
export function shuffle(a,rng=Math.random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const pick=(a,rng)=>a[Math.floor(rng()*a.length)];
let serial=0;
function choose(items,state,lang,mode,rng,exclude){
 const pool=items.filter(x=>x.key!==exclude);const actual=pool.length?pool:items;
 if(!state.settings.adaptive)return pick(actual,rng);
 const weights=actual.map(x=>weight(state,x.key,lang,mode));let n=rng()*weights.reduce((a,b)=>a+b,0);
 for(let i=0;i<actual.length;i++){n-=weights[i];if(n<0)return actual[i]}return actual.at(-1);
}
export function catalog(content,max,lang="bi"){return [...content.colors.map(x=>({...x,key:'colors:'+x.id,category:'colors'})),...content.shapes.map(x=>({...x,key:'shapes:'+x.id,category:'shapes'})),...numberItems(max).map(x=>({...x,key:'numbers:'+x.id,category:'numbers'})),...content.letters.filter(x=>lang!=='en'||!x.spanishOnly).map(x=>({...x,key:'letters:'+x.id,category:'letters'}))]}
function simpleOption(x){if(x.category==='letters')return {id:x.key,type:'letter',letter:x.letter,es:x.es,en:x.en};return x.category==='colors'?{id:x.key,type:'color',color:x.hex,es:x.es,en:x.en}:x.category==='shapes'?{id:x.key,type:'shape',shape:x.id,color:'#4984ed',es:x.es,en:x.en}:{id:x.key,type:'number',value:x.value,es:x.es,en:x.en}}
export function createQuestion({content,state,mode,category,lang=state.settings.lang,rng=Math.random,previous=null}){
 const items=catalog(content,state.settings.max,lang), count=Math.max(2,Math.min(6,state.settings.options));
 const pool=items.filter(x=>category==='mixed'||x.category===category);
 const target=choose(pool,state,lang,mode,rng,previous?.concepts[0]);
 let prompt,options,answer,concepts=[target.key],kind='identify';
 if(target.category==='letters'){
  const peers=items.filter(x=>x.category==='letters'&&x.key!==target.key);
  const lower=mode==='challenge';
  const make=x=>({...simpleOption(x),letter:lower?x.letter.toLocaleLowerCase('es'):x.letter});
  options=shuffle([make(target),...shuffle(peers,rng).slice(0,count-1).map(make)],rng);
  answer=target.key;
  const en=target.spanishOnly?'Spanish letter N with a tilde':'letter '+target.letter;
  prompt=lower?{es:'¡Encuentra la letra '+target.es+' minúscula!',en:'Find the lowercase '+en+'!'}:{es:'¡Encuentra la letra '+target.es+'!',en:'Find the '+en+'!'};
  kind=lower?'letter-case':'letter-identify';
 }else if(mode==='challenge' && ['colors','shapes'].includes(target.category)){
  const c=target.category==='colors'?target:pick(content.colors,rng),s=target.category==='shapes'?target:pick(content.shapes,rng);
  concepts=[target.key,...[('colors:'+c.id),('shapes:'+s.id)].filter(k=>k!==target.key)];
  const all=content.colors.flatMap(color=>content.shapes.map(shape=>({id:color.id+'-'+shape.id,type:'shape',shape:shape.id,color:color.hex,es:shape.es+' '+colorAdjective(color,shape),en:color.en+' '+shape.en})));
  answer=c.id+'-'+s.id;
  const correct=all.find(o=>o.id===answer);
  const sameShape=shuffle(all.filter(o=>o.shape===s.id&&o.id!==answer),rng);
  const sameColor=shuffle(all.filter(o=>o.color===c.hex&&o.id!==answer),rng);
  const distractors=shuffle([...sameShape.slice(0,Math.ceil((count-1)/2)),...sameColor.slice(0,Math.floor((count-1)/2))],rng);
  options=shuffle([correct,...distractors],rng);
  prompt={es:'¡Encuentra '+(s.gender==='f'?'la ':'el ')+correct.es+'!',en:'Find the '+correct.en+'!'};
  kind='color-shape';
 }else if(mode==='challenge'&&target.category==='numbers'){
  const n=target.value;const c=pick(content.colors.filter(x=>x.id!=='white'),rng);const s=pick(content.shapes.slice(0,3),rng);
  const other=shuffle(numberItems(state.settings.max).filter(x=>x.value!==n),rng).slice(0,count-1);
  const make=x=>({id:'count:'+x.value,type:'group',value:x.value,shape:s.id,color:c.hex,es:String(x.value),en:String(x.value)});
  options=shuffle([make(target),...other.map(make)],rng);answer='count:'+n;
  prompt={es:'¡Encuentra '+speakCount(n,s.gender)+' '+(n===1?s.es:shapePlural(s))+'!',en:'Find '+numberWords(n).en+' '+s.en+(n===1?'':'s')+'!'};
  kind='quantity';
 }else{
  const peers=items.filter(x=>x.category===target.category&&x.key!==target.key);
  options=shuffle([simpleOption(target),...shuffle(peers,rng).slice(0,count-1).map(simpleOption)],rng);
  answer=target.key;
  const article=target.category==='shapes'?(target.gender==='f'?'la ':'el '):target.category==='numbers'?'el número ':'el color ';
  prompt={es:'¡Encuentra '+article+target.es+'!',en:'Find '+(target.category==='numbers'?'number ':target.category==='colors'?'the color ':'the ')+target.en+'!'};
 }
 return {uid:Date.now().toString(36)+'-'+(++serial)+'-'+Math.random().toString(36).slice(2,8),mode,category:target.category,lang,concepts,prompt,options,answer,kind};
}
export {simpleOption};
