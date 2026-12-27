'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const steps = [...document.querySelectorAll('.sequence button')];
  const drawings = document.querySelectorAll('#journey svg > g');
  const notes = document.querySelectorAll('#principle > div');
  const illustration = document.querySelector('#journey svg');
  const descriptions = [
    illustration.getAttribute('aria-label'),
    '霧滴進入氬電漿，產生一價鈰離子。',
    '介面錐、離子透鏡、四極柱與偵測器依序傳送、聚焦、篩選與偵測離子。',
    '鈰溶液質譜選峰。m/z 16、40、80 和 140 分別為氧、氬、氬二聚體和鈰的一價正離子。'
  ];
  steps.forEach((button, i) => {
    button.addEventListener('click', () => {
      steps.forEach((item, n) => {
        item.setAttribute('aria-pressed', n === i);
        drawings[n].toggleAttribute('hidden', n !== i);
        notes[n].hidden = n !== i;
      });
      illustration.setAttribute('aria-label', descriptions[i]);
    });
  });

  const slope = 1400;
  const blankSD = 3;
  const threshold = 3 * blankSD;
  const level = byId('level');
  const format = value => value.toLocaleString('en-US', {maximumSignificantDigits: 4});
  const y = cps => 160 - 20 * Math.log10(cps);
  const signalAt = ppt => slope * ppt / 1000;
  byId('trend').setAttribute('d', 'M60 ' + y(signalAt(1)) + 'L520 ' + y(signalAt(1e6)));
  byId('limit').setAttribute('d', 'M60 ' + y(threshold) + 'H520');
  const shortcuts = document.querySelectorAll('.presets button');
  // Use the closest slider tick for the exact threshold so it is keyboard accessible.
  const limitPpt = 1000 * threshold / slope;
  const limitTick = Math.round(100 * Math.log10(limitPpt));
  function update() {
    const tick = level.valueAsNumber;
    const atLimit = tick === limitTick;
    const ppt = atLimit ? limitPpt : 10 ** (tick / 100);
    const cps = atLimit ? threshold : signalAt(ppt);
    const x = 60 + 460 * Math.log10(ppt) / 6;
    level.style.setProperty('--fill', tick / 6 + '%');
    byId('projection').setAttribute('d', 'M60 ' + y(cps) + 'H' + x + 'V160');
    byId('point').setAttribute('cx', x);
    byId('point').setAttribute('cy', y(cps));
    const label = ppt >= 1e6 ? '1 ppm' : ppt >= 1000 ? format(ppt / 1000) + ' ppb' : format(ppt) + ' ppt';
    const relation = atLimit ? '剛好達到門檻' : cps < threshold ? '低於偵測門檻' : '高於偵測門檻';
    level.setAttribute('aria-valuetext', label);
    byId('concentration').textContent = label;
    byId('net').textContent = format(cps) + ' cps';
    byId('relation').textContent = relation;
    byId('result').classList.toggle('below', cps < threshold);
    byId('response').setAttribute('aria-label', '鎘濃度 ' + label + '，推算淨訊號 ' + format(cps) + ' cps，' + relation + '。');
    shortcuts.forEach(b => b.setAttribute('aria-pressed', b.value === level.value));
  }
  byId('jump').addEventListener('click', () => {
    level.value = limitTick;
    update();
    level.focus({preventScroll:true});
  });
  level.addEventListener('input', update);
  shortcuts.forEach(button => button.addEventListener('click', () => {
    level.value = button.value;
    update();
  }));
  update();
})();
