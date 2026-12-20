/* Modell: kb. 9 m-es túravitorlás (egyárbocos, slup) oldalnézetben, orral jobbra, a víz alatti résszel (tőkesúly, kormánylapát,
 * hajócsavar). Jobbra fent a szél elleni cirkálás felülnézetben (holt szektor, fordulások), jobbra lent a vitorlán és a
 * tőkesúlyon ébredő erők felülnézetben. Vázlatos, nem méretarányos rajz. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function lead(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#7f8db0" stroke-width="1"' + NS + '/><circle cx="' + x2 + '" cy="' + y2 + '" r="2" fill="#7f8db0"' + NS + '/>'; }
  function arrow(x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 8;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + f(x2 - h * Math.cos(a - 0.42)) + ' ' + f(y2 - h * Math.sin(a - 0.42)) + ' L' + x2 + ' ' + y2 + ' L' + f(x2 - h * Math.cos(a + 0.42)) + ' ' + f(y2 - h * Math.sin(a + 0.42)) + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  }
  function line(x1, y1, x2, y2, col, w, extra) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="' + col + '" stroke-width="' + w + '"' + (extra || '') + '/>'; }
  /* kis hajó felülnézetben (cirkálás-ábrához): orr az ang irányába (fok, 0 = fel) */
  function miniBoat(x, y, ang, sailSide) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')">' +
      '<path d="M0 -13 C6 -6 6 6 4 11 L-4 11 C-6 6 -6 -6 0 -13 Z" fill="#f4f6f8" stroke="#1d3d6e" stroke-width="1.2"/>' +
      '<path d="M0 -3 Q' + (sailSide * 6) + ' 4 ' + (sailSide * 3) + ' 12" fill="none" stroke="#d64545" stroke-width="1.8"/></g>';
  }

  var WL = 358;                     // vízvonal
  var MX = 330;                     // árboc
  var defs = '<defs>' +
    '<linearGradient id="vh-hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e4e9ee"/><stop offset="1" stop-color="#aeb9c4"/></linearGradient>' +
    '<linearGradient id="vh-anti" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f5d9a"/><stop offset="1" stop-color="#173560"/></linearGradient>' +
    '<linearGradient id="vh-keel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a5058"/><stop offset=".4" stop-color="#8a939c"/><stop offset="1" stop-color="#2a2e33"/></linearGradient>' +
    '<linearGradient id="vh-sail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9eef2"/><stop offset=".6" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe6ec"/></linearGradient>' +
    '<linearGradient id="vh-jib" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6f3ea"/><stop offset="1" stop-color="#d9d2bf"/></linearGradient>' +
    '<linearGradient id="vh-mast" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d8792"/><stop offset=".4" stop-color="#eef2f6"/><stop offset="1" stop-color="#6b7380"/></linearGradient>' +
    '<linearGradient id="vh-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa9dd" stop-opacity=".45"/><stop offset="1" stop-color="#1f5f9a" stop-opacity=".55"/></linearGradient>' +
    '<linearGradient id="vh-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a866"/><stop offset="1" stop-color="#9a6a30"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér: cím, ég, víz, keretek ---------- */
  var waves = 'M14 ' + WL;
  for (var wx = 14; wx < 600; wx += 24) waves += ' Q' + (wx + 6) + ' ' + (WL - 4) + ' ' + (wx + 12) + ' ' + WL + ' Q' + (wx + 18) + ' ' + (WL + 4) + ' ' + (wx + 24) + ' ' + WL;
  var backdrop = defs +
    txt(14, 24, 'Vitorlás hajó – oldalnézet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'kb. 9 m-es túravitorlás; a víz alatti rész is látszik', 'lbl-muted') +
    // a víz (a hajótest alatt rajzolódik, átlátszó)
    '<rect x="14" y="' + WL + '" width="586" height="190" fill="url(#vh-water)"' + NS + '/>' +
    '<path d="' + waves + '" fill="none" stroke="#3a7bd5" stroke-width="1.6"' + NS + '/>' +
    // keretek
    '<rect x="612" y="16" width="238" height="290" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(622, 38, 'Szél elleni cirkálás (felülről)', 'lbl', ' font-size="12"') +
    '<rect x="612" y="316" width="238" height="232" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(622, 338, 'Miért halad a szél ellen is?', 'lbl', ' font-size="12"');

  /* ---------- 1. Hajótest és fedélzet ---------- */
  var HULL = 'M96 322 L586 312 C580 334 562 354 532 364 C470 380 360 386 250 384 C190 383 150 378 128 366 C112 356 100 342 96 322 Z';
  var hajotest = '<path d="' + HULL + '" fill="url(#vh-hull)" stroke="#2a3a4c" stroke-width="1.6"/>' +
    // algagátló festés a vízvonal alatt
    '<path d="M110 ' + WL + ' L568 ' + WL + ' C560 360 548 362 532 364 C470 380 360 386 250 384 C190 383 150 378 128 366 C120 362 114 360 110 ' + WL + ' Z" fill="url(#vh-anti)" opacity=".9"/>' +
    '<path d="M104 334 L582 324" stroke="#2f5d9a" stroke-width="3"' + NS + '/>' +
    '<path d="M100 322 L586 312" stroke="#5d6672" stroke-width="3"/>' +
    // korlát és oszlopok
    '<path d="M120 304 L570 296" stroke="#9aa4ae" stroke-width="1.2"/>' +
    [130, 200, 380, 470, 556].map(function (x) { var y = 322 - (x - 96) * 0.0204; return line(x, f(y), x, f(y - 18), '#9aa4ae', 1.6); }).join('') +
    // orrkorlát
    '<path d="M556 296 C568 296 578 302 582 312" fill="none" stroke="#9aa4ae" stroke-width="2"/>' +
    '<path d="M130 340 C220 344 400 342 560 330" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-linecap="round"' + NS + '/>';

  /* ---------- 10. Kabin (fedélzeti felépítmény) ---------- */
  var kabin = '<path d="M292 318 L300 296 L452 292 L468 312 Z" fill="url(#vh-hull)" stroke="#2a3a4c" stroke-width="1.2"/>' +
    [[318, 300], [356, 299], [394, 298], [430, 297]].map(function (w) { return '<rect x="' + w[0] + '" y="' + w[1] + '" width="24" height="8" rx="3" fill="#2a3a4c"/>'; }).join('') +
    // csúszótető és kapaszkodó
    '<path d="M300 296 L452 292" stroke="#5d6672" stroke-width="2.4"/>';

  /* ---------- 11. Segédmotor és hajócsavar (beépített, a pilótafülke alatt) ---------- */
  var motor = '<g opacity=".95"><rect x="214" y="330" width="44" height="26" rx="4" fill="#d64545" stroke="#5e1c16" stroke-width="1" stroke-dasharray="3 2"/>' +
    '<path d="M222 338 L250 338 M222 344 L250 344 M222 350 L250 350" stroke="#7a1e14" stroke-width="1.2"' + NS + '/>' +
    '<path d="M214 350 L188 392" stroke="#2a2e33" stroke-width="3"/>' +
    '<path d="M184 398 L176 384 L186 386 Z M188 392 L200 400 L190 402 Z" fill="#c9a227" stroke="#6a5212" stroke-width="1"/><circle cx="188" cy="393" r="3" fill="#6a5212"/></g>';

  /* ---------- 2. Tőkesúly (uszony + ólom bulb) ---------- */
  var tokesuly = '<path d="M300 384 L366 380 L356 470 L316 472 Z" fill="url(#vh-keel)" stroke="#1d2024" stroke-width="1.4"/>' +
    '<path d="M282 474 C290 462 380 460 392 472 C394 484 380 490 336 490 C300 490 282 486 282 474 Z" fill="url(#vh-keel)" stroke="#1d2024" stroke-width="1.4"/>' +
    '<path d="M296 472 C320 466 360 466 382 470" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"' + NS + '/>' +
    '<path d="M318 392 L310 462" stroke="rgba(255,255,255,.3)" stroke-width="2"' + NS + '/>';

  /* ---------- 3. Kormánylapát és kormányrúd ---------- */
  var kormany = '<path d="M134 316 L134 376" stroke="#2a2e33" stroke-width="4"/>' +
    '<path d="M124 372 L150 370 L158 452 Q140 458 126 452 Z" fill="url(#vh-keel)" stroke="#1d2024" stroke-width="1.2"/>' +
    '<path d="M134 314 L200 300" stroke="#6a4218" stroke-width="5" stroke-linecap="round"/><path d="M134 314 L200 300" stroke="url(#vh-wood)" stroke-width="3.4" stroke-linecap="round"/>' +
    '<circle cx="134" cy="315" r="3.4" fill="#5d6672" stroke="#1d2024" stroke-width=".8"/>';

  /* ---------- 6. Nagyvitorla (grósz) – lécekkel ---------- */
  var nagyvitorla = '<path d="M' + (MX + 3) + ' 70 L' + (MX + 3) + ' 278 L152 284 C180 210 260 120 ' + (MX + 3) + ' 70 Z" fill="url(#vh-sail)" stroke="#8a96a2" stroke-width="1.2"/>' +
    [[318, 116, 268, 128], [306, 160, 226, 176], [298, 204, 196, 222], [292, 246, 168, 262]].map(function (b) { return line(b[0], b[1], b[2], b[3], '#b9c4ce', 1.6, NS); }).join('') +
    '<path d="M' + (MX + 3) + ' 70 L' + (MX + 3) + ' 278" stroke="#5d6672" stroke-width="2"' + NS + '/>' +
    // reffsor és vitorlaszám
    '<path d="M' + MX + ' 236 L176 252" stroke="#9aa4ae" stroke-width="1" stroke-dasharray="2 4"' + NS + '/>';

  /* ---------- 5. Bum (a nagyvitorla alsó éle) ---------- */
  var bum = '<path d="M' + MX + ' 282 L150 288" stroke="#2a2e33" stroke-width="7" stroke-linecap="round"/><path d="M' + MX + ' 282 L150 288" stroke="url(#vh-mast)" stroke-width="5" stroke-linecap="round"/>' +
    // bumtartó (vang) és csukló
    '<path d="M300 283 L' + (MX - 4) + ' 304" stroke="#5d6672" stroke-width="2"/><circle cx="' + MX + '" cy="282" r="3" fill="#2a2e33"/>';

  /* ---------- 7. Orrvitorla (fokk) ---------- */
  var orrvitorla = '<path d="M344 94 L548 302 L400 300 C380 230 366 160 344 94 Z" fill="url(#vh-jib)" stroke="#8a8470" stroke-width="1.2"/>' +
    '<path d="M352 118 C372 180 388 240 402 296" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="6"' + NS + '/>' +
    // szélszálak (tell-tale)
    '<path d="M392 180 l10 2 M402 236 l10 2" stroke="#d64545" stroke-width="1.6"' + NS + '/>';

  /* ---------- 4. Árboc saling-gal és a széljelzővel ---------- */
  var arboc = '<rect x="' + (MX - 4) + '" y="58" width="8" height="262" fill="url(#vh-mast)" stroke="#2a2e33" stroke-width="1"/>' +
    '<path d="M' + (MX - 22) + ' 176 L' + (MX + 22) + ' 176" stroke="#2a2e33" stroke-width="3" stroke-linecap="round"/>' +
    // árboctalp a kabintetőn
    '<rect x="' + (MX - 8) + '" y="292" width="16" height="6" fill="#5d6672" stroke="#1d2024" stroke-width=".8"/>' +
    // széljelző (windex) az árboc tetején
    '<path d="M' + MX + ' 58 L' + MX + ' 46" stroke="#2a2e33" stroke-width="1.4"/>' +
    '<path d="M' + MX + ' 46 L' + (MX - 22) + ' 46" stroke="#2a2e33" stroke-width="1.4"/><path d="M' + (MX - 22) + ' 46 L' + (MX - 30) + ' 41 L' + (MX - 30) + ' 51 Z" fill="#d64545"/>' +
    '<path d="M' + (MX + 2) + ' 46 L' + (MX + 8) + ' 42 M' + (MX + 2) + ' 46 L' + (MX + 8) + ' 50" stroke="#2a2e33" stroke-width="1.2"/>' +
    '<circle cx="' + MX + '" cy="58" r="2.6" fill="#f2c94c" stroke="#7a5a10" stroke-width=".6"/>';

  /* ---------- 8. Merevítő kötélzet: előmerevítő (forstag), hátsó merevítő (achterstag), oldalmerevítők (vantni) ---------- */
  var kotelzet = line(MX, 64, 102, 322, '#5d6672', 1.4) + line(MX + 2, 92, 578, 312, '#5d6672', 1.6) +
    line(MX - 2, 64, MX - 22, 176, '#5d6672', 1.2) + line(MX - 22, 176, MX - 30, 318, '#5d6672', 1.2) +
    line(MX + 2, 64, MX + 22, 176, '#5d6672', 1.2) + line(MX + 22, 176, MX + 30, 316, '#5d6672', 1.2) +
    '<circle cx="102" cy="322" r="2.4" fill="#2a2e33"/><circle cx="578" cy="312" r="2.4" fill="#2a2e33"/>';

  /* ---------- 9. Szkótok és csörlő ---------- */
  var szkot = '<path d="M400 300 C380 306 300 306 262 308" fill="none" stroke="#e0922d" stroke-width="1.8"/>' +
    '<path d="M176 286 L176 306 L196 310" fill="none" stroke="#e0922d" stroke-width="1.8"/>' +
    '<path d="M180 300 L172 300 L172 306 L180 306 Z" fill="#5d6672"/>' +
    // csörlő a pilótafülke peremén
    '<rect x="252" y="300" width="16" height="12" rx="3" fill="url(#vh-mast)" stroke="#1d2024" stroke-width="1"/><rect x="255" y="296" width="10" height="5" rx="2" fill="#5d6672" stroke="#1d2024" stroke-width=".6"/>' +
    '<path d="M268 304 L282 296" stroke="#2a2e33" stroke-width="2.4" stroke-linecap="round"/>';

  /* ---------- 12. Szél elleni cirkálás (inzet) ---------- */
  var cirkalas = '<circle cx="731" cy="64" r="6" fill="#e0922d" stroke="#7a4a10" stroke-width="1"/>' +
    txt(742, 68, 'cél (bója)', 'lbl-muted', ' font-size="10"') +
    arrow(820, 48, 820, 92, '#3a7bd5', 2.4) + arrow(840, 48, 840, 82, '#3a7bd5', 2) + txt(830, 44, 'szél', 'lbl-muted', ' font-size="10" text-anchor="middle"') +
    // holt szektor a kiinduló hajónál
    '<path d="M731 262 L688.6 219.6 A60 60 0 0 1 773.4 219.6 Z" fill="rgba(214,69,69,.14)" stroke="#d64545" stroke-width="1" stroke-dasharray="3 2"/>' +
    txt(731, 198, 'holt szektor: kb. ±45°', 'lbl-muted', ' font-size="10" text-anchor="middle"') +
    // cikcakk útvonal
    '<path d="M731 262 L655 196 L790 82 L737 66" fill="none" stroke="#1d3d6e" stroke-width="1.6" stroke-dasharray="5 3"/>' +
    miniBoat(731, 268, -49, 1) + miniBoat(690, 226, -49, 1) + miniBoat(722, 139, 50, -1) +
    '<circle cx="655" cy="196" r="3" fill="#1d3d6e"/><circle cx="790" cy="82" r="3" fill="#1d3d6e"/>' +
    txt(650, 182, 'fordulás', 'lbl-muted', ' font-size="10" text-anchor="start"') + txt(798, 102, 'fordulás', 'lbl-muted', ' font-size="10"') +
    txt(622, 288, 'a hajó cikcakkban, széllel ferdén', 'lbl-muted', ' font-size="10"') +
    txt(622, 300, 'haladva jut el a szél felőli célhoz', 'lbl-muted', ' font-size="10"');

  /* ---------- 13. A vitorla és a tőkesúly erői (inzet) ---------- */
  var VX = 724, VY = 456;
  var vitorlaero = '<path d="M' + VX + ' ' + (VY - 70) + ' C' + (VX + 20) + ' ' + (VY - 40) + ' ' + (VX + 20) + ' ' + (VY + 40) + ' ' + (VX + 10) + ' ' + (VY + 70) + ' L' + (VX - 10) + ' ' + (VY + 70) + ' C' + (VX - 20) + ' ' + (VY + 40) + ' ' + (VX - 20) + ' ' + (VY - 40) + ' ' + VX + ' ' + (VY - 70) + ' Z" fill="#f4f6f8" stroke="#1d3d6e" stroke-width="1.4"/>' +
    // tőkesúly felülről (vékony vonal a hajó közepén)
    '<path d="M' + VX + ' ' + (VY - 6) + ' L' + VX + ' ' + (VY + 24) + '" stroke="#2a2e33" stroke-width="3"/>' +
    // vitorla felülről: ívelt profil
    '<path d="M' + VX + ' ' + (VY - 20) + ' C' + (VX - 22) + ' ' + (VY + 4) + ' ' + (VX - 30) + ' ' + (VY + 30) + ' ' + (VX - 34) + ' ' + (VY + 54) + '" fill="none" stroke="#d64545" stroke-width="3.4"/>' +
    // szél (látszólagos), oldalról-elölről
    arrow(VX + 110, VY - 86, VX + 34, VY - 30, '#3a7bd5', 2.4) + txt(VX + 112, VY - 92, 'szél', 'lbl-muted', ' font-size="10" text-anchor="end"') +
    // az eredő vitorlaerő és felbontása
    arrow(VX - 18, VY + 14, VX - 86, VY - 34, '#e0922d', 2.6) +
    arrow(VX - 18, VY + 14, VX - 18, VY - 50, '#2a9e5a', 2.4) +
    arrow(VX - 18, VY + 14, VX - 86, VY + 14, '#9a62c6', 2) +
    // a tőkesúly oldalirányú ellenereje
    arrow(VX + 4, VY + 14, VX + 66, VY + 14, '#2a2e33', 2) +
    txt(VX - 90, VY - 44, 'vitorlaerő', 'lbl', ' font-size="10.5" text-anchor="start"') +
    txt(VX - 22, VY - 60, 'előre hajt', 'lbl', ' font-size="10.5" text-anchor="end"') +
    txt(VX - 104, VY + 34, 'oldalra sodor', 'lbl-muted', ' font-size="10"') +
    txt(VX + 34, VY + 32, 'tőkesúly', 'lbl-muted', ' font-size="10"') + txt(VX + 34, VY + 44, 'ellenáll', 'lbl-muted', ' font-size="10"') +
    txt(622, 536, 'a vitorla szárnyként működik', 'lbl-muted', ' font-size="10"');

  /* ---------- Feliratok ---------- */
  var overlay =
    otx(346, 64, 'széljelző', 'start', 10.5) + lead(344, 60, 334, 50) +
    otx(304, 140, 'árboc', 'end', 10.5) + lead(306, 136, 326, 136) +
    otx(214, 108, 'nagyvitorla (grósz)', 'end', 10.5) + lead(216, 112, 254, 160) +
    otx(470, 196, 'orrvitorla (fokk)', 'start', 10.5) + lead(468, 200, 420, 220) +
    otx(150, 160, 'hátsó merevítő', 'end', 10.5) + lead(152, 164, 196, 200) +
    otx(500, 254, 'előmerevítő', 'start', 10.5) + lead(498, 250, 486, 230) +
    otx(372, 168, 'saling', 'start', 10.5) + lead(370, 172, 354, 176) +
    otx(84, 276, 'bum', 'end', 10.5) + lead(88, 280, 150, 288) +
    otx(242, 272, 'szkót', 'start', 10.5) + lead(240, 276, 236, 306) +
    otx(476, 286, 'kabin', 'start', 10.5) + lead(474, 290, 458, 300) +
    otx(28, 300, 'kormányrúd', 'start', 10.5) + lead(90, 304, 160, 308) +
    otx(274, 288, 'csörlő', 'end', 10.5) +
    otx(530, 400, 'hajótest', 'start', 10.5) + lead(528, 396, 500, 372) +
    otx(80, 470, 'kormánylapát', 'start', 10.5) + lead(116, 460, 136, 440) +
    otx(408, 452, 'tőkesúly', 'start', 10.5) + lead(406, 448, 362, 440) +
    otx(408, 486, 'ólomsúly (bulb)', 'start', 10.5) + lead(406, 482, 392, 478) +
    otx(212, 424, 'segédmotor, hajócsavar', 'start', 10.5) + lead(210, 420, 192, 400) +
    otx(586, 352, 'vízvonal', 'end', 10);

  STUDIE.addModel({
    id: 'vitorlashajo',
    title: 'Vitorlás hajó',
    icon: '⛵',
    color: '#2f5d9a',
    category: 'Járművek',
    keywords: 'vitorlás vitorláshajó jacht slup árboc bum grósz nagyvitorla fokk orrvitorla génua vitorla szkót csörlő kötélzet előmerevítő forstag hátsó merevítő achterstag oldalmerevítő vantni saling tőkesúly bulb uszony kormánylapát kormányrúd hajótest fedélzet kabin segédmotor hajócsavar széljelző cirkálás halzolás fordulás holt szektor látszólagos szél felhajtóerő oldalellenállás dőlés stabilitás vízvonal csomó Balaton Kékszalag Slocum sailboat sailing yacht keel rudder mast boom jib mainsail tacking',
    summary: 'A vitorlás hajót a szél hajtja: a vitorla úgy működik, mint egy függőleges repülőgépszárny, a víz alatti tőkesúly pedig megakadályozza, hogy a hajót oldalra sodorja a szél, és a súlyával fel is egyenesíti. Így a hajó nemcsak hátszélben, hanem a szélhez képest ferdén, cikcakkban (cirkálva) a szél ellen is haladhat.',
    scale: 'egy túravitorlás kb. 8–10 m hosszú, az árboca kb. 11–14 m magas, a tőkesúly kb. 1,5–2 m mélyre nyúlik; sebessége szélben jellemzően 4–7 csomó (kb. 7–13 km/h)',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Hátszélben könnyű megérteni a vitorlázást: a szél **tolja** a vitorlát. De a vitorlás **oldalszélben** is gyorsan halad, sőt a szél **ellen** is el tud jutni egy célhoz!\n\nA titok az, hogy a kifeszített, kissé ívelt **vitorla** úgy viselkedik, mint egy **repülőgépszárny**: a mellette elsuhanó szél a vitorlára oldalirányú erőt fejt ki, ami a hajót **ferdén előre** húzza. A víz alatt a nagy, lapos **tőkesúly** ellenáll az oldalra sodródásnak, így a hajó főleg **előre** megy. A szél ellen **cirkálni** kell: cikcakkban, a széllel kb. 45°-os szöget bezárva (jobbra fent).\n\nA nehéz **tőkesúly** egyben **ellensúly** is: ha a szél megdönti a hajót, visszahúzza függőlegesbe. A **kormánylapáttal** irányítasz, a **szkótokkal** a vitorlák szögét állítod. ⚠ Vitorlázáskor mindig viselj **mentőmellényt**, figyeld a viharjelzést (a Balatonon a parti fényjelzéseket), és csak tapasztalt felnőttel szállj hajóra!',
    parts: [
      {
        id: 'hajotest', z: 2, name: 'Hajótest és fedélzet', svg: hajotest, explode: [0, 0], badge: [470, 344], en: 'hull and deck',
        lesson: 'fiz-alap/nyomas',
        link: 'tengeralattjaro',
        what: 'A hajótest egy **vízhatlan**, üreges héj. Azért úszik, mert sok vizet szorít ki: a víz **felhajtóereje** (Arkhimédész törvénye) akkora, mint a kiszorított víz súlya. A test alja áramvonalas, hogy könnyen hasítsa a vizet. A vízvonal alatti részt **algagátló** festék védi, hogy ne nőjön rá moszat és kagyló. A fedélzeten **korlát** véd a vízbeeséstől.',
        madeOf: 'Ma többnyire **üvegszál-erősítésű műgyanta** (műanyag), néha alumínium, acél vagy fa; belül merevítő bordák, a fedélzet alatt habbal vagy balsafával töltött szendvicsszerkezet.',
        how: 'A műanyag hajótestet egy nagy, a hajó alakját tükröző **negatív formában** készítik: az üvegszövetet rétegenként fektetik be és gyantával átitatják. Kikeményedés után kiemelik, beépítik a bordákat, a válaszfalakat, majd ráragasztják a fedélzetet.',
        uni: 'A vízkiszorításos hajótest sebességét a keltett hullámrendszer korlátozza: a hajó által keltett hullám hossza a sebességgel nő, és amikor eléri a vízvonalhosszt (Froude-szám `Fr = v/√(gL) ≈ 0,4`), a hajó a saját orrhullámának „hegyére” kellene felkapaszkodnia. Ebből a **hajótest-sebesség** `v ≈ 1,25·√L` (m/s, L méterben): 8 m-es vízvonalhossznál kb. 3,5 m/s ≈ 6,9 csomó.',
        fact: 'A hajók sebességét csomóban mérik: 1 csomó = 1 tengeri mérföld óránként = 1,852 km/h.'
      },
      {
        id: 'tokesuly', z: 1, name: 'Tőkesúly (uszony és ólomsúly)', svg: tokesuly, explode: [0, 34], badge: [336, 452], en: 'keel (fin keel with ballast bulb)',
        what: 'A hajó alján lefelé nyúló **lapos uszony**, alján nehéz **ólom-** vagy öntöttvas **súllyal**. Két feladata van: 1) mint egy víz alatti szárny **ellenáll az oldalra sodródásnak**, így a szél nem tolja oldalra a hajót; 2) a **súlya** visszabillenti a hajót, ha a szél megdönti – a jó tőkesúlyos hajó ezért szinte **nem tud felborulni**.',
        madeOf: 'Öntöttvas vagy ólom súly, acél vagy kompozit uszony, erős csavarokkal a hajótest megerősített aljához rögzítve.',
        how: 'A súlyt formába öntik, megmunkálják, majd vastag csavarokkal a hajótest alján lévő megerősített részhez erősítik. A Balatonon a kis merülés miatt gyakran **emelhető** (csúszó- vagy billenő) uszonyt használnak.',
        uni: 'A dőlő hajóra ható szél nyomatékát a **visszaállító nyomaték** ellensúlyozza: `M = Δ·g·GZ`, ahol Δ a vízkiszorítás tömege, GZ a felhajtóerő és a súlypont hatásvonalainak távolsága (stabilitási kar). A mélyre helyezett ballaszt lejjebb viszi a súlypontot (G), így GZ nagy dőlésszögeknél is pozitív marad. A tőkesúly hidrodinamikai szárnyként csak akkor ad oldalerőt, ha a hajó egy kis **elsodródási szöggel** (néhány fok) halad.',
        fact: 'Egy túravitorlás tömegének gyakran harmada-fele maga a tőkesúly.'
      },
      {
        id: 'kormany', z: 3, name: 'Kormánylapát és kormányrúd', svg: kormany, explode: [-24, 10], badge: [112, 412], en: 'rudder and tiller',
        what: 'A hajó végén lévő **függőleges lapát** a víz alatt. Ha elfordítod, a mellette áramló víz oldalra tolja a hajó farát, és a hajó **fordul**. Kis hajókon egy **kormányrúddal** irányítanak: ha a rudat **balra** tolod, a hajó **jobbra** fordul – ez elsőre szokatlan! Nagyobb hajókon kormánykerék van.',
        madeOf: 'Kompozit vagy fa lapát acél vagy alumínium tengellyel; fa vagy alumínium kormányrúd.',
        how: 'A lapátot habmagra laminálják vagy fából ragasztják, profilosra csiszolják, majd a tengelyét csapágyakkal a hajótestbe szerelik.',
        fact: 'A kormánylapát csak akkor működik, ha víz áramlik mellette – ezért egy álló hajót nem lehet kormányozni.'
      },
      {
        id: 'arboc', z: 4, name: 'Árboc, saling és széljelző', svg: arboc, explode: [0, -22], badge: [314, 92], en: 'mast, spreaders and wind indicator',
        what: 'A magas, függőleges **árboc** tartja a vitorlákat. Oldalra kinyúló keresztrúdjai, a **salingok** távolabb tartják a merevítő köteleket, így azok jobban meg tudják támasztani. Az árboc tetején a **széljelző** (forgó nyíl) mutatja, honnan fúj a szél – a vitorlázó mindig ehhez igazítja a vitorlákat.',
        madeOf: 'Alumínium profil (régen fa, versenyhajókon szénszál), rozsdamentes acél szerelvények; belül csigák és vezetékek.',
        how: 'Az alumíniumárbocot egyetlen hosszú, sajtolt csőprofilból készítik, a végeit és a salingokat szegecseléssel, csavarozással erősítik fel. Az árbocot darussal állítják a hajóra.',
        fact: '⚠ Az alumíniumárboc vezeti az áramot: vízparton soha ne vezesd át a hajót légvezeték alatt, és zivatarban maradj távol tőle!'
      },
      {
        id: 'bum', z: 5, name: 'Bum', svg: bum, explode: [-10, 14], badge: [120, 292], en: 'boom',
        what: 'A bum az árbocra csuklóval erősített **vízszintes rúd**, ezen fut a nagyvitorla alsó éle. A szkóttal a bumot – és vele a vitorlát – közelebb húzod a hajó közepéhez, vagy kiengeded. ⚠ Fordulásnál a bum **átcsapódik** a hajó másik oldalára: ilyenkor mindig hajolj le!',
        madeOf: 'Alumínium vagy fa rúd, csigák, bumtartó (vang), amely lefelé húzza, hogy a vitorla ne öblösödjön túl.',
        how: 'Az árbochoz hasonlóan alumíniumprofilból készül; az árboc felőli végén a csukló, a másik végén csigák vezetik a köteleket.',
        fact: 'A bum angol neve „boom” – ez a hangja is, amikor egy figyelmetlen fejnek ütközik.'
      },
      {
        id: 'nagyvitorla', z: 4, name: 'Nagyvitorla (grósz)', svg: nagyvitorla, explode: [-24, -8], badge: [276, 236], en: 'mainsail', link: 'repulogep',
        lesson: 'fizika/newton',
        what: 'Az árboc mögötti nagy, háromszög alakú vitorla. Nem lapos: enyhén **ívelt**, mint egy szárny. Az ívét és a szögét a szkóttal és a köteleken lehet állítani – ezt hívják **trimmelésnek**. A vízszintes **lécek** tartják a formáját a hátsó szélén. Erős szélben **reffelni** kell: a vitorlát részben lehúzzák, hogy kisebb legyen.',
        madeOf: 'Erős, alig nyúló műszálas szövet (poliészter, versenyhajókon aramid vagy szénszálas laminált fólia), varrott vagy ragasztott sávokból.',
        how: 'A vitorlakészítő számítógépen tervezi meg a vitorla háromdimenziós ívét, majd a sávokat úgy szabja ki, hogy összevarrva a kívánt öblösséget adják.',
        uni: 'A vitorla aerodinamikai ereje `F = ½·ρ·v²·A·C`, ahol v a **látszólagos szél** sebessége (a valódi szél és a menetszél vektoriális összege), A a vitorlafelület, C az erőtényező, amely az állásszögtől és a profil íveltségétől függ. Kis állásszögnél az áramlás a vitorla mindkét oldalán simán követi a felületet (felhajtóerő-üzem), túl nagy állásszögnél leválik (átesés).',
        fact: 'A vitorlára varrt kis színes szálak, a szélszálak (tell-tale) megmutatják, simán áramlik-e a levegő: ha mindkét oldalon egyenesen lobognak, jó a beállítás.'
      },
      {
        id: 'orrvitorla', z: 3, name: 'Orrvitorla (fokk)', svg: orrvitorla, explode: [26, -8], badge: [452, 268], en: 'jib (headsail)',
        what: 'Az árboc előtti vitorla az **előmerevítőn** fut. A nagyvitorlával együtt dolgozik: a két vitorla közötti résen a levegő gyorsabban áramlik, ami a nagyvitorla működését is javítja. Sok hajón az orrvitorla egy forgó tengelyre **feltekerhető**, így kötélhúzással gyorsan kisebbíthető.',
        madeOf: 'Poliészter vitorlavászon, UV-védő csík a feltekert külső élen.',
        how: 'Ugyanúgy szabják és varrják, mint a nagyvitorlát; a nagyobb, a nagyvitorla mögé is átérő orrvitorlát génuának hívják.',
        fact: 'Hátszélben sok hajó egy nagy, színes, ballonszerű vitorlát is felhúz – ez a spinakker.'
      },
      {
        id: 'kotelzet', z: 2, name: 'Merevítő kötélzet', svg: kotelzet, explode: [0, -14], badge: [196, 216], en: 'standing rigging (forestay, backstay, shrouds)',
        what: 'Az árbocot **acélsodronyok** tartják a helyén: elöl az **előmerevítő** (forstag), hátul a **hátsó merevítő** (achterstag), oldalt az **oldalmerevítők** (vantnik). Ezek nélkül a vitorlák ereje kidöntené az árbocot. A kötélzet feszességét csavaros feszítőkkel állítják be.',
        madeOf: 'Rozsdamentes acél sodrony, préselt véghüvelyek, feszítőcsavarok, a hajótestbe épített erős rögzítőpontok (pütting).',
        how: 'A sodronyokat méretre vágják, a végeikre gépi préssel hüvelyeket nyomnak, majd az árboc felállítása után a feszítőcsavarokkal egyenletesen meghúzzák.',
        fact: 'A hátsó merevítő feszítésével az árboc kicsit meghajlik, és ettől a nagyvitorla laposabb lesz – erős szélben ez hasznos.'
      },
      {
        id: 'szkot', z: 6, name: 'Szkótok és csörlő', svg: szkot, explode: [0, 10], badge: [276, 328], en: 'sheets and winch',
        what: 'A **szkótok** azok a kötelek, amelyekkel a vitorlák **szögét** állítod: behúzva a vitorla a hajó közepéhez kerül (szél felé haladáshoz), kiengedve kifelé nyílik (hátszélhez). A nagy erőt a **csörlő** segít legyőzni: egy dob, amelyre a kötelet feltekerve egy karral lehet behúzni, és amely csak egy irányba forog.',
        madeOf: 'Fonott poliészter kötél; alumínium vagy krómozott bronz csörlő fogaskerekes áttétellel és kilincsművel.',
        how: 'A kötél a vitorlától csigákon át jut a csörlőhöz; a csörlőn néhány menet után egy rögzítőbe (pofás kötélfogó) akasztják.',
        fact: 'Jó szélben egy közepes orrvitorla szkótján több száz kilogrammnyi erő is lehet – ezért kell csörlő.'
      },
      {
        id: 'kabin', z: 3, name: 'Kabin', svg: kabin, explode: [0, -12], badge: [376, 278], en: 'cabin (deckhouse)',
        what: 'A fedélzetből kiemelkedő **felépítmény**, alatta a hajó belseje: fekhelyek, kis konyha (pantry), mosdó, navigációs asztal. Az ablakai beengedik a fényt, a csúszótető alatt lépcső vezet le. A pilótafülkéből (a kabin mögött) kormányoznak.',
        madeOf: 'Üvegszálas műanyag, akril vagy polikarbonát ablakok, belül fa burkolat.',
        how: 'A kabin a fedélzettel egy darabban, formában készül; a belső bútorzatot a hajótestbe ragasztják vagy csavarozzák.',
        fact: 'A hajón a jobb oldal neve „jobb” (angolul starboard), a balé „bal” (port) – éjszaka a jobb oldali lámpa zöld, a bal oldali piros.'
      },
      {
        id: 'motor', z: 2, name: 'Segédmotor és hajócsavar', svg: motor, explode: [0, 20], badge: [236, 344], en: 'auxiliary engine and propeller', link: 'benzinmotor',
        what: 'Szélcsendben, kikötéskor és szűk kikötőben a vitorlás **motorral** halad. A pilótafülke alatt általában egy kis **dízelmotor** van, amely egy tengelyen át a **hajócsavart** forgatja. Kisebb hajókon a far végére akasztott, levehető **külmotort** használnak.',
        madeOf: 'Dízelmotor, sebességváltó (előre–üres–hátra), tengely, bronz hajócsavar, üzemanyagtartály.',
        how: 'A motort rugalmas tartókra szerelik, hogy a rezgése ne jusson át a hajótestbe; a tengely egy vízzáró tömítésen át lép ki a hajóból.',
        fact: 'A Balatonon a belső égésű motoros magánhajózás erősen korlátozott, ezért ott sok vitorlás elektromos motort használ.'
      },
      {
        id: 'cirkalas', z: 0, name: 'Szél elleni cirkálás', svg: cirkalas, explode: [0, 0], badge: [638, 70], en: 'tacking upwind (beating)',
        what: 'Egy vitorlás **nem tud egyenesen szembe menni a széllel**: kb. ±45°-on belül (**holt szektor**) a vitorlák csak lobognak. Ha a cél a szél irányában van, a hajó **cikcakkban** halad: egy ideig ferdén jobbra, aztán **fordul**, és ferdén balra. Minden fordulásnál a vitorlák a hajó másik oldalára kerülnek.',
        madeOf: 'Ehhez nem kell külön alkatrész: a vitorlák szoros behúzása, a tőkesúly oldalellenállása és a pontos kormányzás együtt teszi lehetővé.',
        how: 'Fordulás: a kormányos szól („Készülj fordulni!”), a hajó orra átfordul a szélirányon, a bum átcsap, a legénység az orrvitorla szkótját átveszi a másik oldalra.',
        uni: 'A cirkálás hatékonyságát a **VMG** (velocity made good) méri: a cél irányába eső sebességkomponens, `VMG = v·cos β`, ahol β a haladási irány és a szélirány szöge. Kisebb β-nál a hajó lassabb, nagyobbnál gyorsabb, de kevésbé halad a cél felé – a kettő között van optimum (a hajó polárdiagramjából olvasható le).',
        fact: 'A szél felől érkező bója megkerülése a vitorlásversenyek legizgalmasabb része – itt dől el sokszor a helyezés.'
      },
      {
        id: 'vitorlaero', z: 0, name: 'Erők: vitorla és tőkesúly', svg: vitorlaero, explode: [0, 0], badge: [638, 360], en: 'sail force, lateral resistance and drive',
        what: 'A szél a vitorlára egy **ferde erőt** fejt ki (narancs nyíl). Ez két részre bontható: egy **előre hajtó** (zöld) és egy **oldalra sodró** (lila) részre. Az oldalra sodró erőt a **tőkesúly** ellenereje (fekete) nagyrészt kiegyenlíti, mert a víz nem enged neki könnyen oldalra csúszni. Ami marad, az az előre hajtó erő – ezért halad a hajó előre, akár félig a szél felé is.',
        madeOf: 'Erőnyilak: a fizika nyelvén vektorok összeadása és felbontása.',
        how: 'A vitorlázó a szkótokkal úgy állítja a vitorla szögét, hogy az előre hajtó rész a lehető legnagyobb legyen, az oldalra sodró és a döntő hatás pedig ne legyen túl nagy.',
        uni: 'A vitorla és a tőkesúly két, egymásra merőleges közegben (levegő, víz) működő szárny. Egyensúlyban a vitorla eredő aerodinamikai ereje és a hajótest–tőkesúly hidrodinamikai eredője egyenlő és ellentétes. A haladási irány és az eredő erő iránya közötti szöget a két rendszer **siklószáma** (felhajtóerő/ellenállás arány) határozza meg: minél jobb a vitorla és a tőkesúly L/D aránya, annál élesebben lehet a szél felé haladni.',
        fact: 'Egyes versenyvitorlások és jégvitorlások gyorsabban is haladhatnak, mint maga a szél – mert a menetszél hozzáadódik a valódi szélhez.'
      }
    ],
    uni: {
      text: 'A vitorlás hajó két közeg határán mozog: a **vitorla** a levegőben, a **tőkesúly és a kormánylapát** a vízben működik szárnyként. A vitorlára a **látszólagos szél** hat (a valódi szél és a menetszél ellentettjének vektoriális összege), az aerodinamikai erő `F = ½·ρ_lev·v_a²·A·C`. Ennek a haladási irányba eső komponense hajt, a merőleges komponens oldalra sodor és dönt.\n\nAz oldalerőt a tőkesúly hidrodinamikai ereje egyenlíti ki, amely kis **elsodródási szögnél** (leeway, kb. 3–6°) keletkezik; a víz kb. 800-szor sűrűbb a levegőnél, ezért kis felületű szárny is elég. A **döntő nyomatékot** a ballaszt és a hajótest alakja által adott visszaállító nyomaték (`Δ·g·GZ`) ellensúlyozza.\n\nA vízkiszorításos hajó sebességét a hullámkeltés korlátozza (hajótest-sebesség, `v ≈ 1,25·√L` m/s); a siklóhajók és a hordszárnyas (foiling) versenyhajók ezt a korlátot átlépik. A szél elleni haladás optimumát a hajó **polárdiagramja** (sebesség a szélszög függvényében) és a VMG adja meg.',
      terms: ['mechanika/ero', 'mechanika/nyomatek']
    },
    steps: [
      { icon: '🧭', title: '1. Széljelzés', text: 'Az **árboc** tetején lévő **széljelzőről** leolvasod, honnan fúj a szél, és ehhez választod meg az irányt.', parts: ['arboc'] },
      { icon: '⛵', title: '2. Vitorlák fel', text: 'Felhúzod a **nagyvitorlát** a **bummal** és kitekered az **orrvitorlát**; a **kötélzet** tartja az árbocot.', parts: ['nagyvitorla', 'bum', 'orrvitorla', 'kotelzet'] },
      { icon: '🪢', title: '3. Trimmelés', text: 'A **szkótokkal** és a **csörlővel** úgy állítod a vitorlák szögét, hogy a szélszálak simán lobogjanak.', parts: ['szkot', 'nagyvitorla', 'orrvitorla'] },
      { icon: '➡️', title: '4. A hajó megindul', text: 'A vitorlán keletkező erő előre hajt, a **tőkesúly** megakadályozza az oldalra sodródást.', parts: ['vitorlaero', 'tokesuly'] },
      { icon: '🎯', title: '5. Kormányzás', text: 'A **kormányrúddal** a **kormánylapátot** fordítod; a mellette áramló víz fordítja a hajót.', parts: ['kormany', 'hajotest'] },
      { icon: '↩️', title: '6. Cirkálás', text: 'Szél ellen cikcakkban haladsz, és **fordulsz**: a hajó orra átmegy a szélen, a **bum** átcsap a másik oldalra (hajolj le!).', parts: ['cirkalas', 'bum'] },
      { icon: '⚓', title: '7. Kikötés', text: 'A vitorlák lehúzása után a **segédmotorral** állsz be a kikötőbe; a **kabinban** pihenhetsz.', parts: ['motor', 'kabin'] }
    ],
    history: [
      { year: 'Kr. e. 3000 előtt', text: 'Az ókori **Egyiptomban** a Níluson már vitorlás hajókat használnak: a folyón lefelé az áramlás, felfelé az uralkodó északi szél viszi a hajót.' },
      { year: 'Kr. u. 8–11. század', text: 'A **vikingek** egyetlen nagy, négyszögletes vitorlával és evezőkkel hajózzák be az Északi-tengert és az Atlanti-óceánt.' },
      { year: '15. század', text: 'A portugál és spanyol **karavellák** háromszög alakú (latin) vitorláikkal a szélhez képest élesebben tudnak haladni – ez is segíti a nagy földrajzi felfedezéseket.' },
      { year: '1851', text: 'Az „America” nevű amerikai jacht megnyeri a Wight-sziget körüli versenyt; a díjat ma **America’s Cup** néven ismerik – a világ egyik legrégebbi sportdíja.' },
      { year: '1895–1898', text: 'Joshua **Slocum** a Spray nevű, kb. 11 m-es hajójával elsőként **kerüli meg egyedül** a Földet.' },
      { year: '1934', text: 'A Hungária Yacht Club megrendezi az első **Kékszalag** Balaton-kerülő versenyt; ma Európa egyik legrégebbi, tavat megkerülő vitorlásversenye.' },
      { year: '1960-as évek', text: 'Elterjednek az **üvegszálas műanyag** hajótestek: a vitorlás hajók sorozatban, olcsóbban készülhetnek, és sokkal több emberhez jut el a vitorlázás.' },
      { year: '1968–1969', text: 'Robin **Knox-Johnston** elsőként kerüli meg a Földet egyedül, **megállás nélkül**, 312 nap alatt.' }
    ],
    quiz: [
      { q: 'Miért nem sodorja oldalra a szél a vitorlás hajót?', options: ['A tőkesúly ellenáll a sodródásnak', 'A vitorla teljesen átengedi a szelet', 'A hajó motorja ellentart', 'A korlát felfogja a szelet'], answer: 0, explain: 'A víz alatti lapos tőkesúlyt a víz nem engedi könnyen oldalra csúszni, így a vitorla oldalirányú erejét nagyrészt kiegyenlíti.' },
      { q: 'Hogyan jut el egy vitorlás a szél felőli célhoz?', options: ['Cikcakkban, fordulásokkal', 'Egyenesen, szemben a széllel', 'Csak motorral lehetséges', 'Hátrafelé, a farával előre'], answer: 0, explain: 'A szél felé kb. ±45°-on belül nem lehet vitorlázni (holt szektor), ezért a hajó ferdén halad, és időnként fordul – ez a cirkálás.' },
      { q: 'Mire hasonlít a kissé ívelt vitorla működése?', options: ['Egy repülőgépszárnyra', 'Egy ejtőernyőre zuhanás közben', 'Egy autókerék gumijára', 'Egy esernyőre szélcsendben'], answer: 0, explain: 'A mellette elsuhanó levegő oldalirányú erőt kelt rajta, mint a szárnyon a felhajtóerőt – nem csak tolja a szél.' },
      { q: 'Miért nehéz a tőkesúly alja (ólomból vagy öntöttvasból készül)?', options: ['Mert visszabillenti a megdőlt hajót', 'Mert így gyorsabban siklik a víz felszínén', 'Mert így olcsóbb a hajó gyártása', 'Mert így jobban látszik a vízben'], answer: 0, explain: 'A mélyen lévő nagy súly lejjebb viszi a súlypontot, és ha a szél megdönti a hajót, visszahúzza függőlegesbe.' },
      { q: 'Kormányrúddal kormányzott hajón a rudat balra tolják. Merre fordul a hajó?', options: ['Jobbra', 'Balra', 'Nem fordul, csak lassul', 'Megáll és hátramegy'], answer: 0, explain: 'A rúd balra tolásakor a kormánylapát hátsó éle jobbra fordul, ezért a hajó orra jobbra kanyarodik.' },
      { q: 'Mit csinál a vitorlázó, amikor a szkótot behúzza?', options: ['Közelebb húzza a vitorlát', 'Lehúzza a vitorlát az árbocról', 'Felhúzza a horgonyt a vízből', 'Leereszti az emelhető uszonyt'], answer: 0, explain: 'A szkót a vitorla szögét állítja: behúzva a vitorla közelebb kerül a hajó közepéhez, kiengedve kifelé nyílik.' },
      { q: 'Mit kell tenni a hajón tartózkodóknak, amikor fordulásnál a bum átcsap a másik oldalra?', options: ['Lehajolni', 'Felállni a fedélzeten', 'Megfogni a bum végét', 'Kihajolni a korláton'], answer: 0, explain: 'A bum nagy erővel lendül át; ha nem hajolsz le, fejbe vághat, vagy a vízbe sodorhat.' },
      { q: 'Mekkora sebesség 1 csomó?', options: ['1,852 km/h', '1 km/h', 'kb. 1 m/s', 'kb. 10 km/h'], answer: 0, explain: '1 csomó óránként egy tengeri mérföld, azaz 1852 m/h = 1,852 km/h.' }
    ]
  });
})();
