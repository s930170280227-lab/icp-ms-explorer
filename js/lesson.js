'use strict';
const options = [...document.querySelectorAll('.tabs button')];
const search = new URLSearchParams(location.search);
const back = document.querySelector('.return');
const ignitionStep = Number(search.get('step'));
const ignitionView=options.findIndex(button=>button.getAttribute('aria-controls').includes('ignition'));
const parentView = Number(search.get('from'));
// Keep the original view numbers even when a diagram moves under a topic.
const lessonId = document.querySelector('main').id;
const viewNumber = index => Number(options[index]?.dataset.viewId ?? index);
const oldView = search.get('view');
if (lessonId === 'ion-lens' && oldView === '5') location.replace('space-charge.html');
if (lessonId === 'detector' && oldView === '3') location.replace('signal.html');
if (lessonId === 'signal' && oldView === '3') location.replace('detector.html?view=4');
if (back && Number.isInteger(parentView) && parentView > 0) back.search = '?view=' + parentView;
if (lessonId === 'signal' && parentView === 3) back.search = '';
if (lessonId === 'dwell-time' && search.has('tab')) {
  const target = new URLSearchParams({view: search.get('tab')});
  if (parentView > 0) target.set('from', parentView);
  back.search = target;
}
if (back && parentView === 3 && ignitionStep > 0 && ignitionStep < 5) back.search += '&step='+ignitionStep;
if(document.getElementById('sample-introduction') || document.getElementById('isotopes')) back.search=location.search;
const related=document.querySelector('.related');
const lodLink = document.querySelector('#calibration .dl-demo');
if (lodLink && search.get('view') === '5') {
  // Old bookmarks to the removed LOD tab now open the interactive lesson.
  if (Number.isInteger(parentView) && parentView > 0) lodLink.search = '?from=' + parentView;
  const destination = lodLink.href;
  document.addEventListener('DOMContentLoaded', () => location.replace(destination), {once:true});
}
function setCalibrationReturn(tab) {
  const params = new URLSearchParams();
  if (Number.isInteger(parentView) && parentView > 0) params.set('from', parentView);
  if (tab > 0) params.set('tab', tab);
  lodLink.search = params;
}
// A concept page can be opened from a lesson that already has a parent view.
// Bookmarks to the former Fe/ArO example now open the resolution lesson.
if(document.getElementById('mz') && search.get('view')==='2'){
  const moved=new URLSearchParams(search);
  moved.set('view','4');
  document.addEventListener('DOMContentLoaded', () => location.replace('mass-scan.html?'+moved), {once:true});
}
const mzOrigin=document.querySelector('#mz-origin, #mass-scan .return');
if(mzOrigin){
  const origin=search.get('origin');
  const titles={intro:'「ICP-MS 能做什麼？」',plasma:'電漿',quadrupole:'四極柱',ionization:'游離能與二價離子',sector:'扇形磁場質量分析器',tof:'飛行時間式質量分析器'};
  if(Object.hasOwn(titles,origin)){
    const params=new URLSearchParams(search);
    params.delete('origin');
    params.delete('view');
    params.set('view',params.get('tab')||'0');
    params.delete('tab');
    mzOrigin.href=origin+'.html?'+params;
    mzOrigin.textContent='← 返回'+titles[origin];
    document.getElementById('mz-home')?.removeAttribute('hidden');
  }
}
if (document.getElementById('overlap')) {
  const origin=new URLSearchParams(search);
  origin.delete('view');
  back.search=origin;
}
const strength=document.getElementById('strength');
function drawPeaks(){
  const extra=Number(strength.value);
  const curve=h=>'M13 200H39C72 200 66 '+(200-h)+' 87 '+(200-h)+'S102 200 135 200H165';
  document.getElementById('peak0').setAttribute('d',curve(67));
  document.getElementById('peak1').setAttribute('d',curve(extra));
  document.getElementById('peak2').setAttribute('d',curve(67+extra));
  document.getElementById('contribution').setAttribute('d',extra?curve(67):'');
  document.getElementById('peak2').setAttribute('fill',extra?'#fce7d2':'#daf3ec');
}
if(strength){
  strength.addEventListener('input',drawPeaks);
  drawPeaks();
}
// Only peer topics belong in the main row. Keep each topic's last example
// selected, and let the original buttons own the diagram and its explanation.
const topics = new Map();
for (const [index, option] of options.entries()) {
  const title = option.dataset.topic;
  if (!title) continue;
  if (!topics.has(title)) {
    const button = document.createElement('button');
    const row = document.createElement('div');
    row.className = 'sequence variants';
    row.id = 'variants-' + index;
    row.hidden = true;
    row.setAttribute('role','group');
    row.setAttribute('aria-label',title);
    button.type = 'button';
    button.textContent = title;
    button.setAttribute('aria-controls',row.id);
    button.setAttribute('aria-pressed','false');
    option.before(button);
    option.parentElement.after(row);
    const topic = {button, row, selected:index};
    topics.set(title,topic);
    button.onclick = () => siteMotion.switchTo(button, () => choose(topic.selected));
  }
  topics.get(title).row.append(option);
}
function choose(index) {
  const main = document.querySelector('main');
  const view = viewNumber(index);
  // 純分頁教材不載入圖文連動程式，切換時仍保留分頁網址。
  if (main.hasAttribute('data-save-view') && (main.dataset.lessonView !== undefined || search.has('part'))) {
    const url = new URL(location.href);
    if (view) url.searchParams.set('view', view);
    else url.searchParams.delete('view');
    url.searchParams.delete('part');
    if (lessonId === 'plasma') {
      const step = [...main.querySelectorAll('#ignition button')].findIndex(b=>b.getAttribute('aria-pressed')==='true');
      if (index === ignitionView && step > 0) url.searchParams.set('step',step);
      else url.searchParams.delete('step');
    }
    try { history.replaceState(history.state, '', url); } catch {}
  }
  main.dataset.lessonView = view;
  const active = options[index].dataset.topic;
  for (const [title, topic] of topics) {
    topic.button.setAttribute('aria-pressed', String(title === active));
    topic.row.hidden = title !== active;
    if (!topic.row.hidden) topic.selected = index;
  }
  if (lodLink) setCalibrationReturn(index);
  if(strength){
    const {ion,interferent,mass,query}=options[index].dataset;
    document.getElementById('ion0').textContent=ion;
    document.getElementById('ion1').textContent=interferent;
    document.querySelectorAll('#peaks .mass').forEach(t=>t.textContent='m/z '+mass);
    document.getElementById('peaks').setAttribute('aria-label',ion+' 和 '+interferent+' 的訊號在 m/z '+mass+' 相加。');
    const example=document.getElementById('example');
    example.textContent='查詢 '+ion+' 的干擾';
    example.search='?q='+query;
  }
  options.forEach((button, n) => {
    const topic = topics.get(button.dataset.topic);
    button.setAttribute('aria-pressed', String(n === (topic?.selected ?? index)));
    for (const id of button.getAttribute('aria-controls').split(' ')) {
      document.getElementById(id).toggleAttribute('hidden',index !== n);
    }
  });
  const activeStep = index===ignitionView
    ? [...document.querySelectorAll('#ignition button')].findIndex(b=>b.getAttribute('aria-pressed')==='true') : -1;
  for(const more of document.querySelectorAll('.extend, .more-topic')) {
    if (more.pathname.endsWith('/ionization-energy.html')) continue;
    const state=new URLSearchParams({from:viewNumber(index)});
    if (lessonId === 'signal' && more.pathname.endsWith('/dwell.html')) {
      state.set('tab', viewNumber(index));
      state.set('from', parentView || 0);
    }
    if(more.dataset.origin)state.set('origin',more.dataset.origin);
    if(activeStep>0)state.set('step',activeStep);
    more.search=state;
  }
  const stages=document.getElementById('stages');
  if(stages)stages.toggleAttribute('hidden',index===0);
  if(related){
    const state=new URLSearchParams();
    if(Number.isInteger(parentView) && parentView>0)state.set('from',parentView);
    const previous=Number(search.get('previous'));
    if(search.has('previous') && Number.isInteger(previous) && previous>=0)state.set('view',previous);
    state.set('previous',index);
    related.search=state;
  }
  for(const link of document.querySelectorAll('.mz-link, .topics a[href*="mz.html"]')){
    const params=new URLSearchParams(location.search);
    params.delete('view');
    for(const [key,val] of new URL(link.href).searchParams) params.set(key,val);
    params.set('tab',index);
    if(document.getElementById('plasma')){
      params.delete('step');
      if(activeStep>0)params.set('step',activeStep);
    }
    link.search=params;
  }

  if (document.getElementById('plasma')) {
    document.querySelector('.caption').hidden = !document.getElementById('fig4').hidden;
    document.querySelector('.caption').textContent = [
      '線圈圈數僅供示意。',
      '',
      '中央通道的溫度通常低於外圍的高溫區。',
      'M 表示中性原子，M⁺ 表示一價正離子，e⁻ 表示電子。',
      ''
    ][Number(options[index].getAttribute('aria-controls').match(/\d+/)[0])];
  }
}
options.forEach((button,n) => button.addEventListener('click', () => {
  siteMotion.switchTo(button, () => choose(n));
}));
for(const group of document.querySelectorAll('.tabs,.sequence,#ignition')){
  const buttons=[...group.querySelectorAll('button')];
  group.addEventListener('keydown',event=>{
    if(event.altKey || event.ctrlKey || event.metaKey)return;
    const current=buttons.indexOf(event.target);
    if(current<0)return;
    const to={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:buttons.length-1}[event.key];
    if(to===undefined)return;
    event.preventDefault();
    const next=buttons[(to+buttons.length)%buttons.length];
    next.focus();
    next.click();
  });
}
// Keep bookmarked view numbers stable when lesson tabs move.
const savedView = options.findIndex(button => button.dataset.viewId === search.get('view'));
const requestedView = savedView >= 0 ? savedView : Number(search.get('view'));
// Preserve links to the two former lens views and the later diagrams.
const viewIndex = lessonId === 'ion-lens' && oldView === '2' ? 1 : requestedView;
// The former internal-standard element table is now part of the method.
if (lodLink && requestedView === 4) choose(1);
else if (options.length) choose(options[viewIndex] ? viewIndex : 0);

const ignitionSteps = document.querySelectorAll('#ignition button');
for (const step of ignitionSteps) {
  step.addEventListener('click', () => siteMotion.switchTo(step, () => {
    for (const button of ignitionSteps) {
      button.setAttribute('aria-pressed', String(button === step));
      for (const id of button.getAttribute('aria-controls').split(' ')) {
        document.getElementById(id).hidden = button !== step;
      }
    }
    choose(ignitionView);
  }));
}
if (viewIndex === ignitionView && ignitionSteps[ignitionStep]) ignitionSteps[ignitionStep].click();

const events = document.getElementById('events');
if (events) {
  function formatReading(value) {
    if (value === 0 || (value >= 0.0001 && value < 1e7)) {
      return value.toLocaleString('en-US',{maximumSignificantDigits:7});
    }
    const [mantissa, power] = value.toExponential(4).split('e');
    const superscript = power.replace('+','').replace('-', '⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
    return Number(mantissa)+'×10'+superscript;
  }
  function calculate() {
    const n = Number(events.value);
    document.getElementById('events-value').value = n;
    const end = document.getElementById('end');
    const result = document.getElementById('rate');
    const input = document.getElementById('duration');
    const ms = input.valueAsNumber;
    const d = Array.from({length:n},(_,i) => 'H' + (32 + (i+.5)*578/n) + 'v-78h5v78').join('');
    document.getElementById('pulses').setAttribute('d','M32 158'+d+'H610');
    if (!ms || !input.validity.valid) {
      result.value = '量測時間至少為 '+input.min+' 毫秒';
      end.textContent = '';
      return;
    }
    const rate = n * 1000 / ms;
    const seconds = ms / 1000;
    const exact = n === 0 || (Number.isInteger(rate) && Number(rate.toPrecision(5)) === rate &&
      Number(seconds.toPrecision(5)) === seconds);
    const sign = exact ? ' = ' : ' ≈ ';
    result.value = n + ' 次 ÷ ' + formatReading(seconds) + ' 秒' + sign + formatReading(rate) + ' cps';
    end.textContent = formatReading(ms) + ' ms';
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
        '<text x="'+(x+width/2)+'" y="'+(width<32?57:111)+'" class="'+(width>=32 && i===0?'white':'')+'">'+(width >= 80 ? 'm/z ' : '')+m+'</text>';
    }).join('');
    document.getElementById('dwell-total').textContent = '每個 m/z 的總積分時間　'+ms+' ms × '+n+' = '+ms*n/1000+' s';
  }
  document.getElementById('dwell-control').oninput = updateDwell;
  updateDwell();
}
const ns=document.getElementById('ns');
if(ns){
  function showArrivals(){
    const early = document.querySelector('input[name=arrival]:checked').value === 'early';
    document.getElementById('arrival-two').setAttribute('transform',early ? 'translate(280 0)' : 'translate(468 0)');
    document.getElementById('incoming').setAttribute('class',early?'lost':'ray');
    document.getElementById('registered').toggleAttribute('hidden',early);
    document.getElementById('missed').toggleAttribute('hidden',!early);
    const outcome = early
      ? '第二個離子在無感時間內到達，儀器只記錄到第一個脈衝。'
      : '第二個離子到達時，儀器已恢復計數，兩個脈衝都能記錄下來。';
    document.getElementById('arrival-chart').setAttribute('aria-label',outcome);
    document.getElementById('outcome').textContent=outcome;
  }
  document.querySelector('.arrival-choice').addEventListener('change',showArrivals);
  showArrivals();
  function updateCorrection(){
    const busy = 1e6 * Number(ns.value) * 1e-9;
    document.getElementById('tau').value=ns.value+' ns';
    document.getElementById('wait-ns').textContent=ns.value+' ns';
    document.getElementById('busy').textContent=Number(busy.toFixed(3))+' 秒';
    document.getElementById('available').value=Number((1-busy).toFixed(3))+' 秒';
    document.getElementById('corrected').value=Math.round(1e6/(1-busy)).toLocaleString('en-US')+' cps';
  }
  ns.addEventListener('input',updateCorrection);
  updateCorrection();
}
