/* Képes füzet: Az emberi test. Formátum: js/kepesfuzet.js.
 * A számadatok kerekített, tankönyvi értékek (felnőtt ember): 206 csont, nyugalmi pulzus 60–100/perc, kb. 5 liter vér,
 * több mint 600 izom, kb. 86 milliárd idegsejt az agyban, 20 tejfog és 32 maradó fog. */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, t = K.t, lab = K.lab, mix = K.mix;
  var INK = '#2b2b2b', RED = '#d9534f', BLUE = '#4a7cc9', BONE = '#f4ead2', SKIN = '#f2c9a5';
  function head(x, y, dx, dy, c) { /* nyílhegy az (x,y) pontban, (dx,dy) irányba */
    var l = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / l, uy = dy / l, px = -uy, py = ux;
    return '<polygon points="' + x + ',' + y + ' ' + (x - ux * 10 + px * 5).toFixed(1) + ',' + (y - uy * 10 + py * 5).toFixed(1) + ' ' + (x - ux * 10 - px * 5).toFixed(1) + ',' + (y - uy * 10 - py * 5).toFixed(1) + '" fill="' + c + '" stroke="' + INK + '" stroke-width=".8"/>';
  }
  function paper(c) { return '<rect width="400" height="300" fill="' + (c || '#fdf8ec') + '"/>'; }
  function P(d, fill, w, extra) { return '<path d="' + d + '" fill="' + fill + '" stroke="' + INK + '" stroke-width="' + (w || 1.8) + '" stroke-linejoin="round"' + (extra || '') + '/>'; }
  /* csont: két végén megvastagodó hosszú csont (x1,y1)→(x2,y2), w vastagság */
  function lbone(x1, y1, x2, y2, w) {
    var dx = x2 - x1, dy = y2 - y1, l = Math.sqrt(dx * dx + dy * dy), ux = dx / l, uy = dy / l, px = -uy * w / 2, py = ux * w / 2, k = w * 0.9;
    function pt(x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); }
    var a1 = [x1 + ux * k, y1 + uy * k], a2 = [x2 - ux * k, y2 - uy * k];
    var d = 'M' + pt(a1[0] + px, a1[1] + py) + ' L' + pt(a2[0] + px, a2[1] + py) +
      ' C' + pt(a2[0] + px * 2.2, a2[1] + py * 2.2) + ' ' + pt(x2 + px * 2.2 + ux * k * 0.6, y2 + py * 2.2 + uy * k * 0.6) + ' ' + pt(x2 + ux * k * 0.4, y2 + uy * k * 0.4) +
      ' C' + pt(x2 - px * 2.2 + ux * k * 0.6, y2 - py * 2.2 + uy * k * 0.6) + ' ' + pt(a2[0] - px * 2.2, a2[1] - py * 2.2) + ' ' + pt(a2[0] - px, a2[1] - py) +
      ' L' + pt(a1[0] - px, a1[1] - py) +
      ' C' + pt(a1[0] - px * 2.2, a1[1] - py * 2.2) + ' ' + pt(x1 - px * 2.2 - ux * k * 0.6, y1 - py * 2.2 - uy * k * 0.6) + ' ' + pt(x1 - ux * k * 0.4, y1 - uy * k * 0.4) +
      ' C' + pt(x1 + px * 2.2 - ux * k * 0.6, y1 + py * 2.2 - uy * k * 0.6) + ' ' + pt(a1[0] + px * 2.2, a1[1] + py * 2.2) + ' ' + pt(a1[0] + px, a1[1] + py) + ' Z';
    return P(d, K.grad('l', ['#fffaf0', BONE, '#d9c79a'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.4);
  }
  var BG = function () { return K.grad('l', ['#fffaf0', BONE, '#dccb9e'], { x1: 0, y1: 0, x2: 1, y2: 1 }); };

  /* csontváz elölnézetben */
  function side(sg) { /* sg = 1: a rajz jobb fele, -1: bal fele */
    function X(x) { return 200 + sg * x; }
    return P('M' + X(4) + ' 70 C' + X(16) + ' 66 ' + X(30) + ' 68 ' + X(40) + ' 72 L' + X(40) + ' 76 C' + X(28) + ' 73 ' + X(16) + ' 73 ' + X(4) + ' 76 Z', BG(), 1.3) +
      P('M' + X(34) + ' 70 C' + X(44) + ' 66 ' + X(50) + ' 72 ' + X(48) + ' 82 L' + X(38) + ' 80 Z', BG(), 1.2) +
      lbone(X(42), 80, X(50), 134, 7.5) + lbone(X(48), 140, X(55), 186, 3.4) + lbone(X(53), 139, X(48), 186, 2.6) +
      P('M' + X(46) + ' 188 L' + X(58) + ' 186 L' + X(60) + ' 198 L' + X(46) + ' 199 Z', BG(), 1.2) +
      [0, 1, 2, 3, 4].map(function (k) { var x = 46 + k * 3.2 - (k === 0 ? 2 : 0); return '<path d="M' + X(x) + ' 199 L' + X(x + (k === 0 ? -4 : 0.6 * (k - 1))) + ' ' + (k === 0 ? 207 : 212 + (k === 2 ? 2 : 0)) + '" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/><path d="M' + X(x) + ' 199 L' + X(x + (k === 0 ? -4 : 0.6 * (k - 1))) + ' ' + (k === 0 ? 207 : 212 + (k === 2 ? 2 : 0)) + '" stroke="' + BONE + '" stroke-width="1.6" stroke-linecap="round"/>'; }).join('') +
      lbone(X(24), 178, X(18), 232, 9) + '<ellipse cx="' + X(18) + '" cy="236" rx="4.5" ry="4" fill="' + BONE + '" stroke="' + INK + '" stroke-width="1.3"/>' +
      lbone(X(16), 241, X(17), 280, 5) + lbone(X(25), 242, X(24), 279, 2.2) +
      P('M' + X(12) + ' 281 L' + X(26) + ' 280 L' + X(40) + ' 287 L' + X(38) + ' 291 L' + X(12) + ' 290 Z', BG(), 1.3);
  }
  var ribs = function () { /* bordák: a szegycsonttól kifelé és lefelé ívelnek */
    var h = '';
    for (var i = 0; i < 10; i++) {
      var y = 84 + i * 6.4, w = 17 + Math.min(i, 5) * 3.2 - (i > 6 ? (i - 6) * 2.5 : 0);
      [-1, 1].forEach(function (sg) {
        var d = 'M' + (200 + sg * 5) + ' ' + (y + (i > 6 ? (i - 6) * 3 : 0)) + ' C' + (200 + sg * (w * 0.6)) + ' ' + (y + 2) + ' ' + (200 + sg * (w + 4)) + ' ' + (y - 4) + ' ' + (200 + sg * (w + 3)) + ' ' + (y + 8) +
          ' C' + (200 + sg * (w + 2)) + ' ' + (y + 12) + ' ' + (200 + sg * (w - 1)) + ' ' + (y + 12) + ' ' + (200 + sg * (w - 3)) + ' ' + (y + 10);
        h += '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="3.6" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + BONE + '" stroke-width="1.7" stroke-linecap="round"/>';
      });
    }
    return h;
  };
  var skeleton = K.svg(paper() + '<ellipse cx="200" cy="296" rx="60" ry="5" fill="#000" opacity=".1"/>' +
    /* gerinc */
    (function () { var h = ''; for (var y = 62; y < 168; y += 6.4) h += '<rect x="' + (196 - (y > 120 ? 2 : 0)) + '" y="' + y + '" width="' + (8 + (y > 120 ? 4 : 0)) + '" height="5" rx="1.6" fill="' + BONE + '" stroke="' + INK + '" stroke-width="1.1"/>'; return h; })() +
    ribs() +
    P('M196 80 L204 80 L203 124 L200 130 L197 124 Z', BG(), 1.2) +
    side(1) + side(-1) +
    /* medence */
    [-1, 1].map(function (sg) { function X(x) { return 200 + sg * x; } return P('M' + X(4) + ' 162 C' + X(12) + ' 150 ' + X(30) + ' 146 ' + X(36) + ' 154 C' + X(40) + ' 164 ' + X(36) + ' 174 ' + X(28) + ' 180 C' + X(24) + ' 184 ' + X(22) + ' 190 ' + X(18) + ' 196 L' + X(3) + ' 198 L' + X(3) + ' 188 C' + X(8) + ' 184 ' + X(8) + ' 174 ' + X(4) + ' 168 Z', BG(), 1.6) + '<ellipse cx="' + X(15) + '" cy="186" rx="4.5" ry="5.5" fill="#fdf8ec" stroke="' + INK + '" stroke-width="1"/>'; }).join('') +
    P('M193 156 L207 156 L204 182 L200 186 L196 182 Z', BG(), 1.2) +
    /* koponya */
    P('M200 12 C182 12 176 26 177 40 C178 50 182 56 186 60 L188 66 L212 66 L214 60 C218 56 222 50 223 40 C224 26 218 12 200 12 Z', K.ball(BONE, { k: 0.3 }), 2) +
    '<path d="M183 34 C186 28 196 30 196 36 C196 42 186 44 183 38 Z M217 34 C214 28 204 30 204 36 C204 42 214 44 217 38 Z" fill="#5a4a3a" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M200 42 L196 50 L204 50 Z" fill="#5a4a3a"/><path d="M190 58 h20 M193 55 v6 M197 55 v6 M201 55 v6 M205 55 v6 M209 55 v5" stroke="' + INK + '" stroke-width="1"/>' +
    lab(188, 20, 120, 22, 'koponya', 'end') + lab(222, 72, 300, 52, 'kulcscsont', 'start') + lab(226, 100, 300, 92, 'bordák', 'start') +
    lab(200, 140, 120, 140, 'gerincoszlop', 'end') + lab(246, 108, 300, 128, 'felkarcsont', 'start') + lab(224, 166, 300, 166, 'medence', 'start') +
    lab(219, 205, 300, 204, 'combcsont\n(a leghosszabb)', 'start') + lab(184, 262, 120, 256, 'sípcsont', 'end') + lab(148, 164, 110, 186, 'alkar\n(2 csont)', 'end') +
    lab(253, 205, 300, 244, 'kéz: 27 csont', 'start'),
    'A felnőtt csontváz elölnézetben, felcímkézve: koponya, kulcscsont, bordák, gerinc, felkarcsont, medence, combcsont, sípcsont');

  /* szív metszete (szemből: a szív jobb fele a rajz bal oldalán) */
  var VB = K.grad('l', ['#8fb0e6', '#4a7cc9']), VR = K.grad('l', ['#f08a7e', '#c0392b']);
  var heart = K.svg(paper() +
    /* nagy erek */
    P('M138 30 L162 30 L162 96 L138 100 Z', VB, 1.8) + P('M144 196 L162 190 L160 220 L142 222 Z', VB, 1.4) +
    P('M206 96 C200 60 210 40 236 32 C268 22 304 34 316 62 L318 100 L298 100 L296 66 C288 50 262 46 246 54 C232 60 228 76 230 96 Z', VR, 1.8) +
    P('M244 40 l-4 -14 h12 l2 12 Z M266 34 l2 -14 h12 l-4 15 Z', VR, 1.3) +
    P('M176 98 C172 74 160 58 130 52 L108 50 L106 64 L128 68 C150 72 160 82 162 100 Z', VB, 1.8) +
    /* külső fal (szívizom) */
    P('M150 96 C118 104 102 140 112 182 C124 226 168 262 214 280 C258 252 300 214 302 164 C304 126 286 100 256 94 C236 90 214 92 200 98 C186 92 168 92 150 96 Z', K.grad('l', ['#e9a39a', '#b8544a'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 2.4) +
    '<path d="M196 100 C200 150 206 210 214 270" fill="none" stroke="' + INK + '" stroke-width="1.2" opacity=".5"/>' +
    /* üregek */
    P('M150 108 C128 114 124 136 132 148 L192 150 C194 130 190 112 174 106 Z', K.grad('l', ['#b7cdf0', '#86a8e0']), 1.6) +
    P('M226 108 C244 104 274 108 284 124 C290 136 286 146 276 150 L214 152 C210 132 212 114 226 108 Z', K.grad('l', ['#f6b3aa', '#e5766b']), 1.6) +
    P('M134 162 L190 162 C192 196 198 224 204 252 C176 238 150 214 140 192 C134 180 132 170 134 162 Z', K.grad('l', ['#9fbbe8', '#5d88cf']), 1.6) +
    P('M218 164 L276 164 C280 190 268 220 220 256 C218 226 216 196 218 164 Z', K.grad('l', ['#ef8e83', '#c9453a']), 1.6) +
    /* billentyűk */
    '<path d="M138 152 l14 10 l14 -10 M168 152 l12 10 l10 -10 M220 154 l14 10 l12 -10 M250 154 l14 10 l12 -10" fill="#fff8e8" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M110 72 l-8 10 M130 62 h-26" stroke="#fff" stroke-width="1" opacity=".6"/>' +
    lab(150, 40, 90, 30, 'gyűjtőér\n(a testből)', 'end') + lab(118, 58, 80, 80, 'tüdőverőér\n(a tüdőbe)', 'end') + lab(306, 50, 346, 22, 'aorta (főverőér)', 'end') +
    lab(146, 126, 72, 120, 'jobb pitvar', 'end') + lab(156, 200, 76, 210, 'jobb kamra', 'end') + lab(262, 124, 330, 112, 'bal pitvar', 'start') +
    lab(244, 200, 310, 214, 'bal kamra\n(a legerősebb)', 'start') + lab(264, 160, 330, 160, 'billentyű\n(szelep)', 'start') +
    t(200, 292, 'Szemből nézzük: a szív JOBB fele a rajz bal oldalán van.', { s: 11 }),
    'A szív metszete: két pitvar, két kamra, billentyűk, aorta, tüdőverőér, gyűjtőér');

  function lungShape(sg, x0, y0, s) { /* egy tüdőfél, sg = -1 bal oldali rajz (jobb tüdő) */
    s = s || 1;
    function X(x) { return (x0 + sg * x * s).toFixed(1); } function Y(y) { return (y0 + y * s).toFixed(1); }
    return 'M' + X(8) + ' ' + Y(0) + ' C' + X(40) + ' ' + Y(-6) + ' ' + X(84) + ' ' + Y(30) + ' ' + X(92) + ' ' + Y(90) + ' C' + X(98) + ' ' + Y(130) + ' ' + X(88) + ' ' + Y(144) + ' ' + X(64) + ' ' + Y(140) +
      ' C' + X(40) + ' ' + Y(136) + ' ' + X(20) + ' ' + Y(128) + ' ' + X(10) + ' ' + Y(118) + (sg > 0 ? ' C' + X(24) + ' ' + Y(100) + ' ' + X(24) + ' ' + Y(80) + ' ' + X(12) + ' ' + Y(70) : '') + ' C' + X(2) + ' ' + Y(50) + ' ' + X(0) + ' ' + Y(20) + ' ' + X(8) + ' ' + Y(0) + ' Z';
  }
  function bronchi(x, y, ang, len, w, n) {
    if (n === 0 || len < 4) return '';
    var x2 = x + Math.sin(ang) * len, y2 = y + Math.cos(ang) * len;
    return '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" stroke="#9c4a5e" stroke-width="' + w.toFixed(1) + '" stroke-linecap="round"/>' +
      bronchi(x2, y2, ang - 0.5, len * 0.72, w * 0.7, n - 1) + bronchi(x2, y2, ang + 0.45, len * 0.68, w * 0.7, n - 1);
  }
  var LG = function () { return K.grad('r', ['#fbd3dc', '#f4a7b8', '#d97a92'], { cx: 0.4, cy: 0.35, r: 0.8 }); };
  var circulation = K.svg(paper() +
    P(lungShape(-1, 172, 34, 0.62), LG(), 1.8) + P(lungShape(1, 228, 34, 0.62), LG(), 1.8) +
    t(200, 22, 'TÜDŐ', { s: 13, w: 700 }) +
    P('M200 170 C176 152 150 142 150 124 C150 110 170 104 186 112 L200 120 L214 112 C230 104 250 110 250 124 C250 142 224 152 200 170 Z', K.grad('l', ['#efa69c', '#c25a50'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 2) +
    '<line x1="200" y1="120" x2="200" y2="166" stroke="' + INK + '" stroke-width="1.5"/>' + t(200, 144, 'SZÍV', { s: 11, w: 700 }) +
    '<rect x="110" y="228" width="180" height="50" rx="12" fill="' + K.grad('l', ['#f7e1c6', '#e9c79e']) + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M122 252 c6 -8 14 -8 18 0 c-4 6 -12 8 -18 0 Z M262 244 c8 -4 16 0 16 8 c0 8 -10 10 -16 4 Z" fill="#e3a38c" stroke="' + INK + '" stroke-width="1"/>' +
    t(200, 250, 'A TEST', { s: 13, w: 700 }) + t(200, 266, 'izmok, agy, szervek', { s: 11 }) +
    '<path d="M168 120 C120 120 110 110 120 98" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><path d="M168 120 C120 120 110 110 120 98" fill="none" stroke="' + BLUE + '" stroke-width="5"/>' + head(122, 94, 1, -2, BLUE) +
    '<path d="M300 76 C330 92 326 128 256 132" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><path d="M300 76 C330 92 326 128 256 132" fill="none" stroke="' + RED + '" stroke-width="5"/>' + head(250, 132, -1, 0, RED) +
    '<path d="M232 150 C300 160 320 200 292 232" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><path d="M232 150 C300 160 320 200 292 232" fill="none" stroke="' + RED + '" stroke-width="5"/>' + head(288, 240, -1, 2, RED) +
    '<path d="M110 240 C70 210 90 160 160 151" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/><path d="M110 240 C70 210 90 160 160 151" fill="none" stroke="' + BLUE + '" stroke-width="5"/>' + head(168, 150, 2, -.2, BLUE) +
    '<rect x="300" y="236" width="94" height="56" rx="8" fill="#fff" stroke="' + INK + '"/><line x1="308" y1="252" x2="330" y2="252" stroke="' + RED + '" stroke-width="5"/>' + t(334, 256, 'sok oxigén', { s: 10.5, a: 'start' }) +
    '<line x1="308" y1="276" x2="330" y2="276" stroke="' + BLUE + '" stroke-width="5"/>' + t(334, 280, 'kevés oxigén', { s: 10.5, a: 'start' }) +
    t(200, 92, 'kis vérkör', { s: 11.5, w: 700 }) + t(340, 176, 'nagy vérkör', { s: 11.5, w: 700 }),
    'A vérkeringés vázlata: a szív a tüdőbe és a testbe pumpálja a vért; piros: sok oxigén, kék: kevés oxigén');

  var lungs = K.svg(paper() +
    /* rekeszizom */
    P('M84 254 C120 214 170 212 200 226 C230 212 280 214 316 254 L316 262 C280 228 232 226 200 238 C168 226 120 228 84 262 Z', K.grad('l', ['#e2a06a', '#b8723e']), 1.6) +
    '<path d="M100 248 C130 226 170 224 196 234 M204 234 C230 224 270 226 300 248" fill="none" stroke="#8a4e24" stroke-width=".8" stroke-dasharray="2 3"/>' +
    P(lungShape(-1, 190, 92, 1), LG(), 2.2) + P(lungShape(1, 210, 92, 1), LG(), 2.2) +
    '<path d="M110 150 C140 146 166 150 184 146 M106 196 C130 176 160 170 186 168 M290 178 C266 168 238 160 214 156" fill="none" stroke="#b5607a" stroke-width="1.4"/>' +
    /* légcső porcgyűrűkkel */
    P('M192 16 L208 16 L208 96 L192 96 Z', K.grad('l', ['#f3e3d0', '#d8bfa4'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.8) +
    [24, 33, 42, 51, 60, 69, 78, 87].map(function (y) { return '<path d="M193 ' + y + ' Q200 ' + (y + 3) + ' 207 ' + y + '" fill="none" stroke="#a98a6a" stroke-width="2.2"/>'; }).join('') +
    '<g opacity=".95">' + bronchi(197, 96, -0.75, 26, 6, 5) + bronchi(203, 96, 0.75, 24, 6, 5) + '</g>' +
    '<circle cx="345" cy="70" r="40" fill="#fff" stroke="' + INK + '" stroke-width="1.5"/><path d="M262 172 L310 92" stroke="' + INK + '" stroke-dasharray="3 3"/><circle cx="262" cy="172" r="6" fill="none" stroke="' + INK + '" stroke-dasharray="2 2"/>' +
    '<path d="M345 32 L345 58" stroke="#9c4a5e" stroke-width="4" stroke-linecap="round"/>' +
    [[333, 70], [345, 66], [357, 70], [339, 82], [351, 82], [345, 94], [329, 86], [361, 86]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7.5" fill="' + K.ball('#f4a7b8', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="1.1"/>'; }).join('') +
    '<path d="M324 64 C334 60 340 76 352 74 C362 72 362 90 370 92 M326 92 C336 96 344 86 352 92" fill="none" stroke="' + RED + '" stroke-width="1.4"/><path d="M330 78 C340 72 346 98 360 96" fill="none" stroke="' + BLUE + '" stroke-width="1.4"/>' +
    lab(192, 40, 120, 36, 'légcső\n(porcgyűrűkkel)', 'end') + lab(166, 124, 70, 120, 'hörgők', 'end') + lab(116, 200, 60, 200, 'tüdő', 'end') +
    lab(200, 232, 200, 272, 'rekeszizom – ez húzza le a tüdőt belégzéskor', 'middle') + t(345, 126, 'léghólyagocskák', { s: 11.5, w: 700 }),
    'A légzőszervek: légcső, hörgők, két tüdő, rekeszizom; nagyítva a léghólyagocskák');

  var digest = K.svg(paper() +
    P('M150 20 C150 4 250 4 250 20 L250 60 C300 70 320 100 320 140 L320 290 L80 290 L80 140 C80 100 100 70 150 60 Z', K.grad('l', ['#fbeedf', '#efd2b4'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6) +
    '<path d="M200 22 C200 40 200 70 206 110" fill="none" stroke="' + INK + '" stroke-width="10" stroke-linecap="round"/><path d="M200 22 C200 40 200 70 206 110" fill="none" stroke="#d0727a" stroke-width="7" stroke-linecap="round"/>' +
    /* vastagbél keret */
    '<path d="M124 272 L122 190 C122 176 134 170 148 170 L256 170 C272 170 282 178 282 194 L282 262 C282 272 272 276 262 272" fill="none" stroke="' + INK + '" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M124 272 L122 190 C122 176 134 170 148 170 L256 170 C272 170 282 178 282 194 L282 262 C282 272 272 276 262 272" fill="none" stroke="#d9a06a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M124 270 L122 190 C122 176 134 170 148 170 L256 170 C272 170 282 178 282 194 L282 262" fill="none" stroke="#a8703e" stroke-width="13" stroke-dasharray="1.5 9"/>' +
    /* vékonybél kanyarulatai */
    P('M148 186 L258 186 C266 186 268 192 268 200 L268 250 C268 258 262 262 254 262 L148 262 C140 262 136 256 136 248 L136 198 C136 190 140 186 148 186 Z', '#f2c6b6', 1.2) +
    [196, 212, 228, 244].map(function (y, i) { return '<path d="M' + (i % 2 ? 254 : 150) + ' ' + y + ' C' + (i % 2 ? 230 : 170) + ' ' + (y - 8) + ' 190 ' + (y + 10) + ' 200 ' + y + ' S' + (i % 2 ? 160 : 240) + ' ' + (y - 6) + ' ' + (i % 2 ? 150 : 254) + ' ' + (y + 4) + '" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><path d="M' + (i % 2 ? 254 : 150) + ' ' + y + ' C' + (i % 2 ? 230 : 170) + ' ' + (y - 8) + ' 190 ' + (y + 10) + ' 200 ' + y + ' S' + (i % 2 ? 160 : 240) + ' ' + (y - 6) + ' ' + (i % 2 ? 150 : 254) + ' ' + (y + 4) + '" fill="none" stroke="#eba497" stroke-width="6.5" stroke-linecap="round"/>'; }).join('') +
    /* máj (a test jobb oldalán = rajz bal fele) és gyomor */
    P('M96 120 C110 98 170 98 204 112 C212 116 210 126 200 132 C180 146 150 160 120 160 C100 160 90 140 96 120 Z', K.grad('l', ['#a8584a', '#6e2e24'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 2) +
    '<path d="M120 112 C140 108 170 110 190 116" fill="none" stroke="#fff" stroke-width="2" opacity=".35"/><ellipse cx="160" cy="156" rx="8" ry="6" fill="#7aa64a" stroke="' + INK + '" stroke-width="1.2"/>' +
    P('M206 108 C232 98 268 104 276 128 C284 156 258 176 230 172 C214 170 206 164 204 156 C220 156 240 150 240 136 C240 124 222 120 206 122 Z', K.grad('l', ['#f3a596', '#d0645a'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 2) +
    '<path d="M222 130 C236 136 250 140 262 138 M230 152 C244 156 258 152 266 144" fill="none" stroke="#a84a44" stroke-width="1" opacity=".7"/>' +
    lab(200, 50, 120, 44, 'nyelőcső', 'end') + lab(130, 128, 60, 112, 'máj', 'end') + lab(262, 124, 340, 104, 'gyomor', 'start') +
    lab(214, 228, 318, 230, 'vékonybél\n(több méter!)', 'start') + lab(122, 232, 60, 240, 'vastagbél', 'end') + t(200, 16, 'száj ↓', { s: 11 }),
    'Az emésztőrendszer: nyelőcső, gyomor, máj, vékonybél, vastagbél');

  /* agy oldalnézetben: lebenyek áttetsző színnel, tekervények */
  var BR = 'M70 150 C60 80 130 40 210 44 C290 46 340 90 336 150 C334 180 310 196 280 196 L120 196 C90 196 74 176 70 150 Z';
  var brain = K.svg(paper() +
    '<defs><clipPath id="kf-et-agy"><path d="' + BR + '"/></clipPath></defs>' +
    '<path d="M250 200 C260 236 300 244 320 226 C340 210 330 190 300 192 Z" fill="' + K.grad('l', ['#e8d49c', '#bfa25e']) + '" stroke="' + INK + '" stroke-width="2"/>' +
    [204, 212, 220, 228].map(function (y, i) { return '<path d="M' + (262 + i * 3) + ' ' + y + ' C280 ' + (y + 6) + ' 306 ' + (y + 4) + ' ' + (324 - i * 3) + ' ' + (y - 6) + '" fill="none" stroke="#8a7440" stroke-width="1"/>'; }).join('') +
    '<path d="M228 194 C232 226 234 250 236 272 L258 272 C256 246 256 220 260 196 Z" fill="' + K.grad('l', ['#e6c9a6', '#b98f66'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<g clip-path="url(#kf-et-agy)"><rect x="0" y="0" width="400" height="300" fill="' + K.grad('r', ['#fbe1dc', '#efb7b0'], { cx: 0.4, cy: 0.3, r: 0.8 }) + '"/>' +
    '<path d="M60 0 H192 C186 60 192 110 196 150 C150 150 100 156 60 166 Z" fill="#f2a65a" opacity=".55"/>' +
    '<path d="M192 0 H292 C300 60 300 110 296 152 C260 148 226 148 196 150 C192 110 186 60 192 0 Z" fill="#8cc084" opacity=".55"/>' +
    '<path d="M292 0 H400 V200 H296 C300 110 300 60 292 0 Z" fill="#7fb0dc" opacity=".6"/>' +
    '<path d="M60 166 C100 156 150 150 196 150 C226 148 260 148 296 152 L296 200 H60 Z" fill="#d88cc0" opacity=".55"/>' +
    /* tekervények */
    '<path d="M90 120 c10 -16 24 -4 30 -18 s22 -10 26 -26 M84 150 c16 -8 20 -26 38 -22 s18 -24 38 -20 M130 66 c12 8 26 -6 38 4 s14 -10 22 0 M110 100 c14 -4 18 10 32 4 s12 -16 26 -10 M210 60 c14 6 22 -8 34 2 s20 -8 32 4 M214 90 c10 -10 24 0 32 -10 s20 4 30 -6 M206 124 c14 6 28 -8 40 2 s18 -6 34 0 M304 90 c8 10 18 0 22 14 M300 120 c10 6 16 -4 26 6 M300 146 c10 -4 18 6 28 0 M100 180 c20 -10 40 4 60 -4 s30 -8 50 2 s30 -10 60 -2 M120 166 c18 -6 30 4 46 -2" fill="none" stroke="#9a5a52" stroke-width="1.6" stroke-linecap="round"/></g>' +
    '<path d="M196 150 C192 110 186 60 192 46" fill="none" stroke="#7a3a32" stroke-width="2.4"/><path d="M90 168 C150 150 230 146 300 152" fill="none" stroke="#7a3a32" stroke-width="2.4"/>' +
    '<path d="' + BR + '" fill="none" stroke="' + INK + '" stroke-width="2.5"/>' +
    lab(120, 100, 40, 40, 'homloklebeny:\ngondolkodás, tervezés', 'start') + lab(240, 90, 250, 20, 'fali lebeny: tapintás', 'start') +
    lab(316, 140, 360, 120, 'nyakszirti\nlebeny: látás', 'middle') + lab(160, 178, 80, 230, 'halántéklebeny:\nhallás, emlékek', 'middle') +
    lab(300, 220, 350, 262, 'kisagy:\negyensúly', 'middle') + lab(246, 250, 170, 270, 'agytörzs: légzés, szívverés', 'end') +
    t(40, 168, '← ELÖL', { s: 11, a: 'start', w: 700 }),
    'Az agy oldalnézetben a lebenyekkel és feladataikkal; alatta a kisagy és az agytörzs');

  var eye = K.svg(paper() +
    '<path d="M326 138 L392 128 L392 172 L326 162 Z" fill="' + K.grad('l', ['#f7dc9e', '#d9b25e']) + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<circle cx="230" cy="150" r="100" fill="' + K.grad('r', ['#ffffff', '#f2f6f8', '#dfe6ea'], { cx: 0.45, cy: 0.45, r: 0.6 }) + '" stroke="' + INK + '" stroke-width="2.5"/>' +
    '<circle cx="230" cy="150" r="92" fill="none" stroke="#9a5b4a" stroke-width="4" opacity=".55"/>' +
    '<path d="M230 52 A98 98 0 0 1 230 248" fill="none" stroke="#e07a5f" stroke-width="7"/>' +
    '<path d="M296 78 C310 100 312 130 304 150 M300 210 C312 190 314 170 304 150" fill="none" stroke="#c0392b" stroke-width="1.4"/>' +
    '<path d="M142 104 C118 124 118 176 142 196" fill="' + K.grad('l', ['#e9f7ff', '#bfe3f6'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M144 98 L152 98 L154 132 L146 132 Z M144 202 L152 202 L154 168 L146 168 Z" fill="' + K.grad('l', ['#7fb07a', '#3f7a3f']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M154 100 C160 96 170 100 172 112 M154 200 C160 204 170 200 172 188" fill="none" stroke="#b07a5a" stroke-width="5" stroke-linecap="round"/>' +
    '<ellipse cx="168" cy="150" rx="12" ry="28" fill="' + K.grad('r', ['#fffbe0', '#f0dc8a'], { cx: 0.35, cy: 0.35 }) + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M20 100 L168 140 L326 186 M20 200 L168 160 L326 114" fill="none" stroke="#f0a020" stroke-width="2" stroke-dasharray="6 3"/>' +
    '<path d="M20 200 L20 100 M12 112 L20 100 L28 112" fill="none" stroke="#2e7d32" stroke-width="4"/>' +
    '<path d="M318 114 L318 186 M310 174 L318 186 L326 174" fill="none" stroke="#2e7d32" stroke-width="4"/>' +
    lab(130, 150, 60, 236, 'szaruhártya', 'middle') + lab(148, 116, 110, 40, 'szivárványhártya\n(a szem színe)', 'middle') + lab(150, 150, 120, 280, 'pupilla (nyílás)', 'end') +
    lab(170, 172, 200, 270, 'lencse', 'start') + lab(286, 82, 330, 40, 'ideghártya\n(retina)', 'middle') + lab(370, 150, 370, 210, 'látóideg\n→ agy', 'middle') +
    t(20, 90, 'tárgy', { s: 11.5, a: 'start' }) + lab(318, 150, 280, 150, 'fordított kép', 'end'),
    'A szem metszete: szaruhártya, szivárványhártya, pupilla, lencse, retina és látóideg; a retinán fordított kép keletkezik');

  var ear = K.svg(paper() +
    /* koponyacsont (sraffozva) */
    '<path d="M96 100 C150 92 260 90 340 110 L340 230 C260 214 160 212 100 222 Z" fill="' + K.grad('l', ['#efe3c6', '#dccba3']) + '" stroke="' + INK + '" stroke-width="1.3"/><path d="M96 100 C150 92 260 90 340 110 L340 230 C260 214 160 212 100 222 Z" fill="' + K.pat('hatch', '#a08a5a', { op: 0.5 }) + '"/>' +
    /* fülkagyló */
    P('M44 56 C78 26 118 46 112 92 C108 118 116 138 114 162 C112 200 86 230 56 222 C46 218 50 206 60 200 C72 192 70 176 64 164 C52 140 30 128 30 96 C30 78 34 66 44 56 Z', K.grad('l', ['#f8d8bc', '#e1a983'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 2.2) +
    '<path d="M56 70 C80 56 100 70 98 96 C96 112 100 124 100 134 M64 98 C70 86 84 88 84 102 C84 118 76 128 84 144" fill="none" stroke="#b97a58" stroke-width="2.2" stroke-linecap="round"/>' +
    /* hallójárat */
    P('M98 140 C130 136 180 136 210 138 L210 166 C180 168 130 168 98 164 Z', K.grad('l', ['#f7d9c4', '#e3b49a']), 2) +
    '<path d="M104 140 C130 138 170 138 206 140" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>' +
    '<path d="M212 130 Q206 152 212 174" fill="none" stroke="#c0505a" stroke-width="4.5" stroke-linecap="round"/>' +
    /* középfül üreg és hallócsontok */
    '<path d="M214 126 C230 118 262 118 274 130 L274 174 C262 182 230 182 214 176 Z" fill="#fff6ea" stroke="' + INK + '" stroke-width="1.2"/>' +
    P('M214 150 C222 148 226 140 226 132 C226 126 234 124 238 130 C240 136 234 140 230 142 Z', BONE, 1.3) +
    P('M234 128 C242 122 252 126 252 136 L250 150 L244 152 L244 140 C240 142 236 136 234 128 Z', BONE, 1.3) +
    P('M248 150 L256 144 L268 146 L268 158 L256 160 Z', BONE, 1.3) + '<path d="M257 148 L265 150 L257 156 Z" fill="#fff6ea" stroke="' + INK + '" stroke-width=".8"/>' +
    /* csiga és félkörös ívjáratok */
    '<path d="M286 120 C280 96 300 84 312 96 C320 104 312 116 302 114 M300 110 C302 88 330 84 334 104 C336 118 320 124 312 118" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="M286 120 C280 96 300 84 312 96 C320 104 312 116 302 114 M300 110 C302 88 330 84 334 104 C336 118 320 124 312 118" fill="none" stroke="#c9b8e6" stroke-width="3.5" stroke-linecap="round"/>' +
    '<path d="M300 150 m0 0 a10 10 0 1 1 10 10 a20 20 0 1 1 -20 -20 a30 30 0 1 1 30 30" fill="none" stroke="' + INK + '" stroke-width="10" stroke-linecap="round"/><path d="M300 150 m0 0 a10 10 0 1 1 10 10 a20 20 0 1 1 -20 -20 a30 30 0 1 1 30 30" fill="none" stroke="#9a7cc6" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M330 170 C350 180 370 180 392 172" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M330 170 C350 180 370 180 392 172" fill="none" stroke="#f2c14e" stroke-width="4.5" stroke-linecap="round"/>' +
    '<path d="M8 150 q6 -8 12 0 t12 0 t12 0" fill="none" stroke="' + BLUE + '" stroke-width="2.5"/>' +
    lab(54, 76, 30, 34, 'fülkagyló', 'start') + lab(150, 160, 150, 240, 'hallójárat', 'middle') + lab(212, 168, 206, 256, 'dobhártya', 'middle') +
    lab(242, 132, 236, 56, 'hallócsontok: kalapács,\nüllő, kengyel', 'middle') + lab(318, 128, 352, 80, 'csiga\n(hallószerv)', 'middle') + lab(384, 175, 384, 236, 'hallóideg → agy', 'end') +
    t(10, 136, 'hang', { s: 11, a: 'start' }),
    'A fül felépítése: fülkagyló, hallójárat, dobhártya, hallócsontok, csiga, hallóideg');

  var arm = K.svg(paper() +
    /* bőr körvonala áttetszően */
    '<path d="M60 96 C120 86 200 100 236 132 C252 116 286 70 308 44 L334 60 C312 96 276 150 250 174 C236 186 214 184 200 176 C160 164 110 160 60 160 Z" fill="' + SKIN + '" opacity=".35" stroke="#c9967a" stroke-width="1.5" stroke-dasharray="5 3"/>' +
    lbone(76, 122, 222, 150, 12) + lbone(228, 152, 302, 64, 8) + lbone(236, 160, 312, 72, 5) +
    '<circle cx="224" cy="152" r="10" fill="' + K.ball(BONE, { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.8"/>' +
    /* bicepsz és tricepsz izomrostokkal */
    P('M96 112 C130 64 196 70 220 130 C196 126 150 124 96 124 Z', K.grad('l', ['#f08a80', '#b83a32']), 2) +
    '<path d="M110 112 C140 86 180 86 206 118 M120 118 C150 100 176 100 196 122" fill="none" stroke="#8a2a24" stroke-width="1" opacity=".6"/>' +
    P('M96 134 C140 154 190 172 216 164 C180 178 128 172 96 148 Z', K.grad('l', ['#f2b4ae', '#d98a84']), 2) +
    '<path d="M300 60 l14 -18 l10 6 l-12 22 Z" fill="' + BONE + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M218 130 L236 134" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M218 130 L236 134" stroke="#f7f1e0" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M178 54 C190 44 200 44 206 56" fill="none" stroke="' + INK + '" stroke-width="2"/>' + head(207, 58, .4, 1, INK) +
    lab(160, 92, 150, 40, 'bicepsz: ÖSSZEHÚZÓDIK\n(megrövidül, megvastagszik)', 'middle') + lab(160, 160, 140, 210, 'tricepsz: elernyed', 'middle') +
    lab(224, 162, 250, 210, 'könyökízület', 'start') + lab(230, 133, 280, 140, 'ín: izmot a\ncsonthoz köti', 'start') +
    lab(110, 126, 90, 190, 'felkarcsont', 'middle') + lab(272, 104, 330, 110, 'alkar', 'start') +
    t(200, 272, 'Az izom csak HÚZNI tud – ezért dolgoznak párban.', { s: 12, w: 700 }),
    'A kar izmai: a bicepsz összehúzódik, a tricepsz elernyed, az ín a csonthoz rögzíti az izmot');

  var skin = K.svg(paper('#e3f0f7') +
    '<path d="M20 80 C60 76 80 82 110 74 C114 70 118 72 120 78 C160 82 240 76 380 80 L380 102 L20 102 Z" fill="' + K.grad('l', ['#f6d3b4', '#e8b48e']) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M20 80 C60 76 80 82 110 74 C114 70 118 72 120 78 C160 82 240 76 380 80 L380 102 L20 102 Z" fill="' + K.pat('cells', '#b07a5a', { s: 0.6, op: 0.4 }) + '"/>' +
    '<rect x="20" y="102" width="360" height="100" fill="' + K.grad('l', ['#f7c4bd', '#ec9f97']) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<rect x="20" y="102" width="360" height="100" fill="' + K.pat('wood', '#c0706a', { s: 0.8, op: 0.45 }) + '"/>' +
    '<rect x="20" y="202" width="360" height="70" fill="' + K.grad('l', ['#fbeab4', '#efd27c']) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    [30, 62, 94, 126, 158, 190, 222, 254, 286, 318, 350, 372].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (222 + (i % 2) * 24) + '" r="15" fill="' + K.ball('#fff1c4', { k: 0.3 }) + '" stroke="#c9a640" stroke-width="1.3"/>'; }).join('') +
    /* szőrtüsző és szőrszál */
    '<path d="M104 182 C100 150 104 110 108 80 L120 80 C124 110 128 150 124 182 Z" fill="#e7a99a" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M114 176 L114 30" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/><path d="M114 176 L114 30" stroke="#6a4424" stroke-width="2.6" stroke-linecap="round"/>' +
    '<ellipse cx="114" cy="178" rx="10" ry="13" fill="' + K.ball('#d98c7a') + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M124 152 L156 116 L162 122 L128 158 Z" fill="' + K.grad('l', ['#e66a60', '#b8352c']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M150 98 C150 110 168 110 180 102 M240 98 C238 112 262 112 266 100" fill="none" stroke="#b07a5a" stroke-width="1"/>' +
    /* verejtékmirigy */
    '<path d="M270 80 L270 160" stroke="' + INK + '" stroke-width="4"/><path d="M270 80 L270 160" stroke="#8fbfe8" stroke-width="2.2"/>' +
    '<path d="M270 160 c-14 4 -14 16 0 18 c14 2 14 14 0 16 c-14 2 -14 -10 0 -12 c10 -2 16 6 8 10" fill="none" stroke="' + INK + '" stroke-width="5"/><path d="M270 160 c-14 4 -14 16 0 18 c14 2 14 14 0 16 c-14 2 -14 -10 0 -12 c10 -2 16 6 8 10" fill="none" stroke="#8fbfe8" stroke-width="3"/>' +
    '<path d="M268 74 l2 -8 l2 8 Z" fill="#8fbfe8" stroke="' + INK + '" stroke-width=".8"/>' +
    /* erek */
    '<path d="M330 202 C330 150 332 120 336 110 C340 120 342 150 342 202" fill="none" stroke="' + INK + '" stroke-width="5"/><path d="M330 202 C330 150 332 120 336 110 C340 120 342 150 342 202" fill="none" stroke="#d9534f" stroke-width="3"/>' +
    '<path d="M348 202 C350 150 354 126 360 116 C364 128 362 160 360 202" fill="none" stroke="' + INK + '" stroke-width="5"/><path d="M348 202 C350 150 354 126 360 116 C364 128 362 160 360 202" fill="none" stroke="' + BLUE + '" stroke-width="3"/>' +
    lab(60, 90, 40, 46, 'hám (felhám)', 'start') + t(60, 150, 'irha', { s: 13, w: 700 }) + t(40, 266, 'bőralja (zsír)', { s: 12, w: 700, a: 'start' }) +
    lab(114, 40, 150, 30, 'szőrszál', 'start') + lab(146, 130, 190, 140, 'szőrmerevítő izom:\nhidegben összehúzódik', 'start') +
    lab(270, 186, 300, 230, 'verejtékmirigy', 'start') + lab(339, 150, 380, 44, 'erek', 'end') + lab(114, 72, 196, 62, 'libabőr: kis dudor', 'start'),
    'A bőr rétegei: hám, irha, bőralja; szőrszál a szőrmerevítő izommal, verejtékmirigy, erek');

  var tooth = K.svg(paper() +
    /* állcsont (szivacsos) és íny */
    '<rect x="100" y="182" width="200" height="118" fill="' + K.grad('l', ['#ede1c4', '#d8c59c']) + '"/><rect x="100" y="182" width="200" height="118" fill="' + K.pat('stones', '#a88d5c', { s: 0.6, op: 0.5 }) + '"/>' +
    '<path d="M100 150 C130 150 140 160 146 168 L150 186 L100 186 Z M300 150 C270 150 260 160 254 168 L250 186 L300 186 Z" fill="' + K.grad('l', ['#f0a6a0', '#d9847e']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    /* zománc + gyökerek */
    P('M140 66 C138 44 160 34 176 44 C186 36 196 40 200 46 C206 38 218 36 226 44 C242 34 264 44 260 66 L258 150 C256 200 240 260 226 270 C216 240 210 200 200 190 C190 200 184 240 174 270 C160 260 144 200 142 150 Z', K.grad('l', ['#ffffff', '#f6f0dc', '#e2d6b2'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 2.5) +
    /* dentin */
    P('M152 70 C152 58 168 52 178 58 C188 52 196 56 200 60 C206 54 214 52 224 58 C236 52 248 58 248 70 L246 150 C244 190 234 240 226 256 C218 232 212 196 200 180 C188 196 182 232 174 256 C166 240 156 190 154 150 Z', K.grad('l', ['#f7e7b8', '#e6cf8c']), 1) +
    P('M176 90 C176 80 224 80 224 90 L222 150 C220 176 214 200 212 236 L208 236 C206 200 202 186 200 176 C198 186 194 200 192 236 L188 236 C186 200 180 176 178 150 Z', K.grad('l', ['#f08a86', '#c84a48'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.5) +
    '<path d="M190 236 L188 300 M210 236 L212 300" stroke="' + RED + '" stroke-width="2"/><path d="M193 236 L193 300 M207 236 L208 300" stroke="#e5c84a" stroke-width="1.4"/>' +
    '<path d="M150 70 C160 60 172 58 178 64" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>' +
    lab(148, 60, 12, 24, 'zománc – a test\nlegkeményebb anyaga', 'start') + lab(160, 110, 90, 110, 'dentin\n(fogcsont)', 'end') +
    lab(200, 120, 276, 70, 'fogbél: erek, idegek', 'start') + lab(272, 172, 330, 160, 'íny', 'start') + lab(232, 240, 330, 230, 'gyökér a\nállcsontban', 'start') +
    t(330, 30, 'KORONA', { s: 12, w: 700 }),
    'Egy őrlőfog metszete: zománc, dentin, fogbél, íny, gyökér');

  /* borító: gyerek „átlátszó” mellkassal (bordák, tüdő, szív) */
  var cover = K.svg(paper('#fde9e4') + '<circle cx="200" cy="150" r="128" fill="#fff" opacity=".5"/>' + K.shadow(200, 284, 70, 7) +
    '<g stroke="' + INK + '" stroke-width="2" stroke-linejoin="round">' +
    '<path d="M152 214 L150 278 L196 278 L198 222 L202 222 L204 278 L250 278 L248 214 Z" fill="' + K.body('#4a5a7a') + '"/>' +
    '<path d="M146 282 C146 274 158 272 196 274 L196 284 L146 284 Z M254 282 C254 274 242 272 204 274 L204 284 L254 284 Z" fill="#3a2a20"/>' +
    '<path d="M150 104 C120 110 108 140 104 178 L118 182 C122 154 130 136 142 128 Z M250 104 C280 110 292 140 296 178 L282 182 C278 154 270 136 258 128 Z" fill="' + K.body('#7fb3e0') + '"/>' +
    '<circle cx="110" cy="188" r="9" fill="' + K.ball(SKIN, { k: 0.25 }) + '"/><circle cx="290" cy="188" r="9" fill="' + K.ball(SKIN, { k: 0.25 }) + '"/>' +
    '<path d="M150 104 C176 96 224 96 250 104 L256 214 L144 214 Z" fill="' + K.body('#7fb3e0') + '"/>' +
    '<path d="M164 110 C180 104 220 104 236 110 C244 140 244 186 236 200 C220 206 180 206 164 200 C156 186 156 140 164 110 Z" fill="#fff8f4" opacity=".9"/></g>' +
    P(lungShape(-1, 194, 114, 0.5), LG(), 1.4) + P(lungShape(1, 206, 114, 0.5), LG(), 1.4) +
    '<g opacity=".55">' + [122, 134, 146, 158, 170].map(function (y) { return '<path d="M200 ' + y + ' C186 ' + (y - 4) + ' 168 ' + (y - 2) + ' 166 ' + (y + 8) + ' M200 ' + y + ' C214 ' + (y - 4) + ' 232 ' + (y - 2) + ' 234 ' + (y + 8) + '" fill="none" stroke="#c9b48a" stroke-width="3"/>'; }).join('') + '</g>' +
    '<path d="M210 168 C200 160 192 166 196 176 C200 184 210 190 212 192 C214 190 226 182 226 174 C228 164 218 160 210 168 Z" fill="' + K.ball(RED, { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<rect x="192" y="88" width="16" height="12" fill="' + SKIN + '"/>' +
    '<circle cx="200" cy="62" r="34" fill="' + K.ball(SKIN, { k: 0.25 }) + '" stroke="' + INK + '" stroke-width="2"/><path d="M166 58 C164 26 232 18 234 56 C222 40 186 36 166 58 Z" fill="' + K.body('#7a4a2a') + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<circle cx="188" cy="64" r="3.2" fill="' + INK + '"/><circle cx="212" cy="64" r="3.2" fill="' + INK + '"/><circle cx="182" cy="74" r="4" fill="#f29a8a" opacity=".6"/><circle cx="218" cy="74" r="4" fill="#f29a8a" opacity=".6"/><path d="M190 78 C196 84 204 84 210 78" fill="none" stroke="' + INK + '" stroke-width="2"/>' +
    '<circle cx="60" cy="80" r="28" fill="' + K.ball('#ffffff', { k: -0.1 }) + '" stroke="' + INK + '"/>' + lbone(46, 98, 74, 98, 4) + t(60, 86, '206', { s: 16, w: 700, c: '#3b6ea5' }) + t(60, 124, 'csont', { s: 11 }) +
    '<circle cx="340" cy="80" r="28" fill="' + K.ball('#ffffff', { k: -0.1 }) + '" stroke="' + INK + '"/>' + t(340, 86, '600+', { s: 15, w: 700, c: '#c0392b' }) + t(340, 124, 'izom', { s: 11 }),
    'Gyerek, akinek átlátszó mellkasában a tüdő és a szív látszik');

  var stickerRead = '<path d="M50 84 C30 70 14 56 14 38 C14 24 26 16 36 16 C44 16 48 22 50 26 C52 22 56 16 64 16 C74 16 86 24 86 38 C86 56 70 70 50 84 Z" fill="' + RED + '" stroke="#2b2b2b" stroke-width="2.5"/>' +
    '<path d="M22 48 H36 L42 36 L50 62 L56 44 H78" fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>';
  var stickerQuiz = '<path d="M30 24 C30 14 44 12 50 18 C56 12 70 14 70 24 L68 52 C66 70 62 84 58 88 C54 80 54 64 50 60 C46 64 46 80 42 88 C38 84 34 70 32 52 Z" fill="#fffef6" stroke="#2b2b2b" stroke-width="2.5"/>' +
    '<circle cx="42" cy="36" r="2.5" fill="#2b2b2b"/><circle cx="58" cy="36" r="2.5" fill="#2b2b2b"/><path d="M42 44 C46 50 54 50 58 44" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M70 14 l3 7 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1 Z" fill="#f6c443" stroke="#2b2b2b" stroke-width="1.2"/>';

  S.addFuzet({
    id: 'emberi-test', order: 2, title: 'Az emberi test', icon: '🫀', color: '#b5473f',
    blurb: 'Csontok, szív, tüdő, agy és társaik – nézz be a saját testedbe!',
    cover: cover,
    links: [
      { href: '#/felfedezo/csontvaz', label: '🦴 Csontváz – szétszedhető modell' },
      { href: '#/felfedezo/sziv', label: '🫀 Szív – szétszedhető modell' },
      { href: '#/felfedezo/agy', label: '🧠 Agy – modell' },
      { href: '#/felfedezo/szem', label: '👁️ Szem – modell' },
      { href: '#/felfedezo/sejt', label: '🔬 Sejt – modell' },
      { href: '#/lecke/bio-alap/emberi-test-1', label: '📗 Lecke: az emberi test' }
    ],
    pages: [
      { type: 'abra', title: 'A csontváz – a test váza', art: skeleton, caption: 'Egy felnőtt csontváza elölről. Nézd meg forgatható modellen is: [[csontvaz|csontváz modell]].',
        text: ['Egy felnőtt embernek **206 csontja** van. A csontok tartják a testet, védik a belső szerveket – a koponya az agyat, a bordák a szívet és a tüdőt –, és az izmokkal együtt mozgatnak bennünket.'],
        tudtad: 'Egy újszülöttnek csaknem 300 csontja van! Növés közben sok kis csont összenő – így lesz belőlük végül 206.',
        extra: 'A csontváz élő szövet: folyamatosan épül és bomlik, kb. tízévente nagyjából teljesen megújul. A vörös csontvelőben naponta sok milliárd új vérsejt keletkezik.' },
      { type: 'kerdes', title: 'Miért ver a szívünk?', art: heart, caption: 'A szív négy üregből áll: két pitvarból és két kamrából. Modellen is megnézheted: [[sziv|szív modell]].',
        text: ['A szív egy **izom**, nagyjából akkora, mint az ökölbe szorított kezed. Minden dobbanásnál összehúzódik, és kipréseli magából a vért az erekbe – mint amikor egy vizes szivacsot összenyomsz.',
          'Egy felnőtt szíve nyugalomban percenként kb. **60–100-szor** ver, egy gyereké egy kicsit gyorsabban. A szívhang a becsukódó **billentyűk** hangja: ezek a szelepek nem engedik visszafolyni a vért.'],
        tudtad: 'A szíved egy nap alatt kb. százezerszer dobban – és egész életedben egyszer sem pihen meg.' },
      { type: 'abra', title: 'Utazás a vérrel', art: circulation, caption: 'Két kör: a kis vérkör a tüdőbe, a nagy vérkör az egész testbe viszi a vért.',
        text: ['A vér a tüdőben **oxigént** vesz fel, a szív a testbe pumpálja, ott leadja az oxigént, és visszaviszi a felesleges szén-dioxidot. Egy felnőtt testében kb. **5 liter** vér kering.'],
        tudtad: 'Ha egy ember összes erét – a legvékonyabb hajszálereket is – egymás után fektetnénk, becslések szerint akár 100 000 km hosszú csövet kapnánk. Ez kétszer is körbeérné a Földet!' },
      { type: 'kerdes', title: 'Miért kell lélegeznünk?', art: lungs, caption: 'A levegő a légcsövön és a hörgőkön át a léghólyagocskákba jut.',
        text: ['A testünk minden sejtjének **oxigén** kell, hogy „elégesse” a táplálékot és energiát nyerjen belőle. Az oxigént a levegőből a **tüdő** veszi fel.',
          'Belégzéskor a **rekeszizom** lefelé húzódik, a mellkas kitágul, és a levegő beáramlik. A tüdőben sok százmillió apró **léghólyagocska** van: itt lép át az oxigén a vérbe.'],
        tudtad: 'Ha a léghólyagocskák falát kiteríthetnénk, nagyjából 70 négyzetméteres felületet kapnánk – mint egy nagyobb lakás alapterülete.' },
      { type: 'kerdes', title: 'Hová lesz az ebéd?', art: digest, caption: 'Az emésztőrendszer: a táplálék útja a szájtól a vastagbélig.',
        text: ['Az emésztés már a **szájban** kezdődik: a fogak összeaprítják, a nyál megpuhítja a falatot. A **nyelőcső** izmai lenyomják a gyomorba.',
          'A **gyomorban** savas emésztőnedv bontja tovább az ételt. A hosszú, tekervényes **vékonybélben** a tápanyagok átjutnak a vérbe, a **vastagbél** pedig vizet szív vissza a maradékból.'],
        tudtad: 'Fejjel lefelé is tudnál nyelni! A nyelőcső izmai hullámszerűen tolják le a falatot, nem a gravitáció.' },
      { type: 'abra', title: 'Az agy – a test irányítóközpontja', art: brain, caption: 'Az agy fő részei és néhány feladatuk (egyszerűsítve). Modell: [[agy|agy modell]].',
        text: ['Az agyad irányít mindent: a gondolkodást, a mozgást, az érzékelést, de a légzést és a szívverést is. Egy felnőtt agya kb. **1,3–1,4 kg**, és kb. **86 milliárd** idegsejt alkotja.'],
        tudtad: 'Az agyad egyik fele a test másik oldalát irányítja: a bal agyfélteke a jobb kezedet mozgatja.',
        extra: 'A lebenyek „feladatai” csak durva térképet adnak: a legtöbb működés (pl. a beszéd vagy az emlékezés) több agyterület hálózatán múlik. A kisagy a mozgások finomhangolásáért és az egyensúlyért felel, az agytörzs az életfontosságú automatikus működésekért.' },
      { type: 'kerdes', title: 'Hogyan látunk?', art: eye, caption: 'A szem úgy működik, mint egy fényképezőgép. Modell: [[szem|szem modell]].',
        text: ['A fény a **pupillán**, a szivárványhártya közepén lévő nyíláson jut be a szembe. A **lencse** összegyűjti, és éles képet vetít a szem hátsó falára, az **ideghártyára** (retinára).',
          'Ez a kép **fejjel lefelé** áll! A látóideg elviszi a jeleket az agyba, és az agy „megfordítja” a képet, így egyenesen látjuk a világot.'],
        tudtad: 'Percenként kb. 15–20-szor pislogsz. A könny minden pislogáskor letörli és nedvesen tartja a szemed felszínét.' },
      { type: 'kerdes', title: 'Hogyan hallunk?', art: ear, caption: 'A hang útja a fülkagylótól a hallóidegig.',
        text: ['A hang valójában a levegő **rezgése**. A fülkagyló összegyűjti, a hallójárat a **dobhártyához** vezeti, ami a hang ritmusára megrezdül.',
          'A rezgést három apró csontocska – a **kalapács, az üllő és a kengyel** – felerősíti és a **csigába** viszi. A csigában lévő érzékelő sejtek idegjellé alakítják, és az agy hangként „hallja”.'],
        tudtad: 'A kengyel a test legkisebb csontja: csak kb. 3 milliméteres – elférne egy rizsszemen.' },
      { type: 'kerdes', title: 'Hogyan mozognak az izmaink?', art: arm, caption: 'Hajlításkor a bicepsz dolgozik, nyújtáskor a tricepsz.',
        text: ['Több mint **600 izmunk** van. Az izom csak **húzni** tud, tolni nem: összehúzódik, és az **ín** segítségével magával húzza a csontot.',
          'Ezért az izmok **párban** dolgoznak. Ha behajlítod a karod, a felkar elülső izma, a bicepsz rövidül meg. Kinyújtáskor a hátsó, a tricepsz húz vissza.'],
        tudtad: 'Egy mosolyhoz is egy csomó arcizmot használsz. Az izmok munka közben hőt is termelnek – ezért melegszel fel futás közben.' },
      { type: 'kerdes', title: 'Miért leszünk libabőrösek?', art: skin, caption: 'A bőr metszete: hám, irha és bőralja.',
        text: ['A **bőr** a test legnagyobb szerve. Véd a kórokozóktól és a napsugárzástól, érzékeli a tapintást, a meleget és a hideget, és szabályozza a test hőmérsékletét.',
          'Minden szőrszál tövénél van egy pici **izom**. Hidegben (vagy ha nagyon meghatódunk) összehúzódik, felállítja a szőrszálat, és a bőrön kis dudor lesz: ez a **libabőr**. Szőrös állatoknál ez melegebb „bundát” ad.'],
        tudtad: 'Melegben a verejtékmirigyek izzadságot termelnek. Ahogy az elpárolog, hűti a bőrt – ez a test saját légkondija.' },
      { type: 'kerdes', title: 'Miért hullik ki a tejfogunk?', art: tooth, caption: 'Egy őrlőfog metszete.',
        text: ['A kisgyereknek **20 tejfoga** van. Az állkapocs nő, a tejfogak alatt pedig már készülnek a nagyobb, erősebb **maradó fogak**. Ezek kitolják a tejfogakat, ezért azok meglazulnak és kiesnek.',
          'Egy felnőttnek **32 maradó foga** lehet (a bölcsességfogakkal együtt). Ezekből már nem nő új – ezért vigyázz rájuk, moss fogat naponta kétszer!'],
        tudtad: 'A tejfogak csírái már születés előtt elkezdenek kialakulni az állkapocsban – jóval azelőtt, hogy kibújnának.' },
      { type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '👆', t: 'Az ujjlenyomatod egyedi: még az egypetéjű ikreké is különbözik.' },
          { icon: '📏', t: 'Reggel kb. 1 centivel magasabb vagy, mint este! Napközben a csigolyák közötti porckorongok kicsit összenyomódnak.' },
          { icon: '🩸', t: 'Egy vörösvértest kb. 120 napig él, és ezalatt sokszor körbeutazza a testedet.' },
          { icon: '🧫', t: 'A testedet több tízezer milliárd sejt építi fel – és mind egyetlen sejtből, egy megtermékenyített petesejtből fejlődött ki.' }
        ] }
    ],
    quiz: [
      { q: 'Hány csontból áll egy felnőtt ember csontváza?', options: ['106', '206', '306', '1006'], answer: 1, explain: 'Felnőttkorban 206 csontunk van; az újszülöttnek több, mert sok csont később összenő.' },
      { q: 'Melyik a test legkisebb csontja?', options: ['A kengyel a fülben', 'Az utolsó ujjperc a kisujjon', 'A térdkalács', 'A kulcscsont'], answer: 0, explain: 'A kengyel kb. 3 mm-es hallócsont a középfülben. (A köröm nem csont.)' },
      { q: 'Melyik szerv veszi fel a levegőből az oxigént?', options: ['A gyomor', 'A máj', 'A tüdő', 'A vese'], answer: 2, explain: 'A tüdő léghólyagocskáiban jut át az oxigén a vérbe.' },
      { q: 'Mit csinál a bicepsz, amikor behajlítod a karodat?', options: ['Elernyed', 'Összehúzódik', 'Eltörik', 'Semmit, a csont mozog magától'], answer: 1, explain: 'Az izom csak húzni tud: a bicepsz összehúzódik, a tricepsz elernyed.' },
      { q: 'Hány tejfoga van egy kisgyereknek, amikor mind kinőtt?', options: ['10', '20', '32', '44'], answer: 1, explain: '20 tejfog van; a felnőttnek legfeljebb 32 maradó foga lehet.' }
    ],
    stickers: { read: { name: 'Dobogó szív', svg: stickerRead }, quiz: { name: 'Mosolygó fog', svg: stickerQuiz } }
  });
})();
