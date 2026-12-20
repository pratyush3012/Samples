/* PG and hostel: a ready room builds up, bed frame, mattress, pillow and quilt, then the study lamp lights and the wifi signal comes on. */
import { smooth } from '../scene.js';
import { rbox, mat } from './kit.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const wood = mat(THREE, 0xb07d4f, { roughness: 0.5, clearcoat: 0.4 });
  const floor = new THREE.Mesh(rbox(THREE, 3.6, 2.8, 0.12, 0.2, 0.03), mat(THREE, 0xe9e2d6, { roughness: 0.7 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.05; root.add(floor);
  const frame = new THREE.Group(); root.add(frame);
  const fb = new THREE.Mesh(rbox(THREE, 1.4, 2.2, 0.16, 0.06, 0.03), wood); fb.rotation.x = Math.PI / 2; fb.position.y = -0.7; frame.add(fb);
  const head = new THREE.Mesh(rbox(THREE, 1.5, 0.8, 0.1, 0.08, 0.03), wood); head.position.set(0, -0.35, -1.12); frame.add(head);
  [[-0.65, -1.0], [0.65, -1.0], [-0.65, 1.0], [0.65, 1.0]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), wood); l.position.set(x, -0.9, z); frame.add(l); });
  const mattress = new THREE.Mesh(rbox(THREE, 1.3, 2.05, 0.24, 0.1, 0.07), mat(THREE, 0xf7f5f0, { roughness: 0.9, sheen: 0.6 })); mattress.rotation.x = Math.PI / 2; root.add(mattress);
  const pillow = new THREE.Mesh(rbox(THREE, 0.8, 0.4, 0.16, 0.16, 0.08), mat(THREE, 0xffffff, { roughness: 0.9, sheen: 0.7 })); root.add(pillow);
  const quilt = new THREE.Mesh(rbox(THREE, 1.36, 1.3, 0.08, 0.06, 0.04), mat(THREE, 0x3f6fb0, { roughness: 0.95, sheen: 0.8, sheenColor: new THREE.Color(0x9fc0ea) })); quilt.rotation.x = Math.PI / 2; quilt.geometry.translate(0, 0, 0); root.add(quilt);
  const desk = new THREE.Group(); root.add(desk);
  const dt = new THREE.Mesh(rbox(THREE, 0.9, 0.6, 0.06, 0.04, 0.02), wood); dt.rotation.x = Math.PI / 2; dt.position.y = -0.25; desk.add(dt);
  [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), wood); l.position.set(x, -0.64, z); desk.add(l); });
  const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 10), mat(THREE, 0x2b2b2b)); lampArm.position.set(0.25, 0.0, -0.1); lampArm.rotation.z = 0.3; desk.add(lampArm);
  const shadeM = mat(THREE, 0xf2c14e, { roughness: 0.4, emissive: 0xffd88a, emissiveIntensity: 0, side: THREE.DoubleSide });
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.18, 24, 1, true), shadeM); shade.position.set(0.17, 0.26, -0.1); shade.rotation.z = 0.7; desk.add(shade);
  const light = new THREE.PointLight(0xffd59a, 0, 3); light.position.set(0.1, 0.1, -0.1); desk.add(light);
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.22), mat(THREE, 0xd8443c)); book.position.set(-0.15, -0.19, 0.05); desk.add(book);
  const wifi = new THREE.Group(); root.add(wifi);
  const arcs = [0.18, 0.32, 0.46].map(r => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 40, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x2fae7a, emissive: 0x2fae7a, emissiveIntensity: 0.3, transparent: true, opacity: 0 })); m.rotation.z = Math.PI / 4; wifi.add(m); return m; });
  const wdot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), arcs[0].material.clone()); wifi.add(wdot);
  return {
    root, flat: true, fromObj: true,
    parts: [
      { obj: frame, keys: [[0, { x: -0.6, y: 0 }]] },
      { obj: mattress, keys: [[0, { x: -0.6, y: 1.6, rx: Math.PI / 2 + 0.3, s: 0.001 }], [0.16, { s: 0.001 }], [0.17, { s: 1 }], [0.27, { y: -0.47, rx: Math.PI / 2 }], [0.29, { y: -0.5 }], [0.3, { y: -0.48 }]] },
      { obj: pillow, keys: [[0, { x: -0.6, y: 1.6, z: -0.8, rz: 0.6, s: 0.001 }], [0.28, { s: 0.001 }], [0.29, { s: 1 }], [0.37, { y: -0.2, z: -0.82, rx: -0.5, rz: 0 }]] },
      { obj: quilt, keys: [[0, { x: -0.6, y: 0.5, z: 0.45, s: 0.001 }], [0.36, { s: 0.001 }], [0.37, { s: 1 }], [0.46, { y: -0.33 }], [0.49, { y: -0.31 }]] },
      { obj: desk, keys: [[0, { x: 2.8, y: 0, z: -0.6, s: 0.001 }], [0.46, { s: 0.001 }], [0.47, { s: 1 }], [0.56, { x: 1.05 }]] },
      { obj: wifi, keys: [[0, { x: 1.05, y: 1.05, z: -0.6, s: 0.001 }], [0.6, { s: 0.001 }], [0.61, { s: 1 }]] }
    ],
    update(t, open, prog) {
      const on = smooth(0.56, 0.6, prog); shadeM.emissiveIntensity = on * 1.2; light.intensity = on * 2.5;
      const w = smooth(0.62, 0.74, prog);
      wdot.material.opacity = w; arcs.forEach((a, i) => { const k = smooth(0.62 + i * 0.04, 0.66 + i * 0.04, prog); a.material.opacity = k * (0.7 + 0.3 * Math.sin(t * 3 - i)); });
    },
    view: { side: -1.3, sideOpen: -1.0, y: 0.2, tilt: 0.3, roll: 0.03, scrollTurn: -0.18, shadowY: -1.12, spin: 0.03 },
    shadowSize: 5
  };
}
