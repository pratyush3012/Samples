// Mira Host Studio: small 3D accents placed in sections.
// Each <div class="acc" data-accent="coins|shield|gift|hearts|mic|team|chat"> gets its own little scene.
// Scenes only draw while on screen, turn with scroll, lean toward the pointer.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const hosts = [...document.querySelectorAll('[data-accent]')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth < 760;
const C = { cobalt: 0xe2b49a, soft: 0xdcc398, ivory: 0xf6efe4, gold: 0xd4b07a, night: 0x1a1512, graphite: 0x1a1512, brass: 0xb48840 };
// read the chosen palette from the page
const VARS = { cobalt: '--m-heart', soft: '--m-soft', ivory: '--m-ivory', gold: '--m-gold', night: '--m-dark', graphite: '--m-dark', brass: '--m-ring' };
const readPal = () => { const cs = getComputedStyle(document.documentElement); for (const k in VARS) { const x = cs.getPropertyValue(VARS[k]).trim(); if (x) C[k] = new THREE.Color(x).getHex(); } };
readPal();
const palScenes = [];
addEventListener('palchange', () => { readPal(); palScenes.forEach(f => f()); });

let px = 0, py = 0;
addEventListener('pointermove', e => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });
let hours = 3;
addEventListener('calc', e => { hours = e.detail; });

const mats = {
  cobalt: () => new THREE.MeshPhysicalMaterial({ color: C.cobalt, metalness: 0.85, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }),
  soft: () => new THREE.MeshPhysicalMaterial({ color: C.soft, metalness: 0.9, roughness: 0.25, clearcoat: 0.8 }),
  ivory: () => new THREE.MeshPhysicalMaterial({ color: C.ivory, roughness: 0.4, clearcoat: 0.8 }),
  gold: () => new THREE.MeshPhysicalMaterial({ color: C.gold, metalness: 1, roughness: 0.22, clearcoat: 0.6 }),
  graphite: () => new THREE.MeshPhysicalMaterial({ color: C.graphite, metalness: 0.6, roughness: 0.3, clearcoat: 1 }),
  chrome: () => new THREE.MeshPhysicalMaterial({ color: 0xdadae0, metalness: 1, roughness: 0.2 }),
};
const shadow = o => { o.traverse(m => { if (m.isMesh) m.castShadow = true; }); return o; };

function heartGeo() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.35); s.bezierCurveTo(-0.55, 0.05, -0.38, 0.5, 0, 0.25); s.bezierCurveTo(0.38, 0.5, 0.55, 0.05, 0, -0.35);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 6, curveSegments: 24 });
  g.center(); return g;
}
function coin() {
  const g = new THREE.Group(), m = mats.gold();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.13, 64), m));
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 10, 64), m); r.rotation.x = Math.PI / 2; r.position.y = 0.07; g.add(r);
  const r2 = r.clone(); r2.position.y = -0.07; g.add(r2);
  return shadow(g);
}
function gift(col) {
  const g = new THREE.Group(), body = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.8 }), rib = mats.gold();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(1, 0.88, 1, 4, 0.08), body));
  const lid = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.24, 1.1, 4, 0.06), body); lid.position.y = 0.54; g.add(lid);
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.16, 1.03), rib); a.position.y = 0.08; g.add(a);
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.03, 1.16, 0.2), rib); b.position.y = 0.08; g.add(b);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.065, 12, 32), rib); bow.position.set(-0.16, 0.78, 0); bow.rotation.y = 0.4; g.add(bow);
  const bow2 = bow.clone(); bow2.position.x = 0.16; bow2.rotation.y = -0.4; g.add(bow2);
  g.userData.lid = lid; g.userData.bows = [bow, bow2];
  return shadow(g);
}

// ---------- scene builders: return {group, tick(t, p, k)} ----------
const build = {
  coins(S) {
    const stack = []; for (let i = 0; i < 10; i++) { const c = coin(); S.group.add(c); stack.push(c); }
    const glow = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.02, 8, 120), new THREE.MeshBasicMaterial({ color: C.brass, transparent: true, opacity: 0.5 }));
    glow.rotation.x = Math.PI / 2; glow.position.y = -1.2; S.group.add(glow);
    let shown = 6;
    return (t, p) => {
      shown += ((hours === 4 ? 9 : 6) - shown) * 0.08;
      stack.forEach((c, i) => {
        const on = THREE.MathUtils.clamp(shown - i, 0, 1);
        c.position.set(Math.sin(i * 1.7) * 0.06, -1.1 + i * 0.15 + (1 - on) * 2.5, Math.cos(i * 1.3) * 0.06);
        c.rotation.set(0, i * 0.4 + t * 0.2, (1 - on) * 1.2);
        c.scale.setScalar(0.001 + on);
      });
      glow.scale.setScalar(1 + Math.sin(t * 2) * 0.04);
      S.group.rotation.y = p * 2.2 + t * 0.15;
    };
  },
  shield(S) {
    const s = new THREE.Shape();
    s.moveTo(0, 1.1); s.lineTo(0.85, 0.8); s.lineTo(0.85, 0.05); s.bezierCurveTo(0.85, -0.6, 0.4, -0.95, 0, -1.15); s.bezierCurveTo(-0.4, -0.95, -0.85, -0.6, -0.85, 0.05); s.lineTo(-0.85, 0.8); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 8 }); g.center();
    const sh = shadow(new THREE.Mesh(g, mats.gold())); S.group.add(sh);
    const tickC = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.34, 0.02, 0.24), new THREE.Vector3(-0.08, -0.26, 0.24), new THREE.Vector3(0.4, 0.3, 0.24)]);
    const tick = new THREE.Mesh(new THREE.TubeGeometry(tickC, 40, 0.085, 12), mats.ivory()); S.group.add(tick);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.02, 8, 120), new THREE.MeshBasicMaterial({ color: C.brass, transparent: true, opacity: 0.55 })); S.group.add(ring);
    const lock = new THREE.Group();
    const lb = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.34, 0.16, 3, 0.05), mats.gold()); lock.add(lb);
    const la = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 10, 32, Math.PI), mats.chrome()); la.position.y = 0.17; lock.add(la);
    S.group.add(shadow(lock));
    return (t, p) => {
      S.group.rotation.y = -0.5 + p * 1.0 + Math.sin(t * 0.6) * 0.12;
      tick.scale.setScalar(0.001 + THREE.MathUtils.smoothstep(p, 0.15, 0.45));
      ring.rotation.set(Math.PI / 2 + Math.sin(t) * 0.2, t * 0.4, 0); ring.scale.setScalar(1 + Math.sin(t * 1.5) * 0.03);
      const a = t * 0.8; lock.position.set(Math.cos(a) * 1.55, Math.sin(a) * 0.5, Math.sin(a) * 1.55); lock.rotation.y = -a;
    };
  },
  gift(S) {
    const g = gift(S.tint === 'ivory' ? C.ivory : C.night); S.group.add(g);
    if (S.tint !== 'ivory') { const body = g.children[0].material; S.theme = dk => body.color.set(dk ? C.ivory : C.night); S.theme(document.documentElement.dataset.theme === 'dark'); }
    const hg = heartGeo(), hm = [mats.soft(), mats.ivory(), mats.cobalt()];
    const pop = []; for (let i = 0; i < 6; i++) { const h = shadow(new THREE.Mesh(hg, hm[i % 3])); S.group.add(h); pop.push(h); }
    return (t, p) => {
      const open = THREE.MathUtils.smoothstep(p, 0.2, 0.55);
      g.userData.lid.position.y = 0.54 + open * 0.7; g.userData.lid.rotation.z = open * 0.5;
      g.userData.bows.forEach(b => b.position.y = 0.78 + open * 0.7);
      g.rotation.y = t * 0.3 + p;
      pop.forEach((h, i) => {
        const a = (i / 6) * Math.PI * 2 + t * 0.4, r = 0.4 + open * 1.1;
        h.position.set(Math.cos(a) * r, 0.6 + open * (0.8 + (i % 3) * 0.35) + Math.sin(t * 2 + i) * 0.08, Math.sin(a) * r * 0.6);
        h.rotation.set(0, a + Math.PI / 2, Math.sin(t + i) * 0.3); h.scale.setScalar(0.001 + open * 0.55);
      });
    };
  },
  hearts(S) {
    const hg = heartGeo(), hm = [mats.cobalt(), mats.soft(), mats.ivory()];
    const hs = []; for (let i = 0; i < 9; i++) { const h = shadow(new THREE.Mesh(hg, hm[i % 3])); h.userData = { a: (i / 9) * 6.28, r: 0.6 + (i % 3) * 0.55, y: (i % 4) * 0.5 - 0.8, s: 0.5 + (i % 3) * 0.2 }; S.group.add(h); hs.push(h); }
    return (t, p) => hs.forEach((h, i) => {
      const u = h.userData, a = u.a + t * 0.35 + p * 2;
      h.position.set(Math.cos(a) * u.r * 1.5, u.y + Math.sin(t * 1.2 + i) * 0.2, Math.sin(a) * u.r);
      h.rotation.set(Math.sin(t + i) * 0.3, a + Math.PI / 2, 0); h.scale.setScalar(u.s);
    });
  },
  mic(S) {
    const m = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 48, 32), mats.chrome()); head.position.y = 1.1; m.add(head);
    const grill = new THREE.Mesh(new THREE.SphereGeometry(0.555, 24, 14), new THREE.MeshBasicMaterial({ color: 0x5a4b3e, wireframe: true, transparent: true, opacity: 0.5 })); grill.position.y = 1.1; m.add(grill);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.065, 16, 64), mats.gold()); band.rotation.x = Math.PI / 2; band.position.y = 0.88; m.add(band);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.17, 1.6, 40), mats.graphite()); handle.position.y = 0.05; m.add(handle);
    shadow(m); m.position.y = -0.4; S.group.add(m);
    const waves = []; for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 8, 100), new THREE.MeshBasicMaterial({ color: C.brass, transparent: true })); w.position.y = 0.7; S.group.add(w); waves.push(w); }
    return (t, p) => {
      m.rotation.set(0.15, t * 0.4 + p * 2, 0.25);
      waves.forEach((w, i) => { const ph = (t * 0.5 + i / 4) % 1; w.scale.setScalar(0.8 + ph * 1.8); w.material.opacity = (1 - ph) * 0.6; w.rotation.x = Math.PI / 2 + 0.3; });
    };
  },
  team(S) {
    const nodes = [], cols = [mats.cobalt(), mats.soft(), mats.ivory(), mats.soft(), mats.ivory()];
    const center = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 32), mats.gold())); S.group.add(center);
    for (let i = 0; i < 5; i++) { const n = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 24), cols[i])); S.group.add(n); nodes.push(n); }
    const lineMat = new THREE.LineBasicMaterial({ color: C.brass, transparent: true, opacity: 0.6 });
    const lines = nodes.map(() => { const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]); const l = new THREE.Line(g, lineMat); S.group.add(l); return l; });
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.015, 8, 120), new THREE.MeshBasicMaterial({ color: C.brass, transparent: true, opacity: 0.5 })); orbit.rotation.x = Math.PI / 2.4; S.group.add(orbit);
    return (t, p) => {
      const grow = 0.4 + THREE.MathUtils.smoothstep(p, 0.1, 0.5) * 0.6;
      nodes.forEach((n, i) => {
        const a = (i / 5) * Math.PI * 2 + t * 0.35;
        n.position.set(Math.cos(a) * 1.5 * grow, Math.sin(a * 2 + t) * 0.25, Math.sin(a) * 1.5 * grow * 0.55);
        const pos = lines[i].geometry.attributes.position; pos.setXYZ(1, n.position.x, n.position.y, n.position.z); pos.needsUpdate = true;
      });
      center.scale.setScalar(1 + Math.sin(t * 2) * 0.05);
      S.group.rotation.y = p * 0.8;
    };
  },
  chat(S) {
    const bubs = [], ms = [mats.ivory(), mats.cobalt(), mats.ivory()];
    [1.5, 1.1, 1.3].forEach((w, i) => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new RoundedBoxGeometry(w, 0.56, 0.18, 4, 0.24), ms[i]));
      for (let d = 0; d < 3; d++) { const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: i === 1 ? C.ivory : 0x15151b })); dot.position.set((d - 1) * 0.2, 0, 0.1); g.add(dot); g.userData['d' + d] = dot; }
      S.group.add(shadow(g)); bubs.push(g);
    });
    return (t, p) => bubs.forEach((b, i) => {
      const a = THREE.MathUtils.smoothstep(p, 0.05 + i * 0.12, 0.25 + i * 0.12);
      b.position.set(i === 1 ? 0.55 : -0.45, 0.85 - i * 0.8 + Math.sin(t * 1.3 + i) * 0.06, 0);
      b.rotation.y = (i === 1 ? -0.35 : 0.35) + Math.sin(t * 0.6) * 0.1; b.scale.setScalar(0.001 + a);
      for (let d = 0; d < 3; d++) b.userData['d' + d].position.y = Math.max(0, Math.sin(t * 6 - d * 0.8)) * 0.06;
    });
  },
};

// ---------- one renderer per accent, drawn only when visible ----------
const live = [];
hosts.forEach(el => {
  const kind = el.dataset.accent; if (!build[kind]) return;
  const canvas = document.createElement('canvas'); el.appendChild(canvas);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { el.remove(); return; }
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2));
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.SpotLight(0xfff4e6, 50, 30, 0.6, 0.6); key.position.set(4, 6, 6); key.castShadow = true; key.shadow.mapSize.set(512, 512); scene.add(key);
  const rim = new THREE.PointLight(0xffd9a8, 25, 14); rim.position.set(-4, 1, -2); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  // soft painted contact shadow (no hard shadow edges at the canvas border)
  renderer.shadowMap.enabled = false;
  const blobTex = dark => {
    const bc = document.createElement('canvas'); bc.width = bc.height = 256;
    const g = bc.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128); const c = dark ? '0,0,0' : '70,48,24';
    r.addColorStop(0, `rgba(${c},${dark ? .6 : .32})`); r.addColorStop(0.45, `rgba(${c},${dark ? .22 : .1})`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(bc);
  };
  const texL = blobTex(false), texD = blobTex(true);
  const isDark = () => el.dataset.floor === 'dark' || document.documentElement.dataset.theme === 'dark';
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.3), new THREE.MeshBasicMaterial({ map: isDark() ? texD : texL, transparent: true, depthWrite: false }));
  addEventListener('themechange', () => { floor.material.map = isDark() ? texD : texL; floor.material.needsUpdate = true; if (S.theme) S.theme(isDark()); rim.intensity = isDark() ? 40 : 25; });
  floor.rotation.x = -Math.PI / 2; floor.position.y = -1.6; scene.add(floor);
  const group = new THREE.Group(); scene.add(group);
  const Z = { coins: [1.9, -0.45], mic: [1.25, 0.2], shield: [1.12, 0], gift: [1.2, 0.3], chat: [1.3, 0], team: [1.15, 0], hearts: [1.05, 0] }[kind] || [1, 0];
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 0.5 / Z[0] + Z[1], 6.4 / Z[0]); cam.lookAt(0, Z[1], 0);
  const S = { group, tint: el.dataset.tint };
  const tick = build[kind](S);
  // remember which palette colour each material came from, so a new palette can recolour it
  { const rev = {}; for (const k in C) if (!(C[k] in rev)) rev[C[k]] = k;
    group.traverse(o => { const ms = o.material ? [].concat(o.material) : []; ms.forEach(m => { if (m.color && m.userData.role === undefined) { const r = rev[m.color.getHex()]; m.userData.role = r || null; } }); });
    palScenes.push(() => { group.traverse(o => { const ms = o.material ? [].concat(o.material) : []; ms.forEach(m => { if (m.userData.role) m.color.setHex(C[m.userData.role]); }); }); if (S.theme) S.theme(isDark()); }); }
  const size = () => { const r = el.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / Math.max(1, r.height); cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(el); size();
  const item = { el, renderer, scene, cam, tick, group, on: false, p: 0, menu: el.closest('.mnav') };
  new IntersectionObserver(es => { item.on = es[0].isIntersecting; }, { rootMargin: '120px' }).observe(el);
  live.push(item);
});

const clock = new THREE.Clock();
function frame() {
  const t = reduce ? 1.5 : clock.getElapsedTime();
  live.forEach(a => {
    if (!a.on || (a.menu && !a.menu.classList.contains('open'))) return;
    const r = a.el.getBoundingClientRect();
    const target = THREE.MathUtils.clamp(1 - (r.top + r.height / 2) / (innerHeight + r.height / 2), 0, 1);
    a.p += ((reduce ? 0.6 : target) - a.p) * 0.1;
    a.tick(t, a.p);
    a.group.rotation.x = py * 0.15; a.group.position.x = px * 0.25;
    a.renderer.render(a.scene, a.cam);
  });
  if (!reduce) requestAnimationFrame(frame);
}
if (live.length) {
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    live.forEach(a => a.el.classList.add('ready'));
    if (reduce) { live.forEach(a => a.on = true); frame(); } else requestAnimationFrame(frame);
  });
}
