const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH}:{}),headless:true,args:['--enable-webgl','--ignore-gpu-blocklist',]});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/studio/');
 await page.waitForFunction(()=>document.documentElement.dataset.studioReady==='true');
 await page.locator('[data-view="front"]').click();
 const rect=await page.locator('#viewport canvas').boundingBox();
 const x=rect.x+rect.width*.65,y=rect.y+rect.height*.5;
 // Quick drag over the solid device must orbit rather than move components.
 const before=await page.locator('#viewport canvas').screenshot();
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+110,y+45,{steps:5});await page.mouse.up();await page.waitForTimeout(500);
 const after=await page.locator('#viewport canvas').screenshot();
 assert.notDeepEqual(before,after,'camera rotates');
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('kairo-studio-v1')).parts),{},'quick drag does not detach parts');
 await page.locator('[data-view="front"]').click();await page.waitForTimeout(300);
 await page.mouse.click(x,y);
 const selected=await page.locator('#partPicker').inputValue();assert.ok(selected,'canvas hit selects a part');
 console.log('selected',selected,await page.locator('#partStatus').innerText());
 
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+2,y+2);await page.waitForTimeout(650);assert.match(await page.locator('#partStatus').innerText(),/Release to place/);await page.mouse.move(x+180,y-100,{steps:10});await page.mouse.up();
 await page.waitForTimeout(300);
 const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('kairo-studio-v1')));
 console.log('offset',selected,data.parts[selected]);assert.ok(data.parts[selected]?.some(n=>Math.abs(n)>5),'drag updates actual displacement');
 
 // Subsequent quick drag must also orbit even when a part remains selected.
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-100,y+50,{steps:5});await page.mouse.up();await page.waitForTimeout(300);
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('kairo-studio-v1')).parts),data.parts);
 await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.studioReady==='true');
 const persisted=await page.evaluate(()=>JSON.parse(localStorage.getItem('kairo-studio-v1')).parts);
 assert.deepEqual(persisted,data.parts);
 await page.locator('#partPicker').selectOption(selected);await page.locator('#returnPart').click();
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('kairo-studio-v1')).parts),{});
 await page.locator('#quickExplode').click();await page.waitForTimeout(500);await page.locator('#quickExplode').click();
 assert.equal(await page.locator('#explodeValue').innerText(),'0%');
 await page.locator('#partPicker').selectOption('board');await page.keyboard.press('Escape');
 assert.equal(await page.locator('#partPicker').inputValue(),'');
 assert.deepEqual(errors,[]);console.log('PART DRAG TEST PASSED');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
