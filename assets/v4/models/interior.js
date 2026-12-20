/* Interior design: an empty corner room fills up, sofa, rug, lamp, plant and art, while the wall colour moves through three palettes. */
import { smooth } from '../scene.js';
import { rbox, mat, tex } from './kit.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const floorT = tex(THREE, 512, 512, (x, w, h) => { x.fillStyle = '#c99a6b'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#bf8f60' : '#d0a477'; x.fillRect(0, i * 32, w, 31); x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(((i * 137) % 400), i * 32, 2, 31); } });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 3.0), mat(THREE, 0xffffff, { map: floorT, roughness: 0.55, clearcoat: 0.3 })); floor.position.y = -1.06; root.add(floor);
  const wallM = mat(THREE, 0xece3d3, { roughness: 0.9 });
  const wallB = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 0.1), wallM); wallB.position.set(0, 0.2, -1.45); root.add(wallB);
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 3.0), wallM); wallL.position.set(-1.75, 0.2, 0); root.add(wallL);
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 0.03), mat(THREE, 0xffffff)); skirt.position.set(0, -0.95, -1.39); root.add(skirt);
  const fab = mat(THREE, 0x2f5d62, { roughness: 0.95, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(0x8fbcc0) });
  const sofa = new THREE.Group(); root.add(sofa);
  const sb = new THREE.Mesh(rbox(THREE, 2.0, 0.85, 0.36, 0.1, 0.06), fab); sb.rotation.x = Math.PI / 2; sb.position.y = -0.62; sofa.add(sb);
  const sk = new THREE.Mesh(rbox(THREE, 2.0, 0.6, 0.24, 0.12, 0.06), fab); sk.position.set(0, -0.28, -0.32); sofa.add(sk);
  [-1, 1].forEach(s => { const a = new THREE.Mesh(rbox(THREE, 0.22, 0.5, 0.85, 0.1, 0.05), fab); a.position.set(s * 1.0, -0.5, 0); sofa.add(a); });
  [-0.45, 0.45].forEach((x, i) => { const c = new THREE.Mesh(rbox(THREE, 0.5, 0.42, 0.14, 0.14, 0.07), mat(THREE, i ? 0xe0a458 : 0xf1e4cf, { roughness: 0.9, sheen: 0.6 })); c.position.set(x, -0.2, -0.16); c.rotation.x = -0.2; sofa.add(c); });
  [[-0.9, 0.3], [0.9, 0.3], [-0.9, -0.3], [0.9, -0.3]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 10), mat(THREE, 0x2b2420)); l.position.set(x, -0.9, z); sofa.add(l); });
  const rugT = tex(THREE, 256, 256, (x, w, h) => { x.fillStyle = '#efe6d6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b5654a'; x.lineWidth = 10; x.strokeRect(18, 18, w - 36, h - 36); x.lineWidth = 4; x.strokeRect(40, 40, w - 80, h - 80); });
  const rug = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.02, 1.4), mat(THREE, 0xffffff, { map: rugT, roughness: 1 })); rug.geometry.translate(1.1, 0, 0); root.add(rug);
  const lamp = new THREE.Group(); root.add(lamp);
  const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 10), mat(THREE, 0x2b2420)); lp.position.y = -0.2; lamp.add(lp);
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 24), mat(THREE, 0x2b2420)); lb.position.y = -1.0; lamp.add(lb);
  const shadeM = mat(THREE, 0xf6ead2, { roughness: 0.8, emissive: 0xffd28a, emissiveIntensity: 0, side: THREE.DoubleSide });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 0.35, 32, 1, true), shadeM); shade.position.y = 0.7; lamp.add(shade);
  const bulb = new THREE.PointLight(0xffc887, 0, 4); bulb.position.y = 0.6; lamp.add(bulb);
  const plant = new THREE.Group(); root.add(plant);
  plant.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.36, 24), mat(THREE, 0xd9cbb5, { roughness: 0.7 })));
  const leaf = mat(THREE, 0x4f8a4b, { roughness: 0.6, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), leaf); s.scale.set(0.5, 1.6, 0.2); const a = i / 7 * Math.PI * 2; s.position.set(Math.cos(a) * 0.1, 0.5 + (i % 3) * 0.08, Math.sin(a) * 0.1); s.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5); plant.add(s); }
  const artT = tex(THREE, 256, 320, (x, w, h) => { x.fillStyle = '#f4efe6'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0a458'; x.beginPath(); x.arc(110, 140, 70, 0, Math.PI * 2); x.fill(); x.fillStyle = '#2f5d62'; x.fillRect(120, 150, 100, 130); x.fillStyle = '#b5654a'; x.beginPath(); x.arc(180, 90, 30, 0, Math.PI * 2); x.fill(); });
  const art = new THREE.Group(); root.add(art);
  art.add(new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.05, 0.05), mat(THREE, 0x2b2420)));
  const canvasP = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.95), mat(THREE, 0xffffff, { map: artT, roughness: 0.8 })); canvasP.position.z = 0.03; art.add(canvasP);
  const walls = [new THREE.Color(0xece3d3), new THREE.Color(0xc9d6c3), new THREE.Color(0xe6c3a6)];
  return {
    root, flat: true, fromObj: true,
    parts: [
      { obj: sofa, keys: [[0, { x: 0.1, y: 2.2, z: -0.7, s: 0.001 }], [0.12, { s: 0.001 }], [0.13, { s: 1 }], [0.26, { y: 0 }], [0.28, { y: 0.06 }], [0.3, { y: 0 }]] },
      { obj: rug, keys: [[0, { x: -1.0, y: -0.99, z: 0.55, sx: 0.001 }], [0.3, { sx: 0.001 }], [0.42, { sx: 1 }]] },
      { obj: lamp, keys: [[0, { x: 1.35, y: 2.4, z: -0.95, s: 0.001 }], [0.4, { s: 0.001 }], [0.41, { s: 1 }], [0.5, { y: 0 }]] },
      { obj: plant, keys: [[0, { x: -1.35, y: 2.0, z: -1.05, s: 0.001 }], [0.48, { s: 0.001 }], [0.49, { s: 1 }], [0.57, { y: -0.82 }]] },
      { obj: art, keys: [[0, { x: 0.1, y: 2.2, z: -1.38, s: 0.001 }], [0.55, { s: 0.001 }], [0.56, { s: 1 }], [0.63, { y: 0.62 }]] }
    ],
    update(t, open, prog) {
      const a = smooth(0.62, 0.74, prog), b = smooth(0.8, 0.92, prog);
      wallM.color.copy(walls[0]).lerp(walls[1], a).lerp(walls[2], b);
      const on = smooth(0.5, 0.56, prog); shadeM.emissiveIntensity = on * 0.9; bulb.intensity = on * 3;
    },
    view: { side: -1.3, sideOpen: -1.0, y: 0.25, tilt: 0.26, roll: 0.03, scrollTurn: 0.12, shadowY: -1.13, spin: 0.0 },
    shadowSize: 5
  };
}
