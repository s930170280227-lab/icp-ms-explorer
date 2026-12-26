'use strict';
const byId = id => document.getElementById(id);
const gas = byId('gas');
const water = byId('water');
let mode = 'pump';

const captions = {
  cut: byId('caption').textContent,
  photo: '左端接水樣，下方側管接氬氣，右端是噴嘴。調整供液或供氣時會切回剖面。',
  tip: '正面圖中，水樣通道在中央，氬氣通道環繞在外。縱剖面上下兩條氣路其實是同一圈空隙。'
};
function select(group, value) {
  document.querySelectorAll('[data-' + group + ']').forEach(button =>
    button.setAttribute('aria-pressed', String(button.dataset[group] === value)));
}
function view(which) {
  select('view', which);
  for (const id of Object.keys(captions)) byId(id).toggleAttribute('hidden', id !== which);
  byId('caption').textContent = captions[which];
}
function update() {
  if (!byId('photo').hidden) view('cut');
  const air = gas.checked;
  const liquid = water.checked && (mode === 'pump' || air);
  const state = air ? (liquid ? 'mist' : 'air') : (liquid ? 'drip' : 'off');
  byId('instrument').dataset.state = state;
  const result = {
    mist: ['形成氣膠', mode === 'pump'
      ? '蠕動幫浦送入水樣。高速氬氣在噴嘴處把水樣打散成大小不同的霧滴。'
      : '在此示例中，噴嘴處的低壓讓水樣沿細管上升。高速氬氣再將液體打散成霧滴。'],
    air: ['只有氬氣通過', '水樣已停止供應。等殘液用完後，即使氬氣仍在流動，也不會再產生樣品霧滴。'],
    drip: ['有液體，沒有細霧', '幫浦仍在送液。缺少高速氬氣時，水樣可能在噴嘴積聚或滴落。試著改成自吸送液。'],
    off: water.checked
      ? ['自吸停止', '雖然有水樣，但停氣後沒有足夠壓差把水樣吸上來。切換到幫浦送液可比較差異。']
      : ['沒有流動', '水樣和氬氣都已關閉。重新開啟兩者，觀察噴嘴出口。']
  }[state];
  byId('state').textContent = result[0];
  byId('result').textContent = result[1];
}
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => view(b.dataset.view));
document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
  mode = b.dataset.mode;
  select('mode', mode);
  update();
});
water.onchange = gas.onchange = update;
byId('reset').onclick = () => {
  mode = 'pump';
  select('mode', mode);
  gas.checked = water.checked = true;
  view('cut');
  update();
};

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
function updateTube() {
  const area = Number(byId('area').value);
  const ratio = 100 / area;
  const halfHeight = 40 / ratio;
  const top = 72 - halfHeight, bottom = 72 + halfHeight;
  const up = 'H90C150 32 150 '+top+' 205 '+top+'H275C330 '+top+' 330 32 390 32H472';
  const down = 'H390C330 112 330 '+bottom+' 275 '+bottom+'H205C150 '+bottom+' 150 112 90 112H8';
  byId('lumen').setAttribute('d', 'M8 32'+up+'V112'+down+'Z');
  byId('walls').setAttribute('d', 'M8 32'+up+'M472 112'+down);
  const length = 24 * ratio;
  byId('speed-arrow').setAttribute('d', 'M'+(240-length)+' 72H'+(240+length));
  byId('centre').setAttribute('stop-color', 'hsl(170 56% '+(94-(100-area)*.42)+'%)');
  byId('percent').textContent = area + '%';
  const speed = area === 100 ? '與入口相同' : '入口的 ' + Number(ratio.toFixed(2)) + ' 倍';
  // For a fixed inlet dynamic pressure of 1 Pa, P1 - P2 = (v2/v1)^2 - 1 Pa.
  const dropPa = Number((ratio ** 2 - 1).toFixed(2));
  const pressure = area === 100 ? '與入口相同' : '比入口低 ' + dropPa + ' Pa';
  byId('speed').textContent = speed;
  byId('pressure').textContent = pressure;
  byId('area').setAttribute('aria-valuetext', area+'%，流速'+speed+'，靜壓'+pressure);
}
byId('area').addEventListener('input', updateTube);
updateTube();
update();
