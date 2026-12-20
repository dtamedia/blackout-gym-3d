(()=>{
'use strict';
const root=document.querySelector('[data-pano]');
if(!root)return;
const view=root.querySelector('[data-pano-view]');
const track=root.querySelector('[data-pano-track]');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let x=0,target=0,min=0,raf=0,drag=null,vx=0;
const clamp=(v)=>Math.max(min,Math.min(0,v));
const measure=()=>{
const keep=min ? x / min:0.5;
min=Math.min(0,view.clientWidth - track.offsetWidth);
x=target=clamp(min*keep);
draw();
};
const draw=()=>{track.style.transform=`translate3d(${x.toFixed(2)}px,0,0)`;};
const loop=()=>{
raf=0;
if(drag)return;
const d=target - x;
if(Math.abs(d)<.3||reduce.matches){x=target;draw();return;}
x +=d*.14;draw();raf=requestAnimationFrame(loop);
};
const go=(t)=>{target=clamp(t);if(!raf)raf=requestAnimationFrame(loop);};
view.addEventListener('pointerdown',(e)=>{
if(e.button>0||e.target.closest('a, button'))return;
drag={id:e.pointerId,x0:e.clientX,p0:x,last:e.clientX,t:performance.now()};
vx=0;view.setPointerCapture(e.pointerId);view.classList.add('is-drag');
});
view.addEventListener('pointermove',(e)=>{
if(!drag||e.pointerId!==drag.id)return;
const now=performance.now();
vx=(e.clientX - drag.last)/ Math.max(1,now - drag.t);drag.last=e.clientX;drag.t=now;
x=target=clamp(drag.p0 + e.clientX - drag.x0);draw();
});
const end=(e)=>{
if(!drag||e.pointerId!==drag.id)return;
drag=null;view.classList.remove('is-drag');
if(!reduce.matches)go(x + vx*220);
};
view.addEventListener('pointerup',end);
view.addEventListener('pointercancel',end);
view.addEventListener('keydown',(e)=>{
const step=Math.max(80,view.clientWidth*.2);
if(e.key==='ArrowLeft'){e.preventDefault();go(target + step);}
else if(e.key==='ArrowRight'){e.preventDefault();go(target - step);}
else if(e.key==='Home'){e.preventDefault();go(0);}
else if(e.key==='End'){e.preventDefault();go(min);}
});
addEventListener('resize',measure);
measure();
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