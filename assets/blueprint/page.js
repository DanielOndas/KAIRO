(() => {
  const entry=document.querySelector('.lab-entry');
  if(!entry||document.documentElement.dataset.internalArrival==='true'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  entry.hidden=false;entry.addEventListener('animationend',e=>{if(e.target===entry)entry.hidden=true},{once:false});
  setTimeout(()=>entry.hidden=true,400);
})();
