/* Small helpers shared by the newer models. */
export function rbox(THREE, w, h, d, r, bevel = 0.05) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
  const sh = new THREE.Shape(); const x = -w / 2, y = -h / 2;
  sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.001, d - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 10 });
  g.translate(0, 0, -(d - bevel * 2) / 2); return g;
}
export const mat = (THREE, color, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: 0.5 }, o));
export function tex(THREE, w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function tick(THREE, color, size = 1) {
  const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.35, 0, 0), new THREE.Vector3(-0.1, -0.25, 0), new THREE.Vector3(0.4, 0.3, 0)].map(v => v.multiplyScalar(size)), false, 'catmullrom', 0.1);
  const g = new THREE.TubeGeometry(c, 40, 0.06 * size, 10, false);
  return new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6 }));
}
