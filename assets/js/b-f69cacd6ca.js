(()=>{
'use strict';
const ticket=document.querySelector('[data-ticket]');
if(ticket){
const btns=[...ticket.querySelectorAll('[data-ticket-set]')];
const TICKET={1:['Tageskarte','15 €'],10:['10er-Karte','120 €']};
btns.forEach((b)=>b.addEventListener('click',()=>{
const[t,p]=TICKET[b.dataset.ticketSet];
ticket.querySelector('[data-ticket-title]').textContent=t;
ticket.querySelector('[data-ticket-price]').textContent=p;
btns.forEach((x)=>x.setAttribute('aria-pressed',String(x===b)));
}));
}
const form=document.querySelector('[data-member-form]');
if(form)form.addEventListener('submit',(e)=>{e.preventDefault();form.reportValidity();});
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