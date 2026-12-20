/* School: a hardcover school book opens and the campus pops up from its pages, building, clock tower, trees and a yellow school bus, then the flag goes up. */
import { smooth } from '../scene.js';
import { rbox, mat, tex } from './kit.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const navy = mat(THREE, 0x1d3557, { roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const gold = mat(THREE, 0xd9ad5b, { metalness: 1, roughness: 0.25 });
  const lines = tex(THREE, 512, 512, (x, w, h) => {
    x.fillStyle = '#fbf7ee'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(70,110,170,0.18)'; x.lineWidth = 3; for (let y = 40; y < h; y += 34) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    x.strokeStyle = 'rgba(200,80,70,0.25)'; x.beginPath(); x.moveTo(60, 0); x.lineTo(60, h); x.stroke();
  });
  const paper = mat(THREE, 0xffffff, { map: lines, roughness: 0.85 });
  const edge = mat(THREE, 0xf1e9d8, { roughness: 0.9 });
  const brick = mat(THREE, 0xc65a3e, { roughness: 0.7 });
  const cream = mat(THREE, 0xf4ecdc, { roughness: 0.55 });
  const roofM = mat(THREE, 0x2b4a6f, { roughness: 0.4, clearcoat: 0.4 });
  const win = mat(THREE, 0xbfd9ee, { roughness: 0.12, metalness: 0.15, emissive: 0xffd27a, emissiveIntensity: 0 });
  const leaf = mat(THREE, 0x5f9e5a, { roughness: 0.8 });
  const trunkM = mat(THREE, 0x8a5a3a, { roughness: 0.8 });

  /* the book: left half fixed, right half hinged on the spine */
  const W = 1.75, D = 2.5, PT = 0.14, CT = 0.07, TOP = -0.84;
  const book = new THREE.Group(); root.add(book);
  const lc = new THREE.Mesh(rbox(THREE, W + 0.06, D + 0.1, CT, 0.06, 0.02), navy); lc.rotation.x = Math.PI / 2; lc.position.set(-W / 2, TOP - PT, 0); book.add(lc);
  const lp = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, PT, D - 0.06), [edge, edge, paper, edge, edge, edge]); lp.position.set(-W / 2, TOP - PT / 2, 0); book.add(lp);
  const hinge = new THREE.Group(); hinge.position.set(0, TOP, 0); book.add(hinge);
  const rp = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, PT, D - 0.06), [edge, edge, paper, edge, edge, edge]); rp.position.set(W / 2, -PT / 2, 0); hinge.add(rp);
  const rc = new THREE.Mesh(rbox(THREE, W + 0.06, D + 0.1, CT, 0.06, 0.02), navy); rc.rotation.x = Math.PI / 2; rc.position.set(W / 2, -PT, 0); hinge.add(rc);
  /* gold crest on the outside of the cover, seen while the book is closed */
  const crestT = tex(THREE, 256, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.strokeStyle = '#e8c27a'; x.lineWidth = 10; x.beginPath(); x.arc(w / 2, h / 2, 100, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 6; x.beginPath(); x.moveTo(78, 150); x.lineTo(128, 80); x.lineTo(178, 150); x.closePath(); x.stroke();
    x.beginPath(); x.moveTo(98, 170); x.lineTo(158, 170); x.stroke();
  });
  const crest = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: crestT, transparent: true })); crest.rotation.x = Math.PI / 2; crest.position.set(W / 2, -PT - CT - 0.004, -0.2); hinge.add(crest);
  [0.75, 0.95].forEach((z, i) => { const bar = new THREE.Mesh(new THREE.BoxGeometry(i ? 0.6 : 1.0, 0.01, 0.08), gold); bar.position.set(W / 2, -PT - CT - 0.006, z); hinge.add(bar); });
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.005, 0.9), mat(THREE, 0xc0392b, { roughness: 0.6 })); ribbon.position.set(0.35, TOP + 0.004, 1.5); book.add(ribbon);

  /* pop up pieces stand on the open pages, hinged at their back edge */
  const pop = (x, z, make) => { const g = new THREE.Group(); g.position.set(x, TOP, z); make(g); book.add(g); return g; };
  const windows = (grp, w, z, rows) => { const n = Math.max(2, Math.round(w / 0.3)); for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 0.02), win); m.position.set(-w / 2 + (i + 0.5) * w / n, 0.28 + r * 0.36, z); grp.add(m); } };
  const wing = (x, z) => pop(x, z, g => {
    const w = 0.95, h = 0.82, d = 0.6;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), brick); b.position.set(0, h / 2, d / 2); g.add(b);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.06, d + 0.05), cream); trim.position.set(0, h, d / 2); g.add(trim);
    windows(g, w, d + 0.011, 2);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.62, 0.38, 4, 1), roofM); roof.rotation.y = Math.PI / 4; roof.scale.set(1.12, 1, 0.72); roof.position.set(0, h + 0.2, d / 2); g.add(roof);
  });
  const wingL = wing(-0.98, -0.75), wingR = wing(0.98, -0.75);
  let handH, handM;
  const centre = pop(0, -0.8, g => {
    const w = 0.95, h = 1.12, d = 0.75;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cream); b.position.set(0, h / 2, d / 2); g.add(b);
    const door = new THREE.Mesh(rbox(THREE, 0.34, 0.5, 0.04, 0.16, 0.01), roofM); door.position.set(0, 0.25, d + 0.01); g.add(door);
    const steps = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.14), edge); steps.position.set(0, 0.025, d + 0.07); g.add(steps);
    [-0.3, 0.3].forEach(x => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.02), win); m.position.set(x, 0.72, d + 0.011); g.add(m); });
    const tw = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.5, 0.52), cream); tw.position.set(0, h + 0.25, d / 2); g.add(tw);
    const tr = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.5, 4), roofM); tr.rotation.y = Math.PI / 4; tr.position.set(0, h + 0.75, d / 2); g.add(tr);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.17, 40), mat(THREE, 0xffffff, { roughness: 0.35 })); face.position.set(0, h + 0.27, d / 2 + 0.262); g.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.014, 8, 40), gold); rim.position.copy(face.position); g.add(rim);
    handH = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.09, 0.008), roofM); handH.geometry.translate(0, 0.045, 0); handH.position.set(0, h + 0.27, d / 2 + 0.268); g.add(handH);
    handM = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.14, 0.008), roofM); handM.geometry.translate(0, 0.07, 0); handM.position.set(0, h + 0.27, d / 2 + 0.272); g.add(handM);
  });
  const tree = (x, z) => pop(x, z, g => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.32, 10), trunkM); t.position.set(0, 0.16, 0.06); g.add(t);
    [[0, 0.46, 0.19], [0.1, 0.38, 0.13], [-0.09, 0.4, 0.13]].forEach(([dx, y, r]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), leaf); l.position.set(dx, y, 0.06); g.add(l); });
  });
  const treeL = tree(-1.45, 0.05), treeR = tree(1.42, 0.3), treeM = tree(-0.55, 0.45);
  const bus = pop(0.55, 0.55, g => {
    const yel = mat(THREE, 0xf2b705, { roughness: 0.45, clearcoat: 0.4 });
    const body = new THREE.Mesh(rbox(THREE, 0.95, 0.34, 0.4, 0.07, 0.03), yel); body.position.set(0, 0.24, 0.2); g.add(body);
    const glass = mat(THREE, 0x2c3e50, { roughness: 0.15, metalness: 0.3 });
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.01), glass); m.position.set(-0.32 + i * 0.19, 0.3, 0.405); g.add(m); }
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.03, 0.01), mat(THREE, 0x1f1f1f)); stripe.position.set(0, 0.17, 0.405); g.add(stripe);
    [-0.28, 0.28].forEach(x => [0.02, 0.38].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 18), mat(THREE, 0x222222, { roughness: 0.8 })); w.rotation.x = Math.PI / 2; w.position.set(x, 0.07, z); g.add(w); }));
  });
  /* flag pole on the right page */
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.5, 12), mat(THREE, 0xdfe3e8, { metalness: 1, roughness: 0.3 })); pole.position.set(1.5, TOP + 0.75, -0.55); book.add(pole);
  const flagT = tex(THREE, 192, 128, (x, w, h) => { x.fillStyle = '#ff9933'; x.fillRect(0, 0, w, h / 3); x.fillStyle = '#ffffff'; x.fillRect(0, h / 3, w, h / 3); x.fillStyle = '#138808'; x.fillRect(0, 2 * h / 3, w, h / 3); x.strokeStyle = '#000080'; x.lineWidth = 3; x.beginPath(); x.arc(w / 2, h / 2, h / 8, 0, Math.PI * 2); x.stroke(); });
  const fg = new THREE.PlaneGeometry(0.46, 0.3, 12, 4); fg.translate(0.23, 0, 0);
  const flag = new THREE.Mesh(fg, mat(THREE, 0xffffff, { map: flagT, side: THREE.DoubleSide, roughness: 0.7 })); book.add(flag);
  const fpos = fg.attributes.position, base = fpos.array.slice();

  const up = (a, b, s = 1) => [[0, { rx: 0.55, s: 0.001 }], [a, { rx: 0.55, s: 0.001 }], [a + 0.005, { sx: s, sz: s, sy: 0.04 * s }], [b, { sy: s * 1.04, rx: -0.1 }], [b + 0.04, { sy: s, rx: 0 }]];
  return {
    root, flat: true, fromObj: true,
    parts: [
      { obj: book, keys: [[0, { y: 0.15, ry: 0.35, rx: 0.12 }], [0.22, { y: 0, ry: 0, rx: 0 }]] },
      { obj: hinge, keys: [[0, { rz: Math.PI - 0.02 }], [0.03, { rz: Math.PI - 0.02 }], [0.24, { rz: 0 }]] },
      { obj: centre, keys: up(0.24, 0.38) }, { obj: wingL, keys: up(0.3, 0.43) }, { obj: wingR, keys: up(0.34, 0.47) },
      { obj: treeL, keys: up(0.44, 0.53, 1.1) }, { obj: treeR, keys: up(0.47, 0.56, 0.9) }, { obj: treeM, keys: up(0.5, 0.59, 0.75) },
      { obj: bus, keys: [[0, { x: 1.3, rx: 0.55, s: 0.001 }], [0.52, { rx: 0.55, s: 0.001 }], [0.525, { sx: 1, sz: 1, sy: 0.04 }], [0.62, { sy: 1, rx: 0 }], [0.72, { x: 0.45 }]] }
    ],
    update(t, open, prog) {
      handM.rotation.z = -prog * Math.PI * 6; handH.rotation.z = -prog * Math.PI * 0.6;
      win.emissiveIntensity = smooth(0.6, 0.7, prog) * 0.55;
      const pv = smooth(0.18, 0.3, prog); pole.scale.set(1, Math.max(0.001, pv), 1); pole.position.y = TOP + 0.75 * pv; pole.visible = pv > 0.01;
      const f = smooth(0.62, 0.78, prog); flag.position.set(1.51, TOP + 0.3 + f * 1.05, -0.55); flag.visible = f > 0.01;
      for (let i = 0; i < fpos.count; i++) { const x = base[i * 3]; fpos.array[i * 3 + 2] = Math.sin(x * 10 - t * 5) * 0.045 * x; }
      fpos.needsUpdate = true;
    },
    view: { side: -1.3, sideOpen: -1.0, y: 0.1, tilt: 0.42, roll: 0.03, scrollTurn: -0.12, shadowY: -1.0, spin: 0.02 },
    shadowSize: 5
  };
}
