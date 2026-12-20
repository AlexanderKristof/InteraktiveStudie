/* „Miért? Hogyan?” képes füzet – Az erdő élete (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var LEAF = '#5f9a48', DARK = '#2f6b3a', BARK = '#7a5233', SOIL = '#6a4a2e';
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
  /* ---- fák ---- */
  function oak(x, y, s, c) {
    c = c || LEAF;
    return G(x, y, s, '<path d="M-8 0 C-6 -30 -10 -50 -4 -70 L4 -70 C10 -50 6 -30 10 0 Z" fill="' + K.body(BARK, { k: 0.2 }) + '"/>' +
      '<path d="M-4 -60 L-22 -78 M4 -62 L20 -82" fill="none" stroke="' + BARK + '" stroke-width="5"/>' +
      [[-26, -86, 22], [0, -104, 26], [26, -88, 22], [-12, -78, 18], [14, -76, 18], [-34, -104, 16], [32, -108, 16]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + K.ball(c, { k: 0.3 }) + '"/>'; }).join(''));
  }
  function spruce(x, y, s, c) {
    c = c || DARK;
    var g = '<rect x="-4" y="-12" width="8" height="12" fill="' + BARK + '"/>', i;
    for (i = 0; i < 5; i++) {
      var w = 34 - i * 6, yb = -8 - i * 22;
      g += '<path d="M' + (-w) + ' ' + yb + ' L0 ' + (yb - 34) + ' L' + w + ' ' + yb + ' C' + (w * 0.4) + ' ' + (yb - 4) + ' ' + (-w * 0.4) + ' ' + (yb - 4) + ' ' + (-w) + ' ' + yb + ' Z" fill="' + K.grad('l', [mix(c, 0.25), c], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"/>';
    }
    return G(x, y, s, g);
  }
  function shrub(x, y, s, c) {
    return G(x, y, s, [[-14, -12, 14], [0, -20, 16], [14, -12, 14], [-6, -6, 12], [8, -6, 12]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + K.ball(c || '#7aa84a', { k: 0.3 }) + '"/>'; }).join('') +
      '<g fill="#c0392b" stroke-width=".6"><circle cx="-6" cy="-18" r="2.4"/><circle cx="10" cy="-14" r="2.4"/><circle cx="2" cy="-28" r="2.4"/></g>');
  }
  /* ---- levelek, termések ---- */
  var OAKL = 'M0 30 C-3 26 -6 24 -8 22 C-14 22 -16 16 -10 13 C-17 11 -18 3 -11 2 C-17 -1 -16 -9 -9 -9 C-13 -14 -10 -21 -4 -19 C-5 -25 -2 -29 0 -30 C2 -29 5 -25 4 -19 C10 -21 13 -14 9 -9 C16 -9 17 -1 11 2 C18 3 17 11 10 13 C16 16 14 22 8 22 C6 24 3 26 0 30 Z';
  function oakLeaf(x, y, s, rot, c) { return G(x, y, s, '<path d="' + OAKL + '" fill="' + K.body(c || LEAF, { k: 0.2 }) + '"/><path d="M0 34 V-26 M0 14 L-8 18 M0 2 L-8 6 M0 -10 L-6 -6 M0 14 L8 18 M0 2 L8 6 M0 -10 L6 -6" fill="none" stroke-width=".9"/>', rot); }
  function acorn(x, y, s, rot) {
    return G(x, y, s, '<path d="M-7 -2 C-8 10 -4 16 0 18 C4 16 8 10 7 -2 Z" fill="' + K.body('#b8843a', { k: 0.3 }) + '"/><path d="M-9 -2 C-9 -10 9 -10 9 -2 Z" fill="' + K.body('#8a6a3a') + '"/><path d="M-6 -6 l3 2 l3 -2 l3 2 l3 -2" fill="none" stroke-width=".6"/><path d="M0 -8 V-13" stroke-width="1.6"/>', rot);
  }
  function beechLeaf(x, y, s, rot) { return G(x, y, s, '<path d="M0 28 C-14 18 -14 -14 0 -28 C14 -14 14 18 0 28 Z" fill="' + K.body('#7ab04a', { k: 0.2 }) + '"/><path d="M0 32 V-24 M0 16 L-9 10 M0 4 L-10 -2 M0 -8 L-8 -14 M0 16 L9 10 M0 4 L10 -2 M0 -8 L8 -14" fill="none" stroke-width=".9"/>', rot); }
  function mapleLeaf(x, y, s, rot, c) { return G(x, y, s, '<path d="M0 26 L2 12 L16 16 L12 6 L26 -4 L16 -6 L20 -18 L8 -12 L6 -24 L0 -30 L-6 -24 L-8 -12 L-20 -18 L-16 -6 L-26 -4 L-12 6 L-16 16 L-2 12 Z" fill="' + K.body(c || '#7ab04a', { k: 0.2 }) + '"/><path d="M0 30 V-24 M0 6 L18 -12 M0 6 L-18 -12 M0 10 L14 12 M0 10 L-14 12" fill="none" stroke-width=".9"/>', rot); }
  function birchLeaf(x, y, s, rot) { return G(x, y, s, '<path d="M0 22 C-14 14 -16 -2 0 -26 C16 -2 14 14 0 22 Z" fill="' + K.body('#8ac04a', { k: 0.2 }) + '"/><path d="M0 26 V-20 M0 10 L-8 4 M0 -2 L-8 -8 M0 10 L8 4 M0 -2 L8 -8" fill="none" stroke-width=".9"/>', rot); }
  function cone(x, y, s, rot) {
    var g = '<path d="M-9 -24 C-12 -4 -8 16 0 22 C8 16 12 -4 9 -24 C4 -30 -4 -30 -9 -24 Z" fill="' + K.body('#9a6a3a', { k: 0.3 }) + '"/>', i;
    for (i = 0; i < 5; i++) g += '<path d="M-9 ' + (-18 + i * 8) + ' Q0 ' + (-12 + i * 8) + ' 9 ' + (-18 + i * 8) + '" fill="none" stroke-width=".9"/>';
    return G(x, y, s, g, rot);
  }
  /* ---- állatok (jobbra néznek, talppont 0,0) ---- */
  function deer(x, y, s, flip, antl) {
    var c = '#a8703a';
    return G(x, y, s, '<path d="M-34 -44 L-36 0 H-31 L-28 -42 Z M-24 -42 L-22 0 H-17 L-18 -42 Z M20 -44 L22 0 H27 L26 -46 Z M30 -48 L34 0 H39 L36 -50 Z" fill="' + mix(c, -0.15) + '"/>' +
      '<path d="M-40 -50 C-40 -64 10 -66 26 -58 C32 -62 36 -76 40 -88 L50 -86 C50 -74 46 -60 38 -50 C34 -38 -30 -36 -40 -50 Z" fill="' + K.body(c, { k: 0.25 }) + '"/>' +
      '<path d="M-40 -54 L-46 -48 L-40 -46 Z" fill="#f4ead8"/>' +
      '<path d="M40 -88 C42 -96 54 -98 58 -90 L64 -80 C58 -78 52 -80 48 -82 Z" fill="' + K.body(c, { k: 0.2 }) + '"/><path d="M44 -92 L34 -100 L46 -97 Z" fill="' + c + '"/><circle cx="52" cy="-90" r="1.6" fill="#1d1d1d" stroke="none"/><circle cx="63" cy="-81" r="1.4" fill="#1d1d1d" stroke="none"/>' +
      (antl ? '<path d="M48 -96 C44 -112 36 -120 26 -124 M42 -110 C36 -112 32 -110 30 -108 M36 -118 C34 -128 38 -134 42 -138 M52 -96 C58 -112 66 -120 76 -122 M60 -110 C64 -116 68 -116 72 -114 M66 -118 C70 -128 68 -134 64 -138" fill="none" stroke="#d8c8a8" stroke-width="3.6" stroke-linecap="round"/><path d="M48 -96 C44 -112 36 -120 26 -124 M52 -96 C58 -112 66 -120 76 -122" fill="none" stroke-width=".8"/>' : ''), 0, flip);
  }
  function boar(x, y, s, flip, c) {
    c = c || '#5a4a3a';
    return G(x, y, s, '<path d="M-26 -12 L-26 0 H-20 L-18 -12 Z M-12 -10 L-12 0 H-6 L-6 -10 Z M16 -10 L16 0 H22 L22 -12 Z M28 -14 L30 0 H36 L34 -16 Z" fill="' + mix(c, -0.2) + '"/>' +
      '<path d="M-36 -20 C-40 -44 -10 -52 14 -46 C28 -44 38 -34 44 -24 L52 -22 C54 -16 50 -12 44 -12 C36 -4 -30 -2 -36 -20 Z" fill="' + K.body(c, { k: 0.25 }) + '"/>' +
      '<path d="M-30 -36 l4 -6 l4 4 l4 -6 l4 4 l4 -6 l4 4 l4 -6 l4 4 l4 -4" fill="none" stroke-width="1"/><path d="M24 -40 L20 -50 L30 -42 Z" fill="' + c + '"/>' +
      '<ellipse cx="52" cy="-18" rx="2.6" ry="5" fill="#8a6a5a"/><path d="M42 -16 C44 -22 46 -24 48 -22" fill="none" stroke="#f4ead8" stroke-width="2.4"/><circle cx="34" cy="-30" r="1.6" fill="#1d1d1d" stroke="none"/><path d="M-36 -22 C-42 -24 -42 -30 -40 -32" fill="none"/>', 0, flip);
  }
  function piglet(x, y, s, flip) {
    return G(x, y, s, '<path d="M-14 -6 V0 M-6 -6 V0 M8 -6 V0 M14 -6 V0" stroke-width="2.4"/><path d="M-18 -10 C-18 -22 6 -24 14 -18 L22 -12 C20 -6 16 -4 12 -4 C2 -2 -16 -2 -18 -10 Z" fill="#c8a878"/><path d="M-14 -16 H10 M-14 -12 H12 M-14 -8 H10" stroke="#7a5a3a" stroke-width="1.6"/><circle cx="12" cy="-14" r="1.2" fill="#1d1d1d" stroke="none"/>', 0, flip);
  }
  function fox(x, y, s, flip) {
    var c = '#d8702a';
    return G(x, y, s, '<path d="M-30 -24 C-56 -30 -66 -14 -58 -6 C-48 -10 -40 -14 -30 -18 Z" fill="' + K.body(c) + '"/><path d="M-58 -6 C-64 -10 -64 -16 -60 -18 C-58 -12 -54 -8 -50 -8 Z" fill="#ffffff"/>' +
      '<path d="M-22 -16 L-24 0 H-19 L-16 -16 Z M-10 -14 L-10 0 H-5 L-4 -14 Z M16 -16 L18 0 H23 L22 -18 Z M24 -20 L28 0 H33 L30 -22 Z" fill="#3a2a1a"/>' +
      '<path d="M-30 -22 C-30 -34 10 -36 22 -30 L34 -40 L38 -52 L42 -44 L50 -40 L62 -34 L52 -30 C46 -24 38 -20 30 -18 C14 -12 -24 -10 -30 -22 Z" fill="' + K.body(c, { k: 0.25 }) + '"/>' +
      '<path d="M40 -28 C46 -26 52 -30 54 -32 L50 -30 C46 -24 40 -22 36 -22 Z" fill="#ffffff"/><circle cx="44" cy="-40" r="1.6" fill="#1d1d1d" stroke="none"/><circle cx="62" cy="-34" r="1.6" fill="#1d1d1d" stroke="none"/>', 0, flip);
  }
  function squirrel(x, y, s, flip, nut) {
    var c = '#b8582a';
    return G(x, y, s, '<path d="M-4 -2 C-26 -8 -30 -40 -10 -46 C-2 -48 4 -40 0 -36 C-12 -34 -12 -14 -4 -2 Z" fill="' + K.body(c, { k: 0.3 }) + '"/>' +
      '<path d="M0 0 C-10 -6 -10 -22 0 -26 C8 -30 14 -22 12 -14 C10 -6 6 -2 0 0 Z" fill="' + K.body(c, { k: 0.25 }) + '"/><path d="M6 -4 C10 -10 10 -18 8 -22" fill="none" stroke="#f4ead8" stroke-width="2.4"/>' +
      '<circle cx="7" cy="-30" r="7" fill="' + K.ball(c, { k: 0.3 }) + '"/><path d="M2 -36 L0 -44 L6 -37 M8 -37 L10 -44 L12 -36" fill="' + c + '"/><circle cx="10" cy="-31" r="1.4" fill="#1d1d1d" stroke="none"/>' +
      (nut ? '<circle cx="14" cy="-20" r="4" fill="#a8743a"/>' : '') + '<path d="M2 0 h8" stroke-width="2"/>', 0, flip);
  }
  function owl(x, y, s) {
    var c = '#9a7a5a';
    return G(x, y, s, '<path d="M-16 0 C-20 -30 -14 -46 0 -46 C14 -46 20 -30 16 0 Z" fill="' + K.body(c, { k: 0.25 }) + '"/>' +
      '<path d="M-12 -40 L-14 -52 L-6 -44 Z M12 -40 L14 -52 L6 -44 Z" fill="' + mix(c, -0.2) + '"/>' +
      '<circle cx="-6" cy="-32" r="7" fill="#e8dcc4"/><circle cx="6" cy="-32" r="7" fill="#e8dcc4"/><circle cx="-6" cy="-32" r="3" fill="#1d1d1d"/><circle cx="6" cy="-32" r="3" fill="#1d1d1d"/>' +
      '<path d="M-2 -26 L0 -20 L2 -26 Z" fill="#e8b830"/><path d="M-8 -14 l3 3 l3 -3 l3 3 l3 -3 l3 3 M-8 -6 l3 3 l3 -3 l3 3 l3 -3 l3 3" fill="none" stroke="#5a4030" stroke-width=".8"/>' +
      '<path d="M-6 0 v4 M-3 0 v4 M3 0 v4 M6 0 v4" stroke="#e8b830" stroke-width="1.6"/>');
  }
  function hedgehog(x, y, s, flip) {
    var g = '<path d="M-24 0 C-24 -24 18 -26 24 -6 L32 -2 C30 2 24 2 22 0 Z" fill="' + K.body('#7a6a5a', { k: 0.2 }) + '"/>', i;
    for (i = 0; i < 9; i++) g += '<path d="M' + (-20 + i * 4.4) + ' ' + (-6 - Math.sin(i / 8 * Math.PI) * 14) + ' l-4 -8" fill="none" stroke="#3a2a1a" stroke-width="1.2"/>';
    return G(x, y, s, g + '<circle cx="31" cy="-2" r="2" fill="#1d1d1d"/><circle cx="20" cy="-8" r="1.4" fill="#1d1d1d" stroke="none"/>', 0, flip);
  }
  function mouse(x, y, s, flip) {
    return G(x, y, s, '<path d="M-12 -4 C-24 -2 -30 4 -36 2" fill="none" stroke="#8a6a5a" stroke-width="1.6"/><path d="M-14 0 C-16 -12 4 -16 12 -8 L18 -4 C16 0 10 0 8 0 Z" fill="' + K.body('#9a8070', { k: 0.25 }) + '"/><circle cx="6" cy="-12" r="4" fill="#c8a8a0"/><circle cx="12" cy="-6" r="1.2" fill="#1d1d1d" stroke="none"/>', 0, flip);
  }
  function tit(x, y, s, flip) {
    return G(x, y, s, '<path d="M-12 2 L-22 8 L-20 0 Z" fill="#5a6a7a"/><path d="M-14 0 C-14 -12 6 -16 12 -8 C14 0 6 8 -4 8 C-10 8 -14 4 -14 0 Z" fill="' + K.body('#f2d040', { k: 0.2 }) + '"/>' +
      '<path d="M-14 -2 C-12 -10 -2 -12 2 -8 L-6 4 Z" fill="#6a8a5a"/><circle cx="10" cy="-12" r="7" fill="#1d1d1d"/><path d="M8 -12 C10 -14 14 -12 14 -8 C12 -8 9 -9 8 -12 Z" fill="#ffffff" stroke="none"/><path d="M16 -12 L21 -11 L16 -10 Z" fill="#1d1d1d"/><path d="M2 -4 V6" stroke="#1d1d1d" stroke-width="2.4"/>', 0, flip);
  }
  function jay(x, y, s, flip, nut) {
    return G(x, y, s, '<path d="M-18 2 L-34 10 L-30 -2 Z" fill="#1d1d1d"/><path d="M-20 0 C-20 -14 4 -20 14 -10 C18 -2 10 8 -4 8 C-14 8 -20 6 -20 0 Z" fill="' + K.body('#c8a08a', { k: 0.2 }) + '"/>' +
      '<path d="M-18 -4 C-12 -12 0 -12 4 -6 L-10 2 Z" fill="#7a6a6a"/><path d="M-8 -6 h8 v4 h-8 Z" fill="#3a7ad8" stroke-width=".6"/><path d="M-6 -6 v4 M-2 -6 v4" stroke="#1d1d1d" stroke-width=".8"/>' +
      '<circle cx="14" cy="-14" r="8" fill="' + K.ball('#d8b8a0', { k: 0.25 }) + '"/><path d="M10 -10 L14 -6" stroke="#1d1d1d" stroke-width="2"/><circle cx="16" cy="-16" r="1.6" fill="#1d1d1d" stroke="none"/><path d="M21 -14 L28 -12 L21 -10 Z" fill="#3a3a3a"/>' +
      (nut ? acorn(31, -11, 0.5, -90) : '') + '<path d="M-4 8 v6 M2 8 v6" stroke-width="1.4"/>', 0, flip);
  }
  function caterpillar(x, y, s) {
    var g = '', i;
    for (i = 0; i < 6; i++) g += '<circle cx="' + (i * 7) + '" cy="' + (i % 2 ? -2 : 0) + '" r="5" fill="' + K.ball('#7ac04a', { k: 0.3 }) + '"/>';
    return G(x, y, s, g + '<circle cx="36" cy="-4" r="5.4" fill="#5a9a3a"/><circle cx="38" cy="-5" r="1.2" fill="#1d1d1d" stroke="none"/>');
  }
  function bolete(x, y, s) {
    return G(x, y, s, '<path d="M-10 0 C-14 -14 -10 -26 -8 -30 H8 C10 -26 14 -14 10 0 Z" fill="' + K.body('#f0e4c4', { k: 0.15 }) + '"/><path d="M-26 -28 C-26 -48 26 -48 26 -28 C14 -24 -14 -24 -26 -28 Z" fill="' + K.ball('#8a5a2a', { k: 0.35 }) + '"/>');
  }
  function soil(y, h) { return '<rect x="0" y="' + y + '" width="400" height="' + (h || 300 - y) + '" fill="' + K.grad('l', [mix(SOIL, 0.1), mix(SOIL, -0.2)]) + '"/><rect x="0" y="' + y + '" width="400" height="' + (h || 300 - y) + '" fill="' + K.pat('sand', '#3a2a1a', { op: 0.4 }) + '"/>'; }
  function leaves(list) { return list.map(function (p) { return (p[3] === 'm' ? mapleLeaf : oakLeaf)(p[0], p[1], p[2] || 0.4, p[4] || 0, p[5]); }).join(''); }

  /* ---------- Borító ---------- */
  var cover = K.svg(K.sky('#cfe8d0', '#f2f8ee') +
    '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [[0, '#e8f4d8', 0], [1, '#b8d8a0', 0.8]]) + '"/>' +
    spruce(40, 230, 2.6, '#3a6a4a') + spruce(360, 220, 2.4, '#3a6a4a') + oak(120, 220, 1.5) + oak(280, 230, 1.6, '#6aa84a') +
    K.ground(220, { c: '#7aa84a', pat: 'grass' }) +
    deer(210, 268, 0.9, false, true) + squirrel(330, 270, 1.1, true, true) +
    bolete(80, 280, 0.9) + bolete(104, 286, 0.6) + shrub(170, 286, 1) +
    leaves([[220, 40, 0.5, 'o', 30, '#e8a030'], [250, 70, 0.4, 'm', -20, '#d8602a'], [190, 90, 0.35, 'o', 60, '#c8a030']]),
    'Borító: erdei tisztás fenyőkkel és tölgyekkel, gímszarvassal, mókussal, vargányákkal és hulló őszi levelekkel');

  /* ---------- 1. Mi az erdő? ---------- */
  var p1 = K.svg(K.sky('#b8dcf0', '#f0f8fc') +
    spruce(340, 210, 2.2) + spruce(390, 220, 1.8) + oak(60, 210, 1.6) + oak(200, 196, 1.3, '#6aa84a') +
    K.ground(206, { c: '#7aa84a', pat: 'grass' }) +
    shrub(120, 236, 1.2) + shrub(276, 230, 1) +
    deer(230, 270, 0.7, true) +
    bolete(50, 268, 0.8) + bolete(70, 274, 0.55) +
    leaves([[150, 270, 0.4, 'o', 40, '#c8a050'], [170, 280, 0.35, 'o', -30, '#b8843a'], [300, 276, 0.35, 'm', 20, '#c8702a']]) +
    tit(110, 80, 1.1) +
    L(60, 120, 30, 30, 'lombos fa (tölgy)', 'start') +
    L(340, 150, 360, 40, 'tűlevelű fa\n(lucfenyő)', 'middle') +
    L(276, 218, 320, 250, 'cserje', 'start') +
    L(226, 226, 250, 180, 'őz', 'middle') +
    L(50, 254, 20, 290, 'gombák', 'start') +
    L(160, 276, 120, 280, 'avar', 'end') +
    L(120, 74, 150, 50, 'cinege', 'start'),
    'Erdőrészlet: tölgyek és lucfenyők, alattuk cserjék, a földön avar és gombák, egy őz és a fán egy cinege');

  /* ---------- 2. Az erdő szintjei ---------- */
  var LV = [[18, 112, 'lombkorona-\nszint', '#cfe8b0'], [112, 196, 'cserjeszint', '#dcefc4'], [196, 238, 'gyepszint', '#e8f4d4'], [238, 252, 'mohaszint', '#c8e0a0'], [252, 300, 'gyökérszint', '#d8c4a4']];
  var p2 = K.svg('<rect width="400" height="300" fill="#f4f8ee"/>' +
    LV.map(function (l) { return '<rect x="0" y="' + l[0] + '" width="290" height="' + (l[1] - l[0]) + '" fill="' + l[3] + '"/>'; }).join('') +
    soil(252, 48) +
    '<path d="M60 252 C50 270 30 280 20 296 M60 252 C70 274 90 284 104 296 M60 252 V298 M200 252 C190 272 176 282 164 298 M200 252 C214 270 230 282 246 296" fill="none" stroke="' + BARK + '" stroke-width="3"/>' +
    oak(60, 252, 2.2) + oak(200, 252, 2, '#6aa84a') +
    shrub(130, 236, 1.6) + shrub(256, 238, 1.3) +
    '<path d="M0 238 H290" stroke="#3a5a2a" stroke-width="1"/>' + '<rect x="0" y="238" width="290" height="14" fill="' + K.pat('dots', '#3a6a2a', { op: 0.6 }) + '"/>' +
    '<g stroke="#4a8a3a" stroke-width="1.6" fill="none">' + [96, 110, 160, 176, 230, 280].map(function (x) { return '<path d="M' + x + ' 238 q-2 -16 -6 -24 M' + (x + 4) + ' 238 q2 -14 6 -22"/>'; }).join('') + '</g>' +
    [[104, 214, '#f2d040'], [176, 212, '#ffffff'], [236, 216, '#c88ad8']].map(function (p) { return C(p[0], p[1], 4, p[2], 1); }).join('') +
    tit(150, 60, 0.9) + deer(110, 236, 0.55, true) + mouse(250, 236, 0.7) +
    G(170, 278, 1, '<path d="M-14 0 C-10 -4 -4 4 0 0 C4 -4 10 4 14 0" fill="none" stroke="#c87a7a" stroke-width="3.4" stroke-linecap="round"/>') +
    LV.map(function (l) { var ym = (l[0] + l[1]) / 2; return '<path d="M294 ' + (l[0] + 3) + ' h4 V' + (l[1] - 3) + ' h-4" fill="none" stroke="' + INK + '" stroke-width="1.4"/>' + T(304, ym + 4, l[2], { s: l[2].length > 12 ? 11.5 : 12.5, w: 700, a: 'start' }); }).join('') +
    L(150, 64, 200, 40, 'cinege', 'start') +
    L(84, 210, 30, 180, 'őz', 'end') +
    L(250, 232, 270, 206, 'egér', 'start') +
    L(170, 278, 210, 284, 'giliszta', 'start'),
    'Az erdő szintjei felülről lefelé: lombkoronaszint a fák koronájával, cserjeszint a bokrokkal, gyepszint a fűvel és virágokkal, mohaszint és gyökérszint a talajban');

  /* ---------- 3. Lombos vagy tűlevelű? ---------- */
  var p3 = K.svg('<rect width="200" height="300" fill="' + K.grad('l', ['#e8f4d8', '#f6f2dc']) + '"/><rect x="200" width="200" height="300" fill="' + K.grad('l', ['#dceee4', '#eef6ee']) + '"/>' +
    '<path d="M200 0 V300" stroke="' + INK + '" stroke-width="2"/>' +
    oak(70, 200, 1.4) + spruce(270, 200, 2) +
    '<path d="M0 200 H400" stroke="' + INK + '" stroke-width="1.4"/>' + '<rect x="0" y="200" width="400" height="100" fill="' + K.grad('l', ['#9cc86a', '#7aa84a']) + '"/>' +
    C(150, 236, 36, '#ffffff', 1.4) + oakLeaf(140, 236, 0.85, -20) + acorn(166, 248, 0.9, 10) +
    C(350, 236, 36, '#ffffff', 1.4) + cone(362, 238, 0.9, 10) +
    '<g stroke="' + DARK + '" stroke-width="2" stroke-linecap="round">' + [[326, 222, 338, 216], [326, 230, 338, 226], [324, 240, 336, 238], [326, 250, 338, 250], [330, 214, 334, 260]].map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' L' + p[2] + ' ' + p[3] + '"/>'; }).join('') + '</g>' +
    leaves([[30, 260, 0.35, 'o', 30, '#d8a030'], [60, 280, 0.35, 'o', -40, '#c87a2a']]) +
    T(100, 20, 'Lombos fa', { s: 14, w: 700 }) + T(300, 20, 'Tűlevelű fa', { s: 14, w: 700 }) +
    L(128, 226, 100, 244, 'széles\nlevél', 'end') +
    L(170, 252, 150, 274, 'makk', 'middle') +
    L(30, 262, 10, 212, 'ősszel lehullik', 'start') +
    L(332, 226, 280, 236, 'tűlevél', 'end') +
    L(366, 252, 350, 274, 'toboz', 'middle') +
    L(300, 120, 340, 60, 'télen is zöld\n(örökzöld)', 'middle'),
    'Bal oldalt lombos tölgy széles levéllel és makkal, ősszel lehulló levelekkel; jobb oldalt örökzöld lucfenyő tűlevelekkel és tobozzal');

  /* ---------- 4. Levelek és termések ---------- */
  function card(x, y, t) { return R(x, y, 92, 186, '#ffffff', 8, 1.4) + T(x + 46, y + 176, t, { s: 13, w: 700 }); }
  var p4 = K.svg(paper('#eef4e6') +
    card(6, 40, 'tölgy') + card(104, 40, 'bükk') + card(202, 40, 'juhar') + card(300, 40, 'nyír') +
    oakLeaf(52, 100, 1.3) + acorn(52, 168, 1.1) +
    beechLeaf(150, 100, 1.4, 10) + G(150, 166, 1, '<path d="M-10 6 C-14 -6 -6 -14 0 -14 C6 -14 14 -6 10 6 Z" fill="' + K.body('#9a6a3a', { k: 0.25 }) + '"/><path d="M-6 0 l2 -2 M2 -6 l2 -2 M6 2 l2 -2" fill="none" stroke-width=".8"/><path d="M-3 -10 L0 0 L3 -10" fill="#c89a5a" stroke-width=".8"/>') +
    mapleLeaf(248, 100, 1.3) + G(248, 166, 1, '<path d="M-2 0 C-10 -4 -26 -10 -30 -2 C-26 4 -12 4 -2 2 Z M2 0 C10 -4 26 -10 30 -2 C26 4 12 4 2 2 Z" fill="' + K.body('#c8b070', { k: 0.2 }) + '"/><circle cx="-2" cy="1" r="3" fill="#a8843a"/><circle cx="2" cy="1" r="3" fill="#a8843a"/>') +
    birchLeaf(346, 96, 1.4) + G(346, 166, 1, '<rect x="-24" y="-10" width="48" height="20" rx="3" fill="#f4f2ec"/><path d="M-18 -4 h10 M0 2 h14 M-14 6 h6 M8 -6 h8" stroke="#1d1d1d" stroke-width="2"/>') +
    T(200, 24, 'Ismerd fel a fákat a levelükről és a termésükről!', { s: 13, w: 700 }) +
    L(64, 72, 86, 56, 'karéjos', 'start') +
    L(52, 160, 20, 140, 'makk', 'start') +
    L(160, 156, 120, 140, 'bükkmakk', 'start') +
    L(262, 164, 248, 140, 'ikerlependék', 'middle') +
    L(346, 162, 346, 140, 'fehér kéreg', 'middle'),
    'Négy kártya: a tölgy karéjos levele és makkja, a bükk sima levele és bükkmakkja, a juhar tenyeres levele és szárnyas ikerlependéke, a nyír háromszögletű levele és fehér kérge');

  /* ---------- 5. Évgyűrű ---------- */
  var RINGS = [100, 92, 85, 79, 74, 70, 67, 64, 58, 50, 41, 33, 26, 18, 10];
  var p5 = K.svg(paper('#f4efe4') +
    C(140, 152, 128, K.body('#5a3a22', { k: 0.2 }), 2) + C(140, 152, 118, '#c8955a', 1) +
    C(140, 152, 108, '#e6c48a', 1) +
    RINGS.map(function (r, i) { return '<circle cx="140" cy="152" r="' + r + '" fill="' + (r < 60 ? (i % 2 ? '#b8834a' : '#c8945a') : (i % 2 ? '#dcb478' : '#ecd09a')) + '" stroke="#8a5a2a" stroke-width="1.4"/>'; }).join('') +
    C(140, 152, 4, '#7a4a2a', 1) +
    '<path d="M140 152 L262 120" stroke="#c0392b" stroke-width="1.6" stroke-dasharray="4 3"/>' +
    L(240, 70, 284, 30, 'kéreg', 'start') +
    L(248, 110, 284, 70, 'háncs', 'start') +
    L(216, 152, 284, 110, 'szíjács: világos,\nfiatal fa', 'start') +
    L(180, 160, 284, 156, 'geszt: sötét,\nkemény belső rész', 'start') +
    L(140, 152, 284, 200, 'bél', 'start') +
    L(192, 214, 284, 236, 'keskeny gyűrűk:\nszáraz évek', 'start') +
    L(108, 52, 40, 16, 'egy évgyűrű = egy év', 'start') +
    L(78, 228, 40, 286, 'széles gyűrű: jó év', 'start'),
    'Egy fatörzs keresztmetszete: kívül a kéreg és a háncs, majd a világos szíjács és a sötét geszt évgyűrűkkel, középen a bél; a keskeny gyűrűk száraz éveket jelentenek');

  /* ---------- 6. Hogyan él a fa? ---------- */
  var p6 = K.svg(K.sky('#cfe8f8', '#f4fafc') + K.sun(360, 40, 20) +
    soil(220) + '<path d="M0 220 H400" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M190 222 C170 240 140 256 110 262 M190 222 C186 250 176 270 160 290 M210 222 C230 244 260 256 296 260 M210 222 C216 250 228 270 244 290 M200 222 V296" fill="none" stroke="' + BARK + '" stroke-width="4" stroke-linecap="round"/>' +
    oak(200, 222, 1.8) +
    arr(330, 60, 270, 90, '#f0b400', 2.6) + arr(340, 76, 290, 110, '#f0b400', 2.6) +
    arr(90, 80, 140, 90, '#5a6a7a', 2.2) + T(60, 70, 'CO₂', { s: 13, w: 700, c: '#3a4a5a' }) +
    arr(250, 70, 300, 50, '#2f8acf', 2.2) + T(316, 46, 'O₂', { s: 13, w: 700, c: '#1f6aaf', a: 'start' }) +
    arr(170, 286, 194, 236, '#2f78b0', 2.4, '5 3') + arr(204, 200, 204, 140, '#2f78b0', 2.4, '5 3') +
    arr(214, 140, 214, 200, '#c0392b', 2.2, '2 3') +
    L(330, 64, 372, 110, 'napfény', 'middle') +
    L(120, 84, 70, 110, 'szén-dioxidot\nvesz fel', 'middle') +
    L(270, 64, 336, 12, 'oxigént ad le', 'end') +
    L(204, 170, 120, 160, 'víz felfelé', 'end') +
    L(214, 180, 290, 180, 'cukor lefelé', 'start') +
    L(120, 262, 60, 250, 'gyökerek: vizet\nszívnak fel', 'middle'),
    'Egy fa működése: a levelek napfény segítségével szén-dioxidból és a gyökerek által felszívott vízből cukrot készítenek, és oxigént adnak le');

  /* ---------- 7. Táplálékhálózat ---------- */
  function medal(x, y, inner, name) { return C(x, y, 30, '#ffffff', 1.6) + inner + T(x, y + 46, name, { s: 12.5, w: 700 }); }
  var p7 = K.svg(paper('#eef4e6') +
    arr(80, 220, 80, 162, '#c0392b', 2.4) + arr(240, 220, 240, 162, '#c0392b', 2.4) +
    arr(64, 106, 52, 78, '#c0392b', 2.4) + arr(98, 108, 150, 72, '#c0392b', 2.4) + arr(262, 108, 300, 76, '#c0392b', 2.4) +
    arr(330, 66, 340, 66, '#c0392b', 0.1) +
    arr(176, 50, 316, 212, '#7a5a3a', 1.6, '4 4') +
    medal(80, 250, acorn(80, 250, 1.4), 'makk') +
    medal(240, 250, oakLeaf(240, 250, 0.8, 20), 'tölgylevél') +
    medal(80, 136, mouse(84, 146, 1.3), 'erdei egér') +
    medal(240, 136, caterpillar(222, 140, 1), 'hernyó') +
    medal(40, 48, fox(48, 62, 0.5), 'róka') +
    medal(176, 46, owl(176, 70, 0.9), 'bagoly') +
    medal(330, 52, tit(328, 58, 1.4), 'cinege') +
    medal(340, 236, bolete(340, 254, 0.9), 'gombák') +
    T(160, 186, 'a nyíl:\n„megeszi”', { s: 12.5, w: 700, c: '#c0392b' }) +
    L(300, 160, 330, 186, 'lebontók', 'start'),
    'Erdei táplálékhálózat: a makkot az egér, a tölgylevelet a hernyó eszi; az egeret a róka és a bagoly, a hernyót a cinege; a gombák lebontják az elhalt anyagokat');

  /* ---------- 8. Lebontók ---------- */
  var p8 = K.svg(K.sky('#d8ecd0', '#eef6ea') +
    soil(120) +
    '<rect x="0" y="96" width="400" height="30" fill="' + K.grad('l', ['#c8903a', '#9a6a2a']) + '"/>' +
    leaves([[30, 104, 0.45, 'o', 30, '#d8a030'], [80, 100, 0.4, 'm', -20, '#d8602a'], [140, 106, 0.45, 'o', 70, '#b8843a'], [200, 102, 0.4, 'o', -50, '#e8b040'], [260, 104, 0.45, 'm', 10, '#c8502a'], [320, 100, 0.4, 'o', 20, '#c89a3a'], [370, 106, 0.45, 'o', -30, '#d8a030']]) +
    '<rect x="0" y="126" width="400" height="44" fill="#4a3018" opacity=".55"/>' +
    '<g fill="none" stroke="#f4ecd8" stroke-width="1" opacity=".85">' + [[40, 180], [120, 200], [300, 190], [360, 220]].map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' c10 -8 20 8 30 0 s20 8 30 0 M' + (p[0] + 20) + ' ' + p[1] + ' c-4 10 4 20 0 30"/>'; }).join('') + '</g>' +
    G(180, 210, 1, '<path d="M-40 0 C-30 -10 -20 10 -10 0 C0 -10 10 10 20 0 C26 -6 34 -2 40 4" fill="none" stroke="#c87a7a" stroke-width="7" stroke-linecap="round"/><path d="M-40 0 C-30 -10 -20 10 -10 0 C0 -10 10 10 20 0 C26 -6 34 -2 40 4" fill="none" stroke="#e8a8a0" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 5"/>') +
    G(280, 140, 1, '<path d="M-14 0 C-14 -12 14 -12 14 0 Z" fill="' + K.body('#8a8a9a', { k: 0.3 }) + '"/><path d="M-8 -9 V0 M-2 -11 V0 M4 -11 V0 M10 -8 V0" fill="none" stroke-width=".8"/><path d="M-12 0 l-2 4 M12 0 l2 4" fill="none"/>') +
    G(90, 150, 1, '<path d="M-30 0 C-20 -6 0 -6 30 0" fill="none" stroke="#a8582a" stroke-width="5" stroke-linecap="round"/>' + [-24, -16, -8, 0, 8, 16, 24].map(function (x) { return '<path d="M' + x + ' -2 l-2 6 M' + x + ' -2 l2 6" fill="none" stroke="#a8582a" stroke-width="1"/>'; }).join('')) +
    bolete(340, 96, 0.8) +
    T(200, 24, 'A lehullott levelekből termékeny föld lesz', { s: 13.5, w: 700 }) +
    L(200, 100, 230, 60, 'friss avar', 'start') +
    L(60, 140, 30, 70, 'bomló levelek: humusz', 'start') +
    L(200, 212, 240, 250, 'giliszta', 'start') +
    L(280, 132, 330, 160, 'ászka', 'start') +
    L(120, 152, 150, 180, 'ezerlábú', 'start') +
    L(370, 220, 392, 270, 'gombafonalak', 'end') +
    L(340, 82, 380, 54, 'gomba', 'end'),
    'Az erdei talaj keresztmetszete: felül friss avar, alatta bomló levelekből lett humusz; giliszta, ászka, ezerlábú és gombafonalak alakítják át a lehullott leveleket');

  /* ---------- 9. A gomba ---------- */
  var p9 = K.svg(K.sky('#e0eed8', '#f4f8ee') +
    soil(206) + '<path d="M0 206 H400" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<g fill="none" stroke="#f4ecd8" stroke-width="1.2" opacity=".9">' + (function () { var g = '', i; for (i = 0; i < 14; i++) { var x = 60 + i * 20; g += '<path d="M200 214 C' + (200 + (x - 200) * 0.4) + ' ' + (230 + (i % 3) * 10) + ' ' + x + ' ' + (240 + (i % 4) * 12) + ' ' + (x + (i % 2 ? 10 : -10)) + ' ' + (270 + (i % 3) * 8) + '"/>'; } return g; })() + '</g>' +
    '<path d="M330 206 C340 230 352 250 372 270 M330 206 C326 236 330 260 320 290" fill="none" stroke="' + BARK + '" stroke-width="5" stroke-linecap="round"/>' +
    '<rect x="318" y="60" width="24" height="148" fill="' + K.body(BARK, { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    P('M180 206 C172 202 170 190 182 186 L186 120 H214 L218 186 C230 190 228 202 220 206 Z', K.body('#f4ecd8', { k: 0.12 }), 1.6) +
    P('M184 140 C176 146 176 154 186 154 L214 154 C224 154 224 146 216 140 Z', '#f8f2e4', 1.3) +
    P('M120 122 C120 60 280 60 280 122 C250 128 150 128 120 122 Z', K.ball('#9a6a3a', { k: 0.35 }), 1.8) +
    '<path d="M122 122 C150 132 250 132 278 122" fill="none" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<g stroke="#8a7a6a" stroke-width="1">' + (function () { var g = '', x; for (x = 130; x <= 270; x += 6) g += '<path d="M' + x + ' 124 L' + (200 + (x - 200) * 0.2) + ' 130"/>'; return g; })() + '</g>' +
    '<g fill="#8a6a4a">' + [[150, 150], [160, 168], [240, 150], [250, 172], [140, 186], [260, 190]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.8"/>'; }).join('') + '</g>' +
    L(200, 84, 200, 30, 'kalap', 'middle') +
    L(250, 128, 300, 140, 'lemezek', 'end') +
    L(150, 168, 80, 150, 'spórák: ezekből\nnőnek új gombák', 'middle') +
    L(186, 148, 120, 196, 'gallér', 'end') +
    L(214, 170, 268, 178, 'tönk', 'start') +
    L(200, 204, 150, 244, 'bocskor', 'end') +
    L(110, 250, 60, 276, 'gombafonalak', 'middle') +
    L(352, 262, 330, 286, 'fagyökér', 'end'),
    'Egy gomba felépítése: kalap a lemezekkel, gallér, tönk és bocskor; a föld alatt a gombafonalak hálózata egy fa gyökeréig ér, a lemezekről spórák hullanak');

  /* ---------- 10. Gyilkos galóca ---------- */
  var p10 = K.svg(K.sky('#e8f0e0', '#f8faf4') +
    K.ground(230, { c: '#8ab05a', pat: 'grass' }) +
    leaves([[40, 250, 0.4, 'o', 30, '#c8a040'], [320, 260, 0.4, 'o', -40, '#b8843a']]) +
    P('M134 236 C120 236 116 220 130 214 L136 150 H164 L170 214 C184 220 180 236 166 236 Z', K.body('#f6f6ee', { k: 0.1 }), 1.6) +
    P('M126 214 C118 228 132 240 150 240 C168 240 182 228 174 214 C168 226 132 226 126 214 Z', '#f0eee4', 1.4) +
    P('M134 172 C122 178 122 186 136 186 L164 186 C178 186 178 178 166 172 Z', '#fbfaf2', 1.3) +
    P('M80 150 C80 90 220 90 220 150 C190 156 110 156 80 150 Z', K.ball('#b8c48a', { k: 0.35 }), 1.8) +
    '<g stroke="#d8d8cc" stroke-width="1">' + (function () { var g = '', x; for (x = 90; x <= 210; x += 6) g += '<path d="M' + x + ' 152 L' + (150 + (x - 150) * 0.2) + ' 158"/>'; return g; })() + '</g>' +
    G(310, 120, 1, '<path d="M0 -60 L56 40 H-56 Z" fill="#f4d03a" stroke-width="3"/><path d="M0 -30 V12" stroke-width="8" stroke-linecap="round"/><circle cx="0" cy="26" r="5" fill="#2b2b2b"/>') +
    L(150, 108, 120, 40, 'zöldes-sárgás kalap', 'middle') +
    L(96, 152, 60, 120, 'fehér lemezek', 'middle') +
    L(136, 180, 84, 176, 'gallér', 'end') +
    L(178, 226, 240, 262, 'zsákszerű bocskor', 'start') +
    L(140, 204, 84, 214, 'fehér tönk', 'end') +
    T(310, 190, 'HALÁLOSAN', { s: 14, w: 700, c: '#c0392b' }) + T(310, 206, 'MÉRGEZŐ!', { s: 14, w: 700, c: '#c0392b' }),
    'A gyilkos galóca: zöldes-sárgás kalap, fehér lemezek, gallér, fehér tönk és zsákszerű bocskor; mellette figyelmeztető tábla: halálosan mérgező');

  /* ---------- 11. Erdei állatok ---------- */
  var p11 = K.svg(K.sky('#cfe8d8', '#f2f8f0') +
    oak(60, 236, 1.9) + spruce(370, 240, 2.2) +
    '<path d="M50 120 C46 112 64 112 62 122 C60 130 52 130 50 120 Z" fill="#2a2018" stroke="' + INK + '" stroke-width="1.2"/>' +
    K.ground(232, { c: '#7aa84a', pat: 'grass' }) +
    owl(56, 130, 0.5) + squirrel(76, 190, 1.2, false, true) +
    deer(170, 262, 0.9, false, true) +
    boar(300, 272, 0.9, true) + piglet(254, 282, 0.8, true) + piglet(232, 290, 0.7, true) +
    fox(350, 290, 0.6, true) + hedgehog(60, 284, 0.9) +
    L(56, 112, 20, 70, 'bagoly az odúban', 'start') +
    L(84, 176, 120, 150, 'mókus', 'start') +
    L(210, 160, 230, 110, 'gímszarvas (bika)', 'middle') +
    L(310, 254, 330, 210, 'vaddisznó', 'middle') +
    L(236, 284, 196, 276, 'malacok', 'end') +
    L(350, 274, 390, 260, 'róka', 'end') +
    L(60, 274, 110, 292, 'sün', 'start'),
    'Erdei állatok: odúban ülő bagoly, mókus a fán, gímszarvasbika, vaddisznó malacokkal, róka és sün');

  /* ---------- 12. Harkály ---------- */
  var p12 = K.svg(K.sky('#d8ecd8', '#f2f8f0') +
    R(170, 0, 110, 300, K.grad('l', ['#8a6a4a', '#6a4a30', '#5a3a24'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 0, 1.6) +
    '<rect x="170" y="0" width="110" height="300" fill="' + K.pat('wood', '#3a2418', { op: 0.5, r: 90 }) + '"/>' +
    E(226, 70, 16, 22, '#1d1410', 1.4) +
    '<path d="M240 196 C254 196 262 192 270 196" fill="none" stroke="#e8c890" stroke-width="7" stroke-linecap="round"/>' + caterpillar(258, 196, 0.45).replace(/#7ac04a/g, '#f4ecd8') +
    G(150, 226, 1.9, '<path d="M0 0 L4 26 L10 24 L8 0 Z" fill="#1d1d1d"/>' +
      '<path d="M0 0 C-12 -10 -14 -40 -4 -54 C4 -62 16 -58 18 -48 C22 -36 16 -14 8 0 Z" fill="' + K.body('#f2eee4', { k: 0.12 }) + '"/>' +
      '<path d="M-4 -50 C-14 -40 -14 -14 -2 -2 C-6 -18 -6 -36 0 -46 Z" fill="#1d1d1d"/><path d="M-8 -36 h4 M-9 -28 h4 M-8 -20 h4" stroke="#ffffff" stroke-width="2"/>' +
      '<path d="M-2 -6 C2 2 8 2 8 -4 Z" fill="#d8302a"/>' +
      '<circle cx="8" cy="-58" r="10" fill="' + K.ball('#f2eee4', { k: 0.2 }) + '"/><path d="M-1 -62 C0 -70 12 -72 16 -64 C10 -66 4 -64 -1 -62 Z" fill="#1d1d1d"/><path d="M-2 -60 C-4 -56 -2 -52 0 -52 L4 -56 Z" fill="#d8302a"/>' +
      '<path d="M2 -54 C6 -50 14 -50 16 -54" fill="none" stroke="#1d1d1d" stroke-width="2"/><circle cx="12" cy="-60" r="1.6" fill="#1d1d1d" stroke="none"/>' +
      '<path d="M17 -61 L34 -58 L17 -55 Z" fill="#3a3a3a"/>' +
      '<path d="M14 -20 L20 -24 M14 -20 L20 -16 M12 -14 L18 -14" fill="none" stroke="#5a5a5a" stroke-width="1.4"/>') +
    '<g fill="#d8b888" stroke="' + INK + '" stroke-width=".6">' + [[150, 280], [140, 290], [162, 294], [130, 284]].map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' l6 -2 l2 3 Z"/>'; }).join('') + '</g>' +
    L(208, 114, 290, 100, 'erős, vésőszerű\ncsőr', 'start') +
    L(150, 112, 70, 80, 'piros tarkófolt\n(a hímnek)', 'middle') +
    L(226, 70, 290, 50, 'odú', 'start') +
    L(176, 190, 290, 232, 'kapaszkodó\nujjak', 'start') +
    L(160, 262, 90, 250, 'támasztó\nfarktollak', 'end') +
    L(262, 196, 290, 166, 'rovarlárva\na fában', 'start') +
    L(146, 288, 90, 292, 'faforgács', 'end') +
    L(138, 210, 112, 180, 'piros alsó\nfarok', 'end'),
    'Nagy fakopáncs egy fatörzsön: erős, vésőszerű csőrrel vájja a fát, kapaszkodó ujjaival és merev farktollaival támaszkodik; a törzsben odú és rovarlárva, a földön faforgács');

  /* ---------- 13. Ősz és tél ---------- */
  var p13 = K.svg(K.sky('#f4d8a8', '#fbf0dc') +
    oak(50, 230, 1.7, '#d8a030') + oak(330, 230, 1.6, '#c86a2a') +
    K.ground(226, { c: '#a8a04a', pat: 'grass' }) +
    leaves([[130, 60, 0.4, 'o', 30, '#e8a030'], [170, 100, 0.35, 'm', -20, '#d8602a'], [260, 70, 0.4, 'o', 60, '#c8843a'], [230, 140, 0.35, 'o', -40, '#e8b040'], [90, 240, 0.4, 'o', 10, '#c8702a'], [300, 250, 0.4, 'm', 30, '#d8502a'], [220, 270, 0.35, 'o', 80, '#b8843a']]) +
    deer(190, 260, 0.95, true, true) +
    '<path d="M126 148 C116 142 112 152 104 148 M128 156 C116 158 114 166 104 166" fill="none" stroke="#5a3a1a" stroke-width="1.6"/>' +
    jay(312, 130, 1.3, true, true) + squirrel(60, 180, 1.1, false, true) + hedgehog(270, 282, 0.8, true) +
    L(150, 160, 100, 110, 'szarvasbőgés\n(szeptember)', 'middle') +
    L(300, 120, 270, 40, 'szajkó makkal', 'middle') +
    L(64, 176, 10, 250, 'mókus: télire\nraktároz', 'start') +
    L(270, 274, 392, 262, 'sün: téli álomra készül', 'end') +
    L(130, 60, 70, 30, 'lehulló levelek', 'start'),
    'Őszi erdő: színes levelek hullanak, a gímszarvasbika bőg, a szajkó makkot visz, a mókus télire raktároz, a sün téli álomra készül');

  /* ---------- 14. Föld alatti hálózat ---------- */
  var p14 = K.svg(K.sky('#d8ecd8', '#f2f8f0') +
    oak(80, 150, 1.2) + spruce(320, 150, 1.6) + oak(200, 150, 1, '#6aa84a') +
    K.ground(150, { c: '#7aa84a', pat: 'grass' }) + soil(160) +
    '<path d="M0 160 H400" stroke="' + INK + '" stroke-width="1.2"/>' +
    [80, 200, 320].map(function (x) { return '<path d="M' + x + ' 160 C' + (x - 20) + ' 190 ' + (x - 40) + ' 210 ' + (x - 50) + ' 240 M' + x + ' 160 C' + (x + 16) + ' 190 ' + (x + 36) + ' 214 ' + (x + 50) + ' 236 M' + x + ' 160 V250" fill="none" stroke="' + BARK + '" stroke-width="4" stroke-linecap="round"/>'; }).join('') +
    '<g fill="none" stroke="#f4ecd8" stroke-width="1.4" opacity=".95">' + (function () { var g = '', i; for (i = 0; i < 18; i++) { var x1 = 20 + i * 21, y1 = 196 + (i % 4) * 14; g += '<path d="M' + x1 + ' ' + y1 + ' C' + (x1 + 10) + ' ' + (y1 - 14) + ' ' + (x1 + 20) + ' ' + (y1 + 18) + ' ' + (x1 + 34) + ' ' + (y1 + 4) + '"/>'; } return g; })() + '</g>' +
    bolete(140, 160, 0.7) + bolete(260, 162, 0.8) + bolete(370, 160, 0.6) +
    L(260, 130, 396, 90, 'gombák termőtestei', 'end') +
    L(150, 220, 200, 262, 'gombafonal-hálózat\na föld alatt', 'middle') +
    L(30, 238, 20, 196, 'fagyökerek', 'start'),
    'Az erdő talajában a gombafonalak hálózata összeköti a fák gyökereit; a felszínen a gombák termőtestei bújnak elő');

  S.addFuzet({
    id: 'erdo',
    order: 32,
    title: 'Az erdő élete',
    icon: '🌲',
    color: '#2f6b3a',
    blurb: 'Milyen szintjei vannak az erdőnek, mit mesél az évgyűrű, ki kit eszik a fák között, és miért nem növény a gomba?',
    cover: cover,
    links: [
      { href: '#/felfedezo/level', label: '🍃 A levél és a fotoszintézis – modell' },
      { href: '#/lecke/bio-alap/okologia', label: '🌳 Ökológia – biológia alapok' },
      { href: '#/lecke/termeszet/novenyek', label: '🌻 Növények – természetismeret' },
      { href: '#/fuzetek/novenyek', label: '🌿 Füzet: Növények' },
      { href: '#/fuzetek/allatok', label: '🦊 Füzet: Állatok' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Mi az az erdő?',
        text: [
          'Az **erdő** nem csupán sok fa egy helyen: egy hatalmas **közösség**, ahol fák, cserjék, virágok, gombák, állatok és apró élőlények élnek együtt, és szükségük van egymásra.',
          'Vannak **lombos erdők** (tölgyesek, bükkösök) és **fenyvesek**, és sok helyen **vegyes erdők**, ahol a kettő keveredik.',
          'Magyarország területének **több mint ötödét** borítja erdő.'
        ],
        art: p1, caption: 'Egy erdőrészlet lakói.',
        tudtad: 'Az erdő olyan, mint egy nagy szivacs: a talaja sok esővizet magába szív, és lassan engedi tovább a patakokba.'
      },
      {
        type: 'abra', title: 'Az erdő szintjei',
        art: p2, caption: 'Az erdő emeletei.',
        text: [
          'Az erdő olyan, mint egy **többemeletes ház**. Legfelül a fák koronája alkotja a **lombkoronaszintet**: itt fészkelnek a madarak. Alatta a bokrok, a **cserjék** szintje következik.',
          'Lent a fű és a virágok alkotják a **gyepszintet**, a talajt pedig a **mohaszint** borítja. A föld alatt, a **gyökérszintben** a gyökerek, a giliszták és a gombafonalak élnek.'
        ]
      },
      {
        type: 'kerdes', title: 'Lombos vagy tűlevelű?',
        text: [
          'A **lombos fáknak** széles, lapos levelük van, mint a **tölgynek**, a **bükknek** vagy a **juharnak**. Ősszel a leveleik színesre változnak, majd **lehullanak**, és a fa levél nélkül telel.',
          'A **tűlevelű fák**, például a **lucfenyő** és az **erdeifenyő**, keskeny, kemény **tűleveleket** viselnek, és **tobozokban** érlelik a magjukat.',
          'A legtöbb fenyő **örökzöld**: télen sem hullatja le a tűleveleit.'
        ],
        art: p3, caption: 'Tölgy és lucfenyő.',
        tudtad: 'A **vörösfenyő** kivétel: tűlevelű, mégis ősszel aranysárgára színeződik, és lehullatja a tűit.'
      },
      {
        type: 'kerdes', title: 'Hogyan ismerjük fel a fákat?',
        text: [
          'A fákat a **levelükről**, a **termésükről** és a **kérgükről** ismerhetjük fel. A tölgy levele **karéjos**, a termése a **makk**.',
          'A **bükk** levele sima szélű, a termése a háromélű **bükkmakk**, a kérge sima és szürke. A **juhar** levele tenyérre hasonlít, a termése a szárnyas **ikerlependék**, amely pörögve száll le, mint egy kis helikopter.',
          'A **nyírfát** messziről felismered fehér, fekete foltos kérgéről.'
        ],
        art: p4, caption: 'Levelek és termések.',
        tudtad: 'Ősszel gyűjts különböző leveleket, préseld ki őket két könyv között, és készíts belőlük **levélgyűjteményt**!'
      },
      {
        type: 'abra', title: 'Mit mesél az évgyűrű?',
        art: p5, caption: 'Egy fatörzs keresztmetszete.',
        text: [
          'A fa törzse minden évben egy új réteggel vastagodik. Tavasszal gyorsan nő, és **világos** fát növeszt, nyár végén lassabban, ezért az a rész **sötétebb**. Így alakul ki minden évben egy **évgyűrű**.',
          'Ha megszámolod egy kivágott fa évgyűrűit, megtudod, **hány éves** volt. A **széles** gyűrű jó, csapadékos évet, a **keskeny** gyűrű száraz, nehéz évet jelent.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan él egy fa?',
        text: [
          'A fa a **gyökereivel** vizet és ásványi anyagokat szív fel a talajból. A víz a törzsben felfelé jut egészen a levelekig.',
          'A **levelek** a **napfény** segítségével a levegő **szén-dioxidjából** és a vízből **cukrot** készítenek: ez a fa tápláléka. Ezt a folyamatot **fotoszintézisnek** hívjuk.',
          'Közben a levelek **oxigént** engednek a levegőbe, amelyet mi belélegzünk.'
        ],
        art: p6, caption: 'A fa „konyhája” a levélben van.',
        tudtad: 'Egy nagy fa egy nyári napon **több száz liter** vizet is elpárologtathat a levelein át.'
      },
      {
        type: 'abra', title: 'Ki kit eszik az erdőben?',
        art: p7, caption: 'Erdei táplálékhálózat.',
        text: [
          'A **növények** a napfényből készítenek táplálékot: ők a **termelők**. A makkot az **egér**, a levelet a **hernyó** eszi meg. Az egeret a **róka** és a **bagoly**, a hernyót a **cinege** zsákmányolja.',
          'Ha az élőlények elpusztulnak, a **lebontók**, például a gombák és a giliszták, tápanyaggá alakítják őket, és ezt a növények újra felhasználják. Így körbeér a kör!'
        ]
      },
      {
        type: 'kerdes', title: 'Kik takarítanak az erdőben?',
        text: [
          'Ősszel rengeteg levél hullik le. Mégsem fullad bele az erdő a falevélbe, mert vannak „takarítók”: a **lebontók**.',
          'A **giliszták**, az **ászkák**, az **ezerlábúak** apróra rágják a lehullott leveleket, a **gombák** és a parányi **baktériumok** pedig teljesen lebontják őket.',
          'Így lesz a régi levelekből sötét, termékeny föld, **humusz**, amely táplálja a fákat.'
        ],
        art: p8, caption: 'Az avar és a talaj lakói.',
        tudtad: 'A **giliszta** járataival fellazítja és levegőssé teszi a talajt, ezért a kertészek nagyon örülnek neki.'
      },
      {
        type: 'abra', title: 'Mi az a gomba?',
        art: p9, caption: 'Egy gomba felépítése.',
        text: [
          'A gomba **nem növény**, és nem is állat: a gombák külön csoportot alkotnak. Nincs zöld levelük, ezért nem tudnak napfényből táplálékot készíteni.',
          'Amit az erdőben látunk, az csak a gomba **termőteste**. A gomba igazi „teste” a föld alatt húzódó, vékony **gombafonalak** hálózata. Sok gomba a fák **gyökereivel** szövetkezik: vizet és ásványi anyagot ad a fának, és cukrot kap cserébe.'
        ]
      },
      {
        type: 'kerdes', title: 'Melyik gombát nem szabad megenni?',
        text: [
          'Sok gomba **ehető**, de vannak **halálosan mérgezők** is. A legveszélyesebb a **gyilkos galóca**: már egy kis darabja is életveszélyes.',
          'A gyilkos galócának zöldes-sárgás kalapja, **fehér lemezei**, gallérja és zsákszerű **bocskora** van. Könnyű összetéveszteni ehető gombákkal!',
          'Ezért a szabály: **csak olyan gombát egyél**, amelyet **gombaszakellenőr** megvizsgált. Ismeretlen gombát ne is kóstolj meg!'
        ],
        art: p10, caption: 'A gyilkos galóca.',
        tudtad: 'Gombaszedéskor a gombát egészben, a tönkje aljával együtt vidd ellenőrzésre, mert a bocskor fontos ismertetőjel.'
      },
      {
        type: 'kerdes', title: 'Kik laknak az erdőben?',
        text: [
          'A hazai erdőkben él a **gímszarvas**, az **őz** és a **vaddisznó**. A vaddisznó orrával túrja a földet, gyökereket, makkot és bogarakat keres.',
          'A **róka** ügyes vadász, a **mókus** fürgén ugrál az ágak között. Éjjel a **bagoly** vadászik: hangtalanul repül, és a sötétben is kiválóan hall.',
          'Az avarban a **sün** szuszog, és csigákat, bogarakat eszik.'
        ],
        art: p11, caption: 'Erdei állatok.',
        tudtad: 'A gímszarvasbika **minden évben** elhullajtja az agancsát késő télen vagy kora tavasszal, és újat növeszt helyette.'
      },
      {
        type: 'kerdes', title: 'Miért kopog a harkály?',
        text: [
          'A **harkály** erős, vésőszerű csőrével **lyukat vés** a fába. A fában bújó **rovarlárvákat** hosszú, ragadós nyelvével húzza ki.',
          'A harkály **odút** is váj magának, abban neveli a fiókáit. A régi odúkba később más madarak, sőt denevérek is beköltöznek.',
          'Tavasszal gyors **dobolással** jelzi a többi harkálynak: ez az ő területe!'
        ],
        art: p12, caption: 'Nagy fakopáncs munka közben.',
        tudtad: 'A harkály lábujjai közül kettő előre, kettő hátra néz, merev farktollaira pedig úgy támaszkodik, mint egy széken.'
      },
      {
        type: 'kerdes', title: 'Mi történik az erdőben ősszel?',
        text: [
          'Ősszel a lombos fák levelei **sárgák, pirosak, barnák** lesznek, majd lehullanak. A fák így készülnek fel a télre.',
          'Szeptemberben az erdő hangos a **szarvasbőgéstől**: a bikák mély hangon bőgnek, és megküzdenek egymással.',
          'A **mókus** és a **szajkó** makkot, diót rejteget télire. A **sün** levélkupacba bújik, és **téli álomra** szenderül.'
        ],
        art: p13, caption: 'Őszi erdő.',
        tudtad: 'A **szajkó** sok elrejtett makkról megfeledkezik: tavasszal ezekből új tölgyek csíráznak. Így a szajkó igazi erdőültető!'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🍄', t: 'Az egyik legnagyobb ismert élőlény egy **gomba** az Egyesült Államokban: gombafonalai a föld alatt kb. **9 km²**-en terülnek el.' },
          { icon: '🌲', t: 'A legöregebb ismert fák között van egy Kaliforniában élő **szálkásfenyő**: kb. **4800 éves**.' },
          { icon: '🌍', t: 'Magyarország területének **több mint ötöde** erdő, és a legtöbb hazai erdőben **tölgy** vagy **bükk** az uralkodó fa.' },
          { icon: '🐿️', t: 'A **mókus** télen nem alszik téli álmot: a nyáron és ősszel elrejtett élelmét keresi elő.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Mit mutat egy évgyűrű a fa törzsében?', options: ['Egy év növekedését', 'Egyetlen nap esőjét', 'A fa pontos magasságát', 'Az erdő nevét'], answer: 0, explain: 'A fa minden évben egy új évgyűrűt növeszt, ezért az évgyűrűkből megszámolhatjuk a korát.' },
      { q: 'Melyik fa termése a makk?', options: ['A lucfenyőé', 'A tölgyé', 'A nyírfáé', 'A juharé'], answer: 1, explain: 'A makk a tölgy termése; a bükk termése a bükkmakk.' },
      { q: 'Melyik erdei szint borítja közvetlenül a talaj felszínét?', options: ['Lombkoronaszint', 'Cserjeszint', 'Mohaszint', 'Felhőszint'], answer: 2, explain: 'A talajt a mohaszint borítja; fölötte a gyepszint, a cserjeszint és a lombkoronaszint következik.' },
      { q: 'Mit csinálnak a lebontók, például a gombák és a giliszták az erdőben?', options: ['Fákat vágnak ki, és elviszik őket', 'Az avart humusszá alakítják', 'Virágport gyűjtenek a méhek helyett', 'Télen elhordják a havat a fák alól'], answer: 1, explain: 'A lebontók a lehullott leveleket és az elhalt élőlényeket humusszá, tápanyaggá alakítják.' },
      { q: 'Miért kopácsol a harkály a fán?', options: ['Lárvát keres és odút váj', 'Mert fázik a lába', 'Így hívja haza a fiókákat', 'Le akarja törni a fát'], answer: 0, explain: 'A harkály rovarlárvákat keres a fában, odút váj, és dobolással jelzi a területét.' },
      { q: 'Melyik fa marad télen is zöld?', options: ['A kocsányos tölgy', 'A közönséges bükk', 'A lucfenyő', 'A fehér nyírfa'], answer: 2, explain: 'A lucfenyő örökzöld: télen sem hullatja le a tűleveleit.' }
    ],
    stickers: {
      read: { name: 'Tölgylevél', svg: '<g stroke="#2b2b2b" stroke-width="1.8" stroke-linejoin="round"><g transform="translate(42 48) rotate(-25) scale(1.25)"><path d="M0 30 C-3 26 -6 24 -8 22 C-14 22 -16 16 -10 13 C-17 11 -18 3 -11 2 C-17 -1 -16 -9 -9 -9 C-13 -14 -10 -21 -4 -19 C-5 -25 -2 -29 0 -30 C2 -29 5 -25 4 -19 C10 -21 13 -14 9 -9 C16 -9 17 -1 11 2 C18 3 17 11 10 13 C16 16 14 22 8 22 C6 24 3 26 0 30 Z" fill="#5f9a48"/><path d="M0 34 V-26" fill="none" stroke-width="1"/></g><path d="M66 62 C64 76 68 84 72 86 C76 84 80 76 78 62 Z" fill="#b8843a"/><path d="M63 62 C63 54 81 54 81 62 Z" fill="#8a6a3a"/><path d="M72 54 V48" stroke-width="2"/></g>' },
      quiz: { name: 'Vargánya', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><path d="M40 90 C34 74 36 60 40 54 H60 C64 60 66 74 60 90 Z" fill="#f0e4c4"/><path d="M14 56 C14 22 86 22 86 56 C70 62 30 62 14 56 Z" fill="#8a5a2a"/><path d="M28 38 C34 30 44 28 50 28" fill="none" stroke="#c89060" stroke-width="3" stroke-linecap="round"/><path d="M10 92 C30 86 70 86 90 92" fill="none" stroke="#4a8a3a" stroke-width="3"/></g>' }
    }
  });
})();
