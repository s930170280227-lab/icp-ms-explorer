'use strict';
(() => {
  const steps = [...document.querySelectorAll('#journey .sequence button')];
  const drawings = document.querySelectorAll('#journey svg > g');
  const notes = document.querySelectorAll('#principle > div');
  const illustration = document.querySelector('#journey svg');
  const descriptions = [
    illustration.getAttribute('aria-label'),
    '霧滴進入氬電漿，鈰 140 原子失去一個電子，形成一價正離子。',
    '介面錐、離子透鏡、四極柱與偵測器依序傳送、聚焦、篩選與偵測離子。',
    '鈰溶液的質譜。選取質譜峰以查看離子組成。'
  ];
  steps.forEach((button, i) => {
    button.addEventListener('click', () => siteMotion.switchTo(button, () => {
      steps.forEach((item, n) => {
        item.setAttribute('aria-pressed', n === i);
        drawings[n].toggleAttribute('hidden', n !== i);
        notes[n].hidden = n !== i;
      });
      illustration.setAttribute('role', drawings[i].id === 'spectrum' ? 'group' : 'img');
      illustration.setAttribute('aria-label', descriptions[i]);
      updateLink(i+1);
    }));
  });

  const elementNames = {16:'氧', 40:'氬', 140:'鈰'};
  function explainPeak(mass, ion) {
    if (mass === '80') return '兩個 ⁴⁰Ar 原子組成的 ⁴⁰Ar⁴⁰Ar⁺ 只帶一個正電荷，峰位在 m/z 80（40 + 40）。';
    return elementNames[mass] + ' ' + mass + ' 原子失去一個電子，形成 ' + ion + '，峰位在 m/z ' + mass + '。';
  }
  const peaks = [...document.querySelectorAll('#spectrum [data-peak]')];
  const link = document.getElementById('peak-link');
  function updateLink(step) {
    const params = new URLSearchParams({origin:'intro', step});
    if (step === 4) {
      const mass = peaks.find(p => p.getAttribute('aria-pressed') === 'true').dataset.peak;
      params.set('peak',mass);
      if (mass === '80') params.set('view',1);
    }
    link.search = params;
  }
  function selectPeak(peak) {
    if (document.readyState === 'complete' && peak.getAttribute('aria-pressed') !== 'true') {
      siteMotion.value(document.getElementById('ion'));
      siteMotion.value(document.getElementById('explanation'));
    }
    const mass = peak.dataset.peak;
    for (const item of peaks) item.setAttribute('aria-pressed', item === peak);
    const ion = peak.querySelector('text').textContent;
    document.getElementById('ion').textContent = 'm/z ' + mass + '　' + ion;
    document.getElementById('explanation').textContent = explainPeak(mass, ion);
    updateLink(steps.findIndex(item => item.getAttribute('aria-pressed') === 'true') + 1);
  }
  peaks.forEach((peak, index) => {
    peak.addEventListener('click', () => selectPeak(peak));
    peak.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const offset = {ArrowLeft:-1, ArrowRight:1, Enter:0, ' ':0}[event.key];
      if (offset === undefined) return;
      event.preventDefault();
      const next = peaks[(index + offset + peaks.length) % peaks.length];
      next.focus();
      selectPeak(next);
    });
  });
  const params = new URLSearchParams(location.search);
  selectPeak(peaks.find(peak => peak.dataset.peak === params.get('peak')) || peaks.at(-1));
  const step = Number(params.get('step'));
  if (Number.isInteger(step) && step >= 1 && step <= steps.length) steps[step - 1].click();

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
