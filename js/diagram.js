'use strict';
(() => {
  // 每列指定圖與說明。鍵為圖上標示（| 可合併同一組標示），值為對應原文。
  // 第二、三個選填值為圖形選擇器與實物照片標記 [x, y, 半徑]。
  const pairs = {
    nebulizer: [
      ['#photo', '.intro', {
        '樣品入口':['樣品溶液',null,[66,113,18]], '氬氣入口':['氬氣',null,[295,215,18]]
      }],
      ['#cut', '.intro', {
        '樣品':['樣品溶液','g.water path'], '氬氣 Ar':['氬氣','g.gas .jet,.gas-fill path'],
        '中央毛細管':'毛細管', '氣溶膠':['氣溶膠','.spray']
      }],
      ['#tip', '.intro', {'樣品':'樣品溶液','氬氣|氬氣通道':'氬氣'}]
    ],
    'spray-chamber': [
      [0, {'霧化器接頭':['霧化器接在霧化室側面',null,[200,130,18]],'通往炬管':['小液滴從上方進入炬管',null,[368,25,15]],'廢液出口':['廢液從底部排出',null,[358,217,14]]}],
      [1, {'通往炬管':['小液滴能隨氣流轉彎，經中央出口進入炬管','path.jet'],'氣溶膠':'噴嘴附近的液滴'}],
      [2, {'排出廢液':'廢液出口','氣溶膠':'大液滴'}],
      [3, {'內管':'內管出口','折返 180°|通往炬管':['隨氣流折返','path.jet'],'廢液':['經排液管排出','path.ray']}]
    ],
    plasma: [
      [0, {'石英炬管':['石英炬管',null,[211,81,22]],'感應線圈':['銅製感應線圈',null,[338,181,17]],
        '氣溶膠':['樣品氣溶膠','path.ray'], '電漿':['氬電漿',null,[490,117,25],'.intro']}],
      [1, {'內管|氣溶膠':'含有樣品的氣溶膠','輔助氬氣':'輔助氬氣','冷卻氬氣|外管':'中管與外管之間的氬氣'}],
      [2, {'高能量區':['環狀高能量區','ellipse.teal'],'中央通道':['中央通道','path.ray']}],
      [3, {'液滴|去溶劑化':'液滴中的溶劑先蒸發','乾燥微粒|汽化':'乾燥微粒再汽化','氣態分子|原子化|原子':'氣態分子解離成原子','游離|離子|M⁺':'成為一價正離子'}],
      ['#spark0','#step0',{'外管':'外管','氬氣流向':'沿切線方向進入'}],
      ['#spark1','#step1',{'感應線圈':'感應線圈','交變磁場':'交變磁場','感應電場':'環繞管軸的電場'}],
      ['#spark2','#step2',{'高壓火花':'高壓火花','自由電子':'自由電子'}],
      ['#spark3','#step3',{'電子加速':'自由電子加速','碰撞游離':'撞出另一個電子'}],
      ['#spark4','#step4',{'氬電漿':'維持放電','感應線圈':'感應耦合供能'}]
    ],
    'ion-lens': [
      [0, {'圓筒形電極':['圓筒形電極',null,[343,70,19]],'離子束':['離子束','path.jet']}],
      [1, {'圓筒形電極':['圓筒形電極','rect.metal[width="126"]'],'遮光片':['遮光片','rect.metal[width="14"]'],
        '正離子':['正離子','.jet,circle.teal'],'光子':['光子','path.lost'],'出口':['出口','path.metal']}],
      [3, {'四極柱質量分析器':'四極柱入口','偏轉後的正離子':'正離子轉向','光子與中性粒子':['光子與中性粒子','path.lost']}],
      [4, {'引出透鏡':'引出透鏡','較低電位':'電位較低','四極柱質量分析器':'四極柱','光子與中性粒子':['光子與中性粒子','path.lost']}]
    ],
    quadrupole: [
      [0, {'圓柱形電極':['四根電極',null,[449,97,20]],'離子束':['篩選離子',null,[213,165,13],'.intro']}],
      [1, {'A|A 電極|U + V cos(ωt)':['A 組電位為 U + V cos(ωt)','circle[cy="65"][cx="264"],circle[cy="177"][cx="376"]'],
        'B|B 電極|−(U + V cos(ωt))':['B 組電位就是 −[U + V cos(ωt)]','circle[cy="65"][cx="376"],circle[cy="177"][cx="264"]']}],
      [2, {'m/z 75|通過':['⁷⁵As⁺ 能通過','path.jet'],'較低 m/z|較高 m/z':['範圍外的離子會偏離軸線','path.lost']}]
    ],
    detector: [
      [0, {'入口負高壓':['入口的負高壓',null,[190,183,17]],'正離子':'正離子','二次電子':['二次電子',null,[391,86,18]],'收集極':['收集極',null,[462,211,14]]}],
      [1, {'離子撞擊':['正離子撞擊電極','circle.teal'],'二次電子':['電子逐級倍增','circle.blue'],'收集極':'收集極'}],
      [4, {'正離子':['正離子','path.jet'],'倍增電極':['電極彼此分開','g[stroke="#536b7d"] path'],'二次電子':'釋出更多電子'}],
      [3, {'連續式電子倍增器':'連續式電子倍增器','分立式電子倍增器':'分立式','法拉第杯':'法拉第杯'}]
    ],
    intro: [
      ['#journey svg > g:nth-of-type(1)','#principle > div:nth-child(1)',{'霧化器':'霧化器','霧化室':'霧化室','含鈰溶液':'含鈰的溶液'}],
      ['#journey svg > g:nth-of-type(2)','#principle > div:nth-child(2)',{'小液滴':'小液滴','氬電漿':'氬電漿','鈰離子|¹⁴⁰Ce⁺':'¹⁴⁰Ce⁺'}],
      ['#journey svg > g:nth-of-type(3)','#principle > div:nth-child(3)',{'介面錐':'介面錐','離子透鏡':'離子透鏡','四極柱':'四極柱'}]
    ],
    bernoulli: [['.tube','.experiment',{'中央':['管道越窄','#speed-arrow'],'.metrics div:first-child':'流得越快','.metrics div:last-child':'靜壓也越低'}]],
    calibration: [
      [0,{'標準溶液濃度（ppb）':'濃度為橫軸','訊號（cps）':'離子訊號為縱軸','約 55,000 cps':'55,000'}],
      ['#internal','#note1',{'訊號比':'訊號比','待測元素濃度（µg/L）':'求出濃度'}],
      ['#additions','#addition-note',{'添加濃度（ppb）':'添加濃度','截距|−2':'橫軸截距'}],
      ['#copper','#isotope-note',{'果樹葉樣品|30.91%':'30.91%','混合後|71.4%':'71.4%'}]
    ],
    cell: [
      [0,{'正離子':'正離子','離子導引器':'離子導引器'}],
      [1,{'未通入氣體':'未通入氣體','⁷⁵As⁺':'⁷⁵As⁺','⁴⁰Ar³⁵Cl⁺':'⁴⁰Ar³⁵Cl⁺'}],
      [2,{'氦氣 He':'氦','⁷⁵As⁺':'⁷⁵As⁺','⁴⁰Ar³⁵Cl⁺':'⁴⁰Ar³⁵Cl⁺','電位升高':'電位高於碰撞室'}],
      [3,{'⁷⁵As⁺':'⁷⁵As⁺','氧氣 O₂':'氧氣','⁷⁵As¹⁶O⁺|m/z 91':'⁷⁵As¹⁶O⁺','⁴⁰Ar³⁵Cl⁺|m/z 75':'氬氯離子'}]
    ],
    'detection-limit': [
      ['#blank-plot','#blank-note',{'空白訊號的分布':'分布曲線','與空白平均值的差（cps）':'扣除空白平均值'}],
      ['#curve-plot','#curve-note',{'淨訊號（cps）':'淨訊號','#cut-label':'門檻'}],
      ['#line-plot','#line-note',{'#slope-label':'檢量線斜率','LOD':'偵測極限'}]
    ],
    dwell: [['#time-plot','.discussion',{'一次掃描':'掃描次數','m/z A|m/z B|m/z C':'每個質荷比'}]],
    ionization: [
      [0,{'第一游離能 7.90 eV':'第一游離能','中性原子|⁵⁶Fe':'鐵原子','電子|e⁻':'第一個電子'}],
      [1,{'第二游離能 16.20 eV':'第二游離能','一價正離子|⁵⁶Fe⁺':'Fe⁺','二價正離子|⁵⁶Fe²⁺':'Fe²⁺'}],
      [2,{'⁷⁵As⁺|75 ÷ 1 = 75':'⁷⁵As⁺','¹⁵⁰Nd²⁺|150 ÷ 2 = 75':'¹⁵⁰Nd²⁺','量到的總訊號':'總訊號'}]
    ],
    isotopes: [['.viewer','.discussion',{'³⁵Cl':['³⁵Cl','.cl35'],'³⁷Cl':['³⁷Cl','.cl37'],'質子數':'17 個質子','中子數':'兩個中子'}]],
    'mass-scan': [
      [0,{'掃描':'連續掃描','跳峰':'跳峰','單離子監測':'單離子監測'}],
      [1,{'Tl⁺|203|205':'鉈的兩個峰','Pb⁺|204|206|207|208':'鉛的峰','m/z':'質荷比','離子訊號':'離子訊號'}],
      [2,{'谷底|10%':'谷底高度','Δm':'兩峰間距'}],
      [3,{'⁵⁶Fe⁺、⁴⁰Ar¹⁶O⁺|56':'重疊成一個峰'}],
      [4,{'⁵⁶Fe⁺|55.93439':'⁵⁶Fe⁺','⁴⁰Ar¹⁶O⁺|55.95675':'⁴⁰Ar¹⁶O⁺'}],
      [5,{'²³⁸U⁺ 主峰|238':'²³⁸U⁺','237':'237'}],
      [6,{'¹⁴⁹Sm²⁺|74.5':'¹⁴⁹Sm²⁺','⁷⁵As⁺|75':'⁷⁵As⁺','¹⁵¹Eu²⁺|75.5':'¹⁵¹Eu²⁺'}],
      [7,{'¹⁵⁰Nd²⁺':'¹⁵⁰Nd²⁺','¹⁵⁰Sm²⁺':'¹⁵⁰Sm²⁺','⁷⁵As⁺':'⁷⁵As⁺'}]
    ],
    mcp: [['.viewer','.discussion',{'微通道板':'微通道板','二次電子倍增':'二次電子','陽極':'陽極'}]],
    msms: [
      [0,{'iCAP TQe':'採用三重四極柱','Agilent 8900|八極桿':'反應室採用八極桿','Q1':'Q1'}],
      [1,{'NH₃／He':'氨氣和氦氣','⁵¹V⁺':'⁵¹V⁺','³⁵Cl¹⁶O':'生成 ClO'}],
      [2,{'O₂':'氧氣','⁵¹V¹⁶O⁺|m/z 67':'⁵¹V¹⁶O⁺','³⁵Cl¹⁶O⁺':'³⁵Cl¹⁶O⁺'}]
    ],
    mz: [
      ['#iron1','#note0',{'一價正離子|⁵⁶Fe⁺|m/z 56':'⁵⁶Fe⁺','二價正離子|⁵⁶Fe²⁺|m/z 28':'⁵⁶Fe²⁺'}],
      ['#polyatomic','#note1',{'⁴⁰Ar¹⁶O⁺':'⁴⁰Ar¹⁶O⁺','質量數加總':'質量數相加'}]
    ],
    'plasma-conditions': [
      [0,{'採樣深度':'採樣深度','射頻功率':'射頻功率範圍'}],
      [1,{'PHZ|預熱區':'預熱區','IRZ|初始輻射區':'初始輻射區','NAZ|正常分析區':'正常分析區'}],
      [2,{'Mn⁺':'錳離子','Ar⁺':'氬離子'}],
      [3,{'BaO⁺':'BaO⁺','Ba⁺':'Ba⁺'}]
    ],
    'sample-introduction': [
      [0,{'霧化氬氣':'氬氣','樣品溶液':'樣品溶液'}],
      [1,{'同心式|Concentric':'同心式','交叉流式|Cross-flow':'交叉流式霧化器'}],
      [2,{'²⁰⁵Tl⁺':'²⁰⁵Tl⁺'}],
      [3,{'定量注入樣品':'注入固定體積的樣品','載流液輸送':'載流液','霧化與偵測':'霧化器'}]
    ],
    sector: [
      [0,{'出口狹縫':'出口狹縫','偵測器':'偵測器','磁場':'磁場強度'}],
      [1,{'磁場':'磁場','靜電分析器':'靜電分析器'}]
    ],
    signal: [
      [0,{'訊號':'尖峰','量測時間':'量測時間'}],
      [1,{'離子到達':'離子何時到達','記錄脈衝':'儀器記錄的脈衝','無感時間':'無感時間'}],
      [2,{'.equation':'校正後的計數率'}],
      [4,{'類比模式':'類比模式'}]
    ],
    'space-charge': [[5,{'較輕的離子':'較輕的離子','正離子束':'正電荷'}]],
    'spray-efficiency': [
      [0,{'約 2%':'2%','待測物的量':'待測元素'}],
      [1,{'霧化器出口':'霧化器產生的液滴','霧化室出口':'霧化室篩選'}],
      [2,{'旋流式Cyclonic':'旋流式霧化室'}],
      [3,{'冷卻霧化室':'冷卻霧化室','進入電漿的水蒸氣減少':'進入電漿的水蒸氣','氧化物離子的生成減少':'氧化物離子干擾'}]
    ],
    tof: [
      ['#flight','#separation',{'飛行管':'飛行管','偵測器':'偵測器','m/z 小':'質荷比越小'}],
      ['#orthogonal','#acceleration',{'軸向加速':'軸向加速','正交加速|90°':'正交加速'}],
      ['#reflectron','#mirror',{'離子反射鏡':'反射鏡','離子折返':'折返'}]
    ]
  };

  const page = location.pathname.split('/').pop().replace(/\.html$/,'');
  const main = document.querySelector('main');
  const diagramViews = [];
  const compact = s => s.replace(/\s+/g,'');
  const unpin = document.createElement('button');
  unpin.className = 'release-part';
  unpin.textContent = '取消固定';
  unpin.hidden = true;
  main.querySelector('header .back').after(unpin);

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
      details.forEach(el => register(el,item,el.matches('.abundance > span')));
    }
  }

  let current = null, hover, focus;
  const activeItem = el => targets.get(el)?.find(item => item.area===current);
  function draw() {
    const pinned = current?.pin;
    const shown = hover || focus || pinned;
    unpin.hidden = !pinned;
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
  function sync() {
    const next = diagramViews.find(({figure,note})=>visible(figure) && visible(note));
    if (current === next) return;
    const initial = current === null;
    current = next;
    if (initial) {
      const part = Number(new URLSearchParams(location.search).get('part'));
      if (current && Number.isInteger(part) && part > 0) current.pin = current.items[part-1] || null;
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
  unpin.onclick = () => {
    if (unpin.matches(':focus-visible')) current?.pin?.word.focus({preventScroll:true});
    clear();
  };
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && current?.pin && !document.querySelector('dialog[open]')) clear();
  });
  if (page === 'nebulizer') {
    main.querySelector('.switches').addEventListener('change',remember);
  }
  const observer = new MutationObserver(sync);
  for (const subject of main.querySelectorAll('.viewer,.experiment')) {
    observer.observe(subject,{subtree:true,attributes:true,attributeFilter:['hidden']});
  }
  sync();
})();
