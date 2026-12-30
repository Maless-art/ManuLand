// Each atlas contains 8 unique animals: 4 columns x 2 rows.
// Keep the stable IDs when adding recordings or future practice questions.
const entries=[
 ['cow','Vaca','Cow','farm'],['bull','Toro','Bull','farm'],['sheep','Oveja','Sheep','farm'],['pig','Cerdito','Pig','farm'],
 ['hen','Gallina','Hen','farm'],['rooster','Gallo','Rooster','farm'],['chick','Pollito','Chick','farm'],['duck','Pato','Duck','farm'],
 ['horse','Caballo','Horse','farm'],['dog','Perro','Dog','pets'],['cat','Gato','Cat','pets'],['rabbit','Conejo','Rabbit','pets'],
 ['lion','León','Lion','wild'],['tiger','Tigre','Tiger','wild'],['wolf','Lobo','Wolf','wild'],['fox','Zorro','Fox','wild'],
 ['bear','Oso','Bear','wild'],['elephant','Elefante','Elephant','wild'],['zebra','Cebra','Zebra','wild'],['camel','Camello','Camel','wild'],
 ['giraffe','Jirafa','Giraffe','wild'],['monkey','Mono','Monkey','wild'],['shark','Tiburón','Shark','water'],['fish','Pez','Fish','water'],
 ['snake','Serpiente','Snake','reptiles'],['turtle','Tortuga','Turtle','reptiles'],['frog','Rana','Frog','reptiles'],['crocodile','Cocodrilo','Crocodile','reptiles'],
 ['parrot','Loro','Parrot','birds'],['toucan','Tucán','Toucan','birds'],['eagle','Águila','Eagle','birds'],['butterfly','Mariposa','Butterfly','bugs'],
 ['spider','Araña','Spider','bugs'],['cockroach','Cucaracha','Cockroach','bugs'],['mosquito','Mosquito','Mosquito','bugs'],['bee','Abeja','Bee','bugs'],
 ['trex','Tiranosaurio rex','Tyrannosaurus rex','dinosaurs'],['triceratops','Triceratops','Triceratops','dinosaurs'],['brachiosaurus','Braquiosaurio','Brachiosaurus','dinosaurs'],['stegosaurus','Estegosaurio','Stegosaurus','dinosaurs']
];
// The atlas cell aspect ratios are populated from the actual artwork.
export const ATLAS_RATIOS=[1.0, 1.0, 1.0, 1.0, 1.0];
export const ANIMALS=entries.map(([id,es,en,group],i)=>({id,es,en,group,sheet:1+Math.floor(i/8),col:i%4,row:Math.floor(i%8/4)}));
export const ANIMAL_PAGE_SIZE=6;
export const ANIMAL_PAGES=Math.ceil(ANIMALS.length/ANIMAL_PAGE_SIZE);
export const animalPage=p=>ANIMALS.slice(Math.max(0,Math.min(ANIMAL_PAGES-1,p))*ANIMAL_PAGE_SIZE, (Math.max(0,Math.min(ANIMAL_PAGES-1,p))+1)*ANIMAL_PAGE_SIZE);
const tr=(es,en,lang)=>lang==='es'?es:lang==='en'?en:es+' / '+en;
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function animalArt(a){return '<span class="animal-art" aria-hidden="true" style="background-image:url(./assets/art/animals/atlas-'+a.sheet+'.png);--sx:'+(a.col*100/3)+'%;--sy:'+(a.row*100)+'%;--animal-ratio:'+ATLAS_RATIOS[a.sheet-1]+'"></span>'}
export function renderAnimals(page,lang,selected=null){
 page=Math.max(0,Math.min(ANIMAL_PAGES-1,page));
 const btn=(id,char,es,en,disabled)=>'<button type="button" class="icon-button '+(disabled?'inactive':'')+'" data-action="'+id+'" aria-label="'+safe(tr(es,en,lang))+'" '+(disabled?'disabled':'')+'>'+char+'</button>';
 return '<main class="learn-view animal-world"><h1>'+safe(tr('Animales','Animals',lang))+'</h1><section class="learn-grid animal-grid">'+animalPage(page).map(a=>'<button type="button" class="answer learn-card animal-card'+(a.id===selected?' animal-selected':'')+'" data-action="animal-item" data-id="'+a.id+'" aria-pressed="'+(a.id===selected)+'">'+animalArt(a)+'<span class="animal-name">'+safe(tr(a.es,a.en,lang))+'</span></button>').join('')+'</section><div class="pager">'+btn('prev','◀','Anterior','Previous',page===0)+'<span>'+(page+1)+' / '+ANIMAL_PAGES+'</span>'+btn('next-page','▶','Siguiente','Next',page===ANIMAL_PAGES-1)+'</div></main>';
}
