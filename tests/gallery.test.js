import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GALLERIES,galleryPage,galleryArt,galleryIcon,renderGallery} from '../js/gallery.js';
import {categories} from '../js/content.js';
test('two new learning-only worlds: 18 unique concepts each, three six-card pages',()=>{
 for(const [id,g] of Object.entries(GALLERIES)){
  assert.equal(g.items.length,18);assert.equal(new Set(g.items.map(x=>x.id)).size,18);
  assert.equal(new Set(g.items.map(x=>x.sheet+':'+x.col+':'+x.row)).size,18);
  assert.equal(categories.find(x=>x.id===id).learnOnly,true);
  assert.deepEqual([0,1,2].flatMap(p=>galleryPage(id,p)),g.items);
  for(const v of g.items){assert.ok(v.col<3&&v.row<2);assert.ok(fs.existsSync(new URL('../assets/art/'+id+'/atlas-'+v.sheet+'.png',import.meta.url)));}
  assert.match(galleryIcon(id),new RegExp(id+'/atlas-'+g.items.find(v=>v.id===g.icon).sheet));
 }
});
test('gallery bilingual labels, selection, navigation and positioning',()=>{
 assert.match(renderGallery('instruments',0,'bi','guitar'),/Guitarra \/ Guitar/);
 assert.match(renderGallery('instruments',0,'bi','guitar'),/animal-selected/);
 assert.doesNotMatch(renderGallery('instruments',0,'es'),/>Guitar</);
 assert.doesNotMatch(renderGallery('instruments',0,'en'),/Guitarra/);
 assert.match(renderGallery('sports',99,'bi'),/3 \/ 3/);
 assert.match(renderGallery('sports',-1,'bi'),/1 \/ 3/);
 assert.match(galleryArt('sports',GALLERIES.sports.items.at(-1)),/atlas-3\.png.*--sx:100%.*--sy:100%/);
});
