/* „Miért? Hogyan?” képes füzet – Növények titkai (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var GREEN = '#5f9a3f', LEAF = '#6aa84f';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#fbf3e4', mix(c || '#fbf3e4', -0.05)]) + '"/>'; }
  function f1(n) { return (+n).toFixed(1); }
  function G(x, y, s, r, inner) { return '<g transform="translate(' + x + ' ' + y + ')' + (r ? ' rotate(' + r + ')' : '') + ' scale(' + s + ')" stroke-linejoin="round" stroke-linecap="round">' + inner + '</g>'; }
  function arr(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  /* görbe nyíl: (x1,y1) → (x2,y2) a (cx,cy) vezérlőponton át */
  function carr(x1, y1, cx, cy, x2, y2, c, w) {
    var a = Math.atan2(y2 - cy, x2 - cx), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' Q' + cx + ' ' + cy + ' ' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + INK + '" stroke-width="' + ((w || 2) + 2) + '" fill="none" stroke-linecap="round"/><path d="M' + x1 + ' ' + y1 + ' Q' + cx + ' ' + cy + ' ' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + c + '" stroke-width="' + (w || 2) + '" fill="none" stroke-linecap="round"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + c + '" stroke="' + INK + '" stroke-width="1"/>';
  }
  function leafShape(x1, y1, x2, y2, wdt) {
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, l = Math.sqrt(dx * dx + dy * dy), nx = -dy / l * wdt, ny = dx / l * wdt;
    return 'M' + x1 + ' ' + y1 + ' Q' + f1(mx + nx) + ' ' + f1(my + ny) + ' ' + x2 + ' ' + y2 + ' Q' + f1(mx - nx) + ' ' + f1(my - ny) + ' ' + x1 + ' ' + y1 + ' Z';
  }
  /* levél erezettel: (x1,y1) a levélnyél, (x2,y2) a csúcs */
  function leaf(x1, y1, x2, y2, wdt, c) {
    c = c || LEAF;
    var dx = x2 - x1, dy = y2 - y1, l = Math.sqrt(dx * dx + dy * dy), nx = -dy / l, ny = dx / l, v = '', k;
    for (k = 1; k < 5; k++) {
      var t = k / 5, px = x1 + dx * t, py = y1 + dy * t, w = wdt * 0.55 * Math.sin(Math.PI * t) + 2;
      v += 'M' + f1(px) + ' ' + f1(py) + ' L' + f1(px + dx / l * 8 + nx * w) + ' ' + f1(py + dy / l * 8 + ny * w) + ' M' + f1(px) + ' ' + f1(py) + ' L' + f1(px + dx / l * 8 - nx * w) + ' ' + f1(py + dy / l * 8 - ny * w) + ' ';
    }
    return P(leafShape(x1, y1, x2, y2, wdt), K.grad('l', [mix(c, 0.22), mix(c, -0.18)], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.4) +
      '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' ' + v + '" fill="none" stroke="' + mix(c, -0.38) + '" stroke-width="1.1"/>';
  }
  function stem(d, w, c) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w + 2.4) + '" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + (c || GREEN) + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  function sunflower(x, y, r) {
    var h = '', i, a;
    for (i = 0; i < 22; i++) { a = i * 360 / 22; h += '<ellipse cx="0" cy="' + f1(-r * 1.15) + '" rx="' + f1(r * 0.22) + '" ry="' + f1(r * 0.55) + '" transform="rotate(' + a + ')" fill="' + K.grad('l', ['#ffe36a', '#f2b01e']) + '" stroke="' + INK + '" stroke-width="1"/>'; }
    return '<g transform="translate(' + x + ' ' + y + ')">' + h + '<circle r="' + r * 0.72 + '" fill="' + K.ball('#7a4a1e', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.4"/><circle r="' + r * 0.72 + '" fill="' + K.pat('dots', '#2a1a0a', { op: 0.7, s: 0.55 }) + '"/></g>';
  }
  function root(d, w) { return '<path d="' + d + '" fill="none" stroke="#6a4a2a" stroke-width="' + (w + 1.8) + '" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#e8d2a6" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  var SOIL = function () { return K.grad('l', ['#8a6440', '#5e4028']); };

  /* ---------- Borító ---------- */
  var rings = '', ri;
  for (ri = 1; ri < 9; ri++) rings += '<ellipse cx="300" cy="244" rx="' + (ri * 7) + '" ry="' + (ri * 2.6) + '" fill="none" stroke="#a8743a" stroke-width="1"/>';
  var cover = K.svg(K.sky('#bfe3f7', '#f2f9ea') + K.sun(350, 46, 20) +
    K.ground(232, { c: '#8cc062', pat: 'grass' }) +
    stem('M110 300 C112 240 104 170 100 110', 6) + leaf(106, 200, 50, 170, 18) + leaf(104, 160, 160, 140, 16) + sunflower(100, 92, 34) +
    P('M240 244 L240 282 C240 290 360 290 360 282 L360 244 Z', K.grad('l', ['#8a5a32', '#5e3a1e'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6) +
    '<ellipse cx="300" cy="244" rx="60" ry="22" fill="' + K.grad('r', ['#f6dca8', '#e2b878', '#c9965a']) + '" stroke="' + INK + '" stroke-width="1.6"/>' + rings + '<circle cx="300" cy="244" r="2" fill="#6a4a2a"/>' +
    stem('M200 300 C200 270 196 250 196 236', 2.4, '#6a9a3a') + '<circle cx="196" cy="226" r="12" fill="#ffffff" fill-opacity=".85" stroke="#9a9a9a" stroke-width="1"/>' +
    [[226, 196, 1.1], [250, 170, 1], [272, 144, 0.9], [212, 164, 1]].map(function (p) { return G(p[0], p[1], p[2], 20, '<path d="M0 0 L0 -16" stroke="#8a7a5a" stroke-width="1.2"/><ellipse cx="0" cy="3" rx="1.6" ry="4" fill="#6a4a2a"/><path d="M0 -16 L-9 -22 M0 -16 L-5 -25 M0 -16 L0 -26 M0 -16 L5 -25 M0 -16 L9 -22" stroke="#8a8a8a" stroke-width="1"/>'); }).join('') +
    stem('M160 300 C160 286 158 276 156 268', 3, '#7aa84a') + P('M156 268 C146 258 136 258 132 264 C140 270 150 270 156 268 Z', '#9ad06a', 1.2) + P('M156 268 C164 256 176 256 180 262 C172 270 162 270 156 268 Z', '#9ad06a', 1.2),
    'Borító: napraforgó, csírázó magonc, pitypang repülő magjaival és egy évgyűrűs fatönk');

  /* ---------- 1. Mire van szüksége a növénynek? ---------- */
  var p1 = K.svg(K.sky('#d6eef9', '#f4f9ee') + K.sun(54, 50, 22) +
    '<rect x="0" y="250" width="400" height="50" fill="' + K.grad('l', ['#e9dcc0', '#cdb88e']) + '"/>' +
    P('M156 190 L244 190 L232 282 L168 282 Z', K.grad('l', ['#e0824a', '#b85a2a'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.8) + P('M150 180 L250 180 L250 196 L150 196 Z', K.grad('l', ['#e88a52', '#c0622e']), 1.6) +
    '<ellipse cx="200" cy="182" rx="48" ry="5" fill="#5e4028" stroke="' + INK + '" stroke-width="1.2"/>' +
    stem('M200 182 C200 150 196 120 200 80', 5) + leaf(200, 150, 140, 126, 18) + leaf(199, 124, 262, 104, 18) + leaf(199, 98, 150, 70, 14) + leaf(200, 82, 236, 52, 12) +
    '<path d="M76 66 L136 106 M70 80 L128 130 M88 58 L150 86" stroke="#f2b01e" stroke-width="3" stroke-dasharray="8 5"/>' + arr(140, 110, 146, 114, '#f2b01e', 3) +
    G(320, 132, 1, 0, '<path d="M-30 -20 L20 -20 L24 18 L-26 18 Z" fill="' + K.grad('l', ['#7fb0d8', '#4a7cb0']) + '" stroke="' + INK + '" stroke-width="1.6"/><path d="M-30 -14 L-60 -32 L-62 -26 L-34 -6" fill="#6a9ac8" stroke="' + INK + '" stroke-width="1.4"/><path d="M20 -16 C40 -24 40 10 20 6" fill="none" stroke="' + INK + '" stroke-width="3"/>') +
    [[262, 112], [256, 126], [266, 138], [252, 146]].map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' c-3 4 -3 7 0 8 c3 -1 3 -4 0 -8 Z" fill="#6fb8e8" stroke="#2f6fae" stroke-width=".8"/>'; }).join('') +
    carr(370, 210, 330, 220, 262, 120, '#c9c9c9', 3) +
    '<rect x="372" y="236" width="12" height="40" rx="6" fill="#fff" stroke="' + INK + '" stroke-width="1.3"/><circle cx="378" cy="280" r="8" fill="#d9442a" stroke="' + INK + '" stroke-width="1.3"/><rect x="375" y="252" width="6" height="26" fill="#d9442a"/>' +
    [[178, 186], [190, 188], [214, 186], [224, 188]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.2" fill="#e8e0a0" stroke="' + INK + '" stroke-width=".6"/>'; }).join('') +
    L(70, 76, 90, 130, 'napfény', 'start') +
    L(262, 142, 288, 180, 'víz', 'start') +
    L(352, 214, 396, 178, 'szén-dioxid\na levegőből', 'end') +
    L(214, 186, 240, 222, 'ásványi anyagok\na talajból', 'start') +
    L(378, 262, 356, 284, 'meleg', 'end') +
    L(150, 120, 90, 196, 'levél: itt készül\na táplálék', 'middle'),
    'Cserepes növény és ami kell neki: napfény, víz, szén-dioxid a levegőből, ásványi anyagok a talajból és megfelelő meleg');

  /* ---------- 2. A növény részei (paradicsom) ---------- */
  function tomato(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + K.ball(c, { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M' + (x - 6) + ' ' + (y - r + 1) + ' L' + x + ' ' + (y - r - 4) + ' L' + (x + 6) + ' ' + (y - r + 1) + ' M' + x + ' ' + (y - r - 4) + ' L' + (x - 1) + ' ' + (y - r + 4) + '" fill="none" stroke="#3f7a2e" stroke-width="2.4"/>'; }
  function star(x, y, r) { var p = [], i, a, rr; for (i = 0; i < 10; i++) { a = Math.PI / 5 * i - Math.PI / 2; rr = i % 2 ? r * 0.45 : r; p.push(f1(x + rr * Math.cos(a)) + ',' + f1(y + rr * Math.sin(a))); } return '<polygon points="' + p.join(' ') + '" fill="#ffe14a" stroke="' + INK + '" stroke-width="1.1"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.25) + '" fill="#e8a020"/>'; }
  var hairs = '', hk;
  for (hk = 0; hk < 14; hk++) { var hy = 226 + hk * 4; hairs += '<path d="M' + (330 + (hk % 2 ? 4 : -4)) + ' ' + hy + ' l' + (hk % 2 ? 16 : -16) + ' ' + (hk % 3 - 1) * 3 + '" stroke="#e8d2a6" stroke-width="1.2"/>'; }
  var p2 = K.svg(K.sky('#d6eef9', '#f4f9ee', [400, 196]) +
    '<rect x="0" y="196" width="400" height="104" fill="' + SOIL() + '"/><rect x="0" y="196" width="400" height="104" fill="' + K.pat('sand', '#2a1a0a', { op: 0.4 }) + '"/><line x1="0" y1="196" x2="400" y2="196" stroke="' + INK + '" stroke-width="1.6"/>' +
    root('M196 196 C198 230 194 260 198 292', 5) + root('M197 214 C178 224 160 230 140 248', 2.6) + root('M197 214 C214 226 232 232 250 252', 2.6) + root('M196 240 C178 252 168 266 160 284', 2) + root('M197 244 C214 256 226 270 232 288', 2) + root('M196 262 C186 270 180 280 176 292', 1.6) +
    stem('M196 196 C198 160 192 120 200 40', 6) + stem('M198 130 C220 126 240 128 254 136', 2.6) + stem('M199 64 C214 54 226 50 236 46', 2.2) +
    leaf(197, 172, 120, 150, 20) + leaf(198, 150, 280, 160, 18) + leaf(197, 104, 120, 84, 18) + leaf(199, 88, 270, 80, 14) +
    tomato(250, 152, 15, '#e0402a') + tomato(272, 160, 12, '#e8602a') + tomato(232, 160, 10, '#8cc05a') +
    star(240, 44, 8) + star(254, 40, 7) + star(232, 32, 6) +
    P('M196 40 C194 30 200 24 204 30 C206 36 202 40 196 40 Z', '#8cc05a', 1.2) +
    '<circle cx="330" cy="252" r="36" fill="' + SOIL() + '" stroke="' + INK + '" stroke-width="1.6"/>' + root('M330 216 L330 288', 4) + hairs +
    '<circle cx="232" cy="288" r="6" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M238 286 L296 262" stroke="#fff" stroke-width="1.2" stroke-dasharray="3 2"/>' +
    L(240, 44, 300, 22, 'virág', 'start') +
    L(198, 30, 150, 18, 'rügy', 'end') +
    L(258, 150, 396, 118, 'termés\n(paradicsom)', 'end') +
    L(140, 84, 80, 50, 'levél', 'end') +
    L(240, 82, 300, 60, 'levélér', 'start') +
    L(199, 122, 130, 120, 'szár', 'end') +
    L(197, 280, 120, 286, 'főgyökér', 'end') +
    L(148, 242, 100, 222, 'oldalgyökér', 'end') +
    L(342, 230, 396, 206, 'gyökérszőrök', 'end'),
    'Paradicsomtő a részeivel: gyökér, oldalgyökér, gyökérszőrök (nagyítva), szár, levél, levélér, rügy, virág, termés');

  /* ---------- 3. Fotoszintézis ---------- */
  var p3 = K.svg(K.sky('#dff1fb', '#f5faee') + K.sun(48, 46, 24) +
    stem('M30 300 C50 270 80 240 104 214', 6) +
    leaf(104, 214, 330, 80, 74, '#5aa040') +
    '<path d="M88 60 L170 140 M60 82 L150 166 M108 48 L200 120" stroke="#f2b01e" stroke-width="4" stroke-dasharray="10 6" stroke-linecap="round"/>' + arr(196, 116, 204, 124, '#f2b01e', 4) +
    carr(390, 220, 350, 200, 276, 168, '#b8b8b8', 5) +
    carr(236, 112, 270, 60, 330, 40, '#7fc8f0', 5) +
    carr(20, 296, 34, 262, 70, 236, '#3f8fd8', 5) +
    carr(96, 226, 74, 250, 66, 282, '#f08a2a', 5) +
    '<circle cx="310" cy="256" r="34" fill="#f6fbee" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M250 190 L282 232" stroke="' + INK + '" stroke-width="1" stroke-dasharray="3 3"/><circle cx="250" cy="188" r="5" fill="none" stroke="' + INK + '" stroke-dasharray="2 2"/>' +
    '<ellipse cx="310" cy="256" rx="26" ry="15" fill="' + K.grad('l', ['#a8dc7a', '#4f9a2e']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    [292, 302, 312, 322].map(function (x, i) { return '<rect x="' + (x - 3) + '" y="' + (248 + (i % 2) * 2) + '" width="7" height="12" rx="2" fill="#2f7a1e" stroke="#1d4a12" stroke-width=".7"/>'; }).join('') +
    L(126, 150, 120, 96, 'napfény', 'middle') +
    L(350, 204, 336, 170, 'szén-dioxid (CO₂)\na levegőből', 'middle') +
    L(300, 50, 296, 22, 'oxigén (O₂) ki', 'end') +
    L(36, 262, 14, 230, 'víz a\ngyökérből', 'start') +
    L(72, 262, 110, 288, 'cukor: táplálék', 'start') +
    L(318, 244, 396, 222, 'zöld\nszíntest', 'end') +
    L(200, 150, 220, 200, 'levél', 'middle'),
    'A fotoszintézis: a levél napfény segítségével vízből és szén-dioxidból cukrot készít, és oxigént ad le; nagyítva egy zöld színtest');

  /* ---------- 4. A levél belseje ---------- */
  var cellsH = '', cx, k;
  for (cx = 30; cx < 370; cx += 24) cellsH += '<rect x="' + cx + '" y="64" width="24" height="16" fill="#eef8e2" stroke="#5a7a3a" stroke-width="1"/>';
  for (cx = 30; cx < 370; cx += 17) {
    cellsH += '<rect x="' + (cx + 1) + '" y="82" width="15" height="46" rx="6" fill="#d8f0b0" stroke="#4a7a2a" stroke-width="1"/>';
    for (k = 0; k < 5; k++) cellsH += '<ellipse cx="' + (cx + 5 + (k % 2) * 6) + '" cy="' + (88 + k * 8) + '" rx="3" ry="2" fill="#3f8a2a"/>';
  }
  var sp = [[46, 148], [78, 140], [112, 152], [64, 176], [100, 180], [140, 172], [262, 144], [296, 154], [330, 142], [356, 166], [250, 176], [320, 180], [150, 142]];
  sp.forEach(function (p, i) { cellsH += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + (15 + (i % 3) * 2) + '" ry="' + (11 + (i % 2) * 2) + '" fill="#e2f2c8" stroke="#4a7a2a" stroke-width="1"/><circle cx="' + (p[0] - 4) + '" cy="' + (p[1] - 2) + '" r="2.2" fill="#3f8a2a"/><circle cx="' + (p[0] + 5) + '" cy="' + (p[1] + 3) + '" r="2.2" fill="#3f8a2a"/>'; });
  var low = '';
  for (cx = 30; cx < 370; cx += 24) if (cx < 262 || cx > 300) low += '<rect x="' + cx + '" y="192" width="24" height="14" fill="#eef8e2" stroke="#5a7a3a" stroke-width="1"/>';
  var p4 = K.svg(paper('#f3f6ea') +
    '<rect x="30" y="60" width="340" height="148" fill="#f6fbe8" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<rect x="30" y="60" width="340" height="4" fill="#f2e6a0"/>' + cellsH + low +
    '<rect x="262" y="192" width="44" height="14" fill="#f6fbe8"/>' +
    P('M264 192 C262 202 268 208 278 206 C282 204 282 196 280 192 Z', '#b8e08a', 1.2) + P('M296 192 C298 202 292 208 282 206 C280 204 282 196 284 192 Z', '#b8e08a', 1.2) +
    '<circle cx="270" cy="200" r="2" fill="#3f8a2a"/><circle cx="290" cy="200" r="2" fill="#3f8a2a"/>' +
    '<circle cx="200" cy="160" r="26" fill="#f2e8c8" stroke="' + INK + '" stroke-width="1.4"/>' +
    [[192, 150], [202, 146], [212, 152], [196, 160], [208, 160]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="#cfe6f7" stroke="#2f5f9e" stroke-width="1.8"/>'; }).join('') +
    [[192, 172], [200, 176], [208, 172]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#f6c890" stroke="#b8642a" stroke-width="1.2"/>'; }).join('') +
    arr(278, 232, 278, 210, '#7f8f9f', 2.2) + arr(288, 208, 288, 230, '#7fc8f0', 2.2) +
    L(60, 62, 40, 30, 'viaszréteg', 'middle') +
    L(130, 72, 140, 30, 'felső bőrszövet', 'middle') +
    L(250, 100, 300, 40, 'oszlopos sejtek:\nsok zöld színtest', 'middle') +
    L(78, 150, 60, 240, 'szivacsos sejtek', 'middle') +
    L(128, 166, 100, 272, 'levegős üreg', 'middle') +
    L(202, 148, 196, 240, 'farész: víz', 'middle') +
    L(208, 174, 230, 272, 'háncsrész: cukor', 'middle') +
    L(280, 200, 340, 240, 'gázcserenyílás', 'middle') +
    L(294, 202, 350, 272, 'zárósejtek', 'middle'),
    'A levél keresztmetszete: viaszréteg, bőrszövet, oszlopos és szivacsos sejtek zöld színtestekkel, levegős üregek, levélér farésszel és háncsrésszel, gázcserenyílás zárósejtekkel');

  /* ---------- 5. Miért zöld, miért sárgul? ---------- */
  var maple = [[0, -62], [9, -42], [22, -50], [19, -28], [42, -36], [35, -16], [58, -12], [40, 2], [47, 14], [24, 12], [16, 30], [3, 18], [3, 40]];
  var mpts = maple.concat(maple.slice().reverse().map(function (p) { return [-p[0], p[1]]; })).map(function (p) { return p[0] + ',' + p[1]; }).join(' ');
  var p5 = K.svg(paper('#f5f6ee') +
    '<line x1="200" y1="14" x2="200" y2="290" stroke="#b9b39a" stroke-width="1.5" stroke-dasharray="6 5"/>' +
    T(100, 26, 'Nyáron', { w: 700 }) + T(300, 26, 'Ősszel', { w: 700 }) +
    K.sun(32, 70, 14) +
    leaf(70, 260, 150, 150, 46, '#4f9a2e') +
    arr(46, 82, 104, 196, '#d9442a', 3) + arr(50, 78, 116, 190, '#3f7fd0', 3) + arr(54, 74, 122, 176, '#3fa83a', 3) +
    '<path d="M122 176 L170 82" stroke="#3fa83a" stroke-width="3" stroke-dasharray="6 4"/>' + arr(166, 90, 172, 78, '#3fa83a', 3) +
    G(176, 64, 1, 0, '<path d="M-14 0 C-8 -10 8 -10 14 0 C8 10 -8 10 -14 0 Z" fill="#fff" stroke="' + INK + '" stroke-width="1.4"/><circle r="5" fill="#5a8a3a"/><circle r="2.2" fill="#111"/>') +
    '<circle cx="104" cy="196" r="5" fill="#d9442a" opacity=".5"/><circle cx="116" cy="190" r="5" fill="#3f7fd0" opacity=".5"/>' +
    G(300, 150, 1.45, 0, '<polygon points="' + mpts + '" fill="' + K.grad('r', ['#ffe36a', '#f2a01e', '#d9442a'], { cx: 0.5, cy: 0.5, r: 0.7 }) + '" stroke="' + INK + '" stroke-width="1.1"/><path d="M0 40 V-56 M0 10 L44 -10 M0 10 L-44 -10 M0 0 L30 -32 M0 0 L-30 -32 M0 22 L18 24 M0 22 L-18 24" fill="none" stroke="#a8501a" stroke-width=".9"/><path d="M0 40 L2 70" stroke="#7a4a1a" stroke-width="2.4"/>') +
    L(104, 198, 40, 240, 'a vöröset és a kéket\nelnyeli a klorofill', 'start') +
    L(170, 96, 186, 130, 'a zöldet\nvisszaveri:\nezt látjuk', 'middle') +
    L(270, 150, 230, 254, 'a klorofill\nlebomlik', 'middle') +
    L(326, 136, 340, 254, 'előtűnik a sárga\nés a narancs', 'middle'),
    'Nyári zöld levél: a vörös és kék fényt elnyeli, a zöldet visszaveri; őszi juharlevél sárga és narancs színben');

  /* ---------- 6. A virág részei ---------- */
  var petalL = 'M178 192 C140 182 100 146 94 98 C122 100 164 130 186 186 Z';
  var p6 = K.svg(paper('#f8f3e8') +
    stem('M200 300 C200 270 200 240 200 206', 8) +
    P('M172 200 C150 198 130 208 122 226 C142 218 158 214 178 206 Z', K.grad('l', ['#9ad06a', '#5f9a3f']), 1.4) +
    '<g transform="translate(400 0) scale(-1 1)">' + P('M172 200 C150 198 130 208 122 226 C142 218 158 214 178 206 Z', K.grad('l', ['#9ad06a', '#5f9a3f']), 1.4) + '</g>' +
    P(petalL, K.grad('l', ['#ffd0e0', '#f08ab0', '#d8608c'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.6) +
    '<g transform="translate(400 0) scale(-1 1)">' + P(petalL, K.grad('l', ['#ffd0e0', '#f08ab0', '#d8608c'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.6) + '</g>' +
    '<path d="M112 110 C130 130 150 150 176 180 M118 102 C140 118 160 140 182 176" fill="none" stroke="#c0507a" stroke-width=".9" opacity=".7"/>' +
    P('M168 204 C174 186 226 186 232 204 C226 214 174 214 168 204 Z', K.grad('l', ['#d8e890', '#9ac05a']), 1.5) +
    '<ellipse cx="186" cy="196" rx="5" ry="3" fill="#f2a01e" stroke="' + INK + '"/><ellipse cx="214" cy="196" rx="5" ry="3" fill="#f2a01e" stroke="' + INK + '"/>' +
    '<path d="M188 192 C180 160 168 132 160 116 M192 192 C190 160 180 128 174 108 M212 192 C220 160 232 132 240 116 M208 192 C210 160 220 128 226 108" fill="none" stroke="#e8dca0" stroke-width="2.4"/><path d="M188 192 C180 160 168 132 160 116 M192 192 C190 160 180 128 174 108 M212 192 C220 160 232 132 240 116 M208 192 C210 160 220 128 226 108" fill="none" stroke="' + INK + '" stroke-width=".6" opacity=".6"/>' +
    [[160, 112, -20], [174, 104, -10], [240, 112, 20], [226, 104, 10]].map(function (a) { return '<ellipse cx="' + a[0] + '" cy="' + a[1] + '" rx="5" ry="9" transform="rotate(' + a[2] + ' ' + a[0] + ' ' + a[1] + ')" fill="' + K.ball('#ffc832') + '" stroke="' + INK + '" stroke-width="1.2"/>'; }).join('') +
    [[150, 100], [146, 110], [184, 94], [250, 100], [254, 112], [216, 94]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.8" fill="#ffb020" stroke="#8a5a10" stroke-width=".5"/>'; }).join('') +
    P('M184 180 C182 162 190 152 200 152 C210 152 218 162 216 180 C214 192 186 192 184 180 Z', K.grad('l', ['#c8e890', '#7ab04a']), 1.6) +
    '<ellipse cx="194" cy="172" rx="3.4" ry="5" fill="#fffbe8" stroke="#5a7a3a"/><ellipse cx="206" cy="172" rx="3.4" ry="5" fill="#fffbe8" stroke="#5a7a3a"/><ellipse cx="200" cy="162" rx="3.4" ry="5" fill="#fffbe8" stroke="#5a7a3a"/>' +
    P('M197 153 L196 96 L204 96 L203 153 Z', K.grad('l', ['#d8f0a0', '#9ac05a'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.2) +
    P('M190 96 C190 84 210 84 210 96 C206 100 194 100 190 96 Z', '#c8e070', 1.4) + '<path d="M194 88 l-2 -4 M200 86 v-5 M206 88 l2 -4" stroke="' + INK + '" stroke-width="1.2"/>' +
    L(200, 88, 260, 40, 'bibe: ragadós', 'start') +
    L(203, 124, 300, 76, 'bibeszál', 'start') +
    L(214, 176, 300, 140, 'magház', 'start') +
    L(206, 172, 290, 172, 'magkezdemény', 'start') +
    L(226, 206, 300, 220, 'vacok', 'start') +
    L(202, 260, 260, 270, 'kocsány', 'start') +
    L(160, 112, 72, 52, 'portok: virágpor', 'middle') +
    L(176, 150, 60, 130, 'porzószál', 'end') +
    L(110, 110, 50, 170, 'sziromlevél', 'middle') +
    L(136, 216, 80, 236, 'csészelevél', 'end') +
    L(186, 197, 120, 280, 'nektármirigy', 'middle'),
    'A virág hosszmetszete: bibe, bibeszál, magház magkezdeményekkel, porzók portokkal és porzószállal, sziromlevél, csészelevél, vacok, nektármirigy, kocsány');

  /* ---------- 7. Virágból termés (cseresznye) ---------- */
  function twig(x) { return stem('M' + x + ' 80 C' + (x + 2) + ' 110 ' + x + ' 140 ' + x + ' 170', 3, '#7aa84a'); }
  var p7 = K.svg(paper('#f6f4ea') +
    '<path d="M0 78 C100 70 300 70 400 78" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><path d="M0 78 C100 70 300 70 400 78" fill="none" stroke="#8a5a32" stroke-width="6.5" stroke-linecap="round"/>' +
    twig(52) + twig(152) + twig(252) + twig(342) +
    G(52, 180, 1, 0, '<ellipse cx="-16" cy="0" rx="12" ry="8" fill="#fff4f8" stroke="' + INK + '" stroke-width="1.2"/><ellipse cx="16" cy="0" rx="12" ry="8" fill="#fff4f8" stroke="' + INK + '" stroke-width="1.2"/><ellipse cx="0" cy="12" rx="10" ry="12" fill="#fff4f8" stroke="' + INK + '" stroke-width="1.2"/><ellipse cx="-12" cy="14" rx="10" ry="8" fill="#ffeaf0" stroke="' + INK + '" stroke-width="1.2"/><ellipse cx="12" cy="14" rx="10" ry="8" fill="#ffeaf0" stroke="' + INK + '" stroke-width="1.2"/><circle cx="0" cy="6" r="5" fill="#d8e890" stroke="' + INK + '"/><path d="M-4 4 l-6 -6 M4 4 l6 -6 M0 2 v-8" stroke="#e8a020" stroke-width="1.6"/>') +
    G(152, 176, 1, 0, '<ellipse cx="0" cy="6" rx="7" ry="8" fill="#a8d06a" stroke="' + INK + '" stroke-width="1.2"/><path d="M0 -2 V-12" stroke="#8a7a3a" stroke-width="1.4"/><path d="M-6 0 l-8 -8 M6 0 l8 -8" stroke="#a89a6a" stroke-width="1.4"/>' +
      '<ellipse cx="-22" cy="34" rx="8" ry="5" transform="rotate(30 -22 34)" fill="#fff4f8" stroke="' + INK + '"/><ellipse cx="20" cy="46" rx="8" ry="5" transform="rotate(-20 20 46)" fill="#fff4f8" stroke="' + INK + '"/>') +
    G(252, 180, 1, 0, '<circle cx="0" cy="8" r="13" fill="' + K.ball('#a8d06a') + '" stroke="' + INK + '" stroke-width="1.4"/>') +
    G(342, 184, 1, 0, '<circle cx="0" cy="8" r="20" fill="' + K.ball('#c8202a', { k: 0.45 }) + '" stroke="' + INK + '" stroke-width="1.6"/>') +
    G(342, 260, 1, 0, '<path d="M-24 0 A24 22 0 0 1 24 0 Z" fill="' + K.grad('l', ['#e83a3a', '#9a1020']) + '" stroke="' + INK + '" stroke-width="1.6"/><path d="M-24 0 A24 22 0 0 1 24 0" fill="none" stroke="#5a0a10" stroke-width="3"/><ellipse cx="0" cy="-8" rx="9" ry="10" fill="#f2e2c4" stroke="' + INK + '" stroke-width="1.4"/><ellipse cx="0" cy="-8" rx="5" ry="6" fill="#c98a5a" stroke="' + INK + '" stroke-width="1"/>') +
    arr(76, 190, 126, 190, '#8a6a3a', 3) + arr(176, 190, 226, 190, '#8a6a3a', 3) + arr(276, 190, 312, 190, '#8a6a3a', 3) +
    T(52, 40, '1. virágzás', { w: 700, s: 12 }) + T(150, 40, '2. beporzás\nután', { w: 700, s: 12 }) + T(252, 40, '3. éretlen\ntermés', { w: 700, s: 12 }) + T(350, 40, '4. érett\ncseresznye', { w: 700, s: 12 }) +
    L(52, 186, 30, 120, 'magház', 'middle') +
    L(134, 214, 120, 270, 'a szirmok lehullanak', 'middle') +
    L(260, 184, 252, 130, 'a magház\nmegduzzad', 'middle') +
    L(326, 256, 270, 286, 'gyümölcshús', 'end') +
    L(342, 250, 390, 220, 'mag a\ncsonthéjban', 'end'),
    'Virágból termés a cseresznyénél: virágzás, beporzás után lehulló szirmok, éretlen zöld termés, érett cseresznye; kettévágva a gyümölcshús és a csonthéjas mag');

  /* ---------- 8. Hogyan utaznak a magok? ---------- */
  function para(x, y, s) { return G(x, y, s, 0, '<path d="M0 0 L0 -16" stroke="#8a7a5a" stroke-width="1.2"/><ellipse cx="0" cy="3" rx="1.6" ry="4" fill="#6a4a2a"/><path d="M0 -16 L-9 -22 M0 -16 L-5 -25 M0 -16 L0 -26 M0 -16 L5 -25 M0 -16 L9 -22" stroke="#9a9a9a" stroke-width="1"/>'); }
  var p8 = K.svg('<rect width="200" height="150" fill="' + K.grad('l', ['#d6eef9', '#f2f9ee']) + '"/><rect x="200" width="200" height="150" fill="' + K.grad('l', ['#f4eedc', '#e8dcc0']) + '"/>' +
    '<rect y="150" width="200" height="150" fill="' + K.grad('l', ['#cfe8f7', '#f2e8c8']) + '"/><rect x="200" y="150" width="200" height="150" fill="' + K.grad('l', ['#eef6e2', '#d8eac2']) + '"/>' +
    /* szél */
    stem('M40 150 C40 130 42 110 44 96', 2.4, '#6a9a3a') + '<circle cx="44" cy="84" r="14" fill="#ffffff" fill-opacity=".8" stroke="#9a9a9a" stroke-width="1"/>' +
    para(76, 70, 1) + para(100, 54, 0.9) + para(70, 40, 0.85) +
    '<path d="M60 26 C80 20 100 24 120 18" fill="none" stroke="#8ab0c8" stroke-width="1.4" stroke-dasharray="4 3"/>' +
    G(158, 96, 1, -20, '<path d="M0 0 C-6 -8 -28 -24 -38 -18 C-36 -10 -18 -2 0 0 Z M0 0 C6 -8 28 -24 38 -18 C36 -10 18 -2 0 0 Z" fill="' + K.grad('l', ['#e8d0a0', '#b8905a']) + '" stroke="' + INK + '" stroke-width="1.2"/><circle cx="-4" cy="-1" r="4" fill="#8a5a2a" stroke="' + INK + '"/><circle cx="4" cy="-1" r="4" fill="#8a5a2a" stroke="' + INK + '"/>') +
    '<path d="M140 126 A20 8 0 1 0 176 126" fill="none" stroke="#8ab0c8" stroke-width="1.4"/>' + arr(172, 129, 178, 125, '#8ab0c8', 1.4) +
    T(16, 16, 'Szél', { w: 700, a: 'start' }) +
    /* állatok */
    '<path d="M200 150 C240 112 300 108 330 120 C360 132 380 140 400 150 Z" fill="' + K.grad('l', ['#c9864a', '#8a5a2a']) + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M200 150 C240 112 300 108 330 120 C360 132 380 140 400 150 Z" fill="' + K.pat('fur', '#4a2a10', { op: 0.6 }) + '"/>' +
    G(300, 116, 1, 0, '<circle r="11" fill="' + K.ball('#9a7a3a') + '" stroke="' + INK + '" stroke-width="1.3"/>' + (function () { var h = '', i, a; for (i = 0; i < 16; i++) { a = i * Math.PI / 8; h += '<path d="M' + f1(Math.cos(a) * 10) + ' ' + f1(Math.sin(a) * 10) + ' L' + f1(Math.cos(a) * 17) + ' ' + f1(Math.sin(a) * 17) + ' l' + f1(-Math.sin(a) * 3) + ' ' + f1(Math.cos(a) * 3) + '" fill="none" stroke="#6a4a1a" stroke-width="1.3"/>'; } return h; })()) +
    G(350, 58, 1, 0, '<ellipse cx="0" cy="0" rx="18" ry="11" fill="' + K.ball('#4a6aa8') + '" stroke="' + INK + '" stroke-width="1.3"/><circle cx="16" cy="-8" r="8" fill="' + K.ball('#4a6aa8') + '" stroke="' + INK + '" stroke-width="1.3"/><path d="M23 -8 L31 -6 L23 -4 Z" fill="#f2a01e" stroke="' + INK + '"/><circle cx="18" cy="-10" r="1.6" fill="#111"/><path d="M-16 -2 L-30 -8 L-28 4 Z" fill="#3a5a98" stroke="' + INK + '"/><circle cx="34" cy="-2" r="4" fill="#c8202a" stroke="' + INK + '"/>') +
    T(216, 16, 'Állatok', { w: 700, a: 'start' }) +
    /* víz */
    '<path d="M0 230 C40 224 80 234 140 228 L140 300 L0 300 Z" fill="' + K.grad('l', ['#6fb0e6', '#2f6fae']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M140 228 C160 220 180 224 200 222 L200 300 L140 300 Z" fill="' + K.grad('l', ['#efd59a', '#d9b46a']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    stem('M180 224 C178 200 172 186 176 168', 4, '#8a6a3a') + '<path d="M176 168 C160 160 150 166 146 176 M176 168 C190 158 200 162 200 170 M176 168 C168 154 156 152 150 156" fill="none" stroke="#4f8a3a" stroke-width="4" stroke-linecap="round"/>' +
    '<ellipse cx="70" cy="228" rx="18" ry="14" fill="' + K.ball('#8a5a2a', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.4"/><ellipse cx="70" cy="228" rx="18" ry="14" fill="' + K.pat('hatch', '#4a2a10', { op: 0.4 }) + '"/>' +
    '<path d="M44 236 q6 -3 12 0 M84 236 q6 -3 12 0" fill="none" stroke="#fff" stroke-width="1.2"/>' +
    T(16, 168, 'Víz', { w: 700, a: 'start' }) +
    /* kilövés */
    stem('M300 300 C300 270 296 240 300 210', 3, '#7aa84a') +
    G(300, 200, 1, 0, '<path d="M0 10 C-4 0 -14 -10 -24 -8 M0 10 C4 0 14 -10 22 -12 M0 10 C-2 -4 -2 -14 2 -22 M0 10 C6 4 18 0 26 2" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M0 10 C-4 0 -14 -10 -24 -8 M0 10 C4 0 14 -10 22 -12 M0 10 C-2 -4 -2 -14 2 -22 M0 10 C6 4 18 0 26 2" fill="none" stroke="#9ad06a" stroke-width="3" stroke-linecap="round"/>') +
    [[262, 172], [250, 196], [336, 168], [348, 196], [302, 160]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.4" fill="#6a4a2a" stroke="' + INK + '" stroke-width=".8"/>'; }).join('') +
    '<path d="M276 186 L266 178 M324 184 L332 176 M300 176 L302 168 M276 196 L258 196 M326 198 L342 198" stroke="#8a7a5a" stroke-width="1.2" stroke-dasharray="2 2"/>' +
    T(216, 168, 'Kilövés', { w: 700, a: 'start' }) +
    '<line x1="200" y1="0" x2="200" y2="300" stroke="' + INK + '" stroke-width="1.6"/><line x1="0" y1="150" x2="400" y2="150" stroke="' + INK + '" stroke-width="1.6"/>' +
    L(44, 74, 20, 120, 'pitypang:\nejtőernyő', 'start') +
    L(150, 92, 140, 40, 'juhar: pörgő\nszárnyas termés', 'middle') +
    L(304, 110, 262, 66, 'bojtorján:\nhorgas termés\nakad a szőrbe', 'middle') +
    L(384, 56, 384, 100, 'madár:\nmegeszi a\nbogyót', 'end') +
    L(70, 216, 70, 196, 'kókuszdió: úszik', 'middle') +
    L(318, 200, 380, 250, 'nebáncsvirág:\nérintésre\nszétpattan', 'end'),
    'A magok terjedése négy módon: szél (pitypang, juhar), állatok (bojtorján, madár), víz (kókuszdió), kilövés (nebáncsvirág)');

  /* ---------- 9. A mag belseje és a csírázás ---------- */
  var BEAN = 'M30 70 C30 30 80 20 120 34 C150 44 160 70 150 98 C142 122 116 130 96 118 C86 112 80 112 70 118 C50 128 30 110 30 70 Z';
  var p9 = K.svg(paper('#f6f2e4') +
    P(BEAN, K.grad('l', ['#b8643a', '#7a3a1e']), 2) +
    P('M40 72 C40 40 82 32 116 44 C140 52 148 72 140 94 C134 112 114 118 98 110 C88 104 78 106 68 112 C52 120 40 104 40 72 Z', K.grad('r', ['#fff6dc', '#f2dca8', '#e2c288'], { cx: 0.45, cy: 0.4 }), 1.4) +
    P('M84 108 C80 96 82 86 90 82 C96 80 100 86 98 94 C96 100 92 104 84 108 Z', '#e8d090', 1.3) +
    P('M90 82 C86 72 88 62 94 58 C98 62 98 70 94 78 Z', '#a8c86a', 1.2) + P('M92 76 C96 66 104 62 108 64 C106 72 100 76 92 78 Z', '#a8c86a', 1.2) +
    '<ellipse cx="80" cy="115" rx="8" ry="3.5" fill="#f2e2c4" stroke="' + INK + '" stroke-width="1"/>' +
    '<rect x="180" y="150" width="220" height="150" fill="' + SOIL() + '"/><rect x="180" y="150" width="220" height="150" fill="' + K.pat('sand', '#2a1a0a', { op: 0.4 }) + '"/><line x1="180" y1="150" x2="400" y2="150" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<rect x="180" y="0" width="220" height="150" fill="' + K.grad('l', ['#d6eef9', '#f2f9ee']) + '" opacity=".8"/>' +
    /* A: gyökér */
    '<ellipse cx="220" cy="196" rx="12" ry="8" fill="' + K.grad('l', ['#b8643a', '#7a3a1e']) + '" stroke="' + INK + '" stroke-width="1.3"/>' + root('M224 202 C226 220 222 236 224 256', 2.4) +
    /* B: kampós szár */
    '<ellipse cx="288" cy="176" rx="12" ry="8" fill="' + K.grad('l', ['#e8d090', '#c8a86a']) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    stem('M290 184 C292 200 288 212 284 216', 3, '#b8d48a') + stem('M288 168 C288 156 282 146 274 150', 3, '#b8d48a') +
    root('M286 214 C288 236 284 256 286 280', 2.4) + root('M286 232 C276 240 270 250 266 262', 1.4) + root('M287 240 C296 248 300 258 302 268', 1.4) +
    /* C: magonc */
    stem('M356 150 C356 120 354 96 356 70', 3.4, '#8cc05a') +
    P('M356 104 C344 96 330 98 326 108 C336 114 348 112 356 104 Z', '#d8c070', 1.2) + P('M356 104 C368 96 382 98 386 108 C376 114 364 112 356 104 Z', '#d8c070', 1.2) +
    leaf(356, 70, 330, 48, 9, '#6aa84f') + leaf(356, 70, 382, 46, 9, '#6aa84f') +
    root('M356 150 C358 180 354 210 356 250', 3) + root('M356 170 C344 182 336 196 332 214', 1.6) + root('M357 176 C368 188 374 202 378 218', 1.6) + root('M356 200 C346 210 342 222 340 236', 1.2) +
    T(220, 290, '1.', { w: 700 }) + T(288, 296, '2.', { w: 700 }) + T(356, 292, '3.', { w: 700 }) +
    L(150, 80, 166, 40, 'maghéj', 'middle') +
    L(56, 66, 20, 160, 'sziklevél: tápanyag-\nraktár a csírának', 'start') +
    L(98, 64, 116, 26, 'rügyecske', 'middle') +
    L(88, 98, 140, 150, 'gyököcske', 'start') +
    L(76, 116, 60, 196, 'köldök', 'middle') +
    L(224, 246, 200, 112, 'először a\ngyökér nő', 'middle') +
    L(278, 150, 280, 80, 'kampós szár\náttöri a földet', 'middle') +
    L(384, 106, 396, 140, 'sziklevelek', 'end') +
    L(380, 48, 392, 26, 'lomblevelek', 'end'),
    'A babmag belseje (maghéj, sziklevél, rügyecske, gyököcske, köldök) és a csírázás három lépése');

  /* ---------- 10. A fa évgyűrűi ---------- */
  var RC = 128, RY = 150, RR = [6, 12, 19, 27, 34, 38, 41, 44, 51, 59, 67, 75, 84, 93, 101, 108];
  function wob(r, i) { var pts = [], a, n = 36; for (a = 0; a < n; a++) { var t = a / n * Math.PI * 2, rr = r * (1 + 0.035 * Math.sin(3 * t + i) + 0.02 * Math.cos(5 * t + i * 0.7)); pts.push(f1(RC + rr * Math.cos(t)) + ',' + f1(RY + rr * Math.sin(t) * 0.97)); } return pts.join(' '); }
  var ringsH = '';
  RR.slice().reverse().forEach(function (r, i) {
    var heart = r <= 59;
    ringsH += '<polygon points="' + wob(r, i) + '" fill="' + (heart ? (i % 2 ? '#c8945a' : '#d4a46a') : (i % 2 ? '#f0d6a2' : '#f6e0b2')) + '" stroke="' + (heart ? '#7a4a22' : '#a8783a') + '" stroke-width="' + (r > 36 && r < 46 ? 1.2 : 2.2) + '"/>';
  });
  var rays = '';
  for (k = 0; k < 18; k++) { var t = k / 18 * Math.PI * 2; rays += '<path d="M' + f1(RC + 8 * Math.cos(t)) + ' ' + f1(RY + 8 * Math.sin(t)) + ' L' + f1(RC + 108 * Math.cos(t)) + ' ' + f1(RY + 108 * Math.sin(t)) + '" stroke="#a8783a" stroke-width=".6" opacity=".45"/>'; }
  var p10 = K.svg(paper('#f3efe4') +
    K.shadow(128, 282, 120, 8) +
    '<polygon points="' + wob(128, 9) + '" fill="' + K.grad('l', ['#7a5232', '#4a2e18']) + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<polygon points="' + wob(128, 9) + '" fill="' + K.pat('wood', '#2a1a0a', { op: 0.5, r: 90 }) + '"/>' +
    '<polygon points="' + wob(116, 3) + '" fill="#e8b878" stroke="#8a5a2a" stroke-width="1"/>' +
    '<polygon points="' + wob(112, 4) + '" fill="#9ac06a" stroke="#4a7a2a" stroke-width="1.2"/>' +
    ringsH + rays + '<circle cx="' + RC + '" cy="' + RY + '" r="3" fill="#5a3a1a"/>' +
    L(250, 112, 280, 22, 'kéreg', 'start') +
    L(241, 140, 280, 50, 'háncs: cukrot visz', 'start') +
    L(239, 150, 280, 82, 'kambium: itt nő\na fa vastagságban', 'start') +
    L(218, 170, 280, 122, 'szijács: itt száll\nfel a víz', 'start') +
    L(176, 182, 280, 162, 'geszt: régi,\nkemény fa', 'start') +
    L(168, 140, 280, 198, 'keskeny gyűrűk:\nszáraz évek', 'start') +
    L(128, 150, 280, 232, 'bél (középen)', 'start') +
    L(90, 222, 280, 268, 'egy évgyűrű = 1 év\n(világos + sötét)', 'start'),
    'Egy fatörzs keresztmetszete: kéreg, háncs, kambium, szijács, geszt, bél és az évgyűrűk; a keskeny gyűrűk száraz éveket jelentenek');

  /* ---------- 11. Hogyan jut fel a víz? ---------- */
  var p11 = K.svg(K.sky('#cfe8f7', '#f2f9ee', [400, 250]) + K.sun(350, 40, 18) +
    '<rect x="0" y="250" width="400" height="50" fill="' + K.grad('l', ['#c09a6a', '#9a7a52']) + '"/><line x1="0" y1="250" x2="400" y2="250" stroke="' + INK + '" stroke-width="1.6"/>' +
    root('M196 250 C180 264 160 272 136 286', 4) + root('M204 250 C220 264 240 272 266 286', 4) + root('M200 252 C200 270 198 284 200 298', 4) + root('M170 268 C160 278 150 286 140 296', 2) + root('M232 268 C244 278 252 286 262 296', 2) +
    P('M188 252 L192 110 L208 110 L212 252 Z', K.grad('l', ['#a8743a', '#6a4422'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6) +
    '<path d="M188 252 L192 110 L208 110 L212 252 Z" fill="' + K.pat('wood', '#3a2010', { op: 0.4, r: 90 }) + '"/>' +
    [[200, 30, 46, 40], [200, 64, 72, 34], [200, 100, 90, 34], [200, 136, 104, 32], [200, 172, 112, 30]].map(function (c) { return P('M' + (c[0] - c[2]) + ' ' + (c[1] + c[3]) + ' L' + c[0] + ' ' + (c[1] - 6) + ' L' + (c[0] + c[2]) + ' ' + (c[1] + c[3]) + ' Z', K.grad('l', ['#5f9a58', '#2f6b3a'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6); }).join('') +
    arr(200, 240, 200, 120, '#3f8fd8', 4) + arr(180, 278, 194, 252, '#3f8fd8', 3) + arr(224, 278, 206, 252, '#3f8fd8', 3) +
    '<path d="M250 140 c6 -8 0 -14 6 -22 M270 104 c6 -8 0 -14 6 -22 M140 150 c6 -8 0 -14 6 -22 M240 70 c6 -8 0 -14 6 -22" fill="none" stroke="#7fc8f0" stroke-width="2.2" stroke-linecap="round"/>' +
    '<circle cx="320" cy="210" r="30" fill="#f6fbee" stroke="' + INK + '" stroke-width="1.6"/>' +
    P('M306 212 C302 200 312 194 318 200 C320 204 320 214 318 220 C312 226 304 222 306 212 Z', '#b8e08a', 1.2) + P('M334 212 C338 200 328 194 322 200 C320 204 320 214 322 220 C328 226 336 222 334 212 Z', '#b8e08a', 1.2) +
    '<path d="M320 196 c4 -6 -2 -10 2 -16" fill="none" stroke="#3f8fd8" stroke-width="1.6"/>' +
    '<path d="M262 150 L296 192" stroke="' + INK + '" stroke-dasharray="3 3"/>' +
    L(240, 276, 280, 270, 'a gyökér felveszi\na vizet', 'start') +
    L(200, 200, 120, 220, 'a farész vékony\ncsövei', 'end') +
    L(258, 126, 300, 106, 'a levelek\npárologtatnak', 'start') +
    L(320, 182, 370, 152, 'gázcsere-\nnyílás', 'middle') +
    L(156, 140, 112, 100, 'a párolgás felfelé\nhúzza a vizet', 'end'),
    'Egy fenyő: a gyökér felveszi a vizet, a farész csövein felfelé száll, a levelek gázcserenyílásain elpárolog');

  /* ---------- 12. Rafflesia ---------- */
  var petals = '', pi2;
  for (pi2 = 0; pi2 < 5; pi2++) {
    petals += '<g transform="rotate(' + (pi2 * 72) + ')"><path d="M-30 -30 C-40 -70 40 -70 30 -30 Z" fill="' + K.grad('l', ['#c8402a', '#8a2018']) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
      [[-14, -46], [0, -54], [14, -46], [-6, -38], [8, -38], [-20, -36], [20, -36]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.2" fill="#f6e6d0" stroke="#8a2018" stroke-width=".6"/>'; }).join('') + '</g>';
  }
  var p12 = K.svg(K.sky('#d8eedc', '#f2f6e6') +
    K.ground(230, { c: '#8a6a3a', pat: 'sand' }) +
    G(180, 210, 1, 0, '<ellipse cx="0" cy="22" rx="80" ry="10" fill="#000" opacity=".15"/><g transform="scale(1 .62)">' + petals + '<circle r="32" fill="' + K.grad('r', ['#5a1810', '#a8301e']) + '" stroke="' + INK + '" stroke-width="1.6"/><circle r="20" fill="#3a0a08" stroke="' + INK + '"/></g>') +
    K.human(320, 268, 130, { c: '#4a7cc9', p: '#3d4a66' }) +
    L(230, 210, 260, 120, 'óriás virág:\nkb. 1 m átmérő', 'middle') +
    L(326, 150, 370, 120, 'gyerek:\nkb. 1,3 m', 'middle') +
    T(200, 294, 'Rafflesia – a világ egyik legnagyobb virága', { s: 11.5, w: 700 }),
    'A Rafflesia óriás virága egy gyerek mellett: kb. 1 méter átmérőjű');

  S.addFuzet({
    id: 'novenyek',
    order: 12,
    title: 'Növények titkai',
    icon: '🌱',
    color: '#2e7d4f',
    blurb: 'Hogyan eszik a növény? Mi van egy virágban? Hogyan utaznak a magok, és mit árulnak el az évgyűrűk?',
    cover: cover,
    links: [
      { href: '#/felfedezo/level', label: '🍃 A levél és a fotoszintézis – modell' },
      { href: '#/felfedezo/sejt', label: '🔬 A sejt – modell' },
      { href: '#/lecke/bio-alap/novenyek', label: '🌿 Növények – biológia alapok' },
      { href: '#/lecke/termeszet/novenyek', label: '🌻 Növények – természetismeret' },
      { href: '#/fuzetek/rovarok', label: '🐞 Füzet: Rovarok világa' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Mire van szüksége egy növénynek?',
        text: [
          'Egy növény nem eszik úgy, mint mi: a táplálékát **saját maga készíti**. Ehhez **napfény**, **víz** és a levegőben lévő **szén-dioxid** kell.',
          'A gyökér a vízzel együtt **ásványi anyagokat** is felvesz a talajból – ezek olyanok, mint nekünk a vitaminok. És persze kell a megfelelő **meleg** is: a legtöbb növény fagyban nem nő.'
        ],
        art: p1, caption: 'Amit egy növény a növekedéshez használ.',
        tudtad: 'A fiatal napraforgó feje napközben követi a Napot. A kifejlett, virágzó napraforgó már nem forog: többnyire kelet felé néz.'
      },
      {
        type: 'abra', title: 'Milyen részei vannak egy növénynek?',
        art: p2, caption: 'Egy paradicsomtő a részeivel.',
        text: [
          'A **gyökér** rögzíti a növényt, és felveszi a vizet. A **szár** tartja a leveleket, és csövein szállítja a vizet és a táplálékot. A **levélben** készül a táplálék.',
          'A **virágból** lesz a **termés**, benne a **magokkal** – a paradicsom is egy termés!'
        ],
        extra: 'A gyökérszőrök a gyökér felszínét sokszorosára növelik, így sokkal több vizet tud felvenni. Ezek a hajszálvékony nyúlványok egyetlen sejtből állnak.'
      },
      {
        type: 'abra', title: 'A fotoszintézis',
        art: p3, caption: 'A levél „konyhája”: fényből, vízből és szén-dioxidból cukor és oxigén lesz.',
        text: [
          'A levél **zöld színtesteiben** lévő **klorofill** elnyeli a napfényt. Ennek energiájával a növény **vízből** és **szén-dioxidból** **cukrot** készít – ez a táplálék. Közben **oxigén** keletkezik, amit kiereget a levegőbe.',
          'Röviden: **fény + víz + szén-dioxid → cukor + oxigén**. Ezt hívjuk **fotoszintézisnek**.'
        ],
        extra: 'Összegképlet: 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂ (fényenergia hatására). A felszabaduló oxigén a vízmolekulák bontásából származik.'
      },
      {
        type: 'kerdes', title: 'Mi van egy levél belsejében?',
        text: [
          'Ha egy levelet nagyon vékonyra szeletelnénk és mikroszkóp alá tennénk, sok-sok **sejtet** látnánk. Fent sorakoznak az **oszlopos sejtek**, tele zöld színtestekkel: itt történik a legtöbb fotoszintézis.',
          'Lent lazán állnak a **szivacsos sejtek**, köztük levegő van. A levél fonákán apró **gázcserenyílások** vannak: ezeken jut be a szén-dioxid, és távozik az oxigén és a vízpára. Két **zárósejt** nyitja és zárja őket, mint egy ajtót.',
          'A **levélerekben** csövek futnak: az egyikben a víz jön, a másikban a cukor megy tovább. Nézd meg a [[level|levél modelljét]] is!'
        ],
        art: p4, caption: 'A levél keresztmetszete erősen nagyítva.',
        tudtad: 'Egyetlen levél fonákán akár sok ezer gázcserenyílás is lehet – szabad szemmel egyet sem látunk.'
      },
      {
        type: 'kerdes', title: 'Miért zöld a levél, és miért sárgul ősszel?',
        text: [
          'A napfény sokféle színből áll. A **klorofill** a vörös és a kék fényt elnyeli, a **zöldet viszont visszaveri** – ezt látja a szemünk, ezért zöld a levél.',
          'Ősszel a fa felkészül a télre. A klorofill **lebomlik**, és előtűnnek azok a **sárga és narancs** festékek, amelyek egész nyáron is ott voltak a levélben, csak a sok zöld eltakarta őket. Egyes fák levelében ősszel új, **vörös** festék is keletkezik.'
        ],
        art: p5, caption: 'Nyári levél és őszi juharlevél.',
        tudtad: 'A fák lehullajtják a leveleiket, hogy télen ne párologtassanak el túl sok vizet, amikor a fagyott talajból nem tudnak újat felvenni.'
      },
      {
        type: 'abra', title: 'A virág részei',
        art: p6, caption: 'Egy virág hosszmetszete.',
        text: [
          'A színes **sziromlevelek** és az édes **nektár** a beporzó rovarokat csalogatják. A **porzók** portokjában terem a **virágpor**.',
          'A virág közepén áll a **termő**: legfelül a ragadós **bibe**, alatta a **bibeszál**, legalul a **magház**. A magházban vannak a **magkezdemények** – ezekből lesznek majd a magok.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan lesz a virágból termés?',
        text: [
          'Először a virágpornak a **bibére** kell jutnia – ez a **beporzás**. Ebben segítenek a rovarok, a szél, néha a víz.',
          'Ha a megtermékenyítés sikerült, a szirmok lehullanak, a **magház** pedig megduzzad, és **terméssé** alakul. A magkezdeményekből **magok** lesznek.',
          'A cseresznye húsa a magház falából fejlődik, belül pedig ott a kemény csonthéj a maggal.'
        ],
        art: p7, caption: 'A cseresznye útja a virágtól az érett termésig.',
        tudtad: 'Az eper apró „magjai” valójában kis termések – mindegyikben egy-egy mag van.'
      },
      {
        type: 'kerdes', title: 'Hogyan utaznak a magok?',
        text: [
          'A növények nem tudnak járni, ezért a magjaikat küldik útnak, hogy új helyen nőhessenek ki.',
          'A **szél** viszi a pitypang ejtőernyős termését és a juhar pörgő „helikopterét”. Az **állatok** szőrébe akad a bojtorján horgas termése, a madarak pedig megeszik a bogyókat, és a magot máshol hagyják el.',
          'A **víz** is szállít: a kókuszdió akár tengereken át is elúszhat. A **nebáncsvirág** termése pedig érintésre szétpattan, és kilövi a magokat.'
        ],
        art: p8, caption: 'Négy út: szél, állatok, víz, kilövés.',
        tudtad: 'A tépőzárat egy svájci mérnök találta ki az 1940-es években, miután megnézte, hogyan tapad a bojtorján termése a kutyája szőréhez.'
      },
      {
        type: 'kerdes', title: 'Mi van egy mag belsejében?',
        text: [
          'Minden magban egy pici **csíra** alszik: van már benne **gyököcske** és **rügyecske**. Mellette ott a táplálék, a babnál a két vastag **sziklevélben**. Kívül a **maghéj** védi.',
          'Ha a mag vizet, levegőt és meleget kap, **csírázni** kezd: először a gyökér bújik ki és lefelé nő, aztán a szár felfelé tör, és a fény felé fordul.',
          'Amikor kibontakoznak az első zöld levelek, a kis növény már maga készíti a táplálékát.'
        ],
        art: p9, caption: 'A babmag belseje és a csírázás három lépése.',
        tudtad: 'Próbáld ki! Tegyél egy babszemet nedves vattára egy befőttesüvegbe, és figyeld napról napra, hogyan csírázik.'
      },
      {
        type: 'abra', title: 'Mit árulnak el az évgyűrűk?',
        art: p10, caption: 'Egy fatörzs keresztmetszete.',
        text: [
          'A fa a kéreg alatti vékony **kambiumban** nő vastagságban. Tavasszal gyorsan nő, és **világos**, laza fát készít; nyár végén lassabban, és **sötétebb**, tömörebb fát. Egy világos és egy sötét sáv együtt egy **évgyűrű** – egy év.',
          'Ha megszámolod az évgyűrűket, megtudod, **hány éves** volt a fa. A **széles** gyűrű jó, csapadékos évet, a **keskeny** gyűrű száraz, nehéz évet jelent.'
        ],
        extra: 'Az évgyűrűk alapján történő kormeghatározás a dendrokronológia. Sok fa gyűrűmintázatát egymáshoz illesztve több ezer évre visszamenőleg évre pontosan keltezhetők például régi gerendák. A trópusi fáknál a gyűrűk nem mindig évente képződnek.'
      },
      {
        type: 'kerdes', title: 'Hogyan jut fel a víz a fa tetejére?',
        text: [
          'Egy fának nincs szivattyúja, mégis több tíz méter magasra juttatja a vizet! A **gyökérszőrök** felveszik a vizet, ami a törzs **farészének** vékony csöveiben száll felfelé.',
          'A levelek gázcserenyílásain állandóan párolog a víz. A víz részecskéi „kapaszkodnak” egymásba, így a párolgás **felfelé húzza** a vízoszlopot, mintha szívószállal szívnánk.'
        ],
        art: p11, caption: 'A víz útja a gyökértől a levélig.',
        tudtad: 'Egy nagy fa egy forró nyári napon több száz liter vizet is elpárologtathat.'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🌺', t: 'A **Rafflesia** virága kb. **1 méter** széles, és akár 11 kg-ot is nyomhat. Nincs levele, és dögszagot áraszt, hogy legyeket csalogasson.' },
          { icon: '🌲', t: 'A világ legmagasabb ismert fája egy kaliforniai mamutfenyő, a **Hyperion**: kb. **116 méter** magas.' },
          { icon: '⏳', t: 'Az egyik legöregebb ismert fa, a **Matuzsálem** nevű szálkásfenyő több mint **4800** éves.' },
          { icon: '🎋', t: 'Egyes bambuszfajok egyetlen nap alatt akár kb. **90 cm-t** is nőhetnek!' }
        ],
        art: p12
      }
    ],
    quiz: [
      { q: 'Milyen gázt vesz fel a levegőből a növény a fotoszintézishez?', options: ['Oxigént', 'Szén-dioxidot', 'Nitrogént', 'Vízgőzt és oxigént'], answer: 1, explain: 'A növény szén-dioxidot vesz fel, és oxigént ad le.' },
      { q: 'A virág melyik részében terem a virágpor?', options: ['A bibében', 'A porzó portokjában', 'A csészelevelek tövében', 'A magházban'], answer: 1, explain: 'A virágpor a porzók portokjában terem; a bibére kell jutnia.' },
      { q: 'Melyik növény termését viszi a szél apró „ejtőernyőkön”?', options: ['A bojtorjánét', 'A pitypangét', 'A kókuszpálmáét', 'A cseresznyéét'], answer: 1, explain: 'A pitypang termésén finom szőrökből álló ernyő van, ezt viszi a szél.' },
      { q: 'Hogyan lehet megtudni egy kivágott fa életkorát?', options: ['Megmérjük a magasságát', 'Megszámoljuk az évgyűrűit', 'Megmérjük a törzse vastagságát', 'Megnézzük a kérge színét'], answer: 1, explain: 'Minden évben egy évgyűrű képződik, ezért ezek számából tudjuk meg a fa korát.' },
      { q: 'Miért látjuk zöldnek a növények leveleit?', options: ['Mert a klorofill a zöld fényt visszaveri', 'Mert a klorofill a zöld fényt teljesen elnyeli', 'Mert a gyökér zöld festéket termel', 'Mert a levél világít'], answer: 0, explain: 'A klorofill a vörös és kék fényt elnyeli, a zöldet visszaveri.' }
    ],
    stickers: {
      read: { name: 'Napraforgó', svg: '<g><path d="M50 60 L50 96" stroke="#4f8a3a" stroke-width="5"/><g transform="translate(50 42)"><ellipse cx="0" cy="-27" rx="7" ry="13" fill="#f6c830" stroke="#2b2b2b" stroke-width="1.5"/><ellipse cx="0" cy="-27" rx="7" ry="13" fill="#f6c830" stroke="#2b2b2b" stroke-width="1.5" transform="rotate(45)"/><ellipse cx="0" cy="-27" rx="7" ry="13" fill="#f6c830" stroke="#2b2b2b" stroke-width="1.5" transform="rotate(90)"/><ellipse cx="0" cy="-27" rx="7" ry="13" fill="#f6c830" stroke="#2b2b2b" stroke-width="1.5" transform="rotate(135)"/><ellipse cx="0" cy="-27" rx="7" ry="13" fill="#f6c830" stroke="#2b2b2b" stroke-width="1.5" transform="rotate(180)"/><ellipse cx="0" cy="-27" rx="7" ry="13" fill="#f6c830" stroke="#2b2b2b" stroke-width="1.5" transform="rotate(225)"/><ellipse cx="0" cy="-27" rx="7" ry="13" fill="#f6c830" stroke="#2b2b2b" stroke-width="1.5" transform="rotate(270)"/><ellipse cx="0" cy="-27" rx="7" ry="13" fill="#f6c830" stroke="#2b2b2b" stroke-width="1.5" transform="rotate(315)"/><circle r="16" fill="#7a4a1e" stroke="#2b2b2b" stroke-width="2"/></g></g>' },
      quiz: { name: 'Évgyűrűk', svg: '<g><circle cx="50" cy="50" r="40" fill="#5a3a1e" stroke="#2b2b2b" stroke-width="2.5"/><circle cx="50" cy="50" r="34" fill="#f2d6a0" stroke="#a8743a" stroke-width="2"/><circle cx="50" cy="50" r="27" fill="#f6e0b2" stroke="#a8743a" stroke-width="2"/><circle cx="50" cy="50" r="20" fill="#d4a46a" stroke="#7a4a22" stroke-width="2"/><circle cx="50" cy="50" r="13" fill="#c8945a" stroke="#7a4a22" stroke-width="2"/><circle cx="50" cy="50" r="6" fill="#d4a46a" stroke="#7a4a22" stroke-width="2"/><circle cx="50" cy="50" r="2" fill="#5a3a1a"/></g>' }
    }
  });
})();
