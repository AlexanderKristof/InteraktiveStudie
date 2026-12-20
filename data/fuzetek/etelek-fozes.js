/* „Miért? Hogyan?” képes füzet – Mit eszünk? Ételek és főzés (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var CRUST = '#c8843a', WOOD = '#a8743a';
  function f1(n) { return (+n).toFixed(1); }
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, rx, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function C(x, y, r, f, sw) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function E(x, y, rx, ry, f, sw) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#fbf6ea', mix(c || '#fbf6ea', -0.06)]) + '"/>'; }
  function arr(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  function G(x, y, s, inner) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="' + f1(1.4 / s) + '" stroke-linejoin="round">' + inner + '</g>'; }
  function table(y) { return '<rect x="0" y="' + y + '" width="400" height="' + (300 - y) + '" fill="' + K.body(WOOD, { k: 0.15 }) + '"/><rect x="0" y="' + y + '" width="400" height="' + (300 - y) + '" fill="' + K.pat('wood', '#6a4422', { op: 0.5 }) + '"/><line x1="0" y1="' + y + '" x2="400" y2="' + y + '" stroke="' + INK + '" stroke-width="1.5"/>'; }
  function steam(x, y, n) { var h = ''; for (var i = 0; i < (n || 3); i++) h += '<path d="M' + (x + i * 14) + ' ' + y + ' c-6 -8 6 -12 0 -20 c-6 -8 6 -12 0 -20" stroke="#9aa4ae" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>'; return h; }
  /* ételek (0,0 középpont, s méret) */
  function bread(x, y, s) {
    return G(x, y, s, '<path d="M-50 10 C-56 -20 -30 -36 0 -36 C30 -36 56 -20 50 10 Z" fill="' + K.body(CRUST, { k: 0.3 }) + '"/>' +
      '<path d="M-30 -18 l12 -10 M-8 -22 l12 -10 M14 -22 l12 -10" stroke="#f4d8a0" stroke-width="4" stroke-linecap="round"/><path d="M-50 10 H50" stroke-width="2"/>');
  }
  function apple(x, y, r, c) {
    return C(x, y, r, K.ball(c || '#d8402a', { k: 0.35 }), 1.4) + '<path d="M' + x + ' ' + (y - r) + ' q1 -' + f1(r * 0.5) + ' 4 -' + f1(r * 0.6) + '" stroke="#5a3a1a" stroke-width="2" fill="none"/>' +
      '<path d="M' + (x + 2) + ' ' + f1(y - r * 1.2) + ' q' + f1(r * 0.6) + ' -' + f1(r * 0.4) + ' ' + f1(r * 0.8) + ' 0 q-' + f1(r * 0.4) + ' ' + f1(r * 0.3) + ' -' + f1(r * 0.8) + ' 0 Z" fill="#5aa84a" stroke="' + INK + '" stroke-width="1"/>';
  }
  function pepper(x, y, s, c) {
    return G(x, y, s, '<path d="M-14 -14 C-24 -10 -24 20 -10 34 C-4 40 4 40 10 34 C24 20 24 -10 14 -14 C8 -18 -8 -18 -14 -14 Z" fill="' + K.body(c || '#d8302a', { k: 0.3 }) + '"/>' +
      '<path d="M-2 -16 C-2 -24 2 -28 8 -30" stroke="#3a7a2a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-8 -14 Q0 -20 8 -14" fill="#4a9a3a"/><path d="M-12 -2 Q-14 12 -8 24" stroke="#ffffff" stroke-width="3" fill="none" opacity=".6"/>');
  }
  function carrot(x, y, s, rot) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="' + f1(1.4 / s) + '" stroke-linejoin="round">' +
      '<path d="M-8 -30 C-10 -10 -4 20 0 34 C4 20 10 -10 8 -30 Z" fill="' + K.body('#f08a24', { k: 0.25 }) + '"/><path d="M-4 -16 h5 M-3 -2 h5 M-2 12 h4" stroke-width="1"/>' +
      '<path d="M-2 -30 C-10 -40 -10 -46 -8 -50 M0 -30 V-52 M2 -30 C10 -40 10 -46 8 -50" stroke="#3a8a2a" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
  }
  function lemon(x, y, s) { return G(x, y, s, '<path d="M-30 0 C-30 -18 -12 -22 0 -22 C12 -22 30 -18 30 0 C30 18 12 22 0 22 C-12 22 -30 18 -30 0 Z" fill="' + K.ball('#f2d230', { k: 0.35 }) + '"/><path d="M-30 0 l-6 -2 M30 0 l6 -2" stroke-width="2"/>'); }
  function tomato(x, y, r) { return C(x, y, r, K.ball('#e8402a', { k: 0.35 }), 1.4) + '<path d="M' + (x - 8) + ' ' + (y - r + 2) + ' l8 4 l8 -4 l-4 6 l6 4 l-10 -2 l-10 2 l6 -4 Z" fill="#3a8a2a" stroke="' + INK + '" stroke-width="1"/>'; }
  function potato(x, y, s) { return G(x, y, s, '<path d="M-28 0 C-30 -16 -10 -22 6 -20 C24 -18 32 -6 28 8 C24 20 4 22 -10 18 C-22 14 -27 10 -28 0 Z" fill="' + K.ball('#c8a060', { k: 0.3 }) + '"/><circle cx="-8" cy="-6" r="1.6" fill="#7a5a2a"/><circle cx="12" cy="4" r="1.6" fill="#7a5a2a"/><circle cx="0" cy="10" r="1.4" fill="#7a5a2a"/>'); }
  function onion(x, y, s) { return G(x, y, s, '<path d="M0 -30 C4 -20 26 -14 26 6 C26 22 12 28 0 28 C-12 28 -26 22 -26 6 C-26 -14 -4 -20 0 -30 Z" fill="' + K.ball('#c87a4a', { k: 0.3 }) + '"/><path d="M-12 -6 Q-14 10 -6 24 M12 -6 Q14 10 6 24 M0 -20 V26" stroke="#8a4a2a" stroke-width="1.2" fill="none"/>'); }
  function fish(x, y, s, c) { return G(x, y, s, '<path d="M-30 0 C-18 -16 14 -16 24 0 C14 16 -18 16 -30 0 Z" fill="' + K.body(c || '#8ab0c8', { k: 0.3 }) + '"/><path d="M24 0 L40 -12 L36 0 L40 12 Z" fill="' + (c || '#8ab0c8') + '"/><circle cx="-18" cy="-3" r="2.4" fill="' + INK + '"/><path d="M-8 -8 Q-4 0 -8 8" fill="none"/>'); }
  function egg(x, y, s) { return G(x, y, s, '<path d="M-26 4 C-30 -14 -10 -22 4 -18 C22 -22 32 -6 24 8 C18 22 -20 22 -26 4 Z" fill="#ffffff"/><circle cx="0" cy="0" r="10" fill="' + K.ball('#f2b81a', { k: 0.35 }) + '"/>'); }
  function corn(x, y, s) {
    var g = '<path d="M-10 -30 C-14 0 -12 24 0 32 C12 24 14 0 10 -30 C6 -38 -6 -38 -10 -30 Z" fill="' + K.body('#f2c42a', { k: 0.3 }) + '"/>', i;
    for (i = -24; i < 28; i += 7) g += '<path d="M-10 ' + i + ' H10" stroke="#c89a1a" stroke-width="1"/>';
    return G(x, y, s, g + '<path d="M0 34 C-20 20 -22 -10 -16 -30 M0 34 C20 20 22 -10 16 -30" stroke="#5aa84a" stroke-width="4" fill="none"/>');
  }
  function plate(x, y, r) { return K.shadow(x + 4, y + r * 0.95, r * 0.9, r * 0.12, 0.18) + C(x, y, r, K.grad('r', ['#ffffff', '#eef0f2', '#d8dcdf'], { r: 0.6 }), 1.6) + '<circle cx="' + x + '" cy="' + y + '" r="' + f1(r * 0.8) + '" fill="none" stroke="#c8ccd0" stroke-width="1.2"/>'; }

  /* ---------- Borító ---------- */
  var cover = K.svg(K.sky('#ffe6c8', '#fff6ea') +
    '<path d="M0 0 H400 V30 Q380 46 360 30 Q340 46 320 30 Q300 46 280 30 Q260 46 240 30 Q220 46 200 30 Q180 46 160 30 Q140 46 120 30 Q100 46 80 30 Q60 46 40 30 Q20 46 0 30 Z" fill="#d8402a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 0 H400 V30 Q380 46 360 30 Q340 46 320 30 Q300 46 280 30 Q260 46 240 30 Q220 46 200 30 Q180 46 160 30 Q140 46 120 30 Q100 46 80 30 Q60 46 40 30 Q20 46 0 30 Z" fill="' + K.pat('dots', '#ffffff', { op: 0.6 }) + '"/>' +
    table(220) +
    /* bogrács háromlábon */
    '<path d="M60 220 L140 60 L220 220 M140 60 L148 214" fill="none" stroke="#5a3a1a" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M140 60 V112" stroke="' + INK + '" stroke-width="2"/>' +
    P('M96 120 H184 C184 170 160 196 140 196 C120 196 96 170 96 120 Z', K.body('#3a3a3a', { k: 0.35 }), 1.8) + E(140, 120, 44, 8, '#c8502a', 1.6) +
    '<path d="M100 120 Q140 92 180 120" stroke="' + INK + '" stroke-width="2" fill="none"/>' + steam(122, 104, 3) +
    '<g>' + [[110, 214], [130, 208], [150, 210], [170, 214]].map(function (p) { return '<path d="M' + p[0] + ' 224 C' + (p[0] - 8) + ' 210 ' + (p[0] + 2) + ' 202 ' + p[0] + ' ' + (p[1] - 14) + ' C' + (p[0] + 10) + ' 206 ' + (p[0] + 10) + ' 216 ' + p[0] + ' 224 Z" fill="#f08a24" stroke="#a8401a" stroke-width="1"/>'; }).join('') + '</g>' +
    bread(300, 230, 1.1) + apple(240, 250, 18) + pepper(352, 260, 0.8) + tomato(214, 270, 14) + carrot(380, 200, 0.7, 30),
    'Borító: bogrács fő háromlábon a tűz felett, mellette friss kenyér, alma, paprika, paradicsom és sárgarépa');

  /* ---------- 1. Miért eszünk? ---------- */
  var p1 = K.svg(paper('#f4f8ee') +
    K.shadow(200, 282, 40, 6) + K.human(200, 280, 170, { c: '#e8a33a', p: '#3d4a66', hair: '#8a5a2a' }) +
    plate(76, 236, 40) + apple(66, 228, 11) + carrot(90, 236, 0.45, 70) + egg(70, 252, 0.4) +
    arr(118, 230, 168, 200, '#3a8a5a', 2.6) +
    L(200, 106, 240, 40, 'agy: gondolkodás', 'start') +
    L(204, 150, 270, 120, 'energia a játékhoz', 'start') +
    L(223, 175, 270, 190, 'izmok: erő', 'start') +
    L(208, 250, 270, 260, 'csontok: növekedés', 'start') +
    L(76, 222, 40, 160, 'étel = „üzemanyag”', 'start'),
    'Egy gyerek, mellette egy tányér étellel; nyíl mutatja, hogy az ételből lesz az energia, az izom, a csont, és ez kell az agynak is');

  /* ---------- 2. Okostányér ---------- */
  function wedge(cx, cy, r, a1, a2, c) {
    var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1), x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    return P('M' + cx + ' ' + cy + ' L' + f1(x1) + ' ' + f1(y1) + ' A' + r + ' ' + r + ' 0 0 1 ' + f1(x2) + ' ' + f1(y2) + ' Z', c, 1.4);
  }
  var PI = Math.PI;
  var p2 = K.svg(paper('#f8f4ea') +
    plate(170, 154, 118) +
    wedge(170, 154, 96, PI, PI * 1.5, '#cfe8b8') + wedge(170, 154, 96, PI / 2, PI, '#f8d8c8') +
    wedge(170, 154, 96, PI * 1.5, PI * 2, '#f2e2b0') + wedge(170, 154, 96, 0, PI / 2, '#f0d0d0') +
    /* zöldség */
    G(120, 104, 0.9, '<path d="M-6 20 V0 M6 20 V0" stroke="#4a7a2a" stroke-width="6"/><circle cx="-12" cy="-4" r="12" fill="#4a9a3a"/><circle cx="8" cy="-8" r="13" fill="#5aa84a"/><circle cx="-2" cy="-18" r="11" fill="#4a9a3a"/>') +
    pepper(150, 92, 0.6) + carrot(98, 140, 0.5, -60) +
    /* gyümölcs */
    apple(112, 196, 16) + G(148, 214, 1, '<path d="M-20 -6 C-10 10 14 10 22 -8 C14 2 -8 2 -20 -6 Z" fill="' + K.body('#f2d230') + '"/>') +
    '<g>' + [[140, 182], [150, 186], [145, 176], [155, 178], [136, 190]].map(function (p) { return C(p[0], p[1], 5, '#8a4ab0', 1); }).join('') + '</g>' +
    /* gabona */
    G(214, 100, 0.9, '<path d="M-22 -18 C-26 -30 -6 -32 0 -24 C6 -32 26 -30 22 -18 V20 H-22 Z" fill="' + K.body('#e8c890', { k: 0.2 }) + '"/><path d="M-18 -14 V16 H18 V-14" fill="none" stroke="' + CRUST + '" stroke-width="3"/>') +
    '<g fill="#f6f0dc" stroke="' + INK + '" stroke-width=".8">' + [[234, 130], [242, 124], [248, 134], [228, 138], [240, 140], [252, 122]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="4" ry="2"/>'; }).join('') + '</g>' +
    /* fehérje */
    fish(222, 210, 0.75, '#e8a07a') + egg(200, 180, 0.55) +
    '<g>' + [[246, 186], [254, 194], [244, 198], [258, 182]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="5" ry="3.4" fill="#a8502a" stroke="' + INK + '" stroke-width=".8"/>'; }).join('') + '</g>' +
    /* víz, tej */
    P('M314 70 H350 L346 140 H318 Z', K.grad('l', ['#e8f4fc', '#9cc4e4'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6) + '<path d="M316 84 H348" stroke="#5a9ad8" stroke-width="1.2"/>' +
    P('M318 200 H352 V244 Q352 250 346 250 H324 Q318 250 318 244 Z', '#ffffff', 1.6) + '<path d="M352 210 q14 0 14 12 q0 12 -14 12" stroke="' + INK + '" stroke-width="2" fill="none"/>' +
    L(100, 104, 40, 30, 'zöldség', 'middle') +
    L(112, 210, 40, 280, 'gyümölcs', 'middle') +
    L(214, 96, 250, 34, 'gabona: kenyér,\nrizs, tészta', 'middle') +
    L(232, 210, 250, 280, 'hús, hal, tojás, bab', 'middle') +
    L(332, 110, 376, 50, 'víz', 'middle') +
    L(335, 226, 376, 180, 'tej, joghurt', 'end'),
    'Egészséges tányér: a fele zöldség és gyümölcs, negyede gabona (kenyér, rizs, tészta), negyede hús, hal, tojás vagy bab; mellette egy pohár víz és egy bögre tej');

  /* ---------- 3. Vitaminok ---------- */
  function vbadge(x, y, l, c) { return C(x, y, 13, c || '#5a8ac8', 1.3) + T(x, y + 5, l, { s: 14, w: 700, c: '#ffffff' }); }
  var p3 = K.svg(paper('#fdf6e8') +
    carrot(60, 110, 0.9, -20) + vbadge(86, 70, 'A', '#f08a24') +
    pepper(160, 112, 1.1) + vbadge(186, 74, 'C', '#d8402a') +
    lemon(260, 112, 1.1) + vbadge(296, 80, 'C', '#d8402a') +
    K.sun(350, 90, 20) + vbadge(376, 60, 'D', '#e0a020') +
    fish(70, 226, 1.2, '#8ab0c8') + vbadge(106, 196, 'D', '#e0a020') +
    G(180, 226, 1, '<path d="M-36 -20 C-40 -36 -10 -40 0 -30 C10 -40 40 -36 36 -20 V20 H-36 Z" fill="' + K.body('#a8743a', { k: 0.2 }) + '"/><rect x="-36" y="-20" width="72" height="40" fill="' + K.pat('dots', '#5a3a1a', { op: 0.6 }) + '"/>') + vbadge(212, 196, 'B', '#5a8ac8') +
    G(290, 226, 1, '<path d="M-14 -34 H14 V-22 L22 -10 V34 H-22 V-10 L-14 -22 Z" fill="#ffffff"/><path d="M-22 4 H22" stroke="#5a9ad8" stroke-width="6"/>') + vbadge(318, 196, 'D', '#e0a020') +
    L(48, 128, 30, 160, 'sárgarépa', 'start') +
    L(160, 130, 150, 160, 'paprika', 'end') +
    L(260, 128, 260, 160, 'citrom', 'middle') +
    L(350, 110, 350, 160, 'napfény', 'middle') +
    L(60, 236, 40, 282, 'hal', 'middle') +
    L(180, 240, 180, 282, 'teljes kiőrlésű kenyér', 'middle') +
    L(290, 240, 330, 282, 'tej', 'middle'),
    'Vitaminforrások betűjellel: sárgarépa (A), paprika és citrom (C), napfény, hal és tej (D), teljes kiőrlésű kenyér (B)');

  /* ---------- 4. Szent-Györgyi és a paprika ---------- */
  var p4 = K.svg(paper('#eef3f6') +
    '<rect x="0" y="0" width="400" height="190" fill="' + K.grad('l', ['#e8eef2', '#d8e2e8']) + '"/>' +
    R(0, 190, 400, 110, K.body('#c8ccd0', { k: 0.1 }), 0, 1.4) +
    /* polc üvegekkel */
    R(250, 40, 140, 8, WOOD, 1, 1.2) + P('M262 40 V18 H274 V40 Z', '#cfe4f4', 1.2) + P('M290 40 V12 H306 V40 Z', '#f8d8c8', 1.2) + P('M322 40 V22 H340 V40 Z', '#d8f0d0', 1.2) +
    K.human(110, 278, 170, { c: '#f4f6f8', p: '#3d4a66', hair: '#d8d8d8' }) +
    R(170, 170, 220, 14, K.body(WOOD, { k: 0.2 }), 2, 1.4) + '<path d="M184 184 V290 M376 184 V290" stroke="' + INK + '" stroke-width="5"/>' +
    pepper(210, 140, 0.9) + pepper(250, 146, 0.75, '#c8282a') +
    /* lombik */
    P('M300 100 V120 L282 162 Q280 170 288 170 H332 Q340 170 338 162 L320 120 V100 Z', K.grad('l', ['#f4fafe', '#cfe4f4']), 1.5) +
    P('M288 150 L284 162 Q282 168 288 168 H332 Q338 168 336 162 L332 150 Z', '#f2b84a', 1) + '<circle cx="306" cy="158" r="3" fill="#ffffff"/>' +
    /* kémcsőtartó */
    R(346, 150, 40, 20, K.body(WOOD), 2, 1.2) + [354, 366, 378].map(function (x, i) { return P('M' + (x - 4) + ' 110 V158 Q' + x + ' 166 ' + (x + 4) + ' 158 V110 Z', ['#f8d8a8', '#f2c060', '#ffffff'][i], 1); }).join('') +
    T(200, 230, 'Szeged, 1930-as évek', { s: 13, w: 700, c: '#3a4a5a' }) +
    L(110, 140, 80, 60, 'Szent-Györgyi Albert', 'middle') +
    L(210, 130, 210, 70, 'szegedi paprika', 'middle') +
    L(310, 156, 290, 250, 'lombik', 'middle') +
    L(366, 130, 360, 250, 'kémcsövek', 'middle'),
    'Szent-Györgyi Albert laboratóriumi köpenyben; az asztalon piros paprikák, egy lombik sárga folyadékkal és kémcsövek');

  /* ---------- 5. Búzából kenyér ---------- */
  function wheat(x, y, s) {
    var g = '<path d="M0 40 V-30" stroke="#c8a040" stroke-width="3"/>', i;
    for (i = 0; i < 5; i++) g += '<ellipse cx="-5" cy="' + (-26 + i * 9) + '" rx="4" ry="6" transform="rotate(-25 -5 ' + (-26 + i * 9) + ')" fill="#e8c860"/><ellipse cx="5" cy="' + (-26 + i * 9) + '" rx="4" ry="6" transform="rotate(25 5 ' + (-26 + i * 9) + ')" fill="#e8c860"/>';
    return G(x, y, s, g + '<path d="M0 -34 V-48 M-4 -30 L-10 -46 M4 -30 L10 -46" stroke="#c8a040" stroke-width="1"/>');
  }
  function bowl(x, y, dough) {
    return E(x, y - 6, 34, 8, '#e8dcc8', 1.3) + (dough ? P('M' + (x - 30) + ' ' + (y - 6) + ' C' + (x - 30) + ' ' + (y - 6 - dough) + ' ' + (x + 30) + ' ' + (y - 6 - dough) + ' ' + (x + 30) + ' ' + (y - 6) + ' Z', K.ball('#f4e2c0', { k: 0.25 }), 1.3) : '') +
      P('M' + (x - 36) + ' ' + (y - 6) + ' H' + (x + 36) + ' C' + (x + 34) + ' ' + (y + 18) + ' ' + (x + 18) + ' ' + (y + 24) + ' ' + x + ' ' + (y + 24) + ' C' + (x - 18) + ' ' + (y + 24) + ' ' + (x - 34) + ' ' + (y + 18) + ' ' + (x - 36) + ' ' + (y - 6) + ' Z', K.body('#5a8ac8', { k: 0.25 }), 1.5);
  }
  function num(x, y, n) { return C(x, y, 10, '#c0612b', 1.2) + T(x, y + 4.5, String(n), { s: 12, w: 700, c: '#ffffff' }); }
  var p5 = K.svg(paper('#fbf5e6') +
    /* 1 búza */
    wheat(50, 80, 1) + wheat(66, 84, 0.9) + wheat(36, 86, 0.85) + num(20, 30, 1) +
    /* 2 malom */
    P('M178 130 L186 64 H214 L222 130 Z', K.body('#e8dcc8', { k: 0.2 }), 1.5) + P('M182 66 L200 46 L218 66 Z', '#c0503a', 1.4) + R(194, 110, 12, 20, WOOD, 1, 1.1) +
    '<g transform="translate(200 62)" stroke="' + INK + '" stroke-width="1.3">' + [0, 90, 180, 270].map(function (a) { return '<path d="M0 0 L46 -6 L46 6 Z" fill="#f6f0e0" transform="rotate(' + (a + 30) + ')"/>'; }).join('') + C(0, 0, 4, '#5a3a1a', 1) + '</g>' + num(160, 146, 2) +
    /* 3 liszt */
    P('M310 130 C300 110 304 80 316 70 L312 60 H348 L344 70 C356 80 360 110 350 130 Z', K.body('#f4f0e6', { k: 0.15 }), 1.5) + T(330, 110, 'LISZT', { s: 11, w: 700, c: '#7a5a2a' }) +
    '<path d="M300 130 q30 -10 60 0" fill="#ffffff" stroke="' + INK + '" stroke-width="1"/>' + num(290, 30, 3) +
    /* 4 dagasztás */
    bowl(330, 250, 12) + '<path d="M312 232 q10 -14 22 -4 M330 236 q10 -14 20 -2" stroke="#f1c7a1" stroke-width="7" fill="none" stroke-linecap="round"/>' + num(376, 186, 4) +
    /* 5 kelesztés */
    bowl(200, 250, 34) + '<path d="M176 230 q4 -6 8 0 M206 224 q4 -6 8 0" stroke="#c8a878" stroke-width="1" fill="none"/>' + num(150, 180, 5) +
    /* 6 sütés */
    R(26, 196, 96, 80, K.body('#c8642a', { k: 0.2 }), 40, 1.6) + '<rect x="26" y="196" width="96" height="80" rx="40" fill="' + K.pat('bricks', '#7a2a1a', { op: 0.6 }) + '"/>' +
    P('M48 276 V246 Q74 222 100 246 V276 Z', '#2a1a10', 1.3) + bread(74, 268, 0.4) + '<path d="M60 270 q6 -10 12 0 q6 -10 12 0" stroke="#f08a24" stroke-width="2" fill="none"/>' + num(20, 180, 6) +
    arr(92, 70, 160, 80, '#c0612b', 2.6) + arr(244, 80, 296, 80, '#c0612b', 2.6) + arr(330, 150, 330, 206, '#c0612b', 2.6) + arr(286, 246, 244, 246, '#c0612b', 2.6) + arr(156, 246, 128, 246, '#c0612b', 2.6) +
    L(50, 60, 90, 30, 'búzakalász', 'start') +
    L(214, 110, 240, 130, 'malom', 'start') +
    L(330, 90, 368, 34, 'liszt', 'middle') +
    L(318, 236, 270, 186, 'dagasztás:\nliszt, víz, só,\nélesztő', 'middle') +
    L(200, 262, 200, 280, 'kelesztés', 'middle') +
    L(74, 260, 74, 160, 'sütés a kemencében', 'middle'),
    'A kenyér útja hat lépésben: búzakalász, malom, liszt, dagasztás, kelesztés, sütés a kemencében');

  /* ---------- 6. Miért lyukacsos? ---------- */
  var p6 = K.svg(paper('#fdf4e2') +
    P('M30 250 C20 160 50 70 150 70 C250 70 280 160 270 250 Z', K.body(CRUST, { k: 0.3 }), 1.8) +
    P('M42 244 C34 166 62 84 150 84 C238 84 266 166 258 244 Z', K.grad('l', ['#fbf0d8', '#f0dcb0']), 1.2) +
    '<g fill="#e0c896" stroke="#c8a060" stroke-width="1">' + [[90, 120, 8], [130, 110, 5], [180, 126, 9], [220, 150, 6], [100, 170, 10], [150, 160, 6], [200, 200, 9], [80, 220, 6], [130, 214, 8], [236, 214, 5], [170, 230, 4], [60, 180, 4]].map(function (c) { return '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="' + c[2] + '" ry="' + f1(c[2] * 0.7) + '"/>'; }).join('') + '</g>' +
    /* nagyító kör */
    '<path d="M186 130 L292 90" stroke="' + INK + '" stroke-width="1" stroke-dasharray="3 3"/>' + C(180, 126, 12, 'none', 1.4) +
    C(330, 120, 58, '#fffaf0', 1.8) +
    '<g stroke="' + INK + '" stroke-width="1">' + [[310, 100], [338, 140], [354, 104]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="9" ry="7" fill="#e8d890"/><ellipse cx="' + (p[0] + 9) + '" cy="' + (p[1] - 6) + '" rx="4.5" ry="3.5" fill="#e8d890"/>'; }).join('') + '</g>' +
    '<g fill="#ffffff" stroke="#5a9ad8" stroke-width="1.3">' + [[316, 136, 5], [298, 124, 4], [330, 92, 4], [350, 128, 3], [366, 140, 4], [340, 160, 3]].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '"/>'; }).join('') + '</g>' +
    L(100, 80, 40, 40, 'kéreg', 'middle') +
    L(120, 240, 120, 282, 'bél', 'middle') +
    L(100, 170, 20, 140, 'lyukak', 'start') +
    L(310, 100, 280, 40, 'élesztőgomba', 'middle') +
    L(366, 140, 358, 200, 'szén-dioxid\nbuborék', 'middle'),
    'Egy kenyérszelet kéreggel, béllel és lyukakkal; nagyítva: apró élesztőgombák, amelyek szén-dioxid-buborékokat termelnek');

  /* ---------- 7. Főzés ---------- */
  var p7 = K.svg(paper('#f4f1ec') +
    R(10, 210, 380, 90, K.body('#d8dadc', { k: 0.1 }), 2, 1.6) + R(10, 200, 380, 12, '#3a3a3a', 2, 1.2) +
    /* lábas */
    '<g>' + [80, 96, 112, 128, 144].map(function (x) { return '<path d="M' + x + ' 200 C' + (x - 6) + ' 190 ' + (x + 2) + ' 184 ' + x + ' 178 C' + (x + 8) + ' 186 ' + (x + 8) + ' 194 ' + x + ' 200 Z" fill="#5a9ad8" stroke="#2a5a9a" stroke-width="1"/>'; }).join('') + '</g>' +
    P('M50 100 H170 V180 Q170 190 160 190 H60 Q50 190 50 180 Z', K.body('#a8acb2', { k: 0.3 }), 1.8) + '<path d="M50 108 H34 M170 108 H186" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
    E(110, 100, 60, 8, '#cfe4f4', 1.4) + '<g fill="#ffffff" stroke="#5a9ad8" stroke-width="1">' + [[80, 100], [100, 98], [126, 101], [146, 99]].map(function (p) { return C(p[0], p[1], 4, '#ffffff', 1); }).join('') + '</g>' +
    steam(86, 80, 3) +
    /* hőmérő */
    R(180, 40, 14, 120, '#ffffff', 7, 1.4) + C(187, 160, 10, '#e74c3c', 1.4) + '<rect x="184" y="56" width="6" height="104" fill="#e74c3c"/>' +
    '<path d="M194 56 h6 M194 80 h4 M194 104 h4 M194 128 h4" stroke="' + INK + '" stroke-width="1.2"/>' + T(204, 60, '100 °C', { s: 12, w: 700, a: 'start' }) +
    /* serpenyő tojással */
    E(300, 190, 70, 14, K.body('#3a3a3a', { k: 0.3 }), 1.6) + '<path d="M370 190 H398" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' +
    P('M260 186 C250 172 280 164 300 168 C330 162 346 180 330 190 C310 200 270 198 260 186 Z', '#ffffff', 1.2) + C(300, 180, 11, K.ball('#f2b81a', { k: 0.35 }), 1.2) +
    L(100, 60, 40, 30, 'gőz', 'middle') +
    L(126, 101, 230, 110, 'forrásban lévő víz\nbuborékai', 'start') +
    L(112, 190, 112, 240, 'láng', 'middle') +
    L(187, 160, 230, 150, 'hőmérő', 'start') +
    L(270, 184, 250, 250, 'megszilárdult\ntojásfehérje', 'middle') +
    L(304, 178, 356, 240, 'tojássárgája', 'middle'),
    'Lábasban forr a víz: buborékok és gőz, a hőmérő 100 fokot mutat; mellette serpenyőben tükörtojás, a fehérje már fehér és szilárd');

  /* ---------- 8. Gulyásleves ---------- */
  function meat(x, y) { return P('M' + (x - 8) + ' ' + (y - 6) + ' L' + (x + 6) + ' ' + (y - 8) + ' L' + (x + 9) + ' ' + (y + 5) + ' L' + (x - 6) + ' ' + (y + 7) + ' Z', K.body('#8a3a2a', { k: 0.25 }), 1.1); }
  var p8 = K.svg(K.sky('#fde8c8', '#fff8ec') +
    K.ground(244, { c: '#9ac06a', pat: 'grass' }) +
    '<path d="M110 244 L200 40 L290 244 M200 40 L206 240" fill="none" stroke="#5a3a1a" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M200 40 V92" stroke="' + INK + '" stroke-width="2"/>' +
    '<g>' + [170, 186, 202, 218, 234].map(function (x) { return '<path d="M' + x + ' 244 C' + (x - 8) + ' 226 ' + (x + 2) + ' 216 ' + x + ' 204 C' + (x + 12) + ' 218 ' + (x + 10) + ' 232 ' + x + ' 244 Z" fill="#f08a24" stroke="#a8401a" stroke-width="1"/>'; }).join('') + '</g>' +
    '<path d="M160 244 l80 -6 M160 238 l80 6" stroke="#6a4422" stroke-width="6" stroke-linecap="round"/>' +
    P('M140 104 H260 C260 170 230 204 200 204 C170 204 140 170 140 104 Z', K.body('#3a3a3a', { k: 0.35 }), 1.8) + E(200, 104, 60, 10, '#c8502a', 1.6) +
    '<path d="M144 104 Q200 70 256 104" stroke="' + INK + '" stroke-width="2" fill="none"/>' +
    meat(176, 102) + meat(220, 104) + C(196, 100, 5, '#f2e0a8', 1) + '<path d="M236 100 h10" stroke="#f08a24" stroke-width="4" stroke-linecap="round"/>' + steam(180, 86, 3) +
    /* hozzávalók a fűben */
    meat(40, 270) + meat(60, 262) + meat(56, 280) +
    onion(110, 268, 0.6) +
    R(282, 248, 26, 34, '#ffffff', 3, 1.3) + R(282, 248, 26, 8, '#c8302a', 2, 1.2) + '<rect x="285" y="262" width="20" height="16" fill="#d8402a"/>' +
    potato(340, 272, 0.65) + carrot(380, 262, 0.5, 70) +
    '<g fill="#f6e8c0" stroke="' + INK + '" stroke-width=".8">' + [[150, 280], [160, 286], [170, 278], [158, 272]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.4"/>'; }).join('') + '</g>' +
    L(200, 70, 120, 30, 'bogrács', 'end') +
    L(200, 136, 300, 70, 'gulyásleves', 'start') +
    L(50, 266, 20, 226, 'marhahús', 'start') +
    L(110, 262, 100, 200, 'vöröshagyma', 'middle') +
    L(160, 276, 200, 262, 'csipetke', 'start') +
    L(295, 260, 290, 196, 'pirospaprika', 'middle') +
    L(340, 266, 370, 200, 'burgonya', 'middle') +
    L(380, 262, 396, 238, 'répa', 'end'),
    'Bográcsban fővő gulyásleves háromlábon a tűz felett; a fűben a hozzávalók: marhahús, vöröshagyma, pirospaprika, burgonya, sárgarépa és csipetke');

  /* ---------- 9. Magyar ételek ---------- */
  var p9 = K.svg('<rect width="400" height="300" fill="#fbeee0"/>' +
    '<rect x="0" y="0" width="400" height="300" fill="' + K.pat('cross', '#e8b8a0', { op: 0.5, s: 2 }) + '"/>' +
    /* lecsó */
    plate(90, 90, 62) + '<g>' + [[70, 80], [100, 70], [110, 100], [80, 108], [92, 88]].map(function (p, i) { return '<path d="M' + (p[0] - 10) + ' ' + p[1] + ' q10 -8 20 0 q-10 6 -20 0 Z" fill="' + ['#d8402a', '#f2c42a', '#5aa84a', '#d8402a', '#f2c42a'][i] + '" stroke="' + INK + '" stroke-width="1"/>'; }).join('') + '</g>' +
    tomato(74, 96, 8) + tomato(106, 86, 7) +
    /* lángos */
    plate(300, 90, 62) + P('M256 90 C252 60 290 50 310 54 C344 58 352 86 344 104 C334 126 290 132 268 118 C256 110 258 100 256 90 Z', K.body('#e8b060', { k: 0.25 }), 1.4) +
    P('M272 86 C280 70 320 66 332 86 C336 100 300 112 280 104 Z', '#ffffff', 1) + '<g fill="#f2e0a0">' + [[290, 84], [300, 90], [312, 82], [296, 96], [318, 94]].map(function (p) { return '<rect x="' + p[0] + '" y="' + p[1] + '" width="8" height="2" transform="rotate(30 ' + p[0] + ' ' + p[1] + ')"/>'; }).join('') + '</g>' +
    /* rétes */
    plate(90, 220, 60) + [62, 92, 122].map(function (x) { return P('M' + (x - 14) + ' 204 H' + (x + 12) + ' C' + (x + 20) + ' 214 ' + (x + 20) + ' 230 ' + (x + 12) + ' 238 H' + (x - 14) + ' C' + (x - 20) + ' 228 ' + (x - 20) + ' 214 ' + (x - 14) + ' 204 Z', K.body('#f0c878', { k: 0.25 }), 1.2) + '<path d="M' + (x + 12) + ' 212 q-6 9 0 18" stroke="#c8843a" stroke-width="1.4" fill="none"/>'; }).join('') +
    '<g fill="#ffffff" opacity=".8">' + [[60, 210], [90, 208], [120, 212], [70, 222]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6"/>'; }).join('') + '</g>' +
    /* Dobos torta szelet */
    plate(300, 220, 60) +
    P('M262 246 L330 246 L330 196 L262 222 Z', '#f6e2b8', 1.4) +
    '<path d="M262 238 H330 M262 230 H330 M262 222 L330 222 M296 209 L330 206" stroke="#6a3a1a" stroke-width="3"/>' +
    P('M262 222 L330 196 L338 190 L268 214 Z', K.body('#d8902a', { k: 0.3 }), 1.3) +
    L(70, 80, 40, 20, 'lecsó', 'middle') +
    L(272, 70, 240, 24, 'lángos tejföllel, sajttal', 'middle') +
    L(62, 236, 30, 290, 'almás rétes', 'start') +
    L(268, 224, 200, 160, 'Dobos torta', 'middle') +
    L(296, 238, 216, 272, 'csokoládékrém', 'end'),
    'Négy tányér magyar étel: lecsó paprikával és paradicsommal, lángos tejföllel és sajttal, almás rétes, valamint egy szelet Dobos torta karamelltetővel');

  /* ---------- 10. Amerikából ---------- */
  var p10 = K.svg(K.sky('#cfe6f6', '#9cc8e8') +
    '<rect width="400" height="300" fill="' + K.pat('waves', '#ffffff', { op: 0.5 }) + '"/>' +
    P('M0 40 C40 30 80 50 90 80 C100 110 70 130 80 160 C90 190 110 210 100 250 C96 270 80 290 70 300 H0 Z', K.body('#b8d090', { k: 0.15 }), 1.6) +
    P('M400 30 C360 40 330 60 320 90 C312 120 330 150 320 180 C312 210 340 240 330 300 H400 Z', K.body('#e8d4a8', { k: 0.15 }), 1.6) +
    T(30, 30, 'AMERIKA', { s: 13, w: 700, c: '#3a5a2a', a: 'start' }) + T(390, 22, 'EURÓPA', { s: 13, w: 700, c: '#6a4a1a', a: 'end' }) +
    potato(36, 100, 0.7) + tomato(50, 148, 14) + pepper(28, 200, 0.6) + corn(64, 240, 0.7) +
    /* hajó */
    '<g transform="translate(196 150)" stroke="' + INK + '" stroke-width="1.5" stroke-linejoin="round">' +
    '<path d="M-56 0 H56 L44 22 H-44 Z" fill="' + K.body('#8a5a2a') + '"/><path d="M-10 0 V-70 M24 0 V-56" stroke-width="2.4"/>' +
    '<path d="M-8 -66 Q20 -48 -8 -10 Z M26 -52 Q48 -36 26 -8 Z" fill="#f6f0e0"/><path d="M-10 -70 l-16 6 l16 4" fill="#c0392b"/></g>' +
    arr(130, 220, 280, 220, '#c0612b', 3) + arr(140, 90, 270, 90, '#c0612b', 3) +
    T(205, 244, 'Kolumbusz utazásai után', { s: 12, w: 700, c: '#5a3a1a' }) +
    L(36, 100, 120, 40, 'burgonya', 'start') +
    L(50, 148, 110, 130, 'paradicsom', 'start') +
    L(28, 200, 110, 184, 'paprika', 'start') +
    L(64, 240, 100, 280, 'kukorica', 'start'),
    'Térképvázlat: Amerikából hajón érkezett Európába a burgonya, a paradicsom, a paprika és a kukorica');

  /* ---------- 11. Ízek ---------- */
  function shaker(x, y) { return P('M' + (x - 12) + ' ' + y + ' V' + (y - 34) + ' Q' + x + ' ' + (y - 46) + ' ' + (x + 12) + ' ' + (y - 34) + ' V' + y + ' Z', K.body('#f4f6f8', { k: 0.15 }), 1.4) + '<circle cx="' + (x - 4) + '" cy="' + (y - 38) + '" r="1.2" fill="' + INK + '"/><circle cx="' + (x + 4) + '" cy="' + (y - 38) + '" r="1.2" fill="' + INK + '"/><circle cx="' + x + '" cy="' + (y - 42) + '" r="1.2" fill="' + INK + '"/>' + T(x, y - 12, 'SÓ', { s: 9, w: 700 }); }
  var p11 = K.svg(paper('#fdf2f0') +
    /* nyelv */
    P('M150 40 C150 20 250 20 250 40 C258 110 236 170 200 176 C164 170 142 110 150 40 Z', K.body('#f08a8a', { k: 0.2 }), 1.8) +
    '<path d="M200 46 V150" stroke="#c85a5a" stroke-width="2" fill="none"/>' +
    '<g fill="#e87070">' + [[176, 70], [222, 70], [170, 100], [230, 100], [182, 130], [218, 128], [200, 160], [188, 50], [212, 52]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3"/>'; }).join('') + '</g>' +
    T(200, 294, 'A nyelv minden része minden ízt érez!', { s: 11.5, w: 700, c: '#7a2a2a' }) +
    /* öt íz */
    G(46, 254, 1, '<path d="M-18 -18 H18 V18 Q18 24 12 24 H-12 Q-18 24 -18 18 Z" fill="' + K.body('#e8a82a', { k: 0.3 }) + '"/><path d="M-20 -26 H20 V-18 H-20 Z" fill="#c0612b"/><path d="M-10 -4 H10" stroke="#ffffff" stroke-width="3"/>') +
    shaker(122, 270) +
    lemon(200, 250, 0.9) +
    G(276, 250, 1, '<circle cx="0" cy="0" r="22" fill="#f2a07a"/><circle cx="0" cy="0" r="17" fill="#f6c0a8"/><path d="M0 -16 V16 M-16 0 H16 M-11 -11 L11 11 M11 -11 L-11 11" stroke="#e88a6a" stroke-width="1.4"/>') +
    tomato(352, 252, 18) +
    L(46, 228, 46, 214, 'édes: méz', 'middle') +
    L(122, 228, 122, 214, 'sós', 'middle') +
    L(200, 232, 200, 214, 'savanyú: citrom', 'middle') +
    L(276, 228, 276, 218, 'keserű:\ngrépfrút', 'middle') +
    L(352, 234, 352, 218, 'umami:\nparadicsom', 'middle') +
    L(176, 70, 110, 60, 'ízlelőbimbók', 'end'),
    'Egy nyelv ízlelőbimbókkal, alatta az öt alapíz egy-egy példával: édes méz, sós só, savanyú citrom, keserű grépfrút, umami paradicsom');

  /* ---------- 12. Biztonság a konyhában ---------- */
  var p12 = K.svg('<rect width="400" height="300" fill="#eef4f6"/>' +
    '<rect x="0" y="0" width="400" height="160" fill="' + K.pat('cells', '#c8d8e0', { op: 0.6, s: 1.4 }) + '"/>' +
    R(0, 160, 400, 140, K.body('#d8c4a8', { k: 0.1 }), 0, 1.5) + R(0, 152, 400, 10, '#8a8e94', 0, 1.3) +
    /* tűzhely */
    R(120, 162, 120, 130, K.body('#f4f6f8', { k: 0.1 }), 2, 1.5) + R(134, 206, 92, 66, '#3a3a3a', 6, 1.3) + R(140, 212, 80, 54, '#5a4a3a', 4, 1) + '<path d="M150 200 H210" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
    P('M140 112 H200 V148 Q200 152 196 152 H144 Q140 152 140 148 Z', K.body('#c0503a', { k: 0.25 }), 1.5) + '<path d="M200 120 H226" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' + steam(156, 104, 3) +
    /* sütőkesztyű */
    P('M262 120 C258 100 286 96 288 112 L292 104 C300 102 302 112 296 118 L294 150 H266 Z', K.body('#5a9ad8', { k: 0.2 }), 1.4) + '<path d="M266 140 H294" stroke="#ffffff" stroke-width="3"/>' +
    /* késtartó */
    P('M40 150 L52 100 H82 L84 150 Z', K.body(WOOD, { k: 0.2 }), 1.4) + '<path d="M58 100 L54 76 M68 100 L68 70 M76 100 L80 80" stroke="#3a3a3a" stroke-width="5" stroke-linecap="round"/>' +
    /* mosogató szappannal */
    R(300, 140, 90, 14, '#c8ccd0', 3, 1.3) + '<path d="M344 140 V112 Q344 102 356 102 H362 V110" stroke="' + INK + '" stroke-width="4" fill="none"/>' +
    P('M312 140 V122 Q312 116 318 116 H328 Q334 116 334 122 V140 Z', K.body('#6ac08a', { k: 0.25 }), 1.3) + '<path d="M323 116 V106 H332" stroke="' + INK + '" stroke-width="2.4" fill="none"/>' +
    /* konnektor */
    R(28, 196, 30, 30, '#ffffff', 4, 1.3) + C(43, 211, 9, '#e8ecef', 1) + C(39, 211, 1.8, INK, 0.5) + C(47, 211, 1.8, INK, 0.5) +
    K.human(80, 296, 110, { c: '#e8584a', p: '#3d4a66', hair: '#3a2a1a' }) +
    L(212, 120, 260, 40, 'a nyél befelé néz', 'middle') +
    L(276, 112, 290, 70, 'sütőkesztyű', 'start') +
    L(68, 84, 100, 30, 'kés a helyén', 'start') +
    L(323, 126, 340, 196, 'szappanos\nkézmosás', 'middle') +
    L(43, 211, 20, 270, 'vizes kézzel\nne nyúlj hozzá!', 'start') +
    L(180, 239, 300, 250, 'forró sütő', 'start'),
    'Konyhai biztonság: a lábas nyele befelé fordítva, sütőkesztyű, kések a késtartóban, szappan a mosogatónál, konnektor, amelyhez vizes kézzel nem szabad nyúlni, és a forró sütő');

  /* ---------- 13. Hűtőszekrény ---------- */
  function milk(x, y) { return P('M' + (x - 10) + ' ' + y + ' V' + (y - 30) + ' L' + (x - 6) + ' ' + (y - 38) + ' H' + (x + 6) + ' L' + (x + 10) + ' ' + (y - 30) + ' V' + y + ' Z', '#ffffff', 1.2) + '<path d="M' + (x - 10) + ' ' + (y - 18) + ' H' + (x + 10) + '" stroke="#5a9ad8" stroke-width="4"/>'; }
  var p13 = K.svg(paper('#eef3f6') +
    R(110, 20, 180, 270, K.body('#f4f6f8', { k: 0.12 }), 10, 1.8) +
    R(122, 32, 156, 62, '#d8ecf8', 4, 1.3) + '<rect x="122" y="32" width="156" height="62" fill="' + K.pat('cross', '#ffffff', { op: 0.6 }) + '"/>' +
    R(128, 54, 40, 30, '#ffffff', 2, 1) + R(176, 60, 50, 24, '#f8d8c8', 2, 1) + '<path d="M236 84 l8 -24 l8 24 Z" fill="#c8e8f8" stroke="' + INK + '" stroke-width="1"/>' +
    R(122, 104, 156, 172, '#f6fbff', 4, 1.3) +
    '<path d="M124 156 H276 M124 206 H276" stroke="#8a8e94" stroke-width="3"/>' +
    milk(146, 154) + R(166, 132, 40, 22, '#f2d230', 3, 1.2) + '<circle cx="178" cy="142" r="3" fill="#e0b020"/><circle cx="194" cy="146" r="2.4" fill="#e0b020"/>' +
    '<g>' + [228, 244, 260].map(function (x) { return '<ellipse cx="' + x + '" cy="144" rx="6" ry="9" fill="#f6ead0" stroke="' + INK + '" stroke-width="1"/>'; }).join('') + '</g>' +
    R(140, 176, 60, 28, '#ffffff', 4, 1.2) + '<path d="M146 184 h46" stroke="#d84a3a" stroke-width="3"/>' + R(214, 180, 46, 24, '#f8e8e8', 4, 1.2) +
    R(130, 214, 140, 56, '#d8eefa', 6, 1.4) + carrot(160, 244, 0.45, 80) + pepper(220, 246, 0.5, '#5aa84a') + tomato(248, 254, 9) +
    R(282, 120, 8, 60, '#c8ccd0', 3, 1.1) +
    T(70, 60, '−18 °C', { s: 20, w: 700, c: '#1f5f9e' }) + T(70, 170, '0–5 °C', { s: 20, w: 700, c: '#2a8a5a' }) +
    L(200, 44, 298, 40, 'fagyasztó', 'start') +
    L(146, 140, 40, 120, 'tej', 'start') +
    L(186, 140, 298, 110, 'sajt', 'start') +
    L(260, 150, 298, 150, 'tojás', 'start') +
    L(170, 190, 298, 190, 'maradék\nétel', 'start') +
    L(200, 260, 298, 270, 'zöldségfiók', 'start') +
    L(70, 180, 60, 250, 'hűtőtér', 'middle'),
    'Nyitott hűtőszekrény: fent a −18 fokos fagyasztó, alatta a 0–5 fokos hűtőtér tejjel, sajttal, tojással, letakart maradékkal és zöldségfiókkal');

  /* ---------- 14. Pattogatott kukorica ---------- */
  function popcorn(x, y, s) { return G(x, y, s, '<path d="M-14 4 C-24 0 -22 -14 -12 -14 C-14 -24 0 -28 4 -20 C10 -28 24 -22 20 -12 C30 -10 28 6 18 6 C16 14 -8 14 -14 4 Z" fill="' + K.ball('#fff8e0', { k: 0.2 }) + '"/><path d="M-6 8 Q0 12 6 8" stroke="#e0a020" stroke-width="3" fill="none"/>'); }
  var p14 = K.svg(paper('#fdf6e6') +
    G(70, 150, 1.6, '<path d="M-10 -14 C-16 0 -10 16 0 18 C10 16 16 0 10 -14 C6 -20 -6 -20 -10 -14 Z" fill="' + K.ball('#f2b42a', { k: 0.35 }) + '"/><path d="M-4 -12 C-6 -6 -6 4 -2 10" stroke="#fff6d0" stroke-width="3" fill="none"/>') +
    '<g opacity=".9">' + [[60, 150, 4], [72, 140, 3], [76, 158, 3.4]].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#cfe8fa" stroke="#5a9ad8" stroke-width="1"/>'; }).join('') + '</g>' +
    arr(120, 150, 180, 150, '#c0612b', 3) + T(150, 136, 'hő', { s: 13, w: 700, c: '#c0612b' }) +
    '<g>' + [[200, 130], [220, 160]].map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' l10 -6 l-2 10 l10 -4" stroke="#f08a24" stroke-width="2.4" fill="none"/>'; }).join('') + '</g>' +
    arr(250, 150, 280, 150, '#c0612b', 3) +
    popcorn(330, 150, 2.2) + popcorn(300, 230, 1.3) + popcorn(360, 240, 1.1) + popcorn(330, 60, 1) +
    L(70, 124, 60, 60, 'kukoricaszem', 'middle') +
    L(66, 150, 60, 250, 'pici víz a szemben', 'middle') +
    L(214, 140, 200, 70, 'a víz gőzzé válik,\nés szétfeszíti a héjat', 'middle') +
    L(320, 170, 290, 276, 'pattogatott kukorica', 'middle'),
    'Kukoricaszem, benne egy kevés víz; hő hatására a víz gőzzé válik, szétfeszíti a héjat, és kipattan a pattogatott kukorica');

  S.addFuzet({
    id: 'etelek-fozes',
    order: 26,
    title: 'Mit eszünk? Ételek és főzés',
    icon: '🍲',
    color: '#b0521f',
    blurb: 'Miért kell ennünk, mitől lyukacsos a kenyér, mi kerül a gulyásba, és hogyan főzzünk biztonságosan? Egy ízletes füzet!',
    cover: cover,
    links: [
      { href: '#/fuzetek/emberi-test', label: '🫀 Füzet: Az emberi test' },
      { href: '#/fuzetek/novenyek', label: '🌱 Füzet: Növények' },
      { href: '#/lecke/pek/eleszto-kovasz', label: '🍞 Élesztő és kovász – pék lecke' },
      { href: '#/lecke/szakacs/higienia', label: '🧼 Konyhai higiénia – szakács lecke' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Miért kell ennünk?',
        text: [
          'A testünk olyan, mint egy gép, amelynek **üzemanyag** kell. Az ételből kapjuk az **energiát** a futáshoz, a játékhoz, sőt még az alváshoz és a gondolkodáshoz is.',
          'Az ételből **épül** a testünk is: ebből nőnek a **csontjaink**, az **izmaink** és a hajunk. Egy gyerek ezért sokat eszik ahhoz képest, hogy milyen kicsi: hiszen **nő**!',
          'Ha éhesek vagyunk, nehezebben figyelünk, és hamar elfáradunk. Ezért fontos a **reggeli** is.'
        ],
        art: p1, caption: 'Az étel energiát ad, és építi a testet.',
        tudtad: 'Az **agyunk** a testünk energiájának nagyjából **ötödét** használja el, pedig sokkal kisebb, mint a testünk ötöde.'
      },
      {
        type: 'abra', title: 'Mi kerüljön a tányérra?',
        art: p2, caption: 'Az egészséges tányér: sok színes zöldség és gyümölcs.',
        text: [
          'Egy jó ebédnél a tányér nagyjából **fele zöldség és gyümölcs**, negyede **gabona** (kenyér, rizs, tészta), negyede pedig **hús, hal, tojás** vagy **bab, lencse**.',
          'Igyunk sok **vizet**, és együnk **tejet, joghurtot, sajtot** is. Az **édesség** és a chips nem tilos, de csak **ritkán** és keveset.'
        ],
        extra: 'A magyar dietetikusok ajánlása (OKOSTÁNYÉR®) is a zöldség-gyümölcs bőséges fogyasztását, a teljes kiőrlésű gabonát, a só és a hozzáadott cukor csökkentését hangsúlyozza.'
      },
      {
        type: 'kerdes', title: 'Mire jók a vitaminok?',
        text: [
          'A **vitaminok** apró, de nagyon fontos anyagok. Csak kevés kell belőlük, de nélkülük **beteg** lennénk. Betűkkel jelöljük őket: A, B, C, D…',
          'Az **A-vitamin** a szemnek kell, sok van belőle a **sárgarépában**. A **C-vitamin** segít legyőzni a betegségeket: van a **paprikában** és a **citromban**. A **D-vitamin** a csontoknak kell; a bőrünk **napfényben** készít belőle.',
          'Ha **sokféle**, színes ételt eszel, sokféle vitaminhoz jutsz. Ezért jó, ha a tányér **színes**!'
        ],
        art: p3, caption: 'Néhány vitamin és ahol megtalálod.',
        tudtad: 'A régi tengerészek hosszú hajóútjaikon friss gyümölcs és zöldség híján megbetegedtek: ez volt a **skorbut**, a C-vitamin hiánya.'
      },
      {
        type: 'kerdes', title: 'Mi köze a paprikának a Nobel-díjhoz?',
        text: [
          '**Szent-Györgyi Albert** magyar tudós **Szegeden** kutatta a C-vitamint. Sokáig nem tudott eleget előállítani belőle a kísérleteihez.',
          'Egy este a vacsorához **paprikát** kapott, és kíváncsiságból megvizsgálta. Kiderült, hogy a szegedi paprika **tele van C-vitaminnal**! Így nagy mennyiségben ki tudta vonni belőle.',
          'Munkájáért **1937-ben Nobel-díjat** kapott. Ez a világ egyik leghíresebb tudományos díja.'
        ],
        art: p4, caption: 'Szent-Györgyi Albert a laboratóriumban (vázlat).',
        tudtad: 'A piros paprikában **több C-vitamin** van, mint a citromban!'
      },
      {
        type: 'abra', title: 'Hogyan lesz a búzából kenyér?',
        art: p5, caption: 'A kenyér útja a mezőtől az asztalig.',
        text: [
          'A **búza** magjait a **malomban** finom **liszté** őrlik. A lisztet **vízzel**, **sóval** és **élesztővel** összegyúrják: ez a **dagasztás**.',
          'A tészta meleg helyen pihen, és **megkel**, vagyis megdagad. Végül forró **kemencében** vagy sütőben megsül, és ropogós lesz a **kérge**.'
        ]
      },
      {
        type: 'kerdes', title: 'Miért lyukacsos a kenyér belseje?',
        text: [
          'Az **élesztő** apró, szabad szemmel láthatatlan **gombákból** áll. Amikor a tésztába kerül, **eszik**: a lisztben lévő cukrokat bontja.',
          'Közben **szén-dioxid** gázt termel. A gáz kis **buborékokat** fúj a ragacsos tésztába, ettől a tészta **megkel**.',
          'Sütéskor a buborékok helye megmarad: ezek a kenyér **lyukacskái**. Ettől lesz a kenyér belseje, a **bél**, puha és könnyű.'
        ],
        art: p6, caption: 'Az élesztő buborékai lyukacsossá teszik a kenyeret.',
        tudtad: 'A **kovászos** kenyérben nem bolti élesztő, hanem a lisztben és a levegőben élő gombák és baktériumok kelesztik a tésztát.'
      },
      {
        type: 'kerdes', title: 'Mi történik főzés közben?',
        text: [
          'Főzéskor **hő** éri az ételt, és ettől megváltozik. A víz a lábasban kb. **100 °C**-on **forr**: buborékok szállnak fel benne, és **gőz** lesz belőle.',
          'A tojás fehérje nyersen **átlátszó és folyós**. A hőtől **fehér és szilárd** lesz, és már soha nem változik vissza.',
          'A főzés **puhává** teszi a kemény zöldséget és a húst, és elpusztítja a **káros baktériumok** nagy részét.'
        ],
        art: p7, caption: 'Forró víz és sülő tojás.',
        tudtad: 'Magas hegyen a víz **100 °C-nál alacsonyabb** hőmérsékleten forr, ezért ott a tojás lassabban fő meg.'
      },
      {
        type: 'abra', title: 'Mi kerül a gulyáslevesbe?',
        art: p8, caption: 'Gulyásleves bográcsban.',
        text: [
          'A **gulyás** nevét a **gulyásokról**, a marhapásztorokról kapta, akik a szabadban, **bográcsban** főzték. Ma is az egyik leghíresebb magyar étel.',
          'Hozzávalói: **marhahús**, **vöröshagyma**, **pirospaprika**, **burgonya**, **sárgarépa** és apró tésztadarabkák, a **csipetke**.'
        ]
      },
      {
        type: 'kerdes', title: 'Milyen ételek híresek nálunk?',
        text: [
          'A magyar konyha híres a **paprikás** ízekről. Ilyen a **lecsó** (paprika, paradicsom, hagyma), a **paprikás csirke** és a **halászlé**.',
          'A **lángost** forró olajban sütik, és tejföllel, sajttal eszik. A **rétes** vékonyra nyújtott tésztából készül, almával, túróval vagy mákkal töltik.',
          'A **Dobos torta** csokoládékrémes, a tetején kemény, fényes **karamell** van. **Dobos C. József** cukrász találta ki.'
        ],
        art: p9, caption: 'Lecsó, lángos, rétes és Dobos torta.',
        tudtad: 'A Dobos tortát **1885-ben** mutatták be Budapesten, egy nagy kiállításon.'
      },
      {
        type: 'kerdes', title: 'Honnan jött a krumpli?',
        text: [
          'Sok mai ételünk alapanyaga **Amerikából** származik. Ott termesztették először a **burgonyát**, a **paradicsomot**, a **paprikát** és a **kukoricát**.',
          'Ezek a növények **Kolumbusz** utazásai után, hajón kerültek Európába. Eleinte sokan nem merték megenni őket, a paradicsomot például csak dísznövénynek ültették.',
          'Ma már el sem tudjuk képzelni a magyar konyhát a **pirospaprika** és a **krumpli** nélkül!'
        ],
        art: p10, caption: 'Amerikából érkezett növények.',
        tudtad: 'A **kakaó**, amiből a csokoládé készül, szintén Amerikából, egy trópusi fa terméséből származik.'
      },
      {
        type: 'kerdes', title: 'Hányféle ízt érzünk?',
        text: [
          'A nyelvünkön ezernyi **ízlelőbimbó** van. Öt alapízt érzünk: **édes**, **sós**, **savanyú**, **keserű** és **umami**.',
          'Az **umami** japán szó, jelentése kb. „finom, ízletes”. Ilyen íze van a húslevesnek, a sajtnak és az érett paradicsomnak.',
          'Régen azt tanították, hogy a nyelvnek csak bizonyos részei éreznek egy-egy ízt. Ez **nem igaz**: a nyelv **minden része** mind az öt ízt érzi.'
        ],
        art: p11, caption: 'Az öt alapíz.',
        tudtad: 'Ha **befogod az orrod**, sok ételnek alig érzed az ízét: az „íz” nagy részét valójában az **orrunk** érzi!'
      },
      {
        type: 'abra', title: 'Hogyan főzzünk biztonságosan?',
        art: p12, caption: 'A konyha szabályai.',
        text: [
          'Főzés előtt **mossunk kezet** szappannal, legalább **20 másodpercig**. A lábas **nyele** mindig **befelé** nézzen, hogy senki ne verje le.',
          'Forró edényt csak **sütőkesztyűvel** fogj meg. **Kést** és tűzhelyet **csak felnőttel** együtt használj, és vizes kézzel soha ne nyúlj elektromos készülékhez!'
        ]
      },
      {
        type: 'kerdes', title: 'Miért tesszük hűtőbe az ételt?',
        text: [
          'Az ételben apró élőlények, **baktériumok** és **penészgombák** szaporodhatnak el. Ettől az étel **megromlik**, és aki megeszi, rosszul lehet.',
          'A **hidegben** ezek az élőlények sokkal **lassabban** szaporodnak. A hűtőben **0–5 °C** van, ott napokig friss marad a tej, a sajt és a maradék étel.',
          'A **fagyasztóban** **−18 °C** van. Ott a baktériumok szinte „alszanak”, így az étel hónapokig eláll.'
        ],
        art: p13, caption: 'A hűtőszekrény belülről.',
        tudtad: 'A régi házakban még nem volt hűtő: a **jégveremben** télen vágott jéggel tartották hidegen az ételt.'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🍿', t: 'A **pattogatott kukorica** azért pattan ki, mert a szemben lévő kevés víz a hőtől **gőzzé** válik, és szétrobbantja a kemény héjat.' },
          { icon: '🍌', t: 'A **banán** a növénytan szerint **bogyó**, az **eper** viszont nem az!' },
          { icon: '🍅', t: 'A **paradicsom** a növénytan szerint **termés**, akárcsak az alma, mégis zöldségként főzünk vele.' },
          { icon: '🍞', t: 'Az emberek már **több ezer éve** sütnek kenyeret: az ókori egyiptomiak is ismerték a kelesztett kenyeret.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Mi legyen nagyjából a fele egy egészséges ebéd tányérjának?', options: ['Hús, hal és tojás', 'Kenyér, tészta és rizs', 'Sütemény és édesség', 'Zöldség és gyümölcs'], answer: 3, explain: 'A tányér nagyjából fele zöldség és gyümölcs, negyede gabona, negyede hús, hal, tojás vagy bab.' },
      { q: 'Mitől lyukacsos a kenyér belseje?', options: ['Az élesztő gázától', 'A sütő ventilátorától', 'A lisztben lévő kövektől', 'A tésztába szúrt villától'], answer: 0, explain: 'Az élesztő szén-dioxidot termel, ennek buborékai lyukacsossá teszik a tésztát.' },
      { q: 'Melyik vitaminból van nagyon sok a piros paprikában?', options: ['D-vitaminból', 'B12-vitaminból', 'C-vitaminból', 'Egyikből sem'], answer: 2, explain: 'A piros paprika tele van C-vitaminnal: Szent-Györgyi Albert is ebből vonta ki.' },
      { q: 'Melyik növény került Amerikából Európába Kolumbusz utazásai után?', options: ['A búza', 'A burgonya', 'A sárgabarack', 'A káposzta'], answer: 1, explain: 'A burgonya (krumpli) Amerikából származik, csakúgy, mint a paradicsom, a paprika és a kukorica.' },
      { q: 'Merre nézzen a tűzhelyen álló lábas nyele?', options: ['Kifelé, a konyha felé', 'Befelé, ne lógjon ki', 'A falnak támasztva lefelé', 'Mindegy, merre áll'], answer: 1, explain: 'Ha a nyél befelé néz, senki sem akad bele, és nem rántja le a forró lábast.' },
      { q: 'Nagyjából hány fokon forr a víz a lábasban?', options: ['100 °C', '50 °C', '200 °C', '1000 °C'], answer: 0, explain: 'A víz nagyjából 100 °C-on forr, ekkor buborékok szállnak fel benne, és gőzzé válik.' }
    ],
    stickers: {
      read: { name: 'Friss kenyér', svg: '<g stroke="#2b2b2b" stroke-width="2.2" stroke-linejoin="round"><path d="M10 66 C6 36 28 22 50 22 C72 22 94 36 90 66 Z" fill="#c8843a"/><path d="M28 44 l10 -10 M46 40 l10 -10 M64 44 l10 -10" stroke="#f4d8a0" stroke-width="4" stroke-linecap="round"/><path d="M8 66 H92 V74 H8 Z" fill="#a8743a"/><path d="M36 18 c-4 -6 4 -8 0 -14 M52 16 c-4 -6 4 -8 0 -14" fill="none" stroke="#9aa4ae" stroke-width="2"/></g>' },
      quiz: { name: 'Szakácssapka', svg: '<g stroke="#2b2b2b" stroke-width="2.2" stroke-linejoin="round"><path d="M30 60 C14 58 10 36 24 30 C24 16 44 10 50 20 C56 10 76 16 76 30 C90 36 86 58 70 60 Z" fill="#ffffff"/><path d="M30 60 H70 V80 H30 Z" fill="#f4f4f4"/><path d="M38 60 V80 M50 60 V80 M62 60 V80" stroke="#c8ccd0" stroke-width="1.6"/><path d="M30 72 H70" stroke="#c0612b" stroke-width="3"/></g>' }
    }
  });
})();
