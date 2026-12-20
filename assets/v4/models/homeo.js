/* Homeopathy: sweet white pills pour into a small glass bottle, the cap screws on, and two leaves drift around. */
import { smooth } from '../scene.js';
import { mat, rbox } from './kit.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xf4efe6, roughness: 0.03, transmission: 0.95, thickness: 0.25, ior: 1.45, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
  const capMat = mat(THREE, 0x2e6b4f, { roughness: 0.35, clearcoat: 0.8 });
  const pillMat = mat(THREE, 0xffffff, { roughness: 0.35, sheen: 0.6, sheenColor: new THREE.Color(0xfff8ea) });
  const prof = [[0, -1.2], [0.62, -1.2], [0.7, -1.1], [0.7, 0.45], [0.55, 0.75], [0.32, 0.85], [0.32, 1.1], [0, 1.1]].map(p => new THREE.Vector2(p[0], p[1]));
  const bottle = new THREE.Group(); root.add(bottle);
  bottle.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 64), glass));
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.715, 0.715, 0.7, 64, 1, true, -1.2, 2.4), mat(THREE, 0xf3e7c9, { roughness: 0.7, side: THREE.DoubleSide })); label.position.y = -0.25; bottle.add(label);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.718, 0.718, 0.08, 64, 1, true, -1.2, 2.4), mat(THREE, 0x2e6b4f, { side: THREE.DoubleSide })); stripe.position.y = -0.05; bottle.add(stripe);
  /* pills inside, revealed as they land */
  const N = 70, pg = new THREE.SphereGeometry(0.07, 14, 10);
  const pills = new THREE.InstancedMesh(pg, pillMat, N); bottle.add(pills);
  const dummy = new THREE.Object3D(); const rest = [];
  for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.56; rest.push([Math.cos(a) * r, -1.12 + (i / N) * 1.1 + Math.random() * 0.06, Math.sin(a) * r, Math.random()]); }
  const cap = new THREE.Group();
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.42, 48), capMat); cap.add(c1);
  for (let i = 0; i < 24; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.38, 0.03), capMat); const a = i / 24 * Math.PI * 2; r.position.set(Math.cos(a) * 0.405, 0, Math.sin(a) * 0.405); cap.add(r); }
  root.add(cap);
  const leafMat = mat(THREE, 0x6fae6b, { roughness: 0.5, side: THREE.DoubleSide });
  const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(0.35, 0.35, 0, 0.9); leafShape.quadraticCurveTo(-0.35, 0.35, 0, 0);
  const leaves = [0, 1].map(i => { const l = new THREE.Mesh(new THREE.ShapeGeometry(leafShape, 12), leafMat); root.add(l); return l; });
  return {
    root, flat: true, fromObj: true,
    parts: [
      { obj: bottle, keys: [[0, { y: -0.2, rz: 0.08 }], [0.5, { rz: 0 }]] },
      { obj: cap, keys: [[0, { x: 1.4, y: 1.4, rz: -0.6 }], [0.52, { x: 1.3, y: 1.3, rz: -0.5 }], [0.62, { x: 0, y: 1.25, rz: 0 }], [0.7, { y: 1.08 }]] },
      { obj: leaves[0], keys: [[0, { x: -1.6, y: 0.9, z: 0.2, rz: 0.6, s: 0.001 }], [0.62, { s: 0.001 }], [0.72, { x: -1.15, y: 0.3, rz: 0.9, s: 1 }]] },
      { obj: leaves[1], keys: [[0, { x: 1.5, y: -1.0, z: 0.3, rz: -2.4, s: 0.001 }], [0.66, { s: 0.001 }], [0.76, { x: 1.0, y: -0.9, rz: -2.0, s: 0.85 }]] }
    ],
    update(t, open, prog) {
      for (let i = 0; i < N; i++) {
        const [x, y, z, r] = rest[i]; const a = 0.12 + (i / N) * 0.34; const k = smooth(a, a + 0.06, prog);
        dummy.position.set(x * (0.3 + 0.7 * k), y + (1 - k) * (2.6 - y), z * (0.3 + 0.7 * k)); dummy.scale.setScalar(k > 0.001 ? 1 : 0.0001); dummy.updateMatrix(); pills.setMatrixAt(i, dummy.matrix);
      }
      pills.instanceMatrix.needsUpdate = true;
      cap.rotation.y = smooth(0.62, 0.72, prog) * Math.PI * 3;
      leaves.forEach((l, i) => { l.rotation.y = Math.sin(t * (0.9 + i * 0.3)) * 0.5; });
    },
    view: { side: -1.3, sideOpen: -1.0, y: 0.1, tilt: 0.14, roll: 0.05, scrollTurn: 0.25, shadowY: -1.35, spin: 0.06 },
    shadowSize: 4
  };
}
