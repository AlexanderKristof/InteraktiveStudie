/* „Miért? Hogyan?” képes füzet – Hangok és zene (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var O = ' stroke="#2b2b2b" stroke-width="1.6"';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + O + (ex || '') + '/>'; }
  function C(cx, cy, r, f, ex) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '"' + O + (ex || '') + '/>'; }
  function paper() { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', ['#fdf7ea', '#f6ecd4']) + '"/>'; }
  function metal(dir) { return K.grad('l', ['#e3e6ea', '#ffffff', '#aab1b9', '#7d858e'], dir || { x1: 0, y1: 0, x2: 0, y2: 1 }); }
  function brass(dir) { return K.grad('l', ['#fff0b0', '#e8c050', '#b8862a', '#7a5a1a'], dir || { x1: 0, y1: 0, x2: 0, y2: 1 }); }
  function tube(d, w, c1, c2) { return '<path d="' + d + '" fill="none" stroke="#2b2b2b" stroke-width="' + (w + 3) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + c1 + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + (c2 || '#fff6c8') + '" stroke-width="' + Math.max(1, w * 0.28).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round" opacity=".8" transform="translate(0 -' + (w * 0.22).toFixed(1) + ')"/>'; }
  function arrow(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 9 + (w || 3), s = 0.45;
    var p1 = [x2 - h * Math.cos(a - s), y2 - h * Math.sin(a - s)], p2 = [x2 - h * Math.cos(a + s), y2 - h * Math.sin(a + s)];
    return '<path d="M' + x1 + ' ' + y1 + ' L' + (x2 - h * 0.6 * Math.cos(a)).toFixed(1) + ' ' + (y2 - h * 0.6 * Math.sin(a)).toFixed(1) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round"/>' +
      '<path d="M' + x2 + ' ' + y2 + ' L' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' L' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + ' Z" fill="' + (c || INK) + '" stroke="' + INK + '" stroke-width="1"/>';
  }
  function note(x, y, s, c) { /* nyolcad hangjegy */
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><ellipse cx="0" cy="0" rx="7" ry="5" transform="rotate(-25)" fill="' + (c || INK) + '" stroke="#2b2b2b" stroke-width="1"/><path d="M6 -2 V-34 Q14 -26 18 -20" fill="none" stroke="' + (c || INK) + '" stroke-width="2.4" stroke-linecap="round"/></g>';
  }
  function sine(x, y, w, amp, n, c, sw) {
    var d = 'M' + x + ' ' + y, i, steps = 80;
    for (i = 1; i <= steps; i++) { var t = i / steps; d += ' L' + (x + w * t).toFixed(1) + ' ' + (y - amp * Math.sin(t * n * 2 * Math.PI)).toFixed(1); }
    return '<path d="' + d + '" fill="none" stroke="' + (c || '#3d8fd1') + '" stroke-width="' + (sw || 2.4) + '" stroke-linejoin="round"/>';
  }

  /* ---------- hegedű (függőleges), (x, y) a test közepe, s méret ---------- */
  var VBODY = 'M0 -70 C22 -70 44 -66 46 -44 C47 -30 36 -24 30 -14 C25 -6 25 6 30 14 C38 24 54 32 52 54 C50 72 26 78 0 78 C-26 78 -50 72 -52 54 C-54 32 -38 24 -30 14 C-25 6 -25 -6 -30 -14 C-36 -24 -47 -30 -46 -44 C-44 -66 -22 -70 0 -70 Z';
  function violin(x, y, s, rot) {
    var g = '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')">';
    g += P(VBODY, K.grad('r', ['#e8a050', '#b8621e', '#7a3a10'], { cx: 0.42, cy: 0.4, r: 0.75 }));
    g += '<path d="' + VBODY + '" fill="none" stroke="#3a1a08" stroke-width="1.2" transform="scale(.94)"/>';
    g += '<path d="M-20 -8 C-26 0 -14 12 -20 24 M20 -8 C26 0 14 12 20 24" fill="none" stroke="#1d1d1d" stroke-width="2.4" stroke-linecap="round"/><circle cx="-20" cy="-8" r="2" fill="#1d1d1d"/><circle cx="-20" cy="24" r="2" fill="#1d1d1d"/><circle cx="20" cy="-8" r="2" fill="#1d1d1d"/><circle cx="20" cy="24" r="2" fill="#1d1d1d"/>';
    g += P('M-8 34 L8 34 L6 70 L-6 70 Z', '#2a1a10', 1.2) + '<ellipse cx="-22" cy="66" rx="12" ry="7" fill="#2a1a10" stroke="#2b2b2b" stroke-width="1.2"/>';
    g += P('M-6 -150 L6 -150 L8 -20 L-8 -20 Z', K.grad('l', ['#3a3a3a', '#111'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.2);
    g += P('M-6 -178 L6 -178 L6 -150 L-6 -150 Z', K.grad('l', ['#c87a30', '#7a3a10'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.2);
    g += '<circle cx="0" cy="-186" r="9" fill="' + K.grad('r', ['#e8a050', '#8a4a18']) + '" stroke="#2b2b2b" stroke-width="1.2"/><path d="M0 -186 m-5 0 a5 5 0 1 1 5 5 a3 3 0 1 1 -3 -3" fill="none" stroke="#3a1a08" stroke-width="1.2"/>';
    g += '<path d="M-6 -172 H-16 M-6 -158 H-16 M6 -166 H16 M6 -152 H16" stroke="#1d1d1d" stroke-width="3.4" stroke-linecap="round"/>';
    g += P('M-15 26 L15 26 L12 18 L-12 18 Z', '#f2d9a8', 1.2);
    g += [-3, -1, 1, 3].map(function (dx) { return '<path d="M' + (dx * 0.8) + ' -176 L' + dx + ' 20 L' + (dx * 1.4) + ' 36" stroke="#e6e6e6" stroke-width=".9"/>'; }).join('');
    return g + '</g>';
  }
  function drum(x, y, s) { /* pergődob 3/4 nézetben, (x, y) a felső bőr közepe */
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    g += P('M-70 0 L-70 54 A70 18 0 0 0 70 54 L70 0 Z', K.grad('l', ['#e05040', '#b8281a', '#7a1a10'], { x1: 0, y1: 0, x2: 1, y2: 0 }));
    g += '<path d="M-70 10 A70 18 0 0 0 70 10 M-70 46 A70 18 0 0 0 70 46" fill="none" stroke="#c9cdd2" stroke-width="4"/><path d="M-70 10 A70 18 0 0 0 70 10 M-70 46 A70 18 0 0 0 70 46" fill="none" stroke="#2b2b2b" stroke-width="1"/>';
    [-52, -26, 0, 26, 52].forEach(function (dx) { var yy = 18 * Math.sqrt(1 - (dx / 70) * (dx / 70)); g += '<path d="M' + dx + ' ' + (yy + 10).toFixed(1) + ' V' + (yy + 46).toFixed(1) + '" stroke="#2b2b2b" stroke-width="3.4"/><path d="M' + dx + ' ' + (yy + 10).toFixed(1) + ' V' + (yy + 46).toFixed(1) + '" stroke="#e3e6ea" stroke-width="1.8"/><rect x="' + (dx - 3) + '" y="' + (yy + 24).toFixed(1) + '" width="6" height="8" rx="1" fill="#c9cdd2" stroke="#2b2b2b" stroke-width=".8"/>'; });
    g += '<ellipse cx="0" cy="0" rx="70" ry="18" fill="' + K.grad('r', ['#ffffff', '#f2efe6', '#d9d2c0'], { cx: 0.45, cy: 0.4, r: 0.7 }) + '" stroke="#2b2b2b" stroke-width="1.6"/>';
    g += '<ellipse cx="0" cy="0" rx="70" ry="18" fill="none" stroke="#c9cdd2" stroke-width="3.6"/><ellipse cx="0" cy="0" rx="70" ry="18" fill="none" stroke="#2b2b2b" stroke-width="1"/>';
    return g + '</g>';
  }
  function stick(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#2b2b2b" stroke-width="7" stroke-linecap="round"/><path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#e0b878" stroke-width="4.6" stroke-linecap="round"/><circle cx="' + x2 + '" cy="' + y2 + '" r="4" fill="#e8c890" stroke="#2b2b2b" stroke-width="1.2"/>'; }

  /* ---------- Borító ---------- */
  var cover = K.svg(paper() +
    '<path d="M150 150 m-20 0 a20 20 0 0 1 40 0 M150 150 m-40 0 a40 40 0 0 1 80 0 M150 150 m-60 0 a60 60 0 0 1 120 0" fill="none" stroke="#e8c88a" stroke-width="3" opacity=".8" transform="rotate(-20 150 150)"/>' +
    violin(110, 160, 0.72, -24) +
    '<path d="M60 250 L250 60" stroke="#2b2b2b" stroke-width="4" stroke-linecap="round"/><path d="M60 250 L250 60" stroke="#8a4a18" stroke-width="2.4" stroke-linecap="round"/><path d="M66 252 L252 66" stroke="#f2efe6" stroke-width="1.6"/>' +
    drum(300, 200, 0.8) + stick(240, 140, 286, 196) + stick(370, 132, 318, 192) +
    note(250, 60, 1.1) + note(300, 44, 0.9, '#c0392b') + note(350, 80, 1, '#2f6db5') + note(40, 60, 0.9, '#2a7a3a') +
    sine(200, 110, 180, 10, 4, '#e08a1a', 2),
    'Borító: hegedű vonóval, pergődob dobverőkkel és hangjegyek');

  /* ---------- 1. Mi a hang? ---------- */
  var parts = '', i, j;
  for (i = 0; i < 26; i++) for (j = 0; j < 9; j++) {
    var bx = 112 + i * 9.5, dens = Math.cos((bx - 112) / 34 * Math.PI), xx = bx + dens * 3.2 + ((i * 7 + j * 13) % 5 - 2) * 0.6, yy = 60 + j * 14 + ((i * 11 + j * 3) % 5 - 2);
    parts += '<circle cx="' + xx.toFixed(1) + '" cy="' + yy.toFixed(1) + '" r="2.4" fill="#3d8fd1"/>';
  }
  var p1 = K.svg(paper() +
    [0, 1, 2, 3].map(function (k) { var x = 112 + k * 68; return '<rect x="' + (x - 10) + '" y="50" width="22" height="130" fill="#3d8fd1" opacity=".13"/>'; }).join('') + parts +
    drum(56, 96, 0.62) + '<path d="M13 92 Q56 104 99 92" fill="none" stroke="#c0392b" stroke-width="1.6" stroke-dasharray="3 2"/>' + stick(10, 30, 46, 88) +
    /* fül */
    P('M376 74 C398 74 400 112 386 126 C378 134 384 150 372 160 C364 168 352 160 356 150 C360 140 356 132 360 124 C366 110 352 96 360 84 C364 78 370 74 376 74 Z', K.grad('l', ['#f6d2b4', '#e0a888']), 1.5) +
    '<path d="M372 96 C380 100 380 114 372 120" fill="none" stroke="#b87a5a" stroke-width="1.6"/>' +
    arrow(150, 206, 340, 206, '#c0392b', 3) +
    sine(112, 252, 246, 18, 3.6, '#2f6db5', 2.6) + '<path d="M112 252 H362" stroke="#8a8a8a" stroke-width="1" stroke-dasharray="3 3"/>' +
    L(56, 96, 30, 196, 'rezgő\ndobbőr', 'middle') +
    L(113, 62, 112, 30, 'sűrűsödés', 'middle') +
    L(147, 62, 180, 30, 'ritkulás', 'middle') +
    L(272, 74, 280, 30, 'levegőrészecskék', 'middle') +
    L(250, 206, 250, 226, 'a hang útja', 'middle') +
    L(372, 120, 370, 200, 'fül', 'middle') +
    L(325, 240, 330, 276, 'a nyomás hullámzása', 'middle'),
    'A dobbőr rezgése sűrűsödéseket és ritkulásokat kelt a levegőben, ezek jutnak el a fülhöz');

  /* ---------- 2. A hanghullám ---------- */
  function panel(x, y, title, amp, n, c) {
    return '<rect x="' + x + '" y="' + y + '" width="180" height="112" rx="8" fill="#fffdf6" stroke="#2b2b2b" stroke-width="1.2"/>' + T(x + 90, y + 18, title, { s: 12, w: 700 }) +
      '<path d="M' + (x + 12) + ' ' + (y + 68) + ' H' + (x + 170) + '" stroke="#8a8a8a" stroke-width="1"/><path d="M' + (x + 12) + ' ' + (y + 28) + ' V' + (y + 106) + '" stroke="#8a8a8a" stroke-width="1"/>' + sine(x + 12, y + 68, 156, amp, n, c, 2.6);
  }
  var p2 = K.svg(paper() +
    panel(14, 8, 'mély hang', 30, 1.5, '#2f6db5') + panel(206, 8, 'magas hang', 30, 5, '#c0392b') +
    panel(14, 150, 'hangos hang', 36, 2.5, '#6a3d9a') + panel(206, 150, 'halk hang', 10, 2.5, '#2a7a3a') +
    '<path d="M26 45 H130" stroke="#e08a1a" stroke-width="1.8"/><path d="M26 39 V51 M130 39 V51" stroke="#e08a1a" stroke-width="1.6"/>' +
    '<path d="M36 218 V182" stroke="#e08a1a" stroke-width="1.8"/><path d="M31 182 H41 M31 218 H41" stroke="#e08a1a" stroke-width="1.6"/>' +
    L(78, 45, 70, 133, 'egy rezgés: ritka', 'middle') +
    L(262, 50, 314, 133, 'sűrű rezgés: magas hang', 'middle') +
    L(36, 194, 96, 268, 'nagy kitérés: hangos', 'middle') +
    L(229, 208, 290, 268, 'kis kitérés: halk', 'middle') +
    L(150, 76, 222, 133, 'nyugalmi helyzet', 'end') +
    L(380, 218, 392, 284, 'idő →', 'end'),
    'Négy hanghullám: mély és magas, hangos és halk');

  /* ---------- 3. Villám és mennydörgés ---------- */
  var p3 = K.svg(K.sky('#5a6a80', '#c9d6e2') +
    K.cloud(70, 70, 1.1, '#7a8696') + K.cloud(140, 52, 0.8, '#8a96a6') +
    P('M76 70 L62 110 L76 110 L58 158 L92 100 L78 100 L92 70 Z', '#fff36a', 1.4) +
    '<path d="M0 158 C90 150 180 160 260 152 C320 146 370 154 400 150 V200 H0 Z" fill="' + K.grad('l', ['#9cc07a', '#6a9a4a']) + '" stroke="#2b2b2b" stroke-width="1.3"/>' +
    K.tree(130, 160, 0.8) + K.tree(160, 158, 0.6, 'fenyo') +
    K.human(330, 162, 64, { c: '#e08a1a', p: '#3d4a66' }) +
    '<path d="M100 98 C140 90 200 96 300 110" fill="none" stroke="#fff36a" stroke-width="1.6" stroke-dasharray="6 4"/>' +
    '<path d="M104 120 q8 -6 0 -12 M116 124 q10 -8 0 -18 M128 128 q12 -10 0 -24" fill="none" stroke="#fff" stroke-width="2"/>' +
    '<rect x="282" y="76" width="70" height="22" rx="11" fill="#fffdf6" stroke="#2b2b2b" stroke-width="1.2"/>' + T(317, 91, '1… 2… 3…', { s: 12, w: 700 }) +
    '<path d="M64 178 H330" stroke="#2b2b2b" stroke-width="1.6"/><path d="M64 172 V184 M330 172 V184" stroke="#2b2b2b" stroke-width="1.6"/>' + T(197, 192, 'kb. 1 km ≈ 3 másodperc', { s: 11.5, w: 700 }) +
    '<rect x="0" y="200" width="400" height="100" fill="#fdf7ea"/><path d="M0 200 H400" stroke="#2b2b2b" stroke-width="1.3"/>' +
    [['levegőben', 343, '#3d8fd1'], ['vízben', 1480, '#2a7a8a'], ['acélban', 5900, '#7a7a7a']].map(function (x, i) {
      var y = 212 + i * 28, w = Math.max(6, x[1] / 5900 * 210);
      return T(84, y + 15, x[0], { s: 11.5, a: 'end' }) + '<rect x="90" y="' + (y + 2) + '" width="' + w.toFixed(1) + '" height="18" rx="4" fill="' + K.body(x[2]) + '"' + O + '/>' +
        T(90 + w + 6, y + 15, 'kb. ' + String(x[1]).replace(/(\d)(\d{3})$/, '$1 $2') + ' m/s', { s: 11, a: 'start', w: 700 });
    }).join('') +
    L(70, 120, 30, 194, 'villám', 'middle') +
    L(200, 98, 210, 64, 'fény: szinte azonnal ideér', 'middle') +
    L(128, 120, 150, 148, 'mennydörgés:\nlassabban jön', 'start') +
    L(330, 112, 370, 60, 'számolj!', 'middle'),
    'Villám és mennydörgés: a fény azonnal, a hang lassabban ér ide; lent a hang sebessége levegőben, vízben, acélban');

  /* ---------- 4. A fül felépítése ---------- */
  var p4 = K.svg(paper() +
    /* koponyacsont háttér */
    P('M150 20 L400 20 L400 290 L170 290 Q150 220 160 150 Q150 80 150 20 Z', K.grad('l', ['#efe3c4', '#e2d2a8'])) +
    '<path d="M150 20 L400 20 L400 290 L170 290 Q150 220 160 150 Q150 80 150 20 Z" fill="' + K.pat('dots', '#b8a478', { op: 0.35 }) + '"/>' +
    /* bőr + fülkagyló */
    P('M0 20 L150 20 Q150 80 160 150 Q150 220 170 290 L0 290 Z', K.grad('l', ['#f6d6bc', '#ecc0a0'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 0) +
    P('M64 46 C20 40 6 90 16 130 C24 162 40 176 42 206 C44 236 62 252 82 244 C98 238 98 222 92 210 C86 196 90 186 102 176 L102 128 C100 96 100 56 64 46 Z', K.grad('l', ['#f9dcc4', '#e0a888', '#c8886a']), 1.6) +
    '<path d="M62 64 C34 62 28 100 36 128 C42 150 56 160 60 186" fill="none" stroke="#b87a5a" stroke-width="2"/>' +
    /* hallójárat */
    P('M92 138 L180 132 L184 168 L92 166 Z', K.grad('l', ['#e9b89a', '#d89878']), 1.4) + '<path d="M92 138 L180 132 M92 166 L184 168" stroke="#2b2b2b" stroke-width="1.6"/>' +
    /* dobüreg */
    P('M184 104 C200 96 236 98 246 110 L250 172 C240 188 206 192 186 184 Z', K.grad('l', ['#fbe4e0', '#f2c2bc']), 1.4) +
    /* dobhártya */
    '<ellipse cx="183" cy="150" rx="4" ry="20" fill="#f6b0a0" stroke="#2b2b2b" stroke-width="1.6" transform="rotate(-8 183 150)"/>' +
    /* kalapács, üllő, kengyel */
    P('M186 158 L192 122 Q194 112 204 112 Q214 114 212 124 Q208 130 200 128 L190 160 Z', K.grad('l', ['#fffaf0', '#e0d4bc']), 1.3) +
    P('M206 114 Q218 106 228 116 L230 140 L224 142 L220 124 Q214 120 210 126 Z', K.grad('l', ['#fffaf0', '#e0d4bc']), 1.3) +
    P('M224 140 L246 150 L246 160 L226 150 Z M228 143 L244 152', K.grad('l', ['#fffaf0', '#e0d4bc']), 1.3) + '<path d="M246 146 V164" stroke="#2b2b2b" stroke-width="3"/>' +
    /* fülkürt */
    P('M214 186 C224 210 250 240 286 270 L278 280 C240 252 212 222 200 190 Z', K.grad('l', ['#fbe4e0', '#e8b0a8']), 1.3) +
    /* belső fül: ívjáratok */
    '<path d="M262 126 C252 92 270 70 292 76 C310 82 306 112 286 120" fill="none" stroke="#2b2b2b" stroke-width="9"/><path d="M262 126 C252 92 270 70 292 76 C310 82 306 112 286 120" fill="none" stroke="#f6c8b0" stroke-width="6"/>' +
    '<path d="M284 124 C300 92 336 94 336 116 C336 134 312 138 296 132" fill="none" stroke="#2b2b2b" stroke-width="9"/><path d="M284 124 C300 92 336 94 336 116 C336 134 312 138 296 132" fill="none" stroke="#f6c8b0" stroke-width="6"/>' +
    '<ellipse cx="300" cy="118" rx="28" ry="9" fill="none" stroke="#2b2b2b" stroke-width="9" transform="rotate(10 300 118)"/><ellipse cx="300" cy="118" rx="28" ry="9" fill="none" stroke="#f6c8b0" stroke-width="6" transform="rotate(10 300 118)"/>' +
    P('M248 130 Q262 118 280 126 Q292 140 280 152 Q262 162 248 152 Z', '#f6c8b0', 1.4) +
    /* csiga */
    P('M268 150 C268 206 340 210 342 172 C344 140 296 136 294 168 C292 188 324 192 324 174 C324 162 308 160 306 170', '#f6c8b0', 1.6, ' fill-rule="evenodd"') +
    '<path d="M268 150 C268 206 340 210 342 172 C344 140 296 136 294 168 C292 188 324 192 324 174 C324 162 308 160 306 170" fill="none" stroke="#c0392b" stroke-width="1" stroke-dasharray="2 3"/>' +
    /* hallóideg */
    '<path d="M330 160 C350 150 370 150 398 146" fill="none" stroke="#2b2b2b" stroke-width="10"/><path d="M330 160 C350 150 370 150 398 146" fill="none" stroke="#f2d860" stroke-width="7"/>' +
    '<path d="M336 158 C352 152 372 152 398 150" fill="none" stroke="#c9a640" stroke-width="1"/>' +
    L(30, 100, 20, 30, 'fülkagyló', 'start') +
    L(130, 152, 110, 250, 'hallójárat', 'middle') +
    L(183, 168, 178, 252, 'dob-\nhártya', 'middle') +
    L(198, 116, 176, 36, 'kalapács', 'middle') +
    L(222, 116, 226, 36, 'üllő', 'middle') +
    L(238, 150, 236, 70, 'kengyel', 'end') +
    L(300, 78, 318, 58, 'ívjáratok:\negyensúlyérzék', 'middle') +
    L(330, 190, 396, 226, 'csiga', 'end') +
    L(380, 149, 392, 96, 'hallóideg', 'end') +
    L(262, 256, 290, 272, 'fülkürt: a\ngaratba vezet', 'start'),
    'A fül metszete: külső fül, középfül a hallócsontokkal és belső fül a csigával');

  /* ---------- 5. A csiga kitekerve ---------- */
  var p5 = K.svg(paper() +
    /* kis tekert csiga */
    '<g transform="translate(70 70)">' + P('M-40 -8 C-40 40 34 40 34 4 C34 -26 -6 -26 -6 2 C-6 18 18 18 18 4 C18 -6 6 -6 6 2', '#f6c8b0', 1.6) + '</g>' +
    '<path d="M110 60 Q150 40 180 76" fill="none" stroke="#2b2b2b" stroke-width="1.6" stroke-dasharray="4 3"/><path d="M176 66 L181 77 L170 74" fill="none" stroke="#2b2b2b" stroke-width="1.6"/>' + T(150, 40, 'kitekerve', { s: 11, c: '#5a4a3a' }) +
    /* kitekert csatorna */
    P('M30 150 L380 126 L380 236 L30 212 Z', K.grad('l', ['#fbe4e0', '#f2c2bc'])) +
    P('M30 178 L380 170 L380 196 L30 186 Z', K.grad('l', ['#8fc3e6', '#f2d860', '#e08a1a'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.3) +
    (function () { var h = ''; for (var x = 40; x < 376; x += 14) { var t = (x - 30) / 350, y = 178 - t * 8; h += '<path d="M' + x + ' ' + y.toFixed(1) + ' l-2 -7 M' + x + ' ' + y.toFixed(1) + ' l0 -8 M' + x + ' ' + y.toFixed(1) + ' l2 -7" stroke="#2b2b2b" stroke-width="1"/>'; } return h; })() +
    '<ellipse cx="30" cy="164" rx="6" ry="13" fill="#f6b0a0" stroke="#2b2b2b" stroke-width="1.4"/>' +
    arrow(2, 164, 22, 164, '#c0392b', 2.6) +
    T(60, 238, '20 000 Hz', { s: 12, w: 700, c: '#2f6db5' }) + T(205, 246, '1 000 Hz', { s: 12, w: 700, c: '#8a6a1a' }) + T(352, 258, '20 Hz', { s: 12, w: 700, c: '#c0602a' }) +
    L(30, 152, 16, 112, 'ovális ablak:\nitt jön be a rezgés', 'start') +
    L(200, 180, 190, 92, 'alaphártya', 'middle') +
    L(250, 174, 300, 92, 'szőrsejtek', 'middle') +
    L(60, 182, 70, 268, 'eleje: magas hangok', 'middle') +
    L(352, 186, 320, 268, 'vége: mély hangok', 'middle') +
    L(370, 130, 372, 70, 'a csiga csúcsa', 'end'),
    'A kitekert csiga: az alaphártya elején a magas, a végén a mély hangok rezegtetik a szőrsejteket');

  /* ---------- 6. Hallástartomány ---------- */
  function fx(f) { return 20 + (Math.log(f) / Math.LN10) * 66; } /* 1 Hz → 20, 100 kHz → 350 */
  function elephant(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')">' + P('M-26 0 L-26 -14 Q-30 -34 -10 -38 L14 -38 Q30 -36 30 -20 L30 0 L22 0 L22 -12 L-2 -12 L-2 0 L-10 0 L-10 -12 L-18 -12 L-18 0 Z', K.body('#9aa3ab')) +
      P('M24 -36 Q40 -40 40 -22 Q40 -6 34 4 L30 4 Q34 -8 32 -20 Q30 -28 24 -30 Z', K.body('#9aa3ab')) + P('M16 -36 Q4 -34 6 -18 Q14 -14 22 -22 Z', '#b9c0c6', 1.2) + '<circle cx="30" cy="-30" r="1.6" fill="#2b2b2b"/></g>';
  }
  function bat(x, y) { return P('M' + x + ' ' + y + ' Q' + (x - 10) + ' ' + (y - 10) + ' ' + (x - 26) + ' ' + (y - 6) + ' Q' + (x - 20) + ' ' + (y + 2) + ' ' + (x - 22) + ' ' + (y + 8) + ' Q' + (x - 12) + ' ' + (y + 2) + ' ' + x + ' ' + (y + 6) + ' Q' + (x + 12) + ' ' + (y + 2) + ' ' + (x + 22) + ' ' + (y + 8) + ' Q' + (x + 20) + ' ' + (y + 2) + ' ' + (x + 26) + ' ' + (y - 6) + ' Q' + (x + 10) + ' ' + (y - 10) + ' ' + x + ' ' + y + ' Z', '#5a4a5a', 1.3) + '<path d="M' + (x - 3) + ' ' + (y - 2) + ' l1 -5 l2 4 l2 -4 l1 5" fill="#5a4a5a" stroke="#2b2b2b" stroke-width="1"/>'; }
  function dog(x, y) { return '<g transform="translate(' + x + ' ' + y + ')">' + P('M-20 0 L-20 -16 Q-20 -24 -10 -24 L10 -24 L14 -34 Q20 -40 26 -34 L30 -28 L24 -24 L18 -20 L18 0 L12 0 L12 -12 L-12 -12 L-12 0 Z', K.body('#b8864a')) + '<path d="M-20 -20 Q-30 -26 -28 -34" fill="none" stroke="#2b2b2b" stroke-width="2.6"/><path d="M14 -34 L12 -42 L18 -36" fill="#8a5a2a" stroke="#2b2b2b" stroke-width="1"/><circle cx="22" cy="-32" r="1.4" fill="#2b2b2b"/></g>'; }
  var p6 = K.svg(paper() +
    '<rect x="' + fx(1) + '" y="196" width="' + (fx(20) - fx(1)).toFixed(1) + '" height="26" fill="#d9d2e9" stroke="#2b2b2b" stroke-width="1.2"/>' +
    '<rect x="' + fx(20).toFixed(1) + '" y="196" width="' + (fx(20000) - fx(20)).toFixed(1) + '" height="26" fill="' + K.grad('l', ['#bfe3a8', '#8fcf6a']) + '" stroke="#2b2b2b" stroke-width="1.2"/>' +
    '<rect x="' + fx(20000).toFixed(1) + '" y="196" width="' + (fx(200000) - fx(20000)).toFixed(1) + '" height="26" fill="#f6d2b0" stroke="#2b2b2b" stroke-width="1.2"/>' +
    T((fx(1) + fx(20)) / 2, 213, 'infrahang', { s: 10.5, w: 700 }) + T((fx(20) + fx(20000)) / 2, 213, 'ezt halljuk', { s: 11, w: 700 }) + T((fx(20000) + fx(200000)) / 2, 213, 'ultrahang', { s: 10.5, w: 700 }) +
    [[1, '1'], [10, '10'], [100, '100'], [1000, '1000'], [10000, '10 000'], [100000, '100 000']].map(function (x) { return '<path d="M' + fx(x[0]).toFixed(1) + ' 222 v6" stroke="#2b2b2b" stroke-width="1.4"/>' + T(+fx(x[0]).toFixed(1), 240, x[1], { s: 10 }); }).join('') + T(380, 240, 'Hz', { s: 10, w: 700 }) +
    /* fajok sávjai */
    '<path d="M' + fx(20) + ' 176 H' + fx(20000) + '" stroke="#2b2b2b" stroke-width="7" stroke-linecap="round"/><path d="M' + fx(20) + ' 176 H' + fx(20000) + '" stroke="#e08a1a" stroke-width="4.6" stroke-linecap="round"/>' +
    '<path d="M' + fx(60) + ' 136 H' + fx(45000) + '" stroke="#2b2b2b" stroke-width="7" stroke-linecap="round"/><path d="M' + fx(60) + ' 136 H' + fx(45000) + '" stroke="#b8864a" stroke-width="4.6" stroke-linecap="round"/>' +
    '<path d="M' + fx(12) + ' 96 H' + fx(10000) + '" stroke="#2b2b2b" stroke-width="7" stroke-linecap="round"/><path d="M' + fx(12) + ' 96 H' + fx(10000) + '" stroke="#9aa3ab" stroke-width="4.6" stroke-linecap="round"/>' +
    '<path d="M' + fx(2000) + ' 56 H' + fx(120000) + '" stroke="#2b2b2b" stroke-width="7" stroke-linecap="round"/><path d="M' + fx(2000) + ' 56 H' + fx(120000) + '" stroke="#6a5a7a" stroke-width="4.6" stroke-linecap="round"/>' +
    K.human(fx(4) - 4, 186, 34, { c: '#e08a1a' }) + dog(fx(10) + 2, 146) + elephant(fx(2) + 10, 106) + bat(fx(400), 52) +
    /* zongora, normál a */
    '<path d="M' + fx(27.5).toFixed(1) + ' 196 V258 M' + fx(4186).toFixed(1) + ' 196 V258 M' + fx(440).toFixed(1) + ' 196 V266" stroke="#c0392b" stroke-width="1.4" stroke-dasharray="3 2"/>' +
    L(+fx(27.5).toFixed(1), 258, 60, 262, 'zongora: 27,5 Hz-től', 'middle') +
    L(+fx(440).toFixed(1), 266, 190, 280, 'normál „a”: 440 Hz', 'middle') +
    L(+fx(4186).toFixed(1), 258, 322, 262, 'zongora: kb. 4186 Hz-ig', 'middle') +
    L(fx(1000), 176, 240, 166, 'ember: 20–20 000 Hz', 'start') +
    L(fx(5000), 136, 300, 120, 'kutya', 'start') +
    L(fx(500), 96, 200, 82, 'elefánt: infrahangot is', 'start') +
    L(fx(60000), 56, 360, 26, 'denevér: ultrahang', 'end'),
    'Hallástartomány: infrahang, a hallható hangok és az ultrahang; az elefánt, az ember, a kutya és a denevér');

  /* ---------- 7. Hegedű ---------- */
  var VS = 0.95, VX = 132, VY = 192;
  function vp(x, y) { return [+(VX + x * VS).toFixed(1), +(VY + y * VS).toFixed(1)]; }
  function LV(x, y, x2, y2, t, a) { var q = vp(x, y); return L(q[0], q[1], x2, y2, t, a); }
  var p7 = K.svg(paper() + K.shadow(120, 272, 60, 6, 0.15) + violin(VX, VY, VS, 0) +
    /* vonó */
    '<path d="M300 284 L384 30" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/><path d="M300 284 L384 30" stroke="#8a4a18" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M308 282 L389 36" stroke="#f2efe6" stroke-width="3"/><path d="M308 282 L389 36" stroke="#c9c2b0" stroke-width=".8"/>' +
    P('M294 274 L308 278 L306 290 L292 286 Z', '#2a1a10', 1.2) + P('M380 28 L390 26 L392 40 L384 42 Z', '#f2efe6', 1.2) +
    LV(0, -186, 60, 24, 'csiga', 'end') +
    LV(-16, -165, 60, 62, 'hangoló-\nkulcsok', 'end') +
    LV(-3, -100, 60, 108, 'fogólap', 'end') +
    LV(-2, -60, 60, 150, '4 húr', 'end') +
    LV(-20, 10, 60, 200, 'f-lyuk', 'end') +
    LV(12, 22, 210, 168, 'láb (híd)', 'start') +
    LV(0, 52, 210, 222, 'húrtartó', 'start') +
    LV(40, -44, 210, 110, 'hangszertest', 'start') +
    LV(0, -130, 210, 60, 'nyak', 'start') +
    L(350, 132, 300, 30, 'vonó (lószőrrel)', 'middle'),
    'A hegedű részei és a vonó');

  /* ---------- 8. Trombita és fuvola ---------- */
  var p8 = K.svg(paper() +
    /* trombita */
    tube('M40 70 L190 70', 6, '#e8c050') +
    tube('M190 70 L250 70 Q290 70 290 92 Q290 112 250 112 L120 112 Q96 112 96 92 Q96 80 110 80 L180 80', 6, '#d4a640') +
    P('M250 64 C300 62 330 46 366 28 L366 112 C330 94 300 78 250 76 Z', brass({ x1: 0, y1: 0, x2: 0, y2: 1 }), 1.6) +
    '<ellipse cx="366" cy="70" rx="10" ry="42" fill="' + K.grad('r', ['#7a5a1a', '#c9962a', '#f2d880']) + '" stroke="#2b2b2b" stroke-width="1.6"/>' +
    [160, 182, 204].map(function (x) { return R(x - 7, 52, 14, 70, brass({ x1: 0, y1: 0, x2: 1, y2: 0 }), ' rx="2"') + R(x - 5, 40, 10, 12, metal({ x1: 0, y1: 0, x2: 1, y2: 0 })) + '<ellipse cx="' + x + '" cy="38" rx="8" ry="3" fill="#f2efe6" stroke="#2b2b2b" stroke-width="1.2"/>'; }).join('') +
    P('M24 64 L40 67 L40 73 L24 76 Q18 70 24 64 Z', K.grad('l', ['#ffffff', '#aab1b9']), 1.3) +
    /* fuvola */
    R(20, 222, 360, 14, metal(), ' rx="5"') + '<path d="M24 225 H376" stroke="#fff" stroke-width="2" opacity=".8"/>' +
    '<path d="M110 222 V236 M150 222 V236" stroke="#5a5a5a" stroke-width="1.4"/>' +
    '<ellipse cx="60" cy="221" rx="9" ry="4" fill="#e3e6ea" stroke="#2b2b2b" stroke-width="1.2"/><ellipse cx="60" cy="220" rx="4" ry="2" fill="#2b2b2b"/>' +
    [176, 200, 224, 252, 276, 300, 326, 350].map(function (x) { return '<circle cx="' + x + '" cy="221" r="6.5" fill="' + K.ball('#d9dde2') + '" stroke="#2b2b2b" stroke-width="1.2"/><circle cx="' + x + '" cy="221" r="2.4" fill="#5a6168"/>'; }).join('') +
    '<path d="M196 214 L332 214" stroke="#5a5a5a" stroke-width="2"/>' +
    arrow(40, 184, 340, 184, '#3d8fd1', 2.4) + T(190, 176, 'a csőben rezgő levegőoszlop szól', { s: 11, c: '#1f5f9e', w: 700 }) +
    L(26, 70, 20, 30, 'fúvóka', 'start') +
    L(182, 40, 196, 18, 'szelepek: hosszabbá vagy\nrövidebbé teszik a csövet', 'start') +
    L(120, 112, 110, 132, 'tekert cső', 'middle') +
    L(366, 40, 380, 136, 'hangtölcsér', 'end') +
    T(200, 206, 'fuvola', { s: 13, w: 700 }) +
    L(60, 220, 64, 262, 'fúvónyílás', 'middle') +
    L(276, 227, 230, 258, 'billentyűk: nyitják\nés zárják a lyukakat', 'middle') +
    L(370, 236, 372, 276, 'fémcső', 'end'),
    'A trombita és a fuvola részei');

  /* ---------- 9. Pergődob ---------- */
  var p9 = K.svg(paper() + K.shadow(170, 250, 100, 8, 0.18) +
    drum(150, 120, 1.25) +
    /* alsó bőr kivágásban: pergőhúr */
    '<rect x="100" y="196" width="100" height="26" rx="4" fill="#f4efe2" stroke="#2b2b2b" stroke-width="1.2" stroke-dasharray="4 2"/>' +
    [200, 204, 208, 212, 216].map(function (y) { return '<path d="M106 ' + y + ' Q150 ' + (y + 2) + ' 194 ' + y + '" fill="none" stroke="#7a7a7a" stroke-width="1"/>'; }).join('') +
    stick(310, 30, 176, 112) + stick(360, 70, 216, 120) +
    '<path d="M170 114 q-6 -8 -14 -6 M180 108 q-4 -12 -16 -14" fill="none" stroke="#c0392b" stroke-width="1.6"/>' +
    L(130, 118, 62, 42, 'dobbőr (membrán):\nezt ütjük meg', 'middle') +
    L(66, 124, 26, 100, 'abroncs', 'middle') +
    L(85, 166, 36, 200, 'feszítő-\ncsavar', 'middle') +
    L(210, 176, 292, 180, 'dobtest: üreges,\nzengeti a hangot', 'start') +
    L(150, 208, 150, 256, 'pergőhúrok az alsó bőrön:\nezektől „sistereg” a hang', 'middle') +
    L(282, 46, 326, 36, 'dobverő', 'start'),
    'A pergődob részei, alul kivágásban a pergőhúrokkal');

  /* ---------- 10. Zongora belseje ---------- */
  var p10 = K.svg(paper() +
    /* vaskeret és szegek */
    R(20, 70, 60, 40, K.grad('l', ['#c9a678', '#8a6a3a']), ' rx="3"') + '<circle cx="50" cy="88" r="5" fill="' + K.ball('#aab1b9') + '" stroke="#2b2b2b" stroke-width="1.2"/>' +
    /* rezonánslap */
    P('M250 120 L392 120 L392 134 L250 134 Z', K.grad('l', ['#f2d9a8', '#d4b078'])) + '<rect x="250" y="120" width="142" height="14" fill="' + K.pat('wood', '#8a6a3a', { op: 0.5 }) + '"/>' +
    P('M326 104 L342 104 L346 120 L322 120 Z', '#a07850', 1.2) +
    /* húr */
    '<path d="M50 88 L334 104 L388 108" stroke="#2b2b2b" stroke-width="3"/><path d="M50 88 L334 104 L388 108" stroke="#d9dde2" stroke-width="1.6"/>' + '<circle cx="388" cy="108" r="3" fill="#2b2b2b"/>' +
    /* tompító */
    '<path d="M150 30 V82" stroke="#5a5a5a" stroke-width="2"/>' + R(136, 72, 28, 10, '#6a5a4a', ' rx="2"') + R(138, 80, 24, 6, '#e8e0d0', ' rx="2"') +
    /* kalapács */
    '<path d="M250 168 L186 168" stroke="#2b2b2b" stroke-width="6" stroke-linecap="round"/><path d="M250 168 L186 168" stroke="#c9a678" stroke-width="3.6" stroke-linecap="round"/>' +
    P('M178 168 L178 128 Q186 118 194 128 L194 168 Z', K.grad('l', ['#e8e0d0', '#b8ae9a'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.4) + R(176, 156, 20, 16, '#8a6a3a', ' rx="2"') +
    '<circle cx="250" cy="168" r="5" fill="#5a5a5a" stroke="#2b2b2b" stroke-width="1.2"/>' +
    arrow(208, 150, 208, 118, '#c0392b', 2.2) +
    /* emelő */
    '<path d="M226 230 L226 172" stroke="#2b2b2b" stroke-width="5"/><path d="M226 230 L226 172" stroke="#a07850" stroke-width="3"/>' +
    /* billentyű */
    P('M20 230 L250 230 L250 244 L20 244 Z', K.grad('l', ['#ffffff', '#e6e2d8'])) + P('M40 220 L110 220 L110 230 L40 230 Z', '#1d1d1d', 1.2) +
    P('M134 244 L146 262 L122 262 Z', '#8a6a3a', 1.2) + R(10, 262, 380, 8, K.grad('l', ['#8a6a3a', '#5a3a1a'])) +
    arrow(30, 196, 30, 226, '#c0392b', 2.2) +
    /* pedál */
    '<path d="M150 30 H330 V270" fill="none" stroke="#5a5a5a" stroke-width="1.6" stroke-dasharray="4 3"/>' + P('M320 270 L360 270 L364 278 L316 278 Z', brass({ x1: 0, y1: 0, x2: 1, y2: 0 }), 1.2) +
    L(70, 240, 60, 272, 'billentyű', 'middle') +
    L(134, 256, 150, 272, 'billenőpont', 'middle') +
    L(186, 132, 120, 150, 'kalapács (filc)', 'end') +
    L(164, 77, 196, 48, 'tompító (filc)', 'start') +
    L(250, 98, 290, 76, 'húr', 'start') +
    L(50, 88, 40, 40, 'hangolószeg', 'start') +
    L(300, 127, 300, 206, 'rezonánslap', 'start') +
    L(334, 112, 370, 70, 'húrláb', 'middle') +
    L(330, 272, 312, 250, 'pedál', 'end'),
    'A zongora szerkezete: billentyű, kalapács, húr, tompító, rezonánslap és pedál');

  /* ---------- 11. Fonográf ---------- */
  var p11 = K.svg(paper() + K.shadow(160, 262, 130, 8, 0.18) +
    R(40, 190, 240, 70, K.grad('l', ['#a06a3a', '#6a3a1a', '#4a2410']), ' rx="4"') + '<rect x="40" y="190" width="240" height="70" fill="' + K.pat('wood', '#2a1408', { op: 0.5 }) + '"/>' +
    '<rect x="52" y="202" width="216" height="46" rx="3" fill="none" stroke="#c9a640" stroke-width="1.5"/>' +
    /* henger */
    R(80, 140, 120, 44, K.grad('l', ['#7a5a3a', '#3a2a1a', '#7a5a3a'])) +
    (function () { var h = ''; for (var x = 86; x < 198; x += 6) h += '<path d="M' + x + ' 140 l2 44" stroke="#9a7a5a" stroke-width=".8"/>'; return h; })() +
    R(70, 156, 10, 10, metal()) + R(200, 156, 40, 10, metal()) + '<path d="M60 186 V160 H70" fill="none" stroke="#2b2b2b" stroke-width="3"/>' +
    /* hajtókar */
    '<path d="M286 210 H310 V236" fill="none" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/><path d="M286 210 H310 V236" fill="none" stroke="#aab1b9" stroke-width="3" stroke-linecap="round"/>' + C(310, 240, 6, '#2a1a10') +
    /* hangfej és tölcsér */
    R(150, 116, 26, 18, metal(), ' rx="3"') + '<path d="M163 134 V142" stroke="#2b2b2b" stroke-width="2"/>' +
    P('M170 118 C210 96 250 70 300 30 L392 78 C330 92 260 110 176 132 Z', K.grad('l', ['#fff0b0', '#e8c050', '#b8862a'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.6) +
    '<ellipse cx="346" cy="54" rx="16" ry="54" fill="' + K.grad('r', ['#5a4010', '#b8862a', '#f2d880']) + '" stroke="#2b2b2b" stroke-width="1.6" transform="rotate(28 346 54)"/>' +
    note(30, 80, 1, '#5a4a3a') + note(64, 58, 0.8, '#5a4a3a') +
    L(140, 162, 78, 258, 'viaszhenger: ebbe\nkarcolódik a hang', 'middle') +
    L(163, 140, 60, 116, 'tű', 'end') +
    L(160, 118, 120, 70, 'membrán', 'end') +
    L(290, 60, 250, 30, 'hangtölcsér', 'end') +
    L(310, 236, 340, 278, 'hajtókar', 'start') +
    L(240, 228, 268, 268, 'rugós szerkezet\na dobozban', 'end'),
    'Egy régi fonográf: tölcsér, membrán, tű és viaszhenger');

  /* ---------- 12. Decibelskála ---------- */
  var DB = [['suttogás', 30, '#8fcf6a'], ['beszélgetés', 60, '#bfd84a'], ['forgalmas utca', 80, '#e8c040'], ['rockkoncert', 110, '#e08a1a'], ['sugárhajtómű közelről', 140, '#c0392b']];
  var p12 = K.svg(paper() + T(200, 20, 'Milyen hangos? (decibel, kb.)', { s: 12.5, w: 700 }) +
    DB.map(function (x, i) {
      var y = 34 + i * 44, w = x[1] * 1.55;
      return T(150, y + 18, x[0], { s: 11.5, a: 'end' }) + '<rect x="156" y="' + (y + 4) + '" width="' + w.toFixed(1) + '" height="22" rx="4" fill="' + K.body(x[2]) + '"' + O + '/>' + T(156 + w - 6, y + 20, x[1] + ' dB', { s: 11, a: 'end', w: 700, c: '#1d1d1d' });
    }).join('') +
    '<path d="M' + (156 + 85 * 1.55) + ' 30 V252" stroke="#c0392b" stroke-width="1.6" stroke-dasharray="4 3"/>' + T(156 + 85 * 1.55 + 4, 270, 'tartósan hallgatva már árthat', { s: 10.5, a: 'middle', c: '#a0281a', w: 700 }),
    'Oszlopdiagram: suttogás, beszélgetés, utca, rockkoncert és sugárhajtómű hangereje decibelben');

  S.addFuzet({
    id: 'hangok-zene',
    order: 15,
    title: 'Hangok és zene',
    icon: '🎻',
    color: '#7a3a6a',
    blurb: 'Mi a hang, hogyan halljuk, és hogyan szólnak a hangszerek – a dobtól a zongoráig.',
    cover: cover,
    links: [
      { href: '#/felfedezo/ful', label: '👂 A fül – modell' },
      { href: '#/zene', label: '🎹 Zene: zongora, ritmus, hallásfejlesztés' },
      { href: '#/zene/hangszerek', label: '🎺 Hangszerismeret – játék' },
      { href: '#/lecke/enek-zene/hang-alapjai', label: '🎵 A hang és a zene alapjai – lecke' },
      { href: '#/lecke/enek-zene/hangszerek', label: '🎻 Hangszerek és együttesek – lecke' },
      { href: '#/lecke/fizika/hullamok-feny', label: '🌊 Hullámok, hang és fény – fizika lecke' },
      { href: '#/lecke/bio-alap/emberi-test-2', label: '👂 Az érzékszervek, a fül – biológia lecke' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Mi a hang?',
        text: [
          'Minden hang **rezgésből** születik. Ha megütöd a dobot, a dobbőr gyorsan ide-oda rezeg. Közben meglöki a mellette lévő **levegőrészecskéket**, azok a szomszédaikat – és így tovább.',
          'A levegőben így **sűrűsödések** és **ritkulások** vonulnak végig, mint amikor egy rugón végigfut a hullám. Amikor ez a hullám eléri a **füledet**, meghallod a dobszót.',
          'A hang tehát nem „repül” a levegőben: a részecskék csak kicsit mozdulnak ide-oda, a **rezgés** az, ami továbbhalad.'
        ],
        art: p1, caption: 'A sűrűsödések és ritkulások hulláma jut el a dobtól a fülig.',
        tudtad: 'Tegyél a torkodra két ujjat, és mondd: „Mmmm…” – érzed a hangszalagjaid rezgését!'
      },
      {
        type: 'abra', title: 'A hanghullám titkai',
        art: p2, caption: 'A hullám sűrűsége a hangmagasságot, a nagysága a hangerőt mutatja.',
        text: [
          'Ha valami **gyorsan** rezeg (másodpercenként sokszor), **magas** hangot hallunk; ha **lassan**, **mély** hangot. A másodpercenkénti rezgések száma a **frekvencia**, mértékegysége a **hertz (Hz)**. Ha a rezgés **nagy kitérésű**, a hang **hangos**, ha kicsi, **halk**.'
        ]
      },
      {
        type: 'kerdes', title: 'Milyen gyorsan terjed a hang?',
        text: [
          'A hang a 20 °C-os **levegőben** kb. **343 métert** tesz meg másodpercenként. Ez gyors – de a fény még sokkal-sokkal gyorsabb!',
          'Ezért látod előbb a **villámot**, és csak utána hallod a **mennydörgést**. Számold meg a másodperceket: **minden 3 másodperc kb. 1 kilométer** távolságot jelent.',
          'A vízben és a szilárd anyagokban a hang még gyorsabban terjed, mert ott a részecskék közelebb vannak egymáshoz, és jobban továbbadják a rezgést.'
        ],
        art: p3, caption: 'Lent: a hang sebessége különböző anyagokban.',
        tudtad: 'Ha egy hosszú fémkorlát egyik végét megkoppintják, a másik végén a korlátra tapasztott füllel két koppanást is hallhatsz: előbb a fémen át érkezőt, aztán a levegőn át jövőt.'
      },
      {
        type: 'abra', title: 'Hogyan épül fel a fül?',
        art: p4, caption: 'Külső fül, középfül és belső fül – a hang útja balról jobbra halad.',
        text: [
          'A **fülkagyló** összegyűjti a hangot, a **hallójárat** a **dobhártyához** vezeti, ami megrezdül. A rezgést a három **hallócsont** (kalapács, üllő, kengyel) adja tovább a folyadékkal telt **csigába**. Onnan a **hallóideg** viszi a jelet az agyba. Az **ívjáratok** a hallásban nem vesznek részt: ezekkel érzékeljük az egyensúlyunkat.'
        ],
        extra: 'A hallócsontok emelőként működnek, és a nagy dobhártyáról a kicsi ovális ablakra „sűrítik” a rezgést. Így a rezgés elég erős lesz ahhoz, hogy a csiga folyadékát is megmozgassa. A fülkürt a garattal köti össze a középfület, és kiegyenlíti a nyomást – ezért pattan a fülünk liftezéskor vagy repülőn.'
      },
      {
        type: 'kerdes', title: 'Hogyan „hall” a csiga?',
        text: [
          'A csiga egy kb. **két és fél fordulatú**, folyadékkal teli, csigaház alakú cső a belső fülben. Benne fut végig egy vékony hártya, az **alaphártya**, rajta parányi **szőrsejtekkel**.',
          'A **magas** hangok a csiga **elején**, a **mély** hangok a **végén** rezegtetik meg legjobban a hártyát. Így az agy abból tudja, milyen magas a hang, hogy **melyik szőrsejtek** jeleznek.',
          'Ezt a magyar **Békésy György** derítette ki, és ezért **1961-ben orvosi Nobel-díjat** kapott.'
        ],
        art: p5, caption: 'Ha a csigát „kitekernénk”, így látszana az alaphártya.',
        tudtad: 'A szőrsejtek nem nőnek újra. Ha a nagyon hangos zaj tönkreteszi őket, az a hallás maradandó romlását okozza – ezért vigyázz a füledre!'
      },
      {
        type: 'kerdes', title: 'Mit hallunk, és mit nem?',
        text: [
          'Egy fiatal ember kb. **20 és 20 000 hertz** között hallja a hangokat. Az ennél mélyebb hang az **infrahang**, a magasabb az **ultrahang**.',
          'Az **elefántok** infrahangon is „beszélgetnek” egymással, messzire. A **denevérek** ultrahangot adnak ki, és a visszaverődő hangból tájékozódnak a sötétben. A **kutyák** is jóval magasabb hangokat hallanak nálunk – ezért működik a kutyasíp.',
          'A korral a magas hangok hallása gyengül: a nagyszülők gyakran már nem hallják azt, amit az unokák igen.'
        ],
        art: p6, caption: 'A skála minden osztásnál tízszeresére nő. A fajok sávjai csak közelítőek.',
        tudtad: 'A zenekarok a hangolásnál általában a 440 Hz-es „a” hangot használják: ezt adja meg az oboa vagy a hangvilla.'
      },
      {
        type: 'kerdes', title: 'Hogyan szól a hegedű?',
        text: [
          'A hegedű **húros hangszer**: a **vonó** lószőre végighúzva rezgésbe hozza a **húrt**. A húr rezgése a **lábon (hídon)** át a **hangszertestbe** jut, és az üreges test **felerősíti** a hangot.',
          'Ha a hegedűs ujjával **lefogja** a húrt, a rezgő rész **rövidebb** lesz, és a hang **magasabb**. A vékonyabb és feszesebbre hangolt húr is magasabban szól.',
          'A **gordonka** (cselló) és a **nagybőgő** ugyanígy működik, csak nagyobbak, ezért mélyebben szólnak.'
        ],
        art: p7, caption: 'A hegedűnek 4 húrja van; a vonó szőrére gyantát kennek, hogy jobban „fogjon”.',
        tudtad: 'A legjobb hegedűket Itáliában, Cremona városában készítették a 17–18. században; egy-egy Stradivari-hegedű ma is felbecsülhetetlen értékű.'
      },
      {
        type: 'kerdes', title: 'Hogyan szólnak a fúvós hangszerek?',
        text: [
          'A fúvós hangszerekben a **csőben lévő levegő** rezeg. A **trombitánál** a zenész ajka rezeg a fúvókán, a **fuvolánál** a levegősugár egy él mentén „hasad ketté”, és ez rezgeti meg a cső levegőjét.',
          'Minél **hosszabb** a rezgő levegőoszlop, annál **mélyebb** a hang. A trombita **szelepei** hosszabb vagy rövidebb csőszakaszt kapcsolnak be, a fuvola **billentyűi** pedig lyukakat nyitnak és zárnak.'
        ],
        art: p8, caption: 'Fent a trombita, lent a fuvola – mindkettőben a cső levegője szól.',
        tudtad: 'A fuvola a fafúvós hangszerek családjába tartozik, pedig ma többnyire fémből készül: a hangképzés módja dönti el a családot, nem az anyaga.'
      },
      {
        type: 'kerdes', title: 'Hogyan szól a dob?',
        text: [
          'A dob **ütős hangszer**. A kifeszített **dobbőrt** (membránt) megütjük, és az rezegni kezd. Minél **feszesebb** a bőr, annál **magasabb** a hangja – ezt a **feszítőcsavarokkal** lehet állítani.',
          'A **pergődob** alsó bőrén **pergőhúrok** fekszenek. Amikor a bőr rezeg, a húrok gyorsan nekiverődnek, és jellegzetes, sistergő hangot adnak.',
          'Az **üstdob** (timpani) bőrének feszességét pedállal is lehet változtatni, így különböző magasságú hangokat ad.'
        ],
        art: p9, caption: 'A pergődob: fent a megütött bőr, lent a pergőhúrok.',
        tudtad: 'A dob az egyik legősibb hangszer: már a kőkorban is ütögettek kifeszített bőrt és üreges fatörzseket.'
      },
      {
        type: 'abra', title: 'Mi van a zongorában?',
        art: p10, caption: 'Egy zongorabillentyű útja: lenyomod, a kalapács felcsap, és megüti a húrt.',
        text: [
          'Amikor lenyomod a **billentyűt**, a másik vége felemelkedik, és felcsapja a filccel bevont **kalapácsot**, ami megüti a **húrt**. Ugyanekkor a **tompító** felemelkedik, hogy a húr szabadon rezeghessen. A rezgést a nagy **rezonánslap** erősíti fel. Ha elengeded a billentyűt, a tompító visszaesik, és elhallgat a hang.'
        ],
        tudtad: 'Egy hangversenyzongorában több mint 200 húr van, mert a legtöbb hanghoz 2-3 húr tartozik. Liszt Ferenc, a 19. század egyik legnagyobb zongoraművésze, ilyen hangszereken játszott.'
      },
      {
        type: 'kerdes', title: 'Mit gyűjtött Bartók és Kodály?',
        text: [
          '**Bartók Béla** (1881–1945) és **Kodály Zoltán** (1882–1967) a 20. század elején faluról falura járt, és **népdalokat** gyűjtött. Egy **fonográffal** rögzítették az énekeket: a hang rezgése egy tűt mozgatott, ami barázdát karcolt a forgó **viaszhengerbe**.',
          'Több ezer dalt gyűjtöttek össze, és ezekre építették saját műveiket is.',
          'Kodály úgy gondolta, hogy **mindenki** megtanulhat zenét olvasni és énekelni. Az ő elvein alapuló zenetanítás, a **Kodály-módszer** ma a világ sok országában ismert.'
        ],
        art: p11, caption: 'Felvételkor a hang a tölcsérbe ment, a membrán és a tű rezgése barázdát karcolt a viaszba.',
        tudtad: 'A régi viaszhengerek törékenyek, ezért a felvételeket ma már digitalizálják, hogy megmaradjanak az utókornak.'
      },
      {
        type: 'tudtad', title: 'Hangos érdekességek',
        art: p12, caption: 'A decibelskálán minden +10 dB tízszer nagyobb hangteljesítményt jelent.',
        items: [
          { t: 'Az **űrben nincs hang**: nincs levegő, ami továbbadná a rezgést. Az űrhajósok rádión beszélgetnek.', icon: '🚀' },
          { t: 'A **kengyel** a test legkisebb csontja: kb. **3 mm** hosszú – kisebb, mint egy rizsszem.', icon: '🦴' },
          { t: 'A **bálnák** mély hangja a vízben nagyon messzire, akár több száz kilométerre is eljuthat.', icon: '🐋' },
          { t: 'A hangos zene – főleg **fülhallgatóval**, hosszan – maradandóan ronthatja a hallást. Tarts szünetet, és ne tekerd csúcsra!', icon: '🎧' }
        ]
      }
    ],
    quiz: [
      { q: 'Körülbelül milyen gyorsan terjed a hang 20 °C-os levegőben?', options: ['34 m/s', '343 m/s', '3430 m/s', '300 000 km/s'], answer: 1, explain: 'Kb. 343 m/s – ezért 3 másodperc alatt kb. 1 km-t tesz meg.' },
      { q: 'Melyik a test legkisebb csontja, amely a középfülben található?', options: ['A kalapács', 'Az üllő', 'A kengyel', 'A csiga'], answer: 2, explain: 'A kengyel kb. 3 mm hosszú. (A csiga nem csont, hanem a belső fül hallószerve.)' },
      { q: 'Mi a felfedezése miatt kapott Békésy György 1961-ben Nobel-díjat?', options: ['A csiga működéséért', 'A telefon feltalálásáért', 'A hangszóró feltalálásáért', 'A fonográf feltalálásáért'], answer: 0, explain: 'Kiderítette, hogyan rezeg az alaphártya a belső fül csigájában.' },
      { q: 'Ha a hegedűs az ujjával lefogja a húrt, és így rövidebb részen rezeg, milyen lesz a hang?', options: ['Magasabb', 'Mélyebb', 'Ugyanolyan magas, csak halkabb', 'Semmi nem változik'], answer: 0, explain: 'Rövidebb rezgő húr gyorsabban rezeg, így magasabb hangot ad.' },
      { q: 'Mit gyűjtött Bartók Béla és Kodály Zoltán fonográffal a falvakban?', options: ['Népdalokat', 'Madárhangokat', 'Harangszót', 'Gyári zajokat'], answer: 0, explain: 'Több ezer népdalt rögzítettek viaszhengerre.' }
    ],
    stickers: {
      read: { name: 'Hegedű', svg: '<g transform="rotate(-30 50 50)"><path d="M50 30 C58 30 66 32 66 40 C66 46 60 48 60 52 C60 56 68 58 68 68 C68 78 58 82 50 82 C42 82 32 78 32 68 C32 58 40 56 40 52 C40 48 34 46 34 40 C34 32 42 30 50 30 Z" fill="#c8722a" stroke="#2b2b2b" stroke-width="2"/><rect x="47" y="8" width="6" height="34" fill="#2a2a2a" stroke="#2b2b2b" stroke-width="1.5"/><circle cx="50" cy="8" r="4" fill="#8a4a18" stroke="#2b2b2b" stroke-width="1.5"/><path d="M42 56 l16 0" stroke="#f2d9a8" stroke-width="3"/><path d="M48 12 L48 74 M52 12 L52 74" stroke="#eee" stroke-width=".8"/></g><path d="M20 84 L86 22" stroke="#8a4a18" stroke-width="3" stroke-linecap="round"/>' },
      quiz: { name: 'Hangjegy', svg: '<g><ellipse cx="34" cy="72" rx="13" ry="9" transform="rotate(-20 34 72)" fill="#7a3a6a" stroke="#2b2b2b" stroke-width="2"/><ellipse cx="72" cy="62" rx="13" ry="9" transform="rotate(-20 72 62)" fill="#7a3a6a" stroke="#2b2b2b" stroke-width="2"/><path d="M45 68 V22 L83 12 V58" fill="none" stroke="#2b2b2b" stroke-width="4" stroke-linejoin="round"/><path d="M45 22 L83 12 L83 22 L45 32 Z" fill="#2b2b2b"/></g>' }
    }
  });
})();
