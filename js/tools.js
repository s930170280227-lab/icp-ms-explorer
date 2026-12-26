'use strict';
const $ = id => document.getElementById(id);
const periodic = !!$('periodic');
const lookup = !!$('interference');
const params = new URLSearchParams(location.search);
const common = {
  H:'氫',He:'氦',Li:'鋰',Be:'鈹',B:'硼',C:'碳',N:'氮',O:'氧',F:'氟',Ne:'氖',Na:'鈉',Mg:'鎂',Al:'鋁',Si:'矽',P:'磷',S:'硫',Cl:'氯',Ar:'氬',K:'鉀',Ca:'鈣',
  Sc:'鈧',Ti:'鈦',V:'釩',Cr:'鉻',Mn:'錳',Fe:'鐵',Co:'鈷',Ni:'鎳',Cu:'銅',Zn:'鋅',Ga:'鎵',Ge:'鍺',As:'砷',Se:'硒',Br:'溴',Kr:'氪',Rb:'銣',Sr:'鍶',Y:'釔',Zr:'鋯',Nb:'鈮',Mo:'鉬',Ru:'釕',Rh:'銠',Pd:'鈀',Ag:'銀',Cd:'鎘',In:'銦',Sn:'錫',Sb:'銻',Te:'碲',I:'碘',Xe:'氙',Cs:'銫',Ba:'鋇',La:'鑭',Ce:'鈰',Pr:'鐠',Nd:'釹',Sm:'釤',Eu:'銪',Gd:'釓',Tb:'鋱',Dy:'鏑',Ho:'鈥',Er:'鉺',Tm:'銩',Yb:'鐿',Lu:'鎦',Hf:'鉿',Ta:'鉭',W:'鎢',Re:'錸',Os:'鋨',Ir:'銥',Pt:'鉑',Au:'金',Hg:'汞',Tl:'鉈',Pb:'鉛',Bi:'鉍',Th:'釷',U:'鈾'
};
const iso = (s,m) => '<sup>'+m+'</sup>'+s;
const abundance = e => Object.keys(e.a);
const most = e => abundance(e).sort((a,b)=>e.a[b]-e.a[a])[0];
const byName = key => elements.find(e=>e.s.toLowerCase()===key.toLowerCase() || common[e.s]===key);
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
function grid() {
  for (const e of elements) {
    const z = e.z, r = [2,10,18,36,54,86,118].findIndex(end=>z<=end)+1;
    let col = z-[0,0,2,10,18,36,54,86][r], row = r;
    if (r===1 && z===2) col=18;
    if ((r===2||r===3)&&col>2) col+=10;
    if (r>5 && col>=3 && col<=17) { row=r+2; col+=1; }
    else if (r>5 && col>17) col-=14;
    const b = button('<small>'+z+'</small>'+e.s,()=>select(e));
    b.id = 'el-'+e.s;
    b.style.gridArea = row+' / '+col;
    b.title = named(e);
    b.setAttribute('aria-label',e.s+' '+named(e));
    if (!most(e)) b.className='missing';
    $('periodic').append(b);
  }
  for(const [row,col,width,label] of [[6,3,1,'57–71'],[7,3,1,'89–103'],[8,1,3,'鑭系元素'],[9,1,3,'錒系元素']]) {
    const note=document.createElement('span');
    note.textContent=label;
    note.style.gridArea=row+' / '+col+' / span 1 / span '+width;
    $('periodic').append(note);
  }
}
function draw(e,m) {
  const masses=abundance(e).map(Number);
  if(!masses.length) {
    $('chart').textContent='此元素沒有可用的天然豐度資料，無法繪製模擬質譜圖。';
    return;
  }
  const start=masses[0]-1, end=masses.at(-1)+1;
  const scale=n=>68+620*(n-start)/(end-start);
  const max=e.a[most(e)];
  let svg='<svg viewBox="0 0 710 272" role="group" aria-label="模擬質譜圖"><text x="10" y="20">相對強度（%）</text>';
  for(const n of [0,25,50,75,100]){
    const y=212-n*1.68;
    svg+='<path d="M60 '+y+'H693" stroke="#cbdfdf"/><text text-anchor="end" x="53" y="'+(y+6)+'">'+n+'</text>';
  }
  const step=Math.min(42,600/(end-start));
  for(let i=start+1;i<end;i++){
    const x=scale(i),intensity=(e.a[i]||0)*100/max;
    svg+='<text x="'+x+'" y="236" text-anchor="middle">'+i+'</text>';
    if(!intensity)continue;
    const y=212-intensity*1.68;
    svg+='<g data-mass="'+i+'" tabindex="0" role="button" aria-pressed="'+(+m===i)+'" aria-label="'+i+e.s+'"><rect x="'+(x-step/2)+'" y="30" height="210" width="'+step+'" fill="transparent"/><path d="M'+x+' 212V'+y+'" stroke-width="5"/><circle cx="'+x+'" cy="'+y+'" r="4"/></g>';
  }
  $('chart').innerHTML=svg+'<text x="374" y="264" text-anchor="middle">質荷比（m/z）</text></svg>';
  for (const g of $('chart').querySelectorAll('g')) {
    const choose=()=>select(e,g.dataset.mass);
    g.onclick=choose;
    g.onkeydown=event=>{
      if(['Enter',' '].includes(event.key)){
        event.preventDefault();
        choose();
        $('chart').querySelector('[data-mass="'+g.dataset.mass+'"]').focus();
      }
    };
  }
}
function select(e,m=most(e)) {
  $('error').hidden=true;
  $('find').value=e.s;
  $('symbol').textContent=e.s;
  $('name').textContent=named(e);
  $('isotopes').replaceChildren();
  for(const a of abundance(e)) {
    const b=button(iso(e.s,a),()=>{select(e,a);$('isotopes').querySelector('[aria-pressed=true]').focus({preventScroll:true})});
    b.setAttribute('aria-pressed',String(a===m));
    $('isotopes').append(b);
  }
  if(periodic){
    const old=$('periodic').querySelector('[aria-pressed=true]');
    if(old)old.setAttribute('aria-pressed','false');
    $('el-'+e.s).setAttribute('aria-pressed','true');
  } else draw(e,m);
  $('selected').innerHTML=m?iso(e.s,m)+'　天然豐度 '+e.a[m]+'%'+(periodic?'':'<br>相對強度 '+Number((e.a[m]*100/e.a[most(e)]).toPrecision(4))+'%'):'NIST 未列出天然豐度。';
  if(periodic){
    $('to-spectrum').hidden=!m;
    $('to-spectrum').search='?q='+(m||'')+e.s;
  }
  $('to-query').hidden=!m;
  $('to-query').search='?q='+(m||'')+e.s;
  for(const a of document.querySelectorAll('nav a:not([aria-current])')){
    a.search='?q='+(m||'')+e.s;
  }
}
function ion(formula){
  const atoms=formula.match(/\d+[A-Z][a-z]?/g);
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
function results(e,m) {
  const rows=[];
  const masses=m?[m]:abundance(e);
  for (const a of masses) {
    const atoms=elements.filter(el=>el.a[a]);
    const targets=e?[e]:atoms.length?atoms:[null];
    const poly=(polyatomic[a]||'').split(' ').filter(Boolean);
    for(const el of targets){
      const same=atoms.filter(other=>other!==el).map(other=>iso(other.s,a)+'⁺');
      const label=el?'<a href="spectrum.html?q='+a+el.s+'">'+iso(el.s,a)+'⁺</a>':'未收錄';
      const ions=poly.map(f=>'<span>'+ion(f)+'</span>').join(' ');
      rows.push('<tr><td>'+a+'</td><td>'+label+'</td><td>'+(same.join('、')||'—')+'</td><td>'+ (ions||'—')+'</td></tr>');
    }
  }
  const activeKey=(m||'')+(e?.s||'');
  const size=3;
  let page=0;
  function paint(){
    $('guide').search = new URLSearchParams({q:activeKey,page});
    const total=Math.max(1,Math.ceil(rows.length/size));
    $('result-table').innerHTML='<table><thead><tr><th>m/z</th><th>待測離子</th><th>同重素干擾</th><th>多原子離子干擾</th></tr></thead><tbody>'+
      (rows.length?rows.slice(page*size,(page+1)*size).join(''):'<tr><td colspan="4">未收錄此元素的天然同位素資料。</td></tr>')+'</tbody></table>';
    $('position').parentElement.hidden=total===1;
    $('position').textContent='第 '+(page+1)+' / '+total+' 頁';
    $('prior').disabled=page===0;
    $('more').disabled=page+1===total;
    $('prior').onclick=()=>{page--;paint()};
    $('more').onclick=()=>{page++;paint()};
  }
  paint();
}
function searchElements(value) {
  const key=value.normalize('NFKC').trim().replace(/\s/g,'').replace(/\+$/,'')
    .replace(/^([A-Za-z]{1,2})-(\d{1,3})$/,'$1$2');
  const parts=key.match(/^(?:(\d{1,3})([A-Za-z\u4e00-\u9fff]{0,2})|([A-Za-z\u4e00-\u9fff]{1,2})(\d{0,3}))$/);
  const name=parts&&(parts[2]||parts[3]||'');
  const num=parts&&(parts[1]||parts[4]);
  let el=name?byName(name):null, m=num?String(+num):null;
  if(!name&&!lookup&&m){el=elements[+m-1];m=null}
  if(!parts || (name&&!el) || (!el&&(!lookup||!m||+m<1||+m>294)) || (el&&m&&!el.a[m])){
    $('error').hidden=false;
    $('error').textContent=lookup?'查無資料。請輸入元素符號、質量數或同位素，例如 As、75 或 75As。':'請輸入有效的元素符號或原子序（1–118）。';
    document.querySelector('.tool .panel').hidden=true;
    return;
  }
  document.querySelector('.tool .panel').hidden=false;
  $('error').hidden=true;
  $('find').value=(m||'')+(el?.s||'');
  if(lookup) {
    results(el,m);
    for (const link of document.querySelectorAll('nav a:not([aria-current])')) link.search=el?'?q='+(m||'')+el.s:'';
  }
  else select(el,m||most(el));
}
if(periodic)grid();
document.querySelector('form').onsubmit=event=>{event.preventDefault();searchElements($('find').value)};
$('find').oninput=()=>{if(!$('find').value){$('error').hidden=true;document.querySelector('.tool .panel').hidden=false}else if(elements.some(e=>e.s===$('find').value))searchElements($('find').value)};
searchElements(params.get('q')||(lookup?'As':'Fe'));
if(lookup && $('error').hidden) {
  const page=Number(params.get('page'));
  for(let i=0; i<page && !$('more').disabled; i++) $('more').click();
}
