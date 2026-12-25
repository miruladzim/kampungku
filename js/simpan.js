/* Kampungku - saving. One save per browser, kept in localStorage.
   Saves only at quiet moments, never halfway through a scene, so a reload always lands somewhere sensible. */
const Simpan = {
  KEY: 'kampungku-simpan', TRY: 'kampungku-cuba', ok: true, off: false, last: 0, wait: 4, found: null,
  load() {
    try {
      const raw = localStorage.getItem(this.KEY); if (!raw) return {}; const d = JSON.parse(raw), s = d.s; if (d.v !== 1 || !s || !Array.isArray(s.plots) || s.plots.length !== (s.tapak === 'kebun' ? 24 : 12) || !Array.isArray(s.furn) || !Array.isArray(s.plan)) return {};
      // If this save stopped the game from opening twice in a row, start fresh and keep a copy aside
      const n = +localStorage.getItem(this.TRY) || 0; if (n >= 2) { localStorage.setItem(this.KEY + '-rosak', raw); localStorage.removeItem(this.KEY); localStorage.removeItem(this.TRY); return {}; } localStorage.setItem(this.TRY, n + 1);
      this.last = d.t; this.found = s; return { ...s, started: false };
    } catch { this.ok = false; return {}; }
  },
  opened() { try { localStorage.removeItem(this.TRY); } catch { } },
  quiet: () => S.started && !Story.busy() && !Story.queue.length && !S.halau && !House.held && $('ending').hidden,
  now(show) {
    if (this.off || !this.quiet()) return false; const p = player.g.position;
    try { localStorage.setItem(this.KEY, JSON.stringify({ v: 1, t: Date.now(), s: { ...S, x: p.x, z: p.z } })); this.ok = true; this.last = Date.now(); } catch { this.ok = false; }
    if (show && this.ok) { const e = $('saved'); e.classList.remove('go3'); void e.offsetWidth; e.classList.add('go3'); } this.draw(); return this.ok;
  },
  draw() { const t = new Date(this.last); $('sInfo').textContent = !this.ok ? 'Pelayar ni tak benarkan simpan. Cerita akan hilang kalau kau tutup tab.' : this.last ? `Simpan automatik dalam pelayar ni. Kali terakhir ${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}.` : 'Simpan automatik dalam pelayar ni.'; },
  clear() { this.off = true; try { localStorage.removeItem(this.KEY); localStorage.removeItem(this.TRY); } catch { } },
  // Starting over needs two presses, because the old story is lost
  restart(b) { if (b.dataset.sure) { this.clear(); return location.reload(); } b.dataset.sure = 1; const was = b.textContent; b.textContent = 'Cerita lama akan hilang. Tekan lagi'; setTimeout(() => { delete b.dataset.sure; b.textContent = was; }, 4000); },
  update(dt) { if ((this.wait -= dt) < 0) this.wait = this.now(S.day !== this.day) ? 8 : 1; if (this.last) this.day = S.day; },
  init() {
    const f = this.found; $('resume').hidden = $('fresh').hidden = !f; $('newGame').hidden = !!f; if (f) { const t = Kalendar.date(f.day); $('resume').textContent = `Sambung cerita ${f.name}`; $('sub').textContent = `${f.day <= LAST_DAY ? `Hari ${f.day} daripada ${LAST_DAY}` : `Hari ${f.day}`}, ${t.getDate()} ${BULAN[t.getMonth()]}. ${f.tok === 'dead' ? 'Kampung masih tunggu kau.' : 'Tok dah tunggu.'}`; }
    this.day = S.day; $('resume').onclick = () => { wake(); begin(); hint('Selamat kembali, {nama}.'); $('view').focus({ preventScroll: true }); }; $('fresh').onclick = e => this.restart(e.currentTarget); $('eNew').onclick = e => S.lastEnd === 'halau' ? (this.clear(), location.reload()) : this.restart(e.currentTarget);
    $('sNow').onclick = () => { closePanels(); if (!this.now(true)) hint(this.ok ? 'Tak boleh simpan masa babak tengah jalan.' : 'Pelayar ni tak benarkan simpan.'); };
    addEventListener('pagehide', () => this.now()); document.addEventListener('visibilitychange', () => { if (document.hidden) this.now(); }); this.draw(); this.opened();
  }
};
