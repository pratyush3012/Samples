/* CA and tax: papers land in a neat stack, a calculator slides in, growth bars rise, then a stamp presses a green tick onto the file. */
import { smooth } from '../scene.js';
import { rbox, mat, tex, tick } from './kit.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const paperT = tex(THREE, 256, 330, (x, w, h) => { x.fillStyle = '#fdfdfb'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f3b63'; x.fillRect(24, 26, 120, 14); x.fillStyle = '#c9d1dc'; for (let i = 0; i < 9; i++) x.fillRect(24, 64 + i * 26, i % 3 === 2 ? 130 : 200, 8); x.fillStyle = '#1f3b63'; x.fillRect(160, 290, 70, 10); });
  const paperM = mat(THREE, 0xffffff, { map: paperT, roughness: 0.8 });
  const sheets = [];
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.02, 1.95), [mat(THREE, 0xf2f2ee), mat(THREE, 0xf2f2ee), paperM, mat(THREE, 0xf2f2ee), mat(THREE, 0xf2f2ee), mat(THREE, 0xf2f2ee)]); root.add(s); sheets.push(s); }
  const folder = new THREE.Mesh(rbox(THREE, 1.62, 2.06, 0.05, 0.06, 0.02), mat(THREE, 0x1f3b63, { roughness: 0.6 })); folder.rotation.x = -Math.PI / 2; folder.position.set(-0.6, -0.92, 0); root.add(folder);
  /* calculator */
  const calc = new THREE.Group(); root.add(calc);
  calc.add(new THREE.Mesh(rbox(THREE, 0.8, 1.15, 0.12, 0.08, 0.03), mat(THREE, 0x2b2f36, { roughness: 0.4, clearcoat: 0.5 })));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.22), new THREE.MeshBasicMaterial({ color: 0xb9e3c6 })); scr.position.set(0, 0.38, 0.065); calc.add(scr);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const k = new THREE.Mesh(rbox(THREE, 0.13, 0.11, 0.04, 0.03, 0.01), mat(THREE, c === 3 ? 0xf29a3a : 0xe8eaee, { roughness: 0.4 })); k.position.set(-0.24 + c * 0.16, 0.12 - r * 0.15, 0.075); calc.add(k); }
  /* growth bars */
  const bars = []; const cols = [0x9fb6d6, 0x6f93c4, 0x3f6fb0, 0x2fae7a];
  cols.forEach((c, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1, 0.22), mat(THREE, c, { roughness: 0.35, clearcoat: 0.6 })); b.geometry.translate(0, 0.5, 0); b.position.set(0.7 + i * 0.3, -0.92, -0.7); root.add(b); bars.push([b, 0.35 + i * 0.28]); });
  /* stamp */
  const stamp = new THREE.Group(); root.add(stamp);
  const sb = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.14, 32), mat(THREE, 0x2a2a2a)); stamp.add(sb);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.5, 20), mat(THREE, 0x9a6a3f, { roughness: 0.4, clearcoat: 0.6 })); sh.position.y = 0.32; stamp.add(sh);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), mat(THREE, 0x9a6a3f, { roughness: 0.4, clearcoat: 0.6 })); knob.position.y = 0.62; stamp.add(knob);
  const seal = new THREE.Group(); root.add(seal);
  const sring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 8, 48), mat(THREE, 0x2fae7a)); sring.rotation.x = Math.PI / 2; seal.add(sring);
  const tk = tick(THREE, 0x2fae7a, 0.38); tk.rotation.x = -Math.PI / 2; seal.add(tk);
  const parts = sheets.map((s, i) => { const a = 0.04 + i * 0.04; const y = -0.88 + i * 0.025; return { obj: s, keys: [[0, { x: -0.6 + (i - 2) * 0.35, y: 0.2 + i * 0.28, z: 0.3, rx: 0.5, ry: (i - 2) * 0.35, s: 1 }], [a + 0.1, { x: -0.6 + (i % 2) * 0.02, y, z: 0, rx: 0, ry: (i - 2) * 0.03 }]] }; });
  parts.push({ obj: calc, keys: [[0, { x: 3, y: -0.86, z: 0.8, rx: -Math.PI / 2, rz: 0.6, s: 0.001 }], [0.26, { s: 0.001 }], [0.27, { s: 1 }], [0.38, { x: 0.95, z: 0.65, rz: -0.2 }]] });
  parts.push({ obj: stamp, keys: [[0, { x: -0.5, y: 2.2, z: 0.1, s: 0.001 }], [0.58, { s: 0.001 }], [0.6, { s: 1 }], [0.66, { y: 0.5 }], [0.7, { y: -0.72 }], [0.74, { y: 0.9, x: -1.6 }]] });
  return {
    root, flat: true, fromObj: true, parts,
    update(t, open, prog) {
      bars.forEach(([b, h], i) => { b.scale.y = 0.01 + smooth(0.4 + i * 0.04, 0.5 + i * 0.04, prog) * h; });
      const on = prog > 0.7; seal.visible = on; seal.position.set(-0.5, -0.76, 0.1);
      tk.geometry.setDrawRange(0, Math.floor(tk.geometry.index.count * smooth(0.7, 0.74, prog) / 3) * 3);
      sring.scale.setScalar(smooth(0.7, 0.72, prog));
    },
    view: { side: -1.3, sideOpen: -1.0, y: 0.2, tilt: 0.45, roll: 0.04, scrollTurn: 0.2, shadowY: -0.95, spin: 0.03 },
    shadowSize: 5
  };
}
