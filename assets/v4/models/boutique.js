/* Tailor's dress form on a brass stand, with a measuring tape that wraps around as you scroll. */
import { smooth } from '../scene.js';
export default function build(THREE, { small }) {
  const root = new THREE.Group();
  const linen = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#808080'; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 128; i += 2) { x.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.2})`; x.fillRect(0, i, 128, 1); x.fillStyle = `rgba(0,0,0,${0.1 + Math.random() * 0.15})`; x.fillRect(i, 0, 1, 128); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return t; })();
  const cloth = new THREE.MeshPhysicalMaterial({ color: 0xe6d8bf, roughness: 0.85, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xfff6e6), bumpMap: linen, bumpScale: 0.6 });
  const brass = new THREE.MeshPhysicalMaterial({ color: 0xd2a85c, metalness: 1, roughness: 0.25 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4428, roughness: 0.55 });
  const prof = [[0, -1.12], [0.6, -1.12], [0.68, -0.86], [0.62, -0.52], [0.5, -0.2], [0.55, 0.12], [0.64, 0.42], [0.62, 0.68], [0.47, 0.9], [0.22, 1.02], [0.13, 1.1], [0.13, 1.22], [0, 1.24]];
  const curve = new THREE.SplineCurve(prof.map(p => new THREE.Vector2(p[0], p[1])));
  const pts = curve.getPoints(80).map(p => new THREE.Vector2(Math.max(0, p.x), p.y));
  const tg = new THREE.LatheGeometry(pts, 96);
  const P = tg.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); v.z *= 0.72; if (v.z > 0) v.z += 0.08 * Math.exp(-Math.pow((v.y - 0.45) / 0.18, 2)) * Math.pow(Math.abs(Math.cos(Math.atan2(v.x, v.z))), 2) * 1.6; P.setXYZ(i, v.x, v.y, v.z); }
  tg.computeVertexNormals();
  const form = new THREE.Group();
  form.add(new THREE.Mesh(tg, cloth));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.08, 32), wood); cap.position.y = 1.27; form.add(cap);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), brass); knob.position.y = 1.35; form.add(knob);
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.008, 6, 96), brass); seam.rotation.x = Math.PI / 2; seam.scale.set(1, 0.72, 1); seam.position.y = -0.2; form.add(seam);
  root.add(form);
  const stand = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 24), brass); pole.position.y = -1.75; stand.add(pole);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.14, 24), brass); col.position.y = -1.18; stand.add(col);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.4; const A = new THREE.Vector3(0, -2.36, 0), B = new THREE.Vector3(Math.cos(a) * 0.62, -2.62, Math.sin(a) * 0.62); const d = B.clone().sub(A); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, d.length(), 16), wood); l.position.copy(A).add(B).multiplyScalar(0.5); l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); stand.add(l); }
  root.add(stand);
  /* measuring tape ribbon around the form */
  const tapeTex = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 32; const x = c.getContext('2d');
    x.fillStyle = '#f3cf47'; x.fillRect(0, 0, 1024, 32); x.fillStyle = '#222';
    for (let i = 0; i < 1024; i += 8) { const h = i % 80 === 0 ? 14 : i % 40 === 0 ? 10 : 6; x.fillRect(i, 0, 1.4, h); }
    x.font = 'bold 11px sans-serif'; for (let i = 0; i < 1024; i += 80) x.fillText(String(i / 8), i + 3, 28);
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(4, 1); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
  const rAt = y => { let best = 0.5; for (const p of pts) if (Math.abs(p.y - y) < 0.02) best = p.x; return best; };
  const seg = small ? 300 : 600, pos = [], uv = [], idx = [];
  const turns = 3.2, y0 = 0.55, y1 = -0.9, w = 0.07;
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, a = u * turns * Math.PI * 2, y = y0 + (y1 - y0) * u, r = rAt(y) + 0.02;
    const cx = Math.sin(a) * r, cz = Math.cos(a) * r * 0.76 + 0.02;
    pos.push(cx, y + w, cz, cx, y - w, cz); uv.push(u * turns, 1, u * turns, 0);
    if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); rg.setIndex(idx); rg.computeVertexNormals();
  const tape = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ map: tapeTex, roughness: 0.6, side: THREE.DoubleSide }));
  root.add(tape);
  const total = idx.length;
  /* the suit that gets stitched onto the form: kurta shell with a gold border, revealed from the shoulders down */
  const kprof = [[0.24, 0.98], [0.47, 0.9], [0.63, 0.7], [0.66, 0.42], [0.58, 0.12], [0.53, -0.2], [0.63, -0.52], [0.7, -0.86], [0.76, -1.2], [0.82, -1.55], [0.86, -1.8]];
  const kc = new THREE.SplineCurve(kprof.map(q => new THREE.Vector2(q[0] * 1.06, q[1])));
  const kg = new THREE.LatheGeometry(kc.getPoints(70), 96);
  const KP = kg.attributes.position; for (let i = 0; i < KP.count; i++) { v.fromBufferAttribute(KP, i); v.z *= 0.74; KP.setXYZ(i, v.x, v.y, v.z); } kg.computeVertexNormals();
  const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const suitMat = new THREE.MeshPhysicalMaterial({ color: 0xd4336c, roughness: 0.6, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(0xffb3c8), bumpMap: linen, bumpScale: 0.4, side: THREE.DoubleSide, clippingPlanes: [clip] });
  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xe0b453, metalness: 1, roughness: 0.3, clippingPlanes: [clip] });
  const suit = new THREE.Group(); suit.add(new THREE.Mesh(kg, suitMat));
  const neck = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.03, 10, 64), goldMat); neck.rotation.x = Math.PI / 2; neck.scale.set(1, 0.74, 1); neck.position.y = 0.97; suit.add(neck);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.91, 0.035, 10, 96), goldMat); hem.rotation.x = Math.PI / 2; hem.scale.set(1, 0.74, 1); hem.position.y = -1.8; suit.add(hem);
  const hem2 = hem.clone(); hem2.scale.set(0.97, 0.72, 1); hem2.position.y = -1.7; suit.add(hem2);
  /* small gold buttas on the suit */
  const bg2 = new THREE.SphereGeometry(0.022, 8, 6), bi = new THREE.InstancedMesh(bg2, goldMat, small ? 60 : 120), bm = new THREE.Matrix4();
  for (let i = 0; i < bi.count; i++) { const y = 0.75 - Math.random() * 2.4; let r = 0.6; for (const q of kc.getPoints(70)) if (Math.abs(q.y - y) < 0.04) r = q.x; const a = Math.random() * Math.PI * 2; bm.makeTranslation(Math.sin(a) * (r + 0.01), y, Math.cos(a) * (r + 0.01) * 0.74); bi.setMatrixAt(i, bm); }
  suit.add(bi);
  form.add(suit);
  const tmpV = new THREE.Vector3();
  root.position.y = 0.45;
  /* the process: the tape takes the measurements, comes off, and the stitched suit appears on the form from the shoulders down */
  return {
    root, flat: true,
    parts: [{ obj: form, keys: [[0, {}]] }],
    update(t, open, prog) {
      const wrap = smooth(0.08, 0.4, prog), off = smooth(0.44, 0.52, prog);
      const k = wrap * (1 - off);
      rg.setDrawRange(0, Math.floor(total * Math.max(0, k) / 6) * 6); tape.visible = k > 0.01;
      const sweep = 1.05 - smooth(0.5, 0.8, prog) * 3.0;
      tmpV.set(0, sweep, 0); form.localToWorld(tmpV); clip.constant = -tmpV.y;
      suit.visible = prog > 0.49;
    },
    view: { side: -1.3, sideOpen: -1.0, zoom: [[0, 10.5], [0.4, 10], [0.8, 11.5], [1, 11.5]], y: 0.1, tilt: 0.06, roll: 0.05, scrollTurn: 0.6, shadowY: -2.45, spin: 0.2, float: 0.03 },
    shadowSize: 2.6
  };
}
