(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=(s)=>String(s).replace(/[&<>"]/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const press=(btns,on)=>btns.forEach((b)=>b.setAttribute('aria-pressed',String(b===on)));
const IMG=(n)=>`/assets/img/${n}.webp`;
const code=$('[data-code]');
if(code)code.addEventListener('submit',(e)=>e.preventDefault());
const root=$('[data-plans]');
if(!root)return;
const R=(n,m,s,img)=>({n,m,s,img});
const BRUST=R('Brustpresse','Brust','4 × 10','geraet-brust'),SCHULTER=R('Schulterpresse','Schulter','3 × 12','geraet-schulter');
const BFLY=R('Butterfly','Brust','3 × 12','geraet-brust-2'),TRIZ=R('Trizepsmaschine','Trizeps','3 × 12','geraet-trizeps');
const LAT=R('Latzug','Latissimus','4 × 10','geraet-latissimus'),BIZ=R('Bizepsmaschine','Bizeps','3 × 12','geraet-bizeps');
const BAUCH=R('Bauchmaschine','Bauch','3 × 15','geraet-bauch');
const LEGS=[
R('Beinstrecker','Quadrizeps','3 × 12','plaene-beinstrecker'),R('Beinpresse','Quadrizeps, Gesäß','4 × 10','plaene-beinpresse'),
R('Hackenschmidt','Quadrizeps, Gesäß','3 × 10','plaene-hackenschmidt'),R('Beinbeuger','Hinterer Oberschenkel','3 × 12','plaene-beinbeuger'),
R('Hip Thrust','Gesäß','3 × 10','plaene-hipthrust'),R('Wadenheben','Waden','4 × 15','plaene-wadenheben'),
];
const SPLITS={
ppl:{days:[['push','Push'],['pull','Pull'],['legs','Legs']],def:'legs',rows:{push:[BRUST,SCHULTER,BFLY,TRIZ],pull:[LAT,BIZ],legs:LEGS},legs:['legs']},
ul:{days:[['upper','Upper'],['lower','Lower']],def:'lower',rows:{upper:[BRUST,LAT,SCHULTER,BIZ,TRIZ],lower:LEGS},legs:['lower']},
fb:{days:null,rows:{all:[LEGS[1],BRUST,LAT,SCHULTER,BAUCH]},legs:[]},
};
const splitBtns=$$('[data-split-set]',root),dayEl=$('[data-day]',root),rowsEl=$('[data-rows]',root);
const figs=Object.fromEntries($$('[data-fig-img]',root).map((i)=>[i.dataset.figImg,i]));
const viewBtns=$$('[data-view]',root);
let split='ppl',day='legs',view='front';
function draw(){
const S=SPLITS[split],key=S.days ? day:'all';
dayEl.hidden=!S.days;
dayEl.innerHTML=S.days ? S.days.map(([k,t])=>`<button type="button" data-day-set="${k}" aria-pressed="${k === day}">${t}</button>`).join(''):'';
rowsEl.innerHTML=SPLITS[split].rows[key].map((r)=>
`<div class="pl-row"><span class="pl-row__img"><img src="${IMG(r.img)}" alt="" width="360" height="240" loading="lazy"></span>` +
`<span class="pl-row__txt"><span class="pl-row__name">${esc(r.n)}</span><span class="pl-row__muscle">${esc(r.m)}</span></span><span class="pl-row__sets">${esc(r.s)}</span></div>`).join('');
press(splitBtns,splitBtns.find((b)=>b.dataset.splitSet===split));
press(viewBtns,viewBtns.find((b)=>b.dataset.view===view));
const legs=S.legs.includes(key);
const fig=legs ? `${view}-legs`:view;
for(const[k,el]of Object.entries(figs))el.hidden=k!==fig;
}
root.addEventListener('click',(e)=>{
const s=e.target.closest('[data-split-set]'),d=e.target.closest('[data-day-set]'),v=e.target.closest('[data-view]');
if(s){split=s.dataset.splitSet;day=SPLITS[split].def;draw();}
else if(d){day=d.dataset.daySet;draw();}
else if(v){view=v.dataset.view;draw();}
});
draw();
})();
;
(()=>{
'use strict';
const menu=document.getElementById('menu');
if(!menu)return;
const opener=document.querySelector('[data-menu-open]');
const closer=menu.querySelector('[data-menu-close]');
const body=document.body;
const focusables=()=>[...menu.querySelectorAll('a[href], button')];
const rest=()=>[...body.children].filter((el)=>el!==menu&&!['SCRIPT','NOSCRIPT'].includes(el.tagName));
const lock=(on)=>rest().forEach((el)=>{if(on)el.setAttribute('inert','');else el.removeAttribute('inert');});
function open(){
menu.hidden=false;
lock(true);
body.classList.add('menu-open');
opener.setAttribute('aria-expanded','true');
closer.focus();
}
function close(){
menu.hidden=true;
lock(false);
body.classList.remove('menu-open');
opener.setAttribute('aria-expanded','false');
opener.focus();
}
opener.addEventListener('click',open);
closer.addEventListener('click',close);
menu.addEventListener('click',(e)=>{if(e.target.closest('a')){menu.hidden=true;lock(false);body.classList.remove('menu-open');}});
addEventListener('keydown',(e)=>{
if(menu.hidden)return;
if(e.key==='Escape')close();
if(e.key==='Tab'){
const f=focusables(),first=f[0],last=f[f.length - 1];
if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
}
});
matchMedia('(min-width: 900px)').addEventListener('change',(m)=>{if(m.matches&&!menu.hidden){menu.hidden=true;lock(false);body.classList.remove('menu-open');}});
})();
(()=>{
'use strict';
document.querySelectorAll('[data-swipe-start]').forEach((row)=>{
const start=row.querySelector(row.dataset.swipeStart);
if(!start)return;
const center=()=>{
if(row.scrollWidth<=row.clientWidth + 1||getComputedStyle(row).overflowX==='visible')return;
row.scrollLeft=start.offsetLeft -(row.clientWidth - start.offsetWidth)/ 2;
};
center();
addEventListener('load',center,{once:true});
});
})();