/* Stack of study books with a pencil. Books fan apart on scroll. */
import { smooth } from '../scene.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const pagesTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#f4efe2'; x.fillRect(0, 0, 64, 256);
    for (let i = 0; i < 256; i += 3) { x.fillStyle = i % 2 ? '#e6dfcc' : '#efe9d9'; x.fillRect(0, i, 64, 1); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const paper = new THREE.MeshStandardMaterial({ map: pagesTex, roughness: 0.9 });
  function rounded(w, h, d, r) {
    const s = new THREE.Shape(); const x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 8 });
    g.rotateX(-Math.PI / 2); g.translate(0, -h / 2, 0); return g;
  }
  function book(w, h, d, color, band) {
    const grp = new THREE.Group();
    const cover = new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.3 });
    const top = new THREE.Mesh(rounded(w, 0.05, d, 0.05), cover); top.position.y = h / 2 - 0.025; grp.add(top);
    const bot = top.clone(); bot.position.y = -h / 2 + 0.025; grp.add(bot);
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(h / 2, h / 2, d + 0.04, 32, 1, false, Math.PI, Math.PI), cover);
    spine.rotation.x = Math.PI / 2; spine.position.x = -w / 2 + 0.02; spine.scale.set(0.35, 1, 1); grp.add(spine);
    const block = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, h - 0.1, d - 0.08), paper); block.position.x = 0.02; grp.add(block);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.055, d + 0.002), new THREE.MeshPhysicalMaterial({ color: band, metalness: 0.6, roughness: 0.3 }));
    b.position.set(-w / 2 + 0.35, h / 2 - 0.02, 0); grp.add(b);
    root.add(grp); return grp;
  }
  const b1 = book(2.3, 0.42, 1.6, 0x1e3a6e, 0xe8c15a);
  const b2 = book(2.1, 0.34, 1.5, 0xe9c46a, 0x1e3a6e);
  const b3 = book(2.2, 0.38, 1.55, 0xd2553f, 0xf3e6c9);
  const b4 = book(1.9, 0.3, 1.35, 0x2f7a6b, 0xe8c15a);
  /* pencil */
  const pencil = new THREE.Group();
  const yellow = new THREE.MeshPhysicalMaterial({ color: 0xf2b630, roughness: 0.4, clearcoat: 0.7 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.8, 6), yellow); body.rotation.z = Math.PI / 2; pencil.add(body);
  const wood = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 6), new THREE.MeshStandardMaterial({ color: 0xe3c49a, roughness: 0.8 })); wood.rotation.z = -Math.PI / 2; wood.position.x = 1.01; pencil.add(wood);
  const lead = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.07, 12), new THREE.MeshStandardMaterial({ color: 0x222, roughness: 0.5 })); lead.rotation.z = -Math.PI / 2; lead.position.x = 1.11; pencil.add(lead);
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.14, 24), new THREE.MeshPhysicalMaterial({ color: 0xc8c9cc, metalness: 1, roughness: 0.25 })); ferrule.rotation.z = Math.PI / 2; ferrule.position.x = -0.97; pencil.add(ferrule);
  const eraser = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.14, 24), new THREE.MeshStandardMaterial({ color: 0xe88a8a, roughness: 0.8 })); eraser.rotation.z = Math.PI / 2; eraser.position.x = -1.1; pencil.add(eraser);
  root.add(pencil);
  /* a tick that the pencil draws on the top book once the stack is done */
  const topY = 0.48 + 0.15 + 0.03;
  const tick = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.45, topY, 0.05), new THREE.Vector3(-0.12, topY, 0.32), new THREE.Vector3(0.55, topY, -0.4)], false, 'catmullrom', 0.1);
  const tg = new THREE.TubeGeometry(tick, 80, 0.06, 10, false);
  const tickMesh = new THREE.Mesh(tg, new THREE.MeshPhysicalMaterial({ color: 0x2fae62, roughness: 0.4, clearcoat: 0.6, emissive: 0x1d7a43, emissiveIntensity: 0.25 }));
  tickMesh.scale.set(1, 1, 0.9); root.add(tickMesh);
  const tickTotal = tg.index.count; tg.setDrawRange(0, 0);
  const tipLocal = new THREE.Vector3(1.14, 0, 0), q = new THREE.Quaternion(), e = new THREE.Euler(0.2, 0.6, -1.0), tmp = new THREE.Vector3();
  /* the process: loose books land one by one into a neat stack, the pencil comes in and draws a tick */
  const land = (y, ry, a, b, from) => [[0, from], [a, from], [b - 0.03, { x: 0, z: 0, y: y - 0.05, ry, rx: 0, rz: 0 }], [b, { y }]];
  return {
    root, flat: true,
    parts: [
      { obj: b1, keys: land(-0.6, 0.05, 0.12, 0.24, { x: -1.5, y: -0.9, z: 0.6, ry: -0.9, rx: 0.4, rz: 0.3 }) },
      { obj: b2, keys: land(-0.22, -0.12, 0.2, 0.32, { x: 1.9, y: -0.2, z: 0.2, ry: 0.9, rx: -0.5, rz: -0.4 }) },
      { obj: b3, keys: land(0.14, 0.15, 0.28, 0.4, { x: -1.4, y: 0.8, z: -0.4, ry: 1.3, rx: 0.6, rz: 0.5 }) },
      { obj: b4, keys: land(0.48, -0.08, 0.36, 0.48, { x: 1.9, y: 1.3, z: -0.2, ry: -1.1, rx: -0.5, rz: 0.3 }) },
      { obj: pencil, keys: [[0, { x: 2.4, y: 2.1, z: 0.9, ry: 0.5, rz: 0.8 }], [0.46, { x: 2.0, y: 2.0, z: 0.6, rz: 0.6 }], [0.56, { x: 0.15, y: 1.6, z: 0.2, ry: 0.6, rz: -0.9 }]] }
    ],
    update(t, open, prog) {
      const k = smooth(0.58, 0.78, prog);
      tg.setDrawRange(0, Math.floor(tickTotal * k / 3) * 3);
      if (prog > 0.56 && prog < 0.86) {
        tick.getPoint(Math.min(1, k), tmp); tmp.y += 0.02;
        q.setFromEuler(e); pencil.quaternion.copy(q);
        const off = tipLocal.clone().applyQuaternion(q); pencil.position.copy(tmp).sub(off);
      } else if (prog >= 0.86) {
        const a = smooth(0.86, 0.95, prog); tick.getPoint(1, tmp); tmp.y += 0.02;
        q.setFromEuler(e); pencil.quaternion.copy(q); const off = tipLocal.clone().applyQuaternion(q);
        pencil.position.copy(tmp).sub(off); pencil.position.y += a * 0.6; pencil.position.x += a * 0.5;
      }
    },
    view: { side: -1.5, sideOpen: -1.0, zoom: [[0, 13.5], [0.4, 12], [0.7, 10.5], [1, 11]], y: 0.0, tilt: 0.5, roll: 0.06, scrollTurn: 0.25, shadowY: -1.4, spin: 0.08 },
    shadowSize: 4.6
  };
}
