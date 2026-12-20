/* „Miért? Hogyan?” képes füzet – Ókori görögök és rómaiak (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var MARB = '#ece6d8', STONE = '#c8bca4', TERRA = '#c4643a', OLIVE = '#7a8a4a', RRED = '#a8302a', GOLD = '#e0b53a';
  function f1(n) { return (+n).toFixed(1); }
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, rx, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function C(x, y, r, f, sw) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function E(x, y, rx, ry, f, sw) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#fbf6ea', mix(c || '#fbf6ea', -0.06)]) + '"/>'; }
  function arr(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  function G(x, y, s, inner, rot) { return '<g transform="translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + ' scale(' + s + ')" stroke="' + INK + '" stroke-width="' + f1(1.4 / s) + '" stroke-linejoin="round">' + inner + '</g>'; }
  function sea(y) { return '<rect x="0" y="' + y + '" width="400" height="' + (300 - y) + '" fill="' + K.grad('l', ['#6ab0d8', '#2f78b0']) + '"/><rect x="0" y="' + y + '" width="400" height="' + (300 - y) + '" fill="' + K.pat('waves', '#ffffff', { op: 0.45 }) + '"/><line x1="0" y1="' + y + '" x2="400" y2="' + y + '" stroke="' + INK + '" stroke-width="1.3"/>'; }
  /* bordázott oszlop: x közép, y1 teteje (oszlopfő alja), y2 talp, w szélesség */
  function column(x, y1, y2, w) {
    var g = R(x - w / 2, y1, w, y2 - y1, K.grad('l', [mix(MARB, 0.3), MARB, mix(MARB, -0.22)], { x1: 0, y1: 0, x2: 1, y2: 0 }), 0, 1.3), i;
    for (i = 1; i < 4; i++) g += '<path d="M' + f1(x - w / 2 + i * w / 4) + ' ' + (y1 + 2) + ' V' + (y2 - 2) + '" stroke="' + mix(MARB, -0.3) + '" stroke-width="1"/>';
    return g + R(x - w / 2 - 4, y1 - 8, w + 8, 8, K.body(MARB, { k: 0.2 }), 1, 1.3) + P('M' + (x - w / 2) + ' ' + y1 + ' L' + (x - w / 2 - 2) + ' ' + (y1 - 1) + ' H' + (x + w / 2 + 2) + ' L' + (x + w / 2) + ' ' + y1 + ' Z', MARB, 1);
  }
  /* görög templom szemből: x közép, y talp, s méret (1 = 280 széles) */
  function temple(x, y, s, n) {
    n = n || 6;
    var g = '', w = 280, i, cw = 22, x0 = -w / 2 + 26, step = (w - 52) / (n - 1);
    g += R(-w / 2 - 10, -14, w + 20, 14, K.body(STONE, { k: 0.15 }), 0, 1.4) + R(-w / 2 - 4, -26, w + 8, 12, K.body(STONE, { k: 0.15 }), 0, 1.4) + R(-w / 2 + 2, -36, w - 4, 10, K.body(MARB, { k: 0.15 }), 0, 1.4);
    g += R(-w / 2 + 20, -150, w - 40, 114, '#5a4a3a', 0, 1.2);
    for (i = 0; i < n; i++) g += column(x0 + i * step, -140, -36, cw);
    g += R(-w / 2 + 2, -168, w - 4, 20, K.body(MARB, { k: 0.15 }), 0, 1.4);
    g += R(-w / 2 + 2, -186, w - 4, 18, K.body(MARB, { k: 0.15 }), 0, 1.4);
    for (i = -w / 2 + 10; i < w / 2 - 8; i += 20) g += '<path d="M' + i + ' -184 V-170 M' + (i + 4) + ' -184 V-170" stroke="' + mix(MARB, -0.35) + '" stroke-width="1.6"/>';
    g += P('M' + (-w / 2 - 6) + ' -186 L0 -236 L' + (w / 2 + 6) + ' -186 Z', K.body(MARB, { k: 0.18 }), 1.5);
    g += P('M' + (-w / 2 + 16) + ' -190 L0 -228 L' + (w / 2 - 16) + ' -190 Z', mix(MARB, -0.08), 1);
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + g + '</g>';
  }
  function olive(x, y, s) {
    return G(x, y, s, '<path d="M-3 0 C-2 -14 -8 -24 -4 -34 L4 -34 C2 -24 6 -14 4 0 Z" fill="#7a6a4a"/>' +
      '<path d="M-26 -36 C-34 -46 -26 -62 -10 -60 C-6 -72 14 -72 18 -60 C32 -62 36 -44 26 -36 C20 -28 -18 -28 -26 -36 Z" fill="' + K.ball('#9aaa6a', { k: 0.25 }) + '"/>' +
      '<g fill="#4a5a2a" stroke="none"><circle cx="-12" cy="-44" r="2"/><circle cx="8" cy="-50" r="2"/><circle cx="16" cy="-40" r="2"/></g>');
  }
  function wreath(x, y, r, c) {
    var g = '', i, a;
    for (i = 0; i < 9; i++) {
      a = Math.PI * 0.62 + i * 0.2;
      g += '<ellipse cx="' + f1(x + Math.cos(a) * r) + '" cy="' + f1(y + Math.sin(a) * r) + '" rx="8" ry="3.6" transform="rotate(' + f1(a * 180 / Math.PI + 60) + ' ' + f1(x + Math.cos(a) * r) + ' ' + f1(y + Math.sin(a) * r) + ')" fill="' + (c || '#7a9a4a') + '" stroke="' + INK + '" stroke-width="1"/>';
      a = Math.PI * 0.38 - i * 0.2;
      g += '<ellipse cx="' + f1(x + Math.cos(a) * r) + '" cy="' + f1(y + Math.sin(a) * r) + '" rx="8" ry="3.6" transform="rotate(' + f1(a * 180 / Math.PI - 60) + ' ' + f1(x + Math.cos(a) * r) + ' ' + f1(y + Math.sin(a) * r) + ')" fill="' + (c || '#7a9a4a') + '" stroke="' + INK + '" stroke-width="1"/>';
    }
    return g;
  }
  function amphora(x, y, s) {
    return G(x, y, s, '<path d="M-8 -60 H8 V-50 C24 -40 26 -10 12 10 L4 20 H-4 L-12 10 C-26 -10 -24 -40 -8 -50 Z" fill="' + K.body(TERRA, { k: 0.25 }) + '"/>' +
      '<path d="M-8 -54 C-20 -54 -22 -40 -14 -36 M8 -54 C20 -54 22 -40 14 -36" fill="none" stroke-width="2.4"/>' +
      '<path d="M-18 -22 H18 M-20 -14 H20" stroke="#2a1a10" stroke-width="2"/><path d="M-14 -30 l6 -6 l6 6 l6 -6 l6 6" fill="none" stroke="#2a1a10" stroke-width="1.4"/>');
  }
  /* római sisak oldalnézetben */
  function helmet(x, y, s, crest) {
    return G(x, y, s, (crest ? '<path d="M-24 -40 C-20 -66 20 -66 26 -40 L18 -36 C14 -52 -14 -52 -18 -36 Z" fill="' + K.body('#c8302a', { k: 0.2 }) + '"/><path d="M-16 -44 v-10 M-6 -48 v-12 M4 -48 v-12 M14 -44 v-10" stroke="#7a1a1a" stroke-width="1.2"/>' : '') +
      '<path d="M-30 0 C-32 -30 -14 -42 4 -40 C24 -38 34 -22 32 0 L40 6 L26 8 L24 -4 L-24 -4 L-26 10 L-34 8 Z" fill="' + K.body('#d8a84a', { k: 0.3 }) + '"/>' +
      '<path d="M-6 -4 C-6 10 2 22 10 26 L16 22 C10 16 6 6 8 -4 Z" fill="' + K.body('#c8983a', { k: 0.25 }) + '"/>' +
      '<path d="M-26 -12 H30" stroke="#8a6a1a" stroke-width="1.6"/><circle cx="20" cy="-20" r="2" fill="#8a6a1a"/>');
  }
  function steam(x, y, n) { var h = ''; for (var i = 0; i < (n || 3); i++) h += '<path d="M' + (x + i * 14) + ' ' + y + ' c-6 -8 6 -12 0 -20 c-6 -8 6 -12 0 -20" stroke="#9aa4ae" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>'; return h; }
  function person(x, y, h, c, o) { o = o || {}; return K.human(x, y, h, { c: c, p: o.p || mix(c, -0.1), hair: o.hair || '#4a3020', arm: o.arm, skin: o.skin }); }
  /* tóga/tunika rávetítve: egy ferde lepel */
  function toga(x, y, h, c) { var k = h / 100; return '<path d="M' + f1(x - 11 * k) + ' ' + f1(y - 80 * k) + ' L' + f1(x + 12 * k) + ' ' + f1(y - 50 * k) + ' L' + f1(x + 11 * k) + ' ' + f1(y - 36 * k) + ' L' + f1(x - 11 * k) + ' ' + f1(y - 60 * k) + ' Z" fill="' + c + '" stroke="' + INK + '" stroke-width="1"/>'; }

  /* ---------- Borító ---------- */
  var cover = K.svg(K.sky('#9fd0ee', '#f6ecd4') + K.sun(340, 54, 20) +
    sea(196) +
    '<path d="M0 220 C60 170 140 160 200 170 C270 160 340 172 400 210 V300 H0 Z" fill="' + K.body('#d8c48a', { k: 0.12 }) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    temple(200, 200, 0.62) +
    olive(52, 250, 1.1) + amphora(110, 280, 0.9) + helmet(312, 268, 1.1, true),
    'Borító: görög oszlopos templom a tengerparti dombon, előtte olajfa, festett amfora és vörös forgós római sisak');

  /* ---------- 1. A görögök földje ---------- */
  function trireme(x, y, s) {
    var g = '<path d="M-70 0 H60 L80 -10 L70 0 L60 12 H-60 Z" fill="' + K.body('#8a5a2a', { k: 0.25 }) + '"/><path d="M80 -10 L92 -6" stroke-width="3"/>', i;
    for (i = -56; i < 56; i += 10) g += '<path d="M' + i + ' 8 L' + (i - 8) + ' 26" stroke-width="1.4"/>';
    g += '<path d="M-6 0 V-56" stroke-width="2.4"/><path d="M-40 -50 H30 V-14 H-40 Z" fill="#f6f0e0"/><path d="M-40 -32 H30" stroke="#c0392b" stroke-width="3"/><circle cx="66" cy="-2" r="2.4" fill="' + INK + '"/>';
    return G(x, y, s, g);
  }
  var p1 = K.svg(K.sky('#a8d8f0', '#e8f4fa') + K.sun(56, 44, 16) +
    sea(170) +
    P('M240 170 C260 120 300 96 340 100 C370 104 392 130 400 150 V170 Z', K.body('#c8b080', { k: 0.15 }), 1.4) +
    P('M0 170 C30 150 70 140 110 156 C130 164 140 170 150 170 Z', K.body('#b8a070', { k: 0.15 }), 1.4) +
    P('M260 230 C276 214 320 214 336 230 Z', K.body('#c8b080', { k: 0.15 }), 1.3) +
    temple(326, 112, 0.18) +
    '<g>' + [[270, 150], [290, 156], [250, 160], [300, 142]].map(function (p) { return R(p[0], p[1], 14, 10, '#f4f0e6', 0, 1) + P('M' + (p[0] - 2) + ' ' + p[1] + ' L' + (p[0] + 7) + ' ' + (p[1] - 6) + ' L' + (p[0] + 16) + ' ' + p[1] + ' Z', TERRA, 1); }).join('') + '</g>' +
    olive(40, 168, 0.55) + olive(90, 162, 0.5) + olive(370, 150, 0.45) +
    trireme(150, 236, 0.85) +
    L(326, 80, 300, 40, 'templom a dombtetőn', 'end') +
    L(270, 152, 220, 134, 'város (polisz)', 'end') +
    L(90, 150, 70, 108, 'olajfák', 'middle') +
    L(298, 222, 340, 270, 'sziget', 'start') +
    L(140, 200, 116, 182, 'evezős hadihajó', 'end') +
    L(200, 270, 240, 290, 'tenger', 'start'),
    'Görög tengerpart: dombtetőn templom, alatta kis város, olajfák, a tengeren evezős hadihajó és egy sziget');

  /* ---------- 2. Görög templom ---------- */
  var p2 = K.svg(K.sky('#cfe6f6', '#f6f0e0') +
    temple(180, 282, 0.86) +
    /* Athéné szobra a cellában */
    G(180, 251, 0.86, '<path d="M-8 0 L-10 -40 C-10 -50 10 -50 10 -40 L8 0 Z" fill="' + GOLD + '"/><circle cx="0" cy="-54" r="7" fill="' + GOLD + '"/><path d="M14 -60 V0" stroke-width="2"/><ellipse cx="-14" cy="-24" rx="7" ry="11" fill="' + GOLD + '"/>') +
    /* oromzati szobrok */
    G(180, 119, 0.86, '<path d="M-60 0 C-58 -10 -50 -14 -46 -8 L-40 0 Z M-20 0 L-18 -24 L-10 -24 L-8 0 Z M8 0 L10 -24 L18 -24 L20 0 Z M40 0 L46 -8 C50 -14 58 -10 60 0 Z" fill="#d8d0bc" stroke-width="1"/><circle cx="-14" cy="-28" r="4" fill="#d8d0bc"/><circle cx="14" cy="-28" r="4" fill="#d8d0bc"/>') +
    L(140, 104, 110, 40, 'oromzat szobrokkal', 'middle') +
    L(283, 130, 330, 60, 'gerendázat díszekkel', 'middle') +
    L(282, 158, 316, 150, 'oszlopfő', 'start') +
    L(282, 205, 316, 205, 'bordázott\noszloptörzs', 'start') +
    L(188, 230, 308, 250, 'Athéné szobra\nbelül', 'start') +
    L(60, 272, 20, 240, 'lépcsők', 'start'),
    'Egy görög templom homlokzata: lépcsők, bordázott oszlopok oszlopfővel, díszes gerendázat, háromszög alakú oromzat szobrokkal, belül Athéné aranyos szobra');

  /* ---------- 3. Istenek ---------- */
  var p3 = K.svg(K.sky('#b8dcf4', '#eef6fb') +
    P('M40 300 L140 120 L170 150 L210 70 L260 140 L290 110 L380 300 Z', K.body('#a8a090', { k: 0.15 }), 1.6) +
    P('M190 104 L210 70 L232 104 L222 98 L212 108 L200 96 Z', '#ffffff', 1.2) +
    K.cloud(120, 96, 0.8) + K.cloud(300, 86, 0.9) + K.cloud(210, 150, 0.7) +
    sea(250) +
    /* villám */
    P('M214 14 L196 44 H208 L194 72 L226 36 H212 L224 14 Z', K.body('#f2d230', { k: 0.25 }), 1.4) +
    /* háromágú szigony */
    '<g stroke="' + INK + '" stroke-width="1.4"><path d="M70 290 L100 196" stroke="#8a6a3a" stroke-width="4"/><path d="M88 206 C86 194 92 186 100 186 C108 188 114 196 110 208 M100 186 L104 176 M88 206 L88 194 M110 208 L114 196" fill="none" stroke="#c8a040" stroke-width="3"/></g>' +
    /* bagoly */
    '<path d="M300 230 H370" stroke="#6a4a2a" stroke-width="4"/>' +
    G(334, 226, 1, '<path d="M-14 0 C-18 -20 -14 -34 0 -36 C14 -34 18 -20 14 0 Z" fill="' + K.body('#a8845a', { k: 0.25 }) + '"/><path d="M-12 -34 L-14 -42 L-6 -36 M12 -34 L14 -42 L6 -36" fill="#a8845a"/><circle cx="-6" cy="-26" r="5" fill="#f6e8a0"/><circle cx="6" cy="-26" r="5" fill="#f6e8a0"/><circle cx="-6" cy="-26" r="2" fill="' + INK + '"/><circle cx="6" cy="-26" r="2" fill="' + INK + '"/><path d="M-2 -20 L0 -16 L2 -20 Z" fill="#e8a33a"/>') +
    /* szárnyas saru */
    G(330, 160, 1, '<path d="M-20 0 H18 Q24 0 22 -6 L4 -10 L-18 -10 Z" fill="' + K.body('#a8743a') + '"/><path d="M-16 -10 C-26 -24 -14 -30 -8 -18 C-14 -30 -2 -32 -2 -16" fill="#ffffff"/>') +
    L(210, 30, 260, 30, 'Zeusz villáma', 'start') +
    L(100, 186, 30, 140, 'Poszeidón\nháromágú szigonya', 'start') +
    L(334, 206, 384, 196, 'Athéné\nbaglya', 'end') +
    L(316, 150, 300, 120, 'Hermész szárnyas sarúja', 'end') +
    L(150, 220, 150, 238, 'Olümposz hegye', 'end'),
    'Az Olümposz hegye felhőkkel; az istenek jelképei: Zeusz villáma, Poszeidón háromágú szigonya a tengerben, Athéné baglya egy ágon és Hermész szárnyas sarúja');

  /* ---------- 4. Olimpia ---------- */
  function runner(x, y, s, c, flip) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')" stroke="' + INK + '" stroke-width="' + f1(1.4 / s) + '" stroke-linejoin="round">' +
      '<path d="M-2 -40 L-22 -16 L-34 -22 L-36 -16 L-20 -8 L2 -30 Z" fill="#d8a888"/>' +
      '<path d="M2 -40 L14 -16 L10 0 L16 0 L22 -16 L10 -42 Z" fill="#e8b898"/>' +
      '<path d="M-8 -78 L10 -80 L16 -40 L-6 -38 Z" fill="' + K.body(c) + '"/>' +
      '<path d="M8 -74 L26 -60 L34 -66" fill="none" stroke="#e8b898" stroke-width="5" stroke-linecap="round"/><path d="M-4 -72 L-22 -60 L-30 -48" fill="none" stroke="#d8a888" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="4" cy="-90" rx="7" ry="8" fill="' + K.ball('#e8b898', { k: 0.25 }) + '"/><path d="M-3 -92 C-3 -100 8 -102 11 -94 C6 -96 0 -96 -3 -92 Z" fill="#3a2a1a"/></g>';
  }
  var p4 = K.svg(K.sky('#cfe8f6', '#f6eedc') +
    P('M0 120 C80 96 160 104 240 92 C300 84 360 96 400 90 V170 H0 Z', K.body('#a8b878', { k: 0.12 }), 1.4) +
    '<g>' + [[40, 118], [60, 114], [80, 112], [110, 108], [130, 106], [170, 104], [190, 102], [300, 92], [330, 94], [350, 92]].map(function (p, i) { return C(p[0], p[1], 4, ['#c0392b', '#2f6bb4', '#e8a33a', '#6a9a3a'][i % 4], 1); }).join('') + '</g>' +
    R(0, 160, 400, 140, K.body('#e0c896', { k: 0.1 }), 0, 1.3) + '<rect x="0" y="160" width="400" height="140" fill="' + K.pat('sand', '#a8844a', { op: 0.5 }) + '"/>' +
    R(30, 172, 14, 110, '#f4f0e6', 0, 1.2) + '<path d="M37 176 V278" stroke="#c8bca4" stroke-width="1" stroke-dasharray="4 3"/>' +
    runner(120, 270, 1.05, '#c0392b') + runner(200, 262, 1, '#2f6bb4') + runner(280, 276, 1.05, '#e8a33a') +
    /* koszorú betét */
    C(340, 54, 38, '#fffaf0', 1.6) + wreath(340, 56, 26) +
    L(40, 112, 30, 40, 'nézők a domboldalon', 'start') +
    L(37, 230, 60, 150, 'rajtkövek', 'start') +
    L(200, 196, 220, 140, 'futók', 'start') +
    L(310, 84, 276, 110, 'olajág-koszorú', 'end') +
    L(360, 230, 370, 270, 'futópálya', 'end'),
    'Futóverseny az ókori Olümpiában: futók a homokos pályán, a domboldalon nézők, a rajtnál kőből készült rajtvonal; a sarokban a győztes olajág-koszorúja');

  /* ---------- 5. Demokrácia ---------- */
  var p5 = K.svg(K.sky('#cfe4f4', '#f4efe2') +
    P('M0 190 C80 160 320 160 400 190 V300 H0 Z', K.body('#c8b890', { k: 0.12 }), 1.4) +
    temple(330, 120, 0.22) + '<path d="M260 124 C300 108 360 108 400 122" fill="none" stroke="' + INK + '" stroke-width="1.2"/>' +
    R(170, 150, 60, 40, K.body(STONE, { k: 0.15 }), 2, 1.4) + R(176, 140, 48, 10, K.body(STONE, { k: 0.15 }), 1, 1.3) +
    person(200, 142, 80, '#f4f0e6', { arm: 'up', hair: '#6a6a6a' }) + toga(200, 142, 80, '#c8a888') +
    person(50, 280, 70, '#e8dcc8', { arm: 'up' }) + person(90, 290, 74, '#d8c8b0') + person(130, 284, 70, '#e8dcc8', { arm: 'up', hair: '#8a6a3a' }) +
    person(270, 284, 72, '#d8c8b0', { arm: 'up' }) + person(310, 290, 74, '#e8dcc8', { hair: '#2a1a10' }) + person(350, 282, 70, '#d8c8b0', { arm: 'up' }) +
    /* cserépdarab betét */
    P('M24 40 L80 34 L92 60 L70 80 L30 74 Z', K.body(TERRA, { k: 0.2 }), 1.4) + T(58, 62, 'ΘΕΜΙΣ', { s: 11, w: 700, c: '#2a1a10', h: false }) +
    L(200, 70, 140, 30, 'szónok', 'end') +
    L(200, 170, 260, 200, 'szónoki emelvény', 'start') +
    L(130, 220, 140, 120, 'szavazás\nkézfeltartással', 'middle') +
    L(80, 36, 120, 60, 'cserépdarab\n(osztrakon)', 'start') +
    L(310, 104, 300, 50, 'Akropolisz', 'middle'),
    'Népgyűlés Athénban: a szónok kőemelvényen beszél, a polgárok kézfeltartással szavaznak, távolban az Akropolisz; a sarokban egy névvel ellátott cserépdarab');

  /* ---------- 6. Róma alapítása ---------- */
  var p6 = K.svg(K.sky('#f8dcb0', '#fdf2e0') +
    '<path d="M0 170 C40 120 80 130 110 150 C140 110 190 110 220 150 C250 120 300 110 340 150 C360 130 390 136 400 150 V200 H0 Z" fill="' + K.body('#a8b878', { k: 0.12 }) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    K.ground(200, { c: '#9ac06a', pat: 'grass' }) +
    '<path d="M0 270 C80 250 140 290 220 270 C300 250 340 280 400 266 V300 H0 Z" fill="' + K.grad('l', ['#7ab8e0', '#3f80b8']) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    /* fügefa */
    G(330, 200, 1.6, '<path d="M-4 0 L-3 -40 L4 -40 L5 0 Z" fill="#7a5233"/><path d="M-30 -40 C-40 -60 -20 -80 0 -74 C20 -84 44 -64 32 -42 C24 -30 -20 -30 -30 -40 Z" fill="' + K.ball('#5a8a3a', { k: 0.3 }) + '"/>') +
    /* farkas */
    G(170, 228, 1.2, '<path d="M-60 -10 C-60 -34 -30 -44 10 -40 L30 -52 L40 -58 L44 -48 L54 -42 L52 -34 L36 -30 C40 -16 34 0 26 2 L24 16 H16 L14 0 H-30 L-34 16 H-42 L-44 0 C-56 0 -62 -4 -60 -10 Z" fill="' + K.body('#8a7a6a', { k: 0.25 }) + '"/>' +
      '<path d="M-58 -20 C-76 -18 -80 -6 -86 0 C-74 -4 -64 -8 -56 -12 Z" fill="#7a6a5a"/><path d="M36 -56 L38 -66 L44 -56 Z" fill="#7a6a5a"/><circle cx="44" cy="-48" r="1.8" fill="' + INK + '"/>' +
      '<path d="M-20 0 q4 6 8 0 q4 6 8 0" fill="none"/>') +
    /* ikrek */
    G(150, 246, 1, '<ellipse cx="0" cy="0" rx="14" ry="8" fill="#f1c7a1"/><circle cx="-14" cy="-6" r="6" fill="' + K.ball('#f1c7a1', { k: 0.2 }) + '"/>') +
    G(186, 248, 1, '<ellipse cx="0" cy="0" rx="14" ry="8" fill="#f1c7a1"/><circle cx="14" cy="-6" r="6" fill="' + K.ball('#f1c7a1', { k: 0.2 }) + '"/>') +
    L(210, 172, 240, 100, 'anyafarkas', 'start') +
    L(140, 240, 90, 200, 'Romulus', 'end') +
    L(198, 244, 260, 214, 'Remus', 'start') +
    L(330, 130, 370, 80, 'fügefa', 'middle') +
    L(100, 282, 130, 290, 'Tiberis folyó', 'start') +
    L(160, 126, 120, 60, 'Róma dombjai', 'middle'),
    'A monda: a Tiberis partján, egy fügefa közelében egy anyafarkas táplálja Romulust és Remust; háttérben Róma dombjai');

  /* ---------- 7. Légiós ---------- */
  function legion(x, y, h) {
    var k = h / 100, g = K.human(x, y, h, { c: '#a8302a', p: '#a8302a', hair: '#3a2a1a', skin: '#e8b898' });
    /* lemezpáncél */
    g += '<g transform="translate(' + x + ' ' + y + ') scale(' + f1(k) + ')" stroke="' + INK + '" stroke-width="' + f1(1.2 / k) + '">';
    g += '<path d="M-12 -84 H12 L13 -56 H-13 Z" fill="' + K.body('#b8bcc2', { k: 0.3 }) + '"/>';
    g += '<path d="M-12 -78 H12 M-12.5 -72 H12.5 M-13 -66 H13 M-13 -60 H13" stroke-width="' + f1(1 / k) + '"/>';
    g += '<path d="M-10 -56 V-46 M-5 -56 V-44 M0 -56 V-44 M5 -56 V-44 M10 -56 V-46" stroke="#6a3a1a" stroke-width="' + f1(1.6 / k) + '"/>';
    /* sisak */
    g += '<path d="M-8 -96 C-9 -108 9 -108 8 -96 L11 -94 L-11 -94 Z" fill="' + K.body('#d8a84a', { k: 0.3 }) + '"/><path d="M-8 -96 L-8 -88 M8 -96 L8 -88" stroke-width="' + f1(2.4 / k) + '" stroke="#c8983a"/>';
    /* szandál */
    g += '<path d="M-11 -10 H-2 M2 -10 H11 M-11 -6 H-2 M2 -6 H11" stroke="#6a4a2a" stroke-width="' + f1(1.4 / k) + '"/>';
    g += '</g>';
    return g;
  }
  var p7 = K.svg(paper('#f4efe4') +
    K.shadow(190, 286, 60, 6) + legion(190, 284, 240) +
    /* pajzs */
    P('M60 100 Q100 90 140 100 V240 Q100 250 60 240 Z', K.body(RRED, { k: 0.25 }), 1.8) + C(100, 170, 12, K.ball(GOLD, { k: 0.3 }), 1.4) +
    '<path d="M70 120 H130 M70 220 H130 M100 110 V158 M100 182 V232" stroke="' + GOLD + '" stroke-width="3"/>' +
    '<path d="M76 150 l12 10 l-6 2 l14 12 M124 150 l-12 10 l6 2 l-14 12" stroke="' + GOLD + '" stroke-width="2.4" fill="none"/>' +
    /* dárda */
    '<path d="M258 30 L240 282" stroke="#7a5233" stroke-width="4"/><path d="M258 30 L259 80" stroke="#8a8e94" stroke-width="2.4"/>' + P('M256 20 L262 32 L254 34 Z', '#8a8e94', 1.2) +
    /* kard */
    R(218, 188, 10, 50, K.body('#6a4a2a'), 2, 1.2) + R(214, 182, 18, 8, GOLD, 2, 1.1) + C(223, 178, 4, GOLD, 1) +
    L(190, 30, 110, 34, 'sisak arcvédővel', 'end') +
    L(178, 100, 300, 104, 'lemezpáncél', 'start') +
    L(70, 200, 30, 270, 'pajzs (scutum)', 'start') +
    L(226, 214, 290, 230, 'kard (gladius)', 'start') +
    L(259, 60, 290, 60, 'dárda (pilum)', 'start') +
    L(200, 274, 280, 286, 'szöges szandál', 'start'),
    'Egy római légiós: sisak arcvédővel, lemezpáncél, vörös pajzs, rövid kard az oldalán, hajítódárda a kezében és szöges szandál');

  /* ---------- 8. Római út ---------- */
  function layer(y1, y2, c, pat, pc) {
    var d = 'M40 ' + y1 + ' Q200 ' + (y1 - 8) + ' 360 ' + y1 + ' V' + y2 + ' Q200 ' + (y2 - 8) + ' 40 ' + y2 + ' Z';
    return P(d, K.body(c, { k: 0.1 }), 1.3) + (pat ? '<path d="' + d + '" fill="' + K.pat(pat, pc || mix(c, -0.45), { op: 0.7, s: 1.2 }) + '"/>' : '');
  }
  var p8 = K.svg(K.sky('#d8ecf8', '#f6f2e6') +
    R(0, 150, 400, 150, K.body('#8a6a4a', { k: 0.1 }), 0, 1.3) + '<rect x="0" y="150" width="400" height="150" fill="' + K.pat('sand', '#5a3a22', { op: 0.5 }) + '"/>' +
    layer(250, 286, '#8a7a6a', 'stones', '#4a3a2a') +
    layer(214, 250, '#a8988a', 'dots', '#5a4a3a') +
    layer(186, 214, '#d8ccb0', 'sand', '#8a7a5a') +
    '<path d="M40 186 Q200 166 360 186 V160 Q200 140 40 160 Z" fill="' + K.body('#b8b0a0', { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M40 160 Q200 140 360 160 V186 Q200 166 40 186 Z" fill="' + K.pat('stones', '#5a5a5a', { op: 0.8, s: 1.6 }) + '"/>' +
    /* szegélykő, árkok */
    R(26, 150, 14, 40, K.body(STONE), 1, 1.3) + R(360, 150, 14, 40, K.body(STONE), 1, 1.3) +
    P('M0 150 H8 C10 170 22 172 26 150 Z', '#5a9ad8', 1.2) + P('M374 150 C378 172 390 170 392 150 H400 Z', '#5a9ad8', 1.2) +
    /* mérföldkő */
    P('M300 150 V60 Q314 52 328 60 V150 Z', K.body(STONE, { k: 0.25 }), 1.5) + T(314, 96, 'M P', { s: 12, w: 700, c: '#4a3a2a', h: false }) + T(314, 114, 'XII', { s: 12, w: 700, c: '#4a3a2a', h: false }) +
    /* esővíz */
    arr(160, 140, 60, 152, '#2f6bb4', 2) + arr(240, 140, 340, 152, '#2f6bb4', 2) +
    L(200, 160, 150, 40, 'kőlapok (domború felszín)', 'middle') +
    L(60, 200, 80, 201, 'kavics, homok és mész', 'start') +
    L(60, 233, 80, 234, 'zúzott kő mésszel', 'start') +
    L(60, 268, 80, 269, 'nagy kövek', 'start') +
    L(367, 160, 390, 120, 'szegélykő', 'end') +
    L(14, 156, 30, 130, 'árok', 'start') +
    L(314, 70, 340, 30, 'mérföldkő', 'middle') +
    L(110, 146, 110, 108, 'az esővíz lefolyik', 'middle'),
    'Egy római út keresztmetszete: alul nagy kövek, rajta zúzott kő mésszel, majd kavics, homok és mész, legfelül domború kőlapok; két oldalon szegélykő és vízelvezető árok, mellette mérföldkő');

  /* ---------- 9. Vízvezeték ---------- */
  function chanY(x) { return 80 + (x - 70) * (34 / 270); }
  var aq = '', ai;
  aq += P('M80 ' + f1(chanY(80) + 12) + ' L330 ' + f1(chanY(330) + 12) + ' V300 H80 Z', K.body(STONE, { k: 0.12 }), 1.4);
  aq += '<path d="M80 ' + f1(chanY(80) + 12) + ' L330 ' + f1(chanY(330) + 12) + ' V300 H80 Z" fill="' + K.pat('stones', '#7a6a4a', { op: 0.45 }) + '"/>';
  for (ai = 0; ai < 7; ai++) {
    var ax = 90 + ai * 34, ay = chanY(ax + 12) + 30;
    aq += '<path d="M' + ax + ' ' + f1(ay + 12) + ' A12 12 0 0 1 ' + (ax + 24) + ' ' + f1(ay + 12) + ' V300 H' + ax + ' Z" fill="#cfe6f4" stroke="' + INK + '" stroke-width="1.2"/>';
  }
  aq += P('M66 ' + f1(chanY(66) - 2) + ' L340 ' + f1(chanY(340) - 2) + ' L340 ' + f1(chanY(340) + 12) + ' L66 ' + f1(chanY(66) + 12) + ' Z', K.body('#b8ac94', { k: 0.15 }), 1.4);
  aq += '<path d="M66 ' + f1(chanY(66) + 1) + ' L340 ' + f1(chanY(340) + 1) + '" stroke="#3f80b8" stroke-width="3"/>';
  var p9 = K.svg(K.sky('#cfe6f4', '#eef6fa') + aq +
    '<path d="M0 70 C30 64 60 72 80 100 C100 140 120 240 160 250 H260 C290 250 300 220 320 210 H400 V300 H0 Z" fill="' + K.body('#a8b878', { k: 0.12 }) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    E(40, 76, 22, 6, '#5a9ad8', 1.2) +
    /* elosztó medence és házak */
    R(336, 104, 44, 106, K.body(MARB, { k: 0.15 }), 2, 1.4) + P('M332 104 L358 84 L384 104 Z', TERRA, 1.3) + R(350, 170, 16, 40, '#5a4a3a', 0, 1.1) +
    '<path d="M370 210 V236 H390" stroke="#5a5a5a" stroke-width="3" fill="none"/>' + E(390, 240, 10, 4, '#5a9ad8', 1) +
    arr(150, chanY(150) - 14, 250, chanY(250) - 14, '#2f6bb4', 2.2) +
    /* betét: a csatorna metszete */
    C(330, 48, 32, '#fffaf0', 1.6) + P('M308 34 V64 H352 V34 H344 V56 H316 V34 Z', K.body(STONE), 1.3) + R(316, 46, 28, 10, '#5a9ad8', 0, 1) + R(304, 28, 52, 6, K.body('#8a7a6a'), 1, 1.2) +
    L(40, 76, 30, 40, 'forrás', 'start') +
    L(200, chanY(200) - 14, 200, 64, 'enyhe lejtés', 'middle') +
    L(300, 36, 250, 26, 'a csatorna metszete', 'end') +
    L(174, 200, 200, 276, 'boltíves pillérek', 'middle') +
    L(358, 140, 300, 160, 'elosztó\nmedence', 'end') +
    L(390, 240, 336, 270, 'kutak, fürdők', 'end'),
    'Római vízvezeték: a forrásból a víz egy boltíves pilléreken futó, fedett csatornában enyhe lejtőn folyik a város elosztó medencéjéig; betétrajzon a csatorna metszete');

  /* ---------- 10. Pannonia ---------- */
  function tower(lon, lat) { var x = 20 + (lon - 16) * 52, y = 40 + (48.7 - lat) * 76; return R(f1(x - 4), f1(y - 8), 8, 10, '#e8dcc8', 0, 1) + P('M' + f1(x - 6) + ' ' + f1(y - 8) + ' L' + f1(x) + ' ' + f1(y - 14) + ' L' + f1(x + 6) + ' ' + f1(y - 8) + ' Z', RRED, 1); }
  var p10 = K.svg(paper('#f6f2e6') +
    K.huMap([
      { lon: 19.04, lat: 47.57, t: 'Aquincum (Budapest)', a: 'start', c: RRED },
      { lon: 16.62, lat: 47.23, t: 'Savaria (Szombathely)', a: 'start', c: RRED },
      { lon: 18.23, lat: 46.07, t: 'Sopianae (Pécs)', a: 'end', c: RRED },
      { lon: 17.63, lat: 47.69, t: 'Arrabona (Győr)', a: 'middle', c: RRED }
    ], { fill: '#efe6cc' }) +
    tower(19.0, 46.9) + tower(18.92, 46.7) + tower(18.88, 46.4) +
    T(100, 218, 'PANNONIA', { s: 15, w: 700, c: RRED }) +
    T(316, 160, 'a birodalmon kívül', { s: 12, c: '#5a4a3a' }) +
    T(200, 24, 'Pannonia, a római tartomány', { s: 14, w: 700 }) +
    L(178, 146, 250, 100, 'őrtornyok a Duna\nmentén (limes)', 'start'),
    'Magyarország vázlatos térképe: a Dunától nyugatra Pannonia római tartomány Aquincum, Savaria, Sopianae és Arrabona városokkal; a Duna mentén őrtornyok');

  /* ---------- 11. Aquincum ---------- */
  var p11 = K.svg(K.sky('#d8ecf8', '#f6f0e0') +
    '<path d="M0 120 C60 80 120 90 170 110 C220 80 300 70 400 110 V160 H0 Z" fill="' + K.body('#8aa86a', { k: 0.12 }) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M150 124 H400" stroke="#a89878" stroke-width="5"/>' + [160, 190, 220, 250, 280, 310, 340, 370].map(function (x) { return '<path d="M' + x + ' 124 V150" stroke="#a89878" stroke-width="5"/>'; }).join('') +
    K.ground(150, { c: '#c8c098', pat: 'sand' }) +
    '<rect x="0" y="272" width="400" height="28" fill="' + K.grad('l', ['#6ab0d8', '#3f80b8']) + '"/><path d="M0 272 H400" stroke="' + INK + '" stroke-width="1.3"/>' + T(200, 292, 'Duna', { s: 13, w: 700, c: '#ffffff' }) +
    /* amfiteátrum */
    E(90, 200, 80, 36, K.body(STONE, { k: 0.15 }), 1.6) + '<ellipse cx="90" cy="200" rx="80" ry="36" fill="' + K.pat('stones', '#7a6a4a', { op: 0.4 }) + '"/>' + E(90, 204, 54, 20, '#e8d8a8', 1.3) +
    '<g>' + [30, 50, 70, 90, 110, 130, 150].map(function (x) { return '<path d="M' + (x - 5) + ' ' + f1(200 + 36 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 90) / 80, 2))) - 2) + ' v-8 a5 5 0 0 1 10 0 v8" fill="#5a4a3a" stroke="' + INK + '" stroke-width=".8"/>'; }).join('') + '</g>' +
    /* oszlopos utca */
    R(176, 160, 100, 8, K.body(MARB), 0, 1.2) + [182, 202, 222, 242, 262].map(function (x) { return R(x, 168, 8, 70, MARB, 0, 1.1); }).join('') + R(170, 238, 112, 6, K.body(STONE), 0, 1.1) +
    /* fürdő */
    R(296, 180, 90, 60, K.body('#e8d8c0', { k: 0.12 }), 0, 1.4) + P('M292 180 L341 150 L390 180 Z', TERRA, 1.4) + '<path d="M316 240 V212 A10 10 0 0 1 336 212 V240 M346 240 V212 A10 10 0 0 1 366 212 V240" fill="#5a4a3a" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M370 150 c-4 -8 4 -10 0 -18" stroke="#9aa4ae" stroke-width="2" fill="none"/>' +
    person(232, 266, 40, '#f4f0e6') + toga(232, 266, 40, '#c8a888') + person(258, 266, 38, '#c8402a') + person(150, 262, 36, '#e8dcc8') +
    L(40, 190, 30, 130, 'amfiteátrum', 'start') +
    L(90, 210, 120, 254, 'aréna', 'start') +
    L(226, 164, 226, 96, 'oszlopos utca', 'middle') +
    L(330, 124, 330, 62, 'vízvezeték', 'middle') +
    L(341, 164, 380, 262, 'közfürdő', 'end'),
    'Aquincum vázlatos képe: amfiteátrum arénával, oszlopos utca, közfürdő, a háttérben a vízvezeték, előtérben a Duna');

  /* ---------- 12. Római fürdő, padlófűtés ---------- */
  var hyp = '', hi;
  for (hi = 74; hi < 366; hi += 24) hyp += R(hi, 192, 12, 78, K.body(TERRA, { k: 0.2 }), 0, 1.1) + '<rect x="' + hi + '" y="192" width="12" height="78" fill="' + K.pat('bricks', '#7a2a1a', { op: 0.6, s: 0.6 }) + '"/>';
  var p12 = K.svg('<rect width="400" height="300" fill="#efe6d4"/><rect width="400" height="180" fill="' + K.pat('stones', '#c8b898', { op: 0.5 }) + '"/>' +
    R(60, 192, 320, 78, '#3a2a22', 0, 1.3) + hyp +
    '<g>' + [100, 170, 240, 310].map(function (x) { return '<path d="M' + x + ' 236 c6 -10 14 -10 20 0 s14 10 20 0" stroke="#f08a24" stroke-width="2.2" fill="none" opacity=".9"/>'; }).join('') + '</g>' +
    arr(64, 250, 120, 250, '#f08a24', 2.6) +
    R(56, 180, 330, 12, K.body('#d8c8a8', { k: 0.15 }), 0, 1.4) +
    R(0, 270, 400, 30, K.body('#8a6a4a', { k: 0.1 }), 0, 1.3) +
    /* tűztér */
    R(6, 196, 54, 74, K.body('#a8988a'), 0, 1.4) + P('M14 270 V234 A19 19 0 0 1 52 234 V270 Z', '#2a1a10', 1.2) +
    '<path d="M20 268 C16 256 26 250 26 240 C32 250 36 254 34 268 Z M34 268 C32 258 40 254 42 246 C46 256 48 260 46 268 Z" fill="#f08a24" stroke="#a8401a" stroke-width="1"/>' +
    /* fal csövekkel, kémény */
    R(380, 30, 20, 240, K.body(STONE, { k: 0.15 }), 0, 1.3) + R(386, 40, 8, 150, '#3a2a22', 0, 1) + arr(390, 180, 390, 60, '#f08a24', 2) +
    '<path d="M390 34 c-6 -8 4 -12 -2 -20" stroke="#9aa4ae" stroke-width="2.4" fill="none"/>' +
    /* medence */
    P('M180 180 V140 H330 V180 Z', '#2a1a10', 1.2) + R(184, 146, 142, 34, K.grad('l', ['#8ac8ec', '#3f80b8']), 0, 1) +
    '<g>' + [210, 250, 296].map(function (x, i) { return C(x, 146, 7, K.ball('#e8b898', { k: 0.25 }), 1.1) + '<path d="M' + (x - 7) + ' 144 C' + (x - 7) + ' 136 ' + (x + 7) + ' 136 ' + (x + 7) + ' 144" fill="' + ['#3a2a1a', '#8a5a2a', '#2a1a10'][i] + '" stroke="' + INK + '" stroke-width="1"/>'; }).join('') + '</g>' +
    steam(240, 132, 2) +
    person(120, 180, 70, '#f4f0e6') +
    L(33, 210, 40, 160, 'tűztér', 'middle') +
    L(156, 262, 190, 284, 'téglaoszlopok', 'start') +
    L(250, 232, 230, 212, 'forró levegő', 'end') +
    L(260, 166, 250, 124, 'meleg vizű medence', 'middle') +
    L(390, 110, 370, 84, 'csövek a falban', 'end') +
    L(390, 30, 360, 22, 'kémény', 'end'),
    'Római fürdő metszete: a tűztérből a forró levegő a téglaoszlopokon álló padló alatt és a falban futó csöveken át áramlik, a meleg vizű medence fölött gőz száll');

  /* ---------- 13. Colosseum ---------- */
  function tierTop(x) { return x < 280 ? 70 : x < 320 ? 100 : x < 345 ? 150 : 200; }
  var col = P('M40 262 V70 H280 L290 100 H320 L330 150 H345 L352 200 H360 V262 Z', K.body('#d8c8a8', { k: 0.15 }), 1.6), cx;
  col += '<path d="M40 200 H360 M40 150 H345 M40 100 H320" stroke="' + INK + '" stroke-width="1.3"/>';
  for (cx = 48; cx < 352; cx += 24) {
    if (tierTop(cx + 10) <= 200) col += '<path d="M' + cx + ' 258 V222 A8 8 0 0 1 ' + (cx + 16) + ' 222 V258" fill="#5a4a3a" stroke="' + INK + '" stroke-width="1"/>';
    if (tierTop(cx + 10) <= 150) col += '<path d="M' + cx + ' 196 V170 A8 8 0 0 1 ' + (cx + 16) + ' 170 V196" fill="#5a4a3a" stroke="' + INK + '" stroke-width="1"/>';
    if (tierTop(cx + 10) <= 100) col += '<path d="M' + cx + ' 146 V120 A8 8 0 0 1 ' + (cx + 16) + ' 120 V146" fill="#5a4a3a" stroke="' + INK + '" stroke-width="1"/>';
    if (tierTop(cx + 10) <= 70) col += R(cx + 4, 80, 8, 10, '#5a4a3a', 0, 0.8);
  }
  var p13 = K.svg(K.sky('#f6dcb0', '#fdf2e0') + K.ground(262, { c: '#c8b890', pat: 'sand' }) + col +
    person(120, 284, 36, '#2f6bb4') + person(140, 286, 34, '#e8a33a') +
    L(70, 236, 30, 286, 'boltíves árkádok', 'start') +
    L(160, 70, 160, 36, 'négy szint magasan', 'middle') +
    L(330, 140, 376, 50, 'leomlott rész', 'end'),
    'A római Colosseum romos homlokzata négy szinttel és boltíves árkádsorokkal, előtte apró emberek');

  /* ---------- 14. Római számok ---------- */
  var RN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'], clock = '', ci;
  for (ci = 0; ci < 12; ci++) {
    var ca = -Math.PI / 2 + ci * Math.PI / 6;
    clock += T(f1(200 + Math.cos(ca) * 88), f1(156 + Math.sin(ca) * 88), RN[ci], { s: 15, w: 700, c: '#3a2a1a', h: false });
    clock += '<path d="M' + f1(200 + Math.cos(ca) * 104) + ' ' + f1(150 + Math.sin(ca) * 104) + ' L' + f1(200 + Math.cos(ca) * 112) + ' ' + f1(150 + Math.sin(ca) * 112) + '" stroke="' + INK + '" stroke-width="2"/>';
  }
  var p14 = K.svg(paper('#f4efe4') +
    C(200, 150, 120, K.body('#c8a868', { k: 0.25 }), 2) + C(200, 150, 114, '#fbf6ea', 1.4) + clock +
    '<path d="M200 150 L200 82 M200 150 L248 150" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' + C(200, 150, 5, INK, 1) +
    L(200, 64, 260, 20, 'XII = 12', 'start') +
    L(286, 156, 334, 210, 'III = 3', 'start') +
    L(200, 242, 250, 288, 'VI = 6', 'start') +
    L(112, 156, 70, 210, 'IX = 9', 'end') +
    L(244, 82, 330, 70, 'I = 1', 'start') +
    L(244, 228, 300, 262, 'V = 5', 'start') +
    L(126, 112, 70, 90, 'X = 10', 'end'),
    'Óralap római számokkal: XII, III, VI és IX kiemelve, mellettük a mai számjegyek');

  S.addFuzet({
    id: 'okori-gorogok-romaiak',
    order: 27,
    title: 'Ókori görögök és rómaiak',
    icon: '🏛️',
    color: '#7a4a1f',
    blurb: 'Olimpia, istenek, oszlopos templomok, légiósok és vízvezetékek – no meg Aquincum, a római város Budapest helyén!',
    cover: cover,
    links: [
      { href: '#/fuzetek/okori-egyiptom', label: '🏺 Füzet: Az ókori Egyiptom' },
      { href: '#/fuzetek/epitkezes', label: '🏗️ Füzet: Építkezés' },
      { href: '#/lecke/tori-alap/gorogok-romaiak', label: '🏛️ Görögök és rómaiak – történelem lecke' },
      { href: '#/lecke/tortenelem/okor', label: '📜 Az ókor – történelem lecke' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Kik voltak az ókori görögök?',
        text: [
          'Az ókori görögök **több mint 2500 éve** éltek a mai Görögország területén, a hegyes félszigeten és a sok kis **szigeten**. Mindenfelé tenger vette körül őket, ezért ügyes **hajósok** és kereskedők lettek.',
          'Nem egy nagy országban éltek, hanem sok kis **városállamban** (poliszban). A leghíresebb **Athén** és **Spárta** volt.',
          'Sok **olajfát** ültettek: az olívabogyóból olajat sajtoltak, ezt ették, ezzel világítottak a mécsesekben, és el is adták.'
        ],
        art: p1, caption: 'Egy görög tengerpart (vázlat).',
        tudtad: 'Az **alfabétum** (ábécé) szó a görög ábécé első két betűjének, az **alfának** és a **bétának** a nevéből született.'
      },
      {
        type: 'abra', title: 'Hogyan épült egy görög templom?',
        art: p2, caption: 'Egy görög templom homlokzata.',
        text: [
          'A görögök **márványból** építették templomaikat az istenek tiszteletére. Körben magas, **bordázott oszlopok** tartották a tetőt, fent háromszög alakú **oromzat** volt, tele szobrokkal.',
          'Athénban, az **Akropolisz** dombján áll a leghíresebb, a **Parthenón**. **Athéné** istennőnek, a város védőjének építették, belül óriási szobra állt.'
        ],
        extra: 'A görög építészet három oszloprendje a dór, az ión és a korinthoszi; a Parthenón dór rendű. Az oszlopok enyhén kihasasodnak (entázis), hogy messziről ne látsszanak elvékonyodónak.'
      },
      {
        type: 'kerdes', title: 'Kik voltak a görög istenek?',
        text: [
          'A görögök úgy hitték, hogy az istenek az **Olümposz** hegyén laknak. Úgy viselkedtek, mint az emberek: szerettek, veszekedtek, irigykedtek, de halhatatlanok voltak.',
          'A főisten **Zeusz** volt, aki villámokat szórt. Testvére, **Poszeidón** a tenger ura, háromágú szigonnyal. **Athéné** a bölcsesség istennője, jelképe a bagoly. **Hermész** szárnyas sarúban vitte az istenek üzeneteit.',
          'A **rómaiak** átvették a görög isteneket, de más nevet adtak nekik: Zeusz lett **Jupiter**, Poszeidón **Neptunus**, Athéné **Minerva**.'
        ],
        art: p3, caption: 'Az istenek jelképei.',
        tudtad: 'A bolygók nevét is római istenekről kaptuk: **Merkúr, Vénusz, Mars, Jupiter, Szaturnusz** és **Neptunusz**.'
      },
      {
        type: 'kerdes', title: 'Hogyan kezdődött az olimpia?',
        text: [
          'Az első feljegyzett olimpiai játékokat **Kr. e. 776-ban** rendezték **Olümpiában**, **Zeusz** tiszteletére. Ezután **négyévente** tartották meg, több mint ezer éven át.',
          'Volt futás, birkózás, ökölvívás, kocsiverseny, diszkosz- és gerelyhajítás. A győztes **olajág-koszorút** kapott. A játékok idejére a háborúzó városok is **fegyvernyugvást** kötöttek.',
          'A mai olimpiákat **1896** óta rendezik, az elsőt **Athénban**. Itt nyerte az első magyar olimpiai bajnoki címet **Hajós Alfréd** úszásban, a hideg tengervízben.'
        ],
        art: p4, caption: 'Futóverseny Olümpiában (vázlat).',
        tudtad: 'Az ókori olimpián **csak férfiak** versenyezhettek.'
      },
      {
        type: 'kerdes', title: 'Mi az a demokrácia?',
        text: [
          'A **demokrácia** görög szó, jelentése: **a nép uralma**. Athénban több mint 2500 éve a polgárok maguk döntöttek a város ügyeiről: összegyűltek a **népgyűlésen**, meghallgatták a **szónokokat**, és **kézfeltartással** szavaztak.',
          'Ez nagy újdonság volt! Akkoriban a legtöbb helyen egy király vagy néhány gazdag ember uralkodott.',
          'Az athéni demokrácia azért nem mindenkié volt: a **nők**, a **rabszolgák** és az idegenek **nem szavazhattak**.'
        ],
        art: p5, caption: 'Népgyűlés Athénban (vázlat).',
        tudtad: 'Ha valakit veszélyesnek tartottak, a polgárok **cserépdarabra** írták a nevét. Akire a legtöbben szavaztak, annak **10 évre** el kellett hagynia a várost.'
      },
      {
        type: 'kerdes', title: 'Hogyan született Róma?',
        text: [
          'A monda szerint **Róma** városát **Kr. e. 753-ban** alapította **Romulus**. Ő és ikertestvére, **Remus** kisbabaként a **Tiberis** folyóba került, de egy **anyafarkas** megtalálta és felnevelte őket.',
          'Felnőve várost akartak alapítani, de összevesztek. Romulus lett az első király, és róla kapta nevét **Róma**.',
          'A kis városból idővel hatalmas **birodalom** lett: a rómaiak uralták a Földközi-tenger egész partvidékét, és messze északra is eljutottak.'
        ],
        art: p6, caption: 'A farkas és az ikrek (a monda képe).',
        tudtad: 'Rómát a „**hét domb városának**” is nevezik, mert hét domb köré épült.'
      },
      {
        type: 'abra', title: 'Mit viselt a római légiós?',
        art: p7, caption: 'Egy római katona felszerelése.',
        text: [
          'A római hadsereg nagy egységeit **légióknak** hívták, katonáit **légiósoknak**. Fémből készült **sisakot** és **lemezpáncélt**, nagy, ívelt **pajzsot** viseltek.',
          'Fegyverük a **rövid kard** és a **hajítódárda** volt. Rengeteget meneteltek **szöges talpú szandálban**, és ők maguk építették a táborokat, utakat és hidakat is.'
        ],
        extra: 'A légió kb. 5000 nehézgyalogosból állt, 10 kohorszra, azon belül centuriákra tagolva. A „teknősbéka” (testudo) alakzatban a pajzsokat összeillesztve felülről és oldalról is védekeztek a nyílzápor ellen.'
      },
      {
        type: 'abra', title: 'Hogyan épült a római út?',
        art: p8, caption: 'Egy római út keresztmetszete.',
        text: [
          'A rómaiak több **réteget** raktak egymásra: alulra **nagy köveket**, rá **zúzott követ** és kavicsot **mésszel**, legfelülre szorosan illesztett **kőlapokat**. Az út közepe **domború** volt, hogy az esővíz az **árkokba** folyjon.',
          'Az utak mellett **mérföldkövek** mutatták a távolságot. A leghíresebb út a **Via Appia**, amelyet **Kr. e. 312-ben** kezdtek építeni.'
        ]
      },
      {
        type: 'abra', title: 'Hogyan jutott el a víz a városba?',
        art: p9, caption: 'Egy római vízvezeték működése.',
        text: [
          'A rómaiak a hegyekben fakadó **forrásokból** vezették a vizet a városokba. A víz egy fedett **csatornában** folyt, **enyhe lejtőn**, így szivattyú nélkül, **magától** haladt előre.',
          'Ahol völgyön kellett átkelni, magas **boltíves pilléreket** építettek. A városban az **elosztó medencéből** jutott a víz a **kutakba**, **fürdőkbe** és a gazdag házakba.'
        ],
        extra: 'Aquincum vízvezetéke kb. 5 km hosszan vitte a mai Római fürdő forrásainak vizét a település felé; pillérmaradványai ma is láthatók Óbudán, a Szentendrei út mentén.'
      },
      {
        type: 'kerdes', title: 'Mi volt Pannonia?',
        text: [
          'Kétezer éve a **Dunától nyugatra** eső terület, a mai **Dunántúl**, a Római Birodalomhoz tartozott. Ezt a tartományt **Pannoniának** hívták.',
          'A birodalom határa itt a **Duna** volt. A folyó mentén **őrtornyok** és katonai táborok sora vigyázott, ezt **limesnek** nevezték.',
          'Római városok épültek, amelyek ma is élnek: **Savaria** (Szombathely), **Sopianae** (Pécs), **Scarbantia** (Sopron), **Arrabona** (Győr) és **Aquincum** (Budapest).'
        ],
        art: p10, caption: 'Pannonia római városai.',
        tudtad: 'Pécsett, az egykori Sopianae helyén, festett ókeresztény **sírkamrák** maradtak fenn; ezek **2000 óta** a világörökség részei.'
      },
      {
        type: 'kerdes', title: 'Milyen volt az élet Aquincumban?',
        text: [
          '**Aquincum** a mai **Óbuda** helyén állt. A 2. század elején Pannonia egyik részének, **Alsó-Pannoniának** lett a fővárosa. Volt katonavárosa és **polgárvárosa** is.',
          'Volt két **amfiteátruma**, ahol gladiátorviadalokat rendeztek, több **fürdője**, piaca, temploma és oszlopos utcái. A vizet **vízvezeték** hozta.',
          'A romokat ma is meglátogathatod az **Aquincumi Múzeumban**.'
        ],
        art: p11, caption: 'Aquincum (vázlat).',
        tudtad: 'Aquincumban egy ókori **víziorgona** maradványait találták meg, amely **Kr. u. 228-ból** való. Ez a világ egyik legrégebbi, részben megmaradt orgonája.'
      },
      {
        type: 'abra', title: 'Hogyan fürödtek a rómaiak?',
        art: p12, caption: 'Római fürdő padlófűtéssel.',
        text: [
          'A rómaiak szerettek **közfürdőbe** járni: fürödtek, beszélgettek, tornáztak. Volt **hideg**, **langyos** és **forró** vizes terem.',
          'A meleget ügyes **padlófűtés** adta. A **tűztérben** égett a tűz, a forró levegő a **téglaoszlopokon** álló padló alatt, majd a **falban futó csöveken** át áramlott. Így melegedett a padló, a fal és a víz.'
        ]
      },
      {
        type: 'idovonal', title: 'Az ókor nagy eseményei',
        art: p13, caption: 'A Colosseum Rómában.',
        items: [
          { y: 'Kr. e. 776', t: 'Az első feljegyzett **olimpiai játékok** Olümpiában.' },
          { y: 'Kr. e. 753', t: 'A monda szerint **Romulus** megalapítja **Rómát**.' },
          { y: 'Kr. e. 447', t: 'Elkezdik építeni a **Parthenónt** Athénban.' },
          { y: 'Kr. e. 312', t: 'Megkezdik a **Via Appia** építését.' },
          { y: 'Kr. u. 79', t: 'A **Vezúv** kitörése betemeti **Pompejit**.' },
          { y: 'Kr. u. 80', t: 'Felavatják a **Colosseumot** Rómában.' },
          { y: 'Kr. u. 476', t: 'Véget ér a **Nyugatrómai Birodalom**.' },
          { y: '1896', t: 'Athénban megrendezik az első **újkori olimpiát**.' }
        ]
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '📅', t: 'A **július** hónap **Julius Caesarról**, az **augusztus** pedig **Augustus** császárról kapta a nevét.' },
          { icon: '🏃', t: 'A **maratoni futás** egy görög mondára emlékeztet: egy hírvivő Marathón mezejétől Athénig futott, hogy hírül vigye a győzelmet. Ma a táv **42,195 km**.' },
          { icon: '🏟️', t: 'A római **Colosseumban** kb. **50 000** néző fért el.' },
          { icon: '🕰️', t: 'A **római számokat** ma is használjuk: órákon, könyvfejezetek számozásánál, sőt a hónapokat is jelöljük velük.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Melyik isten tiszteletére rendezték az ókori olimpiai játékokat?', options: ['Poszeidón', 'Hermész', 'Zeusz', 'Apollón'], answer: 2, explain: 'Az olimpiai játékokat Olümpiában, Zeusz, a főisten tiszteletére rendezték.' },
      { q: 'Hol állt Aquincum, Pannonia egyik legfontosabb városa?', options: ['A mai Pécsen', 'A mai Budapesten', 'A mai Szegeden', 'A mai Debrecenben'], answer: 1, explain: 'Aquincum a mai Budapest, azon belül Óbuda helyén állt.' },
      { q: 'Hogyan jutott el a víz a római vízvezetékben a városig?', options: ['Szivattyúk nyomták', 'Lovak hordták hordóban', 'A szél fújta a csőben', 'Enyhe lejtőn folyt'], answer: 3, explain: 'A csatorna végig enyhén lejtett, így a víz magától folyt a városig.' },
      { q: 'Mennyit ér a római X szám?', options: ['10', '5', '50', '100'], answer: 0, explain: 'A római számokban I = 1, V = 5, X = 10, L = 50, C = 100.' },
      { q: 'A monda szerint kik alapították Rómát?', options: ['Romulus és Remus', 'Zeusz és Héra', 'Julius Caesar és Augustus', 'Athéné és Poszeidón'], answer: 0, explain: 'A monda szerint a farkas nevelte ikrek, Romulus és Remus alapították Rómát; a város Romulusról kapta a nevét.' },
      { q: 'Ki nyerte a magyarok első olimpiai bajnoki címét 1896-ban?', options: ['Puskás Ferenc', 'Hajós Alfréd', 'Papp László', 'Egerszegi Krisztina'], answer: 1, explain: 'Hajós Alfréd 1896-ban, Athénban nyert úszásban: ő volt az első magyar olimpiai bajnok.' }
    ],
    stickers: {
      read: { name: 'Görög oszlop', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><rect x="22" y="82" width="56" height="10" fill="#c8bca4"/><rect x="28" y="74" width="44" height="8" fill="#ece6d8"/><rect x="34" y="26" width="32" height="48" fill="#ece6d8"/><path d="M42 28 V72 M50 28 V72 M58 28 V72" stroke="#b8ae98" stroke-width="1.6"/><path d="M24 18 H76 V26 H24 Z" fill="#ece6d8"/><circle cx="26" cy="22" r="5" fill="#ece6d8"/><circle cx="74" cy="22" r="5" fill="#ece6d8"/><path d="M20 10 H80 V18 H20 Z" fill="#d8ccb4"/></g>' },
      quiz: { name: 'Olajág-koszorú', svg: '<g stroke="#2b2b2b" stroke-width="1.4"><path d="M30 80 C10 60 12 30 32 16 M70 80 C90 60 88 30 68 16" fill="none" stroke="#7a6a3a" stroke-width="3"/><g fill="#7a9a4a"><ellipse cx="18" cy="62" rx="9" ry="4" transform="rotate(-60 18 62)"/><ellipse cx="14" cy="44" rx="9" ry="4" transform="rotate(-90 14 44)"/><ellipse cx="20" cy="28" rx="9" ry="4" transform="rotate(-120 20 28)"/><ellipse cx="82" cy="62" rx="9" ry="4" transform="rotate(60 82 62)"/><ellipse cx="86" cy="44" rx="9" ry="4" transform="rotate(90 86 44)"/><ellipse cx="80" cy="28" rx="9" ry="4" transform="rotate(120 80 28)"/><ellipse cx="28" cy="72" rx="8" ry="3.6" transform="rotate(-30 28 72)"/><ellipse cx="72" cy="72" rx="8" ry="3.6" transform="rotate(30 72 72)"/></g><path d="M30 80 Q50 90 70 80" fill="none" stroke="#c0392b" stroke-width="3"/></g>' }
    }
  });
})();
