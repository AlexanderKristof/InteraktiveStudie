#!/usr/bin/env node
/* A Pénzügyi terv és fenntartható háztartás eszközeinek számolási tesztjei (js/penzterv.js → STUDIE.penzterv).
 * Használat:  node tools/penzterv-teszt.js      (hiba esetén 1-es kilépési kóddal áll le) */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/penzterv.js'), 'utf8'), ctx, { filename: 'js/penzterv.js' });
const P = ctx.STUDIE.penzterv;

let fails = 0, n = 0;
function ok(cond, name, info) {
  n++;
  if (cond) console.log('  ✔ ' + name + (info ? '  (' + info + ')' : ''));
  else { fails++; console.log('  ✘ ' + name + (info ? '  (' + info + ')' : '')); }
}
const near = (a, b, tol) => Math.abs(a - b) <= (tol == null ? 0.5 : tol);
const f2 = x => (Math.round(x * 100) / 100).toString();

console.log('Költségvetés');
{
  const items = [{ n: 'Lakbér', t: 'need', v: 120000 }, { n: 'Rezsi', t: 'need', v: 25000 }, { n: 'Étel', t: 'need', v: 65000 }, { n: 'Közl.', t: 'need', v: 12000 },
    { n: 'Tel', t: 'need', v: 8000 }, { n: 'Eü', t: 'need', v: 5000 }, { n: 'Étterem', t: 'want', v: 25000 }, { n: 'Szór.', t: 'want', v: 15000 },
    { n: 'Ruha', t: 'want', v: 15000 }, { n: 'Hobbi', t: 'want', v: 10000 }, { n: 'Vész', t: 'save', v: 30000 }, { n: 'Hosszú', t: 'save', v: 20000 }];
  const b = P.budget(350000, items);
  ok(b.need === 235000 && b.want === 65000 && b.save === 50000, 'típusonkénti összegek', b.need + ' / ' + b.want + ' / ' + b.save);
  ok(b.rest === 0, 'a példa pontosan kiadja a jövedelmet');
  ok(near(b.share.need, 235000 / 350000, 1e-12) && b.target.save === 70000 && b.diff.save === -20000, '50/30/20 arányok és eltérés', (b.share.need * 100).toFixed(2) + ' %, hiány a 20%-hoz: ' + -b.diff.save);
  const b2 = P.budget(400000, [{ t: 'need', v: 100000 }, { t: 'save', v: 20000 }, { t: 'xx', v: 999 }, { t: 'want', v: -50 }]);
  ok(b2.spent === 120000 && b2.rest === 280000 && near(b2.saveRate, 300000 / 400000, 1e-12), 'ismeretlen típus és negatív összeg kimarad, maradék a megtakarítási rátában');
}

console.log('CSV export / import');
{
  const st = { inc: 350000, items: [{ n: 'Lakbér; rezsi', t: 'need', v: 150000 }, { n: 'Mozi "hétvégén"', t: 'want', v: 8000 }, { n: 'Vésztartalék', t: 'save', v: 30000 }] };
  const csv = P.csvOut(st);
  ok(csv.charCodeAt(0) === 0xFEFF && csv.indexOf('Kategória;Típus;Összeg (Ft/hó)') === 1, 'BOM és fejléc (Excel-barát)');
  const back = P.csvIn(csv);
  ok(back.inc === 350000 && back.items.length === 3, 'visszaolvasás: jövedelem és tételszám');
  ok(JSON.stringify(back.items) === JSON.stringify(st.items), 'pontosvessző és idézőjel a névben megmarad', back.items[0].n + ' | ' + back.items[1].n);
  const c2 = P.csvIn('Név,Típus,Összeg\nKaja,szükséglet,"60000"\nNetflix,igény,4 500\nBefektetés,megtakarítás,10000,5\n');
  ok(c2.items.length === 3 && c2.items[1].v === 4500 && c2.items[2].t === 'save' && c2.items[0].t === 'need', 'vesszős formátum, szóközös ezres tagolás');
  let err = '';
  try { P.csvIn('Kategória;Típus;Összeg\nKaja;szükséglet;sok'); } catch (e) { err = e.message; }
  ok(/2\. sor/.test(err), 'hibás összegnél érthető hibaüzenet', err);
}

console.log('Megtakarítási célok');
{
  ok(P.monthsUntil('2027-06', new Date(2026, 10, 28)) === 7, 'hónapok 2026. novembertől 2027. júniusig = 7');
  const g0 = P.goal(750000, 120000, 12, 0);
  ok(g0.monthly === 52500 && near(g0.path[12], 750000, 1e-6), 'kamat nélkül: (750 000 − 120 000) / 12 = 52 500 Ft');
  const g1 = P.goal(1000000, 0, 12, 12);
  ok(near(g1.monthly, 1000000 * 0.01 / (Math.pow(1.01, 12) - 1), 1e-6) && near(g1.path[12], 1000000, 1e-6), '12%/év, 12 hónap: havi ' + f2(g1.monthly) + ' Ft, a végén pont 1 000 000');
  ok(near(g1.interest, 1000000 - 12 * g1.monthly, 1e-6) && g1.interest > 0, 'a kamat = cél − befizetések', f2(g1.interest));
  const g2 = P.goal(5000000, 400000, 60, 5), i = 0.05 / 12, gg = Math.pow(1 + i, 60);
  ok(near(g2.monthly, (5000000 - 400000 * gg) * i / (gg - 1), 1e-6), 'meglévő összeg is kamatozik', f2(g2.monthly));
  ok(P.goal(100, 150, 5, 0).done && P.goal(100, 150, 5, 0).monthly === 0, 'teljesített cél');
  ok(P.goal(100, 40, 0, 0).late && P.goal(100, 40, 0, 0).monthly === 60, 'lejárt határidő');
}

console.log('Nyugdíj');
{
  ok(P.retireAge(2005) === 65, 'nyugdíjkorhatár 65 év');
  const c = P.credit({ onyp: 750000, nyesz: 0, bizt: 0 });
  ok(c.sum === 150000, 'ÖNYP: 750 000 Ft befizetés → 150 000 Ft (felső határ)');
  ok(P.credit({ onyp: 300000 }).sum === 60000, 'ÖNYP: 300 000 Ft → 60 000 Ft');
  ok(P.credit({ nyesz: 1000000 }).sum === 100000 && P.credit({ bizt: 1000000 }).sum === 130000, 'NYESZ max. 100 000, nyugdíjbiztosítás max. 130 000');
  const cc = P.credit({ onyp: 1000000, nyesz: 1000000, bizt: 1000000 });
  ok(cc.sum === 280000 && cc.capped, 'együttes felső határ 280 000 Ft (380 000 helyett)');
  const p0 = P.pension({ age: 25, retire: 65, onyp: 20000, ret: 0, infl: 0, szja: true, payYears: 20 });
  ok(p0.years === 40 && p0.own === 9600000 && p0.credits === 1920000 && near(p0.final, 11520000, 1e-6), '0% hozam: 40 × (240 000 + 48 000) = 11 520 000 Ft');
  ok(near(p0.monthlyOut, 11520000 / 240, 1e-6), '0% reálhozam: havi kiegészítés = végösszeg / 240 hónap', f2(p0.monthlyOut));
  const p1 = P.pension({ age: 25, retire: 65, onyp: 20000, ret: 5, infl: 3, szja: true, payYears: 20 });
  /* független ellenőrzés: éves zárt képlet */
  const im = Math.pow(1.05, 1 / 12) - 1, yearFactor = (Math.pow(1 + im, 12) - 1) / im;
  let bal = 0; for (let y = 0; y < 40; y++) bal = bal * 1.05 + 20000 * yearFactor + 48000;
  ok(near(p1.final, bal, 1e-3), '5% hozam: szimuláció = zárt képlet', f2(p1.final));
  ok(near(p1.real, bal / Math.pow(1.03, 40), 1e-3), 'mai pénzben: ÷ 1,03^40', f2(p1.real));
  const pn = P.pension({ age: 25, retire: 65, onyp: 20000, ret: 0, infl: 0, szja: false });
  ok(pn.credits === 0, 'szja nélkül nincs jóváírás');
}

console.log('Hitelek');
{
  const a = P.pmt(1000000, 12, 60);
  ok(near(a, 22244.45, 0.01), 'annuitás: 1 M Ft, 12%, 60 hó → 22 244,45 Ft', f2(a));
  ok(near(P.pmt(1200000, 0, 12), 100000, 1e-9), '0% kamat: egyenlő részek');
  const L = P.loan({ H: 1000000, r: 12, n: 60, fee0: 0, feeM: 0 });
  ok(near(L.thm, Math.pow(1.01, 12) - 1, 1e-7), 'díj nélkül THM = 1,01^12 − 1 = 12,68%', (L.thm * 100).toFixed(4) + ' %');
  ok(near(L.sched[60], 0, 1e-4) && near(L.interest, L.pay * 60 - 1000000, 1e-4), 'a tartozás a végén 0, kamat = részletek − tőke', f2(L.interest));
  const L2 = P.loan({ H: 1000000, r: 12, n: 12, fee0: 20000, feeM: 500 });
  let pv = 0; for (let t = 1; t <= 12; t++) pv += L2.payAll / Math.pow(1 + L2.thm, t / 12);
  ok(L2.thm > 0.1268 && near(pv, 980000, 0.01), 'díjakkal: a fizetések jelenértéke a THM-mel = kézhez kapott 980 000 Ft', (L2.thm * 100).toFixed(2) + ' %');
  ok(near(L2.total, L2.pay * 12 + 20000 + 6000, 1e-6) && near(L2.extra, L2.total - 1000000, 1e-9), 'teljes visszafizetés és többletköltség');
  const longer = P.loan({ H: 3000000, r: 9.9, n: 84 }), shorter = P.loan({ H: 3000000, r: 9.9, n: 60 });
  ok(longer.pay < shorter.pay && longer.total > shorter.total, 'hosszabb futamidő: kisebb részlet, de több visszafizetés', Math.round(shorter.extra) + ' → ' + Math.round(longer.extra));
  const pr = P.prepay({ H: 3000000, r: 9.9, n: 60, m: 24, E: 500000, f: 1, mode: 'rov' });
  ok(pr.newRem < 36 && pr.saved > 0 && near(pr.fee, 5000, 1e-9), 'előtörlesztés, futamidő-rövidítés: ' + pr.newRem + ' hó marad, ' + Math.round(pr.saved) + ' Ft kamat spórolva');
  const pk = P.prepay({ H: 3000000, r: 9.9, n: 60, m: 24, E: 500000, f: 1, mode: 'kis' });
  ok(pk.newPay < pk.oldPay && pk.saved > 0 && pk.saved < pr.saved, 'részletcsökkentés kevesebb kamatot spórol', Math.round(pk.oldPay) + ' → ' + Math.round(pk.newPay) + ' Ft/hó');
  /* részletcsökkentésnél a megtakarítás zárt alakban: E · (n_rem · i/(1−(1+i)^−n_rem) − 1) */
  const i = 0.099 / 12, nr = 36;
  ok(near(pk.saved, 500000 * (nr * i / (1 - Math.pow(1 + i, -nr)) - 1), 1e-3), 'részletcsökkentés: zárt képlettel egyezik');
  ok(near(P.prepay({ H: 3000000, r: 9.9, n: 60, m: 24, E: 0, f: 1 }).saved, 0, 1e-3), 'nulla előtörlesztésnél nincs megtakarítás');
}

console.log('Energiaszámla');
{
  ok(near(P.tier(2800, 2523, 36, 70.1), 2523 * 36 + 277 * 70.1, 1e-9), 'áram 2800 kWh: 2523 × 36 + 277 × 70,1 = ' + f2(2523 * 36 + 277 * 70.1));
  ok(P.tier(2000, 2523, 36, 70.1) === 72000, 'sávon belül: 2000 × 36 = 72 000');
  ok(near(P.tier(1300, 1729, 102, 767), 132600, 1e-9) && near(P.tier(2000, 1729, 102, 767), 1729 * 102 + 271 * 767, 1e-9), 'gáz: 1300 m³ → 132 600 Ft; 2000 m³ → ' + (1729 * 102 + 271 * 767));
  ok(P.marginal(2800, 2523, 36, 70.1) === 70.1 && P.marginal(1000, 2523, 36, 70.1) === 36, 'határár a sáv két oldalán');
  ok(near(P.saveFt(2600, 100, 2523, 36, 70.1), 77 * 70.1 + 23 * 36, 1e-9), 'sávhatáron átnyúló megtakarítás: 77 × 70,1 + 23 × 36');
  ok(near(P.device(30, 24, 365), 262.8, 1e-9), 'hűtő 30 W × 24 h × 365 = 262,8 kWh');
  ok(near(P.waterKwh(16, 30), 0.55824, 1e-9), '16 l víz 30 K-nel: 0,558 kWh');
  const e = P.energy({ aram: 2800, aramL: 2523, aramP1: 36, aramP2: 70.1, gaz: 1300, gazL: 1729, gazP1: 102, gazP2: 767 });
  ok(near(e.monthly, (e.aramFt + e.gazFt) / 12, 1e-9) && e.aramOver === 277 && e.gazOver === 0, 'összesítés és sávtúllépés');
}

console.log('Napelem');
{
  const base = { kwp: 4, hozam: 1150, ar: 1800000, fogy: 3500, onf: 35, L: 2523, p1: 36, p2: 70.1, sell: 5, degr: 0, drag: 0, ev: 25 };
  const b = P.solarYear(Object.assign({}, base, { mod: 'brutto' }), 1);
  const bill0 = 2523 * 36 + 977 * 70.1;
  ok(near(b.prod, 4600, 1e-9) && near(b.self, 1610, 1e-9) && near(b.fed, 2990, 1e-9), 'bruttó: 4 kWp × 1150 = 4600 kWh; önfogyasztás 1610, betáplálás 2990');
  ok(near(b.saving, bill0 - 1890 * 36 + 2990 * 5, 1e-6), 'bruttó éves megtakarítás = ' + f2(b.saving) + ' Ft');
  const s = P.solarYear(Object.assign({}, base, { mod: 'szaldo' }), 1);
  ok(near(s.bill, 0, 1e-9) && near(s.saving, bill0 + 1100 * 5, 1e-6), 'szaldó: túltermelésnél nincs áramdíj, a többlet 5 Ft/kWh', f2(s.saving));
  const sp = P.solar(Object.assign({}, base, { mod: 'szaldo' }));
  ok(near(sp.payback, 1800000 / s.saving, 1e-9), 'szaldó megtérülés: ' + sp.payback.toFixed(2) + ' év');
  const bp = P.solar(Object.assign({}, base, { mod: 'brutto' }));
  ok(bp.payback > sp.payback && near(bp.net, 25 * b.saving - 1800000, 1e-3), 'bruttó lassabban térül meg (' + bp.payback.toFixed(2) + ' év)');
  const dg = P.solarYear(Object.assign({}, base, { mod: 'brutto', degr: 0.5 }), 11);
  ok(near(dg.prod, 4600 * Math.pow(0.995, 10), 1e-9), 'öregedés: 11. évben 4600 × 0,995^10');
  ok(P.solar(Object.assign({}, base, { mod: 'brutto', sell: 0, onf: 0, fogy: 0 })).payback === null, 'megtakarítás nélkül nem térül meg');
}

console.log('Szigetelés');
{
  const u = P.uNew(1.45, 12, 0.031);
  ok(near(u, 1 / (1 / 1.45 + 0.12 / 0.031), 1e-12), 'U₁ = 1/(1/1,45 + 0,12/0,031) = ' + u.toFixed(4) + ' W/m²K');
  ok(P.uNew(1.45, 0, 0.031) === 1.45, '0 cm szigetelés nem változtat');
  const r = P.insul({ A: 100, U0: 1.45, d: 12, lam: 0.031, hdd: 3128, futes: 'gaz', eta: 90, price: 767, ar: 25000 });
  const kwh = (1.45 - u) * 100 * 3128 * 24 / 1000;
  ok(near(r.kwh, kwh, 1e-9), 'megspórolt hő: ΔU · A · HDD · 24 / 1000 = ' + kwh.toFixed(0) + ' kWh');
  ok(near(r.fuel, kwh / (9.5 * 0.9), 1e-9) && near(r.ft, kwh / 8.55 * 767, 1e-6), 'gáz: ' + r.fuel.toFixed(0) + ' m³ → ' + r.ft.toFixed(0) + ' Ft/év');
  ok(near(r.payback, 2500000 / r.ft, 1e-9), 'megtérülés: ' + r.payback.toFixed(2) + ' év');
  const hp = P.insul({ A: 100, U0: 1.45, d: 12, lam: 0.031, hdd: 3128, futes: 'hoszi', cop: 3.5, price: 70.1, ar: 25000 });
  ok(near(hp.fuel, kwh / 3.5, 1e-9), 'hőszivattyú: kWh / COP');
  const tr = P.insul({ A: 100, U0: 1.45, d: 12, lam: 0.031, hdd: 3128, futes: 'gaz', eta: 90, gc: 2500, gL: 1729, gp1: 102, gp2: 767, ar: 25000 });
  const exp = 771 * 767 + (r.fuel - 771) * 102;
  ok(near(tr.ft, exp, 1e-6), 'kétsávos gázár: 771 m³ × 767 + ' + (r.fuel - 771).toFixed(0) + ' m³ × 102 = ' + exp.toFixed(0) + ' Ft/év (megtérülés ' + tr.payback.toFixed(2) + ' év)');
  ok(near(Math.round(75081 / 24), P.DEF.hofokhid, 0), 'hőfokhíd: 75 081 hK / 24 = 3128 K·nap');
  const a = P.insul({ A: 1, U0: 1.45, d: 10, lam: 0.031, hdd: 3128, futes: 'villany', price: 1 }).kwh, b2 = P.insul({ A: 1, U0: 1.45, d: 20, lam: 0.031, hdd: 3128, futes: 'villany', price: 1 }).kwh;
  ok(b2 < 2 * a && b2 > a, 'csökkenő hozadék: 20 cm kevesebb, mint 10 cm duplája');
}

console.log('\n' + (fails ? '✘ ' + fails + ' hiba ' + n + ' tesztből.' : '✔ Mind a ' + n + ' teszt sikeres.'));
process.exit(fails ? 1 : 0);
