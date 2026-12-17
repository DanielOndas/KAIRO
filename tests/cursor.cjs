const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
 const p=await browser.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://**',r=>r.abort());
 await p.goto('http://127.0.0.1:8765/');
 const loaded=await p.evaluate(async()=>{
  const img=new Image();img.src='assets/kumo-cursor.png';await img.decode();
  return [img.naturalWidth,img.naturalHeight];
 });
 assert.deepEqual(loaded,[32,32]);
 async function check(selector='html'){
  const cursor=await p.locator(selector).first().evaluate(el=>getComputedStyle(el).cursor);
  assert.match(cursor,/kumo-cursor\.png.*16 16/,p.url()+' '+selector);
 }
 await check();
 for(const i of [1,2,3,0]){
  const tab=p.locator('.kairo-nav a').nth(i);
  await tab.hover();await check('.kairo-nav a');
  await p.mouse.down();await check('.kairo-nav a');await p.mouse.up();
  await p.waitForTimeout(700);
  await check();await check('.kairo-nav a');
  const fail=await p.locator('a,button,input,select,textarea,canvas').evaluateAll(elements=>elements.filter(el=>!getComputedStyle(el).cursor.includes('kumo-cursor.png')).map(el=>el.outerHTML.slice(0,120)));
  assert.deepEqual(fail,[]);
  console.log('Kumo cursor on every control:',p.url());
  if(i===3){
   await p.waitForFunction(()=>document.documentElement.dataset.studioReady==='true');
   await p.locator('#fullscreen').click();await check('#viewport canvas');await check('#fullscreen');
   await p.evaluate(()=>document.exitFullscreen());
  }
 }
 await p.locator('#EMAIL').hover();await check('#EMAIL');
 await p.locator('#EMAIL').click();await check('#EMAIL');
 await p.goto('http://127.0.0.1:8765/info.html');await check();
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
