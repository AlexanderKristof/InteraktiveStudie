/* „Miért? Hogyan?” képes füzet – Folyók és tavak: a Duna és a Balaton (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var WAT = '#5aa8d8', DEEP = '#2f78b0', SAND = '#e2cf9a', REED = '#8a9a4a';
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
  /* folyó: vastag kék sáv sötét parttal és világos sodorvonallal */
  function river(d, w, c) {
    return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w + 3) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + (c || WAT) + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#d8eef8" stroke-width="' + f1(Math.max(1, w * 0.18)) + '" stroke-linecap="round" stroke-dasharray="6 9" opacity=".9"/>';
  }
  function water(d, sw) { return '<path d="' + d + '" fill="' + K.grad('l', [mix(WAT, 0.25), DEEP]) + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '" stroke-linejoin="round"/><path d="' + d + '" fill="' + K.pat('waves', '#ffffff', { op: 0.4 }) + '"/>'; }
  function reeds(x, y, n, h) {
    var g = '', i;
    for (i = 0; i < n; i++) {
      var xx = x + i * 5, hh = h - (i % 3) * 6;
      g += '<path d="M' + xx + ' ' + y + ' Q' + (xx + 2) + ' ' + (y - hh * 0.6) + ' ' + (xx + (i % 2 ? 4 : -2)) + ' ' + (y - hh) + '" stroke="#5a6a2a" stroke-width="1.6" fill="none"/>';
      if (i % 2 === 0) g += '<ellipse cx="' + (xx + (i % 2 ? 4 : -2)) + '" cy="' + (y - hh + 6) + '" rx="2.2" ry="6" fill="#7a5233" stroke="' + INK + '" stroke-width=".8"/>';
    }
    return g;
  }
  function fish(x, y, s, c, flip) {
    return G(x, y, s, '<g' + (flip ? ' transform="scale(-1 1)"' : '') + '><path d="M-20 0 C-12 -10 8 -10 16 0 C8 10 -12 10 -20 0 Z" fill="' + K.body(c || '#8a9a6a', { k: 0.3 }) + '"/><path d="M-20 0 L-30 -8 L-28 0 L-30 8 Z" fill="' + mix(c || '#8a9a6a', -0.15) + '"/><circle cx="9" cy="-2" r="1.8" fill="#1d1d1d" stroke="none"/><path d="M-4 -8 L2 -13 L6 -7" fill="' + mix(c || '#8a9a6a', -0.1) + '"/></g>');
  }
  function boat(x, y, s) {
    return G(x, y, s, '<path d="M-24 0 H24 L16 10 H-16 Z" fill="' + K.body('#b8643a') + '"/><path d="M0 0 V-40" stroke-width="2"/><path d="M2 -38 L22 -4 H2 Z" fill="#ffffff"/><path d="M-2 -34 L-16 -4 H-2 Z" fill="#f0e6c8"/>');
  }
  function mountain(pts, snow) {
    return P('M' + pts, K.grad('l', ['#a8a49a', '#7a766e'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.5) + (snow ? P(snow, '#ffffff', 1.2) : '');
  }
  function heron(x, y, s) {
    return G(x, y, s, '<path d="M-4 0 L-6 30 M4 0 L6 30" fill="none" stroke-width="2"/><path d="M-18 -4 C-20 -18 0 -24 12 -14 C16 -10 14 2 0 2 C-10 2 -16 0 -18 -4 Z" fill="' + K.body('#b8c0c8', { k: 0.2 }) + '"/>' +
      '<path d="M8 -16 C10 -30 4 -36 8 -46 C10 -52 18 -52 20 -46" fill="none" stroke="#b8c0c8" stroke-width="5"/><path d="M8 -16 C10 -30 4 -36 8 -46 C10 -52 18 -52 20 -46" fill="none" stroke-width="1"/>' +
      '<circle cx="17" cy="-48" r="4.5" fill="#d8dde2"/><path d="M20 -48 L36 -46 L20 -45 Z" fill="#e8b830"/><path d="M14 -51 L2 -54" stroke="#1d1d1d" stroke-width="1.6"/><circle cx="18" cy="-49" r="1" fill="#1d1d1d" stroke="none"/>');
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(K.sky('#9fd0ee', '#e8f5fb') + K.sun(330, 50, 20) + K.cloud(120, 60, 0.9) +
    mountain('0 160 L50 70 L90 120 L130 60 L190 150 L220 170 L0 170 Z', 'M40 88 L50 70 L60 88 L54 84 L48 90 Z M120 78 L130 60 L142 80 L134 76 L126 82 Z') +
    K.ground(165, { c: '#9cc86a', pat: 'grass' }) +
    water('M210 250 C210 220 300 212 360 220 C400 226 400 270 380 280 C330 296 230 292 210 250 Z') +
    river('M128 168 C140 190 100 200 112 220 C124 240 170 232 190 246 C200 252 206 252 214 250', 10) +
    reeds(222, 282, 7, 26) + reeds(364, 290, 6, 22) +
    boat(300, 246, 0.8) + K.tree(40, 230, 1) + K.tree(66, 246, 0.8) + K.tree(380, 196, 0.7, 'fenyo') + K.tree(250, 194, 0.6) +
    heron(176, 280, 0.7),
    'Borító: hegyekből induló kanyargós folyó egy nagy tóba ömlik; a tavon vitorlás, a parton nád és szürke gém');

  /* ---------- 1. A víz körforgása ---------- */
  var p1 = K.svg(K.sky('#a8d4f0', '#eef7fc') +
    K.sun(362, 38, 16) +
    P('M0 300 V190 L60 140 L95 108 L130 150 L180 190 L250 236 L262 240 V300 Z', K.body('#8ab85a', { k: 0.12 }), 1.5) +
    P('M78 124 L95 108 L108 124 L100 121 L94 127 L86 121 Z', '#ffffff', 1) +
    '<path d="M0 272 H262" stroke="' + INK + '" stroke-width="1" stroke-dasharray="4 3"/>' +
    '<rect x="0" y="273" width="262" height="27" fill="' + K.pat('dots', '#2f78b0', { op: 0.55 }) + '"/>' +
    water('M255 238 H400 V300 H255 Z', 1.3) +
    K.cloud(200, 82, 1.25, '#f4f6f8') +
    '<g stroke="#3f80b8" stroke-width="2" stroke-linecap="round">' + [168, 182, 196, 210, 224].map(function (x, i) { return '<path d="M' + x + ' ' + (92 + (i % 2) * 8) + ' l-5 14 M' + (x - 8) + ' ' + (118 + (i % 2) * 6) + ' l-5 14"/>'; }).join('') + '</g>' +
    river('M118 152 C140 186 168 196 196 214 C214 226 236 236 258 240', 5) +
    arr(330, 232, 296, 112, '#e07a2a', 2, '5 4') + arr(356, 232, 316, 118, '#e07a2a', 2, '5 4') + arr(382, 232, 336, 124, '#e07a2a', 2, '5 4') +
    arr(36, 170, 36, 262, '#2f78b0', 2, '3 4') + arr(58, 156, 58, 262, '#2f78b0', 2, '3 4') +
    arr(190, 286, 250, 286, '#2f78b0', 2) +
    L(176, 46, 120, 30, 'felhő: a pára\nkicsapódik', 'end') +
    L(346, 38, 318, 22, 'Nap', 'end') +
    L(216, 140, 236, 170, 'csapadék', 'start') +
    L(356, 206, 390, 262, 'párolgás', 'end') +
    L(200, 216, 178, 262, 'folyó (lefolyás)', 'end') +
    L(58, 214, 74, 236, 'beszivárgás', 'start') +
    T(130, 292, 'talajvíz', { s: 12.5, w: 700, c: '#1f4f7e' }) +
    T(322, 290, 'tenger', { s: 13, w: 700, c: '#ffffff' }),
    'A víz körforgása: a Nap melege a tengerből párologtatja a vizet, a pára felhővé sűrűsödik, csapadékként lehull, és folyóként vagy a talajon át visszajut a tengerbe');

  /* ---------- 2. Forrás ---------- */
  var p2 = K.svg(K.sky('#cfe8f4', '#f4fafc') +
    P('M0 70 L80 40 L170 60 L260 30 L400 70 V300 H0 Z', K.grad('l', ['#9a9488', '#6e6a60']), 1.5) +
    '<path d="M0 70 L80 40 L170 60 L260 30 L400 70 V300 H0 Z" fill="' + K.pat('stones', '#4a463e', { op: 0.35 }) + '"/>' +
    P('M0 170 C80 150 150 180 200 170 C260 160 330 180 400 165 V300 H0 Z', K.body('#7aa84a', { k: 0.12 }), 1.4) +
    '<path d="M0 170 C80 150 150 180 200 170 C260 160 330 180 400 165 V300 H0 Z" fill="' + K.pat('grass', '#3a5a1a', { op: 0.5 }) + '"/>' +
    P('M92 112 C96 98 120 96 126 110 C130 122 120 130 108 130 C96 130 90 122 92 112 Z', '#3a3630', 1.4) +
    river('M110 124 C112 150 120 168 130 186 C142 206 170 214 200 232 C230 250 260 262 300 300', 6) +
    river('M330 96 C322 130 300 160 290 190 C282 214 250 230 214 240', 4) +
    G(318, 90, 1, P('M-8 0 C-6 -8 6 -8 8 0 C6 6 -6 6 -8 0 Z', '#3a3630', 1.2)) +
    '<g fill="' + K.ball('#b8b0a0', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1">' + [[150, 196], [160, 216], [240, 248], [270, 274], [118, 176]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="9" ry="5"/>'; }).join('') + '</g>' +
    K.tree(40, 200, 0.9, 'fenyo') + K.tree(60, 214, 0.7, 'fenyo') + K.tree(360, 210, 0.9, 'fenyo') + K.tree(380, 230, 0.7, 'fenyo') +
    L(98, 112, 64, 58, 'forrás: itt bukkan\nelő a föld alól', 'middle') +
    L(318, 92, 372, 120, 'másik forrás', 'end') +
    L(140, 194, 70, 250, 'patak', 'end') +
    L(296, 180, 360, 250, 'mellékpatak', 'middle') +
    L(212, 240, 180, 282, 'összefolynak', 'end') +
    L(200, 50, 200, 18, 'hegyvidék', 'middle'),
    'Hegyoldalban a föld alól előbukkanó forrás vize patakként fut lefelé, és egy másik forrásból jövő mellékpatakkal összefolyik');

  /* ---------- 3. Forrástól torkolatig ---------- */
  var p3 = K.svg(K.sky('#bfe0f2', '#f2f9fc') +
    P('M0 150 L40 60 L80 120 L110 80 L150 170 L230 214 L330 232 L400 236 V300 H0 Z', K.grad('l', ['#9cc86a', '#6a9a3a']), 1.5) +
    P('M30 82 L40 60 L52 84 L44 80 L38 86 Z M102 92 L110 80 L118 96 L112 92 L106 98 Z', '#ffffff', 1) +
    water('M352 236 C370 232 390 232 400 232 V300 H340 C346 280 348 252 352 236 Z', 1.3) +
    river('M58 96 C66 120 74 140 92 160 C110 178 130 186 150 196', 5) +
    river('M150 196 C180 206 200 222 226 222 C252 222 248 204 272 206 C296 208 290 232 314 234 C330 236 340 234 350 240', 8) +
    '<path d="M240 238 C230 252 262 258 268 246" fill="none" stroke="' + DEEP + '" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M350 240 L366 256 M350 240 L372 246 M350 240 L360 266" stroke="' + WAT + '" stroke-width="4" stroke-linecap="round"/>' +
    '<g fill="' + SAND + '" stroke="' + INK + '" stroke-width=".8"><path d="M356 248 l8 4 l-6 4 Z"/><path d="M360 258 l8 2 l-6 6 Z"/></g>' +
    '<path d="M0 272 H400" stroke="#ffffff" stroke-width="0"/>' +
    '<path d="M150 60 V272 M300 60 V272" stroke="#5a5a5a" stroke-width="1" stroke-dasharray="4 4"/>' +
    T(75, 286, 'felső szakasz', { s: 13, w: 700 }) + T(225, 286, 'középső szakasz', { s: 13, w: 700 }) + T(350, 286, 'alsó szakasz', { s: 13, w: 700 }) +
    L(58, 96, 22, 40, 'forrás', 'middle') +
    L(84, 150, 60, 210, 'gyors, sodró víz', 'middle') +
    L(226, 222, 200, 170, 'kanyarulat', 'middle') +
    L(254, 248, 236, 262, 'holtág', 'end') +
    L(362, 252, 360, 200, 'torkolat\n(delta)', 'middle') +
    T(376, 226, 'tenger', { s: 12, w: 700, c: '#1f4f7e' }),
    'Egy folyó útja oldalnézetben: a hegyi forrástól gyors, sodró felső szakaszon, kanyargós középső szakaszon és lassú alsó szakaszon át a torkolatig, ahol deltában ömlik a tengerbe');

  /* ---------- 4. Kanyarulat ---------- */
  var p4 = K.svg(paper('#eef4e6') +
    '<rect width="400" height="300" fill="' + K.pat('grass', '#5a7a3a', { op: 0.35 }) + '"/>' +
    river('M0 60 C80 60 140 70 160 120 C180 170 240 190 300 170 C360 150 380 200 400 240', 34) +
    P('M120 76 C150 86 156 104 150 118 C138 104 128 92 112 86 Z', SAND, 1.2) +
    P('M308 190 C280 202 250 202 232 192 C262 192 286 186 304 176 Z', SAND, 1.2) +
    '<path d="M190 34 C150 30 140 54 168 64" fill="none" stroke="' + INK + '" stroke-width="13" stroke-linecap="round"/><path d="M190 34 C150 30 140 54 168 64" fill="none" stroke="' + WAT + '" stroke-width="10" stroke-linecap="round"/>' +
    arr(30, 60, 86, 62, '#ffffff', 2.2) + arr(176, 154, 208, 176, '#ffffff', 2.2) + arr(330, 166, 362, 190, '#ffffff', 2.2) +
    '<path d="M168 130 C176 150 186 160 200 166" stroke="#c0392b" stroke-width="3" fill="none" stroke-dasharray="4 3"/>' +
    K.tree(260, 120, 0.9) + K.tree(90, 160, 1) + K.tree(380, 290, 0.8) +
    L(186, 150, 236, 120, 'külső ív: gyors víz,\nmossa a partot', 'start') +
    L(132, 92, 24, 26, 'belső ív: lassú víz,\nhomokot rak le', 'start') +
    L(270, 196, 250, 262, 'homokpad (zátony)', 'middle') +
    L(176, 38, 230, 30, 'lefűződött kanyar:\nholtág', 'start') +
    L(50, 66, 30, 104, 'folyásirány', 'start'),
    'Kanyargó folyó felülnézetből: a külső íven gyors víz mossa a partot, a belső íven a lassú víz homokpadot rak le; egy lefűződött kanyarból holtág lett');

  /* ---------- 5. A Duna útja ---------- */
  function lp(lon, lat) { return [f1(20 + (lon - 8) * 16.2), f1(30 + (49.5 - lat) * 40)]; }
  var DUNA = [[8.5, 47.95], [10, 48.4], [11.5, 48.75], [13.2, 48.55], [14.5, 48.25], [16.37, 48.2], [17.1, 48.14], [18.8, 47.8], [19.05, 47.5], [18.9, 46.2], [19.3, 45.3], [20.45, 44.82], [22.0, 44.6], [22.7, 44.0], [25.0, 43.65], [27.5, 44.1], [28.1, 45.3], [29.2, 45.3], [29.7, 45.2]];
  var dunaD = DUNA.map(function (p, i) { var q = lp(p[0], p[1]); return (i ? 'L' : 'M') + q[0] + ' ' + q[1]; }).join(' ');
  function city(lon, lat, t, a, dx, dy) {
    var q = lp(lon, lat);
    return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="4.5" fill="#c0392b" stroke="#ffffff" stroke-width="1.5"/>' + T(+q[0] + (dx || 0), +q[1] + (dy || 0), t, { s: 12, a: a || 'middle', w: 700 });
  }
  var bs = lp(29.7, 45.2);
  var p5 = K.svg('<rect width="400" height="300" fill="#e8f2f8"/>' +
    P('M0 0 H400 V300 H0 Z', K.grad('l', ['#eef2dc', '#e2e8c8']), 0) +
    P('M' + bs[0] + ' ' + (bs[1] - 60) + ' C' + (+bs[0] + 20) + ' ' + (bs[1] - 50) + ' 400 ' + (bs[1] - 70) + ' 400 ' + (bs[1] - 60) + ' V300 H' + (+bs[0] - 10) + ' C' + (+bs[0] - 4) + ' 270 ' + (+bs[0] - 12) + ' ' + (+bs[1] + 20) + ' ' + bs[0] + ' ' + (bs[1] - 60) + ' Z', K.grad('l', [mix(WAT, 0.2), DEEP]), 1.4) +
    '<path d="M60 64 C120 40 200 50 260 70" fill="none" stroke="#8a7a5a" stroke-width="10" stroke-linecap="round" opacity=".35"/>' +
    '<path d="M220 140 C250 110 300 120 320 150" fill="none" stroke="#8a7a5a" stroke-width="12" stroke-linecap="round" opacity=".35"/>' +
    river(dunaD, 5) +
    city(8.5, 47.95, '', 'start') + T(+lp(8.5, 47.95)[0] - 4, +lp(8.5, 47.95)[1] + 22, 'Fekete-erdő', { s: 12, a: 'start', w: 700, c: '#2f5a1a' }) +
    city(16.37, 48.2, 'Bécs', 'middle', 0, -10) + city(17.1, 48.14, 'Pozsony', 'start', 6, 16) + city(19.05, 47.5, 'Budapest', 'start', 8, 4) + city(20.45, 44.82, 'Belgrád', 'start', 8, -6) +
    L(390, 250, 360, 284, 'Fekete-tenger', 'end') +
    T(150, 40, 'Alpok', { s: 11, c: '#5a4a2a' }) + T(262, 128, 'Kárpátok', { s: 11, c: '#5a4a2a' }) +
    L(+lp(8.5, 47.95)[0], +lp(8.5, 47.95)[1], 40, 140, 'forrás', 'middle') +
    L(+lp(29.4, 45.25)[0], +lp(29.4, 45.25)[1], 320, 230, 'Duna-delta', 'end') +
    L(+lp(22.3, 44.4)[0], +lp(22.3, 44.4)[1], 236, 250, 'Vaskapu-szoros', 'middle') +
    L(+lp(13.5, 48.5)[0], +lp(13.5, 48.5)[1], 120, 160, 'kb. 2850 km hosszú út', 'middle'),
    'Vázlatos térkép a Duna útjáról: a németországi Fekete-erdőből Bécsen, Pozsonyon, Budapesten és Belgrádon át a Fekete-tengerig, ahol deltával ömlik a tengerbe');

  /* ---------- 6. A Duna Magyarországon ---------- */
  var p6 = K.svg('<rect width="400" height="300" fill="#f2f6fa"/>' +
    K.huMap([
      { lon: 17.63, lat: 47.68, t: 'Győr', a: 'end' },
      { lon: 19.04, lat: 47.5, t: 'Budapest', a: 'start' },
      { lon: 18.68, lat: 45.99, t: 'Mohács', a: 'end' }
    ], { names: false }) +
    T(205, 230, 'Duna', { s: 13, w: 700, c: '#1f5f9e' }) +
    L(93, 104, 64, 70, 'Szigetköz', 'end') +
    L(176, 105, 204, 62, 'Dunakanyar (Visegrád)', 'start') +
    L(179, 117, 236, 100, 'Szentendrei-sziget', 'start') +
    L(177, 150, 236, 162, 'Csepel-sziget', 'start') +
    L(170, 200, 120, 205, 'észak–déli irányban\nszeli át az országot', 'end'),
    'Magyarország vázlatos térképe a Dunával: Győr és a Szigetköz, a visegrádi Dunakanyar, Budapest, a Szentendrei- és a Csepel-sziget, délen Mohács');

  /* ---------- 7. Tisza szabályozása ---------- */
  var p7 = K.svg(paper('#f0f4e6') +
    '<rect width="400" height="300" fill="' + K.pat('grass', '#5a7a3a', { op: 0.25 }) + '"/>' +
    '<path d="M200 20 V285" stroke="' + INK + '" stroke-width="2"/>' +
    T(100, 22, 'Régen', { s: 14, w: 700 }) + T(300, 22, 'Ma', { s: 14, w: 700 }) +
    river('M100 40 C40 60 40 90 100 96 C170 102 170 134 100 140 C30 146 40 186 100 190 C160 194 170 230 110 240 C70 248 80 270 100 290', 9) +
    '<path d="M10 120 C30 110 50 130 70 120 M20 200 C40 192 60 210 80 200 M120 220 C140 212 160 230 180 220" stroke="#5aa8d8" stroke-width="4" fill="none" opacity=".7"/>' +
    reeds(20, 230, 6, 18) + reeds(150, 160, 5, 16) +
    river('M300 40 C296 100 304 180 300 290', 9) +
    '<path d="M300 40 C240 60 240 90 300 96 M300 140 C230 146 240 186 300 190" fill="none" stroke="#5aa8d8" stroke-width="6" stroke-dasharray="2 0" opacity=".75"/>' +
    P('M326 40 C322 100 330 180 326 290 L338 290 C342 180 334 100 338 40 Z', K.body('#8ab85a', { k: 0.2 }), 1.2) +
    P('M262 40 C266 100 258 180 262 290 L274 290 C270 180 278 100 274 40 Z', K.body('#8ab85a', { k: 0.2 }), 1.2) +
    L(62, 66, 30, 40, 'kanyargós meder', 'start') +
    L(60, 120, 30, 160, 'mocsár, ártér', 'start') +
    L(280, 110, 220, 130, 'holtág', 'end') +
    L(300, 240, 392, 280, 'átvágott, rövidebb meder', 'end') +
    L(332, 70, 370, 50, 'gát (töltés)', 'end'),
    'A Tisza régen és ma: régen kanyargós medre mocsaras ártéren folyt; a szabályozás után a kanyarokat átvágták, a régi kanyarok holtágak lettek, a folyót gátak kísérik');

  /* ---------- 8. Hogyan keletkeznek a tavak? ---------- */
  function frame(x, y, t) { return R(x, y, 190, 132, '#ffffff', 8, 1.4) + T(x + 95, y + 18, t, { s: 12.5, w: 700 }); }
  var p8 = K.svg(paper('#f6f4ec') +
    frame(8, 10, 'Jég vájta medence') + frame(202, 10, 'Vulkán krátere') + frame(8, 154, 'Lefűződött kanyar') + frame(202, 154, 'Gáttal duzzasztott tó') +
    /* gleccser */
    P('M14 140 L14 70 L50 40 L80 80 L118 60 L150 90 L192 60 V140 Z', K.grad('l', ['#a8a49a', '#7a766e']), 1.2) +
    P('M30 64 C60 70 70 90 100 92 C130 94 150 80 192 76 V96 C150 100 130 112 100 110 C70 108 50 96 30 84 Z', '#eef6fb', 1) +
    water('M60 140 C60 120 150 118 160 140 Z', 1.2) +
    L(150, 88, 172, 108, 'gleccser', 'start') +
    /* kráter */
    P('M208 140 L260 72 L340 72 L396 140 Z', K.grad('l', ['#8a6a5a', '#5a4038']), 1.2) +
    water('M266 84 C280 96 320 96 334 84 C324 80 276 80 266 84 Z', 1) +
    L(300, 88, 300, 122, 'kráter-tó', 'middle') +
    /* holtág */
    '<rect x="14" y="174" width="178" height="106" fill="#cfe4b0"/>' +
    river('M40 174 C40 220 60 240 100 240 C140 240 150 220 150 174', 8) +
    '<path d="M40 174 C40 190 40 200 30 206 M150 174 C150 190 150 200 160 206" fill="none" stroke="#cfe4b0" stroke-width="0"/>' +
    river('M14 200 H192', 10) +
    '<path d="M44 194 V206 M146 194 V206" stroke="#cfe4b0" stroke-width="12"/>' +
    L(100, 240, 100, 268, 'holtág', 'middle') +
    /* gát */
    water('M208 280 V200 C240 190 300 196 330 206 L330 280 Z', 1.2) +
    P('M330 196 L348 196 L360 280 L330 280 Z', K.body('#b8b0a0', { k: 0.2 }), 1.2) +
    '<path d="M348 250 C360 256 372 264 392 268" stroke="' + WAT + '" stroke-width="5" fill="none"/>' +
    L(345, 210, 370, 200, 'gát', 'start') +
    L(260, 240, 260, 266, 'víztározó', 'middle'),
    'Négy kis kép: jégár vájta medence tava, vulkáni kráterben gyűlt tó, folyókanyarulatból lefűződött holtág és gáttal felduzzasztott víztározó');

  /* ---------- 9. A Balaton ---------- */
  var BAL = 'M40 228 C44 214 62 208 84 200 C120 186 150 170 186 152 C210 140 226 128 244 118 C252 112 262 104 270 108 C274 112 280 106 290 98 C310 84 330 72 352 62 C364 56 372 60 368 70 C362 82 340 96 318 108 C296 120 286 126 282 132 C278 138 270 140 260 142 C240 152 214 166 190 180 C150 202 110 222 76 236 C58 242 38 240 40 228 Z';
  var p9 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#eef2dc', '#dfe8c4']) + '"/>' +
    '<rect width="400" height="300" fill="' + K.pat('grass', '#6a8a3a', { op: 0.2 }) + '"/>' +
    '<path d="M60 160 C70 130 110 120 130 130 M150 110 C160 84 200 80 214 96 M236 78 C246 54 280 50 290 66" fill="none" stroke="#8a7a5a" stroke-width="14" stroke-linecap="round" opacity=".35"/>' +
    water(BAL, 1.6) +
    P('M262 142 C258 128 266 116 276 112 C286 116 290 126 284 138 C278 144 268 146 262 142 Z', K.body('#8ab85a', { k: 0.15 }), 1.3) +
    river('M14 176 C24 196 30 206 38 222', 4) +
    E(30, 236, 16, 9, '#7aa86a', 1.2) + '<ellipse cx="30" cy="236" rx="16" ry="9" fill="' + K.pat('grass', '#3a5a1a', { op: 0.6 }) + '"/>' +
    river('M352 66 C364 90 380 110 392 150', 3) +
    G(150, 112, 1, '<path d="M-14 6 C-14 -10 -6 -18 0 -18 C6 -18 14 -10 14 6 Z" fill="' + K.body('#7a6a5a', { k: 0.2 }) + '"/>') +
    '<circle cx="40" cy="226" r="4" fill="#c0392b" stroke="#ffffff" stroke-width="1.4"/><circle cx="360" cy="64" r="4" fill="#c0392b" stroke="#ffffff" stroke-width="1.4"/>' +
    L(40, 226, 30, 276, 'Keszthely', 'middle') +
    L(14, 176, 14, 150, 'Zala folyó', 'start') +
    L(30, 238, 70, 268, 'Kis-Balaton', 'start') +
    L(150, 98, 100, 60, 'Badacsony (tanúhegy)', 'middle') +
    L(276, 120, 236, 40, 'Tihanyi-félsziget', 'middle') +
    L(360, 64, 330, 30, 'Siófok', 'middle') +
    L(384, 130, 330, 200, 'Sió-csatorna\n(a Dunába viszi\na vizet)', 'middle') +
    L(180, 172, 210, 236, 'sekély, homokos\ndéli part', 'middle') +
    T(150, 184, 'Balaton', { s: 15, w: 700, c: '#ffffff' }),
    'A Balaton vázlatos képe felülről: nyugaton Keszthely, a Zala folyó és a Kis-Balaton, északon a Badacsony, középen a Tihanyi-félsziget, keleten Siófok és a Sió-csatorna');

  /* ---------- 10. Miért sekély a Balaton? ---------- */
  var p10 = K.svg(K.sky('#cfe8f8', '#f6fbfd') +
    P('M0 140 L30 110 L70 70 L110 100 L130 150 L150 160 V300 H0 Z', K.body('#7a9a4a', { k: 0.15 }), 1.5) +
    P('M30 110 L70 70 L110 100 L96 104 L70 84 L42 112 Z', '#6a8a3a', 1) +
    '<g>' + [40, 60, 80].map(function (x, i) { return K.tree(x, 116 - i * 8 + (i === 2 ? 20 : 0), 0.5); }).join('') + '</g>' +
    water('M150 160 H400 V172 C330 176 300 182 260 186 C230 196 214 214 200 216 C190 214 176 196 164 184 Z', 1.4) +
    P('M150 160 L164 184 C176 196 190 214 200 216 C214 214 230 196 260 186 C300 182 330 176 400 172 V300 H130 V160 Z', K.grad('l', ['#d8c08a', '#b89a62']), 1.4) +
    '<path d="M150 160 L164 184 C176 196 190 214 200 216 C214 214 230 196 260 186 C300 182 330 176 400 172 V300 H130 Z" fill="' + K.pat('sand', '#7a6440', { op: 0.6 }) + '"/>' +
    K.human(372, 172, 46, { c: '#e8584a', p: '#3d4a66' }) +
    '<path d="M330 160 H400" stroke="#ffffff" stroke-width="0"/>' +
    '<path d="M110 160 H400" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="6 4" opacity=".8"/>' +
    '<path d="M240 160 V186" stroke="#c0392b" stroke-width="2"/><path d="M234 160 H246 M234 186 H246" stroke="#c0392b" stroke-width="2"/>' +
    '<path d="M200 160 V216" stroke="#7a1a1a" stroke-width="2"/><path d="M194 216 H206" stroke="#7a1a1a" stroke-width="2"/>' +
    L(80, 76, 60, 30, 'északi part: hegyek', 'start') +
    L(240, 174, 262, 130, 'átlagosan csak\nkb. 3 m mély', 'middle') +
    L(200, 210, 150, 264, 'Tihanyi-kút:\ntöbb mint 10 m', 'middle') +
    L(340, 176, 330, 250, 'déli part: lassan\nmélyülő homok', 'middle') +
    T(350, 116, 'itt még leér\na lábad!', { s: 11.5, w: 700 }),
    'A Balaton keresztmetszete: az északi parton hegyek, a déli part sekély, homokos és lassan mélyül; a tó átlagosan csak kb. 3 méter mély, a Tihanyi-kútnál több mint 10 méter');

  /* ---------- 11. Élet a vízben és a parton ---------- */
  var p11 = K.svg(K.sky('#cfe8f8', '#f4fafc') +
    water('M0 120 H400 V300 H0 Z', 1.2) +
    '<rect x="0" y="120" width="400" height="180" fill="' + K.grad('l', ['#6ab0d8', '#2a5a7e'], {}) + '" opacity=".5"/>' +
    P('M0 260 C80 250 160 270 240 262 C300 256 360 270 400 262 V300 H0 Z', K.grad('l', ['#8a7a5a', '#5a4a3a']), 1.3) +
    P('M0 120 H60 L80 300 H0 Z', K.body('#8ab85a', { k: 0.15 }), 1.3) +
    reeds(40, 124, 14, 60) + reeds(64, 150, 6, 30) +
    '<path d="M96 260 C100 230 92 210 98 190 M110 262 C106 236 116 214 110 196" stroke="#3a7a3a" stroke-width="3" fill="none"/>' +
    heron(30, 120, 1) +
    fish(150, 170, 1.3, '#b89a4a') + fish(300, 220, 1.6, '#6a6a5a', true) + fish(240, 150, 1.1, '#8a9a7a') + fish(350, 150, 0.9, '#9a8a4a', true) +
    G(170, 246, 1, '<path d="M-10 0 C-10 -6 10 -6 10 0 C10 6 -10 6 -10 0 Z" fill="' + K.body('#8a7a6a') + '"/>' + '<path d="M-8 -2 L-14 -10 M8 -2 L14 -10" fill="none"/>') +
    G(330, 112, 1, '<path d="M-16 6 C-18 -6 4 -10 14 -4 C18 0 18 6 10 8 Z" fill="#ffffff"/><path d="M8 -4 C10 -20 2 -26 8 -34 C12 -38 18 -36 18 -32" fill="none" stroke="#ffffff" stroke-width="4"/><path d="M8 -4 C10 -20 2 -26 8 -34 C12 -38 18 -36 18 -32" fill="none" stroke-width="1"/><path d="M18 -32 L26 -30 L18 -29 Z" fill="#e8801a"/>') +
    G(120, 132, 1, '<ellipse cx="0" cy="0" rx="14" ry="4" fill="#4a8a3a"/><circle cx="-4" cy="-6" r="4" fill="#5a9a4a"/><circle cx="-6" cy="-8" r="1.2" fill="#1d1d1d" stroke="none"/>') +
    L(30, 80, 70, 40, 'szürke gém', 'start') +
    L(60, 100, 110, 86, 'nádas', 'start') +
    L(330, 112, 330, 80, 'bütykös hattyú', 'middle') +
    L(150, 170, 120, 200, 'ponty', 'end') +
    L(300, 220, 300, 250, 'harcsa', 'middle') +
    L(240, 150, 220, 190, 'süllő (fogas)', 'middle') +
    L(346, 154, 330, 190, 'keszeg', 'end') +
    L(170, 246, 210, 284, 'kagyló', 'start') +
    L(120, 128, 160, 108, 'béka', 'start'),
    'Tópart keresztmetszete: a nádasban szürke gém, a vízen hattyú és béka, a vízben ponty, süllő, keszeg és harcsa, az iszapos fenéken kagyló');

  /* ---------- 12. Tiszavirágzás ---------- */
  function mayfly(x, y, s, rot) {
    return G(x, y, s, '<path d="M-4 0 C-30 4 -60 10 -90 24 M-4 2 C-30 8 -58 18 -86 34" fill="none" stroke-width="1.2"/>' +
      '<path d="M-2 -2 C-8 -40 10 -58 28 -48 C30 -30 16 -10 6 -2 Z" fill="#fbf6e8" opacity=".95"/><path d="M4 -2 C6 -28 24 -40 34 -34 C32 -22 20 -8 10 0 Z" fill="#f4ecd8" opacity=".95"/>' +
      '<path d="M-6 0 C-4 -4 18 -4 22 0 C18 4 -4 4 -6 0 Z" fill="' + K.body('#d8b878', { k: 0.25 }) + '"/><circle cx="23" cy="-1" r="3" fill="#7a5a3a"/>' +
      '<path d="M8 2 L4 12 M14 2 L14 12 M18 2 L22 10" fill="none" stroke-width="1"/>', rot);
  }
  var p12 = K.svg(K.sky('#f6d6a8', '#fbeedc') +
    water('M0 150 H400 V300 H0 Z', 1.2) +
    P('M0 150 H120 C110 190 120 240 110 300 H0 Z', K.grad('l', ['#a8865a', '#7a5a3a']), 1.4) +
    '<g fill="#3a2a1a" stroke="' + INK + '" stroke-width="1">' + [[60, 200], [90, 230], [50, 260], [86, 180]].map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' h30 a5 5 0 0 1 0 10 h-30 Z"/>'; }).join('') + '</g>' +
    G(94, 234, 0.7, '<path d="M-14 0 C-14 -5 14 -5 18 0 C14 5 -14 5 -14 0 Z" fill="#c8a878"/><path d="M-4 -4 L0 -10 M4 -4 L8 -10" fill="none"/>') +
    mayfly(220, 90, 1.5, -8) + mayfly(330, 60, 0.8, 6) + mayfly(160, 40, 0.6, -14) + mayfly(370, 130, 0.6, 0) +
    '<g fill="#fbf6e8" stroke="' + INK + '" stroke-width=".6">' + [[260, 140], [290, 146], [200, 148], [330, 152]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="6" ry="2"/>'; }).join('') + '</g>' +
    L(250, 80, 300, 30, 'kifejlett tiszavirág:\ncsak néhány órát él', 'middle') +
    L(150, 122, 150, 70, 'hosszú farokfonalak', 'end') +
    L(102, 236, 190, 214, 'lárva: 3 évig él\na vízben', 'start') +
    L(100, 186, 160, 180, 'üregek a parti agyagban', 'start') +
    L(290, 146, 330, 240, 'vízre hullott kérészek:\nhalak lakomája', 'middle'),
    'Tiszavirágzás: a meder agyagos falában fúrt üregekben három évig élő lárvákból kikelt kérészek rajzanak a víz fölött, majd néhány óra múlva a vízre hullanak');

  /* ---------- 13. Árvíz ---------- */
  var p13 = K.svg(K.sky('#9aa8b8', '#dde4ec') + K.cloud(80, 60, 1, '#8a96a4') + K.cloud(300, 50, 1.2, '#7a8694') +
    '<g stroke="#3f80b8" stroke-width="1.6">' + [50, 70, 92, 316, 334, 352].map(function (x) { return '<path d="M' + x + ' 68 l-4 14 M' + (x + 8) + ' 86 l-4 14"/>'; }).join('') + '</g>' +
    P('M0 300 V210 H70 L110 150 H140 L160 210 H240 L260 150 H290 L330 210 H400 V300 Z', K.body('#8ab85a', { k: 0.15 }), 1.5) +
    water('M160 210 L140 170 C170 166 230 166 260 170 L240 210 Z', 1.2) +
    water('M152 190 L160 210 H240 L248 190 Z', 1) +
    '<path d="M150 186 H250" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="5 4"/>' +
    '<path d="M140 170 H260" stroke="#c0392b" stroke-width="1.8" stroke-dasharray="5 4"/>' +
    '<g fill="' + K.body('#c8b07a', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1">' + [[262, 144], [278, 144], [270, 136]].map(function (p) { return '<rect x="' + (p[0] - 8) + '" y="' + (p[1] - 5) + '" width="16" height="9" rx="3"/>'; }).join('') + '</g>' +
    G(360, 210, 1, '<rect x="-18" y="-26" width="36" height="26" fill="#f2e6cc"/><path d="M-22 -26 L0 -42 L22 -26 Z" fill="#c0392b"/><rect x="-5" y="-14" width="10" height="14" fill="#7a5233"/>') +
    K.tree(40, 210, 0.8) +
    L(200, 200, 200, 256, 'meder: itt folyik\nrendesen a víz', 'middle') +
    L(150, 172, 110, 130, 'árvízkor a víz\nmagasra emelkedik', 'middle') +
    L(124, 170, 70, 190, 'gát\n(töltés)', 'middle') +
    L(272, 136, 326, 120, 'homokzsákok', 'middle') +
    L(352, 208, 350, 236, 'a gát mögött\nbiztonságban', 'middle'),
    'Árvíz: a sok esőtől megáradt folyó vize magasra emelkedik a medrében, de a gátak és a homokzsákok megvédik a mögöttük álló házakat');

  /* ---------- 14. Hévízi-tó ---------- */
  function lotus(x, y, s) {
    return G(x, y, s, '<ellipse cx="0" cy="6" rx="18" ry="5" fill="#4a8a3a"/><path d="M0 4 C-10 -4 -10 -16 0 -22 C10 -16 10 -4 0 4 Z" fill="#f4a8c0"/><path d="M0 4 C-16 0 -20 -10 -14 -16 C-6 -10 -2 -4 0 4 Z M0 4 C16 0 20 -10 14 -16 C6 -10 2 -4 0 4 Z" fill="#f8c0d0"/>');
  }
  var p14 = K.svg(K.sky('#c8dce8', '#eef4f8') +
    P('M0 160 C80 150 320 150 400 160 V300 H0 Z', K.body('#7aa84a', { k: 0.15 }), 1.4) +
    water('M30 210 C30 170 370 170 370 210 C370 260 30 260 30 210 Z', 1.5) +
    '<g fill="none" stroke="#ffffff" stroke-width="2.4" opacity=".75" stroke-linecap="round">' + [90, 160, 240, 310].map(function (x) { return '<path d="M' + x + ' 186 C' + (x - 8) + ' 170 ' + (x + 8) + ' 160 ' + x + ' 144"/>'; }).join('') + '</g>' +
    lotus(80, 222, 0.9) + lotus(120, 232, 0.7) + lotus(300, 226, 0.9) +
    G(200, 176, 1, '<rect x="-60" y="-50" width="120" height="50" fill="#f2e6cc"/><path d="M-70 -50 L0 -80 L70 -50 Z" fill="' + K.body('#7a5a3a') + '"/><path d="M-6 -80 V-94 M-2 -94 H2" fill="none"/>' + [-44, -20, 4, 28].map(function (x) { return '<rect x="' + x + '" y="-40" width="14" height="18" fill="#9ac8e0"/>'; }).join('')) +
    '<path d="M200 176 V200" stroke="' + INK + '" stroke-width="3"/>' +
    '<path d="M200 230 C196 246 204 262 200 280" stroke="#e07a2a" stroke-width="2.4" fill="none" stroke-dasharray="4 3"/>' +
    L(160, 150, 120, 120, 'pára: a víz télen\nis meleg', 'end') +
    L(80, 214, 46, 276, 'tündérrózsák', 'middle') +
    L(200, 140, 260, 116, 'fürdőház', 'start') +
    L(200, 270, 260, 284, 'meleg forrás a tó alján', 'start'),
    'A Hévízi-tó: meleg forrás táplálja, ezért télen is párolog; vizén tündérrózsák nyílnak, közepén fürdőház áll');

  S.addFuzet({
    id: 'folyok-tavak',
    order: 29,
    title: 'Folyók és tavak: a Duna és a Balaton',
    icon: '🏞️',
    color: '#1f6f8b',
    blurb: 'Honnan jön a víz a folyókba, miért kanyarog a Duna, hogyan születnek a tavak, és ki él a Balatonban? Evezz velünk!',
    cover: cover,
    links: [
      { href: '#/lecke/foldrajz/vizburok', label: '💧 A vízburok – földrajz lecke' },
      { href: '#/lecke/foldrajz/magyarorszag', label: '🗺️ Magyarország – földrajz lecke' },
      { href: '#/felfedezo/vizeromu', label: '⚡ A vízerőmű – modell' },
      { href: '#/fuzetek/magyarorszag', label: '🇭🇺 Füzet: Magyarország' },
      { href: '#/fuzetek/idojaras', label: '🌦️ Füzet: Az időjárás' }
    ],
    pages: [
      {
        type: 'abra', title: 'Honnan jön a víz?',
        art: p1, caption: 'A víz körforgása.',
        text: [
          'A víz a Földön **körbe-körbe jár**. A **Nap** melege a tengerekből és a tavakból vizet **párologtat**. A láthatatlan pára felszáll, a magasban lehűl, és apró cseppekké sűrűsödik: így lesz belőle **felhő**.',
          'A felhőből **eső** vagy **hó** hullik. A víz egy része **folyókban** fut vissza a tengerbe, más része **beszivárog** a földbe, és **talajvízként** halad tovább. Aztán kezdődik minden elölről.'
        ]
      },
      {
        type: 'kerdes', title: 'Hol születik a folyó?',
        text: [
          'A legtöbb folyó egy **forrásnál** kezdődik. A forrásban a **föld alól** bukkan elő a víz, amely korábban esőként vagy olvadó hóként szivárgott le a kőzetek közé.',
          'A forrás vizéből **patak** lesz, amely a hegyoldalon lefelé siet. Útközben más patakokkal **összefolyik**, egyre több vizet gyűjt, és végül **folyóvá** nő.',
          'A nagy folyóba ömlő kisebb vizeket **mellékfolyóknak** hívjuk.'
        ],
        art: p2, caption: 'Forrás és patakok a hegyoldalon.',
        tudtad: 'A Duna a németországi **Fekete-erdőben** két patakból, a **Bregből** és a **Brigachból** születik.'
      },
      {
        type: 'abra', title: 'A folyó útja a forrástól a torkolatig',
        art: p3, caption: 'Egy folyó három szakasza.',
        text: [
          'A **felső szakaszon** a víz meredek hegyoldalon rohan lefelé: gyors, sodró, köveket görget. A **középső szakaszon** már lassabb, és **kanyarogni** kezd.',
          'Az **alsó szakaszon**, a síkságon a víz lassan hömpölyög, és sok **iszapot, homokot** rak le. Ahol a folyó egy másik folyóba, tóba vagy tengerbe ömlik, az a **torkolat**. Ha a lerakott hordalék szigeteket épít, és a folyó sok ágra szakad, azt **deltának** hívjuk.'
        ]
      },
      {
        type: 'kerdes', title: 'Miért kanyarog a folyó?',
        text: [
          'A víz egy kanyarban a **külső íven gyorsabban** folyik, ezért ott **elmossa a partot**, és a meder egyre beljebb vájódik.',
          'A **belső íven** a víz **lassú**, ezért ott lerakja a homokot: **homokpad**, zátony keletkezik. Így a kanyarok idővel egyre nagyobbak lesznek.',
          'Néha a folyó egy nagy kanyar „nyakán” áttöri magát. A levágott kanyarból tó lesz: ez a **holtág**.'
        ],
        art: p4, caption: 'Kanyargó folyó felülről.',
        tudtad: 'A holtágak csendes vize sok halnak, madárnak és **tündérrózsának** ad otthont.'
      },
      {
        type: 'kerdes', title: 'A Duna, Európa nagy folyója',
        text: [
          'A **Duna** kb. **2850 km** hosszú: Európában csak a Volga hosszabb nála. Németországban, a **Fekete-erdőben** ered, és kelet felé folyik.',
          'Útja során **tíz országon** halad át vagy azok határán folyik, köztük Ausztrián, Szlovákián, **Magyarországon**, Szerbián és Románián. Négy főváros is a partján fekszik: **Bécs, Pozsony, Budapest és Belgrád**.',
          'A **Fekete-tengerbe** ömlik, egy hatalmas, mocsaras **deltával**.'
        ],
        art: p5, caption: 'A Duna útja vázlatos térképen.',
        tudtad: 'A Duna-delta Európa egyik legnagyobb vizes élőhelye: nádasaiban rengeteg **pelikán** és más vízimadár él.'
      },
      {
        type: 'abra', title: 'A Duna Magyarországon',
        art: p6, caption: 'A Duna hazai szakasza.',
        text: [
          'A Duna Magyarországon **több mint 400 km**-t tesz meg. Először nyugatról kelet felé folyik, a **Szigetköz** sok kis ága között. **Visegrádnál** a hegyek között éles kanyart vesz: ez a **Dunakanyar**.',
          'Innen **dél felé** fordul, és kettészeli az országot. **Budapesten** halad át, ahol sok híd ível fölötte. Legnagyobb hazai szigetei a **Szentendrei-sziget** és a **Csepel-sziget**.'
        ]
      },
      {
        type: 'kerdes', title: 'A Tisza: a kanyargós folyó',
        text: [
          'A **Tisza** Magyarország második nagy folyója. A **Kárpátokban** ered két ágból, a **Fehér-** és a **Fekete-Tiszából**, és Szerbiában ömlik a **Dunába**.',
          'Régen nagyon **kanyargós** volt, és az áradásai hatalmas területet borítottak **mocsárral**. A 19. században **szabályozták**: sok kanyarját átvágták, és **gátakat** építettek mellé. Így a folyó jóval **rövidebb** lett, és a mocsarak helyén szántóföldek lettek.',
          'A Tiszán épült **Kiskörénél** az ország legnagyobb **mesterséges tava**, a **Tisza-tó**.'
        ],
        art: p7, caption: 'A Tisza régen és ma.',
        tudtad: 'A szabályozáskor a Tisza Tiszabecstől a torkolatig tartó szakasza kb. **1420 km**-ről kb. **970 km**-re rövidült.'
      },
      {
        type: 'kerdes', title: 'Hogyan keletkeznek a tavak?',
        text: [
          'A **tó** olyan mélyedés, amelyben összegyűlik a víz. A mélyedés sokféleképpen születhet.',
          'Régen hatalmas **jégárak** (gleccserek) vájtak medencéket a hegyekben. A kialudt **vulkánok** kráterében is tó gyűlhet. A folyó levágott kanyarjából **holtág** lesz. Máshol a **földkéreg süllyedt** be, ahogy a Balaton medencéjénél is.',
          'Az ember is készít tavakat: egy **gáttal** felduzzasztja a folyót, és **víztározó** keletkezik.'
        ],
        art: p8, caption: 'Négyféle tókeletkezés.',
        tudtad: 'A tavak nem örökéletűek: a befolyó patakok hordaléka és a növények lassan **feltöltik** őket, így sok tóból idővel láp vagy rét lesz.'
      },
      {
        type: 'abra', title: 'A Balaton, a „magyar tenger”',
        art: p9, caption: 'A Balaton felülről.',
        text: [
          'A **Balaton** Közép-Európa **legnagyobb tava**: kb. **77 km hosszú** és kb. **594 km²** területű. Legnagyobb befolyója a **Zala** folyó, amely a **Kis-Balatonon** át érkezik. A tó vize a **Sió-csatornán** át jut a Dunába.',
          'Az északi partját tanúhegyek, köztük a **Badacsony** kísérik, a **Tihanyi-félsziget** pedig mélyen benyúlik a tóba.'
        ]
      },
      {
        type: 'kerdes', title: 'Miért sekély és meleg a Balaton?',
        text: [
          'A Balaton nagy, de nagyon **sekély**: átlagosan csak **kb. 3 méter** mély. Legmélyebb pontja a **Tihanyi-kút**, ahol a víz több mint 10 méter mély.',
          'A sekély víz nyáron **gyorsan felmelegszik**, ezért olyan jó benne fürödni. A **déli parton** a meder lassan mélyül, a gyerekek messze besétálhatnak.',
          'A szél viszont a sekély vízen gyorsan **nagy hullámokat** kelt. Ezért figyelni kell a **viharjelző** fényekre!'
        ],
        art: p10, caption: 'A Balaton keresztmetszete.',
        tudtad: 'A viharjelző lámpák **elsőfokú** figyelmeztetésnél percenként **45-ször**, **másodfokúnál** percenként **90-szer** villannak fel.'
      },
      {
        type: 'abra', title: 'Ki él a vízben és a parton?',
        art: p11, caption: 'Élet egy tó partján.',
        text: [
          'A part menti **nádas** sok állat bölcsője. Itt fészkelnek a vízimadarak, és a sekély vízben vadászik a **szürke gém**.',
          'A vízben **pontyok**, **keszegek** és ragadozó **süllők** úsznak. A Balatonban élő süllőt **fogasnak** is hívják. A fenék közelében él a **harcsa**, a legnagyobb hazai ragadozó halunk.'
        ]
      },
      {
        type: 'kerdes', title: 'Mi az a tiszavirágzás?',
        text: [
          'A **tiszavirág** nem virág, hanem egy **kérész**, Európa legnagyobb kérészfaja. Lárvái **három évig** élnek a folyó vizében, a parti agyagba fúrt üregekben.',
          'Nyár elején a lárvákból egyszerre milliószámra kelnek ki a kifejlett kérészek, és táncolva rajzanak a víz fölött: ez a **tiszavirágzás**.',
          'A kifejlett tiszavirág csak **néhány órát** él: párosodik, a nőstény lerakja petéit, aztán elpusztul. Innen ered a mondás: **„tiszavirág-életű”**.'
        ],
        art: p12, caption: 'Rajzó tiszavirágok.',
        tudtad: 'A tiszavirág **védett** állat. Ma már csak kevés folyóban él, főleg a **Tiszán**.'
      },
      {
        type: 'kerdes', title: 'Mi véd az árvíztől?',
        text: [
          'Ha sokáig esik az eső, vagy tavasszal gyorsan olvad a hó a hegyekben, a folyók **megáradnak**. A víz kilép a medréből, és elöntheti a falvakat.',
          'A folyók mellé ezért magas földsáncokat, **gátakat** (töltéseket) építenek. Árvízkor sok ember segít **homokzsákokkal** magasítani és erősíteni a gátat.',
          'Az árvízvédelem mellett a folyók sok mást is adnak: **ivóvizet**, **öntözővizet**, **hajóutat**, és a **vízerőművek** áramot termelnek belőlük.'
        ],
        art: p13, caption: 'Megáradt folyó a gátak között.',
        tudtad: 'Magyarország sík vidékein sok ezer kilométer **árvízvédelmi gát** fut a folyók mentén.'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '♨️', t: 'A **Hévízi-tavat** meleg forrás táplálja a tó alján, ezért a vize **télen is** olyan meleg, hogy fürödni lehet benne.' },
          { icon: '🌍', t: 'A Föld vizének **kb. 97%-a sós** tengervíz. Az édesvíz nagy része jégként vagy a föld alatt rejtőzik.' },
          { icon: '🗺️', t: 'A **Duna tíz országot** érint útja során: több országon folyik át, mint a világ bármelyik más folyója.' },
          { icon: '🦦', t: 'A tisztavizű folyók partján élő **vidra** remekül úszik: hártyás lába és vízhatlan bundája van.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Mi a neve annak a helynek, ahol egy folyó egy másik folyóba, tóba vagy tengerbe ömlik?', options: ['Forrás', 'Torkolat', 'Gleccserjég', 'Vízesés'], answer: 1, explain: 'A torkolat a folyó vége, ahol egy másik vízbe ömlik. A forrás a kezdete.' },
      { q: 'Melyik tengerbe ömlik a Duna?', options: ['a Földközi-tengerbe', 'az Adriai-tengerbe', 'a Fekete-tengerbe', 'a Balti-tengerbe'], answer: 2, explain: 'A Duna nagy deltával ömlik a Fekete-tengerbe.' },
      { q: 'Nagyjából milyen mély átlagosan a Balaton?', options: ['kb. 3 méter', 'kb. 30 méter', 'kb. 100 méter', 'kb. 1 kilométer'], answer: 0, explain: 'A Balaton nagyon sekély: átlagosan csak kb. 3 méter mély.' },
      { q: 'Mi történik a vízzel, amikor a Nap melegíti a tengert?', options: ['Megfagy', 'Elsüllyed', 'Sóvá válik', 'Párolog'], answer: 3, explain: 'A Nap melege a vizet párologtatja; a pára felszáll, és felhő lesz belőle.' },
      { q: 'Meddig él a kifejlett tiszavirág?', options: ['Néhány óráig', 'Egy egész hónapig', 'Három évig', 'Száz évig'], answer: 0, explain: 'A kifejlett tiszavirág csak néhány órát él; a lárvája viszont három évig fejlődik a vízben.' },
      { q: 'Mi lesz egy folyó levágott, lefűződött kanyarjából?', options: ['Vulkán', 'Forrás', 'Holtág', 'Gleccser'], answer: 2, explain: 'A lefűződött kanyarulatból állóvíz, holtág lesz.' }
    ],
    stickers: {
      read: { name: 'Vitorlás', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><path d="M8 70 C30 62 70 62 92 70 V92 H8 Z" fill="#3f8fc8"/><path d="M8 76 C20 72 30 80 42 76 S64 72 76 76 S88 80 92 76" fill="none" stroke="#ffffff" stroke-width="2"/><path d="M26 64 H74 L66 74 H34 Z" fill="#b8643a"/><path d="M50 64 V14" stroke-width="2.4"/><path d="M52 16 L78 60 H52 Z" fill="#ffffff"/><path d="M48 22 L28 60 H48 Z" fill="#f0e6c8"/><path d="M50 14 L62 18 L50 22 Z" fill="#e53935"/></g>' },
      quiz: { name: 'Tiszavirág', svg: '<g stroke="#2b2b2b" stroke-width="1.6" stroke-linejoin="round"><path d="M40 58 C30 70 18 80 6 90 M42 60 C34 74 26 86 18 96" fill="none" stroke-width="1.2"/><path d="M48 52 C40 20 60 6 78 14 C80 32 66 48 54 54 Z" fill="#fbf6e8"/><path d="M54 56 C62 34 82 26 92 32 C88 44 74 54 60 58 Z" fill="#f4ecd8"/><path d="M38 60 C42 52 66 48 74 52 C70 60 46 64 38 60 Z" fill="#d8b878"/><circle cx="75" cy="52" r="4" fill="#7a5a3a"/></g>' }
    }
  });
})();
