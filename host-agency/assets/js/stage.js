// Mira Host Studio: 3D stage (realistic phone, mic, gifts, coins) in a warm studio.
// mode "pin": scroll driven story in 5 chapters. mode "still": one fixed state for inner pages.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const host = document.querySelector('[data-stage]');
if (host) start(host);

function start(host) {
  const canvas = host.querySelector('canvas');
  const mode = host.dataset.stage;
  const fixed = parseFloat(host.dataset.state || '4');
  const look = host.dataset.look || 'host';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { host.classList.add('no-gl'); copyOnly(host, mode); return; }
  if (!renderer.getContext()) { host.classList.add('no-gl'); copyOnly(host, mode); return; }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.9;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 0.2, 12);

  // warm studio light
  const key = new THREE.SpotLight(0xfff1de, 70, 40, 0.5, 0.7);
  key.position.set(4.5, 7, 7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.radius = 6;
  scene.add(key);
  const rim = new THREE.SpotLight(0xffd9a8, 45, 30, 0.7, 0.8); rim.position.set(-6, 3, -4); scene.add(rim);
  const fill = new THREE.PointLight(0xfff6ea, 8, 20); fill.position.set(2, -2, 6); scene.add(fill);
  scene.add(new THREE.HemisphereLight(0xfffaf2, 0xd8c4a4, 0.5));

  const C = { gold: 0xd4b07a, brass: 0xb48840, ivory: 0xf6efe4, espresso: 0x1a1512, rose: 0xe2b49a, titanium: 0xc8b597, sand: 0xe6d6bc };
  const world = new THREE.Group(); scene.add(world);

  // soft studio floor: shadow catcher + painted contact shadow
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.05 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.3; floor.receiveShadow = true; world.add(floor);
  const blobC = document.createElement('canvas'); blobC.width = blobC.height = 256;
  { const g = blobC.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(60,40,20,.42)'); r.addColorStop(0.5, 'rgba(60,40,20,.14)'); r.addColorStop(1, 'rgba(60,40,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(blobC), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = -2.29; world.add(blob);
  // light ivory or dark espresso theme: deeper shadows and a stronger rim in the dark
  const applyTheme = () => {
    const dk = document.documentElement.dataset.theme === 'dark';
    floor.material.opacity = dk ? 0.22 : 0.05;
    blob.material.color.set(dk ? 0x000000 : 0xffffff); blob.material.opacity = dk ? 0.95 : 1;
    rim.intensity = dk ? 90 : 45; key.intensity = dk ? 85 : 70; fill.intensity = dk ? 12 : 8;
    scene.environmentIntensity = dk ? 1.1 : 0.9;
  };
  applyTheme(); addEventListener('themechange', applyTheme);

  // ---------- realistic phone ----------
  const PW = 1.62, PH = 3.36, PD = 0.17, PR = 0.27;
  const SW = 640, SH = 1360;
  function rrShape(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }
  const titanium = new THREE.MeshPhysicalMaterial({ color: C.titanium, metalness: 1, roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.2 });
  const blackGlass = new THREE.MeshPhysicalMaterial({ color: 0x060505, metalness: 0, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, reflectivity: 0.6 });
  const backGlass = new THREE.MeshPhysicalMaterial({ color: 0xd9c6a6, metalness: 0.1, roughness: 0.45, clearcoat: 0.6 });
  const lensGlass = new THREE.MeshPhysicalMaterial({ color: 0x0a0a10, metalness: 0.2, roughness: 0.05, clearcoat: 1 });
  // a soft light streak that slides over the glass as the phone turns
  const streakC = document.createElement('canvas'); streakC.width = 256; streakC.height = 512;
  { const g = streakC.getContext('2d'), lg = g.createLinearGradient(0, 0, 256, 512); lg.addColorStop(0.0, 'rgba(255,255,255,0)'); lg.addColorStop(0.42, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,.16)'); lg.addColorStop(0.58, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lg; g.fillRect(0, 0, 256, 512); }
  const streakTex = new THREE.CanvasTexture(streakC); streakTex.wrapS = streakTex.wrapT = THREE.RepeatWrapping;

  function makePhone() {
    const g = new THREE.Group();
    const frameGeo = new THREE.ExtrudeGeometry(rrShape(PW, PH, PR), { depth: PD, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 8, curveSegments: 32 });
    frameGeo.translate(0, 0, -PD / 2);
    const frame = new THREE.Mesh(frameGeo, titanium); frame.castShadow = true; g.add(frame);
    const front = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(PW - 0.03, PH - 0.03, PR - 0.015), 32), blackGlass); front.position.z = PD / 2 + 0.027; g.add(front);
    const back = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(PW - 0.03, PH - 0.03, PR - 0.015), 32), backGlass); back.position.z = -PD / 2 - 0.027; back.rotation.y = Math.PI; g.add(back);
    // screen with thin even bezels
    const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(PW - 0.13, PH - 0.13), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
    screen.position.z = PD / 2 + 0.029; g.add(screen);
    const glare = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(PW - 0.05, PH - 0.05, PR - 0.03), 24), new THREE.MeshBasicMaterial({ map: streakTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    glare.position.z = PD / 2 + 0.031; g.add(glare);
    // UV for the glare shape so the streak maps across the whole face
    { const pos = glare.geometry.attributes.position, uv = new Float32Array(pos.count * 2); for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i) / PW + 0.5; uv[i * 2 + 1] = pos.getY(i) / PH + 0.5; } glare.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
    // side buttons
    const btn = (y, h, side) => { const b = new THREE.Mesh(new RoundedBoxGeometry(0.035, h, 0.07, 3, 0.015), titanium); b.position.set(side * (PW / 2 + 0.03), y, 0); g.add(b); };
    btn(0.95, 0.2, -1); btn(0.62, 0.36, -1); btn(0.18, 0.36, -1); btn(0.7, 0.55, 1);
    // camera bump on the back
    const bump = new THREE.Group();
    const plate = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.72, 0.05, 4, 0.14), backGlass); bump.add(plate);
    [[-0.17, 0.17], [-0.17, -0.17], [0.17, 0]].forEach(([x, y]) => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.06, 40), titanium); ring.rotation.x = Math.PI / 2; ring.position.set(x, y, 0.03); bump.add(ring);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.065, 40), lensGlass); lens.rotation.x = Math.PI / 2; lens.position.set(x, y, 0.035); bump.add(lens);
    });
    bump.position.set(-PW / 2 + 0.48, PH / 2 - 0.5, -PD / 2 - 0.05); bump.rotation.y = Math.PI; g.add(bump);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return { g, ctx: cv.getContext('2d'), tex, glare };
  }
  const main = makePhone(); world.add(main.g);
  const team = [];
  if (look === 'agency') for (let i = 0; i < 2; i++) { const p = makePhone(); p.g.scale.setScalar(0.72); world.add(p.g); team.push(p); }

  // ---------- mic ----------
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe8e2da, metalness: 1, roughness: 0.18 });
  const espresso = new THREE.MeshPhysicalMaterial({ color: C.espresso, metalness: 0.4, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.1 });
  const goldM = new THREE.MeshPhysicalMaterial({ color: C.gold, metalness: 1, roughness: 0.22, clearcoat: 0.5 });
  const mic = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 64, 40), new THREE.MeshPhysicalMaterial({ color: 0xd8d0c6, metalness: 1, roughness: 0.5 }));
  head.position.y = 0.95; mic.add(head);
  const grill = new THREE.Mesh(new THREE.SphereGeometry(0.426, 28, 16), new THREE.MeshBasicMaterial({ color: 0x5a4b3e, wireframe: true, transparent: true, opacity: 0.35 }));
  grill.position.y = 0.95; mic.add(grill);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 20, 80), goldM); band.rotation.x = Math.PI / 2; band.position.y = 0.78; mic.add(band);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.13, 1.25, 48), espresso); handle.position.y = 0.12; mic.add(handle);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 12, 48), goldM); ring2.rotation.x = Math.PI / 2; ring2.position.y = 0.72; mic.add(ring2);
  mic.traverse(o => { if (o.isMesh) o.castShadow = true; });
  world.add(mic);

  // ---------- hearts: rose gold and ivory ceramic ----------
  const hs = new THREE.Shape();
  hs.moveTo(0, -0.35); hs.bezierCurveTo(-0.55, 0.05, -0.38, 0.5, 0, 0.25); hs.bezierCurveTo(0.38, 0.5, 0.55, 0.05, 0, -0.35);
  const heartGeo = new THREE.ExtrudeGeometry(hs, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.07, bevelSegments: 10, curveSegments: 32 });
  heartGeo.center();
  const heartMat = new THREE.MeshPhysicalMaterial({ color: C.rose, metalness: 0.85, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
  const heartMat2 = new THREE.MeshPhysicalMaterial({ color: C.ivory, roughness: 0.3, clearcoat: 1, sheen: 0.4 });
  const hearts = [];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(heartGeo, i % 3 === 2 ? heartMat2 : heartMat);
    m.userData = { a: (i / 7) * Math.PI * 2, r: 2 + (i % 3) * 0.35, y: (i % 4) * 0.7 - 1.1, s: 0.5 + (i % 3) * 0.16, sp: 0.22 + (i % 4) * 0.05 };
    world.add(m); hearts.push(m);
  }

  // ---------- gifts ----------
  function gift(col) {
    const g = new THREE.Group();
    const body = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.9, clearcoatRoughness: 0.15 });
    const box = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.62, 0.7, 4, 0.05), body);
    const lid = new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.18, 0.78, 4, 0.04), body); lid.position.y = 0.38;
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.82, 0.72), goldM); r1.position.y = 0.06;
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.82, 0.12), goldM); r2.position.y = 0.06;
    const bow1 = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 14, 36), goldM); bow1.position.set(-0.11, 0.55, 0); bow1.rotation.y = 0.4;
    const bow2 = bow1.clone(); bow2.position.x = 0.11; bow2.rotation.y = -0.4;
    g.add(box, lid, r1, r2, bow1, bow2); g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  const gifts = [gift(C.ivory), gift(C.espresso), gift(C.sand)];
  gifts.forEach(g => world.add(g));

  // ---------- coins ----------
  const coinGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.09, 64);
  const coinMat = new THREE.MeshPhysicalMaterial({ color: C.gold, metalness: 1, roughness: 0.2, clearcoat: 0.6 });
  const rimGeo = new THREE.TorusGeometry(0.3, 0.022, 10, 64);
  const coins = [];
  for (let i = 0; i < 12; i++) {
    const g = new THREE.Group();
    const c = new THREE.Mesh(coinGeo, coinMat); c.castShadow = true; g.add(c);
    const r = new THREE.Mesh(rimGeo, coinMat); r.rotation.x = Math.PI / 2; r.position.y = 0.048; g.add(r);
    g.userData = { i, a: (i * 2.399) % 6.28, sp: 0.6 + (i % 5) * 0.2 };
    world.add(g); coins.push(g);
  }

  // ---------- sound rings ----------
  const rings = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 160), new THREE.MeshBasicMaterial({ color: C.brass, transparent: true, opacity: 0 }));
    world.add(m); rings.push(m);
  }

  // ---------- chat bubbles (chapter 2) ----------
  const bubbles = [];
  const bubMatA = new THREE.MeshPhysicalMaterial({ color: C.ivory, roughness: 0.35, clearcoat: 1 });
  const bubMatB = new THREE.MeshPhysicalMaterial({ color: C.espresso, roughness: 0.3, clearcoat: 1 });
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group(), w = [1.25, 1.0, 1.4][i];
    const b = new THREE.Mesh(new RoundedBoxGeometry(w, 0.42, 0.14, 4, 0.18), i % 2 ? bubMatB : bubMatA); b.castShadow = true; g.add(b);
    for (let d = 0; d < 3; d++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: i % 2 ? C.gold : C.espresso }));
      dot.position.set((d - 1) * 0.16, 0, 0.08); g.add(dot);
    }
    world.add(g); bubbles.push(g);
  }

  // ---------- tick card (chapter 1) and play tile (chapter 3) ----------
  const tick = new THREE.Group();
  const card = new THREE.Mesh(new RoundedBoxGeometry(1.1, 1.1, 0.16, 4, 0.22), new THREE.MeshPhysicalMaterial({ color: C.ivory, roughness: 0.35, clearcoat: 1 }));
  card.castShadow = true; tick.add(card);
  const tickPath = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.26, 0, 0.1), new THREE.Vector3(-0.07, -0.2, 0.1), new THREE.Vector3(0.3, 0.24, 0.1)], false, 'catmullrom', 0.05);
  tick.add(new THREE.Mesh(new THREE.TubeGeometry(tickPath, 40, 0.06, 12), goldM)); world.add(tick);

  const play = new THREE.Group();
  const tile = new THREE.Mesh(new RoundedBoxGeometry(1.15, 1.15, 0.2, 4, 0.26), espresso); tile.castShadow = true; play.add(tile);
  const tri = new THREE.Shape(); tri.moveTo(-0.16, -0.22); tri.lineTo(0.26, 0); tri.lineTo(-0.16, 0.22); tri.closePath();
  const triM = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 }), goldM); triM.position.z = 0.1; play.add(triM);
  world.add(play);

  // ---------- screen UI ----------
  const FONT = 'Figtree, system-ui, sans-serif', SERIF = 'Fraunces, Georgia, serif';
  let GOLD = '#d9b77c', IVORY = '#f6efe4';
  const MUTE = 'rgba(246,239,228,.55)', DIM = 'rgba(246,239,228,.12)';
  // colours follow the palette chosen on the page (CSS custom properties)
  const SC = {};
  const dotMats = bubbles.flatMap(g => g.children.filter(c => c.material && c.material.isMeshBasicMaterial).map(c => c.material));
  const applyPal = () => {
    const cs = getComputedStyle(document.documentElement), v = (n, d) => (cs.getPropertyValue(n).trim() || d);
    ['g0', 'g1', 'g', 'g2', 'g3', 'bg1', 'bg2', 'bg3', 'c1', 'c2', 'rose'].forEach(x => SC[x] = v('--s-' + x, '#d9b77c'));
    SC.ink = v('--m-dark', '#1a1512'); GOLD = SC.g; IVORY = v('--m-ivory', '#f6efe4');
    const col = n => new THREE.Color(v(n, '#888888'));
    titanium.color.copy(col('--m-metal')); backGlass.color.copy(col('--m-back'));
    goldM.color.copy(col('--m-gold')); coinMat.color.copy(col('--m-gold'));
    heartMat.color.copy(col('--m-heart')); heartMat2.color.copy(col('--m-ivory'));
    espresso.color.copy(col('--m-dark')); bubMatA.color.copy(col('--m-ivory')); bubMatB.color.copy(col('--m-dark'));
    card.material.color.copy(col('--m-ivory'));
    rings.forEach(r => r.material.color.copy(col('--m-ring')));
    dotMats.forEach((d, i) => d.color.copy(col(d.userData.role === 'gold' ? '--m-gold' : '--m-dark')));
    const gc = ['--m-ivory', '--m-dark', '--m-soft'];
    gifts.forEach((g, i) => g.children[0].material.color.copy(col(gc[i])));
  };
  dotMats.forEach((d, i) => { d.userData.role = d.color.getHex() === C.gold ? 'gold' : 'dark'; });
  applyPal(); addEventListener('palchange', applyPal);
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function drawScreen(P, chap, t, k, opts = {}) {
    const ctx = P.ctx; ctx.clearRect(0, 0, SW, SH);
    ctx.save(); rr(ctx, 0, 0, SW, SH, 74); ctx.clip();
    // warm cinematic backdrop with soft bokeh
    const bg = ctx.createLinearGradient(0, 0, SW, SH); bg.addColorStop(0, SC.bg1); bg.addColorStop(0.55, SC.bg2); bg.addColorStop(1, SC.bg3); ctx.fillStyle = bg; ctx.fillRect(0, 0, SW, SH);
    [[120, 260, 180, 'rgba(217,183,124,.18)'], [520, 520, 220, 'rgba(226,180,154,.12)'], [200, 980, 240, 'rgba(217,183,124,.08)']].forEach(([x, y, r, c], i) => {
      const g = ctx.createRadialGradient(x + Math.sin(t * 0.4 + i) * 20, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, SW, SH);
    });
    // status bar + dynamic island
    ctx.fillStyle = '#000'; rr(ctx, SW / 2 - 88, 26, 176, 50, 25); ctx.fill();
    ctx.fillStyle = IVORY; ctx.font = `600 28px ${FONT}`; ctx.textBaseline = 'middle'; ctx.fillText('9:41', 56, 52);
    ctx.fillStyle = IVORY; rr(ctx, SW - 104, 42, 44, 20, 6); ctx.fill(); ctx.fillStyle = SC.bg2; rr(ctx, SW - 101, 45, 30, 14, 3); ctx.fill();
    const c = Math.round(chap);
    if (opts.mini || c <= 0 || c === 4) live(ctx, t, opts.idx || 0);
    else if (c === 1) form(ctx, t, k);
    else if (c === 2) chat(ctx, t, k);
    else if (c === 3) learn(ctx, t, k);
    else wallet(ctx, t, k);
    ctx.fillStyle = IVORY; rr(ctx, SW / 2 - 70, SH - 26, 140, 8, 4); ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(246,239,228,.3)'; ctx.font = `500 18px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('Demo screen', SW / 2, SH - 52); ctx.textAlign = 'left';
    ctx.restore(); P.tex.needsUpdate = true;
  }
  function heart2d(ctx, x, y, s, col) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.8, y - s * 1.3, x, y - s * 0.45);
    ctx.bezierCurveTo(x + s * 0.8, y - s * 1.3, x + s * 1.6, y - s * 0.1, x, y + s * 0.9); ctx.fill();
  }
  function live(ctx, t, idx) {
    // top row: host chip, live pill, viewers
    ctx.fillStyle = 'rgba(0,0,0,.35)'; rr(ctx, 36, 104, 300, 76, 38); ctx.fill();
    const av = ctx.createLinearGradient(44, 112, 104, 172); av.addColorStop(0, SC.g1); av.addColorStop(1, SC.g2); ctx.fillStyle = av; ctx.beginPath(); ctx.arc(74, 142, 30, 0, 7); ctx.fill();
    ctx.fillStyle = IVORY; ctx.font = `600 26px ${FONT}`; ctx.fillText(idx ? 'Host ' + (idx + 1) : 'You, live', 116, 130);
    ctx.fillStyle = MUTE; ctx.font = `500 20px ${FONT}`; ctx.fillText('Voice room', 116, 160);
    ctx.fillStyle = '#c9503e'; rr(ctx, SW - 196, 116, 96, 48, 24); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `700 22px ${FONT}`; ctx.fillText('LIVE', SW - 172, 141);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; rr(ctx, SW - 92, 116, 60, 48, 24); ctx.fill();
    ctx.strokeStyle = IVORY; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(SW - 62, 140, 13, 8, 0, 0, 7); ctx.stroke();
    // centre: glowing voice ring
    const cx = SW / 2, cy = 470;
    for (let i = 4; i > 0; i--) { ctx.strokeStyle = `rgba(217,183,124,${0.09 * i})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 132 + i * 30 + Math.sin(t * 2.4 + i) * 9, 0, 7); ctx.stroke(); }
    const ag = ctx.createRadialGradient(cx - 40, cy - 50, 10, cx, cy, 130); ag.addColorStop(0, SC.g0); ag.addColorStop(0.6, SC.g); ag.addColorStop(1, SC.g3);
    ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(cx, cy, 128, 0, 7); ctx.fill();
    ctx.fillStyle = SC.ink; rr(ctx, cx - 26, cy - 64, 52, 90, 26); ctx.fill();
    ctx.strokeStyle = SC.ink; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy - 8, 46, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy + 38); ctx.lineTo(cx, cy + 64); ctx.stroke(); ctx.lineCap = 'butt';
    // waveform
    for (let i = 0; i < 26; i++) {
      const h = 10 + Math.abs(Math.sin(t * 5 + i * 0.7 + idx)) * 58 * (0.55 + 0.45 * Math.sin(i * 0.37));
      ctx.fillStyle = i % 6 === 0 ? IVORY : GOLD; rr(ctx, 70 + i * 19.5, 710 - h / 2, 9, h, 4.5); ctx.fill();
    }
    // chat feed
    const msgs = [['Aman', 'Your voice is so calm'], ['Neha', 'sent a Rose'], ['Ravi', 'Good evening from Pune'], ['Simran', 'Joined the room']];
    msgs.forEach(([n, m], i) => {
      const y = 800 + i * 86, a = 1 - i * 0.18;
      ctx.globalAlpha = a; ctx.font = `500 24px ${FONT}`;
      const w = Math.min(ctx.measureText(n + '  ' + m).width + 96, SW - 140);
      ctx.fillStyle = 'rgba(0,0,0,.32)'; rr(ctx, 36, y, w, 64, 32); ctx.fill();
      ctx.fillStyle = i === 1 ? GOLD : SC.rose; ctx.beginPath(); ctx.arc(68, y + 32, 16, 0, 7); ctx.fill();
      ctx.fillStyle = GOLD; ctx.font = `600 24px ${FONT}`; ctx.fillText(n, 96, y + 33);
      const nw = ctx.measureText(n).width; ctx.fillStyle = IVORY; ctx.font = `500 24px ${FONT}`; ctx.fillText(m, 108 + nw, y + 33);
      ctx.globalAlpha = 1;
    });
    // hearts drifting up on the right
    for (let i = 0; i < 5; i++) { const ph = (t * 0.35 + i / 5) % 1; ctx.globalAlpha = 1 - ph; heart2d(ctx, SW - 84 + Math.sin(ph * 6 + i) * 18, SH - 230 - ph * 520, 14 + (i % 2) * 6, i % 2 ? GOLD : SC.rose); }
    ctx.globalAlpha = 1;
    // bottom bar
    ctx.fillStyle = 'rgba(246,239,228,.1)'; rr(ctx, 36, SH - 176, 390, 76, 38); ctx.fill();
    ctx.fillStyle = MUTE; ctx.font = `500 24px ${FONT}`; ctx.fillText('Say something...', 72, SH - 137);
    const gb = ctx.createLinearGradient(SW - 150, SH - 190, SW - 40, SH - 90); gb.addColorStop(0, SC.g1); gb.addColorStop(1, SC.g2);
    ctx.fillStyle = gb; ctx.beginPath(); ctx.arc(SW - 96, SH - 138, 46, 0, 7); ctx.fill();
    ctx.fillStyle = SC.ink; rr(ctx, SW - 118, SH - 140, 44, 30, 4); ctx.fill(); ctx.fillRect(SW - 122, SH - 154, 52, 12); ctx.fillStyle = GOLD; ctx.fillRect(SW - 99, SH - 154, 6, 44);
  }
  function title(ctx, s, sub) { ctx.fillStyle = IVORY; ctx.font = `400 58px ${SERIF}`; ctx.fillText(s, 52, 160); if (sub) { ctx.fillStyle = MUTE; ctx.font = `500 24px ${FONT}`; ctx.fillText(sub, 54, 214); } }
  function form(ctx, t, k) {
    title(ctx, 'Apply now', 'Takes less than a minute');
    ['Name', 'WhatsApp number', 'City', 'Experience'].forEach((l, i) => {
      const y = 290 + i * 168, f = clamp(k * 5 - i, 0, 1);
      ctx.fillStyle = MUTE; ctx.font = `500 24px ${FONT}`; ctx.fillText(l, 54, y);
      ctx.fillStyle = DIM; rr(ctx, 52, y + 24, SW - 104, 86, 22); ctx.fill();
      ctx.strokeStyle = f > 0 && f < 1 ? GOLD : 'rgba(246,239,228,.08)'; ctx.lineWidth = 2; rr(ctx, 52, y + 24, SW - 104, 86, 22); ctx.stroke();
      ctx.fillStyle = 'rgba(246,239,228,.85)'; ctx.font = `500 28px ${FONT}`;
      const v = ['Priya Sharma', '98765 43210', 'Patna, Bihar', 'Completely new'][i]; ctx.fillText(v.slice(0, Math.round(v.length * f)), 80, y + 68);
    });
    const done = k > 0.85;
    const gb = ctx.createLinearGradient(52, 990, SW - 52, 1090); gb.addColorStop(0, done ? SC.g1 : SC.g1); gb.addColorStop(1, SC.g2);
    ctx.fillStyle = gb; rr(ctx, 52, 990, SW - 104, 104, 52); ctx.fill();
    ctx.fillStyle = SC.ink; ctx.font = `700 32px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(done ? 'Sent, opening WhatsApp' : 'Submit', SW / 2, 1043); ctx.textAlign = 'left';
  }
  function chat(ctx, t, k) {
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(0, 90, SW, 130);
    const av = ctx.createLinearGradient(52, 120, 112, 180); av.addColorStop(0, SC.g1); av.addColorStop(1, SC.g2); ctx.fillStyle = av; ctx.beginPath(); ctx.arc(86, 155, 32, 0, 7); ctx.fill();
    ctx.fillStyle = IVORY; ctx.font = `600 30px ${FONT}`; ctx.fillText('Mira Host Studio', 136, 142);
    ctx.fillStyle = GOLD; ctx.font = `500 22px ${FONT}`; ctx.fillText('online', 136, 176);
    const M = [['Hi, I want to become a host', 1], ['Welcome! Let us get you started', 0], ['When does training start?', 1], ['Today, and it is free', 0]];
    M.forEach(([s, me], i) => {
      const a = clamp(k * 5 - i * 0.9, 0, 1); if (a <= 0) return;
      ctx.globalAlpha = a; ctx.font = `500 28px ${FONT}`; const w = Math.min(ctx.measureText(s).width + 60, SW - 120);
      const x = me ? SW - 44 - w : 44, y = 280 + i * 150 + (1 - a) * 30;
      ctx.fillStyle = me ? GOLD : 'rgba(246,239,228,.12)'; rr(ctx, x, y, w, 96, 30); ctx.fill();
      ctx.fillStyle = me ? SC.ink : IVORY; ctx.fillText(s, x + 30, y + 50); ctx.globalAlpha = 1;
    });
  }
  function learn(ctx, t, k) {
    title(ctx, 'Free training', '3 short lessons');
    ['How to go live', 'How to keep a chat going', 'How to earn more gifts'].forEach((l, i) => {
      const y = 280 + i * 220, d = k * 4 > i + 0.6;
      ctx.fillStyle = DIM; rr(ctx, 44, y, SW - 88, 184, 34); ctx.fill();
      ctx.fillStyle = d ? GOLD : 'rgba(246,239,228,.16)'; ctx.beginPath(); ctx.arc(116, y + 92, 40, 0, 7); ctx.fill();
      if (d) { ctx.strokeStyle = SC.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(98, y + 92); ctx.lineTo(111, y + 106); ctx.lineTo(134, y + 78); ctx.stroke(); }
      ctx.fillStyle = IVORY; ctx.font = `600 31px ${FONT}`; ctx.fillText(l, 180, y + 80);
      ctx.fillStyle = MUTE; ctx.font = `500 22px ${FONT}`; ctx.fillText('Lesson ' + (i + 1) + (d ? ', done' : ''), 180, y + 122);
    });
  }
  function wallet(ctx, t, k) {
    title(ctx, 'Your wallet', 'Coins from gifts');
    const cg = ctx.createLinearGradient(44, 250, SW - 44, 600); cg.addColorStop(0, SC.c1); cg.addColorStop(1, SC.c2);
    ctx.fillStyle = cg; rr(ctx, 44, 250, SW - 88, 330, 40); ctx.fill();
    ctx.strokeStyle = 'rgba(217,183,124,.35)'; ctx.lineWidth = 2; rr(ctx, 44, 250, SW - 88, 330, 40); ctx.stroke();
    ctx.fillStyle = MUTE; ctx.font = `500 24px ${FONT}`; ctx.fillText('Balance', 88, 316);
    ctx.fillStyle = GOLD; ctx.font = `400 104px ${SERIF}`; ctx.fillText(Math.round(k * 12450).toLocaleString('en-IN'), 84, 430);
    ctx.fillStyle = MUTE; ctx.font = `500 22px ${FONT}`; ctx.fillText('Paid out as per app rules', 88, 520);
    ['Pay out to bank', 'Pay out to wallet'].forEach((s, i) => {
      const y = 650 + i * 150;
      if (i) { ctx.fillStyle = DIM; } else { const gb = ctx.createLinearGradient(44, y, SW - 44, y + 110); gb.addColorStop(0, SC.g1); gb.addColorStop(1, SC.g2); ctx.fillStyle = gb; }
      rr(ctx, 44, y, SW - 88, 110, 55); ctx.fill();
      ctx.fillStyle = i ? IVORY : SC.ink; ctx.font = `700 31px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(s, SW / 2, y + 57); ctx.textAlign = 'left';
    });
  }

  // ---------- math ----------
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function sm(a, b, x) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function win(p, c, w = 0.5) { return sm(c - w, c - w * 0.3, p) * (1 - sm(c + w * 0.3, c + w, p)); } // bump around chapter c

  // ---------- layout ----------
  let W = 1, H = 1, desk = true;
  function size() {
    const r = host.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    desk = W >= 900;
    renderer.setPixelRatio(Math.min(devicePixelRatio, desk ? 2 : 1.6));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // move the model away from the copy
    if (mode === 'pin') {
      if (desk) camera.setViewOffset(W, H, -W * 0.2, 0, W, H);
      else camera.setViewOffset(W, H, 0, -H * 0.22, W, H);
    } else camera.clearViewOffset();
    const fitH = mode === 'pin' ? (desk ? 6.7 : 9.0) : 6.9;
    const dist = (fitH / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect * (desk ? 1.1 : 1.9));
    camera.position.z = Math.min(dist, 26);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(host); size();

  // pointer parallax
  let px = 0, py = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - 0.5); ty = (e.clientY / innerHeight - 0.5); }, { passive: true });

  // progress
  const steps = document.querySelectorAll('[data-chap]');
  const pills = document.querySelectorAll('[data-pill]');
  let prog = mode === 'pin' ? 0 : fixed, target = prog;
  function readScroll() {
    if (mode !== 'pin') return;
    const r = host.closest('.stage').getBoundingClientRect();
    const span = r.height - innerHeight;
    target = reduce ? 4 : clamp(-r.top / Math.max(1, span), 0, 1) * 5.2;
  }
  addEventListener('scroll', readScroll, { passive: true }); readScroll();

  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(host);

  const clock = new THREE.Clock();
  let lastDraw = -1, lastChap = -1;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(0.25, t - (frame.lt || t)); frame.lt = t;
    prog += (target - prog) * (1 - Math.exp(-dt * 7));
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    const p = prog;

    // copy panels
    if (mode === 'pin') {
      const cur = Math.min(5, Math.round(p));
      steps.forEach(s => { const c = +s.dataset.chap; const a = c === 0 ? 1 - sm(0.2, 0.5, p) : win(p, c, 0.62); s.style.opacity = a.toFixed(3); s.style.transform = `translateY(${((1 - a) * 24).toFixed(1)}px)`; s.style.visibility = a < 0.02 ? 'hidden' : 'visible'; s.classList.toggle('on', a > 0.35); });
      pills.forEach(pl => pl.classList.toggle('on', +pl.dataset.pill === cur));
    }

    // phone motion
    const lf = Math.sin(t * 0.9) * 0.08;
    const spin = mode === 'pin' ? -0.42 + sm(0, 1, p) * 0.3 + Math.sin(p * 1.3) * 0.12 : -0.35;
    main.g.rotation.set(-0.06 + py * 0.15, spin + px * 0.35, 0.04 * Math.sin(t * 0.6));
    main.g.position.set(0, lf + (look === 'agency' ? 0.25 : 0), 0);

    team.forEach((T, i) => {
      const s = i ? 1 : -1;
      T.g.position.set(s * 2.05, -0.55 + Math.sin(t * 0.8 + i) * 0.07, -1.1);
      T.g.rotation.set(-0.05, -s * 0.5 + px * 0.3, 0);
    });

    // screen chapter + local progress
    const chap = mode === 'pin' ? clamp(Math.round(p), 0, 5) : fixed;
    const k = mode === 'pin' ? clamp(p - (chap - 0.5), 0, 1) : (look === 'kamai' ? 0.5 + 0.5 * sm(0, 3, t) : 1);
    if (t - lastDraw > 1 / 30 || chap !== lastChap) {
      drawScreen(main, chap === 5 ? 5 : chap, t, k);
      team.forEach((T, i) => drawScreen(T, 4, t, 1, { mini: true, idx: i + 1 }));
      lastDraw = t; lastChap = chap;
    }

    // mic: behind left in hero and live, steps forward in chapter 4
    const micOn = mode === 'pin' ? Math.max(1 - sm(0.3, 0.8, p), win(p, 4, 0.7)) : (look === 'host' ? 1 : 0);
    mic.visible = micOn > 0.01;
    mic.scale.setScalar(0.001 + micOn * 1.0);
    mic.position.set(-1.75 - (1 - micOn) * 0.6, -1.05 + Math.sin(t * 1.1) * 0.06, 0.6);
    mic.rotation.set(0.1, t * 0.3, 0.28);

    // hearts: idle orbit in hero, burst in chapter 4 and 5
    const hAmt = mode === 'pin' ? Math.max(1 - sm(0.3, 0.8, p), win(p, 4, 0.7), win(p, 5, 0.9) * 0.6) : (look === 'kamai' ? 0.5 : 1);
    hearts.forEach((m, i) => {
      const u = m.userData; const a = u.a + t * u.sp;
      const rad = u.r * (0.85 + 0.25 * hAmt);
      let hx = Math.cos(a) * rad; const front = Math.max(0, Math.sin(a)); hx += (hx < 0 ? -0.7 : 1.25) * front; hx = Math.max(hx, -1.95);
      m.position.set(hx, u.y + Math.sin(t * 1.3 + i) * 0.18 + 0.2, Math.sin(a) * rad * 0.45 - 0.25);
      m.rotation.set(Math.sin(t + i) * 0.3, a + Math.PI / 2, Math.sin(t * 0.7 + i) * 0.2);
      m.scale.setScalar(0.001 + u.s * hAmt);
      m.visible = hAmt > 0.01;
    });

    // gifts: fly into the phone in chapter 5
    const gA = mode === 'pin' ? win(p, 5, 0.9) : (look === 'kamai' ? 1 : 0);
    gifts.forEach((g, i) => {
      const ph = (t * 0.35 + i / 3) % 1;
      const from = new THREE.Vector3([2.6, -2.4, 2.2][i], [1.6, 0.9, -1.2][i], 0.8);
      const fly = mode === 'pin' ? ph : 0.15 + 0.1 * Math.sin(t + i);
      g.position.lerpVectors(from, new THREE.Vector3(0.15, 0.3, 0.3), sm(0, 1, fly) * 0.8);
      g.rotation.set(t * 0.6 + i, t * 0.8 + i * 2, 0.2);
      g.scale.setScalar(0.001 + gA * (0.72 - sm(0.6, 1, fly) * 0.4 * (mode === 'pin' ? 1 : 0)));
      g.visible = gA > 0.01;
    });

    // coins: rain then stack (chapter 5 / kamai)
    const cA = mode === 'pin' ? sm(4.3, 4.7, p) : (look === 'kamai' ? 1 : look === 'host' ? 0 : 0.0);
    coins.forEach((g, i) => {
      const u = g.userData;
      const stack = new THREE.Vector3(1.75, -2.25 + 0.1 * (i % 6) + 0.05, 0.6 + (i < 6 ? 0 : -0.8));
      if (i >= 6) stack.x = 2.55;
      const fall = new THREE.Vector3(stack.x + Math.sin(u.a) * 0.6, stack.y + 3.6 + (i % 6) * 0.25, stack.z);
      const s = mode === 'pin' ? sm(4.35 + (i % 6) * 0.05, 4.8 + (i % 6) * 0.05, p) : sm(0.3 + i * 0.08, 1.2 + i * 0.08, t);
      g.position.lerpVectors(fall, stack, s);
      g.rotation.set((1 - s) * (t * u.sp * 3), (1 - s) * t + i, (1 - s) * 0.6);
      g.scale.setScalar(0.001 + cA);
      g.visible = cA > 0.01;
    });

    // sound rings in live chapter
    const rA = mode === 'pin' ? win(p, 4, 0.7) + (1 - sm(0.2, 0.6, p)) * 0.5 : (look === 'host' ? 0.7 : look === 'agency' ? 0.5 : 0);
    rings.forEach((m, i) => {
      const ph = (t * 0.45 + i / 4) % 1;
      m.position.set(0, 0, -0.3); m.scale.setScalar(1.5 + ph * 1.9);
      m.material.opacity = rA * (1 - ph) * 0.45;
      m.visible = rA > 0.01;
    });

    // chapter 1 tick card, chapter 2 bubbles, chapter 3 play tile
    const t1 = mode === 'pin' ? win(p, 1, 0.62) : 0;
    tick.visible = t1 > 0.01; tick.scale.setScalar(0.001 + t1 * 1.1);
    tick.position.set(1.45, 1.05 + Math.sin(t) * 0.08, 0.7); tick.rotation.set(0.1, -0.45 + Math.sin(t * 0.7) * 0.15, 0.08);

    const t2 = mode === 'pin' ? win(p, 2, 0.62) : 0;
    bubbles.forEach((b, i) => {
      const a = clamp(t2 * 1.6 - i * 0.25, 0, 1);
      b.visible = a > 0.01; b.scale.setScalar(0.001 + a);
      b.position.set([1.45, -1.55, 1.6][i], [1.2, 0.35, -0.55][i] + Math.sin(t * 1.2 + i) * 0.07, 0.8);
      b.rotation.set(0, [-0.4, 0.45, -0.3][i], 0);
    });

    const t3 = mode === 'pin' ? win(p, 3, 0.62) : 0;
    play.visible = t3 > 0.01; play.scale.setScalar(0.001 + t3 * 1.05);
    play.position.set(1.5, 0.9 + Math.sin(t * 0.9) * 0.08, 0.8); play.rotation.set(0.12, -0.5 + Math.sin(t * 0.6) * 0.2, -0.06);

    world.rotation.y = px * 0.06;
    [main, ...team].forEach(P => { P.glare.material.map.offset.set(-P.g.rotation.y * 0.9 - px * 0.3, P.g.rotation.x * 0.5); });
    blob.position.x = main.g.position.x; blob.scale.x = 1 + Math.sin(t * 0.9) * 0.03;
    renderer.render(scene, camera);
  }
  const go = () => { host.classList.add('ready'); frame(); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
}

function copyOnly(host, mode) {
  if (mode !== 'pin') return;
  const steps = document.querySelectorAll('[data-chap]'), pills = document.querySelectorAll('[data-pill]');
  const cl = (v, a, b) => Math.min(b, Math.max(a, v));
  const sm2 = (a, b, x) => { const k = cl((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const wn = (p, c, w) => sm2(c - w, c - w * 0.3, p) * (1 - sm2(c + w * 0.3, c + w, p));
  let p = 0, tg = 0;
  const read = () => { const r = host.closest('.stage').getBoundingClientRect(); tg = cl(-r.top / Math.max(1, r.height - innerHeight), 0, 1) * 5.2; };
  addEventListener('scroll', read, { passive: true }); read();
  (function f() { requestAnimationFrame(f); if (Math.abs(tg - p) < 0.001 && f.done) return; f.done = true; p += (tg - p) * 0.15;
    const cur = Math.min(5, Math.round(p));
    steps.forEach(s => { const c = +s.dataset.chap; const a = c === 0 ? 1 - sm2(0.2, 0.5, p) : wn(p, c, 0.62); s.style.opacity = a.toFixed(3); s.style.transform = 'translateY(' + ((1 - a) * 24).toFixed(1) + 'px)'; s.style.visibility = a < 0.02 ? 'hidden' : 'visible'; s.classList.toggle('on', a > 0.35); });
    pills.forEach(pl => pl.classList.toggle('on', +pl.dataset.pill === cur)); })();
}
