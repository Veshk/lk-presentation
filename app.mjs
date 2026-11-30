import {screenTours} from './screens.mjs?v=20261130-restored-group';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
let toastTimer;
function toast(text) { $('#toast').textContent=text; $('#toast').hidden=false; clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('#toast').hidden=true,5000); }
function applyFrame(image, screen) {
 image.src='assets/screens/'+screen.file+'.'+(screen.extension||'jpg'); image.alt=screen.alt;
 image.width=screen.sourceWidth; image.height=screen.sourceHeight;
 const frame=image.parentElement;
 frame.classList.toggle('screen-crop',Boolean(screen.cropHeight));
 frame.style.aspectRatio=screen.cropHeight?`${screen.sourceWidth} / ${screen.cropHeight}`:'';
}
applyFrame($('.hero-image img'),screenTours.group[0]);
const dialog=$('#screen-dialog');
function scrollToSource(viewport, image, screen, y, behavior='instant') {
 const top=y*image.clientWidth/screen.sourceWidth;
 viewport.scrollTo({top,left:0,behavior});
}
function openScreen(screen, sourceY=screen.start) {
 $('#zoom-title').textContent=screen.title;
 $('#zoom-note').textContent=screen.caption;
 const image=$('#zoom-image'); applyFrame(image,screen);
 dialog.showModal(); document.body.classList.add('zoom-open');
 scrollToSource($('.zoom-scroll'),image,screen,screen.cropHeight?0:sourceY);
 $('.zoom-hint').textContent=screen.cropHeight?'Первый экран. Escape — закрыть.':'Снимок целиком: прокручивайте вниз и в стороны. Escape — закрыть.';
}
$('#zoom-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>document.body.classList.remove('zoom-open'));
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
const selectedScreens={};
function renderTour(key,index=0) {
 const container=$('#tour-'+key), screens=screenTours[key], screen=screens[index];
 selectedScreens[key]=index;
 const get=s=>container.querySelector(s);
 const tabs=get('.screen-tabs');
 tabs.hidden=screens.length===1;
 tabs.innerHTML=screens.map((item,i)=>`<button type="button" data-screen="${i}" aria-pressed="${i===index}">${item.tab}</button>`).join('');
 tabs.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{renderTour(key,Number(button.dataset.screen));get(`[data-screen="${button.dataset.screen}"]`).focus({preventScroll:true});}));
 const img=get('.screen-image img'), viewport=get('.screen-image');applyFrame(img,screen);
 if(!screen.cropHeight)scrollToSource(viewport,img,screen,screen.start);
 get('.screen-caption').textContent=screen.caption;
 if(get('.screen-context'))get('.screen-context').textContent=screen.context;
 if(get('.screen-title-text'))get('.screen-title-text').textContent=screen.title;
 if(get('.screen-description'))get('.screen-description').textContent=screen.description;
 get('.screen-pins').innerHTML=screen.points.map((p,i)=>`<button type="button" class="screen-pin" data-point="${i}" style="left:${p.x}%;top:${p.y}%" aria-label="Пояснение ${i+1}: ${p.title}" aria-pressed="${i===0}">${i+1}</button>`).join('');
 if(get('.screen-points'))get('.screen-points').innerHTML=screen.points.map((p,i)=>`<button type="button" data-point="${i}" aria-pressed="${i===0}"><span>${i+1}</span>${p.title}</button>`).join('');
 function showPoint(i,move=true){
  container.querySelectorAll('[data-point]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.point)===i)));
  get('.point-detail').textContent=screen.points[i].text;
  if(move){const scale=img.clientWidth/screen.sourceWidth;const y=screen.points[i].y/100*screen.sourceHeight;viewport.scrollTo({top:Math.max(0,y*scale-viewport.clientHeight*.38),left:Math.max(0,screen.points[i].x/100*img.clientWidth-viewport.clientWidth/2),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
 }
 container.querySelectorAll('[data-point]').forEach(button=>button.addEventListener('click',()=>showPoint(Number(button.dataset.point))));
 if(screen.points.length)showPoint(0,false);
 get('.zoom-button').onclick=()=>openScreen(screen,viewport.scrollTop/(img.clientWidth/screen.sourceWidth));
}
Object.keys(screenTours).forEach(key=>renderTour(key));
function reset(){Object.keys(screenTours).forEach(key=>renderTour(key));}
$('#reset-demo').addEventListener('click',()=>{reset();$('#first').scrollIntoView({behavior:'smooth'});toast('Просмотр начат заново. Выберите экран или пояснение.');});
const scenes=$$('.scene');let current=0;let scheduled=false;
function updateDeck(){
 const point=Math.min(innerHeight*.38,300);let best=0;
 scenes.forEach((scene,i)=>{if(scene.getBoundingClientRect().top<=point)best=i;});current=best;
 $('#scene-count').textContent=String(current+1).padStart(2,'0')+' / '+String(scenes.length).padStart(2,'0');$('#deck-label').textContent=scenes[current].dataset.title;$('#deck-progress').style.width=(current+1)/scenes.length*100+'%';$('#prev-scene').disabled=current===0;$('#next-scene').disabled=current===scenes.length-1;
}
function go(delta){const next=Math.min(scenes.length-1,Math.max(0,current+delta));scenes[next].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
$('#prev-scene').addEventListener('click',()=>go(-1));$('#next-scene').addEventListener('click',()=>go(1));
addEventListener('scroll',()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{updateDeck();scheduled=false;});},{passive:true});addEventListener('resize',updateDeck);
function presentation(on){document.body.classList.toggle('presentation',on);$('#present').setAttribute('aria-pressed',String(on));$('#present').innerHTML=(on?'Завершить показ':'Режим показа')+' <span aria-hidden="true">⤢</span>';if(on)toast('Режим показа: главы переключаются стрелками ← →. Выйти — Escape.');}
$('#present').addEventListener('click',()=>presentation(!document.body.classList.contains('presentation')));
addEventListener('keydown',e=>{if(dialog.open)return;if(!document.body.classList.contains('presentation'))return;if(e.key==='Escape'){presentation(false);return;}if(e.target.closest('input,textarea,select,a,summary,[contenteditable]'))return;if(e.target.closest('button')&&!e.target.closest('#present,#prev-scene,#next-scene'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(e.key==='ArrowRight'?1:-1);}});
updateDeck();
