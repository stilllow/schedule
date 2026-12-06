/* Удобство и внешний вид (7.5): карточка «Сейчас», быстрое добавление, свайпы,
   печать расписания, плавная смена темы, подсветка текущего дня */
(function(){
const pad2=n=>String(n).padStart(2,'0');
const mn=t=>{const [h,m]=String(t).split(':').map(Number);return h*60+m};
const fromMin=x=>pad2(Math.floor(x/60))+':'+pad2(x%60);
const dur=m=>m>=60?Math.floor(m/60)+' ч'+(m%60?' '+m%60+' мин':''):m+' мин';
const REDUCE=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);

/* переводы новых строк */
if(typeof D==='object'){Object.assign(D,{
 'Сейчас идёт пара':'In progress','Следующая пара':'Next class','Пары на сегодня закончились':'No more classes today',
 'Сегодня пар нет':'No classes today','Ближайшее задание':'Next task','Быстро добавить':'Quick add',
 'Занятие':'Class','Задание':'Task','Добавить':'Add','Печать':'Print',
 'Примеры: «вт 2 пара матан 301», «завтра 9:00-10:30 физика а.212», «дз физика пятница».':'Examples: “Tue 2nd pair math 301”, “tomorrow 9:00-10:30 physics a.212”, “hw physics friday”.',
 'Печать расписания':'Print schedule','Свайп влево: отмена или замена':'Swipe left: cancel or replace',
 'Готово':'Done','Был':'Attended','Замена':'Replace',
 'Напишите, что добавить: например, «пн 10:20 физика 301».':'Type what to add, e.g. “Mon 10:20 physics 301”.',
 'Укажите день: пн, вт… или «завтра».':'Specify a day: Mon, Tue… or “tomorrow”.',
 'Укажите время: «10:20» или «2 пара».':'Specify a time: “10:20” or “2nd pair”.',
 'Укажите название предмета.':'Specify the subject name.','Укажите, что нужно сделать.':'Specify what to do.',
 'В воскресенье занятий нет.':'There are no classes on Sunday.','Суббота выходная: занятие не добавить.':'Saturday is a day off: cannot add a class.',
 'Конец должен быть позже начала.':'End must be later than start.','Время указано неверно.':'The time is invalid.',
 'Галерея':'Gallery','Пароль: минимум 8 символов':'Password: at least 8 characters','Пароль слишком короткий (минимум 8 символов)':'Password is too short (at least 8 characters)','Занятие добавлено':'Class added','Задание добавлено':'Task added'})}
if(typeof PAT!=='undefined'){PAT.push(
 [/^Осталось (.+)$/,(m,x)=>'Left: '+T1(x)],
 [/^Просрочено заданий: (\d+)$/,'Overdue tasks: $1'],
 [/^Привязано: (.+)$/,'Linked: $1'],[/^Срок: (.+)$/,(m,x)=>'Due: '+T1(x)])}

if(typeof D==='object')Object.entries({'Вернуть':'Undo','Закрепить':'Pin','Открепить':'Unpin','Изменить':'Edit','Готово':'Done','Был':'Attended','Замена':'Replace'}).forEach(([k,v])=>{if(!D[k])D[k]=v});

/* ---------- карточка «Сейчас» на экране «Сегодня» ---------- */
function heroHTML(){
 if(!P||!me)return'';
 const now=new Date();if(dayInfo(now))return'';
 const tm=hm(now),td=ymd(now),t=lessonsOn(now).filter(l=>!l.cancel);
 const cu=t.find(l=>l.start<=tm&&l.end>tm),nx=t.find(l=>l.start>tm);
 const lim=ymd(new Date(now.getTime()+3*864e5)),open=HW.filter(h=>!h.done);
 const hw=open.filter(h=>h.due_date>=td&&h.due_date<=lim).sort((a,b)=>a.due_date.localeCompare(b.due_date))[0];
 const od=open.filter(h=>h.due_date<td).length;
 let main='',c='var(--ac)';
 if(cu){c=col(cu);const tot=Math.max(1,mn(cu.end)-mn(cu.start)),left=mn(cu.end)-mn(tm),pc=Math.max(0,Math.min(100,100-left/tot*100));
  main=`<div class="n2k">Сейчас идёт пара</div><b>${esc(cu.subject)}</b><span>${[cu.room&&'ауд. '+cu.room,'до '+cu.end].filter(Boolean).map(esc).join(' · ')}</span><div class="n2p"><i style="width:${pc.toFixed(1)}%"></i></div><small>Осталось ${dur(left)}</small>`}
 else if(nx){c=col(nx);const d=mn(nx.start)-mn(tm);
  main=`<div class="n2k">Следующая пара</div><b>${esc(nx.subject)}</b><span>${[nx.start,nx.room&&'ауд. '+nx.room].filter(Boolean).map(esc).join(' · ')}</span><small>через ${dur(d)}</small>`}
 else if(t.length)main=`<div class="n2k">Пары на сегодня закончились</div>`;
 else if(!hw&&!od)main=`<div class="n2k">Сегодня пар нет</div>`;
 const tail=(hw?`<div class="n2h">${ic('check')}<span><small>Ближайшее задание</small><b>${esc(hw.title)}</b></span><em>${hw.due_date===td?T('сегодня'):'до '+fmt(hw.due_date)}</em></div>`:'')+(od?`<div class="n2h od">${ic('alert')}<span>Просрочено заданий: ${od}</span></div>`:'');
 if(!main&&!tail)return'';
 return`<section class="now2 gl" style="--c:${c}">${main}${tail}</section>`}
{const _t=todayHTML;todayHTML=function(ro){
 const r=_t.apply(this,arguments);
 try{if(ro||typeof cur==='undefined'||ymd(cur)!==ymd(new Date()))return r;
  const hh=heroHTML();return hh?r.replace(/<div class="top">[\s\S]*?<\/div>/,m=>m+hh):r}catch(e){return r}}}

/* ---------- печать расписания ---------- */
{const _w=weekTop;weekTop=function(){
 const r=_w.apply(this,arguments);
 return r.replace(/<button class="btn g" data-a="imp">[\s\S]*?<\/button>/,m=>`<span class="topacts"><button class="btn g sq" data-a="prn" aria-label="Печать расписания">${ic('print')}</button>${m}</span>`)}}
ACTIONS.prn=()=>{try{window.print()}catch(e){toast('Печать недоступна в этом браузере')}};

/* ---------- быстрое добавление ---------- */
const DW=[['понедельник','понедельника','пн','пон'],['вторник','вторника','вт'],['среда','среду','среды','ср'],['четверг','четверга','чт'],['пятница','пятницу','пятницы','пт'],['суббота','субботу','субботы','сб'],['воскресенье','воскресенья','вс','воскр']];
const REL={сегодня:0,завтра:1,послезавтра:2};
const STOP=['в','во','на','к','с','до','по','у','от'];
const dayOf=w=>{w=w.toLowerCase().replace(/[.,;:]+$/,'');if(w in REL)return{rel:REL[w]};const i=DW.findIndex(a=>a.includes(w));return i>=0?{day:i}:null};
const dateForDay=i=>{const d=new Date();d.setHours(12,0,0,0);for(let k=0;k<7;k++){if((d.getDay()+6)%7===i)return d;d.setDate(d.getDate()+1)}return d};
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
function parseQuick(raw){
 let s=' '+String(raw||'').trim()+' ';
 if(s.trim().length<2)return{err:'Напишите, что добавить: например, «пн 10:20 физика 301».'};
 let hw=false;const m0=s.match(/^\s*(дз|д\/з|задание|задача|сдать)\s+/i);
 if(m0){hw=true;s=' '+s.slice(m0[0].length)}
 const MARK='\u0001';let a='',b='',pair=-1,room='',date=null;
 if(hw){
  const dm=s.match(/(?:^|\s)(\d{1,2})\.(\d{1,2})(?:\.(\d{2,4}))?(?=\s|$)/);
  if(dm){const now=new Date(),y=dm[3]?(+dm[3]<100?2000+ +dm[3]:+dm[3]):now.getFullYear();const d=new Date(y,+dm[2]-1,+dm[1],12);if(!isNaN(d)&&+dm[2]>=1&&+dm[2]<=12){if(!dm[3]&&ymd(d)<ymd(now))d.setFullYear(y+1);date=d}s=s.replace(dm[0],' '+MARK+' ')}
 }else{
  const tr=s.match(/(\d{1,2})[:.](\d{2})(?:\s*[-–—]\s*(\d{1,2})[:.](\d{2}))?/);
  if(tr){const h1=+tr[1],m1=+tr[2];if(h1>23||m1>59)return{err:'Время указано неверно.'};a=pad2(h1)+':'+pad2(m1);
   if(tr[3]!==undefined){const h2=+tr[3],m2=+tr[4];if(h2>23||m2>59)return{err:'Время указано неверно.'};b=pad2(h2)+':'+pad2(m2)}
   s=s.replace(tr[0],' '+MARK+' ')}
  const pr=s.match(/(\d)\s*-?\s*[яю]?\s*пар[аыуе]?(?=\s|$)/i);
  if(!a&&pr&&P.bells[+pr[1]-1]){pair=+pr[1]-1;a=P.bells[pair][0];b=P.bells[pair][1];s=s.replace(pr[0],' '+MARK+' ')}
  else if(pr&&!P.bells[+pr[1]-1])return{err:'Укажите время: «10:20» или «2 пара».'};
  const rm=s.match(/(?:^|\s)(?:ауд(?:итория)?\.?|каб(?:инет)?\.?|а\.|к\.)\s*([A-Za-zА-Яа-я0-9][A-Za-zА-Яа-я0-9\-\/.]*)/i)||s.match(/(?:^|\s)(\d{3,4}[A-Za-zА-Яа-я]?)(?=\s|$)/);
  if(rm){room=rm[1].replace(/[.,;]+$/,'');s=s.replace(rm[0],' '+MARK+' ')}
 }
 const toks=s.split(/\s+/).filter(Boolean);let day=-1,rel=null;const rem=toks.map(w=>{if(w===MARK)return null;const d=dayOf(w);if(d&&(d.day!==undefined||d.rel!==undefined)){if(d.day!==undefined)day=d.day;else rel=d.rel;return null}return w});
 for(let i=0;i<rem.length-1;i++)if(rem[i]&&STOP.includes(rem[i].toLowerCase())&&rem[i+1]===null)rem[i]=null;
 if(rem.length&&rem[rem.length-1]&&STOP.includes(rem[rem.length-1].toLowerCase()))rem[rem.length-1]=null;
 const text=cap(rem.filter(Boolean).join(' ').trim());
 if(hw){
  if(!text)return{err:'Укажите, что нужно сделать.'};
  let d=date;if(!d){if(rel!==null){d=new Date();d.setDate(d.getDate()+rel)}else if(day>=0)d=dateForDay(day);else{d=new Date();d.setDate(d.getDate()+1)}}
  const tl=text.toLowerCase(),ls=L.find(l=>!l.el&&tl.split(/\s+/).some(w=>w.length>=4&&l.subject.toLowerCase().includes(w.slice(0,Math.max(4,w.length-2)))));
  return{kind:'hw',title:text.slice(0,120),due:ymd(d),lesson:ls||null}}
 if(day<0&&rel!==null){const d=new Date();d.setDate(d.getDate()+rel);day=(d.getDay()+6)%7}
 if(!text)return{err:'Укажите название предмета.'};
 if(day<0)return{err:'Укажите день: пн, вт… или «завтра».'};
 if(day===6)return{err:'В воскресенье занятий нет.'};
 if(day===5&&P.satOff)return{err:'Суббота выходная: занятие не добавить.'};
 if(!a)return{err:'Укажите время: «10:20» или «2 пара».'};
 if(!b){const i=P.bells.findIndex(x=>x[0]===a);b=i>=0?P.bells[i][1]:fromMin(Math.min(1439,mn(a)+90))}
 if(b<=a)return{err:'Конец должен быть позже начала.'};
 return{kind:'lesson',subject:text.slice(0,80),day,start:a,end:b,room:room.slice(0,30)}}
function quickPrev(r){
 if(r.err)return`<span class="qe">${esc(T(r.err))}</span>`;
 if(r.kind==='hw')return`<b>${T('Задание')}</b> <span>${esc(r.title)} · до ${esc(fmt(r.due))}${r.lesson?' · '+esc(r.lesson.subject):''}</span>`;
 return`<b>${T('Занятие')}</b> <span>${[esc(r.subject),T(DAYS[r.day]),r.start+'–'+r.end,r.room&&esc(T('ауд. '+r.room))].filter(Boolean).join(' · ')}</span>`}
function openQuick(){
 if(!me||!P||SHARED)return;
 dlg('Быстро добавить',`<input name="q" id="qaq" required maxlength="160" autocomplete="off" autocapitalize="none" enterkeyhint="done" placeholder="пн 10:20 физика 301"><div id="qprev" class="qprev"></div><p class="n">Примеры: «вт 2 пара матан 301», «завтра 9:00-10:30 физика а.212», «дз физика пятница».</p>`,
  async v=>{
   const r=parseQuick(v.get('q'));if(r.err){toast(T(r.err));return false}
   if(r.kind==='hw'){
    const o={title:r.title,lesson_id:r.lesson?r.lesson.id:null,due_date:r.due};
    const x=await sb.from('homework').insert(o).select().single();
    if(x.error){toast(T('Ошибка: ')+x.error.message);return false}
    HW=[...HW,x.data];toast(T('Задание добавлено'));render();return true}
   const same=L.find(l=>l.subject===r.subject),o={subject:r.subject,day:r.day,week:'both',el:false,start:r.start,end:r.end,room:r.room,kind:'',teacher:'',color:(same&&same.color)||'',notes:''};
   {const cf=conflictsFor({...o,id:''});if(cf.length&&!confirm(T('Пересекается с '+cf.map(x=>'«'+x.subject+'»').join(', ')+'. Сохранить всё равно?')))return false}
   const x=await sb.from('lessons').insert(toRow(o)).select().single();
   if(x.error){toast(T('Ошибка: ')+x.error.message);return false}
   L=[...L,fromRow(x.data)];toast(T('Занятие добавлено'));render();return true},'Добавить');
 const inp=$('#qaq'),pv=$('#qprev'),upd=()=>{const t=inp.value.trim();pv.innerHTML=t?quickPrev(parseQuick(t)):'';if(typeof trNode==='function'&&LANG==='en')trNode(pv)};
 inp.addEventListener('input',upd);setTimeout(()=>{try{inp.focus()}catch(e){}},60)}
ACTIONS.qadd=()=>openQuick();

/* ---------- кнопка «+» и отметка текущего дня после каждой отрисовки ---------- */
function ensureFab(){
 if($('#qfab')||!document.body)return;
 const b=document.createElement('button');b.id='qfab';b.type='button';b.className='gl';b.dataset.a='qadd';b.setAttribute('aria-label','Быстро добавить');b.innerHTML=ic('plus');document.body.appendChild(b)}
function post(){
 try{ensureFab();
  document.body.classList.toggle('canadd',!!(me&&P&&!SHARED&&['today','week','hw'].includes(view)));
  if(view==='week'&&P){
   const now=new Date(),i=(now.getDay()+6)%7;
   if(i<6&&!(P.cyc&&wsel!==wkType(now))){const el=$$('.wgrid .dayc')[i];if(el){el.classList.add('today');const h=el.querySelector('h2');if(h&&!h.querySelector('.tdy'))h.insertAdjacentHTML('beforeend','<span class="tdy">Сегодня</span>')}}}
 }catch(e){}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);post();return r}}

/* ---------- свайпы по карточкам (телефон) ----------
   Пара «Сегодня»: влево замена, вправо «Был». Пара в «Расписании»: влево изменить.
   Задание: вправо готово, влево изменить. Заметка: вправо закрепить. */
let sw=null;
const swActs=c=>{
 const q=s=>c.querySelector(s);
 if(c.classList.contains('ncard')){const b=q('[data-a="npin"]');if(!b)return null;const n=typeof NOTES!=='undefined'&&NOTES.find(x=>x.id===c.dataset.id);return{r:{t:T(n&&n.pinned?'Открепить':'Закрепить'),f:()=>b.click()}}}
 const hw=q('[data-a="hwt"]');
 if(hw){const done=hw.classList.contains('on'),e=q('[data-a="hwe"]');return{r:{t:T(done?'Вернуть':'Готово'),f:()=>hw.click()},l:e?{t:T('Изменить'),f:()=>e.click()}:null}}
 const ed=q('[data-a="edit"]');if(ed)return{l:{t:T('Изменить'),f:()=>ed.click()}};
 const o=q('[data-a="ovr"]'),w=q('.ab.was');
 if(o||w)return{l:o?{t:T('Замена'),f:()=>o.click()}:null,r:w&&!w.classList.contains('on')?{t:T('Был'),f:()=>w.click()}:null};
 if(typeof view!=='undefined'&&view==='week'&&c.dataset.lid){const l=L.find(x=>x.id===c.dataset.lid);return l?{l:{t:T('Изменить'),f:()=>openLesson(l)}}:null}
 return null};
const swTarget=e=>{
 if(typeof view==='undefined'||!['today','week','hw','notes'].includes(view))return null;
 const c=e.target.closest&&e.target.closest('#app .card.l:not(.dayc),#app .ncard');if(!c)return null;
 if(e.target.closest('input,select,textarea'))return null;
 const acts=swActs(c);return acts&&(acts.l||acts.r)?{c,acts}:null};
document.addEventListener('touchstart',e=>{
 if(e.touches.length!==1||document.querySelector('dialog[open]')){sw=null;return}
 const t0=swTarget(e);if(!t0){sw=null;return}
 const t=e.touches[0];sw={c:t0.c,acts:t0.acts,x:t.clientX,y:t.clientY,dx:0,on:false,dead:false,ready:false,side:''}},{passive:true});
document.addEventListener('touchmove',e=>{
 if(!sw||sw.dead)return;const t=e.touches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y;
 if(!sw.on){
  if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)*1.3){sw.dead=true;return}
  if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*.9)return;
  sw.on=true;sw.c.classList.add('swp');window.__swiping=true}
 if(e.cancelable)e.preventDefault();
 const side=dx>0?'r':'l',a=sw.acts[side],lim=96,v=a?Math.max(-lim,Math.min(lim,dx*.8)):Math.max(-18,Math.min(18,dx*.2));
 sw.dx=v;sw.side=side;sw.c.style.transform='translateX('+v+'px)';
 sw.c.dataset.sw=a&&Math.abs(v)>=8?side:'';sw.c.dataset.swl=a?a.t:'';
 sw.ready=!!a&&Math.abs(v)>=lim*.55},{passive:false});
function swEnd(){
 if(!sw)return;const c=sw.c;c.classList.remove('swp');c.style.transform='';
 const go=sw.on&&sw.ready,a=go?sw.acts[sw.side]:null;delete c.dataset.sw;delete c.dataset.swl;sw=null;
 setTimeout(()=>{window.__swiping=false},60);
 if(a)a.f()}
document.addEventListener('touchend',swEnd,{passive:true});
document.addEventListener('touchcancel',()=>{if(sw){sw.c.classList.remove('swp');sw.c.style.transform='';delete sw.c.dataset.sw;delete sw.c.dataset.swl;sw=null}window.__swiping=false},{passive:true});

/* карточка «Сейчас» обновляется раз в минуту без перерисовки экрана */
setInterval(()=>{
 if(!me||!P||view!=='today'||document.hidden||sw)return;
 const h=$('.now2');if(!h||!h.replaceWith)return;
 const n=heroHTML();if(!n)return;
 const w=document.createElement('div');w.innerHTML=n;if(w.firstElementChild)h.replaceWith(w.firstElementChild)},60000);
window.QUICK={parse:parseQuick,hero:heroHTML};

/* ---------- плавная смена темы ---------- */
{const _a=applyUI;applyUI=function(th,f){
 const r=document.documentElement,old=r.dataset.th,next=th||'graphite';
 if(old&&old!==next&&!REDUCE()){r.classList.add('thx');clearTimeout(applyUI.h);applyUI.h=setTimeout(()=>r.classList.remove('thx'),800)}
 return _a.apply(this,arguments)}}
})();
