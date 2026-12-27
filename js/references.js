'use strict';
const links = [...document.querySelectorAll('.sources nav a')];
const entries = document.querySelectorAll('[data-page]');
function showReferences() {
  const previous = links.find(link => link.hasAttribute('aria-current'));
  const match = links.find(link => link.hash === location.hash) || links.at(-1);
  for (const link of links) {
    if (link === match) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  for (const entry of entries) entry.hidden = entry.dataset.page !== match.hash.slice(1);
  if (previous && previous !== match) {
    siteMotion.reveal(document.querySelector('.source-detail'), links.indexOf(match) - links.indexOf(previous));
  }
}
window.addEventListener('hashchange', showReferences);
showReferences();
