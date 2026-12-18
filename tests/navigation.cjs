const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH}:{}),headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')||r.request().url().startsWith('blob:')?r.continue():r.abort());
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base='http://127.0.0.1:8765/';
 await page.goto(base);await page.waitForTimeout(1100);
 assert.equal(await page.locator('#support,#blueprint').count(),0);
 assert.equal(await page.locator('#waitlist').count(),1);
 assert.equal(await page.locator('.kairo-nav a[aria-current]').innerText(),'HOME PAGE');
 
 await page.locator('.kairo-nav a:has-text("SUPPORT")').hover();
 await page.waitForFunction(()=>!!document.querySelector('link[rel="prefetch"][href$="support.html"]'));
 assert.equal(await page.locator('link[rel="prefetch"][href$="support.html"]').count(),1);
 await page.waitForTimeout(250);
 await page.locator('.kairo-nav a:has-text("SUPPORT")').click();await page.waitForURL('**/support.html');await page.waitForTimeout(500);
 assert.equal(await page.locator('#funding-total').innerText(),'$23');assert.equal(await page.locator('#funding-goal').innerText(),'$430');
 assert.equal(await page.locator('.kairo-nav a[aria-current]').innerText(),'SUPPORT');
 await page.locator('.kairo-nav a:has-text("LAB")').click();await page.waitForURL('**/blueprint.html');
 await page.locator('#blueprint.ready').waitFor();
 assert.equal(await page.locator('html').getAttribute('data-internal-arrival'),'true');
 assert.equal(await page.locator('.lab-entry').isHidden(),true);
 assert.equal(await page.locator('html').getAttribute('data-travel'),'forward');
 assert.equal(await page.locator('#blueprint.ready').count(),1);assert.equal(await page.locator('.kairo-nav a[aria-current]').innerText(),'LAB');
 await page.locator('#blueprint .steps button').nth(2).click();await page.waitForTimeout(900);console.log('lab scroll',await page.evaluate(()=>scrollY));assert.ok(await page.evaluate(()=>scrollY)>0);
 await page.locator('.kairo-nav a:has-text("STUDIO")').click();await page.waitForURL('**/studio/');await page.waitForFunction(()=>document.documentElement.dataset.studioReady==='true');await page.waitForTimeout(500);
 assert.equal(await page.locator('.kairo-nav a[aria-current]').innerText(),'STUDIO');
 // Returning from Studio must work without capturing a WebGL snapshot.
 await page.locator('.kairo-nav a:has-text("SUPPORT")').click();await page.waitForURL('**/support.html');
 assert.equal(await page.locator('html').getAttribute('data-travel'),'back');
 assert.equal(await page.locator('.kairo-nav a[aria-current]').innerText(),'SUPPORT');
 // Every fixed navigation destination works at phone width, no overflow.
 await page.setViewportSize({width:390,height:844});for(const [path,name] of [['index.html','home'],['support.html','support'],['blueprint.html','lab'],['studio/','studio']]){
  await page.goto(base+path);if(name==='studio')await page.waitForFunction(()=>document.documentElement.dataset.studioReady==='true');
  await page.waitForTimeout(1500);const nav=await page.locator('.kairo-header').boundingBox();
  assert.ok(nav.x>=0&&nav.x+nav.width<=390.5);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
 }
 await page.goto(base+'index.html#support');await page.waitForURL('**/support.html');await page.goto(base+'index.html#device');await page.waitForURL('**/blueprint.html');
 // The Home navigation must be usable while external widgets are still loading.
 const slow=await browser.newPage({viewport:{width:1280,height:800}});
 let releaseExternal,externalRequested=false;
 const externalGate=new Promise(resolve=>{releaseExternal=resolve});
 await slow.route('**/*',async r=>{
  if(r.request().url().startsWith(base)||r.request().url().startsWith('blob:'))return r.continue();
  externalRequested=true;await externalGate;return r.abort().catch(()=>{});
 });
 try{
  await slow.goto(base,{waitUntil:'commit',timeout:7000});
  await slow.locator('.kairo-header[data-nav-ready]').waitFor({timeout:7000});
  assert.ok(externalRequested);
  assert.equal(await slow.locator('.kairo-nav a[aria-current]').innerText(),'HOME PAGE');
 }finally{releaseExternal();}
 await slow.close();
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.locator('.kairo-nav a:has-text("SUPPORT")').click();await page.waitForURL('**/support.html');
 assert.equal(await page.locator('html').evaluate(el=>el.classList.contains('soft-arrival')),false);
 assert.deepEqual(errors,[]);console.log('NAVIGATION TEST PASSED');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
