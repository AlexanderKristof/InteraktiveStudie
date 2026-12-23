#!/usr/bin/env node
/* 📏 Válaszhossz-ellenőrző: a helyes válasz SOHA ne legyen a leghosszabb válaszlehetőség (árulkodó jel).
 * Betölti az index.html összes tananyagfájlját (mint a check.js), és az ÖSSZES feleletválasztós kérdést
 * ({ q, options: [...], answer }) végignézi a STUDIE regiszterben – tananyag, tesztek, Családi kvíz, Dühöngő, füzetek…
 *   node tools/valaszhossz.js            – összesítés + a szigorúan leghosszabb esetek listája
 *   node tools/valaszhossz.js --temak        – Családi kvíz: témánkénti arány
 *   node tools/valaszhossz.js --holtverseny   – a holtversenyben leghosszabbakat is listázza
 *   node tools/valaszhossz.js --json f.json   – teljes lista fájlba (forrásfájllal, ha megtalálható)
 * Kivétel: ha minden válasz legfeljebb 4 karakteres, vagy mind szám (pl. évszámok, darabszámok), a hossz nem árulkodó.
 * Tudatos kivétel: a kérdésben hl: 1 (pl. a helyes válasz egy hosszú tulajdonnév, és nincs hihető, legalább olyan hosszú rossz válasz). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script (?:src|data-lazy="[^"]*" data-src)="([^"]+)"><\/script>/g)].map(m => m[1]).filter(s => s !== 'js/app.js');
const ctx = { console: { log() {}, warn() {}, error() {} }, setTimeout, clearTimeout }; ctx.window = ctx; vm.createContext(ctx);
const srcText = {};
for (const src of scripts) {
  const f = path.join(root, src); if (!fs.existsSync(f)) continue;
  const t = fs.readFileSync(f, 'utf8'); srcText[src] = t;
  try { vm.runInContext(t, ctx, { filename: src }); } catch (e) { /* a check.js jelzi */ }
}
const S = ctx.STUDIE; if (S && S.dropStubs) S.dropStubs();
const len = s => String(s).trim().replace(/\s+/g, ' ').length;
const numeric = o => o.every(x => /^[\d\s.,:–\-+%°/]*(?:[a-zA-ZµΩ°%²³]{0,4}\.?)?$/.test(String(x).trim()) && /\d/.test(String(x)));
const seen = new WeakSet(), found = [];
const stack = [S];
while (stack.length) {
  const o = stack.pop();
  if (!o || typeof o !== 'object' || seen.has(o)) continue; seen.add(o);
  if (Array.isArray(o.options) && Number.isInteger(o.answer) && typeof o.q === 'string' && o.options.length >= 3 && o.options.every(x => typeof x === 'string')) found.push(o);
  for (const k of Object.keys(o)) { const v = o[k]; if (v && typeof v === 'object' && !seen.has(v)) stack.push(v); }
}
/* ugyanaz a kérdésobjektum többféle úton is elérhető (pl. a Családi kvíz és a tesztbank): egyszer számoljuk */
const uniq = [...new Set(found)];
const strict = [], tie = [];
for (const q of uniq) {
  const L = q.options.map(len), a = L[q.answer], others = L.filter((_, i) => i !== q.answer), mx = Math.max(...others);
  if (q.hl || L.every(x => x <= 4) || numeric(q.options)) continue;
  if (a > mx) strict.push(q); else if (a === mx) tie.push(q);
}
/* forrásfájl: ahol a kérdés szövege ÉS utána (1500 karakteren belül) a helyes válasz is szerepel */
const esc1 = t => t.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
function where(q) {
  const needle = esc1(q.q), ans = esc1(q.options[q.answer]); let first = '?';
  for (const s in srcText) {
    const t = srcText[s]; let p = t.indexOf(needle);
    while (p >= 0) { if (first === '?') first = s; if (t.slice(p, p + needle.length + 1500).includes(ans)) return s; p = t.indexOf(needle, p + 1); }
  }
  return first;
}
const args = process.argv.slice(2);
console.log('📏 Feleletválasztós kérdés összesen: ' + uniq.length);
console.log('   szigorúan leghosszabb a helyes válasz: ' + strict.length + ' (' + (100 * strict.length / uniq.length).toFixed(1) + '%)');
console.log('   holtversenyben leghosszabb:            ' + tie.length);
const by = {}; strict.forEach(q => { const w = where(q); by[w] = (by[w] || 0) + 1; });
console.log('   fájlonként (szigorú): ' + Object.entries(by).sort((a, b) => b[1] - a[1]).map(e => e[0] + ' ' + e[1]).join(', '));
/* 👨‍👩‍👧 Családi kvíz témánként: szigorú / holtverseny / összes (az élő tesztek témánkénti arányához) */
if (args.includes('--temak') && S.csaladi) {
  const st = new Set(strict), ti = new Set(tie);
  console.log('   Családi kvíz témánként (szigorú + holtverseny / összes):');
  S.csaladi.forEach(t => { const qs = (t.questions || []).filter(q => uniq.includes(q)), a = qs.filter(q => st.has(q)).length, b = qs.filter(q => ti.has(q)).length;
    console.log('     ' + (t.title + ' '.repeat(28)).slice(0, 28) + String(a).padStart(3) + ' + ' + String(b).padStart(3) + ' / ' + String(qs.length).padStart(4) + '  (' + (100 * (a + b) / Math.max(1, qs.length)).toFixed(1) + '%)'); });
}
if (args.includes('--json')) {
  const out = args[args.indexOf('--json') + 1];
  fs.writeFileSync(out, JSON.stringify({ strict: strict.map(q => ({ f: where(q), q: q.q, options: q.options, answer: q.answer, lv: q.lv })), tie: tie.map(q => ({ f: where(q), q: q.q, options: q.options, answer: q.answer, lv: q.lv })) }, null, 1));
  console.log('   → ' + out);
}
if (args.includes('--lista')) strict.concat(args.includes('--holtverseny') ? tie : []).forEach(q => console.log(' • [' + where(q) + '] ' + q.q + ' → ' + q.options[q.answer]));
process.exitCode = 0;
