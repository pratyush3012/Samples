/* Round 10d layer: real motion in place of plain zoom, fade and slide.
   Route ride with letters thrown along arcs, liquid wave wipes, photo wall flights,
   giant word that builds, card deal, swinging posters, flap chips, falling review words,
   step rail with a travelling dot, map route with a moving marker, hero letters, icon strokes. */
(function () {
  'use strict';
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WIDE = matchMedia('(min-width: 901px)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var eOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var eBack = function (t) { var c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  var bez = function (a, c, b, t) { var u = 1 - t; return u * u * a + 2 * u * t * c + t * t * b; };
  var rnd = function (i, k) { var x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  var bgOf = function (el) { while (el && el !== document.documentElement) { var c = getComputedStyle(el).backgroundColor; if (c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c)) return c; el = el.parentElement; } return getComputedStyle(document.body).backgroundColor; };
  var cssv = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };

  function chars(el, cls) {
    var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = walk.nextNode())) nodes.push(n);
    nodes.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        var w = document.createElement('span'); w.className = 'fw';
        Array.from(part).forEach(function (c) { var s = document.createElement('span'); s.className = cls; s.textContent = c; w.appendChild(s); });
        frag.appendChild(w);
      });
      t.parentNode.replaceChild(frag, t);
    });
    return $$('.' + cls, el);
  }

  /* smooth a scroll progress value frame by frame */
  function smoother(render, k) {
    var cur = 0, tgt = 0, live = false;
    gsap.ticker.add(function () { if (!live && Math.abs(tgt - cur) < 0.0005) return; cur += (tgt - cur) * (k || 0.14); if (Math.abs(tgt - cur) < 0.0005) cur = tgt; render(cur); });
    return { set: function (v) { tgt = v; }, now: function () { return cur; }, live: function (v) { live = v; } };
  }

  /* 1. route ride: a line draws itself, a marker rides it, each service is thrown out letter by letter */
  (function () {
    var tun = $('.tunnel'), words = $$('.tn-w');
    if (!tun || !words.length) return;
    tun.classList.add('route');
    if (RM) { words.forEach(function (w) { w.style.position = 'static'; w.style.opacity = 1; }); return; }
    var pin = $('.tn-pin', tun), stage = $('.tn-stage', tun), n = words.length;
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'tn-svg');
    var ghost = document.createElementNS(NS, 'path'); ghost.setAttribute('class', 'tn-ghost');
    var line = document.createElementNS(NS, 'path'); line.setAttribute('class', 'tn-line');
    svg.appendChild(ghost); svg.appendChild(line);
    var dots = words.map(function () { var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'tn-st'); g.innerHTML = '<circle class="tn-ring" r="16"/><circle class="tn-dot" r="6"/>'; svg.appendChild(g); return g; });
    stage.insertBefore(svg, stage.firstChild);
    var rider = document.createElement('div'); rider.className = 'tn-rider';
    var icoPath = $('.pre-ico path');
    rider.innerHTML = '<i class="tn-trail"></i><span class="tn-head"><svg viewBox="0 0 24 24"><path d="' + (icoPath ? icoPath.getAttribute('d') : 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16z') + '"/></svg></span>';
    stage.appendChild(rider);
    var count = document.createElement('p'); count.className = 'tn-count'; pin.appendChild(count);
    var letters = words.map(function (w) { return chars(w, 'tl'); });
    var L = 1, stations = [], targets = [], pts = [];

    function smooth(p) {
      var d = 'M' + p[0][0] + ' ' + p[0][1];
      for (var i = 0; i < p.length - 1; i++) {
        var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
        d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6) + ',' + (p2[0] - (p3[0] - p1[0]) / 6) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6) + ',' + p2[0] + ' ' + p2[1];
      }
      return d;
    }
    function layout() {
      letters.forEach(function (ls) { ls.forEach(function (c) { c.style.transform = ''; }); });
      var W = pin.clientWidth, H = pin.clientHeight;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      pts = [];
      if (WIDE) {
        pts.push([-40, H * 0.58]);
        for (var i = 0; i < n; i++) pts.push([W * (0.1 + 0.8 * i / Math.max(1, n - 1)), H * (i % 2 ? 0.66 : 0.44)]);
        pts.push([W + 40, H * 0.5]);
      } else {
        pts.push([W * 0.14, -30]);
        for (var j = 0; j < n; j++) pts.push([W * (j % 2 ? 0.2 : 0.1), H * (0.24 + 0.52 * j / Math.max(1, n - 1))]);
        pts.push([W * 0.14, H + 30]);
      }
      var d = smooth(pts); ghost.setAttribute('d', d); line.setAttribute('d', d);
      /* fit the words so neighbours on the same side never touch */
      if (!layout.keep) words.forEach(function (w) { w.style.fontSize = ''; });
      var slot = WIDE ? W * 0.8 * 2 / Math.max(1, n - 1) - 48 : W * 0.66, widest = 0;
      words.forEach(function (w) { widest = Math.max(widest, w.offsetWidth); });
      if (WIDE && widest > slot && !layout.keep) { var fs = parseFloat(getComputedStyle(words[0]).fontSize) * slot / widest; words.forEach(function (w) { w.style.fontSize = fs.toFixed(1) + 'px'; }); }
      L = line.getTotalLength(); line.style.strokeDasharray = L; line.style.strokeDashoffset = L;
      /* where each station sits along the line */
      stations = [];
      for (var s = 0; s < n; s++) {
        var sp = pts[s + 1], best = 0, bd = 1e9;
        for (var l = 0; l <= L; l += 4) { var q = line.getPointAtLength(l), dd = (q.x - sp[0]) * (q.x - sp[0]) + (q.y - sp[1]) * (q.y - sp[1]); if (dd < bd) { bd = dd; best = l; } }
        stations.push(best);
        dots[s].setAttribute('transform', 'translate(' + sp[0] + ' ' + sp[1] + ')');
        var w = words[s];
        if (WIDE) {
          w.style.left = sp[0] + 'px'; w.style.top = (s % 2 ? sp[1] + 46 : sp[1] - 46) + 'px';
          var ww = w.offsetWidth, lx = s === 0 ? sp[0] - 24 : s === n - 1 ? sp[0] + 24 - ww : sp[0] - ww / 2;
          lx = clamp(lx, W * 0.03, W * 0.97 - ww);
          w.style.left = lx + 'px'; w.style.transform = 'translateY(' + (s % 2 ? '0' : '-100%') + ')';
        } else {
          w.style.left = (sp[0] + 30) + 'px'; w.style.top = sp[1] + 'px'; w.style.transform = 'translateY(-50%)'; w.style.maxWidth = (W - sp[0] - 30 - W * 0.06) + 'px';
        }
      }
      if (WIDE && !layout.fit) {
        var hit = false;
        for (var q1 = 0; q1 < n; q1++) for (var q2 = q1 + 2; q2 < n; q2 += 2) {
          var r1 = words[q1].getBoundingClientRect(), r2 = words[q2].getBoundingClientRect();
          if (r1.right + 28 > r2.left) hit = true;
        }
        if (hit) { var f0 = parseFloat(getComputedStyle(words[0]).fontSize) * 0.9; words.forEach(function (w) { w.style.fontSize = f0.toFixed(1) + 'px'; }); layout.fit = (layout.fit || 0); layout.tries = (layout.tries || 0) + 1; if (layout.tries < 10) { layout.keep = true; return layout(); } }
      }
      layout.tries = 0; layout.keep = false;
      var sr = stage.getBoundingClientRect();
      targets = letters.map(function (ls, s) {
        var sp = pts[s + 1];
        return ls.map(function (c, k) {
          var r = c.getBoundingClientRect(), cx = r.left - sr.left + r.width / 2, cy = r.top - sr.top + r.height / 2;
          var dx = sp[0] - cx, dy = sp[1] - cy;
          return { dx: dx, dy: dy, cx: dx * 0.45 + (rnd(s, k) - 0.5) * 160, cy: dy * 0.45 - 120 - rnd(k, s) * 160, r: (rnd(s + 3, k) - 0.5) * 220 };
        });
      });
      render(sm ? sm.now() : 0);
    }
    var bgA = cssv('--w3bg'), bgB = cssv('--w1bg');
    function render(p) {
      var head = clamp(p / 0.8, 0, 1) * L;
      line.style.strokeDashoffset = L - head;
      var a = line.getPointAtLength(head), b = line.getPointAtLength(Math.min(L, head + 2)), c0 = line.getPointAtLength(Math.max(0, head - 2));
      var ang = Math.atan2(b.y - c0.y, b.x - c0.x) * 180 / Math.PI;
      rider.style.transform = 'translate(' + a.x + 'px,' + a.y + 'px) rotate(' + ang + 'deg)';
      rider.style.opacity = head > 2 && head < L - 2 ? 1 : 0;
      var shown = 0;
      for (var s = 0; s < n; s++) {
        var t = clamp((head - stations[s] + 30) / (L * 0.11), 0, 1), ls = letters[s], tg = targets[s] || [];
        if (t > 0.02) shown = s + 1;
        dots[s].classList.toggle('on', t > 0);
        for (var k = 0; k < ls.length; k++) {
          var g = tg[k]; if (!g) continue;
          var tk = clamp(t * 1.7 - (k / Math.max(1, ls.length)) * 0.7, 0, 1), e = eBack(tk), m = eOut(tk);
          var x = bez(g.dx, g.cx, 0, m), y = bez(g.dy, g.cy, 0, m);
          ls[k].style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + ((1 - e) * g.r).toFixed(1) + 'deg) scale(' + (0.25 + 0.75 * Math.min(1, e)).toFixed(3) + ')';
          ls[k].style.opacity = tk <= 0 ? 0 : Math.min(1, tk * 5);
        }
      }
      count.textContent = (shown < 10 ? '0' : '') + shown + ' / ' + (n < 10 ? '0' : '') + n;
      tun.style.backgroundColor = gsap.utils.interpolate(bgA, bgB, clamp(p, 0, 1));
      var bar = $('.tn-bar i', tun); if (bar) bar.style.transform = 'scaleX(' + p + ')';
    }
    var sm = smoother(render, 0.12);
    ScrollTrigger.create({ trigger: tun, start: 'top top', end: '+=' + (n * (WIDE ? 55 : 45)) + '%', pin: '.tn-pin', onUpdate: function (st) { sm.set(st.progress); }, onRefresh: layout });
    layout();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  })();

  /* 2. liquid wave wipes: the next section rises with a moving wave edge */
  if (!RM) {
    ['.offers', '.fwall', '.final', '.play'].forEach(function (sel, si) {
      var el = $(sel); if (!el) return;
      var ph = si * 1.7;
      var draw = function (p) {
        if (p >= 0.999) { el.style.clipPath = 'none'; return; }
        var h = Math.min(el.offsetHeight, innerHeight), top = (1 - eOut(p)) * h, amp = Math.sin(Math.PI * Math.min(1, p * 1.1)) * Math.min(70, h * 0.09) + (1 - p) * 10;
        var out = [], N = 24, tt = performance.now() / 900;
        for (var i = 0; i <= N; i++) { var x = i / N, y = top + Math.sin(x * Math.PI * 2.2 + ph + p * 7 + tt) * amp + Math.sin(x * Math.PI * 5.1 - tt * 1.3) * amp * 0.25; out.push((x * 100).toFixed(2) + '% ' + y.toFixed(1) + 'px'); }
        out.push('100% 100%', '0% 100%');
        el.style.clipPath = 'polygon(' + out.join(',') + ')';
      };
      var prog = 0, act = false;
      draw(0);
      ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'top 22%', onUpdate: function (st) { prog = st.progress; draw(prog); }, onToggle: function (st) { act = st.isActive; }, onLeave: function () { act = false; draw(1); }, onLeaveBack: function () { act = false; draw(0); }, onRefresh: function (st) { prog = st.progress; draw(prog); } });
      gsap.ticker.add(function () { if (act) draw(prog); });
    });
  }

  /* 3. photo wall: cutouts fly in on curved paths and spin to rest, the giant word builds from flying letters */
  (function () {
    var wall = $('#show'); if (!wall || RM) return;
    var cis = $$('.ci', wall), gw = $('.giant span', wall);
    var gl = gw ? chars(gw, 'gl') : [];
    var from = [[0, 80], [-70, -50], [70, -60], [60, 60]];
    var draw = function (t) {
      var vw = innerWidth / 100, vh = innerHeight / 100;
      cis.forEach(function (c, i) {
        var tk = clamp(t * 1.5 - i * 0.14, 0, 1), m = eOut(tk), f = from[i % 4];
        var sx = f[0] * vw, sy = f[1] * vh, cx = sx * 0.35 + (i % 2 ? 1 : -1) * 18 * vw, cy = sy * 0.35 - 34 * vh;
        c.style.translate = (m >= 1 ? '0px 0px' : bez(sx, cx, 0, m).toFixed(1) + 'px ' + bez(sy, cy, 0, m).toFixed(1) + 'px');
        gsap.set(c, { rotationY: (1 - m) * (i % 2 ? -320 : 320), rotationX: (1 - m) * 40, transformPerspective: 900 });
      });
      gl.forEach(function (c, k) {
        var tk = clamp(t * 1.6 - k * 0.12, 0, 1), m = eOut(tk);
        gsap.set(c, { x: (1 - m) * (rnd(k, 1) - 0.5) * 80 * vw, y: (1 - m) * (rnd(k, 2) * 90 + 30) * vh, rotation: (1 - m) * (rnd(k, 3) - 0.5) * 300, opacity: Math.min(1, tk * 3) });
      });
    };
    var sm = smoother(draw, 0.12);
    draw(0);
    ScrollTrigger.create({ trigger: wall, start: 'top bottom', end: WIDE ? 'top top' : 'top 15%', onUpdate: function (st) { sm.set(st.progress); } });
  })();

  /* 4. service cards are dealt out of one deck */
  (function () {
    var cards = $$('.rc'); if (!cards.length || RM) return;
    var offs = [];
    var measure = function () { var x0 = cards[0].offsetLeft; offs = cards.map(function (c) { return c.offsetLeft - x0; }); };
    var draw = function (t) {
      cards.forEach(function (c, i) {
        var tk = clamp(t * 1.5 - (cards.length - 1 - i) * 0.07, 0, 1), m = eOut(tk);
        gsap.set(c, { x: -(offs[i] || 0) * (1 - m) + (1 - m) * i * 6, rotationY: (1 - m) * (WIDE ? -38 : -12), transformPerspective: 1200, zIndex: cards.length - i });
      });
    };
    var sm = smoother(draw, 0.13);
    measure(); draw(0);
    ScrollTrigger.create({ trigger: '.reel', start: 'top 95%', end: WIDE ? 'top top' : 'top 30%', onUpdate: function (st) { sm.set(st.progress); }, onRefresh: function () { measure(); draw(sm.now()); } });
  })();

  /* 5. posters drop in and swing on their pin */
  (function () {
    var ps = $$('.poster'); if (!ps.length || RM) return;
    gsap.set(ps, { transformOrigin: '50% -30px' });
    var tl = gsap.timeline({ paused: true });
    ps.forEach(function (p, i) {
      var d = i * 0.14;
      tl.from(p, { y: -innerHeight * 0.7, duration: 0.8, ease: 'power3.in' }, d)
        .from(p, { rotation: (i % 2 ? '-=' : '+=') + '34', duration: 2.2, ease: 'elastic.out(1.1, 0.28)' }, d + 0.6);
    });
    var st5 = ScrollTrigger.create({ trigger: '.offers', start: 'top 65%', onUpdate: function (st) { if (st.progress > 0 && !tl.isActive() && tl.progress() === 0) tl.play(); }, onRefresh: function (st) { if (st.progress > 0 && tl.progress() === 0) tl.progress(1); } });
  })();

  /* 6. picker chips unfold like flaps, their thumbs roll in */
  (function () {
    var cs = $$('.chip'); if (!cs.length || RM) return;
    cs.forEach(function (c) { c.style.transition = 'none'; });
    gsap.set(cs, { rotationX: -100, opacity: 0, transformOrigin: '50% 0%', transformPerspective: 700 });
    var chipsGo = false;
    ScrollTrigger.create({ trigger: '.chips', start: 'top 85%', onUpdate: function (st) { if (st.progress > 0) go(); }, onRefresh: function (st) { if (st.progress > 0) go(); } });
    function go() { if (chipsGo) return; chipsGo = true; (function () {
      cs.forEach(function (c, i) {
        gsap.fromTo(c, { rotationX: -100, opacity: 0 }, { rotationX: 0, opacity: 1, duration: 0.9, ease: 'back.out(1.7)', delay: i * 0.08, overwrite: true,
          onComplete: function () { gsap.set(c, { clearProps: 'transform,opacity,transformOrigin' }); c.style.transition = ''; } });
        var im = $('.th img', c); if (im) gsap.fromTo(im, { x: -90, rotation: -360 }, { x: 0, rotation: 0, duration: 1.1, ease: 'power3.out', delay: i * 0.08 + 0.1 });
      });
    })(); }
  })();

  /* 7. review words fall out, the next review drops in word by word */
  window.__fwSwap = function (q, swap) {
    var cp = q.closest('.fw-copy'), cap = $('figcaption', cp);
    var ws = chars(q, 'rq').length ? $$('.fw', q) : [];
    var tl = gsap.timeline();
    tl.to(ws, { y: function () { return 60 + Math.random() * 120; }, x: function () { return (Math.random() - 0.5) * 80; }, rotation: function () { return (Math.random() - 0.5) * 70; }, opacity: 0, duration: 0.55, ease: 'power2.in', stagger: { each: 0.012, from: 'random' } }, 0)
      .to(cap, { y: 30, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0)
      .add(function () {
        swap();
        chars(q, 'rq'); var nw = $$('.fw', q);
        gsap.from(nw, { y: -70, rotationX: -90, opacity: 0, transformOrigin: '50% 100%', duration: 0.8, ease: 'back.out(1.8)', stagger: 0.035 });
        gsap.fromTo(cap, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', delay: 0.25 });
      });
  };

  /* 8. booking steps: a rail draws down, a dot rides it and lights each step */
  (function () {
    var ol = $('.steps'); if (!ol) return;
    var lis = $$('li', ol);
    var rail = document.createElement('i'); rail.className = 'st-rail'; rail.innerHTML = '<i class="st-fill"></i><b class="st-dot"></b>'; ol.appendChild(rail);
    var fill = $('.st-fill', rail), dot = $('.st-dot', rail), cs = [], len = 0;
    var sec = ol.closest('section'); ol.style.setProperty('--sbg', bgOf(ol));
    var measure = function () {
      var r0 = ol.getBoundingClientRect();
      cs = lis.map(function (li) { var s = $('span', li).getBoundingClientRect(); return s.top - r0.top + s.height / 2; });
      rail.style.top = cs[0] + 'px'; len = cs[cs.length - 1] - cs[0]; rail.style.height = len + 'px';
    };
    var draw = function (p) {
      var y = clamp(p, 0, 1) * len;
      fill.style.transform = 'scaleY(' + (len ? y / len : 0) + ')';
      dot.style.transform = 'translate(-50%,' + (y - 7) + 'px)';
      lis.forEach(function (li, i) { li.classList.toggle('on', cs[i] - cs[0] <= y + 2); });
    };
    measure(); draw(0);
    addEventListener('resize', measure);
    if (RM) { draw(1); return; }
    var sm = smoother(draw, 0.15);
    window.__rail = function (p) { sm.set(clamp(p / 0.85, 0, 1)); };
    if (!WIDE) ScrollTrigger.create({ trigger: ol, start: 'top 80%', end: 'bottom 45%', onUpdate: function (st) { sm.set(st.progress); }, onRefresh: measure });
    else ScrollTrigger.addEventListener('refresh', measure);
  })();

  /* 9. map: the route draws itself, a marker drives to the shop, then the pin drops */
  (function () {
    var map = $('.mapcard svg'); if (!map) return;
    var road = $('.mroad', map), pin = $('.mpin', map); if (!road || !pin) return;
    var route = document.createElementNS(NS, 'path'); route.setAttribute('class', 'mroute'); route.setAttribute('d', road.getAttribute('d'));
    var car = document.createElementNS(NS, 'g'); car.setAttribute('class', 'mcar'); car.innerHTML = '<circle r="11"/><circle class="mcar-i" r="4.5"/>';
    pin.parentNode.insertBefore(route, pin); pin.parentNode.insertBefore(car, pin);
    var L = route.getTotalLength(), stop = L, best = 1e9;
    for (var l = 0; l <= L; l += 3) { var q = route.getPointAtLength(l), d = (q.x - 222) * (q.x - 222) + (q.y - 226) * (q.y - 226); if (d < best) { best = d; stop = l; } }
    route.style.strokeDasharray = L; route.style.strokeDashoffset = L;
    var head = $('.mhead', pin), mdot = $('.mdot', pin), dropped = false;
    var drop = function (on) {
      if (on === dropped) return; dropped = on;
      if (on) { gsap.fromTo([head, mdot], { y: -70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'bounce.out', stagger: 0.04 }); gsap.fromTo(head, { scaleY: 0.7, scaleX: 1.2, transformOrigin: '50% 100%' }, { scaleY: 1, scaleX: 1, duration: 0.6, delay: 0.55, ease: 'elastic.out(1, 0.4)' }); }
      else gsap.to([head, mdot], { y: -70, opacity: 0, duration: 0.3 });
    };
    var draw = function (p) {
      var at = clamp(p, 0, 1) * stop;
      route.style.strokeDashoffset = L - at;
      var a = route.getPointAtLength(at); car.setAttribute('transform', 'translate(' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + ')');
      car.style.opacity = p > 0.01 && p < 0.9 ? 1 : 0;
      drop(p >= 0.9);
    };
    if (RM) { draw(1); return; }
    gsap.set([head, mdot], { y: -70, opacity: 0 });
    var sm = smoother(draw, 0.12); draw(0);
    ScrollTrigger.create({ trigger: '.mapcard', start: 'top 92%', end: 'center 62%', onUpdate: function (st) { sm.set(st.progress); } });
  })();

  /* 10. hero lines 2 and 3 build letter by letter as they come in */
  (function () {
    if (RM) return;
    $$('.hcopy.s2 h2, .hcopy.s3 h2').forEach(function (h) {
      if (!h.getAttribute('aria-label')) h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
      var cs = chars(h, 'hc'), box = h.closest('.hcopy'), was = false;
      gsap.set(cs, { yPercent: 110, rotationX: -80, opacity: 0, transformPerspective: 600, transformOrigin: '50% 100%' });
      new MutationObserver(function () {
        var on = box.classList.contains('on'); if (on === was) return; was = on;
        gsap.killTweensOf(cs);
        if (on) gsap.to(cs, { yPercent: 0, rotationX: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.016 });
        else gsap.to(cs, { yPercent: -90, rotationX: 70, opacity: 0, duration: 0.4, ease: 'power2.in', stagger: 0.008 });
      }).observe(box, { attributes: true, attributeFilter: ['class'] });
    });
  })();

  /* 11. icons in the trust list draw their strokes, the photo opens like blinds */
  (function () {
    if (RM) return;
    $$('.hy-list li svg').forEach(function (s, i) {
      var ps = $$('path, rect, circle', s);
      ps.forEach(function (p) { var l = p.getTotalLength ? p.getTotalLength() : 60; p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
      gsap.to(ps, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: 0.15, scrollTrigger: { trigger: s, start: 'top 88%' } });
    });
    var fig = $('.hy-photo'); if (!fig) return;
    gsap.getTweensOf(fig).forEach(function (t) { t.kill(); });
    fig.style.clipPath = 'none';
    var bg = bgOf(fig.parentElement), N = WIDE ? 7 : 5, slats = [];
    var wrap = document.createElement('div'); wrap.className = 'slats';
    for (var i = 0; i < N; i++) { var s = document.createElement('i'); s.style.background = bg; s.style.left = (i * 100 / N) + '%'; s.style.width = (100 / N + 0.4) + '%'; wrap.appendChild(s); slats.push(s); }
    fig.appendChild(wrap);
    var draw = function (t) { slats.forEach(function (s, i) { var tk = clamp(t * 1.6 - i * 0.09, 0, 1); s.style.transform = 'perspective(900px) rotateY(' + (eOut(tk) * 90).toFixed(1) + 'deg)'; }); };
    var sm = smoother(draw, 0.14); draw(0);
    ScrollTrigger.create({ trigger: fig, start: 'top 92%', end: 'top 35%', onUpdate: function (st) { sm.set(st.progress); } });
  })();

  /* no WebGL on this device: show a still picture in place of the live 3D */
  (function () {
    var hero = $('#hero'); if (!hero) return;
    var put = function () {
      if (!document.documentElement.classList.contains('no-gl') || $('.gl-fallback', hero)) return;
      var im = document.createElement('img'); im.className = 'gl-fallback'; im.alt = ''; im.src = 'img/c0.webp';
      var gl = $('#gl'); (gl && gl.parentNode ? gl.parentNode : hero).appendChild(im); if (gl) gl.style.display = 'none';
    };
    new MutationObserver(put).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); put();
  })();

  /* pins were made in different files, so put every trigger back in page order before measuring */
  var resort = function () { ScrollTrigger.getAll().forEach(function (t) { var el = t.pin || t.trigger; if (el && el.getBoundingClientRect) t.refreshPriority = -Math.round(el.getBoundingClientRect().top + scrollY); }); ScrollTrigger.sort(); ScrollTrigger.refresh(); };
  resort();
  addEventListener('load', resort);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resort);
})();
