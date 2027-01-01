import * as THREE from 'three';
import { makeRenderer, surfaceTex, envFor, fit, warm, C, M, IS_PHONE, REDUCED, plateGroup, dumbbell, kettlebell, rackSet, yogaMat, stopwatch, lerp, clamp, visibleLoop } from './kit.js?v=20270101j';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';

function baseScene(canvas, { fov = 32, alpha = true } = {}) {
  const renderer = makeRenderer(canvas, { alpha });
  const scene = new THREE.Scene();
  scene.environment = envFor(renderer); scene.environmentIntensity = 0.85;
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 60);
  scene.add(new THREE.HemisphereLight(0xdfe4ea, 0x0a0a0a, 0.6));
  const key = new THREE.DirectionalLight(0xfff0d8, 2.4); key.position.set(-3, 6, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd79a, 1.8); rim.position.set(4, 2, -5); scene.add(rim);
  return { renderer, scene, camera };
}

// ---------- ZONES: one stage, the object swaps as cards slide ----------
export function initZones(canvas) {
  const { renderer, scene, camera } = baseScene(canvas);
  camera.position.set(0, 0.7, 7.4); camera.lookAt(0, -0.45, 0);
  // pedestal
  const ped = new THREE.Group(); scene.add(ped);
  // a dark brushed steel plinth with a thin polished brass bevel, like a trophy stand
  const bt = surfaceTex('brushed');
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.62, 0.2, 128), new THREE.MeshPhysicalMaterial({ color: 0x24262a, roughness: 0.34, metalness: 0.9, roughnessMap: bt, clearcoat: 0.6, clearcoatRoughness: 0.2 })); disc.position.y = -1.37; ped.add(disc);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.555, 0.035, 24, 160), new THREE.MeshPhysicalMaterial({ color: 0xd9b56a, metalness: 1, roughness: 0.22, clearcoat: 0.8 })); ring.rotation.x = Math.PI / 2; ring.position.y = -1.27; ped.add(ring);
  const sc = document.createElement('canvas'); sc.width = sc.height = 256; const g2 = sc.getContext('2d'); const gr = g2.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 256, 256);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(2.6, 64), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })); glow.rotation.x = -Math.PI / 2; glow.position.y = -1.48; ped.add(glow);
  const makers = { dumbbell, rack: rackSet, kettlebell, mat: yogaMat, stopwatch };
  const objs = {}; Object.entries(makers).forEach(([k, f]) => { const o = new THREE.Group(); const inner = f(); inner.scale.multiplyScalar(1.22); o.add(inner); o.visible = false; scene.add(o); objs[k] = o; });
  let cur = null, mx = 0, tmx = 0, my = 0, tmy = 0, t = 0;
  addEventListener('pointermove', e => { tmx = e.clientX / innerWidth * 2 - 1; tmy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  function show(key) {
    if (cur === key) return; const gs = window.gsap; const prev = cur ? objs[cur] : null; cur = key; const next = objs[key];
    if (prev && gs) gs.to(prev.position, { y: -4, duration: 0.5, ease: 'power3.in', onComplete: () => { prev.visible = false; } });
    else if (prev) prev.visible = false;
    next.visible = true;
    if (gs && !REDUCED) { next.position.y = 4; next.rotation.y = -2.5; gs.to(next.position, { y: 0, duration: 1.1, ease: 'expo.out', delay: prev ? 0.18 : 0 }); gs.to(next.rotation, { y: 0, duration: 1.1, ease: 'power3.out', delay: prev ? 0.18 : 0 }); }
    else { next.position.y = 0; }
    loop.kick();
  }
  const loop = visibleLoop(canvas, (dt) => {
    fit(renderer, camera, canvas); t += dt;
    mx = lerp(mx, tmx, 0.05); my = lerp(my, tmy, 0.05);
    Object.values(objs).forEach(o => { if (o.visible) { o.children[0].rotation.y += dt * 0.45; o.rotation.x = my * 0.12; o.position.x = mx * 0.2; } });
    const sw = objs.stopwatch.children[0]; if (sw.userData.hand) sw.userData.hand.rotation.z = -t * 1.2;
    renderer.render(scene, camera);
  });
  warm(renderer, scene, camera);
  return { show };
}

// ---------- PLANS: 3D membership cards, one per plan, with your name on it ----------
const SNAP = /snap/.test(location.search);
const CARD_W = 3.4, CARD_H = 2.14, CARD_R = 0.16;
const LOOKS = [
  { bg: ['#3a3e44', '#1c1e22'], ink: '#f2efe8', accent: '#cfa85a', metal: 0.5, rough: 0.45, name: 'Graphite' },
  { bg: ['#d9dcdf', '#9ea3a8'], ink: '#111214', accent: '#111214', metal: 0.85, rough: 0.25, name: 'Steel' },
  { bg: ['#efd394', '#b8893a'], ink: '#111214', accent: '#111214', metal: 0.85, rough: 0.25, name: 'Brass' },
  { bg: ['#1b1b1b', '#050505'], ink: '#e2c27e', accent: '#e2c27e', metal: 0.9, rough: 0.18, name: 'Black' }
];
function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function faceGeo(w, h, r) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 8);
  const uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  return g;
}
const rs = n => 'Rs ' + Math.round(n).toLocaleString('en-IN');
function drawMark(g, x, y, r, col) {
  g.strokeStyle = col; g.lineWidth = r * 0.16; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  g.beginPath(); g.arc(x, y, r * 0.42, 0, 7); g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(x, y, r * 0.12, 0, 7); g.fill();
}
function frontCanvas(p, i, name, cheapest) {
  const L = LOOKS[i % LOOKS.length], W = 1024, H = 644, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, L.bg[0]); gr.addColorStop(1, L.bg[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // big faint plate ring in the corner
  g.globalAlpha = 0.1; g.strokeStyle = L.ink; for (let k = 0; k < 4; k++) { g.lineWidth = 26 - k * 5; g.beginPath(); g.arc(W * 0.86, H * 0.2, 250 - k * 58, 0, 7); g.stroke(); } g.globalAlpha = 1;
  // brand
  drawMark(g, 86, 86, 30, L.accent);
  g.fillStyle = L.ink; g.font = '900 52px BSD, Impact, sans-serif'; g.textBaseline = 'middle'; g.fillText('GO STRONG', 132, 90);
  g.textAlign = 'right'; g.font = '800 40px BSD, Impact, sans-serif'; g.fillStyle = L.accent; g.fillText(p.name.toUpperCase(), W - 64, 90); g.textAlign = 'left';
  // chip: tiny bumper plate
  const cx = 110, cy = 250; const cg = g.createRadialGradient(cx - 10, cy - 10, 4, cx, cy, 54); cg.addColorStop(0, '#fff3c4'); cg.addColorStop(1, '#c48a0a');
  g.fillStyle = cg; g.beginPath(); g.arc(cx, cy, 52, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 30, 0, 7); g.stroke();
  g.fillStyle = '#8a6a1a'; g.beginPath(); g.arc(cx, cy, 11, 0, 7); g.fill();
  // price
  g.fillStyle = L.ink; g.font = '900 150px BSD, Impact, sans-serif'; g.textBaseline = 'alphabetic'; g.fillText(rs(p.price), 60, 450);
  g.font = '500 34px DMS, system-ui, sans-serif'; g.globalAlpha = 0.75; g.fillText(`${p.months} ${p.months > 1 ? 'months' : 'month'} · ${rs(p.price / p.months)} a month`, 64, 504); g.globalAlpha = 1;
  // name
  g.font = '700 22px DMS, system-ui, sans-serif'; g.globalAlpha = 0.6; g.fillText('MEMBER', 64, 566); g.globalAlpha = 1;
  g.font = '900 58px BSD, Impact, sans-serif'; g.fillText((name || 'Your name').toUpperCase().slice(0, 18), 62, 618);
  // tag
  if (p.tag) { g.font = '800 28px BSD, Impact, sans-serif'; const t = p.tag.toUpperCase(), tw = g.measureText(t).width + 40; g.fillStyle = L.accent; g.fillRect(W - tw - 60, 560, tw, 52); g.fillStyle = L.accent === L.ink ? L.bg[0] : (i % LOOKS.length === 0 ? '#f4f1e8' : '#0b0b0a'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W - tw / 2 - 60, 587); g.textAlign = 'left'; }
  return c;
}
function backCanvas(p, i, monthly) {
  const L = LOOKS[i % LOOKS.length], W = 1024, H = 644, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(W, 0, 0, H); gr.addColorStop(0, L.bg[0]); gr.addColorStop(1, L.bg[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#0b0b0a'; g.fillRect(0, 60, W, 100);
  g.fillStyle = L.ink; g.textBaseline = 'alphabetic';
  const save = monthly * p.months - p.price;
  g.font = '900 64px BSD, Impact, sans-serif'; g.fillText(save > 0 ? `YOU SAVE ${rs(save)}` : 'START HERE', 60, 250);
  g.font = '500 32px DMS, system-ui, sans-serif';
  ['Full floor: weights, racks, rig, cardio', 'Group classes on the class floor', 'Mon to Sat 5 AM to 10 PM, Sun 8 to 8'].forEach((t, k) => { g.fillStyle = L.accent; g.fillRect(64, 306 + k * 64, 14, 14); g.fillStyle = L.ink; g.fillText(t, 96, 320 + k * 64); });
  g.globalAlpha = 0.6; g.font = '500 24px DMS, system-ui, sans-serif'; g.fillText('Gopal Nagar Extension, Najafgarh · sample website', 64, 590); g.globalAlpha = 1;
  drawMark(g, W - 90, 560, 34, L.accent);
  return c;
}
function shineTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 16; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,248,220,.55)'); gr.addColorStop(0.55, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 16); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.ClampToEdgeWrapping; return t;
}
export function initCards(canvas, { onPick } = {}) {
  const { renderer, scene, camera } = baseScene(canvas, { fov: 30 });
  scene.environmentIntensity = 0.9;
  const warmLight = new THREE.PointLight(0xffb070, 18, 14); warmLight.position.set(2.5, 2, 4); scene.add(warmLight);
  const root = new THREE.Group(); scene.add(root);
  const faceG = faceGeo(CARD_W, CARD_H, CARD_R);
  let cards = [], sel = 0, flipped = false, intro = 0, name = '', plans = [], monthly = 1500;
  let mx = 0, my = 0, tmx = 0, tmy = 0, t = 0;
  const shineTex = shineTexture();
  function texOf(cv) { const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx; }
  function build(list) {
    cards.forEach(c => root.remove(c.g)); cards = [];
    plans = list; monthly = list.length ? list[0].price / list[0].months : 1500;
    list.forEach((p, i) => {
      const L = LOOKS[i % LOOKS.length];
      const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin);
      const edge = new THREE.Mesh(new RoundedBoxGeometry(CARD_W, CARD_H, 0.05, 4, CARD_R), new THREE.MeshStandardMaterial({ color: new THREE.Color(L.bg[1]), metalness: L.metal, roughness: L.rough + 0.1 }));
      spin.add(edge);
      const mk = (cv, cc = 1) => new THREE.MeshPhysicalMaterial({ map: texOf(cv), metalness: L.metal, roughness: L.rough + (cc < 1 ? 0.2 : 0), clearcoat: cc, clearcoatRoughness: cc < 1 ? 0.5 : 0.15 });
      const front = new THREE.Mesh(faceG, mk(frontCanvas(p, i, name))); front.position.z = 0.027; spin.add(front);
      const back = new THREE.Mesh(faceG, mk(backCanvas(p, i, monthly), 0.3)); back.position.z = -0.027; back.rotation.y = Math.PI; spin.add(back);
      const shine = new THREE.Mesh(faceG, new THREE.MeshBasicMaterial({ map: shineTex.clone(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); shine.position.z = 0.03; spin.add(shine);
      shine.material.map.needsUpdate = true; shine.material.map.offset.x = 1;
      g.position.set(0, -6, -4); g.userData = { i }; edge.userData.card = i; front.userData.card = i; back.userData.card = i;
      root.add(g); cards.push({ g, spin, front, shine, p, i, cur: { x: 0, y: -6, z: -4, ry: 0, rz: 0 } });
    });
  }
  function paintName(n) { name = n; cards.forEach(c => { c.front.material.map.dispose(); c.front.material.map = texOf(frontCanvas(c.p, c.i, name)); c.front.material.needsUpdate = true; }); loop.kick(); }
  function sweep(c) { const gs = window.gsap; if (!gs) return; c.shine.material.map.offset.x = 1; gs.to(c.shine.material.map.offset, { x: -1, duration: 1.1, ease: 'power2.inOut' }); }
  function pick(i, fromScene) {
    const changed = i !== sel; sel = i; flipped = false;
    const c = cards[i]; if (!c) return;
    const gs = window.gsap;
    if (gs && changed && !REDUCED) { gs.fromTo(c.spin.rotation, { y: -Math.PI * 2 }, { y: 0, duration: 1.1, ease: 'power3.out', onComplete: () => sweep(c) }); }
    else sweep(c);
    if (fromScene && onPick) onPick(c.p.id);
    loop.kick();
  }
  function flip() { flipped = !flipped; const c = cards[sel]; if (!c) return; const gs = window.gsap; const to = flipped ? Math.PI : 0; if (gs) gs.to(c.spin.rotation, { y: to, duration: 0.9, ease: 'back.out(1.4)' }); else c.spin.rotation.y = to; loop.kick(); }
  // click: front card flips, back cards get picked
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(v2, camera); const hit = ray.intersectObjects(root.children, true).find(h => h.object.userData.card !== undefined);
    if (!hit) return; const i = hit.object.userData.card; if (i === sel) flip(); else pick(i, true);
  });
  addEventListener('pointermove', e => { tmx = e.clientX / innerWidth * 2 - 1; tmy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  function playIntro() { const gs = window.gsap; if (!gs || REDUCED || SNAP) { intro = 1; return; } gs.to({ v: intro }, { v: 1, duration: 1.6, ease: 'power3.out', onUpdate() { intro = this.targets()[0].v; } }); }
  const loop = visibleLoop(canvas, dt => {
    fit(renderer, camera, canvas); t += dt;
    const asp = camera.aspect, narrow = asp < 1.05;
    const small = canvas.clientWidth < 600;
    const dist = narrow ? 8.6 / Math.min(1, asp + 0.2) : small ? 8.7 : 10.2;
    camera.position.set(0, 0.2, dist); camera.lookAt(0, 0, 0);
    mx = lerp(mx, tmx, 0.06); my = lerp(my, tmy, 0.06);
    const n = cards.length, mid = (n - 1) / 2, gap = narrow || small ? 0.55 : 0.7;
    cards.forEach(c => {
      const o = c.i - mid, on = c.i === sel;
      // a hand of cards: the picked one lifts out, faces you and floats
      const tx = on ? 0 : o * gap, ty = on ? 0.55 + Math.sin(t * 1.3) * 0.06 : -0.75 - Math.abs(o) * 0.12;
      const tz = on ? 1.5 : -0.3 - Math.abs(o) * 0.06 + c.i * 0.03;
      const try_ = on ? mx * 0.28 : -o * 0.08, trz = on ? 0 : -o * 0.11;
      const k = clamp(intro * 1.6 - c.i * 0.15);
      const sx = lerp(0, tx, k), sy = lerp(-3.6 - c.i * 0.05, ty, k), sz = lerp(-1 - c.i * 0.05, tz, k);
      const e = SNAP ? 1 : 1 - Math.pow(0.0009, dt);
      c.cur.x = lerp(c.cur.x, sx, e); c.cur.y = lerp(c.cur.y, sy, e); c.cur.z = lerp(c.cur.z, sz, e);
      c.cur.ry = lerp(c.cur.ry, try_, e); c.cur.rz = lerp(c.cur.rz, lerp(0.35, trz, k), e);
      c.g.position.set(c.cur.x, c.cur.y, c.cur.z); c.g.rotation.set(on ? -my * 0.15 - 0.04 : -0.08, c.cur.ry, c.cur.rz);
    });
    warmLight.position.x = 2.5 + mx * 1.5;
    renderer.render(scene, camera);
  });
  return {
    dbg() { return { intro, sel, cards: cards.map(c => [c.cur.x.toFixed(2), c.cur.y.toFixed(2), c.cur.z.toFixed(2)]), cam: camera.position.toArray().map(v => v.toFixed(2)), asp: camera.aspect.toFixed(2) }; },
    setPlans(list, selId) { build(list); const i = Math.max(0, list.findIndex(p => p.id === selId)); sel = i; warm(renderer, scene, camera); loop.kick(); },
    pick(id) { const i = plans.findIndex(p => p.id === id); if (i >= 0) pick(i, false); },
    setName: paintName, flip, playIntro
  };
}
// ---------- FINAL: floating iron ----------
export function initFinal(canvas) {
  const { renderer, scene, camera } = baseScene(canvas, { fov: 40 });
  camera.position.set(0, 0, 14);
  const items = [];
  const N = IS_PHONE ? 9 : 16;
  for (let i = 0; i < N; i++) {
    const kind = i % 3;
    let o;
    if (kind === 0) o = plateGroup({ R: 0.9, T: 0.24, body: i % 2 ? M.volt() : M.rubber(0x1c1c1a), label: '', hubR: 0.22, hole: 0.14 });
    else if (kind === 1) { o = dumbbell(); o.scale.setScalar(0.7); }
    else { o = kettlebell(); o.scale.setScalar(0.62); }
    const a = (i / N) * Math.PI * 2;
    o.position.set(Math.cos(a) * (6 + (i % 4)), Math.sin(a) * 4.2, -2 - (i % 5) * 1.4);
    o.userData.spin = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.8);
    o.userData.base = o.position.clone();
    o.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    scene.add(o); items.push(o);
  }
  let mx = 0, my = 0, tmx = 0, tmy = 0, t = 0;
  addEventListener('pointermove', e => { tmx = e.clientX / innerWidth * 2 - 1; tmy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  visibleLoop(canvas, (dt) => {
    fit(renderer, camera, canvas); t += dt; mx = lerp(mx, tmx, 0.04); my = lerp(my, tmy, 0.04);
    items.forEach((o, i) => {
      o.rotation.x += o.userData.spin.x * dt; o.rotation.y += o.userData.spin.y * dt;
      o.position.y = o.userData.base.y + Math.sin(t * 0.8 + i) * 0.3;
      o.position.x = o.userData.base.x * (camera.aspect < 1 ? 0.55 : 1) + mx * (0.4 + (i % 3) * 0.2);
    });
    camera.position.y = -my * 0.5; camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  });
  fit(renderer, camera, canvas); warm(renderer, scene, camera);
}
