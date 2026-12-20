/* Pathology lab: four test tubes drop into a rack, each fills with a sample, then the report card rises with three ticks. */
import { smooth } from '../scene.js';
import { rbox, mat, tick } from './kit.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const rackMat = mat(THREE, 0x2f6fd1, { roughness: 0.35, clearcoat: 0.6 });
  const white = mat(THREE, 0xf6f8fb, { roughness: 0.4, clearcoat: 0.5 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transmission: 0.95, thickness: 0.1, ior: 1.4, transparent: true, opacity: 0.55 });
  const cols = [0xd8423c, 0xf2b632, 0x46b98a, 0x7e63d6];
  const rack = new THREE.Group(); root.add(rack);
  const top = new THREE.Mesh(rbox(THREE, 3.0, 0.7, 0.16, 0.1, 0.03), rackMat); top.rotation.x = Math.PI / 2; top.position.y = 0.2; rack.add(top);
  const bot = new THREE.Mesh(rbox(THREE, 3.0, 0.7, 0.16, 0.1, 0.03), rackMat); bot.rotation.x = Math.PI / 2; bot.position.y = -0.85; rack.add(bot);
  [-1.4, 1.4].forEach(x => { const p = new THREE.Mesh(rbox(THREE, 0.16, 1.2, 0.6, 0.05, 0.02), rackMat); p.position.set(x, -0.32, 0); rack.add(p); });
  const tubes = [], liq = [], caps = [];
  cols.forEach((c, i) => {
    const g = new THREE.Group(); g.position.x = -1.05 + i * 0.7;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.6, 32, 1, true), glass); t.position.y = 0.0; g.add(t);
    const end = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glass); end.position.y = -0.8; g.add(end);
    const lm = mat(THREE, c, { roughness: 0.2, clearcoat: 1, transmission: 0.3, thickness: 0.3 });
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 1, 28), lm); l.geometry.translate(0, 0.5, 0); l.position.y = -0.8; g.add(l);
    const lb = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lm); lb.position.y = -0.8; g.add(lb);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.22, 28), mat(THREE, c, { roughness: 0.35, clearcoat: 0.6 })); cap.position.y = 0.88; g.add(cap);
    rack.add(g); tubes.push(g); liq.push(l); caps.push(cap);
  });
  /* report card */
  const card = new THREE.Group();
  card.add(new THREE.Mesh(rbox(THREE, 1.7, 2.1, 0.05, 0.1, 0.02), white));
  const head = new THREE.Mesh(rbox(THREE, 1.4, 0.22, 0.02, 0.05, 0.005), rackMat); head.position.set(0, 0.75, 0.04); card.add(head);
  const ticks = [];
  for (let i = 0; i < 3; i++) {
    const bar = new THREE.Mesh(rbox(THREE, 0.8, 0.1, 0.02, 0.04, 0.005), mat(THREE, 0xdfe6ef)); bar.position.set(-0.2, 0.3 - i * 0.42, 0.04); card.add(bar);
    const tk = tick(THREE, 0x2fae7a, 0.42); tk.position.set(0.52, 0.3 - i * 0.42, 0.06); card.add(tk); ticks.push(tk);
  }
  root.add(card);
  const keys = [{ obj: rack, keys: [[0, { y: -0.3, rx: 0.15 }], [0.5, { rx: 0.05 }]] }];
  tubes.forEach((g, i) => { const a = 0.05 + i * 0.06; keys.push({ obj: g, keys: [[0, { y: 1.5 + i * 0.22, rz: (i - 1.5) * 0.35, s: 1 }], [a + 0.1, { y: 0, rz: 0 }], [a + 0.12, { y: 0.05 }], [a + 0.14, { y: 0 }]] }); });
  keys.push({ obj: card, keys: [[0, { x: 1.2, y: -0.4, z: -0.8, s: 0.001 }], [0.58, { s: 0.001 }], [0.6, { s: 0.6 }], [0.72, { x: 1.95, y: 0.5, z: -0.9, ry: -0.35, s: 1 }]] });
  return {
    root, flat: true, fromObj: true, parts: keys,
    update(t, open, prog) {
      liq.forEach((l, i) => { const a = 0.32 + i * 0.05; l.scale.y = 0.02 + smooth(a, a + 0.08, prog) * 0.95; l.visible = prog > a - 0.01; });
      ticks.forEach((tk, i) => { const a = 0.72 + i * 0.03; tk.geometry.setDrawRange(0, Math.floor(tk.geometry.index.count * smooth(a, a + 0.04, prog) / 3) * 3); });
      caps.forEach((c, i) => { c.rotation.y = smooth(0.3 + i * 0.05, 0.4 + i * 0.05, prog) * Math.PI * 2; });
    },
    view: { side: -1.3, sideOpen: -1.0, y: 0.15, tilt: 0.18, roll: 0.05, scrollTurn: 0.08, shadowY: -1.1, spin: 0.02 },
    shadowSize: 5
  };
}
