// Separate, learn-only body world. Coordinates are percentages of a single
// sprite cell. Four illustrated views, not a real-time 3D mesh.
export const BODY_PARTS=[
 ['hair','Cabello','Hair','face'],['head','Cabeza','Head','face'],
 ['eyes','Ojos','Eyes','face'],['ears','Orejas','Ears','face'],
 ['eyebrows','Cejas','Eyebrows','face'],['nose','Nariz','Nose','face'],
 ['cheeks','Mejillas','Cheeks','face'],['mouth','Boca','Mouth','face'],
 ['teeth','Dientes','Teeth','face'],
 ['shoulders','Hombros','Shoulders','body'],['belly','Barriguita','Tummy','body'],
 ['arms','Brazos','Arms','body'],['hands','Manos','Hands','body'],
 ['fingers','Dedos','Fingers','body'],['elbows','Codos','Elbows','body'],
 ['navel','Ombligo','Belly button','body'],['legs','Piernas','Legs','body'],
 ['private','Pipí','Penis','body'],['knees','Rodillas','Knees','body'],
 ['feet','Pies','Feet','body'],['toes','Dedos de los pies','Toes','body'],
 ['bottom','Nalguitas','Buttocks','body']
].map(([id,es,en,group])=>({id,es,en,group}));
export const BODY_ANGLES=[
 {id:'front',es:'Frente',en:'Front',x:0,y:0},
 {id:'right',es:'Lateral derecho',en:'Right side',x:100,y:0},
 {id:'back',es:'Espalda',en:'Back',x:100,y:100},
 {id:'left',es:'Lateral izquierdo',en:'Left side',x:0,y:100}
];
const FRONT={
 hair:[[49,7]],head:[[49,12]],eyes:[[45,18],[53,18]],ears:[[37,21],[61,21]],eyebrows:[[44,16],[54,16]],nose:[[49,21.5]],cheeks:[[42,23],[56,23]],mouth:[[45.5,26.8]],teeth:[[50,25.4]],
 shoulders:[[37,36],[61,36]],belly:[[49,50]],arms:[[32,46],[66,46]],hands:[[25,57],[74,57]],fingers:[[22,61],[76,61]],elbows:[[28,51],[70,51]],navel:[[49,55]],legs:[[39,84],[58,84]],private:[[49,65]],knees:[[40,79],[57,79]],feet:[[39,91],[59,91]],toes:[[38,94],[61,94]]
};
const RIGHT={
 hair:[[38,8]],head:[[43,14]],eyes:[[52,18]],ears:[[39,21]],eyebrows:[[52,16]],nose:[[56,21.7]],cheeks:[[49,23]],mouth:[[53.5,28]],teeth:[[55,25]],
 shoulders:[[42,36]],belly:[[52,50]],arms:[[40,46]],hands:[[43,58]],fingers:[[44,63]],elbows:[[41,53]],navel:[[52,55]],legs:[[39,84]],knees:[[40,79]],feet:[[41,92]],toes:[[49,94]]
};
const LEFT={
 hair:[[54,8]],head:[[49,14]],eyes:[[41,18]],ears:[[56,21]],eyebrows:[[41,16]],nose:[[37,22]],cheeks:[[44,23]],mouth:[[39.8,28]],teeth:[[38.3,25]],
 shoulders:[[51,36]],belly:[[42,50]],arms:[[51,46]],hands:[[48,59]],fingers:[[49,63]],elbows:[[51,53]],navel:[[41,55]],legs:[[51,84]],knees:[[50,79]],feet:[[49,92]],toes:[[42,94]]
};
const BACK={
 hair:[[46,8]],head:[[46,15]],ears:[[33,21],[59,21]],shoulders:[[32,36],[60,36]],arms:[[26,46],[66,46]],hands:[[20,58],[71,58]],fingers:[[18,62],[73,62]],elbows:[[23,52],[69,52]],legs:[[35,85],[54,85]],knees:[[35,79],[54,79]],feet:[[34,93],[56,93]],bottom:[[37,65],[54,65]]
};
export const BODY_POINTS={front:FRONT,right:RIGHT,back:BACK,left:LEFT};
// Resolve overlapping touch targets by nearest visible marker, not paint order.
export function nearestBodyPart(points,x,y){
 let best=null, distance=Infinity;
 for(const p of points){
  const d=Math.hypot(p.x-x,p.y-y);
  if(d<distance&&d<=p.radius){best=p.id;distance=d}
 }
 return best;
}
export function initialBody(){return {angle:0,view:'body',selected:null}}
export function rotateBody(s,delta){const angle=(s.angle+delta+4)%4,part=s.selected;return {...s,angle,selected:part&&BODY_POINTS[BODY_ANGLES[angle].id][part]?part:null}}
export function switchBodyView(s,view){return {...s,view,selected:null,angle:view==='face'&&s.angle===2?0:s.angle}}
const detailView=p=>['hands','fingers'].includes(p.id)?'hands':['feet','toes'].includes(p.id)?'feet':p.group;
export function selectBody(s,id){const part=BODY_PARTS.find(x=>x.id===id);if(!part)return s;let angle=s.angle;if(!BODY_POINTS[BODY_ANGLES[angle].id][id])angle=id==='bottom'?2:0;return {...s,angle,view:detailView(part),selected:id}}
export function bodyLocation(angle,id){return BODY_POINTS[BODY_ANGLES[angle].id][id]||[]}
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tr=(es,en,lang)=>lang==='es'?es:lang==='en'?en:es+' / '+en;
const translate=(p,l)=>tr(p.es,p.en,l);
export function renderBody(s,lang){
 const angle=BODY_ANGLES[s.angle],part=BODY_PARTS.find(x=>x.id===s.selected),face=s.view==='face',hands=s.view==='hands',feet=s.view==='feet',detail=face||hands||feet;
 const zoom=face?2.8:hands?4.1:feet?2.65:1;
 const centerX=face?[49,45,46,50][s.angle]:hands?[24,43,20,49][s.angle]:feet?[49,43,45,48][s.angle]:50;
 const centerY=face?16.5:hands?58.5:feet?89.5:50;
 const tx=detail?50-centerX*zoom:0,ty=detail?50-centerY*zoom:0;
 const pointList=BODY_PARTS.filter(p=>hands?['hands','fingers'].includes(p.id):feet?['feet','toes'].includes(p.id):p.group===s.view&&(face?p.id!=='head':true));
 const pinList=face?(s.selected==='head'?[BODY_PARTS.find(p=>p.id==='head'),...pointList]:pointList):detail?pointList:[BODY_PARTS.find(p=>p.id==='head'),...pointList];
 const spots=pinList.flatMap(p=>bodyLocation(s.angle,p.id).map(([x,y],i)=>{
   const xx=tx+x*zoom,yy=ty+y*zoom;
   if(xx<3||xx>97||yy<3||yy>97)return '';
   const selected=p.id===s.selected;
   return '<button class="body-pin'+(selected?' chosen':'')+'" data-action="body-part" data-id="'+p.id+'" style="--px:'+xx+'%;--py:'+yy+'%" aria-label="'+safe(translate(p,lang))+'" aria-pressed="'+selected+'" title="'+safe(translate(p,lang))+'"><span></span></button>';
 })).join('');
 const chips=pointList.map(p=>'<button type="button" class="body-chip'+(p.id===s.selected?' chosen':'')+'" data-action="body-part" data-id="'+p.id+'" aria-pressed="'+(p.id===s.selected)+'">'+safe(translate(p,lang))+'</button>').join('');
 const headChip=face?'<button type="button" class="body-chip'+(s.selected==='head'?' chosen':'')+'" data-action="body-part" data-id="head" aria-pressed="'+(s.selected==='head')+'">'+safe(tr('Cabeza','Head',lang))+'</button>':'';
 const viewBtn=(id,es,en)=>'<button class="body-view-button'+(s.view===id?' active':'')+'" data-action="body-view" data-id="'+id+'" aria-pressed="'+(s.view===id)+'">'+safe(tr(es,en,lang))+'</button>';
 return '<main class="body-world"><h1>'+safe(tr('Partes del cuerpo','Body parts',lang))+'</h1><section class="body-layout"><div class="body-figure-panel"><div class="body-view-tabs">'+viewBtn('body','Cuerpo','Body')+viewBtn('face','Rostro','Face')+viewBtn('hands','Manos','Hands')+viewBtn('feet','Pies','Feet')+'</div><div class="body-stage '+(detail?'detail-stage':'')+'" data-body-stage><div class="body-art" aria-hidden="true" style="--bg-x:'+angle.x+'%;--bg-y:'+angle.y+'%;--zoom:'+zoom+';--tx:'+tx+'%;--ty:'+ty+'%"></div>'+spots+'</div><div class="body-rotation"><button class="icon-button" data-action="body-rotate" data-id="-1" aria-label="'+safe(tr('Girar a la izquierda','Rotate left',lang))+'">↶</button><span>'+safe(translate(angle,lang))+'</span><button class="icon-button" data-action="body-rotate" data-id="1" aria-label="'+safe(tr('Girar a la derecha','Rotate right',lang))+'">↷</button></div></div><div class="body-info"><div class="body-selected" aria-live="polite">'+(part?'<strong>'+safe(translate(part,lang))+'</strong>':'<strong>'+safe(tr('¡Toca una parte!','Touch a body part!',lang))+'</strong>')+'</div><div class="body-chips">'+headChip+chips+'</div><p class="fine">'+safe(tr('Toca una zona o su nombre. Desliza para girar.','Tap a spot or its name. Swipe to rotate.',lang))+'</p></div></section></main>';
}
