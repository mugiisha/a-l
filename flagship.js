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

const stage = document.querySelector('.card-stage');
if (stage) {
  const buttons = Array.from(stage.querySelectorAll('h2 button'));
  const cards = buttons.map(button => button.closest('.spec-card'));
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));

  // Use the larger specification card as the reading area for all three cards.
  function measureCards() {
    const headingHeights = buttons.map((button, index) =>
      button.offsetHeight + 2 * cards[index].clientTop);
    const heights = panels.slice(0, 2).map((panel, index) =>
      headingHeights[index] + panel.scrollHeight);
    stage.style.setProperty('--active-card-height', Math.ceil(Math.max(...heights)) + 'px');
    cards.forEach((card, index) => card.style.setProperty('--closed-height', headingHeights[index] + 'px'));
  }

  function activate(selected) {
    buttons.forEach((button, index) => {
      const active = button === selected;
      cards[index].classList.toggle('is-active', active);
      button.setAttribute('aria-expanded', String(active));
      panels[index].inert = !active;
    });
  }
  measureCards();
  activate(buttons[0]);
  stage.classList.add('interactive');
  buttons.forEach(button => button.addEventListener('click', () => activate(button)));
  const cardWidths = new ResizeObserver(measureCards);
  buttons.forEach(button => cardWidths.observe(button));
  document.fonts.ready.then(measureCards);
  measureCards();
}

const photos = document.querySelector('#watch-photos');
if (photos) {
  const controls = document.querySelector('.gallery-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const count = photos.children.length;
  let index = 0;
  function syncGallery() {
    index = Math.round(photos.scrollLeft / photos.clientWidth);
    previous.disabled = index === 0;
    next.disabled = index === count - 1;
    controls.querySelector('span').textContent = (index + 1) + ' / ' + count;
  }
  function move(direction) {
    const target = Math.max(0, Math.min(count - 1, index + direction));
    photos.scrollTo({left: target * photos.clientWidth, behavior: reduce.matches ? 'instant' : 'smooth'});
  }
  previous.onclick = () => move(-1);
  next.onclick = () => move(1);
  photos.addEventListener('scroll', syncGallery, {passive:true});
  photos.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  });
  new ResizeObserver(syncGallery).observe(photos);
  syncGallery();
}

const copy = document.querySelector('#heritage-copy');
if (copy) {
  const mobile = matchMedia('(max-width:850px)');
  const controls = document.querySelector('.story-pages');
  const [previous, next] = controls.querySelectorAll('button');
  const label = controls.querySelector('span');
  let page = 0;
  let count = 1;
  let stride = 0;

  function showPage(index) {
    page = Math.max(0, Math.min(count - 1, index));
    copy.scrollLeft = page * stride;
    label.textContent = (page + 1) + ' / ' + count;
    previous.disabled = page === 0;
    next.disabled = page === count - 1;
  }

  function layoutPages() {
    copy.style.removeProperty('--story-height');
    controls.hidden = true;
    if (!mobile.matches) {
      copy.scrollLeft = 0;
      page = 0;
      return;
    }
    stride = copy.clientWidth + parseFloat(getComputedStyle(copy).columnGap);
    const pageCount = () => Math.round((copy.scrollWidth - copy.clientWidth) / stride) + 1;
    if (pageCount() === 1) {
      count = 1;
      showPage(0);
      return;
    }
    controls.hidden = false;
    count = pageCount();
    // Find the shortest column height that still fits the same number of pages.
    // This distributes the existing text across pages without shrinking the type.
    let low = 1;
    let high = copy.clientHeight;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      copy.style.setProperty('--story-height', mid + 'px');
      if (pageCount() > count) low = mid + 1;
      else high = mid;
    }
    copy.style.setProperty('--story-height', high + 'px');
    showPage(page);
  }

  previous.onclick = () => showPage(page - 1);
  next.onclick = () => showPage(page + 1);
  new ResizeObserver(layoutPages).observe(copy.parentElement);
  mobile.addEventListener('change', layoutPages);
  document.fonts.ready.then(layoutPages);
}
