'use strict';
const byId = id => document.getElementById(id);
const gas = byId('gas');
const water = byId('water');
const theory = document.querySelector('.theory');
const params = new URLSearchParams(location.search);
const captions = {
  cut: byId('caption').textContent,
  photo: '樣品溶液由左側毛細管進入，氬氣由下方接頭進入。',
  tip: '中央為樣品毛細管，氬氣流經毛細管外圍的環形間隙。'
};
function remember() {
  const view = document.querySelector('[data-view][aria-pressed="true"]').dataset.view;
  const settings = new URLSearchParams({view, water: +water.checked, gas: +gas.checked});
  theory.search = settings;
  document.querySelector('.more-topic').search = settings;
  // 保留分頁和開關狀態，清除舊書籤裡的圖文固定項目。
  const url = new URL(location.href);
  url.searchParams.delete('part');
  for (const [key,value] of settings) {
    if (url.searchParams.has(key) || value !== (key === 'view' ? 'photo' : '1')) {
      url.searchParams.set(key,value);
    }
  }
  if (url.href !== location.href) {
    try { history.replaceState(history.state,'',url) } catch {}
  }
}
function view(which) {
  document.querySelectorAll('[data-view]').forEach(button =>
    button.setAttribute('aria-pressed', String(button.dataset.view === which)));
  for (const id of Object.keys(captions)) byId(id).toggleAttribute('hidden', id !== which);
  byId('nozzle').hidden = which === 'tip';
  byId('caption').textContent = captions[which];
  remember();
}
function update() {
  const state = gas.checked ? (water.checked ? 'mist' : 'air') : (water.checked ? 'drip' : 'off');
  byId('instrument').dataset.state = state;
  const result = {
    mist: ['形成氣溶膠', '細小的液滴隨氬氣進入霧化室。'],
    air: ['只有氬氣通過', '停止送液後，毛細管內的殘液流完，液滴就會消失。'],
    drip: ['樣品溶液滴落', '只送入樣品、不通氬氣時，溶液會在管口聚成液滴。'],
    off: ['停止霧化', '樣品和氬氣都已停止供應。']
  }[state];
  byId('state').textContent = result[0];
  byId('result').textContent = result[1];
  remember();
}
function switchView(button) {
  siteMotion.switchTo(button, () => view(button.dataset.view));
}
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => switchView(b));
byId('nozzle').onclick = () => {
  const tip = document.querySelector('[data-view="tip"]');
  switchView(tip);
  tip.focus({preventScroll:true});
};
water.onchange = gas.onchange = () => {
  if (!byId('photo').hasAttribute('hidden')) switchView(document.querySelector('[data-view="cut"]'));
  update();
  siteMotion.value(document.querySelector('.feedback'));
};
water.checked = params.get('water') !== '0';
gas.checked = params.get('gas') !== '0';
view(Object.hasOwn(captions, params.get('view')) ? params.get('view') : 'photo');

// Schematic droplets only. Spacing and radius do not encode measured values.
for (const plume of document.querySelectorAll('.spray')) {
  for (let i = 1; i <= 66; i++) {
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    const x = 5 + (i * 53 % 111);
    const y = Math.sin(i * 29) * (6 + x * .38) * (.3 + (i * 17 % 42)/60);
    dot.setAttribute('cx', x);
    dot.setAttribute('cy', y);
    dot.setAttribute('r', 1.4 + i % 5 * .43);
    dot.setAttribute('opacity', .5 + (i % 6) * .09);
    dot.style.animationDelay = -(i % 13)/10 + 's';
    plume.appendChild(dot);
  }
}
update();
