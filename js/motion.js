'use strict';

// One motion scale for lessons, tools and references. Never wait to follow a link.
const siteMotion = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const running = new Map();
  const slides = new WeakMap();
  const easing = 'cubic-bezier(.22,.7,.28,1)';
  let swap;

  function enter(element, x, y, duration, opacity) {
    if (!element?.animate || reduced.matches) return;
    running.get(element)?.cancel();
    const animation = element.animate([
      {opacity, translate: x + 'px ' + y + 'px'},
      {opacity: 1, translate: '0 0'}
    ], {duration, easing});
    running.set(element, animation);
    animation.onfinish = animation.oncancel = () => {
      if (running.get(element) === animation) running.delete(element);
    };
  }

  function reveal(element, direction = 0) {
    enter(element, Math.sign(direction) * 8, 0, 200, .45);
  }

  function value(element) {
    if (!running.has(element)) enter(element, 0, 0, 150, .72);
  }

  // Move just the background. Labels, hit targets and keyboard focus stay put.
  function highlight(previous, current) {
    if (reduced.matches || !previous || previous === current || matchMedia('(forced-colors: active)').matches) return;
    const group = current.parentElement;
    const from = previous.getBoundingClientRect();
    // Reverse from the visible position, even halfway through the previous move.
    const transform = getComputedStyle(previous, '::before').transform;
    if (previous.classList.contains('glide') && transform !== 'none') {
      const matrix = new DOMMatrixReadOnly(transform);
      from.x += matrix.e;
      from.width *= matrix.a;
    }
    clearHighlight(group);
    const to = current.getBoundingClientRect();
    if (!from.width || !to.width) return;
    const sameRow = Math.abs(from.top - to.top) < 2;
    if (!sameRow) {
      value(current);
      return;
    }
    // Track every label on the row, including those crossed by a longer slide.
    const left = Math.min(from.left,to.left), right = Math.max(from.right,to.right);
    const row = [...group.children].map(item => [item,item.getBoundingClientRect()])
      .filter(([,rect]) => rect.right > left && rect.left < right && Math.abs(rect.top-to.top)<2);
    group.style.setProperty('--start-x', (from.left - to.left) + 'px');
    group.style.setProperty('--start-scale', from.width / to.width);
    group.style.setProperty('--start-right', (from.right - to.left) + 'px');
    group.style.setProperty('--end-right', to.width + 'px');
    for (const [item,rect] of row) {
      if (group.matches('.tool nav')) item.dataset.ink = item.textContent.trim();
      item.style.setProperty('--label-x', (rect.left-to.left) + 'px');
      if (group.matches('.tabs')) {
        // Clip a non-interactive copy of the full label (including icons) to the moving face.
        // The button's ::after remains reserved for its divider.
        const copy = document.createElement('span');
        copy.className = 'slide-ink';
        copy.setAttribute('aria-hidden','true');
        for (const node of item.childNodes) copy.append(node.cloneNode(true));
        item.append(copy);
      }
      item.classList.add('sliding');
    }
    current.classList.add('glide');
    const slide = current.getAnimations({subtree:true}).find(a => a.animationName === 'glide');
    if (!slide) return clearHighlight(group);
    slides.set(group, slide);
    slide.onfinish = slide.oncancel = () => {
      if (slides.get(group) === slide) clearHighlight(group);
    };
  }

  function clearHighlight(group) {
    slides.delete(group);
    group.querySelector('.glide')?.classList.remove('glide');
    for (const item of group.querySelectorAll('.sliding')) {
      item.classList.remove('sliding');
      item.querySelector(':scope > .slide-ink')?.remove();
      delete item.dataset.ink;
      item.style.removeProperty('--label-x');
    }
    for (const prop of ['--start-x','--start-scale','--start-right','--end-right']) group.style.removeProperty(prop);
  }

  // A new choice wins even if the browser is still taking the old snapshot.
  function finishSwap() {
    if (!swap) return;
    swap.transition.skipTransition();
    swap.apply();
    swap = null;
    delete root.dataset.swap;
  }

  function switchTo(button, update) {
    finishSwap();
    const group = button.parentElement;
    const old = group.querySelector('[aria-pressed=true]');
    if (reduced.matches || !old || old === button ||
        (document.readyState !== 'complete' && !navigator.userActivation?.hasBeenActive)) {
      update();
      return;
    }
    const direction = old.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : -1;
    const kind = group.closest('#scale') ? 'unit' : group.closest('#journey') ? 'step' : 'view';
    const viewer = group.closest('.viewer');
    const copy = document.querySelector('.discussion, #caption');
    function apply() {
      if (!update) return;
      update();
      update = null;
      highlight(old, button);
      if (kind !== 'unit') reveal(copy, direction);
    }
    if (!document.startViewTransition) {
      apply();
      reveal(viewer.querySelector(kind === 'step' ? '#journey svg' : kind === 'unit'
        ? '.solution' : '.frame:not([hidden]), .stage'));
      return;
    }
    root.dataset.swap = kind;
    const transition = document.startViewTransition(apply);
    swap = {transition, apply};
    // Skipping a pending snapshot rejects ready, but the content still updates.
    transition.ready.catch(() => {});
    transition.finished.finally(() => {
      if (swap?.transition !== transition) return;
      swap = null;
      delete root.dataset.swap;
    });
  }

  // Pass the navigation intent across static pages, including local file previews.
  // No query strings or search terms are stored. Embedded pages may deny storage.
  const key = 'icp-ms:motion';
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || link.target || event.defaultPrevented || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || link.origin !== location.origin || link.pathname === location.pathname) return;
    const mode = link.matches('.back') ? 'back' : link.rel === 'prev' ? 'prev' :
      link.rel === 'next' ? 'next' : 'open';
    try { sessionStorage.setItem(key, JSON.stringify([link.pathname, location.pathname, mode])); } catch {}
  });

  function page() {
    const main = document.querySelector('main');
    if (!main) return;
    const nav = window.navigation;
    const from = nav?.activation?.from;
    let source = from?.url || document.referrer;
    let mode = from && from.index > nav.currentEntry.index ? 'back' : 'open';
    try {
      const pending = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
      if (pending?.[0] === location.pathname) [, source, mode] = pending;
    } catch {}
    if (reduced.matches) return;
    const previous = source && new URL(source, location.href).pathname;
    const current = main.querySelector('.tool nav [aria-current]');
    const peer = [...main.querySelectorAll('.tool nav a, a[rel=prev], a[rel=next]')]
      .find(link => link !== current && link.pathname === previous);
    if (peer && current) {
      highlight(peer, current);
      const direction = peer.compareDocumentPosition(current) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : -1;
      for (const item of main.children) if (!item.matches('header')) reveal(item, direction);
    } else if (peer || mode === 'prev' || mode === 'next') {
      reveal(main, peer ? (peer.rel === 'next' ? -1 : 1) : (mode === 'prev' ? -1 : 1));
    } else {
      enter(main, 0, mode === 'back' || main.matches('.home') ? -7 : 7, 250, .42);
    }
  }
  document.addEventListener('DOMContentLoaded', page);
  window.addEventListener('pageshow', event => { if (event.persisted) page(); });
  function stop() {
    finishSwap();
    for (const animation of running.values()) animation.cancel();
    document.querySelectorAll('.glide').forEach(button => clearHighlight(button.parentElement));
  }
  window.addEventListener('pagehide', stop);
  reduced.addEventListener('change', stop);
  let lastInput = -Infinity;
  document.addEventListener('input', event => {
    if (!event.target.matches('input[type=range]') || reduced.matches) return;
    const continuous = event.timeStamp - lastInput < 150;
    lastInput = event.timeStamp;
    if (!continuous) value(document.querySelector('output[for="' + event.target.id + '"]'));
  });
  return {switchTo, reveal, value};
})();
