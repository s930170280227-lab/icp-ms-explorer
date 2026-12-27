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
let page=0;
function show(index,selected=-1,mass="",restore=false){
  page=Math.max(0,Math.min(index,pages-1));
  $('error').hidden=true;
  document.querySelector('.panel').hidden=false;
  $('find').value=energies[selected]?.[0]||'';
  const selection=selected<0?'':mass+energies[selected][0];
  toolNav.set(selection,{range:selected<0?page:0,restore});
  $('position').value=page;
  $('prior').disabled=page===0;
  $('more').disabled=page===pages-1;
  $('energy-results').innerHTML=[0,1].map(column=>{
    const start=page*perPage+column*perColumn;
    return '<table><thead><tr><th>原子序</th><th>元素</th><th>第一游離能</th><th>第二游離能</th></tr></thead><tbody>'+
      energies.slice(start,start+perColumn).map(([s,first,second],i)=>
        '<tr'+(start+i===selected?' class="chosen"':'')+'><td>'+(start+i+1)+'</td><td><a href="periodic-table.html?q='+s+'">'+s+'</a></td>'+cell(first)+cell(second)+'</tr>'
      ).join('')+'</tbody></table>';
  }).join('');
  const chosen=document.querySelector('.chosen a');
  if(chosen)chosen.href=$('periodic-link').href;
}
function search(term,restore=false){
  const key=term.normalize('NFKC').trim();
  if(!key){
    const n=Number(params.get('range'));
    return show(restore && Number.isInteger(n)?n:0,-1,'',restore);
  }
  const parts=key.match(/^(\d{1,3})([a-z]{1,2})$/i);
  const mass=parts?.[1]||'';
  const el=/^\d+$/.test(key)?elements[Number(key)-1]:byName(parts?.[2]||key);
  if(!el || el.z>energies.length || (mass&&!el.a[mass])){
    $('error').hidden=false;
    document.querySelector('.panel').hidden=true;
    if(el)toolNav.set(el.s,{restore});
    return;
  }
  const i=el.z-1;
  show(Math.floor(i/perPage),i,mass,restore);
}
$('prior').onclick=()=>show(page-1);
$('more').onclick=()=>show(page+1);
$('position').onchange=()=>show(Number($('position').value));
document.querySelector('form').onsubmit=e=>{e.preventDefault();search($('find').value)};
$('find').oninput=()=>{
  const term=$('find').value;
  if(!term)show(0);
  else if(energies.some(([s])=>s===term))search(term);
};
search(params.get('q')||'',true);
