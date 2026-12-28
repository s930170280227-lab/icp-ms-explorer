'use strict';

// Both the course menu and the bibliography use this order and parentage.
const chapters = [
  ['入門', [['intro','ICP-MS 能做什麼？']]],
  ['樣品導入', [
    ['nebulizer','霧化器', [['bernoulli','白努利定理'],['sample-introduction','樣品導入方式']]],
    ['spray-chamber','霧化室', [['spray-efficiency','霧滴篩選與傳送效率']]]
  ]],
  ['離子生成與傳輸', [
    ['plasma','電漿', [['ionization','游離能與二價離子'],['mz','質荷比'],['plasma-conditions','電漿分區與操作條件']]],
    ['interface','介面錐'],
    ['ion-lens','離子透鏡', [['space-charge','空間電荷效應']]]
  ]],
  ['質量篩選與偵測', [
    ['quadrupole','四極柱', [['mass-scan','質量掃描與解析度'],['cell','反應／碰撞室'],['msms','串聯質譜'],['tof','飛行時間式'],['sector','扇形磁場式']]],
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

(() => {
  const base = new URL('../',document.currentScript.src);
  const tools = new Set(['periodic-table','ionization-energy','interference','overlap']);
  const start = document.querySelector('.home .start');
  const back = document.querySelector('main header .back');
  if ((!start && !back) || !window.HTMLDialogElement) return;
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'catalog-open';
  trigger.textContent = '目錄';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.setAttribute('aria-label','開啟課程目錄');
  if (start) {
    start.append(trigger);
    // Google Sites scales the embedded viewport down to a few lines on phones.
    if (window.self !== window.top) {
      const link = document.createElement('a');
      link.className = 'open-page';
      link.href = base.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = '另開閱讀';
      link.setAttribute('aria-label','另開閱讀（在新分頁開啟 ICP-MS Explorer）');
      start.append(link);
    }
  } else back.after(trigger);

  function tree(pages) {
    const list = document.createElement('ul');
    for (const [key,title,children] of pages) {
      const item = document.createElement('li');
      const a = document.createElement('a');
      const path = (tools.has(key) ? 'tools/' : 'components/') + key + '.html';
      a.href = new URL(path,base);
      if (key==='mz') a.search = '?origin=plasma';
      a.textContent = title;
      if (location.pathname === a.pathname) a.setAttribute('aria-current','page');
      item.append(a);
      if (children) item.append(tree(children));
      list.append(item);
    }
    return list;
  }

  trigger.onclick = () => {
    const panel = document.createElement('dialog');
    panel.className = 'catalog';
    panel.setAttribute('aria-labelledby','catalog-title');
    panel.innerHTML = '<div class="catalog-head"><b id="catalog-title">課程目錄</b><button type="button" aria-label="關閉目錄">×</button></div><div class="catalog-body"></div>';
    for (const [name,pages] of chapters) {
      const group = document.createElement('div');
      const label = document.createElement('h3');
      label.textContent = name;
      group.append(label,tree(pages));
      panel.lastElementChild.append(group);
    }
    panel.querySelector('button').onclick = () => panel.close();
    panel.onclick = event => {
      if (event.target===panel || event.target.closest('[aria-current=page]')) {
        event.preventDefault();
        panel.close();
      }
    };
    panel.onclose = () => panel.remove();
    document.body.append(panel);
    panel.showModal();
    panel.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
    siteMotion.reveal(panel);
  };
  window.addEventListener('pagehide',()=>document.querySelector('.catalog[open]')?.close());
})();
