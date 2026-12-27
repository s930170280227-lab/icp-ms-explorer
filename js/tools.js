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
function select(e,m=most(e)) {
  $('error').hidden=true;
  $('find').value=e.s;
  $('symbol').textContent=e.s;
  $('see-energy').search=e.z<=108?'?src=periodic&q='+e.s:'?src=periodic&origin='+e.s;
  $('name').textContent=named(e);
  const old=$('periodic').querySelector('[aria-pressed=true]');
  if(old)old.setAttribute('aria-pressed','false');
  $('el-'+e.s).setAttribute('aria-pressed','true');
  $('isotopes').replaceChildren();
  for(const a of abundance(e)){
    const row=document.createElement('a');
    row.href='interference.html?q='+a+e.s;
    row.setAttribute('aria-label',a+e.s+'，天然豐度 '+e.a[a]+'%，查詢干擾');
    if(m===a)row.className='highlight';
    row.innerHTML='<span>'+iso(e.s,a)+'</span><span class="bar"><i style="width:'+e.a[a]+'%"></i></span>'+
      '<span>'+e.a[a]+'%</span><span aria-hidden="true">›</span>';
    $('isotopes').append(row);
  }
  $('selected').textContent=m?'同位素與天然豐度':'天然豐度　—';
  $('to-query').hidden=!m;
  $('to-query').textContent='查詢 '+e.s+' 的干擾 →';
  $('to-query').search='?q='+e.s;
  document.querySelector('nav a:not([aria-current])').search='?q='+e.s;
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
const evidence = {mapped:'文獻收錄',supported:'文獻收錄',extra:'文獻收錄'};
function chargeGroup(f) {
  const parts=f.match(/\d+/g).map(Number);
  const tag=candidateTags[f];
  const sum=parts.join(' + ')+' = '+parts.reduce((a,b)=>a+b,0);
  const title=sum+'　'+(evidence[tag]||'附錄收錄此組成');
  return '<button type="button" class="formula" data-formula="'+f+'" aria-pressed="false" title="'+title+'" data-info="'+title+'">'+ion(f)+'</button>';
}
function results(e,m,initialPage=0) {
  const rows=[];
  const masses=m?[m]:e?abundance(e):[...new Set(elements.flatMap(abundance))].sort((a,b)=>+a-+b);
  for (const a of masses) {
    const atoms=elements.filter(el=>el.a[a]);
    const targets=e?[e]:atoms.length?atoms:[null];
    const poly=(polyatomic[a]||'').split(' ').filter(Boolean);
    for(const el of targets){
      const same=atoms.filter(other=>other!==el).map(other=>'<span class="isobar">'+iso(other.s,a)+'⁺</span>');
      const label=el?'<a href="periodic-table.html?q='+a+el.s+'">'+iso(el.s,a)+'⁺</a>':'—';
      const percent=el?el.a[a]+'%':'—';
      rows.push({mass:a,weight:poly.length>7?2:1,html:
        '<tr><td>'+a+'</td><td>'+label+'</td><td>'+percent+'</td><td>'+(same.join(' ')||'—')+
        '</td><td><div class="ions">'+(poly.map(chargeGroup).join('')||'—')+'</div></td></tr>'});
    }
  }
  const activeKey=(m||'')+(e?.s||'')||'all';
  const sheets=[[]];
  for (const row of rows){
    if(sheets.at(-1).length===3 || sheets.at(-1).reduce((sum,r)=>sum+r.weight,0)+row.weight>4) sheets.push([]);
    sheets.at(-1).push(row);
  }
  const total=sheets.length;
  let page=Number.isInteger(initialPage)?Math.min(total-1, Math.max(0,initialPage)):0;
  $('position').replaceChildren(...sheets.map((sheet,i)=>new Option(
    (i+1)+' / '+total+(total>5?'　質荷比 '+sheet[0].mass+'–'+sheet.at(-1).mass:''),i)));
  function paint(){
    $('guide').search = new URLSearchParams({q:activeKey,page});
    $('result-table').innerHTML='<table><thead><tr><th scope="col">質荷比</th><th scope="col">待測離子</th><th scope="col">天然豐度</th><th scope="col">同重素干擾</th><th scope="col">多原子離子干擾</th></tr></thead><tbody>'+
      (rows.length?sheets[page].map(r=>r.html).join(''):'<tr><td>—</td><td>'+e.s+'</td><td>—</td><td>—</td><td>—</td></tr>')+'</tbody></table>';
    $('position').parentElement.hidden=total===1;
    $('position').value=page;
    $('prior').disabled=page===0;
    $('more').disabled=page+1===total;
    $('prior').onclick=()=>{if(page>0){page--;paint()}};
    $('more').onclick=()=>{if(page<total-1){page++;paint()}};
    $('position').onchange=()=>{page=Number($('position').value);paint()};
    $('info').replaceChildren();
  }
  paint();
}
if(lookup) {
  $('all').onclick=()=>searchElements('all');
  $('result-table').onclick=event=>{
    const item=event.target.closest('.formula');
    if(!item)return;
    for(const old of document.querySelectorAll('.formula[aria-pressed=true]'))old.setAttribute('aria-pressed','false');
    item.setAttribute('aria-pressed','true');
    $('info').innerHTML=ion(item.dataset.formula)+'　'+item.dataset.info;
  };
}
function searchElements(value,start=0) {
  if(lookup && value.trim().toLowerCase()==='all'){
    $('find').value='';
    $('error').hidden=true;
    document.querySelector('.tool .panel').hidden=false;
    results(null,null,start);
    document.querySelector('nav a:not([aria-current])').search='';
    return;
  }
  const key=value.normalize('NFKC').trim().replace(/\s/g,'').replace(/\+$/,'')
    .replace(/^([A-Za-z]{1,2})-(\d{1,3})$/,'$1$2');
  const parts=key.match(/^(?:(\d{1,3})([A-Za-z\u4e00-\u9fff]{0,2})|([A-Za-z\u4e00-\u9fff]{1,2})(\d{0,3}))$/);
  const name=parts&&(parts[2]||parts[3]||'');
  const num=parts&&(parts[1]||parts[4]);
  let el=name?byName(name):null, m=num?String(+num):null;
  if(!name&&!lookup&&m){el=elements[+m-1];m=null}
  if(!parts || (name&&!el) || (!el&&(!lookup||!m||+m<1||+m>294)) || (el&&m&&!el.a[m])){
    if(lookup)$('info').replaceChildren();
    $('error').hidden=false;
    $('error').textContent=lookup?'查無相符的離子':'查無相符的元素';
    document.querySelector('.tool .panel').hidden=true;
    return;
  }
  document.querySelector('.tool .panel').hidden=false;
  $('error').hidden=true;
  $('find').value=(m||'')+(el?.s||'');
  if(lookup) {
    results(el,m,start);
    for (const link of document.querySelectorAll('nav a:not([aria-current])')) link.search=el?'?q='+(m||'')+el.s:'';
  }
  else select(el,m||most(el));
}
if(periodic)grid();
document.querySelector('form').onsubmit=event=>{event.preventDefault();searchElements($('find').value)};
$('find').oninput=()=>{if(!$('find').value){$('error').hidden=true;document.querySelector('.tool .panel').hidden=false}else if(elements.some(e=>e.s===$('find').value))searchElements($('find').value)};
searchElements(params.get('q')||(lookup?'As':'Fe'),Number(params.get('page')));
