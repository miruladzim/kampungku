/* Kampungku - soundtrack and radio.
   The music is composed as it plays: soft pads, plucked strings, a bamboo flute and a light hand drum,
   chosen by mood, so it never loops the same way twice. No audio files. */
const Music = {
  on: true, next: 0, bar: 0, mood: 'pagi', last: 4, level: 0,
  // root note (midi), scale steps, chords as scale-free semitones, seconds per bar, how busy each part is
  MOODS: {
    pagi: { root: 62, scale: [0, 2, 4, 7, 9], chords: [[0, 7, 16], [9, 16, 24], [5, 12, 21], [7, 14, 23]], bar: 3.6, pluck: .62, flute: .3, drum: .5, bright: 2200 },
    petang: { root: 60, scale: [0, 2, 4, 7, 9], chords: [[0, 7, 16], [5, 12, 21], [9, 16, 24], [5, 14, 21]], bar: 4, pluck: .5, flute: .35, drum: .35, bright: 1700 },
    malam: { root: 57, scale: [0, 3, 5, 7, 10], chords: [[0, 7, 15], [8, 15, 24], [3, 10, 19], [5, 12, 20]], bar: 5, pluck: .3, flute: .28, drum: 0, bright: 1100 },
    hujan: { root: 58, scale: [0, 2, 4, 7, 9], chords: [[0, 7, 14], [9, 16, 23], [5, 12, 19], [0, 9, 16]], bar: 4.8, pluck: .38, flute: .12, drum: 0, bright: 1000 },
    sedih: { root: 57, scale: [0, 2, 3, 7, 8], chords: [[0, 7, 15], [8, 15, 20], [5, 12, 20], [7, 14, 22]], bar: 5.6, pluck: .14, flute: .75, drum: 0, bright: 900 },
    cemas: { root: 50, scale: [0, 1, 5, 7, 8], chords: [[0, 7, 12], [1, 8, 13]], bar: 2, pluck: .3, flute: 0, drum: 1, bright: 1500 }
  },
  hz: m => 440 * 2 ** ((m - 69) / 12),
  setup() {
    const n = AC.sampleRate * 3, b = AC.createBuffer(2, n, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    this.out = AC.createGain(); this.out.gain.value = 0; this.tone = AC.createBiquadFilter(); this.tone.type = 'lowpass'; this.tone.frequency.value = 1800; this.out.connect(master);
    const rev = AC.createConvolver(), wet = AC.createGain(); rev.buffer = b; wet.gain.value = .5; this.tone.connect(this.out); this.tone.connect(rev); rev.connect(wet).connect(this.out); this.next = AC.currentTime + .3;
  },
  voice(type, f, t, a, hold, r, v, pan = 0) { const o = AC.createOscillator(), g = AC.createGain(), p = AC.createStereoPanner(); o.type = type; o.frequency.value = f; p.pan.value = pan; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + a + hold); g.gain.exponentialRampToValueAtTime(.0001, t + a + hold + r); o.connect(g).connect(p).connect(this.tone); o.start(t); o.stop(t + a + hold + r + .05); return o; },
  pad(m, ch, t, len) { ch.forEach((s, i) => { const f = this.hz(m.root - 12 + s); this.voice('sine', f, t, len * .35, len * .4, len * .6, .05, -.4 + i * .4); this.voice('triangle', f * 1.004, t, len * .4, len * .3, len * .6, .018, .4 - i * .4); }); this.voice('sine', this.hz(m.root - 24 + ch[0] % 12), t, .15, len * .3, len * .6, .085); },
  pluck(f, t, v) { const p = Math.random() * .8 - .4; this.voice('triangle', f, t, .006, 0, 1.7, v, p); this.voice('sine', f * 2.003, t, .004, 0, .7, v * .35, p); this.voice('sine', f * 3.01, t, .003, 0, .22, v * .16, p); },
  flute(f, t, len, v) { const o = this.voice('sine', f, t, .18, len, .5, v, .15), l = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .12); l.frequency.value = 4.8; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f * .007, t + len * .7); l.connect(g).connect(o.frequency); l.start(t); l.stop(t + len + .8); this.voice('triangle', f * 2, t, .2, len * .7, .4, v * .1, .15); },
  drum(t, low, v) { const o = this.voice('sine', low ? 120 : 210, t, .004, 0, low ? .32 : .14, v); o.frequency.exponentialRampToValueAtTime(low ? 62 : 150, t + .12); },
  step(m) { // move to a neighbouring note, turning back at the edges
    this.last += pick2([-2, -1, -1, 1, 1, 2]); if (this.last < 0) this.last = 2; if (this.last > 11) this.last = 9; const n = m.scale.length; return m.root + m.scale[this.last % n] + 12 * Math.floor(this.last / n);
  },
  compose(t) {
    const m = this.MOODS[this.mood], ch = m.chords[this.bar % m.chords.length], L = m.bar; this.pad(m, ch, t, L); const rest = this.bar % 8 === 7; // breathe every eighth bar
    for (let i = 0; i < 8; i++) { const at = t + L * i / 8 + (Math.random() - .5) * .025; if (!rest && Math.random() < m.pluck * (i % 2 ? .55 : 1)) this.pluck(this.hz(i === 0 ? m.root + ch[1] : this.step(m)), at, .07 + Math.random() * .03); if (m.drum && Math.random() < m.drum * (i % 4 === 0 ? 1 : i % 2 ? .25 : .5)) this.drum(at, i % 4 === 0, this.mood === 'cemas' ? .16 : .045); }
    if (!rest && Math.random() < m.flute) { let at = t + L * pick2([0, .125, .25]); for (let i = 0; i < pick2([2, 3, 4]); i++) { const len = L * pick2([.15, .22, .34]); this.flute(this.hz(this.step(m) + (m.root < 60 ? 12 : 0)), at, len, .04); at += len + .1; } }
    this.bar++; return L;
  },
  update(dt) {
    if (!AC || AC.state !== 'running') return; if (!this.out) this.setup();
    const h = S.hour, want = Story.fire || Story.chase ? 'cemas' : Story.mourning || S.tok === 'hospital' || S.tok === 'dead' && S.day <= S.deathDay + 1 ? 'sedih' : W.rain > .5 ? 'hujan' : night > .55 ? 'malam' : h > 14 ? 'petang' : 'pagi';
    if (want !== this.mood) { this.mood = want; this.bar = 0; this.tone.frequency.setTargetAtTime(this.MOODS[want].bright, AC.currentTime, 1.5); if (want === 'cemas') this.next = AC.currentTime + .1; }
    this.out.gain.setTargetAtTime(this.on ? 1.5 : 0, AC.currentTime, this.on ? 1.2 : .4); if (this.next < AC.currentTime) this.next = AC.currentTime + .1; if (this.on && this.next < AC.currentTime + .5) this.next += this.compose(this.next);
  },
  toggle(on) { this.on = on; $('mToggle').textContent = on ? 'Hentikan muzik kampung' : 'Mainkan muzik kampung'; }
};

/* Live stations open in the broadcaster's own player: their terms ask for that, and they block other sites from showing it inside a page. */
const STATIONS = [['Sinar', 'Lagu-lagu nostalgia', 'https://audio1.syok.my/sinar', '#f0a62c'], ['Hot FM', 'Lagu hit semasa', 'https://dengar.hotfm.audio', '#e5352f'], ['Era', 'Muzik hit terkini', 'https://audio1.syok.my/era', '#d9417a']];
const Radio = {
  show() { closePanels(); $('radio').hidden = false; note(900, 500, .15, .08, 'square'); hiss(.4, .12, 5000); },
  init() {
    $('stations').innerHTML = STATIONS.map(([n, d, u, c]) => `<li><a href="${u}" target="_blank" rel="noopener"><i style="background:${c}"></i><b>${n}</b><small>${d}</small></a></li>`).join('');
    $('stations').onclick = e => { if (e.target.closest('a')) Music.toggle(false); }; $('mToggle').onclick = () => { wake(); Music.toggle(!Music.on); }; $('radio').querySelector('header button').onclick = closePanels; $('hRadio').onclick = () => this.show();
  }
};
