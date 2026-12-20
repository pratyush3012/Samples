/* SmileCare sample: real time 3D dental implant (zirconia crown, titanium abutment, threaded implant).
   Built from code, lit with a studio environment, driven by scroll through window.__implantProgress. */
import * as THREE from '../assets/vendor/three-170/three.module.min.js';
import { RoomEnvironment } from '../assets/vendor/three-170/RoomEnvironment.js';

const canvas = document.getElementById('gl');
const small = matchMedia('(max-width: 899px)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  document.documentElement.classList.add('no-gl');
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = !small;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
scene.environmentIntensity = 0.75;

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
camera.position.set(0, 0.35, 9.5);

/* lights: warm key, cool rim, soft fill */
const key = new THREE.DirectionalLight(0xfff1dc, 3.0);
key.position.set(3.5, 5, 4);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.left = -3; key.shadow.camera.right = 3; key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
scene.add(key);
const rim = new THREE.DirectionalLight(0xcfe6ff, 1.6);
rim.position.set(-4, 2, -3);
scene.add(rim);
scene.add(new THREE.HemisphereLight(0xffffff, 0xd9e6df, 0.35));

/* ---------- materials ---------- */
const zirconia = new THREE.MeshPhysicalMaterial({
  color: 0xece4d6, roughness: 0.38, metalness: 0,
  clearcoat: 0.6, clearcoatRoughness: 0.25,
  sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xfff6e8),
  transmission: small ? 0 : 0.12, thickness: 1.2, ior: 1.5,
  attenuationColor: new THREE.Color(0xf1dcc0), attenuationDistance: 1.5
});
const titanium = new THREE.MeshPhysicalMaterial({
  color: 0xc4c8cd, metalness: 1, roughness: 0.24, clearcoat: 0.3, clearcoatRoughness: 0.3
});
const titaniumDark = titanium.clone();
titaniumDark.color.set(0xa9aeb5); titaniumDark.roughness = 0.32;

/* ---------- helpers ---------- */
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- crown: lathe, then sculpt four cusps and a central groove ---------- */
function makeCrown() {
  const pts = [];
  const prof = [
    [0.0, 0.02], [0.3, 0.0], [0.4, 0.03], [0.48, 0.14], [0.55, 0.32], [0.58, 0.46],
    [0.56, 0.6], [0.5, 0.72], [0.42, 0.79], [0.3, 0.82], [0.16, 0.8], [0.0, 0.76]
  ];
  /* resample the profile with a smooth curve */
  const curve = new THREE.SplineCurve(prof.map(p => new THREE.Vector2(p[0], p[1])));
  curve.getPoints(90).forEach(p => pts.push(new THREE.Vector2(Math.max(0, p.x), p.y)));
  const g = new THREE.LatheGeometry(pts, 160);
  const pos = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const r = Math.hypot(v.x, v.z), th = Math.atan2(v.z, v.x);
    /* slightly square molar footprint */
    const sq = 1 + 0.07 * Math.cos(4 * th + 0.3) + 0.03 * Math.cos(2 * th);
    const k = smooth(0.0, 0.3, v.y);
    v.x *= lerp(1, sq, k); v.z *= lerp(1, sq, k) * 0.94;
    /* cusps on the biting surface */
    const top = smooth(0.55, 0.78, v.y);
    if (top > 0) {
      const t = r / 0.5;
      const cusp = Math.pow(0.5 + 0.5 * Math.cos(4 * th + 0.3), 1.6) * Math.exp(-Math.pow((t - 0.62) / 0.28, 2));
      const groove = Math.exp(-Math.pow(t / 0.22, 2)) + 0.6 * Math.exp(-Math.pow(Math.sin(2 * th + 0.15) * t / 0.07, 2)) * smooth(0.05, 0.4, t) * (1 - smooth(0.6, 0.9, t));
      v.y += top * (0.17 * cusp - 0.1 * groove);
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, zirconia);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/* ---------- abutment: collar plus tapered post with flats ---------- */
function makeAbutment() {
  const grp = new THREE.Group();
  const prof = [[0, -0.42], [0.2, -0.42], [0.3, -0.3], [0.37, -0.1], [0.4, 0.0], [0.4, 0.06], [0.3, 0.1], [0.27, 0.14], [0.2, 0.62], [0.17, 0.68], [0, 0.69]];
  const g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 96);
  const pos = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    if (v.y > 0.12) { /* one flat side that stops the crown rotating */
      if (v.x > 0.15) v.x = 0.15 + (v.x - 0.15) * 0.25;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, titanium);
  m.castShadow = m.receiveShadow = true;
  grp.add(m);
  /* a fine machined ring on the collar */
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.012, 12, 96), titaniumDark);
  ring.rotation.x = Math.PI / 2; ring.position.y = -0.04;
  grp.add(ring);
  return grp;
}

/* ---------- implant body: tapered core plus a helical thread ---------- */
function makeImplant() {
  const grp = new THREE.Group();
  const H = 2.1;
  const radiusAt = y => { /* y from 0 (top) to H (tip) */
    const t = y / H;
    return lerp(0.34, 0.24, t) * (t > 0.86 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.86) / 0.14, 2)) * 0.85 + 0.15) : 1);
  };
  const prof = [];
  prof.push(new THREE.Vector2(0, 0.06));
  prof.push(new THREE.Vector2(0.36, 0.06));
  prof.push(new THREE.Vector2(0.37, 0));
  for (let i = 0; i <= 60; i++) { const y = (i / 60) * H; prof.push(new THREE.Vector2(radiusAt(y), -y)); }
  prof.push(new THREE.Vector2(0, -H - 0.02));
  prof.reverse();
  const core = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), titaniumDark);
  core.castShadow = core.receiveShadow = true;
  grp.add(core);

  class Helix extends THREE.Curve {
    getPoint(u, target = new THREE.Vector3()) {
      const y = lerp(0.12, H * 0.93, u);
      const turns = 13;
      const a = u * turns * Math.PI * 2;
      const r = radiusAt(y) + 0.005;
      return target.set(Math.cos(a) * r, -y, Math.sin(a) * r);
    }
  }
  const thread = new THREE.Mesh(new THREE.TubeGeometry(new Helix(), small ? 520 : 900, 0.062, small ? 6 : 10, false), titanium);
  thread.scale.set(1, 1, 1);
  thread.castShadow = thread.receiveShadow = true;
  grp.add(thread);
  /* polished neck band */
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.36, 0.12, 96, 1, true), titanium);
  neck.position.y = 0.0;
  grp.add(neck);
  return grp;
}

const tooth = new THREE.Group();
const crown = makeCrown();
const abut = makeAbutment();
const implant = makeImplant();
tooth.add(crown, abut, implant);
tooth.scale.setScalar(0.86);
const world = new THREE.Group(); world.add(tooth); scene.add(world);

/* jaw in cutaway: bone with gum on top, two neighbour teeth, and the gap where the new tooth goes */
const cut = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.02);
const jaw = new THREE.Group();
const boneMat = new THREE.MeshPhysicalMaterial({ color: 0xf1e6d2, roughness: 0.7, sheen: 0.3, side: THREE.DoubleSide, clippingPlanes: [cut] });
const marrowMat = new THREE.MeshStandardMaterial({ color: 0xe3cfae, roughness: 0.9, side: THREE.DoubleSide, clippingPlanes: [cut] });
const gumMat = new THREE.MeshPhysicalMaterial({ color: 0xe8899a, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3, sheen: 0.5, sheenColor: new THREE.Color(0xffc0c8), side: THREE.DoubleSide, clippingPlanes: [cut] });
const rbox = (w, h, d, r) => { const sh = new THREE.Shape(); const x = -w / 2, y = -h / 2; sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h); sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, -d / 2); return g; };
const bone = new THREE.Mesh(rbox(3.6, 1.75, 1.5, 0.3), boneMat); bone.position.y = -1.17; jaw.add(bone);
const marrow = new THREE.Mesh(rbox(3.2, 1.35, 1.2, 0.25), marrowMat); marrow.position.y = -1.25; jaw.add(marrow);
const gum = new THREE.Mesh(rbox(3.75, 0.42, 1.65, 0.2), gumMat); gum.position.y = -0.16; jaw.add(gum);
[-1.25, 1.25].forEach(x => { const n = makeCrown(); n.scale.set(1.25, 1.18, 1.25); n.position.set(x, 0.12, 0); n.rotation.y = x > 0 ? 0.4 : -0.3; jaw.add(n); });
jaw.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
world.add(jaw);

/* assembled positions */
const REST = { crown: 0.42, abut: 0.0, implant: -0.44 };
const START = { crown: 2.55, abut: 1.85, implant: 1.15 };
crown.position.y = START.crown; abut.position.y = START.abut; implant.position.y = START.implant;
crown.scale.set(1.5, 1.22, 1.5);
tooth.position.y = 0.0;
/* a soft shine ring once the new tooth is in */
const shine = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.68, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
shine.rotation.x = -Math.PI / 2; world.add(shine);

/* soft contact shadow under the tooth */
function shadowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(23,51,42,0.32)'); gr.addColorStop(0.5, 'rgba(23,51,42,0.12)'); gr.addColorStop(1, 'rgba(23,51,42,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const blob = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false }));
blob.rotation.x = -Math.PI / 2;
blob.position.y = -2.2;
scene.add(blob);

/* ---------- sizing ---------- */
let W = 0, H = 0;
function resize() {
  const r = canvas.getBoundingClientRect();
  W = Math.max(1, r.width); H = Math.max(1, r.height);
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

/* pointer tilt */
let mx = 0, my = 0, tx = 0, ty = 0;
addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - 0.5); ty = (e.clientY / innerHeight - 0.5); }, { passive: true });

/* ---------- loop ---------- */
let visible = true, t0 = performance.now(), prog = 0;
new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(canvas);
const fitBox = new THREE.Box3(), tbox = new THREE.Box3(), fsize = new THREE.Vector3(), fcen = new THREE.Vector3();
const cam = { init: false }; let fcount = 0; let region = { fx: 0.5, fw: 0.86, fy: 0.5, fh: 0.84 };
function measure() {
  if (small) { region = { fx: 0.5, fw: 0.86, fy: 0.5, fh: 0.84 }; return; }
  const copy = document.querySelector('.hcopy.s1'); const r = canvas.getBoundingClientRect();
  const margin = Math.max(24, (r.width - 1240) / 2);
  const left = copy ? Math.min(r.width * 0.6, copy.getBoundingClientRect().right - r.left + 48) : r.width * 0.5;
  const right = r.width - margin;
  region = { fx: (left + right) / 2 / r.width, fw: (right - left) / r.width, fy: 0.53, fh: 0.72 };
  const halo = document.querySelector('.halo'); if (halo) { halo.style.right = 'auto'; halo.style.left = (region.fx * 100).toFixed(2) + '%'; halo.style.transform = 'translate(-50%, -46%)'; }
}
measure(); addEventListener('resize', measure);
const tmp = new THREE.Vector3();

function frame(now) {
  requestAnimationFrame(frame);
  if (!visible) return;
  const t = (now - t0) / 1000;
  const target = window.__implantProgress || 0;
  prog += (target - prog) * 0.12;
  mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;

  /* the process: implant screws into the bone, abutment screws onto it, crown is set, then a little shine */
  const a = smooth(0.16, 0.38, prog), b = smooth(0.4, 0.52, prog), c = smooth(0.54, 0.68, prog);
  implant.position.y = lerp(START.implant, REST.implant, a); implant.rotation.y = a * Math.PI * 6;
  abut.position.y = lerp(START.abut, REST.abut, b); abut.rotation.y = b * Math.PI * 3;
  crown.position.y = lerp(START.crown, REST.crown, c) + (c > 0.98 ? 0 : Math.sin(c * Math.PI) * 0.06);
  const k = smooth(0.7, 0.8, prog);
  const q = (t * 0.6) % 1; shine.position.y = 0.55 + q * 0.5; shine.scale.setScalar(1 + q * 0.8); shine.material.opacity = k * (1 - q) * 0.7;

  world.rotation.y = lerp(-0.55, -0.2, smooth(0, 0.8, prog)) + (reduce ? 0 : Math.sin(t * 0.35) * 0.12) + mx * 0.45;
  world.rotation.x = 0.22 + my * 0.12;
  world.position.y = (reduce ? 0 : Math.sin(t * 1.1) * 0.04);

  shine.visible = k > 0.01;
  /* camera: frames the jaw and parts so they fill the space right of the copy (desktop) or the canvas (phone) */
  if (fcount++ % 3 === 0 || !cam.init) {
    world.updateMatrixWorld(true); fitBox.makeEmpty();
    world.traverseVisible(o => { if (!o.isMesh || o === shine) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); tbox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); fitBox.union(tbox); });
    fitBox.getSize(fsize); fitBox.getCenter(fcen);
    const tn = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), a = camera.aspect;
    const d = Math.max(fsize.y / 2 / (region.fh * tn), fsize.x / 2 / (region.fw * 0.94 * tn * a)) + fsize.z * 0.3;
    cam.tx = fcen.x - (2 * region.fx - 1) * tn * d * a; cam.ty = fcen.y - (1 - 2 * region.fy) * tn * d; cam.td = d;
    if (!cam.init) { cam.x = cam.tx; cam.y = cam.ty; cam.d = cam.td; cam.init = true; }
  }
  cam.x += (cam.tx - cam.x) * 0.07; cam.y += (cam.ty - cam.y) * 0.07; cam.d += (cam.td - cam.d) * 0.07;
  camera.position.set(cam.x + mx * 0.25, cam.y + cam.d * 0.04, fcen.z + cam.d);
  camera.lookAt(cam.x + mx * 0.25, cam.y, fcen.z);
  blob.material.opacity = 1;
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
document.documentElement.classList.add('gl-ready');
window.__implantReady = true;
