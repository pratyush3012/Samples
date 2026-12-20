/* Modern two floor house on a lawn. Floors and roof lift apart like a model on scroll. */
export default function build(THREE) {
  const root = new THREE.Group();
  const plaster = new THREE.MeshStandardMaterial({ color: 0xf1ede6, roughness: 0.92 });
  const plaster2 = new THREE.MeshStandardMaterial({ color: 0xd9cbb6, roughness: 0.9 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x9a6a43, roughness: 0.7 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x23343a, roughness: 0.05, metalness: 0.1, clearcoat: 1, envMapIntensity: 1.6, emissive: 0xffc46b, emissiveIntensity: 0 });
  const frame = new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.5, metalness: 0.4 });
  const grass = new THREE.MeshStandardMaterial({ color: 0x8fbf6a, roughness: 1 });
  const stone = new THREE.MeshStandardMaterial({ color: 0xcfc8bc, roughness: 0.95 });
  const box = (w, h, d, mat, x = 0, y = 0, z = 0, parent = root) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m; };
  const win = (parent, w, h, x, y, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; box(w + 0.06, h + 0.06, 0.04, frame, 0, 0, 0, g); box(w, h, 0.05, glass, 0, 0, 0.01, g); box(0.025, h, 0.07, frame, 0, 0, 0.01, g); parent.add(g); };
  const base = new THREE.Group();
  box(4.4, 0.18, 3.4, grass, 0, -0.09, 0, base);
  box(4.5, 0.12, 3.5, stone, 0, -0.24, 0, base);
  box(1.0, 0.03, 1.2, stone, 1.3, 0.02, 1.2, base);
  const tree = new THREE.Group(); tree.position.set(-1.95, 0, -1.35);
  box(0.08, 0.6, 0.08, wood, 0, 0.3, 0, tree);
  const leaf = new THREE.MeshStandardMaterial({ color: 0x5f9a4a, roughness: 0.9 });
  [[0, 0.85, 0, 0.36], [0.18, 0.75, 0.1, 0.26], [-0.16, 0.78, -0.08, 0.25], [0.02, 1.05, 0.02, 0.24]].forEach(([x, y, z, r]) => { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), leaf); s.position.set(x, y, z); tree.add(s); });
  base.add(tree);
  root.add(base);
  const g1 = new THREE.Group();
  box(2.8, 1.0, 2.0, plaster, 0, 0.5, 0, g1);
  box(1.0, 1.0, 1.4, plaster2, 1.4, 0.5, -0.3, g1);
  win(g1, 1.5, 0.7, -0.4, 0.5, 1.01);
  box(0.5, 0.82, 0.05, wood, 0.9, 0.41, 1.01, g1);
  win(g1, 0.6, 0.6, 1.4, 0.5, 0.41);
  root.add(g1);
  const g2 = new THREE.Group();
  box(3.0, 0.9, 1.7, plaster, -0.2, 0.45, -0.15, g2);
  box(1.1, 0.9, 0.3, wood, 0.75, 0.45, 0.72, g2);
  win(g2, 1.8, 0.6, -0.55, 0.45, 0.71);
  box(3.2, 0.06, 0.55, plaster2, -0.2, 0.03, 0.95, g2);
  box(3.2, 0.3, 0.03, new THREE.MeshPhysicalMaterial({ color: 0xbfd6dd, transmission: 0.7, roughness: 0.05, thickness: 0.05 }), -0.2, 0.2, 1.21, g2);
  root.add(g2);
  const roof = new THREE.Group();
  box(3.5, 0.12, 2.5, plaster, -0.15, 0, 0.05, roof);
  const solar = new THREE.MeshPhysicalMaterial({ color: 0x1b2a4a, metalness: 0.5, roughness: 0.2, clearcoat: 1 });
  [-1, 0, 1].forEach(i => { const p = box(0.7, 0.04, 1.0, solar, -0.4 + i * 0.8, 0.12, -0.2, roof); p.rotation.x = -0.2; });
  root.add(roof);
  /* measuring lines for the plot, and the outline of the house marked on the grass */
  const ink = new THREE.MeshBasicMaterial({ color: 0x23302b });
  const chalk = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const dimLine = (len, axis, x, z, parent) => { const g = new THREE.Group(); g.position.set(x, 0.03, z); if (axis === 'z') g.rotation.y = Math.PI / 2;
    box(len, 0.04, 0.04, ink, 0, 0, 0, g); [-1, 1].forEach(sd => box(0.04, 0.2, 0.2, ink, sd * len / 2, 0.06, 0, g));
    for (let i = 1; i < 10; i++) box(0.012, 0.06, 0.012, ink, -len / 2 + len * i / 10, 0.03, 0, g);
    parent.add(g); return g; };
  const dimFront = dimLine(4.4, 'x', 0, 1.98, base), dimSide = dimLine(3.4, 'z', 2.48, 0, base);
  const outline = new THREE.Group(); base.add(outline);
  [[2.8, 0.03, 0, 1.0], [2.8, 0.03, 0, -1.0]].forEach(([w, h, x, z]) => box(w, 0.012, 0.035, chalk, x, 0.012, z, outline));
  [[-1.4], [1.4]].forEach(([x]) => box(0.035, 0.012, 2.0, chalk, x, 0.012, 0, outline));
  /* height marker beside the finished home */
  const dimUp = new THREE.Group(); dimUp.position.set(2.05, 0, 1.15); box(0.025, 2.9, 0.025, ink, 0, 1.45, 0, dimUp); [0, 2.9].forEach(y => box(0.16, 0.025, 0.16, ink, 0, y, 0, dimUp)); base.add(dimUp);
  /* wings that turn the plan from straight to an L and then a U */
  const wing = (x) => { const g = new THREE.Group(); g.position.set(x, -1.1, 1.0); box(1.0, 0.95, 0.68, plaster2, 0, 0.475, 0.34, g); box(1.06, 0.07, 0.74, plaster, 0, 0.98, 0.34, g); win(g, 0.6, 0.45, 0, 0.5, 0.69); root.add(g); return g; };
  const wingL = wing(-0.9), wingR = wing(0.9);
  /* a house key that floats in once the home is ready */
  const keyG = new THREE.Group();
  const brass = new THREE.MeshPhysicalMaterial({ color: 0xd8b26a, metalness: 1, roughness: 0.25 });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 16, 48), brass); keyG.add(bow);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.05), brass); blade.position.x = 0.58; keyG.add(blade);
  [0.72, 0.86].forEach((x, i) => { const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14 + i * 0.05, 0.05), brass); tooth.position.set(x, -0.1 - i * 0.02, 0); keyG.add(tooth); });
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 32), new THREE.MeshPhysicalMaterial({ color: 0xc94f3d, roughness: 0.5, clearcoat: 0.6 })); tag.rotation.x = Math.PI / 2; tag.position.set(-0.42, -0.18, 0); keyG.add(tag);
  root.add(keyG);
  root.scale.setScalar(0.92);
  /* the process: empty plot, ground floor rises, first floor and roof are set on top, lights come on, keys arrive */
  return {
    root, flat: true,
    parts: [
      { obj: base, keys: [[0, { y: -1.1 }]] },
      { obj: tree, keys: [[0, { s: 1 }]] },
      { obj: dimFront, keys: [[0, { x: 0, z: 1.98, s: 0.001 }], [0.03, { s: 0.001 }], [0.04, { sx: 0.001, sy: 1, sz: 1 }], [0.13, { sx: 1 }], [0.36, { s: 1 }], [0.4, { s: 0.001 }]] },
      { obj: dimSide, keys: [[0, { x: 2.48, ry: Math.PI / 2, s: 0.001 }], [0.07, { s: 0.001 }], [0.08, { sx: 0.001, sy: 1, sz: 1 }], [0.17, { sx: 1 }], [0.36, { s: 1 }], [0.4, { s: 0.001 }]] },
      { obj: outline, keys: [[0, { s: 1 }], [0.3, { s: 1 }], [0.32, { s: 0.001 }]] },
      { obj: g1, keys: [[0, { y: -1.1, s: 0.001 }], [0.19, { s: 0.001 }], [0.2, { sx: 1, sz: 1, sy: 0.001 }], [0.3, { sy: 1 }]] },
      { obj: g2, keys: [[0, { y: 1.7, s: 0.001, rz: 0.08 }], [0.27, { s: 0.001 }], [0.28, { s: 1, y: 1.7, rz: 0.08 }], [0.37, { y: -0.12, rz: 0 }], [0.39, { y: -0.1 }]] },
      { obj: roof, keys: [[0, { y: 2.5, ry: 0.3, s: 0.001 }], [0.36, { s: 0.001 }], [0.37, { s: 1, y: 2.5, ry: 0.3 }], [0.45, { y: 0.84, ry: 0 }], [0.47, { y: 0.86 }]] },
      { obj: dimUp, keys: [[0, { x: 2.05, z: 1.15, s: 0.001 }], [0.44, { s: 0.001 }], [0.45, { sx: 1, sz: 1, sy: 0.001 }], [0.5, { sy: 1 }], [0.55, { s: 1 }], [0.58, { s: 0.001 }]] },
      { obj: wingL, keys: [[0, { x: -0.9, y: -1.1, z: 1.0, sz: 0.001, sy: 0.001 }], [0.56, { sz: 0.001, sy: 0.001 }], [0.58, { sy: 1 }], [0.64, { sz: 1 }]] },
      { obj: wingR, keys: [[0, { x: 0.9, y: -1.1, z: 1.0, sz: 0.001, sy: 0.001 }], [0.66, { sz: 0.001, sy: 0.001 }], [0.68, { sy: 1 }], [0.74, { sz: 1 }]] },
      { obj: keyG, keys: [[0, { x: 2.6, y: 1.8, z: 1.4, s: 0.001 }], [0.8, { s: 0.001 }], [0.88, { x: 1.9, y: 1.4, z: 1.2, s: 1.4, ry: -0.5, rz: 0.2 }]] }
    ],
    update(t, open, prog) {
      glass.emissiveIntensity = Math.min(1, Math.max(0, (prog - 0.76) / 0.06)) * 0.9;
      keyG.rotation.y += 0; keyG.position.y += Math.sin(t * 1.6) * 0.002;
    },
    view: { side: -1.6, sideOpen: -1.0, zoom: [[0, 15], [0.35, 13.5], [0.7, 12.5], [1, 12.5]], y: 0.0, tilt: 0.36, roll: 0.0, scrollTurn: -0.22, shadowY: -2.2, spin: 0.04 },
    shadowSize: 6
  };
}
