/* Kampungku - Tok's house (you can walk in) and Tok's daily routine.
   TOK (in world.js) keeps the meshes and the obstacles, so the house can still be sold. */
const TF = 1.7; // floor height
TOK.y = (x, z) => { // height of the floor, verandah and steps; undefined elsewhere
  if (S.sold) return; if (x > -16.6 && x < -7.4 && z > -12 && z <= -6.2 || x > -15.7 && x < -8.3 && z > -6.2 && z <= -3.6) return TF;
  if (Math.abs(x + 12) < .95 && z > -3.6 && z < -1.5) return TF * (-1.5 - z) / 2.1;
};

const TokHouse = {
  inside: false, room: 0, // room 1 verandah, 2 indoors
  at(x, z) { return S.sold ? 0 : x > -16.5 && x < -7.5 && z > -11.9 && z <= -6.2 ? 2 : x > -15.7 && x < -8.3 && z > -6.2 && z < -3.6 ? 1 : 0; },
  BLOCK: [[48, 51, 32, 36], [55, 58, 36, 38], [58, 61, 31, 32], [62, 63, 33, 34], [52, 52, 32, 32], [62, 63, 38, 39]], // furniture, in half-metre cells
  cell(x, z) {
    if (S.sold) return; if ((x === 55 || x === 56) && z >= 42 && z <= 52) return 1; if (x >= 48 && x <= 63 && z >= 32 && z <= 41) return this.BLOCK.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d) ? 0 : 1; if (x >= 50 && x <= 61 && z >= 43 && z <= 46) return 1;
  },
  build() {
    const wood = '#b87546', line = '#a66539', dk = '#8d5533', cream = '#fff3d6', teal = '#3fa39b', W = 9, D = 5.6, F = TF, h = 2.4, sill = .34, mk = () => new T.MeshLambertMaterial({ vertexColors: true });
    const parts = {}; for (const k of ['body', 'roof', 'N', 'S', 'E', 'W']) { parts[k] = new T.Group(); parts[k].position.set(-12, H(-12, -9), -9); } const { body: g, roof: top, N, S: So, E, W: We } = parts;
    for (const x of [-4.2, -1.4, 1.4, 4.2]) for (const z of [-2.5, 0, 2.5, 4.9]) { if (z > 4 && Math.abs(x) > 4) continue; box(g, '#cfc7b8', .5, .3, .5, x, .15, z); box(g, dk, .24, F, .24, x, F / 2, z); }
    box(g, dk, W + .3, .2, D + .3, 0, F - .13, 0); for (let i = 0; i < 18; i++) box(g, i % 2 ? '#c48a58' : '#bb8150', .49, .03, D, -W / 2 + .25 + i * .5, F - .015, 0);
    const panel = (G, L, a, b, x, z, turn) => { const p = new T.Group(); p.position.set(x, F, z); if (turn) p.rotation.y = Math.PI / 2; G.add(p); box(p, wood, L, b - a, .14, 0, (a + b) / 2, 0); for (let i = 1; i < L / .5 - .3; i++) for (const s of [-1, 1]) box(p, line, .035, b - a, .02, -L / 2 + i * .5, (a + b) / 2, s * .075); };
    const half = W / 2 - .6;
    for (const [low, a, b] of [[1, -.05, sill], [0, sill, h]]) { const G = x => low ? g : x, t = F + (low ? sill : h); panel(G(N), W, a, b, 0, -D / 2); panel(G(We), D, a, b, -W / 2, 0, true); panel(G(E), D, a, b, W / 2, 0, true); for (const s of [-1, 1]) { panel(G(So), half, a, b, s * (.6 + half / 2), D / 2); box(G(So), cream, half, .06, .2, s * (.6 + half / 2), t, D / 2); } box(G(N), cream, W + .1, .07, .2, 0, t, -D / 2); box(G(We), cream, .2, .07, D, -W / 2, t, 0); box(G(E), cream, .2, .07, D, W / 2, t, 0); }
    // Windows show on both faces
    for (const [G, x, z, r] of [[So, -3, D / 2, 0], [So, 3, D / 2, 0], [N, -.4, -D / 2, Math.PI], [E, W / 2, .3, Math.PI / 2]]) { const p = new T.Group(); p.position.set(x, F + 1.35, z + (r === 0 ? .05 : r === Math.PI ? -.05 : 0)); p.rotation.y = r; G.add(p); shutters(p, 0, 0, 0); box(p, cream, 1.2, 1.15, .05, 0, 0, -.13); mesh(boxG(1, .95, .05), glow, 0, 0, -.15, p); }
    for (const s of [-1, 1]) { box(So, cream, .12, 2.15, .22, s * .62, F + 1.07, D / 2); box(So, teal, .5, 1.95, .06, s * .98, F + 1, D / 2 + .13); } box(So, cream, 1.4, .12, .22, 0, F + 2.18, D / 2); box(So, wood, 1.3, .22, .14, 0, F + 2.31, D / 2);
    roof(top, W + 1.6, D + 1.8, 3, '#c5573a', F + 2.5);
    // Serambi
    const sz = D / 2 + 1.25; box(g, '#a5683e', 7.4, .16, 2.5, 0, F - .08, sz); for (const x of [-3.5, -1.2, 1.2, 3.5]) { box(g, dk, .16, .95, .16, x, F + .4, sz + 1.1); box(top, dk, .16, 1.3, .16, x, F + 1.5, sz + 1.1); }
    for (const s of [1, -1]) { box(g, cream, 2.3, .1, .1, s * 2.35, F + .85, sz + 1.1); for (let i = 0; i < 8; i++) box(g, i % 2 ? cream : teal, .09, .7, .06, s * (1.4 + i * .28), F + .45, sz + 1.1); box(g, cream, .1, .1, 2.3, s * 3.6, F + .85, sz); for (let i = 0; i < 7; i++) box(g, i % 2 ? cream : teal, .06, .7, .09, s * 3.6, F + .45, sz - 1 + i * .32); }
    box(top, '#c5573a', 8.2, .1, 3.1, 0, F + 2.35, sz + .1).rotation.x = .24; for (let i = 0; i < 16; i++) box(top, '#93402a', .07, .07, 3.1, -4 + i * .533, F + 2.42, sz + .1).rotation.x = .24; for (let i = 0; i < 27; i++) mesh(coneG, '#fff6df', -3.95 + i * .304, F + 1.87, sz + 1.63, top).rotation.x = Math.PI;
    const tiles = ['#e5484d', '#f4b73f', '#2f9e8f', '#3f78c9']; for (let i = 0; i < 6; i++) { const y = F - .16 - i * .28, z = sz + 1.4 + i * .34; box(g, '#f6ecd8', 1.8, y, .36, 0, y / 2, z); for (let k = 0; k < 6; k++) box(g, tiles[(i + k) % 4], .24, .2, .03, -.72 + k * .288, y - .13, z + .18); for (const s of [1, -1]) box(g, '#fffaf0', .22, y + .36, .36, s * 1.02, (y + .36) / 2, z); }
    ball(g, '#a4522f', .45, .5, .45, 2, .45, sz + 3); cyl(g, '#7d3b20', .3, .3, .1, 2, .92, sz + 3, 12); cyl(g, '#4aa7c9', .25, .25, .02, 2, .975, sz + 3, 12); mesh(ballLow, glow, 0, F + 1.95, sz + .6, top).scale.setScalar(.14);
    // Kitchen annexe belongs to the west wall
    box(We, '#c98a56', 3.3, 2, 3.6, -6.3, 2, -1.2); roof(We, 3.9, 4.8, 1.4, '#a9b1b3', 3, -1.2, -6.75); for (const z of [-2.7, .3]) box(We, dk, .2, 1.2, .2, -7.7, .5, z); { const w = new T.Group(); w.position.set(-8, 2.1, -1.2); w.rotation.y = -Math.PI / 2; We.add(w); shutters(w, 0, 0, 0, '#e2a33c'); }
    // Inside: bed, table with keropok, wardrobe, chair, radio, family photos
    const put = (t, x, z, r = 0) => { const p = new T.Group(); p.position.set(x, F, z); p.rotation.y = r; g.add(p); FURNITURE[t].make(p); return p; };
    put('katil', -3.1, -1.4); put('tikar', .5, .1); put('meja', .5, .1); put('almari', 1.8, -2.45); put('kerusi', 3.4, -1.5, -.9); put('pelita', -1.9, -2.3); put('radio', 3.95, .9, -Math.PI / 2);
    { const j = new T.Group(); j.position.set(.75, F + .46, -.12); g.add(j); cyl(j, '#dfe9ea', .13, .13, .26, 0, .13, 0, 12); cyl(j, '#e5484d', .14, .14, .06, 0, .29, 0, 12); for (let i = 0; i < 5; i++) ball(j, '#f2d08a', .05, .03, .05, Math.cos(i * 1.3) * .06, .06 + i * .04, Math.sin(i * 1.3) * .06, true); }
    for (const [x, c, w] of [[-3.3, '#5b7f8f', .5], [-2.55, '#b5713f', .38], [3.4, '#6f8f5a', .46]]) { box(N, '#5b3a26', w + .1, .56, .04, x, F + 1.6, -D / 2 + .1); box(N, c, w, .46, .05, x, F + 1.6, -D / 2 + .11); ball(N, '#d29a6c', .08, .1, .02, x, F + 1.62, -D / 2 + .15, true); ball(N, '#f7f4ea', .1, .05, .02, x, F + 1.72, -D / 2 + .15, true); }
    const own = p => bake(p, scene, mk()); this.covers = [['roof', top, null], ['N', N, [0, -1]], ['S', So, [0, 1]], ['E', E, [1, 0]], ['W', We, [-1, 0]]].map(([id, q, n]) => ({ id, n, k: 1, meshes: own(q) })); TOK.meshes = [...this.covers.flatMap(c => c.meshes), ...own(g)];
    solidBox(-20, -7.2, -12, -3.7); solidBox(-13.3, -10.7, -4, -1.2); solid(-10, -1.95, .5); TOK.solids = [[rects, rects.at(-1)], [rects, rects.at(-2)], [circles, circles.at(-1)]];
    this.quilt = box(null, '#2f8f83', 1.38, .5, 1.42, -15.1, TF + .6, -10.02); this.quilt.castShadow = true; this.quilt.visible = false; scene.add(this.quilt);
  },
  update(dt) {
    const p = player.g.position; this.room = this.at(p.x, p.z); const was = this.inside; this.inside = this.room > 0; if (S.sold) return;
    if (this.inside && !was) { hint(Tok.asleep ? 'Tok tengah tidur. Jalan perlahan-lahan.' : 'Rumah Tok. Bau minyak angin dengan keropok. Mengantuk? Klik katil.'); }
    const sx = Math.sin(view.yaw), cz = Math.cos(view.yaw), dx = p.x + 12, dz = p.z + 8, deep = -(dx * sx + dz * cz), behind = !this.inside && deep > 2.5 && deep < 11 && Math.abs(dx * cz - dz * sx) < 6;
    for (const c of this.covers) { const facing = c.n && c.n[0] * sx + c.n[1] * cz > .12, to = this.room === 2 ? !c.n || facing ? 0 : 1 : this.room === 1 ? c.n ? 1 : 0 : behind ? .35 : 1; if (c.k !== to) { c.k = lerp(c.k, to, Math.min(1, dt * 9)); if (Math.abs(c.k - to) < .012) c.k = to; House.fade(c); } }
    if (this.inside && this.covers[0].k < .9) rainM.uniforms.uBox.value.set(-16.5, -11.9, -7.5, -3.6);
  }
};
TokHouse.build();

/* ---------- Tok's day ---------- */
// from hour, place
const JADUAL = [[0, 'tidur'], [5.7, 'surau'], [6.7, 'pangkin'], [9, 'kebun'], [10.6, 'warung'], [12.9, 'rehat'], [15, 'kolam'], [17.2, 'pangkin'], [18.9, 'surau'], [20, 'rumah'], [21.4, 'tidur']];
const TEMPAT_TOK = { // x, z, facing
  surau: [-22.4, -26.9, Math.PI], pangkin: [-5.6, .4, .3], kebun: [-15.1, 6, -1.5], warung: [4.7, -9.7, -1.9], kolam: [1.7, 4.7, 1.7], rumah: [-11.4, -7.8, Math.PI], serambi: [-10.2, -4.9, .2], tidur: [-14, -9.6, 0], tumpang: [-8.1, 4.4, .3]
};
const Tok = {
  key: 'pangkin', path: [], asleep: false, pause: 0, hold: 0, hour: 8.3, snore: 0,
  get p() { return people[3]; },
  // Where he should be now
  want() {
    let k = 'tidur'; for (const [h, s] of JADUAL) if (S.hour >= h) k = s; if (k === 'rehat') k = S.day % 2 ? 'tidur' : 'serambi'; // an afternoon nap every other day
    if (W.rain > .5 && !['tidur', 'rumah'].includes(k)) k = 'serambi'; if (S.sold) k = ['tidur', 'rumah', 'serambi'].includes(k) ? S.gone ? 'pangkin' : 'tumpang' : k; if (S.wed === 'sini' && k === 'warung') k = 'warung'; return k;
  },
  spot(k) { return TEMPAT_TOK[k]; },
  move(x, z) { const p = this.p; p.x = x; p.z = z; p.m.g.position.set(x, groundY(x, z), z); },
  wakeUp() { if (!this.asleep) return; this.asleep = false; const p = this.p; p.lie = false; p.m.g.rotation.set(0, 0, 0); TokHouse.quilt.visible = this.mask.visible = false; this.move(-14, -9.6); },
  lieDown() { const p = this.p, g = p.m.g; this.asleep = p.lie = true; p.x = -15.1; p.z = -10.2; g.rotation.order = 'YXZ'; g.rotation.set(-Math.PI / 2, 0, 0); g.position.set(-15.1, TF + .46, -9.55); TokHouse.quilt.visible = this.mask.visible = true; },
  arrive() { const [, , f] = this.spot(this.key); this.p.face = f; if (this.key === 'tidur') this.lieDown(); },
  snap(k = this.want()) { this.wakeUp(); this.key = k; this.path = []; const [x, z] = this.spot(k); this.move(x, z); this.arrive(); this.p.m.g.rotation.y = this.asleep ? 0 : this.p.face; },
  // Story scenes need him outside, near the bench
  toYard() { if (S.tok !== 'well') return; this.snap('pangkin'); this.hold = 6; },
  update(dt, t) {
    const p = this.p; p.m.speed = 0; if (S.tok !== 'well' || p.off || !S.started || p.scene) return; if (p.rest && !Story.busy()) { p.rest = p.way = null; this.key = ''; } if (this.asleep && p.m.g.visible) TokHouse.quilt.visible = !S.sold;
    let jump = Math.abs(S.hour - this.hour); if (jump > 12) jump = 24 - jump; this.hour = S.hour; const busy = Story.busy() || Story.car.visible; if (busy) this.hold = Math.max(this.hold, 3); this.hold -= dt; this.pause -= dt; if (this.hold > 0) return;
    const k = this.want(); if (k !== this.key) { if (jump > .5) return this.snap(k); this.wakeUp(); this.key = k; const [x, z] = this.spot(k); this.path = route(x, z, p); }
    if (this.path.length && this.pause <= 0 && talking !== p) {
      const [x, z] = this.path[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), s = Math.min(d, 2.5 * dt); if (d > .001) { p.x += dx / d * s; p.z += dz / d * s; p.face = Math.atan2(dx, dz); } p.m.speed = 2.5; if (d <= s + .02) { this.path.shift(); if (!this.path.length) this.arrive(); }
      if (!this.asleep) { const g = p.m.g.position; g.x = p.x; g.z = p.z; g.y = lerp(g.y, groundY(p.x, p.z), Math.min(1, dt * 12)); }
    }
    if (this.asleep && TokHouse.room === 2 && (this.snore -= dt) < 0) { this.snore = 2.6; pop('z', p.x + .3, TF + 1.4, p.z - .8); note(95, 62, .7, .05, 'sawtooth'); }
  },
  // Talking to him while he sleeps
  sleepTalk() {
    Story.say('Tok', pick2(['Zzz… jangan ambil… keropok tu… zzz…', 'Zzz… Senah… tambah kuah sikit… zzz…', 'Zzz… Janggut… sini kau… zzz…']), [
      ['Betulkan selimut Tok', 'Perlahan-lahan', () => { Hati.daily('selimut', 3, 'Selimutkan Tok yang tengah tidur'); hint('Tok senyum dalam tidur.'); }],
      ['TOK! BANGUN TOK!', 'Dia akan terkejut', () => { Hati.like(-4, 'Kejutkan Tok macam nak gugur jantung'); Story.say('Tok', 'HAH! API?! API KAT MANA?! …{nama}! Ya Allah budak ni, Tok baru je nak dapat ikan besar dalam mimpi!'); }],
      ['Tumpang tidur sini, Tok', 'Bentang tikar, sampai pagi', () => Story.sleep(Babak.tokMat)],
      ['Biarkan Tok tidur', '', () => { }]]); return true;
  },
  // What he says depends on where he is
  line() { return { warung: S.wed ? 'Tok teman isteri Tok kerja. Teman je. Makan pun sambil-sambil.' : 'Eh, {nama}. Tok… er… singgah minum je ni. Kebetulan lalu.', kolam: 'Shhh, perlahan sikit. Si Janggut ada bawah jeti tu. Dia dengar semua benda.', kebun: 'Cili ni kau kena cakap baik-baik dengan dia, {nama}. Kalau tak, dia merajuk, tak pedas.', surau: 'Dah wuduk belum? Mari sekali.', rumah: 'Haa, masuk, masuk. Balang keropok atas meja tu. Ambil satu je. Tok kira tau.', serambi: 'Duduk serambi ni sedap angin dia. Orang bandar bayar mahal nak rasa macam ni.' }[this.path.length ? '' : this.key]; },
  init() { this.mask = part(this.p.m.head, '#f4efe2', boxG(.56, .15, .1), 0, .03, .3); this.mask.visible = false; }
};
