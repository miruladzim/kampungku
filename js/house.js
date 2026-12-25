/* Kampungku - the player's small house: cutaway view, furniture, shop, upgrade.
   Furniture sits on the same half-metre grid that walking uses.
   HOME, homeRect and inHome are in world.js; $, S, hint, finish and the grid are in game.js. */
const FURNITURE = {
  tidur: { n: 'Tikar tidur', e: 'Empuk sikit dari lantai', p: 0, w: 2, d: 4, make(g) { box(g, '#e6cf98', .95, .1, 1.9, 0, .05, 0); box(g, '#d9547f', .98, .06, 1.15, 0, .12, .36); box(g, '#ffd3dc', .98, .065, .14, 0, .122, -.2); box(g, '#fffaf0', .62, .13, .36, 0, .16, -.68); } },
  pelita: { n: 'Pelita', e: 'Lampu minyak', p: 0, w: 1, d: 1, make(g) { box(g, '#b87546', .38, .34, .38, 0, .17, 0); box(g, '#8d5533', .42, .05, .42, 0, .36, 0); cyl(g, '#c9973a', .07, .11, .1, 0, .43, 0, 10); mesh(ballG, glow, 0, .55, 0, g).scale.set(.08, .12, .08); cyl(g, '#c9973a', .03, .07, .06, 0, .69, 0, 8); } },
  tikar: { n: 'Tikar mengkuang', e: 'Anyaman tangan Mak Cik Senah', p: 15, w: 4, d: 3, rug: true, make(g) { box(g, '#e2bf6d', 1.95, .025, 1.45, 0, .012, 0); for (const [c, w, d] of [['#c9443f', 1.75, 1.25], ['#e2bf6d', 1.6, 1.1], ['#2f8f83', 1.35, .85], ['#f0d58f', 1.22, .72]]) box(g, c, w, .027 + (1.8 - w) * .008, d, 0, .014, 0); for (let i = 0; i < 5; i++) { const m = box(g, i % 2 ? '#2f8f83' : '#c9443f', .16, .04, .16, -.44 + i * .22, .02, 0); m.rotation.y = Math.PI / 4; } } },
  meja: { n: 'Meja rendah', e: 'Untuk teh dan keropok', p: 35, w: 3, d: 2, make(g) { box(g, '#b87546', 1.4, .08, .9, 0, .4, 0); box(g, '#cf8d58', 1.26, .03, .76, 0, .445, 0); for (const x of [-.6, .6]) for (const z of [-.36, .36]) box(g, '#8d5533', .09, .38, .09, x, .19, z); ball(g, '#fffaf0', .14, .12, .14, -.1, .56, -.05); cyl(g, '#4c8fc4', .05, .07, .05, -.1, .68, -.05, 8); const s = cyl(g, '#fffaf0', .02, .03, .16, .07, .58, -.05, 6); s.rotation.z = -.9; for (const [x, z] of [[.32, .16], [-.42, .2]]) { cyl(g, '#fffaf0', .09, .09, .02, x, .47, z, 12); cyl(g, '#d99352', .055, .045, .09, x, .52, z, 10); } } },
  kerusi: { n: 'Kerusi rotan', e: 'Kerusi raja kampung', p: 50, w: 2, d: 2, make(g) { cyl(g, '#d9a85c', .4, .34, .34, 0, .18, 0, 14); cyl(g, '#2f9e8f', .34, .34, .12, 0, .39, .02, 14); for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI, h = .42 + Math.sin(i / 8 * Math.PI) * .34; cyl(g, i % 2 ? '#e6bd76' : '#c8924a', .045, .045, h, Math.cos(a) * .4, .34 + h / 2, Math.sin(a) * .4, 6); ball(g, '#c8924a', .07, .07, .07, Math.cos(a) * .4, .34 + h, Math.sin(a) * .4, true); } } },
  kipas: { n: 'Kipas angin', e: 'Tiga kelajuan, satu je berfungsi', p: 40, w: 1, d: 1, make(g) { cyl(g, '#f3efe2', .2, .23, .06, 0, .03, 0, 16); cyl(g, '#c9ced0', .03, .03, .95, 0, .5, 0, 8); const c = cyl(g, '#4c8fc4', .08, .08, .16, 0, 1.05, -.05, 12); c.rotation.x = Math.PI / 2; mesh(new T.TorusGeometry(.27, .022, 6, 24), '#4c8fc4', 0, 1.05, .08, g); }, live(g) { const b = new T.Group(); b.position.set(0, 1.05, .07); for (let i = 0; i < 4; i++) { const m = mesh(ballLow, '#9fd0ea', Math.cos(i * 1.571) * .13, Math.sin(i * 1.571) * .13, 0, b); m.scale.set(.12, .06, .02); m.rotation.z = i * 1.571; } g.add(b); g.spin = b; } },
  radio: { n: 'Radio lama', e: 'Klik untuk dengar siaran', p: 45, w: 2, d: 1, make(g) { box(g, '#c98a56', .92, .5, .42, 0, .27, 0); box(g, '#8d5533', .96, .05, .46, 0, .53, 0); for (const x of [-.22, .22]) { box(g, '#e0a56c', .38, .36, .02, x, .27, .215); ball(g, '#f0c25a', .03, .03, .03, x * .3, .27, .235, true); } box(g, '#93402a', .62, .34, .24, 0, .73, 0); box(g, '#f0d9a8', .3, .24, .02, -.13, .73, .125); mesh(boxG(.2, .07, .02), glow, .17, .8, .125, g); for (const x of [.11, .23]) ball(g, '#f0c25a', .035, .035, .03, x, .67, .125, true); const a = cyl(g, '#c9ced0', .008, .008, .5, .33, 1.1, -.05, 4); a.rotation.z = -.35; } },
  tv: { n: 'TV lama', e: 'Dua saluran, satu semut', p: 80, w: 2, d: 1, make(g) { box(g, '#8d5533', .94, .38, .44, 0, .2, 0); box(g, '#b87546', .4, .26, .02, -.22, .2, .225); box(g, '#b87546', .4, .26, .02, .22, .2, .225); box(g, '#d98a3c', .8, .56, .4, 0, .68, 0); box(g, '#33404a', .54, .42, .02, -.08, .69, .205); box(g, '#7fb4c4', .48, .36, .02, -.08, .69, .212); for (const y of [.8, .68]) ball(g, '#fff3d6', .035, .035, .03, .29, y, .21, true); for (const k of [-1, 1]) { const a = cyl(g, '#c9ced0', .008, .008, .5, k * .13, 1.18, 0, 4); a.rotation.z = -k * .5; } } },
  almari: { n: 'Almari', e: 'Muat sebelas periuk', p: 70, w: 3, d: 1, make(g) { box(g, '#9c5f38', 1.42, 1.75, .42, 0, .92, 0); box(g, '#7d4a2b', 1.48, .1, .47, 0, 1.82, 0); for (const x of [-.35, .35]) { box(g, '#bf7d4c', .62, 1.5, .03, x, .95, .215); box(g, '#d39a68', .44, .6, .02, x, 1.28, .235); box(g, '#d39a68', .44, .52, .02, x, .58, .235); ball(g, '#f0c25a', .035, .035, .035, x * .22, .95, .25, true); } box(g, '#c9443f', .5, .18, .32, -.35, 1.96, 0); box(g, '#e2bf6d', .42, .26, .3, .3, 2, 0); } },
  katil: { n: 'Katil kayu', e: 'Katil pengantin', p: 90, w: 3, d: 4, make(g) { box(g, '#9c5f38', 1.44, .26, 1.94, 0, .2, 0); box(g, '#7d4a2b', 1.48, .95, .1, 0, .5, -.94); for (let i = 0; i < 5; i++) box(g, '#c98a56', .12, .5, .03, -.5 + i * .25, .66, -.88); box(g, '#fffaf0', 1.34, .16, 1.8, 0, .4, .04); box(g, '#2f8f83', 1.38, .08, 1.15, 0, .47, .36); box(g, '#f4d58d', 1.38, .085, .16, 0, .472, -.2); for (const x of [-.33, .33]) box(g, '#ffd3dc', .52, .13, .34, x, .54, -.62); } },
  pasu: { n: 'Pasu bunga raya', e: 'Bunga kebangsaan, bersaiz comel', p: 18, w: 1, d: 1, make(g) { cyl(g, '#c5573a', .2, .14, .32, 0, .16, 0, 12); cyl(g, '#d9704f', .22, .22, .06, 0, .32, 0, 12); for (const [x, y, z, r] of [[0, .58, 0, .24], [.13, .48, .1, .16], [-.13, .5, -.05, .17]]) ball(g, '#4f9a44', r, r, r, x, y, z, true); for (const [x, y, z] of [[.05, .8, .06], [.2, .6, .16], [-.18, .66, .1], [.02, .56, .24]]) { ball(g, '#e5352f', .075, .05, .075, x, y, z, true); ball(g, '#ffd84d', .022, .05, .022, x, y + .05, z, true); } } },
  kusyen: { n: 'Kusyen Oyen', e: 'Oyen tidur kat sini', p: 20, w: 2, d: 2, make(g) { ball(g, '#4c8fc4', .47, .12, .47, 0, .1, 0); ball(g, '#a9d4ee', .34, .09, .34, 0, .15, 0); } }
};

const House = {
  arranging: false, held: null, before: null, undos: [], items: new Map(), inside: false,

  /* ---------- Building ---------- */
  build() {
    for (const m of this.parts || []) { scene.remove(m); m.geometry.dispose(); }
    const { x0, x1, z0, z1 } = homeRect(), up = HOME.step > 1, W = x1 - x0, D = z1 - z0, F = HOME.floor, X = HOME.x, Z = (z0 + z1) / 2, h = 2.1, sill = .32;
    const wall = up ? '#cf8d58' : '#a58468', line = up ? '#b5733f' : '#8c6c53', post = up ? '#8d5533' : '#6f5543', trim = up ? '#fff3d6' : '#d6c6a6', shut = up ? '#3fa39b' : '#7d9a8c';
    const body = new T.Group(), top = new T.Group(), wall_ = { N: new T.Group(), S: new T.Group(), E: new T.Group(), W: new T.Group() }; for (const g of [body, top, ...Object.values(wall_)]) g.position.set(X, F, Z);
    // Short stilts, floorboards
    for (const x of [-W / 2 + .2, 0, W / 2 - .2]) for (const z of [-D / 2 + .2, D / 2 - .2]) { box(body, '#cfc7b8', .4, .16, .4, x, -F + .08, z); box(body, post, .2, F, .2, x, -F / 2, z); }
    box(body, post, W + .3, .14, D + .3, 0, -.08, 0);
    for (let i = 0; i < W * 2; i++) box(body, up ? ['#d9a06a', '#cf945e'][i % 2] : ['#b08f70', '#a48365', '#b99a7b'][i % 3], .49, .03, D, -W / 2 + .25 + i * .5, -.013, 0);
    // One wall panel: length L, from y0 to y1, along x (or z when turned)
    const panel = (g, L, y0, y1, x, z, turn) => {
      const p = new T.Group(); p.position.set(x, 0, z); if (turn) p.rotation.y = Math.PI / 2; g.add(p); box(p, wall, L, y1 - y0, .14, 0, (y0 + y1) / 2, 0);
      for (let i = 1; i < L / .4 - .3; i++) for (const s of [-1, 1]) box(p, line, .03, y1 - y0, .02, -L / 2 + i * .4, (y0 + y1) / 2, s * .075); return p;
    };
    const window_ = (g, x, z, turn, s = 1) => { const p = new T.Group(); p.position.set(x, 1.2, z); p.rotation.y = turn ? Math.PI / 2 : 0; g.add(p); box(p, trim, 1.05, 1, .19, 0, 0, 0); mesh(boxG(.86, .8, .21), glow, 0, 0, 0, p); box(p, trim, .06, .82, .23, 0, 0, 0); for (const k of [-1, 1]) box(p, shut, .4, .92, .05, k * .75, 0, s * .1); };
    // Each wall has a low sill that always shows and an upper part that hides when it faces the camera
    const side = W / 2 - .5, wx = W / 2 + .07, wz = D / 2 + .07, cap = box;
    for (const [g, a, b] of [[null, -.05, sill], [wall_, sill, h]]) {
      const G = k => g ? g[k] : body, t = g ? h : sill + .01;
      panel(G('N'), W + .28, a, b, 0, -wz); panel(G('W'), D, a, b, -wx, 0, true); panel(G('E'), D, a, b, wx, 0, true); for (const s of [-1, 1]) panel(G('S'), side + .14, a, b, s * (.5 + side / 2 + .07), wz);
      cap(G('N'), trim, W + .3, .06, .18, 0, t, -wz); cap(G('W'), trim, .18, .06, D + .1, -wx, t, 0); cap(G('E'), trim, .18, .06, D + .1, wx, t, 0); for (const s of [-1, 1]) cap(G('S'), trim, side + .14, .05, .18, s * (.5 + side / 2 + .07), t, wz);
    }
    const { N, S: So, E, W: We } = wall_; window_(N, up ? -1.4 : 0, -wz, false, -1); if (up) window_(N, 1.4, -wz, false, -1); window_(We, -wx, 0, true, -1); window_(E, wx, 0, true); for (const s of [-1, 1]) window_(So, s * (.5 + side / 2), wz, false);
    box(So, trim, 1.16, .1, .2, 0, h - .1, wz); for (const s of [-1, 1]) box(So, trim, .1, h, .2, s * .53, h / 2, wz); box(So, shut, .94, h - .15, .08, 0, h / 2 - .08, D / 2 + .05); ball(So, '#f0c25a', .05, .05, .05, .32, .95, D / 2 + .12, true);
    for (const x of [-1, 1]) { box(N, post, .2, h, .2, x * wx, h / 2, -wz); box(So, post, .2, h, .2, x * wx, h / 2, wz); }
    for (let i = 0; i < 3; i++) box(body, up ? ['#e5484d', '#f4b73f', '#2f9e8f'][i] : '#8c6c53', 1.2, F - i * .17, .36, 0, -F + (F - i * .17) / 2, D / 2 + .32 + i * .36);
    // Roof: patched and rusty at first, new zinc after the upgrade
    const r = roof(top, W + 1.1, D + 1.2, up ? 1.9 : 1.5, up ? '#6fae93' : '#9a8478', h + .05, 0, 0, up ? '#fff3d6' : '#c4b294');
    if (!up) { const ang = Math.atan2(1.5, (D + 1.2) / 2); for (const [x, t, c, w] of [[-1.2, .35, '#c9743f', .9], [.9, .62, '#6d8c94', 1.1], [1.6, .25, '#b8a184', .6]]) { const m = box(r, c, w, .06, .7, x, 1.5 * (1 - t) + .12, (D + 1.2) / 2 * t); m.rotation.x = ang; m.rotation.y = .06; } }
    const mk = () => new T.MeshLambertMaterial({ vertexColors: true }); const old = this.covers_; this.covers_ = [['roof', top, null], ['N', wall_.N, [0, -1]], ['S', wall_.S, [0, 1]], ['E', wall_.E, [1, 0]], ['W', wall_.W, [-1, 0]]].map(([id, g, n], i) => ({ id, n, k: old ? old[i].k : 1, meshes: bake(g, scene, mk()) }));
    this.parts = [...this.covers_.flatMap(c => c.meshes), ...bake(body, scene, mk())];
    // Arranging grid
    if (this.grid) scene.remove(this.grid); const l = []; for (let x = x0; x <= x1; x += .5) l.push(x, 0, z0, x, 0, z1); for (let z = z0; z <= z1; z += .5) l.push(x0, 0, z, x1, 0, z);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(l, 3)); this.grid = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5 })); this.grid.position.y = F + .02; this.grid.visible = this.arranging; scene.add(this.grid);
    this.covers_.forEach(c => this.fade(c));
  },
  fade({ k, meshes }) {
    for (const m of meshes) { const solid = m.material !== glow; m.visible = solid ? k > .02 : k > .6; m.castShadow = solid && k > .5; if (solid && m.material.transparent !== k < .98) { m.material.transparent = k < .98; m.material.needsUpdate = true; } if (solid) m.material.opacity = k; }
  },

  /* ---------- Grid ---------- */
  room() { const r = homeRect(), c = v => Math.round((v + 40) * 2), d = v => Math.round((v + 27.5) * 2); return { x0: c(r.x0), x1: c(r.x1), z0: d(r.z0), z1: d(r.z1) }; },
  size(f) { const t = FURNITURE[f.t]; return f.r % 2 ? [t.d, t.w] : [t.w, t.d]; },
  covers(f, x, z) { const [w, d] = this.size(f); return x >= f.x && x < f.x + w && z >= f.z && z < f.z + d; },
  // 1 open, 0 blocked, undefined when the cell is not part of the house
  cell(x, z) {
    const r = this.room(); if (HOME.gone) return x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1 ? 0 : undefined; if (x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1) return S.furn.some(f => f.on && !FURNITURE[f.t].rug && this.covers(f, x, z)) ? 0 : 1;
    if ((x === 60 || x === 61) && z >= r.z1 && z < r.z1 + 3) return 1; if (x >= r.x0 - 1 && x <= r.x1 && z >= r.z0 - 1 && z <= r.z1) return 0;
  },
  fits(f) {
    const r = this.room(), [w, d] = this.size(f), rug = !!FURNITURE[f.t].rug; if (f.x < r.x0 || f.z < r.z0 || f.x + w > r.x1 || f.z + d > r.z1) return false;
    if (!rug && (this.covers(f, 60, r.z1 - 1) || this.covers(f, 61, r.z1 - 1))) return false; // keep the doorway clear
    return !S.furn.some(o => { if (o === f || !o.on || !!FURNITURE[o.t].rug !== rug) return false; const [a, b] = this.size(o); return f.x < o.x + a && f.x + w > o.x && f.z < o.z + b && f.z + d > o.z; });
  },
  spot(f) { const r = this.room(), was = [f.x, f.z]; for (let z = r.z0; z < r.z1; z++) for (let x = r.x0; x < r.x1; x++) { f.x = x; f.z = z; if (this.fits(f)) return true; } [f.x, f.z] = was; if (f.x == null) { f.x = r.x0; f.z = r.z0; } return false; },

  /* ---------- Furniture models ---------- */
  model(t) { const g = new T.Group(), raw = new T.Group(); FURNITURE[t].make(raw); g.meshes = bake(raw, g, new T.MeshLambertMaterial({ vertexColors: true })); FURNITURE[t].live?.(g); return g; },
  sync() {
    for (const f of S.furn) {
      let g = this.items.get(f.id); if (!g) { this.items.set(f.id, g = this.model(f.t)); g.fid = f.id; scene.add(g); } const held = f === this.held; g.visible = f.on || held; if (f.x == null) { g.visible = false; continue; }
      const [w, d] = this.size(f); g.position.set(-40 + (f.x + w / 2) / 2, HOME.floor + (held ? .16 : .003), -27.5 + (f.z + d / 2) / 2); g.rotation.y = -f.r * Math.PI / 2; const ok = !held || this.fits(f);
      for (const m of g.meshes) if (m.material !== glow) m.material.emissive?.set(!held ? '#000000' : ok ? '#1c4a14' : '#6a1010');
    }
    const h = this.held; this.tile.visible = !!h; if (h) { const [w, d] = this.size(h), g = this.items.get(h.id); this.tile.position.set(g.position.x, HOME.floor + .035, g.position.z); this.tile.scale.set(w / 2, 1, d / 2); this.tile.material.color.set(this.fits(h) ? '#5fce3a' : '#e5352f'); }
  },
  thumbs() { // pictures for the shop, drawn from the real models
    if (this.pics) return this.pics; this.pics = {}; const s = new T.Scene(), c = new T.PerspectiveCamera(24, 1, .1, 30), n = 176, rt = new T.WebGLRenderTarget(n, n, { samples: 4 }), px = new Uint8Array(n * n * 4), k = document.createElement('canvas'); k.width = k.height = n; const q = k.getContext('2d');
    const l = new T.DirectionalLight('#fff4dc', 2.6); l.position.set(2, 4, 3); s.add(l, new T.HemisphereLight('#eaf2ff', '#c9b48a', 1.7)); const gam = Array.from({ length: 256 }, (_, i) => Math.round(255 * (i / 255 <= .0031308 ? i / 255 * 12.92 : 1.055 * (i / 255) ** (1 / 2.4) - .055))), bg = scene.background, col = new T.Color(); renderer.getClearColor(col); const al = renderer.getClearAlpha(); renderer.setClearColor(0, 0);
    const list = [...Object.keys(FURNITURE).map(t => [t, () => this.model(t)]), ...Object.keys(CROPS).map(c => [c, () => Garden.proto[c][2].clone()])], hz = hole.value.z; hole.value.z = 0;
    for (const [t, make] of list) {
      const g = make(); s.add(g); const b = new T.Box3().setFromObject(g), v = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()).length() / 2; c.position.set(.5, .75, 1).normalize().multiplyScalar(r / Math.sin(.2)).add(v); c.lookAt(v); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(s, c); renderer.readRenderTargetPixels(rt, 0, 0, n, n, px); const im = q.createImageData(n, n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, o = ((n - 1 - y) * n + x) * 4; for (let j = 0; j < 3; j++) im.data[o + j] = gam[px[i + j]]; im.data[o + 3] = px[i + 3]; } q.putImageData(im, 0, 0); this.pics[t] = k.toDataURL(); s.remove(g);
    }
    hole.value.z = hz; renderer.setRenderTarget(null); renderer.setClearColor(col, al); scene.background = bg; rt.dispose(); return this.pics;
  },

  /* ---------- Arranging ---------- */
  arrange(on) {
    if (on === this.arranging) return; if (on && !this.inside) return this.goHome(() => this.arrange(true)); this.arranging = on; this.undos = []; this.grid.visible = on; document.body.classList.toggle('arrange', on); closePanels(); path = []; marker.visible = false;
    if (on) { hint('Klik perabot untuk angkat, lepas tu klik tempat baru.'); this.tray(); } else { if (this.held && this.fits(this.held)) this.commit(); this.drop(); hint(''); const p = player.g.position, c = cellOf(p.x, p.z); if (!reach[c]) { const [x, z] = centre(nearest(p.x, p.z, reach)); p.x = x; p.z = z; } }
  },
  snap() { return S.furn.map(f => [f.id, f.x, f.z, f.r, f.on]); },
  restore(s) { for (const [id, x, z, r, on] of s) Object.assign(S.furn.find(f => f.id === id), { x, z, r, on }); },
  drop() { if (!this.held) return; const b = this.before; this.held = null; this.restore(b); this.changed(); },
  changed() { refreshGrid(); this.sync(); this.tray(); },
  hold(f) { this.drop(); this.before = this.snap(); this.held = f; if (!f.on) this.spot(f); f.on = false; hint('Klik tempat nak letak. Hijau muat, merah tak muat.'); this.changed(); note(420, 560, .1, .1, 'triangle'); },
  commit() { this.held.on = true; this.undos.push(this.before); this.held = null; this.changed(); hint(''); note(300, 200, .12, .2, 'triangle'); },
  store() { const f = this.held; if (!f) return; this.undos.push(this.before); f.on = false; this.held = null; this.changed(); hint('Dah simpan. Boleh letak balik bila-bila masa.'); },
  rotate() { const f = this.held; if (!f) return hint('Angkat perabot dulu, baru boleh pusing.'); f.r = (f.r + 1) % 4; this.keep(f); this.sync(); note(500, 500, .05, .08, 'triangle'); },
  undo() { if (this.held) return this.drop(); const s = this.undos.pop(); if (s) { this.restore(s); this.changed(); } },
  keep(f) { const r = this.room(), [w, d] = this.size(f); f.x = clamp(f.x, r.x0, r.x1 - w); f.z = clamp(f.z, r.z0, r.z1 - d); },
  aim(e) { ray.setFromCamera(tmp.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2, 0), camera); },
  move(e) { const f = this.held; if (!f) return; this.aim(e); this.plane.constant = -HOME.floor; if (!ray.ray.intersectPlane(this.plane, hit)) return; const [w, d] = this.size(f); f.x = Math.round((hit.x + 40) * 2 - w / 2); f.z = Math.round((hit.z + 27.5) * 2 - d / 2); this.keep(f); this.sync(); },
  tap(e) {
    if (this.held) { this.move(e); return this.fits(this.held) ? this.commit() : hint('Tak muat kat situ. Cuba tempat lain, atau pusingkan.'); }
    this.aim(e); const h = ray.intersectObjects([...this.items.values()].filter(g => g.visible), true)[0]; if (!h) return; let g = h.object; while (g.fid == null) g = g.parent; this.hold(S.furn.find(f => f.id === g.fid));
  },
  tray() {
    if (!this.arranging) return; const n = {}; for (const f of S.furn) if (!f.on && f !== this.held) (n[f.t] ||= []).push(f.id); const pics = this.thumbs();
    $('stored').innerHTML = Object.entries(n).map(([t, a]) => `<button data-id="${a[0]}"><img src="${pics[t]}" alt="">${FURNITURE[t].n}${a.length > 1 ? ` (${a.length})` : ''}</button>`).join('') || '<p>Stor kosong. Beli perabot, atau klik perabot dalam bilik.</p>';
    for (const [id, on] of [['aRotate', this.held], ['aStore', this.held], ['aUndo', this.held || this.undos.length]]) $(id).disabled = !on;
  },

  /* ---------- Shop and upgrade ---------- */
  tab: 'furniture',
  shop(tab = 'furniture') {
    this.tab = tab; closePanels(); hint(''); for (const [id, k] of [['tFurn', 'furniture'], ['tSeeds', 'seeds']]) $(id).setAttribute('aria-pressed', k === tab); const pics = this.thumbs(); $('shop').hidden = false;
    $('purse').textContent = `Duit kau RM ${S.money}`; $('bought').textContent = '';
    if (tab === 'seeds') { $('shop').querySelector('ul').innerHTML = Object.entries(CROPS).map(([k, c]) => `<li><img src="${pics[k]}" alt=""><b>${c.n}</b><small>Kau ada ${S.seeds[k] || 0} benih</small><small>Masak dalam ${c.secs} saat, jual RM ${c.yield * c.sell}</small><button class="buy" data-s="${k}" ${c.seed > S.money ? 'disabled' : ''}>1 benih, RM ${c.seed}</button></li>`).join(''); return; }
    $('shop').querySelector('ul').innerHTML = Object.entries(FURNITURE).filter(([, f]) => f.p).map(([t, f]) => { const own = S.furn.filter(o => o.t === t).length; return `<li><img src="${pics[t]}" alt=""><b>${f.n}</b><small>${f.e}${own ? `. Kau ada ${own}` : ''}</small><button class="buy" data-t="${t}" ${f.p > S.money ? 'disabled' : ''}>RM ${f.p}</button></li>`; }).join('');
  },
  buy(t) { const p = FURNITURE[t].p; if (p > S.money) return; S.money -= p; S.furn.push({ id: 1 + Math.max(0, ...S.furn.map(f => f.id)), t, x: null, z: null, r: 0, on: false }); finish('buy'); tune([660, 880]); this.sync(); const y = $('shop').querySelector('.panel-scroll')?.scrollTop; this.shop(); if (y) $('shop').scrollTop = y; $('shop').querySelector(`[data-t=${t}]`).focus({ preventScroll: true }); $('bought').textContent = `${FURNITURE[t].n} dah ada dalam stor.`; this.tray(); this.bar(); },
  buySeed(k) { const c = CROPS[k]; if (c.seed > S.money) return; S.money -= c.seed; S.seeds[k] = (S.seeds[k] || 0) + 1; note(660, 880, .1, .12, 'triangle'); this.shop('seeds'); $('shop').querySelector(`[data-s=${k}]`).focus({ preventScroll: true }); $('bought').textContent = `Sekarang kau ada ${S.seeds[k]} benih ${c.n.toLowerCase()}.`; Garden.bar(); },
  cost: 180,
  upgrade() {
    if (HOME.step > 1 || S.money < this.cost) return; S.money -= this.cost; S.step = HOME.step = 2; this.build(); for (const c of flock) if (inHome(c.g.position.x, c.g.position.z, .5)) { c.g.position.x = homeRect().x1 + .8 + Math.random(); c.wait = 1; } refreshGrid(); this.sync(); this.bar(); for (let i = 0; i < 6; i++) note(190, 120, .07, .25, 'square', i * .14); setTimeout(() => tune([523, 659, 784, 1047]), 900); hint('Bumbung baru, bilik lagi luas, dan tak bocor dah! Serambi dan dapur menyusul nanti.'); hintT = 9;
  },
  bar() { const b = $('hUp'); b.hidden = HOME.step > 1; b.textContent = `Naik taraf, RM ${this.cost}`; b.disabled = S.money < this.cost; },
  goHome(then) { if (HOME.gone) return walkTo(HOME.x, 9.4, () => Story.rubble()); if (this.inside) return then?.(); walkTo(HOME.x, homeRect().z1 - 1.1, () => { then?.(); }); },

  /* ---------- Every frame ---------- */
  update(dt, t) {
    if (HOME.gone) { if (this.inside) { this.inside = false; document.body.classList.remove('home'); } rainM.uniforms.uBox.value.set(0, 0, 0, 0); return; }
    const p = player.g.position, r = homeRect(), was = this.inside; this.inside = inHome(p.x, p.z);
    if (was !== this.inside) { document.body.classList.toggle('home', this.inside); if (this.inside) { finish('home'); this.bar(); if (!this.arranging) hint('Rumah kau. Susun perabot, dengar radio, atau klik tilam untuk tidur.'); } else if (this.arranging) this.arrange(false); }
    // Outside, thin the house when it stands between the camera and the player. Inside, hide the roof and the walls facing the camera.
    const sx = Math.sin(view.yaw), cz = Math.cos(view.yaw), dx = p.x - HOME.x, dz = p.z - (r.z0 + r.z1) / 2, deep = -(dx * sx + dz * cz), behind = deep > 1.8 && deep < 7 && Math.abs(dx * cz - dz * sx) < 3.6;
    for (const c of this.covers_) { const to = this.inside ? c.n && c.n[0] * sx + c.n[1] * cz < .12 ? 1 : 0 : behind ? .35 : 1; if (c.k !== to) { c.k = lerp(c.k, to, Math.min(1, dt * 9)); if (Math.abs(c.k - to) < .012) c.k = to; this.fade(c); } }
    for (const g of this.items.values()) if (g.spin) g.spin.rotation.z += dt * 14;
    const leak = HOME.step === 1 && W.rain > .4 && this.inside; this.drips.forEach((d, i) => { d.visible = leak; const f = (t * 1.1 + i * .37) % 1; d.position.set(HOME.x + [-.9, 1.1, .3][i], HOME.floor + 2.4 * (1 - f * f), r.z1 - [2.4, 1.6, 3.1][i]); });
    rainM.uniforms.uBox.value.set(...(this.covers_[0].k < .9 && this.inside ? [r.x0, r.z0, r.x1, r.z1] : [0, 0, 0, 0]));
  },
  init() {
    HOME.step = S.step; this.plane = new T.Plane(new T.Vector3(0, 1, 0), 0); const tg = new T.PlaneGeometry(1, 1); tg.rotateX(-Math.PI / 2); this.tile = new T.Mesh(tg, new T.MeshBasicMaterial({ transparent: true, opacity: .55, depthWrite: false })); this.tile.visible = false; scene.add(this.tile);
    this.drips = [0, 1, 2].map(() => { const m = mesh(ballLow, new T.MeshBasicMaterial({ color: '#c9ecff' }), 0, 0, 0, scene); m.scale.set(.04, .11, .04); m.visible = false; return m; }); this.build(); this.sync();
    $('view').addEventListener('pointermove', e => { if (this.arranging) this.move(e); });
    $('hArrange').onclick = () => this.arrange(true); $('hBuy').onclick = $('aBuy').onclick = () => { this.drop(); this.shop(); }; $('hUp').onclick = () => this.upgrade();
    $('aRotate').onclick = () => this.rotate(); $('aStore').onclick = () => this.store(); $('aUndo').onclick = () => this.undo(); $('aDone').onclick = () => this.arrange(false);
    $('stored').onclick = e => { const b = e.target.closest('button'); if (b) this.hold(S.furn.find(f => f.id === +b.dataset.id)); };
    $('tFurn').onclick = () => this.shop('furniture'); $('tSeeds').onclick = () => this.shop('seeds');
    $('shop').querySelector('header button').onclick = () => { $('shop').hidden = true; if (!this.inside && this.tab === 'furniture' && S.done.buy) hint('Barang kau dah dihantar ke rumah, dalam stor.'); }; $('shop').querySelector('ul').onclick = e => { const d = e.target.closest('.buy')?.dataset; if (d?.t) this.buy(d.t); if (d?.s) this.buySeed(d.s); };
    addEventListener('keydown', e => { if (this.arranging && (e.key === 'r' || e.key === 'R')) this.rotate(); });
  }
};
