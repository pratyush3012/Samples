/* School: the building rises block by block, the roof and clock tower settle, the clock hands turn, then the flag goes up. */
import { smooth } from '../scene.js';
import { rbox, mat, tex } from './kit.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const brick = mat(THREE, 0xc45a3c, { roughness: 0.7 });
  const cream = mat(THREE, 0xf3ead8, { roughness: 0.55 });
  const roofM = mat(THREE, 0x2f4a6b, { roughness: 0.45, clearcoat: 0.3 });
  const win = mat(THREE, 0xbcd8ef, { roughness: 0.1, metalness: 0.2, emissive: 0xffd88a, emissiveIntensity: 0 });
  const grass = mat(THREE, 0x8cc27a, { roughness: 0.85 });
  const ground = new THREE.Mesh(rbox(THREE, 4.6, 3.0, 0.2, 0.3, 0.05), grass); ground.rotation.x = -Math.PI / 2; ground.position.y = -1.1; root.add(ground);
  const path = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 1.2), cream); path.position.set(0, -0.99, 1.0); root.add(path);
  const wingL = new THREE.Group(), wingR = new THREE.Group(), centre = new THREE.Group();
  const mk = (grp, w, h, d, x) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), brick); b.position.y = h / 2; grp.add(b);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.08, d + 0.06), cream); trim.position.y = h; grp.add(trim);
    const n = Math.round(w / 0.42); for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const wn = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.02), win); wn.position.set(-w / 2 + (i + 0.5) * w / n, 0.35 + r * 0.5, d / 2 + 0.011); grp.add(wn); }
    grp.position.set(x, -1.0, 0); root.add(grp);
  };
  mk(wingL, 1.3, 1.0, 1.0, -1.25); mk(wingR, 1.3, 1.0, 1.0, 1.25);
  const cb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 1.2), cream); cb.position.y = 0.7; centre.add(cb);
  const door = new THREE.Mesh(rbox(THREE, 0.4, 0.6, 0.05, 0.18, 0.01), roofM); door.position.set(0, 0.3, 0.61); centre.add(door);
  centre.position.set(0, -1.0, 0.1); root.add(centre);
  const roofs = [-1.25, 1.25].map(x => { const g = new THREE.Group(); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.82, 0.5, 4, 1), roofM); r.rotation.y = Math.PI / 4; r.scale.set(1.15, 1, 0.75); g.add(r); g.position.set(x, 0.25, 0); root.add(g); return g; });
  const tower = new THREE.Group();
  const tb = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), cream); tower.add(tb);
  const tr = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.6, 4), roofM); tr.rotation.y = Math.PI / 4; tr.position.y = 0.65; tower.add(tr);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.24, 40), mat(THREE, 0xffffff, { roughness: 0.4 })); face.position.z = 0.352; tower.add(face);
  const handH = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.01), roofM); handH.geometry.translate(0, 0.07, 0); handH.position.z = 0.36; tower.add(handH);
  const handM = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 0.01), roofM); handM.geometry.translate(0, 0.1, 0); handM.position.z = 0.365; tower.add(handM);
  root.add(tower);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.6, 12), mat(THREE, 0xd9dce0, { metalness: 1, roughness: 0.3 })); pole.position.set(1.85, -0.2, 0.95); root.add(pole);
  const flagT = tex(THREE, 192, 128, (x, w, h) => { x.fillStyle = '#ff9933'; x.fillRect(0, 0, w, h / 3); x.fillStyle = '#ffffff'; x.fillRect(0, h / 3, w, h / 3); x.fillStyle = '#138808'; x.fillRect(0, 2 * h / 3, w, h / 3); x.strokeStyle = '#000080'; x.lineWidth = 3; x.beginPath(); x.arc(w / 2, h / 2, h / 8, 0, Math.PI * 2); x.stroke(); });
  const fg = new THREE.PlaneGeometry(0.6, 0.4, 12, 4); fg.translate(0.3, 0, 0);
  const flag = new THREE.Mesh(fg, mat(THREE, 0xffffff, { map: flagT, side: THREE.DoubleSide, roughness: 0.7 })); root.add(flag);
  const fpos = fg.attributes.position, base = fpos.array.slice();
  const grow = (a, b) => [[0, { sy: 0.001 }], [a, { sy: 0.001 }], [b, { sy: 1 }]];
  return {
    root, flat: true, fromObj: true,
    parts: [
      { obj: centre, keys: [[0, { sy: 0.3 }], [0.04, { sy: 0.3 }], [0.18, { sy: 1 }]] }, { obj: wingL, keys: grow(0.12, 0.26) }, { obj: wingR, keys: grow(0.18, 0.32) },
      { obj: roofs[0], keys: [[0, { x: -1.25, y: 2.2, s: 0.001 }], [0.3, { s: 0.001 }], [0.31, { s: 1 }], [0.4, { y: 0.25 }]] },
      { obj: roofs[1], keys: [[0, { x: 1.25, y: 2.2, s: 0.001 }], [0.33, { s: 0.001 }], [0.34, { s: 1 }], [0.43, { y: 0.25 }]] },
      { obj: tower, keys: [[0, { x: 0, y: 2.8, z: 0.1, s: 0.001 }], [0.38, { s: 0.001 }], [0.39, { s: 1 }], [0.5, { y: 0.75 }]] }
    ],
    update(t, open, prog) {
      handM.rotation.z = -prog * Math.PI * 8; handH.rotation.z = -prog * Math.PI * 0.7;
      win.emissiveIntensity = smooth(0.5, 0.6, prog) * 0.6;
      const up = smooth(0.58, 0.74, prog); flag.position.set(1.86, -0.85 + up * 1.35, 0.95); flag.visible = up > 0.01;
      for (let i = 0; i < fpos.count; i++) { const x = base[i * 3]; fpos.array[i * 3 + 2] = Math.sin(x * 9 - t * 5) * 0.05 * x; }
      fpos.needsUpdate = true;
    },
    view: { side: -1.3, sideOpen: -1.0, y: 0.15, tilt: 0.3, roll: 0.04, scrollTurn: -0.22, shadowY: -1.12, spin: 0.03 },
    shadowSize: 5.5
  };
}
