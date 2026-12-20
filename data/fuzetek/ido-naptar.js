/* „Miért? Hogyan?” képes füzet – Az idő: órák, naptár, évszakok (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var PUR = '#6a4a9a', CREAM = '#fbf3dc', BRASS = '#c8a040';
  function f1(n) { return (+n).toFixed(1); }
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, rx, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function C(x, y, r, f, sw) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function E(x, y, rx, ry, f, sw) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#fbf6ea', mix(c || '#fbf6ea', -0.06)]) + '"/>'; }
  function arr(x1, y1, x2, y2, c, w, dash) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  function G(x, y, s, inner, rot) { return '<g transform="translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + ' scale(' + s + ')" stroke="' + INK + '" stroke-width="' + f1(1.4 / s) + '" stroke-linejoin="round">' + inner + '</g>'; }
  function night(c1, c2) { return '<rect width="400" height="300" fill="' + K.grad('l', [c1 || '#1a2244', c2 || '#2e3e74']) + '"/>'; }
  function stars(list) { return '<g fill="#fff6c8">' + list.map(function (p) { return '<path d="M' + p[0] + ' ' + (p[1] - 4) + ' l1.2 2.8 l2.8 1.2 l-2.8 1.2 l-1.2 2.8 l-1.2 -2.8 l-2.8 -1.2 l2.8 -1.2 Z"/>'; }).join('') + '</g>'; }
  /* címke világos cédulán – sötét háttérhez */
  function LB(x1, y1, x2, y2, s, a) {
    a = a || (x2 < x1 ? 'end' : 'start');
    var ls = String(s).split('\n'), n = ls.length, w = Math.max.apply(null, ls.map(function (t) { return t.length; })) * 6.3 + 8;
    var dx = a === 'start' ? 3 : a === 'end' ? -3 : 0, dy = a === 'middle' ? (y2 < y1 ? -4 : 13) : 4;
    if (a === 'middle' && n > 1) dy += (y2 < y1 ? -1 : 1) * Math.round(12.5 * 1.15) * (n - 1) / 2;
    var ty = y2 + dy, top = ty - 14 * (n - 1) / 2 - 11, bot = ty + 14 * (n - 1) / 2 + 4;
    var left = a === 'start' ? x2 + dx - 5 : a === 'end' ? x2 + dx - w + 5 : x2 - w / 2;
    return '<rect x="' + f1(left) + '" y="' + f1(top) + '" width="' + f1(w) + '" height="' + f1(bot - top) + '" rx="4" fill="#fdf8ec" opacity=".88"/>' + L(x1, y1, x2, y2, s, a);
  }
  /* óralap: középpont, sugár, óra, perc, (másodperc) */
  function hand(cx, cy, deg, len, w, c, back) {
    var a = deg * Math.PI / 180, b = back || 0;
    return '<path d="M' + f1(cx - Math.sin(a) * b) + ' ' + f1(cy + Math.cos(a) * b) + ' L' + f1(cx + Math.sin(a) * len) + ' ' + f1(cy - Math.cos(a) * len) + '" stroke="' + (c || INK) + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }
  function clock(cx, cy, r, h, m, sec, o) {
    o = o || {};
    var g = C(cx, cy, r + r * 0.08, K.ball(o.rim || '#b84a3a', { k: 0.35 }), 1.8) + C(cx, cy, r, K.grad('r', ['#ffffff', o.face || CREAM], { r: 0.7 }), 1.4), i, a;
    for (i = 0; i < 60; i++) {
      a = i * 6 * Math.PI / 180;
      var r1 = r * (i % 5 ? 0.93 : 0.86);
      g += '<path d="M' + f1(cx + Math.sin(a) * r1) + ' ' + f1(cy - Math.cos(a) * r1) + ' L' + f1(cx + Math.sin(a) * r * 0.98) + ' ' + f1(cy - Math.cos(a) * r * 0.98) + '" stroke="' + INK + '" stroke-width="' + (i % 5 ? 0.8 : 2) + '"/>';
    }
    if (o.nums !== false) for (i = 1; i <= 12; i++) { a = i * 30 * Math.PI / 180; g += '<text x="' + f1(cx + Math.sin(a) * r * 0.7) + '" y="' + f1(cy - Math.cos(a) * r * 0.7 + r * 0.06) + '" font-size="' + f1(r * 0.17) + '" font-weight="700" text-anchor="middle" fill="#2b2b2b">' + i + '</text>'; }
    g += hand(cx, cy, (h % 12 + m / 60) * 30, r * 0.5, Math.max(2, r * 0.07), '#2b2b2b', r * 0.08) + hand(cx, cy, m * 6, r * 0.78, Math.max(1.6, r * 0.045), '#2b2b2b', r * 0.1);
    if (sec != null) g += hand(cx, cy, sec * 6, r * 0.82, 1.2, '#c0392b', r * 0.16);
    return g + C(cx, cy, Math.max(2.5, r * 0.05), '#2b2b2b', 1);
  }
  function earth(cx, cy, r) {
    return C(cx, cy, r, K.ball('#3a7fc4', { k: 0.35 }), 1.5) +
      '<path d="M' + f1(cx - r * 0.5) + ' ' + f1(cy - r * 0.5) + ' C' + f1(cx - r * 0.1) + ' ' + f1(cy - r * 0.7) + ' ' + f1(cx + r * 0.2) + ' ' + f1(cy - r * 0.3) + ' ' + f1(cx) + ' ' + f1(cy) + ' C' + f1(cx - r * 0.2) + ' ' + f1(cy + r * 0.3) + ' ' + f1(cx - r * 0.6) + ' ' + f1(cy + r * 0.1) + ' ' + f1(cx - r * 0.5) + ' ' + f1(cy - r * 0.5) + ' Z M' + f1(cx + r * 0.3) + ' ' + f1(cy + r * 0.2) + ' C' + f1(cx + r * 0.6) + ' ' + f1(cy + r * 0.1) + ' ' + f1(cx + r * 0.7) + ' ' + f1(cy + r * 0.5) + ' ' + f1(cx + r * 0.4) + ' ' + f1(cy + r * 0.65) + ' Z" fill="#5aa84a" stroke="' + INK + '" stroke-width="1"/>';
  }
  /* éjszakai fél (a fény balról jön) */
  function darkHalf(cx, cy, r, side) {
    var s = side === 'left' ? 0 : 1;
    return '<path d="M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 ' + s + ' ' + cx + ' ' + (cy + r) + ' Z" fill="#0a1030" opacity=".55"/>';
  }
  function plainSun(cx, cy, r) { return C(cx, cy, r, K.grad('r', ['#fff6c2', '#ffd447', '#f4a92a'], { cx: 0.4, cy: 0.38, r: 0.7 }), 1.5); }
  /* holdfázis: k 0 = újhold, 0.5 = telihold; növekvőnél a jobb oldal világos (északi félteke) */
  function moon(cx, cy, r, k) {
    var g = C(cx, cy, r, '#3a3f58', 1.4);
    if (k === 0) return g;
    if (k === 0.5) return C(cx, cy, r, K.ball('#f4f0d0', { k: 0.2 }), 1.4);
    var c = Math.abs(Math.cos(2 * Math.PI * k)), rx = f1(r * c), d;
    if (k < 0.5) d = 'M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + cx + ' ' + (cy + r) + ' A' + rx + ' ' + r + ' 0 0 ' + (k < 0.25 ? 0 : 1) + ' ' + cx + ' ' + (cy - r) + ' Z';
    else d = 'M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 0 ' + cx + ' ' + (cy + r) + ' A' + rx + ' ' + r + ' 0 0 ' + (k > 0.75 ? 1 : 0) + ' ' + cx + ' ' + (cy - r) + ' Z';
    return g + '<path d="' + d + '" fill="#f4f0d0" stroke="' + INK + '" stroke-width="1"/>';
  }
  function hourglass(x, y, s) {
    return G(x, y, s, '<rect x="-24" y="-46" width="48" height="8" rx="2" fill="' + K.body('#8a5a2a') + '"/><rect x="-24" y="38" width="48" height="8" rx="2" fill="' + K.body('#8a5a2a') + '"/>' +
      '<path d="M-20 -38 V38 M20 -38 V38" stroke-width="3"/>' +
      '<path d="M-14 -38 C-14 -14 -3 -6 -2 0 C-3 6 -14 14 -14 38 H14 C14 14 3 6 2 0 C3 -6 14 -14 14 -38 Z" fill="#e8f4fa" opacity=".9"/>' +
      '<path d="M-10 -22 C-8 -12 -2 -6 0 -2 C2 -6 8 -12 10 -22 Z" fill="#e8c070" stroke-width=".8"/><path d="M0 -2 V30" stroke="#e8c070" stroke-width="1.4"/><path d="M-13 38 C-10 26 10 26 13 38 Z" fill="#e8c070" stroke-width=".8"/>');
  }
  function gear(cx, cy, r, n, c) {
    var d = '', i, a, st = Math.PI * 2 / n;
    for (i = 0; i < n; i++) {
      a = i * st;
      [[a, r], [a + st * 0.15, r + 6], [a + st * 0.45, r + 6], [a + st * 0.6, r]].forEach(function (p, j) { d += (i === 0 && j === 0 ? 'M' : 'L') + f1(cx + Math.cos(p[0]) * p[1]) + ' ' + f1(cy + Math.sin(p[0]) * p[1]) + ' '; });
    }
    return P(d + 'Z', K.ball(c || BRASS, { k: 0.35 }), 1.2) + C(cx, cy, r * 0.55, mix(c || BRASS, -0.15), 1) + C(cx, cy, 3, INK, 1);
  }

  /* ---------- Borító ---------- */
  var cover = K.svg('<rect width="200" height="300" fill="' + K.grad('l', ['#8ac8f0', '#e8f6fc']) + '"/>' + '<rect x="200" width="200" height="300" fill="' + K.grad('l', ['#1a2250', '#3a4a8a']) + '"/>' +
    K.sun(44, 46, 20) + stars([[360, 30], [300, 60], [380, 110], [250, 26]]) + moon(340, 50, 18, 0.2) +
    clock(160, 160, 98, 10, 10, 30) +
    G(326, 190, 1, R(-46, -70, 92, 120, '#ffffff', 6, 1.6) + R(-46, -70, 92, 26, '#c0392b', 6, 1.6) + '<path d="M-30 -76 V-62 M30 -76 V-62" stroke-width="3"/>' +
      '<text x="0" y="-50" font-size="13" font-weight="700" text-anchor="middle" fill="#ffffff" stroke="none">NAPTÁR</text><text x="0" y="24" font-size="52" font-weight="700" text-anchor="middle" fill="#2b2b2b" stroke="none">29</text>') +
    hourglass(40, 250, 0.8),
    'Borító: félig nappali, félig éjszakai égbolt előtt nagy falióra, mellette naptárlap 29-es számmal és homokóra');

  /* ---------- 1. A Nap útja ---------- */
  var p1 = K.svg(K.sky('#9fd0ee', '#fdf2dc') +
    '<path d="M40 232 C80 40 320 40 360 232" fill="none" stroke="#e0902a" stroke-width="2" stroke-dasharray="6 5"/>' +
    K.ground(230, { c: '#9cc86a', pat: 'grass' }) +
    K.sun(70, 168, 13) + K.sun(200, 86, 17) + K.sun(330, 168, 13) +
    G(200, 230, 1, '<rect x="-24" y="-30" width="48" height="30" fill="#f2e6cc"/><path d="M-30 -30 L0 -52 L30 -30 Z" fill="#c0392b"/><rect x="-6" y="-18" width="12" height="18" fill="#7a5233"/><rect x="10" y="-24" width="9" height="9" fill="#9ac8e0"/>') +
    K.tree(120, 232, 0.8) + K.tree(286, 232, 0.8) +
    T(40, 262, 'kelet', { s: 13, w: 700 }) + T(360, 262, 'nyugat', { s: 13, w: 700 }) +
    L(70, 152, 40, 118, 'napkelte: reggel', 'start') +
    L(200, 66, 250, 30, 'dél: a Nap a legmagasabban', 'middle') +
    L(330, 152, 362, 118, 'napnyugta: este', 'end') +
    L(119, 111, 126, 62, 'a Nap látszólagos\nútja', 'end') +
    L(200, 214, 200, 270, 'a Föld forog, ezért látjuk vándorolni a Napot', 'middle'),
    'A Nap látszólagos útja egy nap alatt: reggel keleten kel fel, délben jár a legmagasabban, este nyugaton nyugszik le');

  /* ---------- 2. Nappal és éjszaka ---------- */
  var p2 = K.svg(night('#0f1630', '#24305e') + stars([[160, 30], [380, 40], [360, 270], [150, 270], [210, 60]]) +
    K.sun(46, 150, 30) +
    arr(96, 110, 160, 110, '#fff2a0', 2) + arr(96, 150, 160, 150, '#fff2a0', 2) + arr(96, 190, 160, 190, '#fff2a0', 2) +
    earth(260, 150, 80) + darkHalf(260, 150, 80, 'right') +
    '<path d="M240 58 L280 242" stroke="#ffffff" stroke-width="2.4" stroke-dasharray="6 4"/>' +
    '<path d="M214 52 C234 36 292 36 308 54" fill="none" stroke="#ffd447" stroke-width="3"/>' + '<polygon points="314,62 300,56 311,46" fill="#ffd447"/>' +
    G(200, 140, 0.5, '<rect x="-14" y="-14" width="28" height="14" fill="#f2e6cc"/><path d="M-18 -14 L0 -28 L18 -14 Z" fill="#c0392b"/>') +
    G(320, 140, 0.5, '<rect x="-14" y="-14" width="28" height="14" fill="#5a5a7a"/><path d="M-18 -14 L0 -28 L18 -14 Z" fill="#5a3a3a"/><rect x="-6" y="-10" width="8" height="6" fill="#ffd447"/>') +
    LB(46, 120, 30, 60, 'Nap', 'start') +
    LB(204, 152, 196, 236, 'nappal', 'middle') +
    LB(320, 152, 330, 236, 'éjszaka', 'middle') +
    LB(276, 228, 300, 272, 'a Föld tengelye', 'middle') +
    LB(262, 40, 262, 18, 'egy teljes fordulat kb. 24 óra', 'middle'),
    'A Nap balról megvilágítja a Földet: a felé forduló oldalon nappal, a túloldalon éjszaka van; a Föld a tengelye körül kb. 24 óra alatt fordul meg');

  /* ---------- 3. Évszakok ---------- */
  function tEarth(x, y) {
    return earth(x, y, 16) + darkHalf(x, y, 16, x < 200 ? 'left' : x > 200 ? 'right' : 'left') + '<path d="M' + (x - 9) + ' ' + (y + 20) + ' L' + (x + 9) + ' ' + (y - 20) + '" stroke="#c0392b" stroke-width="2"/>';
  }
  var p3 = K.svg(night('#141a36', '#2a3466') + stars([[20, 20], [380, 24], [30, 280], [370, 280], [120, 30], [290, 290]]) +
    '<ellipse cx="200" cy="150" rx="148" ry="68" fill="none" stroke="#9ab0e0" stroke-width="1.6" stroke-dasharray="5 5"/>' +
    '<circle cx="200" cy="150" r="40" fill="#ffd447" opacity=".18"/>' + plainSun(200, 150, 26) +
    tEarth(52, 150) + tEarth(348, 150) + tEarth(200, 82) + tEarth(200, 218) +
    LB(52, 172, 52, 196, 'június:\nnálunk nyár', 'middle') +
    LB(348, 172, 348, 196, 'december:\nnálunk tél', 'middle') +
    LB(200, 62, 200, 40, 'március: tavasz', 'middle') +
    LB(200, 238, 200, 256, 'szeptember: ősz', 'middle') +
    LB(214, 132, 248, 116, 'Nap', 'start') +
    LB(60, 130, 104, 112, 'ferde tengely', 'start') +
    LB(312, 200, 340, 250, 'a Föld pályája', 'middle'),
    'A Föld egy év alatt kerüli meg a Napot; a tengelye mindig ugyanabba az irányba dől, ezért júniusban az északi félteke, decemberben a déli félteke kap több napfényt');

  /* ---------- 4. Hosszú és rövid nappalok ---------- */
  function dayPanel(x0, hi, sunY) {
    return '<path d="M' + (x0 + 20) + ' 230 C' + (x0 + 40) + ' ' + hi + ' ' + (x0 + 160) + ' ' + hi + ' ' + (x0 + 180) + ' 230" fill="none" stroke="#e0902a" stroke-width="2" stroke-dasharray="5 4"/>' +
      K.sun(x0 + 100, sunY, 12);
  }
  var p4 = K.svg('<rect width="200" height="300" fill="' + K.grad('l', ['#8ac8f0', '#e8f6fc']) + '"/><rect x="200" width="200" height="300" fill="' + K.grad('l', ['#b8c8d8', '#eef2f6']) + '"/>' +
    dayPanel(0, 30, 62) + dayPanel(200, 160, 182) +
    K.ground(230, { c: '#9cc86a', pat: 'grass' }) +
    '<path d="M200 230 V300" stroke="' + INK + '" stroke-width="2"/>' +
    '<rect x="200" y="231" width="200" height="69" fill="#f4f8fc" opacity=".85"/>' +
    '<path d="M200 0 V230" stroke="' + INK + '" stroke-width="2"/>' +
    K.human(80, 236, 44, { c: '#e8a33a', p: '#3d4a66' }) + K.human(290, 236, 44, { c: '#5a8ac8', p: '#3d4a66', hair: '#5a3b22' }) +
    '<path d="M86 236 L120 248 L118 252 L86 240 Z" fill="#2a3a2a" opacity=".5"/><path d="M296 236 L380 254 L378 258 L296 240 Z" fill="#2a3a2a" opacity=".5"/>' +
    T(100, 22, 'Június 21. körül', { s: 13, w: 700 }) + T(300, 22, 'December 21. körül', { s: 13, w: 700 }) +
    L(112, 62, 150, 90, 'magasan jár\na Nap', 'start') +
    L(288, 182, 300, 120, 'alacsonyan\njár a Nap', 'middle') +
    L(30, 200, 50, 160, 'hosszú út az égen', 'start') +
    T(100, 282, 'nappal kb. 16 óra', { s: 13, w: 700 }) + T(300, 282, 'nappal kb. 8 és fél óra', { s: 13, w: 700 }) +
    L(116, 248, 128, 212, 'rövid\nárnyék', 'start') + L(360, 252, 392, 222, 'hosszú árnyék', 'end'),
    'Két kép: június 21. körül a Nap magasan és hosszan jár az égen, kb. 16 órás a nappal; december 21. körül alacsonyan jár, a nappal csak kb. 8 és fél órás');

  /* ---------- 5. Napóra ---------- */
  var ROM = ['VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  var p5 = K.svg(K.sky('#cfe4f4', '#f6fafc') +
    '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', ['#e8dcc4', '#d4c4a4']) + '"/>' +
    '<rect x="0" y="0" width="400" height="300" fill="' + K.pat('bricks', '#a8946c', { op: 0.35 }) + '"/>' +
    K.sun(364, 36, 16) +
    R(90, 40, 220, 210, K.grad('l', ['#fbf6ea', '#ece2c8']), 6, 2) +
    (function () {
      var g = '', i, a, cx = 200, cy = 64;
      for (i = 0; i <= 12; i++) {
        a = Math.PI - i * Math.PI / 12;
        var x2 = cx + Math.cos(a) * 160, y2 = cy + Math.sin(a) * 160;
        var t = Math.min(1, Math.min((x2 < cx ? (cx - 96) / (cx - x2) : x2 > cx ? (304 - cx) / (x2 - cx) : 9), (244 - cy) / Math.max(0.01, y2 - cy)));
        var ex = cx + (x2 - cx) * t * 0.82, ey = cy + (y2 - cy) * t * 0.82, nx = cx + (x2 - cx) * t * 0.93, ny = cy + (y2 - cy) * t * 0.93;
        g += '<path d="M' + f1(cx + (x2 - cx) * t * 0.18) + ' ' + f1(cy + (y2 - cy) * t * 0.18) + ' L' + f1(ex) + ' ' + f1(ey) + '" stroke="#7a5a3a" stroke-width="' + (i === 6 ? 2 : 1.2) + '"/>';
        g += '<text x="' + f1(nx) + '" y="' + f1(ny + 4) + '" font-size="11" font-weight="700" text-anchor="middle" fill="#5a3a1a">' + ROM[i] + '</text>';
      }
      return g;
    })() +
    '<path d="M200 64 L136 205" stroke="#2a2a2a" stroke-width="7" stroke-linecap="round" opacity=".45"/>' +
    '<path d="M200 64 L236 140" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="M200 64 L236 140" stroke="#8a8a8a" stroke-width="3" stroke-linecap="round"/>' +
    C(200, 64, 6, '#6a6a6a', 1.4) +
    arr(344, 50, 280, 90, '#e0902a', 2) +
    L(232, 132, 290, 270, 'árnyékvető pálca', 'middle') +
    L(150, 174, 56, 236, 'az árnyék\nmutatja az időt', 'middle') +
    L(200, 220, 200, 268, 'dél (XII)', 'middle') +
    L(110, 82, 50, 120, 'órajelek', 'end') +
    L(100, 48, 8, 20, 'falra festett napóra', 'start') +
    L(320, 64, 354, 90, 'napfény', 'middle'),
    'Falra festett napóra: a napfény a ferde árnyékvető pálcára esik, és a pálca árnyéka a római számokkal jelölt órajelek egyikére mutat');

  /* ---------- 6. Régi időmérők ---------- */
  function candle(x, y) {
    var g = R(x - 12, y - 110, 24, 110, K.body('#f4ead0', { k: 0.15 }), 2, 1.4), i;
    for (i = 1; i < 5; i++) g += '<path d="M' + (x - 12) + ' ' + (y - 110 + i * 22) + ' H' + (x + 12) + '" stroke="#c0392b" stroke-width="1.6"/>' + T(x + 26, y - 106 + i * 22, String(i), { s: 11, w: 700 });
    return g + '<path d="M' + x + ' ' + (y - 110) + ' V' + (y - 118) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
      '<path d="M' + x + ' ' + (y - 136) + ' C' + (x + 8) + ' ' + (y - 126) + ' ' + (x + 6) + ' ' + (y - 118) + ' ' + x + ' ' + (y - 117) + ' C' + (x - 6) + ' ' + (y - 118) + ' ' + (x - 8) + ' ' + (y - 126) + ' ' + x + ' ' + (y - 136) + ' Z" fill="#ffb020" stroke="#c9601a" stroke-width="1"/>' +
      E(x, y + 2, 26, 6, K.body('#b8a070'), 1.4);
  }
  var p6 = K.svg(paper('#f6f0e2') +
    R(0, 240, 400, 60, K.body('#b89a6a', { k: 0.12 }), 0, 1.3) + '<rect x="0" y="240" width="400" height="60" fill="' + K.pat('wood', '#7a5233', { op: 0.45 }) + '"/>' +
    /* vízóra */
    P('M30 80 H110 L98 150 H42 Z', K.body('#c4643a', { k: 0.25 }), 1.5) +
    '<path d="M36 96 H104" stroke="#3f80b8" stroke-width="2"/><path d="M38 112 L102 112 M40 128 L100 128" stroke="#ffffff" stroke-width="1.4"/>' +
    '<path d="M70 150 V196" stroke="#3f80b8" stroke-width="2" stroke-dasharray="3 4"/>' +
    P('M36 200 H104 L96 240 H44 Z', K.body('#a8743a', { k: 0.2 }), 1.5) + '<path d="M40 222 H100" stroke="#3f80b8" stroke-width="3"/>' +
    /* homokóra */
    hourglass(200, 190, 1.05) +
    /* gyertya */
    candle(330, 238) +
    T(70, 272, 'vízóra', { s: 14, w: 700 }) + T(200, 272, 'homokóra', { s: 14, w: 700 }) + T(330, 272, 'gyertyaóra', { s: 14, w: 700 }) +
    L(36, 112, 20, 40, 'jelek a tál falán', 'start') +
    L(70, 176, 100, 176, 'lassan\ncsepeg', 'start') +
    L(200, 150, 200, 60, 'a homok szűk\nnyíláson folyik át', 'middle') +
    L(209, 226, 246, 214, 'alul gyűlik', 'start') +
    L(318, 150, 300, 84, 'órajelek', 'middle') +
    L(330, 112, 372, 70, 'láng', 'end'),
    'Három régi időmérő: a vízórából lassan csepeg ki a víz, a homokórában a homok szűk nyíláson pereg le, a gyertyaórán a leégő gyertya jelei mutatják az eltelt órákat');

  /* ---------- 7. Az ingaóra belseje ---------- */
  var p7 = K.svg(paper('#f2ece0') +
    P('M120 10 H280 V290 H120 Z', K.grad('l', ['#8a5a32', '#6a4024'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 2) +
    R(132, 140, 136, 140, '#2a2018', 4, 1.4) +
    clock(200, 74, 52, 10, 10) +
    gear(166, 166, 20, 14) + gear(222, 172, 14, 10, '#b89030') + gear(194, 196, 10, 8) +
    P('M170 206 C186 196 214 196 230 206 L224 210 C212 204 188 204 176 210 Z', '#9a9a9a', 1.2) +
    '<path d="M200 200 V262" stroke="#c8c8c8" stroke-width="2.4"/>' + C(200, 266, 12, K.ball(BRASS, { k: 0.4 }), 1.5) +
    '<path d="M250 150 V232" stroke="#8a8a8a" stroke-width="1.4" stroke-dasharray="2 2"/>' + R(242, 232, 16, 34, K.body('#5a5a5a', { k: 0.3 }), 2, 1.3) +
    '<path d="M184 262 A60 60 0 0 0 216 262" fill="none" stroke="#c0392b" stroke-width="1.6" stroke-dasharray="3 3"/>' +
    L(160, 60, 104, 40, 'számlap', 'end') +
    L(214, 64, 296, 40, 'mutatók', 'start') +
    L(160, 170, 116, 150, 'fogaskerekek', 'end') +
    L(176, 208, 116, 214, 'gátszerkezet\n(„horgony”)', 'end') +
    L(212, 266, 284, 272, 'inga: ide-oda\nleng', 'start') +
    L(258, 250, 284, 222, 'súly: ez hajtja\naz órát', 'start') +
    L(268, 160, 284, 150, 'óraszekrény', 'start'),
    'Ingaóra belseje: a lehúzó súly forgatja a fogaskerekeket, az egyenletesen lengő inga a gátszerkezettel lépésenként engedi tovább őket, a mutatók a számlapon járnak');

  /* ---------- 8. Óra leolvasása ---------- */
  var p8 = K.svg(paper('#f4f2fa') +
    clock(130, 150, 104, 3, 30, 10) +
    R(250, 112, 136, 64, K.grad('l', ['#3a3a4a', '#1a1a24']), 10, 2) +
    '<text x="318" y="160" font-size="40" font-weight="700" text-anchor="middle" fill="#7af07a" font-family="monospace">15:30</text>' +
    L(150, 166, 268, 232, 'kismutató:\naz órát mutatja', 'start') +
    L(130, 220, 196, 270, 'nagymutató: a percet', 'start') +
    L(76, 112, 20, 30, 'másodpercmutató', 'start') +
    L(218, 112, 262, 66, '5 perc', 'start') +
    L(318, 176, 318, 196, 'digitális óra', 'middle') +
    T(318, 100, 'fél négy délután', { s: 13, w: 700 }),
    'Mutatós óra fél négykor: a kismutató a 3 és a 4 között, a nagymutató a 6-on áll; mellette digitális kijelző 15:30-at mutat');

  /* ---------- 9. Naptár ---------- */
  var DAYS = ['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V'];
  var p9 = K.svg(paper('#eef2f6') +
    R(40, 30, 320, 232, '#ffffff', 8, 1.8) + R(40, 30, 320, 42, K.body('#c0392b', { k: 0.15 }), 8, 1.8) +
    '<rect x="41" y="60" width="318" height="12" fill="#c0392b"/>' +
    '<path d="M90 24 V44 M310 24 V44" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
    T(200, 58, 'MÁJUS', { s: 20, w: 700, c: '#ffffff' }) +
    (function () {
      var g = '', i, d;
      for (i = 0; i < 7; i++) g += T(66 + i * 44.6, 92, DAYS[i], { s: 12, w: 700, c: i > 4 ? '#c0392b' : '#2b2b2b' });
      g += '<rect x="263" y="98" width="94" height="160" fill="#fde8e4" opacity=".8"/>';
      for (d = 1; d <= 31; d++) {
        var k = d + 2, col = (k - 1) % 7, row = Math.floor((k - 1) / 7);
        g += T(66 + col * 44.6, 120 + row * 32, String(d), { s: 15, w: 700, c: col > 4 ? '#c0392b' : '#2b2b2b' });
      }
      return g;
    })() +
    '<circle cx="155" cy="115" r="13" fill="none" stroke="#2f8a4a" stroke-width="2.4"/>' +
    '<rect x="44" y="198" width="312" height="26" rx="5" fill="none" stroke="#3f80b8" stroke-width="2" stroke-dasharray="4 3"/>' +
    L(150, 103, 130, 16, 'ünnepnap', 'middle') +
    L(48, 224, 20, 282, 'egy hét: 7 nap', 'start') +
    L(330, 250, 330, 278, 'hétvége', 'middle') +
    L(230, 46, 300, 14, 'a hónap neve', 'start'),
    'Egy naptárlap: a május hónap 31 napja hetekre osztva; a szombat és a vasárnap pirossal jelölt hétvége, május 1. bekarikázott ünnepnap');

  /* ---------- 10. Holdfázisok ---------- */
  var PH = [[0, 'újhold'], [0.125, 'növekvő sarló'], [0.25, 'első negyed'], [0.375, 'dagadó hold'], [0.5, 'telihold'], [0.625, 'fogyó hold'], [0.75, 'utolsó negyed'], [0.875, 'fogyó sarló']];
  var p10 = K.svg(night('#141a36', '#2a3466') + stars([[20, 20], [380, 20], [200, 150], [20, 280], [380, 280]]) +
    PH.map(function (p, i) {
      var x = 55 + (i % 4) * 97, y = i < 4 ? 82 : 210;
      return moon(x, y, 28, p[0]) + '<rect x="' + (x - 46) + '" y="' + (y + 34) + '" width="92" height="19" rx="5" fill="#fdf8ec" opacity=".9"/>' + T(x, y + 48, p[1], { s: 12, w: 700 });
    }).join('') +
    [0, 1, 2].map(function (i) { return arr(88 + i * 97, 82, 118 + i * 97, 82, '#fff2a0', 1.6) + arr(88 + i * 97, 210, 118 + i * 97, 210, '#fff2a0', 1.6); }).join('') +
    '<path d="M346 120 C380 150 380 160 340 170 L120 170 C40 170 20 180 40 196" fill="none" stroke="#fff2a0" stroke-width="1.6" stroke-dasharray="4 4"/>' +
    T(200, 28, 'Egy teljes kör: kb. 29 és fél nap', { s: 14, w: 700, c: '#ffffff' }) +
    T(200, 288, 'Növekvőnél jobbról, fogyónál balról világos (nálunk, az északi féltekén).', { s: 11, c: '#ffffff' }),
    'A Hold fázisai sorban: újhold, növekvő sarló, első negyed, dagadó hold, telihold, fogyó hold, utolsó negyed, fogyó sarló; egy teljes kör kb. 29 és fél nap');

  /* ---------- 11. Szökőév ---------- */
  function quarter(cx, cy, r, i, c) {
    var a0 = -Math.PI / 2 + i * Math.PI / 2, a1 = a0 + Math.PI / 2;
    return '<path d="M' + cx + ' ' + cy + ' L' + f1(cx + Math.cos(a0) * r) + ' ' + f1(cy + Math.sin(a0) * r) + ' A' + r + ' ' + r + ' 0 0 1 ' + f1(cx + Math.cos(a1) * r) + ' ' + f1(cy + Math.sin(a1) * r) + ' Z" fill="' + c + '" stroke="' + INK + '" stroke-width="1.4"/>';
  }
  var QC = ['#f4a83a', '#5aa8d8', '#7ab04a', '#e8584a'];
  var p11 = K.svg(paper('#f6f2ea') +
    [0, 1, 2, 3].map(function (i) { var x = 34 + i * 54; return quarter(x - 6, 82, 20, i, QC[i]) + T(x, 128, (i + 1) + '. év', { s: 12, w: 700 }) + T(x, 144, '+6 óra', { s: 11.5, c: '#5a3a1a' }); }).join('') +
    arr(116, 160, 116, 186, INK, 2) +
    [0, 1, 2, 3].map(function (i) { return quarter(116, 222, 30, i, QC[i]); }).join('') +
    T(116, 274, '4 × 6 óra = 1 nap', { s: 13, w: 700 }) +
    G(300, 150, 1, R(-80, -110, 160, 220, '#ffffff', 8, 1.8) + R(-80, -110, 160, 34, K.body(PUR, { k: 0.15 }), 8, 1.8) + '<rect x="-79" y="-86" width="158" height="10" fill="' + PUR + '" stroke="none"/>' +
      '<text x="0" y="-86" font-size="15" font-weight="700" text-anchor="middle" fill="#ffffff" stroke="none">FEBRUÁR</text>' +
      (function () { var g = '', d; for (d = 22; d <= 29; d++) { var i = d - 22, x = -54 + (i % 4) * 36, y = -40 + Math.floor(i / 4) * 40; g += '<text x="' + x + '" y="' + y + '" font-size="18" font-weight="700" text-anchor="middle" fill="#2b2b2b" stroke="none">' + d + '</text>'; } return g; })() +
      '<circle cx="54" cy="-6" r="17" fill="none" stroke="#c0392b" stroke-width="3"/>') +
    L(354, 144, 356, 214, 'szökőnap:\nfebruár 29.', 'middle') +
    L(270, 50, 240, 22, 'a február végére\nkerül a plusz nap', 'start') +
    L(22, 70, 30, 40, 'egy évben kb. 365 nap\nés 6 óra telik el', 'start'),
    'A Föld kb. 365 nap és 6 óra alatt kerüli meg a Napot; a négyszer 6 óra négy év alatt egy egész nappá áll össze, ezért négyévente februárnak 29 napja van');

  /* ---------- 12. A hét napjai ---------- */
  var WD = [['hétfő', 'a hét feje,\nkezdete'], ['kedd', 'a kettő\nszóból'], ['szerda', '„közép”\n(szláv szó)'], ['csütörtök', '„negyedik”\n(szláv szó)'], ['péntek', '„ötödik”\n(szláv szó)'], ['szombat', 'a pihenés\nnapjából'], ['vasárnap', 'a vásár\nnapja']];
  var WC = ['#e8584a', '#f4a83a', '#e8c83a', '#7ab04a', '#3f9ac8', '#6a6ac8', '#b85ab0'];
  var p12 = K.svg(paper('#f6f4ee') +
    WD.map(function (d, i) {
      var x = 8 + i * 55.4;
      return R(x, 60, 50, 150, K.body(mix(WC[i], 0.55), { k: 0.1 }), 6, 1.4) + C(x + 25, 92, 14, K.ball(WC[i], { k: 0.3 }), 1.3) +
        T(x + 25, 97, String(i + 1), { s: 14, w: 700, c: '#ffffff' }) +
        T(x + 25, 132, d[0], { s: d[0].length > 6 ? 10.5 : 12, w: 700 }) +
        T(x + 25, 176, d[1], { s: 9.5 });
    }).join('') +
    T(200, 36, 'A magyar napnevek eredete', { s: 15, w: 700 }) +
    '<path d="M8 230 H392" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<rect x="285" y="222" width="107" height="16" rx="4" fill="#fde8e4" stroke="#c0392b" stroke-width="1.2"/>' +
    L(338, 238, 338, 262, 'hétvége', 'middle') +
    L(40, 232, 60, 262, 'munkanapok, iskolanapok', 'start'),
    'A hét hét napja színes kártyákon, alattuk a magyar napnevek eredete: hétfő a hét feje, kedd a kettő szóból, szerda, csütörtök és péntek szláv sorszámnevekből, szombat a pihenőnapból, vasárnap a vásár napjából');

  /* ---------- 14. Időzónák ---------- */
  var p14 = K.svg('<rect width="400" height="300" fill="#eef2f6"/>' +
    '<rect x="0" y="0" width="133" height="300" fill="' + K.grad('l', ['#9fd0ee', '#e8f6fc']) + '"/>' +
    '<rect x="133" y="0" width="134" height="300" fill="' + K.grad('l', ['#8ac0e8', '#e0f2fc']) + '"/>' +
    '<rect x="267" y="0" width="133" height="300" fill="' + K.grad('l', ['#1a2250', '#3a4a8a']) + '"/>' +
    K.sun(40, 34, 12) + K.sun(170, 34, 12) + moon(360, 34, 14, 0.3) + stars([[300, 50], [380, 80], [320, 24]]) +
    clock(67, 140, 50, 11, 0) + clock(200, 140, 50, 12, 0) + clock(333, 140, 50, 8, 0, null, { rim: '#4a5a9a' }) +
    T(67, 226, 'London', { s: 14, w: 700 }) + T(200, 226, 'Budapest', { s: 14, w: 700 }) + T(333, 226, 'Tokió', { s: 14, w: 700, c: '#ffffff' }) +
    T(67, 250, 'délelőtt 11', { s: 12.5 }) + T(200, 250, 'dél, 12 óra', { s: 12.5 }) + T(333, 250, 'este 8', { s: 12.5, c: '#ffffff' }) +
    T(200, 286, 'Ugyanabban a pillanatban (télen)', { s: 12, w: 700 }),
    'Három óra ugyanabban a pillanatban télen: Londonban délelőtt 11, Budapesten dél, Tokióban este 8 óra van');

  S.addFuzet({
    id: 'ido-naptar',
    order: 30,
    title: 'Az idő: órák, naptár, évszakok',
    icon: '⏰',
    color: '#5a3f8a',
    blurb: 'Miért van nappal és éjszaka, honnan jönnek az évszakok, hogyan működik a napóra és az ingaóra, és mi az a szökőév?',
    cover: cover,
    links: [
      { href: '#/felfedezo/karora', label: '⌚ A karóra – modell' },
      { href: '#/felfedezo/fold', label: '🌍 A Föld – modell' },
      { href: '#/lecke/termeszet/fold-naprendszer', label: '☀️ A Föld és a Naprendszer – lecke' },
      { href: '#/lecke/csillagaszat/hold', label: '🌙 A Hold – csillagászat lecke' },
      { href: '#/fuzetek/ur-bolygok', label: '🪐 Füzet: Az űr és a bolygók' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Hogyan mérjük az időt?',
        text: [
          'Az időt nem láthatjuk és nem foghatjuk meg, de **érezzük**, hogy telik: reggel felkelünk, délben ebédelünk, este lefekszünk.',
          'Az emberek mindig is az **égboltot** figyelték, hogy mérjék az időt. A **Nap** reggel keleten kel fel, délben jár a legmagasabban, este nyugaton nyugszik le. A Napból lett a **nap**, a Holdból a **hónap**, a Nap körüli útból az **év**.',
          'Ma **órákkal** és **naptárakkal** mérjük az időt, de ezek is az égbolt „óráját” követik.'
        ],
        art: p1, caption: 'A Nap útja egy nap alatt.',
        tudtad: 'Valójában nem a Nap mozog az égen: **a Föld forog**, és mi vele együtt fordulunk.'
      },
      {
        type: 'kerdes', title: 'Miért van nappal és éjszaka?',
        text: [
          'A Föld egy hatalmas **gömb**, amely a **tengelye** körül forog, mint egy pörgettyű. Egy teljes fordulat **kb. 24 óra**: ez egy **nap**.',
          'Mindig a Föld fele néz a Nap felé: ott **nappal** van. A másik fele árnyékban van: ott **éjszaka** van.',
          'Ahogy a Föld forog, a házunk lassan átfordul a sötét oldalról a világosra: ez a **reggel**, majd estére vissza az árnyékba.'
        ],
        art: p2, caption: 'A Föld nappali és éjszakai oldala.',
        tudtad: 'Amikor nálunk dél van, a Föld túloldalán, például **Új-Zélandon** éppen éjszaka van.'
      },
      {
        type: 'abra', title: 'Miért vannak évszakok?',
        art: p3, caption: 'A Föld útja a Nap körül.',
        text: [
          'A Föld **egy év** alatt kerüli meg a Napot. A tengelye **ferde**, és mindig ugyanabba az irányba dől. Júniusban a mi oldalunk, az **északi félteke** hajlik a Nap felé: ilyenkor magasan jár a Nap, sokáig süt, és **nyár** van.',
          'Decemberben az északi félteke elfordul a Naptól: a napsugarak ferdén érkeznek, rövidek a nappalok, **tél** van. Az évszakokat tehát **nem** az okozza, hogy a Föld közelebb vagy távolabb van a Naptól!'
        ]
      },
      {
        type: 'kerdes', title: 'Mi az a napforduló?',
        text: [
          'Június 21. körül van a **nyári napforduló**: ez az év **leghosszabb nappala**. Nálunk ilyenkor kb. **16 órán át** süt a Nap.',
          'December 21. körül van a **téli napforduló**: ez a **legrövidebb nappal**, csak kb. **8 és fél óra**.',
          'Március 20. és szeptember 23. körül a nappal és az éjszaka **nagyjából egyforma hosszú**. Ezt **napéjegyenlőségnek** hívjuk: ekkor kezdődik a csillagászati tavasz, illetve ősz.'
        ],
        art: p4, caption: 'Nyári és téli nap.',
        tudtad: 'Az **Északi-sarkon** nyáron hónapokig le sem nyugszik a Nap, télen pedig hónapokig fel sem kel.'
      },
      {
        type: 'abra', title: 'Hogyan működik a napóra?',
        art: p5, caption: 'Falra festett napóra.',
        text: [
          'A **napóra** a legrégebbi időmérők egyike. Egy **árnyékvető pálcából** és órajelekkel ellátott lapból áll.',
          'Ahogy a Nap vándorol az égen, a pálca **árnyéka** is körbejár a lapon, és mindig a pontos óra jelére mutat. Sok templom és régi ház falán ma is láthatsz ilyet. Egy baja van: **felhős időben és éjjel nem működik**!'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan mértek időt régen?',
        text: [
          'Az ókori **Egyiptomban** már kb. 3500 éve használtak **vízórát**: egy jelekkel ellátott edényt, amelyből egyenletesen csepegett ki a víz. A vízszintből látszott, mennyi idő telt el.',
          'A **homokórában** a finom homok egy szűk nyíláson pereg át a felső üvegből az alsóba. Ha lepergett, letelt az idő, például egy **tojásfőzés** ideje.',
          'A **gyertyaórán** jelek voltak: ahogy a gyertya leégett egy-egy jelig, eltelt egy óra.'
        ],
        art: p6, caption: 'Vízóra, homokóra és gyertyaóra.',
        tudtad: 'Régen a hajókon homokórával mérték az időt, mert a hajó ringása nem zavarta a homok peregését.'
      },
      {
        type: 'abra', title: 'Mi van az ingaóra belsejében?',
        art: p7, caption: 'Az ingaóra szerkezete.',
        text: [
          'Az ingaórában egy lehúzó **súly** (vagy felhúzott **rugó**) forgatná a **fogaskerekeket**. Az **inga** azonban mindig egyforma idő alatt leng ki és vissza, és a **gátszerkezet** minden lengésnél csak egy kicsit engedi tovább a kerekeket.',
          'Így a mutatók egyenletesen járnak körbe. Az ingaórát **Christiaan Huygens** holland tudós készítette el 1656-ban, és sokkal pontosabb volt minden korábbi óránál.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan olvassuk le az órát?',
        text: [
          'A mutatós órán a rövid **kismutató** az **órát**, a hosszú **nagymutató** a **percet** mutatja. Sok órán van egy vékony **másodpercmutató** is.',
          'A számlap körben **60 kis részre** van osztva. A nagymutató egy óra alatt ér körbe: **1 óra = 60 perc**, és **1 perc = 60 másodperc**. Egy nap alatt a kismutató **kétszer** ér körbe.',
          'A **digitális óra** számokkal írja ki az időt. A **15:30** azt jelenti, hogy délután **fél négy** van.'
        ],
        art: p8, caption: 'Fél négy van.',
        tudtad: 'A 60-as beosztás az ókori **Mezopotámiából** ered: az ottani tudósok 60-asával számoltak.'
      },
      {
        type: 'kerdes', title: 'Mi az a naptár?',
        text: [
          'A **naptár** segít rendet tartani a napok között. Egy **év 12 hónapból** áll, egy hónap **28–31 napos**, és a napokat **hetekbe** soroljuk.',
          'Egy hét **7 nap**: hétfőtől vasárnapig. A naptárban bejelölhetjük a **születésnapokat**, az **ünnepeket** és a szünidőket.',
          'Ma a **Gergely-naptárt** használjuk, amelyet **XIII. Gergely pápa** vezetett be 1582-ben.'
        ],
        art: p9, caption: 'Egy naptárlap.',
        tudtad: 'Egy kis trükk: ökölbe szorított kezeden a bütykök a 31 napos, a köztük lévő mélyedések a rövidebb hónapokat jelentik.'
      },
      {
        type: 'abra', title: 'A Hold és a hónap',
        art: p10, caption: 'A Hold fázisai.',
        text: [
          'A **Hold** nem világít magától: a Nap fénye világítja meg. Ahogy a Föld körül kering, mindig más részét látjuk megvilágítva: ezek a **holdfázisok**.',
          'Újholdtól újholdig **kb. 29 és fél nap** telik el. Erről kapta a nevét a **hónap**: régen a Hold járásából számolták a hónapokat.'
        ]
      },
      {
        type: 'kerdes', title: 'Mi az a szökőév?',
        text: [
          'A Föld **nem pontosan 365 nap** alatt kerüli meg a Napot, hanem kb. **365 nap és 6 óra** alatt. Ez a 6 óra minden évben megmarad.',
          'Négy év alatt a négyszer 6 óra **egy egész nappá** gyűlik össze. Ezért **négyévente** a február egy nappal hosszabb: **29 napos**. Az ilyen év a **szökőév**, és 366 napból áll.',
          'Ha nem lennének szökőévek, a naptár lassan elcsúszna, és egyszer **nyáron** lenne karácsony!'
        ],
        art: p11, caption: 'Négy év alatt összegyűlik egy nap.',
        tudtad: 'A kerek évszázadok közül csak a 400-zal oszthatók szökőévek: **2000** szökőév volt, de **1900** nem.'
      },
      {
        type: 'kerdes', title: 'Honnan kapták nevüket a napok?',
        text: [
          'A magyar napnevek mesélnek! A **hétfő** a „hét feje”, vagyis a hét első napja. A **kedd** a kettő szóból ered: ez a második nap.',
          'A **szerda**, a **csütörtök** és a **péntek** szláv eredetű szavak: jelentésük **„közép”**, **„negyedik”** és **„ötödik”**.',
          'A **szombat** egy régi szóból ered, amely a **pihenés napját** jelentette, a **vasárnap** pedig a **vásár napja** volt, amikor az emberek a vásárba mentek.'
        ],
        art: p12, caption: 'A hét napjai.',
        tudtad: 'A hét 7 napja nagyon régi szokás: már az ókorban is így osztották be az időt.'
      },
      {
        type: 'idovonal', title: 'Az időmérés története',
        text: ['Hogyan lettek egyre pontosabbak az órák?'],
        items: [
          { y: 'kb. i. e. 1500', t: 'Egyiptomi vízórák és napórák' },
          { y: 'i. e. 45', t: 'Julius Caesar naptárreformja: 365 napos év, négyévente szökőnap' },
          { y: '13. század vége', t: 'Az első mechanikus toronyórák Európában' },
          { y: '1582', t: 'XIII. Gergely pápa bevezeti a ma is használt Gergely-naptárt' },
          { y: '1656', t: 'Christiaan Huygens elkészíti az ingaórát' },
          { y: '1955', t: 'Elkészül az első pontos atomóra' },
          { y: '1969', t: 'Megjelenik az első kvarc karóra' }
        ]
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🏛️', t: 'A **július** Julius Caesarról, az **augusztus** Augustus római császárról kapta a nevét.' },
          { icon: '🌐', t: 'A Föld különböző részein **más-más idő** van: amikor Budapesten dél van, Tokióban már este.' },
          { icon: '🕐', t: 'Tavasszal **nyári időszámításra** állunk át: március utolsó vasárnapján egy órával **előre** tekerjük az órát, októberben vissza.' },
          { icon: '🚀', t: 'A Föld a Nap körül **másodpercenként kb. 30 km**-t tesz meg, mégsem érezzük a száguldást.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Mennyi idő alatt fordul meg a Föld egyszer a tengelye körül?', options: ['egy teljes hét alatt', 'kb. 24 óra alatt', 'egy egész hónap alatt', 'egy év alatt'], answer: 1, explain: 'A Föld kb. 24 óra alatt fordul meg a tengelye körül: ez egy nap.' },
      { q: 'Hány napból áll egy szökőév?', options: ['365', '364', '360', '366'], answer: 3, explain: 'A szökőév 366 napos, mert a februárnak ilyenkor 29 napja van.' },
      { q: 'Miért vannak évszakok a Földön?', options: ['Mert a Föld tengelye ferde', 'Mert a Nap néha kialszik', 'Mert a Hold eltakarja a Napot', 'Mert a Föld néha megáll'], answer: 0, explain: 'A Föld ferde tengelye miatt hol az egyik, hol a másik félteke kap több napfényt.' },
      { q: 'Mit mutat a mutatós órán a kismutató?', options: ['Az órát', 'A perceket', 'A másodperceket', 'A napot'], answer: 0, explain: 'A kismutató az órát, a nagymutató a percet mutatja.' },
      { q: 'Melyik hónap kapta a nevét Julius Caesarról?', options: ['Március', 'Augusztus', 'Július', 'Február'], answer: 2, explain: 'A július Julius Caesar, az augusztus Augustus császár nevét őrzi.' },
      { q: 'Mi kell ahhoz, hogy a napóra mutassa az időt?', options: ['Erős elem', 'Napsütés', 'Konnektor', 'Felhúzókulcs'], answer: 1, explain: 'A napóra a napfény árnyékával mutatja az időt, ezért felhős időben és éjjel nem működik.' }
    ],
    stickers: {
      read: { name: 'Homokóra', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><rect x="24" y="10" width="52" height="10" rx="3" fill="#a8743a"/><rect x="24" y="80" width="52" height="10" rx="3" fill="#a8743a"/><path d="M30 20 V80 M70 20 V80" stroke-width="3"/><path d="M36 20 C36 40 48 46 49 50 C48 54 36 60 36 80 H64 C64 60 52 54 51 50 C52 46 64 40 64 20 Z" fill="#e8f4fa"/><path d="M40 32 C42 40 48 44 50 48 C52 44 58 40 60 32 Z" fill="#e8c070" stroke-width="1"/><path d="M50 48 V74" stroke="#e8c070" stroke-width="1.6"/><path d="M38 80 C42 70 58 70 62 80 Z" fill="#e8c070" stroke-width="1"/></g>' },
      quiz: { name: 'Ébresztőóra', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><path d="M26 24 C18 16 28 6 36 14 Z M74 24 C82 16 72 6 64 14 Z" fill="#e8b830"/><path d="M30 84 L22 94 M70 84 L78 94" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="54" r="34" fill="#c0392b"/><circle cx="50" cy="54" r="27" fill="#fbf3dc"/><path d="M50 54 V36 M50 54 L62 60" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="54" r="3" fill="#2b2b2b"/><path d="M50 30 v4 M74 54 h-4 M50 78 v-4 M26 54 h4" stroke-width="2"/></g>' }
    }
  });
})();
