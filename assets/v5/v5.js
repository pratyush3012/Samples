/* Round 10 engine: loader, photo hero, live total builder, sideways reel, tear off offers, flip wall, footer playground, cursor. Plus the shared bits from round 4 (open now, FAQ, smooth scroll, reveals, booking chat). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WIDE = matchMedia('(min-width: 901px)').matches;
  var FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasG = typeof gsap !== 'undefined';
  document.documentElement.classList.add('js');
  if (RM) document.documentElement.classList.add('rm');
  var CSSV = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  if (hasG && typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);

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

  $$('.qs details').forEach(function (dt) { dt.addEventListener('toggle', function () { if (dt.open) $$('.qs details').forEach(function (o) { if (o !== dt) o.open = false; }); }); });

  var nav = $('#nav'), mbar = $('.mbar'), hero = $('#hero');
  function chrome() { var past = hero ? hero.getBoundingClientRect().bottom < 80 : scrollY > 40; nav.classList.toggle('solid', past); if (mbar) mbar.classList.toggle('on', past); }
  addEventListener('scroll', chrome, { passive: true }); chrome();

  var imgs = JSON.parse(document.body.getAttribute('data-cuts') || '[]');

  if (!hasG) { document.documentElement.classList.add('seen'); document.documentElement.className = document.documentElement.className.replace('js', ''); window.__heroProgress = 0; return; }

  /* smooth scroll */
  var lenis = null;
  if (!RM && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true }); window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (id.length < 2) return; var el = $(id); if (!el) return;
      e.preventDefault(); var mm = $('.mm'); if (mm && mm.classList.contains('on')) { var b = $('.mm-btn'); if (b) b.click(); }
      if (lenis) lenis.scrollTo(el, { offset: -70, duration: 1.4 }); else el.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* live 3D hero: the model follows scroll, the copy swaps in three steps */
  var s1 = $('.hcopy.s1'), s2 = $('.hcopy.s2'), s3 = $('.hcopy.s3'), cue = $('#cueBar'), glc = $('#gl');
  function setStage(p) {
    window.__heroProgress = p; window.__implantProgress = p;
    if (cue) cue.style.transform = 'scaleX(' + Math.min(1, p / 0.9).toFixed(3) + ')';
    if (glc) { var e = Math.min(1, Math.max(0, (p - 0.93) / 0.07)); glc.style.opacity = (1 - e * 0.85).toFixed(3); glc.style.transform = 'translateY(' + (-e * 40).toFixed(1) + 'px) scale(' + (1 - e * 0.04).toFixed(3) + ')'; }
    var a = p < 0.16, b = p >= 0.24 && p < 0.58, c = p >= 0.64;
    if (s1) { s1.style.opacity = a ? 1 : Math.max(0, 1 - (p - 0.16) / 0.06); s1.style.transform = WIDE ? 'translateY(calc(-44% - ' + Math.max(0, p - 0.12) * 260 + 'px))' : 'translateY(' + (-Math.max(0, p - 0.12) * 260) + 'px)'; s1.style.pointerEvents = a ? '' : 'none'; }
    [[s2, b], [s3, c]].forEach(function (x) {
      if (!x[0]) return;
      x[0].style.opacity = x[1] ? 1 : 0; x[0].classList.toggle('on', x[1]);
      x[0].style.visibility = x[1] ? 'visible' : 'hidden'; x[0].setAttribute('aria-hidden', x[1] ? 'false' : 'true');
    });
  }
  if (hero) { ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom bottom', onUpdate: function (st) { setStage(st.progress); } }); setStage(0); }

  /* loader */
  var pre = $('.pre');
  function heroIn() {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to('.s1 .ln > span', { y: 0, duration: 1.4, stagger: 0.09 }, 0.15)
      .to('.s1 [data-r]', { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.55)
      .from('#gl', { opacity: 0, scale: 1.04, duration: 1.6, ease: 'power2.out' }, 0);
  }
  if (pre && !RM && !sessionStorage.getItem('v5seen')) {
    sessionStorage.setItem('v5seen', '1');
    if (lenis) lenis.stop();
    var letters = $$('.pre-word span'), logo = $('.logo span');
    var tl = gsap.timeline({ onComplete: function () { pre.remove(); if (lenis) lenis.start(); } });
    tl.to(letters, { y: 0, duration: 0.8, ease: 'back.out(1.8)', stagger: 0.05 })
      .to('.pre-bar i', { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, 0)
      .add(function () {
        var w = $('.pre-word'), a = w.getBoundingClientRect(), b = logo.getBoundingClientRect();
        var sc = Math.max(0.12, b.height / a.height * 1.2);
        gsap.to(w, { x: b.left - a.left, y: b.top + b.height / 2 - (a.top + a.height / 2), scale: sc, transformOrigin: 'left center', duration: 0.9, ease: 'expo.inOut' });
        gsap.to('.pre-bar', { opacity: 0, duration: 0.3 });
      }, '+=0.15')
      .to(pre, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.6, ease: 'power2.out' }, '+=0.45')
      .to('.pre-word', { opacity: 0, duration: 0.25 }, '-=0.15')
      .add(heroIn, '-=0.6');
  } else { if (pre) pre.remove(); heroIn(); }

  /* photo wall: things fly in, follow the mouse, spread out on scroll and the wall changes colour */
  var wall = $('#show'), cis = $$('.ci'), giant = $('.giant span');
  cis.forEach(function (c) { gsap.set(c, { xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: parseFloat(getComputedStyle(c).getPropertyValue('--r')) || 0 }); });
  if (wall && !RM) {
    gsap.from(giant, { yPercent: 45, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: wall, start: 'top 75%' } });
    gsap.from(cis, { opacity: 0, scale: 0.55, duration: 1.4, ease: 'back.out(1.5)', stagger: 0.1, scrollTrigger: { trigger: wall, start: 'top 70%' } });
    gsap.from('.h5-cap > *', { opacity: 0, y: 30, duration: 1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: wall, start: 'top 60%' } });
    if (FINE) {
      var qx = cis.map(function (c) { return gsap.quickTo(c, 'x', { duration: 1.1, ease: 'expo.out' }); });
      var qy = cis.map(function (c) { return gsap.quickTo(c, 'y', { duration: 1.1, ease: 'expo.out' }); });
      var gx = gsap.quickTo(giant, 'x', { duration: 1.4, ease: 'expo.out' });
      wall.addEventListener('pointermove', function (e) {
        var nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
        cis.forEach(function (c, i) { var d = i === 0 ? 30 : 60 + i * 14; qx[i](nx * d); qy[i](ny * d * 0.7); });
        gx(nx * -50);
      });
    }
    var k = WIDE ? 1 : 0.55;
    var st = gsap.timeline({ scrollTrigger: WIDE ? { trigger: wall, start: 'top top', end: '+=90%', scrub: 0.8, pin: true } : { trigger: wall, start: 'top 60%', end: 'bottom top', scrub: 0.6 } });
    var mv = [['.ci.c0', { scale: WIDE ? 1.14 : 1.08, rotation: -6, yPercent: -50 - 18 * k }], ['.ci.c1', { xPercent: -50 - 110 * k, yPercent: -50 - 80 * k, rotation: -24 }], ['.ci.c2', { xPercent: -50 + 90 * k, yPercent: -50 - 140 * k, rotation: 30 }], ['.ci.c3', { xPercent: -50 + 70 * k, yPercent: -50 + 40 * k, rotation: -18 }]];
    st.to(giant, { xPercent: -22 * k, scale: 1.1, ease: 'none' }, 0);
    mv.forEach(function (m) { if ($(m[0])) { m[1].ease = 'none'; st.to(m[0], m[1], 0); } });
    st.to(wall, { backgroundColor: CSSV('--w1bg'), color: CSSV('--w1fg'), ease: 'none' }, 0.45);
  }

  /* band skews with scroll speed */
  var band = $('.band-track');
  if (band && !RM) {
    var sk = gsap.quickTo(band, 'skewX', { duration: 0.5, ease: 'power3.out' });
    ScrollTrigger.create({ trigger: '.band', start: 'top bottom', end: 'bottom top', onUpdate: function (s) { sk(gsap.utils.clamp(-10, 10, s.getVelocity() / -260)); } });
  }

  /* builder with a live total */
  (function () {
    var box = $('.pick'); if (!box) return;
    var chips = $$('.chip', box), toks = $('.tokens', box), totalEl = $('.tray-total b', box), listEl = $('.tray-list', box), empty = $('.tray-empty', box), bookB = $('.tray-book', box), clearB = $('.clearb', box);
    var cur = 0, picked = [], unit = box.getAttribute('data-unit') || '₹', mode = box.getAttribute('data-mode') || 'sum';
    var spots = WIDE ? [[18, 64], [50, 60], [80, 64], [32, 46], [66, 44], [50, 30]] : [[44, 66], [58, 64], [72, 66], [86, 64], [51, 58], [79, 58]];
    function fmt(n) { return unit + Math.round(n).toLocaleString('en-IN'); }
    function render() {
      var sum = picked.reduce(function (a, p) { return a + p.v; }, 0);
      if (mode === 'count') { totalEl.textContent = picked.length + ' ' + (picked.length === 1 ? box.getAttribute('data-one') : box.getAttribute('data-many')); }
      else gsap.to({ v: cur }, { v: sum, duration: 0.8, ease: 'expo.out', onUpdate: function () { cur = this.targets()[0].v; totalEl.textContent = fmt(cur); } });
      listEl.textContent = picked.length ? picked.map(function (p) { return p.n; }).join(' + ') : (box.getAttribute('data-none') || '');
      if (empty) empty.style.opacity = picked.length ? 0 : 1;
      if (bookB) { bookB.setAttribute('aria-disabled', picked.length ? 'false' : 'true'); bookB.setAttribute('data-book', picked.length ? String(picked[0].i) : ''); }
    }
    function place() {
      $$('.tok', toks).forEach(function (t, k) { var s = spots[k % spots.length]; gsap.to(t, { left: s[0] + '%', top: s[1] + '%', xPercent: -50, yPercent: -100, duration: 0.7, ease: 'expo.out' }); });
    }
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var i = +c.getAttribute('data-i'), on = !c.classList.contains('on');
        c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) {
          if (picked.length >= 6) { c.classList.remove('on'); c.setAttribute('aria-pressed', 'false'); return; }
          picked.push({ i: i, v: +c.getAttribute('data-v') || 0, n: c.getAttribute('data-n') });
          var t = document.createElement('div'); t.className = 'tok'; t.setAttribute('data-i', i);
          t.innerHTML = '<img alt="" src="' + c.getAttribute('data-img') + '"><span></span>'; $('span', t).textContent = c.getAttribute('data-n');
          toks.appendChild(t); var s = spots[(picked.length - 1) % spots.length];
          gsap.set(t, { left: s[0] + '%', top: '-30%', xPercent: -50, yPercent: -100, rotation: gsap.utils.random(-25, 25) });
          gsap.to(t, { top: s[1] + '%', duration: RM ? 0 : 0.9, ease: 'bounce.out' });
          gsap.to(t, { rotation: gsap.utils.random(-8, 8), duration: 1, ease: 'expo.out' });
          gsap.fromTo('.tray', { scaleY: 1 }, { scaleY: 0.86, duration: 0.12, yoyo: true, repeat: 1, delay: 0.32, ease: 'power2.out' });
        } else {
          picked = picked.filter(function (p) { return p.i !== i; });
          var t2 = $('.tok[data-i="' + i + '"]', toks); if (t2) gsap.to(t2, { y: -160, opacity: 0, rotation: 30, duration: 0.5, ease: 'power2.in', onComplete: function () { t2.remove(); place(); } });
        }
        render();
      });
    });
    if (clearB) clearB.addEventListener('click', function () { chips.forEach(function (c) { if (c.classList.contains('on')) c.click(); }); });
    render();
  })();

  /* sideways reel */
  (function () {
    var reel = $('.reel'); if (!reel) return;
    var track = $('.reel-track', reel), cards = $$('.rc', reel), bar = $('.reel-bar i', reel);
    cards.forEach(function (c) { c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } }); });
    if (!WIDE || RM) return;
    var dist = function () { return Math.max(0, track.scrollWidth - innerWidth + 40); };
    var skew = gsap.quickTo(cards, 'skewX', { duration: 0.45, ease: 'power3.out' });
    var cols = cards.map(function (c) { return getComputedStyle(c).getPropertyValue('--cbg').trim(); });
    gsap.to(track, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: { trigger: reel, start: 'top top', end: function () { return '+=' + dist(); }, pin: '.reel-pin', scrub: 0.7, invalidateOnRefresh: true,
      onUpdate: function (s) { skew(gsap.utils.clamp(-9, 9, s.getVelocity() / -240)); if (bar) bar.style.transform = 'scaleX(' + s.progress + ')'; var k = Math.min(cards.length - 1, Math.floor(s.progress * cards.length)); reel.style.backgroundColor = 'color-mix(in srgb, ' + cols[k] + ', #000 74%)'; } } });
  })();

  /* tear off offers */
  (function () {
    var wrap = $('.posters'); if (!wrap) return;
    var busy = false;
    function jag(left) { var pts = [], n = 14, x0 = left ? 0 : 100; pts.push(left ? '0% 0%' : '100% 0%'); for (var k = 0; k <= n; k++) { var y = k / n * 100, x = 50 + (k % 2 ? 3 : -3) + Math.sin(k * 1.7) * 2; pts.push(x + '% ' + y + '%'); } pts.push(left ? '0% 100%' : '100% 100%'); if (!left) pts = [pts[0]].concat(pts.slice(1, -1)).concat([pts[pts.length - 1]]); return 'polygon(' + pts.join(',') + ')'; }
    function tear() {
      if (busy) return; var top = wrap.lastElementChild; if (!top) return; busy = true;
      var a = top.cloneNode(true), b = top.cloneNode(true); a.classList.add('half'); b.classList.add('half');
      a.style.clipPath = jag(true); b.style.clipPath = jag(false); a.style.transform = b.style.transform = top.style.transform || '';
      wrap.appendChild(a); wrap.appendChild(b); top.style.visibility = 'hidden';
      var d = RM ? 0 : 0.9;
      gsap.to(a, { xPercent: -30, yPercent: 40, rotation: -24, opacity: 0, duration: d, ease: 'power2.in' });
      gsap.to(b, { xPercent: 30, yPercent: 46, rotation: 28, opacity: 0, duration: d, ease: 'power2.in', onComplete: function () {
        a.remove(); b.remove(); top.style.visibility = ''; wrap.insertBefore(top, wrap.firstElementChild);
        gsap.fromTo(top, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'expo.out', clearProps: 'scale' }); busy = false; } });
    }
    wrap.addEventListener('click', tear);
    var btn = $('.offers .tear-btn'); if (btn) btn.addEventListener('click', tear);
    wrap.setAttribute('tabindex', '0'); wrap.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tear(); } });
  })();

  /* reviews flip wall */
  (function () {
    var box = $('.fwall-box'); if (!box) return;
    var tiles = $$('.tile', box), data = JSON.parse(box.getAttribute('data-q') || '[]'), cols = +getComputedStyle(box).getPropertyValue('--cols') || 8;
    var colors = JSON.parse(box.getAttribute('data-c') || '[]'), k = 0, flipped = false, busy = false;
    var q = $('.fw-copy blockquote', box), nm = $('.fw-copy figcaption b', box), meta = $('.fw-copy figcaption span', box), st = $('.fw-copy .stars', box), cnt = $('.fw-nav', box), cp = $('.fw-copy', box), im = $('.fw-copy img', box);
    function show(i) { var d = data[i]; q.textContent = d[0]; nm.textContent = d[1]; meta.textContent = d[2]; if (st && d[3]) st.textContent = d[3]; cnt.textContent = (i + 1) + ' / ' + data.length; cp.style.setProperty('--qfg', colors[i % colors.length][1]); if (im && imgs.length) im.src = imgs[i % imgs.length]; }
    function go(origin) {
      if (busy) return; busy = true; k = (k + 1) % data.length; var c = colors[k % colors.length];
      var o = origin == null ? 0 : origin, ox = o % cols, oy = Math.floor(o / cols);
      tiles.forEach(function (t, i) { var x = i % cols, y = Math.floor(i / cols), d = Math.hypot(x - ox, y - oy);
        var face = flipped ? 'i' : 'b'; $(face, t).style.background = c[0];
        setTimeout(function () { t.classList.toggle('flip', !flipped); }, RM ? 0 : d * 45); });
      gsap.to(cp, { opacity: 0, duration: 0.25, onComplete: function () { show(k); gsap.to(cp, { opacity: 1, duration: 0.5, delay: 0.25 }); } });
      setTimeout(function () { flipped = !flipped; busy = false; }, RM ? 50 : 900);
    }
    box.addEventListener('click', function (e) { var t = e.target.closest('.tile'); go(t ? tiles.indexOf(t) : 0); });
    box.setAttribute('tabindex', '0'); box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(0); } });
    show(0);
  })();

  /* footer playground: drop, drag and throw */
  (function () {
    var area = $('.play'); if (!area || !imgs.length) return;
    var bodies = [], W = 0, H = 0, started = false, drag = null, raf = 0, visible = false;
    function size() { W = area.clientWidth; H = area.clientHeight; }
    function make() {
      size(); var n = WIDE ? 9 : 6, base = WIDE ? Math.min(190, W / 7) : Math.min(130, W / 3.4);
      for (var i = 0; i < n; i++) {
        var el = document.createElement('div'); el.className = 'body'; var s = base * (0.8 + Math.random() * 0.45);
        el.style.width = el.style.height = s + 'px'; el.innerHTML = '<img alt="" src="' + imgs[i % imgs.length] + '">'; area.appendChild(el);
        bodies.push({ el: el, r: s / 2, x: s + Math.random() * (W - 2 * s), y: -s * (1 + i * 0.8), vx: (Math.random() - 0.5) * 4, vy: 0, a: Math.random() * 360, va: (Math.random() - 0.5) * 6 });
      }
      bodies.forEach(function (b) {
        b.el.addEventListener('pointerdown', function (e) { drag = { b: b, ox: e.clientX, oy: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now() }; b.el.setPointerCapture(e.pointerId); });
        b.el.addEventListener('pointermove', function (e) { if (!drag || drag.b !== b) return; var r = area.getBoundingClientRect(); b.x = e.clientX - r.left; b.y = e.clientY - r.top; var now = performance.now(), dt = Math.max(8, now - drag.t); b.vx = (e.clientX - drag.lx) / dt * 16; b.vy = (e.clientY - drag.ly) / dt * 16; drag.lx = e.clientX; drag.ly = e.clientY; drag.t = now; });
        b.el.addEventListener('pointerup', function () { drag = null; });
        b.el.addEventListener('pointercancel', function () { drag = null; });
      });
    }
    function step() {
      raf = 0; if (!visible) return;
      var g = 0.55, f = 0.992;
      bodies.forEach(function (b) {
        if (!drag || drag.b !== b) { b.vy += g; b.vx *= f; b.vy *= f; b.x += b.vx; b.y += b.vy; b.a += b.va; b.va *= 0.985; }
        if (b.y + b.r > H) { b.y = H - b.r; b.vy *= -0.42; b.vx *= 0.9; b.va = b.vx * 1.4; }
        if (b.x - b.r < 0) { b.x = b.r; b.vx *= -0.6; } if (b.x + b.r > W) { b.x = W - b.r; b.vx *= -0.6; }
      });
      for (var i = 0; i < bodies.length; i++) for (var j = i + 1; j < bodies.length; j++) {
        var a = bodies[i], b = bodies[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = (a.r + b.r) * 0.82;
        if (d < m) { var p = (m - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p;
          var rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { var imp = -rv * 0.7; a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny; } }
      }
      bodies.forEach(function (b) { b.el.style.transform = 'translate3d(' + (b.x - b.r) + 'px,' + (b.y - b.r) + 'px,0) rotate(' + b.a + 'deg)'; });
      raf = requestAnimationFrame(step);
    }
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { if (!started) { started = true; make(); } if (!raf) raf = requestAnimationFrame(step); } }, { threshold: 0.15 }).observe(area);
    addEventListener('resize', size);
  })();

  /* cursor and magnetic buttons */
  if (FINE && !RM) {
    var cur = document.createElement('div'), lab = document.createElement('div'); cur.className = 'cur'; lab.className = 'cur-l'; document.body.appendChild(cur); document.body.appendChild(lab);
    var cx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3.out' }), cy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3.out' });
    var lx = gsap.quickTo(lab, 'x', { duration: 0.35, ease: 'power3.out' }), ly = gsap.quickTo(lab, 'y', { duration: 0.35, ease: 'power3.out' });
    addEventListener('pointermove', function (e) { cx(e.clientX); cy(e.clientY); lx(e.clientX); ly(e.clientY); });
    document.addEventListener('pointerover', function (e) {
      var t = e.target.closest('[data-cur]'); cur.classList.toggle('big', !!t); lab.classList.toggle('on', !!t); lab.textContent = t ? t.getAttribute('data-cur') : '';
    });
    $$('.btn').forEach(function (b) {
      var bx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'elastic.out(1,0.5)' }), by = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'elastic.out(1,0.5)' });
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); bx((e.clientX - r.left - r.width / 2) * 0.25); by((e.clientY - r.top - r.height / 2) * 0.35); });
      b.addEventListener('pointerleave', function () { bx(0); by(0); });
    });
  }

  /* reveals */
  $$('.split').forEach(function (h) { if (h.closest('.hcopy')) return; gsap.to($$('.ln > span', h), { y: 0, duration: 1.3, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 86%' } }); });
  $$('[data-r]').forEach(function (el) { if (el.closest('.hcopy')) return; gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }); });
  $$('[data-clip]').forEach(function (el) { gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 88%' } }); });
  $$('[data-speed-img]').forEach(function (img) { gsap.fromTo(img, { scale: 1.14, yPercent: -4 }, { scale: 1.02, yPercent: 4, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }); });
  $$('.chip').forEach(function (c, i) { gsap.from(c, { x: -40, opacity: 0, duration: 0.9, ease: 'expo.out', delay: i * 0.05, scrollTrigger: { trigger: '.chips', start: 'top 85%' } }); });
  if ($('.rc')) gsap.from('.rc', { y: 80, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.reel', start: 'top 75%' } });
  if ($('.poster')) gsap.from('.poster', { y: 100, rotation: 8, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.offers', start: 'top 75%' } });

  /* booking chat */
  var msgs = $$('.chat .msg'), steps = $$('.steps li');
  gsap.set(msgs, { opacity: 0, y: 16, scale: 0.97 });
  var chatTl = gsap.timeline({ paused: true });
  msgs.forEach(function (m, i) { chatTl.to(m, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.6)' }, i * 0.6); });
  function stepFor(p) { var k = p < 0.3 ? 0 : p < 0.62 ? 1 : 2; steps.forEach(function (s, i) { s.classList.toggle('on', i <= k); }); }
  if (WIDE) ScrollTrigger.create({ trigger: '.story', start: 'top top', end: '+=120%', pin: true, scrub: 0.6, animation: chatTl, onUpdate: function (st) { stepFor(st.progress); } });
  else ScrollTrigger.create({ trigger: '.phone', start: 'top 75%', onEnter: function () { chatTl.play(); } });

  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
