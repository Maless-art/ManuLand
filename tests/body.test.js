import test from 'node:test';
import assert from 'node:assert/strict';
import {BODY_PARTS,BODY_ANGLES,BODY_POINTS,initialBody,rotateBody,selectBody,switchBodyView,renderBody} from '../js/body.js';
import {categories} from '../js/content.js';
test('body world: 22 concepts, valid coordinates, four orientations, learn only',()=>{
 assert.equal(BODY_PARTS.length,22);assert.equal(new Set(BODY_PARTS.map(p=>p.id)).size,22);assert.equal(BODY_ANGLES.length,4);
 assert.equal(categories.find(c=>c.id==='body').learnOnly,true);
 for(const p of BODY_PARTS){assert.ok(p.es&&p.en);assert.ok(Object.values(BODY_POINTS).some(v=>v[p.id]));}
 for(const view of Object.values(BODY_POINTS))for(const points of Object.values(view))for(const [x,y] of points)assert.ok(x>=0&&x<=100&&y>=0&&y<=100);
});
test('body world: selection, zoom, language, auto-turn and wrap',()=>{
 let s=initialBody();assert.equal(rotateBody(s,-1).angle,3);assert.equal(rotateBody({...s,angle:3},1).angle,0);
 s=selectBody(s,'bottom');assert.equal(s.angle,2);assert.match(renderBody(s,'bi'),/Nalguitas \/ Buttocks/);
 s=selectBody(s,'eyes');assert.equal(s.angle,0);assert.equal(s.view,'face');assert.match(renderBody(s,'en'),/<strong>Eyes<\/strong>/);
 assert.doesNotMatch(renderBody(s,'en'),/Nariz/);
 s=selectBody(s,'fingers');assert.equal(s.view,'hands');assert.match(renderBody(s,'bi'),/Dedos \/ Fingers/);
 s=selectBody(s,'toes');assert.equal(s.view,'feet');assert.match(renderBody(s,'bi'),/Dedos de los pies \/ Toes/);
 s=switchBodyView(s,'body');assert.equal(s.selected,null);
 for(const p of BODY_PARTS){const selected=selectBody(s,p.id);assert.equal(selected.selected,p.id);assert.ok(renderBody(selected,'es').includes('<strong>'+p.es+'</strong>'));}
});
