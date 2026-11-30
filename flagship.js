import Lenis from './vendor/lenis.mjs';
const menu=document.querySelector('#menu'),nav=document.querySelector('#nav');
let lenis;
function toggle(open){
 menu.setAttribute('aria-expanded',String(open));
 nav.classList.toggle('open',open);
 if(open) lenis?.stop();
 else lenis?.start();
}
matchMedia('(max-width:850px)').addEventListener('change',()=>toggle(false));
menu.onclick=()=>toggle(!nav.classList.contains('open'));nav.onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}});
const film=document.querySelector('video'),control=document.querySelector('#play'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
// Keep a stable anchor outside each sticky panel, including during a swap.
const slots = new Map();
const sizes = new ResizeObserver(entries => {
 for (const {target, borderBoxSize} of entries) {
   target.style.setProperty('--chapter-height', borderBoxSize[0].blockSize + 'px');
 }
});
for (const section of document.querySelectorAll('main > section')) {
 const slot = document.createElement('div');
 slot.className = 'chapter-slot';
 section.before(slot);
 slot.append(section);
 slots.set(section, slot);
 sizes.observe(section);
}
function syncScrolling(){
 if(reduce.matches){
   lenis?.destroy();
   lenis=undefined;
 }else if(!lenis){
   lenis=new Lenis({lerp:0.1,smoothWheel:true,autoRaf:true});
   if(nav.classList.contains('open')) lenis.stop();
 }
}
syncScrolling();
reduce.addEventListener('change',syncScrolling);
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]');
 if(!lenis||!link||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 const target=document.getElementById(link.hash.slice(1));
 if(!target)return;
 event.preventDefault();
 if(nav.classList.contains('open'))toggle(false);
 if(location.hash!==link.hash)history.pushState(null,'',link.hash);
 target.tabIndex=-1;
 target.focus({preventScroll:true});
 lenis.scrollTo(slots.get(target) ?? target);
});
let paused=reduce.matches,visible=true;
function syncFilm(){
 if(paused||!visible||document.hidden)film.pause();
 else film.play().catch(()=>{control.textContent='Play film'});
}
film.onplay=()=>control.textContent='Pause film';film.onpause=()=>control.textContent='Play film';
control.onclick=()=>{paused=!film.paused;syncFilm()};
reduce.addEventListener('change',()=>{paused=reduce.matches;syncFilm()});
document.addEventListener('visibilitychange',syncFilm);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncFilm()}).observe(film);
syncFilm();
const form=document.querySelector('form');form.onsubmit=e=>{
 e.preventDefault();if(!form.dataset.email)return;
 const fields=new FormData(form);
 location.href='mailto:'+form.dataset.email+'?subject=Nocturne enquiry&body='+encodeURIComponent(fields.get('message')+'\n'+fields.get('name')+'\n'+fields.get('email'));
};
const host=document.querySelector('#depth');
const near=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)return;near.disconnect();import('./depth.mjs').then(m=>m.mount(host,reduce)).catch(()=>{})},{rootMargin:'500px'});
near.observe(host);
if('IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries)if(isIntersecting){
     if(!reduce.matches)target.animate([{transform:'translateY(16px)',opacity:.35},{transform:'none',opacity:1}],{duration:650,easing:'ease-out'});
     reveal.unobserve(target);
   }
 },{threshold:.12});
 document.querySelectorAll('.spread article,.story article,.gallery figure').forEach(el=>reveal.observe(el));
}

const masthead=document.querySelector('header');
let previousScroll=Math.max(0,window.scrollY);
window.addEventListener('scroll',()=>{
 const current=Math.max(0,window.scrollY);
 if(current>masthead.offsetHeight && Math.abs(current-previousScroll)<6)return;
 masthead.classList.toggle('header-away',current>masthead.offsetHeight && current>previousScroll);
 previousScroll=current;
},{passive:true});
