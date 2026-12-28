'use strict';

// Keep the native range as the single source of truth for each lesson.
(() => {
  const controls = [];
  function stepButton(input, direction, name) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', (direction > 0 ? '增加' : '減少') + name);
    button.setAttribute('aria-controls', input.id);
    button.addEventListener('click', () => {
      const before = input.value;
      if (direction > 0) input.stepUp();
      else input.stepDown();
      if (before === input.value) return;
      input.dispatchEvent(new Event('input', {bubbles:true}));
      input.dispatchEvent(new Event('change', {bubbles:true}));
    });
    return button;
  }

  // The two standard deviation inputs share their value across tabs.
  function refresh() {
    for (const {input, minus, plus} of controls) {
      const min = Number(input.min), max = Number(input.max);
      const value = input.valueAsNumber;
      minus.disabled = input.disabled || value <= min;
      plus.disabled = input.disabled || value >= max;
      input.style.setProperty('--fill', (value - min) / (max - min) * 100 + '%');
    }
  }

  for (const input of document.querySelectorAll('.lesson input[type=range]')) {
    const label = input.labels[0].cloneNode(true);
    label.querySelector('output')?.remove();
    const name = label.textContent.trim();
    const minus = stepButton(input, -1, name);
    const plus = stepButton(input, 1, name);
    const row = document.createElement('div');
    row.className = 'fine-range';
    input.before(row);
    row.append(minus, input, plus);
    controls.push({input, minus, plus});
    input.addEventListener('input', refresh);
  }
  refresh();
  window.addEventListener('pageshow', refresh);
})();
