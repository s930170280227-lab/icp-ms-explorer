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
for (const [name,pages] of chapters) {
  const heading = document.createElement('strong');
  heading.className = 'category';
  heading.textContent = name;
  directory.append(heading,...pages.map(([key,title])=>sourceLink(key,title)));
}
directory.append(sourceLink('general','共用書目與用語'));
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
