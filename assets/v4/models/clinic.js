/* Doctor's first aid case: the lid opens, a glowing cross rises out, a thermometer and a pill strip float up, then a calm pulse ring. */
import { smooth } from '../scene.js';
import { rbox, mat } from './kit.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const shell = mat(THREE, 0xf4f6f5, { roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const teal = mat(THREE, 0x1f8a78, { roughness: 0.4, clearcoat: 0.5 });
  const inner = mat(THREE, 0xd9efe9, { roughness: 0.8 });
  const chrome = mat(THREE, 0xd8dbe0, { metalness: 1, roughness: 0.18 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 0.9, thickness: 0.2, transparent: true, opacity: 0.6 });
  const red = mat(THREE, 0xe0483f, { roughness: 0.3, clearcoat: 1 });

  const caseG = new THREE.Group(); root.add(caseG);
  const base = new THREE.Mesh(rbox(THREE, 2.6, 1.7, 0.9, 0.18, 0.08), shell); base.rotation.x = Math.PI / 2; base.position.y = -0.45; base.scale.z = 1; caseG.add(base);
  const well = new THREE.Mesh(rbox(THREE, 2.3, 1.42, 0.62, 0.14, 0.04), inner); well.rotation.x = Math.PI / 2; well.position.y = -0.34; caseG.add(well);
  const band = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.1, 1.82), teal); band.position.y = -0.06; caseG.add(band);
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0, -0.85); caseG.add(lidPivot);
  const lid = new THREE.Mesh(rbox(THREE, 2.6, 1.7, 0.32, 0.16, 0.08), shell); lid.rotation.x = Math.PI / 2; lid.position.set(0, 0.16, 0.85); lidPivot.add(lid);
  const crossLid = new THREE.Group(); crossLid.position.set(0, 0.33, 0.85); lidPivot.add(crossLid);
  [[0.62, 0.2], [0.2, 0.62]].forEach(([w, d]) => { const m = new THREE.Mesh(rbox(THREE, w, d, 0.05, 0.05, 0.015), teal); m.rotation.x = Math.PI / 2; crossLid.add(m); });
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 12, 40, Math.PI), teal); handle.position.set(0, 0.32, 1.72); handle.rotation.x = Math.PI / 2; lidPivot.add(handle);
  [-1, 1].forEach(s => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.08), chrome); l.position.set(s * 0.8, -0.02, 0.9); caseG.add(l); });

  /* the big cross that rises out */
  const cross = new THREE.Group();
  const glow = new THREE.MeshPhysicalMaterial({ color: 0x2fb58f, roughness: 0.25, clearcoat: 1, emissive: 0x16a37a, emissiveIntensity: 0.15 });
  [[1.0, 0.36], [0.36, 1.0]].forEach(([w, h]) => cross.add(new THREE.Mesh(rbox(THREE, w, h, 0.3, 0.1, 0.06), glow)));
  root.add(cross);
  /* thermometer */
  const thermo = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 1.1, 8, 20), glass); thermo.add(tube);
  const merc = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 12), red); merc.position.y = -0.12; thermo.add(merc);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), red); bulb.position.y = -0.62; thermo.add(bulb);
  root.add(thermo);
  /* pill strip */
  const strip = new THREE.Group();
  strip.add(new THREE.Mesh(rbox(THREE, 0.9, 0.5, 0.03, 0.06, 0.01), chrome));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 10), mat(THREE, j ? 0xf2c14e : 0xffffff, { roughness: 0.3, clearcoat: 1 })); p.scale.set(1.3, 1, 0.55); p.position.set(-0.3 + i * 0.2, -0.12 + j * 0.24, 0.03); strip.add(p); }
  root.add(strip);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 8, 80), new THREE.MeshBasicMaterial({ color: 0x2fb58f, transparent: true, opacity: 0 })); ring.position.y = 1.0; root.add(ring);

  return {
    root, flat: true, fromObj: true,
    parts: [
      { obj: caseG, keys: [[0, { y: -0.5, rx: 0.12 }], [0.3, { rx: 0 }]] },
      { obj: lidPivot, keys: [[0, { rx: 0 }], [0.12, { rx: 0 }], [0.3, { rx: -1.9 }]] },
      { obj: cross, keys: [[0, { y: -0.6, s: 0.001 }], [0.26, { s: 0.001 }], [0.28, { s: 0.6 }], [0.46, { y: 1.05, s: 1, ry: Math.PI * 2 }], [0.52, { y: 1.0 }]] },
      { obj: thermo, keys: [[0, { x: -0.6, y: -0.6, rz: 1.4, s: 0.001 }], [0.34, { s: 0.001 }], [0.36, { s: 0.7 }], [0.54, { x: -1.45, y: 0.75, z: 0.3, rz: 0.35, s: 1 }]] },
      { obj: strip, keys: [[0, { x: 0.6, y: -0.6, rx: -1.2, s: 0.001 }], [0.4, { s: 0.001 }], [0.42, { s: 0.7 }], [0.6, { x: 1.45, y: 0.6, z: 0.35, rx: 0.2, ry: -0.4, rz: -0.25, s: 1 }]] }
    ],
    update(t, open, prog) {
      const on = smooth(0.6, 0.68, prog);
      glow.emissiveIntensity = 0.15 + on * (0.35 + Math.sin(t * 2.2) * 0.15);
      const q = (t * 0.5) % 1; ring.scale.setScalar(0.6 + q * 1.4); ring.material.opacity = on * (1 - q) * 0.6; ring.rotation.x = Math.PI / 2;
      if (prog > 0.5) { cross.rotation.y = Math.sin(t * 0.8) * 0.35; thermo.position.y += Math.sin(t * 1.3) * 0.002; strip.position.y += Math.cos(t * 1.1) * 0.002; }
    },
    view: { side: -1.3, sideOpen: -1.0, y: 0.2, tilt: 0.28, roll: 0.06, scrollTurn: 0.2, shadowY: -1.2, spin: 0.05 },
    shadowSize: 5
  };
}
