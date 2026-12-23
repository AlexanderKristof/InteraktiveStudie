/* „Miért? Hogyan?” képes füzet – 6. Állatok világa (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var O = ' stroke="#2b2b2b" stroke-width="1.6"';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function fur(c) { return K.grad('l', [mix(c, 0.22), c, mix(c, -0.22)], { x1: 0.2, y1: 0, x2: 0.5, y2: 1 }); }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#fbf3e4', mix(c || '#fbf3e4', -0.04)]) + '"/>'; }

  /* méh (jobbra néz), (x, y) a potroh közepe */
  function bee(x, y, s) {
    var w = (1.4 / s).toFixed(2);
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="' + w + '" stroke-linejoin="round">' +
      '<path d="M-2 4 l-4 8 M4 5 l-1 9 M9 4 l3 8" fill="none"/>' +
      '<path d="M2 -6 C-6 -24 -22 -26 -24 -16 C-24 -8 -10 -6 2 -6 Z" fill="#e3f2fd" opacity=".85"/><path d="M4 -6 C4 -22 14 -28 18 -20 C20 -12 12 -8 4 -6 Z" fill="#e3f2fd" opacity=".85"/>' +
      '<path d="M-2 -8 C-10 -18 -18 -18 -20 -14 M6 -8 C8 -16 12 -20 15 -18" fill="none" stroke-width="' + (0.6 / s).toFixed(2) + '"/>' +
      '<ellipse cx="-6" cy="0" rx="12" ry="8.5" fill="' + K.grad('l', ['#ffe07a', '#f0a91a']) + '"/>' +
      '<path d="M-10 -8 C-12 -2 -12 4 -10 8 M-3 -8.4 C-5 -2 -5 4 -3 8.4" fill="none" stroke="#2b2b2b" stroke-width="' + (3 / s).toFixed(2) + '"/><path d="M-18 0 l-4 0" stroke-width="' + (1.4 / s).toFixed(2) + '"/>' +
      '<circle cx="8" cy="0" r="6" fill="' + K.ball('#8a6a3a') + '"/><path d="M5 -5 l-1 -2 M8 -6 v-2 M11 -5 l1 -2" stroke="#c9a040" stroke-width="' + (0.8 / s).toFixed(2) + '"/>' +
      '<circle cx="16" cy="0" r="4.5" fill="#2b2b2b"/><path d="M18 -3 C22 -8 24 -10 26 -10 M19 -2 C24 -6 26 -6 28 -6" fill="none" stroke-width="' + (1 / s).toFixed(2) + '"/></g>';
  }
  /* gepárd oldalnézetben (jobbra néz), talppont (x, y) */
  var CH = 'M-60 -70 C-30 -78 20 -80 46 -76 C56 -78 62 -84 68 -88 C72 -94 80 -97 88 -95 C96 -93 101 -87 101 -82 C99 -78 93 -76 87 -76 C81 -72 75 -66 69 -60 C63 -50 56 -44 46 -44 C20 -41 -20 -42 -40 -48 C-52 -50 -62 -56 -64 -62 Z';
  function cheetah(x, y, s) {
    var c = '#e6b450', far = mix(c, -0.25);
    function sp(d, f) { return P(d, f, 1.4 / s) + (f === far ? '' : '<path d="' + d + '" fill="' + K.pat('dots', '#3a2a10', { s: 1.1, op: 0.85 }) + '"/>'); }
    function leg(dx, f) { var X = function (v) { return v + dx; }; return sp('M' + X(36) + ' -52 C' + X(35) + ' -34 ' + X(37) + ' -22 ' + X(36) + ' -8 C' + X(35) + ' -3 ' + X(33) + ' 0 ' + X(37) + ' 0 L' + X(46) + ' 0 C' + X(46) + ' -3 ' + X(43) + ' -4 ' + X(43) + ' -8 C' + X(44) + ' -22 ' + X(44) + ' -34 ' + X(48) + ' -52 C' + X(48) + ' -64 ' + X(36) + ' -64 ' + X(36) + ' -52 Z', f); }
    function hleg(dx, f) { var X = function (v) { return v + dx; }; return sp('M' + X(-66) + ' -62 C' + X(-72) + ' -48 ' + X(-60) + ' -38 ' + X(-50) + ' -32 L' + X(-56) + ' -8 C' + X(-58) + ' -3 ' + X(-58) + ' 0 ' + X(-54) + ' 0 L' + X(-45) + ' 0 C' + X(-45) + ' -3 ' + X(-47) + ' -4 ' + X(-47) + ' -8 L' + X(-42) + ' -32 C' + X(-38) + ' -44 ' + X(-36) + ' -56 ' + X(-38) + ' -62 C' + X(-42) + ' -74 ' + X(-62) + ' -74 ' + X(-66) + ' -62 Z', f); }
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + leg(10, far) + hleg(12, far) +
      '<path d="M-62 -62 C-92 -56 -104 -36 -100 -14 C-98 -6 -92 -6 -90 -12" fill="none" stroke="' + INK + '" stroke-width="' + (5.5 + 2.6 / s).toFixed(1) + '" stroke-linecap="round"/><path d="M-62 -62 C-92 -56 -104 -36 -100 -14 C-98 -6 -92 -6 -90 -12" fill="none" stroke="' + c + '" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path d="M-103 -30 l7 2 M-102 -22 l7 1 M-99 -13 l6 -1" stroke="' + INK + '" stroke-width="2.6"/>' +
      P(CH, fur(c), 1.6 / s) + '<path d="' + CH + '" fill="' + K.pat('dots', '#3a2a10', { s: 1.1, op: 0.85 }) + '"/>' +
      '<path d="M46 -46 C20 -44 -20 -44 -40 -50 C-20 -48 20 -48 46 -46 Z" fill="#fff4d8" opacity=".9"/>' +
      P('M74 -93 C74 -100 80 -102 84 -97 Z', fur(c), 1.2 / s) +
      '<circle cx="90" cy="-88" r="1.8" fill="' + INK + '"/><path d="M90 -86 C89 -82 89 -78 91 -76" fill="none" stroke="' + INK + '" stroke-width="' + (1.8 / s).toFixed(2) + '"/><circle cx="100" cy="-83" r="1.6" fill="' + INK + '"/>' +
      leg(0, fur(c)) + hleg(0, fur(c)) + '</g>';
  }
  /* denevér szemből, szárnyakkal; (x, y) a test közepe */
  function bat(x, y, s, c) {
    var w = (1.6 / s).toFixed(2), W = 'M0 -6 C-12 -12 -30 -22 -44 -20 L-70 2 C-62 0 -56 4 -54 10 C-48 4 -40 6 -38 12 C-32 6 -22 8 -20 14 C-14 8 -6 6 0 6 Z';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="' + w + '" stroke-linejoin="round">' +
      '<path d="' + W + '" fill="' + K.grad('l', [mix(c, 0.15), mix(c, -0.2)]) + '"/><path d="' + W + '" transform="scale(-1 1)" fill="' + K.grad('l', [mix(c, 0.15), mix(c, -0.2)]) + '"/>' +
      '<path d="M-6 -4 L-44 -20 L-54 10 M-44 -20 L-38 12 M-44 -20 L-20 14 M6 -4 L44 -20 L54 10 M44 -20 L38 12 M44 -20 L20 14" fill="none" stroke="#2a2030" stroke-width="' + (1 / s).toFixed(2) + '" opacity=".8"/>' +
      '<ellipse cx="0" cy="4" rx="9" ry="12" fill="' + K.ball(mix(c, 0.25)) + '"/><circle cx="0" cy="-10" r="7" fill="' + K.ball(mix(c, 0.25)) + '"/>' +
      '<path d="M-5 -14 L-8 -26 L-1 -16 Z M5 -14 L8 -26 L1 -16 Z" fill="' + mix(c, 0.25) + '"/><circle cx="-2.5" cy="-11" r="1.2" fill="#1d1d1d"/><circle cx="2.5" cy="-11" r="1.2" fill="#1d1d1d"/></g>';
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(
    K.sky('#f9e2b8', '#f6efd8') + '<circle cx="330" cy="60" r="44" fill="#fff4b0" opacity=".45"/><circle cx="330" cy="60" r="32" fill="' + K.ball('#fff4b0', { k: 0.3 }) + '"' + O + '/>' +
    '<path d="M0 200 C60 190 120 200 200 194 C280 188 340 196 400 190 L400 300 L0 300 Z" fill="#e8d6a2" opacity=".6"/>' +
    '<path d="M300 200 C300 170 320 160 340 176 C344 150 380 150 380 178 C396 176 400 190 396 200 Z" fill="#9cb86a" stroke="' + INK + '" stroke-width="1.2"/><path d="M340 200 L340 176" stroke="#6a4a2a" stroke-width="3"/>' +
    '<rect x="0" y="230" width="400" height="70" fill="' + K.grad('l', ['#d6b878', '#b8955a']) + '"/>' +
    '<path d="M0 230 Q100 215 200 230 T400 230 L400 240 L0 240 Z" fill="' + K.grad('l', ['#b8d47a', '#8aac58']) + '"' + O + '/><path d="M0 230 Q100 215 200 230 T400 230 L400 240 L0 240 Z" fill="' + K.pat('grass', '#4a6a2a', { op: 0.6 }) + '"/>' +
    K.shadow(196, 247, 100, 6) + cheetah(186, 246, 1.25) +
    bee(80, 80, 1.6) + bat(330, 112, 0.6, '#4a3f55'),
    'Borító: gepárd, méh és denevér');

  /* ---------- 1. Érzékek: macskafej ---------- */
  var CAT = '#f0a04b';
  var p1 = K.svg(paper() +
    P('M125 100 L140 35 L182 82 Z', fur(CAT), 1.8) + P('M275 100 L260 35 L218 82 Z', fur(CAT), 1.8) +
    '<path d="M137 84 L145 52 L166 80 Z M263 84 L255 52 L234 80 Z" fill="#f7c0b0"/><path d="M142 72 l6 4 M147 64 l5 6 M258 72 l-6 4 M253 64 l-5 6" stroke="#fff" stroke-width="1.2"/>' +
    '<path d="M105 175 C100 130 130 78 200 76 C270 78 300 130 295 175 C290 214 250 236 200 236 C150 236 110 214 105 175 Z" fill="' + K.grad('r', [mix(CAT, 0.25), CAT, mix(CAT, -0.25)], { cx: 0.5, cy: 0.45, r: 0.6 }) + '"' + O + '/>' +
    '<path d="M180 82 l6 22 M200 78 v26 M220 82 l-6 22 M112 150 l22 4 M110 166 l22 0 M288 150 l-22 4 M290 166 l-22 0" stroke="#c0702a" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M160 180 C164 168 186 164 200 172 C214 164 236 168 240 180 C240 206 220 216 200 216 C180 216 160 206 160 180 Z" fill="#fff3e0" opacity=".9"/>' +
    '<ellipse cx="160" cy="135" rx="20" ry="15" fill="' + K.grad('r', ['#e9f5a0', '#a8cf4a', '#6a9a2a']) + '"' + O + '/><ellipse cx="240" cy="135" rx="20" ry="15" fill="' + K.grad('r', ['#e9f5a0', '#a8cf4a', '#6a9a2a']) + '"' + O + '/>' +
    '<ellipse cx="160" cy="135" rx="3.5" ry="12" fill="#1d1d1d"/><ellipse cx="240" cy="135" rx="3.5" ry="12" fill="#1d1d1d"/><circle cx="154" cy="129" r="2.5" fill="#fff"/><circle cx="234" cy="129" r="2.5" fill="#fff"/>' +
    P('M188 168 C188 164 212 164 212 168 C212 174 204 180 200 180 C196 180 188 174 188 168 Z', K.grad('l', ['#f4a0b0', '#d06a80']), 1.4) +
    '<path d="M200 180 Q200 195 186 198 M200 180 Q200 195 214 198" fill="none" stroke="#2b2b2b" stroke-width="1.6"/>' +
    P('M195 202 Q200 216 205 202 Z', '#e07a8a', 1.2) +
    [[178, 188], [172, 194], [176, 200], [222, 188], [228, 194], [224, 200]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.3" fill="#8a5a3a"/>'; }).join('') +
    '<path d="M175 185 C140 176 115 172 95 170 M175 190 C140 190 118 194 95 195 M175 195 C145 202 120 210 100 218 M225 185 C260 176 285 172 305 170 M225 190 C260 190 282 194 305 195 M225 195 C255 202 280 210 300 218" fill="none" stroke="#2b2b2b" stroke-width="1.3"/>' +
    L(150, 60, 95, 40, 'fül: külön-külön\nforgatható', 'end') +
    L(255, 128, 300, 100, 'szem: sötétben\nis jól lát', 'start') +
    L(206, 170, 318, 160, 'orr: szagol', 'start') +
    L(290, 216, 330, 258, 'bajusz: tapint,\nméri a rést', 'middle') +
    L(200, 208, 200, 260, 'érdes nyelv: ízlelés', 'middle') +
    L(114, 150, 98, 180, 'szőr: hő és\nérintés', 'end'),
    'Felcímkézett macskafej: az érzékszervek');

  /* ---------- 2. Macskaszem ---------- */
  var p2 = K.svg(paper() +
    '<path d="M265 144 L332 144 L332 156 L265 156 Z" fill="' + K.grad('l', ['#f7d77a', '#d9a42a']) + '"' + O + '/>' +
    '<circle cx="170" cy="150" r="95" fill="' + K.grad('r', ['#ffffff', '#f4f6f2', '#e2e6de'], { cx: 0.45, cy: 0.45, r: 0.6 }) + '"' + O + '/>' +
    '<path d="M170 55 A95 95 0 0 1 170 245" fill="none" stroke="#c0392b" stroke-width="6"/>' +
    '<path d="M174 60 A90 90 0 0 1 174 240" fill="none" stroke="' + K.grad('l', ['#a8f0e0', '#3fb8a0']) + '" stroke-width="6"/>' +
    '<path d="M92 95 Q60 150 92 205" fill="' + K.grad('l', ['#eef9ff', '#c4e6f8'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/>' +
    '<path d="M91 104 L99 104 L99 136 L91 136 Z M91 164 L99 164 L99 196 L91 196 Z" fill="' + K.grad('l', ['#c7e27a', '#6a9a2a']) + '" stroke="#2b2b2b" stroke-width="1"/>' +
    '<ellipse cx="118" cy="150" rx="16" ry="30" fill="' + K.grad('r', ['#ffffff', '#ecebd8'], { cx: 0.35, cy: 0.35 }) + '"' + O + '/>' +
    '<path d="M20 135 L118 140 L262 120 M20 165 L118 160 L262 180" fill="none" stroke="#f2b01e" stroke-width="2" stroke-dasharray="5 3"/>' +
    '<path d="M262 125 L200 140" fill="none" stroke="#f2b01e" stroke-width="2"/><path d="M206 134 l-6 6 l8 2" fill="none" stroke="#f2b01e" stroke-width="2"/>' +
    T(355, 40, 'nappal', { s: 11, a: 'middle', c: '#1d1d1d' }) + '<ellipse cx="355" cy="62" rx="16" ry="14" fill="' + K.grad('r', ['#e9f5a0', '#a8cf4a', '#6a9a2a']) + '"' + O + '/><ellipse cx="355" cy="62" rx="2" ry="12" fill="#1d1d1d"/>' +
    T(355, 95, 'éjjel', { s: 11, a: 'middle', c: '#1d1d1d' }) + '<ellipse cx="355" cy="117" rx="16" ry="14" fill="' + K.grad('r', ['#e9f5a0', '#a8cf4a', '#6a9a2a']) + '"' + O + '/><circle cx="355" cy="117" r="11" fill="#1d1d1d"/><circle cx="351" cy="113" r="2.5" fill="#7fd3c0"/>' +
    L(76, 150, 45, 60, 'szaruhártya', 'middle') +
    L(95, 120, 70, 255, 'pupilla (nyílás\na szivárványhártyán)', 'middle') +
    L(118, 160, 170, 270, 'lencse', 'middle') +
    L(245, 228, 300, 262, 'ideghártya\n(retina)', 'start') +
    L(255, 205, 300, 225, 'fényvisszaverő\nréteg (tapétum)', 'start') +
    L(320, 150, 350, 180, 'látóideg', 'middle'),
    'A macskaszem felcímkézett metszete, és a pupilla nappal és éjjel');

  /* ---------- 3. Összetett szem ---------- */
  function hex(cx, cy, r) {
    var pts = [], i, a;
    for (i = 0; i < 6; i++) { a = Math.PI / 3 * i; pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); }
    return '<polygon points="' + pts.join(' ') + '" fill="#b6523f" stroke="#5a2018" stroke-width="1"/>';
  }
  var hexes = '', hx, hy;
  for (hx = 0; hx < 6; hx++) for (hy = 0; hy < 6; hy++) hexes += hex(250 + hx * 21, 85 + hy * 24 + (hx % 2) * 12, 12);
  for (hx = 0; hx < 6; hx++) for (hy = 0; hy < 6; hy++) hexes += '<circle cx="' + (247 + hx * 21) + '" cy="' + (81 + hy * 24 + (hx % 2) * 12) + '" r="3" fill="#fff" opacity=".45"/>';
  var EYE = K.grad('r', ['#f08a6a', '#b6523f', '#6a2018'], { cx: 0.35, cy: 0.3, r: 0.75 });
  var p3 = K.svg(paper('#eef6ea') +
    '<path d="M84 196 C80 210 78 220 82 226 L90 226 C92 216 92 206 90 196 Z M100 196 C102 206 104 216 108 226 L100 228 C96 218 96 206 94 196 Z" fill="#555"' + O + '/>' +
    '<ellipse cx="95" cy="160" rx="55" ry="45" fill="' + K.ball('#4a4a4a', { k: 0.3 }) + '"' + O + '/><ellipse cx="95" cy="160" rx="55" ry="45" fill="' + K.pat('fur', '#888888', { op: 0.6 }) + '"/>' +
    '<ellipse cx="70" cy="140" rx="27" ry="33" fill="' + EYE + '"' + O + '/><ellipse cx="120" cy="140" rx="27" ry="33" fill="' + EYE + '"' + O + '/>' +
    '<ellipse cx="70" cy="140" rx="27" ry="33" fill="' + K.pat('cells', '#5a2018', { s: 0.4, op: 0.5 }) + '"/><ellipse cx="120" cy="140" rx="27" ry="33" fill="' + K.pat('cells', '#5a2018', { s: 0.4, op: 0.5 }) + '"/>' +
    '<circle cx="62" cy="126" r="6" fill="#fff" opacity=".5"/><circle cx="112" cy="126" r="6" fill="#fff" opacity=".5"/>' +
    '<circle cx="95" cy="123" r="3" fill="#f2c14e"' + O + '/><circle cx="89" cy="117" r="2" fill="#f2c14e" stroke="#2b2b2b" stroke-width="1"/><circle cx="101" cy="117" r="2" fill="#f2c14e" stroke="#2b2b2b" stroke-width="1"/>' +
    P('M84 196 C82 210 88 214 95 214 C102 214 108 210 106 196 Z', K.grad('l', ['#8a7a6a', '#4a3a2a']), 1.4) + '<ellipse cx="95" cy="214" rx="9" ry="4" fill="#6a5a4a"' + O + '/>' +
    '<path d="M85 110 L80 92 M105 110 L110 92" stroke="#2b2b2b" stroke-width="2.5" stroke-linecap="round"/><path d="M80 92 l-3 -6 M110 92 l3 -6" stroke="#2b2b2b" stroke-width="1.4"/>' +
    '<rect x="235" y="68" width="148" height="172" rx="4" fill="#ffffff"' + O + '/>' + hexes + '<rect x="235" y="68" width="148" height="172" rx="4" fill="none"' + O + '/>' +
    '<path d="M146 140 L235 80 M146 140 L235 240" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="4 3"/>' +
    L(120, 140, 150, 40, 'összetett szem', 'start') +
    L(95, 121, 60, 40, 'pontszemek', 'middle') +
    L(80, 95, 34, 100, 'csáp', 'end') +
    L(88, 214, 60, 255, 'szívókás száj', 'middle') +
    L(282, 160, 300, 265, 'egy szemecske:\nsaját kis lencse', 'middle') +
    T(309, 58, 'nagyítva', { s: 11, a: 'middle', c: '#1d1d1d' }),
    'Légyfej összetett szemmel, és a szem nagyítva: sok hatszögletű szemecske');

  /* ---------- 4. Látómezők ---------- */
  function field(cx, cy, from, to, r, c) {
    var a1 = from * Math.PI / 180, a2 = to * Math.PI / 180, large = (to - from) > 180 ? 1 : 0;
    return '<path d="M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(a1)).toFixed(1) + ' ' + (cy + r * Math.sin(a1)).toFixed(1) +
      ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + (cx + r * Math.cos(a2)).toFixed(1) + ' ' + (cy + r * Math.sin(a2)).toFixed(1) + ' Z" fill="' + c + '" opacity="0.55" stroke="#2b2b2b" stroke-width="1"/>';
  }
  var p4 = K.svg(paper('#fbf7ee') +
    T(100, 22, 'Bagoly (ragadozó)', { s: 13, a: 'middle', w: 700, c: '#1d1d1d' }) +
    field(100, 165, 205, 335, 95, '#9ad0f5') +
    field(100, 165, 245, 295, 95, '#3d8fd1') +
    /* bagoly fej felülről */
    '<path d="M74 176 C72 150 84 140 100 140 C116 140 128 150 126 176 C124 196 114 206 100 206 C86 206 76 196 74 176 Z" fill="' + K.ball('#a07850', { k: 0.3 }) + '"' + O + '/><path d="M74 176 C72 150 84 140 100 140 C116 140 128 150 126 176 C124 196 114 206 100 206 C86 206 76 196 74 176 Z" fill="' + K.pat('feather', '#5a3a1a', { s: 0.5, op: 0.5 }) + '"/>' +
    '<path d="M80 146 L76 134 L88 142 Z M120 146 L124 134 L112 142 Z" fill="#8a6038"' + O + '/>' +
    '<circle cx="89" cy="158" r="9" fill="#f6e6c6"' + O + '/><circle cx="111" cy="158" r="9" fill="#f6e6c6"' + O + '/><circle cx="89" cy="158" r="5.5" fill="#ffd34d" stroke="#2b2b2b"/><circle cx="111" cy="158" r="5.5" fill="#ffd34d" stroke="#2b2b2b"/><circle cx="89" cy="158" r="2.6" fill="#1d1d1d"/><circle cx="111" cy="158" r="2.6" fill="#1d1d1d"/>' +
    P('M96 162 L100 150 L104 162 L100 170 Z', '#d9b25a', 1) +
    T(300, 22, 'Nyúl (zsákmányállat)', { s: 13, a: 'middle', w: 700, c: '#1d1d1d' }) +
    field(300, 165, 110, 430, 95, '#9ad0f5') +
    field(300, 165, 255, 285, 95, '#3d8fd1') +
    /* nyúl fej felülről */
    '<path d="M290 160 C286 144 286 126 292 116 C296 126 298 144 298 160 Z M310 160 C314 144 314 126 308 116 C304 126 302 144 302 160 Z" fill="' + fur('#c9b8a0') + '"' + O + '/><path d="M291 150 C290 140 291 130 293 124 M309 150 C310 140 309 130 307 124" fill="none" stroke="#e8a8b0" stroke-width="2.5"/>' +
    '<path d="M280 180 C278 160 288 150 300 150 C312 150 322 160 320 180 C318 196 310 204 300 204 C290 204 282 196 280 180 Z" fill="' + K.ball('#c9b8a0', { k: 0.3 }) + '"' + O + '/><path d="M280 180 C278 160 288 150 300 150 C312 150 322 160 320 180 C318 196 310 204 300 204 C290 204 282 196 280 180 Z" fill="' + K.pat('fur', '#7a6a50', { op: 0.5 }) + '"/>' +
    '<ellipse cx="281" cy="170" rx="3.5" ry="5" fill="#1d1d1d"/><ellipse cx="319" cy="170" rx="3.5" ry="5" fill="#1d1d1d"/><circle cx="300" cy="200" r="2.5" fill="#d06a80"/>' +
    L(100, 78, 100, 58, 'térlátás: mindkét\nszem látja', 'middle') +
    L(40, 140, 40, 215, 'csak egy\nszem látja', 'middle') +
    L(100, 206, 100, 262, 'nem lát hátra:\nforgatja a fejét', 'middle') +
    L(360, 230, 330, 270, 'szinte körbe lát', 'middle') +
    L(300, 78, 300, 48, 'kis közös rész elöl', 'middle'),
    'A bagoly és a nyúl látómezeje felülnézetből');

  /* ---------- 5. Kígyó ---------- */
  var SN = 'M20 230 Q60 200 110 210 Q160 220 180 190 Q195 160 240 150 Q290 138 322 148 Q345 156 342 176 Q334 194 300 198 Q250 200 220 215 Q190 235 140 240 Q80 246 20 260 Z';
  var p5 = K.svg(paper('#f3f0e2') +
    '<path d="M0 270 C80 262 200 272 400 262 L400 300 L0 300 Z" fill="' + K.grad('l', ['#d8cfae', '#bfb48a']) + '"/>' +
    P(SN, K.grad('l', ['#6f8e3a', '#8fae5a', '#d8dfa0'], { x1: 0, y1: 0, x2: 0, y2: 1 }), 1.8) + '<path d="' + SN + '" fill="' + K.pat('scales', '#3a5a1a', { s: 0.8, op: 0.5 }) + '"/>' +
    [[60, 222], [100, 216], [140, 222], [186, 194], [222, 168], [262, 154]].map(function (p) { return '<path d="M' + (p[0] - 6) + ' ' + (p[1] - 4) + ' l8 -4 l8 4 l-8 4 Z" fill="#4a6a2a"/>'; }).join('') +
    '<path d="M300 198 C320 196 336 188 340 178" fill="none" stroke="#2b2b2b" stroke-width="1.2"/>' +
    '<circle cx="290" cy="160" r="8" fill="' + K.ball('#f2c14e') + '"' + O + '/><ellipse cx="290" cy="160" rx="2" ry="7" fill="#1d1d1d"/><path d="M280 154 Q290 148 300 154" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    '<ellipse cx="310" cy="170" rx="5" ry="3.5" fill="#1d1d1d"/>' +
    '<circle cx="330" cy="160" r="2.5" fill="#2b2b2b"/>' +
    '<path d="M340 182 L372 186 L384 178 M372 186 L384 194" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path d="M235 100 Q250 85 265 100 Q280 85 295 100" fill="none" stroke="#e07a2a" stroke-width="2"/>' +
    /* egér */
    '<path d="M65 75 Q20 70 30 40" fill="none" stroke="#b9a68a" stroke-width="3" stroke-linecap="round"/>' +
    P('M60 70 Q70 50 90 60 Q105 70 95 85 Q80 95 65 88 Z', fur('#c9b8a0'), 1.6) + '<circle cx="86" cy="56" r="7" fill="#e8c8c0"' + O + '/><circle cx="96" cy="72" r="1.8" fill="#1d1d1d"/><circle cx="104" cy="76" r="1.6" fill="#e07a8a"/>' +
    '<path d="M60 70 Q70 50 90 60 Q105 70 95 85 Q80 95 65 88 Z" fill="' + K.grad('r', [[0, '#ff6a2a', 0.45], [1, '#ff6a2a', 0]]) + '"/>' +
    '<path d="M100 75 Q170 90 270 150" fill="none" stroke="#e07a2a" stroke-width="2" stroke-dasharray="6 4"/>' +
    L(290, 160, 250, 115, 'szem: függőleges\npupilla', 'end') +
    L(310, 170, 240, 222, 'hőérzékelő gödör: a meleg\ntestet „látja” sötétben is', 'middle') +
    L(330, 158, 345, 115, 'orrlyuk', 'middle') +
    L(384, 194, 380, 275, 'villás nyelv:\nszagot gyűjt', 'end') +
    L(80, 70, 120, 35, 'meleg testű egér', 'start') +
    L(160, 95, 160, 60, 'hősugárzás', 'middle') +
    L(100, 228, 80, 280, 'pikkelyes bőr', 'middle'),
    'Gödörkésfejű kígyó (például csörgőkígyó) hőérzékelő gödörrel');

  /* ---------- 6. Denevér ---------- */
  function warc(cx, cy, r, c, flip) { var d = flip ? -1 : 1; return '<path d="M' + cx + ' ' + (cy - r) + ' Q' + (cx + d * r * 0.7) + ' ' + cy + ' ' + cx + ' ' + (cy + r) + '" fill="none" stroke="' + c + '" stroke-width="2.5" stroke-linecap="round"/>'; }
  var p6 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', ['#3e4c74', '#6a7ca6']) + '"/>' +
    [[30, 30], [140, 20], [220, 40], [300, 80], [60, 280], [380, 260]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.3" fill="#fff" opacity=".8"/>'; }).join('') +
    '<circle cx="360" cy="40" r="28" fill="#fff4b0" opacity=".25"/><circle cx="360" cy="40" r="20" fill="' + K.ball('#fff4b0', { k: 0.2 }) + '"' + O + '/>' +
    '<path d="M0 300 L0 250 L20 240 L30 250 L50 236 L70 252 L90 244 L110 256 L140 248 L170 260 L200 252 L230 262 L260 250 L300 258 L340 246 L370 256 L400 248 L400 300 Z" fill="#2a3352"/>' +
    bat(110, 150, 1.0, '#6b5a7a') +
    warc(200, 140, 14, '#ffd34d') + warc(220, 140, 24, '#ffd34d') + warc(240, 140, 34, '#ffd34d') +
    '<g transform="translate(320,140)" stroke="' + INK + '" stroke-width="1.4"><path d="M0 -6 C-6 -18 -22 -20 -24 -10 C-24 -2 -12 2 0 0 Z M0 -6 C6 -18 22 -20 24 -10 C24 -2 12 2 0 0 Z" fill="' + K.grad('l', ['#fff4d6', '#d9c49a']) + '"/><path d="M0 0 C-4 6 -14 12 -16 6 C-14 2 -6 0 0 0 Z M0 0 C4 6 14 12 16 6 C14 2 6 0 0 0 Z" fill="#d9c49a"/>' +
    '<circle cx="-12" cy="-10" r="3" fill="#a88a5a" stroke="none"/><circle cx="12" cy="-10" r="3" fill="#a88a5a" stroke="none"/><ellipse cx="0" cy="-2" rx="3" ry="9" fill="#8a7050"/><path d="M-1 -10 l-4 -6 M1 -10 l4 -6" fill="none" stroke-width="1"/></g>' +
    warc(290, 190, 14, '#7fd3ff', true) + warc(270, 190, 24, '#7fd3ff', true) + warc(250, 190, 34, '#7fd3ff', true) +
    '<path d="M120 150 Q200 120 300 140" fill="none" stroke="#ffd34d" stroke-width="1" stroke-dasharray="3 4"/>' +
    L(116, 128, 110, 84, 'nagy fülek', 'middle') +
    L(70, 152, 40, 215, 'szárny: bőrhártya\naz ujjak között', 'start') +
    L(225, 118, 225, 60, 'ultrahang kiáltás (oda)', 'middle') +
    L(260, 205, 250, 255, 'visszhang (vissza)', 'middle') +
    L(320, 130, 345, 95, 'lepke', 'start') +
    L(110, 162, 120, 270, 'agy: a visszhangból\nképet rak össze', 'middle'),
    'A denevér ultrahanggal és visszhanggal vadászik');

  /* ---------- 7. Hallástartomány ---------- */
  function hb(x, y, w, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="16" rx="3" fill="' + K.grad('l', [mix(c, 0.25), mix(c, -0.15)]) + '"' + O + '/>'; }
  var p7 = K.svg(paper('#fbf7ee') +
    '<rect x="20" y="40" width="90" height="34" fill="' + K.grad('l', ['#ddd0f4', '#b8a4e0']) + '"' + O + '/>' + T(65, 62, 'INFRAHANG', { s: 12, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<rect x="110" y="40" width="160" height="34" fill="' + K.grad('l', ['#c4e6fb', '#7fbfef']) + '"' + O + '/>' + T(190, 62, 'AMIT MI HALLUNK', { s: 12, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<rect x="270" y="40" width="110" height="34" fill="' + K.grad('l', ['#fbdcc4', '#f2b48a']) + '"' + O + '/>' + T(325, 62, 'ULTRAHANG', { s: 12, a: 'middle', w: 700, c: '#1d1d1d' }) +
    T(110, 92, '20 Hz', { s: 11, a: 'middle', c: '#1d1d1d' }) + T(270, 92, '20 000 Hz', { s: 11, a: 'middle', c: '#1d1d1d' }) +
    T(30, 92, 'mély', { s: 11, a: 'start', c: '#1d1d1d' }) + T(370, 92, 'magas', { s: 11, a: 'end', c: '#1d1d1d' }) +
    hb(25, 110, 200, '#a0a0a0') + hb(110, 140, 160, '#3d8fd1') + hb(112, 170, 208, '#d9a441') + hb(125, 200, 225, '#e8735a') + hb(160, 230, 220, '#6b5a7a') + hb(150, 260, 230, '#5aa9d6') +
    T(30, 122, 'elefánt', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    T(115, 152, 'ember', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    T(117, 182, 'kutya', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    T(130, 212, 'macska', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    T(165, 242, 'denevér', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    T(155, 272, 'delfin', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    T(200, 22, 'Ki milyen hangokat hall? (vázlatos, nem pontos skála)', { s: 12, a: 'middle', c: '#1d1d1d' }),
    'Hallástartományok: elefánt, ember, kutya, macska, denevér, delfin');

  /* ---------- 8. Kutyaorr ---------- */
  var DOG = 'M40 120 Q60 60 150 55 Q230 52 270 90 Q300 110 340 125 Q370 135 372 160 Q370 185 340 190 Q300 196 260 210 Q200 240 120 235 Q50 228 40 180 Z';
  var p8 = K.svg(paper() +
    P(DOG, K.grad('l', ['#d8ac7c', '#c99a6a', '#9a6a3a']), 1.8) + '<path d="' + DOG + '" fill="' + K.pat('fur', '#6a4a2a', { op: 0.45 }) + '"/>' +
    '<ellipse cx="360" cy="150" rx="16" ry="20" fill="' + K.ball('#3a3a3a', { k: 0.3 }) + '"/><path d="M352 146 q4 4 0 8 M362 146 q-4 4 0 8" fill="none" stroke="#000" stroke-width="2"/><circle cx="356" cy="140" r="3" fill="#fff" opacity=".6"/>' +
    '<path d="M250 120 Q300 125 345 140 L345 168 Q300 175 250 175 Z" fill="' + K.grad('l', ['#fbe6d6', '#efc8ae']) + '"' + O + '/>' +
    '<path d="M260 132 Q280 125 300 135 Q280 142 260 132 Z M262 150 Q285 142 310 150 Q285 160 262 150 Z M262 166 Q280 160 300 166" fill="#e5b89a" stroke="#2b2b2b" stroke-width="1.2"/>' +
    '<path d="M215 118 Q235 112 250 122 L250 168 Q235 170 215 160 Z" fill="' + K.grad('l', ['#ffe08a', '#e0b030']) + '" opacity="0.9"' + O + '/><path d="M215 118 Q235 112 250 122 L250 168 Q235 170 215 160 Z" fill="' + K.pat('hatch', '#8a6a10', { op: 0.5 }) + '"/>' +
    '<ellipse cx="140" cy="125" rx="55" ry="38" fill="' + K.grad('r', ['#fbe0e0', '#f1c6c6', '#dca0a0']) + '"' + O + '/><path d="M100 120 c10 -10 20 6 30 -4 s20 6 30 -4 s16 6 24 0 M104 136 c10 -8 20 6 30 -2 s20 6 30 -2" fill="none" stroke="#c08080" stroke-width="1.4"/>' +
    '<ellipse cx="200" cy="130" rx="14" ry="10" fill="' + K.ball('#e8735a') + '"' + O + '/>' +
    '<path d="M214 130 L250 140" stroke="#e8735a" stroke-width="3"/>' +
    '<circle cx="230" cy="92" r="6" fill="' + K.ball('#3a2a1a') + '"/><circle cx="228" cy="90" r="1.6" fill="#fff"/>' +
    P('M40 130 Q20 150 30 200 Q50 190 60 150 Z', fur('#8a6a4a'), 1.6) +
    L(362, 170, 372, 250, 'nedves orrtükör:\nmegköti a\nszagokat', 'end') +
    L(280, 135, 300, 95, 'orrkagylók', 'middle') +
    L(232, 140, 200, 205, 'szaglóhám: illatérzékelő\nsejtek százmilliói', 'middle') +
    L(200, 130, 200, 30, 'szaglógumó', 'middle') +
    L(140, 125, 100, 40, 'agy', 'middle') +
    L(230, 92, 260, 30, 'szem', 'start'),
    'A kutya orrának felcímkézett metszete (vázlatos)');

  /* ---------- 9. Méhtánc ---------- */
  function flower(x, y, s) { return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="0" cy="-11" rx="7" ry="11" transform="rotate(' + a + ')" fill="' + K.grad('l', ['#ffc0d6', '#e8508a']) + '"' + O + '/>'; }).join('') + '<circle cx="0" cy="0" r="7" fill="' + K.ball('#ffd34d') + '"' + O + '/></g>'; }
  var p9 = K.svg(paper() +
    K.sun(80, 45, 18) +
    '<path d="M50 236 C50 214 80 210 80 236 L80 285 L20 285 L20 236 C20 214 50 214 50 236 Z" fill="none"/>' +
    '<path d="M18 285 L18 226 C18 206 82 206 82 226 L82 285 Z" fill="' + K.grad('l', ['#f0c870', '#c99a3a'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/>' + '<path d="M18 240 H82 M18 256 H82 M18 272 H82" stroke="#8a6420" stroke-width="2"/><ellipse cx="50" cy="278" rx="6" ry="4" fill="#3a2a10"/>' +
    '<path d="M258 70 L262 110" stroke="#4a8a3a" stroke-width="3"/>' + flower(260, 60, 1) +
    '<path d="M50 215 L80 45" stroke="#2b2b2b" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    '<path d="M50 215 L260 60" stroke="#2b2b2b" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    '<path d="M60 160 Q80 150 95 165" fill="none" stroke="#c0392b" stroke-width="2"/>' +
    '<rect x="200" y="120" width="180" height="170" fill="' + K.grad('l', ['#ffd86a', '#e8a91a']) + '"' + O + '/><rect x="200" y="120" width="180" height="170" fill="' + K.pat('cells', '#a87010', { s: 1.1, op: 0.6 }) + '"/>' +
    '<path d="M290 280 L290 130" stroke="#2b2b2b" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    '<path d="M290 230 L340 175" stroke="#c0392b" stroke-width="3"/>' +
    '<path d="M340 175 Q350 230 290 230 M340 175 Q280 170 290 230" fill="none" stroke="#2b2b2b" stroke-width="1.6" stroke-dasharray="5 3"/>' +
    '<path d="M296 222 L302 216 L308 222 L314 210 L320 206 L326 196 L332 190" fill="none" stroke="#2b2b2b" stroke-width="1.5"/>' +
    '<path d="M290 200 Q302 196 308 207" fill="none" stroke="#c0392b" stroke-width="2"/>' +
    '<g transform="translate(316 202) rotate(-48)">' + bee(0, 0, 0.75) + '</g>' +
    L(80, 45, 130, 30, 'Nap', 'start') +
    L(260, 60, 330, 35, 'virágok', 'start') +
    L(50, 250, 110, 270, 'kaptár', 'start') +
    L(78, 155, 120, 180, 'szög a Naptól', 'start') +
    L(290, 132, 290, 108, 'felfelé = a Nap iránya', 'middle') +
    L(305, 202, 240, 210, 'ugyanaz a szög', 'end') +
    L(326, 196, 310, 158, 'riszálás hossza = távolság', 'middle') +
    L(270, 240, 240, 270, 'visszatérő kör', 'end'),
    'A méhek riszáló tánca: a lép függőleges felületén mutatja az irányt');

  /* ---------- 10. Hangyák illatnyoma ---------- */
  function ant(x, y, r) {
    return '<g transform="translate(' + x + ',' + y + ') rotate(' + r + ')" stroke="#2b2b2b" stroke-linecap="round">' +
      '<path d="M-2 -1 L-5 -7 M-2 1 L-5 7 M0 -1 L1 -7 M0 1 L1 7 M2 -1 L5 -6 M2 1 L5 6" stroke-width="1"/><path d="M8 -1 l4 -4 M8 1 l4 4" stroke-width=".9"/>' +
      '<ellipse cx="-7" cy="0" rx="4.5" ry="3.2" fill="' + K.ball('#5a3a2a') + '" stroke-width=".6"/><ellipse cx="0" cy="0" rx="2.6" ry="1.8" fill="#3a2a1a" stroke-width=".6"/><circle cx="5.5" cy="0" r="2.8" fill="' + K.ball('#5a3a2a') + '" stroke-width=".6"/></g>';
  }
  var p10 = K.svg(paper('#eef3df') + '<rect x="0" y="0" width="400" height="300" fill="' + K.pat('sand', '#a89a6a', { op: 0.4 }) + '"/>' +
    '<path d="M20 262 Q60 196 100 262 Z" fill="' + K.grad('l', ['#c8a070', '#8a6a3a']) + '"' + O + '/><path d="M20 262 Q60 196 100 262 Z" fill="' + K.pat('sand', '#4a3a1a', { op: 0.6 }) + '"/>' + '<ellipse cx="60" cy="255" rx="8" ry="5" fill="#2b2b2b"/>' +
    K.tree(380, 290, 0.5) +
    '<path d="M100 245 Q160 150 230 170 Q300 190 330 90" fill="none" stroke="#e8b04b" stroke-width="14" opacity="0.55" stroke-linecap="round"/>' +
    '<path d="M100 245 Q160 150 230 170 Q300 190 330 90" fill="none" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="2 6"/>' +
    ant(120, 214, -55) + ant(150, 178, -40) + ant(190, 163, 0) + ant(240, 172, 10) + ant(285, 168, -50) + ant(312, 125, -70) +
    '<path d="M320 70 Q340 50 365 65 Q375 90 350 100 Q325 98 320 70 Z" fill="' + K.ball('#ff6b6b') + '"' + O + '/><path d="M343 55 L346 42" stroke="#5f7d36" stroke-width="3"/><path d="M346 46 C356 38 364 42 362 48 C356 50 350 48 346 46 Z" fill="#6aa84f" stroke="#2b2b2b"/>' +
    L(60, 240, 40, 195, 'boly', 'middle') +
    L(170, 170, 124, 120, 'illatnyom (feromon):\naz útjelző „festék”', 'end') +
    L(350, 80, 380, 130, 'élelem', 'middle') +
    L(240, 172, 260, 230, 'hazafelé jövet\nújra illatot hagynak', 'middle') +
    L(316, 116, 250, 100, 'csáp: ezzel szagol', 'end'),
    'Hangyák illatnyomon az élelemhez');

  /* ---------- 11. Sebesség ---------- */
  function bar(y, w, c, name, val) {
    return '<rect x="110" y="' + y + '" width="' + w + '" height="26" rx="3" fill="' + K.grad('l', [mix(c, 0.25), mix(c, -0.15)]) + '"' + O + '/>' +
      T(104, y + 18, name, { s: 12, a: 'end', w: 700, c: '#1d1d1d' }) +
      T(116 + w, y + 18, val, { s: 12, a: 'start', c: '#1d1d1d' });
  }
  var p11 = K.svg(paper('#fbf7ee') +
    T(200, 24, 'Csúcssebesség (km/h, kerekítve)', { s: 13, a: 'middle', w: 700, c: '#1d1d1d' }) +
    bar(45, 39, '#9ad0f5', 'ember', 'kb. 44') +
    bar(85, 62, '#c99a6a', 'versenyló', 'kb. 70') +
    bar(125, 88, '#e6b450', 'gepárd', 'kb. 100') +
    bar(165, 230, '#6b7f8f', 'vándorsólyom', '') +
    '<path d="M250 160 L240 196 M262 160 L252 196" stroke="#fbf7ee" stroke-width="6"/>' +
    cheetah(312, 150, 0.32) +
    '<g transform="translate(372 150)" stroke="#2b2b2b" stroke-width="1.2" stroke-linejoin="round"><path d="M0 -16 C6 -10 8 4 4 14 L0 20 L-4 14 C-8 4 -6 -10 0 -16 Z" fill="' + K.grad('l', ['#8a96a0', '#4a5660'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"/><path d="M-3 -4 C-14 -8 -20 -2 -22 6 C-14 4 -8 4 -3 6 Z M3 -4 C14 -8 20 -2 22 6 C14 4 8 4 3 6 Z" fill="#6b7f8f"/><circle cx="0" cy="-12" r="3.5" fill="#f2e2b4"/><path d="M-1 -16 l1 -3 l1 3" fill="#e0a030"/></g>' +
    T(225, 214, 'több mint 300 – zuhanórepülésben', { s: 12, a: 'middle', c: '#1d1d1d' }) +
    '<line x1="110" y1="40" x2="110" y2="200" stroke="#2b2b2b" stroke-width="1.5"/>' +
    T(200, 250, 'A vándorsólyom csíkja meg van törve,', { s: 11, a: 'middle', c: '#444' }) +
    T(200, 265, 'különben nem férne ki a lapra.', { s: 11, a: 'middle', c: '#444' }),
    'Csúcssebességek összehasonlítása: ember, ló, gepárd, vándorsólyom');

  /* ---------- 12. Magasság (40 px = 1 m) ---------- */
  var ELE = 'M-30 -132 C0 -142 46 -136 62 -112 C70 -96 70 -72 64 -58 L62 0 L46 0 L44 -46 C28 -42 0 -42 -14 -46 L-16 0 L-32 0 L-34 -58 C-40 -62 -46 -70 -50 -80 C-56 -76 -60 -64 -62 -50 C-64 -36 -64 -20 -60 -8 C-58 -4 -64 -2 -68 -6 C-74 -20 -74 -40 -72 -60 C-70 -80 -70 -96 -68 -108 C-66 -124 -50 -136 -30 -132 Z';
  var GIR = 'M-30 -126 C-36 -150 -46 -180 -50 -200 C-52 -208 -56 -214 -62 -214 C-70 -214 -76 -210 -84 -204 C-88 -200 -86 -196 -80 -196 C-72 -196 -64 -196 -58 -192 C-50 -170 -40 -146 -24 -130 C0 -124 30 -114 48 -104 C54 -100 56 -94 54 -86 C50 -80 40 -78 30 -80 C10 -84 -10 -90 -26 -96 C-34 -100 -36 -114 -30 -126 Z';
  function gleg(x, top, f) { return P('M' + (x - 4) + ' ' + top + ' L' + (x - 3) + ' -8 L' + (x - 4) + ' 0 L' + (x + 5) + ' 0 L' + (x + 3) + ' -8 L' + (x + 4) + ' ' + top + ' Z', f, 1.2); }
  var p12 = K.svg(paper('#fbf7ee') +
    '<line x1="20" y1="275" x2="390" y2="275" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M30 275 L30 55" stroke="#2b2b2b" stroke-width="1"/>' +
    '<g font-size="10">' + T(26, 279, '0 m', { s: 10, a: 'end' }) + T(26, 199, '2 m', { s: 10, a: 'end' }) + T(26, 119, '4 m', { s: 10, a: 'end' }) + T(26, 59, '5,5 m', { s: 10, a: 'end' }) + '</g>' +
    '<path d="M30 195 L390 195 M30 115 L390 115" stroke="#cfcfcf" stroke-width="1" stroke-dasharray="4 4"/>' +
    K.shadow(80, 276, 14, 2) + K.shadow(190, 276, 60, 4) + K.shadow(330, 276, 50, 4) +
    K.human(80, 275, 68, { c: '#e0a23a' }) +
    '<g transform="translate(186 275)">' + P('M28 -100 L28 0 L42 0 L42 -96 Z M-6 -60 L-6 0 L8 0 L8 -60 Z', '#80858c', 1.4) +
    P(ELE, K.grad('l', ['#b8bcc2', '#9a9fa8', '#7a7f88']), 1.8) + '<path d="' + ELE + '" fill="' + K.pat('wood', '#5a5f68', { op: 0.35, s: 0.7 }) + '"/>' +
    P('M-46 -128 C-20 -134 -8 -112 -14 -88 C-18 -72 -30 -64 -40 -70 C-48 -76 -54 -96 -50 -112 Z', K.grad('l', ['#a8acb4', '#80858e'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.6) +
    '<path d="M-40 -116 C-28 -116 -22 -104 -24 -92" fill="none" stroke="#6a6f78" stroke-width="1"/>' +
    P('M-62 -92 C-74 -84 -80 -74 -78 -66 C-72 -74 -66 -82 -58 -86 Z', '#fffaf0', 1.2) + '<circle cx="-56" cy="-110" r="2" fill="#1d1d1d"/>' +
    '<path d="M64 -100 C70 -86 72 -74 72 -64" fill="none" stroke="' + INK + '" stroke-width="2"/><path d="M72 -64 l-3 8 l6 0 Z" fill="#333"/>' +
    '<path d="M-60 -16 h4 M-66 -26 h6 M-66 -40 h6" stroke="#6a6f78" stroke-width="1"/></g>' +
    '<g transform="translate(340 275)">' + gleg(-16, -110, '#c9963e') + gleg(36, -88, '#c9963e') +
    P(GIR, '#e6b450', 1.6) + '<path d="' + GIR + '" fill="' + K.pat('cells', '#fff4dc', { s: 1.1, w: 2.4, op: 0.95 }) + '"/>' +
    '<path d="M-60 -212 l-2 -8 M-54 -212 l1 -8" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/><circle cx="-62" cy="-221" r="2" fill="#5a3a1a"/><circle cx="-52" cy="-221" r="2" fill="#5a3a1a"/>' +
    '<path d="M-48 -206 l8 -3 l-4 6 Z" fill="#e6b450" stroke="' + INK + '" stroke-width="1"/><circle cx="-66" cy="-206" r="1.8" fill="#1d1d1d"/>' +
    '<path d="M-34 -150 C-42 -170 -46 -186 -50 -196" fill="none" stroke="#8a5a2a" stroke-width="3"/>' +
    gleg(-24, -108, '#e6b450') + gleg(26, -86, '#e6b450') + '<path d="M54 -94 C60 -80 60 -66 58 -56" stroke="' + INK + '" stroke-width="1.6" fill="none"/></g>' +
    L(80, 214, 80, 160, 'ember: 1,7 m', 'middle') +
    L(185, 140, 190, 100, 'afrikai elefánt:\nkb. 3,5 m', 'middle') +
    L(280, 58, 250, 40, 'zsiráf: kb. 5,5 m', 'end'),
    'Magasság-összehasonlítás: ember, afrikai elefánt, zsiráf (méretarányos)');

  S.addFuzet({
    id: 'allatok',
    order: 6,
    title: 'Állatok világa',
    icon: '🐾',
    color: '#9a5b1e',
    blurb: 'Hogyan lát a macska sötétben, hogyan „beszél” a méh, és ki a leggyorsabb állat a Földön?',
    cover: cover,
    links: [
      { href: '#/lecke/termeszet/allatok', label: '🐾 Az állatok – természetismeret' },
      { href: '#/felfedezo/szem', label: '👁️ A szem – modell' },
      { href: '#/lecke/biologia/evolucio-okologia', label: '🌱 Evolúció és ökológia' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Milyen érzékeik vannak az állatoknak?',
        text: [
          'Az ember öt fő érzékkel ismeri meg a világot: **látás, hallás, szaglás, ízlelés és tapintás**. Az állatoknak is megvannak ezek – csak sokszor egészen másképp, vagy sokkal jobban.',
          'Némelyik állatnak olyan érzéke is van, ami nekünk nincs: érzi a **meleget** a sötétben, a **mágnesességet**, vagy az **elektromos jeleket** a vízben.',
          'Egy macska például egyszerre használja a szemét, a forgatható fülét, az orrát és a bajuszát, amikor vadászik.'
        ],
        art: p1, caption: 'Egy macska fején szinte minden érzékszerv megtalálható.',
        tudtad: 'A macska bajusza nagyjából olyan széles, mint a teste. Ezzel méri meg, hogy átfér-e egy résen.'
      },
      {
        type: 'abra', title: 'Hogyan lát a macska sötétben?',
        art: p2, caption: 'A retina mögötti fényvisszaverő réteg miatt villan fel a macska szeme, ha éjjel fény éri.',
        text: [
          'A macska pupillája nappal keskeny réssé szűkül, éjjel szinte kerekre tágul, így sok fényt enged be. A retina mögötti **tükröző réteg** még egyszer visszaküldi a fényt az érzékelő sejtekre. Ezért lát jól félhomályban – teljes sötétségben viszont ő sem.'
        ],
        extra: 'A fényvisszaverő réteg neve tapetum lucidum. A macska retinájában a pálcikák (gyenge fényre érzékeny sejtek) aránya sokkal nagyobb, mint az emberében, a csapok (színlátó sejtek) aránya kisebb – ezért a színeket kevésbé élénken látja.'
      },
      {
        type: 'kerdes', title: 'Hogyan lát egy légy?',
        text: [
          'A rovaroknak **összetett szemük** van: sok-sok apró szemecskéből áll, mindegyiknek saját kis lencséje van. A rovar agya ezeket a pöttyöket rakja össze egy képpé, mint egy mozaikot.',
          'Ez a kép nem olyan éles, mint a miénk, de a legkisebb **mozgást** is azonnal észreveszi. Ezért olyan nehéz egy legyet elkapni!',
          'A méhek olyan színt is látnak, amit mi nem: az **ultraibolyát**. Sok virág szirmán ultraibolya „leszállópálya” mutatja az utat a nektárhoz.'
        ],
        art: p3, caption: 'Az összetett szem hatszögletű szemecskékből áll.',
        tudtad: 'A szitakötők összetett szemében akár több tízezer szemecske is lehet.'
      },
      {
        type: 'kerdes', title: 'Miért van a nyúl szeme oldalt?',
        text: [
          'A **ragadozók** (bagoly, macska, sas) szeme elöl van. Így mindkét szemük ugyanazt a területet látja, és pontosan meg tudják becsülni a távolságot – ez a **térlátás**. Ez kell az ugráshoz és a zsákmány elkapásához.',
          'A **zsákmányállatok** (nyúl, ló, őz) szeme a fej két oldalán ül. Szinte körbe látnak, így hamar észreveszik a közeledő ragadozót.',
          'A bagoly szeme nem tud forogni a szemüregben, ezért a nyakát fordítja nagyon messzire.'
        ],
        art: p4, caption: 'Világoskék: amit egy szem lát. Sötétkék: amit mindkét szem lát.',
        tudtad: 'Egy szabály, amit érdemes megjegyezni: „Szem elöl – vadászik. Szem oldalt – menekül.”'
      },
      {
        type: 'kerdes', title: 'Hogyan érzi a kígyó a meleget?',
        text: [
          'Egyes kígyók, például a **csörgőkígyók**, a szemük és az orrlyukuk között egy-egy kis **gödröt** viselnek. Ez a gödör a meleg testek hősugárzását érzékeli.',
          'Így a kígyó a koromsötétben is „látja” a meleg testű egeret – mintha hőkamerája lenne.',
          'A villás nyelvével szagmintát gyűjt a levegőből, majd a szájpadlásán lévő érzékszervhez érinti. Így ízleli a szagokat.'
        ],
        art: p5, caption: 'A gödörkésfejű kígyók feje oldalán ül a hőérzékelő gödör.',
        tudtad: 'A kígyónak nincs külső füle, de a talaj rezgéseit az állkapcsán keresztül megérzi.'
      },
      {
        type: 'abra', title: 'Hogyan vadászik a denevér hanggal?',
        art: p6, caption: 'A denevér ultrahangot kiált, és a visszhangból tudja, hol repül a lepke.',
        text: [
          'A denevér olyan magas hangot ad ki, amit mi nem hallunk: ez az **ultrahang**. A visszhangból még azt is kiszámolja, merre és milyen gyorsan repül a lepke – teljes sötétben is.'
        ],
        extra: 'A visszhangos tájékozódást (echolokációt) a denevéreknél Donald Griffin és Robert Galambos igazolta az 1930–40-es években. A vadászat végén a denevér egyre sűrűbben kiált, hogy pontosabb legyen a „kép”.'
      },
      {
        type: 'kerdes', title: 'Ki hall olyat, amit mi nem?',
        text: [
          'Az ember kb. **20 és 20 000 rezgés/másodperc** (hertz) közötti hangokat hall. A nagyon mély hangok az **infrahangok**, a nagyon magasak az **ultrahangok**.',
          'Az **elefántok** mély, búgó infrahangokkal több kilométerre is üzenhetnek egymásnak. A **kutya** és a **macska** a magas hangokat hallja jobban – ezért működik a kutyasíp, amit mi nem is hallunk.',
          'A denevérek és a delfinek a legmagasabb hangokat is érzékelik.'
        ],
        art: p7, caption: 'Minden csík azt mutatja, nagyjából milyen hangokat hall az adott állat.',
        tudtad: 'Az idősebb emberek a legmagasabb hangokat már nem hallják – a gyerekek füle sokkal „magasabbra” ér.'
      },
      {
        type: 'kerdes', title: 'Miért olyan jó a kutya orra?',
        text: [
          'A kutya orrában vékony csontlemezek, az **orrkagylók** tekerednek. Ezeket illatérzékelő sejtekkel teli nyálkahártya borítja – sokkal nagyobb felületen, mint nálunk.',
          'Nekünk kb. **5–6 millió** illatérzékelő sejtünk van, egy jó szimatú kutyának **több százmillió**. Az agyának is nagyobb része foglalkozik a szagokkal.',
          'Ezért tudnak a mentőkutyák romok alatt embert, a vámkutyák pedig elrejtett csomagot találni.'
        ],
        art: p8, caption: 'A kutya orra: orrkagylók, szaglóhám és a szagokat feldolgozó szaglógumó.',
        tudtad: 'A kutya nedves orrtükre megköti a szagmolekulákat, és a hideg-meleg levegő irányát is jelzi.'
      },
      {
        type: 'abra', title: 'A méhek tánca',
        art: p9, caption: 'A tánc szöge a függőlegeshez képest megegyezik a virág és a Nap iránya közötti szöggel.',
        text: [
          'Ha egy méh sok virágot talál, a kaptárban **riszáló táncot** jár a lépen. A tánc iránya megmutatja, merre kell repülni a Naphoz képest, a riszálás hossza pedig azt, milyen messze van a virág.'
        ],
        extra: 'A méhtánc jelentését Karl von Frisch osztrák kutató fejtette meg; ezért (Konrad Lorenzzel és Nikolaas Tinbergennel megosztva) 1973-ban Nobel-díjat kapott. Közeli élelemforrásnál a méhek egyszerűbb körtáncot járnak.'
      },
      {
        type: 'kerdes', title: 'Hogyan beszélgetnek az állatok?',
        text: [
          'Az állatok nem szavakkal beszélnek, de sokféle **jelet** használnak. A hangyák **illatnyomot** hagynak: a többiek ezt követve találnak el az élelemhez.',
          'Az afrikai cerkófmajmok **más-más riasztó kiáltást** hallatnak, ha leopárdot, sast vagy kígyót látnak. A társaik ennek megfelelően fára másznak, a bokorba bújnak vagy a földet fürkészik.',
          'A szentjánosbogarak fényfelvillanásokkal, a madarak énekkel, a kutyák a farkukkal és a testtartásukkal üzennek.'
        ],
        art: p10, caption: 'A hangyák illatnyomot hagynak a boly és az élelem között.',
        tudtad: 'Minél több hangya használ egy utat, annál erősebb lesz rajta az illat – így a legjobb út „magától” kirajzolódik.'
      },
      {
        type: 'kerdes', title: 'Ki a leggyorsabb?',
        art: p11, caption: 'A gepárd a leggyorsabb futó, de a vándorsólyom zuhanórepülésben mindenkit lehagy.',
        text: [
          'A szárazföldön a **gepárd** a leggyorsabb: rövid hajrában kb. 100 km/h-val fut. Hajlékony gerince rugóként nyúlik és hajlik, a karmai pedig stoplisként kapaszkodnak.',
          'A gepárd csak rövid ideig, néhány száz méteren át bírja a hajrát, aztán ki kell fújnia magát. A vándorsólyom összecsukott szárnnyal zuhan a zsákmányára – ilyenkor gyorsabb, mint egy versenyautó.'
        ],
        tudtad: 'Az ember csúcssebességét Usain Bolt érte el a 100 méteres síkfutásban: néhány pillanatra kb. 44 km/h-val futott.'
      },
      {
        type: 'tudtad', title: 'Rekorderek és furcsaságok',
        items: [
          { icon: '🦒', t: 'A zsiráf a legmagasabb állat: akár 5,5 méter is lehet. A nyakában ugyanannyi, 7 csigolya van, mint a miénkben – csak sokkal hosszabbak.' },
          { icon: '🦈', t: 'A grönlandi cápa a leghosszabb életű ismert gerinces: a kutatók szerint legalább 272 évig élhet.' },
          { icon: '🐙', t: 'A polipnak három szíve és kék vére van, és a bőre színét egy szempillantás alatt megváltoztatja.' },
          { icon: '🦐', t: 'A sáskarák szemében 12-féle színérzékelő sejt van – nekünk csak 3. Mégsem lát jobban színeket, csak másképp dolgozza fel őket.' }
        ],
        art: p12
      }
    ],
    quiz: [
      { q: 'Mit használ a denevér, hogy a sötétben is megtalálja a repülő lepkét?', options: ['Erős fényt bocsát ki', 'Ultrahang visszhangját', 'A bajuszát', 'Rendkívül éles éjszakai látását'], answer: 1, explain: 'A denevér ultrahangot kiált, és a visszaverődő hangból tudja, hol van a lepke.' },
      { q: 'Miért villan fel a macska szeme éjjel, ha zseblámpával rávilágítunk?', options: ['A szeme saját fényt termel', 'A retina mögötti réteg visszatükrözi a fényt', 'Mert éppen pislog', 'Mert a nedves szaruhártya tükrözi vissza a fényt'], answer: 1, explain: 'A fényvisszaverő réteg (tapétum) tükörként visszaveri a fényt.' },
      { q: 'Mit árul el a méh riszáló tánca a kaptár többi méhének?', options: ['Hogy merre és milyen messze van az élelem', 'Hogy hány éves a táncoló méh', 'Hogy esni fog-e az eső', 'Hogy veszély fenyegeti a kaptárt, és védekezni kell'], answer: 0, explain: 'A tánc iránya a Naphoz viszonyított irányt, a riszálás hossza a távolságot jelzi.' },
      { q: 'A négy közül melyik állat éri el a legnagyobb sebességet (zuhanórepülésben)?', options: ['Gepárd', 'Versenyló', 'Vándorsólyom', 'Sarlósfecske'], answer: 2, explain: 'A vándorsólyom zuhanórepülésben több mint 300 km/h-ra gyorsul; a gepárd futva kb. 100 km/h.' },
      { q: 'Mivel érzékeli a csörgőkígyó a sötétben a meleg testű egeret?', options: ['A fülével', 'Hőérzékelő gödörrel a szeme és orra között', 'A farkán lévő csörgővel', 'A villás nyelvével, amely a szagokat gyűjti'], answer: 1, explain: 'A gödör a meleg test hősugárzását érzékeli, mint egy hőkamera.' }
    ],
    stickers: {
      read: { name: 'Gepárd', svg: '<g><circle cx="50" cy="54" r="30" fill="#e6b450" stroke="#2b2b2b" stroke-width="2"/><polygon points="26,34 30,16 42,28" fill="#e6b450" stroke="#2b2b2b" stroke-width="2"/><polygon points="74,34 70,16 58,28" fill="#e6b450" stroke="#2b2b2b" stroke-width="2"/><circle cx="40" cy="48" r="4" fill="#2b2b2b"/><circle cx="60" cy="48" r="4" fill="#2b2b2b"/><path d="M40 52 Q36 66 42 74 M60 52 Q64 66 58 74" fill="none" stroke="#2b2b2b" stroke-width="2.5"/><polygon points="45,62 55,62 50,68" fill="#2b2b2b"/><circle cx="30" cy="66" r="2.5" fill="#2b2b2b"/><circle cx="70" cy="66" r="2.5" fill="#2b2b2b"/><circle cx="50" cy="34" r="2.5" fill="#2b2b2b"/></g>' },
      quiz: { name: 'Táncoló méh', svg: '<g><ellipse cx="40" cy="36" rx="12" ry="18" fill="#e3f2fd" stroke="#2b2b2b" stroke-width="2" transform="rotate(-25 40 36)"/><ellipse cx="60" cy="36" rx="12" ry="18" fill="#e3f2fd" stroke="#2b2b2b" stroke-width="2" transform="rotate(25 60 36)"/><ellipse cx="50" cy="58" rx="24" ry="16" fill="#ffc93c" stroke="#2b2b2b" stroke-width="2"/><path d="M42 44 L42 72 M56 43 L56 73" stroke="#2b2b2b" stroke-width="5"/><circle cx="76" cy="56" r="8" fill="#2b2b2b"/></g>' }
    }
  });
})();
