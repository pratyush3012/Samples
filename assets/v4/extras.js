/* Booking sheet and phone menu for the sample sites.
   Reads its setup from <script type="application/json" id="bookcfg"> and opening hours from body[data-hours].
   Nothing is stored or sent anywhere. The finished booking is handed to WhatsApp as a prefilled message. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var html = document.documentElement, body = document.body;
  function lock(on, cls) { body.classList.toggle(cls, on); html.classList.toggle(cls, on); if (window.__lenis) { on ? window.__lenis.stop() : window.__lenis.start(); } }

  /* ---------- phone menu ---------- */
  var mmBtn = $('.mm-btn'), mm = $('.mm');
  if (mmBtn && mm) {
    var setMenu = function (on) { lock(on, 'mm-open'); mmBtn.setAttribute('aria-expanded', on ? 'true' : 'false'); mm.setAttribute('aria-hidden', on ? 'false' : 'true'); };
    mmBtn.addEventListener('click', function () { setMenu(!body.classList.contains('mm-open')); });
    /* close the menu before the page's own smooth scroll handler runs, so the scroll is not swallowed */
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.mm a, .mm button'); if (a && body.classList.contains('mm-open')) setMenu(false); }, true);
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('mm-open')) setMenu(false); });
    addEventListener('resize', function () { if (innerWidth >= 900 && body.classList.contains('mm-open')) setMenu(false); });
  }

  /* ---------- booking ---------- */
  var cfgEl = $('#bookcfg'); if (!cfgEl) return;
  var C; try { C = JSON.parse(cfgEl.textContent); } catch (e) { return; }
  var HOURS = []; try { HOURS = JSON.parse(body.getAttribute('data-hours') || '[]'); } catch (e) {}
  var HI = C.lang === 'hi';
  var L = HI ? {
    days: ['Ravi', 'Som', 'Mangal', 'Budh', 'Guru', 'Shukra', 'Shani'], dd: ['Ra', 'So', 'Ma', 'Bu', 'Gu', 'Shu', 'Sha'],
    months: ['Jan', 'Feb', 'March', 'April', 'May', 'June', 'July', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    today: 'Aaj', tom: 'Kal', closed: 'Band', full: 'Full', date: 'Din chuno', time: 'Time chuno', you: 'Aapki details',
    name: 'Aapka naam', phone: 'Mobile number', notes: 'Kuch aur batana hai', opt: '(zaroori nahi)',
    morning: 'Subah', noon: 'Dopahar', eve: 'Shaam', none: 'Is din koi slot khaali nahi. Doosra din chuno.',
    errSvc: 'Pehle ek kaam chuno.', errDay: 'Ek din chuno.', errTime: 'Ek time chuno.', errName: 'Apna naam likho.',
    errPhone: '10 digit ka sahi mobile number likho.', errReq: 'Yeh bharna zaroori hai.',
    pick: 'Kuch nahi chuna', confirm: 'Booking pakki karo', doneH: 'Booking ho gayi', ref: 'Booking no.',
    wa: 'WhatsApp pe bhejo', ics: 'Calendar me daalo', again: 'Nayi booking', close: 'Band karo',
    sample: 'Yeh sample hai. Koi data save nahi hota, WhatsApp message aap khud bhejte ho.',
    when: 'Kab', what: 'Kya', who: 'Naam', closeL: 'Band karo', prev: 'Pichla mahina', next: 'Agla mahina', some: 'Kuch slot bache', fullL: 'Full'
  } : {
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], dd: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    today: 'Today', tom: 'Tomorrow', closed: 'Closed', full: 'Full', date: 'Pick a day', time: 'Pick a time', you: 'Your details',
    name: 'Your name', phone: 'Mobile number', notes: 'Anything we should know', opt: '(optional)',
    morning: 'Morning', noon: 'Afternoon', eve: 'Evening', none: 'No free slots left on this day. Try another day.',
    errSvc: 'Pick one option first.', errDay: 'Pick a day.', errTime: 'Pick a time.', errName: 'Please write your name.',
    errPhone: 'Enter a valid 10 digit mobile number.', errReq: 'Please fill this in.',
    pick: 'Nothing picked yet', confirm: 'Confirm booking', doneH: 'You are booked in', ref: 'Booking no.',
    wa: 'Send on WhatsApp', ics: 'Add to calendar', again: 'Book another', close: 'Close',
    sample: 'This is a sample. Nothing is saved, and you send the WhatsApp message yourself.',
    when: 'When', what: 'For', who: 'Name', closeL: 'Close', prev: 'Previous month', next: 'Next month', some: 'Few left', fullL: 'Booked'
  };
  var X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg>';
  var CH = function (d) { return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + (d < 0 ? 'M10 3L5 8l5 5' : 'M6 3l5 5-5 5') + '"/></svg>'; };
  var WA = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:20px;height:20px;fill:currentColor"><path d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.8l5.1-1.3A9.7 9.7 0 1 0 12 2.2Zm4.4 11.7c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 5 5 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3Z"/></svg>';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fmtT(h) { var hh = Math.floor(h), mm = Math.round((h - hh) * 60), ap = hh >= 12 ? 'PM' : 'AM', h12 = hh % 12 || 12; return h12 + (mm ? ':' + ('0' + mm).slice(-2) : '') + ' ' + ap; }
  function fmtD(d) { return L.days[d.getDay()] + ', ' + d.getDate() + ' ' + L.months[d.getMonth()]; }
  function hoursOf(d) { return HOURS[d.getDay()] || null; }

  var step = (C.slots && C.slots.step) || 60, dur = (C.slots && C.slots.dur) || step;
  function slotsFor(d) {
    var h = hoursOf(d); if (!h) return null;
    var now = new Date(), isToday = ymd(d) === ymd(now), cut = now.getHours() + now.getMinutes() / 60 + 1;
    var out = [];
    for (var t = h[0]; t + dur / 60 <= h[1] + 1e-6; t += step / 60) {
      var key = ymd(d) + '@' + t;
      var taken = (hash(C.prefix + key) % 100) < (C.busy || 22);
      out.push({ t: t, off: (isToday && t < cut) || taken });
    }
    return out;
  }
  function shiftState(d) {
    /* banquet style: some dates are fully or partly taken, weekends more often */
    var we = d.getDay() === 0 || d.getDay() === 6, r = hash(C.prefix + ymd(d)) % 100;
    return C.shifts.map(function (s, i) { var rr = (r + i * 37) % 100; return rr < (we ? 45 : 18); });
  }
  function dayOpen(d) {
    if (C.shifts) { var st = shiftState(d); return st.indexOf(false) !== -1 ? (st.indexOf(true) !== -1 ? 'part' : 'free') : 'full'; }
    var s = slotsFor(d); if (!s) return 'closed';
    return s.some(function (x) { return !x.off; }) ? 'free' : 'full';
  }

  var S = { svc: null, day: null, time: null, month: null };
  var start = new Date(); start.setHours(0, 0, 0, 0);
  if (C.lead) start.setDate(start.getDate() + C.lead);
  var maxDays = C.days || 14;
  var last = new Date(start); last.setDate(last.getDate() + maxDays - 1);

  /* build shell */
  var root = document.createElement('div');
  root.className = 'bk'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'bkTitle'); root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<div class="bk-scrim" data-close></div><div class="bk-card"></div>';
  body.appendChild(root);
  var card = $('.bk-card', root);
  var opener = null;

  function formHTML() {
    var svcs = C.services.map(function (s, i) { return '<button type="button" class="bk-svc" data-svc="' + i + '" aria-pressed="false"><b>' + esc(s[0]) + '</b>' + (s[1] ? '<small>' + esc(s[1]) + '</small>' : '') + '</button>'; }).join('');
    var extras = (C.extras || []).map(function (f) {
      var inp = f.type === 'select'
        ? '<select id="bk_' + f.id + '" name="' + f.id + '"' + (f.req ? ' required' : '') + '><option value="">' + esc(f.ph || '') + '</option>' + f.options.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>'
        : '<input id="bk_' + f.id + '" name="' + f.id + '" type="text" autocomplete="off" placeholder="' + esc(f.ph || '') + '"' + (f.req ? ' required' : '') + '>';
      return '<div class="bk-f"><label for="bk_' + f.id + '">' + esc(f.label) + (f.req ? '' : ' <small>' + L.opt + '</small>') + '</label>' + inp + '<p class="bk-err-t"></p></div>';
    }).join('');
    var n = C.shifts ? 1 : 0;
    return '<div class="bk-head"><div><h2 id="bkTitle">' + esc(C.title) + '</h2><p>' + esc(C.sub) + '</p></div><button type="button" class="bk-x" data-close aria-label="' + L.closeL + '">' + X + '</button></div>' +
      '<form class="bk-body" novalidate data-lenis-prevent>' +
      '<div class="bk-part"><h3><span>1</span>' + esc(C.svcLabel) + '</h3><div class="bk-svcs">' + svcs + '</div><p class="bk-err-t" id="eSvc"></p></div>' +
      '<div class="bk-part"><h3><span>2</span>' + (C.dateLabel || L.date) + '</h3><div id="bkDays"></div><p class="bk-err-t" id="eDay"></p></div>' +
      '<div class="bk-part"><h3><span>3</span>' + (C.timeLabel || L.time) + '</h3><div id="bkTimes"></div><p class="bk-err-t" id="eTime"></p></div>' +
      '<div class="bk-part"><h3><span>4</span>' + L.you + '</h3><div class="bk-fields">' +
        '<div class="bk-f"><label for="bk_name">' + L.name + '</label><input id="bk_name" name="name" autocomplete="name" required><p class="bk-err-t"></p></div>' +
        '<div class="bk-f"><label for="bk_phone">' + L.phone + '</label><div class="bk-ph"><span>+91</span><input id="bk_phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="14" placeholder="98765 43210" required></div><p class="bk-err-t"></p></div>' +
        extras +
        '<div class="bk-f wide"><label for="bk_notes">' + (C.notesLabel || L.notes) + ' <small>' + L.opt + '</small></label><textarea id="bk_notes" name="notes" maxlength="300" placeholder="' + esc(C.notesPh || '') + '"></textarea></div>' +
      '</div><p class="bk-note">' + L.sample + '</p></div>' +
      '<button type="submit" hidden></button></form>' +
      '<div class="bk-foot"><p class="bk-sum" id="bkSum"><b>' + L.pick + '</b><span></span></p><button type="button" class="btn btn-ink" id="bkGo">' + esc(C.cta || L.confirm) + ' <i class="arr"></i></button></div>';
  }

  function renderDays() {
    var box = $('#bkDays', card);
    if (C.picker === 'month') {
      var m = S.month || new Date(start.getFullYear(), start.getMonth(), 1);
      S.month = m;
      var first = new Date(m.getFullYear(), m.getMonth(), 1), lead = first.getDay(), dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      var cells = L.dd.map(function (d) { return '<span>' + d + '</span>'; }).join('');
      for (var i = 0; i < lead; i++) cells += '<i></i>';
      for (var dnum = 1; dnum <= dim; dnum++) {
        var d = new Date(m.getFullYear(), m.getMonth(), dnum), st = (d < start || d > last) ? 'out' : dayOpen(d), k = ymd(d);
        var lbl = fmtD(d) + (st === 'full' ? ', ' + L.fullL : st === 'part' ? ', ' + L.some : '');
        cells += '<button type="button" data-day="' + k + '" class="' + (st === 'part' ? 'part' : st === 'full' ? 'full' : '') + '" aria-pressed="' + (S.day === k) + '" aria-label="' + lbl + '"' + (st === 'out' || st === 'full' || st === 'closed' ? ' disabled' : '') + '>' + dnum + '</button>';
      }
      var canPrev = new Date(m.getFullYear(), m.getMonth(), 1) > new Date(start.getFullYear(), start.getMonth(), 1);
      var canNext = new Date(m.getFullYear(), m.getMonth() + 1, 1) <= last;
      box.innerHTML = '<div class="bk-cal"><div class="bk-cal-top"><button type="button" data-mon="-1" aria-label="' + L.prev + '"' + (canPrev ? '' : ' disabled') + '>' + CH(-1) + '</button><b>' + L.months[m.getMonth()] + ' ' + m.getFullYear() + '</b><button type="button" data-mon="1" aria-label="' + L.next + '"' + (canNext ? '' : ' disabled') + '>' + CH(1) + '</button></div><div class="bk-grid">' + cells + '</div><p class="bk-legend"><span><i></i>' + L.some + '</span><span style="text-decoration:line-through">12</span><span>' + L.fullL + '</span></p></div>';
    } else {
      var out = '';
      for (var j = 0; j < maxDays; j++) {
        var dd = new Date(start); dd.setDate(start.getDate() + j);
        var s2 = dayOpen(dd), key = ymd(dd);
        var top = j === 0 ? L.today : L.dd[dd.getDay()];
        var sub = s2 === 'closed' ? L.closed : s2 === 'full' ? L.full : L.months[dd.getMonth()];
        out += '<button type="button" class="bk-day" data-day="' + key + '" aria-pressed="' + (S.day === key) + '" aria-label="' + fmtD(dd) + (s2 === 'closed' ? ', ' + L.closed : s2 === 'full' ? ', ' + L.full : '') + '"' + (s2 === 'free' ? '' : ' disabled') + '><small>' + top + '</small><b>' + dd.getDate() + '</b><em>' + sub + '</em></button>';
      }
      box.innerHTML = '<div class="bk-days">' + out + '</div>';
    }
  }
  function parseDay(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function renderTimes() {
    var box = $('#bkTimes', card);
    if (!S.day) { box.innerHTML = '<p class="bk-none">' + (C.shifts ? L.errDay : L.errDay) + '</p>'; return; }
    var d = parseDay(S.day);
    if (C.shifts) {
      var st = shiftState(d);
      box.innerHTML = '<div class="bk-shifts">' + C.shifts.map(function (s, i) { return '<button type="button" class="bk-slot" data-time="' + i + '" aria-pressed="' + (S.time === String(i)) + '"' + (st[i] ? ' disabled' : '') + '><b>' + esc(s[0]) + '</b><small>' + (st[i] ? L.fullL : esc(s[1])) + '</small></button>'; }).join('') + '</div>';
      return;
    }
    var sl = slotsFor(d) || [];
    if (!sl.some(function (x) { return !x.off; })) { box.innerHTML = '<p class="bk-none">' + L.none + '</p>'; return; }
    var groups = [[L.morning, []], [L.noon, []], [L.eve, []]];
    sl.forEach(function (x) { groups[x.t < 12 ? 0 : x.t < 16.5 ? 1 : 2][1].push(x); });
    box.innerHTML = '<div class="bk-slots">' + groups.filter(function (g) { return g[1].length; }).map(function (g) {
      return '<div><h4>' + g[0] + '</h4><div class="bk-row">' + g[1].map(function (x) { return '<button type="button" class="bk-slot" data-time="' + x.t + '" aria-pressed="' + (S.time === String(x.t)) + '"' + (x.off ? ' disabled aria-label="' + fmtT(x.t) + ', ' + L.full + '"' : '') + '>' + fmtT(x.t) + '</button>'; }).join('') + '</div></div>';
    }).join('') + '</div>';
  }
  function timeText() { if (S.time == null) return ''; return C.shifts ? C.shifts[+S.time][0] + ', ' + C.shifts[+S.time][1] : fmtT(+S.time); }
  function renderSum() {
    var sum = $('#bkSum', card), go = $('#bkGo', card);
    var parts = [];
    if (S.day) parts.push(fmtD(parseDay(S.day)));
    if (S.time != null) parts.push(timeText());
    sum.innerHTML = '<b>' + (S.svc != null ? esc(C.services[S.svc][0]) : L.pick) + '</b><span>' + esc(parts.join(', ')) + '</span>';
    go.setAttribute('aria-disabled', (S.svc != null && S.day && S.time != null) ? 'false' : 'true');
  }
  function firstFreeDay() {
    for (var j = 0; j < maxDays; j++) { var dd = new Date(start); dd.setDate(start.getDate() + j); var st = dayOpen(dd); if (st === 'free' || st === 'part') return ymd(dd); }
    return null;
  }
  function err(id, msg) { var e = $('#' + id, card); if (e) e.textContent = msg || ''; }
  function fieldErr(inp, msg) { var f = inp.closest('.bk-f'); f.classList.toggle('bad', !!msg); var p = $('.bk-err-t', f); if (p) p.textContent = msg || ''; }
  function cleanPhone(v) { var d = v.replace(/\D/g, ''); if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; }

  function validate() {
    var ok = true, firstBad = null;
    function bad(el) { ok = false; if (!firstBad) firstBad = el; }
    err('eSvc', S.svc == null ? L.errSvc : ''); if (S.svc == null) bad($('.bk-svcs', card));
    err('eDay', !S.day ? L.errDay : ''); if (!S.day) bad($('#bkDays', card));
    err('eTime', S.day && S.time == null ? L.errTime : ''); if (S.day && S.time == null) bad($('#bkTimes', card));
    var nm = $('#bk_name', card), ph = $('#bk_phone', card);
    var nv = nm.value.trim(); var nOk = nv.replace(/[^A-Za-z\u0900-\u097F]/g, '').length >= 2;
    fieldErr(nm, nOk ? '' : L.errName); if (!nOk) bad(nm);
    var pv = cleanPhone(ph.value); var pOk = /^[6-9]\d{9}$/.test(pv);
    fieldErr(ph, pOk ? '' : L.errPhone); if (!pOk) bad(ph);
    (C.extras || []).forEach(function (f) { var el = $('#bk_' + f.id, card); var v = el.value.trim(); var o = !f.req || v; fieldErr(el, o ? '' : L.errReq); if (!o) bad(el); });
    if (firstBad) { firstBad.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (firstBad.focus && /INPUT|SELECT/.test(firstBad.tagName)) setTimeout(function () { firstBad.focus({ preventScroll: true }); }, 250); }
    return ok;
  }

  function finish() {
    if (!validate()) return;
    var d = parseDay(S.day), svc = C.services[S.svc][0];
    var name = $('#bk_name', card).value.trim(), phone = cleanPhone($('#bk_phone', card).value), notes = $('#bk_notes', card).value.trim();
    var ref = C.prefix + ('0' + d.getDate()).slice(-2) + ('0' + (d.getMonth() + 1)).slice(-2) + (100 + hash(name + phone + S.time) % 900);
    var extra = (C.extras || []).map(function (f) { var v = $('#bk_' + f.id, card).value.trim(); return v ? [f.label, v] : null; }).filter(Boolean);
    var rows = [[L.ref, ref], [L.what, svc], [L.when, fmtD(d) + ', ' + timeText()], [L.who, name + ', +91 ' + phone.slice(0, 5) + ' ' + phone.slice(5)]].concat(extra);
    var msg = (HI ? 'Namaste ' + C.biz + ', mujhe booking karni hai.' : 'Hi ' + C.biz + ', I would like to book.') + '\n\n' +
      rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') + (notes ? '\n' + (HI ? 'Note' : 'Note') + ': ' + notes : '') +
      '\n\n' + (HI ? 'Please confirm kar dijiye.' : 'Please confirm. Thank you!');
    var waHref = 'https://wa.me/' + C.wa + '?text=' + encodeURIComponent(msg);
    var ics = icsFor(d, svc, ref, name);
    card.innerHTML = '<div class="bk-head" style="border:0;padding-bottom:0;justify-content:flex-end"><button type="button" class="bk-x" data-close aria-label="' + L.closeL + '">' + X + '</button></div>' +
      '<div class="bk-done" data-lenis-prevent><div class="bk-tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
      '<h2 tabindex="-1" id="bkTitle">' + (C.doneH || L.doneH) + (name ? ', ' + esc(name.split(' ')[0]) : '') + '</h2><p>' + esc(C.done) + '</p>' +
      '<div class="bk-ticket">' + rows.map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div>' +
      '<div class="bk-acts"><a class="btn btn-wa" href="' + waHref + '" target="_blank" rel="noopener">' + WA + L.wa + '</a>' +
      '<div class="two"><a class="btn-q" href="' + ics + '" download="' + C.prefix + '-booking.ics">' + L.ics + '</a><button type="button" class="btn-q" data-again>' + L.again + '</button></div></div>' +
      '<p class="bk-note" style="justify-content:center">' + L.sample + '</p></div>';
    var dn = $('.bk-done', card); requestAnimationFrame(function () { dn.classList.add('on'); });
    $('#bkTitle', card).focus({ preventScroll: true });
  }
  function icsFor(d, svc, ref, name) {
    var p = function (n) { return ('0' + n).slice(-2); };
    var sh, eh;
    if (C.shifts) { var r = C.shifts[+S.time]; sh = r[2]; eh = r[3]; } else { sh = +S.time; eh = sh + dur / 60; }
    var f = function (h) { var hh = Math.floor(h), mm = Math.round((h - hh) * 60); var dd2 = new Date(d); if (hh >= 24) { dd2.setDate(dd2.getDate() + 1); hh -= 24; } return dd2.getFullYear() + p(dd2.getMonth() + 1) + p(dd2.getDate()) + 'T' + p(hh) + p(mm) + '00'; };
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sample//Booking//EN', 'BEGIN:VEVENT', 'UID:' + ref + '@sample', 'DTSTAMP:' + ymd(new Date()).replace(/-/g, '') + 'T000000',
      'DTSTART:' + f(sh), 'DTEND:' + f(eh), 'SUMMARY:' + (svc + ' at ' + C.biz).replace(/[,;]/g, ' '), 'LOCATION:' + (C.where || C.biz).replace(/[,;]/g, ' '),
      'DESCRIPTION:' + ('Booking ' + ref + ' for ' + name + '. Sample booking.').replace(/[,;]/g, ' '), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(txt);
  }

  function reset(svcIndex) {
    S = { svc: svcIndex == null ? null : svcIndex, day: firstFreeDay(), time: null, month: null };
    if (S.day && C.picker === 'month') { var fd = parseDay(S.day); S.month = new Date(fd.getFullYear(), fd.getMonth(), 1); }
    card.innerHTML = formHTML();
    $$('.bk-svc', card).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.svc === S.svc)); });
    renderDays(); renderTimes(); renderSum();
  }

  card.addEventListener('click', function (e) {
    var t = e.target.closest('button, a'); if (!t || !card.contains(t)) return;
    if (t.hasAttribute('data-svc')) { S.svc = +t.dataset.svc; $$('.bk-svc', card).forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); }); err('eSvc'); renderSum(); }
    else if (t.hasAttribute('data-day')) { S.day = t.dataset.day; S.time = null; err('eDay'); renderDays(); renderTimes(); renderSum(); var pressed = $('[data-day="' + S.day + '"]', card); if (pressed && pressed.focus) pressed.focus({ preventScroll: true }); }
    else if (t.hasAttribute('data-mon')) { var m = S.month; S.month = new Date(m.getFullYear(), m.getMonth() + (+t.dataset.mon), 1); renderDays(); }
    else if (t.hasAttribute('data-time')) { S.time = t.dataset.time; $$('.bk-slot', card).forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); }); err('eTime'); renderSum(); }
    else if (t.id === 'bkGo') { finish(); }
    else if (t.hasAttribute('data-again')) { reset(null); $('.bk-body', card).scrollTop = 0; }
  });
  card.addEventListener('input', function (e) { if (e.target.closest('.bk-f.bad')) fieldErr(e.target, ''); });
  card.addEventListener('submit', function (e) { e.preventDefault(); finish(); });
  root.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });

  function open(svcIndex, from) {
    opener = from || document.activeElement;
    reset(svcIndex);
    root.classList.add('on'); root.setAttribute('aria-hidden', 'false'); lock(true, 'bk-open');
    setTimeout(function () { var f = $('.bk-x', card); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function close() {
    if (!root.classList.contains('on')) return;
    root.classList.remove('on'); root.setAttribute('aria-hidden', 'true'); lock(false, 'bk-open');
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }
  window.__openBooking = open;
  addEventListener('keydown', function (e) {
    if (!root.classList.contains('on')) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {
      var f = $$('button:not([disabled]), a[href], input, select, textarea, [tabindex="0"]', card).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  /* every element with data-book opens the sheet; data-book="2" preselects that option. Without JS the link still goes to WhatsApp */
  document.addEventListener('keydown', function (e) {
    var a = e.target.closest && e.target.closest('[data-book][role="button"]');
    if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); a.click(); }
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-book]'); if (!a) return;
    e.preventDefault(); var v = a.getAttribute('data-book');
    open(v === '' ? null : Math.min(+v, C.services.length - 1), a);
  });
  if (location.hash === '#book') setTimeout(function () { open(null); }, 400);
})();
