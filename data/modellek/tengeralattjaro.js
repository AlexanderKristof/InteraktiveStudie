/* Modell: dízel-elektromos tengeralattjáró – oldalnézeti „röntgenkép” periszkópmélységben.
 * Kívül az áramvonalas burkolat, benne a hengeres nyomásálló test; elöl és hátul a merülőtartályok, alul a sűrített
 * levegős palackok, a toronyban a periszkóp és a légzőcső; bent az irányítóközpont, az akkumulátorok,
 * a dízelgenerátor és a villanymotor, hátul a kormányok és a hajócsavar. A víz balról jobbra nézve. Nem méretarányos. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  /* felirat a tengerben (sötétkék háttér) vagy a világos belső térben: rögzített szín */
  function wtx(x, y, s, col, anchor, size) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" font-family="sans-serif" font-weight="700" font-size="' + (size || 11) + '" fill="' + col + '"' + NS + '>' + s + '</text>';
  }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.45)" stroke-width=".8"' : extra) + '/>'; }
  function poly(pts, fill, extra) { return '<polygon points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.5)" stroke-width="1" stroke-linejoin="round"' : extra) + '/>'; }
  function arrow(x1, y1, x2, y2, col) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + f(x2 - h * Math.cos(a - 0.5)) + ' ' + f(y2 - h * Math.sin(a - 0.5)) + ' L' + x2 + ' ' + y2 + ' L' + f(x2 - h * Math.cos(a + 0.5)) + ' ' + f(y2 - h * Math.sin(a + 0.5)) +
      '" fill="none" stroke="' + (col || 'rgba(255,255,255,.85)') + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  }

  var OUTER = 'M70 320 C70 280 100 250 160 248 L640 248 C700 248 760 292 800 318 L800 322 C760 348 700 392 640 392 L160 392 C100 390 70 360 70 320 Z';
  var PH = 'M180 264 L630 264 C662 264 676 292 676 320 C676 348 662 376 630 376 L180 376 C150 376 136 348 136 320 C136 292 150 264 180 264 Z';
  var defs = '<defs>' +
    '<linearGradient id="ta-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b8fc6"/><stop offset=".5" stop-color="#1d5a8c"/><stop offset="1" stop-color="#0b2747"/></linearGradient>' +
    '<linearGradient id="ta-hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6470"/><stop offset=".35" stop-color="#3a424c"/><stop offset="1" stop-color="#1b2027"/></linearGradient>' +
    '<linearGradient id="ta-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f3f6"/><stop offset="1" stop-color="#d3d9e0"/></linearGradient>' +
    '<linearGradient id="ta-tank" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4ec"/><stop offset="1" stop-color="#2a6aa0"/></linearGradient>' +
    '<linearGradient id="ta-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3ccd5"/><stop offset=".5" stop-color="#7d8792"/><stop offset="1" stop-color="#4a5058"/></linearGradient>' +
    '<linearGradient id="ta-air" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd19e"/><stop offset=".5" stop-color="#3f9a55"/><stop offset="1" stop-color="#22603a"/></linearGradient>' +
    '<linearGradient id="ta-motor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7aa7dc"/><stop offset=".5" stop-color="#3f6fa8"/><stop offset="1" stop-color="#22426e"/></linearGradient>' +
    '<linearGradient id="ta-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdb486"/><stop offset="1" stop-color="#8f7650"/></linearGradient>' +
    '<linearGradient id="ta-prop" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a2a"/><stop offset=".5" stop-color="#e2c072"/><stop offset="1" stop-color="#8a6a2a"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér: tenger, felszín, fenék, halraj, adatdoboz ---------- */
  var backdrop = defs +
    '<path d="M0 118 L860 118 L860 560 L0 560 Z" fill="url(#ta-sea)"' + NS + '/>' +
    '<path d="M0 118 Q20 112 40 118 T80 118 T120 118 T160 118 T200 118 T240 118 T280 118 T320 118 T360 118 T400 118 T440 118 T480 118 T520 118 T560 118 T600 118 T640 118 T680 118 T720 118 T760 118 T800 118 T840 118 T880 118" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="2"' + NS + '/>' +
    '<path d="M0 512 C80 504 160 520 240 512 C320 504 400 522 480 514 C560 506 640 522 720 514 C780 508 830 516 860 512 L860 560 L0 560 Z" fill="url(#ta-sand)"' + NS + '/>' +
    '<path d="M70 512 C66 496 74 486 70 472 M78 512 C82 500 76 492 80 480 M640 514 C636 498 644 490 640 476" fill="none" stroke="#3f8a4a" stroke-width="3" stroke-linecap="round"' + NS + '/>' +
    '<g' + NS + ' fill="#9fd3f0" opacity=".55">' + [[470, 440], [490, 450], [480, 462], [505, 438], [512, 458], [528, 446]].map(function (p) {
      return '<path d="M' + p[0] + ' ' + p[1] + ' q7 -5 14 0 q-7 5 -14 0 Z M' + p[0] + ' ' + p[1] + ' l-4 -3 l0 6 Z"/>';
    }).join('') + '</g>' +
    '<g' + NS + ' fill="rgba(255,255,255,.35)">' + [[240, 150, 3], [250, 136, 2], [600, 170, 2.5], [612, 152, 2]].map(function (b) { return '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '"/>'; }).join('') + '</g>' +
    txt(14, 24, 'Tengeralattjáró – „röntgenkép”', 'lbl', ' font-size="16"') +
    txt(14, 42, 'dízel-elektromos hajó periszkópmélységben, oldalnézetben', 'lbl-muted') +
    '<g' + NS + '><rect x="560" y="8" width="290" height="100" rx="10" fill="rgba(127,141,176,.12)" stroke="#7f8db0"/>' +
    txt(570, 27, 'Merülés és emelkedés', 'lbl', ' font-size="12"') +
    txt(570, 44, 'merülés: a tartályokba tengervíz áramlik', 'lbl-muted', ' font-size="11"') +
    txt(570, 59, 'emelkedés: sűrített levegő fújja ki a vizet', 'lbl-muted', ' font-size="11"') +
    txt(570, 74, 'lebegés: felhajtóerő = súly (Arkhimédész)', 'lbl-muted', ' font-size="11"') +
    txt(570, 89, '10 m-rel mélyebben kb. +1 bar nyomás', 'lbl-muted', ' font-size="11"') +
    txt(570, 103, 'hang a vízben: kb. 1500 m/s', 'lbl-muted', ' font-size="10.5"') + '</g>';

  /* ---------- 1. Külső burkolat ---------- */
  var kulso = '<path d="' + OUTER + '" fill="url(#ta-hull)" stroke="#0d1116" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M100 270 C130 254 150 252 170 252 L630 252" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="2"' + NS + '/>';
  for (var fh = 180; fh < 640; fh += 26) kulso += rect(fh, 386, 12, 3, '#0d1116', ' stroke="none"');   // elárasztónyílások
  for (var tx = 170; tx < 640; tx += 22) kulso += '<path d="M' + tx + ' 249 L' + tx + ' 262 M' + tx + ' 378 L' + tx + ' 391" stroke="rgba(255,255,255,.07)" stroke-width="1"' + NS + '/>';

  /* ---------- 2. Nyomásálló test ---------- */
  var nyomasallo = '<path d="' + PH + '" fill="url(#ta-in)" stroke="#59626c" stroke-width="7" stroke-linejoin="round"/>' +
    '<path d="M190 330 L640 330" stroke="#8a929b" stroke-width="3"/>';                                       // fedélzet
  for (var fr = 196; fr < 630; fr += 28) nyomasallo += '<path d="M' + fr + ' 268 L' + fr + ' 275 M' + fr + ' 365 L' + fr + ' 372" stroke="#59626c" stroke-width="3"' + NS + '/>';
  nyomasallo += rect(268, 326, 24, 8, '#8a929b', ' stroke="#59626c" stroke-width=".8"') +   // válaszfal-ajtó jelzése
    '<path d="M450 268 L450 372 M260 268 L260 330" stroke="#59626c" stroke-width="4"/>' +
    '<ellipse cx="450" cy="300" rx="6" ry="14" fill="#c3ccd5" stroke="#59626c" stroke-width="1.6"/>';

  /* ---------- 3. Merülőtartályok (elöl és hátul) ---------- */
  function tank(d, waterTop, x0, x1) {
    return '<path d="' + d + '" fill="rgba(200,225,240,.55)" stroke="#9fb6c8" stroke-width="1.4"/>' +
      '<clipPath id="ta-c' + x0 + '"><path d="' + d + '"/></clipPath>' +
      '<g clip-path="url(#ta-c' + x0 + ')"><rect x="' + x0 + '" y="' + waterTop + '" width="' + (x1 - x0) + '" height="' + (400 - waterTop) + '" fill="url(#ta-tank)"/>' +
      '<path d="M' + x0 + ' ' + waterTop + ' L' + x1 + ' ' + waterTop + '" stroke="rgba(255,255,255,.8)" stroke-width="1.4"/></g>';
  }
  var merulo = tank('M108 264 C100 280 96 300 96 320 C96 340 100 360 108 376 L148 376 C140 358 136 340 136 320 C136 300 140 282 148 264 Z', 278, 92, 152) +
    tank('M684 266 L728 284 C740 296 744 308 744 320 C744 332 740 344 728 356 L684 374 C694 358 698 340 698 320 C698 300 694 282 684 266 Z', 290, 680, 746) +
    rect(118, 256, 14, 8, '#d64545', ' stroke="#5e1c16" stroke-width=".8" rx="2"') + rect(700, 258, 14, 8, '#d64545', ' stroke="#5e1c16" stroke-width=".8" rx="2"') +   // légtelenítő szelepek
    arrow(126, 398, 126, 382, '#bfe6ff') + arrow(712, 392, 712, 376, '#bfe6ff');

  /* ---------- 4. Sűrített levegős palackok ---------- */
  var suritett = '';
  for (var b = 0; b < 5; b++) {
    var bx = 214 + b * 46;
    suritett += rect(bx, 380, 40, 10, 'url(#ta-air)', ' stroke="#143d22" stroke-width=".8" rx="5"') + rect(bx + 40, 383, 4, 4, '#c3ccd5', ' stroke="#3a3f46" stroke-width=".5"');
  }
  suritett += '<path d="M214 385 L150 385 C140 385 132 380 130 372 M444 389 C560 389 650 389 700 372" fill="none" stroke="#3f9a55" stroke-width="2" stroke-dasharray="5 3"/>';

  /* ---------- 5. Torony (vitorla) ---------- */
  var torony = '<path d="M306 250 L318 176 Q320 166 332 166 L394 166 Q404 166 406 176 L416 250 Z" fill="url(#ta-hull)" stroke="#0d1116" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M322 174 L398 174" stroke="rgba(255,255,255,.25)" stroke-width="2"' + NS + '/>' +
    '<path d="M400 166 L400 128 M396 136 L404 136" stroke="#2a2e33" stroke-width="2.4" stroke-linecap="round"/>' +           // rádióantenna
    rect(322, 182, 12, 8, '#9fd3f0', ' stroke="#0d1116" stroke-width=".6"') + rect(338, 182, 12, 8, '#9fd3f0', ' stroke="#0d1116" stroke-width=".6"');   // hídablakok

  /* ---------- 6. Periszkóp ---------- */
  var periszkop = rect(346, 88, 10, 222, 'url(#ta-steel)', ' stroke="#3a3f46" stroke-width=".8"') +
    rect(342, 70, 18, 22, '#5d6672', ' stroke="#2a2e33" stroke-width="1" rx="3"') +
    poly([[343, 74], [353, 74], [343, 88]], '#9fd3f0', ' stroke="#2a2e33" stroke-width=".6"') +             // felső prizma ablaka (balra néz)
    rect(340, 296, 28, 20, '#4a5058', ' stroke="#2a2e33" stroke-width="1" rx="3"') +
    rect(330, 302, 10, 4, '#2a2e33', ' stroke="none"') + rect(368, 302, 10, 4, '#2a2e33', ' stroke="none"') +   // kezelőkarok
    poly([[360, 300], [366, 300], [366, 312]], '#9fd3f0', ' stroke="#2a2e33" stroke-width=".6"') +
    '<path d="M300 80 L349 80 L351 304 L372 306" fill="none" stroke="#ffd54a" stroke-width="1.6" stroke-dasharray="5 3"' + NS + '/>';

  /* ---------- 7. Szonár ---------- */
  var szonar = '<path d="M80 296 C76 304 74 312 74 320 C74 328 76 336 80 344 L96 344 C94 336 93 328 93 320 C93 312 94 304 96 296 Z" fill="#c9a14a" stroke="#6b5420" stroke-width="1"/>';
  for (var hy = 300; hy < 344; hy += 6) szonar += '<path d="M79 ' + hy + ' L94 ' + hy + '" stroke="#6b5420" stroke-width="1"' + NS + '/>';
  [22, 38, 54].forEach(function (r, i) {
    szonar += '<path d="M' + (72 - r * 0.35) + ' ' + (320 - r) + ' A' + r + ' ' + r + ' 0 0 0 ' + (72 - r * 0.35) + ' ' + (320 + r) + '" fill="none" stroke="rgba(170,230,255,' + (0.85 - i * 0.2) + ')" stroke-width="2.4"/>';
  });
  szonar += rect(220, 262, 360, 3, '#c9a14a', ' stroke="none" opacity=".8"');   // oldalsó hidrofonsor a burkolatban

  /* ---------- 8. Kormányok: oldalkormány és mélységi kormányok ---------- */
  var kormany = poly([[752, 294], [784, 300], [794, 248], [770, 248]], '#2a3038') + poly([[752, 346], [784, 340], [794, 392], [770, 392]], '#2a3038') +
    poly([[742, 316], [792, 315], [798, 322], [742, 325]], '#4a5460') +
    poly([[306, 204], [356, 200], [360, 206], [306, 210]], '#4a5460');                                       // toronyra szerelt mélységi kormány

  /* ---------- 9. Dízelgenerátor és légzőcső ---------- */
  var dizel = rect(462, 288, 58, 40, '#6b7380', ' stroke="#2a2e33" stroke-width="1" rx="3"') +
    rect(520, 294, 34, 30, 'url(#ta-motor)', ' stroke="#1c3354" stroke-width="1" rx="3"');
  for (var cy = 0; cy < 4; cy++) dizel += rect(468 + cy * 12, 280, 9, 10, '#4a5058', ' stroke="#2a2e33" stroke-width=".6"');
  dizel += '<text x="537" y="313" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#fff"' + NS + '>G</text>' +
    '<path d="M378 96 L378 272 L470 272 L480 280" fill="none" stroke="#7d8792" stroke-width="5" stroke-linejoin="round"/>' +
    rect(372, 86, 12, 14, '#5d6672', ' stroke="#2a2e33" stroke-width=".8" rx="2"');

  /* ---------- 10. Akkumulátorok ---------- */
  var akku = rect(192, 336, 252, 34, '#e6e1d3', ' stroke="#8a8270" stroke-width="1"');
  for (var ax = 196; ax < 440; ax += 12) akku += rect(ax, 340, 10, 26, '#3d4249', ' stroke="#1d1f22" stroke-width=".5"') + rect(ax + 2, 338, 2, 3, '#d64545', ' stroke="none"') + rect(ax + 6, 338, 2, 3, '#1d1f22', ' stroke="none"');
  akku += '<path d="M196 337 L440 337" stroke="#c9a14a" stroke-width="1.2"' + NS + '/>';

  /* ---------- 11. Villanymotor és tengely ---------- */
  var motor = rect(578, 296, 58, 48, 'url(#ta-motor)', ' stroke="#1c3354" stroke-width="1.2" rx="6"') +
    rect(584, 290, 46, 6, '#5d6874', ' stroke="#2a2e33" stroke-width=".6" rx="2"');
  for (var mx = 584; mx < 632; mx += 6) motor += '<path d="M' + mx + ' 300 L' + mx + ' 340" stroke="rgba(255,255,255,.22)" stroke-width="1.2"' + NS + '/>';
  motor += rect(636, 316, 166, 8, 'url(#ta-steel)', ' stroke="#3a3f46" stroke-width=".8"') +
    '<path d="M556 310 L578 310" stroke="#f0a020" stroke-width="2.4" stroke-dasharray="4 3"/>' +
    '<path d="M444 352 C520 352 560 344 578 330" fill="none" stroke="#f0a020" stroke-width="2.4" stroke-dasharray="4 3"/>';

  /* ---------- 12. Hajócsavar ---------- */
  var csavar = '<ellipse cx="806" cy="320" rx="8" ry="9" fill="url(#ta-prop)" stroke="#5b4416" stroke-width="1"/>';
  [-62, -36, -12, 14, 38, 62].forEach(function (a, i) {
    var r = 38, ex = 806 + Math.sin(a * Math.PI / 180) * 6, ey = 320 - Math.cos(a * Math.PI / 180) * r * (i < 3 ? 1 : -1);
    csavar += '<path d="M806 320 C' + f(ex + 10) + ' ' + f(320 + (ey - 320) * 0.4) + ' ' + f(ex + 8) + ' ' + f(ey) + ' ' + f(ex) + ' ' + f(ey) + ' C' + f(ex - 8) + ' ' + f(ey) + ' ' + f(ex - 6) + ' ' + f(320 + (ey - 320) * 0.4) + ' 806 320 Z" fill="url(#ta-prop)" stroke="#5b4416" stroke-width=".8" opacity="' + (0.75 + (i % 3) * 0.12) + '"/>';
  });
  csavar += '<circle cx="806" cy="320" r="4" fill="#5b4416"/>';

  /* ---------- 13. Irányítóközpont ---------- */
  var vezerlo = rect(282, 290, 22, 38, '#2a2e33', ' stroke="#111" stroke-width=".8" rx="2"') + rect(285, 294, 16, 12, '#3fb6e0', ' stroke="none"') +
    rect(285, 310, 16, 6, '#7fd36b', ' stroke="none"') +
    rect(404, 292, 36, 36, '#2a2e33', ' stroke="#111" stroke-width=".8" rx="2"') + rect(408, 296, 28, 14, '#3fb6e0', ' stroke="none"') +
    '<path d="M410 304 L416 300 L422 306 L430 298" fill="none" stroke="#fff" stroke-width="1"' + NS + '/>' +
    // kezelő a periszkópnál
    '<circle cx="380" cy="300" r="6" fill="#f0c9a8" stroke="#8a5a3c" stroke-width=".8"/>' +
    '<path d="M374 308 L386 308 L388 328 L372 328 Z" fill="#2f4d7a" stroke="#1a2c48" stroke-width=".8"/>' +
    '<path d="M375 312 L368 304" stroke="#2f4d7a" stroke-width="3" stroke-linecap="round"/>';

  /* ---------- Feliratok ---------- */
  var overlay = otx(338, 64, 'periszkóp', 'end', 10.5) + otx(388, 82, 'légzőcső', 'start', 10.5) +
    wtx(60, 262, 'szonár', '#e8f4fb', 'middle', 10.5) + wtx(118, 420, 'merülőtartály', '#e8f4fb', 'middle', 10) + wtx(714, 420, 'merülőtartály', '#e8f4fb', 'middle', 10) +
    wtx(330, 412, 'sűrített levegő', '#e8f4fb', 'middle', 10) + wtx(552, 412, 'nyomásálló test', '#e8f4fb', 'middle', 10) +
    wtx(780, 236, 'kormányok', '#e8f4fb', 'middle', 10) + wtx(806, 380, 'hajócsavar', '#e8f4fb', 'middle', 10) +
    wtx(360, 230, 'torony', '#e8f4fb', 'middle', 10) +
    wtx(318, 360, 'akkumulátorok', '#ffffff', 'middle', 10) + wtx(500, 346, 'dízelgenerátor', '#3a3f46', 'middle', 9.5) +
    wtx(607, 356, 'villanymotor', '#3a3f46', 'middle', 9.5) + wtx(230, 284, 'irányító-', '#3a3f46', 'middle', 9.5) + wtx(230, 296, 'központ', '#3a3f46', 'middle', 9.5);

  STUDIE.addModel({
    id: 'tengeralattjaro',
    title: 'Tengeralattjáró',
    icon: '⚓',
    color: '#2a4a6b',
    category: 'Járművek',
    keywords: 'tengeralattjáró tengeralattjárók merülés felhajtóerő Arkhimédész-törvény merülőtartály ballaszttartály kiegyenlítő tartály trimm sűrített levegő nyomásálló test külső burkolat torony vitorla periszkóp prizma optronikai árboc légzőcső snorkel szonár hidrofon hanglokátor visszhang mélységi kormány oldalkormány hajócsavar dízel-elektromos akkumulátor villanymotor atom-tengeralattjáró légfüggetlen hajtás AIP üzemanyagcella Stirling Nautilus Drebbel Holland Hunley Trieste submarine',
    summary: 'A tengeralattjáró úgy merül le, hogy tengervizet enged a merülőtartályaiba, és úgy emelkedik fel, hogy sűrített levegővel kifújja onnan. A legénység egy vastag falú, nyomásálló acélhengerben él. Víz alatt akkumulátorról, villanymotorral halad, a szonárral „hallgatózva” tájékozódik, a periszkóppal pedig kilát a víz fölé.',
    scale: 'egy kisebb dízel-elektromos hajó kb. 55–70 m hosszú, 6–7 m átmérőjű, víz alatt kb. 1500–2000 tonna; a nagy atom-tengeralattjárók 100–170 m hosszúak',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Hogyan tud egy több ezer tonnás acélhajó lemerülni, lebegni, majd újra felbukkanni? A titok **Arkhimédész törvénye**: a vízbe merülő testre akkora **felhajtóerő** hat, amekkora a kiszorított víz súlya. Ha a hajó **könnyebb** a kiszorított víznél, úszik; ha **nehezebb**, süllyed; ha **ugyanannyi**, lebeg.\n\nA tengeralattjáró a súlyát változtatja: a **merülőtartályokba** tengervizet enged, ettől nehezebb lesz és lemerül. Felszínre emelkedéskor **sűrített levegővel** kifújja a vizet. A finom egyensúlyt kisebb kiegyenlítő tartályokkal, menet közben a **mélységi kormányokkal** tartja.\n\nA legénység egy vastag falú **nyomásálló testben** él és dolgozik, mert a víz nyomása mélyebbre merülve egyre nagyobb. A víz alatt nincs levegő a dízelmotornak, ezért a hajó **akkumulátorokról**, csendes **villanymotorral** halad. Látni a víz alatt alig lehet, ezért a **szonárral** hallgatózik – a víz fölé pedig a **periszkóp** lát ki.',
    parts: [
      {
        id: 'kulso', z: 0, name: 'Külső burkolat (áramvonalas test)', svg: kulso, explode: [0, 24], badge: [180, 406], en: 'outer (light) hull, casing',
        what: 'A hajó külső, **áramvonalas** „bőre”, amely csepp alakú, hogy a víz könnyen áramoljon körülötte. A burkolat és a belső nyomásálló test között víz van: ez a tér **nem** áll ellen a nagy nyomásnak, ezért a burkolat vékonyabb lehet. Ebben a térben vannak a **merülőtartályok** és a **levegőpalackok**, alul pedig **elárasztónyílások**. Sok hajó burkolatát **hangelnyelő gumilapok** borítják, hogy a szonárok nehezebben észleljék.',
        madeOf: 'Acéllemez vagy üvegszálas műanyag burkolat, gumi hangelnyelő burkolólapok, korrózió elleni festék.',
        how: 'A burkolatot a nyomásálló test köré építik; a gumilapokat egyenként ragasztják fel, ezért a hajó felülete közelről „csempézettnek” látszik.',
        fact: 'A csepp alakú, áramvonalas test előnyét egy amerikai kísérleti hajó, az 1953-ban vízre bocsátott USS Albacore mutatta meg – azóta szinte minden tengeralattjáró ilyen formájú.'
      },
      {
        id: 'nyomasallo', z: 1, name: 'Nyomásálló test', svg: nyomasallo, explode: [0, 0], badge: [620, 272], en: 'pressure hull',
        lesson: 'fiz-alap/nyomas',
        what: 'Vastag falú **acélhenger**, amelyben a legénység él és dolgozik, és amelyben a levegő nyomása olyan, mint a felszínen. A víz **nyomása mélyebbre merülve nő**: minden 10 méter kb. **1 bar**-ral többet jelent. 300 méter mélyen kb. 30 bar nyomás nyom minden négyzetcentimétert – mintha egy körömnyi felületre kb. 30 kg-os súlyt tennél. Ezért henger alakú, gömb alakú véglapokkal: ez az alak bírja legjobban a **minden oldalról ható** nyomást. Belülről erős **bordák** (gyűrűk) merevítik.',
        madeOf: 'Nagy szilárdságú, szívós **acél** (néhány hajónál **titán**), több centiméter vastag falakkal; belső bordák, vízmentes válaszfalak és nyomásálló ajtók.',
        how: 'A hengert gyűrűkből hegesztik össze, minden varratot ultrahanggal és röntgennel ellenőriznek. A nyílásokat (ajtók, csőátvezetések) a lehető legkevesebbre korlátozzák, mert ezek a gyenge pontok.',
        uni: 'A külső nyomással terhelt vékony falú henger két fő tönkremeneteli módja a **folyás** (a falban a gyűrűirányú feszültség `σ ≈ p·r/t` eléri a folyáshatárt) és a **horpadás** (stabilitásvesztés). A bordák a horpadási hosszt csökkentik. A tervezési mélységeket (üzemi, próba-, roncsolódási mélység) biztonsági tényezők választják el; a katonai hajók pontos adatai titkosak, de a legtöbb néhány száz méteres mélységre készül.',
        fact: 'A hajó merülés közben kicsit összenyomódik: a nyomásálló test átmérője néhány millimétert is csökkenhet, és a legénység néha hallja a test „nyikorgását”.'
      },
      {
        id: 'merulo', z: 3, name: 'Merülőtartályok', svg: merulo, explode: [0, 30], badge: [96, 268], en: 'main ballast tanks',
        lesson: 'fiz-alap/ero-tomeg',
        what: 'A tartályok alul **nyitottak** (elárasztónyílásokon át a tengerhez kapcsolódnak), felül egy **légtelenítő szelep** zárja őket. **Merüléskor** kinyitják a felső szelepeket: a levegő kiszökik, alulról beáramlik a víz, a hajó nehezebb lesz, és lemerül. **Felszínre emelkedéskor** a szelepeket zárják, és **sűrített levegőt** fújnak a tartályokba: a levegő alul kinyomja a vizet, a hajó könnyebb lesz, és felemelkedik. A finom kiegyensúlyozást a hajó belsejében lévő kisebb **kiegyenlítő (trimm) tartályok** végzik.',
        madeOf: 'Acéllemez falak a külső burkolat és a nyomásálló test között, rácsos elárasztónyílások, légtelenítő szelepek, sűrítettlevegő-vezetékek.',
        how: 'A merülőtartályok a burkolattal együtt épülnek; a szelepeket hidraulika mozgatja, de vészhelyzetre kézi működtetés is van.',
        uni: 'Lebegéshez (semleges úszóképesség) a hajó tömegének pontosan egyeznie kell a kiszorított víz tömegével: `m·g = ρ_víz·V·g`. A tengervíz sűrűsége a sótartalommal és a hőmérséklettel változik (kb. 1020–1030 kg/m³), és a hajó maga is összenyomódik mélyebben, ezért a trimmet folyamatosan korrigálják. A stabilitáshoz a súlypontnak a felhajtóerő támadáspontja (a kiszorított víz súlypontja) **alatt** kell lennie.',
        fact: 'A hajó víz alatt nem azért marad egy mélységben, mert a tartályai „pont jók”: menet közben a mélységi kormányokkal, kis szögben fel- vagy lefelé dőlve tartja a mélységet – mint egy lassan repülő repülőgép.'
      },
      {
        id: 'suritett', z: 4, name: 'Sűrített levegős palackok', svg: suritett, explode: [0, 40], badge: [446, 404], en: 'high-pressure air bottles',
        what: 'Erős falú acélpalackok, amelyekben **nagy nyomású** (kb. 200–300 bar-os) levegőt tárolnak. Ezzel fújják ki a vizet a merülőtartályokból, amikor a hajónak fel kell emelkednie – vészhelyzetben egyszerre az összes tartályból, így a hajó nagyon gyorsan a felszínre jut. A palackokat a hajó **kompresszorai** töltik fel újra, amikor a hajó a felszínen vagy periszkópmélységben levegőhöz jut.',
        madeOf: 'Nagy szilárdságú **acél** nyomástartó palackok, szelepek, rézből vagy acélból készült nagynyomású csővezetékek.',
        how: 'A palackokat varrat nélküli acélcsőből alakítják ki, és nyomáspróbának vetik alá, mielőtt a hajóba kerülnek.',
        fact: 'Mélyen a víz alatt a sűrített levegő kevésbé hatékony: a nagy víznyomás miatt ugyanannyi levegő kisebb térfogatot foglal el – ezért mélyről a hajó inkább a kormányaival és a hajtásával emelkedik.'
      },
      {
        id: 'torony', z: 2, name: 'Torony (vitorla)', svg: torony, explode: [0, -20], badge: [418, 186], en: 'sail (fin, conning tower)',
        what: 'A hajó tetején álló magas, áramvonalas „uszony”. Ebben vannak a kitolható **árbocok**: a periszkóp, a légzőcső, a rádió- és radarantennák. A felszínen haladáskor a tetején lévő **hídról** irányítják a hajót. Némely hajón a tornyon is vannak kis **mélységi kormányok**.',
        madeOf: 'Acél vagy kompozit burkolat, belül az árbocok vezetői és tartói.',
        how: 'A tornyot külön elemként építik, és a burkolatra hegesztik. Az alakját szélcsatornában vagy áramlási számításokkal finomítják, hogy minél kevesebb örvényt és zajt keltsen.',
        fact: 'A „vitorla” elnevezés az angol „sail” szóból jön – bár a toronynak semmi köze a vitorlázáshoz, oldalról nézve egy vitorlára emlékeztet.'
      },
      {
        id: 'periszkop', z: 5, name: 'Periszkóp', svg: periszkop, explode: [0, -24], badge: [326, 112], en: 'periscope',
        terms: ['fizika-bsc/fenytores'],
        what: 'Egy hosszú cső, amelynek a **tetején** és az **alján** egy-egy **ferde tükör vagy prizma** van. A felső a víz fölötti képet lefelé, a csőbe tereli, az alsó pedig a megfigyelő szemébe (a rajzon a sárga szaggatott vonal). A csőben lencsék is vannak, így a kép **nagyítható**. A periszkópot fogantyúkkal körbe lehet forgatni. Hogy a hajó ne bukkanjon fel, **periszkópmélységben** (néhány méterrel a felszín alatt) halad, és csak a periszkóp feje látszik ki.',
        madeOf: 'Rozsdamentes acél cső, optikai **prizmák** és lencsék, víz- és nyomásálló ablak, forgatómű, ma sokszor kamera és hőkamera is.',
        how: 'A modern hajókon sokszor már nem nyúlik le cső a hajó belsejébe: egy **optronikai árboc** tetején kamerák vannak, és a képet kijelzőn nézik. Így nem kell lyuk a nyomásálló testen.',
        uni: 'A periszkóp prizmái **teljes visszaverődéssel** fordítják el a fényt: a 45°-os beesési szög nagyobb az üveg–levegő határfelület kritikus szögénél (n ≈ 1,5-nél kb. 42°), így a visszaverődés veszteségmentes. A hosszú csőben a képet relélencse-rendszer viszi végig; a látómező és a nagyítás váltható.',
        fact: 'Egyszerű periszkópot otthon is készíthetsz két kis tükörből és egy hosszú dobozból – a működése ugyanaz, mint az igazié.'
      },
      {
        id: 'szonar', z: 6, name: 'Szonár (hanglokátor)', svg: szonar, explode: [-30, 0], badge: [54, 300], en: 'sonar (hydrophone arrays)',
        terms: ['fizika-bsc/doppler'],
        what: 'A víz alatt a fény hamar elnyelődik, a **hang** viszont nagyon messzire, kb. **1500 m/s** sebességgel terjed. A szonár víz alatti mikrofonokkal, **hidrofonokkal** „hallgatózik”. A **passzív szonár** csak figyel: meghallja más hajók motorját, hajócsavarját. Az **aktív szonár** egy hangjelet („pinget”) küld ki, és a **visszhangból** megméri, milyen messze van egy akadály: ha 2 másodperc múlva ér vissza, a hang 2 · 1500 = 3000 métert tett meg oda-vissza, tehát az akadály kb. **1500 m**-re van. Az aktív szonár viszont elárulja a hajó helyét, ezért ritkán használják.',
        madeOf: 'Sok száz **hidrofon** (piezoelektromos érzékelő) az orrban és a hajó oldalán, hangátbocsátó burkolat, számítógépes jelfeldolgozás; néhány hajó hosszú, vontatott hidrofonsort is használ.',
        how: 'A hidrofonok jeleit számítógép dolgozza fel: a jelek érkezési idejének kis különbségeiből kiszámolja, merről jön a hang, és a hang „ujjlenyomatából” azt is, milyen hajótól származik.',
        uni: 'A hangsebesség a tengerben a hőmérséklettől, a sótartalomtól és a nyomástól függ (kb. 1450–1550 m/s); a mélységgel változó sebesség a hangsugarakat elhajlítja, így **árnyékzónák** és nagy távolságra vezető **hangcsatornák** (SOFAR) jönnek létre. A sok hidrofon jelét késleltetve összegezve (**nyalábformálás**, beamforming) az irányérzékenység nő. Mozgó forrásnál a frekvencia a **Doppler-effektus** miatt eltolódik, ebből a sebesség is becsülhető.',
        fact: 'A delfinek és a denevérek is visszhang alapján tájékozódnak (echolokáció) – a szonár ugyanezt az elvet használja.'
      },
      {
        id: 'kormany', z: 7, name: 'Oldal- és mélységi kormányok', svg: kormany, explode: [24, 0], badge: [762, 270], en: 'rudder and diving planes (hydroplanes)',
        what: 'A **függőleges oldalkormány** jobbra-balra fordítja a hajót, mint egy csónakét. A **vízszintes mélységi kormányok** (a farokban és a tornyon vagy az orrban) a hajó orrát **lefelé vagy felfelé** döntik, így menet közben merül vagy emelkedik – a repülőgép magassági kormányához hasonlóan. Néhány modern hajó kormányai **X alakban** állnak.',
        madeOf: 'Acél vagy kompozit kormánylapok, nagy erejű hidraulikus munkahengerek, tengelyek és csapágyak.',
        how: 'A kormányokat a hajó belsejéből, ma már joystickkal és számítógépes vezérléssel mozgatják; a számítógép magától is tartja a beállított mélységet és irányt.',
        fact: 'A kormányok csak akkor hatásosak, ha a hajó halad: álló helyzetben a víz nem áramlik rajtuk, és nem fordítják el a hajót.'
      },
      {
        id: 'dizel', z: 8, name: 'Dízelgenerátor és légzőcső', svg: dizel, explode: [0, -30], badge: [470, 268], en: 'diesel generator and snorkel',
        what: 'A **dízelmotor** egy **generátort** hajt, amely az akkumulátorokat tölti. A motornak levegő kell, ezért csak a felszínen vagy periszkópmélységben járhat: ilyenkor a toronyból kitolt **légzőcsövön** (snorkel) szívja be a levegőt, és a kipufogógázt is kivezetik. Mélyen a víz alatt a dízelmotor áll, és a hajó csak akkumulátorról halad.',
        madeOf: 'Acél és öntöttvas dízelmotor, generátor (réz tekercsek, vasmag), légzőcső szelepekkel, kipufogórendszer, rezgéscsillapító bakok.',
        how: 'A motor és a generátor közös keretre szerelve, **rugalmas bakokon** áll, hogy rezgése ne jusson át a hajótestre – a rezgés ugyanis zajt kelt, amit a szonárok meghallanak.',
        uni: 'A dízel-elektromos hajtásban nincs mechanikus kapcsolat a dízelmotor és a hajócsavar között: a teljesítmény elektromos úton jut a hajtómotorhoz, így a dízel a legjobb hatásfokú munkapontjában járhat. A légfüggetlen (**AIP**) rendszerek – pl. **üzemanyagcellák** hidrogénnel és oxigénnel, vagy **Stirling-motorok** – hetekig is lehetővé teszik a víz alatti haladást felbukkanás nélkül; az atom-tengeralattjárók reaktora gőzturbinát hajt, és gyakorlatilag korlátlan ideig a víz alatt maradhatnak.',
        fact: 'A légzőcső a második világháborúban terjedt el; addig a tengeralattjáróknak rendszeresen a felszínre kellett emelkedniük, hogy tölthessék az akkumulátoraikat.'
      },
      {
        id: 'akku', z: 8, name: 'Akkumulátorok', svg: akku, explode: [0, 40], badge: [446, 356], en: 'main storage battery',
        link: 'akkucella',
        what: 'A hajó alsó szintjén **sok száz akkumulátorcella** sorakozik – ez a hajó víz alatti „üzemanyaga”. A klasszikus tengeralattjárókban nagy **ólomakkumulátorok** vannak, cellánként kb. 2 V feszültséggel, sorba kapcsolva. A legújabb hajók egy részében már **lítiumion-akkumulátorok** vannak, amelyek több energiát tárolnak. Lassú, csendes haladással a hajó akár néhány napig is a víz alatt maradhat felbukkanás nélkül; gyors haladásnál az akkumulátor néhány óra alatt kimerül.',
        madeOf: 'Ólom és ólom-dioxid lemezek kénsavban (ólomakku), vagy lítiumion-cellák; erős rézsínek, szellőzőrendszer, hűtés.',
        how: 'A cellákat egyenként emelik a helyükre, és vastag rézsínekkel kötik össze. Az ólomakkumulátorok töltés közben **hidrogéngázt** fejlesztenek, ezért a teret folyamatosan szellőztetni kell.',
        fact: 'Az első, lítiumion-akkumulátorral épült tengeralattjárót Japán állította szolgálatba 2020-ban.'
      },
      {
        id: 'motor', z: 9, name: 'Villanymotor és tengely', svg: motor, explode: [20, -30], badge: [644, 288], en: 'electric propulsion motor and shaft',
        link: 'villanymotor',
        what: 'A nagy **villanymotor** forgatja a hajócsavart egy hosszú **tengelyen** át. Árama az akkumulátorokból jön. A villanymotor nagy előnye a **csend**: nincsenek benne robbanások, mint a dízelmotorban, ezért a hajót nehéz meghallani. A tengely egy vízzáró tömítésen át lép ki a nyomásálló testből.',
        madeOf: '**Réz** tekercsek, vasmag, sok hajóban erős **állandó mágnesek**; acél tengely, vízzáró tengelytömítés, csapágyak.',
        how: 'A motort rugalmas bakokra szerelik, és a tengelyt nagyon pontosan egy vonalba állítják a csapágyakkal – a legkisebb rezgés is zajt keltene.',
        fact: 'A tengeralattjárók csendességét decibelben mérik: a legmodernebb hajók lassú haladáskor halkabbak lehetnek, mint a tenger saját háttérzaja.'
      },
      {
        id: 'csavar', z: 10, name: 'Hajócsavar', svg: csavar, explode: [16, 0], badge: [826, 274], en: 'propeller (skewed, many-bladed)',
        what: 'A forgó hajócsavar lapátjai hátrafelé lökik a vizet – ettől halad előre a hajó (hatás–ellenhatás). A tengeralattjárók csavarjainak **sok** (gyakran 7), **sarló alakú**, hátrahajló lapátja van, és viszonylag **lassan** forog: így kevesebb zajt kelt. Nagy sebességnél a lapátok mögött apró **gőzbuborékok** keletkezhetnek és pattannak szét (**kavitáció**) – ez zajos, és árulkodó. Mélyebben a nagyobb nyomás miatt a kavitáció később kezdődik.',
        madeOf: 'Különleges **bronzötvözet** (pl. nikkel-alumínium-bronz), egyetlen öntvényből, finoman csiszolt felülettel.',
        how: 'A csavart homokformába öntik, majd számítógép-vezérelt gépekkel megmunkálják, csiszolják és kiegyensúlyozzák. A pontos alakját titokként kezelik, ezért a kikötött hajók csavarját gyakran letakarják.',
        fact: 'Néhány modern tengeralattjáró nyitott csavar helyett burkolt, sok lapátos **vízsugár-hajtást** (pump-jet) használ, ami még halkabb.'
      },
      {
        id: 'vezerlo', z: 9, name: 'Irányítóközpont', svg: vezerlo, explode: [0, -24], badge: [292, 278], en: 'control room',
        what: 'A torony alatti teremben irányítják a hajót: itt van a **periszkóp** alja, a **kormányállás**, a szonár- és navigációs kijelzők. A víz alatt nincs GPS, ezért a hajó **tehetetlenségi navigációval** (pörgettyűkkel és gyorsulásmérőkkel) számolja ki a helyét. Itt figyelik a levegőt is: a kilélegzett **szén-dioxidot** vegyi szűrők kötik meg, az oxigént tartályokból vagy oxigénfejlesztőkből pótolják.',
        madeOf: 'Kezelőpultok, kijelzők, számítógépek, kormány-joystickok, kommunikációs berendezések, kábelek.',
        how: 'A legénység váltásokban dolgozik éjjel-nappal; egy kisebb dízel-elektromos hajón néhány tucat, egy nagy atom-tengeralattjárón száznál is több ember szolgál.',
        fact: 'A víz alatt a rádióhullámok alig terjednek: a hajó csak nagyon hosszú hullámú (VLF) adásokat tud fogadni kis mélységben, ezért üzenetekért gyakran periszkópmélységbe emelkedik.'
      }
    ],
    uni: {
      text: 'A tengeralattjáró egyetemi szemmel a **hidrosztatika**, a **szerkezeti stabilitás** és a **víz alatti akusztika** találkozása.\n\n**Úszóképesség:** a semleges lebegés feltétele `ρ_víz·V·g = m·g`. A hajó **függőleges stabilitásához** a súlypontnak (G) a felhajtóerő középpontja (B) alatt kell lennie – víz alatt a metacentrum egybeesik B-vel, így a „BG-távolság” adja a visszaállító nyomatékot. A tengervíz sűrűségének változása (hőmérséklet, sótartalom – pl. egy torkolatnál) és a test összenyomódása miatt a trimmet folyamatosan korrigálni kell.\n\n**Nyomásálló test:** a hidrosztatikai nyomás `p = ρ·g·h` (300 m-en kb. 3 MPa). Bordázott hengerhéjat folyásra (`σ_θ ≈ p·r/t`) és horpadásra (bordák közötti, általános és bordás horpadás) méreteznek.\n\n**Akusztika:** a hang a vízben kb. 1500 m/s-mal terjed, elnyelése kis frekvencián kicsi, ezért messzire hallatszik. A passzív szonár hatótávolsága a forrás zajszintjétől, a terjedési veszteségtől és a háttérzajtól függ (**szonáregyenlet**). A hajó saját zaját (gépek, csavar-kavitáció, áramlás) ezért minden szinten csökkentik: rugalmas ágyazás, hangelnyelő burkolat, sokszárnyú, lassú csavar.',
      terms: ['fizika-bsc/doppler', 'fizika-bsc/fenytores']
    },
    steps: [
      { icon: '🔋', title: '1. Feltöltés a felszínen', text: 'A **dízelgenerátor** tölti az **akkumulátorokat**, a kompresszorok pedig a **sűrített levegős palackokat**.', parts: ['dizel', 'akku', 'suritett'] },
      { icon: '⬇️', title: '2. Merülés', text: 'Kinyitják a **merülőtartályok** felső szelepeit: a levegő kiszökik, alulról tengervíz áramlik be. A hajó nehezebb lesz a kiszorított víznél, és lemerül.', parts: ['merulo', 'kulso'] },
      { icon: '⚖️', title: '3. Lebegés és mélységtartás', text: 'A kiegyenlítő tartályokkal beállítják, hogy a hajó éppen lebegjen; a **mélységi kormányokkal** finoman tartják a mélységet. A **nyomásálló test** védi a legénységet.', parts: ['kormany', 'nyomasallo'] },
      { icon: '🤫', title: '4. Csendes haladás', text: 'A dízelmotor leáll; az **akkumulátorok** árama a **villanymotort** hajtja, amely a **hajócsavart** forgatja.', parts: ['akku', 'motor', 'csavar'] },
      { icon: '👂', title: '5. Tájékozódás', text: 'A **szonár** hidrofonjai hallgatóznak; az **irányítóközpontban** a számítógépek kiszámolják a hajó és a környező hajók helyzetét.', parts: ['szonar', 'vezerlo'] },
      { icon: '👀', title: '6. Periszkópmélység', text: 'Néhány méterrel a felszín alá emelkednek: a **toronyból** kitolják a **periszkópot**, és ha kell, a **légzőcsövön** át újra járatják a dízelt.', parts: ['torony', 'periszkop', 'dizel'] },
      { icon: '⬆️', title: '7. Felszínre emelkedés', text: 'Bezárják a szelepeket, és **sűrített levegőt** fújnak a **merülőtartályokba**: a levegő kinyomja a vizet, a hajó könnyebb lesz, és felemelkedik.', parts: ['suritett', 'merulo'] }
    ],
    history: [
      { year: '1620-as évek', text: 'Cornelis **Drebbel** holland feltaláló evezőkkel hajtott, bőrrel borított víz alatti járművet mutat be a londoni Temzén.' },
      { year: '1775–1776', text: 'David **Bushnell** amerikai feltaláló egyszemélyes, kézzel hajtott tengeralattjárója, a **Turtle** („Teknős”) – az első, amelyet harci bevetésre is használtak.' },
      { year: '1864', text: 'Az amerikai polgárháborúban a **H. L. Hunley** az első tengeralattjáró, amely elsüllyeszt egy hadihajót – maga is elsüllyed.' },
      { year: '1900', text: 'Az amerikai haditengerészet megvásárolja John P. **Holland** hajóját (USS Holland): a felszínen benzinmotor, víz alatt villanymotor hajtja – ez lett a későbbi tengeralattjárók mintája.' },
      { year: '1914–1945', text: 'A két világháborúban a tengeralattjárók fontos fegyverek lesznek; elterjednek a **dízel-elektromos** hajók, majd a **légzőcső**.' },
      { year: '1955 és 1958', text: 'A **USS Nautilus** az első atomhajtású tengeralattjáró (1955-ben indult első útjára atomenergiával); 1958-ban a jég alatt áthalad az **Északi-sark** alatt.' },
      { year: '1960', text: 'Jacques **Piccard** és Don **Walsh** a **Trieste** mélytengeri merülőhajóval eléri a Mariana-árok legmélyebb pontját, közel 11 km mélyen.' },
      { year: 'napjaink', text: 'Elterjednek a **légfüggetlen hajtású** (üzemanyagcellás, Stirling-motoros) hajók, a lítiumion-akkumulátorok és a víz alatti drónok.' }
    ],
    quiz: [
      { q: 'Mit tesz a tengeralattjáró, hogy lemerüljön?', options: ['Vizet enged a merülőtartályokba', 'Levegőt fúj a merülőtartályokba', 'Leállítja a hajócsavart, és vár', 'Kidobja a nehéz akkumulátorokat'], answer: 0, explain: 'A beáramló víz miatt a hajó nehezebb lesz, mint az általa kiszorított víz, ezért lesüllyed.' },
      { q: 'Hogyan emelkedik fel a tengeralattjáró a felszínre?', options: ['Sűrített levegővel kifújja a vizet', 'Még több vizet enged a tartályokba', 'Kiengedi a levegőt a tartályokból', 'Felemeli a periszkópot a vízből'], answer: 0, explain: 'A palackokból a merülőtartályokba fújt levegő kinyomja a vizet, így a hajó könnyebb lesz, és felemelkedik.' },
      { q: 'Hogyan lát ki a víz fölé a periszkóp?', options: ['Két ferde tükör vagy prizma tereli le a fényt', 'Egy kamera rádión küldi a képet műholdra', 'A cső végén egy lyukon át lehet kinézni', 'Szonárral rajzolja ki a víz feletti tájat a kijelzőre'], answer: 0, explain: 'A felső prizma a vízszintesen érkező fényt lefelé, a csőbe tereli, az alsó pedig a megfigyelő szemébe.' },
      { q: 'A szonár hangjelet küld ki, és 2 másodperc múlva hallja a visszhangot. Milyen messze van az akadály, ha a hang a vízben kb. 1500 m/s sebességgel terjed?', options: ['Kb. 1500 m', 'Kb. 3000 m', 'Kb. 750 m', 'Kb. 6000 m'], answer: 0, explain: 'A hang 2 s alatt 3000 m-t tesz meg, de ez oda és vissza együtt van, ezért az akadály ennek a felére, kb. 1500 m-re van.' },
      { q: 'Miért henger alakú, gömbölyű végekkel a nyomásálló test?', options: ['Így bírja legjobban a minden oldalról ható nyomást', 'Így fér el benne a legtöbb torpedó és az akkumulátor', 'Így lesz a legkönnyebb, hogy jobban ússzon', 'Így kisebb a súrlódás, ha a fenéken csúszik'], answer: 0, explain: 'A kör keresztmetszetű henger és a gömb egyenletesen osztja el a körös-körül ható víznyomást.' },
      { q: 'Kb. mennyivel nő a víz nyomása, ha egy búvár 10 méterrel mélyebbre merül a tengerben?', options: ['Kb. 1 bar-ral', 'Kb. 10 bar-ral', 'Kb. 0,1 bar-ral', 'Egyáltalán nem változik'], answer: 0, explain: 'Minden 10 méter vízoszlop kb. 1 bar (kb. 1 légkörnyi) többletnyomást jelent.' },
      { q: 'Mélyen a víz alatt miből kapja az energiát egy dízel-elektromos tengeralattjáró villanymotorja?', options: ['Az akkumulátorokból', 'Közvetlenül a dízelmotorból', 'Napelemekből a torony tetején', 'A szonár hanghullámaiból'], answer: 0, explain: 'Mélyen a víz alatt nincs levegő a dízelmotornak, ezért a villanymotor az előre feltöltött akkumulátorokról kapja az áramot.' },
      { q: 'Mire jók a vízszintes mélységi kormányok?', options: ['Felfelé vagy lefelé döntik a hajót menet közben', 'Jobbra vagy balra fordítják a hajót', 'Kiszivattyúzzák a vizet a tartályokból', 'Kiegyenlítik a hajó oldalirányú billegését menet közben'], answer: 0, explain: 'A vízszintes kormánylapok menet közben a hajó orrát lefelé vagy felfelé fordítják; jobbra-balra a függőleges oldalkormány fordít.' }
    ]
  });
})();
