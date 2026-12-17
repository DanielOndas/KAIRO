(() => {
  const header=document.querySelector('.kairo-header'), nav=header?.querySelector('.kairo-nav');
  if(!nav)return;
  const links=[...nav.querySelectorAll('a')], active=links.find(a=>a.hasAttribute('aria-current'));
  let hovered=null;
  function place(link){if(!link)return;nav.style.setProperty('--pill-x',link.offsetLeft+'px');nav.style.setProperty('--pill-w',link.offsetWidth+'px')}
  place(active||links[0]);header.dataset.navReady='';
  window.addEventListener('pageshow',()=>{hovered=null;place(active||links[0])});
  links.forEach(link=>{
    link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=link;place(link)}});
    link.addEventListener('focus',()=>place(link));link.addEventListener('blur',()=>place(hovered||active));
    link.addEventListener('pointerdown',()=>header.dataset.press='');
    link.addEventListener('click',()=>place(link));
  });
  nav.addEventListener('pointerleave',()=>{hovered=null;place(nav.contains(document.activeElement)?document.activeElement:active)});
  window.addEventListener('pointerup',()=>delete header.dataset.press);
  window.addEventListener('pointercancel',()=>delete header.dataset.press);
  header.addEventListener('pointermove',e=>{const r=header.getBoundingClientRect();header.style.setProperty('--nav-x',(e.clientX-r.left)+'px');header.style.setProperty('--nav-y',(e.clientY-r.top)+'px')},{passive:true});
  new ResizeObserver(()=>{place(hovered||active||links[0])}).observe(nav);
})();

// Resolve the image relative to this script, including on nested Studio URLs.
(() => {
  const root=document.documentElement;
  const enabled=matchMedia('(any-pointer: fine) and (any-hover: hover) and (forced-colors: none)');
  const spider=new Image(),tip=document.createElement('span');
  spider.id='kumo-pointer';spider.alt='';tip.id='kumo-tip';
  for(const node of [spider,tip])node.setAttribute('aria-hidden','true');
  let last=null;
  function mount(){
    const host=document.fullscreenElement||document.querySelector('dialog[open]')||document.body;
    if(spider.parentNode!==host)host.append(spider,tip);
  }
  function reset(){
    last=null;
    root.classList.remove('spider-on','spider-link');
  }
  function draw(x,y,target){
    if(!enabled.matches||!target||x<0||y<0||x>=root.clientWidth||y>=innerHeight||
       target.closest('iframe,input,textarea,select,[contenteditable]'))return reset();
    last=[x,y];
    if(!spider.naturalWidth)return;
    const pos='translate3d('+x+'px,'+y+'px,0)';
    spider.style.transform=tip.style.transform=pos;
    root.classList.toggle('spider-link',!!target.closest('a,button,[role="button"]'));
    root.classList.add('spider-on');
  }
  function restore(){
    if(last)draw(...last,document.elementFromPoint(...last));
  }
  function track(e){
    if(e.pointerType!=='mouse')return reset();
    draw(e.clientX,e.clientY,e.target);
  }
  mount();
  spider.onload=()=>{
    // Native pointer follows the mouse while browser snapshots cover the DOM.
    const canvas=document.createElement('canvas');canvas.width=32;canvas.height=26;
    const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.shadowColor='black';ctx.shadowBlur=3;
      ctx.drawImage(spider,3,4,26,18);
      root.style.setProperty('--kumo-native','url("'+canvas.toDataURL()+'") 16 13, auto');
    }
    restore();
  };
  spider.src=new URL('kumo.png',document.currentScript.src).href;
  for(const type of ['pointermove','pointerover','pointerdown'])
    document.addEventListener(type,track,{capture:true,passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)reset()},true);
  document.addEventListener('pointercancel',reset,true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
  window.addEventListener('blur',reset);
  enabled.addEventListener('change',reset);
  document.addEventListener('fullscreenchange',mount);
  document.querySelectorAll('dialog').forEach(dialog=>new MutationObserver(mount).observe(dialog,{attributes:true,attributeFilter:['open']}));
  // Carry the click position across a page load, even if the mouse stays still.
  const key='kairo-cursor';
  document.addEventListener('click',e=>{
    if(last&&e.detail&&e.target.closest('a[href]')&&!e.ctrlKey&&!e.metaKey){
      try{sessionStorage.setItem(key,JSON.stringify([...last,Date.now()]))}catch{}
    }
  },true);
  function resume(){
    try{
      const data=JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
      if(data&&Date.now()-data[2]<5000){last=data.slice(0,2);restore()}
    }catch{}
  }
  resume();
  window.addEventListener('pageshow',e=>{if(e.persisted)resume()});
})();
