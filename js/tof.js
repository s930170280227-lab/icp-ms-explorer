'use strict';
const time = document.getElementById('flight-time');
const tracks = [...document.querySelectorAll('#flight [data-arrival]')];
const cursor = document.getElementById('time-cursor');
const total = document.getElementById('arrivals');
const savedTime = new URLSearchParams(location.search).get('time');
if (savedTime !== null && /^\d{1,3}$/.test(savedTime)) time.value = savedTime;
function showFlight() {
  const concept = document.querySelector('.mz-link');
  const params = new URLSearchParams(concept.search);
  params.set('time', time.value);
  concept.search = params;
  const t = Number(time.value);
  let arrived = 0;
  for (const group of tracks) {
    const end = Number(group.dataset.arrival);
    const done = t >= end;
    if (done) arrived++;
    const distance = 416 * Math.min(1, t / end);
    group.querySelector('.packet').setAttribute('transform', 'translate(' + distance + ' 0)');
    group.querySelector('.track').setAttribute('x2', 130 + distance);
    group.querySelector('.packet').setAttribute('visibility', done ? 'hidden' : 'visible');
    group.querySelector('.signal').setAttribute('visibility', done ? 'visible' : 'hidden');
  }
  cursor.setAttribute('transform', 'translate(' + (130 + t * 4.16) + ' 0)');
  total.value = '已到達 ' + arrived + ' / 3';
  time.setAttribute('aria-valuetext', '相對時間 ' + t + '，已有 ' + arrived + ' 組離子到達');
}
time.addEventListener('input', showFlight);
showFlight();
