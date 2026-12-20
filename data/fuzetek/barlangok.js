/* „Miért? Hogyan?” képes füzet – Barlangok és a föld alatti világ (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var ROCK = '#a89880', LIME = '#d8ccb0', DRIP = '#efe4cc', CAVE = '#3a3029', WAT = '#4a9ac0';
  function f1(n) { return (+n).toFixed(1); }
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, rx, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function C(x, y, r, f, sw) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#fbf6ea', mix(c || '#fbf6ea', -0.06)]) + '"/>'; }
  function arr(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  /* függőcseppkő: (x, y) a tő közepe a mennyezeten, len hossz, w tőszélesség */
  function tite(x, y, len, w, c) {
    var d = 'M' + f1(x - w / 2) + ' ' + y + ' C' + f1(x - w / 2) + ' ' + f1(y + len * 0.4) + ' ' + f1(x - w * 0.12) + ' ' + f1(y + len * 0.8) + ' ' + x + ' ' + f1(y + len) + ' C' + f1(x + w * 0.12) + ' ' + f1(y + len * 0.8) + ' ' + f1(x + w / 2) + ' ' + f1(y + len * 0.4) + ' ' + f1(x + w / 2) + ' ' + y + ' Z';
    return '<path d="' + d + '" fill="' + K.body(c || DRIP, { k: 0.2, x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="' + INK + '" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M' + f1(x - w * 0.42) + ' ' + f1(y + len * 0.15) + ' h' + f1(w * 0.84) + ' M' + f1(x - w * 0.3) + ' ' + f1(y + len * 0.4) + ' h' + f1(w * 0.6) + '" stroke="' + mix(c || DRIP, -0.2) + '" stroke-width=".9"/>';
  }
  /* állócseppkő: (x, y) a talppont, h magasság, w talpszélesség */
  function mite(x, y, h, w, c) {
    var d = 'M' + f1(x - w / 2) + ' ' + y + ' C' + f1(x - w * 0.45) + ' ' + f1(y - h * 0.5) + ' ' + f1(x - w * 0.22) + ' ' + f1(y - h * 0.9) + ' ' + x + ' ' + f1(y - h) + ' C' + f1(x + w * 0.22) + ' ' + f1(y - h * 0.9) + ' ' + f1(x + w * 0.45) + ' ' + f1(y - h * 0.5) + ' ' + f1(x + w / 2) + ' ' + y + ' Z';
    var g = '<path d="' + d + '" fill="' + K.body(c || DRIP, { k: 0.22, x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="' + INK + '" stroke-width="1.2" stroke-linejoin="round"/>', i;
    for (i = 1; i < 4; i++) { var yy = y - h * i * 0.22, ww = w * (1 - i * 0.2) * 0.45; g += '<path d="M' + f1(x - ww) + ' ' + f1(yy) + ' q' + f1(ww) + ' 4 ' + f1(ww * 2) + ' 0" fill="none" stroke="' + mix(c || DRIP, -0.22) + '" stroke-width=".9"/>'; }
    return g;
  }
  function drop(x, y, r, c) { return '<path d="M' + x + ' ' + f1(y - r * 1.6) + ' C' + f1(x + r * 0.4) + ' ' + f1(y - r) + ' ' + f1(x + r) + ' ' + f1(y - r * 0.2) + ' ' + f1(x + r) + ' ' + y + ' A' + r + ' ' + r + ' 0 0 1 ' + f1(x - r) + ' ' + y + ' C' + f1(x - r) + ' ' + f1(y - r * 0.2) + ' ' + f1(x - r * 0.4) + ' ' + f1(y - r) + ' ' + x + ' ' + f1(y - r * 1.6) + ' Z" fill="' + (c || '#9fd4f2') + '" stroke="#2f6b94" stroke-width="1"/>'; }
  /* barlangi „üreg”: sötét háttér + világosabb sziklakeret */
  function caveBox(top, bottom, glow) {
    var h = '<rect width="400" height="300" fill="' + K.grad('l', [mix(ROCK, -0.1), mix(ROCK, -0.3)]) + '"/>' +
      '<rect width="400" height="300" fill="' + K.pat('stones', '#4a3a2a', { op: 0.25 }) + '"/>';
    h += '<path d="' + top + ' ' + bottom + '" fill="' + K.grad('r', [[0, glow || '#7a6a58'], [0.7, CAVE], [1, '#231c17']], { cx: 0.5, cy: 0.55, r: 0.7 }) + '" stroke="' + INK + '" stroke-width="1.8" stroke-linejoin="round"/>';
    return h;
  }
  function lamp(x, y) {
    return '<circle cx="' + x + '" cy="' + y + '" r="30" fill="' + K.grad('r', [[0, '#ffe9a8', 0.55], [1, '#ffe9a8', 0]]) + '"/>' +
      '<path d="M' + x + ' ' + (y - 12) + ' V' + (y - 4) + '" stroke="' + INK + '" stroke-width="1.2"/>' + C(x, y, 4.5, '#fff6c2', 1);
  }

  /* denevér repülés közben: (x, y) a test közepe, s méret */
  function bat(x, y, s, c) {
    c = c || '#5a4a4a';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="' + (1.2 / s).toFixed(2) + '" stroke-linejoin="round">' +
      '<path d="M-6 -4 C-16 -18 -34 -22 -50 -14 C-44 -10 -42 -4 -44 2 C-38 -2 -30 0 -28 6 C-22 0 -14 2 -10 8 C-8 4 -6 2 -4 2 Z" fill="' + K.body(mix(c, 0.15), { k: 0.2 }) + '"/>' +
      '<path d="M6 -4 C16 -18 34 -22 50 -14 C44 -10 42 -4 44 2 C38 -2 30 0 28 6 C22 0 14 2 10 8 C8 4 6 2 4 2 Z" fill="' + K.body(mix(c, 0.15), { k: 0.2 }) + '"/>' +
      '<path d="M-6 -4 L-30 -16 M-6 -2 L-36 -4 M-6 0 L-22 4 M6 -4 L30 -16 M6 -2 L36 -4 M6 0 L22 4" fill="none" stroke="' + mix(c, -0.35) + '" stroke-width="' + (0.8 / s).toFixed(2) + '"/>' +
      '<ellipse cx="0" cy="2" rx="7" ry="10" fill="' + K.body('#7a5a4a') + '"/><circle cx="0" cy="-9" r="6" fill="' + K.ball('#7a5a4a', { k: 0.3 }) + '"/>' +
      '<path d="M-5 -12 L-7 -22 L-1 -14 Z M5 -12 L7 -22 L1 -14 Z" fill="#8a6a5a"/><circle cx="-2.2" cy="-9.5" r="1.1" fill="#1d1d1d" stroke="none"/><circle cx="2.2" cy="-9.5" r="1.1" fill="#1d1d1d" stroke="none"/></g>';
  }
  /* fejjel lefelé lógó denevér: (x, y) a kapaszkodó láb, s méret */
  function hanging(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="' + (1.1 / s).toFixed(2) + '" stroke-linejoin="round">' +
      '<path d="M-2 0 V4 M2 0 V4" stroke-width="' + (1.4 / s).toFixed(2) + '"/>' +
      '<path d="M-6 4 C-10 10 -10 22 -6 28 C-2 32 2 32 6 28 C10 22 10 10 6 4 Z" fill="' + K.body('#5a4646', { k: 0.25 }) + '"/>' +
      '<path d="M-6 6 C-4 14 -4 20 -6 26 M6 6 C4 14 4 20 6 26" fill="none" stroke="#3a2a2a" stroke-width="' + (0.7 / s).toFixed(2) + '"/>' +
      '<circle cx="0" cy="32" r="5" fill="' + K.ball('#7a5a4a', { k: 0.3 }) + '"/><path d="M-4 35 L-6 42 L-1 37 Z M4 35 L6 42 L1 37 Z" fill="#8a6a5a"/></g>';
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(
    caveBox('M0 0 H400 V300 H0 Z', '', '#8a7660') +
    '<path d="M0 0 H400 V40 C360 54 320 36 280 48 C240 60 200 38 160 50 C120 62 80 40 40 54 C20 60 10 52 0 56 Z" fill="' + K.body(ROCK, { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    tite(60, 50, 60, 18) + tite(110, 54, 40, 12) + tite(170, 48, 76, 20) + tite(240, 52, 50, 14) + tite(300, 44, 70, 18) + tite(350, 46, 36, 10) + tite(200, 46, 30, 8) +
    '<path d="M0 250 C60 236 120 246 200 240 C280 234 340 248 400 240 V300 H0 Z" fill="' + K.body(ROCK, { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M120 262 C160 252 250 252 300 262 C260 272 160 272 120 262 Z" fill="' + K.grad('l', ['#7fd0e8', '#2f7aa0']) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M150 262 q10 -3 20 0 M220 264 q10 -3 20 0" stroke="#ffffff" stroke-width="1.2" fill="none" opacity=".8"/>' +
    mite(60, 248, 90, 30) + mite(100, 246, 40, 16) + mite(330, 246, 70, 26) + mite(370, 244, 40, 16) +
    mite(170, 244, 20, 14) + R(164, 122, 12, 104, K.body(DRIP, { k: 0.2, x1: 0, y1: 0, x2: 1, y2: 0 }), 4, 1.2) +
    lamp(240, 170) + lamp(100, 140) +
    bat(300, 120, 0.8) + bat(250, 90, 0.5) + hanging(130, 54, 1) + hanging(270, 54, 0.9),
    'Borító: cseppkőbarlang függő- és állócseppkövekkel, egy oszloppal, kék barlangi tóval, lámpafénnyel és denevérekkel');

  /* ---------- 1. A karszt metszete ---------- */
  var p1 = K.svg(K.sky('#bfe0f5', '#eef8fd') +
    K.cloud(70, 40, 0.6) + K.cloud(300, 34, 0.5) +
    '<path d="M54 44 l-4 10 M70 46 l-4 10 M86 44 l-4 10 M62 58 l-4 10 M78 58 l-4 10" stroke="#3f7fb4" stroke-width="1.6" stroke-linecap="round"/>' +
    /* felszín: dolina, víznyelő */
    '<path d="M0 90 C40 84 80 92 110 90 C130 90 140 110 160 110 C180 110 186 92 210 90 C260 86 330 94 400 88 V300 H0 Z" fill="' + K.grad('l', [LIME, mix(LIME, -0.15)]) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<rect y="90" width="400" height="210" fill="' + K.pat('bricks', '#8a7a5a', { op: 0.35, s: 1.6 }) + '"/>' +
    '<path d="M0 90 C40 84 80 92 110 90 C130 90 140 110 160 110 C180 110 186 92 210 90 C260 86 330 94 400 88 L400 98 C330 104 260 96 210 100 C190 102 180 120 160 120 C140 120 128 100 110 100 C80 102 40 94 0 100 Z" fill="' + K.body('#7a5a3a') + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M0 86 C40 80 80 88 110 86 M210 86 C260 82 330 90 400 84" fill="none" stroke="#5a9a3a" stroke-width="5"/>' +
    K.tree(40, 86, 0.6) + K.tree(300, 86, 0.6) + K.tree(350, 86, 0.5, 'fenyo') +
    /* repedések */
    '<path d="M160 120 L164 150 L156 170 L162 186 M300 98 L294 130 L304 150 M60 100 L66 130 L58 160" fill="none" stroke="#4a3a2a" stroke-width="2"/>' +
    /* barlangjárat */
    P('M40 200 C60 176 110 170 150 180 C190 186 230 176 270 184 C310 192 340 200 360 214 C370 222 366 240 350 240 C320 240 300 232 270 236 C230 240 200 248 160 244 C120 240 80 246 56 238 C36 232 30 214 40 200 Z', K.grad('l', ['#4a3c30', '#2a221c']), 1.6) +
    '<path d="M60 238 C100 232 160 240 220 236 C280 232 320 236 350 238 L350 240 C320 240 300 232 270 236 C230 240 200 248 160 244 C120 240 80 246 56 238 Z" fill="' + WAT + '" stroke="none" opacity=".9"/>' +
    tite(110, 176, 22, 8) + tite(150, 180, 30, 10) + tite(230, 180, 18, 7) + tite(300, 190, 20, 8) + mite(150, 238, 18, 10) + mite(300, 236, 14, 8) +
    /* forrás */
    '<path d="M350 230 C370 236 380 250 400 252" fill="none" stroke="' + WAT + '" stroke-width="6"/><path d="M350 230 C370 236 380 250 400 252" fill="none" stroke="#bfe6f8" stroke-width="1.4" stroke-dasharray="4 4"/>' +
    arr(162, 124, 160, 172, '#2f6bb4', 2.2) + arr(66, 120, 66, 180, '#2f6bb4', 2) +
    L(62, 56, 120, 30, 'eső (enyhén savas)', 'start') +
    L(30, 94, 14, 130, 'talaj', 'start') +
    L(160, 110, 220, 128, 'víznyelő (dolina)', 'start') +
    L(300, 120, 326, 140, 'repedések', 'start') +
    L(250, 150, 250, 150, 'mészkő', 'middle') +
    L(130, 196, 70, 270, 'barlangjárat\ncseppkövekkel', 'middle') +
    L(260, 238, 220, 270, 'barlangi patak', 'middle') +
    L(392, 252, 396, 276, 'forrás', 'end'),
    'Karsztvidék metszete: az enyhén savas esővíz a talajon és a víznyelőn át a mészkő repedéseibe szivárog, és járatot old ki; a barlangban cseppkövek és patak, amely a hegy lábánál forrásként bukkan elő');

  /* ---------- 2. Cseppkőformák ---------- */
  var p2 = K.svg(
    caveBox('M0 0 H400 V300 H0 Z', '', '#8c7a64') +
    '<path d="M0 0 H400 V30 C340 40 280 28 220 38 C160 46 100 30 40 40 C20 44 10 40 0 42 Z" fill="' + K.body(ROCK, { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M0 252 C80 244 160 254 240 248 C300 244 350 252 400 248 V300 H0 Z" fill="' + K.body(ROCK, { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    lamp(200, 120) +
    /* függőcseppkő + szalmacseppkő */
    tite(54, 38, 96, 26) + '<rect x="102" y="36" width="4" height="56" rx="2" fill="#f6eedc" stroke="' + INK + '" stroke-width=".9"/>' + drop(104, 98, 2.6) +
    /* oszlop */
    P('M150 36 C140 80 152 120 144 160 C138 200 136 230 130 252 H186 C180 230 176 200 172 160 C166 120 176 80 168 36 Z', K.body(DRIP, { k: 0.2, x1: 0, y1: 0, x2: 1, y2: 0 }), 1.3) +
    '<path d="M146 90 q12 4 24 0 M142 140 q14 4 28 0 M140 200 q18 5 36 0" fill="none" stroke="' + mix(DRIP, -0.22) + '" stroke-width="1"/>' +
    /* cseppkőzászló */
    P('M232 36 C236 60 244 80 248 104 C254 120 262 126 272 122 C278 100 282 76 290 38 Z', K.body('#e8c8a0', { k: 0.2 }), 1.3) +
    '<path d="M240 50 C246 80 254 100 262 120 M254 40 C258 70 264 96 268 118 M276 40 C276 70 274 96 272 120" fill="none" stroke="#b8805a" stroke-width="1.4"/>' +
    /* állócseppkő */
    mite(330, 252, 110, 40) + drop(330, 112, 3) + tite(330, 36, 50, 14) +
    /* tetaraták */
    '<path d="M196 262 C210 254 240 254 252 262 C240 266 210 266 196 262 Z M232 276 C246 268 276 268 290 276 C276 280 246 280 232 276 Z" fill="' + K.grad('l', ['#9fd8ee', '#3f8ab0']) + '" stroke="' + INK + '" stroke-width="1.1"/>' +
    '<path d="M194 262 C210 268 240 268 254 262 M230 276 C246 282 276 282 292 276" fill="none" stroke="#efe4cc" stroke-width="3"/>' +
    L(54, 96, 30, 150, 'függőcseppkő', 'start') +
    L(104, 70, 80, 190, 'szalmacseppkő\n(vékony cső)', 'middle') +
    L(160, 200, 190, 216, 'oszlop', 'start') +
    L(262, 110, 300, 150, 'cseppkőzászló', 'end') +
    L(330, 200, 350, 180, 'állócseppkő', 'middle') +
    L(240, 276, 190, 288, 'kis mészkőgátak és medencék', 'end'),
    'Cseppkőformák egy barlangban: függőcseppkő, vékony szalmacseppkő, összenőtt oszlop, hullámos cseppkőzászló, állócseppkő és kis vízzel teli mészkőgátak');

  /* ---------- 3. Hogyan nő a cseppkő? (nagyítás) ---------- */
  var p3 = K.svg(paper('#f4efe6') +
    P('M0 0 H170 V36 C140 44 110 36 80 42 C50 48 20 38 0 44 Z', K.body(ROCK, { k: 0.15 }), 1.5) +
    '<rect width="170" height="44" fill="' + K.pat('stones', '#5a4a3a', { op: 0.35 }) + '"/>' +
    tite(85, 40, 120, 40) + drop(85, 176, 6) +
    '<path d="M85 190 V230" stroke="#2f6bb4" stroke-width="1.4" stroke-dasharray="3 4"/>' +
    mite(85, 290, 50, 60) +
    '<circle cx="85" cy="176" r="26" fill="none" stroke="#c0392b" stroke-width="1.6"/>' +
    '<path d="M108 164 L210 90 M108 190 L210 264" stroke="#c0392b" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    /* nagyítás */
    '<circle cx="290" cy="176" r="96" fill="#f8fbfd" stroke="#c0392b" stroke-width="2.4"/>' +
    P('M248 80 C252 120 266 160 276 186 L304 186 C314 160 328 120 332 80 Z', K.body(DRIP, { k: 0.2, x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6) +
    '<path d="M258 110 h64 M264 140 h52 M272 166 h36" stroke="' + mix(DRIP, -0.25) + '" stroke-width="1.2"/>' +
    R(282, 140, 16, 50, '#bfe6f8', 3, 1.2) +
    drop(290, 214, 18) +
    '<path d="M281 210 q4 -6 8 -2" fill="none" stroke="#ffffff" stroke-width="2"/>' +
    [[276, 196], [300, 198], [288, 192], [296, 206], [282, 204]].map(function (c) { return '<rect x="' + c[0] + '" y="' + c[1] + '" width="3" height="3" fill="#ffffff" stroke="#7a6a5a" stroke-width=".6" transform="rotate(20 ' + c[0] + ' ' + c[1] + ')"/>'; }).join('') +
    '<path d="M270 186 h40" stroke="#e8a33a" stroke-width="3"/>' +
    L(290, 150, 300, 40, 'üreges cső a csúcsban', 'middle') +
    L(286, 226, 272, 292, 'vízcsepp oldott mésszel', 'end') +
    L(298, 200, 372, 200, 'apró mészkristályok', 'end') +
    L(306, 186, 396, 290, 'új, vékony gyűrű', 'end') +
    L(100, 264, 120, 236, 'állócseppkő\nnő alulról', 'start') +
    L(66, 80, 20, 120, 'függőcseppkő', 'start'),
    'Nagyítás egy függőcseppkő csúcsáról: a vízcseppből apró mészkristályok válnak ki, és vékony gyűrűt raknak le; ahol a csepp leesik, alulról nő az állócseppkő');

  /* ---------- 4. A Baradla ---------- */
  function visitor(x, y, h, c) { return K.human(x, y, h, { c: c, p: '#3a4a5a', hair: '#5a3a22' }); }
  var p4 = K.svg(
    caveBox('M0 0 H400 V300 H0 Z', '', '#9a8668') +
    '<path d="M0 0 H400 V50 C360 70 320 46 280 60 C240 74 200 50 160 64 C120 78 80 52 40 66 C20 72 10 64 0 68 Z" fill="' + K.body(ROCK, { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    tite(30, 64, 40, 12) + tite(90, 62, 60, 16) + tite(200, 58, 50, 14) + tite(260, 62, 34, 10) + tite(370, 64, 46, 12) +
    '<path d="M0 240 C80 232 160 244 240 236 C300 230 350 240 400 236 V300 H0 Z" fill="' + K.body(ROCK, { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    mite(320, 238, 170, 54, '#f2e6c8') + mite(360, 238, 60, 22) + mite(30, 240, 50, 22) +
    /* járda korláttal */
    '<path d="M0 262 C100 256 200 262 300 258 L400 256 V268 C300 270 200 274 100 272 L0 274 Z" fill="' + K.body('#8a7a6a') + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 244 C100 238 200 244 300 240 L400 238" fill="none" stroke="#5a5a5a" stroke-width="2"/>' +
    [20, 80, 140, 200, 260].map(function (x) { return '<path d="M' + x + ' 242 V266" stroke="#5a5a5a" stroke-width="2"/>'; }).join('') +
    visitor(120, 266, 44, '#c0392b') + visitor(150, 266, 36, '#2f6bb4') + visitor(176, 266, 40, '#3a8a4a') +
    K.human(220, 266, 48, { c: '#5a6a3a', p: '#3a3a2a', hair: '#3a2a1a', arm: 'up' }) +
    lamp(100, 120) + lamp(300, 100) +
    /* hangverseny-padok a háttérben */
    '<g opacity=".7">' + [0, 1, 2].map(function (i) { return R(40 + i * 6, 200 - i * 12, 60, 5, '#6a5040', 1, 1); }).join('') + '</g>' +
    L(320, 120, 300, 30, 'óriási állócseppkő', 'end') +
    L(90, 110, 90, 30, 'függőcseppkövek', 'middle') +
    L(250, 262, 270, 286, 'kiépített járda', 'start') +
    L(220, 210, 260, 190, 'idegenvezető', 'start') +
    L(70, 190, 60, 140, 'padok a\nkoncertekhez', 'middle'),
    'A Baradla-barlang egyik nagy terme: hatalmas állócseppkő, függőcseppkövek, kivilágított, korláttal szegélyezett járda látogatókkal és idegenvezetővel, a háttérben padok');

  /* ---------- 5. Tapolcai-tavasbarlang ---------- */
  var p5 = K.svg(
    '<rect width="400" height="300" fill="' + K.grad('l', [mix(ROCK, -0.1), mix(ROCK, -0.3)]) + '"/>' +
    '<rect width="400" height="300" fill="' + K.pat('stones', '#4a3a2a', { op: 0.25 }) + '"/>' +
    /* a város a felszínen */
    '<path d="M0 0 H400 V40 H0 Z" fill="' + K.grad('l', ['#bfe0f5', '#e8f4fb']) + '"/>' +
    '<path d="M0 40 H400" stroke="' + INK + '" stroke-width="1.4"/>' +
    [[30, 18, 30, 22], [70, 10, 26, 30], [110, 22, 34, 18], [270, 14, 30, 26], [310, 20, 40, 20], [360, 8, 24, 32]].map(function (b) { return R(b[0], b[1], b[2], b[3], K.body('#f2e6c8'), 0, 1.1) + P('M' + (b[0] - 2) + ' ' + b[1] + ' L' + (b[0] + b[2] / 2) + ' ' + (b[1] - 8) + ' L' + (b[0] + b[2] + 2) + ' ' + b[1] + ' Z', '#b8502a', 1); }).join('') +
    P('M196 40 V8 L202 0 L208 8 V40 Z', K.body('#f2e6c8'), 1.1) +
    T(160, 34, 'Tapolca városa', { s: 11, w: 700 }) +
    /* barlangjárat */
    P('M0 120 C40 96 90 90 140 100 C200 110 260 92 320 100 C360 106 390 116 400 120 V250 C360 262 300 256 240 262 C180 268 120 258 60 262 C30 264 10 258 0 256 Z', K.grad('r', [[0, '#7a6a58'], [0.7, CAVE], [1, '#231c17']], { cy: 0.4 }), 1.8) +
    tite(60, 100, 20, 10) + tite(130, 98, 16, 8) + tite(280, 96, 18, 9) + tite(350, 104, 16, 8) +
    /* tó */
    '<path d="M0 190 H400 V256 C360 262 300 256 240 262 C180 268 120 258 60 262 C30 264 10 258 0 256 Z" fill="' + K.grad('l', ['#6ad0e0', '#1f6f96']) + '" opacity=".92"/>' +
    '<path d="M0 190 H400" stroke="#d8f4fa" stroke-width="1.6"/>' +
    '<path d="M40 210 q10 -3 20 0 M300 220 q10 -3 20 0 M160 240 q10 -3 20 0" stroke="#d8f4fa" stroke-width="1.3" fill="none"/>' +
    lamp(90, 130) + lamp(320, 126) +
    /* csónak */
    '<g stroke="' + INK + '" stroke-linejoin="round"><path d="M150 188 H262 C256 200 246 204 236 204 H170 C162 204 154 198 150 188 Z" fill="' + K.body('#c0503a', { k: 0.2 }) + '" stroke-width="1.5"/><path d="M152 192 H260" stroke="#ffffff" stroke-width="2"/></g>' +
    K.human(184, 190, 40, { c: '#e0a020', p: '#3a4a5a', hair: '#5a3a22' }) + K.human(218, 190, 34, { c: '#2f6bb4', p: '#3a4a5a', hair: '#2a1a0a' }) +
    '<path d="M240 160 L270 214" stroke="#7a5233" stroke-width="3" stroke-linecap="round"/><path d="M266 208 l8 14 l6 -4 Z" fill="#7a5233" stroke="' + INK + '" stroke-width="1"/>' +
    L(206, 200, 150, 282, 'csónak', 'middle') +
    L(80, 220, 30, 276, 'langyos, kristálytiszta\nkarsztvíz', 'start') +
    L(130, 108, 160, 70, 'alacsony mennyezet', 'start') +
    L(90, 130, 30, 70, 'lámpák', 'middle') +
    L(268, 212, 300, 282, 'evező', 'middle'),
    'Metszet: Tapolca házai a felszínen, alattuk a Tavasbarlang kristálytiszta, langyos vizű tava, rajta csónakban ülő látogatók');

  /* ---------- 6. Barlangi élőlények ---------- */
  function olm(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.2" stroke-linejoin="round">' +
      '<path d="M-60 0 C-50 -8 -20 -10 10 -8 C30 -7 44 -8 52 -4 C58 0 56 6 50 8 C40 10 20 8 10 8 C-20 10 -48 10 -60 0 Z" fill="' + K.body('#f4d4c4', { k: 0.15 }) + '"/>' +
      '<path d="M-60 0 C-72 -4 -84 -2 -92 2 C-84 2 -72 6 -60 4 Z" fill="#f0c8b8"/>' +
      '<path d="M-30 8 L-34 18 L-30 18 M20 8 L22 18 L26 18 M-24 8 L-20 16 M28 6 L32 14" fill="none" stroke-width="1.6"/>' +
      '<path d="M40 -8 c-2 -6 -6 -8 -10 -8 M44 -7 c0 -6 -2 -10 -6 -12 M46 -5 c2 -6 2 -10 0 -14" fill="none" stroke="#d84a5a" stroke-width="2.2"/>' +
      '</g>';
  }
  function beetle(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.1" stroke-linejoin="round">' +
      '<path d="M-6 -6 L-14 -12 M-6 0 L-16 0 M-6 6 L-14 12 M6 -6 L14 -12 M6 0 L16 0 M6 6 L14 12 M-2 -12 L-8 -22 M2 -12 L8 -22" fill="none"/>' +
      '<ellipse cx="0" cy="4" rx="7" ry="10" fill="' + K.body('#c89a6a') + '"/><ellipse cx="0" cy="-9" rx="4" ry="4" fill="#b88a5a"/><path d="M0 -5 V14" stroke-width=".8"/></g>';
  }
  function spider(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1" fill="none"><path d="M0 -40 V-6"/><path d="M-4 -2 L-16 -10 L-22 -2 M-4 0 L-18 2 L-22 10 M-4 2 L-14 10 L-16 18 M4 -2 L16 -10 L22 -2 M4 0 L18 2 L22 10 M4 2 L14 10 L16 18"/><circle cx="0" cy="0" r="5" fill="#d8c8a8"/><circle cx="0" cy="-6" r="3" fill="#c8b898"/></g>';
  }
  var p6 = K.svg(
    caveBox('M0 0 H400 V300 H0 Z', '', '#8a7862') +
    '<path d="M0 0 H400 V36 C340 46 280 32 220 42 C160 52 100 34 40 44 L0 46 Z" fill="' + K.body(ROCK, { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M0 200 C80 192 160 200 240 196 C300 192 350 200 400 196 V300 H0 Z" fill="' + K.grad('l', ['#5fb6d0', '#1f5f80']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M240 196 C300 192 350 200 400 196 V300 H280 C270 260 250 220 240 196 Z" fill="' + K.body(ROCK, { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    tite(80, 40, 40, 14) + tite(330, 40, 50, 16) +
    olm(130, 250, 1.1) +
    beetle(320, 230, 1.3) + spider(200, 96, 1.4) +
    '<g stroke="' + INK + '" stroke-width="1"><ellipse cx="352" cy="262" rx="12" ry="6" fill="#d8d0c8"/><path d="M342 262 h20 M344 258 h16 M344 266 h16" stroke-width=".7"/></g>' +
    lamp(240, 130) +
    L(160, 244, 200, 160, 'barlangi vakgőte\n(nincs látó szeme)', 'middle') +
    L(70, 244, 40, 282, 'halvány, rózsaszínes bőr', 'start') +
    L(176, 236, 220, 286, 'tollas kopoltyú', 'start') +
    L(320, 220, 330, 160, 'vak barlangi bogár', 'middle') +
    L(200, 96, 120, 90, 'barlangi pók', 'end') +
    L(352, 262, 396, 288, 'ászka', 'end'),
    'Barlangi élőlények: a vízben egy halvány, vak barlangi vakgőte tollas kopoltyúval; a sziklákon vak bogár, ászka, fent egy pók');

  /* ---------- 7. A denevér ultrahangja ---------- */
  function moth(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1"><path d="M0 0 C-10 -14 -22 -12 -20 -2 C-22 6 -10 8 0 2 Z M0 0 C10 -14 22 -12 20 -2 C22 6 10 8 0 2 Z" fill="' + K.body('#d8c8a0') + '"/><ellipse cx="0" cy="1" rx="2.4" ry="7" fill="#8a7a5a"/><path d="M-1 -6 l-4 -6 M1 -6 l4 -6" fill="none"/></g>'; }
  var waves = '', i;
  for (i = 1; i <= 4; i++) waves += '<path d="M' + (100 + i * 22) + ' ' + (150 - i * 14) + ' A' + (i * 26) + ' ' + (i * 26) + ' 0 0 1 ' + (100 + i * 22) + ' ' + (150 + i * 14) + '" fill="none" stroke="#2f6bb4" stroke-width="2.2"/>';
  for (i = 1; i <= 3; i++) waves += '<path d="M' + (300 - i * 18) + ' ' + (140 - i * 10) + ' A' + (i * 20) + ' ' + (i * 20) + ' 0 0 0 ' + (300 - i * 18) + ' ' + (140 + i * 10) + '" fill="none" stroke="#c0392b" stroke-width="2" stroke-dasharray="4 3"/>';
  var p7 = K.svg(
    '<rect width="400" height="300" fill="' + K.grad('l', ['#1d2a48', '#3a4a6a']) + '"/>' +
    '<circle cx="340" cy="50" r="18" fill="' + K.ball('#fff8dc', { k: 0.2 }) + '" stroke="#c9bd8a"/>' +
    [[30, 30], [80, 60], [200, 24], [260, 50], [380, 100], [20, 120]].map(function (s) { return '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="1.3" fill="#fffbe6"/>'; }).join('') +
    '<path d="M0 260 C60 240 120 250 180 236 C240 224 320 244 400 230 V300 H0 Z" fill="#1a2a1a"/>' +
    K.tree(40, 262, 1.2, 'fenyo') + K.tree(370, 236, 1, 'fenyo') +
    bat(90, 150, 1.3, '#6a5a5a') + waves + moth(312, 140, 1.4) +
    L(81, 121, 60, 60, 'nagy fül: hallja\na visszhangot', 'middle') +
    L(166, 150, 190, 210, 'ultrahang (a kiáltása)', 'start') +
    L(270, 140, 250, 92, 'visszhang', 'middle') +
    L(312, 130, 330, 80, 'éjjeli lepke', 'middle'),
    'Éjszakai égbolt: a denevér magas hangot ad ki (kék hullámok), amely visszaverődik egy lepkéről (piros szaggatott hullámok); a denevér nagy füle meghallja a visszhangot');

  /* ---------- 8. A denevér teste (felcímkézve) ---------- */
  var p8 = K.svg(paper('#f3f1f6') +
    '<g transform="translate(200 150) scale(3.4)">' +
    '<path d="M-6 -4 C-16 -18 -34 -22 -50 -14 C-44 -10 -42 -4 -44 2 C-38 -2 -30 0 -28 6 C-22 0 -14 2 -10 8 C-8 4 -6 2 -4 2 Z" fill="' + K.body('#8a7272', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width=".45" stroke-linejoin="round"/>' +
    '<path d="M6 -4 C16 -18 34 -22 50 -14 C44 -10 42 -4 44 2 C38 -2 30 0 28 6 C22 0 14 2 10 8 C8 4 6 2 4 2 Z" fill="' + K.body('#8a7272', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width=".45" stroke-linejoin="round"/>' +
    '<path d="M-6 -4 L-24 -15 L-50 -14 M-24 -15 L-44 2 M-24 -15 L-28 6 M-6 -2 L-16 -6 L-10 8 M6 -4 L24 -15 L50 -14 M24 -15 L44 2 M24 -15 L28 6 M6 -2 L16 -6 L10 8" fill="none" stroke="#3a2a2a" stroke-width=".7"/>' +
    '<path d="M-24 -15 l-1 -2.5 M24 -15 l1 -2.5" stroke="' + INK + '" stroke-width=".9"/>' +
    '<path d="M-5 10 C-4 16 4 16 5 10 L0 18 Z" fill="#9a8282" stroke="' + INK + '" stroke-width=".4"/>' +
    '<ellipse cx="0" cy="2" rx="7" ry="10" fill="' + K.body('#7a5a4a') + '" stroke="' + INK + '" stroke-width=".45"/>' +
    '<path d="M-3 4 l-1 2 M0 5 l0 2 M3 4 l1 2" stroke="#5a3a2a" stroke-width=".4"/>' +
    '<circle cx="0" cy="-9" r="6" fill="' + K.ball('#7a5a4a', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width=".45"/>' +
    '<path d="M-4 -12 L-8 -23 L-1 -14 Z M4 -12 L8 -23 L1 -14 Z" fill="#a07a6a" stroke="' + INK + '" stroke-width=".45"/><path d="M-4.5 -15 L-6.5 -20 M4.5 -15 L6.5 -20" stroke="#5a3a3a" stroke-width=".35"/>' +
    '<circle cx="-2.2" cy="-9.5" r="1" fill="#1d1d1d"/><circle cx="2.2" cy="-9.5" r="1" fill="#1d1d1d"/><path d="M-1.5 -6 q1.5 1.2 3 0" fill="none" stroke="#1d1d1d" stroke-width=".4"/>' +
    '<path d="M-4 11 l-2 3 M4 11 l2 3" stroke="' + INK + '" stroke-width=".6"/>' +
    '</g>' +
    L(200 - 8 * 3.4, 150 - 22 * 3.4, 120, 20, 'nagy fül', 'end') +
    L(200 - 24 * 3.4, 150 - 16 * 3.4, 40, 40, 'hüvelykujj karommal', 'start') +
    L(200 - 34 * 3.4, 150 - 4 * 3.4, 20, 210, 'szárnyhártya: vékony bőr\naz ujjak között', 'start') +
    L(200 + 36 * 3.4, 150 - 8 * 3.4, 340, 230, 'hosszú ujjcsontok', 'middle') +
    L(200 + 5 * 3.4, 150 + 13 * 3.4, 260, 270, 'farokhártya', 'start') +
    L(200 - 5 * 3.4, 150 + 13 * 3.4, 140, 270, 'lábak: ezekkel lóg\nfejjel lefelé', 'end') +
    L(200 + 2.2 * 3.4, 150 - 9.5 * 3.4, 300, 20, 'kicsi szem (lát is!)', 'middle'),
    'Felcímkézett denevér kiterjesztett szárnnyal: nagy fül, kicsi szem, hüvelykujj karommal, hosszú ujjcsontok, köztük szárnyhártya, farokhártya és kapaszkodó lábak');

  /* ---------- 9. Téli álom a barlangban ---------- */
  var p9 = K.svg(
    caveBox('M0 0 H400 V300 H0 Z', '', '#86745e') +
    '<path d="M0 0 H400 V70 C340 90 280 66 220 80 C160 94 100 70 40 84 L0 86 Z" fill="' + K.body(ROCK, { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    [[60, 84], [80, 82], [100, 80], [120, 80], [70, 98], [90, 96], [110, 94], [180, 82], [200, 84], [220, 80], [240, 78]].map(function (b, j) { return hanging(b[0], b[1] - (j > 3 && j < 7 ? 14 : 0) + (j > 3 && j < 7 ? 14 : 0), 0.9); }).join('') +
    '<path d="M0 250 C80 242 160 252 240 246 C300 242 350 250 400 246 V300 H0 Z" fill="' + K.body(ROCK, { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    /* hőmérő */
    '<g stroke="' + INK + '" stroke-width="1.3">' + R(320, 120, 22, 110, '#ffffff', 11, 1.4) + C(331, 222, 14, '#d84a3a', 1.4) + '<rect x="327" y="170" width="8" height="52" fill="#d84a3a" stroke="none"/>' +
    [130, 150, 170, 190, 210].map(function (y) { return '<path d="M320 ' + y + ' h6" stroke-width="1"/>'; }).join('') + '</g>' +
    T(312, 194, 'kb. 10 °C', { s: 13, w: 700, a: 'end', c: '#ffffff' }) +
    T(180, 226, 'Csitt! Itt alszanak.', { s: 14, w: 700, c: '#ffffff' }) +
    '<path d="M140 130 q6 -6 12 0 M150 120 q5 -5 10 0" fill="none" stroke="#cfd8e8" stroke-width="1.4"/>' + T(168, 118, 'z', { s: 14, c: '#ffffff', w: 700 }) + T(178, 106, 'Z', { s: 16, c: '#ffffff', w: 700 }) +
    L(100, 110, 80, 160, 'fejjel lefelé lógnak,\nszárnyukba burkolózva', 'middle') +
    L(331, 140, 300, 120, 'hőmérő', 'end'),
    'Denevércsoport alszik fejjel lefelé lógva egy barlang mennyezetén; mellette hőmérő, amely egyenletes, kb. 10 fokos hűvöst mutat');

  /* ---------- 10. A barlangász felszerelése ---------- */
  var p10 = K.svg(paper('#f4f1ea') +
    '<path d="M240 0 H400 V300 H240 C260 240 230 200 250 140 C266 90 240 40 240 0 Z" fill="' + K.grad('l', [ROCK, mix(ROCK, -0.2)]) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M240 0 H400 V300 H240 C260 240 230 200 250 140 C266 90 240 40 240 0 Z" fill="' + K.pat('stones', '#5a4a3a', { op: 0.3 }) + '"/>' +
    '<path d="M300 0 V40 C296 80 304 120 296 160" stroke="#e86a2a" stroke-width="3" fill="none"/>' + C(300, 20, 4, '#8a8a8a', 1.2) +
    /* barlangász */
    '<g transform="translate(160 280)" stroke="' + INK + '" stroke-linejoin="round" stroke-width="1.5">' +
    '<path d="M-26 0 h20 v-10 h-18 Z M6 0 h20 l-2 -10 h-18 Z" fill="#2a2a2a"/>' +
    '<path d="M-22 -10 L-24 -40 L-26 -110 H26 L24 -40 L22 -10 H4 L2 -70 H-2 L-4 -10 Z" fill="' + K.body('#e8762a', { k: 0.22 }) + '"/>' +
    '<path d="M-28 -80 H28 L26 -66 H-26 Z" fill="#3a3a5a"/><path d="M-10 -66 L-4 -50 M10 -66 L4 -50" stroke-width="2"/><circle cx="0" cy="-48" r="5" fill="#c0c0c0"/>' +
    '<path d="M-26 -110 C-34 -100 -38 -80 -40 -60 L-32 -58 C-30 -76 -26 -94 -22 -104 Z M26 -110 C34 -100 40 -84 44 -70 L36 -66 C32 -80 28 -94 22 -104 Z" fill="' + K.body('#e8762a', { k: 0.22 }) + '"/>' +
    '<circle cx="-36" cy="-56" r="6" fill="#d8b030"/><circle cx="40" cy="-66" r="6" fill="#d8b030"/>' +
    '<path d="M-10 -110 C-12 -124 12 -124 10 -110 Z" fill="#f1c7a1"/>' +
    '<ellipse cx="0" cy="-128" rx="12" ry="13" fill="' + K.ball('#f1c7a1', { k: 0.25 }) + '"/>' +
    '<path d="M-15 -130 C-15 -150 15 -150 15 -130 L17 -128 H-17 Z" fill="' + K.body('#f0d030', { k: 0.3 }) + '"/>' +
    R(-6, -146, 12, 8, '#4a4a4a', 2, 1.2) + '<circle cx="0" cy="-142" r="3" fill="#fff6c2"/>' +
    '<path d="M6 -142 L80 -170 L80 -114 Z" fill="#fff6a0" opacity=".5" stroke="none"/>' +
    '<path d="M30 -100 C60 -96 70 -76 60 -60 C50 -46 34 -50 34 -64" fill="none" stroke="#2f6bb4" stroke-width="2.4"/>' +
    '</g>' +
    '<g stroke="' + INK + '" stroke-width="1.2">' + R(30, 236, 34, 44, K.body('#3a6a9a'), 5, 1.4) + '<path d="M36 236 C36 226 58 226 58 236" fill="none" stroke-width="2"/>' + R(40, 252, 14, 8, '#e0b53a', 2, 1) + '</g>' +
    L(160, 138, 128, 40, 'sisak fejlámpával', 'end') +
    L(150, 200, 96, 110, 'erős overall', 'end') +
    L(160, 232, 112, 170, 'beülő heveder', 'end') +
    L(218, 214, 226, 252, 'kötél', 'start') +
    L(200, 214, 212, 180, 'kesztyű', 'start') +
    L(176, 276, 210, 290, 'gumicsizma', 'start') +
    L(47, 236, 52, 214, 'tartalék lámpa,\nvíz, étel', 'middle') +
    L(300, 20, 352, 40, 'rögzítési pont', 'middle'),
    'Barlangász teljes felszerelésben: sisak fejlámpával, narancssárga overall, beülő heveder, kötél, kesztyű, gumicsizma; mellette hátizsák tartalék lámpával, vízzel és étellel');

  /* ---------- 11. Egy bánya metszete ---------- */
  var p11 = K.svg(K.sky('#cfe6f5', '#f4fafd') +
    '<rect x="0" y="80" width="400" height="220" fill="' + K.grad('l', ['#b89a72', '#7a6248']) + '"/>' +
    '<rect x="0" y="80" width="400" height="220" fill="' + K.pat('stones', '#4a3a2a', { op: 0.25 }) + '"/>' +
    '<path d="M0 80 H400" stroke="' + INK + '" stroke-width="1.4"/><rect y="74" width="400" height="8" fill="' + K.body('#6aa84f') + '" stroke="' + INK + '" stroke-width="1"/>' +
    /* széntelep */
    '<path d="M0 200 C100 192 200 206 300 198 C340 196 370 200 400 198 V232 C370 234 340 230 300 232 C200 240 100 226 0 234 Z" fill="' + K.grad('l', ['#3a3a3a', '#1a1a1a']) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M20 214 l6 -4 l4 6 M120 222 l8 -6 M260 214 l6 4 l6 -6 M350 214 l6 -4" stroke="#6a6a6a" stroke-width="1"/>' +
    /* aknatorony */
    '<g stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"><path d="M60 80 L76 18 H92 L108 80" fill="none" stroke="#7a3a2a" stroke-width="3.2"/><path d="M66 60 H102 M71 40 H97 M66 60 L97 40 M102 60 L71 40" stroke="#7a3a2a" stroke-width="1.6"/>' +
    '<circle cx="84" cy="18" r="9" fill="#ffffff" stroke-width="2"/><circle cx="84" cy="18" r="2" fill="' + INK + '"/>' + R(116, 44, 50, 36, K.body('#c0503a'), 0, 1.4) + R(126, 54, 12, 12, '#9cc8ec', 0, 1) + '<path d="M93 18 L130 50" stroke-width="1"/></g>' +
    /* akna */
    R(74, 80, 20, 190, '#2a221c', 0, 1.4) + '<path d="M80 80 V250 M88 80 V250" stroke="#8a8a8a" stroke-width="1"/>' +
    R(76, 180, 16, 22, K.body('#8a9aaa'), 1, 1.2) +
    /* vágat */
    '<path d="M94 200 H380 V232 H94 Z" fill="#2a221c" stroke="' + INK + '" stroke-width="1.4"/>' +
    [130, 180, 230, 280, 330].map(function (x) { return '<path d="M' + x + ' 232 V202 M' + (x + 20) + ' 232 V202 M' + (x - 4) + ' 202 H' + (x + 24) + '" stroke="#a8743a" stroke-width="4"/>'; }).join('') +
    '<path d="M94 232 H380" stroke="#8a8a8a" stroke-width="2"/>' +
    '<g stroke="' + INK + '" stroke-width="1.2">' + R(200, 216, 30, 14, K.body('#5a5a5a'), 2, 1.2) + '<path d="M202 216 C206 208 224 208 228 216 Z" fill="#1a1a1a"/>' + C(206, 231, 3, '#8a8a8a', 1) + C(224, 231, 3, '#8a8a8a', 1) + '</g>' +
    K.human(300, 230, 26, { c: '#3a4a6a', p: '#2a2a3a', hair: '#2a1a0a' }) + '<circle cx="300" cy="205" r="2.6" fill="#fff6c2" stroke="' + INK + '" stroke-width=".6"/>' +
    /* szellőzés */
    R(320, 52, 24, 28, K.body('#8a8a8a'), 0, 1.2) + '<circle cx="332" cy="64" r="8" fill="#ffffff" stroke="' + INK + '" stroke-width="1"/><path d="M332 56 V72 M324 64 H340" stroke="' + INK + '" stroke-width="1"/>' +
    R(326, 80, 12, 120, '#3a2e26', 0, 1.2) +
    arr(332, 120, 332, 90, '#2f6bb4', 2) +
    L(92, 22, 150, 24, 'aknatorony\nkötélkerékkel', 'start') +
    L(84, 120, 40, 100, 'akna', 'end') +
    L(84, 190, 40, 150, 'szállítókas\n(lift)', 'middle') +
    L(160, 202, 170, 120, 'fa dúcolás', 'middle') +
    L(215, 222, 230, 270, 'csille', 'start') +
    L(360, 216, 370, 270, 'vágat (folyosó)', 'end') +
    L(40, 228, 30, 290, 'széntelep', 'start') +
    L(332, 64, 360, 30, 'szellőztető\nventilátor', 'middle'),
    'Bánya metszete: aknatorony kötélkerékkel, függőleges akna szállítókassal, vízszintes vágat fa dúcolással és csillével, bányásszal, szellőztető ventilátor, a mélyben széntelep');

  /* ---------- 12. A bányász ---------- */
  function canary(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.2" stroke-linejoin="round">' +
      '<path d="M-16 0 V-30 C-16 -44 16 -44 16 -30 V0 Z" fill="#fff8e0" opacity=".3"/>' +
      '<path d="M-16 0 V-30 C-16 -44 16 -44 16 -30 V0 M-8 0 V-38 M0 0 V-41 M8 0 V-38 M-16 -20 H16" fill="none" stroke="#a8781a"/><path d="M-20 0 H20" stroke="#a8781a" stroke-width="3"/><circle cx="0" cy="-44" r="3" fill="none" stroke="#a8781a"/>' +
      '<path d="M-6 -12 C-8 -20 -2 -24 4 -22 C8 -20 8 -14 4 -10 C0 -8 -4 -8 -6 -12 Z" fill="' + K.body('#ffd23f') + '"/><circle cx="3" cy="-19" r="1" fill="' + INK + '"/><path d="M7 -19 l3 1 l-3 1" fill="#e8a33a"/></g>';
  }
  var p12 = K.svg(
    '<rect width="400" height="300" fill="' + K.grad('r', [[0, '#7a6450'], [0.8, '#2e241c'], [1, '#1a140f']], { cx: 0.45, cy: 0.5, r: 0.8 }) + '"/>' +
    '<path d="M60 300 V60 H340 V300" fill="none" stroke="#a8743a" stroke-width="14"/><path d="M60 300 V60 H340 V300" fill="none" stroke="#6a4a2a" stroke-width="1.4"/>' +
    '<path d="M60 300 V60 H340 V300" fill="' + K.pat('wood', '#6a4a2a', { op: 0.4 }) + '" stroke="none" opacity="0"/>' +
    '<path d="M70 270 L330 270" stroke="#7a7a7a" stroke-width="3"/>' +
    '<g stroke="' + INK + '" stroke-width="1.3">' + R(220, 230, 70, 34, K.body('#5a5a5a', { k: 0.25 }), 3, 1.4) + '<path d="M222 230 C230 216 280 216 288 230 Z" fill="#1a1a1a"/>' + C(234, 266, 6, '#8a8a8a', 1.2) + C(276, 266, 6, '#8a8a8a', 1.2) + '</g>' +
    K.human(140, 270, 120, { c: '#3a4a6a', p: '#2a2a3a', hair: '#2a1a0a', arm: 'up' }) +
    '<path d="M128 156 C128 140 152 140 152 156 L154 158 H126 Z" fill="' + K.body('#ffffff', { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.3"/>' + R(135, 146, 10, 7, '#4a4a4a', 2, 1) + '<circle cx="140" cy="150" r="2.4" fill="#fff6c2"/>' +
    '<path d="M146 150 L230 120 L230 190 Z" fill="#fff6a0" opacity=".3"/>' +
    '<path d="M164 140 L188 118" stroke="#7a5233" stroke-width="4" stroke-linecap="round"/><path d="M178 112 L198 126 L194 130 Z" fill="#9a9a9a" stroke="' + INK + '" stroke-width="1"/>' +
    canary(310, 120, 1.3) +
    '<path d="M246 52 V64" stroke="' + INK + '" stroke-width="1"/>' +
    L(140, 150, 100, 40, 'sisak lámpával', 'end') +
    L(188, 118, 200, 60, 'csákány', 'middle') +
    L(255, 247, 300, 290, 'csille szénnel', 'start') +
    L(310, 90, 300, 40, 'kanári (régen jelzett,\nha rossz a levegő)', 'middle') +
    L(66, 200, 30, 240, 'fa ácsolat', 'start'),
    'Bányász sisaklámpával csákánnyal dolgozik egy fával dúcolt vágatban; mellette szénnel teli csille és egy kalitkában kanári');

  /* ---------- 13. A metróépítés ---------- */
  var p13 = K.svg(K.sky('#cfe6f5', '#f4fafd') +
    [[20, 40, 40, 40], [70, 20, 44, 60], [130, 34, 36, 46], [250, 26, 44, 54], [310, 40, 34, 40], [354, 18, 40, 62]].map(function (b) { return R(b[0], b[1], b[2], b[3], K.body('#e8dcc8'), 0, 1.1) + [0, 1, 2].map(function (r) { return '<rect x="' + (b[0] + 6) + '" y="' + (b[1] + 6 + r * 16) + '" width="8" height="8" fill="#9cc8ec" stroke="' + INK + '" stroke-width=".6"/><rect x="' + (b[0] + b[2] - 14) + '" y="' + (b[1] + 6 + r * 16) + '" width="8" height="8" fill="#9cc8ec" stroke="' + INK + '" stroke-width=".6"/>'; }).join(''); }).join('') +
    '<rect y="80" width="400" height="220" fill="' + K.grad('l', ['#a8865e', '#6a5038']) + '"/>' +
    '<rect y="80" width="400" height="220" fill="' + K.pat('stones', '#4a3a2a', { op: 0.25 }) + '"/>' +
    '<rect y="76" width="400" height="6" fill="#6a6a6a" stroke="' + INK + '" stroke-width="1"/>' +
    /* kész alagút gyűrűkkel */
    R(0, 170, 230, 80, '#5a5a5a', 0, 1.4) + R(0, 178, 230, 64, '#d8d4cc', 0, 1) +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (k) { return '<line x1="' + (k * 22) + '" y1="178" x2="' + (k * 22) + '" y2="242" stroke="#8a8a8a" stroke-width="1.4"/>'; }).join('') +
    /* szállítószalag és vonat */
    '<path d="M10 236 H240" stroke="#2a2a2a" stroke-width="3"/>' + R(30, 216, 60, 18, K.body('#3f6a9a'), 2, 1.2) + R(96, 216, 60, 18, K.body('#3f6a9a'), 2, 1.2) +
    '<path d="M240 196 H20" stroke="#4a4a4a" stroke-width="4"/>' + [40, 80, 120, 160, 200].map(function (x) { return '<path d="M' + x + ' 196 l6 -3 l6 3" fill="#8a6a4a" stroke="' + INK + '" stroke-width=".6"/>'; }).join('') +
    /* fúrópajzs */
    R(230, 166, 110, 88, K.body('#e8a33a', { k: 0.25 }), 4, 1.6) +
    '<path d="M250 166 V254 M290 166 V254" stroke="#a8701a" stroke-width="1.4"/>' +
    P('M340 160 H352 V260 H340 Z', K.body('#8a8a8a'), 1.5) +
    [176, 194, 212, 230, 248].map(function (y) { return '<path d="M352 ' + y + ' l8 -4 l0 8 Z" fill="#5a5a5a" stroke="' + INK + '" stroke-width=".8"/>'; }).join('') +
    '<circle cx="346" cy="210" r="8" fill="#5a5a5a" stroke="' + INK + '" stroke-width="1.2"/>' +
    arr(300, 152, 380, 152, '#c0392b', 2.6) + T(340, 146, 'halad előre', { s: 11, w: 700, c: '#a02a1a' }) +
    K.human(70, 214, 30, { c: '#f08a24', p: '#2f4a7a', hair: '#4a3020' }) +
    L(356, 200, 380, 280, 'forgó vágófej', 'end') +
    L(286, 190, 300, 110, 'fúrópajzs\n(a „vakond”)', 'middle') +
    L(150, 180, 120, 120, 'kész alagútgyűrűk\n(betonelemek)', 'middle') +
    L(120, 196, 120, 270, 'szállítószalag a kifúrt földnek', 'middle') +
    L(126, 225, 60, 150, 'kis vonat', 'middle'),
    'Metróépítés metszete: a város házai alatt egy nagy, sárga fúrópajzs forgó vágófejjel halad előre; mögötte betonelemekből álló alagútgyűrűk, szállítószalag és kis vonat');

  /* ---------- 14. Hihetetlen (rajz) ---------- */
  var p14 = K.svg(
    caveBox('M0 0 H400 V300 H0 Z', '', '#8c7a64') +
    '<path d="M0 0 H400 V50 C300 70 260 40 200 60 C140 80 100 50 0 60 Z" fill="' + K.body(ROCK, { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<ellipse cx="220" cy="20" rx="70" ry="22" fill="' + K.grad('l', ['#bfe0f5', '#eef8fd']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M180 30 L120 260 H330 L260 30 Z" fill="#fff6c2" opacity=".18"/>' +
    '<path d="M0 240 C80 230 160 246 240 236 C300 230 350 240 400 236 V300 H0 Z" fill="' + K.body(ROCK, { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    K.tree(170, 238, 1.3) + K.tree(220, 240, 1.6) + K.tree(270, 238, 1.2) + K.tree(130, 240, 0.9) +
    K.cloud(250, 120, 0.6, '#e8eef4') +
    K.human(330, 240, 22, { c: '#e8762a', p: '#2a2a3a' }) +
    T(200, 290, 'Barlang, amelyben dzsungel nő', { s: 13, w: 700, c: '#ffffff' }),
    'Hatalmas barlangterem, amelynek beszakadt mennyezetén át fény ömlik be: lent fák nőnek, fent felhő lebeg, egy apró ember mutatja a méretet');

  S.addFuzet({
    id: 'barlangok',
    order: 23,
    title: 'Barlangok és a föld alatti világ',
    icon: '🦇',
    color: '#5a4636',
    blurb: 'Cseppkövek, barlangi tavak, denevérek és vak állatok – meg a bányák és a metró: utazás a lábunk alá!',
    cover: cover,
    links: [
      { href: '#/fuzetek/vulkanok', label: '🌋 Füzet: Vulkánok és földrengések' },
      { href: '#/fuzetek/magyarorszag', label: '🌷 Füzet: Magyarország csodái' },
      { href: '#/fuzetek/allatok', label: '🐾 Füzet: Az állatvilág' },
      { href: '#/lecke/foldrajz/fold-szerkezete', label: '🌍 A Föld szerkezete – földrajz lecke' }
    ],
    pages: [
      {
        type: 'abra', title: 'Hogyan keletkezik a barlang?',
        art: p1, caption: 'Egy karsztvidék metszete. A víz évezredek alatt oldja ki a járatokat.',
        text: [
          'Az esővíz a levegőből és a talajból egy kis **szén-dioxidot** old magába, ettől **enyhén savas** lesz. Ez a víz lassan feloldja a **mészkövet**.',
          'A víz a kőzet repedésein szivárog lefelé, és **ezer és ezer év** alatt egyre szélesebb járatokat old ki. Így születik a **barlang**. Az ilyen, mészkőből álló vidéket **karsztnak** hívjuk.'
        ],
        extra: 'A szén-dioxid a vízzel szénsavat alkot, amely a kalcium-karbonátot (mészkövet) vízben oldódó kalcium-hidrogén-karbonáttá alakítja. Ugyanez a reakció visszafelé építi a cseppköveket.'
      },
      {
        type: 'abra', title: 'Milyen cseppkövek vannak?',
        art: p2, caption: 'A legismertebb cseppkőformák.',
        text: [
          'A mennyezetről lelógó cseppkő a **függőcseppkő**. Fiatalon vékony, üreges cső, olyan, mint egy szívószál: ez a **szalmacseppkő**. A padlóról felfelé nő az **állócseppkő**.',
          'Ha a kettő összeér, **oszlop** lesz belőlük. Ahol a víz ferde falon csorog le, hullámos **cseppkőzászló** alakul ki – ha megkopogtatják, némelyik még szól is!'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan nő a cseppkő?',
        text: [
          'A barlang mennyezetén egy vízcsepp jelenik meg. Ebben a vízben **oldott mész** van, amelyet a víz útközben szedett fel a kőzetből.',
          'Amikor a csepp a barlang levegőjéhez ér, egy kis szén-dioxidot elveszít, és a mész egy része **apró kristályokként** kiválik. Így minden csepp egy hajszálvékony gyűrűt hagy maga után.',
          'Ahol a csepp a földre esik, ott a maradék mész is kiválik, és **alulról** nő a cseppkő. Ez **nagyon lassú**: sokszor egy emberöltő alatt is csak néhány millimétert nő.'
        ],
        art: p3, caption: 'Egy cseppkő csúcsa nagyítóval.',
        tudtad: 'A cseppköveket **nem szabad megérinteni**: a kezünk zsíros nyoma ott marad, és azon a helyen a cseppkő nem nő tovább.'
      },
      {
        type: 'kerdes', title: 'Mi van az Aggteleki-cseppkőbarlangban?',
        text: [
          'Magyarország leghíresebb barlangja a **Baradla**, az **Aggteleki-karsztban**. Járatai a szlovákiai **Domica-barlanggal** együtt **több mint 25 km** hosszúak.',
          'Óriási termeiben különös formájú cseppkövek állnak. Egyik nagy termében **hangversenyeket** is tartanak, mert a barlangban gyönyörűen szól a zene.',
          'A barlangban egész évben **hűvös** van, kb. **10 °C**. Nyáron is érdemes pulóvert vinni!'
        ],
        art: p4, caption: 'Egy kivilágított terem a Baradlában (vázlat).',
        tudtad: 'Az Aggteleki-karszt és a Szlovák-karszt barlangjai **1995 óta** a **világörökség** részei.'
      },
      {
        type: 'kerdes', title: 'Hol lehet csónakázni egy barlangban?',
        text: [
          'A **Tapolcai-tavasbarlang** a Balaton-felvidéken, **Tapolca városa alatt** húzódik. **1902-ben** fedezték fel, amikor egy kutat ástak.',
          'A barlang járatait **langyos, kristálytiszta karsztvíz** tölti ki. A látogatók **csónakba** ülnek, és lámpafénynél eveznek a föld alatti tavon, a sziklamennyezet alatt.',
          'A víz olyan tiszta, hogy a lámpák fényénél egészen a mederig le lehet látni.'
        ],
        art: p5, caption: 'A Tavasbarlang a város alatt (vázlat).',
        tudtad: 'A barlangban télen-nyáron kb. **20 °C** van.'
      },
      {
        type: 'kerdes', title: 'Kik élnek a barlang mélyén?',
        text: [
          'A barlang mélyén **örök sötétség** van. Az itt élő állatok közül sokan **vakok**, hiszen a szemnek nincs hasznát. Sokan **színtelenek** vagy halványak is.',
          'Helyette nagyon jól **tapintanak** és **szagolnak**: hosszú csápjuk, érzékeny szőreik vannak. Mivel kevés az élelem, **lassan élnek**, és keveset esznek.',
          'A leghíresebb barlangi állat a **barlangi vakgőte** (Proteus). Szlovénia és Horvátország barlangjainak vizében él, és **több mint 100 évig** is élhet.'
        ],
        art: p6, caption: 'Barlangi állatok: vakgőte, vak bogár, pók és ászka.',
        tudtad: 'A barlangi vakgőte **évekig** is kibírja étel nélkül.'
      },
      {
        type: 'kerdes', title: 'Hogyan lát a denevér a sötétben?',
        text: [
          'A denevér nem a szemével, hanem a **fülével** „lát”. Repülés közben nagyon magas hangokat, **ultrahangot** ad ki. Ezt mi nem halljuk.',
          'A hang visszaverődik a fákról, falakról és a rovarokról. A denevér nagy füle meghallja a **visszhangot**, és ebből tudja, mi van előtte, milyen messze, és merre mozog.',
          'Ezt **visszhangos tájékozódásnak** hívjuk. Ennek segítségével a teljes sötétben is elkapja a repülő lepkét.'
        ],
        art: p7, caption: 'Kék: a denevér hangja. Piros: a lepkéről visszaverődő visszhang.',
        tudtad: 'A denevérek **látnak** is, nem vakok! A „vak, mint a denevér” mondás téves.'
      },
      {
        type: 'abra', title: 'Milyen a denevér teste?',
        art: p8, caption: 'Denevér kiterjesztett szárnnyal.',
        text: [
          'A denevér **emlős**: a kicsinyeit anyatejjel táplálja. Ez az egyetlen emlős, amely **igazán repülni** tud.',
          'A szárnya valójában egy nagy **kéz**: a nagyon hosszú **ujjcsontok** között vékony **bőrhártya** feszül. Csak a hüvelykujja kicsi, azzal kapaszkodik.'
        ]
      },
      {
        type: 'kerdes', title: 'Miért alszanak a denevérek a barlangban?',
        text: [
          'Télen nincs repülő rovar, ezért a denevérek **téli álmot** alszanak. A barlang jó hely ehhez: a levegője egész télen **egyenletesen hűvös**, és nem fagy be.',
          'Fejjel lefelé lógnak, a szárnyukba burkolóznak. A testük lehűl, a szívük nagyon lassan ver, így a nyáron gyűjtött **zsírtartalékuk** kitart tavaszig.',
          'Ha valaki felébreszti őket, sok energiát elhasználnak, és ez az életükbe kerülhet. Ezért **télen tilos** zavarni őket.'
        ],
        art: p9, caption: 'Alvó denevérek a barlang mennyezetén.',
        tudtad: 'Magyarországon **28 denevérfaj** él, és **mindegyik védett**.'
      },
      {
        type: 'kerdes', title: 'Mit visz magával a barlangász?',
        text: [
          'A **barlangkutatók** új járatokat fedeznek fel és térképeznek. A barlang veszélyes hely lehet: sötét, csúszós, és lehetnek benne mély aknák és víz.',
          'Ezért mindig **sisakot fejlámpával**, tartalék lámpát, erős ruhát, kesztyűt és ha kell, **kötelet** visznek. Soha nem mennek **egyedül**, és mindig szólnak valakinek, hová indulnak.',
          'Gyerekként a **kiépített**, vezetett barlangtúrákon lehet barlangot nézni. Ott járda, korlát és lámpák vannak, és idegenvezető kísér.'
        ],
        art: p10, caption: 'Egy barlangász felszerelése.',
        tudtad: 'Barlangba **csak engedéllyel** és tapasztalt vezetővel szabad lemenni. Ismeretlen barlangba vagy bányába soha ne mássz be!'
      },
      {
        type: 'abra', title: 'Hogyan néz ki egy bánya belülről?',
        art: p11, caption: 'Egy szénbánya vázlatos metszete.',
        text: [
          'A **bánya** ember ásta föld alatti üreg, amelyből értékes ásványokat, szenet, ércet vagy sót hoznak a felszínre.',
          'A bányászok függőleges **aknán** szállnak le egy liftben, a **szállítókasban**. Lent vízszintes folyosók, **vágatok** vezetnek a széntelephez. A kitermelt szenet kis kocsikban, **csillékben** viszik ki.'
        ],
        extra: 'A mély bányákban a szellőztetés életfontosságú: friss levegőt kell lejuttatni, és el kell távolítani a robbanásveszélyes sújtólégnek nevezett metángázt.'
      },
      {
        type: 'kerdes', title: 'Milyen a bányászok élete?',
        text: [
          'A bányászmunka **nehéz és veszélyes**. Régen kézzel, csákánnyal fejtették a szenet; ma nagy gépek dolgoznak a mélyben.',
          'Régen a bányászok **kanárit** vittek le magukkal kalitkában. Ha a levegőben mérges gáz volt, a kis madár hamarabb rosszul lett, és ez figyelmeztette az embereket. Ma ezt **gázérzékelő műszerek** végzik.',
          'A magyar bányászok így köszöntik egymást: **„Jó szerencsét!”** Védőszentjük **Szent Borbála**, akinek ünnepe december 4.'
        ],
        art: p12, caption: 'Bányász a vágatban, mellette csille és egy kanári.',
        tudtad: 'Régi bányákba **soha ne menj be**: beomolhatnak, és mérges gáz is lehet bennük.'
      },
      {
        type: 'kerdes', title: 'Hogyan épül a metró alagútja?',
        text: [
          'A nagyvárosokban a forgalom egy részét a föld alá viszik. A **metróalagutat** ma egy hatalmas gép, a **fúrópajzs** fúrja: elöl a forgó **vágófej** lassan „rágja” a földet, mint egy óriási vakond.',
          'A kifúrt földet **szállítószalag** viszi hátra. A gép mögött robotkar rakja körbe **betonelemekből** az alagút falát, gyűrűről gyűrűre.',
          'Budapesten **1896** óta jár földalatti: ez az **M1**, az európai kontinens első földalattija. A legújabb vonalat, az **M4**-et **2014-ben** adták át.'
        ],
        art: p13, caption: 'Fúrópajzs a város alatt (vázlat).',
        extra: 'A régi M1-es vonalat még a felszín alatt, nyitott munkagödörben építették, majd lefedték. A mély fekvésű vonalaknál (M2, M3, M4) zárt, pajzsos alagútépítést alkalmaztak.'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🌳', t: 'A vietnami **Son Doong**-barlang egyes termeiben olyan nagy a tér, hogy saját **dzsungel** nő benne, és néha **felhő** is lebeg a mennyezete alatt.' },
          { icon: '🗺️', t: 'A világ leghosszabb ismert barlangrendszere az amerikai **Mammoth-barlang**: eddig **több mint 680 km**-nyi járatát térképezték fel.' },
          { icon: '🎨', t: 'A franciaországi **Lascaux**-barlang falára kb. **17 000 éve** festettek lovakat, bikákat és szarvasokat az ősemberek.' },
          { icon: '♨️', t: '**Budapest** alatt is sok barlang rejtőzik. Ezeket nagyrészt a feltörő **meleg vizek** oldották ki a kőzetből.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Melyik kőzetet oldja fel lassan az esővíz, és így alakul ki benne a cseppkőbarlang?', options: ['A gránitot', 'A bazaltot', 'A mészkövet', 'A homokkövet'], answer: 2, explain: 'A szén-dioxidtól enyhén savas víz a mészkövet oldja; ilyen vidéken (karszton) keletkeznek a cseppkőbarlangok.' },
      { q: 'Minek hívjuk, amikor a függőcseppkő és az alatta növő állócseppkő összenő?', options: ['Oszlopnak', 'Zárókőnek', 'Kráternek', 'Víznyelőnek'], answer: 0, explain: 'A felülről és alulról növő cseppkő összeérve oszlopot alkot.' },
      { q: 'Hogyan tájékozódik a denevér a teljes sötétben?', options: ['Kizárólag a szaglása alapján', 'A csillagok fényét követve', 'A testmeleget érzékelve', 'A hangja visszhangjával'], answer: 3, explain: 'A denevér ultrahangot ad ki, és a visszaverődő visszhangból tudja, mi van körülötte.' },
      { q: 'Mivel járják be a látogatók a Tapolcai-tavasbarlangot?', options: ['Kisvasúttal', 'Csónakkal', 'Kerékpárral', 'Felvonóval'], answer: 1, explain: 'A Tavasbarlang járatait víz tölti ki, ezért a látogatók csónakkal eveznek benne.' },
      { q: 'Miért nem szabad megfogni a cseppköveket?', options: ['Mert belülről nagyon forrók', 'Mert mérgező anyag borítja őket', 'Mert a kezünk zsírja árt nekik', 'Mert áram folyik át rajtuk'], answer: 2, explain: 'A kezünk zsíros nyoma ott marad a cseppkövön, és azon a helyen nem válik ki tovább a mész.' },
      { q: 'Hogyan köszöntik egymást hagyományosan a magyar bányászok?', options: ['„Jó szerencsét!”', '„Jó étvágyat!”', '„Jó éjszakát!”', '„Jó munkát kívánok!”'], answer: 0, explain: 'A „Jó szerencsét!” a bányászok régi köszönése: szerencse kell ahhoz, hogy a veszélyes munka után épségben hazatérjenek.' }
    ],
    stickers: {
      read: { name: 'Denevér', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><path d="M44 48 C34 30 18 26 6 34 C12 38 12 44 10 50 C16 46 24 48 26 54 C32 48 38 50 42 56 Z" fill="#6a5a5a"/><path d="M56 48 C66 30 82 26 94 34 C88 38 88 44 90 50 C84 46 76 48 74 54 C68 48 62 50 58 56 Z" fill="#6a5a5a"/><ellipse cx="50" cy="56" rx="9" ry="13" fill="#7a5a4a"/><circle cx="50" cy="40" r="8" fill="#7a5a4a"/><path d="M44 36 L41 24 L48 33 Z M56 36 L59 24 L52 33 Z" fill="#8a6a5a"/><circle cx="47" cy="39" r="1.6" fill="#1d1d1d"/><circle cx="53" cy="39" r="1.6" fill="#1d1d1d"/></g>' },
      quiz: { name: 'Cseppkő', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><path d="M6 10 H94 V20 H6 Z" fill="#a89880"/><path d="M30 20 C30 40 34 52 36 60 C38 52 42 40 42 20 Z" fill="#efe4cc"/><path d="M58 20 C58 30 61 38 62 42 C63 38 66 30 66 20 Z" fill="#efe4cc"/><path d="M36 66 C37 70 35 72 36 72 C37 72 35 70 36 66 Z" fill="#9fd4f2"/><path d="M24 92 C28 74 34 62 36 74 C38 62 44 74 48 92 Z" fill="#efe4cc"/><path d="M56 92 C60 66 64 52 66 50 C68 52 72 66 76 92 Z" fill="#efe4cc"/><path d="M6 92 H94" stroke-width="2.5"/></g>' }
    }
  });
})();
