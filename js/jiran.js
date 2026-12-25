/* Kampungku - the neighbours' houses. Loaded before world.js, which calls Jiran.paint() for the yards
   and Jiran.build() for the houses. Each is merged into the scenery, so they cost very little to draw.
   x,z centre · w,d walls · hs stilt height · hw wall height · rh roof height · sd verandah depth · dx door offset */
const RUMAH = [
  { id: 'senah', nama: 'Rumah Mak Cik Senah', x: 19.6, z: -16.2, r: -.06, w: 5.4, d: 3.8, hs: .9, hw: 2.1, rh: 1.8, sd: 1.5, dx: 1.1, wall: '#f2d489', trim: '#fff6df', leaf: '#d9587f', roof: 'zink', rc: '#b8473c', dapur: [-4, -.5, 2.6, 2.8], extra: ['pasu', 'ampaian', 'tempayan'],
    kata: 'Tok tok tok. Senyap. Mak Cik Senah kat warung, tapi bau sambal dia tinggal jaga rumah.' },
  { id: 'aiman', nama: 'Rumah Aiman', x: 19.4, z: 14.6, r: .05, w: 4.8, d: 4, hs: .35, hw: 2.3, rh: 1.4, sd: 1.5, dx: -1, wall: '#a9d3cf', trim: '#ffffff', leaf: '#3b6ea8', roof: 'zink', rc: '#7d8f98', batu: true, extra: ['kereta', 'piring'],
    kata: 'Mak Aiman jerit dari dapur: “Aiman takde! Kalau jumpa dia, suruh balik mandi!”' },
  { id: 'pak', nama: 'Rumah Pak Man', x: 4.6, z: 16.6, r: .08, w: 4.4, d: 3.4, hs: .8, hw: 1.95, rh: 1.9, sd: 1.3, dx: .9, wall: '#a5683e', trim: '#e8cf9a', leaf: '#7a4d2f', roof: 'atap', rc: '#b98b4c', extra: ['sangkar', 'kayu', 'pangkin'],
    kata: 'Ada nota kat pintu: “Aku kat kebun. Kalau nak bayar hutang, selit bawah pasu. Kalau nak pinjam, aku pindah doh.”' },
  { id: 'din', nama: 'Rumah Mak Din', x: -18.6, z: 16.6, r: -.07, w: 4.6, d: 3.4, hs: .7, hw: 1.95, rh: 1.5, sd: 1.2, dx: -.9, wall: '#ecd9a6', trim: '#fff6df', leaf: '#8a5fb0', roof: 'zink', rc: '#5d8f74', karat: true, extra: ['pasu', 'pasu2', 'tempayan'],
    kata: 'Mak Din jengah dari tingkap: “Ada nampak anak aku tak? Malam hilang, siang tidur macam batu.”' },
  { id: 'cikgu', nama: 'Rumah Cikgu Rosnah', x: -31, z: .6, r: .06, w: 6.6, d: 4.4, hs: 1.15, hw: 2.3, rh: 2, sd: 1.8, dx: 0, wall: '#fbf3df', trim: '#ffffff', leaf: '#2f8f83', roof: 'limas', rc: '#c9603f', dapur: [4.6, -.8, 2.4, 2.8], extra: ['pasu', 'pasu2', 'kereta2'],
    kata: 'Cikgu Rosnah jengah dari tingkap: “Kerja rumah tahun 2009 kamu tu, bila nak hantar?”' },
  { id: 'wak', nama: 'Rumah Wak Jali', x: -28.6, z: -14.2, r: -.1, w: 3.8, d: 3.2, hs: 1.5, hw: 1.8, rh: 1.8, sd: 1.2, dx: .6, wall: '#8d5f3e', trim: '#c98a56', leaf: '#5b3a28', roof: 'atap', rc: '#a47a45', extra: ['kayu', 'buaian', 'sangkar'],
    kata: 'Dengkur Wak Jali kuat sampai bergegar atap nipah. Tak payah ketuk la.' }
];
const Jiran = {
  list: RUMAH, // where a visitor stands: at the foot of the stairs
  door: o => { const n = Math.max(2, Math.round(o.hs / .24)), z = o.d / 2 + o.sd + n * .3 + .55, c = Math.cos(o.r), s = Math.sin(o.r); return [o.x + o.dx * c + z * s, o.z - o.dx * s + z * c]; },
  paths: [ // sandy footpaths that join the houses to the lanes
    [[[14.4, -9.4], [14.6, -11.8], [18, -12.6], [20.6, -12.1]], 1.1], [[[23.2, -3], [22.4, 5], [23, 12], [21.8, 18.6], [18.4, 18.8]], 1.1],
    [[[-3.4, 15], [-1, 19.2], [5.6, 20.2]], 1.1], [[[-3.2, 17], [-9, 19.6], [-19.6, 19.9]], 1.1],
    [[[-17, -3], [-21, -1.8], [-24.6, 1], [-26.4, 5], [-31, 5.2]], 1.2], [[[-21, -1.8], [-24.8, -3.4], [-25.6, -8], [-28, -10]], 1.1]
  ],
  paint(k, X, s) { k.fillStyle = '#dfc083'; for (const o of RUMAH) { k.beginPath(); k.ellipse(X(o.x), X(o.z + o.sd / 2 + .3), (o.w / 2 + 1.3) * s, (o.d / 2 + o.sd / 2 + 1.5) * s, 0, 0, 7); k.fill(); if (o.dapur) { k.beginPath(); k.ellipse(X(o.x + o.dapur[0]), X(o.z + o.dapur[1]), (o.dapur[2] / 2 + .8) * s, (o.dapur[3] / 2 + .8) * s, 0, 0, 7); k.fill(); } } },
  hit(r) { let best = null, bd = 1e9; const v = new T.Vector3(); for (const o of RUMAH) if (r.intersectBox(o.box, v)) { const d = v.distanceToSquared(r.origin); if (d < bd) { bd = d; best = o; } } return best; },
  visit(o) { const [x, z] = this.door(o); walkTo(x, z, () => { faceTo = Math.atan2(o.x - x, o.z - z); note(190, 150, .07, .3, 'square'); note(190, 150, .07, .3, 'square', .18); note(190, 150, .07, .3, 'square', .36); hint(S.hour < 6 || S.hour > 22.5 ? 'Gelap gelita. Ketuk rumah orang waktu ni, silap-silap kena simbah air.' : o.id === 'senah' && (S.wed === 'sini' || S.wed && S.tapak === 'rumah') ? `Anak sedara Mak Cik Senah jenguk. “Mak Cik dah pindah rumah ${S.tapak === 'rumah' ? 'Tok' : '{nama}'} la! Periuk pun dah angkut sekali!”` : o.kata); }); },
  build() { for (const o of RUMAH) this.house(o); },

  /* ---------- Parts ---------- */
  dim: (c, k = .74) => '#' + new T.Color(c).multiplyScalar(k).getHexString(),
  window(p, x, y, z, ry, c, leaf) { // carved panel on top, glowing pane, two open leaves
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); box(g, c, 1.12, 1.3, .08, 0, 0, 0); mesh(boxG(.9, .8, .06), glow, 0, -.12, .03, g);
    for (let i = 0; i < 4; i++) box(g, this.dim(leaf, .9), .14, .2, .04, -.33 + i * .22, .45, .04); box(g, c, .06, .8, .05, 0, -.12, .06);
    for (const s of [1, -1]) { const m = box(g, leaf, .44, .84, .05, s * .72, -.12, .16); m.rotation.y = -s * .75; }
  },
  planks(p, o, w, d, y, h) { // upright boards on all four sides, with corner posts and rails
    const c = this.dim(o.wall, .86); for (const s of [1, -1]) { for (let i = 1, n = Math.round(w / .55); i < n; i++) box(p, c, .035, h, .03, -w / 2 + i * w / n, y, s * (d / 2 + .005)); for (let i = 1, n = Math.round(d / .55); i < n; i++) box(p, c, .03, h, .035, s * (w / 2 + .005), y, -d / 2 + i * d / n); for (const t of [1, -1]) box(p, o.trim, .15, h, .15, s * w / 2, y, t * d / 2); }
    box(p, o.trim, w + .14, .12, d + .14, 0, y + h / 2 - .06, 0); box(p, o.trim, w + .14, .1, d + .14, 0, y - h / 2 + .05, 0);
  },
  tiers(p, w, d, h, y, c, n, x = 0, z = 0) { // hipped roof in overlapping rows: tiles or nipah thatch
    const rid = Math.max(.3, w - d), P = [], at = k => [lerp(w, rid, k) / 2, lerp(d, .16, k) / 2, y + h * k], C = [c, this.dim(c, .86)];
    for (let i = 0; i < n; i++) { const [a, b, yy] = at(i / n), [e, f] = at((i + 1) / n), t = h / n + .07, s = new T.BufferGeometry(), q = [], face = (A, B, D, E) => q.push(...A, ...B, ...D, ...A, ...D, ...E); const l = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b]], u = [[-e, t, f], [e, t, f], [e, t, -f], [-e, t, -f]], lo = l.map(v => [v[0], -.08, v[2]]); for (let j = 0; j < 4; j++) { const m = (j + 1) % 4; face(l[j], l[m], u[m], u[j]); face(lo[j], lo[m], l[m], l[j]); } face(u[0], u[1], u[2], u[3]); s.setAttribute('position', new T.Float32BufferAttribute(q, 3)); s.computeVertexNormals(); mesh(s, C[i % 2], x, yy, z, p); }
    box(p, this.dim(c, .7), rid + .3, .16, .26, x, y + h + .06, z);
  },
  shed(p, c, w, len, x, y, z, tilt) { const g = new T.Group(); g.position.set(x, y, z); g.rotation.x = tilt; p.add(g); box(g, c, w, .1, len, 0, 0, 0); const k = this.dim(c), n = Math.round(w / .55); for (let i = 0; i <= n; i++) box(g, k, .07, .06, len, -w / 2 + .05 + i * (w - .1) / n, .07, 0); return g; },
  roofs(p, o, w, d, y, h, x = 0, z = 0) {
    if (o.roof === 'zink') { const g = roof(p, w + 1.1, d + 1.3, h, o.rc, y, z, x, o.trim); if (o.karat) for (const [a, b, s, c] of [[-1.2, .9, 1, '#b5653a'], [.9, 1.3, 1, '#6f7f86'], [.2, .8, -1, '#b5653a']]) { const m = box(g, c, .9, .05, .9, a, h * (1 - b / (d / 2 + .65)) + .16, s * b); m.rotation.x = s * Math.atan2(h, (d + 1.3) / 2); } }
    else this.tiers(p, w + 1.2, d + 1.4, h, y, o.rc, o.roof === 'atap' ? 6 : 8, x, z);
  },

  /* ---------- One house ---------- */
  house(o) {
    const g = group(o.x, o.z, o.r), { w, d, hs, hw, sd, dx } = o, top = hs + hw, post = o.batu ? '#cfc8b8' : '#7d5236', F = d / 2, deck = '#b07a4c';
    const legs = (x0, x1, z0, z1) => { const nx = Math.max(1, Math.round((x1 - x0) / 2)), nz = Math.max(1, Math.round((z1 - z0) / 1.9)); for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = lerp(x0, x1, i / nx), z = lerp(z0, z1, j / nz); box(g, post, .17, hs + .7, .17, x, hs / 2 - .35, z); if (hs > .5) box(g, '#d5d0c2', .36, .24, .36, x, .06, z); } };
    if (o.batu) box(g, '#cfc8b8', w + .1, hs + .6, d + sd + .1, 0, hs / 2 - .3, sd / 2); else legs(-w / 2 + .15, w / 2 - .15, -F + .15, F + sd - .12);
    box(g, '#8d5f3e', w + .2, .16, d + .2, 0, hs, 0); box(g, o.wall, w, hw, d, 0, hs + hw / 2, 0);
    if (o.batu) { box(g, '#e9e2d0', w + .06, hw * .42, d + .06, 0, hs + hw * .21, 0); for (const s of [1, -1]) for (const t of [1, -1]) box(g, o.trim, .15, hw, .15, s * w / 2, hs + hw / 2, t * F); box(g, o.trim, w + .14, .1, d + .14, 0, hs + hw * .43, 0); } else this.planks(g, o, w, d, hs + hw / 2 + .04, hw);
    this.roofs(g, o, w, d, top, o.rh);
    // Door and windows
    box(g, o.trim, 1.15, 1.85, .08, dx, hs + .98, F + .02); box(g, o.leaf, .46, 1.6, .06, dx - .24, hs + .9, F + .06); box(g, '#3a2a22', .46, 1.6, .05, dx + .24, hs + .9, F + .05); const wy = hs + hw * .58;
    for (let x = -w / 2 + 1; x <= w / 2 - .8; x += 1.75) if (Math.abs(x - dx) > 1.2) this.window(g, x, wy, F + .03, 0, o.trim, o.leaf);
    for (const s of [1, -1]) if (!o.dapur || Math.sign(o.dapur[0]) !== s) this.window(g, s * (w / 2 + .03), wy, -.1, s * Math.PI / 2, o.trim, o.leaf); for (const x of w > 5 ? [-1.5, 1.5] : [0]) this.window(g, x, wy, -F - .03, Math.PI, o.trim, o.leaf);
    // Verandah: deck, posts, rails, its own lower roof, stairs
    const zs = F + sd, dy = hs - .1; box(g, deck, w + .1, .14, sd, 0, dy, F + sd / 2); for (let i = 1; i < Math.round(sd / .3); i++) box(g, '#8d5f3e', w, .02, .03, 0, dy + .075, F + i * .3);
    const ph = hw - .5, n = Math.max(2, Math.round(w / 2.2)); for (let i = 0; i <= n; i++) box(g, o.trim, .12, ph, .12, -w / 2 + .08 + i * (w - .16) / n, dy + ph / 2, zs - .08);
    const rail = (x0, x1) => { const L = x1 - x0; if (L < .3) return; box(g, o.trim, L, .08, .08, (x0 + x1) / 2, dy + .75, zs - .08); for (let i = 0, k = Math.round(L / .28); i <= k; i++) box(g, i % 2 ? o.leaf : o.trim, .07, .6, .04, x0 + i * L / k, dy + .42, zs - .08); }; rail(-w / 2 + .1, dx - .65); rail(dx + .65, w / 2 - .1); for (const s of [1, -1]) box(g, o.trim, .07, .08, sd - .1, s * (w / 2 - .02), dy + .75, F + sd / 2);
    const sl = this.shed(g, o.roof === 'zink' ? this.dim(o.rc, .92) : o.rc, w + .9, sd + .95, 0, top - .42, F + sd / 2 + .3, .24); if (o.roof === 'atap') for (let i = 1; i < 4; i++) box(sl, this.dim(o.rc, .84), w + .94, .05, .3, 0, .08, -sd / 2 + i * .55);
    const st = Math.max(2, Math.round(hs / .24)); for (let i = 0; i < st; i++) { const y = dy * (1 - (i + .6) / st); box(g, o.batu ? '#dcd5c5' : i % 2 ? '#c98a56' : '#b5764a', 1.15, .1, .32, dx, y, zs + .15 + i * .3); if (o.batu) box(g, '#cfc8b8', 1.15, y, .3, dx, y / 2, zs + .15 + i * .3); }
    if (!o.batu) for (const s of [1, -1]) { const L = Math.hypot(dy, st * .3), m = box(g, '#8d5533', .07, .12, L, dx + s * .58, dy / 2 - .04, zs + st * .15); m.rotation.x = Math.atan2(dy, st * .3); }
    const b = (x0, x1, z0, z1) => solidBox(o.x + x0, o.x + x1, o.z + z0, o.z + z1); b(-w / 2 - .15, w / 2 + .15, -F - .15, zs + .1); { const [px, pz] = this.door(o); solidBox(px - .75, px + .75, o.z + zs, pz - .5); }
    let bx0 = -w / 2 - .5, bx1 = w / 2 + .5;
    if (o.dapur) { // the kitchen, joined on at the side and a little lower
      const [kx, kz, kw, kd] = o.dapur, kh = hw - .35, kg = new T.Group(); kg.position.set(kx, 0, kz); g.add(kg); for (const x of [-kw / 2 + .12, kw / 2 - .12]) for (const z of [-kd / 2 + .12, kd / 2 - .12]) box(kg, post, .16, hs + .6, .16, x, hs / 2 - .3, z);
      box(kg, '#8d5f3e', kw + .15, .14, kd + .15, 0, hs - .1, 0); box(kg, this.dim(o.wall, .94), kw, kh, kd, 0, hs + kh / 2 - .1, 0); this.planks(kg, o, kw, kd, hs + kh / 2 - .08, kh); this.window(kg, 0, hs + kh * .52, kd / 2 + .03, 0, o.trim, o.leaf); this.roofs(kg, { ...o, karat: false }, kw - .3, kd - .3, hs + kh - .1, o.rh * .62); box(kg, '#9aa3a8', .2, .9, .2, kw * .25, hs + kh + o.rh * .5, -kd * .2);
      const gap = Math.abs(kx) - w / 2 - kw / 2; if (gap > 0) { const m = Math.sign(kx) * (w / 2 + gap / 2) - kx; box(kg, deck, gap + .1, .12, 1.2, m, hs - .1, .2); } b(kx - kw / 2 - .1, kx + kw / 2 + .1, kz - kd / 2 - .1, kz + kd / 2 + .1); bx0 = Math.min(bx0, kx - kw / 2 - .3); bx1 = Math.max(bx1, kx + kw / 2 + .3);
    }
    const y0 = H(o.x, o.z); o.box = new T.Box3(new T.Vector3(o.x + bx0, y0, o.z - F - .5), new T.Vector3(o.x + bx1, y0 + top + o.rh * .6, o.z + zs + .3)); o.top = y0 + top + o.rh + .5; occluders.push([o.x, o.z, w * .6, y0, o.top]); for (const e of o.extra) this.extra[e](g, o, (x, z, r) => solid(o.x + x, o.z + z, r));
  },

  /* ---------- Things in the yard ---------- */
  pot(g, x, z, c, y = 0) { cyl(g, '#b8603c', .19, .13, .28, x, y + .14, z, 9); ball(g, '#5f9a3a', .24, .22, .24, x, y + .4, z, true); for (let i = 0; i < 4; i++) ball(g, c, .07, .07, .07, x + Math.cos(i * 1.6) * .17, y + .52, z + Math.sin(i * 1.6) * .17, true); },
  extra: {
    pasu(g, o) { const z = o.d / 2 + o.sd - .35; ['#ff8fb0', '#ffd84d', '#e5484d'].forEach((c, i) => { const x = -Math.sign(o.dx || 1) * (o.w / 2 - .5 - i * .55); Jiran.pot(g, x, z, c, o.hs); }); },
    pasu2(g, o, s) { ['#ff8fb0', '#ffffff', '#b07ae0', '#ffd84d'].forEach((c, i) => { const x = (o.dx > 0 ? -1 : 1) * (.9 + i * .5) + (o.dx || 0) * .4, z = o.d / 2 + o.sd + .45; Jiran.pot(g, x, z, c); s(x, z, .15); }); },
    tempayan(g, o, s) { const x = o.dx + 1.05, z = o.d / 2 + o.sd + .55; ball(g, '#a2512f', .38, .42, .38, x, .4, z); cyl(g, '#7d3a22', .24, .28, .12, x, .82, z, 12); cyl(g, '#5fb4c9', .21, .21, .03, x, .87, z, 12); s(x, z, .3); },
    ampaian(g, o, s) { const x = 0, z = -o.d / 2 - 1.5; for (const k of [-1.7, 1.7]) { cyl(g, '#8d5533', .05, .07, 2, x + k, 1, z, 6); s(x + k, z, .15); } box(g, '#f3efdf', 3.4, .025, .025, x, 1.85, z); ['#4c8fc4', '#ffffff', '#e8863c', '#7bbf6a', '#d9587f'].forEach((c, i) => { box(g, c, .5, i % 2 ? .75 : .55, .03, x - 1.3 + i * .64, 1.83 - (i % 2 ? .37 : .27), z); }); },
    kayu(g, o, s) { for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { const m = cyl(g, i % 2 ? '#a8713f' : '#8d5f3e', .11, .11, .9, -o.w / 2 - .75, .12 + r * .19, -.6 + (i + r / 2) * .23, 7); m.rotation.z = Math.PI / 2; } s(-o.w / 2 - .75, 0, .6); },
    sangkar(g, o) { const x = -Math.sign(o.dx) * (o.w / 2 - .55), y = o.hs + o.hw - 1, z = o.d / 2 + o.sd + .02; cyl(g, '#d9b25c', .2, .2, .06, x, y - .22, z, 10); for (let i = 0; i < 8; i++) box(g, '#c98a56', .02, .44, .02, x + Math.cos(i * .785) * .19, y, z + Math.sin(i * .785) * .19); mesh(new T.ConeGeometry(.23, .2, 10), '#c98a56', x, y + .3, z, g); ball(g, '#e8c93c', .08, .09, .11, x, y - .1, z, true); },
    pangkin(g, o, s) { const x = o.w / 2 + 1.25, z = .6; box(g, '#c98a56', 1.3, .08, 1.9, x, .5, z); for (const a of [-.55, .55]) for (const b of [-.8, .8]) box(g, '#8d5533', .1, .5, .1, x + a, .25, z + b); cyl(g, '#e5484d', .16, .1, .2, x, .64, z, 10); s(x, z - .4, .7); s(x, z + .4, .7); },
    buaian(g, o, s) { const x = o.w / 2 + 1.4, z = .3; for (const k of [-1.1, 1.1]) { cyl(g, '#8d5533', .07, .09, 1.7, x, .85, z + k, 7); s(x, z + k, .15); } for (let i = 0; i < 7; i++) { const t = i / 6 * 2 - 1, m = box(g, i % 2 ? '#e5484d' : '#ffd84d', .62, .05, .36, x, .5 + t * t * .75, z + t * 1); m.rotation.x = -t * .95; } },
    piring(g, o) { const m = mesh(new T.SphereGeometry(.42, 12, 5, 0, 6.2832, 0, 1), '#d9dee2', o.w / 2 - .3, o.hs + o.hw + .95, o.d / 2 + .3, g); m.material = M('#d9dee2'); m.scale.y = .55; m.rotation.x = 2.2; cyl(g, '#8b9294', .03, .03, .7, o.w / 2 - .3, o.hs + o.hw + .6, o.d / 2 + .1, 5); },
    kereta(g, o, s) { Jiran.car(g, -o.w / 2 - 1.35, .5, '#c93a3a'); for (const z of [-.4, .5, 1.4]) s(-o.w / 2 - 1.35, z, .75); },
    kereta2(g, o, s) { Jiran.car(g, -o.w / 2 - 1.5, .6, '#e9dfc4'); for (const z of [-.3, .6, 1.5]) s(-o.w / 2 - 1.5, z, .75); }
  },
  car(g, x, z, c) { // a small old hatchback
    const k = new T.Group(); k.position.set(x, 0, z); g.add(k); box(k, c, 1.35, .5, 2.7, 0, .55, 0); box(k, c, 1.2, .08, 1.35, 0, 1.24, -.2); box(k, '#8fc3d6', 1.18, .42, 1.42, 0, 1, -.2); for (const s of [1, -1]) { box(k, c, .06, .46, .08, s * .59, 1, -.2); box(k, '#fff3c4', .24, .14, .05, s * .45, .62, 1.36); box(k, '#d9343a', .2, .14, .05, s * .48, .62, -1.36); for (const t of [.85, -.85]) cyl(k, '#25272b', .27, .27, .2, s * .6, .28, t, 12).rotation.z = Math.PI / 2; } box(k, '#d9dee2', 1.3, .1, .08, 0, .4, 1.38); box(k, '#d9dee2', 1.3, .1, .08, 0, .4, -1.38); box(k, '#f7f7f2', .42, .13, .03, 0, .5, 1.42);
  }
};
