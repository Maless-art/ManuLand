// Stable fruit IDs, localized vocabulary and atlas coordinates.
// Sheets 1 and 2 contain 4x2 cells; sheet 3 contains 2x2 cells.
const entries=[
 ['apple','Manzana','Apple'],['pear','Pera','Pear'],['pineapple','Piña','Pineapple'],['banana','Banana','Banana'],
 ['kiwi','Kiwi','Kiwi'],['orange','Naranja','Orange'],['strawberry','Fresa','Strawberry'],['grape','Uva','Grape'],
 ['peach','Melocotón (durazno)','Peach'],['watermelon','Sandía','Watermelon'],['mango','Mango','Mango'],['melon','Melón','Melon'],
 ['papaya','Papaya','Papaya'],['coconut','Coco','Coconut'],['lemon','Limón','Lemon'],['tangerine','Mandarina','Tangerine'],
 ['cherry','Cereza','Cherry'],['blueberry','Arándano','Blueberry'],['guava','Guayaba','Guava'],['passionfruit','Maracuyá','Passion fruit']
];
export const FRUIT_ATLASES=[{cols:4,rows:2,ratio:1.0},{cols:4,rows:2,ratio:1.0},{cols:2,rows:2,ratio:1.0}];
export const FRUITS=entries.map(([id,es,en],i)=>{
 const sheet=i<8?1:i<16?2:3;
 const local=i-(sheet-1)*8,cols=FRUIT_ATLASES[sheet-1].cols;
 return {id,es,en,sheet,col:local%cols,row:Math.floor(local/cols)};
});
export const FRUIT_PAGE_SIZE=6;
export const FRUIT_PAGES=Math.ceil(FRUITS.length/FRUIT_PAGE_SIZE);
const bounded=p=>Math.max(0,Math.min(FRUIT_PAGES-1,Math.floor(p)||0));
export const fruitPage=p=>FRUITS.slice(bounded(p)*FRUIT_PAGE_SIZE,(bounded(p)+1)*FRUIT_PAGE_SIZE);
const tr=(es,en,lang)=>lang==='es'?es:lang==='en'?en:es+' / '+en;
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function fruitArt(f){
 const a=FRUIT_ATLASES[f.sheet-1];
 return '<span class="animal-art fruit-art" aria-hidden="true" style="background-image:url(./assets/art/fruits/atlas-'+f.sheet+'.png);--sx:'+(f.col*100/(a.cols-1))+'%;--sy:'+(f.row*100/(a.rows-1))+'%;--animal-ratio:'+a.ratio+';--fruit-cols:'+(a.cols*100)+'%;--fruit-rows:'+(a.rows*100)+'%"></span>';
}
export function renderFruits(p,lang,selected=null){
 const page=bounded(p);
 const btn=(id,char,es,en,disabled)=>'<button type="button" class="icon-button '+(disabled?'inactive':'')+'" data-action="'+id+'" aria-label="'+safe(tr(es,en,lang))+'" '+(disabled?'disabled':'')+'>'+char+'</button>';
 return '<main class="learn-view animal-world fruit-world"><h1>'+safe(tr('Frutas','Fruits',lang))+'</h1><section class="learn-grid animal-grid fruit-grid">'+fruitPage(page).map(f=>'<button type="button" class="answer learn-card animal-card fruit-card'+(f.id===selected?' animal-selected':'')+'" data-action="fruit-item" data-id="'+f.id+'" aria-pressed="'+(f.id===selected)+'">'+fruitArt(f)+'<span class="animal-name">'+safe(tr(f.es,f.en,lang))+'</span></button>').join('')+'</section><div class="pager">'+btn('prev','◀','Anterior','Previous',page===0)+'<span>'+(page+1)+' / '+FRUIT_PAGES+'</span>'+btn('next-page','▶','Siguiente','Next',page===FRUIT_PAGES-1)+'</div></main>';
}
