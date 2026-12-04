import Lenis from './vendor/lenis.mjs';
import { socialProfiles, verificationUrl } from './contact-config.js';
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
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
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
   lenis=new Lenis({lerp:0.1,smoothWheel:true,autoRaf:true,allowNestedScroll:true});
   if(nav.classList.contains('open')) lenis.stop();
 }
}
syncScrolling();
reduce.addEventListener('change',syncScrolling);
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]');
 if(!lenis||!link||link.id==='verify-watch'||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 const target=document.getElementById(link.hash.slice(1));
 if(!target)return;
 event.preventDefault();
 if(nav.classList.contains('open'))toggle(false);
 if(location.hash!==link.hash)history.pushState(null,'',link.hash);
 target.tabIndex=-1;
 target.focus({preventScroll:true});
 lenis.scrollTo(slots.get(target) ?? target);
});
const form=document.querySelector('form');
if (form) form.onsubmit=e=>{
 e.preventDefault();if(!form.dataset.email)return;
 const fields=new FormData(form);
 location.href='mailto:'+form.dataset.email+'?subject=W037%20enquiry&body='+encodeURIComponent(fields.get('message')+'\n'+fields.get('name')+'\n'+fields.get('email'));
};
const heroPhoto = document.querySelector('.hero-photo img');
if (heroPhoto) {
  function moveWatch() {
    if (reduce.matches) {
      heroPhoto.style.removeProperty('transform');
      return;
    }
    const progress = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
    heroPhoto.style.transform = `translateY(${-34 * progress}px) rotate(${-4 * progress}deg)`;
  }
  window.addEventListener('scroll', moveWatch, {passive:true});
  reduce.addEventListener('change', moveWatch);
  moveWatch();
}
if('IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries)if(isIntersecting){
     if(!reduce.matches)target.animate([{transform:'translateY(16px)',opacity:.35},{transform:'none',opacity:1}],{duration:650,easing:'ease-out'});
     reveal.unobserve(target);
   }
 },{threshold:.12});
 document.querySelectorAll('.spread article,.story article,.hero-photo').forEach(el=>reveal.observe(el));
}

const masthead=document.querySelector('header');
let previousScroll=Math.max(0,window.scrollY);
window.addEventListener('scroll',()=>{
 const current=Math.max(0,window.scrollY);
 if(current>masthead.offsetHeight && Math.abs(current-previousScroll)<6)return;
 masthead.classList.toggle('header-away',current>masthead.offsetHeight && current>previousScroll);
 previousScroll=current;
},{passive:true});

for (const icon of document.querySelectorAll('[data-platform]')) {
  const url = socialProfiles[icon.dataset.platform];
  if (!url) continue;
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('aria-label', icon.dataset.platform);
  link.title = icon.dataset.platform;
  link.append(...icon.childNodes);
  icon.replaceWith(link);
}
const verificationLink = document.querySelector('#verify-watch');
if (verificationLink && verificationUrl) verificationLink.href = verificationUrl;

// Pin the deck through a reading interval, a half-card swap, and the final landing.
const deck = document.querySelector('.spec-deck');
if (deck) {
  const stage = deck.querySelector('.card-stage');
  const cards = Array.from(stage.children);
  const headings = cards.map(card => card.querySelector('h2'));
  let peek = 0;
  let height, pinTop, hold, swap;

  function positionCards() {
    if (!deck.classList.contains('is-stacked')) return;
    const distance = Math.max(0, pinTop - deck.getBoundingClientRect().top);
    const step = hold + swap;
    const current = Math.min(cards.length - 1, Math.floor(distance / step));
    const fraction = Math.max(0, Math.min(1, (distance - current * step - hold) / swap));
    const eased = fraction * fraction * (3 - 2 * fraction);

    cards.forEach((card, index) => {
      const ahead = index - current;
      let offset = 0;
      if (ahead === 1) offset = height * (1 - eased);
      if (ahead > 1) offset = height + (ahead - 1 - eased) * peek;
      card.style.setProperty('--entry-offset', offset + 'px');
      card.inert = ahead !== 0;
    });
  }

  function sizeCards() {
    pinTop = parseFloat(getComputedStyle(deck.closest('.watch-sheet')).paddingTop);
    height = Math.max(...cards.map(card => card.offsetHeight));
    // Measure through the heading's last line, including the card's top padding.
    peek = Math.ceil(Math.max(...headings.slice(1).map((heading, i) =>
      heading.getBoundingClientRect().bottom - cards[i + 1].getBoundingClientRect().top
    ))) + 8;
    const previewHeight = peek * (cards.length - 1);
    hold = height * .32;
    swap = height * .5;
    const fits = !reduce.matches && height + pinTop + previewHeight <= window.innerHeight;
    deck.classList.toggle('is-stacked', fits);
    deck.style.setProperty('--preview-height', previewHeight + 'px');
    deck.style.setProperty('--swap-distance', ((cards.length - 1) * (hold + swap) + hold) + 'px');
    deck.parentElement.style.setProperty('--card-height', height + 'px');
    if (fits) positionCards();
    else cards.forEach(card => { card.inert = false; });
  }

  const cardSizes = new ResizeObserver(sizeCards);
  cards.forEach(card => cardSizes.observe(card));
  headings.forEach(heading => cardSizes.observe(heading));
  window.addEventListener('scroll', positionCards, {passive:true});
  window.addEventListener('resize', sizeCards);
  reduce.addEventListener('change', sizeCards);
  sizeCards();
}
