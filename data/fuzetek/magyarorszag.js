/* „Miért? Hogyan?” képes füzet – Magyarország csodái (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var RED = '#c8102e', GRN = '#3a7d44';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, rx, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.6) + '"/>'; }
  function C(x, y, r, f, sw) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#fbf6ea', mix(c || '#fbf6ea', -0.05)]) + '"/>'; }
  function f1(n) { return (+n).toFixed(1); }
  function arr(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  function water(y, c1, c2) { return '<rect x="0" y="' + y + '" width="400" height="' + (300 - y) + '" fill="' + K.grad('l', [c1 || '#7fb6de', c2 || '#3f7fb4']) + '"/><line x1="0" y1="' + y + '" x2="400" y2="' + y + '" stroke="' + INK + '" stroke-width="1.4"/>'; }
  function ripples(y, n, c) { var h = '', k; for (k = 0; k < n; k++) h += '<path d="M' + (20 + k * 380 / n) + ' ' + (y + (k % 3) * 12) + ' q8 -4 16 0 t16 0" fill="none" stroke="' + (c || '#ffffff') + '" stroke-width="1.2" opacity=".7"/>'; return h; }
  function sail(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-14 0 L14 0 L10 6 L-10 6 Z" fill="#8a5a2a" stroke="' + INK + '" stroke-width="1.2"/><path d="M0 -2 V-34" stroke="' + INK + '" stroke-width="1.4"/><path d="M1 -32 L14 -4 L1 -4 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1.2"/><path d="M-1 -26 L-10 -4 L-1 -4 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.2"/></g>';
  }
  /* Szent Korona (x = közép, y = abroncs alja, s = méret) */
  function crown(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-linejoin="round">' +
      '<path d="M-24 0 L-24 -12 L24 -12 L24 0 Z" fill="' + K.body('#e0b53a', { k: 0.3 }) + '" stroke-width="1.4"/>' +
      '<path d="M-22 -12 C-22 -34 22 -34 22 -12" fill="none" stroke="#c9961a" stroke-width="4"/><path d="M-22 -12 C-22 -34 22 -34 22 -12" fill="none" stroke="' + INK + '" stroke-width=".8"/>' +
      '<path d="M0 -36 V-12" stroke="#c9961a" stroke-width="4"/>' +
      '<path d="M-14 -12 L-11 -22 L-8 -12 M-4 -12 L0 -24 L4 -12 M8 -12 L11 -22 L14 -12" fill="#e0b53a" stroke-width="1"/>' +
      '<circle cx="-15" cy="-6" r="2.4" fill="#2f6bb4" stroke-width=".8"/><circle cx="0" cy="-6" r="2.8" fill="' + RED + '" stroke-width=".8"/><circle cx="15" cy="-6" r="2.4" fill="#2f6bb4" stroke-width=".8"/>' +
      '<g transform="rotate(-14 0 -36)"><path d="M-1.6 -50 h3.2 v4 h4 v3.2 h-4 v7 h-3.2 v-7 h-4 v-3.2 h4 Z" fill="#e0b53a" stroke-width="1"/></g>' +
      '<circle cx="0" cy="-36" r="3" fill="#e0b53a" stroke-width="1"/></g>';
  }
  /* Országház (x = a kupola tengelye, y = alapvonal, s = méret) */
  function parl(x, y, s, detail) {
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-linejoin="round">', k, sp = '', win = '';
    var STONE = K.body('#efe6d2', { k: 0.15 }), ROOF = K.body('#c0503a', { k: 0.2 });
    /* szárnyak */
    g += '<path d="M-180 0 V-76 H180 V0 Z" fill="' + STONE + '" stroke-width="1.6"/>';
    g += '<path d="M-184 -76 L-176 -94 H176 L184 -76 Z" fill="' + ROOF + '" stroke-width="1.4"/>';
    for (k = -8; k <= 8; k++) { if (Math.abs(k) < 2) continue; var sx = k * 21; sp += '<path d="M' + (sx - 3) + ' -94 L' + sx + ' -112 L' + (sx + 3) + ' -94 Z" fill="#efe6d2" stroke-width="1"/>'; }
    g += sp;
    /* sarok- és homlokzati tornyok */
    [-180, -120, 120, 180].forEach(function (tx) { g += '<path d="M' + (tx - 8) + ' -76 V-104 H' + (tx + 8) + ' V-76 Z" fill="' + STONE + '" stroke-width="1.3"/><path d="M' + (tx - 9) + ' -104 L' + tx + ' -128 L' + (tx + 9) + ' -104 Z" fill="' + ROOF + '" stroke-width="1.2"/>'; });
    /* középrész és kupola */
    g += '<path d="M-44 0 V-96 H44 V0 Z" fill="' + STONE + '" stroke-width="1.6"/>';
    g += '<path d="M-30 -96 V-120 H30 V-96 Z" fill="' + STONE + '" stroke-width="1.4"/>';
    g += '<path d="M-30 -120 C-30 -158 30 -158 30 -120 Z" fill="' + ROOF + '" stroke-width="1.6"/>';
    g += '<path d="M-14 -150 V-160 H14 V-150" fill="#efe6d2" stroke-width="1.2"/><path d="M-6 -160 L0 -200 L6 -160 Z" fill="#efe6d2" stroke-width="1.2"/>';
    g += '<path d="M-44 -96 L-40 -118 L-36 -96 M36 -96 L40 -118 L44 -96" fill="#efe6d2" stroke-width="1"/>';
    if (detail) {
      for (k = -7; k <= 7; k++) { if (Math.abs(k) < 2) continue; win += '<path d="M' + (k * 21 - 4) + ' -14 V-30 Q' + (k * 21) + ' -38 ' + (k * 21 + 4) + ' -30 V-14 Z M' + (k * 21 - 4) + ' -46 V-60 Q' + (k * 21) + ' -68 ' + (k * 21 + 4) + ' -60 V-46 Z" fill="#7f9bb5" stroke-width=".8"/>'; }
      for (k = -2; k <= 2; k++) win += '<path d="M' + (k * 14 - 5) + ' 0 V-28 Q' + (k * 14) + ' -38 ' + (k * 14 + 5) + ' -28 V0 Z" fill="#5a4a3a" stroke-width=".9"/><path d="M' + (k * 14 - 4) + ' -50 V-70 Q' + (k * 14) + ' -78 ' + (k * 14 + 4) + ' -70 V-50 Z" fill="#7f9bb5" stroke-width=".8"/>';
      for (k = -2; k <= 2; k++) win += '<path d="M' + (k * 11 - 3) + ' -100 V-112 Q' + (k * 11) + ' -118 ' + (k * 11 + 3) + ' -112 V-100 Z" fill="#7f9bb5" stroke-width=".7"/>';
      g += win;
    }
    return g + '</g>';
  }
  var cimerN = 0;
  /* Magyarország címere (x = közép, y = a pajzs teteje, s = méret) */
  function cimer(x, y, s) {
    var id = 'kf-magyarorszag-cimer' + (++cimerN), shield = 'M-50 0 H50 V80 C50 110 25 124 0 132 C-25 124 -50 110 -50 80 Z', g = '', k;
    g += '<defs><clipPath id="' + id + '"><path d="' + shield + '"/></clipPath></defs>';
    g += '<g clip-path="url(#' + id + ')">';
    for (k = 0; k < 8; k++) g += '<rect x="-50" y="' + f1(k * 16.5) + '" width="50" height="16.6" fill="' + (k % 2 ? '#f4f4f4' : RED) + '"/>';
    g += '<rect x="0" y="0" width="50" height="132" fill="' + RED + '"/>';
    g += '<path d="M0 132 V112 C2 100 10 96 16 104 C18 90 32 90 34 104 C40 96 50 100 50 108 V132 Z" fill="' + GRN + '" stroke="' + INK + '" stroke-width="1.2"/>';
    g += '<path d="M23 90 h4 v-34 h8 v-4 h-8 v-8 h10 v-4 h-10 v-8 h-4 v8 h-10 v4 h10 v8 h-8 v4 h8 Z" fill="#f4f4f4" stroke="' + INK + '" stroke-width="1"/>';
    g += '<path d="M14 94 L14 86 L18 90 L25 82 L32 90 L36 86 L36 94 Z" fill="#e0b53a" stroke="' + INK + '" stroke-width="1"/>';
    g += '</g><path d="' + shield + '" fill="none" stroke="' + INK + '" stroke-width="2"/><line x1="0" y1="0" x2="0" y2="132" stroke="' + INK + '" stroke-width="1.2"/>';
    g += crown(0, -2, 1.5);
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + g + '</g>';
  }
  function tulip(x, y, s, c) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.2" stroke-linejoin="round"><path d="M0 0 V24" stroke="' + GRN + '" stroke-width="2.4"/><path d="M0 22 C-12 14 -16 6 -14 0 C-6 6 -2 12 0 22 Z M0 22 C12 14 16 6 14 0 C6 6 2 12 0 22 Z" fill="' + GRN + '"/>' +
      '<path d="M-10 -16 C-12 -4 -6 4 0 4 C6 4 12 -4 10 -16 L5 -8 L0 -18 L-5 -8 Z" fill="' + (c || RED) + '"/></g>';
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(
    K.sky('#f4b67a', '#fde9c8') +
    K.sun(320, 60, 22) +
    '<path d="M0 150 C80 130 140 140 200 132 C260 126 330 140 400 128 L400 200 L0 200 Z" fill="#9db38a" opacity=".6"/>' +
    parl(200, 206, 0.82, true) +
    water(206, '#e8a87a', '#5a7fa8') +
    '<g opacity=".35" transform="translate(0 412) scale(1 -1)">' + parl(200, 206, 0.82, false) + '</g>' +
    ripples(222, 10) +
    sail(64, 262, 1.1) +
    '<rect x="0" y="0" width="400" height="10" fill="' + RED + '"/><rect x="0" y="10" width="400" height="8" fill="#ffffff"/><rect x="0" y="18" width="400" height="10" fill="' + GRN + '"/>' +
    tulip(30, 60, 1.1) + tulip(370, 168, 1.0, '#e0a020'),
    'Borító: az Országház naplementében a Duna partján, tükörképpel, vitorlással, piros-fehér-zöld csíkkal és népi tulipánokkal');

  /* ---------- 1. Térkép ---------- */
  function cn(x, y, t) { return T(x, y, t, { s: 10, c: '#7a7a7a', w: 700 }); }
  var p1 = K.svg(paper('#f3f7fb') +
    K.huMap([
      { lon: 19.04, lat: 47.5, t: 'Budapest', a: 'start', c: RED },
      { lon: 20.01, lat: 47.87, t: 'Kékes', a: 'end', c: '#7a5a2a' },
      { lon: 21.15, lat: 47.6, t: 'Hortobágy', a: 'start', c: '#2f7a3a' },
      { lon: 20.5, lat: 48.47, t: 'Aggtelek', a: 'end', c: '#6a4a8a' },
      { lon: 21.4, lat: 48.12, t: 'Tokaj', a: 'start', c: '#8a2a5a' },
      { lon: 17.24, lat: 46.79, t: 'Hévíz', a: 'end', c: '#2f6bb4' },
      { lon: 20.15, lat: 46.25, t: 'Szeged', a: 'start', c: '#7a7a7a' }
    ], { fill: '#eef3dc' }) +
    cn(46, 74, 'AUSZTRIA') + cn(150, 44, 'SZLOVÁKIA') + cn(366, 40, 'UKRAJNA') + cn(360, 206, 'ROMÁNIA') + cn(262, 282, 'SZERBIA') + cn(120, 284, 'HORVÁTORSZÁG') + cn(38, 238, 'SZLOVÉNIA') +
    T(14, 22, 'Magyarország és csodái', { a: 'start', w: 700, s: 13 }) +
    '<path d="M370 250 L378 270 L370 265 L362 270 Z" fill="' + INK + '"/>' + T(370, 246, 'É', { s: 11, w: 700 }),
    'Magyarország vázlatos térképe a Dunával, a Tiszával és a Balatonnal; jelölve Budapest, a Kékes, a Hortobágy, Aggtelek, Tokaj, Hévíz és Szeged, körben a hét szomszéd ország');

  /* ---------- 2. A Balaton felülről ---------- */
  var LAKE = 'M28 236 C44 226 60 220 70 216 C90 210 106 206 120 202 C140 196 156 190 170 184 C184 178 196 174 205 170 C212 172 216 182 222 188 C228 194 234 194 238 186 C242 176 242 168 248 160 C262 150 270 146 280 140 C294 132 306 124 320 116 C334 108 344 100 352 94 C360 88 366 82 372 78 C380 80 384 86 380 92 C372 100 364 106 356 114 C344 124 334 130 322 136 C308 144 296 152 286 158 C272 166 264 172 256 178 C250 184 246 194 240 200 C234 204 230 206 226 206 C212 208 200 208 190 210 C176 214 162 218 150 222 C136 228 122 232 110 236 C96 242 84 246 70 250 C58 254 48 256 40 256 C30 256 24 248 28 236 Z';
  var vine = '';
  [[150, 168], [182, 152], [126, 178], [300, 112], [332, 92]].forEach(function (v) { var q, x = v[0], y = v[1]; vine += '<path d="M' + (x - 14) + ' ' + (y - 12) + ' l26 -10 l4 10 l-26 10 Z" fill="#a8c878" stroke="#5a7a3a" stroke-width=".8"/>'; for (q = 0; q < 4; q++) vine += '<path d="M' + (x - 13 + q) + ' ' + (y - 10 + q * 2.4) + ' l26 -10" stroke="#4a7a2a" stroke-width="1.2" stroke-dasharray="2 2"/>'; });
  var p2 = K.svg(
    '<rect width="400" height="300" fill="' + K.grad('l', ['#cfe3b0', '#b7d397']) + '"/>' +
    '<rect width="400" height="300" fill="' + K.pat('grass', '#6a9a4a', { op: 0.25 }) + '"/>' +
    vine +
    '<path d="M0 282 C10 276 18 270 24 262 C28 256 30 252 32 250" fill="none" stroke="#3f7fb4" stroke-width="3"/>' +
    '<ellipse cx="16" cy="272" rx="14" ry="8" fill="#9cc7a0" stroke="' + INK + '" stroke-width="1"/><path d="M8 270 l3 -6 M14 272 l2 -7 M20 270 l3 -6" stroke="#3a6a3a" stroke-width="1.2"/>' +
    P(LAKE, K.grad('l', ['#8cc6e8', '#4c97c8']), 1.8) +
    '<path d="M60 236 q6 -3 12 0 M150 208 q6 -3 12 0 M300 140 q6 -3 12 0 M200 196 q6 -3 12 0" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".8"/>' +
    '<ellipse cx="236" cy="198" rx="5" ry="3" fill="#2f6b9a" opacity=".8"/>' +
    P('M300 150 C306 180 316 220 330 286', 'none', 3, ' stroke-linecap="round"') + '<path d="M300 150 C306 180 316 220 330 286" fill="none" stroke="#3f7fb4" stroke-width="2"/>' +
    P('M80 204 L92 172 L110 172 L122 200 Z', K.body('#6a7a4a', { k: 0.25 }), 1.5) + '<path d="M92 172 H110" stroke="' + INK + '" stroke-width="2"/>' +
    P('M210 168 C212 160 222 156 230 160 C236 164 240 172 238 180 C230 176 220 174 210 168 Z', K.body('#8aae6a'), 1.2) + '<path d="M224 162 v-8 l4 -2 v10" fill="#efe6d2" stroke="' + INK + '" stroke-width="1"/>' +
    '<rect x="258" y="138" width="8" height="8" fill="#efe6d2" stroke="' + INK + '" stroke-width="1"/><rect x="268" y="134" width="8" height="8" fill="#efe6d2" stroke="' + INK + '" stroke-width="1"/>' +
    '<rect x="300" y="156" width="8" height="8" fill="#efe6d2" stroke="' + INK + '" stroke-width="1"/><rect x="290" y="160" width="8" height="8" fill="#efe6d2" stroke="' + INK + '" stroke-width="1"/>' +
    '<rect x="30" y="224" width="8" height="8" fill="#efe6d2" stroke="' + INK + '" stroke-width="1"/>' +
    sail(160, 212, 0.45) + sail(320, 128, 0.4) +
    T(200, 24, 'A Balaton felülről (vázlat)', { w: 700 }) +
    '<path d="M370 240 L378 260 L370 255 L362 260 Z" fill="' + INK + '"/>' + T(370, 236, 'É', { s: 11, w: 700 }) +
    L(34, 228, 40, 190, 'Keszthely', 'middle') +
    L(101, 172, 104, 140, 'Badacsony\n(tanúhegy)', 'middle') +
    L(224, 168, 190, 120, 'Tihanyi-félsziget\n(apátság)', 'middle') +
    L(266, 140, 286, 92, 'Balatonfüred', 'middle') +
    L(236, 198, 236, 250, 'Tihanyi-kút:\na legmélyebb rész', 'middle') +
    L(298, 162, 352, 186, 'Siófok', 'start') +
    L(318, 230, 340, 230, 'Sió', 'start') +
    L(16, 268, 54, 290, 'Zala és Kis-Balaton: itt folyik be', 'start') +
    L(160, 206, 150, 260, 'vitorlás', 'middle'),
    'A Balaton vázlata felülről: Keszthely, Badacsony, Tihanyi-félsziget, Balatonfüred, Siófok, a Tihanyi-kút, a befolyó Zala és a kifolyó Sió');

  /* ---------- 3. Miért meleg a víz? – mélységi metszet ---------- */
  var ruler = '', m;
  for (m = 0; m <= 12; m += 3) ruler += '<line x1="374" y1="' + (72 + m * 16) + '" x2="384" y2="' + (72 + m * 16) + '" stroke="' + INK + '" stroke-width="1.4"/>' + T(370, 76 + m * 16, m + ' m', { s: 10.5, a: 'end' });
  var p3 = K.svg(K.sky('#cfe8fb', '#f3f9fd') +
    K.sun(56, 36, 16) +
    '<path d="M0 72 H400 V300 H0 Z" fill="' + K.grad('l', ['#7cc0e6', '#2f6b9a']) + '"/>' +
    '<path d="M0 60 L40 72 C70 84 96 104 120 125 L290 125 C300 125 306 140 310 180 C314 230 316 262 322 270 L336 270 C344 262 346 230 350 180 C354 140 360 125 370 125 L400 125 L400 300 L0 300 Z" fill="' + K.grad('l', ['#b89a6a', '#7a5a3a']) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M0 60 L40 72 C70 84 96 104 120 125 L290 125 C300 125 306 140 310 180 C314 230 316 262 322 270 L336 270 C344 262 346 230 350 180 C354 140 360 125 370 125 L400 125 L400 300 L0 300 Z" fill="' + K.pat('sand', '#4a3626', { op: 0.3 }) + '"/>' +
    '<line x1="0" y1="72" x2="400" y2="72" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M90 50 L110 120 M120 52 L140 122 M150 54 L170 122 M180 56 L200 122 M210 56 L230 122" stroke="#ffd23f" stroke-width="2.4" stroke-dasharray="6 5" opacity=".9"/>' +
    K.human(64, 92, 29, { c: '#f0a040', p: '#3d4a66' }) + K.human(48, 84, 20, { c: RED, p: '#3d4a66', hair: '#c9861a' }) +
    arr(250, 74, 250, 123, '#1d1d1d', 1.6) + arr(250, 123, 250, 74, '#1d1d1d', 1.6) +
    '<line x1="378" y1="72" x2="378" y2="264" stroke="' + INK + '" stroke-width="1.6"/>' + ruler +
    sail(300, 72, 0.55) +
    L(150, 100, 150, 160, 'a napfény\nlátja az alját', 'middle') +
    L(250, 100, 214, 186, 'átlagosan\nkb. 3 m mély', 'middle') +
    L(330, 260, 260, 236, 'Tihanyi-kút:\nkb. 12 m', 'end') +
    L(66, 66, 98, 36, 'felnőtt\n(1,8 m)', 'start') +
    L(200, 126, 140, 268, 'puha iszap a fenéken', 'middle'),
    'A Balaton mélységi metszete: a part közelében sekély, átlagosan kb. 3 méter mély, a Tihanyi-kútnál kb. 12 méter; a napfény átmelegíti a sekély vizet');

  /* ---------- 4. A Duna útja ---------- */
  var DUNA = 'M24 100 C60 92 90 84 120 86 C135 87 140 90 146 92 C170 96 186 92 198 100 C206 112 202 140 204 168 C206 200 214 214 240 222 C266 230 280 248 300 244 C322 240 336 222 352 210 C360 204 368 202 374 200';
  var p4 = K.svg(paper('#eef4e6') +
    '<path d="M70 70 L86 44 L100 64 L116 36 L134 62 L148 46 L160 72 Z" fill="' + K.body('#c9d1db') + '" stroke="' + INK + '" stroke-width="1.3"/><path d="M110 42 L116 36 L122 44 Z M82 50 L86 44 L90 52 Z" fill="#ffffff"/>' +
    '<path d="M222 46 C262 30 300 40 322 70 C334 90 340 120 336 150" fill="none" stroke="#9a8a6a" stroke-width="10" stroke-linecap="round" opacity=".55"/>' +
    '<rect x="370" y="150" width="30" height="110" fill="' + K.grad('l', ['#5aa0d0', '#2f6b9a']) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="' + DUNA + '" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="' + DUNA + '" fill="none" stroke="#4c97c8" stroke-width="4.5" stroke-linecap="round"/>' +
    '<path d="M352 210 L372 188 M352 210 L374 214" stroke="#4c97c8" stroke-width="3"/>' +
    '<path d="M24 100 m-6 -6 l6 6 l6 -6" fill="none" stroke="' + INK + '" stroke-width="1"/>' + K.tree(20, 96, 0.4, 'fenyo') + K.tree(34, 94, 0.35, 'fenyo') +
    C(120, 86, 4.5, RED, 1.2) + C(146, 92, 4.5, RED, 1.2) + C(204, 140, 6, RED, 1.4) + C(240, 222, 4.5, RED, 1.2) +
    T(120, 76, 'Bécs', { s: 11, w: 700 }) + T(150, 110, 'Pozsony', { s: 11, w: 700 }) + T(214, 144, 'Budapest', { s: 12, w: 700, a: 'start' }) + T(232, 240, 'Belgrád', { s: 11, w: 700, a: 'end' }) +
    T(60, 130, 'Németország', { s: 9.5, c: '#7a7a7a' }) + T(96, 116, 'Ausztria', { s: 9.5, c: '#7a7a7a' }) + T(196, 80, 'Szlovákia', { s: 9.5, c: '#7a7a7a' }) + T(240, 180, 'Magyarország', { s: 10, c: '#3a6a3a', w: 700 }) + T(160, 220, 'Horvátország', { s: 9.5, c: '#7a7a7a' }) + T(214, 270, 'Szerbia', { s: 9.5, c: '#7a7a7a' }) + T(306, 196, 'Románia', { s: 9.5, c: '#7a7a7a' }) + T(352, 262, 'Bulgária', { s: 9.5, c: '#7a7a7a' }) +
    L(24, 100, 24, 150, 'forrás: Fekete-erdő', 'start') +
    L(198, 104, 236, 104, 'Dunakanyar', 'start') +
    L(300, 244, 318, 272, 'Vaskapu-\nszoros', 'start') +
    L(364, 206, 390, 236, 'delta', 'end') +
    L(386, 156, 386, 120, 'Fekete-\ntenger', 'end') +
    L(116, 44, 70, 22, 'Alpok', 'end') + L(300, 52, 330, 24, 'Kárpátok', 'start'),
    'A Duna útja a németországi Fekete-erdőtől Bécsen, Pozsonyon, Budapesten és Belgrádon át a Fekete-tengerig; útközben a Dunakanyar és a Vaskapu-szoros');

  /* ---------- 5. A Lánchíd ---------- */
  function tower(x) {
    return R(x - 26, 206, 52, 52, K.body('#d8cdb6'), 2, 1.6) +
      '<path d="M' + (x - 24) + ' 206 V104 H' + (x + 24) + ' V206 Z M' + (x - 12) + ' 206 V158 C' + (x - 12) + ' 142 ' + (x + 12) + ' 142 ' + (x + 12) + ' 158 V206 Z" fill="' + K.body('#e8dfca', { k: 0.18 }) + '" stroke="' + INK + '" stroke-width="1.6" fill-rule="evenodd"/>' +
      R(x - 28, 98, 56, 8, '#d8cdb6', 1, 1.4) + R(x - 24, 92, 48, 6, '#e8dfca', 1, 1.2) +
      '<path d="M' + (x - 18) + ' 116 h36 M' + (x - 18) + ' 130 h36" stroke="#9a8a6a" stroke-width="1"/>';
  }
  var hang = '', hx;
  for (hx = 146; hx <= 254; hx += 9) { var cy = 112 + 74 * (1 - Math.pow((hx - 200) / 56, 2)); hang += '<line x1="' + hx + '" y1="' + f1(cy) + '" x2="' + hx + '" y2="194" stroke="' + INK + '" stroke-width="1"/>'; }
  for (hx = 26; hx <= 92; hx += 11) hang += '<line x1="' + hx + '" y1="' + f1(186 - (hx - 20) * 74 / 80) + '" x2="' + hx + '" y2="194" stroke="' + INK + '" stroke-width="1"/>';
  for (hx = 312; hx <= 376; hx += 11) hang += '<line x1="' + hx + '" y1="' + f1(112 + (hx - 304) * 74 / 80) + '" x2="' + hx + '" y2="194" stroke="' + INK + '" stroke-width="1"/>';
  var CHAIN = 'M18 188 L96 112 M144 112 Q200 260 256 112 M304 112 L382 188';
  var p5 = K.svg(K.sky('#d6e9f8', '#f5f9fc') +
    '<path d="M0 150 C10 120 30 96 60 90 L120 92 L120 196 L0 196 Z" fill="' + K.body('#9db38a') + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    R(14, 58, 80, 34, K.body('#efe6d2'), 1, 1.3) + '<path d="M42 58 C42 40 66 40 66 58 Z" fill="' + K.body('#5a8a7a') + '" stroke="' + INK + '" stroke-width="1.3"/><path d="M54 44 V32" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M20 70 v12 M30 70 v12 M78 70 v12 M88 70 v12" stroke="#7f9bb5" stroke-width="3"/>' +
    water(214, '#7fb6de', '#3f7fb4') + ripples(232, 8) +
    tower(120) + tower(280) +
    R(0, 192, 400, 8, K.body('#7a7a72'), 0, 1.4) +
    hang +
    '<path d="' + CHAIN + '" fill="none" stroke="' + INK + '" stroke-width="5"/>' +
    '<path d="' + CHAIN + '" fill="none" stroke="#8a9aa8" stroke-width="2.6" stroke-dasharray="5 2"/>' +
    R(18, 176, 34, 16, K.body('#d8cdb6'), 1, 1.3) +
    P('M22 176 C22 166 28 162 34 164 C36 156 46 156 48 164 L48 176 Z', K.body('#c9b89a'), 1.2) + '<path d="M38 162 C34 158 34 152 40 152 C46 152 48 158 44 162" fill="#b8a888" stroke="' + INK + '" stroke-width="1"/>' +
    L(54, 60, 40, 26, 'Budavári Palota', 'start') +
    L(36, 166, 14, 136, 'kőoroszlán', 'start') +
    L(120, 150, 156, 50, 'kőtorony\nkapuval', 'start') +
    L(340, 146, 360, 120, 'lánc', 'start') +
    L(236, 144, 248, 70, 'függesztő-\nrudak', 'middle') +
    L(330, 196, 344, 230, 'úttest', 'start') +
    L(280, 240, 330, 270, 'pillér', 'start') +
    L(180, 250, 140, 280, 'Duna', 'end'),
    'A Széchenyi Lánchíd oldalnézetből: két kőtorony kapuval, láncok, függesztőrudak, úttest, pillérek, kőoroszlán, háttérben a Budavári Palota');

  /* ---------- 6. Az Országház ---------- */
  var p6 = K.svg(K.sky('#cfe3f5', '#f4f8fc') +
    parl(200, 236, 1, true) +
    water(236, '#7fb6de', '#3f7fb4') + ripples(250, 8) +
    '<path d="M20 286 H380" stroke="' + INK + '" stroke-width="1.2"/><path d="M20 280 V292 M380 280 V292" stroke="' + INK + '" stroke-width="1.2"/>' +
    T(200, 282, 'kb. 268 méter hosszú', { s: 12, w: 700 }) +
    C(348, 54, 40, '#fffdf5', 1.6) + crown(348, 74, 1.2) +
    L(196, 92, 140, 30, 'kupola:\n96 méter magas', 'end') +
    L(116, 120, 96, 84, 'csúcsos\ntornyocskák', 'end') +
    L(98, 210, 60, 250, 'csúcsíves ablakok', 'middle') +
    L(330, 138, 336, 116, 'tetőzet', 'end') +
    L(354, 20, 300, 24, 'ferde kereszt', 'end') +
    L(322, 66, 292, 60, 'Szent Korona', 'end'),
    'Az Országház homlokzata a Duna felől: középen a 96 méter magas kupola, csúcsos tornyocskák, csúcsíves ablakok; a sarokban a Szent Korona ferde kereszttel');

  /* ---------- 7. A Hortobágy ---------- */
  var p7 = K.svg(K.sky('#a9d2f0', '#fbf1d8') +
    '<path d="M0 196 H400" stroke="#d6c08a" stroke-width="6" opacity=".6"/>' +
    '<path d="M358 188 q5 -3 10 0 t10 0 t10 0 M362 182 q5 -3 10 0 t10 0" fill="none" stroke="#ffffff" stroke-width="1.5" opacity=".9"/>' +
    K.tree(386, 196, 0.4) + '<g opacity=".35" transform="translate(0 388) scale(1 -1)">' + K.tree(386, 196, 0.4) + '</g>' +
    /* Kilenclyukú híd a távolban */
    '<path d="M188 196 V186 H292 V196 ' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { var x = 290 - k * 11.4; return 'L' + f1(x) + ' 196 Q' + f1(x - 5.2) + ' 188 ' + f1(x - 10.4) + ' 196'; }).join(' ') + ' Z" fill="#efe6d2" stroke="' + INK + '" stroke-width="1"/>' +
    K.ground(200, { c: '#c9c27a', pat: 'grass' }) +
    /* darvak */
    '<path d="M250 40 l8 4 l8 -4 M268 52 l8 4 l8 -4 M286 64 l8 4 l8 -4 M232 52 l8 4 l8 -4 M214 64 l8 4 l8 -4" fill="none" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round"/>' +
    /* gémeskút */
    '<path d="M104 236 L108 120 L102 106 M108 120 L114 106" fill="none" stroke="#6a4a2a" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M104 236 L108 120 L102 106 M108 120 L114 106" fill="none" stroke="#a8743a" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M60 150 L200 58" stroke="#6a4a2a" stroke-width="5" stroke-linecap="round"/><path d="M60 150 L200 58" stroke="#a8743a" stroke-width="2.4" stroke-linecap="round"/>' +
    R(50, 146, 18, 16, K.body('#8a8a80'), 2, 1.3) +
    '<path d="M200 58 V210" stroke="#6a4a2a" stroke-width="2.4"/>' +
    P('M192 208 L208 208 L206 222 L194 222 Z', K.body('#a8743a'), 1.3) +
    R(178, 220, 44, 26, K.body('#a8743a', { k: 0.15 }), 2, 1.5) + '<path d="M178 228 H222 M178 236 H222" stroke="#6a4a2a" stroke-width="1"/>' +
    /* szürke marha */
    K.shadow(290, 262, 42, 5) +
    '<path d="M260 240 v20 M272 242 v20 M304 242 v20 M316 240 v20" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M260 240 v20 M272 242 v20 M304 242 v20 M316 240 v20" stroke="#cfcfc6" stroke-width="2.6" stroke-linecap="round"/>' +
    '<ellipse cx="288" cy="232" rx="36" ry="16" fill="' + K.body('#d8d8ce') + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M252 226 C246 232 246 244 248 252" fill="none" stroke="' + INK + '" stroke-width="1.6"/>' +
    P('M318 226 C326 214 338 212 344 218 C348 226 342 236 334 236 C328 236 322 234 318 230 Z', K.body('#cfcfc6'), 1.5) + '<ellipse cx="346" cy="228" rx="4" ry="5" fill="#5a5a52" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M332 216 C320 208 316 194 326 184 M338 216 C350 206 358 192 350 182" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M332 216 C320 208 316 194 326 184 M338 216 C350 206 358 192 350 182" fill="none" stroke="#f4ecd8" stroke-width="2" stroke-linecap="round"/>' +
    /* racka juh */
    '<path d="M44 270 v14 M54 272 v12 M70 272 v12 M80 270 v14" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
    '<ellipse cx="62" cy="262" rx="26" ry="13" fill="' + K.pat('fur', '#6a6a60', { op: 0.6 }) + '" stroke="' + INK + '" stroke-width="1.5"/><ellipse cx="62" cy="262" rx="26" ry="13" fill="#f2ede0" opacity=".55"/>' +
    P('M84 254 C90 248 98 250 98 258 C98 264 92 266 86 264 Z', '#3a3a34', 1.3) +
    '<path d="M88 250 l-4 -6 l6 -2 l-4 -6 l6 -2 l-4 -6 M94 250 l4 -6 l-6 -2 l4 -6 l-6 -2 l4 -6" fill="none" stroke="#6a4a2a" stroke-width="2" stroke-linejoin="round"/>' +
    L(132, 104, 150, 30, 'gém', 'end') +
    L(108, 170, 130, 186, 'ágas', 'start') +
    L(56, 154, 20, 120, 'kolonc (súly)', 'start') +
    L(194, 214, 160, 214, 'vödör', 'end') +
    L(206, 240, 206, 272, 'káva (a kút pereme)', 'middle') +
    L(318, 236, 340, 272, 'szürke marha', 'middle') +
    L(80, 254, 40, 216, 'racka juh', 'middle') +
    L(240, 190, 232, 138, 'Kilenclyukú híd', 'middle') +
    L(266, 48, 300, 24, 'darvak', 'start') +
    L(372, 186, 392, 152, 'délibáb', 'end'),
    'A hortobágyi puszta: gémeskút (gém, ágas, kolonc, vödör, káva), szürke marha, racka juh, a Kilenclyukú híd, darvak és délibáb');

  /* ---------- 8. A cseppkőbarlang ---------- */
  var drops = '', st = '', k;
  [[40, 0], [78, 6], [150, 4], [220, 2], [262, 8], [340, 4]].forEach(function (d) { drops += '<path d="M' + d[0] + ' ' + (10 + d[1]) + ' q-5 9 0 12 q5 -3 0 -12 Z" fill="#6aa8d8" stroke="#2f6b9a" stroke-width=".8"/>'; });
  [[54, 100, 22], [92, 104, 34], [170, 100, 26], [208, 104, 40], [248, 100, 18], [358, 104, 30]].forEach(function (s) { st += P('M' + (s[0] - 7) + ' ' + s[1] + ' C' + (s[0] - 4) + ' ' + (s[1] + s[2] * 0.6) + ' ' + (s[0] - 1) + ' ' + (s[1] + s[2]) + ' ' + s[0] + ' ' + (s[1] + s[2]) + ' C' + (s[0] + 1) + ' ' + (s[1] + s[2]) + ' ' + (s[0] + 4) + ' ' + (s[1] + s[2] * 0.6) + ' ' + (s[0] + 7) + ' ' + s[1] + ' Z', K.body('#e8d6b4', { k: 0.25 }), 1.2); });
  [[92, 250, 28], [170, 250, 22], [248, 250, 16], [358, 252, 20]].forEach(function (s) { st += P('M' + (s[0] - 12) + ' ' + s[1] + ' C' + (s[0] - 8) + ' ' + (s[1] - s[2] * 0.6) + ' ' + (s[0] - 4) + ' ' + (s[1] - s[2]) + ' ' + s[0] + ' ' + (s[1] - s[2]) + ' C' + (s[0] + 4) + ' ' + (s[1] - s[2]) + ' ' + (s[0] + 8) + ' ' + (s[1] - s[2] * 0.6) + ' ' + (s[0] + 12) + ' ' + s[1] + ' Z', K.body('#e8d6b4', { k: 0.25 }), 1.2); });
  var p8 = K.svg(
    K.sky('#cfe8fb', '#eaf4fb', [400, 40]) + drops +
    '<rect y="30" width="400" height="12" fill="#7aa84a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<rect y="42" width="400" height="258" fill="' + K.grad('l', ['#c9bfa8', '#a8987a']) + '"/>' +
    '<rect y="42" width="400" height="258" fill="' + K.pat('bricks', '#6a5a40', { op: 0.25, s: 1.4 }) + '"/>' +
    '<path d="M60 48 v40 M150 46 v44 M262 50 v40" stroke="#4c97c8" stroke-width="1.6" stroke-dasharray="3 4"/>' +
    /* barlangüreg */
    '<path d="M0 108 C40 96 80 104 120 98 C170 92 220 106 270 98 C320 92 360 102 400 100 L400 262 C360 258 320 266 270 260 C220 254 170 264 120 258 C80 254 40 262 0 258 Z" fill="' + K.grad('l', ['#4a3e34', '#2e2620']) + '" stroke="' + INK + '" stroke-width="1.8"/>' +
    '<path d="M0 252 C40 246 80 256 120 250 C170 244 220 256 270 250 C320 246 360 254 400 250 L400 262 C360 258 320 266 270 260 C220 254 170 264 120 258 C80 254 40 262 0 258 Z" fill="#6aa8d8" opacity=".85"/>' +
    st +
    /* oszlop */
    P('M126 100 C122 130 120 150 124 176 C120 200 118 230 114 254 L138 254 C134 230 132 200 136 176 C140 150 138 130 134 100 Z', K.body('#efe0c0', { k: 0.25 }), 1.4) +
    /* csillagvizsgáló */
    P('M282 254 C284 230 286 212 290 196 C288 184 292 172 296 164 C294 152 298 140 302 132 C306 140 310 152 308 164 C312 172 316 184 314 196 C318 212 320 230 322 254 Z', K.body('#f2e4c4', { k: 0.3 }), 1.6) +
    '<path d="M290 196 H314 M296 164 H308" stroke="#b8a37a" stroke-width="1.2"/>' +
    '<path d="M302 104 C306 112 304 120 302 128 C300 120 298 112 302 104 Z" fill="' + K.body('#efe0c0') + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M208 148 q-3 7 0 9 q3 -2 0 -9 Z" fill="#9fd3ff" stroke="' + INK + '" stroke-width=".8"/><path d="M208 162 q-3 7 0 9 q3 -2 0 -9 Z" fill="#9fd3ff" stroke="' + INK + '" stroke-width=".8"/>' +
    /* denevér */
    P('M38 112 C34 118 36 128 40 132 C44 128 46 118 42 112 Z', '#5a4a5a', 1) + '<path d="M40 112 V106" stroke="' + INK + '" stroke-width="1"/>' +
    L(150, 20, 170, 16, 'esővíz', 'start') +
    L(262, 70, 330, 62, 'mészkő', 'start') +
    L(92, 136, 70, 172, 'függőcseppkő', 'middle') +
    L(170, 230, 190, 196, 'állócseppkő', 'middle') +
    L(126, 210, 60, 214, 'oszlop', 'end') +
    L(208, 166, 240, 150, 'vízcsepp', 'start') +
    L(312, 200, 322, 180, 'Csillag-\nvizsgáló', 'start') +
    L(220, 255, 240, 282, 'Styx-patak (földalatti patak)', 'middle') +
    L(40, 124, 18, 150, 'denevér', 'start'),
    'A Baradla-barlang metszete: esővíz szivárog át a mészkövön, függő- és állócseppkövek, oszlop, a Csillagvizsgáló cseppkő, földalatti patak és egy denevér');

  /* ---------- 9. Tokaj ---------- */
  var rows = '';
  [[100, 112, 170], [86, 128, 188], [74, 144, 202], [62, 160, 214], [52, 176, 226], [42, 192, 240]].forEach(function (v) { rows += '<path d="M' + v[0] + ' ' + v[1] + ' Q' + ((v[0] + v[2]) / 2) + ' ' + (v[1] + 8) + ' ' + v[2] + ' ' + v[1] + '" fill="none" stroke="#3f6a24" stroke-width="2.2" stroke-dasharray="3 3" opacity=".85"/>'; });
  function berry(x, y, ok) { return ok ? '<circle cx="' + x + '" cy="' + y + '" r="7" fill="' + K.ball('#c9d36a', { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' : '<path d="M' + (x - 6) + ' ' + y + ' q2 -7 6 -6 q5 -1 6 5 q1 6 -6 7 q-7 0 -6 -6 Z" fill="' + K.ball('#9a6a3a', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.1"/><path d="M' + (x - 3) + ' ' + (y - 2) + ' q3 2 6 0 M' + (x - 3) + ' ' + (y + 2) + ' q3 -2 6 0" fill="none" stroke="#5a3a1a" stroke-width=".8"/>'; }
  var bunch = '';
  [[320, 66, 1], [336, 66, 0], [352, 66, 1], [312, 80, 0], [328, 80, 1], [344, 80, 1], [360, 80, 0], [320, 94, 1], [336, 94, 0], [352, 94, 1], [328, 108, 0], [344, 108, 1], [336, 122, 1]].forEach(function (b) { bunch += berry(b[0], b[1], b[2]); });
  var p9 = K.svg(K.sky('#d6e8f6', '#f6efe0') +
    P('M0 236 C40 200 80 100 130 74 C160 60 190 80 220 130 C250 180 290 220 340 236 Z', K.body('#8aae5a', { k: 0.2 }), 1.8) + rows +
    '<path d="M136 230 V214 C136 204 152 204 152 214 V230 Z" fill="#3a2a20" stroke="' + INK + '" stroke-width="1.3"/>' + '<path d="M144 214 V230" stroke="#6a4a2a" stroke-width="1"/>' +
    /* város */
    R(230, 214, 18, 16, '#efe6d2', 0, 1.2) + P('M228 214 L239 204 L250 214 Z', '#c0503a', 1.1) + R(252, 200, 12, 30, '#efe6d2', 0, 1.2) + P('M250 200 L258 182 L266 200 Z', '#5a8a7a', 1.1) + R(268, 216, 20, 14, '#efe6d2', 0, 1.2) + P('M266 216 L278 206 L290 216 Z', '#c0503a', 1.1) +
    /* folyók */
    '<path d="M0 262 C80 250 160 262 240 254 C300 248 350 256 400 250 L400 276 C350 280 300 274 240 280 C160 288 80 276 0 288 Z" fill="' + K.grad('l', ['#7fb6de', '#4c87b8']) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M400 200 C370 210 330 226 296 244 L288 256 C320 240 370 222 400 216 Z" fill="#7fb6de" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<rect x="0" y="234" width="400" height="20" fill="#ffffff" opacity=".18"/>' +
    K.cloud(70, 252, 0.6, '#ffffff') + K.cloud(350, 238, 0.55, '#ffffff') +
    /* nagyító kör */
    C(336, 92, 52, '#fffdf5', 1.6) + '<path d="M336 50 V60 M336 56 C346 48 356 50 362 56" fill="none" stroke="#5a8a3a" stroke-width="2.4"/>' + bunch +
    '<line x1="300" y1="130" x2="210" y2="146" stroke="' + INK + '" stroke-width="1" stroke-dasharray="3 3"/>' +
    L(130, 76, 78, 40, 'Tokaji-hegy\n(régi vulkán)', 'middle') +
    L(176, 120, 220, 70, 'szőlősorok a napos\ndéli oldalon', 'end') +
    L(144, 222, 100, 214, 'pince', 'end') +
    L(258, 186, 270, 150, 'Tokaj', 'start') +
    L(380, 214, 384, 180, 'Bodrog', 'end') +
    T(60, 276, 'Tisza', { s: 12, w: 700, c: '#ffffff' }) +
    L(70, 244, 30, 196, 'reggeli köd', 'start') +
    L(336, 66, 300, 30, 'aszúszem', 'end') +
    L(352, 94, 392, 154, 'ép szem', 'end'),
    'A Tokaji-hegy szőlősorokkal, pincével, Tokaj városa, a Bodrog és a Tisza összefolyása reggeli köddel; nagyítva egy fürt ép és összeaszalódott aszúszemekkel');

  /* ---------- 10. Nemzeti jelképek ---------- */
  var FLAG = function (y0, h) { return 'M28 ' + y0 + ' C52 ' + (y0 - 8) + ' 80 ' + (y0 + 8) + ' 108 ' + y0 + ' L108 ' + (y0 + h) + ' C80 ' + (y0 + h + 8) + ' 52 ' + (y0 + h - 8) + ' 28 ' + (y0 + h) + ' Z'; };
  var p10 = K.svg(paper('#fbf6ea') +
    '<path d="M24 50 V250" stroke="#6a4a2a" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="46" r="5" fill="#e0b53a" stroke="' + INK + '" stroke-width="1.2"/>' +
    P(FLAG(60, 20), RED, 1.3) + P(FLAG(80, 20), '#ffffff', 1.3) + P(FLAG(100, 20), GRN, 1.3) +
    cimer(200, 78, 1.0) +
    /* kokárda */
    '<path d="M332 140 L318 196 L328 192 L334 202 L340 150 Z" fill="' + GRN + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M340 140 L356 196 L346 192 L340 202 L334 150 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    C(336, 110, 36, K.pat('cross', '#7a0a1a', { op: 0.3 }), 1.6) + '<circle cx="336" cy="110" r="35" fill="' + RED + '" opacity=".85"/>' + C(336, 110, 24, '#ffffff', 1.2) + C(336, 110, 13, GRN, 1.2) +
    /* hangjegyek a Himnuszhoz */
    '<ellipse cx="50" cy="232" rx="7" ry="5" fill="' + INK + '"/><path d="M56 232 V200 L84 194 V226" fill="none" stroke="' + INK + '" stroke-width="2"/><ellipse cx="78" cy="226" rx="7" ry="5" fill="' + INK + '"/>' +
    T(68, 262, 'Himnusz', { w: 700 }) + T(68, 278, 'Kölcsey F. – Erkel F.', { s: 10.5 }) +
    T(66, 150, 'zászló', { w: 700 }) + T(200, 236, 'címer', { w: 700 }) + T(336, 222, 'kokárda', { w: 700 }) +
    L(200, 50, 258, 30, 'Szent Korona', 'start') +
    L(170, 140, 120, 190, 'vágások', 'end') +
    L(228, 140, 262, 240, 'kettős kereszt', 'start') +
    L(225, 170, 262, 262, 'kis korona', 'start') +
    L(236, 196, 262, 284, 'hármas halom', 'start') +
    T(68, 74, 'piros', { s: 10, w: 700, c: '#ffffff' }) + T(68, 94, 'fehér', { s: 10, w: 700, h: false }) + T(68, 114, 'zöld', { s: 10, w: 700, c: '#ffffff' }),
    'Nemzeti jelképek: a piros-fehér-zöld zászló, a címer (Szent Korona, vágások, kettős kereszt, kis korona, hármas halom), a kokárda és a Himnusz hangjegyei');

  /* ---------- 11. Találmányok (tudtad oldal) ---------- */
  var grooves = '';
  for (k = 0; k < 6; k++) grooves += '<circle cx="320" cy="150" r="' + (58 - k * 7) + '" fill="none" stroke="#4a4a4a" stroke-width=".8"/>';
  var p11 = K.svg(paper('#f6f1e6') +
    /* gyufa */
    R(26, 160, 86, 50, K.body('#e0a040', { k: 0.25 }), 3) + R(26, 160, 86, 10, K.pat('sand', '#4a2a1a', { op: 0.9 }), 1, 1.2) +
    '<path d="M40 188 h58" stroke="' + RED + '" stroke-width="6"/>' +
    '<path d="M70 150 L118 110" stroke="#e8c890" stroke-width="5" stroke-linecap="round"/><path d="M70 150 L118 110" stroke="' + INK + '" stroke-width="1" fill="none"/>' +
    '<ellipse cx="121" cy="107" rx="6" ry="5" fill="#8a2a1a" stroke="' + INK + '" stroke-width="1"/>' +
    P('M122 104 C116 92 120 80 128 72 C130 84 138 88 136 98 C134 104 128 106 122 104 Z', K.grad('l', ['#ffe27a', '#f08a2a']), 1.2) +
    /* hologram */
    '<g transform="rotate(-8 190 120)">' + R(150, 80, 84, 56, K.grad('l', ['#ff9ab0', '#ffe27a', '#8ae0a0', '#7fc0ff', '#c09aff'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 6) +
    '<path d="M176 118 L192 92 L208 118 Z" fill="#ffffff" opacity=".7" stroke="' + INK + '" stroke-width="1"/><path d="M192 92 L200 104 L208 118 M192 92 L184 106" fill="none" stroke="' + INK + '" stroke-width=".8"/></g>' +
    /* hanglemez */
    C(320, 150, 62, K.ball('#2b2b2b', { k: 0.25 }), 1.6) + grooves + C(320, 150, 18, RED, 1.2) + C(320, 150, 3, '#ffffff', 1) +
    '<path d="M300 104 C316 98 336 100 350 110" fill="none" stroke="#ffffff" stroke-width="3" opacity=".35"/>' +
    L(121, 107, 150, 190, 'gyufafej', 'start') +
    L(60, 165, 40, 120, 'dörzsfelület', 'middle') +
    L(192, 92, 200, 40, 'hologram: térhatású kép', 'middle') +
    L(366, 150, 360, 250, 'barázdák', 'middle') +
    L(320, 150, 260, 260, 'hosszan játszó\nhanglemez', 'middle'),
    'Három magyar ötlet: gyufa dörzsfelülettel, hologramos kártya és egy hosszan játszó hanglemez');

  /* ---------- 12. Földalatti (idővonalhoz) ---------- */
  var p12 = K.svg(paper('#f3efe6') +
    '<rect y="70" width="400" height="20" fill="#c9bfa8" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 90 H400 V230 H0 Z" fill="' + K.grad('l', ['#f0e6d0', '#d8cbb0']) + '"/>' +
    '<path d="M0 230 H400" stroke="' + INK + '" stroke-width="1.4"/><rect y="230" width="400" height="70" fill="#8a8478"/>' +
    '<path d="M0 246 H400 M0 254 H400" stroke="#4a4a4a" stroke-width="3"/>' +
    [40, 100, 160, 220, 280, 340].map(function (x) { return '<path d="M' + x + ' 90 V230" stroke="#b8a888" stroke-width="6"/>'; }).join('') +
    '<path d="M0 100 H400" stroke="#2f6bb4" stroke-width="3"/>' +
    /* kocsi */
    P('M70 226 V150 C70 140 78 134 88 134 H312 C322 134 330 140 330 150 V226 Z', K.body('#f2c04a', { k: 0.2 }), 1.8) +
    P('M80 134 C90 120 310 120 320 134 Z', K.body('#8a5a2a'), 1.4) +
    [92, 140, 188, 236, 284].map(function (x) { return R(x, 150, 34, 36, '#cfe8f7', 4, 1.3); }).join('') +
    R(76, 194, 248, 8, '#8a5a2a', 0, 1) +
    C(110, 232, 10, '#3a3a34') + C(140, 232, 10, '#3a3a34') + C(260, 232, 10, '#3a3a34') + C(290, 232, 10, '#3a3a34') +
    T(200, 216, 'FÖLDALATTI', { s: 11, w: 700, c: '#5a3a1a' }) +
    L(200, 128, 200, 50, 'favázas, sárga kocsi', 'middle') + L(330, 100, 380, 60, 'csempés fal', 'end'),
    'A budapesti földalatti régi sárga kocsija csempés állomáson');

  /* ---------- 13. Hévízi-tó (tudtad oldal) ---------- */
  function lily(x, y, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(1.6) translate(' + (-x) + ' ' + (-y) + ')">' + '<ellipse cx="' + x + '" cy="' + y + '" rx="14" ry="5" fill="#4a9a4a" stroke="' + INK + '" stroke-width="1"/><path d="M' + (x - 6) + ' ' + (y - 2) + ' L' + (x - 3) + ' ' + (y - 10) + ' L' + x + ' ' + (y - 3) + ' L' + (x + 3) + ' ' + (y - 10) + ' L' + (x + 6) + ' ' + (y - 2) + ' Z" fill="' + (c || '#e0507a') + '" stroke="' + INK + '" stroke-width=".9"/></g>'; }
  var p13 = K.svg(K.sky('#cfe3f5', '#eef6fb') +
    K.tree(30, 150, 1.0) + K.tree(70, 146, 0.8) + K.tree(360, 150, 1.0) + K.tree(330, 146, 0.8) +
    '<path d="M0 150 H400 V300 H0 Z" fill="' + K.grad('l', ['#8cc8c0', '#3f8f9a']) + '"/><line x1="0" y1="150" x2="400" y2="150" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M150 150 C140 140 136 126 146 116 M200 150 C196 134 204 122 196 108 M250 150 C258 138 252 126 260 116" fill="none" stroke="#ffffff" stroke-width="2.4" opacity=".7" stroke-linecap="round"/>' +
    /* fürdőház cölöpökön */
    '<path d="M150 200 V230 M180 200 V230 M220 200 V230 M250 200 V230" stroke="#6a4a2a" stroke-width="3"/>' +
    R(140, 172, 120, 30, K.body('#efe6d2'), 0, 1.5) + P('M134 172 L200 146 L266 172 Z', K.body('#5a8a7a'), 1.5) +
    '<path d="M160 180 v14 M180 180 v14 M200 180 v14 M220 180 v14 M240 180 v14" stroke="#7f9bb5" stroke-width="5"/>' +
    lily(60, 220) + lily(100, 260, '#f2a0b8') + lily(310, 230) + lily(350, 268, '#f2a0b8') + lily(290, 280) +
    L(200, 160, 300, 100, 'fürdőház\ncölöpökön', 'start') +
    L(200, 124, 120, 90, 'gőzölgő meleg víz', 'end') +
    L(60, 216, 40, 190, 'tavirózsa', 'start'),
    'A Hévízi-tó gőzölgő vizén cölöpökre épült fürdőház és tavirózsák');

  /* ---------- 14. Hungarikumok ---------- */
  function pap(x, y, rot) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"><path d="M-6 0 C-8 14 -4 30 2 36 C6 28 8 14 6 0 Z" fill="' + K.body('#d42a20', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M-5 0 h10 v-5 h-10 Z" fill="#3a7d44" stroke="' + INK + '" stroke-width="1"/></g>'; }
  var garland = '<path d="M60 20 V250" stroke="#a8743a" stroke-width="2"/>';
  for (k = 0; k < 9; k++) garland += pap(60 + (k % 2 ? 7 : -7), 28 + k * 25, k % 2 ? -18 : 18);
  var emb = '';
  [[150, 220, '#c8102e'], [190, 210, '#2f6bb4'], [230, 220, '#e0a020'], [270, 210, '#c8102e']].forEach(function (t) { emb += tulip(t[0], t[1], 1.0, t[2]); });
  var p14 = K.svg(paper('#fbf6ea') +
    garland +
    /* herendi csésze */
    K.shadow(230, 152, 70, 6) +
    '<ellipse cx="230" cy="148" rx="62" ry="10" fill="#fffdf8" stroke="' + INK + '" stroke-width="1.5"/>' +
    P('M186 90 C186 130 202 146 230 146 C258 146 274 130 274 90 Z', K.body('#fffdf8', { k: 0.12 }), 1.8) +
    '<ellipse cx="230" cy="90" rx="44" ry="8" fill="#f4efe6" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M274 100 C294 98 296 126 272 126" fill="none" stroke="' + INK + '" stroke-width="5"/><path d="M274 100 C294 98 296 126 272 126" fill="none" stroke="#fffdf8" stroke-width="2.6"/>' +
    '<path d="M196 104 q8 -6 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#2f7a4a" stroke-width="2.4"/>' +
    '<circle cx="212" cy="122" r="5" fill="#c8102e"/><circle cx="230" cy="126" r="4" fill="#e0a020"/><circle cx="248" cy="122" r="5" fill="#2f6bb4"/>' +
    /* hímzett minta */
    R(120, 180, 196, 80, '#fffdf8', 6, 1.4) + '<rect x="126" y="186" width="184" height="68" rx="4" fill="none" stroke="#c8102e" stroke-width="1" stroke-dasharray="3 3"/>' + emb +
    L(66, 128, 96, 128, 'paprika-\nfüzér', 'start') +
    L(204, 112, 160, 60, 'kézzel festett\nporcelán', 'end') +
    L(270, 232, 290, 274, 'színes népi hímzés', 'middle'),
    'Hungarikumok: pirospaprika-füzér, kézzel festett porcelán csésze és színes, tulipános népi hímzés');

  S.addFuzet({
    id: 'magyarorszag',
    order: 20,
    title: 'Magyarország csodái',
    icon: '🌷',
    color: '#2f6b3a',
    blurb: 'A Balatontól a Hortobágyig, a Lánchídtól a cseppkőbarlangig: fedezd fel hazánk kincseit és jelképeit!',
    cover: cover,
    links: [
      { href: '#/lecke/foldrajz/magyarorszag', label: '🗺️ Magyarország – földrajz lecke' },
      { href: '#/lecke/tortenelem/honfoglalas', label: '🏹 A honfoglalás – történelem lecke' },
      { href: '#/lecke/tori-alap/magyar-alakok', label: '👑 Híres magyarok – lecke' },
      { href: '#/fuzetek/feltalalasok', label: '💡 Füzet: Feltalálások (magyar feltalálók)' },
      { href: '#/fuzetek/vulkanok', label: '🌋 Füzet: Vulkánok – a Balaton-felvidék tanúhegyei' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Hol van Magyarország?',
        text: [
          'Magyarország Európa közepén, a **Kárpát-medencében** fekszik. Nincs tengerpartja, de két nagy folyója van: a **Duna** és a **Tisza**. Hét ország a szomszédunk.',
          'Területe kb. **93 000 km²**, és kb. **9,5 millió** ember él itt. A fővárosunk **Budapest**.',
          'Az ország nagy része síkság. A legmagasabb pontunk a Mátrában álló **Kékes**: **1014 méter** magas.'
        ],
        art: p1, caption: 'Magyarország vázlatos térképe. A füzetben ezekről a helyekről lesz szó.',
        tudtad: 'Magyarország közepe táján még egy „közép-pont” emlékmű is áll: Pusztavacson.'
      },
      {
        type: 'abra', title: 'A Balaton felülről',
        art: p2, caption: 'A Balaton vázlatos térképe. A „magyar tengert” a Zala táplálja, és a Sió vezeti el a vizét.',
        text: [
          'A **Balaton** Közép-Európa legnagyobb tava: kb. **77 km hosszú**, a területe kb. **600 km²**. Ezért becézzük „magyar tengernek”.',
          'Az északi parton szőlővel borított hegyek vannak, például a **Badacsony**, a déli parton hosszú, homokos strandok. A **Tihanyi-félsziget** majdnem kettévágja a tavat.'
        ],
        extra: 'A tó vizének nagy részét a Zala hozza; a Kis-Balaton mocsárvilága szűri a folyó hordalékát. A kifolyást a Sió-csatorna zsilipjével szabályozzák.'
      },
      {
        type: 'kerdes', title: 'Miért olyan meleg a Balaton?',
        text: [
          'A Balaton **nagyon sekély**: átlagosan csak kb. **3 méter** mély. Ez alig kétszer annyi, mint egy felnőtt magassága!',
          'A kevés vizet a nyári napsütés gyorsan **átmelegíti**. Ezért lehet benne fürdeni már június elején, és ezért lesz nyáron olyan kellemes.',
          'Télen viszont ugyanilyen gyorsan le is hűl, és gyakran **befagy**. A jég ilyenkor nagyot szól, ha megreped – ezt **rianásnak** hívják.'
        ],
        art: p3, caption: 'A Balaton mélysége metszetben. A legmélyebb rész, a Tihanyi-kút kb. 12 méter.',
        tudtad: 'Szél idején a sekély tó vize hamar felkavarodik, ezért a Balaton zöldes, tejes színű lesz. Viharjelzéskor ki kell jönni a vízből!'
      },
      {
        type: 'kerdes', title: 'Honnan hová folyik a Duna?',
        text: [
          'A **Duna** a németországi **Fekete-erdőben** ered, és kb. **2850 km** hosszú út után a **Fekete-tengerbe** ömlik. Európa második leghosszabb folyója.',
          'Útközben **tíz ország** területén vagy határán halad át, és négy fővároson: **Bécsen, Pozsonyon, Budapesten és Belgrádon**.',
          'Visegrádnál a hegyek között élesen kanyarodik dél felé: ez a gyönyörű **Dunakanyar**. Budapesten a Duna választja el **Budát** és **Pestet**.'
        ],
        art: p4, caption: 'A Duna útja nyugatról keletre (vázlat, nem méretarányos).',
        tudtad: 'A Duna a tengerbe ömlés előtt sok ágra szakad. Ez a **Duna-delta**, ahol rengeteg madár él – például pelikánok.'
      },
      {
        type: 'abra', title: 'A Lánchíd',
        art: p5, caption: 'A Széchenyi Lánchíd: két kőtornyon átvetett vasláncok tartják az úttestet.',
        text: [
          'Régen Buda és Pest között nem volt állandó híd: nyáron hajókból összekötött hídon, télen olykor a befagyott Dunán keltek át. **Széchenyi István** ezért kezdeményezte a **Lánchíd** építését.',
          'Az angol **William Tierney Clark** tervezte, és a skót **Clark Ádám** irányította az építést. **1849-ben** adták át, ez lett Budapest első állandó Duna-hídja.'
        ],
        extra: 'A Lánchíd függőhíd: a pályát függesztőrudak akasztják a láncokra, a láncok a két toronyon átvetve a partokon lévő hídfőkben vannak lehorgonyozva. A második világháborúban felrobbantották; 1949-ben, a 100. évfordulón adták át újra.'
      },
      {
        type: 'abra', title: 'Az Országház',
        art: p6, caption: 'Az Országház a Duna felől. A sarokban a Szent Korona.',
        text: [
          'Az **Országház** (Parlament) Magyarország legnagyobb épülete: kb. **268 méter hosszú**, a kupolája **96 méter** magas. **Steindl Imre** tervezte; **1885-ben** kezdték építeni, és **1904-re** készült el teljesen.',
          'Itt ülésezik az **Országgyűlés**, amely a törvényeket hozza. A kupola alatti csarnokban őrzik **2000 óta** a **Szent Koronát**, amelynek ferde keresztje messziről felismerhető.'
        ],
        tudtad: 'Az épületben kb. **691 helyiség** van. Ha mindegyikben csak egy percet töltenél, több mint 11 óráig tartana a séta!'
      },
      {
        type: 'kerdes', title: 'Mi van a Hortobágyon?',
        text: [
          'A **Hortobágy** hatalmas, fátlan füves síkság, más néven **puszta**. Ez lett **1973-ban** Magyarország **első nemzeti parkja**.',
          'Itt legelnek a hosszú, lantos szarvú **magyar szürke marhák** és a csavart szarvú **racka juhok**. A pásztorok régen **gémeskútból** itatták az állatokat.',
          'Ősszel több tízezer **daru** pihen meg a tavaknál. Nyári melegben a forró levegő **délibábot** rajzol a láthatárra: úgy tűnik, mintha víz csillogna ott.'
        ],
        art: p7, caption: 'Gémeskút, szürke marha és racka juh a pusztán; a távolban a Kilenclyukú híd.',
        tudtad: 'A **Kilenclyukú híd** 1833-ban épült kőhíd, kilenc boltívvel. A Hortobágy jelképe.',
        extra: 'A Hortobágyi Nemzeti Park 1999 óta a világörökség része („Hortobágyi Nemzeti Park – a Puszta”), mint a pásztorkodó életmód évszázados kultúrtája.'
      },
      {
        type: 'abra', title: 'Hogyan nő a cseppkő?',
        art: p8, caption: 'A Baradla-barlang metszete (vázlat). A cseppkövek egy emberöltő alatt is csak alig nőnek.',
        text: [
          'Az esővíz átszivárog a talajon, és kicsit savanyú lesz. Útja során lassan **oldja a mészkövet**. A barlang mennyezetén a csepp megáll, a víz elpárolog, a mész pedig ott marad – így nő lefelé a **függőcseppkő**.',
          'Ahová a csepp leesik, ott alulról felfelé nő az **állócseppkő**. Ha a kettő összeér, **oszlop** lesz belőle.',
          'Az **Aggteleki-karszt** leghíresebb barlangja a **Baradla**. Szlovákiába átnyúló barlangrendszere több mint **25 km** hosszú. 1995 óta a **világörökség** része.'
        ],
        tudtad: 'A Baradla egyik leghíresebb cseppköve a kb. **19 méter** magas **Csillagvizsgáló**.'
      },
      {
        type: 'kerdes', title: 'Mitől különleges Tokaj?',
        text: [
          '**Tokaj** a Tokaji-hegy lábánál fekszik, ahol a **Bodrog** a **Tiszába** ömlik. A hegy egy régi, kialudt **vulkán**, a talaja tápláló.',
          'Ősszel a két folyó fölött gyakran **köd** száll fel, napközben pedig süt a nap. Ettől egy hasznos penészgomba a szőlőszemeken dolgozni kezd, és a szem **összeaszalódik**, mint egy mazsola. Ez az **aszúszem**.',
          'Az aszúszemekből készül a híres, édes **tokaji aszú**. A borvidék **2002 óta** a világörökség része.'
        ],
        art: p9, caption: 'A Tokaji-hegy, Tokaj városa és a két folyó; a nagyítóban ép és aszúszemek.',
        tudtad: 'A bor a felnőtteké – a gyerekek a szőlőt és a mustot (a friss szőlőlevet) kóstolhatják meg szüreti mulatságon.'
      },
      {
        type: 'kerdes', title: 'Mik a nemzeti jelképeink?',
        text: [
          'A **zászlónk** piros, fehér és zöld csíkos. A **címerünk** bal oldalán piros és ezüst sávok, a jobb oldalán zöld **hármas halom**, rajta kis korona és fehér **kettős kereszt** látható. Fölötte a **Szent Korona** áll.',
          'A **Himnuszt** **Kölcsey Ferenc** írta **1823-ban**, a zenéjét **Erkel Ferenc** szerezte. Ünnepeken állva énekeljük. A **kokárdát** március 15-én, az 1848-as forradalom emlékére tűzzük ki.',
          'Kölcsey **január 22-én** fejezte be a Himnuszt. Ezért ez a nap a **magyar kultúra napja**.'
        ],
        art: p10, caption: 'A zászló, a címer és a kokárda; a hangjegyek a Himnuszra emlékeztetnek.',
        extra: 'A címer és a zászló leírását az Alaptörvény rögzíti. A zászló színeinek hagyományos jelképes értelmezése: piros – erő, fehér – hűség, zöld – remény.'
      },
      {
        type: 'tudtad', title: 'Magyar ötletek, amelyekről talán nem hallottál',
        items: [
          { icon: '🔥', t: '**Irinyi János** 1836-ban feltalálta a **zajtalan gyufát**: nem pattogott és nem robbant szét, ha meggyújtották.' },
          { icon: '🌈', t: '**Gábor Dénes** kitalálta a **holográfiát**, a térhatású képet. Ezért **1971-ben** Nobel-díjat kapott. Hologram van ma a bankjegyeken is!' },
          { icon: '🚗', t: '**Bánki Donát** és **Csonka János** feltalálta a **porlasztót** (karburátort), amely a benzint finom ködként keveri a levegővel a motorban.' },
          { icon: '🎵', t: '**Goldmark Péter Károly** csapata alkotta meg 1948-ban a **hosszan játszó hanglemezt**: egy oldalán több mint 20 percnyi zene fért el.' }
        ],
        art: p11
      },
      {
        type: 'idovonal', title: 'Csodáink időrendben',
        text: ['Néhány fontos év, amelyről ebben a füzetben is olvashattál.'],
        art: p12, caption: 'A Millenniumi Földalatti Vasút az európai kontinens első földalattija.',
        items: [
          { y: '895 körül', t: 'A magyarok **honfoglalása** a Kárpát-medencében.' },
          { y: '1000 körül', t: '**István** királlyá koronázása.' },
          { y: '1823', t: 'Kölcsey Ferenc megírja a **Himnuszt**.' },
          { y: '1849', t: 'Átadják a **Lánchidat**.' },
          { y: '1873', t: 'Pest, Buda és Óbuda egyesül: megszületik **Budapest**.' },
          { y: '1896', t: 'A millenniumra (a honfoglalás 1000. évfordulójára) elkészül a **földalatti vasút**.' },
          { y: '1904', t: 'Teljesen elkészül az **Országház**.' },
          { y: '1973', t: 'Megalakul az első nemzeti park, a **Hortobágyi**.' },
          { y: '1995 és 2002', t: 'Az **aggteleki barlangok**, majd a **tokaji borvidék** is világörökség lesz.' }
        ]
      },
      {
        type: 'kerdes', title: 'Mi az a hungarikum?',
        text: [
          'A **hungarikum** olyan érték, amely jellegzetesen magyar, és amelyre az egész ország büszke. Egy bizottság választja ki és veszi fel a listára.',
          'Hungarikum például a **pirospaprika**, a **herendi porcelán**, a **matyó hímzés** és a **magyar szürke marha** is. Még a **táncház**, a népzene és néptánc közös tanulása is a listán van.',
          'A **mohácsi busójárás** télbúcsúztató farsangi ünnep. Az álarcos busók zajjal „űzik el” a telet – 2009 óta az UNESCO is számon tartja.'
        ],
        art: p14, caption: 'Pirospaprika-füzér, kézzel festett porcelán és tulipános népi hímzés.',
        tudtad: 'A tulipán a magyar népművészet egyik kedvenc motívuma: hímzésen, festett ládán és fazekasmunkán is gyakran feltűnik.'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '♨️', t: 'A **Hévízi-tó** a világ egyik legnagyobb természetes, fürdésre alkalmas **termáltava**. Télen is meleg, gőzölög a felszíne.' },
          { icon: '🛁', t: '**Budapest** alatt több mint száz meleg forrás tör fel. Nem véletlen, hogy a fővárost a **fürdők városának** is hívják.' },
          { icon: '🐕', t: 'Magyar kutyafajta a **puli**, a **komondor** és a **vizsla** is. A puli és a komondor szőre zsinórokba csavarodik.' },
          { icon: '🚇', t: 'A budapesti földalatti **1896** óta jár – idősebb, mint a párizsi metró.' }
        ],
        art: p13
      }
    ],
    quiz: [
      { q: 'Átlagosan milyen mély a Balaton?', options: ['Kb. 3 méter', 'Kb. 30 méter', 'Kb. 300 méter', 'Kb. 3 centiméter'], answer: 0, explain: 'A Balaton nagyon sekély, átlagosan kb. 3 méter mély – ezért melegszik fel gyorsan.' },
      { q: 'Melyik tengerbe ömlik a Duna?', options: ['Az Adriai-tengerbe', 'Az Északi-tengerbe', 'A Fekete-tengerbe', 'A Balti-tengerbe'], answer: 2, explain: 'A Duna a Fekete-erdőben ered, és a Fekete-tengerbe ömlik.' },
      { q: 'Mi az a cseppkő, amely a barlang mennyezetéről lefelé nő?', options: ['Állócseppkő', 'Függőcseppkő', 'Cseppkőoszlop', 'Cseppkőzászló'], answer: 1, explain: 'A mennyezetről lelógó cseppkő a függőcseppkő; az alulról felfelé növő az állócseppkő.' },
      { q: 'Melyik volt Magyarország első nemzeti parkja (1973)?', options: ['A Hortobágyi', 'A Balaton-felvidéki', 'Az Aggteleki', 'A Kiskunsági'], answer: 0, explain: 'A Hortobágyi Nemzeti Park 1973-ban alakult meg elsőként.' },
      { q: 'Ki írta a Himnusz szövegét 1823-ban?', options: ['Erkel Ferenc', 'Petőfi Sándor', 'Kölcsey Ferenc', 'Széchenyi István'], answer: 2, explain: 'A szöveget Kölcsey Ferenc írta, a zenét később Erkel Ferenc szerezte.' }
    ],
    stickers: {
      read: { name: 'Országház', svg: '<g stroke="#2b2b2b" stroke-linejoin="round"><rect x="10" y="56" width="80" height="22" fill="#efe6d2" stroke-width="2.2"/><path d="M8 56 L12 48 H88 L92 56 Z" fill="#c0503a" stroke-width="2"/><rect x="36" y="44" width="28" height="34" fill="#efe6d2" stroke-width="2.2"/><path d="M38 44 C38 26 62 26 62 44 Z" fill="#c0503a" stroke-width="2.2"/><path d="M48 30 L50 16 L52 30 Z" fill="#efe6d2" stroke-width="1.5"/><path d="M16 48 L19 38 L22 48 M78 48 L81 38 L84 48" fill="#efe6d2" stroke-width="1.5"/><path d="M6 82 H94" stroke="#3f7fb4" stroke-width="5"/><path d="M14 88 q6 -3 12 0 M40 88 q6 -3 12 0 M66 88 q6 -3 12 0" fill="none" stroke="#3f7fb4" stroke-width="2"/></g>' },
      quiz: { name: 'Kokárda', svg: '<g stroke="#2b2b2b"><path d="M44 60 L32 92 L40 88 L44 96 L52 64 Z" fill="#3a7d44" stroke-width="2"/><path d="M56 60 L68 92 L60 88 L56 96 L48 64 Z" fill="#c8102e" stroke-width="2"/><circle cx="50" cy="44" r="30" fill="#c8102e" stroke-width="2.5"/><circle cx="50" cy="44" r="20" fill="#ffffff" stroke-width="2"/><circle cx="50" cy="44" r="10" fill="#3a7d44" stroke-width="2"/></g>' }
    }
  });
})();
