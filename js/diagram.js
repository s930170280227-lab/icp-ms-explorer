'use strict';
(() => {
  // 只保留需要找位置、追蹤路徑或比較多個訊號的圖解。
  // 每列指定圖與說明。鍵為圖上標示（| 可合併同一組標示），值為對應原文。
  // 第二、三個選填值為圖形選擇器與實物照片標記 [x, y, 半徑]。
  const pairs = {
    nebulizer: [
      ['#photo', '.intro', {
        '樣品入口':['樣品溶液',null,[66,113,18]], '氬氣入口':['高速氬氣',null,[295,215,18]]
      }]
    ],
    'spray-chamber': [
      [0, {'霧化器接頭':['霧化器接在霧化室側面',null,[200,130,18]],'通往炬管':['從上方進入炬管',null,[368,25,15]],'廢液出口':['廢液從底部排出',null,[358,217,14]]}],
      [1, {'通往炬管':['經中央出口進入炬管','path.jet']}],
      [3, {'內管':'內管出口','折返 180°|通往炬管':['隨氣流折返','path.jet'],'廢液':['經排液管排出','path.ray']}]
    ],
    plasma: [
      [0, {'石英炬管':['石英炬管',null,[211,81,22]],'感應線圈':['銅製感應線圈',null,[338,181,17]],
        '氣溶膠':['樣品氣溶膠','path.ray'], '電漿':['氬電漿',null,[490,117,25],'.intro']}],
      [1, {'內管|氣溶膠':'含有樣品的氣溶膠','輔助氬氣':'輔助氬氣','冷卻氬氣|外管':'冷卻氬氣'}],
      [2, {'高能量區':['環狀高能量區','ellipse.teal'],'中央通道':['中央通道','path.ray']}]
    ],
    quadrupole: [
      [1, {'A|A 電極|U + V cos(ωt)':['A 組電位','circle[cy="65"][cx="264"],circle[cy="177"][cx="376"]'],
        'B|B 電極|−(U + V cos(ωt))':['B 組電位','circle[cy="65"][cx="376"],circle[cy="177"][cx="264"]']}]
    ],
    intro: [
      ['#journey svg > g:nth-of-type(1)','#principle > div:nth-child(1)',{'霧化器':'霧化器','霧化室':'霧化室','含鈰溶液':'含鈰的溶液'}],
      ['#journey svg > g:nth-of-type(2)','#principle > div:nth-child(2)',{'小液滴':'小液滴','氬電漿':'氬電漿','鈰離子|¹⁴⁰Ce⁺':'¹⁴⁰Ce⁺'}],
      ['#journey svg > g:nth-of-type(3)','#principle > div:nth-child(3)',{'介面錐':'介面錐','離子透鏡':'離子透鏡','四極柱':'四極柱'}]
    ],
    'plasma-conditions': [
      [1,{'PHZ|預熱區':'預熱區','IRZ|初始輻射區':'初始輻射區','NAZ|正常分析區':'正常分析區'}]
    ],
    'sample-introduction': [
      [3,{'定量注入樣品':'注入固定體積的樣品','載流液輸送':'持續流動的載流液','霧化與偵測':'送至霧化器'}]
    ]
  };

  const page = location.pathname.split('/').pop().replace(/\.html$/,'');
  const main = document.querySelector('main');
  const diagramViews = [];
  const compact = s => s.replace(/\s+/g,'');

  // 只圈出既有詞句，不拆散連結、表單、試算輸出或化學式。
  function markPhrase(note, phrase) {
    const marked = [...note.querySelectorAll('.part-word')].find(el => el.textContent === phrase);
    if (marked) return marked;
    const walker = document.createTreeWalker(note, NodeFilter.SHOW_TEXT);
    const matches = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement.closest('button, a, label, output, .part-word, svg')) continue;
      const index = node.data.replaceAll('\u00a0',' ').indexOf(phrase);
      if (index < 0) continue;
      const hit = {node,index};
      if (node.parentElement.closest('p')) {matches.unshift(hit);break}
      matches.push(hit);
    }
    if (!matches.length) return null;
    const {node,index} = matches[0];
    const range = new Range();
    range.setStart(node,index);
    range.setEnd(node,index + phrase.length);
    const word = document.createElement('span');
    word.className = 'part-word';
    range.surroundContents(word);
    return word;
  }

  function spot(figure, [x,y,r]) {
    const svg = figure.matches('svg') ? figure : figure.querySelector('svg');
    const target = document.createElementNS(svg.namespaceURI, 'circle');
    target.setAttribute('class','part-spot');
    target.setAttribute('cx',x);
    target.setAttribute('cy',y);
    target.setAttribute('r',r);
    // 照片上的可點範圍比標示圈大，方便觸控選取。
    const hit = target.cloneNode();
    hit.setAttribute('class','part-hit');
    hit.setAttribute('r',Math.max(r+12,30));
    svg.append(hit);
    svg.append(target);
    return [hit,target];
  }
  const targets = new Map();
  function register(element, pair, keyboard) {
    if (!targets.has(element)) targets.set(element, []);
    targets.get(element).push(pair);
    element.classList.add('part-target');
    if (keyboard) {
      element.setAttribute('tabindex','0');
      element.setAttribute('role','button');
      element.setAttribute('aria-pressed','false');
      element.closest('svg[role="img"]')?.setAttribute('role','group');
    }
  }

  for (const [view, noteOrPairs, explicit] of pairs[page] || []) {
    const figure = document.querySelector(explicit ? view : '#fig'+view);
    const note = document.querySelector(explicit ? noteOrPairs : '#note'+view);
    if (!figure || !note) continue;
    const area = {figure,note,pin:null,items:[]};
    diagramViews.push(area);
    for (const [label, value] of Object.entries(explicit || noteOrPairs)) {
      const [phrase, shapes, marker, source] = Array.isArray(value) ? value : [value];
      const names = label.split('|').map(compact);
      const labels = /^[.#]/.test(label) ? [...figure.querySelectorAll(label)]
        : [...figure.querySelectorAll('text,th,td')].filter(el => names.includes(compact(el.textContent)));
      if (!labels.length) continue;
      const word = markPhrase(source ? document.querySelector(source) : note,phrase);
      if (!word) continue;

      const details = shapes ? [...figure.querySelectorAll(shapes)] : [];
      if (marker) details.push(...spot(figure,marker));
      const item = {area,word,labels,details,order:area.items.length};
      area.items.push(item);
      register(word,item,true);
      labels.forEach((el,i) => register(el,item,i===0));
      details.forEach(el => register(el,item,false));
    }
  }

  let current = null, hover, focus;
  const activeItem = el => targets.get(el)?.find(item => item.area===current);
  function draw() {
    const pinned = current?.pin;
    const shown = hover || focus || pinned;
    for (const [el,items] of targets) {
      const selected = items.includes(shown);
      const fixed = items.includes(pinned);
      el.classList.toggle('part-lit',selected);
      if (selected) el.dataset.tone = shown.order % 2 ? 'blue' : 'teal';
      if (el.hasAttribute('aria-pressed') && el.getAttribute('aria-pressed') !== String(fixed))
        el.setAttribute('aria-pressed', String(fixed));
      // 同一詞句可連到不同圖解，只讓目前的連動對象取得焦點。
      if (el.classList.contains('part-word')) {
        const idle = !activeItem(el);
        el.classList.toggle('part-idle',idle);
        el.tabIndex = idle ? -1 : 0;
        if (idle) {el.removeAttribute('role');el.removeAttribute('aria-pressed')}
        else {el.setAttribute('role','button');el.setAttribute('aria-pressed',String(fixed))}
      }
    }
  }
  const visible = el => !el.closest('[hidden]');
  // 分頁編號沿用教材既有的書籤；點火步驟和霧化器採用各自的參數。
  function remember() {
    const url = new URL(location.href);
    const params = url.searchParams;
    const view = main.dataset.lessonView;
    if (view !== undefined) {
      if (view === '0') params.delete('view');
      else params.set('view',view);
    }
    if (page === 'nebulizer') {
      const settings = new URL(main.querySelector('.theory').href).searchParams;
      for (const [key,value] of settings) params.set(key,value);
    }
    if (page === 'plasma') {
      const step = [...main.querySelectorAll('#ignition button')].findIndex(b=>b.getAttribute('aria-pressed')==='true');
      if (step>0 && view==='3') params.set('step',step);
      else params.delete('step');
    }
    if (page === 'intro') {
      const steps = [...main.querySelectorAll('#journey .sequence button')];
      params.set('step',steps.findIndex(b=>b.getAttribute('aria-pressed')==='true')+1);
    }
    if (current?.pin) params.set('part',current.pin.order+1);
    else params.delete('part');
    if (url.href !== location.href) {
      try { history.replaceState(history.state,'',url) } catch {}
    }
  }
  let previousView;
  function sync() {
    const next = diagramViews.find(({figure,note})=>visible(figure) && visible(note));
    // 未設定圖文連動的分頁也要保留返回位置。
    const view = [main.dataset.lessonView,main.querySelector('#ignition [aria-pressed=true],#journey .sequence [aria-pressed=true]')?.getAttribute('aria-controls')].join('/');
    if (current === next && previousView === view) return;
    previousView = view;
    const initial = current === null;
    current = next;
    if (initial) {
      const part = Number(new URLSearchParams(location.search).get('part'));
      if (Number.isInteger(part) && part > 0) {
        const selected = current?.items[part-1];
        if (selected) current.pin = selected;
        else remember();
      }
    } else remember();
    hover = focus = null;
    draw();
  }
  function clear() {
    if (current) current.pin = null;
    remember();
    hover = focus = null;
    draw();
  }
  function toggle(el) {
    const item = activeItem(el);
    if (!item) return;
    if (current.pin === item) return clear();
    hover = focus = null;
    current.pin = item;
    remember();
    draw();
  }
  for (const el of targets.keys()) {
    el.addEventListener('pointerenter',event=>{
      if (event.pointerType !== 'touch') {hover = activeItem(el);draw()}
    });
    el.addEventListener('pointerleave',()=>{hover=null;draw()});
    el.addEventListener('focus',()=>{if(el.matches(':focus-visible')) {focus=activeItem(el);draw()}});
    el.addEventListener('blur',()=>{focus=null;draw()});
    el.addEventListener('click',()=>toggle(el));
    el.addEventListener('keydown',event=>{
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      if (!event.repeat) toggle(el);
    });
  }
  bindPinDismissal(() => current?.pin, clear);
  if (page === 'nebulizer') {
    main.querySelector('.switches').addEventListener('change',remember);
  }
  const observer = new MutationObserver(sync);
  for (const subject of main.querySelectorAll('.viewer,.experiment')) {
    observer.observe(subject,{subtree:true,attributes:true,attributeFilter:['hidden']});
  }
  sync();
})();
