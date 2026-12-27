'use strict';
(() => {
  const steps = [...document.querySelectorAll('#journey .sequence button')];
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

  const units = document.querySelectorAll('#scale button');
  for (const button of units) {
    button.addEventListener('click', () => {
      for (const unit of units) unit.setAttribute('aria-pressed', unit === button);
      document.getElementById('mass').textContent = button.dataset.mass;
      document.getElementById('comparison').textContent = button.dataset.comparison;
    });
  }
})();
