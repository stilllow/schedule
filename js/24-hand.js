/* «Удобно в руке» (7.8): нижняя панель вкладок для телефона. Основное под большим пальцем,
   боковое меню открывается кнопкой «Ещё». На ПК панель скрыта. */
(function(){
if(typeof D==='object')Object.assign(D,{'Ещё':'More','Главные разделы':'Main sections'});
const TABS=[['today','Сегодня','home'],['week','Расписание','calendar'],['hw','Задания','tasks']];
const tb=([v,n,i])=>`<button type="button" data-a="tab" data-v="${v}">${ic(i)}<span>${n}</span></button>`;
const html=()=>'<nav id="tabs" aria-label="Главные разделы">'+tb(TABS[0])+tb(TABS[1])+`<button type="button" class="tabadd" data-a="qadd" aria-label="Быстро добавить">${ic('plus')}</button>`+tb(TABS[2])+`<button type="button" data-a="tabmore">${ic('menu')}<span>Ещё</span></button></nav>`;
function ensure(){if(document.getElementById('tabs')||!document.body)return;document.body.insertAdjacentHTML('beforeend',html())}
ACTIONS.tab=t=>{view=t.dataset.v;const n=$('#nav');if(n)n.classList.remove('open');render();try{window.scrollTo({top:0})}catch(e){window.scrollTo(0,0)}};
ACTIONS.tabmore=()=>{const n=$('#nav');if(n)n.classList.add('open')};
function sync(){
 try{ensure();
  const on=!!(me&&P&&!SHARED);document.body.classList.toggle('tabs',on);
  const main=TABS.map(x=>x[0]);
  $$('#tabs button[data-a="tab"],#tabs button[data-a="tabmore"]').forEach(b=>{const a=b.dataset.a==='tab'?b.dataset.v===view:!main.includes(view);b.classList.toggle('on',a);if(a)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})
 }catch(e){}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);sync();return r}}
})();
