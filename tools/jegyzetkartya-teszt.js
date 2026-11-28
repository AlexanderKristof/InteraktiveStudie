#!/usr/bin/env node
/* A „Jegyzetből kártya” szövegfeldolgozójának tesztjei (js/jegyzetkartya.js → STUDIE.jkParse), magyar példaszövegekkel.
 * Használat:  node tools/jegyzetkartya-teszt.js      (hiba esetén 1-es kilépési kóddal áll le) */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const ctx = { console, setTimeout, clearTimeout };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['js/core.js', 'js/jegyzetkartya.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const S = ctx.STUDIE;

let fails = 0, n = 0;
function ok(cond, name, info) {
  n++;
  if (cond) console.log('  ✔ ' + name);
  else { fails++; console.log('  ✘ ' + name + (info ? '\n      ' + info : '')); }
}
const P = (t, o) => S.jkParse(t, o);
const find = (cards, type, re) => cards.filter(c => c.type === type && re.test(c.q));
const show = cards => JSON.stringify(cards.map(c => [c.type, c.q, c.a, c.wrong]), null, 1);

console.log('Fogalom – definíció minták');
let c = P('Klorofill: a levelek zöld színanyaga, amely elnyeli a fényt.\nErő = tömeg és gyorsulás szorzata\nHasonlat – két dolog összevetése valamilyen közös tulajdonság alapján.\nA fotoszintézis az a folyamat, amelyben a növények fény segítségével szőlőcukrot állítanak elő.\nA mitózis az, amikor a sejt két azonos sejtre osztódik.\nAzt a szót, amely cselekvést fejez ki, igének nevezzük.\nA demokrácia nem más, mint a nép uralma.');
ok(find(c, 'def', /Mi a \*\*Klorofill\*\*\?/).length === 1, '„X: …” → „Mi a **Klorofill**?”', show(c));
ok(find(c, 'def', /Klorofill/)[0] && find(c, 'def', /Klorofill/)[0].a === 'A levelek zöld színanyaga, amely elnyeli a fényt', 'definíció nagybetűvel, záró pont nélkül');
ok(find(c, 'def', /\*\*Erő\*\*/).length === 1, '„X = …”');
ok(find(c, 'def', /\*\*Hasonlat\*\*/).length === 1, '„X – …” (gondolatjel szóközökkel)');
const foto = find(c, 'def', /fotoszintézis/)[0];
ok(foto && foto.q === 'Mi a **fotoszintézis**?' && /^Folyamat, amelyben a növények/.test(foto.a), '„X az a …, amelyben …” (névelő nélkül a kérdésben)', show(c));
ok(find(c, 'def', /\*\*mitózis\*\*/).length === 1 && /^Amikor a sejt/.test(find(c, 'def', /mitózis/)[0].a), '„X az, amikor …” + „az” névelő a kérdésben');
ok(find(c, 'def', /\*\*ige\*\*/).length === 1, '„…, X-nek nevezzük” → fogalom: ige', show(c));
ok(find(c, 'def', /\*\*demokrácia\*\*/).length === 1, '„X nem más, mint …”');
const cop = P('A sejt az élőlények legkisebb önálló egysége.\nA Duna az ország leghosszabb folyója.\nMari az iskolába ment.');
ok(find(cop, 'def', /\*\*sejt\*\*/).length === 1 && find(cop, 'def', /\*\*sejt\*\*/)[0].a === 'Az élőlények legkisebb önálló egysége', '„A X az …” (névelős alany, a definíció névelővel)', show(cop));
ok(!cop.some(x => /Mari/.test(x.q)), 'névelő nélküli alany („Mari az iskolába ment”) nem fogalom');
ok(c.filter(x => x.type === 'def').every(x => x.wrong.length === 3 && x.wrong.indexOf(x.a) < 0), 'minden fogalomkártyához 3 rossz válasz a többi definícióból');
ok(c.filter(x => x.type === 'def').every(x => /^Mi az? \*\*/.test(x.q)), 'helyes névelő: a / az');

console.log('Nem fogalom (hamis találatok kiszűrése)');
c = P('Fontos: holnap dolgozat lesz!\nPl.: a kutya és a macska.\nEz egy hosszú mondat, amelyben szerepel egy kettőspont is: de ez nem fogalom, hanem sima mondat.\nhttp://pelda.hu');
ok(!c.some(x => x.type === 'def'), '„Fontos:”, „Pl.:”, hosszú mondat kettősponttal, link → nincs fogalomkártya', show(c));

console.log('Felsorolások');
c = P('A fotoszintézis feltételei:\n- szén-dioxid\n- víz\n- fény\n- klorofill\n\nA Naprendszer kőzetbolygói: Merkúr, Vénusz, Föld és Mars.\nA honfoglaló törzsek közül néhány:\n1. Megyer\n2. Nyék\n3. Kürt-Gyarmat');
const l1 = find(c, 'list', /fotoszintézis feltételei/)[0];
ok(l1 && l1.q === 'Sorold fel: A fotoszintézis feltételei! (4 elem)' && l1.a === 'szén-dioxid, víz, fény és klorofill', 'fejléc + gondolatjeles pontok → „Sorold fel… (4 elem)”', show(c));
const l2 = find(c, 'list', /kőzetbolygói/)[0];
ok(l2 && l2.a === 'Merkúr, Vénusz, Föld és Mars', 'egysoros „X: a, b, c és d” felsorolás', show(c));
ok(find(c, 'list', /honfoglaló/).length === 1 && find(c, 'list', /honfoglaló/)[0].a === 'Megyer, Nyék és Kürt-Gyarmat', 'számozott (1. 2. 3.) pontok');
ok(!c.some(x => x.type === 'def' && /kőzetbolygói/.test(x.q)), 'a felsorolás nem lesz egyúttal fogalomkártya is');
ok(c.filter(x => x.type === 'list').every(x => x.wrong.length === 3 && x.wrong.indexOf(x.a) < 0), 'felsoroláshoz 3 rossz válasz (másik lista / hiányos változat)', show(c));
const l3 = P('A szív részei:\n- pitvar: a vért fogadja\n- kamra: a vért kipumpálja');
ok(find(l3, 'list', /szív részei/)[0] && find(l3, 'list', /szív részei/)[0].a === 'pitvar és kamra', 'a „fogalom: magyarázat” pontokból a fogalmak kerülnek a listába', show(l3));
ok(find(l3, 'def', /\*\*pitvar\*\*/).length === 1 && find(l3, 'def', /\*\*kamra\*\*/).length === 1, '…és a pontokból fogalomkártyák is lesznek');

console.log('Számok és évszámok → kitöltős kártya');
c = P('A mohácsi csata 1526-ban zajlott. Az 1848. március 15-i forradalom Pesten tört ki.\nA víz 100 °C-on forr tengerszinten.\nA Föld légkörének kb. 21%-a oxigén.');
const y1 = find(c, 'num', /mohácsi/)[0];
ok(y1 && y1.q === 'Egészítsd ki: „A mohácsi csata _____-ban zajlott.”' && y1.a === '1526', 'évszám kihagyása a mondatból', show(c));
ok(y1 && y1.wrong.length === 3 && y1.wrong.every(w => /^\d{4}$/.test(w) && w !== '1526'), 'évszámnál 3 eltérő, hihető rossz évszám', y1 && y1.wrong.join(','));
ok(find(c, 'num', /_____\. március 15/).length === 1, 'mondatokra bontás: „1848. március” nem vágja ketté a mondatot', show(c));
ok(find(c, 'num', /_____ °C-on/).length === 1 && find(c, 'num', /°C/)[0].a === '100', 'mértékegységes szám (100 °C)');
ok(find(c, 'num', /_____%-a/).length === 1 && find(c, 'num', /%/)[0].a === '21', 'százalék; a „kb.” rövidítés után nincs mondathatár', show(c));

console.log('**Kiemelések** → kitöltős kártya');
c = P('A sejtlégzés során a sejtek **oxigén** segítségével bontják le a **szőlőcukrot**.\nA **mitokondrium** a sejt energiaközpontja.');
const k1 = c.filter(x => x.type === 'cloze');
ok(k1.length === 3, '3 kiemelés → 3 kitöltős kártya', show(c));
ok(k1[0].q === 'Egészítsd ki: „A sejtlégzés során a sejtek _____ segítségével bontják le a szőlőcukrot.”' && k1[0].a === 'oxigén', 'egyszerre csak egy kiemelés hiányzik, a másik sima szöveg');
ok(k1.every(x => x.wrong.length === 2 && x.wrong.indexOf(x.a) < 0), 'rossz válaszok a többi kiemelésből');

console.log('Fordított kártyák, átalakítás pakliba, vegyes jegyzet');
c = P('Klorofill: zöld színanyag\nSztóma: gázcserenyílás a levélen\nXilém: vízszállító edénynyaláb', { reverse: true });
ok(c.filter(x => x.type === 'rev').length === 3 && /Melyik fogalomra illik ez a meghatározás\? „Zöld színanyag”/.test(c.filter(x => x.type === 'rev')[0].q), 'reverse: meghatározásból a fogalom', show(c));
const it = S.jkToItem(c[0]);
ok(it && it.options.length === 3 && it.answer === 0 && it.options[0] === 'Zöld színanyag' && /A jegyzetedből/.test(it.explain), 'S.jkToItem → a js/sajat.js pakliformátuma ({ q, options, answer, explain })');
ok(S.jkToItem({ q: 'Kérdés?', a: 'Válasz', wrong: [] }) === null, 'rossz válasz nélküli kártya nem kerül a pakliba');
ok(S.jkToItem({ q: 'Kérdés?', a: 'Válasz', wrong: ['válasz', 'Más'] }).options.length === 2, 'a helyessel egyező „rossz” válasz kiszűrve');
const big = fs.readFileSync(__filename, 'utf8').slice(0, 0) + 'Biológia jegyzet\n\nA sejt az élőlények legkisebb önálló egysége.\nSejtmag: a sejt irányítóközpontja, itt van a DNS.\nA növényi sejt részei:\n- sejtfal\n- sejthártya\n- sejtmag\n- zöld színtest\n- vakuólum\nA sejtelméletet 1839-ben fogalmazta meg Schleiden és Schwann.\nA **riboszóma** fehérjéket állít elő.\nAz enzimek biológiai katalizátorok.';
c = P(big);
ok(c.length >= 5 && ['def', 'list', 'num', 'cloze'].every(t => c.some(x => x.type === t)), 'vegyes jegyzet: mind a 4 kártyatípus előfordul (' + c.length + ' kártya)', show(c));
ok(P('').length === 0 && P('   \n\n').length === 0, 'üres szöveg → nincs kártya');
ok(P('Klorofill: zöld\nKlorofill: zöld').filter(x => x.type === 'def').length === 1, 'ismétlődő sor csak egyszer');
ok(P(Array(400).fill(0).map((_, i) => 'Fogalom' + i + ': a(z) ' + i + '. magyarázat szövege').join('\n')).length <= 300, 'legfeljebb 300 kártya');

console.log('\n' + (n - fails) + ' / ' + n + ' teszt sikeres.');
if (fails) process.exit(1);
