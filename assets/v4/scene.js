/* Shared live 3D hero for the round 4 samples. A model file builds the object from code;
   this file lights it like a studio shot, turns it with scroll and pointer, and pins the callouts. */
import * as THREE from '../vendor/three-170/three.module.min.js';
import { RoomEnvironment } from '../vendor/three-170/RoomEnvironment.js';

export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
const F = ['x', 'y', 'z', 'rx', 'ry', 'rz', 'sx', 'sy', 'sz'];
/* keys: [[progress, {x, y, z, rx, ry, rz, s, sx, sy, sz}], ...]. Each field holds its last value until changed. */
function prepKeys(keys, obj) {
  let last = obj ? { x: obj.position.x, y: obj.position.y, z: obj.position.z, rx: obj.rotation.x, ry: obj.rotation.y, rz: obj.rotation.z, sx: obj.scale.x, sy: obj.scale.y, sz: obj.scale.z }
    : { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1 };
  return keys.map(([p, st]) => { const o = Object.assign({}, last, st); if (st.s != null) { o.sx = o.sy = o.sz = st.s; } last = o; return [p, o]; });
}
export function sample(keys, p) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (p <= keys[i][0]) { const [a, A] = keys[i - 1], [b, B] = keys[i]; const t = smooth(a, b, p); const o = {}; for (const f of F) o[f] = lerp(A[f], B[f], t); return o; }
  }
  return keys[keys.length - 1][1];
}
export function curve(keys, p) { /* [[p, value], ...] smooth steps between numbers */
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (p <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], smooth(keys[i - 1][0], keys[i][0], p));
  return keys[keys.length - 1][1];
}

/* bounding box of everything visible under obj, in world space */
function visibleBox(THREE, obj, box) {
  box.makeEmpty();
  const tmp = new THREE.Box3();
  obj.traverseVisible(o => {
    if (!(o.isMesh)) return;
    const sc = o.getWorldScale(_v3 || (_v3 = new THREE.Vector3()));
    if (Math.abs(sc.x * sc.y * sc.z) < 1e-5) return;
    let bb;
    if (o.isInstancedMesh) { if (!o.boundingBox) o.computeBoundingBox(); bb = o.boundingBox; }
    else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bb = o.geometry.boundingBox; }
    tmp.copy(bb).applyMatrix4(o.matrixWorld); box.union(tmp);
  });
  return box;
}
let _v3 = null;

export function boot(build) {
  const canvas = document.getElementById('gl');
  const small = matchMedia('(max-width: 899px)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { document.documentElement.classList.add('no-gl'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !small;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  scene.environmentIntensity = 0.8;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  const key = new THREE.DirectionalLight(0xfff1dc, 3);
  key.position.set(3.5, 5, 4); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xd6e8ff, 1.6); rim.position.set(-4, 2, -3); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9e0dc, 0.4));

  const M = build(THREE, { small, reduce, scene });
  const holder = new THREE.Group();
  holder.add(M.root);
  scene.add(holder);
  M.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const V = Object.assign({ side: -1.25, sideOpen: -0.55, z: 9.6, zOpen: 12.5, y: 0.35, look: 0, spin: 0.25, scrollTurn: 1.6, tilt: 0.12, roll: 0.18, float: 0.06, shadowY: -2.4 }, M.view || {});
  const VS = Object.assign({}, V, { side: 0, sideOpen: 0.6, z: V.z, zOpen: V.zOpen * 0.95 }, M.viewSmall || {});
  if (V.zoom && !(M.viewSmall || {}).zoom) VS.zoom = V.zoom.map(([p, z]) => [p, z * (V.smallK || 1.18)]);

  /* soft contact shadow */
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(20,30,28,0.32)'); gr.addColorStop(0.5, 'rgba(20,30,28,0.12)'); gr.addColorStop(1, 'rgba(20,30,28,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const st = new THREE.CanvasTexture(c); st.colorSpace = THREE.SRGBColorSpace;
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(M.shadowSize || 3.4, M.shadowSize || 3.4), new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = V.shadowY; scene.add(blob);


  let W = 1, H = 1;
  function resize() { const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
  let visible = true, prog = 0; const t0 = performance.now(); const v = new THREE.Vector3();
  /* auto framing: the model always fills its part of the screen. On wide screens that is the area right of the copy, on phones the canvas itself */
  const fitBox = new THREE.Box3(), fsize = new THREE.Vector3(), fcen = new THREE.Vector3();
  let region = { fx: 0.5, fw: 0.9, fy: 0.5, fh: 0.8 };
  function measure() {
    if (small) { region = { fx: 0.5, fw: 0.86, fy: 0.5, fh: 0.84 }; return; }
    const copy = document.querySelector('.hcopy.s1'); const r = canvas.getBoundingClientRect();
    const margin = Math.max(24, (r.width - 1240) / 2);
    const left = copy ? Math.min(r.width * 0.6, copy.getBoundingClientRect().right - r.left + 48) : r.width * 0.5;
    const right = r.width - margin;
    region = { fx: (left + right) / 2 / r.width, fw: (right - left) / r.width, fy: 0.53, fh: 0.72 };
    const halo = document.querySelector('.halo');
    if (halo) { halo.style.right = 'auto'; halo.style.left = (region.fx * 100).toFixed(2) + '%'; halo.style.transform = 'translate(-50%, -46%)'; }
  }
  measure(); addEventListener('resize', measure);
  const cam = { x: 0, y: 0, d: 12, init: false }; let fcount = 0;
  const fit = M.fit !== false;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(canvas);
  const P = small ? VS : V;

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = (now - t0) / 1000;
    prog += ((window.__heroProgress || 0) - prog) * 0.12;
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    const open = M.flat ? 0 : smooth(0.12, 0.42, prog) * (1 - smooth(0.86, 0.99, prog));
    for (const p of M.parts) {
      if (p.keys) { const o = sample(p.k || (p.k = prepKeys(p.keys, M.fromObj ? p.obj : null)), prog); p.obj.position.set(o.x, o.y, o.z); p.obj.rotation.set(o.rx, o.ry, o.rz); p.obj.scale.set(o.sx || 1e-4, o.sy || 1e-4, o.sz || 1e-4); continue; }
      const a = p.rest, b = p.open;
      p.obj.position.set(lerp(a.x || 0, b.x ?? a.x ?? 0, open), lerp(a.y || 0, b.y ?? a.y ?? 0, open), lerp(a.z || 0, b.z ?? a.z ?? 0, open));
      p.obj.rotation.set(lerp(a.rx || 0, b.rx ?? a.rx ?? 0, open), lerp(a.ry || 0, b.ry ?? a.ry ?? 0, open), lerp(a.rz || 0, b.rz ?? a.rz ?? 0, open));
    }
    if (M.update) M.update(t, open, prog);
    holder.rotation.y = (reduce ? 0 : t * P.spin) + prog * Math.PI * P.scrollTurn + mx * 0.5;
    holder.rotation.x = P.tilt + my * 0.18;
    holder.rotation.z = lerp(P.roll, -P.roll * 0.4, smooth(0, 0.4, prog));
    holder.position.y = P.y + (reduce ? 0 : Math.sin(t * 1.1) * P.float);
    if (fit) {
      if (fcount++ % 3 === 0 || !cam.init) {
        holder.updateMatrixWorld(true);
        visibleBox(THREE, holder, fitBox);
        if (!fitBox.isEmpty()) {
          fitBox.getSize(fsize); fitBox.getCenter(fcen);
          const tn = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), a = camera.aspect;
          const hy = fsize.y / 2, hx = fsize.x / 2, hz = fsize.z / 2;
          const d = Math.max(hy / (region.fh * tn), hx / (region.fw * 0.94 * tn * a)) + hz * 0.6;
          const tx2 = fcen.x - (2 * region.fx - 1) * tn * d * a;
          const ty2 = fcen.y - (1 - 2 * region.fy) * tn * d;
          if (!cam.init) { cam.x = tx2; cam.y = ty2; cam.d = d; cam.init = true; }
          cam.tx = tx2; cam.ty = ty2; cam.td = d;
        }
      }
      if (cam.init) {
        const k = 0.07; cam.x += (cam.tx - cam.x) * k; cam.y += (cam.ty - cam.y) * k; cam.d += (cam.td - cam.d) * k;
        camera.position.set(cam.x + mx * 0.25, cam.y + cam.d * 0.04, fcen.z + cam.d);
        camera.lookAt(cam.x + mx * 0.25, cam.y, fcen.z);
      }
    } else {
      const cz = P.zoom ? curve(P.zoom, prog) : lerp(P.z, P.zOpen, open);
      const sx = lerp(P.side, P.sideOpen, smooth(0.1, 0.45, prog));
      camera.position.set(sx + mx * 0.3, lerp(0.35, 0.15, open), cz);
      camera.lookAt(sx, P.look, 0);
    }
    blob.material.opacity = 1 - open * 0.5;
    renderer.render(scene, camera);

  }
  requestAnimationFrame(frame);
  document.documentElement.classList.add('gl-ready');
}
