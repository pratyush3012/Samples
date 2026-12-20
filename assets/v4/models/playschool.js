/* Play school: A, B and C blocks tumble in and stack, a striped ball rolls up, and a little star pops above. */
import { smooth } from '../scene.js';
import { rbox, mat, tex } from './kit.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const blocks = [];
  const spec = [['A', '#ff6b5b', 0xff6b5b, [-0.62, -0.62, 0], 0.15], ['B', '#3aa0ff', 0x3aa0ff, [0.62, -0.62, 0.05], -0.12], ['C', '#ffc93c', 0xffc93c, [0, 0.62, 0.02], 0.25]];
  spec.forEach(([ch, css, hex]) => {
    const face = tex(THREE, 256, 256, (x, w, h) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h); x.fillStyle = css; x.font = '900 190px Arial Rounded MT Bold, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, w / 2, h / 2 + 12); });
    const g = new THREE.Group();
    const body = new THREE.Mesh(rbox(THREE, 1.2, 1.2, 1.2, 0.16, 0.06), mat(THREE, hex, { roughness: 0.35, clearcoat: 0.7 })); g.add(body);
    [[0, 0, 0.61, 0], [0.61, 0, 0, Math.PI / 2], [0, 0.61, 0, -Math.PI / 2, 'x']].forEach(([x, y, z, r, ax]) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.98), mat(THREE, 0xffffff, { map: face, roughness: 0.5 }));
      p.position.set(x, y, z); if (ax === 'x') p.rotation.x = r; else p.rotation.y = r; g.add(p);
    });
    root.add(g); blocks.push(g);
  });
  const ballTex = tex(THREE, 256, 128, (x, w, h) => { const c = ['#ff6b5b', '#fffaf0', '#3aa0ff', '#fffaf0', '#ffc93c', '#fffaf0']; c.forEach((k, i) => { x.fillStyle = k; x.fillRect(i * w / 6, 0, w / 6 + 1, h); }); });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 24), mat(THREE, 0xffffff, { map: ballTex, roughness: 0.3, clearcoat: 1 })); root.add(ball);
  const starShape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.17 : 0.4, a = i / 10 * Math.PI * 2 + Math.PI / 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? starShape.lineTo(x, y) : starShape.moveTo(x, y); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), mat(THREE, 0xffc93c, { roughness: 0.25, clearcoat: 1, emissive: 0xffb000, emissiveIntensity: 0.15 }));
  star.geometry.center(); root.add(star);
  const parts = spec.map(([, , , pos, rz], i) => { const a = 0.05 + i * 0.11; return { obj: blocks[i], keys: [[0, { x: pos[0] * 1.9, y: 1.3 + i * 0.5, z: pos[2] + 0.3, rx: 0.7 + i * 0.3, rz: 0.6 - i * 0.5, s: 1 }], [a + 0.1, { x: pos[0], y: pos[1], z: pos[2], rx: 0, rz }], [a + 0.12, { y: pos[1] + 0.12 }], [a + 0.14, { y: pos[1] }]] }; });
  parts.push({ obj: ball, keys: [[0, { x: 3.4, y: -0.8, z: 0.6, s: 0.001 }], [0.42, { s: 0.001 }], [0.43, { s: 1 }], [0.58, { x: 1.75, y: -0.8, z: 0.7, rz: Math.PI * 4 }]] });
  parts.push({ obj: star, keys: [[0, { x: 0.2, y: 1.4, z: 0.2, s: 0.001 }], [0.6, { s: 0.001 }], [0.66, { y: 1.85, s: 1.2 }], [0.7, { s: 1 }]] });
  return {
    root, flat: true, fromObj: true, parts,
    update(t, open, prog) {
      if (prog > 0.66) { star.rotation.y = t * 1.6; star.position.y += Math.sin(t * 2) * 0.002; }
      if (prog > 0.58) ball.position.y = -0.8 + Math.abs(Math.sin(t * 3)) * 0.18;
    },
    view: { side: -1.3, sideOpen: -1.0, y: 0.2, tilt: 0.16, roll: 0.06, scrollTurn: 0.1, shadowY: -1.3, spin: 0.02 },
    shadowSize: 4.5
  };
}
