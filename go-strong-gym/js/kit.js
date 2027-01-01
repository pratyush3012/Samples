import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const IS_PHONE = matchMedia('(max-width: 900px)').matches;
export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const C = { ink: 0x0b0c0e, iron: 0x161616, steel: 0x9a9890, volt: 0xcfa85a, ember: 0xb8893a, chalk: 0xf2efe8, sun: 0xcfa85a };

export function hasWebGL() {
  if (/nogl/.test(location.search)) return false;
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}

// ---------- one clock for everything ----------
// Every 3D loop runs on the GSAP ticker, right after Lenis moves the page,
// so 3D and the page always move in the same frame (no shaking or lag).
const RENDERERS = new Set();
const BASE_DPR = Math.min(devicePixelRatio || 1, IS_PHONE ? 1.5 : 1.75);
const MIN_DPR = 1;
let quality = 1;
export function makeRenderer(canvas, { alpha = false, shadows = false } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: !IS_PHONE, alpha, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.max(MIN_DPR, BASE_DPR * quality));
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.0;
  r.outputColorSpace = THREE.SRGBColorSpace;
  if (shadows) { r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; }
  RENDERERS.add(r);
  return r;
}
// Adaptive sharpness: if frames get slow, render fewer pixels; if smooth again, go back up
function setQuality(q) {
  q = Math.max(0.55, Math.min(1, q)); if (Math.abs(q - quality) < 0.05) return; quality = q;
  const d = Math.max(MIN_DPR, BASE_DPR * q);
  RENDERERS.forEach(r => { if (Math.abs(r.getPixelRatio() - d) > 0.01) r.setPixelRatio(d); });
}
const tickers = [];
function addTick(fn) {
  tickers.push(fn);
  if (tickers.length > 1) return;
  let acc = 0, n = 0, calm = 0;
  const run = () => {
    const now = performance.now(); let dt = Math.min(0.05, (now - (run.last || now)) / 1000); run.last = now;
    for (const f of tickers) f(dt, now / 1000);
    if (document.hidden) return;
    acc += dt; n++;
    if (n >= 45) { const avg = acc / n * 1000; acc = 0; n = 0;
      if (avg > 24) { setQuality(quality - 0.15); calm = 0; } else if (avg < 17.5 && ++calm > 3) { setQuality(quality + 0.1); calm = 0; } }
  };
  if (window.gsap) window.gsap.ticker.add(run); else { const raf = () => { run(); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
}
export function everyFrame(fn) { addTick(fn); }

const envCache = new WeakMap();
// A studio made of the gym itself: long LED tubes overhead, a warm brass glow behind and a cool
// side window. Metal reflects real streaks of light instead of a flat grey room.
function gymEnvScene() {
  const sc = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(30, 14, 30), new THREE.MeshBasicMaterial({ color: 0x0b0b0c, side: THREE.BackSide }));
  room.position.y = 5; sc.add(room);
  const glow = (w, h, c, k) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
  for (let i = -3; i <= 3; i++) { const t = glow(0.35, 22, 0xfff4e6, 9); t.rotation.x = Math.PI / 2; t.position.set(i * 2.4, 11.8, 0); sc.add(t); }
  const back = glow(16, 5, 0xffdcaa, 1.1); back.position.set(0, 4, -14.5); sc.add(back);
  const side = glow(8, 9, 0xdfe8f2, 2.6); side.position.set(14.5, 5, 2); side.rotation.y = -Math.PI / 2; sc.add(side);
  const rim = glow(6, 9, 0xffe2b8, 1.6); rim.position.set(-14.5, 5, -3); rim.rotation.y = Math.PI / 2; sc.add(rim);
  const front = glow(30, 10, 0xfff3e2, 2.2); front.position.set(0, 6.5, 14.5); front.rotation.y = Math.PI; sc.add(front);
  const front2 = glow(6, 3, 0xffffff, 4); front2.position.set(-6, 2.5, 14.5); front2.rotation.y = Math.PI; sc.add(front2);
  const floorBounce = glow(30, 30, 0x1a1714, 1); floorBounce.rotation.x = -Math.PI / 2; floorBounce.position.y = -1.9; sc.add(floorBounce);
  return sc;
}
export function envFor(renderer) {
  if (envCache.has(renderer)) return envCache.get(renderer);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(gymEnvScene(), 0.035).texture;
  pm.dispose();
  envCache.set(renderer, tex);
  return tex;
}

// Film finish: soft glow on bright light, a gentle vignette, fine grain and a warm lift in the highlights
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.32 }, uGrain: { value: 0.035 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uVig, uGrain; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime * 7.0) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(c.rgb, c.rgb * vec3(1.05, 1.0, 0.9), smoothstep(0.35, 1.6, l));
      c.rgb = mix(c.rgb, c.rgb * vec3(0.93, 0.98, 1.04), 1.0 - smoothstep(0.0, 0.18, l));
      vec2 d = vUv - 0.5; c.rgb *= 1.0 - uVig * smoothstep(0.25, 0.85, dot(d, d) * 2.2);
      c.rgb += (h(vUv * 913.0) - 0.5) * uGrain * (0.35 + l);
      gl_FragColor = c;
    }`
};
export function makePost(renderer, scene, camera, { bloom = [0.55, 0.55, 0.9], vignette = 0.32, grain = 0.035 } = {}) {
  const size = renderer.getSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(Math.max(1, size.x), Math.max(1, size.y), { type: THREE.HalfFloatType, samples: IS_PHONE ? 2 : 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bp = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), bloom[0], bloom[1], bloom[2]);
  composer.addPass(bp);
  const grade = new ShaderPass(GradeShader); grade.uniforms.uVig.value = vignette; grade.uniforms.uGrain.value = IS_PHONE ? grain * 0.6 : grain;
  composer.addPass(grade);
  composer.addPass(new OutputPass());
  let lastW = 0, lastH = 0, lastD = 0, t = 0;
  return {
    bloom: bp,
    render(dt = 0.016) {
      const s = renderer.getSize(new THREE.Vector2()), d = renderer.getPixelRatio();
      if (s.x !== lastW || s.y !== lastH || d !== lastD) { lastW = s.x; lastH = s.y; lastD = d; composer.setPixelRatio(d); composer.setSize(s.x, s.y); }
      t += dt; grade.uniforms.uTime.value = t % 10;
      composer.render(dt);
    }
  };
}

// Fine surface detail drawn once on a canvas: brushed metal, rubber grain and bar knurling
const texCache = {};
export function surfaceTex(kind) {
  if (texCache[kind]) return texCache[kind];
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
  if (kind === 'brushed') {
    for (let i = 0; i < 2600; i++) { const y = Math.random() * S, v = 110 + Math.random() * 60 | 0; g.strokeStyle = `rgba(${v},${v},${v},.35)`; g.lineWidth = Math.random() * 1.4; g.beginPath(); g.moveTo(0, y); g.lineTo(S, y + (Math.random() - 0.5) * 2); g.stroke(); }
  } else if (kind === 'rubber') {
    const im = g.getImageData(0, 0, S, S); for (let i = 0; i < im.data.length; i += 4) { const v = 118 + Math.random() * 26; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; } g.putImageData(im, 0, 0);
  } else if (kind === 'knurl') {
    g.fillStyle = '#3a3a3a'; g.fillRect(0, 0, S, S); g.strokeStyle = '#d8d8d8'; g.lineWidth = 3;
    for (let i = -S; i < S * 2; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + S, S); g.stroke(); g.beginPath(); g.moveTo(i, S); g.lineTo(i + S, 0); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return (texCache[kind] = t);
}

// Resize a renderer + camera to the canvas CSS size
export function fit(renderer, camera, canvas) {
  const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
  const s = renderer.getSize(new THREE.Vector2());
  if (s.x !== w || s.y !== h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); return true; }
  return false;
}

// Build every shader and upload every texture once, while nobody is looking,
// so the first time a scene scrolls into view there is no freeze.
export function warm(renderer, scene, camera) {
  const go = () => {
    const hidden = []; scene.traverse(o => { if (!o.visible) { o.visible = true; hidden.push(o); } });
    try { renderer.compile(scene, camera); renderer.render(scene, camera); } catch (e) {}
    hidden.forEach(o => { o.visible = false; });
  };
  (window.requestIdleCallback || (f => setTimeout(f, 60)))(go, { timeout: 1500 });
}

// Run a render loop only while the canvas is near the screen
export function visibleLoop(el, tick) {
  let on = false;
  const PERF = /perf/.test(location.search); const rec = PERF ? ((window.__gl = window.__gl || {})[el.id] = { n: 0, first: 0, max: 0, sum: 0 }) : null;
  addTick((dt, t) => {
    if (!on) return;
    const a = PERF ? performance.now() : 0; tick(dt, t);
    if (PERF) { const d = performance.now() - a; if (!rec.n) rec.first = Math.round(d); rec.n++; rec.sum += d; rec.max = Math.max(rec.max, Math.round(d)); }
  });
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { rootMargin: '60% 0px' });
  io.observe(el);
  return { kick() { if (!on) tick(0.016, performance.now() / 1000); } };
}

// ---------- materials ----------
export const M = {
  iron: () => new THREE.MeshStandardMaterial({ color: 0x1c1c1a, metalness: 0.85, roughness: 0.36 }),
  steel: () => new THREE.MeshStandardMaterial({ color: 0xb9b7b0, metalness: 1, roughness: 0.24 }),
  chrome: () => new THREE.MeshStandardMaterial({ color: 0xeeece8, metalness: 1, roughness: 0.14, roughnessMap: surfaceTex('brushed') }),
  rubber: (c = 0x1a1a18) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.05, roughness: 0.78, bumpMap: surfaceTex('rubber'), bumpScale: 0.6 }),
  volt: () => new THREE.MeshStandardMaterial({ color: C.volt, metalness: 1, roughness: 0.32 }),
  sun: () => new THREE.MeshStandardMaterial({ color: C.sun, metalness: 0, roughness: 0.62 }),
  ember: () => new THREE.MeshStandardMaterial({ color: C.ember, metalness: 0.1, roughness: 0.55 }),
  chalk: () => new THREE.MeshStandardMaterial({ color: 0xe9e5da, metalness: 0.05, roughness: 0.6 })
};

// ---------- textures ----------
export function rubberFloorTexture(tiles = 4) {
  const s = 1024, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d');
  g.fillStyle = '#121211'; g.fillRect(0, 0, s, s);
  const t = s / tiles;
  for (let i = 0; i < tiles; i++) for (let j = 0; j < tiles; j++) {
    const v = 16 + ((i + j) % 2 ? 3 : 0) + Math.random() * 3;
    g.fillStyle = `rgb(${v},${v},${v - 1})`; g.fillRect(i * t + 3, j * t + 3, t - 6, t - 6);
  }
  for (let k = 0; k < 26000; k++) { // rubber speckle
    const x = Math.random() * s, y = Math.random() * s, a = Math.random();
    g.fillStyle = a > 0.97 ? 'rgba(207,168,90,.3)' : a > 0.6 ? 'rgba(80,80,74,.5)' : 'rgba(0,0,0,.5)';
    g.fillRect(x, y, 1.6, 1.6);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

export function ringTextTexture(text, { bg = '#1c1c1a', fg = '#cfa85a', inner = 0.38 } = {}) {
  const s = 1024, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'); const R = s / 2;
  g.clearRect(0, 0, s, s);
  g.translate(R, R);
  g.font = '900 64px BSD, Impact, sans-serif'; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const r = R * 0.78;
  const chars = text.split('');
  const step = (Math.PI * 2) / chars.length;
  chars.forEach((ch, i) => { g.save(); g.rotate(i * step); g.translate(0, -r); g.fillText(ch, 0, 0); g.restore(); });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// ---------- geometry builders ----------
// Bumper plate facing +Z, centred at origin. R outer radius, T thickness
export function plateGroup({ R = 1, T = 0.32, body = M.volt(), label = 'GO STRONG · 20 KG · GO STRONG · 20 KG · ', labelColor = '#0b0b0a', hubR = 0.34, hole = 0.2 } = {}) {
  const g = new THREE.Group();
  const h = T / 2, b = Math.min(0.05, T * 0.15);
  // profile in (radius, z) for lathe (lathe revolves around Y, rotate later)
  const pts = [
    [hubR, -h * 0.82], [R * 0.93, -h * 0.82], [R - b, -h], [R, -h + b], [R, h - b], [R - b, h], [R * 0.93, h * 0.82], [hubR, h * 0.82]
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const bodyGeo = new THREE.LatheGeometry(pts, 96);
  bodyGeo.rotateX(Math.PI / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, body); g.add(bodyMesh);
  // steel hub insert
  const hub = [[hole, -h * 0.95], [hubR + 0.02, -h * 0.95], [hubR + 0.04, -h * 0.75], [hubR + 0.04, h * 0.75], [hubR + 0.02, h * 0.95], [hole, h * 0.95], [hole, -h * 0.95]].map(([x, y]) => new THREE.Vector2(x, y));
  const hubGeo = new THREE.LatheGeometry(hub, 64); hubGeo.rotateX(Math.PI / 2);
  g.add(new THREE.Mesh(hubGeo, M.chrome()));
  // raised ring lip on both faces
  const lip = new THREE.TorusGeometry(R * 0.9, 0.018, 8, 96);
  [1, -1].forEach(s => { const m = new THREE.Mesh(lip, body); m.position.z = s * h * 0.82; g.add(m); });
  // label decal on both faces
  if (label) {
    const tex = ringTextTexture(label, { fg: labelColor });
    const dm = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const dg = new THREE.RingGeometry(hubR + 0.06, R * 0.88, 96);
    // remap uv for ring: use planar uv from positions
    const pos = dg.attributes.position, uv = dg.attributes.uv;
    const rw = (hubR + 0.06 + R * 0.88) / 2, Rt = rw / 0.78;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / Rt * 0.5 + 0.5, pos.getY(i) / Rt * 0.5 + 0.5);
    [1, -1].forEach(s => { const m = new THREE.Mesh(dg, dm); m.position.z = s * (h * 0.82 + 0.002); if (s < 0) m.rotation.y = Math.PI; g.add(m); });
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { R, T, hole };
  return g;
}

export function dumbbell() {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.5, 32), M.chrome());
  handle.rotation.z = Math.PI / 2; g.add(handle);
  // knurl bands
  const knurl = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.8, 32), new THREE.MeshStandardMaterial({ color: 0x8f8d86, metalness: 1, roughness: 0.55 }));
  knurl.rotation.z = Math.PI / 2; g.add(knurl);
  [-1, 1].forEach(s => {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.62, 6), M.rubber(0x1d1d1b));
    head.rotation.z = Math.PI / 2; head.position.x = s * 1.02; g.add(head);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 32), M.volt());
    cap.rotation.z = Math.PI / 2; cap.position.x = s * 1.34; g.add(cap);
    const coll = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 32), M.chrome());
    coll.rotation.z = Math.PI / 2; coll.position.x = s * 0.68; g.add(coll);
  });
  return g;
}

export function kettlebell() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.85, 64, 48), M.iron());
  body.scale.y = 0.92; g.add(body);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.12, 48), M.iron()); base.position.y = -0.78; g.add(base);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.11, 20, 64, Math.PI), M.iron());
  handle.position.y = 0.62; g.add(handle);
  [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.35, 24), M.iron()); p.position.set(s * 0.5, 0.5, 0); g.add(p); });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.035, 12, 96), M.volt()); band.rotation.x = Math.PI / 2; band.position.y = -0.05; g.add(band);
  g.position.y = 0.1;
  return g;
}

export function rackSet() {
  const g = new THREE.Group();
  const post = new RoundedBoxGeometry(0.16, 3.2, 0.16, 2, 0.02);
  const mat = new THREE.MeshStandardMaterial({ color: 0x2a2a27, metalness: 0.7, roughness: 0.4 });
  [[-1.5, -0.5], [1.5, -0.5], [-1.5, 0.5], [1.5, 0.5]].forEach(([x, z]) => { const p = new THREE.Mesh(post, mat); p.position.set(x, 0, z); g.add(p); });
  const top = new RoundedBoxGeometry(3.16, 0.14, 0.14, 2, 0.02);
  [-0.5, 0.5].forEach(z => { const t = new THREE.Mesh(top, mat); t.position.set(0, 1.56, z); g.add(t); });
  const hook = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.08, 0.3, 2, 0.02), M.volt());
  [-1.5, 1.5].forEach(x => { const h = hook.clone(); h.position.set(x, 0.32, 0.5); g.add(h); });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 24), M.chrome()); bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.42, 0.5); g.add(bar);
  [-1, 1].forEach(s => {
    const p = plateGroup({ R: 0.7, T: 0.16, body: s > 0 ? M.volt() : M.rubber(0x1d1d1b), label: s > 0 ? '20 KG · GO STRONG · ' : '', hubR: 0.16, hole: 0.06 });
    p.rotation.y = Math.PI / 2; p.position.set(s * 1.85, 0.42, 0.5); g.add(p);
  });
  g.position.y = -0.2; g.scale.setScalar(0.62);
  return g;
}

export function yogaMat() {
  const g = new THREE.Group();
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.9, 48, 1, true), M.ember());
  roll.rotation.z = Math.PI / 2; roll.position.y = 0.42; g.add(roll);
  // spiral end caps
  const sp = []; for (let i = 0; i < 220; i++) { const a = i * 0.16, r = 0.05 + i * 0.0017; sp.push(new THREE.Vector3(0, Math.sin(a) * r, Math.cos(a) * r)); }
  const curve = new THREE.CatmullRomCurve3(sp);
  const tube = new THREE.TubeGeometry(curve, 400, 0.012, 6, false);
  [-0.95, 0.95].forEach(x => { const m = new THREE.Mesh(tube, M.ember()); m.position.set(x, 0.42, 0); g.add(m); });
  const flat = new THREE.Mesh(new RoundedBoxGeometry(1.9, 0.03, 2.2, 2, 0.01), M.ember()); flat.position.set(0, 0.015, 1.3); g.add(flat);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.03, 8, 64), M.iron()); strap.rotation.y = Math.PI / 2; strap.position.set(0.5, 0.42, 0); g.add(strap);
  const strap2 = strap.clone(); strap2.position.x = -0.5; g.add(strap2);
  g.position.set(0, -0.5, -0.4);
  return g;
}

export function stopwatch() {
  const g = new THREE.Group();
  const caseM = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.34, 96), M.iron()); caseM.rotation.x = Math.PI / 2; g.add(caseM);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.07, 16, 96), M.chrome()); bezel.position.z = 0.17; g.add(bezel);
  // dial
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#efece4'; x.beginPath(); x.arc(256, 256, 256, 0, 7); x.fill();
  x.translate(256, 256);
  for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * Math.PI / 30); x.fillStyle = i % 5 ? '#6f6c64' : '#0b0b0a'; x.fillRect(-2, -236, i % 5 ? 3 : 7, i % 5 ? 18 : 34); x.restore(); }
  x.fillStyle = '#b8893a'; x.font = '900 60px BSD, Impact'; x.textAlign = 'center'; x.fillText('GO', 0, -70);
  x.fillStyle = '#0b0b0a'; x.font = '700 30px BSD, Impact'; x.fillText('REST 60', 0, 120);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.92, 96), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 })); dial.position.z = 0.172; g.add(dial);
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.78, 0.02), new THREE.MeshStandardMaterial({ color: 0xcfa85a, roughness: 0.4 }));
  hand.geometry.translate(0, 0.32, 0); hand.position.z = 0.19; g.add(hand); g.userData.hand = hand;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 32), M.chrome()); crown.position.y = 1.12; g.add(crown);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 32), M.volt()); btn.position.y = 1.27; g.add(btn);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 12, 32), M.chrome()); ring.position.y = 1.44; g.add(ring);
  g.scale.setScalar(0.9);
  return g;
}

export function lerp(a, b, t) { return a + (b - a) * t; }
export function clamp(x, a = 0, b = 1) { return Math.max(a, Math.min(b, x)); }
export function smooth(a, b, x) { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }
