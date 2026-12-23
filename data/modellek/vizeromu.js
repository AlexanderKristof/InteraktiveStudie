/* Modell: gátas vízerőmű – sematikus hosszmetszet a folyó mentén. Balra a tározó (felvíz), középen a betonsúlygát
 * a gerebbel, a vízbevezető zsiliptáblával, a gát koronáján az árapasztó szegmenszsilippel; a gáton át a nyomócső
 * vezet a gépházba (Francis-turbina, generátor), onnan a szívócső az alvízbe. A gépház alvízi fedélzetén
 * a transzformátor; jobbra fent a hallépcső oldalnézetben. Nem méretarányos. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  /* felirat színes háttéren (víz, beton): rögzített szín */
  function wtx(x, y, s, col, anchor, size) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" font-family="sans-serif" font-weight="700" font-size="' + (size || 11) + '" fill="' + col + '"' + NS + '>' + s + '</text>';
  }
  function poly(pts, fill, extra) { return '<polygon points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.45)" stroke-width="1" stroke-linejoin="round"' : extra) + '/>'; }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.45)" stroke-width=".8"' : extra) + '/>'; }
  function arrow(x1, y1, x2, y2, col) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + f(x2 - h * Math.cos(a - 0.5)) + ' ' + f(y2 - h * Math.sin(a - 0.5)) + ' L' + x2 + ' ' + y2 + ' L' + f(x2 - h * Math.cos(a + 0.5)) + ' ' + f(y2 - h * Math.sin(a + 0.5)) +
      '" fill="none" stroke="' + (col || 'rgba(255,255,255,.85)') + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  }

  var DAM = 'M318 112 L372 112 L372 165 C392 168 404 200 420 240 L560 470 L306 470 Z';
  var defs = '<defs>' +
    '<linearGradient id="ve-res" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb0e0"/><stop offset="1" stop-color="#1b4f80"/></linearGradient>' +
    '<linearGradient id="ve-riv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cbbe6"/><stop offset="1" stop-color="#2a6aa0"/></linearGradient>' +
    '<linearGradient id="ve-conc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dfe2e6"/><stop offset="1" stop-color="#a3a9b1"/></linearGradient>' +
    '<linearGradient id="ve-conc2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ced4"/><stop offset="1" stop-color="#959ca5"/></linearGradient>' +
    '<linearGradient id="ve-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a8468"/><stop offset="1" stop-color="#5f4d3a"/></linearGradient>' +
    '<linearGradient id="ve-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa6b2"/><stop offset=".5" stop-color="#5d6874"/><stop offset="1" stop-color="#3a434c"/></linearGradient>' +
    '<linearGradient id="ve-gen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f6fa8"/><stop offset=".4" stop-color="#7aa7dc"/><stop offset="1" stop-color="#2b4e7a"/></linearGradient>' +
    '<linearGradient id="ve-hall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f3f6"/><stop offset="1" stop-color="#d7dce2"/></linearGradient>' +
    '<linearGradient id="ve-runner" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a2a"/><stop offset=".5" stop-color="#e2c072"/><stop offset="1" stop-color="#8a6a2a"/></linearGradient>' +
    '<clipPath id="ve-dam"><path d="' + DAM + '"/></clipPath>' +
    '</defs>';

  /* ---------- Háttér: domb, alapkőzet, folyómeder, képletdoboz, esés ---------- */
  var backdrop = defs +
    '<path d="M196 150 C236 132 266 106 298 96 C314 92 324 108 330 120 L330 150 Z" fill="rgba(96,150,96,.28)"' + NS + '/>' +
    '<path d="M560 330 C600 300 640 286 700 296 C740 302 770 330 800 380 L560 380 Z" fill="rgba(96,150,96,.18)"' + NS + '/>' +
    txt(14, 24, 'Vízerőmű gáttal – hosszmetszet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'sematikus rajz; a valóságban az árapasztó a gát egy másik szakaszán van', 'lbl-muted') +
    '<g' + NS + '><rect x="12" y="54" width="250" height="72" rx="10" fill="rgba(127,141,176,.12)" stroke="#7f8db0"/>' +
    txt(22, 74, 'Teljesítmény: P = ρ · g · Q · H · η', 'lbl', ' font-size="12"') +
    txt(22, 92, 'pl. Q = 100 m³/s víz, H = 50 m esés,', 'lbl-muted', ' font-size="11"') +
    txt(22, 107, 'η = 0,9 hatásfok → P ≈ 44 MW', 'lbl-muted', ' font-size="11"') +
    txt(22, 120, '(ρ = 1000 kg/m³, g ≈ 9,81 m/s²)', 'lbl-muted', ' font-size="10"') + '</g>' +
    // alapkőzet rétegekkel
    poly([[0, 440], [120, 452], [250, 466], [306, 470], [560, 470], [560, 545], [790, 545], [860, 532], [860, 560], [0, 560]], 'url(#ve-rock)', ' stroke="#4a3b2c" stroke-width="1"') +
    '<path d="M0 470 C200 480 420 500 860 548 M0 500 C220 510 460 528 860 556" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.2"' + NS + '/>' +
    // injektált tömítőfüggöny a gát alatt
    '<path d="M316 472 L316 540 M324 472 L324 536 M332 472 L332 530" stroke="#d0c3a8" stroke-width="1.4" stroke-dasharray="3 3"' + NS + '/>' +
    // alvíz (folyó)
    poly([[790, 440], [860, 440], [860, 532], [790, 545]], 'url(#ve-riv)', ' stroke="none"') +
    '<path d="M792 440 L860 440" stroke="rgba(255,255,255,.7)" stroke-width="1.5"' + NS + '/>' +
    // esés (H)
    '<path d="M380 150 L846 150" stroke="#7f8db0" stroke-width="1" stroke-dasharray="5 4"' + NS + '/>' +
    '<path d="M846 152 L846 438 M842 160 L846 152 L850 160 M842 430 L846 438 L850 430" fill="none" stroke="#2f86c4" stroke-width="1.8"' + NS + '/>';

  /* ---------- 1. Tározó (felvíz) ---------- */
  var tarozo = poly([[0, 150], [316, 150], [308, 470], [250, 466], [120, 452], [0, 440]], 'url(#ve-res)', ' stroke="none"') +
    '<path d="M0 150 L316 150" stroke="rgba(255,255,255,.8)" stroke-width="2"/>' +
    '<path d="M30 168 Q60 164 90 168 M150 176 Q180 172 210 176 M60 196 Q90 192 120 196" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.5"' + NS + '/>' +
    // feliszapolódás a fenéken
    '<path d="M0 440 L120 452 L250 466 L300 469 L300 462 C240 456 160 444 80 438 C50 434 20 432 0 432 Z" fill="#8c7a5c" opacity=".55"' + NS + '/>' +
    arrow(150, 330, 270, 352) + arrow(170, 380, 278, 368);

  /* ---------- 2. Gát (betonsúlygát) ---------- */
  var gat = '<path d="' + DAM + '" fill="url(#ve-conc)" stroke="#5d646c" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<g clip-path="url(#ve-dam)"' + NS + '>';
  for (var ly = 140; ly < 470; ly += 28) gat += '<path d="M300 ' + ly + ' L570 ' + ly + '" stroke="rgba(0,0,0,.08)" stroke-width="1"/>';
  gat += '</g>' +
    rect(334, 418, 18, 20, '#4a5058', ' stroke="#2a2e33" stroke-width=".8" rx="8"') +                      // ellenőrző folyosó
    '<path d="M343 438 L343 470" stroke="#6b7685" stroke-width="1.2" stroke-dasharray="2 2"' + NS + '/>' +
    // a korona hídja pillérrel (háttérben) és a gépházikó
    rect(312, 100, 72, 10, '#b8bec6', ' stroke="#5d646c" stroke-width="1"') +
    poly([[318, 110], [372, 110], [372, 165], [318, 165]], 'rgba(160,168,178,.55)', ' stroke="#8a929b" stroke-width=".8"') +
    rect(352, 80, 30, 20, '#c9a14a', ' stroke="#6b5420" stroke-width=".8" rx="2"') + rect(326, 84, 20, 16, '#7d8792', ' stroke="#3a3f46" stroke-width=".8" rx="2"');

  /* ---------- 3. Árapasztó szegmenszsilippel ---------- */
  var arapaszto = '<path d="M366 130 L326 136 M366 130 L326 166" stroke="#3a434c" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M326 134 A42 42 0 0 0 326 168" fill="none" stroke="#2a2e33" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M326 134 A42 42 0 0 0 326 168" fill="none" stroke="#7d8792" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="366" cy="130" r="4" fill="#3a434c" stroke="#111" stroke-width=".8"/>' +
    '<path d="M367 104 L352 132" stroke="#c9a14a" stroke-width="3" stroke-linecap="round"/>' +
    // energiatörő medence a gát lábánál (jelzés)
    '<path d="M372 165 C392 168 404 200 420 240" fill="none" stroke="#e8f4fb" stroke-width="3" stroke-dasharray="6 4" opacity=".8"/>';

  /* ---------- 4. Gereb (uszadékfogó rács) ---------- */
  var racs = poly([[294, 314], [306, 314], [304, 396], [292, 396]], 'rgba(60,70,80,.25)', ' stroke="#2a2e33" stroke-width="1.2"');
  for (var rx = 295; rx < 306; rx += 2.6) racs += '<path d="M' + f(rx) + ' 315 L' + f(rx - 2) + ' 395" stroke="#2a2e33" stroke-width="1.2"/>';
  racs += '<path d="M240 330 L270 326 M246 344 L262 346" stroke="#6b4a2b" stroke-width="3" stroke-linecap="round"' + NS + '/>';   // uszadék (ágak)

  /* ---------- 5. Vízbevezető és elzáró zsiliptábla ---------- */
  var zsilip = rect(330, 110, 10, 228, '#3d434b', ' stroke="#2a2e33" stroke-width=".6"') +
    rect(328, 286, 14, 46, 'url(#ve-steel)', ' stroke="#22272c" stroke-width="1"') +
    '<path d="M335 110 L335 286" stroke="#1d1f22" stroke-width="1.2"' + NS + '/>' +
    '<path d="M308 336 Q316 338 322 340 M308 376 Q316 374 322 372" stroke="#5d646c" stroke-width="2" fill="none"/>';

  /* ---------- 6. Nyomócső ---------- */
  var PEN = 'M312 356 L350 356 C380 356 400 366 430 383 L540 446 C552 453 562 458 580 460 L600 462';
  var nyomocso = '<path d="' + PEN + '" fill="none" stroke="#2a2e33" stroke-width="38" stroke-linejoin="round"/>' +
    '<path d="' + PEN + '" fill="none" stroke="url(#ve-steel)" stroke-width="34" stroke-linejoin="round"/>' +
    '<path d="' + PEN + '" fill="none" stroke="#3f8fd0" stroke-width="24" stroke-linejoin="round" opacity=".9"/>' +
    '<path d="' + PEN + '" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2.4" stroke-dasharray="10 12"' + NS + '/>' +
    arrow(440, 392, 470, 410) + arrow(500, 426, 530, 444);

  /* ---------- 10. Gépház (darupálya, csarnok) + aljzat ---------- */
  var gephaz = poly([[560, 430], [700, 430], [700, 380], [790, 380], [790, 545], [560, 545]], 'url(#ve-conc2)', ' stroke="#5d646c" stroke-width="1.2"') +
    rect(566, 334, 134, 96, 'url(#ve-hall)', ' stroke="#5d646c" stroke-width="1.2"') +
    poly([[560, 336], [633, 316], [706, 336]], '#7d8792', ' stroke="#3a3f46" stroke-width="1"') +
    rect(566, 334, 6, 96, '#a3a9b1', ' stroke="none"') + rect(694, 334, 6, 96, '#a3a9b1', ' stroke="none"') +
    rect(572, 346, 122, 6, '#c9a14a', ' stroke="#6b5420" stroke-width=".8"') +                    // futódaru hídja
    rect(624, 352, 16, 8, '#3a3f46', ' stroke="none"') + '<path d="M632 360 L632 376" stroke="#1d1f22" stroke-width="1.2"/>' +
    '<path d="M628 376 Q632 384 636 376" fill="none" stroke="#1d1f22" stroke-width="1.6"/>' +
    rect(580, 362, 10, 14, '#4caf50', ' stroke="#2a2e33" stroke-width=".6" rx="1"') + rect(580, 380, 10, 6, '#2a2e33', ' stroke="none"');   // vezérlőszekrény

  /* ---------- 7. Francis-turbina: csigaház, terelőlapátok, járókerék ---------- */
  var turbina = '<circle cx="610" cy="476" r="17" fill="url(#ve-steel)" stroke="#22272c" stroke-width="1.2"/>' +
    '<circle cx="610" cy="476" r="11" fill="#3f8fd0" opacity=".9"/>' +
    '<circle cx="672" cy="476" r="12" fill="url(#ve-steel)" stroke="#22272c" stroke-width="1.2"/>' +
    '<circle cx="672" cy="476" r="7" fill="#3f8fd0" opacity=".9"/>' +
    rect(625, 462, 4, 28, '#5d6672', ' stroke="#22272c" stroke-width=".5"') + rect(653, 462, 4, 28, '#5d6672', ' stroke="#22272c" stroke-width=".5"') +
    '<path d="M630 464 L652 464 L656 486 C650 494 632 494 626 486 Z" fill="url(#ve-runner)" stroke="#5b4416" stroke-width="1"/>';
  for (var bl = 0; bl < 5; bl++) turbina += '<path d="M' + (633 + bl * 4) + ' 466 C' + (630 + bl * 4) + ' 476 ' + (634 + bl * 4) + ' 484 ' + (630 + bl * 4) + ' 491" fill="none" stroke="#5b4416" stroke-width="1"' + NS + '/>';
  turbina += rect(637, 430, 8, 34, 'url(#ve-steel)', ' stroke="#22272c" stroke-width=".8"');   // tengely

  /* ---------- 8. Generátor ---------- */
  var generator = rect(598, 392, 86, 38, 'url(#ve-gen)', ' stroke="#1c3354" stroke-width="1.2" rx="4"') +
    rect(606, 384, 70, 8, '#5d6874', ' stroke="#2a2e33" stroke-width=".8" rx="2"') +
    rect(632, 376, 18, 8, '#3a434c', ' stroke="#22272c" stroke-width=".8" rx="2"');
  for (var gx = 604; gx < 682; gx += 6) generator += '<path d="M' + gx + ' 396 L' + gx + ' 426" stroke="rgba(255,255,255,.25)" stroke-width="1.2"' + NS + '/>';
  generator += '<text x="641" y="415" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#fff"' + NS + '>G</text>';

  /* ---------- 9. Szívócső és alvíz-kifolyás ---------- */
  var szivocso = '<path d="M626 492 L656 492 C664 500 670 504 690 504 L790 490 L790 532 L690 538 C650 540 626 528 626 510 Z" fill="#3f8fd0" stroke="#22272c" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<path d="M640 500 C650 516 680 520 720 518" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.6" stroke-dasharray="8 8"' + NS + '/>' +
    arrow(730, 514, 770, 510) + arrow(800, 500, 840, 496);

  /* ---------- 11. Transzformátor és távvezeték ---------- */
  var trafo = rect(712, 340, 58, 40, '#5d6672', ' stroke="#22272c" stroke-width="1"') +
    rect(706, 344, 6, 32, '#7d8792', ' stroke="#22272c" stroke-width=".6"') + rect(770, 344, 6, 32, '#7d8792', ' stroke="#22272c" stroke-width=".6"');
  for (var fx = 716; fx < 768; fx += 5) trafo += '<path d="M' + fx + ' 346 L' + fx + ' 374" stroke="rgba(255,255,255,.22)" stroke-width="1.6"' + NS + '/>';
  [722, 741, 760].forEach(function (bx) {
    trafo += '<path d="M' + (bx - 4) + ' 340 L' + (bx - 3) + ' 318 L' + (bx + 3) + ' 318 L' + (bx + 4) + ' 340 Z" fill="#9b6a3c" stroke="#5a3a1c" stroke-width=".8"/>';
    for (var ry = 322; ry < 340; ry += 4) trafo += '<path d="M' + (bx - 5) + ' ' + ry + ' L' + (bx + 5) + ' ' + ry + '" stroke="#7a4f28" stroke-width="1.4"' + NS + '/>';
  });
  trafo += '<path d="M722 318 C760 300 796 292 830 288 M741 318 C770 306 800 300 830 298 M760 318 C786 312 808 308 830 308" fill="none" stroke="#3a3f46" stroke-width="1.2"/>' +
    '<path d="M684 410 C696 410 700 396 712 372" fill="none" stroke="#f0a020" stroke-width="2.2" stroke-dasharray="4 3"/>';

  /* ---------- 12. Hallépcső (oldalnézet, jobbra fent) ---------- */
  var hallepcso = rect(600, 52, 250, 88, 'rgba(127,141,176,.10)', ' stroke="#7f8db0" stroke-width="1" rx="10"');
  var stairs = [[612, 134]];
  for (var st = 0; st < 6; st++) {
    var sx = 612 + st * 38, fl = 128 - st * 11;       // medence: vízszintes vízfelszín, lépcsőzetes fenék
    stairs.push([sx, fl], [sx + 38, fl]);
    hallepcso += rect(sx, fl - 15, 38, 15, 'url(#ve-riv)', ' stroke="none"') +
      '<path d="M' + sx + ' ' + (fl - 15) + ' L' + (sx + 34) + ' ' + (fl - 15) + '" stroke="rgba(255,255,255,.75)" stroke-width="1.2"' + NS + '/>' +
      rect(sx + 34, fl - 21, 4, 21, '#a3a9b1', ' stroke="#5d646c" stroke-width=".6"') +
      '<path d="M' + (sx + 38) + ' ' + (fl - 21) + ' q4 6 2 15" fill="none" stroke="#6cbbe6" stroke-width="2"' + NS + '/>';
  }
  stairs.push([840, 134]);
  hallepcso += poly(stairs, '#b8bec6', ' stroke="#5d646c" stroke-width=".8"');
  [[628, 106], [704, 84], [780, 62]].forEach(function (p) {
    hallepcso += '<path d="M' + p[0] + ' ' + p[1] + ' q8 -6 16 0 q-8 6 -16 0 Z M' + p[0] + ' ' + p[1] + ' l-5 -4 l0 8 Z" fill="#f08a3c" stroke="#8a4a1a" stroke-width=".6" transform="rotate(-16 ' + p[0] + ' ' + p[1] + ')"/>';
  });
  hallepcso += arrow(650, 122, 820, 72, '#2f6f9c');

  /* ---------- Feliratok ---------- */
  var overlay = wtx(130, 250, 'TÁROZÓ (felvíz)', '#ffffff', 'middle', 13) +
    wtx(430, 330, 'gát', '#3a3f46', 'middle', 13) +
    wtx(825, 470, 'alvíz', '#ffffff', 'middle', 11) +
    wtx(633, 344, 'gépház', '#3a3f46', 'middle', 9.5) +
    otx(288, 410, 'gereb', 'end', 10.5) + otx(308, 132, 'árapasztó', 'end', 10.5) +
    otx(470, 470, 'nyomócső', 'middle', 10.5) + otx(741, 300, 'transzformátor', 'middle', 10.5) +
    otx(828, 280, 'távvezeték →', 'end', 10) + otx(838, 214, 'esés', 'end', 10.5) + otx(838, 227, '(H)', 'end', 10.5) +
    otx(725, 48, 'hallépcső (oldalnézet)', 'middle', 10.5) + otx(698, 404, 'generátor', 'start', 10) +
    wtx(700, 530, 'szívócső', '#ffffff', 'middle', 10) + otx(590, 482, 'turbina', 'end', 10);

  STUDIE.addModel({
    id: 'vizeromu',
    title: 'Vízerőmű és gát',
    icon: '💧',
    color: '#2f6f9c',
    category: 'Energia',
    keywords: 'vízerőmű vízenergia gát völgyzárógát súlygát ívgát tározó víztározó felvíz alvíz esés vízhozam vízbevezető gereb uszadékfogó zsilip zsiliptábla szegmenszsilip árapasztó nyomócső vízütés turbina Francis Kaplan Pelton Bánki terelőlapát járókerék csigaház szívócső generátor szinkrongenerátor transzformátor távvezeték gépház futódaru hallépcső megújuló energia helyzeti energia Kisköre Tiszalök Három-szurdok hydropower dam',
    summary: 'A gát felduzzasztja a folyót, így a tározó vize magasabban áll, mint az alvíz. Ez a szintkülönbség (esés) adja a víz helyzeti energiáját: a nyomócsőben lezúduló víz megforgatja a turbinát, a turbina a generátort, a generátor áramot termel, a transzformátor pedig felemeli a feszültséget a távvezetékhez.',
    scale: 'nagy gátak: több tíz–száz méter magas, több száz méter hosszú beton; egy gépegység teljesítménye néhány MW-tól több száz MW-ig',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A vízerőmű a víz **helyzeti energiáját** alakítja **elektromos energiává**. A **gát** felduzzasztja a folyót: a **tározóban** (felvíz) a víz sokkal magasabban áll, mint a gát alatti folyóban (**alvíz**). A két vízszint különbsége az **esés** (H).\n\nA víz útja: **tározó → gereb → vízbevezető → nyomócső → turbina → szívócső → alvíz**. A lezúduló víz megforgatja a **turbinát**, amely egy tengelyen át a **generátort** hajtja. A generátor áramot termel, a **transzformátor** pedig nagy feszültségre emeli, hogy a **távvezeték** kis veszteséggel szállíthassa.\n\nA termelt teljesítmény annál nagyobb, minél **több víz** folyik át másodpercenként (Q) és minél **nagyobb az esés** (H). A vízerőmű **megújuló** energiaforrás, és gyorsan be lehet indítani – ezért jól kiegyenlíti az áramfogyasztás ingadozását. Hátránya, hogy a gát átalakítja a folyót: feltartja a hordalékot és a vándorló halakat (ezért kell a **hallépcső**). ⚠ A gátak alatt a víz hirtelen megemelkedhet, amikor a zsilipeket nyitják: ott fürödni tilos és életveszélyes!',
    parts: [
      {
        id: 'tarozo', z: 0, name: 'Tározó (felvíz)', svg: tarozo, explode: [-30, 0], badge: [60, 300], en: 'reservoir (headwater)',
        lesson: 'fizika/energia-munka',
        what: 'A gát mögött felgyűlt mesterséges tó. Ez az erőmű **„energiaraktára”**: minél magasabban áll a víz, annál több **helyzeti energiája** van. A tározó segít az **árvizek** visszatartásában is, vizet ad öntözéshez, ivóvízhez, és sok helyen üdülőterület lett. Mivel a folyó a tóban lelassul, a hordalék (iszap, homok) a **fenékre ülepszik** – a tározó lassan feliszapolódik.',
        madeOf: 'Víz, amely a folyóból és a vízgyűjtő terület patakjaiból érkezik; a meder az eredeti völgy, amelyet a duzzasztás elárasztott.',
        how: 'A tározót a gát megépítése után fokozatosan töltik fel. Előtte a terület kiürítése, az erdő kivágása és sokszor települések áttelepítése is szükséges – egy nagy tározó építése ezért komoly társadalmi és környezeti döntés.',
        uni: 'A tározott energia `E = m·g·h`: 1 m³ víz 100 m-es esésen kb. 0,98 MJ ≈ **0,27 kWh** energiát ad le (veszteségek nélkül). A tározó kapacitásának tervezésekor a vízhozam idősora (tartósság, száraz és vizes évek) és az igények alapján jelleggörbéket (tározási térfogat–vízszint) használnak. Szivattyús-tározós erőműveknél kis igényű időszakban vizet szivattyúznak fel, nagy igénynél leengedik; a ciklus teljes hatásfoka jellemzően kb. 70–80%.',
        fact: 'A gáttal felduzzasztott tó hatalmas víztömege terheli a földkérget is: nagy tározók feltöltése után néhol kisebb földrengéseket figyeltek meg.'
      },
      {
        id: 'gat', z: 1, name: 'Gát (betonsúlygát)', svg: gat, explode: [0, 0], badge: [470, 300], en: 'concrete gravity dam',
        lesson: 'fiz-alap/nyomas',
        what: 'A súlygát a saját hatalmas **súlyával** áll ellen a víz nyomásának – nem kell a völgy falának támaszkodnia. **Alul sokkal vastagabb**, mint felül, mert a víz **nyomása a mélységgel nő**: minden 10 méter vízmélység kb. **1 bar** többletnyomást jelent. A gát belsejében **ellenőrző folyosók** futnak, ahol mérőműszerekkel figyelik, nem mozdul-e, nem szivárog-e. Alatta a kőzet repedéseit cementtel töltik ki (**tömítőfüggöny**).',
        madeOf: 'Több millió köbméter **beton** (cement, víz, kavics, homok), acél betétek, tömítések; a talpa szilárd **alapkőzeten** áll.',
        how: 'A gátat nem egyszerre öntik, hanem **blokkokban és rétegekben**: a cement kötése ugyanis hőt termel, és ha a nagy betontömb egyenetlenül hűlne, megrepedne. Ezért a betont hűtik is, néha a beléjük épített csövekben keringetett hideg vízzel. A folyót építés közben oldalra, egy elterelő alagútba vezetik.',
        uni: 'A súlygát stabilitásvizsgálata a hidrosztatikai nyomás (`p = ρ·g·h`, a vízoldali falon háromszög eloszlású terhelés, eredője `F = ρ·g·H²·b/2`), az önsúly, a felhajtóerő (talpnyomás, „uplift”) és földrengéskor a dinamikus terhek egyensúlyát vizsgálja **elcsúszásra**, **felborulásra** és a talpfeszültségekre. Az ívgát a terhet főleg vízszintes ívhatással a völgy oldalaira adja át, ezért keskeny, sziklás szurdokokban sokkal kevesebb anyag elég hozzá.',
        fact: 'A világ legnagyobb vízerőműve, a kínai Három-szurdok-gát mögötti tározó több száz kilométer hosszan nyúlik el a Jangce völgyében.'
      },
      {
        id: 'arapaszto', z: 4, name: 'Árapasztó szegmenszsilippel', svg: arapaszto, explode: [0, -24], badge: [298, 150], en: 'spillway with radial (Tainter) gate',
        what: 'Az árapasztó a gát **biztonsági szelepe**. Ha árvíz idején a tározó megtelne, kinyitják a zsilipeit, és a többletvíz a gát koronáján **átbukik**, majd lent egy **energiatörő medencében** lefékeződik, hogy ne mossa ki a gát lábát. A rajzon egy **szegmenszsilip** látható: ívelt acéltábla, amely egy csukló körül felfelé fordul el. Ha egy gát fölött átfolyna a víz ott, ahol nem erre tervezték, az a gát tönkremenetelét okozhatja.',
        madeOf: 'Vasbeton bukóél és csúszda, acél szegmenstáblák, hidraulikus vagy kötélcsörlős emelők.',
        how: 'Az árapasztót úgy méretezik, hogy egy nagyon ritka, akár több száz- vagy ezerévente előforduló árvizet is biztonságosan levezessen. Gyakran a kicsinyített modelljét is kipróbálják egy vízépítési laboratóriumban.',
        fact: 'A szegmenszsilip azért ívelt, mert a víznyomás minden pontján merőleges a felületre, így az eredő erő a csuklón megy át – a táblát ezért viszonylag kis erővel lehet mozgatni.'
      },
      {
        id: 'racs', z: 3, name: 'Gereb (uszadékfogó rács)', svg: racs, explode: [-24, 0], badge: [278, 380], en: 'trash rack (intake screen)',
        what: 'A vízbevezető előtt álló erős acélrács. Kiszűri a vízben úszó **ágakat, faleveleket, szemetet** és jeget, hogy ne jussanak a turbinába, mert azt megrongálhatnák. A rácsra tapadt uszadékot egy **gerebtisztító gép** gereblyeszerű karja rendszeresen lekaparja.',
        madeOf: 'Hegesztett **acél** pálcák (rácsbetétek), acél keret, korrózió elleni bevonat.',
        how: 'A rácsot elemekből szerelik össze, és darukkal ki lehet emelni karbantartáshoz. A pálcák távolságát a turbina mérete szabja meg: ami átfér, az már nem okoz kárt.',
        fact: 'Ha a gereb eltömődik, megnő előtte a víz áramlási ellenállása, és az erőmű kevesebb áramot termel – ezért figyelik folyamatosan a rács előtti és mögötti vízszint különbségét.'
      },
      {
        id: 'zsilip', z: 4, name: 'Vízbevezető és elzáró zsiliptábla', svg: zsilip, explode: [0, -30], badge: [352, 300], en: 'intake and intake gate',
        what: 'A vízbevezető a nyomócső „szája” a gát vízoldali falán, jóval a vízfelszín alatt – így a víz akkor is be tud folyni, ha a tó szintje csökken. Felette egy függőleges aknában egy nehéz **acél zsiliptábla** van: ha le kell állítani a turbinát vagy karbantartás kell, ezt leengedik, és elzárja az utat. Normál üzemben a tábla fel van húzva (a rajzon is).',
        madeOf: '**Acél** zsiliptábla gumi tömítésekkel, vasbeton akna, emelőszerkezet a gát koronáján.',
        how: 'A zsiliptáblát nagy darabokban gyártják, és a helyszínen szerelik az aknába. Vészhelyzetben a saját súlyától, gyorsan lezáródik.',
        fact: 'A vízbevezető tölcsérszerűen kiszélesedő „harangszája” azért ilyen, hogy a víz örvények nélkül, egyenletesen áramoljon a csőbe.'
      },
      {
        id: 'nyomocso', z: 5, name: 'Nyomócső', svg: nyomocso, explode: [0, 20], badge: [400, 410], en: 'penstock',
        what: 'Vastag falú acélcső, amely a vizet a tározóból a turbinához vezeti. Lefelé haladva a víz egyre nagyobb **nyomás** alatt van, és kb. **több méter/másodperces** sebességgel áramlik. Ha a turbina előtt hirtelen elzárnák a vizet, a lendületben lévő víztömeg óriási nyomáslökést, **vízütést** okozna – ezért a zárást lassan végzik, a hosszú nyomócsöveknél pedig egy **kiegyenlítő akna** csillapítja a lökéseket.',
        madeOf: 'Hegesztett **acéllemez** csövek (a nagy nyomás miatt alul vastagabb fallal), beton burkolat, tágulási hézagok.',
        how: 'Az acéllemezt hengerelik és hosszában hegesztik, a csődarabokat a helyszínen illesztik össze. Minden varratot röntgennel vagy ultrahanggal ellenőriznek.',
        uni: 'A nyomásveszteséget a Darcy–Weisbach-egyenlet adja (`Δp = λ·(L/D)·ρv²/2`); a csőátmérő választása a súrlódási veszteség (kis átmérő) és a beruházási költség (nagy átmérő) optimuma. A vízütés nagysága hirtelen zárásnál a Zsukovszkij-képlettel becsülhető: `Δp = ρ·a·Δv`, ahol a a nyomáshullám terjedési sebessége (acélcsőben kb. 1000–1200 m/s); 1 m/s sebességváltozás így kb. 10–12 bar nyomásugrást okoz.',
        fact: 'A vízütést otthon is hallhatod: ha egy csapot hirtelen elzársz, néha koppan vagy kalapál a cső.'
      },
      {
        id: 'turbina', z: 6, name: 'Francis-turbina', svg: turbina, explode: [0, 40], badge: [606, 448], en: 'Francis turbine (spiral case, wicket gates, runner)',
        lesson: 'fiz-alap/energia-munka',
        what: 'A turbina a víz energiáját **forgássá** alakítja. A **Francis-turbinában** a víz egy csigaházban körbefolyva, oldalról áramlik a **járókerékre**, ívelt lapátjain irányt vált, és lefelé, a szívócső felé távozik – közben megforgatja a kereket. A járókerék körüli állítható **terelőlapátokkal** szabályozzák, mennyi víz jusson át: így változik a teljesítmény, miközben a fordulatszám állandó marad. Kis esésnél **Kaplan-turbinát** (hajócsavarszerű, állítható lapátokkal), nagy esésnél **Pelton-turbinát** (vízsugár csapódik kanalakba) használnak.',
        madeOf: 'Rozsdamentes **acél** járókerék (nagy gépeknél több tonna), acél csigaház, bronz vagy műanyag csapágyak, tömítések, hidraulikus szabályozó.',
        how: 'A járókereket öntik vagy hegesztik, majd a lapátokat számítógép-vezérelt marógéppel pontosan megmunkálják és kiegyensúlyozzák. A nagy turbinák darabjait a helyszínen szerelik össze.',
        uni: 'A turbina hasznos teljesítménye `P = ρ·g·Q·H·η_t`, a nagy turbinák hatásfoka a legjobb munkapontban kb. **90–95%**. A típust a **fajlagos fordulatszám** (n_q) választja ki: kis n_q (nagy esés, kis vízhozam) → Pelton, közepes → Francis, nagy (kis esés, nagy vízhozam) → Kaplan / csőturbina. A szívócső utáni nyomás és a gőznyomás viszonya határozza meg a **kavitáció**veszélyt (Thoma-szám): a kis nyomású helyeken gőzbuborékok keletkeznek és összeroppanva erodálják a lapátot.',
        fact: 'A Kaplan-turbinát Viktor Kaplan osztrák mérnök találta fel 1913 körül; a magyar Bánki Donát pedig 1917 körül egy egyszerű, kis erőművekhez is jól használható átömléses turbinát dolgozott ki (Bánki-turbina).'
      },
      {
        id: 'generator', z: 7, name: 'Generátor', svg: generator, explode: [0, -40], badge: [690, 380], en: 'synchronous generator',
        link: 'villanymotor',
        terms: ['villamosmernoki/szinkron-gep', 'fizika-bsc/faraday-indukcio'],
        what: 'A generátor a turbinával közös tengelyen forog. A forgó részen (**forgórész**) **elektromágnesek** vannak, az álló rész (**állórész**) tekercseiben pedig a változó mágneses mező **áramot indukál** – ez az **elektromágneses indukció**. A turbina a víz mozgási energiáját adja át, a generátor ebből elektromos energiát készít. A hálózat **50 Hz**-es váltakozó áramához a generátornak pontosan állandó fordulatszámmal kell forognia.',
        madeOf: '**Réz** tekercsek, vékony, szigetelt **elektroacél** lemezekből rétegezett vasmag, acél forgórész a pólusokkal, hűtőrendszer (levegő vagy víz).',
        how: 'A nagy generátorokat a helyszínen szerelik össze: az állórészt lemezenként rakják össze és tekercselik, a sok tonnás forgórészt a gépház **futódarujával** emelik be.',
        uni: 'Szinkrongenerátornál a frekvencia `f = p·n / 60` (p: póluspárok száma, n: fordulatszám 1/perc-ben). 50 Hz-hez 20 póluspár mellett n = 150 1/perc szükséges – a lassú vízturbinákhoz ezért sok pólusú, nagy átmérőjű generátor kell. A gerjesztőáram változtatásával a generátor a meddő teljesítményt (feszültségtartást) szabályozza, a turbina vízbeeresztésével a hatásos teljesítményt; a nagy generátorok hatásfoka 98% fölött van.',
        fact: 'Egy vízerőművet percek alatt be lehet indítani – sokkal gyorsabban, mint egy szén- vagy atomerőművet. Ezért jók a fogyasztási csúcsok kiszolgálására.'
      },
      {
        id: 'szivocso', z: 5, name: 'Szívócső és alvíz-kifolyás', svg: szivocso, explode: [30, 0], badge: [756, 536], en: 'draft tube and tailrace',
        what: 'A turbinából kilépő víz egy fokozatosan **táguló csövön**, a szívócsövön át jut vissza a folyóba (az **alvízbe**). A táguló csőben a víz lelassul, és ettől a turbina alatt a nyomás kisebb lesz – így a víz energiájából még többet hasznosít a turbina. A kifolyás a víz alatt van, hogy levegő ne kerülhessen a csőbe.',
        madeOf: 'Acéllemez béléses **vasbeton** csatorna.',
        how: 'A szívócső görbületét áramlástani számításokkal és modellkísérletekkel tervezik, hogy ne keletkezzenek benne veszteséget okozó örvények.',
        fact: 'A turbinákon átfolyt víz tisztán, csak a lendületét elvesztve folyik tovább: a vízerőmű nem szennyezi és nem „fogyasztja el” a vizet.'
      },
      {
        id: 'gephaz', z: 2, name: 'Gépház (futódaruval)', svg: gephaz, explode: [0, 0], badge: [584, 344], en: 'powerhouse with overhead crane',
        what: 'A gát lábánál álló épület, amely a turbinákat, a generátorokat és a vezérlést rejti. A csarnok tetején futó **futódaru** emeli ki karbantartáskor a sok tonnás alkatrészeket. Itt van a **vezérlés** is: számítógépek figyelik a vízszinteket, a fordulatszámot, a hőmérsékleteket, és a hálózat igénye szerint állítják a termelést. Sok mai erőművet távolról irányítanak.',
        madeOf: '**Vasbeton** alépítmény (ebbe épül be a csigaház és a szívócső), acélszerkezetes csarnok, daru, vezérlőszekrények, kábelek.',
        how: 'Előbb a hatalmas betonalapot építik meg a turbina csigaházával és a szívócsővel együtt, utána a csarnokot és a darut, végül a gépeket.',
        fact: 'A futódaru teherbírása a legnagyobb emelendő alkatrészhez, általában a generátor forgórészéhez igazodik – nagy erőművekben ez több száz tonna is lehet.'
      },
      {
        id: 'trafo', z: 8, name: 'Transzformátor és távvezeték', svg: trafo, explode: [30, -20], badge: [792, 360], en: 'step-up transformer and transmission line',
        link: 'elosztoszekreny',
        terms: ['villamosmernoki/transzformator'],
        what: 'A generátor kb. 10–20 ezer voltot (10–20 kV) termel, a transzformátor ezt **sokkal nagyobb feszültségre** emeli (Magyarországon az alaphálózaton 120, 220, 400 vagy 750 kV). Miért? Ugyanakkora teljesítményt nagyobb feszültségen **kisebb árammal** lehet szállítani, és kisebb áramnál a vezetékek sokkal kevésbé melegszenek – így kevesebb energia vész el útközben.',
        madeOf: 'Vasmag és **réz**- vagy alumíniumtekercsek **olajjal** töltött acéltartályban; a hűtőbordák adják le a hőt; a kivezetések porcelán vagy szilikon szigetelőkön át jönnek ki.',
        how: 'A transzformátort gyárban készítik és tesztelik, majd speciális járművel szállítják a helyszínre, ahol olajjal töltik fel.',
        uni: 'Ideális transzformátorra `U₁/U₂ = N₁/N₂` és `I₁/I₂ = N₂/N₁`. A vezeték Joule-vesztesége `P_v = I²·R`, ezért a feszültség tízszeresére emelése azonos átvitt teljesítménynél a veszteséget a századára csökkenti. A nagy transzformátorok hatásfoka 99% fölött van; veszteségük vasveszteségből (hiszterézis, örvényáram) és tekercsveszteségből áll.',
        fact: 'A transzformátor zúgása a 100 Hz-es rezgés: a vasmag lemezei a mágnesezés hatására minden félperiódusban kicsit megnyúlnak (magnetostrikció).'
      },
      {
        id: 'hallepcso', z: 1, name: 'Hallépcső', svg: hallepcso, explode: [0, 0], badge: [612, 66], en: 'fish ladder (fish pass)',
        what: 'A gát elzárja a folyót a **vándorló halak** elől, amelyek ívni a folyón fölfelé úsznának. A hallépcső kis, egymás fölötti **medencék** sora: a víz kis lépcsőkön bukik át rajtuk, a halak pedig medencéről medencére úszva, ugorva megkerülhetik a gátat. Az alsó bejáratánál erős „csalogató” vízáramlás vezeti oda a halakat.',
        madeOf: 'Vasbeton medencék vagy kőből rakott, természetes patakmederhez hasonló megkerülő csatorna; terelőfalak, réses válaszfalak.',
        how: 'A medencék közötti szintkülönbséget és a víz sebességét a helyi halfajok úszóképességéhez igazítják. Sok helyen kamerával vagy számlálóval figyelik, hány hal halad át.',
        fact: 'A hallépcső nem mindenre megoldás: a lefelé vándorló halak egy része a turbinákba kerülhet, ezért fejlesztenek „halbarát” turbinákat és terelőrácsokat is.'
      }
    ],
    uni: {
      text: 'A vízerőmű egyetemi szemmel **energiaátalakító lánc**: a felvíz helyzeti energiája a nyomócsőben nyomás- és mozgási energiává, a turbinában tengelymunkává, a generátorban elektromos energiává alakul. A hasznos teljesítmény `P = ρ·g·Q·H_n·η`, ahol `H_n` a **nettó esés** (a bruttó esés mínusz a nyomócső és a szívócső hidraulikus veszteségei), `η = η_turbina·η_generátor·η_trafó` (nagy egységeknél együtt kb. 85–92%).\n\nA **Bernoulli-egyenlet** a vízút mentén (`p/ρg + v²/2g + z = állandó` – veszteségtaggal kiegészítve) megmutatja, hogyan alakul át a geodéziai magasság nyomás- és sebességmagassággá. A turbina típusát a fajlagos fordulatszám választja ki; a forgórész fordulatszámát a hálózati frekvencia köti (`n = 60·f / p`).\n\n**Rendszerszinten** a vízerőművek a villamosenergia-rendszer gyors szabályozói: néhány perc alatt teljes terhelésre állnak, ezért alkalmasak frekvenciaszabályozásra és tartaléknak. A **szivattyús-tározós** erőművek (kb. 70–80%-os ciklushatásfokkal) a legelterjedtebb nagy léptékű energiatárolók a világon. Környezeti szempontból az életciklusra vetített CO₂-kibocsátás jellemzően kicsi, de a tározóban bomló szerves anyag – főleg trópusi területeken – metánt termelhet, és a gát megszakítja a hordalék- és a halvándorlási folyosót.',
      terms: ['villamosmernoki/szinkron-gep', 'villamosmernoki/transzformator', 'fizika-bsc/faraday-indukcio']
    },
    steps: [
      { icon: '🏞️', title: '1. A víz összegyűlik', text: 'A **gát** felduzzasztja a folyót: a **tározóban** a víz magasan áll – ebben tárolódik a helyzeti energia.', parts: ['tarozo', 'gat'] },
      { icon: '🧹', title: '2. Szűrés és beeresztés', text: 'A víz a **gereben** át, a felhúzott **zsiliptábla** alatt jut a vízbevezetőbe; az ágak és a szemét a rácson fennakadnak.', parts: ['racs', 'zsilip'] },
      { icon: '⬇️', title: '3. Lezúdulás a nyomócsőben', text: 'A **nyomócsőben** a víz egyre nagyobb nyomás alá kerül, és nagy sebességgel áramlik a turbina felé.', parts: ['nyomocso'] },
      { icon: '🌀', title: '4. Forog a turbina', text: 'A **csigaházban** a víz körbefolyik, a **terelőlapátok** a járókerékre irányítják, és a víz megforgatja a **turbinát**.', parts: ['turbina'] },
      { icon: '⚡', title: '5. Áram keletkezik', when: '50 Hz', text: 'A turbinával közös tengelyen forgó **generátorban** elektromágneses indukcióval áram keletkezik. A **gépház** vezérlése tartja állandóan a fordulatszámot.', parts: ['generator', 'gephaz'] },
      { icon: '🔌', title: '6. Feszültségemelés és szállítás', text: 'A **transzformátor** nagy feszültségre emeli az áramot, és a **távvezeték** elszállítja a fogyasztókhoz.', parts: ['trafo'] },
      { icon: '🐟', title: '7. A víz útja tovább', text: 'A víz a **szívócsövön** át visszajut a folyóba. Árvízkor az **árapasztó** zsilipjein vezetik le a többletvizet, a halak pedig a **hallépcsőn** kerülhetik meg a gátat.', parts: ['szivocso', 'arapaszto', 'hallepcso'] }
    ],
    history: [
      { year: 'ókor', text: 'Megjelennek a **vízikerekek**: a folyó vize malmokat hajt – gabonát őrölnek vele, később fűrészeket és kovácsfújtatókat is.' },
      { year: '1827', text: 'Benoît **Fourneyron** francia mérnök megépíti az első jól használható **vízturbinát**, amely sokkal hatékonyabb a vízikeréknél.' },
      { year: '1849', text: 'James B. **Francis** Amerikában kifejleszti a róla elnevezett turbinát – ma is ez a legelterjedtebb turbinatípus.' },
      { year: '1878–1882', text: 'Angliában (Cragside) egy kastélyt már vízzel termelt árammal világítanak meg; 1882-ben Appletonban (USA) elindul az első kereskedelmi vízerőmű.' },
      { year: '1895', text: 'A **Niagara-vízesésnél** megépül a nagy, váltakozó áramú vízerőmű (Tesla és Westinghouse rendszere): az áramot távolabbi városokba is elvezetik.' },
      { year: '1913–1917', text: 'Viktor **Kaplan** feltalálja a kis esésű folyókhoz ideális **Kaplan-turbinát**; Magyarországon **Bánki Donát** kidolgozza az átömléses **Bánki-turbinát**.' },
      { year: '1936', text: 'Elkészül az amerikai **Hoover-gát**, korának egyik legnagyobb építménye.' },
      { year: '2012', text: 'Teljes kapacitással üzemel a kínai **Három-szurdok-gát** vízerőműve (kb. 22 500 MW) – a világ legnagyobb erőműve.' }
    ],
    quiz: [
      { q: 'Milyen energiaátalakítások történnek egy vízerőműben (a tározótól a hálózatig)?', options: ['Helyzeti → mozgási → forgási → elektromos', 'Kémiai → hő → mozgási → elektromos', 'Hő → gőz nyomása → forgási → elektromos (turbinán át)', 'Fény → elektromos → helyzeti → mozgási'], answer: 0, explain: 'A magasan álló víz helyzeti energiája lezúduláskor mozgási energiává, a turbinában forgássá, a generátorban elektromos energiává alakul.' },
      { q: 'Miért vastagabb egy betongát az alján, mint a tetején?', options: ['Mert a víz nyomása a mélységgel nő', 'Mert a víz alul hidegebb és nehezebb', 'Mert a gát tetején autók járnak', 'Mert a betont alulról kezdik önteni'], answer: 0, explain: 'Minden 10 méter vízmélység kb. 1 bar többletnyomást jelent, ezért a gát alját éri a legnagyobb terhelés.' },
      { q: 'Mi forgatja a vízerőmű generátorát?', options: ['A turbina, amelyet a víz hajt', 'A transzformátor, amely áramot ad', 'A szél, amely a gát tetején fúj', 'Egy dízelmotor a gépház alján'], answer: 0, explain: 'A lezúduló víz a turbinát forgatja, a turbina pedig közös tengelyen a generátort.' },
      { q: 'Mi a hallépcső feladata?', options: ['Hogy a halak megkerülhessék a gátat', 'Hogy a halakat biztonságosan a turbinába vezesse', 'Hogy a hajók átjussanak a gáton', 'Hogy a tározó vizét lehűtse'], answer: 0, explain: 'A kis medencék sorát a vándorló halak fokozatosan, medencéről medencére haladva tudják megmászni. A hajóknak hajózsilip kell.' },
      { q: 'Mire való a transzformátor a vízerőmű mellett?', options: ['Megemeli a feszültséget a távvezetékhez', 'Egyenárammá alakítja a váltakozó áramot', 'Tárolja az éjszaka megtermelt áramot', 'Lassítja a turbina forgását árvízkor'], answer: 0, explain: 'Nagy feszültségen kisebb árammal lehet ugyanakkora teljesítményt szállítani, így a vezetékekben sokkal kevesebb energia vész el.' },
      { q: 'Melyik változtatás növeli egy vízerőmű teljesítményét (ugyanannyi átfolyó víz mellett)?', options: ['Ha nagyobb az esés', 'Ha melegebb a víz', 'Ha vastagabb a gát', 'Ha zavarosabb a víz'], answer: 0, explain: 'P = ρ · g · Q · H · η: azonos vízhozamnál (Q) a teljesítmény az eséssel (H), vagyis a két vízszint különbségével arányos.' },
      { q: 'Mit tesznek árvízkor, ha a tározó már majdnem tele van?', options: ['Kinyitják az árapasztó zsilipjeit', 'Leállítják a halak vándorlását', 'Kikapcsolják a transzformátort és a generátorokat', 'Lezárják az összes vízbevezetőt'], answer: 0, explain: 'Az árapasztón át a többletvizet biztonságosan levezetik, hogy a víz ne bukjon át ellenőrizetlenül a gáton.' },
      { q: 'Mi a gereb (uszadékfogó rács) feladata a vízbevezetőnél?', options: ['Kiszűri az ágakat és a szemetet', 'Megszámolja és szétválogatja az átúszó halakat', 'Felmelegíti a vizet télen', 'Felgyorsítja a víz áramlását'], answer: 0, explain: 'A rács megakadályozza, hogy úszó tárgyak a nyomócsőbe és a turbinába jussanak, és ott kárt tegyenek.' }
    ]
  });
})();
