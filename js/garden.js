/* Kampungku - the kebun beside the small house: plant, water, harvest, sell.
   A plot is { c: crop or null, g: growth 0-1, w: water 0-1, mine: planted by the player }.
   secs is how long a crop takes to ripen while its soil is wet. */
const CROPS = {
  cili: { n: 'Cili', e: 'Chilli', seed: 3, sell: 3, yield: 3, secs: 40 },
  terung: { n: 'Terung', e: 'Aubergine', seed: 4, sell: 5, yield: 2, secs: 55 },
  jagung: { n: 'Jagung', e: 'Sweetcorn', seed: 5, sell: 7, yield: 2, secs: 75 }
};
const WET_SECS = 45; // how long one watering lasts
const PLOTS = []; for (const z of [3.7, 5.4, 7.1]) for (const x of [-21, -19.5, -18, -16.5]) PLOTS.push([x, z]);
for (const [x, z] of PLOTS) solidBox(x - .45, x + .45, z - .3, z + .3);

const Garden = {
  proto: {}, beds: [], marks: [], seed: 'cili', job: null, near: false,

  /* ---------- Models: each crop has a sprout, a young and a ripe form ---------- */
  models() {
    const four = [[-.3, -.22], [.3, -.22], [-.3, .22], [.3, .22]];
    const sprout = (g, c) => { for (const [x, z] of four) for (const k of [-1, 1]) { const l = ball(g, c, .1, .025, .055, x + k * .07, .12, z, true); l.rotation.z = k * .5; } };
    const round = (g, c, r, y) => { for (const [x, z] of four) { cyl(g, '#7f9a3e', .025, .035, y, x, y / 2, z, 5); ball(g, canopy(c), r, r * .85, r, x, y, z, true).userData.sw = .015; } };
    const corn = (g, h, n, s) => { for (const [i, [x, z]] of four.entries()) { cyl(g, '#8fb84a', .03, .045, h, x, h / 2, z, 6); for (let k = 0; k < n; k++) { const l = mesh(bananaLeaf, leaf(k % 2 ? '#86bb3f' : '#74ab3a'), x, h * (.2 + k / n * .7), z, g); l.scale.setScalar(s); l.rotation.y = k * 2.1 + i; l.userData.sw = .03; } } };
    const make = {
      cili: [g => sprout(g, '#8ed04a'), g => round(g, '#6fae3c', .19, .3), g => { round(g, '#5f9f3a', .25, .42); for (const [x, z] of four) for (let k = 0; k < 5; k++) { const a = k * 1.257 + x * 3, m = ball(g, k % 4 ? '#e5352f' : '#f0862c', .038, .12, .038, x + Math.cos(a) * .24, .36 + (k % 2) * .13, z + Math.sin(a) * .24, true); m.rotation.z = Math.cos(a) * .35; } }],
      terung: [g => sprout(g, '#7cc05a'), g => { round(g, '#5f9f55', .21, .3); for (const [x, z] of four) ball(g, '#b48be0', .06, .04, .06, x + .05, .5, z + .05, true); }, g => { round(g, '#4f8f4a', .27, .42); for (const [x, z] of four) for (let k = 0; k < 3; k++) { const a = k * 2.1 + z * 4, X = x + Math.cos(a) * .27, Z = z + Math.sin(a) * .27; ball(g, '#6a3a94', .075, .15, .075, X, .33, Z, true); ball(g, '#8fc45a', .055, .035, .055, X, .47, Z, true); } }],
      jagung: [g => sprout(g, '#a5d850'), g => corn(g, .6, 3, .2), g => { corn(g, 1.35, 5, .3); for (const [x, z] of four) { for (const k of [-1, 1]) { const c = ball(g, '#f5cd3a', .07, .17, .07, x + k * .08, .72 + k * .1, z + .07, true); c.rotation.z = -k * .3; const b = ball(g, '#9ccb52', .08, .1, .075, x + k * .06, .6 + k * .1, z + .07, true); b.rotation.z = -k * .3; } for (let k = 0; k < 3; k++) { const t = cyl(g, '#e6c877', .01, .02, .26, x + (k - 1) * .05, 1.46, z, 4); t.rotation.z = (1 - k) * .4; } } }]
    };
    for (const c in make) this.proto[c] = make[c].map(f => { const raw = new T.Group(), g = new T.Group(); f(raw); bake(raw, g, GROUPS.solid); return g; });
  },
  bed(i) {
    const [x, z] = PLOTS[i], g = new T.Group(), raw = new T.Group(); g.position.set(x, H(x, z), z); scene.add(g);
    box(raw, '#ffffff', 1.22, .12, 1.02, 0, .03, 0); for (const k of [-.22, .22]) { const r = cyl(raw, '#f2e6da', .13, .13, 1.08, 0, .06, k, 8); r.rotation.z = Math.PI / 2; }
    const mat = new T.MeshLambertMaterial({ vertexColors: true, color: '#b07a4c' }); bake(raw, g, mat); const plant = new T.Group(); plant.position.y = .13; g.add(plant);
    return { g, mat, plant, shown: '', grow: 1, wet: 0 };
  },
  /* Twelve more plots on Tok's old land, inside their own fence */
  grown: false,
  expand() {
    if (this.grown) return; this.grown = true; const raw = new T.Group(); this.fence = new T.Group();
    for (const z of [-10.2, -8.5, -6.8]) for (const x of [-14.25, -12.75, -11.25, -9.75]) { PLOTS.push([x, z]); solidBox(x - .45, x + .45, z - .3, z + .3); this.beds.push(this.bed(PLOTS.length - 1)); this.marks.push(this.mark()); if (S.plots.length < PLOTS.length) S.plots.push({ c: null, g: 0, w: 0, mine: false }); }
    box(raw, '#d2aa70', 7.4, .02, 6.6, -12, .02, -8.2);
    const run = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.5), a = Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); cyl(raw, '#b5764a', .09, .11, 1, x, .45, z, 7); solid(x, z, .2); if (i < n) for (const y of [.4, .75]) box(raw, '#cd9060', L / n, .1, .07, lerp(x0, x1, (i + .5) / n), y, lerp(z0, z1, (i + .5) / n)).rotation.y = -a; } };
    run(-16, -11.7, -8, -11.7); run(-16, -11.7, -16, -4.7); run(-8, -11.7, -8, -4.7); run(-16, -4.7, -13.2, -4.7); run(-10.8, -4.7, -8, -4.7); // the gap faces the yard
    bake(raw, this.fence, new T.MeshLambertMaterial({ vertexColors: true })); scene.add(this.fence); refreshGrid();
  },
  mark() { const e = document.createElement('div'); e.className = 'mark'; e.hidden = true; $('tags').append(e); return e; },
  stage: p => p.g >= 1 ? 2 : p.g > .4 ? 1 : 0,
  show(i) {
    const p = S.plots[i], b = this.beds[i], key = p.c ? p.c + this.stage(p) : ''; if (key === b.shown) return;
    b.shown = key; b.plant.clear(); b.grow = .3; if (key) b.plant.add(this.proto[p.c][this.stage(p)].clone());
  },

  /* ---------- Clicking a plot ---------- */
  hit() { // which plot is under the ray set by target()
    const on = ray.intersectObjects(this.beds.map(b => b.plant), true)[0]; if (on) { let o = on.object; while (o && !this.beds.some(b => b.plant === o)) o = o.parent; return this.beds.findIndex(b => b.plant === o); }
    if (!ray.ray.intersectPlane(plane, hit)) return -1; return PLOTS.findIndex(([x, z]) => Math.abs(hit.x - x) < .66 && Math.abs(hit.z - z) < .62);
  },
  use(i) {
    const [x, z] = PLOTS[i]; walkTo(x, z + .85, () => {
      faceTo = Math.PI; const p = S.plots[i], c = CROPS[p.c];
      if (!p.c) { if (!S.seeds[this.seed]) return hint(`Benih ${CROPS[this.seed].n.toLowerCase()} dah habis. Pilih benih lain atau tekan Beli benih.`); return this.job = { do: 'plant', i, t: 0, len: .8 }; }
      if (p.g >= 1) return this.job = { do: 'harvest', i, t: 0, len: .7 };
      if (p.w < .55) return this.job = { do: 'water', i, t: 0, len: 1.3 };
      hint(`${c.n} tengah membesar. Lebih kurang ${Math.ceil((1 - p.g) * c.secs)} saat lagi, asalkan tanah basah.`);
    });
  },
  finish({ do: d, i }) {
    const p = S.plots[i], [x, z] = PLOTS[i];
    if (d === 'plant') { S.seeds[this.seed]--; Object.assign(p, { c: this.seed, g: 0, mine: true }); note(260, 180, .1, .16, 'triangle'); hint(p.w > .1 ? `${CROPS[p.c].n} dah ditanam. Tanah pun dah basah.` : `${CROPS[p.c].n} dah ditanam. Klik lagi untuk siram.`); }
    if (d === 'water') { p.w = 1; hint('Dah siram. Pokok membesar selagi tanah gelap dan basah.'); }
    if (d === 'harvest') { const c = CROPS[p.c]; S.basket[p.c] = (S.basket[p.c] || 0) + c.yield; pop(`+${c.yield} ${c.n}`, x, 1.2, z); tune([587, 784]); if (p.mine) finish('garden'); Object.assign(p, { c: null, g: 0, mine: false }); if (++S.picked >= 5) achieve('petani'); hint('Masuk bakul. Mak Cik Senah beli sayur segar.'); }
    this.show(i); this.bar();
  },

  /* ---------- Money ---------- */
  // Mak Cik Senah pays less when the village hates you
  worth: () => Math.round(Object.entries(S.basket).reduce((s, [c, n]) => s + n * CROPS[c].sell, 0) * (level()[1] === 'benci' ? .5 : level()[1] === 'sayang' ? 1.2 : 1)),
  sell() { // true when Mak Cik Senah took the basket
    const rm = this.worth(); if (!rm) return false; S.money += rm; S.basket = {}; const p = people[0]; talking = p; const b = $('talk');
    b.innerHTML = `<b>${p.name}</b>${level()[1] === 'benci' ? `Letak situ. RM ${rm} ja. Tak suka, bawak balik.` : `Amboi, segaq sungguh sayuq hang! Mak Cik ambik semua. Nah, RM ${rm}. Toksah kira, betoi dah.`}`; b.hidden = false; hint(''); tune([784, 988, 1175]); this.bar(); Hati.acts(p); Hati.daily('jual', 2, 'Jual sayur segar kat warung'); return true;
  },
  bar() {
    if (!this.near) return; const pics = House.thumbs(), rm = this.worth();
    $('seeds').innerHTML = Object.entries(CROPS).map(([k, c]) => `<button data-c="${k}" aria-pressed="${k === this.seed}"><img src="${pics[k]}" alt=""><span>${c.n}<small>${S.seeds[k] || 0} benih</small></span></button>`).join('');
    $('gSell').hidden = !rm; $('gSell').textContent = `Jual bakul, RM ${rm}`;
  },

  /* ---------- Every frame ---------- */
  update(dt, t) {
    const P = player.g.position, near = !House.inside && (P.x > -23 && P.x < -14.2 && P.z > 1.6 && P.z < 9.8 || this.grown && P.x > -16.6 && P.x < -7.4 && P.z > -12.2 && P.z < -3.6);
    if (near !== this.near) { this.near = near; document.body.classList.toggle('garden', near); if (near) { this.bar(); hint('Kebun kau. Pilih benih, lepas tu klik petak kosong.'); } }
    S.plots.forEach((p, i) => {
      const b = this.beds[i]; if (W.rain > .5) p.w = 1; else if (p.w > 0) p.w = Math.max(0, p.w - dt / WET_SECS);
      if (p.c && p.g < 1 && p.w > 0 && S.started) p.g = Math.min(1, p.g + dt / CROPS[p.c].secs); this.show(i);
      b.wet = lerp(b.wet, smooth(0, .3, p.w), Math.min(1, dt * 3)); b.mat.color.set('#b98456').lerp(this.dark, b.wet); b.grow = lerp(b.grow, 1, Math.min(1, dt * 5)); const s = b.grow * (p.g >= 1 ? 1 : .86 + .2 * (p.g > .4 ? (p.g - .4) / .6 : p.g / .4)); b.plant.scale.set(s, s, s);
      const m = this.marks[i], [x, z] = PLOTS[i], kind = !p.c ? '' : p.g >= 1 ? 'ripe' : p.w < .02 ? 'dry' : ''; m.hidden = !kind || !S.started || House.inside || Math.hypot(P.x - x, P.z - z) > 9; if (m.hidden) return;
      if (m.kind !== kind) { m.kind = kind; m.innerHTML = kind === 'ripe' ? '<svg viewBox="0 0 24 24"><path d="M5 13l5 5 9-11" fill="none" stroke="#5f9a2f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" fill="#3b9bd6"/></svg>'; }
      const [a, c] = toScreen(x, (p.c === 'jagung' && p.g > .4 ? p.g >= 1 ? 1.95 : 1.1 : .9) + Math.sin(t * 2.5 + i) * .05, z); m.style.transform = `translate(${a.toFixed(1)}px,${c.toFixed(1)}px) translate(-50%,-100%)`;
    });
    // The job in hand: bend to plant or pick, tip the can to water
    let j = this.job, bend = 0; if (j && path.length) j = this.job = null; this.can.visible = j?.do === 'water';
    if (j) {
      j.t += dt; const k = Math.min(1, j.t / j.len), arc = Math.sin(k * Math.PI); player.hold = true;
      if (j.do === 'water') { player.arms[1].rotation.x = -1.15; this.can.rotation.x = .25 + arc * .75; if (k > .15 && k < .9 && Math.random() < dt * 8) hiss(.12, .1, 3200); } else { bend = arc * .5; player.arms[1].rotation.x = -.5 - arc * .7; }
      if (j.t >= j.len) { this.job = null; this.finish(j); }
    }
    player.s.rotation.x = lerp(player.s.rotation.x, bend, Math.min(1, dt * 12));
    const pour = j?.do === 'water' && j.t > .2 && j.t < 1.15; this.drops.forEach((d, i) => { d.visible = pour; if (!pour) return; const [x, z] = PLOTS[j.i], f = (t * 2.4 + i / 14) % 1; d.position.set(x + Math.sin(i * 7.3) * .3 * (.4 + f), .95 - f * f * .8, z + .42 - f * .35 + Math.cos(i * 5.1) * .15); });
  },
  init() {
    this.dark = new T.Color('#6b4227'); this.models(); this.beds = PLOTS.map((_, i) => this.bed(i));
    this.marks = PLOTS.map(() => this.mark()); if (S.tapak === 'kebun') this.expand();
    this.can = pivot(player.arms[1], 0, -.48, .04); part(this.can, '#4c8fc4', new T.CylinderGeometry(.14, .16, .26, 12), 0, -.05, .16); const sp = part(this.can, '#4c8fc4', new T.CylinderGeometry(.02, .035, .34, 6), 0, .02, .43); sp.rotation.x = 1.05; const rose = part(this.can, '#cfe3ef', new T.CylinderGeometry(.06, .03, .05, 8), 0, .11, .58); rose.rotation.x = 1.05; const h = part(this.can, '#3a739f', new T.TorusGeometry(.12, .02, 5, 12, Math.PI), 0, .07, .16); h.rotation.y = Math.PI / 2; this.can.visible = false;
    const dm = new T.MeshBasicMaterial({ color: '#c4ecff' }); this.drops = Array.from({ length: 14 }, () => { const m = mesh(ballLow, dm, 0, 0, 0, scene); m.scale.set(.025, .06, .025); m.visible = false; return m; });
    $('seeds').onclick = e => { const c = e.target.closest('button')?.dataset.c; if (c) { this.seed = c; this.bar(); $('seeds').querySelector(`[data-c=${c}]`).focus({ preventScroll: true }); hint(S.seeds[c] ? `${CROPS[c].n} dipilih. Klik petak kosong untuk tanam.` : `Benih ${CROPS[c].n.toLowerCase()} dah habis. Tekan Beli benih.`); } };
    $('gBuy').onclick = () => House.shop('seeds'); $('gSell').onclick = () => act({ kind: 'talk', o: people[0] });
  }
};
