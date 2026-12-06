/* Жесты (7.9), только для сенсорных экранов. Всё, что есть жестом, есть и кнопкой.
   - «Сегодня»: свайп по пустому месту листает дни, «Расписание»: переключает «над/под чертой»;
   - меню справа: открывается свайпом от правого края, закрывается свайпом вправо;
   - окно-лист закрывается свайпом вниз. */
(function(){
const touch=()=>!!(window.matchMedia&&matchMedia('(hover:none)').matches);
const hScroll=el=>{for(;el&&el!==document.body;el=el.parentElement){try{const o=getComputedStyle(el).overflowX;if((o==='auto'||o==='scroll')&&el.scrollWidth>el.clientWidth+2)return true}catch(e){}}return false};
const slide=dir=>{const a=document.getElementById('app');if(!a)return;a.classList.remove('slL','slR');void a.offsetWidth;a.classList.add(dir>0?'slL':'slR');setTimeout(()=>a.classList.remove('slL','slR'),380)};
let g=null;
document.addEventListener('touchstart',e=>{
 g=null;if(!touch()||e.touches.length!==1)return;
 const t=e.touches[0],nav=document.getElementById('nav'),dlg=document.querySelector('dialog[open]'),W=window.innerWidth;
 const base={x:t.clientX,y:t.clientY,t:Date.now(),el:e.target};
 if(dlg){
  if(e.target.closest&&e.target.closest('input,select,textarea,.dl'))return;
  if(W<=600&&dlg.scrollTop<=0)g={...base,k:'sheet',dlg,dy:0,on:false};return}
 if(nav&&nav.classList.contains('open')){g={...base,k:'navclose'};return}
 if(document.body.classList.contains('tabs')&&t.clientX>=W-24){g={...base,k:'navopen'};return}
 if(window.__swiping)return;
 if(e.target.closest&&e.target.closest('#app .card.l,#app .ncard,input,select,textarea,#tabs,#qfab'))return;
 if(typeof view==='undefined'||!['today','week'].includes(view)||hScroll(e.target))return;
 g={...base,k:'page'}},{passive:true});
document.addEventListener('touchmove',e=>{
 if(g&&e.touches[0]){g.lx=e.touches[0].clientX;g.ly=e.touches[0].clientY}
 if(!g||g.k!=='sheet')return;const t=e.touches[0],dy=t.clientY-g.y,dx=t.clientX-g.x;
 if(!g.on){if(dy>12&&dy>Math.abs(dx)*1.5)g.on=true;else if(Math.abs(dx)>12||dy<-8){g=null;return}else return}
 if(e.cancelable)e.preventDefault();g.dy=Math.max(0,dy);g.dlg.style.transition='none';g.dlg.style.transform='translateY('+g.dy+'px)'},{passive:false});
document.addEventListener('touchend',e=>{
 if(!g)return;const k=g.k,t=e.changedTouches[0]||{},ex=g.lx!==undefined?g.lx:t.clientX,ey=g.ly!==undefined?g.ly:t.clientY,dx=ex-g.x,dy=ey-g.y,fast=Date.now()-g.t<850;const gg=g;g=null;
 if(k==='sheet'){const d=gg.dlg;d.style.transition='transform .22s ease';if(gg.on&&gg.dy>110){d.style.transform='translateY(100%)';setTimeout(()=>{try{d.close()}catch(_){}d.style.transform='';d.style.transition=''},200)}else{d.style.transform='';setTimeout(()=>{d.style.transition=''},240)}return}
 if(Math.abs(dy)>Math.abs(dx)*.7)return;
 const nav=document.getElementById('nav');
 if(k==='navopen'&&dx<-50&&fast){nav&&nav.classList.add('open');return}
 if(k==='navclose'&&dx>60&&fast){nav&&nav.classList.remove('open');return}
 if(k==='page'&&Math.abs(dx)>70&&fast){
  const dir=dx<0?1:-1;
  if(view==='today'&&typeof cur!=='undefined'){cur=new Date(cur.getFullYear(),cur.getMonth(),cur.getDate()+dir);render();slide(dir)}
  else if(view==='week'&&P&&P.cyc){const nx=dir>0?'down':'up';if(wsel!==nx){wsel=nx;render();slide(dir)}}}
},{passive:true});
document.addEventListener('touchcancel',()=>{if(g&&g.k==='sheet'){g.dlg.style.transform='';g.dlg.style.transition=''}g=null},{passive:true});
})();
