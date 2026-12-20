/* Hub page: smooth scroll, reveals, card fan parallax and filters. */
(function () {
  var doc = document.documentElement, nav = document.getElementById('nav');
  function navState() { nav.classList.toggle('solid', scrollY > 20); }
  addEventListener('scroll', navState, { passive: true }); navState();

  /* filter chips */
  var chips = document.querySelectorAll('.chip'), cards = document.querySelectorAll('.card');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-f');
      chips.forEach(function (o) { o.setAttribute('aria-pressed', o === c ? 'true' : 'false'); });
      cards.forEach(function (k) {
        var show = f === 'all' || k.getAttribute('data-cat') === f;
        k.classList.toggle('off', !show);
        if (show && window.gsap) gsap.fromTo(k, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .6, ease: 'expo.out' });
      });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || !window.ScrollTrigger || reduce) return;
  doc.classList.add('js');
  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    var lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.4 });
    window.__lenis = lenis; lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) { var el = document.querySelector(a.getAttribute('href')); if (!el) return; e.preventDefault(); lenis.scrollTo(el, { offset: -64, duration: 1.2 }); });
    });
  }

  /* hero entrance */
  var tl = gsap.timeline({ delay: 0.1 });
  tl.to('.hero h1 .ln > span', { y: 0, duration: 1.3, ease: 'expo.out', stagger: 0.09 })
    .to('[data-h]', { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, '-=0.9')
    .fromTo('.fan .frame', { opacity: 0, y: 60, rotateX: 18 }, { opacity: 1, y: 0, rotateX: 0, duration: 1.4, ease: 'expo.out', stagger: { each: 0.12, from: 'end' } }, 0.25);

  /* the fan drifts with the pointer and spreads a little on scroll */
  var fan = document.querySelector('.fan'), fine = matchMedia('(pointer: fine)').matches;
  if (fan && fine) {
    var qx = gsap.quickTo(fan, 'rotationY', { duration: 1.2, ease: 'power3.out' }), qy = gsap.quickTo(fan, 'rotationX', { duration: 1.2, ease: 'power3.out' });
    addEventListener('pointermove', function (e) { qx((e.clientX / innerWidth - 0.5) * 8); qy((e.clientY / innerHeight - 0.5) * -6); }, { passive: true });
  }
  gsap.to('.fan .f1', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.fan .f2', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.fan .f3', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  document.querySelectorAll('.sec h2, .final h2').forEach(function (h) {
    gsap.to(h.querySelectorAll('.ln > span'), { y: 0, duration: 1.3, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  ScrollTrigger.batch('[data-r]', { start: 'top 92%', onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08, overwrite: true }); } });
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
