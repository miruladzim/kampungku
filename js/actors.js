/* Kampungku - people, cat, chickens, buffalo, bus, kite.
   Every model faces +z. */
const part = (p, c, geo, x, y, z, sx = 1, sy = sx, sz = sx) => { const m = mesh(geo, c, x, y, z, p); m.scale.set(sx, sy, sz); m.castShadow = true; return m; };
const pivot = (p, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
const capG = new T.CapsuleGeometry(1, 1, 5, 12), hemiG = new T.SphereGeometry(1, 16, 9, 0, 6.2832, 0, Math.PI * .56);

function checks(a, b, c) {
  const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 64, 64);
  g.globalAlpha = .55; g.fillStyle = b; g.fillRect(0, 8, 64, 20); g.fillRect(8, 0, 20, 64); g.globalAlpha = 1; g.fillStyle = c; g.fillRect(0, 44, 64, 4); g.fillRect(44, 0, 4, 64);
  const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 2); return new T.MeshLambertMaterial({ map: t });
}
function person(o) {
  const g = new T.Group(), s = pivot(g, 0, 0, 0), skin = o.skin || '#c98d5e'; scene.add(g);
  const legs = [-.13, .13].map(x => { const l = pivot(s, x, .42, 0); part(l, skin, capG, 0, -.2, 0, .075, .13, .075); part(l, o.shoe || '#2f78b7', boxG(.17, .07, .3), 0, -.385, .04); return l; });
  const long = o.long ? .2 : 0;
  const skirt = mesh(new T.CylinderGeometry(.22, .33, .55 + long, 14), o.skirt, 0, .55 - long / 2, 0, s); skirt.castShadow = true;
  const body = mesh(new T.CylinderGeometry(.19, .27, .5 + long, 14), o.shirt, 0, .98 - long / 2, 0, s); body.castShadow = true;
  const arms = [-1, 1].map(k => { const a = pivot(s, k * .23, 1.16, 0); a.rotation.z = k * .22; part(a, o.shirt, capG, 0, -.12, 0, .085, .1, .085); part(a, skin, capG, 0, -.32, 0, .065, .1, .065); part(a, skin, ballG, 0, -.45, 0, .08); return a; });
  const head = pivot(s, 0, 1.52, 0); part(head, skin, ballG, 0, 0, 0, .34, .32, .32);
  for (const k of [-1, 1]) { part(head, '#33241d', ballLow, k * .12, .01, .305, .035, .05, .02); part(head, '#e58a72', ballLow, k * .2, -.07, .26, .05, .035, .02); if (!o.tudung) part(head, skin, ballLow, k * .34, -.01, 0, .06, .08, .05); }
  if (o.hair) { part(head, o.hair, hemiG, 0, .03, -.035, .365, .355, .36); for (const [x, y, z, r] of [[-.16, .16, .24, .13], [.03, .2, .27, .14], [.19, .15, .22, .11], [.05, .37, -.05, .12]]) part(head, o.hair, ballLow, x, y, z, r, r * .7, r); }
  if (o.songkok) part(head, o.songkok === true ? '#22262e' : o.songkok, new T.CylinderGeometry(.3, .32, .24, 18), 0, .24, 0);
  if (o.tudung) { part(head, o.tudung, new T.SphereGeometry(1, 18, 12, 2.25, 4.93), 0, .02, -.02, .39, .38, .37); part(head, o.tudung, new T.ConeGeometry(.42, .5, 16), 0, -.36, 0); }
  return { g, s, legs, arms, head, skirt, phase: Math.random() * 6, speed: 0 };
}
function animatePerson(p, dt, t) {
  p.phase += dt * (p.speed > .1 ? 10 : 2); const w = p.speed > .1 ? 1 : 0, k = Math.sin(p.phase);
  p.blend = lerp(p.blend || 0, w, Math.min(1, dt * 10)); const b = p.blend;
  p.legs[0].rotation.x = k * .75 * b; p.legs[1].rotation.x = -k * .75 * b;
  p.arms[0].rotation.x = -k * .7 * b; if (!p.hold) p.arms[1].rotation.x = k * .7 * b;
  p.s.position.y = Math.abs(k) * .07 * b; p.s.rotation.z = k * .045 * b;
  p.s.scale.y = 1 + (1 - b) * Math.sin(t * 2.2 + p.phase * .01) * .013; p.head.rotation.y = (1 - b) * Math.sin(t * .55) * .3;
}

/* Player */
const player = person({ shirt: '#1f8f8a', skirt: checks('#8c2f45', '#e8a0a8', '#f7e6c0'), hair: '#2a211f' });
{
  const b = pivot(player.s, 0, .98, -.31); part(b, '#f0a62c', boxG(.44, .5, .26), 0, 0, 0); part(b, '#d98a1d', boxG(.34, .22, .1), 0, -.1, -.16); part(b, '#d98a1d', boxG(.46, .12, .28), 0, .22, 0);
  const r = part(b, '#5f9f8a', new T.CylinderGeometry(.09, .09, .56, 10), 0, .36, 0); r.rotation.z = Math.PI / 2;
  for (const x of [-.14, .14]) part(player.s, '#d98a1d', boxG(.06, .4, .04), x, 1.03, .215);
}
// Rod, and the banana leaf used as an umbrella
const rod = pivot(player.arms[1], 0, -.45, 0), rodTip = new T.Object3D();
{ const m = part(rod, '#7d5236', new T.CylinderGeometry(.012, .035, 2.7, 6), 0, .95, .95); m.rotation.x = Math.PI / 4; rodTip.position.set(0, 1.9, 1.9); rod.add(rodTip); }
const umbrella = pivot(player.s, 0, 0, 0);
{ const l = mesh(bananaLeaf, new T.MeshLambertMaterial({ color: '#74bb3c', side: T.DoubleSide }), 0, 1.75, -.95, umbrella); l.rotation.set(0, -Math.PI / 2, 0); l.scale.set(1.05, .32, 1.7); l.castShadow = true; part(umbrella, '#a9bd5a', new T.CylinderGeometry(.025, .03, .9, 6), .33, 1.45, .12); }

/* Neighbours */
const people = [
  { name: 'Mak Cik Senah', x: 3.6, z: -10.3, at: [4.9, -9.2], face: .5, m: person({ shirt: '#d9547f', skirt: '#d9547f', tudung: '#ffd3dc', long: true, skin: '#d29a6c' }), lines: [['Eh, budak bandar! Duduk dulu, Mak Cik tarik teh.'], ['Tok kau tu rindu betul. Hari-hari dia tanya bila kau nak balik. Mulut je kata tak.']] },
  { name: 'Pak Man', x: 18.1, z: -3.6, at: [16.9, -4.6], face: -1.1, m: person({ shirt: '#f4efe2', skirt: checks('#2f5d8a', '#9cc4e4', '#f7e6c0'), songkok: true, skin: '#b87b4f' }), lines: [['Keli keluar malam. Haruan pulak suka hujan. Aku ni suka tidur.'], ['Kau tau Si Janggut? Keli gergasi dalam kolam ni. Lepas bah je dia naik. Tok kau kejar dia empat puluh tahun, tak dapat-dapat.']] },
  { name: 'Aiman', x: 22.4, z: 7, at: [21.1, 7.2], face: 1.2, m: person({ shirt: '#f2c21f', skirt: '#3f78c9', hair: '#2a211f', skin: '#bd8355' }), lines: [['Tengok wau saya! Tinggi gila kan, bang?'], ['Kucing tu ikut je dari tadi. Dia ingat dia bodyguard kot.']] },
  { name: 'Tok', x: -5.6, z: .4, at: [-5.2, 1.7], face: .3, m: person({ shirt: '#fffaf0', skirt: checks('#2f6b52', '#a8d8b8', '#f7e6c0'), songkok: '#f7f4ea', skin: '#b87b4f' }), lines: [['Rumah kecil tu rumah kau sekarang. Jangan bagi Oyen bawak masuk selipar.'], ['Atap tu bocor. Kumpul duit, lepas tu kita baiki. Tok pegang tangga, kau panjat.']] }
];
part(people[3].m.head, '#f1efe8', ballLow, 0, -.24, .2, .15, .13, .12); for (const k of [-1, 1]) part(people[3].m.head, '#f1efe8', ballLow, k * .12, .1, .3, .07, .02, .02);
people.push({ name: 'Din', off: true, x: -14.8, z: 10.4, at: [-14, 9.8], face: -2.4, m: person({ shirt: '#5f6f3a', skirt: '#3b4150', hair: '#1f1a18', skin: '#b87b4f' }), lines: [['Pokok kau aku siram dah. Aku tak curi pun. Cili satu je.'], ['Tidur nyenyak semalam? Aku pun. Pertama kali dalam rumah sendiri.']] },
  { name: 'Boboy', off: true, x: -4.3, z: 1.25, at: [-4.3, 2.4], face: -1.6, m: person({ shirt: '#f07fb0', skirt: '#f2ede2', hair: '#171516', shoe: '#a5683e', skin: '#d29a6c' }), lines: [['Pinggan ni… ada seratus dua belas biji, bro. SERATUS DUA BELAS.'], ['Jangan ambik gambar aku pakai apron, weh. Aku ada image.']] });
people.push({ name: 'Hykal', off: true, x: -4.3, z: 1.25, at: [-4.3, 2.4], face: -1.6, m: person({ shirt: '#17181d', skirt: '#f4f1ea', hair: '#0f0e10', shoe: '#ffffff', skin: '#d9a57a' }), lines: [] });
{ const h = people[6].m.head; for (const k of [-1, 1]) part(h, '#3a2a10', boxG(.17, .1, .04), k * .12, .02, .32); part(h, '#e8b93a', boxG(.42, .025, .03), 0, .075, .335); part(h, '#0f0e10', ballLow, 0, .3, .08, .3, .16, .3); part(people[6].m.arms[0], '#e8b93a', new T.TorusGeometry(.075, .025, 6, 12), 0, -.38, 0).rotation.x = Math.PI / 2; }
{ const h = people[5].m.head; for (const k of [-1, 1]) part(h, '#101114', boxG(.18, .11, .04), k * .12, .02, .32); part(h, '#101114', boxG(.1, .03, .03), 0, .04, .33); part(h, '#171516', ballLow, 0, .36, .16, .2, .13, .16); part(people[5].m.s, '#f0c23a', new T.TorusGeometry(.17, .02, 5, 16), 0, 1.2, .1).rotation.x = 1.2; }
for (const p of people.slice(4)) p.m.g.visible = false;
for (const p of people) { p.m.g.position.set(p.x, H(p.x, p.z), p.z); p.m.g.rotation.y = p.face; if (!p.off && p.name !== 'Tok') solid(p.x, p.z, .4); }
people[2].m.g.scale.setScalar(.82); people[2].m.hold = true; people[2].m.arms[1].rotation.x = -2.5;

/* Wau bulan (moon kite) */
const kite = new T.Group(); scene.add(kite);
{
  const flat = (pts, c, z) => { const s = new T.Shape(); pts(s); const m = mesh(new T.ShapeGeometry(s, 18), new T.MeshLambertMaterial({ color: c, side: T.DoubleSide, emissive: c, emissiveIntensity: .12 }), 0, 0, z, kite); m.castShadow = true; };
  const wing = k => s => { s.moveTo(-1.9 * k, .75); s.quadraticCurveTo(0, 1.9 * k, 1.9 * k, .75); s.quadraticCurveTo(0, .1 + .3 * (1 - k), -1.9 * k, .75); };
  const moon = (r, w) => s => { s.absarc(0, -1.05, r, -.0, Math.PI, true); s.quadraticCurveTo(0, -1.05 - w, r, -1.05); };
  flat(wing(1), '#e5484d', 0); flat(wing(.72), '#ffd84d', .02); flat(moon(1.15, 1.1), '#e5484d', 0); flat(s => { s.absarc(0, -1.6, .3, 0, 6.28); }, '#ffd84d', .03);
  part(kite, '#5b3a26', boxG(.06, 3.4, .04), 0, -.4, -.03); part(kite, '#2f9e8f', ballLow, 0, 1.45, 0, .2, .3, .06);
}
const kiteLine = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]), new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6 })); kiteLine.frustumCulled = false; scene.add(kiteLine);

/* Oyen the cat: orange and white, with a kinked kampung tail */
const cat = { g: new T.Group(), idle: 0, phase: 0, speed: 0 }; scene.add(cat.g);
{
  const o = '#f0913a', w = '#fff4e2', d = '#cf6f22', g = cat.b = pivot(cat.g, 0, 0, 0);
  cat.body = pivot(g, 0, .36, 0); const b = part(cat.body, o, capG, 0, 0, -.02, .19, .24, .17); b.rotation.x = Math.PI / 2;
  part(cat.body, w, ballG, 0, -.06, .2, .16, .15, .17); for (const z of [-.24, -.08, .08]) part(cat.body, d, ballLow, 0, .135, z, .13, .045, .035);
  cat.head = pivot(cat.body, 0, .2, .38); part(cat.head, o, ballG, 0, 0, 0, .23, .2, .2); part(cat.head, w, ballG, 0, -.065, .11, .13, .1, .11); part(cat.head, '#e8737a', ballLow, 0, -.03, .215, .025);
  for (const k of [-1, 1]) { const e = part(cat.head, o, new T.ConeGeometry(.09, .17, 4), k * .13, .19, 0); e.rotation.z = -k * .2; part(cat.head, '#2b2320', ballLow, k * .09, .03, .185, .028, .038, .02); }
  cat.legs = [[-.1, .2], [.1, .2], [-.1, -.24], [.1, -.24]].map(([x, z], i) => { const l = pivot(g, x, .3, z); part(l, i === 1 ? o : w, capG, 0, -.16, 0, .055, .16, .055); return l; });
  cat.tail = pivot(cat.body, 0, .06, -.42); const t1 = part(cat.tail, o, capG, 0, .12, -.04, .05, .13, .05); t1.rotation.x = -.35; const t2 = part(cat.tail, d, capG, .05, .31, -.06, .05, .05, .05); t2.rotation.z = -.9;
}

/* Chickens */
const flock = [];
function chicken(x, z, kind) {
  const chick = kind === 'chick', roo = kind === 'rooster', g = new T.Group(), b = pivot(g, 0, .3, 0), col = chick ? '#ffd84d' : roo ? '#c9481f' : pick(['#fff2dc', '#b8683a', '#e0a765']); scene.add(g);
  part(b, col, ballG, 0, 0, 0, .19, .18, .25); part(b, roo ? '#e8952a' : col, ballG, 0, .13, .15, .12, .18, .12);
  const head = pivot(b, 0, .3, .2); part(head, roo ? '#e8952a' : col, ballG, 0, 0, 0, .1); const bk = part(head, '#f0a62c', new T.ConeGeometry(.04, .11, 5), 0, -.01, .13); bk.rotation.x = Math.PI / 2;
  for (const k of [-1, 1]) { part(head, '#2b2320', ballLow, k * .07, .03, .07, .02); part(b, roo ? '#2f5d4a' : new T.MeshLambertMaterial({ color: new T.Color(col).multiplyScalar(.82) }), ballG, k * .17, .02, -.03, .05, .11, .17); part(g, '#e8952a', new T.CylinderGeometry(.018, .018, .18, 5), k * .07, .08, 0); }
  if (!chick) { for (let i = 0; i < 3; i++) part(head, '#e0312f', ballLow, 0, .1 + (i === 1 ? .03 : 0), .06 - i * .06, .025, roo ? .065 : .045, .035); part(head, '#e0312f', ballLow, 0, -.09, .09, .025, .045, .025); }
  for (let i = 0; i < (roo ? 5 : 2); i++) { const f = part(b, roo ? ['#1f4d45', '#2a6b5c', '#17383a'][i % 3] : col, ballG, (i - (roo ? 2 : .5)) * .05, roo ? .2 : .12, roo ? -.3 : -.24, .035, roo ? .24 : .12, .09); f.rotation.x = -.6; }
  g.scale.setScalar(chick ? .5 : roo ? 1.25 : 1.05); g.position.set(x, 0, z);
  flock.push({ g, b, head, kind, tx: x, tz: z, wait: rand(0, 3), phase: rand(0, 6), speed: 0, peck: 0, home: [x, z] });
}
chicken(-8.4, .9, 'rooster'); for (const [x, z] of [[-10.2, .9], [-5.4, 3.4], [-19, -2]]) chicken(x, z, 'hen'); for (let i = 0; i < 5; i++) chicken(-10.2 + rand(-1, 1), 1.2 + rand(-.6, .6), 'chick');

/* Kerbau and cattle egrets in the sawah */
const buffalo = new T.Group(); scene.add(buffalo); buffalo.position.set(38.5, 0, .6); buffalo.rotation.y = -1.2;
{
  const c = '#6a6470', b = part(buffalo, c, capG, 0, .95, 0, .55, .75, .55); b.rotation.x = Math.PI / 2; for (const x of [-.32, .32]) for (const z of [-.75, .7]) part(buffalo, '#57525e', capG, x, .35, z, .14, .3, .14);
  const h = buffalo.head = pivot(buffalo, 0, 1.15, 1.25); part(h, c, ballG, 0, 0, .2, .3, .28, .45); part(h, '#8d8590', ballG, 0, -.08, .55, .2, .17, .15);
  for (const k of [-1, 1]) { const t = part(h, '#d9d2c2', new T.TorusGeometry(.42, .06, 6, 10, 2.1), k * .16, .2, -.02); t.scale.x = k; t.rotation.x = -1.1; part(h, '#221d22', ballLow, k * .24, .06, .38, .04); part(h, c, ballLow, k * .4, .04, .05, .18, .06, .09); }
}
function egret(x, y, z, r) { const g = pivot(scene, x, y, z); g.rotation.y = r; part(g, '#ffffff', ballG, 0, .42, 0, .13, .13, .24); const n = part(g, '#ffffff', capG, 0, .62, .2, .04, .16, .04); n.rotation.x = .3; part(g, '#ffffff', ballLow, 0, .82, .26, .07); const b = part(g, '#f0a62c', new T.ConeGeometry(.025, .2, 5), 0, .81, .4); b.rotation.x = Math.PI / 2; for (const k of [-1, 1]) part(g, '#4b4f57', new T.CylinderGeometry(.012, .012, .34, 4), k * .05, .16, 0); return g; }
egret(38.6, 1.48, .4, -.6); egret(36.2, 0, 2.6, 1); egret(40.5, 0, -2.8, 2.4);
const flyers = [0, 1, 2, 3, 4].map(i => { const g = pivot(scene, 0, 0, 0); part(g, '#ffffff', ballG, 0, 0, 0, .13, .11, .4); g.wings = [-1, 1].map(k => { const w = pivot(g, k * .08, 0, 0); part(w, '#ffffff', ballLow, k * .42, 0, 0, .45, .03, .17); return w; }); g.off = [(i - 2) * 1.3, Math.abs(i - 2) * 1.2]; return g; });

/* The town bus */
const bus = new T.Group(); scene.add(bus);
{
  const b = pivot(bus, 0, 0, 0); part(b, '#d9413a', boxG(2.3, 1.1, 7), 0, .95, 0); part(b, '#fff3d6', boxG(2.3, .95, 7), 0, 1.95, 0); part(b, '#d9413a', boxG(2.1, .14, 6.8), 0, 2.5, 0); part(b, '#fff3d6', boxG(2.34, .1, 7.04), 0, 1.15, 0);
  for (const k of [-1, 1]) for (let i = 0; i < 6; i++) part(b, '#5e93a8', boxG(.05, .6, .85), k * 1.15, 1.95, -2.75 + i * 1.08); part(b, '#5e93a8', boxG(1.95, .7, .05), 0, 1.95, 3.5);
  for (const k of [-1, 1]) { for (const z of [-2.2, 2.2]) { const w = part(b, '#33363b', new T.CylinderGeometry(.45, .45, .3, 14), k * 1.02, .45, z); w.rotation.z = Math.PI / 2; } mesh(ballLow, glow, k * .8, .95, 3.5, b).scale.set(.16, .16, .06); }
  for (let i = 0; i < 3; i++) part(b, ['#8d5533', '#c98a56', '#3f78c9'][i], boxG(.9, .4, .8), (i - 1) * .3, 2.75, -1.6 + i * 1.3);
}
scene.traverse(o => { if (o.isMesh && o.castShadow) o.receiveShadow = true; });
