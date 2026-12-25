import {useEffect as effect} from 'react'
// Original Little Gem controllers. One React root per static document.
export function useMotion(ready){
 effect(()=>{
 if(!ready)return
 const root=document.getElementById('app')
 if(root.dataset.initialized)return
 root.dataset.initialized='true'
const menu = document.querySelector('#site-menu');
const toggle = document.querySelector('.menu-toggle');
const details = document.querySelector('#detail-dialog');
const detailContent = document.querySelector('#detail-content');
function lockScroll() { document.body.classList.toggle('modal-open', menu.open || details.open || document.querySelector('#reservation-panel')?.open); }
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let closingMenu = null;
function openMenu() {
 if (menu.open || closingMenu) return;
 menu.showModal();
 menu.scrollTop = 0;
 toggle.setAttribute('aria-expanded', 'true');
 lockScroll();
 // Commit the starting state before transitioning to the open state.
 void menu.offsetWidth;
 menu.classList.add('is-visible');
}
function closeMenu() {
 if (closingMenu) return closingMenu;
 if (!menu.open) return Promise.resolve();
 menu.classList.remove('is-visible');
 closingMenu = new Promise(resolve => {
  const finish = () => {
   menu.removeEventListener('transitionend', onEnd);
   clearTimeout(fallback);
   menu.close();
   toggle.setAttribute('aria-expanded', 'false');
   lockScroll();
   resolve();
  };
  const onEnd = event => { if (event.target === menu && event.propertyName === 'transform') finish(); };
  const fallback = setTimeout(finish, reducedMotion.matches ? 0 : 800);
  menu.addEventListener('transitionend', onEnd);
 }).finally(() => { closingMenu = null; });
 return closingMenu;
}
toggle.addEventListener('click', openMenu);
menu.querySelector('.menu-close').addEventListener('click', closeMenu);
menu.addEventListener('cancel', event => { event.preventDefault(); closeMenu(); });
menu.addEventListener('close', () => { menu.classList.remove('is-visible'); toggle.setAttribute('aria-expanded', 'false'); lockScroll(); });
menu.querySelectorAll('a[href^="#"]:not([data-feature])').forEach(link => link.addEventListener('click', async event => {
 event.preventDefault();
 await closeMenu();
 const target = document.querySelector(link.getAttribute('href'));
 target?.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
}));
document.querySelector('.detail-close').addEventListener('click', () => details.close());
details.addEventListener('close', lockScroll);
details.addEventListener('click', event => { if (event.target === details) { const box = details.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) details.close(); } });
// Reveal editorial content once, with deeper motion for home and room content.
;(() => {
 if (!('IntersectionObserver' in window) || !Element.prototype.animate || reducedMotion.matches) return;
 const isHome = Boolean(document.querySelector('.homepage-banner'));
 const isRooms = document.body.classList.contains('page-rooms');
 const isRoomDetail = document.body.classList.contains('page-room-detail');
 const usesDeepReveal = element => isHome || ((isRooms || isRoomDetail) && !element.closest('.site-footer'));
 const selectors = isHome ? [
  '.editorial-welcome:not(.welcome-lantern) .editorial-welcome-copy > :not(figure)', '.editorial-welcome-photo',
  '.welcome-signature-photo > img', '.welcome-signature-detail > img',
  '.home-room-carousel-heading > *', '.home-room-slide-photo', '.home-room-card-copy', '.home-room-collection-footer > *',
  '.home-dining-heading > *', '.home-dining-preview', '.home-dining-options > p', '.home-dining-options nav > a', '.home-dining-more', '.home-dining-side-photo',
  '.home-wellness-detail > img',
  '.comforts-heading > *', '.comforts-grid > a', '.all-amenities',
  '.editorial-section-heading > *', '.room-editorial-image', '.room-editorial-copy > *', '.rooms-collection-link',
  '.editorial-dining-hero', '.editorial-dining-story > *',
  '.wellness-editorial-heading > *', '.wellness-editorial-photo', '.wellness-editorial-statement > *',
  '.experience-editorial-heading > *', '.experience-editorial-card',
  '.editorial-closing > *', '.location-map-interactive', '.location-map-frame',
  '.location-map-copy > *', '.footer-top > *', '.footer-main > *', '.footer-rule', '.footer-bottom'
 ] : [
  '.page-hero-copy > *', '.intro > h1', '.intro > h2', '.intro-copy > p', '.welcome-images', '.welcome-story-link',
  '.section-heading', '.section-action', '.rooms-carousel', '.rooms-grid > .room-card',
  '.page-rooms .room-list-image', '.page-rooms .room-list-copy > *',
  '.page-room-detail .room-detail-heading > *', '.page-room-detail .room-page-gallery',
  '.page-room-detail .room-page-intro > *', '.page-room-detail .room-page-amenities > h2', '.page-room-detail .room-page-amenities li',
  '.page-room-detail .room-detail-rules > h2', '.page-room-detail .room-policy > h3', '.page-room-detail .room-policy li', '.page-room-detail .room-arrival-note',
  '.page-room-detail .other-rooms-heading',
  '.dining-gallery > img', '.dining-feature-main', '.dining-feature-copy', '.dining-feature-details', '.venue > img', '.venue-slider', '.venue-copy', '.wellness-image', '.wellness-copy',
  '.page-story > *', '.page-note > *', '.page-next > *', '.earth-shop-layout > *',
  '.purpose-card', '.contact-layout > *', '.offer-heading', '.offer-tier', '.gallery-item', '.footer-main > *', '.footer-rule', '.copyright',
  '.activities-intro > *', '.activity-story figure', '.activity-story-copy > *', '.activities-enquiry > *', '.destination-heading', '.destination-grid', '.destination-page-intro', '.destination-stop > img', '.destination-stop-copy'
 ];
 const targets = [...document.querySelectorAll(selectors.join(','))];
 const running = new Set();
 const prepared = new Map();
 const mobile = window.matchMedia('(max-width:700px)');
 const motion = element => {
  const deepReveal = usesDeepReveal(element);
  const siblings = targets.filter(target => target.parentElement === element.parentElement);
  const delay = Math.min(Math.max(siblings.indexOf(element), 0), deepReveal ? 3 : 2) * (deepReveal ? 160 : 100);
  const offset = deepReveal ? (mobile.matches ? 52 : 88) : (mobile.matches ? 18 : 28);
  const frames = deepReveal ? [
   {opacity:0, transform:`translate3d(0, ${offset}px, 0)`},
   {opacity:.35, transform:`translate3d(0, ${offset * .3}px, 0)`, offset:.4},
   {opacity:1, transform:'translate3d(0, 0, 0)'}
  ] : [
   {opacity:0, transform:`translate3d(0, ${offset}px, 0)`},
   {opacity:1, transform:'translate3d(0, 0, 0)'}
  ];
  const animation = element.animate(frames, {duration:deepReveal ? 2000 : 1100, delay, easing:deepReveal ? 'cubic-bezier(.2,.65,.25,1)' : 'cubic-bezier(.16,1,.3,1)', fill:deepReveal ? 'both' : 'backwards'});
  running.add(animation);
  const cleanup = () => { running.delete(animation); prepared.delete(element); };
  animation.onfinish = () => { cleanup(); animation.cancel(); };
  animation.oncancel = cleanup;
  return animation;
 };
 // Prepare blocks with deeper motion before they enter view to avoid a first-frame flash.
 targets.forEach(element => {
  if (!usesDeepReveal(element) || element.contains(document.activeElement)) return;
  const animation = motion(element);
  animation.pause();
  animation.currentTime = 0;
  prepared.set(element, animation);
 });
 const reveal = (entries, observer) => {
  entries.forEach(entry => {
   if (!entry.isIntersecting) return;
   observer.unobserve(entry.target);
   if (reducedMotion.matches || entry.target.contains(document.activeElement)) {
    prepared.get(entry.target)?.cancel();
    return;
   }
   const animation = prepared.get(entry.target);
   if (animation) animation.play();
   else if (!usesDeepReveal(entry.target)) motion(entry.target);
  });
 };
 const standardObserver = new IntersectionObserver(reveal, {rootMargin:'0px 0px -32px 0px'});
 const deepObserver = new IntersectionObserver(reveal, {rootMargin:'0px 0px -24px 0px'});
 const observerFor = element => usesDeepReveal(element) ? deepObserver : standardObserver;
 targets.forEach(target => observerFor(target).observe(target));
 // Reveal focused content immediately so keyboard navigation stays usable.
 document.addEventListener('focusin', event => {
  running.forEach(animation => {
   if (animation.effect.target.contains(event.target)) {
    observerFor(animation.effect.target).unobserve(animation.effect.target);
    animation.cancel();
   }
  });
 });
 const stop = () => {
  standardObserver.disconnect();
  deepObserver.disconnect();
  running.forEach(animation => animation.cancel());
 };
 reducedMotion.addEventListener('change', event => { if (event.matches) stop(); });
 window.addEventListener('pagehide', stop);
})();

// Reveal the masthead when scrolling up; hide it when scrolling down.
;(() => {
 const header = document.querySelector('.site-header');
 if (!header) return;
 let scheduled = false;
 let previousY = Math.max(0, window.scrollY);
 let direction = 0, distance = 0;
 const update = () => {
  const y = Math.max(0, window.scrollY);
  const delta = y - previousY;
  const nextDirection = Math.sign(delta);
  if (nextDirection && nextDirection !== direction) {distance = 0;direction = nextDirection;}
  distance += Math.abs(delta);
  if (y < header.offsetHeight || document.body.classList.contains('modal-open')) {
   header.classList.remove('is-header-hidden');
  } else if (distance > 10) {
   header.classList.toggle('is-header-hidden', direction > 0);
  }
  previousY = y;
  header.classList.toggle('is-scrolled', y > 64);
  scheduled = false;
 };
 window.addEventListener('scroll', () => {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(update);
 }, {passive:true});
 header.addEventListener('focusin', () => header.classList.remove('is-header-hidden'));
 window.addEventListener('pageshow', update);
 update();
})();

// Browse the gallery by category and inspect an image in the shared dialog.
const galleryGrid = document.querySelector('.gallery-grid');
if (galleryGrid) {
 document.querySelectorAll('[data-gallery-filter]').forEach(button => {
  button.addEventListener('click', () => {
   const category = button.dataset.galleryFilter;
   document.querySelectorAll('[data-gallery-filter]').forEach(control => control.setAttribute('aria-pressed', String(control === button)));
   galleryGrid.querySelectorAll('.gallery-item').forEach(item => { item.hidden = category !== 'All' && item.dataset.category !== category; });
  });
 });
 let galleryPhotos = [], galleryIndex = 0;
 const showGalleryPhoto = () => {
  const item = galleryPhotos[galleryIndex];
  const photo = item.querySelector('img').cloneNode();
  photo.loading = 'eager'; photo.className = 'gallery-full-photo';
  const title = document.createElement('h2');
  title.id = 'detail-title'; title.textContent = item.querySelector('span').textContent;
  const controls = document.createElement('div');
  controls.className = 'room-detail-controls';
  controls.innerHTML = `<button type="button" data-gallery-step="-1" aria-label="Previous gallery photo">←</button><span aria-live="polite">${galleryIndex + 1} / ${galleryPhotos.length}</span><button type="button" data-gallery-step="1" aria-label="Next gallery photo">→</button>`;
  controls.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
   const step = Number(button.dataset.galleryStep);
   galleryIndex = (galleryIndex + step + galleryPhotos.length) % galleryPhotos.length;
   showGalleryPhoto();
   detailContent.querySelector(`[data-gallery-step="${step}"]`).focus({preventScroll:true});
  }));
  detailContent.replaceChildren(photo, title, controls);
 };
 galleryGrid.addEventListener('click', event => {
  const item = event.target.closest('.gallery-item');
  if (!item) return;
  galleryPhotos = [...galleryGrid.querySelectorAll('.gallery-item:not([hidden])')];
  galleryIndex = galleryPhotos.indexOf(item);
  showGalleryPhoto();
  details.showModal(); details.scrollTop = 0;
  lockScroll();
 });
 details.addEventListener('keydown', event => {
  if (!detailContent.querySelector('.gallery-full-photo') || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  galleryIndex = (galleryIndex + (event.key === 'ArrowRight' ? 1 : -1) + galleryPhotos.length) % galleryPhotos.length;
  showGalleryPhoto();
 });
}

// Swipeable restaurant gallery with keyboard and button navigation.
document.querySelectorAll('.venue-slider').forEach(gallery => {
 const track = gallery.querySelector('.venue-slider-track');
 const buttons = gallery.querySelectorAll('[data-venue-step]');
 const count = gallery.querySelector('.venue-slider-count');
 const total = track.children.length;
 if (gallery.classList.contains('dining-feature-main')) {
  const photos = [...track.children];
  let current = 0;
  gallery.classList.add('is-autoplay');
  track.setAttribute('aria-live', 'off');
  const show = index => {
   current = (index + total) % total;
   photos.forEach((photo, i) => {
    photo.classList.toggle('is-active', i === current);
    photo.setAttribute('aria-hidden', String(i !== current));
   });
  };
  show(0);
  setInterval(() => {
   if (!document.hidden) show(current + 1);
  }, 5000);
  track.addEventListener('keydown', event => {
   if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
   event.preventDefault();
   show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  return;
 }
 const update = () => {
  const index = Math.round(track.scrollLeft / track.clientWidth);
  count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  buttons[0].disabled = index === 0;
  buttons[1].disabled = index === total - 1;
 };
 const step = delta => {
  const index = Math.max(0, Math.min(total - 1, Math.round(track.scrollLeft / track.clientWidth) + delta));
  track.scrollTo({left: index * track.clientWidth, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
 };
 buttons.forEach(button => button.addEventListener('click', () => step(Number(button.dataset.venueStep))));
 track.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault(); step(event.key === 'ArrowRight' ? 1 : -1);
 });
 track.addEventListener('scroll', update, {passive:true});
 update();
});

document.querySelector('.footer-back-top')?.addEventListener('click', () => { window.scrollTo({top:0,behavior:reducedMotion.matches?'instant':'smooth'}); });
// One photograph advances at a time; the centre remains the largest frame.
;(() => {
 const section = document.querySelector('.dining-motion');
 if (!section) return;
 const group = section.querySelector('.dining-image-group');
 const photos = Array.from(group.children).map(photo => photo.cloneNode(true));
 const ribbon = section.querySelector('.dining-marquee-group');
 const ribbonCopy = ribbon.cloneNode(true);
 ribbonCopy.setAttribute('aria-hidden', 'true');
 ribbon.parentElement.append(ribbonCopy);
 const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
 let current = 1, moving = false, timer;
 const render = () => {
  group.replaceChildren();
  for (let slot = -2; slot <= 2; slot++) {
   const photo = photos[(current + slot + photos.length * 2) % photos.length].cloneNode(true);
   photo.style.setProperty('--slot', slot);
   photo.classList.toggle('is-centre', slot === 0);
   if (Math.abs(slot) > 1) { photo.setAttribute('aria-hidden', 'true'); photo.tabIndex = -1; }
   group.append(photo);
  }
 };
 const advance = () => {
  if (moving || reduced.matches || document.hidden || section.classList.contains('is-paused') || document.activeElement?.closest('.dining-atmosphere-photo')) return;
  moving = true;
  Array.from(group.children).forEach((photo, index) => {
   const slot = index - 3;
   photo.style.setProperty('--slot', slot);
   photo.classList.toggle('is-centre', slot === 0);
  });
  timer = window.setTimeout(() => { current = (current + 1) % photos.length; render(); moving = false; }, 1300);
 };
 render();
 const interval = window.setInterval(advance, 5000);
 window.addEventListener('pagehide', () => { clearInterval(interval); clearTimeout(timer); });
})();

// A restrained scroll drift for the two decorative dining cutouts.
;(() => {
 const intro = document.querySelector('.dining-introduction');
 if (!intro) return;
 const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
 let queued = false;
 const update = () => {
  queued = false;
  const rect = intro.getBoundingClientRect();
  const drift = reduced.matches ? 0 : Math.max(-100, Math.min(100, (innerHeight / 2 - rect.top - rect.height / 2) * (innerWidth > 700 ? .22 : .12)));
  intro.querySelector('.dining-decoration-left').style.setProperty('--dining-drift', `${drift}px`);
  intro.querySelector('.dining-decoration-right').style.setProperty('--dining-drift', `${-drift}px`);
 };
 const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
 window.addEventListener('scroll', schedule, { passive: true });
 window.addEventListener('resize', schedule);
 reduced.addEventListener('change', schedule);
 update();
})();

// Highlight the current section in the shared masthead.
 document.querySelectorAll('.header-nav-main a').forEach(link => {
  if (new URL(link.href, location.href).pathname === location.pathname) link.setAttribute('aria-current', 'page');
 });

// One visual language for navigation arrows, including dynamically opened galleries.
;(() => {
 const directions = {'→':'right','›':'right','←':'left','‹':'left','↑':'up','↓':'down','↗':'diagonal'};
 const controlSelector = '.hero-arrow,.room-arrow,.home-room-arrow,.destination-carousel-arrow,.other-rooms-arrow,[data-photo-step],[data-gallery-step],[data-room-step],[data-venue-step],[data-other-step],[data-month-step],[data-month],.room-lightbox-prev,.room-lightbox-next,.subscribe-form button[type="submit"]';
 const normalize = root => {
  if (!(root instanceof Element || root instanceof Document)) return;
  const nodes = [...root.querySelectorAll('span,button')];
  if (root instanceof Element && root.matches('span,button')) nodes.unshift(root);
  nodes.forEach(node => {
   const text = node.textContent.trim();
   if (node.children.length || !directions[text]) return;
   node.classList.add(node.tagName === 'BUTTON' ? 'gem-arrow-control' : 'gem-arrow-icon');
   node.dataset.arrowDirection = directions[text];
   if (node.tagName === 'SPAN') node.setAttribute('aria-hidden','true');
  });
  const controls = [...root.querySelectorAll(controlSelector)];
  if (root instanceof Element && root.matches(controlSelector)) controls.unshift(root);
  controls.forEach(node => {
   node.classList.add('gem-arrow-control');
   if (!node.dataset.arrowDirection) {
    const previous = /prev/.test(node.className) || [...node.attributes].some(a => /^data-.*step$|^data-month$/.test(a.name) && a.value === '-1');
    node.dataset.arrowDirection = previous ? 'left' : 'right';
   }
  });
  root.querySelectorAll('.footer-back-top svg').forEach(node => {
   node.classList.add('gem-arrow-icon');node.dataset.arrowDirection='up';
  });
 };
 normalize(document);
 new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(normalize))).observe(document.body,{childList:true,subtree:true});
})();

 window.addEventListener('lg-reserve',async event=>{
  if(menu.open)await closeMenu()
  event.detail()
 })

// hero-video.js
;(() => {
 const hero = document.querySelector('.hero-video');
 if (!hero || !window.Vimeo) return;
 const player = new Vimeo.Player(hero.querySelector('iframe'));
 // Keep controls available while the video fades back to the poster on pause.
 const revealVideo = ({ seconds }) => {
  if (seconds <= 0) return;
  hero.classList.add('is-video-playing');
  hero.classList.add('is-video-ready');
 };
 player.on('timeupdate', revealVideo);
 player.on('pause', () => hero.classList.remove('is-video-playing'));
 const controls = hero.querySelector('.hero-video-controls');
 const play = controls.querySelector('[data-video-play]');
 const sound = controls.querySelector('[data-video-sound]');
 const labels = {
  en: ['Play video', 'Pause video', 'Unmute video', 'Mute video'],
  vi: ['Phát video', 'Tạm dừng video', 'Bật âm thanh', 'Tắt âm thanh'],
  ja: ['動画を再生', '動画を一時停止', '音声をオン', '音声をオフ']
 }[document.documentElement.lang] || ['Play video', 'Pause video', 'Unmute video', 'Mute video'];
 const sync = async () => {
  const [paused, muted, volume] = await Promise.all([player.getPaused(), player.getMuted(), player.getVolume()]);
  play.classList.toggle('is-playing', !paused);
  play.setAttribute('aria-label', labels[paused ? 0 : 1]);
  const silent = muted || volume === 0;
  sound.classList.toggle('is-audible', !silent);
  sound.setAttribute('aria-label', labels[silent ? 2 : 3]);
 };
 const act = (button, callback) => async () => {
  button.disabled = true;
  try { await callback(); await sync(); }
  catch (error) { console.warn('Banner video control unavailable:', error); }
  finally { button.disabled = false; }
 };
 play.addEventListener('click', act(play, async () => {
  if (await player.getPaused()) await player.play();
  else await player.pause();
 }));
 sound.addEventListener('click', act(sound, async () => {
  const silent = await player.getMuted() || await player.getVolume() === 0;
  if (silent) { await player.setVolume(1); await player.setMuted(false); }
  else await player.setMuted(true);
 }));
 ['play', 'pause', 'volumechange'].forEach(event => player.on(event, () => sync().catch(() => {})));
 player.ready().then(async () => {
  await player.setLoop(true);
  await player.setMuted(true);
  await player.setVolume(0);
  // Retry autoplay as soon as the player is ready; never turn audio on here.
  player.play().catch(() => {});
  await sync();
  controls.hidden = false;
 }).catch(() => {});
})();


// home-sections.js
// Reveal the welcome in layers while the curved section edge stays still.
;(() => {
 const section = document.querySelector('.welcome-lantern');
 const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
 if (!section || reduced.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
 const targets = [section.querySelector('.welcome-lantern-art img'), ...section.querySelectorAll('.editorial-welcome-copy > *')].filter(Boolean);
 const animations = targets.map((element, index) => {
  const artwork = index === 0;
  const animation = element.animate([
   {opacity:0, transform:`translate3d(0, ${artwork ? 36 : 58}px, 0) scale(${artwork ? .975 : .99})`},
   {opacity:1, transform:'translate3d(0, 0, 0) scale(1)'}
  ], {duration:artwork ? 2000 : 1600, delay:index * 220, easing:'cubic-bezier(.16,1,.3,1)', fill:'both'});
  animation.pause();
  return animation;
 });
 const finish = () => animations.forEach(animation => animation.cancel());
 const observer = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  observer.disconnect();
  animations.forEach(animation => animation.play());
  Promise.all(animations.map(animation => animation.finished.catch(() => {}))).then(finish);
 }, {threshold:0, rootMargin:'0px 0px -15% 0px'});
 observer.observe(section);
 reduced.addEventListener('change', event => {if (event.matches) {observer.disconnect();finish();}});
})();

// One room at a time, with image, facts and direct navigation.
;(() => {
 const viewport = document.querySelector('.home-room-carousel-window');
 const cards = [...(viewport?.querySelectorAll('.home-room-slide') || [])];
 if (!cards.length) return;
 const dots = document.querySelector('.home-room-dots');
 let index = 0, moving = false;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const fitTitle = () => {
  cards.forEach(card => card.querySelector('h3').style.removeProperty('font-size'));
 };
 const render = () => {
  cards.forEach((card,i) => {
   const active = i === index;
   card.classList.toggle('is-active',active);
   card.hidden = !active; card.inert = !active;
   card.setAttribute('aria-hidden',String(!active));
  });
  [...dots.children].forEach((dot,i) => dot.setAttribute('aria-pressed',String(i === index)));
  fitTitle();
 };
 const goTo = async (next,direction) => {
  if (moving || next === index) return;
  const outgoing = cards[index];
  index = next; render();
  if (reduced.matches) return;
  moving = true;
  outgoing.hidden = false;
  outgoing.classList.add('is-room-leaving');
  outgoing.style.willChange = 'transform, opacity';
  cards[index].style.willChange = 'transform, opacity';
  const options = {duration:1000,easing:'cubic-bezier(.45,0,.2,1)',fill:'both'};
  const animations = [
   outgoing.animate([{transform:'translateX(0)',opacity:1},{transform:`translateX(${-direction*100}%)`,opacity:0}],options),
   cards[index].animate([{transform:`translateX(${direction*100}%)`,opacity:0},{transform:'translateX(0)',opacity:1}],options)
  ];
  await Promise.allSettled(animations.map(animation => animation.finished));
  animations.forEach(animation => animation.cancel());
  outgoing.hidden = true;outgoing.classList.remove('is-room-leaving');
  outgoing.style.removeProperty('will-change');
  cards[index].style.removeProperty('will-change');
  moving = false;
 };
 cards.forEach((card,i) => {
  const button = document.createElement('button');
  button.type = 'button'; button.setAttribute('aria-label',card.querySelector('h3').textContent);
  button.addEventListener('click',() => goTo(i,i>index?1:-1)); dots.append(button);
 });
 const navigate = direction => goTo((index+direction+cards.length)%cards.length,direction);
 viewport.querySelector('.home-room-arrow-prev').addEventListener('click',()=>navigate(-1));
 viewport.querySelector('.home-room-arrow-next').addEventListener('click',()=>navigate(1));
 viewport.addEventListener('keydown',event=>{
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();navigate(event.key==='ArrowRight'?1:-1);
 });
 let touchX;
 viewport.addEventListener('touchstart',event=>{touchX=event.changedTouches[0].clientX;},{passive:true});
 viewport.addEventListener('touchend',event=>{
  const delta=event.changedTouches[0].clientX-touchX;
  if(Math.abs(delta)>50)navigate(delta<0?1:-1);
 },{passive:true});
 render();
 new ResizeObserver(fitTitle).observe(viewport);
 document.fonts.ready.then(fitTitle);
 let visible = false, hovered = false;
 new IntersectionObserver(entries => {visible = entries[0].isIntersecting;}, {threshold:.2}).observe(viewport);
 viewport.addEventListener('pointerenter', () => {hovered = true;});
 viewport.addEventListener('pointerleave', () => {hovered = false;});
 setInterval(() => {
  if (visible && !hovered && !document.hidden && !reduced.matches && !viewport.contains(document.activeElement)) navigate(1);
 }, 5000);
})();

// Full-width dining panorama, with venue navigation and a gentle crossfade.
;(() => {
 const section = document.querySelector('.dining-panorama');
 if (!section) return;
 const slides = [...section.querySelectorAll('.dining-panorama-slide')];
 const dots = [...section.querySelectorAll('[data-dining-index]')];
 let index = 0, moving = false;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const show = async (next,direction=1) => {
  if (next === index || moving) return;
  const outgoing = slides[index];
  index = next;
  const incoming = slides[index];
  incoming.hidden = false;incoming.classList.add('is-active');
  outgoing.inert = true;
  dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===index)));
  if (!reduced.matches) {
   moving = true;
   outgoing.classList.add('is-dining-leaving');
   outgoing.style.willChange = incoming.style.willChange = 'transform';
   const options={duration:1000,easing:'cubic-bezier(.45,0,.2,1)',fill:'both'};
   const animations=[
    outgoing.animate([{transform:'translateX(0)'},{transform:`translateX(${-direction*100}%)`}],options),
    incoming.animate([{transform:`translateX(${direction*100}%)`},{transform:'translateX(0)'}],options)
   ];
   await Promise.allSettled(animations.map(animation=>animation.finished));
   animations.forEach(animation=>animation.cancel());
   outgoing.style.removeProperty('will-change');incoming.style.removeProperty('will-change');
  }
  outgoing.hidden=true;outgoing.classList.remove('is-active','is-dining-leaving');
  incoming.inert=false;moving=false;
 };
 const move = direction => show((index+direction+slides.length)%slides.length,direction);
 section.querySelectorAll('[data-dining-step]').forEach(button=>button.addEventListener('click',()=>move(Number(button.dataset.diningStep))));
 dots.forEach((dot,i)=>dot.addEventListener('click',()=>show(i,i>index?1:-1)));
 section.addEventListener('keydown',event=>{
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();move(event.key==='ArrowRight'?1:-1);
 });
 let startX;
 section.addEventListener('touchstart',event=>{startX=event.changedTouches[0].clientX;},{passive:true});
 section.addEventListener('touchend',event=>{const delta=event.changedTouches[0].clientX-startX;if(Math.abs(delta)>50)move(delta<0?1:-1);},{passive:true});
 let visible = false, hovered = false;
 new IntersectionObserver(entries => {visible=entries[0].isIntersecting;},{threshold:.2}).observe(section);
 section.addEventListener('pointerenter',()=>{hovered=true;});
 section.addEventListener('pointerleave',()=>{hovered=false;});
 setInterval(()=>{
  if (visible && !hovered && !document.hidden && !reduced.matches && !section.contains(document.activeElement)) move(1);
 },5000);
})();

// Destination cards loop from right to left and support manual navigation.
;(() => {
 const carousel = document.querySelector('.destination-carousel');
 if (!carousel) return;
 const viewport = carousel.querySelector('.destination-carousel-window');
 const track = carousel.querySelector('.experience-editorial-grid');
 const cards = [...track.children];
 cards.forEach(card => {
  const clone = card.cloneNode(true);
  clone.setAttribute('aria-hidden','true'); clone.tabIndex = -1;
  track.append(clone);
 });
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 let index = 0, moving = false, visible = false, hovered = false;
 const position = () => {
  const step = cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
  track.style.transform = `translate3d(${-index * step}px,0,0)`;
 };
 const move = direction => {
  if (moving) return;
  if (direction < 0 && index === 0) {
   track.style.transition = 'none'; index = cards.length; position(); void track.offsetWidth;
  }
  index += direction; moving = !reduced.matches;
  track.style.transition = reduced.matches ? 'none' : 'transform 900ms cubic-bezier(.22,1,.36,1)';
  position();
  if (reduced.matches && index === cards.length) {index = 0; position();}
 };
 track.addEventListener('transitionend', event => {
  if (event.propertyName !== 'transform') return;
  if (index === cards.length) {track.style.transition = 'none'; index = 0; position();}
  moving = false;
 });
 carousel.querySelector('.destination-carousel-prev').addEventListener('click', () => move(-1));
 carousel.querySelector('.destination-carousel-next').addEventListener('click', () => move(1));
 carousel.addEventListener('pointerenter', () => {hovered = true;});
 carousel.addEventListener('pointerleave', () => {hovered = false;});
 viewport.addEventListener('keydown', event => {
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1);
 });
 new IntersectionObserver(entries => {visible = entries[0].isIntersecting;},{threshold:.15}).observe(viewport);
 new ResizeObserver(() => {track.style.transition = 'none'; moving = false; position();}).observe(viewport);
 const timer = setInterval(() => {
  if (visible && !hovered && !document.hidden && !reduced.matches && !carousel.contains(document.activeElement)) move(1);
 },3000);
 window.addEventListener('pagehide',() => clearInterval(timer));
})();

// Subtle, independently eased movement for the lantern and its signature.
;(() => {
 const art = document.querySelector('.welcome-lantern-art');
 if (!art || !('IntersectionObserver' in window)) return;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 let visible = false, frame = 0, value = 0, target = 0, previousTime = 0;
 const draw = time => {
  const elapsed = previousTime ? Math.min(time - previousTime, 48) : 16.67;
  previousTime = time;
  value += (target - value) * (1 - Math.exp(-elapsed / 320));
  art.style.setProperty('--lantern-scroll', `${(value * 32).toFixed(2)}px`);
  art.style.setProperty('--slogan-scroll', `${(value * 64).toFixed(2)}px`);
  frame = Math.abs(target - value) > .001 && visible && !reduced.matches ? requestAnimationFrame(draw) : 0;
 };
 const update = () => {
  if (!visible || reduced.matches) return;
  const rect = art.getBoundingClientRect();
  target = Math.max(-1, Math.min(1, (innerHeight * .5 - rect.top - rect.height * .45) / innerHeight));
  if (!frame) {previousTime = 0;frame = requestAnimationFrame(draw);}
 };
 new IntersectionObserver(entries => {
  visible = entries[0].isIntersecting;
  if (visible) update();
  else {cancelAnimationFrame(frame);frame = 0;}
 }, {rootMargin:'60px'}).observe(art);
 addEventListener('scroll', update, {passive:true});
 addEventListener('resize', update, {passive:true});
 reduced.addEventListener('change', () => {
  if (reduced.matches) {cancelAnimationFrame(frame);frame = 0;value = target = 0;art.style.removeProperty('--lantern-scroll');art.style.removeProperty('--lantern-tilt');art.style.removeProperty('--slogan-scroll');}
  else update();
 });
})();


// room-page.js
;(() => {
 const track = document.querySelector('.room-page-track');
 if (!track) return;
 const originals = [...track.children];
 const total = originals.length;
 const buttons = [...document.querySelectorAll('[data-room-step]')];
 const count = document.querySelector('.room-page-count');
 const reduce = matchMedia('(prefers-reduced-motion: reduce)');
 const gallery = track.closest('.room-page-gallery');
 // Matching runs on either side allow the last and first photos to meet naturally.
 const cloneRun = () => {
  const fragment = document.createDocumentFragment();
  originals.forEach(photo => {
   const clone = photo.cloneNode();
   clone.alt = ''; clone.setAttribute('aria-hidden', 'true');
   clone.removeAttribute('fetchpriority');
   fragment.append(clone);
  });
  return fragment;
 };
 track.prepend(cloneRun()); track.append(cloneRun());
 const photos = [...track.children];
 let selected = total, timer, autoplayTimer, moving = false;
 let inView = true, touching = false;
 const logicalIndex = () => ((selected % total) + total) % total;
 const offset = i => {
  const box = photos[i].getBoundingClientRect();
  return track.scrollLeft + box.left - track.getBoundingClientRect().left - (track.clientWidth - box.width) / 2;
 };
 const jump = i => {
  track.style.scrollSnapType = 'none';
  track.scrollTo({left:offset(i), behavior:'instant'});
  requestAnimationFrame(() => {track.style.scrollSnapType = '';});
 };
 const updateCount = () => {
  count.textContent = `${String(logicalIndex() + 1).padStart(2,'0')} / ${String(total).padStart(2,'0')}`;
  buttons.forEach(button => {button.disabled = total < 2;});
 };
 const settle = () => {
  if (touching) return;
  selected = photos.reduce((best, _, i) => Math.abs(offset(i) - track.scrollLeft) < Math.abs(offset(best) - track.scrollLeft) ? i : best, 0);
  if (selected < total || selected >= total * 2) {
   selected = total + logicalIndex();
   jump(selected);
  }
  moving = false; updateCount();
 };
 const schedule = () => {
  clearTimeout(autoplayTimer);
  if (total < 2 || reduce.matches || document.hidden || !inView || touching) return;
  autoplayTimer = setTimeout(() => {
   if (!moving && !gallery.contains(document.activeElement) && !document.querySelector('dialog[open]')) step(1);
   else schedule();
  }, 5000);
 };
 const step = delta => {
  if (moving || total < 2) return;
  selected += delta; moving = true;
  track.scrollTo({left:offset(selected), behavior:reduce.matches ? 'instant' : 'smooth'});
  updateCount(); schedule();
 };
 buttons.forEach(button => button.addEventListener('click', () => step(Number(button.dataset.roomStep))));
 track.addEventListener('keydown', event => {
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault(); step(event.key === 'ArrowRight' ? 1 : -1);
 });
 track.addEventListener('scroll', () => {clearTimeout(timer); timer = setTimeout(settle, 150);}, {passive:true});
 new ResizeObserver(() => {selected = total + logicalIndex(); jump(selected); moving = false; updateCount();}).observe(track);
 gallery.addEventListener('pointerdown', () => {touching = true; clearTimeout(autoplayTimer);});
 const release = () => {if(touching){touching = false; clearTimeout(timer); timer = setTimeout(settle,150); schedule();}};
 window.addEventListener('pointerup', release, {passive:true});
 window.addEventListener('pointercancel', release, {passive:true});
 gallery.addEventListener('focusin', () => clearTimeout(autoplayTimer));
 gallery.addEventListener('focusout', schedule);
 document.addEventListener('visibilitychange', schedule);
 reduce.addEventListener('change', schedule);
 if ('IntersectionObserver' in window) new IntersectionObserver(entries => {inView = entries[0].isIntersecting; schedule();}, {threshold:0.15}).observe(gallery);
 jump(selected); updateCount(); schedule();
})();

// Four related rooms per view, with native touch scrolling and end controls.
;(() => {
 const track = document.querySelector('.other-rooms-grid');
 if (!track) return;
 const buttons = [...document.querySelectorAll('[data-other-step]')];
 const reduce = matchMedia('(prefers-reduced-motion: reduce)');
 const update = () => {
  buttons[0].disabled = track.scrollLeft <= 2;
  buttons[1].disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
 };
 const step = direction => {
  const cards = track.children;
  const distance = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
  track.scrollBy({left:direction * distance, behavior:reduce.matches ? 'instant' : 'smooth'});
 };
 buttons.forEach(button => button.addEventListener('click', () => step(Number(button.dataset.otherStep))));
 track.addEventListener('keydown', event => {
  if (event.target !== track || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault(); step(event.key === 'ArrowRight' ? 1 : -1);
 });
 track.addEventListener('scroll', update, {passive:true});
 new ResizeObserver(update).observe(track);
 update();
})();

// A full-screen, single-image room lightbox.
;(() => {
 const trigger = document.querySelector('.room-gallery-open');
 const dialog = document.querySelector('#room-gallery-dialog');
 if (!trigger || !dialog) return;
 const images = [...dialog.querySelectorAll('.room-gallery-photos img')];
 const count = dialog.querySelector('.room-lightbox-count');
 let index = 0;
 const show = next => {
  index = (next + images.length) % images.length;
  images.forEach((image, i) => { image.hidden = i !== index; });
  count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}`;
 };
 trigger.addEventListener('click', () => {
  const current = Number(document.querySelector('.room-page-count').textContent.split('/')[0]) - 1;
  show(current);
  dialog.showModal();
  document.body.classList.add('modal-open');
 });
 dialog.querySelector('.room-lightbox-prev').addEventListener('click', () => show(index - 1));
 dialog.querySelector('.room-lightbox-next').addEventListener('click', () => show(index + 1));
 dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); show(index + (event.key === 'ArrowRight' ? 1 : -1)); }
 });
 dialog.querySelector('.room-gallery-close').addEventListener('click', () => dialog.close());
 dialog.addEventListener('click', event => { if (event.target === dialog || event.target.classList.contains('room-gallery-photos')) dialog.close(); });
 dialog.addEventListener('close', () => {
  if (!document.querySelector('dialog[open]')) document.body.classList.remove('modal-open');
  trigger.focus();
 });
})();


// popup-offers.js
// Show the offer on each homepage visit, with native focus and Escape handling.
;(() => {
 const popup = document.querySelector('#offers-popup');
 if (!popup || typeof popup.showModal !== 'function') return;
 const close = () => popup.close();
 popup.querySelector('.offers-popup-close').addEventListener('click', close);
 popup.addEventListener('click', event => {if (event.target === popup) {
  const rect = popup.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
 }});
 popup.addEventListener('close', () => {
  document.body.classList.toggle('modal-open', Boolean(document.querySelector('dialog[open]')));
 });
 const show = () => {
  if (document.querySelector('dialog[open]')) return;
  popup.showModal();
  document.body.classList.add('modal-open');
 };
 setTimeout(show, 5000);
})();


// Load the styled map only when the homepage location section approaches view.
;(() => {
 const el = document.getElementById('gem-location-map');
 if (!el || !el.dataset.mapsKey) return;
 const fallback = el.parentElement.querySelector('.gem-map-fallback');
 const fail = () => { fallback.hidden = false; };
 window.gm_authFailure = fail;
 window.initGemLocationMap = () => {
  const position = {lat:15.8785568,lng:108.3417694};
  const map = new google.maps.Map(el, {
   center:position,zoom:15,minZoom:11,maxZoom:19,
   disableDefaultUI:true,zoomControl:true,gestureHandling:'cooperative',
   clickableIcons:false,backgroundColor:'#f5f3ed',
   styles:[
    {elementType:'geometry',stylers:[{color:'#f5f3ed'}]},
    {elementType:'labels.text.fill',stylers:[{color:'#747967'}]},
    {elementType:'labels.text.stroke',stylers:[{color:'#ffffff'}]},
    {featureType:'poi',stylers:[{visibility:'off'}]},
    {featureType:'transit',stylers:[{visibility:'off'}]},
    {featureType:'administrative',elementType:'geometry',stylers:[{visibility:'off'}]},
    {featureType:'road',elementType:'geometry',stylers:[{color:'#ffffff'}]},
    {featureType:'road',elementType:'labels.icon',stylers:[{visibility:'off'}]},
    {featureType:'road.local',elementType:'labels',stylers:[{visibility:'off'}]},
    {featureType:'road.highway',elementType:'geometry',stylers:[{color:'#e6dece'}]},
    {featureType:'landscape.natural',elementType:'geometry',stylers:[{color:'#e9edde'}]},
    {featureType:'water',elementType:'geometry',stylers:[{color:'#c9d6c0'}]},
    {featureType:'water',elementType:'labels',stylers:[{visibility:'off'}]}
   ]
  });
  // Keep the hotel coordinates at the exact center of the map viewport.
  const positionMap = () => {
   const center = map.getCenter();
   if (!center || !center.equals(new google.maps.LatLng(position))) map.setCenter(position);
  };
  map.addListener('idle', positionMap);
  let resizeTimer;
  new ResizeObserver(() => {
   clearTimeout(resizeTimer);
   resizeTimer = setTimeout(positionMap, 180);
  }).observe(el);
  const marker = new google.maps.Marker({map,position,title:'Little Gem Hoi An',
   icon:{path:google.maps.SymbolPath.CIRCLE,scale:9,fillColor:'#457b44',fillOpacity:1,strokeColor:'#ffffff',strokeWeight:3},
   label:{text:'Little Gem Hoi An',color:'#457b44',fontFamily:'Plus Jakarta Sans, sans-serif',fontSize:'14px',fontWeight:'600'},
  });
  const icon = marker.getIcon();
  icon.labelOrigin = new google.maps.Point(0,-3);
  marker.setIcon(icon);
  class GemPulse extends google.maps.OverlayView {
   onAdd() {
    this.element = document.createElement('div');
    this.element.className = 'gem-location-pulse';
    this.element.setAttribute('aria-hidden', 'true');
    this.getPanes().overlayLayer.appendChild(this.element);
   }
   draw() {
    const point = this.getProjection().fromLatLngToDivPixel(new google.maps.LatLng(position));
    if (!point || !this.element) return;
    this.element.style.left = `${point.x}px`;
    this.element.style.top = `${point.y}px`;
   }
   onRemove() { this.element?.remove(); }
  }
  new GemPulse().setMap(map);
  const info = new google.maps.InfoWindow({content:'<div class="gem-map-info"><strong>Little Gem Hoi An</strong><p>06 Hoi Muong Bridge, Hoi An</p><a href="https://maps.app.goo.gl/3QCi14tRycoa3vge8" target="_blank" rel="noopener noreferrer">'+(document.documentElement.lang==='ja'?'ルートを検索':document.documentElement.lang==='vi'?'Chỉ đường':'Get directions')+'</a></div>'});
  marker.addListener('click',()=>info.open({map,anchor:marker}));
  google.maps.event.addListenerOnce(map,'tilesloaded',()=>{fallback.hidden=true;});
 };
 const load = () => {
  const script=document.createElement('script');
  script.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(el.dataset.mapsKey)+'&callback=initGemLocationMap&loading=async';
  script.async=true;script.onerror=fail;document.head.append(script);
 };
 if ('IntersectionObserver' in window) {
  const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){observer.disconnect();load();}},{rootMargin:'400px'});
  observer.observe(el);
 } else load();
})();

// Small photo previews also work without waiting for the map provider.
;(() => {
 const rows = document.querySelectorAll('.location-map-live .map-place');
 if (!rows.length) return;
 const base = new URL('../img/destinations/', new URL('js/gem-map.js',document.baseURI));
 const destinationBase = new URL(['vi','ja'].includes(document.documentElement.lang) ? '../'+document.documentElement.lang+'/destination/' : '../destination/', new URL('js/gem-map.js',document.baseURI));
 const popup = document.createElement('a');
 popup.className = 'map-place-preview';
 popup.id = 'map-place-preview';
 popup.hidden = true;
 const photo = document.createElement('img'); photo.alt = '';
 const title = document.createElement('strong');
 const timing = document.createElement('span');
 popup.append(photo,title,timing);document.body.append(popup);
 let active, hideTimer;
 const cancelHide = () => clearTimeout(hideTimer);
 const scheduleHide = () => { cancelHide(); hideTimer = setTimeout(hide, 240); };
 const hide = () => { cancelHide(); active?.removeAttribute('aria-describedby'); active = null; popup.hidden = true; };
 const show = row => {
  cancelHide();
  popup.href = new URL('#' + row.dataset.destination, destinationBase).href;
  active?.removeAttribute('aria-describedby');active=row;
  title.textContent=row.querySelector('.map-destination').textContent;
  timing.textContent=row.querySelector('.map-travel').textContent;
  photo.src=new URL(row.dataset.mapPhoto,base).href;
  photo.hidden=false;
  popup.hidden=false;
  row.setAttribute('aria-describedby',popup.id);
  const rect=row.getBoundingClientRect();
  const width=popup.offsetWidth, height=popup.offsetHeight;
  const left=rect.left-width-22;
  popup.style.left=`${Math.max(12, Math.min(left>12?left:rect.left,window.innerWidth-width-12))}px`;
  popup.style.top=`${Math.max(12,Math.min(rect.top-height/2+rect.height/2,window.innerHeight-height-12))}px`;
 };
 photo.onerror=()=>{photo.hidden=true;};
 rows.forEach(row=>{
  row.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(row);});
  row.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')scheduleHide();});
  row.addEventListener('focus',()=>show(row));
  row.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')show(row);});
  row.addEventListener('blur',scheduleHide);
  row.addEventListener('keydown',e=>{if(e.key==='Escape')hide(); if(e.key==='Enter'){show(row);popup.focus();}});
 });
 popup.addEventListener('pointerenter',cancelHide);
 popup.addEventListener('pointerleave',scheduleHide);
 popup.addEventListener('focus',cancelHide);
 popup.addEventListener('blur',scheduleHide);
 popup.addEventListener('keydown',e=>{if(e.key==='Escape'){const row=active;row?.focus();hide();}});
 document.addEventListener('pointerdown',e=>{if(active&&!active.contains(e.target)&&!popup.contains(e.target))hide();},{passive:true});
 window.addEventListener('scroll',hide,{passive:true});
 window.addEventListener('resize',hide);
})();

 },[ready])
}
