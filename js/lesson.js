'use strict';
const options = [...document.querySelectorAll('.tabs button')];
const search = new URLSearchParams(location.search);
const back = document.querySelector('.return');
const parentView = Number(search.get('from'));
if (back && Number.isInteger(parentView) && parentView > 0) back.search = '?view=' + parentView;
if (document.getElementById('overlap')) back.search = location.search;
function choose(index) {
  options.forEach((button, n) => {
    button.setAttribute('aria-pressed', String(n === index));
    for (const id of button.getAttribute('aria-controls').split(' ')) {
      document.getElementById(id).hidden = index !== n;
    }
  });
  const more = document.querySelector('.extend');
  if (more) more.search = '?from=' + index;
  const count = document.getElementById('count-control');
  if (count) count.hidden = index !== 2;
}
options.forEach((button,n) => button.addEventListener('click', () => choose(n)));
const viewIndex = Number(search.get('view'));
choose(options[viewIndex] ? viewIndex : 0);

const events = document.getElementById('events');
if (events) {
  function calculate() {
    const n = Number(events.value), ms = Number(document.getElementById('duration').value);
    document.getElementById('events-value').value = n;
    document.getElementById('time-value').value = ms + ' ms';
    document.getElementById('rate').textContent = n + ' ÷ ' + (ms/1000) + ' = ' + Math.round(n*1000/ms) + ' cps';
    const d = Array.from({length:n},(_,i) => 'H' + (48 + i*550/n) + 'v-78h5v78').join('');
    document.getElementById('pulses').setAttribute('d','M32 158'+d+'H610');
    document.getElementById('end').textContent = ms + ' ms';
  }
  document.getElementById('count-control').oninput = calculate;
  calculate();
}
