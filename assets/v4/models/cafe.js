/* Stacked burger: sesame bun, lettuce, tomato, cheese, patty. The layers lift apart on scroll. */
export default function build(THREE, { small }) {
  const root = new THREE.Group();
  const noise = (x, y, z) => Math.sin(x * 7.1 + y * 3.3) * Math.cos(z * 6.7 - x * 2.1) * 0.5 + Math.sin(x * 13 + z * 11) * 0.25;
  const bunMat = new THREE.MeshPhysicalMaterial({ color: 0xd98a3a, roughness: 0.45, clearcoat: 0.55, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: new THREE.Color(0xffc477) });
  const crumb = new THREE.MeshStandardMaterial({ color: 0xf1d6a2, roughness: 0.95 });
  function dome(r, h, flip) {
    const pts = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * h)); }
    pts.unshift(new THREE.Vector2(0, 0));
    const g = new THREE.LatheGeometry(pts, 64); if (flip) g.scale(1, -1, 1); g.computeVertexNormals(); return g;
  }
  const top = new THREE.Group();
  const tb = new THREE.Mesh(dome(1.25, 0.78), bunMat); top.add(tb);
  const tbase = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.22, 0.12, 64), crumb); tbase.position.y = -0.06; top.add(tbase);
  const seed = new THREE.SphereGeometry(0.045, 10, 8); seed.scale(1, 0.45, 2);
  const seeds = new THREE.InstancedMesh(seed, new THREE.MeshStandardMaterial({ color: 0xf6e7c1, roughness: 0.6 }), small ? 50 : 90);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < seeds.count; i++) {
    const a = Math.random() * Math.PI * 2, u = Math.acos(1 - Math.random() * 0.75);
    const n = new THREE.Vector3(Math.sin(u) * Math.cos(a), Math.cos(u), Math.sin(u) * Math.sin(a));
    p.set(n.x * 1.25, n.y * 0.78, n.z * 1.25);
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n.clone().normalize()); q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * 6));
    m.compose(p, q, s); seeds.setMatrixAt(i, m);
  }
  top.add(seeds);
  const lettuce = (() => { const g = new THREE.CylinderGeometry(1.42, 1.42, 0.05, 128, 1); const P = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const r = Math.hypot(v.x, v.z), a = Math.atan2(v.z, v.x); if (r > 0.9) { const w = Math.sin(a * 14) * 0.09 + Math.sin(a * 5) * 0.05; v.y += w * (r - 0.9) * 2.2; const k = 1 + Math.sin(a * 9) * 0.04; v.x *= k; v.z *= k; } P.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0x6bb33a, roughness: 0.5, clearcoat: 0.6, sheen: 0.5, sheenColor: new THREE.Color(0xc8f07a), side: THREE.DoubleSide })); })();
  const tomato = new THREE.Group();
  const tm = new THREE.MeshPhysicalMaterial({ color: 0xd8322a, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, transmission: small ? 0 : 0.15, thickness: 0.3 });
  [[-0.45, 0.1], [0.5, -0.15], [0.05, 0.55]].forEach(([x, z]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 48), tm); t.position.set(x, 0, z); tomato.add(t); });
  const cheese = (() => { const g = new THREE.BoxGeometry(2.3, 0.06, 2.3, 40, 1, 40); const P = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const r = Math.max(Math.abs(v.x), Math.abs(v.z)); if (r > 1.05) v.y -= (r - 1.05) * (r - 1.05) * 2.4; P.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); const mesh = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0xf6b21b, roughness: 0.35, clearcoat: 0.8, transmission: small ? 0 : 0.1, thickness: 0.2 })); mesh.rotation.y = 0.5; return mesh; })();
  const patty = (() => { const g = new THREE.CylinderGeometry(1.32, 1.3, 0.38, 96, 6); const P = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = noise(v.x, v.y, v.z) * 0.04; const r = Math.hypot(v.x, v.z); if (r > 0.01) { v.x *= 1 + n; v.z *= 1 + n; } v.y += n * 0.6; P.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0x5a2f1a, roughness: 0.7, clearcoat: 0.3, clearcoatRoughness: 0.6, sheen: 0.3 })); })();
  const bottom = new THREE.Group();
  const bb = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.15, 0.42, 64), bunMat); bottom.add(bb);
  const btop = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.24, 0.04, 64), crumb); btop.position.y = 0.22; bottom.add(btop);
  root.add(top, lettuce, tomato, cheese, patty, bottom);
  /* steam: soft sprites that rise once the burger is served */
  const sc = document.createElement('canvas'); sc.width = sc.height = 64; const sx = sc.getContext('2d');
  const sgr = sx.createRadialGradient(32, 32, 0, 32, 32, 32); sgr.addColorStop(0, 'rgba(255,255,255,0.9)'); sgr.addColorStop(1, 'rgba(255,255,255,0)'); sx.fillStyle = sgr; sx.fillRect(0, 0, 64, 64);
  const steamTex = new THREE.CanvasTexture(sc);
  const steam = [];
  for (let i = 0; i < (small ? 6 : 10); i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false })); sp.userData.o = Math.random(); sp.userData.x = (Math.random() - 0.5) * 1.2; sp.userData.z = (Math.random() - 0.5) * 0.8; root.add(sp); steam.push(sp); }
  /* the burger is built bottom up while you scroll: bun, patty, cheese, tomato, lettuce, top bun, then it steams */
  const drop = (y, a, b, from, tilt) => [[0, from], [a, from], [b - 0.04, { x: 0, z: 0, y: y - 0.06, rx: 0, rz: 0, ry: tilt || 0 }], [b, { y }]];
  return {
    root, flat: true,
    parts: [
      { obj: bottom, keys: drop(-0.18, 0.12, 0.24, { x: -1.4, y: -1.0, z: 0.4, rx: 0.5, rz: 0.4, ry: -0.6 }) },
      { obj: patty, keys: drop(0.22, 0.2, 0.34, { x: 1.8, y: -0.2, z: 0.3, rx: -0.6, rz: -0.5, ry: 0.8 }) },
      { obj: cheese, keys: drop(0.44, 0.3, 0.44, { x: -1.5, y: 0.7, z: -0.3, rx: 0.7, rz: 0.6, ry: 1.1 }, 0.5) },
      { obj: tomato, keys: drop(0.56, 0.4, 0.53, { x: 1.8, y: 1.1, z: -0.2, rx: -0.8, rz: 0.4 }) },
      { obj: lettuce, keys: drop(0.66, 0.48, 0.62, { x: -1.3, y: 1.3, z: 0.2, rx: 0.5, rz: -0.5 }) },
      { obj: top, keys: drop(0.78, 0.56, 0.72, { x: 1.2, y: 1.9, z: 0.3, rx: -0.5, rz: 0.5, ry: 0.9 }) }
    ],
    update(t, open, prog) {
      const on = Math.min(1, Math.max(0, (prog - 0.74) / 0.08));
      steam.forEach(sp => { const k = (t * 0.25 + sp.userData.o) % 1; sp.position.set(sp.userData.x + Math.sin(t + sp.userData.o * 9) * 0.15, 1.7 + k * 1.6, sp.userData.z); sp.scale.setScalar(0.5 + k * 0.9); sp.material.opacity = on * Math.sin(k * Math.PI) * 0.55; });
    },
    view: { side: -1.5, sideOpen: -0.9, zoom: [[0, 16], [0.3, 15], [0.75, 13], [1, 13.5]], y: 0.1, tilt: 0.3, roll: 0.06, scrollTurn: 0.6, shadowY: -1.8, spin: 0.18 },
    shadowSize: 4.4
  };
}
