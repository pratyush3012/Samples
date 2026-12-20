/* Lipstick in a ribbed gold case. The cap lifts and the bullet twists up on scroll. */
import { smooth } from '../scene.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xd8b27a, metalness: 1, roughness: 0.22, clearcoat: 0.5 });
  const goldDark = new THREE.MeshPhysicalMaterial({ color: 0xb48c57, metalness: 1, roughness: 0.3 });
  const plum = new THREE.MeshPhysicalMaterial({ color: 0x4a1d3a, roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 });
  const lip = new THREE.MeshPhysicalMaterial({ color: 0xb3123f, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2, sheen: 0.5, sheenColor: new THREE.Color(0xff8aa8) });
  /* base: plum lacquer with gold band */
  const base = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.5, 64), plum); b.position.y = -0.75; base.add(b);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.16, 64), gold); band.position.y = -0.02; base.add(band);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.44, 0.06, 64), goldDark); foot.position.y = -1.52; base.add(foot);
  const stick = new THREE.Group(); stick.add(base); root.add(stick);
  /* inner ribbed sleeve */
  const sleeve = new THREE.Group();
  const prof = []; for (let i = 0; i <= 40; i++) { const y = i / 40 * 0.9; prof.push(new THREE.Vector2(0.38 + (i % 2 ? 0.012 : 0), y)); }
  const s = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), gold); sleeve.add(s);
  /* bullet with the slanted tip */
  const bp = [[0, 0], [0.3, 0], [0.3, 0.9], [0.29, 0.95], [0, 0.95]].map(p => new THREE.Vector2(p[0], p[1]));
  const bg = new THREE.LatheGeometry(bp, 64);
  const pos = bg.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const lim = 0.55 + v.x * 0.55; if (v.y > lim) v.y = lim; pos.setXYZ(i, v.x, v.y, v.z); }
  bg.computeVertexNormals();
  const bullet = new THREE.Mesh(bg, lip); bullet.position.y = 0.5; sleeve.add(bullet);
  stick.add(sleeve);
  /* cap */
  const cap = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 1.35, 64, 1, true), plum); c.position.y = 0.675; cap.add(c);
  const ct = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.06, 64), gold); ct.position.y = 1.36; cap.add(ct);
  const cr = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.012, 8, 64), gold); cr.rotation.x = Math.PI / 2; cr.position.y = 0.01; cap.add(cr);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.455, 0.455, 1.34, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x2a0f20, side: THREE.BackSide, roughness: 0.7 })); inner.position.y = 0.675; cap.add(inner);
  root.add(cap);
  /* swatch card and the colour stroke the lipstick leaves on it */
  const card = new THREE.Group();
  const cardMesh = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.03, 1.5), new THREE.MeshPhysicalMaterial({ color: 0xfbf6f1, roughness: 0.8, sheen: 0.3 }));
  card.add(cardMesh);
  /* four shades, swatched one under another */
  const SHADES = [0xb3545e, 0xe23b26, 0xa50a2c, 0x5a0d31].map(c => new THREE.Color(c));
  const ROWZ = [-0.45, -0.15, 0.15, 0.45];
  const strokes = SHADES.map((c, i) => { const g = new THREE.PlaneGeometry(1, 0.22, 1, 1); g.translate(0.5, 0, 0); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.35, clearcoat: 0.9, clearcoatRoughness: 0.15 })); m.position.set(-0.95, 0.02, ROWZ[i]); card.add(m); return m; });
  card.position.set(0.6, -1.6, 0.7); card.rotation.set(0.38, -0.3, 0); root.add(card);
  root.position.y = 0.1;
  /* the process: uncap, twist the colour up, then swatch it across a card */
  const tipStart = new THREE.Vector3(), tipEnd = new THREE.Vector3();
  return {
    root, flat: true,
    parts: [
      { obj: cap, keys: [[0, { y: -0.08 }], [0.18, { y: -0.08 }], [0.34, { y: 1.3, x: 1.5, rz: -0.7 }], [0.6, { y: 0.9, x: 1.8, rz: -1.3 }]] },
      { obj: sleeve, keys: [[0, { y: -0.75 }], [0.3, { y: -0.75 }], [0.46, { y: 0.12, ry: Math.PI * 1.4 }]] },
      { obj: card, keys: [[0, { x: 0.6, y: -1.6, z: 0.7, rx: 0.55, ry: -0.25, s: 0.001 }], [0.44, { s: 0.001 }], [0.52, { s: 1.35 }]] },
      { obj: stick, keys: [[0, {}]] }
    ],
    update(t, open, prog) {
      const L = 1.85, A = 0.58, STEP = 0.085, DUR = 0.065;
      let c = 0, tipx = 0, tipz = ROWZ[0], lift = 0;
      strokes.forEach((m, i) => { const a = A + i * STEP; const k = smooth(a, a + DUR, prog); m.scale.set(Math.max(0.001, k * L), 1, 1); if (prog >= a - 0.012) c = i; });
      { const a = A + c * STEP, k = smooth(a, a + DUR, prog); tipx = k * L; tipz = ROWZ[c];
        const gapA = a + DUR, gapB = A + (c + 1) * STEP;
        if (c < 3 && prog > gapA) { const g = Math.min(1, (prog - gapA) / (gapB - gapA)); tipx = L * (1 - g); tipz = ROWZ[c] + (ROWZ[c + 1] - ROWZ[c]) * g; lift = Math.sin(g * Math.PI) * 0.35; } }
      /* the bullet changes to the shade being swatched */
      const nxt = c < 3 && prog > A + c * STEP + DUR ? c + 1 : c;
      lip.color.lerp(SHADES[prog < A - 0.04 ? 2 : nxt], 0.12);
      const lean = smooth(0.5, 0.58, prog) * (1 - smooth(0.94, 0.99, prog));
      card.updateMatrix();
      tipEnd.set(-0.95 + tipx, 0.04 + lift, tipz).applyMatrix4(card.matrix);
      stick.rotation.set(0, -0.35, lean * Math.PI * 0.74);
      tipStart.set(0, 1.62, 0).applyEuler(stick.rotation);
      const want = tipEnd.clone().sub(tipStart);
      stick.position.set(want.x * lean, want.y * lean, want.z * lean);
    },
    view: { side: -1.3, sideOpen: -1.0, zoom: [[0, 10], [0.4, 11], [0.7, 11.5], [1, 11.5]], y: 0.25, tilt: 0.22, roll: 0.15, scrollTurn: 0.08, shadowY: -1.9, spin: 0 },
    shadowSize: 3.4
  };
}
