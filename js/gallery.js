// Shared learning-only atlas gallery. Stable IDs support future practice games.
const definitions={
 instruments:{es:'Instrumentos musicales',en:'Musical instruments',icon:'saxophone',items:[
 ['guitar','Guitarra','Guitar'],['piano','Piano','Piano'],['drums','Batería','Drum kit'],
 ['trumpet','Trompeta','Trumpet'],['violin','Violín','Violin'],['flute','Flauta','Flute'],
 ['saxophone','Saxofón','Saxophone'],['accordion','Acordeón','Accordion'],['maracas','Maracas','Maracas'],
 ['tambourine','Pandereta','Tambourine'],['xylophone','Xilófono','Xylophone'],['harmonica','Armónica','Harmonica'],
 ['ukulele','Ukelele','Ukulele'],['electric-guitar','Guitarra eléctrica','Electric guitar'],['harp','Arpa','Harp'],
 ['bongos','Bongós','Bongos'],['clarinet','Clarinete','Clarinet'],['triangle','Triángulo','Triangle']
 ]},
 sports:{es:'Deportes',en:'Sports',icon:'soccer',items:[
 ['soccer','Fútbol','Soccer'],['basketball','Baloncesto','Basketball'],['baseball','Béisbol','Baseball'],
 ['tennis','Tenis','Tennis'],['swimming','Natación','Swimming'],['cycling','Ciclismo','Cycling'],
 ['volleyball','Voleibol','Volleyball'],['boxing','Boxeo','Boxing'],['running','Carrera','Running'],
 ['gymnastics','Gimnasia','Gymnastics'],['skating','Patinaje','Roller skating'],['karate','Karate','Karate'],
 ['golf','Golf','Golf'],['bowling','Bolos','Bowling'],['table-tennis','Tenis de mesa','Table tennis'],
 ['football','Fútbol americano','American football'],['surfing','Surf','Surfing'],['archery','Tiro con arco','Archery']
 ]}
};
export const GALLERIES=Object.fromEntries(Object.entries(definitions).map(([id,g])=>[id,{...g,id,ratios:[1,1,1],items:g.items.map(([id,es,en],i)=>({id,es,en,sheet:1+Math.floor(i/6),col:i%3,row:Math.floor(i%6/3)}))}]));
const tr=(es,en,l)=>l==='es'?es:l==='en'?en:es+' / '+en;
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bound=(g,p)=>Math.max(0,Math.min(Math.ceil(g.items.length/6)-1,Math.floor(p)||0));
export function galleryPage(id,p){const g=GALLERIES[id],n=bound(g,p);return g.items.slice(n*6,(n+1)*6)}
export function galleryArt(id,v){return '<span class="animal-art gallery-art" aria-hidden="true" style="background-image:url(./assets/art/'+id+'/atlas-'+v.sheet+'.png);--sx:'+(v.col*50)+'%;--sy:'+(v.row*100)+'%;--animal-ratio:'+GALLERIES[id].ratios[v.sheet-1]+'"></span>'}
export function galleryIcon(id){const g=GALLERIES[id];return galleryArt(id,g.items.find(v=>v.id===g.icon))}
export function renderGallery(id,p,lang,selected=null){
 const g=GALLERIES[id],page=bound(g,p),pages=Math.ceil(g.items.length/6);
 const btn=(id,char,es,en,disabled)=>'<button type="button" class="icon-button '+(disabled?'inactive':'')+'" data-action="'+id+'" aria-label="'+safe(tr(es,en,lang))+'" '+(disabled?'disabled':'')+'>'+char+'</button>';
 return '<main class="learn-view animal-world gallery-world '+id+'-world"><h1>'+safe(tr(g.es,g.en,lang))+'</h1><section class="learn-grid animal-grid gallery-grid">'+galleryPage(id,page).map(v=>'<button type="button" class="answer learn-card animal-card gallery-card'+(v.id===selected?' animal-selected':'')+'" data-action="gallery-item" data-id="'+v.id+'" aria-pressed="'+(v.id===selected)+'">'+galleryArt(id,v)+'<span class="animal-name">'+safe(tr(v.es,v.en,lang))+'</span></button>').join('')+'</section><div class="pager">'+btn('prev','◀','Anterior','Previous',page===0)+'<span>'+(page+1)+' / '+pages+'</span>'+btn('next-page','▶','Siguiente','Next',page===pages-1)+'</div></main>';
}
