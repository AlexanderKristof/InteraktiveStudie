/* „Miért? Hogyan?” képes füzet – Az ókori Egyiptom és a piramisok (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var GOLD = '#e2b13c', BLUE = '#2f5fa8', LAPIS = '#24407a', SKIN = '#c98a5a', SAND = '#e8cf96', LIME = '#efe2c2';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#fbf3e4', mix(c || '#fbf3e4', -0.05)]) + '"/>'; }
  function f1(n) { return (+n).toFixed(1); }
  function G(x, y, s, r, inner, sx) { return '<g transform="translate(' + x + ' ' + y + ')' + (r ? ' rotate(' + r + ')' : '') + ' scale(' + (sx ? -s : s) + ' ' + s + ')" stroke-linejoin="round" stroke-linecap="round">' + inner + '</g>'; }
  function arr(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  /* piramis háromnegyedes nézetben: (cx, y) a szemközti alapél közepe, hw fél alapszélesség, h magasság; cap: fehér burkolat a csúcson */
  function pyr(cx, y, hw, h, cap) {
    var fx = cx + hw * 0.3, ry = y - hw * 0.14, ax = cx + hw * 0.05, ay = y - h;
    var lf = 'M' + f1(cx - hw) + ' ' + y + ' L' + f1(ax) + ' ' + f1(ay) + ' L' + f1(fx) + ' ' + y + ' Z', rf = 'M' + f1(fx) + ' ' + y + ' L' + f1(ax) + ' ' + f1(ay) + ' L' + f1(cx + hw) + ' ' + f1(ry) + ' Z';
    var h1 = P(lf, K.grad('l', ['#f2d9a0', '#dcb878'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.6) + '<path d="' + lf + '" fill="' + K.pat('bricks', '#9a7a48', { op: 0.35, s: Math.max(0.45, hw / 150) }) + '"/>' +
      P(rf, K.grad('l', ['#c9a066', '#a8804c'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.6) + '<path d="' + rf + '" fill="' + K.pat('bricks', '#6a5030', { op: 0.35, s: Math.max(0.45, hw / 150) }) + '"/>';
    if (cap) {
      var k = 0.22, lx = f1(ax + (cx - hw - ax) * k), rx = f1(ax + (cx + hw - ax) * k), ly = f1(ay + (y - ay) * k), fxx = f1(ax + (fx - ax) * k), ry2 = f1(ay + (ry - ay) * k);
      h1 += P('M' + lx + ' ' + ly + ' L' + f1(ax) + ' ' + f1(ay) + ' L' + fxx + ' ' + ly + ' Z', '#fbf4e2', 1.2) + P('M' + fxx + ' ' + ly + ' L' + f1(ax) + ' ' + f1(ay) + ' L' + rx + ' ' + ry2 + ' Z', '#e6dcc4', 1.2);
    }
    return h1;
  }
  /* Nagy Szfinx oldalról (jobbra néz), (x,y) a talp középen */
  function sphinx(x, y, s) {
    var nem = 'M10 -34 L16 -64 C18 -74 28 -80 38 -78 C44 -76 46 -70 44 -64 L42 -48 L44 -34 Z';
    return G(x, y, s, 0, '<g stroke-width="' + f1(1.4 / s) + '">' +
      P('M-84 0 C-86 -14 -78 -26 -60 -28 L4 -28 C10 -28 14 -32 16 -36 L46 -36 L48 -10 L84 -10 C90 -10 90 0 84 0 Z', K.grad('l', ['#e9cf94', '#c9a466'], { x1: 0, y1: 0, x2: 0, y2: 1 }), 1.4 / s) +
      '<path d="M-60 -10 C-50 -16 -30 -16 -20 -10 M50 -10 L50 0 M70 -10 L70 0" fill="none" stroke="#8a6a3a" stroke-width="' + f1(1 / s) + '"/>' +
      P(nem, K.grad('l', ['#e2c88a', '#b8945a']), 1.4 / s) + '<path d="' + nem + '" fill="' + K.pat('hatch', '#8a6a3a', { op: 0.4, s: 0.6, r: 45 }) + '"/>' +
      P('M38 -70 C44 -70 48 -66 48 -60 L51 -54 L48 -51 L48 -44 C46 -40 40 -40 36 -42 L34 -56 Z', K.grad('l', ['#efd6a0', '#c9a466']), 1.2 / s) +
      P('M36 -48 L42 -32 L30 -32 Z', K.grad('l', ['#e2c88a', '#b8945a']), 1 / s) +
      '<ellipse cx="44" cy="-62" rx="2" ry="1.2" fill="#3a2a1a"/></g>');
  }
  function palm(x, y, s) {
    return G(x, y, s, 0, '<path d="M0 0 C2 -20 -2 -40 4 -60" fill="none" stroke="' + INK + '" stroke-width="' + f1(6 + 2 / s) + '"/><path d="M0 0 C2 -20 -2 -40 4 -60" fill="none" stroke="#8a6a3a" stroke-width="6" stroke-dasharray="3 2"/>' +
      ['M4 -60 C-10 -70 -26 -66 -34 -54', 'M4 -60 C18 -72 34 -68 40 -56', 'M4 -60 C0 -76 -14 -82 -24 -80', 'M4 -60 C10 -78 24 -82 32 -78', 'M4 -60 C-6 -62 -20 -54 -24 -42', 'M4 -60 C16 -62 28 -52 30 -42'].map(function (d) {
        return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + f1(5 + 2 / s) + '" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#5f9a3a" stroke-width="5" stroke-linecap="round"/>'; }).join(''));
  }
  /* munkás oldalnézetben (jobbra néz), talppont (x,y); d = -1: balra néz */
  function worker(x, y, s, d, o) {
    o = o || {};
    var lean = o.lean || 0;
    return G(x, y, s, 0, '<g stroke-width="' + f1(1.3 / s) + '">' +
      P('M-3 -40 L-14 -2 L-6 0 L3 -38 Z', mix(SKIN, -0.08), 1.2 / s) + P('M2 -40 L14 -2 L22 0 L9 -38 Z', SKIN, 1.2 / s) +
      P('M-8 -46 L' + (12 + lean) + ' ' + (-80 + lean * 0.2) + ' L' + (26 + lean) + ' ' + (-76 + lean * 0.3) + ' L10 -46 Z', K.body(SKIN), 1.2 / s) +
      P('M-11 -48 L11 -48 L14 -30 L-13 -30 Z', '#fbf6ea', 1.2 / s) + '<path d="M-4 -46 L-5 -31 M4 -46 L5 -31" stroke="#c9bfa8" stroke-width="' + f1(0.8 / s) + '"/>' +
      '<circle cx="' + (22 + lean) + '" cy="' + (-88 + lean * 0.3) + '" r="8" fill="' + K.ball(SKIN) + '" stroke="' + INK + '"/>' +
      '<path d="M' + (14 + lean) + ' ' + (-89 + lean * 0.3) + ' C' + (14 + lean) + ' ' + (-100 + lean * 0.3) + ' ' + (30 + lean) + ' ' + (-100 + lean * 0.3) + ' ' + (29 + lean) + ' ' + (-91 + lean * 0.3) + ' Z" fill="#1d1d1d"/>' +
      (o.arms || '<path d="M' + (18 + lean) + ' ' + (-74 + lean * 0.3) + ' L' + (38 + lean) + ' ' + (-62 + lean * 0.3) + '" stroke="' + INK + '" stroke-width="' + f1(5 + 2 / s) + '" stroke-linecap="round"/><path d="M' + (18 + lean) + ' ' + (-74 + lean * 0.3) + ' L' + (38 + lean) + ' ' + (-62 + lean * 0.3) + '" stroke="' + SKIN + '" stroke-width="5" stroke-linecap="round"/>') +
      '</g>', d < 0);
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(K.sky('#f2a65a', '#fde7b6') +
    '<circle cx="300" cy="118" r="34" fill="' + K.grad('r', ['#fff6c2', '#ffd447', '#f4a92a']) + '" stroke="#c9861a" stroke-width="1.5"/>' +
    '<path d="M0 220 C100 210 200 222 300 214 C340 212 370 216 400 214 L400 300 L0 300 Z" fill="' + K.grad('l', ['#efd59a', '#d9b46a']) + '"/>' +
    pyr(40, 236, 40, 52) + pyr(140, 234, 92, 124, true) + pyr(268, 232, 112, 146) +
    '<rect x="0" y="236" width="400" height="64" fill="' + K.grad('l', ['#e9cb88', '#cfa860']) + '"/><rect x="0" y="236" width="400" height="64" fill="' + K.pat('sand', '#a8803c', { op: 0.5 }) + '"/>' +
    '<line x1="0" y1="236" x2="400" y2="236" stroke="' + INK + '" stroke-width="1.4"/>' +
    K.shadow(110, 276, 90, 6) + sphinx(108, 274, 1.2) +
    '<path d="M300 300 C320 280 360 276 400 272 L400 300 Z" fill="' + K.grad('l', ['#7fb8e6', '#2f6fae']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    palm(330, 270, 0.75) + palm(366, 266, 0.9),
    'Borító: a három gízai piramis naplementében, előttük a Nagy Szfinx, jobbra pálmafák a Nílus partján');

  /* ---------- 1. Egyiptom térképe ---------- */
  var NILE = 'M236 300 L240 282 C246 270 254 262 252 248 C250 234 258 222 266 210 C274 200 276 190 268 182 C258 172 240 166 232 150 C226 136 220 122 214 108 L208 92';
  var p1 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#f4dfa6', '#e6c47c']) + '"/>' +
    '<rect width="400" height="300" fill="' + K.pat('sand', '#b8904a', { op: 0.45 }) + '"/>' +
    P('M0 0 L400 0 L400 46 C360 52 330 58 300 60 C270 62 250 56 236 60 C220 64 200 62 180 58 C150 52 120 60 90 54 C60 48 30 56 0 52 Z', K.grad('l', ['#3f7fc0', '#7fb8e6']), 1.6) +
    '<path d="M20 20 q8 -4 16 0 t16 0 M300 24 q8 -4 16 0 t16 0 M150 30 q8 -4 16 0 t16 0" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>' +
    P('M300 60 C304 80 306 96 312 104 L400 250 L400 300 L376 300 L296 110 C292 96 292 78 300 60 Z', K.grad('l', ['#3f7fc0', '#6fa8dc']), 1.6) +
    P('M150 58 C170 60 190 62 206 60 C222 62 236 60 246 58 L210 98 Z', K.grad('l', ['#7fbf5a', '#4f8a3a']), 1.4) +
    '<path d="' + NILE + '" fill="none" stroke="#4f8a3a" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>' +
    '<path d="' + NILE + '" fill="none" stroke="#2f6fae" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M209 94 L170 60 M209 94 L196 60 M209 94 L224 60 M209 94 L244 58" fill="none" stroke="#2f6fae" stroke-width="2.2"/>' +
    [[206, 92, '#c0392b'], [266, 206, '#c0392b'], [250, 250, '#c0392b'], [238, 284, '#c0392b']].map(function (m) { return '<circle cx="' + m[0] + '" cy="' + m[1] + '" r="5" fill="' + m[2] + '" stroke="#fff" stroke-width="1.6"/>'; }).join('') +
    '<path d="M196 92 l8 -14 l8 14 Z" fill="#f2d9a0" stroke="' + INK + '" stroke-width="1.2" transform="translate(-14 2)"/>' +
    T(200, 26, 'Földközi-tenger', { w: 700, c: '#ffffff' }) +
    T(372, 200, 'Vörös-\ntenger', { s: 12, w: 700, c: '#ffffff' }) +
    L(200, 70, 110, 84, 'Nílus-delta', 'end') +
    L(196, 92, 120, 120, 'Gíza és Memphisz', 'end') +
    L(232, 150, 130, 162, 'Nílus: dél felől\nészak felé folyik', 'end') +
    L(266, 206, 330, 160, 'Théba (Luxor)', 'end') +
    L(250, 250, 310, 262, 'Asszuán', 'start') +
    L(238, 284, 170, 284, 'Abu Szimbel', 'end') +
    L(246, 120, 330, 96, 'termékeny\n„fekete föld”', 'end') +
    L(70, 246, 92, 216, 'sivatag:\n„vörös föld”', 'middle') +
    '<circle cx="30" cy="278" r="16" fill="#fffdf5" stroke="' + INK + '" stroke-width="1.2"/><polygon points="30,265 35,280 30,276 25,280" fill="#c0392b"/>' + T(30, 290, 'É', { s: 11, w: 700 }),
    'Az ókori Egyiptom térképe: a Nílus két partján keskeny zöld sáv, körülötte sivatag; Nílus-delta, Gíza, Théba, Asszuán, Abu Szimbel');

  /* ---------- 2. A gízai piramisok ---------- */
  var p2 = K.svg(K.sky('#bfe0f5', '#fbf0d6') +
    pyr(68, 226, 44, 62) + pyr(30, 244, 12, 16) + pyr(54, 246, 11, 14) + pyr(78, 247, 10, 13) +
    pyr(186, 226, 92, 128, true) + pyr(316, 230, 94, 134) +
    '<rect x="0" y="244" width="400" height="56" fill="' + K.grad('l', ['#ecd194', '#d6b06a']) + '"/><rect x="0" y="244" width="400" height="56" fill="' + K.pat('sand', '#a8803c', { op: 0.5 }) + '"/><line x1="0" y1="244" x2="400" y2="244" stroke="' + INK + '" stroke-width="1.4"/>' +
    K.shadow(222, 280, 64, 4) + sphinx(218, 278, 0.72) +
    K.human(110, 280, 14, { c: '#e8e2d0', p: '#e8e2d0', skin: SKIN, hair: '#1d1d1d' }) +
    L(325, 120, 396, 40, 'Kheopsz (Hufu) piramisa:\neredetileg 146 m magas', 'end') +
    L(196, 104, 150, 40, 'Khephrén (Hafré) piramisa:\nfent megmaradt a burkolat', 'middle') +
    L(70, 180, 8, 120, 'Mükerinosz\n(Menkauré) piramisa', 'start') +
    L(54, 238, 30, 196, 'királynék\npiramisai', 'middle')+
    L(246, 236, 396, 286, 'Nagy Szfinx: 73 m hosszú', 'end') +
    L(110, 268, 90, 290, 'ember', 'end'),
    'A gízai piramisok: Kheopsz, Khephrén és Mükerinosz piramisa, a királynék kis piramisai és a Nagy Szfinx');

  /* ---------- 3. A Kheopsz-piramis metszete ---------- */
  var p3 = K.svg(K.sky('#d6ecf8', '#f8f2e2') +
    '<rect x="0" y="270" width="400" height="30" fill="' + K.grad('l', ['#c9aa74', '#a8885a']) + '"/><line x1="0" y1="270" x2="400" y2="270" stroke="' + INK + '" stroke-width="1.5"/>' +
    P('M30 270 L200 40 L370 270 Z', K.grad('l', ['#efd9a6', '#d4b47a'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 2) +
    '<path d="M30 270 L200 40 L370 270 Z" fill="' + K.pat('bricks', '#9a7a48', { op: 0.3, s: 0.7 }) + '"/>' +
    '<path d="M36 266 L200 46 L364 266" fill="none" stroke="#fbf4e2" stroke-width="5" opacity=".9"/>' +
    '<path d="M72 214 L182 286" stroke="' + INK + '" stroke-width="7"/><path d="M72 214 L182 286" stroke="#5a4630" stroke-width="4.5"/>' +
    P('M178 280 L222 280 L222 296 L178 296 Z', '#5a4630', 1.4) +
    '<path d="M110 239 L165 205" stroke="' + INK + '" stroke-width="7"/><path d="M110 239 L165 205" stroke="#5a4630" stroke-width="4.5"/>' +
    '<path d="M165 205 L198 205" stroke="' + INK + '" stroke-width="6"/><path d="M165 205 L198 205" stroke="#5a4630" stroke-width="3.5"/>' +
    P('M196 206 L196 196 L206 190 L216 196 L216 206 Z', '#5a4630', 1.3) +
    P('M160 208 L200 160 L210 160 L170 208 Z', '#5a4630', 1.4) +
    P('M205 146 L240 146 L240 162 L205 162 Z', K.grad('l', ['#d97a6a', '#a8463a']), 1.4) +
    '<rect x="228" y="152" width="9" height="7" fill="#7a3a2a" stroke="' + INK + '" stroke-width=".8"/>' +
    [138, 131, 124, 117, 110].map(function (y) { return '<rect x="208" y="' + y + '" width="30" height="4.5" fill="#5a4630" stroke="' + INK + '" stroke-width=".7"/>'; }).join('') +
    P('M206 110 L223 98 L240 110 Z', '#8a6a46', 1) +
    '<path d="M240 150 L264 126 M205 150 L151 107" stroke="#5a4630" stroke-width="2.2"/>' +
    '<path d="M216 200 L250 170 M196 200 L160 168" stroke="#5a4630" stroke-width="1.8" stroke-dasharray="4 3"/>' +
    L(223, 118, 172, 70, 'tehermentesítő kamrák', 'end') +
    L(170, 125, 150, 100, 'szellőzőakna', 'end') +
    L(186, 182, 128, 130, 'Nagy Galéria', 'end') +
    L(140, 220, 106, 160, 'felfelé vezető\nfolyosó', 'end') +
    L(72, 214, 80, 196, 'bejárat', 'end') +
    L(150, 265, 166, 288, 'lefelé vezető folyosó', 'end') +
    L(220, 288, 248, 292, 'föld alatti kamra', 'start') +
    L(236, 156, 290, 120, 'Király-kamra\n(gránitszarkofág)', 'start') +
    L(210, 200, 316, 190, 'királyné-\nkamra', 'start') +
    '<path d="M380 40 V270 M374 40 H386 M374 270 H386" stroke="' + INK + '" stroke-width="1.2"/>' + L(380, 60, 330, 60, 'eredetileg\n146 m', 'end'),
    'A Kheopsz-piramis függőleges metszete: bejárat, folyosók, Nagy Galéria, Király-kamra tehermentesítő kamrákkal, királyné-kamra, föld alatti kamra, szellőzőaknák');

  /* ---------- 4. Hogyan építették? ---------- */
  var ropeEnd = '<path d="M146 -24 L310 -66" stroke="#7a5a2a" stroke-width="2.4"/><path d="M146 -18 L310 -60" stroke="#7a5a2a" stroke-width="2.4"/>';
  var p4 = K.svg(K.sky('#cfe7f7', '#fbf0d8') +
    K.sun(60, 46, 18) +
    P('M282 250 L282 150 L300 150 L300 120 L320 120 L320 92 L340 92 L340 66 L400 66 L400 250 Z', K.grad('l', ['#efd9a6', '#c9a466']), 1.6) +
    '<path d="M282 250 L282 150 L300 150 L300 120 L320 120 L320 92 L340 92 L340 66 L400 66 L400 250 Z" fill="' + K.pat('bricks', '#8a6a3a', { op: 0.35, s: 0.8 }) + '"/>' +
    P('M0 262 L300 150 L320 150 L320 262 Z', K.grad('l', ['#d9bc84', '#b8955a']), 1.6) +
    '<path d="M0 262 L300 150 L320 150 L320 262 Z" fill="' + K.pat('stones', '#7a5a3a', { op: 0.25, s: 0.8 }) + '"/>' +
    '<rect x="0" y="262" width="400" height="38" fill="' + K.grad('l', ['#ecd194', '#d6b06a']) + '"/><line x1="0" y1="262" x2="400" y2="262" stroke="' + INK + '" stroke-width="1.4"/>' +
    G(0, 262, 1, -20.5, ropeEnd +
      '<ellipse cx="170" cy="1" rx="22" ry="3" fill="#8a6a3a" opacity=".55"/>' +
      P('M82 -8 L150 -8 C160 -8 164 -4 162 0 L82 0 Z', '#9a6a3a', 1.4) + '<path d="M90 -8 V-2 M110 -8 V-2 M130 -8 V-2" stroke="#5a3a1a" stroke-width="1.2"/>' +
      P('M88 -50 L146 -50 L146 -8 L88 -8 Z', K.grad('l', ['#f2e0b4', '#cfb07a'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.6) +
      '<path d="M88 -30 L146 -30 M117 -50 L117 -8" stroke="#a8885a" stroke-width="1" opacity=".6"/>' +
      worker(64, 0, 0.7, 1, { lean: 4, arms: '<path d="M22 -72 L40 -58" stroke="#2b2b2b" stroke-width="7" stroke-linecap="round"/><path d="M22 -72 L40 -58" stroke="' + SKIN + '" stroke-width="5" stroke-linecap="round"/>' }) +
      worker(178, 0, 0.72, -1, { arms: '<path d="M18 -74 L34 -66" stroke="#2b2b2b" stroke-width="7" stroke-linecap="round"/><path d="M18 -74 L34 -66" stroke="' + SKIN + '" stroke-width="5" stroke-linecap="round"/><path d="M30 -78 C36 -84 48 -80 46 -70 C44 -62 34 -62 30 -66 Z" fill="#c0703a" stroke="#2b2b2b" stroke-width="1.6"/>' }) +
      '<path d="M162 -14 C160 -8 158 -4 158 0" stroke="#4a8ac8" stroke-width="2" stroke-dasharray="2 2"/>' +
      worker(214, 0, 0.72, 1, { lean: 10 }) + worker(244, 0, 0.72, 1, { lean: 10 }) + worker(274, 0, 0.72, 1, { lean: 10 }) + worker(304, 0, 0.72, 1, { lean: 10 })) +
    L(120, 196, 96, 120, 'kőtömb: átlagosan\nkb. 2,5 tonna', 'middle') +
    L(126, 222, 60, 280, 'fa szán', 'middle') +
    L(250, 196, 236, 120, 'kötelek', 'middle') +
    L(160, 210, 190, 262, 'vízzel locsolt homok:\nkönnyebben csúszik', 'middle') +
    L(250, 240, 318, 272, 'rámpa', 'middle') +
    L(360, 120, 396, 40, 'épülő piramis', 'end'),
    'Piramisépítés: munkások fa szánon húznak egy kőtömböt a rámpán, egyikük vizet önt a homokra');

  /* ---------- 5. A fáraó ---------- */
  var collar = '';
  [['#2f5fa8', 0], ['#e2b13c', 6], ['#c0392b', 12], ['#3fa8a0', 18], ['#e2b13c', 24]].forEach(function (b) {
    collar += '<path d="M' + (166 + b[1] * 0.2) + ' ' + (126 + b[1]) + ' C' + (180) + ' ' + (136 + b[1] * 1.2) + ' 220 ' + (136 + b[1] * 1.2) + ' ' + (234 - b[1] * 0.2) + ' ' + (126 + b[1]) + '" fill="none" stroke="' + b[0] + '" stroke-width="5"/>';
  });
  var p5 = K.svg(paper('#f6ecd6') +
    '<rect x="0" y="0" width="400" height="16" fill="' + K.grad('l', [BLUE, LAPIS]) + '"/><rect x="0" y="16" width="400" height="5" fill="' + GOLD + '"/>' +
    P('M134 286 L134 124 C134 112 142 104 154 104 L246 104 C258 104 266 112 266 124 L266 286 Z', K.grad('l', ['#f2d58a', '#c9962a'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.8) +
    '<path d="M142 140 C160 130 180 136 190 150 M258 140 C240 130 220 136 210 150" fill="none" stroke="' + BLUE + '" stroke-width="4"/>' +
    P('M144 234 L256 234 L256 252 L144 252 Z', '#a8742a', 1.4) +
    P('M176 240 L194 240 L196 284 L174 284 Z', K.body(SKIN), 1.4) + P('M206 240 L224 240 L226 284 L204 284 Z', K.body(SKIN), 1.4) +
    P('M150 284 L250 284 L254 294 L146 294 Z', '#6a4a2a', 1.4) +
    P('M166 188 L234 188 L244 244 L156 244 Z', '#fbf6ea', 1.6) + '<path d="M176 192 L170 242 M188 192 L186 242 M212 192 L214 242 M224 192 L230 242" stroke="#d8cfb8" stroke-width="1"/>' +
    P('M188 190 L212 190 L216 244 L184 244 Z', K.grad('l', ['#f6d76a', '#c99a2a']), 1.3) +
    '<path d="M190 204 H210 M189 218 H211 M187 232 H213" stroke="' + BLUE + '" stroke-width="2.4"/>' +
    P('M164 186 L236 186 L236 194 L164 194 Z', K.grad('l', ['#f6d76a', '#c99a2a']), 1.2) +
    P('M164 124 C158 140 160 168 166 188 L234 188 C240 168 242 140 236 124 Z', K.body(SKIN, { k: 0.2 }), 1.6) +
    collar +
    '<path d="M164 134 C156 150 156 168 164 178 L214 156" fill="none" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/><path d="M164 134 C156 150 156 168 164 178 L214 156" fill="none" stroke="' + SKIN + '" stroke-width="9.5" stroke-linecap="round"/>' +
    '<path d="M236 134 C244 150 244 168 236 178 L186 156" fill="none" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/><path d="M236 134 C244 150 244 168 236 178 L186 156" fill="none" stroke="' + SKIN + '" stroke-width="9.5" stroke-linecap="round"/>' +
    '<path d="M214 160 L170 98" stroke="' + INK + '" stroke-width="7"/><path d="M214 160 L170 98" stroke="' + GOLD + '" stroke-width="4.5"/><path d="M214 160 L170 98" stroke="' + BLUE + '" stroke-width="4.5" stroke-dasharray="4 5"/>' +
    '<path d="M171 100 C164 90 152 92 152 102 C152 108 158 110 162 106" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M171 100 C164 90 152 92 152 102 C152 108 158 110 162 106" fill="none" stroke="' + GOLD + '" stroke-width="4.5" stroke-linecap="round"/>' +
    '<path d="M186 160 L232 98" stroke="' + INK + '" stroke-width="6"/><path d="M186 160 L232 98" stroke="' + GOLD + '" stroke-width="3.5"/>' +
    [0, 1, 2].map(function (k) { var d = 'M232 98 C' + (238 + k * 4) + ' ' + (106 + k * 2) + ' ' + (240 + k * 5) + ' 116 ' + (238 + k * 6) + ' ' + (130 + k * 2); return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="5"/><path d="' + d + '" fill="none" stroke="' + BLUE + '" stroke-width="3" stroke-dasharray="3 2"/>'; }).join('') +
    '<rect x="193" y="104" width="14" height="12" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<ellipse cx="200" cy="92" rx="16" ry="19" fill="' + K.ball(SKIN, { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M190 88 h7 M203 88 h7" stroke="#1d1d1d" stroke-width="2"/><path d="M200 92 L198 100 L202 100" fill="none" stroke="' + INK + '" stroke-width="1"/><path d="M195 104 Q200 106 205 104" fill="none" stroke="#7a3a2a" stroke-width="1.4"/>' +
    P('M196 110 L204 110 L203 132 L197 132 Z', K.grad('l', [BLUE, LAPIS]), 1.2) + '<path d="M197 116 L200 119 L203 116 M197 122 L200 125 L203 122 M197 128 L200 131 L203 128" fill="none" stroke="' + GOLD + '" stroke-width="1.2"/>' +
    P('M180 80 L180 60 L210 60 L210 28 L222 28 L222 80 Z', K.grad('l', ['#e2533a', '#a8301e']), 1.6) +
    P('M186 62 C184 42 190 14 200 8 C210 14 216 42 214 62 Z', K.grad('l', ['#ffffff', '#e8e2d2'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6) + '<circle cx="200" cy="8" r="4" fill="#ffffff" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M184 66 C176 54 166 50 160 56 C156 62 162 68 168 64" fill="none" stroke="' + INK + '" stroke-width="3.6"/><path d="M184 66 C176 54 166 50 160 56 C156 62 162 68 168 64" fill="none" stroke="#c9861a" stroke-width="2"/>' +
    P('M197 78 C196 70 200 66 204 68 C206 72 202 74 202 80 Z', GOLD, 1.1) +
    L(188, 40, 150, 30, 'kettős korona:\nfehér (Felső-) és\npiros (Alsó-Egyiptom)', 'end') +
    L(202, 70, 290, 66, 'kobra (ureusz)', 'start') +
    L(200, 128, 290, 110, 'műszakáll', 'start') +
    L(154, 100, 96, 70, 'pásztorbot', 'end') +
    L(240, 122, 300, 150, 'korbács', 'start') +
    L(176, 132, 96, 120, 'széles gallér', 'end') +
    L(170, 230, 96, 216, 'ágyékkötő', 'end') +
    L(256, 200, 300, 220, 'trón', 'start'),
    'Trónon ülő fáraó a kettős koronával, kobrával, műszakállal, pásztorbottal és korbáccsal');

  /* ---------- 6. Múmia és kanópuszedények ---------- */
  function jar(x, y, head, c) {
    var body = '<path d="M-18 0 C-24 -20 -24 -44 -16 -56 L16 -56 C24 -44 24 -20 18 0 Z" fill="' + K.grad('l', ['#fbf6ea', '#e6dcc4', '#c9bc9a'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<path d="M-6 -48 V-8 M6 -48 V-8" stroke="' + BLUE + '" stroke-width="1" stroke-dasharray="3 2"/>';
    var h = '';
    if (head === 'ember') h = '<path d="M-16 -56 L-18 -76 C-18 -90 18 -90 18 -76 L16 -56 Z" fill="' + K.grad('l', [BLUE, LAPIS]) + '" stroke="' + INK + '" stroke-width="1.4"/><ellipse cx="0" cy="-72" rx="9" ry="11" fill="' + K.ball(SKIN) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M-4 -74 h2 M2 -74 h2" stroke="#1d1d1d" stroke-width="1.6"/>';
    if (head === 'pavian') h = '<ellipse cx="0" cy="-70" rx="16" ry="15" fill="' + K.ball('#9a8a6a') + '" stroke="' + INK + '" stroke-width="1.4"/><ellipse cx="0" cy="-64" rx="8" ry="7" fill="' + K.ball('#c9b48a') + '" stroke="' + INK + '" stroke-width="1.1"/><circle cx="-5" cy="-74" r="1.8" fill="#1d1d1d"/><circle cx="5" cy="-74" r="1.8" fill="#1d1d1d"/><path d="M-2 -64 h4" stroke="#1d1d1d"/>';
    if (head === 'sakal') h = '<path d="M-13 -78 L-10 -102 L-4 -82 Z M13 -78 L10 -102 L4 -82 Z" fill="#2a2420" stroke="' + INK + '" stroke-width="1.2"/><path d="M-14 -58 C-16 -70 -12 -82 0 -82 C12 -82 16 -70 14 -58 L4 -52 L-4 -52 Z" fill="' + K.ball('#3a3430') + '" stroke="' + INK + '" stroke-width="1.3"/><path d="M-6 -72 l3 1 M6 -72 l-3 1" stroke="' + GOLD + '" stroke-width="2"/><ellipse cx="0" cy="-56" rx="3" ry="2" fill="#111"/>';
    if (head === 'solyom') h = '<path d="M-16 -56 L-18 -74 C-18 -90 18 -90 18 -74 L16 -56 Z" fill="' + K.grad('l', [BLUE, LAPIS]) + '" stroke="' + INK + '" stroke-width="1.4"/><ellipse cx="0" cy="-72" rx="11" ry="12" fill="' + K.ball('#b88a4a') + '" stroke="' + INK + '" stroke-width="1.2"/><circle cx="-5" cy="-75" r="2.2" fill="#1d1d1d"/><circle cx="5" cy="-75" r="2.2" fill="#1d1d1d"/><path d="M-3 -70 L0 -60 L3 -70 Z" fill="#e2b13c" stroke="' + INK + '" stroke-width=".9"/>';
    return G(x, y, 1, 0, body + h);
  }
  var bands = '';
  for (var bi = 0; bi < 11; bi++) bands += '<path d="M' + (66 + bi % 2 * 2) + ' ' + (130 + bi * 13) + ' L' + (134 - bi % 2 * 2) + ' ' + (122 + bi * 13) + '" stroke="#b8aa86" stroke-width="1.2"/>';
  var p6 = K.svg(paper('#f3ead6') +
    K.shadow(100, 288, 50, 5) +
    P('M100 22 C128 22 138 44 138 70 C140 100 146 140 144 180 C142 220 136 254 128 276 C124 286 76 286 72 276 C64 254 58 220 56 180 C54 140 60 100 62 70 C62 44 72 22 100 22 Z', K.grad('l', ['#f6efdc', '#e2d6b6', '#c9bc96'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 2) +
    '<path d="M100 22 C128 22 138 44 138 70 C140 100 146 140 144 180 C142 220 136 254 128 276 C124 286 76 286 72 276 C64 254 58 220 56 180 C54 140 60 100 62 70 C62 44 72 22 100 22 Z" fill="' + K.pat('cross', '#a89a72', { op: 0.5 }) + '"/>' + bands +
    P('M76 36 C80 24 120 24 124 36 L126 92 C116 104 84 104 74 92 Z', K.grad('l', [BLUE, LAPIS]), 1.5) +
    '<path d="M76 46 H124 M75 56 H125 M75 66 H125 M75 76 H125 M75 86 H125" stroke="' + GOLD + '" stroke-width="3"/>' +
    P('M84 44 C84 34 116 34 116 44 L116 70 C116 84 108 92 100 92 C92 92 84 84 84 70 Z', K.grad('l', ['#ffe58a', '#d9a42a']), 1.4) +
    '<path d="M89 56 h8 M103 56 h8" stroke="#1d1d1d" stroke-width="2"/><path d="M100 60 L98 70 L102 70" fill="none" stroke="#8a6a1a"/><path d="M96 78 Q100 80 104 78" fill="none" stroke="#8a4a1a" stroke-width="1.4"/>' +
    '<ellipse cx="100" cy="132" rx="12" ry="9" fill="' + K.ball('#3fa8c8') + '" stroke="' + INK + '" stroke-width="1.3"/><path d="M88 128 C80 120 82 140 88 136 M112 128 C120 120 118 140 112 136" fill="#3fa8c8" stroke="' + INK + '"/>' +
    jar(186, 196, 'ember') + jar(238, 196, 'pavian') + jar(290, 196, 'sakal') + jar(342, 196, 'solyom') +
    T(186, 212, 'Imszeti', { s: 10.5, w: 700 }) + T(238, 226, 'Hápi', { s: 10.5, w: 700 }) + T(290, 212, 'Duamutef', { s: 10.5, w: 700 }) + T(342, 226, 'Kebehszenuf', { s: 10.5, w: 700 }) +
    P('M240 262 C240 284 330 284 330 262 Z', K.grad('l', ['#c9864a', '#8a5a2a']), 1.5) + '<path d="M246 262 C260 246 310 246 324 262 Z" fill="#fbfbf4" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M246 262 C260 246 310 246 324 262 Z" fill="' + K.pat('sand', '#b8b0a0', { op: 0.8, s: 0.6 }) + '"/>' +
    L(110, 58, 160, 30, 'aranyozott maszk', 'start') +
    L(126, 170, 166, 250, 'vászonpólyák', 'middle') +
    L(110, 132, 156, 100, 'szkarabeusz-amulett', 'start') +
    L(262, 160, 270, 78, 'kanópuszedények:\nbennük a belső szervek', 'middle') +
    L(310, 258, 396, 290, 'nátron (szárító só)', 'end'),
    'Bepólyált múmia aranyozott maszkkal és szkarabeusz-amulettel; négy kanópuszedény ember-, pávián-, sakál- és sólyomfejű fedővel; nátronsó');

  /* ---------- 7. Hieroglifák ---------- */
  function glyph(kind) {
    var o = ' stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
    if (kind === 'm') return '<path d="M-10 18 L-14 22 M-6 18 C-14 8 -14 -6 -6 -10 L8 -8 C14 -2 14 10 8 18 Z" fill="#b8864a"' + o + '/><path d="M-4 0 C0 4 4 4 8 0 M-4 8 C0 12 4 12 8 8" fill="none" stroke="#7a4a1a" stroke-width="1"/><circle cx="2" cy="-12" r="9" fill="#d8a868"' + o + '/><path d="M-6 -18 L-8 -24 L-2 -20 M10 -18 L12 -24 L6 -20" fill="#d8a868"' + o + '/><circle cx="-2" cy="-12" r="2.6" fill="#1d1d1d"/><circle cx="6" cy="-12" r="2.6" fill="#1d1d1d"/><path d="M2 -9 L2 -5" stroke="#7a4a1a" stroke-width="1.4"/><path d="M-2 18 l-2 4 M6 18 l2 4" fill="none"' + o + '/>';
    if (kind === 'n') return '<path d="M-18 2 L-14 -4 L-10 2 L-6 -4 L-2 2 L2 -4 L6 2 L10 -4 L14 2 L18 -4" fill="none" stroke="' + BLUE + '" stroke-width="3" stroke-linejoin="round"/>';
    if (kind === 'r') return '<path d="M-16 0 C-10 -8 10 -8 16 0 C10 8 -10 8 -16 0 Z" fill="#d9442a"' + o + '/><path d="M-12 0 H12" stroke="#7a1a10" stroke-width="1.2"/>';
    if (kind === 't') return '<path d="M-13 8 C-13 -8 13 -8 13 8 Z" fill="#c98a3a"' + o + '/>';
    if (kind === 'i') return '<path d="M0 18 L0 -16" fill="none"' + o + '/><path d="M0 -16 C6 -10 8 -2 6 6 C2 0 0 -8 0 -16 Z" fill="#6aa84f"' + o + '/>';
    if (kind === 'b') return '<path d="M-4 -18 L2 -18 L4 8 C8 8 14 8 18 10 L18 14 L-6 14 Z" fill="' + SKIN + '"' + o + '/>';
    if (kind === 'f') return '<path d="M-18 8 C-10 0 -4 12 4 4 C8 0 12 -2 16 -4 C18 -6 18 -8 14 -8 M14 -8 l-2 -5 M16 -8 l3 -4" fill="none" stroke="' + INK + '" stroke-width="4.4" stroke-linecap="round"/><path d="M-18 8 C-10 0 -4 12 4 4 C8 0 12 -2 16 -4" fill="none" stroke="#c9a040" stroke-width="2.6" stroke-linecap="round"/>';
    if (kind === 'd') return '<path d="M-16 4 L10 4 C14 4 18 2 18 -1 C18 -4 14 -4 10 -4 L-4 -4 L-2 -8 L-6 -8 L-10 -4 L-16 -4 Z" fill="' + SKIN + '"' + o + '/>';
    return '';
  }
  var cells = [['m', 'M'], ['n', 'N'], ['r', 'R'], ['t', 'T'], ['i', 'I'], ['b', 'B'], ['f', 'F'], ['d', 'D']];
  var grid = cells.map(function (c, k) {
    var x = 170 + (k % 4) * 58, y = 92 + Math.floor(k / 4) * 92;
    return '<rect x="' + (x - 25) + '" y="' + (y - 30) + '" width="50" height="60" rx="6" fill="#fffaf0" stroke="#b8a070" stroke-width="1.2"/>' + G(x, y - 6, 1, 0, glyph(c[0])) + T(x, y + 24, c[1], { s: 14, w: 700, c: '#8a3a1e' });
  }).join('');
  var p7 = K.svg(paper('#f4e6c4') +
    '<rect width="400" height="300" fill="' + K.pat('sand', '#b8904a', { op: 0.25 }) + '"/>' +
    P('M40 52 C40 36 94 36 94 52 L94 228 C94 244 40 244 40 228 Z', '#fffaf0', 2.4) + '<path d="M36 252 H98" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M60 244 V252 M74 244 V252" stroke="' + INK + '" stroke-width="2"/>' +
    '<circle cx="67" cy="80" r="15" fill="' + K.ball('#e8402a') + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    G(67, 136, 1.2, 0, '<path d="M-8 -20 C-4 -26 4 -26 8 -20 L0 -14 Z" fill="#c9a040" stroke="' + INK + '" stroke-width="1.4"/><path d="M0 -14 V0 M-6 0 V18 M0 0 V18 M6 0 V18 M-8 0 H8" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>') +
    G(56, 196, 1, 0, '<path d="M-6 -16 C-12 -6 -2 0 -6 12 L6 12 C2 0 12 -6 6 -16 Z" fill="#e8e2d2" stroke="' + INK + '" stroke-width="1.6"/>') +
    G(80, 196, 1, 0, '<path d="M-6 -16 C-12 -6 -2 0 -6 12 L6 12 C2 0 12 -6 6 -16 Z" fill="#e8e2d2" stroke="' + INK + '" stroke-width="1.6"/>') +
    grid +
    T(258, 36, 'Néhány hieroglifa és a hangja', { w: 700 }) +
    L(92, 222, 67, 262, 'kártus: ebbe\nírták a fáraó nevét', 'middle') +
    L(80, 78, 124, 50, 'Ré (Nap)', 'start') +
    T(258, 290, 'Bagoly = M, víz = N, száj = R, kenyér = T …', { s: 11.5 }),
    'Kártus II. Ramszesz nevével, és nyolc hieroglifa a hangjával: bagoly M, víz N, száj R, kenyér T, nád I, láb B, vipera F, kéz D');

  /* ---------- 8. Istenek ---------- */
  function wig(c1) { return '<path d="M-30 -8 L-34 -70 C-34 -98 0 -104 6 -84 L4 -8 Z" fill="' + K.grad('l', [c1 || BLUE, LAPIS]) + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M-32 -60 H2 M-32 -48 H3 M-31 -36 H3 M-31 -24 H4" stroke="' + GOLD + '" stroke-width="2.6"/>'; }
  function neck(c) { return P('M-8 -38 L8 -38 L12 0 L-12 0 Z', c || SKIN, 1.3) + '<path d="M-34 0 C-30 -12 30 -12 34 0" fill="none" stroke="' + GOLD + '" stroke-width="6"/><path d="M-34 0 C-30 -12 30 -12 34 0" fill="none" stroke="' + INK + '" stroke-width="1"/>'; }
  var gRe = G(60, 196, 0.95, 0, '<circle cx="-4" cy="-126" r="22" fill="' + K.ball('#e8402a', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M14 -108 C24 -112 22 -124 16 -128 C12 -132 10 -138 14 -142" fill="none" stroke="' + INK + '" stroke-width="4"/><path d="M14 -108 C24 -112 22 -124 16 -128 C12 -132 10 -138 14 -142" fill="none" stroke="' + GOLD + '" stroke-width="2.2"/>' +
    wig() + neck('#b8844a') + P('M-20 -70 C-22 -94 0 -102 14 -94 C24 -88 30 -80 30 -74 C34 -72 36 -66 32 -60 L26 -64 C16 -52 10 -44 6 -38 L-10 -38 Z', K.grad('l', ['#d8a860', '#9a6a30']), 1.5) +
    P('M26 -78 C34 -76 38 -68 34 -60 L28 -66 Z', '#e2b13c', 1.2) + '<circle cx="14" cy="-80" r="3.4" fill="#fff" stroke="' + INK + '"/><circle cx="15" cy="-80" r="1.6" fill="#111"/><path d="M14 -76 L11 -62" stroke="#1d1d1d" stroke-width="2.4"/>');
  var gAnu = G(155, 196, 0.95, 0, wig() + neck('#2a2420') +
    P('M-8 -92 L-2 -136 L10 -94 Z', '#2a2420', 1.4) + '<path d="M-2 -122 L0 -100" stroke="' + GOLD + '" stroke-width="2"/>' +
    P('M-20 -70 C-22 -92 -6 -100 6 -96 C14 -94 20 -88 28 -84 L56 -72 C60 -70 60 -64 56 -62 L30 -58 C20 -52 10 -44 6 -38 L-10 -38 Z', K.grad('l', ['#4a4440', '#1d1a18']), 1.5) +
    '<path d="M10 -84 C14 -86 18 -84 20 -82" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="16" cy="-83" r="1.2" fill="#111"/><circle cx="56" cy="-67" r="2.2" fill="#111"/>');
  var gThot = G(250, 196, 0.95, 0, wig() + neck('#f2ede0') +
    P('M-18 -70 C-20 -92 -4 -100 8 -94 C14 -90 18 -84 20 -80 L14 -66 C8 -52 6 -44 6 -38 L-10 -38 Z', K.grad('l', ['#ffffff', '#d8d2c2']), 1.5) +
    '<path d="M-14 -88 C-6 -96 6 -96 12 -90 L8 -82 C0 -88 -8 -86 -14 -80 Z" fill="#2a2420"/>' +
    P('M16 -84 C40 -82 62 -68 72 -38 L66 -36 C56 -62 38 -74 14 -76 Z', K.grad('l', ['#4a4440', '#1d1a18']), 1.4) +
    '<circle cx="10" cy="-82" r="2.6" fill="#fff" stroke="' + INK + '"/><circle cx="10.5" cy="-82" r="1.2" fill="#111"/>');
  var gIzisz = G(345, 196, 0.95, 0, P('M-14 -104 L-14 -132 L0 -132 L0 -118 L12 -118 L12 -104 Z', K.grad('l', [GOLD, '#b8861a']), 1.4) + '<path d="M-10 -128 V-108 M-4 -128 V-108" stroke="' + BLUE + '" stroke-width="2"/>' +
    neck(SKIN) + P('M-24 -50 L-26 -82 C-24 -98 -8 -104 4 -98 C10 -94 12 -86 12 -80 L16 -70 L12 -68 L13 -62 L10 -60 C10 -56 6 -52 2 -52 L0 -38 L-12 -38 Z', K.grad('l', ['#e2a874', SKIN]), 1.5) +
    P('M-30 -8 L-34 -72 C-34 -100 -6 -108 6 -96 L8 -88 C-4 -92 -12 -86 -12 -76 L-8 -50 L-12 -40 L-12 -8 Z', K.grad('l', ['#2a2a3a', '#111118']), 1.4) +
    '<path d="M2 -82 C4 -84 8 -84 10 -82" fill="none" stroke="#1d1d1d" stroke-width="1.8"/><path d="M10 -82 L16 -80" stroke="#1d1d1d" stroke-width="1.4"/><path d="M6 -60 C8 -60 10 -60 11 -61" fill="none" stroke="#9a3a2a" stroke-width="1.6"/>' +
    '<circle cx="-14" cy="-58" r="3" fill="' + GOLD + '" stroke="' + INK + '"/>');
  var p8 = K.svg(paper('#f5ead2') +
    '<rect x="0" y="198" width="400" height="6" fill="' + GOLD + '"/>' +
    gRe + gAnu + gThot + gIzisz +
    T(60, 226, 'Ré', { w: 700, s: 14 }) + T(60, 244, 'a napisten', { s: 11 }) +
    T(155, 226, 'Anubisz', { w: 700, s: 14 }) + T(155, 244, 'a holtak őrzője', { s: 11 }) +
    T(250, 226, 'Thot', { w: 700, s: 14 }) + T(250, 244, 'az írás és', { s: 11 }) + T(250, 258, 'a tudás istene', { s: 11 }) +
    T(345, 226, 'Ízisz', { w: 700, s: 14 }) + T(345, 244, 'varázslatos', { s: 11 }) + T(345, 258, 'anyaistennő', { s: 11 }) +
    L(46, 72, 34, 30, 'napkorong', 'middle') +
    L(82, 118, 108, 44, 'sólyomfej', 'middle') +
    L(186, 130, 196, 58, 'sakálfej', 'middle') +
    L(298, 138, 290, 50, 'íbiszcsőr', 'middle') +
    L(345, 76, 396, 30, 'trón a fején', 'end'),
    'Négy egyiptomi isten feje oldalról: Ré sólyomfejjel és napkoronggal, Anubisz sakálfejjel, Thot íbiszfejjel, Ízisz trónt formázó fejdísszel');

  /* ---------- 9. Tutanhamon maszkja ---------- */
  var stripes = '', yy;
  for (yy = 44; yy < 130; yy += 9) { var hw = 68 * Math.sqrt(Math.max(0, 1 - Math.pow((yy - 130) / 100, 2))); stripes += '<path d="M' + f1(200 - hw + 2) + ' ' + yy + ' H' + f1(200 + hw - 2) + '" stroke="' + LAPIS + '" stroke-width="4.5"/>'; }
  var lap = '';
  for (yy = 134; yy < 268; yy += 10) { var t = (yy - 120) / 150, xl = 140 - 20 * t, xr = 160 + 2 * t; lap += '<path d="M' + f1(xl + 1) + ' ' + yy + ' H' + f1(xr - 1) + '" stroke="' + LAPIS + '" stroke-width="5"/>'; }
  var collarM = '';
  [[LAPIS, 0], [GOLD, 12], ['#c0392b', 22], ['#3fa8a0', 32], [GOLD, 42], [LAPIS, 52]].forEach(function (b) {
    collarM += '<path d="M' + (110 + b[1] * 0.3) + ' ' + (292) + ' C' + (120 + b[1] * 0.4) + ' ' + (236 + b[1]) + ' ' + (160) + ' ' + (210 + b[1]) + ' 200 ' + (210 + b[1]) + ' C240 ' + (210 + b[1]) + ' ' + (280 - b[1] * 0.4) + ' ' + (236 + b[1]) + ' ' + (290 - b[1] * 0.3) + ' 292" fill="none" stroke="' + b[0] + '" stroke-width="9"/>';
  });
  var p9 = K.svg(K.sky('#e9dcc0', '#c9b088') +
    '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('r', [[0, '#fff3c0', 0.5], [1, '#fff3c0', 0]], { cx: 0.5, cy: 0.4, r: 0.55 }) + '"/>' +
    collarM + '<path d="M106 292 C114 220 160 196 200 196 C240 196 286 220 294 292" fill="none" stroke="' + INK + '" stroke-width="1.6"/>' +
    P('M140 120 L120 270 L162 270 L160 130 Z', GOLD, 1.6) + lap +
    '<g transform="translate(400 0) scale(-1 1)">' + P('M140 120 L120 270 L162 270 L160 130 Z', GOLD, 1.6) + lap + '</g>' +
    P('M132 132 C134 60 166 30 200 30 C234 30 266 60 268 132 Z', K.grad('l', ['#f8d870', GOLD, '#b8861a'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.8) + stripes +
    '<path d="M132 132 C134 60 166 30 200 30 C234 30 266 60 268 132" fill="none" stroke="' + INK + '" stroke-width="1.8"/>' +
    '<ellipse cx="158" cy="122" rx="9" ry="16" fill="' + K.ball(GOLD) + '" stroke="' + INK + '" stroke-width="1.4"/><ellipse cx="242" cy="122" rx="9" ry="16" fill="' + K.ball(GOLD) + '" stroke="' + INK + '" stroke-width="1.4"/><circle cx="158" cy="132" r="2.6" fill="#3a2a10"/><circle cx="242" cy="132" r="2.6" fill="#3a2a10"/>' +
    P('M162 84 L238 84 L240 96 L160 96 Z', K.grad('l', ['#ffe58a', GOLD]), 1.3) +
    P('M162 96 C162 74 178 66 200 66 C222 66 238 74 238 96 L236 140 C234 170 220 186 200 188 C180 186 166 170 164 140 Z', K.grad('r', ['#fff0a8', '#f2c24a', '#c9962a'], { cx: 0.42, cy: 0.38, r: 0.7 }), 1.8) +
    '<path d="M172 104 C178 98 190 98 196 104 M204 104 C210 98 222 98 228 104" fill="none" stroke="' + LAPIS + '" stroke-width="4"/>' +
    '<path d="M172 116 C178 110 190 110 194 116 C190 121 178 121 172 116 Z M206 116 C210 110 222 110 228 116 C222 121 210 121 206 116 Z" fill="#fbfbf4" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<circle cx="184" cy="116" r="3.6" fill="#1d1d1d"/><circle cx="216" cy="116" r="3.6" fill="#1d1d1d"/>' +
    '<path d="M194 116 L198 116 M172 116 L162 114 M228 116 L238 114" stroke="' + LAPIS + '" stroke-width="2.4"/>' +
    '<path d="M200 120 C198 134 194 144 196 148 C198 150 202 150 204 148 C206 144 202 134 200 120" fill="none" stroke="#a87a1a" stroke-width="1.4"/>' +
    '<path d="M188 162 C194 158 206 158 212 162 C206 168 194 168 188 162 Z" fill="#d9a03a" stroke="#8a5a1a" stroke-width="1.2"/>' +
    P('M190 188 L210 188 L208 236 C206 242 194 242 192 236 Z', K.grad('l', [LAPIS, BLUE]), 1.4) +
    '<path d="M192 196 L200 202 L208 196 M192 206 L200 212 L208 206 M192 216 L200 222 L208 216 M193 226 L200 232 L207 226" fill="none" stroke="' + GOLD + '" stroke-width="2"/>' +
    P('M186 84 C182 74 186 64 192 64 C196 66 194 74 194 84 Z', K.grad('l', ['#ffe58a', GOLD]), 1.2) + '<circle cx="190" cy="66" r="2" fill="#c0392b"/>' +
    P('M206 84 C204 72 206 62 210 58 C216 58 218 64 214 68 C212 72 212 78 214 84 Z', K.grad('l', ['#ffe58a', GOLD]), 1.2) + '<circle cx="211" cy="62" r="1.6" fill="#1d1d1d"/>' +
    L(150, 90, 70, 60, 'nemesz-fejkendő:\nkék üveg és arany', 'middle') +
    L(190, 66, 120, 20, 'keselyű', 'middle') +
    L(212, 60, 280, 20, 'kobra', 'middle') +
    L(180, 116, 112, 150, 'kifestett szem', 'end') +
    L(208, 224, 320, 190, 'műszakáll', 'start') +
    L(268, 262, 396, 246, 'széles gallér\nfélkövekkel', 'end') +
    L(226, 150, 330, 120, 'arany arc', 'start'),
    'Tutanhamon arany halotti maszkja szemből: nemesz-fejkendő, keselyű és kobra a homlokon, kifestett szem, műszakáll, széles gallér');

  /* ---------- 10. Saduf ---------- */
  var p10 = K.svg(K.sky('#cfe7f7', '#fbf2dc') +
    K.sun(40, 40, 16) +
    P('M0 240 C40 236 80 244 120 238 L120 300 L0 300 Z', K.grad('l', ['#6fb0e6', '#2f6fae']), 1.4) +
    '<path d="M10 254 q8 -4 16 0 t16 0 M60 268 q8 -4 16 0 t16 0" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>' +
    P('M120 238 C130 230 140 226 160 226 L400 226 L400 300 L120 300 Z', K.grad('l', ['#7a6a4a', '#5a4a30']), 1.6) +
    '<path d="M250 226 L250 238 L400 238 L400 226" fill="#4f8ac8" stroke="' + INK + '" stroke-width="1.2"/>' +
    [300, 320, 340, 360, 380].map(function (x) { return '<path d="M' + x + ' 226 C' + (x - 2) + ' 200 ' + (x + 2) + ' 184 ' + x + ' 170" fill="none" stroke="#8a7a2a" stroke-width="2"/><ellipse cx="' + x + '" cy="168" rx="3.4" ry="9" fill="#e2c24a" stroke="' + INK + '" stroke-width="1"/>'; }).join('') +
    palm(150, 228, 0.8) +
    P('M200 226 L206 110 L214 110 L218 226 Z', K.grad('l', ['#b8905a', '#8a6a3a']), 1.4) + P('M228 226 L230 112 L238 112 L244 226 Z', K.grad('l', ['#b8905a', '#8a6a3a']), 1.4) +
    P('M200 110 L244 110 L244 118 L200 118 Z', '#7a5a3a', 1.4) +
    '<path d="M86 178 L296 88" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M86 178 L296 88" stroke="#b8905a" stroke-width="4.5" stroke-linecap="round"/>' +
    '<circle cx="222" cy="114" r="4" fill="#5a3a1a" stroke="' + INK + '"/>' +
    '<circle cx="296" cy="88" r="17" fill="' + K.ball('#8a6a4a', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M86 178 L86 232" stroke="#7a5a2a" stroke-width="2"/>' +
    P('M76 232 L96 232 L92 250 L80 250 Z', K.grad('l', ['#c98a4a', '#8a5a2a']), 1.4) +
    worker(130, 238, 0.85, -1, { arms: '<path d="M20 -74 L44 -88" stroke="#2b2b2b" stroke-width="7" stroke-linecap="round"/><path d="M20 -74 L44 -88" stroke="' + SKIN + '" stroke-width="5" stroke-linecap="round"/>' }) +
    L(292, 74, 316, 20, 'ellensúly (kő vagy agyag)', 'middle') +
    L(160, 146, 150, 70, 'hosszú emelőrúd', 'middle') +
    L(222, 114, 240, 40, 'forgópont', 'middle') +
    L(240, 180, 290, 150, 'tartóoszlopok', 'start') +
    L(86, 244, 44, 214, 'vödör', 'end') +
    L(40, 270, 60, 290, 'Nílus', 'start') +
    L(320, 234, 330, 270, 'öntözőcsatorna', 'middle') +
    L(360, 172, 372, 136, 'búza', 'middle'),
    'Saduf, az ókori vízemelő: emelőrúd forgóponttal, a végén ellensúly, a másik végén vödör; a víz csatornán át a búzaföldre folyik');

  /* ---------- 11. Rosette-i kő ---------- */
  var hiero = '', demo = '', greek = '', ri;
  for (ri = 0; ri < 5; ri++) hiero += '<path d="M' + (150 + (ri % 2) * 6) + ' ' + (70 + ri * 10) + ' h' + (90 - ri * 6) + '" stroke="#e8e2d2" stroke-width="3.6" stroke-dasharray="3 2 6 2 2 3"/>';
  for (ri = 0; ri < 6; ri++) demo += '<path d="M138 ' + (130 + ri * 10) + ' q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#e8e2d2" stroke-width="1.6"/>';
  for (ri = 0; ri < 7; ri++) greek += '<path d="M134 ' + (200 + ri * 10) + ' h134" stroke="#e8e2d2" stroke-width="2.4" stroke-dasharray="4 2 2 2 5 2"/>';
  var p11 = K.svg(paper('#efe8da') +
    P('M130 280 L128 120 L140 70 L176 52 L214 60 L250 54 L272 90 L276 280 Z', K.grad('l', ['#5a5a62', '#34343a'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 2) +
    hiero + demo + greek +
    '<path d="M136 118 H270 M134 188 H272" stroke="#8a8a92" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    L(244, 80, 300, 70, 'hieroglifa', 'start') +
    L(262, 150, 300, 150, 'démotikus írás', 'start') +
    L(266, 230, 300, 230, 'görög írás', 'start') +
    T(200, 296, 'ugyanaz a szöveg háromféle írással', { s: 11.5 }),
    'A rosette-i kő: ugyanaz a szöveg hieroglifákkal, démotikus írással és görögül');

  /* ---------- 12. Szent macska ---------- */
  var p12 = K.svg(paper('#f3ead6') +
    K.shadow(200, 270, 60, 6) +
    P('M150 270 L250 270 L250 278 L150 278 Z', '#8a6a46', 1.4) +
    G(200, 270, 1, 0, '<path d="M-36 0 C-44 -30 -40 -80 -24 -110 C-18 -122 -14 -134 -16 -146 L-20 -172 L-6 -156 C-2 -158 2 -158 6 -156 L20 -172 L16 -146 C14 -134 18 -122 24 -110 C40 -80 44 -30 36 0 Z" fill="' + K.grad('l', ['#6a6458', '#2f2c28'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M36 0 C56 -6 62 -24 50 -30" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><path d="M36 0 C56 -6 62 -24 50 -30" fill="none" stroke="#4a4640" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path d="M-12 -150 L-4 -150 M4 -150 L12 -150" stroke="' + GOLD + '" stroke-width="3"/><circle cx="-8" cy="-140" r="2" fill="' + GOLD + '"/><circle cx="8" cy="-140" r="2" fill="' + GOLD + '"/>' +
      '<path d="M-22 -104 C-10 -96 10 -96 22 -104" fill="none" stroke="' + GOLD + '" stroke-width="3"/><path d="M-4 -98 L0 -88 L4 -98 Z" fill="#3fa8c8" stroke="' + INK + '" stroke-width="1"/>' +
      '<circle cx="20" cy="-156" r="4" fill="none" stroke="' + GOLD + '" stroke-width="2.4"/>' +
      '<path d="M-20 0 V-40 M20 0 V-40" stroke="#1d1a18" stroke-width="1.4"/>') +
    L(220, 114, 290, 90, 'arany fülbevaló', 'start') +
    L(204, 176, 290, 170, 'nyakék', 'start') +
    T(200, 296, 'Básztet istennő szent állata', { s: 11.5, w: 700 }),
    'Ülő, bronz macskaszobor arany fülbevalóval és nyakéket');

  S.addFuzet({
    id: 'okori-egyiptom',
    order: 11,
    title: 'Az ókori Egyiptom és a piramisok',
    icon: '🏺',
    color: '#9a6a12',
    blurb: 'Fáraók, múmiák, hieroglifák és a világ leghíresebb piramisai a Nílus partján.',
    cover: cover,
    links: [
      { href: '#/lecke/tortenelem/okor', label: '🏛️ Az ókor – történelem lecke' },
      { href: '#/lecke/tori-alap/oskor-civilizaciok', label: '📜 Őskor és az első civilizációk' },
      { href: '#/idovonal', label: '⏳ Idővonal-játék' },
      { href: '#/fuzetek/lovagok-varak', label: '🏰 Füzet: Lovagok és várak' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Miért épp a Nílus mentén?',
        text: [
          'Egyiptom nagy része **sivatag**. Csak a **Nílus** két partján van egy keskeny, zöld sáv, ahol lehet élni és földet művelni.',
          'Az ókorban a Nílus minden nyáron kiöntött. Amikor a víz visszahúzódott, fekete, termékeny **iszapot** hagyott a földeken. Az egyiptomiak ezért hívták országukat „Fekete földnek”, a sivatagot pedig „Vörös földnek”.',
          'A folyón hajóztak, kereskedtek, és a hatalmas kőtömböket is vízen szállították.'
        ],
        art: p1, caption: 'A Nílus délről északra folyik, és a Földközi-tengerbe ömlik.',
        tudtad: 'A Nílus a Föld egyik leghosszabb folyója: több mint 6600 km hosszú.',
        extra: 'A nyári áradást az etiópiai monszunesők okozták. Az Asszuáni-gát 1970-es elkészülte óta az áradás elmarad, ezért ma műtrágyára és öntözésre van szükség.'
      },
      {
        type: 'abra', title: 'A gízai piramisok',
        art: p2, caption: 'A gízai fennsík három nagy piramisa és a Nagy Szfinx.',
        text: [
          'Kairó mellett, **Gízában** áll a három leghíresebb piramis. Ezek fáraók **sírjai** voltak, kb. **4500 éve** épültek.',
          'A legnagyobb a **Kheopsz-piramis** (Hufu fáraóé). Eredetileg kb. 146 méter magas volt, ma – a csúcsa és a fehér burkolata nélkül – valamivel alacsonyabb. Előttük őrködik a **Nagy Szfinx**: oroszlántest emberi fejjel.'
        ],
        extra: 'Khephrén piramisa azért tűnik magasabbnak a Kheopsz-piramisnál, mert magasabb talajon áll, és a csúcsán még megvan az eredeti mészkőburkolat egy része.'
      },
      {
        type: 'abra', title: 'A Nagy Piramis belseje',
        art: p3, caption: 'A Kheopsz-piramis metszete (egyszerűsítve).',
        text: [
          'A piramis szinte tömör kőhegy, de belül folyosók és kamrák rejtőznek. A meredek **Nagy Galéria** a **Király-kamrához** vezet, ahol egy vörös gránit szarkofág áll.',
          'A Király-kamra fölötti **tehermentesítő kamrák** elosztják az óriási kőtömeg súlyát, hogy a mennyezet ne szakadjon be.'
        ],
        tudtad: 'A „királyné-kamra” nevét a régi utazóktól kapta – valójában sosem temettek bele királynét.'
      },
      {
        type: 'kerdes', title: 'Hogyan épültek a piramisok?',
        text: [
          'A Nagy Piramisba nagyjából **2,3 millió** kőtömb került, egy-egy átlagosan kb. **2,5 tonnás** – annyi, mint két kisautó. Daru és vasszerszám nélkül, rézvésővel, kőkalapáccsal és rengeteg kötéllel dolgoztak.',
          'A tömböket **fa szánokon** húzták, és a szán előtt **vízzel locsolták a homokot**: a nedves homokon sokkal könnyebben csúszik a teher. Az épülő piramis mellé **rámpákat** emeltek.',
          'Ma már tudjuk, hogy nem rabszolgák, hanem **fizetett munkások** és szakemberek dolgoztak itt. A közelben megtalálták a munkásfalut és a sírjaikat is.'
        ],
        art: p4, caption: 'Munkások szánon húznak egy kőtömböt a rámpán.',
        tudtad: 'Egy ősi egyiptomi sírfestményen is látszik, ahogy egy ember vizet önt egy óriási szobrot vivő szán elé.'
      },
      {
        type: 'kerdes', title: 'Ki volt a fáraó?',
        text: [
          'A **fáraó** volt Egyiptom királya. Az egyiptomiak szerint isteni hatalma volt: ő tartotta fenn a világ rendjét.',
          'Fontos jelei voltak: a **kettős korona** Felső- és Alsó-Egyiptom egységét mutatta, a homlokán ágaskodó **kobra** megvédte, a **pásztorbot** és a **korbács** azt jelentette, hogy ő vezeti és óvja a népét.',
          'A fáraók gyakran **műszakállat** viseltek – még a női fáraó, Hatsepszut is!'
        ],
        art: p5, caption: 'Egy fáraó a jelképeivel.',
        tudtad: 'A „fáraó” szó eredetileg a „nagy ház”, vagyis a királyi palota neve volt.'
      },
      {
        type: 'kerdes', title: 'Hogyan készült a múmia?',
        text: [
          'Az egyiptomiak hittek a halál utáni életben, és azt gondolták, hogy ehhez a testnek is meg kell maradnia. Ezért a halottakat **mumifikálták**.',
          'A belső szerveket kivették, és **kanópuszedényekbe** tették. A testet **nátronsóval** borították, amely kiszárította. Végül sok-sok **vászonpólyával** betekerték, és közé védő **amuletteket** tettek.',
          'Az egész munka kb. **70 napig** tartott.'
        ],
        art: p6, caption: 'Bepólyált múmia és a négy kanópuszedény.',
        tudtad: 'A szívet a testben hagyták: azt hitték, a túlvilágon a szívet megmérik egy tollal szemben.'
      },
      {
        type: 'kerdes', title: 'Mi az a hieroglifa?',
        text: [
          'A **hieroglifák** az ókori egyiptomi írás képjelei. Volt köztük olyan, amely egy hangot jelölt, például a bagoly az „m” hangot, és olyan, amely egy egész szót vagy gondolatot.',
          'A fáraók nevét egy ovális keretbe, **kártusba** írták.',
          'Sokáig senki sem tudta elolvasni őket. A megoldást a **rosette-i kő** hozta, amelyen ugyanaz a szöveg hieroglifákkal és görögül is szerepel. Ennek segítségével **Champollion** francia kutató **1822-ben** megfejtette az írást.'
        ],
        art: p7, caption: 'Egy kártus II. Ramszesz nevével, és néhány hieroglifa a hangjával.',
        tudtad: 'A hieroglifákat írhatták balról jobbra, jobbról balra vagy fentről lefelé is. Az állatok feje mindig a sor eleje felé néz.'
      },
      {
        type: 'kerdes', title: 'Kik voltak az egyiptomi istenek?',
        text: [
          'Az egyiptomiak **sok istent** tiszteltek. Sokukat állatfejjel ábrázolták, mert az állat tulajdonságai az isten erejét mutatták.',
          '**Ré**, a napisten sólyomfejjel és napkoronggal jelent meg. **Anubisz** sakálfeje a temetők őrzőjére emlékeztetett. **Thot** íbiszfejű isten volt, az írás tudója. **Ízisz** fején trón formájú jel áll.'
        ],
        art: p8, caption: 'Négy isten fejdísze oldalnézetből.',
        tudtad: 'Az egyiptomi falfestményeken az embereket többnyire oldalról festették, de a szemüket szemből – ezért olyan különleges ez a stílus.'
      },
      {
        type: 'kerdes', title: 'Mi volt Tutanhamon sírjában?',
        text: [
          '**Tutanhamon** fiatalon, kb. 18-19 évesen halt meg. Sírját a **Királyok völgyében** szinte érintetlenül találta meg **Howard Carter** angol régész **1922-ben**.',
          'A sírban több ezer kincs volt: aranyozott szekerek, ékszerek, bútorok, és a fáraó múmiáján a híres **arany maszk**.',
          'A maszk több mint **10 kg** színaranyból készült, és kék üveg, valamint féldrágakövek díszítik.'
        ],
        art: p9, caption: 'Tutanhamon halotti maszkja.',
        tudtad: 'A homlokon a keselyű Felső-, a kobra Alsó-Egyiptomot jelképezi.'
      },
      {
        type: 'kerdes', title: 'Hogyan éltek a hétköznapi emberek?',
        text: [
          'A legtöbb egyiptomi **földműves** volt. Búzát és árpát termesztettek, ebből **kenyeret** sütöttek és **sört** főztek. Hagymát, babot, fügét és datolyát is ettek.',
          'A vizet a **saduffal** emelték ki a folyóból: egy hosszú rúd egyik végén vödör, a másikon nehéz ellensúly volt, így kis erővel is sok vizet lehetett felemelni.',
          'A gyerekek labdáztak, babáztak, és a felnőttek a **szenet** nevű táblajátékot is szerették.'
        ],
        art: p10, caption: 'A saduf: egyszerű emelő a víz kiemelésére.',
        tudtad: 'Saduffal ma is emelnek vizet a világ több részén.'
      },
      {
        type: 'idovonal', title: 'Egyiptom története röviden',
        text: ['Az évszámok nagyrészt kb. értékek (i. e. = időszámításunk előtt).'],
        art: p11, caption: 'A rosette-i kő három írással.',
        items: [
          { y: 'kb. i. e. 3100', t: 'Felső- és Alsó-Egyiptom egyesül egy királyságba.' },
          { y: 'kb. i. e. 2560', t: 'Elkészül a **Kheopsz-piramis**.' },
          { y: 'kb. i. e. 1550–1070', t: 'Az **Újbirodalom** kora: a fáraókat a Királyok völgyében temetik el.' },
          { y: 'kb. i. e. 1323', t: 'Meghal az ifjú **Tutanhamon** fáraó.' },
          { y: 'i. e. 30', t: 'Meghal **Kleopátra**, Egyiptom római provincia lesz.' },
          { y: '1799', t: 'Francia katonák megtalálják a **rosette-i követ**.' },
          { y: '1822', t: '**Champollion** megfejti a hieroglifákat.' },
          { y: '1922', t: '**Howard Carter** megtalálja Tutanhamon sírját.' }
        ]
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🏔️', t: 'A Nagy Piramis kb. **3800 évig** volt a világ legmagasabb ember alkotta építménye.' },
          { icon: '👑', t: 'Kleopátra időben közelebb élt a Holdra szálláshoz, mint a Nagy Piramis építéséhez!' },
          { icon: '🐈', t: 'A macska szent állat volt, Básztet istennő állata. Sok macskát még mumifikáltak is.' },
          { icon: '📜', t: 'Az egyiptomiak a **papirusz** nevű vízinövényből „papírt” készítettek – innen ered a papír szó is.' }
        ],
        art: p12
      }
    ],
    quiz: [
      { q: 'Melyik folyó mentén alakult ki az ókori egyiptomi civilizáció?', options: ['A Duna mentén', 'A Nílus mentén', 'A Tigris mentén', 'Az Amazonas mentén'], answer: 1, explain: 'Egyiptom élete a Nílushoz kötődött: a folyó áradása tette termékennyé a földet.' },
      { q: 'Melyik fáraó sírjaként épült a gízai Nagy Piramis?', options: ['Tutanhamoné', 'Kleopátráé', 'Kheopszé (Hufué)', 'Dzsószeré (Zoszer)'], answer: 2, explain: 'A Nagy Piramis Kheopsz (Hufu) fáraó sírja, kb. i. e. 2560 körül készült el.' },
      { q: 'Mit tettek a kanópuszedényekbe a mumifikálás során?', options: ['Ételt', 'A halott belső szerveit', 'A halott ékszereit és amulettjeit', 'Papirusztekercseket'], answer: 1, explain: 'A négy kanópuszedénybe a kivett belső szervek kerültek.' },
      { q: 'Melyik lelet segítségével fejtette meg Champollion a hieroglifákat?', options: ['A rosette-i kő', 'Tutanhamon maszkja', 'A Nagy Szfinx', 'A Kheopsz-piramis'], answer: 0, explain: 'A rosette-i kövön ugyanaz a szöveg hieroglifákkal és görögül is szerepel.' },
      { q: 'Ki fedezte fel 1922-ben Tutanhamon szinte érintetlen sírját?', options: ['Howard Carter', 'Jean-François Champollion', 'Napóleon', 'Kolumbusz Kristóf'], answer: 0, explain: 'Howard Carter angol régész találta meg a sírt a Királyok völgyében.' }
    ],
    stickers: {
      read: { name: 'Piramis', svg: '<g><path d="M8 80 L50 18 L62 80 Z" fill="#f2d9a0" stroke="#2b2b2b" stroke-width="2.5" stroke-linejoin="round"/><path d="M62 80 L50 18 L92 72 Z" fill="#c9a066" stroke="#2b2b2b" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 66 H58 M32 50 H55 M41 34 H52" stroke="#9a7a48" stroke-width="1.5"/><circle cx="80" cy="24" r="9" fill="#ffd447" stroke="#c9861a" stroke-width="2"/></g>' },
      quiz: { name: 'Arany maszk', svg: '<g><path d="M22 92 L28 40 C30 18 40 10 50 10 C60 10 70 18 72 40 L78 92 Z" fill="#e2b13c" stroke="#2b2b2b" stroke-width="2.5"/><path d="M30 30 H70 M28 42 H72 M27 54 H73 M26 66 H74 M24 78 H76" stroke="#24407a" stroke-width="4"/><path d="M36 36 C36 26 42 22 50 22 C58 22 64 26 64 36 L63 54 C62 64 56 70 50 70 C44 70 38 64 37 54 Z" fill="#f6cf5a" stroke="#2b2b2b" stroke-width="2"/><path d="M40 42 h6 M54 42 h6" stroke="#1d1d1d" stroke-width="2.5"/><path d="M46 70 L54 70 L53 88 L47 88 Z" fill="#24407a" stroke="#2b2b2b" stroke-width="1.5"/></g>' }
    }
  });
})();
