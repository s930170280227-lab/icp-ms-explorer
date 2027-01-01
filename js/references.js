'use strict';
const chapters = [
  ['教材總覽', [['index','首頁'],['intro','ICP-MS 能做什麼？']]],
  ['樣品導入', [
    ['nebulizer','霧化器', [['bernoulli','白努利定理'],['sample-introduction','樣品導入方式']]],
    ['spray-chamber','霧化室', [['spray-efficiency','液滴篩選與傳送效率']]]
  ]],
  ['離子生成與傳輸', [
    ['plasma','電漿', [['ionization','游離能與二價離子'],['mz','質荷比'],['plasma-conditions','電漿分區與操作條件']]],
    ['interface','介面錐'],
    ['ion-lens','離子透鏡', [['space-charge','空間電荷效應']]]
  ]],
  ['質量篩選與偵測', [
    ['quadrupole','四極柱', [['mass-scan','質量掃描與解析度'],['tof','飛行時間式'],['sector','扇形磁場式'],['cell','反應／碰撞室'],['msms','串聯質譜']]],
    ['detector','偵測器', [
      ['mcp','微通道板偵測器'],
      ['signal','偵測模式與無感時間', [['dwell','停留時間']]],
      ['calibration','從訊號到濃度', [['detection-limit','偵測極限']]]
    ]]
  ]],
  ['學習工具', [
    ['periodic-table','元素週期表', [['isotopes','同位素與天然豐度']]],
    ['ionization-energy','游離能表'],
    ['interference','質譜干擾查詢', [['overlap','質譜干擾判讀']]]
  ]]
];

const directory = document.querySelector('#source-nav');
const toggle = document.querySelector('#source-toggle');
const detail = document.querySelector('.source-detail');
const narrow = matchMedia('(max-width: 940px)');

function addTopics(container, topics) {
  for (const [id, title, children] of topics) {
    const link = document.createElement('a');
    link.href = '#' + id;
    link.textContent = title;
    container.append(link);
    if (!children) continue;
    const group = document.createElement('div');
    group.className = 'related';
    group.setAttribute('role','group');
    group.setAttribute('aria-label',title + ' · 延伸主題');
    container.append(group);
    addTopics(group, children);
  }
}
for (const [name, pages] of chapters) {
  const chapter = document.createElement('details');
  chapter.name = 'source-chapters';
  const heading = document.createElement('summary');
  heading.textContent = name;
  chapter.append(heading);
  addTopics(chapter, pages);
  directory.append(chapter);
}
addTopics(directory, [['general', '共用書目與用語']]);

const links = [...directory.querySelectorAll('a')];
const entries = detail.querySelectorAll('[data-page]');
const byHash = new Map(links.map(link => [link.hash, link]));
function showReferences() {
  const previous = directory.querySelector('[aria-current]');
  const match = byHash.get(location.hash) || byHash.get('#general');
  for (const chapter of directory.querySelectorAll('details')) {
    chapter.open = chapter.contains(match);
  }
  for (const link of links) {
    const group = link.nextElementSibling;
    link.classList.toggle('ancestor', !!group?.matches('.related') && group.contains(match));
    if (link === match) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  for (const entry of entries) entry.hidden = entry.dataset.page !== match.hash.slice(1);
  if (previous && previous !== match) {
    siteMotion.reveal(detail, links.indexOf(match) - links.indexOf(previous));
  }
}

function closeMenu() {
  toggle.setAttribute('aria-expanded','false');
  if (directory.contains(document.activeElement) && narrow.matches) toggle.focus();
}
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
});
directory.addEventListener('click', event => {
  if (event.target.closest('a') && narrow.matches) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') closeMenu();
});
narrow.addEventListener('change', closeMenu);
window.addEventListener('hashchange', showReferences);
showReferences();
