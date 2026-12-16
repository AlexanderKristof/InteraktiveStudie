/* Modell: dinamikus (elektrodinamikus) hangszóró egy basszusreflexes hangdobozba szerelve – tengelymetszet oldalról.
 * A hangszóró tengelye vízszintes (y = 300), a hang balra, a hallgató felé indul.
 * A hangszóró forgásszimmetrikus: minden alkatrészt a tengely fölött és alatt is megrajzolunk (r = a tengelytől mért távolság).
 * Méretarány: kb. 1 mm ≈ 1,1 képpont (egy kb. 20 cm-es, „8 colos” mélyközép-sugárzó). */
(function () {
  var NS = ' pointer-events="none"';
  var A = 300;
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  /* felirat a rajzon: sötét betű világos körvonallal, mindkét témában olvasható */
  function otx(x, y, s, anchor, size) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" font-family="system-ui, sans-serif" font-size="' + (size || 11) + '" font-weight="600" fill="#2b3340" stroke="#f4f1ea" stroke-width="3" paint-order="stroke"' + NS + '>' + s + '</text>';
  }
  /* forgásszimmetrikus sokszög: pts = [[x, r], …] -> a tengely fölött és alatt */
  function sym(pts, fill, extra) {
    var up = pts.map(function (p) { return f(p[0]) + ',' + f(A - p[1]); }).join(' ');
    var dn = pts.map(function (p) { return f(p[0]) + ',' + f(A + p[1]); }).join(' ');
    var e = extra == null ? ' stroke="rgba(0,0,0,.45)" stroke-width="1" stroke-linejoin="round"' : extra;
    return '<polygon points="' + up + '" fill="' + fill + '"' + e + '/><polygon points="' + dn + '" fill="' + fill + '"' + e + '/>';
  }
  function symPath(fn, extra) { return '<path d="' + fn(-1) + '"' + extra + '/><path d="' + fn(1) + '"' + extra + '/>'; }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.4)" stroke-width="1"' : extra) + '/>'; }

  var defs = '<defs>' +
    '<pattern id="hs-mdf" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#c9a77a"/><circle cx="4" cy="5" r="1" fill="#b8956a"/><circle cx="12" cy="11" r="1.2" fill="#bd9a6d"/><circle cx="11" cy="3" r=".7" fill="#ad8a5e"/><circle cx="3" cy="13" r=".8" fill="#b28f63"/></pattern>' +
    '<linearGradient id="hs-air" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3f6fa"/><stop offset="1" stop-color="#dfe7f0"/></linearGradient>' +
    '<linearGradient id="hs-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7dde5"/><stop offset=".5" stop-color="#9aa5b3"/><stop offset="1" stop-color="#d0d7df"/></linearGradient>' +
    '<linearGradient id="hs-ferrite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a6f78"/><stop offset=".5" stop-color="#3a3e45"/><stop offset="1" stop-color="#666b74"/></linearGradient>' +
    '<linearGradient id="hs-basket" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b6470"/><stop offset="1" stop-color="#3b424c"/></linearGradient>' +
    '<linearGradient id="hs-cone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a4d52"/><stop offset="1" stop-color="#26282c"/></linearGradient>' +
    '<linearGradient id="hs-copper" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f0b27a"/><stop offset=".5" stop-color="#c8743a"/><stop offset="1" stop-color="#e6a066"/></linearGradient>' +
    '<radialGradient id="hs-cap" cx="70%" cy="50%" r="70%"><stop offset="0" stop-color="#5a5e65"/><stop offset="1" stop-color="#1f2125"/></radialGradient>' +
    '<pattern id="hs-wool" width="22" height="18" patternUnits="userSpaceOnUse"><rect width="22" height="18" fill="#efe6d2"/><path d="M1 6 C5 1 9 11 13 5 S19 2 21 8 M2 15 C6 10 10 18 14 13 S20 11 22 16" fill="none" stroke="#d8c9a6" stroke-width="1.3"/></pattern>' +
    '</defs>';

  /* ---------- Háttér: cím, hanghullámok, a doboz belső levegője ---------- */
  var waves = '';
  [50, 82, 114].forEach(function (r, i) {
    waves += '<path d="M' + (176 - r * 0.55) + ' ' + (A - r) + ' Q' + (170 - r * 1.05) + ' ' + A + ' ' + (176 - r * 0.55) + ' ' + (A + r) + '" fill="none" stroke="#5b8fd6" stroke-width="' + (2.6 - i * 0.6) + '" opacity="' + (0.85 - i * 0.2) + '"' + NS + '/>';
  });
  [20, 34].forEach(function (r, i) {
    waves += '<path d="M' + (164 - r * 0.6) + ' ' + (488 - r) + ' Q' + (158 - r * 1.1) + ' 488 ' + (164 - r * 0.6) + ' ' + (488 + r) + '" fill="none" stroke="#5b8fd6" stroke-width="' + (2 - i * 0.6) + '" opacity="' + (0.75 - i * 0.25) + '"' + NS + '/>';
  });
  var backdrop = defs +
    txt(14, 24, 'Dinamikus hangszóró hangdobozban', 'lbl', ' font-size="16"') +
    txt(14, 42, 'tengelymetszet oldalról · a hang balra indul', 'lbl-muted') +
    rect(188, 88, 564, 454, 'url(#hs-air)', NS) +
    waves +
    txt(20, 300, 'hang', 'lbl-muted', ' font-size="12"') +
    txt(20, 316, '(nyomás-', 'lbl-muted', ' font-size="11"') +
    txt(20, 330, 'hullám)', 'lbl-muted', ' font-size="11"') +
    // a tengely szaggatott vonallal
    '<path d="M150 ' + A + ' L700 ' + A + '" stroke="rgba(90,100,115,.45)" stroke-width="1" stroke-dasharray="8 4 2 4"' + NS + '/>';

  /* ---------- 1. Hangdoboz (MDF falak) ---------- */
  var box = rect(170, 70, 600, 18, 'url(#hs-mdf)') + rect(170, 542, 600, 18, 'url(#hs-mdf)') + rect(752, 88, 18, 454, 'url(#hs-mdf)') +
    // előlap (hangfal / baffle) a hangszóró és a reflexcső nyílásával
    rect(180, 88, 20, 94, 'url(#hs-mdf)') + rect(180, 418, 20, 48, 'url(#hs-mdf)') + rect(180, 510, 20, 32, 'url(#hs-mdf)') +
    rect(170, 88, 10, 454, 'url(#hs-mdf)', ' stroke="rgba(0,0,0,.25)" stroke-width="1"') +
    // a doboz hátulján a csatlakozó
    rect(770, 440, 10, 40, '#2c3138') + '<circle cx="782" cy="450" r="4" fill="#d23a43" stroke="#7a1d22"/><circle cx="782" cy="470" r="4" fill="#2c3138" stroke="#000"/>';

  /* ---------- 2. Kosár (öntött/sajtolt fémváz) ---------- */
  var basket = sym([[172, 110], [180, 110], [180, 132], [172, 132]], '#4a525c') +                       // rögzítő perem az előlapon
    sym([[180, 104], [188, 104], [392, 66], [392, 58], [386, 58], [184, 96], [180, 96]], 'url(#hs-basket)') +   // két „láb” a metszetben
    sym([[384, 58], [392, 58], [392, 98], [384, 98]], '#3e4650') +                                    // a mágnesrendszerhez csavarozott hátsó gyűrű
    sym([[344, 74], [356, 74], [356, 80], [344, 80]], '#3e4650') +                                    // a centráló felfekvése
    sym([[290, 88], [312, 82], [312, 94], [290, 100]], '#2a2f36') +                                    // a kosáron ülő forrfül (sarukapocs)
    '<circle cx="301" cy="' + (A - 94) + '" r="3" fill="#e0b04a"' + NS + '/>';

  /* ---------- 3. Membrán (kónusz) ---------- */
  function coneCurve(s, off) {
    return 'M' + (182 + off) + ' ' + f(A + s * 100) + ' Q' + (262 + off) + ' ' + f(A + s * 72) + ' ' + (330 + off) + ' ' + f(A + s * 34);
  }
  var cone = symPath(function (s) { return coneCurve(s, 0) + ' L334 ' + f(A + s * 34) + ' Q' + (266) + ' ' + f(A + s * 72) + ' 186 ' + f(A + s * 100) + ' Z'; }, ' fill="url(#hs-cone)" stroke="#111" stroke-width="1" stroke-linejoin="round"') +
    symPath(function (s) { return coneCurve(s, 0); }, ' fill="none" stroke="#888d95" stroke-width="2.4"') +
    // a papír szálas mintázata
    symPath(function (s) { return 'M220 ' + f(A + s * 86) + ' l3 ' + f(s * -2) + ' M250 ' + f(A + s * 75) + ' l3 ' + f(s * -2) + ' M282 ' + f(A + s * 59) + ' l3 ' + f(s * -2) + ' M308 ' + f(A + s * 46) + ' l3 ' + f(s * -2); }, ' stroke="#9aa0a8" stroke-width="1.2" fill="none"' + NS);

  /* ---------- 4. Perem (gumi „félhullám”) ---------- */
  var surround = symPath(function (s) {
    return 'M181 ' + f(A + s * 99) + ' C172 ' + f(A + s * 100) + ' 170 ' + f(A + s * 112) + ' 181 ' + f(A + s * 113) + ' L181 ' + f(A + s * 109) + ' C176 ' + f(A + s * 108.5) + ' 176 ' + f(A + s * 103.5) + ' 182 ' + f(A + s * 103) + ' Z';
  }, ' fill="#6b5a4a" stroke="#2a221b" stroke-width="1"') +
    symPath(function (s) { return 'M178 ' + f(A + s * 101) + ' C174 ' + f(A + s * 104) + ' 174 ' + f(A + s * 108) + ' 178 ' + f(A + s * 111); }, ' fill="none" stroke="#b09a84" stroke-width="1.2"' + NS);

  /* ---------- 5. Porvédő sapka ---------- */
  var cap = '<path d="M330 ' + (A - 34) + ' Q296 ' + A + ' 330 ' + (A + 34) + ' L334 ' + (A + 32) + ' Q304 ' + A + ' 334 ' + (A - 32) + ' Z" fill="url(#hs-cap)" stroke="#0e0f11" stroke-width="1"/>' +
    '<path d="M322 ' + (A - 22) + ' Q312 ' + (A - 8) + ' 313 ' + (A + 2) + '" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.6"' + NS + '/>';

  /* ---------- 6. Lengőtekercs a tekercstesttel ---------- */
  var coil = sym([[322, 29], [430, 29], [430, 31], [322, 31]], '#e8d9a8', ' stroke="#8a7a45" stroke-width=".8"') +   // tekercstest (csévetest)
    sym([[386, 31], [418, 31], [418, 36], [386, 36]], 'url(#hs-copper)', ' stroke="#7a4418" stroke-width=".8"');
  for (var cx = 388; cx < 418; cx += 3.2) coil += symPath(function (s) { return 'M' + f(cx) + ' ' + f(A + s * 31.4) + ' l1.6 ' + f(s * 4.2); }, ' stroke="#8a4a1c" stroke-width=".7" fill="none"' + NS);
  coil += '<path d="M318 ' + (A - 34) + ' L322 ' + (A - 31) + ' M318 ' + (A + 34) + ' L322 ' + (A + 31) + '" stroke="#d7c07a" stroke-width="3"/>';   // ragasztás a membrán nyakánál

  /* ---------- 7. Centráló („pók”) ---------- */
  var spider = symPath(function (s) {
    var d = 'M350 ' + f(A + s * 31), r, k = 0;
    for (r = 35; r <= 76; r += 4.5) { d += ' L' + (k % 2 ? 346 : 354) + ' ' + f(A + s * r); k++; }
    return d + ' L350 ' + f(A + s * 77);
  }, ' fill="none" stroke="#a9874c" stroke-width="3.6" stroke-linejoin="round"') +
    symPath(function (s) {
      var d = 'M350 ' + f(A + s * 31), r, k = 0;
      for (r = 35; r <= 76; r += 4.5) { d += ' L' + (k % 2 ? 346 : 354) + ' ' + f(A + s * r); k++; }
      return d;
    }, ' fill="none" stroke="#e3c98d" stroke-width="1.2" stroke-linejoin="round"' + NS);

  /* ---------- 8. Homloklemez (felső pólustárcsa) ---------- */
  var topPlate = sym([[390, 38], [410, 38], [410, 96], [390, 96]], 'url(#hs-steel)');
  /* ---------- 9. Állandó mágnes (ferritgyűrű) ---------- */
  var magnet = sym([[410, 46], [450, 46], [450, 96], [410, 96]], 'url(#hs-ferrite)') +
    otx(422, A - 66, 'É', 'middle', 12) + otx(438, A - 66, 'D', 'middle', 12);
  /* ---------- 10. Hátlemez és középpólus ---------- */
  var yoke = sym([[450, 6], [470, 6], [470, 96], [450, 96]], 'url(#hs-steel)') +
    sym([[389, 6], [450, 6], [450, 27], [389, 27]], 'url(#hs-steel)') +
    rect(389, A - 6, 81, 12, '#eef1f5', ' stroke="rgba(0,0,0,.3)" stroke-width=".8"');   // szellőzőfurat a középpólusban

  /* ---------- 11. Bekötés: sodrott (litze) vezeték + kábel a doboz hátuljáig ---------- */
  var wires = '<path d="M372 ' + (A - 31) + ' C360 ' + (A - 60) + ' 330 ' + (A - 74) + ' 303 ' + (A - 90) + '" fill="none" stroke="#e7d38a" stroke-width="2" stroke-dasharray="2 1.4"/>' +
    '<path d="M372 ' + (A + 31) + ' C360 ' + (A + 60) + ' 320 ' + (A + 80) + ' 300 ' + (A + 92) + '" fill="none" stroke="#e7d38a" stroke-width="2" stroke-dasharray="2 1.4"/>' +
    '<path d="M303 ' + (A - 96) + ' C360 150 470 104 600 104 C700 104 736 140 736 300 C736 400 748 440 772 450" fill="none" stroke="#c4383f" stroke-width="2.6"/>' +
    '<path d="M300 ' + (A + 96) + ' C360 450 470 500 600 500 C700 500 736 486 772 470" fill="none" stroke="#2b3138" stroke-width="2.6"/>' +
    '<path d="M303 ' + (A - 96) + ' C360 150 470 104 600 104 C700 104 736 140 736 300 C736 400 748 440 772 450" fill="none" stroke="transparent" stroke-width="10"/>' +
    '<path d="M300 ' + (A + 96) + ' C360 450 470 500 600 500 C700 500 736 486 772 470" fill="none" stroke="transparent" stroke-width="10"/>';

  /* ---------- 12. Reflexcső ---------- */
  var port = rect(170, 462, 160, 6, '#25292f') + rect(170, 510, 160, 6, '#25292f') +
    '<path d="M170 462 C166 462 162 456 160 452 L160 526 C162 522 166 516 170 516 Z" fill="#25292f" stroke="#000" stroke-width=".8"/>' +
    rect(170, 468, 160, 42, 'rgba(91,143,214,.12)', ' stroke="none"') +
    '<path d="M300 489 L200 489 M210 483 L200 489 L210 495" fill="none" stroke="#5b8fd6" stroke-width="1.8" stroke-linecap="round"' + NS + '/>' +
    '<path d="M220 489 L300 489" fill="none" stroke="transparent" stroke-width="30"/>';

  /* ---------- 13. Csillapító töltet (szivacs/gyapjú a falakon) ---------- */
  var wool = rect(706, 88, 46, 454, 'url(#hs-wool)', ' stroke="#c8b58c" stroke-width="1"') +
    rect(560, 88, 146, 26, 'url(#hs-wool)', ' stroke="#c8b58c" stroke-width="1"');

  /* ---------- Feliratok a rajz fölött ---------- */
  var overlay =
    // erővonalak a légrésben
    '<path d="M384 ' + (A - 32) + ' l0 -0.1 M392 ' + (A - 46) + ' L392 ' + (A - 30) + ' M398 ' + (A - 46) + ' L398 ' + (A - 30) + ' M404 ' + (A - 46) + ' L404 ' + (A - 30) + '" stroke="#2f7de1" stroke-width="1.2" stroke-dasharray="2 2" opacity=".9"' + NS + '/>' +
    otx(476, 156, 'légrés: B ≈ 1 T', 'start') +
    '<path d="M474 152 L404 ' + (A - 38) + '" stroke="#6b7685" stroke-width="1"' + NS + '/>' +
    otx(476, 210, 'F = B · I · l  (Lorentz-erő)', 'start') +
    otx(560, 430, 'a doboz levegője', 'start') + otx(560, 445, 'rugóként fékezi a membránt', 'start') +
    otx(196, 534, 'reflexcső', 'start', 10.5) +
    txt(796, 434, '+ −', 'lbl', ' text-anchor="end" style="font-size:10.5px"');

  STUDIE.addModel({
    id: 'hangszoro',
    title: 'Hangszóró és hangdoboz',
    icon: '🔊',
    color: '#4a5a75',
    category: 'Villamosság',
    keywords: 'hangszóró hangfal hangdoboz dinamikus elektrodinamikus mélysugárzó magassugárzó woofer membrán kónusz lengőtekercs tekercstest állandó mágnes ferrit neodímium pólusvas homloklemez középpólus hátlemez légrés centráló pók perem felfüggesztés kosár porvédő sapka litze reflexcső basszusreflex zárt doboz Helmholtz-rezonátor akusztikus rövidzár Lorentz-erő impedancia ohm érzékenység decibel Thiele–Small rezonanciafrekvencia hatásfok erősítő',
    summary: 'Az erősítő váltakozó árama egy mágnes légrésében ülő tekercsen folyik át; a Lorentz-erő a tekercset és a hozzá ragasztott membránt másodpercenként akár több ezerszer előre-hátra löki, és a membrán ezzel nyomáshullámot – hangot – kelt a levegőben.',
    scale: 'kb. 20 cm átmérőjű hangszóró, kb. 40 literes doboz; a légrés csak kb. 1 mm széles',
    viewBox: '0 0 800 572',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A dinamikus hangszóró egy **„fordított villanymotor”**, amely egyenes vonalban mozog. Az **állandó mágnes** és a hozzá tartozó **pólusvasak** egy keskeny gyűrű alakú **légrésben** erős mágneses teret hoznak létre. Ebben a résben ül a **lengőtekercs**. Ha áram folyik át rajta, a mágneses tér erővel hat rá, és a tekercs előre vagy hátra mozdul, attól függően, merre folyik az áram.\n\nA tekercshez ragasztott könnyű **membrán** (kónusz) tolja-húzza a levegőt: így lesz a zenéből elektromos jel, abból **mozgás**, abból **hang**. A **perem** és a **centráló** rugóként tartja a membránt a helyén, a **kosár** pedig mindent összefog.\n\nA mély hangokhoz **hangdoboz** is kell: a membrán hátra is sugároz hangot, ellentétes fázisban, és ha ez megkerülné a hangszórót, kioltaná az előre menő hangot. A doboz ezt megakadályozza, a **reflexcső** pedig a doboz levegőjének rezonanciájával még rá is segít a mélyekre.',
    parts: [
      {
        id: 'membran', z: 4, name: 'Membrán (kónusz)', svg: cone, explode: [-110, 0], badge: [252, 214], en: 'cone (diaphragm)',
        terms: ['fizika-bsc/hullamegyenlet', 'mechanika/merev-test'],
        what: 'A hangszóró látható, tölcsér alakú része. Ez **tolja és húzza a levegőt**: amikor előre mozdul, sűrűsödést, amikor hátra, ritkulást kelt – ez a nyomásingadozás terjed tovább hangként a fülünkig. Akkor jó, ha **könnyű** (gyorsan tud gyorsulni) és **merev** (egyben mozog, nem hajlik meg). A tölcsér alak éppen a merevséget növeli, ahogy a behajtott papír is merevebb a laposnál.',
        madeOf: 'Leggyakrabban **préselt papír** (cellulózrost, gyakran vízálló bevonattal), de készül **polipropilénből**, üvegszálas vagy aramid (kevlár) szövetből, alumíniumból, sőt kerámiából is. A papír olcsó, könnyű, és a belső súrlódása jól csillapítja a saját rezgéseit.',
        how: 'A papírpépet finom szitára szívják a membrán alakjában, majd forró szerszámban kipréselik és kiszárítják (a műanyag membránokat fröccsöntik vagy vákuumformázzák). Ezután körbevágják, és ráragasztják a peremet.',
        uni: 'Alacsony frekvencián a membrán **dugattyúként** mozog: a kisugárzott teljesítmény a membrán térfogatkiszorításával (`S_d · x`) és a frekvenciával nő. Egy `S_d` felületű dugattyú csak akkor sugároz hatékonyan, ha a kerülete összemérhető a hullámhosszal (`k·a ≈ 1`), ezért kell mélyhez nagy felület. Magasabb frekvencián a membránban hajlítóhullámok alakulnak ki (**szétesés**, „break-up”): a különböző részek már nem együtt mozognak, ami csúcsokat és völgyeket okoz a frekvenciamenetben. Ezért osztják a hangot több hangszóró között (mély-, közép-, magassugárzó, **hangváltó**).',
        fact: 'Egy 20 cm-es mélysugárzó membránja a teljes mozgó résszel együtt jellemzően csak néhány tíz gramm – mégis másodpercenként akár ezerszer is irányt vált.'
      },
      {
        id: 'perem', z: 5, name: 'Perem (külső felfüggesztés)', svg: surround, explode: [-150, 0], badge: [160, 186], en: 'surround',
        what: 'A membrán külső szélét a kosárhoz rögzítő, puha, félkör keresztmetszetű **gumi- vagy habgyűrű**. Engedi, hogy a membrán előre-hátra mozogjon, de **oldalra ne** – és légmentesen zárja a rést, hogy a membrán előtti és mögötti levegő ne keveredjen.',
        madeOf: '**Gumi** (pl. butilkaucsuk vagy SBR), **poliuretán hab**, vagy speciális lakkal átitatott **szövet**. A habperem könnyű, de 15–25 év alatt elöregedhet és szétmállhat; ilyenkor a peremet ki lehet cserélni.',
        how: 'A gumit forró szerszámban vulkanizálják gyűrűvé (a habot hőformázzák), majd a belső szélét a membránra, a külsőt a kosár peremére ragasztják.',
        uni: 'A perem és a centráló együtt adják a mozgó rész **rugóállandóját** (`k_ms`, vagy a reciproka, a **compliance**: `C_ms = 1/k_ms`). A mozgó tömeggel (`M_ms`) együtt ez határozza meg a hangszóró **saját rezonanciafrekvenciáját**: `f_s = 1 / (2π·√(M_ms·C_ms))`. Nagy kitérésnél a rugó nemlineárissá válik (keményedik), ami torzítást okoz.',
        fact: 'A régi hangfalak habperemei azért morzsolódnak szét, mert a poliuretánt a levegő oxigénje, nedvessége és az UV-fény lassan lebontja.'
      },
      {
        id: 'porvedo', z: 6, name: 'Porvédő sapka', svg: cap, explode: [-190, 0], badge: [298, 300], en: 'dust cap',
        what: 'A membrán közepén lévő kis, kidomborodó kupola. **Elzárja a lengőtekercs és a légrés felé vezető nyílást**, hogy ne jusson be **por**, vasreszelék vagy apró szennyeződés – egy porszem is súrlódást és recsegést okozhatna a szűk résben. Emellett merevíti a membrán közepét.',
        madeOf: 'Papír, szövet, műanyag vagy alumínium; egyes típusokon áteresztő szövet, hogy a mögötte összenyomódó levegő ki tudjon áramolni.',
        how: 'A membránnal azonos anyagból préselik vagy mélyhúzzák, majd a membrán nyakára ragasztják, miután a lengőtekercset bekötötték.',
        fact: 'A porvédő sapka mögött a középpólusban gyakran egy furat fut végig – ezen át „lélegzik” a membrán mögötti kis légtér, különben a sapka alatt a levegő rugóként fékezné a mozgást.'
      },
      {
        id: 'lengotekercs', z: 3, name: 'Lengőtekercs', svg: coil, explode: [-60, 0], badge: [402, 258], en: 'voice coil and former',
        terms: ['fizika-bsc/lorentz-ero', 'fizika-bsc/faraday-indukcio', 'villamosmernoki/impedancia'],
        what: 'Vékony **rézhuzalból** tekert kis tekercs egy henger alakú **tekercstesten**. A légrésben ül, a mágnes terében. Amikor az erősítő árama átfolyik rajta, **erő hat rá**: ha az áram az egyik irányba folyik, előre lökődik, ha a másikba, hátra. A tekercstest másik vége a membránhoz van ragasztva, így a membrán együtt mozog a tekerccsel.',
        madeOf: '**Zománcozott rézhuzal** (könnyebb hangszórókban rézzel bevont alumíniumhuzal) egy hőálló tekercstesten, ami **poliimid fóliából**, papírból vagy vékony **alumíniumból** készül. A tekercset hőálló ragasztó tartja egyben – munka közben akár 150–200 °C-ra is felmelegedhet.',
        how: 'Gép tekercseli a huzalt a tekercstestre, rétegenként ragasztóval, majd kemencében kikeményítik. A kész tekercset sablon (vékony távtartó hüvely) segítségével pontosan a légrés közepére állítják be, és így ragasztják a centrálóhoz és a membránhoz.',
        uni: 'A tekercsre ható erő `F = B·l·i`, ahol a `Bl` szorzat (**erőtényező**, jellemzően 5–20 T·m) a hangszóró „motorerősségét” adja meg. A mozgó tekercsben `u = Bl·v` **visszaható feszültség** indukálódik, ezért a hangszóró elektromos **impedanciája** a rezonanciafrekvencián csúcsot mutat. A névleges impedancia (4 vagy 8 Ω) csak egy jellemző érték; a tekercs egyenáramú ellenállása (`R_e`) kisebb, a frekvencia növekedésével pedig a tekercs induktivitása miatt az impedancia ismét nő.',
        fact: 'A hangszóró fordítva is működik: ha a membránjába beszélünk, a mozgó tekercsben feszültség indukálódik – ez a dinamikus mikrofon elve.'
      },
      {
        id: 'centralo', z: 3, name: 'Centráló („pók”)', svg: spider, explode: [-30, 0], badge: [364, 236], en: 'spider (centering suspension)',
        terms: ['mechanika/hooke', 'mechanika/szabad-rezges'],
        what: 'A membrán mögött, a tekercstest körül lévő **hullámos, merev szövetkorong**. **Középen tartja a lengőtekercset**, hogy az egy pillanatra se súrolja a légrés falát, és **rugóként** visszahúzza a membránt a nyugalmi helyzetébe. A hullámai miatt előre-hátra könnyen enged, oldalra viszont nagyon merev.',
        madeOf: 'Fenolgyantával vagy más műgyantával átitatott **pamut- vagy aramidszövet**, amelyet hullámosra préselnek.',
        how: 'Az átitatott szövetet forró, hullámos szerszámban préselik, ezzel a gyanta kikeményedik, és a szövet megtartja a hullámos formát. A belső szélét a tekercstestre, a külsőt a kosár vállára ragasztják.',
        uni: 'A centráló a teljes felfüggesztési merevség jelentős részét adja. Nagy kitérésnél (a lineáris lökethatár, `X_max` felett) merevsége gyorsan nő – ez részben **védelem** is: megakadályozza, hogy a tekercs kiugorjon a légrésből vagy a hátlemeznek ütközzön.',
        fact: 'Nevét onnan kapta, hogy a régi hangszórókban a membránt néha küllőszerű, „pókláb” formájú lemezek tartották középen.'
      },
      {
        id: 'magnes', z: 2, name: 'Állandó mágnes', svg: magnet, explode: [150, 0], badge: [430, 372], en: 'permanent magnet (ferrite ring)',
        terms: ['fizika-bsc/ampere-torveny'],
        what: 'A hangszóró hátulján lévő nehéz **gyűrű**. Ez adja a **mágneses teret**, amelyben a lengőtekercs mozog. Minél erősebb a tér a légrésben, annál nagyobb erővel mozdul a tekercs ugyanakkora áramtól, vagyis annál **hangosabb** és pontosabb lesz a hangszóró. A mágnes nem „fogy el”: rendes használat mellett évtizedekig megtartja a mágnesességét.',
        madeOf: 'Olcsóbb hangszórókban **ferrit** (vas-oxid stroncium- vagy bárium-oxiddal, kerámiaszerű anyag), a kisebb és könnyebb típusokban **neodímium–vas–bór** ötvözet, régebben **alnico** (alumínium–nikkel–kobalt–vas).',
        how: 'A ferritport formába préselik, majd 1000 °C fölött kiégetik (szinterelik). A mágnest gyakran csak a pólusvasakkal való összeragasztás **után mágnesezik fel**, egy erős áramimpulzusokkal működő tekercsben – így könnyebb kezelni a gyártás közben.',
        uni: 'A mágnes a **mágneses kört** táplálja: a fluxus a mágnesből a homloklemezen át a légrésbe, onnan a középpóluson és a hátlemezen át zárul. A légrés indukciója (jellemzően kb. 0,8–1,5 T) a mágnes munkapontjától és a kör **reluktanciájától** függ; a légrés a reluktancia nagy részét adja, ezért kell keskenynek lennie. A neodímium mágnes energiaszorzata (`(BH)_max`) kb. tízszerese a ferritének, ezért ugyanakkora erőhöz sokkal kisebb is elég.',
        fact: 'A neodímium mágneseket az 1980-as évek elején fejlesztették ki; ezek tették lehetővé az apró, de erős fülhallgató- és telefonhangszórókat.'
      },
      {
        id: 'homloklemez', z: 2, name: 'Homloklemez (felső pólustárcsa)', svg: topPlate, explode: [80, 0], badge: [400, 182], en: 'top plate (front plate)',
        what: 'Lyukas **vaskorong** a mágnes előtt. A mágnes terét **összegyűjti és a légrés felé tereli**: a belső pereme és a középpólus között alakul ki a keskeny, nagyon erős mágneses tér, amelyben a lengőtekercs mozog.',
        madeOf: 'Lágy, **alacsony széntartalmú acél** (lágyvas): könnyen átvezeti a mágneses teret, de maga nem marad mágneses. Gyakran horganyzott vagy fekete bevonatú a rozsda ellen.',
        how: 'Acéllemezből kivágják (sajtolják), a belső furatot pontos méretre esztergálják, majd a mágnesre ragasztják úgy, hogy a furata pontosan egy tengelybe essen a középpólussal.',
        uni: 'A homloklemez **vastagsága** (a légrés hosszúsága, `h_g`) és a lengőtekercs **magassága** (`h_c`) határozza meg a lineáris lökethatárt: alulnyúló (`h_c < h_g`) vagy túlnyúló (`h_c > h_g`) tekercs esetén `X_max ≈ |h_c − h_g| / 2`. Amíg a tekercsben ugyanannyi menet marad a térben, a `Bl` állandó, és a hangszóró kevéssé torzít.',
        fact: 'A légrés gyakran csak kb. 1 mm széles – a tekercs mindkét oldalán néhány tized milliméter a hézag, ezért kell ilyen pontosan központosítani.'
      },
      {
        id: 'hatlemez', z: 2, name: 'Hátlemez és középpólus (légréssel)', svg: yoke, explode: [230, 0], badge: [462, 324], en: 'back plate and pole piece',
        what: 'A mágnes mögötti vaslemez, közepén egy előrenyúló **vashengerrel** (középpólus). A homloklemezzel együtt ezek a **pólusvasak**: a mágneses teret körbevezetik, és a középpólus vége meg a homloklemez belső pereme között egy **gyűrű alakú résben** sűrítik össze. Ez a **légrés** – a hangszóró „szíve”, itt mozog a lengőtekercs.',
        madeOf: 'Lágyacél, egy darabból sajtolva vagy esztergálva (ún. T-pólus). A középpólusban gyakran **szellőzőfurat** van, hogy a tekercs mögötti levegő ki-be áramolhasson és hűtse a tekercset.',
        how: 'Hidegfolyatással vagy esztergálással készül, a pólus végét pontos átmérőre köszörülik. Az összeragasztott mágnesrendszert központosító tüskével illesztik, hogy a légrés körben mindenütt egyforma legyen.',
        uni: 'A középpólusra gyakran **rézgyűrűt** vagy rézsapkát (ún. Faraday-gyűrű) tesznek: ez rövidre zárt menetként csökkenti a lengőtekercs induktivitását és az áram okozta fluxusmodulációt, így magas frekvencián kevesebb a torzítás.',
        fact: 'Ha a hangszóró recseg, gyakran a légrésbe jutott vasreszelék vagy a túlmelegedéstől deformálódott tekercs súrolja a pólusvasat.'
      },
      {
        id: 'kosar', z: 1, name: 'Kosár (hangszóróváz)', svg: basket, explode: [0, 0], badge: [262, 389], en: 'basket (frame, chassis)',
        what: 'A hangszóró **váza**: elöl a peremet és a membránt, középen a centrálót, hátul a mágnesrendszert tartja, és ezzel csavarozzuk a hangszórót a doboz előlapjára. Nagy „ablakai” vannak, hogy a membrán mögötti levegő szabadon mozoghasson.',
        madeOf: 'Olcsóbb hangszórókban **sajtolt acéllemez**, a jobbakban **öntött alumínium** (merevebb, nem rezeg, és jobban vezeti el a hőt a mágnesrendszertől). Kis hangszórókban műanyag is lehet.',
        how: 'Az acélkosarat egyetlen lemezből mélyhúzással és kivágással sajtolják, az alumíniumot nyomásos öntéssel készítik. A kosárra szerelik a forrfüleket is, amelyekhez a kivezetések csatlakoznak.',
        fact: 'Ha a kosár nem elég merev, a nagy mélyhangok erejétől maga is rezeg – ezt zümmögő, „búgó” mellékhangként halljuk.'
      },
      {
        id: 'bekotes', z: 3, name: 'Bekötés (litze és csatlakozó)', svg: wires, explode: [0, -24], badge: [600, 104], en: 'tinsel leads and terminals',
        what: 'A lengőtekercs két vége **vékony, sodrott, nagyon hajlékony vezetéken** (litze) jut el a kosáron lévő **forrfülekig**, onnan kábel visz a doboz hátulján lévő **csatlakozóig**, ahová az erősítő kábelét kötjük. A **piros** a „+”, a **fekete** a „−”. Ha két hangszóró közül az egyiket fordítva kötjük be, az egyik membrán előre megy, amikor a másik hátra, és a mélyek gyengébbek lesznek.',
        madeOf: 'A litze rézszálakból sodort, textilmagra font vezeték, amely milliószor is hajlítható törés nélkül. A kábel szigetelt rézvezeték, a csatlakozó aranyozott vagy nikkelezett sárgaréz.',
        how: 'A litzét a tekercs kivezetéséhez és a forrfülekhez forrasztják, a membránon és a centrálón át ragasztással rögzítik úgy, hogy ne tudjon a membránhoz csapódni.',
        uni: 'A helyes **polaritás** fontos: pozitív feszültségugrásra a membrán előre (a hallgató felé) mozdul. Ellentétes fázisú bekötésnél a két hangszóró hangja a mély frekvenciákon részben kioltja egymást, és a térhatás (sztereó kép) is szétesik.',
        fact: 'A litze azért sodrott, mert egy tömör huzal a sok millió hajlítástól már néhány óra alatt eltörne.'
      },
      {
        id: 'doboz', z: 0, name: 'Hangdoboz', svg: box, explode: [0, 0], badge: [740, 80], en: 'loudspeaker enclosure (cabinet)',
        terms: ['fizika-bsc/interferencia', 'fizika-bsc/allohullam'],
        what: 'A hangszóró membránja **hátrafelé is** hangot ad, de ellentétes fázisban: amikor elöl sűrűsödés van, hátul ritkulás. Doboz nélkül a mély hangok hosszú hullámai a hangszóró széle körül „átfolynának”, és **kioltanák** egymást (**akusztikus rövidzár**) – a basszus szinte eltűnne. A doboz elválasztja a hátsó hangot az elülsőtől. A **zárt dobozban** a bezárt levegő **rugóként** fékezi a membránt.',
        madeOf: 'Általában 15–25 mm vastag **MDF** (préselt farostlemez) vagy rétegelt lemez: nehéz, merev és jól csillapítja a saját rezgéseit. Belül gyakran merevítő bordák vannak.',
        how: 'A lapokat méretre vágják, a hangszóró és a reflexcső helyét kimarják, majd ragasztva, légmentesen összeállítják. Végül fóliázzák vagy festik, és elölre hangszövet (rács) kerül.',
        uni: 'Zárt dobozban a `V_b` térfogatú levegő merevsége hozzáadódik a felfüggesztéséhez: `α = V_as / V_b`, és a rendszer rezonanciája `f_c = f_s·√(1 + α)` értékre nő. Az alsó határfrekvencia és a jóság (`Q_tc`) összefüggését **Thiele és Small** paraméterei írják le (`f_s`, `Q_ts`, `V_as`). A doboz belsejében **állóhullámok** alakulhatnak ki a párhuzamos falak között – ezeket csillapító anyag és nem párhuzamos falak mérséklik.',
        fact: 'Egy 50 Hz-es mély hang hullámhossza kb. 6,9 m – ezért kell a doboz a hátsó hang „elzárásához”: egy kis hangszóró széle ennél sokkal közelebb van.'
      },
      {
        id: 'reflexcso', z: 2, name: 'Reflexcső (basszusreflex)', svg: port, explode: [-70, 0], badge: [250, 489], en: 'bass-reflex port (vent)',
        terms: ['mechanika/rezonancia', 'villamosmernoki/rezonancia'],
        what: 'Egy cső, amely a doboz belsejét a külvilággal köti össze. A csőben lévő levegő **dugóként** ki-be rezeg a doboz levegőjén, mint egy rugón – ugyanúgy, mint amikor egy üveg szájába fújva búg az üveg. A cső hossza és átmérője úgy van megválasztva, hogy ez a rezonancia **a legmélyebb hangoknál** legyen: ott a cső segít a membránnak, és **mélyebb, hangosabb basszus** szól ugyanakkora dobozból.',
        madeOf: 'Műanyag (PVC vagy ABS) cső, kilépő végén lekerekített, kiszélesedő „tölcsérrel”, hogy a gyorsan áramló levegő ne süvítsen.',
        how: 'A cső hosszát a doboz térfogatából és a kívánt hangolási frekvenciából számolják ki, és a kimart nyílásba ragasztják. Vannak hangfalak, ahol a reflexnyílás hátul vagy alul van.',
        uni: 'A reflexdoboz **Helmholtz-rezonátor**: `f_B = (c / 2π)·√(S / (V_b·L_eff))`, ahol `S` a cső keresztmetszete, `L_eff` a vég-korrekcióval növelt hossza. A hangolási frekvencián a membrán kitérése minimális, a hangot főleg a cső sugározza. Alatta a cső és a membrán ellentétes fázisban sugároz, ezért a reflexdoboz frekvenciamenete meredekebben (kb. 24 dB/oktáv) esik, mint a zárté (kb. 12 dB/oktáv).',
        fact: 'A basszusreflexet Albert Thuras szabadalmaztatta az Egyesült Államokban 1932-ben.'
      },
      {
        id: 'csillapito', z: 1, name: 'Csillapító töltet', svg: wool, explode: [0, 0], badge: [728, 200], en: 'damping material (acoustic wadding)',
        what: 'Puha **gyapjú-, poliészter- vagy szivacsréteg** a doboz falain belül. Elnyeli a dobozban ide-oda verődő hangot, hogy az ne jusson vissza a membránon át, és ne okozzon **zengő, dobozos** hangot.',
        madeOf: 'Poliészter- vagy birkagyapjú vata, ásványgyapot, nyitott cellás poliuretán hab vagy bitumenes lap a falakon.',
        how: 'A falakra ragasztják vagy tűzik; zárt dobozban néha az egész belső teret lazán kitöltik vele.',
        uni: 'Zárt dobozban a laza töltet a levegő összenyomását részben **izotermikussá** teszi (a szálak elvezetik a hőt), ami úgy hat, mintha a doboz kb. 10–20%-kal nagyobb lenne. Közben a súrlódás veszteséget is visz a rendszerbe, ami csökkenti a rezonancia jóságát.',
        fact: 'Reflexdobozban óvatosan kell bánni a töltettel: ha a cső elé is kerül belőle, elfojtja a cső rezonanciáját.'
      }
    ],
    uni: {
      text: 'A dinamikus hangszóró elektromechanikus–akusztikus **átalakító**, amelyet alacsony frekvencián egy koncentrált paraméterű, másodrendű rendszerrel írunk le (**Thiele–Small-modell**). Mechanikai oldal: `M_ms·ẍ + R_ms·ẋ + x/C_ms = Bl·i`; elektromos oldal: `u = R_e·i + L_e·di/dt + Bl·ẋ`. A `Bl` erőtényező köti össze a két oldalt (girátor).\n\nA legfontosabb paraméterek: a saját rezonancia `f_s = 1/(2π·√(M_ms·C_ms))`, a jóságok (`Q_ms`, `Q_es = 2π·f_s·M_ms·R_e/(Bl)²`, `Q_ts`), a membránfelület `S_d` és az egyenértékű térfogat `V_as = ρ·c²·S_d²·C_ms`.\n\nA hatásfok kicsi: a referenciahatásfok `η₀ = (4π²/c³)·f_s³·V_as/Q_es`, egy átlagos otthoni hangszóróé kb. **0,5–2%**. Az érzékenységet ezért dB-ben adják meg 1 W (8 Ω-on 2,83 V) bemenetre, 1 m távolságban: `L ≈ 112 dB + 10·lg η₀`, így az 1%-os hatásfok kb. 92 dB-nek felel meg.\n\nZárt dobozban `f_c = f_s·√(1 + V_as/V_b)` és `Q_tc = Q_ts·√(1 + V_as/V_b)`; a `Q_tc ≈ 0,707` a legsimább (Butterworth) beállítás. Reflexdobozban a doboz és a cső Helmholtz-rezonátora negyedrendű felüláteresztő szűrőt alkot.',
      terms: ['fizika-bsc/lorentz-ero', 'fizika-bsc/faraday-indukcio', 'fizika-bsc/harmonikus-rezges', 'mechanika/csillapitas', 'mechanika/rezonancia', 'villamosmernoki/impedancia', 'elektronika/erosito-osztalyok']
    },
    steps: [
      { icon: '🧲', title: '1. A mágnesrendszer', text: 'A **hátlemezt a középpólussal**, a **ferritgyűrűt** és a **homloklemezt** egymásra ragasztják, egy központosító tüske tartja egy tengelyben a részeket. Ezután egy erős áramimpulzus **felmágnesezi** a mágnest.', parts: ['hatlemez', 'magnes', 'homloklemez'] },
      { icon: '🪣', title: '2. A kosár felszerelése', text: 'A **kosarat** a homloklemezre csavarozzák vagy ragasztják, és felszerelik rá a forrfüleket.', parts: ['kosar'] },
      { icon: '🌀', title: '3. A lengőtekercs', text: 'Gép tekercseli a **rézhuzalt** a tekercstestre, majd kemencében kikeményítik a ragasztót.', parts: ['lengotekercs'] },
      { icon: '🎯', title: '4. Központosítás', text: 'A tekercset vékony **távtartó hüvellyel** (sablonnal) a légrés közepére állítják, és a **centrálót** a tekercstestre és a kosár vállára ragasztják.', parts: ['lengotekercs', 'centralo'] },
      { icon: '📯', title: '5. Membrán és perem', text: 'A **membrán** nyakát a tekercstestre, a **peremet** a kosár elülső szélére ragasztják. Amikor a ragasztó megkötött, kihúzzák a sablont.', parts: ['membran', 'perem'] },
      { icon: '🔌', title: '6. Bekötés és porvédő', text: 'A tekercs kivezetéseit **litzével** a forrfülekhez forrasztják, végül felragasztják a **porvédő sapkát**.', parts: ['bekotes', 'porvedo'] },
      { icon: '📈', title: '7. Mérés', text: 'Minden hangszórót bemérnek: **impedanciát, frekvenciamenetet, rezonanciát**, és meghallgatják, nem súrlódik-e a tekercs („recsegés-teszt”).', parts: ['lengotekercs', 'membran'] },
      { icon: '📦', title: '8. Hangdobozba szerelés', text: 'A hangszórót a **dobozba** csavarozzák, a **reflexcső** és a **csillapító töltet** a helyére kerül, a kábel a hátsó **csatlakozóhoz** fut.', parts: ['doboz', 'reflexcso', 'csillapito', 'bekotes'] }
    ],
    history: [
      { year: '1861', text: '**Philipp Reis** német tanár készüléke már elektromos jelből hangot ad vissza – egy rezgő vasrúddal, nagyon halkan.' },
      { year: '1876', text: '**Alexander Graham Bell** telefonjának hallgatójában egy mágnes előtti vaslemez rezeg: ez minden hangszóró egyik őse.' },
      { year: '1874–1877', text: '**Werner von Siemens** leírja és szabadalmaztatja a mágneses térben mozgó tekercs elvét – akkor még nem volt erősítő, amely meghajtotta volna.' },
      { year: '1898', text: '**Oliver Lodge** angol fizikus kísérleti mozgótekercses (dinamikus) hangszórót készít.' },
      { year: '1915', text: 'Peter Jensen és Edwin Pridham (Magnavox) mozgótekercses, tölcséres hangszóróval szólaltat meg zenét és beszédet nagy tömeg előtt.' },
      { year: '1925', text: '**Chester Rice** és **Edward Kellogg** (General Electric) megalkotja a mai értelemben vett dinamikus hangszórót: kúpos membrán, rugalmas felfüggesztés, a rezonancia a hallható tartomány alján.' },
      { year: '1932', text: '**Albert Thuras** amerikai szabadalmat kap a **basszusreflexes** hangdobozra.' },
      { year: '1954', text: '**Edgar Villchur** bemutatja a zárt, „akusztikus felfüggesztésű” kis hangfalat (AR-1): a doboz levegője is a rugó része.' },
      { year: '1961–1973', text: 'Az ausztrál **Neville Thiele** (1961) és **Richard Small** (1970-es évek eleje) kidolgozza a hangszóró és a doboz számítását a ma is használt paraméterekkel.' },
      { year: '1980-as évek', text: 'Megjelennek a **neodímium mágnesek**; a hangszórók kisebbek és könnyebbek lesznek, ma egy telefonban több apró dinamikus hangszóró is van.' }
    ],
    quiz: [
      { q: 'Mi mozgatja a lengőtekercset (és vele a membránt) egy dinamikus hangszóróban?', options: ['A tekercs melegedése miatti hőtágulás, ami előre-hátra nyomja', 'A mágneses térben folyó áramra ható erő (Lorentz-erő)', 'A membrán mögött összenyomódó levegő nyomásváltozása', 'A kosár rezgése, amelyet az erősítő tápegysége kelt'], answer: 1, explain: 'A légrésben a mágnes tere és a tekercs árama együtt `F = B·I·l` erőt ad; az áram irányának váltakozásával az erő iránya is váltakozik.' },
      { q: 'Melyik két alkatrész között van a légrés, amelyben a lengőtekercs mozog?', options: ['A membrán széle és a porvédő sapka között', 'A kosár és a gumiperem között', 'A homloklemez és a középpólus között', 'A mágnes és a hátlemez között'], answer: 2, explain: 'A mágnes terét a pólusvasak terelik a homloklemez belső pereme és a középpólus közötti keskeny gyűrűs résbe – itt a legerősebb a tér.' },
      { q: 'Miért szól sokkal gyengébben a basszus, ha egy mélysugárzót doboz nélkül, szabadon tartunk a kezünkben?', options: ['Mert a membrán hátulról sugárzott, ellentétes fázisú hangja kioltja az elülsőt', 'Mert doboz nélkül a mágnes nem kap elég hűtést, és ezért gyengébb lesz a mágneses tere', 'Mert a kezünk elnyeli a mély hangokat, a magasakat viszont szinte változatlanul átengedi', 'Mert doboz nélkül az erősítő védelme lekapcsolja a mély frekvenciákat'], answer: 0, explain: 'Ez az akusztikus rövidzár: a mély hang hullámhossza sokkal nagyobb a hangszórónál, így a hátsó hang körbefolyik és kioltja az elülsőt. A doboz ezt akadályozza meg.' },
      { q: 'Mire való a hangdoboz reflexcsöve?', options: ['A dobozban felmelegedett levegőt engedi ki, hogy a lengőtekercs hűljön', 'A csőben rezgő levegő a hangolási frekvencia körül megerősíti a mélyeket', 'A magas hangokat vezeti ki a dobozból, hogy élesebben és tisztábban szóljanak', 'Kiegyenlíti a légnyomást, ha a hangfalat hegyre vagy repülőre visszük'], answer: 1, explain: 'A doboz levegője és a cső levegődugója Helmholtz-rezonátort alkot; a hangolási frekvencia körül a cső sugározza a hang nagy részét, így mélyebb basszus szól ugyanakkora dobozból.' },
      { q: 'Egy 8 Ω-os hangszóróra (tisztán ohmos terhelésnek tekintve) 2,83 V effektív értékű feszültséget kapcsolunk. Mekkora teljesítményt vesz fel?', options: ['kb. 0,35 W', 'kb. 1 W', 'kb. 2,8 W', 'kb. 22,6 W'], answer: 1, explain: '`P = U² / R = 2,83² / 8 ≈ 8 / 8 = 1 W`. Ezért adják meg a hangszórók érzékenységét 2,83 V-ra (8 Ω-on ez 1 W), 1 m távolságban mérve.' },
      { q: 'Kb. az elektromos teljesítmény hány százaléka lesz hang egy átlagos otthoni hangszóróban?', options: ['kb. 1%', 'kb. 25%', 'kb. 50%', 'kb. 90%'], answer: 0, explain: 'Egy átlagos dinamikus hangszóró hatásfoka kb. 0,5–2%; a többi főleg a lengőtekercsben hővé alakul. Ezért melegszik fel a tekercs hangos zenénél.' },
      { q: 'Mi a centráló (pók) feladata?', options: ['Rögzíti a mágnest a kosárhoz, hogy ne mozduljon el', 'Megvédi a légrést a portól, ezért zárja a membrán közepét', 'Elzárja a doboz belsejét a reflexcsőtől a magas hangoknál', 'Középen tartja a lengőtekercset, és rugóként visszahúzza'], answer: 3, explain: 'A hullámos, gyantás szövetkorong előre-hátra enged, oldalra merev: így a tekercs nem súrolja a légrés falát, és nyugalomban mindig visszaáll a helyére.' },
      { q: 'Miért lehet egy neodímium mágneses hangszóró mágnese sokkal kisebb, mint egy hasonló erejű ferritmágneses hangszóróé?', options: ['Mert a neodímium mágnes azonos térfogatban sokkal erősebb', 'Mert a neodímium jobban vezeti az áramot, ezért kevesebb kell', 'Mert a neodímiumos hangszóróban nincs is szükség légrésre', 'Mert a neodímium mágnest csak a kosár szélére kell felszerelni'], answer: 0, explain: 'A neodímium–vas–bór mágnes energiaszorzata kb. tízszerese a ferritének, így ugyanakkora légrés-indukcióhoz sokkal kisebb mágnes is elég.' }
    ]
  });
})();
