/* „Miért? Hogyan?” képes füzet – Színek és a fény (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var SPEC = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#5e35b1'];
  var SPN = ['vörös', 'narancs', 'sárga', 'zöld', 'kék', 'ibolya'];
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
  /* címke világos „cédulán” – sötét háttérű rajzokhoz */
  function LB(x1, y1, x2, y2, s, a) {
    a = a || (x2 < x1 ? 'end' : 'start');
    var ls = String(s).split('\n'), n = ls.length, w = Math.max.apply(null, ls.map(function (t) { return t.length; })) * 6.3 + 8;
    var dx = a === 'start' ? 3 : a === 'end' ? -3 : 0, dy = a === 'middle' ? (y2 < y1 ? -4 : 13) : 4;
    if (a === 'middle' && n > 1) dy += (y2 < y1 ? -1 : 1) * Math.round(12.5 * 1.15) * (n - 1) / 2;
    var ty = y2 + dy, top = ty - 14 * (n - 1) / 2 - 11, bot = ty + 14 * (n - 1) / 2 + 4;
    var left = a === 'start' ? x2 + dx - 5 : a === 'end' ? x2 + dx - w + 5 : x2 - w / 2;
    return '<rect x="' + f1(left) + '" y="' + f1(top) + '" width="' + f1(w) + '" height="' + f1(bot - top) + '" rx="4" fill="#fdf8ec" opacity=".88"/>' + L(x1, y1, x2, y2, s, a);
  }
  function G(x, y, s, inner) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="' + f1(1.4 / s) + '" stroke-linejoin="round">' + inner + '</g>'; }
  function night(c1, c2) { return '<rect width="400" height="300" fill="' + K.grad('l', [c1 || '#1a2244', c2 || '#2e3e74']) + '"/>'; }
  function stars(list) { return '<g fill="#fff6c8">' + list.map(function (p) { return '<path d="M' + p[0] + ' ' + (p[1] - 4) + ' l1.2 2.8 l2.8 1.2 l-2.8 1.2 l-1.2 2.8 l-1.2 -2.8 l-2.8 -1.2 l2.8 -1.2 Z"/>'; }).join('') + '</g>'; }
  /* szivárványív: középpont, külső sugár, sávszélesség */
  function rainbow(cx, cy, r, w, op) {
    return '<g fill="none"' + (op ? ' opacity="' + op + '"' : '') + '>' + SPEC.map(function (c, i) { var rr = r - w / 2 - i * w; return '<path d="M' + f1(cx - rr) + ' ' + cy + ' A' + rr + ' ' + rr + ' 0 0 1 ' + f1(cx + rr) + ' ' + cy + '" stroke="' + c + '" stroke-width="' + (w + 0.6) + '"/>'; }).join('') + '</g>';
  }
  /* prizma + színes legyező (x0,y0 a belépés, a bemenő sugár balról jön) */
  function spectrum(x1, y1, x2, ytop, h) {
    var g = '', i, n = SPEC.length;
    for (i = 0; i < n; i++) g += '<polygon points="' + x1 + ',' + f1(y1 + i * 2) + ' ' + x1 + ',' + f1(y1 + i * 2 + 2) + ' ' + x2 + ',' + f1(ytop + (i + 1) * h) + ' ' + x2 + ',' + f1(ytop + i * h) + '" fill="' + SPEC[i] + '" opacity=".92"/>';
    return g;
  }
  function eye(x, y, s) {
    return G(x, y, s, '<path d="M-22 0 C-12 -14 12 -14 22 0 C12 14 -12 14 -22 0 Z" fill="#ffffff"/><circle cx="2" cy="0" r="8" fill="' + K.ball('#5a8ac8', { k: 0.3 }) + '"/><circle cx="2" cy="0" r="3.4" fill="#1d1d1d"/><circle cx="4" cy="-2" r="1.2" fill="#ffffff" stroke="none"/>');
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(night('#1f2a5a', '#3a4f9a') +
    stars([[40, 40], [90, 80], [330, 30], [370, 90], [150, 30], [60, 250], [300, 270]]) +
    rainbow(200, 300, 200, 10, 0.35) +
    '<polygon points="0,168 0,180 160,158 160,150" fill="#ffffff" opacity=".95"/>' +
    spectrum(232, 146, 400, 110, 26) +
    P('M200 70 L270 200 H130 Z', K.grad('l', ['#e8f4fc', '#a8c8e8'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 2) +
    '<path d="M200 70 L270 200 H130 Z" fill="#ffffff" opacity=".25"/><path d="M186 104 L160 152" stroke="#ffffff" stroke-width="3" opacity=".8"/>' +
    '<polygon points="160,150 160,158 232,158 232,146" fill="#ffffff" opacity=".7"/>',
    'Borító: fehér fénysugár egy üvegprizmába lép, és a szivárvány színeire bomlik; háttérben halvány szivárvány és csillagok');

  /* ---------- 1. Mi a fény? ---------- */
  var p1 = K.svg(night('#141a36', '#26305e') +
    stars([[150, 40], [230, 70], [380, 30], [20, 270], [200, 280], [360, 260], [110, 260]]) +
    K.sun(50, 150, 34) +
    '<circle cx="340" cy="150" r="30" fill="' + K.ball('#3a7fc4', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M322 136 C332 128 342 140 336 150 C330 160 340 168 350 162 M346 132 C356 134 360 144 354 148" fill="#5aa84a" stroke="' + INK + '" stroke-width="1"/>' +
    C(300, 66, 12, K.ball('#d8d8d0', { k: 0.3 }), 1.3) +
    arr(92, 138, 304, 138, '#fff2a0', 2.4) + arr(92, 150, 304, 150, '#fff2a0', 2.4) + arr(92, 162, 304, 162, '#fff2a0', 2.4) +
    arr(70, 120, 286, 70, '#fff2a0', 1.6) +
    T(200, 128, 'kb. 150 millió km', { s: 13, w: 700, c: '#ffffff' }) +
    T(200, 186, 'a napfény kb. 8 perc alatt ér ide', { s: 13, w: 700, c: '#fff2a0', h: false }) +
    LB(50, 112, 20, 60, 'Nap: a fény forrása', 'start') +
    LB(340, 120, 350, 220, 'Föld', 'middle') +
    LB(200, 162, 200, 236, 'a fény egyenes vonalban halad', 'middle') +
    LB(300, 54, 250, 34, 'a Hold csak visszaveri a napfényt', 'end'),
    'A Nap fénye egyenes vonalban halad a Föld felé, kb. 150 millió km-t tesz meg kb. 8 perc alatt; a Hold csak visszaveri a napfényt');

  /* ---------- 2. Árnyék ---------- */
  var p2 = K.svg('<rect width="400" height="300" fill="#2a2e3a"/>' +
    '<polygon points="78,128 340,40 340,122 210,126" fill="#fff6c8" opacity=".35"/>' +
    '<polygon points="78,128 340,215 340,280 210,174" fill="#fff6c8" opacity=".35"/>' +
    '<polygon points="78,128 340,40 340,280" fill="#fff6c8" opacity=".12"/>' +
    R(330, 30, 40, 250, '#e8e4dc', 2, 1.5) +
    E(350, 168, 14, 46, '#3a3e4a', 1.2) +
    '<path d="M78 128 L340 122 M78 128 L340 215" stroke="#ffd447" stroke-width="1.4" stroke-dasharray="5 4"/>' +
    R(0, 270, 400, 30, K.body('#5a4a3a', { k: 0.15 }), 0, 1.3) +
    /* lámpa */
    '<path d="M40 270 V150 L70 120" stroke="' + INK + '" stroke-width="5" fill="none"/>' + E(40, 272, 22, 5, '#3a3a3a', 1.2) +
    P('M54 104 L96 116 L86 146 L44 134 Z', K.body('#c8302a', { k: 0.25 }), 1.5) + C(78, 130, 8, '#fff6c2', 1.2) +
    /* labda állványon */
    '<path d="M210 174 V270" stroke="' + INK + '" stroke-width="3"/>' + E(210, 271, 16, 4, '#3a3a3a', 1) +
    C(210, 150, 24, K.ball('#2a9a6a', { k: 0.4 }), 1.6) +
    LB(78, 116, 90, 60, 'fényforrás', 'middle') +
    LB(210, 128, 200, 86, 'tárgy (labda)', 'end') +
    LB(354, 190, 300, 246, 'árnyék', 'end') +
    LB(260, 124, 270, 30, 'fénysugarak', 'middle') +
    LB(364, 60, 390, 16, 'fal', 'end'),
    'Sötét szobában lámpa világít egy labdára; a fénysugarak egyenesen haladnak, és a labda mögött, a falon sötét árnyék keletkezik');

  /* ---------- 3. Árnyékhossz ---------- */
  function kid(x, c) { return K.human(x, 240, 70, { c: c, p: '#3d4a66', hair: '#5a3b22' }); }
  var p3 = K.svg(K.sky('#cfe8f8', '#f6fbfd') +
    K.ground(240, { c: '#9ac06a', pat: 'grass' }) +
    K.sun(30, 176, 14) + K.sun(200, 46, 16) + K.sun(370, 176, 14) +
    '<path d="M70 240 L160 250 L156 256 L70 246 Z" fill="#2a3a2a" opacity=".55"/>' +
    E(200, 244, 14, 4, '#2a3a2a', 0) + '<ellipse cx="200" cy="244" rx="14" ry="4" fill="#2a3a2a" opacity=".55"/>' +
    '<path d="M330 240 L240 250 L244 256 L330 246 Z" fill="#2a3a2a" opacity=".55"/>' +
    kid(70, '#e8584a') + kid(200, '#5a8ac8') + kid(330, '#e8a33a') +
    T(70, 294, 'reggel', { s: 14, w: 700 }) + T(200, 294, 'délben', { s: 14, w: 700 }) + T(330, 294, 'este', { s: 14, w: 700 }) +
    L(130, 250, 100, 262, 'hosszú árnyék', 'middle') +
    L(206, 246, 200, 262, 'rövid árnyék', 'middle') +
    L(270, 250, 300, 262, 'hosszú árnyék', 'middle') +
    L(40, 166, 60, 124, 'a Nap alacsonyan', 'start') +
    L(218, 46, 262, 40, 'a Nap magasan', 'start') +
    L(360, 166, 340, 124, 'a Nap alacsonyan', 'end'),
    'Ugyanaz a gyerek reggel, délben és este: reggel és este, amikor a Nap alacsonyan jár, hosszú az árnyéka, délben, amikor magasan, rövid');

  /* ---------- 4. Prizma ---------- */
  var p4 = K.svg(night('#1a2040', '#2a3466') +
    '<polygon points="0,134 0,146 150,144 150,136" fill="#ffffff"/>' +
    '<polygon points="150,136 150,144 236,152 236,144" fill="#ffffff" opacity=".75"/>' +
    spectrum(236, 141, 400, 110, 25) +
    P('M190 70 L270 210 H110 Z', K.grad('l', ['#e8f4fc', '#a8c8e8'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 2) +
    '<path d="M190 70 L270 210 H110 Z" fill="#ffffff" opacity=".2"/><path d="M178 100 L152 150" stroke="#ffffff" stroke-width="3" opacity=".7"/>' +
    SPN.map(function (n, i) { return T(396, f1(110 + i * 25 + 17), n, { s: 12, w: 700, a: 'end' }); }).join('') +
    LB(60, 140, 60, 100, 'fehér fény', 'middle') +
    LB(194, 148, 200, 40, 'a fény megtörik az üvegben', 'middle') +
    LB(190, 200, 190, 250, 'üvegprizma', 'middle') +
    LB(300, 190, 280, 270, 'a színek szétválnak', 'middle'),
    'Fehér fénysugár lép egy üvegprizmába, megtörik, és kilépve vörös, narancs, sárga, zöld, kék és ibolya színekre bomlik');

  /* ---------- 5. Szivárvány ---------- */
  var p5 = K.svg(K.sky('#9cc8e8', '#e6f2fa') +
    K.sun(40, 46, 20) +
    K.cloud(300, 74, 1.1, '#9aa4b0') + K.cloud(370, 64, 0.7, '#a8b0bc') +
    '<g stroke="#5a7aa0" stroke-width="1.4" opacity=".8">' + [260, 276, 292, 308, 324, 340, 356].map(function (x, i) { return '<path d="M' + x + ' ' + (82 + (i % 2) * 8) + ' l-4 14 M' + (x + 6) + ' ' + (110 + (i % 3) * 6) + ' l-4 14"/>'; }).join('') + '</g>' +
    rainbow(250, 290, 140, 9) +
    K.ground(256, { c: '#8ab85a', pat: 'grass' }) +
    /* gyerek hátulról */
    K.human(110, 290, 90, { c: '#e8584a', p: '#3d4a66', hair: '#5a3b22' }) +
    '<path d="M103.7 205.5 C103 199 117 199 116.3 205.5 C114 210 106 210 103.7 205.5 Z" fill="#5a3b22" stroke="' + INK + '" stroke-width="1"/>' +
    /* betét: esőcsepp */
    C(170, 58, 36, '#ffffff', 1.4) +
    '<path d="M170 30 C160 46 150 58 150 70 C150 82 160 90 170 90 C180 90 190 82 190 70 C190 58 180 46 170 30 Z" fill="#cfe8fa" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M136 52 L156 60 L184 78 L164 84" stroke="#fff2a0" stroke-width="2.4" fill="none"/>' +
    '<path d="M164 84 L140 92 M164 84 L142 96" stroke="#e53935" stroke-width="2"/><path d="M164 84 L144 100" stroke="#1e88e5" stroke-width="2"/>' +
    L(40, 66, 60, 116, 'a Nap a hátad mögött', 'start') +
    L(300, 120, 390, 170, 'esőcseppek', 'end') +
    L(232, 154, 232, 126, 'szivárvány', 'middle') +
    L(198, 40, 250, 24, 'egy esőcsepp nagyítva', 'start') +
    L(110, 212, 60, 230, 'te', 'end'),
    'Egy gyerek háttal a Napnak, előtte esőfelhő és szivárvány; betétrajzon egy esőcsepp, amelyben a napfény megtörik, visszaverődik és színekre bomlik');

  /* ---------- 6. Miért kék az ég? ---------- */
  function squig(x, y, a, c) {
    return '<path d="M' + x + ' ' + y + ' q3 -4 6 0 t6 0 t6 0" transform="rotate(' + a + ' ' + x + ' ' + y + ')" stroke="' + (c || '#1e88e5') + '" stroke-width="2" fill="none"/>';
  }
  var p6 = K.svg('<rect x="0" y="0" width="198" height="300" fill="' + K.grad('l', ['#3a8ad8', '#b8dcf4']) + '"/>' +
    '<rect x="202" y="0" width="198" height="300" fill="' + K.grad('l', ['#4a4a8a', '#e8783a', '#f8c060']) + '"/>' +
    '<path d="M200 0 V300" stroke="' + INK + '" stroke-width="3"/>' +
    K.sun(40, 50, 16) +
    '<g fill="#ffffff" stroke="' + INK + '" stroke-width=".8">' + [[80, 110], [120, 140], [150, 100], [100, 170], [60, 150]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4"/>'; }).join('') + '</g>' +
    [[80, 110], [120, 140], [150, 100], [100, 170], [60, 150]].map(function (p, i) { return squig(p[0] + 4, p[1], [30, 150, -40, 200, 100][i]) + squig(p[0] + 4, p[1], [-80, 60, 120, -20, 250][i]); }).join('') +
    arr(54, 64, 76, 104, '#fff2a0', 2) +
    '<rect x="0" y="232" width="198" height="68" fill="' + K.body('#7ab04a', { k: 0.12 }) + '"/><path d="M0 232 H198" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<rect x="202" y="232" width="198" height="68" fill="' + K.body('#4a6a3a', { k: 0.12 }) + '"/><path d="M202 232 H400" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M260 232 A40 40 0 0 1 340 232 Z" fill="' + K.grad('l', ['#ffd447', '#f08a24']) + '" stroke="#c9601a" stroke-width="1.5"/>' +
    '<g fill="#ffffff" stroke="' + INK + '" stroke-width=".8">' + [[240, 160], [270, 120], [330, 150], [360, 110]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4"/>'; }).join('') + '</g>' +
    squig(244, 160, -120) + squig(334, 150, -60) +
    '<path d="M300 200 L380 270" stroke="#e53935" stroke-width="3"/><path d="M300 200 L386 262" stroke="#fb8c00" stroke-width="3"/>' +
    eye(380, 270, 0.6) + eye(100, 270, 0.6) +
    T(100, 22, 'Délben', { s: 14, w: 700 }) + T(300, 22, 'Napnyugtakor', { s: 14, w: 700 }) +
    L(100, 170, 30, 200, 'levegőrészecskék', 'start') +
    L(150, 100, 190, 70, 'szétszórt kék fény', 'end') +
    LB(270, 120, 270, 70, 'hosszú út a levegőn át', 'middle') +
    LB(300, 214, 260, 186, 'lemenő Nap', 'end') +
    LB(370, 260, 330, 290, 'vöröses fény', 'end'),
    'Két kép: délben a napfény kék része a levegő apró részecskéin mindenfelé szóródik, ezért kék az ég; napnyugtakor a fény hosszú utat tesz meg a levegőben, a kék elszóródik, és vöröses fény jut a szemünkbe');

  /* ---------- 7. A szem ---------- */
  var p7 = K.svg(paper('#f6f2ee') +
    K.tree(40, 200, 1) +
    '<path d="M40 140 L165 150 L312 161.8" stroke="#e8a33a" stroke-width="1.6" fill="none"/><path d="M40 200 L165 150 L312 91" stroke="#e8a33a" stroke-width="1.6" fill="none"/>' +
    /* szemgolyó */
    C(230, 150, 90, K.grad('r', ['#ffffff', '#fbf4ee', '#f0dcd0'], { r: 0.6 }), 2) +
    '<path d="M286 80 A90 90 0 0 1 286 220" stroke="#d84a4a" stroke-width="7" fill="none"/>' +
    '<path d="M150 108 C130 122 130 178 150 192" stroke="' + INK + '" stroke-width="2" fill="#e8f4fc"/>' +
    '<path d="M150 104 V138 M150 162 V196" stroke="' + K.body('#5a8ac8') + '" stroke-width="7"/>' +
    E(165, 150, 11, 30, K.grad('l', ['#e8f4fc', '#b8d8ee'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.4) +
    '<path d="M318 160 C340 166 360 178 392 190 L392 206 C360 196 340 186 316 178 Z" fill="#f2d0a8" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<g transform="translate(312 91) rotate(180) translate(-312 -91)">' + K.tree(312, 91, 1.18) + '</g>' +
    L(140, 170, 110, 240, 'szaruhártya', 'end') +
    L(150, 150, 130, 36, 'pupilla (nyílás)', 'middle') +
    L(150, 116, 194, 34, 'szivárványhártya', 'start') +
    L(165, 176, 190, 270, 'szemlencse', 'middle') +
    L(300, 110, 340, 36, 'ideghártya', 'middle') +
    L(372, 190, 360, 250, 'látóideg', 'middle') +
    L(306, 140, 250, 214, 'fordított kép', 'middle'),
    'A szem metszete: a fa képe a szaruhártyán, a pupillán és a szemlencsén át fordítva vetül az ideghártyára, ahonnan a látóideg viszi a jelet az agyba');

  /* ---------- 8. Miért piros az alma? ---------- */
  var p8 = K.svg(paper('#f4f6f8') +
    K.sun(44, 50, 20) +
    SPEC.map(function (c, i) { return '<path d="M' + (72 + i * 3) + ' ' + (64 - i * 3) + ' L' + (164 + i * 3) + ' ' + (136 - i * 3) + '" stroke="' + c + '" stroke-width="2.4"/>'; }).join('') +
    C(200, 170, 50, K.ball('#d8302a', { k: 0.4 }), 1.8) +
    '<path d="M200 120 C198 108 202 100 208 96" stroke="#5a3a1a" stroke-width="3" fill="none"/><path d="M206 104 C220 92 236 96 240 104 C228 112 214 112 206 104 Z" fill="#4a9a3a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<g stroke="#8a1a1a" stroke-width="1.4" fill="none" opacity=".7">' + [[184, 160], [210, 184], [190, 190]].map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' l4 -4 l4 4 l4 -4"/>'; }).join('') + '</g>' +
    arr(246, 152, 326, 132, '#e53935', 4) +
    eye(350, 128, 1) +
    L(118, 102, 150, 60, 'fehér fény: minden szín benne van', 'start') +
    L(200, 190, 147, 262, 'a többi színt elnyeli', 'end') +
    L(286, 142, 300, 200, 'a vöröset visszaveri', 'middle') +
    L(356, 140, 374, 190, 'szem', 'middle'),
    'A napfény minden színe eléri az almát; az alma a többi színt elnyeli, a vöröset visszaveri, és ez a vörös fény jut a szemünkbe');

  /* ---------- 9. Fények keverése ---------- */
  var p9 = K.svg('<rect width="400" height="300" fill="#141420"/>' +
    '<g style="isolation:isolate">' +
    '<circle cx="160" cy="120" r="70" fill="#ff2a2a" style="mix-blend-mode:screen"/>' +
    '<circle cx="240" cy="120" r="70" fill="#2aff2a" style="mix-blend-mode:screen"/>' +
    '<circle cx="200" cy="190" r="70" fill="#2a4aff" style="mix-blend-mode:screen"/></g>' +
    '<circle cx="160" cy="120" r="70" fill="none" stroke="#ffffff" stroke-width="1" opacity=".5"/><circle cx="240" cy="120" r="70" fill="none" stroke="#ffffff" stroke-width="1" opacity=".5"/><circle cx="200" cy="190" r="70" fill="none" stroke="#ffffff" stroke-width="1" opacity=".5"/>' +
    LB(110, 80, 60, 40, 'vörös', 'end') +
    LB(290, 80, 340, 40, 'zöld', 'start') +
    LB(200, 240, 200, 278, 'kék', 'middle') +
    LB(200, 84, 200, 30, 'sárga', 'middle') +
    LB(150, 185, 70, 220, 'bíbor', 'end') +
    LB(250, 185, 330, 220, 'türkiz', 'start') +
    LB(204, 144, 350, 150, 'fehér', 'start'),
    'Három színes fénykör egy sötét falon: a vörös és a zöld fény együtt sárga, a vörös és a kék bíbor, a zöld és a kék türkiz, a három együtt fehér');

  /* ---------- 10. Festékek keverése ---------- */
  var p10 = K.svg(paper('#fbf8f2') +
    '<g style="isolation:isolate">' +
    '<circle cx="200" cy="100" r="64" fill="#ffe600" style="mix-blend-mode:multiply"/>' +
    '<circle cx="160" cy="170" r="64" fill="#00b4e6" style="mix-blend-mode:multiply"/>' +
    '<circle cx="240" cy="170" r="64" fill="#e6007e" style="mix-blend-mode:multiply"/></g>' +
    '<circle cx="200" cy="100" r="64" fill="none" stroke="' + INK + '" stroke-width="1" opacity=".5"/><circle cx="160" cy="170" r="64" fill="none" stroke="' + INK + '" stroke-width="1" opacity=".5"/><circle cx="240" cy="170" r="64" fill="none" stroke="' + INK + '" stroke-width="1" opacity=".5"/>' +
    /* ecset */
    G(350, 250, 1, '<path d="M-40 30 L20 -30 L26 -24 L-34 36 Z" fill="' + K.body('#a8743a') + '"/><path d="M20 -30 L30 -40 L36 -34 L26 -24 Z" fill="#b8bcc2"/><path d="M30 -40 C34 -50 44 -54 48 -50 C50 -44 44 -36 36 -34 Z" fill="#43a047"/>') +
    L(230, 56, 280, 30, 'sárga', 'start') +
    L(110, 190, 40, 240, 'cián', 'middle') +
    L(290, 190, 330, 270, 'bíbor', 'middle') +
    L(162, 126, 80, 90, 'zöld', 'end') +
    L(238, 126, 320, 90, 'vörös', 'start') +
    L(200, 215, 200, 270, 'kék', 'middle') +
    L(200, 150, 120, 276, 'majdnem fekete', 'end'),
    'Három festékfolt egymáson: a sárga és a cián együtt zöld, a sárga és a bíbor vörös, a cián és a bíbor kék, a három együtt majdnem fekete; mellette egy zöld festékes ecset');

  /* ---------- 11. Tükör ---------- */
  var p11 = K.svg(paper('#eef2f6') +
    /* tükör */
    R(110, 250, 180, 10, K.grad('l', ['#ffffff', '#a8c8e0'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1, 1.5) +
    '<rect x="110" y="260" width="180" height="10" fill="' + K.pat('hatch', '#5a5a5a', { op: 0.8 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M200 250 V120" stroke="#5a5a5a" stroke-width="1.4" stroke-dasharray="5 4"/>' +
    /* elemlámpa */
    '<g transform="translate(82 60) rotate(52)">' + R(-34, -9, 40, 18, K.body('#3a3f4a', { k: 0.25 }), 3, 1.4) + P('M6 -9 L18 -14 V14 L6 9 Z', K.body('#c8ccd0'), 1.3) + R(-20, -12, 8, 3, '#e74c3c', 1, 0.8) + '</g>' +
    arr(92, 72, 200, 250, '#f0b400', 3) + arr(200, 250, 308, 72, '#f0b400', 3) +
    '<path d="M200 210 A40 40 0 0 0 179.2 215.8" stroke="#c0392b" stroke-width="2.4" fill="none"/>' +
    '<path d="M200 210 A40 40 0 0 1 220.8 215.8" stroke="#2f6bb4" stroke-width="2.4" fill="none"/>' +
    eye(326, 56, 0.9) +
    L(146, 161, 100, 180, 'beeső\nsugár', 'end') +
    L(254, 161, 300, 180, 'visszavert\nsugár', 'start') +
    L(160, 254, 120, 286, 'tükör', 'end') +
    L(186, 214, 140, 228, 'beesési szög', 'end') +
    L(214, 214, 262, 228, 'visszaverődési szög', 'start') +
    L(200, 140, 200, 40, 'merőleges', 'middle'),
    'Elemlámpa fénysugara egy tükörre esik, és ugyanakkora szögben verődik vissza, mint amekkorában beesett; a visszavert sugár a szembe jut');

  /* ---------- 12. Fénytörés, nagyító ---------- */
  function ladybug(x, y, s) {
    return G(x, y, s, '<ellipse cx="0" cy="0" rx="16" ry="13" fill="' + K.ball('#e53935', { k: 0.35 }) + '"/><path d="M0 -13 V13" stroke-width="1.6"/><path d="M-14 -6 C-18 -14 -10 -18 -4 -14 L4 -14 C10 -18 18 -14 14 -6 Z" fill="#1d1d1d"/>' +
      '<g fill="#1d1d1d" stroke="none"><circle cx="-8" cy="2" r="2.6"/><circle cx="8" cy="2" r="2.6"/><circle cx="-6" cy="8" r="2"/><circle cx="6" cy="8" r="2"/></g>');
  }
  var p12 = K.svg(paper('#f2f6f4') +
    R(0, 270, 400, 30, K.body('#c8a878', { k: 0.15 }), 0, 1.3) + '<rect x="0" y="270" width="400" height="30" fill="' + K.pat('wood', '#7a5233', { op: 0.5 }) + '"/>' +
    /* pohár */
    '<path d="M60 90 L70 270 H150 L160 90" fill="#eef6fb" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M62.7 150 L70 270 H150 L157.3 150 Z" fill="' + K.grad('l', ['#a8d4f0', '#6ab0d8']) + '" opacity=".8"/>' +
    '<path d="M62.7 150 H157.3" stroke="#3f80b8" stroke-width="1.6"/>' +
    '<path d="M150 40 L112 150" stroke="#e8584a" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M100 152 L84 262" stroke="#e8584a" stroke-width="7" stroke-linecap="round" opacity=".85"/>' +
    /* nagyító */
    '<path d="M330 190 L370 262" stroke="#6a4a2a" stroke-width="12" stroke-linecap="round"/>' +
    C(290, 140, 56, '#ffffff', 2.4) + C(290, 140, 52, K.grad('r', ['#f6fbff', '#d8ecf8'], { r: 0.6 }), 4) +
    ladybug(290, 142, 2.2) + ladybug(230, 262, 0.5) +
    '<path d="M256 108 Q266 96 280 94" stroke="#ffffff" stroke-width="4" fill="none" opacity=".8"/>' +
    L(62, 150, 30, 120, 'vízfelszín', 'start') +
    L(132, 92, 180, 60, 'szívószál', 'start') +
    L(106, 154, 190, 200, 'itt látszik\nmegtörtnek', 'start') +
    L(290, 86, 300, 36, 'nagyítólencse', 'middle') +
    L(300, 162, 396, 110, 'nagyított\nkatica', 'end') +
    L(230, 256, 200, 236, 'a valódi katica', 'end') +
    L(354, 236, 340, 280, 'nyél', 'end'),
    'Vizes pohárban álló szívószál a vízfelszínnél megtörtnek látszik; mellette egy nagyító, amelyen át egy katica sokkal nagyobbnak látszik');

  /* ---------- 13. Világító élőlények ---------- */
  function firefly(x, y, s) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + f1(10 * s) + '" fill="#f6f08a" opacity=".35"/>' + G(x, y, s * 0.4, '<ellipse cx="-6" cy="0" rx="8" ry="5" fill="#3a3a2a"/><ellipse cx="6" cy="0" rx="6" ry="5" fill="#f6f08a"/><path d="M-6 -4 L-12 -12 M-2 -4 L2 -12" fill="none"/>');
  }
  var p13 = K.svg(night('#0f1630', '#1f2c5a') +
    stars([[150, 20], [200, 60], [30, 110], [380, 30], [250, 30], [110, 80]]) +
    C(60, 50, 22, K.ball('#f2f0d8', { k: 0.3 }), 1.4) + '<g fill="#c8c6b0"><circle cx="54" cy="44" r="4"/><circle cx="68" cy="58" r="3"/></g>' +
    '<path d="M0 220 C60 210 140 226 200 216 V300 H0 Z" fill="' + K.body('#1f3a1f', { k: 0.12 }) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<rect x="0" y="216" width="210" height="84" fill="' + K.pat('grass', '#4a7a3a', { op: 0.8 }) + '"/>' +
    firefly(80, 180, 1.2) + firefly(130, 150, 1) + firefly(170, 196, 1.1) + firefly(50, 230, 1) + firefly(150, 120, 0.8) +
    /* nagy szentjánosbogár */
    G(110, 256, 1.5, '<path d="M-20 -2 C-20 -10 -8 -12 0 -10 L14 -8 C20 -6 22 4 14 6 L0 8 C-10 10 -20 6 -20 -2 Z" fill="#3a3a2a"/><path d="M4 -9 L16 -7 C22 -4 22 4 16 6 L4 8 Z" fill="#f6f08a"/><path d="M-20 -4 L-30 -14 M-20 0 L-32 -6" fill="none"/><path d="M-12 -10 C-6 -24 6 -22 8 -10" fill="#8a8a7a" opacity=".7"/>') +
    '<circle cx="126" cy="256" r="16" fill="#f6f08a" opacity=".3"/>' +
    /* betét: horgászhal */
    C(300, 190, 84, '#0a0f24', 2) +
    G(300, 206, 1.3, '<path d="M-44 0 C-44 -30 0 -36 20 -24 C30 -18 36 -8 36 0 C36 10 26 22 8 24 C-16 28 -44 20 -44 0 Z" fill="' + K.body('#5a4a5a', { k: 0.25 }) + '"/><path d="M-44 0 L-62 -14 L-58 0 L-62 14 Z" fill="#5a4a5a"/>' +
      '<path d="M20 6 L34 6 M22 6 l2 6 l3 -6 l3 6 l3 -6" fill="none" stroke="#ffffff"/><circle cx="12" cy="-10" r="3.4" fill="#ffffff"/>' +
      '<path d="M4 -30 C10 -52 30 -54 34 -42" fill="none"/>') +
    '<circle cx="344" cy="152" r="12" fill="#9cf0ff" opacity=".4"/>' + C(344, 152, 5, '#c8f8ff', 1) +
    LB(130, 150, 170, 108, 'szentjánosbogarak', 'start') +
    LB(126, 256, 170, 286, 'világító potroh', 'start') +
    LB(344, 146, 396, 100, 'világító „csali”', 'end') +
    LB(280, 226, 270, 262, 'horgászhal', 'middle') +
    LB(82, 50, 120, 40, 'a Hold csak visszaveri\na napfényt', 'start'),
    'Éjszakai rét világító szentjánosbogarakkal; betétrajzon a mélytengeri horgászhal világító csalival');

  /* ---------- 14. A méh szeme ---------- */
  function flower(x, y, uv) {
    var g = '', i, a;
    for (i = 0; i < 6; i++) {
      a = i * 60;
      g += '<ellipse cx="' + x + '" cy="' + (y - 34) + '" rx="16" ry="30" transform="rotate(' + a + ' ' + x + ' ' + y + ')" fill="' + (uv ? K.grad('l', ['#e8e0f8', '#5e35b1'], { x1: 0, y1: 0, x2: 0, y2: 1 }) : '#fdd835') + '" stroke="' + INK + '" stroke-width="1.3"/>';
    }
    return g + C(x, y, 14, uv ? '#2a1a5a' : '#e8a020', 1.4);
  }
  var p14 = K.svg(paper('#f6f4ee') +
    '<path d="M110 200 V286 M290 200 V286" stroke="#4a8a3a" stroke-width="5"/>' +
    flower(110, 140, false) + flower(290, 140, true) +
    G(200, 60, 1, '<ellipse cx="0" cy="0" rx="14" ry="9" fill="#f2c42a"/><path d="M-4 -8 V8 M4 -8 V8" stroke-width="3"/><circle cx="16" cy="-2" r="6" fill="#3a3a2a"/><ellipse cx="-2" cy="-14" rx="8" ry="5" fill="#ffffff" opacity=".8"/>') +
    L(110, 104, 60, 40, 'ahogy mi látjuk', 'middle') +
    L(290, 104, 330, 40, 'ahogy egy méh láthatja', 'middle') +
    L(290, 150, 240, 252, 'sötét „célpont”\naz ultraibolya fényben', 'middle') +
    L(200, 60, 200, 22, 'méh', 'middle'),
    'Ugyanaz a sárga virág kétszer: ahogy mi látjuk, és ahogy egy méh láthatja az ultraibolya fényben, sötét célponttal a közepén');

  S.addFuzet({
    id: 'szinek-feny',
    order: 28,
    title: 'Színek és a fény',
    icon: '🌈',
    color: '#3a4f9a',
    blurb: 'Miért kék az ég, hogyan születik a szivárvány, mit csinál a prizma, és hogyan látunk? Fényes kalandok színekkel!',
    cover: cover,
    links: [
      { href: '#/felfedezo/szem', label: '👁️ A szem – modell' },
      { href: '#/felfedezo/fenykepezogep', label: '📷 A fényképezőgép – modell' },
      { href: '#/lecke/fizika/hullamok-feny', label: '💡 Hullámok és fény – fizika lecke' },
      { href: '#/lecke/vizualis/szinek', label: '🎨 Színek – vizuális kultúra lecke' },
      { href: '#/fuzetek/idojaras', label: '🌦️ Füzet: Az időjárás' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Mi az a fény?',
        text: [
          'A **fény** egyfajta **energia**, amely a fényforrásokból indul ki: a **Napból**, a tűzből, a lámpából. Nélküle nem látnánk semmit.',
          'A fény **egyenes vonalban** halad, és **elképesztően gyors**: egy másodperc alatt kb. **300 000 km**-t tesz meg. A Nap kb. 150 millió km-re van, a fénye mégis **kb. 8 perc** alatt ideér.',
          'A **Hold** nem világít magától: a Nap fényét veri vissza, mint egy nagy tükör.'
        ],
        art: p1, caption: 'A napfény útja a Földig.',
        tudtad: 'A fény egyetlen másodperc alatt kb. **hétszer és félszer** kerülné meg a Földet az Egyenlítő mentén.'
      },
      {
        type: 'kerdes', title: 'Hogyan keletkezik az árnyék?',
        text: [
          'A fény egyenes vonalban halad, és **nem tud befordulni** a sarkon. Ha egy tárgy az útjába áll, mögötte egy olyan rész marad, ahová nem jut fény: ez az **árnyék**.',
          'Az árnyék alakja olyan, mint a tárgy **körvonala**. Ezért tudsz a kezeddel árnyékfigurákat, nyuszit vagy kutyát „rajzolni” a falra.',
          'Minél **közelebb** viszed a tárgyat a lámpához, annál **nagyobb** lesz az árnyéka.'
        ],
        art: p2, caption: 'A labda árnyéka a falon.',
        tudtad: 'Az **átlátszó** üvegnek alig van árnyéka, mert a fény nagy része átmegy rajta.'
      },
      {
        type: 'abra', title: 'Miért hosszú az árnyék este?',
        art: p3, caption: 'Ugyanaz a gyerek háromszor egy nap.',
        text: [
          '**Reggel** és **este** a Nap **alacsonyan**, a látóhatár közelében jár. A fénye ferdén érkezik, ezért az árnyékunk **hosszú** és nyúlánk.',
          '**Délben** a Nap **magasan** jár, majdnem felülről világít, ezért az árnyékunk **rövid**. Régen az árnyék hosszából és irányából tudták megmondani az időt: így működik a **napóra**.'
        ]
      },
      {
        type: 'abra', title: 'Mit csinál a prizma?',
        art: p4, caption: 'A fehér fény színekre bomlik.',
        text: [
          'A **prizma** egy háromszög alakú üvegtömb. Amikor a fény belép az üvegbe, **megtörik**, vagyis irányt változtat. A különböző színek **kicsit másképp** törnek meg, ezért szétválnak.',
          'Így derült ki, hogy a **fehér fény** valójában **sok szín keveréke**. Ezt **Isaac Newton** angol tudós mutatta meg prizmás kísérleteivel, több mint 350 éve.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan születik a szivárvány?',
        text: [
          'Szivárványt akkor láthatsz, amikor **süt a Nap**, és közben **esik az eső**. A Napnak **a hátad mögött** kell lennie, az esőnek pedig **előtted**.',
          'Minden apró **esőcsepp** úgy viselkedik, mint egy kis prizma: a napfény belép, megtörik, a csepp hátfalán **visszaverődik**, és kilépve **színeire bomlik**.',
          'A szivárvány tetején a **vörös**, alján az **ibolya** szín van. Néha egy halványabb **második ív** is látszik fölötte, abban fordított a színek sorrendje.'
        ],
        art: p5, caption: 'A Nap mögötted, az eső előtted.',
        tudtad: 'Szivárványt te is készíthetsz: állj háttal a Napnak, és permetezz vizet magad elé a locsolócsővel!'
      },
      {
        type: 'kerdes', title: 'Miért kék az ég?',
        text: [
          'A napfény a **levegőn** át jut el hozzánk. A levegő apró részecskéi a fény **kék** részét sokkal jobban **szétszórják** minden irányba, mint a vöröset.',
          'Ezért bárhová nézünk az égen, mindenhonnan **kék fény** jut a szemünkbe: **kék az ég**.',
          '**Napnyugtakor** a fénynek sokkal **hosszabb utat** kell megtennie a levegőben. Útközben a kék fény nagy része elszóródik, és főleg a **vöröses, narancsos** fény jut el hozzánk.'
        ],
        art: p6, caption: 'Délben kék, este vöröses az ég.',
        tudtad: 'A **Holdon** nincs levegő, ezért ott még nappal is **fekete** az ég.'
      },
      {
        type: 'abra', title: 'Hogyan látunk?',
        art: p7, caption: 'A szem belülről.',
        text: [
          'A tárgyakról fény jut a szemünkbe. A fény átmegy az átlátszó **szaruhártyán** és a **pupillán**, majd a **szemlencse** élesre állítja a képet a szem hátsó falán, az **ideghártyán**.',
          'Az ideghártyára a kép **fordítva** vetül! A **látóideg** elviszi a jeleket az **agyba**, és az agy „megfordítja” a képet, így egyenesen látjuk a világot.'
        ],
        extra: 'Az ideghártyán kétféle fényérzékelő sejt van: a pálcikák gyenge fényben is működnek, de színt nem érzékelnek; a csapoknak három fajtája van, amelyek a vörös, a zöld és a kék tartományra a legérzékenyebbek.'
      },
      {
        type: 'kerdes', title: 'Miért piros a piros alma?',
        text: [
          'A napfényben **minden szín** benne van. Amikor ráesik az almára, az alma a színek nagy részét **elnyeli**, a **vöröset** viszont **visszaveri**.',
          'A visszavert vörös fény jut a szemünkbe, ezért látjuk az almát **pirosnak**. A falevél a **zöldet** veri vissza, ezért zöld.',
          'A **fehér** tárgy szinte minden színt visszaver, a **fekete** szinte mindet elnyeli. Ezért melegszik fel nyáron jobban a fekete póló!'
        ],
        art: p8, caption: 'Az alma a vörös fényt veri vissza.',
        tudtad: 'A szemünk **csapsejtjei** érzékelik a színeket. Sötétben csak a **pálcikák** dolgoznak, ezért éjjel szinte mindent **szürkének** látunk.'
      },
      {
        type: 'abra', title: 'Mi lesz, ha fényeket keverünk?',
        art: p9, caption: 'Színes fények egymáson.',
        text: [
          'Ha színes **fényeket** vetítünk egymásra, **világosabb** színek születnek. **Vörös** és **zöld** fény együtt **sárga**, a három alapszín, a **vörös, zöld és kék** együtt **fehér**.',
          'A telefonok és a tévék képernyője is így működik: apró vörös, zöld és kék pontokból áll. Ha nagyítóval megnézed, látod őket!'
        ]
      },
      {
        type: 'abra', title: 'Mi lesz, ha festékeket keverünk?',
        art: p10, caption: 'Festékfoltok egymáson.',
        text: [
          'A **festékek** másképp keverednek, mint a fények: minden festék **elnyel** valamennyi színt, ezért keveréskor **sötétebb** színt kapunk. **Kék** és **sárga** festékből **zöld** lesz.',
          'A nyomtatók **cián**, **bíbor**, **sárga** és **fekete** festékkel nyomtatnak. Ebből a négyből szinte minden szín kikeverhető.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan működik a tükör?',
        text: [
          'A sima, fényes felület **visszaveri** a fényt. A tükör olyan sima, hogy a visszavert fény rendezett marad, ezért **képet** látunk benne.',
          'A fény úgy pattan vissza, mint egy labda a falról: **ugyanakkora szögben** verődik vissza, amekkorában **beesett**.',
          'A tükörben a jobb és a bal **felcserélődik**. Ha a jobb kezeddel integetsz, a tükörképed a bal kezével int vissza.'
        ],
        art: p11, caption: 'A fény visszaverődése a tükörről.',
        tudtad: 'Ezért írják sok országban a mentőautók elejére **tükörírással** a feliratot: az előttük haladó autós a visszapillantó tükörben helyesen olvassa.'
      },
      {
        type: 'kerdes', title: 'Mit csinál a nagyító?',
        text: [
          'Amikor a fény a levegőből **vízbe** vagy **üvegbe** lép, **irányt változtat**: megtörik. Ezért látszik a pohár vízben álló szívószál **megtörtnek**.',
          'A **nagyító** egy domború üveglencse. A széleinél jobban, a közepén kevésbé töri meg a fényt, és így a tárgyat **nagyobbnak** látjuk.',
          'Lencse van a **szemüvegben**, a **távcsőben**, a **mikroszkópban** és a **fényképezőgépben** is.'
        ],
        art: p12, caption: 'Megtört szívószál és nagyító.',
        tudtad: 'Nagyítóval **soha ne nézz a Napba**, és ne gyújts vele tüzet: a lencse egy pontba gyűjti a napfényt, amely égési sérülést okozhat.'
      },
      {
        type: 'kerdes', title: 'Kik világítanak maguktól?',
        text: [
          'Vannak élőlények, amelyek **maguk termelnek fényt**. Ezt **biolumineszcenciának** hívjuk.',
          'A **szentjánosbogarak** nyári estéken villogó fénnyel üzennek egymásnak. A fényük **hideg fény**: szinte nem melegít.',
          'A sötét **mélytengerben** sok hal és medúza világít. A **horgászhal** fejéből egy világító „csali” lóg, azzal csalogatja közel a kis halakat.'
        ],
        art: p13, caption: 'Világító élőlények.',
        tudtad: 'Vannak **világító gombák** is: korhadó fán élnek, és a sötétben halványzölden derengenek.'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🐝', t: 'A **méhek** látják az **ultraibolya** fényt, amelyet mi nem. Sok virágon olyan mintázatot is észrevesznek, amely a nektár felé vezeti őket.' },
          { icon: '🦩', t: 'A **flamingó** az ételétől rózsaszín: az apró rákokban és algákban lévő festékanyagtól.' },
          { icon: '👦', t: 'Nagyjából **minden 12. fiú** valamennyire **színtévesztő**: például nehezen különbözteti meg a pirosat és a zöldet.' },
          { icon: '🌕', t: 'A **holdfény** valójában a Holdról visszavert **napfény**.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Mi történik a fehér fénnyel, amikor átmegy egy prizmán?', options: ['Színeire bomlik', 'Eltűnik', 'Feketévé válik', 'Felforrósodik és elég'], answer: 0, explain: 'A prizmában a különböző színek kicsit másképp törnek meg, ezért a fehér fény színeire bomlik.' },
      { q: 'Hol van a Nap, amikor szivárványt látsz?', options: ['Előtted, az eső mögött', 'Pont a fejed fölött', 'Már lement', 'A hátad mögött'], answer: 3, explain: 'Szivárványt akkor látsz, ha a Nap a hátad mögött süt, az eső pedig előtted esik.' },
      { q: 'Milyen színű lesz a fény, ha vörös és zöld fényt vetítünk egymásra?', options: ['Barna', 'Sárga', 'Fekete', 'Ibolya'], answer: 1, explain: 'A vörös és a zöld fény keveréke sárga. A három alapszínű fény együtt fehér.' },
      { q: 'Milyen színt kapsz, ha kék és sárga festéket keversz össze?', options: ['Narancsot', 'Pirosat', 'Zöldet', 'Fehéret'], answer: 2, explain: 'Kék és sárga festékből zöld lesz.' },
      { q: 'Mikor a legrövidebb az árnyékod egy napsütéses napon?', options: ['Reggel', 'Délben', 'Este', 'Napnyugtakor'], answer: 1, explain: 'Délben jár a Nap a legmagasabban, ilyenkor a legrövidebb az árnyék.' },
      { q: 'Nagyjából mennyi idő alatt ér a Földre a Nap fénye?', options: ['1 másodperc', '1 nap', '1 év', 'kb. 8 perc'], answer: 3, explain: 'A Nap kb. 150 millió km-re van, a fénye kb. 8 perc alatt ér ide.' }
    ],
    stickers: {
      read: { name: 'Szivárvány', svg: '<g fill="none" stroke-width="6"><path d="M14 70 A36 36 0 0 1 86 70" stroke="#e53935"/><path d="M20 70 A30 30 0 0 1 80 70" stroke="#fb8c00"/><path d="M26 70 A24 24 0 0 1 74 70" stroke="#fdd835"/><path d="M32 70 A18 18 0 0 1 68 70" stroke="#43a047"/><path d="M38 70 A12 12 0 0 1 62 70" stroke="#1e88e5"/></g><g stroke="#2b2b2b" stroke-width="2"><path d="M6 76 C4 66 14 62 20 66 C24 58 34 60 34 68 C40 68 40 78 34 78 H10 C6 78 6 76 6 76 Z" fill="#ffffff"/><path d="M66 76 C64 66 74 62 80 66 C84 58 94 60 94 68 C98 70 96 78 92 78 H70 C66 78 66 76 66 76 Z" fill="#ffffff"/></g>' },
      quiz: { name: 'Prizma', svg: '<g><polygon points="0,52 0,58 40,55 40,51" fill="#ffffff" stroke="#2b2b2b" stroke-width="1"/><polygon points="62,50 62,52 100,30 100,40" fill="#e53935"/><polygon points="62,52 62,54 100,40 100,50" fill="#fb8c00"/><polygon points="62,54 62,56 100,50 100,60" fill="#fdd835"/><polygon points="62,56 62,58 100,60 100,70" fill="#43a047"/><polygon points="62,58 62,60 100,70 100,80" fill="#1e88e5"/><polygon points="62,60 62,62 100,80 100,90" fill="#5e35b1"/><path d="M50 22 L78 74 H22 Z" fill="#cfe4f4" stroke="#2b2b2b" stroke-width="2.4" stroke-linejoin="round"/><path d="M46 36 L36 56" stroke="#ffffff" stroke-width="3"/></g>' }
    }
  });
})();
