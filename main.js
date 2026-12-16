'use strict';
const $=(q,p=document)=>p.querySelector(q), all=(q,p=document)=>[...p.querySelectorAll(q)];
const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)');
const num=n=>String(n).padStart(2,'0'),clamp=n=>Math.max(0,Math.min(1,n));
const hero=$('.hero'), nav=$('nav'),burger=$('.burger');
function menu(open){
  nav.classList.toggle('open',open);burger.setAttribute('aria-expanded',String(open));
  burger.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
}
burger.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!burger.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);burger.focus()}});
function animateIn(el,direction=1){
 if(!reduce.matches) el.animate([{opacity:.15,transform:'translateX('+24*direction+'px)'},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.2,.8,.2,1)'});
}
const frames=[
 [33,'Молодожёны под конфетти'],[38,'Объятия на танцполе',true],[28,'Евгений знакомится с гостями'],[34,'Семейный портрет',true],[36,'Музыкальный номер гостьи'],[39,'Друзья на танцполе',true],[29,'Выход молодожёнов'],[41,'Свадебный торт',true],[30,'Жених и невеста у гирлянды огней'],[42,'Молодожёны с памятной табличкой',true]
].map(([id,alt,wide])=>({src:'assets/f'+id+'.webp',alt,wide}));
const reviews=[
 ['Все гости были в восторге, а мы счастливы)','r05-2025-12-01'],
 ['И конкурсы, и песни, и было время на танцы. Все прошло весело и по-семейному тепло.','r08-2025-04-01'],
 ['Праздник прошел легко и непринужденно.','r03-2025-12-09'],
 ['Хотя на наших гостей тяжело произвести впечатление. Но у вас получилось и все остались в восторге!','r04-2025-11-22'],
].map(([quote,id])=>({src:'assets/'+id+'.webp',alt:quote}));
const rail=$('.rail'), viewer=$('#viewer'), book=$('#book'), messages=$('.messages');
let collection=frames, active=0,review=0;
function step(n){
 active=(active+n+collection.length)%collection.length;
 const item=collection[active],photo=$('#large');
 photo.src=item.src;photo.alt=item.alt;
 $('#view-title').textContent=collection===frames?'Свадьба · 28 августа 2026':'Отзывы';
 $('.counter',viewer).textContent=num(active+1)+' / '+num(collection.length);
 animateIn(photo,Math.sign(n));
}
function openMedia(items,index,origin){
 collection=items;active=index;viewer.showModal();step(0);
 if(!origin||reduce.matches)return;
 const photo=$('#large'),from=origin.getBoundingClientRect(),box=photo.getBoundingClientRect();
 const ratio=origin.naturalWidth/origin.naturalHeight;
 if(!ratio)return;
 const w=Math.min(box.width,box.height*ratio),h=w/ratio;
 const dx=from.left+from.width/2-box.left-box.width/2,dy=from.top+from.height/2-box.top-box.height/2;
 const scale=Math.max(from.width/w,from.height/h);
 const xClip=(box.width-from.width/scale)/2,yClip=(box.height-from.height/scale)/2;
 photo.animate([
 {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',clipPath:'inset('+yClip+'px '+xClip+'px)',opacity:1},
 {transform:'none',clipPath:'inset(0px 0px)',opacity:1}
 ],{duration:540,easing:'cubic-bezier(.19,.8,.25,1)'});
}
function arrows(el,fn){
 $('.prev',el).onclick=()=>fn(-1);$('.next',el).onclick=()=>fn(1);
 el.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();fn(e.key==='ArrowRight'?1:-1)}});
}
function swipe(el,fn){
 let start;
 el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.35)fn(dx<0?1:-1);start=null;
 },{passive:true})
}
arrows(viewer,step);swipe($('.stage'),step);
$('.prints').onclick=()=>openMedia(frames,0,$('.print.front img'));
for(const dialog of all('dialog')){
 $('.close',dialog).onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()});
}
frames.forEach((item,i)=>{
 const b=document.createElement('button'),img=new Image();
 b.className='frame'+(item.wide?' wide':'');img.loading='lazy';img.src=item.src;img.alt=item.alt;
 b.append(img);b.onclick=()=>openMedia(frames,i,img);rail.append(b)
});
const slides=all('.frame',rail);
let positions=[],frame=0,railTimer;
function measure(){
 const end=rail.scrollWidth-rail.clientWidth;
 positions=slides.map(s=>Math.max(0,Math.min(end,s.offsetLeft+s.offsetWidth/2-rail.clientWidth/2)));
 updateRail();
}
function updateRail(){
 let nearest=0;
 positions.forEach((x,i)=>{if(Math.abs(x-rail.scrollLeft)<=Math.abs(positions[nearest]-rail.scrollLeft))nearest=i});
 frame=nearest;
 $('#frameNum').textContent=num(frame+1);
 $('.meter i').style.width=(frame+1)*10+'%';
}
rail.addEventListener('scroll',()=>{clearTimeout(railTimer);railTimer=setTimeout(updateRail,60)},{passive:true});
arrows($('#album'),n=>{
 let idx=frame+n;
 while(idx>=0&&idx<positions.length&&Math.abs(positions[idx]-positions[frame])<3)idx+=n;
 frame=(idx+positions.length)%positions.length;
 rail.scrollTo({left:positions[frame],behavior:reduce.matches?'instant':'smooth'});
});
new ResizeObserver(measure).observe(rail);
const pocket=matchMedia('(max-width:900px)');
const marks=all('.review-track i');
const cards=reviews.map((item,i)=>{
 const card=$('#note-template').content.firstElementChild.cloneNode(true);
 const img=$('img',card);
 card.dataset.frame=item.src.slice(7,10);
 img.src=item.src;img.alt=item.alt;
 card.onclick=e=>{
  if(e.detail&&performance.now()<ignoreTapUntil)return;
  if(!pocket.matches||review===i)openMedia(reviews,i);
 };
 messages.append(card);
 return card;
});
function renderNotes(){
 cards.forEach((card,i)=>{
  const distance=(i-review+cards.length)%cards.length;
  const slot=['front','next','rest','prev'][distance];
  card.dataset.slot=slot;
  card.inert=slot==='rest'||(pocket.matches&&distance!==0);
  const lowerNote=pocket.matches&&card.dataset.frame==='r03';
  const excerpt=lowerNote?'Спасибо вам за праздник!':reviews[i].alt;
  card.setAttribute('aria-label','Открыть отзыв '+(i+1)+' целиком. '+excerpt);
  marks[i].classList.toggle('current',i===review);
 });
 $('#reviewNum').textContent=num(review+1);
}
// Вход стопки и прорисовка подписи начинаются, когда видна соответствующая часть.
const notesSection=messages.closest('section');
const noteControls=$('.controls',notesSection);
let landingTime=0;
function finishArrival(){
 delete notesSection.dataset.arrival;
 notesSection.style.removeProperty('--ink-wait');
}
function prepareArrival(){
 finishArrival();
 if(pocket.matches&&!reduce.matches)notesSection.dataset.arrival='waiting';
}
const noteObserver=new IntersectionObserver(entries=>{
 if(!notesSection.dataset.arrival)return;
 if(notesSection.dataset.arrival==='waiting'){
  if(!entries.some(e=>e.target===messages&&e.intersectionRatio>=.2))return;
  notesSection.dataset.arrival='landing';
  landingTime=performance.now();
 }
 if(notesSection.dataset.arrival==='landing'&&messages.getBoundingClientRect().bottom<=innerHeight+14){
  notesSection.style.setProperty('--ink-wait',Math.max(0,820-(performance.now()-landingTime))+'ms');
  notesSection.dataset.arrival='signing';
 }
},{threshold:[0,.2,.8,.97,1]});
prepareArrival();
noteObserver.observe(messages);
noteObserver.observe(noteControls);
// Повторяем вход лишь после полного ухода из раздела.
const notesAway=new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting)prepareArrival();
},{rootMargin:'140px 0px'});
notesAway.observe(notesSection);
notesSection.addEventListener('focusin',finishArrival);
messages.addEventListener('click',finishArrival,true);
pocket.addEventListener('change',finishArrival);
reduce.addEventListener('change',finishArrival);
let hold=null,ignoreTapUntil=0,departure;
function turn(n,drag=0){
 const old=cards[review],moveFocus=document.activeElement===old;
 departure?.cancel();
 finishArrival();
 review=(review+n+cards.length)%cards.length;
 renderNotes();
 if(!pocket.matches){animateIn(messages,n);return}
 if(moveFocus)cards[review].focus({preventScroll:true});
 if(reduce.matches)return;
 const edge=-n;
 const end=Math.max(old.offsetWidth*1.35,(innerWidth+old.offsetWidth)*.55);
 const away='translate3d('+edge*end+'px,30px,0) rotate('+edge*16+'deg)';
 departure=old.animate([
  {transform:poseNote(drag),zIndex:4,opacity:1,easing:'cubic-bezier(.28,.03,.5,1)'},
  {transform:away,zIndex:4,opacity:.95,offset:.58},
  {transform:'scale(.86)',zIndex:0,opacity:0,offset:.59,easing:'ease-out'},
  {transform:getComputedStyle(old).getPropertyValue('--pose'),zIndex:1,opacity:1}
 ],{duration:drag?370:490});
}
function poseNote(dx){
 return 'translate3d('+dx+'px,'+Math.abs(dx)*.055+'px,0) rotate('+(dx*.047-1.25)+'deg)';
}
function releaseNote(e,cancel=false){
 if(!hold||hold.id!==e.pointerId)return;
 const {card,dx,started}=hold;
 hold=null;
 if(!dx)return;
 ignoreTapUntil=performance.now()+280;
 messages.classList.remove('dragging');
 card.style.removeProperty('transform');
 const speed=Math.abs(dx)/Math.max(1,performance.now()-started);
 if(!cancel&&(Math.abs(dx)>card.offsetWidth*.19||(Math.abs(dx)>24&&speed>.4)))turn(dx<0?1:-1,dx);
}
messages.addEventListener('pointerdown',e=>{
 if(!pocket.matches||e.button!==0)return;
 if(hold){releaseNote({pointerId:hold.id},true);return}
 if(!e.isPrimary)return;
 const card=cards[review];
 hold={card,id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,started:performance.now()};
 e.target.setPointerCapture(e.pointerId);
});
messages.addEventListener('pointermove',e=>{
 if(!hold||hold.id!==e.pointerId)return;
 const dx=e.clientX-hold.x,dy=e.clientY-hold.y;
 if(!hold.dx){
  if(Math.abs(dx)+Math.abs(dy)<9)return;
  if(Math.abs(dy)>Math.abs(dx)){hold=null;return}
  finishArrival();
  messages.classList.add('dragging');
 }
 hold.dx=dx;
 if(!reduce.matches)hold.card.style.transform=poseNote(dx);
});
messages.addEventListener('pointerup',e=>releaseNote(e));
for(const type of ['pointercancel','lostpointercapture'])messages.addEventListener(type,e=>releaseNote(e,true));
pocket.addEventListener('change',()=>{
 if(hold)releaseNote({pointerId:hold.id},true);
 departure?.cancel();renderNotes();
});
viewer.addEventListener('close',()=>{
 if(collection===reviews&&pocket.matches&&active!==review){
  review=active;renderNotes();cards[review].focus({preventScroll:true});
 }
});
renderNotes();
arrows($('#reviews'),n=>turn(n));
swipe(messages,n=>{if(!pocket.matches)turn(n)});
const tabs=all('.rate-tabs button'),chosen=$('.chosen');
let planText='';
$('#event').addEventListener('change',()=>{chosen.hidden=true;planText=''});
const rateBody=$('.rate-body'),panels=all('.tickets',rateBody);
const narrowRates=matchMedia('(max-width:760px)');
const finePointer=matchMedia('(hover:hover) and (pointer:fine)');
let resizeRates;

// Части рисунков остаются в SVG, поэтому они резкие при любом масштабе.
function playSketch(card,delay=0){
 if(reduce.matches)return;
 const svg=$('.sketch',card);
 if(svg.getAnimations({subtree:true}).length)return;
 function motion(node,frames,duration,offset=0){
  node.animate(frames,{duration,delay:delay+offset,fill:'backwards',easing:'ease-in-out'});
 }
 const glasses=all('.glass',svg);
 glasses.forEach((glass,i)=>{
  const sign=i?1:-1;
  motion(glass,[18,-1,6,0].map((a,k)=>({transform:'rotate('+a*sign+'deg)',offset:[0,.42,.64,1][k]})),770);
 });
 const clink=$('.clink',svg);
 if(clink)motion(clink,[{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1.35)'},{opacity:1,transform:'scale(1)'}],390,305);
 const cake=$('.cake-line',svg);
 if(cake){
  if(delay){
   motion(cake,[{strokeDashoffset:'1'},{strokeDashoffset:'0'}],590);
   motion($('.icing',svg),[{opacity:0},{opacity:1}],230,350);
  }
  motion($('.cherries',svg),[{transform:'translateY(-23px)',opacity:0},{transform:'translateY(2px)',opacity:1,offset:.65},{transform:'none',opacity:1}],410,350);
 }
 const globe=$('.globe',svg);
 if(globe)motion(globe,[{transform:'rotate(-50deg)'},{transform:'rotate(7deg)',offset:.7},{transform:'rotate(0deg)'}],920);
 all('use[href="#glint"]',svg).forEach((star,i)=>{
  motion(star,[{transform:'scale(0) rotate(-50deg)'},{transform:'scale(1.32) rotate(10deg)',offset:.55},{transform:'scale(1) rotate(0deg)'}],460,290+i*74);
 });
}
const dealObserver=new IntersectionObserver(entries=>{
 for(const entry of entries){
  const card=entry.target;
  const threshold=narrowRates.matches ? .08 : .18;
  if(entry.isIntersecting&&entry.intersectionRatio>=threshold&&!card.parentElement.hidden)deal(card);
 }
},{threshold:[.08,.18]});
function deal(card){
 dealObserver.unobserve(card);
 card.classList.remove('waiting');
 card.classList.add('dealt');
 const swap=card.parentElement.classList.contains('changing');
 playSketch(card,swap?130:narrowRates.matches?150:325);
}
function prepareTickets(panel,direction=0){
 panel.classList.toggle('changing',direction!==0);
 panel.style.setProperty('--direction',direction);
 for(const card of panel.children){
  card.classList.remove('dealt');
  if(reduce.matches){deal(card);continue}
  card.classList.add('waiting');
  dealObserver.observe(card);
 }
}
for(const card of all('.ticket',rateBody)){
 // Разворачиваем рисунок один раз, чтобы двигать его детали независимо.
 const svg=$('.sketch',card);
 const symbol=$(svg.firstElementChild.getAttribute('href'));
 svg.replaceChildren(...Array.from(symbol.children,part=>part.cloneNode(true)));
 card.addEventListener('focusin',()=>{
  if(card.classList.contains('waiting'))deal(card);
  else if($('.stub',card).matches(':focus-visible'))playSketch(card);
 });
 card.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'&&card.classList.contains('dealt'))playSketch(card);
 });
 card.addEventListener('pointermove',e=>{
  if(reduce.matches||e.pointerType!=='mouse'||!finePointer.matches)return;
  const r=card.getBoundingClientRect();
  const u=clamp((e.clientX-r.left)/r.width),v=clamp((e.clientY-r.top)/r.height);
  card.style.setProperty('--mx',u*100+'%');
  card.style.setProperty('--my',v*100+'%');
  card.style.setProperty('--rx',(0.5-v)*3+'deg');
  card.style.setProperty('--ry',(u-.5)*(card.classList.contains('custom')?1.6:4)+'deg');
 });
}
prepareTickets(panels[0]);
reduce.addEventListener('change',()=>{
 if(!reduce.matches)return;
 for(const card of all('.ticket.waiting',rateBody))deal(card);
 for(const a of rateBody.getAnimations({subtree:true}))a.cancel();
});
function pickTab(index){
 const from=panels.findIndex(panel=>!panel.hidden);
 if(from===index)return;
 const height=rateBody.offsetHeight;
 resizeRates?.cancel();
 for(const card of panels[from].children)dealObserver.unobserve(card);
 for(const a of panels[from].getAnimations({subtree:true}))a.cancel();
 tabs.forEach((tab,i)=>{
  tab.setAttribute('aria-selected',String(i===index));
  tab.tabIndex=i===index?0:-1;
  panels[i].hidden=i!==index;
 });
 const nextHeight=rateBody.offsetHeight;
 prepareTickets(panels[index],Math.sign(index-from));
 if(!reduce.matches&&height!==nextHeight){
  resizeRates=rateBody.animate({height:[height+'px',nextHeight+'px'],overflow:['clip','clip']},
   {duration:350,easing:'cubic-bezier(.2,.8,.25,1)'});
 }
}
tabs.forEach((tab,i)=>{
 tab.onclick=()=>pickTab(i);
 tab.onkeydown=e=>{
  const target={ArrowLeft:(i+3)%4,ArrowRight:(i+1)%4,Home:0,End:3}[e.key];
  if(target===undefined)return;
  e.preventDefault();pickTab(target);tabs[target].focus();
 };
});

const eventType=$('#event'),date=$('#date');
all('[data-book]').forEach(b=>b.onclick=()=>{
 if(b.dataset.book)eventType.value=b.dataset.book;
 chosen.hidden=!b.dataset.plan;
 chosen.textContent=b.dataset.plan?b.dataset.plan+' · '+b.dataset.price:'';
 planText=b.dataset.plan?'Интересует '+(b.dataset.book==='Юбилей'?'программа на '+b.dataset.plan.split(' ')[0]+' ч':'пакет '+b.dataset.plan)+' за '+b.dataset.price+'. ':'';
 date.min=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Omsk'}).format(new Date());
 book.showModal();
});
$('#request').addEventListener('submit',e=>{
 e.preventDefault();
 const what=['свадьбу','юбилей','корпоратив','выпускной','праздник'][eventType.selectedIndex];
 const when=date.value?' на '+date.value.split('-').reverse().join('.'):'';
 const message='Евгений, здравствуйте! Планируем '+what+when+'. '+planText+(when?'Вы свободны в этот день?':'Хотим обсудить программу и стоимость. Когда вам удобно созвониться?');
 window.open('https://t.me/EvgenyMayak?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
});
/* У каждого отпечатка есть своё место в альбоме. Размер, положение и наклон
   зависят от прокрутки, так что движение можно плавно обратить. */
const stack=$('.prints'),flight=$('.flight'),album=$('#album'),responses=$('#reviews');
const prints=all('.print').reverse().map((original,i)=>{
 const copy=original.cloneNode(true);flight.append(copy);
 return {original,copy,dest:slides[i],angle:[8,-2,-10][i]};
});
const lerp=(a,b,t)=>a+(b-a)*t;
function smooth(x){const t=clamp(x);return t*t*(3-2*t)}
function mix(a,b,t){return a.map((c,i)=>lerp(c,b[i],t))}
const colors=[[26,25,24],[47,36,33],[25,24,23],[46,39,34],[26,25,24],[97,31,23]];
function wash(){
 const h=innerHeight;
 let c=colors[0];
 [album,about,responses,$('#rates'),footer].forEach((el,i)=>{
   const top=el.getBoundingClientRect().top;
   const t=i===4?smooth((Math.min(h*.86,footer.offsetHeight*.95)-top)/(Math.min(footer.offsetHeight,h)*.80)):smooth((h*.82-top)/(h*.78));
   c=mix(c,colors[i+1],t);
 });
 document.body.style.setProperty('--wash','rgb('+c.map(v=>v.toFixed(1)).join(',')+')');
}
function flow(y,h){
 if(reduce.matches){
 album.style.removeProperty('--ready');$('.hero-bottom').style.pointerEvents='';document.body.style.removeProperty('--wash');hero.style.removeProperty('--fade');flight.hidden=true;stack.style.opacity='';rail.classList.remove('flying');return}
 wash();
 hero.style.setProperty('--fade',clamp(y/(h*.22)));
 $('.hero-bottom').style.pointerEvents=y>h*.18?'none':'';hero.style.setProperty('--unveil',smooth(y/(h*.32)));
 const to=Math.min(h*.95,rail.getBoundingClientRect().top+y-innerHeight*.32);
 const p=clamp((y-h*.055)/Math.max(1,to-h*.055));
 const activeFlight=p>0&&p<1&&rail.scrollLeft<2;
 album.style.setProperty('--ready',activeFlight?smooth((p-.55)/.18):1);
 if(!activeFlight){
  if(!flight.hidden){flight.hidden=true;stack.style.opacity='';rail.classList.remove('flying')}
  return;
 }
 flight.hidden=false;
 const show=smooth(p/.09);
 stack.style.opacity=1-show;flight.style.opacity=show;
 rail.classList.add('flying');
 const geometry=prints.map(({original,dest})=>[original.getBoundingClientRect(),dest.getBoundingClientRect(),original.offsetWidth,original.offsetHeight]);
 prints.forEach(({copy,angle},i)=>{
  const [a,b,w,h0]=geometry[i],t=smooth((p-.045*i)/(1-.045*i));
  const spread=smooth((p-.35-i*.04)/(.65-i*.04));
  const fromX=a.left+(a.width-w)/2,fromY=a.top+(a.height-h0)/2;
  const size=smooth((t-.45)/.55);
  const width=lerp(w,b.width,size),height=lerp(h0,b.height,size);
  const left=lerp(fromX+w/2,b.left+b.width/2,spread)-width/2;
  const aY=lerp(fromY,b.top,t);
  const clearance=Math.max(0,b.top+10-aY);
  const top=aY+clearance*smooth((p-.35)/.29)*(1-smooth((p-.8)/.2));
  const tilt=angle*(1-t)+(i-1)*Math.sin(Math.PI*t)*9;
  const mat=1-smooth((t-.35)/.65);
  copy.style.cssText='width:'+width+'px;height:'+height+'px;transform:translate3d('+left+'px,'+(top+y)+'px,0) rotate('+tilt+'deg);padding:'+(w*.05*mat)+'px '+(w*.05*mat)+'px '+(w*.21*mat)+'px;box-shadow:0 6px 22px rgb(37 25 18 / '+(.17*mat)+');z-index:'+(3-i);
  const label=$('.caption',copy);if(label)label.style.opacity=1-smooth(t*3);
  $('img',copy).style.objectPosition='50% '+lerp(i===0?29:43,50,t)+'%';
 });
}
rail.addEventListener('scroll',()=>onScroll(),{passive:true});

const about=$('.about'),footer=$('footer');
function scrollEffects(){
 const h=hero.offsetHeight, y=scrollY;
 root.style.setProperty('--progress',clamp(y/Math.max(1,root.scrollHeight-innerHeight)));
 
 flow(y,h);
 if(reduce.matches)return;
 root.style.setProperty('--spin',y*.09+'deg');
 if(y<h*1.2){
  hero.style.setProperty('--mY',-y*.072+'px');
  hero.style.setProperty('--py',-y*.12+'px');
 }
 const a=about.getBoundingClientRect(),p=clamp((innerHeight-a.top)/(innerHeight+a.height))-.5;
 about.style.setProperty('--pan',p*11+'%');about.style.setProperty('--drift',p*-26+'%');
}
let raf=0;
const onScroll=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;scrollEffects()})};
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',onScroll);
new ResizeObserver(onScroll).observe(document.body);scrollEffects();
const observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries) if(isIntersecting){target.classList.add('entered');observer.unobserve(target)}
},{rootMargin:'0px 0px -6% 0px'});
all('.reveal').forEach(e=>observer.observe(e));
root.classList.add('js');
let dx=0,dy=0,x=0,y=0,anim=0;
function parallax(){
 x+=(dx-x)*.09;y+=(dy-y)*.09;
 for(const [key,v] of Object.entries({dx:x,dy:y,sx:-x*1.2,sy:-y*1.2}))hero.style.setProperty('--'+key,v.toFixed(2)+'px');
 anim=Math.abs(dx-x)+Math.abs(dy-y)>.03?requestAnimationFrame(parallax):0;
}
hero.onpointermove=e=>{
 if(e.pointerType!=='mouse'||reduce.matches||innerWidth<960)return;
 dx=(e.clientX/innerWidth-.5)*14;dy=(e.clientY/innerHeight-.5)*9;
 if(!anim)parallax();
};
hero.onpointerleave=()=>{dx=dy=0;if(!anim&&!reduce.matches)parallax()};

