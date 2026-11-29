/* Modell: beépíthető mosogatógép – elölnézeti „röntgenkép”: az ajtót levettük (jobbra külön látszik a belső oldala),
 * így látszanak a kosarak, a szórókarok, alul a lábazatban a szivattyúk, a vízlágyító és az árvízvédelem.
 * Kb. méretarányos: 1 cm ≈ 6 képpont (60 cm széles, 82 cm magas gép). */
(function () {
  var NS = ' pointer-events="none"';
  function f(v) { return (+v).toFixed(1); }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.35)" stroke-width="1"' : extra) + '/>'; }
  function line(x1, y1, x2, y2, c, w, extra) { return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"' + (extra || '') + '/>'; }
  function circ(x, y, r, fill, extra) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function pth(d, c, w, extra) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>'; }
  function hose(d, w) { return pth(d, '#2b3138', w + 2.4) + pth(d, '#5b6573', w) + pth(d, '#8b96a3', w * 0.3, ' opacity=".7"'); }

  var X0 = 90, X1 = 450, TOP = 64, FLOOR = 556;      // a gép külső mérete
  var T0 = 108, T1 = 432, TT = 78, TB = 470;          // a mosogatótér (tartály)
  var CX = 270;                                       // a gép közepe
  var D0 = 490, D1 = 850;                             // a külön rajzolt ajtó

  var defs = '<defs>' +
    '<linearGradient id="mo-tub" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f9aa6"/><stop offset=".12" stop-color="#d3d9df"/><stop offset=".5" stop-color="#eef1f4"/><stop offset=".88" stop-color="#d3d9df"/><stop offset="1" stop-color="#8f9aa6"/></linearGradient>' +
    '<linearGradient id="mo-door" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#aeb7c1"/><stop offset=".5" stop-color="#e7ebef"/><stop offset="1" stop-color="#aeb7c1"/></linearGradient>' +
    '<radialGradient id="mo-plate" cx="40%" cy="36%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".75" stop-color="#eef1f5"/><stop offset="1" stop-color="#c7cfd8"/></radialGradient>' +
    '<linearGradient id="mo-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfe6f7" stop-opacity=".9"/><stop offset=".45" stop-color="#f4fbff" stop-opacity=".75"/><stop offset="1" stop-color="#a9cbe6" stop-opacity=".9"/></linearGradient>' +
    '<linearGradient id="mo-base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d4651"/><stop offset="1" stop-color="#262d35"/></linearGradient>' +
    '<radialGradient id="mo-pump" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#7fb0e6"/><stop offset="1" stop-color="#2f5f9e"/></radialGradient>' +
    '</defs>';

  /* Háttér: konyhapult, szomszédos szekrények, padló, csap és lefolyó */
  var backdrop = defs +
    '<text class="lbl" x="14" y="24" font-size="17">Mosogatógép</text>' +
    '<text class="lbl-muted" x="14" y="42">elölnézet, levett ajtóval („röntgenkép”); jobbra az ajtó belső oldala</text>' +
    '<g' + NS + '>' +
    rect(0, TOP - 10, 476, 10, '#c9b38f', ' stroke="#9c8663" stroke-width="1"') +   // munkalap
    rect(0, TOP, X0 - 2, FLOOR - TOP, 'rgba(160,140,110,.18)', ' stroke="rgba(120,100,70,.35)" stroke-width="1"') +   // bal oldali szekrény
    rect(X1 + 2, TOP, 24, FLOOR - TOP, 'rgba(160,140,110,.18)', ' stroke="rgba(120,100,70,.35)" stroke-width="1"') +
    rect(0, FLOOR, 880, 4, '#9aa4ae', ' stroke="none"') +
    '<text class="lbl-muted" x="' + ((D0 + D1) / 2) + '" y="' + (FLOOR + 22) + '" text-anchor="middle" font-size="12">az ajtó belső oldala (lehajtva ez néz felfelé)</text>' +
    '</g>';

  /* 1. Mosogatótér (rozsdamentes tartály) és a gépház */
  var tub = rect(X0, TOP, X1 - X0, FLOOR - TOP, '#e3e7eb', ' stroke="#7d8894" stroke-width="1.6"');   // gépház
  tub += '<path d="M' + T0 + ' ' + TT + ' H' + T1 + ' V' + (TB - 6) + ' L' + (CX + 30) + ' ' + (TB + 4) + ' H' + (CX - 30) + ' L' + T0 + ' ' + (TB - 6) + ' Z" fill="url(#mo-tub)" stroke="#6b7682" stroke-width="2"/>';
  tub += '<path d="M' + (T0 + 14) + ' ' + (TT + 10) + ' V' + (TB - 14) + ' M' + (T1 - 14) + ' ' + (TT + 10) + ' V' + (TB - 14) + '" stroke="#ffffff" stroke-width="3" opacity=".5"' + NS + '/>';
  [140, 300].forEach(function (y) { tub += rect(T0, y, 8, 6, '#9aa4ae', ' stroke="#6b7682" stroke-width=".8"') + rect(T1 - 8, y, 8, 6, '#9aa4ae', ' stroke="#6b7682" stroke-width=".8"'); });   // kosársínek
  for (var ri = 0; ri < 9; ri++) tub += line(T0 + 30 + ri * 33, TT + 6, T0 + 30 + ri * 33, TT + 12, '#b5bec7', 1, NS);
  tub += rect(X0 + 4, TB + 6, X1 - X0 - 8, FLOOR - TB - 10, 'url(#mo-base)', ' stroke="none"');   // a lábazat belseje
  tub += rect(X0, FLOOR - 14, 26, 14, '#3a424b', ' stroke="none"') + rect(X1 - 26, FLOOR - 14, 26, 14, '#3a424b', ' stroke="none"');   // állítható lábak
  tub += '<path d="M' + (X0 + 6) + ' ' + (FLOOR - 2) + ' l6 -10 l6 10 M' + (X1 - 18) + ' ' + (FLOOR - 2) + ' l6 -10 l6 10" stroke="#9aa4ae" stroke-width="1.4" fill="none"' + NS + '/>';

  /* 2. Kosarak: evőeszköz-fiók, felső kosár poharakkal, alsó kosár tányérokkal */
  function wireBox(x0, y0, x1, y1, step) {
    var s = '<path d="M' + x0 + ' ' + y0 + ' H' + x1 + ' V' + y1 + ' H' + x0 + ' Z" fill="rgba(80,90,100,.08)" stroke="#4d5763" stroke-width="2.4" stroke-linejoin="round"/>';
    for (var x = x0 + step; x < x1; x += step) s += line(x, y0, x, y1, '#6b7682', 1);
    for (var y = y0 + step; y < y1; y += step) s += line(x0, y, x1, y, '#6b7682', 1);
    return s;
  }
  var bas = '';
  // evőeszköz-fiók (harmadik kosár) a tetején
  bas += wireBox(T0 + 8, TT + 16, T1 - 8, TT + 40, 12);
  [[140, 0], [162, 1], [186, 2], [214, 0], [240, 1], [300, 2], [326, 0], [352, 1], [380, 2], [404, 0]].forEach(function (c) {
    var x = c[0], k = c[1];
    if (k === 0) bas += rect(x - 2, TT + 20, 4, 18, '#c3cad3', ' stroke="#6b7682" stroke-width=".7" rx="1.5"') + '<ellipse cx="' + x + '" cy="' + (TT + 20) + '" rx="3.6" ry="2.2" fill="#c3cad3" stroke="#6b7682" stroke-width=".7"/>';
    else if (k === 1) bas += rect(x - 1.5, TT + 18, 3, 20, '#c3cad3', ' stroke="#6b7682" stroke-width=".7"') + '<path d="M' + (x - 4) + ' ' + (TT + 18) + ' v-4 M' + x + ' ' + (TT + 18) + ' v-5 M' + (x + 4) + ' ' + (TT + 18) + ' v-4" stroke="#6b7682" stroke-width="1"/>';
    else bas += '<path d="M' + x + ' ' + (TT + 16) + ' q3 6 1 22 h-2 q-2 -16 1 -22 z" fill="#c3cad3" stroke="#6b7682" stroke-width=".7"/>';
  });
  // felső kosár: poharak fejjel lefelé, bögrék, tálka
  var UB0 = 150, UB1 = 262;
  [[150, 0], [196, 0], [242, 1], [298, 2], [352, 1], [400, 0]].forEach(function (c) {
    var x = c[0], k = c[1];
    if (k === 0) {   // talpas pohár fejjel lefelé
      bas += '<path d="M' + (x - 16) + ' ' + (UB1 - 4) + ' L' + (x - 12) + ' ' + (UB1 - 58) + ' Q' + x + ' ' + (UB1 - 66) + ' ' + (x + 12) + ' ' + (UB1 - 58) + ' L' + (x + 16) + ' ' + (UB1 - 4) + ' Z" fill="url(#mo-glass)" stroke="#6f9bbf" stroke-width="1.3"/>' +
        line(x, UB1 - 62, x, UB1 - 84, '#8fb5d3', 2.4) + '<ellipse cx="' + x + '" cy="' + (UB1 - 86) + '" rx="12" ry="3" fill="#cfe6f7" stroke="#6f9bbf" stroke-width="1"/>' +
        line(x - 8, UB1 - 50, x - 6, UB1 - 14, '#ffffff', 2, ' opacity=".8"');
    } else if (k === 1) {   // bögre fejjel lefelé
      bas += '<path d="M' + (x - 19) + ' ' + (UB1 - 4) + ' V' + (UB1 - 50) + ' Q' + x + ' ' + (UB1 - 56) + ' ' + (x + 19) + ' ' + (UB1 - 50) + ' V' + (UB1 - 4) + ' Z" fill="#e85d4a" stroke="#9b2f22" stroke-width="1.3"/>' +
        '<path d="M' + (x + 19) + ' ' + (UB1 - 40) + ' q14 0 14 14 q0 12 -14 12" fill="none" stroke="#9b2f22" stroke-width="4"/>' + line(x - 12, UB1 - 44, x - 12, UB1 - 12, '#ffb3a6', 3, ' opacity=".7"');
    } else {   // tálka ferdén
      bas += '<path d="M' + (x - 34) + ' ' + (UB1 - 10) + ' Q' + x + ' ' + (UB1 - 70) + ' ' + (x + 34) + ' ' + (UB1 - 10) + ' Z" fill="#f2c94c" stroke="#a37d13" stroke-width="1.3"/>' + '<path d="M' + (x - 24) + ' ' + (UB1 - 18) + ' Q' + (x - 6) + ' ' + (UB1 - 50) + ' ' + (x + 10) + ' ' + (UB1 - 44) + '" fill="none" stroke="#fff4c7" stroke-width="3" opacity=".7"/>';
    }
  });
  bas += wireBox(T0 + 8, UB0 + 60, T1 - 8, UB1, 14);
  bas += line(T0 + 8, UB0 + 60, T0 + 8, UB0, '#4d5763', 2.4) + line(T1 - 8, UB0 + 60, T1 - 8, UB0, '#4d5763', 2.4) + line(T0 + 8, UB0, T1 - 8, UB0, '#4d5763', 2.4);
  // alsó kosár: két sor tányér (elöl a legelső, mögötte kissé kilátszanak a többiek)
  var LB0 = 310, LB1 = 440;
  [[188, 70], [352, 70]].forEach(function (p) {
    for (var b = 3; b >= 0; b--) {
      var cx = p[0] + b * 3, cy = LB1 - 4 - p[1] - b * 4, r = p[1];
      bas += circ(cx, cy, r, b ? '#dfe5ec' : 'url(#mo-plate)', ' stroke="#9aa6b3" stroke-width="1.2"');
    }
    var c0 = LB1 - 4 - p[1];
    bas += circ(p[0], c0, p[1] - 9, 'none', ' stroke="#4f78b8" stroke-width="2.2"') + circ(p[0], c0, p[1] - 13, 'none', ' stroke="#9fb7dd" stroke-width="1"') +
      circ(p[0], c0, p[1] - 34, 'none', ' stroke="#d3dae2" stroke-width="1.2"') +
      '<path d="M' + (p[0] - 50) + ' ' + (c0 - 30) + ' A58 58 0 0 1 ' + (p[0] - 18) + ' ' + (c0 - 56) + '" fill="none" stroke="#ffffff" stroke-width="4" opacity=".8"/>';
  });
  bas += wireBox(T0 + 8, LB1 - 54, T1 - 8, LB1, 14);
  for (var tn = 0; tn < 11; tn++) bas += line(T0 + 24 + tn * 28, LB1 - 54, T0 + 24 + tn * 28, LB1 - 82, '#4d5763', 2.2);   // tüskesor
  [T0 + 22, T1 - 22].forEach(function (x) { bas += circ(x, LB1 + 4, 6, '#2b3138') + circ(x, LB1 + 4, 2, '#9aa4ae'); });   // görgők
  bas += rect(CX - 14, LB1 - 6, 28, 8, '#4d5763', ' stroke="none" rx="3"');   // fogantyú

  /* 3. Szórókarok: alsó, középső és mennyezeti zuhany, tápcsővel a hátfalon */
  function arm(y, half, hub) {
    var s = '<path d="M' + (CX - half) + ' ' + (y - 4) + ' Q' + CX + ' ' + (y - 10) + ' ' + (CX + half) + ' ' + (y - 4) + ' V' + (y + 4) + ' Q' + CX + ' ' + (y + 8) + ' ' + (CX - half) + ' ' + (y + 4) + ' Z" fill="#b7c0ca" stroke="#4d5763" stroke-width="1.4"/>';
    for (var i = -3; i <= 3; i++) if (i) s += circ(CX + i * half / 3.6, y - 2, 1.6, '#2b3138');
    s += circ(CX, y, hub, '#8b96a3', ' stroke="#4d5763" stroke-width="1.2"') + circ(CX, y, hub * 0.4, '#4d5763');
    return s;
  }
  function jets(y, half, dir) {
    var s = '';
    for (var i = -3; i <= 3; i++) if (i) { var x = CX + i * half / 3.6; s += pth('M' + f(x) + ' ' + (y + dir * 6) + ' l' + (i * 2) + ' ' + (dir * 26), '#5aa9e6', 1.6, ' stroke-dasharray="3 4" opacity=".8"'); }
    return s;
  }
  var spray = pth('M' + CX + ' ' + (TB + 4) + ' V' + (TT + 6), '#9aa4ae', 9, ' opacity=".5"') + pth('M' + CX + ' ' + (TB + 4) + ' V' + (TT + 6), '#ffffff', 2, ' opacity=".4"');   // tápcső a hátfalon (a kosarak mögött)
  spray += arm(TB - 14, 140, 11) + jets(TB - 14, 140, -1);
  spray += arm(282, 120, 9) + jets(282, 120, -1) + jets(282, 120, 1);
  spray += rect(CX - 26, TT + 1, 52, 8, '#b7c0ca', ' stroke="#4d5763" stroke-width="1.2" rx="3"') + jets(TT + 4, 70, 1);

  /* 4. Szűrőrendszer: lapos finomszűrő a tartály alján, hengeres durva- és mikroszűrő a zsompban */
  var filt = rect(CX - 82, TB - 2, 164, 6, '#c9d0d8', ' stroke="#6b7682" stroke-width="1"');
  for (var fh = 0; fh < 26; fh++) filt += line(CX - 78 + fh * 6.2, TB - 1, CX - 78 + fh * 6.2, TB + 3, '#8b96a3', 0.8, NS);
  filt += rect(CX - 16, TB + 4, 32, 24, '#dfe4ea', ' stroke="#6b7682" stroke-width="1.2" rx="4"');
  for (var fr = 0; fr < 4; fr++) filt += line(CX - 14, TB + 9 + fr * 5, CX + 14, TB + 9 + fr * 5, '#8b96a3', 1, NS);
  filt += rect(CX - 10, TB - 8, 20, 6, '#6b7682', ' stroke="none" rx="2"');   // fogantyú

  /* 5. Keringető szivattyú (a zsomp alatt), nyomócsövekkel a szórókarokhoz */
  var circP = circ(CX, 524, 15, 'url(#mo-pump)', ' stroke="#1f3f6b" stroke-width="1.4"');
  for (var bl = 0; bl < 6; bl++) { var ang = bl * Math.PI / 3; circP += line(CX, 524, CX + 10 * Math.cos(ang), 524 + 10 * Math.sin(ang), '#cfe2f7', 2); }
  circP += rect(CX + 26, 512, 52, 26, '#4f5a68', ' stroke="#262c33" stroke-width="1.2" rx="6"');   // motor
  for (var mr = 0; mr < 5; mr++) circP += line(CX + 32 + mr * 9, 515, CX + 32 + mr * 9, 535, '#3a434f', 1);
  circP += hose('M' + (CX - 18) + ' 520 Q' + (CX - 40) + ' 510 ' + (CX - 30) + ' ' + (TB + 2), 6);   // nyomócső fel a szórókarokhoz

  /* 6. Fűtőelem: a szivattyúházba épített átfolyós fűtőgyűrű */
  var heat = circ(CX, 524, 20, 'none', ' stroke="#7a2a17" stroke-width="7"') + circ(CX, 524, 20, 'none', ' stroke="#e8673d" stroke-width="4"') +
    circ(CX, 524, 20, 'none', ' stroke="#ffc08a" stroke-width="1.2" stroke-dasharray="3 3"');
  heat += rect(CX + 16, 532, 12, 7, '#2b3138', ' stroke="none" rx="1.5"') + line(CX + 19, 539, CX + 15, 546, '#c8372d', 1.6) + line(CX + 25, 539, CX + 29, 546, '#2b3138', 1.6);   // csatlakozó + NTC

  /* 7. Leeresztő (ürítő) szivattyú és lefolyótömlő a szifonig */
  var drain = rect(162, 516, 44, 28, '#3f6fb3', ' stroke="#1f3f6b" stroke-width="1.2" rx="5"') + circ(184, 530, 9, '#2f5a96', ' stroke="#cfe2f7" stroke-width="1"');
  drain += hose('M' + (CX - 16) + ' ' + (TB + 30) + ' L206 528', 5);
  drain += hose('M162 530 H96 Q60 530 60 490 V160 Q60 132 44 132 Q28 132 28 160 V380', 6);   // tömlő a magas ívvel (visszafolyás ellen)
  drain += '<path d="M14 380 h30 v18 q0 14 -15 14 q-15 0 -15 -14 z" fill="#c3cad3" stroke="#59636e" stroke-width="1.2"/>' + rect(22, 412, 14, 40, '#c3cad3', ' stroke="#59636e" stroke-width="1"');   // szifon
  drain += '<text x="44" y="126" text-anchor="middle" font-size="10" font-family="sans-serif" fill="#59636e"' + NS + '>magas ív</text>';

  /* 8. Vízlágyító: sótartály (fedele a tartály alján) és ioncserélő gyantás henger */
  var soft = '<path d="M' + (CX + 62) + ' ' + (TB - 4) + ' h56 v' + (FLOOR - TB - 30) + ' q0 8 -8 8 h-40 q-8 0 -8 -8 z" fill="#f4f6f8" stroke="#6b7682" stroke-width="1.2"/>' +
    rect(CX + 74, TB - 10, 32, 8, '#3a6ea5', ' stroke="#1f4772" stroke-width="1" rx="3"');
  for (var sg = 0; sg < 26; sg++) soft += rect(CX + 66 + (sg % 7) * 7 + (Math.floor(sg / 7) % 2) * 3, TB + 18 + Math.floor(sg / 7) * 7, 5, 5, '#ffffff', ' stroke="#b5bec7" stroke-width=".6" rx="1"');   // sókristályok
  soft += rect(CX + 126, TB + 6, 30, FLOOR - TB - 28, '#e9dcc3', ' stroke="#8a7550" stroke-width="1.2" rx="8"');
  for (var rb = 0; rb < 34; rb++) soft += circ(CX + 132 + (rb % 5) * 4.6, TB + 14 + Math.floor(rb / 5) * 6.2, 1.8, rb % 3 ? '#c9853a' : '#e0a45c');   // gyantagyöngyök
  soft += pth('M' + (CX + 118) + ' ' + (TB + 30) + ' H' + (CX + 126), '#6b7682', 2.6);

  /* 9. Mosogatószer- és öblítőszer-adagoló (az ajtó belső oldalán) */
  var DY = 286;
  var disp = rect(612, DY - 26, 96, 58, '#f4f6f8', ' stroke="#59636e" stroke-width="1.4" rx="6"');
  disp += rect(618, DY - 20, 52, 46, '#e3e7ec', ' stroke="#8b96a3" stroke-width="1" rx="4"') + rect(626, DY - 10, 36, 28, '#7fc4f2', ' stroke="#2f7fbf" stroke-width="1" rx="3"') +
    rect(632, DY - 4, 24, 16, '#ffffff', ' stroke="#2f7fbf" stroke-width=".8" rx="2"') + line(636, DY + 4, 652, DY + 4, '#2f7fbf', 2);   // tabletta a rekeszben
  disp += rect(676, DY - 18, 24, 12, '#c3cad3', ' stroke="#59636e" stroke-width=".8" rx="3"');   // retesz
  disp += circ(760, DY + 4, 22, '#e3e7ec', ' stroke="#59636e" stroke-width="1.4"') + circ(760, DY + 4, 15, '#8fd0f0', ' stroke="#2f7fbf" stroke-width="1"') +
    '<path d="M760 ' + (DY - 8) + ' v24 M748 ' + (DY + 4) + ' h24" stroke="#2f7fbf" stroke-width="2"/>' + circ(760, DY + 34, 5, '#f2c94c', ' stroke="#a37d13" stroke-width="1"');   // öblítőszer-tartály + szintjelző
  disp += '<text x="660" y="' + (DY + 46) + '" text-anchor="middle" font-size="9.5" font-family="sans-serif" fill="#3a424b"' + NS + '>mosogatószer</text>' +
    '<text x="760" y="' + (DY + 54) + '" text-anchor="middle" font-size="9.5" font-family="sans-serif" fill="#3a424b"' + NS + '>öblítőszer</text>';

  /* 10. Ajtó tömítéssel: belső oldal, alsó tömítőcsík, zsanérrugók; a tartály nyílása körüli U alakú tömítés */
  var door = rect(D0, TOP + 28, D1 - D0, FLOOR - TOP - 28, 'url(#mo-door)', ' stroke="#6b7682" stroke-width="1.8" rx="4"');
  door += rect(D0 + 18, TOP + 48, D1 - D0 - 36, FLOOR - TOP - 82, 'none', ' stroke="#8b96a3" stroke-width="1.4" rx="10"');
  for (var dl = 0; dl < 4; dl++) door += line(D0 + 40, 380 + dl * 26, D1 - 40, 380 + dl * 26, '#c3cad3', 2, NS);
  door += rect(D0 + 14, FLOOR - 26, D1 - D0 - 28, 8, '#2b3138', ' stroke="none" rx="3"');   // alsó tömítőcsík
  door += rect(D0 - 4, FLOOR - 40, 10, 34, '#59636e', ' stroke="#2b3138" stroke-width="1" rx="2"') + rect(D1 - 6, FLOOR - 40, 10, 34, '#59636e', ' stroke="#2b3138" stroke-width="1" rx="2"');   // zsanérok
  door += rect(D0 + 150, TOP + 32, 60, 10, '#9aa4ae', ' stroke="#59636e" stroke-width="1" rx="3"');   // zárnyelv
  door += '<path d="M' + (T0 - 1) + ' ' + TB + ' V' + (TT - 1) + ' H' + (T1 + 1) + ' V' + TB + '" fill="none" stroke="#1d2228" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M' + (T0 - 1) + ' ' + TB + ' V' + (TT - 1) + ' H' + (T1 + 1) + ' V' + TB + '" fill="none" stroke="#4a5059" stroke-width="1.4" stroke-linejoin="round"/>';

  /* 11. Vezérlő: kezelőpanel az ajtó tetején, mögötte a vezérlőpanel (NYÁK) */
  var ctrl = rect(D0, TOP, D1 - D0, 30, '#2b3138', ' stroke="#1a1f24" stroke-width="1.4" rx="4"');
  ctrl += rect(D0 + 120, TOP + 6, 70, 18, '#0f1a24', ' stroke="#3a4552" stroke-width="1" rx="2"') +
    '<text x="' + (D0 + 155) + '" y="' + (TOP + 20) + '" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="13" fill="#5fe3a1"' + NS + '>3:55</text>';
  [30, 58, 86, 220, 248, 276, 304].forEach(function (dx, i) { ctrl += circ(D0 + dx, TOP + 15, 7, i === 6 ? '#2f9e6a' : '#4b5563', ' stroke="#8b96a3" stroke-width="1"'); });
  ctrl += rect(D0 + 40, TOP + 36, 150, 34, '#2f7d4f', ' stroke="#1f5e3a" stroke-width="1.2" rx="2" stroke-dasharray="4 2"') +
    rect(D0 + 52, TOP + 44, 18, 18, '#22262c', ' stroke="none"') + rect(D0 + 80, TOP + 46, 14, 10, '#e9e3cf', ' stroke="none"') + rect(D0 + 100, TOP + 46, 14, 10, '#e9e3cf', ' stroke="none"') +
    circ(D0 + 132, TOP + 54, 6, '#2a5fa8') + rect(D0 + 146, TOP + 44, 30, 6, '#c8a23a', ' stroke="none"') + rect(D0 + 146, TOP + 56, 30, 6, '#c8a23a', ' stroke="none"');
  ctrl += '<text x="' + (D0 + 220) + '" y="' + (TOP + 58) + '" font-size="9.5" font-family="sans-serif" fill="#3a424b"' + NS + '>vezérlőpanel (mikrovezérlő)</text>';

  /* 12. Vízbevezetés, vízszintérzékelés és árvízvédelem (Aquastop) */
  var safe = rect(X1 - 34, 506, 40, 40, 'transparent', ' stroke="none"') + rect(454, 440, 40, 100, 'transparent', ' stroke="none"') + rect(X0 + 4, FLOOR - 13, X1 - X0 - 8, 8, '#9aa4ae', ' stroke="#59636e" stroke-width="1" rx="2"');   // alsó gyűjtőtálca
  safe += '<path d="M' + (X0 + 30) + ' ' + (FLOOR - 13) + ' q20 -4 40 0" fill="none" stroke="#5aa9e6" stroke-width="2.4" opacity=".8"/>';
  safe += rect(116, FLOOR - 32, 26, 14, '#f4f6f8', ' stroke="#59636e" stroke-width="1" rx="2"') + line(142, FLOOR - 25, 156, FLOOR - 40, '#59636e', 1.6) + rect(150, FLOOR - 48, 14, 8, '#2b3138', ' stroke="none" rx="1.5"');   // úszó + mikrokapcsoló
  safe += rect(140, 492, 26, 16, '#e3e7ec', ' stroke="#59636e" stroke-width="1" rx="3"') + pth('M166 500 Q200 492 ' + (CX - 18) + ' ' + (TB + 22), '#9aa4ae', 2.4);   // nyomáskapcsoló (vízszint) légcsővel
  safe += rect(X1 - 30, 520, 22, 22, '#e9ecef', ' stroke="#59636e" stroke-width="1" rx="2"') + rect(X1 - 27, 512, 8, 8, '#2b3138', ' stroke="none"') + rect(X1 - 17, 512, 8, 8, '#2b3138', ' stroke="none"');   // bevezető mágnesszelep
  safe += hose('M' + (X1 - 8) + ' 532 H462 Q472 532 472 520 V470', 5) + rect(462, 452, 22, 20, '#c3cad3', ' stroke="#59636e" stroke-width="1" rx="3"') + rect(456, 446, 34, 8, '#9aa4ae', ' stroke="#59636e" stroke-width="1" rx="2"');   // Aquastop tömlő + szelepház a csapon
  safe += pth('M' + (X1 - 30) + ' 528 Q' + (X1 - 60) + ' 528 ' + (X1 - 60) + ' ' + (TB + 4), '#5aa9e6', 3);   // friss víz a lágyítón át

  STUDIE.addModel({
    id: 'mosogatogep',
    title: 'Mosogatógép',
    icon: '🍽️',
    color: '#2f7fbf',
    category: 'Háztartás',
    keywords: 'mosogatógép mosogató edény keringető szivattyú szórókar fűtőelem átfolyós fűtés vízlágyító ioncserélő gyanta regenerálósó só öblítőszer mosogatószer tabletta enzim lúgos leeresztő szivattyú ürítő szűrő mikroszűrő kosár evőeszköz-fiók ajtó tömítés vezérlő program eco vízszint nyomáskapcsoló Aquastop árvízvédelem úszó mágnesszelep vízkeménység német keménységi fok szárítás zeolit Josephine Cochrane',
    summary: 'A mosogatógép ugyanazt a néhány liter vizet keringeti újra és újra: egy szivattyú a forgó szórókarokon át nagy erővel az edényekre permetezi, a fűtés felmelegíti, a lúgos mosogatószer és az enzimek leoldják a szennyeződést. A végén egy másik szivattyú kiüríti a gépet, és öblítés után az edények megszáradnak.',
    scale: 'kb. 60 × 57 × 82 cm, 12–14 teríték',
    viewBox: '0 0 880 600',
    backdrop: backdrop,
    intro: 'A mosogatógép titka a **keringtetés**: nem folyik át rajta folyamatosan a víz, hanem egy adag (egy modern gépben egy-egy szakaszra csak néhány liter) **újra és újra** körbejár. Az út: **szűrő → keringető szivattyú → fűtés → szórókarok → edények → vissza a szűrőre**.\n\nA szórókarokat a kiáramló víz **visszalökő ereje** forgatja, mint egy locsolót. A **mosogatószer** erősen lúgos, és **enzimeket** tartalmaz, amelyek a fehérjét (tojás) és a keményítőt (tészta, krumpli) lebontják. A **vízlágyító** sóval tisztított gyantája megköti a kemény víz kalciumát, hogy ne maradjon vízkőfolt; az utolsó öblítésbe adagolt **öblítőszer** pedig segít, hogy a víz cseppek helyett vékony rétegben lefusson.\n\nAz egészet a **vezérlő** irányítja, a **vízszintérzékelő** és az **árvízvédelem** pedig arra vigyáz, hogy egy csepp se folyjon a padlóra.',
    parts: [
      {
        id: 'tartaly', z: 1, name: 'Mosogatótér (tartály) és gépház', svg: tub, explode: [0, 0], badge: [T0 + 16, 300], en: 'stainless-steel tub, cabinet, adjustable feet',
        terms: ['kemia-bsc/korrozio'],
        what: 'A gép belseje, ahová az edények kerülnek: egy vízzáró, **rozsdamentes acél** doboz, amelynek az alja enyhén lejt a közepe felé, hogy a víz a **zsompba** (gyűjtőmélyedés) folyjon. Kívül egy fémvázas, hangszigetelt gépház veszi körül; alul a **lábazatban** vannak a szivattyúk és a vezetékek. Az állítható lábakkal pontosan vízszintbe lehet állítani.',
        madeOf: '**Rozsdamentes acéllemez** (krómot és nikkelt tartalmazó acél), amely bírja a forró, lúgos vizet; néha az alja műanyag. A falakra kívül **bitumenes** vagy filc hangszigetelő paplant ragasztanak.',
        how: 'A lemezt kivágják, mélyhúzással és hajlítással formázzák, majd a varratokat hegesztéssel vagy korcolással zárják. Tömítettségi próbán ellenőrzik, hogy sehol ne szivárogjon.',
        uni: 'Rozsdamentes acélt azért választanak, mert felületén néhány nanométeres **krómoxid passzív réteg** képződik, amely sérülés után oxigén jelenlétében magától újraképződik. A lúgos közeg (pH 10–11) és a magas hőmérséklet a műanyagokat jobban öregíti; a kloridos (sós) víz viszont a rozsdamentes acélon is **lyukkorróziót** okozhat, ezért fontos, hogy a regenerálósó ne kerüljön a mosogatótérbe.',
        fact: 'A rozsdamentes acél tartály a sötét, nedves gépben is gyorsan szárad, és visszaveri a hőt: a falon lecsapódó pára segíti a szárítást.'
      },
      {
        id: 'kosarak', z: 3, name: 'Kosarak és evőeszköz-fiók', svg: bas, explode: [0, -30], badge: [T1 - 26, 222], en: 'upper rack, lower rack, cutlery drawer (third rack)',
        what: 'Kihúzható **drótkosarak**: alul a tányérok és a lábasok, felül a poharak, bögrék és tálak, legfelül egy lapos fiókban az evőeszközök. A tüskesorok úgy tartják az edényeket, hogy a víz **mindenhova odaférjen**, és a poharak fejjel lefelé álljanak, hogy ne maradjon bennük víz.',
        madeOf: '**Műanyaggal (nejlonnal vagy PVC-vel) bevont acélhuzal**, műanyag görgők és fogantyúk. A bevonat védi az acélt a korróziótól, és kíméli az edényeket.',
        how: 'Az acélhuzalokat egyenesre húzzák, méretre vágják, majd sablonba fogva **ponthegesztéssel** rácsszerkezetté hegesztik. A kész kosarat műanyagporba mártják vagy szórják, és kemencében ráolvasztják a bevonatot.',
        uni: 'A kosárgeometria a **permetező sugarak** és az edények „árnyékának” optimalizálása: a tányérok dőlésszöge és távolsága szabja meg, hogy a lefelé és felfelé irányuló sugarak hány százalékban érik el a felületeket. A gyártók ezt áramlási szimulációval (CFD) és szabványos szennyezett terítékkel (EN 60436) mért tisztítási indexszel optimalizálják.',
        fact: 'Ha a kés a kosárban hegyével felfelé áll, a víz jobban éri, de veszélyes kivenni; ezért találták ki a lapos evőeszköz-fiókot.'
      },
      {
        id: 'szorokar', z: 2, name: 'Szórókarok', svg: spray, explode: [0, -8], badge: [CX + 130, 300], en: 'spray arms (lower, upper, ceiling shower), feed tube',
        terms: ['fizika-bsc/impulzus', 'fizika-bsc/impulzusmomentum'],
        what: 'Forgó, üreges karok apró **fúvókákkal**: a szivattyú által nyomott vizet nagy sebességű sugarakban szórják az edényekre. Alul, középen és fent, a mennyezeten is van egy-egy, hogy minden kosár kapjon vizet. **Nincs motorjuk**: a ferdén kifújt víz visszalökő ereje forgatja őket, mint egy kerti locsolót.',
        madeOf: '**Hőálló műanyag** (pl. polipropilén) vagy rozsdamentes acél, a fúvókák pontosan méretezett lyukak. A középső karhoz a hátfalon futó **tápcső** vezeti a vizet.',
        how: 'A karokat két félből **fröccsöntik**, majd ultrahangos hegesztéssel vízzáróan összeillesztik. A fúvókák irányát és méretét úgy tervezik, hogy a kar forogjon, és a sugarak a teljes kosarat végigpásztázzák.',
        uni: 'A forgást a ferde fúvókákból kiáramló víz **reakciónyomatéka** adja: `M = Σ ṁᵢ·vᵢ·rᵢ·sin αᵢ`, ahol ṁ a tömegáram, v a sugársebesség, r a kar sugara, α a fúvóka szöge. Egyensúlyban ezt a csapágysúrlódás és a víz forgatásával járó ellennyomaték egyenlíti ki. A fúvóka sugársebessége `v ≈ √(2·Δp/ρ)`; 0,2–0,3 bar nyomáskülönbségnél kb. 6–8 m/s. Több gyártó a karok vízellátását **váltószeleppel** felváltva adja (alsó/felső), így kisebb szivattyú elég.',
        fact: 'A szórókar fúvókáit egy kis darab citromhéj vagy fogpiszkáló is eltömheti; ilyenkor a kar lassabban forog, és a kosár egy része nem tisztul meg.'
      },
      {
        id: 'szurok', z: 6, name: 'Szűrők', svg: filt, explode: [0, 18], badge: [CX - 96, TB - 14], en: 'filter system (coarse filter, micro filter, flat fine filter)',
        what: 'A tartály alján, a zsompban lévő **szűrőrendszer** felfogja az ételmaradékokat, hogy ne kerüljenek vissza a szórókarokba. Egy **lapos finomszűrő** és egy kivehető **hengeres durva- és mikroszűrő** van egymásba építve. Kéthetente-havonta érdemes kivenni és kimosni.',
        madeOf: 'Műanyag keret, finom **rozsdamentes acél- vagy műanyag háló**, amelynek a lyukai alig néhány tized milliméteresek.',
        how: 'A hálót acélhuzalból szövik vagy lemezből fotokémiai maratással lyukasztják, majd a műanyag keretet **ráfröccsöntik**, így a kettő egy darab lesz.',
        uni: 'A szűrés kompromisszum: a finomabb háló jobb mosási eredményt ad (kevesebb részecske ül vissza az edényre), de gyorsabban eltömődik, és nő a nyomásesés. Sok gép **önöblítő** szűrőt használ: a keringtetett víz egy része a szűrőt visszafelé átmossa, és a leürítésnél a lerakódott szennyet a leeresztő szivattyú elviszi. Az eltömődött szűrő a szivattyú nyomásoldalán is érezhető: kavitációhoz, zajhoz és rosszabb tisztításhoz vezet.',
        fact: 'A rossz szag és a mosatlanul maradó edények leggyakoribb oka nem hiba, hanem egy hónapok óta nem tisztított szűrő.'
      },
      {
        id: 'keringeto', z: 7, name: 'Keringető szivattyú', svg: circP, explode: [0, 24], badge: [CX + 52, 548], en: 'circulation (wash) pump with BLDC motor',
        terms: ['e-mobilitas/pmsm'],
        what: 'A gép **szíve**: a zsompból felszívja a vizet, és nyomással a szórókarokba juttatja. Egy mosogatás alatt ugyanazt a vizet **többször száz alkalommal** is körbeforgathatja. A modern gépekben fordulatszám-szabályozott, csendes, kefe nélküli motor hajtja, így a program erősebb vagy kíméletesebb permetezést is választhat.',
        madeOf: 'Műanyag szivattyúház és **lapátkerék** (járókerék), kefe nélküli egyenáramú vagy szinkron **motor** rézből és lemezelt vasból, tengelytömítés.',
        how: 'A szivattyúházat és a lapátkereket fröccsöntik, a motor tekercseit gépek tekercselik. Az összeszerelt egységet vízzáróságra és zajra tesztelik.',
        uni: 'Örvényszivattyú (**centrifugálszivattyú**): a járókerék a víznek mozgási energiát ad, a csigaház ezt nyomássá alakítja. Az affinitási törvények szerint `Q ∝ n`, `H ∝ n²`, `P ∝ n³`, ezért a fordulatszám csökkentésével (inverteres vezérlés) a teljesítményigény erősen csökken. A teljesítmény kb. `P = ρ·g·Q·H/η`. Ha a zsompban kevés a víz vagy hab képződik, a szivattyú levegőt szív, a nyomás ingadozik: ezért nem szabad kézi mosogatószert tenni a gépbe.',
        fact: 'Kézi mosogatószertől a gép tele lesz habbal: a hab levegőt juttat a szivattyúba, amely ezért nem tud nyomást adni, és a hab akár ki is folyhat.'
      },
      {
        id: 'futes', z: 8, name: 'Fűtőelem (átfolyós fűtés)', svg: heat, explode: [40, 24], badge: [CX - 34, 548], en: 'flow-through heater integrated in the pump housing, NTC sensor',
        terms: ['fizika-bsc/elso-fotetel', 'szabalyozas/ketallasu'], lesson: 'fiz-alap/hotan',
        what: 'A vizet a mosáshoz **40–70 °C-ra** melegíti. A modern gépekben nem a tartály alján van fűtőszál, hanem a **szivattyúházba épített gyűrű**, amely átfolyás közben fűti a vizet; így nem éri forró fűtőszál az edényeket. Egy kis **hőérzékelő** (NTC) méri a hőmérsékletet, és a vezérlő ennek alapján kapcsolja a fűtést.',
        madeOf: 'Fém (rozsdamentes acél) cső vagy lemez, rajta **vastagréteg-ellenállás** vagy beágyazott fűtőhuzal, villamos szigeteléssel; mellette egy kerámia **NTC termisztor**.',
        how: 'A fűtőelemet a szivattyúház gyűrűjére préselik vagy forrasztják, a villamos csatlakozókat szigetelik, végül nagyfeszültségű szigetelési próbán ellenőrzik.',
        uni: 'A fűtés energiaigénye `Q = m·c·ΔT`: 4 liter víz 15-ről 55 °C-ra kb. `4·4,19·40 ≈ 670 kJ ≈ 0,19 kWh`. A teljes program energiájának nagy része a víz és az edények felmelegítésére megy el, ezért takarékos az alacsonyabb hőmérsékletű **ECO** program: hosszabb ideig, kisebb hőmérsékleten dolgozik, és a tisztítást a hosszabb áztatás és az enzimek végzik. A kétállású (hiszterézises) hőmérséklet-szabályozás tipikus.',
        fact: 'Az ECO program azért tart sokszor 3–4 óráig, mert kevesebb fűtéssel, hosszabb áztatással és enzimekkel ugyanazt a tisztaságot kevesebb energiából éri el.'
      },
      {
        id: 'leereszto', z: 7, name: 'Leeresztő szivattyú és lefolyótömlő', svg: drain, explode: [-30, 14], badge: [64, 300], en: 'drain pump, drain hose with high loop',
        what: 'Minden mosási és öblítési szakasz végén **kiszivattyúzza** a szennyes vizet a lefolyóba. A tömlőt egy **magas ívben** kell vezetni (pult alá, a szifon fölé), hogy a lefolyóból ne folyjon vissza a szennyvíz a gépbe.',
        madeOf: 'Kis **szinkronmotoros szivattyú** egyenes lapátos járókerékkel, műanyag házzal; **gumi- vagy műanyag tömlő**, amelyet a szifon csonkjához bilinccsel rögzítenek.',
        how: 'A szivattyút fröccsöntött műanyag alkatrészekből és egy egyszerű, kis motorból szerelik össze. A tömlőt extrudálással (sajtolással) gyártják, gyakran hullámos falú, hogy hajlítható legyen.',
        uni: 'A leeresztő szivattyú jellemzően egyfázisú, állandó mágneses **szinkronmotor**, amely bármelyik irányba elindulhat; ezért **radiális, egyenes lapátos** járókereket használnak, amely mindkét irányban ugyanúgy szállít. Kis teljesítményű (néhányszor 10 W) és kb. 1 m emelőmagasságra méretezett. A magas ív a **szifonhatást** és a visszaáramlást akadályozza meg: a víz nem szívódhat ki a gépből, és a szennyvíz nem folyhat vissza.',
        fact: 'Ha a gép alján víz marad, gyakran a leeresztő szivattyú előtti szűrő vagy a megtört lefolyótömlő a ludas.'
      },
      {
        id: 'vizlagyito', z: 6, name: 'Vízlágyító (só és ioncserélő gyanta)', svg: soft, explode: [30, 18], badge: [CX + 90, TB + 50], en: 'water softener (ion-exchange resin, regeneration salt container)',
        lesson: 'kem-alap/mindennapok', terms: ['kemia-bsc/oldhatosagi-szorzat', 'kemia-bsc/egyensulyi-allando'],
        what: 'A csapvíz **kalcium- és magnéziumionokat** tartalmaz (ez a vízkeménység). Melegítéskor ezek **vízkővé** és fehér foltokká válnak az edényeken. A vízlágyító egy apró **gyöngyökből álló gyanta**, amely kiveszi ezeket az ionokat, és nátriumionokat ad helyettük. Ha a gyanta „megtelt”, a gép a **sótartályból** készült sós oldattal átmossa és felfrissíti: ezért kell **regenerálósót** tenni a gépbe (a tartály fedele a mosogatótér alján van).',
        madeOf: 'Műanyag tartály tele **ioncserélő gyantagyöngyökkel** (polisztirol alapú, savas csoportokat tartalmazó polimer), mellette a **sótartály**, amelybe tiszta, durva szemcsés nátrium-kloridot (regenerálósót) töltünk, szelepek és csövek.',
        how: 'A gyantagyöngyöket vegyi üzemben polimerizálják (sztirol és divinilbenzol), majd szulfonsavcsoportokkal látják el. A gépben a lágyítót előre beállítják; az otthoni vízkeménységet a kezelőpanelen kell megadni, ebből számolja a gép, milyen gyakran kell regenerálni.',
        uni: 'Ioncsere: `2 R–SO₃Na + Ca²⁺ ⇌ (R–SO₃)₂Ca + 2 Na⁺`. Az egyensúly a gyanta kétértékű ionok iránti nagyobb affinitása miatt jobbra tolódik; regeneráláskor a tömény NaCl-oldat a tömeghatás törvénye alapján fordítja meg (balra). A keménységet Németországban és nálunk gyakran **német keménységi fokban** (°dH; 1 °dH ≈ 10 mg CaO literenként) adják meg. A regeneráló víz és a kimosott ionok a lefolyóba távoznak; egy regenerálás néhány liter többletvizet igényel.',
        fact: 'Konyhasóval nem érdemes helyettesíteni a regenerálósót: a finom szemcsék összetapadhatnak, és a csomósodást gátló adalékok károsíthatják a lágyítót.'
      },
      {
        id: 'adagolo', z: 8, name: 'Mosogatószer- és öblítőszer-adagoló', svg: disp, explode: [30, 0], badge: [612, 256], en: 'detergent dispenser and rinse-aid dispenser',
        terms: ['szerves-kemia/lipid', 'kemia-bsc/ph'],
        what: 'Az ajtó belső oldalán két rekesz van. A **mosogatószer-rekesz** fedelét a vezérlő a mosás elején **kinyitja**, és a tabletta vagy por a vízbe hullik. Az **öblítőszer-tartályból** a gép az utolsó, meleg öblítéskor néhány millilitert adagol: ettől a víz vékony rétegben lefut az edényekről, és nem marad folt. A kis jelzőablak mutatja, ha utántölteni kell.',
        madeOf: 'Műanyag rekeszek, rugós fedél, amelyet egy kis **elektromágnes** vagy hőre táguló (viasztöltetű) elem old ki. A mosogatószer **erősen lúgos** sókat (pl. nátrium-karbonát, -szilikát), **enzimeket** (proteáz, amiláz), oxigénes fehérítőt tartalmaz; az öblítőszer főleg **tenzid** és citromsav.',
        how: 'A rekeszeket fröccsöntik, a mechanikát és a kioldót összeszerelik, majd sokszoros nyitási próbának vetik alá. A tablettákat a mosószergyárban több rétegben préselik össze.',
        uni: 'A tisztítás négy tényezője (Sinner-kör): **vegyszer, hőmérséklet, idő, mechanika**; ha egyiket csökkentjük (pl. hőmérséklet az ECO programban), a többit növelni kell. A lúgos közeg (pH kb. 10–11) a zsírokat elszappanosítja és a fehérjéket duzzasztja, az enzimek ezeket hidrolizálják. Az öblítőszer nem ionos tenzidjei csökkentik a víz **felületi feszültségét**, így a víz egybefüggő filmként fut le (nő a nedvesítés, csökken a peremszög), és nem marad cseppnyom; a citromsav a maradék keménységet megköti.',
        fact: 'A kézi mosogatószer erősen habzik, a gépi viszont szinte egyáltalán nem: a gépben a hab tönkretenné a szivattyú működését.'
      },
      {
        id: 'ajto', z: 4, name: 'Ajtó tömítéssel', svg: door, explode: [24, 0], badge: [D1 - 30, 470], en: 'door (inner panel, hinges with springs, lower seal) and tub gasket',
        what: 'Az ajtó lefelé nyílik, és nyitott állapotban vízszintesen megáll: így a kosarak kihúzhatók rá. A belső oldalán vannak az adagolók, a tetején a kezelőpanel. A **zsanérokban** rugók ellensúlyozzák a súlyát. Csukott állapotban a tartály nyílása körüli **U alakú gumitömítés** (a rajzon a tartály körüli fekete keret) és az ajtó alsó **tömítőcsíkja** zár vízzáróan.',
        madeOf: 'Rozsdamentes acél belső lemez, műanyag vagy fémburkolat kívül, hő- és hangszigetelés a kettő között; **EPDM gumitömítés**, acél zsanérok rugókkal.',
        how: 'A lemezeket mélyhúzzák és hajlítják, a tömítést extrudálják és méretre vágják, majd a tartály peremére húzzák. A zsanérrugók erejét úgy állítják be, hogy az ajtó félig nyitva is megálljon.',
        uni: 'A tömítés a tartályban lévő enyhe túlnyomás és a forró gőz ellen is zár; az EPDM bírja a lúgos közeget és a 70 °C körüli hőmérsékletet. Sok modern gép a program végén **automatikusan résnyire kinyitja** az ajtót, hogy a pára távozzon, és az edények a maradék hőtől gyorsabban száradjanak (ez kevesebb energiát igényel, mint a fűtött szárítás).',
        fact: 'A beépíthető gépek ajtajára a konyhabútor frontját szerelik, ezért a gép láthatatlan; ilyenkor a kezelőpanel az ajtó tetején, a pult alatt bújik meg.'
      },
      {
        id: 'vezerlo', z: 9, name: 'Vezérlő (kezelőpanel és elektronika)', svg: ctrl, explode: [24, -20], badge: [D0 + 330, TOP + 15], en: 'control panel and electronic control board (microcontroller)', link: 'processzor',
        terms: ['msc-beagyazott/mcu-architektura', 'szabalyozas/vezerles-szabalyozas'],
        what: 'A gép **agya**: egy mikrovezérlős áramköri lap az ajtó tetején, a kezelőpanel gombjaival és kijelzőjével. A kiválasztott program szerint lépésről lépésre irányítja a vízbevezetést, a fűtést, a szivattyúkat, az adagolót és a vízlágyító regenerálását, közben figyeli a hőmérsékletet, a vízszintet és az árvízvédelmet. A legújabb gépek **zavarosságérzékelővel** azt is mérik, mennyire koszos a víz, és ehhez igazítják a programot.',
        madeOf: '**Üvegszálas epoxi** nyomtatott áramköri lap rézvezetékekkel, rajta mikrovezérlő, relék és triakok (a szivattyúk, szelep és fűtés kapcsolására), tápegység; elöl nyomógombok, kijelző.',
        how: 'Az alkatrészeket **SMT** beültetőgépek rakják a lapra, majd kemencében beforrasztják, rátöltik a programot, és automata tesztelő ellenőrzi. A gyár a kész gépen egy rövid tesztprogramot is lefuttat.',
        uni: 'A program egy **állapotgép** (előmosás → fő mosás → köztes öblítés → meleg öblítés öblítőszerrel → szárítás), amelynek átmeneteit idő, hőmérséklet és vízszint vezérli. Az automatikus programok **optikai zavarosságmérővel** (LED és fotodióda a víz útjában) döntik el, kell-e még öblítés; ez már **visszacsatolt szabályozás**. A biztonsági funkciók (túlfűtés, szivárgás, ajtózár) a fő programtól független áramkörben is figyelnek.',
        fact: 'Ha a gép egy kódot villogtat, az többnyire a vezérlő hibajelzése: a használati útmutató megmondja, melyik érzékelő vagy alkatrész jelzett.'
      },
      {
        id: 'arvizvedelem', z: 9, name: 'Vízbevezetés, vízszintérzékelő és árvízvédelem', svg: safe, explode: [0, 28], badge: [X1 - 14, 500], en: 'inlet valve, pressure (level) switch, base-pan float switch, Aquastop hose',
        terms: ['szabalyozas/visszacsatolas'], lesson: 'fiz-alap/nyomas',
        what: 'A **mágnesszelep** engedi be a vizet; a **vízszintérzékelő** (nyomáskapcsoló) egy csövön át a víz nyomásából méri, mennyi víz van a gépben. Ha valahol szivárgás van, a víz a gép alján lévő **gyűjtőtálcába** folyik, ahol egy **úszó** felemelkedik, és egy kapcsolót nyom meg: a gép ekkor elzárja a vizet, és bekapcsolja a leeresztő szivattyút. Az **Aquastop** tömlő a csapnál lévő szelepházzal még a tömlő kilyukadása ellen is véd.',
        madeOf: 'Mágnesszelep tekerccsel és membránnal; nyomáskapcsoló membránnal és mikrokapcsolóval; habanyag úszó, mikrokapcsoló, műanyag tálca; kettős falú tömlő, a csap felőli végén egy biztonsági szeleppel.',
        how: 'A szelepet és a nyomáskapcsolót fröccsöntött alkatrészekből szerelik össze, a membránt gumiból préselik. Minden kész gépet vízzáróság- és szivárgásvédelmi teszten ellenőriznek.',
        uni: 'A vízszintmérés hidrosztatikai elven működik: a zsompból induló légcsőben a bezárt levegő nyomása `Δp = ρ·g·h`, néhány cm vízoszlopnál csak néhány száz Pa; ezt egy membrános érzékelő vagy (újabban) elektronikus nyomásszenzor alakítja jellé. Az árvízvédelem **hibabiztos** kialakítású: a vízbeengedéshez folyamatos áram kell, és az úszókapcsoló ezt **hardveresen** megszakítja, a szoftvertől függetlenül. A kettős falú Aquastop tömlőben a belső cső sérülésekor a köpenybe szökő víz a gép tálcájába jut, és az úszó a csapnál lévő szelepet is lezárja.',
        fact: 'A háztartási vízkárok egyik gyakori oka a mosó- és mosogatógépek tömlőjének hibája; ezért sok gyártó a kettős falú, szelepes tömlőt alapfelszereltségként adja.'
      }
    ],
    uni: {
      text: 'A mosogatógép a **Sinner-kör** négy tényezőjével dolgozik: **kémia** (lúgos, enzimes mosogatószer), **hőmérséklet** (40–70 °C), **idő** és **mechanika** (permetezés). Ha az egyiket csökkentjük, a többit növelni kell: az ECO program kisebb hőmérséklet mellett hosszabb ideig dolgozik. **Energia:** egy programban a hőigény nagy része a víz és az edények felmelegítése, `Q = m·c·ΔT`; a keringtetés miatt kevés víz (egy-egy szakaszra néhány liter) elég, ezért egy teli modern gép jellemzően kevesebb vizet használ, mint a folyó víz alatti kézi mosogatás. **Hidraulika:** centrifugálszivattyú, `P = ρ·g·Q·H/η`; affinitási törvények: `Q ∝ n`, `H ∝ n²`, `P ∝ n³`. A szórókar a **perdülettétel** alapján forog. **Vízkémia:** ioncsere `2 R–SO₃Na + Ca²⁺ ⇌ (R–SO₃)₂Ca + 2 Na⁺`, regenerálás tömény NaCl-oldattal. **Szárítás:** kondenzációs (a forró edényről a pára a hűvösebb tartályfalon csapódik le), automatikus ajtónyitással vagy **zeolitos** (a zeolit a vízgőz megkötésekor hőt ad le, a következő programban felfűtve regenerálódik). **Szabályozás:** állapotgép, zavarosság- és vízszintérzékelés, hibabiztos árvízvédelem.',
      terms: ['fizika-bsc/elso-fotetel', 'fizika-bsc/impulzusmomentum', 'kemia-bsc/egyensulyi-allando', 'kemia-bsc/ph', 'szerves-kemia/lipid', 'szabalyozas/vezerles-szabalyozas', 'szabalyozas/ketallasu']
    },
    steps: [
      { icon: '🚪', title: '1. Bepakolás és indítás', text: 'Az edényeket a **kosarakba** tesszük, a tablettát az **adagolóba**. Ajtó csukva, program kiválasztva: a **vezérlő** átveszi az irányítást.', parts: ['kosarak', 'adagolo', 'ajto', 'vezerlo'] },
      { icon: '🚰', title: '2. Vízbevezetés és lágyítás', text: 'A **mágnesszelep** kinyit, a víz a **vízlágyító** gyantáján át a tartályba folyik. A **vízszintérzékelő** jelzi, amikor elég víz van.', parts: ['arvizvedelem', 'vizlagyito', 'tartaly'] },
      { icon: '🔄', title: '3. Előmosás', text: 'A **keringető szivattyú** hidegen keringeti a vizet: a **szórókarok** lemossák a laza maradékokat, a **szűrők** felfogják. Utána a **leeresztő szivattyú** kiüríti a gépet.', parts: ['keringeto', 'szorokar', 'szurok', 'leereszto'] },
      { icon: '🔥', title: '4. Fő mosás melegen', text: 'Friss víz jön, az **adagoló** kinyílik, a tabletta feloldódik. A **fűtés** felmelegíti a vizet, a lúg és az enzimek bontják a szennyeződést.', parts: ['adagolo', 'futes', 'keringeto'] },
      { icon: '💦', title: '5. Permetezés', text: 'A **szórókarok** forognak, és minden kosarat végigpásztáznak. A **szűrő** folyamatosan kiszedi a vízből az ételdarabokat.', parts: ['szorokar', 'kosarak', 'szurok'] },
      { icon: '🧪', title: '6. Öblítések', text: 'Ürítés után tiszta vízzel öblít. Az utolsó, meleg öblítéskor az **adagoló** öblítőszert ad a vízhez, hogy ne maradjon cseppnyom.', parts: ['leereszto', 'adagolo', 'futes'] },
      { icon: '🌬️', title: '7. Szárítás', text: 'A forró edényekről elpárolgó víz a hűvösebb **tartályfalon** lecsapódik és lefolyik. Sok gép ilyenkor résnyire kinyitja az **ajtót**.', parts: ['tartaly', 'ajto'] },
      { icon: '🛡️', title: '8. Végig: biztonság', text: 'Ha szivárgás van, a tálcában felemelkedő úszó jelez: az **árvízvédelem** elzárja a vizet, a **vezérlő** leállítja a programot, és bekapcsolja a leeresztő szivattyút.', parts: ['arvizvedelem', 'vezerlo', 'leereszto'] }
    ],
    history: [
      { year: '1850', text: 'Joel **Houghton** (USA) szabadalmat kap egy fából készült, kézi hajtókarral működtetett „asztali edénymosó gépre”. Lassú és megbízhatatlan volt, de ez az első szabadalmaztatott mosogatógép.' },
      { year: '1886', text: 'Josephine **Cochrane** amerikai feltaláló szabadalmat kap mosogatógépére (december 28.): ebben már **víznyomás** tisztította az edényeket, amelyek méretre szabott rekeszekben álltak.' },
      { year: '1893', text: 'A chicagói világkiállításon Cochrane gépei mossák el a vendéglők edényeit, és díjat nyernek; vevői eleinte főleg **szállodák és éttermek**.' },
      { year: '1929', text: 'A **Miele** bemutatja Európa első elektromos mosogatógépét: egy kerek fémkádat, amelyben egy propeller szórta a vizet. Melegvíz-vezeték híján kézzel kellett feltölteni.' },
      { year: '1960', text: 'Megjelennek a **teljesen automata**, elöltöltős, forgó szórókaros háztartási gépek (a Miele ebben az évben dobja piacra ilyen gépét); a mosogatógép kezd elterjedni az otthonokban.' },
      { year: '1990-es évek', text: 'A mechanikus programkapcsolókat **mikrovezérlős** elektronika váltja; megjelennek a többféle érzékelővel önállóan „döntő” automatikus programok.' },
      { year: '2008', text: 'Megjelenik a **zeolitos szárítás**: a gép aljában lévő ásványi szemcsék a pára megkötésekor hőt adnak le, így kevesebb energiával szárítanak.' },
      { year: '2021', text: 'Az EU **új, átskálázott energiacímkéje** (A–G) a mosogatógépekre is érvényes lesz; a címke az ECO program energia- és vízfogyasztását és hosszát is feltünteti.' }
    ],
    quiz: [
      { q: 'Mi forgatja a mosogatógép szórókarjait?', options: ['A ferdén kiáramló víz visszalökő ereje', 'Egy külön villanymotor minden karban', 'A fűtőelem hője, mint egy hőlégturbinát', 'A kosarak mozgása'], answer: 0, explain: 'A fúvókák ferdén állnak, így a kiáramló víz reakcióereje forgatónyomatékot ad, mint egy kerti locsolónál. A szórókaroknak nincs saját motorja.' },
      { q: 'Miért kell regenerálósót tenni a mosogatógépbe?', options: ['Ezzel regenerálódik a vízlágyító gyantája, hogy újra megkösse a kalciumot', 'Hogy sósabbak legyenek az edények, és ne tapadjon rájuk zsír', 'Hogy a mosogatószer jobban habozzon és oldódjon', 'Hogy a víz gyorsabban felmelegedjen, mert a sós víz jobban vezet'], answer: 0, explain: 'Az ioncserélő gyanta a kemény víz kalcium- és magnéziumionjait nátriumra cseréli. Ha megtelt, a tömény NaCl-oldat visszacseréli, és a gyanta újra használható. A só nem kerül az edényekre.' },
      { q: 'Miért nem szabad kézi mosogatószert tenni a mosogatógépbe?', options: ['Mert erősen habzik: a hab levegőt visz a szivattyúba, és ki is folyhat', 'Mert túl savas, és idővel kimarja a rozsdamentes acél tartályt', 'Mert nem oldódik fel a mosogatógép forró vizében', 'Mert eltömíti a sótartályt, és tönkreteszi a vízlágyító gyantáját'], answer: 0, explain: 'A gépi mosogatószer szándékosan alig habzik. A kézi szer habja miatt a szivattyú levegőt szív, nem tud nyomást adni, és a hab az ajtónál ki is szivároghat.' },
      { q: 'Mi a gép alján lévő gyűjtőtálcában ülő úszó feladata?', options: ['Szivárgáskor felemelkedik, és lezárja a vízbevezetést', 'Méri a mosogatószer mennyiségét az adagolóban', 'Forgatja az alsó szórókart a víz áramlásával', 'Kiszűri az ételmaradékot, mielőtt a víz leeresztődik'], answer: 0, explain: 'Ha a gépből víz szivárog, az a tálcába folyik, az úszó felemelkedik és egy kapcsolót működtet: a vezérlő (a szoftvertől függetlenül is) elzárja a vizet, és bekapcsolja a leeresztő szivattyút.' },
      { q: 'Miért tart sokszor 3–4 óráig az ECO program?', options: ['Mert hűvösebb vízzel, de tovább áztatva ugyanolyan tiszta lesz kevesebb energiából', 'Mert közben többször is teljesen lecseréli a vizet, hogy tisztább legyen', 'Mert a szórókarok ilyenkor lassabban forognak, hogy kevésbé kopjanak', 'Mert a vízlágyító ilyenkor minden alkalommal regenerál'], answer: 0, explain: 'A tisztítás a vegyszer, a hőmérséklet, az idő és a mechanika együttese. Ha kevesebbet fűt a gép (ez a legnagyobb energiafogyasztó), több időt kell adnia a vegyszereknek, ezért hosszabb a program.' }
    ]
  });
})();
