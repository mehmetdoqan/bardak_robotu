// 60 bölümün sonuna "üst üste bardaklar" bölümlerini ekler: 3 alt grup x 5 bölüm
const fs = require('fs');
const L = require('../src/logic.js');
const cur = require('../src/levels.js');
let seed = 23122026;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const ri = n => Math.floor(rnd() * n);
const COLS = ['r', 's', 'm', 'y'];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const NEW = [
  { ad: 'Üst üste 1: Üstten al', alt: 'En üstteki bardağı al, hedefe koy' },
  { ad: 'Üst üste 2: Yer değiştir', alt: 'Üsttekini boş kareye koy, alttakini hedefe götür' },
  { ad: 'Üst üste 3: Renkleri topla', alt: 'Aynı renkleri aynı hedefte topla' },
];
const G0 = cur.GROUPS.length;
const alCount = s => s.filter(c => c === 'al').length;
function near(occ, x0, y0, dmin, dmax) {
  for (let t = 0; t < 300; t++) { const x = ri(5), y = ri(5), d = Math.abs(x - x0) + Math.abs(y - y0), k = L.ck(x, y); if (d >= dmin && d <= dmax && !occ.has(k)) { occ.add(k); return [x, y, k]; } } return null;
}
function make(t, n) {
  const occ = new Set(), lv = { start: [ri(5), ri(5), ri(4)], cups: {}, goals: {}, rocks: [] };
  const [sx, sy] = lv.start; occ.add(L.ck(sx, sy));
  const A = near(occ, sx, sy, 1, 3); if (!A) return null;
  if (t === 0) { const B = near(occ, A[0], A[1], 1, 3); if (!B) return null; const cs = shuffle(COLS).slice(0, n); lv.cups[A[2]] = cs.join(''); lv.goals[B[2]] = cs.slice().reverse().join(''); }
  if (t === 1) { const B = near(occ, A[0], A[1], 2, 3); if (!B) return null; const cs = shuffle(COLS).slice(0, 2); lv.cups[A[2]] = cs.join(''); lv.goals[B[2]] = cs.join(''); }
  if (t === 2) {
    const B = near(occ, A[0], A[1], 1, 2), C = B && near(occ, A[0], A[1], 1, 2), D = C && near(occ, B[0], B[1], 1, 2); if (!D) return null;
    const [a, b] = shuffle(COLS).slice(0, 2);
    const s1 = rnd() < .5 ? a + b : b + a, s2 = s1 === a + b && rnd() < .6 ? b + a : (rnd() < .5 ? a + b : b + a);
    lv.cups[A[2]] = s1; lv.cups[B[2]] = s2; lv.goals[C[2]] = a + a; lv.goals[D[2]] = b + b;
  }
  return lv;
}
function ok(t, lv, sol) {
  const n = sol.length, cups = Object.values(lv.cups).join('').length;
  if (t === 0) return alCount(sol) === cups && n <= 22;
  if (t === 1) return alCount(sol) === 3 && n <= 24;
  if (t === 2) return n <= 34;
}
const seen = new Set(cur.LEVELS.map(l => l.s)), OUT = cur.LEVELS.slice(), GROUPS = cur.GROUPS.concat(NEW);
for (let t = 0; t < 3; t++) {
  const got = [];
  const T0 = Date.now();
  for (let tries = 0; got.length < 20 && tries < 400 && Date.now() - T0 < 240000; tries++) {
    const n = t === 0 ? (got.length < 10 ? 2 : 3) : 2;
    const lv = make(t, n); if (!lv) continue;
    if (Object.keys(lv.cups).includes('null') || Object.keys(lv.goals).includes('null')) continue;
    const s = L.levelStr(lv); if (seen.has(s)) continue;
    const sol = L.solve(lv, 'robot', t === 2 ? 800000 : 300000); if (!sol || !ok(t, lv, sol)) continue;
    seen.add(s); got.push({ s, sol, cups: Object.values(lv.cups).join('').length });
  }
  got.sort((a, b) => a.cups - b.cups || a.sol.length - b.sol.length);
  const idx = []; for (let k = 0; k < 5; k++) { let j = Math.round(k * (got.length - 1) / 4); while (idx.includes(j)) j++; idx.push(j); }
  const pick = idx.map(j => got[j]);
  for (const c of pick) {
    const so = L.solve(L.parseLevel(c.s), 'ok', 1500000); if (!so) throw new Error('ok çözümü yok ' + c.s);
    OUT.push({ g: G0 + t, s: c.s, r: c.sol.join(' '), o: so.join(' ') });
  }
  console.log(NEW[t].ad, 'aday', got.length, '->', pick.map(c => c.sol.length + '/' + alCount(c.sol) + 'al').join(' '));
}
fs.writeFileSync(__dirname + '/../src/levels.js',
  `// ${OUT.length} bölüm, ${GROUPS.length} grup; r = en kısa çözüm (Robot gibi), o = en kısa çözüm (Yön okları)\nconst GROUPS = ${JSON.stringify(GROUPS)};\nconst LEVELS = ${JSON.stringify(OUT).replace(/\},\{/g, '},\n{')};\n// 30 bölümlük eski sürümdeki bölüm numaralarının yeni yerleri (kayıtlı yıldızlar için)\nconst LV_MAP1 = ${JSON.stringify(cur.LV_MAP1)};\nif (typeof module !== 'undefined') module.exports = { GROUPS, LEVELS, LV_MAP1 };\n`);
console.log('toplam', OUT.length);
