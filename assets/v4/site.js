/* Shared script for the round 4 samples: smooth scroll, reveals, 3D hero progress, chat story, small helpers. */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = matchMedia('(min-width: 900px)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* open now, in India time. Hours come from data-hours on <body>: one [open, close] pair per weekday, Sunday first, or null when closed. */
  (function () {
    var H = []; try { H = JSON.parse(document.body.getAttribute('data-hours') || '[]'); } catch (e) {}
    if (!H.length) return;
    var hi = document.documentElement.lang === 'hi-Latn';
    var now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    var d = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
    var fmt = function (x) { var hh = Math.floor(x), mm = Math.round((x - hh) * 60), ap = hh >= 12 ? 'PM' : 'AM', h12 = hh % 12 || 12; return h12 + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + ' ' + ap; };
    var today = H[d], open = !!today && h >= today[0] && h < today[1], txt;
    if (open) txt = hi ? 'Abhi khula hai, ' + fmt(today[1]) + ' tak' : 'Open now, till ' + fmt(today[1]);
    else {
      var k = 0, nd = d, next = null;
      if (today && h < today[0]) next = { day: 0, at: today[0] };
      while (!next && k < 7) { k++; nd = (d + k) % 7; if (H[nd]) next = { day: k, at: H[nd][0] }; }
      var when = next ? fmt(next.at) + (next.day === 0 ? '' : next.day === 1 ? (hi ? ' kal' : ' tomorrow') : '') : '';
      txt = hi ? 'Abhi band hai, ' + when + ' khulega' : 'Closed now, opens ' + when;
    }
    var t = $('#openTxt'), dot = $('#openDot'), chip = $('#openChip');
    if (t) t.textContent = txt;
    if (dot && !open) dot.classList.add('off');
    if (chip) { chip.lastElementChild.textContent = open ? (hi ? 'Abhi khula hai' : 'Open now') : (hi ? 'Abhi band hai' : 'Closed now'); if (!open) chip.classList.add('off'); }
    $$('.hours tr').forEach(function (r) { var ds = (r.getAttribute('data-days') || r.getAttribute('data-d') || '').split(','); if (ds.indexOf(String(d)) > -1) r.classList.add('today'); });
  })();

  /* FAQ: one open at a time */
  $$('.qs details').forEach(function (dt) {
    dt.addEventListener('toggle', function () { if (dt.open) $$('.qs details').forEach(function (o) { if (o !== dt) o.open = false; }); });
  });

  var nav = $('#nav'), mbar = $('.mbar'), hero = $('#hero');
  function chrome() {
    var past = hero ? hero.getBoundingClientRect().bottom < 80 : scrollY > 40;
    nav.classList.toggle('solid', past);
    if (mbar) mbar.classList.toggle('on', past);
  }
  addEventListener('scroll', chrome, { passive: true }); chrome();

  /* hero copy swap and progress, shared by GSAP and plain scroll */
  var s1 = $('.hcopy.s1'), s2 = $('.hcopy.s2'), s3 = $('.hcopy.s3'), cue = $('#cueBar'), glc = $('#gl');
  function setStage(p) {
    window.__heroProgress = p;
    if (cue) cue.style.transform = 'scaleX(' + Math.min(1, p / 0.9).toFixed(3) + ')';
    if (glc) { var e = Math.min(1, Math.max(0, (p - 0.93) / 0.07)); glc.style.opacity = (1 - e * 0.85).toFixed(3); glc.style.transform = 'translateY(' + (-e * 40).toFixed(1) + 'px) scale(' + (1 - e * 0.04).toFixed(3) + ')'; }
    var a = p < 0.16, b = p >= 0.24 && p < 0.58, c = p >= 0.64;
    if (s1) { s1.style.opacity = a ? 1 : Math.max(0, 1 - (p - 0.16) / 0.06); s1.style.transform = wide ? 'translateY(calc(-44% - ' + Math.max(0, p - 0.12) * 260 + 'px))' : 'translateY(' + (-Math.max(0, p - 0.12) * 260) + 'px)'; s1.style.pointerEvents = a ? '' : 'none'; }
    [[s2, b], [s3, c]].forEach(function (x) {
      if (!x[0]) return;
      x[0].style.opacity = x[1] ? 1 : 0;
      x[0].classList.toggle('on', x[1]);
      x[0].style.visibility = x[1] ? 'visible' : 'hidden';
      x[0].setAttribute('aria-hidden', x[1] ? 'false' : 'true');
    });
  }

  function heroProgress() {
    if (!hero) return 0;
    var r = hero.getBoundingClientRect();
    var total = hero.offsetHeight - innerHeight;
    return Math.min(1, Math.max(0, -r.top / total));
  }

  if (!window.gsap || !window.ScrollTrigger || reduce) {
    /* no motion libraries: plain fallbacks so nothing stays hidden */
    doc.classList.remove('js');
    addEventListener('scroll', function () { setStage(heroProgress()); }, { passive: true });
    setStage(heroProgress());
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* smooth scroll */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.4 }); window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2) return;
        var el = $(id); if (!el) return;
        e.preventDefault(); lenis.scrollTo(el, { offset: -70 });
      });
    });
  }

  /* hero intro */
  var intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro.to('.s1 .ln > span', { y: 0, duration: 1.4, stagger: 0.09 }, 0.15)
       .to('.s1 [data-r]', { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.55)
       .from('#gl', { opacity: 0, scale: 1.04, duration: 1.6, ease: 'power2.out' }, 0);

  ScrollTrigger.create({
    trigger: hero, start: 'top top', end: 'bottom bottom',
    onUpdate: function (st) { setStage(st.progress); }
  });
  setStage(0);

  /* headline lines and simple reveals for the rest of the page */
  $$('.split').forEach(function (h) {
    if (h.closest('.hcopy')) return;
    gsap.to($$('.ln > span', h), { y: 0, duration: 1.3, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
  $$('[data-r]').forEach(function (el) {
    if (el.closest('.hcopy')) return;
    gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  $$('[data-clip]').forEach(function (el) {
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  /* gentle parallax inside every photo frame */
  $$('[data-speed-img]').forEach(function (img) {
    gsap.fromTo(img, { scale: 1.14, yPercent: -4 }, { scale: 1.02, yPercent: 4, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* booking chat: messages arrive as you scroll; pinned on large screens */
  var msgs = $$('.chat .msg'), steps = $$('.steps li');
  gsap.set(msgs, { opacity: 0, y: 16, scale: 0.97 });
  var chatTl = gsap.timeline({ paused: true });
  msgs.forEach(function (m, i) { chatTl.to(m, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.6)' }, i * 0.6); });
  function stepFor(p) { var k = p < 0.3 ? 0 : p < 0.62 ? 1 : 2; steps.forEach(function (s, i) { s.classList.toggle('on', i <= k); }); }
  if (wide) {
    ScrollTrigger.create({ trigger: '.story', start: 'top top', end: '+=140%', pin: true, scrub: 0.6, animation: chatTl, onUpdate: function (st) { stepFor(st.progress); } });
  } else {
    ScrollTrigger.create({ trigger: '.phone', start: 'top 75%', onEnter: function () { chatTl.play(); } });
  }

  /* faces drift at different speeds */
  if (wide) {
    $$('.q').forEach(function (f, i) {
      gsap.fromTo(f, { y: [40, 0, 60][i] }, { y: [-30, -80, -10][i], ease: 'none', scrollTrigger: { trigger: '.quotes', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* footer word rises */
  gsap.fromTo('.word', { yPercent: 30 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'top 30%', scrub: true } });

  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
