/* Modell: távközlési műhold (általános, geostacionárius pályára szánt platform) – szemből, a test elülső fala felvágva:
 * belül a központi tartócső, az üzemanyagtartály, a lendkerekek, az akkumulátorok, a fedélzeti számítógép és a
 * transzponderek. Kétoldalt napelemszárnyak, felül parabolaantenna, csillagkövető és telemetria-antenna.
 * Jobbra lent a pályák vázlata (nem méretarányos), balra lent adatdoboz és a jel útja. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function lead(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#7f8db0" stroke-width="1"' + NS + '/><circle cx="' + x2 + '" cy="' + y2 + '" r="2" fill="#7f8db0"' + NS + '/>'; }
  function rod(x1, y1, x2, y2, w, col) {
    var d = 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2;
    return '<path d="' + d + '" stroke="#2a2e33" stroke-width="' + f(w + 2) + '" stroke-linecap="round"/><path d="' + d + '" stroke="' + (col || '#c9d0d8') + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }
  function arrow(x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + f(x2 - h * Math.cos(a - 0.45)) + ' ' + f(y2 - h * Math.sin(a - 0.45)) + ' L' + x2 + ' ' + y2 + ' L' + f(x2 - h * Math.cos(a + 0.45)) + ' ' + f(y2 - h * Math.sin(a + 0.45)) + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  }

  var defs = '<defs>' +
    '<linearGradient id="mh-cell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f5fb0"/><stop offset=".5" stop-color="#1c2f6e"/><stop offset="1" stop-color="#0f1a40"/></linearGradient>' +
    '<linearGradient id="mh-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8de8a"/><stop offset=".35" stop-color="#d9a83a"/><stop offset=".6" stop-color="#f2c75a"/><stop offset="1" stop-color="#9a6a14"/></linearGradient>' +
    '<linearGradient id="mh-gold2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9962a"/><stop offset="1" stop-color="#8e6012"/></linearGradient>' +
    '<linearGradient id="mh-silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7fa"/><stop offset=".5" stop-color="#c3ccd6"/><stop offset="1" stop-color="#8d98a5"/></linearGradient>' +
    '<radialGradient id="mh-dish" cx="40%" cy="40%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#dfe5ec"/><stop offset="1" stop-color="#9aa4ae"/></radialGradient>' +
    '<radialGradient id="mh-tank" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#f4f7fa"/><stop offset=".6" stop-color="#a9b3be"/><stop offset="1" stop-color="#5d6672"/></radialGradient>' +
    '<radialGradient id="mh-earth" cx="38%" cy="35%" r="70%"><stop offset="0" stop-color="#7fc4f0"/><stop offset=".6" stop-color="#2f7fc4"/><stop offset="1" stop-color="#174a80"/></radialGradient>' +
    '<linearGradient id="mh-inner" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4250"/><stop offset="1" stop-color="#232933"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér: csillagok, adatdobozok ---------- */
  var stars = '';
  [[620, 70], [700, 40], [780, 96], [826, 60], [588, 150], [250, 80], [300, 130], [180, 150], [60, 120], [130, 64], [740, 160], [820, 300], [40, 310], [600, 320], [210, 320]].forEach(function (s, i) {
    stars += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' + (i % 3 ? 1.2 : 1.8) + '" fill="#9aa8c6" opacity=".8"' + NS + '/>';
  });
  var backdrop = defs + stars +
    txt(14, 24, 'Távközlési műhold', 'lbl', ' font-size="16"') +
    txt(14, 42, 'szemből; a test elülső fala felvágva', 'lbl-muted') +
    '<g' + NS + '><rect x="10" y="344" width="300" height="100" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(20, 363, 'Egy nagy távközlési műhold (kb.)', 'lbl', ' font-size="12"') +
    txt(20, 380, 'tömeg indításkor: kb. 3–6 tonna', 'lbl-muted', ' font-size="11"') +
    txt(20, 395, 'napelemszárnyak fesztávja: kb. 30–40 m', 'lbl-muted', ' font-size="11"') +
    txt(20, 410, 'elektromos teljesítmény: kb. 10–20 kW', 'lbl-muted', ' font-size="11"') +
    txt(20, 425, 'tervezett élettartam: kb. 15 év', 'lbl-muted', ' font-size="11"') + '</g>' +
    '<g' + NS + '><rect x="10" y="456" width="450" height="96" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(20, 475, 'A jel útja (pl. műholdas tévé)', 'lbl', ' font-size="12"') +
    txt(20, 492, 'földi adóállomás → feljövő jel (uplink) a műhold antennájára →', 'lbl-muted', ' font-size="11"') +
    txt(20, 507, 'a transzponder felerősíti, és más frekvenciára teszi át →', 'lbl-muted', ' font-size="11"') +
    txt(20, 522, 'lefelé menő jel (downlink) → parabolaantenna a háztetőn', 'lbl-muted', ' font-size="11"') +
    txt(20, 540, 'oda-vissza kb. 72 000 km: a jel kb. 0,24 s alatt teszi meg', 'lbl-muted', ' font-size="11"') + '</g>';

  /* ---------- 3. Műholdtest (szerkezet: központi cső, polcok, hátfal) ---------- */
  var test = '<rect x="340" y="150" width="180" height="180" fill="url(#mh-inner)" stroke="#111" stroke-width="1.2"/>' +
    '<rect x="408" y="160" width="44" height="160" fill="#5d6672" stroke="#2a2e33" stroke-width="1"/>' +
    '<path d="M412 160 L412 320" stroke="rgba(255,255,255,.25)" stroke-width="3"' + NS + '/>' +
    '<path d="M346 210 L408 210 M346 262 L408 262 M452 218 L514 218" stroke="#9aa4ae" stroke-width="3"/>' +
    '<path d="M346 166 L346 316 M514 166 L514 316" stroke="#9aa4ae" stroke-width="2"/>';

  /* ---------- 10. Üzemanyagtartály és hajtóművek ---------- */
  var tartaly = '<ellipse cx="430" cy="268" rx="20" ry="40" fill="url(#mh-tank)" stroke="#2a2e33" stroke-width="1.2"/>' +
    '<ellipse cx="424" cy="252" rx="6" ry="14" fill="rgba(255,255,255,.5)"' + NS + '/>' +
    '<path d="M430 308 L430 332" stroke="#9aa4ae" stroke-width="3"/>' +
    '<path d="M420 332 L440 332 L448 356 L412 356 Z" fill="url(#mh-silver)" stroke="#2a2e33" stroke-width="1.2"/>' +
    '<path d="M414 352 L446 352" stroke="#5d6672" stroke-width="1"' + NS + '/>' +
    '<path d="M342 330 L350 330 L354 342 L338 342 Z M510 330 L518 330 L522 342 L506 342 Z" fill="url(#mh-silver)" stroke="#2a2e33"/>' +
    '<path d="M334 144 L340 150 L336 156 L328 150 Z" fill="url(#mh-silver)" stroke="#2a2e33"/>';

  /* ---------- 6. Akkumulátorok ---------- */
  var akku = '<rect x="350" y="268" width="54" height="42" rx="2" fill="#2a2e33" stroke="#111"/>';
  for (var bx = 0; bx < 4; bx++) for (var by = 0; by < 2; by++) {
    var x0 = 354 + bx * 12.5, y0 = 272 + by * 19;
    akku += '<rect x="' + x0 + '" y="' + y0 + '" width="10" height="16" rx="2" fill="#4f78c9" stroke="#1d2a4a" stroke-width=".8"/><rect x="' + (x0 + 3) + '" y="' + (y0 - 1.5) + '" width="4" height="2" fill="#c9d0d8"' + NS + '/>';
  }

  /* ---------- 7. Fedélzeti számítógép ---------- */
  var obc = '<rect x="350" y="170" width="54" height="36" rx="2" fill="#1f6b46" stroke="#0b2a1c" stroke-width="1.2"/>' +
    '<rect x="364" y="180" width="18" height="16" fill="#1d2024" stroke="#000" stroke-width=".8"/>' +
    '<rect x="386" y="178" width="12" height="8" fill="#2a2e33"/><rect x="386" y="190" width="12" height="8" fill="#2a2e33"/>' +
    '<path d="M354 176 L360 176 M354 184 L360 184 M354 192 L360 192 M354 200 L400 200" stroke="#f2cf6a" stroke-width="1"' + NS + '/>';

  /* ---------- 9. Lendkerekek ---------- */
  var lendkerek = '';
  [[364, 236], [390, 236], [377, 252]].forEach(function (w) {
    lendkerek += '<circle cx="' + w[0] + '" cy="' + w[1] + '" r="10" fill="url(#mh-silver)" stroke="#2a2e33" stroke-width="1.2"/>' +
      '<circle cx="' + w[0] + '" cy="' + w[1] + '" r="6" fill="none" stroke="#5d6672" stroke-width="1"/><circle cx="' + w[0] + '" cy="' + w[1] + '" r="2" fill="#2a2e33"/>';
  });
  lendkerek += '<path d="M354 222 A12 12 0 0 1 370 216" fill="none" stroke="#d64545" stroke-width="1.6"' + NS + '/>';

  /* ---------- 8. Transzponderek (erősítők, csőtápvonalak) ---------- */
  var transzponder = '';
  [172, 186, 200].forEach(function (y, i) { transzponder += '<rect x="458" y="' + y + '" width="50" height="12" rx="1.5" fill="' + ['#c9d0d8', '#d9a83a', '#c9d0d8'][i] + '" stroke="#2a2e33" stroke-width="1"/>'; });
  [462, 476, 490].forEach(function (x) {
    transzponder += '<rect x="' + x + '" y="226" width="10" height="80" rx="4" fill="url(#mh-silver)" stroke="#2a2e33" stroke-width="1"/>' +
      '<rect x="' + (x + 2) + '" y="236" width="6" height="8" fill="#d9a83a"' + NS + '/>';
  });
  transzponder += '<path d="M482 172 L482 150 L470 140 L452 124" fill="none" stroke="#b87333" stroke-width="4"/>' +
    '<path d="M482 172 L482 150 L470 140 L452 124" fill="none" stroke="#e8a35a" stroke-width="1.6"/>';

  /* ---------- 4. Hővédő takaró (MLI): a test burkolata, elöl kivágással ---------- */
  var mli = '<path d="M340 150 L520 150 L520 330 L340 330 Z M356 166 L356 314 L504 314 L504 166 Z" fill="url(#mh-gold)" fill-rule="evenodd" stroke="#6a4a0a" stroke-width="1.2"/>' +
    '<path d="M340 150 L376 124 L556 124 L520 150 Z" fill="url(#mh-gold)" stroke="#6a4a0a" stroke-width="1.2"/>' +
    '<path d="M356 166 L356 314 L504 314" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2"' + NS + '/>';
  [[344, 160, 352, 174], [508, 300, 516, 318], [344, 300, 350, 322], [380, 132, 400, 128], [500, 132, 520, 128]].forEach(function (c) {
    mli += '<path d="M' + c[0] + ' ' + c[1] + ' L' + c[2] + ' ' + c[3] + '" stroke="rgba(255,255,255,.55)" stroke-width="1.2"' + NS + '/>';
  });

  /* ---------- 5. Hősugárzó panel (a jobb oldallapon) ---------- */
  var radiator = '<path d="M520 150 L556 124 L556 304 L520 330 Z" fill="url(#mh-silver)" stroke="#2a2e33" stroke-width="1.2"/>';
  for (var ri = 0; ri < 8; ri++) radiator += '<path d="M523 ' + (162 + ri * 20) + ' L553 ' + (140 + ri * 20) + '" stroke="#8d98a5" stroke-width="1"' + NS + '/>';
  radiator += '<path d="M526 160 L526 314" stroke="rgba(255,255,255,.8)" stroke-width="1.6"' + NS + '/>';

  /* ---------- 1. Napelemszárnyak ---------- */
  function wing(x0) {
    var s = '';
    for (var p = 0; p < 3; p++) {
      var px = x0 + p * 92;
      s += '<rect x="' + px + '" y="204" width="88" height="72" rx="2" fill="url(#mh-cell)" stroke="#c9d0d8" stroke-width="1.4"/>';
      for (var gx = 1; gx < 8; gx++) s += '<path d="M' + (px + gx * 11) + ' 205 L' + (px + gx * 11) + ' 275" stroke="rgba(160,190,255,.35)" stroke-width=".8"' + NS + '/>';
      for (var gy = 1; gy < 6; gy++) s += '<path d="M' + (px + 1) + ' ' + (204 + gy * 12) + ' L' + (px + 87) + ' ' + (204 + gy * 12) + '" stroke="rgba(160,190,255,.35)" stroke-width=".8"' + NS + '/>';
      s += '<path d="M' + (px + 6) + ' 210 L' + (px + 40) + ' 240" stroke="rgba(255,255,255,.18)" stroke-width="6"' + NS + '/>';
    }
    return s;
  }
  var napelem = wing(22) + wing(564);

  /* ---------- 2. Szárnyforgató és tartókar ---------- */
  var szarnyforgato = rod(338, 240, 312, 214, 3) + rod(338, 240, 312, 266, 3) + rod(312, 214, 298, 214, 3) + rod(312, 266, 298, 266, 3) +
    rod(522, 240, 548, 214, 3) + rod(522, 240, 548, 266, 3) + rod(548, 214, 562, 214, 3) + rod(548, 266, 562, 266, 3) +
    '<rect x="326" y="230" width="14" height="20" rx="3" fill="url(#mh-silver)" stroke="#2a2e33" stroke-width="1.2"/>' +
    '<rect x="520" y="230" width="14" height="20" rx="3" fill="url(#mh-silver)" stroke="#2a2e33" stroke-width="1.2"/>' +
    '<circle cx="333" cy="240" r="3" fill="#2a2e33"/><circle cx="527" cy="240" r="3" fill="#2a2e33"/>';

  /* ---------- 11. Parabolaantenna ---------- */
  var antenna = rod(420, 134, 420, 112, 4) +
    '<g transform="rotate(-14 420 92)"><ellipse cx="420" cy="92" rx="52" ry="22" fill="url(#mh-dish)" stroke="#5d6672" stroke-width="1.4"/>' +
    '<ellipse cx="420" cy="92" rx="36" ry="14" fill="none" stroke="rgba(120,130,145,.5)" stroke-width="1"/>' +
    '<ellipse cx="420" cy="92" rx="18" ry="7" fill="none" stroke="rgba(120,130,145,.5)" stroke-width="1"/></g>' +
    rod(390, 104, 430, 54, 1.4, '#9aa4ae') + rod(456, 96, 430, 54, 1.4, '#9aa4ae') +
    '<path d="M424 46 L436 46 L440 60 L420 60 Z" fill="#d9a83a" stroke="#6a4a0a"/>';

  /* ---------- 12. Csillagkövető és napérzékelő ---------- */
  var csillag = '<path d="M520 128 L540 114 L552 124 L532 138 Z" fill="#2a2e33" stroke="#000"/>' +
    '<path d="M530 120 L544 110 L548 98 L534 108 Z" fill="#3a3f46" stroke="#000"/>' +
    '<ellipse cx="541" cy="103" rx="7" ry="4" fill="#4f78c9" stroke="#1d2a4a" transform="rotate(-36 541 103)"/>' +
    '<path d="M384 134 L398 134 L394 140 L380 140 Z" fill="#1d2024" stroke="#000"/>' +
    '<circle cx="389" cy="137" r="1.6" fill="#f2cf6a"/>';

  /* ---------- 13. Telemetria-antenna (TT&C) ---------- */
  var omni = rod(352, 140, 352, 96, 2.2) +
    '<path d="M346 96 L358 96 L352 82 Z" fill="url(#mh-silver)" stroke="#2a2e33"/>' +
    '<circle cx="352" cy="80" r="3" fill="#d9a83a" stroke="#6a4a0a"/>';

  /* ---------- 14. Pálya (betétrajz) ---------- */
  var palya = '<rect x="470" y="344" width="380" height="208" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.6"/>' +
    '<circle cx="568" cy="448" r="90" fill="none" stroke="#d9a83a" stroke-width="1.6" stroke-dasharray="6 4"/>' +
    '<circle cx="568" cy="448" r="64" fill="none" stroke="#2f9e6a" stroke-width="1.4" stroke-dasharray="5 4"/>' +
    '<circle cx="568" cy="448" r="44" fill="none" stroke="#d64545" stroke-width="1.4" stroke-dasharray="4 3"/>' +
    '<circle cx="568" cy="448" r="30" fill="url(#mh-earth)" stroke="#174a80" stroke-width="1"/>' +
    '<path d="M554 432 C562 426 574 430 572 440 C568 448 556 446 554 454 C548 448 548 438 554 432 Z M578 456 C586 452 594 458 588 466 C582 470 576 464 578 456 Z" fill="#4caf6a" opacity=".85"/>' +
    '<ellipse cx="560" cy="436" rx="10" ry="6" fill="rgba(255,255,255,.35)"' + NS + '/>' +
    '<rect x="653" y="444" width="10" height="8" fill="#d9a83a" stroke="#6a4a0a"/>' +
    '<rect x="621" y="410" width="8" height="7" fill="#2f9e6a" stroke="#14532d"/>' +
    '<rect x="597" y="416" width="7" height="6" fill="#d64545" stroke="#7a1a1a"/>';

  var overlay =
    otx(30, 196, 'napelemszárny', 'start', 10.5) +
    otx(836, 196, 'napelemszárny', 'end', 10.5) +
    otx(486, 56, 'parabolaantenna', 'start', 10.5) + lead(484, 58, 462, 74) +
    otx(560, 96, 'csillagkövető', 'start', 10.5) + lead(558, 98, 546, 104) +
    otx(340, 74, 'telemetria-antenna', 'end', 10.5) + lead(342, 76, 350, 82) +
    otx(566, 300, 'hősugárzó', 'start', 10.5) + lead(564, 296, 548, 290) +
    otx(300, 316, 'hővédő fólia', 'end', 10.5) + lead(302, 312, 340, 300) +
    otx(462, 370, 'fúvóka', 'end', 10.5) + lead(456, 366, 440, 354) +
    otx(674, 366, 'Pályák', 'start', 12) + otx(674, 380, '(nem méretarányos)', 'start', 10) +
    '<path d="M674 397 L690 397" stroke="#d64545" stroke-width="2.4"' + NS + '/>' + otx(694, 401, 'alacsony (LEO): 300–2000 km,', 'start', 10) + otx(694, 414, 'egy kör kb. 1,5–2 óra', 'start', 10) +
    '<path d="M674 435 L690 435" stroke="#2f9e6a" stroke-width="2.4"' + NS + '/>' + otx(694, 439, 'közepes (GPS): kb. 20 200 km,', 'start', 10) + otx(694, 452, 'egy kör kb. 12 óra', 'start', 10) +
    '<path d="M674 473 L690 473" stroke="#d9a83a" stroke-width="2.4"' + NS + '/>' + otx(694, 477, 'geostacionárius: 35 786 km,', 'start', 10) + otx(694, 490, 'egy kör = 1 nap: „áll” az égen', 'start', 10) +
    otx(674, 518, 'a Föld sugara kb. 6371 km;', 'start', 10) + otx(674, 532, 'magasság a felszíntől mérve', 'start', 10);

  STUDIE.addModel({
    id: 'muhold',
    title: 'Műhold',
    icon: '🛰️',
    color: '#d9a83a',
    category: 'Járművek',
    keywords: 'műhold mesterséges hold távközlési műhold geostacionárius pálya alacsony Föld körüli pálya LEO GEO GPS napelem napelemszárny akkumulátor fedélzeti számítógép transzponder parabolaantenna telemetria lendkerék helyzetszabályozás csillagkövető hővédő fólia MLI hősugárzó hajtómű hidrazin keringési idő Kepler gravitáció Szputnyik Telstar Clarke Masat-1 Starlink satellite orbit solar array reaction wheel transponder',
    summary: 'A műhold a Föld körül keringő, önálló űreszköz: napelemszárnyaival áramot termel, antennáival jeleket fogad és sugároz, lendkerekeivel és kis hajtóműveivel a helyzetét tartja. A geostacionárius távközlési műholdak egy keringést pontosan egy nap alatt tesznek meg, ezért a Földről nézve egy helyben állnak az égen.',
    scale: 'egy nagy távközlési műhold teste kb. 2×2×5 m, napelemszárnyai kinyitva kb. 30–40 m fesztávolságúak; tömege indításkor kb. 3–6 tonna',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Egy műhold nem „lebeg” az űrben: **folyamatosan zuhan** a Föld felé, csak közben olyan gyorsan halad oldalirányban, hogy a Föld görbülete miatt mindig „elvéti” a felszínt. Ez a **keringés**. Minél magasabban van a pálya, annál lassabban kering a műhold: az alacsony pályán kb. 90 perc egy kör, **35 786 km** magasan pontosan **egy nap**.\n\nA műhold egy kis, önálló „űrgyár”: a **napelemszárnyak** áramot termelnek, az **akkumulátorok** tárolják, a **fedélzeti számítógép** irányít, a **transzponderek** és az **antennák** a jeleket fogadják és továbbítják. A **lendkerekek**, a **csillagkövető** és a kis **hajtóművek** gondoskodnak róla, hogy a műhold mindig jó irányba nézzen, a **hővédő fólia** és a **hősugárzók** pedig, hogy se túl forró, se túl hideg ne legyen.\n\nA műholdak nélkül nem lenne műholdas navigáció (GPS), műholdas tévé, időjárás-előrejelzés és sok tudományos megfigyelés.',
    parts: [
      {
        id: 'napelem', z: 2, name: 'Napelemszárnyak', svg: napelem, explode: [0, -18], badge: [160, 290], en: 'solar array wings',
        link: 'napelempanel',
        lesson: 'fiz-alap/elektromossag-feny',
        what: 'A műhold „erőműve”: a két nagy szárnyon több ezer **napelemcella** alakítja a napfényt **elektromos árammá**. Az űrben nincs felhő és éjszaka is csak ritkán (amikor a műhold a Föld árnyékába kerül), ezért a napelemek sokkal egyenletesebben termelnek, mint a Földön. Indításkor a szárnyak összehajtva lapulnak a test oldalán, és csak a pályán nyílnak ki.',
        madeOf: '**Többrétegű félvezető** (pl. gallium-arzenid alapú) cellákból, amelyeket vékony védőüveg borít; a cellák könnyű, merev szénszálas méhsejtlapokon ülnek.',
        how: 'A szárnyak rugókkal és kis motorokkal, lépésről lépésre nyílnak ki. Ha egy szárny nem nyílik ki teljesen, a műhold kevesebb áramot kap – ez a műholdindítások egyik izgalmas pillanata.',
        uni: 'Az űrben használt többátmenetes (triple-junction) cellák hatásfoka kb. 30% körüli; a Nap sugárzási teljesítménysűrűsége a Föld pályáján kb. 1361 W/m² (napállandó). A cellák teljesítménye a sugárzási károsodás (nagy energiájú protonok, elektronok) miatt az élettartam alatt csökken, ezért a szárnyakat az élettartam végére (end of life) méretezik.',
        fact: 'A Nemzetközi Űrállomás napelemszárnyai együtt kb. 2500 m²-es felületet borítanak – ezért szabad szemmel is fényes pontként látható az égen.'
      },
      {
        id: 'szarnyforgato', z: 3, name: 'Szárnyforgató és tartókar', svg: szarnyforgato, explode: [0, 14], badge: [318, 290], en: 'solar array drive mechanism (SADM) and yoke',
        what: 'A napelemszárnyak egy **tartókarral** kapcsolódnak a testhez, a tövüknél pedig egy kis **forgatómotor** ül. Ahogy a műhold kering, a motor lassan forgatja a szárnyakat, hogy mindig **merőlegesen** nézzenek a Napra, és a legtöbb áramot termeljék. A forgó csatlakozón át jut az áram a műhold belsejébe.',
        madeOf: 'Léptetőmotorból, fogaskerekes áttételből és **csúszógyűrűkből** (forgó elektromos érintkezők), könnyűfém tartókarokból.',
        how: 'Egy geostacionárius műholdon a szárnyak naponta egyszer fordulnak körbe a műholdhoz képest – így követik a Napot, miközben a műhold teste mindig a Föld felé néz.',
        uni: 'A szárnyforgató csúszógyűrűi a teljesítményt és a jeleket forgó kapcsolaton át viszik; a mechanizmus kenése vákuumban speciális (szilárd kenőanyagok, alacsony gőznyomású olajok), mert a hagyományos olajok elpárolognának, és a felületek „hidegen összehegedhetnek”.',
        fact: 'A forgatómotor nagyon lassan, de évekig megállás nélkül dolgozik – egy 15 éves élettartam alatt kb. 5500 teljes fordulatot tesz meg.'
      },
      {
        id: 'test', z: 1, name: 'Műholdtest (platform)', svg: test, explode: [0, 0], badge: [430, 178], en: 'spacecraft bus (structure, central thrust tube)',
        what: 'A műhold „váza”: egy doboz alakú szerkezet, közepén erős **tartócsővel**, amely az indításkori óriási gyorsulást és rázkódást viseli. A polcokra és a falakra szerelik az összes berendezést. A platform (busz) tartalmazza mindazt, ami a működéshez kell – áramellátás, irányítás, hajtómű –, a **hasznos teher** pedig a feladatot végző eszközök (itt a transzponderek és az antenna).',
        madeOf: '**Szénszálas** kompozit és **alumínium méhsejtszerkezetű** panelekből – nagyon könnyű, mégis merev.',
        how: 'A műholdat tisztatérben szerelik, majd rázópadon és hőkamrákban tesztelik, hogy kibírja a rakéta rázkódását, a hangzajt és az űr szélsőséges hőmérsékletét.',
        uni: 'A szerkezet méretezését főleg az indítási terhelések (kvázistatikus gyorsulás, szinuszos és véletlen rezgés, akusztikus terhelés, a fokozatleválás lökései) határozzák meg; a sajátfrekvenciáknak a hordozórakéta előírásai fölött kell lenniük, hogy ne lépjen fel csatolt rezonancia.',
        fact: 'A platformokat ma sorozatban gyártják: ugyanarra a „buszra” különböző hasznos terhet szerelve készülhet belőle tévéközvetítő, internetes vagy katonai műhold.'
      },
      {
        id: 'mli', z: 4, name: 'Hővédő takaró (MLI)', svg: mli, explode: [0, 0], badge: [500, 140], en: 'multi-layer insulation (MLI) blanket',
        what: 'A műhold aranyszínű, fényes „takarója”. Az űrben a napsütötte oldal **+100 °C fölé** melegedhet, az árnyékos **−100 °C alá** hűlhet. A sok vékony, fényes fóliarétegből álló takaró visszaveri a napfényt, és nem engedi el a belső hőt, így a műszerek kellemes, nagyjából szobahőmérsékleten maradnak. A rajzon az elülső része ki van vágva, hogy belelássunk.',
        madeOf: 'Több (gyakran 10–20) réteg nagyon vékony, alumíniummal gőzölt **műanyag fóliából** (pl. poliimid), a rétegek között hálószerű távtartóval; a külső réteg gyakran aranyszínű.',
        how: 'A takarót kézzel szabják és varrják a műhold alakjára, majd tépőzárakkal és kis csapokkal rögzítik.',
        uni: 'A vákuumban nincs konvekció, a hőátadás sugárzással és vezetéssel történik; az MLI a sok, alacsony emissziós tényezőjű réteg közötti sugárzásos hőátadást csökkenti, effektív emissziós tényezője kb. 0,01–0,05 nagyságrendű lehet. A műhold hőegyensúlyát a Napból, a Föld visszavert fényéből (albedó) és infravörös sugárzásából érkező hő és a saját disszipáció határozza meg.',
        fact: 'Az aranyszínű fólia gyakran nem is arany: többnyire alumíniummal bevont, borostyánszínű műanyag fólia, ami a fényben aranynak látszik.'
      },
      {
        id: 'radiator', z: 5, name: 'Hősugárzó panelek', svg: radiator, explode: [16, 0], badge: [538, 180], en: 'radiator panels',
        what: 'A berendezések – főleg az erősítők – sok **hőt** termelnek. Az űrben nincs levegő, amely elvinné, ezért a hőt a műhold oldalán lévő, tükörfényes **hősugárzó panelek** sugározzák ki infravörös fényként a hideg világűrbe. Ezek az oldalak úgy vannak elhelyezve, hogy ne érje őket közvetlenül a Nap.',
        madeOf: 'Alumínium panelekből, rajtuk napfényt visszaverő, de a hőt jól kisugárzó **tükörlapocskákkal** (optikai napfény-reflektor); a panelekbe **hőcsövek** vannak építve.',
        how: 'A hőcsövek belsejében egy folyadék a meleg végen elpárolog, a hideg végen lecsapódik – így mozgó alkatrész nélkül szállítják a hőt a radiátorokhoz.',
        uni: 'A kisugárzott teljesítmény a Stefan–Boltzmann-törvény szerint `P = ε·σ·A·T⁴`; a radiátor felülete kis napfényelnyelési (α) és nagy infravörös emissziós (ε) tényezőjű. Geostacionárius pályán a műhold északi és déli oldala kapja a legkevesebb napot, ezért oda kerülnek a fő radiátorok.',
        fact: 'A műholdnak a hideg ellen fűtőszálak is kellenek: ha egy berendezés kikapcsol, a hőmérséklete gyorsan zuhanni kezdene.'
      },
      {
        id: 'akku', z: 3, name: 'Akkumulátorok', svg: akku, explode: [-18, 10], badge: [377, 290], en: 'batteries',
        link: 'akkucella',
        what: 'Amikor a műhold a Föld **árnyékába** kerül, a napelemek nem termelnek. Ilyenkor az **akkumulátorok** adják az áramot. Alacsony pályán ez minden körben megtörténik (kb. 90 percenként), geostacionárius pályán csak évente kétszer néhány hétig, naponta legfeljebb kb. 70 percre.',
        madeOf: 'Ma főleg **lítiumion** cellákból (régebben nikkel-hidrogén akkumulátorokból), hőszabályozott dobozban.',
        how: 'Az akkumulátorokat a fedélzeti elektronika gondosan tölti és kisüti, mert túltöltésük vagy túlmerítésük csökkentené az élettartamukat.',
        uni: 'Alacsony pályán évente kb. 5–6 ezer töltési–kisütési ciklus jut az akkumulátorra, ezért a kisütés mélységét (DoD) alacsonyan tartják; geostacionárius pályán kevés, de mélyebb ciklus van. Az energiamérleg: `P_tömb · t_nap = (P_terhelés · t_nap) + (P_terhelés · t_árnyék)/η_akku` (egyszerűsítve).',
        fact: 'Egy alacsony pályán keringő műhold naponta kb. 15-ször kerül árnyékba – ennyi napfelkeltét és naplementét lát.'
      },
      {
        id: 'obc', z: 3, name: 'Fedélzeti számítógép', svg: obc, explode: [-18, -10], badge: [377, 188], en: 'on-board computer (OBC)',
        link: 'processzor',
        what: 'A műhold „agya”: figyeli az összes berendezést, végrehajtja a Földről kapott **parancsokat**, és állapotjelentéseket (**telemetriát**) küld vissza. Ha valami hibát észlel, magától biztonságos üzemmódba kapcsolja a műholdat: a napelemeket a Napra fordítja, és vár a földi irányítók utasítására.',
        madeOf: '**Sugárzástűrő** processzorokból és memóriákból, gyakran megkettőzve (tartalék a hibák esetére).',
        how: 'Az űrben a nagy energiájú részecskék megfordíthatnak egy-egy bitet a memóriában. Ezért a fedélzeti számítógépek hibajavító kódokat használnak, és rendszeresen ellenőrzik magukat.',
        uni: 'A sugárzási hatások: egyedi események (single event upset, latch-up) és a teljes dózis okozta lassú degradáció. Védekezés: sugárzásálló technológia, hibajavító kódolás (ECC), memóriafrissítés (scrubbing), hármas redundancia többségi szavazással (TMR) és figyelő időzítő (watchdog).',
        fact: 'A műholdak programját sokszor a Földről, rádión át is frissíteni lehet – akár 36 000 km távolságból.'
      },
      {
        id: 'transzponder', z: 3, name: 'Transzponderek', svg: transzponder, explode: [18, 0], badge: [483, 318], en: 'transponders (payload: receivers, amplifiers)',
        what: 'A távközlési műhold „hasznos terhe”. Egy-egy **transzponder** fogadja a Földről érkező gyenge jelet, **felerősíti**, átteszi egy másik **frekvenciára** (hogy ne zavarja a beérkezőt), és visszasugározza a Földre. Egy nagy műholdon több tucat transzponder van, mindegyik több tévécsatornát vagy rengeteg internetkapcsolatot visz.',
        madeOf: 'Vevőkből, frekvenciaváltókból, szűrőkből és nagy teljesítményű **erősítőkből** (haladóhullámú csövek vagy félvezetős erősítők), amelyeket fém **csőtápvonalak** kötnek össze az antennával.',
        how: 'A transzponderek a műhold hőjének nagy részét termelik, ezért a hősugárzó panelek mellé szerelik őket.',
        uni: 'Tipikus sávok: C-sáv (felfelé kb. 6 GHz, lefelé kb. 4 GHz), Ku-sáv (kb. 14/12 GHz), Ka-sáv (kb. 30/20 GHz). Az összeköttetés minőségét a kapcsolati mérleg (link budget) adja: vett teljesítmény = adóteljesítmény + antennanyereségek − szabadtéri csillapítás `(4πd/λ)²` − egyéb veszteségek; a jel-zaj viszony ebből és a vevő zajhőmérsékletéből számolható.',
        fact: 'A geostacionárius pálya olyan népszerű, hogy a helyeket és a frekvenciákat nemzetközi szervezet (ITU) osztja ki az országok között.'
      },
      {
        id: 'lendkerek', z: 3, name: 'Lendkerekek', svg: lendkerek, explode: [-18, 0], badge: [400, 252], en: 'reaction wheels (attitude control)',
        terms: ['fizika-bsc/impulzusmomentum', 'mechanika/perdulet'],
        what: 'Hogyan fordul el egy műhold, ha nincs mihez nyúlnia? **Lendkerekekkel**: ha egy kerék egyik irányba gyorsabban kezd pörögni, a műhold teste a másik irányba fordul el (a perdület megmarad). Három (vagy négy) különböző irányú kerékkel a műhold bármerre elfordítható, és pontosan a Föld felé tartható az antennája.',
        madeOf: 'Kiegyensúlyozott fém **forgókorongokból**, villanymotorral és különleges csapágyakkal, zárt házban.',
        how: 'A kerekek idővel egyre gyorsabban pörögnek, mert apró külső erők (pl. a napfény nyomása) folyamatosan „tolják” a műholdat. Ilyenkor a kis hajtóművekkel vagy mágneses tekercsekkel „lefékezik” őket.',
        uni: 'A teljes perdület (test + kerekek) külső nyomaték nélkül állandó: `L = I_test·ω_test + Σ I_kerék·ω_kerék`. A kerék nyomatéka `M = I·dω/dt`. A külső zavaró nyomatékok (napsugárnyomás, gravitációs gradiens, mágneses és aerodinamikai hatások) a kerekekben felhalmozódó perdületet okoznak, amelyet hajtóművekkel vagy magnetorquerekkel kell „kiüríteni” (momentum dumping).',
        fact: 'A Hubble-űrtávcsövet is lendkerekek fordítják: így képes rendkívül pontosan, hosszú percekig ugyanarra a csillagra nézni.'
      },
      {
        id: 'tartaly', z: 3, name: 'Üzemanyagtartály és hajtóművek', svg: tartaly, explode: [0, 18], badge: [446, 274], en: 'propellant tank and thrusters',
        lesson: 'csillagaszat/raketak',
        link: 'raketa',
        what: 'A rakéta csak egy átmeneti pályára viszi fel a műholdat; a végleges pályára a műhold **saját hajtóművével** jut el. Utána a kis **fúvókák** évekig apró lökésekkel tartják a helyén, mert a Hold és a Nap vonzása, valamint a napfény nyomása lassan elsodorná. A műhold élettartama gyakran azon múlik, mennyi üzemanyag marad a **tartályban**.',
        madeOf: 'Titán vagy kompozit nyomástartó **tartályból**; az üzemanyag lehet hidrazin vagy kétkomponensű hajtóanyag, egyre gyakrabban **elektromos (ion)hajtómű** xenon gázzal.',
        how: 'Az élettartam végén a geostacionárius műholdat az utolsó üzemanyaggal néhány száz kilométerrel magasabb „temetőpályára” tolják, hogy helyet adjon az utódjának.',
        uni: 'A sebességváltozás a Ciolkovszkij-egyenlet szerint `Δv = v_ki · ln(m₀/m₁)`. A kémiai hajtóművek kiáramlási sebessége kb. 2–3 km/s, az ionhajtóműveké 20–40 km/s – ezért az elektromos hajtás sokkal kevesebb hajtóanyaggal elvégzi a pályatartást, viszont kis tolóereje miatt a pályaemelés hónapokig tarthat.',
        fact: 'Egy geostacionárius műhold pályatartásához évente csak kb. 50 m/s sebességváltozás kell – ez nagyon kevés, de 15 év alatt összeadódik.'
      },
      {
        id: 'antenna', z: 6, name: 'Parabolaantenna', svg: antenna, explode: [0, -24], badge: [370, 100], en: 'parabolic reflector antenna (with feed horn)',
        what: 'A tányér alakú **parabolaantenna** a műhold „füle és szája”. A tányér a rádióhullámokat egy pontba, a **tápsugárzóba** (a tányér előtti kis tölcsérbe) gyűjti – vagy onnan sugározza ki őket keskeny nyalábban a Föld egy meghatározott területe felé. Így a gyenge jel is elég erős lesz a földi vevőknek.',
        madeOf: 'Könnyű **szénszálas** kompozit tükörből, fényes felülettel; a tápsugárzó fém tölcsér.',
        how: 'A nagy antennák indításkor összecsukva vannak, és a pályán nyílnak ki. A legnagyobb kinyitható hálóantennák átmérője a 20 métert is meghaladhatja.',
        uni: 'A parabolaantenna nyeresége `G ≈ η·(πD/λ)²` (η a hatásfok, kb. 0,55–0,7), nyalábszélessége közelítőleg `θ ≈ 70·λ/D` fok. Kétszeres átmérő négyszeres nyereséget és fele akkora nyalábszélességet ad. A lefedett területet (footprint) a nyaláb alakja határozza meg, amelyet alakított tükörrel vagy több tápsugárzóval formálnak.',
        fact: 'A háztetőkön lévő parabolák azért néznek mind ugyanarra, mert ugyanazt a geostacionárius műholdat „nézik” – Magyarországról nagyjából dél felé.'
      },
      {
        id: 'csillag', z: 6, name: 'Csillagkövető és napérzékelő', svg: csillag, explode: [14, -14], badge: [572, 124], en: 'star tracker and sun sensor',
        what: 'Honnan tudja a műhold, merre néz? A **csillagkövető** egy kis kamera, amely lefényképezi a csillagos eget, és a csillagok mintázatát egy beépített **csillagtérképpel** összevetve rendkívül pontosan kiszámítja a műhold helyzetét. A **napérzékelő** egyszerűbb: azt méri, honnan süt a Nap.',
        madeOf: 'Érzékeny képérzékelőből, objektívből és egy napárnyékoló „csőből”, saját kis számítógéppel.',
        how: 'A műhold több érzékelőt is használ egyszerre (csillagkövető, napérzékelő, földérzékelő, giroszkóp), és ezek adatait összevetve dönti el, hogyan forgassa a lendkerekeket.',
        uni: 'A csillagkövető mintafelismeréssel (csillaghármasok, -négyesek szögtávolságai) azonosítja a csillagokat, majd a helyzetet kvaternióként adja meg; pontossága akár néhány ívmásodperc. Az érzékelőfúzióhoz gyakran Kálmán-szűrőt használnak.',
        fact: 'A régi tengerészek is a csillagokból tájékozódtak – a műholdak ugyanezt csinálják, csak másodpercenként többször és automatikusan.'
      },
      {
        id: 'omni', z: 6, name: 'Telemetria-antenna', svg: omni, explode: [-14, -14], badge: [372, 64], en: 'telemetry, tracking and command (TT&C) antenna',
        what: 'Kis, minden irányba sugárzó **antenna**, amelyen a műhold a **földi irányítóközponttal** „beszélget”: parancsokat kap, és állapotjelentést (telemetriát) küld – mennyi az áram, a hőmérséklet, az üzemanyag. Mivel nem kell pontosan a Föld felé fordulnia, akkor is működik, ha a műhold valamiért elfordult.',
        madeOf: 'Fém sugárzóelemből, kis tartóárbocon.',
        how: 'A földi irányítók a jel visszaérkezési idejéből és frekvenciájából a műhold távolságát és sebességét is megmérik – így követik a pályáját.',
        uni: 'A távolságmérés (ranging) a kódolt jel oda-vissza útjának idejéből, a radiális sebesség a Doppler-eltolódásból számolható. A TT&C kapcsolat kis adatsebességű, de nagy megbízhatóságú; a parancsokat titkosítják és hitelesítik, hogy illetéktelen ne irányíthassa a műholdat.',
        fact: 'A műholdirányító központokban a nap 24 órájában ügyelet van – egy-egy irányító egyszerre több műholdat is felügyelhet.'
      },
      {
        id: 'palya', z: 7, name: 'Pálya (a betétrajzon)', svg: palya, explode: [0, 0], badge: [490, 368], en: 'orbit (LEO, MEO, GEO)',
        terms: ['fizika-bsc/gravitacio'],
        lesson: 'csillagaszat/gravitacio-palyak',
        what: 'A műhold pályája attól függ, mire használják. **Alacsony pályán** (kb. 300–2000 km) keringenek az űrállomások, a földmegfigyelő és az internetes műholdflották: egy kör kb. 1,5–2 óra. **Közepes pályán** (kb. 20 000 km) a navigációs műholdak, például a **GPS**. A **geostacionárius pályán** (35 786 km, az Egyenlítő fölött) a műhold pontosan egy nap alatt kerüli meg a Földet – vagyis együtt forog vele, és a Földről nézve **egy helyben áll**.',
        madeOf: 'A pálya nem tárgy, hanem útvonal: a műhold sebességéből és a Föld gravitációjából adódik.',
        how: 'Minél magasabb a pálya, annál kisebb a szükséges keringési sebesség: alacsony pályán kb. 7,7 km/s, geostacionárius pályán kb. 3,1 km/s.',
        uni: 'Körpályán a gravitáció adja a centripetális erőt: `GMm/r² = mv²/r` → `v = √(GM/r)`. Kepler III. törvénye: `T² = 4π²r³/(GM)`; T = 1 sziderikus nap (23 óra 56 perc) esetén r ≈ 42 164 km a Föld középpontjától, azaz kb. 35 786 km magasan. Alacsony pályán a légköri fékeződés lassan csökkenti a pályát, ezért ott pályaemelés kell, vagy a műhold néhány év alatt visszatér és elég.',
        fact: 'A geostacionárius pálya gondolatát Arthur C. Clarke író és mérnök népszerűsítette 1945-ben: három ilyen műhold szinte az egész Földet lefedhetné.'
      }
    ],
    uni: {
      text: 'A műhold a **kéttest-probléma** szerint kering: körpályán `v = √(μ/r)`, ellipszispályán a vis-viva egyenlet `v² = μ(2/r − 1/a)` adja a sebességet (μ = GM ≈ 3,986·10⁵ km³/s²). A keringési idő `T = 2π√(a³/μ)`. A GEO-ra jutás tipikusan geostacionárius átmeneti pályán (GTO) át, perigeum- és apogeum-manőverekkel történik (Hohmann-pálya jellegű átmenet).\n\n**Pályazavarok:** a Föld lapultsága (J₂) a pályasík precesszióját okozza – ezt használják a napszinkron pályáknál; a Hold és a Nap vonzása a GEO inklinációját, a Föld nem kör alakú egyenlítője a hosszúsági sodródást növeli, ezért észak–déli és kelet–nyugati pályatartás kell.\n\n**Rendszerek:** energiaellátás (napelem + akkumulátor + szabályozó), helyzetszabályozás (érzékelők, lendkerekek, hajtóművek; a perdület-megmaradás alapján), hőszabályozás (MLI, radiátorok, hőcsövek, fűtők), távközlés (link budget: `C/N₀ = EIRP + G/T − L_szabad − L_egyéb + 228,6 dB`) és fedélzeti adatkezelés sugárzástűrő elektronikával.\n\n**Fenntarthatóság:** az űrszemét növekedése miatt a nemzetközi irányelvek az alacsony pályás műholdak élettartam utáni gyors légkörbe juttatását, a GEO-műholdak temetőpályára állítását várják el.',
      terms: ['fizika-bsc/gravitacio', 'fizika-bsc/impulzusmomentum', 'fizika-bsc/feketetest', 'fizika-bsc/em-hullam', 'fizika-bsc/doppler']
    },
    steps: [
      { icon: '🚀', title: '1. Indítás', when: 'kb. 30–40 perc', text: 'A rakéta orrkúpja alatt összecsukott **napelemszárnyakkal** és **antennával** utazik a műhold. Az indítás óriási rázkódását a **műholdtest** erős szerkezete bírja ki.', parts: ['test', 'napelem', 'antenna'] },
      { icon: '🔥', title: '2. Fel a végleges pályára', when: 'napok–hónapok', text: 'A rakétától elválva a műhold saját **hajtóművével** emeli a pályáját, amíg el nem éri a kívánt **pályát**.', parts: ['tartaly', 'palya'] },
      { icon: '🦋', title: '3. Kinyílnak a szárnyak', text: 'A **napelemszárnyak** és az antenna kinyílnak, a **szárnyforgató** a Nap felé fordítja a cellákat. Mostantól a napfény adja az áramot, árnyékban az **akkumulátorok**.', parts: ['napelem', 'szarnyforgato', 'akku'] },
      { icon: '🧭', title: '4. Helyzetbe áll', text: 'A **csillagkövető** megmondja, merre néz a műhold, a **lendkerekek** pedig pontosan a Föld felé fordítják az antennát.', parts: ['csillag', 'lendkerek', 'antenna'] },
      { icon: '📡', title: '5. Kapcsolat a Földdel', text: 'A **telemetria-antennán** a **fedélzeti számítógép** jelentést küld, és parancsokat fogad az irányítóközponttól.', parts: ['omni', 'obc'] },
      { icon: '📺', title: '6. Munkában', when: 'kb. 15 év', text: 'A **transzponderek** fogadják, felerősítik és visszasugározzák a jeleket. A keletkező hőt a **hősugárzók** viszik el, a **hővédő takaró** óvja a műszereket.', parts: ['transzponder', 'antenna', 'radiator', 'mli'] },
      { icon: '🪦', title: '7. Nyugdíj', text: 'Az élettartam végén a maradék üzemanyaggal a műholdat **temetőpályára** tolják (vagy alacsony pályán a légkörbe vezetik, ahol elég).', parts: ['tartaly', 'palya'] }
    ],
    history: [
      { year: '1945', text: 'Arthur C. **Clarke** cikkében leírja, hogy három geostacionárius pályán keringő műhold az egész Földet összeköthetné rádiókapcsolattal.' },
      { year: '1957', text: 'A Szovjetunió felbocsátja a **Szputnyik–1**-et, az első mesterséges holdat: egy kb. 84 kg-os fémgömböt, amely rádiójeleket sugárzott.' },
      { year: '1962', text: 'A **Telstar 1** már tévéadást közvetít az Atlanti-óceán fölött – igaz, alacsony pályán, így egyszerre csak rövid ideig.' },
      { year: '1964', text: 'A **Syncom 3** az első geostacionárius műhold: többek között a tokiói olimpia képeit közvetíti Amerikába.' },
      { year: '1972', text: 'Felbocsátják az első **Landsat** földmegfigyelő műholdat; azóta folyamatosan figyelik a Föld felszínének változásait.' },
      { year: '1978–1995', text: 'Kiépül az amerikai **GPS** navigációs rendszer; az első műhold 1978-ban indul, a rendszer 1995-re válik teljesen működőképessé.' },
      { year: '2012', text: 'Pályára áll a **Masat-1**, az első magyar műhold, amelyet a BME hallgatói és oktatói építettek.' },
      { year: '2019-től', text: 'Megkezdődik a több ezer műholdból álló, alacsony pályás **internetes műholdflották** kiépítése; egyre nagyobb gond az **űrszemét**.' }
    ],
    quiz: [
      { q: 'Honnan kapja a műhold az áramot, amikor napfény éri?', options: ['A napelemszárnyakból', 'Egy kis dízelgenerátorból', 'Egy vezetéken a Földről', 'A lendkerekek forgásából'], answer: 0, explain: 'A napelemszárnyak cellái a napfényt elektromos árammá alakítják; árnyékban az akkumulátorok adják az áramot.' },
      { q: 'Miért látszik egy geostacionárius műhold a Földről egy helyben állni?', options: ['Pont egy nap alatt kerüli meg a Földet', 'Mert egy hosszú kötél tartja a helyén', 'Mert a Föld gravitációja ott már nem hat', 'Mert a hajtóművei folyamatosan fékezik'], answer: 0, explain: 'A geostacionárius pályán a keringési idő pontosan egy nap, így a műhold együtt mozog a forgó Földdel.' },
      { q: 'Mit csinálnak a lendkerekek a műholdban?', options: ['Elforgatják a műholdat', 'Áramot termelnek a napfényből', 'Hűtik a forró erősítőket', 'Gyorsítják a műhold keringését'], answer: 0, explain: 'Ha egy lendkerék gyorsabban kezd forogni, a műhold teste ellenkező irányba fordul – így tartható az antenna a Föld felé.' },
      { q: 'Mi a transzponder feladata egy távközlési műholdon?', options: ['Felerősíti és továbbküldi a jelet', 'Méri a műhold körüli hőmérsékletet', 'Kinyitja a napelemszárnyakat a pályán', 'Tárolja az üzemanyagot a hajtóműveknek'], answer: 0, explain: 'A transzponder a feljövő jelet felerősíti, más frekvenciára teszi át, és visszasugározza a Földre.' },
      { q: 'Mire való az aranyszínű, fényes fóliatakaró?', options: ['Óvja a műszereket a hőségtől és a hidegtől', 'Díszítésként, hogy a távcsövekben jól látszódjon', 'Árammal látja el a fedélzeti számítógépet', 'Megvédi a műholdat a meteoritok becsapódásától'], answer: 0, explain: 'A többrétegű hővédő takaró visszaveri a napfényt, és benntartja a belső hőt – így a műszerek hőmérséklete egyenletes marad.' },
      { q: 'Kb. mennyi idő alatt kerüli meg a Földet egy alacsony pályán (kb. 400 km magasan) keringő műhold?', options: ['Kb. 1,5 óra', 'Kb. 1 nap', 'Kb. 1 hét', 'Kb. 1 hónap (mint a Hold)'], answer: 0, explain: 'Alacsony pályán kb. 7,7 km/s-mal halad a műhold, és kb. 90 perc alatt kerüli meg a Földet. A Hold kering kb. egy hónap alatt.' },
      { q: 'Miért nem esik le a Földre egy keringő műhold?', options: ['Oldalirányban elég gyorsan halad', 'Az űrben nincs gravitáció', 'A napelemszárnyai felhajtóerőt adnak', 'A Hold vonzása egyensúlyban tartja'], answer: 0, explain: 'A műhold folyamatosan „zuhan”, de közben oldalirányban olyan gyorsan halad, hogy mindig „elvéti” a Földet. Gravitáció nélkül egyenesen elszállna.' },
      { q: 'Mi történik egy geostacionárius műholddal az élettartama végén?', options: ['Temetőpályára tolják', 'Visszahozzák a Földre egy rakétával', 'Az űrhajósok kézzel szétszerelik', 'Magától a Napba repül'], answer: 0, explain: 'A maradék üzemanyaggal néhány száz kilométerrel magasabbra, ún. temetőpályára tolják, hogy ne zavarja a működő műholdakat.' }
    ]
  });
})();
