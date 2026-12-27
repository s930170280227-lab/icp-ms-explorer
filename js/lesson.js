'use strict';
const options = [...document.querySelectorAll('.tabs button')];
const search = new URLSearchParams(location.search);
const back = document.querySelector('.return');
const ignitionStep = Number(search.get('step'));
const parentView = Number(search.get('from'));
if (back && Number.isInteger(parentView) && parentView > 0) back.search = '?view=' + parentView;
if (back && parentView === 1 && ignitionStep > 0 && ignitionStep < 5) back.search += '&step='+ignitionStep;
const related=document.querySelector('.related');
if(related && parentView>0 && Number.isInteger(parentView))related.search='?from='+parentView;
if (document.getElementById('overlap')) back.search = location.search;
function choose(index) {
  options.forEach((button, n) => {
    button.setAttribute('aria-pressed', String(n === index));
    for (const id of button.getAttribute('aria-controls').split(' ')) {
      document.getElementById(id).hidden = index !== n;
    }
  });
  for(const more of document.querySelectorAll('.extend')) {
    const state=new URLSearchParams({from:index});
    if (document.getElementById('ionization') && parentView>0) state.set('parent',parentView);
    if (document.getElementById('plasma') && index===1) {
      const current = [...document.querySelectorAll('#ignition button')].findIndex(b=>b.getAttribute('aria-pressed')==='true');
      if (current>0) state.set('step',current);
    }
    if (document.getElementById('ionization') && parentView===1 && ignitionStep>0 && ignitionStep<5) state.set('step',ignitionStep);
    more.search=state;
  }
  const count = document.getElementById('count-control');
  if (count) {
    count.hidden = index !== 2;
    document.getElementById('dwell-control').hidden = index !== 3;
    document.querySelector('.caption').textContent = [
      '正離子由左側進入，電子在管內倍增，最後到達收集極。',
      '圖中以展開的管壁呈現二次電子逐次倍增的過程。',
      '無感時間（dead time）是偵測器記錄一次脈衝後，無法分辨下一次脈衝的短暫時間。',
      '色塊表示停留時間。切換質荷比所需的時間不計入積分時間。'
    ][index];
  }
  if (document.getElementById('quadrupole')) {
    document.querySelector('.caption').textContent=index===0 ?
      '四根電極平行排列，相對的兩根為一對。' : '實線表示通過，虛線表示未通過。';
  }
  if (document.getElementById('spray-chamber')) {
    document.querySelector('.caption').textContent = [
      '氣溶膠從側面進入，較小的霧滴由上方出口離開。',
      '小霧滴隨氬氣改變方向，經中央出口進入炬管。',
      '大霧滴撞上室壁後，聚集成液體，由底部排出。',
      '綠色為小霧滴的折返路徑，藍色為大霧滴的排出路徑。'
    ][index];
  }
  if (document.getElementById('plasma')) {
    document.querySelector('.caption').hidden = !document.getElementById('fig4').hidden;
    document.querySelector('.caption').textContent = [
      '射頻電流通過感應線圈，將能量傳給氬電漿。',
      '藍色表示樣品氣溶膠的流向，綠色表示兩道氬氣的流向。',
      '深綠色表示環狀高能量區，藍色箭頭表示樣品的傳送方向。',
      'M 表示中性原子，M⁺ 表示一價正離子，e⁻ 表示電子。',
      ''
    ][Number(options[index].getAttribute('aria-controls').match(/\d+/)[0])];
  }
}
options.forEach((button,n) => button.addEventListener('click', () => choose(n)));
const viewIndex = Number(search.get('view'));
choose(options[viewIndex] ? viewIndex : 0);

const ignitionSteps = document.querySelectorAll('#ignition button');
for (const step of ignitionSteps) {
  step.addEventListener('click', () => {
    for (const button of ignitionSteps) {
      button.setAttribute('aria-pressed', String(button === step));
      for (const id of button.getAttribute('aria-controls').split(' ')) {
        document.getElementById(id).hidden = button !== step;
      }
    }
    choose(1);
  });
}
if (viewIndex === 1 && ignitionSteps[ignitionStep]) ignitionSteps[ignitionStep].click();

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
const dwell = document.getElementById('dwell');
if (dwell) {
  function updateDwell() {
    const ms = Number(dwell.value);
    const n = Number(document.getElementById('sweeps').value);
    document.getElementById('dwell-value').value = ms + ' ms';
    document.getElementById('sweeps-value').value = n;
    const width = ms * 1.8;
    const left = (640 - 3*width - 36) / 2;
    document.getElementById('windows').innerHTML = ['A','B','C'].map((m,i)=>{
      const x = left + i*(width+18);
      return '<rect x="'+x+'" y="69" rx="5" width="'+width+'" height="70" fill="'+(i===0?'#087d79':'#9edbd2')+'"/>' +
        (width >= 74 ? '<text x="'+(x+width/2)+'" y="111" class="'+(i===0?'white':'')+'">質量 '+m+'</text>' : '<text x="'+(x+width/2)+'" y="56">'+m+'</text>');
    }).join('');
    document.getElementById('dwell-total').textContent = '每個 m/z 的總積分時間　'+ms+' ms × '+n+' = '+ms*n/1000+' s';
  }
  document.getElementById('dwell-control').oninput = updateDwell;
  updateDwell();
}
