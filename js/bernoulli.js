'use strict';
const byId = id => document.getElementById(id);
const back = document.querySelector('.back');
back.search = location.search;
byId('formula-toggle').onclick = event => {
  const show = byId('equation').hidden;
  byId('explanation').hidden = show;
  byId('equation').hidden = !show;
  siteMotion.reveal(byId(show ? 'equation' : 'explanation'), show ? 1 : -1);
  event.currentTarget.setAttribute('aria-expanded', String(show));
  event.currentTarget.textContent = show ? '查看說明' : '查看公式';
};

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
  // Static pressure drop divided by inlet dynamic pressure.
  const dropRatio = Number((ratio ** 2 - 1).toFixed(2));
  const pressure = area === 100 ? '與入口相同' : '比入口低 ' + dropRatio + ' q₁';
  byId('speed').textContent = speed;
  byId('pressure').textContent = pressure;
  byId('area').setAttribute('aria-valuetext', area+'%，流速'+speed+'，靜壓'+pressure);
}
byId('area').addEventListener('input', updateTube);
updateTube();
