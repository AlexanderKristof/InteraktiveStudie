#!/usr/bin/env node
/* Az Agytorna generátorainak tesztjei (js/agytorna.js → STUDIE.agytorna).
 * Sudoku: érvényes megoldás, a feladvány a megoldásból készül, és egy FÜGGETLEN (egyszerű visszalépéses)
 * megoldásszámláló szerint is pontosan egy megoldása van; azonos mag → azonos feladvány.
 * Továbbá: kockahálók, téri feladatok, logikai rejtvények egyértelműsége, sorozatok.
 * Használat:  node tools/agytorna-teszt.js      (hiba esetén 1-es kilépési kóddal áll le) */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const ctx = { console, setTimeout, clearTimeout };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['js/core.js', 'js/agytorna.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const A = ctx.STUDIE.agytorna;

let fails = 0, n = 0;
function ok(cond, name, info) {
  n++;
  if (cond) console.log('  ✔ ' + name + (info ? '  (' + info + ')' : ''));
  else { fails++; console.log('  ✘ ' + name + (info ? '  (' + info + ')' : '')); }
}

/* ---------- független sudoku-ellenőrzők ---------- */
const BOX = { 4: [2, 2], 6: [2, 3], 9: [3, 3] };
function units(N) {
  const [bh, bw] = BOX[N], U = [];
  for (let r = 0; r < N; r++) U.push([...Array(N).keys()].map(c => r * N + c));
  for (let c = 0; c < N; c++) U.push([...Array(N).keys()].map(r => r * N + c));
  for (let br = 0; br < N; br += bh) for (let bc = 0; bc < N; bc += bw) {
    const u = []; for (let r = br; r < br + bh; r++) for (let c = bc; c < bc + bw; c++) u.push(r * N + c); U.push(u);
  }
  return U;
}
function validSolution(g, N) {
  return units(N).every(u => { const s = new Set(u.map(i => g[i])); return s.size === N && [...s].every(v => v >= 1 && v <= N); });
}
/* egyszerű, MRV nélküli visszalépéses számláló (legfeljebb limit-ig) */
function naiveCount(p, N, limit) {
  const g = p.slice(), U = units(N), cellUnits = g.map((_, i) => U.filter(u => u.includes(i)));
  let cnt = 0;
  function okAt(i, v) { return cellUnits[i].every(u => u.every(j => j === i || g[j] !== v)); }
  function rec(i) {
    while (i < g.length && g[i]) i++;
    if (i === g.length) { cnt++; return cnt >= limit; }
    for (let v = 1; v <= N; v++) if (okAt(i, v)) { g[i] = v; if (rec(i + 1)) { g[i] = 0; return true; } g[i] = 0; }
    return false;
  }
  rec(0);
  return cnt;
}

console.log('Sudoku-generátor');
const SEEDS = { 4: 40, 6: 20, 9: 6 };
for (const N of [4, 6, 9]) {
  for (const sz of ['kicsi', 'konnyu', 'kozepes', 'nehez']) {
    let allValid = true, allFrom = true, allUnique = true, allMine = true, giv = [], t0 = Date.now();
    for (let s = 1; s <= SEEDS[N]; s++) {
      const P = A.sudMake(N, sz, s * 7919 + N);
      if (!validSolution(P.solution, N)) allValid = false;
      if (!P.puzzle.every((v, i) => v === 0 || v === P.solution[i])) allFrom = false;
      if (P.puzzle.filter(Boolean).length !== P.givens) allFrom = false;
      if (naiveCount(P.puzzle, N, 2) !== 1) allUnique = false;
      if (A.sudCount(P.puzzle, N, 2) !== 1) allMine = false;
      giv.push(P.givens);
    }
    const ms = Date.now() - t0;
    ok(allValid && allFrom, N + '×' + N + ' ' + sz + ': érvényes megoldás, a feladvány abból készül', SEEDS[N] + ' feladvány');
    ok(allUnique && allMine, N + '×' + N + ' ' + sz + ': pontosan egy megoldás (független számlálóval is)',
      'megadott számok: ' + Math.min(...giv) + '–' + Math.max(...giv) + ', cél ≤ ' + A.GIVENS[N][sz] + ', ' + Math.round(ms / SEEDS[N]) + ' ms/db');
  }
}
{
  const a = A.sudMake(9, 'nehez', 12345), b = A.sudMake(9, 'nehez', 12345), c = A.sudMake(9, 'nehez', 12346);
  ok(a.puzzle.join() === b.puzzle.join(), 'azonos mag → azonos feladvány (napi feladvány mindenkinek ugyanaz)');
  ok(a.puzzle.join() !== c.puzzle.join(), 'más mag → más feladvány');
  const bad = a.solution.slice(); bad[0] = bad[1];
  ok(A.sudCount(bad, 9, 2) === 0, 'ellentmondó rácsnak 0 megoldása van');
  const empty4 = new Array(16).fill(0);
  ok(A.sudCount(empty4, 4, 1000) === 288, 'üres 4×4-es rács: 288 kitöltés (ismert érték)');
}

console.log('Kockahálók és téri feladatok');
{
  const OPP = { E: 'W', W: 'E', N: 'S', S: 'N', U: 'D', D: 'U' };
  let allSix = true, freeKeys = new Set();
  A.NETS.forEach((cells, i) => { const s = A.fold(cells); if (new Set(s).size !== 6) { allSix = false; console.log('    hibás háló: ' + i); } });
  ok(allSix, 'mind a ' + A.NETS.length + ' háló hat különböző kockalapra hajtódik');
  A.NETS.forEach(cells => freeKeys.add(cells.length === 6 ? A.prots(cells).concat(A.prots(A.pmir(cells))).map(A.pkey).sort()[0] : ''));
  ok(A.NETS.length === 11 && freeKeys.size === 11, 'a 11 háló forgatással/tükrözéssel sem vihető egymásba');
  /* egyenes négyes sorban az 1. és 3., valamint a 2. és 4. lap szemközti */
  const s0 = A.fold(A.NETS[4]);
  ok(OPP[s0[0]] === s0[2] && OPP[s0[1]] === s0[3], 'kereszt alakú háló: a sor 1.–3. és 2.–4. lapja szemközti');
  let cubeOk = true, rotOk = true, oppOk = true, cnt = 0;
  for (let s = 1; s <= 200; s++) {
    for (const sz of ['kozepes', 'nehez']) {
      const R = A.rng(s * 31 + (sz === 'nehez' ? 1 : 0)), q = A.cubeQ(sz, R, 'kocka');
      const slots = A.fold(q.cells), faceOf = {}; slots.forEach((sl, i) => { faceOf[sl] = q.cellFace[i]; });
      const cyc = t => [t.join(), [t[1], t[2], t[0]].join(), [t[2], t[0], t[1]].join()].sort()[0];
      const valid = A.corners(faceOf).map(cyc);
      const goodN = q.opts.filter(t => valid.includes(cyc(t))).length;
      if (goodN !== 1 || !valid.includes(cyc(q.opts[q.ansIdx])) || q.opts.length !== 4) cubeOk = false;
      cnt++;
    }
    const R2 = A.rng(s), q2 = A.cubeQ('konnyu', R2, 'szemben');
    const sl2 = A.fold(q2.cells), fo = {}; sl2.forEach((sl, i) => { fo[sl] = q2.cellFace[i]; });
    const slotOf = {}; Object.keys(fo).forEach(k => { slotOf[fo[k]] = k; });
    if (fo[OPP[slotOf[q2.f]]] !== q2.ans || q2.opts.filter(x => x === q2.ans).length !== 1) oppOk = false;
    for (const sz of ['kicsi', 'konnyu', 'kozepes', 'nehez']) {
      const q3 = A.rotQ(sz, A.rng(s * 17 + sz.length));
      const rk = A.prots(q3.base).map(A.pkey), good = q3.opts.filter(o => rk.includes(A.pkey(o))).length;
      if (good !== 1 || !rk.includes(A.pkey(q3.opts[q3.ansIdx])) || q3.opts.length !== 4 || new Set(q3.opts.map(A.pkey)).size !== 4) rotOk = false;
    }
  }
  ok(cubeOk, '„Melyik kocka?” – pontosan egy összehajtható nézet a 4 közül', cnt + ' feladat');
  ok(oppOk, '„Mi kerül szembe?” – a helyes válasz a szemközti lap, egyszer szerepel', '200 feladat');
  ok(rotOk, 'Forgatott alakzat – pontosan egy ábra elforgatott, 4 különböző ábra', '800 feladat');
}

console.log('Logikai rejtvények (ki hol lakik?)');
for (const sz of ['kicsi', 'konnyu', 'kozepes', 'nehez']) {
  let uniq = true, minimal = true, truth = true, cl = [], t0 = Date.now(), K = sz === 'nehez' ? 12 : 25;
  for (let s = 1; s <= K; s++) {
    const P = A.logMake(sz, s * 101 + sz.length), N = P.N, AA = P.attrs.length;
    if (A.logCount(N, AA, P.clues, 3) !== 1) uniq = false;
    const W = P.sol.map(p => { const w = []; p.forEach((v, h) => { w[v] = h; }); return w; });
    /* a megoldás minden nyomot teljesít (független ellenőrzés) */
    P.clues.forEach(c => {
      const h1 = W[c.a][c.v], h2 = c.b != null ? W[c.b][c.w] : -1;
      const r = { pos: h1 === c.h, npos: h1 !== c.h, same: h1 === h2, nsame: h1 !== h2, left: h1 === h2 - 1, next: Math.abs(h1 - h2) === 1, lany: h1 < h2 }[c.t];
      if (!r) truth = false;
      if (typeof A.clueText(P, c) !== 'string' || /undefined|NaN/.test(A.clueText(P, c))) truth = false;
    });
    if (sz !== 'nehez' || s <= 4) P.clues.forEach((c, i) => { if (A.logCount(N, AA, P.clues.filter((_, j) => j !== i), 2) === 1) minimal = false; });
    cl.push(P.clues.length);
  }
  ok(uniq && truth, sz + ': egyértelmű megoldás, a megoldás minden nyomot teljesít', K + ' rejtvény, ' + Math.min(...cl) + '–' + Math.max(...cl) + ' nyom, ' + Math.round((Date.now() - t0) / K) + ' ms/db');
  ok(minimal, sz + ': nincs felesleges nyom (bármelyiket elhagyva több megoldás lenne)');
}
{
  const P = A.logMake('konnyu', 42);
  console.log('    minta (könnyű, mag 42): ' + P.clues.map(c => A.clueText(P, c)).join(' | '));
}

console.log('Sorozatok');
{
  let numOk = true, shOk = true;
  for (let s = 1; s <= 300; s++) for (const sz of ['kicsi', 'konnyu', 'kozepes', 'nehez']) {
    const R = A.rng(s * 13 + sz.length), q = A.numSeq(sz, R);
    if (!q.seq.every(Number.isInteger) || !Number.isInteger(q.ans) || q.seq.length < 5 || !q.rule) numOk = false;
    const q2 = A.shapeSeq(sz, R), keys = q2.opts.map(A.itKey);
    if (q2.opts.length !== 4 || new Set(keys).size !== 4 || keys.filter(k => k === A.itKey(q2.ans)).length !== 1) shOk = false;
  }
  ok(numOk, 'számsorozatok: egész tagok, van szabály', '1200 sorozat');
  ok(shOk, 'alakzatsorozatok: 4 különböző válasz, pontosan egy helyes', '1200 sorozat');
  ok(A.pts(37) === 100 && A.pts(0) === 0 && A.pts(123456) === 10000 && A.pts(1234) === 1230, 'pontok: kerek tízesek 100 és 10 000 között');
}

console.log(fails ? '\n✘ ' + fails + ' / ' + n + ' teszt hibás.' : '\n✔ Mind a ' + n + ' teszt rendben.');
process.exit(fails ? 1 : 0);
