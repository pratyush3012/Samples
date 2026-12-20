/* Jewellery: a velvet ring box opens, the gold ring rises out and turns, and the diamond throws small sparkles. */
import { smooth } from '../scene.js';
import { rbox, mat } from './kit.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const velvet = mat(THREE, 0x6e1430, { roughness: 0.9, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(0xc8506e) });
  const satin = mat(THREE, 0xf3e6d8, { roughness: 0.45, sheen: 0.6, sheenColor: new THREE.Color(0xffffff) });
  const gold = mat(THREE, 0xe0b25a, { metalness: 1, roughness: 0.16, clearcoat: 0.5 });
  const diamond = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0, transmission: 1, thickness: 0.6, ior: 2.4, dispersion: 4, iridescence: 0.4, flatShading: true });
  const box = new THREE.Group(); root.add(box);
  const base = new THREE.Mesh(rbox(THREE, 1.9, 1.9, 0.9, 0.3, 0.08), velvet); base.rotation.x = Math.PI / 2; base.position.y = -0.45; box.add(base);
  const pad = new THREE.Mesh(rbox(THREE, 1.6, 1.6, 0.12, 0.24, 0.05), satin); pad.rotation.x = Math.PI / 2; pad.position.y = 0.0; box.add(pad);
  const slit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.08), mat(THREE, 0x3b0a19)); slit.position.y = 0.06; box.add(slit);
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.0, -0.95); box.add(lidPivot);
  const lid = new THREE.Mesh(rbox(THREE, 1.9, 1.9, 0.5, 0.3, 0.08), velvet); lid.rotation.x = Math.PI / 2; lid.position.set(0, 0.25, 0.95); lidPivot.add(lid);
  const lidIn = new THREE.Mesh(rbox(THREE, 1.6, 1.6, 0.06, 0.24, 0.02), satin); lidIn.rotation.x = Math.PI / 2; lidIn.position.set(0, 0.01, 0.95); lidPivot.add(lidIn);
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 12), gold); hinge.rotation.z = Math.PI / 2; lidPivot.add(hinge);
  const ring = new THREE.Group(); root.add(ring);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 24, 96), gold); ring.add(band);
  const crown = new THREE.Group(); crown.position.y = 0.6; ring.add(crown);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.22, 8), gold); const a = i / 4 * Math.PI * 2 + Math.PI / 4; p.position.set(Math.cos(a) * 0.11, 0.04, Math.sin(a) * 0.11); p.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); crown.add(p); }
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.05, 0.1, 16), gold); crown.add(cup);
  const gem = new THREE.Mesh(new THREE.LatheGeometry([[0, -0.2], [0.2, 0.02], [0.17, 0.09], [0.1, 0.13], [0, 0.13]].map(p => new THREE.Vector2(p[0], p[1])), 8), diamond); gem.position.y = 0.17; crown.add(gem);
  const sp = new THREE.SphereGeometry(0.02, 8, 6); const spark = [];
  for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, opacity: 0 })); s.scale.set(0.4, 1.6, 0.4); s.userData.p = [(Math.random() - 0.5) * 1.6, 0.5 + Math.random() * 1.0, (Math.random() - 0.3) * 0.8, Math.random() * 6]; root.add(s); spark.push(s); }
  return {
    root, flat: true, fromObj: true,
    parts: [
      { obj: box, keys: [[0, { y: -0.6, rx: 0.08 }], [0.3, { rx: 0 }]] },
      { obj: lidPivot, keys: [[0, { rx: 0 }], [0.1, { rx: 0 }], [0.3, { rx: -1.75 }]] },
      { obj: ring, keys: [[0, { y: -0.45, rx: 0, s: 0.001 }], [0.28, { s: 0.001 }], [0.29, { s: 0.8 }], [0.5, { y: 0.55, z: 0.2, rx: -0.25, s: 1.15 }]] }
    ],
    update(t, open, prog) {
      if (prog > 0.45) ring.rotation.y = (t * 0.6) % (Math.PI * 2) * smooth(0.45, 0.55, prog);
      const on = smooth(0.55, 0.65, prog);
      spark.forEach((s, i) => { const [x, y, z, ph] = s.userData.p; s.position.set(x, y, z); const k = Math.max(0, Math.sin(t * 2.5 + ph)); s.material.opacity = on * k * k; s.rotation.y = t + ph; s.visible = on > 0.01; });
    },
    view: { side: -1.3, sideOpen: -1.0, y: 0.25, tilt: 0.22, roll: 0.05, scrollTurn: 0.3, shadowY: -1.15, spin: 0.05 },
    shadowSize: 4
  };
}
