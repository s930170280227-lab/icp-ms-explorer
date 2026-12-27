'use strict';
const directory = document.querySelector('.sources nav');
function sourceLink(key,title) {
  const link = document.createElement('a');
  link.textContent = title;
  link.href = '#' + key;
  return link;
}
function addGroup([key,title,children]) {
  if (!children) return;
  const group = document.createElement('div');
  group.className = 'source-group';
  group.dataset.parent = key;
  const heading = document.createElement('strong');
  heading.textContent = title + ' · 延伸主題';
  group.append(heading,...children.map(([id,label])=>sourceLink(id,label)));
  directory.append(group);
  children.forEach(addGroup);
}
const roots = chapters.flatMap(([,pages])=>pages);
directory.append(sourceLink('index','首頁'),...roots.map(([key,title])=>sourceLink(key,title)),sourceLink('general','共用書目與用語'));
roots.forEach(addGroup);
const links = [...document.querySelectorAll('.sources nav a')];
const entries = document.querySelectorAll('[data-page]');
const groups = document.querySelectorAll('.source-group');
const byHash = new Map(links.map(link=>[link.hash,link]));
function showReferences() {
  const previous = links.find(link => link.hasAttribute('aria-current'));
  const match = byHash.get(location.hash) || byHash.get('#general');
  const path = new Set();
  for(let link=match;link && !path.has(link);link=byHash.get('#'+link.parentElement.dataset.parent)){
    path.add(link);
  }
  for(const group of groups)group.hidden=!path.has(byHash.get('#'+group.dataset.parent));
  for (const link of links) {
    link.classList.toggle('ancestor',path.has(link) && link!==match);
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
