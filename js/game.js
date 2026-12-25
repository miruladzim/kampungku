/* Kampungku - camera, click-to-move, day/night, weather, fishing, HUD */
const $ = id => document.getElementById(id);
const nm = s => s.replaceAll('{nama}', S.name).replaceAll('{NAMA}', S.name.toUpperCase()); // the name the player typed
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const saved = window.claude?.hot?.data || Simpan.load();
const S = Object.assign({ hour: 8.3, flow: true, weather: 'clear', auto: true, started: false, x: -3.4, z: 5.2, done: {}, book: {}, sound: true, cine: true, name: '', tanah: false, tapak: '', hati: 55, sebab: [], hari: {}, jahat: 0, rapat: {}, tolong: 0, tmin: false, hykal: 0, hykalMonth: 0, hykalSoft: false, diari: {}, req: null, reqDone: [], warned: false, halau: false, day: 1, plan: null, nights: {}, nightDone: false, told: false, help: [], din: null, boboy: null, tabung: 200, tok: 'well', deathDay: 0, tape: 0, sold: false, wed: false, gone: false, rebuilt: false, tired: false, janggut: false, seen: [], ach: [], nightFish: 0, picked: 0, money: 300, step: 1, furn: [{ id: 1, t: 'tidur', x: 57, z: 62, r: 0, on: true }, { id: 2, t: 'pelita', x: 59, z: 62, r: 0, on: true }, { id: 3, t: 'meja', x: null, z: null, r: 0, on: false }, { id: 4, t: 'radio', x: 62, z: 62, r: 0, on: true }], seeds: { cili: 3, terung: 2, jagung: 2 }, basket: {}, plots: PLOTS.map((_, i) => ({ c: null, g: 0, w: 0, mine: false, ...[{ c: 'cili', g: 1, w: .6 }, { c: 'terung', g: .55, w: 0 }, { c: 'jagung', g: .62, w: .9 }, {}, { c: 'jagung', g: 1, w: .5 }, { c: 'cili', g: .1, w: 0 }][i] })) }, saved);
window.claude?.hot?.snapshot?.(() => ({ ...S, x: player.g.position.x, z: player.g.position.z }));

const renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.setPixelRatio(Math.min(devicePixelRatio, PHONE ? 1.6 : 1.75));

/* ---------- Fixed top-down camera ---------- */
const camera = new T.PerspectiveCamera(26, 1, 5, 220), PITCH = .8, YAW = .3; // the tilt never changes, so the view is always top-down
const view = { x: S.x, z: S.z, zoom: S.started ? 1 : .8, yaw: YAW }; let zoom = 1, yaw = YAW, camD = 52;
const camDir = new T.Vector3();
const spin = a => { yaw += a; }, zoomBy = k => { zoom = clamp(zoom * k, .5, 1.5); };
function resetCamera() { zoom = 1; yaw = YAW + Math.round((view.yaw - YAW) / 6.28319) * 6.28319; }
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); Look.resize(); }
addEventListener('resize', resize); resize();
function placeCamera(dt) {
  const cam = S.started && Cam.get(), k = dt ? 1 - Math.exp(-dt * (cam ? cam.slow : 3.5)) : 1, p = player.g.position, home = S.started && inHome(p.x, p.z), dekTok = S.started && TokHouse.inside, r = homeRect(), low = House.arranging ? 1.7 : .9; // leave room for the bar
  view.x = lerp(view.x, cam ? cam.x : home ? HOME.x + Math.sin(view.yaw) * low : dekTok ? lerp(-12, p.x, .35) : clamp(p.x, -30, 34), k); view.z = lerp(view.z, cam ? cam.z : home ? (r.z0 + r.z1) / 2 + Math.cos(view.yaw) * low : dekTok ? lerp(-8, p.z, .35) + Math.cos(view.yaw) * .8 : clamp(p.z, -24, 20), k); view.zoom = lerp(view.zoom, cam ? cam.zoom : S.started ? zoom * (home ? .47 : dekTok ? .6 : Garden.near ? .74 : Story.mourning || Story.car.visible || Story.sport.visible || S.ended && Story.mats.visible ? .62 : Story.fire ? .8 : 1) : .85, k * .6);
  view.yaw = lerp(view.yaw, yaw, dt ? 1 - Math.exp(-dt * 9) : 1); camDir.set(Math.sin(view.yaw) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(view.yaw) * Math.cos(PITCH));
  const d = camD = 52 * view.zoom * Math.max(1, Math.min(1.35, 1.05 / camera.aspect));
  view.y = lerp(view.y ?? .6, cam ? .6 + cam.y : dekTok ? 2 : .6, k); const bar = S.started ? !$('story').hidden ? $('story').offsetHeight : !$('talk').hidden ? $('talk').offsetHeight : 0 : 0; view.lift = lerp(view.lift || 0, bar / innerHeight * d * .32, k); const lx = Math.sin(view.yaw) * view.lift, lz = Math.cos(view.yaw) * view.lift; // keep people above the film bar
  const off = S.started ? 0 : 1; // the title sits bottom left, so frame the player to its right
  camera.position.set(view.x + lx - 5 * off, view.y - .6, view.z + lz + 3.4 * off).addScaledVector(camDir, d); camera.lookAt(view.x + lx - 5 * off, view.y, view.z + lz + 3.4 * off); camera.updateMatrixWorld();
}

// Dissolve roofs and leaves that hide the player
const hole = { value: new T.Vector4(0, 0, 0, 1) };
for (const m of Object.values(GROUPS)) {
  const prev = m.onBeforeCompile; m.customProgramCacheKey = () => 'hole' + (m === GROUPS.canopy ? 'c' : m === GROUPS.leaf ? 'l' : 's');
  m.onBeforeCompile = s => { prev?.call(m, s); s.uniforms.uHole = hole; s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform vec4 uHole;void main(){
    if(gl_FragCoord.z<uHole.z){float d=length(gl_FragCoord.xy-uHole.xy)/uHole.w;float b=fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25))+.125);if(d<.75+b*.3&&b<.8)discard;}`); };
}

/* ---------- Light through the day ---------- */
const sun = new T.DirectionalLight('#fff', 3), hemi = new T.HemisphereLight('#fff', '#fff', 1.6);
sun.castShadow = true; sun.shadow.mapSize.set(PHONE ? 1536 : 2048, PHONE ? 1536 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 130 }); scene.add(sun, sun.target, hemi);
scene.fog = new T.Fog('#bfe9fb', 60, 150); scene.background = new T.Color('#bfe9fb');
const lamps = LAMPS.map(([x, y, z]) => { const l = new T.PointLight('#ffb35a', 0, 13, 1.4); l.position.set(x, H(x, z) + y, z); scene.add(l); return l; });
// hour, horizon, sun colour, sun power, sky light, ground light, ambient power, night
const DAY = [[0, '#182c55', '#9db8ff', .85, '#6488cf', '#2c4a4a', 1, 1], [5.6, '#273a68', '#a5b4f0', .7, '#7489c4', '#354a4a', 1, 1], [6.8, '#f0b09a', '#ff9f73', 1, '#c9b0d6', '#76714f', 1.3, .5], [8.2, '#d5ecf0', '#ffe0a8', 2.6, '#d2e6fa', '#a0a860', 1.5, 0], [12, '#c6ebf8', '#fff4dc', 2.55, '#dcebff', '#a8b070', 1.45, 0], [16.5, '#ecebc4', '#ffe0a0', 2.8, '#dfe3ee', '#b0a560', 1.5, 0], [18.5, '#ffae72', '#ffab6a', 2.5, '#e6bcc8', '#93805c', 1.65, .25], [19.5, '#8a5f92', '#d08aa8', .7, '#9488c8', '#4a4a55', 1.1, .8], [20.5, '#20386a', '#9db8ff', .8, '#6d8fd4', '#2f4d50', 1, 1], [24, '#182c55', '#9db8ff', .85, '#6488cf', '#2c4a4a', 1, 1]]
  .map(k => [k[0], new T.Color(k[1]), new T.Color(k[2]), k[3], new T.Color(k[4]), new T.Color(k[5]), k[6], k[7]]);
const WEATHER = { clear: ['Cerah', 'Clear', .1, 0, 0], cloudy: ['Mendung', 'Cloudy', .75, 0, 0], rain: ['Hujan', 'Rain', 1, 1, .15], mist: ['Kabus', 'Mist', .4, 0, 1] };
const W = { cloud: WEATHER[S.weather][2], rain: WEATHER[S.weather][3], mist: WEATHER[S.weather][4], flash: 0 };
let night = 0, nextWeather = 60, nextFlash = 6;
const sky = new T.Color(), grey = new T.Color();
function setWeather(w, auto) { S.weather = w; S.auto = !!auto; drawSky(); }
function light(dt, t) {
  let i = 0; while (DAY[i + 1][0] < S.hour) i++; const a = DAY[i], b = DAY[i + 1], k = (S.hour - a[0]) / (b[0] - a[0]), f = 1 - Math.exp(-dt * 1.2), G = WEATHER[S.weather];
  W.cloud = lerp(W.cloud, G[2], f); W.rain = lerp(W.rain, G[3], f); W.mist = lerp(W.mist, G[4], f);
  night = lerp(a[7], b[7], k); const day = 1 - night * .8;
  if (W.rain > .8 && !calm && (nextFlash -= dt) < 0) { W.flash = 1; nextFlash = 9 + Math.random() * 14; setTimeout(thunder, 700); } W.flash *= Math.exp(-dt * 7);
  sky.lerpColors(a[1], b[1], k); grey.set('#a9bcc0').multiplyScalar(day); sky.lerp(grey, W.cloud * .65);
  scene.background.copy(sky); scene.fog.color.copy(sky); const far = Math.max(0, camD - 52); scene.fog.near = lerp(58, 30, W.mist) + far; scene.fog.far = lerp(150, 92, W.mist) + far; waterU.uFog.value.set(scene.fog.near, scene.fog.far);
  const reachS = Math.round(30 * Math.max(1, view.zoom)); if (sun.shadow.camera.right !== reachS) { Object.assign(sun.shadow.camera, { left: -reachS, right: reachS, top: reachS, bottom: -reachS }); sun.shadow.camera.updateProjectionMatrix(); }
  sun.color.lerpColors(a[2], b[2], k); sun.intensity = lerp(a[3], b[3], k) * (1 - W.cloud * .62) + W.flash * 3;
  hemi.color.lerpColors(a[4], b[4], k).lerp(grey, W.cloud * .3); hemi.groundColor.lerpColors(a[5], b[5], k); hemi.intensity = lerp(a[6], b[6], k) * (1 + W.cloud * .25) * 1.15;
  // The sun crosses east to west; at night the same light plays the moon
  const isDay = S.hour > 6.4 && S.hour < 19.4, q = isDay ? (S.hour - 6.4) / 13 : ((S.hour + 24 - 19.4) % 24) / 11, edge = S.cine ? .26 : .42, an = lerp(edge, Math.PI - edge, q);
  sun.target.position.set(view.x, 0, view.z); sun.position.set(view.x + Math.cos(an) * 45, Math.sin(an) * 50 + (S.cine ? 1 : 8), view.z + 20);
  glow.emissiveIntensity = smooth(.3, .8, night) * 1.3 + W.cloud * .12; const lit = night > .3 || !!Story.fire; lamps.forEach((l, i) => { l.visible = lit; l.intensity = smooth(.3, .85, night) * (26 + Math.sin(t * 7 + i * 9) * .8); }); // unlit lamps cost nothing
  waterU.uLight.value.copy(sun.color).multiplyScalar(sun.intensity / 3.6).add(grey.copy(hemi.color).multiplyScalar(hemi.intensity * .32)); waterU.uSky.value.copy(sky); waterU.uRain.value = W.rain; waterU.uNight.value = night;
  U.wind.value = (calm ? .3 : 1) * (1 + W.rain * 1.3);
}

/* Drifting cloud shadows: the clouds themselves are above the view, so only their shadow is drawn */
const clouds = Array.from({ length: 7 }, (_, i) => { const g = new T.Group(), m = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); for (let k = 0; k < 4; k++) { const b = mesh(ballLow, m, (k - 1.5) * 2.4, 0, Math.sin(k * 2 + i) * 1.1, g); b.scale.set(2.6, .5, 1.9 + k % 2 * .7); b.castShadow = true; } g.position.set(-60 + i * 19, 24, -24 + (i * 17) % 48); scene.add(g); return g; });

/* Rain, splashes, fireflies */
const rainM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.time, uC: { value: new T.Vector2() }, uA: { value: 0 }, uBox: { value: new T.Vector4() } }, vertexShader: 'uniform float uTime;uniform vec2 uC;uniform vec4 uBox;attribute float e;void main(){vec3 p=position;p.y=mod(p.y-uTime*24.,20.);p.xz=mod(p.xz-uC,vec2(56.))-28.+uC;p.x+=p.y*.12;bool dry=p.x>uBox.x&&p.x<uBox.z&&p.z>uBox.y&&p.z<uBox.w;p.x+=e*.09;p.y+=e*.8;gl_Position=dry?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'uniform float uA;void main(){gl_FragColor=vec4(.86,.94,1.,uA);}' });
{ const p = [], e = []; for (let i = 0; i < 1700; i++) { const x = rand(0, 56), y = rand(0, 20), z = rand(0, 56); p.push(x, y, z, x, y, z); e.push(0, 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('e', new T.Float32BufferAttribute(e, 1)); const l = new T.LineSegments(g, rainM); l.frustumCulled = false; scene.add(l); rainM.line = l; }
const splashG = new T.RingGeometry(.7, 1, 12); splashG.rotateX(-Math.PI / 2);
const splashM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false }), splashes = new T.InstancedMesh(splashG, splashM, 110), drops = Array.from({ length: 110 }, () => ({ t: Math.random(), x: 0, z: 0 })); splashes.frustumCulled = false; scene.add(splashes);
const flyM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: U.time, uA: { value: 0 }, uS: { value: 1 } }, vertexShader: 'uniform float uTime,uS;attribute float r;varying float a;void main(){vec3 p=position+vec3(sin(uTime*.5+r*40.),sin(uTime*.8+r*70.)*.5,cos(uTime*.4+r*55.));a=smoothstep(.1,.9,sin(uTime*2.+r*90.));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=15.*uS;}', fragmentShader: 'uniform float uA;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.85,1.,.35,(smoothstep(1.,0.,d)*.5+smoothstep(.35,.2,d))*a*uA);}' });
{ const p = [], r = []; for (let i = 0; i < 130; i++) { const a = rand(0, 6.28), k = rand(.85, 1.7), w = i % 4 === 0; p.push(w ? rand(-28, 20) : POND.x + Math.cos(a) * pondR(a) * k, rand(.6, 2.6), w ? rand(-15, 18) : POND.z + Math.sin(a) * pondR(a) * k); r.push(Math.random()); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('r', new T.Float32BufferAttribute(r, 1)); const m = new T.Points(g, flyM); m.frustumCulled = false; scene.add(m); }

/* ---------- Walking: a small grid with A* ---------- */
const CELL = .5, GX = 150, GZ = 104, OX = -40, OZ = -27.5, open = new Uint8Array(GX * GZ);
const canStand = (x, z, r = .28) => {
  if (x < OX || x > OX + GX * CELL || z < OZ || z > OZ + GZ * CELL) return false; if (onJetty(x, z)) return z > JETTY.z0 + .15 && z < JETTY.z1 - .15 && x < JETTY.x1 - .3;
  if (pondE(x, z) < 1.06 || x > PADDY.x0 - .7 && x < PADDY.x1 + .6 && Math.abs(z) < 14.6) return false;
  for (const [a, b, c, d] of rects) if (x > a - r && x < b + r && z > c - r && z < d + r) return false; for (const [a, b, c] of circles) if ((x - a) ** 2 + (z - b) ** 2 < (c + r) ** 2) return false; return true;
};
const cellOf = (x, z) => clamp(Math.floor((z - OZ) / CELL), 0, GZ - 1) * GX + clamp(Math.floor((x - OX) / CELL), 0, GX - 1), centre = c => [OX + (c % GX + .5) * CELL, OZ + (Math.floor(c / GX) + .5) * CELL];
const reach = new Uint8Array(GX * GZ); // cells connected to the start, so a click never picks a sealed pocket
function nearest(x, z, set) { let best = -1, bd = 1e9; for (let c = 0; c < set.length; c++) if (set[c]) { const [a, b] = centre(c), d = (a - x) ** 2 + (b - z) ** 2; if (d < bd) { bd = d; best = c; } } return best; }
function refreshGrid() { // run again whenever furniture or the house changes
  for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) open[j * GX + i] = House.cell(i, j) ?? TokHouse.cell(i, j) ?? canStand(OX + (i + .5) * CELL, OZ + (j + .5) * CELL);
  reach.fill(0); const q = [nearest(-3.4, 5.2, open)]; reach[q[0]] = 1; while (q.length) { const c = q.pop(), x = c % GX; for (const n of [x > 0 && c - 1, x < GX - 1 && c + 1, c - GX, c + GX]) if (n !== false && open[n] && !reach[n]) { reach[n] = 1; q.push(n); } } }
const clearLine = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .2); for (let i = 1; i < n; i++) if (!reach[cellOf(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n))]) return false; return true; };
function route(x, z, who) {
  const p = who || player.g.position, s = nearest(p.x, p.z, reach), e = nearest(x, z, reach), [ex, ez] = centre(e), g = new Float32Array(GX * GZ).fill(1e9), from = new Int32Array(GX * GZ).fill(-1), shut = new Uint8Array(GX * GZ);
  const heap = [[0, s]], push = v => { let i = heap.push(v) - 1; while (i) { const q = i - 1 >> 1; if (heap[q][0] <= v[0]) break; heap[i] = heap[q]; i = q; } heap[i] = v; }, pop = () => { const top = heap[0], v = heap.pop(); if (heap.length) { let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= v[0]) break; heap[i] = heap[c]; i = c; } heap[i] = v; } return top; };
  g[s] = 0;
  while (heap.length) {
    const c = pop()[1]; if (c === e) break; if (shut[c]) continue; shut[c] = 1; const cx = c % GX, cz = Math.floor(c / GX);
    for (let dx = -1; dx < 2; dx++) for (let dz = -1; dz < 2; dz++) { if (!dx && !dz) continue; const nx = cx + dx, nz = cz + dz, n = nz * GX + nx; if (nx < 0 || nz < 0 || nx >= GX || nz >= GZ || !reach[n] || dx && dz && (!reach[cz * GX + nx] || !reach[nz * GX + cx])) continue; const v = g[c] + Math.hypot(dx, dz); if (v < g[n]) { g[n] = v; from[n] = c; const [a, b] = centre(n); push([v + Math.hypot(a - ex, b - ez) / CELL, n]); } }
  }
  const raw = []; for (let c = e; c !== -1; c = from[c]) raw.unshift(centre(c)); if (reach[cellOf(x, z)]) raw.push([x, z]);
  const out = []; let at = [p.x, p.z], i = 0; while (i < raw.length) { let j = raw.length - 1; while (j > i && !clearLine(at, raw[j])) j--; out.push(at = raw[j]); i = j + 1; } return out;
}
let path = [], onArrive = null;
function walkTo(x, z, then) { stopFishing(); $('talk').hidden = true; talking = null; path = route(x, z); onArrive = then || null; }
function turn(g, a, dt, k = 12) { let d = (a - g.rotation.y) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; g.rotation.y += d * Math.min(1, dt * k); }
function movePlayer(dt) {
  const p = player.g.position; player.speed = 0;
  if (path.length) {
    const [x, z] = path[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), s = Math.min(d, 5 * dt);
    if (d > .001) { p.x += dx / d * s; p.z += dz / d * s; turn(player.g, Math.atan2(dx, dz), dt); } player.speed = 5;
    if (d <= s + .02) { path.shift(); if (!path.length) { player.speed = 0; marker.visible = false; const f = onArrive; onArrive = null; f?.(); } }
  }
  p.y = lerp(p.y, groundY(p.x, p.z), Math.min(1, dt * 14));
}

/* ---------- Clicking ---------- */
const markG = new T.RingGeometry(.3, .42, 28); markG.rotateX(-Math.PI / 2);
const marker = new T.Mesh(markG, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .95, depthTest: false })); marker.visible = false; marker.renderOrder = 5; scene.add(marker);
const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3(), tmp = new T.Vector3();
const toScreen = (x, y, z) => { tmp.set(x, y, z).project(camera); return [(tmp.x + 1) / 2 * innerWidth, (1 - tmp.y) / 2 * innerHeight]; };
function target(cx, cy) {
  let best = null, bd = 44; const test = (kind, o, x, y, z) => { const [a, b] = toScreen(x, y, z), d = Math.hypot(a - cx, b - cy); if (d < bd) { bd = d; best = { kind, o }; } };
  if (Story.fire) { const r = ray.setFromCamera(tmp.set(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2, 0), camera), i = Story.flames.findIndex(f => f.visible && ray.intersectObject(f, true)[0]); return { kind: 'flame', i: i < 0 ? null : i }; }
  for (const p of people) if (!p.off && sameRoom(p)) test('talk', p, p.x, p.m.g.position.y + (p.lie ? .2 : .9), p.z); test('cat', cat, cat.g.position.x, .3, cat.g.position.z); for (const c of flock) if (c.kind !== 'chick') test('feed', c, c.g.position.x, .3, c.g.position.z);
  ray.setFromCamera(tmp.set(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2, 0), camera); if (Hati.item.visible && ray.intersectObject(Hati.item, true)[0]) return { kind: 'barang' }; if (!best || bd > 20) { const i = Garden.hit(); if (i >= 0) return { kind: 'plot', i }; const b = Babak.bedAt(); if (b) return { kind: 'bed', o: b }; } if (best) return best;
  if (S.gone) { if (ray.intersectObject(Story.ruin, true)[0]) return { kind: 'home' }; } else if (House.inside) { const rad = [...House.items.values()].find(m => m.visible && S.furn.find(f => f.id === m.fid)?.t === 'radio' && ray.intersectObject(m, true)[0]); if (rad) return { kind: 'radio', o: rad }; if (ray.ray.intersectPlane(House.plane.set(plane.normal, -HOME.floor), hit) && inHome(hit.x, hit.z)) return { kind: 'go', x: hit.x, z: hit.z }; } else if (ray.intersectObjects(House.parts)[0]) return { kind: 'home' };
  if (!S.sold) { if (TokHouse.inside) { if (ray.ray.intersectPlane(House.plane.set(plane.normal, -TF), hit) && TokHouse.at(hit.x, hit.z)) return { kind: 'go', x: hit.x, z: hit.z }; } else if (ray.intersectObjects(TOK.meshes)[0]) return { kind: 'rumahtok' }; }
  if (S.sold && ray.intersectObject(S.tapak === 'kebun' ? Story.lot.kebun : S.tanah ? Story.lot.mine : Story.lot.jual, true)[0]) return { kind: 'tanah' };
  if (!indoors()) { const o = Jiran.hit(ray.ray); if (o) return { kind: 'jiran', o }; }
  if (!ray.ray.intersectPlane(plane, hit)) return null;
  if (hit.z < -27.7 && hit.x > -5 && hit.x < 24) return { kind: 'buy' };
  return { kind: pondE(hit.x, hit.z) < .98 && !onJetty(hit.x, hit.z) ? 'fish' : 'go', x: hit.x, z: hit.z };
}
const indoors = () => House.inside || TokHouse.inside, roomOf = o => inHome(o.x, o.z) ? 'h' : TokHouse.at(o.x, o.z) ? 't' : '', sameRoom = o => roomOf(o) === roomOf(player.g.position);
const near = (o, d) => { const p = player.g.position, a = Math.atan2(p.x - o.x, p.z - o.z); return [o.x + Math.sin(a) * d, o.z + Math.cos(a) * d]; };
const face = o => faceTo = Math.atan2(o.x - player.g.position.x, o.z - player.g.position.z); let faceTo = null;
function act(t) {
  if (!t || Story.open || Story.chase) return; if (Story.fire) return t.kind === 'flame' && Story.throwAt(t.i); if (fishing.state === 'bite') return pull(); faceTo = null;
  if (innerWidth < 1280) { $('sky').hidden = true; $('bSky').setAttribute('aria-pressed', false); }
  if (t.kind === 'go') { walkTo(t.x, t.z); if (path.length) { const [x, z] = path[path.length - 1]; marker.position.set(x, groundY(x, z) + .06, z); marker.visible = true; } return; }
  marker.visible = false;
  if (t.kind === 'talk' && t.o.off) return hint(t.o === people[3] ? 'Pangkin Tok kosong.' : 'Dia tak ada kat sini.');
  if (t.kind === 'radio') { const p = t.o.position; walkTo(p.x, p.z + 1, () => { face(p); Radio.show(); }); }
  if (t.kind === 'barang') Hati.pick();
  if (t.kind === 'bed') t.o.tok && Tok.asleep ? walkTo(-14, -9.6, () => { face(people[3]); Tok.sleepTalk(); }) : Story.bedAsk(t.o);
  if (t.kind === 'tanah') walkTo(-12, -2.5, () => { faceTo = Math.PI; Story.askLand(); });
  if (t.kind === 'jiran') Jiran.visit(t.o);
  if (t.kind === 'rumahtok') walkTo(-12, -7.6);
  if (t.kind === 'plot') Garden.use(t.i);
  if (t.kind === 'garden') walkTo(-15.4, 5.9);
  if (t.kind === 'home') House.goHome();
  if (t.kind === 'buy') walkTo(-.6, -27.3, () => { faceTo = Math.PI; House.shop(); });
  if (t.kind === 'fish') walkTo(7, 3, () => { faceTo = Math.PI / 2; cast(); });
  if (t.kind === 'talk') { const tok = t.o === people[3]; if (tok) Tok.pause = 12; walkTo(...(!tok || S.tok === 'sick' ? t.o.at : Tok.asleep ? [-14, -9.6] : near(t.o, 1.3)), () => { face(t.o); if (tok && Tok.asleep) return Tok.sleepTalk(); if (!Hati.request(t.o) && !(t.o === people[0] && Garden.sell()) && !(t.o === people[3] && Story.tokTalk())) talk(t.o); }); }
  if (t.kind === 'cat') { cat.stay = 6; const c = cat.g.position; walkTo(...near(c, .95), () => { face(c); cat.stay = 4; cat.happy = 3; pop('♥', c.x, 1.1, c.z); purr(); finish('cat'); hint('Oyen berdengkur, gesel kepala kat tangan kau. Sah la, kau dah jadi babu dia.'); }); }
  if (t.kind === 'feed') { const c = t.o.g.position; walkTo(...near(c, 1.7), () => { face(c); scatterGrain(c.x, c.z); finish('feed'); Hati.daily('ayam', 2, 'Bagi ayam kampung makan'); hint('Kau tabur padi. Semua ayam datang macam ada kenduri.'); }); }
}
// Drag to turn the view, pinch or scroll to zoom. A press that does not move is a click.
const touches = new Map(); let dragged = false, pinch = null;
$('view').addEventListener('pointerdown', e => { if (!touches.size) dragged = false; touches.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); try { $('view').setPointerCapture(e.pointerId); } catch { } pinch = null; });
$('view').addEventListener('pointermove', e => {
  const p = touches.get(e.pointerId); if (!p || !S.started) return; const dx = e.clientX - p.x; p.x = e.clientX; p.y = e.clientY;
  if (touches.size === 2) { dragged = true; const [a, b] = [...touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y), g = Math.atan2(b.y - a.y, b.x - a.x); if (pinch) { zoomBy(pinch.d / Math.max(20, d)); let t = g - pinch.g; if (t > 3.14) t -= 6.283; if (t < -3.14) t += 6.283; spin(t); } pinch = { d: Math.max(20, d), g }; return; }
  if (!dragged && Math.hypot(p.x - p.x0, p.y - p.y0) > 8) { dragged = true; return; } if (dragged) spin(-dx * .007);
});
const lift = e => { touches.delete(e.pointerId); pinch = null; }; $('view').addEventListener('pointercancel', lift); $('view').addEventListener('contextmenu', e => e.preventDefault());
$('view').addEventListener('pointerup', e => { lift(e); if (dragged) return; if (S.started && e.button === 0) { wake(); if (!$('shop').hidden || Story.open) return; if (House.arranging) return House.tap(e); act(target(e.clientX, e.clientY)); } });
$('view').addEventListener('wheel', e => { zoomBy(1 + Math.sign(e.deltaY) * .08); }, { passive: true });
for (const [id, f] of [['cLeft', () => spin(-Math.PI / 4)], ['cRight', () => spin(Math.PI / 4)], ['cIn', () => zoomBy(.84)], ['cOut', () => zoomBy(1.19)], ['cReset', resetCamera]]) $(id).onclick = f;
function hideUI(on = !document.body.classList.contains('noui')) { if (on) closePanels(); document.body.classList.toggle('noui', on); const b = $('bHide'), s = (on ? 'Tunjuk' : 'Sorok') + ' paparan (H)'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', s); b.title = s; }
$('bHide').onclick = () => hideUI();
addEventListener('keydown', e => { if (!S.started || e.ctrlKey || e.metaKey || e.altKey) return; ({ q: () => spin(-Math.PI / 4), e: () => spin(Math.PI / 4), '+': () => zoomBy(.84), '=': () => zoomBy(.84), '-': () => zoomBy(1.19), 0: resetCamera, h: () => House.arranging || hideUI() })[e.key.toLowerCase()]?.(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { document.body.classList.remove('photo'); hideUI(false); if (['shop', 'book', 'cerita', 'radio', 'kal'].some(i => !$(i).hidden)) closePanels(); else if (House.arranging) House.held ? House.drop() : House.arrange(false); else closePanels(); } if (e.key === ' ' && fishing.state === 'bite') { e.preventDefault(); pull(); } });

/* ---------- Animals ---------- */
let grain = null; const grainPts = new T.InstancedMesh(new T.SphereGeometry(.035, 5, 4), new T.MeshLambertMaterial({ color: '#f4d06a' }), 40); grainPts.count = 0; grainPts.frustumCulled = false; scene.add(grainPts);
function scatterGrain(x, z) { grain = { x, z, t: 9 }; const d = new T.Object3D(); for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 1.1; d.position.set(x + Math.cos(a) * r, H(x, z) + .05, z + Math.sin(a) * r); d.updateMatrix(); grainPts.setMatrixAt(i, d.matrix); } grainPts.instanceMatrix.needsUpdate = true; grainPts.count = 40; cluck(); }
const dry = (x, z, o) => (onJetty(x, z) || pondE(x, z) > 1.07) && (o.indoors || !inHome(x, z, .35));
function roam(o, x, z, v, dt) { // step towards a point, sliding around the pond
  const p = o.g.position, d = Math.hypot(x - p.x, z - p.z); o.speed = 0; if (d < .12) return true; const a0 = Math.atan2(x - p.x, z - p.z), s = Math.min(d, v * dt);
  for (const k of [0, .7, -.7, 1.4, -1.4, 2.1]) { const a = a0 + k; if (dry(p.x + Math.sin(a) * Math.max(s, .3), p.z + Math.cos(a) * Math.max(s, .3), o)) { p.x += Math.sin(a) * s; p.z += Math.cos(a) * s; o.speed = v; turn(o.g, a, dt, 10); break; } } return false;
}
function animals(dt, t) {
  const P = TokHouse.inside ? { x: -10.3, z: -.7 } : player.g.position, wet = W.rain > .5;
  for (const [i, c] of flock.entries()) {
    const p = c.g.position, dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz); let v = c.kind === 'chick' ? 1.5 : 1.1;
    if (wet) { c.tx = -14.5 + (i % 5) * 1.2; c.tz = -9.6 + (i % 3) * 1.1; v = 3; c.wait = 0; }
    else if (grain) { c.tx = grain.x + Math.cos(i * 2.2) * .75; c.tz = grain.z + Math.sin(i * 2.2) * .75; v = 3.2; c.wait = 0; }
    else if (d < 1.5 && player.speed > 0) { c.tx = p.x + dx / d * 2.5; c.tz = p.z + dz / d * 2.5; c.run = .8; c.wait = 0; if (Math.random() < dt * 2) cluck(); }
    else if (c.kind === 'chick') { const m = flock[1].g.position; if (Math.hypot(p.x - m.x, p.z - m.z) > 1.3) { c.tx = m.x + Math.cos(i * 1.9) * .7; c.tz = m.z + Math.sin(i * 1.9) * .7; c.wait = 0; } }
    if ((c.run = (c.run || 0) - dt) > 0) v = 4;
    if (c.wait > 0) { c.wait -= dt; c.speed = 0; if (c.wait <= 0) { c.tx = c.home[0] + (Math.random() - .5) * 6; c.tz = c.home[1] + (Math.random() - .5) * 4.5; } } else if ((roam(c, c.tx, c.tz, v, dt) || (c.trip = (c.trip || 0) + dt) > 8) && !grain && !wet) { c.wait = 1.5 + Math.random() * 4; c.trip = 0; }
    c.phase += dt * (c.speed ? 16 : 3); const peck = !c.speed && !wet && (grain || Math.sin(c.phase * .6 + i) > .1); c.peck = lerp(c.peck, peck ? .5 + .5 * Math.sin(c.phase * (grain ? 5 : 3)) : 0, Math.min(1, dt * 14));
    c.b.rotation.x = c.peck * .85; c.b.position.y = .3 + (c.speed ? Math.abs(Math.sin(c.phase)) * .05 : 0); c.head.position.z = .2 + (c.speed ? Math.sin(c.phase * 1.3) * .03 : 0); p.y = yardY(p.x, p.z);
  }
  if (grain && (grain.t -= dt) < 0) { grain = null; grainPts.count = 0; }
  // Oyen follows, sits beside you, and hides under the house when it rains
  const p = cat.g.position, d = Math.hypot(P.x - p.x, P.z - p.z); cat.stay = (cat.stay || 0) - dt; cat.happy = (cat.happy || 0) - dt; let busy = false;
  if (cat.scene) { cat.body.rotation.x = -.62; cat.body.position.y = .33; cat.head.rotation.set(.55, Math.sin(t) * .4, 0); cat.tail.rotation.z = Math.sin(t * 2.4) * .45; return; }
  const pin = House.inside, cin = inHome(p.x, p.z), D = HOME.x, bed = S.furn.find(f => f.t === 'kusyen' && f.on); cat.indoors = cin || cat.door; cat.up = 0;
  if (cin) cat.door = false;
  if (pin !== cin || cat.door) { // in and out through the doorway
    busy = true; if (cin) { cat.door = false; cat.indoors = true; Math.abs(p.x - D) > .3 && p.z < 7.3 ? roam(cat, D, 6.9, 3.4, dt) : (cat.door = true, roam(cat, D, 8.8, 3.4, dt)); } else if (pin) { if (cat.door || roam(cat, D, 8.7, 5, dt)) { cat.door = cat.indoors = true; roam(cat, D, 6.8, 3, dt); } } else cat.door = false;
  } else if (cin) { if (bed) { const [w, d] = House.size(bed), x = -40 + (bed.x + w / 2) / 2, z = -27.5 + (bed.z + d / 2) / 2; busy = !roam(cat, x, z, 2.2, dt); cat.up = Math.hypot(p.x - x, p.z - z) < .4 ? .17 : 0; } else if (p.z > 6.9) { roam(cat, D - .9, 6.7, 2.4, dt); busy = true; } else if (d > 1.9) { roam(cat, P.x, Math.min(P.z, 6.7), 2.4, dt); busy = true; } }
  else if (cat.stay <= 0) { if (wet) busy = !roam(cat, -9.2, -6.2, 4.6, dt); else if (d > 2.4 || cat.chase && d > 1.25) { cat.chase = true; roam(cat, P.x, P.z, d > 5 ? 5.8 : 3.4, dt); busy = true; } else cat.chase = false; }
  if (!busy) cat.speed = 0; cat.idle = busy ? 0 : cat.idle + dt; cat.phase += dt * 13; const sit = smooth(.2, .7, cat.idle);
  cat.legs.forEach((l, i) => { l.rotation.x = cat.speed ? Math.sin(cat.phase + (i % 3 ? 3.1 : 0)) * .7 : i > 1 ? -1.2 * sit : 0; l.position.y = i > 1 ? .3 - .19 * sit : .3; });
  cat.body.rotation.x = -.62 * sit; cat.body.position.y = .36 - .03 * sit; cat.head.rotation.set(.55 * sit + (cat.happy > 0 ? Math.sin(t * 9) * .06 : 0), Math.sin(t * .8) * .35 * sit, cat.happy > 0 ? Math.sin(t * 5) * .22 : 0); cat.tail.rotation.set(.4 * sit, 0, Math.sin(t * 2.4) * .45); p.y = yardY(p.x, p.z) + cat.up;
}

/* ---------- Fishing ---------- */
const isRain = () => S.weather === 'rain', hr = (a, b) => S.hour >= a && S.hour < b;
// n name, t when it bites, c body/belly/fin colours, s length in cm, h body height, rm price per cm, w how likely now, k drawing extras
const FISH = {
  tilapia: { n: 'Tilapia', t: 'Siang hari', c: ['#8f9fa8', '#e8d6cf', '#e58a72'], s: [18, 34], h: 1, rm: .4, w: () => night < .5 ? 4 : 1 },
  merah: { n: 'Tilapia merah', t: 'Siang hari', c: ['#ef8b6a', '#fbe0d0', '#d9573f'], s: [18, 36], h: 1, rm: .5, w: () => night < .5 ? 2.5 : .4 },
  puyu: { n: 'Puyu', t: 'Bila-bila masa', c: ['#8a8a45', '#e3cf83', '#5f6b32'], s: [9, 20], h: .9, rm: .6, w: () => 2 },
  bandaraya: { n: 'Ikan bandaraya', t: 'Bila-bila masa, malangnya', c: ['#57504a', '#8d7f6e', '#3b3530'], s: [20, 48], h: .75, rm: .2, w: () => 1.6, k: 'spot' },
  lampam: { n: 'Lampam', t: 'Tengah hari', c: ['#c3ccd0', '#f3f0e4', '#d9603f'], s: [15, 38], h: 1.15, rm: .45, w: () => hr(10, 15) ? 5 : .4 },
  sepat: { n: 'Sepat siam', t: 'Awal pagi', c: ['#7fa08c', '#f0dfae', '#d98a3c'], s: [8, 17], h: 1.2, rm: .8, w: () => hr(5, 10) ? 6 : .4, k: 'bar' },
  kalui: { n: 'Kalui', t: 'Petang', c: ['#a5866a', '#eadbb8', '#7a5a44'], s: [25, 58], h: 1.35, rm: .6, w: () => hr(15, 19) ? 5 : .3 },
  belida: { n: 'Belida', t: 'Waktu senja', c: ['#aeb7bd', '#e6e9ea', '#6f7a84'], s: [40, 88], h: .8, rm: .8, w: () => hr(18, 20.5) ? 5 : .15, k: 'spot' },
  keli: { n: 'Keli', t: 'Waktu malam', c: ['#4b4a57', '#a9a3a6', '#36343f'], s: [22, 46], h: .55, rm: .5, w: () => night > .5 ? 5 : .2, k: 'misai' },
  baung: { n: 'Baung', t: 'Waktu malam', c: ['#8c8468', '#ddd2b4', '#5c563f'], s: [25, 55], h: .6, rm: .7, w: () => night > .5 ? 4 : .2, k: 'misai' },
  patin: { n: 'Patin', t: 'Malam yang cerah', c: ['#7c8b9c', '#eef0f0', '#56636f'], s: [35, 85], h: .75, rm: .6, w: () => night > .5 && !isRain() ? 3.5 : .2, k: 'misai' },
  ketutu: { n: 'Ketutu', t: 'Lewat malam', c: ['#8b6a48', '#d2b48c', '#5d442e'], s: [18, 42], h: .8, rm: 1.1, w: () => hr(22, 24) || hr(0, 4) ? 4 : .1, k: 'spot' },
  haruan: { n: 'Haruan', t: 'Masa hujan', c: ['#4f5a3a', '#efe6c4', '#38402b'], s: [28, 65], h: .6, rm: .6, w: () => isRain() ? 6 : .3, k: 'bar' },
  belut: { n: 'Belut', t: 'Masa hujan', c: ['#7a6a35', '#d9bf6a', '#5a4d26'], s: [30, 72], h: .3, rm: .5, w: () => isRain() ? 4 : .2 },
  toman: { n: 'Toman', t: 'Tengah hari panas', c: ['#3f4a52', '#dfe3df', '#2b3238'], s: [45, 98], h: .65, rm: .55, w: () => hr(11, 16) && S.weather === 'clear' ? 3 : .1, k: 'bar' },
  kelah: { n: 'Kelah', t: 'Pagi berkabus', c: ['#d9a23f', '#f7e6b0', '#b3542f'], s: [30, 78], h: .95, rm: 1.3, w: () => S.weather === 'mist' || hr(5.5, 7.5) ? 3 : .06, k: 'sisik' },
  janggut: { n: 'Si Janggut', t: 'Malam, selepas bah', c: ['#3a3440', '#b8aeb0', '#221e28'], s: [142, 158], h: .8, rm: 2, w: () => S.janggut && night > .5 && !S.book.janggut ? 9 : 0, k: 'misai' },
  selipar: { n: 'Selipar kiri Tok', t: 'Entah. Tok pun tak tahu', c: ['#3f78c9', '#fffaf0', '#2a558f'], s: [26, 26], h: 1, rm: 0, w: () => S.book.selipar ? 0 : 1.1 }
};
const fishSvg = id => {
  const f = FISH[id], h = 26 * f.h, k = f.k || '', beard = id === 'janggut'; if (id === 'selipar') return '<svg viewBox="0 0 190 100" aria-hidden="true"><g transform="rotate(-14 95 50)"><path d="M28 50c0-22 26-26 58-20 30 5 78-8 78 22s-46 26-78 22c-34-4-58-2-58-24z" fill="#2a558f"/><path d="M30 46c0-20 26-24 56-18 30 5 76-8 76 20s-46 24-76 20c-32-4-56-2-56-22z" fill="#3f78c9"/><path d="M134 48C118 28 98 26 84 30M134 48c-16 18-34 20-50 16" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/></g></svg>';
  const x = (k === 'misai' ? `<path d="M150 46q20-12 ${beard ? '34-30' : '30-20'}M150 54q18 8 ${beard ? '34 34' : '30 18'}M154 50q18 0 28 4${beard ? 'M146 58q8 18 2 34M138 60q2 18-8 30' : ''}" fill="none" stroke="${beard ? '#f0ece4' : f.c[2]}" stroke-width="${beard ? 3.5 : 2.5}" stroke-linecap="round"/>` : '') + (k === 'bar' ? [70, 88, 106].map(a => `<path d="M${a} ${50 - h * .7}q-7 ${h * .6} 0 ${h * 1.1}" fill="none" stroke="${f.c[2]}" stroke-width="5" opacity=".6"/>`).join('') : '') + (k === 'spot' ? [[62, 44], [78, 54], [90, 42], [104, 50], [118, 42]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="${f.c[2]}" opacity=".7"/>`).join('') : '') + (k === 'sisik' ? [62, 78, 94, 110].map(a => `<path d="M${a} ${50 - h * .55}q8 ${h * .3} 0 ${h * .6}q8 ${h * .3} 0 ${h * .5}" fill="none" stroke="${f.c[2]}" stroke-width="2" opacity=".55"/>`).join('') : '');
  return `<svg viewBox="0 0 190 100" aria-hidden="true"><path d="M44 50 12 26q8 24 0 48z" fill="${f.c[2]}"/><path d="M62 ${50 - h * .72}Q98 ${50 - h - 20} 136 ${50 - h * .72}zM80 ${50 + h * .7}q20 24 42 12l-8-14z" fill="${f.c[2]}"/><path d="M36 50C62 ${50 - h * 1.35} 130 ${50 - h * 1.3} 164 50C130 ${50 + h * 1.3} 62 ${50 + h * 1.35} 36 50z" fill="${f.c[0]}"/><path d="M42 53C70 ${50 + h * .5} 130 ${50 + h * .5} 163 51C130 ${50 + h * 1.3} 62 ${50 + h * 1.35} 42 53z" fill="${f.c[1]}"/>${x}<path d="M130 ${50 - h * .75}q-9 ${h * .75} 0 ${h * 1.5}" fill="none" stroke="${f.c[2]}" stroke-width="3"/><path d="M112 54q-16 2-18 12 14 2 20-6z" fill="${f.c[2]}"/><circle cx="145" cy="${50 - h * .22}" r="5" fill="#fff"/><circle cx="146" cy="${50 - h * .22}" r="2.800" fill="#1d1d1d"/></svg>`;
};
const fishing = { state: 'off', t: 0 }, bob = new T.Group(); scene.add(bob); part(bob, '#fff', ballLow, 0, 0, 0, .12); part(bob, '#e5352f', ballLow, 0, .06, 0, .11); bob.visible = false;
const lineN = 14, line = new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: lineN }, () => new T.Vector3())), new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85 })); line.frustumCulled = false; line.visible = false; scene.add(line);
function cast() { Object.assign(fishing, { state: 'cast', t: 0, x: 11.4, z: 3 + (Math.random() - .5) * 2 }); hint('Baling umpan…'); }
function stopFishing() { fishing.state = 'off'; $('pull').hidden = true; }
function pull() {
  $('pull').hidden = true; const ids = Object.keys(FISH), ws = ids.map(i => FISH[i].w()); let r = Math.random() * ws.reduce((a, b) => a + b), id = ids[0]; for (let i = 0; i < ids.length; i++) if ((r -= ws[i]) < 0) { id = ids[i]; break; }
  const f = FISH[id], cm = Math.round(lerp(f.s[0], f.s[1], Math.random() ** 1.4)), first = !S.book[id]; S.book[id] = Math.max(S.book[id] || 0, cm); fishing.state = 'got'; tune([523, 659, 784]); splash(); finish('fish'); hint(''); if (id !== 'selipar') Hati.caught();
  const kinds = Object.keys(S.book).filter(k => k !== 'selipar').length; if (id === 'selipar') achieve('selipar'); else { achieve('satu'); if (kinds >= 5) achieve('lima'); if (kinds >= 10) achieve('sepuluh'); if (kinds >= ids.length - 1) achieve('semua'); if (cm > 60) achieve('besar'); if (isRain()) achieve('hujan'); if (night > .5 && ++S.nightFish >= 3) achieve('malam'); if (id === 'janggut') achieve('janggut'); }
  const c = $('catch'), junk = id === 'selipar'; c.querySelector('.fish').innerHTML = fishSvg(id); c.querySelector('h2').textContent = f.n; c.querySelector('p').textContent = junk ? 'Dah lama Tok cari. Sebelah kanan dia simpan lagi.' : `${cm} cm${first ? '. Baru dalam buku ikan!' : ''}`; fishing.price = junk ? 0 : Math.max(4, Math.round(cm * f.rm)); $('sell').hidden = junk; $('sell').textContent = `Jual RM ${fishing.price}`; $('letgo').textContent = junk ? 'Pulangkan kat Tok' : 'Lepaskan'; c.hidden = false; (junk ? $('letgo') : $('sell')).focus({ preventScroll: true });
}
$('pull').onclick = pull; $('catch').onclick = e => { if (!e.target.closest('button')) return; if (e.target.id === 'letgo' && fishing.price === 0) Hati.like(5, 'Pulangkan selipar kiri Tok'); if (e.target.id === 'sell') { S.money += fishing.price; tune([784, 988]); } $('catch').hidden = true; if (fishing.state === 'got') cast(); };
const tip = new T.Vector3();
function fish(dt, t) {
  const on = fishing.state !== 'off'; rod.visible = on; umbrella.visible = !on && W.rain > .35 && !indoors(); player.hold = on || umbrella.visible; bob.visible = line.visible = on && fishing.state !== 'got';
  const F = fishing; F.t += dt; let arm = umbrella.visible ? -2.5 : 0, sink = 0;
  if (on) {
    arm = -.55;
    if (F.state === 'cast') { arm = F.t < .35 ? lerp(-.55, -2, F.t / .35) : lerp(-2, -.55, Math.min(1, (F.t - .35) / .2)); if (F.t > .95) { F.state = 'wait'; F.t = 0; F.bite = 2.5 + Math.random() * 4; splash(.4); hint('Tunggu pelampung tenggelam…'); } }
    else if (F.state === 'wait' && F.t > F.bite) { F.state = 'bite'; F.t = 0; $('pull').hidden = false; hint(''); splash(.7); pop('!', F.x, 1.2, F.z); }
    else if (F.state === 'bite') { sink = .16 + Math.sin(t * 26) * .05; arm = -.75 + Math.sin(t * 30) * .04; if (F.t > 1.7) { $('pull').hidden = true; F.state = 'wait'; F.t = 0; F.bite = 2.5 + Math.random() * 3; hint('Alamak, terlepas! Umpan ada lagi.'); } }
    else if (F.state === 'got') arm = -1.5;
  }
  if (player.hold) player.arms[1].rotation.x = arm;
  if (bob.visible) {
    player.g.updateMatrixWorld(true); rodTip.getWorldPosition(tip); const y = POND.y + .05 + Math.sin(t * 2.4) * .025 - sink;
    if (F.state === 'cast') { const k = clamp((F.t - .4) / .55, 0, 1); bob.position.set(lerp(tip.x, F.x, k), lerp(tip.y, y, k) + Math.sin(k * Math.PI) * 1.4, lerp(tip.z, F.z, k)); } else bob.position.set(F.x, y, F.z);
    const a = line.geometry.attributes.position; for (let i = 0; i < lineN; i++) { const k = i / (lineN - 1); a.setXYZ(i, lerp(tip.x, bob.position.x, k), lerp(tip.y, bob.position.y, k) - Math.sin(k * Math.PI) * (F.state === 'bite' ? .05 : .4), lerp(tip.z, bob.position.z, k)); } a.needsUpdate = true;
  }
}

/* ---------- Sound (made in the browser, starts on the first click) ---------- */
let AC, master, rainG, cricketG;
function wake() {
  if (AC) { AC.resume?.(); return; } try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  master = AC.createGain(); master.gain.value = S.sound ? .5 : 0; master.connect(AC.destination);
  const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; AC.noise = b;
  const n = AC.createBufferSource(), f = AC.createBiquadFilter(); n.buffer = b; n.loop = true; f.type = 'lowpass'; f.frequency.value = 2600; rainG = AC.createGain(); rainG.gain.value = 0; n.connect(f).connect(rainG).connect(master); n.start();
  cricketG = AC.createGain(); cricketG.gain.value = 0; cricketG.connect(master); for (const [q, r] of [[4100, 17], [4650, 13]]) { const o = AC.createOscillator(), a = AC.createGain(), l = AC.createOscillator(), lg = AC.createGain(); o.frequency.value = q; l.type = 'square'; l.frequency.value = r; lg.gain.value = .5; a.gain.value = .5; l.connect(lg).connect(a.gain); o.connect(a).connect(cricketG); o.start(); l.start(); }
}
function note(f0, f1, len, vol = .15, type = 'sine', at = 0) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), s = AC.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(f1, s + len); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + .01); g.gain.exponentialRampToValueAtTime(.0001, s + len); o.connect(g).connect(master); o.start(s); o.stop(s + len + .02); }
function hiss(len, vol, freq) { if (!AC) return; const n = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), s = AC.currentTime; n.buffer = AC.noise; f.type = 'lowpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(.0001, s + len); n.connect(f).connect(g).connect(master); n.start(); n.stop(s + len); }
const tune = a => a.forEach((f, i) => note(f, f, .3, .14, 'triangle', i * .1)), cluck = () => { for (let i = 0; i < 3; i++) note(620, 380, .08, .06, 'square', i * .13); }, purr = () => { for (let i = 0; i < 14; i++) note(75, 60, .06, .2, 'triangle', i * .075); }, splash = (v = 1) => hiss(.4, .4 * v, 1500), thunder = () => hiss(2, .9, 170);
let bird = 3; function ambience(dt) { if (!AC) return; const n = AC.currentTime; rainG.gain.setTargetAtTime(W.rain * .3, n, .3); cricketG.gain.setTargetAtTime(night * (1 - W.rain) * .012, n, .5); if (night < .4 && W.rain < .3 && (bird -= dt) < 0) { bird = 2 + Math.random() * 5; const f = 1900 + Math.random() * 900; for (let i = 0; i < 3; i++) note(f, f * 1.35, .1, .035, 'sine', i * .15); } }

/* ---------- HUD ---------- */
const TASKS = [['talk', 'Jumpa Tok'], ['home', 'Masuk rumah sendiri'], ['buy', 'Beli perabot'], ['garden', 'Tanam dan tuai hasil'], ['fish', 'Pancing seekor ikan'], ['cat', 'Belai Oyen'], ['feed', 'Bagi ayam makan']];
function drawTasks() { // the day's errand first, then the list; one tap on the heading folds it away
  const left = TASKS.filter(([k]) => !S.done[k]), list = PHONE ? left.slice(0, 2) : TASKS, r = S.req && Hati.taskText(); $('tList').hidden = S.tmin; $('tHead').setAttribute('aria-expanded', !S.tmin); $('tCount').textContent = `${TASKS.length - left.length}/${TASKS.length}`; $('tasks').hidden = !left.length && !r;
  $('tList').innerHTML = (r ? `<li><button data-k="req" class="req"><i></i>${r}</button></li>` : '') + list.map(([k, l]) => `<li><button data-k="${k}" class="${S.done[k] ? 'done' : ''}"><i></i>${l}</button></li>`).join('');
}
function finish(k) { if (S.done[k]) return; S.done[k] = 1; drawTasks(); tune([659, 880]); }
$('tHead').onclick = () => { S.tmin = !S.tmin; drawTasks(); };
$('tList').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; wake(); if (k === 'req') return Hati.goReq(); if (fishing.state === 'bite') return pull(); act({ kind: k, o: { talk: people[3], cat, feed: flock[0] }[k] }); };
let hintT = 0; function hint(s) { $('hint').textContent = nm(s); $('hint').hidden = !s; hintT = 6; }
let talking = null; function talk(p) { talking = p; const pool = Hati.lines(p); p.i = ((p.i ?? -1) + 1) % pool.length; const m = pool[p.i], b = $('talk'); { const h = document.createElement('b'); h.textContent = p.name; Hati.chat(p); b.replaceChildren(h, nm(m)); Hati.hearts(p, h); Hati.acts(p); } b.hidden = false; hint(''); note(330, 420, .12, .1, 'triangle'); if (p === people[3]) finish('talk'); }

const pops = []; function pop(s, x, y, z) { for (let i = 0; i < (s === '♥' ? 3 : 1); i++) { const e = document.createElement('div'); e.className = 'pop'; e.textContent = s; $('tags').append(e); pops.push({ e, x: x + i * .25 - .25, y, z, t: -i * .2 }); } }
const labels = [...people.map(p => [p.name, () => tmp.set(p.x, p.m.g.position.y + (p.lie ? .95 : 2.35), p.z), p]), ['Rumah Tok', () => tmp.set(-12, S.sold ? -99 : 6.6, -7)], ['Tanah dijual · RM 4,500', () => tmp.set(-12, S.sold && !S.tanah ? 2.9 : -99, -4)], ...RUMAH.map(o => [o.nama, () => tmp.set(o.x, o.top - .4, o.z)]), ['Rumah kau', () => tmp.set(HOME.x, 4.7, 5.3)], ['', () => { tmp.copy(player.g.position); tmp.y += 2.35; }], ['Oyen', () => tmp.copy(cat.g.position).setY(-.15)]].map(([n, f, p]) => { const e = document.createElement('div'); e.className = 'tag'; e.textContent = n; $('tags').append(e); return [e, f, p]; });
const myTag = labels.find(l => !l[0].textContent)[0];
function closePanels() { $('book').hidden = $('shop').hidden = $('cerita').hidden = $('radio').hidden = $('kal').hidden = true; $('sky').hidden = true; $('bSky').setAttribute('aria-pressed', false); }
const partOfDay = () => { const h = S.hour; return h < 5.5 ? 'Malam' : h < 11.5 ? 'Pagi' : h < 14.5 ? 'Tengah hari' : h < 18.5 ? 'Petang' : h < 20 ? 'Senja' : 'Malam'; };
const clockText = () => { const m = Math.floor(S.hour * 60 / 10) * 10 % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
function drawSky() { $('weather').innerHTML = Object.entries(WEATHER).map(([k, w]) => `<button data-w="${k}" aria-pressed="${S.weather === k}">${w[0]}</button>`).join(''); $('flow').textContent = S.flow ? 'Hentikan masa' : 'Jalankan masa'; $('flow').setAttribute('aria-pressed', !S.flow); $('hour').value = S.hour; $('cine').textContent = `Gaya sinematik: ${S.cine ? 'hidup' : 'mati'}`; $('cine').setAttribute('aria-pressed', S.cine); }
$('weather').onclick = e => { const w = e.target.dataset.w; if (w) { setWeather(w); $('weather').querySelector(`[data-w=${w}]`).focus(); } }; $('hour').oninput = e => { S.hour = Math.min(23.99, +e.target.value); S.flow = false; drawSky(); }; $('flow').onclick = () => { S.flow = !S.flow; drawSky(); };
$('bSky').onclick = () => { $('sky').hidden = !$('sky').hidden; $('bSky').setAttribute('aria-pressed', !$('sky').hidden); };
$('bBook').onclick = () => { $('book').querySelector('ul').innerHTML = Object.entries(FISH).map(([k, f]) => `<li class="${S.book[k] ? '' : 'unseen'}"><div class="fish">${fishSvg(k)}</div>${S.book[k] ? f.n : '???'}<small>${S.book[k] ? k === 'selipar' ? 'Bukan ikan' : `Paling besar ${S.book[k]} cm` : f.t}</small></li>`).join(''); $('achs').innerHTML = Object.entries(ACHIEVE).map(([k, [n, d]]) => `<li class="${S.ach.includes(k) ? 'got' : ''}"><b>${n}</b><small>${d}</small></li>`).join(''); $('achN').textContent = `Pencapaian, ${S.ach.length} daripada ${Object.keys(ACHIEVE).length}`; const was = $('book').hidden; closePanels(); $('book').hidden = was; $('book').hidden = !$('book').hidden; };
$('book').querySelector('header button').onclick = () => $('book').hidden = true;
$('bPhoto').onclick = () => { document.body.classList.add('photo'); }; addEventListener('pointerdown', e => { if (document.body.classList.contains('photo')) { e.stopPropagation(); e.preventDefault(); photoOff = true; } }, true);
let photoOff = false; addEventListener('pointerup', e => { if (photoOff) { photoOff = false; e.stopPropagation(); document.body.classList.remove('photo'); } }, true);
$('bSound').onclick = () => { S.sound = !S.sound; wake(); if (master) master.gain.value = S.sound ? .5 : 0; soundIcon(); }; const soundIcon = () => { $('bSound').setAttribute('aria-pressed', S.sound); $('waves').style.display = S.sound ? '' : 'none'; };
function begin() { S.name ||= 'Cucu'; myTag.textContent = S.name; S.started = true; $('title').hidden = true; $('hud').hidden = false; if (innerWidth >= 1280) $('bSky').click(); if (!S.told) { S.told = true; EVENTS.intro.run.call(Story); } Story.draw(); }
const cleanName = s => { s = s.replace(/[<>{}&"`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); return s.charAt(0).toUpperCase() + s.slice(1); };
$('nama').value = S.name; $('nama').oninput = () => { S.name = cleanName($('nama').value); $('namaHint').textContent = ''; };
$('title').onsubmit = e => { e.preventDefault(); S.name = cleanName($('nama').value); if (!S.name) { $('namaHint').textContent = 'Tulis nama dulu. Kalau tak, Tok nak panggil apa?'; $('nama').focus(); return; } wake(); begin(); $('view').focus({ preventScroll: true }); };
let hudT = 0;
function hud(dt) {
  document.body.classList.toggle('chat', !$('talk').hidden && !Story.open); if ((hintT -= dt) < 0 && fishing.state === 'off') $('hint').hidden = true;
  if ((hudT -= dt) < 0) { hudT = .25; $('money').textContent = `RM ${S.money}`; $('time').textContent = $('hourOut').textContent = clockText(); $('when').textContent = `${partOfDay()}, ${WEATHER[S.weather][0].toLowerCase()}`; if (S.flow) $('hour').value = S.hour; }
  for (const [e, f, p] of labels) { f(); const d = Math.hypot(tmp.x - player.g.position.x, tmp.z - player.g.position.z), [x, y] = toScreen(tmp.x, tmp.y, tmp.z); e.hidden = !S.started || d > 11 || indoors() && !p && e !== myTag || p && (p.off || !sameRoom(p)) || S.gone && e.textContent === 'Rumah kau'; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,${e.textContent === 'Oyen' ? '0' : '-100%'})`; }
  for (let i = pops.length; i--;) { const p = pops[i]; p.t += dt; if (p.t > 1.1) { p.e.remove(); pops.splice(i, 1); continue; } const [x, y] = toScreen(p.x, p.y + Math.max(0, p.t) * .9, p.z); p.e.style.opacity = p.t < 0 ? 0 : 1 - Math.max(0, p.t - .6) * 2; p.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; }
}

/* ---------- Loop ---------- */
player.g.position.set(S.x, groundY(S.x, S.z), S.z); player.g.rotation.y = .5; cat.g.position.set(S.x + 1.3, 0, S.z + .5); cat.g.rotation.y = .4;
const obj = new T.Object3D(); let busX = -70;
function step(dt) {
  U.time.value += dt; const t = U.time.value;
  if (S.flow && S.started && !Story.busy()) { const was = S.hour; S.hour = (S.hour + dt * .1) % 24; if (was < 6 && S.hour >= 6) Story.newDay(); } // one day takes four minutes
  if (S.auto && S.started && !Story.busy() && (nextWeather -= dt) < 0) { nextWeather = 45 + Math.random() * 45; setWeather(pick(S.hour > 5 && S.hour < 9 ? ['clear', 'mist', 'cloudy'] : ['clear', 'clear', 'cloudy', 'rain']), true); }
  movePlayer(dt); Babak.update(dt, t); Babak.extra(dt, t); House.update(dt, t); TokHouse.update(dt); Tok.update(dt, t); if (faceTo !== null && !path.length) turn(player.g, faceTo, dt); fish(dt, t); Garden.update(dt, t); animatePerson(player, dt, t); if (player.hold && umbrella.visible) player.arms[1].rotation.x = -2.5;
  for (const p of people) { if (p.off && !p.m.g.visible || p.scene && Babak.q) continue; animatePerson(p.m, dt, t); if (!p.lie && !p.seat && !p.off && !p.scene) turn(p.m.g, talking === p ? Math.atan2(player.g.position.x - p.x, player.g.position.z - p.z) + (level()[1] === 'benci' ? 2.6 : 0) : p.face, dt, 6); }
  animals(dt, t); placeCamera(dt); light(dt, t); Story.update(dt, t); Hati.update(dt, t); Simpan.update(dt); Look.update(dt); Music.update(dt); ambience(dt);
  { const s = hole.value, fc = Cam.get(), p = fc ? { x: fc.x, y: fc.y, z: fc.z } : player.g.position; tmp.set(p.x, p.y + 1, p.z).project(camera); const w = renderer.domElement.width, h = renderer.domElement.height; s.x = (tmp.x + 1) / 2 * w; s.y = (tmp.y + 1) / 2 * h; s.w = h * (indoors() ? .3 : .085); tmp.set(p.x, p.y + 1, p.z).addScaledVector(camDir, 1.9).project(camera); s.z = (tmp.z + 1) / 2; }
  // Kite, buffalo, bus, birds, laundry, sampan
  kite.position.set(29 + Math.sin(t * .5) * 1.4, 6.6 + Math.sin(t * .8) * .5, 2.2 + Math.cos(t * .4)); kite.rotation.set(-.75, .2 + Math.sin(t * .6) * .12, Math.sin(t * .9) * .16);
  { const a = kiteLine.geometry.attributes.position; a.setXYZ(0, 22.6, 1.7, 7.1); a.setXYZ(1, kite.position.x, kite.position.y, kite.position.z); a.needsUpdate = true; }
  buffalo.head.rotation.set(.25 + Math.sin(t * .7) * .12, Math.sin(t * .4) * .3, 0);
  const slow = smooth(0, 9, Math.abs(busX + 8)); busX += dt * (1 + slow * 7); if (busX > 170) busX = -80; bus.visible = Math.abs(busX) < 75; bus.position.set(busX, H(busX, -25.2), -25.2); bus.rotation.y = Math.PI / 2;
  const fx = (t * 4) % 150 - 60; flyers.forEach((b, i) => { b.visible = night < .6 && W.rain < .4; b.position.set(fx - b.off[1], 7.5 + Math.sin(t + i) * .3, -6 + b.off[0] + fx * .12); b.rotation.y = Math.PI / 2 - .12; b.wings.forEach((w, k) => w.rotation.z = (k ? 1 : -1) * Math.sin(t * 7 + i) * .55); });
  laundry.forEach((c, i) => { c.rotation.x = Math.sin(t * 1.6 + i) * .12 * U.wind.value; c.visible = W.rain < .5; });
  sampan.position.set(13.4 + Math.sin(t * .3) * .15, POND.y + Math.sin(t * 1.1) * .03, 7.2); sampan.rotation.set(Math.sin(t * .9) * .03, .5 + Math.sin(t * .25) * .08, 0);
  for (const c of clouds) { c.position.x += dt * 1.1; if (c.position.x > 72) c.position.x = -62; c.visible = night < .5 && W.cloud < .55; }
  rainM.uniforms.uA.value = W.rain * .5; rainM.uniforms.uC.value.set(view.x, view.z); rainM.line.visible = splashes.visible = W.rain > .02; splashM.opacity = W.rain * .45;
  if (splashes.visible) { drops.forEach((d, i) => { d.t += dt * 2.6; if (d.t > 1) { d.t = Math.random() * .3; d.x = view.x + (Math.random() - .5) * 34; d.z = view.z + (Math.random() - .5) * 26; } obj.position.set(d.x, pondE(d.x, d.z) < 1 || inHome(d.x, d.z, .5) ? -5 : H(d.x, d.z) + .05, d.z); obj.scale.setScalar(.05 + d.t * .22); obj.updateMatrix(); splashes.setMatrixAt(i, obj.matrix); }); splashes.instanceMatrix.needsUpdate = true; }
  flyM.uniforms.uA.value = smooth(.6, 1, night) * (1 - W.rain); flyM.uniforms.uS.value = renderer.domElement.height / 1000;
  if (marker.visible) marker.scale.setScalar(1 + Math.sin(t * 7) * .1); hud(dt);
}
// Slower machines get a lower pixel density instead of a lower frame rate
let slowT = 0, slowN = 0; function adapt(ms) { slowT += ms; if (++slowN < 90) return; const r = renderer.getPixelRatio(); if (slowT / slowN > 24) { if (S.cine && Look.level > 2) Look.setLevel(2); else if (r > 1.25) { renderer.setPixelRatio(Math.max(1.25, r - .2)); resize(); } else if (Look.level > 1 && slowT / slowN > 30) Look.setLevel(1); else if (r > 1) { renderer.setPixelRatio(Math.max(1, r - .25)); resize(); } else if (slowT / slowN > 40 && Look.level > 0) Look.setLevel(Look.level - 1); } slowT = slowN = 0; }
let last = 0; function frame(now) { if (last && now - last < 200) adapt(now - last); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; step(dt); Look.render(); requestAnimationFrame(frame); }
Look.init(); Tok.init(); $('flip').onclick = () => Kalendar.panel(); $('kal').querySelector('header button').onclick = closePanels; Kalendar.draw(); $('cine').onclick = () => { S.cine = !S.cine; drawSky(); }; HOME.gone = S.gone; Garden.init(); House.init(); if (!S.plan) S.plan = Story.plan(); Story.init(); Babak.init(); Radio.init(); refreshGrid(); Hati.init(); Simpan.init(); House.bar(); for (const o of [player.g, cat.g, buffalo, bus, Story.thief.g, ...people.map(p => p.m.g), ...flock.map(c => c.g), ...flyers]) fuse(o);
// The night lighting is prepared quietly a moment after the start, so dusk does not stutter
setTimeout(() => { const was = lamps[0].visible; lamps.forEach(l => l.visible = !was); renderer.compile(scene, camera); lamps.forEach(l => l.visible = was); }, 3500);
if (PHONE) Look.setLevel(2);
drawTasks(); drawSky(); soundIcon(); placeCamera(0); W.cloud = WEATHER[S.weather][2]; $('load').hidden = true; if (S.started) begin(); else $('title').hidden = false;
window.kampung = { S, step, act, people, cat, flock, fishing, setWeather, player, House, TokHouse, Tok, Babak, Cam, Simpan, Garden, Story, Hati, Music, view, render: () => Look.render(), Look, info: renderer.info };
requestAnimationFrame(frame);
