/* Round 10c layer: logo that draws itself, letter by letter headings, circle wipes, menu book, card arc, word tunnel, booking ticket, hour slider, counting numbers. */
(function () {
  'use strict';
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WIDE = matchMedia('(min-width: 901px)').matches;
  var FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var HI = document.documentElement.lang === 'hi-Latn';

  /* 1. the icon in the loader draws itself, then fills */
  var ico = $('.pre-ico path');
  if (ico && !RM && ico.getTotalLength) {
    var len = ico.getTotalLength();
    gsap.set(ico, { strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0 });
    gsap.timeline().to(ico, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' })
      .to(ico, { fillOpacity: 1, duration: 0.35 }, '-=0.15')
      .to('.pre-ico', { y: -12, scale: 0.8, opacity: 0, duration: 0.5, ease: 'power2.in' }, '+=0.35');
  }

  /* 2. headings come in letter by letter */
  function splitChars(el) {
    var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = walk.nextNode())) nodes.push(n);
    nodes.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var w = document.createElement('span'); w.className = 'w';
        Array.from(part).forEach(function (c) { var s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.appendChild(s); });
        frag.appendChild(w);
      });
      t.parentNode.replaceChild(frag, t);
    });
  }
  if (!RM) {
    $$('.split').forEach(function (h) {
      if (h.closest('.hcopy')) return;
      var lines = $$('.ln > span', h);
      gsap.killTweensOf(lines); gsap.set(lines, { y: 0 });
      lines.forEach(splitChars);
      var chars = $$('.ch', h);
      gsap.fromTo(chars, { yPercent: 115, rotation: 9, opacity: 0 }, { yPercent: 0, rotation: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: { each: 0.018, from: 'start' }, scrollTrigger: { trigger: h, start: 'top 88%' } });
    });
  }

  /* 3. some sections open with a circle wipe */
  if (!RM) {
    ['.offers', '.fwall', '.final', '.play'].forEach(function (sel) {
      var el = $(sel); if (!el) return;
      gsap.fromTo(el, { clipPath: 'circle(8% at 50% 0%)' }, { clipPath: 'circle(150% at 50% 0%)', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 25%', scrub: 0.5 } });
    });
  }

  /* 4. the price list opens like a book (wide screens) */
  var book = $('.book'), cover = $('.bk-cover');
  if (book && WIDE && !RM) {
    gsap.timeline({ scrollTrigger: { trigger: '.book-wrap', start: 'top 82%', end: 'top 18%', scrub: 0.7 } })
      .fromTo(book, { xPercent: -25, rotationX: 10 }, { xPercent: 0, rotationX: 0, ease: 'none' }, 0)
      .fromTo(cover, { rotationY: 0 }, { rotationY: -180, ease: 'power1.inOut' }, 0);
  } else if (cover) { gsap.set(cover, { rotationY: -180 }); }

  /* 5. service cards ride on a curve, nearest one stands straight */
  var reel = $('.reel'), track = $('.reel-track'), cards = $$('.rc');
  if (reel && cards.length && !RM) {
    var arc = function () {
      var cx = innerWidth / 2;
      cards.forEach(function (c) {
        var r = c.getBoundingClientRect(), d = ((r.left + r.width / 2) - cx) / innerWidth;
        gsap.set(c, { rotation: d * (WIDE ? 9 : 7), y: d * d * (WIDE ? 120 : 70), scale: 1 - Math.min(0.12, Math.abs(d) * 0.14) });
      });
    };
    var on = false;
    ScrollTrigger.create({ trigger: reel, start: 'top bottom', end: 'bottom top', onToggle: function (st) { on = st.isActive; } });
    gsap.ticker.add(function () { if (on) arc(); });
    if (track) track.addEventListener('scroll', arc, { passive: true });
  }

  /* 6. posters lean towards the pointer */
  var posters = $('.posters');
  if (posters && FINE && !RM) {
    gsap.set(posters, { transformPerspective: 1100 });
    var rx = gsap.quickTo(posters, 'rotationX', { duration: 0.6, ease: 'power3.out' }), ry = gsap.quickTo(posters, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    posters.addEventListener('pointermove', function (e) { var r = posters.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 14); rx(-((e.clientY - r.top) / r.height - 0.5) * 10); });
    posters.addEventListener('pointerleave', function () { rx(0); ry(0); });
  }

  /* 7. words fly through a tunnel as you scroll */
  var tun = $('.tunnel'), words = $$('.tn-w');
  if (tun && words.length) {
    var n = words.length;
    if (RM) { words.forEach(function (w) { w.style.opacity = 1; w.style.position = 'static'; }); }
    else {
      gsap.set(words, { z: -1400, opacity: 0, xPercent: -50, yPercent: -50 });
      gsap.set(words[0], { z: -380, opacity: 0.75 });
      var tl = gsap.timeline({ scrollTrigger: { trigger: tun, start: 'top top', end: '+=' + (n * (WIDE ? 60 : 50)) + '%', scrub: 0.6, pin: '.tn-pin', onUpdate: function (st) { var b = $('.tn-bar i'); if (b) b.style.transform = 'scaleX(' + st.progress + ')'; } } });
      words.forEach(function (w, i) {
        var t = i * 1.3, side = i % 2 ? 1 : -1;
        tl.to(w, { z: 0, opacity: 1, rotation: side * 2, duration: 1, ease: 'power2.out' }, t)
          .to(w, { z: 500, opacity: 0, x: side * 120, duration: 0.55, ease: 'power2.in' }, t + 1.15);
      });
      tl.to(tun, { backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--w1bg').trim(), duration: n * 1.3, ease: 'none' }, 0);
    }
  }

  /* 8. "Book these" prints a ticket from the tray, then the booking sheet opens */
  var tb = $('.tray-book'), pick = $('.pick');
  if (tb && pick) {
    var pass = false;
    tb.addEventListener('click', function (e) {
      if (pass || RM || tb.getAttribute('aria-disabled') === 'true') { pass = false; return; }
      e.preventDefault(); e.stopPropagation();
      var wrap = $('.tray-wrap'), toks = $$('.tok', wrap), list = $('.tray-list').textContent, total = $('.tray-total b').textContent;
      var tk = document.createElement('div'); tk.className = 'tk';
      tk.innerHTML = '<small></small><p class="tk-l"></p><b></b><span class="tk-s"></span>';
      $('small', tk).textContent = pick.getAttribute('data-tk'); $('.tk-l', tk).textContent = list; $('b', tk).textContent = total; $('.tk-s', tk).textContent = pick.getAttribute('data-tks');
      wrap.appendChild(tk);
      var tl2 = gsap.timeline({ onComplete: function () { pass = true; tb.click(); gsap.to(tk, { opacity: 0, y: -30, duration: 0.4, delay: 0.6, onComplete: function () { tk.remove(); gsap.set(toks, { clearProps: 'scale,opacity' }); } }); } });
      tl2.to(toks, { left: '50%', top: '70%', scale: 0.2, opacity: 0, duration: 0.55, ease: 'power3.in', stagger: 0.06 })
        .fromTo(tk, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: 'expo.out' }, '-=0.1')
        .fromTo($('.tk-s', tk), { scale: 2.4, opacity: 0, rotation: -24 }, { scale: 1, opacity: 1, rotation: -8, duration: 0.45, ease: 'back.out(2.2)' }, '-=0.2')
        .to({}, { duration: 0.6 });
    });
  }

  /* 9. pick the hour: the light on the wall changes and it says if the place is open */
  var hr = $('.hr input'), sky = $('.h5-sky'), hrt = $('.hr-t'), hrs = $('.hr-s');
  if (hr && sky) {
    var H = []; try { H = JSON.parse(document.body.getAttribute('data-hours') || '[]'); } catch (e2) {}
    var day = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })).getDay();
    var fmt = function (x) { var hh = Math.floor(x), mm = Math.round((x - hh) * 60), ap = hh >= 12 ? 'PM' : 'AM'; return (hh % 12 || 12) + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + ' ' + ap; };
    var leaf = $('.h5 .leaf');
    var setHour = function (v) {
      v = +v; hrt.textContent = fmt(v);
      var t = H[day], open = t && v >= t[0] && v < t[1];
      hrs.textContent = t ? (open ? (HI ? 'Khula, ' + fmt(t[1]) + ' tak' : 'Open, till ' + fmt(t[1])) : (HI ? 'Band, ' + fmt(t[0]) + ' se khulega' : 'Closed, opens ' + fmt(t[0]))) : (HI ? 'Aaj band' : 'Closed today');
      hrs.classList.toggle('off', !open);
      var night = Math.max(0, Math.min(1, (v - 18) / 3)), eve = Math.max(0, 1 - Math.abs(v - 17.5) / 2.5), morn = Math.max(0, 1 - Math.abs(v - 8) / 2);
      gsap.to(sky, { '--night': night, '--eve': eve, '--morn': morn, duration: 0.6, ease: 'power2.out' });
      if (leaf) gsap.to(leaf, { rotation: (v - 12) * 2.2, opacity: 0.17 * (1 - night * 0.7), duration: 0.6 });
      wall.classList.toggle('is-night', night > 0.5);
    };
    var wall = $('#show');
    var now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })).getHours();
    hr.value = Math.min(23, Math.max(7, now)); setHour(hr.value);
    hr.addEventListener('input', function () { setHour(hr.value); });
  }

  /* 10. numbers count up when they come into view */
  if (!RM) {
    $$('.proof dt, .hy-stats b, .tray-total small + b').forEach(function (el) {
      if (el.closest('.tray-total')) return;
      var node = el.firstChild; if (!node || node.nodeType !== 3) return;
      var m = node.nodeValue.match(/^([^\d]*)(\d[\d,]*(?:\.\d+)?)(.*)$/); if (!m) return;
      var end = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, comma = m[2].indexOf(',') > -1;
      if (!isFinite(end) || end < 2 || (end >= 1900 && end <= 2100 && !comma)) return;
      var o = { v: 0 }, out = function () { var x = o.v.toFixed(dec); if (comma) x = Number(x).toLocaleString('en-IN'); node.nodeValue = m[1] + x + m[3]; };
      out();
      gsap.to(o, { v: end, duration: 1.6, ease: 'power3.out', onUpdate: out, scrollTrigger: { trigger: el, start: 'top 92%' }, delay: el.closest('.hcopy') ? 1.2 : 0 });
    });
  }

  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
