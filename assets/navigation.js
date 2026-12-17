(() => {
  const header=document.querySelector('.kairo-header'), nav=header?.querySelector('.kairo-nav');
  if(!nav)return;
  const links=[...nav.querySelectorAll('a')], active=links.find(a=>a.hasAttribute('aria-current'));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let hovered=null;
  function place(link){if(!link)return;nav.style.setProperty('--pill-x',link.offsetLeft+'px');nav.style.setProperty('--pill-w',link.offsetWidth+'px')}
  // Preserve the last active tab, so the lens can glide between pages.
  let previous;try{const saved=sessionStorage.getItem('kairo-nav-index');previous=saved===null?null:links[Number(saved)];sessionStorage.setItem('kairo-nav-index',String(links.indexOf(active)))}catch{}
  place(!motion.matches&&previous?previous:active||links[0]);header.dataset.navReady='';
  let initialized=false;requestAnimationFrame(()=>requestAnimationFrame(()=>{initialized=true;place(active||links[0])}));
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
  new ResizeObserver(()=>{if(initialized)place(hovered||active||links[0])}).observe(nav);
})();
