/* Modell: négytengelyes villamos mozdony (Bo'Bo', 25 kV 50 Hz) – oldalnézet áttetsző géptérrel.
 * Kb. méretarányos: 1 m ≈ 44 képpont. A sín felső éle y = 452, a mozdony a felsővezeték alatt áll. */
(function () {
  var NS = ' pointer-events="none"';
  var S0 = 44, RAIL = 452, WR = 27.5, WY = RAIL - WR;        // kerékközéppont magassága
  var BOG = [282, 718], WB = 58;                             // forgóváz-középek, fél tengelytáv
  var WHEELS = [BOG[0] - WB, BOG[0] + WB, BOG[1] - WB, BOG[1] + WB];
  var BB = 388, ROOF = 272;                                  // a szekrény alja és a tetőél
  function f(v) { return (+v).toFixed(1); }
  function mir(x) { return 1000 - x; }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.35)" stroke-width="1"' : extra) + '/>'; }
  function line(x1, y1, x2, y2, c, w, extra) { return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"' + (extra || '') + '/>'; }
  function circ(x, y, r, fill, extra) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function coil(x, y0, y1, w, n, c, sw) {   // függőleges csavarrugó
    var d = 'M' + f(x) + ' ' + f(y0), i;
    for (i = 1; i <= n; i++) { var y = y0 + (y1 - y0) * i / n; d += ' L' + f(x + (i % 2 ? w / 2 : -w / 2)) + ' ' + f(y - (y1 - y0) / n / 2); }
    d += ' L' + f(x) + ' ' + f(y1);
    return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (sw || 2.4) + '" stroke-linejoin="round"/>';
  }

  var defs = '<defs>' +
    '<linearGradient id="vm-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9edf2"/><stop offset=".45" stop-color="#cfd6de"/><stop offset=".46" stop-color="#2459a6"/><stop offset=".8" stop-color="#1d4a8c"/><stop offset="1" stop-color="#143866"/></linearGradient>' +
    '<linearGradient id="vm-roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa5b1"/><stop offset="1" stop-color="#6d7884"/></linearGradient>' +
    '<linearGradient id="vm-room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4452"/><stop offset="1" stop-color="#232a33"/></linearGradient>' +
    '<linearGradient id="vm-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe0f5"/><stop offset=".5" stop-color="#5f8fb4"/><stop offset="1" stop-color="#2c4f6e"/></linearGradient>' +
    '<linearGradient id="vm-cab" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7f8a96"/><stop offset=".5" stop-color="#a9b3bd"/><stop offset="1" stop-color="#7f8a96"/></linearGradient>' +
    '<linearGradient id="vm-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c6670"/><stop offset=".5" stop-color="#3a424b"/><stop offset="1" stop-color="#262c33"/></linearGradient>' +
    '<linearGradient id="vm-trafo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f6b5a"/><stop offset="1" stop-color="#3a4436"/></linearGradient>' +
    '<radialGradient id="vm-wheel" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#b9c1ca"/><stop offset=".7" stop-color="#7d8792"/><stop offset="1" stop-color="#4b535c"/></radialGradient>' +
    '<linearGradient id="vm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9ecfb" stop-opacity=".55"/><stop offset="1" stop-color="#d9ecfb" stop-opacity="0"/></linearGradient>' +
    '</defs>';

  /* Háttér: felsővezeték, tartóoszlop, ágyazat, aljak, sín */
  var sleepers = '';
  for (var sx = 10; sx < 1000; sx += 26) sleepers += rect(sx, RAIL + 6, 16, 7, '#8a7a66', ' stroke="#5e5244" stroke-width=".6"');
  var droppers = '';
  for (var dx = 60; dx < 1000; dx += 80) {
    var sag = 160 + 26 * Math.sin(Math.PI * ((dx - 20) % 480) / 480);
    droppers += line(dx, sag, dx, 210, '#7d8894', 1);
  }
  var msg = 'M20 160';
  for (var mx = 20; mx <= 980; mx += 20) msg += ' L' + mx + ' ' + f(160 + 26 * Math.sin(Math.PI * ((mx - 20) % 480) / 480));
  var backdrop = defs +
    '<rect x="0" y="52" width="1000" height="392" fill="url(#vm-sky)"' + NS + '/>' +
    '<text class="lbl" x="14" y="76" font-size="17">Villamos mozdony (Bo’Bo’, 25 kV 50 Hz)</text>' +
    '<text class="lbl-muted" x="14" y="94">oldalnézet, a géptér oldalfala „átlátszó”; kb. 19 m hosszú, 85–90 t</text>' +
    '<g' + NS + '>' +
    rect(14, 120, 10, 332, '#9aa4ae', ' stroke="#6b7580" stroke-width="1"') + rect(4, 150, 80, 6, '#9aa4ae', ' stroke="#6b7580" stroke-width="1"') +   // tartóoszlop és konzol
    line(84, 153, 84, 210, '#6b7580', 2) +
    '<path d="' + msg + '" fill="none" stroke="#5b6570" stroke-width="1.6"/>' + droppers +
    line(0, 210, 1000, 210, '#b06b2c', 2.6) +   // rézből készült munkavezeték
    '<text x="990" y="203" text-anchor="end" font-size="11" font-family="sans-serif" fill="#8a5a2a">munkavezeték 25 kV</text>' +
    rect(0, RAIL + 4, 1000, 24, '#b9ad9c', ' stroke="none"') + sleepers +
    '</g>';
  var overlay = '<g' + NS + '>' + rect(0, RAIL, 1000, 6, '#8d959e', ' stroke="#5d656e" stroke-width="1"') + line(0, RAIL + 0.8, 1000, RAIL + 0.8, '#e1e6eb', 1.2) + '</g>';

  /* 1. Kocsiszekrény (mozdonyszekrény) – a géptér kivágásával */
  function bodyPath() {
    var L = [[84, BB + 30], [84, 346], [92, 334], [118, 292], [128, 280], [150, ROOF], [500, ROOF - 2]];
    var pts = L.concat(L.slice(0, -1).reverse().map(function (p) { return [mir(p[0]), p[1]]; }));
    return 'M' + pts.map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join(' L') + ' Z';
  }
  var body = '<path d="' + bodyPath() + '" fill="url(#vm-body)" stroke="#0f2a4d" stroke-width="1.6" stroke-linejoin="round"/>';
  body += '<path d="M150 ' + ROOF + ' Q500 ' + (ROOF - 16) + ' 850 ' + ROOF + ' Z" fill="url(#vm-roof)" stroke="#5b6570" stroke-width="1"/>';   // tetőív
  body += rect(84, BB - 4, 832, 6, '#1a2633', ' stroke="none"');   // alváz
  body += rect(84, BB + 2, 18, 30, '#c8372d') + rect(898, BB + 2, 18, 30, '#c8372d');   // homlokgerendák
  body += '<path d="M90 ' + (BB + 30) + ' L118 ' + (BB + 30) + ' L132 ' + (RAIL - 12) + ' L92 ' + (RAIL - 12) + ' Z" fill="#2b3138"/>' +
    '<path d="M910 ' + (BB + 30) + ' L882 ' + (BB + 30) + ' L868 ' + (RAIL - 12) + ' L908 ' + (RAIL - 12) + ' Z" fill="#2b3138"/>';   // akadályelhárítók
  body += '<path d="M84 346 L92 334 L118 292 L126 300 L102 348 Z" fill="#f2c12e" opacity=".9"/><path d="M916 346 L908 334 L882 292 L874 300 L898 348 Z" fill="#f2c12e" opacity=".9"/>';   // sárga figyelmeztető homlok
  body += circ(96, 362, 5, '#fff7d1', ' stroke="#8a7a3a" stroke-width="1"') + circ(904, 362, 5, '#ffdfd8', ' stroke="#8a3a3a" stroke-width="1"');   // fényszórók
  // géptér-kivágás
  body += '<path d="M236 290 H764 V384 H236 Z" fill="url(#vm-room)" stroke="#0f2a4d" stroke-width="2"/>' +
    '<path d="M236 290 l12 -6 h504 l12 6" fill="none" stroke="#5b6570" stroke-width="1" opacity=".6"/>';
  for (var gx = 0; gx < 6; gx++) body += rect(244 + gx * 86, 384 - 4, 70, 3, '#4b5563', ' stroke="none"');
  body += '<text x="500" y="378" text-anchor="middle" font-size="9.5" font-family="sans-serif" fill="#9fb0c2"' + NS + '>géptér</text>';
  body += '<g opacity=".55">' + [0, 1, 2, 3].map(function (i) { return rect(250 + i * 8, 352, 4, 28, '#b8c4d0', ' stroke="none"'); }).join('') + '</g>';
  body += '';

  /* 2. Vezetőállások (mindkét végén) */
  function cab(sgn) {
    var X = function (x) { return sgn > 0 ? x : mir(x); };
    var ws = [[X(94), 333], [X(119), 292], [X(129), 283], [X(140), 300], [X(114), 340]];
    var s = '<path d="M' + ws.map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join(' L') + ' Z" fill="url(#vm-glass)" stroke="#0f2a4d" stroke-width="1.4"/>';
    s += line(X(104), 330, X(124), 296, '#e8f4ff', 1.4, ' opacity=".7"');
    var wx = sgn > 0 ? 150 : mir(150) - 62;
    s += rect(wx, 292, 62, 40, 'url(#vm-glass)', ' stroke="#0f2a4d" stroke-width="1.4" rx="5"');   // oldalablak
    // vezetőülés és pult az ablakon át
    var sx0 = sgn > 0 ? 176 : mir(176) - 20;
    s += '<path d="M' + f(sx0) + ' 332 v-22 q0 -6 6 -6 h6 q4 0 4 4 v16 h8 v8 z" fill="#2b3138" opacity=".85"/>';
    var px0 = sgn > 0 ? 152 : mir(152) - 22;
    s += '<path d="M' + f(px0) + ' 332 l' + (sgn > 0 ? 6 : 16) + ' -12 h16 l' + (sgn > 0 ? 0 : -6) + ' 12 z" fill="#454f5a"/>';
    s += rect(wx + 36, 292 + 3, 0.1, 0.1, 'none', ' stroke="none"');
    s += rect(sgn > 0 ? 220 : mir(220) - 10, 292, 10, 92, '#d5dce3', ' stroke="#8a95a1" stroke-width="1"') + line(sgn > 0 ? 225 : mir(225), 330, sgn > 0 ? 225 : mir(225), 348, '#5b6570', 2);   // ajtó és kapaszkodó
    s += rect(sgn > 0 ? 206 : mir(206) - 6, 386, 6, 30, '#6b7580', ' stroke="#3a424b" stroke-width=".8"') + line(sgn > 0 ? 204 : mir(204), 398, sgn > 0 ? 214 : mir(214), 398, '#3a424b', 1.4) + line(sgn > 0 ? 204 : mir(204), 408, sgn > 0 ? 214 : mir(214), 408, '#3a424b', 1.4);   // fellépő
    return s;
  }
  var cabs = cab(1) + cab(-1);

  /* 3. Áramszedők: egy felemelt (bal) és egy leeresztett (jobb) egykaros áramszedő */
  function insul(x, y) { var s = ''; for (var i = 0; i < 3; i++) s += rect(x - 4 + i * 0.5, y - 3 - i * 4, 8 - i, 3.4, '#c9512f', ' stroke="#7a2c16" stroke-width=".6" rx="1"'); return s; }
  var PX = 226, PY = ROOF - 8;
  var panto = rect(PX - 30, PY - 2, 64, 5, '#4b5563') + insul(PX - 24, PY - 2) + insul(PX + 26, PY - 2);
  panto += '<path d="M' + (PX - 14) + ' ' + (PY - 6) + ' L' + (PX + 46) + ' 238 L' + (PX + 10) + ' 214" fill="none" stroke="transparent" stroke-width="14" stroke-linejoin="round"/>' +
    line(PX - 14, PY - 6, PX + 46, 238, '#3f4852', 4.2) + line(PX + 46, 238, PX + 10, 214, '#3f4852', 3.2) + line(PX - 8, PY - 6, PX + 42, 240, '#7b8794', 1.4) +
    circ(PX + 46, 238, 3.4, '#9aa4ae', ' stroke="#3f4852" stroke-width="1"') + circ(PX - 14, PY - 6, 4, '#9aa4ae', ' stroke="#3f4852" stroke-width="1"') +
    '<path d="M' + (PX - 4) + ' ' + (PY - 5) + ' q10 -10 20 -6" fill="none" stroke="#c9a227" stroke-width="2.2"/>' +   // emelő légrugó
    rect(PX - 6, 210.5, 32, 4.5, '#2b3138', ' stroke="none" rx="1.5"') + rect(PX - 4, 209.8, 28, 1.6, '#555', ' stroke="none"') + line(PX - 10, 216, PX - 6, 212, '#2b3138', 2) + line(PX + 30, 216, PX + 26, 212, '#2b3138', 2);
  var QX = mir(PX);
  panto += rect(QX - 34, PY - 2, 64, 5, '#4b5563') + insul(QX - 26, PY - 2) + insul(QX + 24, PY - 2) +
    '<path d="M' + (QX + 14) + ' ' + (PY - 6) + ' L' + (QX - 46) + ' ' + (PY - 12) + ' L' + (QX + 8) + ' ' + (PY - 15) + '" fill="none" stroke="transparent" stroke-width="12"/>' +
    line(QX + 14, PY - 6, QX - 46, PY - 12, '#3f4852', 4) + line(QX - 46, PY - 12, QX + 8, PY - 15, '#3f4852', 3) +
    rect(QX - 4, PY - 19.5, 32, 4.5, '#2b3138', ' stroke="none" rx="1.5"') + circ(QX - 46, PY - 12, 3, '#9aa4ae', ' stroke="#3f4852" stroke-width="1"');

  /* 4. Főmegszakító a tetőn, tetővezetékkel és átvezető szigetelővel */
  var MB = 330;
  var brk = rect(MB - 30, PY - 40, 60, 40, 'transparent', ' stroke="none"') + line(PX + 30, PY - 10, QX - 30, PY - 10, '#b06b2c', 2.2) +   // tetővezeték (gyűjtősín)
    insul(420, PY - 1) + insul(580, PY - 1) +
    rect(MB - 26, PY - 6, 52, 5, '#4b5563') + insul(MB - 16, PY - 2) + insul(MB + 16, PY - 2) +
    '<rect x="' + (MB - 22) + '" y="' + (PY - 30) + '" width="44" height="16" rx="7" fill="#d4d9df" stroke="#59636e" stroke-width="1.2"/>' +
    '<rect x="' + (MB - 10) + '" y="' + (PY - 34) + '" width="20" height="24" rx="4" fill="#c9512f" stroke="#7a2c16" stroke-width="1"/>' +
    line(MB - 10, PY - 26, MB + 10, PY - 26, '#7a2c16', 1) + line(MB - 10, PY - 20, MB + 10, PY - 20, '#7a2c16', 1) +
    '<path d="M' + (MB + 40) + ' ' + (PY - 10) + ' v14" stroke="#b06b2c" stroke-width="2.2"/>' +
    rect(MB + 34, PY + 2, 12, 10, '#c9512f', ' stroke="#7a2c16" stroke-width=".8" rx="2"') +
    '<path d="M' + (MB + 40) + ' ' + (PY + 12) + ' V' + (BB - 10) + '" stroke="#b06b2c" stroke-width="2" stroke-dasharray="5 4" opacity=".85"/>';   // a transzformátorhoz vezető kábel

  /* 5. Főtranszformátor a padló alatt, a két forgóváz között */
  var TX0 = 404, TX1 = 596;
  var trafo = rect(TX0, BB + 2, TX1 - TX0, 44, 'url(#vm-trafo)', ' stroke="#262c24" stroke-width="1.4" rx="3"');
  for (var ti = 0; ti < 15; ti++) trafo += rect(TX0 + 8 + ti * 12, BB + 9, 6, 32, '#4b5646', ' stroke="#2c3428" stroke-width=".6"');
  trafo += rect(TX0 + 60, BB + 1, 72, 6, '#2c3428', ' stroke="none"') + circ(TX0 + 20, BB + 24, 0.1, 'none') +
    '<text x="500" y="' + (BB + 30) + '" text-anchor="middle" font-size="10" font-family="sans-serif" font-weight="700" fill="#e7f0dc"' + NS + '>25 kV → ~1,5 kV</text>';
  trafo += rect(470, 300, 60, 18, '#5f6b5a', ' stroke="#262c24" stroke-width="1" rx="3"') +   // olajhűtő a géptérben
    '<path d="M480 318 V' + BB + ' M520 318 V' + BB + '" stroke="#8c9a84" stroke-width="3"/>';

  /* 6. Áramirányítók (vontatási konverterek) a géptérben */
  function cabinet(x) {
    var s = rect(x, 296, 118, 86, '#d7dde4', ' stroke="#59636e" stroke-width="1.2" rx="2"');
    s += rect(x + 6, 302, 50, 74, '#e9edf1', ' stroke="#9aa4ae" stroke-width=".8"') + rect(x + 62, 302, 50, 74, '#e9edf1', ' stroke="#9aa4ae" stroke-width=".8"');
    for (var i = 0; i < 4; i++) s += rect(x + 12, 310 + i * 15, 38, 9, '#3a6ea5', ' stroke="#1f4772" stroke-width=".6" rx="1"');
    s += rect(x + 68, 310, 38, 30, '#2b3138', ' stroke="none" rx="1"') + circ(x + 76, 318, 2, '#47d17a') + circ(x + 84, 318, 2, '#f2c12e');
    s += '<path d="M' + (x + 70) + ' 350 l8 0 l4 -6 l4 12 l4 -6 l8 0" fill="none" stroke="#c8372d" stroke-width="1.6"/>';
    s += '<text x="' + (x + 59) + '" y="378" text-anchor="middle" font-size="8.5" font-family="sans-serif" fill="#3a424b"' + NS + '>IGBT</text>';
    return s;
  }
  var conv = cabinet(250) + cabinet(632);

  /* 7. Hűtés: ventilátortorony és tetőzsalu */
  var cool = rect(538, 296, 86, 86, '#9aa4ae', ' stroke="#59636e" stroke-width="1.2" rx="2"');
  [318, 358].forEach(function (cy) {
    cool += circ(581, cy, 17, '#59636e', ' stroke="#3a424b" stroke-width="1"');
    for (var b = 0; b < 5; b++) { var a = b * 72 * Math.PI / 180; cool += '<path d="M581 ' + cy + ' q' + f(14 * Math.cos(a + 0.6)) + ' ' + f(14 * Math.sin(a + 0.6)) + ' ' + f(15 * Math.cos(a)) + ' ' + f(15 * Math.sin(a)) + '" fill="none" stroke="#c9d0d8" stroke-width="3" stroke-linecap="round"/>'; }
    cool += circ(581, cy, 3.4, '#2b3138');
  });
  for (var rg = 0; rg < 7; rg++) cool += rect(546 + rg * 10, ROOF - 9 - (rg === 3 ? 1 : 0), 7, 4, '#5b6570', ' stroke="none"');   // tetőzsalu
  cool += '<path d="M600 ' + (ROOF - 14) + ' q6 -10 0 -18 q-6 -8 0 -16" fill="none" stroke="#e05a3a" stroke-width="1.4" opacity=".7"/>';   // meleg levegő

  /* 8. Forgóvázak: hosszgerenda, másodlagos (flexicoil) rugók, forgócsap */
  function bogie(c) {
    var s = '<path d="M' + (c - 96) + ' 404 L' + (c - 84) + ' 398 H' + (c + 84) + ' L' + (c + 96) + ' 404 L' + (c + 88) + ' 418 H' + (c + 40) + ' L' + (c + 30) + ' 426 H' + (c - 30) + ' L' + (c - 40) + ' 418 H' + (c - 88) + ' Z" fill="url(#vm-steel)" stroke="#1a1f24" stroke-width="1.2"/>';
    s += coil(c - 32, BB + 1, 399, 12, 6, '#d9a53a', 2.6) + coil(c + 32, BB + 1, 399, 12, 6, '#d9a53a', 2.6);
    s += rect(c - 6, BB, 12, 12, '#2b3138', ' stroke="none"');   // forgócsap / vonórúd
    s += line(c - 20, 410, c + 20, 410, '#1a1f24', 1);
    s += rect(c - 100, 411, 8, 12, '#3a424b', ' stroke="none" rx="2"') + rect(c + 92, 411, 8, 12, '#3a424b', ' stroke="none" rx="2"');   // homokszóró csövek tartója
    s += line(c - 96, 422, c - 104, 446, '#3a424b', 2.2) + line(c + 96, 422, c + 104, 446, '#3a424b', 2.2);
    return s;
  }
  var bog = bogie(BOG[0]) + bogie(BOG[1]);

  /* 9. Vontatómotorok (forgóvázanként kettő, a tengelyek között; oldalról egy blokként látszik) */
  function motor(c) {
    var s = rect(c - 34, 414, 68, 30, '#4f5a68', ' stroke="#262c33" stroke-width="1.2" rx="8"');
    for (var i = 0; i < 6; i++) s += line(c - 26 + i * 10.4, 418, c - 26 + i * 10.4, 440, '#3a434f', 1.2);
    s += rect(c - 10, 440, 20, 6, '#3a434f', ' stroke="none" rx="2"');
    s += rect(c - 8, 418, 16, 8, '#c9512f', ' stroke="none" rx="1.5"');   // kapocsdoboz
    return s;
  }
  var mot = motor(BOG[0]) + motor(BOG[1]);

  /* 10. Kerékpárok: monoblokk kerék nyomkarimával, csapágyházzal */
  function wheel(x) {
    var s = circ(x, WY, WR + 3.5, '#2b3138') + circ(x, WY, WR, 'url(#vm-wheel)', ' stroke="#2b3138" stroke-width="1.4"');
    s += circ(x, WY, WR - 4, 'none', ' stroke="#9aa4ae" stroke-width="1"');
    s += circ(x, WY, 9, '#d6b34a', ' stroke="#6d5a20" stroke-width="1.2"') + circ(x, WY, 4, '#8a7a3a');   // csapágyház (tengelyágy)
    s += rect(x - 6, WY - 18, 12, 8, '#3a424b', ' stroke="none" rx="2"');   // primer rugó helye
    s += coil(x, 404, WY - 10, 8, 4, '#d9a53a', 2);
    return s;
  }
  var wh = WHEELS.map(wheel).join('');

  /* 11. Fékrendszer: kerékre szerelt féktárcsák, féknyergek, légsűrítő, fő légtartályok */
  function disc(x) {
    var s = circ(x, WY, 18, 'none', ' stroke="#b8c0ca" stroke-width="5"') + circ(x, WY, 18, 'none', ' stroke="#7d8792" stroke-width="5" stroke-dasharray="2 3"');
    s += '<path d="M' + f(x + 12) + ' ' + f(WY - 20) + ' a22 22 0 0 1 10 10 l-6 4 a15 15 0 0 0 -8 -8 z" fill="#c8372d" stroke="#6e1d17" stroke-width="1"/>';   // féknyereg
    return s;
  }
  var brake = WHEELS.map(disc).join('');
  brake += rect(366, BB + 6, 34, 14, '#8c96a1', ' stroke="#3a424b" stroke-width="1" rx="7"') + rect(600, BB + 6, 34, 14, '#8c96a1', ' stroke="#3a424b" stroke-width="1" rx="7"');   // fő légtartályok
  brake += rect(430, 340, 54, 42, '#486a8f', ' stroke="#22364d" stroke-width="1.2" rx="3"') + circ(446, 356, 9, '#2f4a68', ' stroke="#9fb6cf" stroke-width="1"') + rect(462, 348, 16, 28, '#5d80a6', ' stroke="#22364d" stroke-width=".8"') +
    '<text x="457" y="378" text-anchor="middle" font-size="8" font-family="sans-serif" fill="#e6eef7"' + NS + '>kompr.</text>';
  brake += '<path d="M88 418 q-6 8 -2 16 M912 418 q6 8 2 16" fill="none" stroke="#c8372d" stroke-width="3" stroke-linecap="round"/>';   // fővezeték-tömlők

  /* 12. Biztonsági berendezés: ETCS-antenna, baliz a vágányban, kijelző a vezetőállásban */
  var safe = line(136, BB + 30, 136, 438, '#3a424b', 3) + rect(122, 438, 34, 7, '#f2c12e', ' stroke="#6d5a20" stroke-width="1" rx="2"') +
    rect(150, RAIL + 2, 40, 7, '#f2d43a', ' stroke="#8a7a20" stroke-width="1" rx="1"') + '<text x="170" y="' + (RAIL + 22) + '" text-anchor="middle" font-size="9" font-family="sans-serif" fill="#5a4e1a"' + NS + '>baliz</text>' +
    rect(158, 306, 16, 11, '#0f1a24', ' stroke="#47d17a" stroke-width="1" rx="1.5"') + line(161, 314, 171, 309, '#47d17a', 1.4) +
    rect(mir(136) - 17, 438, 34, 7, '#f2c12e', ' stroke="#6d5a20" stroke-width="1" rx="2"') + line(mir(136), BB + 30, mir(136), 438, '#3a424b', 3);

  /* 13. Ütközők és vonókészülék */
  function buffers(sgn) {
    var x0 = sgn > 0 ? 84 : 916, d = sgn > 0 ? -1 : 1, s = '';
    s += rect(sgn > 0 ? 56 : 916, 386, 28, 54, 'transparent', ' stroke="none"');
    s += rect(Math.min(x0, x0 + d * 16), 395, 16, 20, '#3a424b', ' stroke="#1a1f24" stroke-width="1"');
    s += '<ellipse cx="' + f(x0 + d * 19) + '" cy="405" rx="4" ry="15" fill="#9aa4ae" stroke="#3a424b" stroke-width="1.2"/>';
    s += '<path d="M' + f(x0) + ' 414 h' + (d * 12) + ' q' + (d * 6) + ' 0 ' + (d * 6) + ' 6 v4 h' + (-d * 6) + '" fill="none" stroke="#1a1f24" stroke-width="3"/>';   // vonóhorog
    s += '<path d="M' + f(x0 + d * 18) + ' 420 q' + (d * 4) + ' 10 ' + (d * 2) + ' 16" fill="none" stroke="#59636e" stroke-width="2.4"/>';   // csavarkapocs
    return s;
  }
  var buf = buffers(1) + buffers(-1);

  STUDIE.addModel({
    id: 'villanymozdony',
    title: 'Villamos mozdony',
    icon: '🚆',
    color: '#2459a6',
    category: 'Közlekedés',
    keywords: 'villamos mozdony villanymozdony vasút vonat áramszedő pantográf felsővezeték munkavezeték 25 kV 50 Hz főmegszakító vákuummegszakító transzformátor áramirányító inverter IGBT GTO konverter egyenáramú köregyenirányító vontatómotor aszinkronmotor forgóváz kerékpár nyomkarima kúpos futófelület féktárcsa légfék fővezeték rekuperatív fék villamos fék vezetőállás éberségi berendezés ETCS baliz EVM vonatbefolyásolás ütköző vonókészülék Kandó Kálmán fázisváltó V40 V43 Szili Taurus Vectron',
    summary: 'A felsővezetékből vett 25 000 voltos váltakozó áramot a transzformátor letranszformálja, az áramirányító a motoroknak megfelelő frekvenciájúvá alakítja, és négy vontatómotor több ezer kilowattal húzza a vonatot. Fékezéskor a motorok generátorként vissza is táplálnak.',
    scale: 'kb. 19 m × 3 m × 4,3 m, 85–90 t, 5–6,4 MW',
    viewBox: '0 52 1000 440',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A villamos mozdony **nem visz magával üzemanyagot**: az energiát menet közben a sín fölött kifeszített **felsővezetékből** kapja, az **áramszedőn** keresztül. Magyarországon a fővonalakon **25 000 volt, 50 Hz** a feszültség, ugyanannyi a frekvencia, mint otthon a konnektorban, csak a feszültség százszoros.\n\nAz áram útja: **áramszedő → főmegszakító → transzformátor** (lecsökkenti a feszültséget) **→ áramirányító** (változtatható frekvenciájú áramot állít elő) **→ vontatómotorok → fogaskerekek → kerekek**. Az áramkör a kerekeken és a sínen át záródik.\n\nA mozdony két **forgóvázon** áll, mindegyikben két hajtott **kerékpár**. Mivel acél kerék gördül acél sínen, a tapadás kicsi, ezért kell a mozdony nagy tömege. A villamos vontatás magyar óriása **Kandó Kálmán**: az ő ötlete volt, hogy a vasút közvetlenül a közcélú hálózat **50 Hz-es** áramát használja.',
    parts: [
      {
        id: 'aramszedo', z: 8, name: 'Áramszedők (pantográfok)', svg: panto, explode: [0, -80], badge: [PX + 52, 226], en: 'pantograph (single-arm), carbon contact strip',
        terms: ['villamosmernoki/effektiv-ertek'],
        what: 'A tetőn ülő, **csuklós kar**, amely felemelkedve hozzásimul a felsővezetékhez, és onnan veszi át az áramot. A rajzon a bal oldali fel van emelve, a jobb oldali le van eresztve. Két áramszedő van, de menet közben általában csak az egyik dolgozik, a menetiránynak megfelelően a hátsó.',
        madeOf: 'Acél- vagy alumínium csövekből készült **egykaros** csuklós szerkezet. A tetején az **áramszedőfej** van, rajta **szénből** készült csúszóbetétekkel: a szén jól vezet, kenőanyagként is működik, és kíméli a rézvezetéket. Porcelán vagy műgyanta **szigetelőkön** áll, egy **légrugó** vagy rugó emeli fel.',
        how: 'A csuklókat és karokat precízen hegesztik és szerelik, majd beállítják az **emelőerőt**: túl kicsi erőnél a fej elugrik a vezetéktől és szikrázik, túl nagynál kopik a vezeték. A szénbetéteket préselt grafitból, néha fémmel dúsítva készítik, és rendszeresen cserélik.',
        uni: 'A dinamikus kölcsönhatás áramszedő és felsővezeték között egy **csatolt rezgőrendszer**: a vezeték hullámterjedési sebessége `c = √(T/m′)` (T a húzóerő, m′ a folyóméter-tömeg) határozza meg a sebességkorlátot; ennek kb. 70%-a fölött az áramszedő előtt torlódó hullám miatt nő az ívelés. Az átlagos érintkezési erő tipikusan kb. 70–120 N, sebességfüggően szabályozva. Az ívelés (elválás) aránya a minőség fő mutatója. A munkavezetéket cikcakkban (**cikkcakk-elrendezés**) vezetik, hogy a szénbetét egyenletesen kopjon.',
        fact: 'A felsővezeték nem egyenesen fut a sín fölött, hanem enyhén cikcakkban: így a szénbetét teljes szélessége egyenletesen kopik, és nem vájódik bele egy horony.'
      },
      {
        id: 'fomegszakito', z: 8, name: 'Főmegszakító és tetővezeték', svg: brk, explode: [0, -96], badge: [MB, PY - 44], en: 'main circuit breaker (vacuum), roof busbar, roof bushing',
        terms: ['villamosmernoki/zarlati-aram', 'villamosmernoki/kismegszakito'],
        what: 'A mozdony **főkapcsolója**: összeköti vagy elválasztja az áramszedőt a mozdony többi részétől. Zárlat vagy túlterhelés esetén **ezredmásodpercek alatt** lekapcsol, és így megvédi a berendezéseket. Fázishatárokon és hibák esetén is ezt nyitják. A tetőn futó vastag réz **gyűjtősín** köti össze a két áramszedőt a megszakítóval, onnan egy szigetelt átvezetésen jut le az áram a transzformátorhoz.',
        madeOf: 'A modern főmegszakító **vákuummegszakító**: egy légmentesre szivattyúzott kerámiacsőben két érintkező van; vákuumban a szétnyitáskor keletkező ív nagyon gyorsan kialszik. Porcelán vagy szilikon **szigetelők** tartják, a rúdjait sűrített levegő vagy elektromágnes mozgatja.',
        how: 'A vákuumkamrát tisztatéri körülmények között forrasztják össze, majd kiszivattyúzzák és lezárják. A szigetelőket kerámiából égetik vagy szilikongumiból öntik, majd nagyfeszültségű próbával ellenőrzik.',
        uni: 'Váltakozó áramú hálózaton a megszakító az áram **természetes nullátmeneténél** oltja ki az ívet; a vákuumban az ív után a szigetelőképesség mikroszekundumok alatt helyreáll (a visszatérő feszültséget bírnia kell). A tipikus mozdonyi vákuum-főmegszakító névleges árama több száz amper, a zárlati megszakítóképessége néhány kA nagyságrendű. Védelmi funkciói: túláram, földzárlat, transzformátor-differenciálvédelem.',
        fact: 'Két különböző betáplálású szakasz határán, a fázishatárokon a mozdonyvezető (vagy egy automatika) kikapcsolja a főmegszakítót, és a mozdony lendületből gurul át a feszültségmentes szakaszon.'
      },
      {
        id: 'transzformator', z: 6, name: 'Főtranszformátor', svg: trafo, explode: [0, -14], badge: [TX1 - 14, BB + 38], en: 'main traction transformer (oil-cooled)',
        terms: ['villamosmernoki/transzformator', 'fizika-bsc/faraday-indukcio'],
        what: 'A mozdony legnehezebb alkatrésze. A felsővezeték **25 000 voltos** feszültségét olyan értékre (kb. 1–2 ezer voltra) csökkenti, amellyel az áramirányítók biztonságosan dolgozni tudnak. A legtöbb modern mozdonyon a **padló alatt**, a két forgóváz között lóg, hogy a súlypont alacsony legyen.',
        madeOf: 'Vékony, egymástól szigetelt **szilíciumacél lemezekből** rakott vasmag, rajta **réztekercsek**. Az egész egy acéltartályban, **hűtő- és szigetelőolajban** ül; az olajat szivattyú keringeti egy hűtőn át (a rajzon a géptérben lévő kis egység).',
        how: 'A lemezeket kivágják és egymásra rétegezik (ez csökkenti az örvényáramokat), a tekercseket szigetelt rézvezetékből tekercselik fel, majd a kész aktív részt vákuumban kiszárítják és olajjal töltik fel. Végül nagyfeszültségű és hőpróbát végeznek rajta.',
        uni: 'Az ideális transzformátorra `U₁/U₂ = N₁/N₂`, `I₁/I₂ ≈ N₂/N₁`. A mozdonyi transzformátornak több szekunder tekercse van (vontatási és segédüzemi körök), és szándékosan **nagy szórási induktivitással** készül, mert ez a négynegyedes áramirányító bemeneti fojtójaként is szolgál. A vasmag keresztmetszetét a transzformátor-egyenlet szabja meg: `U = 4,44·f·N·B_max·A`. Adott feszültségnél és indukciónál a nagyobb frekvencia kisebb `N·A` szorzatot, vagyis kisebb vasmagot enged meg: ezért az 50 Hz-es mozdonyok transzformátora könnyebb lehet, mint a 16,7 Hz-es hálózatokon futó mozdonyoké.',
        fact: 'Az 50 Hz-es rendszer egyik előnye éppen a transzformátorban rejlik: azonos teljesítményhez kisebb vasmag elég, mint a német és osztrák vasutak 16,7 Hz-es mozdonyain.'
      },
      {
        id: 'aramiranyito', z: 5, name: 'Áramirányítók (vontatási konverterek)', svg: conv, explode: [0, -64], badge: [309, 300], en: 'traction converter (4QS rectifier, DC link, IGBT inverter)', link: 'villanymotor',
        terms: ['msc-teljesitmenyelektronika/igbt', 'msc-teljesitmenyelektronika/haromfazisu-inverter', 'e-mobilitas/pwm'],
        what: 'A mozdony **„agyának” izmai**: a transzformátorból érkező váltakozó áramot először **egyenárammá** alakítják, majd ebből olyan **háromfázisú** áramot állítanak elő, amelynek a frekvenciáját és a feszültségét szabadon lehet változtatni. Lassan induláskor kis frekvenciát adnak, nagy sebességnél nagyot: így a motorok fordulatszámát és erejét finoman lehet szabályozni.',
        madeOf: 'Nagy teljesítményű félvezető kapcsolókból (**IGBT**-modulokból), **kondenzátorokból** (egyenáramú köztes kör), fojtókból és vezérlőelektronikából. A félvezetők sok hőt termelnek, ezért vízzel vagy olajjal hűtött hűtőlapokon ülnek.',
        how: 'Az IGBT-modulokat tisztatérben gyártják: a szilíciumchipeket kerámialapra forrasztják, bekötik, és műanyag házba zárják. A konverterszekrényt szerelősoron rakják össze, majd terhelés alatt, próbapadon tesztelik.',
        uni: 'A tipikus felépítés: **négynegyedes áramirányító** (4QS, PWM-egyenirányító) → feszültség-közbensőkör (néhány kV egyenfeszültség) → **B6 inverter** IGBT-kkel → aszinkron motorok. A 4QS a hálózatból közel **szinuszos áramot** vesz fel, cos φ ≈ 1 teljesítménytényezővel, és képes visszatáplálni (rekuperáció). A köztes körben egy 2f (100 Hz) rezonáns szűrőkör szűri a lüktetést. A vezérlés **mezőorientált** vagy közvetlen nyomatékszabályozás (DTC). A félvezetők fejlődése: diódás/tirisztoros egyenirányítás (pl. V43) → GTO → IGBT (1990-es évektől).',
        fact: 'Egy modern mozdony áramirányítója indításkor néhány hertzes, teljes sebességnél pedig már több mint százhertzes áramot is adhat a motoroknak.'
      },
      {
        id: 'hutes', z: 5, name: 'Hűtőberendezés (ventilátorok)', svg: cool, explode: [0, -74], badge: [624, 300], en: 'cooling tower, traction motor blowers, roof louvres',
        what: 'A mozdony nagy teljesítményű berendezései (transzformátor-olaj, áramirányítók, motorok) rengeteg hőt termelnek. Erős **ventilátorok** szívják be a levegőt az oldalfalakon vagy a tetőn lévő zsalukon át, és hűtőradiátorokon fújják át. A vontatómotorokat külön légcsatornákon hűtik.',
        madeOf: 'Alumínium **hűtőradiátorok** (a víz-glikol és az olaj számára), elektromos motorral hajtott **axiális ventilátorok**, levegőszűrők és légcsatornák.',
        how: 'A radiátorokat vékony alumíniumlamellákból és csövekből forrasztják össze; a ventilátorlapátokat fröccsöntik vagy alumíniumból öntik, és kiegyensúlyozzák, hogy ne rezegjenek.',
        uni: 'A hűtőteljesítmény igénye a vontatási teljesítmény néhány százaléka (a hatásfok-veszteség hővé alakul): 6 MW-nál és kb. 95%-os láncon belüli veszteségeknél is több száz kW hőt kell elvinni. A hőátadás `Q̇ = k·A·ΔT`; a ventilátorok fordulatszámát a hőmérséklet szerint szabályozzák, hogy csökkentsék a zajt és a segédüzemi energiaigényt.',
        fact: 'Álló, de bekapcsolt mozdony mellett a hangos zúgás többnyire a hűtőventilátoroktól és a légsűrítőtől származik, nem a motoroktól.'
      },
      {
        id: 'szekreny', z: 1, name: 'Mozdonyszekrény és alváz', svg: body, explode: [0, -44], badge: [400, 336], en: 'carbody, underframe, headstock',
        terms: ['mechanika/feszultseg', 'mechanika/biztonsagi-tenyezo'],
        what: 'A mozdony **„háza”**: magában foglalja a vezetőállásokat és a gépteret, a tetején hordozza az áramszedőket. Az erős **alváz** viszi át a húzó- és ütközőerőket a vonat felé, és erre támaszkodik minden berendezés. Elöl ütközéskor energiaelnyelő zónák és **akadályelhárító** véd. A sárga homlokfelület és a fényszórók a láthatóságot javítják.',
        madeOf: 'Hegesztett **acél** szerkezet (gyakran nagyszilárdságú acélból), a homlokrészeken üvegszálas műanyag burkolat. A szekrény oldalán zsaluk, ajtók és szerelőnyílások vannak.',
        how: 'Az alvázat és az oldalfalakat nagy hegesztőkészülékekben, gyakran **hegesztőrobotokkal** állítják össze, majd fényezik. A berendezéseket felülről, a levehető tetőn keresztül emelik be a géptérbe.',
        uni: 'A szekrénynek szabványos **hosszirányú terhelést** kell kibírnia maradó alakváltozás nélkül (az ütközőknél és a vonókészüléknél egyaránt több száz kN, a hazai és európai előírások szerint jellemzően 2000 kN nagyságrendű nyomóerő), és ütközéskor szabályozottan kell energiát elnyelnie (EN 15227). A szerkezet méretezése végeselemes feszültség- és kifáradásvizsgálattal történik.',
        fact: 'Egy modern villamos mozdony tömege kb. 85–90 tonna: ez a nagy tömeg kell ahhoz, hogy az acél kerekek ne csússzanak meg az acél sínen, amikor a mozdony nehéz vonatot indít.'
      },
      {
        id: 'vezetoallas', z: 6, name: 'Vezetőállások', svg: cabs, explode: [0, -44], badge: [182, 312], en: 'driver’s cab (two cabs, one at each end)',
        what: 'A mozdonyvezető **munkahelye**: mindkét végén van egy, így a mozdonynak nem kell megfordulnia. Innen kezelik a **menetkapcsolót** (gyorsítás), a **fékszelepet**, a kürtöt, a világítást, és itt látszanak a kijelzők: sebesség, áramszedő állapota, fékek nyomása, a biztonsági rendszer jelzései.',
        madeOf: 'Megerősített, **ütésálló többrétegű** szélvédő üveg (fűtött, hogy ne párásodjon és ne jegesedjen), hő- és hangszigetelt fülke, klímaberendezés, rugózott ülés, vezetőpult kijelzőkkel.',
        how: 'A vezetőállás vázát a szekrénnyel együtt hegesztik, a pultot és a kábelezést előre szerelt egységként építik be. A szélvédőt madárütés- és kőfelverés-próbával ellenőrzik.',
        uni: 'A vezetőállás ergonómiája szabványosított (pl. a pult elrendezése, a látómező és a kijelzők, EN 16186). A fővonali kocsikon a vezetőállás **ütközési túlélési tere** és a homlok energiaelnyelő zónája is előírt (EN 15227). A kezelőfelület a **TCMS** (vonatvezérlő és -felügyeleti rendszer) része, amely a mozdony összes rendszerét buszhálózaton (pl. MVB, Ethernet) köti össze.',
        fact: 'A mozdony szélvédőjének ki kell bírnia egy nagy sebességgel nekicsapódó madarat vagy követ is; ezért vastag, rétegelt és fűtött.'
      },
      {
        id: 'forgovaz', z: 3, name: 'Forgóvázak', svg: bog, explode: [0, 6], badge: [BOG[1] + 96, 396], en: 'bogie (frame, secondary flexicoil suspension, traction link)',
        terms: ['mechanika/szabad-rezges', 'mechanika/csillapitas'],
        what: 'A mozdony két **„kocsija”**, amelyeken a szekrény nyugszik. Elfordulni tudnak a szekrény alatt, így a hosszú mozdony is bemegy az ívekbe. Mindegyikben **két hajtott kerékpár** van, ezért nevezik ezt a típust **Bo’Bo’** mozdonynak. Két rugózási fokozatuk van: a kerekek és a keret között (primer), és a keret és a szekrény között (szekunder, a rajzon a sárga rugók).',
        madeOf: 'Hegesztett **acél** keret, **csavarrugók** és hidraulikus **lengéscsillapítók**, gumielemek, vonórudak, amelyek a húzóerőt a forgóvázról a szekrényre adják át.',
        how: 'A keretet acéllemezekből hegesztik össze, majd feszültségmentesítő hőkezelés után megmunkálják a csatlakozó felületeit. Kifáradásra próbapadon terhelik, több millió terhelési ciklussal.',
        uni: 'A forgóváz feladata a **vezetés** (a kerékpárt az ívbe terelni) és a **stabilitás** (egyenesben ne kezdjen kígyózni). A kúpos futófelületű kerékpár önmagában hullámzó mozgást végez (Klingel-mozgás, hullámhossza `L ≈ 2π·√(r₀·s/γ)`, r₀ a kerékrádiusz, s a fél nyomtávköz, γ a kúposság); egy kritikus sebesség felett ez **instabillá** válik (hunting). A rugózás és a csillapítás (pl. kígyózás elleni csillapítók) ezt a sebességet az üzemi sebesség fölé tolja.',
        fact: 'A „Bo’Bo’” jelölés azt jelenti: két forgóváz, mindegyikben két, egyenként hajtott tengely. A „B” két hajtott tengelyt jelöl, az „o” azt, hogy mindegyiket külön motor hajtja, a vessző (’) pedig azt, hogy forgóvázban vannak.'
      },
      {
        id: 'vontatomotor', z: 4, name: 'Vontatómotorok', svg: mot, explode: [0, 18], badge: [BOG[0], 432], en: 'traction motors (3-phase asynchronous), gearbox', link: 'villanymotor',
        terms: ['villamosmernoki/aszinkron-motor', 'villamosmernoki/forgo-mezo', 'e-mobilitas/rekuperacio'],
        what: 'Ezek a motorok **hajtják a kerekeket**: tengelyenként egy, összesen négy. Egy-egy motor teljesítménye 1,5 MW körüli, ami több mint tíz erős személyautóénak felel meg. A motor egy **fogaskerék-áttételen** át forgatja a kerékpárt. Fékezéskor a motorok **generátorként** működnek: a vonat mozgási energiáját áramma alakítják, amit a mozdony visszatáplál a felsővezetékbe.',
        madeOf: 'Háromfázisú **aszinkron** (kalickás) motorok: lemezelt vasmagú állórész réztekercsekkel, forgórészükben réz- vagy alumíniumrudak. Erős öntött vagy hegesztett ház, nagy teherbírású csapágyak, edzett acél fogaskerekek.',
        how: 'Az állórész lemezeit kivágják és összepréselik, a tekercseket behúzzák és vákuumban műgyantával itatják át (a rezgés és a nedvesség ellen). A kész motort próbapadon terhelik, majd a fogaskerékházzal együtt építik be a forgóvázba.',
        uni: 'Az aszinkron motor szinkron fordulatszáma `n_s = 60·f/p`, a forgórész a szlippel (`s = (n_s − n)/n_s`) lemarad. Az inverter a frekvenciát (ezzel a fordulatszámot) és a feszültséget együtt változtatja (`U/f ≈ állandó` az alapfordulatszámig, felette **mezőgyengítés**). A vonóerő határa a **tapadás**: `F_max = μ·m·g`, ahol száraz sínen μ ≈ 0,3 körül, nedves, leveles sínen jóval kisebb; ezért a vezérlés **kerékcsúszás-védelmet** is alkalmaz. A kalickás motor nagy előnye a kommutátoros egyenáramú motorhoz képest: nincs kefe és kommutátor, kevesebb a karbantartás, és könnyebb.',
        fact: 'Kandó Kálmán már az 1900-as évek elején háromfázisú aszinkronmotorokkal hajtotta mozdonyait. Ugyanez a motortípus száz évvel később, a modern félvezetős inverterekkel lett általános a vasúton.'
      },
      {
        id: 'kerekpar', z: 7, name: 'Kerékpárok', svg: wh, explode: [0, 26], badge: [WHEELS[3] + 30, WY + 18], en: 'wheelsets (monobloc wheels, axle, axle boxes)',
        terms: ['mechanika/surlodas', 'fizika-bsc/tehetetlensegi-nyomatek'],
        what: 'Két kerék és egy közös tengely **egy darabban**: a két kerék nem tud egymástól függetlenül forogni. A kerekek futófelülete enyhén **kúpos**, a belső szélükön pedig egy perem, a **nyomkarima** van. A kúp miatt a kerékpár az ívben magától a jó irányba tolódik, a karima pedig vészhelyzetben megakadályozza, hogy leessen a sínről.',
        madeOf: '**Kovácsolt és edzett acél** kerekek (monoblokk kerék) és tengely. A tengelyvégeken a **csapágyházakban** görgős csapágyak vannak, ezeken keresztül nyugszik a forgóváz a kerékpáron. Egy új mozdonykerék átmérője kb. 1,1–1,25 m.',
        how: 'A kereket izzó acéltömbből kovácsolják és hengerlik, majd hőkezelik, hogy a futófelület kemény, a tárcsa szívós legyen. A kerekeket **zsugorkötéssel** vagy hidraulikus préseléssel húzzák a tengelyre. A futófelületet időnként **esztergálják**, hogy visszakapja a pontos profilját.',
        uni: 'A kerék–sín kapcsolat egy néhány cm²-es **érintkezési ellipszis**, ahol a Hertz-féle nyomás több száz MPa, akár 1000 MPa fölött is lehet. A vonóerőt ebben a kis felületben a **kúszás** (mikrocsúszás) viszi át; a Kalker-elmélet írja le a kúszás és az érintőleges erő kapcsolatát. A kúpos profil miatt a két kerék gördülési sugara a kitérés függvényében változik: ez adja a **önkormányzást** és az ívben a sugárirányú beállást.',
        fact: 'A vasúti kerék nem a karimájával „fut” a sínen: rendes esetben a karima hozzá sem ér a sínhez, csak szűk ívekben és kitérőkben.'
      },
      {
        id: 'fek', z: 9, name: 'Fékrendszer', svg: brake, explode: [0, 26], badge: [457, 330], en: 'brake system (wheel-mounted disc brakes, compressor, main reservoirs, brake pipe), regenerative brake',
        lesson: 'autoszereles/fekrendszer', terms: ['e-mobilitas/rekuperacio', 'mechanika/surlodas'],
        what: 'A mozdonynak **kétféle** fékje van. Normál fékezéskor a **villamos fék** dolgozik: a motorok generátorként lassítanak, és áramot táplálnak vissza a hálózatba. Kis sebességnél, vészfékezéskor és álló helyzetben a **légfék**: a **légsűrítő** (kompresszor) nyomja tele a légtartályokat, és a sűrített levegő a **féknyergeken** át a kerekekre szerelt **féktárcsákhoz** szorítja a fékbetéteket. A vonat kocsijainak fékjeit a végeken látható tömlőkön át a **fővezeték** vezérli.',
        madeOf: 'Acél vagy öntöttvas **féktárcsák**, kompozit fékbetétek, féknyergek fékhengerekkel, a géptérben elektromos motoros **légsűrítő**, alul acél **légtartályok**, csövek, szelepek.',
        how: 'A féktárcsákat öntik és megmunkálják, a betéteket fémpor, gyanta és rostok keverékéből préselik és sütik. A fékrendszer szelepeit és nyomását minden indulás előtt **fékpróbával** ellenőrzik.',
        uni: 'A vonat légfékje **önműködő**: a fővezetékben üzemben kb. 5 bar a nyomás; ha csökken (pl. a vonat szétszakad vagy vészfékeznek), a kocsik fékszelepei a saját tartályaikból befékeznek. Ez a hibabiztos (fail-safe) elv. A villamos fék teljesítménye a vontatáséval összemérhető (MW-os nagyságrend); a visszatáplált energia a pályán haladó más vonatok energiaigényét fedezi, csökkentve a hálózati fogyasztást.',
        fact: 'A légfék alapelve, hogy a nyomás csökkenése fékez: ezért egy szétszakadó vonat magától megáll. George Westinghouse 1869-ben szabadalmaztatta a vasúti légféket.'
      },
      {
        id: 'biztonsagi', z: 9, name: 'Biztonsági berendezések (ETCS, éberség)', svg: safe, explode: [0, 30], badge: [100, 442], en: 'train protection (ETCS onboard, balise antenna, DMI), vigilance device',
        terms: ['msc-beagyazott/funkcionalis-biztonsag', 'msc-beagyazott/watchdog'],
        what: 'Ezek a berendezések vigyáznak arra, hogy a vonat **ne haladjon túl gyorsan**, és **ne menjen be tilos jelzésre**. A mozdony alá szerelt **antenna** a vágányba épített **balizokból** (sárga dobozok) és a pálya menti jelzőkből kap információt; a vezetőállás kijelzője mutatja a megengedett sebességet. Ha a mozdonyvezető nem reagál, a rendszer **kényszerfékezést** ad. Az **éberségi berendezés** rendszeresen jelzést kér a mozdonyvezetőtől (gomb vagy pedál); ha elmarad, megállítja a vonatot.',
        madeOf: 'Fedélzeti számítógép (Magyarországon a régebbi **EVM** és az európai **ETCS** rendszer), antennák, kijelző (DMI), sebességmérő érzékelők a kerékpárokon, éberségi gomb és pedál.',
        how: 'A biztonsági szoftvert és hardvert a legszigorúbb biztonsági szinten (SIL 4) fejlesztik és tanúsítják: két független csatorna számol párhuzamosan, és csak egyező eredmény esetén engedélyeznek. A balizokat a vágány aljai közé csavarozzák, és programozzák.',
        uni: 'Az **ETCS** (European Train Control System) az egységes európai vonatbefolyásoló rendszer. **L1** szinten a mozgási engedélyt kapcsolt balizok adják, **L2** szinten GSM-R/rádión érkezik a rádióblokk-központtól (RBC); a fedélzeti egység a jármű fékmodellje alapján **fékgörbét** számol, és túllépéskor beavatkozik. A biztonságkritikus rendszerek fejlesztését az EN 50126/50128/50129 szabványok írják elő; a hibabiztos működés elve: bármilyen hiba a **biztonságos állapot** (fékezés) felé vezessen.',
        fact: 'A baliz a vágányban fekvő, áram nélküli kis doboz: az elhaladó mozdony antennája rádióhullámmal „felébreszti”, és ő ettől az energiától válaszol a tárolt üzenettel.'
      },
      {
        id: 'utkozo', z: 9, name: 'Ütközők és vonókészülék', svg: buf, explode: [0, -30], badge: [58, 382], en: 'buffers, draw hook, screw coupling, brake hoses',
        what: 'A mozdony két végén a két **ütköző** fogja fel a nyomóerőt, amikor a kocsik összetolódnak; a középen lévő **vonóhorog** és a **csavarkapocs** pedig a húzóerőt adja át a vonatnak. A mozdonyt a kocsikhoz kézzel kapcsolják: a csavarkapcsot a horogra akasztják, és meghúzzák, hogy az ütközők szorosan összefeküdjenek.',
        madeOf: 'Kovácsolt és öntött **acél**; az ütközők belsejében erős **rugók** vagy gumi- és hidraulikus elemek nyelik el a lökéseket. A vonókészülék rugózott vonórúdon keresztül kapcsolódik az alvázhoz.',
        how: 'Az ütközőházakat öntik vagy hegesztik, a tányérokat kovácsolják és megmunkálják; a rugóelemeket próbapadon ellenőrzik. A vonóhorgokat kovácsolják, és szakítópróbának vetik alá.',
        uni: 'A csavarkapcsos vonókészülék (UIC-szabvány) húzóerő-határa kb. 850 kN szakítóerő körül van, ezért a nehéz tehervonatok tömegét ez is korlátozza; az ütközők energiaelnyelése kategóriánként előírt (pl. néhány tíz kJ ütközőnként). Az automatikus kapcsolás (**DAC**, digitális automatikus kapcsolókészülék) európai bevezetése a tehervonatoknál ezt a kézi munkát és a korlátot váltaná ki.',
        fact: 'Európában a teherkocsik nagy részét ma is kézzel kapcsolják össze: a tolatóknak a két kocsi közé kell lépniük. Ezért fejlesztik az automatikus kapcsolókészüléket.'
      }
    ],
    uni: {
      text: 'A modern villamos mozdony egy **mozgó teljesítményelektronikai alállomás**. **Energiaút:** 25 kV 50 Hz → főtranszformátor (szekunder kb. 1–2 kV) → **4QS** PWM-egyenirányító (`cos φ ≈ 1`, visszatáplálásra is képes) → egyenáramú közbensőkör (néhány kV) → IGBT **B6-inverter** → háromfázisú **aszinkron vontatómotorok** → hajtómű → kerékpár. **Vonóerő-határ:** `F ≤ μ·m·g`; 88 t és μ = 0,3 esetén kb. 260 kN, ami a jellemző indítási vonóerővel egyezik. A **teljesítményhatár** `P = F·v`: 6,4 MW-tal 100 km/h felett már a teljesítmény, alatta a tapadás korlátoz (vonóerő–sebesség jelleggörbe). **Menetellenállás:** a Davis-képlet szerint `R = A + B·v + C·v²`; nagy sebességen a légellenállás dominál. **Villamos fék:** a motorok generátoros üzemben az inverteren és a 4QS-en át visszatáplálnak; a visszatáplált energia a hálózatban más fogyasztókhoz jut. **Történet és hálózat:** a Kandó-féle 50 Hz-es rendszer lényege, hogy a vasút közvetlenül a közcélú hálózatról, frekvenciaváltás nélkül táplálható; Kandó ezt 1930-as évekbeli MÁV-mozdonyain forgó **fázisváltóval** oldotta meg, ma a félvezetős áramirányítók végzik ugyanezt.',
      terms: ['villamosmernoki/transzformator', 'villamosmernoki/aszinkron-motor', 'villamosmernoki/forgo-mezo', 'villamosmernoki/teljesitmenytenyezo', 'msc-teljesitmenyelektronika/igbt', 'msc-teljesitmenyelektronika/haromfazisu-inverter', 'e-mobilitas/rekuperacio', 'e-mobilitas/menetellenallas']
    },
    steps: [
      { icon: '⬆️', title: '1. Áramszedő fel', text: 'A mozdonyvezető bekapcsolja a mozdonyt: a légrugó felemeli a hátsó **áramszedőt**, és az hozzáér a 25 kV-os munkavezetékhez.', parts: ['aramszedo', 'vezetoallas'] },
      { icon: '🔌', title: '2. Főmegszakító be', text: 'A **főmegszakító** zár, a tetővezetéken át a feszültség a **transzformátorhoz** jut. Az áramkör a kerekeken és a sínen keresztül záródik.', parts: ['fomegszakito', 'transzformator'] },
      { icon: '🌀', title: '3. Hűtés és légsűrítés', text: 'Elindulnak a **ventilátorok**, a **légsűrítő** feltölti a légtartályokat. Fékpróba: a fővezeték nyomása rendben van.', parts: ['hutes', 'fek'] },
      { icon: '🛡️', title: '4. Biztonsági rendszer kész', text: 'A **vonatbefolyásoló** rendszer betölti a vonat adatait; a kijelzőn megjelenik a megengedett sebesség. Az **éberségi berendezés** bekapcsol.', parts: ['biztonsagi', 'vezetoallas'] },
      { icon: '⚡', title: '5. Indítás', text: 'A menetkapcsolóra az **áramirányítók** kis frekvenciájú, kis feszültségű áramot adnak a **vontatómotoroknak**: a nyomaték nagy, a kerekek lassan, csúszás nélkül indulnak.', parts: ['aramiranyito', 'vontatomotor', 'kerekpar'] },
      { icon: '🚄', title: '6. Gyorsítás', text: 'A frekvencia és a feszültség nő, a vonat gyorsul. A húzóerő a **forgóvázon** és a szekrényen át a **vonókészülékhez**, onnan a kocsikhoz jut.', parts: ['forgovaz', 'szekreny', 'utkozo'] },
      { icon: '🔁', title: '7. Villamos fékezés', text: 'Lassításkor a motorok **generátorként** dolgoznak: az áramirányító és a transzformátor visszatáplálja az energiát a felsővezetékbe.', parts: ['vontatomotor', 'aramiranyito', 'transzformator', 'aramszedo'] },
      { icon: '🛑', title: '8. Megállás', text: 'Kis sebességnél a **légfék** veszi át a munkát: a féknyergek a **féktárcsákhoz** szorítják a betéteket, és a vonat megáll.', parts: ['fek', 'kerekpar'] }
    ],
    history: [
      { year: '1879', text: 'Werner von **Siemens** a berlini ipari kiállításon bemutatja az első gyakorlatban működő villamos vasutat: egy kis mozdony harmadik sínből kapta az áramot, és három kocsit húzott.' },
      { year: '1902', text: 'Az olasz **Valtellina-vasúton** megindul a nagyfeszültségű háromfázisú villamos vontatás **Kandó Kálmán** tervei alapján, a budapesti **Ganz** gyár berendezéseivel (3000 V, 15 Hz). Ez Európa első villamosított fővonala.' },
      { year: '1903', text: 'A berlini Marienfelde–Zossen próbapályán háromfázisú villamos motorkocsi több mint **210 km/h**-val száguld: évtizedekig ez a sínen elért leggyorsabb sebesség.' },
      { year: '1923', text: 'Elkészül Kandó **fázisváltós** próbamozdonya: a közcélú hálózat 50 Hz-es egyfázisú áramát egy forgó fázisváltó gép a mozdonyon háromfázisúvá alakítja.' },
      { year: '1932', text: 'Megindul a **Budapest–Hegyeshalom** vonal villamosítása 16 kV, 50 Hz feszültséggel (1932–1935). Az első **V40** sorozatú Kandó-mozdony 1932 augusztusában teljesíti a hivatalos próbafutását; Kandó ezt már nem érte meg (1931-ben halt meg).' },
      { year: '1950-es évek', text: 'Franciaországban kifejlesztik az **egyfázisú 25 kV, 50 Hz-es** rendszert egyenirányítós mozdonyokkal; a Kandó-féle ipari frekvenciás elv így válik világszabvánnyá.' },
      { year: '1963', text: 'Megkezdődik a **V43** („Szili”) mozdonyok szolgálata. Az 1960-as években a magyar hálózat áttér a **25 kV, 50 Hz-es** feszültségre, és a Kandó-mozdonyok fokozatosan kivonulnak.' },
      { year: '1990-es évek', text: 'Az **IGBT** félvezetős áramirányítók és a háromfázisú aszinkron vontatómotorok általánossá válnak: könnyebb, erősebb, visszatáplálásra képes mozdonyok születnek.' },
      { year: '2002', text: 'Március 28-án megérkezik a MÁV első **1047-es (Taurus)** mozdonya (a MÁV 10, a GySEV 5 darabot rendelt): 6,4 MW teljesítmény, 230 km/h tervezési sebesség.' },
      { year: '2007', text: 'A francia **TGV** V150 kísérleti szerelvénye **574,8 km/h**-val felállítja a hagyományos kerék–sín rendszerű vasút sebességi világcsúcsát.' }
    ],
    quiz: [
      { q: 'Mekkora a magyar villamosított fővonalak felsővezetékének névleges feszültsége és frekvenciája?', options: ['25 kV, 50 Hz', '230 V, 50 Hz', '3 kV egyenáram', '15 kV, 16,7 Hz'], answer: 0, explain: 'Magyarországon a vasúti fővonalak 25 kV-os, 50 Hz-es egyfázisú váltakozó árammal üzemelnek, azonos frekvenciával, mint a közcélú hálózat. A 15 kV, 16,7 Hz például Németországban és Ausztriában használatos.' },
      { q: 'Mi volt Kandó Kálmán fázisváltós mozdonyának (pl. V40) legfontosabb újítása?', options: ['A hálózat 50 Hz-es egyfázisú áramát a mozdonyon háromfázisúvá alakította', 'Ez volt az első gőzmozdony, amelyet villanymotorral is felszereltek', 'Ez volt az első akkumulátoros mozdony, felsővezeték nélkül', 'Mágneses lebegtetéssel közlekedett, kerekek nélkül'], answer: 0, explain: 'Kandó célja az volt, hogy a vasút az ipari frekvenciájú (50 Hz) közhálózatról működjön. A mozdonyon egy forgó fázisváltó gép alakította az egyfázisú felsővezetéki áramot a vontatómotorok háromfázisú áramává.' },
      { q: 'Miért kell egy villamos mozdonynak kb. 85–90 tonnásnak lennie?', options: ['Mert a vonóerő a kerék–sín tapadáson múlik, ami a tömeggel arányos', 'Mert a felsővezeték csak nehéz járművet enged el maga alatt', 'Mert a transzformátor önmagában 80 tonnát nyom', 'Mert a nagyobb tömeg miatt kevesebb energiát fogyaszt'], answer: 0, explain: 'A legnagyobb vonóerő F ≤ μ·m·g. Acél keréken acél sínen μ csak kb. 0,3, ezért nagy tömeg kell, hogy indításkor a kerekek ne pörögjenek meg.' },
      { q: 'Mi történik a villamos fékezéskor (rekuperációkor)?', options: ['A vontatómotorok generátorként a felsővezetékbe táplálják vissza az energiát', 'A féktárcsák a súrlódás hőjéből áramot termelnek, és azt a felsővezetékbe küldik', 'A transzformátor lekapcsol, és a vonat szabadon gurul tovább', 'Az áramszedő leereszkedik, és a vezetékhez súrlódva fékez'], answer: 0, explain: 'Fékezéskor a motorok a vonat mozgási energiáját elektromos energiává alakítják. Az áramirányító és a transzformátor ezt visszajuttatja a hálózatba, ahol például egy gyorsuló másik vonat felhasználja.' },
      { q: 'Mi a feladata a mozdony alá szerelt ETCS-antennának?', options: ['Leolvassa a balizokat: megengedett sebesség és mozgási engedély', 'Méri a sín hőmérsékletét, és jelzi, ha a sín túlságosan kitágul', 'Áramot vesz fel a sínből, mint egy harmadik sínes metró', 'Rádión zenét és híreket fogad a mozdonyvezetőnek'], answer: 0, explain: 'A balizok helyhez kötött információt (helyzetet, sebességkorlátot, mozgási engedélyt) adnak át az elhaladó mozdonynak. A fedélzeti egység ebből számolja a fékgörbét, és szükség esetén kényszerfékez.' }
    ]
  });
})();
