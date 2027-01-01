'use strict';
(() => {
  const work = document.querySelector('.work');
  const parts = [...work.querySelectorAll('.pair')];
  const status = work.querySelector('.gesture [role=status]');
  const unpin = work.querySelector('.unpin');
  const figures = [0,1,2].map(i => document.getElementById('fig'+i));
  const titles = [['採樣錐','截取錐'],['第一階段','第二階段'],['超音速噴流','噴流核心']];
  const pins = new Map();
  let view = -1, hover = null, focus = null;
  function draw() {
    const pinned = pins.get(view);
    const shown = hover || focus || pinned;
    for (const item of parts) {
      const visible = !item.closest('[hidden]');
      item.classList.toggle('lit', visible && item.dataset.part === shown);
      const pressed = String(visible && item.dataset.part === pinned);
      if (item.getAttribute('aria-pressed') !== pressed) item.setAttribute('aria-pressed', pressed);
    }
    unpin.hidden = !pinned;
    const name = pinned ? '已固定 ' + titles[view][pinned === 'a' ? 0 : 1] : '';
    if (status.textContent !== name) status.textContent = name;
  }
  function remember() {
    const url = new URL(location.href);
    if (view) url.searchParams.set('view',view);
    else url.searchParams.delete('view');
    if (pins.has(view)) url.searchParams.set('part',pins.get(view));
    else url.searchParams.delete('part');
    try { history.replaceState(history.state,'',url); } catch {}
  }
  function sync() {
    const next = figures.findIndex(fig => !fig.hasAttribute('hidden'));
    if (next < 0 || next === view) return;
    const initial = view < 0;
    view = next;
    if (initial) {
      const preset = new URLSearchParams(location.search).get('part');
      if (['a','b'].includes(preset)) pins.set(view,preset);
    } else remember();
    hover = focus = null;
    draw();
  }
  function clear() {
    pins.delete(view);
    hover = focus = null;
    draw();
    remember();
  }
  for (const part of parts) {
    const key = part.dataset.part;
    part.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      hover = key;
      draw();
    });
    part.addEventListener('pointerleave', () => {hover = null;draw()});
    part.addEventListener('focus', () => {
      if (part.matches(':focus-visible')) {focus = key;draw()}
    });
    part.addEventListener('blur', () => {focus = null;draw()});
    part.addEventListener('click', () => {
      if (pins.get(view) === key) return clear();
      pins.set(view,key);
      hover = focus = null;
      draw();
      remember();
    });
    if (part.matches('g')) part.addEventListener('keydown',e => {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
        e.preventDefault();
        part.dispatchEvent(new MouseEvent('click',{bubbles:true}));
      }
    });
  }
  unpin.onclick = () => {
    const selected = pins.get(view);
    if (unpin.matches(':focus-visible')) figures[view].querySelector('[data-part="'+selected+'"]').focus({preventScroll:true});
    clear();
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]') && pins.has(view)) clear();
  });
  const observer = new MutationObserver(sync);
  for (const fig of figures) observer.observe(fig,{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('DOMContentLoaded',sync);
})();
