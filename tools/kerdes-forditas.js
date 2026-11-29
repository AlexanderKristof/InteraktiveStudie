#!/usr/bin/env node
/* 🌍 A kérdésbank fordításainak ellenőrzése (data/<nyelv>/kerdesek/*.js, lásd js/i18n.js: S.addQTr / S.qHash).
 * Használat:  node tools/kerdes-forditas.js        (hiba esetén 1-es kilépési kóddal áll le)
 * Hibának számít:
 *  - „árva” fordítás: a kulcsa (a magyar kérdés + opciók hash-e) már egyik magyar kérdéshez sem illik,
 *    mert a magyar kérdést vagy egy opcióját átírták → a fordítást a magyar szöveg alapján frissíteni kell;
 *  - ismeretlen tantárgy / téma, eltérő opciószám, üres szöveg, ismétlődő opció.
 * Figyelmeztetés: a helyes válasz feltűnően a leghosszabb opció (jóval inkább, mint a magyarban).
 * A végén fájlonként és tantárgyanként kiírja, hány kérdés van lefordítva. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script (?:src|data-lazy="[^"]*" data-src)="([^"]+)"><\/script>/g)].map(m => m[1]);
const ctx = { console, setTimeout, clearTimeout };
ctx.window = ctx;
vm.createContext(ctx);
const perFile = {};
for (const src of scripts) {
  const file = path.join(root, src);
  if (src === 'js/app.js' || !fs.existsSync(file)) continue;
  const S0 = ctx.STUDIE;
  let orig = null;
  if (/^data\/[a-z]+\/kerdesek\//.test(src) && S0 && S0.addQTr) {
    orig = S0.addQTr;
    S0.addQTr = function (lang, group, data) {
      let n = 0; Object.keys(data.topics || {}).forEach(t => { n += Object.keys(data.topics[t].q || {}).length; });
      perFile[src] = (perFile[src] || 0) + n;
      return orig.apply(this, arguments);
    };
  }
  try { vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: src }); }
  catch (e) { console.error(src + ': betöltési hiba: ' + e.message); process.exitCode = 1; }
  if (orig) S0.addQTr = orig;
}
const S = ctx.STUDIE;
const errors = [], warns = [];
const lens = a => a.map(s => String(s).length);
function longRatio(opts, ans) {
  const L = lens(opts), others = L.filter((_, k) => k !== ans);
  return L[ans] / Math.max(1, Math.max.apply(null, others));
}
let total = 0;
const perGroup = {};
Object.keys(S.qtr || {}).forEach(lang => {
  Object.keys(S.qtr[lang]).forEach(g => {
    const bank = S.bank[g];
    if (!bank) { errors.push(lang + ' ' + g + ': ismeretlen kérdésbank-csoport'); return; }
    Object.keys(S.qtr[lang][g].topics).forEach(t => {
      const tr = S.qtr[lang][g].topics[t], hu = bank[t];
      const where = lang + ' ' + g + '/' + t;
      if (!hu) { errors.push(where + ': ismeretlen téma'); return; }
      const byHash = {};
      hu.forEach((q, i) => { byHash[S.qHash(q)] = { q, i }; });
      Object.keys(tr.q || {}).forEach(h => {
        const x = tr.q[h], m = byHash[h];
        if (!m) { errors.push(where + ' ' + h + ': ÁRVA fordítás – a magyar kérdés megváltozott vagy törölték („' + String(x.q).slice(0, 70) + '”)'); return; }
        const w = where + ' #' + (m.i + 1);
        if (!x.q || !Array.isArray(x.o)) { errors.push(w + ': hiányzó kérdés vagy opciók'); return; }
        if (x.o.length !== m.q.options.length) errors.push(w + ': eltérő opciószám (' + x.o.length + ' ≠ ' + m.q.options.length + ')');
        if (x.o.some(o => !String(o).trim())) errors.push(w + ': üres opció');
        if (new Set(x.o).size !== x.o.length) errors.push(w + ': ismétlődő opció');
        if (m.q.explain && !x.e) warns.push(w + ': nincs lefordított magyarázat');
        const er = longRatio(x.o, m.q.answer), hr = longRatio(m.q.options, m.q.answer);
        if (er > 1.6 && er > hr + 0.4) warns.push(w + ': a helyes válasz feltűnően a leghosszabb (' + er.toFixed(2) + ', magyarul ' + hr.toFixed(2) + ')');
        total++;
        perGroup[lang + ' ' + g] = perGroup[lang + ' ' + g] || { n: 0, of: 0 };
        perGroup[lang + ' ' + g].n++;
      });
    });
    if (perGroup[lang + ' ' + g]) Object.keys(bank).forEach(t => { perGroup[lang + ' ' + g].of += bank[t].length; });
  });
});
Object.keys(perFile).sort().forEach(f => console.log('  ' + f + ': ' + perFile[f]));
Object.keys(perGroup).sort().forEach(k => console.log('  ' + k + ': ' + perGroup[k].n + ' / ' + perGroup[k].of + ' kérdés lefordítva'));
console.log('Lefordított bankkérdések összesen: ' + total);
warns.forEach(w => console.log('⚠ ' + w));
errors.forEach(e => console.log('✘ ' + e));
if (errors.length) { console.log('✘ ' + errors.length + ' hiba.'); process.exit(1); }
console.log('✔ Nincs árva vagy hibás kérdésfordítás.');
