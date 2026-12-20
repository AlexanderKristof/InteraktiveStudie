/* „Miért? Hogyan?” képes füzet – Nagy felfedezők és hajósok (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var SEA1 = '#7fb6de', SEA2 = '#3f7fb4', LAND = '#e8d9a8', WOOD = '#9a6a3a';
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
  function sea(y, c1, c2) { return '<rect x="0" y="' + y + '" width="400" height="' + (300 - y) + '" fill="' + K.grad('l', [c1 || SEA1, c2 || SEA2]) + '"/><line x1="0" y1="' + y + '" x2="400" y2="' + y + '" stroke="' + INK + '" stroke-width="1.3"/>'; }
  function ripples(list, c) { return list.map(function (r) { return '<path d="M' + r[0] + ' ' + r[1] + ' q8 -4 16 0 t16 0" fill="none" stroke="' + (c || '#ffffff') + '" stroke-width="1.3" opacity=".8"/>'; }).join(''); }
  function gull(x, y, s) { s = s || 1; return '<path d="M' + x + ' ' + y + ' q' + (6 * s) + ' ' + (-6 * s) + ' ' + (12 * s) + ' 0 q' + (6 * s) + ' ' + (-6 * s) + ' ' + (12 * s) + ' 0" fill="none" stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round"/>'; }

  /* ---------- világtérkép (vázlat): x = 200 + hossz·1,05; y = 130 − szél·1,05 ---------- */
  function wp(lon, lat) { return [f1(200 + lon * 1.05), f1(130 - lat * 1.05)]; }
  function poly(pts) { return pts.map(function (p, i) { var q = wp(p[0], p[1]); return (i ? 'L' : 'M') + q[0] + ' ' + q[1]; }).join(' ') + ' Z'; }
  var LANDS = [
    [[-168, 66], [-160, 70], [-140, 70], [-125, 70], [-95, 72], [-80, 73], [-62, 66], [-55, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-82, 28], [-84, 30], [-90, 29], [-97, 27], [-97, 22], [-92, 18], [-87, 21], [-88, 15], [-83, 10], [-79, 8], [-82, 8], [-86, 12], [-92, 14], [-105, 20], [-110, 24], [-115, 30], [-117, 33], [-124, 40], [-124, 48], [-130, 55], [-140, 60], [-150, 60], [-158, 57], [-165, 60]],
    [[-50, 60], [-42, 60], [-22, 70], [-20, 80], [-40, 83], [-60, 82], [-70, 78], [-55, 70]],
    [[-79, 8], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-35, -5], [-39, -15], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-62, -40], [-65, -45], [-68, -52], [-70, -55], [-74, -52], [-73, -42], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 0], [-77, 4]],
    [[-10, 36], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 62], [15, 69], [25, 71], [40, 67], [45, 68], [60, 70], [70, 73], [80, 73], [100, 77], [115, 74], [130, 72], [140, 72], [160, 70], [180, 68], [180, 65], [170, 60], [160, 58], [156, 51], [142, 47], [140, 40], [130, 35], [127, 38], [122, 40], [121, 31], [120, 23], [110, 20], [108, 15], [109, 11], [105, 9], [103, 1], [100, 6], [98, 10], [98, 16], [94, 17], [91, 22], [86, 20], [80, 15], [78, 8], [73, 17], [72, 21], [67, 25], [57, 25], [56, 27], [50, 30], [48, 28], [52, 24], [56, 24], [59, 22], [55, 17], [44, 12], [43, 14], [38, 22], [34, 28], [32, 31], [35, 33], [36, 36], [30, 36], [27, 37], [26, 40], [23, 40], [23, 37], [21, 40], [19, 42], [13, 45], [16, 41], [18, 40], [15, 38], [12, 42], [9, 44], [3, 43], [0, 39], [-2, 37], [-6, 36]],
    [[-17, 21], [-16, 28], [-10, 30], [-6, 35], [10, 37], [11, 33], [20, 31], [32, 31], [34, 28], [39, 22], [43, 12], [51, 12], [48, 5], [40, -3], [40, -15], [35, -24], [32, -29], [26, -34], [20, -35], [18, -32], [12, -18], [13, -10], [9, -1], [9, 4], [4, 6], [-8, 4], [-13, 8], [-17, 14]],
    [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -25], [150, -37], [141, -38], [135, -35], [130, -32], [115, -34]],
    [[-6, 50], [2, 51], [-3, 58], [-6, 57]], [[-24, 64], [-14, 64], [-16, 66], [-22, 66]], [[44, -16], [50, -14], [47, -25], [44, -24]],
    [[130, 31], [141, 36], [142, 43], [140, 41], [135, 34]], [[95, 5], [106, -6], [104, -5], [98, 1]], [[109, 1], [119, 1], [117, -4], [110, -3]],
    [[131, -1], [141, -3], [150, -10], [141, -9]], [[120, 18], [126, 8], [124, 6], [121, 14]], [[166, -46], [174, -41], [178, -38], [174, -37], [171, -44]]
  ];
  function world(o) {
    o = o || {};
    var land = K.body(o.land || LAND, { k: 0.12 }), h = '';
    h += '<rect width="400" height="300" fill="' + K.grad('l', [o.sea1 || '#cfe5f4', o.sea2 || '#a9cde8']) + '"/>';
    h += '<rect width="400" height="300" fill="' + K.pat('waves', '#5a8db5', { op: 0.25 }) + '"/>';
    var g = '', k;
    for (k = -60; k <= 60; k += 30) g += '<line x1="0" y1="' + wp(0, k)[1] + '" x2="400" y2="' + wp(0, k)[1] + '" stroke="#6f97b8" stroke-width=".6" stroke-dasharray="3 4"/>';
    for (k = -150; k <= 150; k += 30) g += '<line x1="' + wp(k, 0)[0] + '" y1="20" x2="' + wp(k, 0)[0] + '" y2="300" stroke="#6f97b8" stroke-width=".6" stroke-dasharray="3 4"/>';
    h += g;
    LANDS.forEach(function (pts) { h += '<path d="' + poly(pts) + '" fill="' + land + '" stroke="#5a4a2a" stroke-width="1.1" stroke-linejoin="round"/>'; });
    h += '<path d="M0 ' + wp(0, -66)[1] + ' C60 ' + (+wp(0, -64)[1]) + ' 120 ' + (+wp(0, -69)[1]) + ' 200 ' + (+wp(0, -66)[1]) + ' S340 ' + (+wp(0, -63)[1]) + ' 400 ' + (+wp(0, -67)[1]) + ' V300 H0 Z" fill="' + K.grad('l', ['#ffffff', '#dbe8f2']) + '" stroke="#5a6a7a" stroke-width="1.1"/>';
    return h;
  }
  function route(pts, c, dash) {
    return '<path d="' + pts.map(function (p, i) { var q = wp(p[0], p[1]); return (i ? 'L' : 'M') + q[0] + ' ' + q[1]; }).join(' ') + '" fill="none" stroke="#ffffff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/>' +
      '<path d="' + pts.map(function (p, i) { var q = wp(p[0], p[1]); return (i ? 'L' : 'M') + q[0] + ' ' + q[1]; }).join(' ') + '" fill="none" stroke="' + (c || '#c0392b') + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
  }
  function dot(lon, lat, c) { var q = wp(lon, lat); return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="4" fill="' + (c || '#c0392b') + '" stroke="#fff" stroke-width="1.4"/>'; }
  function wl(lon, lat, x2, y2, s, a) { var q = wp(lon, lat); return L(+q[0], +q[1], x2, y2, s, a); }

  /* ---------- vitorlás (karavella): (x, y) a vízvonal közepe, s méret (1 = kb. 200 magas); o: { cross: piros kereszt, flag } ---------- */
  function ship(x, y, s, o) {
    o = o || {};
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-linejoin="round">', sw = (1.5 / s).toFixed(2);
    var SAIL = K.body('#f6efd9', { k: 0.12, x1: 0, y1: 0, x2: 1, y2: 0 });
    /* kötélzet */
    g += '<path d="M0 -188 L-92 -42 M0 -188 L96 -34 M52 -146 L120 -52 M-56 -122 L-92 -42" fill="none" stroke="#6a5a4a" stroke-width="' + (0.9 / s).toFixed(2) + '"/>';
    /* árbocok */
    g += '<path d="M-2 -26 V-190 H2 V-26 Z M50 -30 V-148 H54 V-30 Z M-57 -38 V-124 H-54 V-38 Z" fill="#7a5233" stroke-width="' + (1 / s).toFixed(2) + '"/>';
    g += '<path d="M92 -34 L128 -54 L130 -50 L94 -30 Z" fill="#7a5233" stroke-width="' + (1 / s).toFixed(2) + '"/>';
    /* vitorlák */
    g += '<path d="M-24 -186 L24 -186 Q28 -176 22 -166 L-22 -166 Q-28 -176 -24 -186 Z" fill="' + SAIL + '" stroke-width="' + sw + '"/>';
    g += '<path d="M-40 -146 L40 -146 Q50 -112 38 -80 L-38 -80 Q-50 -112 -40 -146 Z" fill="' + SAIL + '" stroke-width="' + sw + '"/>';
    g += '<path d="M26 -128 L78 -128 Q86 -102 76 -76 L28 -76 Q20 -102 26 -128 Z" fill="' + SAIL + '" stroke-width="' + sw + '"/>';
    g += '<path d="M-96 -58 L-36 -134 Q-46 -92 -52 -46 Z" fill="' + SAIL + '" stroke-width="' + sw + '"/>';
    g += '<path d="M-96 -58 L-36 -134" stroke="#7a5233" stroke-width="' + (2.4 / s).toFixed(2) + '" fill="none"/>';
    g += '<path d="M-42 -146 H42 M-42 -80 H40 M24 -128 H80 M26 -76 H78 M-26 -186 H26" stroke="#7a5233" stroke-width="' + (2.2 / s).toFixed(2) + '" fill="none"/>';
    if (o.cross !== false) g += '<path d="M-6 -136 H6 V-120 H22 V-108 H6 V-90 H-6 V-108 H-22 V-120 H-6 Z" fill="#c0392b" stroke-width="' + (0.8 / s).toFixed(2) + '"/>' +
      '<path d="M48 -116 H56 V-106 H66 V-98 H56 V-86 H48 V-98 H38 V-106 H48 Z" fill="#c0392b" stroke-width="' + (0.8 / s).toFixed(2) + '"/>';
    /* árbockosár és zászló */
    g += '<path d="M-9 -162 H9 L7 -152 H-7 Z" fill="#8a5a2a" stroke-width="' + sw + '"/>';
    g += '<path d="M2 -190 L24 -186 L2 -180 Z" fill="' + (o.flag || '#c0392b') + '" stroke-width="' + (0.9 / s).toFixed(2) + '"/>';
    /* hajótest */
    var hull = 'M-96 -46 L-70 -46 L-66 -28 L60 -28 L78 -36 L100 -38 L90 -20 C82 2 60 10 30 12 L-52 12 C-78 10 -92 -4 -96 -46 Z';
    g += '<path d="' + hull + '" fill="' + K.body(WOOD, { k: 0.22 }) + '" stroke-width="' + sw + '"/>';
    g += '<path d="' + hull + '" fill="' + K.pat('wood', '#5a3a1a', { op: 0.45 }) + '" stroke="none"/>';
    g += '<path d="M-90 -28 C-84 -2 -70 4 -50 6 L40 6 C64 4 80 -6 88 -24" fill="none" stroke="#5a3a1a" stroke-width="' + (1 / s).toFixed(2) + '"/>';
    g += '<path d="M-96 -46 L-70 -46 L-66 -28 L60 -28 L78 -36 L100 -38" fill="none" stroke="#e0b53a" stroke-width="' + (2 / s).toFixed(2) + '"/>';
    var k; for (k = -40; k <= 40; k += 20) g += '<circle cx="' + k + '" cy="-17" r="3" fill="#3a2a1a" stroke-width="' + (0.8 / s).toFixed(2) + '"/>';
    /* kormánylapát és horgony */
    g += '<path d="M-96 -20 L-104 -16 L-102 10 L-92 8 Z" fill="#7a5233" stroke-width="' + sw + '"/>';
    g += '<path d="M84 -26 L90 -4" stroke="#4a3a2a" stroke-width="' + (1.2 / s).toFixed(2) + '"/><path d="M90 -6 V8 M84 4 Q90 12 96 4 M86 -2 H94" fill="none" stroke="#3a3a3a" stroke-width="' + (2 / s).toFixed(2) + '"/>';
    return g + '</g>';
  }
  /* kis hajó-ikon a térképekre */
  function mini(x, y, s, c) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')" stroke="' + INK + '" stroke-width="1" stroke-linejoin="round"><path d="M-9 0 H9 L6 5 H-6 Z" fill="' + WOOD + '"/><path d="M0 0 V-16" /><path d="M1 -15 Q8 -9 1 -3 Z" fill="' + (c || '#ffffff') + '"/><path d="M-1 -12 Q-6 -8 -1 -3 Z" fill="#ffffff"/></g>';
  }
  /* szélrózsa: (x, y) közép, r sugár */
  function rose(x, y, r, labels) {
    var g = '<g transform="translate(' + x + ' ' + y + ')" stroke="' + INK + '" stroke-linejoin="round">', i, a;
    g += '<circle r="' + f1(r * 0.78) + '" fill="#fbf6ea" stroke-width="1.2"/><circle r="' + f1(r * 0.62) + '" fill="none" stroke-width=".8"/>';
    for (i = 0; i < 8; i++) {
      a = i * Math.PI / 4 - Math.PI / 2;
      var len = i % 2 ? r * 0.62 : r, w = r * 0.16, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
      g += '<path d="M0 0 L' + f1(px * w) + ' ' + f1(py * w) + ' L' + f1(ca * len) + ' ' + f1(sa * len) + ' Z" fill="' + (i === 0 ? '#c0392b' : i % 2 ? '#c9b98a' : '#2f4a6a') + '" stroke-width=".8"/>' +
        '<path d="M0 0 L' + f1(-px * w) + ' ' + f1(-py * w) + ' L' + f1(ca * len) + ' ' + f1(sa * len) + ' Z" fill="' + (i === 0 ? '#e8796b' : i % 2 ? '#efe4c0' : '#7a9cc0') + '" stroke-width=".8"/>';
    }
    g += '<circle r="' + f1(r * 0.08) + '" fill="#e0b53a" stroke-width=".8"/></g>';
    if (labels) g += T(x, y - r - 5, 'É', { s: Math.max(11, r * 0.3), w: 700 }) + T(x, y + r + 5 + r * 0.25, 'D', { s: Math.max(11, r * 0.3), w: 700 }) + T(x + r + 5, y + r * 0.1, 'K', { s: Math.max(11, r * 0.3), w: 700, a: 'start' }) + T(x - r - 5, y + r * 0.1, 'Ny', { s: Math.max(11, r * 0.3), w: 700, a: 'end' });
    return g;
  }
  function palm(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.2" stroke-linejoin="round"><path d="M-3 0 C-4 -20 0 -40 6 -58 L10 -57 C4 -40 2 -20 4 0 Z" fill="#9a7244"/>' +
      '<path d="M8 -58 C-6 -66 -20 -62 -28 -50 C-16 -56 -4 -56 8 -58 Z M8 -58 C18 -70 34 -70 42 -58 C30 -62 18 -60 8 -58 Z M8 -58 C2 -74 -10 -80 -20 -78 C-8 -72 0 -66 8 -58 Z M8 -58 C16 -50 22 -38 22 -28 C14 -38 10 -48 8 -58 Z M8 -58 C-2 -50 -8 -40 -10 -30 C-2 -40 4 -50 8 -58 Z" fill="' + K.body('#4f9a4a', { k: 0.25 }) + '"/>' +
      '<circle cx="6" cy="-55" r="3" fill="#7a5233"/><circle cx="11" cy="-54" r="3" fill="#7a5233"/></g>';
  }
  function mountains(base, pts, c, snow) {
    var d = 'M' + pts[0][0] + ' ' + base + pts.map(function (p) { return ' L' + p[0] + ' ' + p[1]; }).join('') + ' L' + pts[pts.length - 1][0] + ' ' + base + ' Z';
    var h = P(d, K.grad('l', [mix(c, 0.15), mix(c, -0.2)]), 1.4);
    if (snow) pts.forEach(function (p, i) { if (i && i < pts.length - 1 && p[1] < snow) { var dy = snow - p[1]; h += P('M' + f1(p[0] - dy * 0.55) + ' ' + snow + ' L' + p[0] + ' ' + p[1] + ' L' + f1(p[0] + dy * 0.55) + ' ' + snow + ' L' + f1(p[0] + dy * 0.2) + ' ' + (snow - 4) + ' L' + f1(p[0] - dy * 0.1) + ' ' + (snow + 3) + ' Z', '#ffffff', 1); } });
    return h;
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(
    K.sky('#f7c98a', '#fdebc8') +
    K.sun(70, 70, 26) +
    K.cloud(300, 70, 0.8) + K.cloud(200, 40, 0.5) +
    gull(160, 90, 1) + gull(186, 104, 0.8) + gull(330, 120, 0.9) +
    '<path d="M300 196 C320 176 350 168 400 170 V200 H300 Z" fill="' + K.body('#8fb36a', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1.3"/>' + palm(352, 186, 0.7) + palm(384, 184, 0.55) +
    sea(196, '#4f95c9', '#1f4f80') +
    ripples([[30, 212], [120, 230], [290, 220], [340, 262], [60, 270], [220, 282]]) +
    '<path d="M60 244 C120 236 230 236 290 246" fill="none" stroke="#ffffff" stroke-width="2" opacity=".6"/>' +
    ship(176, 238, 0.9) +
    '<g transform="translate(20 210) rotate(-8)">' + P('M0 0 H74 V50 H0 Z', K.grad('l', ['#f4e6c0', '#e2cf9a']), 1.3) + '<path d="M8 12 C20 6 30 20 42 12 S60 22 66 14 M10 32 C22 28 34 38 48 30" fill="none" stroke="#8a6a3a" stroke-width="1.2"/><path d="M50 38 l6 -6 m0 6 l-6 -6" stroke="#c0392b" stroke-width="2"/><circle cx="0" cy="25" r="5" fill="#d8c08a" stroke="' + INK + '"/><circle cx="74" cy="25" r="5" fill="#d8c08a" stroke="' + INK + '"/></g>' +
    rose(350, 262, 26, false),
    'Borító: háromárbocos vitorlás hajó a tengeren naplementekor, sirályok, pálmás sziget, régi térkép és szélrózsa');

  /* ---------- 1. Miért indultak útnak? ---------- */
  function spice(x, y, kind) {
    if (kind === 'bors') return '<g stroke="' + INK + '" stroke-width="1">' + C(x, y, 4, '#3a2a1a', 1) + C(x + 7, y + 2, 4, '#4a3a2a', 1) + C(x + 3, y - 6, 4, '#2a1a0a', 1) + '</g>';
    return '<g stroke="' + INK + '" stroke-width="1"><path d="M' + x + ' ' + (y - 6) + ' h20 v4 h-20 Z M' + (x + 2) + ' ' + y + ' h20 v4 h-20 Z" fill="#b5652a"/></g>';
  }
  var p1 = K.svg(world() +
    route([[-9, 38], [-17, 20], [-15, 8], [8, -2], [12, -20], [18, -36], [30, -34], [40, -18], [45, -2], [60, 12], [74, 14]], '#c0392b') +
    route([[-9, 38], [-40, 30], [-75, 24]], '#1f6fa8', '6 4') +
    dot(-9, 38) + dot(74, 14) + dot(-75, 24, '#1f6fa8') +
    spice(+wp(78, 20)[0] + 8, +wp(78, 20)[1] - 8, 'bors') + spice(+wp(120, 0)[0] - 6, +wp(120, 0)[1] + 18, 'fahej') +
    wl(-9, 38, 150, 62, 'Európa', 'end') +
    wl(74, 14, 300, 46, 'India – fűszerek', 'middle') +
    L(+wp(124, -2)[0], +wp(124, -2)[1], 334, 186, 'Fűszer-szigetek', 'middle') +
    wl(20, -35, 236, 236, 'Afrika megkerülése\n(da Gama, 1498)', 'start') +
    wl(-75, 24, 64, 168, 'Amerika\n(Kolumbusz, 1492)', 'middle') +
    T(10, 18, 'Út a fűszerekhez', { a: 'start', w: 700, s: 14 }),
    'Világtérkép: Európából két irányba indultak a hajósok a fűszerek felé – Afrikát megkerülve Indiába, illetve nyugat felé, ahol Amerikára bukkantak');

  /* ---------- 2. Az iránytű ---------- */
  function compass(cx, cy, r) {
    var g = '', i, a;
    g += '<circle cx="' + (cx + 4) + '" cy="' + (cy + 6) + '" r="' + (r + 12) + '" fill="#000" opacity=".15"/>';
    g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 12) + '" fill="' + K.ball('#c9a24a', { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="1.8"/>';
    g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fbf6ea" stroke="' + INK + '" stroke-width="1.4"/>';
    for (i = 0; i < 72; i++) { a = i * Math.PI / 36; var r1 = i % 9 === 0 ? r - 12 : r - 6; g += '<line x1="' + f1(cx + Math.cos(a) * r1) + '" y1="' + f1(cy + Math.sin(a) * r1) + '" x2="' + f1(cx + Math.cos(a) * (r - 2)) + '" y2="' + f1(cy + Math.sin(a) * (r - 2)) + '" stroke="#5a4a3a" stroke-width="' + (i % 9 === 0 ? 1.4 : 0.7) + '"/>'; }
    g += rose(cx, cy, r * 0.58, false);
    g += T(cx, cy - r + 26, 'É', { s: 16, w: 700, c: '#c0392b' }) + T(cx, cy + r - 14, 'D', { s: 16, w: 700 }) + T(cx + r - 20, cy + 6, 'K', { s: 16, w: 700 }) + T(cx - r + 22, cy + 6, 'Ny', { s: 16, w: 700 });
    /* tű (kissé elfordulva) */
    g += '<g transform="rotate(8 ' + cx + ' ' + cy + ')"><path d="M' + cx + ' ' + (cy - r + 30) + ' L' + (cx + 7) + ' ' + cy + ' L' + (cx - 7) + ' ' + cy + ' Z" fill="' + K.body('#d64a3a', { k: 0.25 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<path d="M' + cx + ' ' + (cy + r - 30) + ' L' + (cx + 7) + ' ' + cy + ' L' + (cx - 7) + ' ' + cy + ' Z" fill="' + K.body('#e8e8e8', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1.2"/></g>';
    g += C(cx, cy, 4.5, '#e0b53a', 1.2);
    g += '<path d="M' + (cx - r * 0.55) + ' ' + (cy - r * 0.62) + ' A' + r + ' ' + r + ' 0 0 1 ' + (cx + r * 0.1) + ' ' + (cy - r * 0.86) + '" fill="none" stroke="#ffffff" stroke-width="5" opacity=".7" stroke-linecap="round"/>';
    g += R(cx - 8, cy - r - 26, 16, 14, K.body('#c9a24a'), 3, 1.4) + C(cx, cy - r - 30, 7, 'none', 2);
    return g;
  }
  /* kis Föld a mágneses erővonalakkal */
  function earthMag(cx, cy, r) {
    var g = '', k;
    for (k = 1; k <= 3; k++) {
      var w = r * (0.9 + k * 0.45);
      g += '<path d="M' + cx + ' ' + (cy - r) + ' C' + f1(cx + w * 1.5) + ' ' + f1(cy - r - w * 0.6) + ' ' + f1(cx + w * 1.5) + ' ' + f1(cy + r + w * 0.6) + ' ' + cx + ' ' + (cy + r) + ' M' + cx + ' ' + (cy - r) + ' C' + f1(cx - w * 1.5) + ' ' + f1(cy - r - w * 0.6) + ' ' + f1(cx - w * 1.5) + ' ' + f1(cy + r + w * 0.6) + ' ' + cx + ' ' + (cy + r) + '" fill="none" stroke="#8a6ab0" stroke-width="1.1" stroke-dasharray="4 3"/>';
    }
    g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + K.ball('#3f82cf', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="1.5"/>';
    g += '<path d="M' + (cx - 14) + ' ' + (cy - 12) + ' c8 -6 16 -4 18 2 c2 6 -4 10 -8 8 c-6 -2 -12 2 -10 -10 Z M' + (cx + 2) + ' ' + (cy + 4) + ' c6 -2 10 2 10 8 c-2 6 -8 6 -12 0 Z" fill="#7fb35a" stroke="' + INK + '" stroke-width=".8"/>';
    g += '<ellipse cx="' + cx + '" cy="' + (cy - r + 4) + '" rx="10" ry="4" fill="#ffffff" stroke="' + INK + '" stroke-width=".8"/>';
    return g;
  }
  var p2 = K.svg(paper('#f6f0e0') +
    compass(140, 165, 92) +
    earthMag(330, 110, 26) +
    T(330, 182, 'A Föld maga is', { s: 11.5 }) + T(330, 196, 'egy óriási mágnes.', { s: 11.5 }) +
    L(147, 104, 196, 30, 'a tű piros vége\nészak felé mutat', 'start') +
    L(140, 165, 262, 238, 'forgó tengely', 'start') +
    L(204, 226, 262, 270, 'szélrózsa a tokon', 'start') +
    L(66, 104, 30, 80, 'fémtok', 'middle') +
    L(136, 222, 62, 262, 'mágnestű\nfehér (déli) vége', 'middle') +
    L(140, 57, 96, 22, 'akasztófül', 'end') +
    L(352, 92, 372, 64, 'északi\nsark', 'middle'),
    'Felcímkézett iránytű: fémtok, szélrózsa, forgó tengelyen ülő mágnestű, amelynek piros vége észak felé mutat; mellette a Föld mágneses erővonalai');

  /* ---------- 3. Egy karavella ---------- */
  var p3 = K.svg(K.sky('#cfe6f7', '#f4f9fc') +
    K.cloud(330, 60, 0.6) + gull(260, 40, 0.8) +
    sea(246, '#5c9fd0', '#2a5f90') + ripples([[20, 262], [300, 258], [340, 284], [70, 288]]) +
    ship(186, 250, 1.02) +
    '<rect x="70" y="252" width="220" height="16" fill="#3f7fb4" opacity=".55"/>' +
    L(186, 58, 238, 26, 'főárboc', 'start') +
    L(186, 85, 124, 30, 'árbockosár (innen\nkémlelt az őrszem)', 'end') +
    L(204, 134, 300, 96, 'keresztvitorla\npiros kereszttel', 'start') +
    L(140, 160, 80, 112, 'háromszögű\n(latin) vitorla', 'end') +
    L(300, 197, 336, 160, 'orrárboc', 'start') +
    L(278, 246, 330, 220, 'horgony', 'start') +
    L(84, 248, 44, 212, 'kormánylapát', 'middle') +
    L(150, 240, 120, 290, 'fa hajótest', 'end') +
    L(206, 232, 240, 290, 'ágyúnyílás', 'start'),
    'Felcímkézett karavella: főárboc árbockosárral, keresztvitorlák piros kereszttel, háromszögű latin vitorla, orrárboc, horgony, kormánylapát és fa hajótest');

  /* ---------- 4. Kolumbusz ---------- */
  var p4 = K.svg(K.sky('#bfe0f5', '#f2f9fd') + K.sun(340, 50, 18) +
    '<path d="M250 196 C270 170 320 160 400 164 V200 H250 Z" fill="' + K.body('#e8d6a0', { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M280 180 C300 170 340 166 400 168 V176 C350 174 310 178 284 186 Z" fill="' + K.body('#6aa84f', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1"/>' +
    palm(312, 180, 0.9) + palm(356, 176, 0.75) + palm(388, 178, 0.6) +
    sea(196, '#5fb0d6', '#2a6f9a') + ripples([[30, 214], [160, 284], [240, 226], [330, 270]]) +
    ship(80, 232, 0.62) + ship(170, 220, 0.42, { cross: true }) + ship(236, 212, 0.34) +
    L(80, 150, 58, 110, 'Santa María\n(a zászlóshajó)', 'middle') +
    L(170, 160, 150, 118, 'Pinta', 'middle') +
    L(236, 160, 236, 130, 'Niña', 'middle') +
    L(330, 186, 332, 226, 'egy bahamai sziget\n(1492. október 12.)', 'middle'),
    'Kolumbusz három hajója, a Santa María, a Pinta és a Niña egy pálmafás sziget felé közeledik');

  /* ---------- 5. Tájékozódás a csillagokkal ---------- */
  function star(x, y, r, c) { return '<path d="M' + x + ' ' + (y - r) + ' L' + f1(x + r * 0.3) + ' ' + f1(y - r * 0.3) + ' L' + (x + r) + ' ' + y + ' L' + f1(x + r * 0.3) + ' ' + f1(y + r * 0.3) + ' L' + x + ' ' + (y + r) + ' L' + f1(x - r * 0.3) + ' ' + f1(y + r * 0.3) + ' L' + (x - r) + ' ' + y + ' L' + f1(x - r * 0.3) + ' ' + f1(y - r * 0.3) + ' Z" fill="' + (c || '#fff6c0') + '"/>'; }
  var dip = [[150, 120], [176, 112], [200, 118], [222, 128], [232, 156], [266, 158], [270, 128]];
  var p5 = K.svg(
    '<rect width="400" height="300" fill="' + K.grad('l', ['#0e1a36', '#24406a']) + '"/>' +
    [[20, 30], [60, 80], [110, 20], [300, 30], [360, 70], [380, 140], [30, 150], [90, 170], [330, 180], [250, 60]].map(function (s) { return '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="1.3" fill="#fffbe6"/>'; }).join('') +
    '<path d="M' + dip.map(function (p) { return p.join(' '); }).join(' L') + ' Z" fill="none" stroke="#9fb8e0" stroke-width="1" stroke-dasharray="3 3"/>' +
    '<path d="M' + dip.slice(0, 5).map(function (p) { return p.join(' '); }).join(' L') + '" fill="none" stroke="#9fb8e0" stroke-width="1"/>' +
    dip.map(function (p) { return star(p[0], p[1], 5); }).join('') +
    '<path d="M270 128 L280 58" stroke="#ffd23f" stroke-width="1.4" stroke-dasharray="4 3"/>' +
    star(282, 44, 10, '#fff3a0') +
    sea(232, '#2a4f7a', '#12284a') + ripples([[20, 250], [140, 266], [320, 256]], '#9fc4e0') +
    '<g transform="translate(60 232)" stroke="' + INK + '" stroke-linejoin="round"><path d="M-40 0 H60 L50 14 H-32 Z" fill="' + K.body(WOOD) + '" stroke-width="1.4"/><path d="M-40 0 V-6 H60 V0" fill="#7a5233" stroke-width="1.2"/></g>' +
    K.human(60, 226, 64, { c: '#3f6a9a', p: '#4a3a2a', hair: '#3a2a1a', arm: 'up' }) +
    '<g stroke="' + INK + '" stroke-width="1.2"><circle cx="86" cy="150" r="12" fill="none" stroke="#e0b53a" stroke-width="3"/><circle cx="86" cy="150" r="12" fill="none" stroke-width=".8"/><line x1="76" y1="156" x2="96" y2="144" stroke="#e0b53a" stroke-width="2"/></g>' +
    '<g transform="translate(120 222)" stroke="' + INK + '" stroke-width="1.2"><path d="M-8 -20 H8 L0 -10 L8 0 H-8 L0 -10 Z" fill="#f4e6c0"/><path d="M-4 -16 H4 L0 -11 Z M-5 -2 H5 L0 -6 Z" fill="#d8a84a" stroke="none"/><rect x="-10" y="-23" width="20" height="3" fill="#7a5233"/><rect x="-10" y="0" width="20" height="3" fill="#7a5233"/></g>' +
    L(274, 46, 236, 22, 'Sarkcsillag (mindig északon)', 'end') +
    L(176, 112, 150, 70, 'Göncölszekér', 'middle') +
    L(98, 146, 160, 196, 'asztrolábium: ezzel mérték,\nmilyen magasan áll a csillag', 'start') +
    L(120, 210, 170, 290, 'homokóra az idő mérésére', 'start') +
    L(60, 190, 32, 160, 'hajós', 'middle'),
    'Éjszakai tenger: a hajós asztrolábiummal a Sarkcsillagot méri; az égen a Göncölszekér két csillaga a Sarkcsillagra mutat; a fedélzeten homokóra');

  /* ---------- 6. Magellán ---------- */
  var mg = [[-6, 37], [-18, 25], [-25, 5], [-34, -10], [-44, -24], [-56, -38], [-66, -50], [-72, -54], [-80, -48], [-90, -30], [-110, -15], [-140, 0], [-170, 10], [170, 12], [140, 12], [124, 10], [118, 0], [110, -8], [95, -15], [70, -25], [40, -35], [20, -38], [5, -25], [-10, -5], [-20, 15], [-14, 30], [-6, 37]];
  var p6 = K.svg(world() +
    route(mg.slice(0, 13), '#c0392b') + route(mg.slice(13), '#c0392b') +
    dot(-6, 37) + dot(124, 10, '#5a2a8a') +
    mini(+wp(-35, -12)[0], +wp(-35, -12)[1] + 2, 0.9) + mini(+wp(-130, 3)[0], +wp(-130, 3)[1] + 2, 0.9) + mini(+wp(75, -24)[0], +wp(75, -24)[1] + 2, 0.9) +
    arr(+wp(-150, 4)[0], +wp(-150, 4)[1], +wp(-162, 7)[0], +wp(-162, 7)[1], '#c0392b', 2.4) +
    arr(+wp(60, -28)[0], +wp(60, -28)[1], +wp(48, -32)[0], +wp(48, -32)[1], '#c0392b', 2.4) +
    wl(-6, 37, 150, 40, 'Indulás és érkezés:\nSpanyolország (1519–1522)', 'middle') +
    wl(-70, -54, 30, 262, 'Magellán-szoros', 'start') +
    T(+wp(-130, -30)[0], +wp(-130, -30)[1], 'Csendes-óceán', { s: 12, c: '#1f4f80', w: 700 }) +
    T(+wp(-30, 0)[0] - 4, +wp(-30, 0)[1] + 22, 'Atlanti-\nóceán', { s: 11, c: '#1f4f80', w: 700 }) +
    T(+wp(78, -8)[0], +wp(78, -8)[1] + 8, 'Indiai-óceán', { s: 11, c: '#1f4f80', w: 700 }) +
    wl(124, 10, 330, 52, 'Fülöp-szigetek:\nitt halt meg Magellán', 'middle') +
    wl(20, -36, 256, 262, 'Jóreménység foka', 'start'),
    'Világtérkép Magellán útjával: Spanyolországból Dél-Amerika mentén a Magellán-szoroson át a Csendes-óceánra, a Fülöp-szigetekre, majd Afrikát megkerülve vissza');

  /* ---------- 7. Cook kapitány ---------- */
  function kangaroo(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.3" stroke-linejoin="round">' +
      '<path d="M-30 0 C-36 -6 -44 -4 -52 2 C-44 -10 -34 -14 -24 -8 Z" fill="' + K.body('#b07a4a') + '"/>' +
      '<path d="M-26 -4 C-30 -24 -20 -40 -4 -44 C4 -46 10 -52 12 -60 C14 -66 22 -68 24 -62 L28 -64 L28 -56 C26 -50 22 -46 18 -42 C14 -36 12 -28 10 -18 L16 0 L4 0 L2 -10 L-14 0 L-26 0 Z" fill="' + K.body('#c08a55') + '"/>' +
      '<path d="M8 -38 L16 -28 M10 -34 L18 -26" stroke="' + INK + '"/><circle cx="20" cy="-58" r="1.6" fill="' + INK + '"/><path d="M22 -66 L20 -74 L26 -68" fill="#c08a55"/></g>';
  }
  function barrel(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.4" stroke-linejoin="round"><path d="M-16 -40 C-22 -26 -22 -14 -16 0 H16 C22 -14 22 -26 16 -40 Z" fill="' + K.body('#a8743a', { k: 0.25, x1: 0, y1: 0, x2: 1, y2: 0 }) + '"/>' +
      '<path d="M-16 -40 C-22 -26 -22 -14 -16 0 H16 C22 -14 22 -26 16 -40 Z" fill="' + K.pat('wood', '#5a3a1a', { op: 0.4, r: 90 }) + '" stroke="none"/>' +
      '<path d="M-19 -32 H19 M-19 -8 H19" stroke="#5a5a5a" stroke-width="3"/><ellipse cx="0" cy="-40" rx="16" ry="4" fill="#d8c79a"/><path d="M-10 -42 q4 -6 8 0 q4 -6 8 0" fill="none" stroke="#9ab84a" stroke-width="1.6"/></g>';
  }
  var p7 = K.svg(K.sky('#cde8f7', '#f4fafd') +
    '<path d="M0 150 C40 140 70 150 110 146 C150 142 170 152 200 158 V300 H0 Z" fill="' + K.body('#d8c890', { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M0 150 C40 140 70 150 110 146 C150 142 170 152 200 158 L190 170 C160 160 120 158 80 162 C40 166 20 160 0 166 Z" fill="' + K.body('#7aa85a', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1"/>' +
    K.tree(30, 160, 0.9) + K.tree(150, 160, 0.8) +
    sea(186, '#5fb0d6', '#2a6f9a') +
    '<path d="M0 186 C60 196 120 190 200 200 C150 210 60 214 0 216 Z" fill="' + K.body('#ead9a8', { k: 0.12 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    ripples([[220, 214], [300, 270], [90, 262], [340, 230]]) +
    ship(290, 230, 0.6, { cross: false, flag: '#1f3f7a' }) +
    kangaroo(84, 206, 0.8) +
    barrel(158, 272, 0.9) +
    L(290, 120, 330, 40, 'az Endeavour', 'middle') +
    L(92, 160, 92, 112, 'kenguru – az európaiak\nszámára új állat', 'middle') +
    L(158, 240, 220, 286, 'hordó savanyú káposzta:\na skorbut ellen', 'start') +
    L(60, 176, 16, 238, 'Ausztrália\nkeleti partja (1770)', 'start'),
    'Cook kapitány hajója, az Endeavour Ausztrália partjainál; a parton kenguru, előtérben egy hordó savanyú káposzta');

  /* ---------- 8. A Déli-sark ---------- */
  function dog(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.2" stroke-linejoin="round"><path d="M-14 0 L-12 -10 C-10 -14 4 -14 8 -12 L14 -18 L18 -16 L18 -10 L14 -6 L10 -6 L10 0 L7 0 L6 -6 L-6 -6 L-8 0 Z" fill="' + K.body('#8a8a8a', { k: 0.3 }) + '"/><path d="M-12 -10 Q-18 -16 -16 -20" fill="none"/><path d="M14 -18 L13 -23 L16 -19" fill="#8a8a8a"/></g>';
  }
  var p8 = K.svg(K.sky('#c8dcef', '#f4f8fc') +
    '<path d="M0 110 L60 90 L110 104 L170 80 L230 100 L290 86 L350 102 L400 92 V140 H0 Z" fill="' + K.grad('l', ['#f6faff', '#c6d6e6']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<rect y="130" width="400" height="170" fill="' + K.grad('l', ['#ffffff', '#dfe9f3']) + '"/>' +
    '<path d="M0 130 C100 124 200 136 400 128" fill="none" stroke="#9fb4c8" stroke-width="1.2"/>' +
    '<path d="M20 210 q30 -6 60 0 M240 250 q40 -6 80 0 M120 280 q30 -4 60 0" fill="none" stroke="#b8c8da" stroke-width="1.4"/>' +
    /* sátor és zászló */
    P('M250 196 L290 140 L330 196 Z', K.body('#5a6a7a', { k: 0.25 }), 1.5) + P('M280 196 L290 168 L300 196 Z', '#2a3a4a', 1.2) +
    '<path d="M290 140 V96" stroke="' + INK + '" stroke-width="2"/>' +
    '<g stroke="' + INK + '" stroke-width="1"><rect x="290" y="96" width="40" height="28" fill="#c8102e"/><rect x="300" y="96" width="7" height="28" fill="#ffffff" stroke="none"/><rect x="290" y="107" width="40" height="7" fill="#ffffff" stroke="none"/><rect x="302" y="96" width="3" height="28" fill="#1f3f7a" stroke="none"/><rect x="290" y="109" width="40" height="3" fill="#1f3f7a" stroke="none"/><rect x="290" y="96" width="40" height="28" fill="none"/></g>' +
    /* szán és kutyák */
    '<g stroke="' + INK + '" stroke-width="1.3" stroke-linejoin="round"><path d="M40 236 H120 Q130 236 132 228" fill="none" stroke-width="2.4"/><rect x="50" y="214" width="62" height="18" fill="' + K.body('#8a6a3a') + '"/><path d="M54 214 V204 H108 V214" fill="#c8b07a"/><path d="M60 232 V236 M100 232 V236" stroke-width="2"/></g>' +
    '<path d="M132 228 L230 222" stroke="#5a4a3a" stroke-width="1.2"/>' +
    dog(150, 232, 1) + dog(176, 230, 1) + dog(202, 228, 1) + dog(228, 226, 1) +
    K.human(34, 236, 50, { c: '#3f3f5a', p: '#2a2a3a', hair: '#6a4a2a' }) +
    '<path d="M18 238 L50 236" stroke="#8a5a2a" stroke-width="3" stroke-linecap="round"/>' +
    L(176, 222, 190, 170, 'szánhúzó kutyák', 'middle') +
    L(80, 210, 76, 168, 'szán a készletekkel', 'middle') +
    L(310, 110, 336, 70, 'norvég zászló\n1911. december 14.', 'middle') +
    L(268, 178, 230, 262, 'sátor', 'end') +
    L(34, 214, 12, 282, 'síléc', 'start'),
    'Amundsen csapata a Déli-sarkon: sátor norvég zászlóval, szánhúzó kutyák, megrakott szán és síelő felfedező');

  /* ---------- 9. A Mount Everest ---------- */
  var EV = [[0, 300], [0, 250], [40, 236], [70, 220], [100, 214], [130, 190], [160, 172], [190, 150], [214, 120], [240, 96], [262, 70], [282, 48], [296, 36], [312, 52], [330, 70], [352, 92], [376, 120], [400, 140], [400, 300]];
  var p9 = K.svg(K.sky('#7fb0e0', '#e6f2fb') +
    mountains(300, [[0, 200], [40, 140], [80, 190], [120, 150], [150, 200]], '#a8b8c8', 170) +
    P('M' + EV.map(function (p) { return p.join(' '); }).join(' L') + ' Z', K.grad('l', ['#b9a88a', '#7a6a5a']), 1.6) +
    P('M214 120 L240 96 L262 70 L282 48 L296 36 L312 52 L330 70 L352 92 L340 100 L326 88 L312 96 L300 82 L284 92 L268 86 L252 104 L236 112 Z', '#ffffff', 1.2) +
    '<path d="M150 228 C170 214 200 210 214 196" fill="none" stroke="#bcd6ea" stroke-width="8" stroke-linecap="round" opacity=".8"/>' +
    '<path d="M70 236 L120 220 L150 212 L184 186 L214 160 L244 130 L268 104 L286 70 L296 38" fill="none" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/>' +
    [[70, 236], [184, 186], [214, 160], [244, 130], [268, 104]].map(function (c) { return '<path d="M' + (c[0] - 6) + ' ' + c[1] + ' L' + c[0] + ' ' + (c[1] - 9) + ' L' + (c[0] + 6) + ' ' + c[1] + ' Z" fill="#e8a33a" stroke="' + INK + '" stroke-width="1"/>'; }).join('') +
    '<path d="M296 36 V18" stroke="' + INK + '" stroke-width="1.5"/><path d="M296 18 L312 22 L296 26 Z" fill="#c0392b" stroke="' + INK + '" stroke-width="1"/>' +
    '<line x1="0" y1="112" x2="400" y2="112" stroke="#5a2a8a" stroke-width="1.2" stroke-dasharray="6 4"/>' +
    T(8, 106, '8000 m felett: „halálzóna”', { s: 11, a: 'start', c: '#5a2a8a', w: 700 }) +
    L(296, 36, 250, 24, 'csúcs: 8849 m', 'end') +
    L(70, 236, 40, 280, 'alaptábor (kb. 5300 m)', 'start') +
    L(180, 210, 150, 262, 'Khumbu-jégesés', 'start') +
    L(214, 160, 150, 126, 'magashegyi táborok', 'end') +
    L(268, 104, 210, 70, 'a mászók útvonala', 'end'),
    'A Mount Everest vázlatos metszete: alaptábor kb. 5300 méteren, Khumbu-jégesés, magashegyi táborok, a mászók útvonala és a 8849 méteres csúcs; 8000 méter felett a „halálzóna”');

  /* ---------- 10. Lépés a Holdon ---------- */
  function astronaut(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.4" stroke-linejoin="round">' +
      '<rect x="-16" y="-62" width="32" height="30" rx="5" fill="' + K.body('#d8d8d8') + '"/>' +
      '<path d="M-13 -46 C-14 -30 -14 -18 -12 0 H-2 L0 -22 L2 0 H12 C14 -18 14 -30 13 -46 Z" fill="' + K.body('#f4f4f4', { k: 0.15 }) + '"/>' +
      '<path d="M-13 -44 C-22 -40 -26 -28 -24 -18 L-18 -18 C-18 -26 -16 -34 -11 -36 Z M13 -44 C22 -40 26 -28 24 -18 L18 -18 C18 -26 16 -34 11 -36 Z" fill="' + K.body('#f4f4f4', { k: 0.15 }) + '"/>' +
      '<circle cx="0" cy="-58" r="13" fill="' + K.ball('#f4f4f4', { k: 0.2 }) + '"/><ellipse cx="2" cy="-58" rx="9" ry="7" fill="' + K.ball('#e0a33a', { k: 0.4 }) + '"/>' +
      '<rect x="-8" y="-36" width="16" height="8" fill="#9ab0c8"/><path d="M-14 0 h12 v4 h-14 Z M2 0 h12 l2 4 h-14 Z" fill="#8a8a8a"/></g>';
  }
  var p10 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#05070f', '#1a1f33']) + '"/>' +
    [[20, 20], [70, 60], [140, 30], [210, 50], [360, 20], [380, 90], [250, 16], [30, 110], [180, 100]].map(function (s) { return '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="1.2" fill="#ffffff"/>'; }).join('') +
    '<circle cx="320" cy="64" r="28" fill="' + K.ball('#3f82cf', { k: 0.45 }) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M302 52 c10 -6 20 -2 22 6 c-4 8 -14 6 -22 2 Z M322 72 c8 -2 14 4 12 10 c-8 2 -12 -2 -12 -10 Z" fill="#7fb35a" stroke="' + INK + '" stroke-width=".8"/><path d="M296 46 c10 -10 30 -12 40 0" fill="none" stroke="#ffffff" stroke-width="3" opacity=".8"/>' +
    '<path d="M320 36 A28 28 0 0 1 320 92 A16 28 0 0 0 320 36 Z" fill="#000" opacity=".45"/>' +
    '<path d="M0 200 C80 190 140 206 220 196 C290 188 350 200 400 194 V300 H0 Z" fill="' + K.grad('l', ['#bdbdbd', '#7c7c7c']) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<ellipse cx="80" cy="250" rx="30" ry="7" fill="#8e8e8e" stroke="#5a5a5a"/><ellipse cx="330" cy="268" rx="40" ry="8" fill="#8e8e8e" stroke="#5a5a5a"/><ellipse cx="250" cy="226" rx="16" ry="4" fill="#8e8e8e" stroke="#5a5a5a"/>' +
    /* holdkomp */
    '<g stroke="' + INK + '" stroke-width="1.4" stroke-linejoin="round"><path d="M100 196 L84 222 M180 196 L196 222 M112 196 L104 222 M168 196 L176 222" fill="none" stroke-width="2"/>' +
    '<path d="M78 222 h14 M98 222 h12 M170 222 h12 M190 222 h12" stroke-width="3"/>' +
    '<path d="M98 168 H182 V198 H98 Z" fill="' + K.body('#e0b53a', { k: 0.3 }) + '"/><path d="M98 168 H182 V198 H98 Z" fill="' + K.pat('cross', '#8a6a1a', { op: 0.35 }) + '" stroke="none"/>' +
    '<path d="M108 168 L114 130 H166 L172 168 Z" fill="' + K.body('#cfcfcf') + '"/><path d="M124 140 h12 l-2 12 h-10 Z" fill="#2a2a3a"/><circle cx="160" cy="120" r="8" fill="#e8e8e8"/><path d="M160 120 V108" /></g>' +
    astronaut(250, 240, 0.9) +
    '<path d="M286 240 V186" stroke="' + INK + '" stroke-width="1.6"/><g stroke="' + INK + '" stroke-width=".8"><rect x="286" y="186" width="34" height="20" fill="#ffffff"/><rect x="286" y="186" width="14" height="11" fill="#1f3f7a"/><path d="M300 189 H320 M300 193 H320 M286 200 H320 M286 204 H320" stroke="#c0392b" stroke-width="1.6"/></g>' +
    '<g fill="#6a6a6a"><ellipse cx="214" cy="262" rx="5" ry="2.4"/><ellipse cx="226" cy="270" rx="5" ry="2.4"/><ellipse cx="200" cy="272" rx="5" ry="2.4"/></g>' +
    L(140, 150, 100, 100, 'holdkomp (Eagle)', 'middle') +
    L(250, 190, 228, 156, 'űrhajós szkafanderben', 'middle') +
    L(214, 262, 160, 286, 'lábnyomok a porban', 'end') +
    L(320, 92, 362, 130, 'a Föld', 'start') +
    L(303, 196, 350, 176, 'zászló', 'start'),
    'Az Apollo–11 holdkompja a Holdon, mellette szkafanderes űrhajós, zászló és lábnyomok; az égen a Föld');

  /* ---------- 11. Kőrösi Csoma Sándor ---------- */
  function flags(x1, y1, x2, y2, n) {
    var cs = ['#2f6bb4', '#ffffff', '#c0392b', '#3a8a4a', '#e0b53a'], g = '<path d="M' + x1 + ' ' + y1 + ' Q' + ((x1 + x2) / 2) + ' ' + (Math.max(y1, y2) + 12) + ' ' + x2 + ' ' + y2 + '" fill="none" stroke="' + INK + '" stroke-width=".9"/>', i;
    for (i = 1; i < n; i++) {
      var t = i / n, x = x1 + (x2 - x1) * t, yb = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 12) + t * t * y2;
      g += '<rect x="' + f1(x - 4) + '" y="' + f1(yb) + '" width="8" height="10" fill="' + cs[i % 5] + '" stroke="' + INK + '" stroke-width=".6"/>';
    }
    return g;
  }
  var p11 = K.svg(K.sky('#9cc8ec', '#eaf4fb') +
    mountains(200, [[0, 150], [50, 60], [100, 120], [150, 40], [210, 110], [260, 50], [320, 120], [370, 70], [400, 110]], '#9aa8b8', 100) +
    '<path d="M0 190 C80 176 160 186 240 180 C300 176 360 182 400 178 V300 H0 Z" fill="' + K.body('#c8b48a', { k: 0.12 }) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    /* kolostor */
    '<g stroke="' + INK + '" stroke-linejoin="round">' +
    P('M230 200 L236 130 H344 L350 200 Z', K.body('#f4efe4', { k: 0.12 }), 1.6) +
    '<path d="M234 140 H346 V150 H233 Z" fill="#8a2a2a" stroke-width="1.2"/>' +
    P('M260 130 L264 96 H316 L320 130 Z', K.body('#f4efe4', { k: 0.12 }), 1.4) +
    '<path d="M262 104 H318 V110 H262 Z" fill="#8a2a2a" stroke-width="1"/><path d="M286 96 L290 82 L294 96 Z" fill="#e0b53a" stroke-width="1"/>' +
    [252, 276, 300, 324].map(function (x) { return '<rect x="' + x + '" y="164" width="10" height="14" fill="#3a2a2a" stroke-width="1"/>'; }).join('') +
    '<rect x="282" y="176" width="16" height="24" fill="#6a3a1a" stroke-width="1.2"/></g>' +
    flags(200, 150, 262, 100, 8) + flags(318, 100, 390, 140, 8) +
    /* a tudós a könyvvel */
    K.human(120, 262, 74, { c: '#5a4a3a', p: '#3a3a4a', hair: '#4a3a2a' }) +
    '<g stroke="' + INK + '" stroke-width="1.2" stroke-linejoin="round"><path d="M150 240 L180 236 L182 270 L152 274 Z" fill="#f6efd9"/><path d="M180 236 L210 240 L208 274 L182 270 Z" fill="#efe4c4"/>' +
    '<path d="M156 246 h20 M156 252 h18 M156 258 h20 M186 246 h18 M186 252 h20 M186 258 h16" stroke="#8a6a3a" stroke-width="1.2"/></g>' +
    '<path d="M126 220 L152 244" stroke="#5a4a3a" stroke-width="4" stroke-linecap="round"/>' +
    L(340, 175, 362, 226, 'kolostor', 'middle') +
    L(150, 40, 150, 18, 'Himalája', 'middle') +
    L(230, 116, 180, 70, 'imazászlók', 'end') +
    L(196, 256, 214, 284, 'tibeti–angol szótár (1834)', 'start') +
    L(120, 196, 60, 160, 'Kőrösi Csoma\nSándor', 'middle'),
    'Kőrösi Csoma Sándor egy himalájai kolostor előtt, kezében nyitott könyv; a hegyek között színes imazászlók lengenek');

  /* ---------- 12. Teleki Sámuel ---------- */
  function acacia(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.2"><path d="M-2 0 L-1 -24 L-10 -34 M0 -24 L8 -36" stroke="#6a4a2a" stroke-width="3" fill="none"/><path d="M-30 -36 C-28 -46 30 -48 32 -36 C20 -32 -20 -32 -30 -36 Z" fill="' + K.body('#6a9a3a', { k: 0.2 }) + '"/></g>'; }
  function giraffe(x, y, s) {
    var sp = [[-12, -34], [-4, -38], [6, -32], [14, -36], [18, -50], [22, -62], [26, -72]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="#a0602a" stroke="none"/>'; }).join('');
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.2" stroke-linejoin="round">' +
      '<path d="M-14 -28 V0 M-8 -28 V0 M12 -28 V0 M18 -28 V0" stroke="#c8962a" stroke-width="3.2" stroke-linecap="round"/><path d="M-14 -28 V0 M-8 -28 V0 M12 -28 V0 M18 -28 V0" fill="none" stroke-width=".6"/>' +
      '<path d="M-20 -26 C-24 -38 -12 -44 0 -42 L16 -42 C26 -40 26 -28 20 -24 C8 -22 -10 -22 -20 -26 Z" fill="' + K.body('#e8b84a') + '"/>' +
      '<path d="M-20 -32 C-26 -30 -28 -24 -27 -18" fill="none"/>' +
      '<path d="M12 -40 L22 -78 L30 -76 L22 -38 Z" fill="' + K.body('#e8b84a') + '"/>' +
      '<path d="M20 -78 C22 -86 34 -88 40 -82 L42 -78 C36 -76 28 -74 24 -74 Z" fill="' + K.body('#e8b84a') + '"/>' +
      '<path d="M24 -84 V-90 M28 -85 V-91" stroke-width="1.6"/><circle cx="24" cy="-91" r="1.6" fill="#6a4a2a"/><circle cx="28" cy="-92" r="1.6" fill="#6a4a2a"/><circle cx="33" cy="-82" r="1.2" fill="' + INK + '"/>' + sp + '</g>';
  }
  function porter(x, y, s) {
    return K.human(x, y, 40 * s, { c: '#e8e0c8', p: '#8a6a4a', skin: '#7a4a2a', hair: '#2a1a0a' }) + R(x - 9 * s, y - 52 * s, 18 * s, 10 * s, '#b08a5a', 2, 1);
  }
  var p12 = K.svg(K.sky('#f5c27a', '#fdf0d8') +
    P('M60 170 L150 70 C160 62 180 62 190 70 L280 170 Z', K.grad('l', ['#a090a8', '#6a5a72']), 1.5) +
    P('M150 70 C160 62 180 62 190 70 L206 88 L194 84 L184 92 L172 84 L160 92 L148 84 L136 88 Z', '#ffffff', 1.2) +
    '<path d="M0 170 C80 160 200 168 400 160 V300 H0 Z" fill="' + K.grad('l', ['#e0c27a', '#c8a45a']) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<rect width="400" height="130" y="170" fill="' + K.pat('grass', '#8a6a2a', { op: 0.35 }) + '"/>' +
    P('M250 196 C280 184 360 182 400 186 V214 C360 220 290 218 256 210 Z', K.grad('l', ['#8fd0c8', '#3f9a9a']), 1.3) +
    acacia(40, 200, 1) + acacia(360, 172, 0.7) +
    giraffe(312, 192, 1.1) +
    porter(100, 262, 1) + porter(130, 258, 0.95) + porter(160, 254, 0.9) +
    K.human(70, 266, 46, { c: '#d8c8a0', p: '#6a5a4a', hair: '#5a3a1a' }) +
    '<path d="M58 222 C62 214 78 214 82 222 Z" fill="#e8e0c8" stroke="' + INK + '" stroke-width="1.2"/>' +
    L(170, 66, 214, 30, 'Kilimandzsáró: Teleki kb. 5300 m-ig jutott', 'middle') +
    L(330, 204, 300, 246, 'Rudolf-tó\n(ma: Turkana-tó)', 'middle') +
    L(160, 216, 206, 238, 'teherhordók', 'start') +
    L(70, 230, 20, 196, 'Teleki Sámuel', 'start') +
    L(338, 104, 360, 80, 'zsiráf', 'start'),
    'Teleki Sámuel expedíciója Kelet-Afrikában: teherhordók a szavannán, akácfák, zsiráf, a háttérben a havas Kilimandzsáró és a Rudolf-tó');

  /* ---------- 14. Hihetetlen, de igaz (rajz) ---------- */
  var p14 = K.svg(paper('#eef6fb') +
    '<circle cx="200" cy="150" r="100" fill="' + K.ball('#4f8fd0', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M130 100 c20 -20 50 -24 70 -10 c14 10 6 30 -10 32 c-20 2 -30 20 -50 14 c-14 -4 -20 -24 -10 -36 Z M210 150 c20 -10 50 -4 60 16 c6 16 -10 34 -26 30 c-18 -4 -40 -28 -34 -46 Z M150 190 c12 -6 26 0 26 12 c0 12 -16 18 -26 10 c-8 -6 -8 -16 0 -22 Z" fill="' + K.body('#8fbf5a', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<ellipse cx="200" cy="150" rx="130" ry="36" fill="none" stroke="#c0392b" stroke-width="2.4" stroke-dasharray="7 5" transform="rotate(-14 200 150)"/>' +
    mini(80, 186, 1.6, '#f6efd9') + mini(318, 116, 1.6, '#f6efd9') +
    '<path d="M150 70 c20 -20 80 -20 100 0" fill="none" stroke="#ffffff" stroke-width="6" opacity=".35" stroke-linecap="round"/>' +
    T(200, 290, 'Körbe a Földön – először 1519 és 1522 között', { s: 13, w: 700 }),
    'Földgömb, körülötte szaggatott vonal és két kis vitorlás: körbe lehet hajózni a Földet');

  S.addFuzet({
    id: 'felfedezok',
    order: 21,
    title: 'Nagy felfedezők és hajósok',
    icon: '🧭',
    color: '#1f5f8a',
    blurb: 'Kolumbusz, Magellán, Amundsen és a Hold – no meg Kőrösi Csoma és Teleki: kalandos utak iránytűvel és térképpel.',
    cover: cover,
    links: [
      { href: '#/lecke/foldrajz/terkep', label: '🗺️ Térképismeret – földrajz lecke' },
      { href: '#/terkep', label: '📍 Térképjáték' },
      { href: '#/fuzetek/tel-sarkvidekek', label: '❄️ Füzet: Tél és sarkvidékek' },
      { href: '#/fuzetek/ur-bolygok', label: '🪐 Füzet: Űr és bolygók' },
      { href: '#/fuzetek/oceanok', label: '🌊 Füzet: Óceánok és tengerek' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Miért indultak útnak a felfedezők?',
        text: [
          'Ötszáz évvel ezelőtt Európában nagyon drága volt a **bors**, a **fahéj** és a szegfűszeg. Ezek a fűszerek messziről, **Indiából** és a távoli **Fűszer-szigetekről** érkeztek, sok kereskedő kezén át.',
          'A portugál és a spanyol hajósok ezért **tengeri utat** kerestek Ázsiába. Volt, aki dél felé, **Afrikát megkerülve** hajózott, és volt, aki nyugat felé indult.',
          'Persze nemcsak a kincs hajtotta őket: a **kíváncsiság** is. Szerették volna tudni, mi van a térkép üres foltjain.'
        ],
        art: p1, caption: 'A fűszerek útja. A piros vonal Afrikát kerüli meg, a kék nyugat felé indul.',
        tudtad: '**Vasco da Gama** portugál hajós **1498-ban** érte el Indiát úgy, hogy hajóival megkerülte Afrikát.'
      },
      {
        type: 'abra', title: 'Hogyan működik az iránytű?',
        art: p2, caption: 'Az iránytű tűje egy kis mágnes. A Föld mágnessége fordítja észak felé.',
        text: [
          'Az iránytűben egy könnyű **mágnestű** forog. A Föld maga is olyan, mint egy óriási mágnes, ezért a tű egyik vége mindig **észak** felé fordul.',
          'Ha tudod, merre van észak, a többi irány is megvan: jobbra **kelet**, balra **nyugat**, hátul **dél**. A mágneses iránytűt **Kínában** találták fel; a tengeren kb. ezer éve kezdték használni.'
        ],
        extra: 'A tű a mágneses északi pólus felé mutat, amely nem esik egybe a földrajzi Északi-sarkkal, és lassan vándorol. A hajósok ezt az eltérést (deklinációt) táblázatokból vették figyelembe.'
      },
      {
        type: 'abra', title: 'Egy felfedezőhajó: a karavella',
        art: p3, caption: 'A karavella könnyű, gyors vitorlás volt. A háromszögű vitorlával széllel szemben is tudott cikázni.',
        text: [
          'A felfedezők kedvenc hajója a **karavella** volt. Kicsi, fürge fahajó, amely a sekélyebb partok mellett is elboldogult.',
          'A szögletes **keresztvitorla** hátszélben repítette, a háromszögű **latin vitorlával** pedig akkor is haladt, ha a szél oldalról fújt. Fent, az **árbockosárban** egy matróz figyelte, mikor bukkan fel a szárazföld.'
        ]
      },
      {
        type: 'kerdes', title: 'Mit talált Kolumbusz?',
        text: [
          '**Kolumbusz Kristóf** úgy gondolta: ha a Föld gömb alakú, akkor **nyugat felé** hajózva is el lehet jutni Ázsiába. A spanyol királyi pár adott neki hajókat.',
          '**1492-ben** három hajóval indult el: a **Santa Maríával**, a **Pintával** és a **Niñával**. Több mint két hónapig csak vizet láttak. **Október 12-én** végre szárazföldet pillantottak meg: egy szigetet a mai **Bahamákon**.',
          'Kolumbusz haláláig azt hitte, hogy **Ázsia** partjainál járt. Valójában egy új földrészhez, **Amerikához** érkezett, amelyről Európában addig nem tudtak.'
        ],
        art: p4, caption: 'Kolumbusz három hajója 1492-ben.',
        tudtad: 'Mivel Kolumbusz azt hitte, Indiába érkezett, az ott élő népeket **indiánoknak** nevezte el. Ez a név ragadt rájuk.'
      },
      {
        type: 'kerdes', title: 'Honnan tudták, hol járnak?',
        text: [
          'A nyílt tengeren nincs útjelző tábla. A hajósok ezért az **eget** figyelték. Éjjel a **Sarkcsillag** mindig észak felé ragyog. Minél magasabban látszik az égen, annál északabbra jár a hajó.',
          'A csillag magasságát **asztrolábiummal** vagy kvadránssal mérték. Az időt **homokórával** mérték, a sebességet pedig egy csomózott kötéllel, amelyet a vízbe engedtek.',
          'Abból, hogy mennyi ideig, milyen gyorsan és merre haladtak, ki tudták számolni, nagyjából hol lehetnek. Ezt **becsült helymeghatározásnak** hívják.'
        ],
        art: p5, caption: 'A Göncölszekér két hátsó csillaga a Sarkcsillag felé mutat.',
        tudtad: 'A hajó sebességét ma is **csomóban** mérik. Az elnevezés a régi, csomókkal jelölt mérőkötélből maradt meg.'
      },
      {
        type: 'kerdes', title: 'Ki hajózta körbe először a Földet?',
        text: [
          '**Magellán** portugál hajós **1519-ben** öt hajóval és kb. 270 emberrel indult el Spanyolországból nyugat felé. Dél-Amerika csücskénél egy szűk, viharos tengerszoroson jutott át: ma **Magellán-szorosnak** hívják.',
          'Utána egy hatalmas, nyugodt óceánra értek. Magellán ezért nevezte el **Csendes-óceánnak**. Az átkelés hónapokig tartott, az emberek éheztek és betegeskedtek.',
          'Magellán **1521-ben** a **Fülöp-szigeteken** egy csatában meghalt. A legénység maradéka **Elcano** vezetésével **1522-ben** érkezett vissza egyetlen hajóval, a Victoriával – mindössze **18** ember. Ők kerülték meg elsőként a Földet.'
        ],
        art: p6, caption: 'Magellán és Elcano útja 1519 és 1522 között.',
        extra: 'A körutazás bizonyította, hogy a Föld óceánjai összefüggnek, és azt is megmutatta, milyen hatalmas a bolygó: a Csendes-óceán sokkal szélesebb volt, mint ahogy addig gondolták.'
      },
      {
        type: 'kerdes', title: 'Mit fedezett fel Cook kapitány?',
        text: [
          '**James Cook** angol kapitány **1768 és 1779** között három nagy utat tett, főleg a **Csendes-óceánon**. Pontos térképeket rajzolt **Új-Zélandról** és **Ausztrália** keleti partjáról.',
          'A hosszú hajóutakon a matrózokat gyakran megtámadta a **skorbut**. Ez a betegség akkor alakul ki, ha az ember hónapokig nem jut **C-vitaminhoz**. Cook hajóin sok **savanyú káposztát** ettek, és így kevesebben betegedtek meg.',
          'Cook elsőként hajózott át a **déli sarkkörön**, de az Antarktisz partját a jég miatt nem érte el.'
        ],
        art: p7, caption: 'Az Endeavour Ausztrália partjainál, 1770-ben.',
        tudtad: 'Cook második útján egy új, nagyon pontos **tengeri órát** is kipróbáltak. Ennek segítségével sokkal pontosabban meg tudták mondani, hol jár a hajó.'
      },
      {
        type: 'kerdes', title: 'Ki ért elsőnek a Déli-sarkra?',
        text: [
          '1911-ben két csapat versenyzett azért, hogy elsőként érjen el a **Déli-sarkra**. A norvég **Roald Amundsen** síléceken, **szánhúzó kutyákkal** haladt. Csapata **1911. december 14-én** ért a sarkra.',
          'Az angol **Robert Scott** csapata pónikkal és motoros szánokkal indult, de ezek nem bírták a hideget. Végül maguk húzták a szánt. Öt hét késéssel értek a sarkra, és ott már a norvég zászló fogadta őket.',
          'Scott és társai a visszaúton a hidegben és éhségben **életüket vesztették**. Amundsen csapata épségben hazatért. A jó felkészülés tehát életet ment.'
        ],
        art: p8, caption: 'Amundsen csapata a Déli-sarkon.',
        tudtad: 'Az Antarktisz a Föld leghidegebb földrésze. Ott mérték a valaha mért egyik leghidegebb levegőt: kb. **−89 °C**-ot.'
      },
      {
        type: 'abra', title: 'A világ teteje: a Mount Everest',
        art: p9, caption: 'Az Everest vázlatos metszete. A mászók hetekig szoktatják a testüket a magassághoz.',
        text: [
          'A **Mount Everest** a Föld legmagasabb hegye: **8849 méter**. A Himalájában, **Nepál** és **Kína** határán áll.',
          '**1953. május 29-én** az új-zélandi **Edmund Hillary** és a nepáli serpa **Tendzing Norgaj** állt elsőként a csúcson. A serpák a hegy lábánál élő nép, kiváló hegymászók.',
          'Ilyen magasan a levegő nagyon ritka: minden lélegzettel sokkal kevesebb oxigén jut a tüdőbe. Ezért a legtöbb mászó **oxigénpalackot** visz magával.'
        ],
        extra: 'Az Everest magasságát 2020-ban Nepál és Kína közösen mérte újra: 8848,86 m. A „halálzóna” kifejezés arra utal, hogy 8000 m felett a szervezet már nem tud alkalmazkodni, csak romlik az állapota.'
      },
      {
        type: 'kerdes', title: 'Hogyan jutott ember a Holdra?',
        text: [
          '**1969 júliusában** az amerikai **Apollo–11** űrhajó három űrhajóssal indult a Holdra. **Michael Collins** a Hold körül keringve várt, **Neil Armstrong** és **Buzz Aldrin** pedig a holdkomppal, az **Eagle**-lel leszállt.',
          'Armstrong lépett elsőként a Holdra. Ezt mondta: **„Kis lépés egy embernek, de hatalmas ugrás az emberiségnek.”** Ezt az élő adást világszerte rengeteg ember nézte a televízióban.',
          'A Holdon nincs szél, ezért az űrhajósok **lábnyomai** ma is ott lehetnek a porban.'
        ],
        art: p10, caption: 'Az Eagle holdkomp és egy űrhajós a Hold felszínén.',
        tudtad: '1969 és 1972 között összesen **12 ember** járt a Holdon.'
      },
      {
        type: 'kerdes', title: 'Miért ment gyalog Tibetbe Kőrösi Csoma Sándor?',
        text: [
          '**Kőrösi Csoma Sándor** Erdélyben született 1784-ben. Azt akarta kideríteni, honnan jöttek a **magyarok ősei**. **1819-ben** indult el Ázsiába, többnyire **gyalog** és nagyon kevés pénzzel.',
          'A Himalájában, **Ladakban** a tibeti nyelvvel ismerkedett meg. Évekig élt hideg, egyszerű **kolostorokban**, és szerzetesekkel együtt tanulta a tibeti könyveket.',
          'Megírta az első **tibeti–angol szótárt** és nyelvtant, amelyek **1834-ben** jelentek meg Kalkuttában. Ezért ő a **tibetisztika** (a tibeti nyelv és kultúra tudománya) megalapítója.'
        ],
        art: p11, caption: 'Kőrösi Csoma Sándor egy himalájai kolostornál.',
        tudtad: 'Kőrösi Csoma 1842-ben halt meg Dardzsilingban, Indiában. A sírját ma is sok magyar látogató keresi fel.'
      },
      {
        type: 'kerdes', title: 'Mit fedezett fel Teleki Sámuel?',
        text: [
          '**Teleki Sámuel** gróf **Kelet-Afrikában** vezetett nagy expedíciót. Társa az osztrák **Ludwig von Höhnel** volt, aki térképet rajzolt és naplót írt az útról.',
          '**1887-ben** megpróbálták megmászni a **Kilimandzsárót**, Afrika legmagasabb hegyét. Teleki kb. **5300 méterig** jutott fel, a hóhatárig.',
          '**1888-ban** egy nagy tóhoz értek, amelyet európai utazó addig nem látott. A trónörökösről **Rudolf-tónak** nevezték el; ma **Turkana-tó** a neve. A közelében egy kis tűzhányót **Teleki-vulkánnak** hívnak.'
        ],
        art: p12, caption: 'Az expedíció a szavannán; a háttérben a Kilimandzsáró.',
        extra: 'Az expedíció a kelet-afrikai partvidékről indult, és hosszú hónapokig gyalogolt a szavannán. Höhnel könyve és térképei sokat segítettek a vidék megismerésében.'
      },
      {
        type: 'idovonal', title: 'Nagy utak időrendben',
        text: ['Néhány nevezetes felfedezőút. Figyeld meg, mennyi idő telt el a vitorlásoktól a Holdig!'],
        items: [
          { y: '1000 körül', t: 'A viking **Leif Eriksson** eljut Észak-Amerika partjára.' },
          { y: '1492', t: '**Kolumbusz** átszeli az Atlanti-óceánt.' },
          { y: '1498', t: '**Vasco da Gama** Afrikát megkerülve eléri Indiát.' },
          { y: '1519–1522', t: '**Magellán** és **Elcano** hajói körbehajózzák a Földet.' },
          { y: '1768–1779', t: '**Cook** kapitány három nagy csendes-óceáni útja.' },
          { y: '1819', t: '**Kőrösi Csoma Sándor** elindul Ázsiába.' },
          { y: '1888', t: '**Teleki Sámuel** eléri a Rudolf-tavat.' },
          { y: '1911', t: '**Amundsen** eléri a Déli-sarkot.' },
          { y: '1953', t: '**Hillary** és **Tendzing** a Mount Everest csúcsán.' },
          { y: '1969', t: '**Armstrong** és **Aldrin** a Holdon.' }
        ]
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🧭', t: 'Magellán öt hajójából csak **egy** ért haza, a Victoria. Mégis ez az út bizonyította be, hogy a Földet körbe lehet hajózni.' },
          { icon: '🍋', t: 'A régi hajósokat a **skorbut** gyötörte. Később rájöttek, hogy a citrom és a lime is megvéd tőle, mert sok **C-vitamin** van benne.' },
          { icon: '🐕', t: 'Amundsen a sarki útra **52 kutyával** indult. A szánhúzó kutyák jobban bírták a hideget, mint a pónik.' },
          { icon: '🕌', t: '**Vámbéry Ármin** magyar utazó 1863-ban **dervisnek** (vándor szerzetesnek) öltözve járta be Közép-Ázsia távoli városait.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Merre mutat az iránytű tűjének (pirossal jelölt) északi vége?', options: ['Dél felé', 'Észak felé', 'Mindig a Nap felé', 'Kelet felé'], answer: 1, explain: 'A mágnestű északi vége a Föld mágnessége miatt észak felé fordul.' },
      { q: 'Melyik évben ért Kolumbusz Amerika partjaihoz?', options: ['1000', '1849', '1492', '1969'], answer: 2, explain: 'Kolumbusz 1492. október 12-én pillantott meg szárazföldet a mai Bahamákon.' },
      { q: 'Kinek a hajói kerülték meg elsőként a Földet (1519–1522)?', options: ['Magellánéi', 'Cook kapitányéi', 'Amundsenéi', 'Kolumbuszéi'], answer: 0, explain: 'Magellán indította az utat; ő útközben meghalt, de Elcano 1522-ben hazavitte a Victoria hajót.' },
      { q: 'Ki vezette azt a csapatot, amely elsőként érte el a Déli-sarkot 1911-ben?', options: ['Robert Scott', 'Edmund Hillary', 'Neil Armstrong', 'Roald Amundsen'], answer: 3, explain: 'A norvég Amundsen csapata 1911. december 14-én ért a Déli-sarkra, kutyaszánokkal.' },
      { q: 'Melyik nyelvről írta Kőrösi Csoma Sándor az első angol nyelvű szótárt?', options: ['A japánról', 'A tibetiről', 'A koreairól', 'A törökről'], answer: 1, explain: 'Kőrösi Csoma tibeti–angol szótára és nyelvtana 1834-ben jelent meg.' },
      { q: 'Mi okozta a régi hajósok betegségét, a skorbutot?', options: ['A túl sok napfény', 'A sós tengervíz ivása', 'A C-vitamin hiánya', 'A hideg, nedves szél'], answer: 2, explain: 'A skorbut akkor alakul ki, ha az ember hosszú ideig nem jut C-vitaminhoz. Gyümölcs és savanyú káposzta segít ellene.' }
    ],
    stickers: {
      read: { name: 'Iránytű', svg: '<g stroke="#2b2b2b" stroke-linejoin="round"><circle cx="50" cy="52" r="38" fill="#c9a24a" stroke-width="2.5"/><circle cx="50" cy="52" r="30" fill="#fbf6ea" stroke-width="2"/><path d="M50 26 L57 52 L43 52 Z" fill="#d64a3a" stroke-width="2"/><path d="M50 78 L57 52 L43 52 Z" fill="#e8e8e8" stroke-width="2"/><circle cx="50" cy="52" r="4" fill="#e0b53a" stroke-width="1.5"/><rect x="44" y="8" width="12" height="8" rx="2" fill="#c9a24a" stroke-width="2"/></g>' },
      quiz: { name: 'Vitorlás', svg: '<g stroke="#2b2b2b" stroke-width="2.2" stroke-linejoin="round"><path d="M8 80 Q50 90 92 80 L92 96 H8 Z" fill="#3f7fb4"/><path d="M18 64 H84 L76 80 H26 Z" fill="#9a6a3a"/><path d="M50 64 V12" /><path d="M30 20 H70 Q76 38 68 56 H32 Q24 38 30 20 Z" fill="#f6efd9"/><path d="M46 28 h8 v8 h8 v8 h-8 v8 h-8 v-8 h-8 v-8 h8 Z" fill="#c0392b" stroke-width="1.2"/><path d="M50 12 L64 15 L50 18 Z" fill="#c0392b" stroke-width="1.2"/></g>' }
    }
  });
})();
