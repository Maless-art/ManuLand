// Stable vehicle IDs and atlas coordinates for future practice scenes.
const entries=[
 ['car','Automóvil','Car','land'],['pickup','Camioneta','Pickup truck','land'],['truck','Camión','Truck','land'],['bus','Autobús','Bus','land'],
 ['motorcycle','Motocicleta','Motorcycle','land'],['bicycle','Bicicleta','Bicycle','land'],['taxi','Taxi','Taxi','land'],['train','Tren','Train','land'],
 ['tractor','Tractor','Tractor','land'],['scooter','Patinete','Scooter','land'],['subway','Metro','Subway','land'],['van','Furgoneta','Van','land'],
 ['airplane','Avión','Airplane','air'],['helicopter','Helicóptero','Helicopter','air'],['balloon','Globo aerostático','Hot air balloon','air'],['ship','Barco','Ship','water'],
 ['motorboat','Lancha','Motorboat','water'],['sailboat','Velero','Sailboat','water'],['canoe','Canoa','Canoe','water'],['submarine','Submarino','Submarine','water'],
 ['cruise','Crucero','Cruise ship','water'],['ambulance','Ambulancia','Ambulance','emergency'],['firetruck','Camión de bomberos','Fire truck','emergency'],['policecar','Auto de policía','Police car','emergency']
];
export const TRANSPORT_RATIOS=[1,1,1];
export const TRANSPORT=entries.map(([id,es,en,group],i)=>({id,es,en,group,sheet:1+Math.floor(i/8),col:i%4,row:Math.floor(i%8/4)}));
export const TRANSPORT_PAGE_SIZE=6;
export const TRANSPORT_PAGES=Math.ceil(TRANSPORT.length/TRANSPORT_PAGE_SIZE);
const bound=p=>Math.max(0,Math.min(TRANSPORT_PAGES-1,Math.floor(p)||0));
export const transportPage=p=>TRANSPORT.slice(bound(p)*TRANSPORT_PAGE_SIZE,(bound(p)+1)*TRANSPORT_PAGE_SIZE);
const tr=(es,en,l)=>l==='es'?es:l==='en'?en:es+' / '+en;
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function transportArt(v){return '<span class="animal-art transport-art" aria-hidden="true" style="background-image:url(./assets/art/transport/atlas-'+v.sheet+'.png);--sx:'+(v.col*100/3)+'%;--sy:'+(v.row*100)+'%;--animal-ratio:'+TRANSPORT_RATIOS[v.sheet-1]+'"></span>'}
export function renderTransport(p,lang,selected=null){
 const page=bound(p);
 const btn=(id,char,es,en,disabled)=>'<button type="button" class="icon-button '+(disabled?'inactive':'')+'" data-action="'+id+'" aria-label="'+safe(tr(es,en,lang))+'" '+(disabled?'disabled':'')+'>'+char+'</button>';
 return '<main class="learn-view animal-world transport-world"><h1>'+safe(tr('Medios de transporte','Transportation',lang))+'</h1><section class="learn-grid animal-grid transport-grid">'+transportPage(page).map(v=>'<button type="button" class="answer learn-card animal-card transport-card'+(v.id===selected?' animal-selected':'')+'" data-action="transport-item" data-id="'+v.id+'" aria-pressed="'+(v.id===selected)+'">'+transportArt(v)+'<span class="animal-name">'+safe(tr(v.es,v.en,lang))+'</span></button>').join('')+'</section><div class="pager">'+btn('prev','◀','Anterior','Previous',page===0)+'<span>'+(page+1)+' / '+TRANSPORT_PAGES+'</span>'+btn('next-page','▶','Siguiente','Next',page===TRANSPORT_PAGES-1)+'</div></main>';
}
