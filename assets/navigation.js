(() => {
  const header=document.querySelector('.kairo-header'), nav=header?.querySelector('.kairo-nav');
  if(!nav)return;
  const links=[...nav.querySelectorAll('a')], active=links.find(a=>a.hasAttribute('aria-current'));
  let hovered=null, pointerFrame=0, pointerX=0, pointerY=0;
  const prefetched=new Set();
  function prefetch(link){
    if(link.hasAttribute('aria-current')||navigator.connection?.saveData||
       /(^2g$|^slow-2g$)/.test(navigator.connection?.effectiveType||''))return;
    const url=new URL(link.href,location.href);
    if(url.origin!==location.origin||prefetched.has(url.href))return;
    prefetched.add(url.href);
    // Warm up just the HTML; never download the Studio GLB on hover.
    const hint=document.createElement('link');hint.rel='prefetch';hint.href=url.href;
    document.head.append(hint);
  }
  function place(link){if(!link)return;nav.style.setProperty('--pill-x',link.offsetLeft+'px');nav.style.setProperty('--pill-w',link.offsetWidth+'px')}
  place(active||links[0]);header.dataset.navReady='';
  window.addEventListener('pageshow',()=>{hovered=null;place(active||links[0])});
  links.forEach(link=>{
    link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=link;place(link);prefetch(link)}});
    link.addEventListener('focus',()=>{place(link);prefetch(link)});link.addEventListener('blur',()=>place(hovered||active));
    link.addEventListener('pointerdown',()=>header.dataset.press='');
    link.addEventListener('click',()=>place(link));
  });
  nav.addEventListener('pointerleave',()=>{hovered=null;place(nav.contains(document.activeElement)?document.activeElement:active)});
  window.addEventListener('pointerup',()=>delete header.dataset.press);
  window.addEventListener('pointercancel',()=>delete header.dataset.press);
  header.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    pointerX=e.clientX;pointerY=e.clientY;
    if(!pointerFrame)pointerFrame=requestAnimationFrame(()=>{
      pointerFrame=0;const r=header.getBoundingClientRect();
      header.style.setProperty('--nav-x',(pointerX-r.left)+'px');
      header.style.setProperty('--nav-y',(pointerY-r.top)+'px');
    });
  },{passive:true});
  new ResizeObserver(()=>{place(hovered||active||links[0])}).observe(nav);
})();
