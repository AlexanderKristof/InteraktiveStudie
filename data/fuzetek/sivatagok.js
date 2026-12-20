/* „Miért? Hogyan?” képes füzet – Sivatagok: Szahara, Góbi, Antarktisz (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var SAND = '#e8c07a', DUNE = '#d9a24e', ROCK = '#a8754a', CAM = '#c8955a', CACT = '#5f9a48', SKY1 = '#9fd0ee', SKY2 = '#fdf1d8';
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
  function G(x, y, s, inner, rot, flip) { return '<g transform="translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + ' scale(' + (flip ? -s : s) + ' ' + s + ')" stroke="' + INK + '" stroke-width="' + f1(1.4 / s) + '" stroke-linejoin="round">' + inner + '</g>'; }
  function sandFill(c) { return K.grad('l', [mix(c || SAND, 0.25), c || SAND, mix(c || SAND, -0.12)]); }
  /* homokdűne-sor: y alapvonal, pontok [x, magasság] */
  function dunes(y, pts, c) {
    var d = 'M0 ' + y, i;
    for (i = 0; i < pts.length; i++) d += ' Q' + (pts[i][0] - 30) + ' ' + (y - pts[i][1]) + ' ' + pts[i][0] + ' ' + (y - pts[i][1]) + ' T' + (pts[i][0] + 50) + ' ' + y;
    d += ' L400 ' + y + ' V300 H0 Z';
    return '<path d="' + d + '" fill="' + sandFill(c) + '" stroke="' + INK + '" stroke-width="1.4" stroke-linejoin="round"/><path d="' + d + '" fill="' + K.pat('sand', mix(c || SAND, -0.4), { op: 0.35 }) + '"/>';
  }
  function thermo(x, y, frac, c, txt) {
    var h = 90, top = y - h;
    return R(x - 6, top, 12, h, '#ffffff', 6) + '<rect x="' + (x - 3) + '" y="' + f1(y - 4 - (h - 10) * frac) + '" width="6" height="' + f1((h - 10) * frac + 4) + '" fill="' + c + '"/>' + C(x, y + 6, 10, c) +
      [0.25, 0.5, 0.75].map(function (k) { return '<path d="M' + (x + 6) + ' ' + f1(y - 4 - (h - 10) * k) + ' h5" stroke="' + INK + '" stroke-width="1"/>'; }).join('') +
      (txt ? T(x, top - 8, txt, { s: 15, w: 700, c: mix(c, -0.35) }) : '');
  }
  /* ---- teve (jobbra néz, talppont 0,0; két = baktriai) ---- */
  function camel(x, y, s, flip, two) {
    var c = two ? '#a87a4a' : CAM;
    var hump = two ? 'C-34 -92 -18 -94 -12 -76 C-8 -96 12 -96 14 -72' : 'C-26 -100 6 -102 12 -74';
    return G(x, y, s,
      '<path d="M-30 -50 L-33 -26 L-31 0 H-25 L-26 -26 L-22 -48 Z M-16 -48 L-17 -26 L-14 0 H-8 L-10 -26 L-8 -48 Z" fill="' + mix(c, -0.2) + '"/>' +
      '<path d="M16 -48 L18 -26 L16 0 H22 L24 -26 L24 -48 Z M28 -50 L32 -26 L31 0 H37 L38 -26 L36 -52 Z" fill="' + mix(c, -0.1) + '"/>' +
      '<path d="M-33 0 h9 v2 h-11 Z M-17 0 h10 v2 h-11 Z M15 0 h9 v2 h-10 Z M30 0 h9 v2 h-10 Z" fill="#6a4a2a"/>' +
      '<path d="M-40 -56 C-44 -68 -38 -74 -30 -74 ' + hump + ' C18 -70 24 -66 28 -62 C32 -70 36 -86 42 -96 C48 -104 60 -104 66 -98 L72 -92 C70 -88 64 -86 58 -88 C52 -80 48 -66 42 -54 C36 -44 22 -44 14 -46 C-6 -42 -32 -42 -40 -56 Z" fill="' + K.body(c, { k: 0.25 }) + '"/>' +
      (two ? '<path d="M-30 -74 C-30 -66 -22 -64 -14 -70 M30 -64 C34 -58 40 -58 42 -66" fill="none" stroke="' + mix(c, -0.35) + '" stroke-width="3"/>' : '') +
      '<path d="M-40 -56 C-46 -50 -46 -40 -42 -34" fill="none" stroke-width="2.2"/><path d="M-43 -36 l-2 4 l4 0 Z" fill="' + mix(c, -0.3) + '"/>' +
      '<path d="M54 -102 L50 -108 L58 -104 Z" fill="' + c + '"/><circle cx="60" cy="-98" r="1.8" fill="#1d1d1d" stroke="none"/><path d="M57 -100 l-3 -2 M59 -101 l-2 -3" stroke-width="0.9"/><path d="M70 -94 l-3 1" stroke-width="1"/><path d="M66 -89 q3 1 5 -1" fill="none" stroke-width="1"/>', 0, flip);
  }
  function palm(x, y, s) {
    var g = '<path d="M-4 0 C-2 -30 -6 -60 2 -90 L8 -90 C2 -60 6 -30 6 0 Z" fill="' + K.body('#9a6a3a', { k: 0.3 }) + '"/>' +
      '<path d="M-3 -20 h8 M-3 -38 h8 M-2 -56 h8 M0 -74 h8" stroke-width="1"/>', i;
    var fr = [[-60, -78, -40, -104], [-50, -62, -20, -100], [60, -80, 40, -106], [48, -60, 22, -98], [-10, -126, -6, -110], [20, -124, 14, -110]];
    for (i = 0; i < fr.length; i++) g += '<path d="M5 -92 Q' + fr[i][2] + ' ' + fr[i][3] + ' ' + fr[i][0] + ' ' + fr[i][1] + ' Q' + f1((fr[i][0] + 5) / 2) + ' ' + f1((fr[i][1] - 92) / 2 + 6) + ' 5 -92 Z" fill="' + K.body(i % 2 ? '#4f8a3a' : '#6aa84a', { k: 0.2 }) + '"/>';
    g += '<circle cx="0" cy="-88" r="4" fill="#8a4a2a"/><circle cx="8" cy="-87" r="4" fill="#9a5a2a"/><circle cx="4" cy="-84" r="4" fill="#7a3a1a"/>';
    return G(x, y, s, g);
  }
  function cactus(x, y, s, fl) {
    var c = CACT;
    var g = '<path d="M-10 0 V-96 C-10 -110 10 -110 10 -96 V0 Z" fill="' + K.grad('l', [mix(c, 0.3), c, mix(c, -0.3)], { x1: 0, x2: 1, y2: 0 }) + '"/>' +
      '<path d="M-10 -44 H-24 C-32 -44 -34 -50 -34 -56 V-74 C-34 -82 -24 -82 -24 -74 V-56 H-10 Z" fill="' + K.grad('l', [mix(c, 0.3), mix(c, -0.25)], { x1: 0, x2: 1, y2: 0 }) + '"/>' +
      '<path d="M10 -58 H22 V-82 C22 -90 32 -90 32 -82 V-60 C32 -52 28 -48 22 -48 H10 Z" fill="' + K.grad('l', [mix(c, 0.3), mix(c, -0.25)], { x1: 0, x2: 1, y2: 0 }) + '"/>' +
      '<path d="M-4 -4 V-100 M4 -4 V-100 M-29 -56 V-76 M27 -60 V-84" fill="none" stroke="' + mix(c, -0.4) + '" stroke-width="1.2"/>' +
      '<g stroke="#f4ecd0" stroke-width="1">' + [-90, -76, -62, -48, -34, -20].map(function (yy) { return '<path d="M-10 ' + yy + ' l-4 -2 M10 ' + yy + ' l4 -2 M0 ' + (yy + 6) + ' l0 -4"/>'; }).join('') + '</g>';
    if (fl) g += '<path d="M-6 -104 C-10 -116 -2 -118 0 -110 C2 -118 10 -116 6 -104 Z" fill="#f4f0e0"/><circle cx="0" cy="-106" r="2.4" fill="#f0c040"/>';
    return G(x, y, s, g);
  }
  function fennec(x, y, s, flip) {
    var c = '#e8c890';
    return G(x, y, s, '<path d="M-28 -16 C-46 -18 -52 -8 -46 -2 C-40 -6 -34 -8 -28 -10 Z" fill="' + K.body(c) + '"/><path d="M-46 -2 C-50 -4 -50 -8 -48 -10 L-44 -6 Z" fill="#3a2a1a"/>' +
      '<path d="M-20 -10 V0 h4 V-10 Z M-8 -10 V0 h4 V-10 Z M12 -10 V0 h4 V-10 Z M20 -12 V0 h4 V-12 Z" fill="' + mix(c, -0.1) + '"/>' +
      '<path d="M-28 -14 C-28 -28 10 -30 20 -24 C24 -26 30 -28 34 -28 C40 -26 44 -22 46 -18 C42 -14 36 -14 32 -14 C24 -6 -24 -4 -28 -14 Z" fill="' + K.body(c, { k: 0.25 }) + '"/>' +
      '<path d="M22 -26 C14 -40 12 -56 18 -62 C26 -54 30 -40 30 -28 Z" fill="' + K.body(c) + '"/><path d="M20 -30 C16 -40 16 -50 19 -55 C24 -48 26 -38 26 -30 Z" fill="#f4c8b0" stroke-width=".8"/>' +
      '<path d="M30 -28 C32 -44 38 -58 46 -60 C48 -50 44 -36 36 -26 Z" fill="' + K.body(c) + '"/><path d="M32 -30 C34 -42 38 -52 43 -55 C44 -46 41 -38 36 -30 Z" fill="#f4c8b0" stroke-width=".8"/>' +
      '<circle cx="36" cy="-22" r="1.8" fill="#1d1d1d" stroke="none"/><circle cx="46" cy="-18" r="1.6" fill="#1d1d1d" stroke="none"/>', 0, flip);
  }
  function scorpion(x, y, s, flip) {
    var c = '#c89a3a';
    return G(x, y, s, '<g fill="none" stroke="' + mix(c, -0.45) + '" stroke-width="1.6">' + [-8, -2, 4, 10].map(function (xx) { return '<path d="M' + xx + ' -4 l-6 6 M' + xx + ' -4 l4 7"/>'; }).join('') + '</g>' +
      '<ellipse cx="0" cy="-6" rx="16" ry="6" fill="' + K.body(c) + '"/>' +
      '<path d="M-14 -6 C-24 -6 -30 -14 -30 -24 C-30 -34 -22 -38 -16 -34" fill="none" stroke="' + INK + '" stroke-width="6.5" stroke-linecap="round"/><path d="M-14 -6 C-24 -6 -30 -14 -30 -24 C-30 -34 -22 -38 -16 -34" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M-16 -34 l6 2 l-5 4 Z" fill="#5a3a1a"/>' +
      '<path d="M14 -8 C22 -14 26 -14 30 -12 M14 -4 C22 0 26 2 30 0" fill="none" stroke-width="2"/><ellipse cx="33" cy="-12" rx="5" ry="3" fill="' + c + '"/><ellipse cx="33" cy="0" rx="5" ry="3" fill="' + c + '"/>', 0, flip);
  }
  function jerboa(x, y, s, flip) {
    var c = '#d8b07a';
    return G(x, y, s, '<path d="M-10 -8 C-30 -10 -50 -6 -62 -2" fill="none" stroke-width="2"/><path d="M-62 -2 l-6 -3 l2 6 Z" fill="#ffffff"/>' +
      '<path d="M-2 -4 L-6 0 H8 L6 -4 Z" fill="' + mix(c, -0.15) + '"/>' +
      '<path d="M-14 -10 C-16 -26 4 -30 12 -22 C18 -22 22 -18 22 -14 C18 -12 14 -12 12 -12 C6 -4 -12 -2 -14 -10 Z" fill="' + K.body(c) + '"/>' +
      '<path d="M8 -24 C4 -36 8 -42 12 -38 C14 -34 13 -28 12 -24 Z" fill="' + c + '"/><circle cx="15" cy="-18" r="1.6" fill="#1d1d1d" stroke="none"/><path d="M8 -12 l2 4" stroke-width="1.2"/>', 0, flip);
  }
  function lizard(x, y, s, flip) {
    var c = '#b8a050';
    return G(x, y, s, '<path d="M-20 -2 C-34 -2 -44 2 -56 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M-20 -2 C-34 -2 -44 2 -56 0" fill="none" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M-12 -4 l-6 8 M-12 -4 l-2 -8 M10 -4 l6 8 M10 -4 l4 -8" stroke-width="2"/>' +
      '<path d="M-22 -2 C-20 -10 12 -10 16 -6 C22 -8 30 -6 30 -2 C26 2 20 2 16 0 C10 4 -18 4 -22 -2 Z" fill="' + K.body(c) + '"/><path d="M-22 -2 C-20 -10 12 -10 16 -6 C22 -8 30 -6 30 -2 C26 2 20 2 16 0 C10 4 -18 4 -22 -2 Z" fill="' + K.pat('dots', mix(c, -0.45), { op: 0.6 }) + '" stroke="none"/><circle cx="22" cy="-4" r="1.3" fill="#1d1d1d" stroke="none"/>', 0, flip);
  }
  function penguin(x, y, s) {
    return G(x, y, s, '<path d="M0 -60 C14 -60 18 -40 18 -24 C18 -8 12 0 0 0 C-12 0 -18 -8 -18 -24 C-18 -40 -14 -60 0 -60 Z" fill="' + K.body('#2a3440', { k: 0.2 }) + '"/>' +
      '<path d="M0 -46 C10 -44 12 -30 12 -20 C12 -8 6 -3 0 -3 C-6 -3 -12 -8 -12 -20 C-12 -30 -10 -44 0 -46 Z" fill="#f8f8f4"/><path d="M-8 -48 C-6 -44 6 -44 8 -48" fill="none" stroke="#f0b030" stroke-width="3"/>' +
      '<path d="M2 -56 l10 2 l-9 2 Z" fill="#e8902a"/><circle cx="2" cy="-55" r="1.2" fill="#ffffff" stroke="none"/><path d="M-6 0 l-4 3 h8 Z M6 0 l4 3 h-8 Z" fill="#e8902a"/>');
  }
  function yurt(x, y, s) {
    return G(x, y, s, '<path d="M-40 0 V-30 H40 V0 Z" fill="' + K.body('#f2ece0') + '"/><path d="M-44 -30 L0 -52 L44 -30 Z" fill="' + K.body('#e8e0d0') + '"/>' +
      '<path d="M-40 -14 H40 M-40 -22 H40" stroke="#b8402a" stroke-width="2"/><path d="M-10 0 V-24 H10 V0 Z" fill="' + K.body('#d8502a') + '"/><path d="M-8 -22 h16 M0 -24 v24" stroke-width="1" fill="none"/><path d="M-4 -52 h8 v-5 h-8 Z" fill="#8a6a4a"/>');
  }

  /* ---------- borító ---------- */
  var cover = K.svg(K.sky('#f6c27a', SKY2) + K.sun(318, 70, 30) +
    dunes(190, [[60, 40], [190, 56], [330, 44]], '#e8b46a') +
    '<path d="M-10 300 L0 230 C80 200 150 196 210 214 C270 232 330 214 410 196 L410 300 Z" fill="' + sandFill(DUNE) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M-10 300 L0 230 C80 200 150 196 210 214 C270 232 330 214 410 196 L410 300 Z" fill="' + K.pat('waves', mix(DUNE, -0.4), { op: 0.3, s: 1.4 }) + '" stroke="none"/>' +
    '<ellipse cx="80" cy="246" rx="58" ry="12" fill="' + K.grad('l', ['#7ac0e0', '#3a88b8']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    palm(40, 246, 0.95) + palm(110, 244, 0.8) + palm(140, 250, 0.65) +
    camel(230, 196, 0.42) + camel(268, 200, 0.42) + camel(306, 204, 0.42) + camel(250, 286, 0.9),
    'Borító: homokdűnék a tűző nap alatt, oázis pálmafákkal, tevekaraván a dűne gerincén');

  /* ---------- 1. Mi a sivatag? ---------- */
  function gauge(x, frac, c) {
    var top = 90, h = 150;
    return '<path d="M' + (x - 22) + ' ' + top + ' l-8 -18 h60 l-8 18 Z" fill="' + K.body('#d8dde4') + '" stroke="' + INK + '" stroke-width="1.5"/>' +
      R(x - 22, top, 44, h, K.grad('l', ['#f8fbff', '#dfe8f0'], { x1: 0, x2: 1, y2: 0 }), 3) +
      '<rect x="' + (x - 20) + '" y="' + f1(top + h - h * frac) + '" width="40" height="' + f1(h * frac - 2) + '" fill="' + K.grad('l', [mix(c, 0.3), c]) + '"/>' +
      [0.2, 0.4, 0.6, 0.8].map(function (k) { return '<path d="M' + (x + 10) + ' ' + f1(top + h - h * k) + ' h12" stroke="' + INK + '" stroke-width="1"/>'; }).join('');
  }
  var p1 = K.svg(K.sky(SKY1, '#f4f8fc') +
    '<rect x="200" y="0" width="200" height="300" fill="' + K.grad('l', ['#f8d8a0', SKY2]) + '"/>' +
    '<path d="M0 260 C60 250 140 256 200 252 V300 H0 Z" fill="' + K.grad('l', ['#8ac06a', '#5a9a4a']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    K.tree(30, 262, 1.1) + K.tree(176, 258, 0.9, 'fenyo') + K.cloud(70, 50, 0.7) + '<path d="M50 56 l-4 10 M66 56 l-4 10 M82 56 l-4 10" stroke="#3a88c8" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M200 252 Q260 232 300 250 T400 246 V300 H200 Z" fill="' + sandFill() + '" stroke="' + INK + '" stroke-width="1.4"/>' + K.sun(366, 44, 18) + cactus(372, 266, 0.32) +
    '<path d="M200 0 V300" stroke="' + INK + '" stroke-width="1.2" stroke-dasharray="5 4"/>' +
    gauge(110, 0.6, '#3a88c8') + gauge(290, 0.16, '#3a88c8') +
    T(110, 22, 'Magyarország', { s: 14, w: 700 }) + T(110, 40, 'kb. 600 mm eső/év', { s: 12.5 }) +
    T(290, 22, 'Sivatag', { s: 14, w: 700 }) + T(290, 40, 'kevesebb mint 250 mm/év', { s: 12.5 }) +
    L(130, 160, 176, 132, 'esővíz', 'start') + L(268, 230, 226, 196, 'csak\nkevés víz', 'end'),
    'Két csapadékmérő: Magyarországon kb. 600 mm eső esik egy évben, a sivatagban kevesebb mint 250 mm');

  /* ---------- 2. A nagy sivatagok ---------- */
  var BARS = [['Antarktisz', 14, '#cfe6f4'], ['Szahara', 9.2, DUNE], ['Arab-sivatag', 2.3, SAND], ['Góbi', 1.3, '#c8a878'], ['Kalahári', 0.9, '#d8905a'], ['Magyarország', 0.093, '#8ac06a']];
  var p2 = K.svg(paper('#fbf6ea') +
    T(200, 24, 'A legnagyobb sivatagok területe (millió km²)', { s: 14, w: 700 }) +
    '<path d="M104 40 V262" stroke="' + INK + '" stroke-width="1.5"/>' +
    [0, 2, 4, 6, 8, 10, 12, 14].map(function (v) { var xx = 104 + v * 19.5; return '<path d="M' + xx + ' 262 v5" stroke="' + INK + '" stroke-width="1"/>' + T(xx, 280, String(v), { s: 11 }); }).join('') +
    BARS.map(function (b, i) {
      var yy = 46 + i * 36, w = Math.max(2, b[1] * 19.5);
      return T(98, yy + 18, b[0], { s: 12.5, a: 'end', w: 700 }) +
        R(104, yy + 4, f1(w), 22, K.body(b[2], { k: 0.2, x2: 0, y2: 1 }), 2) +
        (i === 0 ? '<rect x="104" y="' + (yy + 4) + '" width="' + f1(w) + '" height="22" fill="' + K.pat('cross', '#7aa8c8', { op: 0.35 }) + '"/>' : '<rect x="104" y="' + (yy + 4) + '" width="' + f1(w) + '" height="22" fill="' + K.pat('sand', mix(b[2], -0.45), { op: 0.4 }) + '"/>') +
        (i < 5 ? T(104 + w + 6, yy + 19, String(b[1]).replace('.', ','), { s: 12, a: 'start' }) : '');
    }).join('') +
    penguin(372, 74, 0.38) + camel(346, 112, 0.3) +
    T(200, 69, 'hideg sivatag', { s: 12, w: 700, c: '#1f4a6a' }) + T(190, 98, 'legnagyobb forró sivatag', { s: 11.5, w: 700, c: '#4a2a0a' }) +
    L(126, 165, 196, 168, 'hideg telű', 'start') + L(106, 240, 150, 236, 'összehasonlításul:\nkb. 0,09', 'start'),
    'Oszlopdiagram: Antarktisz kb. 14, Szahara kb. 9,2, Arab-sivatag kb. 2,3, Góbi kb. 1,3, Kalahári kb. 0,9 millió négyzetkilométer; Magyarország kb. 0,09');

  /* ---------- 3. Miért száraz? (esőárnyék) ---------- */
  var p3 = K.svg(K.sky('#a8d4ee', '#f8efdc') +
    '<path d="M0 220 H120 L120 300 H0 Z" fill="' + K.grad('l', ['#5aa0d0', '#2f6ea0']) + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M0 220 H120 V300 H0 Z" fill="' + K.pat('waves', '#d8eef8', { op: 0.6 }) + '"/>' +
    '<path d="M110 222 C140 220 150 200 170 170 L210 96 L230 112 L246 90 L290 170 C310 204 330 218 400 222 V300 H110 Z" fill="' + K.grad('l', ['#9a8a6a', '#6a5a4a']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M110 222 C140 220 150 200 170 170 L200 116 C190 160 180 200 150 230 Z" fill="#6aa84a" opacity=".85"/>' +
    '<path d="M210 96 L230 112 L246 90 L254 106 L236 120 L222 110 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M290 170 C310 204 330 218 400 222 V300 H260 Z" fill="' + sandFill() + '" stroke="' + INK + '" stroke-width="1.2"/>' + cactus(350, 236, 0.3) +
    K.cloud(170, 110, 0.9, '#e8eef4') + '<path d="M150 116 l-6 14 M164 116 l-6 14 M178 116 l-6 14 M192 116 l-6 14 M158 136 l-6 14 M172 136 l-6 14" stroke="#2f78c0" stroke-width="2" stroke-linecap="round"/>' +
    arr(20, 170, 110, 150, '#2f78c0', 3) + arr(30, 196, 120, 176, '#2f78c0', 3) +
    arr(262, 70, 330, 140, '#c0602a', 3, '6 4') + arr(300, 60, 370, 130, '#c0602a', 3, '6 4') +
    L(40, 240, 30, 270, 'tenger', 'start') + L(56, 180, 18, 128, 'nedves tengeri szél', 'start') +
    L(150, 140, 110, 84, 'eső a\nhegyoldalon', 'end') + L(238, 160, 238, 196, 'hegység', 'middle') +
    L(330, 112, 386, 88, 'száraz levegő', 'end') + L(360, 250, 380, 276, 'sivatag', 'end'),
    'Esőárnyék: a tenger felől érkező nedves szél a hegy egyik oldalán elveszíti a vizét, a másik oldalra már csak száraz levegő jut, ott sivatag van');

  /* ---------- 4. Homokdűne ---------- */
  var duneD = 'M0 250 C60 248 120 220 180 160 C196 146 214 132 232 126 C246 150 262 200 286 250 Z';
  var p4 = K.svg(K.sky('#a8d4ee', '#fdf0d8') +
    '<path d="M0 250 H400 V300 H0 Z" fill="' + sandFill('#e0b670') + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="' + duneD + '" fill="' + K.grad('l', [mix(DUNE, 0.35), DUNE], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M232 126 C246 150 262 200 286 250 L240 250 C238 200 236 160 232 126 Z" fill="' + mix(DUNE, -0.22) + '" opacity=".75"/>' +
    '<path d="' + duneD + '" fill="' + K.pat('waves', mix(DUNE, -0.4), { op: 0.35 }) + '" stroke="none"/>' +
    '<path d="M286 250 C300 236 322 236 340 250" fill="none" stroke="' + INK + '" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    arr(10, 90, 90, 90, '#2f78c0', 3) + arr(10, 118, 110, 118, '#2f78c0', 3) + arr(20, 146, 120, 146, '#2f78c0', 3) +
    '<g fill="#a8702a" stroke="none">' + [[120, 214], [134, 202], [150, 192], [166, 176], [184, 160], [200, 146], [216, 134]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6"/>'; }).join('') + '</g>' +
    '<path d="M120 214 q7 -12 14 -12 q8 -10 16 -10 q8 -16 16 -16 q9 -16 18 -16 q8 -14 16 -14 q8 -12 16 -12" fill="none" stroke="#a8702a" stroke-width="1.2" stroke-dasharray="3 3"/>' +
    arr(244, 150, 264, 204, '#8a5a2a', 2.4) + arr(256, 140, 278, 196, '#8a5a2a', 2.4) +
    arr(300, 276, 370, 276, '#c0392b', 3) +
    L(30, 90, 30, 60, 'szél', 'middle') + L(232, 126, 214, 80, 'dűnegerinc', 'middle') +
    L(90, 236, 40, 196, 'lankás, szél\nfelőli oldal', 'middle') + L(166, 178, 120, 150, 'ugráló\nhomokszemek', 'end') +
    L(258, 170, 304, 120, 'lecsúszó\nhomok', 'start') + L(262, 214, 318, 200, 'meredek\noldal', 'start') +
    T(335, 266, 'a dűne így vándorol', { s: 12.5, w: 700, c: '#8a2a1a' }),
    'Egy homokdűne keresztmetszete: a szél a lankás oldalon felfelé hajtja a homokszemeket, a gerinc mögött a meredek oldalon lecsúsznak, így a dűne lassan vándorol');

  /* ---------- 5. Háromféle sivatag ---------- */
  function panel(x, inner, name) {
    return '<g>' + '<rect x="' + x + '" y="34" width="122" height="196" rx="8" fill="' + K.grad('l', ['#bfe0f4', SKY2]) + '" stroke="' + INK + '" stroke-width="1.5"/>' + inner + T(x + 61, 252, name, { s: 13.5, w: 700 }) + '</g>';
  }
  var p5 = K.svg(paper('#fbf6ea') +
    panel(8, '<path d="M9 170 L30 150 L44 150 L52 120 L90 118 L98 150 L129 152 V229 H9 Z" fill="' + K.body(ROCK, { k: 0.25 }) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
      '<path d="M52 120 L90 118 L98 150 L44 150 Z" fill="' + mix(ROCK, 0.2) + '" stroke="' + INK + '" stroke-width="1"/><path d="M14 190 H124 M20 210 H118" stroke="' + mix(ROCK, -0.35) + '" stroke-width="1.4"/>', 'kősivatag') +
    panel(139, '<path d="M140 180 H260 V229 H140 Z" fill="' + K.body('#c8a070', { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
      (function () { var g = '', i; for (i = 0; i < 26; i++) { var xx = 146 + (i * 37) % 110, yy = 188 + (i * 13) % 36; g += E(xx, yy, 4 + i % 3, 2.6 + i % 2, ['#8a7a6a', '#a8987a', '#6a5a4a'][i % 3], 1); } return g; })(), 'kavicssivatag') +
    panel(270, '<path d="M271 190 Q300 150 330 176 Q350 130 391 168 V229 H271 Z" fill="' + sandFill(DUNE) + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M271 190 Q300 150 330 176 Q350 130 391 168 V229 H271 Z" fill="' + K.pat('waves', mix(DUNE, -0.4), { op: 0.35 }) + '" stroke="none"/>', 'homoksivatag') +
    L(70, 136, 70, 74, 'sziklás fennsík', 'middle') + L(200, 200, 200, 120, 'kavicsok\nés kövek', 'middle') + L(350, 140, 330, 76, 'homokdűnék', 'middle') +
    T(200, 284, 'A Szahara nagy része kő- és kavicssivatag!', { s: 13, w: 700, c: '#7a3a1a' }),
    'Háromféle sivatag egymás mellett: kősivatag sziklás fennsíkkal, kavicssivatag, homoksivatag dűnékkel');

  /* ---------- 6. Nappal–éjjel ---------- */
  var star = function (x, y, r) { return '<path d="M' + x + ' ' + (y - r) + ' L' + f1(x + r * 0.3) + ' ' + f1(y - r * 0.3) + ' L' + (x + r) + ' ' + y + ' L' + f1(x + r * 0.3) + ' ' + f1(y + r * 0.3) + ' L' + x + ' ' + (y + r) + ' L' + f1(x - r * 0.3) + ' ' + f1(y + r * 0.3) + ' L' + (x - r) + ' ' + y + ' L' + f1(x - r * 0.3) + ' ' + f1(y - r * 0.3) + ' Z" fill="#fff6c0" stroke="none"/>'; };
  var p6 = K.svg('<rect x="0" y="0" width="200" height="300" fill="' + K.grad('l', ['#7cc0ea', '#fde8c0']) + '"/>' +
    '<rect x="200" y="0" width="200" height="300" fill="' + K.grad('l', ['#101a3a', '#3a3a6a']) + '"/>' +
    K.sun(60, 56, 24) + [[240, 40], [290, 70], [360, 30], [330, 110], [250, 120], [380, 90]].map(function (p, i) { return star(p[0], p[1], 3 + i % 3); }).join('') +
    '<path d="M300 40 a18 18 0 1 0 22 22 a14 14 0 1 1 -22 -22 Z" fill="#f4eecc" stroke="#9a9a7a" stroke-width="1"/>' +
    '<path d="M0 230 Q60 210 120 226 T200 222 V300 H0 Z" fill="' + sandFill() + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M200 222 Q260 210 320 226 T400 220 V300 H200 Z" fill="' + K.grad('l', ['#7a6a7a', '#4a4a6a']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    arr(70, 88, 100, 150, '#e8902a', 3) + arr(100, 80, 134, 146, '#e8902a', 3) +
    arr(240, 210, 230, 150, '#c8d8ff', 2.6, '5 4') + arr(280, 206, 290, 146, '#c8d8ff', 2.6, '5 4') + arr(320, 214, 340, 160, '#c8d8ff', 2.6, '5 4') +
    thermo(160, 200, 0.92, '#d8402a', '+40 °C') + thermo(358, 200, 0.18, '#3a78c8', 'kb. 0 °C') +
    L(84, 110, 34, 150, 'erős\nnapsütés', 'middle') + L(30, 250, 40, 276, 'forró homok', 'start') +
    L(300, 160, 252, 176, 'a hő\nelszökik', 'end') +
    T(100, 296, 'NAPPAL', { s: 13, w: 700 }) + T(300, 296, 'ÉJJEL', { s: 13, w: 700, c: '#ffffff' }),
    'A sivatag nappal: tűző nap és forró homok, a hőmérő 40 fok fölött; éjjel: csillagos, felhőtlen ég, a hő elszökik, a hőmérő 0 fok körül');

  /* ---------- 7. Oázis ---------- */
  var p7 = K.svg(K.sky('#a8d4ee', SKY2) +
    '<path d="M0 300 V250 H400 V300 Z" fill="' + K.grad('l', ['#8a7a6a', '#5a4a3a']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M0 250 V206 H400 V250 Z" fill="' + K.grad('l', ['#7ab0d8', '#4a88b8']) + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M0 206 H400 V250 H0 Z" fill="' + K.pat('dots', '#1f5a8a', { op: 0.45 }) + '"/>' +
    '<path d="M0 150 C60 140 100 150 130 170 C150 186 160 200 170 206 L250 206 C262 196 280 176 300 162 C330 146 370 142 400 146 V206 H0 Z" fill="' + sandFill() + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M0 150 C60 140 100 150 130 170 C150 186 160 200 170 206 L250 206 C262 196 280 176 300 162 C330 146 370 142 400 146 V206 H0 Z" fill="' + K.pat('sand', '#8a6a3a', { op: 0.35 }) + '" stroke="none"/>' +
    '<path d="M160 196 C180 206 240 206 262 194 L250 206 H170 Z" fill="' + K.grad('l', ['#7ac0e0', '#3a88b8']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    palm(150, 188, 0.8) + palm(276, 180, 0.85) + palm(305, 164, 0.6) +
    R(40, 120, 40, 28, K.body('#c8946a'), 0) + '<path d="M40 120 h40 v-4 h-40 Z" fill="#a8744a" stroke="' + INK + '" stroke-width="1.2"/><rect x="54" y="132" width="12" height="16" fill="#5a3a2a" stroke="' + INK + '"/>' +
    R(340, 112, 26, 36, K.body('#d8d0c0'), 0) + '<rect x="346" y="112" width="14" height="100" fill="none" stroke="' + INK + '" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    '<path d="M336 112 L353 98 L370 112" fill="none" stroke="' + INK + '" stroke-width="2"/><path d="M353 98 V124" stroke="' + INK + '" stroke-width="1"/>' + R(348, 124, 10, 8, '#8a6a4a', 0, 1) +
    camel(110, 168, 0.32) +
    L(150, 100, 180, 60, 'datolyapálma', 'start') + L(220, 202, 236, 240, 'tó: itt bukkan elő\na víz', 'start') +
    L(60, 228, 24, 236, 'víztartó réteg', 'start') + L(80, 270, 26, 284, 'vízzáró kőzet', 'start') +
    L(356, 176, 380, 236, 'kút', 'middle') + L(60, 120, 60, 90, 'vályogház', 'middle'),
    'Egy oázis keresztmetszete: a homok alatt víztartó kőzetréteg van, ahol a felszín mélyebbre ér, ott tó keletkezik; körülötte datolyapálmák, vályogház és kút');

  /* ---------- 8. A teve ---------- */
  var p8 = K.svg(K.sky('#b8dcf0', SKY2) + dunes(244, [[80, 20], [300, 26]]) +
    K.shadow(200, 252, 90, 8) + camel(196, 250, 1.8) +
    L(178, 92, 120, 46, 'púp: zsírtartalék', 'end') +
    L(302, 72, 340, 30, 'hosszú, dupla\nszempilla', 'middle') +
    L(322, 82, 356, 118, 'bezárható\norrlyuk', 'middle') +
    L(156, 252, 60, 286, 'széles, párnás talp', 'start') +
    L(240, 140, 300, 196, 'vastag bunda:\nhőtől is véd', 'start') +
    L(140, 200, 12, 170, 'hosszú lábak', 'start'),
    'Felcímkézett egypúpú teve: zsírt tároló púp, hosszú szempilla, bezárható orrlyuk, széles párnás talp, vastag bunda, hosszú láb');

  /* ---------- 9. Sivatagi állatok ---------- */
  var p9 = K.svg(K.sky('#f4c890', SKY2) +
    '<path d="M0 200 Q100 186 200 198 T400 194 V300 H0 Z" fill="' + sandFill() + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M0 200 Q100 186 200 198 T400 194 V300 H0 Z" fill="' + K.pat('sand', '#8a6a3a', { op: 0.35 }) + '" stroke="none"/>' +
    '<path d="M262 198 C266 230 300 250 330 252 C350 252 360 244 354 236 C330 236 300 230 290 198 Z" fill="#7a5a3a" stroke="' + INK + '" stroke-width="1.2"/>' +
    jerboa(330, 248, 0.9, true) +
    fennec(110, 198, 1.5) + scorpion(250, 280, 1.1) + lizard(330, 190, 1.0) + K.sun(350, 50, 20) +
    L(170, 120, 200, 70, 'nagy fül: hőt ad le', 'start') + L(80, 180, 60, 250, 'sivatagi róka\n(fenek)', 'middle') +
    L(232, 268, 160, 266, 'skorpió', 'end') + L(330, 180, 300, 140, 'gyík', 'middle') +
    L(312, 242, 380, 286, 'ugróegér a\nhűvös üregben', 'end'),
    'Sivatagi állatok: nagy fülű sivatagi róka, skorpió, gyík a napon, ugróegér a föld alatti üregében');

  /* ---------- 10. A kaktusz ---------- */
  var p10 = K.svg(K.sky('#a8d4ee', SKY2) +
    '<path d="M0 230 Q200 220 400 230 V300 H0 Z" fill="' + sandFill() + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<g fill="none" stroke="#8a5a2a" stroke-width="2.4" stroke-linecap="round"><path d="M200 230 C170 240 120 244 60 250 M200 230 C230 242 290 246 350 248 M200 232 C186 252 150 262 110 268 M200 232 C220 254 260 262 300 266 M200 232 V262"/></g>' +
    cactus(200, 232, 1.7, true) + cactus(56, 232, 0.5) + cactus(356, 234, 0.6) +
    L(200, 50, 260, 24, 'virág', 'start') +
    L(188, 104, 110, 70, 'tüske = átalakult\nlevél', 'end') +
    L(204, 150, 290, 110, 'vastag szár:\nitt tárolja a vizet', 'start') +
    L(193, 180, 120, 160, 'viaszos bőr', 'end') +
    L(208, 210, 290, 190, 'redők: a szár\nmeg tud dagadni', 'start') +
    L(120, 244, 60, 284, 'sekély, széles gyökerek', 'start'),
    'Felcímkézett kaktusz: virág, tüske, vastag víztároló szár, viaszos bőr, redők, sekélyen szétterülő gyökerek');

  /* ---------- 11. Góbi ---------- */
  var p11 = K.svg(K.sky('#c8dcec', '#f4f0e8') +
    '<path d="M0 150 L60 110 L100 130 L150 96 L210 140 L270 104 L330 136 L400 112 V200 H0 Z" fill="' + K.grad('l', ['#9a9aaa', '#6a6a7a']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M60 110 L72 118 L84 114 L100 130 L80 124 Z M150 96 L166 108 L180 104 L210 140 L170 116 Z M270 104 L286 114 L300 112 L330 136 L292 122 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1"/>' +
    dunes(214, [[80, 30], [240, 22], [360, 34]], '#d8b880') +
    '<path d="M50 184 Q80 180 110 186 Q90 192 60 190 Z M210 192 Q240 188 270 194 Q250 198 220 198 Z M330 180 Q360 176 390 182 Q370 188 340 186 Z" fill="#ffffff" stroke="#8a9aaa" stroke-width="1"/>' +
    yurt(90, 262, 1.1) + camel(270, 270, 1.15, false, true) + thermo(370, 250, 0.1, '#3a78c8', '−40 °C') +
    '<path d="M140 30 l3 6 M146 50 l-3 6 M30 40 l3 6 M240 46 l3 6 M330 26 l3 6" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>' +
    L(90, 220, 40, 190, 'jurta', 'end') + L(258, 140, 230, 64, 'baktriai teve\n(két púp)', 'middle') +
    L(240, 194, 196, 164, 'hó a dűnéken', 'end') + L(150, 100, 120, 64, 'hegyek', 'middle'),
    'A Góbi télen: havas dűnék és hegyek, jurta, kétpúpú baktriai teve, a hőmérő mínusz 40 fokot mutat');

  /* ---------- 12. Antarktisz ---------- */
  var p12 = K.svg(K.sky('#9cc8e8', '#eef6fb') +
    '<path d="M0 170 L40 120 L70 140 L120 90 L170 150 L220 128 L260 160 L400 150 V300 H0 Z" fill="' + K.grad('l', ['#ffffff', '#d8e8f4']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M40 120 L54 140 L70 140 M120 90 L130 130 L170 150 M220 128 L230 150" fill="none" stroke="#9ab8d0" stroke-width="1.4"/>' +
    '<path d="M0 230 C100 220 200 236 400 226 V300 H0 Z" fill="' + K.grad('l', ['#eef6fb', '#c8dcec']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 230 C100 220 200 236 400 226" fill="none" stroke="#9ab8d0" stroke-width="1" stroke-dasharray="6 6"/>' +
    R(286, 118, 70, 30, K.body('#d8502a'), 2) + R(300, 126, 12, 10, '#bfe0f4', 0, 1) + R(324, 126, 12, 10, '#bfe0f4', 0, 1) + '<path d="M286 148 v10 M356 148 v10 M300 148 v10 M342 148 v10" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M370 118 V80" stroke="' + INK + '" stroke-width="1.5"/><path d="M370 80 l16 5 l-16 5 Z" fill="#3a78c8" stroke="' + INK + '" stroke-width="1"/>' +
    penguin(90, 266, 1.1) + penguin(130, 270, 0.9) + penguin(170, 262, 0.55) +
    '<path d="M240 40 l3 6 M210 60 l3 6 M250 70 l3 6" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>' +
    L(104, 218, 150, 196, 'császárpingvinek', 'start') + L(320, 120, 300, 70, 'kutatóállomás', 'middle') +
    L(300, 196, 280, 276, 'vastag jégtakaró', 'start') + L(246, 60, 180, 40, 'csak kevés hó esik', 'end'),
    'Az Antarktisz: vastag jégtakaró, havas hegyek, császárpingvinek és egy piros kutatóállomás; kevés hó esik');

  /* ---------- 13. Zöld Szahara ---------- */
  function giraffeGlyph(x, y, s) {
    return G(x, y, s, '<g fill="none" stroke="#7a2a1a" stroke-width="3" stroke-linecap="round"><path d="M-14 0 V-20 M-6 0 V-20 M10 0 V-22 M16 0 V-22 M-16 -20 C-10 -26 12 -28 18 -22 L24 -54 L32 -56"/><path d="M-16 -20 l-6 8"/></g><g fill="#7a2a1a" stroke="none"><circle cx="-4" cy="-23" r="2"/><circle cx="6" cy="-24" r="2"/><circle cx="21" cy="-36" r="1.6"/></g>');
  }
  function cowGlyph(x, y, s) {
    return G(x, y, s, '<g fill="none" stroke="#7a2a1a" stroke-width="3" stroke-linecap="round"><path d="M-16 0 V-12 M-8 0 V-12 M8 0 V-12 M14 0 V-12 M-18 -12 C-18 -22 16 -24 18 -14 L26 -20 M18 -14 V-10"/><path d="M24 -20 C20 -30 30 -32 34 -26 M26 -22 C30 -30 38 -28 38 -22"/></g>');
  }
  var p13 = K.svg(K.sky('#f4c890', SKY2) +
    '<path d="M0 250 Q200 240 400 250 V300 H0 Z" fill="' + sandFill() + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M40 250 L50 120 C60 90 120 80 200 84 C280 86 340 96 352 130 L360 250 Z" fill="' + K.body('#b8805a', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M40 250 L50 120 C60 90 120 80 200 84 C280 86 340 96 352 130 L360 250 Z" fill="' + K.pat('hatch', '#7a4a2a', { op: 0.18 }) + '" stroke="none"/>' +
    giraffeGlyph(110, 190, 1.4) + cowGlyph(220, 200, 1.3) + cowGlyph(290, 216, 1.0) +
    G(200, 150, 1, '<g fill="none" stroke="#7a2a1a" stroke-width="2.6" stroke-linecap="round"><circle cx="0" cy="-10" r="4"/><path d="M0 -6 V8 M0 8 l-5 9 M0 8 l5 9 M0 0 l-8 -4 M0 0 l10 -6 L14 -18"/></g>') +
    cactus(380, 254, 0.25) +
    L(130, 140, 90, 50, 'zsiráf', 'middle') + L(232, 186, 270, 50, 'szarvasmarha', 'middle') +
    L(208, 132, 190, 30, 'pásztor', 'middle') + L(320, 160, 388, 110, 'vörös\nfestett\nszikla', 'end'),
    'Ősi sziklarajz a Szaharában: zsiráf, szarvasmarhák és egy pásztor – ezek az állatok akkor éltek itt, amikor a Szahara még zöld volt');

  /* ---------- 14. Délibáb ---------- */
  var p14 = K.svg(K.sky('#a8d4ee', '#fde8c0') +
    '<path d="M0 170 H400 V300 H0 Z" fill="' + sandFill() + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M60 176 C140 170 260 170 340 176 C260 188 140 188 60 176 Z" fill="' + K.grad('l', ['#a8d8f0', '#e8f4fb']) + '" stroke="#7ab0d0" stroke-width="1" opacity=".9"/>' +
    palm(200, 168, 0.55) + '<g transform="translate(0 344) scale(1 -1)" opacity=".45">' + palm(200, 168, 0.55) + '</g>' +
    camel(80, 260, 0.6) +
    '<path d="M100 160 c6 -4 12 4 18 0 s12 4 18 0 M260 156 c6 -4 12 4 18 0 s12 4 18 0" fill="none" stroke="#e8902a" stroke-width="1.6"/>' +
    L(206, 120, 280, 80, 'a valódi pálma', 'start') + L(206, 206, 250, 250, 'délibáb: fejjel lefelé\nlátszó tükörkép', 'start') +
    L(120, 176, 60, 132, 'csillogó „víz”', 'middle'),
    'Délibáb a sivatagban: a forró homok fölött a pálma fejjel lefelé álló tükörképe látszik, mintha víz csillogna');

  S.addFuzet({
    id: 'sivatagok',
    order: 33,
    title: 'Sivatagok',
    icon: '🏜️',
    color: '#a8642a',
    blurb: 'Miért száraz a sivatag, hogyan vándorol a homokdűne, mit tárol a teve púpja, és miért sivatag a jeges Antarktisz is?',
    cover: cover,
    links: [
      { href: '#/lecke/foldrajz/legkor', label: '☁️ A légkör – földrajz lecke' },
      { href: '#/felfedezo/fold', label: '🌍 A Föld – modell' },
      { href: '#/fuzetek/tel-sarkvidekek', label: '❄️ Füzet: A tél és a sarkvidékek' },
      { href: '#/fuzetek/allatok', label: '🐾 Füzet: Állatok' },
      { href: '#/fuzetek/novenyek', label: '🌱 Füzet: Növények' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Mi az a sivatag?',
        text: [
          'A **sivatag** olyan vidék, ahol nagyon **kevés eső** esik: egy év alatt kevesebb mint **250 milliméter**. Magyarországon ennek nagyjából a két-háromszorosa hullik.',
          'Sokan forró homokra gondolnak, de a sivatag nem mindig forró! Az számít, hogy **száraz**. Ezért van **hideg sivatag** is.',
          'A Föld szárazföldjeinek kb. **egyharmada** sivatag vagy félsivatag.'
        ],
        art: p1, caption: 'Mennyi eső esik egy év alatt?',
        tudtad: 'A 250 mm eső azt jelenti, hogy ha egész évben egy edényben gyűjtenénk, a víz **25 centi** magasan állna benne.'
      },
      {
        type: 'abra', title: 'A legnagyobb sivatagok',
        art: p2, caption: 'Mekkorák a sivatagok? (kerekített adatok)',
        text: [
          'A Föld **legnagyobb sivataga** a jéggel borított **Antarktisz**. A legnagyobb **forró** sivatag az afrikai **Szahara**: kb. **9 millió km²**, majdnem akkora, mint az Egyesült Államok.',
          'Magyarország kb. **százszor** férne bele a Szaharába! Ázsiában van a hideg telű **Góbi**, Afrika déli részén a **Kalahári**.'
        ]
      },
      {
        type: 'kerdes', title: 'Miért nem esik ott eső?',
        text: [
          'Az eső a felhőkből hullik, a felhők pedig párából lesznek, amely főleg a **tengerek** fölött kerül a levegőbe. Sok sivatag **messze** van a tengertől, oda alig jut nedves levegő.',
          'Máshol egy **hegység** állja útját a felhőknek: a hegy egyik oldalán esik az eső, a másikra már csak **száraz levegő** jut. Ezt hívjuk **esőárnyéknak**.',
          'A Szahara fölött sokszor **leszálló**, száraz levegő van, ezért ott ritkán képződik felhő.'
        ],
        art: p3, caption: 'Az esőárnyék.',
        tudtad: 'A dél-amerikai **Atacama-sivatag** a Föld egyik legszárazabb helye: egyes részein évekig sem esik eső.'
      },
      {
        type: 'abra', title: 'Hogyan vándorol a homokdűne?',
        art: p4, caption: 'Egy homokdűne keresztmetszete.',
        text: [
          'A **szél** a homokszemeket a dűne **lankás** oldalán felfelé görgeti és ugráltatja. A gerincen átbukva a szemek a túlsó, **meredek** oldalon lecsúsznak.',
          'Így a dűne homokja lassan **átvándorol** a gerincen, és az egész dűne a széllel együtt előrébb kúszik.'
        ],
        tudtad: 'A homokdűnék akár **több száz méter** magasak is lehetnek – magasabbak a legtöbb toronyháznál.'
      },
      {
        type: 'kerdes', title: 'Csak homok van a sivatagban?',
        text: [
          'Dehogy! A sivatag háromféle lehet: **kősivatag** (csupasz sziklás fennsík), **kavicssivatag** (kövekkel, kavicsokkal borított síkság) és **homoksivatag**, ahol dűnék emelkednek.',
          'A homokdűnék tengere a Szaharának is csak a **kisebb** részét borítja. A nagyobb rész kő és kavics.',
          'A kövek a nagy hőség és hideg váltakozása miatt **repedeznek**, a szél pedig koptatja őket. Így lesz a kőből lassan kavics és homok.'
        ],
        art: p5, caption: 'Háromféle sivatag.',
        tudtad: 'A Szahara egyes részein a szél kőből **különös alakú sziklákat** csiszol, amelyek gombára vagy hajóra hasonlítanak.'
      },
      {
        type: 'kerdes', title: 'Miért fázunk éjjel a sivatagban?',
        text: [
          'Nappal a felhőtlen égből tűz a nap, és a homok, a kő gyorsan **felforrósodik**. Nyáron a levegő **40 °C** fölé is melegedhet.',
          'Éjjel viszont nincs **felhő-takaró**, és a száraz levegő sem tartja meg a meleget. A nappali hő **elszökik** az égbe, ezért nagyon lehűl a táj.',
          'Télen a Szaharában éjjel akár **fagyhat** is. A sivatagi utazó ezért meleg takarót is visz!'
        ],
        art: p6, caption: 'Nappal és éjjel a sivatagban.',
        tudtad: 'Nálunk a felhős éjszaka sokszor **melegebb**, mint a derült: a felhők úgy tartják a meleget, mint egy paplan.'
      },
      {
        type: 'kerdes', title: 'Mi az az oázis?',
        text: [
          'Az **oázis** zöld folt a sivatag közepén. Ott a föld alatti **víz** felszínre bukkan, vagy kúttal könnyen elérhető.',
          'Az oázisban **datolyapálmák** nőnek, kertek, falvak vannak. A sivatagi utak régen oázistól oázisig vezettek.',
          'A **karavánok**, vagyis a tevékkel utazó kereskedők itt pihentek meg, és itt töltötték fel a vizes tömlőiket.'
        ],
        art: p7, caption: 'Egy oázis keresztmetszete.',
        tudtad: 'A **datolya** a datolyapálma édes termése. Szárítva sokáig eláll, ezért régen fontos útravaló volt.'
      },
      {
        type: 'abra', title: 'A teve, a sivatag hajója',
        art: p8, caption: 'Az egypúpú teve (dromedár).',
        text: [
          'A teve **púpjában nem víz** van, hanem **zsír**: ebből él, ha nincs mit ennie. Ha sokáig koplal, a púpja összeesik.',
          'A teve sokáig kibírja víz nélkül, és ha inni talál, egyszerre **akár 100 litert** is megiszik. Hosszú szempillái és bezárható orrlyuka védi a homokvihartól, széles talpa nem süpped a homokba.'
        ],
        tudtad: 'Az afrikai és arab **egypúpú teve** neve **dromedár**. Ázsiában él a **kétpúpú**, baktriai teve.'
      },
      {
        type: 'kerdes', title: 'Kik élnek még a sivatagban?',
        text: [
          'A sivatagi állatok **trükköket** ismernek a hőség ellen. A **sivatagi róka**, a fenek hatalmas fülein át **hőt ad le**, így hűti magát.',
          'Sok állat nappal a **föld alatti üregében** pihen, ahol hűvösebb van, és csak **éjjel** indul élelemért. Ilyen az **ugróegér** is, amely hosszú hátsó lábain ugrál, mint egy kis kenguru.',
          'A **skorpiók** és a **gyíkok** kövek alá bújnak a déli forróság elől.'
        ],
        art: p9, caption: 'Sivatagi állatok.',
        tudtad: 'Sok sivatagi állat alig iszik: a vizet nagyrészt a **táplálékából** nyeri.'
      },
      {
        type: 'kerdes', title: 'Hogyan él meg a kaktusz?',
        text: [
          'A **kaktusz** vastag, húsos szárában **vizet tárol**. Ha esik, a redős szára megdagad, mint egy harmonika.',
          'Levelei **tüskévé** alakultak: így kevesebb vizet párologtat, és az állatok sem eszik meg. Viaszos bőre is védi a kiszáradástól.',
          'Gyökerei **sekélyen**, de széles körben terülnek szét, így a ritka eső vizét gyorsan felszívják.'
        ],
        art: p10, caption: 'Egy oszlopkaktusz felépítése.',
        tudtad: 'A kaktuszok szinte mind **Amerikából** származnak. A Szaharában eredetileg nem nőttek kaktuszok!'
      },
      {
        type: 'kerdes', title: 'Miért fagyos a Góbi?',
        text: [
          'A **Góbi** Ázsiában, **Mongólia** és **Kína** területén terül el. Messze van a tengertől, és magasan fekszik, ezért nagyon **száraz**.',
          'Nyáron itt is nagy a hőség, de télen a hőmérséklet akár **−40 °C**-ig is lehűlhet, és a dűnéket hó lepi be.',
          'Itt él a **kétpúpú teve**, amelynek télen vastag, gyapjas bundája nő. A pásztorok kerek, nemezzel borított sátrakban, **jurtákban** laknak.'
        ],
        art: p11, caption: 'A Góbi télen.',
        tudtad: 'A Góbiban sok **dinoszaurusz**-maradványt, sőt fészekben fekvő **dinoszaurusztojásokat** is találtak.'
      },
      {
        type: 'kerdes', title: 'Sivatag az Antarktisz is?',
        text: [
          'Igen! Az **Antarktisz** jég borította földrész a Déli-sark körül. Bár mindent hó és jég takar, a belsejében alig esik csapadék, ezért **sivatag**.',
          'A ritkán hulló hó viszont a nagy hidegben **nem olvad el**. Évezredek alatt rétegről rétegre vastag **jégtakaróvá** halmozódott.',
          'Ezért a **hideg sivatagok** közé tartozik. Kb. **14 millió km²**-ével ez a Föld legnagyobb sivataga.'
        ],
        art: p12, caption: 'Az Antarktisz, a hideg sivatag.',
        tudtad: 'A Földön mért leghidegebb levegő **−89,2 °C** volt, az antarktiszi Vosztok kutatóállomáson.'
      },
      {
        type: 'kerdes', title: 'Volt zöld a Szahara?',
        text: [
          'Igen! Kb. **10 000–5000 éve** a Szahara jóval **csapadékosabb** volt: füves puszták, tavak és folyók voltak ott, ahol ma dűnék vannak.',
          'Az ott élő emberek **sziklarajzokon** örökítették meg a világukat: zsiráfokat, elefántokat és **szarvasmarha**-csordákat festettek a sziklákra.',
          'Lassan változott az éghajlat, az eső elmaradt, és a Szahara **kiszáradt**.'
        ],
        art: p13, caption: 'Ősi sziklarajz a Szaharában.',
        tudtad: 'A homok alatt ma is **régi tómedrek** nyomai rejtőznek, bennük halcsontokkal és kagylóhéjakkal.'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🌴', t: 'A **délibáb** a forró talaj fölötti levegő játéka: a távoli tárgyak fejjel lefelé is látszanak, mintha víz csillogna előttük. Nálunk a Hortobágyon is látni.' },
          { icon: '🎵', t: 'Egyes homokdűnék **„énekelnek”**: ha a homok lecsúszik a meredek oldalukon, mély, zúgó hangot adnak.' },
          { icon: '🐫', t: 'A tevének **harmadik szemhéja** is van: ez vékony és áttetsző, ezért homokviharban is lát valamennyit, miközben a szeme védve van.' },
          { icon: '❄️', t: 'A Föld legnagyobb sivataga **jeges**: az Antarktisz. Sok összesítés szerint a második helyen is egy hideg sivatag áll: az **Északi-sarkvidék**.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Mi tesz egy vidéket sivataggá?', options: ['Az, hogy mindig nagyon forró ott a levegő', 'Az, hogy kevés csapadék hullik', 'Az, hogy mindenhol homok borítja', 'Az, hogy nincsenek rajta magas hegyek'], answer: 1, explain: 'A sivatagban egy év alatt kevesebb mint 250 mm csapadék hullik. Lehet forró vagy hideg, homokos vagy köves.' },
      { q: 'Mi van a teve púpjában?', options: ['Ivóvíz egy nagy tömlőben', 'Homok és apró kavics', 'Levegő, hogy könnyebb legyen', 'Zsír, tartalék tápláléknak'], answer: 3, explain: 'A púpban zsír van: ebből él a teve, ha nincs mit ennie.' },
      { q: 'Melyik a Föld legnagyobb sivataga?', options: ['Az Antarktisz', 'A Szahara Afrikában', 'A Góbi Ázsiában', 'A Kalahári Afrikában'], answer: 0, explain: 'Az Antarktisz kb. 14 millió km²-es hideg sivatag; a Szahara a legnagyobb forró sivatag.' },
      { q: 'Miért hűl le nagyon a sivatag éjjel?', options: ['Mert éjjel mindig hideg tengeri szél fúj', 'Mert a homok éjszakára jéggé fagy', 'Nincs felhő, ami megtartaná a meleget', 'Mert éjszaka a Hold hideg fényt sugároz'], answer: 2, explain: 'A felhőtlen égen és a száraz levegőn át a nappali hő gyorsan elszökik.' },
      { q: 'Mi az oázis?', options: ['Egy hatalmas, vándorló homokdűne neve', 'Zöld hely, ahol víz jut fel', 'A sivatagi róka föld alatti ürege', 'Tevékkel utazó kereskedők csoportja'], answer: 1, explain: 'Az oázisban a föld alatti víz felszínre bukkan vagy kúttal elérhető, ezért ott fák, kertek és falvak vannak.' },
      { q: 'Mivé alakultak át a kaktusz levelei?', options: ['Virágszirmokká', 'Vastag gyökerekké', 'Hosszú indákká', 'Tüskékké'], answer: 3, explain: 'A kaktusz levelei tüskévé alakultak: így kevesebb vizet párologtat, és védi magát az állatoktól.' }
    ],
    stickers: {
      read: { name: 'Teve', svg: '<g stroke="#2b2b2b" stroke-width="1.8" stroke-linejoin="round"><path d="M8 84 Q50 74 92 84 V92 H8 Z" fill="#e8c07a"/><path d="M26 58 L24 84 H29 L31 60 Z M36 60 L36 84 H41 L41 60 Z M58 60 L60 84 H65 L64 60 Z M66 58 L70 84 H75 L72 56 Z" fill="#a8784a"/><path d="M20 56 C18 46 24 44 30 44 C34 26 52 24 56 44 C60 46 64 50 66 52 C68 44 70 34 74 28 C78 22 86 22 90 28 L92 32 C90 34 86 34 82 32 C80 40 78 50 74 58 C70 66 60 66 54 64 C42 68 26 66 20 56 Z" fill="#c8955a"/><path d="M34 34 C40 30 46 30 50 34" fill="none" stroke="#e8c090" stroke-width="2.4"/><circle cx="84" cy="28" r="1.6" fill="#1d1d1d" stroke="none"/><path d="M20 56 C16 62 16 68 18 72" fill="none" stroke-width="1.8"/></g>' },
      quiz: { name: 'Kaktusz', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><path d="M10 88 Q50 80 90 88 V92 H10 Z" fill="#e8c07a"/><path d="M42 88 V30 C42 20 58 20 58 30 V88 Z" fill="#5f9a48"/><path d="M42 60 H32 C26 60 24 56 24 52 V40 C24 34 32 34 32 40 V52 H42 Z" fill="#6aa84a"/><path d="M58 50 H68 V36 C68 30 76 30 76 36 V48 C76 54 72 58 66 58 H58 Z" fill="#6aa84a"/><path d="M50 26 V86" stroke="#3a6a2a" stroke-width="1.2"/><path d="M45 22 C42 14 48 12 50 18 C52 12 58 14 55 22 Z" fill="#f0a0c0"/><g stroke="#f4ecd0" stroke-width="1.2"><path d="M42 40 l-4 -2 M42 70 l-4 -2 M58 64 l4 -2 M58 78 l4 -2"/></g></g>' }
    }
  });
})();
