'use strict';
const common = {
  H:'氫',He:'氦',Li:'鋰',Be:'鈹',B:'硼',C:'碳',N:'氮',O:'氧',F:'氟',Ne:'氖',
  Na:'鈉',Mg:'鎂',Al:'鋁',Si:'矽',P:'磷',S:'硫',Cl:'氯',Ar:'氬',
  K:'鉀',Ca:'鈣',Sc:'鈧',Ti:'鈦',V:'釩',Cr:'鉻',Mn:'錳',Fe:'鐵',Co:'鈷',Ni:'鎳',Cu:'銅',Zn:'鋅',Ga:'鎵',Ge:'鍺',As:'砷',Se:'硒',Br:'溴',Kr:'氪',
  Rb:'銣',Sr:'鍶',Y:'釔',Zr:'鋯',Nb:'鈮',Mo:'鉬',Tc:'鎝',Ru:'釕',Rh:'銠',Pd:'鈀',Ag:'銀',Cd:'鎘',In:'銦',Sn:'錫',Sb:'銻',Te:'碲',I:'碘',Xe:'氙',
  Cs:'銫',Ba:'鋇',La:'鑭',Ce:'鈰',Pr:'鐠',Nd:'釹',Pm:'鉕',Sm:'釤',Eu:'銪',Gd:'釓',Tb:'鋱',Dy:'鏑',Ho:'鈥',Er:'鉺',Tm:'銩',Yb:'鐿',Lu:'鎦',
  Hf:'鉿',Ta:'鉭',W:'鎢',Re:'錸',Os:'鋨',Ir:'銥',Pt:'鉑',Au:'金',Hg:'汞',Tl:'鉈',Pb:'鉛',Bi:'鉍',Po:'釙',At:'砈',Rn:'氡',
  Fr:'鍅',Ra:'鐳',Ac:'錒',Th:'釷',Pa:'鏷',U:'鈾',Np:'錼',Pu:'鈽',Am:'鋂',Cm:'鋦',Bk:'鉳',Cf:'鉲',Es:'鑀',Fm:'鐨',Md:'鍆',No:'鍩',Lr:'鐒',
  Rf:'鑪',Db:'𨧀',Sg:'𨭎',Bh:'𨨏',Hs:'𨭆',Mt:'䥑',Ds:'鐽',Rg:'錀',Cn:'鎶',Nh:'鉨',Fl:'鈇',Mc:'鏌',Lv:'鉝',Ts:'鿬',Og:'鿫'
};
const byName = key => elements.find(e=>e.s.toLowerCase()===key.toLowerCase() || common[e.s]===key);

// Parse isotope notation consistently. Each tool decides what a bare number means.
function parseElementQuery(value) {
  const raw = value.trim().replace(/\s/g,'');
  // A superscript after the symbol is a charge, not a mass number.
  if (/[A-Za-z][²³⁴⁵⁶⁷⁸⁹][⁺+]$/.test(raw)) return null;
  const key = raw.normalize('NFKC').replace(/\+$/,'').replace(/^([A-Za-z]{1,2})-(\d{1,3})$/,'$1$2');
  // Some element names (e.g. 𨧀) lie outside the basic CJK block.
  const parts = key.match(/^(?:(\d{1,3})([A-Za-z\p{Script=Han}]{0,2})|([A-Za-z\p{Script=Han}]{1,2})(\d{0,3}))$/u);
  if (!parts) return null;
  const name = parts[2] || parts[3];
  const number = parts[1] || parts[4];
  const element = name ? byName(name) : null;
  const mass = number ? String(Number(number)) : null;
  if (name && (!element || (mass && !element.a[mass]))) return null;
  return {element,mass};
}

// A bare number in the interference tool denotes m/z, never an atomic number.
// Carry that search and its page separately from the element shared by the tools.
const toolNav = (() => {
  const params=new URLSearchParams(location.search);
  const current=document.querySelector('nav [aria-current]');
  const periodic=document.getElementById('periodic-link');
  const energy=document.getElementById('see-energy');
  const query=document.getElementById('query-link');
  const find=document.getElementById('find');
  const links=[periodic,energy,query];
  const incoming=params.get('q')||'';
  const saved=params.get('backQuery')||'';
  const savedPage=Number(params.get('backPage'));
  let timer;
  function remember() {
    clearTimeout(timer);
    if(location.href===current.href)return;
    try {history.replaceState(history.state,'',current.href)}
    catch { /* Some embedded or local pages restrict history changes. */ }
  }
  document.addEventListener('click',event=>{
    if(event.target.closest('a'))remember();
  });
  find.addEventListener('focus',()=>find.select());
  find.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      event.preventDefault();
      find.value='';
      find.dispatchEvent(new Event('input'));
    }
  });
  document.addEventListener('keydown',event=>{
    if(event.altKey || event.metaKey || event.ctrlKey || event.target.matches('input,select'))return;
    const button=document.getElementById({PageUp:'prior',PageDown:'more'}[event.key]);
    if(!button || !button.getClientRects().length)return;
    event.preventDefault();
    if(!button.disabled)button.click();
  });
  function set(selection,{key='',page=0,range=0,restore=false}={}){
    const resume=restore && (!incoming||selection===incoming) && /^(all|\d{1,3}|\d{0,3}[A-Z][a-z]?)$/.test(saved);
    const isotope=selection.match(/^(\d+)([A-Z][a-z]?)$/);
    const grouping=current===periodic && isotope;
    const term=key||(resume?saved:grouping?isotope[2]:selection);
    const focus=isotope && term===isotope[2]?isotope[1]:'';
    const rememberedRange=Number(params.get('range'));
    const energyRange=range||(restore && Number.isInteger(rememberedRange) && rememberedRange>0?rememberedRange:0);
    const index=resume && Number.isInteger(savedPage) && savedPage>0?savedPage:page;
    for(const link of links){
      const args=new URLSearchParams();
      const q=link===query?term:selection;
      if(q)args.set('q',q);
      if(link===query){
        if(focus)args.set('focus',focus);
        if(index)args.set('page',index);
      }else{
        // Keep exact isotope searches distinct from links to the whole element.
        if(term && (term!==selection || index || (isotope && (current===query || resume))))args.set('backQuery',term);
        if(index)args.set('backPage',index);
      }
      if(energyRange){
        args.set('range',energyRange);
        if(link===energy)args.delete('q');
      }
      link.search=args.toString();
    }
    // Avoid pushing an entry for each keypress. Flush immediately before leaving.
    clearTimeout(timer);
    if(document.readyState==='complete')timer=setTimeout(remember,180);
  }
  return {set};
})();
