/* „Miért? Hogyan?” képes füzet – Magyar ünnepek és népszokások (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var RED = '#c8322f', GRN = '#3a8a4a', WHT = '#ffffff', GOLD = '#e8b030', CREAM = '#fbf3e4';
  function f1(n) { return (+n).toFixed(1); }
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, rx, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function C(x, y, r, f, sw) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function E(x, y, rx, ry, f, sw) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || CREAM, mix(c || CREAM, -0.06)]) + '"/>'; }
  function arr(x1, y1, x2, y2, c, w, dash) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  function G(x, y, s, inner, rot) { return '<g transform="translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + ' scale(' + s + ')" stroke="' + INK + '" stroke-width="' + f1(1.4 / s) + '" stroke-linejoin="round">' + inner + '</g>'; }
  /* ---- népi motívumok ---- */
  function tulip(x, y, s, c) {
    return G(x, y, s, '<path d="M0 0 V-30" stroke="' + GRN + '" stroke-width="3"/><path d="M0 -10 C-12 -12 -16 -22 -14 -28 C-8 -24 -2 -18 0 -12 Z M0 -14 C12 -16 16 -26 14 -32 C8 -28 2 -22 0 -16 Z" fill="' + GRN + '"/>' +
      '<path d="M0 -28 C-12 -30 -16 -42 -12 -52 C-8 -46 -4 -44 0 -48 C4 -44 8 -46 12 -52 C16 -42 12 -30 0 -28 Z" fill="' + K.body(c || RED, { k: 0.2 }) + '"/><path d="M0 -48 C-3 -54 -2 -58 0 -60 C2 -58 3 -54 0 -48 Z" fill="' + GOLD + '"/>');
  }
  function egg(x, y, s, c, rot) {
    c = c || RED;
    return G(x, y, s, '<path d="M0 -30 C14 -30 22 -10 22 4 C22 18 12 26 0 26 C-12 26 -22 18 -22 4 C-22 -10 -14 -30 0 -30 Z" fill="' + K.ball(c, { k: 0.35 }) + '"/>' +
      '<g fill="none" stroke="#ffffff" stroke-width="1.8"><path d="M-21 0 H21 M-20 8 H20"/><path d="M-12 -14 l6 6 l6 -6 l6 6 l6 -6"/><path d="M-14 18 C-8 12 -4 12 0 18 C4 12 8 12 14 18"/></g><g fill="#ffffff" stroke="none"><circle cx="0" cy="-22" r="2.2"/><circle cx="-10" cy="4" r="1.6"/><circle cx="10" cy="4" r="1.6"/></g>', rot);
  }
  function kokarda(x, y, r) {
    var ribbon = '<path d="M' + (x - r * 0.4) + ' ' + (y + r * 0.5) + ' L' + (x - r * 0.8) + ' ' + (y + r * 1.9) + ' L' + (x - r * 0.5) + ' ' + (y + r * 1.7) + ' L' + (x - r * 0.3) + ' ' + (y + r * 2) + ' L' + x + ' ' + (y + r * 0.6) + ' Z" fill="' + GRN + '" stroke="' + INK + '" stroke-width="1.4"/>' +
      '<path d="M' + (x + r * 0.4) + ' ' + (y + r * 0.5) + ' L' + (x + r * 0.8) + ' ' + (y + r * 1.9) + ' L' + (x + r * 0.5) + ' ' + (y + r * 1.7) + ' L' + (x + r * 0.3) + ' ' + (y + r * 2) + ' L' + x + ' ' + (y + r * 0.6) + ' Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.4"/>';
    var pleat = function (rr, c) {
      var d = '', i, n = 28;
      for (i = 0; i <= n; i++) { var a = i / n * Math.PI * 2, q = rr * (i % 2 ? 0.93 : 1); d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * q) + ' ' + f1(y + Math.sin(a) * q); }
      return '<path d="' + d + 'Z" fill="' + K.ball(c, { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1.2"/>';
    };
    return ribbon + pleat(r, GRN) + pleat(r * 0.68, WHT) + pleat(r * 0.38, RED);
  }
  function kid(x, y, h, c, p, hair, up) { return K.human(x, y, h, { c: c, p: p || '#3d4a66', hair: hair || '#5a3b22', arm: up ? 'up' : '' }); }
  function bread(x, y, s) {
    return G(x, y, s, '<path d="M-50 0 C-56 -30 -30 -46 0 -46 C30 -46 56 -30 50 0 Z" fill="' + K.ball('#c8843a', { k: 0.4, cy: 0.2 }) + '"/>' +
      '<path d="M-30 -30 C-20 -38 -10 -40 0 -40 M-6 -24 C6 -34 18 -34 26 -30 M-36 -14 C-24 -22 -12 -22 0 -18" fill="none" stroke="#f4d8a0" stroke-width="2.4"/>' +
      '<path d="M-54 -8 H54 V0 H-54 Z" fill="' + RED + '"/><path d="M-54 -16 H54 V-8 H-54 Z" fill="' + WHT + '" opacity="0"/>' +
      '<path d="M-56 -4 C-40 -10 -20 -10 0 -4 C20 2 40 2 56 -4" fill="none" stroke="' + RED + '" stroke-width="5"/><path d="M-56 2 C-40 -4 -20 -4 0 2 C20 8 40 8 56 2" fill="none" stroke="' + WHT + '" stroke-width="5"/><path d="M-56 8 C-40 2 -20 2 0 8 C20 14 40 14 56 8" fill="none" stroke="' + GRN + '" stroke-width="5"/>' +
      '<path d="M-56 -7 C-40 -13 -20 -13 0 -7 C20 -1 40 -1 56 -7 M-56 11 C-40 5 -20 5 0 11 C20 17 40 17 56 11" fill="none" stroke-width="1"/>');
  }
  function xtree(x, y, s) {
    var g = '<rect x="-6" y="-14" width="12" height="14" fill="#7a5233"/>', i;
    for (i = 0; i < 4; i++) {
      var w = 54 - i * 12, yb = -10 - i * 30;
      g += '<path d="M' + (-w) + ' ' + yb + ' L0 ' + (yb - 46) + ' L' + w + ' ' + yb + ' C' + (w * 0.4) + ' ' + (yb - 6) + ' ' + (-w * 0.4) + ' ' + (yb - 6) + ' ' + (-w) + ' ' + yb + ' Z" fill="' + K.grad('l', ['#5f9a58', '#2a6a3a'], { x1: 0, x2: 1, y2: 0 }) + '"/>';
    }
    g += '<path d="M0 -148 l4 9 l10 0 l-8 6 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -6 l10 0 Z" fill="' + GOLD + '"/>';
    [[-30, -24], [22, -28], [-14, -58], [18, -62], [-4, -92], [-26, -46], [34, -18]].forEach(function (p, j) {
      g += '<path d="M' + (p[0] - 6) + ' ' + p[1] + ' h12 v6 h-12 Z" fill="' + ['#d8402a', '#3a78c8', '#e8b030', '#9a4ac8'][j % 4] + '" stroke-width="1"/><path d="M' + (p[0] - 6) + ' ' + (p[1] + 3) + ' l-4 -3 v6 Z M' + (p[0] + 6) + ' ' + (p[1] + 3) + ' l4 -3 v6 Z" fill="#f4f0e0" stroke-width=".8"/>';
    });
    [[-8, -30], [30, -44], [-30, -74], [10, -110]].forEach(function (p) { g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="' + K.ball('#d8302a') + '"/>'; });
    return G(x, y, s, g);
  }
  function busoMask(x, y, s) {
    return G(x, y, s, '<path d="M-18 -30 C-34 -40 -46 -60 -40 -82 C-32 -66 -24 -52 -12 -44 Z M18 -30 C34 -40 46 -60 40 -82 C32 -66 24 -52 12 -44 Z" fill="' + K.body('#e8dcc0') + '"/>' +
      '<path d="M-26 -34 C-30 -2 -20 28 0 34 C20 28 30 -2 26 -34 C16 -42 -16 -42 -26 -34 Z" fill="' + K.body('#b85a3a', { k: 0.3 }) + '"/>' +
      '<path d="M-26 -34 C-40 -30 -44 -10 -40 10 C-36 30 -28 40 -18 42 L-22 30 Z M26 -34 C40 -30 44 -10 40 10 C36 30 28 40 18 42 L22 30 Z" fill="' + K.pat('fur', '#5a4a3a', { op: 0.8 }) + '" stroke="none"/>' +
      '<path d="M-26 -34 C-40 -30 -44 -10 -40 10 C-36 30 -28 40 -18 42 L-22 30 Z M26 -34 C40 -30 44 -10 40 10 C36 30 28 40 18 42 L22 30 Z" fill="' + K.body('#3a2a20') + '" opacity=".8"/>' +
      '<path d="M-16 -10 C-12 -16 -6 -16 -4 -10 C-8 -6 -12 -6 -16 -10 Z M16 -10 C12 -16 6 -16 4 -10 C8 -6 12 -6 16 -10 Z" fill="#1d1d1d"/>' +
      '<path d="M-4 -8 L0 8 L4 -8" fill="none" stroke-width="1.6"/><path d="M-12 18 C-6 24 6 24 12 18 C6 14 -6 14 -12 18 Z" fill="#1d1d1d"/><path d="M-8 18 v3 M-3 18 v4 M3 18 v4 M8 18 v3" stroke="#ffffff" stroke-width="1.6"/>' +
      '<path d="M-20 -24 C-14 -28 -8 -26 -6 -22 M20 -24 C14 -28 8 -26 6 -22" fill="none" stroke="#1d1d1d" stroke-width="2"/><path d="M-22 2 C-18 6 -16 10 -18 14 M22 2 C18 6 16 10 18 14" fill="none" stroke="#e8dcc0" stroke-width="2"/>');
  }
  function goose(x, y, s) {
    return G(x, y, s, '<path d="M-6 0 V-10 M6 0 V-10" stroke="#e8902a" stroke-width="3"/><path d="M-10 0 h8 M2 0 h8" stroke="#e8902a" stroke-width="3"/>' +
      '<path d="M-36 -24 C-40 -40 -10 -44 10 -36 C16 -48 14 -62 20 -70 C26 -78 38 -76 38 -68 C34 -64 30 -60 28 -50 C26 -36 26 -22 14 -14 C-6 -6 -30 -10 -36 -24 Z" fill="' + K.body('#f4f4ee', { k: 0.12 }) + '"/>' +
      '<path d="M38 -70 L50 -66 L38 -62 Z" fill="#e8902a"/><circle cx="31" cy="-70" r="1.6" fill="#1d1d1d" stroke="none"/><path d="M-26 -26 C-14 -30 -2 -28 6 -22" fill="none" stroke="#b8b8b0" stroke-width="1.4"/>');
  }
  function lantern(x, y, s, c) {
    return G(x, y, s, '<path d="M0 -60 V-34" stroke-width="1.4"/><path d="M-26 -78 L0 -60 L26 -78" fill="none" stroke="#7a5a3a" stroke-width="2"/>' +
      '<path d="M-14 -34 C-22 -24 -22 -4 -14 6 H14 C22 -4 22 -24 14 -34 Z" fill="' + K.ball(c || '#f0a030', { k: 0.5, cy: 0.5 }) + '"/><path d="M-14 -34 H14 M-14 6 H14 M-6 -34 C-10 -20 -10 -6 -6 6 M6 -34 C10 -20 10 -6 6 6" fill="none" stroke-width="1"/>');
  }
  function candle(x, y, s) {
    return G(x, y, s, '<rect x="-5" y="-30" width="10" height="30" fill="' + K.body('#f4ecd8') + '"/><path d="M0 -30 v-5" stroke-width="1.2"/><path d="M0 -48 C6 -40 5 -34 0 -33 C-5 -34 -6 -40 0 -48 Z" fill="' + K.ball('#ffd447', { k: 0.4, cy: 0.6 }) + '" stroke="#c9861a"/>');
  }
  function stool(x, y, s) {
    return G(x, y, s, '<path d="M-24 -30 L-30 0 M24 -30 L30 0 M-10 -30 L-12 0 M10 -30 L12 0" stroke="#7a5233" stroke-width="5" stroke-linecap="round"/><path d="M-30 -36 H30 V-28 H-30 Z" fill="' + K.body('#a8743a') + '"/><path d="M-30 -32 H30" stroke="#7a5233" stroke-width=".8"/>');
  }
  function fireworks(x, y, r, c) {
    var d = '', i;
    for (i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; d += 'M' + f1(x + Math.cos(a) * r * 0.25) + ' ' + f1(y + Math.sin(a) * r * 0.25) + ' L' + f1(x + Math.cos(a) * r) + ' ' + f1(y + Math.sin(a) * r); }
    return '<path d="' + d + '" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/>' + '<circle cx="' + x + '" cy="' + y + '" r="' + f1(r * 0.12) + '" fill="#fff6c0"/>';
  }
  function boot(x, y, s, c) {
    return G(x, y, s, '<path d="M-12 -50 H12 V-12 C20 -10 30 -8 30 0 H-14 Z" fill="' + K.body(c || '#2a2a2a', { k: 0.3 }) + '"/><path d="M-14 -54 H14 V-46 H-14 Z" fill="#5a3a2a"/>');
  }
  function border(c) {
    var g = '', i;
    for (i = 0; i < 20; i++) g += '<path d="M' + (i * 20 + 10) + ' 6 l5 5 l-5 5 l-5 -5 Z" fill="' + (i % 2 ? GRN : RED) + '" stroke="none"/>';
    return '<rect x="0" y="0" width="400" height="22" fill="' + (c || '#f4e8d0') + '"/>' + g + '<path d="M0 22 H400" stroke="' + INK + '" stroke-width="1"/>';
  }

  /* ---------- borító ---------- */
  var cover = K.svg('<rect width="400" height="300" fill="' + K.grad('r', ['#fff8ea', '#f4dcb0'], { cx: 0.5, cy: 0.45, r: 0.8 }) + '"/>' + border() +
    '<g transform="translate(0 300) scale(1 -1)">' + border() + '</g>' +
    busoMask(72, 140, 1.25) + xtree(330, 262, 1.15) +
    '<path d="M150 252 C150 280 250 280 250 252 Z" fill="' + K.body('#b88a4a') + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M150 252 C150 280 250 280 250 252" fill="' + K.pat('cross', '#6a4a2a', { op: 0.5 }) + '" stroke="none"/>' +
    '<path d="M154 252 C160 200 240 200 246 252" fill="none" stroke="#8a5a2a" stroke-width="4"/>' +
    egg(176, 240, 0.7, RED, -14) + egg(204, 236, 0.75, '#2a6ab0', 6) + egg(228, 242, 0.68, GRN, 18) +
    kokarda(200, 92, 34) + tulip(40, 272, 0.8) + tulip(270, 274, 0.6, '#e8a030') + tulip(130, 276, 0.6, '#3a78c8'),
    'Borító: busóálarc, kokárda, kosárban hímes tojások, szaloncukros karácsonyfa és népi tulipánminták');

  /* ---------- 1. Mi az ünnep? ---------- */
  var p1 = K.svg(K.sky('#cfe6f4', '#fbf3e4') + K.ground(236, { c: '#9ac46a', pat: 'grass' }) +
    '<path d="M60 70 C140 50 260 50 340 70" fill="none" stroke="#7a5a3a" stroke-width="1.5"/>' +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (i) { var x = 70 + i * 21, yy = 63 - Math.sin(i / 12 * Math.PI) * 14; return '<path d="M' + x + ' ' + f1(yy) + ' l7 16 l7 -16 Z" fill="' + [RED, WHT, GRN][i % 3] + '" stroke="' + INK + '" stroke-width="1"/>'; }).join('') +
    kid(110, 262, 120, '#ffffff', RED, '#5a3b22', true) + kid(200, 266, 126, '#ffffff', '#2a2a3a', '#3a2a1a') + kid(290, 262, 118, '#ffffff', '#2a5aa0', '#8a5a2a', true) +
    '<path d="M98 175 h24 M188 177 h24 M278 176 h24" stroke="' + RED + '" stroke-width="3"/><path d="M98 180 h24 M188 182 h24 M278 181 h24" stroke="' + GRN + '" stroke-width="2"/>' +
    '<path d="M100 214 C96 232 124 232 120 214" fill="' + RED + '" stroke="' + INK + '" stroke-width="1"/><path d="M280 214 C276 236 304 236 300 214" fill="#2a5aa0" stroke="' + INK + '" stroke-width="1"/>' +
    tulip(40, 268, 1) + tulip(360, 268, 1, '#e8a030') +
    L(110, 178, 40, 150, 'hímzett\nminta', 'middle') + L(200, 150, 200, 110, 'népviselet', 'middle') +
    L(160, 70, 150, 32, 'zászlófüzér', 'middle') + L(300, 250, 350, 292, 'tánc, zene, közös öröm', 'end'),
    'Három gyerek népviseletben, hímzett mintás ruhában táncol egy nemzeti színű zászlófüzér alatt');

  /* ---------- 2. Az ünnepek köre ---------- */
  var CX = 200, CY = 156, RO = 96, RI = 58;
  function pt(doy, r) { var a = doy / 365 * Math.PI * 2; return [f1(CX + Math.sin(a) * r), f1(CY - Math.cos(a) * r)]; }
  var MON = ['jan.', 'febr.', 'márc.', 'ápr.', 'máj.', 'jún.', 'júl.', 'aug.', 'szept.', 'okt.', 'nov.', 'dec.'];
  var SEAS = ['#bcd8f0', '#bcd8f0', '#bfe3a8', '#bfe3a8', '#bfe3a8', '#f8de8a', '#f8de8a', '#f8de8a', '#f0b878', '#f0b878', '#f0b878', '#bcd8f0'];
  var wheel = '', mi;
  for (mi = 0; mi < 12; mi++) {
    var a0 = mi / 12 * Math.PI * 2, a1 = (mi + 1) / 12 * Math.PI * 2, am = (mi + 0.5) / 12 * Math.PI * 2;
    wheel += '<path d="M' + f1(CX + Math.sin(a0) * RI) + ' ' + f1(CY - Math.cos(a0) * RI) + ' L' + f1(CX + Math.sin(a0) * RO) + ' ' + f1(CY - Math.cos(a0) * RO) +
      ' A' + RO + ' ' + RO + ' 0 0 1 ' + f1(CX + Math.sin(a1) * RO) + ' ' + f1(CY - Math.cos(a1) * RO) + ' L' + f1(CX + Math.sin(a1) * RI) + ' ' + f1(CY - Math.cos(a1) * RI) +
      ' A' + RI + ' ' + RI + ' 0 0 0 ' + f1(CX + Math.sin(a0) * RI) + ' ' + f1(CY - Math.cos(a0) * RI) + ' Z" fill="' + K.grad('r', [mix(SEAS[mi], 0.3), SEAS[mi]], { cx: 0.5, cy: 0.5, r: 0.8 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
      T(+f1(CX + Math.sin(am) * 77), +f1(CY - Math.cos(am) * 77) + 4, MON[mi], { s: 10.5, w: 700 });
  }
  function dot(doy, c) { var q = pt(doy, RO); return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="5" fill="' + c + '" stroke="' + INK + '" stroke-width="1.2"/>'; }
  function lp(doy, x2, y2, txt, a) { var q = pt(doy, RO); return L(+q[0], +q[1], x2, y2, txt, a); }
  var p2 = K.svg(paper() + wheel + C(CX, CY, RI - 2, K.ball('#fff8ea', { k: 0.1 })) +
    T(CX, CY - 4, 'Ünnepek', { s: 13, w: 700 }) + T(CX, CY + 12, 'egy évben', { s: 12 }) +
    [[36, '#c8a030'], [52, '#7a3a2a'], [74, RED], [95, '#e8b0c8'], [121, GRN], [175, '#e8902a'], [232, RED], [296, RED], [315, '#f4f4ee'], [340, '#d8402a'], [347, '#f4ecd8'], [358, GRN]].map(function (d) { return dot(d[0], d[1]); }).join('') +
    lp(36, 268, 26, 'farsang', 'start') + lp(52, 300, 52, 'busójárás', 'start') + lp(74, 318, 92, 'március 15.', 'start') +
    lp(95, 320, 132, 'húsvét', 'start') + lp(121, 318, 188, 'májusfa', 'start') + lp(175, 270, 288, 'Szent Iván-éj', 'start') +
    lp(232, 88, 262, 'augusztus 20.', 'end') + lp(296, 76, 150, 'október 23.', 'end') + lp(315, 84, 104, 'Márton-nap', 'end') +
    lp(340, 104, 60, 'Mikulás', 'end') + lp(347, 140, 30, 'Luca-nap', 'end') + lp(358, 210, 26, 'karácsony', 'middle'),
    'Évkör a tizenkét hónappal és az ünnepekkel: farsang, busójárás, március 15., húsvét, májusfa, Szent Iván-éj, augusztus 20., október 23., Márton-nap, Mikulás, Luca-nap, karácsony');

  /* ---------- 3. Farsang ---------- */
  function donut(x, y, s) {
    return G(x, y, s, '<ellipse cx="0" cy="0" rx="22" ry="12" fill="' + K.ball('#d8943a', { k: 0.4 }) + '"/><path d="M-22 0 C-12 4 12 4 22 0" fill="none" stroke="#f4e0b0" stroke-width="3"/><ellipse cx="0" cy="-5" rx="6" ry="3" fill="#e8702a"/>');
  }
  var p3 = K.svg(K.sky('#e8d8f4', '#fbf3e4') +
    '<path d="M0 240 H400 V300 H0 Z" fill="' + K.grad('l', ['#c8a070', '#a8804a']) + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M0 240 H400 V300 H0 Z" fill="' + K.pat('wood', '#7a5a3a', { op: 0.4 }) + '"/>' +
    kid(90, 262, 130, '#3a78c8', '#e8b030', '#3a2a1a', true) +
    '<path d="M78 136 L90 96 L102 136 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.4"/><circle cx="90" cy="96" r="5" fill="' + GOLD + '" stroke="' + INK + '"/><circle cx="90" cy="148" r="5" fill="' + RED + '" stroke="' + INK + '"/>' +
    '<path d="M80 136 C84 130 96 130 100 136 C98 142 82 142 80 136 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1"/>' +
    kid(200, 266, 126, '#d8302a', '#2a2a2a', '#8a5a2a') +
    '<path d="M186 178 C186 160 214 160 214 178" fill="#1d1d1d" opacity="0"/>' +
    '<g fill="#1d1d1d"><circle cx="192" cy="200" r="4"/><circle cx="208" cy="196" r="4"/><circle cx="196" cy="216" r="4"/><circle cx="206" cy="222" r="3"/></g>' +
    '<path d="M190 140 C196 136 204 136 210 140 L212 144 C204 142 196 142 188 144 Z" fill="#1d1d1d"/><path d="M193 136 C190 126 186 124 182 122 M207 136 C210 126 214 124 218 122" fill="none" stroke="' + INK + '" stroke-width="1.6"/><circle cx="182" cy="122" r="2.4" fill="#1d1d1d"/><circle cx="218" cy="122" r="2.4" fill="#1d1d1d"/>' +
    '<path d="M300 250 H380 L372 262 H308 Z" fill="' + K.body('#f4f0e8') + '" stroke="' + INK + '" stroke-width="1.4"/>' + donut(322, 244, 0.9) + donut(358, 244, 0.9) + donut(340, 228, 0.9) +
    [[40, 40, RED], [120, 30, '#3a78c8'], [260, 50, GOLD], [330, 30, GRN], [370, 90, '#9a4ac8'], [30, 110, GOLD], [250, 120, RED], [150, 70, GRN]].map(function (c) { return '<rect x="' + c[0] + '" y="' + c[1] + '" width="7" height="4" fill="' + c[2] + '" transform="rotate(30 ' + c[0] + ' ' + c[1] + ')"/>'; }).join('') +
    L(98, 106, 140, 60, 'bohócsapka', 'start') + L(90, 148, 40, 176, 'álarc', 'end') +
    L(212, 130, 260, 96, 'katicás jelmez', 'start') + L(340, 222, 340, 170, 'farsangi fánk', 'middle') + L(256, 60, 300, 70, 'konfetti', 'start'),
    'Farsangi mulatság: bohócnak és katicabogárnak öltözött gyerekek, konfetti és egy tál farsangi fánk');

  /* ---------- 4. Busójárás ---------- */
  var p4 = K.svg(K.sky('#9fb8d8', '#f4e4d0') +
    '<path d="M0 170 C100 160 300 166 400 160 V210 H0 Z" fill="' + K.grad('l', ['#6a9ac8', '#3a6a98']) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M0 170 H400 V210 H0 Z" fill="' + K.pat('waves', '#d8eef8', { op: 0.5 }) + '"/>' +
    '<path d="M260 186 h50 l-6 8 h-38 Z M320 176 h40 l-5 7 h-30 Z" fill="#7a5233" stroke="' + INK + '" stroke-width="1.2"/><path d="M276 186 v-10 M290 186 v-12 M334 176 v-8 M346 176 v-9" stroke="' + INK + '" stroke-width="3"/>' +
    K.ground(206, { c: '#b8a878' }) +
    '<path d="M330 264 l14 -40 l14 40 Z M318 264 l20 -26 l8 26 Z" fill="#8a5a3a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M320 244 C316 222 330 210 340 192 C344 208 360 214 356 236 C366 226 368 244 360 256 H324 C316 250 314 240 320 244 Z" fill="' + K.grad('l', ['#ffd447', '#f08a2a', '#d8402a']) + '" stroke="#a8402a" stroke-width="1.2"/>' +
    '<path d="M310 270 h60 l-8 -10 h-44 Z" fill="#5a3a2a" stroke="' + INK + '" stroke-width="1.2"/><path d="M322 244 h36 v14 h-36 Z" fill="#2a2a2a" opacity="0"/>' +
    '<g transform="translate(0 0)">' +
    '<path d="M100 286 L96 230 H118 L120 286 Z M140 286 L144 230 H122 L124 286 Z" fill="' + K.body('#f4f0e4') + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M86 240 C80 200 84 150 100 128 H140 C156 150 160 200 154 240 Z" fill="' + K.body('#e8dcc0', { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M86 240 C80 200 84 150 100 128 H140 C156 150 160 200 154 240 Z" fill="' + K.pat('fur', '#8a7a5a', { op: 0.8, s: 1.2 }) + '" stroke="none"/>' +
    '<path d="M86 204 H154" stroke="#7a5233" stroke-width="5"/>' +
    '<path d="M110 206 L106 230 C112 236 120 236 126 230 L122 206 Z" fill="' + K.body('#c8a040', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M154 160 C168 150 176 140 180 120" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M172 120 h20 v-34 h-20 Z" fill="' + K.body('#a8743a') + '" stroke="' + INK + '" stroke-width="1.3"/><path d="M182 86 v-10 M176 96 h12 M176 106 h12" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M86 160 C74 170 66 186 62 196" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M62 196 L50 232" stroke="#7a5233" stroke-width="4"/><circle cx="48" cy="236" r="8" fill="' + K.ball('#8a6a4a') + '" stroke="' + INK + '"/>' +
    '</g>' + busoMask(120, 100, 0.95) +
    L(84, 50, 40, 40, 'szarv', 'end') + L(122, 104, 214, 70, 'faragott faálarc', 'start') + L(150, 180, 216, 150, 'kifordított\nbirkabunda', 'start') +
    L(116, 222, 60, 280, 'kolomp', 'end') + L(186, 100, 236, 112, 'kereplő', 'start') + L(48, 228, 48, 196, 'buzogány', 'middle') +
    L(350, 250, 380, 286, 'máglya', 'end') + L(340, 180, 384, 150, 'csónakok', 'end'),
    'Egy busó faragott, szarvas faálarcban, kifordított birkabundában, kolomppal, kereplővel és buzogánnyal; mögötte a Duna csónakokkal és a máglya');

  /* ---------- 5. Húsvéti locsolás ---------- */
  var p5 = K.svg(K.sky('#cfe8f4', '#f4f8ec') + K.ground(232, { c: '#9ac46a', pat: 'grass' }) +
    tulip(30, 262, 0.9) + tulip(370, 262, 0.9, '#e8a030') + tulip(350, 280, 0.7, '#9a4ac8') +
    kid(130, 270, 130, '#ffffff', '#2a2a3a', '#3a2a1a', true) + kid(270, 270, 120, '#ffffff', RED, '#8a5a2a') +
    '<path d="M150 128 h10 l4 -10 h-8 Z" fill="' + K.body('#c8e8f8') + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M166 120 C190 118 210 122 240 140" fill="none" stroke="#4a9ad8" stroke-width="1.6" stroke-dasharray="3 4"/><g fill="#4a9ad8"><circle cx="230" cy="134" r="2"/><circle cx="244" cy="142" r="2"/><circle cx="238" cy="148" r="1.6"/></g>' +
    '<path d="M258 222 C258 244 300 244 300 222 Z" fill="' + K.body('#b88a4a') + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M262 222 C264 196 294 196 296 222" fill="none" stroke="#8a5a2a" stroke-width="3"/>' +
    egg(270, 220, 0.38, RED) + egg(286, 218, 0.38, '#2a6ab0') +
    '<path d="M10 30 H130 V112 H52 L40 124 L42 112 H10 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1.4"/>' +
    T(70, 50, 'Zöld erdőben jártam,', { s: 11, h: false }) + T(70, 66, 'kék ibolyát láttam,', { s: 11, h: false }) + T(70, 82, 'el akart hervadni,', { s: 11, h: false }) + T(70, 98, 'szabad-e locsolni?', { s: 11, h: false }) +
    L(154, 124, 196, 84, 'kölnisüveg', 'start') + L(286, 222, 330, 262, 'festett\ntojás', 'start') +
    L(270, 210, 330, 150, 'kosár', 'start') + L(120, 200, 60, 184, 'locsolkodó\nfiú', 'middle'),
    'Húsvéthétfő: egy fiú locsolóverset mond, és kölnivel meglocsol egy lányt, aki kosárban festett tojást tart');

  /* ---------- 6. Hímes tojás készítése ---------- */
  function step(x, n, inner, cap) {
    return '<rect x="' + x + '" y="40" width="92" height="190" rx="8" fill="' + K.grad('l', ['#fffaf0', '#f4e8d4']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
      C(x + 16, 56, 11, K.ball(GOLD, { k: 0.3 }), 1.2) + T(x + 16, 61, String(n), { s: 13, w: 700 }) + inner + T(x + 46, 250, cap, { s: 12, w: 700 });
  }
  function plainEgg(x, y, s, c, pat) {
    return G(x, y, s, '<path d="M0 -30 C14 -30 22 -10 22 4 C22 18 12 26 0 26 C-12 26 -22 18 -22 4 C-22 -10 -14 -30 0 -30 Z" fill="' + K.ball(c, { k: 0.3 }) + '"/>' + (pat ? '<g fill="none" stroke="' + pat + '" stroke-width="2.2"><path d="M-21 0 H21"/><path d="M-12 -14 l6 6 l6 -6 l6 6 l6 -6"/><path d="M-14 14 C-8 8 -4 8 0 14 C4 8 8 8 14 14"/></g>' : ''));
  }
  var p6 = K.svg(paper() +
    step(6, 1, plainEgg(52, 186, 1.1, '#f4ecdc') + candle(30, 140, 1) + '<path d="M60 112 L80 92" stroke="#7a5233" stroke-width="4" stroke-linecap="round"/><path d="M58 114 l-5 6 l8 -2 Z" fill="#c8a040" stroke="' + INK + '"/>' + '<rect x="58" y="128" width="26" height="14" rx="3" fill="' + K.body('#f0c850') + '" stroke="' + INK + '" stroke-width="1.2"/>', 'előkészítés') +
    step(104, 2, plainEgg(150, 160, 1.4, '#f4ecdc', '#8a6a2a') + '<path d="M176 110 L196 86" stroke="#7a5233" stroke-width="4" stroke-linecap="round"/><path d="M174 112 l-4 6 l8 -2 Z" fill="#c8a040" stroke="' + INK + '"/>', 'viaszrajz') +
    step(202, 3, '<path d="M216 150 H280 V214 C280 222 216 222 216 214 Z" fill="' + K.grad('l', ['#e8584a', '#a82a2a']) + '" stroke="' + INK + '" stroke-width="1.4"/>' + plainEgg(248, 160, 0.9, '#d8483a', '#c8a050') + '<path d="M248 132 V96" stroke="' + INK + '" stroke-width="1.4"/>', 'festés') +
    step(300, 4, egg(346, 160, 1.4, RED) + candle(320, 218, 0.6), 'kész!') +
    L(30, 104, 40, 274, 'gyertya', 'middle') + L(80, 96, 98, 20, 'íróka', 'middle') + L(70, 135, 146, 282, 'méhviasz', 'middle') +
    L(150, 160, 186, 20, 'viaszminta', 'middle') + L(248, 196, 248, 282, 'festékfürdő', 'middle') + L(368, 154, 340, 20, 'fehér minta', 'middle'),
    'A hímes tojás készítése négy lépésben: gyertyán megolvasztott méhviasz és íróka, viasszal rajzolt minta, festékfürdő, majd a viasz leolvasztása után előtűnik a fehér minta');

  /* ---------- 7. Március 15. ---------- */
  var p7 = K.svg(K.sky('#c8d8e4', '#f4ecdc') +
    '<path d="M180 70 H380 V260 H180 Z" fill="' + K.body('#d8c8a8', { k: 0.12 }) + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M180 70 H380 V260 H180 Z" fill="' + K.pat('bricks', '#a8906a', { op: 0.4 }) + '"/>' +
    '<path d="M220 260 V170 H340 V260" fill="' + K.body('#7a5233') + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M240 170 V120 M320 170 V120 M232 120 H328" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="M280 120 V150" stroke="' + INK + '" stroke-width="5"/><path d="M262 150 H298 V162 H262 Z" fill="#6a6a6a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M300 96 C330 92 340 100 350 120" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><circle cx="352" cy="124" r="6" fill="#8a6a4a" stroke="' + INK + '"/>' +
    '<path d="M236 166 L258 170 L304 170 L326 166" fill="none" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M196 214 l30 -4 l4 40 l-30 4 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1.2"/><path d="M202 222 h18 M203 230 h18 M204 238 h18 M205 246 h12" stroke="#5a5a5a" stroke-width="1.2"/>' +
    '<path d="M340 222 l30 4 l-4 32 l-30 -4 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1.2"/>' + T(354, 240, '12', { s: 12, w: 700 }) +
    kokarda(90, 120, 54) +
    L(90, 120, 30, 40, 'piros', 'middle') + L(120, 126, 120, 40, 'fehér', 'middle') + L(140, 96, 176, 40, 'zöld', 'middle') +
    L(70, 200, 20, 250, 'kokárda', 'start') + L(280, 156, 278, 48, 'kézi nyomdagép', 'middle') +
    L(212, 240, 170, 282, 'Nemzeti dal', 'end') + L(366, 248, 392, 276, '12 pont', 'end'),
    'Nemzeti színű kokárda, mellette egy régi kézi nyomdagép, a kinyomtatott Nemzeti dallal és a 12 ponttal');

  /* ---------- 8. Augusztus 20. ---------- */
  function parliament(x, y) {
    var g = '<path d="M-110 0 V-30 H110 V0 Z" fill="' + K.body('#e8dcc8', { k: 0.12 }) + '"/>' +
      '<path d="M-24 -30 V-52 C-24 -76 24 -76 24 -52 V-30 Z" fill="' + K.body('#e0d0b8') + '"/><path d="M0 -74 V-96" stroke-width="2"/><path d="M-6 -74 L0 -100 L6 -74 Z" fill="#c8b8a0"/>' +
      '<path d="M-110 -30 L-104 -44 L-98 -30 M-80 -30 L-74 -48 L-68 -30 M68 -30 L74 -48 L80 -30 M98 -30 L104 -44 L110 -30 M-50 -30 L-46 -40 L-42 -30 M42 -30 L46 -40 L50 -30" fill="#c8b8a0"/>' +
      '<path d="M-60 -32 L-60 -58 L-54 -66 L-48 -58 L-48 -32 Z M48 -32 L48 -58 L54 -66 L60 -58 L60 -32 Z" fill="' + K.body('#e0d0b8') + '"/>', i;
    for (i = 0; i < 14; i++) g += '<rect x="' + (-104 + i * 15) + '" y="-24" width="5" height="12" fill="#f4e8a0" stroke-width=".6"/>';
    return G(x, y, 1, g);
  }
  var p8 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#101a3a', '#3a3a6a', '#6a5a7a']) + '"/>' +
    fireworks(80, 60, 40, '#ff6a6a') + fireworks(200, 44, 34, '#ffffff') + fireworks(320, 66, 42, '#6ad86a') + fireworks(140, 110, 22, '#ffd447') + fireworks(270, 120, 20, '#6ac8ff') +
    parliament(200, 200) +
    '<path d="M0 200 H400 V300 H0 Z" fill="' + K.grad('l', ['#3a4a7a', '#1a2a4a']) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M0 200 H400 V300 H0 Z" fill="' + K.pat('waves', '#8a9ad8', { op: 0.4 }) + '"/>' +
    '<path d="M240 300 C240 270 380 270 380 300 Z" fill="' + K.body('#f4ead8') + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    bread(310, 274, 0.95) +
    '<path d="M40 290 L46 240 M52 290 L54 236 M64 290 L62 238" stroke="#d8b040" stroke-width="2"/><path d="M46 240 l-4 -16 l4 4 l4 -4 Z M54 236 l-3 -18 l3 4 l3 -4 Z M62 238 l-2 -16 l3 4 l3 -4 Z" fill="#e8c050" stroke="' + INK + '" stroke-width=".8"/>' +
    L(320, 240, 290, 206, 'új kenyér', 'end') + L(286, 280, 220, 260, 'nemzeti színű\nszalag', 'end') +
    L(80, 60, 30, 150, 'tűzijáték', 'middle') + L(200, 128, 196, 152, 'Országház', 'end') + L(120, 222, 120, 262, 'Duna', 'middle') + L(54, 236, 80, 200, 'búzakalász', 'start'),
    'Augusztus 20. este: tűzijáték az Országház és a Duna fölött, elöl nemzeti színű szalaggal átkötött új kenyér és búzakalászok');

  /* ---------- 9. Mikulás ---------- */
  var p9 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#f4e4cc', '#e8d0b0']) + '"/>' +
    '<rect x="40" y="20" width="200" height="170" fill="' + K.grad('l', ['#1a2a5a', '#3a5a8a']) + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M140 20 V190 M40 105 H240" stroke="#f4ecdc" stroke-width="8"/><path d="M140 20 V190 M40 105 H240" stroke="' + INK + '" stroke-width="1" fill="none"/>' +
    [[70, 50], [200, 44], [90, 150], [212, 140], [170, 70]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="#ffffff"/>'; }).join('') +
    '<path d="M60 60 l3 6 M190 160 l3 6 M110 130 l3 6" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M24 190 H256 V204 H24 Z" fill="' + K.body('#f4ecdc') + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    boot(90, 190, 1.2) + boot(170, 190, 1.0, '#7a2a1a') +
    '<path d="M80 128 l6 -14 l8 14 Z" fill="' + RED + '" stroke="' + INK + '"/><circle cx="102" cy="126" r="7" fill="' + K.ball('#f08a2a') + '" stroke="' + INK + '"/><path d="M162 142 h16 v-12 h-16 Z" fill="#7a4a2a" stroke="' + INK + '"/>' +
    '<path d="M120 192 L106 126 M124 192 L118 122 M128 192 L130 124" stroke="#c8a030" stroke-width="2"/><path d="M118 196 h14" stroke="' + RED + '" stroke-width="4"/>' +
    '<g transform="translate(320 270)">' +
    '<path d="M-36 0 C-40 -50 -32 -90 0 -96 C32 -90 40 -50 36 0 Z" fill="' + K.body('#c8302a', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M-36 -4 H36 V4 H-36 Z M-4 -94 H4 V0 H-4 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1"/>' +
    '<ellipse cx="0" cy="-112" rx="15" ry="16" fill="' + K.ball('#f1c7a1') + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M-16 -112 C-20 -88 -8 -74 0 -72 C8 -74 20 -88 16 -112 C10 -104 -10 -104 -16 -112 Z" fill="' + K.body('#f8f8f4', { k: 0.1 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M-16 -122 C-14 -150 14 -150 16 -122 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M-17 -124 H17 V-118 H-17 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1"/><circle cx="-5" cy="-114" r="1.6" fill="#1d1d1d"/><circle cx="5" cy="-114" r="1.6" fill="#1d1d1d"/>' +
    '<path d="M30 -60 L46 -170" stroke="#c8a030" stroke-width="4"/><path d="M46 -170 C56 -176 58 -186 50 -190 C44 -184 40 -178 46 -170 Z" fill="#c8a030" stroke="' + INK + '"/>' +
    '<path d="M-36 -70 C-56 -60 -60 -30 -50 -10 L-30 -16 Z" fill="' + K.body('#7a4a2a') + '" stroke="' + INK + '" stroke-width="1.3"/></g>' +
    L(90, 176, 40, 236, 'kitisztított\ncsizma', 'middle') + L(102, 126, 112, 100, 'mandarin', 'start') +
    L(126, 150, 160, 236, 'virgács', 'middle') + L(320, 188, 260, 280, 'Mikulás', 'end') + L(366, 104, 376, 60, 'pásztorbot', 'end') + L(278, 240, 260, 210, 'puttony', 'end'),
    'December 5-e este: az ablakban kitisztított csizmák csokoládéval, mandarinnal és virgáccsal; mellette a puttonyos, botos Mikulás');

  /* ---------- 10. Luca-nap ---------- */
  var p10 = K.svg('<rect width="400" height="300" fill="' + K.grad('r', ['#f8e8c8', '#d8b88a'], { cx: 0.35, cy: 0.4, r: 0.8 }) + '"/>' +
    '<path d="M0 220 H400 V300 H0 Z" fill="' + K.grad('l', ['#a8743a', '#7a5233']) + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M0 220 H400 V300 H0 Z" fill="' + K.pat('wood', '#5a3a1a', { op: 0.4 }) + '"/>' +
    '<path d="M60 230 C60 256 220 256 220 230 Z" fill="' + K.body('#e8e0d0') + '" stroke="' + INK + '" stroke-width="1.5"/><ellipse cx="140" cy="230" rx="80" ry="12" fill="#6a4a2a" stroke="' + INK + '" stroke-width="1.4"/>' +
    (function () { var g = '', i; for (i = 0; i < 46; i++) { var x = 68 + (i * 3.4), h = 44 + (i * 37) % 26; g += '<path d="M' + f1(x) + ' 232 Q' + f1(x + (i % 2 ? 3 : -3)) + ' ' + (230 - h * 0.6) + ' ' + f1(x + (i % 3 - 1) * 4) + ' ' + (230 - h) + '" stroke="' + (i % 3 ? '#5aa84a' : '#3a8a3a') + '" stroke-width="2" fill="none"/>'; } return g; })() +
    candle(140, 210, 1.3) +
    '<path d="M74 220 C100 230 180 230 206 220" fill="none" stroke="' + RED + '" stroke-width="4"/><path d="M74 225 C100 235 180 235 206 225" fill="none" stroke="' + WHT + '" stroke-width="4"/><path d="M74 230 C100 240 180 240 206 230" fill="none" stroke="' + GRN + '" stroke-width="4"/>' +
    stool(310, 240, 1.6) +
    '<path d="M286 150 l6 -10 l-2 -4 M316 154 l4 -14" stroke="#7a5233" stroke-width="2" fill="none"/>' +
    T(310, 120, '13 napig készül…', { s: 12.5, w: 700, c: '#5a2a1a' }) +
    L(90, 200, 40, 150, 'lucabúza', 'middle') + L(140, 150, 140, 60, 'gyertya', 'middle') +
    L(200, 226, 240, 276, 'nemzeti színű szalag', 'start') + L(288, 210, 250, 170, 'Luca széke', 'end'),
    'Luca-napi szokások: tálban kizöldült lucabúza gyertyával és nemzeti színű szalaggal, mellette a lassan készülő Luca széke');

  /* ---------- 11. Karácsony ---------- */
  var p11 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#f8ecd8', '#e8d0b0']) + '"/>' +
    '<path d="M0 250 H400 V300 H0 Z" fill="' + K.grad('l', ['#a8743a', '#7a5233']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    xtree(110, 252, 1.5) +
    R(170, 226, 34, 26, K.body('#3a78c8'), 2) + '<path d="M187 226 v26 M170 239 h34" stroke="' + GOLD + '" stroke-width="3"/>' + R(26, 230, 30, 22, K.body('#c8302a'), 2) + '<path d="M41 230 v22" stroke="' + GOLD + '" stroke-width="3"/>' +
    '<path d="M220 150 H360 V250 H220 Z" fill="' + K.body('#c89a5a', { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M210 154 L290 104 L370 154 Z" fill="' + K.body('#a8743a') + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M240 250 V196 H340 V250" fill="' + K.grad('l', ['#3a2a3a', '#1a1a2a']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M262 236 C262 222 280 222 280 236 Z" fill="' + K.body('#e8c890') + '" stroke="' + INK + '"/><circle cx="271" cy="222" r="5" fill="#f1c7a1" stroke="' + INK + '"/><path d="M266 220 C268 214 276 214 278 220" fill="#f4e090" stroke="' + INK + '"/>' +
    '<path d="M290 248 h30 l-4 -12 h-22 Z" fill="#a8743a" stroke="' + INK + '"/><circle cx="305" cy="232" r="5" fill="#f1c7a1" stroke="' + INK + '"/>' +
    '<path d="M290 116 l3 7 l8 0 l-6 5 l2 8 l-7 -5 l-7 5 l2 -8 l-6 -5 l8 0 Z" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<g transform="translate(372 210)"><path d="M0 -20 C10 -20 12 -10 8 -6 C14 -4 16 6 10 8 L12 20 H4 L0 10 L-4 20 H-12 L-10 8 C-16 6 -14 -4 -8 -6 C-12 -10 -10 -20 0 -20 Z" fill="' + K.body('#b86a2a') + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M-6 -2 h12" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="2 2"/><circle cx="-3" cy="-12" r="1.4" fill="#ffffff"/><circle cx="3" cy="-12" r="1.4" fill="#ffffff"/></g>' +
    L(110, 30, 60, 20, 'csillag', 'end') + L(146, 214, 200, 190, 'szaloncukor', 'start') + L(66, 190, 16, 166, 'gömb', 'start') +
    L(187, 240, 190, 282, 'ajándék', 'middle') + L(290, 170, 300, 70, 'betlehem', 'middle') + L(372, 226, 386, 272, 'mézeskalács', 'end'),
    'Karácsony: szaloncukros, gömbökkel díszített karácsonyfa csillaggal, alatta ajándékok; mellette egy kis betlehem és egy mézeskalács-figura');

  /* ---------- 12. Májusfa, Szent Iván ---------- */
  var p12 = K.svg(K.sky('#a8d4ee', '#f4f8ec') + K.ground(240, { c: '#9ac46a', pat: 'grass' }) +
    '<path d="M20 240 V170 H120 V240 Z" fill="' + K.body('#f4ecdc', { k: 0.1 }) + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M10 172 L70 120 L130 172 Z" fill="' + K.body('#c8743a') + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    R(40, 190, 22, 22, '#bfe0f4', 0, 1.2) + R(80, 196, 24, 44, K.body('#7a5233'), 0, 1.2) +
    '<path d="M168 244 L172 70 H178 L182 244 Z" fill="' + K.body('#f0e4cc') + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M160 76 C150 50 176 30 175 20 C190 34 200 56 190 76 Z" fill="' + K.ball('#5f9a48', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    [[RED, -30], ['#3a78c8', -14], [GOLD, 10], [GRN, 26], ['#9a4ac8', 40]].map(function (r) { return '<path d="M175 80 C' + (175 + r[1] * 0.5) + ' 100 ' + (175 + r[1]) + ' 120 ' + (175 + r[1] * 1.2) + ' 150" fill="none" stroke="' + r[0] + '" stroke-width="3.4"/>'; }).join('') +
    '<path d="M180 92 h8 v16 h-8 Z" fill="#5a8a5a" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M300 250 l20 -30 l20 30 Z M290 250 l24 -18 l6 18 Z" fill="#7a5233" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M296 236 C292 214 312 206 320 184 C326 204 346 210 340 232 C348 226 350 240 344 248 H300 C292 244 290 236 296 236 Z" fill="' + K.grad('l', ['#ffd447', '#f08a2a', '#d8402a']) + '" stroke="#a8402a" stroke-width="1.2"/>' +
    K.human(352, 168, 70, { c: '#ffffff', p: '#2a2a3a', arm: 'up' }) + '<path d="M334 172 C340 186 360 186 366 172" fill="none" stroke="#8a8a8a" stroke-width="1.4" stroke-dasharray="3 3"/>' +
    K.sun(380, 30, 14) +
    L(160, 56, 120, 40, 'feldíszített fa', 'end') + L(175, 130, 120, 100, 'színes szalagok', 'end') + L(176, 200, 220, 200, 'májusfa', 'start') +
    L(30, 220, 14, 280, 'lányos ház', 'start') + L(320, 220, 250, 280, 'Szent Iván-éji tűz', 'start') + L(352, 130, 300, 100, 'tűzugrás', 'end'),
    'Május 1. előtt éjjel a legények szalagokkal díszített májusfát állítanak a lányos ház elé; jobbra Szent Iván-éji tűz és egy átugró fiú');

  /* ---------- 13. Ünnepnaptár ---------- */
  function cal(x, day, mon, c) {
    return R(x, 60, 96, 120, K.body('#ffffff', { k: 0.05 }), 6) + '<path d="M' + x + ' 66 Q' + x + ' 60 ' + (x + 6) + ' 60 H' + (x + 90) + ' Q' + (x + 96) + ' 60 ' + (x + 96) + ' 66 V94 H' + x + ' Z" fill="' + K.body(c) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
      C(x + 24, 60, 4, '#d8d8d8', 1) + C(x + 72, 60, 4, '#d8d8d8', 1) +
      T(x + 48, 84, mon, { s: 14, w: 700, c: '#ffffff' }) + T(x + 48, 148, day, { s: 42, w: 700 }) +
      '<path d="M' + (x + 20) + ' 166 h56" stroke="' + RED + '" stroke-width="3"/><path d="M' + (x + 20) + ' 170 h56" stroke="#e8e8e8" stroke-width="3"/><path d="M' + (x + 20) + ' 174 h56" stroke="' + GRN + '" stroke-width="3"/>';
  }
  var p13 = K.svg(paper() + cal(28, '15', 'március', '#c8322f') + cal(152, '20', 'augusztus', '#3a8a4a') + cal(276, '23', 'október', '#3a5a9a') +
    L(76, 172, 76, 230, '1848–49-es\nforradalom', 'middle') + L(200, 172, 200, 230, 'államalapítás,\nSzent István', 'middle') + L(324, 172, 324, 230, '1956-os\nforradalom', 'middle') +
    T(200, 36, 'Három nemzeti ünnepünk', { s: 15, w: 700 }),
    'Három naptárlap: március 15., augusztus 20. és október 23., a három nemzeti ünnep');

  /* ---------- 14. Márton-nap ---------- */
  var p14 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#2a3a6a', '#6a6a8a', '#c8a080']) + '"/>' + K.ground(236, { c: '#8a9a5a', pat: 'grass' }) +
    '<path d="M300 40 a20 20 0 1 0 24 24 a16 16 0 1 1 -24 -24 Z" fill="#f4eecc" stroke="#9a9a7a" stroke-width="1"/>' +
    goose(110, 262, 1.8) +
    K.human(250, 268, 100, { c: '#3a78c8', p: '#2a2a3a', hair: '#8a5a2a' }) + '<path d="M264 224 L272 150" stroke="#7a5233" stroke-width="3"/>' + lantern(272, 230, 1, '#f0a030').replace('translate(272 230)', 'translate(272 230)') +
    K.human(330, 268, 90, { c: '#c8302a', p: '#2a2a3a', hair: '#3a2a1a' }) + '<path d="M344 228 L350 162" stroke="#7a5233" stroke-width="3"/>' + lantern(350, 240, 0.9, '#e8d040') +
    L(80, 220, 40, 160, 'Márton-napi liba', 'start') + L(272, 196, 200, 140, 'lámpás', 'end') + L(330, 230, 380, 290, 'felvonulás', 'end'),
    'Márton-nap: egy fehér liba, mögötte gyerekek világító lámpásokkal vonulnak az esti égbolt alatt');

  S.addFuzet({
    id: 'unnepek-hagyomanyok',
    order: 34,
    title: 'Ünnepek és népszokások',
    icon: '🎊',
    color: '#a8323a',
    blurb: 'Miért öltöznek ijesztő álarcba a busók, hogyan készül a hímes tojás, mit ültetünk Luca-napon, és mit ünneplünk március 15-én és augusztus 20-án?',
    cover: cover,
    links: [
      { href: '#/fuzetek/ido-naptar', label: '⏰ Füzet: Az idő és a naptár' },
      { href: '#/fuzetek/honfoglalas-kiralyok', label: '👑 Füzet: Honfoglalás és királyok' },
      { href: '#/fuzetek/magyarorszag', label: '🇭🇺 Füzet: Magyarország' },
      { href: '#/lecke/tortenelem/forradalom-1848', label: '🎖️ 1848–49 – történelem lecke' },
      { href: '#/lecke/tortenelem/huszadik-szazad', label: '📻 A 20. század – történelem lecke' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Mi az ünnep és a népszokás?',
        text: [
          'Az **ünnep** különleges nap, amikor abbahagyjuk a hétköznapi munkát, és együtt emlékezünk vagy örülünk valaminek.',
          'Vannak **nemzeti ünnepeink**, amikor a magyar történelem fontos eseményeire emlékezünk, és vannak **vallási** és **családi** ünnepek is.',
          'A **népszokások** olyan hagyományok, amelyeket a falvak népe nemzedékről nemzedékre adott tovább: dalok, táncok, játékok, jelmezek, ételek.'
        ],
        art: p1, caption: 'Népviseletben a falu ünnepén.',
        tudtad: 'Sok népszokás a **természet** körforgásához kapcsolódik: a tél búcsúztatásához, a tavasz érkezéséhez, az aratáshoz.'
      },
      {
        type: 'abra', title: 'Az ünnepek köre',
        art: p2, caption: 'Az év ünnepei a naptárban.',
        text: [
          'Az ünnepek minden évben **visszatérnek**: ezért rajzoljuk őket körbe, mint egy órát. Télen van a **farsang**, tavasszal a **húsvét**, nyáron az **aratás**, ősszel a **szüret** és a **Márton-nap**.',
          'A **húsvét** és a **farsang vége** minden évben más napra esik, ezért ezek **mozgó ünnepek**.'
        ]
      },
      {
        type: 'kerdes', title: 'Mi a farsang?',
        text: [
          'A **farsang** a **vízkereszttől** (január 6.) a **hamvazószerdáig** tartó vidám időszak. Ilyenkor bálokat, mulatságokat tartanak.',
          'Az iskolákban és óvodákban **jelmezbált** rendeznek: lehetsz királylány, bohóc, kalóz vagy katicabogár. Ilyenkor sütik a **farsangi fánkot** is.',
          'A farsang a **tél búcsúztatásának** ideje: a népszokások szerint a zajjal, maszkokkal elűzik a hideget.'
        ],
        art: p3, caption: 'Jelmezbál fánkkal.',
        tudtad: 'Hamvazószerdától kezdődik a húsvét előtti **negyvennapos böjt**, ezért a farsang végén még nagy lakomákat tartottak.'
      },
      {
        type: 'abra', title: 'A mohácsi busójárás',
        art: p4, caption: 'Egy busó teljes „felszerelésben”.',
        text: [
          'A farsang végén **Mohácson** a busók elűzik a telet. A busójárás a mohácsi **sokácok** (horvát népcsoport) hagyománya. Ijesztő, szarvas **faálarcot** és kifordított **birkabundát** viselnek, kolompolnak, kereplőznek.',
          'A busók csónakokon kelnek át a **Dunán**, és a farsang végén a telet jelképező **koporsót** máglyán elégetik. A busójárás **2009** óta az UNESCO szellemi kulturális örökségének része.'
        ],
        tudtad: 'Egy monda szerint a busók egyszer a **törököket** is elijesztették Mohácsról az ijesztő álarcaikkal és a nagy zajjal.'
      },
      {
        type: 'kerdes', title: 'Miért locsolnak húsvétkor?',
        text: [
          'A **húsvét** a keresztények legnagyobb ünnepe: Jézus feltámadására emlékeznek. Mindig a **tavaszi napéjegyenlőség** utáni első holdtölte utáni vasárnapra esik, ezért **március 22. és április 25.** között van.',
          '**Húsvéthétfőn** a fiúk **locsolóverset** mondanak, és meglocsolják a lányokat. Régen vödörnyi kútvízzel, ma inkább kölnivel. A víz a **tisztaság** és a **megújulás** jelképe.',
          'A lányok cserébe **festett tojást** adnak.'
        ],
        art: p5, caption: 'Húsvéthétfőn.',
        tudtad: 'A tojás az **új élet** jelképe: belőle kel ki a kiscsibe. Ezért lett a tavaszi ünnep fontos jelképe.'
      },
      {
        type: 'abra', title: 'Hogyan készül a hímes tojás?',
        art: p6, caption: 'A tojásírás lépései.',
        text: [
          'A **hímes tojás** mintáját **méhviasszal** „írják” a tojásra. Az **íróka** egy kis pálcika vékony fémcsővel, amelyben a gyertyán megolvasztott viasz folyik.',
          'Ezután a tojást **festékbe** mártják. Ahol viasz van, oda nem jut festék. Végül a viaszt a gyertya melegénél **leolvasztják**, és előtűnik a **fehér minta**.'
        ],
        tudtad: 'Régen **növényekkel** festették a tojást: a **vöröshagyma héja** például barnás-vöröses színt ad.'
      },
      {
        type: 'kerdes', title: 'Mi történt 1848. március 15-én?',
        text: [
          'Ezen a napon **Pesten** fiatalok, köztük **Petőfi Sándor** és **Jókai Mór**, a szabadságért és az egyenlőségért vonultak az utcára.',
          'Egy nyomdában engedély nélkül kinyomtatták követeléseiket, a **12 pontot**, és Petőfi versét, a **Nemzeti dalt**. Ezzel kezdődött az **1848–49-es forradalom és szabadságharc**.',
          'Ma ezen a napon piros-fehér-zöld **kokárdát** tűzünk a ruhánkra.'
        ],
        art: p7, caption: 'Kokárda és a nyomdagép.',
        tudtad: 'A 12 pont első követelése a **sajtószabadság** volt: hogy bárki szabadon írhassa és kinyomtathassa a véleményét.'
      },
      {
        type: 'kerdes', title: 'Mit ünneplünk augusztus 20-án?',
        text: [
          'Augusztus 20-án **Szent Istvánra**, első királyunkra emlékezünk, aki megalapította a **keresztény magyar államot**. Istvánt **1083. augusztus 20-án** avatták szentté.',
          'Ez az **új kenyér** ünnepe is: az aratás után az új búzából sütött kenyeret megáldják, és nemzeti színű szalaggal díszítik.',
          'Este Budapesten nagy **tűzijátékot** rendeznek a Duna fölött.'
        ],
        art: p8, caption: 'Tűzijáték és új kenyér.',
        tudtad: 'István király **1000** karácsonyán vagy **1001** elején kapta meg a koronát. Így lett Magyarország **királyság**.'
      },
      {
        type: 'kerdes', title: 'Ki az a Mikulás?',
        text: [
          'A Mikulás alakja **Szent Miklós** püspökre emlékeztet, aki sok száz évvel ezelőtt élt. A legenda szerint titokban **segített** a szegényeken.',
          'December **5-én este** a gyerekek kitisztított **csizmát** tesznek az ablakba. Reggelre, **december 6-ára** a Mikulás megtölti édességgel, dióval, mandarinnal.',
          'Aki rossz volt, a tréfa szerint **virgácsot** is kap. Ez egy kis vesszőcsokor.'
        ],
        art: p9, caption: 'Megtelt csizmák.',
        tudtad: 'Szent Miklós **Myra** városában élt, a mai **Törökország** területén.'
      },
      {
        type: 'kerdes', title: 'Mit csinálnak Luca-napon?',
        text: [
          '**December 13.** Luca napja. Ilyenkor tálba **búzát** vetnek, és öntözik. Karácsonyra kizöldül: ez a **lucabúza**, amely a hagyomány szerint bő termést jósol a következő évre.',
          'A népszokás szerint Luca napján kezdik el faragni a **Luca székét**, és minden nap csak egy kicsit dolgoznak rajta, hogy **karácsonyra** készüljön el.',
          'Innen ered a mondás: „Lassan készül, mint a Luca széke.”'
        ],
        art: p10, caption: 'Lucabúza és Luca széke.',
        tudtad: 'A régi naptár szerint Luca napja az év egyik **leghosszabb éjszakájára** esett. Ezért kapcsolódik hozzá sok hiedelem és tréfa.'
      },
      {
        type: 'kerdes', title: 'Hogyan ünnepeljük a karácsonyt?',
        text: [
          'A **karácsony** december 24–26. között van. A keresztények **Jézus születését** ünneplik, de sok család a szeretet és az együttlét ünnepeként tartja.',
          '**Szenteste** (december 24.) feldíszítjük a **karácsonyfát**, ajándékot adunk egymásnak. A magyar fákon szinte mindig ott lóg a **szaloncukor**.',
          'Régen a **betlehemezők** pásztornak öltözve, kis betlehemmel jártak házról házra, és énekeltek.'
        ],
        art: p11, caption: 'Karácsonyfa és betlehem.',
        tudtad: 'A **mézeskalácsot** régen mézeskalácsos mesterek készítették, és a vásárokban árulták. Ma otthon is sütünk és díszítünk.'
      },
      {
        type: 'kerdes', title: 'Milyen tavaszi és nyári szokások vannak?',
        text: [
          '**Május 1.** előtti éjjel a legények szalagokkal feldíszített **májusfát** állítanak a lányos házak elé. A hónap végén vidám mulatsággal „kitáncolják”.',
          '**Pünkösdkor** sok faluban versenyeken választották ki a **pünkösdi királyt**, aki egy évig különleges tiszteletet kapott.',
          '**Szent Iván éjjelén** (június 23-áról 24-ére virradó éjjel) tüzet raknak, és a fiatalok **átugorják** – persze csak felnőttek felügyeletével!'
        ],
        art: p12, caption: 'Májusfa és Szent Iván-éji tűz.',
        tudtad: 'A Szent Iván-éj a **nyári napforduló** idejére esik, amikor a legrövidebbek az éjszakák.'
      },
      {
        type: 'idovonal', title: 'Ünnepnaptár',
        text: ['A fontosabb ünnepek és népszokások egy év alatt.'],
        items: [
          { y: 'jan. 6.', t: 'Vízkereszt: kezdődik a farsang' },
          { y: 'febr.–márc.', t: 'Farsang vége, busójárás Mohácson' },
          { y: 'márc. 15.', t: 'Nemzeti ünnep: az 1848-as forradalom' },
          { y: 'márc.–ápr.', t: 'Húsvét, húsvéthétfőn locsolás' },
          { y: 'máj. 1.', t: 'Májusfa' },
          { y: 'jún. 24.', t: 'Szent Iván napja' },
          { y: 'aug. 20.', t: 'Nemzeti ünnep: Szent István, államalapítás, új kenyér' },
          { y: 'okt. 23.', t: 'Nemzeti ünnep: az 1956-os forradalom' },
          { y: 'nov. 11.', t: 'Márton-nap' },
          { y: 'dec. 6.', t: 'Mikulás' },
          { y: 'dec. 13.', t: 'Luca-nap' },
          { y: 'dec. 24–26.', t: 'Karácsony' }
        ],
        art: p13, caption: 'Három nemzeti ünnepünk.'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🪿', t: '**Márton-napon** (november 11.) libát esznek. A mondás szerint: „Aki Márton napján libát nem eszik, egész évben éhezik.” Sok helyen lámpásos felvonulást is tartanak.' },
          { icon: '🎎', t: 'Böjt idején sok faluban **kiszebábot** vittek körbe: ez egy szalmából készült, ruhába öltöztetett báb volt. A végén vízbe dobták vagy elégették, így búcsúztatták a telet.' },
          { icon: '🍬', t: 'A **szaloncukor** jellegzetesen magyar karácsonyfadísz: más országokban alig ismerik.' },
          { icon: '🔔', t: 'A **betlehemezés** egy kis színjáték: a gyerekek pásztornak, angyalnak öltözve eljátszották Jézus születésének történetét.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Melyik napon van Luca napja?', options: ['November 1-jén', 'December 13-án', 'December 31-én, szilveszterkor', 'Január 6-án'], answer: 1, explain: 'Luca napja december 13. Ilyenkor ültetik a lucabúzát, és kezdik faragni a Luca székét.' },
      { q: 'Melyik városban rendezik a híres busójárást?', options: ['Mohácson', 'Debrecenben', 'Egerben', 'Sopronban'], answer: 0, explain: 'A busójárás a mohácsi sokácok hagyománya; 2009 óta az UNESCO szellemi kulturális örökségének része.' },
      { q: 'Kire emlékezünk augusztus 20-án?', options: ['Petőfi Sándorra és a márciusi ifjakra', 'Szent István királyra', 'A Mikulásra, Szent Miklósra', 'Mátyás királyra és a fekete seregre'], answer: 1, explain: 'Augusztus 20-án Szent Istvánra és az államalapításra emlékezünk; ez az új kenyér ünnepe is.' },
      { q: 'Mivel rajzolják a mintát a hímes tojásra?', options: ['Kék golyóstollal és vonalzóval', 'Fehér krétával és vízzel', 'Ragasztóval és csillámporral', 'Olvasztott méhviasszal'], answer: 3, explain: 'A mintát íróka segítségével olvasztott méhviasszal írják a tojásra; a viasz alá nem jut festék.' },
      { q: 'Mikor teszik ki a gyerekek a csizmájukat a Mikulásnak?', options: ['December 1-jén este', 'Január 6-án este', 'December 5-én este', 'December 24-én reggel'], answer: 2, explain: 'December 5-én este teszik ki a csizmát, és december 6-án reggel nézik meg, mit hozott a Mikulás.' },
      { q: 'Melyik verset nyomtatták ki 1848. március 15-én a 12 ponttal együtt?', options: ['A Nemzeti dalt', 'A Himnuszt', 'A Szózatot', 'Az Anyám tyúkját'], answer: 0, explain: 'Petőfi Sándor Nemzeti dalát és a 12 pontot nyomtatták ki engedély nélkül március 15-én.' }
    ],
    stickers: {
      read: { name: 'Hímes tojás', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><path d="M50 12 C70 12 80 40 80 58 C80 78 66 90 50 90 C34 90 20 78 20 58 C20 40 30 12 50 12 Z" fill="#c8322f"/><g fill="none" stroke="#ffffff" stroke-width="2.4"><path d="M21 52 H79 M21 62 H79"/><path d="M32 36 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7"/><path d="M30 76 C38 68 44 68 50 76 C56 68 62 68 70 76"/></g><path d="M40 24 C44 20 50 20 54 22" fill="none" stroke="#f08a80" stroke-width="3" stroke-linecap="round"/></g>' },
      quiz: { name: 'Kokárda', svg: '<g stroke="#2b2b2b" stroke-width="1.8" stroke-linejoin="round"><path d="M42 56 L30 94 L38 88 L44 96 L52 60 Z" fill="#3a8a4a"/><path d="M58 56 L70 94 L62 88 L56 96 L48 60 Z" fill="#c8322f"/><circle cx="50" cy="44" r="34" fill="#3a8a4a"/><circle cx="50" cy="44" r="23" fill="#ffffff"/><circle cx="50" cy="44" r="13" fill="#c8322f"/></g>' }
    }
  });
})();
