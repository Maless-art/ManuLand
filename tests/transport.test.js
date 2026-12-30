import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {TRANSPORT,TRANSPORT_PAGES,transportPage,renderTransport,transportArt} from '../js/transport.js';
import {categories} from '../js/content.js';
test('24 vehicles, distinct sprites, four pages and learn only',()=>{
 assert.equal(TRANSPORT.length,24);assert.equal(new Set(TRANSPORT.map(x=>x.id)).size,24);
 assert.equal(new Set(TRANSPORT.map(x=>x.sheet+':'+x.col+':'+x.row)).size,24);
 assert.deepEqual([1,2,3].map(i=>TRANSPORT.filter(x=>x.sheet===i).length),[8,8,8]);
 assert.deepEqual(new Set(TRANSPORT.map(x=>x.group)),new Set(['land','air','water','emergency']));
 assert.equal(categories.find(c=>c.id==='transport').learnOnly,true);
 assert.equal(TRANSPORT_PAGES,4);assert.deepEqual([0,1,2,3].map(i=>transportPage(i).length),[6,6,6,6]);
 assert.deepEqual([0,1,2,3].flatMap(transportPage),TRANSPORT);
 for(const v of TRANSPORT){assert.ok(v.col<4&&v.row<2);assert.ok(fs.existsSync(new URL('../assets/art/transport/atlas-'+v.sheet+'.png',import.meta.url)));}
});
test('localized transport learning cards and correct coordinates',()=>{
 assert.match(renderTransport(0,'bi','car'),/Automóvil \/ Car/);
 assert.match(renderTransport(0,'bi','car'),/animal-selected/);
 assert.doesNotMatch(renderTransport(0,'es'),/Car/);
 assert.doesNotMatch(renderTransport(0,'en'),/Automóvil/);
 assert.match(renderTransport(100,'bi'),/4 \/ 4/);assert.match(renderTransport(-1,'bi'),/1 \/ 4/);
 assert.match(transportArt(TRANSPORT.find(v=>v.id==='policecar')),/atlas-3\.png.*--sx:100%.*--sy:100%/);
 assert.match(transportArt(TRANSPORT.find(v=>v.id==='pickup')),/--sx:33\.333/);
});
