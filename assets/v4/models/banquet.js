/* Wedding mandap: stage with steps, four gold pillars, draped canopy, marigold strings and a couple sofa.
   On scroll the canopy lifts and the pillars step out, like the hall being set up. */
import { smooth } from '../scene.js';
export default function build(THREE, { small }) {
  const root = new THREE.Group();
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xd9ae5f, metalness: 1, roughness: 0.25, clearcoat: 0.4 });
  const ivory = new THREE.MeshPhysicalMaterial({ color: 0xf6efe2, roughness: 0.6, sheen: 0.6, sheenColor: new THREE.Color(0xfff4dc) });
  const maroon = new THREE.MeshPhysicalMaterial({ color: 0x7c1d2e, roughness: 0.7, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(0xe7899a) });
  const marble = new THREE.MeshPhysicalMaterial({ color: 0xf3eee6, roughness: 0.25, clearcoat: 0.6 });
  const marigold = new THREE.MeshStandardMaterial({ color: 0xf29a1d, roughness: 0.75 });
  const marigold2 = new THREE.MeshStandardMaterial({ color: 0xe86a1a, roughness: 0.75 });
  const leaf = new THREE.MeshStandardMaterial({ color: 0x3f7a3a, roughness: 0.8 });

  /* stage */
  const stage = new THREE.Group();
  const s1 = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.05, 0.22, 8), marble); s1.rotation.y = Math.PI / 8; stage.add(s1);
  const s2 = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.3, 0.14, 8), marble); s2.rotation.y = Math.PI / 8; s2.position.y = -0.17; stage.add(s2);
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.02, 8), maroon); rug.rotation.y = Math.PI / 8; rug.position.y = 0.12; stage.add(rug);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(2.03, 0.025, 8, 8), gold); edge.rotation.set(Math.PI / 2, 0, Math.PI / 8); edge.position.y = 0.1; stage.add(edge);
  /* havan kund in the centre */
  const kund = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.16, 4), gold); kund.rotation.y = Math.PI / 4; kund.position.y = 0.21; stage.add(kund);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 16), new THREE.MeshBasicMaterial({ color: 0xffb347 })); flame.position.y = 0.42; stage.add(flame);
  const glow = new THREE.PointLight(0xffa040, 1.2, 3); glow.position.y = 0.5; stage.add(glow);
  root.add(stage);

  /* sofa for the couple */
  const sofa = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 0.5), maroon); seat.position.y = 0.32; sofa.add(seat);
  const backShape = new THREE.Shape(); backShape.moveTo(-0.6, 0); backShape.lineTo(-0.6, 0.45); backShape.quadraticCurveTo(0, 0.95, 0.6, 0.45); backShape.lineTo(0.6, 0); backShape.lineTo(-0.6, 0);
  const back = new THREE.Mesh(new THREE.ExtrudeGeometry(backShape, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), gold);
  back.position.set(0, 0.38, -0.3); sofa.add(back);
  const cush = new THREE.Mesh(new THREE.ExtrudeGeometry(backShape, { depth: 0.04, bevelEnabled: false }), maroon); cush.scale.set(0.85, 0.8, 1); cush.position.set(0, 0.44, -0.22); sofa.add(cush);
  [-0.5, 0.5].forEach(x => [-0.18, 0.18].forEach(z => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.24, 12), gold); l.position.set(x, 0.12, z); sofa.add(l); }));
  sofa.position.set(0, 0.12, -1.05);
  root.add(sofa);

  /* pillars */
  const pillars = [];
  const pp = [[0, -1.2], [0.16, -1.15], [0.16, -1.05], [0.1, -1.0], [0.09, 0.9], [0.14, 0.98], [0.18, 1.05], [0.18, 1.12], [0, 1.12]].map(p => new THREE.Vector2(p[0], p[1]));
  const pillarGeo = new THREE.LatheGeometry(pp, 32);
  const corners = [[1.35, 1.35], [-1.35, 1.35], [1.35, -1.35], [-1.35, -1.35]];
  corners.forEach(([x, z]) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(pillarGeo, gold));
    /* marigold wrap around the pillar */
    const n = small ? 30 : 60, geo = new THREE.SphereGeometry(0.055, 10, 8);
    const im = new THREE.InstancedMesh(geo, marigold, n), m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const u = i / n, a = u * Math.PI * 10, y = -0.9 + u * 1.8; m.makeTranslation(Math.cos(a) * 0.13, y, Math.sin(a) * 0.13); im.setMatrixAt(i, m); }
    g.add(im);
    g.userData.base = { x, z };
    root.add(g); pillars.push(g);
  });

  /* canopy: square frame with a soft draped dome and hanging marigold strings */
  const canopy = new THREE.Group();
  const frameGeo = new THREE.BoxGeometry(3.0, 0.12, 0.12);
  [[0, 1.4, 0], [0, -1.4, 0], [1.4, 0, Math.PI / 2], [-1.4, 0, Math.PI / 2]].forEach(([x, z, r]) => { const f = new THREE.Mesh(frameGeo, gold); f.position.set(x, 0, z); f.rotation.y = r; canopy.add(f); });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.95, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), ivory);
  dome.scale.set(0.74, 0.42, 0.74); dome.position.y = 0.05; canopy.add(dome);
  /* gathered folds */
  const P = dome.geometry.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const a = Math.atan2(v.z, v.x); const k = 1 + 0.035 * Math.sin(a * 16) * (1 - v.y / 1.95); v.x *= k; v.z *= k; P.setXYZ(i, v.x, v.y, v.z); }
  dome.geometry.computeVertexNormals();
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), gold); finial.position.y = 0.9; canopy.add(finial);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 16), gold); tip.position.y = 1.08; canopy.add(tip);
  const strings = small ? 16 : 28, per = small ? 9 : 13;
  const sg = new THREE.SphereGeometry(0.05, 8, 6);
  const S1 = new THREE.InstancedMesh(sg, marigold, strings * per), S2 = new THREE.InstancedMesh(sg, marigold2, strings * per);
  const m2 = new THREE.Matrix4(); let k1 = 0;
  for (let s = 0; s < strings; s++) {
    const t = s / strings, side = Math.floor(t * 4), f = (t * 4) % 1;
    const x = side === 0 ? -1.4 + f * 2.8 : side === 1 ? 1.4 : side === 2 ? 1.4 - f * 2.8 : -1.4;
    const z = side === 0 ? 1.4 : side === 1 ? 1.4 - f * 2.8 : side === 2 ? -1.4 : -1.4 + f * 2.8;
    const len = 0.55 + 0.25 * Math.sin(s * 1.7);
    for (let i = 0; i < per; i++) { m2.makeTranslation(x, -0.08 - i * len / per, z); (i % 2 ? S2 : S1).setMatrixAt(k1, m2); k1++; }
  }
  const strand = new THREE.Group(); strand.add(S1, S2); canopy.add(strand);
  /* leaf toran on the front beam */
  for (let i = 0; i < 11; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), leaf); l.rotation.x = Math.PI; l.position.set(-1.25 + i * 0.25, -0.16, 1.47); canopy.add(l); }
  root.add(canopy);

  /* warm fairy lights along the canopy frame */
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0 }), 48);
  { const mm = new THREE.Matrix4(); for (let i = 0; i < 48; i++) { const t = i / 48, side = Math.floor(t * 4), f = (t * 4) % 1; const x = side === 0 ? -1.45 + f * 2.9 : side === 1 ? 1.45 : side === 2 ? 1.45 - f * 2.9 : -1.45; const z = side === 0 ? 1.45 : side === 1 ? 1.45 - f * 2.9 : side === 2 ? -1.45 : -1.45 + f * 2.9; mm.makeTranslation(x, 0.1, z); bulbs.setMatrixAt(i, mm); } }
  canopy.add(bulbs);
  root.position.y = -0.2;
  const C = (h) => new THREE.Color(h);
  const TH = [
    { drape: C(0xf7d65c), rug: C(0xe39a14), f1: C(0xf6c21b), f2: C(0xf08a12), bulb: C(0xffd27a) },
    { drape: C(0x8dbb6b), rug: C(0x2f6b3a), f1: C(0xec5a93), f2: C(0xf6b21b), bulb: C(0xffe2a8) },
    { drape: C(0xf6efe2), rug: C(0x7c1d2e), f1: C(0xf29a1d), f2: C(0xd8341f), bulb: C(0xffc56b) },
    { drape: C(0xe3e9f7), rug: C(0x263a68), f1: C(0xfbfbff), f2: C(0xf1c9d6), bulb: C(0xdfeaff) }
  ];
  const TS = [0, 0.62, 0.74, 0.86];
  /* the process: the stage is laid, pillars rise, the canopy comes down, marigold strings fall open, the couple sofa slides in, the havan is lit */
  const parts = [
    { obj: stage, keys: [[0, { y: -0.95 }]] },
    { obj: canopy, keys: [[0, { y: 3.4, ry: 0.5, rx: 0.12 }], [0.26, { y: 3.4, ry: 0.5, rx: 0.12 }], [0.38, { y: 2.25, ry: 0, rx: 0 }], [0.41, { y: 2.3 }]] },
    { obj: strand, keys: [[0, { sy: 0.001 }], [0.4, { sy: 0.001 }], [0.48, { sy: 1 }]] },
    { obj: sofa, keys: [[0, { y: -0.83, z: 2.6, s: 0.001 }], [0.44, { z: 2.6, s: 0.001 }], [0.46, { s: 1 }], [0.54, { z: -1.05 }]] }
  ];
  pillars.forEach((p, i) => { const { x, z } = p.userData.base; const a = 0.08 + i * 0.04; parts.push({ obj: p, keys: [[0, { x: x * 1.35, z: z * 1.35, y: 1.0 + (i % 2) * 0.4, rx: z * 0.2, rz: -x * 0.2 }], [a, { x: x * 1.3, z: z * 1.3 }], [a + 0.1, { x, z, y: 0.2, rx: 0, rz: 0 }], [a + 0.12, { y: 0.25 }]] }); });
  return {
    root, parts, flat: true,
    update(t, open, prog) {
      const lit = smooth(0.5, 0.56, prog);
      /* the decor changes theme as you keep scrolling: haldi, mehendi, wedding, reception */
      const tc = (k) => { let c = TH[0][k].clone(); for (let i = 1; i < TH.length; i++) c.lerp(TH[i][k], smooth(TS[i] - 0.03, TS[i] + 0.03, prog)); return c; };
      ivory.color.copy(tc('drape')); maroon.color.copy(tc('rug')); marigold.color.copy(tc('f1')); marigold2.color.copy(tc('f2')); bulbs.material.color.copy(tc('bulb')); glow.color.copy(tc('bulb'));
      flame.scale.set(lit, lit * (1 + Math.sin(t * 9) * 0.12), lit); glow.intensity = lit * (1.1 + Math.sin(t * 7) * 0.2);
      bulbs.material.opacity = smooth(0.48, 0.54, prog) * (0.75 + 0.25 * Math.sin(t * 5));
    },
    view: { side: -2.0, sideOpen: -1.4, zoom: [[0, 17.5], [0.4, 16.5], [0.8, 15], [1, 15]], y: -0.5, tilt: 0.32, roll: 0.0, scrollTurn: 0.35, shadowY: -1.5, spin: 0.08, float: 0.03 },
    viewSmall: { sideOpen: 0.15, zoom: [[0, 21], [0.4, 20], [0.8, 18.5], [1, 18.5]] },
    shadowSize: 7
  };
}
