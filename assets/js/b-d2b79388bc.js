(()=>{
'use strict';
gsap.registerPlugin(CustomEase);
CustomEase.create('reveal','M0,0 C0.625,0.05 0,1 1,1');
const FONTS={montserrat:{family:'Montserrat',weight:900,ls:-0.02}};
const WORD='BLACKOUT';
const IMG={
dunkel:'/assets/img/hero-start.webp',hell:'/assets/img/hero-k4.webp',
k1:'/assets/img/hero-k1.webp',k2:'/assets/img/hero-k2.webp',k3:'/assets/img/hero-k3.webp',logo:'/assets/img/logo.webp',
};
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;
const stage=$('[data-stage]'),hero=$('[data-hero]');
const host=$('[data-loader]'),proto=$('[data-proto]');
const wmRow=$('[data-wm-row]');
const shade=$('[data-shade]');
const reveals=$$('[data-reveal]');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const params=new URLSearchParams(location.search);
const state={
loader:Math.min(3,Math.max(1,parseInt(params.get('loader'),10)||1)),
font:'montserrat',
};
let pendingT=params.get('t');
if(params.get('ui')!=='1')proto.hidden=true;
function syncUrl(){
const u=new URL(location.href);
u.searchParams.set('loader',state.loader);
u.searchParams.delete('t');
history.replaceState(null,'',u);
}
function syncBar(){
$$('[data-set]').forEach(b=>b.setAttribute('aria-pressed',String(state[b.dataset.set]===b.dataset.v)));
}
wmRow.innerHTML=[...WORD].map(c=>`<span class="wm__l" data-letter>${c}</span>`).join('');
const letters=()=>$$('[data-letter]',wmRow);
const cx=document.createElement('canvas').getContext('2d');
function measure(key,text,lh){
const f=FONTS[key];
cx.font=`${f.weight} 100px "${f.family}"`;
cx.letterSpacing='0px';
const ms=[...text].map(c=>cx.measureText(c));
const pos=[];let x=0;
ms.forEach(m=>{pos.push(x);x +=m.width + f.ls*100;});
const B=cx.measureText('B');
const A=B.fontBoundingBoxAscent,D=B.fontBoundingBoxDescent;
const inkL=-ms[0].actualBoundingBoxLeft;
const inkR=pos[pos.length - 1]+ ms[ms.length - 1].actualBoundingBoxRight;
return{
pos,inkL,inkW:inkR - inkL,
cap:B.actualBoundingBoxAscent,
lineH:lh*100,
baselineTop:(lh*100 -(A + D))/ 2 + A,
};
}
function fitWordmark(){
const f=FONTS[state.font];
const m=parseFloat(getComputedStyle(root).getPropertyValue('--margin'))||64;
const target=stage.clientWidth - 2*m;
const k=target / measure(state.font,WORD,.8).inkW;
const mt=measure(state.font,WORD,.8);
const fs=100*k;
const s=root.style;
s.setProperty('--wm-family',`'${f.family}', sans-serif`);
s.setProperty('--wm-weight',f.weight);
s.setProperty('--wm-ls',f.ls + 'em');
s.setProperty('--wm-fs',fs + 'px');
s.setProperty('--wm-ml',(-mt.inkL*k)+ 'px');
s.setProperty('--wm-cap',(mt.cap*k)+ 'px');
s.setProperty('--wm-d',((mt.lineH - mt.baselineTop)*k)+ 'px');
}
function stemOf(key,ch){
const f=FONTS[key],S=200;
const c=document.createElement('canvas');c.width=S*2;c.height=S*2;
const g=c.getContext('2d',{willReadFrequently:true});
g.font=`${f.weight} ${S}px "${f.family}"`;g.textBaseline='alphabetic';g.fillStyle='#000';
const ox=S*.5,oy=S*1.4;
g.fillText(ch,ox,oy);
const m=g.measureText(ch);
const top=Math.ceil(oy - m.actualBoundingBoxAscent)+ 2,bot=Math.floor(oy + m.actualBoundingBoxDescent)- 2;
const data=g.getImageData(0,0,c.width,c.height).data;
const x0=Math.floor(ox - m.actualBoundingBoxLeft),x1=Math.ceil(ox + m.actualBoundingBoxRight);
for(const need of[.97,.85]){
let run=null;
for(let x=x0;x<=x1;x++){
let n=0;
for(let y=top;y<=bot;y++)if(data[(y*c.width + x)*4 + 3]>127)n++;
const full=n /(bot - top + 1)>=need;
if(full&&!run)run={a:x,b:x};
else if(full&&run)run.b=x;
else if(!full&&run)break;
}
if(run)return{center:((run.a + run.b + 1)/ 2 - ox)/ S,width:(run.b - run.a + 1)/ S};
}
return{center:.15,width:.18};
}
async function ready(){
const loaded=Promise.resolve();
const fonts=Promise.all([
...Object.values(FONTS).map(f=>document.fonts.load(`${f.weight} 100px "${f.family}"`,WORD)),
document.fonts.load('500 15px Geist'),document.fonts.load('600 15px Geist'),document.fonts.load('800 56px Montserrat'),
]).then(()=>document.fonts.ready).catch(()=>{});
const imgs=Promise.all(Object.values(IMG).map(src=>{
const i=new Image();i.src=src;return i.decode().catch(()=>{});
}));
if(videoOk){
const off=()=>{videoOk=false;};
video.addEventListener('error',off,{once:true});
const last=video.querySelector('source:last-of-type');
if(last)last.addEventListener('error',off,{once:true});
video.preload='auto';video.load();
}
fonts.then(()=>fitWordmark());
const left=Math.max(0,START_BUDGET - performance.now());
await Promise.race([Promise.all([loaded,fonts,imgs]),new Promise(r=>setTimeout(r,left))]);
}
const video=$('[data-hero-video]');
const conn=navigator.connection||{};
const lean=reduce||conn.saveData===true||/(^|slow-)2g$/.test(conn.effectiveType||'');
let videoOk=!!video&&!lean;
let early=false;
const START_BUDGET=500;
let loaderOver=false;
if(video&&videoOk)video.addEventListener('loadeddata',()=>{if(loaderOver&&video.paused)lateStart();});
function lateStart(){if(videoOk&&!reduce)video.play().then(()=>video.classList.add('is-playing')).catch(()=>{});}
const videoHome=video&&video.parentNode,videoNext=video&&video.nextSibling;
let inTile=false;
function startVideoEarly(holder,before){
early=false;
if(!videoOk||reduce)return;
holder.insertBefore(video,before);inTile=true;
const go=()=>{
if(!inTile||!videoOk)return;
video.currentTime=0;
video.play().then(()=>{early=true;video.classList.add('is-playing');}).catch(()=>{});
};
if(video.readyState>=2)go();else video.addEventListener('loadeddata',go,{once:true});
}
function videoBack(){
if(!inTile)return;
inTile=false;
videoHome.insertBefore(video,videoNext);
if(early&&video.paused)video.play().catch(()=>{});
}
function startVideo(){
if(!videoOk||video.readyState<2||reduce)return;
if(early&&!video.paused){video.classList.add('is-playing');return;}
video.currentTime=0;
video.play().then(()=>video.classList.add('is-playing')).catch(()=>{});
}
function heroIn(){
const tl=gsap.timeline();
tl.to(letters(),{yPercent:0,duration:1,ease:'expo.out',stagger:.04},0)
.to(reveals,{opacity:1,duration:.4,ease:'power1.out'},'>-0.2');
return tl;
}
function resetHero(){
gsap.set([stage,hero,shade,$('[data-hero-media]'),...reveals,...letters()],{clearProps:'all'});
gsap.set(letters(),{yPercent:140});
gsap.set(reveals,{opacity:0});
}
let tl=null,finished=true,frozen=false;
function finish(){
if(finished)return;
finished=true;loaderOver=true;
videoBack();
host.replaceChildren();host.hidden=true;
gsap.set([stage,hero,shade,$('[data-hero-media]'),...reveals,...letters()],{clearProps:'all'});
document.body.classList.remove('is-loading');
startVideo();
}
function buildStripes(){
const srcs=[IMG.k1,IMG.hell,IMG.dunkel,IMG.k2,IMG.k3];
const group=(cls,main)=>`<div class="l1__group ${cls}">${srcs.map((s, i) =>
      `<div class="l1__single" data-l1-single><div class="l1__media${main && i === 2 ? ' is-center' : ''}"${main ? ' data-l1-media' : ''}><img src="${s}" alt="">${main && i === 2 ? '<span class="l1__dim" data-l1-dim></span>' : ''}</div></div>`).join('')}</div>`;
host.innerHTML=`<div class="l1"><div class="l1__wrap">
        <div class="l1__groups">${group('is-dup', false)}${group('is-main', true)}</div>
        <div class="l1__edge l1__edge--l" data-l1-edge></div><div class="l1__edge l1__edge--r" data-l1-edge></div>
      </div></div>`;
const singles=$$('[data-l1-single]',host),media=$$('[data-l1-media]',host);
const center=media[2],outerImgs=media.filter(m=>m!==center).map(m=>$('img',m));
const dim=$('[data-l1-dim]',host),edges=$$('[data-l1-edge]',host);
startVideoEarly(center,dim);
const t=gsap.timeline({defaults:{ease:'expo.inOut'},onComplete:finish});
t.fromTo(singles,{xPercent:500},{xPercent:-500,duration:2,stagger:.05},0);
t.addLabel('shrink','-=0.1');
t.to(outerImgs,{scale:.5,duration:1.6,stagger:{each:.05,from:'edges',ease:'none'}},'shrink');
t.addLabel('grow','shrink+=0.25');
t.to(center,{borderRadius:0,duration:.5,ease:'power4.inOut'},'grow+=0.6');
t.to(edges,{opacity:0,duration:.4,ease:'none'},'grow+=0.3');
t.to(media,{width:()=>stage.offsetWidth,height:()=>stage.offsetHeight,duration:1.6},'grow');
t.to(dim,{opacity:1,duration:.5,ease:'none'},'grow+=1.05');
t.add(heroIn(),'grow+=0.85');
t.call(()=>{videoBack();host.replaceChildren();},null,'grow+=1.6');
return t;
}
function buildCards(){
const srcs=[IMG.dunkel,IMG.k1,IMG.k2,IMG.k3,IMG.hell];
host.innerHTML=`<div class="l2">
      <div class="l2__bg" data-l2-bg></div>
      <div class="l2__cards">${srcs.map((s, i) =>
        `<div class="l2__card" data-l2-card style="z-index:${srcs.length - i}"><img src="${s}" alt=""></div>`).join('')}</div>
      <img class="l2__logo" data-l2-logo src="${IMG.logo}" alt=""></div>`;
const cards=$$('[data-l2-card]',host),bg=$('[data-l2-bg]',host),logo=$('[data-l2-logo]',host);
const n=cards.length;
const ROT=[-10,10,-15,10,20],XP=[-5,7.5,10,5,-10];
const step=.75 /(n - 1);
const T=2.3;
const shiftDur=1;
gsap.set(cards,{opacity:0,scale:.5,yPercent:0});
gsap.set(hero,{yPercent:-25,scale:1.1});
const t=gsap.timeline({onComplete:finish});
t.to(cards,{opacity:1,duration:.3,ease:'none',stagger:-.05},.5);
t.to(cards,{scale:i=>1 - .1*i,yPercent:i=>-7.5*i,duration:1.5,ease:'elastic.out(1,0.7)',stagger:-.05},.5);
cards.forEach((c,i)=>t.to(c,{
y:()=>innerHeight,xPercent:XP[i],rotate:ROT[i],duration:.8,ease:'power4.in',
},T + i*step));
const sine=x=>-(Math.cos(Math.PI*x)- 1)/ 2;
const proxy={t:0};
const place=()=>cards.forEach((c,j)=>{
let slot=j;
for(let k=0;k<j;k++)slot -=sine(Math.min(1,Math.max(0,(proxy.t - k*step)/ shiftDur)));
gsap.set(c,{scale:1 - .1*slot,yPercent:-7.5*slot});
});
const span=(n - 1)*step + shiftDur;
t.to(proxy,{t:span,duration:span,ease:'none',onUpdate:place},T);
const R=T +(n - 1)*step + .8 - .6;
t.to(bg,{yPercent:100,duration:1.5,ease:'reveal'},R);
t.to(hero,{yPercent:0,scale:1,duration:1.5,ease:'reveal'},R);
t.to(logo,{y:()=>innerHeight*.3,duration:.8,ease:'power3.in'},R);
t.add(heroIn(),R + .9);
t.call(()=>{host.replaceChildren();},null,R + 1.5);
return t;
}
function buildMask(){
const vw=stage.offsetWidth,vh=stage.offsetHeight;
const m=measure(state.font,WORD,1);
const k=(vw*.8)/ m.inkW,fs=100*k;
const stem=stemOf(state.font,'K');
const left=(vw - m.inkW*k)/ 2 - m.inkL*k;
const top=vh / 2 -(m.baselineTop - m.cap / 2)*k;
const KI=WORD.indexOf('K');
const ox=m.pos[KI]*k + stem.center*fs,oy=(m.baselineTop - m.cap / 2)*k;
const dx=vw / 2 -(left + ox),dy=vh / 2 -(top + oy);
const s=Math.max(vw /(stem.width*fs),vh /(m.cap*k))*1.25;
host.innerHTML=`<div class="l3" data-l3>
        <div class="l3__word" data-l3-word style="left:${left}px;top:${top}px;font-size:${fs}px">${[...WORD].map(c => `<span data-l3-letter>${c}</span>`).join('')}</div>
      </div>
      <div class="l3__ui"><div class="l3__count" style="top:${top + m.baselineTop * k + 36}px" data-l3-count><span>0</span></div></div>`;
const layer=$('[data-l3]',host),word=$('[data-l3-word]',host);
const lets=$$('[data-l3-letter]',host),count=$('[data-l3-count]',host),num=$('span',count);
gsap.set(lets,{opacity:0});
gsap.set(shade,{opacity:0});
gsap.set(word,{transformOrigin:`${ox}px ${oy}px`});
const heroMedia=$('[data-hero-media]');
gsap.set(heroMedia,{filter:'brightness(2.4) contrast(1.1)'});
const t=gsap.timeline({onComplete:finish});
const v={n:0};
t.to(lets,{opacity:1,duration:.6,ease:'power2.out',stagger:.05},.2);
t.to(v,{n:100,duration:1.45,ease:'power1.inOut',onUpdate:()=>{num.textContent=Math.round(v.n);}},0);
t.addLabel('zoom',1.65);
t.to(count,{opacity:0,duration:.3,ease:'power1.in'},'zoom');
t.to(word,{scale:s,x:dx,y:dy,duration:1.6,ease:'expo.inOut'},'zoom');
t.to(shade,{opacity:1,duration:1,ease:'power1.inOut'},'zoom+=0.6');
t.to(heroMedia,{filter:'brightness(1) contrast(1)',duration:1.1,ease:'power1.inOut',clearProps:'filter'},'zoom+=0.5');
t.to(layer,{opacity:0,duration:.2,ease:'none'},'zoom+=1.4');
t.add(heroIn(),'zoom+=1.35');
t.call(()=>{host.replaceChildren();},null,'zoom+=1.6');
return t;
}
async function play(){
if(tl)tl.kill();
tl=null;finished=false;frozen=false;loaderOver=false;
videoBack();
host.hidden=false;
document.body.classList.add('is-loading');
host.innerHTML='<div class="l0"></div>';
resetHero();
fitWordmark();
if(reduce){
host.replaceChildren();
gsap.set(stage,{opacity:0});
gsap.set(reveals,{opacity:1});gsap.set(letters(),{yPercent:0});
tl=gsap.timeline({onComplete:finish}).to(stage,{opacity:1,duration:.3,ease:'none'});
return;
}
const t=state.loader===1 ? buildStripes():state.loader===2 ? buildCards():buildMask();
tl=t;
console.log('LOADER',state.loader,'dauer',t.duration());
if(pendingT!==null){
frozen=true;
t.pause();
if(pendingT==='end')t.progress(1,false);
else t.time(Math.max(0,parseFloat(pendingT)||0),false);
pendingT=null;
}
}
function skip(e){
if(!tl||finished||frozen)return;
if(e.target.closest&&e.target.closest('[data-proto]'))return;
tl.progress(1,false);
finish();
}
addEventListener('pointerdown',skip);
addEventListener('keydown',skip);
proto.addEventListener('click',e=>{
const b=e.target.closest('button');if(!b)return;
if(b.dataset.set){
state[b.dataset.set]=b.dataset.set==='loader' ? +b.dataset.v:b.dataset.v;
syncUrl();syncBar();
}
pendingT=null;
play();
});
if(video&&'IntersectionObserver' in window){
let inView=true;
const sync=()=>{
if(!loaderOver||!videoOk||reduce||!video.classList.contains('is-playing'))return;
if(inView&&!document.hidden){if(video.paused)video.play().catch(()=>{});}
else if(!video.paused)video.pause();
};
new IntersectionObserver(e=>{inView=e[e.length - 1].isIntersecting;sync();}).observe(stage);
document.addEventListener('visibilitychange',sync);
}
let raf=0;
addEventListener('resize',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(fitWordmark);});
syncBar();
fitWordmark();
ready().then(()=>{fitWordmark();play();});
})();
;
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=(s)=>String(s).replace(/[&<>"]/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const press=(btns,on)=>btns.forEach((b)=>b.setAttribute('aria-pressed',String(b===on)));
const IMG=(n)=>`/assets/img/${n}.webp`;
const ticket=$('[data-ticket]');
if(ticket){
const btns=$$('[data-ticket-set]',ticket);
const TICKET={1:['Tageskarte','15 €'],10:['10er-Karte','120 €']};
btns.forEach((b)=>b.addEventListener('click',()=>{
const[t,p]=TICKET[b.dataset.ticketSet];
$('[data-ticket-title]',ticket).textContent=t;
$('[data-ticket-price]',ticket).textContent=p;
press(btns,b);
}));
}
const tour=$('[data-tour]');
if(tour){
const floors=$$('[data-floor]',tour);
floors.forEach((b)=>b.addEventListener('click',()=>press(floors,b)));
const fs=$('[data-fullscreen]',tour);
fs.addEventListener('click',()=>{
if(document.fullscreenElement)document.exitFullscreen();
else if(tour.requestFullscreen)tour.requestFullscreen().catch(()=>{});
});
if(!tour.requestFullscreen)fs.hidden=true;
}
const root=$('[data-muscles]');
if(root){
const MUSCLES={
quadrizeps:'Quadrizeps',brust:'Brust',schulter:'Schulter',bizeps:'Bizeps',bauch:'Bauch',waden:'Waden',
trizeps:'Trizeps',latissimus:'Latissimus',gesaess:'Gesäß',beinbeuger:'Beinbeuger',
};
const POINTS={
front:[
['quadrizeps',220.8,366.6],['quadrizeps',299.7,366],['schulter',197.2,175],['schulter',324.6,174.6],
['bauch',261.6,248.1],['bizeps',195.7,209.8],['bizeps',329.1,208.5],['waden',213,455],['waden',306,455],
['brust',233,191.7],['brust',288.1,192.3],
],
back:[
['schulter',189.5,172.6],['schulter',328.7,173.9],['trizeps',193.5,212],['trizeps',324.2,211.7],
['latissimus',228.5,241.2],['latissimus',287.8,242.1],['gesaess',230.2,308.4],['gesaess',285.7,305.7],
['beinbeuger',223.2,382],['beinbeuger',294.9,384.3],['waden',206.4,481.3],['waden',308.9,482],
],
};
const LOGO={gym80:['logo-gym80.webp','gym80',53,24],panatta:['logo-panatta.webp','Panatta',79,20],gymleco:['logo-gymleco.webp','Gymleco',76,20],eleiko:['logo-eleiko.svg','Eleiko',71,13]};
const DEVICES={
quadrizeps:[
{n:'Beinstrecker',img:'karte-beinstrecker',alt:'Beinstrecker mit Figur',brand:'gym80',href:'/geraete/beinstrecker/'},
{n:'Beinpresse',brand:'panatta'},{n:'Hackenschmidt',brand:'gymleco'},{n:'Kniebeugeständer',brand:'eleiko'},
],
beinbeuger:[{n:'Beinbeuger',img:'geraet-beinbeuger'}],
gesaess:[{n:'Hip Thrust',img:'geraet-gesaess'}],
waden:[{n:'Wadenmaschine',img:'geraet-waden'}],
brust:[{n:'Brustpresse',img:'geraet-brust'},{n:'Butterfly',img:'geraet-brust-2'}],
latissimus:[{n:'Latzug',img:'geraet-latissimus'}],
schulter:[{n:'Schulterpresse',img:'geraet-schulter'}],
bizeps:[{n:'Bizepsmaschine',img:'geraet-bizeps'}],
trizeps:[{n:'Trizepsmaschine',img:'geraet-trizeps'}],
bauch:[{n:'Bauchmaschine',img:'geraet-bauch'}],
};
const figs=Object.fromEntries($$('[data-fig]',root).map((i)=>[i.dataset.fig,i]));
const dots={front:$('[data-dots="front"]',root),back:$('[data-dots="back"]',root)};
const viewBtns=$$('[data-view]',root);
const cardsEl=$('[data-cards]',root);
let view='front',muscle='quadrizeps';
for(const v of['front','back']){
dots[v].innerHTML=POINTS[v].map(([k,x,y])=>
`<button type="button" class="pt" data-m="${k}" aria-pressed="false" aria-label="${esc(MUSCLES[k])}" style="left:${(x / 5.2).toFixed(3)}%;top:${(y / 6.8).toFixed(3)}%"></button>`).join('');
}
function renderCards(){
const list=DEVICES[muscle]||[];
cardsEl.dataset.count=list.length;
cardsEl.innerHTML=list.map((d)=>{
const L=d.brand&&LOGO[d.brand];
const logo=L ? `<img class="l-${d.brand}" src="/assets/img/${L[0]}" alt="${L[1]}" width="${L[2]}" height="${L[3]}">`:'';
const pic=d.img ? `<img src="${IMG(d.img)}" alt="${esc(d.alt || '')}" width="708" height="422" loading="lazy">`:'';
return `<a class="dcard" href="${d.href || '/geraete/'}"><div class="dcard__img">${pic}</div><div class="dcard__text"><span class="titel">${esc(d.n)}</span>${logo}</div></a>`;
}).join('');
}
function update(rerender=true){
const name=MUSCLES[muscle];
const fig=view==='front' ?(muscle==='quadrizeps' ? 'front-quadrizeps':'front'):(muscle==='beinbeuger' ? 'back-beinbeuger':'back');
for(const[k,el]of Object.entries(figs))el.hidden=k!==fig;
dots.front.hidden=view!=='front';dots.back.hidden=view!=='back';
$$('.pt',root).forEach((b)=>b.setAttribute('aria-pressed',String(b.dataset.m===muscle)));
press(viewBtns,viewBtns.find((b)=>b.dataset.view===view));
$('[data-chip]',root).textContent=name;
$('[data-sel-title]',root).textContent=`Geräte für ${name}`;
$('[data-sel-all-text]',root).textContent=`Alle Geräte für ${name}`;
if(rerender)renderCards();
}
root.addEventListener('click',(e)=>{
const pt=e.target.closest('.pt');
if(pt){if(pt.dataset.m!==muscle){muscle=pt.dataset.m;update();}return;}
const vb=e.target.closest('[data-view]');
if(vb&&vb.dataset.view!==view){
view=vb.dataset.view;
if(!POINTS[view].some((p)=>p[0]===muscle))muscle=view==='front' ? 'quadrizeps':'beinbeuger';
update();
}
});
update(false);
}
const plans=$('[data-plans]');
if(plans){
const R=(n,m,s,img)=>({n,m,s,img});
const BRUST=R('Brustpresse','Brust','4 × 10','geraet-brust'),SCHULTER=R('Schulterpresse','Schulter','3 × 12','geraet-schulter');
const BFLY=R('Butterfly','Brust','3 × 12','geraet-brust-2'),TRIZ=R('Trizepsmaschine','Trizeps','3 × 12','geraet-trizeps');
const LAT=R('Latzug','Latissimus','4 × 10','geraet-latissimus'),BIZ=R('Bizepsmaschine','Bizeps','3 × 12','geraet-bizeps');
const LEGS=[
R('Beinstrecker','Quadrizeps','3 × 12','plan-beinstrecker'),R('Beinpresse','Quadrizeps, Gesäß','4 × 10','plan-beinpresse'),
R('Hackenschmidt','Quadrizeps, Gesäß','3 × 10','plan-hackenschmidt'),R('Beinbeuger','Beinbeuger','3 × 12','plan-beinbeuger'),
R('Wadenheben','Waden','4 × 15','plan-wadenheben'),
];
const SPLITS={
ppl:{days:[['push','Push'],['pull','Pull'],['legs','Legs']],def:'legs',rows:{push:[BRUST,SCHULTER,BFLY,TRIZ],pull:[LAT,BIZ],legs:LEGS}},
ul:{days:[['upper','Upper'],['lower','Lower']],def:'lower',rows:{upper:[BRUST,LAT,SCHULTER,BIZ,TRIZ],lower:LEGS}},
fb:{days:null,rows:{all:[LEGS[1],BRUST,LAT,SCHULTER,R('Bauchmaschine','Bauch','3 × 15','geraet-bauch')]}},
};
const splitBtns=$$('[data-split-set]',plans),dayEl=$('[data-day]',plans),rowsEl=$('[data-rows]');
let split='ppl',day='legs';
function draw(){
const S=SPLITS[split];
dayEl.hidden=!S.days;
dayEl.innerHTML=S.days ? S.days.map(([k,t])=>`<button type="button" data-day-set="${k}" aria-pressed="${k === day}">${t}</button>`).join(''):'';
const list=S.rows[S.days ? day:'all'];
rowsEl.innerHTML=list.map((r,i)=>`<div class="row"><span class="row__nr kleintext">${String(i + 1).padStart(2, '0')}</span>` +
`<span class="row__img"><img src="${IMG(r.img)}" alt="" width="168" height="112" loading="lazy"></span>` +
`<span class="row__txt"><span class="titel">${esc(r.n)}</span><span class="small">${esc(r.m)}</span></span><span class="row__sets kleintext">${esc(r.s)}</span></div>`).join('');
press(splitBtns,splitBtns.find((b)=>b.dataset.splitSet===split));
}
plans.addEventListener('click',(e)=>{
const s=e.target.closest('[data-split-set]'),d=e.target.closest('[data-day-set]');
if(s){split=s.dataset.splitSet;day=SPLITS[split].def;draw();}
else if(d){day=d.dataset.daySet;draw();}
});
draw();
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