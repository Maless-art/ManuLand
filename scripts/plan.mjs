import fs from 'node:fs';
import {numberWords,colorAdjective,shapePlural,speakCount} from '../js/content.js';
const read=k=>JSON.parse(fs.readFileSync(new URL('../data/'+k+'.json',import.meta.url)));
const colors=read('colors'),shapes=read('shapes'),letters=read('letters');
const plan=[];
const normalize=s=>s.normalize('NFC').toLowerCase().replace(/[¡!¿?.,;:]/g,'').replace(/-/g,' ').replace(/\s+/g,' ').trim();
for(const lang of ['es','en']){
 const seen=new Set();
 const add=(dest,text)=>{const key=normalize(text);if(seen.has(key))return;seen.add(key);dest.push({key,text})};
 const words=[],numbers=[],prompts=[],extra=[];
 for(const c of colors){add(words,c[lang]);if(lang==='es')add(words,colorAdjective(c,{gender:'f'}));}
 for(const s of shapes){add(words,s[lang]);if(shapes.indexOf(s)<3)add(words,lang==='es'?shapePlural(s):s.en+'s')}
 for(const l of letters){if(lang==='es')add(words,'Letra '+l.es);else if(!l.spanishOnly)add(words,'Letter '+l.letter)}
 if(lang==='en'){add(words,'This letter belongs to the Spanish alphabet.');add(words,'Spanish letter N with a tilde')}
 for(let n=1;n<=100;n++)if(n<=30||n%10===0)add(numbers,numberWords(n)[lang]);
 if(lang==='es')for(const t of ['y','un','veintiún'])add(extra,t);
 for(const x of lang==='es'?['Encuentra el','Encuentra la','Encuentra el color','Encuentra el número','Encuentra','minúscula']:['Find the','Find the color','Find number','Find','Find the lowercase'])add(prompts,x);
 for(const c of colors)add(prompts,lang==='es'?'¡Encuentra el color '+c.es+'!':'Find the color '+c.en+'!');
 for(const s of shapes)add(prompts,lang==='es'?'¡Encuentra '+(s.gender==='f'?'la ':'el ')+s.es+'!':'Find the '+s.en+'!');
 const feedback=lang==='es'?['¡Muy bien, Manuelito!','¡Excelente, Manuelito!','¡Fantástico!','¡Lo hiciste genial!','¡Lo lograste, Manuelito!','¡Inténtalo otra vez!','¡Vamos, tú puedes!','¡Encuentra el triángulo azul!']:['Great job, Manuelito!','Excellent, Manuelito!','Fantastic!','You did great!','You did it, Manuelito!','Try again!','Come on, you can do it!','Find the blue triangle!'];
 for(const f of feedback)add(prompts,f);
 const groups=[['bank',[...words,...numbers,...prompts,...extra]]];
 for(const [type,items] of groups){let batch=[],cursor=0,index=0;const flush=()=>{if(!batch.length)return;plan.push({id:lang+'-'+type+'-'+(++index),lang,seconds:Math.round(cursor*10)/10,rows:batch});batch=[];cursor=0};
  for(const entry of items){const slot=entry.text.split(' ').length>=4?3.8:entry.text.split(' ').length>=2?3.2:2.8;
   if(cursor+slot>115)flush();
   batch.push({...entry,start:Math.round((cursor+.5)*10)/10,end:Math.round((cursor+slot-.7)*10)/10,from:Math.round(cursor*10)/10,to:Math.round((cursor+slot)*10)/10});
   cursor+=slot;
  }flush()
 }
}
fs.writeFileSync('/tmp/manuland-voice-plan.json',JSON.stringify(plan,null,2));console.log(plan.map(p=>[p.id,p.rows.length,p.seconds]));console.log('Total',plan.reduce((a,b)=>a+b.rows.length,0));
