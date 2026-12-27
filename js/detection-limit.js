'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const mean = 100;
  const noise = byId('noise');
  const sigma = byId('sigma');
  const signal = byId('signal');
  const slope = byId('slope');
  const number = n => n.toLocaleString('en-US');
  const set = (id, value) => { byId(id).textContent = value; };
  const attr = (id, key, value) => byId(id).setAttribute(key, value);
  const path = (id, value) => attr(id, 'd', value);
  const describe = (id, value) => attr(id, 'aria-label', value);

  // Carry the original detector tab through the calibration lesson and back.
  const params = new URLSearchParams(location.search);
  const from = Number(params.get('from'));
  const detectorTab = Number.isInteger(from) && from >= 0 && from <= 3 ? from : 0;
  const parent = byId('to-parent');
  if (params.get('origin') === 'intro') {
    parent.href = 'intro.html?view=1';
    parent.textContent = '← 返回「能測多低」';
  } else if (params.get('origin') === 'detector') {
    parent.href = 'detector.html?view=' + detectorTab;
    parent.textContent = '← 返回偵測器';
  } else if (detectorTab) {
    parent.search = new URLSearchParams({view: 5, from: detectorTab});
  }

  // Standardize a fixed series so changing s changes only its sample spread.
  const readings = [-2,3,1,-4,2,0,4,-3,2,-3,5,1,-1,-5,0,3,-2,1,4,-1,-3,2,-2,1];
  const avg = readings.reduce((sum, x) => sum + x, 0) / readings.length;
  const sd = Math.sqrt(readings.reduce((sum, x) => sum + (x - avg) ** 2, 0) / (readings.length - 1));
  const points = readings.map((v, i) => {
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    const x = 65 + 20 * i;
    dot.setAttribute('cx', x);
    dot.setAttribute('r', 4.5);
    byId('dots').append(dot);
    return {x, z: (v - avg) / sd, dot};
  });

  function readout(input, label) {
    set(input.id + '-out', label);
    input.setAttribute('aria-valuetext', label);
    const portion = (input.value - input.min) / (input.max - input.min);
    input.style.setProperty('--fill', portion * 100 + '%');
  }

  function updateBlank(s) {
    readout(noise, s + ' cps');
    readout(sigma, s + ' cps');
    set('band-label', '平均值 ± s（' + (mean - s) + '–' + (mean + s) + ' cps）');
    attr('spread', 'y', 106 - 6.5 * s);
    attr('spread', 'height', 13 * s);
    const coords = points.map(({x, z, dot}) => {
      const y = 106 - 6.5 * s * z;
      dot.setAttribute('cy', y);
      return x + ' ' + y;
    });
    path('trace', 'M' + coords.join('L'));
    describe('readings', '24 次模擬空白量測的平均值為 100 cps，標準差為 ' + s + ' cps。');
    // The bell shows relative height, always normalized to its peak.
    const curve = [];
    for (let x = 30; x <= 530; x += 2) {
      const z = (x - 280) / (11.25 * s);
      curve.push(x + ' ' + (166 - 131 * Math.exp(-0.5 * z * z)));
    }
    path('density', 'M' + curve.join('L'));
    const threshold = mean + 3 * s;
    const cutX = 280 + 11.25 * (threshold - mean);
    path('cut', 'M' + cutX + ' 30V166');
    set('cut-label', '門檻 ' + threshold + ' cps');
    set('cut-formula', mean + ' + 3 × ' + s + ' = ' + threshold + ' cps');
    set('net-signal', threshold + ' − ' + mean + ' = ' + 3 * s + ' cps');
  }

  function updateSignal() {
    const measured = Number(signal.value);
    const threshold = mean + 3 * Number(sigma.value);
    const x = 280 + 11.25 * (measured - mean);
    path('probe', 'M' + x + ' 76V166');
    attr('probe-dot', 'cx', x);
    readout(signal, measured + ' cps');
    const status = measured < threshold ? '尚未達到' : measured === threshold ? '剛好達到' : '高於';
    const note = measured < threshold ? '仍可能含有少量待測物。' : '能檢出，未必能準確定量。';
    set('verdict', status + '門檻。' + note);
    describe('bell', '空白訊號分布示意。樣品訊號 ' + measured + ' cps，' + status + '門檻 ' + threshold + ' cps。');
  }

  function updateSlope() {
    const m = Number(slope.value);
    const s = Number(sigma.value);
    const dl = 3 * s / m;
    const x = c => 56 + 476 * c / 0.03;
    const y = net => 180 - 7 * net;
    const label = dl.toFixed(5) + ' µg/L';
    readout(slope, number(m) + ' cps/(µg/L)');
    set('slope-label', '斜率 m = ' + number(m));
    path('fit', 'M56 180L' + x(20 / m) + ' 40');
    path('projection', 'M56 ' + y(3 * s) + 'H' + x(dl) + 'V180');
    attr('crossing', 'cx', x(dl));
    attr('crossing', 'cy', y(3 * s));
    attr('dl-label', 'x', x(dl) + 36);
    attr('dl-label', 'y', y(3 * s) + 15);
    set('dl-result', (3 * s) + ' ÷ ' + number(m) + ' ≈ ' + label);
    describe('calibration-line', '淨訊號 ' + 3 * s + ' cps 除以斜率 ' + number(m) + '，偵測極限約為 ' + label + '。');
  }

  function updateSpread(value) {
    sigma.value = noise.value = value;
    updateBlank(Number(value));
    updateSignal();
    updateSlope();
  }
  for (const input of [noise, sigma]) input.addEventListener('input', () => updateSpread(input.value));
  signal.addEventListener('input', updateSignal);
  slope.addEventListener('input', updateSlope);

  function reset() {
    slope.value = slope.defaultValue;
    signal.value = signal.defaultValue;
    updateSpread(noise.defaultValue);
  }
  const tabs = [...document.querySelectorAll('.tabs button')];
  const advance = byId('advance');
  function updateNext() {
    const index = tabs.findIndex(tab => tab.getAttribute('aria-pressed') === 'true');
    advance.textContent = ['算訊號門檻 →', '換算成濃度 →', '回到背景波動'][index];
    advance.onclick = () => {
      const next = tabs[(index + 1) % tabs.length];
      next.click();
      next.focus({preventScroll:true});
      next.scrollIntoView({block:'nearest'});
    };
  }
  for (const tab of tabs) tab.addEventListener('click', updateNext);
  updateNext();
  byId('reset').addEventListener('click', reset);
  reset();
})();
