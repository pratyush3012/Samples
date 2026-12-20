/* Spine: vertebrae with soft discs. Starts in a slouched curve and straightens as you scroll. */
import { smooth } from '../scene.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const bone = new THREE.MeshPhysicalMaterial({ color: 0xeee6d6, roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color(0xfff6e6), clearcoat: 0.2 });
  const disc = new THREE.MeshPhysicalMaterial({ color: 0x67c2b4, roughness: 0.25, clearcoat: 1, transmission: 0.25, thickness: 0.3, emissive: 0x1d6f63, emissiveIntensity: 0 });
  function vertebra(scale) {
    const g = new THREE.Group();
    const prof = [[0, -0.16], [0.34, -0.16], [0.38, -0.12], [0.36, 0], [0.38, 0.12], [0.34, 0.16], [0, 0.16]].map(p => new THREE.Vector2(p[0], p[1]));
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), bone); body.scale.set(1, 1, 0.82); g.add(body);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 12, 32, Math.PI), bone); arch.rotation.x = Math.PI / 2; arch.rotation.z = Math.PI; arch.position.z = -0.32; g.add(arch);
    const spin = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.42, 6, 12), bone); spin.rotation.x = Math.PI / 2 + 0.5; spin.position.set(0, -0.1, -0.72); g.add(spin);
    [-1, 1].forEach(s => { const tp = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.3, 6, 12), bone); tp.rotation.z = Math.PI / 2 - s * 0.25; tp.position.set(s * 0.42, 0.02, -0.42); g.add(tp); });
    g.scale.setScalar(scale); return g;
  }
  const N = 9, verts = [], discs = [];
  for (let i = 0; i < N; i++) {
    const v = vertebra(0.78 + i * 0.05); root.add(v); verts.push(v);
    if (i < N - 1) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.1, 40), disc); d.scale.z = 0.82; root.add(d); discs.push(d); }
  }
  const gap = 0.44;
  function place(straight) {
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const y = 1.75 - i * gap;
      const bend = (1 - straight);
      const z = bend * (Math.sin(u * Math.PI * 1.3) * 0.55);
      const x = bend * Math.sin(u * Math.PI) * 0.35;
      const v = verts[i]; v.position.set(x, y, z); v.rotation.x = bend * Math.cos(u * Math.PI * 1.3) * 0.5; v.rotation.z = bend * Math.cos(u * Math.PI) * -0.25;
      if (i < N - 1) {
        const u2 = (i + 0.5) / (N - 1);
        const d = discs[i]; d.position.set(bend * Math.sin(u2 * Math.PI) * 0.35, y - gap / 2, bend * Math.sin(u2 * Math.PI * 1.3) * 0.55);
        d.rotation.x = v.rotation.x; d.rotation.z = v.rotation.z;
      }
    }
  }
  place(0);
  /* a soft ring of light that travels up the spine once it is straight, like the pain easing */
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 12, 64), new THREE.MeshBasicMaterial({ color: 0x7fe0cf, transparent: true, opacity: 0, depthWrite: false }));
  halo.rotation.x = Math.PI / 2; root.add(halo);
  const halo2 = halo.clone(); halo2.material = halo.material.clone(); root.add(halo2);
  return {
    root, parts: [],
    update(t, open, prog) {
      const s = smooth(0.18, 0.62, prog); place(s); disc.emissiveIntensity = s * 0.45;
      const on = smooth(0.62, 0.7, prog);
      [halo, halo2].forEach((h, i) => { const k = (t * 0.45 + i * 0.5) % 1; h.position.y = -1.95 + k * 3.9; h.scale.setScalar(0.9 + Math.sin(k * Math.PI) * 0.25); h.material.opacity = on * Math.sin(k * Math.PI) * 0.7; });
    },
    anchors: { a: { obj: verts[1], at: new THREE.Vector3(0.4, 0, 0) }, b: { obj: verts[4], at: new THREE.Vector3(0.42, 0, 0) }, c: { obj: verts[7], at: new THREE.Vector3(0.45, 0, 0) } },
    view: { side: -1.4, sideOpen: -0.7, z: 10, zOpen: 10.8, y: -0.15, tilt: 0.05, roll: 0.05, scrollTurn: 0.9, shadowY: -2.5, spin: 0.2, float: 0.04 },
    viewSmall: { z: 10.5, zOpen: 11.5 },
    shadowSize: 3
  };
}
