const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
 const p=await browser.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://**',r=>r.abort());
 await p.goto('http://127.0.0.1:8765/');
 async function check(){
  await p.waitForTimeout(750);
  assert.equal(await p.locator('#kumo-pointer').count(),1);
  assert.ok(await p.locator('#kumo-pointer').isVisible(),p.url());
  assert.ok(await p.locator('#kumo-pointer').evaluate(el=>el.naturalWidth>0));
  console.log('visible',p.url());
 }
 await p.mouse.move(400,200);await check();
 for(const i of [1,2,3,0]){
  await p.locator('.kairo-nav a').nth(i).click();
  await check();
  await p.mouse.move(350,320);await check();
  if(i===3){
   await p.waitForFunction(()=>document.documentElement.dataset.studioReady==='true');
   await p.locator('#fullscreen').click();await p.mouse.move(460,380);await check();
   await p.evaluate(()=>document.exitFullscreen());
  }
 }
 await p.locator('#EMAIL').hover();
 assert.equal(await p.locator('#kumo-pointer').isVisible(),false);
 await p.goto('http://127.0.0.1:8765/info.html');await p.mouse.move(500,340);await check();
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
