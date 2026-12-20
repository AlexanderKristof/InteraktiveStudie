/* Egyetem: Diszkrét matematika (BSc) – szakszótár. */
(function () {
  var T = 'class="svg-text"', M = 'class="svg-muted"';
  var BLUE = '#2f7bf6', RED = '#e5484d', GREEN = '#2f9e6a', ORANGE = '#f08c2e', PURPLE = '#7c5cd6';

  /* ---------- rajzsegédek ---------- */
  function r1(v) { return Math.round(v * 10) / 10; }
  function txt(x, y, s, cls, size, anchor, extra) {
    return '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + (size || 12) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + ' ' + (extra && /fill=/.test(extra) ? 'style="font-family:var(--font)"' : (cls || T)) + (extra ? ' ' + extra : '') + '>' + s + '</text>';
  }
  /* körcsúcs: kitöltött (szín) vagy üres (felület) */
  function vtx(x, y, label, col, r) {
    r = r || 15;
    return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r + '" fill="' + (col || 'var(--surface)') + '" stroke="' + (col ? col : 'var(--fg-2)') + '" stroke-width="2"/>' +
      txt(x, y + 4.5, label, T, 13, 'middle', col ? 'fill="#fff" font-weight="700"' : 'font-weight="700"');
  }
  function edge(x1, y1, x2, y2, col, w, dash) {
    return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + (col || 'var(--fg-2)') + '" stroke-width="' + (w || 1.8) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
  }

  /* ---------- 1. Hasse-diagram: 12 osztói az oszthatóság szerint ---------- */
  var hP = { 1: [170, 212], 2: [110, 152], 3: [230, 152], 4: [70, 92], 6: [190, 92], 12: [130, 32] };
  var hasseSvg = '<svg viewBox="0 0 560 240">';
  [[1, 2], [1, 3], [2, 4], [2, 6], [3, 6], [4, 12], [6, 12]].forEach(function (e) {
    hasseSvg += edge(hP[e[0]][0], hP[e[0]][1], hP[e[1]][0], hP[e[1]][1]);
  });
  [1, 2, 3, 4, 6, 12].forEach(function (k) {
    hasseSvg += vtx(hP[k][0], hP[k][1], String(k), k === 4 || k === 6 ? ORANGE : (k === 1 || k === 12 ? PURPLE : null));
  });
  hasseSvg += txt(300, 40, 'x ≼ y  ⟺  x | y   (12 osztói)', T, 14, null, 'font-weight="700"') +
    txt(300, 72, 'Csak a „szomszédos” (fedési) párokat', M, 12) + txt(300, 90, 'kötjük össze; a többi reláció a', M, 12) +
    txt(300, 108, 'felfelé haladó utakból olvasható le (2 | 12).', M, 12) +
    txt(300, 142, '4 és 6 nem összehasonlítható:', T, 13, null, 'fill="' + ORANGE + '" font-weight="700"') +
    txt(300, 160, '4 ∤ 6 és 6 ∤ 4 → nem teljes rendezés.', M, 12) +
    txt(300, 192, 'Legkisebb elem: 1, legnagyobb: 12.', T, 13, null, 'fill="' + PURPLE + '" font-weight="700"') + '</svg>';

  /* ---------- 2. Venn-diagram: 1…100 közül 2-vel, 3-mal vagy 5-tel osztható ---------- */
  var reg = {};
  for (var vn = 1; vn <= 100; vn++) {
    var key = (vn % 2 === 0 ? 'a' : '') + (vn % 3 === 0 ? 'b' : '') + (vn % 5 === 0 ? 'c' : '');
    if (key) reg[key] = (reg[key] || 0) + 1;
  }
  var vennSvg = '<svg viewBox="0 0 560 250">' +
    '<circle cx="150" cy="100" r="72" fill="' + BLUE + '" fill-opacity=".16" stroke="' + BLUE + '" stroke-width="2"/>' +
    '<circle cx="232" cy="100" r="72" fill="' + ORANGE + '" fill-opacity=".16" stroke="' + ORANGE + '" stroke-width="2"/>' +
    '<circle cx="191" cy="166" r="72" fill="' + GREEN + '" fill-opacity=".16" stroke="' + GREEN + '" stroke-width="2"/>' +
    txt(92, 30, 'A: 2 | n', T, 13, 'middle', 'fill="' + BLUE + '" font-weight="700"') +
    txt(292, 30, 'B: 3 | n', T, 13, 'middle', 'fill="' + ORANGE + '" font-weight="700"') +
    txt(191, 246, 'C: 5 | n', T, 13, 'middle', 'fill="' + GREEN + '" font-weight="700"') +
    txt(118, 88, reg.a, T, 14, 'middle') + txt(264, 88, reg.b, T, 14, 'middle') + txt(191, 205, reg.c, T, 14, 'middle') +
    txt(191, 78, reg.ab, T, 14, 'middle') + txt(150, 152, reg.ac, T, 14, 'middle') + txt(232, 152, reg.bc, T, 14, 'middle') +
    txt(191, 126, reg.abc, T, 14, 'middle', 'font-weight="700"') +
    txt(330, 70, '|A| + |B| + |C| = 50 + 33 + 20', T, 12) +
    txt(330, 92, '− |A∩B| − |A∩C| − |B∩C|', T, 12) + txt(330, 110, '   = − 16 − 10 − 6', M, 12) +
    txt(330, 132, '+ |A∩B∩C| = + 3', T, 12) +
    txt(330, 162, '|A ∪ B ∪ C| = 74', T, 15, null, 'font-weight="700"') +
    txt(330, 190, 'A számok a tartományok elemszámai;', M, 11) + txt(330, 206, 'összegük is ' + (reg.a + reg.b + reg.c + reg.ab + reg.ac + reg.bc + reg.abc) + '.', M, 11) + '</svg>';

  /* ---------- 3. Pascal-háromszög ---------- */
  var pasSvg = '<svg viewBox="0 0 560 250">', row = [1];
  for (var pn = 0; pn <= 6; pn++) {
    if (pn > 0) { var nr = [1]; for (var pk = 1; pk < pn; pk++) nr.push(row[pk - 1] + row[pk]); nr.push(1); row = nr; }
    var sum = 0;
    for (var pj = 0; pj <= pn; pj++) {
      var px = 250 + (pj - pn / 2) * 50, py = 24 + pn * 32, hot = (pn === 3 && (pj === 1 || pj === 2)), res = (pn === 4 && pj === 2);
      sum += row[pj];
      pasSvg += '<rect x="' + r1(px - 20) + '" y="' + r1(py - 13) + '" width="40" height="24" rx="5" fill="' + (res ? GREEN : (hot ? BLUE : 'var(--surface)')) + '" fill-opacity="' + (res || hot ? '.85' : '1') + '" stroke="var(--fg-2)" stroke-width="1.2"/>' +
        txt(px, py + 4, String(row[pj]), T, 13, 'middle', res || hot ? 'fill="#fff" font-weight="700"' : 'font-weight="700"');
    }
    pasSvg += txt(30, 24 + pn * 32 + 4, 'n = ' + pn, M, 11) + txt(470, 24 + pn * 32 + 4, 'Σ = ' + sum + ' = 2' + ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶'][pn], M, 11);
  }
  pasSvg += txt(250, 246, 'C(4, 2) = C(3, 1) + C(3, 2):  6 = 3 + 3', T, 12, 'middle', 'fill="' + GREEN + '" font-weight="700"') + '</svg>';

  /* ---------- 4. „A kis ház”: Euler-vonal ---------- */
  var HP = { A: [130, 205], B: [270, 205], C: [270, 105], D: [130, 105], E: [200, 38] };
  var trail = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['A', 'D'], ['D', 'C'], ['C', 'E'], ['E', 'D'], ['D', 'B']];
  var houseSvg = '<svg viewBox="0 0 560 240">';
  trail.forEach(function (e, i) {
    var p = HP[e[0]], q = HP[e[1]], t = (e[0] + e[1] === 'CA' || e[0] + e[1] === 'DB') ? 0.3 : 0.5;
    var lx = p[0] + (q[0] - p[0]) * t, ly = p[1] + (q[1] - p[1]) * t;
    houseSvg += edge(p[0], p[1], q[0], q[1], i < 4 ? BLUE : PURPLE, 2.4);
    houseSvg += '<circle cx="' + r1(lx) + '" cy="' + r1(ly) + '" r="9" fill="var(--surface)" stroke="' + (i < 4 ? BLUE : PURPLE) + '" stroke-width="1.5"/>' + txt(lx, ly + 4, String(i + 1), T, 11, 'middle', 'font-weight="700"');
  });
  ['A', 'B', 'C', 'D', 'E'].forEach(function (k) { houseSvg += vtx(HP[k][0], HP[k][1], k, k === 'A' || k === 'B' ? RED : null, 14); });
  houseSvg += txt(330, 50, 'Fokszámok: A 3, B 3, C 4, D 4, E 2', T, 13, null, 'font-weight="700"') +
    txt(330, 78, 'Pontosan két páratlan fokú csúcs (piros):', M, 12) +
    txt(330, 96, 'van Euler-vonal, de csak A és B között.', M, 12) +
    txt(330, 128, 'Egy lehetséges bejárás (a számok sorrendje):', M, 12) +
    txt(330, 148, 'A–B–C–A–D–C–E–D–B', T, 14, null, 'font-weight="700"') +
    txt(330, 180, 'Zárt Euler-vonal (Euler-kör) nincs,', T, 12, null, 'fill="' + RED + '"') +
    txt(330, 198, 'mert van páratlan fokú csúcs.', T, 12, null, 'fill="' + RED + '"') + '</svg>';

  /* ---------- 5. K₅ és K₃,₃ ---------- */
  var k5 = [];
  for (var ki = 0; ki < 5; ki++) { var ang = -Math.PI / 2 + ki * 2 * Math.PI / 5; k5.push([140 + 78 * Math.cos(ang), 112 + 78 * Math.sin(ang)]); }
  var kurSvg = '<svg viewBox="0 0 560 245">';
  for (var ka = 0; ka < 5; ka++) for (var kb = ka + 1; kb < 5; kb++) kurSvg += edge(k5[ka][0], k5[ka][1], k5[kb][0], k5[kb][1], RED, 1.8);
  k5.forEach(function (p, i) { kurSvg += vtx(p[0], p[1], String(i + 1), null, 12); });
  var top3 = [[340, 50], [420, 50], [500, 50]], bot3 = [[340, 175], [420, 175], [500, 175]];
  top3.forEach(function (p) { bot3.forEach(function (q) { kurSvg += edge(p[0], p[1], q[0], q[1], BLUE, 1.8); }); });
  top3.forEach(function (p, i) { kurSvg += vtx(p[0], p[1], ['a', 'b', 'c'][i], ORANGE, 12); });
  bot3.forEach(function (p, i) { kurSvg += vtx(p[0], p[1], ['x', 'y', 'z'][i], GREEN, 12); });
  kurSvg += txt(140, 216, 'K₅: v = 5, e = 10 > 3v − 6 = 9', T, 12, 'middle', 'font-weight="700"') +
    txt(420, 216, 'K₃,₃: v = 6, e = 9 > 2v − 4 = 8', T, 12, 'middle', 'font-weight="700"') +
    txt(280, 238, 'Egyik sem rajzolható le a síkba élkeresztezés nélkül.', M, 11, 'middle') + '</svg>';

  /* ---------- 6. Párosítás és lefogó ponthalmaz (Kőnig-tétel) ---------- */
  var mA = [[110, 40], [110, 95], [110, 150], [110, 205]], mB = [[300, 40], [300, 95], [300, 150], [300, 205]];
  var mE = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [2, 0, 0], [3, 2, 1], [3, 3, 0]]; // [a, b, párosításban?]
  var matchSvg = '<svg viewBox="0 0 560 240">';
  mE.forEach(function (e) { matchSvg += edge(mA[e[0]][0], mA[e[0]][1], mB[e[1]][0], mB[e[1]][1], e[2] ? GREEN : 'var(--fg-2)', e[2] ? 4 : 1.6, e[2] ? null : '5 4'); });
  mA.forEach(function (p, i) { matchSvg += vtx(p[0], p[1], 'a' + ['₁', '₂', '₃', '₄'][i], i === 0 || i === 3 ? RED : null, 15); });
  mB.forEach(function (p, i) { matchSvg += vtx(p[0], p[1], 'b' + ['₁', '₂', '₃', '₄'][i], i === 0 ? RED : null, 15); });
  matchSvg += txt(345, 52, 'zöld: maximális párosítás, ν = 3', T, 12, null, 'fill="' + GREEN + '" font-weight="700"') +
    txt(345, 80, 'piros csúcsok: minimális lefogó', T, 12, null, 'fill="' + RED + '" font-weight="700"') +
    txt(345, 97, 'ponthalmaz {a₁, a₄, b₁}, τ = 3', T, 12, null, 'fill="' + RED + '" font-weight="700"') +
    txt(345, 130, 'Kőnig: páros gráfban ν = τ.', T, 13, null, 'font-weight="700"') +
    txt(345, 162, 'Hall-feltétel sérül: X = {a₂, a₃},', M, 12) +
    txt(345, 180, 'N(X) = {b₁}, |N(X)| = 1 < 2 = |X|,', M, 12) +
    txt(345, 198, 'ezért A nem párosítható teljesen.', M, 12) + '</svg>';

  /* ---------- 7. Címkézett fa és Prüfer-kódja ---------- */
  var tP = { 1: [80, 45], 2: [55, 135], 3: [95, 210], 4: [165, 128], 5: [250, 128], 6: [330, 128] };
  var pruSvg = '<svg viewBox="0 0 560 240">';
  [[1, 4], [2, 4], [3, 4], [4, 5], [5, 6]].forEach(function (e) { pruSvg += edge(tP[e[0]][0], tP[e[0]][1], tP[e[1]][0], tP[e[1]][1], 'var(--fg-2)', 2.2); });
  [1, 2, 3, 4, 5, 6].forEach(function (k) { pruSvg += vtx(tP[k][0], tP[k][1], String(k), k === 4 || k === 5 ? PURPLE : null, 15); });
  pruSvg += txt(375, 40, 'Mindig a legkisebb levelet töröljük,', M, 12) + txt(375, 56, 'és felírjuk a szomszédját:', M, 12) +
    txt(375, 84, '1. levél 1 → 4', T, 12) + txt(375, 104, '2. levél 2 → 4', T, 12) + txt(375, 124, '3. levél 3 → 4', T, 12) + txt(375, 144, '4. levél 4 → 5', T, 12) +
    txt(375, 164, '(maradt az 5–6 él: vége)', M, 11) +
    txt(375, 196, 'Prüfer-kód: (4, 4, 4, 5)', T, 14, null, 'fill="' + PURPLE + '" font-weight="700"') +
    txt(375, 218, 'n − 2 = 4 hosszú sorozat', M, 11) + '</svg>';

  STUDIE.addCourse({
    id: 'diszkret-matek',
    field: 'termtud',
    title: 'Diszkrét matematika',
    icon: '∴',
    color: '#d6336c',
    level: 'BSc 1. félév (informatikus, mérnök)',
    description: 'Logika és bizonyítási módszerek, halmazok és relációk, kombinatorika, rekurziók, számelmélet, gráfelmélet és Boole-algebra – pontos tételfeltételekkel, ellenpéldákkal és ellenőrzött számpéldákkal.',
    intro: 'A diszkrét matematika a **megszámlálható, „darabos”** objektumok matematikája: egész számok, véges halmazok, gráfok, logikai értékek. Ez az informatika matematikai alapja: a **bizonyítási módszerekkel** (indukció, indirekt bizonyítás) igazoljuk az algoritmusok helyességét, a **kombinatorikával** számoljuk a lépésszámot, a **számelmélet** a nyilvános kulcsú titkosítás (RSA) alapja, a **gráfok** pedig hálózatokat, függőségeket és útvonalakat írnak le.\n\nEgy tétel mindig **feltételekkel együtt** igaz: ezért minden tételnél külön kiemeljük a feltételeket, és ahol egy feltétel elhagyása hamissá teszi az állítást, ellenpéldát is adunk. A kurzusra épül az [[#/egyetem/algoritmusok|algoritmusok]], a [[#/egyetem/digitalis-technika|digitális technika]] és a [[#/egyetem/msc-kripto|kriptográfia]] anyaga.',
    topics: [
      { id: 'logika', title: 'Logika és bizonyítási módszerek' },
      { id: 'halmaz', title: 'Halmazok, relációk, függvények' },
      { id: 'kombinatorika', title: 'Kombinatorika' },
      { id: 'rekurzio', title: 'Rekurziók és generátorfüggvények' },
      { id: 'szamelmelet', title: 'Számelmélet' },
      { id: 'graf', title: 'Gráfelmélet' },
      { id: 'boole', title: 'Boole-algebra' }
    ],
    formulas: [
      {
        id: 'de-morgan-f', title: 'De Morgan-azonosságok', en: 'De Morgan\'s laws',
        parts: [{ t: '¬(p ∧ q)', d: 'Az „p és q” állítás tagadása' }, { t: '≡' },
          { t: '¬p ∨ ¬q', d: 'Legalább az egyik tagja hamis', more: 'Párja: ¬(p ∨ q) ≡ ¬p ∧ ¬q.' }],
        text: 'Tagadáskor az „és” „vagy”-ra, a „vagy” „és”-re cserélődik, és minden tag tagadódik. Ugyanez igaz halmazokra (komplementer, metszet, unió) és Boole-algebrában is. Kvantorokra: `¬∀x P(x) ≡ ∃x ¬P(x)`, `¬∃x P(x) ≡ ∀x ¬P(x)`.',
        example: '„Nem igaz, hogy esik és fúj” ≡ „nem esik, vagy nem fúj”. Igazságtáblával: a négy sorból (p, q) = (1, 1)-ben mindkét oldal 0, a másik háromban mindkettő 1.'
      },
      {
        id: 'kombinacio-f', title: 'Binomiális együttható (kombinációk száma)', en: 'binomial coefficient',
        parts: [{ t: 'C(n, k)', d: 'Az n elemű halmaz k elemű részhalmazainak száma; olvasd: „n alatt a k”', more: 'Feltétel: n, k egész, 0 ≤ k ≤ n. Ha k > n, az érték 0 (nincs ilyen részhalmaz).' }, { t: '=' },
          { t: 'n!', d: 'n faktoriális: 1·2·…·n, az n elem összes sorrendje', more: '0! = 1' }, { t: '/' },
          { t: '(k! · (n − k)!)', d: 'A kiválasztott k elem és a ki nem választott n − k elem sorrendjei – ezek nem számítanak' }],
        text: 'Szimmetria: `C(n, k) = C(n, n − k)`. Számoláshoz kényelmesebb a `C(n, k) = n·(n − 1)·…·(n − k + 1) / k!` alak (k tényező a számlálóban).',
        example: 'Ötöslottó: `C(90, 5) = 90·89·88·87·86 / 120 = 43 949 268` különböző szelvény.'
      },
      {
        id: 'binom-f', title: 'Binomiális tétel', en: 'binomial theorem',
        parts: [{ t: '(a + b)^n', d: 'Kéttagú összeg n-edik hatványa', more: 'Feltétel: n ≥ 0 egész, és ab = ba (a szorzás felcserélhető).' }, { t: '=' },
          { t: 'Σ_{k=0}^{n}', d: 'Összeg k = 0, 1, …, n-re: n + 1 tag' },
          { t: 'C(n, k)', d: 'Binomiális együttható: hányféleképpen választható ki az n tényezőből az a k darab, ahonnan b-t veszünk' }, { t: '·' },
          { t: 'a^{n−k} b^k', d: 'A tag: n − k tényezőből a-t, k tényezőből b-t választottunk' }],
        text: 'Nem felcserélhető tényezőkre (pl. mátrixok) hamis: `(A + B)² = A² + AB + BA + B²`, ami csak AB = BA esetén egyenlő `A² + 2AB + B²`-tel. Negatív vagy tört kitevőre végtelen sor (Newton-féle binomiális sor) lép a helyébe, |b/a| < 1 feltétellel.',
        example: '`(x + 2)⁴ = x⁴ + 8x³ + 24x² + 32x + 16`. Az x³ együtthatója `(2x − 1)⁵`-ben: `C(5, 3)·2³·(−1)² = 10·8 = 80`.'
      },
      {
        id: 'szita-f', title: 'Szitaformula (logikai szita)', en: 'inclusion–exclusion principle',
        parts: [{ t: '|A_1 ∪ … ∪ A_n|', d: 'Az unió elemszáma: hány elem van legalább egy halmazban', more: 'Feltétel: véges halmazok.' }, { t: '=' },
          { t: 'Σ_{k=1}^{n} (−1)^{k+1}', d: 'Váltakozó előjel: páratlan sok halmaz metszete +, páros sok −' },
          { t: 'Σ_{|I|=k} |∩_{i∈I} A_i|', d: 'Az összes k halmazból álló metszet elemszámának összege (C(n, k) tag)' }],
        text: 'Két halmazra `|A ∪ B| = |A| + |B| − |A ∩ B|`, háromra `|A ∪ B ∪ C| = |A| + |B| + |C| − |A ∩ B| − |A ∩ C| − |B ∩ C| + |A ∩ B ∩ C|`. Minden elemet pontosan egyszer számol: ha egy elem m ≥ 1 halmazban van, a járuléka `Σ (−1)^{k+1} C(m, k) = 1`.',
        example: '1…100 közül 2-vel, 3-mal vagy 5-tel osztható: `50 + 33 + 20 − 16 − 10 − 6 + 3 = 74`.'
      },
      {
        id: 'skatulya-f', title: 'Általánosított skatulyaelv', en: 'generalized pigeonhole principle',
        parts: [{ t: 'max_i |S_i|', d: 'A legtöbb tárgyat tartalmazó skatulya tartalma' }, { t: '≥' },
          { t: '⌈N / k⌉', d: 'N tárgy, k skatulya (k ≥ 1); ⌈ ⌉ a felső egészrész', more: 'Ha N > k, ez legalább 2: ez az alap skatulyaelv.' }],
        text: 'Ha minden skatulyában legfeljebb `⌈N/k⌉ − 1` tárgy lenne, az összesen legfeljebb `k·(⌈N/k⌉ − 1) < N` tárgy volna – ellentmondás. A tétel létezést állít, azt nem mondja meg, melyik skatulya a „telített”.',
        example: '100 hallgató között `⌈100/12⌉ = 9` biztosan ugyanabban a hónapban született.'
      },
      {
        id: 'rekurzio-f', title: 'Másodrendű lineáris rekurzió megoldása', en: 'solution of a linear recurrence',
        parts: [{ t: 'a_n', d: 'Az a_n = p·a_{n−1} + q·a_{n−2} rekurzió n-edik tagja', more: 'Állandó együtthatós, homogén, q ≠ 0.' }, { t: '=' },
          { t: 'c_1 r_1^n', d: 'r_1 a karakterisztikus egyenlet, r² = p·r + q egyik gyöke' }, { t: '+' },
          { t: 'c_2 r_2^n', d: 'r_2 a másik gyök; feltétel: r_1 ≠ r_2', more: 'Kétszeres gyök (r_1 = r_2 = r) esetén a_n = (c_1 + c_2·n)·rⁿ.' }],
        text: 'A c₁, c₂ állandókat a két kezdeti érték (a₀, a₁) határozza meg. A gyökök komplexek is lehetnek; ekkor is ez a képlet érvényes (a végeredmény valós).',
        example: '`a_n = 5a_{n−1} − 6a_{n−2}`, a₀ = 0, a₁ = 1: r² − 5r + 6 = 0, r = 2, 3; `a_n = 3ⁿ − 2ⁿ` (0, 1, 5, 19, 65, …).'
      },
      {
        id: 'bezout-f', title: 'Bézout-azonosság', en: 'Bézout\'s identity',
        parts: [{ t: 'lnko(a, b)', d: 'Az a és b legnagyobb közös osztója', more: 'Feltétel: a, b egészek, nem mindkettő 0.' }, { t: '=' },
          { t: 'a·x + b·y', d: 'Alkalmas x, y egészekkel – ezeket a bővített euklideszi algoritmus adja', more: 'x, y nem egyértelmű: (x + b/d·t, y − a/d·t) is jó minden t egészre (d = lnko).' }],
        text: 'Következmény: `ax + by = c` pontosan akkor oldható meg egészekben, ha `lnko(a, b) | c`. Speciálisan a és b pontosan akkor relatív prím, ha `ax + by = 1` megoldható – ez adja a moduláris inverzet.',
        example: '`lnko(252, 198) = 18 = 4·252 − 5·198` (1008 − 990 = 18).'
      },
      {
        id: 'euler-phi-f', title: 'Euler-féle φ függvény', en: 'Euler\'s totient function',
        parts: [{ t: 'φ(n)', d: 'Az 1, 2, …, n számok közül az n-hez relatív prímek száma (n ≥ 1)', more: 'φ(1) = 1' }, { t: '=' },
          { t: 'n', d: 'A vizsgált pozitív egész' }, { t: '·' },
          { t: '∏_{p | n} (1 − 1/p)', d: 'Szorzat n különböző prímosztóin (multiplicitás nélkül)' }],
        text: 'Prímre `φ(p) = p − 1`, prímhatványra `φ(pᵏ) = pᵏ − pᵏ⁻¹`. **Multiplikatív**: `φ(mn) = φ(m)·φ(n)`, ha lnko(m, n) = 1 – a feltétel szükséges: φ(4) = 2, de φ(2)·φ(2) = 1.',
        example: '`φ(36) = 36·(1 − 1/2)·(1 − 1/3) = 12`; `φ(10) = 10·(1/2)·(4/5) = 4` (1, 3, 7, 9).'
      },
      {
        id: 'euler-fermat-f', title: 'Euler–Fermat-tétel', en: 'Euler\'s theorem',
        parts: [{ t: 'a^{φ(m)}', d: 'a hatványa, a kitevő Euler φ függvénye', more: 'Feltétel: m ≥ 1 egész és lnko(a, m) = 1.' }, { t: '≡' },
          { t: '1 (mod m)', d: 'm-mel osztva 1 maradékot ad' }],
        text: 'Ha m = p prím, φ(p) = p − 1, és visszakapjuk a kis Fermat-tételt. Hatványok maradékának számolásához a kitevőt φ(m) szerint redukálhatjuk – de csak relatív prím alapnál.',
        example: '`7²²² mod 10`: φ(10) = 4, 222 = 4·55 + 2, így `7²²² ≡ 7² = 49 ≡ 9`. Ellenpélda a feltételre: lnko(2, 10) = 2, és `2⁴ = 16 ≡ 6 ≢ 1 (mod 10)`.'
      },
      {
        id: 'kezfogas-f', title: 'Kézfogás-lemma (fokszámösszeg)', en: 'handshaking lemma',
        parts: [{ t: 'Σ_{v∈V} d(v)', d: 'Az összes csúcs fokszámának összege', more: 'Véges gráfban; hurokél 2-vel számít a fokszámba.' }, { t: '=' },
          { t: '2|E|', d: 'Az élek számának kétszerese: minden él két végpontnál számít' }],
        text: 'Következmény: **a páratlan fokú csúcsok száma páros**. Irányított gráfban `Σ d⁺(v) = Σ d⁻(v) = |E|`.',
        example: 'K₅: 5 csúcs, mindegyik 4-edfokú, `Σ = 20 = 2·10`, tehát 10 éle van.'
      },
      {
        id: 'euler-formula-f', title: 'Euler-formula síkgráfokra', en: 'Euler\'s formula for planar graphs',
        parts: [{ t: 'v', d: 'A csúcsok száma' }, { t: '−' }, { t: 'e', d: 'Az élek száma' }, { t: '+' },
          { t: 'f', d: 'A tartományok (lapok) száma, a külső, végtelen tartományt is beleértve' }, { t: '=' },
          { t: '2', d: 'Feltétel: a gráf véges, összefüggő, és síkba rajzolt (élkeresztezés nélkül)', more: 'c komponensű síkbarajzolt gráfra: v − e + f = 1 + c.' }],
        text: 'Többszörös élek és hurokélek is megengedettek. Az összefüggőség lényeges: két diszjunkt háromszögre v = 6, e = 6, f = 3, így `v − e + f = 3 ≠ 2`.',
        example: 'Kocka élhálója: v = 8, e = 12, f = 6, `8 − 12 + 6 = 2`.'
      },
      {
        id: 'sik-elszam-f', title: 'Élszám-korlát egyszerű síkgráfokra', en: 'edge bound for simple planar graphs',
        parts: [{ t: 'e', d: 'Az élek száma' }, { t: '≤' },
          { t: '3v − 6', d: 'Feltétel: egyszerű (hurok- és többszörösél-mentes) síkgráf, v ≥ 3 csúccsal', more: 'Ha a gráfban háromszög sincs: e ≤ 2v − 4 (v ≥ 3).' }],
        text: 'Szükséges, de **nem elégséges** feltétel a síkbarajzolhatóságra: K₃,₃-ra 9 ≤ 12 teljesül, mégsem síkgráf (a háromszögmentes korlát, 9 > 8 viszont kizárja). A v ≥ 3 feltétel kell: K₂-re e = 1 > 3·2 − 6 = 0.',
        example: 'K₅: e = 10 > 3·5 − 6 = 9, tehát K₅ nem síkgráf.'
      },
      {
        id: 'cayley-f', title: 'Cayley-formula', en: 'Cayley\'s formula',
        parts: [{ t: 'T_n', d: 'Az {1, …, n} csúcshalmazon lévő (címkézett) fák száma' }, { t: '=' },
          { t: 'n^{n−2}', d: 'Feltétel: n ≥ 1; a csúcsok megkülönböztethetők (címkézettek)', more: 'A Prüfer-kód kölcsönösen egyértelmű megfeleltetést ad a fák és az {1, …, n} elemeiből álló n − 2 hosszú sorozatok között (n ≥ 2).' }],
        text: 'Egyben ez a Kₙ teljes gráf feszítőfáinak száma. Izomorfia erejéig (címke nélkül) sokkal kevesebb fa van.',
        example: 'n = 4: `4² = 16` címkézett fa (12 út és 4 csillag), de izomorfia erejéig csak 2.'
      }
    ],
    terms: [
      /* ----- Logika és bizonyítási módszerek ----- */
      { id: 'iteletlogika', term: 'Ítéletlogika, logikai műveletek', en: 'propositional logic, logical connectives', topic: 'logika',
        short: 'Az ítéletlogika igaz (1) vagy hamis (0) értékű állításokból épít összetett formulákat a ¬, ∧, ∨, →, ↔ műveletekkel; egy formula értékét a változók értékeiből az igazságtábla adja meg.',
        text: '**Ítélet** (kijelentés): olyan állítás, amelyről egyértelműen eldönthető, hogy igaz vagy hamis. A „Hány óra van?” nem ítélet, az „x > 3” sem, amíg x nincs rögzítve.\n\n**Műveletek** igazságtáblái:\n\n- **negáció** `¬p`: pontosan akkor igaz, ha p hamis;\n- **konjunkció** `p ∧ q` („és”): pontosan akkor igaz, ha mindkettő igaz;\n- **diszjunkció** `p ∨ q` („vagy”, megengedő): pontosan akkor hamis, ha mindkettő hamis;\n- **implikáció** `p → q`: pontosan akkor hamis, ha p igaz és q hamis;\n- **ekvivalencia** `p ↔ q`: pontosan akkor igaz, ha p és q értéke megegyezik;\n- **kizáró vagy** `p ⊕ q`: pontosan akkor igaz, ha értékük különböző.\n\nn változós formula igazságtáblája `2ⁿ` sorból áll. A formula **kielégíthető**, ha legalább egy sorban igaz; **tautológia**, ha minden sorban igaz; **kontradikció**, ha minden sorban hamis.',
        example: 'A `(p ∧ q) → r` formula 3 változós, tehát 2³ = 8 sor van. Az implikáció csak akkor hamis, ha az előtag igaz és az utótag hamis: p = q = 1, r = 0 – a 8 sorból egyetlen sorban hamis, a többi 7-ben igaz.',
        pitfall: 'A köznyelvi „vagy” gyakran kizáró („vagy teát, vagy kávét”), a logikai ∨ viszont megengedő: `1 ∨ 1 = 1`. Az implikáció hamis előtag esetén mindig igaz („ha 2 + 2 = 5, akkor a Hold sajtból van” igaz) – ez nem ok-okozati kapcsolatot fejez ki.',
        related: ['implikacio', 'logikai-ekvivalencia', 'kvantorok', 'boole-fuggveny'] },
      { id: 'implikacio', term: 'Implikáció, megfordítás, kontrapozíció', en: 'implication, converse, contrapositive', topic: 'logika',
        short: 'A p → q implikációval logikailag ekvivalens a kontrapozíciója, ¬q → ¬p; a megfordítása, q → p viszont nem ekvivalens vele.',
        text: 'A `p → q` állításban p az **elégséges**, q a **szükséges** feltétel: „ha p, akkor q”, „p csak akkor, ha q”.\n\nA négy rokon állítás:\n\n- eredeti: `p → q`;\n- **megfordítás** (konverz): `q → p`;\n- **ellentett** (inverz): `¬p → ¬q`;\n- **kontrapozíció**: `¬q → ¬p`.\n\nAz eredeti és a kontrapozíció mindig egyszerre igaz vagy hamis (`p → q ≡ ¬p ∨ q ≡ ¬q → ¬p`), ugyanígy a megfordítás és az ellentett egymással ekvivalens. Az eredeti és a megfordítás között **nincs** ilyen kapcsolat.\n\n**Akkor és csak akkor** (`p ↔ q`): az implikáció és a megfordítása is igaz; ilyenkor p **szükséges és elégséges** feltétele q-nak. Ilyen tételt két irányban kell bizonyítani.',
        example: '„Ha 4 | n, akkor 2 | n” igaz. Kontrapozíciója: „ha n páratlan, akkor 4 ∤ n” – szintén igaz. Megfordítása: „ha 2 | n, akkor 4 | n” hamis, ellenpélda n = 6.\n\nKontrapozícióval bizonyítunk: „ha n² páros, akkor n páros” helyett belátjuk, hogy ha n = 2k + 1 páratlan, akkor `n² = 4k² + 4k + 1` is páratlan.',
        pitfall: 'A leggyakoribb logikai hiba a megfordítás alkalmazása: „minden prím ≥ 2, és 9 ≥ 2, tehát 9 prím”. Egy tétel megfordítását mindig külön kell bizonyítani (vagy ellenpéldával cáfolni).',
        related: ['iteletlogika', 'logikai-ekvivalencia', 'indirekt-bizonyitas', 'ellenpelda'] },
      { id: 'kvantorok', term: 'Kvantorok (∀, ∃) és tagadásuk', en: 'quantifiers and their negation', topic: 'logika',
        short: 'A ∀x P(x) azt állítja, hogy P az alaphalmaz minden elemére igaz, a ∃x P(x) azt, hogy legalább egy elemre; tagadásuk ¬∀x P(x) ≡ ∃x ¬P(x) és ¬∃x P(x) ≡ ∀x ¬P(x).',
        text: 'A **predikátum** (P(x)) változótól függő állítás; értéke csak x rögzítése után dől el. A kvantoros állítás jelentése mindig az **alaphalmaztól** (értelmezési tartománytól) függ.\n\n**Tagadás**: a kvantorok cserélődnek, a predikátum tagadódik – több kvantornál balról jobbra: `¬∀x ∃y P(x, y) ≡ ∃x ∀y ¬P(x, y)`.\n\n**Sorrend**: azonos kvantorok felcserélhetők, különbözők általában nem. `∀x ∃y` esetén y függhet x-től, `∃y ∀x` esetén egyetlen y-nak kell minden x-re jónak lennie.\n\nÜres alaphalmazon `∀x P(x)` igaz, `∃x P(x)` hamis.',
        example: 'Az egész számok körében `∀x ∃y (y > x)` igaz (y = x + 1), de `∃y ∀x (y > x)` hamis (nincs legnagyobb egész).\n\nAlaphalmaz-függés: `∀x ∃y (y < x)` igaz ℤ-ben, de hamis ℕ = {0, 1, 2, …}-ben, mert x = 0-hoz nincs kisebb természetes szám.\n\nA határérték definíciójának tagadása: „aₙ nem tart A-hoz” ⟺ `∃ε > 0 ∀N ∃n > N: |aₙ − A| ≥ ε`.',
        pitfall: 'A „Nem minden hallgató vizsgázott le” tagadása nem „egy hallgató sem vizsgázott le”, hanem „van olyan hallgató, aki nem vizsgázott le”. Kvantorcserénél a jelentés megváltozhat.',
        related: ['iteletlogika', 'ellenpelda', 'teljes-indukcio'] },
      { id: 'logikai-ekvivalencia', term: 'Tautológia és logikai ekvivalencia', en: 'tautology, logical equivalence', topic: 'logika',
        short: 'Két formula logikailag ekvivalens (A ≡ B), ha a változók minden értékadására azonos az értékük, vagyis A ↔ B tautológia (minden értékadásra igaz).',
        formulas: ['de-morgan-f'],
        text: 'Fontos azonosságok (mind igazságtáblával ellenőrizhető):\n\n- kettős tagadás: `¬¬p ≡ p`;\n- **De Morgan**: `¬(p ∧ q) ≡ ¬p ∨ ¬q`, `¬(p ∨ q) ≡ ¬p ∧ ¬q`;\n- disztributivitás: `p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r)` és `p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)`;\n- implikáció átírása: `p → q ≡ ¬p ∨ q`;\n- kontrapozíció: `p → q ≡ ¬q → ¬p`;\n- `p ↔ q ≡ (p → q) ∧ (q → p)`.\n\nNevezetes tautológiák: a kizárt harmadik elve `p ∨ ¬p`, a **modus ponens** `(p ∧ (p → q)) → q`, és a láncszabály `((p → q) ∧ (q → r)) → (p → r)`.\n\nAnnak eldöntése, hogy egy formula kielégíthető-e (**SAT-probléma**), az első bizonyítottan NP-teljes probléma (Cook, 1971): az igazságtábla 2ⁿ sora n változónál gyorsan kezelhetetlen.',
        example: '`p → q ≡ ¬p ∨ q` ellenőrzése: (p, q) = (1, 0)-ban mindkét oldal 0; (0, 0), (0, 1), (1, 1)-ben mindkét oldal 1. Mind a 4 sor egyezik, tehát ekvivalensek.',
        pitfall: '`p → q` és `q → p` nem ekvivalens: (p, q) = (1, 0)-ban az első 0, a második 1. Az `(p → q) → r` és a `p → (q → r)` sem: az implikáció nem asszociatív (p = q = r = 0 esetén az első 0, a második 1).',
        related: ['iteletlogika', 'implikacio', 'halmazmuveletek', 'boole-algebra'] },
      { id: 'teljes-indukcio', term: 'Teljes indukció', en: 'mathematical induction', topic: 'logika',
        short: 'Ha P(n₀) igaz (kezdőlépés), és minden n ≥ n₀ egészre P(n)-ből következik P(n + 1) (indukciós lépés), akkor P(n) minden n ≥ n₀ egészre igaz.',
        text: 'A módszer a természetes számok **jólrendezettségén** alapul: a pozitív egészek minden nem üres részhalmazának van legkisebb eleme. Ha lenne hamis eset, a legkisebb hamis n > n₀ elődje igaz volna, és a lépés miatt n is – ellentmondás.\n\nA bizonyítás felépítése:\n\n1. **Kezdőlépés**: P(n₀) ellenőrzése.\n2. **Indukciós feltevés**: tegyük fel, hogy P(n) igaz valamely n ≥ n₀-ra.\n3. **Indukciós lépés**: ebből igazoljuk P(n + 1)-et.\n\n**Mindkét rész szükséges.** Kezdőlépés nélkül hamis állítás is „bizonyítható”: „n = n + 1” esetén a lépés (n = n + 1 ⟹ n + 1 = n + 2) helyes, de a kezdőlépés sehol sem teljesül.',
        example: '`1 + 2 + … + n = n(n + 1)/2` (n ≥ 1). Kezdőlépés: n = 1-re 1 = 1·2/2. Lépés: `n(n + 1)/2 + (n + 1) = (n + 1)(n + 2)/2`.\n\nA kezdőérték szerepe: `2ⁿ > n²` minden **n ≥ 5**-re. A lépés n ≥ 3-ra már működik (`2ⁿ⁺¹ > 2n² ≥ (n + 1)²`, mert `(n − 1)² ≥ 2`), de n = 3-ra 8 < 9, n = 4-re 16 = 16 – a kezdőlépés csak n₀ = 5-tel teljesül (32 > 25).',
        pitfall: 'A „minden ló egyszínű” álbizonyítás: n ló közül az első n − 1 és az utolsó n − 1 egyszínű, és a közös rész miatt mind egyszínű. Az n = 1 → 2 lépésnél a két csoportnak nincs közös eleme – az indukciós lépésnek **minden** n ≥ n₀-ra működnie kell.',
        related: ['eros-indukcio', 'indirekt-bizonyitas', 'linearis-rekurzio', 'fa'] },
      { id: 'eros-indukcio', term: 'Erős (teljes) indukció', en: 'strong induction', topic: 'logika',
        short: 'Ha P(n₀) igaz, és minden n ≥ n₀-ra abból, hogy P(n₀), P(n₀ + 1), …, P(n) mind igaz, következik P(n + 1), akkor P(n) minden n ≥ n₀ egészre igaz.',
        text: 'Ugyanolyan erős, mint a közönséges indukció (egymásból levezethetők), de kényelmesebb, ha P(n + 1) nem csak P(n)-ből, hanem korábbi esetekből következik – például rekurzióknál és felbontásoknál.\n\nHa a lépés több korábbi esetre hivatkozik (pl. P(n − 3)-ra), akkor **annyi kezdőesetet** kell külön ellenőrizni, amennyit a lépés még nem fed le.\n\nTipikus alkalmazás: a **számelmélet alaptételének** létezési része (minden n ≥ 2 prímek szorzata: ha n nem prím, n = ab, 2 ≤ a, b < n, és a-ra, b-re már igaz), rekurzív algoritmusok helyessége, a Fibonacci-számok becslései.',
        example: 'Minden n ≥ 12 egész felírható `4a + 5b` alakban (a, b ≥ 0 egészek). Kezdőesetek: 12 = 4·3, 13 = 4·2 + 5, 14 = 4 + 5·2, 15 = 5·3. Lépés (n ≥ 16): n − 4 ≥ 12 felírható, ehhez még egy 4-est adunk.\n\nA 11 nem írható fel (11, 6, 1 egyike sem osztható 4-gyel), tehát a 12-es kezdés nem önkényes.',
        pitfall: 'Ha a lépés P(n − 4)-et használja, de csak P(12)-t ellenőrizzük, a bizonyítás hiányos: 13, 14, 15-re a lépés még nem alkalmazható (a 9, 10, 11 nincs a tartományban, és nem is írható fel).',
        related: ['teljes-indukcio', 'primszam', 'linearis-rekurzio'] },
      { id: 'indirekt-bizonyitas', term: 'Indirekt bizonyítás (ellentmondásos bizonyítás)', en: 'proof by contradiction', topic: 'logika',
        short: 'Az állítás tagadását feltételezve logikailag helyes lépésekkel ellentmondásra jutunk, ebből következik, hogy az állítás igaz (a kizárt harmadik elve alapján).',
        text: 'Logikai alapja: ha `¬p → (q ∧ ¬q)` igaz, akkor p igaz.\n\nRokon, de nem azonos módszer a **kontrapozíció**: `p → q` helyett `¬q → ¬p`-t bizonyítjuk közvetlenül, ellentmondás nélkül.\n\nKlasszikus példák:\n\n- **√2 irracionális**: tegyük fel, hogy `√2 = a/b` tovább nem egyszerűsíthető tört. Ekkor `a² = 2b²`, így a² páros, tehát a is páros: a = 2c. Ebből `4c² = 2b²`, `b² = 2c²`, tehát b is páros – ellentmondás, mert a tört nem volt egyszerűsíthető.\n- **Végtelen sok prím van** (Eukleidész) – lásd a prímszámoknál.\n- **Cantor-tétel**: semmilyen halmaz nem képezhető le szürjektíven a hatványhalmazára.',
        example: 'Állítás: nincs legnagyobb páros szám. Tegyük fel, hogy N a legnagyobb. N + 2 is páros, és N + 2 > N – ellentmondás.',
        pitfall: 'Az ellentmondásnak a feltevésből kell fakadnia, nem egy számolási hibából. A „tegyük fel, hogy igaz, … tehát igaz” körben forgó érvelés nem bizonyítás. Sok „indirekt” bizonyítás valójában egyszerű kontrapozíció – azt tisztább úgy is írni.',
        related: ['implikacio', 'teljes-indukcio', 'primszam', 'szamossag'] },
      { id: 'ellenpelda', term: 'Ellenpélda', en: 'counterexample', topic: 'logika',
        short: 'Egy univerzális állítás (∀x P(x)) cáfolatához elég egyetlen x, amelyre P(x) hamis; egy univerzális állítást viszont akárhány jó példa sem bizonyít.',
        text: 'Mivel `¬∀x P(x) ≡ ∃x ¬P(x)`, egy „minden …” típusú állítás pontosan akkor hamis, ha van ellenpélda. Ezért a tételek **feltételei** úgy ellenőrizhetők, hogy elhagyásukkal ellenpéldát keresünk: ha találunk, a feltétel nem hagyható el.\n\nEgzisztenciális állítást (∃) ezzel szemben egyetlen példa bizonyít, cáfolni pedig csak általános érveléssel lehet.\n\nTörténeti ellenpéldák:\n\n- `n² + n + 41` n = 0, 1, …, 39-re mind prím (Euler), de n = 40-re `1681 = 41²`.\n- Fermat sejtése szerint `2^(2ᵏ) + 1` mindig prím; k = 0…4-re igaz (3, 5, 17, 257, 65 537), de Euler megmutatta: `2³² + 1 = 4 294 967 297 = 641·6 700 417`.',
        example: '„Minden páratlan szám prím vagy prímhatvány?” 3, 5, 7, 9 = 3², 11, 13 – rendben, de `15 = 3·5` ellenpélda.\n\nFeltétel szerepe: „ha f folytonos, akkor deriválható” – ellenpélda f(x) = |x| az x = 0 pontban.',
        pitfall: 'Számítógépes ellenőrzés sok esetre sem bizonyítás: az n² + n + 41 példája 40 sikeres esetet mutat, mégis hamis az általános állítás. Az ellenpéldának pontosan a feltételeket kell teljesítenie – különben nem cáfol semmit.',
        related: ['kvantorok', 'implikacio', 'teljes-indukcio', 'primszam'] },

      /* ----- Halmazok, relációk, függvények ----- */
      { id: 'halmazmuveletek', term: 'Halmazműveletek és Descartes-szorzat', en: 'set operations, Cartesian product', topic: 'halmaz',
        short: 'Az unió (A ∪ B), metszet (A ∩ B), különbség (A \\ B), szimmetrikus differencia (A △ B) és – egy rögzített U alaphalmazban – a komplementer elemenként, logikai műveletekkel definiált; az A × B Descartes-szorzat a rendezett (a, b) párok halmaza.',
        text: 'Definíciók:\n\n- `A ∪ B = {x : x ∈ A ∨ x ∈ B}`;\n- `A ∩ B = {x : x ∈ A ∧ x ∈ B}`;\n- `A \\ B = {x : x ∈ A ∧ x ∉ B}`;\n- `A △ B = (A \\ B) ∪ (B \\ A)`;\n- komplementer: `Ā = U \\ A` – csak rögzített U alaphalmazhoz értelmes;\n- `A × B = {(a, b) : a ∈ A, b ∈ B}`, véges halmazokra `|A × B| = |A|·|B|`.\n\nAzonosságok: a logikai azonosságok megfelelői, pl. **De Morgan**: `(A ∪ B)‾ = Ā ∩ B̄`, disztributivitás: `A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)`. Két halmaz egyenlő, ha ugyanazok az elemeik (A ⊆ B és B ⊆ A) – így is bizonyítunk halmazazonosságot.',
        example: 'A = {1, 2, 3, 4}, B = {3, 4, 5}: `A ∪ B = {1, 2, 3, 4, 5}`, `A ∩ B = {3, 4}`, `A \\ B = {1, 2}`, `A △ B = {1, 2, 5}`, `|A × B| = 4·3 = 12`.',
        pitfall: 'A Descartes-szorzat nem kommutatív: `A × B ≠ B × A`, ha A ≠ B és egyik sem üres ((1, 3) ≠ (3, 1)). Az ∅ és a {∅} különböző: az első üres, a második egyelemű.',
        related: ['hatvanyhalmaz', 'relacio', 'logikai-ekvivalencia', 'szitaformula'] },
      { id: 'hatvanyhalmaz', term: 'Hatványhalmaz', en: 'power set', topic: 'halmaz',
        short: 'Az A halmaz hatványhalmaza, P(A), A összes részhalmazának halmaza (∅-t és A-t is beleértve); ha |A| = n véges, akkor |P(A)| = 2ⁿ.',
        text: 'A 2ⁿ magyarázata a szorzatszabály: minden elemről függetlenül eldöntjük, hogy benne van-e a részhalmazban (2 lehetőség), n elemre `2·2·…·2 = 2ⁿ`. Ez egyben az n hosszú 0–1 sorozatok (bitvektorok) száma – a programozásban így ábrázolunk részhalmazokat.\n\nA binomiális együtthatókkal: `Σ_{k=0}^{n} C(n, k) = 2ⁿ` (a k elemű részhalmazokat összeszámolva).\n\n**Cantor-tétel**: minden A halmazra `|P(A)| > |A|`, végtelen halmazokra is. Bizonyítás: ha f: A → P(A) tetszőleges, a `D = {x ∈ A : x ∉ f(x)}` halmaz nem lehet f(y) semmilyen y-ra (különben y ∈ D ⟺ y ∉ D).',
        example: 'P({a, b, c}) = {∅, {a}, {b}, {c}, {a, b}, {a, c}, {b, c}, {a, b, c}}: 2³ = 8 elem (1 + 3 + 3 + 1).',
        pitfall: 'P(∅) = {∅}, ami egyelemű (2⁰ = 1), nem üres. A részhalmaz (⊆) és az elem (∈) nem keverendő: {a} ⊆ {a, b}, de {a} ∈ P({a, b}).',
        related: ['halmazmuveletek', 'szamossag', 'kombinacio', 'boole-algebra'] },
      { id: 'relacio', term: 'Reláció és tulajdonságai', en: 'binary relation and its properties', topic: 'halmaz',
        short: 'Az A halmazon értelmezett (binér) reláció az A × A egy R részhalmaza; aRb jelentése (a, b) ∈ R. Fő tulajdonságai a reflexivitás, szimmetria, antiszimmetria és tranzitivitás.',
        text: 'Tulajdonságok (minden a, b, c ∈ A-ra):\n\n- **reflexív**: aRa;\n- **irreflexív**: aRa egyetlen a-ra sem;\n- **szimmetrikus**: aRb ⟹ bRa;\n- **antiszimmetrikus**: (aRb ∧ bRa) ⟹ a = b;\n- **tranzitív**: (aRb ∧ bRc) ⟹ aRc.\n\nVéges halmazon a reláció **irányított gráffal** vagy 0–1 **mátrixszal** ábrázolható. Reflexív: a főátló csupa 1; szimmetrikus: a mátrix szimmetrikus.\n\nAz antiszimmetria **nem** a szimmetria tagadása: az üres reláció és az egyenlőség egyszerre szimmetrikus és antiszimmetrikus, a {(1, 2), (2, 1), (1, 3)} pedig egyik sem.',
        example: 'Egy 3 elemű halmazon `2⁹ = 512` reláció van (A × A 9 eleméből tetszőleges részhalmaz). Reflexív: a 3 átlós pár kötelező, a többi 6 szabad, `2⁶ = 64`. Szimmetrikus: a 3 átlós pár és a 3 nem átlós {a, b} pár mindegyikéről egyszerre döntünk, szintén `2⁶ = 64`.',
        pitfall: 'Hibás „bizonyítás”: „szimmetrikus és tranzitív ⟹ reflexív, mert aRb-ből bRa, és a tranzitivitás miatt aRa”. Ez feltételezi, hogy minden a-hoz van b, amelyre aRb. Ellenpélda: A = {1, 2}, R = {(1, 1)} szimmetrikus és tranzitív, de 2R2 nem teljesül.',
        related: ['ekvivalenciarelacio', 'reszbenrendezes', 'fuggveny', 'halmazmuveletek'] },
      { id: 'ekvivalenciarelacio', term: 'Ekvivalenciareláció és osztályozás', en: 'equivalence relation, partition', topic: 'halmaz',
        short: 'Az ekvivalenciareláció reflexív, szimmetrikus és tranzitív reláció; ekvivalenciaosztályai az alaphalmaz egy osztályozását (diszjunkt, nem üres, az egészet lefedő részhalmazokra bontását) adják, és fordítva, minden osztályozás egy ekvivalenciarelációt határoz meg.',
        text: 'Az a elem **osztálya**: `[a] = {x ∈ A : xRa}`. Két osztály vagy egyenlő, vagy diszjunkt; az osztályok együtt lefedik A-t. Az osztályok halmaza a **faktorhalmaz**, A/R.\n\nAz ekvivalenciarelációk és az osztályozások között kölcsönösen egyértelmű a megfeleltetés: két elem pontosan akkor relációban, ha ugyanabba az osztályba esnek.\n\nPéldák: a **kongruencia** modulo m (az m maradékosztály), az „ugyanabban a hónapban született”, a gráf csúcsain az „út köti össze” (osztályok: összefüggő komponensek), a hasonlóság geometriában.\n\nEgy n elemű halmaz osztályozásainak száma a **Bell-szám**: B₁ = 1, B₂ = 2, B₃ = 5, B₄ = 15, B₅ = 52.',
        example: 'ℤ-n a ≡ b (mod 3) ekvivalenciareláció, osztályai: `[0] = {…, −3, 0, 3, 6, …}`, `[1] = {…, −2, 1, 4, …}`, `[2] = {…, −1, 2, 5, …}`.\n\nAz {1, 2, 3} osztályozásai: {1}{2}{3}; {1, 2}{3}; {1, 3}{2}; {2, 3}{1}; {1, 2, 3} – összesen B₃ = 5.',
        pitfall: 'A „közel van egymáshoz” (|x − y| < 1) reláció reflexív és szimmetrikus, de nem tranzitív (0 ~ 0,6 és 0,6 ~ 1,2, de 0 ≁ 1,2), így nem ekvivalencia, és nem ad osztályozást.',
        related: ['relacio', 'kongruencia', 'osszefuggoseg', 'reszbenrendezes'] },
      { id: 'reszbenrendezes', term: 'Részbenrendezés és Hasse-diagram', en: 'partial order, Hasse diagram', topic: 'halmaz',
        short: 'A részbenrendezés reflexív, antiszimmetrikus és tranzitív reláció; teljes (lineáris) rendezés, ha ezen felül bármely két elem összehasonlítható. Véges részbenrendezett halmaz a Hasse-diagrammal ábrázolható.',
        visual: hasseSvg, caption: 'A 12 osztóinak Hasse-diagramja az oszthatóság szerint: a 4 és a 6 nem összehasonlítható.',
        text: 'Jelölés: (A, ≼). Ha x ≼ y és x ≠ y, akkor y **fedi** x-et, ha nincs köztük harmadik elem. A **Hasse-diagram** csak a fedési párokat köti össze, a nagyobbat feljebb rajzolva; a reflexív és tranzitív párok így elhagyhatók.\n\nFogalmak:\n\n- **minimális** elem: nincs nála kisebb; **legkisebb** (minimum): mindegyiknél kisebb vagy egyenlő. Legkisebb elem legfeljebb egy van, minimális több is lehet;\n- minden **véges, nem üres** részbenrendezett halmaznak van minimális eleme (legkisebb nem feltétlenül);\n- **lánc**: páronként összehasonlítható elemek; **antilánc**: páronként nem összehasonlítható elemek.\n\nPéldák: (P(A), ⊆), (ℤ⁺, |), (ℝ, ≤) – az utóbbi teljes rendezés. Minden véges részbenrendezés kiterjeszthető teljes rendezéssé – ez a gráfok **topologikus rendezése**.',
        example: 'A 12 osztóin az oszthatóság (ábra): az 1 legkisebb, a 12 legnagyobb elem; a {4, 6} antilánc. Ha a 12-t elhagyjuk, a 4 és a 6 is maximális, de legnagyobb elem nincs.',
        pitfall: 'Az oszthatóság a **pozitív** egészeken részbenrendezés, de az egész számokon nem: 2 | −2 és −2 | 2, mégis 2 ≠ −2, tehát nem antiszimmetrikus.',
        related: ['relacio', 'ekvivalenciarelacio', 'oszthatosag', 'boole-algebra'] },
      { id: 'fuggveny', term: 'Függvény: injektív, szürjektív, bijektív', en: 'function: injective, surjective, bijective', topic: 'halmaz',
        short: 'Az f: A → B függvény A minden eleméhez pontosan egy B-beli elemet rendel; injektív, ha különböző elemekhez különböző képet rendel, szürjektív, ha B minden eleme kép, bijektív, ha mindkettő – és f pontosan akkor invertálható, ha bijektív.',
        text: 'Formálisan a függvény olyan `f ⊆ A × B` reláció, amelyben minden a ∈ A-hoz pontosan egy (a, b) pár tartozik.\n\n- **injektív**: `f(x) = f(y) ⟹ x = y`;\n- **szürjektív**: `∀b ∈ B ∃a ∈ A: f(a) = b`;\n- **bijektív**: injektív és szürjektív; ekkor létezik `f⁻¹: B → A`.\n\nVéges halmazokra, |A| = k, |B| = n:\n\n- összes függvény: `nᵏ`;\n- injektív: `n·(n − 1)·…·(n − k + 1)` (k ≤ n esetén, különben 0);\n- bijekció csak k = n esetén van, n! darab.\n\nHa |A| = |B| véges, akkor f injektív ⟺ szürjektív ⟺ bijektív.',
        example: 'A = {1, 2, 3}, B = {x, y}: `2³ = 8` függvény, ebből 2 konstans, tehát `8 − 2 = 6` szürjektív, injektív egy sem (3 > 2, skatulyaelv). 3 elemű halmazból 5 eleműbe `5·4·3 = 60` injektív függvény van.',
        pitfall: 'Végtelen halmazon az „injektív ⟺ szürjektív” nem igaz: `f(n) = n + 1` ℕ → ℕ injektív, de a 0 nem kép. Az injektivitás a hozzárendelési szabálytól **és** a halmazoktól is függ: x ↦ x² ℝ → ℝ-en nem injektív, [0; ∞) → [0; ∞) között bijektív.',
        related: ['relacio', 'szamossag', 'variacio', 'skatulyaelv'] },
      { id: 'szamossag', term: 'Számosság, megszámlálható és nem megszámlálható halmazok', en: 'cardinality, countable and uncountable sets', topic: 'halmaz',
        short: 'Két halmaz egyenlő számosságú, ha létezik köztük bijekció; egy halmaz megszámlálhatóan végtelen, ha ℕ-nel egyenlő számosságú. ℤ és ℚ megszámlálható, ℝ nem (Cantor-féle átlós eljárás).',
        text: 'Végtelen halmaznál a „rész kisebb az egésznél” elv nem érvényes: a páros számok halmaza valódi része ℕ-nek, mégis egyenlő számosságú vele (n ↦ 2n bijekció).\n\n**Megszámlálható** halmazok: ℕ, ℤ, ℚ, ℕ × ℕ, véges ábécé feletti szavak (így minden program forráskódja). Megszámlálható sok megszámlálható halmaz uniója megszámlálható.\n\n**Cantor átlós eljárása**: ha a (0; 1) intervallum számai felsorolhatók volnának, x₁, x₂, …, képezzük azt a számot, amelynek n-edik tizedesjegye különbözik xₙ n-edik jegyétől (és nem 0 vagy 9, hogy a kettős tizedes alakot elkerüljük). Ez egyik xₙ-nel sem egyezik – ellentmondás. Tehát ℝ **nem megszámlálható**: `|ℝ| = |P(ℕ)| > |ℕ|`.\n\nKövetkezmény az informatikában: függvényből ℕ → {0, 1} nem megszámlálhatóan sok van, programból csak megszámlálhatóan – tehát léteznek **nem kiszámítható** függvények.',
        example: 'ℤ felsorolása ℕ = {0, 1, 2, …} bijektív képeként: 0, 1, −1, 2, −2, 3, … Képlettel: `f(n) = (n + 1)/2`, ha n páratlan, és `f(n) = −n/2`, ha n páros.',
        pitfall: 'A ℚ „sűrű” (bármely két racionális között van harmadik), mégis megszámlálható – a sűrűség és a számosság független. A ℝ sem azért nem megszámlálható, mert „folytonos”, hanem az átlós érv miatt.',
        related: ['fuggveny', 'hatvanyhalmaz', 'indirekt-bizonyitas'] },

      /* ----- Kombinatorika ----- */
      { id: 'szorzatszabaly', term: 'Összeadási és szorzási szabály', en: 'sum rule and product rule', topic: 'kombinatorika',
        short: 'Ha egy választás két, egymást kizáró eset egyike (m, illetve n lehetőséggel), akkor m + n lehetőség van; ha két egymás utáni döntésből áll, ahol az első m-féle, és a második – az elsőtől függetlenül – mindig n-féle, akkor m·n.',
        text: 'Halmazokkal: **összeadási szabály** `|A ∪ B| = |A| + |B|`, ha A ∩ B = ∅; **szorzási szabály** `|A × B| = |A|·|B|`.\n\nA szorzási szabály akkor is érvényes, ha a második lépés lehetőségei függnek az elsőtől, de **a számuk** nem (pl. kiválasztás visszatevés nélkül: n, majd n − 1 lehetőség).\n\nGyakori technika a **komplementer számolás**: a „legalább egy” típusú kérdésnél az összesből levonjuk a „egy sem” eseteket.',
        example: '4 jegyű PIN-kód: `10⁴ = 10 000`. Ebből olyan, amelyben van ismétlődő számjegy: `10 000 − 10·9·8·7 = 10 000 − 5040 = 4960`.',
        pitfall: 'Az összeadási szabály csak **diszjunkt** esetekre igaz – átfedő esetekre a szitaformula kell. Gyakori a kétszeres számolás is: ha a sorrend nem számít, a szorzási szabály eredményét osztani kell a sorrendek számával.',
        related: ['permutacio', 'variacio', 'kombinacio', 'szitaformula'] },
      { id: 'permutacio', term: 'Permutáció (ismétlés nélkül és ismétléssel)', en: 'permutation, permutation of a multiset', topic: 'kombinatorika',
        short: 'n különböző elem összes sorrendjének száma n!; ha az n elem között k₁, k₂, …, k_r egyforma van (k₁ + … + k_r = n), a különböző sorrendek száma n! / (k₁!·k₂!·…·k_r!).',
        text: 'Ismétlés nélküli permutáció: az első helyre n, a másodikra n − 1, … elem kerülhet, így `n! = n·(n − 1)·…·1`, megállapodás szerint `0! = 1`.\n\n**Ismétléses permutáció**: az egyforma elemek egymás közötti cseréje nem ad új sorrendet, ezért a kᵢ! sorrendekkel osztunk (**polinomiális együttható**).\n\n**Ciklikus permutáció**: n elem kör mentén (csak a szomszédságok számítanak, forgatás nem): `(n − 1)!`.\n\nA faktoriális nagyon gyorsan nő: `10! = 3 628 800`, `20! ≈ 2,43·10¹⁸`. Becslése a Stirling-formula: `n! ≈ √(2πn)·(n/e)ⁿ`.',
        example: 'A MATEMATIKA szó betűi: 10 betű, ebből M 2, A 3, T 2, E, I, K 1-1. Különböző sorrendek: `10! / (2!·3!·2!) = 3 628 800 / 24 = 151 200`.',
        pitfall: 'Az ismétléses permutáció képlete csak akkor jó, ha a csoportok elemei valóban megkülönböztethetetlenek. Kerek asztalnál, ha a tükrözés sem számít (nyaklánc), a szám tovább feleződik: `(n − 1)!/2` (n ≥ 3).',
        related: ['variacio', 'kombinacio', 'szorzatszabaly', 'fuggveny'] },
      { id: 'variacio', term: 'Variáció (ismétlés nélkül és ismétléssel)', en: 'k-permutation, sequences with repetition', topic: 'kombinatorika',
        short: 'n különböző elemből k elem kiválasztásának és sorba rendezésének száma (ismétlés nélkül, 0 ≤ k ≤ n) n!/(n − k)!; ha egy elem többször is választható, a szám nᵏ.',
        text: 'Ismétlés nélküli variáció: `n·(n − 1)·…·(n − k + 1) = n!/(n − k)!`, ez egyben az injektív függvények száma egy k eleműből egy n elemű halmazba. k = n esetén visszakapjuk a permutációt.\n\n**Ismétléses variáció**: k hosszú sorozat n jelű ábécéből: `nᵏ`; k-ra nincs megkötés. Ez az összes függvény száma egy k eleműből egy n elemű halmazba.\n\nA variációnál a **sorrend számít**; ha nem számít, kombinációról beszélünk.',
        example: '8 futó közül az érmesek (arany, ezüst, bronz): `8·7·6 = 336` lehetőség. 3 karakteres kód a 26 betűs angol ábécéből: `26³ = 17 576`.',
        pitfall: 'Az ismétlés nélküli képlet k > n esetén 0-t ad (n − k negatív, a faktoriális nem értelmezett – ilyenkor nincs megfelelő sorozat). A sorrend számít-e: ez dönti el, variáció vagy kombináció a helyes modell.',
        related: ['permutacio', 'kombinacio', 'fuggveny', 'szorzatszabaly'] },
      { id: 'kombinacio', term: 'Kombináció (ismétlés nélkül)', en: 'combination', topic: 'kombinatorika',
        short: 'n különböző elemből k elem kiválasztásának száma, ha a sorrend nem számít és nincs ismétlés (0 ≤ k ≤ n): C(n, k) = n! / (k!·(n − k)!).',
        formulas: ['kombinacio-f'],
        text: 'Levezetés: a k elemű sorozatok száma `n!/(n − k)!`, és minden k elemű halmaz k! sorozatnak felel meg, ezért osztunk k!-sal.\n\nTulajdonságok:\n\n- `C(n, 0) = C(n, n) = 1`;\n- szimmetria: `C(n, k) = C(n, n − k)` (a kiválasztott és a kimaradt elemek kölcsönösen meghatározzák egymást);\n- Pascal-azonosság: `C(n, k) = C(n − 1, k − 1) + C(n − 1, k)` (1 ≤ k ≤ n − 1);\n- `Σ_k C(n, k) = 2ⁿ`.\n\nAlkalmazás a valószínűségszámításban: a klasszikus modellben a kedvező és az összes eset száma gyakran kombináció.',
        example: 'Ötöslottó: `C(90, 5) = 43 949 268`, így egy szelvénnyel az 5 találat valószínűsége `1/43 949 268`. Pontosan 3 találat: `C(5, 3)·C(85, 2) = 10·3570 = 35 700` szelvény.',
        pitfall: 'Ha a kiválasztott elemeknek szerepük van (elnök, titkár), az variáció, nem kombináció. Ha ugyanaz az elem többször is választható, ismétléses kombináció kell.',
        related: ['variacio', 'ismetleses-kombinacio', 'binomialis-tetel', 'pascal-haromszog'] },
      { id: 'ismetleses-kombinacio', term: 'Ismétléses kombináció (golyók és rekeszek)', en: 'combination with repetition, stars and bars', topic: 'kombinatorika',
        short: 'n fajtából k darab kiválasztásának száma, ha egy fajta többször is választható és a sorrend nem számít: C(n + k − 1, k); ez egyben az x₁ + … + xₙ = k egyenlet nemnegatív egész megoldásainak száma (n ≥ 1).',
        text: '**Golyók és rekeszek** (stars and bars): k egyforma golyót és n − 1 elválasztót rakunk sorba; minden ilyen sorrend egy választásnak felel meg (az i-edik rekeszbe eső golyók száma xᵢ). A sorozat hossza `n + k − 1`, ebből k helyre kerül golyó: `C(n + k − 1, k) = C(n + k − 1, n − 1)`.\n\nHa minden fajtából **legalább egy** kell (xᵢ ≥ 1): először mindegyikbe teszünk egyet, a maradék k − n golyót osztjuk szét: `C(k − 1, n − 1)` (k ≥ n ≥ 1).\n\nFelső korlátokkal (xᵢ ≤ cᵢ) a szitaformulát vagy generátorfüggvényt használunk.',
        example: '3 féle süteményből 5 darabot veszünk: `C(3 + 5 − 1, 5) = C(7, 5) = 21` lehetőség. Ha mindegyikből legalább egy kell: `C(4, 2) = 6`.',
        pitfall: 'Hibás modell az `nᵏ` (az ismétléses variáció), mert az a sorrendet is megkülönbözteti: „krémes, majd zserbó” és „zserbó, majd krémes” itt ugyanaz a választás.',
        related: ['kombinacio', 'generatorfuggveny', 'szorzatszabaly'] },
      { id: 'binomialis-tetel', term: 'Binomiális tétel', en: 'binomial theorem', topic: 'kombinatorika',
        short: 'Minden n ≥ 0 egészre és egymással felcserélhető a, b elemekre (ab = ba): (a + b)ⁿ = Σ_{k=0}^{n} C(n, k)·a^{n−k}·b^k.',
        formulas: ['binom-f'],
        text: '**Kombinatorikus bizonyítás**: `(a + b)ⁿ = (a + b)(a + b)…(a + b)`; a beszorzásnál minden tényezőből a-t vagy b-t választunk. Az `a^{n−k}b^k` tag annyiszor jön ki, ahányféleképpen kiválasztható az a k tényező, ahonnan b-t vettünk: `C(n, k)`.\n\nKövetkezmények:\n\n- a = b = 1: `Σ C(n, k) = 2ⁿ`;\n- a = 1, b = −1, **n ≥ 1**: `Σ (−1)ᵏ C(n, k) = 0` – a páros és páratlan elemszámú részhalmazok száma egyenlő (n = 0-ra az összeg 1, mert 0⁰ = 1);\n- `(1 + x)ⁿ` a `C(n, k)` sorozat generátorfüggvénye.\n\nKiterjesztése a **multinomiális tétel**: `(x₁ + … + x_r)ⁿ` együtthatói a polinomiális együtthatók, `n!/(k₁!…k_r!)`.',
        example: '`(x + 2)⁴ = x⁴ + 4·2x³ + 6·4x² + 4·8x + 16 = x⁴ + 8x³ + 24x² + 32x + 16` (x = 1-re mindkét oldal 81 = 3⁴).\n\nAz x³ együtthatója `(2x − 1)⁵`-ben: `C(5, 3)·2³·(−1)² = 80`.',
        pitfall: 'Mátrixokra (nem felcserélhető tényezőkre) hamis: `(A + B)² = A² + AB + BA + B²`. Az előjeleket se felejtsük: `(a − b)ⁿ`-ben a `b^k` tag előjele `(−1)ᵏ`.',
        related: ['kombinacio', 'pascal-haromszog', 'generatorfuggveny', 'hatvanyhalmaz'] },
      { id: 'pascal-haromszog', term: 'Pascal-háromszög és binomiális azonosságok', en: 'Pascal\'s triangle, binomial identities', topic: 'kombinatorika',
        short: 'A Pascal-háromszög n-edik sorának k-adik eleme C(n, k) (0-tól számozva); minden belső elem a fölötte lévő kettő összege: C(n, k) = C(n − 1, k − 1) + C(n − 1, k), ha 1 ≤ k ≤ n − 1.',
        visual: pasSvg, caption: 'A Pascal-háromszög első 7 sora: minden belső szám a fölötte álló kettő összege, a sorösszeg 2ⁿ.',
        text: '**Pascal-azonosság** kombinatorikusan: egy rögzített x elemet vagy kiválasztunk (a többiből még k − 1 kell: `C(n − 1, k − 1)`), vagy nem (`C(n − 1, k)`).\n\nTovábbi azonosságok:\n\n- **sorösszeg**: `Σ_k C(n, k) = 2ⁿ`;\n- **Vandermonde-azonosság**: `C(m + n, k) = Σ_j C(m, j)·C(n, k − j)`;\n- **hokiütő-azonosság**: `Σ_{i=k}^{n} C(i, k) = C(n + 1, k + 1)`;\n- `Σ_k C(n, k)² = C(2n, n)` (a Vandermonde-azonosság m = n = k esetén).\n\nA sorok szimmetrikusak és a közepükig nőnek (unimodálisak); a legnagyobb elem a középső: `C(n, ⌊n/2⌋)`.',
        example: '6. sor: 1, 6, 15, 20, 15, 6, 1; összege 64 = 2⁶. Hokiütő: `C(2, 2) + C(3, 2) + C(4, 2) + C(5, 2) = 1 + 3 + 6 + 10 = 20 = C(6, 3)`.',
        pitfall: 'A sorok és a helyek számozása 0-tól indul: a legfelső „1” a 0. sor, és a sor első eleme C(n, 0). 1-től számolva minden képlet eggyel elcsúszik.',
        related: ['kombinacio', 'binomialis-tetel', 'teljes-indukcio'] },
      { id: 'szitaformula', term: 'Szitaformula (logikai szita)', en: 'inclusion–exclusion principle', topic: 'kombinatorika',
        short: 'Véges A₁, …, Aₙ halmazok uniójának elemszáma a halmazok elemszámainak összege, mínusz a páronkénti metszetek, plusz a hármas metszetek elemszámai, és így tovább, váltakozó előjellel.',
        formulas: ['szita-f'],
        visual: vennSvg, caption: '1…100 közül a 2-vel, 3-mal vagy 5-tel osztható számok: a tartományokba írt elemszámok összege 74.',
        text: 'Az összeadási szabály általánosítása átfedő halmazokra. Gyakran a **komplementerét** kérdezik: az egyik tulajdonsággal sem rendelkező elemek száma `|U| − |A₁ ∪ … ∪ Aₙ|`.\n\nAlkalmazások:\n\n- **Euler-féle φ** levezetése (a prímosztókkal osztható számok kiszitálása);\n- **fixpontmentes permutációk** (elcserélések) száma: `Dₙ = n!·Σ_{k=0}^{n} (−1)ᵏ/k!`; nagy n-re `Dₙ/n! → 1/e`;\n- szürjektív függvények száma k eleműből n eleműbe: `Σ_{j=0}^{n} (−1)ʲ C(n, j)(n − j)ᵏ`;\n- felső korlátos ismétléses kombinációk.',
        example: '1…100 közül 2, 3 vagy 5 valamelyikével osztható: `⌊100/2⌋ + ⌊100/3⌋ + ⌊100/5⌋ − ⌊100/6⌋ − ⌊100/10⌋ − ⌊100/15⌋ + ⌊100/30⌋ = 50 + 33 + 20 − 16 − 10 − 6 + 3 = 74`. Egyikkel sem osztható: 26.\n\n4 levél, 4 boríték, egyik levél sem a sajátjába: `D₄ = 24 − 24 + 12 − 4 + 1 = 9`.',
        pitfall: 'Gyakori hiba a metszetek elhagyása (`|A ∪ B| = |A| + |B|` csak diszjunkt halmazokra igaz), vagy a többszörös metszetek előjelének eltévesztése. A metszet elemszáma oszthatóságnál a **legkisebb közös többszörössel** számolandó: 4-gyel és 6-tal osztható = 12-vel osztható, nem 24-gyel.',
        related: ['halmazmuveletek', 'szorzatszabaly', 'euler-fi', 'permutacio'] },
      { id: 'skatulyaelv', term: 'Skatulyaelv (Dirichlet-elv)', en: 'pigeonhole principle', topic: 'kombinatorika',
        short: 'Ha N tárgyat k skatulyába teszünk és N > k, akkor van olyan skatulya, amelybe legalább két tárgy kerül; általánosan valamelyikbe legalább ⌈N/k⌉ jut (k ≥ 1).',
        formulas: ['skatulya-f'],
        text: 'Egyszerű, de erős létezési érv: a nehéz rész a „skatulyák” ügyes megválasztása.\n\nAlkalmazások:\n\n- tömörítés: **nincs** veszteségmentes tömörítő, amely minden n bites fájlt rövidebbre képez (2ⁿ fájl, de csak `2ⁿ − 1` rövidebb bitsorozat);\n- hash-ütközés: ha a lehetséges kulcsok száma nagyobb a hash-értékekénél, ütközés biztosan van;\n- bármely n + 1 egész közül kettő különbsége osztható n-nel (n maradékosztály);\n- **Erdős–Szekeres-tétel**: bármely `n² + 1` különböző valós számból álló sorozatban van n + 1 hosszú monoton (növő vagy fogyó) részsorozat.',
        example: '100 hallgató közül `⌈100/12⌉ = 9` biztosan ugyanabban a hónapban született (ha mindegyik hónapra legfeljebb 8 jutna, az csak 96 fő).\n\nAz {1, 2, …, 2n} halmazból bárhogyan kiválasztott n + 1 szám között van két szomszédos (és így relatív prím) szám: a skatulyák az {1, 2}, {3, 4}, …, {2n − 1, 2n} párok.',
        pitfall: 'N = k esetén az elv semmit sem állít: 12 hallgató születhet mind a 12 különböző hónapban. Az elv azt sem mondja meg, **melyik** skatulyában van több tárgy.',
        related: ['szorzatszabaly', 'fuggveny', 'kongruencia'] },

      /* ----- Rekurziók és generátorfüggvények ----- */
      { id: 'linearis-rekurzio', term: 'Lineáris rekurzió és karakterisztikus egyenlet', en: 'linear recurrence relation, characteristic equation', topic: 'rekurzio',
        short: 'Az állandó együtthatós, homogén aₙ = p·aₙ₋₁ + q·aₙ₋₂ (q ≠ 0) rekurzió megoldása aₙ = c₁r₁ⁿ + c₂r₂ⁿ, ahol r₁ ≠ r₂ az r² = pr + q karakterisztikus egyenlet gyökei; kétszeres gyöknél aₙ = (c₁ + c₂n)rⁿ.',
        formulas: ['rekurzio-f'],
        text: 'A rekurzió (rekurzív sorozat) minden tagot a korábbiakból fejez ki; a sorozatot a rekurzió **és** a kezdeti értékek együtt határozzák meg (másodrendűnél kettő kell).\n\n**Módszer**:\n\n1. Az `aₙ = rⁿ` próbafüggvényt behelyettesítve `r² = pr + q` adódik.\n2. Különböző gyököknél az általános megoldás `c₁r₁ⁿ + c₂r₂ⁿ`; kétszeres gyöknél `(c₁ + c₂n)rⁿ`.\n3. c₁, c₂ a kezdeti értékekből (lineáris egyenletrendszer).\n\n**Inhomogén** eset (`aₙ = p·aₙ₋₁ + q·aₙ₋₂ + f(n)`): általános megoldás = homogén általános + egy partikuláris megoldás (f(n) alakjához illő próbafüggvénnyel).\n\nAz algoritmusok futási idejénél gyakori `T(n) = a·T(n/b) + f(n)` alakú rekurziókra a **mester-tétel** vonatkozik – lásd [[#/egyetem/algoritmusok|algoritmusok]].',
        example: '`aₙ = 5aₙ₋₁ − 6aₙ₋₂`, a₀ = 0, a₁ = 1: r = 2, 3; c₁ + c₂ = 0 és 2c₁ + 3c₂ = 1, így `aₙ = 3ⁿ − 2ⁿ`. Ellenőrzés a rekurzióval: 0, 1, 5, 19, 65, 211 – és 3⁵ − 2⁵ = 243 − 32 = 211.\n\n**Hanoi tornyai**: `hₙ = 2hₙ₋₁ + 1`, h₁ = 1. Partikuláris megoldás hₙ = −1, tehát `hₙ = c·2ⁿ − 1`, c = 1: `hₙ = 2ⁿ − 1` (1, 3, 7, 15, …).',
        pitfall: 'Kétszeres gyöknél a `c₁rⁿ + c₂rⁿ` alak hibás (valójában egyetlen szabad állandó, nem illeszthető két kezdeti értékhez): az n·rⁿ tag kell. Pl. `aₙ = 4aₙ₋₁ − 4aₙ₋₂` megoldása `(c₁ + c₂n)·2ⁿ`.',
        related: ['fibonacci', 'generatorfuggveny', 'teljes-indukcio', 'eros-indukcio'] },
      { id: 'fibonacci', term: 'Fibonacci-számok', en: 'Fibonacci numbers', topic: 'rekurzio',
        short: 'A Fibonacci-sorozatot F₀ = 0, F₁ = 1 és Fₙ = Fₙ₋₁ + Fₙ₋₂ (n ≥ 2) definiálja; zárt alakja a Binet-formula: Fₙ = (φⁿ − ψⁿ)/√5, ahol φ = (1 + √5)/2 és ψ = (1 − √5)/2.',
        text: 'A karakterisztikus egyenlet `r² = r + 1`, gyökei φ ≈ 1,618 (az aranymetszés aránya) és ψ ≈ −0,618. Mivel `|ψⁿ/√5| < 1/2` minden n ≥ 0-ra, **Fₙ a φⁿ/√5-höz legközelebbi egész**. Így Fₙ exponenciálisan nő, `Fₙ₊₁/Fₙ → φ`.\n\nTulajdonságok:\n\n- `lnko(Fₘ, Fₙ) = F_{lnko(m, n)}` – speciálisan a szomszédos tagok relatív prímek;\n- `F₁ + F₂ + … + Fₙ = Fₙ₊₂ − 1`;\n- egy 1 × n-es csík 1 × 1-es és 1 × 2-es lapokkal `Fₙ₊₁`-féleképpen rakható ki.\n\n**Lamé-tétel**: az euklideszi algoritmus lépésszáma akkor a legnagyobb, ha két szomszédos Fibonacci-számra futtatjuk, ezért a lépésszám a kisebbik szám jegyeinek számában lineáris.\n\nA naiv rekurzív program Fₙ kiszámításához kb. `φⁿ` hívást végez; dinamikus programozással n lépés is elég.',
        example: 'F₀…F₁₂: 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144. Binet-formulával: `φ¹⁰/√5 ≈ 122,99/2,236 ≈ 55,004`, kerekítve F₁₀ = 55.',
        pitfall: 'Az indexelés tankönyvenként eltér (F₁ = F₂ = 1 vagy F₀ = 0, F₁ = 1): képletek használata előtt ellenőrizd a kezdőértékeket. Lebegőpontos Binet-számolás nagy n-re (n ≳ 70) a kerekítési hiba miatt már hibás egészet adhat.',
        related: ['linearis-rekurzio', 'generatorfuggveny', 'lnko-euklidesz'] },
      { id: 'generatorfuggveny', term: 'Generátorfüggvény', en: 'generating function', topic: 'rekurzio',
        short: 'Az (aₙ) sorozat (közönséges) generátorfüggvénye az A(x) = Σ_{n≥0} aₙxⁿ formális hatványsor; a sorozatműveletek ennek algebrai műveleteinek felelnek meg, így rekurziók és leszámlálási feladatok algebrai úton oldhatók meg.',
        prereq: ['analizis/vegtelen-sor'],
        text: 'A **formális hatványsor** együtthatósorozatként kezelendő: összeadás és szorzás (konvolúció: `cₙ = Σ_{k=0}^{n} aₖbₙ₋ₖ`) értelmes konvergencia nélkül is. Ha x helyére számot helyettesítünk, már kell a konvergencia (pl. `1/(1 − x)`-nél |x| < 1).\n\nAlapsorok:\n\n- `1/(1 − x) = Σ xⁿ` (a csupa 1 sorozat);\n- `1/(1 − cx) = Σ cⁿxⁿ`;\n- `1/(1 − x)ᵏ = Σ C(n + k − 1, k − 1)·xⁿ` (ismétléses kombinációk);\n- `(1 + x)ⁿ = Σ C(n, k)xᵏ`.\n\n**Leszámlálás**: ha egy fajtából 0, 1, 2, … darab választható, a tényező `1 + x + x² + … = 1/(1 − x)`; független választások szorzódnak.\n\n**Rekurzió megoldása**: a rekurziót xⁿ-nel szorozva és összegezve A(x)-re algebrai egyenletet kapunk, majd parciális törtekre bontással kiolvassuk aₙ-t. Fibonacci-számokra `Σ Fₙxⁿ = x/(1 − x − x²)`.',
        example: 'Hányféleképpen fizethető ki 10 Ft 1, 2 és 5 Ft-os érmékkel (a sorrend nem számít)? Az x¹⁰ együtthatója `1/((1 − x)(1 − x²)(1 − x⁵))`-ben. 5-ösből 0, 1 vagy 2 darab: a maradék 10, 5, illetve 0 Ft-ot 1-esekkel és 2-esekkel 6, 3, illetve 1 módon fizethetjük ki, összesen **10** mód.',
        pitfall: 'A formális hatványsorokkal végzett algebrai lépések konvergencia nélkül is helyesek, de numerikus kiértékelésnél (pl. x = 2 behelyettesítése `1/(1 − x)`-be) a sor divergens, és az egyenlőség értelmetlen.',
        related: ['linearis-rekurzio', 'fibonacci', 'binomialis-tetel', 'ismetleses-kombinacio'] },

      /* ----- Számelmélet ----- */
      { id: 'oszthatosag', term: 'Oszthatóság és maradékos osztás', en: 'divisibility, division with remainder', topic: 'szamelmelet',
        short: 'a | b (a osztója b-nek), ha van olyan c egész, hogy b = a·c; a maradékos osztás tétele szerint bármely a egészhez és b ≠ 0 egészhez egyértelműen létezik q és r egész, hogy a = q·b + r és 0 ≤ r < |b|.',
        text: 'Az oszthatóság tulajdonságai (minden egészre):\n\n- `a | b` és `b | c` ⟹ `a | c` (tranzitív);\n- `a | b` és `a | c` ⟹ `a | (bx + cy)` minden x, y egészre;\n- 1 | a és a | 0 minden a-ra; 0 | a csak a = 0-ra.\n\nA **maradékos osztás** egyértelműségét a `0 ≤ r < |b|` feltétel biztosítja. Ez az euklideszi algoritmus, a kongruenciák és a számrendszerek alapja. Jelölés: `r = a mod b`.\n\nOszthatósági szabályok tízes számrendszerben: 3-mal és 9-cel a számjegyösszeg, 11-gyel a váltakozó előjelű számjegyösszeg szerint (mert 10 ≡ 1 (mod 9) és 10 ≡ −1 (mod 11)).',
        example: '−17 osztása 5-tel: `−17 = (−4)·5 + 3`, tehát q = −4, r = 3 (nem q = −3, r = −2, mert a maradék nem lehet negatív).\n\n3 | 123 456, mert a számjegyösszeg 21 osztható 3-mal.',
        pitfall: 'Programozási nyelvekben a `%` operátor negatív osztandónál eltérhet a matematikai definíciótól: JavaScriptben, C-ben és Javában `−17 % 5 = −2`, Pythonban 3. Moduláris aritmetikához a `((a % m) + m) % m` alak biztonságos (m > 0).',
        related: ['primszam', 'lnko-euklidesz', 'kongruencia', 'reszbenrendezes'] },
      { id: 'primszam', term: 'Prímszámok és a számelmélet alaptétele', en: 'prime numbers, fundamental theorem of arithmetic', topic: 'szamelmelet',
        short: 'Prímszám az 1-nél nagyobb egész, amelynek pontosan két pozitív osztója van (1 és önmaga); a számelmélet alaptétele szerint minden n ≥ 2 egész a tényezők sorrendjétől eltekintve egyértelműen írható fel prímek szorzataként.',
        text: 'Az 1 nem prím – különben az egyértelműség nem teljesülne (6 = 2·3 = 1·2·3).\n\n**Eukleidész-lemma**: ha p prím és `p | ab`, akkor `p | a` vagy `p | b`. (Összetett számra hamis: 6 | 4·9, de 6 ∤ 4 és 6 ∤ 9.) Ebből következik a felbontás **egyértelműsége**; a **létezés** erős indukcióval adódik.\n\n**Kanonikus alak**: `n = p₁^α₁·p₂^α₂·…·pₖ^αₖ`. Az osztók száma `d(n) = (α₁ + 1)(α₂ + 1)…(αₖ + 1)`.\n\n**Végtelen sok prím van** (Eukleidész): ha p₁, …, pₖ az összes prím, akkor `N = p₁p₂…pₖ + 1` egyikkel sem osztható (maradék 1), de N ≥ 2-nek van prímosztója – ellentmondás.\n\nPrímteszthez elég a `√n`-ig terjedő prímekkel próbálkozni: ha n összetett, van `√n`-nél nem nagyobb prímosztója.',
        example: '`360 = 2³·3²·5`, osztóinak száma `(3 + 1)(2 + 1)(1 + 1) = 24`.\n\nAz egyértelműség nem magától értetődő: a 3k + 1 alakú számok {1, 4, 7, 10, …} körében, amely szorzásra zárt, a 4, a 10 és a 25 nem bontható tovább, mégis `100 = 4·25 = 10·10` – két különböző „prímfelbontás”.',
        pitfall: 'Eukleidész bizonyítása **nem** állítja, hogy p₁…pₖ + 1 prím: `2·3·5·7·11·13 + 1 = 30 031 = 59·509`. Csak annyi következik, hogy van új prímosztója.',
        related: ['oszthatosag', 'eros-indukcio', 'indirekt-bizonyitas', 'kis-fermat', 'euler-fi'] },
      { id: 'lnko-euklidesz', term: 'Legnagyobb közös osztó és euklideszi algoritmus', en: 'greatest common divisor, Euclidean algorithm', topic: 'szamelmelet',
        short: 'Az a és b egészek (nem mindkettő 0) legnagyobb közös osztója, lnko(a, b), a közös osztók közül a legnagyobb; az euklideszi algoritmus az lnko(a, b) = lnko(b, a mod b) (b ≠ 0) lépést ismétli, amíg a maradék 0 nem lesz, és az utolsó nem nulla maradék az lnko.',
        text: 'A lépés helyessége: a és b közös osztói pontosan ugyanazok, mint b és `a − qb` közös osztói. A maradékok szigorúan csökkenő nemnegatív egészek, így az algoritmus véges sok lépésben megáll.\n\n**Lépésszám**: a **Lamé-tétel** szerint legfeljebb kb. ötször annyi osztás kell, ahány jegyű (tízes számrendszerben) a kisebbik szám – a legrosszabb eset a szomszédos Fibonacci-számok. Ezért a módszer több száz jegyű számokra is gyors (RSA).\n\nA legnagyobb közös osztó minden közös osztónak többszöröse. A **legkisebb közös többszörös** pozitív a, b-re: `lkkt(a, b) = a·b / lnko(a, b)`. a és b **relatív prím**, ha lnko(a, b) = 1.\n\nMegállapodás: lnko(a, 0) = |a| (a ≠ 0); az lnko(0, 0) nem értelmezett (vagy 0-nak tekintik).',
        example: 'lnko(252, 198):\n\n- 252 = 1·198 + 54\n- 198 = 3·54 + 36\n- 54 = 1·36 + 18\n- 36 = 2·18 + 0\n\nTehát lnko = 18, és `lkkt = 252·198/18 = 2772`.',
        pitfall: 'A prímtényezős felbontásból is kiolvasható az lnko, de nagy számokra a felbontás (faktorizáció) reménytelenül lassú – az euklideszi algoritmus viszont gyors. Az `lnko·lkkt = ab` összefüggés csak **két** számra érvényes, háromra nem.',
        related: ['bezout', 'oszthatosag', 'fibonacci', 'modularis-inverz'] },
      { id: 'bezout', term: 'Bézout-azonosság és bővített euklideszi algoritmus', en: 'Bézout\'s identity, extended Euclidean algorithm', topic: 'szamelmelet',
        short: 'Ha a és b egészek, nem mindkettő 0, akkor léteznek x, y egészek, hogy a·x + b·y = lnko(a, b); az x, y együtthatókat a bővített euklideszi algoritmus adja meg.',
        formulas: ['bezout-f'],
        text: 'Az lnko(a, b) a legkisebb **pozitív** egész, amely `ax + by` alakban felírható.\n\n**Bővített euklideszi algoritmus**: az euklideszi algoritmus maradékait visszafelé behelyettesítve (vagy menet közben az `rᵢ = a·xᵢ + b·yᵢ` együtthatókat nyilvántartva) kapjuk x-et és y-t.\n\n**Lineáris diofantoszi egyenlet**: `ax + by = c` pontosan akkor oldható meg egészekben, ha `d = lnko(a, b) | c`. Ha (x₀, y₀) egy megoldás, az összes: `x = x₀ + (b/d)·t`, `y = y₀ − (a/d)·t`, t ∈ ℤ.',
        example: 'lnko(252, 198) = 18 visszahelyettesítéssel:\n\n`18 = 54 − 36 = 54 − (198 − 3·54) = 4·54 − 198 = 4·(252 − 198) − 198 = 4·252 − 5·198`.\n\nEllenőrzés: 1008 − 990 = 18. A `252x + 198y = 20` egyenletnek nincs egész megoldása, mert 18 ∤ 20.',
        pitfall: 'Az (x, y) pár nem egyértelmű: (4, −5) mellett (4 + 11, −5 − 14) = (15, −19) is jó (b/d = 11, a/d = 14). A Bézout-azonosság nem állítja, hogy x és y pozitív.',
        related: ['lnko-euklidesz', 'modularis-inverz', 'linearis-kongruencia', 'kinai-maradektetel'] },
      { id: 'kongruencia', term: 'Kongruencia és maradékosztályok', en: 'congruence modulo m, residue classes', topic: 'szamelmelet',
        short: 'Rögzített m ≥ 1 egészre a ≡ b (mod m), ha m | a − b, azaz a és b m-mel osztva ugyanazt a maradékot adja; ez ekvivalenciareláció, és összeadással, kivonással, szorzással, hatványozással felcserélhető.',
        text: 'Ha `a ≡ b` és `c ≡ d (mod m)`, akkor `a + c ≡ b + d`, `a − c ≡ b − d`, `ac ≡ bd`, és `aᵏ ≡ bᵏ (mod m)` (k ≥ 0 egész). Ezért nagy hatványok maradéka redukálgatással számolható.\n\nAz osztályok (**maradékosztályok**) ℤₘ = {[0], [1], …, [m − 1]}; ezeken az összeadás és a szorzás jól definiált.\n\n**Osztás** csak feltétellel: `ac ≡ bc (mod m)`-ből\n\n- `a ≡ b (mod m)` következik, ha lnko(c, m) = 1;\n- általában csak `a ≡ b (mod m/d)`, ahol d = lnko(c, m).\n\nHa m prím, ℤₘ test: minden nem nulla elemnek van inverze.',
        example: '7²⁰²⁶ utolsó jegye (mod 10): 7¹ ≡ 7, 7² ≡ 9, 7³ ≡ 3, 7⁴ ≡ 1, a ciklus hossza 4. 2026 = 4·506 + 2, tehát `7²⁰²⁶ ≡ 7² ≡ 9`, az utolsó jegy 9.',
        pitfall: 'Egyszerűsítés feltétel nélkül hibás: `2·3 ≡ 2·1 (mod 4)` (6 és 2 maradéka egyaránt 2), de `3 ≢ 1 (mod 4)`. Helyesen csak `3 ≡ 1 (mod 2)` következik (d = 2). A kitevőt **nem** szabad mod m redukálni: `2¹² = 4096 ≡ 6 (mod 10)`, de `2^(12 mod 10) = 2² = 4` – kitevőnél legfeljebb φ(m) szerinti redukció jöhet szóba (Euler–Fermat, relatív prím alapnál).',
        related: ['ekvivalenciarelacio', 'oszthatosag', 'linearis-kongruencia', 'euler-fermat', 'skatulyaelv'] },
      { id: 'linearis-kongruencia', term: 'Lineáris kongruencia', en: 'linear congruence', topic: 'szamelmelet',
        short: 'Az ax ≡ b (mod m) kongruencia (m ≥ 1) pontosan akkor oldható meg, ha d = lnko(a, m) osztója b-nek; ekkor modulo m pontosan d megoldása van, amelyek modulo m/d egyetlen osztályt alkotnak.',
        text: '**Megoldás menete**:\n\n1. d = lnko(a, m) kiszámítása; ha d ∤ b, nincs megoldás.\n2. Osszuk el mindhárom számot d-vel: `(a/d)·x ≡ b/d (mod m/d)`, itt már lnko(a/d, m/d) = 1.\n3. Szorozzunk `(a/d)` modulo `m/d` inverzével: `x ≡ x₀ (mod m/d)`.\n4. Modulo m a megoldások: `x₀, x₀ + m/d, …, x₀ + (d − 1)·m/d`.\n\nA feladat ekvivalens az `ax + my = b` diofantoszi egyenlettel, ezért a Bézout-azonosság dönti el a megoldhatóságot.',
        example: '`6x ≡ 4 (mod 10)`: d = 2 | 4, így `3x ≡ 2 (mod 5)`. 3 inverze mod 5 a 2 (3·2 = 6 ≡ 1), tehát `x ≡ 4 (mod 5)`, modulo 10: x ≡ 4 vagy 9. Ellenőrzés: 6·4 = 24 ≡ 4, 6·9 = 54 ≡ 4.\n\n`6x ≡ 3 (mod 10)`-nek nincs megoldása, mert 2 ∤ 3 (6x mindig páros, és m = 10 is páros).',
        pitfall: 'Ha a d-vel való osztás után a modulust nem osztjuk el, a megoldások fele elveszik. A „megoldás” mindig maradékosztály (vagy több osztály), nem egyetlen szám.',
        related: ['kongruencia', 'modularis-inverz', 'bezout', 'kinai-maradektetel'] },
      { id: 'modularis-inverz', term: 'Moduláris inverz', en: 'modular multiplicative inverse', topic: 'szamelmelet',
        short: 'Az a egész inverze modulo m (m ≥ 2) olyan x, amelyre a·x ≡ 1 (mod m); ez pontosan akkor létezik, ha lnko(a, m) = 1, és ekkor modulo m egyértelmű.',
        text: '**Létezés**: ha lnko(a, m) = 1, a Bézout-azonosság szerint `ax + my = 1`, így `ax ≡ 1 (mod m)`. Ha d = lnko(a, m) > 1, akkor `ax − 1` nem lehet osztható m-mel, mert d | ax, de d ∤ 1.\n\n**Kiszámítás**:\n\n- bővített euklideszi algoritmussal: `O(log m)` lépés – a gyakorlatban ez a módszer;\n- ha m = p prím: a kis Fermat-tétel szerint `a⁻¹ ≡ a^{p−2} (mod p)`.\n\nAz RSA-ban a titkos kitevő d a nyilvános e inverze modulo φ(n) (vagy λ(n)): `e·d ≡ 1` – lásd [[#/egyetem/msc-kripto|kriptográfia]].',
        example: '7 inverze modulo 26: 26 = 3·7 + 5, 7 = 1·5 + 2, 5 = 2·2 + 1. Visszafelé: `1 = 5 − 2·2 = 5 − 2·(7 − 5) = 3·5 − 2·7 = 3·(26 − 3·7) − 2·7 = 3·26 − 11·7`, tehát `7⁻¹ ≡ −11 ≡ 15 (mod 26)`. Ellenőrzés: 7·15 = 105 = 4·26 + 1.',
        pitfall: 'A 4-nek nincs inverze modulo 26 (lnko = 2): 4x mindig páros, sosem ≡ 1. Az `1/a` valós tört (pl. 1/7 ≈ 0,142857) semmi köze a moduláris inverzhez.',
        related: ['bezout', 'linearis-kongruencia', 'kis-fermat', 'kinai-maradektetel'] },
      { id: 'euler-fi', term: 'Euler-féle φ függvény', en: 'Euler\'s totient function', topic: 'szamelmelet',
        short: 'φ(n) az 1, 2, …, n számok közül az n-hez relatív prímek száma (n ≥ 1); kiszámítása φ(n) = n·∏(1 − 1/p) az n különböző p prímosztóira, és φ(mn) = φ(m)φ(n), ha lnko(m, n) = 1.',
        formulas: ['euler-phi-f'],
        text: 'φ(n) egyben ℤₙ **invertálható** elemeinek (a redukált maradékrendszernek) a száma.\n\nKépletek:\n\n- p prímre `φ(p) = p − 1`;\n- prímhatványra `φ(pᵏ) = pᵏ − pᵏ⁻¹` (a p-vel osztható számokat hagyjuk el);\n- multiplikativitás relatív prím tényezőkre (a kínai maradéktételből);\n- ebből a szorzatképlet; a szitaformulával is levezethető.\n\nTovábbi összefüggés (Gauss): `Σ_{d | n} φ(d) = n`.',
        example: '`φ(36) = 36·(1/2)·(2/3) = 12`. `φ(10) = 4`: az 1, 3, 7, 9. RSA-hoz: n = p·q = 11·13 = 143, `φ(143) = 10·12 = 120`.',
        pitfall: 'A multiplikativitás feltétele lnko(m, n) = 1: `φ(4) = 2`, de `φ(2)·φ(2) = 1`. A szorzatképletben minden prímosztó **egyszer** szerepel, a kitevőtől függetlenül.',
        related: ['euler-fermat', 'szitaformula', 'primszam', 'kongruencia'] },
      { id: 'kis-fermat', term: 'Kis Fermat-tétel', en: 'Fermat\'s little theorem', topic: 'szamelmelet',
        short: 'Ha p prím és a olyan egész, amelyre p ∤ a, akkor a^{p−1} ≡ 1 (mod p); ezzel ekvivalens alak, hogy minden a egészre aᵖ ≡ a (mod p).',
        text: '**Bizonyításvázlat**: p ∤ a esetén az a, 2a, …, (p − 1)a számok maradékai modulo p az 1, …, p − 1 egy permutációját adják (ha ia ≡ ja, akkor p | (i − j)a, és Eukleidész-lemma szerint p | i − j). A szorzatukat összevetve `a^{p−1}·(p − 1)! ≡ (p − 1)!`, és (p − 1)! invertálható mod p.\n\n**Mindkét feltétel kell**:\n\n- p ∤ a: a = p-re `p^{p−1} ≡ 0`, nem 1;\n- p prím: összetett modulusnál általában hamis, pl. `2³ = 8 ≡ 2 ≢ 1 (mod 4)`.\n\n**A megfordítás hamis**: ha `a^{n−1} ≡ 1 (mod n)`, n még lehet összetett (**álprím**). A **Carmichael-számok** (legkisebb 561 = 3·11·17) minden hozzájuk relatív prím a-ra átmennek a teszten. A gyakorlati prímtesztek (Miller–Rabin) ezért erősebb feltételt vizsgálnak.',
        example: '`3¹⁰⁰ mod 7`: 7 prím, 7 ∤ 3, így 3⁶ ≡ 1. 100 = 6·16 + 4, tehát `3¹⁰⁰ ≡ 3⁴ = 81 ≡ 4 (mod 7)`.\n\nÁlprím: 341 = 11·31 összetett, mégis `2³⁴⁰ ≡ 1 (mod 341)`.',
        pitfall: 'A tétel kitevőt csak p − 1 szerint enged redukálni, és csak p ∤ a esetén. A Fermat-teszt „átment” eredménye nem bizonyítja, hogy a szám prím.',
        related: ['euler-fermat', 'primszam', 'modularis-inverz', 'kongruencia'] },
      { id: 'euler-fermat', term: 'Euler–Fermat-tétel', en: 'Euler\'s theorem', topic: 'szamelmelet',
        short: 'Ha m ≥ 1 egész és lnko(a, m) = 1, akkor a^{φ(m)} ≡ 1 (mod m); prím modulusra ez a kis Fermat-tétel.',
        formulas: ['euler-fermat-f'],
        text: 'A bizonyítás a kis Fermat-tételéhez hasonló: a redukált maradékrendszer φ(m) elemét a-val szorozva ugyanennek egy permutációját kapjuk.\n\n**Hatványozás modulo m**: ha lnko(a, m) = 1, a kitevő φ(m) szerint redukálható: `aᵏ ≡ a^{k mod φ(m)}`. Nagy kitevőhöz a **gyorshatványozás** (ismételt négyzetre emelés) `O(log k)` szorzást használ.\n\n**RSA**: n = pq, e·d ≡ 1 (mod φ(n)); a visszafejtés `(mᵉ)ᵈ ≡ m (mod n)` helyessége lnko(m, n) = 1 esetén közvetlenül az Euler–Fermat-tételből, a többi m-re a kis Fermat-tételből és a kínai maradéktételből következik.\n\nA φ(m) kitevő nem mindig a legkisebb jó kitevő: a legkisebb k ≥ 1-et, amelyre `aᵏ ≡ 1`, a **rendjének** hívjuk, és ez φ(m) osztója.',
        example: '`7²²² mod 10`: lnko(7, 10) = 1, φ(10) = 4, 222 ≡ 2 (mod 4), tehát `7²²² ≡ 7² = 49 ≡ 9 (mod 10)`.',
        pitfall: 'Relatív prím feltétel nélkül hamis: lnko(2, 10) = 2, és `2⁴ = 16 ≡ 6 (mod 10)`. Az ilyen alapoknál a kínai maradéktétellel külön kell számolni a prímhatvány-modulusokra.',
        related: ['kis-fermat', 'euler-fi', 'kongruencia', 'kinai-maradektetel'] },
      { id: 'kinai-maradektetel', term: 'Kínai maradéktétel', en: 'Chinese remainder theorem', topic: 'szamelmelet',
        short: 'Ha az m₁, …, mₖ ≥ 1 modulusok páronként relatív prímek, akkor az x ≡ aᵢ (mod mᵢ), i = 1, …, k kongruenciarendszernek bármely a₁, …, aₖ esetén van megoldása, és az modulo M = m₁·m₂·…·mₖ egyértelmű.',
        text: '**Konstrukció**: legyen `Mᵢ = M/mᵢ` és `yᵢ` az Mᵢ inverze modulo mᵢ (létezik, mert lnko(Mᵢ, mᵢ) = 1). Ekkor\n\n`x ≡ a₁M₁y₁ + a₂M₂y₂ + … + aₖMₖyₖ (mod M)`.\n\nA j-edik kongruenciánál az i ≠ j tagok eltűnnek (mⱼ | Mᵢ), az `aⱼMⱼyⱼ ≡ aⱼ`.\n\n**Ha a modulusok nem relatív prímek**: két kongruencia, `x ≡ a₁ (mod m₁)` és `x ≡ a₂ (mod m₂)`, pontosan akkor oldható meg, ha `a₁ ≡ a₂ (mod lnko(m₁, m₂))`, és a megoldás modulo lkkt(m₁, m₂) egyértelmű.\n\nAlkalmazások: nagy számok maradékos számolása kis modulusokon párhuzamosan, RSA-visszafejtés gyorsítása (CRT-RSA), a φ multiplikativitásának bizonyítása.',
        example: '`x ≡ 2 (mod 3)`, `x ≡ 3 (mod 5)`, `x ≡ 2 (mod 7)` (Szun-ce feladata): M = 105, M₁ = 35, M₂ = 21, M₃ = 15; 35 ≡ 2 (mod 3), inverze 2; 21 ≡ 1 (mod 5) és 15 ≡ 1 (mod 7), inverzük 1. `x ≡ 2·35·2 + 3·21·1 + 2·15·1 = 233 ≡ 23 (mod 105)`. Ellenőrzés: 23 = 7·3 + 2 = 4·5 + 3 = 3·7 + 2.',
        pitfall: 'Nem relatív prím modulusoknál a rendszer lehet ellentmondásos: `x ≡ 1 (mod 4)` és `x ≡ 2 (mod 6)` megoldhatatlan, mert az első szerint x páratlan, a második szerint páros (1 ≢ 2 mod lnko(4, 6) = 2).',
        related: ['modularis-inverz', 'bezout', 'euler-fermat', 'linearis-kongruencia'] },

      /* ----- Gráfelmélet ----- */
      { id: 'graf', term: 'Gráf és alapfogalmai', en: 'graph, basic notions', topic: 'graf',
        short: 'A G = (V, E) gráf csúcsok V halmazából és élek E halmazából áll, ahol minden él két csúcsot köt össze; egyszerű a gráf, ha nincs benne hurokél és többszörös él.',
        text: 'Változatok:\n\n- **egyszerű gráf**: az élek a csúcsok kételemű részhalmazai;\n- **multigráf**: többszörös élek (és esetleg hurokélek) megengedettek;\n- **irányított gráf**: az élek rendezett párok (u, v);\n- **súlyozott gráf**: az élekhez számok tartoznak.\n\nNevezetes gráfok: **Kₙ** teljes gráf (minden pár szomszédos, `C(n, 2)` él), **Cₙ** kör (n ≥ 3), **Pₙ** út, **Kₘ,ₙ** teljes páros gráf, **Qₙ** n dimenziós kocka.\n\n**Részgráf**: csúcsok és élek egy részhalmaza; **feszített részgráf**: a kiválasztott csúcsok közötti összes él. Két gráf **izomorf**, ha csúcsaik között van az élszomszédságot megőrző bijekció.\n\nGépi ábrázolás: **szomszédsági mátrix** (n × n) vagy **szomszédsági lista** – lásd [[#/egyetem/algoritmusok|algoritmusok]].',
        example: 'Egy n csúcsú egyszerű gráfnak legfeljebb `C(n, 2)` éle van; K₅-nek 10. Az {1, 2, 3, 4} csúcshalmazon `2^{C(4,2)} = 2⁶ = 64` különböző (címkézett) egyszerű gráf van – minden csúcspárról eldöntjük, hogy él-e.',
        pitfall: 'A „gráf” szó tankönyvenként jelenthet egyszerű gráfot vagy multigráfot – a tételek (pl. e ≤ 3v − 6) feltételei ettől függenek. Az izomorf gráfok rajza nagyon különböző lehet; az izomorfia nem a rajz tulajdonsága.',
        related: ['fokszam', 'osszefuggoseg', 'paros-graf', 'fa'] },
      { id: 'fokszam', term: 'Fokszám és kézfogás-lemma', en: 'degree, handshaking lemma', topic: 'graf',
        short: 'Egy csúcs fokszáma, d(v), a rá illeszkedő élek száma (hurokél kétszer számít); bármely véges gráfban a fokszámok összege az élszám kétszerese, ezért a páratlan fokú csúcsok száma páros.',
        formulas: ['kezfogas-f'],
        text: 'A lemma kettős leszámlálás: az (él, végpont) párokat egyszer csúcsonként (Σ d(v)), egyszer élenként (2|E|) számoljuk.\n\n**Fokszámsorozat**: a fokszámok listája. Egy sorozat egyszerű gráf fokszámsorozata (**grafikus**), ha van hozzá egyszerű gráf. Ennek **szükséges** feltétele a páros összeg, de **nem elégséges**; pontos feltételt a Havel–Hakimi-algoritmus és az Erdős–Gallai-tétel ad.\n\nJelölések: δ(G) a minimális, Δ(G) a maximális fokszám; **k-reguláris** a gráf, ha minden fok k. Minden legalább 2 csúcsú egyszerű gráfban van két azonos fokú csúcs (skatulyaelv: a 0 és az n − 1 fok nem fordulhat elő egyszerre).',
        example: 'Lehet-e egy 7 fős társaságban mindenkinek pontosan 3 ismerőse? A fokszámösszeg 7·3 = 21 páratlan volna – **nem lehet**.\n\nA (3, 3, 1, 1) sorozat összege 8 páros, mégsem grafikus: a két 3-adfokú csúcs mindhárom másikkal szomszédos lenne, így az 1-esek foka legalább 2.',
        pitfall: 'A páros fokszámösszeg csak szükséges feltétel. Multigráfban a (3, 3, 1, 1) megvalósítható (két csúcs közé két párhuzamos él), egyszerű gráfban nem – a feltétel a gráfosztálytól függ.',
        related: ['graf', 'euler-kor', 'hamilton-kor', 'paros-graf'] },
      { id: 'osszefuggoseg', term: 'Séta, út, kör, összefüggőség', en: 'walk, path, cycle, connectivity', topic: 'graf',
        short: 'Séta élek láncolata; út az a séta, amelyben nem ismétlődik csúcs, kör az a zárt séta (legalább 3 hosszú egyszerű gráfban), amelyben csak a kezdő- és végpont azonos; a gráf összefüggő, ha bármely két csúcsa között van út.',
        text: 'Fogalmak:\n\n- **séta**: v₀, e₁, v₁, …, eₖ, vₖ, ahol eᵢ a vᵢ₋₁ és vᵢ közötti él;\n- **vonal** (nyom): séta ismétlődő él nélkül;\n- **út**: séta ismétlődő csúcs nélkül;\n- **kör**: zárt vonal, amelyben a kezdő/végponton kívül nincs ismétlődő csúcs.\n\nMinden u–v sétából kiválasztható u–v út (a köröket kivágva). Az „út köti össze” ekvivalenciareláció a csúcsokon; osztályai az **összefüggő komponensek**.\n\nTételek (egyszerű gráfra, n csúcs):\n\n- összefüggő gráfnak legalább n − 1 éle van;\n- ha az élszám több, mint `C(n − 1, 2)`, a gráf összefüggő.\n\nAz összefüggőség BFS-sel vagy DFS-sel `O(|V| + |E|)` időben eldönthető.',
        example: 'n = 5 csúcson `C(4, 2) = 6` él még nem garantálja az összefüggőséget: K₄ + egy izolált csúcs 6 éles és nem összefüggő. 7 éllel viszont minden 5 csúcsú egyszerű gráf összefüggő.',
        pitfall: 'A `C(n − 1, 2)` korlát csak **egyszerű** gráfra igaz: két csúcs között 100 párhuzamos él + egy izolált csúcs multigráfban sem összefüggő. A terminológia (út/vonal/séta) tankönyvenként eltér – mindig a definíció számít.',
        related: ['graf', 'fa', 'euler-kor', 'ekvivalenciarelacio'] },
      { id: 'euler-kor', term: 'Euler-kör és Euler-vonal', en: 'Eulerian circuit and Eulerian trail', topic: 'graf',
        short: 'Egy véges (multi)gráfban, amely az izolált csúcsoktól eltekintve összefüggő, pontosan akkor van zárt Euler-vonal (minden élen pontosan egyszer áthaladó zárt vonal), ha minden csúcs foka páros; nyílt Euler-vonal pontosan akkor van, ha pontosan két páratlan fokú csúcs van.',
        visual: houseSvg, caption: '„A kis ház” egy vonallal megrajzolható: két páratlan fokú csúcs van (A és B), így van nyílt Euler-vonal, és az csak A-ban vagy B-ben kezdődhet.',
        text: '**Szükségesség**: a bejárás minden közbülső áthaladáskor egy be- és egy kimenő élt használ el, így a közbülső csúcsok foka páros; nyílt vonalnál a kezdő- és végpont foka páratlan.\n\n**Elégségesség**: Hierholzer algoritmusa – egy körből indulva a még fel nem használt éleken talált köröket befűzzük –, `O(|E|)` időben megtalálja a vonalat.\n\nTörténet: **königsbergi hidak** (Euler, 1736): 4 városrész, 7 híd; a fokszámok 5, 3, 3, 3 – négy páratlan fokú csúcs, így nincs olyan séta, amely minden hídon pontosan egyszer megy át. Ezt tekintik a gráfelmélet kezdetének.\n\nIrányított gráfban: zárt Euler-vonal pontosan akkor van, ha (az izolált csúcsokat leszámítva) gyengén összefüggő, és minden csúcsra a be- és kifok egyenlő.',
        example: '„A kis ház” (ábra): fokszámok A 3, B 3, C 4, D 4, E 2, összegük 16 = 2·8 él. Egy Euler-vonal: A–B–C–A–D–C–E–D–B.',
        pitfall: 'Az összefüggőség nem hagyható el: két diszjunkt háromszög minden csúcsa 2-edfokú, mégsincs Euler-kör. Az Euler-kör **élekre**, a Hamilton-kör **csúcsokra** vonatkozik – az előbbire egyszerű feltétel van, az utóbbira nincs.',
        related: ['fokszam', 'hamilton-kor', 'osszefuggoseg'] },
      { id: 'hamilton-kor', term: 'Hamilton-kör, Dirac- és Ore-tétel', en: 'Hamiltonian cycle, Dirac\'s and Ore\'s theorems', topic: 'graf',
        short: 'A Hamilton-kör a gráf minden csúcsán pontosan egyszer áthaladó kör; létezésére nincs ismert hatékony jellemzés (a döntési probléma NP-teljes), de elégséges feltételek vannak: Dirac-tétel (egyszerű gráf, n ≥ 3, minden fok ≥ n/2) és Ore-tétel (egyszerű gráf, n ≥ 3, bármely két nem szomszédos u, v-re d(u) + d(v) ≥ n).',
        text: '**Elégséges** feltételek (n ≥ 3 csúcsú egyszerű gráfra):\n\n- **Dirac** (1952): `δ(G) ≥ n/2`;\n- **Ore** (1960): minden nem szomszédos u, v párra `d(u) + d(v) ≥ n` – ez a Dirac-tételt általánosítja.\n\nEzek **nem szükségesek**: a C₆ kör maga Hamilton-kör, holott minden fok 2 < 3.\n\n**Szükséges** feltétel: ha a gráfnak van Hamilton-köre, akkor bármely k ≥ 1 csúcs elhagyása után legfeljebb k komponens marad. Páros gráfban Hamilton-körhöz a két osztály egyforma méretű kell legyen.\n\nAlkalmazás: az **utazó ügynök problémája** (TSP) a legrövidebb Hamilton-kör keresése súlyozott teljes gráfban – NP-nehéz, közelítő és heurisztikus algoritmusokkal oldják meg.',
        example: 'K₂,₃-nak nincs Hamilton-köre: a 2 elemű osztályt elhagyva 3 izolált csúcs marad, 3 > 2.\n\nA Petersen-gráf (10 csúcs, 3-reguláris) sem Hamilton-gráf; a Dirac-feltétel itt sem teljesül (3 < 5), de ez önmagában még nem bizonyítaná a nemlétezést.',
        pitfall: 'Az n ≥ 3 feltétel kell: K₂-ben minden fok 1 ≥ 2/2, mégsincs Hamilton-kör (két csúcson nincs kör). Ha a Dirac- vagy Ore-feltétel nem teljesül, abból **nem** következik, hogy nincs Hamilton-kör.',
        related: ['euler-kor', 'fokszam', 'paros-graf', 'osszefuggoseg'] },
      { id: 'fa', term: 'Fa és feszítőfa', en: 'tree, spanning tree', topic: 'graf',
        short: 'A fa összefüggő, körmentes gráf; n ≥ 1 csúcsú gráfra ekvivalens: fa ⟺ összefüggő és n − 1 éle van ⟺ körmentes és n − 1 éle van ⟺ bármely két csúcsa között pontosan egy út van.',
        text: 'További jellemzések: a fa **minimálisan összefüggő** (bármely él elhagyása szétvágja), és **maximálisan körmentes** (bármely új él kört hoz létre).\n\nTulajdonságok:\n\n- minden legalább 2 csúcsú fának van legalább 2 levele (1-edfokú csúcsa);\n- c komponensű erdő (körmentes gráf) élszáma `n − c`;\n- minden fa páros gráf.\n\n**Feszítőfa**: a gráf összes csúcsát tartalmazó részgráf, amely fa. Egy gráfnak pontosan akkor van feszítőfája, ha összefüggő. A minimális súlyú feszítőfát Kruskal vagy Prim algoritmusa adja (lásd [[#/egyetem/algoritmusok|algoritmusok]]).\n\nA **gyökeres fa** (kijelölt gyökérrel) az informatika alapstruktúrája: könyvtárfa, keresőfa, kupac, szintaxisfa.',
        example: 'Egy 10 csúcsú fának 9 éle van. Ha egy összefüggő gráfnak 10 csúcsa és 12 éle van, akkor egy feszítőfájához 12 − 9 = 3 élt kell elhagyni (ennyi a ciklomatikus szám).',
        pitfall: 'Az n − 1 él önmagában nem elég: a háromszög és egy izolált csúcs együtt 4 csúcs, 3 él, mégsem fa (nem összefüggő, és van köre). A három tulajdonságból (összefüggő, körmentes, n − 1 él) bármely kettő kell.',
        related: ['cayley-tetel', 'osszefuggoseg', 'paros-graf', 'teljes-indukcio'] },
      { id: 'cayley-tetel', term: 'Cayley-tétel és Prüfer-kód', en: 'Cayley\'s formula, Prüfer sequence', topic: 'graf',
        short: 'Az {1, …, n} címkézett csúcshalmazon (n ≥ 1) pontosan n^{n−2} különböző fa van; n ≥ 2 esetén a Prüfer-kód kölcsönösen egyértelmű megfeleltetést ad e fák és az n − 2 hosszú, {1, …, n}-beli elemekből álló sorozatok között.',
        formulas: ['cayley-f'],
        visual: pruSvg, caption: 'Prüfer-kódolás: mindig a legkisebb címkéjű levelet töröljük, és a szomszédját írjuk fel, amíg 2 csúcs nem marad.',
        text: '**Prüfer-kódolás** (n ≥ 3): amíg kettőnél több csúcs van, töröljük a legkisebb címkéjű levelet, és írjuk fel a szomszédját. Egy csúcs pontosan `d(v) − 1`-szer szerepel a kódban, így a levelek nem fordulnak elő benne.\n\n**Visszaállítás**: a kódból kiolvasható minden fokszám; a lépésenként legkisebb, a kód hátralévő részében nem szereplő, még fel nem használt csúcsot kötjük a kód soron következő eleméhez, végül a maradék két csúcsot összekötjük.\n\nMivel a kód n − 2 helyére egymástól függetlenül n-féle címke kerülhet, a fák száma `n^{n−2}`. Ez egyben Kₙ feszítőfáinak száma; tetszőleges gráf feszítőfáinak számát a **Kirchhoff-féle mátrix-fa tétel** adja.',
        example: 'A ábrán látható fa (élek: 1–4, 2–4, 3–4, 4–5, 5–6) Prüfer-kódja (4, 4, 4, 5): a 4 háromszor szerepel (foka 4), az 5 egyszer (foka 2).\n\nn = 4: `4² = 16` címkézett fa – 12 út (4!/2) és 4 csillag (a középpont 4-féle).',
        pitfall: 'A képlet **címkézett** fákat számol: izomorfia erejéig 4 csúcson csak 2 fa van (út és csillag), 6 csúcson 6 – nem 6⁴ = 1296. A Prüfer-kódolásnál mindig a **legkisebb** levél törlendő, különben a kód nem egyértelmű.',
        related: ['fa', 'graf', 'variacio'] },
      { id: 'paros-graf', term: 'Páros gráf', en: 'bipartite graph', topic: 'graf',
        short: 'Egy gráf páros, ha csúcshalmaza két osztályra bontható úgy, hogy minden él a két osztály között fut; egy gráf pontosan akkor páros, ha nincs benne páratlan hosszú kör (Kőnig Dénes tétele).',
        text: '**Bizonyításvázlat**: ha nincs páratlan kör, egy komponensben rögzítsünk egy r csúcsot, és osszuk a csúcsokat r-től mért távolságuk paritása szerint. Egy osztályon belüli él páratlan kört zárna be. Fordítva: egy páros gráfban minden kör felváltva lép a két osztály között, ezért páros hosszú.\n\n**Algoritmus**: BFS-sel két színnel színezzük a csúcsokat; ha két szomszéd azonos színt kap, páratlan kört találtunk. Futási idő `O(|V| + |E|)`.\n\nPéldák: fák, páros hosszú körök, a Qₙ kocka, a Kₘ,ₙ teljes páros gráf (`m·n` él). Modellezési szerep: hozzárendelési feladatok (dolgozók–munkák, hallgatók–témák).\n\nPáros gráf ⟺ kromatikus száma legfeljebb 2.',
        example: 'C₆ páros (a csúcsok felváltva két osztályba kerülnek), C₅ nem (5 hosszú páratlan kör). Egy egyszerű páros gráf, amelynek osztályai 3 és 4 eleműek, legfeljebb `3·4 = 12` élt tartalmaz.',
        pitfall: 'Az, hogy nincs **háromszög**, kevés: C₅-ben nincs háromszög, mégsem páros. Minden páratlan hosszú kört ki kell zárni.',
        related: ['konig-tetel', 'hall-tetel', 'grafszinezes', 'fa'] },
      { id: 'konig-tetel', term: 'Párosítás és Kőnig-tétel', en: 'matching, König\'s theorem', topic: 'graf',
        short: 'A párosítás páronként közös csúcs nélküli élek halmaza; Kőnig tétele szerint páros gráfban a maximális párosítás mérete (ν) egyenlő a minimális lefogó ponthalmaz méretével (τ), azaz az összes élt lefogó csúcsok minimális számával.',
        visual: matchSvg, caption: 'Páros gráf: a maximális párosítás 3 élű, és 3 csúcs (a₁, a₄, b₁) minden élt lefog – a Kőnig-tétel szerint ez nem véletlen.',
        text: '**Lefogó ponthalmaz**: olyan csúcshalmaz, amely minden él legalább egyik végpontját tartalmazza. **Minden** gráfban `ν ≤ τ`, mert a párosítás éleit különböző csúcsokkal kell lefogni.\n\n**Kőnig-tétel** (Kőnig Dénes, 1931; Egerváry Jenő súlyozott általánosításával): **páros** gráfban `ν = τ`.\n\nKapcsolódó fogalmak:\n\n- **teljes párosítás**: minden csúcsot lefed;\n- **javító út**: a párosításhoz nem tartozó és tartozó élek felváltva, két szabad csúccsal a végein; Berge tétele szerint a párosítás pontosan akkor maximális, ha nincs javító út;\n- a **magyar módszer** (Kuhn, 1955 – Kőnig és Egerváry tiszteletére elnevezve) a súlyozott hozzárendelési feladatot oldja meg; páros gráfban a maximális párosítás Hopcroft–Karp-algoritmussal `O(|E|·√|V|)` idő alatt kereshető.',
        example: 'Az ábra gráfjában ν = 3 (a₁b₂, a₂b₁, a₄b₃), és τ = 3 ({a₁, a₄, b₁}). 4 elemű párosítás nincs, mert a₂ és a₃ is csak b₁-hez kapcsolódik.',
        pitfall: 'Nem páros gráfban a tétel hamis: a háromszögben ν = 1 (bármely két él közös csúcsú), de τ = 2 (egy csúcs csak két élt fog le).',
        related: ['paros-graf', 'hall-tetel', 'graf'] },
      { id: 'hall-tetel', term: 'Hall-tétel (házassági tétel)', en: 'Hall\'s marriage theorem', topic: 'graf',
        short: 'Egy G = (A ∪ B, E) véges páros gráfban pontosan akkor van A-t fedő párosítás, ha A minden X részhalmazára |N(X)| ≥ |X|, ahol N(X) az X elemeinek B-beli szomszédainak halmaza (Hall-feltétel).',
        text: 'A feltétel **szükségessége** nyilvánvaló: ha X elemeit különböző B-beli csúcsokhoz párosítjuk, legalább |X| szomszéd kell. Az **elégségesség** a tétel lényege (bizonyítható |A| szerinti indukcióval vagy a Kőnig-tételből).\n\nKövetkezmények:\n\n- **Kőnig (1916)**: minden k-reguláris páros gráfnak (k ≥ 1) van teljes párosítása; sőt az élhalmaz k teljes párosításra bontható;\n- **különböző reprezentánsok rendszere**: az S₁, …, Sₙ halmazokból pontosan akkor választható páronként különböző xᵢ ∈ Sᵢ, ha bármely k halmaz uniója legalább k elemű.\n\nA feltételt minden részhalmazra ellenőrizni kell (2^|A| darab) – ezért a gyakorlatban algoritmussal (javító utakkal) keresünk párosítást, és ha nincs, az algoritmus egy sértő X-et is ad.',
        example: 'A = {a₁, a₂, a₃, a₄}, N(a₁) = {b₁, b₂}, N(a₂) = N(a₃) = {b₁}, N(a₄) = {b₃, b₄}: az X = {a₂, a₃} halmazra `|N(X)| = 1 < 2`, ezért nincs A-t fedő párosítás (lásd a Kőnig-tétel ábráját).',
        pitfall: 'Nem elég az egyes csúcsokra ellenőrizni (|N({a})| ≥ 1 minden a-ra): a fenti példában minden csúcsnak van szomszédja, mégis sérül a feltétel. A feltétel csak az A oldal fedéséről szól; teljes párosításhoz |A| = |B| is kell.',
        related: ['konig-tetel', 'paros-graf', 'skatulyaelv'] },
      { id: 'sikgraf', term: 'Síkgráf és Euler-formula', en: 'planar graph, Euler\'s formula', topic: 'graf',
        short: 'Síkgráf az a gráf, amely lerajzolható a síkban élkeresztezés nélkül; egy ilyen rajzra, ha a gráf véges és összefüggő, v − e + f = 2 (f a tartományok száma a külső tartománnyal együtt), és ebből egyszerű síkgráfra v ≥ 3 esetén e ≤ 3v − 6.',
        formulas: ['euler-formula-f', 'sik-elszam-f'],
        text: '**Euler-formula**: e szerinti indukcióval bizonyítható – fára `v − (v − 1) + 1 = 2`, és egy kört lezáró él behúzása e-t és f-et is 1-gyel növeli. c komponensre: `v − e + f = 1 + c`.\n\n**Élszámkorlát** (egyszerű síkgráf, v ≥ 3): minden tartományt legalább 3 él határol, és minden él legfeljebb 2 tartományt, így `3f ≤ 2e`; ezt az Euler-formulába írva `e ≤ 3v − 6`. Ha nincs háromszög, a határoló élek száma legalább 4, és `e ≤ 2v − 4`.\n\nKövetkezmények:\n\n- K₅ nem síkgráf (10 > 9), K₃,₃ sem (9 > 8, háromszögmentes);\n- minden egyszerű síkgráfban van legfeljebb 5-ödfokú csúcs (különben `2e ≥ 6v`, azaz `e ≥ 3v`) – ez az öt- és négyszíntétel bizonyításának kiindulópontja.\n\nKonvex poliéderekre ugyanez a formula: csúcsok − élek + lapok = 2.',
        example: 'Kocka: v = 8, e = 12, f = 6, `8 − 12 + 6 = 2`. Ikozaéder: 12 − 30 + 20 = 2, és itt `e = 30 = 3·12 − 6` – minden lap háromszög, a korlát éles.',
        pitfall: 'Az `e ≤ 3v − 6` szükséges, de **nem elégséges**: K₃,₃-ra 9 ≤ 12, mégsem síkgráf. Nem összefüggő gráfra a `v − e + f = 2` hamis (két diszjunkt háromszögre 6 − 6 + 3 = 3). A korlát v ≥ 3 és egyszerű gráf nélkül sem igaz (K₂-re 1 > 0; multigráfban akárhány párhuzamos él is síkba rajzolható).',
        related: ['kuratowski', 'grafszinezes', 'fokszam', 'osszefuggoseg'] },
      { id: 'kuratowski', term: 'Kuratowski-tétel', en: 'Kuratowski\'s theorem', topic: 'graf',
        short: 'Egy véges gráf pontosan akkor síkgráf, ha nem tartalmaz részgráfként sem a K₅, sem a K₃,₃ felosztását (élei kiegészítésével, azaz élek belső csúcsokkal való „megtörésével” kapott gráfot).',
        visual: kurSvg, caption: 'A két „tiltott” gráf: K₅ és K₃,₃ – az élszámkorlát mindkettőről mutatja, hogy nem síkgráf.',
        text: '**Felosztás** (subdivision): az éleket belső csúcsokkal utakra cseréljük. A felosztás nem változtat a síkbarajzolhatóságon, ezért K₅ és K₃,₃ felosztásai sem síkgráfok – ez a tétel könnyű iránya. A nehéz irány: ha a gráf nem síkgráf, ilyen részgráfot biztosan tartalmaz (Kuratowski, 1930).\n\n**Wagner-tétel** (1937): ugyanez **minorokkal** – egy gráf pontosan akkor síkgráf, ha sem K₅, sem K₃,₃ nem minora (élek törlésével, csúcsok törlésével és élek összehúzásával nem kapható meg).\n\nA síkbarajzolhatóság lineáris időben eldönthető (Hopcroft–Tarjan, 1974). Gyakorlati jelentősége: nyomtatott áramkörök és VLSI-chipek huzalozása.',
        example: 'A „három ház – három közmű” feladat: három házat kell a víz-, gáz- és áramforrással összekötni keresztezés nélkül. Ez a K₃,₃ síkba rajzolása – a síkban lehetetlen (tóruszon lehetséges).',
        pitfall: 'Nem elég a K₅-öt vagy K₃,₃-at **részgráfként** keresni: a Petersen-gráfban nincs 4 hosszú kör, így K₃,₃ részgráf sem lehet benne, és K₅ sem (3-reguláris), mégsem síkgráf – K₃,₃ egy **felosztását** tartalmazza.',
        related: ['sikgraf', 'graf', 'grafszinezes'] },
      { id: 'grafszinezes', term: 'Gráfszínezés, kromatikus szám, négyszíntétel', en: 'graph colouring, chromatic number, four colour theorem', topic: 'graf',
        short: 'A gráf jó színezése a csúcsokhoz úgy rendel színeket, hogy szomszédos csúcsok különböző színűek legyenek; a kromatikus szám, χ(G), a szükséges színek minimális száma. A négyszíntétel szerint minden hurokélmentes síkgráf kromatikus száma legfeljebb 4.',
        text: '**Korlátok**:\n\n- `ω(G) ≤ χ(G)`, ahol ω a legnagyobb teljes részgráf (klikk) mérete;\n- `χ(G) ≤ Δ(G) + 1` – a mohó színezés ezt mindig eléri;\n- **Brooks-tétel** (1941): ha G összefüggő, nem teljes gráf és nem páratlan kör, akkor `χ(G) ≤ Δ(G)`.\n\nNevezetes értékek: `χ(Kₙ) = n`; körre χ = 2, ha a hossz páros, és 3, ha páratlan; legalább egy élű gráfra χ = 2 ⟺ páros gráf. Annak eldöntése, hogy χ ≤ 3, már NP-teljes.\n\n**Négyszíntétel**: Appel és Haken bizonyította 1976-ban, számítógépes esetvizsgálattal; Robertson, Sanders, Seymour és Thomas 1997-ben egyszerűsítette, 2005-ben Gonthier a Coq bizonyításellenőrzővel formálisan is igazolta. Kézzel bizonyítható gyengébb változat az **ötszíntétel** (Heawood, 1890).\n\nTérképszínezésnél az országokból csúcsok, a közös határszakaszokból élek lesznek (duális gráf) – feltéve, hogy minden ország összefüggő terület, és a csak pontban érintkező országok nem számítanak szomszédnak.\n\nAlkalmazások: vizsgabeosztás (ütköző vizsgák = élek, színek = idősávok), regiszterkiosztás a fordítóprogramokban, frekvenciakiosztás.',
        example: 'C₅: ω = 2, de χ = 3 (páratlan kör). K₄ síkgráf, és χ(K₄) = 4 – tehát a négyszíntételben a 4 nem javítható 3-ra. A Petersen-gráfra Δ = 3, és a Brooks-tétel szerint χ ≤ 3; mivel van benne 5 hosszú kör, χ = 3.',
        pitfall: 'A klikkszám csak alsó korlát: vannak háromszögmentes gráfok (ω = 2) tetszőlegesen nagy kromatikus számmal (Mycielski-konstrukció). A négyszíntétel térképekre csak összefüggő országokkal igaz: enklávékkal/exklávékkal 5 vagy több szín is kellhet.',
        related: ['paros-graf', 'sikgraf', 'kuratowski', 'fokszam'] },

      /* ----- Boole-algebra ----- */
      { id: 'boole-algebra', term: 'Boole-algebra', en: 'Boolean algebra', topic: 'boole',
        short: 'A Boole-algebra egy (B, ∨, ∧, ¬, 0, 1) struktúra, amelyben ∨ és ∧ kommutatív, kölcsönösen disztributív, 0 és 1 a semleges elemük (a ∨ 0 = a, a ∧ 1 = a), és minden a-nak van komplementere: a ∨ ¬a = 1, a ∧ ¬a = 0.',
        text: 'A fenti axiómákból (Huntington-féle rendszer) levezethető minden további azonosság: asszociativitás, idempotencia (`a ∨ a = a`), elnyelés (`a ∨ (a ∧ b) = a`), **De Morgan** (`¬(a ∧ b) = ¬a ∨ ¬b`), a komplementer egyértelműsége.\n\n**Dualitás elve**: ha egy azonosságban ∨ ↔ ∧ és 0 ↔ 1 cserét végzünk, ismét azonosságot kapunk.\n\nPéldák:\n\n- a kételemű {0, 1} a logikai műveletekkel – a digitális áramkörök alapja;\n- egy halmaz hatványhalmaza (∪, ∩, komplementer, ∅, alaphalmaz);\n- egy **négyzetmentes** n osztói az lkkt, lnko, d ↦ n/d műveletekkel.\n\n**Stone-féle reprezentációs tétel** véges esetre: minden véges Boole-algebra izomorf egy véges halmaz hatványhalmazával, ezért elemszáma 2ᵏ.',
        example: 'A 30 osztói (1, 2, 3, 5, 6, 10, 15, 30) Boole-algebrát alkotnak: 0 szerepe az 1-é, 1 szerepe a 30-é, a komplementer 30/d (pl. ¬6 = 5: lkkt(6, 5) = 30, lnko(6, 5) = 1). Ez 8 = 2³ elem, izomorf P({2, 3, 5})-tel.',
        pitfall: 'A 12 osztói ugyanígy nem Boole-algebra: a 2-nek nincs komplementere (olyan x kellene, amelyre lkkt(2, x) = 12 és lnko(2, x) = 1, de lkkt(2, x) = 12-höz 4 | x kell). Az elemszám, 6, sem 2-hatvány.',
        related: ['boole-fuggveny', 'teljes-rendszer', 'logikai-ekvivalencia', 'hatvanyhalmaz'] },
      { id: 'boole-fuggveny', term: 'Boole-függvények és normálformák (DNF, KNF)', en: 'Boolean functions, disjunctive and conjunctive normal form', topic: 'boole',
        short: 'Egy n változós Boole-függvény az f: {0, 1}ⁿ → {0, 1} leképezés, így 2^(2ⁿ) darab van; minden ilyen függvény felírható teljes diszjunktív normálformában (az igaz sorok mintermjeinek diszjunkciójaként) és teljes konjunktív normálformában (a hamis sorok maxtermjeinek konjunkciójaként).',
        text: '**Minterm**: mind az n változót tartalmazó konjunkció, ahol a változó ponált, ha az adott sorban 1, és negált, ha 0 – pontosan egy sorban igaz. **Maxterm**: a duálisa, diszjunkció, pontosan egy sorban hamis.\n\n- **DNF** (diszjunktív normálforma): konjunkciók diszjunkciója;\n- **KNF** (konjunktív normálforma): diszjunkciók konjunkciója – a SAT-megoldók bemenete.\n\nA teljes normálformák egyértelműek (a tagok sorrendjétől eltekintve), de hosszúak; az **egyszerűsítést** (minimalizálást) kis n-re Karnaugh-táblával, nagyobbra Quine–McCluskey-módszerrel vagy heurisztikával végzik – lásd [[#/egyetem/digitalis-technika|digitális technika]].\n\nAz azonosan 0 függvénynek nincs mintermje (a DNF-je az „üres diszjunkció”, 0), az azonosan 1-nek nincs maxtermje.',
        example: 'Többségi függvény M(a, b, c): akkor 1, ha legalább két bemenet 1. Igaz sorok: 011, 101, 110, 111, így a teljes DNF:\n\n`¬a∧b∧c ∨ a∧¬b∧c ∨ a∧b∧¬c ∨ a∧b∧c`,\n\nami egyszerűsítve `a∧b ∨ a∧c ∨ b∧c`. Két változóra `2^(2²) = 16`, háromra `2⁸ = 256` Boole-függvény van.',
        pitfall: 'A teljes DNF egyértelmű, de a minimális DNF nem mindig az. A KNF-et nem a DNF tagjainak „tagadásával”, hanem a **hamis** sorokból kell felírni (a maxterm a 0-s sor változóit ponáltan tartalmazza).',
        related: ['boole-algebra', 'teljes-rendszer', 'iteletlogika'] },
      { id: 'teljes-rendszer', term: 'Funkcionálisan teljes műveletrendszer', en: 'functionally complete set of connectives', topic: 'boole',
        short: 'Egy logikai műveletekből álló halmaz funkcionálisan teljes, ha belőlük minden Boole-függvény kifejezhető; teljes például a {¬, ∧, ∨}, a {¬, ∧}, a {NAND} és a {NOR}, nem teljes viszont az {∧, ∨}.',
        text: 'A {¬, ∧, ∨} teljessége a DNF létezéséből következik; De Morgan szerint ∨ kifejezhető ¬-ból és ∧-ből, így {¬, ∧} is teljes.\n\n**NAND** (`a ↑ b = ¬(a ∧ b)`) egymagában teljes:\n\n- `¬a = a ↑ a`;\n- `a ∧ b = (a ↑ b) ↑ (a ↑ b)`;\n- `a ∨ b = (a ↑ a) ↑ (b ↑ b)`.\n\nEzért építhető minden digitális áramkör egyetlen kaputípusból.\n\n**Post-tétele** pontos jellemzést ad: egy műveletrendszer akkor és csak akkor teljes, ha az öt Post-osztály egyikébe sem esik minden művelete – 0-t megőrző, 1-et megőrző, önduális, monoton, lineáris (XOR-ok és konstansok).',
        example: 'Az {∧, ∨} nem teljes: minden belőlük felírt kifejezés **monoton** (bemenetet 0-ról 1-re növelve az érték nem csökken), és 0-t megőriz (csupa 0 bemenetre 0), ezért a ¬ nem fejezhető ki.\n\nAz {→} sem teljes (1-et megőriz), de {→, 0} már az: `¬a = a → 0`, és `a ∨ b = ¬a → b`.',
        pitfall: 'Az, hogy egy rendszerből „sok” függvény kifejezhető, nem elég: az {XOR, ¬} csak lineáris függvényeket ad, így az ∧ nem állítható elő belőle. A teljességet konkrét felírással, a nem-teljességet egy megőrzött tulajdonsággal (Post-osztállyal) lehet bizonyítani.',
        related: ['boole-fuggveny', 'boole-algebra', 'logikai-ekvivalencia'] }
    ]
  });
})();
