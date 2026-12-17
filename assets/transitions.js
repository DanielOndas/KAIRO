// Register before the first render, including restores from browser history.
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function rank(url) {
    const path = new URL(url).pathname.replace(/index\.html$/, '');
    if (path.endsWith('/studio/')) return 3;
    if (path.endsWith('/blueprint.html')) return 2;
    if (path.endsWith('/support.html')) return 1;
    return 0;
  }
  function prepare(event) {
    const transition = event.viewTransition;
    if (!transition) return;
    // A redirect or another navigation can supersede an in-flight transition.
    transition.ready.catch(() => {});
    if (reduced.matches) transition.skipTransition();
  }
  addEventListener('pageswap', prepare);
  addEventListener('pagereveal', event => {
    prepare(event);
    const previous = window.navigation?.activation?.from?.url || document.referrer;
    const direction = previous && rank(previous) > rank(location.href) ? 'back' : 'forward';
    root.dataset.travel = direction;
    if (!event.viewTransition && previous && !reduced.matches) {
      root.classList.add('soft-arrival');
      setTimeout(() => root.classList.remove('soft-arrival'), 600);
    }
  });
  if (!('onpagereveal' in window) && document.referrer) {
    root.dataset.travel = rank(document.referrer) > rank(location.href) ? 'back' : 'forward';
    root.classList.add('soft-arrival');
    addEventListener('DOMContentLoaded',()=>setTimeout(()=>root.classList.remove('soft-arrival'),600));
  }
})();
