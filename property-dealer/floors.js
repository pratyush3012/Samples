/* Featured listing: a builder floor you can turn, open floor by floor, and walk through.
   Everything is built from code: the building, the furniture and the 360 rooms. No photos, no outside assets. */
import * as THREE from '../assets/vendor/three-170/three.module.min.js';
import { RoomEnvironment } from '../assets/vendor/three-170/RoomEnvironment.js';

const sec = document.getElementById('floors');
if (sec) init();

function init() {
  const $ = s => sec.querySelector(s), $$ = s => [...sec.querySelectorAll(s)];
  const gsap = window.gsap;
  const small = () => innerWidth < 820;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ST = { open: ['Open for visits', 0x3f8f5a], hold: ['On hold', 0xd9a23b], sold: ['Sold', 0x9a948a] };
  const FL = $$('.fl-f').map(b => ({ b, n: b.dataset.n, s: b.dataset.s, p: b.dataset.p, note: b.dataset.note }));
  const canvas = $('.fl-gl');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw 0;
  } catch (e) { return noGL(); }

  /* ---------- plan of one home (metres, front of the building faces +z) ---------- */
  const Y = (dx, dz) => Math.atan2(-dx, -dz);
  const R = {
    living: { n: 'Living and dining', r: [-2.5, 1.5, 3, 6.5], spot: [0.5, 3.4], yaw: Y(-0.2, 1) },
    kitchen: { n: 'Kitchen', r: [3, 1.5, 6, 6.5], spot: [3.9, 3.3], yaw: Y(1, 0.8) },
    bed3: { n: 'Third bedroom', r: [-6, 1.5, -2.5, 6.5] },
    passage: { n: 'Passage', r: [-6, -1, 2.5, 1.5], quiet: 1 },
    lobby: { n: 'Lift and stairs', r: [2.5, -1, 6, 1.5], quiet: 1 },
    main: { n: 'Main bedroom', r: [-6, -6.5, -1.5, -1], spot: [-2.7, -4.7], yaw: Y(-1.9, 2.2) },
    bath: { n: 'Bathroom', r: [-1.5, -6.5, 1, -3.5], spot: [-0.95, -3.8], yaw: Y(1.3, -1.1) },
    bath2: { n: 'Second bath', r: [-1.5, -3.5, 1, -1] },
    bed2: { n: 'Second bedroom', r: [1, -6.5, 6, -1], spot: [4.7, -2.3], yaw: Y(-1.3, -0.95) },
  };
  const TOUR = ['living', 'kitchen', 'main', 'bed2', 'bath'];
  const PT = { lp: [0.25, 1.5], pm: [-2.55, 0.25], m: [-2.55, -1], pb: [1.95, 0.25], b2: [1.95, -1], k: [3, 2.9], bt: [-1.5, -5.05] };
  const EDGES = [
    { a: 'living', b: 'kitchen', path: ['k'], sa: [3, 2.9], sb: [3, 2.9] },
    { a: 'living', b: 'main', path: ['lp', 'pm', 'm'], sa: [-1.1, 1.5], sb: [-2.55, -1] },
    { a: 'living', b: 'bed2', path: ['lp', 'pb', 'b2'], sa: [1.6, 1.5], sb: [1.95, -1] },
    { a: 'main', b: 'bath', path: ['bt'], sa: [-1.5, -5.05], sb: [-1.5, -5.05] },
    { a: 'main', b: 'bed2', path: ['m', 'pm', 'pb', 'b2'] },
  ];
  const ft = m => Math.round(m * 3.281);

  /* ---------- materials ---------- */
  const std = (c, r = 0.85, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r }, o));
  const M = {
    out: std(0xf1ece3, 0.92), in: std(0xf6f2ec, 0.95), slab: std(0xe2d9cb, 0.9), trim: std(0xc9b79c, 0.8),
    frame: std(0x2e2c29, 0.5, { metalness: 0.3 }),
    glassOut: std(0x2f3d37, 0.12, { metalness: 0.35, transparent: true, opacity: 0.78 }),
    glassIn: std(0xe4ebe4, 0.05, { transparent: true, opacity: 0.16, depthWrite: false }),
    rail: std(0x9fb4a6, 0.1, { transparent: true, opacity: 0.35, depthWrite: false }),
    tile: std(0xe9e1d3, 0.55), wood: std(0xc49a6c, 0.65), stone: std(0xd6d0c5, 0.45), ceil: std(0xfbf9f5, 1),
    green: std(0x2d4a3a, 0.9), mustard: std(0xc99a5b, 0.85), cream: std(0xe9e1d0, 0.95), white: std(0xfaf8f3, 0.6),
    woodD: std(0x7a5236, 0.6), woodL: std(0xd8bf9c, 0.7), dark: std(0x262422, 0.4), metal: std(0x8d8a84, 0.3, { metalness: 0.7 }),
    leaf: std(0x5d8c4c, 0.9), pot: std(0xb4805a, 0.8), rug: std(0xd9ccb4, 1), rug2: std(0xb9a07c, 1), leather: std(0xa86f44, 0.6),
    mirror: std(0xdfe4df, 0.08, { metalness: 0.25 }), lamp: new THREE.MeshBasicMaterial({ color: 0xffe2a8 }), tv: std(0x111111, 0.2, { metalness: 0.4 }),
    grass: std(0x8fae72, 1), pave: std(0xd4ccbd, 0.95), road: std(0x4a4743, 0.95), dash: std(0xf0ece2, 0.8),
    hit: new THREE.MeshBasicMaterial({ visible: false }),
  };
  const B = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); p.add(o); return o; };
  const C = (r, h, m, x, y, z, p, seg = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y + h / 2, z); p.add(o); return o; };
  const S = (r, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), m); o.position.set(x, y, z); p.add(o); return o; };

  /* a wall running along x (at z = c) or along z (at x = c), with openings [a0, a1, y0, y1, glass] */
  function wall(ax, c, a0, a1, th, holes, m, p, glass, frame, hh = 3) {
    const seg = (s0, s1, y0, y1, mm = m, t = th) => {
      if (s1 - s0 < 0.001 || y1 - y0 < 0.001) return;
      const L = s1 - s0, mid = (s0 + s1) / 2;
      return ax === 'x' ? B(L, y1 - y0, t, mm, mid, y0, c, p) : B(t, y1 - y0, L, mm, c, y0, mid, p);
    };
    let cur = a0;
    for (const [s0, s1, y0, y1, g] of [...holes].sort((q, w) => q[0] - w[0])) {
      seg(cur, s0, 0, hh); seg(s0, s1, 0, y0); seg(s0, s1, y1, hh);
      if (g) {
        seg(s0, s1, y0, y1, glass, 0.03);
        seg((s0 + s1) / 2 - 0.025, (s0 + s1) / 2 + 0.025, y0, y1, frame, 0.07);
        seg(s0, s1, y0 - 0.05, y0, frame, th + 0.06);
        seg(s0, s1, y1, y1 + 0.04, frame, th + 0.02);
      }
      cur = s1;
    }
    seg(cur, a1, 0, hh);
  }

  /* one complete home: slab, outer walls, inner walls, floors, furniture */
  function flat(mats, interior) {
    const m = mats, g = new THREE.Group(), walls = new THREE.Group(), inner = new THREE.Group(), furn = {};
    g.add(walls, inner);
    B(12.4, 0.16, 13.4, m.slab, 0, -0.16, 0, g);
    B(5.9, 0.16, 1.6, m.slab, 0.25, -0.16, 7.3, g);
    B(5.9, 1.0, 0.03, M.rail, 0.25, 0, 8.08, walls);
    B(0.03, 1.0, 1.6, M.rail, -2.68, 0, 7.3, walls); B(0.03, 1.0, 1.6, M.rail, 3.18, 0, 7.3, walls);
    B(5.96, 0.05, 0.08, m.trim, 0.25, 1.0, 8.08, walls);
    const T = 0.22, t = 0.12, gl = interior ? M.glassIn : m.glass;
    wall('x', 6.5, -6.11, 6.11, T, [[-5.2, -3.2, 0.9, 2.3, 1], [-1.9, 2.3, 0.02, 2.55, 1], [3.9, 5.2, 1.1, 2.2, 1]], m.out, walls, gl, M.frame);
    wall('x', -6.5, -6.11, 6.11, T, [[-5, -2.6, 0.9, 2.3, 1], [-0.6, 0.4, 1.6, 2.2, 1], [2.4, 4.8, 0.9, 2.3, 1]], m.out, walls, gl, M.frame);
    wall('z', -6, -6.39, 6.39, T, [[-5, -3, 0.9, 2.3, 1], [-0.4, 0.8, 0.9, 2.3, 1], [3, 5, 0.9, 2.3, 1]], m.out, walls, gl, M.frame);
    wall('z', 6, -6.39, 6.39, T, [[-5, -3, 0.9, 2.3, 1], [-0.5, 1, 1.0, 2.2, 1], [3.2, 4.8, 1.1, 2.2, 1]], m.out, walls, gl, M.frame);
    /* sun shades over the front windows */
    B(12.5, 0.08, 0.6, m.trim, 0, 2.62, 6.75, walls);
    const iw = (...a) => wall(...a.slice(0, 6), M.in, inner);
    iw('x', 1.5, -5.89, 5.89, t, [[-4.4, -3.5, 0, 2.15], [-1.5, 2.0, 0, 2.6]]);
    iw('x', -1, -5.89, 5.89, t, [[-3, -2.1, 0, 2.15], [-0.8, 0.1, 0, 2.15], [1.5, 2.4, 0, 2.15]]);
    iw('z', -2.5, 1.56, 6.39, t, []);
    iw('z', 3, 1.56, 6.39, t, [[2.3, 3.5, 0, 2.15]]);
    iw('z', -1.5, -6.39, -1.06, t, [[-5.5, -4.6, 0, 2.15]]);
    iw('z', 1, -6.39, -1.06, t, []);
    iw('x', -3.5, -1.44, 0.94, t, []);
    iw('z', 2.5, -0.94, 1.44, t, [[-0.45, 0.65, 0, 2.15]]);
    const fl = (k, mt) => { const r = R[k].r; B(r[2] - r[0], 0.02, r[3] - r[1], mt, (r[0] + r[2]) / 2, 0, (r[1] + r[3]) / 2, inner); };
    fl('living', M.tile); fl('kitchen', M.stone); fl('passage', M.tile); fl('lobby', M.stone);
    fl('bed3', M.wood); fl('main', M.wood); fl('bed2', M.wood); fl('bath', M.stone); fl('bath2', M.stone);
    B(5.9, 0.02, 1.6, M.wood, 0.25, 0, 7.3, inner);
    if (interior) B(12, 0.1, 13, M.ceil, 0, 3.0, 0, g);

    const room = k => {
      const r = R[k].r, cx = (r[0] + r[2]) / 2, cz = (r[1] + r[3]) / 2, grp = new THREE.Group();
      grp.position.set(cx, 0, cz); g.add(grp); furn[k] = grp;
      return {
        b: (w, h, d, mt, x, y, z) => B(w, h, d, mt, x - cx, y, z - cz, grp),
        c: (rr, h, mt, x, y, z, s) => C(rr, h, mt, x - cx, y, z - cz, grp, s),
        s: (rr, mt, x, y, z) => S(rr, mt, x - cx, y, z - cz, grp),
      };
    };
    const plant = (f, x, z, h = 0.9) => { f.c(0.2, 0.42, M.pot, x, 0, z); f.s(0.32, M.leaf, x, h, z); f.s(0.22, M.leaf, x + 0.12, h + 0.28, z - 0.06); f.s(0.2, M.leaf, x - 0.1, h + 0.18, z + 0.1); };
    const chair = (f, x, z, mt = M.woodD) => { f.b(0.44, 0.04, 0.44, mt, x, 0.44, z); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => f.b(0.04, 0.44, 0.04, mt, x + a * 0.19, 0, z + b * 0.19)); };
    const bulb = (f, x, y, z) => { f.c(0.005, 3 - y, M.dark, x, y + 0.2, z, 4); f.c(0.16, 0.2, M.mustard, x, y, z); f.s(0.06, M.lamp, x, y, z); if (interior) { const L = new THREE.PointLight(0xffd9a0, 6, 6, 2); L.position.set(x, y - 0.2, z); g.add(L); } };

    { const f = room('living');
      f.b(3.0, 0.015, 2.4, M.rug, 0.2, 0.02, 4.6);
      f.b(0.95, 0.42, 2.6, M.green, 2.3, 0, 4.6); f.b(0.25, 0.45, 2.6, M.green, 2.66, 0.42, 4.6);
      f.b(0.95, 0.22, 0.2, M.green, 2.3, 0.42, 3.38); f.b(0.95, 0.22, 0.2, M.green, 2.3, 0.42, 5.82);
      f.b(0.62, 0.1, 1.0, M.cream, 2.2, 0.42, 4.1); f.b(0.62, 0.1, 1.0, M.cream, 2.2, 0.42, 5.12);
      f.b(0.14, 0.34, 0.42, M.mustard, 2.45, 0.52, 3.8); f.b(0.14, 0.34, 0.42, M.mustard, 2.45, 0.52, 5.4);
      f.c(0.5, 0.36, M.woodD, 0.85, 0, 4.6, 32); f.c(0.12, 0.1, M.white, 0.8, 0.36, 4.5);
      f.b(0.45, 0.5, 2.4, M.woodD, -2.18, 0, 4.4); f.b(0.05, 0.78, 1.4, M.tv, -2.38, 1.15, 4.4);
      for (let i = 0; i < 13; i++) f.b(0.04, 2.9, 0.12, M.woodL, -2.41, 0, 3.1 + i * 0.22);
      f.b(0.8, 0.4, 0.8, M.mustard, -0.5, 0, 6.0); f.b(0.8, 0.4, 0.18, M.mustard, -0.5, 0.4, 6.32);
      f.b(1.8, 0.05, 0.95, M.woodL, -1.25, 0.74, 2.55);
      [[-1.95, 2.25], [-0.55, 2.25], [-1.95, 2.85], [-0.55, 2.85]].forEach(([x, z]) => f.b(0.05, 0.74, 0.05, M.woodD, x, 0, z));
      [-1.85, -1.25, -0.65].forEach(x => { chair(f, x, 1.95, M.green); chair(f, x, 3.15, M.green); });
      bulb(f, -1.25, 2.05, 2.55); bulb(f, 0.85, 2.3, 4.6);
      plant(f, -2.05, 6.15); plant(f, 2.65, 6.15, 1.0);
      f.c(0.015, 1.5, M.dark, 2.7, 0, 3.0, 6); f.c(0.17, 0.25, M.cream, 2.7, 1.5, 3.0);
    }
    { const f = room('kitchen');
      f.b(0.62, 0.88, 4.0, M.green, 5.68, 0, 4.45); f.b(0.66, 0.04, 4.0, M.white, 5.66, 0.88, 4.45);
      f.b(2.2, 0.88, 0.62, M.green, 4.25, 0, 6.18); f.b(2.2, 0.04, 0.66, M.white, 4.25, 0.88, 6.16);
      f.b(0.36, 0.7, 1.2, M.woodL, 5.8, 1.5, 5.8); f.b(0.36, 0.7, 1.0, M.woodL, 5.8, 1.5, 2.6);
      f.b(0.55, 0.02, 0.6, M.dark, 5.62, 0.92, 2.9); f.b(0.48, 0.03, 0.7, M.metal, 5.62, 0.91, 4.0);
      f.c(0.015, 0.3, M.metal, 5.85, 0.92, 4.0, 6);
      f.b(0.75, 1.95, 0.7, M.white, 5.5, 0, 1.95);
      f.c(0.45, 0.04, M.woodL, 4.1, 0.74, 4.4, 28); f.c(0.05, 0.74, M.woodD, 4.1, 0, 4.4, 8);
      f.c(0.17, 0.05, M.mustard, 3.6, 0.62, 4.4); f.c(0.17, 0.05, M.mustard, 4.6, 0.62, 4.4);
      f.c(0.03, 0.62, M.dark, 3.6, 0, 4.4, 6); f.c(0.03, 0.62, M.dark, 4.6, 0, 4.4, 6);
      bulb(f, 4.1, 2.1, 4.4); plant(f, 3.35, 6.15, 0.85);
    }
    { const f = room('bed3');
      f.b(1.6, 0.42, 2.0, M.cream, -4.25, 0, 2.6); f.b(1.8, 1.0, 0.08, M.green, -4.25, 0, 1.6);
      f.b(1.62, 0.1, 1.3, M.mustard, -4.25, 0.42, 3.0);
      f.b(0.6, 2.3, 1.8, M.woodL, -2.9, 0, 5.4); f.b(1.6, 0.015, 1.2, M.rug2, -4.3, 0.02, 4.4);
      plant(f, -5.6, 6.0);
    }
    { const f = room('main');
      f.b(2.6, 0.015, 2.1, M.rug2, -4.6, 0.02, -2.6);
      f.b(1.9, 0.42, 2.1, M.cream, -4.6, 0, -2.15); f.b(2.4, 1.15, 0.08, M.leather, -4.6, 0, -1.1);
      f.b(1.92, 0.12, 1.4, M.green, -4.6, 0.42, -2.5); f.b(0.6, 0.14, 0.34, M.white, -5.05, 0.44, -1.4); f.b(0.6, 0.14, 0.34, M.white, -4.15, 0.44, -1.4);
      f.b(0.3, 0.5, 0.4, M.woodD, -5.72, 0, -1.35); f.b(0.4, 0.5, 0.4, M.woodD, -3.4, 0, -1.35);
      f.c(0.1, 0.3, M.cream, -5.72, 0.5, -1.35); f.c(0.1, 0.3, M.cream, -3.4, 0.5, -1.35);
      f.b(0.6, 2.3, 2.3, M.woodL, -1.9, 0, -2.75);
      f.b(0.8, 0.4, 0.8, M.mustard, -2.6, 0, -5.8); f.b(0.18, 0.4, 0.8, M.mustard, -2.28, 0.4, -5.8);
      plant(f, -5.55, -6.0); bulb(f, -4.6, 2.3, -3.6);
    }
    { const f = room('bed2');
      f.b(2.1, 0.42, 1.5, M.cream, 2.16, 0, -4.05); f.b(0.08, 1.0, 1.7, M.green, 1.12, 0, -4.05);
      f.b(1.4, 0.12, 1.52, M.mustard, 2.6, 0.42, -4.05); f.b(0.34, 0.14, 0.6, M.white, 1.45, 0.44, -4.05);
      f.b(0.6, 0.04, 1.3, M.woodL, 5.6, 0.74, -4.0); f.b(0.56, 0.74, 0.04, M.woodD, 5.6, 0, -4.6); f.b(0.56, 0.74, 0.04, M.woodD, 5.6, 0, -3.4);
      chair(f, 5.0, -4.0); f.b(0.3, 0.02, 0.4, M.dark, 5.6, 0.78, -4.0);
      f.b(2.4, 2.3, 0.6, M.woodL, 4.4, 0, -1.42); f.b(1.6, 0.015, 1.4, M.rug, 3.6, 0.02, -4.1);
      plant(f, 1.45, -6.05); bulb(f, 3.4, 2.3, -3.8);
    }
    { const f = room('bath');
      f.b(0.5, 0.82, 1.3, M.woodD, 0.7, 0, -4.8); f.b(0.54, 0.04, 1.34, M.white, 0.69, 0.82, -4.8);
      f.c(0.19, 0.1, M.white, 0.66, 0.86, -4.8, 28);
      const mr = f.c(0.34, 0.03, M.mirror, 0.92, 1.55, -4.8, 32); mr.rotation.z = Math.PI / 2;
      f.b(0.38, 0.4, 0.55, M.white, 0.68, 0, -6.05); f.b(0.18, 0.4, 0.5, M.white, 0.88, 0.4, -6.05);
      f.b(1.05, 0.03, 1.15, M.white, -0.92, 0, -5.88); f.b(0.02, 2.0, 1.15, M.glassIn, -0.38, 0, -5.88);
      f.c(0.08, 0.02, M.metal, -0.95, 2.1, -5.9); f.b(0.04, 2.6, 2.9, M.stone, -1.42, 0, -5.0);
      plant(f, -1.15, -3.85, 0.7);
    }
    { const f = room('bath2');
      f.b(0.45, 0.8, 0.9, M.woodD, 0.72, 0, -2.0); f.b(0.48, 0.04, 0.94, M.white, 0.7, 0.8, -2.0);
      f.b(0.38, 0.4, 0.55, M.white, -1.1, 0, -3.1);
    }
    { const f = room('passage');
      f.b(1.2, 0.8, 0.35, M.woodD, -4.4, 0, -0.75); plant(f, -5.6, 1.0, 0.8);
      f.b(0.9, 0.6, 0.03, M.mustard, -4.4, 1.3, -0.92);
    }
    { const f = room('lobby');
      f.b(1.6, 2.9, 1.5, M.metal, 5.1, 0, 0.4); f.b(1.0, 2.1, 0.04, M.dark, 5.1, 0, -0.36);
    }
    return { g, walls, inner, furn };
  }

  /* ---------- sky and shared light ---------- */
  const skyTex = (() => {
    const c = document.createElement('canvas'); c.width = 16; c.height = 256;
    const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#d9ddcf'); gr.addColorStop(0.46, '#f4ead8'); gr.addColorStop(0.52, '#efe3cf'); gr.addColorStop(1, '#cfc4ae');
    x.fillStyle = gr; x.fillRect(0, 0, 16, 256);
    const tx = new THREE.CanvasTexture(c); tx.mapping = THREE.EquirectangularReflectionMapping; tx.colorSpace = THREE.SRGBColorSpace; return tx;
  })();
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.04).texture;

  const tree = (p, x, z, s = 1) => { C(0.12 * s, 1.6 * s, M.woodD, x, 0, z, p, 8); S(1.0 * s, M.leaf, x, 2.0 * s, z, p); S(0.75 * s, M.leaf, x + 0.5 * s, 2.5 * s, z - 0.3 * s, p); S(0.7 * s, M.leaf, x - 0.5 * s, 2.4 * s, z + 0.3 * s, p); };
  const car = (p, x, z, col, ry = 0) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
    B(1.8, 0.6, 4.1, std(col, 0.35, { metalness: 0.5 }), 0, 0.28, 0, g); B(1.6, 0.5, 2.1, M.glassOut, 0, 0.88, -0.25, g);
    [[-0.86, 1.3], [0.86, 1.3], [-0.86, -1.3], [0.86, -1.3]].forEach(([a, b]) => { const w = C(0.33, 0.24, M.dark, a, 0.33, b, g, 14); w.rotation.z = Math.PI / 2; w.position.y = 0.33; });
    return g;
  };
  function surroundings(p, floorY = 0) {
    const g = new THREE.Group(); g.position.y = -floorY; p.add(g);
    B(260, 0.1, 260, M.pave, 0, -0.2, 0, g);
    B(260, 0.05, 7, M.road, 0, -0.1, 12.5, g);
    for (let i = -14; i <= 14; i++) B(2.2, 0.02, 0.18, M.dash, i * 5, -0.05, 12.5, g);
    B(80, 0.12, 26, M.grass, 0, -0.12, 30, g); B(80, 0.04, 2, M.pave, 0, 0, 22, g);
    [[-18, 24], [-9, 27], [-2, 25], [6, 28], [14, 24], [22, 27], [-24, 33], [-12, 36], [3, 34], [12, 37], [26, 34], [-4, 41]].forEach(([x, z], i) => tree(g, x, z, 0.9 + (i % 3) * 0.25));
    const nb = [0xe4d8c4, 0xd9c8ae, 0xeadfcd, 0xcdbb9f];
    [[-15.5, 0, 12.1], [15.5, 0, 9], [-29, 0, 15.2], [29, 0, 12.1], [-14, -17, 12.1], [0, -17, 15.2], [14, -17, 9]].forEach(([x, z, h], i) => {
      const m = std(nb[i % 4], 0.9); B(12.4, h, 13, m, x, 0, z, g);
      for (let k = 0; k < Math.floor(h / 3.1); k++) { B(9, 1.2, 0.1, M.glassOut, x, 3.4 + k * 3.1, z + 6.52, g); B(12.5, 0.12, 0.5, M.trim, x, 2.6 + k * 3.1, z + 6.6, g); }
    });
    car(g, -9, 12.5 - 1.8, 0x8c2f24, 0); car(g, 9, 12.5 + 1.8, 0xe8e4dc, Math.PI); car(g, 21, 12.5 - 1.8, 0x2f3a33, 0);
    return g;
  }

  /* ---------- the building scene ---------- */
  const bScene = new THREE.Scene(); bScene.background = skyTex; bScene.environment = env;
  bScene.add(new THREE.HemisphereLight(0xfff4e2, 0x8a7d68, 0.9));
  const sun = new THREE.DirectionalLight(0xffe4c0, 2.6); sun.position.set(-18, 30, 22); sun.castShadow = true;
  sun.shadow.mapSize.set(small() ? 1024 : 2048, small() ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  bScene.add(sun);
  surroundings(bScene);
  const bld = new THREE.Group(); bScene.add(bld);
  const STILT = 2.7, FH = 3.16;
  const stilt = new THREE.Group(); bld.add(stilt);
  B(12.4, 0.12, 13.4, M.pave, 0, -0.12, 0, stilt);
  [-5.8, -1.5, 2.5, 5.8].forEach(x => [-6.3, -1, 1.5, 6.3].forEach(z => B(0.42, STILT, 0.42, M.out, x, 0, z, stilt)));
  wall('x', -1, 2.5, 6, 0.2, [], M.out, stilt, 0, 0, STILT); wall('x', 1.5, 2.5, 6, 0.2, [[3.2, 4.4, 0, 2.15]], M.out, stilt, 0, 0, STILT); wall('z', 2.5, -1, 1.5, 0.2, [], M.out, stilt, 0, 0, STILT);
  car(stilt, -3.6, 2.6, 0xd8d3c8, 0); car(stilt, -0.2, 2.2, 0x6b2a22, 0);
  B(5, 1.4, 0.08, M.frame, -2.3, 0, 7.3, stilt);
  const hits = [], floors = [];
  const cloneSet = () => { const o = { slab: M.slab.clone(), out: M.out.clone(), trim: M.trim.clone(), glass: M.glassOut.clone() }; Object.values(o).forEach(m => { m.userData.o = m.opacity; m.userData.t = m.transparent; }); return o; };
  FL.forEach((F, k) => {
    const mats = cloneSet(), f = flat(mats, false), y = STILT + k * FH;
    f.g.position.y = y; bld.add(f.g);
    f.inner.visible = false; Object.values(f.furn).forEach(o => { o.visible = false; });
    const band = new THREE.MeshBasicMaterial({ color: ST[F.s][1] });
    B(12.46, 0.1, 0.02, band, 0, -0.14, 6.71, f.g); B(12.46, 0.1, 0.02, band, 0, -0.14, -6.71, f.g);
    B(0.02, 0.1, 13.42, band, 6.21, -0.14, 0, f.g); B(0.02, 0.1, 13.42, band, -6.21, -0.14, 0, f.g);
    const hit = B(12.6, FH, 13.6, M.hit, 0, -0.1, 0, f.g); hit.userData.k = k; hits.push(hit);
    floors.push({ ...f, mats, y, k, band });
  });
  const roof = new THREE.Group(); roof.position.y = STILT + FL.length * FH; bld.add(roof);
  const rmats = cloneSet();
  B(12.4, 0.16, 13.4, rmats.slab, 0, -0.16, 0, roof);
  wall('x', 6.5, -6.11, 6.11, 0.2, [], rmats.out, roof, 0, 0, 1.05); wall('x', -6.5, -6.11, 6.11, 0.2, [], rmats.out, roof, 0, 0, 1.05);
  wall('z', -6, -6.39, 6.39, 0.2, [], rmats.out, roof, 0, 0, 1.05); wall('z', 6, -6.39, 6.39, 0.2, [], rmats.out, roof, 0, 0, 1.05);
  B(3.6, 2.6, 2.6, rmats.out, 4.2, 0, 0.25, roof); C(0.7, 1.1, M.dark, 4.6, 2.6, 0.2, roof, 20);
  plantRow(roof);
  function plantRow(p) { [-4.5, -2.5, -0.5].forEach(x => { C(0.3, 0.5, M.pot, x, 0, 5.6, p, 12); S(0.45, M.leaf, x, 0.85, 5.6, p); }); }
  bScene.traverse(o => { if (o.isMesh && o.material !== M.hit) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });

  /* ---------- the walk-in scene ---------- */
  let iScene, iFlat;
  function buildInterior(k) {
    iScene = new THREE.Scene(); iScene.background = skyTex; iScene.environment = env;
    iScene.environmentIntensity = 0.85;
    iScene.add(new THREE.HemisphereLight(0xfff3e0, 0x9a8a72, 0.55));
    const s2 = new THREE.DirectionalLight(0xffe0b4, 3.2); s2.position.set(-9, 12, 14); s2.castShadow = true;
    s2.shadow.mapSize.set(small() ? 1024 : 2048, small() ? 1024 : 2048);
    Object.assign(s2.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 }); s2.shadow.bias = -0.0005; s2.shadow.normalBias = 0.02;
    iScene.add(s2, s2.target);
    iFlat = flat({ slab: M.slab, out: M.out, trim: M.trim, glass: M.glassIn }, true);
    iScene.add(iFlat.g);
    surroundings(iScene, STILT + k * FH);
    iScene.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });
  }

  /* ---------- cameras ---------- */
  const cam = new THREE.PerspectiveCamera(30, 1, 0.5, 600);
  const tcam = new THREE.PerspectiveCamera(72, 1, 0.05, 600); tcam.rotation.order = 'YXZ';
  const O = { yaw: 0.62, pitch: 0.2, r: 50, tx: 0, ty: 8.6, tz: 0.6 };
  const V = { yaw: 0, pitch: 0, x: 0, z: 0 };
  const shift = { x: 0, y: 0, tx: 0, ty: 0 };
  let W = 1, H = 1, mode = 'bld', sel = -1, hover = -1, busy = false, spin = !RM, cur = 'living';

  const fitR = (half, halfW) => { const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); return Math.max(half / t, halfW / (t * cam.aspect)); };
  const bldView = () => ({ r: fitR(small() ? 15.5 : 12.4, small() ? 10.5 : 14), ty: small() ? 8.0 : 8.4, pitch: 0.22 });
  const openView = k => ({ r: fitR(small() ? 6.5 : 7.4, small() ? 7.4 : 9.2), ty: floors[k].y + 0.6, pitch: small() ? 1.0 : 0.88 });
  function shiftFor() {
    if (mode === 'tour') return [0, 0];
    if (small()) return mode === 'open' ? [0, H * 0.13] : [0, -H * 0.03];
    return mode === 'open' ? [-W * 0.15, 0] : [W * 0.17, 0];
  }

  function resize() {
    const r = sec.querySelector('.fl-stage').getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.25 : 1.5)); renderer.setSize(W, H, false);
    cam.aspect = tcam.aspect = W / H; tcam.fov = small() ? 90 : 70; tcam.updateProjectionMatrix();
    if (mode === 'bld' && !busy) Object.assign(O, bldView());
    if (mode === 'open' && !busy) Object.assign(O, openView(sel));
    [shift.tx, shift.ty] = shiftFor(); shift.x = shift.tx; shift.y = shift.ty;
  }
  new ResizeObserver(resize).observe(sec);
  resize();

  /* ---------- labels, tag and signs ---------- */
  const tag = $('.fl-tag'), labs = $('.fl-labels'), signs = $('.fl-signs');
  const v3 = new THREE.Vector3();
  const toScreen = (x, y, z, c) => { v3.set(x, y, z).project(c); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z]; };
  const labelEls = Object.entries(R).filter(([, r]) => !r.quiet).map(([k, r]) => {
    const e = document.createElement('p'); e.className = 'fl-lab';
    const w = r.r[2] - r.r[0], d = r.r[3] - r.r[1];
    e.innerHTML = `<b>${r.n}</b><small>${ft(w)} x ${ft(d)} ft</small>`; labs.appendChild(e);
    return { e, x: (r.r[0] + r.r[2]) / 2, z: (r.r[1] + r.r[3]) / 2 };
  });

  /* ---------- the floor list, tag and sheet ---------- */
  const sheet = $('.fl-sheet');
  function paintHover(k) {
    if (hover === k) return; hover = k;
    floors.forEach((f, i) => { f.mats.out.emissive.setHex(i === k ? ST[FL[i].s][1] : 0); f.mats.out.emissiveIntensity = i === k ? 0.22 : 0; });
    FL.forEach((F, i) => F.b.classList.toggle('hov', i === k));
    if (k < 0) tag.classList.remove('on');
    else { const F = FL[k]; tag.innerHTML = `<b>${F.n}</b><span><i class="st-${F.s}"></i>${ST[F.s][0]}</span><span>${F.p}</span>`; tag.classList.add('on'); }
  }
  FL.forEach((F, k) => {
    F.b.addEventListener('mouseenter', () => { if (mode === 'bld' && !busy) paintHover(k); });
    F.b.addEventListener('mouseleave', () => { if (mode === 'bld') paintHover(-1); });
    F.b.addEventListener('focus', () => { if (mode === 'bld' && !busy) paintHover(k); });
    F.b.addEventListener('click', () => { if (busy) return; if (mode === 'open' && sel === k) return; mode === 'open' ? swapFloor(k) : openFloor(k); });
  });
  function fillSheet(k) {
    const F = FL[k];
    $('.fl-st').innerHTML = `<i class="st-${F.s}"></i>${ST[F.s][0]}`;
    $('.fl-name').textContent = F.n;
    $('.fl-note').textContent = F.note;
    $('.fl-price').textContent = F.p;
    const bk = $('.fl-book');
    const msg = F.s === 'sold' ? `Hi, the ${F.n} in Sector 12 is sold. Do you have a similar floor in Dwarka?` : `Hi, I want to visit the ${F.n} in Sector 12, Dwarka.`;
    bk.href = 'https://wa.me/919000000000?text=' + encodeURIComponent(msg);
    bk.querySelector('span').textContent = F.s === 'sold' ? 'Ask for a similar one' : 'Book a visit';
    FL.forEach((G, i) => G.b.setAttribute('aria-pressed', i === k ? 'true' : 'false'));
  }

  /* ---------- opening a floor ---------- */
  const fadeSet = (mats, o) => Object.values(mats).forEach(m => { m.transparent = true; m.opacity = o * m.userData.o; m.depthWrite = o > 0.98 && !m.userData.t; });
  const solid = mats => Object.values(mats).forEach(m => { m.transparent = m.userData.t; m.opacity = m.userData.o; m.depthWrite = !m.userData.t; m.needsUpdate = true; });
  function openFloor(k) {
    busy = true; spin = false; sel = k; paintHover(-1); fillSheet(k);
    const f = floors[k], tl = gsap.timeline({ defaults: { ease: 'power3.inOut' }, onComplete: () => { busy = false; } });
    mode = 'open'; sec.classList.add('is-open'); sheet.hidden = false;
    const ov = openView(k);
    tl.to(O, { r: ov.r, ty: ov.ty, pitch: ov.pitch, duration: 1.4, overwrite: 'auto' }, 0);
    [shift.tx, shift.ty] = shiftFor();
    floors.forEach((g, i) => {
      if (i <= k) return;
      const a = { o: 1 };
      tl.to(g.g.position, { y: g.y + 9 + (i - k) * 4, duration: 1.1, ease: 'power2.in' }, 0.05 * (i - k));
      tl.to(a, { o: 0, duration: 0.8, onUpdate: () => fadeSet(g.mats, a.o), onComplete: () => { g.g.visible = false; } }, 0.25 + 0.05 * (i - k));
    });
    const ra = { o: 1 };
    tl.to(roof.position, { y: roof.position.y + 9 + (FL.length - k) * 4, duration: 1.1, ease: 'power2.in' }, 0);
    tl.to(ra, { o: 0, duration: 0.8, onUpdate: () => fadeSet(rmats, ra.o), onComplete: () => { roof.visible = false; } }, 0.25);
    f.inner.visible = true; f.inner.scale.y = 0.001;
    tl.to(f.walls.scale, { y: 0.4, duration: 0.9 }, 0.55);
    tl.to(f.inner.scale, { y: 0.4, duration: 0.9 }, 0.55);
    Object.entries(f.furn).forEach(([key, grp], i) => {
      grp.visible = true; grp.scale.setScalar(0.001); grp.position.y = 1.6;
      tl.to(grp.scale, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'back.out(1.6)' }, 0.95 + i * 0.09);
      tl.to(grp.position, { y: 0, duration: 0.6, ease: 'bounce.out' }, 0.95 + i * 0.09);
    });
    tl.add(() => labs.classList.add('on'), 1.5);
    gsap.fromTo(sheet, { xPercent: small() ? 0 : 30, yPercent: small() ? 40 : 0, autoAlpha: 0 }, { xPercent: 0, yPercent: 0, autoAlpha: 1, duration: 0.8, delay: 0.7, ease: 'power3.out' });
  }
  function closeFloor(done) {
    if (sel < 0) return;
    busy = true; labs.classList.remove('on');
    const k = sel, f = floors[k], tl = gsap.timeline({ defaults: { ease: 'power3.inOut' }, onComplete: () => { busy = false; done && done(); } });
    gsap.to(sheet, { autoAlpha: 0, xPercent: small() ? 0 : 30, yPercent: small() ? 40 : 0, duration: 0.45, ease: 'power2.in', onComplete: () => { if (mode === 'bld') sheet.hidden = true; } });
    Object.values(f.furn).forEach((grp, i) => tl.to(grp.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.35, ease: 'back.in(1.4)', onComplete: () => { grp.visible = false; } }, i * 0.03));
    tl.to(f.walls.scale, { y: 1, duration: 0.7 }, 0.3);
    tl.to(f.inner.scale, { y: 0.001, duration: 0.6, onComplete: () => { f.inner.visible = false; } }, 0.3);
    floors.forEach((g, i) => {
      if (i <= k) return; g.g.visible = true; const a = { o: 0 };
      tl.to(g.g.position, { y: g.y, duration: 1.0, ease: 'power3.out' }, 0.45 + 0.06 * (i - k));
      tl.to(a, { o: 1, duration: 0.6, onUpdate: () => fadeSet(g.mats, a.o), onComplete: () => solid(g.mats) }, 0.45 + 0.06 * (i - k));
    });
    roof.visible = true; const ra = { o: 0 };
    tl.to(roof.position, { y: STILT + FL.length * FH, duration: 1.0, ease: 'power3.out' }, 0.6);
    tl.to(ra, { o: 1, duration: 0.6, onUpdate: () => fadeSet(rmats, ra.o), onComplete: () => solid(rmats) }, 0.6);
    return tl;
  }
  function backToBuilding() {
    if (busy || mode !== 'open') return;
    mode = 'bld'; sec.classList.remove('is-open'); [shift.tx, shift.ty] = shiftFor();
    const bv = bldView();
    closeFloor(() => { sel = -1; FL.forEach(G => G.b.setAttribute('aria-pressed', 'false')); });
    gsap.to(O, { r: bv.r, ty: bv.ty, pitch: bv.pitch, duration: 1.4, ease: 'power3.inOut', overwrite: 'auto' });
  }
  function swapFloor(k) { closeFloor(() => { openFloor(k); }); }
  $('.fl-back').addEventListener('click', backToBuilding);

  /* ---------- 360 walk-in ---------- */
  const tourUI = $('.fl-tour'), flash = $('.fl-flash'), strip = $$('.fl-room'), mini = $('.fl-mini svg'), cone = mini.querySelector('.cone'), dot = mini.querySelector('.dot');
  const mx = x => (x + 6.4) * 10, mz = z => (8.4 - z) * 10;
  mini.querySelector('.rooms').innerHTML = Object.entries(R).map(([k, r]) => `<rect data-k="${k}" x="${mx(r.r[0])}" y="${mz(r.r[3])}" width="${(r.r[2] - r.r[0]) * 10}" height="${(r.r[3] - r.r[1]) * 10}"/>`).join('') + `<rect class="bal" x="${mx(-2.7)}" y="${mz(8.1)}" width="59" height="16"/>`;
  let thumbsDone = false;
  function placeTour(k) {
    const r = R[k]; V.x = r.spot[0]; V.z = r.spot[1]; V.yaw = r.yaw; V.pitch = -0.1; setRoom(k);
  }
  function setRoom(k) {
    cur = k; strip.forEach(b => b.setAttribute('aria-current', b.dataset.k === k ? 'true' : 'false'));
    mini.querySelectorAll('.rooms rect').forEach(e => e.classList.toggle('on', e.dataset.k === k));
    $('.fl-rn').textContent = R[k].n;
    const r = R[k].r; $('.fl-rs').textContent = `${ft(r[2] - r[0])} x ${ft(r[3] - r[1])} ft`;
    signs.innerHTML = '';
    EDGES.forEach(e => {
      const sp = e.a === k ? e.sa : e.b === k ? e.sb : null; if (!sp) return;
      const to = e.a === k ? e.b : e.a, b = document.createElement('button');
      b.type = 'button'; b.className = 'fl-sign'; b.dataset.to = to; b.dataset.x = sp[0]; b.dataset.z = sp[1];
      b.innerHTML = `<span>${R[to].n}</span><svg viewBox="0 0 24 24"><path d="M5 12h12M12 6l6 6-6 6"/></svg>`;
      b.addEventListener('click', () => walkTo(to)); signs.appendChild(b);
    });
  }
  function route(a, b) {
    const prev = { [a]: null }, q = [a];
    while (q.length) { const n = q.shift(); if (n === b) break; EDGES.forEach(e => { const o = e.a === n ? e.b : e.b === n ? e.a : null; if (o && !(o in prev)) { prev[o] = [n, e]; q.push(o); } }); }
    const pts = []; let n = b;
    while (prev[n]) { const [p, e] = prev[n]; const path = e.path.map(s => PT[s]); pts.unshift(...(e.a === p ? path : path.slice().reverse())); n = p; }
    return pts;
  }
  function walkTo(k) {
    if (busy || k === cur) return;
    busy = true; signs.classList.remove('on');
    const pts = [...route(cur, k), R[k].spot]; let px = V.x, pz = V.z;
    const tl = gsap.timeline({ onComplete: () => { busy = false; setRoom(k); signs.classList.add('on'); } });
    pts.forEach((p, i) => {
      const d = Math.hypot(p[0] - px, p[1] - pz), yaw = Y(p[0] - px, p[1] - pz);
      tl.to(V, { yaw: near(V, yaw), duration: 0.3, ease: 'power2.inOut' }, i ? '<0.15' : 0);
      tl.to(V, { x: p[0], z: p[1], duration: Math.max(0.35, d / 2.4), ease: i === 0 ? 'power2.in' : i === pts.length - 1 ? 'power2.out' : 'none' }, '<');
      px = p[0]; pz = p[1];
    });
    tl.to(V, { yaw: () => closest(V.yaw, R[k].yaw), pitch: -0.1, duration: 0.7, ease: 'power2.inOut' });
    signs.innerHTML = '';
  }
  const closest = (from, to) => { let d = ((to - from) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; return from + d; };
  const near = (Vs, to) => () => closest(Vs.yaw, to);

  function snapThumbs() {
    if (thumbsDone) return; thumbsDone = true;
    const c2 = document.createElement('canvas'), w = 240, h = 150; c2.width = w; c2.height = h; const x = c2.getContext('2d');
    TOUR.forEach(k => {
      placeTour(k); applyTour(); renderer.render(iScene, tcam);
      const cw = canvas.width, ch = canvas.height, s = Math.max(w / cw, h / ch);
      x.drawImage(canvas, (w - cw * s) / 2, (h - ch * s) / 2, cw * s, ch * s);
      const img = sec.querySelector(`.fl-room[data-k="${k}"] img`); if (img) img.src = c2.toDataURL('image/jpeg', 0.8);
    });
  }
  function enterTour(start = 'living') {
    if (busy || sel < 0) return; busy = true;
    gsap.to(flash, { autoAlpha: 1, duration: 0.45, ease: 'power2.in', onComplete: () => {
      buildInterior(sel); mode = 'tour'; sec.classList.add('is-tour'); sec.classList.remove('is-open');
      sheet.hidden = true; tourUI.hidden = false; labs.classList.remove('on');
      [shift.tx, shift.ty] = shiftFor(); shift.x = shift.tx; shift.y = shift.ty;
      snapThumbs(); placeTour(start);
      V.yaw = R[start].yaw - 0.9;
      gsap.to(V, { yaw: R[start].yaw, duration: 1.6, ease: 'power3.out' });
      gsap.to(flash, { autoAlpha: 0, duration: 0.7, delay: 0.1, onComplete: () => { busy = false; signs.classList.add('on'); } });
      gsap.fromTo('.fl-tour > *', { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.06, duration: 0.6, delay: 0.3, ease: 'power3.out' });
    } });
  }
  function exitTour() {
    if (busy || mode !== 'tour') return; busy = true;
    gsap.to(flash, { autoAlpha: 1, duration: 0.4, onComplete: () => {
      mode = 'open'; sec.classList.remove('is-tour'); sec.classList.add('is-open'); tourUI.hidden = true; sheet.hidden = false;
      gsap.set(sheet, { autoAlpha: 1, xPercent: 0, yPercent: 0 }); labs.classList.add('on'); signs.classList.remove('on');
      [shift.tx, shift.ty] = shiftFor(); shift.x = shift.tx; shift.y = shift.ty;
      disposeInterior();
      gsap.to(flash, { autoAlpha: 0, duration: 0.6, onComplete: () => { busy = false; } });
    } });
  }
  function disposeInterior() {
    if (!iScene) return;
    iScene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    iScene = null; iFlat = null;
  }
  $('.fl-walk').addEventListener('click', () => enterTour('living'));
  $('.fl-out').addEventListener('click', exitTour);
  strip.forEach(b => b.addEventListener('click', () => walkTo(b.dataset.k)));
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (mode === 'tour') exitTour(); else if (mode === 'open') backToBuilding(); });

  /* ---------- pointer: turn the building, look around a room ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let drag = null, vel = 0, velP = 0;
  canvas.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: false, id: e.pointerId };
    vel = velP = 0; spin = false;
  });
  addEventListener('pointermove', e => {
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) { drag.moved = true; sec.classList.add('dragging'); }
      if (!drag.moved) return;
      const touch = e.pointerType !== 'mouse';
      if (mode === 'tour') { sec.classList.add('looked'); vel = dx * 0.0042; velP = touch ? 0 : dy * 0.0032; V.yaw += vel; V.pitch = clampP(V.pitch + velP); }
      else if (!busy) { vel = -dx * 0.0055; velP = touch ? 0 : dy * 0.003; O.yaw += vel; O.pitch = THREE.MathUtils.clamp(O.pitch + velP, 0.04, 1.3); }
      return;
    }
    if (e.pointerType === 'mouse' && mode === 'bld' && !busy && e.target === canvas) paintHover(pick(e));
  });
  const clampP = p => THREE.MathUtils.clamp(p, -0.75, 0.6);
  addEventListener('pointerup', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const moved = drag.moved; drag = null; sec.classList.remove('dragging');
    if (moved) return;
    vel = velP = 0;
    if (e.target !== canvas || busy) return;
    if (mode === 'bld') { const k = pick(e); if (k >= 0) openFloor(k); }
  });
  canvas.addEventListener('pointerleave', () => { if (mode === 'bld' && !drag) paintHover(-1); });
  function pick(e) {
    const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(hits, false)[0];
    return h ? h.object.userData.k : -1;
  }

  /* ---------- frame loop (runs only while the section is on screen) ---------- */
  function applyBld() {
    const cp = Math.cos(O.pitch);
    cam.position.set(O.tx + O.r * Math.sin(O.yaw) * cp, O.ty + O.r * Math.sin(O.pitch), O.tz + O.r * Math.cos(O.yaw) * cp);
    cam.lookAt(O.tx, O.ty, O.tz);
    cam.setViewOffset(W, H, -shift.x, shift.y, W, H);
  }
  function applyTour() { tcam.position.set(V.x, 1.52, V.z); tcam.rotation.set(V.pitch, V.yaw, 0); tcam.clearViewOffset(); tcam.updateProjectionMatrix(); }
  let live = false, last = performance.now(), raf = 0;
  function frame(now) {
    raf = live ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!drag) {
      if (mode === 'tour') { if (Math.abs(vel) > 1e-4) { V.yaw += vel; vel *= 0.92; } if (Math.abs(velP) > 1e-4) { V.pitch = clampP(V.pitch + velP); velP *= 0.9; } }
      else if (!busy) { if (Math.abs(vel) > 1e-4) { O.yaw += vel; vel *= 0.93; } else if (spin && mode === 'bld') O.yaw += dt * 0.07; if (Math.abs(velP) > 1e-4) { O.pitch = THREE.MathUtils.clamp(O.pitch + velP, 0.04, 1.3); velP *= 0.9; } }
    }
    shift.x += (shift.tx - shift.x) * 0.08; shift.y += (shift.ty - shift.y) * 0.08;
    if (mode === 'tour' && iScene) {
      applyTour(); renderer.render(iScene, tcam);
      const f = [-Math.sin(V.yaw), -Math.cos(V.yaw)], a = THREE.MathUtils.degToRad(tcam.fov * tcam.aspect * 0.5), L = 30;
      const px = mx(V.x), pz = mz(V.z), rot = (s) => [Math.cos(s) * f[0] - Math.sin(s) * f[1], Math.sin(s) * f[0] + Math.cos(s) * f[1]];
      const l = rot(Math.min(a, 0.8)), rr = rot(-Math.min(a, 0.8));
      cone.setAttribute('d', `M${px},${pz} L${px + l[0] * L},${pz - l[1] * L} A${L},${L} 0 0 0 ${px + rr[0] * L},${pz - rr[1] * L} Z`);
      dot.setAttribute('cx', px); dot.setAttribute('cy', pz);
      signs.querySelectorAll('.fl-sign').forEach(b => {
        const [x, y, z] = toScreen(+b.dataset.x, 2.0, +b.dataset.z, tcam);
        const ok = z < 1 && x > 20 && x < W - 20 && y > 40 && y < H - 40;
        b.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; b.classList.toggle('off', !ok);
      });
    } else {
      applyBld(); renderer.render(bScene, cam);
      if (hover >= 0 && mode === 'bld') { const [x, y] = toScreen(6.4 * Math.cos(O.yaw), floors[hover].y + 1.5, -6.4 * Math.sin(O.yaw), cam); tag.style.transform = `translate(${Math.min(x + 24, W - 230)}px,${y}px) translate(0,-50%)`; }
      if (mode === 'open' && sel >= 0) labelEls.forEach(l => { const [x, y] = toScreen(l.x, floors[sel].y + 1.4, l.z, cam); l.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; });
    }
  }
  const io = new IntersectionObserver(([en]) => {
    live = en.isIntersecting;
    if (live && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    if (live && !intro) runIntro();
  }, { rootMargin: '120px 0px' });
  io.observe(sec);

  /* the building puts itself together the first time it comes on screen */
  let intro = false;
  function runIntro() {
    intro = true; if (RM) return;
    busy = true;
    const tl = gsap.timeline({ delay: 0.15 });
    tl.call(() => { busy = false; }, null, 1.6);
    tl.from(stilt.scale, { y: 0.001, duration: 0.7, ease: 'power3.out' }, 0);
    floors.forEach((f, i) => {
      tl.from(f.g.position, { y: f.y + 14, duration: 0.9, ease: 'bounce.out' }, 0.25 + i * 0.22);
      tl.from(f.band.color, { r: 1, g: 1, b: 1, duration: 0.6 }, 0.9 + i * 0.22);
    });
    tl.from(roof.position, { y: roof.position.y + 14, duration: 0.9, ease: 'bounce.out' }, 0.25 + floors.length * 0.22);
    tl.from(O, { yaw: O.yaw - 1.1, r: O.r * 1.25, duration: 2.4, ease: 'power3.out' }, 0);
  }

  /* hand the sheet's plan facts to keyboard users too */
  sec.classList.add('gl-on');
}

function noGL() {
  sec.classList.add('fl-nogl');
  const img = sec.querySelector('.fl-fallback'); if (img) img.hidden = false;
  sec.querySelectorAll('.fl-f').forEach(b => b.addEventListener('click', () => {
    const s = sec.querySelector('.fl-sheet'); s.hidden = false;
    sec.querySelector('.fl-name').textContent = b.dataset.n; sec.querySelector('.fl-note').textContent = b.dataset.note;
    sec.querySelector('.fl-price').textContent = b.dataset.p;
    const st = { open: 'Open for visits', hold: 'On hold', sold: 'Sold' }[b.dataset.s];
    sec.querySelector('.fl-st').innerHTML = `<i class="st-${b.dataset.s}"></i>${st}`;
    sec.querySelector('.fl-book').href = 'https://wa.me/919000000000?text=' + encodeURIComponent(`Hi, I want to visit the ${b.dataset.n} in Sector 12, Dwarka.`);
  }));
}
