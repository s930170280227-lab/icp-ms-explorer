'use strict';
(() => {
  const steps = [...document.querySelectorAll('#journey .sequence button')];
  const drawings = document.querySelectorAll('#journey svg > g');
  const notes = document.querySelectorAll('#principle > div');
  const illustration = document.querySelector('#journey svg');
  const descriptions = [
    illustration.getAttribute('aria-label'),
    '液滴進入氬電漿，鈰 140 原子失去一個電子，形成一價正離子。',
    '離子通過介面錐，經離子透鏡聚焦後，由四極柱依質荷比篩選。',
    '鈰溶液的質譜。質荷比 16、40、80、140 的峰分別對應氧離子、氬離子、氬二聚體離子和鈰離子。'
  ];
  steps.forEach((button, i) => {
    button.addEventListener('click', () => siteMotion.switchTo(button, () => {
      steps.forEach((item, n) => {
        item.setAttribute('aria-pressed', n === i);
        drawings[n].toggleAttribute('hidden', n !== i);
        notes[n].hidden = n !== i;
      });
      illustration.setAttribute('aria-label', descriptions[i]);
      updateLink(i+1);
    }));
  });

  const link = document.getElementById('peak-link');
  function updateLink(step) {
    const target = new URLSearchParams({origin:'intro', step});
    if (step === 4) target.set('view',1);
    link.search = target;
    const url = new URL(location.href);
    url.searchParams.set('step',step);
    url.searchParams.delete('peak');
    if (url.href !== location.href) {
      try { history.replaceState(history.state,'',url) } catch {}
    }
  }
  const params = new URLSearchParams(location.search);
  const step = Number(params.get('step'));
  if (Number.isInteger(step) && step >= 1 && step <= steps.length) steps[step - 1].click();
  else link.search = new URLSearchParams({origin:'intro', step:1});

  const units = [...document.querySelectorAll('#scale button')];
  const lod = document.querySelector('#sensitivity a');
  for (const button of units) {
    button.addEventListener('click', () => siteMotion.switchTo(button, () => {
      for (const unit of units) unit.setAttribute('aria-pressed', unit === button);
      lod.search = new URLSearchParams({origin:'intro', unit:button.dataset.unit});
      document.getElementById('mass').textContent = button.dataset.mass;
      document.getElementById('comparison').textContent = button.dataset.comparison;
    }));
  }
  units.find(button => button.dataset.unit === params.get('unit'))?.click();
})();
