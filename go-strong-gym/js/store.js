// Shared data for the site and the owner desk. Demo data lives in the browser only.
const KEY = 'gsg-desk-v2';
const DAY = 86400000;

export const GYM = {
  name: 'Go Strong Gym',
  phone: '918750000855',
  phoneLabel: '+91 87500 00855',
  address: 'Plot No. 12 and 13, near Orthoplus Hospital, Block B, Gopal Nagar Extension, Najafgarh, New Delhi 110043',
  maps: 'https://www.google.com/maps/search/?api=1&query=Go%20Strong%20Gym&query_place_id=ChIJ6w5jhMUPDTkRkostzjb2Cns',
  hours: { 0: [8, 20], 1: [5, 22], 2: [5, 22], 3: [5, 22], 4: [5, 22], 5: [5, 22], 6: [5, 22] }
};

export const DEFAULT_PLANS = [
  { id: 'p1', name: 'Monthly', months: 1, price: 1500, kg: 5, tag: 'Try the floor' },
  { id: 'p3', name: 'Quarterly', months: 3, price: 4000, kg: 10, tag: 'Build the habit' },
  { id: 'p6', name: 'Half year', months: 6, price: 6000, kg: 15, tag: 'Most picked' },
  { id: 'p12', name: 'Yearly', months: 12, price: 10000, kg: 20, tag: 'Best value' }
];

export const DEFAULT_TEMPLATES = {
  fee: 'Namaste {name}, Go Strong Gym se. Aapki {plan} fees Rs {amount} {due} ko due thi. Jab time mile, desk pe ya UPI {upi} pe de dena. Milte hain floor pe!',
  renew: 'Hi {name}, aapka {plan} plan {due} ko khatam ho raha hai. Renew karna ho to reply karein, same price pe ho jayega.',
  welcome: 'Welcome to Go Strong Gym, {name}! Timing Mon to Sat 5 AM to 10 PM, Sunday 8 AM to 8 PM. Pehle din coach se form check zaroor karwana.'
};

const firstNames = ['Rohan', 'Aman', 'Vikas', 'Neha', 'Karan', 'Pooja', 'Sahil', 'Ritu', 'Mohit', 'Anjali', 'Deepak', 'Simran', 'Yash', 'Priya', 'Nikhil', 'Kavita', 'Arjun', 'Sneha', 'Tarun', 'Meena', 'Varun', 'Jyoti', 'Harsh', 'Komal'];
const lastNames = ['Demo'];

function iso(d) { return new Date(d).toISOString().slice(0, 10); }
export function today() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
export function addMonths(dateStr, m) { const d = new Date(dateStr + 'T00:00:00'); d.setMonth(d.getMonth() + m); return iso(d); }

function seed() {
  const t = today().getTime();
  const plans = DEFAULT_PLANS.map(p => ({ ...p }));
  const members = firstNames.map((fn, i) => {
    const plan = plans[i % 4];
    // spread due dates: some overdue, some due soon, most paid ahead
    const offsets = [-19, -6, 3, 41, 88, -2, 12, 150, 64, -33, 5, 210, 27, -11, 96, 1, 300, 17, -4, 58, 120, 8, -60, 75];
    const due = iso(t + offsets[i] * DAY);
    const start = addMonths(due, -plan.months);
    const overdue = offsets[i] < 0;
    const paid = overdue ? (i % 3 === 0 ? Math.round(plan.price * 0.4 / 100) * 100 : 0) : plan.price;
    return {
      id: 'm' + (i + 1),
      name: fn + ' ' + lastNames[0],
      phone: '55555' + String(101 + i).padStart(5, '0'),
      planId: plan.id,
      start, due,
      fee: plan.price,
      paid: overdue ? paid : plan.price,
      balance: overdue ? plan.price - paid : 0,
      trainer: i % 5 === 0 ? 'Personal' : 'Floor',
      goal: ['Fat loss', 'Muscle', 'Strength', 'General fitness'][i % 4],
      joined: iso(t - (30 + i * 23) * DAY),
      notes: '',
      payments: overdue ? (paid ? [{ date: iso(t - 20 * DAY), amount: paid, mode: 'UPI' }] : []) : [{ date: (i % 3 === 1 ? iso(t) : start), amount: plan.price, mode: i % 2 ? 'Cash' : 'UPI' }]
    };
  });
  const checkins = {};
  const d0 = iso(t);
  checkins[d0] = members.filter((_, i) => i % 3 === 0).map((m, k) => ({ id: m.id, time: `${String(5 + k).padStart(2, '0')}:${k % 2 ? '40' : '10'}` }));
  const leads = [
    { id: 'l1', name: 'Website visitor (demo)', phone: '5555500901', goal: 'Fat loss', slot: '5 to 9 AM', at: new Date(t + 7 * 3600000).toISOString(), status: 'new', source: 'Website' },
    { id: 'l2', name: 'Walk in (demo)', phone: '5555500902', goal: 'Muscle', slot: '5 to 10 PM', at: new Date(t - 26 * 3600000).toISOString(), status: 'called', source: 'Walk in' }
  ];
  return { v: 1, plans, members, checkins, leads, templates: { ...DEFAULT_TEMPLATES }, settings: { upi: 'gostronggym@upi (demo)', pin: '5555' }, log: [] };
}

let mem = null;
let storageOk = true;
function readRaw() {
  try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { storageOk = false; return null; }
}
export function load() {
  if (mem) return mem;
  mem = readRaw() || seed();
  if (!mem.plans || !mem.plans.length) mem.plans = DEFAULT_PLANS.map(p => ({ ...p }));
  // Jan 2027 price update: move untouched old sample prices to the new ones
  if (!mem.priceV2) { const old = { p6: 7000, p12: 12000 }; mem.plans.forEach(p => { if (old[p.id] === p.price) { const d = DEFAULT_PLANS.find(x => x.id === p.id); p.price = d.price; p.tag = d.tag; } }); mem.priceV2 = 1; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  return mem;
}
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { storageOk = false; }
  try { window.dispatchEvent(new CustomEvent('gsg:data')); } catch (e) {}
}
export function reset() { mem = seed(); save(); return mem; }
export function storageWorks() { load(); try { localStorage.setItem(KEY + ':t', '1'); localStorage.removeItem(KEY + ':t'); } catch (e) { storageOk = false; } return storageOk; }

export function planOf(db, id) { return db.plans.find(p => p.id === id) || db.plans[0]; }
export function daysLeft(due) { return Math.round((new Date(due + 'T00:00:00') - today()) / DAY); }
export function statusOf(m) {
  const dl = daysLeft(m.due);
  if (m.balance > 0 && dl < 0) return { key: 'pending', label: 'Fees pending', dl };
  if (m.balance > 0) return { key: 'pending', label: 'Part paid', dl };
  if (dl < 0) return { key: 'expired', label: 'Plan ended', dl };
  if (dl <= 7) return { key: 'soon', label: dl === 0 ? 'Due today' : `Due in ${dl} d`, dl };
  return { key: 'paid', label: 'Paid', dl };
}
export function fmtDate(s) { const d = new Date(s + 'T00:00:00'); return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); }
export function rupee(n) { return 'Rs ' + Number(n || 0).toLocaleString('en-IN'); }

export function fillTemplate(tpl, m, db) {
  const p = planOf(db, m.planId);
  const owed = m.balance > 0 ? m.balance : p.price;
  return tpl
    .replaceAll('{name}', m.name.split(' ')[0])
    .replaceAll('{amount}', owed.toLocaleString('en-IN'))
    .replaceAll('{due}', fmtDate(m.due))
    .replaceAll('{plan}', p.name)
    .replaceAll('{upi}', db.settings.upi || '')
    .replaceAll('{gym}', GYM.name);
}
export function waLink(phone, text) { return `https://wa.me/91${String(phone).replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(text)}`; }
export function smsLink(phone, text) { return `sms:+91${String(phone).replace(/\D/g, '').slice(-10)}?body=${encodeURIComponent(text)}`; }

export function addLead(lead) {
  const db = load();
  db.leads.unshift({ id: 'l' + Date.now(), status: 'new', source: 'Website', at: new Date().toISOString(), ...lead });
  save();
}

export function openInfo(date = new Date()) {
  // IST based open status
  const utc = date.getTime() + date.getTimezoneOffset() * 60000;
  const ist = new Date(utc + 330 * 60000);
  const day = ist.getDay(); const h = ist.getHours() + ist.getMinutes() / 60;
  const [o, c] = GYM.hours[day];
  const open = h >= o && h < c;
  const fmt = x => { const hh = x % 12 || 12; return `${hh} ${x < 12 || x === 24 ? 'AM' : 'PM'}`; };
  let next;
  if (open) next = `Closes ${fmt(c)}`;
  else if (h < o) next = `Opens ${fmt(o)} today`;
  else { const nd = (day + 1) % 7; next = `Opens ${fmt(GYM.hours[nd][0])} tomorrow`; }
  return { open, next, day, h, o, c, progress: Math.max(0, Math.min(1, (h - o) / (c - o))) };
}
