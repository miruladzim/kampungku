/* Kampungku - scenes. Big events are acted out while the camera moves to them (always top-down).
   A step is { t: seconds, start(), tick(k 0-1, dt, time), end() }. Babak.play(steps) runs them in order;
   any Story.say() made meanwhile waits until the scene is over. Loaded after hati.js. */
const Cam = {
  o: null,
  set(x, z, zoom = .55, slow = 2.6) { this.o = { x, z, zoom, slow }; }, follow(g, zoom = .5, slow = 4) { this.o = { g, zoom, slow }; }, off() { this.o = null; },
  get() { const o = this.o; if (!o) return null; return o.g ? { x: o.g.position.x, z: o.g.position.z, y: o.g.position.y, zoom: o.zoom, slow: o.slow } : { y: 0, ...o }; }
};
const Babak = {
  q: null, i: 0, t: 0, then: null, idle: 0, props: [],
  play(steps, then) { steps = steps.flat().filter(Boolean); if (this.q) { this.q.push(...steps); const p = this.then; this.then = () => { p?.(); then?.(); }; return; } this.q = steps; this.i = -1; this.then = then; path = []; onArrive = null; marker.visible = false; stopFishing(); $('talk').hidden = true; talking = null; closePanels(); hint(''); document.body.classList.add('cut'); this.step(); },
  step() { this.i++; this.t = 0; if (this.i >= this.q.length) { const f = this.then; this.q = this.then = null; document.body.classList.remove('cut'); f?.(); if (!Story.busy()) Story.next(); return; } this.q[this.i].start?.(); },
  skip() { const q = this.q; let n = 0; while (this.q === q && q && n++ < 80) { const s = q[this.i]; s.tick?.(1, .016, U.time.value); s.end?.(); this.step(); } },
  update(dt, t) {
    if (this.bed) this.pose();
    if (this.q) { const s = this.q[this.i]; this.t += dt; const k = s.t ? Math.min(1, this.t / s.t) : 1; s.tick?.(k, dt, t); if (k >= 1) { s.end?.(); this.step(); } }
    if (Story.flood > 0) this.floodCam(13 - Story.flood);
    // Scene over: the camera returns, people walk home, props go away
    if (Story.busy() || Story.queue.length) { this.idle = 0; } else if ((this.idle += dt) > .25 && (Cam.o || this.dirty)) this.clean();
    for (const p of people) if (p.way) { const [x, z] = p.way[0] || [p.x, p.z], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), s = Math.min(d, 2.6 * dt); if (d > .01) { p.x += dx / d * s; p.z += dz / d * s; p.face = Math.atan2(dx, dz); } p.m.speed = 2.6; p.m.g.position.set(p.x, groundY(p.x, p.z), p.z); if (d <= s + .02) p.way.shift(); if (!p.way.length) { p.way = null; Object.assign(p, p.rest); p.rest = null; p.m.speed = 0; p.m.g.position.set(p.x, groundY(p.x, p.z), p.z); } }
  },
  clean() {
    this.dirty = false; Cam.off(); freeSpot(); player.g.rotation.x = 0; player.s.rotation.x = 0; this.carry(null); cat.scene = false; Story.thief.g.visible = false; Story.preFire = null; for (const o of this.props) o.visible = false; Story.ambulance.visible = false;
    for (const p of people) { p.scene = false; p.m.s.rotation.x = 0; if (p === people[3]) { if (S.tok === 'well') { p.m.g.rotation.x = p.m.g.rotation.z = 0; } } else if (p.rest && !p.way && !p.off) p.way = route(p.rest.x, p.rest.z, p); }
    if (Story.hourBack != null) { const h = Story.hourBack; Story.hourBack = null; Story.fadeTo(() => { S.hour = h; }); } House.sync();
  },
  carry(t) { if (this.load) { scene.remove(this.load); this.load = null; } if (t) { this.load = House.model(t); this.load.scale.setScalar(.8); scene.add(this.load); } },
  /* Sleeping: a bed is { x, z, y: mattress top, ry: turn, w: quilt width, tok } */
  ownBed() { const has = t => S.furn.find(f => f.on && f.t === t), f = S.wed === 'sini' ? has('tidur') || has('katil') : has('katil') || has('tidur'); return f && !S.gone ? this.bedOf(f) : null; }, // once married, the big bed is Tok's
  bedOf(f) { const g = House.items.get(f.id); return { x: g.position.x, z: g.position.z, y: HOME.floor + (f.t === 'katil' ? .5 : .15), ry: g.rotation.y, w: f.t === 'katil' ? 1.4 : 1.02 }; },
  tokBed: { x: -15.1, z: -10.4, y: TF + .5, ry: 0, w: 1.4, tok: true }, tokMat: { x: -13.3, z: -8.8, y: TF + .15, ry: 0, w: 1.02, tok: true, mat: true },
  bedAt() { // the bed under the finger, if any
    if (House.inside && !S.gone) { const h = ray.intersectObjects([...House.items.values()].filter(g => g.visible), true)[0]; if (!h) return null; let g = h.object; while (g && g.fid == null) g = g.parent; const f = g && S.furn.find(f => f.id === g.fid); return f && (f.t === 'tidur' || f.t === 'katil') ? this.bedOf(f) : null; }
    if (TokHouse.inside && !S.sold) { const b = this.tokBed; this.box ||= new T.Box3(new T.Vector3(b.x - .74, TF, b.z - 1), new T.Vector3(b.x + .74, TF + .6, b.z + 1)); return ray.ray.intersectsBox(this.box) ? b : null; } return null;
  },
  tidur(b, then) {
    const go = () => {
      const p = player.g.position; this.side = [p.x, p.z]; this.bed = b; this.lie = 0; this.dirty = true; if (b.mat) { this.mat.visible = true; this.mat.position.set(b.x, TF, b.z); }
      this.play([{ t: .8, start: () => { faceTo = null; Cam.set(b.x + .3, b.z + .3, .32, 3); hiss(.25, .2, 500); }, tick: k => { this.lie = k; } }, { t: 2.6, start: () => { const q = this.quilt; q.visible = true; q.scale.x = b.w; q.position.set(b.x + Math.sin(b.ry) * .34, b.y, b.z + Math.cos(b.ry) * .34); q.rotation.y = b.ry; this.zz = 0; [392, 330, 262].forEach((f, i) => note(f, f, .7, .06, 'sine', i * .5)); }, tick: (k, dt) => { this.quilt.scale.y = 1 + Math.sin(k * 15) * .05; if ((this.zz -= dt) < 0) { this.zz = .8; pop('z', b.x - Math.sin(b.ry) * .8 + .3, b.y + .9, b.z - Math.cos(b.ry) * .8); } } }], then);
    };
    const s = Math.sin(b.ry), c = Math.cos(b.ry), g = player.g.position, k = (g.x - b.x) * c - (g.z - b.z) * s >= 0 ? 1 : -1; walkTo(b.x + c * k * (b.w / 2 + .45), b.z - s * k * (b.w / 2 + .45), go); if (!path.length) { onArrive = null; go(); }
  },
  pose() { const b = this.bed, g = player.g, k = smooth(0, 1, this.lie); g.rotation.order = 'YXZ'; g.rotation.set(-Math.PI / 2 * k, b.ry, 0); g.position.set(lerp(this.side[0], b.x + Math.sin(b.ry) * .85, k), lerp(groundY(...this.side), b.y + .17, k), lerp(this.side[1], b.z + Math.cos(b.ry) * .85, k)); },
  getUp() { if (!this.bed) return; this.bed = null; this.quilt.visible = this.mat.visible = false; putPlayer(...this.side); freeSpot(); Cam.off(); },
  floodCam(e) { document.body.classList.toggle('cut', Story.flood > .3); this.dirty = true; if (e < 3.4) Cam.set(9, 3.5, .72, 1.6); else if (e < 8.6) Cam.set(-18.8, 5.6, .5, 2); else Cam.set(-5.5, 4, .8, 1.6); if (!Story.floodSafe && e > 5) Garden.beds.forEach((b, i) => { const k = smooth(5 + i * .15, 8.4, e); b.plant.position.set(k * (3 + i % 3), .13 + Math.sin(k * 3) * .3, k * (i % 2 ? 1.6 : -1.2)); b.plant.rotation.z = k * 1.4; }); }
};

/* ---------- Step helpers ---------- */
const lenOf = pts => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
function along(pts, d) { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, e] = pts[i + 1], l = Math.hypot(c - a, e - b); if (d <= l || i === pts.length - 2) { const k = l ? Math.min(1, d / l) : 1; return [lerp(a, c, k), lerp(b, e, k), Math.atan2(c - a, e - b)]; } d -= l; } return [...pts[0], 0]; }
const wait = (t, start) => ({ t, start }), shot = (x, z, zoom, slow, t = .9) => ({ t, start: () => Cam.set(x, z, zoom, slow) });
const both = (...s) => ({ t: Math.max(...s.map(a => a.t + (a.late || 0))), start() { s.forEach(a => a.on = false); }, tick(k, dt, t) { const e = k * this.t; for (const a of s) { const x = e - (a.late || 0); if (x < 0) continue; if (!a.on) { a.on = true; a.start?.(); } const q = Math.min(1, x / a.t); if (!a.fin || q < 1) a.tick?.(q, dt, t); a.fin = q >= 1; } }, end() { s.forEach(a => a.end?.()); } });
// Walk somebody along points. m is a person model, p their entry in `people` (or the player)
function walk(m, pts, speed, o = {}) {
  const l = lenOf(pts), p = o.p; return { t: l / speed, late: o.late, start: o.start, tick(k, dt, t) { const [x, z, a] = along(pts, k * l), g = m.g; g.position.set(x, groundY(x, z), z); if (p) { p.x = x; p.z = z; p.face = a; } g.rotation.y = a; m.speed = k < 1 ? speed : 0; if (m !== player) animatePerson(m, dt, t); m.s.rotation.x = o.sneak ? .38 : speed > 4 ? .16 : 0; if (o.sneak) { m.arms[0].rotation.x = m.arms[1].rotation.x = -.9; m.head.rotation.y = Math.sin(t * 3) * .7; } if (Babak.load && o.load) { Babak.load.position.set(x, g.position.y + 1.95, z); Babak.load.rotation.y = a; } }, end() { m.speed = 0; m.s.rotation.x = 0; } };
}
const fall = (m, dir = 1) => ({ t: .55, start() { hiss(.3, .5, 500); note(160, 50, .3, .3, 'sine'); }, tick(k) { m.g.rotation.order = 'YXZ'; m.g.rotation.x = dir * Math.min(1, k * 1.25) * Math.PI / 2; m.g.position.y = groundY(m.g.position.x, m.g.position.z) + Math.sin(k * Math.PI) * .7 + k * .22; } });
const hop = (m, t = .5) => ({ t, tick(k) { m.g.position.y = groundY(m.g.position.x, m.g.position.z) + Math.abs(Math.sin(k * Math.PI * 2)) * .35; } });
const say3D = (s, x, y, z) => { pop(s, x, y, z); };
const puff = []; function dust(x, z, n = 6, y = .4) { for (let i = 0; i < n; i++) { let m = puff.find(p => !p.visible); if (!m) { if (puff.length > 26) break; m = new T.Mesh(ballLow, new T.MeshBasicMaterial({ color: '#d9c39a', transparent: true, depthWrite: false })); scene.add(m); puff.push(m); } m.visible = true; m.life = 0; m.v = [(Math.random() - .5) * 2.4, .5 + Math.random(), (Math.random() - .5) * 2.4]; m.position.set(x, y, z); } }
function dustStep(dt) { for (const m of puff) if (m.visible) { m.life += dt; const k = m.life / 1.1; if (k > 1) { m.visible = false; continue; } m.position.x += m.v[0] * dt; m.position.y += m.v[1] * dt; m.position.z += m.v[2] * dt; m.scale.setScalar(.14 + k * .34); m.material.opacity = .42 * (1 - k); } }
const quiet2 = p => { p.scene = true; Babak.dirty = true; };
// Put somebody next to the action; they walk home afterwards
function bring(i, x, z, lookX = -4.8, lookZ = 1) { const p = people[i]; if (p.off || p.seat) return; if (!p.rest) p.rest = { x: p.x, z: p.z, face: p.face }; p.way = null; p.x = x; p.z = z; p.face = Math.atan2(lookX - x, lookZ - z); p.m.g.position.set(x, groundY(x, z), z); p.m.g.rotation.y = p.face; Babak.dirty = true; }
const onlookers = () => { putPlayer(-6.3, 1.9, -4.4, 1.2); bring(0, -1.7, 2.8); bring(1, -1.3, 1.3); bring(2, -2.6, 4.2); };
function putPlayer(x, z, lx, lz) { const g = player.g; path = []; g.position.set(x, groundY(x, z), z); g.rotation.x = 0; faceTo = lx == null ? null : Math.atan2(lx - x, lz - z); if (faceTo != null) g.rotation.y = faceTo; House.update(0, 0); TokHouse.update(0); }

// Never leave the player on a tile they cannot walk off
function freeSpot() { const g = player.g, p = g.position; if (reach[cellOf(p.x, p.z)]) return; const [x, z] = centre(nearest(p.x, p.z, reach)); p.set(x, groundY(x, z), z); }

/* ---------- Dialogue follows the camera, and the camera follows the speaker ---------- */
{
  const say = Story.say, busy = Story.busy, fade = Story.fadeTo;
  Story.say = function (...a) {
    if (Babak.q) { const p = Babak.then; Babak.then = () => { p?.(); Story.say(...a); }; return; }
    const p = people.find(q => q.name === a[0] && !q.off && q.m.g.visible && !q.seat), g = player.g.position; if (p && !Story.mourning) { const d = Math.hypot(p.x - g.x, p.z - g.z); d < 9 ? Cam.set(lerp(g.x, p.x, .6), lerp(g.z, p.z, .6), indoors() ? .46 : .5) : Cam.follow(p.m.g, .46); } say.apply(this, a);
  };
  Story.busy = function () { return busy.call(this) || !!Babak.q || this.fading; };
  Story.fadeTo = function (f) { const d = $('fade'); this.fading = true; d.classList.add('on'); setTimeout(() => { this.dark = true; f(); this.fading = false; if (!this.busy()) this.next(); this.dark = false; d.classList.remove('on'); }, 750); };
  Story.guest = (guest => function (on) { // Boboy arrives and leaves by car, on camera
    const p = people[5]; if (on) { guest.call(this, true); onlookers(); p.off = true; p.m.g.visible = false; Babak.play([...drive(this.car, WAY, 2.6), { t: .3, start: () => { p.off = false; p.m.g.visible = true; dust(-2, -3); } }, walk(p.m, [[-2.6, -3.4], [-3.4, -.8], [-4.1, 1.25]], 2.6, { p }), wait(.1, () => { p.face = -1.6; Cam.set(-4.6, 1.2, .5); })]); quiet2(p); }
    else if (this.car.visible) { Babak.play([S.boboy === 'kerja' ? null : walk(p.m, [[p.x, p.z], [-3.2, -1.4], [-2.6, -3.4]], 3, { p }), wait(.1, () => { p.off = true; p.m.g.visible = false; }), ...drive(this.car, [...WAY].reverse(), 2.2, true), wait(.1, () => { this.car.visible = false; p.scene = false; this.atWork(); })]); } else guest.call(this, false);
  })(Story.guest);
  Story.roar = function (inn, then) { const p = people[6]; p.off = true; p.m.g.visible = false; for (const c of flock) { c.run = 2; c.wait = 0; c.tx = c.home[0] + (Math.random() - .5) * 8; c.tz = 1 + Math.random() * 2; } if (inn) onlookers(); Babak.play(drive(this.sport, inn ? WAY : [...WAY].reverse(), inn ? 2.4 : 2, !inn, true), then); };
}
const WAY = [[-7.5, -25], [-5.4, -21], [-3.2, -16], [-1.7, -9], [-1.7, -4.6]];
function drive(car, way, t, back, loud) {
  const l = lenOf(way); return [{ t, start() { car.visible = true; Babak.dirty = true; Cam.follow(car, .55, 6); for (let i = 0; i < 4; i++) note(loud ? 70 + i * 12 : 60, loud ? 210 : 90, .5, loud ? .16 : .08, 'sawtooth', i * .45); }, tick(k, dt, tm) { const e = back ? k * k : 1 - (1 - k) ** 2, [x, z, a] = along(way, e * l); car.position.set(x, H(x, z) + Math.abs(Math.sin(tm * 22)) * .03, z); car.rotation.y = a + (back ? Math.PI : 0); if (Math.random() < dt * 9) dust(x, z - Math.cos(a) * 1.6, 1); } }];
}

Object.assign(Story, {
  /* ---------- Thief ---------- */
  thiefIn() {
    const T_ = this.thief, own = S.furn.filter(f => f.on && FURNITURE[f.t].p), r = homeRect(); this.loot = own.length ? pick2(own) : null; Babak.dirty = true; T_.g.rotation.set(0, 0, 0); T_.g.visible = true; T_.g.position.set(-4.2, 0, 19); this.torch.visible = true;
    path = []; faceTo = null; player.g.position.set(-11, HOME.floor, 5.4); House.update(0, 0); const lie = () => { player.g.rotation.order = 'YXZ'; player.g.rotation.set(-Math.PI / 2, 0, 0); player.g.position.set(-11, HOME.floor + .34, 5.35); };
    const asleep = s => ({ ...s, tick(k, dt, t) { lie(); s.tick?.(k, dt, t); } });
    Babak.play([asleep({ t: .8, start: () => Cam.follow(T_.g, .42, 9) }), asleep(walk(T_, [[-4.2, 19], [-3.7, 14], [-4, 10.4]], 2.6, { sneak: 1 })), asleep({ t: .9, tick(k) { T_.g.rotation.y = -1 + Math.sin(k * 9) * 1.1; } }), asleep(walk(T_, [[-4, 10.4], [-7.4, 10.4], [HOME.x, 9.4], [HOME.x, r.z1 - 1]], 2.1, { sneak: 1, start: () => Cam.set(HOME.x + .6, 7, .42) })),
      asleep(walk(T_, [[HOME.x, r.z1 - 1], [-8.6, 5.7]], 1.6, { sneak: 1 })), asleep({ ...hop(T_, .8), start() { say3D('PAP!', -8.6, 1.9, 5.6); note(180, 60, .25, .35, 'square'); hiss(.2, .5, 900); } }),
      wait(.7, () => { say3D('?', -11, 1.7, 4.6); player.g.rotation.x = 0; player.g.position.set(-10.6, HOME.floor, 5.9); faceTo = Math.atan2(2, -.2); })]);
  },
  // Out of the door and down the path, camera on him
  thiefRun(caught, extra = []) {
    const T_ = this.thief, r = homeRect(), out = [[-8.6, 5.7], [HOME.x, r.z1 - 1], [HOME.x, 9.4], [-7, 10.2], [-4, 10], [-3.6, 13.6]], me = [[-10.6, 5.9], ...out.slice(1, 5), [-3.3, 12.2]];
    if (!caught) out.push([-4.2, 20], [-5.6, 27]); return [wait(.35, () => { say3D('!', -8.6, 2.3, 5.6); Cam.follow(T_.g, .5, 5); note(500, 900, .2, .2, 'square'); }), both(walk(T_, out, 5.4, { load: true }), { ...walk(player, me, 4.7), late: .5 }, ...extra)];
  },
  thiefChase(ok, trip) {
    const T_ = this.thief; if (!ok) return this.thiefGone(true); if (trip) { cat.scene = true; cat.g.position.set(-3.7, 0, 12.9); cat.g.rotation.y = -1.4; }
    Babak.play([...this.thiefRun(true), wait(.01, () => { if (trip) say3D('MEOW', -3.7, 1.2, 12.9); }), fall(T_), { t: .8, start() { dust(-3.6, 14, 8); this.torch = Story.torch.visible = false; Cam.set(-3.5, 12.9, .38); faceTo = 0; } }], () => { putPlayer(-3.3, 12.2, -3.6, 13.6); trip ? this.oyenHero() : this.dinTalk(); });
  },
  thiefTok() {
    const T_ = this.thief, k = people[3]; quiet2(k); k.m.g.rotation.set(0, 0, 0); k.m.g.position.set(-5.4, 0, 2); k.x = -5.4; k.z = 2; const kick = { t: 1, start() { say3D('HIYAAA!', -3.6, 2.6, 12); note(300, 700, .3, .25, 'sawtooth'); }, tick(q) { k.m.g.rotation.y = q * Math.PI * 2; k.m.legs[1].rotation.x = -1.5 * Math.sin(q * Math.PI); k.m.g.position.y = Math.sin(q * Math.PI) * .6; } };
    Babak.play([...this.thiefRun(true, [walk(k.m, [[-5.4, 2], [-5.2, 7], [-4.6, 11.9]], 4.6, { p: k, late: .3 })]), kick, fall(T_, -1), { t: .9, start() { dust(-3.6, 14, 8); Story.torch.visible = false; Cam.set(-4, 12.6, .38); k.m.legs[1].rotation.x = 0; k.m.g.rotation.y = 1; k.face = 1; }, tick(q) { k.m.s.rotation.x = q * .55; k.m.arms[0].rotation.x = k.m.arms[1].rotation.x = q * .8; } }], () => { putPlayer(-3.3, 12.2, -4.6, 11.9); this.tokHero(); });
  },
  thiefGone(chased) {
    const T_ = this.thief, r = homeRect(), f = this.loot; if (f) { Babak.carry(f.t); const g = House.items.get(f.id); if (g) g.visible = false; } this.sack.visible = true;
    if (chased) return Babak.play([...this.thiefRun(false), { t: .9, start() { T_.g.visible = false; Cam.follow(player.g, .5); }, tick(k, dt, t) { player.s.rotation.x = .4 + Math.sin(t * 9) * .06; } }], () => this.robbed());
    Babak.play([{ t: .7, start: () => { putPlayer(-11.1, r.z0 + .5, -8.6, 5.7); Cam.set(HOME.x, 5.6, .4); }, tick() { player.s.scale.y = .72; } }, { ...walk(T_, [[-8.6, 5.7], [-8.4, 5], [-8.6, 5.7], [HOME.x, r.z1 - 1], [HOME.x, 9.4], [-7, 10.2], [-4, 10.2], [-3.7, 14], [-4.4, 21]], 2.7, { sneak: 1, load: true }), start: () => Cam.follow(T_.g, .46) }], () => { T_.g.visible = false; this.robbed(); });
  },

  /* ---------- Fire ---------- */
  fireSpots() { const r = homeRect(), w = r.x1 - r.x0, d = r.z1 - r.z0; return [[.15, 1, 1.2], [.85, 1, 1.4], [1, .6, 1], [1, .15, 1.5], [.5, .1, 3.2], [.2, .5, 3.4], [.75, .55, 3.5], [0, .5, 1.3]].map(([a, b, y]) => ({ x: r.x0 + w * a, z: r.z0 + d * b, y, on: false })); },
  fireIn() {
    putPlayer(-5.2, 9.6, HOME.x, 5.5); const L = this.fireSpots(); this.preFire = { list: L }; Babak.dirty = true;
    Babak.play([shot(HOME.x, 5.6, .42, 5, .8), { t: 3, tick(k, dt) { L.forEach((f, i) => { if (!f.on && k > (i + .5) / 9) { f.on = true; hiss(.5, .35, 900); } }); if (Math.random() < dt * 7) hiss(.08, .3, 2500); Cam.set(HOME.x, 5.6, .42 + k * .2, 3); } }, wait(.6, () => { bring(1, -4.2, 8.2, HOME.x, 5.5); bring(0, -3.4, 9.8, HOME.x, 5.5); say3D('API!', -4.2, 2.8, 8.2); })]);
  },
  fireCrew() { // whoever came to help stands round the house with a bucket
    const at = [[-5.6, 6.6], [-13.4, 6.4], [-6, 9.4], [-13, 9]]; let n = 0; for (const id of this.geng()) { const i = people.findIndex(p => p.name === NAMES[id]); if (i >= 0 && i !== 6 && !people[i].off && n < 4) { bring(i, ...at[n++], HOME.x, 5.5); } } Cam.set(-8.6, 4.4, .82, 3);
  },
  collapse(done) { const parts = House.parts; Babak.play([{ t: 1.7, start() { Cam.set(HOME.x, 5.6, .46, 4); note(70, 30, 1.6, .5, 'sawtooth'); hiss(1.6, .7, 400); }, tick(k) { for (const m of parts) { m.position.set((Math.random() - .5) * .12, -k * k * 2.6, (Math.random() - .5) * .12); } if (Math.random() < .35) dust(HOME.x + (Math.random() - .5) * 4, 5.5 + (Math.random() - .5) * 4, 2, 1); }, end() { for (const m of parts) m.position.set(0, 0, 0); dust(HOME.x, 5.5, 12, .8); } }], () => { done(); Cam.set(HOME.x, 5.8, .42); }); },

  /* ---------- Tok collapses, ambulance ---------- */
  tokFalls() {
    this.setTok('well'); Tok.toYard(); const k = people[3], m = k.m, am = this.ambulance; quiet2(k); putPlayer(-1.4, 1.6, -5, 1); bring(1, -8, 1);
    Babak.play([shot(-5.2, .9, .4, 4), walk(m, [[-5.6, .4], [-5.1, 1.1], [-4.7, 1.3]], .9, { p: k }), { t: 1.1, start: () => say3D('…', -4.7, 2.6, 1.3), tick(q, dt, t) { m.s.rotation.z = Math.sin(q * 9) * .2; m.s.rotation.x = q * .3; } }, { ...fall(m), start() { say3D('TOK!', -1.6, 2.6, 1.6); note(140, 40, .5, .35); } }, both(walk(people[1].m, [[-8, 1], [-5.5, .5]], 4, { p: people[1] }), walk(player, [[-1.4, 1.6], [-2.9, .5]], 3)), wait(1),
      { t: .1, start() { Babak.siren = true; } }, ...drive(am, WAY, 2.6), wait(1, () => { Cam.set(-3.4, -.6, .5); }), wait(.6, () => { this.setTok('hospital'); m.g.rotation.x = 0; m.s.rotation.set(0, 0, 0); }), ...drive(am, [...WAY].reverse(), 2.2, true), wait(.2, () => { am.visible = false; Babak.siren = false; Cam.follow(player.g, .5); })]);
  },

  /* ---------- Tok's house is sold ---------- */
  sellShow() {
    if (indoors()) this.summon(); const c = TokHouse.covers, body = TOK.meshes.filter(m => !c.some(x => x.meshes.includes(m))); Babak.dirty = true;
    const lift = (ms, t) => ({ t, start() { hiss(.4, .4, 700); note(220, 90, .3, .2, 'square'); }, tick(k) { for (const m of ms) { m.position.y = k * k * 7; m.position.x = k * k * 5; } if (Math.random() < .2) dust(-12 + (Math.random() - .5) * 8, -8.5 + (Math.random() - .5) * 5, 1, 1.6); }, end() { for (const m of ms) { m.visible = false; m.position.set(0, 0, 0); } } });
    Babak.play([shot(-12, -7, .82, 3), ...['roof', 'S', 'E', 'W', 'N'].map(id => lift(c.find(x => x.id === id).meshes, id === 'roof' ? .9 : .45)), lift(body, .8), { t: .9, start: () => { this.sellHouse(); note(90, 50, .3, .4); }, tick: k => { this.lot.position.y = (1 - k) ** 2 * 5; }, end: () => { this.lot.position.y = 0; dust(-12, -4, 8); } }, wait(.7)]);
  },
  landShow() {
    const s = this.lot, j = s.jual; putPlayer(-12, -1.6, -12, -4); if (this.tokWell()) { bring(3, -10.2, -1.8, -12, -4); quiet2(people[3]); } else bring(0, -10.2, -1.8, -12, -4); Babak.dirty = true;
    Babak.play([shot(-12, -4.4, .5, 3), { t: .8, start() { note(200, 60, .3, .35, 'square'); }, tick(k) { j.position.y = -k * k * 2.6; }, end() { j.position.y = 0; dust(-12, -4, 8); Story.landSign(); s.mine.position.y = 5; } }, { t: .8, tick(k) { s.mine.position.y = (1 - k) ** 2 * 5; }, end() { s.mine.position.y = 0; dust(-12, -4, 10); tune([523, 659, 784, 1047]); } }, wait(.8, () => { bring(1, -14, -1.6, -12, -4); bring(2, -13.6, -.4, -12, -4); Cam.set(-12, -3, .42); })], () => this.landBought());
  },
  // Whoever has something to say about the land walks up to the player first
  comeOver(i) {
    const p = people[i], g = player.g.position; if (Math.hypot(p.x - g.x, p.z - g.z) < 3.5) return; if (i === 3) Tok.wakeUp(); bring(i, -3.6, -1.6, -12, -4); quiet2(p);
    Babak.play([shot(-11.4, -3.2, .5, 3, .4), walk(p.m, [[-3.6, -1.6], [-7.4, -2.2], [-10.3, -2.2]], 3.4, { p }), wait(.2, () => { p.face = -1.2; p.m.g.rotation.y = -1.2; })]);
  },
  // The villagers gather round for either job
  gotong() { putPlayer(-11.9, .7, -12, -6); freeSpot(); [[3, -10.4, .5], [0, -9.3, .6], [1, -13.6, .7], [2, -13, 1.6]].forEach(([i, x, z]) => { if (i !== 3 || this.tokWell()) { bring(i, x, z, -12, -6); if (i === 3) quiet2(people[3]); } }); Babak.dirty = true; },
  buildTok() {
    const c = TokHouse.covers, body = TOK.meshes.filter(m => !c.some(x => x.meshes.includes(m))), L = this.lot; for (const x of c) { x.k = 1; House.fade(x); } this.gotong();
    const drop = (ms, t) => ({ t, start() { for (const m of ms) { m.position.set(0, 8, 0); m.visible = true; } }, tick(k) { for (const m of ms) m.position.y = (1 - k) ** 2 * 8; if (Math.random() < .2) dust(-12 + (Math.random() - .5) * 8, -8.5 + (Math.random() - .5) * 5, 1, .6); }, end() { for (const m of ms) m.position.y = 0; hiss(.25, .5, 600); note(150, 70, .2, .35, 'square'); dust(-12 + (Math.random() - .5) * 7, -5, 4); } });
    Babak.play([shot(-12, -5.4, .82, 3), { t: .7, tick(k) { L.position.y = -k * k * 3; }, end() { L.visible = false; L.position.y = 0; } }, drop(body, 1), ...['N', 'W', 'E', 'S', 'roof'].map(id => drop(c.find(x => x.id === id).meshes, id === 'roof' ? 1 : .5)), wait(.1, () => { this.raiseHouse(); this.gotong(); tune([523, 659, 784, 1047]); }), wait(1.1, () => { for (const i of [0, 1, 2]) say3D('♥', people[i].x, 2.4, people[i].z); })], () => this.tokBuilt());
  },
  buildKebun() {
    S.tapak = 'kebun'; Garden.expand(); const B = Garden.beds.slice(12), F = Garden.fence, L = this.lot; for (const b of B) b.g.scale.setScalar(.001); F.position.y = -1.6; this.gotong();
    Babak.play([shot(-12, -5.6, .72, 3), { t: .6, tick(k) { L.batu.position.y = L.mine.position.y = -k * k * 3; }, end() { L.batu.position.y = L.mine.position.y = 0; Story.landSign(); L.kebun.position.y = 6; } }, { t: 2.8, tick(k) { B.forEach((b, i) => { const q = clamp(k * 13 - i, 0, 1); if (q > 0 && b.g.scale.x < .01) { dust(b.g.position.x, b.g.position.z, 2, .2); hiss(.12, .35, 500); } b.g.scale.setScalar(Math.max(.001, q)); }); }, end() { B.forEach(b => b.g.scale.setScalar(1)); } }, { t: .9, tick(k) { F.position.y = -1.6 * (1 - k) ** 2; L.kebun.position.y = (1 - k) ** 2 * 6; }, end() { F.position.y = L.kebun.position.y = 0; dust(-14.4, -4, 6); tune([523, 659, 784, 1047]); } }, wait(.9)], () => this.kebunBuilt());
  },
  senahMoves() {
    const s = people[0], pots = Babak.pots; bring(0, -3.8, 10.2, HOME.x, 9); quiet2(s); putPlayer(-7.6, 9.9, -4, 10); pots.visible = true; Babak.dirty = true; Tok.hold = 30;
    Babak.play([{ t: .7, start: () => Cam.follow(s.m.g, .42, 9) }, { ...both(walk(s.m, [[-3, 16], [-3.8, 10.6], [-6.2, 10.1]], 2.2, { p: s }), { t: 4, tick(k, dt, t) { pots.position.set(s.x, 1.86, s.z); pots.rotation.z = Math.sin(t * 8) * .05; pots.rotation.y = s.face; } }) }, wait(.4, () => { bring(3, -8.3, 9.7, -6, 10); people[3].m.g.visible = true; bring(2, -5, 11.6, -7, 9.9); Cam.set(-6.6, 10, .44); })]);
  },

  /* ---------- Small events ---------- */
  durianDrop() { const d = Babak.durian; d.visible = true; Babak.dirty = true; Babak.play([shot(6, -12.4, .55, 5), { t: .8, tick(k) { d.position.set(6.4, lerp(13, 4.1, k * k), -13); d.rotation.x = k * 4; }, end() { say3D('GEDEBUK!', 6.4, 5, -13); note(120, 40, .4, .5, 'square'); dust(6.4, -13, 7, 4); } }, { t: .9, tick(k) { d.position.set(6.4 - k * 1.2, k < .5 ? 4.1 - k * 2.6 : Math.max(.3, 2.8 - (k - .5) * 5), -13 + k * 3.6); d.rotation.x = k * 9; }, end() { d.position.y = .3; } }]); },
  ghostShow() {
    const g = Babak.ghost; this.hourBack = S.hour; S.hour = 21; g.visible = true; Babak.dirty = true; putPlayer(2.4, -11.8, 1, -15.2); bring(2, 3.8, -11.3, 1, -15.2); const a = people[2]; quiet2(a);
    Babak.play([shot(1.6, -13.4, .45, 9), { t: 2.6, start: () => note(400, 180, 1.6, .12), tick(k, dt, t) { g.position.set(1 + Math.sin(t * 1.4) * .5, .7 + Math.sin(t * 2.2) * .25, -14 + k * .8); g.rotation.z = Math.sin(t * 2) * .15; } }, { ...both(walk(a.m, [[3.8, -11.3], [6, -8.6], [9, -7.4]], 5, { p: a }), walk(player, [[2.4, -11.8], [3.2, -8.8]], 5)), start() { say3D('AAAAA!', 3.6, 2.6, -11.4); note(900, 300, .7, .25, 'sawtooth'); } }, { t: 1.1, start() { say3D('HACHUM!', 1, 3, -13.2); hiss(.3, .6, 3000); }, tick(k) { g.scale.y = 1 - Math.sin(k * Math.PI) * .3; }, end() { g.scale.y = 1; } }]);
  },
  slipperShow() { const p = Babak.pile, x = homeRect().x1 + .9; p.visible = true; p.position.set(x, 0, 5.4); cat.scene = true; cat.g.position.set(x, .24, 5.4); cat.g.rotation.y = 1; Babak.dirty = true; putPlayer(x + 1.7, 6, x, 5.4); Babak.play([shot(x + .4, 5.6, .32, 5, 1.6)]); },
  roosterShow() { const r = flock[0]; this.hourBack = S.hour; S.hour = 3; r.g.position.set(-6.8, 0, 2.2); r.wait = 5; Babak.dirty = true; Babak.play([shot(-6.8, 2.2, .32, 9), { t: 1.7, start() { say3D('KUKUKUUU!', -6.8, 1.7, 2.2); [620, 780, 940, 700].forEach((f, i) => note(f, f * .9, .3, .2, 'square', i * .22)); }, tick(k) { r.b.rotation.x = -Math.sin(k * Math.PI) * .6; } }]); },
  ybFall() { this.hourBack = null; Babak.dirty = true; const y = Babak.yb; y.g.visible = true; y.g.rotation.set(0, 0, 0); Babak.play([{ t: .5, start: () => Cam.follow(y.g, .42, 7) }, walk(y, [[-2, -18.4], [3, -18.8], [8, -19]], 2.4), { ...fall(y), end() { say3D('KEDEBUSH!', 8, 2, -18.6); splash(); dust(8, -18, 8, .3); } }, wait(1)]); },
  lumbaShow(mud) {
    const c = this.sport; people[6].off = true; people[6].m.g.visible = false; if (mud) return Babak.play([...drive(c, [[14, -9.6], [20, -8], [24.4, -3]], 1.7, false, true), { t: 1.1, start() { say3D('SPLASH!', 26, 2.4, -1.5); splash(); hiss(1, .6, 900); }, tick(k) { c.position.set(lerp(24.4, 28.6, k), Math.sin(k * Math.PI) * 1.8 - k * .45, lerp(-3, -8.4, k)); c.rotation.set(k * .28, 2.4, k * .2); if (k > .9) dust(28.6, -8.4, 1); } }, shot(29, -8, .5, 4, 1.4)]);
    Babak.play([...drive(c, [[-1.7, -4.6], [-1.7, -9], [-2.8, -14.5]], 1.4, false, true), { t: .8, start() { say3D('KRAKKK!', -2.8, 2.6, -14.5); note(110, 40, .5, .5, 'square'); dust(-2.8, -14.5, 10); }, tick(k) { c.rotation.x = Math.sin(k * Math.PI) * -.25 - .1; c.position.y = .14; } }, wait(.6)]);
  }
});

/* ---------- Hook the scenes into the story ---------- */
{
  // The event itself starts only when its opening scene has finished
  const before = (o, k, f) => { const g = o[k].run || o[k], h = function (...a) { f.call(this, ...a); if (!Babak.q) return g.apply(this, a); const p = Babak.then; Babak.then = () => { p?.(); g.apply(this, a); }; }; if (o[k].run) o[k].run = h; else o[k] = h; };
  // Move the scene behind a short fade unless the screen is already dark
  const stage = (o, k, f) => { const g = o[k]; o[k] = function (...a) { const go = () => { f.call(Story); g.apply(this, a); }; Story.dark ? go() : Story.fadeTo(go); }; };
  before(EVENTS, 'thief', function () { this.thiefIn(); }); before(EVENTS, 'fire', function () { this.fireIn(); }); before(EVENTS, 'hospital', function () { this.tokFalls(); });
  before(EVENTS, 'sick', function () { Babak.dirty = true; Cam.set(-6.4, -.6, .4); }); before(EVENTS, 'monsoon', function () { putPlayer(-15.6, 9.2, -14.4, 9.6); freeSpot(); bring(1, -14.4, 9.6, -15.6, 9.2); });
  before(Story, 'reveal', function () { this.senahMoves(); });
  stage(SMALL, 'slippers', () => { putPlayer(4.9, -9.2, 3.6, -10.3); }); stage(SMALL, 'kahwin', () => { putPlayer(4.9, -9.2, 3.6, -10.3); bring(1, 5.9, -10, 4.4, -9.8); });
  stage(SMALL, 'ghost', () => { putPlayer(21.1, 7.2, 22.4, 7); }); stage(SMALL, 'viral', () => { putPlayer(21.1, 7.2, 22.4, 7); });
  stage(SMALL, 'durian', () => { putPlayer(5.6, -8.6, 4.6, -10); bring(1, 6.4, -9.9, 5, -9.4); Story.durianDrop(); }); stage(SMALL, 'yb', () => { putPlayer(4.9, -9.2, 3.6, -10.3); });
  stage(SMALL, 'rooster', () => { putPlayer(-5.2, 3.2, -6.8, 2.2); bring(0, -6.2, 4, -6.8, 2.2); Story.roosterShow(); });
  const sf = Story.startFire; Story.startFire = function () { this.preFire = null; sf.call(this); this.fireCrew(); };
  const ef = Story.endFire; Story.endFire = function (saved) { if (saved) { Cam.set(HOME.x + 1.5, 7, .5); return ef.call(this, true); } this.fire = null; $('firebar').hidden = true; document.body.classList.remove('fire'); path = []; this.job = null; this.collapse(() => ef.call(this, false)); };
  const fl = Story.startFlood; Story.startFlood = function (safe, then) { this.floodSafe = safe; fl.call(this, safe, () => { document.body.classList.remove('cut'); for (const b of Garden.beds) { b.plant.position.set(0, .13, 0); b.plant.rotation.z = 0; } then(); }); };
  const gt = Story.gather; Story.gather = function (...a) { for (const p of people) { if (p.rest) Object.assign(p, p.rest); p.rest = p.way = null; p.scene = false; } Cam.set(a[0][0], a[0][1] + .6, .52, 1.4); gt.apply(this, a); }; const cp = Story.couple; Story.couple = function () { const p = people[0]; if (p.rest || p.way || p.scene) return; cp.call(this); };
}
Object.assign(Babak, {
  init() {
    const lam = () => new T.MeshLambertMaterial({ vertexColors: true }), add = (f, parent = scene) => { const g = new T.Group(), r = new T.Group(); f(r); bake(r, g, lam()); g.visible = false; parent.add(g); this.props.push(g); return g; };
    const th = Story.thief; Story.sack = part(th.s, '#c9a96b', ballG, 0, 1.15, -.38, .3, .34, .26); Story.sack.visible = false; Story.torch = new T.Group(); th.arms[1].add(Story.torch); part(Story.torch, '#d9dee2', new T.CylinderGeometry(.05, .04, .2, 8), 0, -.5, .1).rotation.x = Math.PI / 2;
    { const beam = new T.Mesh(new T.ConeGeometry(.75, 2.6, 16, 1, true).translate(0, -1.3, 0), new T.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); beam.rotation.x = -1.15; beam.position.set(0, -.5, .2); Story.torch.add(beam); } Story.torch.visible = false;
    this.pots = add(r => { for (const [c, w, y] of [['#aeb7bd', .42, .16], ['#d9a23f', .35, .44], ['#aeb7bd', .28, .68]]) { cyl(r, c, w, w * .86, .28, 0, y, 0, 16); cyl(r, '#8d979e', w + .03, w + .03, .03, 0, y + .14, 0, 16); } });
    this.durian = add(r => { ball(r, '#a8a03c', .34, .42, .34, 0, 0, 0); for (let i = 0; i < 40; i++) { const a = i * 2.4, y = 1 - i / 20, s = Math.sqrt(Math.max(0, 1 - y * y)), m = mesh(coneG, '#8c8a2e', Math.cos(a) * s * .34, y * .42, Math.sin(a) * s * .34, r); m.scale.setScalar(.6); m.rotation.set(Math.sin(a) * s * 1.5, 0, -Math.cos(a) * s * 1.5); } });
    this.ghost = add(r => { ball(r, '#ffffff', .34, .36, .34, 0, 1.35, 0); cyl(r, '#ffffff', .3, .75, 1.3, 0, .68, 0, 14); }); this.pile = add(r => { for (let i = 0; i < 14; i++) { const a = i * 2.4, d = .12 + (i % 5) * .13, m = ball(r, ['#3f78c9', '#e5484d', '#ffd84d', '#2f9e8f', '#8a5fb0'][i % 5], .13, .04, .28, Math.cos(a) * d, .05 + (i % 3) * .07, Math.sin(a) * d, true); m.rotation.y = a; } });
    this.yb = person({ shirt: '#2f5fa8', skirt: '#23262e', songkok: true, skin: '#c98d5e' }); this.yb.g.visible = false; fuse(this.yb.g); this.props.push(this.yb.g);
    Story.ambulance = add(r => { box(r, '#f7f7f2', 1.9, 1.5, 3.8, 0, 1.15, -.2); box(r, '#f7f7f2', 1.85, .8, 1, 0, .8, 2.1); box(r, '#8fc3d6', 1.6, .55, .1, 0, 1.45, 1.75); for (const x of [-.96, .96]) { box(r, '#e5232f', .04, .26, 3.8, x, 1, -.2); box(r, '#e5232f', .05, .5, .16, x, 1.55, -.8); box(r, '#e5232f', .05, .16, .5, x, 1.55, -.8); } for (const x of [-.85, .85]) for (const z of [-1.3, 1.6]) cyl(r, '#25272b', .38, .38, .25, x, .38, z, 14).rotation.z = Math.PI / 2; });
    this.beacon = new T.Mesh(ballLow, new T.MeshBasicMaterial({ color: '#ff3030' })); this.beacon.scale.set(.4, .14, .2); this.beacon.position.set(0, 2, .6); Story.ambulance.add(this.beacon);
    { const r = new T.Group(); box(r, '#3f78c9', 1, .34, 1.32, 0, .13, 0); box(r, '#4a86d8', .84, .2, 1.24, 0, .38, .01); box(r, '#5b95e4', .6, .1, 1.14, 0, .52, .02); box(r, '#fffaf0', 1.02, .35, .16, 0, .135, -.6); box(r, '#fffaf0', .86, .205, .15, 0, .385, -.55); for (const x of [-.25, .1, .36]) box(r, '#ffd84d', .05, .345, 1.1, x, .132, .1); this.quilt = new T.Group(); bake(r, this.quilt, lam()); } this.quilt.visible = false; scene.add(this.quilt); this.mat = House.model('tidur'); this.mat.visible = false; scene.add(this.mat); this.props.push(this.quilt, this.mat);
    $('skip').onclick = () => { wake(); this.skip(); };
  },
  extra(dt, t) { dustStep(dt); if (this.siren) { this.beacon.material.color.set(Math.sin(t * 14) > 0 ? '#ff3030' : '#3a7bff'); if ((this.sn = (this.sn || 0) - dt) < 0) { this.sn = .62; note(this.hi ? 760 : 560, this.hi ? 760 : 560, .55, .07, 'triangle'); this.hi = !this.hi; } } if (!this.q && player.s.scale.y < .8) player.s.scale.y = 1; }
});
