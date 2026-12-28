import fs from 'node:fs';
import {voiceBank} from '../js/voice-bank.js';
const assets=['./','./index.html','./manifest.webmanifest','./css/styles.css','./js/app.js','./js/content.js','./js/engine.js','./js/progress.js','./js/audio.js','./js/voice-bank.js','./data/colors.json','./data/shapes.json','./data/numbers.json','./data/letters.json','./assets/icons/icon-192.png','./assets/icons/icon-512.png','./assets/icons/maskable-512.png',...new Set([...Object.values(voiceBank.es),...Object.values(voiceBank.en)].map(x=>x.url))];
let sw=fs.readFileSync('sw.js','utf8').replace(/const CACHE=.*?;/,"const CACHE='manuland-v0.2.0';").replace(/const ASSETS=.*?;/,'const ASSETS='+JSON.stringify(assets)+';');
fs.writeFileSync('sw.js',sw);
let test=fs.readFileSync('tests/sw.test.js','utf8').replaceAll('manuland-v0.1.1','manuland-v0.2.0').replace(/added.length,\d+/,'added.length,'+assets.length);
fs.writeFileSync('tests/sw.test.js',test);
console.log(assets.length,'cached assets');
