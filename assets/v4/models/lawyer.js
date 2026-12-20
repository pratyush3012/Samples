/* Law office: the scales of justice swing and settle level, and a law book opens at the base. */
import { smooth } from '../scene.js';
import { rbox, mat, tex } from './kit.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const brass = mat(THREE, 0xc9a25a, { metalness: 1, roughness: 0.22, clearcoat: 0.4 });
  const dark = mat(THREE, 0x2b2420, { roughness: 0.5, clearcoat: 0.5 });
  const scales = new THREE.Group(); root.add(scales);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.75, 0.16, 48), dark); foot.position.y = -1.2; scales.add(foot);
  const prof = [[0, 0], [0.1, 0], [0.08, 0.2], [0.06, 2.3], [0.1, 2.35], [0, 2.45]].map(p => new THREE.Vector2(p[0], p[1]));
  const post = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), brass); post.position.y = -1.12; scales.add(post);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), brass); finial.position.y = 1.4; scales.add(finial);
  const beam = new THREE.Group(); beam.position.y = 1.15; scales.add(beam);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.6, 16), brass); bar.rotation.z = Math.PI / 2; beam.add(bar);
  const pans = [-1, 1].map(s => {
    const hang = new THREE.Group(); hang.position.x = s * 1.25; beam.add(hang);
    for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.05, 6), brass); ch.position.set(Math.cos(a) * 0.2, -0.5, Math.sin(a) * 0.2); ch.rotation.set(-Math.sin(a) * 0.19, 0, Math.cos(a) * 0.19); hang.add(ch); }
    const pan = new THREE.Mesh(new THREE.SphereGeometry(0.46, 40, 16, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), brass); pan.position.y = -0.88; hang.add(pan);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.02, 8, 48), brass); lip.rotation.x = Math.PI / 2; lip.position.y = -1.05; hang.add(lip);
    return hang;
  });
  /* the law book */
  const pagesT = tex(THREE, 256, 256, (x, w, h) => { x.fillStyle = '#f7f1e3'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8bda6'; for (let i = 0; i < 14; i++) x.fillRect(22, 26 + i * 15, i % 4 === 3 ? 120 : 210, 5); });
  const book = new THREE.Group(); root.add(book);
  const leftP = new THREE.Group(), rightP = new THREE.Group(); book.add(leftP, rightP);
  [[leftP, -1], [rightP, 1]].forEach(([g, s]) => {
    const cover = new THREE.Mesh(rbox(THREE, 1.0, 1.35, 0.05, 0.04, 0.015), mat(THREE, 0x6b1f24, { roughness: 0.55, clearcoat: 0.3 })); cover.position.set(s * 0.5, 0, 0); g.add(cover);
    const pg = new THREE.Mesh(new THREE.BoxGeometry(0.94, 1.28, 0.08), [mat(THREE, 0xf1e9d7), mat(THREE, 0xf1e9d7), mat(THREE, 0xf1e9d7), mat(THREE, 0xf1e9d7), mat(THREE, 0xffffff, { map: pagesT }), mat(THREE, 0xf1e9d7)]); pg.position.set(s * 0.48, 0, 0.065); g.add(pg);
  });
  return {
    root, flat: true, fromObj: true,
    parts: [
      { obj: scales, keys: [[0, { x: 0, y: 0.15 }]] },
      { obj: book, keys: [[0, { x: 0, y: -1.1, z: 1.4, rx: -Math.PI / 2, s: 0.001 }], [0.5, { s: 0.001 }], [0.52, { s: 1 }]] }
    ],
    update(t, open, prog) {
      const settle = smooth(0.2, 0.62, prog);
      const swing = (1 - settle) * Math.sin(prog * 38) * 0.32 + (1 - settle) * 0.18;
      beam.rotation.z = swing + Math.sin(t * 1.1) * 0.01 * settle;
      pans.forEach(h => { h.rotation.z = -beam.rotation.z; });
      const op = smooth(0.54, 0.7, prog); leftP.rotation.y = -(1 - op) * Math.PI * 0.98; rightP.rotation.y = 0;
      book.position.y = -1.12;
    },
    view: { side: -1.3, sideOpen: -1.0, y: 0.25, tilt: 0.12, roll: 0.03, scrollTurn: 0.06, shadowY: -1.12, spin: 0 },
    shadowSize: 4.5
  };
}
