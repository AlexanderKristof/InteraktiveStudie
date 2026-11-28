/* „Miért? Hogyan?” képes füzet – A számok és a mérés története (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var O = ' stroke="#2b2b2b" stroke-width="1.6"';
  var SKIN = '#f1c7a1';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + O + (ex || '') + '/>'; }
  function C(cx, cy, r, f, ex) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '"' + O + (ex || '') + '/>'; }
  function paper() { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', ['#fdf7ea', '#f6ecd4']) + '"/>'; }
  function wood(c) { return K.grad('l', [mix(c || '#a07850', 0.2), c || '#a07850', mix(c || '#a07850', -0.2)], { x1: 0, y1: 0, x2: 0, y2: 1 }); }
  function grain(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + K.pat('wood', mix(c || '#a07850', -0.45), { op: 0.5, s: 0.8 }) + '"/>'; }
  function metal(dir) { return K.grad('l', ['#e3e6ea', '#ffffff', '#aab1b9', '#7d858e'], dir || { x1: 0, y1: 0, x2: 1, y2: 0 }); }
  function glassG() { return K.grad('l', ['#eef7fc', '#cfe6f3', '#a9d0e8'], { x1: 0, y1: 0, x2: 1, y2: 0 }); }
  function dimH(x1, x2, y, c) { c = c || '#c0392b'; return '<path d="M' + x1 + ' ' + y + ' H' + x2 + '" stroke="' + c + '" stroke-width="1.8"/><path d="M' + (x1 + 7) + ' ' + (y - 4) + ' L' + x1 + ' ' + y + ' L' + (x1 + 7) + ' ' + (y + 4) + ' M' + (x2 - 7) + ' ' + (y - 4) + ' L' + x2 + ' ' + y + ' L' + (x2 - 7) + ' ' + (y + 4) + '" fill="none" stroke="' + c + '" stroke-width="1.8"/><path d="M' + x1 + ' ' + (y - 7) + ' V' + (y + 7) + ' M' + x2 + ' ' + (y - 7) + ' V' + (y + 7) + '" stroke="' + c + '" stroke-width="1.2"/>'; }

  /* ---------- kéz (tenyér, a hüvelykujj +x felé), talppont (0,0) ---------- */
  function finger(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#2b2b2b" stroke-width="15.5" stroke-linecap="round"/><path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="' + SKIN + '" stroke-width="12.6" stroke-linecap="round"/>'; }
  function hand(x, y, s, mirror) {
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + (mirror ? -s : s) + ' ' + s + ')">';
    g += finger(-23, -64, -32, -104) + finger(-8, -66, -11, -117) + finger(8, -66, 10, -123) + finger(23, -64, 30, -114) + finger(24, -24, 52, -60);
    g += P('M-30 0 L-32 -62 Q-32 -72 -22 -72 L22 -72 Q32 -72 32 -62 L34 -30 Q36 -8 28 0 Z', K.grad('l', [mix(SKIN, 0.2), SKIN, mix(SKIN, -0.12)], { x1: 0, y1: 0, x2: 1, y2: 1 }));
    g += '<path d="M-23 -64 L-32 -104 M-8 -66 L-11 -117 M8 -66 L10 -123 M23 -64 L30 -114" stroke="' + SKIN + '" stroke-width="13" stroke-linecap="round"/>';
    g += '<path d="M-18 -36 Q0 -28 20 -44 M-14 -20 Q4 -16 18 -24" fill="none" stroke="#c48a6a" stroke-width="1.2"/>';
    g += P('M-14 4 L-14 0 L22 0 L22 4 Z', '#4f86c6', 1.2) + '</g>';
    return g;
  }
  function numDot(x, y, n, c) { return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + (c || '#fffdf6') + '" stroke="#2b2b2b" stroke-width="1.3"/>' + T(x, y + 4, String(n), { s: 11, w: 700 }); }
  function tally(x, y, n, c, gs, ms) {
    var h = '', i, k = 0;
    gs = gs || 40; ms = ms || 7;
    for (i = 0; i < n; i++) {
      var gp = Math.floor(i / 5), j = i % 5, xx = x + gp * gs + j * ms;
      if (j < 4) h += '<path d="M' + xx + ' ' + y + ' l0 26" stroke="' + (c || INK) + '" stroke-width="2.6" stroke-linecap="round"/>';
      else h += '<path d="M' + (x + gp * gs - 4) + ' ' + (y + 22) + ' L' + (x + gp * gs + ms * 3 + 5) + ' ' + (y + 4) + '" stroke="' + (c || '#c0392b') + '" stroke-width="2.6" stroke-linecap="round"/>';
      k++;
    }
    return h;
  }

  /* ---------- Borító ---------- */
  function hourglass(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      R(-34, -6, 68, 10, wood('#8a5a2a'), ' rx="3"') + R(-34, -136, 68, 10, wood('#8a5a2a'), ' rx="3"') +
      R(-30, -126, 6, 120, wood('#8a5a2a')) + R(24, -126, 6, 120, wood('#8a5a2a')) +
      P('M-20 -126 L20 -126 Q20 -90 4 -68 L4 -64 Q20 -42 20 -6 L-20 -6 Q-20 -42 -4 -64 L-4 -68 Q-20 -90 -20 -126 Z', glassG(), 1.4) +
      P('M-14 -104 L14 -104 Q12 -86 2 -72 L-2 -72 Q-12 -86 -14 -104 Z', K.grad('l', ['#f2d08a', '#d4a64a']), 1) +
      '<path d="M0 -70 V-20" stroke="#d4a64a" stroke-width="1.6" stroke-dasharray="2 2"/>' +
      P('M-19 -7 Q-14 -30 0 -32 Q14 -30 19 -7 Z', K.grad('l', ['#f2d08a', '#d4a64a']), 1) +
      '<path d="M-14 -118 Q-16 -96 -8 -80" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/></g>';
  }
  function ruler(x, y, w, ang) {
    var h = '<g transform="translate(' + x + ' ' + y + ') rotate(' + (ang || 0) + ')">' + R(0, 0, w, 28, K.grad('l', ['#f7e7a8', '#e8c860', '#c9a640']), ' rx="2"');
    for (var i = 0; i <= w - 10; i += 5) h += '<path d="M' + (5 + i) + ' 0 V' + (i % 50 === 0 ? 12 : i % 25 === 0 ? 9 : 5) + '" stroke="#2b2b2b" stroke-width="1"/>';
    for (i = 0; i * 50 <= w - 10; i++) h += K.t(5 + i * 50, 23, String(i), { s: 9, h: false });
    return h + '</g>';
  }
  var cover = K.svg(paper() +
    '<g opacity=".18">' + T(60, 70, '1 2 3', { s: 34, w: 700, h: false }) + T(330, 64, 'XII', { s: 34, w: 700, h: false }) + T(320, 270, '0', { s: 48, w: 700, h: false }) + '</g>' +
    /* abakusz */
    R(18, 96, 140, 112, wood('#7a4a20'), ' rx="6"') + R(28, 106, 120, 92, '#fdf3dc') +
    [0, 1, 2, 3, 4].map(function (r) {
      var y = 118 + r * 18, n = [3, 7, 1, 5, 9][r], b = '';
      for (var i = 0; i < 10; i++) { var xx = i < n ? 40 + i * 9 : 64 + i * 8.6; b += '<ellipse cx="' + xx.toFixed(1) + '" cy="' + y + '" rx="4.4" ry="6" fill="' + K.ball(['#d63a2a', '#3d8fd1', '#e8b030', '#4aa04a', '#9a5ab0'][r]) + '" stroke="#2b2b2b" stroke-width="1"/>'; }
      return '<path d="M28 ' + y + ' H148" stroke="#7a7a7a" stroke-width="1.5"/>' + b;
    }).join('') +
    /* óra */
    C(250, 112, 62, K.grad('r', ['#ffffff', '#f6ecd4', '#d9c79e'], { cx: 0.45, cy: 0.4, r: 0.7 })) + '<circle cx="250" cy="112" r="56" fill="none" stroke="#b8862a" stroke-width="3"/>' +
    ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map(function (t, i) { var a = i * Math.PI / 6 - Math.PI / 2; return T(+(250 + 45 * Math.cos(a)).toFixed(1), +(116 + 45 * Math.sin(a)).toFixed(1), t, { s: 9.5, w: 700, h: false }); }).join('') +
    '<path d="M250 112 L232 96 M250 112 L276 98" stroke="#2b2b2b" stroke-width="3.2" stroke-linecap="round"/>' + C(250, 112, 4, '#2b2b2b') +
    hourglass(352, 222, 0.9) +
    ruler(30, 236, 270, -4),
    'Borító: golyós számoló, római számos óra, homokóra és vonalzó');

  /* ---------- 1. Ujjakon számolás ---------- */
  var hs = 1.15;
  function tip(x0, mirror, lx, ly) { return [x0 + (mirror ? -1 : 1) * lx * hs, 252 + ly * hs]; }
  var LT = [[52, -60], [30, -114], [10, -123], [-11, -117], [-32, -104]];
  var p1 = K.svg(paper() + hand(110, 252, hs) + hand(290, 252, hs, true) +
    LT.map(function (t, i) { var a = tip(110, false, t[0], t[1]), b = tip(290, true, t[0], t[1]); return numDot(a[0].toFixed(1), a[1].toFixed(1), i + 1) + numDot(b[0].toFixed(1), b[1].toFixed(1), i + 6, '#ffe9a8'); }).join('') +
    tally(268, 30, 10) + T(310, 76, 'rovásjel: ötösével', { s: 11, c: '#5a4a3a' }) +
    L(73, 134, 40, 100, 'kisujj', 'middle') +
    L(97, 118, 72, 62, 'gyűrűsujj', 'middle') +
    L(121, 110, 124, 36, 'középsőujj', 'middle') +
    L(144, 121, 192, 60, 'mutatóujj', 'middle') +
    L(170, 183, 200, 278, 'hüvelykujj', 'middle') +
    L(300, 220, 322, 272, 'a másik kézen: 6–10', 'middle'),
    'Két kéz, az ujjakon 1-től 10-ig számozva, mellettük tízes rovásjel');

  /* ---------- 2. Rovásos csontok ---------- */
  function bone(x1, x2, y, a, c) {
    return P('M' + x1 + ' ' + (y - a) + ' L' + x2 + ' ' + (y - a) + ' C' + (x2 + 4) + ' ' + (y - a - 12) + ' ' + (x2 + 22) + ' ' + (y - a - 8) + ' ' + (x2 + 18) + ' ' + y + ' C' + (x2 + 22) + ' ' + (y + a + 8) + ' ' + (x2 + 4) + ' ' + (y + a + 12) + ' ' + x2 + ' ' + (y + a) +
      ' L' + x1 + ' ' + (y + a) + ' C' + (x1 - 4) + ' ' + (y + a + 12) + ' ' + (x1 - 22) + ' ' + (y + a + 8) + ' ' + (x1 - 18) + ' ' + y + ' C' + (x1 - 22) + ' ' + (y - a - 8) + ' ' + (x1 - 4) + ' ' + (y - a - 12) + ' ' + x1 + ' ' + (y - a) + ' Z',
      K.grad('l', [mix(c, 0.35), c, mix(c, -0.25)]));
  }
  function notches(x, y, groups, gap) {
    var h = '', xx = x;
    groups.forEach(function (n) { for (var i = 0; i < n; i++) { h += '<path d="M' + xx + ' ' + (y - 9) + ' l1 13" stroke="#3a2a1a" stroke-width="1.8" stroke-linecap="round"/>'; xx += 4.2; } xx += gap; });
    return h;
  }
  var p2 = K.svg(paper() +
    T(30, 34, 'Lebombo-csont – kb. 43 000 éves', { s: 12.5, w: 700, a: 'start' }) +
    bone(52, 330, 72, 12, '#e9dcbc') + notches(70, 72, [29], 0) +
    T(30, 132, 'Ishango-csont – kb. 20 000 éves', { s: 12.5, w: 700, a: 'start' }) +
    bone(60, 300, 172, 14, '#e2d2ac') + notches(76, 172, [11, 13, 10, 9], 12) +
    P('M318 166 L346 156 L352 172 L344 188 L318 180 Z', K.grad('l', ['#ffffff', '#d9e3ea', '#9fb3c2']), 1.3) + '<path d="M326 166 L344 172 L332 182" fill="none" stroke="#fff" stroke-width="1.4"/>' +
    '<rect x="196" y="222" width="196" height="70" rx="8" fill="#fffdf6" stroke="#2b2b2b" stroke-width="1.2"/>' + T(294, 240, 'ugyanez ma, rovásjellel:', { s: 11, c: '#5a4a3a' }) + tally(212, 254, 29, null, 30, 5) +
    L(160, 63, 160, 104, '29 bevésett rovás', 'middle') +
    L(84, 164, 70, 222, 'csoportokba\nrendezett jelek', 'middle') +
    L(230, 184, 170, 212, 'állati csont', 'end') +
    L(340, 158, 360, 120, 'kvarcdarab\na végén', 'middle') +
    L(336, 66, 372, 40, 'pávián-\ncsont', 'middle'),
    'Két ősi, rovásokkal teli csont és a mai rovásjeles számolás');

  /* ---------- 3. Ősi számírások ---------- */
  function heel(x, y) { return '<path d="M' + (x - 7) + ' ' + (y + 11) + ' L' + (x - 7) + ' ' + (y - 3) + ' Q' + x + ' ' + (y - 14) + ' ' + (x + 7) + ' ' + (y - 3) + ' L' + (x + 7) + ' ' + (y + 11) + '" fill="none" stroke="#2b2b2b" stroke-width="3" stroke-linecap="round"/>'; }
  function stroke1(x, y) { return '<path d="M' + x + ' ' + (y - 11) + ' V' + (y + 11) + '" stroke="#2b2b2b" stroke-width="3" stroke-linecap="round"/>'; }
  function wedge(x, y) { return '<path d="M' + (x - 5) + ' ' + (y - 12) + ' L' + (x + 5) + ' ' + (y - 12) + ' L' + x + ' ' + (y - 4) + ' Z" fill="#2b2b2b"/><path d="M' + x + ' ' + (y - 6) + ' V' + (y + 12) + '" stroke="#2b2b2b" stroke-width="2"/>'; }
  function corner(x, y) { return '<path d="M' + (x + 6) + ' ' + (y - 10) + ' L' + (x - 6) + ' ' + y + ' L' + (x + 6) + ' ' + (y + 10) + '" fill="none" stroke="#2b2b2b" stroke-width="2.2"/><path d="M' + (x - 8) + ' ' + y + ' L' + x + ' ' + (y - 5) + ' L' + x + ' ' + (y + 5) + ' Z" fill="#2b2b2b"/>'; }
  function dot(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#2b2b2b"/>'; }
  function bar(x, y) { return '<rect x="' + (x - 16) + '" y="' + (y - 3) + '" width="32" height="6" rx="3" fill="#2b2b2b"/>'; }
  var rows = [70, 118, 166, 214, 262], cols = [140, 196, 262];
  var p3 = K.svg(paper() +
    '<rect x="6" y="18" width="388" height="270" rx="8" fill="#fffdf6" stroke="#2b2b2b" stroke-width="1.2"/>' +
    '<rect x="6" y="18" width="388" height="28" rx="8" fill="#efe3c4" stroke="#2b2b2b" stroke-width="1.2"/>' +
    T(53, 37, 'Hol? Mikor?', { s: 11.5, w: 700 }) + cols.map(function (x, i) { return T(x, 37, ['1', '10', '23'][i], { s: 13, w: 700 }); }).join('') + T(347, 37, 'Mit jelent?', { s: 11.5, w: 700 }) +
    rows.slice(1).map(function (y) { return '<path d="M6 ' + (y - 24) + ' H394" stroke="#c9b88e" stroke-width="1"/>'; }).join('') +
    '<path d="M100 46 V288 M300 46 V288" stroke="#c9b88e" stroke-width="1"/>' +
    [['Egyiptom', 'i. e. 3000 k.'], ['Mezopotámia', 'i. e. 2000 k.'], ['maják', 'i. sz. 250–900'], ['Róma', 'ókor'], ['ma', 'indiai–arab']].map(function (r, i) { return T(53, rows[i] - 2, r[0], { s: 12, w: 700 }) + T(53, rows[i] + 12, r[1], { s: 10, c: '#5a4a3a' }); }).join('') +
    /* Egyiptom */
    stroke1(140, 70) + heel(196, 70) + heel(240, 70) + heel(256, 70) + stroke1(270, 70) + stroke1(277, 70) + stroke1(284, 70) +
    /* Mezopotámia */
    wedge(140, 118) + corner(196, 118) + corner(240, 118) + corner(254, 118) + wedge(266, 118) + wedge(274, 118) + wedge(282, 118) +
    /* maja */
    dot(140, 166) + bar(196, 160) + bar(196, 172) + dot(262, 152) + '<path d="M248 162 H276" stroke="#c9b88e" stroke-width="1" stroke-dasharray="2 2"/>' + dot(252, 176) + dot(262, 176) + dot(272, 176) +
    /* Róma */
    T(140, 222, 'I', { s: 22, w: 700, c: '#2b2b2b' }) + T(196, 222, 'X', { s: 22, w: 700, c: '#2b2b2b' }) + T(262, 222, 'XXIII', { s: 22, w: 700, c: '#2b2b2b' }) +
    /* ma */
    T(140, 270, '1', { s: 22, w: 700, c: '#2b2b2b' }) + T(196, 270, '10', { s: 22, w: 700, c: '#2b2b2b' }) + T(262, 270, '23', { s: 22, w: 700, c: '#2b2b2b' }) +
    L(203, 62, 308, 64, 'ív: 10', 'start') +
    L(202, 112, 308, 114, 'sarokék: 10', 'start') +
    L(267, 152, 308, 152, 'fent: 1 × 20', 'start') +
    L(277, 176, 308, 180, 'pont 1, vonal 5', 'start') +
    L(292, 214, 308, 214, 'X = 10, I = 1', 'start') +
    L(282, 262, 308, 262, 'helyiérték', 'start'),
    'Táblázat: az 1, a 10 és a 23 egyiptomi, mezopotámiai, maja, római és mai írásmóddal');

  /* ---------- 4. Római számos óra ---------- */
  var RN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  function rp(h, r) { var a = h * Math.PI / 6 - Math.PI / 2; return [+(120 + r * Math.cos(a)).toFixed(1), +(152 + r * Math.sin(a)).toFixed(1)]; }
  var p4 = K.svg(paper() + K.shadow(124, 262, 90, 7, 0.15) +
    C(120, 152, 106, K.grad('r', ['#e7c45a', '#b8862a', '#7a5a1a'], { cx: 0.4, cy: 0.35, r: 0.8 })) +
    C(120, 152, 94, K.grad('r', ['#ffffff', '#fbf4e2', '#e9dcbc'], { cx: 0.45, cy: 0.4, r: 0.7 })) +
    (function () { var h = ''; for (var m = 0; m < 60; m++) { var a = m * Math.PI / 30, r1 = m % 5 ? 88 : 84; h += '<path d="M' + (120 + r1 * Math.cos(a)).toFixed(1) + ' ' + (152 + r1 * Math.sin(a)).toFixed(1) + ' L' + (120 + 92 * Math.cos(a)).toFixed(1) + ' ' + (152 + 92 * Math.sin(a)).toFixed(1) + '" stroke="#2b2b2b" stroke-width="' + (m % 5 ? 1 : 2) + '"/>'; } return h; })() +
    RN.map(function (t, i) { var q = rp(i, 70); return T(q[0], q[1] + 5, t, { s: 14, w: 700, c: '#2b2b2b' }); }).join('') +
    '<path d="M120 152 L' + rp(10.17, 46).join(' ') + '" stroke="#2b2b2b" stroke-width="5.5" stroke-linecap="round"/>' +
    '<path d="M120 152 L' + rp(2, 74).join(' ') + '" stroke="#2b2b2b" stroke-width="3.2" stroke-linecap="round"/>' + C(120, 152, 5, K.ball('#b8862a')) +
    '<rect x="262" y="40" width="132" height="150" rx="8" fill="#fffdf6" stroke="#2b2b2b" stroke-width="1.2"/>' + T(328, 58, 'A római jelek', { s: 12, w: 700 }) +
    [['I', '1'], ['V', '5'], ['X', '10'], ['L', '50'], ['C', '100'], ['D', '500'], ['M', '1000']].map(function (x, i) { return T(296, 78 + i * 16, x[0], { s: 13, w: 700, a: 'end' }) + T(306, 78 + i * 16, '= ' + x[1], { s: 12, a: 'start' }); }).join('') +
    L(rp(0, 70)[0] + 14, rp(0, 70)[1] - 4, 200, 22, 'XII = 10 + 1 + 1', 'start') +
    L(rp(4, 70)[0] + 14, rp(4, 70)[1], 262, 222, 'az órákon a 4\ngyakran IIII', 'start') +
    L(rp(9, 70)[0] - 6, rp(9, 70)[1] + 6, 20, 282, 'IX = 10 − 1', 'start') +
    L(rp(6, 70)[0] + 8, rp(6, 70)[1] + 4, 160, 282, 'VI = 5 + 1', 'start') +
    L(rp(10.17, 30)[0], rp(10.17, 30)[1], 40, 34, 'kismutató', 'middle') +
    L(rp(2, 50)[0], rp(2, 50)[1], 262, 120, 'nagy-\nmutató', 'end'),
    'Római számos óralap és a római számjelek táblázata');

  /* ---------- 5. A nulla és a helyiérték ---------- */
  function cols3(y, digits, title) {
    var h = T(20, y - 70, title, { s: 13, w: 700, a: 'start' });
    [60, 130, 200].forEach(function (x, i) {
      var n = digits[i];
      h += '<path d="M' + x + ' ' + (y - 58) + ' V' + y + '" stroke="#5a5a5a" stroke-width="3"/>';
      for (var k = 0; k < n; k++) h += '<ellipse cx="' + x + '" cy="' + (y - 7 - k * 10) + '" rx="13" ry="5.5" fill="' + K.ball(['#d63a2a', '#3d8fd1', '#4aa04a'][i]) + '" stroke="#2b2b2b" stroke-width="1.1"/>';
      h += R(x - 28, y, 56, 8, wood('#8a5a2a'));
      h += T(x, y + 30, n === null ? '' : String(n), { s: 22, w: 700, c: n === 0 ? '#c0392b' : '#2b2b2b' });
    });
    return h;
  }
  var p5 = K.svg(paper() +
    cols3(110, [2, 0, 5], '205') + cols3(242, [null, 2, 5], '25') +
    [['százasok', 60], ['tízesek', 130], ['egyesek', 200]].map(function (x) { return T(x[1], 292, x[0], { s: 11, c: '#5a4a3a' }); }).join('') +
    '<rect x="246" y="16" width="148" height="272" rx="8" fill="#fffdf6" stroke="#2b2b2b" stroke-width="1.2"/>' + T(320, 34, 'A nulla jelei', { s: 12, w: 700 }) +
    /* babiloni: két ferde ék */
    '<g transform="translate(262 70) rotate(-35)">' + '<path d="M-5 -10 L5 -10 L0 -3 Z" fill="#2b2b2b"/><path d="M0 -4 V10" stroke="#2b2b2b" stroke-width="2"/></g>' +
    '<g transform="translate(274 70) rotate(-35)">' + '<path d="M-5 -10 L5 -10 L0 -3 Z" fill="#2b2b2b"/><path d="M0 -4 V10" stroke="#2b2b2b" stroke-width="2"/></g>' +
    /* maja kagyló */
    P('M252 134 Q268 114 290 128 Q288 146 270 148 Q256 148 252 134 Z', K.grad('l', ['#fffdf6', '#e6dcc4']), 1.4) + '<path d="M258 134 Q270 122 286 130 M261 140 Q271 131 283 138" fill="none" stroke="#2b2b2b" stroke-width="1.2"/>' +
    /* indiai pont */
    '<circle cx="268" cy="196" r="6" fill="#2b2b2b"/>' +
    /* mai 0 */
    T(268, 262, '0', { s: 34, w: 700, c: '#c0392b' }) +
    L(276, 72, 300, 74, 'Mezopotámia:\nhézagjel', 'start') +
    L(288, 134, 300, 136, 'maják:\nkagyló', 'start') +
    L(272, 196, 300, 196, 'India: pont,\nmajd karika', 'start') +
    L(282, 252, 300, 254, 'ma: 0', 'start') +
    L(130, 86, 150, 40, 'üres hely:\nide a 0 kerül', 'middle'),
    'A 205 és a 25 golyós helyiérték-oszlopokkal, mellette a nulla jelei a történelemben');

  /* ---------- 6. Abakusz (soroban) ---------- */
  var RODX = [90, 145, 200, 255, 310], VAL = [0, 2, 0, 2, 6];
  function bead(x, y, c) { return '<path d="M' + (x - 20) + ' ' + y + ' L' + (x - 7) + ' ' + (y - 9) + ' L' + (x + 7) + ' ' + (y - 9) + ' L' + (x + 20) + ' ' + y + ' L' + (x + 7) + ' ' + (y + 9) + ' L' + (x - 7) + ' ' + (y + 9) + ' Z" fill="' + K.grad('l', [mix(c, 0.35), c, mix(c, -0.3)]) + '" stroke="#2b2b2b" stroke-width="1.3"/>'; }
  var p6 = K.svg(paper() +
    R(52, 40, 288, 216, wood('#6a3a1a'), ' rx="8"') + grain(52, 40, 288, 216, '#6a3a1a') + R(64, 52, 264, 192, '#fdf3dc') +
    R(64, 98, 264, 12, wood('#6a3a1a')) +
    RODX.map(function (x, i) {
      var v = VAL[i], up = v >= 5, low = v % 5, h = '<path d="M' + x + ' 52 V244" stroke="#7a7a7a" stroke-width="3"/>';
      h += bead(x, up ? 87 : 63, '#a0522d');
      for (var k = 0; k < 4; k++) { var act = k < low; h += bead(x, act ? 121 + k * 19 : 177 + k * 19 - 0, '#c8783a'); }
      return h + T(x, 280, String(v), { s: 22, w: 700, c: v ? '#c0392b' : '#2b2b2b' });
    }).join('') +
    '<circle cx="200" cy="104" r="2.6" fill="#fff"/><circle cx="310" cy="104" r="2.6" fill="#fff"/>' +
    L(56, 60, 26, 30, 'keret', 'middle') +
    L(328, 104, 368, 60, 'elválasztó\nléc', 'middle') +
    L(326, 87, 368, 128, 'ötös golyó\n(= 5)', 'middle') +
    L(326, 121, 368, 178, 'egyes\ngolyók\n(= 1)', 'middle') +
    L(145, 121, 30, 120, 'a léchez\ntolt golyó\nszámít', 'middle') +
    L(310, 240, 366, 262, 'egyesek', 'middle'),
    'Japán golyós számoló (soroban), rajta a 2026 szám');

  /* ---------- 7. Testrészekkel mérni ---------- */
  var p7 = K.svg(paper() + K.shadow(200, 268, 40, 5, 0.18) +
    /* karok (T-tartás) */
    '<path d="M110 106 H290" stroke="#2b2b2b" stroke-width="15" stroke-linecap="round"/><path d="M110 106 H290" stroke="#4f86c6" stroke-width="12" stroke-linecap="round"/>' +
    '<path d="M240 106 H290 M110 106 H160" stroke="' + SKIN + '" stroke-width="11" stroke-linecap="round"/>' +
    P('M290 100 L304 99 Q310 102 306 106 L296 108 L310 110 Q312 113 306 114 L290 113 Z', SKIN, 1.2) +
    P('M110 100 L96 99 Q90 102 94 106 L104 108 L90 110 Q88 113 94 114 L110 113 Z', SKIN, 1.2) +
    /* törzs, láb */
    P('M184 98 L216 98 L220 170 L180 170 Z', K.body('#4f86c6')) +
    P('M182 170 L198 170 L197 262 L185 262 Z M202 170 L218 170 L215 262 L203 262 Z', K.body('#3d4a66')) +
    P('M183 262 L198 262 L199 268 L176 268 Q176 264 183 262 Z M202 262 L216 262 L224 264 Q224 268 220 268 L201 268 Z', '#3a2a20', 1.2) +
    '<rect x="196" y="86" width="8" height="12" fill="' + SKIN + '" stroke="#2b2b2b" stroke-width="1.2"/>' +
    '<ellipse cx="200" cy="74" rx="13" ry="15" fill="' + K.ball(SKIN, { k: 0.25 }) + '" stroke="#2b2b2b" stroke-width="1.6"/>' + P('M187 72 C186 58 196 56 200 56 C208 56 214 60 213 72 C208 64 196 63 187 72 Z', '#5a3b22', 1.2) +
    /* méretvonalak */
    dimH(90, 310, 132, '#c0392b') + T(318, 152, 'öl ≈ testmagasság', { s: 11, w: 700, c: '#a0281a' }) +
    dimH(240, 310, 88, '#2a7a3a') +
    /* lábfej oldalnézet (bal lent) */
    '<rect x="8" y="196" width="128" height="96" rx="8" fill="#fffdf6" stroke="#2b2b2b" stroke-width="1.2"/>' +
    P('M30 262 Q26 248 36 240 L48 226 Q56 218 64 226 L88 246 Q110 250 116 258 Q118 264 110 266 L36 266 Q30 266 30 262 Z', K.grad('l', [mix(SKIN, 0.2), SKIN, mix(SKIN, -0.15)])) +
    dimH(28, 118, 278, '#6a3d9a') +
    /* kéz kifeszítve (jobb lent) */
    '<rect x="264" y="196" width="130" height="96" rx="8" fill="#fffdf6" stroke="#2b2b2b" stroke-width="1.2"/>' +
    hand(328, 282, 0.62) +
    '<path d="M313 216 L361 245" stroke="#e08a1a" stroke-width="2.2"/><circle cx="313" cy="216" r="3" fill="#e08a1a"/><circle cx="361" cy="245" r="3" fill="#e08a1a"/>' +
    L(120, 132, 70, 162, 'öl: a kitárt karok\nközti távolság', 'middle') +
    L(276, 88, 300, 60, 'könyök (rőf):\nkönyöktől ujjhegyig', 'middle') +
    L(74, 278, 72, 214, 'láb ≈ 30 cm', 'middle') +
    L(337, 230, 330, 188, 'arasz ≈ 20 cm', 'middle') +
    L(358, 250, 300, 282, 'hüvelyk ≈ 2,5 cm', 'end') +
    L(200, 60, 120, 40, 'fej', 'end'),
    'Régi testrész-mértékek: öl, könyök, láb, arasz és hüvelyk');

  /* ---------- 8. A méter születése ---------- */
  var p8 = K.svg(paper() +
    C(120, 162, 110, K.grad('r', ['#9fd0f0', '#3d8fd1', '#1f5f9e'], { cx: 0.4, cy: 0.35, r: 0.8 })) +
    P('M70 92 Q90 70 120 72 Q140 66 150 80 Q160 92 146 104 Q150 120 136 130 Q120 140 112 124 Q96 120 92 108 Q74 110 70 92 Z', K.grad('l', ['#b8d88a', '#7aa84a']), 1.2) +
    P('M104 142 Q126 136 146 146 Q160 166 150 196 Q140 226 124 240 Q116 222 112 200 Q100 178 104 142 Z', K.grad('l', ['#d8c88a', '#a89a4a']), 1.2) +
    '<ellipse cx="120" cy="162" rx="110" ry="22" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="5 4"/>' +
    '<ellipse cx="120" cy="162" rx="110" ry="80" fill="none" stroke="#fff" stroke-width="0.8" opacity=".5"/><ellipse cx="120" cy="162" rx="60" ry="110" fill="none" stroke="#fff" stroke-width="0.8" opacity=".5"/>' +
    '<path d="M120 52 A40 110 0 0 1 160 162" fill="none" stroke="#2b2b2b" stroke-width="5"/><path d="M120 52 A40 110 0 0 1 160 162" fill="none" stroke="#ffd447" stroke-width="3"/>' +
    '<circle cx="120" cy="52" r="5" fill="#fff" stroke="#2b2b2b" stroke-width="1.4"/><circle cx="146" cy="79" r="5" fill="#c0392b" stroke="#fff" stroke-width="1.5"/><circle cx="160" cy="162" r="5" fill="#fff" stroke="#2b2b2b" stroke-width="1.4"/>' +
    /* méter-etalon */
    T(316, 22, 'Az 1889-es méter-etalon', { s: 12, w: 700 }) +
    R(248, 34, 140, 14, metal({ x1: 0, y1: 0, x2: 0, y2: 1 }), ' rx="2"') + '<path d="M258 34 V48 M378 34 V48" stroke="#c0392b" stroke-width="2"/>' + dimH(258, 378, 62, '#c0392b') + T(318, 80, '1 méter', { s: 13, w: 700, c: '#a0281a' }) +
    T(318, 200, 'a rúd keresztmetszete', { s: 10, c: '#5a4a3a' }) +
    '<g transform="translate(318 164)">' + P('M-26 -22 L26 -22 L26 -14 L8 -14 L8 -4 L26 -4 L26 4 L8 4 L8 14 L26 14 L26 22 L-26 22 L-26 14 L-8 14 L-8 4 L-26 4 L-26 -4 L-8 -4 L-8 -14 L-26 -14 Z', K.grad('l', ['#eef1f4', '#9aa3ab'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.4) + '</g>' +
    '<rect x="238" y="214" width="156" height="76" rx="8" fill="#fffdf6" stroke="#2b2b2b" stroke-width="1.2"/>' +
    T(316, 234, 'Ma: amennyit a fény', { s: 11.5 }) + T(316, 250, '1/299 792 458 másodperc', { s: 11.5, w: 700 }) + T(316, 266, 'alatt megtesz', { s: 11.5 }) + T(316, 282, 'légüres térben (1983 óta)', { s: 10.5, c: '#5a4a3a' }) +
    L(120, 52, 70, 26, 'Északi-sark', 'middle') +
    L(146, 79, 200, 50, 'Párizs', 'start') +
    L(160, 162, 214, 150, 'Egyenlítő', 'start') +
    L(156, 120, 216, 124, 'negyed délkör:\n≈ 10 000 km', 'start') +
    L(372, 48, 392, 98, 'platina-irídium\nrúd', 'end'),
    'A Föld negyed délköre az Északi-sarktól Párizson át az Egyenlítőig, mellette a méter-etalon');

  /* ---------- 9. Méter, liter, kilogramm ---------- */
  var W1 = K.grad('l', ['#bfe3f7', '#6ab0e0', '#3a86c0']);
  var p9 = K.svg(paper() + K.shadow(110, 262, 96, 7, 0.18) +
    /* kocka: elöl 30..150, mélység (40,-28) */
    P('M30 132 L70 104 L190 104 L150 132 Z', K.grad('l', ['#e6f4fc', '#b7dcf2']), 1.6) +
    P('M150 132 L190 104 L190 224 L150 252 Z', K.grad('l', ['#7ab8e2', '#3a7ab0'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6) +
    P('M30 132 L150 132 L150 252 L30 252 Z', W1, 1.6) +
    '<path d="M30 146 L150 146 L190 118" fill="none" stroke="#fff" stroke-width="2" opacity=".85"/>' +
    '<path d="M42 160 Q60 150 78 160 T114 160" fill="none" stroke="#e6f4fc" stroke-width="1.5" opacity=".8"/>' +
    T(90, 206, '1 liter', { s: 18, w: 700, c: '#ffffff' }) + T(90, 226, 'víz', { s: 13, w: 700, c: '#ffffff' }) +
    /* kicsi kocka 1 cm */
    P('M214 252 L222 246 L234 246 L226 252 Z', '#e6f4fc', 1) + P('M226 252 L234 246 L234 258 L226 264 Z', '#3a7ab0', 1) + R(214, 252, 12, 12, '#6ab0e0', ' stroke-width="1"') +
    /* mérleg */
    R(290, 266, 60, 10, wood('#7a4a20'), ' rx="2"') + R(316, 128, 8, 138, metal()) +
    '<path d="M256 126 L384 126" stroke="#2b2b2b" stroke-width="6" stroke-linecap="round"/><path d="M256 126 L384 126" stroke="#c9a640" stroke-width="3.4" stroke-linecap="round"/>' +
    P('M320 112 L314 126 L326 126 Z', '#c9a640', 1.2) +
    '<path d="M264 126 L252 186 M264 126 L276 186 M376 126 L364 186 M376 126 L388 186" stroke="#5a5a5a" stroke-width="1.2"/>' +
    '<path d="M242 186 Q264 198 286 186 Z" fill="#c9a640" stroke="#2b2b2b" stroke-width="1.4"/><path d="M354 186 Q376 198 398 186 Z" fill="#c9a640" stroke="#2b2b2b" stroke-width="1.4"/>' +
    P('M255 160 L261 152 L279 152 L273 160 Z', '#e6f4fc', 1) + R(255, 160, 18, 26, '#6ab0e0', ' stroke-width="1"') + P('M273 160 L279 152 L279 178 L273 186 Z', '#3a7ab0', 1) +
    P('M362 186 L366 160 Q376 152 386 160 L390 186 Z', K.grad('l', ['#7a7a7a', '#3a3a3a'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.3) + T(376, 180, '1 kg', { s: 10, w: 700, c: '#ffffff' }) +
    dimH(30, 150, 274, '#c0392b') + T(90, 290, '10 cm = 1 dm', { s: 12, w: 700, c: '#a0281a' }) +
    L(30, 190, 22, 82, '10 cm', 'middle') +
    L(172, 116, 200, 80, '10 cm', 'start') +
    L(90, 132, 110, 60, 'kocka: 1 dm³ = 1 liter', 'middle') +
    L(150, 240, 206, 226, 'tele vízzel\nkb. 1 kg', 'start') +
    L(226, 252, 236, 286, '1 cm³ = 1 ml', 'start') +
    L(320, 112, 320, 64, 'mérleg:\negyensúlyban', 'middle') +
    L(384, 170, 392, 216, 'súly', 'end'),
    'Egy 10 cm élű kocka vízzel tele 1 liter, és kb. 1 kilogramm – a mérleg egyensúlyban van');

  /* ---------- 10. Napóra, vízóra, homokóra ---------- */
  var p10 = K.svg(K.sky('#f9e7b8', '#fdf7ea') + K.sun(36, 34, 14) +
    '<path d="M0 232 H400 V300 H0 Z" fill="' + K.grad('l', ['#d8c38a', '#b8a06a']) + '"/>' + '<path d="M0 232 H400" stroke="#2b2b2b" stroke-width="1.4"/>' +
    /* napóra */
    R(56, 200, 60, 32, K.grad('l', ['#d9d4c8', '#a8a092']), ' rx="2"') +
    '<ellipse cx="86" cy="196" rx="66" ry="20" fill="' + K.grad('l', ['#efe9da', '#c9c2b0']) + '" stroke="#2b2b2b" stroke-width="1.6"/>' +
    (function () { var h = ''; for (var i = 0; i <= 8; i++) { var a = Math.PI + i * Math.PI / 8; h += '<path d="M86 196 L' + (86 + 60 * Math.cos(a)).toFixed(1) + ' ' + (196 + 18 * Math.sin(a)).toFixed(1) + '" stroke="#8a826e" stroke-width="1"/>'; } return h; })() +
    '<path d="M86 196 L126 206 L134 210 L94 202 Z" fill="#5a5448" opacity=".55"/>' +
    P('M86 196 L86 152 L108 196 Z', K.grad('l', ['#d4a64a', '#8a6a2a'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.4) +
    /* vízóra */
    P('M176 92 L240 92 L232 160 L184 160 Z', K.grad('l', ['#d8925a', '#b8642a', '#8a4a1a'], { x1: 0, y1: 0, x2: 1, y2: 0 })) +
    '<path d="M186 110 H230 M188 124 H228 M190 138 H226 M192 152 H224" stroke="#3a1a0a" stroke-width="1.3"/>' +
    '<path d="M178 104 H238" stroke="#6ab0e0" stroke-width="3"/>' +
    '<path d="M208 160 V200" stroke="#3d8fd1" stroke-width="2" stroke-dasharray="3 5"/>' +
    P('M182 200 L234 200 L228 232 L188 232 Z', K.grad('l', ['#d8925a', '#8a4a1a'], { x1: 0, y1: 0, x2: 1, y2: 0 })) + '<path d="M186 214 H230" stroke="#3d8fd1" stroke-width="3"/>' +
    R(170, 160, 76, 8, wood('#8a5a2a')) + R(176, 168, 8, 64, wood('#8a5a2a')) + R(232, 168, 8, 64, wood('#8a5a2a')) +
    /* homokóra */
    hourglass(326, 232, 1.2) +
    L(97, 168, 70, 120, 'árnyékvető\n(gnómon)', 'middle') +
    L(126, 206, 150, 254, 'árnyék', 'middle') +
    L(40, 194, 30, 254, 'órajelek', 'middle') +
    L(186, 116, 140, 80, 'jelek az\nedény falán', 'middle') +
    L(208, 182, 260, 270, 'csöpögő víz', 'middle') +
    L(326, 112, 300, 56, 'felső tartály\nhomokkal', 'middle') +
    L(330, 152, 394, 116, 'szűk\nnyak', 'end') +
    L(310, 216, 360, 270, 'lehullott\nhomok', 'middle'),
    'Napóra árnyékvetővel, csöpögő vízóra és homokóra');

  /* ---------- 11. Ingaóra ---------- */
  function gear(cx, cy, r, n, c) {
    var d = '';
    for (var i = 0; i < n * 2; i++) { var a = i * Math.PI / n, rr = i % 2 ? r : r + 4; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1) + ' '; }
    return P(d + 'Z', K.grad('r', [mix(c, 0.4), c, mix(c, -0.3)]), 1.1) + C(cx, cy, r * 0.3, '#7a5a1a', ' stroke-width="1"');
  }
  var p11 = K.svg(paper() +
    /* szekrény */
    P('M118 290 L118 22 Q118 10 130 10 L270 10 Q282 10 282 22 L282 290 Z', wood('#6a3a1a')) + grain(118, 10, 164, 280, '#6a3a1a') +
    R(132, 126, 136, 156, '#f4ead2') +
    /* számlap */
    C(200, 68, 50, K.grad('r', ['#e7c45a', '#b8862a'], { cx: 0.4, cy: 0.35, r: 0.8 })) + C(200, 68, 43, '#fffdf6') +
    [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (n, i) { var a = i * Math.PI / 6 - Math.PI / 2; return T(+(200 + 34 * Math.cos(a)).toFixed(1), +(72 + 34 * Math.sin(a)).toFixed(1), String(n), { s: 9.5, w: 700, h: false }); }).join('') +
    '<path d="M200 68 L184 56 M200 68 L214 40" stroke="#2b2b2b" stroke-width="2.6" stroke-linecap="round"/>' + C(200, 68, 3, '#2b2b2b') +
    /* szerkezet */
    gear(170, 146, 16, 14, '#d4a64a') + gear(196, 140, 10, 10, '#c9a640') + gear(232, 150, 13, 12, '#d4a64a') +
    gear(200, 170, 12, 15, '#b8862a') +
    P('M184 160 L200 152 L216 160 L212 166 L200 160 L188 166 Z', '#5a5a5a', 1.2) +
    /* inga */
    '<path d="M200 154 L200 246" stroke="#2b2b2b" stroke-width="3.6"/><path d="M200 154 L200 246" stroke="#c9a640" stroke-width="1.8"/>' +
    '<path d="M200 154 L172 242 M200 154 L228 242" stroke="#c9a640" stroke-width="1.4" stroke-dasharray="3 4" opacity=".7"/>' +
    '<ellipse cx="200" cy="256" rx="18" ry="12" fill="' + K.ball('#e7c45a') + '" stroke="#2b2b2b" stroke-width="1.6"/>' +
    '<path d="M168 250 Q200 270 232 250" fill="none" stroke="#c0392b" stroke-width="1.6"/>' + '<path d="M228 247 L233 249 L229 254" fill="none" stroke="#c0392b" stroke-width="1.6"/><path d="M172 247 L167 249 L171 254" fill="none" stroke="#c0392b" stroke-width="1.6"/>' +
    /* hajtósúly */
    '<path d="M250 150 V196" stroke="#5a5a5a" stroke-width="1.5" stroke-dasharray="2 2"/>' + R(242, 196, 16, 46, K.grad('l', ['#e7c45a', '#8a6a2a'], { x1: 0, y1: 0, x2: 1, y2: 0 }), ' rx="3"') +
    L(160, 50, 96, 30, 'számlap', 'end') +
    L(212, 46, 300, 30, 'mutatók', 'start') +
    L(160, 146, 96, 126, 'fogaskerekek', 'end') +
    L(208, 158, 300, 120, 'horgony\n(gátszerkezet)', 'start') +
    L(200, 176, 96, 176, 'gátkerék', 'end') +
    L(200, 220, 96, 226, 'ingarúd', 'end') +
    L(214, 260, 300, 274, 'ingasúly', 'start') +
    L(258, 220, 300, 216, 'hajtósúly', 'start') +
    L(251, 172, 300, 168, 'lánc', 'start'),
    'Egy ingaóra belseje: számlap, fogaskerekek, horgony, gátkerék, inga és hajtósúly');

  S.addFuzet({
    id: 'szamok-meres',
    order: 14,
    title: 'A számok és a mérés története',
    icon: '📏',
    color: '#2f6a5a',
    blurb: 'Ujjakon számolás, rovásbot, római számok, a csodálatos nulla, a méter és az órák története.',
    cover: cover,
    links: [
      { href: '#/szamolas', label: '🧮 Számolás játszva' },
      { href: '#/lecke/mat-alap/meres-geometria', label: '📐 Mérés és geometria – lecke' },
      { href: '#/lecke/fizika/mertekegysegek-mozgas', label: '📏 Mértékegységek – fizika lecke' },
      { href: '#/lecke/informatika/szamrendszerek', label: '🔢 Számrendszerek – informatika lecke' },
      { href: '#/tantargy/matematika', label: '➗ Matematika tantárgy' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Miért éppen tízesével számolunk?',
        text: [
          'Az emberek nagyon régóta az **ujjaikon** számolnak. Két kezünkön **10 ujj** van – ezért lett a legtöbb nép számolásának alapja a tíz. Ha elfogyott a tíz ujj, újrakezdték, és megjegyezték, hány „tízes” volt már.',
          'Ezt hívjuk **tízes számrendszernek**: 10 egyes egy tízes, 10 tízes egy százas, 10 százas egy ezres.',
          'Volt, ahol másképp számoltak: a maják például a **kéz- és lábujjakat** is használták, ezért náluk a **húsz** volt az alap.'
        ],
        art: p1, caption: 'Az ujjakon 1-től 10-ig – és a rovásjel, amivel ötösével csoportosítunk.',
        tudtad: 'A „digitális” szó a latin „digitus” szóból jön, ami ujjat jelent.'
      },
      {
        type: 'kerdes', title: 'Mi az a rovásbot?',
        text: [
          'Mielőtt írni tudtak volna, az emberek **rovásokat** véstek fába vagy csontba: minden állatért, napért vagy tárgyért egy vonalat.',
          'Afrikában találták meg a **Lebombo-csontot**: egy kb. 43 000 éves csontot 29 bevágással. Az **Ishango-csont** kb. 20 000 éves; rajta a bevágások csoportokba vannak rendezve. Sok kutató úgy gondolja, hogy ezek az emberiség legrégebbi „számolóeszközei”.',
          'Ma is így számolunk, ha szavazatokat vagy pontokat jegyzünk: négy vonal, az ötödik áthúzza őket.'
        ],
        art: p2, caption: 'A bevágások egy-egy dolgot jelöltek – nem kellett hozzá számokat írni.',
        tudtad: 'Az Ishango-csontot a Kongói Demokratikus Köztársaságban, Ishango közelében találták meg, ma Brüsszelben őrzik.'
      },
      {
        type: 'abra', title: 'Hogyan írták a számokat régen?',
        art: p3, caption: 'Ugyanaz a három szám öt különböző írásmóddal.',
        text: [
          'Az egyiptomiak külön jelet használtak az 1-re, a 10-re, a 100-ra. A **mezopotámiaiak** ékeket nyomtak agyagtáblába, és **60-asával** számoltak. A **maják** pontokkal és vonalakkal írtak, **húszasával**. A ma használt jeleket **Indiában** találták ki, és **arab** közvetítéssel jutottak Európába.'
        ],
        extra: 'A mezopotámiai 60-as alapú helyiértékes írás nyoma ma is velünk van: 60 másodperc egy perc, 60 perc egy óra, és a kört 360 fokra osztjuk.'
      },
      {
        type: 'kerdes', title: 'Hogyan működnek a római számok?',
        text: [
          'A rómaiak **betűkkel** írták a számokat: I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000. A jeleket általában **összeadjuk**: XII = 10 + 1 + 1 = 12.',
          'Ha egy kisebb jel egy nagyobb **előtt** áll, akkor **kivonjuk**: IV = 5 − 1 = 4, IX = 10 − 1 = 9. A 2026 így néz ki: **MMXXVI**.',
          'Római számokkal nehéz szorozni és osztani, ezért a számoláshoz golyós vagy kavicsos számolótáblát használtak.'
        ],
        art: p4, caption: 'Római számos óra 10 óra 10 perckor.',
        tudtad: 'A régi óralapokon a 4-et gyakran IIII-nek írják, nem IV-nek. Keresd meg a környékeden lévő órákon!'
      },
      {
        type: 'kerdes', title: 'Ki találta ki a nullát?',
        text: [
          'Ha nincs nulla, honnan tudnánk, hogy 25-öt vagy 205-öt írtunk? A nulla először **„üres helyet”** jelölt. A mezopotámiai írnokok erre egy hézagjelet tettek, a maják egy kagylót rajzoltak.',
          'Az indiai **Brahmagupta 628-ban** leírta, hogyan kell **számolni** a nullával – például hogy egy számhoz nullát adva ugyanaz a szám marad. Így lett a nullából igazi szám.',
          'Európába **Fibonacci** olasz matematikus 1202-ben megjelent könyve terjesztette el az indiai–arab számjegyeket, a nullával együtt.'
        ],
        art: p5, caption: 'A 0 jelzi, hogy a tízesek helyén nincs semmi.',
        tudtad: 'A „zéró” és a „cifra” szó is az arab „szifr” szóból ered, ami „üreset” jelent.'
      },
      {
        type: 'tudtad', title: 'Számolós érdekességek',
        art: p6, caption: 'A japán soroban golyói közül csak a középső léchez tolt golyók számítanak: itt a 2026 látható.',
        items: [
          { t: 'Miért **60 perc** egy óra? Mert a mezopotámiaiak 60-asával számoltak, és ezt a görög csillagászok átvették. A kör 360 foka is innen ered.', icon: '🕰️' },
          { t: 'A **golyós számolót** (abakusz) ma is használják: a gyakorlott számolók fejben is „tologatják” a golyókat, és villámgyorsak.', icon: '🧮' },
          { t: 'Egy **hüvelyk** (inch) ma pontosan 2,54 cm – régen viszont nagyjából egy hüvelykujj szélessége volt.', icon: '👍' },
          { t: 'A **googol** egy egyes és utána száz nulla. Erről a számról kapta a nevét egy ismert internetes cég is.', icon: '🔢' }
        ]
      },
      {
        type: 'kerdes', title: 'Mivel mértek, amikor nem volt méter?',
        text: [
          'Régen a **testrészeinkkel** mértünk: **hüvelyk** (az ujj szélessége), **arasz** (a kifeszített kéz), **láb** (a lábfej hossza), **könyök** vagy **rőf** (könyöktől az ujjhegyig), **öl** (a kitárt karok közti távolság).',
          'A baj az volt, hogy mindenkinek más hosszú a keze és a lába! Ezért a városok és országok **saját mintadarabokat** tartottak, és ezek is mind különböztek egymástól.',
          'Magyarországon például a **bécsi öl** és a **bécsi rőf** volt használatban.'
        ],
        art: p7, caption: 'A kitárt karok közti távolság (öl) nagyjából akkora, mint a testmagasság.',
        tudtad: 'A tengerészek ma is ölben mérik néha a víz mélységét, a repülők pedig lábban a magasságot.'
      },
      {
        type: 'kerdes', title: 'Hogyan született a méter?',
        text: [
          'Az 1790-es években francia tudósok olyan mértéket akartak, ami **mindenkié**, és a természetből származik. Úgy döntöttek: legyen egy méter a **Föld negyed délkörének** (az Északi-sarktól az Egyenlítőig) **tízmilliomod** része. Felmérték a Párizson átmenő délkör egy darabját, és elkészítették a méter mintarúdját.',
          'Később elkészült a **nemzetközi méter-etalon** is. **Magyarországon 1874-ben** fogadták el a méterről szóló törvényt, és **1876. január 1-jétől** lett kötelező.',
          'Ma a métert a **fény sebességével** határozzák meg – így bárhol a világon pontosan ugyanakkora.'
        ],
        art: p8, caption: 'A negyed délkör kb. 10 000 km = 10 000 000 m.',
        tudtad: 'A méterrendszer nagy előnye, hogy minden tízesével váltható: 1 km = 1000 m, 1 m = 100 cm, 1 cm = 10 mm.'
      },
      {
        type: 'abra', title: 'Méter, liter, kilogramm',
        art: p9, caption: 'A méterrendszerben a hosszúság, az űrtartalom és a tömeg összefügg.',
        text: [
          'Egy **10 cm** élű kocka térfogata **1 liter**. Ha tele töltjük vízzel, a víz tömege **kb. 1 kilogramm**. Egy 1 cm élű kockába 1 milliliter víz fér, ez kb. 1 gramm.'
        ],
        extra: 'A kilogrammot 1889-től 2019-ig egy Párizs mellett őrzött platina-irídium henger tömege határozta meg. 2019 óta a Planck-állandó rögzített értékére épül, így már nem függ egy tárgytól.'
      },
      {
        type: 'kerdes', title: 'Hogyan mérték az időt órák előtt?',
        text: [
          'A legegyszerűbb óra a **napóra**: egy pálca árnyéka napközben körbevándorol, és megmutatja az időt. Csak napsütésben működik!',
          'A **vízóra** egy edény, amelyből lassan csöpög ki a víz; a falán lévő jelekről leolvasható, mennyi idő telt el. Éjjel is jár.',
          'A **homokórában** a homok a szűk nyakon át pereg le. Rövid idők mérésére ma is használjuk, például fogmosáshoz vagy társasjátékhoz.'
        ],
        art: p10, caption: 'Napóra, vízóra és homokóra – mindegyik valami egyenletes változást figyel.',
        tudtad: 'A napóra árnyéka nálunk, az északi féltekén, ugyanabba az irányba vándorol körbe, amerre a mai órák mutatói járnak.'
      },
      {
        type: 'abra', title: 'Mi van az ingaórában?',
        art: p11, caption: 'Az inga mindig ugyanannyi idő alatt leng ki és vissza – ez adja az óra ütemét.',
        text: [
          'A holland **Christiaan Huygens 1656-ban** építette meg az első **ingaórát**. Az inga minden lengésnél egy fogat enged tovább a **gátkeréken**, a **hajtósúly** pedig lassan húzza a fogaskerekeket. A korábbi órák naponta negyedórát is tévedtek, az ingaóra már sokkal kevesebbet.'
        ],
        extra: 'Ma a másodpercet atomórák adják: 1967 óta egy másodperc a cézium-133 atom egy bizonyos sugárzásának 9 192 631 770 rezgése. A legjobb atomórák évmilliók alatt sem tévednek egy másodpercet.'
      },
      {
        type: 'idovonal', title: 'A számolás és mérés időrendben',
        items: [
          { y: 'kb. 43 000 éve', t: 'A Lebombo-csont 29 rovással' },
          { y: 'kb. 20 000 éve', t: 'Az Ishango-csont csoportosított rovásokkal' },
          { y: 'i. e. 3000 körül', t: 'Egyiptomi hieroglif számjelek' },
          { y: 'i. e. 2000 körül', t: 'Mezopotámiában 60-as alapú helyiértékes számírás' },
          { y: '628', t: 'Brahmagupta leírja a nullával való számolás szabályait' },
          { y: '1202', t: 'Fibonacci könyve elterjeszti Európában az indiai–arab számjegyeket' },
          { y: '1656', t: 'Huygens megépíti az első ingaórát' },
          { y: '1790-es évek', t: 'Franciaországban megszületik a méter' },
          { y: '1876', t: 'Magyarországon kötelező lesz a méterrendszer' },
          { y: '1967', t: 'A másodpercet az atomóra határozza meg' },
          { y: '1983', t: 'A métert a fény sebességével határozzák meg' },
          { y: '2019', t: 'A kilogramm is természeti állandóra épül' }
        ]
      }
    ],
    quiz: [
      { q: 'Melyik számot jelenti a római XIV?', options: ['14', '16', '9', '41'], answer: 0, explain: 'X = 10, IV = 5 − 1 = 4, összesen 14.' },
      { q: 'Körülbelül mekkora a tömege 1 liter (egy 10 cm élű kockányi) tiszta víznek?', options: ['10 gramm', '100 gramm', '1 kilogramm', '10 kilogramm'], answer: 2, explain: 'A méterrendszerben 1 liter víz tömege kb. 1 kg.' },
      { q: 'Melyik évtől lett kötelező a méterrendszer Magyarországon?', options: ['1848', '1876', '1920', '1990'], answer: 1, explain: 'Az 1874-es törvény alapján 1876. január 1-jétől.' },
      { q: 'Melyik indiai matematikus írta le 628-ban, hogyan kell számolni a nullával?', options: ['Brahmagupta', 'Fibonacci', 'Huygens', 'Püthagorasz'], answer: 0, explain: 'Brahmagupta művében szerepelnek először a nullával végzett műveletek szabályai.' },
      { q: 'Mit épített meg Christiaan Huygens 1656-ban?', options: ['Az első homokórát', 'Az első ingaórát', 'Az első napórát', 'Az első atomórát'], answer: 1, explain: 'Az inga egyenletes lengése sokkal pontosabbá tette az órákat.' }
    ],
    stickers: {
      read: { name: 'Homokóra', svg: '<g><rect x="26" y="12" width="48" height="8" rx="2" fill="#8a5a2a" stroke="#2b2b2b" stroke-width="2"/><rect x="26" y="80" width="48" height="8" rx="2" fill="#8a5a2a" stroke="#2b2b2b" stroke-width="2"/><path d="M34 20 L66 20 Q66 42 53 50 Q66 58 66 80 L34 80 Q34 58 47 50 Q34 42 34 20 Z" fill="#dff0fa" stroke="#2b2b2b" stroke-width="2"/><path d="M39 30 L61 30 Q58 42 50 47 Q42 42 39 30 Z" fill="#e0b050"/><path d="M36 79 Q40 64 50 62 Q60 64 64 79 Z" fill="#e0b050"/><path d="M50 50 V62" stroke="#e0b050" stroke-width="2" stroke-dasharray="2 2"/></g>' },
      quiz: { name: 'Golyós számoló', svg: '<g><rect x="14" y="20" width="72" height="60" rx="5" fill="#fdf3dc" stroke="#6a3a1a" stroke-width="5"/><path d="M18 36 H82 M18 50 H82 M18 64 H82" stroke="#7a7a7a" stroke-width="1.5"/><circle cx="26" cy="36" r="5" fill="#d63a2a" stroke="#2b2b2b"/><circle cx="36" cy="36" r="5" fill="#d63a2a" stroke="#2b2b2b"/><circle cx="72" cy="36" r="5" fill="#d63a2a" stroke="#2b2b2b"/><circle cx="26" cy="50" r="5" fill="#3d8fd1" stroke="#2b2b2b"/><circle cx="62" cy="50" r="5" fill="#3d8fd1" stroke="#2b2b2b"/><circle cx="72" cy="50" r="5" fill="#3d8fd1" stroke="#2b2b2b"/><circle cx="26" cy="64" r="5" fill="#e8b030" stroke="#2b2b2b"/><circle cx="36" cy="64" r="5" fill="#e8b030" stroke="#2b2b2b"/><circle cx="46" cy="64" r="5" fill="#e8b030" stroke="#2b2b2b"/><circle cx="72" cy="64" r="5" fill="#e8b030" stroke="#2b2b2b"/></g>' }
    }
  });
})();
