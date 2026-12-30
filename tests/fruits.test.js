import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {FRUITS,FRUIT_PAGES,FRUIT_ATLASES,fruitPage,renderFruits,fruitArt} from '../js/fruits.js';
import {categories} from '../js/content.js';
test('20 distinct fruits, 3 filled atlases, 4 pages, learn only',()=>{
 assert.equal(FRUITS.length,20);assert.equal(new Set(FRUITS.map(x=>x.id)).size,20);
 assert.equal(new Set(FRUITS.map(x=>x.sheet+':'+x.col+':'+x.row)).size,20);
 assert.deepEqual(FRUIT_ATLASES.map((a,i)=>FRUITS.filter(f=>f.sheet===i+1).length),[8,8,4]);
 assert.equal(categories.find(c=>c.id==='fruits').learnOnly,true);
 for(const f of FRUITS){const a=FRUIT_ATLASES[f.sheet-1];assert.ok(f.col<a.cols&&f.row<a.rows);assert.ok(fs.existsSync(new URL('../assets/art/fruits/atlas-'+f.sheet+'.png',import.meta.url)));}
 assert.equal(FRUIT_PAGES,4);
 assert.deepEqual([0,1,2,3].map(i=>fruitPage(i).length),[6,6,6,2]);
 assert.deepEqual([0,1,2,3].flatMap(fruitPage),FRUITS);
});
test('fruit learning cards: localized names, selection, correct atlas coordinates',()=>{
 assert.match(renderFruits(0,'bi','apple'),/Manzana \/ Apple/);
 assert.match(renderFruits(0,'bi','apple'),/animal-selected/);
 assert.doesNotMatch(renderFruits(0,'es'),/Apple/);
 assert.doesNotMatch(renderFruits(0,'en'),/Manzana/);
 assert.match(renderFruits(1,'bi'),/Melocotón \(durazno\) \/ Peach/);
 assert.match(renderFruits(100,'bi'),/4 \/ 4/);assert.match(renderFruits(-1,'bi'),/1 \/ 4/);
 assert.match(fruitArt(FRUITS.find(f=>f.id==='passionfruit')),/atlas-3\.png.*--sx:100%.*--sy:100%.*--fruit-cols:200%/);
 assert.match(fruitArt(FRUITS.find(f=>f.id==='pear')),/--sx:33\.333/);
});
