/* Kampungku - calendar. Day 1 of the story is Friday 20 November; day 10, the kenduri, falls on a Sunday. */
const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'], HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
const PERISTIWA = { intro: 'Sampai kampung', fake: 'Tok "sakit" bahu', boboy: 'Boboy balik', boboy2: 'Boboy datang lagi', sick: 'Tok jatuh sakit', hospital: 'Tok masuk hospital', death: 'Tok pergi', jual: 'Tok tanya pasal rumah', thief: 'Pencuri', monsoon: 'Bah besar', fire: 'Rumah terbakar', hykal: 'Hykal datang', wed: 'Tok kahwin', tanah: 'Beli tanah Tok', tapakrumah: 'Rumah Tok naik balik', tapakkebun: 'Kebun jadi dua kali ganda', end: 'Kenduri' };
const Kalendar = {
  GAJI: 25, shown: 0,
  date: d => new Date(2026, 10, 19 + d),
  monthKey: d => { const t = Kalendar.date(d); return t.getFullYear() * 12 + t.getMonth(); },
  note(k) { (S.diari[S.day] ||= []).includes(k) || S.diari[S.day].push(k); },
  face(d) { const t = this.date(d); return `<small>${BULAN[t.getMonth()].slice(0, 3)}</small><b>${t.getDate()}</b><i>${HARI[t.getDay()]}</i>`; },
  // The page on screen flips over when the day changes
  draw() {
    const f = $('flip'), t = this.date(S.day); if (this.shown === S.day) return; const old = this.shown; this.shown = S.day; f.setAttribute('aria-label', `${HARI[t.getDay()]}, ${t.getDate()} ${BULAN[t.getMonth()]}. Buka kalendar`);
    const page = f.querySelector('.page'), was = page.innerHTML; page.innerHTML = this.face(S.day); if (!old || calm) return;
    const leaf = document.createElement('span'); leaf.className = 'page leaf'; leaf.innerHTML = was; f.append(leaf); leaf.onanimationend = () => leaf.remove(); setTimeout(() => leaf.remove(), 1600); note(900, 500, .08, .06, 'triangle');
  },
  panel() {
    const was = $('kal').hidden; closePanels(); $('kal').hidden = !was; if (!was) return; const now = this.date(S.day), y = now.getFullYear(), m = now.getMonth(), first = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate(); $('kTitle').textContent = `${BULAN[m]} ${y}`;
    const dayOf = d => S.day + d - now.getDate(), cells = HARI.map(h => `<li class="h">${h.slice(0, 3)}</li>`); for (let i = 0; i < first; i++) cells.push('<li></li>');
    for (let d = 1; d <= n; d++) { const k = dayOf(d), log = S.diari[k], c = [k === S.day && 'now', k < S.day && k > 0 && 'past', d === this.GAJI && 'gaji', k === LAST_DAY && 'kenduri', log?.length && 'log'].filter(Boolean).join(' '); cells.push(`<li class="${c}"><b>${d}</b>${d === this.GAJI ? '<i>Gaji</i>' : k === LAST_DAY ? '<i>Kenduri</i>' : ''}</li>`); } $('kGrid').innerHTML = cells.join('');
    const rows = Object.entries(S.diari).sort((a, b) => b[0] - a[0]).slice(0, 8).map(([d, l]) => { const t = this.date(+d); return `<li><b>${t.getDate()} ${BULAN[t.getMonth()].slice(0, 3)}</b> ${l.map(k => PERISTIWA[k] || '').filter(Boolean).join(', ')}</li>`; }); $('kLog').innerHTML = rows.join('') || '<li>Belum ada apa-apa lagi.</li>';
  }
};
