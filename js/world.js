/* Kampungku - world: terrain, plants, buildings.
   Units are metres. +x is east, +z is south (towards the default camera). */
const T = THREE;
const PHONE = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 500; // same look, lighter housekeeping
const scene = new T.Scene();

let seed = 11;
const rng = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rand = (a, b) => a + rng() * (b - a);
const pick = a => a[Math.floor(rng() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const lerp = (a, b, t) => a + (b - a) * t;

const U = { time: { value: 0 }, wind: { value: 1 } };

/* ---------- Terrain ---------- */
const POND = { x: 11, z: 3, y: -0.32 };
const pondR = a => 7.2 + 1.1 * Math.sin(a * 2 + .6) + .6 * Math.sin(a * 3 + 2) + .3 * Math.sin(a * 5);
const pondE = (x, z) => Math.hypot(x - POND.x, z - POND.z) / pondR(Math.atan2(z - POND.z, x - POND.x));
const JETTY = { x0: 2.3, x1: 7.6, z0: 2.1, z1: 3.9, y: .2 };
const onJetty = (x, z) => x > JETTY.x0 && x < JETTY.x1 && z > JETTY.z0 && z < JETTY.z1;
const MOUNDS = [[-48, 14, 8, 2.2], [-12, 34, 9, 1.4], [26, 39, 9, 1.6], [-48, -12, 9, 2]];
function H(x, z) {
  let y = -1.7 * (1 - smooth(.74, 1.1, pondE(x, z)));
  for (const [mx, mz, r, h] of MOUNDS) y += h * Math.exp(-((x - mx) ** 2 + (z - mz) ** 2) / (r * r));
  const d = Math.hypot(x, z * 1.05);
  y += smooth(50, 100, d) * (6 + 3 * Math.sin(x * .07) + 3 * Math.cos(z * .06 + x * .03));
  return y;
}
// The player's small house. The room grows with each upgrade; the doorway stays put.
const HOME = { step: 1, x: -9.5, floor: .5 };
const homeRect = () => HOME.step > 1 ? { x0: -12.5, x1: -6.5, z0: 2.5, z1: 7.5 } : { x0: -11.5, x1: -7.5, z0: 3.5, z1: 7.5 };
const inHome = (x, z, m = 0) => { if (HOME.gone) return false; const r = homeRect(); return x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m; };
const TOK = {}; // Tok's house, filled in by rumahtok.js
const groundY = (x, z) => TOK.y?.(x, z) ?? yardY(x, z);
const yardY = (x, z) => onJetty(x, z) ? JETTY.y : inHome(x, z) ? HOME.floor : Math.abs(x - HOME.x) < .75 && z >= 7.5 && z < 8.75 ? H(x, z) + HOME.floor * Math.min(1, (8.75 - z) / 1.05) : H(x, z);
const PADDY = { x0: 24, x1: 44, z0: -14, z1: 14 };
const inPaddy = (x, z) => x > PADDY.x0 - .4 && x < PADDY.x1 + .4 && z > PADDY.z0 - .4 && z < PADDY.z1 + .4;

const SPAN = 100, TEX = 2048;
const paint = document.createElement('canvas'); paint.width = paint.height = TEX;
const g2 = paint.getContext('2d', { willReadFrequently: true });
{
  const s = TEX / SPAN, X = x => (x + SPAN / 2) * s;
  g2.fillStyle = '#a2cc48'; g2.fillRect(0, 0, TEX, TEX);
  for (let i = 0; i < 150; i++) {
    g2.fillStyle = pick(['#aed453', '#98c440', '#a8d04e']);
    g2.beginPath(); g2.ellipse(X(rand(-44, 44)), X(rand(-44, 44)), rand(1, 4) * s, rand(.6, 2) * s, rand(-.5, .5), 0, 7); g2.fill();
  }
  const paths = [], path = (pts, w) => paths.push([pts, w]);
  const drawPaths = () => {
    // All edges first, then all fills, so junctions join cleanly
    for (const [col, extra] of [['#c9a562', .45], ['#dfc083', 0]]) for (const [pts, w] of paths) {
      const ww = w + extra;
      g2.strokeStyle = col; g2.lineWidth = ww * s; g2.lineCap = g2.lineJoin = 'round';
      g2.beginPath(); g2.moveTo(X(pts[0][0]), X(pts[0][1]));
      for (let i = 1; i < pts.length - 1; i++) {
        const [a, b] = pts[i], [c, d] = pts[i + 1], end = i === pts.length - 2;
        g2.quadraticCurveTo(X(a), X(b), X(end ? c : (a + c) / 2), X(end ? d : (b + d) / 2));
      }
      g2.stroke();
    }
  };
  // Yard, paths
  path([[-9.5, 8.6], [-7.6, 9.9], [-3.9, 9.4]], 1.4);
  g2.fillStyle = '#dfc083'; g2.beginPath(); g2.ellipse(X(-12), X(-6.5), 6.8 * s, 6.6 * s, 0, 0, 7); g2.fill();
  path([[-8, -22], [-3, -17], [-1.5, -8], [-3.5, -1], [-11.5, -.5]], 1.7);
  path([[-3.6, -2], [-3, 2], [2.6, 3]], 1.5);
  path([[-3, 1], [-4, 8], [-3, 18], [-6, 40]], 1.4);
  path([[-1.6, -8], [2, -9.6], [6, -9.4], [14, -9.5], [19, -7], [23.4, -3]], 1.5);
  for (const [p, w] of Jiran.paths) path(p, w);
  drawPaths(); Jiran.paint(g2, X, s);
  g2.fillStyle = '#dfc083'; g2.beginPath(); g2.ellipse(X(-9.5), X(5.5), 4.7 * s, 4.3 * s, 0, 0, 7); g2.fill();
  g2.beginPath(); g2.ellipse(X(-12), X(-6.5), 6.8 * s, 6.6 * s, 0, 0, 7); g2.fillStyle = '#dfc083'; g2.fill();
  // Road and pavement
  g2.fillStyle = '#8b9294'; g2.fillRect(0, X(-26.6), TEX, 5 * s);
  g2.fillStyle = '#f3efdf'; for (let x = -50; x < 50; x += 3) g2.fillRect(X(x), X(-24.2), 1.5 * s, .16 * s);
  g2.fillStyle = '#d8cfbd'; g2.fillRect(X(-3), X(-30), 25 * s, 3.4 * s);
  // Pond bank
  const ring = k => { g2.beginPath(); for (let a = 0; a < 6.3; a += .05) g2.lineTo(X(POND.x + Math.cos(a) * pondR(a) * k), X(POND.z + Math.sin(a) * pondR(a) * k)); g2.fill(); };
  g2.fillStyle = '#c59a5e'; ring(1.09); g2.fillStyle = '#9d7446'; ring(1.02);
  // Kebun: trodden earth between the plots, which are in garden.js
  g2.fillStyle = '#d2aa70'; g2.fillRect(X(-22.3), X(2.7), 7 * s, 6 * s);
}
const pixels = g2.getImageData(0, 0, TEX, TEX).data;
const groundPixel = (x, z) => { const i = (clamp(Math.round((z + 50) / SPAN * TEX), 0, TEX - 1) * TEX + clamp(Math.round((x + 50) / SPAN * TEX), 0, TEX - 1)) * 4; return [pixels[i], pixels[i + 1], pixels[i + 2]]; };
const isGrass = (x, z) => { const [r, g] = groundPixel(x, z); return g - r > 20 && !inPaddy(x, z); };

let ground;
{
  const N = 190, geo = new T.PlaneGeometry(2, 2, N, N); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, uv = geo.attributes.uv, warp = u => 130 * (.38 * u + .62 * u ** 5);
  for (let i = 0; i < p.count; i++) {
    const x = warp(p.getX(i)), z = warp(p.getZ(i));
    p.setXYZ(i, x, H(x, z), z); uv.setXY(i, x / SPAN + .5, .5 - z / SPAN);
  }
  geo.computeVertexNormals();
  const map = new T.CanvasTexture(paint); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  // Drawn in squares that share one set of points, so the parts off screen are skipped
  ground = new T.Group(); const mat = new T.MeshLambertMaterial({ map }), Q = 10, step = N / Q, v = new T.Vector3();
  for (let a = 0; a < Q; a++) for (let b = 0; b < Q; b++) {
    const I = []; for (let j = a * step; j < (a + 1) * step; j++) for (let i = b * step; i < (b + 1) * step; i++) { const o = j * (N + 1) + i, u = o + N + 1; I.push(o, u, o + 1, u, u + 1, o + 1); }
    const g = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, geo.attributes[k]); g.setIndex(I); const box3 = new T.Box3(); for (const i of I) box3.expandByPoint(v.fromBufferAttribute(p, i)); g.boundingBox = box3; g.boundingSphere = box3.getBoundingSphere(new T.Sphere());
    const m = new T.Mesh(g, mat); m.receiveShadow = true; ground.add(m);
  }
  scene.add(ground);
}

/* ---------- Materials and baking ----------
   Static props are ordinary meshes in `props`; bake() merges them into a few draw calls. */
const props = new T.Group(), mats = {};
const M = (color, o = {}) => mats[color + (o.flat ? 'f' : '') + (o.group || '')] ||= Object.assign(
  new T.MeshLambertMaterial({ color, flatShading: !!o.flat, side: o.group === 'leaf' ? T.DoubleSide : T.FrontSide }), { userData: { group: o.group, flat: o.flat } });
const canopy = c => M(c, { group: 'canopy' });
const leaf = c => M(c, { group: 'leaf' });
const glow = new T.MeshLambertMaterial({ color: '#ffe9b0', emissive: '#ffb84a', emissiveIntensity: 0 }); glow.userData = { keep: true };

function sway(mat, extra) {
  mat.onBeforeCompile = s => {
    s.uniforms.uTime = U.time; s.uniforms.uWind = U.wind;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime,uWind;attribute float sw;attribute vec3 op;varying vec3 vOp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOp=op;transformed.x+=sin(uTime*1.4+position.x*.3+position.z*.23)*sw*uWind;transformed.z+=cos(uTime*1.1+position.x*.2)*sw*.6*uWind;');
    if (extra) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOp;').replace('#include <color_fragment>', '#include <color_fragment>\n' + extra);
  };
  return mat;
}
const GROUPS = {
  solid: new T.MeshLambertMaterial({ vertexColors: true }),
  leaf: sway(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })),
  // Three flat colour bands with a scalloped edge
  canopy: sway(new T.MeshLambertMaterial({ vertexColors: true }), `
    float zz=abs(fract(atan(vOp.z,vOp.x)/6.28318*11.)-.5)*.26, ch=vOp.y+zz;
    diffuseColor.rgb*= ch>.8?vec3(1.42,1.22,.85): ch>.38?vec3(1.):vec3(.6,.78,.95);`)
};
// With `tile`, props are split into squares of that many metres so off-screen ones are skipped
function bake(root, parent = scene, solidMat, tile) {
  const made = [], sets = new Map(), nm = new T.Matrix3(); root.updateMatrixWorld(true);
  root.traverse(m => {
    if (!m.isMesh) return; const mat = m.material, keep = mat.map || mat.userData.keep, kind = keep ? mat : (mat.userData.group || 'solid'), e = m.matrixWorld.elements, key = tile ? `${keep ? mat.uuid : kind}|${Math.floor(e[12] / tile)},${Math.floor(e[14] / tile)}` : kind;
    let g = m.geometry; if (mat.userData.flat) { g = flatOf(g); }
    if (!sets.has(key)) sets.set(key, { kind, list: [], v: 0, n: 0 }); const S = sets.get(key); S.list.push([m, g]); S.v += g.attributes.position.count; S.n += g.index ? g.index.count : g.attributes.position.count;
  });
  // Corners are shared between triangles, which phones draw far faster than loose ones
  for (const S of sets.values()) {
    const key = S.kind, own = typeof key === 'string', bend = key === 'leaf' || key === 'canopy', P = new Float32Array(S.v * 3), N = new Float32Array(S.v * 3), C = own && new Float32Array(S.v * 3), UV = !own && key.map && new Float32Array(S.v * 2), O = bend && new Float32Array(S.v * 3), W_ = bend && new Float32Array(S.v), I = S.v > 65535 ? new Uint32Array(S.n) : new Uint16Array(S.n); let v = 0, k = 0;
    for (const [m, g] of S.list) {
      const p = g.attributes.position.array, n = g.attributes.normal.array, c = g.attributes.color?.array, u = g.attributes.uv?.array, x = g.index?.array, cnt = p.length / 3, e = m.matrixWorld.elements, q = nm.getNormalMatrix(m.matrixWorld).elements, col = m.material.color, sw = m.userData.sw || 0, flip = m.matrixWorld.determinant() < 0, base = v;
      for (let i = 0; i < cnt; i++, v++) {
        const a = p[i * 3], b = p[i * 3 + 1], d = p[i * 3 + 2], j = v * 3; P[j] = e[0] * a + e[4] * b + e[8] * d + e[12]; P[j + 1] = e[1] * a + e[5] * b + e[9] * d + e[13]; P[j + 2] = e[2] * a + e[6] * b + e[10] * d + e[14];
        const r = n[i * 3], s = n[i * 3 + 1], t = n[i * 3 + 2], X = q[0] * r + q[3] * s + q[6] * t, Y = q[1] * r + q[4] * s + q[7] * t, Z = q[2] * r + q[5] * s + q[8] * t, l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1); N[j] = X * l; N[j + 1] = Y * l; N[j + 2] = Z * l;
        if (C) { C[j] = c ? c[i * 3] : col.r; C[j + 1] = c ? c[i * 3 + 1] : col.g; C[j + 2] = c ? c[i * 3 + 2] : col.b; } if (UV && u) { UV[v * 2] = u[i * 2]; UV[v * 2 + 1] = u[i * 2 + 1]; }
        if (bend) { const o = 1 / (Math.sqrt(a * a + b * b + d * d) || 1); O[j] = a * o; O[j + 1] = b * o; O[j + 2] = d * o; W_[v] = sw; }
      }
      const ic = x ? x.length : cnt; for (let i = 0; i < ic; i++) { const s = flip ? i - i % 3 + [0, 2, 1][i % 3] : i; I[k++] = base + (x ? x[s] : s); }
    }
    const g = new T.BufferGeometry(), f = (n, a, z) => a && g.setAttribute(n, new T.BufferAttribute(a, z)); f('position', P, 3); f('normal', N, 3); f('color', C, 3); f('uv', UV, 2); f('op', O, 3); f('sw', W_, 1); g.setIndex(new T.BufferAttribute(I, 1));
    const m = new T.Mesh(g, own ? key === 'solid' && solidMat || GROUPS[key] : key); m.castShadow = key !== glow; m.receiveShadow = true; parent.add(m); made.push(m);
  }
  return made;
}
const flats = new Map(); function flatOf(g) { let f = flats.get(g); if (!f) { f = g.index ? g.toNonIndexed() : g.clone(); f.computeVertexNormals(); flats.set(g, f); } return f; }
// Joins the loose pieces inside each moving part (head, arm, leg...) into one mesh; the parts themselves still move
const fusedMat = new T.MeshLambertMaterial({ vertexColors: true });
function fuse(root) {
  const nodes = []; root.traverse(o => { if (!o.isMesh) nodes.push(o); });
  for (const n of nodes) { const loose = n.children.filter(c => c.isMesh && c.children.length === 0 && c.material.side !== T.DoubleSide && c.visible); if (loose.length < 2) continue; const raw = new T.Group(); loose.forEach(c => raw.add(c)); bake(raw, n, fusedMat); }
  return root;
}
const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new T.Mesh(geo, typeof mat === 'string' ? M(mat) : mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; };
const GEO = {};
const boxG = (w, h, d) => GEO[[w, h, d]] ||= new T.BoxGeometry(w, h, d);
const box = (p, c, w, h, d, x, y, z) => mesh(boxG(w, h, d), c, x, y, z, p);
const cyl = (p, c, r0, r1, h, x, y, z, n = 8) => mesh(new T.CylinderGeometry(r0, r1, h, n), c, x, y, z, p);
const ballG = new T.SphereGeometry(1, 16, 11), ballLow = new T.SphereGeometry(1, 11, 7);
const ball = (p, c, rx, ry, rz, x, y, z, low) => { const m = mesh(low ? ballLow : ballG, c, x, y, z, p); m.scale.set(rx, ry, rz); return m; };
const group = (x, z, rot = 0, parent = props) => { const g = new T.Group(); g.position.set(x, H(x, z), z); g.rotation.y = rot; parent.add(g); return g; };

/* Things you cannot walk through, and things the camera should not sit behind */
const circles = [], rects = [], occluders = [];
const solid = (x, z, r) => circles.push([x, z, r]);
const solidBox = (x0, x1, z0, z1) => rects.push([x0, x1, z0, z1]);

/* ---------- Plants ---------- */
const GREENS = ['#6f9c2f', '#5f9434', '#7aa62e', '#4f8c3a'];
function tree(x, z, s = 1, col = pick(GREENS), low = false) {
  const g = group(x, z, rand(0, 6));
  const h = 2.6 * s, tr = cyl(g, '#8a5a3c', .16 * s, .32 * s, h + .8, .1, h / 2, 0, 7); tr.rotation.z = rand(-.12, .12);
  const n = low ? 3 : 5, r0 = 1.55 * s;
  const b = (r, bx, by, bz) => { const m = ball(g, canopy(col), r, r * .8, r, bx, by, bz, low); m.userData.sw = .05 * s; };
  b(r0, 0, h + r0 * .75, 0);
  for (let i = 0; i < n - 1; i++) { const a = i / (n - 1) * 6.28 + rand(0, .8), r = r0 * rand(.58, .82); b(r, Math.cos(a) * r0 * .95, h + rand(.1, .8) * r0, Math.sin(a) * r0 * .95); }
  if (!low) { solid(x, z, .45 * s); occluders.push([x, z, r0 * 1.7, h * .75, h + r0 * 1.8]); }
  return g;
}
function bladeGeo(len, wid, drop, lift, teeth, n = 12) {
  const pos = [], row = i => {
    const t = i / n, w = wid * Math.sin(Math.PI * Math.min(1, t * .92 + .08)) ** .7 * (teeth && i % 2 ? .5 : 1), y = lift * t - drop * t * t;
    return [[t * len, y, 0], [t * len - (teeth ? .1 : 0), y - w * .45, w], [t * len - (teeth ? .1 : 0), y - w * .45, -w]];
  };
  for (let i = 0; i < n; i++) { const a = row(i), b = row(i + 1); pos.push(...a[0], ...a[1], ...b[1], ...a[0], ...b[1], ...b[0], ...a[0], ...b[2], ...a[2], ...a[0], ...b[0], ...b[2]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
const frond = bladeGeo(3, .52, 2.5, 1.3, true, 14), bananaLeaf = bladeGeo(2.1, .42, 1.8, 1.7, false, 8);
function palm(x, z, h = 7, lean = rand(-1.6, 1.6), rot = rand(-.5, .5)) {
  const g = group(x, z, rot), n = 7; let px = 0, py = -.2;
  for (let i = 1; i <= n; i++) {
    const t = i / n, nx = lean * t * t, ny = h * t, m = cyl(g, i % 2 ? '#a98a66' : '#9c7d5a', .17 - .05 * t, .23 - .06 * t, Math.hypot(nx - px, ny - py) + .06, (nx + px) / 2, (ny + py) / 2, 0, 7);
    m.rotation.z = -Math.atan2(nx - px, ny - py); px = nx; py = ny;
  }
  for (let i = 0; i < 11; i++) {
    const f = mesh(frond, leaf(pick(['#5f9c34', '#74ad38', '#4f8f3a'])), px, py + rand(-.05, .15), 0, g);
    f.rotation.set(0, i / 11 * 6.28 + rand(-.2, .2), rand(-.25, .3), 'YXZ'); f.scale.setScalar(rand(.85, 1.1)); f.userData.sw = .1;
  }
  for (let i = 0; i < 5; i++) ball(g, i % 2 ? '#9cb040' : '#c08a3c', .2, .24, .2, px + Math.cos(i * 1.26) * .3, py - .22, Math.sin(i * 1.26) * .3, true);
  solid(x, z, .3);
}
function banana(x, z, s = 1) {
  const g = group(x, z, rand(0, 6)); g.scale.setScalar(s);
  cyl(g, '#a9bd5a', .13, .2, 1.7, 0, .8, 0, 7);
  for (let i = 0; i < 7; i++) { const l = mesh(bananaLeaf, leaf(pick(['#7fbf3a', '#6bb03c', '#8fcb45'])), 0, 1.55, 0, g); l.rotation.set(0, i / 7 * 6.28 + rand(-.2, .2), rand(-.1, .45), 'YXZ'); l.scale.setScalar(rand(.8, 1.05)); l.userData.sw = .05; }
  for (let i = 0; i < 6; i++) ball(g, '#e8c93c', .06, .16, .06, .35 + (i % 3) * .08, 1.35 - Math.floor(i / 3) * .16, (i % 2) * .1, true);
  solid(x, z, .3);
}
function bush(x, z, s = 1, flower) {
  const g = group(x, z, rand(0, 6)), c = canopy(pick(['#5f9a3a', '#6ea63a', '#4f8f4a']));
  for (const [r, bx, bz] of [[.75, 0, 0], [.55, .6, .1], [.5, -.5, .25]]) ball(g, c, r * s, r * .8 * s, r * s, bx * s, r * .5 * s, bz * s);
  if (flower) for (let i = 0; i < 12; i++) { const a = rand(0, 6.28), e = rand(.25, 1.2), r = .77 * s; ball(g, flower, .1, .1, .1, Math.cos(a) * Math.cos(e) * r, r * .5 + Math.sin(e) * r * .8, Math.sin(a) * Math.cos(e) * r, true); }
  solid(x, z, .7 * s);
}
const rockG = [0, 1, 2].map(() => { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, m = {}; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(), f = m[k] ||= rand(.78, 1.15); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); } return g; });
function rock(x, z, s, c = '#9aa3a8', y) { const m = mesh(pick(rockG), M(c, { flat: true }), x, (y ?? H(x, z)) + s * .15, z, props); m.scale.set(s * rand(.9, 1.3), s * .75, s); m.rotation.y = rand(0, 6); if (s > .5) solid(x, z, s * .9); }

/* ---------- Buildings ---------- */
function roof(p, w, d, h, col, y, z = 0, x = 0, gable = '#f3e6c8') {
  const g = new T.Group(); g.position.set(x, y, z); p.add(g);
  const L = Math.hypot(d / 2, h), ang = Math.atan2(h, d / 2), dark = '#' + new T.Color(col).multiplyScalar(.74).getHexString();
  for (const s of [1, -1]) {
    const sl = new T.Group(); sl.position.set(0, h / 2, s * d / 4); sl.rotation.x = s * ang; g.add(sl);
    box(sl, col, w, .12, L + .1, 0, 0, 0);
    for (let i = 0; i <= w / .55; i++) box(sl, dark, .07, .07, L + .1, -w / 2 + .05 + i * (w - .1) / Math.floor(w / .55), .08, 0);
    // Carved fascia
    for (let i = 0; i < w / .3; i++) { const t = mesh(coneG, '#fff6df', -w / 2 + .15 + i * .3, -.12, s * (d / 2 + .02), g); t.rotation.x = Math.PI; }
  }
  box(g, dark, w + .1, .16, .3, 0, h + .04, 0);
  const tri = new T.Shape(); tri.moveTo(-d / 2 + .25, 0); tri.lineTo(d / 2 - .25, 0); tri.lineTo(0, h - .1);
  for (const s of [1, -1]) { const m = mesh(new T.ShapeGeometry(tri), gable, s * (w / 2 - .3), 0, 0, g); m.rotation.y = s * Math.PI / 2; for (let i = 1; i < 4; i++) box(g, dark, .05, .06, (d - .5) * (1 - i / 4), s * (w / 2 - .28), h * i / 4 - .05, 0); }
  return g;
}
const coneG = new T.ConeGeometry(.13, .2, 4);
function shutters(p, x, y, z, col = '#3fa39b') {
  box(p, '#fff3d6', 1.3, 1.25, .08, x, y, z); mesh(boxG(1.05, 1, .06), glow, x, y, z + .03, p);
  for (const s of [1, -1]) { const m = box(p, col, .52, 1.05, .06, x + s * .84, y, z + .2); m.rotation.y = -s * .75; for (let i = 0; i < 4; i++) { const b = box(p, '#2f827c', .4, .04, .03, x + s * .84, y - .33 + i * .22, z + .245); b.rotation.y = -s * .75; } }
}
function sign(p, text, w, h, x, y, z, bg, fg, sub) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
  const k = c.getContext('2d'); k.fillStyle = bg; k.fillRect(0, 0, 512, c.height); k.strokeStyle = fg; k.lineWidth = 6; k.strokeRect(9, 9, 494, c.height - 18);
  k.fillStyle = fg; k.textAlign = 'center'; k.textBaseline = 'middle';
  let f = c.height * (sub ? .46 : .6); do { k.font = `800 ${f}px "Baloo 2","Trebuchet MS",sans-serif`; f -= 2; } while (k.measureText(text).width > 460);
  k.fillText(text, 256, c.height * (sub ? .38 : .54)); if (sub) { k.font = `700 ${c.height * .22}px "Baloo 2","Trebuchet MS",sans-serif`; k.fillText(sub, 256, c.height * .75); }
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map }), x, y, z, p); box(p, '#6b4630', w + .12, h + .12, .06, x, y, z - .05);
}

// Laundry line with batik
function cloth(p, a, b, x, y, z, w = 1.1, h = 1.2) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'); k.fillStyle = a; k.fillRect(0, 0, 128, 128); k.fillStyle = b;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let n = 0; n < 5; n++) { k.beginPath(); k.arc(16 + i * 32 + Math.cos(n * 1.257) * 7, 16 + j * 32 + Math.sin(n * 1.257) * 7, 4.4, 0, 7); k.fill(); }
  k.fillRect(0, 112, 128, 5); const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace;
  return mesh(new T.PlaneGeometry(w, h, 6, 4), new T.MeshLambertMaterial({ map, side: T.DoubleSide }), x, y, z, p);
}
const laundry = [];
{
  const g = group(-5, -8.4); for (const x of [-1.9, 1.9]) { cyl(g, '#8d5533', .06, .08, 2.2, x, 1.1, 0, 6); solid(-5 + x, -8.4, .15); } box(g, '#f3efdf', 3.8, .025, .025, 0, 2, 0);
  for (const [a, b, x] of [['#d9417a', '#ffd9e6', -1.15], ['#1f7a8c', '#f4d58d', .05], ['#6a4bb0', '#ffd166', 1.2]]) laundry.push(cloth(scene, a, b, -5 + x, 1.38, -8.4));
}
// Pekan: a row of old shophouses
[['KEDAI RUNCIT', 'AH SENG · 1948', '#f2c65a', '#2f8f83'], ['KOPITIAM', 'KOPI · ROTI BAKAR', '#79c4ae', '#b8473c'], ['KEDAI GUNTING', 'RAMBUT · MUTHU', '#ee8d7d', '#3b6ea8'], ['KEDAI KAIN', 'BATIK · SONGKET', '#f5e2bd', '#7a4d9a'], ['KEDAI UBAT', 'TRADISIONAL', '#86b8dd', '#c9543f']].forEach(([a, b, c, d], i) => {
  const g = group(-.6 + i * 4.8, -32.6), h = 6 + (i % 2) * .4, dk = '#' + new T.Color(c).multiplyScalar(.7).getHexString();
  box(g, c, 4.8, h, 5, 0, h / 2, -.6); box(g, c, 4.8, 3, 1.9, 0, 4.4 + (h - 6) / 2, 2.7);
  box(g, '#7a5a44', 4.3, 2.7, .05, 0, 1.35, 1.93); mesh(boxG(2, 2.1, .06), glow, -.2, 1.05, 1.95, g);
  for (const s of [-1, 1]) { box(g, '#fff6e4', .42, 3.1, .42, s * 2.18, 1.55, 3.4); for (let k = 0; k < 5; k++) box(g, d, .16, 2.2, .06, s * 1.5 + (k - 2) * .17, 1.1, 1.99); }
  for (const s of [-1.45, 0, 1.45]) { box(g, '#fff6e4', 1.05, 1.75, .06, s, 4.6, 3.67); box(g, d, .4, 1.5, .06, s - .22, 4.6, 3.71); box(g, d, .4, 1.5, .06, s + .22, 4.6, 3.71); for (let k = 0; k < 5; k++) box(g, dk, .8, .035, .03, s, 4.05 + k * .27, 3.755); }
  box(g, '#fff6e4', 4.9, .2, 2.1, 0, h + .02, 2.72); box(g, c, 4.8, .7, .25, 0, h + .4, 3.5); box(g, '#fff6e4', 4.9, .14, .35, 0, h + .8, 3.5);
  const cap = cyl(g, c, .95, .95, .25, 0, h + .85, 3.5, 20); cap.rotation.x = Math.PI / 2; ball(g, '#fff6e4', .3, .3, .1, 0, h + 1.2, 3.62, true);
  const rf = box(g, '#b9573f', 4.8, .15, 5.4, 0, h + .5, -.6); rf.rotation.x = .1;
  sign(g, a, 4, .8, 0, 3.3, 3.75, d, '#fff6dc', b);
  const aw = box(g, d, 4.3, .07, 1.2, 0, 2.75, 4.1); aw.rotation.x = .3; for (let k = 0; k < 4; k++) box(g, '#fff6e4', .5, .075, 1.2, -1.6 + k * 1.07, 2.757, 4.1).rotation.x = .3;
});
solidBox(-3.1, 21.1, -40, -29.6);
// Goods outside the shops
for (const [x, c] of [[-1.9, '#e9573f'], [-1.2, '#f0a83a'], [.6, '#6ab04c']]) { const g = group(x, -28.9); box(g, '#a8713f', .6, .4, .5, 0, .2, 0); for (let i = 0; i < 6; i++) ball(g, c, .12, .12, .12, -.18 + (i % 3) * .18, .45, i < 3 ? -.1 : .1, true); }
for (const x of [3.4, 5.2]) { const g = group(x, -28.6); cyl(g, '#f7f2e6', .45, .45, .06, 0, .72, 0, 14); cyl(g, '#5b5b5b', .05, .05, .7, 0, .35, 0, 6); for (let i = 0; i < 3; i++) cyl(g, '#d9483b', .18, .2, .42, Math.cos(i * 2.1) * .75, .21, Math.sin(i * 2.1) * .75, 10); solid(x, -28.6, .7); }

// Surau with a tiered roof
{
  const g = group(-23, -32); box(g, '#d9d2c2', 8, .5, 7.6, 0, .25, 0); box(g, '#fbf8ee', 6.6, 2.8, 6.2, 0, 1.9, 0);
  const py = (r, h, y, c) => { const m = cyl(g, M(c, { flat: true }), .12, r, h, 0, y, 0, 4); m.rotation.y = Math.PI / 4; };
  py(6, 1.6, 4, '#3f9a78'); box(g, '#fbf8ee', 3.4, 1, 3.4, 0, 4.4, 0); py(3.4, 1.8, 5.7, '#3f9a78'); cyl(g, '#f0b93a', .02, .12, .8, 0, 6.9, 0, 8); ball(g, '#f0b93a', .2, .2, .2, 0, 6.75, 0, true);
  for (const x of [-2.2, 0, 2.2]) { mesh(boxG(.9, 1.5, .06), glow, x, 1.6, 3.12, g); const t = cyl(g, glow, .45, .45, .06, x, 2.35, 3.12, 16); t.rotation.x = Math.PI / 2; for (const s of [-1, 1]) box(g, '#3f9a78', .08, 1.5, .1, x + s * .45, 1.6, 3.14); }
  for (const x of [-3.6, -1.2, 1.2, 3.6]) cyl(g, '#fbf8ee', .12, .12, 2.6, x, 1.6, 3.7, 8);
  sign(g, 'SURAU KAMPUNG', 2.6, .5, 0, 3, 3.95, '#2f7a5d', '#fff6dc'); solidBox(-27.2, -18.8, -36, -28);
}
// Warung
{
  const g = group(6, -13.4); box(g, '#d8c7a4', 6.4, .12, 4.4, 0, .06, 0);
  for (const x of [-3, 3]) for (const z of [-2, 2]) box(g, '#8d5533', .16, 2.8, .16, x, 1.4, z);
  box(g, '#c98a56', 6, 1.9, .1, 0, 1, -2); roof(g, 7.2, 5.6, 1.3, '#5f9fb0', 2.75);
  box(g, '#e5a13d', 3.4, 1, .7, -1, .55, -.6); box(g, '#fff3d6', 3.6, .1, .9, -1, 1.1, -.6);
  for (let i = 0; i < 8; i++) box(g, i % 2 ? '#e5484d' : '#fff3d6', .43, .5, .04, -2.52 + i * .43, .8, -.22);
  for (let i = 0; i < 4; i++) { cyl(g, '#d99352', .08, .07, .22, -2.2 + i * .3, 1.27, -.45, 8); cyl(g, '#fff3df', .082, .082, .05, -2.2 + i * .3, 1.38, -.45, 8); }
  const saji = mesh(new T.ConeGeometry(.38, .34, 12), '#e5484d', .1, 1.32, -.6, g); cyl(g, '#c9ced0', .2, .2, .35, -.6, 1.32, -.65, 10);
  for (const [x, z] of [[1.7, .9], [-1.5, 1.1]]) { cyl(g, '#4fb0a0', .6, .6, .07, x, .82, z, 14); cyl(g, '#e8e2d2', .06, .1, .8, x, .42, z, 6); for (let i = 0; i < 3; i++) cyl(g, i % 2 ? '#f2c14e' : '#e5484d', .19, .23, .46, x + Math.cos(i * 2.1 + .5) * .95, .3, z + Math.sin(i * 2.1 + .5) * .95, 8); }
  for (const x of [-1.6, 1.4]) { cyl(g, '#444', .01, .01, .5, x, 2.55, 1.2, 4); mesh(ballLow, glow, x, 2.25, 1.2, g).scale.setScalar(.15); }
  sign(g, 'WARUNG MAK CIK SENAH', 4.2, .6, 0, 2.75, 2.92, '#e5484d', '#fff6dc');
  solidBox(2.8, 9.2, -15.6, -13.4); solid(7.7, -12.5, .9); solid(4.5, -12.3, .9); occluders.push([6, -13.4, 3.5, 0, 4.2]);
}
// Kapcai outside the warung
{
  const g = group(10.4, -11.2, .5); for (const z of [-.62, .62]) { const w = mesh(new T.TorusGeometry(.27, .07, 6, 16), '#333', 0, .32, z, g); w.rotation.y = Math.PI / 2; }
  const b = box(g, '#d9413a', .2, .3, .8, 0, .52, 0); box(g, '#2b2b2b', .26, .12, .75, 0, .82, -.2); const f = box(g, '#d9413a', .22, .8, .12, 0, .7, .52); f.rotation.x = -.35; box(g, '#333', .62, .05, .05, 0, 1.08, .4); mesh(ballLow, glow, 0, .95, .52, g).scale.setScalar(.1);
  box(g, '#fff', .3, .3, .06, 0, .62, .62); solid(10.4, -11.2, .7);
}
// Wakaf (open shelter) by the pond
{
  const g = group(20.3, -6.6); box(g, '#a5683e', 3.4, .16, 3.4, 0, .6, 0); for (const x of [-1.5, 1.5]) for (const z of [-1.5, 1.5]) box(g, '#8d5533', .17, 2.7, .17, x, 1.35, z);
  for (const [r, h, y] of [[3, 1.1, 3], [1.6, 1, 3.8]]) { const m = cyl(g, M('#b98b4c', { flat: true }), .08, r, h, 0, y, 0, 4); m.rotation.y = Math.PI / 4; }
  box(g, '#fff3d6', 3.2, .1, .08, 0, 1.1, -1.5); mesh(ballLow, glow, 0, 2.3, 0, g).scale.setScalar(.13); solidBox(18.5, 22.1, -8.4, -4.8);
}
// Jetty, bus stop, coop
{
  const g = new T.Group(); props.add(g);
  for (let x = JETTY.x0 + .1; x < JETTY.x1; x += .42) box(g, pick(['#b98052', '#a97247', '#c48c5c']), .37, .1, rand(1.7, 1.9), x, JETTY.y - .06, 3);
  for (const x of [3.8, 5.6, 7.4]) for (const z of [2.15, 3.85]) cyl(g, '#7d5236', .09, .1, 2.4, x, -.55, z, 7);
  const s = group(-8.6, -20.4); for (const x of [-1.5, 1.5]) for (const z of [-.8, .6]) box(s, '#e8e2d2', .14, 2.3, .14, x, 1.15, z);
  box(s, '#e8e2d2', 3.1, 1.6, .08, 0, 1.2, .62); box(s, '#d9483b', 3.8, .14, 2.3, 0, 2.35, 0); box(s, '#a5683e', 2.6, .1, .5, 0, .55, .3); box(s, '#a5683e', 2.6, .5, .08, 0, .25, .4); sign(s, 'BAS', 1, .5, 2.2, 2, .5, '#2f6fb5', '#fff'); solidBox(-10.4, -6.6, -20.4, -19.5);
  const c = group(-22.4, -5.6); box(c, '#c98a56', 2, 1, 1.6, 0, .95, 0); for (let i = 0; i < 7; i++) box(c, '#8d5533', .05, .95, .04, -.8 + i * .27, .95, .82); for (const x of [-.85, .85]) for (const z of [-.65, .65]) box(c, '#8d5533', .12, .5, .12, x, .25, z); roof(c, 2.6, 2.4, .8, '#a9b1b3', 1.45); const rp = box(c, '#a5683e', .6, .06, 1.2, 0, .28, 1.3); rp.rotation.x = .45; solid(-22.4, -5.6, 1.2);
}
function fence(x0, z0, x1, z1) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.5), a = Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); cyl(props, '#b5764a', .09, .11, 1, x, H(x, z) + .45, z, 7); solid(x, z, .2); if (i < n) for (const y of [.4, .75]) { const X = lerp(x0, x1, (i + .5) / n), Z = lerp(z0, z1, (i + .5) / n), r = box(props, '#cd9060', L / n, .1, .07, X, H(X, Z) + y, Z); r.rotation.y = -a; } } }
fence(-22.6, 2.4, -15.4, 2.4); fence(-22.6, 2.4, -22.6, 9); fence(-22.6, 9, -15.4, 9); fence(-18.5, 0, -14.6, 0); fence(-6.5, -14.6, -14, -14.6);

Jiran.build();

// Road furniture
const wires = [];
for (let x = -46; x <= 46; x += 11.5) { const g = group(x, -20.9); cyl(g, '#8b7462', .09, .13, 6.4, 0, 3.2, 0, 7); box(g, '#8b7462', .1, .1, 1.4, 0, 5.9, 0); solid(x, -20.9, .2); for (const z of [-.6, .6]) if (x < 46) for (let i = 0; i < 8; i++) { const f = t => new T.Vector3(x + t * 11.5, 5.95 - Math.sin(t * Math.PI) * .6 + H(x, -21), -20.9 + z); wires.push(f(i / 8), f((i + 1) / 8)); } }
scene.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(wires), new T.LineBasicMaterial({ color: '#4b4f57', fog: true })));
const LAMPS = [[-13, 3.1, -5], [6, 2.2, -11.6], [1, 3.1, -27], [15, 3.1, -27], [20.3, 2.3, -6.4], [2.4, 2.1, 1.6], [-9.5, 2.4, 5.4]];
{ const g = group(2.4, 1.4); cyl(g, '#7d5236', .06, .08, 2.2, 0, 1.1, 0, 6); box(g, '#7d5236', .06, .06, .5, 0, 2.1, .2); mesh(boxG(.24, .3, .24), glow, 0, 1.88, .4, g); solid(2.4, 1.4, .15); }

/* ---------- Planting ---------- */
tree(-10.5, 23.5, 1.25, '#6f9c2f'); tree(-36.5, -5.5, 1.3); tree(-33.4, -7.6, 1.4); tree(-6, -17.5, 1); tree(12.9, -13, 1.2, '#e0562f');
tree(-25.6, 20.5, 1.15); tree(13.5, -18.6, 1); tree(-17, -18, 1.25); tree(12.4, 19.4, 1.3); tree(-37, 11, 1.4);
// Rambutan
{ const [x, z] = [-24.4, 12]; tree(x, z, 1.2, '#5f9434'); const g = group(x, z); for (let i = 0; i < 60; i++) { const a = rand(0, 6.28), e = rand(.1, 1.45), r = 1.86; ball(g, '#e0383b', .15, .15, .15, Math.cos(a) * Math.cos(e) * r, 4.52 + Math.sin(e) * 1.5, Math.sin(a) * Math.cos(e) * r, true); } }
palm(-18.2, -14.5, 9, -1.5); palm(-20.6, -13, 7.4, -1); palm(-1.4, -13, 7, 1.4); palm(1.2, 10.4, 6.6, 2, -.4); palm(8.4, 15.6, 7.4, -1.9, .2); palm(23.4, 18, 7, 1.4); palm(23, -13, 8.4, 1.2); palm(-37.5, 4, 9, 1.4); palm(-34, -16.5, 8, -1); palm(12.6, -9, 6.6, -1.2); palm(24, -18, 8, 1); palm(-14, -29, 8.6, 1.2);
banana(-6.4, -11.6, 1.1); banana(-5.2, -12.6, 1.2); banana(-24.2, -10, 1.2); banana(-23, -11, 1); banana(1, -15.2, 1.1); banana(18.3, 10.6, 1.1); banana(-24.3, 3.4, 1.05); banana(12, -16.4, 1.2);
bush(-8.6, -.8, .8, '#e5484d'); bush(-15.8, -1.4, .8, '#e5484d'); bush(-7, 13, 1, '#ff8fb0'); bush(14, 11.7, .9, '#ffd84d'); bush(4, 12.2, .9, '#e5484d'); bush(18.8, -3.2, .7, '#ff8fb0'); bush(-12.6, 9.6, .7, '#ff8fb0'); bush(10.7, -17, 1); bush(-1, -18.4, .9, '#ffd84d'); bush(-36, 7, 1.1);
for (let i = 0; i < 26; i++) { const a = rand(0, 6.28); if (Math.abs(a - Math.PI) < .4) continue; const k = rand(.98, 1.09); rock(POND.x + Math.cos(a) * pondR(a) * k, POND.z + Math.sin(a) * pondR(a) * k, rand(.25, .8), pick(['#9aa3a8', '#b3b5ae', '#8d979f']), -.3); }
rock(-6.6, 11.6, 1.1); rock(-27, 9.6, 1.4, '#b7a98c'); rock(22.8, -9.9, .8); rock(-1.2, 16.5, .6);
// Forest belt
for (let i = 0; i < 170; i++) { const a = rand(0, 6.28), d = rand(46, 74), x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 26 && Math.abs(x) < 34 || Math.abs(z + 24) < 5) continue; tree(x, z, rand(1.2, 2.1), pick(GREENS), true); }
for (let i = 0; i < 14; i++) tree(-45 + i * 7 + rand(-1, 1), rand(-44, -41), rand(1.3, 1.9), pick(GREENS), true);
for (let i = 0; i < 12; i++) palm(pick([-1, 1]) * rand(46, 54), rand(-34, 20), rand(8, 11));

// Limestone hills
function karst(x, z, r, h) {
  const geo = new T.IcosahedronGeometry(1, 5), p = geo.attributes.position, c = [], a = new T.Color('#c6c0ae'), b = new T.Color('#9c9a90'), gr = new T.Color('#6ea044'), gd = new T.Color('#4d8a45'), s = rand(0, 9);
  for (let i = 0; i < p.count; i++) {
    let X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); const f = 1 + .17 * Math.sin(X * 5 + s) * Math.cos(Z * 6 + s) + .08 * Math.sin(Y * 11 + X * 9 + s), k = Math.max(.25, 1 - Math.max(0, Y) ** 5 * .5) / Math.max(.45, Math.hypot(X, Z)) * Math.min(1, Math.hypot(X, Z) * 1.5);
    p.setXYZ(i, X * f * k, Y * (1 + .12 * Math.sin(X * 4 + s)), Z * f * k);
  }
  geo.computeVertexNormals(); const n = geo.attributes.normal;
  for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, q = n.getY(i) * r / h * 2 + Math.sin(p.getX(i) * 13 + y * 9 + s) * .28, col = q > .42 ? (rng() > .4 ? gr : gd) : (Math.sin(p.getX(i) * 17 + p.getZ(i) * 12) > .1 ? a : b); for (let k = 0; k < 3; k++) c.push(col.r, col.g, col.b); }
  geo.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const m = mesh(geo, M('#ffffff', { flat: true }), x, H(x, z) - 1, z, props); m.scale.set(r, h, r * .9); m.rotation.y = s;
}
karst(-34, -82, 13, 27); karst(-14, -92, 11, 36); karst(8, -96, 13, 29); karst(36, -86, 12, 32); karst(54, -78, 14, 22); karst(-58, -72, 15, 24); karst(-78, -40, 14, 25); karst(82, -44, 15, 28); karst(74, 6, 14, 20);

/* ---------- Sawah ---------- */
{
  const w = mesh(new T.PlaneGeometry(20, 28), '#8fc3bd', 34, .05, 0, props); w.rotation.x = -Math.PI / 2;
  const bund = (a, b, x, z) => { box(props, '#a2cc48', a, .34, b, x, .1, z); };
  for (const x of [24, 34, 44]) bund(.8, 28.8, x, 0); for (const z of [-14, -4.7, 4.7, 14]) bund(20.8, .8, 34, z);
  // Scarecrow
  const g = group(30, 0); cyl(g, '#8d5533', .05, .05, 2, 0, 1, 0, 6); box(g, '#8d5533', 1.6, .07, .07, 0, 1.35, 0); box(g, '#3f78c9', .7, .7, .3, 0, 1.15, 0); ball(g, '#e8cf9a', .24, .24, .24, 0, 1.75, 0); mesh(new T.ConeGeometry(.48, .34, 12), '#d9b25c', 0, 2, 0, g);
}
const windInst = (mat, amp) => { mat.onBeforeCompile = s => { s.uniforms.uTime = U.time; s.uniforms.uWind = U.wind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime,uWind;').replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat w_=sin(uTime*1.7+instanceMatrix[3].x*.45+instanceMatrix[3].z*.3)+.4*sin(uTime*3.1+instanceMatrix[3].x);transformed.x+=w_*position.y*position.y*${amp}*uWind;`);
  // Light both sides of a blade like the ground beneath it
  s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : ?- ?1\.0/, '1.0')); }; return mat; };
function tuftGeo(n, h, w, spread, base) {
  const p = [], c = [], nn = [];
  for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rand(-.3, .3), r = rand(0, spread), x = Math.cos(a) * r, z = Math.sin(a) * r, o = rand(.05, .16), hh = h * rand(.7, 1.15), t = rand(0, 3); p.push(x - w * Math.cos(t), 0, z - w * Math.sin(t), x + w * Math.cos(t), 0, z + w * Math.sin(t), x + Math.cos(a) * o * 1.8, hh, z + Math.sin(a) * o * 1.8); for (let k = 0; k < 3; k++) { const b = k < 2 ? base : 1.22; c.push(b, b, b * (k < 2 ? 1 : .8)); nn.push(0, 1, 0); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); return g;
}
function scatter(geo, mat, all) { // one instanced mesh per 14 m square
  const cells = {}; for (const i of all) (cells[`${Math.floor(i[0] / 14)},${Math.floor(i[2] / 14)}`] ||= []).push(i); for (const list of Object.values(cells)) { const m = new T.InstancedMesh(geo, mat, list.length), d = new T.Object3D(), col = new T.Color(); list.forEach(([x, y, z, s, c], i) => { d.position.set(x, y, z); d.rotation.y = i * 2.4; d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, col.set(c)); }); m.receiveShadow = true; m.computeBoundingSphere(); m.boundingSphere.radius += 1; scene.add(m); } }
{
  const tufts = [], flowers = [], rice = [];
  for (let i = 0; i < 30000 && tufts.length < (PHONE ? 7800 : 9800); i++) { const r = 44 * Math.sqrt(rng()), a = rand(0, 6.28), x = Math.cos(a) * r, z = Math.sin(a) * r * .9; if (!isGrass(x, z) || z < -28 || Math.sin(x * .55) + Math.sin(z * .7 + x * .2) < -.9) continue; const [R, G, B] = groundPixel(x, z); tufts.push([x, H(x, z) - .02, z, rand(.7, 1.35), `rgb(${R},${G},${B})`]); if (tufts.length % 24 === 0) for (let k = 0; k < 4; k++) { const fx = x + rand(-.7, .7), fz = z + rand(-.7, .7); if (isGrass(fx, fz)) flowers.push([fx, H(fx, fz) + .3, fz, rand(.8, 1.3), pick(['#ffffff', '#ffffff', '#ffe066', '#ffb3cf'])]); } }
  for (let x = 24.8; x < 43.6; x += .62) for (let z = -13.2; z < 13.6; z += .62) { if (Math.abs(x - 34) < .7 || Math.abs(Math.abs(z) - 4.7) < .7 || (x > 34 && Math.abs(z) < 4.7)) continue; rice.push([x + rand(-.08, .08), .03, z + rand(-.08, .08), rand(.9, 1.2), pick(['#8ccb3c', '#9ad544', '#a8d94a'])]); }
  scatter(tuftGeo(6, .42, PHONE ? .058 : .05, .2, .97), windInst(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), .35), tufts);
  scatter(tuftGeo(8, .85, .035, .13, .62), windInst(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), .16), rice);
  const fg = new T.CircleGeometry(.085, 5); fg.rotateX(-Math.PI / 2 + .3); scatter(fg, new T.MeshLambertMaterial({ side: T.DoubleSide }), flowers);
}

/* ---------- Pond ---------- */
const waterU = { uTime: U.time, uLight: { value: new T.Color(1, 1, 1) }, uSky: { value: new T.Color() }, uRain: { value: 0 }, uNight: { value: 0 }, uFog: { value: new T.Vector2(58, 150) } };
{
  const s = new T.PlaneGeometry(21, 21); s.rotateX(-Math.PI / 2);
  const m = new T.Mesh(s, new T.ShaderMaterial({
    uniforms: waterU, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float uTime,uRain,uNight;uniform vec2 uFog;uniform vec3 uLight,uSky;varying vec3 w;
    float R(float a){return 7.2+1.1*sin(a*2.+.6)+.6*sin(a*3.+2.)+.3*sin(a*5.);}
    vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y);}
    void main(){vec2 q=w.xz-vec2(11.,3.);float e=length(q)/R(atan(q.y,q.x));if(e>1.06)discard;
      float wob=n(w.xz*1.4+uTime*.25)*.05;
      vec3 c=mix(vec3(.018,.21,.27),vec3(.03,.42,.45),smoothstep(.55,.86,e+wob));c=mix(c,vec3(.13,.62,.58),smoothstep(.87,.875,e+wob));
      vec3 V=normalize(cameraPosition-w);float fr=pow(1.-max(V.y,0.),3.);c=mix(c*uLight,uSky,fr*.6+uNight*.08);
      float g=n(vec2(w.x*.8+uTime*.12,w.z*4.5))*n(vec2(w.x*1.7-uTime*.2,w.z*6.));c+=smoothstep(.6,.62,g)*.32*uLight;
      float foam=smoothstep(.945,.95,e+wob*.7+.008*sin(uTime*1.3));c=mix(c,vec3(.86,.97,.95)*uLight,foam*.85);
      if(uRain>.01){vec2 k=w.xz*1.5;for(int i=0;i<2;i++){vec2 id=floor(k),f=fract(k)-.5;vec2 r=h2(id+float(i)*7.);float t=fract(uTime*.9+r.x*9.);float d=length(f-(r-.5)*.4);c+=smoothstep(.035,.0,abs(d-t*.42))*(1.-t)*.5*uRain*uLight;k=k*1.3+4.;}}
      c=mix(c,uSky,smoothstep(uFog.x,uFog.y,distance(cameraPosition,w)));gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` }));
  m.position.set(POND.x, POND.y, POND.z); scene.add(m);
  // Lotus
  for (let i = 0; i < 30; i++) { const cl = i % 3, a = [.5, 2.3, 4.6][cl] + rand(-.35, .35), r = pondR(a) * rand(.55, .86), x = POND.x + Math.cos(a) * r, z = POND.z + Math.sin(a) * r, s = rand(.28, .55), l = mesh(new T.CircleGeometry(1, 14, .3, 5.7), leaf(pick(['#5fae4a', '#74bd4d', '#4f9f52'])), x, POND.y + .03 + i * .001, z, props); l.rotation.set(-Math.PI / 2, 0, rand(0, 6)); l.scale.setScalar(s); if (i % 4 === 0) for (let k = 0; k < 7; k++) { const p = ball(props, k ? '#ff9ec0' : '#ffd84d', k ? .07 : .06, k ? .17 : .06, k ? .07 : .06, x + (k ? Math.cos(k * 1.05) * .12 : 0), POND.y + .16, z + (k ? Math.sin(k * 1.05) * .12 : 0), true); p.rotation.set(k ? Math.sin(k * 1.05) * .5 : 0, 0, k ? -Math.cos(k * 1.05) * .5 : 0); } }
  // Reeds
  for (let i = 0; i < 34; i++) { const a = pick([1.1, 5.2, .1]) + rand(-.3, .3), r = pondR(a) * rand(.93, 1), x = POND.x + Math.cos(a) * r, z = POND.z + Math.sin(a) * r, m = mesh(new T.ConeGeometry(.04, rand(.9, 1.5), 4), leaf('#6fa83a'), x, .1, z, props); m.rotation.z = rand(-.2, .2); m.userData.sw = .04; if (i % 3 === 0) cyl(props, '#8a5a34', .055, .055, .3, x + .1, .75, z, 6); }
}
const sampan = new T.Group(); scene.add(sampan);
{
  const hull = new T.SphereGeometry(1, 14, 8, 0, 6.2832, Math.PI / 2, Math.PI / 2), m = mesh(hull, new T.MeshLambertMaterial({ color: '#a5683e', side: T.DoubleSide }), 0, .22, 0, sampan); m.scale.set(1.9, .42, .55);
  const rim = mesh(new T.TorusGeometry(1, .05, 5, 24), '#e2a33c', 0, .22, 0, sampan); rim.rotation.x = Math.PI / 2; rim.scale.set(1.9, .55, 1); for (const x of [-.7, .7]) box(sampan, '#c98a56', .3, .06, .9, x, .15, 0); sampan.traverse(o => o.castShadow = true);
}
bake(props, scene, undefined, 20);
