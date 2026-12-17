const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH}:{}),headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
 const ctx=await browser.newContext({viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/studio/');
 await page.waitForFunction(()=>document.documentElement.dataset.studioReady==='true');
 await page.locator('#quickExplode').click();await page.waitForTimeout(1200);
 await page.locator('[data-preset="crystal"]').click();await page.locator('[data-finish="gloss"]').click();await page.locator('#share').click();
 const url=await page.evaluate(()=>navigator.clipboard.readText());const design=JSON.parse(new URL(url).searchParams.get('design'));assert.equal(design.shell,'clear');assert.equal(design.finish,'gloss');assert.equal(design.explode,100);
 const external=await browser.newPage();await external.goto(url);await external.waitForFunction(()=>document.documentElement.dataset.studioReady==='true');assert.equal(await external.locator('[data-choice="clear"]').getAttribute('aria-pressed'),'true');assert.equal(await external.locator('#explodeValue').innerText(),'100%');await external.close();
 await page.locator('#importFile').setInputFiles({name:'config.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({version:1,preset:'stealth',shell:'graphite',controls:'graphite',metal:'black',board:'black',screen:'amber',led:'red',explode:0,finish:'satin'}))});assert.equal(await page.locator('#edition').innerText(),'STEALTH');
 await page.locator('#reset').click();await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(700);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
 await page.goto('http://127.0.0.1:8765/');console.log('home title',await page.title(),'nav links',await page.locator('header nav a').allTextContents(),'mobile width',await page.evaluate(()=>document.documentElement.scrollWidth));
 await page.locator('header nav a:has-text("Studio")').click();await page.waitForFunction(()=>document.documentElement.dataset.studioReady==='true');assert.equal(page.url(),'http://127.0.0.1:8765/studio/');assert.deepEqual(errors,[]);console.log('STUDIO smoke test passed');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
