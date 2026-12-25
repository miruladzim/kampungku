/* Kampungku - Hati kampung: how much the village likes or hates the player (S.hati, 0 to 100).
   Moved by story choices (the fifth item of a choice in cerita.js), errands, teasing and stealing.
   Below 20 there is one warning. At 0 the village throws the player out and the game ends. */
const HATI = [[22, 'benci', 'Benci', '#b3202c'], [42, 'meluat', 'Meluat', '#e07a2f'], [72, 'biasa', 'Biasa-biasa', '#d9b02f'], [101, 'sayang', 'Sayang', '#5f9a2f']];
const level = () => HATI.find(h => S.hati < h[0]) || HATI[3];

/* Ayat ikut tahap. Bila benci, ayat biasa tak keluar langsung. */
const PERANGAI = {
  Tok: { benci: ['Tok dah tak tahu nak cakap apa dengan kau, {nama}. Orang kampung datang mengadu hari-hari.', 'Kau pergi la main jauh sikit. Tok malu nak ke surau.', 'Arwah nenek kau kalau tengok perangai kau ni, haih…'], meluat: ['{nama}, Tok dengar cerita tak elok pasal kau. Betul ke?', 'Hmm. Dah makan ke belum. Makan la. Lepas tu fikir sikit.'], sayang: ['Semalam kat surau, semua orang puji kau, {nama}. Tok buat-buat tak dengar. Dua kali Tok suruh ulang.', 'Untung Tok ada cucu macam kau. Jangan bagitahu Boboy.'] },
  'Mak Cik Senah': { benci: ['Awat hang mai sini? Teh dah habih. Untuk hang la.', 'Hang dok jauh sikit dari cawan Mak Cik.', 'Muka tak malu noo. Pi balik!'], meluat: ['Haa, nak apa? Cakap cepat, Mak Cik ada kerja.', 'Mak Cik dengaq macam-macam pasal hang. Mak Cik diam ja. Lani la diam.'], sayang: ['{nama}! Mai, mai! Mak Cik simpan kuih seri muka khas untuk hang. Jangan habaq kat Man.', 'Kalau Mak Cik ada anak, biaq la perangai lagu hang.'] },
  'Pak Man': { benci: ['Mung jange mari dekak. Lutuk aku sakik tengok muko mung.', 'Budok gapo la gini. Pi! Pi sano!', 'Parang aku baru asoh. Aku royak jah.'], meluat: ['Hm. Mung lagi.', 'Ore kampung duk kecek pasa mung. Aku denga jah.'], sayang: ['Haa, {nama}! Mari duduk sini, Pok Man ado budu baru. Hok sedak ni, bukan hok bagi ko ore lain.', 'Mung ni molek budok. Kalu Pok Man ado cucu, nok suruh jadi gini la.'] },
  Aiman: { benci: ['Mak kata jangan kawan dengan {nama}.', 'Saya dah unfollow. Dalam hidup sebenar pun.', 'Jangan dekat! Saya jerit karang!'], meluat: ['Bos… dulu saya ingat bos cool.', 'Saya sibuk. Tengah… tengok semut.'], sayang: ['Bos {nama}! Karangan saya pasal bos dapat A! Cikgu tanya bos ni wujud ke tak!', 'Kalau besar nanti saya nak jadi macam bos. Tapi ada kerja.'] },
  Din: { benci: ['Beb, aku yang pencuri pun orang tak pandang macam tu.', '{nama}, aku pernah kat tempat kau sekarang. Berhenti la, beb.'], meluat: ['Orang kampung bercakap pasal kau, beb. Hati-hati.'], sayang: ['Kau dengan orang kampung ni dah macam keluarga, beb. Jaga elok-elok.'] },
  Boboy: { benci: ['Wow. Finally ada orang lagi teruk dari I.', '{nama}, serious talk. Aku pernah lalu semua ni. Tak best, weh.'], meluat: ['Reputation kau tengah jatuh, weh. I tahu la. I pakar.'], sayang: ['Macam mana kau buat semua orang suka kau, hah? Ajar aku sikit.'] }
};
// Gerak badan sebelum bercakap dalam babak cerita
const JELING = { benci: { Tok: '(mengeluh panjang) ', 'Mak Cik Senah': '(tak pandang muka kau) ', 'Pak Man': '(berdiri jauh-jauh) ', Aiman: '(sorok belakang tiang) ' }, meluat: { Tok: '(diam sekejap) ', 'Mak Cik Senah': '(jeling) ', 'Pak Man': '(berdehem) ' }, sayang: { 'Mak Cik Senah': '(senyum lebar) ', 'Pak Man': '(tepuk bahu kau) ' } };

/* Kacau: [apa kau buat, apa dia kata] */
const KACAU = {
  Tok: [['Kau sorok tongkat Tok bawah rumah.', '{nama}! Tongkat Tok mana?! Kau ingat Tok ni batang pisang ke, boleh berdiri sendiri?!'], ['Kau jerit “ULAR!” kat telinga Tok.', 'YA ALLAH! …Jantung Tok ni tinggal sebelah je, bertuah punya budak!'], ['Kau tukar gula dalam kopi Tok dengan garam.', 'Pfffttt! Masin! Kau nak bunuh Tok ke apa?!']],
  'Mak Cik Senah': [['Kau ikat tali apron Mak Cik Senah kat kerusi.', 'Hoi! Awat kerusi ni ikut aku?! {nama}! Hang punya kerja noo!'], ['Kau kata rendang dia rasa macam selipar.', 'SELIPAQ?! Hang pernah makan selipaq ka?! Mai sini Mak Cik suap!'], ['Kau lepaskan ayam masuk dalam warung.', 'AYAM! AYAM ATAS MEJA! {nama}, Mak Cik sembelih hang dulu sebelum ayam ni!']],
  'Pak Man': [['Kau ajuk cara Pak Man berjalan.', 'Mung ajuk aku?! Tunggu mung tuo esok, lutuk mung lagi teruk dari aku!'], ['Kau alihkan joran Pak Man ke tengah padang.', 'Guano jore aku ado dale rumpuk?! Ike gapo hok nok make dekak situ, hah?!'], ['Kau kata ramalan lutut dia tu tipu.', 'TIPU?! Mung hino la gapo pun, jange hino lutuk aku!']],
  Aiman: [['Kau kata wau Aiman macam plastik sampah.', '…Saya buat tiga minggu, tau.'], ['Kau bagitahu Aiman esok sekolah, padahal cuti.', 'Saya dah pakai baju sekolah dah, bos! Satu kampung gelak!'], ['Kau tolak Aiman masuk lopak.', 'BOSSS! Baju raya saya! Saya bagitahu mak!']],
  Din: [['Kau jerit “Pencuri!” depan orang ramai.', 'Weh, beb. Aku dah berubah, beb. Janganlah.']],
  Boboy: [['Kau percikkan air sabun kat kasut Boboy.', 'SUEDE, {nama}! SUEDE! Berapa kali aku nak cakap!'], ['Kau pasang video live lama dia kat warung.', 'Off! OFF! Kau ni memang tak ada hati perut la!']]
};
const CURI = {
  Tok: ['keropok Tok sebalang', 'Tok nampak la, {nama}. Kalau minta pun Tok bagi. Yang curi tu yang Tok sedih.'],
  'Mak Cik Senah': ['kuih koci sedulang', 'WOI! Kuih Mak Cik! PENCURI! Satu kampung mai tengok muka dia ni!'],
  'Pak Man': ['umpan dengan mata kail Pak Man', 'Haa! Tangan mung dale kotok aku buat gapo tu?! Tok malu ko?!'],
  Aiman: ['duit tabung ayam Aiman', 'Tu duit saya kumpul nak beli tali wau, bos… (mata dia berair)']
};

/* Tolong orang kampung: jenis cari = cari barang, ikan = pancing seekor, sayur = bawa hasil kebun */
const TOLONG = {
  gigi: { p: 3, jenis: 'cari', brg: 'gigi palsu Tok', ask: '{nama}, thini kejap. Gigi palthu Tok hilang. Tok berthin, dia terbang. Tolong carikan, boleh?', nag: 'Dah jumpa gigi Tok? Dari pagi Tok makan bubur je ni.', thx: 'Haa, ni pun dia! (klik) Ha, baru boleh sebut “sambal”. Terima kasih, {nama}!' },
  cermin: { p: 1, jenis: 'cari', brg: 'cermin mata Pak Man', ask: '{nama}, mung ado nampok cermin mato Pok Man? Tadi Pok Man tegur tiang letrik, ingak ore.', nag: 'Jupo doh cermin mato Pok Man? Sapo tu? Oh, mung.', thx: 'Haa, jupo pun! Molek mung ni, {nama}. Eh… tua doh muko Senah ruponyo.' },
  sudip: { p: 0, jenis: 'cari', brg: 'sudip Mak Cik Senah', ask: '{nama}, sudip Mak Cik hilang! Tadi Mak Cik baling kat ayam, pastu tak jumpa dah. Hang tolong cari sat.', nag: 'Awat, tak jumpa lagi ka sudip Mak Cik? Rendang dok hangit ni!', thx: 'Alhamdulillah, jumpa dah! Rajin hang noo, {nama}. Nah, RM 10, buat beli ayaq.', rm: 10 },
  wau: { p: 2, jenis: 'cari', brg: 'wau kecil Aiman', ask: 'Bos {nama}! Wau kecil saya putus tali! Dia terbang entah ke mana. Bos tinggi, bos tolong cari!', nag: 'Bos dah jumpa wau saya? Saya dah pandang langit sampai lenguh tengkuk.', thx: 'YEAY! Bos memang terbaik! Nanti saya tampal muka bos kat wau ni!' },
  laukT: { p: 3, jenis: 'ikan', ask: '{nama}, Tok teringin ikan kolam la hari ni. Pancingkan seekor untuk Tok?', nag: 'Mana ikan Tok? Nasi dah nak kering ni.', thx: 'Allah, segarnya ikan ni! Malam ni kita makan sama-sama, {nama}.' },
  laukP: { p: 1, jenis: 'ikan', ask: '{nama}, lutuk Pok Man sakik, tok buleh duduk lamo. Mung tolong pancing seko, buleh?', nag: 'Ado doh ike? Budu Pok Man tunggu lamo doh ni.', thx: 'Haa, beso molek! Terimo kasih, {nama}. Lutuk Pok Man pun terus baik.' },
  sayurS: { p: 0, jenis: 'sayur', n: 2, ask: '{nama}, sayuq kat warung habih! Hang bawak mai dua ikat dari kebun hang, boleh dak?', nag: 'Mana sayuqnya? Orang dok tunggu ulam ni.', thx: 'Segaq sungguh! Nah, RM 12. Lebih tu upah hang berlari.', rm: 12 },
  sayurA: { p: 2, jenis: 'sayur', n: 1, ask: 'Bos, cikgu suruh bawak sayur untuk projek sains. Saya tanam kacang, ayam makan. Boleh minta seikat?', nag: 'Bos, projek sains saya esok kena hantar tau.', thx: 'Fuh, selamat! Saya tulis “tanaman sendiri”, bos jangan bagitahu cikgu.' }
};
// x, z, and the only clue the player gets
const TEMPAT = [[-2.6, 13.4, 'kat jalan depan rumah kau'], [.6, -6.6, 'antara rumah Tok dengan warung'], [14.4, -10.8, 'dekat pokok merah'], [15.4, 13, 'seberang kolam'], [-13.8, 10.6, 'depan kebun kau'], [-15.6, .9, 'celah rumah Tok dengan kebun'], [10, -17.8, 'belakang warung, tepi jalan besar'], [-24, -1.8, 'dekat reban ayam']];

const Hati = {
  log: [],
  like(n, why) {
    if (!n || S.ended) return; const was = level()[1]; S.hati = clamp(S.hati + n, 0, 100); S.sebab.unshift([n, why]); S.sebab.length = Math.min(S.sebab.length, 6); this.draw();
    const m = $('hatiNow'); m.textContent = (n > 0 ? '+' : '−') + Math.abs(n); m.className = n > 0 ? 'up' : 'down'; void m.offsetWidth; m.classList.add('go2'); const now = level(); if (now[1] !== was) toast(now[1] === 'benci' ? 'Orang kampung dah benci kau!' : now[1] === 'meluat' ? 'Orang kampung mula meluat' : now[1] === 'sayang' ? 'Satu kampung sayang kau!' : 'Orang kampung dah okey dengan kau');
    if (S.hati <= 0) S.halau = true; if (S.hati >= 95) achieve('kesayangan');
  },
  /* Bersembang: up to three chats a day with each person bring you closer. Five hearts and they are on your side. */
  chat(p) {
    const k = 's' + p.name, n = S.hari[k] || 0; if (n >= 3 || S.hari['k' + p.name] || Story.mourning) return; S.hari[k] = n + 1; this.like(1, `Bersembang dengan ${p.name}`);
    const r = S.rapat[p.name] = Math.min(5, (S.rapat[p.name] || 0) + (n === 0 ? 1 : .5)), id = Object.keys(NAMES).find(i => NAMES[i] === p.name); if (r >= 5 && id && !S.help.includes(id)) Story.side(id);
  },
  hearts(p, h) { const r = Math.floor(S.rapat[p.name] || 0), i = document.createElement('i'); i.className = 'rapat'; i.textContent = '♥'.repeat(r) + '♡'.repeat(5 - r); i.setAttribute('aria-label', `Rapat ${r} daripada 5`); h.append(i); },
  // Small good deeds count once a day
  daily(k, n, why) { if (S.hari[k]) return; S.hari[k] = 1; this.like(n, why); },
  draw() { const [, , n, c] = level(); $('hatiBar').style.width = `${S.hati}%`; $('hatiBar').style.background = c; $('hatiName').textContent = n; $('sebab').innerHTML = S.sebab.map(([n, w]) => `<li class="${n > 0 ? 'up' : 'down'}"><b>${n > 0 ? '+' : '−'}${Math.abs(n)}</b> </li>`).join(''); S.sebab.forEach(([, w], i) => $('sebab').children[i].append(nm(w))); },
  tone(who) { const a = JELING[level()[1]]?.[who]; return a && !Story.mourning && S.tok !== 'hospital' && Math.random() < .55 ? a : ''; },
  lines(p) { const here = p === people[3] && Tok.line(), all = this.lines0(p); return here && level()[1] !== 'benci' ? [here, ...all] : all; },
  lines0(p) { const l = level()[1], x = PERANGAI[p.name]?.[l] || [], c = SEMBANG[p.name], base = [...c.now().filter(Boolean), ...c.lines]; return l === 'benci' ? x : l === 'meluat' ? [...x, ...c.now().filter(Boolean)] : [...x, ...base]; },

  /* ---------- Butang masa bersembang ---------- */
  acts(p) {
    const d = document.createElement('div'); d.className = 'acts'; const add = (t, f, c = '') => { const b = document.createElement('button'); b.textContent = t; b.className = c; b.onclick = f; d.append(b); };
    add('Okey, jumpa lagi', () => { $('talk').hidden = true; talking = null; }, 'ok'); add('Sembang lagi', () => talk(p)); if (!Story.mourning) { if (KACAU[p.name]) add('Kacau dia', () => this.kacau(p), 'bad'); if (CURI[p.name]) add('Curi barang dia', () => this.curi(p), 'bad'); } $('talk').append(d);
  },
  box(p, act, line) { talking = p; const b = $('talk'), h = document.createElement('b'), i = document.createElement('em'); h.textContent = p.name; i.textContent = nm(act); this.hearts(p, h); b.replaceChildren(h, i, nm(line)); b.hidden = false; this.acts(p); hint(''); },
  kacau(p) { const l = KACAU[p.name], k = l[(p.k = ((p.k ?? -1) + 1)) % l.length]; S.jahat++; S.hari['k' + p.name] = 1; S.rapat[p.name] = Math.max(0, (S.rapat[p.name] || 0) - 2); this.like(-5 - Math.min(5, S.hari.kacau = (S.hari.kacau || 0) + 1), `Kacau ${p.name}`); this.box(p, k[0], k[1]); note(300, 140, .2, .16, 'sawtooth'); if (S.jahat >= 5) achieve('hantu'); },
  curi(p) {
    const [what, line] = CURI[p.name], again = S.hari['c' + p.name], caught = again || Math.random() < .55; S.hari['c' + p.name] = S.hari['k' + p.name] = 1; S.jahat++; S.rapat[p.name] = Math.max(0, (S.rapat[p.name] || 0) - 2);
    if (caught) { this.like(-14, `Kantoi curi ${what}`); this.box(p, `Kau cuba curi ${what}. KANTOI!`, line); note(500, 120, .3, .18, 'sawtooth'); } else { const rm = 6 + Math.floor(Math.random() * 10); S.money += rm; this.like(-3, 'Ada barang hilang. Orang mula syak'); $('talk').hidden = true; talking = null; hint(`Kau dapat ${what}, jual senyap-senyap RM ${rm}. Tapi ada orang perasan kau berlegar tadi…`); hintT = 8; }
  },

  /* ---------- Permintaan orang kampung ---------- */
  fresh() { // satu permintaan sehari
    const r = S.req; if (r && S.day - r.day >= 2) { if (r.on) this.like(-5, `Tak tunaikan janji dengan ${people[TOLONG[r.id].p].name}`); S.req = null; }
    if (!S.req) { const l = Object.keys(TOLONG).filter(k => !S.reqDone.includes(k) && !(TOLONG[k].p === 3 && S.tok !== 'well')); if (!l.length) S.reqDone = []; else { const id = S.day === 1 ? 'gigi' : pick2(l); S.req = { id, day: S.day, on: false, got: false, at: Math.floor(Math.random() * TEMPAT.length) }; } } this.place();
  },
  taskText() { const r = S.req, t = TOLONG[r.id], n = people[t.p].name; return !r.on ? `${n} nak minta tolong` : this.ready() ? `Bawa balik kat ${n}` : { cari: `Cari ${t.brg}, ${TEMPAT[r.at][2]}`, ikan: `Pancing ikan untuk ${n}`, sayur: `Bawa ${t.n} sayur kat ${n}` }[t.jenis]; },
  goReq() { const r = S.req; if (!r) return; const t = TOLONG[r.id]; if (r.on && !this.ready()) { if (t.jenis === 'cari') { hint(`Rasanya jatuh ${TEMPAT[r.at][2]}. Tengok betul-betul kat rumput.`); hintT = 6; return; } if (t.jenis === 'ikan') return act({ kind: 'fish' }); return act({ kind: 'garden' }); } act({ kind: 'talk', o: people[t.p] }); },
  ready() { const r = S.req, t = r && TOLONG[r.id]; return !!r && r.on && (t.jenis === 'sayur' ? Object.values(S.basket).reduce((a, b) => a + b, 0) >= t.n : r.got); },
  request(p) { // true when this chat was about an errand
    const r = S.req, t = r && TOLONG[r.id]; if (!t || people[t.p] !== p || Story.mourning) return false; if (p === people[3]) finish('talk');
    if (!r.on) { if (level()[1] === 'benci') return false; Story.say(p.name, t.ask, [['Boleh, saya tolong', '', () => { r.on = true; this.place(); hint({ cari: `Rasanya jatuh ${TEMPAT[r.at][2]}. Tengok betul-betul kat rumput.`, ikan: 'Pancing seekor ikan, lepas tu bawak balik.', sayur: `Tuai ${t.n} hasil kebun, lepas tu bawak balik.` }[t.jenis]); hintT = 9; }], ['Malas la', '', () => { S.reqDone.push(r.id); S.req = null; drawTasks(); }, null, -4, `Tolak tolong ${p.name}`]]); return true; }
    if (!this.ready()) { Story.say(p.name, t.nag, [['Kejap, tengah usaha', '', () => { }]]); return true; }
    if (t.jenis === 'sayur') { let n = t.n; for (const k in S.basket) { const u = Math.min(n, S.basket[k]); S.basket[k] -= u; n -= u; if (!S.basket[k]) delete S.basket[k]; } }
    S.reqDone.push(r.id); S.req = null; S.tolong++; if (t.rm) S.money += t.rm; if (S.tolong >= 3) achieve('ringan'); tune([659, 784, 988]); Story.say(p.name, t.thx, [['Sama-sama', t.rm ? `Dapat RM ${t.rm}` : '', () => { }, null, 9, `Tolong ${p.name}`]]); this.place(); return true;
  },
  caught() { const r = S.req; if (r?.on && TOLONG[r.id].jenis === 'ikan' && !r.got) { r.got = true; drawTasks(); toast(`Ikan untuk ${people[TOLONG[r.id].p].name} dah ada!`); } },
  place() { const r = S.req, t = r && TOLONG[r.id], on = !!(t && r.on && !r.got && t.jenis === 'cari'); this.item.visible = on; if (on) { const [x, z] = centre(nearest(TEMPAT[r.at][0], TEMPAT[r.at][1], reach)); this.item.position.set(x, groundY(x, z) + .06, z); this.item.rotation.y = r.at * 1.3; this.item.children.forEach((c, i) => c.visible = i === ['gigi', 'cermin', 'sudip', 'wau'].indexOf(r.id)); } drawTasks(); },
  pick() { const p = this.item.position; walkTo(p.x, p.z, () => { const r = S.req; if (!r || !this.item.visible) return; r.got = true; this.item.visible = false; drawTasks(); tune([784, 1047]); hint(`Jumpa ${TOLONG[r.id].brg}! Bawak balik kat dia.`); }); },

  /* ---------- Amaran dan halau ---------- */
  warn() {
    S.warned = true; const tok = S.tok !== 'dead'; Story.lines([['Mak Cik Senah', 'Mak Cik bukan nak masuk campoq. Tapi satu kampung dok bercakap pasai hang. Depa kata nak halau hang balik bandaq.'], [tok ? 'Tok' : 'Pak Man', tok ? '{nama}… Tok dah tak larat nak minta maaf bagi pihak kau. Kau cakap la sesuatu.' : 'Tok mung baru jah pegi, mung buat perangai gini. Kecek la gapo-gapo.']], () => Story.say(tok ? 'Tok' : 'Pak Man', tok ? 'Kau nak Tok buat apa, nak?' : 'Guano? Nok minto maaf ko dok?', [
      ['Minta maaf satu kampung, bawak kuih', 'RM 30', () => { Story.pay(-30); Story.say('Orang kampung', 'Hmm. Kuih ni sedap jugak. Tak apa la, muda-muda memang macam tu. Tapi ini last, faham?'); }, poor(30), 22],
      ['Pergi rumah ke rumah, minta maaf', 'Tak ada kuih, malu sikit', () => Story.say('Pak Man', 'Sebelah rumoh mung tubik-masuk, sapa kelupah kaki. Ho la. Pok Man maafkan. Setengoh.'), null, 14],
      ['Peduli apa saya', 'Orang kampung makin marah', () => Story.say('', 'Seluruh warung terdiam. Ada orang letak cawan, kuat.'), null, -12]]));
  },
  halau() {
    const tok = S.tok !== 'dead', well = S.tok === 'well'; Story.queue.length = 0; $('talk').hidden = true; talking = null; closePanels(); if (House.arranging) House.arrange(false);
    Story.fadeTo(() => {
      S.hour = 17.8; setWeather('cloudy', false); Story.guest(false); Story.gather([-4.4, 1.2], false); const p = player.g.position; p.x = -4.4; p.z = 5; p.y = groundY(p.x, p.z); faceTo = Math.PI; path = []; this.angry = true;
      [...Story.crowd, ...people.slice(0, 3).map(q => q.m)].forEach(m => { m.legs.forEach(l => l.visible = true); m.g.position.y += .3; m.g.rotation.y = 0; }); Story.mats.visible = false;
      Story.lines([['', 'Satu kampung berkumpul depan rumah. Ada yang bawak penyapu. Ada yang bawak sudip. Tak ada siapa senyum.'], ['Mak Cik Senah', 'Cukup la, {nama}! Mak Cik sabaq, sabaq, sabaq. Sudip Mak Cik ni pun dah tak sabaq!'], ['Pak Man', 'Mung kemah kain baju mung. Bah pun tok semakak mung.'], ['Aiman', 'Saya padam dah semua video bos. Semua sekali.'],
        well ? ['Tok', '…Kau balik bandar dulu ya, {nama}. Tok sayang kau. Tapi kampung ni bukan Tok punya sorang.'] : tok ? ['Pak Man', 'Tok mung tengoh sakik pun, mung buat perangai. Balik la.'] : ['Mak Cik Senah', 'Kalau Tok hang ada lagi, dia teriak tengok hang lagu ni.']], () => Story.ending('halau'));
    });
  },

  update(dt, t) {
    if (S.halau && !Story.busy() && !S.ended) { S.halau = false; return this.halau(); }
    if (S.hati < 20 && S.hati > 0 && !S.warned && !Story.busy() && !Story.queue.length && !Story.mourning) this.warn();
    // A small glint now and then is the only sign of a lost item
    const gl = (t % 3.2) / .7, on = this.item.visible && gl < 1 && !indoors(); this.glint.visible = on; if (on) { const k = Math.sin(gl * Math.PI), q = this.item.position; this.glint.position.set(q.x + .1, q.y + .3, q.z); this.glint.quaternion.copy(camera.quaternion); this.glint.rotateZ(gl * .5); this.glint.scale.setScalar(.12 + k * .2); this.glint.material.opacity = k * .85; }
    const r = S.req, tk = r && TOLONG[r.id], a = this.mark; a.hidden = true; if (!S.started || Story.busy()) return;
    if (tk) { const p = people[tk.p]; if (!p.off && !(!r.on && level()[1] === 'benci') && (!r.on || this.ready()) && sameRoom(p) && !(p === people[3] && Tok.asleep)) { const [x, y] = toScreen(p.x, p.m.g.position.y + (p.lie ? 1.5 : 2.95), p.z); a.hidden = false; a.textContent = r.on ? '✓' : '!'; a.style.transform = `translate(${x}px,${y + Math.sin(t * 4) * 3}px) translate(-50%,-100%)`; } }
  },
  init() {
    this.item = new T.Group(); this.item.visible = false; const g = () => { const k = new T.Group(); k.scale.setScalar(1.35); this.item.add(k); return k; }, hitm = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    let k = g(); part(k, '#f08a9a', new T.TorusGeometry(.13, .045, 6, 14, Math.PI), 0, 0, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI; part(k, '#ffffff', boxG(.05, .07, .03), Math.cos(a) * .13, .05, Math.sin(a) * .13); }
    k = g(); for (const s of [-1, 1]) part(k, '#22262e', new T.TorusGeometry(.09, .018, 6, 16), s * .11, .05, 0); part(k, '#22262e', boxG(.06, .02, .02), 0, .06, 0);
    k = g(); part(k, '#8d5533', boxG(.05, .04, .42), 0, .02, -.1); part(k, '#c9ced0', boxG(.18, .02, .2), 0, .03, .2);
    k = g(); { const m = part(k, '#e5484d', boxG(.4, .02, .4), 0, .1, 0); m.rotation.y = Math.PI / 4; part(k, '#ffd84d', boxG(.05, .025, .5), 0, .11, .3); }
    for (const c of this.item.children) { const m = new T.Mesh(ballLow, hitm); m.scale.setScalar(.7); c.add(m); } scene.add(this.item);
    this.mark = document.createElement('div'); this.mark.className = 'mark ask'; this.mark.hidden = true; $('tags').append(this.mark);
    { const g = new T.Shape(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, q = i % 2 ? .16 : 1; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } this.glint = new T.Mesh(new T.ShapeGeometry(g), new T.MeshBasicMaterial({ color: '#fff6d8', transparent: true, depthWrite: false })); this.glint.visible = false; scene.add(this.glint); } if (!S.req && S.day === 1) this.fresh(); else this.place(); this.draw();
  }
};
