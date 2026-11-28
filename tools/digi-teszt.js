#!/usr/bin/env node
/* A Digitális készségek táblázat-gyakorlójának képletértelmező-tesztjei (js/digi-widgets.js → STUDIE.digiKeplet),
 * a táblázatfeladatok ellenőrzője (STUDIE.digiCheckTask) és a jelszómérő (STUDIE.digiJelszo).
 * Használat:  node tools/digi-teszt.js      (hiba esetén 1-es kilépési kóddal áll le) */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const ctx = { console, setTimeout, clearTimeout };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['js/core.js', 'js/digi-widgets.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const S = ctx.STUDIE, K = S.digiKeplet;

let fails = 0, n = 0;
function ok(cond, name, info) {
  n++;
  if (cond) console.log('  ✔ ' + name);
  else { fails++; console.log('  ✘ ' + name + (info ? '  →  ' + info : '')); }
}
function sheet(data) { return new K.Sheet(6, 12).load(data || {}); }
/* képlet kiértékelése egy adott táblán, a megjelenített szöveggel összehasonlítva */
function eq(data, formula, expected) {
  const s = sheet(data); s.set('F12', formula);
  const got = K.show(s.value('F12'));
  ok(got === expected, formula + ' = ' + expected, 'kapott: ' + got);
}
const D = { A1: '10', A2: '20', A3: '30', A4: '', A5: 'szöveg', B1: '2,5', B2: '-4', B3: '0', C1: 'alma', C2: 'Alma', C3: 'körte' };

console.log('Alapműveletek, sorrend, tizedesvessző');
eq(D, '=A1+A2', '30');
eq(D, '=A1+A2*A3', '610');
eq(D, '=(A1+A2)*A3', '900');
eq(D, '=A3/A1-1', '2');
eq(D, '=2^3^2', '64');           /* Excel: balról jobbra */
eq(D, '=-2^2', '4');             /* Excel: az előjel erősebb a hatványnál */
eq(D, '=B1*2', '5');
eq(D, '=1,5+1,5', '3');
eq(D, '=0,1+0,2', '0,3');        /* nincs lebegőpontos zaj */
eq(D, '=10/4', '2,5');
eq(D, '=50%*A2', '10');
eq(D, '=A4+5', '5');             /* üres cella = 0 */
eq(D, '=A1/B3', '#ZÉRÓOSZTÓ!');
eq(D, '=A5+1', '#ÉRTÉK!');
eq(D, '=A1&" Ft"', '10 Ft');
eq(D, '=  a1 + b2 ', '6');       /* kisbetű, szóközök */

console.log('SZUM, ÁTLAG, MAX, MIN, DARAB, DARAB2');
eq(D, '=SZUM(A1:A5)', '60');
eq(D, '=SZUM(A1:A3;B1:B3)', '58,5');
eq(D, '=SZUM(A1;A2;5)', '35');
eq(D, '=szum(a1:a3)', '60');
eq(D, '=SUM(A1:A3)', '60');      /* angol név is elfogadott */
eq(D, '=ÁTLAG(A1:A5)', '20');    /* az üres és a szöveges cellát kihagyja */
eq(D, '=ATLAG(A1:A3)', '20');
eq(D, '=ÁTLAG(A4:A5)', '#ZÉRÓOSZTÓ!');
eq(D, '=MAX(A1:B3)', '30');
eq(D, '=MIN(A1:B3)', '-4');
eq(D, '=MAX(A4:A5)', '0');
eq(D, '=DARAB(A1:A5)', '3');
eq(D, '=DARAB2(A1:A5)', '4');
eq(D, '=SZUM(B3:B1)', '-1,5');   /* fordított tartomány */
eq(D, '=SZUM(A1:A3)/DARAB(A1:A3)', '20');
eq(D, '=KEREKÍTÉS(2,675;2)', '2,68');
eq(D, '=KEREKÍTÉS(ÁTLAG(A1;B1);0)', '6');
eq(D, '=KEREKÍTÉS(-2,5;0)', '-3');
eq(D, '=KEREKÍTÉS(1234;-2)', '1200');

console.log('HA, összehasonlítás, logikai függvények');
eq(D, '=HA(A1>5;"sok";"kevés")', 'sok');
eq(D, '=HA(A1>=10;1;0)', '1');
eq(D, '=HA(A1<10;1;0)', '0');
eq(D, '=HA(A1<>10;"más";"ugyanaz")', 'ugyanaz');
eq(D, '=HA(C1=C2;"egyezik";"nem")', 'egyezik');   /* kis- és nagybetű mindegy */
eq(D, '=HA(A1>5;"igen")', 'igen');
eq(D, '=HA(A1>50;"igen")', 'HAMIS');
eq(D, '=HA(B3;"nem nulla";"nulla")', 'nulla');
eq(D, '=HA(SZUM(A1:A3)>50;A1*2;A1/2)', '20');
eq(D, '=A1>A2', 'HAMIS');
eq(D, '=ÉS(A1>5;A2>5)', 'IGAZ');
eq(D, '=VAGY(A1>50;A2>50)', 'HAMIS');
eq(D, '=IF(A1>5,"ok","no")', 'ok');                /* vesszővel is elfogadjuk */

console.log('DARABTELI, SZUMHA');
eq(D, '=DARABTELI(A1:A5;">15")', '2');
eq(D, '=DARABTELI(A1:A5;10)', '1');
eq(D, '=DARABTELI(C1:C3;"alma")', '2');
eq(D, '=DARABTELI(C1:C3;"<>alma")', '1');
eq(D, '=DARABTELI(A1:B3;"<=0")', '2');
eq(D, '=SZUMHA(A1:A5;">15")', '50');
eq(D, '=SZUMHA(C1:C3;"alma";A1:A3)', '30');

console.log('Hibák');
eq(D, '=SZUMMA(A1:A3)', '#NÉV?');
eq(D, '=SZUM(A1:A3', '#ÉRTÉK!');
eq(D, '=A1+', '#ÉRTÉK!');
eq(D, '=xyz', '#NÉV?');
eq(D, '=A1:A3', '#ÉRTÉK!');
eq(D, '=#HIV!+1', '#HIV!');
eq(D, '="szöveg', '#ÉRTÉK!');
{
  const s = sheet({ A1: '=B1+1', B1: '=A1*2' });
  ok(K.show(s.value('A1')) === '#KÖR!', 'körkörös hivatkozás felismerése', K.show(s.value('A1')));
  const s2 = sheet({ A1: '=A1+1' });
  ok(K.show(s2.value('A1')) === '#KÖR!', 'önmagára hivatkozó cella');
}

console.log('Láncolt képletek, újraszámolás');
{
  const s = sheet({ A1: '5', A2: '=A1*2', A3: '=A2+A1', A4: '=SZUM(A1:A3)' });
  ok(K.show(s.value('A4')) === '30', 'láncolt képletek: 5+10+15 = 30', K.show(s.value('A4')));
  s.set('A1', '10');
  ok(K.show(s.value('A4')) === '60', 'a forrás átírása után újraszámol (60)', K.show(s.value('A4')));
}

console.log('Nyers bevitel értelmezése');
ok(K.literal('12 500') === 12500, '„12 500” → 12500 (ezres szóköz)');
ok(K.literal('3,75') === 3.75, '„3,75” → 3,75');
ok(K.literal('27%') === 0.27, '„27%” → 0,27');
ok(K.literal('alma') === 'alma', 'szöveg marad szöveg');
ok(K.literal('') === null, 'üres → üres');

console.log('Másolás lefelé (relatív és abszolút hivatkozás)');
const sh = (f, dr, dc) => K.shift(f, dr, dc || 0);
ok(sh('=B2*C2', 1) === '=B3*C3', '=B2*C2 egy sorral lejjebb → =B3*C3', sh('=B2*C2', 1));
ok(sh('=B2*$E$1', 3) === '=B5*$E$1', '=B2*$E$1 → =B5*$E$1 (a $E$1 rögzített)', sh('=B2*$E$1', 3));
ok(sh('=B2*E$1', 2, 1) === '=C4*F$1', 'vegyes hivatkozás: E$1 oszlopa mozog, sora nem', sh('=B2*E$1', 2, 1));
ok(sh('=$B2+B$2', 2, 2) === '=$B4+D$2', '$B2 és B$2 másolása', sh('=$B2+B$2', 2, 2));
ok(sh('=SZUM(A1:A5)', 1) === '=SZUM(A2:A6)', 'tartomány is csúszik', sh('=SZUM(A1:A5)', 1));
ok(sh('=DARAB2(B2:B3)', 1) === '=DARAB2(B3:B4)', 'a DARAB2 függvénynév nem csúszik el', sh('=DARAB2(B2:B3)', 1));
ok(sh('=HA(B2>=50;"B2 jó";"nem")', 1) === '=HA(B3>=50;"B2 jó";"nem")', 'idézőjeles szöveg nem változik', sh('=HA(B2>=50;"B2 jó";"nem")', 1));
ok(sh('=A1', -1) === '=#HIV!', 'a táblán kívülre csúszó hivatkozás → #HIV!', sh('=A1', -1));
ok(sh('alma', 3) === 'alma', 'nem képlet → változatlan');
{
  const s = sheet({ E1: '27%', B2: '1000', B3: '2000' });
  s.set('C2', '=B2*$E$1'); s.set('C3', K.shift('=B2*$E$1', 1, 0));
  ok(K.show(s.value('C3')) === '540', 'lemásolt ÁFA-képlet: 2000 × 27% = 540', K.show(s.value('C3')));
  s.set('D2', '=B2*E1'); s.set('D3', K.shift('=B2*E1', 1, 0));
  ok(K.show(s.value('D3')) === '0', '$ nélkül lemásolva elcsúszik (E2 üres → 0)', K.show(s.value('D3')));
}

console.log('Táblázatfeladatok: a mintamegoldás mindegyikre helyes, a hibás és a „beírt szám” nem');
ok(S.digiTasks.length >= 10, 'legalább 10 feladat (' + S.digiTasks.length + ')');
S.digiTasks.forEach(t => {
  const user = Object.assign({}, t.data, t.targets);
  const r = S.digiCheckTask(t, user);
  ok(r.ok, t.id + ': mintamegoldás elfogadva', JSON.stringify(r));
  /* a végeredményt számként beírva nem fogadhatja el */
  const s = new K.Sheet(t.cols, t.rows).load(user), hard = Object.assign({}, t.data);
  Object.keys(t.targets).forEach(id => { const v = s.value(id); hard[id] = typeof v === 'number' ? '=' + K.show(v).replace(',', ',') : '="' + K.show(v) + '"'; });
  const r2 = S.digiCheckTask(t, hard);
  ok(!r2.ok, t.id + ': „=végeredmény” beírása elutasítva');
  const empty = S.digiCheckTask(t, Object.assign({}, t.data));
  ok(!empty.ok, t.id + ': üres megoldás elutasítva');
});
{
  const t = S.digiTasks.find(x => x.id === 'abszolut');
  const user = Object.assign({}, t.data);
  Object.keys(t.targets).forEach((id, i) => { user[id] = K.shift('=B2*E1', i, 0); });
  ok(!S.digiCheckTask(t, user).ok, 'abszolut: $ nélküli, lemásolt képlet elutasítva');
  const t2 = S.digiTasks.find(x => x.id === 'szum');
  const alt = Object.assign({}, t2.data, { B8: '=B2+B3+B4+B5+B6+B7' });
  const r = S.digiCheckTask(t2, alt);
  ok(r.ok && r.msgs.length === 1, 'szum: összeadással is jó, de tanácsot ad a SZUM-ra');
}

console.log('Jelszómérő');
const J = S.digiJelszo;
const bits = p => J.analyse(p, '').bits;
ok(bits('123456') <= 10, '„123456” nagyon gyenge');
ok(bits('jelszo') <= 10, '„jelszo” nagyon gyenge');
ok(bits('Jelsz0!') <= 10, '„Jelsz0!” (átírt gyakori jelszó) is gyenge');
ok(bits('aaaaaaaaaaaa') < 28, 'ismétlődő karakter gyenge');
ok(bits('lila-zsiráf-kávét-főz-hétfőn') >= 50, 'öt szavas jelmondat erős', bits('lila-zsiráf-kávét-főz-hétfőn'));
ok(bits('Tr7#qL9!xZ2@pW') >= 80, 'hosszú, véletlen jelszó nagyon erős', bits('Tr7#qL9!xZ2@pW'));
ok(J.analyse('Bodri2015', 'Bodri').bits < bits('Bodri2015') || bits('Bodri2015') < 28, 'a megadott személyes szó gyengít');
ok(J.crackTime(0) === 'kevesebb mint 1 másodperc', 'feltörési idő szövege');
ok(/év/.test(J.crackTime(80)), '80 bit → években mérhető');

console.log('Adathalász-kvíz');
ok(S.digiPhish.length >= 12, 'legalább 12 helyzet (' + S.digiPhish.length + ')');
ok(S.digiPhish.every(m => typeof m.fake === 'boolean' && m.why && m.why.length >= 2), 'minden helyzetnek van megoldása és magyarázata');

console.log('\n' + (n - fails) + ' / ' + n + ' teszt sikeres.');
if (fails) { console.log('✘ ' + fails + ' hiba.'); process.exit(1); }
console.log('✔ Minden teszt sikeres.');
