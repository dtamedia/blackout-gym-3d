(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const bar=$('[data-fbar]');
if(!bar)return;
const cards=$$('.gcard');
const catSeg=$('.seg',bar);
const edges=()=>{
const max=catSeg.scrollWidth - catSeg.clientWidth;
catSeg.classList.toggle('can-l',catSeg.scrollLeft>4);
catSeg.classList.toggle('no-r',max<=4||catSeg.scrollLeft>=max - 4);
};
catSeg.addEventListener('scroll',edges,{passive:true});
addEventListener('resize',edges);
edges();
const catBtns=$$('[data-cat-set]',bar);
const brandBtn=$('.fbrand__btn',bar),list=$('.fbrand__list',bar),opts=$$('[role="option"]',list);
const label=$('[data-brand-label]',bar);
let cat='alle',brand='';
function apply(){
let n=0;
cards.forEach((c)=>{
const show=(cat==='alle'||c.dataset.cat===cat)&&(!brand||c.dataset.brand===brand);
c.hidden=!show;if(show)n++;
});
catBtns.forEach((b)=>b.setAttribute('aria-pressed',String(b.dataset.catSet===cat)));
opts.forEach((o)=>o.setAttribute('aria-selected',String(o.dataset.brandSet===brand)));
const sel=opts.find((o)=>o.dataset.brandSet===brand);
label.textContent=brand ? sel.textContent:'Marke';
brandBtn.dataset.set=brand ? 'true':'false';
$('[data-empty]').hidden=n>0;
$('[data-status]').textContent=n===1 ? '1 Gerät':`${n} Geräte`;
}
bar.addEventListener('click',(e)=>{
const c=e.target.closest('[data-cat-set]');
if(c){cat=c.dataset.catSet;apply();c.scrollIntoView({inline:'nearest',block:'nearest'});}
});
const isOpen=()=>!list.hidden;
function openList(){
list.hidden=false;brandBtn.setAttribute('aria-expanded','true');
(opts.find((o)=>o.getAttribute('aria-selected')==='true')||opts[0]).focus();
}
function closeList(focusBtn){
list.hidden=true;brandBtn.setAttribute('aria-expanded','false');
if(focusBtn)brandBtn.focus();
}
brandBtn.addEventListener('click',()=>(isOpen()? closeList():openList()));
brandBtn.addEventListener('keydown',(e)=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();if(!isOpen())openList();}});
list.addEventListener('click',(e)=>{
const o=e.target.closest('[role="option"]');
if(o){brand=o.dataset.brandSet;apply();closeList(true);}
});
list.addEventListener('keydown',(e)=>{
const i=opts.indexOf(document.activeElement);
if(e.key==='ArrowDown'){e.preventDefault();opts[Math.min(i + 1,opts.length - 1)].focus();}
else if(e.key==='ArrowUp'){e.preventDefault();opts[Math.max(i - 1,0)].focus();}
else if(e.key==='Home'){e.preventDefault();opts[0].focus();}
else if(e.key==='End'){e.preventDefault();opts[opts.length - 1].focus();}
else if(e.key==='Enter'||e.key===' '){e.preventDefault();document.activeElement.click();}
else if(e.key==='Escape'){e.preventDefault();closeList(true);}
else if(e.key==='Tab')closeList();
});
document.addEventListener('pointerdown',(e)=>{if(isOpen()&&!e.target.closest('.fbrand'))closeList();});
const footer=$('.footer');
if(footer&&'IntersectionObserver' in window){
new IntersectionObserver(([en])=>{
bar.classList.toggle('is-off',en.isIntersecting);
if(en.isIntersecting&&isOpen())closeList();
},{rootMargin:'0px 0px -96px 0px'}).observe(footer);
}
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