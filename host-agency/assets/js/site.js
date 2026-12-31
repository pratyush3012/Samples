{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.remove('noscript');
  const WA = '919000000000';


  // ---------- theme: light ivory or dark espresso ----------
  const root = document.documentElement;
  const reduceM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let canStore = true;
  try { localStorage.setItem('yhm-t', '1'); } catch (_) { canStore = false; }
  const meta = $('meta[name=theme-color]');
  // when the page can't remember the choice (sandboxed preview), carry it in the links
  const linkTheme = () => {
    if (canStore) return;
    const t = root.dataset.theme, pl = root.dataset.pal || 'sage';
    $$('a[href]').forEach(a => {
      const h = a.getAttribute('href');
      if (!h || /^(https?:|mailto:|tel:|#)/.test(h)) return;
      const parts = h.split('#');
      let u = parts[0].replace(/[?&](theme|pal)=\w+/g, '').replace(/\?$/, '');
      const q = [];
      if (t === 'dark') q.push('theme=dark');
      if (pl !== 'sage') q.push('pal=' + pl);
      if (q.length) u += (u.indexOf('?') > -1 ? '&' : '?') + q.join('&');
      a.setAttribute('href', u + (parts.length > 1 ? '#' + parts[1] : ''));
    });
  };
  const setTheme = (t, fade) => {
    if (fade && !reduceM) { root.classList.add('theme-fade'); setTimeout(() => root.classList.toggle('theme-fade', false), 650); }
    root.dataset.theme = t;
    if (meta) meta.content = t === 'dark' ? '#110d0a' : '#f4eee5';
    $$('.tgl').forEach(b => { b.setAttribute('aria-pressed', t === 'dark'); b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'); });
    if (canStore) { try { localStorage.setItem('yhm-theme', t); } catch (_) {} }
    linkTheme(t);
    dispatchEvent(new CustomEvent('themechange', { detail: t }));
  };
  setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);
  $$('.tgl').forEach(b => b.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true)));

  // ---------- colour palettes ----------
  const PALS = ['champagne', 'emerald', 'rose', 'onyx', 'saffron', 'sage'];
  const setPal = (pl, fade) => {
    if (!PALS.includes(pl)) pl = 'sage';
    if (fade && !reduceM) { root.classList.add('theme-fade'); setTimeout(() => root.classList.toggle('theme-fade', false), 650); }
    root.dataset.pal = pl;
    $$('.pal').forEach(b => b.setAttribute('aria-pressed', b.dataset.pal === pl));
    if (canStore) { try { localStorage.setItem('yhm-pal2', pl); } catch (_) {} }
    linkTheme();
    dispatchEvent(new CustomEvent('palchange', { detail: pl }));
  };
  setPal(root.dataset.pal || 'sage', false);
  $$('.pal').forEach(b => b.addEventListener('click', () => setPal(b.dataset.pal, true)));
  const palw = $('.palw');
  if (palw) {
    const pb = $('.palb', palw);
    const openP = o => { palw.classList.toggle('open', o); pb.setAttribute('aria-expanded', o); };
    pb.addEventListener('click', e => { e.stopPropagation(); openP(!palw.classList.contains('open')); });
    $('.palp', palw).addEventListener('click', e => e.stopPropagation());
    document.addEventListener('click', () => openP(false));
    addEventListener('keydown', e => { if (e.key === 'Escape') openP(false); });
  }

  // header
  const hdr = $('.hdr');
  const solid = () => hdr && hdr.classList.toggle('solid', scrollY > 30);
  addEventListener('scroll', solid, { passive: true }); solid();

  // phone menu
  const burger = $('.burger'), mnav = $('.mnav');
  if (burger && mnav) {
    const set = o => { document.body.classList.toggle('menu-open', o); mnav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); mnav.inert = !o; };
    set(false);
    burger.addEventListener('click', () => set(!mnav.classList.contains('open')));
    $$('a', mnav).forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  // mobile bottom bar after first screen
  const mbar = $('.mbar');
  if (mbar) { const f = () => mbar.classList.toggle('show', scrollY > innerHeight * 0.7); addEventListener('scroll', f, { passive: true }); f(); }

  // reveal
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  const rvs = $$('.rv'); rvs.forEach(el => io.observe(el));
  // fallback for very fast scrolls: reveal anything already above the fold line
  addEventListener('scroll', () => { const lim = innerHeight * 0.95; rvs.forEach(el => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < lim) el.classList.add('in'); }); }, { passive: true });

  // earnings estimate: only the two figures the client already shows
  const calc = $('[data-calc]');
  if (calc) {
    const D = { 3: { usd: 250, inr: '21,000', w: 62 }, 4: { usd: 350, inr: '29,500', w: 86 } };
    const usd = $('[data-usd]', calc), inr = $('[data-inr]', calc), bar = $('.bar i', calc);
    const show = h => {
      const d = D[h];
      $$('.seg button', calc).forEach(b => b.setAttribute('aria-pressed', b.dataset.h == h));
      let from = +usd.dataset.v || 0, t0 = performance.now();
      const step = n => { const k = Math.min(1, (n - t0) / 600); const v = Math.round(from + (d.usd - from) * (1 - (1 - k) ** 3)); usd.firstChild.nodeValue = '$' + v; if (k < 1) requestAnimationFrame(step); };
      usd.dataset.v = d.usd; requestAnimationFrame(step);
      inr.textContent = 'About ₹' + d.inr + ' a month';
      bar.style.width = d.w + '%';
      dispatchEvent(new CustomEvent('calc', { detail: +h }));
    };
    $$('.seg button', calc).forEach(b => b.addEventListener('click', () => show(b.dataset.h)));
    show(3);
  }

  // apply form: saves on Netlify Forms when live, then hands over to WhatsApp
  $$('form[data-apply]').forEach(form => {
    const box = form.closest('.fbox');
    const typ = () => (form.querySelector('[name=type]:checked') || {}).value || 'Host';
    const sync = () => {
      const ag = typ() === 'Agency';
      $$('[data-for=host]', form).forEach(x => { x.hidden = ag; x.querySelector('select').required = !ag; });
      $$('[data-for=agency]', form).forEach(x => { x.hidden = !ag; x.querySelector('select').required = ag; });
    };
    $$('[name=type]', form).forEach(r => r.addEventListener('change', sync)); sync();
    const pre = new URLSearchParams(location.search).get('type');
    if (pre === 'agency') { const r = form.querySelector('[value=Agency]'); if (r) { r.checked = true; sync(); } }

    form.addEventListener('submit', async e => {
      e.preventDefault();
      let ok = true;
      $$('.fld', form).forEach(f => {
        if (f.hidden) return;
        const i = f.querySelector('input,select'); if (!i) return;
        let good = i.checkValidity();
        if (i.name === 'whatsapp') { const d = i.value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '').replace(/^0(?=\d{10}$)/, ''); good = /^[6-9]\d{9}$/.test(d); }
        f.classList.toggle('bad', !good); if (!good) ok = false;
      });
      const age = form.querySelector('[name=age18]');
      if (age && !age.checked) { age.closest('.chk').style.color = 'var(--coral2)'; ok = false; }
      if (!ok) { const b = form.querySelector('.bad input,.bad select') || age; b && b.focus(); return; }
      const fd = new FormData(form);
      const t = typ();
      const lines = [
        'Hello Mira Host Studio, I want to join as ' + (t === 'Agency' ? 'an agency' : 'a host') + '.',
        'Name: ' + fd.get('name'), 'WhatsApp: ' + fd.get('whatsapp'), 'City and state: ' + fd.get('city'),
        t === 'Agency' ? 'Team size: ' + fd.get('team') : 'Experience: ' + fd.get('exp')
      ];
      const url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      // Netlify Forms keeps a copy of every application when the site is live there
      if (/yashhost|netlify\.app/.test(location.hostname)) {
        try { await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(fd).toString() }); } catch (_) {}
      }
      const link = box.querySelector('[data-wa-done]'); if (link) link.href = url;
      box.classList.add('sent'); box.scrollIntoView({ block: 'center', behavior: 'smooth' });
      form.reset(); sync();
    });
  });


  // ---------- motion ----------
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io2.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  // split headings into words that rise in
  $$('.words').forEach(h => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.className = 'w';
          const inner = document.createElement('span'); inner.textContent = part; inner.style.setProperty('--i', i++);
          w.appendChild(inner); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(h);
    if (!h.closest('.chap')) io2.observe(h);
  });

  // stagger children of grids
  $$('.cards,.lessons,.list,.gcards,.phgrid,.faq,.stats .wrap').forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--d', (i * 90) + 'ms')));

  // counters
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = pre + to + suf; return; }
    const t0 = performance.now(), dur = 1400 + Math.min(to, 500);
    const step = n => { const k = Math.min(1, (n - t0) / dur), v = Math.round(to * (1 - (1 - k) ** 4)); el.textContent = pre + v + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  // scroll progress
  const bar = $('.progress i');
  const prog = () => { const h = document.documentElement.scrollHeight - innerHeight; if (bar) bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
  addEventListener('scroll', prog, { passive: true }); prog();

  // marquee leans with scroll speed
  const mq = $('.mq div'); let lastY = scrollY, vel = 0;
  if (mq && !reduce) (function loop() { const d = scrollY - lastY; lastY = scrollY; vel += (d - vel) * 0.1; mq.style.setProperty('--skew', Math.max(-12, Math.min(12, vel * -0.4)) + 'deg'); requestAnimationFrame(loop); })();



  // gift to payout flow: the line fills with scroll, each step lights up as the line reaches it
  {
    const fl = $('[data-flow]');
    if (fl) {
      const nodes = $$('.fnode', fl);
      const upd = () => {
        const r = fl.getBoundingClientRect();
        let p = (innerHeight * 0.82 - r.top) / (r.height * 0.75 + innerHeight * 0.2);
        p = reduce ? 1 : Math.max(0, Math.min(1, p));
        fl.style.setProperty('--p', p.toFixed(3));
        nodes.forEach((n, i) => n.classList.toggle('on', p >= (i / (nodes.length - 1)) * 0.96 - 0.02));
        fl.classList.toggle('live', p > 0.98);
      };
      addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
    }
  }

  // kinetic words slide sideways as you scroll past
  {
    const rows = $$('.kr');
    if (rows.length && !reduce) {
      const upd = () => rows.forEach(rw => {
        const sec = rw.parentElement, r = sec.getBoundingClientRect();
        if (r.bottom < -100 || r.top > innerHeight + 100) return;
        const prog = (innerHeight - r.top) / (innerHeight + r.height);
        const half = rw.scrollWidth / 2, dir = +rw.dataset.dir;
        const x = dir > 0 ? -prog * half * 0.55 : -half * 0.55 + prog * half * 0.55;
        rw.style.setProperty('--x', x.toFixed(1) + 'px');
      });
      addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
    }
  }

  // every card: rises in with a stagger, catches a shine, tilts toward the pointer
  {
    const SEL = '.card,.gcard,.lesson,.faq details,.list>div,.door,.meter,.ph,.stat,.fbox,.prose .box,.toc,.hero-stats>div,.contact>a,.related';
    const cardEls = $$(SEL).filter(el => !el.closest('.mnav,.ftr'));
    const cio2 = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      cio2.unobserve(e.target);
      const el = e.target;
      const sib = [...el.parentElement.children].filter(c => c.classList.contains('cfx'));
      const delay = Math.min(Math.max(sib.indexOf(el), 0), 6) * 110;
      el.classList.toggle('cfx-h', false);
      el.animate([
        { opacity: 0, transform: 'perspective(1100px) translateY(54px) rotateX(11deg) scale(.95)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 1050, delay, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      setTimeout(() => { el.classList.add('shine'); setTimeout(() => el.classList.toggle('shine', false), 1400); }, delay + 450);
    }), { rootMargin: '0px 0px -8% 0px' });
    cardEls.forEach(el => {
      el.classList.add('cfx');
      if (el.classList.contains('rv')) el.classList.toggle('rv', false);
      if (reduce) return;
      el.classList.add('cfx-h');
      cio2.observe(el);
      if (fine && !el.matches('.faq details,.hero-stats>div,.toc,.related,.contact>a') && !el.hasAttribute('data-tilt')) el.setAttribute('data-tilt', '');
    });
    // safety net: never leave a card hidden after a very fast scroll
    addEventListener('scroll', () => {
      const lim = innerHeight * 0.98;
      cardEls.forEach(el => { if (el.classList.contains('cfx-h') && el.getBoundingClientRect().top < lim) { el.classList.toggle('cfx-h', false); cio2.unobserve(el); } });
    }, { passive: true });
  }

  if (fine && !reduce) {
    // tilt cards toward the pointer
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-4px)`;
        el.style.setProperty('--mx', ((x + 0.5) * 100).toFixed(1) + '%'); el.style.setProperty('--my', ((y + 0.5) * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    // magnetic buttons
    $$('.btn').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1)}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    // soft cobalt glow that follows the pointer
    const g = $('.cglow');
    if (g) { let gx = 0, gy = 0, tx = 0, ty = 0; addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; g.classList.add('on'); }, { passive: true });
      (function loop() { gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12; g.style.transform = `translate(${gx}px, ${gy}px)`; requestAnimationFrame(loop); })(); }
  }

  // faq: smooth open
  $$('.faq details').forEach(d => d.addEventListener('toggle', () => { if (d.open) { const p = d.querySelector('p'); p.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' }); } }));

  // year
  $$('[data-year]').forEach(x => x.textContent = new Date().getFullYear());
}
