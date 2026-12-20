/* Photographer: the lens barrel extends and focuses, the shutter clicks with a flash, and a fresh print slides out and floats up. */
import { smooth } from '../scene.js';
import { rbox, mat, tex } from './kit.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const body = mat(THREE, 0x1c1c1e, { roughness: 0.55, clearcoat: 0.3 });
  const leather = mat(THREE, 0x2a2a2c, { roughness: 0.9 });
  const silver = mat(THREE, 0xc9ccd1, { metalness: 1, roughness: 0.25 });
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0x2a3a5c, metalness: 0.2, roughness: 0.02, clearcoat: 1, iridescence: 0.8, iridescenceIOR: 1.6 });
  const cam = new THREE.Group(); root.add(cam);
  const main = new THREE.Mesh(rbox(THREE, 2.4, 1.5, 0.9, 0.16, 0.06), body); cam.add(main);
  const grip = new THREE.Mesh(rbox(THREE, 0.5, 1.4, 1.1, 0.2, 0.08), leather); grip.position.set(0.95, -0.02, 0.12); cam.add(grip);
  const topPlate = new THREE.Mesh(rbox(THREE, 2.3, 0.2, 0.85, 0.06, 0.03), silver); topPlate.position.y = 0.83; cam.add(topPlate);
  const hump = new THREE.Mesh(rbox(THREE, 0.7, 0.4, 0.7, 0.1, 0.04), body); hump.position.y = 1.0; cam.add(hump);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 32), silver); dial.position.set(-0.8, 1.0, 0); cam.add(dial);
  const shutterBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 24), silver); shutterBtn.position.set(0.8, 0.98, 0.1); cam.add(shutterBtn);
  const flashWin = new THREE.Mesh(rbox(THREE, 0.42, 0.22, 0.04, 0.04, 0.01), mat(THREE, 0xf4f4f0, { emissive: 0xffffff, emissiveIntensity: 0 })); flashWin.position.set(-0.75, 0.48, 0.47); cam.add(flashWin);
  /* lens: three nested barrels that extend */
  const lens = new THREE.Group(); lens.position.z = 0.45; cam.add(lens);
  const barrels = [[0.62, 0.3, body], [0.54, 0.3, silver], [0.48, 0.3, body]].map(([r, l, m], i) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 48), m); b.rotation.x = Math.PI / 2; lens.add(b); return b; });
  const ringGrip = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 8, 64), leather); lens.add(ringGrip);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.4, 48), glassM); lens.add(glass);
  /* shutter iris blades */
  const iris = new THREE.Group(); lens.add(iris); const blades = [];
  for (let i = 0; i < 6; i++) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.42, 0); sh.quadraticCurveTo(0.3, 0.25, 0, 0.3); sh.lineTo(0, 0); const b = new THREE.Mesh(new THREE.ShapeGeometry(sh, 8), mat(THREE, 0x0e0e10, { side: THREE.DoubleSide, roughness: 0.4 })); const p = new THREE.Group(); p.rotation.z = i / 6 * Math.PI * 2; p.add(b); iris.add(p); blades.push(b); }
  const flash = new THREE.PointLight(0xffffff, 0, 8); flash.position.set(-0.75, 0.5, 1.2); root.add(flash);
  /* print */
  const photoT = tex(THREE, 256, 300, (x, w, h) => { x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 20, 0, 230); g.addColorStop(0, '#f6b26b'); g.addColorStop(0.55, '#f9d9a8'); g.addColorStop(0.56, '#6d8fb4'); g.addColorStop(1, '#3d5f86'); x.fillStyle = g; x.fillRect(18, 18, w - 36, 214); x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(w / 2, 128, 26, 0, Math.PI * 2); x.fill(); x.fillStyle = '#2d3d52'; x.beginPath(); x.moveTo(18, 232); x.lineTo(90, 170); x.lineTo(150, 232); x.fill(); });
  const print = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.1, 0.015), [mat(THREE, 0xffffff), mat(THREE, 0xffffff), mat(THREE, 0xffffff), mat(THREE, 0xffffff), mat(THREE, 0xffffff, { map: photoT, roughness: 0.35, clearcoat: 0.5 }), mat(THREE, 0xffffff)]); root.add(print);
  return {
    root, flat: true, fromObj: true,
    parts: [
      { obj: cam, keys: [[0, { y: -0.2, ry: -0.5, rx: 0.1 }], [0.36, { ry: -0.22, rx: 0.05 }]] },
      { obj: print, keys: [[0, { x: 0, y: 0.6, z: -0.1, s: 0.001 }], [0.52, { s: 0.001 }], [0.53, { s: 1 }], [0.62, { y: 1.5, z: -0.2 }], [0.76, { x: 1.7, y: 0.9, z: 0.6, ry: -0.45, rz: -0.12 }]] }
    ],
    update(t, open, prog) {
      const ext = smooth(0.1, 0.34, prog);
      barrels[0].position.z = 0.15; barrels[1].position.z = 0.15 + ext * 0.3 + 0.05; barrels[2].position.z = 0.15 + ext * 0.6 + 0.1;
      ringGrip.position.z = 0.25; glass.position.z = 0.3 + ext * 0.6 + 0.01; iris.position.z = glass.position.z + 0.005;
      lens.rotation.z = ext * Math.PI * 0.5;
      const click = smooth(0.42, 0.45, prog) * (1 - smooth(0.46, 0.5, prog));
      blades.forEach(b => { b.rotation.z = 0; b.position.set(0.42 * (1 - click), 0, 0); b.visible = click > 0.02; });
      shutterBtn.position.y = 0.98 - click * 0.04;
      flashWin.material.emissiveIntensity = click * 3; flash.intensity = click * 40;
    },
    view: { side: -1.3, sideOpen: -1.0, y: 0.2, tilt: 0.12, roll: 0.05, scrollTurn: 0.2, shadowY: -1.0, spin: 0.04 },
    shadowSize: 4.5
  };
}
