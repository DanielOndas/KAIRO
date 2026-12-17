const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  let downloads=0;
  await page.route('**/studio/kairo.glb',async route=>{
   downloads++;
   await new Promise(resolve=>setTimeout(resolve,1500));
   await route.continue();
  });
  await page.goto('http://127.0.0.1:8765/studio/',{waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('#studioMain').evaluate(el=>el.inert),true);
  assert.ok(await page.locator('#studioLoader').isVisible());
  await page.waitForFunction(()=>document.documentElement.dataset.studioReady==='true',undefined,{timeout:60000});
  assert.equal(downloads,1,'model should be requested only once');
  assert.equal(await page.locator('#studioMain').evaluate(el=>el.inert),false);
  await page.waitForTimeout(500);
  assert.equal(await page.locator('#studioLoader').isVisible(),false);
  assert.ok(await page.locator('#viewport canvas').isVisible());
  console.log('Loader held until renderer was ready; one GLB request.');
  const failed=await browser.newPage();
  await failed.route('**/studio/kairo.glb',route=>route.abort());
  await failed.goto('http://127.0.0.1:8765/studio/');
  await failed.waitForFunction(()=>document.documentElement.dataset.studioReady==='error');
  assert.ok(await failed.locator('#loadRetry').isVisible());
  console.log('Failure displays retry action.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
