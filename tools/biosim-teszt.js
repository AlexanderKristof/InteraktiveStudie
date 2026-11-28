#!/usr/bin/env node
/* A biológiai szimulációk (js/biosim.js → STUDIE.biosim) számoló részének tesztjei.
 * Használat:  node tools/biosim-teszt.js      (hiba esetén 1-es kilépési kóddal áll le) */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/biosim.js'), 'utf8'), ctx, { filename: 'js/biosim.js' });
const B = ctx.STUDIE.biosim;

let fails = 0, n = 0;
function ok(cond, name, info) {
  n++;
  if (cond) console.log('  ✔ ' + name + (info ? '  (' + info + ')' : ''));
  else { fails++; console.log('  ✘ ' + name + (info ? '  (' + info + ')' : '')); }
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const g6 = x => Number(x).toPrecision(6);

console.log('Lotka–Volterra');
{
  const p = { a: 1, b: 0.02, c: 0.8, e: 0.4, K: 0 };
  const eq = B.lv.equilibrium(p);
  ok(near(eq.x, 100, 1e-9) && near(eq.y, 50, 1e-9), 'egyensúly x* = c/(e·b) = 100, y* = a/b = 50');
  const d = B.lv.deriv(p)([eq.x, eq.y]);
  ok(near(d[0], 0, 1e-9) && near(d[1], 0, 1e-9), 'az egyensúlyban a deriváltak nullák');
  const sim = B.lv.simulate(p, 40, 15, 60, 0.01), V0 = B.lv.invariant(p, 40, 15);
  let worst = 0;
  for (let i = 0; i < sim.t.length; i++) worst = Math.max(worst, Math.abs(B.lv.invariant(p, sim.x[i], sim.y[i]) - V0) / Math.abs(V0));
  ok(worst < 1e-6, 'a V = e·b·x − c·ln x + b·y − a·ln y megmaradó mennyiség 60 év alatt állandó (RK4, h = 0,01)', 'max. relatív eltérés ' + worst.toExponential(2));
  const per = B.lv.period(sim);
  ok(per > 6 && per < 12, 'van periodikus ciklus', 'periódus ≈ ' + per.toFixed(2) + ' év');
  const small = B.lv.simulate(p, 101, 50, 60, 0.01), ps = B.lv.period(small);
  ok(near(ps, B.lv.period0(p), 0.05), 'kis kilengésnél a periódus ≈ 2π/√(a·c)', ps.toFixed(3) + ' vs ' + B.lv.period0(p).toFixed(3));
  ok(Math.min.apply(null, sim.x) > 0 && Math.min.apply(null, sim.y) > 0, 'a folytonos modellben senki sem hal ki (pozitív marad)');
  const pk = { a: 1, b: 0.02, c: 0.8, e: 0.4, K: 400 }, sk = B.lv.simulate(pk, 40, 15, 200, 0.01), ek = B.lv.equilibrium(pk), L = sk.t.length - 1;
  ok(near(sk.x[L], ek.x, 0.5) && near(sk.y[L], ek.y, 0.5), 'eltartóképességgel a pálya a (x*, (a/b)(1 − x*/K)) egyensúlyhoz tart', g6(sk.x[L]) + ', ' + g6(sk.y[L]) + ' → ' + ek.x + ', ' + ek.y);
}

console.log('Egyedalapú rácsmodell');
{
  const w1 = B.abm.create({ rabbits: 300, foxes: 30 }, 5), w2 = B.abm.create({ rabbits: 300, foxes: 30 }, 5);
  for (let i = 0; i < 300; i++) { B.abm.step(w1); B.abm.step(w2); }
  ok(w1.R.length === w2.R.length && w1.F.length === w2.F.length, 'ugyanazzal a maggal ugyanaz a futás (determinisztikus)', w1.R.length + ' nyúl, ' + w1.F.length + ' róka a 300. lépésben');
  let bad = 0, surv = 0;
  for (let s = 1; s <= 6; s++) {
    const w = B.abm.create({ rabbits: 300, foxes: 30 }, s);
    for (let i = 0; i < 1500; i++) {
      B.abm.step(w);
      if (w.R.some(a => a.e <= 0 || a.x < 0 || a.x >= w.o.W || a.y < 0 || a.y >= w.o.H)) bad++;
    }
    if (w.R.length && w.F.length) surv++;
  }
  ok(bad === 0, 'minden élő nyúl a rácson belül van és van energiája');
  ok(surv >= 4, 'alapbeállítással a két faj többnyire együtt él 1500 lépés után', surv + ' / 6 futásban');
  const w0 = B.abm.create({ rabbits: 300, foxes: 30, fGain: 2 }, 3);
  for (let i = 0; i < 400; i++) B.abm.step(w0);
  ok(w0.F.length === 0 && w0.R.length > 0, 'kevés energiát adó zsákmánynál a rókák kihalnak, a nyulak megmaradnak', w0.R.length + ' nyúl');
}

console.log('Öröklődés (Punnett)');
{
  const G = B.gen;
  const c1 = G.cross('dom', 'Aa', 'Aa');
  ok(c1.counts.AA === 1 && c1.counts.Aa === 2 && c1.counts.aa === 1, 'Aa × Aa → 1 AA : 2 Aa : 1 aa');
  ok(c1.pheno['sárga'] === 3 && c1.pheno['zöld'] === 1, 'fenotípus 3 sárga : 1 zöld');
  const c2 = G.cross('di', 'AaBb', 'AaBb');
  ok(c2.total === 16 && c2.pheno['sárga, sima'] === 9 && c2.pheno['sárga, ráncos'] === 3 && c2.pheno['zöld, sima'] === 3 && c2.pheno['zöld, ráncos'] === 1, 'AaBb × AaBb → 9 : 3 : 3 : 1');
  ok(Object.keys(c2.counts).length === 9 && c2.counts.AaBb === 4, 'dihibridnél 9 genotípus, AaBb 4/16');
  const c3 = G.cross('int', 'PF', 'PF');
  ok(c3.pheno['piros'] === 1 && c3.pheno['rózsaszín'] === 2 && c3.pheno['fehér'] === 1, 'intermedier PF × PF → 1 piros : 2 rózsaszín : 1 fehér');
  const c4 = G.cross('x', 'XAXa', 'XAY');
  ok(c4.pheno['színvak fiú'] === 1 && c4.pheno['ép látású fiú'] === 1 && c4.pheno['ép látású (hordozó) lány'] === 1 && c4.pheno['ép látású lány'] === 1 && !c4.pheno['színvak lány'], 'XᴬXᵃ × XᴬY: a fiúk fele színvak, lány nem színvak');
  const c5 = G.cross('x', 'XAXA', 'XaY');
  ok(c5.pheno['ép látású (hordozó) lány'] === 2 && c5.pheno['ép látású fiú'] === 2, 'XᴬXᴬ × XᵃY: minden lány hordozó, minden fiú ép');
  const c6 = G.cross('abo', 'IAi', 'IBi');
  ok(['A', 'B', 'AB', '0'].every(k => c6.pheno[k] === 1), 'Iᴬi × Iᴮi → A : B : AB : 0 = 1 : 1 : 1 : 1');
  const c7 = G.cross('dom', 'AA', 'aa');
  ok(c7.counts.Aa === 4, 'AA × aa → minden utód Aa');
  const r = B.rng(42), smp = G.sample('dom', 'Aa', 'Aa', 100000, r), fr = smp['zöld'] / 100000;
  ok(near(fr, 0.25, 0.006), 'nagy számok törvénye: 100 000 utódból a zöldek aránya ≈ 25%', (fr * 100).toFixed(2) + '%');
}

console.log('Járványmodell (SIR / SEIR)');
{
  const s = B.sir.simulate({ R0: 2.5, D: 7, N: 10000, I0: 10, days: 365 });
  let worst = 0;
  for (let i = 0; i < s.t.length; i++) worst = Math.max(worst, Math.abs(s.S[i] + s.I[i] + s.R[i] + s.V - 10000));
  ok(worst < 1e-6, 'SIR: S + I + R állandó (= N)', 'max. eltérés ' + worst.toExponential(2));
  const e = B.sir.simulate({ R0: 2.5, D: 7, L: 4, v: 0.3, N: 10000, I0: 10, days: 365 });
  worst = 0;
  for (let i = 0; i < e.t.length; i++) worst = Math.max(worst, Math.abs(e.S[i] + e.E[i] + e.I[i] + e.R[i] + e.V - 10000));
  ok(worst < 1e-6, 'SEIR oltással: S + E + I + R + V állandó', 'V = ' + e.V);
  ok(near(B.sir.threshold(2.5), 0.6, 1e-12) && near(B.sir.threshold(4), 0.75, 1e-12) && B.sir.threshold(0.8) === 0, 'nyájimmunitás küszöbe 1 − 1/R0 (2,5 → 60%, 4 → 75%)');
  const pi = s.I.indexOf(Math.max.apply(null, s.I));
  ok(near(s.S[pi] / 10000, 1 / 2.5, 0.01), 'a csúcsnál S/N ≈ 1/R0', (s.S[pi] / 10000).toFixed(4));
  const z = B.sir.finalSize(2.5, 1 - 10 / 10000);
  ok(near(s.R[s.R.length - 1] / 10000, z + 10 / 10000, 0.002), 'végső méret egyezik a z = s₀(1 − e^(−R0·z)) egyenlettel', 'z = ' + z.toFixed(4) + ', szimuláció ' + (s.R[s.R.length - 1] / 10000).toFixed(4));
  ok(near(B.sir.finalSize(2, 1), 0.7968, 0.0005), 'R0 = 2: a népesség kb. 79,7%-a fertőződik meg', B.sir.finalSize(2, 1).toFixed(4));
  const h = B.sir.simulate({ R0: 2.5, D: 7, v: 0.65, N: 10000, I0: 10, days: 365 });
  ok(h.peak === 10 && h.peakDay === 0 && h.everInfected < 100, 'oltottság a küszöb fölött (65% > 60%): nincs járvány, a csúcs a kezdőérték (R = 0,875 → kb. 10/(1 − 0,875) = 80 fertőzött)', 'összesen ' + h.everInfected.toFixed(1) + ' fertőzött');
  const se = B.sir.simulate({ R0: 2.5, D: 7, L: 5, N: 10000, I0: 10, days: 365 });
  ok(se.peakDay > s.peakDay, 'a lappangás (SEIR) késlelteti a csúcsot', s.peakDay + '. → ' + se.peakDay + '. nap');
}

console.log('Evolúció és sodródás');
{
  const r = B.rng(7);
  let pop = []; for (let i = 0; i < 40; i++) pop.push(r());
  const d0 = pop.reduce((a, c) => a + Math.abs(c - 0.5), 0) / pop.length;
  for (let g = 0; g < 25; g++) {
    const keep = B.evo.hunt(pop, 0.5, 2, 20, r);
    pop = B.evo.reproduce(keep.map(i => pop[i]), 40, 0.03, r);
  }
  const d1 = pop.reduce((a, c) => a + Math.abs(c - 0.5), 0) / pop.length;
  ok(d1 < d0 / 2 && pop.length === 40, 'fűzöld háttéren 25 nemzedék alatt a bogarak színe a háttérhez közeledik', 'átlagos eltérés ' + d0.toFixed(3) + ' → ' + d1.toFixed(3));
  ok(pop.every(c => c >= 0 && c <= 1), 'a szín a [0, 1] tartományban marad');
  const r2 = B.rng(11);
  let fix = 0, sum = 0; const reps = 2000;
  for (let k = 0; k < reps; k++) { let p = 0.3; for (let g = 0; g < 400 && p > 0 && p < 1; g++) p = B.evo.wf(p, 10, 0, r2); sum += p; if (p >= 1) fix++; }
  ok(near(fix / reps, 0.3, 0.04), 'semleges sodródás: a rögzülés valószínűsége ≈ kezdeti gyakoriság (0,3)', (fix / reps).toFixed(3));
  let s1 = 0; const r3 = B.rng(3);
  for (let k = 0; k < 4000; k++) s1 += B.evo.wf(0.5, 50, 0, r3);
  ok(near(s1 / 4000, 0.5, 0.01), 'Wright–Fisher: egy nemzedék várható értéke változatlan (martingál)', (s1 / 4000).toFixed(4));
  ok(near(B.evo.fixProb(0.5, 100, 0), 0.5, 1e-12) && B.evo.fixProb(0.05, 100, 0.05) > 0.6, 'Kimura-képlet: semlegesen p₀, előnyös allélnál nagyobb', 'N = 100, s = 0,05, p₀ = 0,05: ' + B.evo.fixProb(0.05, 100, 0.05).toFixed(3));
  ok(near(B.evo.meanAbsorb(0.5, 100), 277.26, 0.01), 'átlagos elnyelődési idő p₀ = 0,5-nél ≈ 2,77·N', B.evo.meanAbsorb(0.5, 100).toFixed(2));
}

console.log('\n' + (fails ? '✘ ' + fails + ' hiba / ' + n + ' teszt' : '✔ Mind a ' + n + ' teszt rendben.'));
process.exit(fails ? 1 : 0);
