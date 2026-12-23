/* „Miért? Hogyan?” képes füzet – Tél, hó és jég, sarkvidékek (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#f3f7fb', mix(c || '#f3f7fb', -0.05)]) + '"/>'; }
  function f1(n) { return (+n).toFixed(1); }
  function arr(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  /* hópehely: 6 ág, mindegyiken oldalágak; (x, y) közép, r sugár, fill: ág színe */
  function flake(x, y, r, c, w) {
    var d = '', i, a, ca, sa, k, b;
    for (i = 0; i < 6; i++) {
      a = Math.PI / 3 * i - Math.PI / 2; ca = Math.cos(a); sa = Math.sin(a);
      d += 'M' + f1(x) + ' ' + f1(y) + ' L' + f1(x + ca * r) + ' ' + f1(y + sa * r);
      for (k = 0; k < 2; k++) {
        var t = r * (0.42 + k * 0.28), bl = r * (0.3 - k * 0.09), px = x + ca * t, py = y + sa * t;
        for (b = -1; b <= 1; b += 2) { var aa = a + b * Math.PI / 3; d += ' M' + f1(px) + ' ' + f1(py) + ' L' + f1(px + Math.cos(aa) * bl) + ' ' + f1(py + Math.sin(aa) * bl); }
      }
    }
    w = w || Math.max(1.2, r / 9);
    return '<path d="' + d + '" fill="none" stroke="#3a5a78" stroke-width="' + f1(w + 1.6) + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + (c || '#ffffff') + '" stroke-width="' + f1(w) + '" stroke-linecap="round"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + f1(w * 0.9) + '" fill="' + (c || '#ffffff') + '"/>';
  }
  function hexa(x, y, r, f, rot) {
    var pts = [], i, a;
    for (i = 0; i < 6; i++) { a = Math.PI / 3 * i + (rot || 0); pts.push(f1(x + r * Math.cos(a)) + ',' + f1(y + r * Math.sin(a))); }
    return '<polygon points="' + pts.join(' ') + '" fill="' + (f || '#e6f4ff') + '" stroke="#3a5a78" stroke-width="1.3" stroke-linejoin="round"/>';
  }
  function twinkle(x, y, r, c) { return '<path d="M' + x + ' ' + (y - r) + ' L' + (x + r * 0.25) + ' ' + (y - r * 0.25) + ' L' + (x + r) + ' ' + y + ' L' + (x + r * 0.25) + ' ' + (y + r * 0.25) + ' L' + x + ' ' + (y + r) + ' L' + (x - r * 0.25) + ' ' + (y + r * 0.25) + ' L' + (x - r) + ' ' + y + ' L' + (x - r * 0.25) + ' ' + (y - r * 0.25) + ' Z" fill="' + (c || '#fff8d0') + '"/>'; }
  function stars(list) { return list.map(function (s) { return s[2] ? twinkle(s[0], s[1], s[2]) : '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="1.3" fill="#fffbe6"/>'; }).join(''); }
  function snowfall(list) { return list.map(function (s) { return '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' + (s[2] || 2) + '" fill="#ffffff" stroke="#9fb4c8" stroke-width=".6"/>'; }).join(''); }
  /* sarki fény: hullámzó függöny */
  function aurora(x0, y0, w, h, c1, c2, op) {
    var top = [], bot = [], i, n = 40, t, x, y, e;
    for (i = 0; i <= n; i++) {
      t = i / n; x = x0 + w * t; y = y0 + 12 * Math.sin(t * Math.PI * 5) + 6 * Math.sin(t * Math.PI * 11);
      e = Math.pow(Math.sin(Math.PI * t), 0.7);
      top.push(f1(x) + ' ' + f1(y + h * 0.5 * (1 - e))); bot.unshift(f1(x) + ' ' + f1(y + h * 0.5 * (1 + e)));
    }
    return '<path d="M' + top.join(' L') + ' L' + bot.join(' L') + ' Z" fill="' + K.grad('l', [[0, c2 || '#b04ad0', 0], [0.3, c2 || '#b04ad0', op || 0.55], [0.7, c1 || '#5cf2a0', op || 0.8], [1, c1 || '#5cf2a0', 0.05]]) + '"/>';
  }

  /* ---------- állatok ---------- */
  var BEAR = '#f3efe2';
  function bearBody() { return K.grad('l', ['#ffffff', BEAR, '#d6cfb8'], { x1: 0.2, y1: 0, x2: 0.5, y2: 1 }); }
  /* jegesmedve oldalnézetben (jobbra néz), talppont (x, y) */
  function polarBear(x, y, s) {
    var w = (1.6 / s).toFixed(2), far = '#d9d2bd', f = bearBody();
    function leg(x, c, hind) {
      var t = hind ? 'M' + (x - 16) + ' -70 C' + (x - 22) + ' -42 ' + (x - 14) + ' -26 ' + (x - 10) + ' -12' : 'M' + (x - 12) + ' -66 C' + (x - 13) + ' -40 ' + (x - 10) + ' -24 ' + (x - 9) + ' -10';
      return '<path d="' + t + ' C' + (x - 12) + ' -4 ' + (x - 10) + ' 0 ' + (x - 4) + ' 0 L' + (x + 14) + ' 0 C' + (x + 19) + ' 0 ' + (x + 17) + ' -6 ' + (x + 10) + ' -9 C' + (x + 10) + ' -26 ' + (x + 13) + ' -44 ' + (x + 13) + ' -66 Z" fill="' + c + '"/>';
    }
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="' + w + '" stroke-linejoin="round">' +
      leg(42, far) + leg(-34, far, 1) + leg(26, f) + leg(-50, f, 1) +
      '<path d="M-74 -58 C-80 -78 -60 -92 -30 -92 C0 -95 30 -90 52 -78 C62 -72 66 -60 60 -50 C50 -40 -40 -38 -62 -44 C-70 -46 -74 -50 -74 -58 Z" fill="' + f + '"/>' +
      '<path d="M-70 -66 C-74 -72 -78 -70 -80 -64 C-80 -60 -76 -58 -72 -60 Z" fill="' + f + '"/>' +
      '<path d="M-64 -46 C-68 -62 -56 -76 -38 -74 M46 -48 C42 -62 32 -72 20 -76" fill="none" stroke="#c9c1a8" stroke-width="' + (1.4 / s).toFixed(2) + '"/>' +
      '<path d="M44 -82 C60 -86 74 -84 84 -80 C94 -78 104 -72 106 -65 C106 -58 98 -56 90 -58 C80 -58 68 -54 56 -50 Z" fill="' + f + '"/>' +
      '<path d="M70 -84 C68 -92 76 -94 78 -86 Z" fill="' + f + '"/>' +
      '<circle cx="88" cy="-73" r="2.2" fill="#1d1d1d" stroke="none"/><ellipse cx="104" cy="-66" rx="3.4" ry="2.8" fill="#1d1d1d" stroke="none"/>' +
      '<path d="M92 -60 C96 -59 100 -60 103 -61" fill="none" stroke-width="' + (1.1 / s).toFixed(2) + '"/>' +
      '<path d="M30 -3 v3 M35 -3 v3 M-46 -3 v3 M-41 -3 v3" stroke-width="' + (1 / s).toFixed(2) + '"/></g>';
  }
  /* császárpingvin szemből, talppont (x, y), magasság kb. 100·s */
  function penguin(x, y, s, o) {
    o = o || {};
    var w = (1.5 / s).toFixed(2), m = o.flip ? -1 : 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s * m) + ' ' + s + ')" stroke="' + INK + '" stroke-width="' + w + '" stroke-linejoin="round">' +
      '<path d="M-14 -2 C-20 0 -22 4 -12 4 L-2 3 Z M14 -2 C20 0 22 4 12 4 L2 3 Z" fill="#3a3a3a"/>' +
      '<path d="M0 -100 C-14 -100 -22 -88 -24 -70 C-28 -46 -26 -18 -16 -4 C-8 2 8 2 16 -4 C26 -18 28 -46 24 -70 C22 -88 14 -100 0 -100 Z" fill="' + K.grad('l', ['#4a5560', '#1e252c'], { x1: 0, y1: 0, x2: 1, y2: 0.4 }) + '"/>' +
      '<path d="M2 -80 C-10 -78 -15 -60 -16 -40 C-16 -20 -10 -6 2 -4 C14 -6 19 -20 19 -40 C18 -60 14 -78 2 -80 Z" fill="' + K.grad('l', ['#ffffff', '#f4f1ea', '#d8d4cc'], { x1: 0, y1: 0, x2: 0.6, y2: 1 }) + '"/>' +
      '<path d="M-4 -82 C-12 -80 -14 -70 -8 -62 C-4 -66 -2 -74 -4 -82 Z" fill="' + K.grad('l', ['#ffb43a', '#fff2c0']) + '" stroke-width="' + (0.8 / s).toFixed(2) + '"/>' +
      '<path d="M10 -82 C16 -80 18 -72 14 -64 C10 -68 8 -76 10 -82 Z" fill="' + K.grad('l', ['#ffb43a', '#fff2c0']) + '" stroke-width="' + (0.8 / s).toFixed(2) + '"/>' +
      '<path d="M2 -91 L18 -86 L16 -84 L4 -84 Z" fill="#2a2a2a"/><path d="M6 -86 L15 -85" stroke="#f08a2a" stroke-width="' + (1.8 / s).toFixed(2) + '"/>' +
      '<circle cx="4" cy="-92" r="1.5" fill="#f4f4f4" stroke="none"/>' +
      '<path d="M-22 -66 C-32 -50 -34 -34 -30 -24 C-26 -36 -22 -50 -19 -60 Z" fill="#2a323a"/>' +
      '<path d="M23 -66 C31 -52 33 -38 30 -28 C27 -38 24 -50 21 -60 Z" fill="#2a323a"/>' +
      (o.egg ? '<ellipse cx="2" cy="-6" rx="7" ry="5" fill="' + K.ball('#fbf6e8', { k: 0.3 }) + '"/><path d="M-12 -10 C-6 -16 10 -16 16 -10 C10 -6 -6 -6 -12 -10 Z" fill="#e7e2d8" stroke-width="' + (1 / s).toFixed(2) + '"/>' : '') +
      '</g>';
  }
  /* összegömbölyödött süni (x, y) közép */
  function hedgehog(x, y, s) {
    var sp = '', i, a;
    for (i = 0; i < 26; i++) {
      a = Math.PI * (1.05 + i / 25 * 1.0);
      sp += 'M' + f1(x + Math.cos(a) * 18 * s) + ' ' + f1(y + Math.sin(a) * 14 * s) + ' L' + f1(x + Math.cos(a + 0.06) * 27 * s) + ' ' + f1(y + Math.sin(a + 0.06) * 22 * s) + ' ';
    }
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (24 * s) + '" ry="' + (18 * s) + '" fill="' + K.ball('#8a6a4a', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<path d="' + sp + '" stroke="#3a2a1a" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M' + (x + 8 * s) + ' ' + (y + 6 * s) + ' C' + (x + 16 * s) + ' ' + (y + 2 * s) + ' ' + (x + 24 * s) + ' ' + (y + 6 * s) + ' ' + (x + 22 * s) + ' ' + (y + 12 * s) + ' C' + (x + 16 * s) + ' ' + (y + 16 * s) + ' ' + (x + 8 * s) + ' ' + (y + 14 * s) + ' ' + (x + 8 * s) + ' ' + (y + 6 * s) + ' Z" fill="#d9b88f" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<circle cx="' + (x + 22 * s) + '" cy="' + (y + 9 * s) + '" r="' + (1.8 * s) + '" fill="#1d1d1d"/><path d="M' + (x + 13 * s) + ' ' + (y + 8 * s) + ' q2 1.5 4 0" stroke="#1d1d1d" stroke-width="1" fill="none"/>';
  }
  function fishS(x, y, s, c) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="' + (1.3 / s).toFixed(2) + '" stroke-linejoin="round">' +
      '<path d="M-14 0 L-26 -9 C-23 -3 -23 3 -26 9 Z" fill="' + mix(c, -0.15) + '"/>' +
      '<path d="M-16 0 C-10 -10 8 -11 16 -2 C17 0 17 1 16 2 C8 10 -10 10 -16 0 Z" fill="' + K.body(c, { k: 0.25 }) + '"/>' +
      '<path d="M-4 -8 C0 -13 6 -12 8 -8" fill="' + mix(c, -0.1) + '"/><circle cx="10" cy="-2" r="1.6" fill="#1d1d1d" stroke="none"/></g>';
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(
    '<rect width="400" height="300" fill="' + K.grad('l', ['#0c1f3f', '#1b3c6a', '#2f6488']) + '"/>' +
    stars([[30, 20, 0], [70, 44, 0], [120, 16, 4], [170, 30, 0], [250, 14, 0], [300, 36, 5], [356, 20, 0], [380, 60, 0], [20, 80, 0], [215, 52, 0], [338, 92, 0]]) +
    aurora(-10, 70, 230, 70, '#5cf2a0', '#b04ad0', 0.7) + aurora(150, 52, 270, 60, '#7dffb8', '#d05a9a', 0.55) +
    '<circle cx="330" cy="70" r="16" fill="' + K.ball('#fff8dc', { k: 0.25 }) + '" stroke="#c9bd8a" stroke-width="1.2"/>' +
    '<path d="M0 196 L60 150 L92 170 L130 128 L176 176 L210 160 L250 186 L0 214 Z" fill="' + K.grad('l', ['#f4f9ff', '#b8cde0']) + '" stroke="' + INK + '" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<path d="M60 150 L74 176 L66 190 M130 128 L138 160 L126 186" fill="none" stroke="#8aa4bc" stroke-width="1.3"/>' +
    '<rect y="200" width="400" height="100" fill="' + K.grad('l', ['#2f6488', '#173a5c']) + '"/>' +
    '<path d="M10 214 q10 -4 20 0 t20 0 M300 236 q10 -4 20 0 t20 0 M160 280 q10 -4 20 0 t20 0" fill="none" stroke="#9fc4e0" stroke-width="1.3"/>' +
    P('M40 246 C60 236 150 232 214 238 C240 242 246 254 230 260 C180 270 80 270 46 262 C32 258 30 250 40 246 Z', K.grad('l', ['#ffffff', '#d6e6f2']), 1.6) +
    '<path d="M46 262 C80 270 180 270 230 260 L228 268 C180 278 80 278 48 270 Z" fill="#9cc0dc" stroke="' + INK + '" stroke-width="1.2"/>' +
    K.shadow(140, 250, 70, 5, 0.12) + polarBear(140, 250, 0.82) +
    P('M268 214 C268 176 292 160 318 160 C344 160 368 176 368 214 Z', K.grad('l', ['#ffffff', '#d7e5f0']), 1.6) +
    '<path d="M272 200 H364 M276 186 H360 M286 173 H350 M290 214 V200 M318 214 V200 M346 214 V200 M304 200 V186 M332 200 V186 M300 186 V173 M326 186 V173" stroke="#8aa4bc" stroke-width="1.2" fill="none"/>' +
    P('M300 214 C300 196 336 196 336 214 Z', '#2a3a55', 1.4) +
    '<rect x="258" y="212" width="124" height="6" rx="3" fill="#e9f2fa" stroke="' + INK + '" stroke-width="1.2"/>' +
    flake(40, 120, 12) + flake(368, 130, 9) + flake(250, 110, 7) + snowfall([[100, 100, 1.8], [200, 96], [280, 140, 1.6], [20, 170], [380, 180, 1.6], [180, 120, 1.5]]),
    'Borító: sarki fény a csillagos égen, jegesmedve egy jégtáblán, hókunyhó és hópelyhek');

  /* ---------- 1. Miért hideg télen? ---------- */
  function earth(cx, cy, lean, nightLeft) {
    var r = 30, ax = Math.sin(lean * Math.PI / 180), ay = -Math.cos(lean * Math.PI / 180);
    var night = nightLeft ? 'M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 0 ' + cx + ' ' + (cy + r) + ' Z' : 'M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + cx + ' ' + (cy + r) + ' Z';
    var hx = cx + ax * r * 0.55 + (-ay) * 0, hy = cy + ay * r * 0.55;
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + K.ball('#3f82cf', { k: 0.35, cx: nightLeft ? 0.7 : 0.3 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
      '<path d="M' + (cx - 18) + ' ' + (cy - 14) + ' c8 -6 16 -4 20 2 c4 6 -2 12 -8 10 c-6 -2 -14 2 -14 -4 Z M' + (cx + 4) + ' ' + (cy + 6) + ' c6 -2 12 2 12 8 c-2 6 -10 6 -14 2 Z" fill="#7fb35a" stroke="' + INK + '" stroke-width=".9"/>' +
      '<path d="' + night + '" fill="#0d1b2e" opacity=".45"/>' +
      '<line x1="' + f1(cx - ax * 44) + '" y1="' + f1(cy - ay * 44) + '" x2="' + f1(cx + ax * 44) + '" y2="' + f1(cy + ay * 44) + '" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 3"/>' +
      '<circle cx="' + f1(cx + ax * 30) + '" cy="' + f1(cy + ay * 30) + '" r="3" fill="#fff" stroke="' + INK + '"/>' +
      '<circle cx="' + f1(hx) + '" cy="' + f1(hy) + '" r="3.4" fill="#ffd23f" stroke="' + INK + '" stroke-width="1.1"/>';
  }
  var p1 = K.svg(
    '<rect width="400" height="300" fill="' + K.grad('l', ['#13284a', '#24456e']) + '"/>' +
    stars([[20, 20, 0], [90, 40, 0], [150, 14, 0], [260, 30, 0], [330, 16, 0], [380, 50, 0], [40, 270, 0], [370, 280, 0], [200, 280, 0]]) +
    '<ellipse cx="200" cy="150" rx="150" ry="58" fill="none" stroke="#9fc4e0" stroke-width="1.5" stroke-dasharray="6 5"/>' +
    arr(270, 202, 230, 207, '#9fc4e0', 1.6) + arr(130, 98, 170, 93, '#9fc4e0', 1.6) +
    '<circle cx="200" cy="150" r="44" fill="#ffd447" opacity=".25"/>' + K.sun(200, 150, 30) +
    earth(50, 150, 23.5, true) + earth(350, 150, 23.5, false) +
    T(50, 214, 'JÚNIUS', { w: 700, c: '#ffffff' }) + T(50, 230, 'nálunk nyár', { s: 12, c: '#ffffff' }) +
    T(350, 214, 'DECEMBER', { w: 700, c: '#ffffff' }) + T(350, 230, 'nálunk tél', { s: 12, c: '#ffffff' }) +
    T(200, 210, 'Nap', { w: 700, c: '#ffffff' }) +
    L(68, 110, 110, 42, 'az északi félteke\na Nap felé hajlik', 'start') +
    L(374, 112, 340, 42, 'az északi félteke\nelhajlik a Naptól', 'end') +
    L(53, 136, 16, 84, 'Magyarország', 'start') +
    L(160, 196, 150, 262, 'a Föld pályája\n(egy kör = 1 év)', 'middle') +
    L(366, 186, 300, 262, 'ferde tengely\n(23,5 fok)', 'middle'),
    'A Föld útja a Nap körül: júniusban az északi félteke a Nap felé hajlik (nyár), decemberben elhajlik tőle (tél)');

  /* ---------- 2. A Nap útja nyáron és télen ---------- */
  function sunSm(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 6) + '" fill="' + c + '" opacity=".25"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + K.ball(c, { k: 0.4 }) + '" stroke="#c9861a" stroke-width="1.4"/>'; }
  var p2 = K.svg(K.sky('#cfe6f7', '#f4f9fc') +
    '<path d="M20 214 C60 40 340 40 380 214" fill="none" stroke="#e8902a" stroke-width="3" stroke-dasharray="8 5"/>' +
    '<path d="M100 214 C130 130 270 130 300 214" fill="none" stroke="#4a86c0" stroke-width="3" stroke-dasharray="8 5"/>' +
    arr(330, 110, 352, 140, '#e8902a', 2.4) + arr(278, 166, 290, 186, '#4a86c0', 2.4) +
    sunSm(200, 84, 15, '#ffc93a') + sunSm(200, 150, 13, '#ffe08a') +
    '<line x1="200" y1="96" x2="122" y2="232" stroke="#e8902a" stroke-width="1.2" stroke-dasharray="3 3"/>' +
    '<line x1="200" y1="162" x2="296" y2="232" stroke="#4a86c0" stroke-width="1.2" stroke-dasharray="3 3"/>' +
    K.ground(214, { c: '#e8eef4' }) +
    '<path d="M0 214 C80 210 160 216 240 213 S360 211 400 214" fill="none" stroke="#fff" stroke-width="2"/>' +
    '<polygon points="120,236 130,236 118,262 106,262" fill="#000" opacity=".22"/>' +
    '<polygon points="283,236 293,236 344,276 330,276" fill="#000" opacity=".22"/>' +
    K.human(125, 236, 52, { c: '#e67e22', p: '#4a6a9a' }) + K.human(288, 236, 52, { c: '#2e6db0', p: '#3d4a66', hair: '#2b1d10' }) +
    T(24, 230, 'kelet', { s: 11, a: 'start' }) + T(376, 230, 'nyugat', { s: 11, a: 'end' }) +
    L(190, 76, 104, 40, 'nyári Nap délben: magasan\n(majdnem 16 óra nappal)', 'middle') +
    L(212, 146, 292, 112, 'téli Nap délben: alacsonyan\n(alig több mint 8 óra nappal)', 'middle') +
    L(114, 256, 150, 286, 'rövid árnyék', 'start') +
    L(330, 270, 330, 292, 'hosszú árnyék', 'end'),
    'A Nap útja az égen: nyáron magas íven jár és hosszú a nappal, télen alacsonyan jár, rövid a nappal és hosszú az árnyék');

  /* ---------- 3. Hogyan nő a hópehely? ---------- */
  var drops = '', i;
  [[40, 64], [64, 54], [98, 66], [122, 58], [52, 92], [86, 90], [130, 86], [70, 76]].forEach(function (d) { drops += '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="2.4" fill="#cfe9f7" stroke="#3a5a78" stroke-width=".9"/>'; });
  var p3 = K.svg(paper('#eef4fa') +
    K.cloud(88, 108, 1.55, '#dfe7ee') + drops +
    '<circle cx="88" cy="128" r="22" fill="#ffffff" stroke="' + INK + '" stroke-width="1.6"/><path d="M104 144 L116 156" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="88" cy="128" r="4" fill="#8a6a4a" stroke="' + INK + '"/>' + hexa(88, 128, 9, 'none') +
    arr(122, 128, 150, 128, '#3a5a78', 2) + hexa(168, 128, 12, '#e6f4ff') +
    arr(186, 128, 212, 128, '#3a5a78', 2) + hexa(236, 128, 16, '#e6f4ff') +
    '<path d="M236 112 v-8 M236 144 v8 M222 120 l-7 -4 M250 120 l7 -4 M222 136 l-7 4 M250 136 l7 4" stroke="#3a5a78" stroke-width="2.5" stroke-linecap="round"/>' +
    arr(262, 128, 290, 128, '#3a5a78', 2) + flake(334, 128, 34, '#e6f4ff') +
    T(88, 170, '1. porszem', { s: 11.5 }) + T(168, 160, '2. jégkristály', { s: 11.5 }) + T(236, 172, '3. ágak nőnek', { s: 11.5 }) + T(334, 180, '4. hópehely', { s: 11.5 }) +
    '<line x1="10" y1="194" x2="390" y2="194" stroke="#b9c8d6" stroke-width="1.2" stroke-dasharray="5 4"/>' +
    T(200, 212, 'Más hidegben más alakú kristály nő:', { s: 12, w: 700 }) +
    hexa(70, 252, 20, '#e6f4ff') + hexa(70, 252, 12, 'none') +
    '<rect x="186" y="236" width="10" height="34" rx="2" fill="#e6f4ff" stroke="#3a5a78" stroke-width="1.3"/><path d="M206 232 L210 272 M218 236 L214 268" stroke="#3a5a78" stroke-width="3" stroke-linecap="round"/><path d="M206 232 L210 272 M218 236 L214 268" stroke="#e6f4ff" stroke-width="1.4" stroke-linecap="round"/>' +
    flake(330, 252, 22, '#e6f4ff') +
    T(70, 290, 'kb. −2 °C: lapocska', { s: 11.5 }) + T(202, 290, 'kb. −5 °C: oszlop, tű', { s: 11.5 }) + T(330, 290, 'kb. −15 °C: csillag', { s: 11.5 }) +
    L(56, 64, 30, 24, 'apró vízcseppek és pára', 'start') +
    L(310, 108, 296, 64, 'mind a 6 ág egyszerre,\nugyanúgy nő', 'middle'),
    'A hópehely születése: porszemen jégkristály lesz, hatszögletű lapocska, majd hat ága nő; hőmérséklettől függően lapocska, tű vagy csillag alakú lesz');

  /* ---------- 4. Miért fehér a hó? ---------- */
  var crys = '';
  [[262, 108, 9, 0.2], [292, 92, 7, 0.6], [318, 116, 10, 0.1], [282, 134, 8, 0.9], [342, 90, 7, 0.4], [306, 148, 9, 0.3], [252, 142, 6, 0.7], [338, 140, 8, 1.1], [270, 76, 6, 0.5], [322, 70, 6, 0.8], [354, 116, 6, 0.2]].forEach(function (c) { crys += hexa(c[0], c[1], c[2], '#eef8ff', c[3]); });
  var p4 = K.svg(paper('#f1f6fb') +
    '<line x1="190" y1="14" x2="190" y2="270" stroke="#b9c8d6" stroke-width="1.5" stroke-dasharray="6 5"/>' +
    '<polygon points="50,120 120,108 150,128 150,214 80,226 50,206" fill="#d6eefc" fill-opacity=".75" stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M50 120 L80 140 L150 128 M80 140 L80 226" fill="none" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M60 136 L70 196 M92 150 L96 176" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".9"/>' +
    arr(36, 76, 160, 258, '#e8a72a', 2.6) + arr(66, 66, 182, 236, '#e8a72a', 2.6) +
    '<rect x="16" y="246" width="160" height="10" fill="#c9b08a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M254 160 L232 190" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M254 160 L232 190" stroke="#6a5a4a" stroke-width="3.5" stroke-linecap="round"/>' +
    '<circle cx="302" cy="110" r="66" fill="' + K.grad('r', ['#ffffff', '#f2f8fd', '#dfeaf4']) + '" stroke="' + INK + '" stroke-width="2.4"/>' + crys +
    arr(222, 52, 260, 98, '#e8a72a', 2.2) + '<path d="M260 98 L288 86 L278 122 L310 110 L302 140" fill="none" stroke="#e8a72a" stroke-width="2" stroke-dasharray="4 3"/>' +
    arr(296, 146, 280, 196, '#e8a72a', 2.2) + arr(340, 88, 380, 46, '#e8a72a', 2.2) + arr(328, 128, 390, 150, '#e8a72a', 2.2) +
    L(118, 112, 116, 58, 'a fény egyenesen\náthalad rajta', 'middle') +
    L(288, 86, 318, 30, 'a fény ide-oda verődik', 'middle') +
    L(338, 140, 396, 200, 'apró\nkristálylapok', 'end') +
    L(298, 122, 290, 228, 'köztük sok levegő', 'middle') +
    T(96, 284, 'Jégtömb: átlátszó', { w: 700 }) + T(302, 284, 'Hó nagyítva: fehér', { w: 700 }),
    'A jégtömbön a fény egyenesen áthalad, ezért átlátszó; a hóban a sok apró kristályról a fény minden irányba visszaverődik, ezért fehér');

  /* ---------- 5. Miért úszik a jég? ---------- */
  var p5 = K.svg(
    '<rect width="400" height="118" fill="' + K.grad('l', ['#d6ebfa', '#f4f9fd']) + '"/>' +
    '<rect y="118" width="400" height="182" fill="' + K.grad('l', ['#6fb0e6', '#2a5f9a', '#173f6a']) + '"/>' +
    P('M226 118 L240 70 L262 56 L280 74 L298 60 L320 92 L334 118 Z', K.grad('l', ['#ffffff', '#d6ebf8'], { x1: 0, y1: 0, x2: 1, y2: 0.4 }), 1.6) +
    '<path d="M240 70 L256 96 L262 118 M298 60 L292 90 L300 118" fill="none" stroke="#9fc0dc" stroke-width="1.2"/>' +
    '<path d="M226 118 C196 150 188 210 214 262 C236 290 318 292 350 262 C378 230 372 150 334 118 Z" fill="' + K.grad('l', ['#bfe3f7', '#7fbde6', '#4a8cc4']) + '" fill-opacity=".85" stroke="' + INK + '" stroke-width="1.5" stroke-dasharray="6 3"/>' +
    '<path d="M0 118 H400" stroke="#ffffff" stroke-width="2"/>' +
    '<path d="M20 136 q8 -4 16 0 t16 0 M120 140 q8 -4 16 0 t16 0" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".7"/>' +
    '<g stroke="' + INK + '" stroke-width="1.3"><ellipse cx="276" cy="64" rx="13" ry="6" fill="' + K.body('#7a7f86') + '"/><circle cx="288" cy="60" r="5" fill="#7a7f86"/><path d="M262 64 l-6 -4 l1 8 Z" fill="#6a6f76"/></g><circle cx="290" cy="59" r="1" fill="#1d1d1d"/>' +
    fishS(110, 230, 1, '#8ab0c8') + fishS(150, 260, 0.8, '#8ab0c8') +
    '<rect x="14" y="12" width="160" height="100" rx="8" fill="#ffffff" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M36 40 L40 86 L68 86 L72 40" fill="#e6f4fd" stroke="' + INK + '" stroke-width="1.4"/><rect x="38" y="58" width="32" height="27" fill="#6fb0e6"/>' +
    '<path d="M116 40 L120 86 L148 86 L152 40" fill="#e6f4fd" stroke="' + INK + '" stroke-width="1.4"/><rect x="118" y="54" width="32" height="31" fill="#dff1fb" stroke="#7fa8c8" stroke-width="1"/>' +
    '<path d="M38 58 H154" stroke="#c0392b" stroke-width="1" stroke-dasharray="3 2"/>' + arr(82, 68, 104, 68, INK, 1.6) +
    T(54, 32, 'víz', { s: 11 }) + T(134, 32, 'megfagyva', { s: 11 }) + T(94, 104, 'a jég több helyet foglal', { s: 11 }) +
    L(320, 94, 360, 48, 'csak kb. a\ntizede\nlátszik ki', 'middle') +
    L(204, 200, 40, 176, 'kb. 9 tized része\na víz alatt van', 'start') +
    L(392, 118, 392, 160, 'vízszint', 'end') +
    L(280, 58, 238, 30, 'fóka', 'end'),
    'Jéghegy: kis része látszik ki a vízből, nagyobb része a víz alatt; a pohárban a megfagyott víz több helyet foglal');

  /* ---------- 6. A befagyott tó ---------- */
  var reeds = '';
  [12, 22, 30, 372, 382, 390].forEach(function (x, j) { reeds += '<path d="M' + x + ' 104 C' + (x + 2) + ' 80 ' + (x - 2) + ' 60 ' + (x + (j % 2 ? 4 : -2)) + ' 40" fill="none" stroke="#8a7a3a" stroke-width="2"/><ellipse cx="' + (x + (j % 2 ? 4 : -2)) + '" cy="48" rx="3" ry="8" fill="#7a4a22" stroke="' + INK + '"/>'; });
  var p6 = K.svg(K.sky('#dbe9f5', '#f4f8fb') +
    reeds +
    '<path d="M0 100 L40 100 C60 140 70 190 90 230 C110 270 290 270 310 230 C330 190 340 140 360 100 L400 100 L400 300 L0 300 Z" fill="' + K.grad('l', ['#a08060', '#6e5640']) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M0 100 L40 100 C60 140 70 190 90 230 C110 270 290 270 310 230 C330 190 340 140 360 100 L400 100 L400 300 L0 300 Z" fill="' + K.pat('stones', '#3a2a1a', { op: 0.2, s: 0.8 }) + '"/>' +
    '<path d="M44 112 C62 146 72 190 92 228 C112 262 288 262 308 228 C328 190 338 146 356 112 Z" fill="' + K.grad('l', ['#9fd0ee', '#4f8fc4', '#2f6aa0']) + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<rect x="40" y="100" width="320" height="14" fill="' + K.grad('l', ['#eaf6ff', '#bfe0f4']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M60 106 L90 108 M150 104 L170 110 L196 106 M260 108 L300 104" fill="none" stroke="#8ab4d4" stroke-width="1"/>' +
    '<path d="M40 100 C80 92 120 98 160 94 C200 90 260 98 300 93 C330 90 350 96 360 100 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M80 134 H320 M96 174 H304" stroke="#ffffff" stroke-width="1" stroke-dasharray="4 4" opacity=".7"/>' +
    T(200, 130, '0 °C', { s: 11, c: '#ffffff', w: 700 }) + T(200, 170, '2 °C', { s: 11, c: '#ffffff', w: 700 }) + T(200, 212, '4 °C: a legnehezebb víz', { s: 12, c: '#ffffff', w: 700 }) +
    fishS(150, 232, 1.1, '#c98a3a') + fishS(250, 236, 0.9, '#9aa83a') +
    '<path d="M110 252 C108 232 112 214 108 196 M118 252 C122 236 118 222 124 206 M286 250 C284 232 290 218 286 200" fill="none" stroke="#3f7a3a" stroke-width="2.2"/>' +
    '<g stroke="' + INK + '" stroke-width="1.2"><ellipse cx="200" cy="254" rx="11" ry="6" fill="' + K.body('#7a9a4a') + '"/><circle cx="208" cy="250" r="4.5" fill="#7a9a4a"/><circle cx="210" cy="248" r="1.3" fill="#1d1d1d"/></g>' +
    L(320, 96, 352, 40, 'hó', 'middle') +
    L(250, 108, 280, 60, 'jég: a tetején\núszik', 'start') +
    L(146, 232, 96, 150, 'a halak lassan\nmozognak', 'middle') +
    L(200, 254, 160, 286, 'béka a fenéken\npihen', 'end') +
    L(342, 200, 370, 236, 'iszap', 'middle'),
    'Befagyott tó keresztmetszete: hó, jégréteg, alatta 0 °C-os víz, a fenéken 4 °C-os víz, halak és egy pihenő béka');

  /* ---------- 7. A két sark ---------- */
  var p7 = K.svg(paper('#f2f6fa') +
    '<circle cx="120" cy="100" r="60" fill="' + K.grad('r', ['#6fb0e6', '#2f6fae']) + '" stroke="' + INK + '" stroke-width="1.8"/>' +
    P('M146 50 C164 60 176 80 178 100 C178 122 168 140 152 152 C152 134 150 118 144 106 C148 90 150 70 146 50 Z', K.body('#8ab35a'), 1.2) +
    P('M64 112 C72 130 90 148 110 156 C92 160 76 150 66 136 Z', K.body('#8ab35a'), 1.2) +
    P('M82 70 C88 58 104 52 114 58 C108 70 98 80 86 84 C82 80 80 76 82 70 Z', K.body('#f2f7fb'), 1.2) +
    P('M100 92 C112 82 136 84 144 96 C148 112 136 122 118 122 C102 122 94 110 100 92 Z', K.grad('r', ['#ffffff', '#dceaf5']), 1.3) +
    '<path d="M100 92 C112 82 136 84 144 96 C148 112 136 122 118 122 C102 122 94 110 100 92 Z" fill="' + K.pat('cross', '#9fbcd6', { op: 0.5 }) + '"/>' +
    '<circle cx="122" cy="102" r="3.5" fill="#c0392b" stroke="#fff"/>' +
    '<circle cx="300" cy="100" r="60" fill="' + K.grad('r', ['#6fb0e6', '#2f6fae']) + '" stroke="' + INK + '" stroke-width="1.8"/>' +
    P('M262 84 C254 76 246 66 240 60 C244 56 254 64 268 78 Z', K.body('#f2f7fb'), 1.2) +
    P('M262 84 C270 66 292 60 310 64 C326 60 342 70 344 86 C352 100 346 118 334 126 C320 140 296 142 280 134 C266 128 256 116 258 104 C250 98 252 90 262 84 Z', K.grad('r', ['#ffffff', '#e4eef6', '#c6d8e8']), 1.6) +
    '<circle cx="300" cy="100" r="3.5" fill="#c0392b" stroke="#fff"/>' +
    polarBear(36, 160, 0.22) + penguin(372, 160, 0.32) +
    T(120, 24, 'Északi-sarkvidék', { w: 700 }) + T(300, 24, 'Déli-sarkvidék', { w: 700 }) +
    '<rect x="20" y="222" width="160" height="46" fill="' + K.grad('l', ['#6fb0e6', '#1f4f84']) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M40 222 L160 222 L156 229 L44 229 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<rect x="220" y="244" width="160" height="24" fill="' + K.grad('l', ['#8a7058', '#5a4636']) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M220 244 C244 222 272 212 300 210 C328 212 356 222 380 244 Z" fill="' + K.grad('l', ['#ffffff', '#cfe0ee']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    L(122, 102, 80, 176, 'Északi-sark', 'middle') +
    L(138, 112, 156, 176, 'befagyott\ntenger', 'middle') +
    L(92, 72, 44, 50, 'Grönland', 'middle') +
    L(300, 100, 258, 176, 'Déli-sark', 'middle') +
    L(330, 96, 344, 176, 'jéggel borított\nföldrész', 'middle') +
    L(100, 226, 100, 276, 'vékony jég a vízen', 'middle') +
    L(300, 226, 300, 276, 'vastag jég a sziklán', 'middle'),
    'Az Északi-sarkvidék közepén befagyott tenger van, a Déli-sarkvidéken jéggel borított földrész, az Antarktisz; alul a két metszet');

  /* ---------- 8. Jegesmedve ---------- */
  var hairs = '', hx;
  for (i = 0; i < 9; i++) {
    hx = 274 + i * 11;
    var top = f1(150 - Math.sqrt(3600 - Math.pow(hx - 318, 2)) + 8);
    hairs += '<path d="M' + hx + ' 160 C' + (hx - 4) + ' 140 ' + (hx + 5) + ' 126 ' + hx + ' ' + top + '" fill="none" stroke="#9fb4c8" stroke-width="3.4" stroke-linecap="round"/><path d="M' + hx + ' 160 C' + (hx - 4) + ' 140 ' + (hx + 5) + ' 126 ' + hx + ' ' + top + '" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>';
  }
  var p8 = K.svg(K.sky('#cfe3f3', '#f2f7fb') +
    '<path d="M0 232 C80 226 160 236 260 230 L400 234 L400 300 L0 300 Z" fill="' + K.grad('l', ['#ffffff', '#d4e3ef']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    K.shadow(124, 236, 80, 6, 0.12) + polarBear(116, 234, 1.05) +
    '<path d="M228 150 L258 150" stroke="' + INK + '" stroke-width="1" stroke-dasharray="3 3"/>' +
    '<circle cx="318" cy="150" r="60" fill="#ffffff"/>' + hairs +
    '<path d="M259 160 H377 L374 172 H262 Z" fill="#2b2b2b"/>' +
    '<path d="M262 172 H374 C370 192 352 208 318 210 C284 208 266 192 262 172 Z" fill="#f6d9a8" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M262 172 H374 C370 192 352 208 318 210 C284 208 266 192 262 172 Z" fill="' + K.pat('dots', '#d8a860', { op: 0.6 }) + '"/>' +
    '<circle cx="318" cy="150" r="60" fill="none" stroke="' + INK + '" stroke-width="2.4"/>' +
    L(318, 118, 318, 84, 'átlátszó, üreges\nszőrszálak', 'middle') +
    L(372, 166, 390, 232, 'fekete\nbőr', 'end') +
    L(300, 194, 290, 264, 'vastag zsírréteg\n(akár 11 cm)', 'middle') +
    L(193, 143, 150, 100, 'kis fül: kevesebb\nhő szökik el', 'middle') +
    L(144, 232, 40, 262, 'széles, szőrös\ntalp', 'start'),
    'Jegesmedve és a bundája nagyítva: átlátszó szőrszálak, fekete bőr, vastag zsírréteg; kis fül és széles talp');

  /* ---------- 9. Pingvinek összebújva ---------- */
  var huddle = '';
  [[100, 196, 0.74], [138, 192, 0.76], [178, 194, 0.74], [214, 192, 0.76], [82, 214, 0.8, 1], [120, 214, 0.82], [160, 216, 0.82, 1], [198, 214, 0.82], [236, 214, 0.8, 1]].forEach(function (q) { huddle += penguin(q[0], q[1], q[2], { flip: q[3] }); });
  var p9 = K.svg(K.sky('#b8cde0', '#e8f0f7') +
    '<path d="M0 108 C100 96 200 104 280 98 L400 104" fill="none" stroke="#ffffff" stroke-width="1.5" opacity=".7"/>' +
    '<path d="M0 220 C80 214 200 222 400 216 L400 300 L0 300 Z" fill="' + K.grad('l', ['#ffffff', '#d6e3ee']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M10 60 l30 4 M30 80 l40 5 M300 50 l40 4 M250 70 l30 4 M20 140 l36 4" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".9"/>' +
    snowfall([[60, 40, 1.8], [150, 60], [230, 36, 1.6], [360, 70], [380, 130, 1.6], [270, 120]]) +
    K.shadow(160, 218, 100, 8, 0.1) + huddle +
    arr(60, 210, 72, 186, '#3a5a78', 2) + arr(262, 186, 252, 160, '#3a5a78', 2) +
    K.shadow(330, 262, 30, 4, 0.12) + penguin(330, 262, 1.25, { egg: true }) +
    L(326, 256, 270, 258, 'a tojás az apa\nlábfején van', 'end') +
    L(318, 250, 270, 288, 'meleg hasredő takarja', 'end') +
    L(160, 150, 160, 70, 'szorosan összebújnak:\nbelül meleg van', 'middle') +
    L(62, 206, 14, 252, 'a szélén állók lassan\nbefelé vándorolnak', 'start') +
    L(350, 160, 362, 112, 'sűrű, vízálló\ntollruha', 'middle'),
    'Császárpingvinek csoportban összebújva a hóviharban; elöl egy apa pingvin, aki a lábfején, a hasredője alatt melegíti a tojást');

  /* ---------- 10. Északi fény ---------- */
  var fieldL = '', k2;
  for (k2 = 0; k2 < 3; k2++) {
    var rr = 54 + k2 * 22;
    fieldL += '<path d="M290 ' + (176 - 30) + ' C' + (290 - rr * 1.3) + ' ' + (176 - rr * 1.5) + ' ' + (290 - rr * 1.3) + ' ' + (176 + rr * 1.5) + ' 290 ' + (176 + 30) + '" fill="none" stroke="#b9a0e0" stroke-width="1.3" stroke-dasharray="4 3"/>' +
      '<path d="M290 ' + (176 - 30) + ' C' + (290 + rr * 1.3) + ' ' + (176 - rr * 1.5) + ' ' + (290 + rr * 1.3) + ' ' + (176 + rr * 1.5) + ' 290 ' + (176 + 30) + '" fill="none" stroke="#b9a0e0" stroke-width="1.3" stroke-dasharray="4 3"/>';
  }
  var parts = '';
  [[70, 110], [90, 140], [110, 120], [130, 160], [150, 136], [100, 180], [170, 110], [150, 190], [190, 150], [70, 200]].forEach(function (q) { parts += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="2.6" fill="#ffd23f" stroke="#8a6a1a" stroke-width=".8"/>'; });
  var p10 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#0f1d3a', '#1f2f55'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"/>' +
    stars([[150, 20, 0], [210, 40, 0], [380, 30, 0], [360, 270, 0], [200, 270, 0], [230, 120, 0]]) +
    '<circle cx="-40" cy="160" r="90" fill="#ffd447" opacity=".25"/><circle cx="-40" cy="160" r="74" fill="' + K.grad('r', ['#fff6c2', '#ffd447', '#f4a92a'], { cx: 0.7, cy: 0.5 }) + '" stroke="#c9861a" stroke-width="1.6"/>' +
    parts + arr(60, 150, 190, 156, '#ffd23f', 2) + arr(70, 96, 200, 128, '#ffd23f', 1.6) + arr(70, 214, 200, 190, '#ffd23f', 1.6) +
    fieldL +
    '<circle cx="290" cy="176" r="40" fill="' + K.ball('#3f82cf', { k: 0.35, cx: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M262 160 c8 -8 22 -8 28 0 c4 8 -4 14 -12 12 c-8 -2 -18 0 -16 -12 Z M292 186 c8 -2 14 4 14 10 c-4 6 -12 6 -16 0 Z" fill="#7fb35a" stroke="' + INK + '" stroke-width=".9"/>' +
    '<path d="M290 176 m0 -40 a40 40 0 0 1 0 80 Z" fill="#0d1b2e" opacity=".4"/>' +
    '<ellipse cx="290" cy="140" rx="18" ry="5" fill="none" stroke="#5cf2a0" stroke-width="4" opacity=".9"/><ellipse cx="290" cy="212" rx="18" ry="5" fill="none" stroke="#5cf2a0" stroke-width="4" opacity=".9"/>' +
    T(10, 284, 'Nap', { s: 13, w: 700, a: 'start', c: '#ffffff' }) +
    L(130, 160, 120, 56, 'napszél: apró,\ntöltött részecskék', 'middle') +
    L(352, 150, 330, 60, 'a Föld mágneses\ntere eltereli őket', 'middle') +
    L(306, 140, 330, 104, 'sarki fény', 'start') +
    L(290, 210, 300, 268, 'déli fény', 'start'),
    'A Napból érkező töltött részecskéket a Föld mágneses tere a sarkok felé tereli, ott a légkörbe csapódva sarki fényt keltenek');

  /* ---------- 11. Téli álom ---------- */
  var p11 = K.svg(K.sky('#d6e6f3', '#f2f7fb') +
    '<path d="M0 130 C80 122 160 134 240 128 S360 124 400 130 L400 300 L0 300 Z" fill="' + K.grad('l', ['#8f7254', '#5e4a36']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M0 130 C80 122 160 134 240 128 S360 124 400 130 L400 300 L0 300 Z" fill="' + K.pat('stones', '#2a1e12', { op: 0.15, s: 0.8 }) + '"/>' +
    '<path d="M0 130 C80 122 160 134 240 128 S360 124 400 130 L400 138 C360 132 300 136 240 136 C160 142 80 130 0 138 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M300 130 L300 30 M300 70 L272 46 M300 56 L330 36 M300 90 L338 72" stroke="#6a4a2a" stroke-width="9" stroke-linecap="round"/>' +
    '<path d="M300 130 L300 30 M300 70 L272 46 M300 56 L330 36 M300 90 L338 72" stroke="#8a6440" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M268 44 l10 -3 M326 34 l10 -2 M334 70 l10 -2" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>' +
    '<g stroke="' + INK + '" stroke-width="1.2" stroke-linejoin="round"><path d="M346 128 C362 124 368 104 358 92 C350 84 340 92 346 100 C350 108 346 118 338 122 Z" fill="' + K.body('#c86a2a') + '"/>' +
    '<ellipse cx="336" cy="122" rx="8" ry="10" fill="' + K.body('#c86a2a') + '"/><circle cx="328" cy="110" r="6" fill="#c86a2a"/><path d="M326 106 L327 98 L331 105 Z" fill="#c86a2a"/>' +
    '<path d="M324 112 L318 113" /><circle cx="319" cy="120" r="3.5" fill="#8a5a2a"/><path d="M334 128 l-4 4 M340 130 l2 3" fill="none"/></g><circle cx="326" cy="109" r="1.1" fill="#1d1d1d"/>' +
    '<path d="M40 130 C30 112 52 92 70 104 C86 92 108 104 100 122 C108 128 100 132 96 130 Z" fill="' + K.body('#7a6a3a') + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M50 132 C52 120 60 116 70 116 C82 116 90 124 92 132 Z" fill="#c9a060" stroke="' + INK + '" stroke-width="1.2"/>' + hedgehog(70, 126, 0.42) +
    '<path d="M150 136 C150 160 160 180 176 196" fill="none" stroke="#4a3a2a" stroke-width="7" stroke-linecap="round"/>' +
    '<ellipse cx="190" cy="206" rx="30" ry="18" fill="#3a2c1e" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M174 212 C170 200 180 192 192 194 C204 192 210 204 204 214 C198 220 180 220 174 212 Z" fill="' + K.ball('#c9a46a', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M196 204 q3 2 6 0" stroke="#1d1d1d" stroke-width="1" fill="none"/><path d="M180 198 C176 192 180 188 184 194" fill="#c9a46a" stroke="' + INK + '"/>' +
    '<path d="M230 140 C236 176 250 210 262 236" fill="none" stroke="#4a3a2a" stroke-width="10" stroke-linecap="round"/>' +
    '<path d="M240 222 C240 200 276 196 300 200 C330 204 360 212 360 236 C360 262 330 270 300 270 C266 270 240 252 240 222 Z" fill="#3a2c1e" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M262 252 C254 232 274 216 300 218 C326 216 346 228 344 246 C342 260 320 262 300 262 C282 262 268 262 262 252 Z" fill="' + K.ball('#7a5232', { k: 0.25 }) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<circle cx="270" cy="234" r="6" fill="#7a5232" stroke="' + INK + '"/><path d="M276 246 q4 2 8 0" stroke="#1d1d1d" stroke-width="1.2" fill="none"/>' +
    T(318, 230, 'z', { s: 12, w: 700, c: '#ffffff' }) + T(328, 220, 'z', { s: 14, w: 700, c: '#ffffff' }) +
    '<rect x="20" y="180" width="100" height="70" rx="8" fill="#2a2018" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M40 182 V194 M70 182 V190 M100 182 V196" stroke="#8a7a6a" stroke-width="1.4"/>' +
    '<g stroke="' + INK + '" stroke-width="1"><path d="M36 194 C30 200 30 214 38 218 C46 214 46 200 40 194 Z" fill="#6a5a6a"/><path d="M66 190 C60 196 60 210 68 214 C76 210 76 196 70 190 Z" fill="#6a5a6a"/><path d="M96 196 C90 202 90 216 98 220 C106 216 106 202 100 196 Z" fill="#6a5a6a"/></g>' +
    L(78, 120, 96, 40, 'süni a levélkupacban:\nigazi téli álom', 'start') +
    L(196, 206, 196, 262, 'ürge a föld\nalatti üregben', 'middle') +
    L(336, 118, 260, 84, 'mókus: nem alszik\nvégig, dióit eszi', 'end') +
    L(68, 200, 70, 262, 'denevérek\na pincében', 'middle') +
    L(340, 236, 362, 176, 'medve:\ntéli pihenő', 'middle'),
    'Téli álom: süni a levélkupacban, ürge a föld alatti üregben, denevérek fejjel lefelé, a medve téli pihenőn, a mókus a faodúban');

  /* ---------- 12. Sarkkutatók (idővonal rajza) ---------- */
  function dog(x, y, m) {
    var s = Math.abs(m);
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + m + ' ' + s + ')" stroke="' + INK + '" stroke-width="' + (1.3 / s).toFixed(2) + '" stroke-linejoin="round">' +
      '<path d="M-16 -2 L-14 -10 M-8 -2 L-8 -10 M8 -2 L8 -10 M14 -2 L12 -10" stroke-width="' + (2.4 / s).toFixed(2) + '"/>' +
      '<path d="M-18 -18 C-18 -24 10 -24 14 -18 C16 -12 14 -8 10 -8 L-16 -8 C-20 -10 -20 -14 -18 -18 Z" fill="' + K.body('#8a8f96') + '"/>' +
      '<path d="M10 -18 C12 -26 20 -28 24 -22 L30 -20 C30 -16 26 -15 22 -15 C18 -14 14 -14 10 -16 Z" fill="#8a8f96"/>' +
      '<path d="M16 -25 L17 -31 L21 -26 Z" fill="#6a6f76"/><path d="M-18 -18 C-24 -22 -24 -28 -20 -30" fill="none" stroke-width="' + (2.6 / s).toFixed(2) + '"/>' +
      '<path d="M-14 -14 C-6 -16 4 -16 10 -14" fill="none" stroke="#f2f2f2" stroke-width="' + (2 / s).toFixed(2) + '"/></g>';
  }
  var p12 = K.svg(K.sky('#cfe0f0', '#f4f8fb') +
    '<g stroke="' + INK + '" stroke-width="1.4"><ellipse cx="300" cy="56" rx="60" ry="15" fill="' + K.body('#d8d8d0', { k: 0.2 }) + '"/><path d="M356 56 L374 44 L372 68 Z" fill="#c0c0b8"/><rect x="286" y="70" width="26" height="9" rx="3" fill="#8a6a4a"/><line x1="292" y1="70" x2="288" y2="66"/><line x1="306" y1="70" x2="310" y2="66"/></g>' +
    T(300, 60, 'NORGE', { s: 10, w: 700 }) +
    '<path d="M0 200 C100 190 200 204 400 196 L400 300 L0 300 Z" fill="' + K.grad('l', ['#ffffff', '#d6e3ee']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M60 190 L96 140 L132 190 Z" fill="' + K.body('#3a6a3a', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M96 140 V190" stroke="' + INK + '" stroke-width="1"/>' +
    '<line x1="96" y1="190" x2="96" y2="110" stroke="#6a4a2a" stroke-width="2.5"/><path d="M96 112 L124 116 L124 132 L96 128 Z" fill="#c0392b" stroke="' + INK + '" stroke-width="1"/><path d="M104 113 V130 M96 121 L124 124" stroke="#ffffff" stroke-width="3"/><path d="M104 113 V130 M96 121 L124 124" stroke="#1f3f8a" stroke-width="1.4"/>' +
    '<line x1="176" y1="236" x2="176" y2="196" stroke="' + INK + '" stroke-width="2"/><circle cx="176" cy="194" r="6" fill="' + K.ball('#e0e0e0') + '" stroke="' + INK + '"/>' +
    '<path d="M250 256 L330 256 L336 250 M250 256 L246 250" fill="none" stroke="#6a4a2a" stroke-width="2.4"/>' +
    '<rect x="258" y="236" width="64" height="18" rx="2" fill="' + K.body('#b89466') + '" stroke="' + INK + '" stroke-width="1.3"/><path d="M262 236 L280 228 L300 230 L318 236" fill="#7a8a9a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M248 248 L94 262" fill="none" stroke="' + INK + '" stroke-width="1.1"/>' +
    dog(220, 266, -0.9) + dog(168, 266, -0.9) + dog(116, 266, -0.9) +
    L(176, 196, 204, 176, 'Déli-sark', 'start') +
    K.human(348, 258, 42, { c: '#3a5a8a', p: '#2b3550', hair: '#3a2a1a' }) +
    L(96, 160, 40, 140, 'sátor', 'end') + L(300, 238, 300, 206, 'kutyaszán', 'middle'),
    'Sarkkutatók: sátor zászlóval, kutyaszán, a Déli-sark jelzése és a Norge léghajó');

  /* ---------- 13. Hókunyhó (Tudtad? oldal rajza) ---------- */
  var bricks = '';
  [[236, 0], [210, 1], [186, 0], [164, 1], [146, 0]].forEach(function (r, j) {
    var yy = r[0], half = Math.sqrt(Math.max(0, 1 - Math.pow((250 - yy) / 140, 2))) * 140;
    bricks += '<path d="M' + f1(200 - half) + ' ' + yy + ' H' + f1(200 + half) + '" stroke="#9fb4c8" stroke-width="1.2"/>';
    for (var bx = -5; bx <= 5; bx++) { var xx = 200 + bx * 34 + (j % 2) * 17; if (Math.abs(xx - 200) < half - 6) bricks += '<path d="M' + f1(xx) + ' ' + yy + ' v' + (j ? 22 : 14) + '" stroke="#9fb4c8" stroke-width="1.2"/>'; }
  });
  var p13 = K.svg(
    '<rect width="400" height="300" fill="' + K.grad('l', ['#1b3358', '#3a6a92']) + '"/>' +
    stars([[30, 30, 0], [80, 60, 0], [140, 24, 0], [260, 40, 0], [330, 22, 0], [370, 70, 0], [200, 60, 4]]) +
    '<path d="M0 250 C100 244 300 252 400 246 L400 300 L0 300 Z" fill="' + K.grad('l', ['#ffffff', '#d4e2ee']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M60 250 C60 150 120 110 200 110 C280 110 340 150 340 250 Z" fill="' + K.grad('l', ['#ffffff', '#dbe8f2']) + '" stroke="' + INK + '" stroke-width="1.8"/>' +
    '<path d="M84 250 C84 166 134 136 200 136 C266 136 316 166 316 250 Z" fill="' + K.grad('l', ['#ffe0a8', '#f7c57a']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M60 250 C60 150 120 110 200 110 C280 110 340 150 340 250 L316 250 C316 166 266 136 200 136 C134 136 84 166 84 250 Z" fill="' + K.pat('bricks', '#9fb4c8', { op: 0.8, s: 1.2 }) + '"/>' +
    '<path d="M300 250 L300 226 C300 214 340 214 340 226 L392 226 L392 250 Z" fill="' + K.grad('l', ['#ffffff', '#dbe8f2']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M310 250 L310 232 C312 224 330 224 332 232 L384 232 L384 250 Z" fill="#2a3a55"/>' +
    '<rect x="100" y="216" width="120" height="34" fill="' + K.grad('l', ['#ffffff', '#cfdce8']) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<rect x="104" y="206" width="112" height="12" rx="4" fill="#a07a4a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M180 190 C176 176 186 170 184 158 M200 190 C204 172 196 166 200 152 M220 190 C216 176 226 170 222 158" fill="none" stroke="#e8902a" stroke-width="2" opacity=".8"/>' +
    '<path d="M236 236 C240 226 250 222 260 226 L262 250 L234 250 Z" fill="#8a6a4a" stroke="' + INK + '" stroke-width="1.2"/><ellipse cx="248" cy="224" rx="10" ry="4" fill="#ffd23f" stroke="' + INK + '"/>' +
    L(100, 170, 44, 118, 'hótéglák', 'middle') +
    L(160, 210, 150, 170, 'magasabb alvópadka:\nott a legmelegebb', 'middle') +
    L(360, 234, 336, 196, 'alacsony bejárat:\nnem jön be a szél', 'middle') +
    L(248, 240, 262, 274, 'mécses', 'middle'),
    'Hókunyhó metszete: hótéglák, magas alvópadka, mécses és alacsony bejárati alagút');

  S.addFuzet({
    id: 'tel-sarkvidekek',
    order: 17,
    title: 'Tél, hó és jég',
    icon: '❄️',
    color: '#2c5d8a',
    blurb: 'Miért hideg télen, miért fehér a hó, és hogyan bírják a hideget a jegesmedvék és a pingvinek?',
    cover: cover,
    links: [
      { href: '#/fuzetek/idojaras', label: '🌦️ Füzet: Időjárás' },
      { href: '#/fuzetek/oceanok', label: '🌊 Füzet: Óceánok és tengerek' },
      { href: '#/lecke/termeszet/anyagok', label: '🧊 Anyagok és halmazállapotok – lecke' },
      { href: '#/lecke/termeszet/fold-naprendszer', label: '🌍 A Föld és a Naprendszer – lecke' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Miért hideg télen?',
        text: [
          'A Föld egy év alatt kerüli meg a Napot. Közben a tengelye **ferde**, és mindig ugyanabba az irányba dől.',
          'Júniusban a mi félgömbünk a Nap felé hajlik: a Nap magasan jár, sokáig süt, és nálunk **nyár** van. Decemberben a mi félgömbünk elhajlik a Naptól: a Nap alacsonyan jár, rövidek a nappalok, és nálunk **tél** van.',
          'Ilyenkor a Föld déli felén, például Ausztráliában, éppen nyár van!'
        ],
        art: p1, caption: 'A Föld útja a Nap körül (a méretek nem valódiak).',
        tudtad: 'A Föld január elején van a legközelebb a Naphoz. A tél tehát nem attól van, hogy messzebb kerülünk a Naptól!',
        extra: 'A tengely kb. 23,5 fokkal dől el a pálya síkjához képest. A Nap–Föld távolság egy év alatt csak kb. 3%-ot változik, ez az évszakokat alig befolyásolja.'
      },
      {
        type: 'abra', title: 'A Nap útja nyáron és télen',
        art: p2, caption: 'Nyáron a Nap magas íven jár, télen alacsonyan. Télen délben is hosszú az árnyékod.',
        text: [
          'Ha a napsugár **meredeken** érkezik, kis helyre sok meleg jut. Ha **laposan** érkezik, ugyanaz a meleg nagy területen oszlik szét – mint amikor a zseblámpát ferdén tartod, és nagyobb, halványabb lesz a fényfolt.',
          'Télen ráadásul rövid a nappal, így a Nap kevesebb ideig melegít. Az év legrövidebb napja a **téli napforduló**, december 21. körül.'
        ],
        extra: 'Budapesten a nappal a téli napfordulón alig több mint 8 óra, a nyári napfordulón majdnem 16 óra.'
      },
      {
        type: 'kerdes', title: 'Hogyan nő a hópehely?',
        text: [
          'A hópehely magasan, a hideg felhőben születik. Egy aprócska **porszemre** ráfagy a pára, és **jégkristály** lesz belőle.',
          'A kristály hatszögletű, mert a vízrészecskék így kapaszkodnak össze. Ahogy a hópehely hull, újabb és újabb pára fagy rá, és kinő a **hat ága**.',
          'Az alakja attól függ, mennyire hideg és mennyire párás a levegő, amerre jár. Ezért szinte nincs két egyforma hópehely.'
        ],
        art: p3, caption: 'A hópehely születése és néhány kristályforma (a hőmérsékletek kerekítve).',
        tudtad: 'A hópehely sokféle alakú lehet: lapocska, oszlop, tű vagy csillag. Ha nagyítóval nézed a kabátodra hullott pelyheket, te is felismerheted őket!',
        extra: 'A kristályformák és a hőmérséklet kapcsolatát a Nakaja-diagram mutatja: kb. −2 °C-on lapok, −5 °C körül tűk és oszlopok, −15 °C körül ágas csillagok nőnek, a páratartalomtól függően.'
      },
      {
        type: 'kerdes', title: 'Miért fehér a hó?',
        text: [
          'A jég átlátszó, a hó mégis fehér. Hogyan lehet ez?',
          'A hó rengeteg **apró jégkristályból** áll, köztük sok-sok **levegővel**. A fény minden kis kristálylapról visszaverődik, ide-oda pattog, és végül minden színe visszajön a szemünkbe. Az összes szín együtt: **fehér**.',
          'A friss hó nagy része levegő. A levegő rosszul vezeti a hőt, ezért a hó betakarja és melegen tartja a földet, a növényeket és az alvó állatokat.'
        ],
        art: p4, caption: 'A jégtömbön a fény átmegy, a hóról minden irányba visszaverődik.',
        tudtad: 'Ugyanezért fehér a felhő és a felvert tojásfehérje hab is: sok apró részecske veri vissza a fényt.'
      },
      {
        type: 'kerdes', title: 'Miért úszik a jég?',
        text: [
          'A legtöbb anyag kisebb lesz, ha megfagy. A víz fordítva csinálja: **megfagyva kitágul**, kb. egy tizedével több helyet foglal.',
          'Ezért a jég **könnyebb**, mint ugyanannyi víz, és fennmarad a tetején – a pohárban a jégkocka, a tengeren a jéghegy.',
          'Egy jéghegynek csak kb. a tizede látszik ki a vízből. A nagyobb része a víz alatt rejtőzik.'
        ],
        art: p5, caption: 'A jéghegy nagy része a víz alatt van.',
        tudtad: 'Ezért nem szabad teli üveg vizet a fagyasztóba tenni: a víz megfagyva kitágul, és szétrepesztheti az üveget.'
      },
      {
        type: 'abra', title: 'Mi van a befagyott tó alatt?',
        art: p6, caption: 'A tó felülről fagy be. A jég alatt a víz nem fagy meg, a fenéken 4 °C körüli.',
        text: [
          'A tó **felülről fagy be**, mert a jég úszik. A jég olyan, mint egy takaró: megvédi az alatta lévő vizet a hideg levegőtől.',
          'A víz **4 °C-on a legnehezebb**, ezért ez a kicsit melegebb víz a fenékre süllyed. A halak ott lassan mozognak, és kevesebbet esznek, amíg vissza nem jön a tavasz.',
          'Fontos: befagyott tóra csak akkor menj, ha egy felnőtt megmondja, hogy a jég elég vastag, és ott szabad korcsolyázni!'
        ],
        extra: 'A víz sűrűsége kb. 4 °C-on a legnagyobb. Ha a jég a fenékre süllyedne, a tavak alulról felfelé teljesen befagyhatnának, és a vízi élőlények nem élnék túl a telet.'
      },
      {
        type: 'abra', title: 'Északi-sark és Déli-sark',
        art: p7, caption: 'Vázlat: a két sarkvidék felülről és oldalról (a méretek nem valódiak).',
        text: [
          'Az **Északi-sark** körül nincs szárazföld: ott a **Jeges-tenger** van, és a tetején úszó jég. Az **Antarktisz** a Déli-sark körül viszont egy hatalmas **földrész**, amelyet vastag jégtakaró borít.',
          'A jegesmedvék északon élnek, a legtöbb pingvin pedig a Föld déli felén. Vadon ezért sosem találkoznak!'
        ],
        tudtad: 'A Föld édesvizének nagy része az Antarktisz jégtakarójában van megfagyva.'
      },
      {
        type: 'kerdes', title: 'Hogyan bírja a jegesmedve a hideget?',
        text: [
          'A jegesmedve bundája fehérnek látszik, pedig a **szőrszálai átlátszók**. A fény szóródik rajtuk, ezért látjuk fehérnek – pont úgy, mint a havat.',
          'A bunda alatt **fekete a bőre**, alatta pedig **vastag zsírréteg** van. A zsír melegen tart, és segít úszni is.',
          'Kis füle van, így kevesebb meleg szökik el. Széles, szőrös talpa nem csúszik a jégen, és nem süpped be a hóba.'
        ],
        art: p8, caption: 'A jegesmedve és a bundája nagyítva.',
        tudtad: 'A jegesmedve kiválóan úszik: a tengeri jégtáblák között sok kilométert is képes úszni.',
        extra: 'A jegesmedve a legnagyobb szárazföldi ragadozó: egy kifejlett hím több száz kilogramm is lehet. Főleg fókákra vadászik a tengeri jégen, ezért a jég fogyása nagy gond számára.'
      },
      {
        type: 'kerdes', title: 'Hogyan melegszenek a pingvinek?',
        text: [
          'A **császárpingvinek** az Antarktiszon élnek, és a téli hóviharban is ott költenek. Hogy ne fázzanak, **szorosan összebújnak**: középen meleg van, a szélén hidegebb.',
          'A csoport lassan mozog: aki kint áll, befelé vándorol, aki bent melegedett, kifelé. Így mindenki sorra kerül.',
          'A tojásra az **apa** vigyáz: a lábfején tartja, és a hasán lévő meleg bőrredővel takarja be, amíg a mama a tengeren eszik.'
        ],
        art: p9, caption: 'Császárpingvinek összebújva; elöl egy apa a tojással.',
        tudtad: 'A császárpingvin apák a tojás melegítése alatt sokáig nem esznek – összesen kb. négy hónapig is koplalnak, mire a mama visszaér.'
      },
      {
        type: 'kerdes', title: 'Mi az a sarki fény?',
        text: [
          'A **Nap** folyamatosan apró, töltött részecskéket fúj szét az űrbe. Ezt **napszélnek** hívjuk.',
          'A Föld **mágneses tere** – mint egy láthatatlan pajzs – eltereli ezeket a részecskéket a sarkok felé. Ott nagyon magasan, kb. 100–300 km-en a levegőbe csapódnak, és a levegő **világítani kezd**.',
          'Így születik a zöld, piros vagy lilás, hullámzó fényfüggöny: északon az **északi fény**, délen a **déli fény**.'
        ],
        art: p10, caption: 'A napszelet a Föld mágneses tere a sarkok felé tereli.',
        tudtad: 'Ha a Nap nagyon erősen „tüsszent”, a sarki fény messzebb is látszik. 2024 májusában például Magyarországról is lehetett látni!',
        extra: 'A zöld fényt főleg az oxigén adja kb. 100–200 km magasan, a vöröset a magasabban lévő oxigén, a lilás-kékes árnyalatokat a nitrogén.'
      },
      {
        type: 'kerdes', title: 'Mit csinálnak télen az állatok?',
        text: [
          'Télen kevés az élelem. Néhány állat ezért **téli álmot** alszik: elbújik, a teste lehűl, a szíve nagyon lassan ver, és a nyáron összegyűjtött zsírjából él. Ilyen nálunk a **süni**, az **ürge** és a **denevér**.',
          'A **barnamedve** télen inkább csak pihen: a teste nem hűl le annyira, és fel is ébredhet.',
          'A **mókus** nem alszik végig: ősszel elrejtett dióit és makkjait keresgéli. Sok madár, például a **gólya**, pedig melegebb vidékre repül.'
        ],
        art: p11, caption: 'Ki hol tölti a telet?',
        tudtad: 'A téli álmot alvó süni szíve percenként csak kb. 20-at ver, pedig nyáron kb. 190-et. Ezért nem szabad télen felébreszteni!',
        extra: 'A valódi téli álomban a testhőmérséklet a környezetéhez közelít (a sünnél néhány °C-ra csökken). A medve téli nyugalmában a testhő csak néhány fokkal csökken.'
      },
      {
        type: 'idovonal', title: 'A sarkkutatók nyomában',
        text: ['A sarkvidékek felfedezése bátor és kitartó kutatók munkája volt.'],
        art: p12, caption: 'Sátor, kutyaszán és a Norge léghajó.',
        items: [
          { y: '1820', t: 'Hajósok először pillantják meg az **Antarktisz** partjait.' },
          { y: '1911', t: 'December 14-én a norvég **Roald Amundsen** és társai kutyaszánnal elsőként érik el a **Déli-sarkot**.' },
          { y: '1912', t: 'Januárban a brit **Robert Scott** csapata is odaér.' },
          { y: '1926', t: 'A **Norge** léghajó Amundsennel és Umberto Nobilével átrepül az **Északi-sark** fölött.' },
          { y: '1958', t: 'A **Nautilus** tengeralattjáró a jég alatt halad át az Északi-sark alatt.' },
          { y: '1959', t: 'Az **Antarktisz-szerződés**: a földrész a békés tudományos kutatásé.' },
          { y: 'ma', t: 'Kutatóállomásokon egész évben dolgoznak tudósok – még a Déli-sarkon is.' }
        ]
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🥶', t: 'A Földön mért legalacsonyabb léghőmérséklet **−89,2 °C** volt, 1983-ban az antarktiszi Vosztok kutatóállomáson.' },
          { icon: '🧊', t: 'Az Antarktisz jégtakarója átlagosan kb. **2 km** vastag, a legvastagabb helyen majdnem **5 km**.' },
          { icon: '🌙', t: 'A sarkokon fél évig tart a **nappal**, és fél évig az **éjszaka**. Nyáron éjfélkor is süt a Nap!' },
          { icon: '🏠', t: 'A **hókunyhóban** a mécses és a testek melege sokkal melegebbé teszi a levegőt, mint kint, mert a hó jól szigetel.' }
        ],
        art: p13
      }
    ],
    quiz: [
      { q: 'Miért hidegebb nálunk, Magyarországon télen, mint nyáron?', options: ['Mert télen a Föld sokkal messzebb van a Naptól, mint nyáron', 'Mert télen a Nap alacsonyan jár, és rövidebbek a nappalok', 'Mert télen a Nap gyengébben sugároz', 'Mert télen a felhők elnyelik a napfény nagy részét'], answer: 1, explain: 'A Föld tengelye ferde: télen a mi félgömbünk elhajlik a Naptól, ezért a Nap alacsonyan jár, és rövidebb ideig süt. A Föld január elején épp közel van a Naphoz.' },
      { q: 'Hány ága van egy hópehelynek?', options: ['4', '5', '6', '8'], answer: 2, explain: 'A vízrészecskék hatszögletű rácsba kapaszkodnak össze, ezért a hópehelynek 6 ága van.' },
      { q: 'Melyik állat él vadon az Északi-sark környékén?', options: ['Jegesmedve', 'Császárpingvin', 'Kenguru', 'Zsiráf'], answer: 0, explain: 'A jegesmedve az Északi-sark körüli jeges vidéken él. A császárpingvin az Antarktiszon, a déli sarkvidéken.' },
      { q: 'Mi okozza a sarki fényt?', options: ['A jéghegyekről és a hómezőkről visszaverődő erős holdfény a magas felhőkön', 'A Napból érkező töltött részecskék, amelyek a magas légkörbe csapódnak', 'A villámlás', 'A sarki jégben élő világító planktonok fénye a felszínen'], answer: 1, explain: 'A napszél részecskéit a Föld mágneses tere a sarkok felé tereli; ott a levegőbe csapódnak, és az világítani kezd.' },
      { q: 'Melyik állat alszik igazi téli álmot Magyarországon?', options: ['Veréb', 'Mókus', 'Süni', 'Róka'], answer: 2, explain: 'A süni (sün) télen levélkupacban alszik, a teste lehűl, a szíve nagyon lassan ver. A mókus és a róka télen is aktív, a veréb sem alszik téli álmot.' }
    ],
    stickers: {
      read: { name: 'Hópehely', svg: '<g><circle cx="50" cy="50" r="40" fill="#dcefff"/>' + flake(50, 50, 36, '#ffffff', 3) + '</g>' },
      quiz: { name: 'Jegesmedve', svg: '<g stroke="#2b2b2b" stroke-width="2.5" stroke-linejoin="round"><circle cx="28" cy="30" r="10" fill="#f3efe2"/><circle cx="72" cy="30" r="10" fill="#f3efe2"/><circle cx="28" cy="30" r="4.5" fill="#cfc6ae" stroke="none"/><circle cx="72" cy="30" r="4.5" fill="#cfc6ae" stroke="none"/><ellipse cx="50" cy="54" rx="32" ry="28" fill="#f3efe2"/><ellipse cx="50" cy="66" rx="14" ry="11" fill="#ffffff"/><ellipse cx="50" cy="60" rx="6" ry="4.5" fill="#1d1d1d"/><circle cx="38" cy="48" r="3.5" fill="#1d1d1d" stroke="none"/><circle cx="62" cy="48" r="3.5" fill="#1d1d1d" stroke="none"/><path d="M44 70 Q50 75 56 70" fill="none"/></g>' }
    }
  });
})();
