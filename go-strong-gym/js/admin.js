import { load, save, reset, storageWorks, planOf, daysLeft, statusOf, fmtDate, rupee, fillTemplate, waLink, smsLink, addMonths, today, GYM } from './store.js?v=20270101j';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const gsap = window.gsap;
let db = load();
const iso = d => new Date(d).toISOString().slice(0, 10);
const todayIso = () => { const d = today(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const initials = n => n.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
const fmtPhone = p => { const d = String(p).replace(/\D/g, '').slice(-10); return d.slice(0, 5) + ' ' + d.slice(5); };
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200); }
function log(text) { db.log = db.log || []; db.log.unshift({ at: new Date().toISOString(), text }); db.log = db.log.slice(0, 40); }
function ask(title, yesLabel, onYes) {
  openModal(`<h2>${esc(title)}</h2><div class="row-btns"><button class="btn danger-fill" id="askYes">${esc(yesLabel)}</button><button class="btn ghost" data-close>Cancel</button></div>`);
  $('#askYes').addEventListener('click', () => { closeAll(); onYes(); });
}
function commit(msg) { if (msg) log(msg); save(); renderAll(); }

// ---------- PIN gate ----------
(function gate() {
  let code = '';
  const dots = $$('#dots i');
  const paint = () => dots.forEach((d, i) => d.classList.toggle('on', i < code.length));
  $('#pad').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k;
    if (k === 'clr') code = ''; else if (k === 'del') code = code.slice(0, -1); else if (code.length < 4) code += b.textContent;
    paint();
    if (code.length === 4) {
      if (code === String(db.settings.pin || '5555').slice(0, 4)) {
        gsap.to('#gate', { opacity: 0, scale: 1.04, duration: 0.5, ease: 'power2.in', onComplete: () => { $('#gate').remove(); $('#app').hidden = false; enter(); } });
      } else { $('#dots').classList.add('bad'); setTimeout(() => { $('#dots').classList.remove('bad'); code = ''; paint(); }, 450); }
    }
  });
  addEventListener('keydown', e => { if (!$('#gate')) return; if (/^\d$/.test(e.key)) { [...$$('#pad button')].find(b => b.textContent === e.key)?.click(); } if (e.key === 'Backspace') $('#pad [data-k=del]').click(); });
})();

// ---------- navigation ----------
const titles = { dash: 'Today', members: 'Members', fees: 'Fees', checkin: 'Check in', trials: 'Trial requests', plans: 'Plans', messages: 'Messages', settings: 'Settings' };
let view = 'dash';
function go(v) {
  view = v; $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  $('#viewTitle').textContent = titles[v];
  $('.search').style.visibility = ['members', 'fees', 'trials'].includes(v) ? 'visible' : 'hidden';
  scrollTo({ top: 0, behavior: 'smooth' });
  if (v === 'checkin') setTimeout(() => $('#ciQ').focus(), 250);
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(b.dataset.v); });
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go); });
$('#q').addEventListener('input', () => { renderMembers(); renderFees(); renderLeads(); });

function enter() {
  $('#todayLabel').textContent = today().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  go('dash'); renderAll(true);
  initPlate();
}

// ---------- numbers ----------
function stats() {
  const ms = db.members;
  const active = ms.filter(m => daysLeft(m.due) >= 0 || m.balance > 0).length;
  const pend = ms.filter(m => statusOf(m).key === 'pending');
  const pendingAmt = pend.reduce((s, m) => s + m.balance, 0);
  const soon = ms.filter(m => statusOf(m).key === 'soon').length;
  const d = today(); const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const month = ms.reduce((s, m) => s + m.payments.filter(p => p.date.startsWith(ym)).reduce((a, p) => a + p.amount, 0), 0);
  return { active, pend, pendingAmt, soon, month, total: ms.length };
}
function countTo(el, to, rs) {
  const o = { v: +el.dataset.v || 0 }; el.dataset.v = to;
  gsap.to(o, { v: to, duration: 1.2, ease: 'power3.out', onUpdate: () => el.textContent = rs ? rupee(Math.round(o.v)) : Math.round(o.v) });
}

// ---------- render ----------
function renderAll(first) {
  db = load();
  const s = stats();
  $$('.kpi b').forEach(b => countTo(b, s[b.dataset.k], b.dataset.rs));
  $('#kActiveSub').textContent = `${s.total} on the register`;
  $('#kPendSub').textContent = `${s.pend.length} members owe fees`;
  $('#kMonthSub').textContent = today().toLocaleDateString('en-IN', { month: 'long' });
  $('#feeBadge').textContent = s.pend.length || '';
  const newLeads = db.leads.filter(l => l.status === 'new').length;
  $('#leadBadge').textContent = newLeads || '';
  $('#leadCount').textContent = newLeads;
  renderDash(s); renderMembers(); renderFees(); renderCheckin(); renderLeads(); renderPlans(); renderMessages(); renderSettings();
  updatePlate(s);
  if (first) gsap.from('.kpi', { y: 30, opacity: 0, rotateX: -25, transformPerspective: 700, stagger: 0.08, duration: 0.8, ease: 'power3.out' });
}

function remindBtns(m, tpl = 'fee') {
  const text = fillTemplate(db.templates[tpl], m, db);
  return `<a class="btn wa sm" href="${waLink(m.phone, text)}" target="_blank" rel="noopener" data-remind="${m.id}">WhatsApp</a>`;
}
function renderDash(s) {
  const pend = [...s.pend].sort((a, b) => daysLeft(a.due) - daysLeft(b.due));
  $('#pendList').innerHTML = pend.length ? pend.slice(0, 8).map(m => `<li data-open="${m.id}"><span class="av">${initials(m.name)}</span><span class="who"><b>${esc(m.name)}</b><small>${planOf(db, m.planId).name} · due ${fmtDate(m.due)}${daysLeft(m.due) < 0 ? ` · ${-daysLeft(m.due)} days late` : ''}</small></span><span class="amt">${rupee(m.balance)}</span>${remindBtns(m)}</li>`).join('') : '<li class="empty">Nobody owes fees. Nice</li>';
  const soon = db.members.filter(m => statusOf(m).key === 'soon').sort((a, b) => daysLeft(a.due) - daysLeft(b.due));
  $('#soonList').innerHTML = soon.length ? soon.map(m => `<li data-open="${m.id}"><span class="av">${initials(m.name)}</span><span class="who"><b>${esc(m.name)}</b><small>${planOf(db, m.planId).name} ends ${fmtDate(m.due)}</small></span>${remindBtns(m, 'renew')}</li>`).join('') : '<li class="empty">No plan ends this week</li>';
  const ci = db.checkins[todayIso()] || [];
  $('#ciCount').textContent = ci.length;
  $('#logList').innerHTML = (db.log || []).slice(0, 6).map(l => `<li>${esc(l.text)} · ${new Date(l.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</li>`).join('') || '<li class="empty">Your actions today show here</li>';
}

let mFilter = 'all';
function matchQ(m) { const q = $('#q').value.trim().toLowerCase(); if (!q) return true; return m.name.toLowerCase().includes(q) || String(m.phone).includes(q.replace(/\D/g, '') || '@@'); }
function renderMembers() {
  const groups = { all: 'All', paid: 'Paid', pending: 'Fees pending', soon: 'Ending soon', expired: 'Plan ended' };
  const counts = { all: db.members.length }; db.members.forEach(m => { const k = statusOf(m).key; counts[k] = (counts[k] || 0) + 1; });
  $('#mFilters').innerHTML = Object.entries(groups).map(([k, v]) => `<button data-f="${k}" class="${k === mFilter ? 'on' : ''}">${v}<em>${counts[k] || 0}</em></button>`).join('');
  const list = db.members.filter(m => (mFilter === 'all' || statusOf(m).key === mFilter) && matchQ(m)).sort((a, b) => a.name.localeCompare(b.name));
  $('#mTable').innerHTML = list.map(rowHtml).join('') || '<p class="note">No member matches</p>';
}
function rowHtml(m) {
  const st = statusOf(m), p = planOf(db, m.planId);
  return `<div class="row" data-open="${m.id}">
    <div class="id"><span class="av">${initials(m.name)}</span><span><b>${esc(m.name)}</b><small>${fmtPhone(m.phone)}</small></span></div>
    <div class="c hide-m">${p.name}<small>${m.trainer === 'Personal' ? 'Personal training' : 'Floor'}</small></div>
    <div class="c hide-m">${fmtDate(m.due)}<small>${st.dl >= 0 ? st.dl + ' days left' : -st.dl + ' days ago'}</small></div>
    <div class="c"><span class="pill ${st.key}">${st.label}</span>${m.balance > 0 ? `<small>${rupee(m.balance)} due</small>` : ''}</div>
    <div class="acts">${m.balance > 0 || st.key === 'expired' || st.key === 'soon' ? remindBtns(m, m.balance > 0 ? 'fee' : 'renew') : ''}<button class="btn sm" data-pay="${m.id}">${m.balance > 0 ? 'Mark paid' : 'Renew'}</button></div>
  </div>`;
}
$('#mFilters').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { mFilter = b.dataset.f; renderMembers(); } });

function pendingList() { return db.members.filter(m => m.balance > 0 && matchQ(m)).sort((a, b) => daysLeft(a.due) - daysLeft(b.due)); }
function renderFees() {
  const list = pendingList(); const all = db.members.filter(m => m.balance > 0);
  $('#feeTotal').textContent = rupee(all.reduce((s, m) => s + m.balance, 0));
  $('#feeCountLine').textContent = `${all.length} members · oldest ${all.length ? Math.max(0, ...all.map(m => -daysLeft(m.due))) + ' days late' : 'none'}`;
  $('#feeTable').innerHTML = list.map(m => {
    const dl = daysLeft(m.due); const last = (m.reminded || [])[0];
    return `<div class="row" data-open="${m.id}">
      <div class="id"><span class="av">${initials(m.name)}</span><span><b>${esc(m.name)}</b><small>${fmtPhone(m.phone)}</small></span></div>
      <div class="c">${rupee(m.balance)}<small>of ${rupee(m.fee)}</small></div>
      <div class="c hide-m">${dl < 0 ? -dl + ' days late' : 'due in ' + dl + ' days'}<small>due ${fmtDate(m.due)}</small></div>
      <div class="c hide-m">${last ? 'Reminded ' + new Date(last).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '<span class="muted">Not reminded yet</span>'}</div>
      <div class="acts">${remindBtns(m)}<a class="btn ghost sm" href="${smsLink(m.phone, fillTemplate(db.templates.fee, m, db))}" data-remind="${m.id}">SMS</a><button class="btn sm" data-pay="${m.id}">Mark paid</button></div>
    </div>`;
  }).join('') || '<p class="note">No pending fees right now</p>';
}

function renderCheckin() {
  const d = todayIso(); const ci = db.checkins[d] || [];
  const q = $('#ciQ').value.trim().toLowerCase();
  const res = db.members.filter(m => !q ? false : (m.name.toLowerCase().includes(q) || String(m.phone).endsWith(q))).slice(0, 12);
  $('#ciResults').innerHTML = q ? (res.map(m => { const done = ci.some(c => c.id === m.id); return `<button data-ci="${m.id}" class="${done ? 'done' : ''}"><span class="av">${initials(m.name)}</span>${esc(m.name)}${done ? ' · in' : ''}</button>`; }).join('') || '<p class="muted">No member found</p>') : '<p class="muted">Start typing to find a member</p>';
  $('#ciList').innerHTML = ci.length ? [...ci].reverse().map(c => { const m = db.members.find(x => x.id === c.id); if (!m) return ''; const st = statusOf(m); return `<li data-open="${m.id}"><span class="av">${initials(m.name)}</span><span class="who"><b>${esc(m.name)}</b><small>in at ${c.time}</small></span><span class="pill ${st.key}">${st.label}</span></li>`; }).join('') : '<li class="empty">Nobody checked in yet</li>';
  $('#ciLine').textContent = `${ci.length} today`;
}
$('#ciQ').addEventListener('input', renderCheckin);
$('#ciResults').addEventListener('click', e => {
  const b = e.target.closest('[data-ci]'); if (!b) return; const d = todayIso();
  db.checkins[d] = db.checkins[d] || [];
  const m = db.members.find(x => x.id === b.dataset.ci);
  if (db.checkins[d].some(c => c.id === m.id)) { toast(`${m.name.split(' ')[0]} is already in`); return; }
  const now = new Date(); db.checkins[d].push({ id: m.id, time: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }) });
  const st = statusOf(m);
  commit(`${m.name} checked in`); toast(st.key === 'pending' ? `${m.name.split(' ')[0]} is in. Fees pending ${rupee(m.balance)}` : `${m.name.split(' ')[0]} is in`);
});

function renderLeads() {
  const q = $('#q').value.trim().toLowerCase();
  const list = db.leads.filter(l => !q || l.name.toLowerCase().includes(q) || l.phone.includes(q));
  $('#leadTable').innerHTML = list.map(l => `<div class="row">
    <div class="id"><span class="av">${initials(l.name)}</span><span><b>${esc(l.name)}</b><small>${fmtPhone(l.phone)} · ${esc(l.source || 'Website')}</small></span></div>
    <div class="c hide-m">${esc(l.goal)}<small>${esc(l.slot)}${l.plan ? ' · likes ' + esc(l.plan) : ''}</small></div>
    <div class="c hide-m">${new Date(l.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}<small>${new Date(l.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</small></div>
    <div class="c"><span class="pill ${l.status === 'new' ? 'new' : l.status === 'joined' ? 'paid' : 'expired'}">${l.status === 'new' ? 'New' : l.status === 'joined' ? 'Joined' : 'Called'}</span></div>
    <div class="acts"><a class="btn ghost sm" href="tel:+91${l.phone}" data-called="${l.id}">Call</a><a class="btn wa sm" target="_blank" rel="noopener" data-called="${l.id}" href="${waLink(l.phone, `Hi ${l.name.split(' ')[0]}, Go Strong Gym se. Aapne trial visit book kiya tha. Kal ${l.slot} slot chalega?`)}">WhatsApp</a>${l.status !== 'joined' ? `<button class="btn sm" data-convert="${l.id}">Make member</button>` : ''}<button class="btn ghost sm" data-dellead="${l.id}" aria-label="Delete request">×</button></div>
  </div>`).join('') || '<p class="note">No trial requests yet. Book one from the website form to see it here</p>';
}

function renderPlans() {
  $('#planEdit').innerHTML = db.plans.map(p => `<div class="prow" data-pid="${p.id}">
    <label>Plan name<input data-f="name" value="${esc(p.name)}"></label>
    <label>Months<input data-f="months" type="number" min="1" max="24" value="${p.months}"></label>
    <label>Price (Rs)<input data-f="price" type="number" min="0" step="100" value="${p.price}"></label>
    <label>Tag on website<input data-f="tag" value="${esc(p.tag || '')}" maxlength="22"></label>
    <button class="btn ghost sm del" data-delplan="${p.id}">Remove</button>
  </div>`).join('');
}
$('#planEdit').addEventListener('change', e => {
  const row = e.target.closest('.prow'); if (!row) return; const p = db.plans.find(x => x.id === row.dataset.pid); const f = e.target.dataset.f;
  p[f] = ['months', 'price', 'kg'].includes(f) ? Math.max(0, +e.target.value || 0) : e.target.value.trim();
  commit(`Plan ${p.name} updated`); toast('Saved. The website plan cards use this now');
});
$('#addPlan').addEventListener('click', () => { db.plans.push({ id: 'p' + Date.now(), name: 'New plan', months: 2, price: 2800, kg: 10, tag: '' }); commit('New plan added'); });

const TPL_INFO = { fee: ['Fee reminder', 'Goes to members with fees pending'], renew: ['Renewal note', 'For plans ending this week'], welcome: ['Welcome message', 'Send after someone joins'] };
function renderMessages() {
  const sample = db.members.find(m => m.balance > 0) || db.members[0];
  if ($('#msgGrid').dataset.built) { $$('.msg-card').forEach(c => { c.querySelector('.bubble').textContent = fillTemplate(db.templates[c.dataset.t], sample, db); }); return; }
  $('#msgGrid').dataset.built = 1;
  $('#msgGrid').innerHTML = Object.entries(TPL_INFO).map(([k, [t, d]]) => `<article class="panel msg-card" data-t="${k}">
    <div class="ph"><h2>${t}</h2><span class="muted">${d}</span></div>
    <textarea data-tpl="${k}">${esc(db.templates[k])}</textarea>
    <div class="chipset">${['{name}', '{amount}', '{due}', '{plan}', '{upi}'].map(c => `<button data-ins="${c}">${c}</button>`).join('')}</div>
    <p class="muted">Preview for ${esc(sample.name)}</p>
    <div class="bubble">${esc(fillTemplate(db.templates[k], sample, db))}</div>
  </article>`).join('');
}
$('#msgGrid').addEventListener('input', e => { const k = e.target.dataset.tpl; if (!k) return; db.templates[k] = e.target.value; save(); renderMessages(); });
$('#msgGrid').addEventListener('click', e => { const b = e.target.closest('[data-ins]'); if (!b) return; const ta = b.closest('.msg-card').querySelector('textarea'); const s = ta.selectionStart; ta.value = ta.value.slice(0, s) + b.dataset.ins + ta.value.slice(ta.selectionEnd); ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); });

function renderSettings() {
  $('#sUpi').value = db.settings.upi || ''; $('#sPin').value = db.settings.pin || '5555';
  $('#storeLine').textContent = storageWorks() ? 'Saved in this browser only. When the gym goes live this moves to a real online database with daily backup' : 'This browser blocks storage here, so changes reset when you reload. On the live site data is saved online';
}
$('#saveSettings').addEventListener('click', () => { db.settings.upi = $('#sUpi').value.trim(); const pin = $('#sPin').value.replace(/\D/g, ''); if (pin.length === 4) db.settings.pin = pin; commit('Settings saved'); toast('Saved'); });
$('#resetDemo').addEventListener('click', () => ask('Reset all demo members and payments?', 'Reset', () => { db = reset(); renderAll(); toast('Demo data reset'); }));
$('#exportCsv').addEventListener('click', () => {
  const rows = [['Name', 'Phone', 'Plan', 'Start', 'Due', 'Fee', 'Paid', 'Balance', 'Status']].concat(db.members.map(m => [m.name, m.phone, planOf(db, m.planId).name, m.start, m.due, m.fee, m.paid, m.balance, statusOf(m).label]));
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  navigator.clipboard.writeText(csv).then(() => toast('Members copied. Paste into Google Sheets or Excel'), () => toast('Copy was blocked here'));
});

// ---------- drawer / modal ----------
function openDrawer(html) { $('#drawerBody').innerHTML = html; $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false'); $('#scrim').hidden = false; }
function openModal(html) { $('#modalBody').innerHTML = html; $('#modal').classList.add('open'); $('#modal').setAttribute('aria-hidden', 'false'); $('#scrim').hidden = false; }
function closeAll() { $('#drawer').classList.remove('open'); $('#modal').classList.remove('open'); $('#scrim').hidden = true; $('#drawer').setAttribute('aria-hidden', 'true'); $('#modal').setAttribute('aria-hidden', 'true'); }
$('#scrim').addEventListener('click', closeAll);
document.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeAll(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

function memberDrawer(id) {
  const m = db.members.find(x => x.id === id); if (!m) return; const st = statusOf(m), p = planOf(db, m.planId);
  openDrawer(`<div class="dh"><span class="av">${initials(m.name)}</span><div><h2>${esc(m.name)}</h2><span class="pill ${st.key}">${st.label}</span></div></div>
    <div class="kv"><div><span>Phone</span><b>${fmtPhone(m.phone)}</b></div><div><span>Plan</span><b>${p.name}</b></div>
    <div><span>Started</span><b>${fmtDate(m.start)}</b></div><div><span>Due date</span><b>${fmtDate(m.due)}</b></div>
    <div><span>Fee</span><b>${rupee(m.fee)}</b></div><div><span>Balance</span><b style="color:${m.balance > 0 ? 'var(--bad)' : 'var(--ok)'}">${rupee(m.balance)}</b></div>
    <div><span>Goal</span><b>${esc(m.goal)}</b></div><div><span>Training</span><b>${m.trainer === 'Personal' ? 'Personal' : 'Floor'}</b></div></div>
    <div class="row-btns">${remindBtns(m, m.balance > 0 ? 'fee' : 'renew')}<a class="btn ghost sm" href="tel:+91${m.phone}">Call</a><button class="btn sm" data-pay="${m.id}">${m.balance > 0 ? 'Mark paid' : 'Renew'}</button><button class="btn ghost sm" data-edit="${m.id}">Edit</button></div>
    <h3>Payments</h3><ul class="hist">${m.payments.length ? m.payments.slice().reverse().map(x => `<li><span>${fmtDate(x.date)} · ${x.mode}</span><b>${rupee(x.amount)}</b></li>`).join('') : '<li>No payment yet</li>'}</ul>
    ${(m.reminded || []).length ? `<h3>Reminders sent</h3><ul class="hist">${m.reminded.slice(0, 5).map(r => `<li><span>${new Date(r).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span><span>WhatsApp or SMS opened</span></li>`).join('')}</ul>` : ''}
    ${m.notes ? `<h3>Notes</h3><p class="muted">${esc(m.notes)}</p>` : ''}
    <h3>Danger</h3><button class="btn ghost sm danger" data-del="${m.id}">Remove member</button>`);
}

function memberForm(m, prefill = {}) {
  const isNew = !m; m = m || { name: prefill.name || '', phone: prefill.phone || '', planId: db.plans[0].id, start: todayIso(), fee: db.plans[0].price, paid: db.plans[0].price, goal: prefill.goal || 'General fitness', trainer: 'Floor', notes: '' };
  openModal(`<h2>${isNew ? 'Add member' : 'Edit member'}</h2>
  <form class="mform" id="mform" data-id="${m.id || ''}" data-lead="${prefill.leadId || ''}">
    <label>Full name<input name="name" required value="${esc(m.name)}"></label>
    <label>Mobile<input name="phone" required inputmode="numeric" value="${esc(m.phone)}" placeholder="10 digits"></label>
    <div class="two"><label>Plan<select name="planId">${db.plans.map(p => `<option value="${p.id}" ${p.id === m.planId ? 'selected' : ''}>${esc(p.name)} · ${p.months} mo · ${rupee(p.price)}</option>`).join('')}</select></label>
    <label>Start date<input name="start" type="date" value="${m.start}"></label></div>
    <div class="two"><label>Fee (Rs)<input name="fee" type="number" min="0" value="${m.fee}"></label>
    <label>${isNew ? 'Paid now (Rs)' : 'Paid so far (Rs)'}<input name="paid" type="number" min="0" value="${m.paid}"></label></div>
    <div class="two"><label>Goal<select name="goal">${['Fat loss', 'Muscle', 'Strength', 'General fitness'].map(g => `<option ${g === m.goal ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
    <label>Training<select name="trainer"><option ${m.trainer !== 'Personal' ? 'selected' : ''}>Floor</option><option ${m.trainer === 'Personal' ? 'selected' : ''}>Personal</option></select></label></div>
    <label>Notes<textarea name="notes" placeholder="Injury, diet, anything the coach should know">${esc(m.notes)}</textarea></label>
    <p class="muted" id="dueLine"></p>
    <button class="btn" type="submit">${isNew ? 'Add member' : 'Save changes'}</button>
  </form>`);
  const f = $('#mform');
  const upd = () => { const p = planOf(db, f.planId.value); $('#dueLine').textContent = `Plan runs till ${fmtDate(addMonths(f.start.value || todayIso(), p.months))}. Balance ${rupee(Math.max(0, (+f.fee.value || 0) - (+f.paid.value || 0)))}`; };
  f.planId.addEventListener('change', () => { const p = planOf(db, f.planId.value); f.fee.value = p.price; if (isNew) f.paid.value = p.price; upd(); });
  f.addEventListener('input', upd); upd();
  f.addEventListener('submit', e => {
    e.preventDefault();
    const phone = f.phone.value.replace(/\D/g, '').slice(-10);
    if (f.name.value.trim().length < 2) { toast('Add a name'); return; }
    if (phone.length !== 10) { toast('Add a 10 digit number'); return; }
    const p = planOf(db, f.planId.value); const fee = +f.fee.value || 0, paid = Math.min(fee, +f.paid.value || 0);
    const data = { name: f.name.value.trim(), phone, planId: p.id, start: f.start.value || todayIso(), fee, paid, balance: fee - paid, goal: f.goal.value, trainer: f.trainer.value, notes: f.notes.value.trim() };
    data.due = addMonths(data.start, p.months);
    if (isNew) {
      const nm = { id: 'm' + Date.now(), joined: todayIso(), payments: paid ? [{ date: todayIso(), amount: paid, mode: 'Cash' }] : [], ...data };
      db.members.push(nm);
      if (f.dataset.lead) { const l = db.leads.find(x => x.id === f.dataset.lead); if (l) l.status = 'joined'; }
      commit(`${nm.name} joined`); closeAll(); toast(`${nm.name.split(' ')[0]} added`);
      setTimeout(() => openModal(`<h2>Send a welcome?</h2><div class="bubble">${esc(fillTemplate(db.templates.welcome, nm, db))}</div><p class="muted" style="margin:12px 0">Opens WhatsApp with this message ready</p><div class="row-btns"><a class="btn wa" target="_blank" rel="noopener" href="${waLink(nm.phone, fillTemplate(db.templates.welcome, nm, db))}" data-close>Open WhatsApp</a><button class="btn ghost" data-close>Skip</button></div>`), 350);
    } else {
      const mm = db.members.find(x => x.id === f.dataset.id); Object.assign(mm, data); commit(`${mm.name} updated`); closeAll(); toast('Saved');
    }
  });
}

function payModal(id) {
  const m = db.members.find(x => x.id === id); const p = planOf(db, m.planId); const renew = m.balance <= 0;
  openModal(`<h2>${renew ? 'Renew plan' : 'Record payment'}</h2>
  <p class="muted" style="margin-bottom:14px">${esc(m.name)} · ${p.name} · ${renew ? 'plan ' + (daysLeft(m.due) < 0 ? 'ended ' : 'ends ') + fmtDate(m.due) : rupee(m.balance) + ' pending'}</p>
  <form class="mform" id="pform">
    ${renew ? `<label>New plan<select name="planId">${db.plans.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.name)} · ${rupee(x.price)}</option>`).join('')}</select></label>` : ''}
    <div class="two"><label>Amount (Rs)<input name="amount" type="number" min="0" value="${renew ? p.price : m.balance}"></label>
    <label>Paid by<select name="mode"><option>UPI</option><option>Cash</option><option>Card</option></select></label></div>
    <label>Date<input name="date" type="date" value="${todayIso()}"></label>
    <button class="btn" type="submit">${renew ? 'Renew and save' : 'Save payment'}</button>
  </form>`);
  const f = $('#pform');
  if (renew) f.planId.addEventListener('change', () => { f.amount.value = planOf(db, f.planId.value).price; });
  f.addEventListener('submit', e => {
    e.preventDefault(); const amt = Math.max(0, +f.amount.value || 0);
    if (renew) {
      const np = planOf(db, f.planId.value); const from = daysLeft(m.due) >= 0 ? m.due : todayIso();
      m.planId = np.id; m.start = from; m.due = addMonths(from, np.months); m.fee = np.price; m.paid = Math.min(np.price, amt); m.balance = np.price - m.paid;
    } else { m.paid += amt; m.balance = Math.max(0, m.balance - amt); }
    m.payments.push({ date: f.date.value || todayIso(), amount: amt, mode: f.mode.value });
    commit(`${m.name} paid ${rupee(amt)}`); closeAll(); toast(`${rupee(amt)} saved for ${m.name.split(' ')[0]}`);
    celebrate();
  });
}

// remind all: one member at a time, the owner taps each
function runner(list) {
  if (!list.length) { toast('Nobody to remind'); return; }
  let i = 0;
  const step = () => {
    const m = list[i]; const text = fillTemplate(db.templates.fee, m, db);
    openModal(`<h2>Remind all</h2>
      <div class="stepper"><span>${i + 1} of ${list.length}</span><span>${rupee(m.balance)} · due ${fmtDate(m.due)}</span></div>
      <div class="progress"><i style="width:${(i / list.length) * 100}%"></i></div>
      <div class="dh"><span class="av">${initials(m.name)}</span><div><h2>${esc(m.name)}</h2><span class="muted">${fmtPhone(m.phone)}</span></div></div>
      <label class="muted">Message (you can edit it)<textarea id="rText">${esc(text)}</textarea></label>
      <div class="row-btns" style="margin-top:14px"><a class="btn wa" id="rWa" target="_blank" rel="noopener" href="${waLink(m.phone, text)}">Open WhatsApp</a><a class="btn ghost" id="rSms" href="${smsLink(m.phone, text)}">SMS instead</a><button class="btn ghost" id="rNext">${i + 1 < list.length ? 'Next' : 'Done'}</button></div>
      <p class="muted" style="margin-top:12px">Each tap opens WhatsApp with the message filled in. You press send there</p>`);
    const ta = $('#rText');
    ta.addEventListener('input', () => { $('#rWa').href = waLink(m.phone, ta.value); $('#rSms').href = smsLink(m.phone, ta.value); });
    [$('#rWa'), $('#rSms')].forEach(a => a.addEventListener('click', () => { markReminded(m.id); setTimeout(next, 400); }));
    $('#rNext').addEventListener('click', next);
  };
  const next = () => { i++; if (i < list.length) step(); else { closeAll(); toast('All reminders done'); renderAll(); } };
  step();
}
function markReminded(id) { const m = db.members.find(x => x.id === id); if (!m) return; m.reminded = [new Date().toISOString(), ...(m.reminded || [])].slice(0, 10); log(`Reminder opened for ${m.name}`); save(); }
$('#remindAll').addEventListener('click', () => runner(pendingList()));
$('#remindAllDash').addEventListener('click', () => runner(db.members.filter(m => m.balance > 0).sort((a, b) => daysLeft(a.due) - daysLeft(b.due))));
$('#addBtn').addEventListener('click', () => memberForm(null));

// global click routing
document.addEventListener('click', e => {
  const r = e.target.closest('[data-remind]'); if (r) { markReminded(r.dataset.remind); setTimeout(renderAll, 300); e.stopPropagation(); return; }
  const pay = e.target.closest('[data-pay]'); if (pay) { e.stopPropagation(); payModal(pay.dataset.pay); return; }
  const ed = e.target.closest('[data-edit]'); if (ed) { memberForm(db.members.find(x => x.id === ed.dataset.edit)); return; }
  const del = e.target.closest('[data-del]'); if (del) { const m = db.members.find(x => x.id === del.dataset.del); closeAll(); setTimeout(() => ask(`Remove ${m.name}?`, 'Remove', () => { db.members = db.members.filter(x => x !== m); commit(`${m.name} removed`); }), 300); return; }
  const cv = e.target.closest('[data-convert]'); if (cv) { const l = db.leads.find(x => x.id === cv.dataset.convert); memberForm(null, { name: l.name, phone: l.phone, goal: l.goal, leadId: l.id }); return; }
  const called = e.target.closest('[data-called]'); if (called) { const l = db.leads.find(x => x.id === called.dataset.called); if (l && l.status === 'new') { l.status = 'called'; commit(`Called ${l.name}`); } return; }
  const dl = e.target.closest('[data-dellead]'); if (dl) { db.leads = db.leads.filter(x => x.id !== dl.dataset.dellead); commit('Trial request removed'); return; }
  const dp = e.target.closest('[data-delplan]'); if (dp) { if (db.plans.length < 2) { toast('Keep at least one plan'); return; } if (db.members.some(m => m.planId === dp.dataset.delplan)) { toast('Members are on this plan. Move them first'); return; } db.plans = db.plans.filter(p => p.id !== dp.dataset.delplan); commit('Plan removed'); return; }
  const op = e.target.closest('[data-open]'); if (op && !e.target.closest('a,button')) memberDrawer(op.dataset.open);
}, true);

// little burst when money comes in
function celebrate() {
  const n = 18; for (let i = 0; i < n; i++) {
    const d = document.createElement('i'); d.style.cssText = `position:fixed;left:50%;top:50%;width:12px;height:12px;border-radius:50%;z-index:99;pointer-events:none;background:${i % 2 ? '#d4af61' : '#f08a3a'}`;
    document.body.appendChild(d); const a = (i / n) * Math.PI * 2;
    gsap.to(d, { x: Math.cos(a) * (120 + Math.random() * 120), y: Math.sin(a) * (120 + Math.random() * 120) - 60, scale: 0, duration: 1 + Math.random() * 0.5, ease: 'power3.out', onComplete: () => d.remove() });
  }
  plateBump && plateBump();
}

// ---------- 3D fee plate ----------
let plateApi = null, plateBump = null;
async function initPlate() {
  try {
    const THREE = await import('three');
    const { makeRenderer, envFor, fit, visibleLoop, M } = await import('./kit.js?v=20270101j');
    const canvas = $('#plateCanvas'); const renderer = makeRenderer(canvas, { alpha: true });
    const scene = new THREE.Scene(); scene.environment = envFor(renderer); scene.environmentIntensity = 0.55;
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 0, 7.2);
    scene.add(new THREE.HemisphereLight(0x555550, 0x090909, 0.8));
    const k = new THREE.DirectionalLight(0xfff0d8, 2.2); k.position.set(-3, 4, 5); scene.add(k);
    const r2 = new THREE.DirectionalLight(0xcfa85a, 1.6); r2.position.set(4, -2, -4); scene.add(r2);
    const group = new THREE.Group(); scene.add(group);
    const mats = [M.volt(), M.ember()];
    let segs = [];
    function arc(a0, a1, mat, lift) {
      const shape = new THREE.Shape(); const R = 1.75, r = 0.78;
      shape.absarc(0, 0, R, a0, a1, false); shape.absarc(0, 0, r, a1, a0, true);
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.36 + lift, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 64 });
      geo.translate(0, 0, -(0.36 + lift) / 2);
      return new THREE.Mesh(geo, mat);
    }
    const hub = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.09, 16, 64), M.chrome()); group.add(hub);
    plateApi = (c, p) => {
      segs.forEach(s => { group.remove(s); s.geometry.dispose(); }); segs = [];
      const tot = c + p || 1; const fc = c / tot; const gap = 0.04;
      const start = Math.PI / 2;
      if (fc > 0) segs.push(arc(start - fc * Math.PI * 2 + gap / 2, start - gap / 2, mats[0], 0.14));
      if (fc < 1) segs.push(arc(start - Math.PI * 2 + gap / 2, start - fc * Math.PI * 2 - gap / 2, mats[1], 0));
      if (fc >= 1) segs = [arc(0, Math.PI * 2, mats[0], 0.14)];
      segs.forEach(s => group.add(s));
      gsap.fromTo(group.rotation, { y: -Math.PI }, { y: 0, duration: 1.4, ease: 'power3.out' });
      loop.kick();
    };
    plateBump = () => gsap.fromTo(group.scale, { x: 1.15, y: 1.15, z: 1.15 }, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'elastic.out(1,0.4)' });
    let t = 0, mx = 0, tmx = 0;
    const loop = visibleLoop(canvas, dt => { fit(renderer, cam, canvas); t += dt; mx += (tmx - mx) * 0.08; group.rotation.x = -0.45 + Math.sin(t * 0.6) * 0.05; group.rotation.z = -t * 0.12; group.rotation.y = mx * 0.8; renderer.render(scene, cam); });
    updatePlate(stats());
  } catch (e) { console.warn('plate', e); }
}
function updatePlate(s) {
  const d = today(); const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const collected = s.month, pending = s.pendingAmt;
  const pct = Math.round(collected / ((collected + pending) || 1) * 100);
  $('#platePct').textContent = pct + '%'; $('#lgC').textContent = rupee(collected); $('#lgP').textContent = rupee(pending);
  plateApi && plateApi(collected, pending);
}

addEventListener('storage', e => { if (e.key && e.key.startsWith('gsg')) { db = load(); renderAll(); } });
