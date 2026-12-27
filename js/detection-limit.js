'use strict';
(() => {
  const byId = id => document.getElementById(id);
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
  const detectorTab = Number.isInteger(from) && from >= 0 && from <= 4 ? from : 0;
  const parent = byId('to-parent');
  if (params.get('origin') === 'intro') {
    const target = new URLSearchParams({view:'1'});
    const unit = params.get('unit');
    if (['ppm', 'ppb', 'ppt'].includes(unit)) target.set('unit', unit);
    parent.href = 'intro.html?' + target;
    parent.textContent = '← 返回「能測多低」';
  } else if (params.get('origin') === 'detector') {
    parent.href = 'detector.html?view=' + detectorTab;
    parent.textContent = '← 返回偵測器';
  } else {
    const tab = Number(params.get('tab'));
    const target = new URLSearchParams();
    if (Number.isInteger(tab) && tab > 0 && tab <= 4) target.set('view', tab === 4 ? 1 : tab);
    if (detectorTab) target.set('from', detectorTab);
    parent.search = target;
  }

  function readout(input, label) {
    set(input.id + '-out', label);
    input.setAttribute('aria-valuetext', label);
    const portion = (input.value - input.min) / (input.max - input.min);
    input.style.setProperty('--fill', portion * 100 + '%');
  }

  function updateBlank(s) {
    readout(noise, s + ' cps');
    readout(sigma, s + ' cps');
    set('band-label', '平均值 ± ' + s + ' cps');
    attr('spread', 'x', 280 - 11.25 * s);
    attr('spread', 'width', 22.5 * s);
    describe('readings', '扣除空白平均值後，以零為中心，空白標準差為 ' + s + ' cps。');
    // The bell shows relative height, always normalized to its peak.
    const curve = [];
    for (let x = 30; x <= 530; x += 2) {
      const z = (x - 280) / (11.25 * s);
      curve.push(x + ' ' + (166 - 131 * Math.exp(-0.5 * z * z)));
    }
    path('density', 'M' + curve.join('L'));
    path('trace', 'M' + curve.join('L'));
    const threshold = 3 * s;
    const cutX = 280 + 11.25 * threshold;
    path('cut', 'M' + cutX + ' 30V166');
    set('cut-label', '門檻 ' + threshold + ' cps');
    set('cut-formula', '3 × ' + s + ' = ' + threshold + ' cps');
    set('net-signal', '3 × ' + s + ' = ' + threshold + ' cps');
  }

  function updateSignal() {
    const measured = Number(signal.value);
    const threshold = 3 * Number(sigma.value);
    const x = 280 + 11.25 * measured;
    path('probe', 'M' + x + ' 76V166');
    attr('probe-dot', 'cx', x);
    readout(signal, measured + ' cps');
    const status = measured < threshold ? '尚未達到' : measured === threshold ? '剛好達到' : '高於';
    const note = measured < threshold ? '仍可能含有少量待測物。' : '能檢出，未必能準確定量。';
    set('verdict', status + '門檻。' + note);
    describe('bell', '空白訊號分布示意。樣品淨訊號 ' + measured + ' cps，' + status + '門檻 ' + threshold + ' cps。');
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
    attr('dl-label', 'transform', 'translate(' + (x(dl) + 36) + ' ' + (y(3 * s) + 15) + ')');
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

  updateSpread(noise.value);
})();
