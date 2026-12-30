export const categories = [
 {id:'colors',es:'Colores',en:'Colors',icon:'🎨',theme:'pink'},
 {id:'shapes',es:'Formas',en:'Shapes',icon:'🧩',theme:'purple'},
 {id:'numbers',es:'Números',en:'Numbers',icon:'🔢',theme:'blue'},
 {id:'letters',es:'Abecedario',en:'Alphabet',icon:'🔤',theme:'orange'},
 {id:'body',es:'Partes del cuerpo',en:'Body parts',icon:'👦',theme:'teal',learnOnly:true},
 {id:'animals',es:'Animales',en:'Animals',icon:'🦁',theme:'animal-theme',learnOnly:true},
 {id:'fruits',es:'Frutas',en:'Fruits',icon:'🍎',theme:'fruit-theme',learnOnly:true},
 {id:'transport',es:'Transportes',en:'Transportation',icon:'🚂',theme:'transport-theme',learnOnly:true},
 {id:'instruments',es:'Instrumentos',en:'Instruments',icon:'🎸',theme:'instrument-theme',learnOnly:true},
 {id:'sports',es:'Deportes',en:'Sports',icon:'⚽',theme:'sport-theme',learnOnly:true},
 {id:'mixed',es:'Todo mezclado',en:'Mixed',icon:'🌈',theme:'green'}
];
export const modes = [
 {id:'learn',es:'Aprender',en:'Learn',icon:'📚',theme:'green'},
 {id:'practice',es:'Practicar',en:'Practice',icon:'🎯',theme:'blue'},
 {id:'challenge',es:'Desafío',en:'Challenge',icon:'🏆',theme:'orange'}
];
export async function loadContent(){
 const [colors,shapes,numbers,letters] = await Promise.all(['colors','shapes','numbers','letters'].map(async k=>{
  const res=await fetch('./data/'+k+'.json'); if(!res.ok)throw Error(k); return res.json();
 }));
 return {colors,shapes,numbers,letters};
}
const esSmall=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'];
const enSmall=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
export function numberWords(n){
 if(!Number.isInteger(n)||n<0||n>100)throw Error('number out of range');
 if(n===100)return {es:'cien',en:'one hundred'};
 const tens=Math.floor(n/10),unit=n%10;
 return {es:esSmall[n]??['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'][tens]+(unit?' y '+esSmall[unit]:''),en:enSmall[n]??['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'][tens]+(unit?'-'+enSmall[unit]:'')};
}
export function numberItems(max){return Array.from({length:max},(_,i)=>({id:String(i+1),value:i+1,...numberWords(i+1)}))}
export function colorAdjective(c,s,plural=false){
 let w=c.es;
 if(s.gender==='f' && /o$/.test(w))w=w.slice(0,-1)+'a';
 if(plural && !['naranja','rosa','beige'].includes(w))w+=/[^aeiouáéíóú]$/.test(w)?'es':'s';
 return w;
}
export function shapePlural(s){return s.plural??s.es+'s'}
export function speakCount(n,gender){const w=numberWords(n).es;return n===1?(gender==='f'?'una':'un'):n===21?(gender==='f'?'veintiuna':'veintiún'):n%10===1&&n>30?w.slice(0,-3)+(gender==='f'?'una':'un'):w}
