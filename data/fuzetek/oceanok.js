/* „Miért? Hogyan?” képes füzet – 5. Óceánok és tengerek (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var O = ' stroke="#2b2b2b" stroke-width="1.6"';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function back(c) { return K.grad('l', [mix(c, -0.3), c, mix(c, 0.45)]); } /* sötét hát, világos has */
  function sea(c1, c2) { return '<rect width="400" height="300" fill="' + K.grad('l', [c1, c2]) + '"/>'; }
  function rays(op) { return '<path d="M60 0 L20 300 L70 300 L110 0 Z M180 0 L160 300 L200 300 L220 0 Z M300 0 L310 300 L350 300 L340 0 Z" fill="#ffffff" opacity="' + (op || 0.12) + '"/>'; }
  function bubbles(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="3" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="' + (x + 5) + '" cy="' + (y - 10) + '" r="2.2" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="' + (x + 1) + '" cy="' + (y - 18) + '" r="1.5" fill="none" stroke="#fff" stroke-width="1"/>'; }

  /* hal oldalnézetben (jobbra néz, flip = balra); (x, y) a test közepe, s méret (1 ≈ 36 hosszú) */
  function fish(x, y, s, c, flip, stripes) {
    var d = flip ? -1 : 1, w = (1.4 / s).toFixed(2);
    var B = 'M16 0 C14 -6 6 -9 -2 -9 C-8 -9 -12 -5 -14 -2 L-22 -9 L-20 0 L-22 9 L-14 2 C-12 5 -8 9 -2 9 C6 9 14 6 16 0 Z';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (d * s) + ',' + s + ')" stroke="' + INK + '" stroke-width="' + w + '" stroke-linejoin="round">' +
      '<path d="M-6 -8 C-2 -14 4 -14 8 -8 Z M-4 8 C0 13 4 12 6 8 Z" fill="' + mix(c, -0.15) + '"/>' +
      '<path d="' + B + '" fill="' + back(c) + '"/><path d="' + B + '" fill="' + K.pat('scales', mix(c, -0.5), { s: 0.35, op: 0.35 }) + '" stroke="none"/>' +
      (stripes ? '<path d="M6 -8 C3 -3 3 3 6 8 M-4 -9 C-7 -3 -7 3 -4 9" fill="none" stroke="#fff" stroke-width="' + (3 / s).toFixed(1) + '"/><path d="M6 -8 C3 -3 3 3 6 8 M-4 -9 C-7 -3 -7 3 -4 9" fill="none" stroke="' + INK + '" stroke-width="' + (0.6 / s).toFixed(2) + '"/>' : '') +
      '<path d="M8 -5 C6 -2 6 2 8 5" fill="none" stroke-width="' + (0.8 / s).toFixed(2) + '"/><path d="M2 2 l-5 3" stroke-width="' + (0.8 / s).toFixed(2) + '"/>' +
      '<circle cx="10.5" cy="-2.5" r="2.2" fill="#fff" stroke-width="' + (0.6 / s).toFixed(2) + '"/><circle cx="11" cy="-2.5" r="1.2" fill="#1d1d1d" stroke="none"/></g>';
  }
  /* bálna oldalnézetben (jobbra néz a farok, balra a fej); 1 ≈ 360 hosszú */
  var WHALE = 'M20 150 C40 122 90 110 150 112 C250 115 300 135 330 150 C345 120 362 108 372 108 C364 130 364 150 378 178 C356 168 342 164 330 160 C300 185 200 190 140 190 C70 190 30 176 20 150 Z';
  function whale(tr, c) {
    return '<g transform="' + tr + '">' +
      P('M270 128 L282 114 L292 132 Z', mix(c, -0.1), 1.6) +
      P(WHALE, back(c), 1.8) + '<path d="' + WHALE + '" fill="' + K.pat('dots', '#ffffff', { op: 0.13, s: 1.6 }) + '"/>' +
      '<path d="M26 158 C70 184 140 190 210 186 C150 192 70 188 26 158 Z" fill="#dfe8ef" opacity=".8"/>' +
      [0, 1, 2, 3, 4, 5].map(function (i) { return '<path d="M' + (34 + i * 2) + ' ' + (160 + i * 3) + ' C80 ' + (174 + i * 3) + ' 140 ' + (180 + i * 2) + ' ' + (190 - i * 6) + ' ' + (182 + i * 1.5) + '" fill="none" stroke="#4a6680" stroke-width="1"/>'; }).join('') +
      '<path d="M22 152 C34 150 50 150 62 152" fill="none" stroke="' + INK + '" stroke-width="1.6"/>' +
      '<circle cx="70" cy="140" r="3" fill="#1d1d1d"/><ellipse cx="88" cy="114" rx="5" ry="2.5" fill="#2b2b2b"/>' +
      P('M118 182 C130 206 120 226 104 230 C110 214 108 198 98 186 Z', mix(c, -0.12), 1.6) + '</g>';
  }
  function coralBranch(x, y, s, c) {
    var d = 'M0 0 L0 -40 M0 -18 L-16 -42 M0 -28 L18 -52 M-16 -42 L-20 -58 M18 -52 L24 -66 M-8 -30 L-24 -36';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="' + d + '" stroke="' + INK + '" stroke-width="' + (11 / s * s) + '" stroke-linecap="round" fill="none"/><path d="' + d + '" stroke="' + c + '" stroke-width="8" stroke-linecap="round" fill="none"/><path d="' + d + '" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".35" transform="translate(-1.5 -1)"/></g>';
  }
  function brainCoral(cx, cy, rx, ry) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + K.ball('#d9a441', { k: 0.3 }) + '"' + O + '/>' +
      '<path d="M' + (cx - rx * 0.75) + ' ' + (cy - 2) + ' q8 -10 16 0 t16 0 t16 0 t16 0 M' + (cx - rx * 0.6) + ' ' + (cy + 8) + ' q8 -8 14 0 t14 0 t14 0 t14 0 M' + (cx - rx * 0.5) + ' ' + (cy - 11) + ' q8 -8 14 0 t14 0 t14 0" fill="none" stroke="#8a6420" stroke-width="1.6"/>';
  }
  function seaweed(x, y, h, c) { return '<path d="M' + x + ' ' + y + ' C' + (x - 10) + ' ' + (y - h * 0.3) + ' ' + (x + 10) + ' ' + (y - h * 0.6) + ' ' + (x - 2) + ' ' + (y - h) + ' C' + (x + 14) + ' ' + (y - h * 0.6) + ' ' + (x - 2) + ' ' + (y - h * 0.3) + ' ' + (x + 8) + ' ' + y + ' Z" fill="' + K.grad('l', [mix(c, 0.2), mix(c, -0.2)], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="' + INK + '" stroke-width="1.2"/>'; }

  /* ---------- Borító ---------- */
  var cover = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', ['#cfeaf7', '#9fd2ee']) + '"/>' +
    '<rect x="0" y="60" width="400" height="240" fill="' + K.grad('l', ['#6bbbe2', '#2f86bd', '#1a5786']) + '"/>' + rays(0.13) +
    '<path d="M0 60 Q25 50 50 60 T100 60 T150 60 T200 60 T250 60 T300 60 T350 60 T400 60" fill="none"' + O + '/>' +
    K.sun(350, 28, 14) +
    whale('translate(52 18) scale(0.68)', '#5c7894') + bubbles(294, 80) +
    '<path d="M0 278 C60 268 120 284 200 276 S340 266 400 280 L400 300 L0 300 Z" fill="' + K.grad('l', ['#e9d6a6', '#c9ae74']) + '"' + O + '/>' +
    coralBranch(30, 290, 1, '#e8735a') + brainCoral(110, 284, 34, 18) + seaweed(330, 296, 60, '#8a5cc9') + seaweed(352, 296, 46, '#a564c9') + seaweed(372, 296, 40, '#5aa86a') +
    fish(220, 210, 1.2, '#ff9f1c', false, true) + fish(255, 228, 0.9, '#ffd166') + fish(300, 196, 1, '#ef476f', true),
    'Borító: bálna, halak és korallok a tengerben');

  /* ---------- 1. Kék bolygó ---------- */
  var p1 = K.svg(K.sky('#fdf8ec', '#eef5fa') +
    '<circle cx="105" cy="150" r="96" fill="#9fd0f0" opacity=".35"/>' +
    '<circle cx="105" cy="150" r="88" fill="' + K.ball('#2f7fc4', { k: 0.4 }) + '"' + O + '/>' +
    '<path d="M60 90 Q85 70 110 85 Q120 110 95 120 Q80 140 62 125 Q50 108 60 90 Z" fill="' + K.body('#7cbf5a') + '"' + O + '/>' +
    '<path d="M125 150 Q150 135 165 155 Q170 185 150 205 Q132 210 128 185 Q118 168 125 150 Z" fill="' + K.body('#7cbf5a') + '"' + O + '/>' +
    '<path d="M70 190 Q85 182 95 195 Q90 210 75 208 Z" fill="' + K.body('#a7c76a') + '"' + O + '/>' +
    '<path d="M88 66 Q105 62 122 66 Q105 72 88 66 Z" fill="#fff"/><path d="M40 140 C60 132 70 150 92 140 M130 110 C150 104 160 118 180 112" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
    '<circle cx="105" cy="150" r="88" fill="' + K.grad('l', [[0, '#000', 0], [0.6, '#000', 0], [1, '#000', 0.35]], { x1: 0, y1: 0, x2: 1, y2: 0.7 }) + '"/>' +
    L(80, 150, 60, 268, 'víz: kb. 71%', 'middle') +
    L(150, 175, 180, 268, 'szárazföld: kb. 29%', 'middle') +
    T(300, 40, 'A legnagyobb óceánok', { s: 14, a: 'middle', w: 700, c: '#1d1d1d' }) +
    [[58, 170, '#1f6fa8', 'Csendes-óceán'], [88, 86, '#3d8fd1', 'Atlanti-óceán'], [118, 71, '#5aa9d6', 'Indiai-óceán'], [148, 23, '#8cc6e6', 'Déli-óceán'], [178, 15, '#bfe3f5', 'Északi-sarki-óceán']].map(function (b, i) {
      return '<rect x="215" y="' + b[0] + '" width="' + b[1] + '" height="20" rx="3" fill="' + K.grad('l', [mix(b[2], 0.2), mix(b[2], -0.15)]) + '"' + O + '/><rect x="215" y="' + b[0] + '" width="' + b[1] + '" height="20" rx="3" fill="' + K.pat('waves', '#ffffff', { op: 0.35, s: 0.6 }) + '"/>' +
        T(i ? 220 + b[1] : 220, b[0] + 15, b[3], i ? { s: 12, c: '#1d1d1d', a: 'start' } : { s: 12, w: 700, c: '#1d1d1d', a: 'start' });
    }).join('') +
    T(300, 225, 'A csík hossza a terület', { s: 11, a: 'middle', c: '#444' }) + T(300, 239, 'nagyságát mutatja.', { s: 11, a: 'middle', c: '#444' }),
    'A Föld felszínének kb. 71%-a víz; az öt óceán nagyság szerint');

  /* ---------- 2. Miért sós? ---------- */
  var p2 = K.svg(K.sky('#cfe8f7', '#f2f8fb') +
    K.sun(360, 40, 16) +
    '<polygon points="0,230 70,90 140,230" fill="' + K.grad('l', ['#b3a38c', '#7d6c58'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/><polygon points="0,230 70,90 140,230" fill="' + K.pat('stones', '#5a4a38', { s: 0.6, op: 0.35 }) + '"/>' +
    '<path d="M60 110 L70 90 L80 110 L74 106 L70 112 L66 106 Z" fill="#fff" stroke="' + INK + '" stroke-width="1"/>' +
    '<polygon points="60,230 120,130 190,230" fill="' + K.grad('l', ['#cdbda0', '#9c8a6e'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/><polygon points="60,230 120,130 190,230" fill="' + K.pat('stones', '#6a5a44', { s: 0.6, op: 0.3 }) + '"/>' +
    K.tree(170, 232, 0.5) + K.tree(20, 232, 0.45, 'fenyo') +
    '<rect x="230" y="235" width="170" height="65" fill="' + K.grad('l', ['#4f9fd8', '#1f5f9a']) + '"' + O + '/><rect x="230" y="235" width="170" height="65" fill="' + K.pat('waves', '#ffffff', { op: 0.4 }) + '"/>' +
    '<rect x="0" y="230" width="230" height="70" fill="' + K.grad('l', ['#d9c49a', '#b59c6e']) + '"' + O + '/><rect x="0" y="230" width="230" height="70" fill="' + K.pat('sand', '#6a5434', { op: 0.5 }) + '"/>' +
    '<path d="M110 190 Q150 205 170 225 Q200 248 240 250" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><path d="M110 190 Q150 205 170 225 Q200 248 240 250" fill="none" stroke="#3d8fd1" stroke-width="6.5" stroke-linecap="round"/>' +
    K.cloud(118, 56, 0.9, '#e6ecf2') +
    '<path d="M90 62 l-6 16 M110 62 l-6 16 M130 60 l-6 16 M100 70 l-4 10 M120 70 l-4 10" stroke="#3d8fd1" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M255 225 L255 160 M247 170 L255 158 L263 170" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M285 225 L285 150 M277 160 L285 148 L293 160" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M255 200 q4 -6 0 -12 q-4 -6 0 -12 M285 200 q4 -6 0 -12 q-4 -6 0 -12" fill="none" stroke="#8fc3e8" stroke-width="1.5"/>' +
    [[268, 270], [300, 282], [340, 266], [372, 284], [150, 208], [196, 238]].map(function (p) { return '<rect x="' + (p[0] - 2.5) + '" y="' + (p[1] - 2.5) + '" width="5" height="5" fill="#ffffff" stroke="' + INK + '" stroke-width="1" transform="rotate(20 ' + p[0] + ' ' + p[1] + ')"/>'; }).join('') +
    L(104, 76, 30, 70, 'eső', 'end') +
    L(68, 160, 60, 238, 'a kőzetekből\nsó oldódik ki', 'middle') +
    L(196, 238, 175, 262, 'a folyó elviszi\na sót a tengerbe', 'middle') +
    L(270, 165, 240, 118, 'párolgás: csak a víz\nszáll fel, a só nem', 'end') +
    L(345, 262, 345, 215, 'a só a tengerben\nmarad és gyűlik', 'middle'),
    'Hogyan kerül só a tengerbe: eső, kőzetek, folyó, párolgás');

  /* ---------- 3. A tenger emeletei ---------- */
  function zone(y, h, c1, c2) { return '<rect x="20" y="' + y + '" width="230" height="' + h + '" fill="' + K.grad('l', [c1, c2]) + '"' + O + '/>'; }
  var SPERM = 'M140 150 C140 134 160 130 190 132 C210 134 226 138 236 140 L246 130 L246 160 L236 152 C224 158 200 164 176 164 C156 164 140 162 140 150 Z';
  var p3 = K.svg(
    zone(20, 50, '#a8def5', '#6fc0e8') + zone(70, 50, '#4f9fd0', '#3a84bb') + zone(120, 65, '#2a6799', '#1f5583') + zone(185, 55, '#1d4870', '#163a5c') + zone(240, 50, '#13304d', '#0c2238') +
    '<path d="M20 20 L60 20 L30 70 Z M120 20 L160 20 L120 70 Z" fill="#fff" opacity=".18"/>' +
    '<path d="M20 290 L70 290 L95 250 L130 290 L250 290" fill="' + K.grad('l', ['#7a6a58', '#4a3a2a']) + '"' + O + '/>' +
    fish(70, 40, 1, '#ff9f1c', false, true) + fish(130, 52, 0.8, '#ffd166', true) +
    '<g transform="translate(200 45)"><path d="M-22 0 C-20 -10 10 -12 18 -4 L22 -2 C24 0 24 4 20 6 L18 4 C10 10 -20 10 -22 0 Z" fill="' + back('#6fa36a') + '"' + O + '/><path d="M-22 0 L-30 -8 L-28 0 L-30 8 Z" fill="#6fa36a"' + O + '/><circle cx="14" cy="-2" r="1.4" fill="#1d1d1d"/></g>' +
    '<path d="M58 88 Q75 72 92 88 L92 92 L58 92 Z" fill="' + K.grad('l', ['#fbe3f2', '#e8aed2']) + '"' + O + '/><path d="M64 92 Q60 106 66 114 M72 92 Q72 110 70 118 M80 92 Q84 106 80 116 M88 92 Q92 104 88 112" fill="none" stroke="#e8aed2" stroke-width="1.8"/>' +
    P(SPERM, back('#6b7f8f'), 1.6) + '<path d="M146 156 C170 162 200 162 226 154" fill="none" stroke="#c9d6e2" stroke-width="2"/><circle cx="152" cy="146" r="1.6" fill="#1d1d1d"/>' +
    '<path d="M96 208 C90 202 92 220 100 224 C112 230 124 222 120 210 C116 200 104 200 96 208 Z" fill="' + back('#4a4a5e') + '"' + O + '/><path d="M90 214 L80 208 L82 220 Z" fill="#4a4a5e"' + O + '/><path d="M114 206 Q118 192 126 194" fill="none" stroke="#bbb" stroke-width="1.5"/><circle cx="126" cy="194" r="7" fill="#ffe66d" opacity=".3"/><circle cx="126" cy="194" r="3.5" fill="#ffe66d"' + O + '/>' +
    '<g transform="translate(185 268)"><ellipse cx="0" cy="0" rx="22" ry="10" fill="' + K.grad('l', ['#ffe08a', '#e0a020']) + '"' + O + '/><rect x="-7" y="-16" width="14" height="8" rx="2" fill="#f2c14e"' + O + '/><circle cx="20" cy="0" r="4" fill="#bfe3f5"' + O + '/><path d="M-22 0 l-6 -5 v10 Z" fill="#888"' + O + '/><path d="M22 -2 L60 -20 L60 18 Z" fill="#fff6c0" opacity=".25"/></g>' +
    L(250, 45, 268, 45, 'Napfényes zóna\n0–200 m', 'start') +
    L(250, 95, 268, 95, 'Alkonyati zóna\n200–1000 m', 'start') +
    L(250, 152, 268, 152, 'Éjféli zóna\n1000–4000 m', 'start') +
    L(250, 212, 268, 212, 'Mélységi zóna\n4000–6000 m', 'start') +
    L(250, 265, 268, 265, 'Árkok\n6000–11 000 m', 'start') +
    L(170, 134, 160, 128, 'ámbráscet', 'middle') +
    L(126, 196, 150, 196, 'horgászhal', 'start') +
    L(185, 260, 150, 236, 'tengeralattjáró', 'end'),
    'A tenger mélységi zónái a felszíntől az árkokig');

  /* ---------- 4. Horgászhal ---------- */
  var ANG = 'M110 160 Q115 95 190 95 Q255 98 270 150 Q275 200 220 225 Q150 245 115 205 Q105 185 110 160 Z';
  var p4 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('r', ['#3b6a92', '#162c44'], { cx: 0.62, cy: 0.22, r: 0.9 }) + '"/>' +
    '<circle cx="250" cy="62" r="40" fill="' + K.grad('r', [[0, '#fff3a0', 0.55], [1, '#fff3a0', 0]]) + '"/>' +
    [[40, 40], [340, 250], [60, 260], [370, 30], [300, 110]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.5" fill="#9fd8ff" opacity=".7"/>'; }).join('') +
    P('M112 170 L60 128 C66 150 66 190 60 212 Z', K.grad('l', ['#5a5a70', '#2e2e3e'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6) + '<path d="M70 140 L108 168 M66 170 L108 172 M70 200 L108 176" stroke="#7a7a90" stroke-width="1"/>' +
    P(ANG, K.grad('r', ['#6a6a82', '#3e3e52', '#26263a'], { cx: 0.45, cy: 0.35, r: 0.7 }), 1.8) + '<path d="' + ANG + '" fill="' + K.pat('dots', '#8a8aa8', { op: 0.35 }) + '"/>' +
    P('M150 98 C156 86 170 84 180 94 C170 92 160 96 156 104 Z', '#4a4a5e', 1.2) +
    P('M268 150 Q290 165 268 200 Q248 215 225 210 Q240 196 246 180 Q252 164 268 150 Z', K.grad('l', ['#a84a5a', '#5a1a2a']), 1.6) +
    '<path d="M266 154 L258 168 L270 172 L256 182 L268 190 L252 198 L262 204 L246 206" fill="none" stroke="#fffbe8" stroke-width="2.2" stroke-linejoin="miter"/>' +
    '<path d="M240 186 l4 -9 l3 9 M232 198 l4 -8 l3 8" fill="#fffbe8" stroke="' + INK + '" stroke-width=".8"/>' +
    '<circle cx="230" cy="135" r="6" fill="#ffffff"' + O + '/><circle cx="231" cy="135" r="3" fill="#1d1d1d"/><circle cx="229" cy="133" r="1" fill="#fff"/>' +
    '<path d="M200 98 Q215 40 255 50" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M200 98 Q215 40 255 50" fill="none" stroke="#7a7a92" stroke-width="2" stroke-linecap="round"/>' +
    '<circle cx="250" cy="62" r="9" fill="' + K.ball('#ffe66d', { k: 0.5 }) + '"' + O + '/>' +
    P('M170 200 Q150 230 135 225 Q150 212 155 195 Z', '#5a5a70', 1.4) +
    '<rect x="2" y="2" width="396" height="296" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    L(259, 62, 290, 62, 'világító csali', 'start') + T(293, 79, '(fénylő baktériumok)', { s: 11, a: 'start', c: '#1d1d1d' }) +
    L(214, 66, 160, 40, 'horgászbot\n(átalakult úszósugár)', 'end') +
    L(232, 135, 330, 115, 'apró szem', 'start') +
    L(262, 176, 330, 170, 'tűhegyes\nfogak', 'start') +
    L(255, 205, 300, 258, 'hatalmas száj:\nnagy falatot\nis lenyel', 'start') +
    L(150, 210, 110, 268, 'mellúszó', 'middle') +
    L(170, 120, 120, 70, 'sötét, sima bőr', 'end'),
    'Felcímkézett horgászhal a mélytenger sötétjében');

  /* ---------- 5. Nyomás ---------- */
  function gauge(y, t1, t2, ang) {
    var a = (ang - 90) * Math.PI / 180;
    return '<circle cx="95" cy="' + y + '" r="16" fill="' + K.grad('r', ['#ffffff', '#e2e8ee']) + '" stroke="#2b2b2b" stroke-width="2"/><circle cx="95" cy="' + y + '" r="12" fill="none" stroke="#999" stroke-width="1" stroke-dasharray="1.5 2.5"/>' +
      '<line x1="95" y1="' + y + '" x2="' + (95 + Math.cos(a) * 11).toFixed(1) + '" y2="' + (y + Math.sin(a) * 11).toFixed(1) + '" stroke="#c0392b" stroke-width="2.5" stroke-linecap="round"/><circle cx="95" cy="' + y + '" r="2" fill="#2b2b2b"/>' +
      T(122, y - 2, t1, { s: 12, w: 700, c: '#1d1d1d', a: 'start' }) + T(122, y + 13, t2, { s: 11, c: '#1d1d1d', a: 'start' });
  }
  function cup(x, y, w, h) { return '<path d="M' + (x - w / 2) + ' ' + y + ' L' + (x + w / 2) + ' ' + y + ' L' + (x + w * 0.32) + ' ' + (y + h) + ' L' + (x - w * 0.32) + ' ' + (y + h) + ' Z" fill="' + K.grad('l', ['#ffffff', '#e6dcc4'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/><path d="M' + (x - w / 2) + ' ' + (y + 3) + ' H' + (x + w / 2) + '" stroke="#c9b98e" stroke-width="1"/>'; }
  var p5 = K.svg(
    '<rect x="20" y="20" width="360" height="40" fill="' + K.grad('l', ['#e4f4fc', '#bfe3f5']) + '"' + O + '/>' +
    '<rect x="20" y="60" width="360" height="225" fill="' + K.grad('l', ['#4f9fd0', '#2f7fb3', '#1d4870', '#0f2a44']) + '"' + O + '/>' +
    '<path d="M20 60 Q35 55 50 60 T80 60 T110 60" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/>' +
    '<rect x="117" y="62" width="258" height="216" rx="6" fill="#ffffff" opacity="0.85"/>' +
    gauge(42, 'felszín', 'a levegő nyomása: 1×', -60) +
    gauge(95, '10 m mélyen', 'kétszeres nyomás', -20) +
    gauge(150, '1000 m mélyen', 'kb. 100-szoros nyomás', 40) +
    gauge(205, '10 000 m mélyen', 'kb. 1000-szeres nyomás', 100) +
    cup(315, 240, 30, 30) + cup(351, 256, 12, 14) +
    L(316, 255, 260, 256, 'habpohár a felszínen', 'end') +
    L(351, 263, 360, 292, 'ugyanaz 3000 m mélyről', 'end'),
    'A víz nyomása 10 méterenként egy légköri nyomással nő');

  /* ---------- 6. Kék bálna ---------- */
  var p6 = K.svg(sea('#e6f4fb', '#b9def0') + rays(0.25) +
    whale('', '#6a86a3') +
    '<path d="M28 154 L32 160 L36 154 L40 160 L44 154 L48 160 L52 154" fill="none" stroke="#3b3b3b" stroke-width="1.2"/>' +
    '<path d="M86 110 Q80 85 70 75 M90 110 Q92 82 100 72 M88 110 Q88 88 86 68" fill="none" stroke="#7fb3d5" stroke-width="2.4" stroke-linecap="round"/><circle cx="70" cy="72" r="2" fill="#7fb3d5"/><circle cx="101" cy="69" r="2" fill="#7fb3d5"/><circle cx="86" cy="64" r="2" fill="#7fb3d5"/>' +
    L(88, 112, 120, 50, 'fúvólyuk (orrnyílás\na fej tetején)', 'start') +
    L(40, 157, 14, 232, 'szilák: szűrőlemezek\na krill kiszűréséhez', 'start') +
    L(150, 184, 200, 240, 'torokredők: kitágul,\nha vizet nyel', 'start') +
    L(112, 210, 70, 268, 'mellúszó', 'middle') +
    L(282, 122, 290, 80, 'kicsi hátúszó', 'middle') +
    L(364, 140, 370, 200, 'vízszintes\nfarokúszó', 'middle') +
    L(70, 140, 40, 105, 'szem', 'end'),
    'Felcímkézett kék bálna oldalnézetből');

  /* ---------- 7. Delfin ---------- */
  function arc(cx, cy, r, c) { return '<path d="M' + cx + ' ' + (cy - r) + ' Q' + (cx + r * 0.6) + ' ' + cy + ' ' + cx + ' ' + (cy + r) + '" fill="none" stroke="' + c + '" stroke-width="2.5" stroke-linecap="round"/>'; }
  var DOL = 'M10 170 C20 140 60 122 104 118 C130 112 154 114 166 132 C170 140 176 144 184 146 L204 149 C209 151 208 157 200 157 L180 158 C170 164 160 168 150 172 C120 190 80 196 40 186 L14 196 L20 178 Z';
  var p7 = K.svg(sea('#dff1fa', '#a9d6ee') + rays(0.25) +
    P('M122 120 C114 108 100 98 82 96 C90 104 92 112 88 124 Z', '#7a92a8', 1.6) +
    P(DOL, back('#8aa1b5'), 1.8) + '<path d="M40 182 C80 190 140 186 166 162 C150 170 120 176 90 176 C70 176 52 178 40 182 Z" fill="#e6eef4" opacity=".9"/>' +
    P('M96 176 C100 192 96 204 84 210 C86 198 84 188 78 180 Z', '#7a92a8', 1.4) +
    '<ellipse cx="135" cy="133" rx="24" ry="13" fill="#f2c14e" opacity="0.75"' + O + '/>' +
    '<circle cx="150" cy="148" r="3" fill="#1d1d1d"/><circle cx="149" cy="147" r="1" fill="#fff"/><path d="M120 118 l4 -4" stroke="#1d1d1d" stroke-width="2"/>' +
    '<path d="M204 154 C190 156 180 158 170 162 Q140 172 100 170" fill="none" stroke="#c0392b" stroke-width="2.5"/>' +
    arc(220, 140, 14, '#c0392b') + arc(240, 140, 22, '#c0392b') + arc(260, 140, 30, '#c0392b') +
    fish(340, 140, 1.4, '#ff9f1c', true) +
    '<path d="M300 185 Q282 178 300 172" fill="none" stroke="#1f6fa8" stroke-width="2.5"/>' +
    '<path d="M280 192 Q256 180 280 168" fill="none" stroke="#1f6fa8" stroke-width="2.5"/>' +
    '<path d="M258 198 Q228 182 258 164" fill="none" stroke="#1f6fa8" stroke-width="2.5"/>' +
    L(135, 124, 135, 95, 'dinnye (zsírpárna)', 'middle') + T(135, 74, 'a hangot nyalábba fókuszálja', { s: 11, a: 'middle', c: '#1d1d1d' }) +
    L(240, 125, 260, 70, 'kattanások (oda)', 'start') +
    L(270, 188, 250, 250, 'visszhang (vissza)', 'middle') +
    L(120, 170, 80, 240, 'alsó állkapocs: ezen át\njut a visszhang a fülhöz', 'middle') +
    L(340, 135, 350, 95, 'hal', 'middle') +
    L(150, 148, 178, 110, 'szem', 'start'),
    'Delfin visszhangos tájékozódása (echolokáció)');

  /* ---------- 8. Korallpolip ---------- */
  var LIME = function () { return K.grad('l', ['#fbf6ea', '#e3d6b6'], { x1: 0, y1: 0, x2: 1, y2: 0 }); };
  var TISSUE = function () { return K.grad('l', ['#f8bf9a', '#e98a62']); };
  var p8 = K.svg(sea('#eef8f6', '#cfeee8') +
    '<path d="M40 300 L40 220 L120 220 L120 300 Z M280 300 L280 220 L360 220 L360 300 Z" fill="' + LIME() + '"' + O + '/>' +
    '<path d="M130 300 L130 170 L270 170 L270 300 Z" fill="' + LIME() + '"' + O + '/><path d="M130 300 L130 170 L270 170 L270 300 Z M40 300 L40 220 L120 220 L120 300 Z M280 300 L280 220 L360 220 L360 300 Z" fill="' + K.pat('sand', '#a8946a', { op: 0.6 }) + '"/>' +
    '<path d="M150 300 L150 190 L250 190 L250 300" fill="none" stroke="#b8a67c" stroke-width="2" stroke-dasharray="4 3"/>' +
    '<path d="M160 180 Q160 120 200 112 Q240 120 240 180 Z" fill="' + TISSUE() + '"' + O + '/>' +
    '<path d="M180 175 Q180 140 200 135 Q220 140 220 175 Z" fill="' + K.grad('r', ['#fff0e2', '#f7d0b5']) + '"' + O + '/>' +
    [['M165 125 Q140 80 150 60'], ['M178 114 Q168 70 178 45'], ['M200 110 Q200 65 200 38'], ['M222 114 Q232 70 222 45'], ['M235 125 Q260 80 250 60']].map(function (d) { return '<path d="' + d[0] + '" fill="none" stroke="#2b2b2b" stroke-width="11.5" stroke-linecap="round"/><path d="' + d[0] + '" fill="none" stroke="#f1a27a" stroke-width="8.5" stroke-linecap="round"/><path d="' + d[0] + '" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 6" opacity=".9"/>'; }).join('') +
    '<circle cx="150" cy="60" r="3" fill="#ffffff"' + O + '/><circle cx="178" cy="45" r="3" fill="#ffffff"' + O + '/><circle cx="250" cy="60" r="3" fill="#ffffff"' + O + '/>' +
    '<ellipse cx="200" cy="112" rx="10" ry="4" fill="#8b3a3a"' + O + '/>' +
    [[170, 150], [175, 165], [230, 150], [226, 166], [168, 135], [232, 136], [186, 126], [214, 126]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="' + K.ball('#7a9a3a') + '"/>'; }).join('') +
    '<path d="M60 220 Q60 195 80 192 Q100 195 100 220 Z" fill="' + TISSUE() + '"' + O + '/><path d="M300 220 Q300 195 320 192 Q340 195 340 220 Z" fill="' + TISSUE() + '"' + O + '/>' +
    '<path d="M66 198 l-6 -10 M80 192 v-12 M94 198 l6 -10 M306 198 l-6 -10 M320 192 v-12 M334 198 l6 -10" stroke="#f1a27a" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M100 215 L160 178 M240 178 L300 215" fill="none" stroke="#2b2b2b" stroke-width="7"/><path d="M100 215 L160 178 M240 178 L300 215" fill="none" stroke="#f1a27a" stroke-width="5"/>' +
    L(178, 45, 120, 30, 'csápok', 'end') +
    L(250, 60, 275, 75, 'csalánsejtek:\napró mérges\nszigonyok', 'start') +
    L(206, 112, 300, 112, 'száj', 'start') +
    L(200, 160, 300, 142, 'gyomorüreg', 'start') +
    L(170, 150, 140, 140, 'algák a szövetben:\ncukrot adnak és színt', 'end') +
    L(140, 262, 120, 286, 'mészváz (kehely)', 'end') +
    L(330, 200, 352, 226, 'szomszéd polip', 'middle') +
    L(130, 196, 80, 175, 'közös szövet', 'end'),
    'Egy korallpolip keresztmetszete');

  /* ---------- 9. Korallzátony ---------- */
  var TURTLE = 'M-34 0 C-34 -16 -16 -24 0 -24 C18 -24 34 -16 34 0 C34 12 18 18 0 18 C-16 18 -34 12 -34 0 Z';
  var p9 = K.svg(sea('#a6dcf0', '#4fa6d4') + rays(0.18) +
    '<path d="M0 250 C80 242 160 256 240 248 S360 244 400 252 L400 300 L0 300 Z" fill="' + K.grad('l', ['#f0e0b4', '#d9c08a']) + '"' + O + '/><path d="M0 250 C80 242 160 256 240 248 S360 244 400 252 L400 300 L0 300 Z" fill="' + K.pat('sand', '#8a6a3a', { op: 0.5 }) + '"/>' +
    seaweed(70, 254, 50, '#5aa86a') + seaweed(190, 252, 40, '#4a9a5a') + seaweed(380, 254, 56, '#5aa86a') +
    coralBranch(40, 252, 1.15, '#e8735a') +
    brainCoral(140, 248, 40, 24) +
    '<g transform="translate(330 252) scale(1.05)"><path d="M0 0 L0 -40 M0 -18 L-16 -42 M0 -28 L18 -52 M-16 -42 L-20 -58 M18 -52 L24 -66" stroke="' + INK + '" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M0 0 L0 -40 M0 -18 L-16 -42 M0 -28 L18 -52 M-16 -42 L-20 -58 M18 -52 L24 -66" stroke="#f4f4f0" stroke-width="8" stroke-linecap="round" fill="none"/></g>' +
    '<ellipse cx="230" cy="247" rx="22" ry="8" fill="' + K.body('#a564c9') + '"' + O + '/>' +
    [['M212 240 Q206 222 214 212'], ['M220 238 Q216 214 224 206'], ['M230 238 Q230 212 236 204'], ['M240 238 Q246 214 246 206'], ['M248 240 Q256 222 252 212']].map(function (d) { return '<path d="' + d[0] + '" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="' + d[0] + '" fill="none" stroke="#d29aea" stroke-width="4" stroke-linecap="round"/>'; }).join('') +
    fish(232, 220, 0.75, '#ff8c1a', false, true) +
    /* papagájhal */
    '<g transform="translate(270 150) scale(1.6,1.6) scale(-1,1)"><path d="M-6 -8 C-2 -14 4 -14 8 -8 Z M-4 8 C0 13 4 12 6 8 Z" fill="#2f8f7d" stroke="' + INK + '" stroke-width=".9"/><path d="M16 0 C14 -7 6 -10 -2 -10 C-8 -10 -12 -5 -14 -2 L-22 -10 L-19 0 L-22 10 L-14 2 C-12 5 -8 10 -2 10 C6 10 14 7 16 0 Z" fill="' + back('#45b39d') + '" stroke="' + INK + '" stroke-width=".9"/>' +
    '<path d="M16 0 C14 -7 6 -10 -2 -10 C-8 -10 -12 -5 -14 -2 L-22 -10 L-19 0 L-22 10 L-14 2 C-12 5 -8 10 -2 10 C6 10 14 7 16 0 Z" fill="' + K.pat('scales', '#1a5a4a', { s: 0.3, op: 0.5 }) + '"/><path d="M12 -4 C16 -2 17 2 14 4" fill="#f2e2b4" stroke="' + INK + '" stroke-width=".7"/><circle cx="9" cy="-3" r="1.6" fill="#fff" stroke="' + INK + '" stroke-width=".4"/><circle cx="9.4" cy="-3" r=".9" fill="#1d1d1d"/><path d="M-14 -2 L-22 -10 M-14 2 L-22 10" stroke="#e86a9a" stroke-width="1.4"/></g>' +
    /* tengeri teknős felülnézetben */
    '<g transform="translate(110,90)" stroke="' + INK + '" stroke-width="1.5">' +
    '<path d="M-20 14 C-30 24 -40 30 -46 28 C-40 22 -30 14 -26 10 Z M20 14 C30 24 38 30 44 30 C38 22 30 14 26 10 Z M-22 -14 C-34 -24 -46 -30 -52 -26 C-44 -18 -34 -12 -28 -8 Z M22 -14 C34 -26 46 -30 52 -26 C44 -18 34 -12 28 -8 Z" fill="' + K.body('#9cc48e') + '"/>' +
    '<path d="M32 -6 C40 -10 50 -8 52 0 C50 8 40 10 32 6 Z" fill="' + K.ball('#9cc48e') + '"/><circle cx="46" cy="-4" r="1.4" fill="#1d1d1d" stroke="none"/><circle cx="46" cy="4" r="1.4" fill="#1d1d1d" stroke="none"/>' +
    '<path d="' + TURTLE + '" fill="' + K.ball('#7a9a4a', { k: 0.35 }) + '"/>' +
    '<path d="M-10 -10 L10 -10 L16 0 L10 10 L-10 10 L-16 0 Z M-10 -10 L-18 -18 M10 -10 L18 -18 M-10 10 L-18 16 M10 10 L18 16 M-16 0 L-32 0 M16 0 L32 0" fill="' + K.ball('#8aaa5a') + '" stroke-width="1.2"/></g>' +
    L(30, 205, 20, 150, 'ágas korall', 'start') +
    L(140, 235, 140, 205, 'agykorall', 'middle') +
    L(232, 220, 210, 180, 'bohóchal', 'end') +
    L(230, 250, 270, 280, 'tengerirózsa:\na bohóchal háza', 'start') +
    L(270, 150, 300, 120, 'papagájhal', 'start') +
    L(110, 75, 150, 40, 'tengeri teknős', 'start') +
    L(330, 205, 360, 160, 'kifehéredett\nkorall', 'middle'),
    'Élet egy korallzátonyon');

  /* ---------- 10. Árapály ---------- */
  function spaceBg() { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('r', ['#36618a', '#1c3550'], { cx: 0.4, cy: 0.5, r: 0.8 }) + '"/>' + [[30, 30], [370, 40], [380, 260], [20, 270], [300, 20], [250, 280]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.4" fill="#fff" opacity=".7"/>'; }).join(''); }
  function moonB(cx, cy, r) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + K.ball('#d7d7d7') + '"' + O + '/><circle cx="' + (cx - r * 0.3) + '" cy="' + (cy - r * 0.3) + '" r="' + (r * 0.2) + '" fill="#b5b5b5"/><circle cx="' + (cx + r * 0.3) + '" cy="' + (cy + r * 0.35) + '" r="' + (r * 0.14) + '" fill="#b5b5b5"/>'; }
  function earthB(cx, cy, r) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + K.ball('#7cbf5a', { k: 0.35 }) + '"' + O + '/><path d="M' + (cx - r * 0.5) + ' ' + (cy - r * 0.5) + ' q' + (r * 0.3) + ' ' + (-r * 0.3) + ' ' + (r * 0.8) + ' ' + (-r * 0.1) + ' q' + (r * 0.3) + ' ' + (r * 0.4) + ' ' + (-r * 0.1) + ' ' + (r * 0.7) + ' q' + (-r * 0.4) + ' ' + (r * 0.3) + ' ' + (-r * 0.7) + ' ' + (-r * 0.1) + ' Z" fill="#5b9a3f"/>'; }
  var p10 = K.svg(spaceBg() +
    '<ellipse cx="140" cy="150" rx="105" ry="70" fill="' + K.grad('r', ['#bfe6fb', '#5aa9d6', '#2f7fb3'], { cx: 0.5, cy: 0.5, r: 0.5 }) + '" opacity="0.95"' + O + '/>' +
    '<ellipse cx="140" cy="150" rx="105" ry="70" fill="' + K.pat('waves', '#ffffff', { op: 0.3 }) + '"/>' +
    earthB(140, 150, 62) +
    moonB(345, 150, 22) +
    '<path d="M260 150 L315 150 M305 143 L317 150 L305 157" fill="none" stroke="#ffd34d" stroke-width="2.5"/>' +
    '<path d="M100 72 Q140 58 180 72 M174 66 L182 72 L174 78" fill="none" stroke="#ffffff" stroke-width="2"/>' +
    L(245, 150, 250, 205, 'dagály\n(a Hold felőli oldal)', 'start') +
    L(35, 150, 30, 230, 'dagály\n(a túlsó oldalon is!)', 'start') +
    L(140, 80, 100, 42, 'apály', 'end') +
    L(140, 220, 150, 275, 'apály', 'middle') +
    L(345, 128, 345, 95, 'Hold', 'middle') +
    L(285, 150, 290, 120, 'a Hold vonzása', 'middle') +
    L(160, 66, 230, 40, 'a Föld forog:\nnaponta kétszer dagály', 'start'),
    'Az árapály: a Hold vonzása két víztükör-dudort húz a Földön (nem méretarányos)');

  /* ---------- 11. Szökőár és vakár ---------- */
  function mini(y, moonX, moonY, big, title) {
    return T(200, y - 50, title, { s: 13, a: 'middle', w: 700, c: '#1d1d1d' }) +
      '<circle cx="40" cy="' + y + '" r="28" fill="' + K.grad('r', [[0, '#ffd34d', 0.5], [1, '#ffd34d', 0]]) + '"/><circle cx="40" cy="' + y + '" r="20" fill="' + K.grad('r', ['#fff6c2', '#ffd34d', '#f0a020'], { cx: 0.4, cy: 0.4, r: 0.7 }) + '"' + O + '/>' +
      '<ellipse cx="200" cy="' + y + '" rx="' + (big ? 48 : 36) + '" ry="' + (big ? 26 : 32) + '" fill="' + K.grad('r', ['#bfe6fb', '#5aa9d6', '#2f7fb3'], { cx: 0.5, cy: 0.5, r: 0.5 }) + '"' + O + '/>' +
      earthB(200, y, 22) + moonB(moonX, moonY, 10);
  }
  var p11 = K.svg(spaceBg() +
    mini(80, 320, 80, true, 'Nap, Föld és Hold egy vonalban') +
    mini(215, 200, 278, false, 'A Hold derékszögben áll') +
    L(40, 100, 40, 117, 'Nap', 'middle') +
    L(320, 90, 320, 108, 'Hold (újhold\nvagy telihold)', 'middle') +
    L(200, 106, 200, 120, 'szökőár: nagy dagály', 'middle') +
    L(210, 278, 250, 278, 'Hold (félhold)', 'start') +
    L(236, 215, 270, 215, 'vakár:\nkisebb dagály', 'start') +
    L(40, 235, 40, 252, 'Nap', 'middle'),
    'Szökőár, amikor a Nap és a Hold egy irányba húz; vakár, amikor derékszögben (nem méretarányos)');

  /* ---------- 12. Plankton ---------- */
  var GLASS = function (c) { return K.grad('r', ['#ffffff', c, mix(c, -0.25)], { cx: 0.4, cy: 0.35, r: 0.7 }); };
  var p12 = K.svg(sea('#eef8f6', '#d4efe9') +
    '<circle cx="200" cy="150" r="118" fill="' + K.grad('l', ['#8a8a8a', '#4a4a4a'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '"' + O + '/>' +
    '<circle cx="200" cy="150" r="110" fill="' + K.grad('r', ['#ffffff', '#f2fbf6', '#dff2e6'], { cx: 0.45, cy: 0.4, r: 0.6 }) + '"' + O + '/>' +
    '<ellipse cx="160" cy="125" rx="40" ry="18" fill="' + GLASS('#c8e09a') + '"' + O + '/><ellipse cx="160" cy="125" rx="34" ry="13" fill="none" stroke="#6a8a3a" stroke-width="1"/><path d="M125 125 L195 125 M135 115 L135 135 M145 112 L145 138 M155 110 L155 140 M165 110 L165 140 M175 112 L175 138 M185 115 L185 135" stroke="#6a8a3a" stroke-width="1"/>' +
    '<circle cx="245" cy="120" r="24" fill="' + GLASS('#b8dc8a') + '"' + O + '/>' + [0, 30, 60, 90, 120, 150].map(function (a) { return '<path d="M245 120 L' + (245 + Math.cos(a * Math.PI / 180) * 22).toFixed(1) + ' ' + (120 + Math.sin(a * Math.PI / 180) * 22).toFixed(1) + ' M245 120 L' + (245 - Math.cos(a * Math.PI / 180) * 22).toFixed(1) + ' ' + (120 - Math.sin(a * Math.PI / 180) * 22).toFixed(1) + '" stroke="#6a8a3a" stroke-width=".8"/>'; }).join('') + '<circle cx="245" cy="120" r="14" fill="none" stroke="#6a8a3a" stroke-width="1.5"/><circle cx="245" cy="120" r="5" fill="#6a8a3a"/>' +
    '<path d="M150 190 L190 170 L230 190 L190 210 Z" fill="' + GLASS('#d7e8a8') + '"' + O + '/><path d="M150 190 L230 190 M190 170 L190 210 M170 180 L210 200 M170 200 L210 180" stroke="#8aaa5a" stroke-width=".8"/>' +
    '<path d="M245 185 Q255 165 270 185 Q260 205 245 185 Z" fill="' + GLASS('#9cc48e') + '"' + O + '/><circle cx="256" cy="184" r="3" fill="#c0392b"/><path d="M270 185 Q285 175 292 160 Q296 150 290 144" fill="none" stroke="#2b2b2b" stroke-width="1.2"/>' +
    '<circle cx="200" cy="150" r="110" fill="none" stroke="#fff" stroke-width="6" opacity=".4" stroke-dasharray="60 400" transform="rotate(200 200 150)"/>' +
    L(140, 118, 120, 62, 'kovamoszat\n(üvegszerű héj)', 'end') +
    L(258, 112, 300, 72, 'kerek\nkovamoszat', 'start') +
    L(170, 195, 140, 255, 'szilánkos alga', 'end') +
    L(280, 190, 300, 232, 'ostoros alga\n(ostorral úszik)', 'start') +
    T(200, 285, 'mikroszkópos nagyítás – a valóságban parányiak', { s: 11, a: 'middle', c: '#1d1d1d' }),
    'Növényi plankton (fitoplankton) mikroszkóp alatt');

  S.addFuzet({
    id: 'oceanok',
    order: 5,
    title: 'Óceánok és tengerek',
    icon: '🌊',
    color: '#1f6fa8',
    blurb: 'Miért sós a tenger, hogyan világít a horgászhal, és mit csinál a Hold a dagállyal?',
    cover: cover,
    links: [
      { href: '#/lecke/foldrajz/vizburok', label: '🌊 A vízburok – földrajz lecke' },
      { href: '#/felfedezo/fold', label: '🌍 A Föld szerkezete – modell' },
      { href: '#/lecke/termeszet/allatok', label: '🐾 Az állatok – természetismeret' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Miért kék bolygó a Föld?',
        text: [
          'Ha egy űrhajós lenéz a Földre, főleg kéket lát. A Föld felszínének **kb. 71%-át víz borítja**, és ennek legnagyobb része az óceánokban hullámzik.',
          'Öt óceánt különböztetünk meg. A **Csendes-óceán** a legnagyobb: egymagában nagyobb, mint az összes szárazföld együtt! A tengerek az óceánok kisebb, a szárazföldbe benyúló részei, például a Földközi-tenger.',
          'A víz azért látszik kéknek, mert elnyeli a vörös fényt, a kék fényt pedig jobban visszaszórja. Egy pohár vízben ez nem látszik, de sok méter vízben már igen.'
        ],
        art: p1, caption: 'A Föld nagy része víz. A csíkok az öt óceán nagyságát hasonlítják össze.',
        tudtad: 'A Föld összes vizének kb. 97%-a sós tengervíz. Édesvíz alig 3%, és annak is nagy része jégben van.',
        extra: 'A Déli-óceánt (az Antarktisz körüli vizeket) csak 2000 óta tartja a Nemzetközi Hidrográfiai Szervezet ötödik óceánnak, és a határait ma sem fogadja el mindenki egységesen.'
      },
      {
        type: 'kerdes', title: 'Miért sós a tenger?',
        text: [
          'Az eső a hegyeken lefolyva a kőzetekből **apró sószemcséket old ki**. A patakok és folyók ezt a sót mind a tengerbe viszik.',
          'A tenger felszínén a nap melegétől a víz elpárolog, de **a só nem párolog el**, ott marad. Így évmilliók alatt sok só gyűlt össze.',
          'Egy liter tengervízben átlagosan kb. 35 gramm só van – ez körülbelül 7 kávéskanálnyi.'
        ],
        art: p2, caption: 'A só útja: kőzet → folyó → tenger. A párolgás csak a vizet viszi el.',
        tudtad: 'A Holt-tenger olyan sós, hogy az ember szinte magától lebeg a felszínén.',
        extra: 'A tengervíz sóinak nagy része nátrium- és kloridion (ez a konyhasó), de magnézium, szulfát, kalcium és kálium is van benne. A tengerfenék forró forrásai és a vulkánok is hoznak oldott anyagokat.'
      },
      {
        type: 'abra', title: 'A tenger emeletei',
        art: p3, caption: 'Minél mélyebbre megyünk, annál sötétebb, hidegebb lesz a víz, és annál nagyobb a nyomás.',
        text: [
          'A napfény csak kb. 200 méter mélyre jut le, ott élnek a növényi planktonok. Lejjebb egyre sötétebb lesz, 1000 méter alatt pedig már **örök éjszaka** van. A legmélyebb árkok alja több mint 10 kilométerre van a felszíntől.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan világít a horgászhal?',
        text: [
          'A mélytengerben koromsötét van. A nőstény horgászhal fején egy hosszú „horgászbot” nő, a végén pedig egy **világító csali** lóg.',
          'A csaliban parányi **fénylő baktériumok** élnek. A kíváncsi kis halak odaúsznak a fényhez – és a horgászhal hatalmas szájával egyetlen pillanat alatt bekapja őket.',
          'Ha egy élőlény maga állít elő fényt, azt **biolumineszcenciának** hívjuk. A mélyben élő állatok nagyon sokan tudnak világítani: így vadásznak, így ijesztik el az ellenséget, vagy így találnak társat.'
        ],
        art: p4, caption: 'A horgászhal teste a sötét mélységhez alkalmazkodott.',
        tudtad: 'Egyes horgászhal-fajoknál a hím sokkal kisebb a nősténynél, és egész életére hozzánő a testéhez.'
      },
      {
        type: 'kerdes', title: 'Miért nem nyomja össze őket a víz?',
        text: [
          'A víz súlya nyom mindent, ami benne van. **Minden 10 méterrel** mélyebben a nyomás eggyel nagyobb légköri nyomással nő. A legmélyebb árkok alján kb. ezerszer nagyobb a nyomás, mint a felszínen!',
          'A mélytengeri állatok testében **nincs összenyomható levegő**, ezért a nyomás nem lapítja össze őket. Testük sok vizet tartalmaz, puha és kocsonyás, belül és kívül ugyanakkora a nyomás.',
          'Az ember csak erős, vastag falú tengeralattjáróban juthat le a mélybe.'
        ],
        art: p5, caption: 'A nyomás a mélységgel nő. Egy levitt habpohár zsugorodva tér vissza.',
        tudtad: 'A kutatók néha habpoharakat kötnek a merülő eszközre: mire visszajönnek, a pohár a nyomástól gyűszű méretűre zsugorodik.'
      },
      {
        type: 'abra', title: 'A kék bálna',
        art: p6, caption: 'A kék bálna a valaha élt legnagyobb állat: akár 30 méter hosszú is lehet.',
        text: [
          'A bálna nem hal, hanem **emlős**: levegőt lélegzik, a kicsinyét megszüli és tejjel táplálja. Fogai nincsenek: a szájában lógó szilákkal szűri ki a vízből a parányi rákokat, a krillt.'
        ],
        extra: 'A bálnák két nagy csoportja: a sziláscetek (pl. kék bálna, hosszúszárnyú bálna) szűrögetnek, a fogascetek (pl. ámbráscet, delfinek, kardszárnyú delfin) vadásznak. A farokúszójuk vízszintes, és fel-le mozgatva úsznak, míg a halak farka függőleges.'
      },
      {
        type: 'kerdes', title: 'Hogyan „látnak” hanggal a delfinek?',
        text: [
          'A delfinek gyors **kattanó hangokat** adnak ki. A hang nekiütközik egy halnak, és **visszhangként** visszaverődik.',
          'A visszhangból a delfin megtudja, milyen messze van a hal, mekkora és merre úszik – még zavaros vízben is. Ezt **visszhangos tájékozódásnak** (echolokációnak) hívjuk.',
          'A delfinek fütyüléssel „beszélgetnek” is. Minden delfinnek van egy saját, jellegzetes füttye, olyan, mint egy név.'
        ],
        art: p7, caption: 'A kattanások elindulnak, a visszhang visszaérkezik.',
        tudtad: 'A hosszúszárnyú bálnák hímjei hosszú, ismétlődő dalokat énekelnek, és ezek a dalok évről évre lassan változnak.'
      },
      {
        type: 'abra', title: 'Egy korallpolip közelről',
        art: p8, caption: 'A korall nem kő és nem növény: apró állatok, polipok ezreinek telepe.',
        text: [
          'A polip csápjaival apró élőlényeket fog. A szövetében **parányi algák** laknak: napfényből cukrot készítenek, és megosztják a koralllal. Cserébe védett otthont kapnak. A polipok mészvázat építenek – ebből nő a zátony.'
        ]
      },
      {
        type: 'kerdes', title: 'Miért fontosak a korallzátonyok?',
        text: [
          'A korallzátonyok a tenger „esőerdői”. Az óceán aljzatának **kevesebb mint 1%-át** borítják, mégis a tengeri fajok kb. negyede él rajtuk vagy mellettük.',
          'Ha a víz túl meleg lesz, a polipok kilökik magukból az algákat, és **kifehérednek**. Ha a meleg sokáig tart, a korall éhezik és elpusztulhat.',
          'A zátonyok a partot is védik: megtörik a nagy hullámokat.'
        ],
        art: p9, caption: 'Egy zátony lakói. A fehér korall kifehéredett, beteg.',
        tudtad: 'Ausztrália mellett a Nagy-korallzátony több mint 2300 km hosszan húzódik – ez a világ legnagyobb, élőlények építette képződménye.'
      },
      {
        type: 'abra', title: 'Hogyan húzza a Hold a tengert?',
        art: p10, caption: 'A Hold vonzása két „vízpúpot” húz a Földön. A Föld forog alattuk, ezért a partokon kb. 12 óra 25 percenként jön dagály.',
        text: [
          'Ahol a púp van, ott **dagály** van: a víz feljön a parton. Közöttük **apály** van: a víz visszahúzódik. A túlsó oldalon is púp van, mert ott a Hold gyengébben húzza a vizet, mint a Föld közepét.'
        ],
        extra: 'A két dagálypúpot az árapálykeltő erő okozza: a Hold vonzása a Föld különböző pontjain eltérő erősségű. A dagály naponta kb. 50 perccel később érkezik, mert a Hold közben továbbhalad a pályáján.'
      },
      {
        type: 'kerdes', title: 'Mikor a legnagyobb a dagály?',
        text: [
          'A Nap is vonzza a tengert, csak gyengébben, mint a Hold. Újholdkor és teliholdkor a Nap és a Hold **egy irányba húz**: ilyenkor nagyobb a dagály és kisebb az apály. Ezt **szökőárnak** nevezzük.',
          'Félholdkor a Nap és a Hold **derékszögben** húz, a két hatás kicsit gyengíti egymást. Ez a kisebb árapály a **vakár**.',
          'Figyelem: a földrengés okozta óriáshullám neve **cunami** – annak semmi köze az árapályhoz!'
        ],
        art: p11, caption: 'Fent: szökőár. Lent: vakár. (A rajz nem méretarányos.)',
        tudtad: 'Kanadában, a Fundy-öbölben a dagály és az apály között akár 16 méter is lehet a vízszint különbsége – ez egy ötemeletes ház magassága!'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '⛰️', t: 'A legmélyebb pont, a Mariana-árokban levő Challenger-mélység kb. 10 900 m mély. Ha a Mount Everestet (8849 m) beletennénk, a csúcsa felett még 2 km víz lenne.' },
          { icon: '🐋', t: 'Az ámbráscet több mint 2 kilométer mélyre is lemerül, és egy órán át is a víz alatt maradhat, hogy óriás tintahalra vadásszon.' },
          { icon: '🌿', t: 'A tengerek parányi növényi planktonjai termelik a Föld oxigénjének kb. felét. Minden második lélegzetünket nekik köszönhetjük!' },
          { icon: '♻️', t: 'Sok műanyag szemét a tengerbe kerül, és a teknősök medúzának nézik a zacskókat. Amit mi tehetünk: kevesebb eldobható műanyag, és szemét soha ne maradjon a parton.' }
        ],
        art: p12
      }
    ],
    quiz: [
      { q: 'Melyik a legnagyobb óceán a Földön?', options: ['Atlanti-óceán', 'Indiai-óceán', 'Csendes-óceán', 'Északi-sarki-óceán'], answer: 2, explain: 'A Csendes-óceán a legnagyobb – nagyobb, mint az összes szárazföld együtt.' },
      { q: 'Mi okozza elsősorban a tenger árapályát (a dagályt és az apályt)?', options: ['A szél', 'A Hold vonzása', 'A halak úszása', 'A folyók vize'], answer: 1, explain: 'A Hold vonzása két vízpúpot húz a Földön; a Nap kisebb mértékben segít.' },
      { q: 'A bálnák emlősök. Hogyan jutnak levegőhöz?', options: ['Kopoltyúval szűrik ki a vízben oldott oxigént, mint a halak', 'A felszínen a fejük tetején lévő fúvólyukon lélegeznek be', 'A bőrükön keresztül', 'Egyáltalán nem kell levegő nekik'], answer: 1, explain: 'A bálnák tüdővel lélegeznek, ezért fel kell jönniük a felszínre; a fúvólyuk az orrnyílásuk.' },
      { q: 'Kik laknak a korallpolipok szövetében, és adnak nekik táplálékot és színt?', options: ['Parányi algák', 'Bohóchalak', 'Rákok', 'Apró szivacsok'], answer: 0, explain: 'Az algák napfényből cukrot készítenek a korallnak. Ha a víz túl meleg, a korall kilöki őket és kifehéredik.' },
      { q: 'Mire használja a horgászhal a fején lógó világító csalit?', options: ['Hogy elriassza vele a nagyobb ragadozókat', 'Hogy magához csalogassa a zsákmányt', 'Hogy melegen tartsa magát', 'Hogy a sötétben is lássa a tengerfenéket'], answer: 1, explain: 'A kis halak odaúsznak a fényhez, a horgászhal pedig bekapja őket.' }
    ],
    stickers: {
      read: { name: 'Kék bálna', svg: '<g><path d="M12 52 Q30 34 58 38 Q70 40 76 46 Q82 34 92 30 Q88 46 94 60 Q84 54 76 54 Q64 66 40 66 Q20 66 12 52 Z" fill="#6a86a3" stroke="#2b2b2b" stroke-width="2"/><path d="M14 55 Q30 64 50 64" fill="none" stroke="#c9d6e2" stroke-width="3"/><circle cx="24" cy="49" r="2" fill="#1d1d1d"/><path d="M30 36 Q26 24 20 20 M32 36 Q34 22 40 18" fill="none" stroke="#7fb3d5" stroke-width="2.5"/></g>' },
      quiz: { name: 'Korallzátony', svg: '<g><rect x="10" y="74" width="80" height="12" fill="#e6d3a3" stroke="#2b2b2b" stroke-width="1.5"/><path d="M30 76 L30 46 M30 56 L18 36 M30 62 L44 40" stroke="#e8735a" stroke-width="6" stroke-linecap="round" fill="none"/><ellipse cx="66" cy="72" rx="18" ry="12" fill="#d9a441" stroke="#2b2b2b" stroke-width="1.5"/><g transform="translate(64,40)"><ellipse cx="0" cy="0" rx="10" ry="6" fill="#ff8c1a" stroke="#2b2b2b" stroke-width="1.5"/><rect x="-2" y="-6" width="3" height="12" fill="#fff"/><polygon points="-9,0 -15,-5 -15,5" fill="#ff8c1a" stroke="#2b2b2b" stroke-width="1.5"/></g></g>' }
    }
  });
})();
