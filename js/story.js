/* Kampungku - the ten-day story: events, choices, consequences and endings.
   S.help lists who is on your side; they turn up in a crisis.
   All dialogue is in cerita.js. */
const LAST_DAY = 10;

const Story = {
  open: false, queue: [], crowd: [], fire: null, water: 3, flood: 0, chase: null, mourning: false, scene: null,

  /* ---------- Talking ---------- */
  say(who, ms, opts) {
    this.open = true; path = []; marker.visible = false; stopFishing(); closePanels(); $('talk').hidden = true; talking = null; hint(''); document.body.classList.add('telling');
    const o = opts || [['Teruskan', '', () => { }]], b = $('story'); b.hidden = false; b.querySelector('b').textContent = who; b.querySelector('b').hidden = !who; b.querySelector('p').textContent = nm(ms);
    if (Hati && who) b.querySelector('p').prepend(Hati.tone(who));
    $('opts').innerHTML = o.map(([m, info, , no], i) => `<button data-i="${i}" ${no ? 'disabled' : ''}>${m}${info || no ? `<small>${[info, no].filter(Boolean).join('. ')}</small>` : ''}</button>`).join('');
    $('opts').onclick = e => { const n = e.target.closest('button'); if (!n || n.disabled) return; const c = o[+n.dataset.i], d = c[4] ?? HATI_PILIHAN[c[0]]; this.close(); if (d) Hati.like(d, c[5] || c[0]); c[2](); if (!this.busy()) this.next(); }; $('opts').querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); note(330, 400, .1, .1, 'triangle');
  },
  // Several lines in a row, then `then`
  lines(list, then) { const [[w, m], ...rest] = list; this.say(w, m, [['Teruskan', '', () => rest.length ? this.lines(rest, then) : then?.()]]); },
  close() { this.open = false; $('story').hidden = true; document.body.classList.remove('telling'); },
  next() { const f = this.queue.shift(); if (f) f(); },
  add(f) { this.queue.push(f); if (!this.open && !this.busy()) this.next(); },
  busy() { return this.open || this.fire || this.chase || this.drive || this.flood > 0; },
  // Who actually turns up in a crisis: when the village hates you, only outcasts do
  geng() { return level()[1] === 'benci' ? S.help.filter(h => h === 'din' || h === 'boboy') : S.help; },
  side(...who) { for (const w of who) if (!S.help.includes(w)) { S.help.push(w); toast(`${NAMES[w]} sekarang geng kau!`); } this.draw(); },
  drop(...who) { S.help = S.help.filter(w => !who.includes(w)); },
  pay(n) { S.money = Math.max(0, S.money + n); tune(n > 0 ? [660, 880] : [440, 330]); },
  tokWell: () => S.tok === 'well',

  /* ---------- Days ---------- */
  plan() { // shuffled each game. Boboy asks for money before Tok is really ill, and the thief comes before the fire
    const mix = a => { for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let p, at = k => p.indexOf(k); do p = mix(['boboy', 'boboy2', 'sick', 'monsoon', 'jual', 'small', 'small']); while (at('boboy') > at('sick') || at('boboy2') < at('boboy') + 2 || at('sick') > 4);
    const [a, b] = mix([3, 4, 5, 6, 7, 8, 9]).slice(0, 2).sort((x, y) => x - y); S.nights = { [a]: 'thief', [b]: 'fire' }; return [null, 'intro', 'fake', ...p, 'end'];
  },
  newDay() {
    if (this.mourning) this.endMourning(); S.day++; S.hari = {}; if (S.hati < 40) S.hati += 2; Hati.fresh(); Hati.draw(); S.nightDone = false; if (S.din === 'worker') S.plots.forEach(p => p.w = 1);
    setWeather(pick2(['clear', 'clear', 'cloudy', 'mist']), true); nextWeather = 60; this.draw(); this.couple();
    if (S.tok === 'dead' && S.tape < TAPES.length && S.deathDay < S.day) this.add(() => this.tape());
    if (S.sold && !S.wed && !S.gone && this.tokWell()) this.add(() => this.reveal()); const id = S.plan[S.day]; if (id) this.add(() => this.run(id));
    if (Kalendar.date(S.day + 1).getDate() === Kalendar.GAJI) this.add(() => this.say('Khabar angin kampung', S.hykal ? 'Esok 25 hari bulan. Orang kampung dah mula ikat ayam masing-masing.' : 'Esok 25 hari bulan, gaji masuk. Tok asyik jenguk jalan. “Hykal selalu balik hari gaji,” katanya. Orang kampung lain terus simpan ayam dalam reban.'));
    for (const c of [EVENTS[S.plan[S.day + 1]]?.clue, EVENTS[S.nights[S.day]]?.clue]) if (c && Math.random() < .8) this.add(() => { const k = c(); if (k) this.say('Khabar angin kampung', k[0]); else this.next(); });
    if (S.din === 'worker') hint('Din dah siram kebun pagi-pagi tadi.');
  },
  run(id) { if ((id === 'fire' || id === 'thief') && S.gone || ['sick', 'fake', 'jual'].includes(id) && !this.tokWell() || id === 'hospital' && S.tok === 'dead') return id === 'fire' || id === 'thief' ? this.next() : this.small(); if (['fake', 'boboy', 'boboy2', 'sick', 'jual', 'intro'].includes(id)) this.summon(); if (id !== 'small') Kalendar.note(id); EVENTS[id].run.call(this); },
  small() { const left = Object.keys(SMALL).filter(k => !S.seen.includes(k)); if (!left.length) return this.next(); const k = pick2(left); S.seen.push(k); SMALL[k].call(this); },
  tonight() { const id = S.nights[S.day]; if (S.nightDone || !id) return false; S.nightDone = true; this.run(id); return true; },
  // Tapping a bed in daylight asks first, so a stray tap never costs a whole day
  bedAsk(bed) { if (this.busy()) return; if (S.hour > 7 && S.hour < 18) return this.say('', `Baru pukul ${Math.floor((S.hour + 11) % 12) + 1} ${S.hour < 12 ? 'pagi' : S.hour < 14 ? 'tengah hari' : 'petang'}. Kalau lelap sekarang, sedar-sedar dah esok.`, [['Tidur je la', 'Terus ke esok pagi', () => this.sleep(bed)], ['Tak jadi', '', () => { }]]); this.sleep(bed); },
  sleep(bed) {
    if (this.busy()) return; closePanels(); if (House.arranging) House.arrange(false); if (this.hykalDue() && S.hour < 19) { hint('Baru nak lelap… VROOOOM!'); return this.visit(); }
    bed ||= House.inside && Babak.ownBed(); bed ? Babak.tidur(bed, () => this.night(bed)) : this.night();
  },
  night(bed) {
    const wake = !S.nightDone && S.nights[S.day];
    this.fadeTo(() => {
      Babak.getUp(); const tok = bed?.tok;
      if (wake) { S.hour = 1.5; if (tok && wake === 'thief' && !S.gone) return this.say('', 'Pukul satu pagi kau terjaga. Teringat pintu rumah sendiri tak berkunci. Kau balik kejap, konon nak kunci. Sekali terlelap kat situ.', [['Zzz…', '', () => this.fadeTo(() => this.tonight())]]); return void this.tonight(); }
      S.hour = 6.9; hint(tok ? this.tokWell() ? 'Kau bangun, kopi dah siap atas meja. “Lena betul kau tidur, {nama}. Berdengkur mengalahkan Tok.”' : 'Bau minyak angin Tok masih ada kat bantal.' : 'Selamat pagi, {nama}. Ayam Tok dah berkokok dari tadi.'); this.newDay(); if (tok && this.tokWell()) Hati.daily('bermalam', 2, 'Temankan Tok bermalam');
    });
  },
  fadeTo(f) { const d = $('fade'); d.classList.add('on'); setTimeout(() => { f(); d.classList.remove('on'); }, 750); },

  /* ---------- Tok ---------- */
  setTok(s) {
    Tok.wakeUp(); S.tok = s; const p = people[3], g = p.m.g; p.off = s === 'dead' || s === 'hospital'; g.visible = !p.off; p.lie = s === 'sick'; this.memory.visible = s === 'dead';
    if (p.lie) { Object.assign(p, { x: BENCH.x, z: BENCH.z, at: [BENCH.x + .2, BENCH.z + 1.2] }); g.rotation.order = 'YXZ'; g.rotation.set(-Math.PI / 2, Math.PI / 2, 0); g.position.set(BENCH.x + .85, H(BENCH.x, BENCH.z) + .72, BENCH.z); } else { Object.assign(p, S.wed === 'sini' && !S.gone ? { x: -8.1, z: 4.35, at: [-8.4, 5.4] } : { x: -5.6, z: .4, at: [-5.2, 1.7] }); g.rotation.set(0, p.face, 0); g.position.set(p.x, groundY(p.x, p.z), p.z); } this.blanket.visible = p.lie; if (s === 'well') Tok.snap();
  },
  /* ---------- Crowds ---------- */
  gather([x, z], bow) {
    if (!this.crowd.length) for (const [shirt, skirt, o] of [['#f4efe2', '#e9e2d2', { songkok: true }], ['#dfe5e6', '#cfd6d8', { tudung: '#f4f1e8', long: true }], ['#4a5560', '#3b434c', { songkok: '#f7f4ea' }], ['#e8dcc6', '#d8cbb2', { tudung: '#5a6470', long: true }], ['#6f7f86', '#57646a', { hair: '#2a211f' }], ['#f7f4ea', '#8fa0a5', { tudung: '#dcd3c2', long: true }], ['#cfd6d8', '#4a5560', { songkok: true }]]) this.crowd.push(person({ shirt, skirt, ...o, skin: pick2(['#c98d5e', '#b87b4f', '#d29a6c']) })), this.crowd.forEach(m => fuse(m.g));
    const all = [...this.crowd, ...people.slice(0, 3).map(p => p.m)]; this.mats.visible = true; this.mats.position.set(x, H(x, z) + .03, z);
    all.forEach((m, i) => { const a = x + (i % 5 - 2) * 1.05 + (i > 4 ? .3 : 0), b = z + (i > 4 ? .75 : -.35); m.g.visible = true; m.g.position.set(a, H(a, b) - .3, b); m.g.rotation.y = Math.PI + (Math.random() - .5) * .3; m.legs.forEach(l => l.visible = false); m.bow = bow; m.seat = true; });
    for (let i = 0; i < 3; i++) { people[i].seat = true; people[i].off = true; }
  },
  scatterCrowd() { this.mats.visible = false; for (const m of this.crowd) m.g.visible = false; for (const p of people.slice(0, 3)) { p.seat = p.off = false; p.m.seat = p.m.bow = false; p.m.legs.forEach(l => l.visible = true); p.m.head.rotation.x = 0; p.m.g.position.set(p.x, H(p.x, p.z), p.z); p.m.g.rotation.y = p.face; } },
  endMourning() { this.mourning = false; this.scatterCrowd(); },
  // Boboy's visit: his rented car on the path and himself in front of Tok
  guest(on) { const p = people[5]; this.car.visible = on; p.m.g.visible = on; p.off = !on; if (on) { Object.assign(p, { x: -4.3, z: 1.25, at: [-4.3, 2.4], face: -1.6 }); p.m.g.position.set(p.x, H(p.x, p.z), p.z); this.summon(); } else this.atWork(); },
  // Brings Tok to his bench and you to him, wherever either of you were
  summon() { Tok.toYard(); const q = player.g.position; path = []; if (Math.hypot(q.x + 5, q.z - 2) > 7 || indoors()) { q.x = -5.4; q.z = 2.6; q.y = groundY(q.x, q.z); House.update(0, 0); TokHouse.update(0); } faceTo = Math.PI; },
  // Hykal's sports car comes up the path, or goes back down it
  roar(inn, then) { const p = people[6]; this.sport.visible = true; p.off = true; p.m.g.visible = false; const way = [[-7.5, -25], [-5.4, -21], [-3.2, -16], [-1.7, -9], [-1.7, -4.6]]; this.drive = { t: 0, len: 2.4, way: inn ? way : way.reverse(), back: !inn, then }; for (let i = 0; i < 4; i++) note(70 + i * 12, 210, .5, .16, 'sawtooth', i * .45); hiss(2, .3, 700); for (const c of flock) { c.run = 2; c.wait = 0; c.tx = c.home[0] + (Math.random() - .5) * 8; c.tz = 1 + Math.random() * 2; } },
  hykalHere(on) { const p = people[6]; p.off = !on; p.m.g.visible = on; if (on) { Object.assign(p, { x: -4.1, z: 1.3, face: -1.6 }); p.m.g.position.set(p.x, H(p.x, p.z), p.z); p.m.g.rotation.y = p.face; } },
  visit() { S.hour = Math.max(S.hour, 16.6); this.summon(); this.roar(true, () => { this.hykalHere(true); const n = S.hykal++; S.hykalMonth = Kalendar.monthKey(S.day); Kalendar.note('hykal'); if (S.tok === 'dead' && n < 3) return this.hykalLate(); if (n === 0) this.hykal1(() => this.hykal3()); else if (n === 1) this.hykal2(); else this.hykalLagi(); }); },
  hykalBye(then) { this.hykalHere(false); this.roar(false, () => { this.sport.visible = false; then ? then() : this.next(); }); },
  // Once a month, on payday or the first day after it that Tok is well
  hykalDue: () => Kalendar.date(S.day).getDate() >= Kalendar.GAJI && S.hykalMonth !== Kalendar.monthKey(S.day) && S.day !== LAST_DAY && S.tok !== 'hospital' && S.tok !== 'sick' && !Story.mourning && !S.ended,
  atWork() { const p = people[5]; p.off = S.boboy !== 'kerja'; p.m.g.visible = !p.off; if (!p.off) { Object.assign(p, { x: 7.9, z: -10.2, at: [7.2, -9.2], face: -.4 }); p.m.g.position.set(p.x, H(p.x, p.z), p.z); } },
  // After the wedding Mak Cik Senah comes home to your house at night
  couple() { const p = people[0], home = S.wed === 'sini' && !S.gone && this.tokWell() && night > .5; if (p.seat || p.home === home) return; p.home = home; Object.assign(p, home ? { x: -9, z: 4.2, at: [-9, 5.3] } : { x: 3.6, z: -10.3, at: [4.9, -9.2] }); p.m.g.position.set(p.x, groundY(p.x, p.z), p.z); },
  sellHouse() { S.sold = true; for (const m of TOK.meshes) m.visible = false; this.lot.visible = true; for (const [list, x] of TOK.solids) { const i = list.indexOf(x); if (i >= 0) list.splice(i, 1); } this.landSign(); refreshGrid(); },
  // The empty lot: up for sale again straight away, then the player's own
  landSign() {
    const L = this.lot, k = S.tapak === 'kebun', put = (text, sub, x) => { const g = new T.Group(); L.add(g); g.position.x = x; for (const p of [-1.3, 1.3]) box(g, '#8d5533', .14, 2.2, .14, p, 1.1, 3.9); sign(g, text, 3.2, 1.1, 0, 1.75, 4, '#2f8f83', '#fff6dc', sub); return g; }, N = (S.name || 'AKU').toUpperCase();
    L.jual.visible = !S.tanah; L.batu.visible = !k; if (S.tanah && !k && !L.mine) { const g = L.mine = put(`TANAH ${N}`, 'BUKAN UNTUK DIJUAL', 0); ['#ff8fb0', '#ffd84d', '#e5484d', '#ffffff', '#b07ae0', '#ffd84d'].forEach((c, i) => Jiran.pot(g, (i < 3 ? -3.4 : 1.8) + i % 3 * .8, 4, c)); g.traverse(m => m.castShadow = true); }
    if (k && !L.kebun) { L.kebun = put(`KEBUN ${N}`, 'AYAM DILARANG MASUK', -2.4); L.kebun.traverse(m => m.castShadow = true); } if (L.mine) L.mine.visible = !!S.tanah && !k; if (L.kebun) L.kebun.visible = k;
  },
  // Tok's house stands again: everything the sale took away comes back
  raiseHouse() {
    S.sold = false; S.tapak = 'rumah'; for (const m of TOK.meshes) { m.visible = true; m.position.set(0, 0, 0); } this.lot.visible = false; for (const [list, x] of TOK.solids) if (!list.includes(x)) list.push(x); refreshGrid();
    if (S.wed) { S.wed = 'sana'; people[0].rest = people[0].way = null; this.couple(); } this.setTok(S.tok);
  },
  dinHome() { const p = people[4]; p.off = !(S.din === 'friend' || S.din === 'worker'); p.m.g.visible = !p.off; },

  /* ---------- Thief ---------- */
  runAway(caught, then) { // he sprints from the door to the road with you behind him
    this.thief.g.visible = true; this.thief.g.position.set(HOME.x, 0, 8.8); const p = player.g.position; if (inHome(p.x, p.z)) { p.x = HOME.x; p.z = 9.6; p.y = 0; House.update(0, 0); }
    this.chase = { t: 0, pts: [[-7, 10], [-4, 9.6], [-3.6, 14], [-4.4, 21]], caught, then }; path = route(-4, caught ? 13 : 16); onArrive = null; hint(caught ? 'Kejar dia! KEJAR!' : 'Laju gila mamat ni, pakai selipar pulak tu…');
  },
  resetDin() { const p = people[4]; p.off = false; p.m.g.visible = true; p.m.g.position.set(p.x, H(p.x, p.z), p.z); p.m.g.rotation.y = p.face; },

  /* ---------- Fire ---------- */
  startFire() {
    const p = player.g.position; if (House.arranging) House.arrange(false); if (House.inside) { p.x = HOME.x; p.z = 9.6; p.y = H(p.x, p.z); path = []; House.update(0, 0); }
    const r = homeRect(), w = r.x1 - r.x0, d = r.z1 - r.z0, spots = [[.15, 1, 1.2], [.85, 1, 1.4], [1, .6, 1], [1, .15, 1.5], [.5, .1, 3.2], [.2, .5, 3.4], [.75, .55, 3.5], [0, .5, 1.3]];
    this.fire = { hp: 100, helpT: 4, relight: 6, list: spots.map(([a, b, y]) => ({ x: r.x0 + w * a, z: r.z0 + d * b, y, on: true })) }; this.water = 3; $('firebar').hidden = false; document.body.classList.add('fire'); this.job = null; if (S.tok === 'well') Tok.toYard();
    const who = this.geng().filter(h => h !== 'aiman').map(h => NAMES[h]); hint(who.length ? `${who.join(' dan ')} datang membantu! Klik api tu cepat!` : 'Klik api, atau tekan Simbah air. Isi baldi kat tempayan.'); hintT = 6;
  },
  throwAt(i) {
    const F = this.fire; if (!F || this.job) return; if (i == null) { const p = player.g.position; let bd = 1e9; F.list.forEach((f, k) => { const d = f.on ? Math.hypot(f.x - p.x, f.z - p.z) : 1e9; if (d < bd) { bd = d; i = k; } }); } if (i == null) return;
    const go = () => { const f = F.list[i], r = homeRect(), x = clamp(f.x, r.x0 - 1.1, r.x1 + 1.1), out = [[x, r.z1 + 1.3, Math.abs(f.z - r.z1)], [r.x1 + 1.1, f.z, Math.abs(f.x - r.x1)], [r.x0 - 1.1, f.z, Math.abs(f.x - r.x0)], [x, r.z0 - 1.1, Math.abs(f.z - r.z0)]].sort((a, b) => a[2] - b[2])[0]; path = route(out[0], out[1]); onArrive = () => { faceTo = Math.atan2(f.x - player.g.position.x, f.z - player.g.position.z); this.job = { i, t: 0 }; }; };
    if (this.water > 0) go(); else { path = route(-10.1, -.9); onArrive = () => { this.water = 3; splash(); go(); }; hint('Isi baldi dulu…'); }
  },
  douse(i) { const f = this.fire.list[i]; if (!f.on) return; f.on = false; hiss(.9, .5, 2600); pop('Pssss!', f.x, f.y + .8, f.z); },
  endFire(saved) {
    this.fire = null; this.job = null; path = []; onArrive = null; $('firebar').hidden = true; document.body.classList.remove('fire'); this.flames.forEach(f => f.visible = false);
    if (saved) { achieve('api'); S.fireSaved = true; this.saved(); }
    else { S.furn = S.furn.map(f => ({ ...f, on: false })); S.furn = []; House.held = null; for (const g of House.items.values()) scene.remove(g); House.items.clear(); S.step = HOME.step = 1; this.setGone(true); this.setTok(S.tok); this.burned(); }
  },
  setGone(on) { S.gone = HOME.gone = on; for (const m of House.parts) m.visible = !on; this.ruin.visible = on; if (!on) { House.build(); } refreshGrid(); House.sync(); House.bar(); },
  rebuild(together) {
    this.fadeTo(() => { S.rebuilt = true; S.furn = [{ id: 1, t: 'tidur', x: 57, z: 62, r: 0, on: true }]; if (together) S.furn.push({ id: 2, t: 'pasu', x: 57, z: 69, r: 0, on: true }, { id: 3, t: 'radio', x: 62, z: 62, r: 0, on: true }); this.setGone(false); const p = player.g.position; if (inHome(p.x, p.z, 1)) { p.x = HOME.x; p.z = 10; } tune([523, 659, 784, 1047]);
      this.setTok(S.tok); this.rebuiltLine(together); });
  },

  /* ---------- Monsoon ---------- */
  startFlood(safe, then) { this.flood = 13; this.floodDone = () => { S.janggut = true; if (!safe) S.plots.forEach(p => Object.assign(p, { c: null, g: 0, mine: false })); setWeather('cloudy', false); S.auto = true; then(); }; setWeather('rain', false); S.hour = 17; hint('Air dah naik! Nasib baik la rumah kampung bertiang.'); hintT = 9; },

  /* ---------- Ending ---------- */
  ending(force) {
    const n = this.geng().length, id = force ? force : !n ? 'bus' : S.tok === 'dead' ? 'kaset' : S.book.janggut ? 'raja' : S.rebuilt ? 'abu' : S.wed ? 'kahwin' : (n >= 3 || level()[1] === 'sayang') && !S.gone && this.tokWell() ? 'besar' : 'kecil', [t, m] = ENDINGS[id]; S.ended = true; S.lastEnd = id; if (id === 'halau') Simpan.clear(); // thrown out: that story is over
    this.fadeTo(() => {
      S.hour = 17.6; setWeather('clear', false); $('eGo').hidden = id === 'halau'; if (id === 'halau') { this.scatterCrowd(); walkTo(-8.5, -22.2); } else if (id !== 'bus') { const p = player.g.position; this.gather([-4.4, 1.5], false); p.x = -4.4; p.z = 3.5; p.y = 0; faceTo = Math.PI; } if (id === 'bus') { walkTo(-8.5, -22.2); }
      const b = $('ending'); b.hidden = false; b.querySelector('h2').textContent = t; b.querySelector('p').textContent = nm(m); const kinds = Object.keys(S.book).filter(k => k !== 'selipar').length;
      b.querySelector('ul').innerHTML = [[`${kinds} / ${Object.keys(FISH).length - 1}`, 'jenis ikan'], [n ? S.help.map(h => NAMES[h]).join(', ') : 'Tiada siapa', 'geng kau'], [`${S.ach.length} / ${Object.keys(ACHIEVE).length}`, 'pencapaian'], [level()[2], 'hati kampung']].map(([a, c]) => `<li><b>${a}</b>${c}</li>`).join(''); this.open = true; document.body.classList.add('telling'); tune([523, 659, 784, 1047, 1319]);
    });
  },

  /* ---------- Panel ---------- */
  draw() {
    $('day').textContent = S.day <= LAST_DAY ? `Hari ${S.day}/${LAST_DAY}` : `Hari ${S.day}`; Kalendar.draw(); if ($('cerita').hidden) return; $('cDay').textContent = S.day <= LAST_DAY ? `Hari ${S.day} daripada ${LAST_DAY}` : `Hari ${S.day}, masih di sini`;
    $('board').innerHTML = [['Mak Cik Senah', 3], ['Aiman', 5], ['Pak Man', 8], ['Tok', 0]].map(([w, d]) => `<li class="${d && S.day > d ? 'wrong' : ''}">${w}<b>${d ? `hari ${d}` : 'takkan lari'}</b></li>`).join('');
    $('teka').textContent = nm('Papan teka: bila {nama} lari balik bandar?'); $('sides').textContent = S.help.length ? S.help.map(h => NAMES[h]).join(', ') : 'Belum ada siapa lagi. Cuba la buat baik sikit dengan orang.';
  },
  panel() { const was = $('cerita').hidden; closePanels(); $('cerita').hidden = !was; this.draw(); },

  /* ---------- Every frame ---------- */
  update(dt, t) {
    for (const m of this.crowd) if (m.g.visible) { animatePerson(m, dt, t); m.head.rotation.x = m.bow ? .5 : 0; } for (const p of people) if (p.m.seat) p.m.head.rotation.x = p.m.bow ? .5 : 0;
    if (S.started && !S.nightDone && !this.busy() && S.flow && S.hour > 21.5) this.tonight();
    if (S.started && S.flow && S.hour > 16.5 && S.hour < 19 && !this.busy() && !this.queue.length && this.hykalDue()) this.visit();
    if (this.drive) {
      const d = this.drive, w = d.way, n = w.length - 1; d.t += dt; let k = Math.min(1, d.t / d.len); k = d.back ? k * k : 1 - (1 - k) ** 2; const f = Math.min(n - .001, k * n), i = Math.floor(f), a = w[i], b = w[i + 1], g = this.sport; g.position.set(lerp(a[0], b[0], f - i), 0, lerp(a[1], b[1], f - i)); g.position.y = H(g.position.x, g.position.z) + Math.abs(Math.sin(d.t * 22)) * .03; g.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]) + (d.back ? Math.PI : 0); if (d.t > d.len) { this.drive = null; d.then(); }
    }
    if (this.chase) {
      const c = this.chase, g = this.thief.g, p = g.position; c.t += dt; this.thief.speed = 5; animatePerson(this.thief, dt, t); if (c.pts.length) { const [x, z] = c.pts[0], d = Math.hypot(x - p.x, z - p.z), s = (c.caught && c.t > 1.4 ? 2.4 : 6.2) * dt; if (d < s + .1) c.pts.shift(); else { p.x += (x - p.x) / d * s; p.z += (z - p.z) / d * s; turn(g, Math.atan2(x - p.x, z - p.z), dt); } } p.y = H(p.x, p.z);
      if (c.t > (c.caught ? 3.2 : 4)) { this.chase = null; path = []; onArrive = null; marker.visible = false; g.visible = false; c.then(); }
    }
    // Flood water rises, holds, then drains
    if (this.flood > 0) { this.flood -= dt; const k = Math.min(1, (13 - this.flood) / 4, Math.max(0, this.flood) / 3); this.sea.visible = true; this.sea.position.y = lerp(-.6, .3, smooth(0, 1, k)) + Math.sin(t * 1.3) * .015; this.floats.forEach((f, i) => { f.visible = k > .3; f.position.set(-16 + i * 3.1 + t * .35 % 4, this.sea.position.y + .04, -1 + Math.sin(i * 9) * 9); f.rotation.y = t * .3 + i; }); if (this.flood <= 0) { this.flood = 0; this.sea.visible = false; this.floats.forEach(f => f.visible = false); this.floodDone(); } }
    if (S.wed === 'sini' && !this.mourning) this.couple(); if (S.sold) lamps[0].intensity = 0;
    const F = this.fire; let glowing = 0;
    if (F) {
      const alive = F.list.filter(f => f.on), hurt = alive.length * .33 * (1 - W.rain * .5); F.hp -= hurt * dt; F.relight -= dt; F.helpT -= dt; glowing = alive.length;
      if (F.relight < 0) { F.relight = 5; const off = F.list.filter(f => !f.on); if (off.length && alive.length > 2) pick2(off).on = true; } const crew = this.geng().filter(h => h !== 'aiman').length + (this.tokWell() ? .5 : 0); if (crew && F.helpT < 0) { F.helpT = 9 / crew; if (alive.length) this.douse(F.list.indexOf(pick2(alive))); }
      const j = this.job; if (j) { j.t += dt; player.hold = true; player.arms[1].rotation.x = -.6 - Math.sin(Math.min(1, j.t / .5) * Math.PI) * 1.6; if (j.t > .35 && !j.done) { j.done = true; this.water--; this.douse(j.i); } if (j.t > .6) this.job = null; } this.bucket.visible = true;
      $('hp').style.width = `${Math.max(0, F.hp)}%`; $('hpText').textContent = `Rumah ${Math.max(0, Math.ceil(F.hp))}%, baldi ${this.water}/3`; if (F.hp <= 0) this.endFire(false); else if (!F.list.some(f => f.on)) this.endFire(true);
    } else { this.bucket.visible = false; if (this.preFire) glowing = this.preFire.list.filter(f => f.on).length; }
    this.flames.forEach((g, i) => { const f = (this.fire || this.preFire)?.list[i]; g.visible = !!f?.on; if (!f) return; g.position.set(f.x, HOME.floor + f.y - .6, f.z); g.children.forEach((c, k) => { c.scale.y = 1 + Math.sin(t * (11 + k * 3) + i * 2 + k) * .28; c.rotation.y = t * 2 + k; }); });
    this.smoke.forEach((s, i) => { s.visible = glowing > 0; const k = (t * .35 + i / 12) % 1; s.position.set(HOME.x + Math.sin(i * 5) * 1.6 + k * 1.5, 3.4 + k * 5, 5.4 + Math.cos(i * 3) * 1.4); s.scale.setScalar(.4 + k * 1.3); s.material.opacity = .5 * (1 - k) * Math.min(1, glowing / 3); });
    if (glowing) { const l = lamps[6]; l.color.set('#ff7a2a'); l.intensity = 50 + glowing * 14 + Math.sin(t * 17) * 14; } else if (S.gone) lamps[6].intensity = 0; else lamps[6].color.set('#ffb35a');
  },

  init() {
    HOME.gone = S.gone; const bench = new T.Group(); bench.position.set(BENCH.x, H(BENCH.x, BENCH.z), BENCH.z); scene.add(bench); const raw = new T.Group(); for (let i = 0; i < 6; i++) box(raw, i % 2 ? '#c98a56' : '#b87546', 2.1, .07, .15, 0, .48, -.42 + i * .168); for (const x of [-.9, .9]) for (const z of [-.35, .35]) box(raw, '#8d5533', .1, .46, .1, x, .23, z); bake(raw, bench, new T.MeshLambertMaterial({ vertexColors: true }));
    this.blanket = part(bench, '#d9547f', boxG(1, .16, .72), -.25, .72, 0); this.memory = new T.Group(); bench.add(this.memory); part(this.memory, '#f7f4ea', new T.CylinderGeometry(.2, .21, .16, 16), .3, .6, 0); for (let i = 0; i < 7; i++) part(this.memory, i % 2 ? '#ffffff' : '#ffd9e6', ballLow, -.35 + Math.cos(i) * .16, .56, Math.sin(i * 2) * .16, .07, .04, .07);
    this.mats = new T.Group(); for (let i = 0; i < 2; i++) { const m = box(this.mats, i ? '#d9b25c' : '#c9a24f', 5.8, .03, 1, 0, 0, -.35 + i * 1.1); m.receiveShadow = true; } this.mats.visible = false; scene.add(this.mats);
    this.thief = person({ shirt: '#2f3440', skirt: '#3b4150', tudung: '#4a5164', skin: '#c98d5e' }); this.thief.g.visible = false;
    const cone = (c, r, h, o = 1) => new T.Mesh(new T.ConeGeometry(r, h, 7).translate(0, h / 2, 0), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); this.flames = Array.from({ length: 8 }, () => { const g = new T.Group(); g.add(cone('#f0501e', .62, 2, .8), cone('#ff9a2a', .44, 1.45, .95), cone('#ffe98a', .26, .9)); g.children.forEach((c, k) => c.renderOrder = 2 + k); g.visible = false; scene.add(g); return g; });
    this.smoke = Array.from({ length: 12 }, () => { const m = new T.Mesh(ballLow, new T.MeshBasicMaterial({ color: '#4a4744', transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
    this.bucket = pivot(player.arms[1], 0, -.6, 0); part(this.bucket, '#4c8fc4', new T.CylinderGeometry(.17, .13, .26, 12), 0, 0, 0); this.bucket.visible = false;
    this.ruin = new T.Group(); this.ruin.position.set(HOME.x, 0, 5.5); const rr = new T.Group(); cyl(rr, '#4d4640', 2.6, 2.9, .1, 0, .04, 0, 18); for (let i = 0; i < 26; i++) { const m = box(rr, pick2(['#2f2a27', '#3d3530', '#55483e', '#6b6058']), .16, .14, .8 + (i * 7 % 10) / 6, Math.sin(i * 4.3) * 1.8, .14 + (i % 4) * .08, Math.cos(i * 2.9) * 1.7); m.rotation.set((i % 3 - 1) * .2, i * 1.3, 0); } box(rr, '#3d3530', .22, 1.9, .22, -1.8, .95, -1.7).rotation.z = .08; for (const [x, z] of [[1.7, -1.6], [-1.6, 1.7], [1.8, 1.4]]) box(rr, '#3d3530', .2, .55, .2, x, .27, z); for (const [x, z, a] of [[.6, -.4, .3], [-.7, .8, 1.2]]) { const m = box(rr, '#7d6d63', 1.3, .05, .8, x, .42, z); m.rotation.set(.3, a, .15); } bake(rr, this.ruin, new T.MeshLambertMaterial({ vertexColors: true })); this.ruin.visible = false; scene.add(this.ruin);
    const sg = new T.PlaneGeometry(150, 110); sg.rotateX(-Math.PI / 2); this.sea = new T.Mesh(sg, new T.MeshLambertMaterial({ color: '#8a8f6a', transparent: true, opacity: .8 })); this.sea.visible = false; scene.add(this.sea);
    this.floats = Array.from({ length: 10 }, (_, i) => { const g = new T.Group(); const s = part(g, ['#3f78c9', '#e5484d', '#ffd84d', '#2f9e8f'][i % 4], ballLow, 0, 0, 0, .13, .04, .28); part(g, '#fffaf0', boxG(.2, .05, .04), 0, .05, .06); g.scale.setScalar(1.5); g.visible = false; scene.add(g); return g; });
    // Boboy's rented car, and the empty lot after Tok sells up
    this.car = new T.Group(); this.car.position.set(-1.7, H(-1.7, -4.5), -4.5); this.car.rotation.y = .15; const cr = new T.Group(); box(cr, '#2b4fa8', 1.7, .5, 3.9, 0, .55, 0); box(cr, '#2b4fa8', 1.5, .45, 2, 0, 1, -.15); box(cr, '#a8d4e6', 1.52, .32, 1.7, 0, 1.02, -.15); box(cr, '#a8d4e6', 1.3, .32, 2.04, 0, 1.02, -.15); box(cr, '#2b4fa8', 1.5, .06, 1.9, 0, 1.25, -.15); box(cr, '#d9dee2', 1.72, .1, 3.95, 0, .36, 0); for (const x of [-.8, .8]) for (const z of [-1.2, 1.25]) cyl(cr, '#25272b', .33, .33, .2, x, .33, z, 14).rotation.z = Math.PI / 2; for (const x of [-.55, .55]) box(cr, '#fff6c8', .3, .16, .05, x, .62, 1.96); bake(cr, this.car, new T.MeshLambertMaterial({ vertexColors: true })); this.car.visible = false; scene.add(this.car);
    this.lot = new T.Group(); this.lot.position.set(-12, 0, -8); this.lot.batu = new T.Group(); this.lot.add(this.lot.batu); for (const x of [-4.2, -1.4, 1.4, 4.2]) for (const z of [-3, 0, 3]) box(this.lot.batu, '#cfc7b8', .5, .25, .5, x, .12, z); { const j = this.lot.jual = new T.Group(); this.lot.add(j); for (const x of [-1.3, 1.3]) box(j, '#8d5533', .14, 2.2, .14, x, 1.1, 3.9); sign(j, 'TERJUAL', 3.2, 1.1, 0, 1.75, 4, '#e5484d', '#fff6dc', 'LAJU BETUL'); sign(j, 'DIJUAL SEMULA', 2.9, .8, 0, .72, 4.1, '#ffd84d', '#24402f', 'RM 4,500'); } this.lot.traverse(m => m.castShadow = true); this.lot.visible = false; scene.add(this.lot);
    // Hykal's sports car: low, orange and far too loud for the path
    this.sport = new T.Group(); { const r = new T.Group(), c = '#f2641b', k = '#17181d'; box(r, c, 1.9, .34, 4.2, 0, .45, 0); const n = box(r, c, 1.8, .2, 1.5, 0, .62, 1.2); n.rotation.x = .14; box(r, k, 1.45, .36, 1.6, 0, .82, -.25); box(r, c, 1.3, .06, 1.1, 0, 1.02, -.35); const ws = box(r, '#8fc3d6', 1.35, .05, .75, 0, .84, .62); ws.rotation.x = .55; box(r, c, 1.85, .16, 1, 0, .7, -1.5); box(r, k, 1.9, .06, .4, 0, 1.12, -1.95); for (const x of [-.7, .7]) box(r, k, .07, .32, .2, x, .95, -1.95); for (const x of [-.95, .95]) { box(r, k, .06, .16, 1.3, x, .42, -.1); for (const z of [-1.35, 1.35]) { cyl(r, '#1d1f24', .36, .36, .26, x * .93, .36, z, 16).rotation.z = Math.PI / 2; cyl(r, '#e8b93a', .19, .19, .28, x * .94, .36, z, 8).rotation.z = Math.PI / 2; } } for (const x of [-.65, .65]) { box(r, '#fff6c8', .42, .08, .05, x, .6, 2.08); box(r, '#e5232f', .5, .07, .05, x, .68, -2.12); } bake(r, this.sport, new T.MeshLambertMaterial({ vertexColors: true })); } this.sport.visible = false; this.sport.position.set(-1.7, H(-1.7, -4.6), -4.6); scene.add(this.sport);
    if (S.sold) this.sellHouse(); this.setTok(S.tok); this.dinHome(); this.atWork(); if (S.gone) { for (const m of House.parts) m.visible = false; this.ruin.visible = true; }
    $('bStory').onclick = () => this.panel(); $('cerita').querySelector('header button').onclick = () => closePanels(); $('cSleep').onclick = $('hSleep').onclick = () => this.sleep(); $('fThrow').onclick = () => this.throwAt();
    $('tryout').innerHTML = [['boboy', 'Boboy minta duit'], ['boboy2', 'Boboy datang lagi'], ['jual', 'Tok nak jual rumah'], ['hykal', 'Hykal datang'], ['sick', 'Tok sakit'], ['hospital', 'Bil hospital'], ['death', 'Tok meninggal'], ['thief', 'Pencuri'], ['monsoon', 'Monsun'], ['fire', 'Rumah terbakar'], ['small', 'Kisah kecil'], ['end', 'Kenduri'], ['amaran', 'Amaran kampung'], ['halau', 'Kena halau']].map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('');
    $('tryout').onclick = e => { const k = e.target.dataset.k; if (!k || this.busy()) return; closePanels(); if (k === 'small') { if (!Object.keys(SMALL).some(x => !S.seen.includes(x))) S.seen = []; return this.small(); } if (k === 'death') return this.die(); if (k === 'hykal') return this.visit(); if (k === 'amaran') { S.hati = 18; Hati.draw(); return Hati.warn(); } if (k === 'halau') return Hati.halau(); if (k === 'boboy2' && !S.boboy) S.boboy = 'pinjam'; if (S.tok !== 'well' && ['sick', 'hospital', 'boboy', 'boboy2', 'jual'].includes(k)) { if (this.mourning) this.endMourning(); this.setTok('well'); } if (S.gone && (k === 'fire' || k === 'thief')) return this.rubble(); if (EVENTS[k].night) S.hour = 22; this.run(k); };
    $('eGo').onclick = () => { $('ending').hidden = true; this.close(); this.scatterCrowd(); this.next(); hint('Cerita dah habis, tapi kampung ni kampung kau jugak.'); };
  }
};
const BENCH = { x: -6.5, z: -1.15 }; solidBox(BENCH.x - 1.05, BENCH.x + 1.05, BENCH.z - .45, BENCH.z + .45);
const pick2 = a => a[Math.floor(Math.random() * a.length)]; // not the seeded one, so each game differs

Object.assign(Story, {
  toHospital() { const i = S.plan.indexOf('small', S.day + 1); if (i > 0) S.plan.splice(i, 1); else S.plan.splice(LAST_DAY - 1, 1); S.plan.splice(S.day + 1, 0, 'hospital'); }
});

/* ---------- Achievements ---------- */
const ACHIEVE = {
  satu: ['Umpan mengena', 'Tangkap ikan pertama'], lima: ['Lima jenis', 'Tangkap 5 jenis ikan'], sepuluh: ['Sepuluh jenis', 'Tangkap 10 jenis ikan'], semua: ['Satu kolam', 'Tangkap semua 17 jenis'], besar: ['Gedabak', 'Ikan lebih 60 cm'], hujan: ['Basah pun basahlah', 'Tangkap ikan masa hujan'], malam: ['Kaki pancing malam', 'Tangkap 3 ikan waktu malam'],
  selipar: ['Selipar kiri Tok', 'Terpancing dalam kolam'], janggut: ['Raja Kolam', 'Tangkap Si Janggut'], petani: ['Tangan sejuk', 'Tuai 5 kali'], api: ['Bomba kampung', 'Selamatkan rumah dari api'], pencuri: ['Kantoi', 'Tangkap pencuri'], parit: ['Percaya lutut', 'Selamatkan kebun dari monsun'], percaya: ['Kau percaya dia', 'Beli ubat Tok tepat masa'], sihat: ['Balik dari cahaya', 'Tok keluar hospital'], tanah: ['Tuan tanah', 'Beli balik tanah pusaka Tok'], tapak: ['Tapak baru', 'Tentukan nasib tanah Tok'], pengantin: ['Plot twist', 'Jadi saksi cinta Tok'],
  ringan: ['Ringan tulang', 'Tolong orang kampung 3 kali'], kesayangan: ['Anak emas kampung', 'Hati kampung hampir penuh'], hantu: ['Hantu kampung', 'Buat jahat 5 kali']
};
function achieve(k) { if (S.ach.includes(k)) return; S.ach.push(k); toast(`Pencapaian: ${ACHIEVE[k][0]}`); tune([784, 988, 1175, 1568]); }
let toastT = 0; const toasts = []; function toast(s) { toasts.push(s); if (toasts.length === 1) showToast(); }
function showToast() { const e = $('toast'); e.textContent = toasts[0]; e.hidden = false; setTimeout(() => { toasts.shift(); if (toasts.length) showToast(); else e.hidden = true; }, 2400); }
