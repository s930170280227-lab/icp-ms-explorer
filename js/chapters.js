'use strict';
(() => {
  const pages = [
    ['nebulizer', '霧化器', [['bernoulli','白努利定理'], ['sample-introduction','樣品導入方式']]],
    ['spray-chamber', '霧化室', [['spray-efficiency','液滴篩選與傳送效率']]],
    ['plasma', '電漿', [['ionization','游離能與二價離子'], ['mz','質荷比'], ['plasma-conditions','電漿分區與操作條件']]],
    ['interface', '介面錐', []],
    ['ion-lens', '離子透鏡', [['space-charge','空間電荷效應']]],
    ['quadrupole', '四極柱', [['mass-scan','質量掃描與解析度'], ['tof','飛行時間式'], ['sector','扇形磁場式'], ['cell','反應／碰撞室'], ['msms','串聯質譜']]],
    ['detector', '偵測器', [['mcp','微通道板偵測器'], ['signal','偵測模式與無感時間'], ['dwell','停留時間'], ['calibration','從訊號到濃度'], ['detection-limit','偵測極限']]]
  ];
  const headings = {"0":"<h3><svg class=\"symbol\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M8 4s-5 7-5 10a5 5 0 0 0 10 0C13 11 8 4 8 4Z\" fill=\"#fff\" /><path d=\"M6 14q0 2 2 2\"/><circle cx=\"17\" cy=\"6\" r=\"1.2\"/><circle cx=\"20\" cy=\"12\" r=\"1.8\"/><circle cx=\"17\" cy=\"18\" r=\".7\"/></svg>樣品導入</h3>","2":"<h3><svg class=\"symbol\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><ellipse rx=\"5\" ry=\"11\" cx=\"12\" cy=\"12\" transform=\"rotate(45 12 12)\"/><ellipse rx=\"5\" ry=\"11\" cx=\"12\" cy=\"12\" transform=\"rotate(-45 12 12)\"/><circle cx=\"12\" cy=\"12\" r=\"1.4\" fill=\"currentColor\"/></svg>離子生成與傳輸</h3>","5":"<h3><svg class=\"symbol\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M2 20h20M5 17v-5M9 17V3m4 14V9m4 8v-3m3 3V7\" stroke-width=\"2\"/></svg>質量篩選與偵測</h3>"};
  const page = location.pathname.split('/').pop().replace(/\.html$/, '');
  const group = pages.findIndex(([id,,children]) => id === page || children.some(([child]) => child === page));
  const number = i => String(i + 1).padStart(2,'0');
  const current = id => id === page ? ' aria-current="page"' : '';
  const cover = document.querySelector('.home .start');
  const base = cover ? 'components/' : '';
  const tools = cover ? 'tools/' : '../tools/';
  const link = ([id, label]) => `<a href="${base}${id}.html"${current(id)}>${label}</a>`;

  if (cover) {
    cover.insertAdjacentHTML('beforeend', `<button id="cover-toc" type="button" class="concept" aria-haspopup="dialog" aria-controls="toc" aria-expanded="false">
      <span class="key-face"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12"/></svg>目錄</span>
    </button>`);
  } else {
    document.body.insertAdjacentHTML('afterbegin', `<aside id="dock" aria-label="教材導覽">
    <button id="toc-open" type="button" aria-haspopup="dialog" aria-controls="toc" aria-expanded="false">
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12"/></svg>目錄
  </button>
    <nav aria-label="章節捷徑">
      ${pages.map(([id,title], i) => `<a href="${base}${id}.html" aria-label="${number(i)} ${title}"${current(id) || (i === group ? ' aria-current="location"' : '')}><i>${number(i)}</i><span>${title}</span></a>`).join('')}
    </nav>
  </aside>`);
  }

  const trigger = document.querySelector('#toc-open, #cover-toc');
  const dock = document.querySelector('#dock nav');
  const drawer = document.createElement('dialog');
  drawer.id = 'toc';
  drawer.setAttribute('aria-labelledby','toc-title');
  drawer.innerHTML = `<div class="mast">
    <h2 id="toc-title">目錄</h2>
    <svg class="spectrum" aria-hidden="true" viewBox="0 0 160 36" preserveAspectRatio="none">
      ${[1,2,1,3,5,2,1,4,2,2,7,18,5,3,1,2,4,1,6,12,3,31,7,3,2,1,4,2,3,2,9,21,4,2,1,1,4,3,1,1].map((v,i)=>`<rect x="${4*i}" y="${34-v}" width="2" height="${v}" rx="1" fill="${v>=15?"#108d85":v>=5?"#57bcb1":"#acdfd9"}"/>`).join("")}</svg>
    ${cover ? '' : '<a class="home-link" href="../index.html"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10H15v-7H9v7H3Z"/></svg>首頁</a>'}
    <button class="close" aria-label="關閉目錄" autofocus><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  </div>
    <nav class="chapters" aria-label="儀器組件">
      ${pages.map(([id,title,children],i) => {
        const active = i === group;
        return `${headings[i] || ''}
          <div class="entry${active?' current':''}">
            <a class="chapter" href="${base}${id}.html"${current(id)}><span class="number">${number(i)}</span>${title}</a>
            ${children.length ? `<button class="toggle" aria-controls="sub-${i}" aria-expanded="${active}" aria-label="${title}延伸閱讀"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>` : ''}
          </div>
          ${children.length ? `<div id="sub-${i}" class="sub"${active?'':' inert'}><div class="sub-list">${children.map(link).join('')}</div></div>` : ''}`;
      }).join('')}
      <div class="extra">${link(['intro','ICP-MS 能做什麼？'])}${link(['isotopes','同位素與天然豐度'])}</div>
    </nav>
    <nav class="toc-tools" aria-label="查詢工具">
    <a href="${tools}periodic-table.html"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 20V4h4v8h12V4h4v16zM2 16h20M6 12v8m4-8v8m4-8v8m4-8v8M14 8h8"/></svg>元素週期表</a>
    <a href="${tools}ionization-energy.html"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M19 12a8 8 0 1 1-8-8M8.5 12a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M14 9l7-7h-5m5 0v5"/></svg>游離能表</a>
    <a href="${tools}interference.html"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5M7 12V9m3 3V6m3 6v-2"/></svg>質譜干擾查詢</a>
  </nav>`;

  // 延用本頁原有的返回分頁、點火步驟、元素與查詢參數。
  function syncLinks(container) {
    const originals = [...document.querySelectorAll('main a[href]')];
    for (const a of container.querySelectorAll('a')) {
      const origin = originals.find(item => item.pathname === a.pathname);
      if (origin) a.href = origin.href;
    }
  }
  if (dock) syncLinks(dock);
  dock?.addEventListener('focusin', () => syncLinks(dock));
  dock?.addEventListener('pointerover', () => syncLinks(dock));

  const chapters = drawer.querySelector('.chapters');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toggles = [...chapters.querySelectorAll('.toggle')];
  const panel = button => drawer.querySelector('#' + button.getAttribute('aria-controls'));
  let lastScroll = 0;
  let returnTo = trigger;
  function openDrawer(event) {
    event.preventDefault();
    if (drawer.open) return;
    if (!drawer.isConnected) document.body.append(drawer);
    syncLinks(drawer);
    returnTo = event.currentTarget;
    returnTo.focus({preventScroll:true});
    drawer.showModal();
    trigger.setAttribute('aria-expanded', 'true');
    if (returnTo === trigger && drawer.dataset.visited) {
      chapters.scrollTop = lastScroll;
    } else if (!cover) {
      const current = chapters.querySelector('[aria-current]');
      const top = current.getBoundingClientRect().top - chapters.getBoundingClientRect().top + chapters.scrollTop;
      chapters.scrollTop = top + current.offsetHeight > chapters.clientHeight
        ? top - chapters.clientHeight * .35 : 0;
    }
    drawer.dataset.visited = 'true';
  }
  const here = dock?.querySelector('[aria-current="page"]');
  if (here) here.onclick = openDrawer;
  trigger.onclick = openDrawer;
  chapters.addEventListener('scroll', () => {
    if (drawer.open) lastScroll = chapters.scrollTop;
  });
  drawer.onclose = () => {
    if (drawer.open) return;
    trigger.setAttribute('aria-expanded', 'false');
    returnTo.focus({preventScroll:true});
  };
  drawer.querySelector('.close').onclick = () => drawer.close();
  drawer.addEventListener('click', event => {
    if (event.target === drawer) {
      const box = drawer.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) drawer.close();
    }
    const link = event.target.closest('a');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (link.hasAttribute('aria-current')) event.preventDefault();
    drawer.close();
  });

  // 只移動目錄內的捲動位置，避免帶動 Google Sites 裡的教材。
  function reveal(button) {
    const sub = panel(button);
    if (sub.inert || !drawer.open) return;
    const area = chapters.getBoundingClientRect();
    const top = button.getBoundingClientRect().top;
    const gap = sub.getBoundingClientRect().bottom - area.bottom + 6;
    const offset = Math.min(Math.max(0, gap), top - area.top - 4);
    if (Math.abs(offset) > 1) chapters.scrollBy({top:offset,behavior:reduced.matches?'instant':'smooth'});
  }
  for (const button of toggles) {
    const sub = panel(button);
    button.onclick = () => {
      const expand = sub.inert;
      for (const item of toggles) {
        const open = item === button && expand;
        item.setAttribute('aria-expanded', String(open));
        panel(item).inert = !open;
      }
      if (expand) {
        const motion = sub.getAnimations().filter(a => a.transitionProperty === 'grid-template-rows');
        Promise.all(motion.map(a => a.finished)).then(() => reveal(button), () => {});
      }
    };
  }

  function moveFocus(event, items, previous, next) {
    const index = items.indexOf(event.target);
    if (index < 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const to = {Home:0,End:items.length - 1,[previous]:index-1,[next]:index+1}[event.key];
    if (to === undefined) return;
    event.preventDefault();
    items[(to + items.length) % items.length].focus();
  }
  dock?.addEventListener('keydown', event => {
    const vertical = getComputedStyle(dock).flexDirection === 'column';
    moveFocus(event, [...dock.children], vertical?'ArrowUp':'ArrowLeft', vertical?'ArrowDown':'ArrowRight');
  });
  chapters.addEventListener('keydown', event => {
    const items = [...chapters.querySelectorAll('.chapter,.sub:not([inert]) a,.extra a')];
    moveFocus(event, items, 'ArrowUp', 'ArrowDown');
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const parent = event.target.closest('.sub');
    const entry = parent?.previousElementSibling || event.target.closest('.entry');
    const toggle = entry?.querySelector('.toggle');
    if (!toggle) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      entry.querySelector('.chapter').focus();
      if (!panel(toggle).inert) toggle.click();
    } else if (event.key === 'ArrowRight' && !parent) {
      event.preventDefault();
      if (panel(toggle).inert) toggle.click();
      else panel(toggle).querySelector('a').focus();
    }
  });

  // 只在標題列辨識向右滑，清單保持原生捲動。
  const mast = drawer.querySelector('.mast');
  let drag;
  mast.onpointerdown = event => {
    if (event.pointerType !== 'touch' || !event.isPrimary || event.target.closest('button')) return;
    mast.setPointerCapture(event.pointerId);
    drag = {id:event.pointerId,start:event.clientX,dx:0};
  };
  mast.onpointermove = event => {
    if (drag?.id !== event.pointerId) return;
    drag.dx = Math.max(0, event.clientX - drag.start);
    if (!reduced.matches) drawer.style.transform = 'translateX(' + drag.dx + 'px)';
  };
  mast.onpointerup = mast.onlostpointercapture = event => {
    if (drag?.id !== event.pointerId) return;
    const dismiss = event.type === 'pointerup' && drag.dx > drawer.clientWidth * .25;
    const start = drawer.style.transform;
    drawer.style.transform = '';
    drag = null;
    if (dismiss) drawer.close();
    if (start && !reduced.matches) {
      drawer.animate([{transform:start},{transform:dismiss?'translateX(110%)':'none'}],
        {duration:dismiss?210:150,easing:'ease-out'});
    }
  };
})();
