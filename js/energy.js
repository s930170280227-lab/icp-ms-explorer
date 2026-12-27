'use strict';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const perColumn=6, perPage=2*perColumn;
const pages=Math.ceil(energies.length/perPage);
const origin=$('origin');
if(params.get('src')==='periodic'){
  origin.href='periodic-table.html?q='+encodeURIComponent(params.get('q')||params.get('origin')||'Fe');
  origin.textContent='← 返回元素週期表';
  $('periodic-link').href='../components/ionization.html';
  $('periodic-link').textContent='游離能';
}else if(params.has('from')){
  const from=Number(params.get('from'));
  if([0,1,2].includes(from))origin.search='?view='+from;
  const parent=Number(params.get('parent'));
  if(Number.isInteger(parent)&&parent>0&&parent<5)origin.search+='&from='+parent;
  const step=Number(params.get('step'));
  if(parent===1 && Number.isInteger(step) && step>0 && step<5)origin.search+='&step='+step;
}
energies.forEach(([symbol],i)=>$('options').append(new Option('原子序 '+(i+1),symbol)));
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
function show(index,selected=-1){
  page=Math.max(0,Math.min(index,pages-1));
  $('error').hidden=true;
  document.querySelector('.panel').hidden=false;
  $('find').value=energies[selected]?.[0]||'';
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
}
function search(term){
  const key=term.normalize('NFKC').trim().toLowerCase();
  if(!key)return show(0);
  const i=energies.findIndex(([symbol],idx)=>symbol.toLowerCase()===key||String(idx+1)===key);
  if(i<0){
    $('error').hidden=false;
    document.querySelector('.panel').hidden=true;
    return;
  }
  show(Math.floor(i/perPage),i);
}
$('prior').onclick=()=>show(page-1);
$('more').onclick=()=>show(page+1);
$('position').onchange=()=>show(Number($('position').value));
document.querySelector('form').onsubmit=e=>{e.preventDefault();search($('find').value)};
$('find').oninput=()=>{if(!$('find').value)show(0)};
search(params.get('q')||'');
