/* Kampungku - semua dialog dan pilihan cerita (Bahasa Melayu).
   Pilihan: [teks, nota kecil, apa yang berlaku, sebab tak boleh pilih].
   Suara: Tok = Melayu lama, 'nak'; Senah = Kedah (hang/Mak Cik); Pak Man = Kelantan (mung/Pok Man, 'aku' bila marah);
   Aiman = 'bos'; Din = 'beb'; Boboy = 'Boy' dengan Tok, 'I' bila berlagak, 'aku' bila jujur. Pencerita = macam orang bersembang.
   Tok umur 78, jadi lahir sekitar 1948. {nama} dan {NAMA} diganti dengan nama pemain.
   Setiap jawapan mesti kena dengan pilihan: sakit apa, siapa ada kat situ, dan apa yang dah berlaku sebelum ni.
   The engine is in story.js. Consequences to keep in step:
   S.tabung = Tok's savings (help pay the hospital), S.boboy = pinjam | marah | kerja | hutang, S.din = jail | friend | worker. */
const NAMES = { senah: 'Mak Cik Senah', pak: 'Pak Man', aiman: 'Aiman', din: 'Din', boboy: 'Boboy', hykal: 'Hykal' };
const GIVES = { senah: 120, pak: 100, aiman: 25, din: 40, boboy: 150, hykal: 300 }; // sumbangan untuk bil hospital
const BILL = 450, MEDICINE = 80;
const poor = n => S.money < n && `Duit kau tinggal RM ${S.money}`;

const TAPES = [
  ['“Uhuk. Dah merah ke lampu dia ni? Haa. {nama}, kalau kau dengar kaset ni, maknanya Tok menang. Kan Tok dah kata Tok sakit. Degil.”', 0],
  ['“Atas almari ada tin biskut raya. Kau bukak, bukan jarum benang tau, duit. Biskut dia Tok dah bedal lama dah.”', 100],
  ['“Kat papan warung tu, Tok sorang je tulis {nama} takkan lari. Jangan kau malukan Tok. …Dah makan belum tu? Pergi makan.”', 0]
];
const ENDINGS = {
  besar: ['Kenduri Besar', 'Tok menang teka. Dia duduk atas pangkin, goyang kaki, tengok satu kampung menyental kawah. Pak Man kena dua biji, sebab mulut dia tak reti diam.'],
  kaset: ['Kaset Terakhir', 'Pangkin Tok tak ada siapa berani duduk. Lepas doa, kau pasang kaset dia. Satu kampung gelak sampai meleleh air mata. Lepas tu tinggal air mata je.'],
  abu: ['Rumah dari Abu', 'Kenduri buat kat rumah yang orang kampung bina balik ramai-ramai. Tingkap senget sebelah. Orang suruh betulkan, kau tak bagi.'],
  raja: ['Raja Kolam', 'Si Janggut terdampar atas jeti. Tok pandang dia, dia pandang Tok. Empat puluh tahun, weh. “Lepas je la,” kata Tok. “Dia pun dah tua.”'],
  kecil: ['Kenduri Kecil', 'Kerusi pinjam surau lima puluh, yang datang empat orang. Rendang satu kawah. Esok sarapan rendang, tengah hari rendang, malam pun rendang.'],
  kahwin: ['Kenduri Kahwin', 'Rupanya kenduri ni kenduri kahwin Tok! Pengantin perempuan masak sendiri, sebab dia tak percaya air tangan orang lain. Pak Man menyental kawah sambil lap mata. Asap, katanya.'],
  halau: ['Kena Halau', '{nama} naik bas malam tu jugak, dengan satu beg dan sebiji sudip tersangkut kat belakang baju. Kat papan teka, Mak Cik Senah tulis: “Semua menang.”'],
  bus: ['Bas Pukul Lapan', 'Pukul lapan bas sampai. Tak ada siapa hantar. Masa bas lalu depan warung, kau nampak orang tengah padam nama {nama} kat papan teka. Tak ada siapa pun gelak.']
};

const EVENTS = {
  intro: { run() {
    this.lines([['Mesej Tok', '“{NAMA}. TOK DAH NAZAK. BALIK CEPAT.” Kau terus naik bas pagi. Tiga jam menangis, sampai makcik sebelah hulur tisu dengan karipap.'],
    ['Tok', 'Haa, {nama}! Sampai pun cucu aku! Nazak? Eh, siapa pulak yang nazak? Tok elok je ni ha, Alhamdulillah. Mari duduk, mari. Nak keropok?']], () => this.say('Tok', 'Alah, {nama}, jangan la buat muka macam tu. Cuba kau jawab. Kalau Tok kata Tok sihat, kau balik ke tidak?', [
      ['Tok! Saya menangis tiga jam dalam bas tau!', '', () => this.key('Alahai, cucu aku ni… Dah, dah, lap hingus tu. Tok rindu je.')],
      ['…Tak kot, Tok.', '', () => this.key('Haa, kan! Mulut tu sebiji macam arwah nenek kau. Pedih, tapi betul.')]]));
  } },
  fake: { run() {
    this.say('Tok', 'Aduh, aduh… {nama}, bahu Tok ni ha, macam kena hempap guni beras. Tak boleh angkat tangan dah. Cepat, ambilkan keropok… eh, minyak angin! Minyak angin!', [
      ['Picit bahu Tok', 'Dapat RM 10', () => { this.pay(10); this.say('Tok', 'Haa… situ, situ, kiri sikit… amboi, lega bahu Tok! Nah, sepuluh ringgit. Duit raya kau tahun 2009. Tok ingat, saja tunggu kau minta.'); }],
      ['Tadi elok je Tok angkat keropok', '', () => this.say('Tok', 'Cis, kantoi. Kau jangan pandang Tok sebelah mata. Dulu Tok berlakon jadi Hang Jebat kat dewan orang ramai, makcik-makcik meraung tau!')]]);
  } },

  /* ----- Boboy, cucu yang balik bila pokai ----- */
  boboy: {
    clue: () => Story.tokWell() && ['Orang kampung cerita, ada kereta besar berhenti kat simpang tanya rumah Tok. Budak yang bawak tu pakai spek hitam. Dah nak Maghrib dah masa tu.'],
    run() {
      if (!this.tokWell()) return this.small(); this.guest(true);
      this.lines([['Boboy', 'TOKKK SAYANGGG! OMG Tok, Boy miss you gilaaa! Nah, donat viral. Asalnya sekotak, Boy ter-makan kat R&R tadi. Ada dua lagi, okay la kan?'],
      ['Tok', 'Ya Allah, Boboy ke ni? Lima tahun tak nampak batang hidung. Raya pun kau hantar gambar ketupat menari je kat telefon Tok.'],
      ['Boboy', 'Sorry la Tok, literally tak ada masa, meeting je memanjang. Haa, pasal bisnes tu kan… Boy stuck cashflow sikit. Dua ratus je, Tok. Next week Boy bayar double, confirm plus chop!'],
      ['Tok', '(tarik kau ke tepi, bisik-bisik) {nama}, duit tabung Tok ada la dua ratus. Itu pun simpan untuk hari susah. Tapi haih… tak sampai hati pulak Tok. Kau rasa macam mana, nak? Nak bagi ke tak payah?']], () => this.ask1());
    }
  },
  boboy2: { run() { if (S.tok !== 'well' || !S.boboy) return this.small(); this.guest(true); this.round2(); } },

  /* ----- Tok nak jual rumah ----- */
  jual: {
    clue: () => Story.tokWell() && !S.sold && !S.wed && !S.tapak && ['Orang nampak Tok bersikat depan cermin motor Pak Man, tiga kali. Rambut dia tinggal dua belas helai je pun.'],
    run() { if (S.sold || S.wed || S.tapak) return this.small(); this.askSell(true); }
  },

  sick: {
    clue: () => Story.tokWell() && ['Tok batuk tadi. Dia jeling kau, nampak kau tak tengok, terus batuk kuat sikit.'],
    run() {
      this.setTok('sick'); this.say('Tok', '{nama}… batuk Tok ni tak baik-baik. Dada rasa berat, nafas pun pendek. Bukan main-main kali ni. Keropok pun Tok tak lalu.', [
        ['Bawak Tok pergi klinik', `Ubat RM ${MEDICINE}`, () => { this.pay(-MEDICINE); this.setTok('well'); achieve('percaya'); this.say('Tok', 'Alhamdulillah, lega dah dada Tok. Pahit ya amat ubat tu, macam telan jadam. Lepas ni Tok tak nak berlakon sakit dah. Berlakon sihat pulak.'); }, poor(MEDICINE)],
        ['Buat petua: bawang putih dengan madu', 'Percuma, belum tentu jadi', () => { if (Math.random() < .35) { this.setTok('well'); this.say('Tok', 'Eh, kurang pulak batuk Tok! Petua orang dulu-dulu jangan main. Cuma nafas Tok ni… nyamuk lalu pun pengsan.'); } else { this.toHospital(); this.say('Tok', 'Hmm… pedas. Terima kasih, {nama}. Dah, pergi la buat kerja kau. Tok nak lelap kejap.'); } }],
        ['Berlakon lagi la tu', '', () => { this.toHospital(); this.say('Tok', '…Haa’ah. Berlakon je. Dah, {nama}, pergi la main. Tok tak apa-apa.'); }]]);
    }
  },
  hospital: { run() {
    this.setTok('hospital'); const geng = this.geng(), lend = geng.reduce((s, h) => s + GIVES[h], 0) + S.tabung, own = S.furn.reduce((s, f) => s + FURNITURE[f.t].p / 2, 0), bill = BILL + (S.tired ? 50 : 0), all = S.money + lend;
    const back = () => { this.setTok('well'); achieve('sihat'); this.say('Tok', 'Tok bukak mata, nampak cahaya putih, terang benderang. Berdebar Tok! Rupanya doktor suluh lampu. Tok suruh dia tutup, membazir letrik.'); };
    const chip = () => { S.tabung = Math.max(0, S.tabung - bill); this.pay(-Math.max(0, bill - lend)); const l = []; if (geng.includes('din')) l.push(['Din', '{nama}, nah. Empat puluh. Banyak syiling, sorry beb. Duit halal ni, beb. Tiga hari aku kutip tin.']); if (geng.includes('boboy')) l.push(['Boboy', 'Nah, {nama}. Seratus lima puluh. Gaji basuh pinggan aku. Jangan cakap apa-apa. Dan jangan bagitahu Tok aku menangis.']); if (geng.includes('hykal')) l.push(['Hykal', 'Dah transfer tiga ratus. …Jangan post pasal ni. Serious.']); l.length ? this.lines(l, back) : back(); };
    const where = S.tabung ? `Dale tabung Tok ado RM ${S.tabung}.` : 'Tabung Tok pulok kosong. Habih dekat Boboy.';
    this.say('Pak Man', `{nama}! Mari cepak! Tok rebah pagi tadi! Ado dekak sepita loni. Bil dio RM ${bill}. ${where}`, [
      ['Bayar semua sendiri', `RM ${bill}`, () => { this.pay(-bill); back(); }, poor(bill)],
      ['Kumpul duit sama-sama', lend ? `Tabung dan kawan-kawan ada RM ${lend}` : '', chip, !lend ? level()[1] === 'benci' ? 'Orang kampung tak nak tolong kau' : 'Tak ada siapa boleh tolong' : all < bill && `Campur duit kau, baru RM ${all}`],
      ['Jual semua perabot', `Dapat RM ${own}`, () => { S.furn = S.furn.filter(f => !FURNITURE[f.t].p); for (const [id, g] of House.items) if (!S.furn.some(f => f.id === id)) { scene.remove(g); House.items.delete(id); } refreshGrid(); House.sync(); this.pay(own); chip(); }, all + own < bill && 'Tetap tak cukup'],
      ['Saya tak mampu…', 'Tok mungkin tak balik', () => this.die()]]);
  } },
  thief: { night: true,
    clue: () => !S.gone && ['Din, kawan sekolah kau dulu tu, dah balik kampung. Semalam dia tanya orang warung, rumah kau berkunci ke tak. “Saja tanya,” katanya.'],
    run() {
      const trip = S.done.cat; this.say('', 'Krek… krek… Bunyi apa tu? Ada orang tengah geledah rumah kau! Tiba-tiba, PAP! “Adoi mak, kaki aku!” Tersepak bucu meja la tu.', [
        ['Kejar dengan penyapu!', '', () => { const ok = trip || Math.random() < .45; this.thiefChase(ok, trip); }],
        ['TOKKK! ADA PENCURI!', 'Tok tu dah tua…', () => { S.tired = true; this.thiefTok(); }, !this.tokWell() && 'Tok tak dapat datang'],
        ['Menyorok, jangan bergerak', '', () => this.thiefGone(false)]]);
    } },
  monsoon: {
    clue: () => ['Pak Man mengadu lutut dia berdenyut. Orang kampung semua faham: lutut kiri, hujan. Kalau dua-dua belah, BAH.'],
    run() {
      const any = S.plots.some(p => p.c); this.say('Pak Man', '{nama}! Lutuk Pok Man! DUO-DUO BELOH! Bah nok mari petang ni! Mung jange dok tercegak lagi, kebun tu guano?!', [
        ['Gali parit keliling kebun', 'RM 40', () => { this.pay(-40); this.side('pak'); this.startFlood(true, () => { achieve('parit'); this.say('Pak Man', 'Haa, molek! Parik mene, bah kaloh! Selamak kebun mung, {nama}. Nasib baik mung denga cakak lutuk Pok Man.'); }); }, poor(40)],
        ['Tuai cepat-cepat', 'Dapat separuh hasil', () => { let n = 0; for (const p of S.plots) if (p.c && p.g > .3) { S.basket[p.c] = (S.basket[p.c] || 0) + 1; n++; } this.side('pak'); this.startFlood(false, () => this.say('Pak Man', n ? `Kebun hanyuk doh. Tapi sempak jugok mung tuai ${n}. Lutuk Pok Man ni tok pernoh nipu ore.` : 'Alahai, sayur mung kecik lagi, tok sempak nok tuai gapo. Tapi mung denga jugok cakak Pok Man. Tu hok penting.')); }, !any && 'Kebun kau kosong'],
        ['Alah, lutut je pun', '', () => this.startFlood(false, () => this.say('Pak Man', !any ? 'Nasib baik kebun mung kosong, {nama}. Bah pun tok dapak gapo-gapo. Tapi lain kali denga la cakak lutuk Pok Man.' : 'Haa, habih licin! Haruwe pulok bereney dale batah cili mung! Pok Man royak doh. Lutuk, lutuk, lutuk. Tok sir denga.'))]]);
    } },
  fire: { night: true,
    clue: () => !S.gone && (Story.tokWell() ? ['Tok belikan kau dapur gas terpakai, suruh letak tepi langsir. “Murah je,” katanya, bangga. Haa, yang murah tu la yang seram.'] : ['Kau perasan tak, rumah kau bau hangit sikit dua tiga hari ni? Wayar lama tu.']),
    run() { this.say('Orang kampung', 'API! API! WOI, BANGUN WOI! RUMAH {NAMA} TERBAKAR! AMBIK BALDI! CEPAT WOI, CEPAT!', [['YA ALLAH, AIR! AIR!', '', () => this.startFire()]]); } },
  end: { clue: () => ['Kawah dah turun dari lori. Esok kenduri. Semua orang kejap-kejap pandang papan teka, kejap-kejap pandang {nama}.'], run() { this.ending(); } },
  small: { run() { this.small(); } }
};

Object.assign(Story, {
  key(m) { this.lines([['Tok', `${m} Nah, ambil kunci rumah kecil tu. Bumbung dia bocor sikit je. Sikit kat sini, sikit kat sana, sikit kat tengah.`], ['Mak Cik Senah', '{nama} noo? Hang tau dak, satu kampung dok teka hari apa hang nak lari balik bandaq! Sapa salah teka, kena basuh kawah masa kenduri hari ke-10. Mak Cik teka hari ketiga. Jangan malukan Mak Cik!']], () => { hint('Klik tanah untuk berjalan. Klik rumah, kebun, kolam, haiwan atau jiran untuk buat sesuatu.'); hintT = 12; }); },
  tokTalk() { if (S.tok !== 'sick') return false; this.say('Tok', 'Tak apa, penat je ni. Jangan kau cerita kat Man. Nanti sampai Kelantan dia hebahkan.'); return true; },
  tape() { const [m, rm] = TAPES[S.tape++]; this.say('Kaset Tok', m, [['Simpan kaset ni', rm ? `Dapat RM ${rm}` : '', () => { if (rm) this.pay(rm); }]]); },

  /* Pusingan pertama: Tok minta pendapat */
  ask1() {
    this.say('Tok', 'Cakap je, jangan segan. Tok ni kalau dengan cucu, mata terus rabun.', [
      ['Bagi je la, Tok. Cucu Tok jugak', 'Tabung Tok habis', () => { S.boboy = 'pinjam'; S.tabung = 0; this.lines([['Tok', 'Hmm, ye la. Nah, dua ratus. Jangan beli bukan-bukan, Boboy.'], ['Boboy', 'YESSS! Tok the best la! Love you Tok, muah muah! Eh sorry, Boy kena gerak, ada meeting. Kat… er… Bangsar.'], ['', 'Air kopi pun tak sempat sejuk, dia dah pecut. Donat dua biji tu pun dia angkut balik.']], () => this.guest(false)); }],
      ['Jangan, Tok. Kaki kencing dia ni', '', () => { S.boboy = 'marah'; this.fight(); }],
      ['Bagi kerja, bukan duit', '', () => { S.boboy = 'kerja'; this.lines([['Boboy', 'KERJA?! Maksud kau… kerja yang berpeluh tu ke? Weh, kasut I suede ni!'], ['Tok', 'Elok jugak cadangan {nama} tu. SENAH! Warung kau nak pakai orang tak?'], ['Mak Cik Senah', 'Nak, awat dak! Haa, elok la tu! Pinggan kat warung Mak Cik seratus dua belas bijik dok menimbun. Kasut tu bukak, seluaq tu singsing. Mai, jangan dok tercegat!'], ['Boboy', '…Seminggu je tau. I ada image. Thanks a lot, {nama}.']], () => { this.guest(false); this.side('boboy'); this.atWork(); }); }],
      ['Guna duit saya, Tok simpan duit Tok', 'RM 100', () => { S.boboy = 'hutang'; this.pay(-100); this.lines([['Tok', 'Haih… baiknya hati kau, nak. Macam arwah nenek kau. Dia pun orang pinjam, tak pernah reti minta balik.'], ['Boboy', 'Seratus je? Hmm… minyak dengan tol pun tak lepas. Tak apa la, {nama}, I terima je. I ni tak memilih.']], () => this.guest(false)); }, poor(100)]]);
  },
  fight() {
    this.say('Boboy', 'EXCUSE ME, {nama}?! Kau siapa nak masuk campur, hah?! Baru balik berapa hari dah acah-acah cucu mithali! Cakap je la kau nak bolot harta Tok sorang-sorang! KAN?!', [
      ['Kau tu balik bila pokai je, sengal!', 'Satu kampung dengar', () => { this.side('senah', 'pak'); this.lines([['Boboy', 'Mulut tu jaga sikit eh! Siapa bawak Tok pergi klinik mata dulu, sebelum aku pindah? AKU! {nama} ada?!'], ['Pak Man', 'Mung hantar, pahtu mung tinggal dio dekat situ. Aku hok bawok kelik naik moto. Huje pulok tu.'], ['Boboy', 'Itu… itu masa tu I ada hal la!'], ['Mak Cik Senah', 'Hal apa? Tengok wayang! Hang tu yang pi upload gambaq popcorn!'], ['Tok', 'Dah la tu… dah la. Malu la jiran dengar.'], ['Boboy', 'Okay, fine. FINE! Korang semua sama je! Jangan cari I dah lepas ni!']], () => this.guest(false)); }],
      ['Dah, jangan gaduh depan Tok', '', () => { this.side('senah'); this.lines([['Tok', 'SUDAH! Tok ni belum mati lagi, kau orang dah berebut macam ayam jumpa cacing! …Dua-dua pun cucu Tok. Dua-dua pun Tok yang dukung.'], ['Boboy', '…Sorry, Tok.'], ['', 'Dia masuk kereta. Lama jugak dia duduk dalam tu, pandang stereng, baru hidupkan enjin.']], () => this.guest(false)); }],
      ['(Halau dengan penyapu)', '', () => { this.side('aiman'); this.lines([['', 'Kau angkat penyapu lidi. Boboy lari keliling kereta dua pusingan.'], ['Aiman', 'Peh, padu bos {nama}! Saya tengah live ni! Tajuk: CUCU MACAM PELESIT, PART 1! Jangan lupa like dengan share, geng!'], ['Boboy', 'Woi budak! Delete tu! DELETE! Client I tengok nanti, mampus I!']], () => this.guest(false)); }]]);
  },
  /* Pusingan kedua: bergantung pada jawapan pertama */
  round2() {
    const bye = () => this.guest(false);
    if (S.boboy === 'kerja') return this.lines([['Boboy', 'Tok… nah. Boy beli guna gaji basuh pinggan. Selipar je. Tapi cukup la sepasang, kiri dengan kanan.'], ['Tok', '…Ish. Berhabuk betul hari ni. Masuk mata Tok ni ha.'], ['Mak Cik Senah', 'Budak ni dah boleh harap dah la ni. Hari ni pecah dua bijik ja. Hari pertama dulu, sebelaih!']], bye);
    if (S.boboy === 'marah') return this.say('Boboy', '(tengah live, menangis tapi mata kering) Guys… korang bayangkan guys… darah daging sendiri halau I… toxic, guys… I redha… eh, yang baru join tu jangan lupa follow…', [
      ['Masuk frame, tunjuk plat kereta dia', '', () => { this.side('aiman'); this.lines([['', 'Kau pusingkan kamera ke kereta. Tak sampai seminit, masuk komen: “Eh, ni kereta sewa ayah saya! Dah tiga hari tak pulang. Angkat la call, bang!”'], ['Boboy', 'Eh— alamak guys— line I tak clear guys— bye guys bye!']], bye); }],
      ['Ajak dia makan dulu', '', () => { S.boboy = 'kerja'; this.lines([['Boboy', '(suap laju-laju) …Dah tiga hari aku makan megi, weh. Bisnes tu tak ada pun. Dari dulu tak ada. Aku malu nak balik tangan kosong, tu je.'], ['Tok', 'Dah, tambah nasi tu. Lauk ikan masin je hari ni. Rumah Tok ni, kau balik tangan kosong pun Tok bukak pintu.'], ['Tok', 'Esok pergi warung Senah. Dia nak pakai orang basuh pinggan. Upah tak banyak, tapi halal.'], ['Boboy', '…Okay, Tok. Thanks, {nama}. Sorry pasal live tu.']], () => { bye(); this.side('boboy'); this.atWork(); }); }]]);
    this.lines([['Boboy', 'Tok sayanggg! Pasal duit hari tu… hehe… tengah rolling, Tok, tengah rolling. Kali ni Boy tak minta duit. Sumpah! Boy nak Tok turunkan tandatangan je. Sikit je. Kat… geran tanah ni.'], ['Tok', '(bisik) Alahai, {nama}, geran tanah pulak. Dulu bagi betis nak paha. Ni dah sampai ke tapak rumah. Macam mana ni, nak?']], () => this.say('Tok', 'Pen dah ada kat tangan Tok ni. Cepat sikit fikir.', [
      ['JANGAN SIGN, TOK! Tu geran tanah, weh!', '', () => { this.side('pak'); this.lines([['Boboy', '{nama}, kau ni memang dengki la, siot! Hati busuk!'], ['Pak Man', 'Pok Man pegang pare ni nok tebah rumpuk jah. Tapi rumpuk hok panje tu… dekat kaki mung la pulok.'], ['Boboy', '…Err. Okay. Noted. Boy gerak dulu ya, Tok. Assalamualaikum, Pak Man. Assalamualaikum, parang.']], bye); }],
      ['Ikut Tok la', '', () => this.lines([['', 'Tok masuk bilik, keluar bawak sampul coklat, hulur kat Boboy. Boboy tak tengok pun apa dalam tu. Terus pecut macam pelesit.'], ['Tok', 'Hehehe. Tu kad jaminan periuk nasi, nak. Tahun 1994 punya. Tok ni tua je, bukannya nyanyuk.']], bye)],
      ['Bayar hutang dulu, baru cerita', '', () => { const back = S.boboy === 'hutang' ? 60 : 0; if (back) this.pay(back); else S.tabung = 80; this.lines([['Boboy', back ? 'Ish, berkira la kau ni… nah, enam puluh. Tu je yang ada. Tol balik pun aku tak tahu nak bayar guna apa.' : 'Ish, berkira la kau ni… nah, lapan puluh. Tu je yang ada. Tol balik pun aku tak tahu nak bayar guna apa.'], ['Tok', 'Amboi, dapat jugak separuh! Tok pegang duit khairat kampung lapan tahun, nak kutip seringgit pun payah.']], bye); }]]));
  },

  /* ----- Hykal, cucu kaya yang datang untuk menunjuk ----- */
  hykal1(then) {
    this.lines([['', 'VROOOOM! Debu naik setinggi rumah. Ayam lari bertempiaran. Kereta sport oren berhenti betul-betul atas bunga Tok.'],
      ['Hykal', 'Uish, kampung ni still wujud eh? Hai Tok. Hai… {nama}, kan? Kau lagi kat sini. Still naik bas? Cute.'],
      ['Hykal', '(tunjuk jam) Jam ni je boleh beli rumah kecil kau tu. Dua buah. Dengan ayam sekali.']], () => this.say('Hykal', 'Apa pandang-pandang? Tak pernah tengok supercar?', [
      ['Lawa. Sewa berapa sehari?', '', () => this.lines([['Hykal', 'SEWA?! Hello! Ni CASH, okay! C-A-S-H!'], ['Aiman', 'Bos, tadi kat simpang dia tanya saya mana stesen minyak paling murah.'], ['Hykal', 'Budak ni siapa ajar cakap?!']], then), null, 2],
      ['Kau datang jumpa Tok ke tunjuk kereta?', '', () => this.lines([['Hykal', '…Dua-dua la. Kenapa, salah?'], ['Tok', 'Tak apa, {nama}. Dia singgah lima minit pun Tok dah suka. Hykal, masuk la minum dulu.'], ['Hykal', 'Err, tak boleh, Tok. Interior putih. Nanti kena debu.']], then), null, 4],
      ['(Baling selipar kat kereta dia)', 'Satu kampung terkejut', () => this.lines([['', 'PAP! Selipar kau mendarat atas bonet.'], ['Hykal', 'CAT AKU! Kau tau tak berapa harga cat tu?! Kau jual buah pinggang pun tak cukup, gila!'], ['Mak Cik Senah', 'Awat pakai selipaq ja? Mak Cik ada lesung batu.']], then), null, -6],
      ['Hmm. Dah makan? Nasi ada lagi', 'Buat tak layan', () => this.lines([['Hykal', '…Nasi apa?'], ['Tok', 'Nasi dengan ikan masin je. Dulu kau suka.'], ['Hykal', '(telan air liur) Tak apa. I low-carb.']], then), null, 5]]));
  },
  hykal2() {
    this.lines([['', 'VROOOOM! Kali ni dia hon dari simpang lagi. Lagu hon dia… lagu tema filem.'], ['Hykal', 'Yo {nama}! Kereta aku kosong ke seratus, tiga saat. Kau kosong ke seratus? Tiga hari kot.'], ['Hykal', 'Jom lumba sampai surau. Kalau aku menang, kau basuh kereta aku. Pakai berus gigi.']], () => this.say('Hykal', 'Apa macam? Berani ke tak?', [
      ['Set! Aku naik basikal Pak Man', '', () => { this.lumbaShow(false); this.lines([['', 'Kereta dia meluncur… sepuluh meter. KRAKKK. Bampar tersangkut atas bonggol depan simpang. Kau lalu sebelah dia, siap bunyikan loceng basikal.'], ['Hykal', 'BONGGOL TU ILLEGAL! Siapa buat bonggol tinggi macam tu?!'], ['Pak Man', 'Pok Man hok buat. Sebab kereto gini la.']], () => this.hykalBye()); }, null, 5],
      ['Set! Tapi ikut batas sawah', '', () => { this.lumbaShow(true); this.lines([['', 'Dia tekan minyak. Kereta oren tu terbang cantik… terus masuk selut sampai ke cermin sisi.'], ['Hykal', 'TOLONG! KASUT AKU! Eh, KERETA AKU!'], ['Pak Man', 'Kerba Pok Man tarik jap. Kuaso kudo dio… sekor kerba.'], ['Hykal', 'Jangan rakam, Aiman! JANGAN RAKAM!']], () => this.hykalBye()); }, null, 6],
      ['Kau ni tak penat ke menunjuk?', '', () => this.lines([['Hykal', 'Kau jealous, cakap jealous! Aku dari kosong, okay! Tak ada siapa tolong aku! TAK ADA SIAPA!'], ['', 'Dia terjerit kuat sangat. Semua orang kat warung pandang. Dia sendiri pun macam terkejut.'], ['Hykal', '…Aku ada meeting.']], () => this.hykalBye()), null, 1],
      ['(Letak ayam dalam kereta dia)', 'Interior putih…', () => this.lines([['', 'Tiga ekor. Dua minit. Interior putih tu tak putih lagi.'], ['Hykal', 'APA NI?! BAU APA NI?! {nama}!!! AKU SAMAN KAU! AKU SAMAN AYAM KAU!'], ['Tok', 'Haih, {nama}… (tapi bahu dia terhinggut-hinggut tahan gelak)']], () => this.hykalBye()), null, -5]]));
  },
  hykal3() {
    this.lines([['', 'Pintu sebelah terbuka. Keluar seorang lelaki bertali leher, kepit pelan besar. Rupanya Hykal bukan datang saja-saja.'], ['Hykal', 'Okay, enough. Straight to business. Aku nak beli kolam ni, sawah tu, semua. Buat resort. “KAMPUNG VIBES by Hykal”. Satu malam lapan ratus.'], ['Hykal', '(tarik kau ke tepi) {nama}, kau rapat dengan Tok. Kau pujuk dia, aku bagi lima ratus. Cash. Sekarang.']], () => this.say('Hykal', 'Lima ratus untuk cakap sepatah. Orang macam kau mana pernah dapat offer macam ni.', [
      ['Ambil duit tu, pujuk Tok', 'Dapat RM 500', () => { this.pay(500); this.lines([['Tok', '…Kau pun, {nama}? Kau pun nak Tok jual kolam ni?'], ['', 'Tok tak marah. Dia cuma masuk rumah, tutup pintu perlahan-lahan. Itu lagi teruk.'], ['Pak Man', 'Mung denga sini. Kole tu tok dijua. Mung pun, kalu buleh, tok payoh duduk dekak aku doh.'], ['Hykal', 'Whatever. Tak jadi pun, simpan je duit tu. Rupanya kau sama je dengan aku.']], () => this.hykalBye()); }, null, -24],
      ['Kolam ni bukan untuk dijual, weh!', '', () => { this.side('pak', 'aiman'); this.lines([['Hykal', 'Kau siapa?! Aku yang ada duit! Kau ada apa?! Kau ada APA, hah?!'], ['Pak Man', 'Dio ado kito.'], ['Mak Cik Senah', 'Haa! Dia ada kami! Hang ada sapa, Hykal? Lawyer hang tu? Dia pun dok makan kuih Mak Cik!'], ['Hykal', '…Fine. FINE. Kampung bangang.'], ['', 'Dia masuk kereta. Lama enjin tu hidup, baru dia gerak.']], () => this.hykalBye()); }, null, 9],
      ['Kau tidur sini semalam dulu, baru cerita', '', () => { S.hykalSoft = true; this.side('hykal'); this.lines([['Hykal', 'Tidur SINI? Tak ada aircond? …Okay. Satu malam. Untuk market research.'], ['', 'Pukul tiga pagi kau dengar bunyi kat serambi. Hykal, duduk sorang-sorang, makan nasi dengan ikan masin. Dua pinggan.'], ['Hykal', 'Rumah aku lapan bilik, {nama}. Aku makan depan TV. Sorang. Tiap-tiap malam.'], ['Hykal', '…Resort tu tak jadi la. Kalau aku buat resort, mana aku nak balik.']], () => this.hykalBye()); }, null, 12]]));
  },
  // Dari bulan ketiga dan seterusnya
  hykalLagi() {
    if (S.hykalSoft) return this.lines([['Hykal', 'Hai {nama}. Relaks, aku datang makan je. Ni, aku bawak ikan masin. Premium.'], ['Mak Cik Senah', 'Ikan masin premium tu lagu mana? Masin dia ada sijil ka?'], ['Hykal', 'Mak Cik jangan start.']], () => { Hati.daily('hykal', 2, 'Layan Hykal makan'); this.hykalBye(); });
    this.lines([['Hykal', 'Tengok rim baru aku. Satu rim ni sama harga dengan motor Pak Man. Empat biji.']], () => this.say('Hykal', 'Senyap je? Jealous la tu.', [
      ['Rim lawa. Orangnya bila nak upgrade?', '', () => this.lines([['Aiman', 'OHHHHH! Kena! Bos, ulang balik, saya tak sempat rakam!'], ['Hykal', '…Bulan depan aku datang lagi. Kau tunggu.']], () => this.hykalBye()), null, 2],
      ['Tok ada masak lebih. Duduk la', '', () => { S.hykalSoft = true; this.side('hykal'); this.lines([['Hykal', '…Lauk apa?'], ['', 'Dia tambah nasi tiga kali. Tak sebut pasal rim langsung.']], () => this.hykalBye()); }, null, 6]]));
  },
  hykalLate() {
    this.lines([['', 'Tak ada bunyi enjin kuat kali ni. Kereta oren tu masuk perlahan-lahan, berhenti jauh sikit.'], ['Hykal', 'Aku dapat mesej… aku ingat Tok bergurau. Macam selalu. Aku ada meeting. Aku ingat sempat.']], () => this.say('Hykal', 'Aku ada segalanya, {nama}. Tapi aku tak ada satu pun gambar dengan dia.', [
      ['Peluk dia', '', () => { S.hykal = 3; S.hykalSoft = true; this.side('hykal'); this.lines([['', 'Dia menangis macam budak kecil. Cermin mata mahal dia jatuh. Tak ada siapa kutip.'], ['Hykal', 'Boleh tak… aku datang lagi? Naik bas pun tak apa.']], () => this.hykalBye()); }, null, 10],
      ['Meeting kau tu berbaloi tak?', '', () => { S.hykal = 3; this.lines([['Hykal', '…Tak.'], ['', 'Itu je dia jawab. Dia letak jam mahal dia atas pangkin Tok, dan pergi.']], () => this.hykalBye()); }, null, -2]]));
  },

  askLand(tanya) {
    const RM = 4500; if (S.tapak) return hint('Kebun kau, {nama}. Ayam Tok dah baca papan tu. Dia orang buat tak tahu je.'); if (S.tanah) return this.askTapak();
    this.say('Ah Seng (telefon)', tanya ? 'Tuan dia orang KL. Dia nak buat homestay. Malam pertama tidur dalam khemah, katak masuk selipar. Pagi tu jugak dia telefon saya suruh jual.' : 'Hello, Kedai Ah Seng. Oh, tanah Tok tu? Ya, ya, saya tolong uruskan. RM 4,500, geran siap. Orang lain tanya pun saya kata tunggu dulu. Saya simpan untuk kau.', [
      ['Saya beli. Tanah ni balik pada kami', 'RM 4,500', () => { this.pay(-RM); S.tanah = true; Kalendar.note('tanah'); this.landShow(); }, S.money < RM && `Kurang RM ${(RM - S.money).toLocaleString('en')} lagi. Duit kau RM ${S.money.toLocaleString('en')}`],
      ...(tanya ? [] : [['Kenapa cepat sangat dia nak jual balik?', '', () => this.askLand(true)]]), ['Nanti saya kumpul duit dulu', '', () => hint('Jual ikan dengan hasil kebun. Sikit-sikit, lama-lama jadi tanah.')]]);
  },
  landBought() {
    const dead = S.tok === 'dead'; achieve('tanah'); Hati.like(8, 'Beli balik tanah pusaka Tok');
    this.lines(this.tokWell() ? [['', 'Tok berdiri depan papan tu lama. Dia baca nama kau. Baca lagi sekali. Pegang tiang tu macam bersalam dengan kawan lama.'], ['Tok', 'Nenek kau tanam pokok bunga raya kat sudut tu dulu, {nama}. Tok jual, Tok kata tak kisah. Tok tipu.'], ['Tok', '…Mata Tok masuk habuk. Banyak betul habuk kat tanah kau ni. Sapu la sikit.']]
      : dead ? [['Mak Cik Senah', 'Hang beli balik, {nama}? Ya Allah… Kalau Tok ada, mesti dia kata hang ni membazir. Lepaih tu dia pi menangih belakang reban.'], ['', 'Angin petang lalu atas tapak rumah tu. Kau rasa macam ada orang tengah senyum.']]
      : [['Mak Cik Senah', 'Hang beli balik, {nama}? Ya Allah… Satgi Mak Cik habaq kat Tok hang. Dengaq berita ni, demam dia pun lari.'], ['', 'Kau pandang nama kau kat papan tu. Huruf dia senget sikit. Tak apa. Tanah dia lurus.']], () => this.askTapak());
  },
  // One choice, for good: Tok's house again, or twice the kebun
  askTapak() {
    const w = this.tokWell(); this.comeOver(w ? 3 : 0); this.say(w ? 'Tok' : 'Mak Cik Senah', w ? 'Jadi, {nama}, kau nak buat apa dengan tanah ni? Tok ikut je. Kalau tanya Tok pun… eh, tak payah tanya Tok. Kau pilih.' : 'Tanah dah jadi hang punya, {nama}. La ni hang nak buat apa? Habaq ja, satu kampung mai tolong.', [
      ['Bina balik Rumah Tok', 'Gotong-royong. Tak boleh tukar lepas ni', () => this.buildTok(), S.tok !== 'dead' && !S.wed && 'Tok kata tunggu dulu. Ada benda dia nak bagitahu'],
      ['Besarkan kebun', '12 petak lagi. Tak boleh tukar lepas ni', () => this.buildKebun()],
      ['Nak fikir dulu', '', () => hint('Bila dah sedia, klik papan tanda kat tanah kau tu.')]]);
  },
  tokBuilt() {
    achieve('tapak'); Kalendar.note('tapakrumah'); Hati.like(8, 'Bina balik Rumah Tok');
    this.lines(this.tokWell() ? [['', 'Satu kampung turun. Papan sampai, paku sampai, kuih pun sampai. Asar tapak kosong, Maghrib dah ada rumah.'], ['Tok', 'Tok pijak anak tangga ketiga tu tadi. Berbunyi. Sama macam dulu. …Siapa yang ingat nak bagi dia bunyi sama ni?'], ['Mak Cik Senah', 'Haa, la ni baru muat sebelaih biji periuk aku! ' + (S.gone ? 'Bilik depan tu hang punya, {nama}. Jangan dok segan-segan.' : 'Hang jangan dok sedih, {nama}. Katil tu Mak Cik tinggai kat hang. Lauk Mak Cik hantaq hari-hari.')], ['', S.gone ? 'Malam tu Tok berdengkur, Mak Cik Senah menyahut. Kau tak boleh lelap langsung. Tapi kau tak merungut.' : 'Malam tu rumah kau sunyi. Lega. Lepas tu dari seberang laman, kau dengar Tok berdengkur, Mak Cik Senah menyahut.']]
      : S.tok === 'dead' ? [['', 'Satu kampung turun. Tak ada siapa suruh. Pak Man yang paku papan terakhir, lama dia pegang tukul tu.'], ['Mak Cik Senah', 'Kerusi dia Mak Cik letak tempat sama, {nama}. Balang keropok pun. Biaq la penuh.'], ['', 'Kau bukak tingkap. Angin masuk. Rumah tu berbunyi sikit, macam orang tua baru bangun tidur.']]
      : [['', 'Satu kampung turun. Papan sampai, paku sampai, kuih pun sampai. Asar tapak kosong, Maghrib dah ada rumah.'], ['Mak Cik Senah', 'Satgi Tok hang nampak rumah ni, sat tu jugak dia sihat. Hang tengok la.']]);
  },
  kebunBuilt() {
    achieve('tapak'); Kalendar.note('tapakkebun'); Hati.like(5, 'Besarkan kebun atas tanah Tok'); for (const c in CROPS) S.seeds[c] = (S.seeds[c] || 0) + 4;
    this.lines([['Pak Man', 'Haa, molek! Duo belah petok baru. Nah, beneh duo belah bijik, Pok Man wi. Jange tanye mano Pok Man dapat.'], ...(this.tokWell() ? [['Tok', 'Petak cili tu dulu ruang tamu Tok. Yang hujung sana tu dapur. Jadi kalau kau siram, siram dapur dulu. Situ selalu panas.']] : []), ['Mak Cik Senah', 'Banyak ni, {nama}! Sayuq hang, Mak Cik beli semua. Warung Mak Cik la ni ada kebun sendiri, noo.']], () => hint('Kebun kau sekarang 24 petak. Dapat 12 benih percuma.'));
  },
  askSell(fresh) {
    this.say('Tok', fresh ? '{nama}… sini kejap. Tok nak tanya sikit, kau jangan gelak pulak. Kalau la… kalau Tok jual rumah Tok ni, kau marah tak?' : 'Dah, jangan pandang Tok macam tu. Jawab je. Jual ke tidak?', [
      ['Jual je la, Tok. Rumah besar, penat nak menyapu', 'Rumah Tok akan hilang', () => { this.sellShow(); this.lines([['', 'Petang tu jugak lori sampai, lapan orang turun. Sekeping-sekeping papan rumah Tok diangkut. Asar ada rumah, Maghrib tinggal tapak.'], ['', 'Cat papan TERJUAL tu pun belum kering, dah tergantung satu lagi kat bawah: DIJUAL SEMULA, RM 4,500.'], ['Tok', 'Haa, licin. Laju betul budak-budak tu buat kerja. Err… malam ni Tok tumpang rumah kau, ya? Kejap je.']]); }],
      ['Eh jangan, Tok! Tu rumah pusaka!', '', () => this.say('Tok', 'Hmm, ye la, ye la. Tak jadi jual. …Kalau Tok KAHWIN pulak, kau marah tak?', [
        ['KAHWIN?! DENGAN SIAPA?!', '', () => this.say('Tok', 'Shhh! Mulut tu! Satu kampung dengar karang! …Dengan… alaa, yang rendang dia sedap tu. Yang kalau membebel tak ada noktah tu. Haa, dia la. Senah.', [
          ['Pergi pinang dia, Tok!', '', () => { S.wed = 'sana'; Kalendar.note('wed'); achieve('pengantin'); this.side('senah'); this.lines([['', 'Petang tu jugak kau teman Tok ke warung. Tok bawak sirih, cincin, dengan sebungkus keropok. Tangan dia menggigil.'], ['Mak Cik Senah', 'Dua belaih tahun Mak Cik dok menjanda, hari-hari hantaq lauk kat dia! Rendang dah, gulai dah, kuih pun dah! La ni baru dia faham! Ya Allah, lembap sungguh orang tua ni!'], ['Pak Man', 'Ho la, baru nok jadi! Pok Man penat doh jadi posme. Mangkuk tingkat tu ulang-alik lalu depe rumoh Pok Man.']]); }],
          ['Tok dah 78 tahun, Tok…', '', () => this.say('Tok', 'Orang kata tua-tua kelapa, makin tua makin… makin senang jatuh. Eh, bukan. Tak apa la, kau faham maksud Tok.')]])],
        ['Tok makan ubat dulu', '', () => this.say('Tok', 'Ish, budak ni! Orang tanya elok-elok, disuruhnya makan ubat.')]])],
      ...(fresh ? [['Kenapa tiba-tiba nak jual?', '', () => this.say('Tok', 'Eh, saja je. Mana ada apa-apa. Hish, bahang betul hari ni, ya? Merah? Mana ada merah! Kena matahari la ni!', [['Hmmmm.', '', () => this.askSell(false)]])]] : [])]);
  },
  reveal() {
    const wedding = reply => { S.wed = 'sini'; Kalendar.note('wed'); achieve('pengantin'); this.side('senah'); if (!S.gone) { const f = { id: 1 + Math.max(0, ...S.furn.map(o => o.id)), t: 'katil', x: null, z: null, r: 0, on: false }; S.furn.push(f); f.on = House.spot(f); refreshGrid(); House.sync(); } this.setTok(S.tok); this.lines([['Tok', reply], ['Mak Cik Senah', 'Periuk besaq Mak Cik letak tepi tingkap noo. Blender kat kepala katil. Hang dok diam-diam, jangan dok menyemak, Mak Cik nak kemaih.'], ['Tok', 'Kau tidur hujung sana sikit ya, {nama}. Pusing dinding.'], ['', 'Rumah kau sebilik je. Sekarang isinya tiga orang, seekor kucing, dengan sebelas biji periuk. Tok berdengkur, Mak Cik Senah menyahut.']]); };
    this.lines([['', 'Pagi-pagi buta ada orang ketuk pintu. Kau bukak. Mak Cik Senah, dua beg, sebelas biji periuk, jari merah berinai.'], ['Mak Cik Senah', 'Assalamualaikum! Haa, {nama}, bangun dah hang. Rumah Mak Cik dah bagi kat anak sedara, depa baru kahwin. Tepi sikit, tepi sikit, periuk ni berat. Dapoq hang kat mana? Tak dak dapoq?! Ya Allah.'], ['Tok', 'Haa… ni Tok nak bagitahu ni. Duit rumah tu… Tok buat hantaran. Kami dah nikah kat surau lepas Subuh tadi. Sekali lafaz je! Tok imam pun terkejut.'], ['Aiman', 'WEHHH, PLOT TWIST! Patut la Tok beli minyak rambut! Geng, geng, tengok ni geng!']], () => this.say('Tok', 'Jadi… hehe… tumpang rumah kau la, ya? Kejap je. Sampai Tok ada rumah lain. Tok tak cari pun lagi.', [
      ['TOKKKKK?!', '', () => wedding('Ye, ye, Tok tahu. Patutnya Tok bagitahu dulu. Tapi dah nikah dah, nak buat macam mana.')], ['Tahniah! …tapi rumah saya sebilik je, Tok', '', () => wedding('Sebilik pun jadi. Dulu Tok sebelas beradik satu bilik, elok je membesar.')], ['Saya tidur kebun je la', '', () => wedding('Eh, jangan. Nyamuk kebun tu garang. Muat je kita, rapat-rapat sikit.')]]));
  },

  die() {
    S.deathDay = S.day; Kalendar.note('death'); this.fadeTo(() => {
      this.setTok('dead'); S.hour = 10; setWeather('cloudy', false); this.gather([-4.4, 1.5], true); this.mourning = true; const p = player.g.position; p.x = -4.4; p.z = 3.5; p.y = groundY(p.x, p.z); faceTo = Math.PI; cat.g.position.set(-5.5, 0, 3.4);
      const last = () => this.say('Mak Cik Senah', 'Mai sini, {nama}. Teriak la, tak pa. Hang bukan sorang. Lepaih ni makan rumah Mak Cik. Hari-hari. Faham dak?', [['Terima kasih, Mak Cik', '', () => { this.side('senah', 'pak'); hint('Duduklah dulu. Malam ni baru orang kampung balik.'); }]]);
      this.lines([['', 'Tok pergi sebelum Subuh. Tenang je, macam orang tidur.'], ['', 'Satu kampung datang. Selipar penuh kat tangga. Semua duduk bersila, baca Yasin perlahan-lahan. Tak ada siapa bergurau hari ni.'], ['Pak Man', 'Limo puluh tahun dio duk nipu aku. Kali ni… aku harak sangak dio nipu lagi.']], () => {
        if (S.boboy === 'kerja') return this.say('', 'Kat belakang, Boboy basuh pinggan sorang-sorang dari semalam. Tak bercakap sepatah pun. Kasut suede dia basah lencun.', [['Duduk sebelah dia', '', last]]);
        if (!S.boboy) return last();
        this.guest(true); this.say('Boboy', 'TOKKK! Kenapa tinggal Boy, Tokkk! Ya Allah, Tokkk! …Eh, {nama}. Sini jap. Geran tanah tu… Tok simpan kat mana, ek?', [
          ['Kau keluar. Sekarang jugak.', '', () => this.say('', 'Semua diam, tunduk pandang tikar. Pak Man bangun, pegang bahu Boboy, hantar dia sampai ke kereta.', [['…', '', () => { this.guest(false); last(); }]])],
          ['Duduk. Baca Yasin dulu.', '', () => this.say('Boboy', '(pegang Yasin terbalik, lama dia diam) …Aku tak sempat pun jumpa dia elok-elok, {nama}. Aku ingat ada masa lagi.', [['Aku pun', '', () => { S.boboy = 'kerja'; this.guest(false); last(); }]])]]);
      });
    });
  },

  oyenHero() { this.say('Oyen', 'Meow. (Oyen baring melintang tengah jalan. Pencuri tu tersungkur macam nangka busuk. Tak sia-sia kau bela dia.)', [['Terbaik la, Oyen!', '', () => this.dinTalk()]]); },
  tokHero() { this.say('Tok', 'WOI! Kau belum kenal aku! Johan silat daerah tahun tujuh puluh dua ni! HIYAAA— …adoi. Pinggang. Pinggang aku. {nama}, pegang Tok, {nama}.', [['Tok, duduk dulu, Tok', '', () => this.dinTalk()]]); },
  dinTalk() {
    this.thief.g.visible = false; const d = people[4]; d.m.g.visible = true; const p = player.g.position; d.m.g.position.set(p.x - .3, 0, p.z + 1.2); d.m.g.rotation.y = Math.PI; faceTo = 0; achieve('pencuri');
    this.say('Din', 'Eh, jap jap jap! {nama}! Aku ni! Din! 5 Cekal! Laa, rumah kau ke ni? Aku… er… salah rumah. Dah tiga malam salah rumah.', [
      ['Panggil polis', 'Ganjaran RM 50', () => { S.din = 'jail'; this.pay(50); this.dinHome(); this.say('Din', 'Tak apa la, beb. Memang salah aku. Cuma… kalau kau lalu depan rumah mak aku, tolong siram pokok bunga dia. Dia dah tak larat angkat baldi.'); }],
      ['Ajak makan, lepas tu lepaskan', '', () => { S.din = 'friend'; this.side('din'); this.resetDin(); this.say('Din', '(makan, tak angkat muka) …Lama dah aku tak makan nasi panas, {nama}. Aku ingat ni. Sampai bila-bila aku ingat.'); }],
      ['Suruh kerja kat kebun', 'Kebun disiram setiap pagi', () => { S.din = 'worker'; this.side('din'); this.resetDin(); this.say('Din', 'Siram pokok je? Fuh, lega aku. Aku ingat kau nak suruh aku mengaku depan Tok. Orait beb, set! Pagi esok aku datang.'); }]]);
  },
  robbed() {
    const n = Math.round(S.money * .3), f = this.loot && S.furn.includes(this.loot) && this.loot; Babak.carry(null); this.pay(-n); if (f) { S.furn = S.furn.filter(o => o !== f); scene.remove(House.items.get(f.id)); House.items.delete(f.id); refreshGrid(); House.sync(); }
    this.say('', `Dia dah hilang dalam gelap, baru kau berani periksa. RM ${n}${f ? ` dengan ${FURNITURE[f.t].n.toLowerCase()}` : ''} kena kebas! Siap tinggal nota: “Sorry beb. Terdesak. Taste kau lawa.”`);
  },
  saved() { this.say(this.tokWell() ? 'Tok' : 'Orang kampung', !this.tokWell() ? 'Alhamdulillah, selamat, {nama}! Dinding je hangus sebelah. Esok kami datang tolong cat.' : 'Alhamdulillah, selamat jugak. Dinding je hangus sebelah. Eh, {nama}, keropok yang Tok sorok tepi langsir tu dah garing. Nak rasa?'); },
  burned() { this.say('', 'Habis. Sebiji rumah jadi arang. Tinggal abu, paku, dengan sebatang tiang yang degil tak nak tumbang.', [['Duduk kejap', '', () => this.rubble()]]); },
  rubble() {
    if (!S.gone) return; const n = this.geng().length, tok = this.tokWell();
    this.say(tok ? 'Tok' : 'Mak Cik Senah', tok && S.sold ? 'Rumah Tok dah dijual, rumah kau dah jadi arang. Haih, pandai betul kita anak-beranak. Dah, malam ni tidur warung Senah semua.' : tok ? 'Sudah la tu, {nama}. Papan boleh cari. Yang penting kau tak apa-apa. Tidur rumah Tok dulu. Tok berdengkur sikit je. Ye la, banyak.' : 'Dah la, {nama}, toksah dok teriak dah. Rumah buleh buat lain. Mai tidoq rumah Mak Cik dulu. Nasi pun ada lagi tu.', [
      ['Bina sendiri', 'RM 150', () => { this.pay(-150); this.rebuild(false); }, poor(150)],
      ['Panggil gotong-royong', 'Percuma', () => this.rebuild(true), n < 2 && `Geng kau baru ${n} orang, kena ada dua`],
      ['Belum lagi', '', () => hint('Klik runtuhan bila kau dah sedia nak bina balik.')]]);
  },
  rebuiltLine(together) { this.say(together ? 'Orang kampung' : '', together ? 'Dua puluh orang datang. Lima yang bertukang, lima belas yang bagi pendapat. Siap jugak! Eh, tukul siapa tertinggal ni?' : 'Tiga kali terketuk jari sendiri. Senget sikit, tapi berdiri la jugak rumah kau.'); }
});

const SMALL = {
  slippers() { this.say('Mak Cik Senah', '{nama}! Awat selipaq Mak Cik tinggai sebelah ni?! Yang kiri hilang! Pencuri mana la pulak ni, kaki dia ada sebelah ja ka?!', [
    ['Siasat', '', () => { this.slipperShow(); this.say('', 'Kau jenguk bawah rumah. Empat belas selipar, semua kiri. Oyen tengah baring atasnya, macam bos.', [
      ['Pulangkan semua', '', () => { this.side('senah'); this.say('Mak Cik Senah', 'Haa, jumpa dah! Oyen, hang jangan dok mai warung Mak Cik dah! …Esok mai la. Ada kepala ikan.'); }],
      ['Jual sebelah-sebelah', 'Dapat RM 24', () => { this.pay(24); this.drop('senah'); this.say('Aiman', 'Siapa je nak beli selipar sebelah, bos… eh. Eh, dah tiga orang PM. Diorang tanya ada yang kanan tak.'); }]]); }],
    ['Bukan masalah saya', '', () => this.say('Mak Cik Senah', 'Oh, lagu tu noo. Selipaq hang mana? Tengok kaki tu sat.')]]); },
  ghost() { this.say('Aiman', 'Mari mari! Bos {nama}, mari! Tengok pontianak, lima ringgit je sorang! Pokok pisang belakang tu, lepas Isyak! Kalau tak takut, duit tetap tak pulang!', [
    ['Beli tiket', 'RM 5', () => { this.pay(-5); this.ghostShow(); this.say('', 'Kain putih melambai-lambai. Semua lari lintang-pukang, ada yang masuk longkang. Lepas tu “hantu” tu bersin, angkat telekung dari ampaian, masuk rumah.', [
      ['Diam-diam, kita bahagi untung', 'Dapat RM 25', () => { this.pay(25); this.side('aiman'); this.say('Aiman', 'Peh, ngam la bos! Minggu depan kita buat toyol pulak. Adik saya botak, dah boleh dah.'); }],
      ['Bagitahu Mak Cik Senah', '', () => { this.side('senah'); this.say('Mak Cik Senah', 'HANTU?! Tu telekung Mak Cik la, bertuah punya budak! Aiman! Mai sini hang! Hang jangan lari, Mak Cik habaq kat mak hang!'); }]]); }, poor(5)],
    ['Mana ada hantu la', '', () => this.say('Aiman', 'Haa, Abang Mat pun cakap macam tu dulu. Sekarang dia dah pindah Shah Alam. Fikir la sendiri, bos.')]]); },
  durian() { this.say('Pak Man', 'Pokok aku, duria aku la! Senah pulok kato bumbung dio hok tebok, jadi duria dio! Gapo benda! Haa, {nama}, mung jadi hakim. Duria sapo?', [
    ['Durian Pak Man', '', () => { this.side('pak'); this.drop('senah'); this.say('Mak Cik Senah', 'Oh, lagu tu. Tak pa. Mak Cik tak kecik hati aih. Cuma lepaih ni teh hang, hang tarik sendiri la.'); }],
    ['Durian Mak Cik Senah', '', () => { this.side('senah'); this.drop('pak'); this.say('Pak Man', 'Hakim gapo gini! Make nasi warung dio la tu! Tok aci!'); }],
    ['Makan bahan bukti', 'Ubat sakit perut, RM 15', () => { this.pay(-15); this.side('pak', 'senah'); this.say('Mak Cik Senah', 'Amboi, licin dah! Durian pun tak dak, gaduh pun tak jadi. Awat la tak panggil hang dari dulu.'); }, poor(15)]]); },
  yb() { this.say('Mak Cik Senah', 'Cepat, cepat! YB nak mai! Cat depan kedai ja, belakang toksah. Dia mai sat ja pun, ambik gambaq pastu balik.', [
    ['Tolong mengecat', 'Dapat RM 40', () => { this.pay(40); this.say('Aiman', 'YB singgah tujuh minit je, bos. Sebelas keping gambar. Semua orang dia salam, tiang lampu pun dia salam. Saya ada video.'); }],
    ['Bawak YB ikut jalan belakang', '', () => { this.side('aiman', 'pak'); this.ybFall(); this.say('Pak Man', 'Dio jatuh dale longke! Hahaha! Esok pagi tu jugok lori tar sapa! Lape tahun kito dok mitok, weh!'); }],
    ['Minta bumbung baru', '', () => this.say('', 'Bumbung tak dapat, kalendar dapat. Dua belas bulan, dua belas muka YB.')]]); },
  viral() { this.say('Aiman', 'BOS {NAMA}! BOS! Video Oyen jatuh baldi dah dua juta view! DUA JUTA! Orang Brazil pun komen!', [
    ['Jual baju Oyen', 'Dapat RM 60', () => { this.pay(60); this.say('', 'Laku macam goreng pisang panas. Oyen mengiau depan pintu, minta bahagian dia. Ikan je dia nak.'); }],
    ['Kesian Oyen, padam la', '', () => { this.side('aiman'); this.say('Aiman', 'Hmm… betul jugak, kan. Okay, saya delete. Dari tadi dia menyorok bawah rumah, kesian pulak.'); }]]); },
  rooster() { this.say('Mak Cik Senah', '{nama}, ayam Tok hang tu awat?! Pukui tiga pagi dok berkokok! Mak Cik ingat dah Subuh, siap ambik wuduk! Kalau dia tak reti senyap, Mak Cik buat gulai!', [
    ['Bela ayam', '', () => { this.side('pak'); this.say('Pak Man', 'Bekpo nok marah ko ayam? Dio nyanyi jah. Suaro dio lagi sedak dari Senah.'); }],
    ['Gulai pun sedap', '', () => { this.side('senah'); this.say('', 'Ayam tu macam faham. Sekelip mata dia hilang masuk semak. Malam tu satu kampung makan gulai terung.'); }],
    ['Ajar dia baca jam', '', () => this.say('', 'Seharian kau ajar. Menjadi! Sekarang dia berkokok tepat pukul tiga PETANG, masa semua orang tengah tidur.')]]); },
  kahwin() { this.say('Mak Cik Senah', '{nama}, umuq hang berapa dah la ni? Anak Kiah tu muda dari hang, anak dah dua. Hang bila lagi? Mak Cik tanya ja, bukan apa.', [
    ['Esok, kalau tak hujan', '', () => this.say('', 'Belum masuk Maghrib, satu kampung dah tahu kau nak kahwin esok. Pak Man dah gosok baju. Calonnya tak ada pun.')],
    ['Mak Cik sponsor dewan?', '', () => { this.side('senah'); this.say('Mak Cik Senah', 'Amboi, pandai menjawab hang noo! Mulut lagu ni la Mak Cik berkenan. Nah, teh satu, toksah bayaq.'); }],
    ['(Pandang jauh, diam)', '', () => { this.side('pak'); this.say('Pak Man', 'Sudoh la tu, Senah. Budok tu lapa, mung tanyo pasa nikoh. Bui la dio make dulu.'); }]]); }
};

/* Kesan setiap pilihan pada hati kampung. Pilihan yang tak ada kat sini tak bagi kesan terus. */
const HATI_PILIHAN = {
  'Picit bahu Tok': 4,
  'Tadi elok je Tok angkat keropok': -2,
  'Bagi kerja, bukan duit': 4,
  'Guna duit saya, Tok simpan duit Tok': 5,
  'Kau tu balik bila pokai je, sengal!': -2,
  'Dah, jangan gaduh depan Tok': 5,
  '(Halau dengan penyapu)': -5,
  'Masuk frame, tunjuk plat kereta dia': -1,
  'Ajak dia makan dulu': 6,
  'JANGAN SIGN, TOK! Tu geran tanah, weh!': 4,
  'Eh jangan, Tok! Tu rumah pusaka!': 2,
  'Pergi pinang dia, Tok!': 6,
  'Tok dah 78 tahun, Tok…': -3,
  'Tok makan ubat dulu': -4,
  'TOKKKKK?!': -2,
  'Tahniah! …tapi rumah saya sebilik je, Tok': 5,
  'Bawak Tok pergi klinik': 6,
  'Buat petua: bawang putih dengan madu': 2,
  'Berlakon lagi la tu': -10,
  'Bayar semua sendiri': 12,
  'Kumpul duit sama-sama': 5,
  'Jual semua perabot': 14,
  'Saya tak mampu…': -10,
  'Ajak makan, lepas tu lepaskan': 5,
  'Suruh kerja kat kebun': 3,
  'Gali parit keliling kebun': 3,
  'Alah, lutut je pun': -4,
  'Duduk. Baca Yasin dulu.': 4,
  'Pulangkan semua': 6,
  'Jual sebelah-sebelah': -9,
  'Bukan masalah saya': -5,
  'Diam-diam, kita bahagi untung': -4,
  'Bagitahu Mak Cik Senah': 4,
  'Tolong mengecat': 4,
  'Bawak YB ikut jalan belakang': 4,
  'Jual baju Oyen': -3,
  'Kesian Oyen, padam la': 4,
  'Gulai pun sedap': -1,
  'Ajar dia baca jam': 3,
  'Mak Cik sponsor dewan?': 2
};

/* ---------- Sembang harian: ayat ikut keadaan dulu, lepas tu ayat biasa ---------- */
const arwah = () => S.tok === 'dead', rainy = () => W.rain > .5, late = () => night > .55;
const SEMBANG = {
  Tok: { lines: ['Rumah kecil tu rumah kau dah. Jaga elok-elok. Paku kat tingkap tu jangan kau cabut. Dia sorang je yang pegang dinding tu.', 'Buah cempedak di luar pagar, ambil galah tolong jolokkan. Cucu Tok ni budak bandar, kena nyamuk pun nak pergi klinik.', 'Orang tua-tua kata, ikan di darat, asam di laut… eh, terbalik. Tak apa la, dalam periuk jugak jumpanya.', '{nama}, kau dah makan? Belum? Haih, kering macam lidi penyapu. Pergi warung Senah tu, tulis nama Tok.'],
    now: () => [!S.wed && 'Hari ni Senah masak apa, kau tahu? Bukan Tok nak pergi. Saja tanya. Rambut Tok okey tak?', rainy() && 'Hujan-hujan ni sedap kalau ada ubi rebus cicah sambal bilis. Kau rebus, Tok tolong makan.', late() && 'Malam-malam jangan bersiul, nak. Nanti ular masuk. Kalau bukan ular, Senah yang datang marah.', S.wed && 'Seronok ada orang masak ni, nak. Kena bebel pun rasa kenyang.', S.boboy === 'kerja' && 'Boboy tu lain dah sekarang. Semalam dia salam Tok, lepas tu terus pergi. Tok raba poket, cukup je duit Tok.', S.money < 40 && 'Duit tengah sengkek ke? Pancing la ikan. Ikan tak pernah minta slip gaji.'] },
  'Mak Cik Senah': { lines: ['Haa, {nama}, mai dah hang! Dok sat, Mak Cik buat teh. Kuruih sungguh, depa tak bagi hang makan ka kat bandaq tu?', 'Sayuq kebun hang tu bawak mai sini, Mak Cik beli. Jangan jual kat Man, dia bayaq dengan cerita.', 'Hang tau dak, laki Kiah tu beli peti ais sampai dua bijik? Eh, bukan Mak Cik nak mengata. Mak Cik habaq ja.', 'Mak Cik ni asai Sik, Kedah. Ikut arwah laki mai sini. Dia dah tak dak, warung ni la teman Mak Cik.'],
    now: () => [arwah() && 'Mak Cik masak lebih lagi hari ni. Terlupa. …Hang bawak balik la, {nama}. Tok hang suka gulai ni.', !arwah() && 'Tok hang tu, sebelum hang balik, hari-hari dok tengok jalan. Mak Cik tanya, dia kata dok kira kereta.', rainy() && 'Ya Allah, kain kat ampaian! Baru ja kering tadi! Hang tolong angkat, cepat!', late() && 'Awat tak tidoq lagi? Esok bangun lambat, rezeki habih kena patuk ayam.', S.wed && !arwah() && 'La ni Mak Cik kira dah jadi Tok Wan hang la, noo. …Eh, toksah panggil. Tua sangat bunyi.', S.boboy === 'kerja' && 'Boboy tu rajin sebenaqnya. Cuma tangan licin. Pinggan Mak Cik tinggai separuh ja la ni.'] },
  'Pak Man': { lines: ['Ike keli tubik male. Haruwe suko huje. Pok Man suko tido.', 'Mung tahu dok Si Janggut? Ike keli besa gajoh dale kole ni! Lepah bah jah dio timbu. Empat puluh tahun ore kejar, tok dapak-dapak.', 'Lutuk Pok Man ni lagi tepak dari berito tivi. Hok kiri huje. Duo-duo beloh, bah.', 'Mung make doh? Budu ado, ule ado. Nasi jah takdok.', 'Pok Man asa Pasir Mah. Mari sini kerjo keretapi, pahtu keretapi hok berhenti dulu. Pok Man tok kelik-kelik doh.'],
    now: () => [arwah() && 'Aku duduk tepi kole ni, {nama}, tapi tok lalu nok mancing. Tok dok doh ore nok ajok gaduh.', rainy() && 'Haa, Pok Man royak doh! Lutuk kiri! Ado mung caya?', late() && 'Nok mancing male-male ni, sapu ubak nyamok dulu. Nyamok sini beso-beso, buleh buak lauk.', S.janggut && !S.book.janggut && 'Bah suruk doh. Male ni… Si Janggut timbu tu. Pok Man raso dale lutuk.', S.book.janggut && 'MUNG DAPAK SI JANGGUT?! Ya Allah… jap, Pok Man keno duduk jap.'] },
  Aiman: { lines: ['Bos {nama}, tengok wau saya! Lawa tak? Saya buat sendiri. Ayah tolong raut buluh, ikat, tampal, lukis je.', 'Follower Oyen lagi ramai dari YB, bos. Padahal dia tidur je kerja.', 'Cikgu suruh buat karangan “Cuti Saya di Kampung”. Boleh saya tulis pasal bos? Dah lapan muka dah ni. Cikgu suruh satu je.', 'Kucing tu ikut bos je dari tadi. Dia ingat dia bodyguard kot, tapi ayam lalu pun dia lari.'],
    now: () => [arwah() && 'Tok pernah janji nak ajar saya raut buluh wau bulan. Tak apa la, bos. Saya cuba sendiri.', rainy() && 'Mak kata jangan main hujan, bos. Saya tak main pun. Saya berdiri je.', late() && 'Shhh, bos. Mak ingat saya dah tidur. Saya letak bantal bawah selimut.', S.ach.includes('pencuri') && 'Bos tangkap pencuri ke semalam?! Peh, kenapa tak kejut saya! Bateri saya penuh kot!'] },
  Din: { lines: ['Kebun kau dah aku siram, beb. Tak usik apa-apa pun. Okay la, cili sebiji. Dua.', 'Lena gila aku tidur semalam, {nama}. Lama tak tidur tak payah pasang telinga.', 'Mak aku kirim salam. Dia kata kau budak baik. Dia tak tahu aku kenal rumah kau macam mana.'], now: () => [rainy() && 'Hujan. Cuti la aku hari ni, beb. Rezeki orang insaf.'] },
  Boboy: { lines: ['Seratus dua belas biji pinggan, weh. SERATUS DUA BELAS. My kuku… gone.', 'Jangan ambik gambar I pakai apron, please. I ada image.', 'Semalam Mak Cik Senah kata, “Hmm, boleh la.” BOLEH LA, weh! Seumur hidup aku tak pernah kena puji macam tu.'], now: () => [arwah() && 'Selipar yang aku beli tu… ada lagi kat tangga, weh. Aku tak sampai hati nak alih.', late() && 'Pinggang aku nak patah, {nama}. Tapi pelik. Sekarang aku letak kepala je terus lelap.'] }
};
