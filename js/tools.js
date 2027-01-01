'use strict';
const $ = id => document.getElementById(id);
const periodic = !!$('periodic');
const lookup = !!$('interference');
const params = new URLSearchParams(location.search);
const iso = (s,m) => '<sup>'+m+'</sup>'+s;
const abundance = e => Object.keys(e.a);
const groupURL = (symbol,mass) => 'interference.html?q='+symbol+(mass?'&focus='+mass:'');
const named = e => (common[e.s]?common[e.s]+'　':'')+'原子序 '+e.z;
const button = (html,action) => {
  const b = document.createElement('button');
  b.innerHTML = html;
  b.onclick = action;
  return b;
};
for (const e of elements) {
  const option = document.createElement('option');
  option.value = e.s;
  option.label = named(e);
  $('options').append(option);
}
// Keep the same element buttons, query state and keyboard focus in every layout.
const narrowGrid = matchMedia('(max-width:680px)');
const positions = new Map();
let region;
function showRegion(next) {
  region = next;
  const mode = narrowGrid.matches ? region : 'all';
  const grid = $('periodic');
  grid.dataset.region = mode;
  for (const option of $('regions').children) {
    option.setAttribute('aria-pressed', String(option.dataset.region===mode));
  }
  positions.clear();
  let first, selected;
  for (const key of grid.children) {
    const section = key.dataset.section;
    key.hidden = key.tagName==='BUTTON' ? mode!=='all' && section!==mode : section!==mode;
    if (key.tagName!=='BUTTON') continue;
    key.tabIndex=-1;
    if (key.hidden) continue;
    let row=Number(key.dataset.row), col=Number(key.dataset.col);
    if (mode==='main' && col>=13) col-=10;
    if (mode==='middle') {row-=3;col-=2}
    if (mode==='series') {
      row=(row-8)*3+2+Math.floor((col-4)/8);
      col=(col-4)%8+1;
    }
    key.style.gridArea=row+' / '+col;
    positions.set(row*20+col,key);
    first ||= key;
    if (key.getAttribute('aria-pressed')==='true') selected=key;
  }
  (selected || first).tabIndex=0;
}
function grid() {
  for (const e of elements) {
    const z = e.z, r = [2,10,18,36,54,86,118].findIndex(end=>z<=end)+1;
    let col = z-[0,0,2,10,18,36,54,86][r], row = r;
    if (r===1 && z===2) col=18;
    if ((r===2||r===3)&&col>2) col+=10;
    if (r>5 && col>=3 && col<=17) { row=r+2; col+=1; }
    else if (r>5 && col>17) col-=14;
    const weight = atomicWeights[e.s] ?? '—';
    const b = button('<small>'+z+'</small>'+e.s+'<small class="weight">'+weight+'</small>',()=>select(e));
    b.id = 'el-'+e.s;
    b.tabIndex=-1;
    b.setAttribute('aria-pressed','false');
    b.dataset.row = row;
    b.dataset.col = col;
    b.dataset.section = row>7 ? 'series' : col>=3 && col<=12 ? 'middle' : 'main';
    b.addEventListener('keydown',event=>{
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-20,ArrowDown:20}[event.key];
      if(!step || event.altKey || event.ctrlKey || event.metaKey)return;
      event.preventDefault();
      const index=Number(b.style.gridRowStart)*20+Number(b.style.gridColumnStart);
      for(let i=index+step;i>=21 && i<=198 && i%20>0 && i%20<19;i+=step){
        const next=positions.get(i);
        if(next){next.click();next.focus();break}
      }
    });
    b.title = named(e)+'　'+weightLabel(e);
    b.setAttribute('aria-label',e.s+' '+b.title);
    if (!abundance(e).length) b.className='missing';
    $('periodic').append(b);
  }
  for(const [row,col,width,label] of [[6,3,1,'57–71'],[7,3,1,'89–103'],[8,1,3,'鑭系元素'],[9,1,3,'錒系元素']]) {
    const note=document.createElement('span');
    note.dataset.section='all';
    note.textContent=label;
    note.style.gridArea=row+' / '+col+' / span 1 / span '+width;
    $('periodic').append(note);
  }
  for (const [row,text] of [[1,'鑭系元素　57–71'],[4,'錒系元素　89–103']]) {
    const heading=document.createElement('span');
    heading.dataset.section='series';
    heading.className='series-label';
    heading.style.gridArea=row+' / 1 / auto / -1';
    heading.textContent=text;
    $('periodic').append(heading);
  }
  $('regions').addEventListener('click',event=>{
    const option=event.target.closest('button');
    if(option)showRegion(option.dataset.region);
  });
  narrowGrid.addEventListener('change',()=>{
    const current=$('periodic').querySelector('[aria-pressed=true]');
    showRegion(current?.dataset.section || region);
  });
}
function weightLabel(e) {
  return atomicWeights[e.s] ? '標準原子量 '+atomicWeights[e.s] : '無標準原子量';
}
function select(e,mass='',restore=false,term='') {
  const masses=abundance(e);
  const peak=Math.max(...Object.values(e.a));
  $('error').hidden=true;
  document.querySelector('.panel').hidden=false;
  $('find').value=term;
  $('symbol').textContent=e.s;
  // The enlarged key uses the same strings as the selected grid cell.
  $('sample-cell').replaceChildren(...Array.from($('el-'+e.s).childNodes,node=>node.cloneNode(true)));
  $('name').textContent=named(e);
  $('weight').textContent=weightLabel(e);
  const old=$('periodic').querySelector('[aria-pressed=true]');
  if(!restore && old!==$('el-'+e.s))siteMotion.reveal(document.querySelector('.tool aside'));
  if(old){old.setAttribute('aria-pressed','false');old.tabIndex=-1}
  const key=$('el-'+e.s);
  key.setAttribute('aria-pressed','true');
  if (!region || (region!=='all' && region!==key.dataset.section)) showRegion(key.dataset.section);
  else {
    const previous=$('periodic').querySelector('[tabindex="0"]');
    if (previous) previous.tabIndex=-1;
    key.tabIndex=0;
  }
  $('isotopes').replaceChildren();
  for(const a of masses){
    const row=document.createElement('a');
    row.href=groupURL(e.s,a);
    row.setAttribute('aria-label',a+e.s+'，天然豐度 '+e.a[a]+'%，查詢 '+e.s+' 的質譜干擾');
    if(e.a[a]===peak)row.classList.add('peak');
    if(mass===a)row.classList.add('highlight');
    row.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      $('isotopes').querySelector('.highlight')?.classList.remove('highlight');
      row.classList.add('highlight');
      updateLinks(a,false);
    });
    row.innerHTML='<span>'+iso(e.s,a)+'</span><span class="bar"><i style="width:'+e.a[a]+'%"></i></span>'+
      '<span>'+e.a[a]+'%</span>';
    $('isotopes').append(row);
  }
  $('selected').textContent=masses.length?'同位素與天然豐度':'天然豐度　—';
  $('to-query').hidden=!masses.length;
  $('to-query').setAttribute('aria-label','查詢 '+e.s+' 的干擾');
  $('to-energy').hidden=!energies.some(([symbol])=>symbol===e.s);
  $('to-energy').setAttribute('aria-label','查詢 '+e.s+' 的游離能');
  $('to-query').href=groupURL(e.s);
  function updateLinks(a,resume){
    const selection=(a||'')+e.s;
    toolNav.set(selection,{restore:resume});
    // The element link always selects a row, even after browsing an energy range.
    const energy=new URLSearchParams($('see-energy').search);
    energy.delete('range');
    energy.set('q',selection);
    $('to-energy').search=energy;
    document.querySelector('.more-topic').search=$('periodic-link').search;
  }
  updateLinks(mass,restore);
}
const atomicNumbers = new Map(elements.map(e=>[e.s,e.z]));
const formulaAtoms = formula=>formula.match(/\d+[A-Z][a-z]?/g);
function comparePolyatomic(a,b){
  const left=formulaAtoms(a), right=formulaAtoms(b);
  if(left.length!==right.length) return left.length-right.length;
  for(let i=0;i<left.length;i++){
    const x=left[i], y=right[i];
    if(x===y) continue;
    return atomicNumbers.get(x.replace(/^\d+/,''))-atomicNumbers.get(y.replace(/^\d+/,'')) ||
      parseInt(x,10)-parseInt(y,10);
  }
  return 0;
}
function doubleKey(label){
  const [,mass,symbol]=label.normalize('NFKC').match(/^(\d*)([A-Z][a-z]?)/);
  return [mass?Number(mass):Infinity,atomicNumbers.get(symbol)];
}
function compareDouble(a,b){
  const [ma,za]=doubleKey(a), [mb,zb]=doubleKey(b);
  return ma-mb || za-zb;
}
function ion(formula){
  const atoms=formulaAtoms(formula);
  let result='';
  for(let i=0;i<atoms.length;i++){
    const [mass,s]=atoms[i].match(/\d+|[A-Z][a-z]?/g);
    result+=iso(s,mass);
    let count=1;
    while(atoms[i+1]===atoms[i]){count++;i++}
    if(count>1) result+='<sub>'+count+'</sub>';
  }
  return result+'⁺';
}
const ionKey = '<span class="ion-key"><span>同重素干擾</span><span>多原子離子干擾</span><span>二價離子干擾</span></span>';
function doubleLabels(list) {
  return list.slice().sort(compareDouble).map(label=>'<span class="formula double-ion">'+label+'</span>').join('');
}
function candidateList(formulas, target) {
  const poly = formulas.map(f=>'<span class="formula">'+ion(f)+'</span>').join('');
  return poly + (doubleIons[target] ? doubleLabels(doubleIons[target]) : '');
}
// Lower envelope of the desktop cover height, checked against index.html in layout tests.
function coverHeight() {
  const w=document.documentElement.clientWidth;
  const sizes=[[941,474],[1024,489],[1080,502],[1120,515],[1440,635],[1500,656],[1536,666],[1600,679],[1700,683]];
  if(w<941)return 900;
  for(let i=1;i<sizes.length;i++){
    const [x,y]=sizes[i-1], [next,height]=sizes[i];
    if(w<=next)return y+(height-y)*(w-x)/(next-x);
  }
  return 683;
}
let reflowResults;
// Lomax-Vogt et al. (2021), doi:10.1016/j.sab.2021.106098, Ion DB.
// Numbers refer to Ion DB rows with measured ions, including half-mass overlaps.
// The two additional Ga and Zr assignments come from the cited tables, not Ion DB.
// Thermo Fisher EB-004018 also documents the Mg peak tail on B, Sc on Na
// and possible Re/Os overlaps on Nb. Re is split by CIAAW natural isotope composition.
const doubleIons = {
  '11B':['²⁴Mg²⁺'],
  '23Na':['⁴⁶Ca²⁺','⁴⁶Ti²⁺','⁴⁷Ti²⁺','⁴⁵Sc²⁺'], // 5, 9, 10
  '24Mg':['⁴⁸Ca²⁺','⁴⁸Ti²⁺','⁴⁹Ti²⁺'], // 12, 19, 20
  '25Mg':['⁵⁰Ti²⁺','⁵⁰V²⁺','⁵⁰Cr²⁺','⁴⁹Ti²⁺','⁵¹V²⁺'], // 30, 31, 33, 29, 32
  '26Mg':['⁵²Cr²⁺','⁵¹V²⁺','⁵³Cr²⁺'], // 45, 36, 47
  '27Al':['⁵⁴Cr²⁺','⁵³Cr²⁺','⁵⁵Mn²⁺'], // 59, 58, 61
  '28Si':['⁵⁵Mn²⁺'], // 68
  '42Ca':['⁸⁴Sr²⁺'], // 153
  '43Ca':['⁸⁶Sr²⁺','⁸⁷Sr²⁺'], // 164, 165
  '44Ca':['⁸⁸Sr²⁺','⁸⁷Sr²⁺','⁸⁹Y²⁺'], // 183, 182, 184
  '46Ca':['⁹²Mo²⁺','⁹²Zr²⁺','⁹¹Zr²⁺','⁹³Nb²⁺'], // 245, 252, 231, 246
  '48Ca':['⁹⁶Mo²⁺','⁹⁶Zr²⁺','⁹⁵Mo²⁺','⁹⁷Mo²⁺'], // 306, 314, 283, 307
  '45Sc':['⁹⁰Zr²⁺','⁸⁹Y²⁺','⁹¹Zr²⁺'], // 206, 191, 207
  '46Ti':['⁹²Mo²⁺','⁹²Zr²⁺','⁹¹Zr²⁺','⁹³Nb²⁺'], // 223, 232, 230, 224
  '47Ti':['⁹⁴Mo²⁺','⁹⁴Zr²⁺','⁹⁵Mo²⁺'], // 268, 275, 269
  '48Ti':['⁹⁶Mo²⁺','⁹⁶Zr²⁺','⁹⁵Mo²⁺','⁹⁷Mo²⁺'], // 291, 299, 284, 292
  '49Ti':['⁹⁸Mo²⁺','⁹⁷Mo²⁺'], // 329, 326
  '50Ti':['¹⁰⁰Mo²⁺'], // 363
  '50V':['¹⁰⁰Mo²⁺'], // 349
  '50Cr':['¹⁰⁰Mo²⁺'], // 377
  '56Fe':['¹¹²Sn²⁺'], // 573
  '57Fe':['¹¹⁴Sn²⁺','¹¹⁵Sn²⁺'], // 588, 590
  '58Fe':['¹¹⁶Sn²⁺','¹¹⁵Sn²⁺','¹¹⁷Sn²⁺'], // 623, 622, 628
  '59Co':['¹¹⁸Sn²⁺','¹¹⁷Sn²⁺','¹¹⁹Sn²⁺'], // 680, 669, 681
  '58Ni':['¹¹⁶Sn²⁺','¹¹⁵Sn²⁺','¹¹⁷Sn²⁺'], // 643, 642, 648
  '60Ni':['¹²⁰Sn²⁺','¹¹⁹Sn²⁺'], // 702, 701
  '61Ni':['¹²²Sn²⁺'], // 727
  '62Ni':['¹²⁴Sn²⁺'], // 751
  '65Cu':['¹³⁰Ba²⁺'], // 882
  '66Zn':['¹³²Ba²⁺'], // 916
  '67Zn':['¹³⁴Ba²⁺','¹³⁵Ba²⁺'], // 956, 957
  '68Zn':['¹³⁶Ba²⁺','¹³⁶Ce²⁺','¹³⁷Ba²⁺'], // 992, 995, 993
  '70Zn':['¹⁴⁰Ce²⁺','¹³⁹La²⁺','¹⁴¹Pr²⁺'], // 1070, 1067, 1077
  '69Ga':['¹³⁸Ba²⁺','¹³⁸La²⁺','¹³⁸Ce²⁺','¹³⁷Ba²⁺','¹³⁹La²⁺'], // 1036, Marvelli table 4, 1037, 1035, 1043
  '71Ga':['¹⁴²Ce²⁺','¹⁴²Nd²⁺','¹⁴¹Pr²⁺'], // 1111, 1122, 1108
  '70Ge':['¹⁴⁰Ce²⁺','¹³⁹La²⁺','¹⁴¹Pr²⁺'], // 1081, 1068, 1088
  '72Ge':['¹⁴⁴Nd²⁺','¹⁴⁴Sm²⁺','¹⁴⁵Nd²⁺'], // 1142, 1146, 1148
  '73Ge':['¹⁴⁶Nd²⁺','¹⁴⁵Nd²⁺','¹⁴⁷Sm²⁺'], // 1164, 1163, 1165
  '74Ge':['¹⁴⁸Nd²⁺','¹⁴⁸Sm²⁺','¹⁴⁷Sm²⁺'], // 1187, 1191, 1190
  '76Ge':['¹⁵²Gd²⁺','¹⁵²Sm²⁺','¹⁵¹Eu²⁺','¹⁵³Eu²⁺'], // 1247, 1250, 1242, 1246
  '75As':['¹⁵⁰Nd²⁺','¹⁵⁰Sm²⁺','¹⁴⁹Sm²⁺','¹⁵¹Eu²⁺'], // 1214, 1218, 1217, 1210
  '74Se':['¹⁴⁸Nd²⁺','¹⁴⁸Sm²⁺','¹⁴⁷Sm²⁺'], // 1196, 1198, 1189
  '76Se':['¹⁵²Gd²⁺','¹⁵²Sm²⁺','¹⁵¹Eu²⁺','¹⁵³Eu²⁺'], // 1238, 1241, 1233, 1237
  '77Se':['¹⁵⁴Gd²⁺','¹⁵⁴Sm²⁺','¹⁵⁵Gd²⁺'], // 1272, 1281, 1273
  '78Se':['¹⁵⁶Dy²⁺','¹⁵⁶Gd²⁺','¹⁵⁵Gd²⁺','¹⁵⁷Gd²⁺'], // 1295, 1296, 1290, 1297
  '80Se':['¹⁶⁰Dy²⁺','¹⁶⁰Gd²⁺','¹⁶¹Dy²⁺'], // 1330, 1332, 1331
  '82Se':['¹⁶⁴Dy²⁺','¹⁶⁴Er²⁺','¹⁶⁵Ho²⁺'], // 1370, 1371, 1372
  '79Br':['¹⁵⁸Dy²⁺','¹⁵⁸Gd²⁺'], // 1314, 1315
  '81Br':['¹⁶²Dy²⁺','¹⁶²Er²⁺','¹⁶³Dy²⁺'], // 1349, 1351, 1350
  '83Kr':['¹⁶⁶Er²⁺','¹⁶⁵Ho²⁺','¹⁶⁷Er²⁺'], // 1382, 1383, 1388
  '85Rb':['¹⁷⁰Er²⁺','¹⁷⁰Yb²⁺','¹⁶⁹Tm²⁺','¹⁷¹Yb²⁺'], // 1416, 1420, 1413, 1421
  '87Rb':['¹⁷⁴Yb²⁺','¹⁷⁴Hf²⁺','¹⁷³Yb²⁺','¹⁷⁵Lu²⁺'], // 1469, 1471, 1468, 1464
  '84Sr':['¹⁶⁸Er²⁺','¹⁶⁸Yb²⁺','¹⁶⁷Er²⁺','¹⁶⁹Tm²⁺'], // 1401, 1405, 1400, 1403
  '86Sr':['¹⁷²Yb²⁺','¹⁷¹Yb²⁺'], // 1437, 1436
  '87Sr':['¹⁷⁴Yb²⁺','¹⁷⁴Hf²⁺','¹⁷³Yb²⁺','¹⁷⁵Lu²⁺'], // 1458, 1470, 1457, 1453
  '88Sr':['¹⁷⁶Hf²⁺','¹⁷⁶Lu²⁺','¹⁷⁶Yb²⁺','¹⁷⁷Hf²⁺'], // 1494, 1495, 1499, 1501
  '89Y':['¹⁷⁸Hf²⁺','¹⁷⁷Hf²⁺','¹⁷⁹Hf²⁺'], // 1519, 1518, 1523
  '90Zr':['¹⁸⁰Hf²⁺','¹⁸⁰W²⁺','¹⁸⁰Ta²⁺','¹⁷⁹Hf²⁺','¹⁸¹Ta²⁺'], // 1535, Zhang et al. table 2, 1537, 1534, 1538
  '91Zr':['¹⁸²W²⁺','¹⁸¹Ta²⁺','¹⁸³W²⁺'], // 1558, 1553, 1559
  '92Zr':['¹⁸⁴W²⁺','¹⁸³W²⁺'], // 1587, 1566
  '93Nb':['¹⁸⁵Re²⁺','¹⁸⁶W²⁺','¹⁸⁶Os²⁺','¹⁸⁷Re²⁺','¹⁸⁷Os²⁺'], // Re: EB-004018 p. 25 + CIAAW; W: 1617; Os: 1621–1622 (literature)
  '92Mo':['¹⁸⁴W²⁺'], // 1576
  '102Ru':['²⁰⁴Pb²⁺'], // 1862
  '104Ru':['²⁰⁸Pb²⁺','²⁰⁷Pb²⁺'], // 1911, 1896
  '103Rh':['²⁰⁶Pb²⁺','²⁰⁷Pb²⁺'], // 1880, 1881
  '102Pd':['²⁰⁴Pb²⁺'], // 1849
  '104Pd':['²⁰⁸Pb²⁺','²⁰⁷Pb²⁺'], // 1900, 1897
  '116Cd':['²³²Th²⁺'], // 2272
  '116Sn':['²³²Th²⁺'], // 2280
  '117Sn':['²³⁴U²⁺','²³⁵U²⁺'], // 2302, 2303
  '118Sn':['²³⁵U²⁺'], // 2321
  '119Sn':['²³⁸U²⁺'], // 2331
};
function results(e,m,initialPage=0,restore=false,focus='') {
  const rows=[];
  // Browse by atomic number. A numeric query still selects an m/z.
  const targets = e ? [e] : m ? elements.filter(el=>el.a[m]) : elements;
  // Some masses have molecular ions but no listed isotope.
  for(const el of targets.length ? targets : [null]){
    for(const a of m?[m]:abundance(el)){
      const atoms=elements.filter(other=>other.a[a]);
      const poly=(polyatomic[a]||'').split(' ').filter(Boolean).sort(comparePolyatomic);
      const same=atoms.filter(other=>other!==el).map(other=>'<a class="isobar" href="'+groupURL(other.s,a)+'" aria-label="查詢 '+a+other.s+' 的干擾">'+iso(other.s,a)+'⁺</a>');
      const label=el?'<a href="periodic-table.html?q='+a+el.s+'" aria-label="在元素週期表檢視 '+a+el.s+'">'+iso(el.s,a)+'⁺</a>':'—';
      const percent=el?el.a[a]+'%':'—';
      const selection=el?a+el.s:'';
      const ions=same.join('')+candidateList(poly,selection);
      const mark=e && !m && focus===a?' class="target"':'';
      const z=el?.z??'—';
      rows.push({z,mass:a,selection,html:
        '<tr'+mark+'><td>'+z+'</td><td>'+label+'</td><td>'+percent+
        '</td><td class="ion-cell"><div class="ions">'+(ions||'—')+'</div></td></tr>'});
    }
  }
  const activeKey=(m||'')+(e?.s||'')||'all';
  const target=e && !m && focus ? rows.find(r=>r.mass===focus) : null;
  const host=$('result-table'), controls=$('position').parentElement;
  const main=document.querySelector('main');
  if (!rows.length) rows.push({z:e.z,mass:'',html:'<tr><td>'+e.z+'</td><td>'+e.s+'</td><td>—</td><td class="ion-cell">—</td></tr>'});
  host.innerHTML='<table>'+
    '<thead><tr><th scope="col">原子序</th><th scope="col">待測離子</th><th scope="col">天然豐度</th><th scope="col">'+ionKey+'</th></tr></thead><tbody></tbody></table>';
  const body=host.querySelector('tbody');
  const height=el=>el.getBoundingClientRect().height;
  let sheets=[],page=0;
  function paint(){
    const marked=target && sheets[page].includes(target);
    let selection=e?activeKey:'';
    if(marked)selection=target.selection;
    else if(m && rows.length===1)selection=rows[0].selection;
    toolNav.set(selection,{key:activeKey,page,restore});
    const guide=new URLSearchParams($('query-link').search);
    if(['75','75As','As'].includes(activeKey))guide.set('view',1);
    if(['56','56Fe','Fe'].includes(activeKey))guide.set('view',2);
    $('guide').search=guide;
    const resolution=new URLSearchParams($('query-link').search);
    resolution.set('origin','interference');
    resolution.set('view','6');
    $('resolution').search=resolution;
    $('summary').textContent=(activeKey==='all'?'全部':activeKey)+'，第 '+(page+1)+' 頁，共 '+sheets.length+' 頁';
    body.innerHTML=sheets[page].map(r=>r.html).join('');
    $('position').value=page;
    $('prior').disabled=page===0;
    $('more').disabled=page+1===sheets.length;
  }
  function layout(){
    // Locate the isotope after measuring rows, including after a width change.
    const visible=sheets[page];
    const anchor=target && (!visible || visible.includes(target))?target:visible?.[0];
    host.style.minHeight='';
    controls.hidden=true;
    body.innerHTML=rows.map(r=>r.html).join('');
    const limit=coverHeight();
    sheets=[[]];
    if(height(main)<=limit || rows.length===1){
      sheets=[rows];
    }else{
      controls.hidden=false;
      const usable=limit-height(main)+height(body);
      const heights=Array.from(body.rows,height);
      let used=0,largest=0;
      rows.forEach((row,i)=>{
        if(used && used+heights[i]>usable){
          sheets.push([]);
          used=0;
        }
        sheets.at(-1).push(row);
        used+=heights[i];
        largest=Math.max(used,largest);
      });
      host.style.minHeight=(height(host)-height(body)+largest)+'px';
    }
    const total=sheets.length;
    page=anchor?sheets.findIndex(s=>s.includes(anchor)):Math.max(0,Math.min(total-1,Number.isInteger(initialPage)?initialPage:0));
    $('position').replaceChildren(...sheets.map((sheet,i)=>{
      const start=sheet[0].z,end=sheet.at(-1).z;
      const range=start===end?start:start+'–'+end;
      return new Option((i+1)+' / '+total+(total>5?'　原子序 '+range:''),i);
    }));
    paint();
  }
  function turn(next){
    if(next<0 || next>=sheets.length || next===page)return;
    const previous=page;
    page=next;
    paint();
    showQueryResult();
    siteMotion.reveal(host,page-previous);
  }
  $('prior').onclick=()=>turn(page-1);
  $('more').onclick=()=>turn(page+1);
  $('position').onchange=()=>turn(Number($('position').value));
  reflowResults=layout;
  layout();
  if(!restore)siteMotion.reveal(host);
}
// A short embedded view can fit the search controls or the first result.
// Scroll only after an explicit action, never while someone is typing.
const shortView=matchMedia('(max-width:760px) and (max-height:300px)');
function showQueryResult(){
  if(!lookup || !shortView.matches)return;
  const result=$('error').hidden ? $('result-table') : $('error');
  window.scrollBy(0,result.getBoundingClientRect().top-2);
}
if(lookup) {
  let width=document.documentElement.clientWidth,compact=shortView.matches;
  window.addEventListener('resize',()=>{
    const next=document.documentElement.clientWidth;
    if(width===next && compact===shortView.matches)return;
    width=next;
    compact=shortView.matches;
    if($('error').hidden)reflowResults?.();
  });
}
function searchElements(value,start=0,restore=false,focus='') {
  if(lookup){
    const mass=value.normalize('NFKC').trim().match(/^(?:(?:m\s*\/\s*z|質荷比)\s*[:=]?\s*)?(\d+(?:\.\d+)?)$/i);
    if(mass)value=mass[1];
  }
  if(lookup && value.trim().toLowerCase()==='all'){
    $('find').value='';
    $('error').hidden=true;
    document.querySelector('.tool .panel').hidden=false;
    results(null,null,start,restore);
    return;
  }
  const parsed=parseElementQuery(value);
  let el=parsed?.element, m=parsed?.mass;
  if(!el&&!lookup&&m){el=elements[+m-1];m=null}
  if(!el && (!lookup||!m||+m<1||+m>294)){
    $('find').value=value;
    $('error').hidden=false;
    $('error').textContent=lookup ? (/^\d*\.\d+$/.test(value)?'請輸入整數形式的質荷比':'查無相符的離子') : '查無相符的元素';
    document.querySelector('.tool .panel').hidden=true;
    toolNav.set('');
    if(lookup){
      $('summary').textContent='';
      $('guide').search='';
      $('resolution').search='?view=6&origin=interference';
    }
    return;
  }
  document.querySelector('.tool .panel').hidden=false;
  $('error').hidden=true;
  if(lookup){
    $('find').value=(m||'')+(el?.s||'');
    results(el,m,start,restore,focus);
  }else select(el,m,restore,restore?'':value);
}
if(periodic)grid();
document.querySelector('form').onsubmit=event=>{
  event.preventDefault();
  const term=$('find').value.trim();
  if(periodic && !term)return;
  searchElements(term||'all');
  showQueryResult();
};
$('find').oninput=event=>{
  if(event.isComposing)return;
  const term=$('find').value;
  if(!term){
    if(lookup)return searchElements('all');
    $('error').hidden=true;
    document.querySelector('.panel').hidden=false;
    select(byName($('symbol').textContent)||byName('Fe'));
  }else if(elements.some(e=>e.s===term))searchElements(term);
};
searchElements(params.get('q')||(lookup?'all':'Fe'),Number(params.get('page')),true,params.get('focus'));
