/* „Miért? Hogyan?” képes füzet – Magyar történelem gyerekeknek: honfoglalás és királyok (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var RED = '#a8302a', GOLD = '#e0b53a', GRN = '#3a7a3a', SKIN = '#f1c7a1', LEATH = '#8a5a32', FELT = '#d8c8a4', STONE = '#c8bca4';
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
  function night(c1, c2) { return '<rect width="400" height="300" fill="' + K.grad('l', [c1 || '#1a2244', c2 || '#2e3e74']) + '"/>'; }
  /* címke világos cédulán – sötét háttérhez */
  function LB(x1, y1, x2, y2, s, a) {
    a = a || (x2 < x1 ? 'end' : 'start');
    var ls = String(s).split('\n'), n = ls.length, w = Math.max.apply(null, ls.map(function (t) { return t.length; })) * 6.3 + 8;
    var dx = a === 'start' ? 3 : a === 'end' ? -3 : 0, dy = a === 'middle' ? (y2 < y1 ? -4 : 13) : 4;
    if (a === 'middle' && n > 1) dy += (y2 < y1 ? -1 : 1) * Math.round(12.5 * 1.15) * (n - 1) / 2;
    var ty = y2 + dy, top = ty - 14 * (n - 1) / 2 - 11, bot = ty + 14 * (n - 1) / 2 + 4;
    var left = a === 'start' ? x2 + dx - 5 : a === 'end' ? x2 + dx - w + 5 : x2 - w / 2;
    return '<rect x="' + f1(left) + '" y="' + f1(top) + '" width="' + f1(w) + '" height="' + f1(bot - top) + '" rx="4" fill="#fdf8ec" opacity=".88"/>' + L(x1, y1, x2, y2, s, a);
  }
  /* ló oldalnézetben (jobbra néz), talppont (0,0) */
  function horseIn(c) {
    c = c || '#8a5a32';
    return '<path d="M-34 -46 C-48 -44 -54 -24 -48 -8 C-44 -22 -42 -34 -34 -40 Z" fill="' + mix(c, -0.45) + '"/>' +
      '<path d="M-26 -34 L-30 0 H-23 L-19 -32 Z M-16 -32 L-14 0 H-7 L-9 -32 Z" fill="' + mix(c, -0.12) + '"/>' +
      '<path d="M18 -32 L18 0 H25 L25 -32 Z M28 -36 L32 0 H39 L34 -38 Z" fill="' + mix(c, -0.12) + '"/>' +
      '<path d="M-30 0 h7 v-4 h-7 Z M-14 0 h7 v-4 h-7 Z M18 0 h7 v-4 h-7 Z M32 0 h7 v-4 h-7 Z" fill="#2a2018"/>' +
      '<path d="M-34 -42 C-34 -58 -10 -60 10 -58 C22 -58 28 -62 34 -72 L44 -88 C48 -94 56 -92 58 -86 L66 -70 C68 -64 62 -62 58 -66 L50 -74 C46 -64 40 -52 36 -42 C32 -30 20 -28 10 -28 C-6 -28 -20 -28 -28 -32 C-32 -34 -34 -38 -34 -42 Z" fill="' + K.body(c, { k: 0.22 }) + '"/>' +
      '<path d="M34 -72 L44 -88 C46 -92 50 -94 52 -92 C46 -84 42 -74 38 -64 Z" fill="' + mix(c, -0.45) + '"/>' +
      '<circle cx="54" cy="-84" r="1.8" fill="#1d1d1d" stroke="none"/><path d="M48 -92 L50 -100 L54 -92" fill="' + c + '"/>';
  }
  function horse(x, y, s, c, flip) { return G(x, y, s, horseIn(c), 0, flip); }
  /* lovas íjász a lovon (a ló koordinátáiban) */
  function riderIn(coat, bow) {
    coat = coat || RED;
    return '<path d="M-8 -64 C-20 -56 -30 -44 -36 -36" fill="none" stroke="#9aa0a8" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M-14 -78 L-6 -80 L-2 -48 L-10 -46 Z" fill="' + K.body(LEATH, { k: 0.2 }) + '"/><path d="M-12 -79 L-16 -92 M-9 -80 L-11 -93 M-6 -80 L-6 -92" fill="none" stroke-width="1.2"/>' +
      '<path d="M-4 -62 L14 -58 L12 -46 L-2 -48 Z" fill="' + mix(coat, -0.2) + '"/><path d="M10 -52 L14 -30 L8 -28 L4 -50 Z" fill="' + mix(coat, -0.2) + '"/>' +
      '<path d="M5 -32 L16 -32 L19 -26 L5 -26 Z" fill="#3a2a1a"/><path d="M10 -50 L11 -24 M5 -23 H17" fill="none" stroke="#5a5a5a" stroke-width="1.6"/>' +
      '<path d="M-8 -60 L-6 -96 C-2 -100 10 -100 14 -96 L16 -60 Z" fill="' + K.body(coat, { k: 0.2 }) + '"/>' + '<rect x="-8" y="-68" width="24" height="4" fill="#5a3a1a"/>' +
      '<path d="M8 -64 h10 v12 h-10 Z" fill="' + GOLD + '"/>' +
      '<path d="M0 -98 L2 -92 H8 L10 -98 Z" fill="' + SKIN + '"/>' +
      '<circle cx="5" cy="-106" r="8" fill="' + K.ball(SKIN, { k: 0.25 }) + '"/><path d="M2 -102 C4 -100 8 -100 10 -102" fill="none" stroke="#3a2a1a" stroke-width="1.4"/><circle cx="8" cy="-108" r="1" fill="#1d1d1d" stroke="none"/>' +
      '<path d="M-4 -108 C-3 -122 6 -130 8 -134 C10 -126 14 -116 14 -107 Z" fill="' + K.body('#e8dcc4', { k: 0.15 }) + '"/><path d="M-5 -108 H15" stroke="#7a5a3a" stroke-width="3"/>' +
      (bow === false ? '<path d="M12 -92 L26 -76 L30 -78" fill="none" stroke="' + coat + '" stroke-width="5" stroke-linecap="round"/>' :
        '<path d="M12 -90 L36 -88" stroke="' + coat + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M34 -124 C28 -120 44 -104 40 -88 C44 -74 28 -58 34 -52" fill="none" stroke="#5a3a1a" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M34 -124 L18 -88 L34 -52" fill="none" stroke="#e8e0c8" stroke-width="1"/><path d="M18 -88 L54 -88" stroke="#5a3a1a" stroke-width="1.4"/><path d="M54 -88 l-5 -3 v6 Z" fill="#5a5a5a"/>');
  }
  function rider(x, y, s, horseC, coat, flip, bow) { return G(x, y, s, horseIn(horseC) + riderIn(coat, bow), 0, flip); }
  function crownSmall(x, y, s) {
    return G(x, y, s, '<path d="M-22 0 L-24 -20 L-12 -10 L0 -26 L12 -10 L24 -20 L22 0 Z" fill="' + K.body(GOLD, { k: 0.3 }) + '"/><rect x="-24" y="0" width="48" height="8" fill="' + K.body(GOLD, { k: 0.3 }) + '"/>' +
      '<circle cx="0" cy="4" r="2.6" fill="#c0392b"/><circle cx="-14" cy="4" r="2" fill="#2f8a4a"/><circle cx="14" cy="4" r="2" fill="#2f8a4a"/><path d="M0 -26 V-36 M-4 -32 H4" fill="none" stroke-width="2"/>');
  }
  function raven(x, y, s, ring) {
    return G(x, y, s, '<path d="M-30 10 L-44 20 L-40 8 L-48 2 L-30 2 Z" fill="#1d1d24"/>' +
      '<path d="M-32 4 C-30 -14 -6 -24 12 -18 C22 -14 26 -6 22 4 C12 16 -18 18 -32 4 Z" fill="' + K.body('#2a2a36', { k: 0.35 }) + '"/>' +
      '<path d="M-20 -4 C-10 -14 6 -14 12 -6 C2 -2 -10 0 -20 -4 Z" fill="#3a3a4a"/>' +
      '<circle cx="18" cy="-20" r="11" fill="' + K.ball('#2a2a36', { k: 0.4 }) + '"/><circle cx="22" cy="-23" r="2" fill="#ffffff" stroke="none"/>' +
      '<path d="M27 -22 L44 -16 L27 -14 Z" fill="#3a3a3a"/><path d="M-4 16 L-6 26 M6 14 L6 26 M-10 26 H0 M2 26 H12" fill="none" stroke-width="1.6"/>' +
      (ring ? '<circle cx="48" cy="-12" r="6" fill="none" stroke="' + GOLD + '" stroke-width="3"/><circle cx="48" cy="-18" r="2.4" fill="#c0392b" stroke-width=".8"/>' : ''));
  }
  function mountains(d) { return '<path d="' + d + '" fill="none" stroke="#8a6a4a" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><path d="' + d + '" fill="none" stroke="#5a4030" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>'; }
  function riv(d, w) { return '<path d="' + d + '" fill="none" stroke="#3b7fc4" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function yurt(x, y, s) {
    return G(x, y, s, '<path d="M-40 0 V-30 L-36 -34 H36 L40 -30 V0 Z" fill="' + K.body(FELT, { k: 0.15 }) + '"/>' +
      '<path d="M-36 -34 C-30 -56 30 -56 36 -34 Z" fill="' + K.body(mix(FELT, -0.08), { k: 0.15 }) + '"/>' +
      '<path d="M-40 -18 H40 M-38 -30 H38" stroke="#8a3a2a" stroke-width="2.4"/><path d="M-6 -50 V-58 M6 -50 V-58" stroke-width="1.6"/>' +
      '<path d="M-10 0 V-22 H10 V0 Z" fill="#a8302a"/><path d="M-10 -22 L10 0 M10 -22 L-10 0" stroke="#e0b53a" stroke-width="1"/>' +
      '<path d="M-30 -24 l6 -4 l6 4 l6 -4 l6 4 M10 -24 l6 -4 l6 4 l6 -4" fill="none" stroke="#5a3a2a" stroke-width="1"/>');
  }
  function sheep(x, y, s) {
    return G(x, y, s, '<path d="M-8 0 V8 M6 0 V8" stroke-width="2"/><path d="M-14 0 C-18 -10 -8 -16 0 -14 C8 -18 18 -10 14 0 C12 6 -12 6 -14 0 Z" fill="#f4f0e6"/><ellipse cx="16" cy="-8" rx="6" ry="5" fill="#3a3a3a"/>');
  }
  function stag(x, y, s, flip) {
    return G(x, y, s, '<path d="M-30 -30 L-44 -4 L-40 -2 L-24 -24 Z M-20 -26 L-28 4 L-24 4 L-14 -24 Z M16 -28 L32 -6 L36 -8 L22 -30 Z M24 -30 L44 -14 L46 -18 L30 -34 Z" fill="#f2eee4"/>' +
      '<path d="M-34 -36 C-30 -50 10 -54 26 -46 C34 -48 40 -58 44 -68 L56 -66 C56 -56 50 -44 40 -34 C34 -24 -20 -20 -34 -36 Z" fill="' + K.body('#fbf8f0', { k: 0.12 }) + '"/>' +
      '<path d="M44 -68 C46 -76 58 -78 62 -70 L66 -62 C60 -60 54 -62 52 -64 Z" fill="#f6f2e8"/><circle cx="56" cy="-70" r="1.6" fill="#1d1d1d" stroke="none"/>' +
      '<path d="M50 -76 C46 -90 36 -98 26 -100 M44 -88 C40 -92 34 -92 32 -90 M38 -94 C36 -104 40 -110 44 -114 M54 -78 C58 -92 70 -100 82 -100 M62 -90 C66 -96 70 -98 74 -96 M70 -98 C72 -108 70 -114 66 -118" fill="none" stroke="#c8a860" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M50 -76 C46 -90 36 -98 26 -100 M54 -78 C58 -92 70 -100 82 -100" fill="none" stroke-width=".8"/>', 0, flip);
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(K.sky('#f6c88a', '#fdf0dc') + K.sun(320, 70, 26) +
    '<path d="M0 190 C60 170 120 186 180 176 C260 162 320 180 400 170 V300 H0 Z" fill="' + K.grad('l', ['#c8b86a', '#9a8a4a']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M0 190 C60 170 120 186 180 176 C260 162 320 180 400 170 V300 H0 Z" fill="' + K.pat('grass', '#5a4a1a', { op: 0.5 }) + '"/>' +
    rider(160, 270, 1.6, '#7a4a2a', RED) + rider(310, 210, 0.8, '#d8d0c0', '#3a5a8a') + rider(60, 214, 0.7, '#4a3a2a', '#5a7a3a') +
    crownSmall(330, 70, 0.9),
    'Borító: lovas íjász vágtat a pusztán, mögötte két másik lovas; az égen a felkelő nap előtt egy aranykorona');

  /* ---------- 1. Honnan jöttek? ---------- */
  var p1 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#eef0d8', '#e0e4c0']) + '"/>' +
    P('M60 300 C80 260 140 240 200 250 C230 256 240 280 230 300 Z', K.grad('l', ['#6ab0d8', '#3f80b8']), 1.4) +
    P('M300 300 C290 270 300 230 320 220 C340 214 350 240 346 270 C344 290 340 300 340 300 Z', K.grad('l', ['#6ab0d8', '#3f80b8']), 1.4) +
    mountains('M30 120 C40 70 90 50 120 70 C140 84 140 130 120 170') +
    '<g fill="#8a6a4a" stroke="' + INK + '" stroke-width="1">' + [40, 70, 100, 130, 160].map(function (y) { return '<path d="M' + (350 - (y % 20)) + ' ' + y + ' l10 -18 l10 18 Z"/>'; }).join('') + '</g>' +
    riv('M300 40 C290 80 300 120 280 150 C266 170 300 200 316 222', 2.4) +
    riv('M170 60 C176 120 170 180 160 246', 2.4) +
    E(80, 130, 40, 34, '#c8dca0', 1.2) + '<ellipse cx="80" cy="130" rx="40" ry="34" fill="' + K.pat('grass', '#5a7a3a', { op: 0.5 }) + '"/>' +
    E(190, 200, 40, 22, '#e8d8a0', 1) +
    arr(386, 120, 300, 110, RED, 3, '7 5') + arr(296, 110, 214, 190, RED, 3, '7 5') + arr(176, 196, 104, 140, RED, 3, '7 5') +
    L(362, 60, 330, 24, 'Urál-hegység', 'middle') +
    L(388, 130, 340, 196, 'az ősök földje\naz Urál vidékén', 'middle') +
    L(286, 150, 230, 120, 'Volga', 'end') +
    L(200, 200, 230, 172, 'Etelköz', 'start') +
    L(56, 66, 30, 24, 'Kárpátok', 'start') +
    L(80, 140, 60, 210, 'Kárpát-medence:\naz új haza', 'middle') +
    T(150, 284, 'Fekete-tenger', { s: 12, w: 700, c: '#ffffff' }) +
    L(330, 240, 290, 280, 'Kaszpi-tenger', 'end'),
    'Vázlatos térkép: a magyarok ősei az Urál-hegység vidékéről indulva, a Volgán és Etelközön át, sok száz év alatt érkeztek a Kárpát-medencébe');

  /* ---------- 2. Élet a pusztán ---------- */
  var p2 = K.svg(K.sky('#a8d4f0', '#f0f8fc') + K.cloud(320, 60, 0.9) +
    K.ground(200, { c: '#b8c870', pat: 'grass' }) +
    yurt(110, 210, 1.6) + yurt(250, 200, 0.9) +
    horse(320, 250, 0.9, '#7a4a2a') + horse(370, 230, 0.6, '#d8d0c0', true) +
    sheep(200, 262, 1) + sheep(230, 276, 0.9) + sheep(176, 280, 0.8) +
    /* tűz és bogrács */
    '<path d="M30 270 L40 236 M60 270 L50 236 M40 236 H50" stroke="' + INK + '" stroke-width="2.4"/>' +
    P('M34 250 C34 266 56 266 56 250 Z', '#3a3a3a', 1.2) + '<path d="M45 236 V248" stroke="' + INK + '" stroke-width="1.4"/>' +
    P('M36 274 C38 262 42 266 44 258 C46 266 50 262 54 274 Z', '#f0901a', 1) +
    L(110, 170, 70, 120, 'jurta: nemezből\nkészült sátor', 'middle') +
    L(326, 210, 340, 160, 'ló', 'middle') +
    L(206, 254, 256, 240, 'juhnyáj', 'start') +
    L(45, 256, 20, 220, 'bogrács a tűz fölött', 'start') +
    L(250, 170, 230, 120, 'könnyen\nszétszedhető', 'middle') +
    L(150, 290, 110, 286, 'füves puszta', 'end'),
    'Pusztai tábor: nemezből készült jurták, legelésző lovak és juhok, a tűz fölött bogrács');

  /* ---------- 3. A honfoglaló harcos ---------- */
  var p3 = K.svg(K.sky('#f2dcae', '#fbf2de') +
    K.ground(270, { c: '#c8b870', pat: 'grass' }) + K.shadow(196, 282, 80, 8) +
    rider(180, 280, 1.9, '#8a5a32', RED) +
    L(191, 40, 140, 24, 'süveg', 'end') +
    L(256, 90, 316, 60, 'reflexíj', 'start') +
    L(161, 147, 92, 110, 'tegez\n(nyíltartó)', 'end') +
    L(127, 193, 70, 176, 'szablya', 'end') +
    L(205, 174, 316, 150, 'tarsoly', 'start') +
    L(203, 233, 316, 236, 'kengyel', 'start') +
    L(190, 128, 316, 118, 'kaftán', 'start') +
    L(161, 210, 60, 240, 'kis termetű,\nszívós ló', 'middle'),
    'Honfoglaló lovas íjász: süveg, kaftán, reflexíj, tegez nyilakkal, szablya, díszes tarsoly és kengyel; kis termetű, szívós lovon ül');

  /* ---------- 4. A honfoglalás ---------- */
  var CARP = 'M60 120 C80 50 200 30 280 50 C340 70 370 120 360 180 C350 230 300 270 250 270';
  var p4 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#eef0d8', '#e2e6c4']) + '"/>' +
    '<path d="M60 120 C80 50 200 30 280 50 C340 70 370 120 360 180 C350 230 300 270 250 270 C200 270 150 280 80 260 C50 240 40 160 60 120 Z" fill="#dfe8c0" opacity=".9"/>' +
    mountains(CARP) +
    mountains('M300 150 C320 170 320 200 300 220') +
    riv('M20 110 C60 116 110 112 150 122 C160 160 150 220 160 262 C200 266 230 262 258 270 L290 282', 3.4) +
    riv('M300 70 C280 100 240 120 222 150 C210 180 214 220 206 264', 2.6) +
    T(100, 150, 'Duna', { s: 12, c: '#1f5f9e', w: 700 }) + T(236, 188, 'Tisza', { s: 12, c: '#1f5f9e', w: 700 }) +
    arr(352, 10, 274, 52, RED, 3.4) + arr(274, 56, 236, 110, RED, 3.4) +
    arr(396, 200, 336, 194, RED, 2.6, '6 4') + arr(330, 194, 280, 196, RED, 2.6, '6 4') +
    '<circle cx="276" cy="52" r="5" fill="' + RED + '" stroke="#ffffff" stroke-width="1.5"/>' +
    L(276, 52, 186, 70, 'Vereckei-hágó\n(a hagyomány szerint)', 'end') +
    L(120, 52, 80, 26, 'Kárpátok', 'end') +
    L(316, 186, 330, 250, 'Erdély', 'middle') +
    L(240, 108, 320, 100, 'Árpád népe,\n895 körül', 'start') +
    L(372, 196, 380, 152, 'más csoportok\nkeletről', 'end') +
    L(120, 200, 90, 230, 'Kárpát-medence', 'middle'),
    'A Kárpát-medence vázlatos térképe: a hegyek koszorújában a Duna és a Tisza; nyilak mutatják, hogy a hagyomány szerint Árpád népe 895 körül a Vereckei-hágón át érkezett, más csoportok keletről, Erdélyen át');

  /* ---------- 5. Csodaszarvas ---------- */
  var p5 = K.svg(K.sky('#f6dca8', '#fbf0dc') +
    P('M0 200 C80 190 160 210 240 200 C300 194 360 206 400 200 V300 H0 Z', K.body('#8aa85a', { k: 0.1 }), 1.4) +
    '<path d="M240 230 C280 222 340 236 400 228 V262 C340 270 280 258 240 262 Z" fill="#7ab0d0" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<g stroke="#5a6a2a" stroke-width="1.6" fill="none">' + [250, 262, 274, 300, 330, 346, 372, 390].map(function (x, i) { return '<path d="M' + x + ' 236 q2 -20 ' + (i % 2 ? 4 : -3) + ' -30"/>'; }).join('') + '</g>' +
    stag(290, 196, 1.2) +
    rider(110, 250, 0.95, '#7a4a2a', RED) + rider(40, 276, 0.8, '#d8d0c0', '#3a5a8a') +
    L(330, 130, 360, 80, 'csodaszarvas', 'middle') +
    L(118, 150, 150, 110, 'Hunor', 'start') +
    L(44, 186, 40, 140, 'Magor', 'middle') +
    L(340, 246, 300, 284, 'mocsaras, nádas vidék', 'middle') +
    L(200, 200, 190, 240, 'vadászat', 'middle'),
    'A csodaszarvas mondája: két lovas testvér, Hunor és Magor üldöz egy fehér, aranyos agancsú szarvast a mocsaras, nádas vidék felé');

  /* ---------- 6. Turul ---------- */
  function wing(sign) {
    var g = '', i;
    for (i = 0; i < 6; i++) g += '<path d="M' + (sign * (30 + i * 16)) + ' ' + (-30 + i * 6) + ' L' + (sign * (50 + i * 18)) + ' ' + (10 + i * 8) + ' L' + (sign * (38 + i * 16)) + ' ' + (4 + i * 6) + ' Z" fill="' + mix('#8a6a3a', i * 0.04) + '"/>';
    return '<path d="M0 -20 C' + (sign * 40) + ' -60 ' + (sign * 110) + ' -70 ' + (sign * 150) + ' -40 C' + (sign * 140) + ' -10 ' + (sign * 60) + ' 0 0 0 Z" fill="' + K.body('#a8783a', { k: 0.25 }) + '"/>' + g;
  }
  var p6 = K.svg(K.sky('#f0c888', '#fdf2dc') + K.sun(200, 230, 40) +
    '<path d="M0 250 C100 240 300 240 400 250 V300 H0 Z" fill="#8a7a4a" stroke="' + INK + '" stroke-width="1.4"/>' +
    G(200, 150, 1, wing(-1) + wing(1) +
      '<path d="M-14 30 L-30 80 L0 70 L30 80 L14 30 Z" fill="' + K.body('#8a6a3a', { k: 0.2 }) + '"/>' +
      '<path d="M-20 -10 C-24 -40 24 -40 20 -10 C22 20 10 36 0 36 C-10 36 -22 20 -20 -10 Z" fill="' + K.body('#c8a060', { k: 0.25 }) + '"/>' +
      '<path d="M-12 0 l4 4 l4 -4 l4 4 l4 -4 l4 4 M-12 12 l4 4 l4 -4 l4 4 l4 -4 l4 4" fill="none" stroke="#7a5a2a" stroke-width="1"/>' +
      '<circle cx="0" cy="-42" r="14" fill="' + K.ball('#c8a060', { k: 0.3 }) + '"/><circle cx="5" cy="-45" r="3" fill="#f6d050"/><circle cx="5.5" cy="-45" r="1.4" fill="#1d1d1d" stroke="none"/>' +
      '<path d="M10 -42 C18 -42 22 -36 18 -30 L14 -34 L10 -36 Z" fill="#e8b830"/>' +
      '<path d="M-10 36 L-14 50 M-14 50 l-4 4 M-14 50 l0 6 M10 36 L14 50 M14 50 l4 4 M14 50 l0 6" fill="none" stroke="#e8b830" stroke-width="2.4"/>') +
    L(216, 112, 268, 50, 'horgas csőr', 'start') +
    L(90, 120, 70, 70, 'kiterjesztett\nszárnyak', 'middle') +
    L(214, 204, 260, 220, 'erős karmok', 'start') +
    L(180, 150, 90, 200, 'turul: sólyomszerű\nmondabeli madár', 'middle'),
    'A turul, a magyar mondák sólyomszerű madara kiterjesztett szárnyakkal, horgas csőrrel és erős karmokkal, a felkelő nap előtt');

  /* ---------- 7. Szent István ---------- */
  var p7 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#d8ccb4', '#b8aa90']) + '"/>' +
    '<rect width="400" height="300" fill="' + K.pat('stones', '#8a7a60', { op: 0.35 }) + '"/>' +
    P('M30 30 H90 V120 H30 Z M310 30 H370 V120 H310 Z', '#9ac8e0', 1.4) + '<path d="M60 30 V120 M30 75 H90 M340 30 V120 M310 75 H370" stroke="' + INK + '" stroke-width="1.4"/>' +
    R(0, 270, 400, 30, K.body('#8a6a4a', { k: 0.12 }), 0, 1.3) +
    P('M140 230 V70 C140 36 260 36 260 70 V230 Z', K.body('#7a1a2a', { k: 0.2 }), 1.8) + '<path d="M150 228 V74 C150 48 250 48 250 74 V228" fill="none" stroke="' + GOLD + '" stroke-width="2.4"/>' +
    R(126, 196, 148, 20, K.body('#8a5a32', { k: 0.2 }), 3, 1.5) + R(130, 216, 12, 54, '#6a4024', 1, 1.3) + R(258, 216, 12, 54, '#6a4024', 1, 1.3) +
    P('M200 92 C170 96 156 120 150 160 L136 262 H264 L250 160 C244 120 230 96 200 92 Z', K.body('#6a2a6a', { k: 0.25 }), 1.6) +
    '<path d="M150 160 L136 262 M250 160 L264 262" stroke="' + GOLD + '" stroke-width="4"/>' +
    P('M188 108 L178 262 H222 L212 108 Z', K.body('#eef2f8', { k: 0.15 }), 1.3) +
    '<path d="M180 130 H220 M179 150 H221" stroke="' + GOLD + '" stroke-width="2"/>' +
    E(190, 266, 9, 5, '#3a2a1a', 1.2) + E(210, 266, 9, 5, '#3a2a1a', 1.2) +
    C(200, 78, 16, K.ball(SKIN, { k: 0.25 }), 1.5) +
    P('M184 80 C186 106 214 106 216 80 C210 92 190 92 184 80 Z', '#6a4a2a', 1.2) + '<path d="M192 88 C196 86 204 86 208 88" stroke="#4a3018" stroke-width="2" fill="none"/>' +
    '<circle cx="194" cy="76" r="1.6" fill="#1d1d1d"/><circle cx="206" cy="76" r="1.6" fill="#1d1d1d"/>' +
    P('M182 66 L184 48 L192 58 L200 42 L208 58 L216 48 L218 66 Z', K.body(GOLD, { k: 0.3 }), 1.4) + '<circle cx="200" cy="60" r="2.6" fill="#c0392b" stroke="' + INK + '" stroke-width=".8"/>' +
    '<path d="M200 42 V30 M195 35 H205" stroke="' + INK + '" stroke-width="2.4"/>' +
    '<path d="M160 118 L172 236" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M160 118 L172 236" stroke="' + GOLD + '" stroke-width="3" stroke-linecap="round"/>' + C(159, 112, 8, K.ball('#f4f0e0', { k: 0.4 }), 1.4) +
    C(166, 172, 7, SKIN, 1.3) + C(236, 176, 7, SKIN, 1.3) +
    C(242, 162, 13, K.ball(GOLD, { k: 0.4 }), 1.5) + '<path d="M229 162 H255" stroke="' + INK + '" stroke-width="1.2"/><path d="M242 149 V132 M237 137 H247 M238 142 H246" stroke="' + INK + '" stroke-width="2"/>' +
    L(216, 50, 290, 26, 'korona', 'start') +
    L(152, 112, 96, 146, 'jogar', 'end') +
    L(254, 160, 322, 150, 'országalma', 'start') +
    L(246, 220, 320, 224, 'palást', 'start') +
    L(144, 80, 96, 186, 'trónus', 'end'),
    'Szent István király trónon ül, fején korona, kezében jogar és kettős keresztes országalma, vállán palást');

  /* ---------- 8. A Szent Korona ---------- */
  function pend(x, y) { return '<path d="M' + x + ' ' + y + ' L' + (x - 2) + ' ' + (y + 30) + '" stroke="' + GOLD + '" stroke-width="2"/>' + '<path d="M' + (x - 2) + ' ' + (y + 30) + ' l-5 6 l5 6 l5 -6 Z" fill="' + GOLD + '" stroke="' + INK + '" stroke-width="1"/>' + '<circle cx="' + (x - 2) + '" cy="' + (y + 36) + '" r="2" fill="#c0392b"/>'; }
  var p8 = K.svg('<rect width="400" height="300" fill="' + K.grad('r', ['#5a2a3a', '#2a1420'], { r: 0.8 }) + '"/>' +
    E(200, 270, 170, 16, '#3a1a28', 0) +
    pend(118, 190) + pend(132, 196) + pend(282, 190) + pend(268, 196) +
    '<path d="M120 152 C120 80 160 62 200 60 C240 62 280 80 280 152" fill="none" stroke="' + INK + '" stroke-width="16"/><path d="M120 152 C120 80 160 62 200 60 C240 62 280 80 280 152" fill="none" stroke="' + GOLD + '" stroke-width="13"/>' +
    '<path d="M200 60 V112" stroke="' + INK + '" stroke-width="16"/><path d="M200 60 V112" stroke="' + GOLD + '" stroke-width="13"/>' +
    [[140, 96], [260, 96], [200, 88]].map(function (p) { return R(p[0] - 6, p[1] - 8, 12, 16, '#3a6ab0', 2, 1); }).join('') +
    P('M110 150 C150 160 250 160 290 150 V190 C250 200 150 200 110 190 Z', K.body(GOLD, { k: 0.3 }), 1.8) +
    [125, 160, 240, 275].map(function (x) { return R(x - 9, 160, 18, 26, '#3a6ab0', 2, 1.2) + '<circle cx="' + x + '" cy="170" r="3.4" fill="#f1c7a1" stroke="' + INK + '" stroke-width=".6"/>'; }).join('') +
    [142, 182, 218, 258].map(function (x, i) { return E(x, 174, 5, 7, i % 2 ? '#2f8a4a' : '#c0392b', 1); }).join('') +
    P('M170 152 L200 108 L230 152 Z', K.body(GOLD, { k: 0.3 }), 1.6) + R(188, 124, 24, 26, '#3a6ab0', 3, 1.2) + '<circle cx="200" cy="133" r="4" fill="#f1c7a1" stroke="' + INK + '" stroke-width=".6"/>' +
    C(200, 60, 12, K.ball(GOLD, { k: 0.35 }), 1.5) +
    G(203, 40, 1, '<rect x="-3" y="-22" width="6" height="26" fill="' + GOLD + '"/><rect x="-11" y="-16" width="22" height="6" fill="' + GOLD + '"/>', 16) +
    '<path d="M44 130 L52 262" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M44 130 L52 262" stroke="' + GOLD + '" stroke-width="4.4" stroke-linecap="round"/>' + C(43, 118, 14, K.ball('#f4f0e0', { k: 0.5 }), 1.5) +
    C(350, 236, 22, K.ball(GOLD, { k: 0.4 }), 1.6) + '<path d="M328 236 H372" stroke="' + INK + '" stroke-width="1.4"/>' + '<path d="M350 214 V184 M343 192 H357 M344 200 H356" stroke="' + INK + '" stroke-width="4"/><path d="M350 214 V184 M343 192 H357 M344 200 H356" stroke="' + GOLD + '" stroke-width="2.4"/>' +
    L(208, 30, 260, 18, 'ferde kereszt', 'start') +
    L(256, 76, 300, 50, 'keresztpántok', 'start') +
    L(240, 172, 316, 130, 'zománcképek', 'middle') +
    L(220, 182, 230, 236, 'drágakövek', 'middle') +
    L(130, 188, 120, 244, 'abroncs', 'middle') +
    L(284, 214, 330, 166, 'csüngők', 'start') +
    L(50, 220, 80, 278, 'jogar', 'start') +
    L(350, 258, 350, 276, 'országalma', 'middle'),
    'A magyar Szent Korona: aranyabroncs zománcképekkel és drágakövekkel, fölötte keresztpántok, a tetején ferde kereszt, oldalt csüngők; mellette a jogar és az országalma');

  /* ---------- 9. István országa ---------- */
  var p9 = K.svg(K.sky('#b8dcf0', '#f2f9fc') +
    K.ground(210, { c: '#9cc86a', pat: 'grass' }) +
    P('M30 220 C40 150 200 140 230 220 Z', K.body('#a8905a', { k: 0.15 }), 1.6) +
    '<g fill="' + K.body('#a8743a', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1">' + (function () { var g = '', x; for (x = 60; x <= 200; x += 10) g += '<path d="M' + x + ' 176 V150 l5 -6 l5 6 V176 Z"/>'; return g; })() + '</g>' +
    G(132, 150, 1, R(-16, -50, 32, 50, K.body('#a8743a', { k: 0.2 }), 0, 1.4) + '<path d="M-20 -50 L0 -66 L20 -50 Z" fill="#7a4a2a"/><rect x="-5" y="-36" width="10" height="12" fill="#3a2a1a"/>') +
    G(310, 210, 1, R(-30, -60, 60, 60, K.body('#e8e0cc', { k: 0.12 }), 0, 1.5) + '<path d="M-34 -60 L0 -84 L34 -60 Z" fill="' + K.body('#9a3a2a') + '"/>' + R(30, -70, 24, 70, K.body('#e8e0cc', { k: 0.12 }), 0, 1.5) + '<path d="M28 -70 L42 -96 L56 -70 Z" fill="' + K.body('#9a3a2a') + '"/><path d="M42 -96 V-110 M37 -104 H47" fill="none" stroke-width="2"/>' + '<path d="M-8 0 V-22 C-8 -30 8 -30 8 -22 V0 Z" fill="#5a3a1a"/><circle cx="0" cy="-42" r="7" fill="#9ac8e0"/>') +
    [[50, 260], [100, 276], [380, 266]].map(function (p) { return G(p[0], p[1], 0.8, '<rect x="-14" y="-16" width="28" height="16" fill="#e8dcc0"/><path d="M-18 -16 L0 -30 L18 -16 Z" fill="#c8a860"/>'); }).join('') +
    K.human(250, 270, 34, { c: '#6a2a6a', p: '#3d4a66' }) +
    L(60, 196, 20, 150, 'földsánc', 'start') +
    L(70, 160, 40, 110, 'fapalánk', 'start') +
    L(132, 116, 150, 60, 'az ispán vára', 'start') +
    L(352, 140, 356, 80, 'kőtemplom', 'middle') +
    L(250, 236, 220, 286, 'ispán', 'end') +
    L(100, 270, 150, 290, 'falu', 'start'),
    'István korabeli megyeközpont: földsánccal és fapalánkkal védett vár, benne az ispán háza, mellette kőtemplom és falusi házak');

  /* ---------- 10. Augusztus 20. ---------- */
  function burst(x, y, r, c) {
    var g = '', i, a;
    for (i = 0; i < 12; i++) { a = i * Math.PI / 6; g += '<path d="M' + f1(x + Math.cos(a) * r * 0.25) + ' ' + f1(y + Math.sin(a) * r * 0.25) + ' L' + f1(x + Math.cos(a) * r) + ' ' + f1(y + Math.sin(a) * r) + '" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/><circle cx="' + f1(x + Math.cos(a) * r) + '" cy="' + f1(y + Math.sin(a) * r) + '" r="2.4" fill="' + c + '"/>'; }
    return g;
  }
  var p10 = K.svg(night('#141a40', '#3a3a7a') +
    burst(80, 60, 36, '#ff6a5a') + burst(200, 46, 30, '#ffe066') + burst(320, 70, 40, '#7af0a0') + burst(140, 100, 22, '#8ad0ff') +
    '<path d="M0 200 H400 V250 H0 Z" fill="' + K.grad('l', ['#2a3a6a', '#1a2448']) + '"/><path d="M0 200 H400 V250 H0 Z" fill="' + K.pat('waves', '#8ab0e0', { op: 0.35 }) + '"/>' +
    G(200, 200, 1, '<path d="M-130 0 V-30 H-100 V-44 H-80 V-30 H80 V-44 H100 V-30 H130 V0 Z" fill="#c8b890"/>' + '<path d="M-24 -30 C-24 -70 24 -70 24 -30 Z" fill="#c8b890"/><path d="M0 -70 V-92" fill="none" stroke-width="2"/>' +
      (function () { var g = '', x; for (x = -120; x <= 110; x += 14) g += '<path d="M' + x + ' -30 v-8" fill="none" stroke-width="1"/>'; return g; })() +
      (function () { var g = '', x; for (x = -120; x <= 116; x += 12) g += '<rect x="' + x + '" y="-22" width="5" height="10" fill="#ffd870" stroke-width=".5"/>'; return g; })()) +
    P('M0 250 H400 V300 H0 Z', '#3a3a4a', 1.2) +
    G(110, 270, 1, '<path d="M-60 10 C-66 -20 -30 -34 0 -34 C30 -34 66 -20 60 10 Z" fill="' + K.body('#c8843a', { k: 0.3 }) + '"/><path d="M-30 -20 l10 8 M-6 -26 l10 8 M18 -22 l10 8" fill="none" stroke="#7a4a1a" stroke-width="2"/>') +
    G(300, 270, 1, '<rect x="-40" y="-16" width="80" height="8" fill="#c8302a"/><rect x="-40" y="-8" width="80" height="8" fill="#ffffff"/><rect x="-40" y="0" width="80" height="8" fill="#3a8a3a"/>') +
    LB(200, 46, 236, 20, 'tűzijáték', 'start') +
    LB(200, 160, 120, 150, 'Országház', 'end') +
    LB(340, 228, 380, 196, 'Duna', 'end') +
    LB(110, 250, 60, 220, 'új kenyér', 'end') +
    LB(300, 262, 240, 236, 'nemzeti színek', 'end'),
    'Augusztus 20. este: tűzijáték az Országház és a Duna fölött; elöl az új kenyér és piros-fehér-zöld szalag');

  /* ---------- 11. Kővár ---------- */
  var p11 = K.svg(K.sky('#a8c8e0', '#eef4f8') + K.cloud(70, 60, 0.9) +
    P('M0 300 V240 C60 230 100 200 140 150 C170 120 260 120 290 150 C330 200 360 230 400 236 V300 Z', K.grad('l', ['#9a9a7a', '#6a6a4a']), 1.6) +
    '<path d="M0 300 V240 C60 230 100 200 140 150 C170 120 260 120 290 150 C330 200 360 230 400 236 V300 Z" fill="' + K.pat('stones', '#4a4a3a', { op: 0.35 }) + '"/>' +
    P('M150 150 V96 H280 V150 Z', K.body(STONE, { k: 0.15 }), 1.6) + '<rect x="150" y="96" width="130" height="54" fill="' + K.pat('stones', '#7a6a50', { op: 0.5 }) + '"/>' +
    '<path d="M150 96 v-10 h12 v10 h12 v-10 h12 v10 h12 v-10 h12 v10 h12 v-10 h12 v10 h12 v-10 h12 v10 h12 v-10 h10 v10" fill="' + STONE + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    P('M178 150 V36 H232 V150 Z', K.body(mix(STONE, 0.05), { k: 0.18 }), 1.6) + '<rect x="178" y="36" width="54" height="114" fill="' + K.pat('stones', '#7a6a50', { op: 0.45 }) + '"/>' +
    '<path d="M178 36 v-10 h10 v10 h12 v-10 h10 v10 h12 v-10 h10 v10" fill="' + STONE + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<rect x="198" y="60" width="10" height="18" rx="5" fill="#2a2018"/><rect x="198" y="96" width="10" height="18" rx="5" fill="#2a2018"/>' +
    '<path d="M246 150 V124 C246 112 264 112 264 124 V150 Z" fill="#3a2a1a" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M205 26 V6" stroke="' + INK + '" stroke-width="1.6"/><path d="M205 6 L226 12 L205 18 Z" fill="#c0392b" stroke="' + INK + '" stroke-width="1"/>' +
    L(232, 60, 300, 50, 'lakótorony', 'start') +
    L(160, 110, 100, 100, 'vastag kőfal', 'end') +
    L(255, 136, 310, 120, 'kapu', 'start') +
    L(150, 160, 90, 190, 'meredek hegytető:\nnehéz megostromolni', 'middle') +
    L(160, 90, 130, 60, 'lőrések, pártázat', 'end'),
    'Kővár egy meredek hegytetőn: magas lakótorony, vastag kőfal pártázattal és lőrésekkel, kapu');

  /* ---------- 12. Mátyás király ---------- */
  var p12 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#f2e6cc', '#e0ceaa']) + '"/>' +
    '<g fill="none" stroke="#c8b088" stroke-width="3">' + [40, 120, 200, 280, 360].map(function (x) { return '<path d="M' + (x - 30) + ' 300 V140 C' + (x - 30) + ' 100 ' + (x + 30) + ' 100 ' + (x + 30) + ' 140 V300"/>'; }).join('') + '</g>' +
    P('M30 60 H150 V150 C150 200 90 230 90 230 C90 230 30 200 30 150 Z', K.body('#3a6ab0', { k: 0.2 }), 2) +
    '<path d="M38 68 H142 V150 C142 192 90 220 90 220 C90 220 38 192 38 150 Z" fill="none" stroke="' + GOLD + '" stroke-width="2"/>' +
    raven(84, 146, 1.2, true) +
    P('M280 180 C240 186 220 220 214 300 H346 C340 220 320 186 280 180 Z', K.body('#8a1a2a', { k: 0.25 }), 1.6) +
    '<path d="M246 196 C260 214 300 214 314 196" fill="none" stroke="#f4f0e6" stroke-width="10"/><path d="M246 196 C260 214 300 214 314 196" fill="none" stroke="' + INK + '" stroke-width="1"/>' +
    '<g fill="#1d1d1d">' + [254, 268, 282, 296, 308].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (202 + (i % 2) * 4) + '" r="1.4"/>'; }).join('') + '</g>' +
    R(272, 156, 16, 26, SKIN, 0, 1.3) +
    E(280, 136, 24, 28, K.ball(SKIN, { k: 0.25 }), 1.6) +
    P('M256 130 C250 160 252 180 262 186 L264 150 Z M304 130 C310 160 308 180 298 186 L296 150 Z', '#c8a058', 1.3) +
    '<circle cx="272" cy="134" r="1.8" fill="#1d1d1d"/><circle cx="288" cy="134" r="1.8" fill="#1d1d1d"/><path d="M274 152 C278 155 282 155 286 152" fill="none" stroke="#7a4a3a" stroke-width="1.6"/>' +
    P('M256 116 L258 92 L268 104 L280 86 L292 104 L302 92 L304 116 Z', K.body(GOLD, { k: 0.3 }), 1.5) + '<circle cx="280" cy="108" r="3" fill="#c0392b" stroke="' + INK + '" stroke-width=".8"/>' +
    '<path d="M256 116 C264 120 296 120 304 116" fill="none" stroke="#c8a058" stroke-width="5"/>' +
    L(130, 126, 180, 70, 'holló, latinul „corvus”', 'start') +
    L(140, 134, 190, 150, 'aranygyűrű\na csőrében', 'start') +
    L(44, 200, 20, 284, 'Hunyadi-címer', 'start') +
    L(300, 96, 340, 60, 'korona', 'start') +
    L(330, 260, 372, 236, 'palást', 'end') +
    L(258, 166, 236, 250, 'hosszú haj, szakáll nélkül', 'end'),
    'Bal oldalt a Hunyadi-címer: kék pajzson holló aranygyűrűvel a csőrében; jobb oldalt Mátyás király koronával, hosszú hajjal, hermelinszegélyes palástban');

  /* ---------- 13. Corvina ---------- */
  var p13 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#5a3a2a', '#3a2418']) + '"/>' +
    P('M26 40 L200 52 L374 40 L380 276 L200 286 L20 276 Z', K.body('#7a2a1a', { k: 0.2 }), 1.6) +
    P('M36 44 L200 56 L200 274 L34 264 Z', '#f6eed8', 1.4) + P('M200 56 L366 44 L368 264 L200 274 Z', '#f3e9d0', 1.4) +
    '<path d="M200 56 V274" stroke="#8a7a5a" stroke-width="2"/>' +
    '<path d="M48 58 L188 68 L188 262 L46 254 Z" fill="none" stroke="#3a6ab0" stroke-width="3"/>' +
    '<g>' + [[60, 100, '#c0392b'], [60, 160, '#2f8a4a'], [60, 220, '#3a6ab0'], [176, 120, '#2f8a4a'], [176, 200, '#c0392b'], [120, 250, '#e0b53a'], [100, 72, '#3a6ab0']].map(function (p) { return C(p[0], p[1], 5, p[2], 1) + '<path d="M' + (p[0] - 8) + ' ' + p[1] + ' h-4 M' + (p[0] + 8) + ' ' + p[1] + ' h4" stroke="#4a8a3a" stroke-width="1.6"/>'; }).join('') + '</g>' +
    R(70, 82, 46, 46, K.body(GOLD, { k: 0.3 }), 3, 1.4) + '<text x="93" y="120" font-size="40" font-weight="700" text-anchor="middle" fill="#3a6ab0" stroke="' + INK + '" stroke-width=".8">M</text>' +
    (function () { var g = '', i; for (i = 0; i < 9; i++) g += '<path d="M' + (i < 3 ? 124 : 72) + ' ' + (90 + i * 16) + ' H178" stroke="#5a4a3a" stroke-width="2.4" stroke-dasharray="' + (6 + i % 3) + ' 3"/>'; return g; })() +
    C(284, 108, 34, K.body(GOLD, { k: 0.3 }), 1.6) + C(284, 108, 28, '#8ab0d8', 1.2) +
    E(284, 110, 12, 14, SKIN, 1) + '<path d="M270 98 C274 90 294 90 298 98 L298 104 C294 98 274 98 270 104 Z" fill="#4a8a3a" stroke="' + INK + '" stroke-width="1"/><path d="M272 136 C276 124 292 124 296 136" fill="#8a1a2a" stroke="' + INK + '" stroke-width="1"/>' +
    (function () { var g = '', i; for (i = 0; i < 4; i++) g += '<path d="M226 ' + (160 + i * 14) + ' H344" stroke="#5a4a3a" stroke-width="2.4" stroke-dasharray="7 3"/>'; return g; })() +
    P('M262 216 H306 V238 C306 254 284 262 284 262 C284 262 262 254 262 238 Z', '#3a6ab0', 1.4) + raven(282, 238, 0.36, true) +
    L(116, 90, 100, 24, 'díszes kezdőbetű', 'middle') +
    L(176, 120, 210, 24, 'virágos keret', 'start') +
    L(140, 186, 118, 232, 'kézzel írt\nlatin szöveg', 'middle') +
    L(316, 100, 392, 24, 'aranyozott kép', 'end') +
    L(306, 230, 352, 262, 'Mátyás\ncímere', 'middle') +
    L(30, 160, 14, 120, 'bőrkötés', 'start') +
    L(360, 150, 380, 120, 'pergamen', 'end'),
    'Nyitott corvina: díszes, aranyozott kezdőbetű, virágos keret, kézzel írt latin szöveg, aranyozott kép és Mátyás címere, bőrkötésben');

  S.addFuzet({
    id: 'honfoglalas-kiralyok',
    order: 31,
    title: 'Magyar történelem: honfoglalás és királyok',
    icon: '👑',
    color: '#8a2a2a',
    blurb: 'Kik voltak a honfoglaló magyarok, mit tett Szent István, mi volt a tatárjárás, és miért emlegetjük ma is Mátyás királyt?',
    cover: cover,
    links: [
      { href: '#/lecke/tortenelem/honfoglalas', label: '🏹 A honfoglalás – történelem lecke' },
      { href: '#/lecke/tortenelem/kozepkor', label: '🏰 A középkor – történelem lecke' },
      { href: '#/lecke/tori-alap/magyar-alakok', label: '👑 Híres magyarok – lecke' },
      { href: '#/fuzetek/lovagok-varak', label: '🛡️ Füzet: Lovagok és várak' },
      { href: '#/fuzetek/magyarorszag', label: '🇭🇺 Füzet: Magyarország' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Honnan jöttek a magyarok?',
        text: [
          'A nyelvészek szerint a magyarok ősei nagyon régen az **Urál-hegység** vidékén éltek. Ezt onnan tudjuk, hogy a magyar nyelv rokonai, például a **finn** és az **észt**, valamint a távoli **manysi** és **hanti** nyelv is erről a vidékről erednek.',
          'Őseink sok száz év alatt, lassan vándoroltak **nyugat felé**, a nagy füves síkságokon, a sztyeppéken át. Utolsó szállásuk a Fekete-tengertől északra fekvő **Etelköz** volt.',
          'Innen indultak a **Kárpát-medencébe**, a mai hazánkba.'
        ],
        art: p1, caption: 'A vándorlás útja vázlatos térképen.',
        tudtad: 'A magyar nyelv a **finnugor** nyelvcsaládba tartozik. A finnek és a magyarok mégsem értik egymást: a két nyelv nagyon régen vált el.'
      },
      {
        type: 'kerdes', title: 'Hogyan éltek a pusztán?',
        text: [
          'A honfoglaló magyarok **állattartó** nép voltak: nagy **ló-**, **juh-** és **marhacsordákat** tereltek. Télen és nyáron más-más legelőn tanyáztak.',
          'Könnyen szétszedhető, **nemezből** (préselt gyapjúból) készült sátrakban, **jurtákban** laktak. Ezeket lóháton vagy szekéren vitték magukkal.',
          'A gyerekek már egészen kicsi korukban megtanultak **lovagolni**.'
        ],
        art: p2, caption: 'Pusztai tábor.',
        tudtad: 'A nemezt úgy készítették, hogy a nedves gyapjút sokáig **taposták, sodorták**, amíg tömör, meleg anyaggá nem tömörödött.'
      },
      {
        type: 'abra', title: 'A honfoglaló harcos',
        art: p3, caption: 'Lovas íjász felszerelése.',
        text: [
          'A magyar harcosok kiváló **lovas íjászok** voltak. Rövid, de erős **reflexíjukkal** vágtató lóról is pontosan lőttek, akár hátrafelé fordulva is. A **kengyel** segített biztosan ülni a nyeregben.',
          'A nyilakat a **tegezben** tartották, oldalukon **szablya** lógott. A **tarsoly** bőrből készült kis táska volt; az előkelők tarsolyát díszes fémlemez borította.'
        ]
      },
      {
        type: 'kerdes', title: 'Mi volt a honfoglalás?',
        text: [
          'A **honfoglalás** az, amikor a magyarok **895 körül** megérkeztek és letelepedtek a **Kárpát-medencében**. A vezetőjük **Árpád** fejedelem volt.',
          'A hagyomány szerint Árpád népe a **Vereckei-hágón** át jött be, más csoportok keletről, **Erdélyen** keresztül érkeztek. A honfoglalás nem egyetlen nap alatt történt: néhány év alatt foglalták el az egész medencét.',
          'A Kárpátok hegykoszorúja védte az új hazát, a folyók és a legelők pedig jó megélhetést adtak.'
        ],
        art: p4, caption: 'A honfoglalás útvonalai vázlatos térképen.',
        tudtad: 'Árpád leszármazottai, az **Árpád-ház** fejedelmei és királyai **több mint 400 évig**, 1301-ig vezették az országot.'
      },
      {
        type: 'kerdes', title: 'Mit mesél a csodaszarvas mondája?',
        text: [
          'Ez egy **monda**, vagyis régi, szájról szájra terjedő történet, nem pontos történelem.',
          'A monda szerint két testvér, **Hunor** és **Magor** vadászni indult. Egy gyönyörű, fehér **csodaszarvas** bukkant fel előttük. Napokig üldözték, és a szarvas egy dús, mocsaras vidékre vezette őket, majd eltűnt.',
          'A testvérek ott maradtak, feleséget találtak, és a monda szerint Hunortól származnak a **hunok**, Magortól a **magyarok**.'
        ],
        art: p5, caption: 'A csodaszarvas üldözése.',
        tudtad: 'A csodaszarvas mondáját **Arany János** is megírta versben: a címe **Rege a csodaszarvasról**.'
      },
      {
        type: 'tudtad', title: 'Mondák és legendák',
        items: [
          { icon: '🦅', t: '**Emese álma** (monda): Álmos anyja álmában egy **turulmadár** jelent meg, és megjövendölte, hogy fiából nagy uralkodók származnak.' },
          { icon: '🩸', t: '**Vérszerződés** (monda): egy középkori krónika, **Anonymus** műve szerint a hét vezér vérét egy kehelybe csorgatva fogadott hűséget egymásnak.' },
          { icon: '📯', t: '**Lehel kürtje** (legenda): Jászberényben őriznek egy régi, faragott elefántcsont kürtöt, amelyet a hagyomány Lehel vezér kürtjének tart.' },
          { icon: '🎭', t: '**Az igazságos Mátyás** (népmesék): a mesék szerint Mátyás király **álruhában** járta az országot, és megbüntette a gonosz urakat.' }
        ],
        art: p6
      },
      {
        type: 'kerdes', title: 'Ki volt Szent István?',
        text: [
          'István **Géza fejedelem** fia volt, eredetileg **Vajk** néven született. Apja halála után legyőzte a hatalomért harcoló rokonát, **Koppányt**.',
          '**1000 karácsonyán vagy 1001 első napján** királlyá koronázták: ő lett **Magyarország első királya**. A hagyomány szerint a koronát **II. Szilveszter pápától** kapta.',
          'István a **keresztény hitet** tette az ország vallásává, és erős, rendezett **királyságot** épített. 1038-ban halt meg.'
        ],
        art: p7, caption: 'István király a trónon.',
        tudtad: 'Istvánt 1083-ban **szentté** avatták; azóta hívjuk **Szent Istvánnak**.'
      },
      {
        type: 'abra', title: 'A Szent Korona',
        art: p8, caption: 'A koronázási jelvények.',
        text: [
          'A **Szent Korona** a magyar királyok koronája volt: akit vele koronáztak meg, azt tartották igazi királynak. A hagyomány Szent Istvánhoz köti, a tudósok szerint azonban mai formáját később nyerte el. Jellegzetessége a tetején álló **ferde kereszt**.',
          'A korona mellett a **jogar**, az **országalma** és a **palást** is a koronázási jelvények közé tartozik. A Szent Korona ma a budapesti **Országházban** látható.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan szervezte meg István az országot?',
        text: [
          'István az országot **vármegyékre** osztotta. Minden megye központja egy **vár** volt, élén a király embere, az **ispán** állt. Az ispán szedte be az adót, ítélkezett, és vezette a katonákat.',
          'Az akkori várak még nem kőből épültek: **földsánc** és **fapalánk** védte őket.',
          'István **egyházmegyéket** alapított, **templomokat** építtetett, és **törvényeket** hozott. Elrendelte, hogy minden tíz falu építsen egy templomot.'
        ],
        art: p9, caption: 'Egy megye központja István idején.',
        tudtad: 'A **vármegyék** nagyon sokáig fennmaradtak: a mai megyéink is ezekből alakultak ki.'
      },
      {
        type: 'kerdes', title: 'Miért ünnepeljük augusztus 20-át?',
        text: [
          '**Augusztus 20.** Szent István ünnepe és az **államalapítás** ünnepe. Ezen a napon emlékezünk arra, hogy István megalapította a magyar királyságot.',
          'Ez az **új kenyér** ünnepe is: az aratás után ilyenkor szegik meg az új búzából sütött első kenyeret.',
          'Este Budapesten a **Duna** fölött nagy **tűzijátékot** rendeznek.'
        ],
        art: p10, caption: 'Ünnepi este a Duna partján.',
        tudtad: 'István király jobb kezét, a **Szent Jobbot** a budapesti **Szent István-bazilikában** őrzik.'
      },
      {
        type: 'kerdes', title: 'Mi volt a tatárjárás?',
        text: [
          '**1241**-ben a távoli keletről hatalmas **mongol** (tatár) sereg tört Magyarországra. **IV. Béla** király seregét a **muhi csatában** legyőzték.',
          'A mongolok egy évig pusztították az országot, sok falu elnéptelenedett. 1242-ben váratlanul **visszavonultak**.',
          'IV. Béla ezután újjáépítette az országot. Megértette, hogy a földvárak nem elég erősek, ezért **kővárak** építésére buzdított, és sok új telepest hívott az országba. Ezért nevezik **„második honalapítónak”**.'
        ],
        art: p11, caption: 'Kővár a hegytetőn.',
        tudtad: 'A kővárakat szándékosan **meredek hegytetőkre** építették, hogy az ellenség ne tudja könnyen megközelíteni őket.'
      },
      {
        type: 'kerdes', title: 'Ki volt Mátyás király?',
        text: [
          '**Hunyadi Mátyás** a híres hadvezér, **Hunyadi János** fia volt. **1458**-ban, alig **14 évesen** választották királlyá; a hagyomány szerint a befagyott **Duna jegén**.',
          'Erős állandó zsoldossereget szervezett, a **fekete sereget**. Udvarában, **Budán** és **Visegrádon** az olasz **reneszánsz** művészet virágzott. Felesége, **Beatrix** királyné Nápolyból érkezett.',
          'Mátyás 1490-ben halt meg **Bécsben**, amelyet korábban elfoglalt.'
        ],
        art: p12, caption: 'Mátyás király és a Hunyadi-címer.',
        tudtad: 'A **Corvinus** név a latin „corvus”, vagyis **holló** szóból ered: a Hunyadiak címerében holló tart gyűrűt a csőrében.'
      },
      {
        type: 'abra', title: 'Mátyás könyvtára: a corvinák',
        art: p13, caption: 'Egy díszes corvina.',
        text: [
          'Mátyás király könyvtára, a **Bibliotheca Corviniana**, Európa egyik leghíresebb könyvtára volt. Könyveit, a **corvinákat** kézzel írták **pergamenre**, és arannyal, színes festékkel díszítették.',
          'A könyvtár Mátyás halála után szétszóródott. A megmaradt corvinákat ma a világ sok könyvtárában őrzik, és az **UNESCO** a világ dokumentumörökségének része.'
        ]
      },
      {
        type: 'idovonal', title: 'Időszalag',
        text: ['A honfoglalástól Mátyás királyig.'],
        items: [
          { y: '895 körül', t: 'Honfoglalás: Árpád népe a Kárpát-medencébe érkezik' },
          { y: '1000/1001', t: 'Istvánt királlyá koronázzák' },
          { y: '1038', t: 'Szent István halála' },
          { y: '1083', t: 'Istvánt szentté avatják' },
          { y: '1241', t: 'Tatárjárás, muhi csata' },
          { y: '1301', t: 'Kihal az Árpád-ház' },
          { y: '1458', t: 'Hunyadi Mátyást királlyá választják' },
          { y: '1490', t: 'Mátyás király halála' }
        ]
      }
    ],
    quiz: [
      { q: 'Ki vezette a magyarokat a honfoglalás idején?', options: ['Mátyás', 'Árpád', 'Szent István', 'IV. Béla'], answer: 1, explain: 'A honfoglaló magyarok vezetője Árpád fejedelem volt, 895 körül.' },
      { q: 'Ki volt Magyarország első királya?', options: ['Koppány vezér', 'Géza fejedelem', 'Szent László', 'István'], answer: 3, explain: 'Istvánt 1000 karácsonyán vagy 1001 első napján koronázták az első magyar királlyá.' },
      { q: 'Melyik napon ünnepeljük Szent Istvánt és az államalapítást?', options: ['augusztus 20-án', 'március 15-én', 'október 23-án', 'karácsony napján'], answer: 0, explain: 'Augusztus 20. Szent István és az államalapítás ünnepe, és az új kenyér ünnepe is.' },
      { q: 'Melyik madár látható a Hunyadiak címerén?', options: ['fehér gólya', 'holló', 'fecske', 'bagoly'], answer: 1, explain: 'A Hunyadi-címerben holló tart gyűrűt a csőrében; latinul corvus, innen a Corvinus név.' },
      { q: 'Mit kezdtek építeni IV. Béla buzdítására a tatárjárás után, hogy jobban védekezzenek?', options: ['Hajókat', 'Piramisokat', 'Kővárakat', 'Szélmalmokat'], answer: 2, explain: 'A földvárak nem védtek elég jól a mongolok ellen, ezért IV. Béla kővárak építésére buzdított.' },
      { q: 'Hogy hívják Mátyás király díszes, kézzel írt könyveit?', options: ['Hieroglifák', 'Papirusztekercsek', 'Agyagtáblák', 'Corvinák'], answer: 3, explain: 'Mátyás könyvtárának díszes kódexeit corvináknak hívjuk.' }
    ],
    stickers: {
      read: { name: 'Korona', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><path d="M22 60 C22 34 36 24 50 24 C64 24 78 34 78 60" fill="none" stroke="#2b2b2b" stroke-width="9"/><path d="M22 60 C22 34 36 24 50 24 C64 24 78 34 78 60" fill="none" stroke="#e0b53a" stroke-width="6"/><path d="M50 24 V44" stroke="#e0b53a" stroke-width="6"/><path d="M16 58 C30 62 70 62 84 58 V76 C70 80 30 80 16 76 Z" fill="#e0b53a"/><rect x="26" y="62" width="9" height="11" fill="#3a6ab0" stroke-width="1"/><rect x="46" y="62" width="9" height="11" fill="#3a6ab0" stroke-width="1"/><rect x="66" y="62" width="9" height="11" fill="#3a6ab0" stroke-width="1"/><circle cx="40" cy="68" r="2.6" fill="#c0392b" stroke-width="1"/><circle cx="61" cy="68" r="2.6" fill="#2f8a4a" stroke-width="1"/><g transform="translate(52 16) rotate(16)"><rect x="-2.5" y="-12" width="5" height="16" fill="#e0b53a"/><rect x="-7" y="-8" width="14" height="4" fill="#e0b53a"/></g><path d="M20 78 l-2 12 M80 78 l2 12" stroke="#e0b53a" stroke-width="2"/></g>' },
      quiz: { name: 'Holló', svg: '<g stroke="#2b2b2b" stroke-width="1.6" stroke-linejoin="round"><path d="M18 60 L6 70 L10 58 L4 52 L20 52 Z" fill="#1d1d24"/><path d="M16 54 C18 36 42 28 60 34 C70 38 72 46 68 56 C58 68 30 70 16 54 Z" fill="#2a2a36"/><circle cx="64" cy="30" r="11" fill="#2a2a36"/><circle cx="68" cy="27" r="2" fill="#ffffff" stroke="none"/><path d="M73 28 L90 34 L73 36 Z" fill="#3a3a3a"/><circle cx="92" cy="40" r="6" fill="none" stroke="#e0b53a" stroke-width="3"/><circle cx="92" cy="34" r="2.4" fill="#c0392b" stroke-width=".8"/><path d="M42 66 L40 78 M52 64 L52 78" fill="none" stroke-width="2"/></g>' }
    }
  });
})();
