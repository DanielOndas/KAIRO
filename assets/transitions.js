// Set the light arrival animation before the first paint. Keep normal
// document navigation and browser history; no full-page image snapshots.
(() => {
  const root = document.documentElement;
  function rank(url) {
    const path = new URL(url, location.href).pathname.replace(/index\.html$/, '');
    if (path.endsWith('/studio/')) return 3;
    if (path.endsWith('/blueprint.html')) return 2;
    if (path.endsWith('/support.html')) return 1;
    return 0;
  }
  const previous = document.referrer;
  if (!previous || new URL(previous).origin !== location.origin) return;
  root.dataset.internalArrival = 'true';
  root.dataset.travel = rank(previous) > rank(location.href) ? 'back' : 'forward';
  // Studio has a real, independent loading screen; never hide it behind
  // a transition. Reduced-motion preferences are also respected.
  if (rank(location.href) === 3 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('soft-arrival');
  document.addEventListener('animationend', event => {
    if (event.animationName === 'arrive') root.classList.remove('soft-arrival');
  });
  addEventListener('DOMContentLoaded', () => {
    setTimeout(() => root.classList.remove('soft-arrival'), 240);
  }, {once:true});
  addEventListener('pageshow', event => {
    if (event.persisted) root.classList.remove('soft-arrival');
  });
})();
