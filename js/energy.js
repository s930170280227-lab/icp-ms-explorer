'use strict';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const perColumn=6, perPage=2*perColumn;
const pages=Math.ceil(energies.length/perPage);
energies.forEach(([symbol],i)=>$('options').append(new Option((common[symbol]||'')+' 原子序 '+(i+1),symbol)));
for(let i=0;i<pages;i++){
  $('position').add(new Option('原子序 '+(i*perPage+1)+'–'+Math.min(energies.length,(i+1)*perPage),i));
}
function cell(raw){
  if(!raw)return '<td>—</td>';
  const value=raw.replace(/[()[\]]/g,'');
  const shown=Number(value).toFixed(Math.min(2,value.split('.')[1]?.length||0));
  return '<td title="'+raw+'">'+raw.replace(value,shown)+'</td>';
}
const tables=$('energy-results');
let page=0;
function chooseRow(selected,mass='',restore=false){
  const symbol=energies[selected]?.[0]||'';
  for(const row of tables.querySelectorAll('tbody tr')){
    const chosen=Number(row.dataset.index)===selected;
    row.classList.toggle('chosen',chosen);
    row.querySelector('button').setAttribute('aria-pressed',String(chosen));
  }
  $('find').value=symbol;
  toolNav.set(symbol?mass+symbol:'',{range:symbol?0:page,restore});
}
tables.addEventListener('click',event=>{
  const row=event.target.closest('tr[data-index]');
  if(!row)return;
  chooseRow(row.classList.contains('chosen')?-1:Number(row.dataset.index));
  row.querySelector('button').focus({preventScroll:true});
});
tables.addEventListener('keydown',event=>{
  if(event.altKey || event.ctrlKey || event.metaKey)return;
  const row=event.target.closest('tr[data-index]');
  const step={ArrowUp:-1,ArrowDown:1,ArrowLeft:-perColumn,ArrowRight:perColumn}[event.key];
  if(!row || !step)return;
  const index=Number(row.dataset.index),next=index+step;
  if(Math.floor(next/perPage)!==page || !energies[next])return;
  event.preventDefault();
  chooseRow(next);
  tables.querySelector('[data-index="'+next+'"] button').focus();
});
function show(index,selected=-1,mass='',restore=false){
  const previous=page;
  page=Math.max(0,Math.min(index,pages-1));
  $('error').hidden=true;
  $('coverage').hidden=true;
  $('notation').hidden=false;
  document.querySelector('.panel').hidden=false;
  $('position').value=page;
  $('prior').disabled=page===0;
  $('more').disabled=page===pages-1;
  tables.innerHTML=[0,1].map(column=>{
    const start=page*perPage+column*perColumn;
    return '<table><thead><tr><th>原子序</th><th>元素</th><th>第一游離能</th><th>第二游離能</th></tr></thead><tbody>'+
      energies.slice(start,start+perColumn).map(([s,first,second],i)=>
        '<tr data-index="'+(start+i)+'"><td>'+(start+i+1)+'</td><td><button type="button" aria-label="選取 '+s+'">'+s+'</button></td>'+cell(first)+cell(second)+'</tr>'
      ).join('')+'</tbody></table>';
  }).join('');
  chooseRow(selected,mass,restore);
  if(!restore && previous!==page)siteMotion.reveal(tables,page-previous);
}
function search(term,restore=false){
  const key=term.normalize('NFKC').trim();
  if(!key){
    const n=Number(params.get('range'));
    return show(restore && Number.isInteger(n)?n:0,-1,'',restore);
  }
  const parsed=parseElementQuery(term);
  const mass=parsed?.element ? parsed.mass||'' : '';
  const el=parsed?.element || elements[Number(parsed?.mass)-1];
  if(!el || el.z>energies.length){
    $('find').value=term;
    $('error').hidden=!!el;
    $('coverage').hidden=!el;
    $('notation').hidden=true;
    if(el) {
      $('coverage').querySelector('p').textContent=el.s+'（原子序 '+el.z+'）尚未收錄。本表提供原子序 1–'+energies.length+' 的游離能。';
    }
    document.querySelector('.panel').hidden=true;
    toolNav.set(el?.s||'',{restore});
    return;
  }
  const i=el.z-1;
  show(Math.floor(i/perPage),i,mass,restore);
}
$('show-all').onclick=()=>{
  show(0);
  $('find').focus({preventScroll:true});
};
$('prior').onclick=()=>show(page-1);
$('more').onclick=()=>show(page+1);
$('position').onchange=()=>show(Number($('position').value));
document.querySelector('form').onsubmit=e=>{e.preventDefault();search($('find').value)};
$('find').oninput=event=>{
  if(event.isComposing)return;
  const term=$('find').value;
  if(!term)show(0);
  else if(energies.some(([s])=>s===term))search(term);
};
search(params.get('q')||'',true);
