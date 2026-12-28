/* Optional integration test: requires Playwright and Chromium; app has no dependencies. */
const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:390,height:844}});
await context.addInitScript(()=>{
 window.__spoken=[];
 Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],cancel(){},speak(u){window.__spoken.push({text:u.text,lang:u.lang});setTimeout(()=>u.onend?.(),10)}}});
});
const page=await context.newPage();let errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://localhost:8765');await page.locator('[data-action=mode]').first().waitFor();
await page.screenshot({path:'/tmp/manuland-home.png'});
const click=(action,id)=>page.locator('[data-action="'+action+'"]'+(id?'[data-id="'+id+'"]':'')).click();
page.once('dialog',d=>d.accept('15'));await click('parents');await page.locator('[data-setting=deviceFallback]').check();await click('home');await click('mode','learn');await click('world','numbers');assert.equal(await page.locator('.learn-card').count(),6);
await click('learn-item','numbers:1');await page.waitForTimeout(500);
assert.deepEqual(await page.evaluate(()=>window.__spoken),[]); // number one now uses natural recordings, not TTS
await click('next-page');assert.ok(await page.locator('[data-id="numbers:7"]').count());await click('home');
await click('mode','challenge');await click('world','shapes');await page.waitForTimeout(100);
assert.equal(await page.locator('.quiz-card').count(),4);await page.screenshot({path:'/tmp/manuland-play.png'});
// choose correct option based on bilingual question, option accessibility name
async function currentCorrect(){
const h=await page.locator('.prompt h1').textContent();const en=h.split(' / ')[1].replace(/^Find the /,'').replace(/!$/,'');
const opts=await page.locator('.quiz-card').evaluateAll(xs=>xs.map(x=>({id:x.dataset.id,label:x.getAttribute('aria-label')})));
return {good:opts.find(x=>x.label.endsWith(' / '+en)),bad:opts.find(x=>!x.label.endsWith(' / '+en))};
}
let a=await currentCorrect();assert.ok(a.good);await click('answer',a.bad.id);await click('answer',a.good.id);
for(let i=1;i<5;i++){await click('next-question');a=await currentCorrect();assert.ok(a.good);await click('answer',a.good.id)}
await click('next-question');assert.ok(await page.locator('.finish').count());
assert.equal(await page.locator('.star-total b').textContent(),'10');
await click('home');page.once('dialog',d=>d.accept('15'));await click('parents');
assert.equal(await page.locator('.metrics strong').first().textContent(),'83%');
assert.equal(await page.locator('.metrics strong').nth(1).textContent(),'80%');
await page.selectOption('[data-setting="max"]','50');await page.selectOption('[data-setting="options"]','6');
await page.screenshot({path:'/tmp/manuland-parent.png'});
await page.reload();await page.locator('[data-action=mode]').first().waitFor();
assert.equal(await page.locator('.star-total b').textContent(),'10');
await page.setViewportSize({width:844,height:390});await click('mode','challenge');await click('world','numbers');
assert.equal(await page.locator('.quiz-card').count(),6);
await page.screenshot({path:'/tmp/manuland-landscape.png'});
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
await page.evaluate(()=>navigator.serviceWorker.ready);
await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
await context.setOffline(true);await page.reload();await page.locator('[data-action=mode]').first().waitFor();
await click('mode','practice');await click('world','colors');assert.equal(await page.locator('.quiz-card').count(),6);
assert.equal(errors.length,0,errors.join('\n'));await browser.close();console.log('PASS: learning, bilingual order (mock), challenge, 5-question round, stars, metrics, settings, persistence, landscape, offline, no JS errors');
})().catch(e=>{console.error(e);process.exit(1)});
