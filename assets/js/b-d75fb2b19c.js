(()=>{
'use strict';
const view=document.querySelector('[data-pano]');
if(!view)return;
const track=view.querySelector('[data-track]');
const hot=view.querySelector('[data-hot]'),card=view.querySelector('[data-card]');
const spots=view.querySelector('[data-spots]');
let x=0,dragging=false,moved=0,startX=0,startPos=0,justDragged=false;
const limits=()=>{const w=track.offsetWidth,vw=view.clientWidth;return w>vw ?[vw - w,0]:[(vw - w)/ 2,(vw - w)/ 2];};
function set(v,smooth){
const[lo,hi]=limits();
x=Math.min(hi,Math.max(lo,v));
track.style.transition=smooth ? 'transform .35s cubic-bezier(.32,.72,0,1)':'none';
track.style.transform=`translate3d(${x}px,0,0)`;
}
const center=()=>{const[lo,hi]=limits();set(lo===hi ? lo:(lo + hi)/ 2,false);};
center();
addEventListener('resize',()=>set(x,false));
if(document.fonts)document.fonts.ready.then(()=>set(x,false));
view.addEventListener('pointerdown',(e)=>{
if(e.button!==0||e.target.closest('.rg-card'))return;
dragging=true;moved=0;startX=e.clientX;startPos=x;
view.setPointerCapture(e.pointerId);view.classList.add('is-drag');
});
view.addEventListener('pointermove',(e)=>{
if(!dragging)return;
const dx=e.clientX - startX;moved=Math.max(moved,Math.abs(dx));set(startPos + dx,false);
});
const end=()=>{if(!dragging)return;dragging=false;view.classList.remove('is-drag');justDragged=moved>4;setTimeout(()=>{justDragged=false;},0);};
view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);
view.addEventListener('keydown',(e)=>{
if(e.target!==view)return;
if(e.key==='ArrowLeft'){e.preventDefault();set(x + 120,true);}
else if(e.key==='ArrowRight'){e.preventDefault();set(x - 120,true);}
});
view.addEventListener('wheel',(e)=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();set(x - e.deltaX,false);}},{passive:false});
const spot=card.parentElement,mq=matchMedia('(max-width: 759.98px)');
const place=()=>{(mq.matches ? document.body:spot).appendChild(card);};
place();
mq.addEventListener('change',place);
hot.addEventListener('click',()=>{
if(justDragged)return;
const open=card.hidden;card.hidden=!open;hot.setAttribute('aria-expanded',String(open));
});
const floors=[...document.querySelectorAll('[data-floor]')];
floors.forEach((b)=>b.addEventListener('click',()=>{
floors.forEach((o)=>o.setAttribute('aria-pressed',String(o===b)));
spots.hidden=b.dataset.floor!=='eg';
}));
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