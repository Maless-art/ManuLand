import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ANIMALS,ANIMAL_PAGES,animalPage,renderAnimals,animalArt} from '../js/animals.js';
import {categories} from '../js/content.js';
test('animal atlas: 40 unique animals in 5 complete sheets; learn only',()=>{
 assert.equal(ANIMALS.length,40);
 assert.equal(new Set(ANIMALS.map(a=>a.id)).size,40);
 assert.equal(new Set(ANIMALS.map(a=>a.sheet+':'+a.col+':'+a.row)).size,40);
 assert.equal(categories.find(c=>c.id==='animals').learnOnly,true);
 for(let i=1;i<=5;i++){
  assert.equal(ANIMALS.filter(a=>a.sheet===i).length,8);
  assert.ok(fs.existsSync(new URL('../assets/art/animals/atlas-'+i+'.png',import.meta.url)));
 }
 assert.equal(ANIMAL_PAGES,7);
 assert.deepEqual(Array.from({length:7},(_,i)=>animalPage(i).length),[6,6,6,6,6,6,4]);
 assert.deepEqual(Array.from({length:7},(_,i)=>animalPage(i)).flat(),ANIMALS);
});
test('animal cards: localized labels, image mapping, selected state and page bounds',()=>{
 const html=renderAnimals(0,'bi','cow');assert.match(html,/Vaca \/ Cow/);assert.match(html,/Toro \/ Bull/);assert.match(html,/animal-selected/);
 assert.doesNotMatch(renderAnimals(0,'en'),/Vaca/);assert.match(renderAnimals(0,'en'),/Cow/);
 assert.doesNotMatch(renderAnimals(0,'es'),/Cow/);assert.match(renderAnimals(0,'es'),/Vaca/);
 assert.match(renderAnimals(100,'bi'),/7 \/ 7/);assert.match(renderAnimals(-1,'bi'),/1 \/ 7/);
 assert.match(animalArt(ANIMALS.find(a=>a.id==='dog')),/atlas-2\.png/);
});
