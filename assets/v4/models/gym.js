/* Hex dumbbell: knurled chrome handle, rubber hex heads with steel faces. Heads slide apart on scroll. */
export default function build(THREE, { small }) {
  const root = new THREE.Group();
  const knurl = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#888'; x.fillRect(0, 0, 256, 64); x.strokeStyle = '#fff'; x.lineWidth = 2;
    for (let i = -64; i < 256 + 64; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke(); x.beginPath(); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 2); return t; })();
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xd7dadf, metalness: 1, roughness: 0.16, clearcoat: 0.4 });
  const grip = new THREE.MeshPhysicalMaterial({ color: 0xc9ccd1, metalness: 1, roughness: 0.38, bumpMap: knurl, bumpScale: 1.2 });
  const rubber = new THREE.MeshPhysicalMaterial({ color: 0x1d1d1f, roughness: 0.62, metalness: 0, sheen: 0.4, sheenColor: new THREE.Color(0x444444), clearcoat: 0.15, clearcoatRoughness: 0.6 });
  const steel = new THREE.MeshPhysicalMaterial({ color: 0xb8bcc2, metalness: 1, roughness: 0.28 });
  const accent = new THREE.MeshPhysicalMaterial({ color: 0xff5a1f, roughness: 0.4, clearcoat: 0.6 });

  const handle = new THREE.Group();
  const g = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.5, 48, 1), grip); g.rotation.z = Math.PI / 2; handle.add(g);
  [-1, 1].forEach(s => { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.22, 48), chrome); sh.rotation.z = Math.PI / 2; sh.position.x = s * 0.86; handle.add(sh); });
  root.add(handle);

  function head(s) {
    const grp = new THREE.Group();
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.62, 6, 1), rubber);
    hex.rotation.z = Math.PI / 2; hex.rotation.x = Math.PI / 6; grp.add(hex);
    /* bevel rims */
    [-1, 1].forEach(f => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.04, 6, 1), rubber); r.rotation.z = Math.PI / 2; r.rotation.x = Math.PI / 6; r.position.x = f * 0.33; grp.add(r); });
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.66, 48), steel); face.rotation.z = Math.PI / 2; grp.add(face);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 12, 64), accent); ring.rotation.y = Math.PI / 2; ring.position.x = s * 0.335; grp.add(ring);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.08, 48), chrome); cap.rotation.z = Math.PI / 2; cap.position.x = s * 0.36; grp.add(cap);
    root.add(grp); return grp;
  }
  const L = head(-1), R = head(1);
  /* the process: plates float in, slide onto the handle one side at a time, then the dumbbell is lifted in steady reps */
  return {
    root, flat: true,
    parts: [
      { obj: L, keys: [[0, { x: -2.6, y: 0.7, z: -0.4, rx: 1.2, ry: 0.5 }], [0.16, { x: -2.4, y: 0.5, rx: 0.9 }], [0.3, { x: -1.6, y: 0, z: 0, rx: 0.2, ry: 0 }], [0.36, { x: -1.28, rx: 0 }]] },
      { obj: R, keys: [[0, { x: 3.3, y: -0.6, z: 0.5, rx: -1.1, ry: -0.4 }], [0.3, { x: 3.0, y: -0.4, rx: -0.9 }], [0.46, { x: 1.6, y: 0, z: 0, rx: -0.2, ry: 0 }], [0.52, { x: 1.28, rx: 0 }]] },
      { obj: handle, keys: [[0, { rz: 0.15, ry: 0.2 }], [0.3, { rz: 0, ry: 0 }]] }
    ],
    update(t, open, prog) {
      const a = Math.min(1, Math.max(0, (prog - 0.56) / 0.1));
      const rep = 0.5 - 0.5 * Math.cos(t * 2.2);
      root.position.y = a * (rep * 1.0 - 0.35);
      root.rotation.x = a * rep * 0.45;
      root.rotation.z = a * (rep - 0.5) * 0.12;
    },
    view: { side: -1.6, sideOpen: -1.3, zoom: [[0, 13], [0.3, 11.5], [0.6, 10.5], [1, 11]], y: 0.2, tilt: 0.25, roll: 0.2, scrollTurn: 0.5, shadowY: -1.6 },
    shadowSize: 4.6
  };
}
