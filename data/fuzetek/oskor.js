/* „Miért? Hogyan?” képes füzet – Az őskor: kőkorszak, tűz, barlangrajzok, földművelés, bronz és vas (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var FUR = '#8a6a3a', HIDE = '#b8905a', FLINT = '#8a8a9a', OCH = '#b8502a', CAVE = '#6a5a4a', SKIN = '#e0b08a';
  function f1(n) { return (+n).toFixed(1); }
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, rx, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function C(x, y, r, f, sw) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function E(x, y, rx, ry, f, sw) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#f6efe0', mix(c || '#f6efe0', -0.06)]) + '"/>'; }
  function arr(x1, y1, x2, y2, c, w, dash) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  function G(x, y, s, inner, rot, flip) { return '<g transform="translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + ' scale(' + (flip ? -s : s) + ' ' + s + ')" stroke="' + INK + '" stroke-width="' + f1(1.4 / s) + '" stroke-linejoin="round">' + inner + '</g>'; }
  /* ősember: K.human bőrruhában */
  function person(x, y, h, o) {
    o = o || {};
    var k = h / 100;
    return K.human(x, y, h, { c: o.c || HIDE, p: o.p || mix(FUR, -0.1), skin: SKIN, hair: o.hair || '#3a2a1a', arm: o.up ? 'up' : '' }) +
      '<path d="M' + f1(x - 12 * k) + ' ' + f1(y - 52 * k) + ' l' + f1(4 * k) + ' ' + f1(6 * k) + ' l' + f1(4 * k) + ' ' + f1(-6 * k) + ' l' + f1(4 * k) + ' ' + f1(6 * k) + ' l' + f1(4 * k) + ' ' + f1(-6 * k) + ' l' + f1(4 * k) + ' ' + f1(6 * k) + ' l' + f1(4 * k) + ' ' + f1(-6 * k) + '" fill="none" stroke="' + mix(o.c || HIDE, -0.4) + '" stroke-width="1.2"/>';
  }
  function fire(x, y, s) {
    return G(x, y, s, '<path d="M-22 0 L18 -10 M-18 -10 L22 0" stroke="#6a4a2a" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M-16 -4 C-20 -24 -4 -30 0 -50 C6 -36 22 -30 16 -4 Z" fill="' + K.grad('l', ['#ffd447', '#f08a2a', '#d8402a']) + '" stroke="#a8402a"/>' +
      '<path d="M-6 -6 C-8 -18 0 -22 2 -32 C6 -22 12 -16 8 -6 Z" fill="#fff0a0" stroke="none"/>' +
      [-30, -16, 16, 30].map(function (xx) { return '<ellipse cx="' + xx + '" cy="0" rx="8" ry="5" fill="' + K.ball('#9a9a9a', { k: 0.3 }) + '"/>'; }).join(''));
  }
  function mammoth(x, y, s, flip) {
    var c = '#7a4a2a';
    return G(x, y, s, '<path d="M-46 -30 L-48 0 H-34 L-32 -28 Z M-20 -28 L-20 0 H-6 L-6 -28 Z M28 -30 L28 0 H42 L42 -30 Z M48 -36 L52 0 H64 L62 -36 Z" fill="' + mix(c, -0.2) + '"/>' +
      '<path d="M-56 -40 C-64 -80 -40 -110 0 -112 C14 -126 40 -124 54 -108 C70 -100 76 -80 70 -64 C66 -50 60 -40 56 -36 C40 -22 -20 -22 -56 -40 Z" fill="' + K.body(c, { k: 0.3 }) + '"/>' +
      '<path d="M-56 -40 C-64 -80 -40 -110 0 -112 C14 -126 40 -124 54 -108 C70 -100 76 -80 70 -64 C66 -50 60 -40 56 -36 C40 -22 -20 -22 -56 -40 Z" fill="' + K.pat('fur', '#3a2010', { op: 0.6, s: 1.3 }) + '" stroke="none"/>' +
      '<path d="M-50 -34 l2 10 M-40 -30 l1 12 M-28 -28 l0 12 M-14 -26 l0 12 M30 -28 l0 12 M44 -30 l1 12" stroke="' + mix(c, -0.3) + '" stroke-width="2"/>' +
      '<path d="M58 -76 C72 -64 74 -44 72 -24 C72 -10 66 -6 62 -12 C64 -28 62 -46 52 -60 Z" fill="' + K.body(mix(c, -0.1), { k: 0.25 }) + '"/><path d="M62 -54 C80 -40 100 -40 106 -62 C108 -70 100 -72 98 -64 C94 -50 80 -50 64 -64 Z" fill="' + K.body('#f4ecd8', { k: 0.12 }) + '"/>' +
      '<circle cx="58" cy="-86" r="2.4" fill="#1d1d1d" stroke="none"/><path d="M40 -96 C34 -92 34 -84 40 -80 C44 -84 44 -92 40 -96 Z" fill="' + mix(c, -0.15) + '"/>' +
      '<path d="M-56 -40 C-62 -36 -64 -28 -62 -22" fill="none" stroke-width="2"/>', 0, flip);
  }
  function reindeer(x, y, s, flip, c) {
    c = c || '#9a7a5a';
    return G(x, y, s, '<path d="M-26 -28 L-28 0 H-23 L-20 -28 Z M-12 -28 L-12 0 H-7 L-6 -28 Z M14 -28 L16 0 H21 L20 -30 Z M24 -30 L28 0 H33 L30 -32 Z" fill="' + mix(c, -0.2) + '"/>' +
      '<path d="M-32 -32 C-34 -46 0 -50 24 -44 C28 -50 32 -60 36 -68 L46 -64 C46 -56 42 -46 36 -36 C30 -26 -24 -22 -32 -32 Z" fill="' + K.body(c, { k: 0.25 }) + '"/>' +
      '<path d="M36 -68 C38 -74 48 -76 52 -70 L56 -62 C52 -60 46 -62 44 -64 Z" fill="' + K.body(c) + '"/><circle cx="46" cy="-68" r="1.4" fill="#1d1d1d" stroke="none"/>' +
      '<path d="M42 -74 C36 -90 30 -96 22 -100 M38 -86 C32 -88 28 -86 26 -84 M46 -74 C52 -90 60 -96 68 -98 M56 -88 C60 -92 64 -92 66 -90" fill="none" stroke="#d8c8a8" stroke-width="3" stroke-linecap="round"/>', 0, flip);
  }
  function horseGlyph(x, y, s, c) {
    return G(x, y, s, '<path d="M-40 -18 C-44 -34 -20 -44 10 -40 C20 -50 30 -62 38 -64 C46 -64 50 -58 48 -52 C44 -50 40 -50 36 -46 C34 -36 32 -24 26 -16 L28 4 H22 L18 -12 C6 -10 -16 -10 -24 -12 L-28 4 H-34 L-32 -14 C-36 -14 -40 -16 -40 -18 Z" fill="' + c + '" stroke="none" opacity=".88"/>' +
      '<path d="M-40 -20 C-50 -20 -54 -10 -52 0" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/><path d="M14 -42 C20 -50 26 -58 34 -62" fill="none" stroke="#2a1a10" stroke-width="4"/>');
  }
  function bullGlyph(x, y, s, c) {
    return G(x, y, s, '<path d="M-50 -20 C-54 -40 -20 -50 20 -44 C30 -46 40 -46 46 -40 C52 -40 56 -34 54 -28 C50 -24 46 -24 44 -22 C40 -12 34 -8 30 -8 L32 8 H26 L22 -8 C0 -6 -20 -6 -34 -8 L-36 8 H-42 L-42 -10 C-46 -12 -50 -16 -50 -20 Z" fill="none" stroke="' + c + '" stroke-width="3.4"/>' +
      '<path d="M44 -42 C42 -56 50 -62 58 -60 M48 -40 C52 -52 62 -54 66 -50" fill="none" stroke="' + c + '" stroke-width="3"/><path d="M-20 -30 C-10 -36 4 -36 12 -30" fill="none" stroke="' + c + '" stroke-width="2"/>');
  }
  function deerGlyph(x, y, s, c) {
    return G(x, y, s, '<path d="M-30 -14 C-32 -26 -6 -30 14 -26 C20 -32 24 -40 28 -44 L34 -42 C34 -34 30 -26 26 -20 C22 -14 18 -12 14 -12 L16 4 H11 L8 -12 C-4 -10 -14 -10 -20 -12 L-22 4 H-27 L-26 -12 Z" fill="' + c + '" stroke="none" opacity=".85"/>' +
      '<path d="M30 -44 C26 -56 20 -62 12 -66 M26 -54 C22 -56 18 -54 16 -52 M32 -44 C38 -56 44 -60 52 -62 M40 -54 C44 -58 48 -58 50 -56" fill="none" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/>');
  }
  function handaxe(x, y, s, rot) {
    return G(x, y, s, '<path d="M0 -40 C14 -30 22 -6 18 14 C14 30 6 38 0 38 C-6 38 -14 30 -18 14 C-22 -6 -14 -30 0 -40 Z" fill="' + K.body(FLINT, { k: 0.3 }) + '"/>' +
      '<path d="M0 -40 L-4 -20 L4 -2 L-2 18 L0 38 M-14 -14 L-4 -20 M14 -16 L4 -2 M-18 8 L-2 18 M18 10 L4 -2 M-12 28 L-2 18" fill="none" stroke="' + mix(FLINT, -0.4) + '" stroke-width="1"/>', rot);
  }
  function arrowHead(x, y, s, rot) {
    return G(x, y, s, '<path d="M0 -20 L8 6 L3 4 L4 14 L-4 14 L-3 4 L-8 6 Z" fill="' + K.body('#5a5a6a', { k: 0.4 }) + '"/><path d="M0 -20 L0 10 M-5 -2 L0 2 L5 -2" fill="none" stroke="#9a9aaa" stroke-width=".8"/>', rot);
  }
  function harpoon(x, y, s, rot) {
    return G(x, y, s, '<path d="M-4 40 V-30 L0 -40 L4 -30 V40 Z" fill="' + K.body('#e8dcc0') + '"/><path d="M-4 -18 L-12 -10 L-4 -12 M-4 0 L-12 8 L-4 6 M4 -26 L12 -18 L4 -20 M4 -8 L12 0 L4 -2" fill="#e8dcc0"/>', rot);
  }
  function needle(x, y, s, rot) {
    return G(x, y, s, '<path d="M-2 -30 L0 34 L2 -30 C2 -34 -2 -34 -2 -30 Z" fill="#e8dcc0"/><ellipse cx="0" cy="-27" rx=".8" ry="2" fill="#5a4a3a" stroke="none"/>', rot);
  }
  function polishedAxe(x, y, s, rot) {
    return G(x, y, s, '<path d="M-4 40 L-2 -30 C-2 -36 6 -36 6 -30 L4 40 Z" fill="' + K.body('#9a6a3a') + '"/>' +
      '<path d="M-6 -20 C-24 -26 -34 -18 -36 -8 C-34 2 -24 8 -6 2 Z" fill="' + K.grad('l', ['#7a8a7a', '#3a4a3a'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '"/>' +
      '<path d="M-30 -14 C-28 -6 -28 -2 -30 4" fill="none" stroke="#c8d8c8" stroke-width="1.2"/><path d="M-6 -18 L8 -14 M-6 0 L8 -4" stroke="#6a4a2a" stroke-width="2"/>', rot);
  }
  function hut(x, y, s) {
    return G(x, y, s, '<path d="M-50 0 V-34 H50 V0 Z" fill="' + K.body('#c8a070', { k: 0.15 }) + '"/><path d="M-50 0 V-34 H50 V0 Z" fill="' + K.pat('cross', '#8a6a3a', { op: 0.45 }) + '" stroke="none"/>' +
      '<path d="M-60 -32 L0 -74 L60 -32 Z" fill="' + K.body('#d8b860', { k: 0.2 }) + '"/><path d="M-60 -32 L0 -74 L60 -32 Z" fill="' + K.pat('hatch', '#8a6a2a', { op: 0.5 }) + '" stroke="none"/>' +
      '<path d="M-10 0 V-24 H10 V0 Z" fill="#3a2a1a"/>');
  }
  function sheep(x, y, s, flip) {
    return G(x, y, s, '<path d="M-14 -8 V0 M-6 -8 V0 M8 -8 V0 M14 -8 V0" stroke-width="2.4"/>' +
      [[-14, -18], [-4, -22], [6, -20], [-10, -12], [2, -12], [12, -14]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" fill="' + K.ball('#f4f0e4', { k: 0.2 }) + '"/>'; }).join('') +
      '<ellipse cx="22" cy="-20" rx="6" ry="5" fill="#4a3a2a"/><circle cx="24" cy="-21" r="1.2" fill="#ffffff" stroke="none"/>', 0, flip);
  }
  function wheat(x, y, h) {
    var g = '<path d="M' + x + ' ' + y + ' Q' + (x + 2) + ' ' + (y - h * 0.5) + ' ' + x + ' ' + (y - h) + '" stroke="#b8902a" stroke-width="1.6" fill="none"/>', i;
    for (i = 0; i < 5; i++) g += '<ellipse cx="' + (x - 3) + '" cy="' + (y - h + 4 + i * 5) + '" rx="2.4" ry="3.6" fill="#e8c050" stroke="#8a6a1a" stroke-width=".6"/><ellipse cx="' + (x + 3) + '" cy="' + (y - h + 6 + i * 5) + '" rx="2.4" ry="3.6" fill="#e8c050" stroke="#8a6a1a" stroke-width=".6"/>';
    return g;
  }
  function pot(x, y, s) {
    return G(x, y, s, '<path d="M-14 -40 H14 C14 -34 26 -26 26 -14 C26 0 14 6 0 6 C-14 6 -26 0 -26 -14 C-26 -26 -14 -34 -14 -40 Z" fill="' + K.body('#b8703a', { k: 0.3 }) + '"/>' +
      '<path d="M-22 -22 C-10 -16 10 -16 22 -22 M-24 -12 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" fill="none" stroke="#6a3a1a" stroke-width="1.4"/>');
  }
  function caveBg(c) {
    return '<rect width="400" height="300" fill="' + K.grad('r', [mix(c || CAVE, 0.35), c || CAVE, mix(c || CAVE, -0.45)], { cx: 0.5, cy: 0.45, r: 0.75 }) + '"/>' +
      '<rect width="400" height="300" fill="' + K.pat('stones', mix(c || CAVE, -0.5), { op: 0.12, s: 2 }) + '"/>';
  }

  /* ---------- borító ---------- */
  var cover = K.svg(K.sky('#e8c8a0', '#f8ecd8') +
    '<path d="M0 190 C80 180 160 186 240 176 C300 170 360 176 400 172 V300 H0 Z" fill="' + K.grad('l', ['#c8b88a', '#9a8a5a']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    mammoth(320, 186, 0.6) + mammoth(372, 192, 0.4) +
    '<path d="M0 0 H180 C190 60 200 120 196 300 H0 Z" fill="' + K.grad('l', ['#8a7a6a', '#5a4a3a'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M30 300 C20 200 40 110 100 90 C150 80 170 160 166 300 Z" fill="' + K.grad('r', ['#5a3a20', '#1a120a'], { cx: 0.5, cy: 0.7, r: 0.7 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    horseGlyph(70, 150, 0.6, OCH) + bullGlyph(124, 132, 0.5, '#1d1d1d') +
    fire(240, 268, 1.1) + person(280, 276, 96, { up: true }) + person(196, 278, 70, { c: '#a88a5a' }) +
    '<path d="M300 270 L340 150" stroke="#6a4a2a" stroke-width="3"/><path d="M340 150 l-2 14 l8 -10 Z" fill="' + FLINT + '" stroke="' + INK + '"/>',
    'Borító: barlang bejárata barlangrajzokkal, előtte tűz és ősemberek lándzsával, a távolban gyapjas mamutok');

  /* ---------- 1. Régészet ---------- */
  var LAY = [['#6a8a4a', 'mai talaj'], ['#a8804a'], ['#c8a060'], ['#8a6a4a'], ['#b8986a']];
  var p1 = K.svg(K.sky('#cfe4f4', '#f4f8fb') +
    '<path d="M0 90 H400 V300 H0 Z" fill="#8a6a4a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 90 H400 V104 H0 Z" fill="' + K.grad('l', ['#7aa84a', '#5a8a3a']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 104 H400 V150 H0 Z" fill="' + K.grad('l', ['#a8804a', '#987040']) + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M0 150 H400 V206 H0 Z" fill="' + K.grad('l', ['#c8a060', '#b89050']) + '" stroke="' + INK + '" stroke-width="1"/><path d="M0 150 H400 V206 H0 Z" fill="' + K.pat('sand', '#7a5a2a', { op: 0.4 }) + '"/>' +
    '<path d="M0 206 H400 V300 H0 Z" fill="' + K.grad('l', ['#8a6a4a', '#6a4a2a']) + '" stroke="' + INK + '" stroke-width="1"/><path d="M0 206 H400 V300 H0 Z" fill="' + K.pat('stones', '#4a3a2a', { op: 0.3 }) + '"/>' +
    '<path d="M150 128 l14 -4 l6 8 l-10 6 Z" fill="' + K.body('#b8703a') + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M152 130 l14 -3" stroke="#6a3a1a" stroke-width="1"/>' +
    polishedAxe(250, 180, 0.6, 80) + handaxe(120, 250, 0.7, 60) + '<path d="M290 254 C300 246 320 246 330 254 C340 250 344 258 336 262 C320 258 300 258 290 262 C282 260 282 252 290 254 Z" fill="#f4ecd8" stroke="' + INK + '" stroke-width="1.2"/>' +
    person(330, 90, 70, { c: '#3a78c8', p: '#5a5a4a' }).replace(SKIN, '#f1c7a1') + '<path d="M344 60 L364 76" stroke="#7a5233" stroke-width="3"/><path d="M362 74 l8 6 l-2 4 l-8 -6 Z" fill="#d8c8a8" stroke="' + INK + '"/>' +
    arr(30, 120, 30, 280, '#ffffff', 3) +
    L(330, 30, 280, 24, 'régész', 'end') + L(368, 80, 386, 50, 'ecset', 'end') +
    L(162, 126, 200, 120, 'cseréptöredék', 'start') + L(250, 176, 300, 170, 'csiszolt kőbalta', 'start') +
    L(120, 250, 170, 236, 'pattintott kőeszköz', 'start') + L(312, 252, 340, 280, 'állatcsont', 'start') +
    T(56, 200, 'egyre\nrégebbi', { s: 12.5, w: 700, c: '#ffffff', a: 'start' }),
    'A föld rétegeinek keresztmetszete: felül a régész ecsettel dolgozik; lejjebb cseréptöredék, csiszolt kőbalta, a legmélyebb rétegben pattintott kőeszköz és állatcsont');

  /* ---------- 2. Idővonal rajza ---------- */
  var p2 = K.svg(paper() +
    '<path d="M20 150 H380" stroke="' + INK + '" stroke-width="3"/>' + arr(360, 150, 390, 150, INK, 3) +
    handaxe(40, 110, 0.7) + fire(100, 124, 0.6) + horseGlyph(165, 116, 0.42, OCH) + wheat(230, 130, 40) + wheat(240, 130, 36) +
    G(300, 126, 0.8, '<path d="M-3 0 V-40 L0 -50 L3 -40 V0 Z" fill="' + K.body('#c8903a', { k: 0.4 }) + '"/><path d="M-10 0 H10 V4 H-10 Z M-2 4 V14 H2 V4 Z" fill="#8a5a2a"/>') +
    G(356, 126, 0.8, '<path d="M-3 0 V-40 L0 -50 L3 -40 V0 Z" fill="' + K.body('#7a7a8a', { k: 0.4 }) + '"/><path d="M-10 0 H10 V4 H-10 Z M-2 4 V14 H2 V4 Z" fill="#5a4a3a"/>') +
    [40, 100, 165, 235, 300, 356].map(function (x) { return C(x, 150, 5, '#ffffff', 1.4); }).join('') +
    T(40, 176, 'kőeszköz', { s: 12, w: 700 }) + T(100, 194, 'tűz', { s: 12, w: 700 }) + T(165, 176, 'barlang-', { s: 12, w: 700 }) + T(165, 190, 'rajz', { s: 12, w: 700 }) +
    T(235, 194, 'földművelés', { s: 12, w: 700 }) + T(300, 176, 'bronz', { s: 12, w: 700 }) + T(356, 194, 'vas', { s: 12, w: 700 }) +
    T(60, 240, '◀ régebben', { s: 12.5, c: '#5a4a3a' }) + T(330, 240, 'később ▶', { s: 12.5, c: '#5a4a3a' }) +
    L(40, 150, 40, 270, 'több millió éve', 'start') + L(356, 150, 356, 270, 'kb. 2800 éve', 'end'),
    'Időszalag rajzokkal: kőeszköz, tűz, barlangrajz, földművelés, bronz kard és vaskard egymás után');

  /* ---------- 3. A kőkorszak eszközei ---------- */
  var p3 = K.svg(paper('#efe6d4') + '<rect x="10" y="10" width="380" height="280" rx="10" fill="' + K.grad('l', ['#e8dcc4', '#d8c8a8']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    handaxe(70, 110, 1.5) + arrowHead(170, 80, 1.6) + harpoon(240, 120, 1.4, 20) + needle(300, 110, 1.4, 30) + polishedAxe(330, 220, 1.3, -10) +
    '<path d="M120 200 C130 180 170 176 190 186 C200 200 190 220 170 222 C150 224 126 218 120 200 Z" fill="' + K.body(FLINT, { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M124 204 C140 214 168 216 186 206" fill="none" stroke="#c8c8d8" stroke-width="1.2"/>' +
    '<path d="M40 240 L100 256 M100 256 l-10 -10 l16 6 Z" stroke="#7a5233" stroke-width="4"/>' +
    T(200, 36, 'Pattintott és csiszolt eszközök', { s: 14, w: 700 }) +
    L(70, 150, 60, 196, 'kézibalta', 'middle') + L(170, 70, 130, 50, 'nyílhegy', 'end') + L(246, 104, 270, 60, 'csontszigony', 'start') +
    L(304, 100, 350, 130, 'csonttű', 'start') + L(330, 240, 330, 270, 'csiszolt kőbalta', 'middle') + L(160, 220, 150, 268, 'kaparó', 'middle'),
    'Kőkorszaki eszközök: pattintott kézibalta, nyílhegy, csontszigony, csonttű, kaparó és nyélbe foglalt csiszolt kőbalta');

  /* ---------- 4. Pattintás ---------- */
  function hand(x, y, s, rot, flip) {
    return G(x, y, s, '<path d="M-30 10 C-34 -6 -20 -20 0 -20 C14 -20 26 -14 30 -4 C32 4 26 12 18 12 L-30 22 Z" fill="' + K.body(SKIN, { k: 0.2 }) + '"/><path d="M0 -20 C4 -10 4 -2 0 6 M12 -18 C16 -8 16 0 12 8" fill="none" stroke-width="1"/>', rot, flip);
  }
  var p4 = K.svg(paper('#f2e8d6') +
    '<path d="M0 240 H400 V300 H0 Z" fill="' + K.grad('l', ['#b8986a', '#8a6a4a']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M150 180 C140 150 160 120 200 118 C240 116 262 140 258 176 C254 200 220 214 196 212 C170 210 156 200 150 180 Z" fill="' + K.body(FLINT, { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M170 134 L186 160 L174 190 M220 124 L210 154 L236 176" fill="none" stroke="' + mix(FLINT, -0.4) + '" stroke-width="1.2"/>' +
    hand(210, 226, 1.4, -10) +
    '<path d="M250 70 C270 56 300 60 306 80 C312 100 290 112 270 108 C252 104 242 88 250 70 Z" fill="' + K.body('#a89a7a', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.5"/>' + hand(292, 104, 1.1, 150, true) +
    arr(254, 100, 232, 128, '#d8322a', 3) +
    '<path d="M140 120 l-14 -6 l4 -10 l14 4 Z M120 150 l-16 2 l0 -10 l14 -2 Z M150 96 l-6 -12 l10 -4 l4 12 Z" fill="' + K.body('#b8b8c8') + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M128 112 l-18 -12 M116 148 l-20 0 M150 92 l-8 -16" stroke="#d8322a" stroke-width="1.6" stroke-dasharray="3 3"/>' +
    L(280, 74, 340, 40, 'ütőkő', 'start') + L(200, 160, 300, 170, 'kovakő', 'start') +
    L(120, 146, 60, 180, 'lepattanó\nszilánkok', 'middle') + L(152, 176, 90, 236, 'éles él', 'end') + L(216, 226, 300, 260, 'a kéz tartja', 'start'),
    'Pattintás: egy kemény ütőkővel a kovakő széléhez ütnek, éles szilánkok pattannak le, így éles él keletkezik');

  /* ---------- 5. Tűzgyújtás ---------- */
  var p5 = K.svg(K.sky('#3a3050', '#c8906a') +
    '<path d="M0 220 H400 V300 H0 Z" fill="' + K.grad('l', ['#8a6a4a', '#5a4a3a']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M60 240 H240 V256 H60 Z" fill="' + K.body('#a8743a') + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M60 240 H240 V256 H60 Z" fill="' + K.pat('wood', '#6a4a2a', { op: 0.5 }) + '"/>' +
    '<path d="M144 238 C142 232 150 228 156 234" fill="#3a2a1a" stroke="' + INK + '"/>' +
    '<path d="M147 236 L151 100" stroke="#7a5233" stroke-width="6" stroke-linecap="round"/><path d="M147 236 L151 100" stroke="#a8743a" stroke-width="3.6" stroke-linecap="round"/>' +
    hand(120, 140, 1, 0) + hand(180, 146, 1, 0, true) +
    '<path d="M124 158 C110 166 108 176 116 184 M176 162 C192 170 192 182 184 188" fill="none" stroke="#d8322a" stroke-width="2"/><path d="M116 184 l-2 -8 l8 4 Z M184 188 l-6 -6 l8 0 Z" fill="#d8322a"/>' +
    '<path d="M156 232 C150 220 162 214 156 200 C168 206 168 216 164 226" fill="none" stroke="#d8d0c8" stroke-width="3" opacity=".9"/>' +
    '<path d="M164 244 C176 236 196 238 206 246 C196 252 176 252 164 244 Z" fill="#d8c070" stroke="' + INK + '" stroke-width="1"/>' +
    fire(310, 234, 1.4) +
    L(151, 110, 100, 70, 'fúrópálca', 'end') + L(90, 248, 40, 280, 'puha fadarab', 'start') +
    L(160, 210, 210, 170, 'füst és parázs', 'start') + L(196, 246, 250, 280, 'száraz fű, tapló', 'start') + L(310, 200, 330, 120, 'tábortűz', 'middle'),
    'Tűzgyújtás fúrással: két tenyér között gyorsan pörgetett fúrópálca egy puha fadarabon; a súrlódástól parázs és füst keletkezik, amely meggyújtja a száraz füvet');

  /* ---------- 6. Vadászók, gyűjtögetők ---------- */
  function bush(x, y, s) {
    return G(x, y, s, [[-16, -14, 16], [2, -22, 18], [18, -12, 14]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + K.ball('#5a8a3a', { k: 0.3 }) + '"/>'; }).join('') +
      '<g fill="#3a3aa8" stroke-width=".6">' + [[-12, -16], [-6, -22], [6, -26], [12, -14], [0, -12], [-18, -8]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6"/>'; }).join('') + '</g>');
  }
  var p6 = K.svg(K.sky('#b8d4e8', '#f4ecd8') +
    '<path d="M0 120 L60 90 L120 110 L200 80 L280 104 L340 86 L400 100 V160 H0 Z" fill="' + K.grad('l', ['#a8b0c0', '#8890a0']) + '" stroke="' + INK + '" stroke-width="1"/>' +
    K.ground(170, { c: '#a8b878', pat: 'grass' }) +
    reindeer(300, 230, 1.1) + reindeer(360, 220, 0.8, false, '#8a6a4a') +
    person(170, 258, 90, { up: true }) + '<path d="M184 150 L250 196" stroke="#6a4a2a" stroke-width="3"/><path d="M250 196 l-12 -2 l6 -8 Z" fill="' + FLINT + '" stroke="' + INK + '"/>' +
    person(120, 262, 84) + '<path d="M106 268 L96 150" stroke="#6a4a2a" stroke-width="3"/><path d="M96 150 l-3 12 l8 -2 Z" fill="' + FLINT + '" stroke="' + INK + '"/>' +
    bush(50, 270, 1.3) + person(60, 282, 70, { c: '#c8a070' }) +
    '<path d="M76 262 C74 276 94 276 92 262 Z" fill="' + K.body('#b88a4a') + '" stroke="' + INK + '" stroke-width="1"/>' +
    L(230, 186, 250, 130, 'lándzsa', 'middle') + L(300, 200, 330, 150, 'rénszarvas', 'start') +
    L(126, 214, 20, 160, 'bőrből varrt ruha', 'start') + L(44, 248, 20, 210, 'bogyók gyűjtése', 'start') + L(84, 268, 120, 290, 'gyűjtőedény', 'start'),
    'Vadászó-gyűjtögetők: két vadász lándzsával rénszarvasokat követ, egy asszony bogyót gyűjt egy bokorról');

  /* ---------- 7. Lascaux ---------- */
  var p7 = K.svg(caveBg('#a8805a') +
    '<path d="M0 0 H400 V60 C300 40 100 40 0 60 Z" fill="' + K.grad('l', ['#5a4030', '#7a5a40']) + '" stroke="' + INK + '" stroke-width="1"/>' +
    horseGlyph(110, 130, 1.1, '#b8502a') + bullGlyph(250, 120, 1.2, '#1d1d1d') + deerGlyph(330, 200, 0.9, '#8a3a1a') + horseGlyph(190, 196, 0.7, '#c8902a') +
    '<path d="M20 300 L40 210 M90 300 L70 210 M30 250 H80 M36 226 H74" stroke="#6a4a2a" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M28 210 H84 V200 H28 Z" fill="' + K.body('#8a6a3a') + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    G(70, 196, 1, '<path d="M-10 0 C-12 -8 12 -8 10 0 C8 4 -8 4 -10 0 Z" fill="' + K.body('#a8a090') + '"/><path d="M0 -6 C4 -14 2 -20 0 -24 C-2 -20 -4 -14 0 -6 Z" fill="#ffd447" stroke="#c9861a"/>') +
    L(110, 110, 70, 80, 'ló', 'end') + L(250, 110, 270, 76, 'őstulok', 'start') + L(340, 190, 370, 150, 'szarvas', 'end') +
    L(70, 186, 130, 250, 'kőmécses\n(állati zsír)', 'start') + L(40, 240, 16, 286, 'állvány', 'start') + L(196, 188, 240, 270, 'okker és faszén', 'start'),
    'A Lascaux-barlang falára festett állatok mintájára: vörös ló, fekete őstulok, szarvas; elöl faállvány és kőmécses, amellyel a festők világítottak');

  /* ---------- 8. Festékek ---------- */
  var p8 = K.svg(caveBg('#b89a7a') +
    '<path d="M240 60 C250 40 280 36 290 56 L296 100 L310 70 C316 60 326 66 322 76 L310 120 L330 104 C338 98 344 106 338 114 L306 150 C296 166 270 170 256 156 L230 120 C226 110 236 104 242 110 L254 124 Z" fill="none" stroke="none"/>' +
    (function () { var g = '', i; for (i = 0; i < 80; i++) { var a = i * 2.4, r = 40 + (i % 7) * 6; g += '<circle cx="' + f1(290 + Math.cos(a) * r) + '" cy="' + f1(110 + Math.sin(a) * r * 0.9) + '" r="' + (1.6 + i % 3) + '" fill="#b8402a" opacity=".55"/>'; } return g; })() +
    '<path d="M262 160 C254 130 260 90 266 70 C270 60 278 62 278 72 L280 110 L286 64 C288 54 298 56 298 66 L296 110 L304 72 C306 62 316 64 314 74 L308 116 L318 96 C322 88 332 92 328 102 L314 150 C308 166 290 172 274 168 Z" fill="' + K.grad('l', ['#c8a888', '#b89a7a']) + '" stroke="' + mix('#b89a7a', -0.3) + '" stroke-width="1"/>' +
    '<path d="M30 250 C30 220 110 220 110 250 C110 266 30 266 30 250 Z" fill="' + K.body('#e8dcc8') + '" stroke="' + INK + '" stroke-width="1.4"/><ellipse cx="70" cy="244" rx="30" ry="10" fill="' + K.ball(OCH, { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M130 260 l30 -16 l14 12 l-28 18 Z" fill="' + K.body('#1d1d1d', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M190 270 C190 250 250 248 252 268 C254 282 192 284 190 270 Z" fill="' + K.body('#9a9a8a') + '" stroke="' + INK + '" stroke-width="1.4"/><ellipse cx="220" cy="262" rx="12" ry="7" fill="' + K.ball('#e8b030') + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M150 150 L230 120" stroke="#d8c8a8" stroke-width="5" stroke-linecap="round"/><path d="M150 150 L230 120" stroke="' + INK + '" stroke-width="1" fill="none"/>' +
    L(70, 244, 40, 200, 'vörös okker', 'start') + L(152, 262, 150, 290, 'faszén', 'end') + L(220, 262, 250, 230, 'sárga okker', 'start') +
    L(190, 134, 120, 100, 'fújócső', 'end') + L(300, 68, 392, 40, 'kézlenyomat', 'end') + L(220, 276, 290, 290, 'dörzskő', 'start'),
    'Az ősi festők eszközei: kagylóban vörös okker, faszéndarab, dörzskő sárga okkerrel, fújócső, és a falon festékkel körbefújt kézlenyomat');

  /* ---------- 9. A gyapjas mamut ---------- */
  var p9 = K.svg(K.sky('#c8d8e8', '#f4f4f0') +
    '<path d="M0 220 C100 210 300 214 400 208 V300 H0 Z" fill="' + K.grad('l', ['#eef2f4', '#c8d0d8']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M280 80 l3 6 M60 60 l3 6 M340 40 l3 6 M120 30 l3 6 M380 120 l3 6" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>' +
    K.shadow(190, 254, 110, 8) + mammoth(180, 250, 1.75) +
    person(370, 252, 40) +
    L(130, 110, 80, 50, 'hosszú, gyapjas szőr', 'middle') + L(196, 58, 240, 24, 'púp: zsírtartalék', 'start') +
    L(250, 104, 310, 90, 'kicsi fül', 'start') + L(318, 162, 360, 160, 'hajlott\nagyar', 'start') +
    L(298, 206, 330, 270, 'ormány', 'middle') + L(80, 190, 30, 220, 'rövid\nfarok', 'middle') + L(370, 214, 380, 180, 'ember', 'end'),
    'Felcímkézett gyapjas mamut: hosszú gyapjas szőr, zsírpúp, kicsi fül, hosszú hajlott agyar, ormány, rövid farok; mellette egy ember a méretek összehasonlításához');

  /* ---------- 10. Földművelés ---------- */
  var p10 = K.svg(K.sky('#b8dcf0', '#f8f0dc') +
    '<path d="M0 160 C100 150 300 156 400 150 V300 H0 Z" fill="' + K.grad('l', ['#a8c070', '#7a9a4a']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M180 170 H400 V250 H180 Z" fill="' + K.grad('l', ['#c8a050', '#a88040']) + '" stroke="' + INK + '" stroke-width="1"/>' +
    (function () { var g = '', i; for (i = 0; i < 26; i++) g += wheat(190 + i * 8, 250 - (i % 3) * 4, 50 + (i % 4) * 6); return g; })() +
    hut(80, 190, 0.9) + sheep(60, 262, 1.1) + sheep(120, 272, 0.9, true) +
    person(250, 280, 80) + '<path d="M266 220 C276 214 286 216 290 226" fill="none" stroke="#7a5233" stroke-width="3"/><path d="M276 214 C286 206 298 212 300 222" fill="none" stroke="' + FLINT + '" stroke-width="3"/>' +
    '<path d="M310 286 C310 270 370 270 372 286 Z" fill="' + K.body('#9a9a8a') + '" stroke="' + INK + '" stroke-width="1.2"/><ellipse cx="340" cy="274" rx="14" ry="5" fill="' + K.body('#7a7a6a') + '" stroke="' + INK + '"/>' +
    pot(160, 282, 0.7) +
    L(240, 140, 220, 110, 'búza', 'middle') + L(290, 214, 340, 160, 'sarló\nkőpengével', 'middle') + L(60, 250, 20, 230, 'juh', 'start') +
    L(340, 274, 380, 240, 'őrlőkő', 'end') + L(160, 270, 100, 280, 'agyagedény', 'end') + L(70, 150, 14, 96, 'vesszőből font ház', 'start'),
    'Az első földművesek: búzamező, aratás kőpengéjű sarlóval, juhok, vesszőből font ház, őrlőkő és díszített agyagedény');

  /* ---------- 11. Lakóhelyek ---------- */
  function pan(x, inner, name) { return '<rect x="' + x + '" y="30" width="122" height="200" rx="8" fill="' + K.grad('l', ['#cfe4f4', '#f4ecd8']) + '" stroke="' + INK + '" stroke-width="1.4"/>' + inner + T(x + 61, 252, name, { s: 13, w: 700 }); }
  var p11 = K.svg(paper() +
    pan(8, '<path d="M9 120 C30 90 100 80 129 110 V229 H9 Z" fill="' + K.grad('l', ['#9a8a7a', '#6a5a4a']) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M30 229 C30 180 50 150 70 150 C90 150 104 180 104 229 Z" fill="' + K.grad('r', ['#5a3a20', '#1a120a'], { cx: 0.5, cy: 0.8, r: 0.7 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' + fire(68, 226, 0.4), 'barlang') +
    pan(139, '<path d="M140 229 V200 H260 V229 Z" fill="' + K.grad('l', ['#c8b890', '#a89870']) + '" stroke="' + INK + '" stroke-width="1"/>' +
      '<path d="M154 214 C150 160 250 160 246 214 Z" fill="' + K.body('#9a7a5a', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M154 214 C150 160 250 160 246 214 Z" fill="' + K.pat('fur', '#4a3a2a', { op: 0.6 }) + '" stroke="none"/>' +
      '<path d="M166 214 C170 196 176 186 182 180 M234 214 C230 196 224 186 218 180 M188 180 C196 170 206 170 214 180" fill="none" stroke="#f4ecd8" stroke-width="5" stroke-linecap="round"/>' +
      [[160, 216], [176, 218], [196, 219], [216, 219], [236, 216]].map(function (p) { return E(p[0], p[1], 8, 4, '#f4ecd8', 1); }).join('') + '<path d="M192 214 V196 H208 V214 Z" fill="#2a1a10"/>', 'mamutcsont-kunyhó') +
    pan(270, '<path d="M271 229 V200 H391 V229 Z" fill="' + K.grad('l', ['#a8c070', '#7a9a4a']) + '" stroke="' + INK + '" stroke-width="1"/>' + hut(331, 212, 0.9), 'tapasztott ház') +
    L(70, 170, 70, 70, 'menedék a\nszél ellen', 'middle') + L(176, 190, 170, 120, 'mamutcsontok', 'middle') + L(226, 180, 236, 70, 'állatbőr', 'middle') +
    L(310, 190, 300, 120, 'vesszőfonat\nsárral', 'middle') + L(331, 160, 370, 80, 'nádtető', 'end'),
    'Háromféle őskori lakóhely: barlang tűzzel, mamutcsontból és bőrből épített kunyhó, sárral tapasztott, vesszőfonatos ház nádtetővel');

  /* ---------- 12. Bronzöntés ---------- */
  var p12 = K.svg(caveBg('#7a6a5a') +
    '<path d="M0 230 H400 V300 H0 Z" fill="' + K.grad('l', ['#8a7a6a', '#5a4a3a']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    fire(90, 236, 1.3) +
    '<path d="M60 190 H120 L112 220 H68 Z" fill="' + K.body('#9a6a4a') + '" stroke="' + INK + '" stroke-width="1.4"/><ellipse cx="90" cy="190" rx="30" ry="6" fill="' + K.grad('l', ['#ffe070', '#f08a2a']) + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M170 230 H300 V250 H170 Z" fill="' + K.body('#a8a090') + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M180 236 H290" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M196 236 L266 234 L276 238 L266 242 L196 240 Z" fill="' + K.grad('l', ['#ffd060', '#e87a2a']) + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M150 120 H200 L194 146 H156 Z" fill="' + K.body('#9a6a4a') + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M196 140 C206 150 210 180 208 232" fill="none" stroke="#f0a030" stroke-width="5"/>' +
    '<path d="M130 132 H150 M200 132 H240" stroke="#6a4a2a" stroke-width="4" stroke-linecap="round"/>' +
    G(340, 200, 1, '<path d="M-4 -60 V40 M4 -60 V40" stroke="none"/><path d="M-3 30 V-56 L0 -66 L3 -56 V30 Z" fill="' + K.body('#c8903a', { k: 0.45 }) + '"/><path d="M-12 30 H12 V36 H-12 Z M-3 36 V54 H3 V36 Z" fill="#8a5a2a"/>') +
    '<path d="M360 250 C350 230 366 214 380 220 L376 250 Z" fill="' + K.body('#c8903a', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    T(90, 40, 'réz + ón = bronz', { s: 16, w: 700, c: '#ffffff' }) +
    L(90, 200, 40, 150, 'olvasztó-\ntégely', 'middle') + L(206, 190, 250, 160, 'olvadt bronz', 'start') +
    L(280, 246, 300, 276, 'öntőforma', 'start') + L(340, 160, 330, 100, 'kész bronzkard', 'middle') + L(370, 232, 392, 200, 'balta', 'end'),
    'Bronzöntés: tűz fölött olvasztótégely; az olvadt bronzot egy kőből faragott öntőformába öntik; mellette kész bronzkard és balta');

  /* ---------- 13. Vaskovács ---------- */
  var p13 = K.svg(caveBg('#5a4a40') +
    '<path d="M0 240 H400 V300 H0 Z" fill="' + K.grad('l', ['#6a5a4a', '#3a2a20']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M20 240 V170 C20 150 100 150 100 170 V240 Z" fill="' + K.body('#8a6a5a') + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M40 240 V200 C40 186 80 186 80 200 V240 Z" fill="' + K.grad('r', ['#ffe070', '#f08a2a', '#a82a1a'], { cx: 0.5, cy: 0.7 }) + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M180 240 L190 200 H250 L260 240 Z" fill="' + K.body('#7a5233') + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M160 200 C170 186 200 180 270 182 L300 190 L270 200 Z" fill="' + K.body('#4a4a5a', { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M196 186 H244 L240 180 H200 Z" fill="' + K.grad('l', ['#fff0a0', '#ff8a2a']) + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M150 190 L198 184" stroke="#3a3a3a" stroke-width="3"/><path d="M150 196 L198 186" stroke="#3a3a3a" stroke-width="3"/>' +
    person(330, 250, 110, { up: true, c: '#7a5a3a' }) + '<path d="M354 132 L262 152" stroke="#6a4a2a" stroke-width="4"/><path d="M262 140 h-14 v26 h14 Z" fill="' + K.body('#4a4a5a') + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M300 236 h30 v-24 h-30 Z" fill="' + K.body('#6a5a4a') + '" stroke="' + INK + '" stroke-width="1.2"/><ellipse cx="315" cy="212" rx="15" ry="4" fill="#5a8ab0" stroke="' + INK + '"/>' +
    '<g fill="#ffd447" stroke="none"><circle cx="230" cy="166" r="2"/><circle cx="214" cy="160" r="1.6"/><circle cx="242" cy="156" r="1.6"/><circle cx="222" cy="150" r="1.2"/></g>' +
    L(220, 184, 200, 110, 'izzó vas', 'middle') + L(254, 150, 260, 100, 'kalapács', 'middle') + L(200, 192, 130, 270, 'üllő', 'middle') +
    L(156, 192, 110, 150, 'fogó', 'end') + L(60, 220, 60, 120, 'kovácstűz', 'middle') + L(315, 212, 380, 280, 'hűtővíz', 'end'),
    'Vaskovács munka közben: a kovácstűzben izzított vasat fogóval az üllőre teszi, és kalapáccsal formálja; mellette hűtővíz');

  /* ---------- 14. Ötzi ---------- */
  var p14 = K.svg(K.sky('#b8d4ec', '#f4f8fb') +
    '<path d="M0 200 L80 90 L140 150 L220 60 L300 140 L360 100 L400 130 V300 H0 Z" fill="' + K.grad('l', ['#d8e4ee', '#9aa8b8']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M80 90 L100 116 L120 110 L140 150 L112 128 Z M220 60 L240 96 L262 90 L300 140 L250 110 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M0 240 C100 230 300 236 400 226 V300 H0 Z" fill="' + K.grad('l', ['#f4f8fb', '#d8e0e8']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    K.human(200, 280, 150, { c: '#8a7a4a', p: '#6a5a3a', skin: SKIN, hair: '#3a2a1a' }) +
    '<path d="M176 150 C170 190 170 220 178 236 H222 C230 220 230 190 224 150 C212 140 188 140 176 150 Z" fill="' + K.body('#a8984a', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M178 160 v70 M188 156 v78 M198 154 v80 M208 154 v80 M218 158 v74" stroke="#7a6a2a" stroke-width="1.2"/>' +
    '<path d="M186 140 C184 124 216 124 214 140 C206 136 194 136 186 140 Z" fill="' + K.body('#5a3a2a') + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M188 132 C194 122 206 122 212 132" fill="none" stroke="#3a2a1a" stroke-width="3"/>' +
    '<path d="M150 100 C160 160 160 220 150 270" fill="none" stroke="#6a4a2a" stroke-width="4"/>' +
    '<path d="M234 190 L262 150" stroke="#7a5233" stroke-width="4" stroke-linecap="round"/><path d="M256 146 l12 -2 l4 10 l-10 4 Z" fill="' + K.body('#c8703a', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    L(198, 132, 250, 100, 'medvebőr sapka', 'start') + L(150, 160, 90, 150, 'íj', 'end') + L(264, 152, 320, 180, 'rézbalta', 'start') +
    L(210, 190, 250, 250, 'fűből font köpeny', 'start') + L(100, 140, 60, 70, 'Alpok', 'middle'),
    'Ötzi, a jégember mintájára: medvebőr sapka, fűből font köpeny, íj és rézbalta, mögötte az Alpok havas csúcsai');

  S.addFuzet({
    id: 'oskor',
    order: 36,
    title: 'Az őskor',
    icon: '🦣',
    color: '#7a4a2a',
    blurb: 'Hogyan készült a kőbalta, hogyan gyújtottak tüzet az ősemberek, mit festettek a barlangok falára, és mikor jött a bronz és a vas?',
    cover: cover,
    links: [
      { href: '#/lecke/tori-alap/oskor-civilizaciok', label: '📜 Őskor és az első civilizációk – lecke' },
      { href: '#/lecke/tortenelem/okor', label: '🏛️ Az ókor – történelem lecke' },
      { href: '#/idovonal', label: '⏳ Idővonal-játék' },
      { href: '#/fuzetek/barlangok', label: '🦇 Füzet: Barlangok' },
      { href: '#/fuzetek/okori-egyiptom', label: '🏺 Füzet: Az ókori Egyiptom' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Mi az őskor?',
        text: [
          'Az **őskor** az emberiség történetének leghosszabb része: az első emberektől addig tart, amíg feltalálták az **írást**. Az írás kb. **5000 éve** jelent meg Mezopotámiában és Egyiptomban.',
          'Az őskorból tehát nincsenek írott emlékek. Amit tudunk, azt a **régészek** derítik ki: a földből kiásott **kőeszközökből**, csontokból, cserepekből.',
          'A föld **rétegei** olyanok, mint egy könyv lapjai: minél **mélyebbre** ásunk, annál **régebbi** leletekre bukkanunk.'
        ],
        art: p1, caption: 'Régészeti ásatás keresztmetszete.',
        tudtad: 'A Kárpát-medencében az írás csak sokkal később, kb. **2000 éve**, a **rómaiakkal** érkezett meg.'
      },
      {
        type: 'idovonal', title: 'Az őskor időszalagja',
        text: ['A legtöbb évszám **becslés**, ezért szerepel előttük a „kb.”.'],
        items: [
          { y: 'több mint 2,5 millió éve', t: 'Az első kőeszközök Afrikában' },
          { y: 'kb. 400 000 éve', t: 'Az emberek már rendszeresen használják a tüzet' },
          { y: 'kb. 350 000 éve', t: 'Ősemberek élnek Vértesszőlősnél (Samu)' },
          { y: 'kb. 300 000 éve', t: 'Afrikában megjelenik a mai ember' },
          { y: 'kb. 17 000 éve', t: 'Elkészülnek a Lascaux-barlang festményei' },
          { y: 'kb. 11 000 éve', t: 'Kezdődik a földművelés a Közel-Keleten' },
          { y: 'kb. 8000 éve', t: 'Az első földművesek a Kárpát-medencében' },
          { y: 'kb. 5000 éve', t: 'Megjelenik az írás Mezopotámiában és Egyiptomban' },
          { y: 'kb. 4500 éve', t: 'Kezdődik a bronzkor a Kárpát-medencében' },
          { y: 'kb. 2800 éve', t: 'Kezdődik a vaskor a Kárpát-medencében' }
        ],
        art: p2, caption: 'A kőtől a vasig.'
      },
      {
        type: 'abra', title: 'A kőkorszak eszközei',
        art: p3, caption: 'Kőből és csontból készült eszközök.',
        text: [
          'Az őskor legnagyobb része a **kőkorszak**. Az emberek kőből, csontból, fából és agancsból készítették az eszközeiket.',
          'A korai eszközöket **pattintották**: ezek a **pattintott kőkorszak** eszközei. Később megtanulták a követ **csiszolni** is, és a csiszolt kőbaltát nyélbe foglalták: ez a **csiszolt kőkorszak**. A csonttűvel bőrruhát varrtak.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan készült a kőbalta?',
        text: [
          'Az ősember kemény, üvegszerűen törő követ választott, például **kovakövet**. Egy másik kővel, az **ütőkővel** a széléhez ütött.',
          'Minden ütésnél egy éles **szilánk** pattant le. Így lassan kialakult a hegyes, éles **kézibalta**. A lepattant szilánkok is jók voltak: ezekkel vágtak és kapartak.',
          'Ehhez nagy **ügyesség** kellett: egy rossz ütés, és eltört az egész kő!'
        ],
        art: p4, caption: 'Pattintás ütőkővel.',
        tudtad: 'A pattintott kovakő éle olyan éles lehet, mint egy mai **borotvapenge**.'
      },
      {
        type: 'kerdes', title: 'Hogyan gyújtottak tüzet?',
        text: [
          'Eleinte a **villám** vagy erdőtűz lángját őrizték meg gondosan. Később megtanultak maguk is tüzet gyújtani.',
          'A **tűzfúrásnál** egy pálcát gyorsan pörgettek a tenyerük között egy puha fadarabon. A **súrlódástól** a fa felforrósodott, és parázs lett belőle. A parazsat száraz fűvel, **taplógombával** élesztették lánggá.',
          'Máskor kovakövet ütöttek egy vastartalmú kőhöz, és a **szikra** gyújtotta meg a taplót.'
        ],
        art: p5, caption: 'Tűzgyújtás fúrással.',
        tudtad: 'A tűz **meleget** és **fényt** adott, elriasztotta a vadállatokat, és rajta **megsüthették** a húst.'
      },
      {
        type: 'kerdes', title: 'Hogyan éltek a vadászó-gyűjtögetők?',
        text: [
          'A kőkorszak nagy részében az emberek kis csoportokban **vándoroltak**. A férfiak és a nők is részt vettek az élelem megszerzésében.',
          '**Vadásztak** rénszarvasra, vadlóra, bölényre, sőt mamutra is. **Gyűjtögettek**: bogyót, gyökeret, magot, gombát, madártojást.',
          'Ahová a vadak vándoroltak, oda költöztek ők is. Ruhájukat **állatbőrből** varrták.'
        ],
        art: p6, caption: 'Vadászat és gyűjtögetés.',
        tudtad: 'Az ősemberek a vadászott állat szinte minden részét felhasználták: húsát megették, bőréből ruha, csontjából eszköz lett.'
      },
      {
        type: 'abra', title: 'Barlangrajzok Lascaux-ban',
        art: p7, caption: 'Állatok a barlang falán.',
        text: [
          'A franciaországi **Lascaux-barlang** falára kb. **17 000 éve** festettek **lovakat**, **őstulkokat**, **szarvasokat** és más állatokat. Több száz festmény van benne!',
          'A barlang mélye sötét, ezért a festők **kőmécsessel** világítottak, amelyben **állati zsír** égett. A magasabb részekhez **állványt** ácsoltak.'
        ],
        tudtad: 'A barlangot **1940-ben** négy fiatal fedezte fel. Ma az eredetit lezárták, hogy megóvják a festményeket; a látogatók egy pontos **másolatot** nézhetnek meg.'
      },
      {
        type: 'kerdes', title: 'Mivel festettek az ősemberek?',
        text: [
          'Festéküket a természetből szerezték. A vörös és sárga színt az **okker** nevű, vastartalmú földből, a feketét **faszénből** vagy mangántartalmú kőből nyerték.',
          'A festékanyagot **dörzskövön** porrá törték, és vízzel vagy zsírral keverték. Ujjal, mohával, szőrecsettel festettek, vagy egy üreges csonton át **fújták** a falra.',
          'Sok barlangban **kézlenyomatok** is vannak: a falra tett kéz köré fújták a festéket.'
        ],
        art: p8, caption: 'Az ősi festők eszközei.',
        tudtad: 'A barlangrajzok annyira jól megmaradtak, mert a barlangok mélyén nem éri őket **napfény**, eső és szél.'
      },
      {
        type: 'abra', title: 'A gyapjas mamut',
        art: p9, caption: 'Egy jégkorszaki óriás.',
        text: [
          'A **jégkorszakban** a mainál sokkal hidegebb volt. Ekkor élt a **gyapjas mamut**, az elefántok rokona. Hosszú, sűrű **szőre** és vastag **zsírrétege** védte a fagytól.',
          'Kicsi **füle** és rövid **farka** volt, így kevesebb hőt veszített. Hatalmas, hajlott **agyarával** a havat is félresöpörte, hogy füvet találjon.'
        ],
        tudtad: 'A gyapjas mamutok utolsó csoportja egy jeges szigeten, a **Vrangel-szigeten** élt, kb. **4000 évvel** ezelőtt – amikor Egyiptomban már álltak a piramisok!'
      },
      {
        type: 'kerdes', title: 'Hogyan kezdődött a földművelés?',
        text: [
          'Kb. **11 000 éve** a **Közel-Keleten** az emberek rájöttek, hogy a vad búza és árpa magját **elvethetik**, és termést arathatnak.',
          'Megszelídítették a **juhot**, a **kecskét**, később a szarvasmarhát és a sertést. Már nem kellett vándorolniuk: **letelepedtek**, és **falvakat** építettek.',
          'Agyagból **edényeket** égettek, és a gabonát **őrlőkövön** lisztté törték. A Kárpát-medencébe kb. **8000 éve** érkeztek az első földművesek.'
        ],
        art: p10, caption: 'Az első földművesek faluja.',
        tudtad: 'A **kutya** volt az ember első háziállata: már jóval a földművelés előtt társa lett a vadászoknak.'
      },
      {
        type: 'kerdes', title: 'Hol laktak az ősemberek?',
        text: [
          'Az ősemberek nem mindig barlangban laktak! A barlangok **bejáratánál** gyakran megpihentek, de sokszor **sátrakban**, kunyhókban éltek.',
          'A jégkorszakban, ahol kevés volt a fa, egyes helyeken **mamutcsontokból** és **állatbőrből** építettek kunyhót.',
          'A földművesek már állandó házakat építettek: **vesszőből** fonták a falat, **sárral** tapasztották be, a tetőt **náddal** fedték.'
        ],
        art: p11, caption: 'Háromféle lakóhely.',
        tudtad: 'A mai **Ukrajna** területén kb. **15 000 éves** mamutcsont-kunyhók maradványait is megtalálták.'
      },
      {
        type: 'kerdes', title: 'Mitől lett bronzkor?',
        text: [
          'Egy idő után az emberek megtanulták a fémeket kiolvasztani a kőzetekből. Először a **rezet** használták, de az puha volt.',
          'Később rájöttek, hogy ha a rézhez kevés **ónt** kevernek, sokkal keményebb fém lesz belőle: a **bronz**. Az olvadt bronzot **öntőformába** öntötték, így kardot, baltát, ékszert készítettek.',
          'A Kárpát-medencében a **bronzkor** kb. **4500 éve** kezdődött.'
        ],
        art: p12, caption: 'Bronzöntés.',
        tudtad: 'Az ón ritka fém volt, ezért messzi vidékekről **kereskedtek** vele. A bronzkorban sok távoli népet kötött össze a kereskedelem.'
      },
      {
        type: 'kerdes', title: 'Miért lett jobb a vas?',
        text: [
          'A **vasérc** sokkal **gyakoribb**, mint a réz és az ón, ezért a vasból több és olcsóbb szerszám készülhetett.',
          'A vasat nem öntötték, hanem a **kovács** izzította a tűzben, és **kalapáccsal** formálta az **üllőn**. A vasból készült eke, balta és kard erős és tartós volt.',
          'A Kárpát-medencében a **vaskor** kb. **2800 éve** kezdődött.'
        ],
        art: p13, caption: 'A kovács műhelye.',
        tudtad: 'A **kovács** szóból sok magyar családnév lett: Kovács, és sok más nyelvben is gyakori név a kovácsmesterség neve.'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🧊', t: '**Ötzi**, a „jégember” kb. **5300 éve** halt meg az Alpokban. Testét a jég őrizte meg; **1991-ben** találták meg, ruhájával, íjával és **rézbaltájával** együtt.' },
          { icon: '🦴', t: '**Vértesszőlősön** **1965-ben** egy kb. **350 000 éves** ősember koponyacsontjára bukkantak. A tudósok a **Samu** nevet adták neki.' },
          { icon: '🎵', t: 'A legrégebbi ismert hangszerek **csontból** faragott **furulyák**: kb. **40 000 évesek**.' },
          { icon: '🪨', t: 'Az angliai **Stonehenge** hatalmas kőköreit kb. **5000 éve** kezdték építeni, fémszerszámok nélkül.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Minek a megjelenésével ér véget az őskor?', options: ['Az írás megjelenésével', 'A tűz felfedezésével', 'A dinoszauruszok kihalásával', 'Az első kőeszközzel'], answer: 0, explain: 'Az őskor az írás megjelenéséig tart; az írás kb. 5000 éve jelent meg Mezopotámiában és Egyiptomban.' },
      { q: 'Miből áll a bronz?', options: ['Vasból és szénből', 'Aranyból és ezüstből', 'Kőből és agyagból', 'Rézből és ónból'], answer: 3, explain: 'A bronz a réz és a kevés ón ötvözete; keményebb, mint a tiszta réz.' },
      { q: 'Mit festettek a Lascaux-barlang falára?', options: ['Városokat és utcákat', 'Lovakat, bikákat', 'Vitorlás hajókat a tengeren', 'Királyokat koronával'], answer: 1, explain: 'Lascaux-ban kb. 17 000 éve lovakat, őstulkokat, szarvasokat és más állatokat festettek.' },
      { q: 'Hogyan készült a pattintott kőeszköz?', options: ['Kemencében olvasztva öntötték', 'Vasfűrésszel darabolták fel', 'Kővel ütögették', 'Agyagból formázták és kiégették'], answer: 2, explain: 'Egy ütőkővel a kovakő széléhez ütöttek, így éles szilánkok pattantak le.' },
      { q: 'Mi változott, amikor az emberek földművelésbe kezdtek?', options: ['Mindannyian beköltöztek a barlangokba', 'Letelepedtek, falvakat építettek', 'Abbahagyták a főzést és a tűzgyújtást', 'Csak halat ettek, mást semmit'], answer: 1, explain: 'A földművesek letelepedtek, falvakat építettek, állatokat tartottak és agyagedényeket készítettek.' },
      { q: 'Miért volt kicsi a gyapjas mamut füle?', options: ['Hogy jobban halljon a víz alatt', 'Hogy gyorsabban tudjon futni', 'Hogy a vadászok ne vegyék észre', 'Hogy kevesebb hőt veszítsen'], answer: 3, explain: 'A kicsi fülön és a rövid farkon át kevesebb hő szökött el a hideg jégkorszakban.' }
    ],
    stickers: {
      read: { name: 'Mamut', svg: '<g stroke="#2b2b2b" stroke-width="1.8" stroke-linejoin="round"><path d="M22 66 L21 86 H29 L30 66 Z M36 68 L36 86 H44 L44 68 Z M60 68 L60 86 H68 L68 68 Z M70 64 L72 86 H80 L78 64 Z" fill="#5a3418"/><path d="M16 60 C12 36 26 18 48 18 C56 10 70 12 78 20 C88 26 90 38 88 48 C92 60 90 72 86 78 C82 80 80 74 82 68 C80 58 78 56 76 60 C66 70 34 72 16 60 Z" fill="#7a4a2a"/><path d="M84 46 C94 52 98 64 94 74 C92 78 86 76 88 72 C92 64 88 56 82 54 Z" fill="#f4ecd8"/><circle cx="74" cy="32" r="2" fill="#1d1d1d" stroke="none"/><path d="M30 30 l2 6 M40 26 l2 6 M50 24 l1 6 M24 42 l2 6" stroke="#3a2010" stroke-width="1.4"/></g>' },
      quiz: { name: 'Kőbalta', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><path d="M50 10 C66 22 76 46 72 64 C68 80 58 90 50 90 C42 90 32 80 28 64 C24 46 34 22 50 10 Z" fill="#8a8a9a"/><path d="M50 10 L45 34 L55 54 L47 74 L50 90 M34 40 L45 34 M68 38 L55 54 M30 62 L47 74 M70 64 L55 54" fill="none" stroke="#5a5a6a" stroke-width="1.2"/><path d="M40 26 C44 22 48 20 50 20" fill="none" stroke="#c8c8d8" stroke-width="2.4" stroke-linecap="round"/></g>' }
    }
  });
})();
