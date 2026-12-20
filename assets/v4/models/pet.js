/* Vet's stethoscope with a bone treat. The chest piece swings out and the bone floats in on scroll. */
import { smooth } from '../scene.js';
export default function build(THREE) {
  const root = new THREE.Group();
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xd9dce1, metalness: 1, roughness: 0.14 });
  const rubber = new THREE.MeshPhysicalMaterial({ color: 0x1f5c4c, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const black = new THREE.MeshPhysicalMaterial({ color: 0x1b1b1b, roughness: 0.5 });
  const chest = new THREE.Group();
  const dprof = [[0, 0], [0.46, 0], [0.5, 0.04], [0.5, 0.12], [0.44, 0.16], [0.2, 0.2], [0.1, 0.3], [0.1, 0.45], [0, 0.45]].map(p => new THREE.Vector2(p[0], p[1]));
  chest.add(new THREE.Mesh(new THREE.LatheGeometry(dprof, 64), chrome));
  const dia = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.01, 64), black); dia.position.y = -0.005; chest.add(dia);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.03, 12, 64), rubber); ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; chest.add(ring);
  const steth = new THREE.Group(); root.add(steth); steth.add(chest);
  const tubeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.45, 0), new THREE.Vector3(0.1, 1.0, 0.1), new THREE.Vector3(-0.4, 1.6, 0.4), new THREE.Vector3(-1.1, 1.4, 0.2), new THREE.Vector3(-1.4, 0.6, -0.2), new THREE.Vector3(-0.9, 0.1, -0.5), new THREE.Vector3(-0.2, 0.3, -0.6), new THREE.Vector3(0.4, 0.9, -0.4), new THREE.Vector3(0.6, 1.6, -0.2)
  ], false, 'catmullrom', 0.4);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(tubeCurve, 300, 0.075, 16, false), rubber);
  const ears = new THREE.Group(); ears.position.set(0.6, 1.6, -0.2);
  const yoke = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), chrome); ears.add(yoke);
  [-1, 1].forEach(s => {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(s * 0.25, 0.45, 0), new THREE.Vector3(s * 0.38, 1.05, 0.05), new THREE.Vector3(s * 0.25, 1.3, 0.25)]);
    ears.add(new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.03, 12, false), chrome));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), black); tip.position.set(s * 0.25, 1.3, 0.25); tip.scale.set(1, 0.8, 1.2); ears.add(tip);
  });
  const scope = new THREE.Group(); scope.add(tube, ears); steth.add(scope);
  /* bone treat */
  const boneMat = new THREE.MeshPhysicalMaterial({ color: 0xf3e3c4, roughness: 0.6, sheen: 0.5, sheenColor: new THREE.Color(0xfff2d6) });
  const bone = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.9, 8, 24), boneMat); shaft.rotation.z = Math.PI / 2; bone.add(shaft);
  [[-0.55, 0.12], [-0.55, -0.12], [0.55, 0.12], [0.55, -0.12]].forEach(([x, y]) => { const k = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 16), boneMat); k.position.set(x, y, 0); bone.add(k); });
  root.add(bone);
  /* heartbeat line drawn in the air, and pulse rings from the chest piece */
  const ecgPts = []; const beat = [[0, 0], [0.18, 0], [0.22, 0.12], [0.26, 0], [0.3, 0], [0.33, -0.18], [0.37, 0.75], [0.41, -0.35], [0.45, 0], [0.55, 0], [0.6, 0.18], [0.66, 0], [1, 0]];
  for (let r = 0; r < 2; r++) beat.forEach(([x, y]) => ecgPts.push(new THREE.Vector3(-0.9 + (r + x) * 1.35, 2.05 + y * 0.55, 0.5)));
  const ecgCurve = new THREE.CatmullRomCurve3(ecgPts, false, 'catmullrom', 0.05);
  const eg = new THREE.TubeGeometry(ecgCurve, 400, 0.035, 8, false);
  const ecg = new THREE.Mesh(eg, new THREE.MeshBasicMaterial({ color: 0x2fbf86 })); root.add(ecg);
  const eTotal = eg.index.count; eg.setDrawRange(0, 0);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), new THREE.MeshBasicMaterial({ color: 0x9ff5cf })); root.add(dot);
  const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.56, 64), new THREE.MeshBasicMaterial({ color: 0x2fbf86, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); chest.add(r); r.rotation.x = Math.PI / 2; r.position.y = -0.02; return r; });
  const heart = (() => { const sh = new THREE.Shape(); sh.moveTo(0, -0.35); sh.bezierCurveTo(-0.55, 0.05, -0.35, 0.5, 0, 0.25); sh.bezierCurveTo(0.35, 0.5, 0.55, 0.05, 0, -0.35);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4 }); g.center();
    return new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0xe5484d, roughness: 0.3, clearcoat: 1 })); })();
  root.add(heart);
  const tmp = new THREE.Vector3();
  /* the patient: a friendly beagle built from soft shapes */
  const dog = new THREE.Group();
  const white = new THREE.MeshPhysicalMaterial({ color: 0xf6f1e8, roughness: 0.75, sheen: 0.6, sheenColor: new THREE.Color(0xffffff) });
  const tan = new THREE.MeshPhysicalMaterial({ color: 0xc98a4b, roughness: 0.75, sheen: 0.5, sheenColor: new THREE.Color(0xffd2a0) });
  const saddle = new THREE.MeshPhysicalMaterial({ color: 0x3a2a20, roughness: 0.8, sheen: 0.3 });
  const shine = new THREE.MeshPhysicalMaterial({ color: 0x111111, roughness: 0.15, clearcoat: 1 });
  const ball = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, parent = dog) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; };
  const cap = (r, l, mat, parent = dog) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 10, 24), mat); parent.add(m); return m; };
  /* body and saddle patch */
  const torso = cap(0.42, 0.9, white); torso.rotation.z = Math.PI / 2; torso.position.set(0, 0.95, 0);
  const patch = ball(0.44, saddle, -0.12, 1.12, 0, 1.25, 0.78, 1.02);
  const chestFur = ball(0.36, white, 0.48, 0.9, 0, 0.9, 1.1, 0.95);
  /* legs */
  const legs = [];
  [[0.42, 0.2], [0.42, -0.2], [-0.42, 0.2], [-0.42, -0.2]].forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0.78, z); const l = cap(0.11, 0.48, white, g); l.position.y = -0.38; const paw = ball(0.13, white, 0, -0.68, 0.03, 1, 0.7, 1.25, g); dog.add(g); legs.push(g); });
  /* head */
  const head = new THREE.Group(); head.position.set(0.72, 1.42, 0); dog.add(head);
  ball(0.34, tan, 0, 0.04, 0, 1.05, 0.98, 0.95, head);
  const blaze = ball(0.12, white, 0.26, 0.12, 0, 1.2, 1.6, 0.8, head);
  const snout = ball(0.2, white, 0.34, -0.1, 0, 1.25, 0.85, 0.95, head);
  ball(0.075, shine, 0.58, -0.04, 0, 1, 0.8, 1.1, head);
  [-1, 1].forEach(sd => { ball(0.05, shine, 0.24, 0.13, sd * 0.17, 1, 1.1, 1, head); ball(0.016, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.27, 0.15, sd * 0.19, 1, 1, 1, head); });
  const earL = new THREE.Group(), earR = new THREE.Group();
  [[earL, 1], [earR, -1]].forEach(([g, sd]) => { g.position.set(-0.05, 0.14, sd * 0.3); ball(0.2, saddle, 0, -0.22, 0, 0.55, 1.35, 0.28, g); g.rotation.x = sd * 0.15; head.add(g); });
  const tongue = ball(0.06, new THREE.MeshPhysicalMaterial({ color: 0xe8728a, roughness: 0.4, clearcoat: 0.5 }), 0.42, -0.26, 0, 1.1, 0.5, 1.3, head);
  /* collar with tag */
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.045, 12, 48), new THREE.MeshPhysicalMaterial({ color: 0xd8443c, roughness: 0.45, clearcoat: 0.6 })); collar.rotation.y = Math.PI / 2; collar.rotation.z = 0.5; collar.position.set(0.58, 1.18, 0); dog.add(collar);
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 24), chrome); tag.rotation.z = Math.PI / 2; tag.position.set(0.72, 0.98, 0); dog.add(tag);
  /* tail */
  const tail = new THREE.Group(); tail.position.set(-0.82, 1.15, 0); dog.add(tail);
  const tc = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.12, 0.25, 0), new THREE.Vector3(-0.08, 0.55, 0)]);
  tail.add(new THREE.Mesh(new THREE.TubeGeometry(tc, 24, 0.06, 10, false), tan));
  ball(0.075, white, -0.08, 0.57, 0, 1, 1.3, 1, tail);
  dog.position.set(1.3, -0.95, 0.2); dog.rotation.y = Math.PI + 0.5; dog.scale.setScalar(1.45); steth.scale.setScalar(0.72);
  root.add(dog);
  root.scale.setScalar(0.95); root.position.y = -0.4;
  /* the process: the vet listens to the dog's heart, the beat is traced, all clear, and a treat drops in */
  return {
    root, flat: true,
    parts: [
      { obj: steth, keys: [[0, { x: -1.9, y: -0.1, z: 0.3, ry: 0.3, s: 0.72 }], [0.16, { x: -1.8, y: -0.1 }], [0.32, { x: -0.2, y: 0.43, z: 0.75, ry: 0, rz: 0.75 }]] },
      { obj: chest, keys: [[0, { rx: 0.9, y: -0.1 }], [0.2, { rx: 0.9 }], [0.32, { rx: 0, ry: 0, rz: Math.PI / 2 - 0.75 }]] },
      { obj: bone, keys: [[0, { x: -0.6, y: 3.0, z: 1.1, rz: 1.2, rx: 0.6, s: 0.001 }], [0.64, { x: -0.6, y: 3.0, s: 0.001 }], [0.66, { s: 0.8 }], [0.76, { x: -0.55, y: -0.85, z: 1.1, rz: 0.2, rx: 0.3 }], [0.79, { y: -0.75 }], [0.82, { y: -0.82 }]] },
      { obj: heart, keys: [[0, { x: 0.7, y: 2.55, z: 0.5, s: 0.001 }], [0.6, { s: 0.001 }], [0.68, { s: 1.2 }], [0.74, { s: 1 }]] }
    ],
    update(t, open, prog) {
      const k = smooth(0.34, 0.6, prog), fade = 1 - smooth(0.62, 0.7, prog);
      eg.setDrawRange(0, Math.floor(eTotal * k / 3) * 3); ecg.material.transparent = true; ecg.material.opacity = fade; ecg.visible = fade > 0.02 && k > 0.001;
      ecgCurve.getPoint(Math.min(0.999, k), tmp); dot.position.copy(tmp); dot.visible = k > 0.01 && k < 0.999 && fade > 0.5;
      const listen = smooth(0.32, 0.38, prog) * (1 - smooth(0.62, 0.7, prog));
      rings.forEach((r, i) => { const q = (t * 0.9 + i / 3) % 1; r.scale.setScalar(1 + q * 1.6); r.material.opacity = listen * (1 - q) * 0.8; r.visible = listen > 0.01; });
      if (prog > 0.74) heart.scale.setScalar(1 + Math.max(0, Math.sin(t * 6)) * 0.08);
      heart.rotation.y = -root.parent.rotation.y + Math.sin(t * 1.2) * 0.25;
      /* the dog: breathing, tail wag that speeds up when the treat arrives, head follows the treat */
      const happy = smooth(0.72, 0.8, prog);
      tail.rotation.x = Math.sin(t * (6 + happy * 10)) * (0.35 + happy * 0.25); tail.rotation.z = -0.4;
      torso.scale.set(1, 1 + Math.sin(t * 2.4) * 0.015, 1);
      head.rotation.z = -happy * 0.35 + Math.sin(t * 0.9) * 0.05; head.rotation.x = Math.sin(t * 0.7) * 0.08 * (1 - happy);
      earL.rotation.z = Math.sin(t * 3) * 0.05; earR.rotation.z = -Math.sin(t * 3.2) * 0.05;
      tongue.visible = happy > 0.3 || prog < 0.2;
      legs[0].rotation.z = happy * Math.max(0, Math.sin(t * 5)) * 0.25;
    },
    view: { side: -1.3, sideOpen: -1.0, z: 12, zOpen: 12, y: 0.0, tilt: 0.12, roll: 0.0, scrollTurn: 0.0, shadowY: -1.4, spin: 0.0 },
    shadowSize: 5.5
  };
}
