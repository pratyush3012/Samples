import { GYM, load, addLead, openInfo, rupee } from './store.js?v=20270101j';
import { hasWebGL, IS_PHONE, REDUCED } from './kit.js?v=20270101j';

const gsap = window.gsap, ST = window.ScrollTrigger;
gsap.registerPlugin(ST);
// phones: the address bar sliding in and out must not re-measure the page (that caused jumps)
ST.config({ ignoreMobileResize: true });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const GL = hasWebGL();

// ---------- smooth scroll ----------
let lenis = null;
if (!REDUCED && !IS_PHONE && window.Lenis) {
  lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ST.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
function goTo(hash) { const el = $(hash); if (!el) return; if (lenis) lenis.scrollTo(el, { offset: hash === '#hero' ? 0 : -70, duration: 1.4 }); else el.scrollIntoView({ behavior: 'smooth' }); }
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const h = a.getAttribute('href'); if (h.length > 1) { e.preventDefault(); closeMenu(); goTo(h); } }));

// ---------- header + menu ----------
const top = $('#top');
ST.create({ start: 80, onUpdate: s => top.classList.toggle('stuck', s.scroll() > 80) });
const burger = $('#burger'), menu = $('#menu');
function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); }
burger.addEventListener('click', () => { const o = !menu.classList.contains('open'); menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', String(o)); menu.setAttribute('aria-hidden', String(!o)); if (o) lenis && lenis.stop(); else lenis && lenis.start(); });
$$('.nav a').forEach(a => { const sec = $(a.getAttribute('href')); if (sec) ST.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: s => a.classList.toggle('on', s.isActive) }); });

// ---------- live hours ----------
function paintHours() {
  const o = openInfo();
  const chip = $('#liveChip'); chip.classList.toggle('open', o.open); chip.querySelector('span').textContent = (o.open ? 'Open now · ' : 'Closed · ') + o.next;
  const nb = $('#nowBox'); nb.classList.toggle('open', o.open); nb.querySelector('b').textContent = o.open ? 'Open now' : 'Closed now'; nb.querySelector('span').textContent = o.next;
  $('#dayFill').style.setProperty('--p', o.open ? o.progress.toFixed(3) : (o.h >= o.c ? 1 : 0));
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const f = x => `${x % 12 || 12} ${x < 12 ? 'AM' : 'PM'}`;
  $('#week').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<li class="${d === o.day ? 'today' : ''}"><span>${names[d]}</span><span>${f(GYM.hours[d][0])} to ${f(GYM.hours[d][1])}</span></li>`).join('');
}
paintHours(); setInterval(paintHours, 60000);

// ---------- split headings ----------
$$('.split').forEach(h => {
  h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
  const lines = h.innerHTML.split(/<br\s*\/?>/i);
  h.innerHTML = lines.map(l => l.trim().split(/\s+/).map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ')).join('<br>');
  if (REDUCED) return;
  gsap.from(h.querySelectorAll('.w>span'), { rotateX: -100, yPercent: 60, z: -120, opacity: 0, transformOrigin: '50% 100% -40px', duration: 1.2, ease: 'power4.out', stagger: 0.07, clearProps: 'transform,opacity', scrollTrigger: { trigger: h, start: 'top 85%' } });
});

// ---------- magnetic buttons ----------
if (!IS_PHONE && !REDUCED) $$('.magnet').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: 'power3.out' }); });
  b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.8, ease: 'power3.out' }));
});

// ---------- loader + hero: a real looping video ----------
const loader = $('#loader');
const heroVideo = $('#heroVideo');
// wait until the video can play through, or three seconds at most, so the page opens on motion
const heroReady = new Promise(res => {
  let done = false; const go = () => { if (!done) { done = true; res(true); } };
  if (heroVideo.readyState >= 3) go();
  heroVideo.addEventListener('canplaythrough', go, { once: true });
  heroVideo.addEventListener('loadeddata', () => setTimeout(go, 600), { once: true });
  setTimeout(go, 3000);
});
if (REDUCED) { heroVideo.removeAttribute('autoplay'); heroVideo.pause(); }
function revealCopy() {
  heroVideo.play && heroVideo.play().catch(() => {});
  const tl = gsap.timeline();
  tl.fromTo('.hero-head > *', { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.12, duration: 1, ease: 'expo.out' })
    .fromTo('.eyebrow, .hero-line, .hero-cta, .rating-pill', { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out' }, '<0.2')
    .to('.scroll-cue', { opacity: 1, duration: 0.6 }, '<0.3');
}
(function runLoader() {
  const num = $('#ldNum'); const o = { v: 0 };
  lenis && lenis.stop(); document.documentElement.style.overflow = 'hidden';
  gsap.fromTo('.ld-plate', { scaleY: 0 }, { scaleY: 1, duration: 0.5, stagger: 0.08, ease: 'expo.out' });
  const count = gsap.to(o, { v: 100, duration: 1.2, ease: 'power2.inOut', onUpdate: () => num.textContent = Math.round(o.v) });
  Promise.all([heroReady, new Promise(r => count.eventCallback('onComplete', r))]).then(() => {
    gsap.timeline()
      .to('.ld-bar', { y: -40, duration: 0.35, ease: 'power2.out' })
      .to('.ld-bar', { y: 240, opacity: 0, duration: 0.45, ease: 'power3.in' })
      .to('.ld-kg,.ld-word', { opacity: 0, duration: 0.3 }, '<')
      .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 0.7, ease: 'power4.inOut' })
      .add(() => { loader.remove(); document.documentElement.style.overflow = ''; lenis && lenis.start(); revealCopy(); });
  });
})();
// pause the video when the hero is off screen, so scrolling stays light
new IntersectionObserver(([e]) => { if (REDUCED) return; e.isIntersecting ? heroVideo.play().catch(() => {}) : heroVideo.pause(); }).observe(heroVideo);
// a gentle parallax as you leave the hero
gsap.to('.hero-video', { yPercent: 12, scale: 1.06, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
gsap.to('.hero-head, .hero-copy, .scroll-cue', { y: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: '35% top', end: 'bottom top', scrub: true } });

// ---------- chalk ----------
gsap.fromTo('.chalk-media img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.chalk', start: 'top bottom', end: 'bottom top', scrub: true } });
if (!REDUCED) gsap.fromTo('.chalk .mask-lines i', { yPercent: 105 }, { yPercent: 0, stagger: 0.14, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.chalk', start: 'top 55%' } });
gsap.from('.chalk .kicker', { opacity: 0, y: 20, duration: 0.8, scrollTrigger: { trigger: '.chalk', start: 'top 55%' } });
(function chalkDust() {
  const cv = $('#chalkDust'); if (!cv || REDUCED) return; const cx = cv.getContext('2d');
  const N = IS_PHONE ? 110 : 260; const P = [];
  let W = 0, H = 0, burst = 0, on = false;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = cv.width = cv.clientWidth * d; H = cv.height = cv.clientHeight * d; };
  size(); addEventListener('resize', size);
  // a soft round speck drawn once and reused
  const sp = document.createElement('canvas'); sp.width = sp.height = 64; const sx = sp.getContext('2d');
  const g = sx.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,246,228,.9)'); g.addColorStop(0.4, 'rgba(255,236,205,.35)'); g.addColorStop(1, 'rgba(255,236,205,0)'); sx.fillStyle = g; sx.fillRect(0, 0, 64, 64);
  const origin = () => ({ x: W * (IS_PHONE ? 0.62 : 0.6), y: H * 0.52 });
  for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, r = Math.random(); P.push({ a, r, s: 0.3 + Math.random() * 1.2, v: 0.3 + Math.random(), drift: (Math.random() - 0.5) * 0.4, life: Math.random() }); }
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(cv);
  ST.create({ trigger: '.chalk', start: 'top bottom', end: 'bottom top', scrub: true, onUpdate: s => { burst = s.progress; } });
  let t = 0;
  gsap.ticker.add((time, dt) => {
    if (!on) return; t += dt / 1000; cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter';
    const o = origin(), spread = Math.min(W, H) * (0.08 + burst * 0.75);
    for (const p of P) {
      p.life += dt / 1000 * 0.05 * p.v; if (p.life > 1) p.life -= 1;
      const rr = spread * (0.2 + p.r * 0.9) * (0.6 + p.life * 0.6);
      const x = o.x + Math.cos(p.a + p.drift * t) * rr * 1.4, y = o.y + Math.sin(p.a + p.drift * t) * rr * 0.8 - p.life * H * 0.08;
      const s = (6 + p.s * 18) * (W / 1400 + 0.4); const al = (1 - p.life) * 0.55 * Math.min(1, burst * 3);
      if (al <= 0.01) continue; cx.globalAlpha = al; cx.drawImage(sp, x - s / 2, y - s / 2, s, s);
    }
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  });
})();

// ---------- inside ----------
gsap.fromTo('.inside-media', { clipPath: 'circle(12% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: '.inside', start: 'top 85%', end: 'top 20%', scrub: true } });
gsap.fromTo('.inside-media img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.inside', start: 'top bottom', end: 'bottom top', scrub: true } });
$$('[data-count]').forEach(el => {
  const to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0; const o = { v: 0 };
  ST.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => el.textContent = o.v.toFixed(dec) }) });
});

// ---------- 3D scroll motion on cards and photos ----------
function motion3D() {
  if (REDUCED) return;
  gsap.fromTo('.inside-media', { rotateY: 28, rotateX: 12, z: -160, transformPerspective: 1200 }, { rotateY: 0, rotateX: 0, z: 0, ease: 'none', scrollTrigger: { trigger: '.inside', start: 'top 95%', end: 'top 25%', scrub: true } });
  gsap.fromTo('.stat', { rotateX: -80, y: 40, opacity: 0, transformPerspective: 800, transformOrigin: '50% 100%' }, { rotateX: 0, y: 0, opacity: 1, stagger: 0.1, duration: 1, ease: 'back.out(1.6)', scrollTrigger: { trigger: '#stats', start: 'top 88%' } });
  gsap.fromTo('.coach-3d', { rotateY: -35, rotateX: 10, z: -200, transformPerspective: 1200 }, { rotateY: 0, rotateX: 0, z: 0, ease: 'none', scrollTrigger: { trigger: '.coach', start: 'top 90%', end: 'top 30%', scrub: true } });
  gsap.fromTo('.coach blockquote', { rotateY: 50, opacity: 0, transformPerspective: 900, transformOrigin: '0% 50%' }, { rotateY: 0, opacity: 1, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.quotes', start: 'top 85%' } });
  gsap.fromTo('.map-card', { rotateX: 55, z: -200, transformPerspective: 1100, transformOrigin: '50% 100%' }, { rotateX: 0, z: 0, ease: 'none', scrollTrigger: { trigger: '.visit', start: 'top 90%', end: 'top 25%', scrub: true } });
  gsap.fromTo('.hours-card, .visit-grid > div:first-child', { rotateY: 30, z: -120, transformPerspective: 1100, transformOrigin: '0% 50%' }, { rotateY: 0, z: 0, ease: 'none', scrollTrigger: { trigger: '.visit', start: 'top 90%', end: 'top 30%', scrub: true } });
  gsap.fromTo('#tform', { rotateY: -30, rotateX: 8, z: -180, transformPerspective: 1200 }, { rotateY: 0, rotateX: 0, z: 0, ease: 'none', scrollTrigger: { trigger: '.trial', start: 'top 90%', end: 'top 25%', scrub: true } });
  gsap.fromTo('.qa details', { rotateX: -90, opacity: 0, transformPerspective: 900, transformOrigin: '50% 0%' }, { rotateX: 0, opacity: 1, stagger: 0.08, duration: 0.9, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.qa', start: 'top 85%' } });
  gsap.fromTo('.rev-score', { rotateY: -40, z: -150, opacity: 0, transformPerspective: 1000 }, { rotateY: 0, z: 0, opacity: 1, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.rev-score', start: 'top 88%' } });
  gsap.fromTo('.ring-stage', { rotateX: 35, scale: 0.8, transformPerspective: 1400 }, { rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.reviews', start: 'top 85%', end: 'top 20%', scrub: true } });
}

// ---------- load the bar ----------
(function loadBar() {
  const kg = $('#loadKg'), line = $('#loadLine'); if (!kg) return;
  const steps = [[20, 'Empty bar. Everyone starts here'], [60, 'First plates. Form before weight'], [100, 'Triple digits. The trainers are watching your back'], [140, 'This is why you came']];
  const plates = ['.load-bar .l1,.load-bar .r1', '.load-bar .l2,.load-bar .r2', '.load-bar .l3,.load-bar .r3'];
  let last = -1, lastKg = -1;
  ST.create({ trigger: '#load', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => {
    const p = s.progress, v = Math.round((20 + p * 120) / 2.5) * 2.5, k = Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999));
    if (v !== lastKg) { lastKg = v; kg.textContent = Number.isInteger(v) ? v : v.toFixed(1); }
    if (k !== last) { last = k; line.textContent = steps[k][1]; gsap.fromTo(line, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }); plates.forEach((sel, i) => gsap.to(sel, { scaleY: i < k ? 1 : 0, duration: 0.5, ease: i < k ? 'back.out(1.4)' : 'power2.in' })); }
  } });
  gsap.fromTo('.load-media img', { scale: 1.25, xPercent: 6 }, { scale: 1, xPercent: 0, ease: 'none', scrollTrigger: { trigger: '#load', start: 'top bottom', end: 'bottom top', scrub: true } });
})();

// ---------- light sweeps along the slat wall ----------
$$('.coach, .trial, .faq').forEach(sec => ST.create({ trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true, onUpdate: s => sec.style.setProperty('--sx', (110 - s.progress * 130).toFixed(1) + '%') }));

// ---------- band ----------
gsap.to('.band-row.r1', { xPercent: -25, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
gsap.fromTo('.band-row.r2', { xPercent: -25 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });

// ---------- zones ----------
const zoneCards = $$('.zone');
let zones = null;
const stageImgs = $$('#zoneStage img');
let stageOn = null;
zones = { show: k => {
  const next = stageImgs.find(im => im.dataset.k === k); if (!next || next === stageOn) return;
  const prev = stageOn; stageOn = next;
  stageImgs.forEach(im => { im.style.zIndex = im === next ? 2 : (im === prev ? 1 : 0); });
  gsap.killTweensOf(next);
  gsap.fromTo(next, { clipPath: 'inset(0 0 0 100%)', scale: 1.12 }, { clipPath: 'inset(0 0 0 0%)', scale: 1, duration: 1.1, ease: 'expo.out', onComplete: () => stageImgs.forEach(im => { if (im !== next) gsap.set(im, { clipPath: 'inset(0 0 0 100%)' }); }) });
} };
let zIdx = -1;
queueMicrotask(() => setZone(0));
function setZone(i) {
  if (i === zIdx) return; zIdx = i;
  zoneCards.forEach((c, k) => c.classList.toggle('on', k === i));
  $('#zoneNum').textContent = String(i + 1).padStart(2, '0');
  zones && zones.show(zoneCards[i].dataset.obj);
}
if (!IS_PHONE) {
  const track = $('#zoneTrack');
  const dist = () => Math.max(0, track.scrollWidth - track.clientWidth + innerWidth * 0.2);
  gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#zones', start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true, onUpdate: s => setZone(Math.min(zoneCards.length - 1, Math.floor(s.progress * zoneCards.length * 0.999))) } });
  zoneCards.forEach((c, i) => gsap.fromTo(c, { rotateY: -18, z: -80 }, { rotateY: 0, z: 0, ease: 'none', scrollTrigger: { trigger: '#zones', start: () => `top+=${i * 0.18 * innerHeight} top`, end: () => `top+=${(i * 0.18 + 0.5) * innerHeight} top`, scrub: true } }));
} else {
  zoneCards.forEach((c, i) => ST.create({ trigger: c, start: 'top 60%', end: 'bottom 60%', onToggle: s => s.isActive && setZone(i) }));
  zoneCards.forEach(c => gsap.from(c, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 92%' } }));
}

// ---------- coach tilt ----------
$$('.tilt').forEach(card => {
  if (IS_PHONE || REDUCED) return;
  card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%'); gsap.to(card, { rotateY: (x - 0.5) * 12, rotateX: (0.5 - y) * 10, transformPerspective: 900, duration: 0.5, ease: 'power3.out' }); });
  card.addEventListener('pointerleave', () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 1, ease: 'power3.out' }));
});

// ---------- plans: membership cards ----------
const db = load();
const planWrap = $('#planCards');
let cardsScene = null; let selected = null;
const sortedPlans = () => [...db.plans].sort((a, b) => a.months - b.months);
function paintPlans() {
  const plans = sortedPlans();
  if (!selected || !plans.find(p => p.id === selected)) selected = (plans[2] || plans[plans.length - 1] || {}).id;
  planWrap.innerHTML = plans.map(p => `<button class="pill" role="tab" data-id="${p.id}"><b>${p.name}</b><span>${rupee(p.price)}</span></button>`).join('');
  $$('.pill', planWrap).forEach(b => b.addEventListener('click', () => pick(b.dataset.id, true)));
  const best = plans.reduce((m, p) => (p.price / p.months < m.price / m.months ? p : m), plans[0]);
  if (best) $('#planHook').textContent = `${best.name} comes to ${rupee(Math.round(best.price / best.months))} a month`;
  showInfo();
}
function showInfo() {
  const plans = sortedPlans(), p = plans.find(x => x.id === selected); if (!p) return;
  const base = plans[0].price / plans[0].months, save = Math.round(base * p.months - p.price);
  $$('.pill', planWrap).forEach(b => { const on = b.dataset.id === selected; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  $('#planInfo').innerHTML = `<div class="pi-price"><b>${rupee(p.price)}</b><span>for ${p.months} ${p.months > 1 ? 'months' : 'month'}</span></div>
    <div class="pi-save ${save > 0 ? '' : 'none'}">${save > 0 ? `You save ${rupee(save)} vs paying monthly` : 'Start small, upgrade any time'}</div>`;
  const max = Math.max(...plans.map(x => x.price / x.months));
  $('#perMonth').innerHTML = plans.map(x => { const pm = Math.round(x.price / x.months); return `<div class="pm-row ${x.id === selected ? 'on' : ''}"><span>${x.name}</span><i style="--w:${(pm / max * 100).toFixed(1)}%"></i><em>${rupee(pm)} a month</em></div>`; }).join('');
  $('#planGo').textContent = `Book a trial on ${p.name}`;
}
function pick(id, fromPill) {
  selected = id; showInfo();
  if (cardsScene && fromPill) cardsScene.pick(id);
}
paintPlans();
$('#planGo').addEventListener('click', e => { e.preventDefault(); goTo('#trial'); });
$('#planFlip').addEventListener('click', () => cardsScene && cardsScene.flip());
let nameT = 0;
$('#cardName').addEventListener('input', e => { clearTimeout(nameT); const v = e.target.value.trim(); nameT = setTimeout(() => cardsScene && cardsScene.setName(v), 120); });
if (GL) import('./scenes.js?v=20270101j').then(async m => {
  try { await document.fonts.ready; } catch (e) {}
  cardsScene = m.initCards($('#cardCanvas'), { onPick: id => pick(id, false) });
  cardsScene.setPlans(sortedPlans(), selected);
  const nv = $('#cardName').value.trim(); if (nv) cardsScene.setName(nv);
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { cardsScene.playIntro(); io.disconnect(); } }, { threshold: 0.25 }); io.observe(document.getElementById('cardCanvas'));
}).catch(e => console.warn(e));
else { $('.plans-stage').style.display = 'none'; $('#planFlip').hidden = true; }
gsap.from('.plan-pills .pill, .plan-info, .pm-row', { y: 30, opacity: 0, stagger: 0.05, duration: 0.8, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '#plans', start: 'top 60%', once: true } });
window.addEventListener('storage', e => { if (e.key && e.key.startsWith('gsg')) location.reload(); });

// ---------- reviews: a spinning 3D ring of real Google reviews ----------
ST.create({ trigger: '#rateBars', start: 'top 85%', once: true, onEnter: () => $('#rateBars').classList.add('in') });
(() => {
  const wrap = $('.rev-rows'); if (!wrap) return;
  const cards = $$('.rcard', wrap);
  wrap.className = 'rev-ring-wrap';
  wrap.innerHTML = '<div class="ring-stage" id="ringStage"><div class="ring" id="revRing"></div></div><div class="ring-nav"><button class="rn" type="button" id="rPrev" aria-label="Previous review">&#8592;</button><span>Drag or tap the arrows</span><button class="rn" type="button" id="rNext" aria-label="Next review">&#8594;</button></div>';
  const ring = $('#revRing'), stage = $('#ringStage');
  cards.forEach(c => ring.appendChild(c));
  const n = cards.length, step = 360 / n;
  let R = 500, a = 0, target = null, vel = 0, drag = null, auto = 1;
  function layout() {
    const w = cards[0].offsetWidth || 340;
    R = Math.round(w / 2 / Math.tan(Math.PI / n) + (innerWidth < 760 ? 14 : 34));
    cards.forEach((c, i) => { c.style.transform = `rotateY(${i * step}deg) translateZ(${R}px)`; });
  }
  layout(); addEventListener('resize', layout);
  ST.create({ trigger: '.reviews', start: 'top bottom', end: 'bottom top', onUpdate: s => { vel += s.getVelocity() / 4000; } });
  const snap = d => { const base = target === null ? a : target; target = Math.round((base + d * step) / step) * step; auto = 0; setTimeout(() => { auto = 1; }, 5000); };
  $('#rPrev').addEventListener('click', () => snap(1));
  $('#rNext').addEventListener('click', () => snap(-1));
  stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, a }; target = null; auto = 0; try { stage.setPointerCapture(e.pointerId); } catch (err) {} });
  stage.addEventListener('pointermove', e => { if (!drag) return; a = drag.a + (e.clientX - drag.x) * 0.22; });
  const end = () => { if (!drag) return; drag = null; target = Math.round(a / step) * step; setTimeout(() => { auto = 1; }, 4000); };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.tabIndex = 0; stage.setAttribute('aria-label', 'Google reviews carousel, use arrow keys');
  stage.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') snap(1); if (e.key === 'ArrowRight') snap(-1); });
  let on = false; new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(stage);
  const tick = () => {
    if (!drag) {
      if (target !== null) { a += (target - a) * 0.12; if (Math.abs(target - a) < 0.05) { a = target; target = null; } }
      else if (!REDUCED) a -= (0.08 + Math.min(2.5, Math.abs(vel))) * auto;
    }
    vel *= 0.9;
    ring.style.transform = `translateZ(${-R}px) rotateX(-6deg) rotateY(${a.toFixed(2)}deg)`;
    cards.forEach((c, i) => {
      const rel = ((i * step + a) % 360 + 540) % 360 - 180;
      const f = Math.max(0, Math.cos(rel * Math.PI / 180));
      const op = (0.15 + 0.85 * f).toFixed(2); if (op !== c._op) { c._op = op; c.style.opacity = op; }
      const fr = Math.abs(rel) < step / 2; if (fr !== c._fr) { c._fr = fr; c.classList.toggle('front', fr); }
    });
  };
  tick();
  gsap.ticker.add(() => { if (on) tick(); });
  requestAnimationFrame(() => ST.refresh());
})();

// ---------- visit ----------
ST.create({ trigger: '.map', start: 'top 80%', once: true, onEnter: () => gsap.fromTo('.map .route', { '--dash': 400 }, { '--dash': 0, duration: 2.2, ease: 'power2.inOut' }) });
gsap.from('.map .pin', { scale: 0, transformOrigin: '50% 50%', duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.map', start: 'top 70%' } });
gsap.from('.hours-card, .map-card', { y: 80, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.visit-grid', start: 'top 85%' } });

// ---------- trial form ----------
$$('.chips').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', g).forEach(x => x.classList.toggle('on', x === b)); }));
const form = $('#tform'), ticket = $('#ticket');
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = form.name.value.trim(); const phone = form.phone.value.replace(/\D/g, '').slice(-10);
  const err = $('#terr');
  if (name.length < 2) { err.textContent = 'Please add your name'; form.name.focus(); return; }
  if (!/^[6-9]\d{9}$/.test(phone)) { err.textContent = 'Please add a 10 digit mobile number'; form.phone.focus(); return; }
  err.textContent = '';
  const goal = $('.chips[data-name=goal] .on').textContent, slot = $('.chips[data-name=slot] .on').textContent;
  const plan = selected ? db.plans.find(p => p.id === selected) : null;
  addLead({ name, phone, goal, slot, plan: plan ? plan.name : '' });
  $('#tkName').textContent = `See you soon, ${name.split(' ')[0]}`;
  $('#tkLine').textContent = `Goal: ${goal}. Best time: ${slot}. This is a sample website, so nothing was sent to the gym.`;
  form.hidden = true; ticket.hidden = false;
  gsap.fromTo(ticket, { rotateX: -70, y: 40, opacity: 0, transformPerspective: 800 }, { rotateX: 0, y: 0, opacity: 1, duration: 0.9, ease: 'back.out(1.6)' });
});
$('#tkAgain').addEventListener('click', () => { form.reset(); form.hidden = false; ticket.hidden = true; });

// ---------- faq ----------
gsap.from('.qa details', { y: 30, opacity: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '.qa', start: 'top 85%' } });

// ---------- final ----------
gsap.fromTo('.final-media img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', scrub: true } });
gsap.fromTo('.foot-big', { yPercent: 40, opacity: 0.2 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'top 40%', scrub: true } });

motion3D();
// LED strip lines switch on as you reach each section
$$('.led').forEach(l => { if (REDUCED) { l.style.transform = 'scaleX(1)'; return; } gsap.to(l, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: l, start: 'top 98%', end: 'top 55%', scrub: true } }); });

addEventListener('load', () => ST.refresh());
