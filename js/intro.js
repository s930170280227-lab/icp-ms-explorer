'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const steps = [...document.querySelectorAll('.sequence button')];
  const drawings = document.querySelectorAll('#journey svg > g');
  const notes = document.querySelectorAll('#principle > div');
  const illustration = document.querySelector('#journey svg');
  const source = document.querySelector('#principle .source');
  const sources = [
    source.textContent,
    'Taylor 頁 63–64，圖 5.7 · Thomas 頁 3',
    'Thomas 頁 2–4，圖 1.2',
    'Skoog 頁 265–266，圖 11-15b · Thomas 頁 4'
  ];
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
      source.textContent = sources[i];
    });
  });

  // Taylor p. 152 supplies m and s. Apply Skoog eqs. 1-12 and 1-13 with k = 3.
  const slope = 1400;
  const blankSD = 3;
  const threshold = 3 * blankSD;
  const level = byId('level');
  const format = value => value.toLocaleString('en-US', {maximumSignificantDigits: 4});
  const y = cps => 133 - 15 * Math.log10(cps);
  const signalAt = ppt => slope * ppt / 1000;
  byId('trend').setAttribute('d', 'M90 ' + y(signalAt(1)) + 'L532 ' + y(signalAt(1e6)));
  byId('limit').setAttribute('d', 'M90 ' + y(threshold) + 'H532');
  const shortcuts = document.querySelectorAll('.presets button');
  function update() {
    const exponent = level.valueAsNumber / 100;
    const ppt = 10 ** exponent;
    const cps = signalAt(ppt);
    const x = 90 + 442 * exponent / 6;
    byId('projection').setAttribute('d', 'M90 ' + y(cps) + 'H' + x + 'V133');
    byId('point').setAttribute('cx', x);
    byId('point').setAttribute('cy', y(cps));
    const label = ppt >= 1e6 ? '1 ppm' : ppt >= 1000 ? format(ppt / 1000) + ' ppb' : format(ppt) + ' ppt';
    const value = label + ' ≈ ' + format(ppt / 1000) + ' µg/L';
    const status = '推算淨訊號 ' + format(cps) + ' cps，' + (cps < threshold ? '低於' : '高於') + '門檻';
    level.setAttribute('aria-valuetext', value);
    byId('result').textContent = value + '\n' + status;
    byId('response').setAttribute('aria-label', '鎘濃度與淨訊號的雙對數圖。' + value + '，' + status);
    shortcuts.forEach(b => b.setAttribute('aria-pressed', b.value === level.value));
  }
  level.addEventListener('input', update);
  shortcuts.forEach(button => button.addEventListener('click', () => {
    level.value = button.value;
    update();
  }));
  update();
})();
