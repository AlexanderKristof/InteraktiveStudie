/* „Miért? Hogyan?” képes füzet – Vulkánok és földrengések (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#fbf3e4', mix(c || '#fbf3e4', -0.05)]) + '"/>'; }
  function f1(n) { return (+n).toFixed(1); }
  /* nyíl (x1,y1)→(x2,y2), kitöltött heggyel */
  function arr(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  function star(x, y, r, c) {
    var pts = [], i, a, rr;
    for (i = 0; i < 16; i++) { a = Math.PI / 8 * i - Math.PI / 2; rr = i % 2 ? r * 0.45 : r; pts.push(f1(x + rr * Math.cos(a)) + ',' + f1(y + rr * Math.sin(a))); }
    return '<polygon points="' + pts.join(' ') + '" fill="' + (c || '#ffd23f') + '" stroke="' + INK + '" stroke-width="1.2" stroke-linejoin="round"/>';
  }
  var LAVA = function () { return K.grad('l', ['#ffe27a', '#f59a23', '#d4471f'], { x1: 0, y1: 0, x2: 0.3, y2: 1 }); };
  var MAGMA = function () { return K.grad('r', ['#ffe58a', '#f79a2a', '#c7381c'], { cx: 0.5, cy: 0.4, r: 0.7 }); };
  function ash(x, y, s, c) { return K.cloud(x, y, s, c || '#9a9a9a'); }
  function bomb(x, y, r) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r * 0.75) + '" fill="' + K.ball('#5a463a', { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M' + (x - r * 0.4) + ' ' + (y - r * 0.1) + ' l' + (r * 0.5) + ' ' + (r * 0.3) + '" stroke="#ff9a3a" stroke-width="1.2"/>'; }

  /* ---------- Borító ---------- */
  var cover = K.svg(
    K.sky('#f19a5a', '#fde4bd') +
    '<path d="M0 205 C40 190 70 196 100 184 C130 196 150 192 170 200 L400 200 L400 300 L0 300 Z" fill="#c79a78" opacity=".55"/>' +
    '<path d="M260 205 C300 186 340 190 400 176 L400 300 L260 300 Z" fill="#b48a6a" opacity=".55"/>' +
    ash(200, 76, 1.05, '#8d8d8d') + ash(168, 52, 0.85, '#9b9b9b') + ash(236, 48, 0.95, '#a6a6a6') + ash(200, 30, 1.15, '#b4b4b4') +
    P('M20 252 C80 236 136 160 176 100 L224 100 C264 160 320 236 380 252 Z', K.body('#7a5a46', { k: 0.25, x1: 0.2, x2: 0.8 }), 2) +
    '<path d="M20 252 C80 236 136 160 176 100 L224 100 C264 160 320 236 380 252 Z" fill="' + K.pat('stones', '#3a2a20', { op: 0.25, s: 0.8 }) + '"/>' +
    '<ellipse cx="200" cy="101" rx="24" ry="5" fill="' + K.grad('r', ['#fff2a0', '#ff8a1a']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M196 100 C188 80 182 66 170 58 M200 100 C200 78 202 62 204 50 M204 100 C214 82 222 70 236 62" fill="none" stroke="#ff8a1a" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M196 100 C188 80 182 66 170 58 M200 100 C200 78 202 62 204 50 M204 100 C214 82 222 70 236 62" fill="none" stroke="#ffe27a" stroke-width="2" stroke-linecap="round"/>' +
    P('M190 102 C178 140 160 176 140 212 C130 228 124 240 116 252 L138 252 C146 236 156 220 166 204 C184 170 198 136 206 102 Z', LAVA(), 1.4) +
    P('M214 102 C224 130 240 150 250 172 C256 186 258 196 262 206 L274 204 C270 190 266 176 258 162 C246 140 230 122 222 102 Z', LAVA(), 1.2) +
    bomb(132, 70, 6) + bomb(272, 62, 5) + bomb(110, 110, 4) +
    '<path d="M196 98 Q160 48 132 70 M206 98 Q250 40 272 62" fill="none" stroke="#6a5a50" stroke-width="1" stroke-dasharray="3 3"/>' +
    K.ground(252, { c: '#8f7656', pat: 'sand' }) +
    P('M40 300 L62 270 L56 262 L78 252 L88 258 L72 270 L80 280 L66 300 Z', '#3a2a20', 1.2) +
    '<rect x="252" y="262" width="136" height="30" rx="5" fill="#fffdf5" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M258 277 H288 L292 270 L296 286 L300 264 L305 290 L309 268 L313 282 L317 274 L321 279 H382" fill="none" stroke="#c0392b" stroke-width="1.6" stroke-linejoin="round"/>',
    'Borító: kitörő rétegvulkán lávával és hamufelhővel, előtte földrengés okozta repedés és egy szeizmogram');

  /* ---------- 1. A Föld szelete ---------- */
  var CX = 122, CY = 160, R = 116;
  function pt(r, a) { var t = a * Math.PI / 180; return f1(CX + r * Math.cos(t)) + ' ' + f1(CY + r * Math.sin(t)); }
  function sec(r1, r2, f) {
    var d = r1 ? 'M' + pt(r2, -90) + ' A' + r2 + ' ' + r2 + ' 0 0 1 ' + pt(r2, 0) + ' L' + pt(r1, 0) + ' A' + r1 + ' ' + r1 + ' 0 0 0 ' + pt(r1, -90) + ' Z'
      : 'M' + CX + ' ' + CY + ' L' + pt(r2, -90) + ' A' + r2 + ' ' + r2 + ' 0 0 1 ' + pt(r2, 0) + ' Z';
    return P(d, f, 1.4);
  }
  var RG = function (stops, r) { return K.grad('r', stops, { u: true, cx: CX, cy: CY, r: r }); };
  var p1 = K.svg(paper('#eef3f8') +
    '<circle cx="' + CX + '" cy="' + CY + '" r="' + (R + 8) + '" fill="#bfe0f7" opacity=".5"/>' +
    '<circle cx="' + CX + '" cy="' + CY + '" r="' + R + '" fill="' + K.ball('#3f82cf', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="2"/>' +
    P('M24 120 C36 96 60 84 80 92 C94 98 88 118 102 126 C116 134 112 158 96 164 C84 170 88 192 74 204 C60 214 44 200 40 182 C36 164 16 150 24 120 Z', K.body('#7fb35a', { k: 0.25 }), 1.3) +
    P('M72 236 C88 228 110 232 124 244 C134 254 124 268 106 268 C88 266 68 252 72 236 Z', K.body('#7fb35a', { k: 0.25 }), 1.3) +
    P('M134 190 C148 182 168 186 176 198 C180 210 168 220 154 216 C140 212 130 200 134 190 Z', K.body('#c9b06a', { k: 0.25 }), 1.3) +
    '<path d="M34 70 C54 56 76 50 94 50" fill="none" stroke="#fff" stroke-width="3" opacity=".55" stroke-linecap="round"/>' +
    sec(112, R, '#8a6a4a') +
    sec(64, 112, RG([[0.55, '#ffcf5a'], [0.8, '#f08a2a'], [1, '#b8401e']], 112)) +
    sec(23, 64, RG([[0.3, '#fff0a0'], [1, '#f6a623']], 64)) +
    sec(0, 23, RG([[0, '#ffffff'], [0.6, '#fff7c8'], [1, '#ffe066']], 23)) +
    '<path d="M' + pt(80, -78) + ' A80 80 0 0 1 ' + pt(80, -48) + '" fill="none" stroke="#7a2a12" stroke-width="2" stroke-dasharray="4 3"/>' + arr(+pt(80, -48).split(' ')[0], +pt(80, -48).split(' ')[1], +pt(78, -42).split(' ')[0], +pt(78, -42).split(' ')[1], '#7a2a12', 2) +
    '<path d="M' + pt(96, -38) + ' A96 96 0 0 0 ' + pt(96, -62) + '" fill="none" stroke="#7a2a12" stroke-width="2" stroke-dasharray="4 3"/>' + arr(+pt(96, -62).split(' ')[0], +pt(96, -62).split(' ')[1], +pt(95, -67).split(' ')[0], +pt(95, -67).split(' ')[1], '#7a2a12', 2) +
    T(20, 24, 'A Föld belseje – kivágott szelet', { a: 'start', w: 700, s: 13 }) +
    L(+pt(115, -25).split(' ')[0], +pt(115, -25).split(' ')[1], 252, 62, 'kéreg: 5–70 km\nvastag (ezen élünk)', 'start') +
    L(+pt(90, -18).split(' ')[0], +pt(90, -18).split(' ')[1], 252, 112, 'köpeny: kb. 2900 km,\nforró, lassan áramlik', 'start') +
    L(+pt(44, -15).split(' ')[0], +pt(44, -15).split(' ')[1], 252, 168, 'külső mag: folyékony\nvas és nikkel', 'start') +
    L(+pt(10, -40).split(' ')[0], +pt(10, -40).split(' ')[1], 252, 222, 'belső mag: szilárd,\nkb. 5000 °C forró', 'start') +
    L(50, 140, 40, 282, 'szárazföld', 'middle') + L(150, 236, 150, 282, 'óceán', 'middle'),
    'A Föld kivágott szelete: kéreg, köpeny, külső mag, belső mag');

  /* ---------- 2. Kőzetlemezek határai ---------- */
  var FLOOR = 'C60 140 100 124 130 116 C160 124 230 140 270 146 C282 150 290 158 296 166';
  var p2 = K.svg(
    '<rect width="400" height="100" fill="' + K.grad('l', ['#cfe8fb', '#f2f8fd']) + '"/>' +
    '<rect y="100" width="400" height="200" fill="' + K.grad('l', ['#f5b46a', '#d8642c', '#b2401e']) + '"/>' +
    '<path d="M0 230 C60 210 110 250 150 228 M210 270 C240 250 270 280 300 262" fill="none" stroke="#8a2a10" stroke-width="1.2" stroke-dasharray="5 4" opacity=".6"/>' +
    P('M0 142 ' + FLOOR + ' L392 300 L362 300 L284 190 C276 178 260 170 240 168 C190 164 150 146 130 132 C110 146 60 164 0 166 Z', K.grad('l', ['#7d6a5a', '#5a4a40']), 1.6) +
    '<path d="M0 142 ' + FLOOR + ' L392 300 L362 300 L284 190 C276 178 260 170 240 168 C190 164 150 146 130 132 C110 146 60 164 0 166 Z" fill="' + K.pat('hatch', '#2b2018', { op: 0.25 }) + '"/>' +
    P('M118 300 C122 240 124 170 127 118 L133 118 C136 170 138 240 142 300 Z', K.grad('l', ['#ffe27a', '#f0641e'], { x1: 0, y1: 0, x2: 0, y2: 1 }), 1.2) +
    P('M296 166 C304 140 312 116 326 102 L400 100 L400 214 L332 214 Z', K.body('#b89466', { k: 0.2 }), 1.6) +
    '<path d="M296 166 C304 140 312 116 326 102 L400 100 L400 214 L332 214 Z" fill="' + K.pat('stones', '#5a4026', { op: 0.3, s: 0.7 }) + '"/>' +
    '<path d="M0 100 L326 100 L326 102 C312 116 304 140 296 166 C290 158 282 150 270 146 C230 140 160 124 130 116 C100 124 60 140 0 142 Z" fill="' + K.grad('l', ['#6fb0e6', '#2f6fae']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M10 106 q8 -4 16 0 t16 0 M90 108 q8 -4 16 0 t16 0 M200 106 q8 -4 16 0 t16 0" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>' +
    P('M336 101 L355 62 L369 62 L392 101 Z', K.body('#7a5a46', { k: 0.25 }), 1.5) + '<ellipse cx="362" cy="62" rx="7" ry="2" fill="#ff8a1a"/>' + ash(362, 54, 0.32, '#9a9a9a') +
    '<path d="M350 238 C348 200 360 150 362 66" fill="none" stroke="#e0401a" stroke-width="4" stroke-dasharray="7 4" stroke-linecap="round"/>' +
    '<path d="M120 120 L116 112 L124 114 Z M140 120 L144 112 L136 114 Z" fill="#7a5a46"/>' +
    arr(108, 150, 62, 156, '#ffd23f', 3) + arr(156, 140, 214, 152, '#ffd23f', 3) + arr(316, 208, 344, 248, '#ffd23f', 3) +
    star(305, 182, 7) + star(323, 206, 7) + star(340, 230, 7) +
    T(40, 124, 'óceán', { s: 11, c: '#ffffff' }) +
    L(130, 117, 130, 44, 'óceánközépi hátság:\na lemezek távolodnak', 'middle') +
    L(60, 156, 16, 210, 'óceáni kőzetlemez', 'start') +
    L(126, 244, 112, 250, 'feltörő magma:\núj kéreg születik', 'end') +
    L(294, 165, 252, 206, 'mélytengeri árok', 'end') +
    L(324, 207, 296, 282, 'alábukó lemez:\nitt rengések vannak', 'end') +
    L(358, 64, 312, 52, 'vulkán', 'end') +
    L(392, 108, 396, 26, 'kontinentális\nlemez', 'end') +
    T(10, 292, 'köpeny (forró kőzet)', { s: 11.5, a: 'start' }),
    'Kőzetlemezek határa keresztmetszetben: óceánközépi hátság, alábukó lemez, mélytengeri árok, vulkán');

  /* ---------- 3. Egy vulkán belseje ---------- */
  function cone(k) {
    var xl = 30 + k * 22, xr = 370 - k * 22, yt = 78 + k * 18, cl = xl + (176 - xl) * 0.7, cr = xr - (xr - 224) * 0.7, cy = 205 - (205 - yt) * 0.35;
    return 'M' + xl + ' 205 Q' + f1(cl) + ' ' + f1(cy) + ' 176 ' + yt + ' L224 ' + yt + ' Q' + f1(cr) + ' ' + f1(cy) + ' ' + xr + ' 205 Z';
  }
  var layers = '', k;
  for (k = 1; k < 6; k++) layers += '<path d="' + cone(k) + '" fill="' + (k % 2 ? '#c9b08a' : '#7e6450') + '" stroke="' + INK + '" stroke-width=".8"/>';
  var p3 = K.svg(
    K.sky('#cfe6f7', '#f3f8fb') +
    '<rect y="205" width="400" height="95" fill="' + K.grad('l', ['#c2a27e', '#9a7a5c']) + '"/>' +
    '<path d="M0 230 H400 M0 252 H120 M280 252 H400 M0 284 H110 M290 284 H400" stroke="#6e5640" stroke-width="1" opacity=".6"/>' +
    '<rect y="205" width="400" height="95" fill="' + K.pat('stones', '#4a3626', { op: 0.18, s: 0.9 }) + '"/>' +
    ash(200, 76, 0.95, '#8e8e8e') + ash(176, 52, 0.85, '#9c9c9c') + ash(226, 40, 1.0, '#a8a8a8') +
    '<path d="' + cone(0) + '" fill="' + K.body('#7e6450', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="2"/>' + layers +
    '<ellipse cx="200" cy="262" rx="82" ry="27" fill="' + MAGMA() + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M150 262 q10 -6 20 0 t20 0 M210 270 q10 -6 20 0 t20 0" fill="none" stroke="#ffe9a0" stroke-width="1.5" opacity=".8"/>' +
    P('M192 240 C190 190 194 140 192 84 L208 84 C206 140 210 190 208 240 Z', K.grad('l', ['#ffe27a', '#f59a23', '#e0501e'], { x1: 0, y1: 0, x2: 0, y2: 1 }), 1.4) +
    P('M206 176 C230 168 256 158 278 148 L282 156 C260 166 234 176 208 186 Z', LAVA(), 1.2) +
    P('M266 156 L278 140 L290 140 L300 154 Z', K.body('#6e5444'), 1.4) + '<ellipse cx="284" cy="141" rx="6" ry="2" fill="#ff8a1a"/>' +
    P('M180 80 Q134 158 60 204 L82 204 Q144 160 186 84 Z', LAVA(), 1.3) +
    '<ellipse cx="200" cy="84" rx="25" ry="5" fill="' + K.grad('r', ['#fff2a0', '#ff8a1a']) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M196 82 Q150 30 118 60 M206 82 Q262 28 300 66" fill="none" stroke="#6a5a50" stroke-width="1" stroke-dasharray="3 3"/>' + bomb(118, 60, 6) + bomb(300, 66, 6) +
    L(236, 34, 292, 22, 'hamufelhő:\ngázok és hamu', 'start') +
    L(300, 66, 326, 84, 'vulkáni\nbomba', 'start') +
    L(184, 82, 110, 34, 'kráter', 'end') +
    L(112, 158, 60, 120, 'lávafolyás', 'middle') +
    L(322, 192, 352, 128, 'láva- és hamu-\nrétegek', 'middle') +
    L(286, 150, 330, 228, 'mellékkürtő', 'middle') +
    L(196, 172, 94, 228, 'kürtő', 'end') +
    L(150, 268, 88, 288, 'magmakamra', 'end') +
    L(300, 270, 345, 276, 'szilárd kőzet', 'middle'),
    'Egy rétegvulkán metszete: magmakamra, kürtő, mellékkürtő, kráter, lávafolyás, hamufelhő, vulkáni bombák, rétegek');

  /* ---------- 4. Miért tör ki? Szódásüveg és vulkán ---------- */
  function bub(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#ffffff" fill-opacity=".75" stroke="#4a4a4a" stroke-width=".9"/>'; }
  var bb = '', i;
  [[92, 250, 2], [108, 238, 2.5], [98, 222, 3], [112, 206, 3.5], [90, 196, 3], [104, 182, 4], [96, 166, 4.5], [108, 150, 5], [100, 134, 5]].forEach(function (b) { bb += bub(b[0], b[1], b[2]); });
  var vb = '';
  [[270, 262, 1.6], [300, 252, 1.6], [326, 266, 1.6], [286, 270, 1.4], [314, 258, 1.4], [200 + 98, 226, 2.2], [302, 204, 2.8], [297, 182, 3.4], [303, 160, 4], [298, 138, 4.6], [301, 116, 5.2]].forEach(function (b) { vb += bub(b[0], b[1], b[2]); });
  var p4 = K.svg(paper('#f7f1e6') +
    '<line x1="200" y1="14" x2="200" y2="290" stroke="#b9a88a" stroke-width="1.5" stroke-dasharray="6 5"/>' +
    T(100, 24, 'Felrázott szódásüveg', { w: 700 }) + T(300, 24, 'Vulkán', { w: 700 }) +
    P('M72 272 C70 230 72 186 78 168 C82 152 90 146 90 130 L90 118 L110 118 L110 130 C110 146 118 152 122 168 C128 186 130 230 128 272 Z', K.grad('l', ['#d8f2e0', '#9fd6b0', '#6fae86'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.8) +
    '<path d="M76 200 C76 186 78 176 82 168 C86 156 92 150 94 140 L106 140 C108 150 114 156 118 168 C122 176 124 186 124 200 L124 268 L76 268 Z" fill="#cfe9f7" opacity=".7"/>' + bb +
    '<path d="M80 180 C80 220 80 250 82 266" fill="none" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>' +
    K.cloud(100, 112, 0.55, '#ffffff') + K.cloud(84, 88, 0.45, '#ffffff') + K.cloud(118, 80, 0.5, '#ffffff') + K.cloud(98, 62, 0.42, '#ffffff') +
    '<circle cx="66" cy="54" r="3" fill="#cfe9f7" stroke="' + INK + '"/><circle cx="136" cy="48" r="3" fill="#cfe9f7" stroke="' + INK + '"/><circle cx="56" cy="80" r="2.4" fill="#cfe9f7" stroke="' + INK + '"/>' +
    '<g transform="rotate(30 160 72)"><rect x="150" y="66" width="22" height="12" rx="2" fill="' + K.body('#d9534f') + '" stroke="' + INK + '" stroke-width="1.4"/></g>' +
    '<rect x="201" y="186" width="198" height="113" fill="' + K.grad('l', ['#c2a27e', '#9a7a5c']) + '"/>' +
    P('M216 188 Q262 176 290 100 L310 100 Q338 176 384 188 Z', K.body('#7e6450', { k: 0.2 }), 1.8) +
    '<ellipse cx="300" cy="258" rx="62" ry="24" fill="' + MAGMA() + '" stroke="' + INK + '" stroke-width="1.8"/>' +
    P('M293 236 C291 190 295 140 293 102 L307 102 C305 140 309 190 307 236 Z', K.grad('l', ['#ffe27a', '#f59a23', '#e0501e'], { x1: 0, y1: 0, x2: 0, y2: 1 }), 1.3) + vb +
    ash(300, 92, 0.6, '#8e8e8e') + ash(286, 66, 0.5, '#9e9e9e') + ash(316, 58, 0.5, '#aaaaaa') +
    '<path d="M296 98 C286 80 276 72 262 70 M304 98 C314 80 326 74 340 74" fill="none" stroke="#ff8a1a" stroke-width="3.5" stroke-linecap="round"/>' +
    L(110, 120, 150, 108, 'kupak le:\nnyomás csökken', 'start') +
    L(104, 182, 136, 170, 'buborékok\nnőnek', 'start') +
    L(86, 60, 40, 36, 'kifut a hab', 'start') +
    L(268, 256, 208, 216, 'magma:\nolvadt kőzet\n+ gázok', 'start') +
    L(306, 140, 326, 124, 'gázok\ntágulnak', 'start') +
    L(286, 66, 236, 52, 'kitörés', 'end'),
    'Összehasonlítás: a felrázott szódásüvegből kifut a hab, a vulkánban a magma gázbuborékai tágulnak és kitörést okoznak');

  /* ---------- 5. Vulkánfajták ---------- */
  var p5 = K.svg(K.sky('#d9ecf9', '#f6fafc') +
    '<rect y="200" width="400" height="100" fill="' + K.grad('l', ['#e9dcc0', '#d6c29c']) + '"/><line x1="0" y1="200" x2="400" y2="200" stroke="' + INK + '" stroke-width="1.5"/>' +
    P('M4 200 C40 188 58 170 70 167 L84 167 C96 170 114 188 150 200 Z', K.body('#5e4a40', { k: 0.25 }), 1.6) +
    '<path d="M76 168 C70 176 56 186 30 196 M80 168 C88 178 104 188 126 196 M77 168 C78 180 76 190 72 199" fill="none" stroke="#f07a1a" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M76 168 C70 176 56 186 30 196 M80 168 C88 178 104 188 126 196 M77 168 C78 180 76 190 72 199" fill="none" stroke="#ffd34d" stroke-width="1.2" stroke-linecap="round"/>' +
    P('M138 200 Q190 192 199 82 L213 82 Q222 192 274 200 Z', K.body('#7e6450', { k: 0.22 }), 1.8) +
    '<path d="M152 200 Q194 188 201 100 M164 200 Q198 186 203 118 M260 200 Q218 188 211 100 M248 200 Q214 186 209 118" fill="none" stroke="#c9b08a" stroke-width="2.2" opacity=".9"/>' +
    '<path d="M199 82 L213 82 L210 92 L202 92 Z" fill="#f4f4f4" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M199 82 C192 92 196 98 190 104 L196 106 C200 98 204 94 206 88 C210 96 216 98 222 104 L226 100 C218 92 216 88 213 82 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1"/>' +
    ash(206, 74, 0.5, '#a3a3a3') +
    P('M290 200 L316 148 L346 148 L372 200 Z', K.body('#5a3a2e', { k: 0.25 }), 1.8) +
    '<path d="M290 200 L316 148 L346 148 L372 200 Z" fill="' + K.pat('dots', '#1d1410', { op: 0.5 }) + '"/>' +
    '<path d="M316 148 Q331 166 346 148" fill="#3a2620" stroke="' + INK + '" stroke-width="1.4"/>' +
    T(76, 228, 'Pajzsvulkán', { w: 700 }) + T(76, 245, 'pl. Mauna Loa (Hawaii)', { s: 11 }) +
    T(206, 228, 'Rétegvulkán', { w: 700 }) + T(206, 245, 'pl. Fudzsi, Vezúv', { s: 11 }) +
    T(331, 228, 'Salakkúp', { w: 700 }) + T(331, 245, 'pl. Paricutín (Mexikó)', { s: 11 }) +
    L(40, 192, 50, 140, 'lankás oldal,\nhíg láva', 'start') +
    L(150, 199, 128, 270, 'meredek kúp: láva- és\nhamurétegek', 'middle') +
    L(213, 86, 260, 60, 'havas csúcs', 'start') +
    L(331, 156, 345, 112, 'nagy kráter', 'middle') +
    L(360, 186, 340, 270, 'laza salakdarabok', 'middle'),
    'Három vulkánfajta: lapos pajzsvulkán, meredek rétegvulkán és kis salakkúp');

  /* ---------- 6. Láva és vulkáni kőzetek ---------- */
  var ropes = '';
  for (i = 0; i < 6; i++) ropes += '<path d="M' + (40 + i * 16) + ' 66 q-10 14 0 28 q10 14 0 28" fill="none" stroke="#3a2a22" stroke-width="1.6" opacity=".7"/>';
  var p6 = K.svg(paper('#f6efe6') +
    P('M10 140 C10 70 40 50 90 52 C130 54 150 60 170 70 L170 140 Z', K.grad('l', ['#6a5a52', '#3d322c']), 1.6) + ropes +
    '<path d="M24 100 C60 96 100 108 150 100" fill="none" stroke="#ff7a1a" stroke-width="2.5" opacity=".9"/>' +
    P('M170 140 L170 70 C200 62 220 54 240 58 C250 50 268 54 270 64 C282 60 292 70 290 82 C298 92 296 110 290 120 L290 140 Z', K.grad('l', ['#5a4a44', '#2f2622']), 1.6) +
    P('M186 80 l14 -6 l10 8 l-6 12 l-14 2 Z M220 70 l14 -4 l8 10 l-8 10 l-14 -2 Z M246 92 l14 -2 l6 12 l-10 8 l-12 -6 Z M196 112 l12 -4 l10 8 l-6 10 l-14 -2 Z M262 72 l10 2 l2 10 l-10 4 Z', '#4a3c36', 1) +
    '<path d="M200 94 L214 98 M232 82 L246 92 M220 120 L240 112" stroke="#ff7a1a" stroke-width="2.2" stroke-linecap="round"/>' +
    '<rect x="10" y="138" width="280" height="6" fill="#8f7656"/>' +
    '<rect x="306" y="20" width="16" height="114" rx="8" fill="#fff" stroke="' + INK + '" stroke-width="1.6"/><circle cx="314" cy="138" r="13" fill="#d9442a" stroke="' + INK + '" stroke-width="1.6"/><rect x="310" y="40" width="8" height="96" fill="#d9442a"/>' +
    '<path d="M322 40 h8 M322 60 h6 M322 80 h8 M322 100 h6 M322 120 h8" stroke="' + INK + '" stroke-width="1.2"/>' +
    T(334, 44, '1200 °C', { s: 11, a: 'start' }) + T(334, 124, '700 °C', { s: 11, a: 'start' }) + T(364, 82, 'a láva\nhőmérséklete', { s: 11 }) +
    '<rect x="0" y="246" width="400" height="54" fill="' + K.grad('l', ['#d9c4a0', '#bfa47a']) + '"/><line x1="0" y1="246" x2="400" y2="246" stroke="' + INK + '" stroke-width="1.4"/>' +
    K.shadow(70, 250, 46, 5) + P('M30 248 L34 196 L52 186 L72 190 L90 184 L108 194 L110 248 Z', K.body('#55575c', { k: 0.25 }), 1.6) +
    '<path d="M52 186 L52 248 M72 190 L72 248 M90 184 L90 248 M34 196 L52 200 L72 204 L90 198 L108 206" fill="none" stroke="#2b2b2b" stroke-width="1"/>' +
    K.shadow(196, 250, 40, 5) + P('M160 248 L168 214 L194 196 L222 206 L232 248 Z', K.grad('l', ['#4a4a5a', '#0d0d14'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.6) +
    '<path d="M172 222 L190 206 M180 232 L200 214" stroke="#ffffff" stroke-width="2.2" opacity=".75" stroke-linecap="round"/><path d="M194 196 L200 230 L232 248 M168 214 L200 230" fill="none" stroke="#5a5a6a" stroke-width="1"/>' +
    '<path d="M286 172 L290 248 L362 248 L366 172 Z" fill="#e6f3fb" fill-opacity=".6" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M288 200 L364 200 L362 246 L290 246 Z" fill="' + K.grad('l', ['#9fd0ee', '#5aa4d6']) + '" opacity=".85"/>' +
    P('M304 202 C302 190 318 182 330 186 C344 182 352 194 348 202 C344 210 312 212 304 202 Z', '#efe7d6', 1.4) +
    '<path d="M304 202 C302 190 318 182 330 186 C344 182 352 194 348 202 C344 210 312 212 304 202 Z" fill="' + K.pat('dots', '#8a7a5a', { op: 0.7, s: 0.6 }) + '"/>' +
    L(70, 70, 40, 30, 'kötélláva:\nsima, ráncos', 'middle') +
    L(232, 62, 230, 24, 'tömbláva: darabos', 'middle') +
        L(70, 216, 60, 160, 'bazalt\n(oszlopos)', 'middle') +
    L(196, 222, 196, 164, 'obszidián:\nvulkáni üveg', 'middle') +
    L(330, 198, 330, 262, 'horzsakő: úszik!', 'middle') +
    T(150, 292, 'Amikor a láva kihűl, kőzet lesz belőle.', { s: 11.5 }),
    'Kötélláva és tömbláva, hőmérő 700 és 1200 °C között, valamint bazalt, obszidián és vízen úszó horzsakő');

  /* ---------- 7. Vezúv és Pompeji ---------- */
  var cols = '';
  [60, 92, 124, 156].forEach(function (x, j) { var h = j === 2 ? 62 : 84; cols += '<rect x="' + x + '" y="' + (270 - h) + '" width="14" height="' + h + '" fill="' + K.grad('l', ['#fffaf0', '#e2d4b8', '#bfae8e'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="' + INK + '" stroke-width="1.3"/><rect x="' + (x - 4) + '" y="' + (264 - h) + '" width="22" height="7" fill="#efe4cc" stroke="' + INK + '" stroke-width="1.2"/>'; });
  var p7 = K.svg(K.sky('#f4c58e', '#fdf0da') +
    ash(268, 70, 1.0, '#8a8a8a') + ash(240, 44, 0.8, '#9a9a9a') + ash(296, 36, 0.9, '#a8a8a8') +
    P('M120 214 C170 190 220 110 248 84 L262 92 L276 84 C304 112 340 180 400 200 L400 300 L120 300 Z', K.body('#8a6a56', { k: 0.22 }), 1.8) +
    '<path d="M248 84 L262 92 L276 84" fill="none" stroke="#ff8a1a" stroke-width="3"/>' +
    K.ground(262, { c: '#b9a27a', pat: 'sand' }) +
    '<rect x="52" y="186" width="124" height="10" fill="#efe4cc" stroke="' + INK + '" stroke-width="1.3"/>' + cols +
    '<path d="M196 270 L196 236 L240 236 L240 270" fill="#e2d4b8" stroke="' + INK + '" stroke-width="1.3"/><path d="M206 270 L206 252 Q218 240 230 252 L230 270" fill="#6a5a4a" stroke="' + INK + '" stroke-width="1.2"/>' +
    L(262, 94, 330, 120, 'Vezúv', 'start') + L(108, 196, 60, 150, 'Pompeji romjai', 'middle'),
    'A Vezúv és Pompeji oszlopos romjai');

  /* ---------- 8. A földrengés ---------- */
  function xf(y) { return 175 - (y - 125) * 25 / 130; }
  function bandL(a, b, c) { return '<polygon points="30,' + a + ' ' + f1(xf(a)) + ',' + a + ' ' + f1(xf(b)) + ',' + b + ' 30,' + b + '" fill="' + c + '" stroke="' + INK + '" stroke-width=".9"/>'; }
  function bandR(a, b, c) { return '<polygon points="' + f1(xf(a)) + ',' + a + ' 300,' + a + ' 300,' + b + ' ' + f1(xf(b)) + ',' + b + '" fill="' + c + '" stroke="' + INK + '" stroke-width=".9"/>'; }
  var BC = ['#9a7a4a', '#d8b27a', '#b98d5e', '#8e6c52', '#a9a093'];
  var bl = [125, 140, 170, 200, 228, 255], br = [137, 152, 182, 212, 240, 255];
  var blocks = '';
  for (i = 0; i < 5; i++) { blocks += bandL(bl[i], bl[i + 1], BC[i]); if (br[i] < 255) blocks += bandR(br[i], Math.min(br[i + 1], 255), BC[i]); }
  var p8 = K.svg(paper('#f3f6f9') +
    '<polygon points="300,137 350,97 350,215 300,255" fill="' + K.grad('l', ['#a6835e', '#6e5640']) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M300 152 L350 112 M300 182 L350 142 M300 212 L350 172 M300 240 L350 200" stroke="#4a3626" stroke-width="1" opacity=".7"/>' +
    blocks +
    '<polygon points="30,125 175,125 225,85 80,85" fill="' + K.grad('l', ['#a9cf7a', '#7fae56']) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<polygon points="30,125 175,125 225,85 80,85" fill="' + K.pat('grass', '#3f6a2a', { op: 0.5 }) + '"/>' +
    '<polygon points="175,125 225,85 225,97 175,137" fill="#8e6c52" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<polygon points="175,137 300,137 350,97 225,97" fill="' + K.grad('l', ['#a9cf7a', '#7fae56']) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<polygon points="175,137 300,137 350,97 225,97" fill="' + K.pat('grass', '#3f6a2a', { op: 0.5 }) + '"/>' +
    '<polygon points="52,112 200,112 210,104 62,104" fill="#6f6f72" stroke="' + INK + '" stroke-width="1"/><path d="M60 108 H198" stroke="#fff" stroke-width="1" stroke-dasharray="6 5"/>' +
    '<polygon points="198,128 326,128 336,120 208,120" fill="#6f6f72" stroke="' + INK + '" stroke-width="1"/><path d="M206 124 H326" stroke="#fff" stroke-width="1" stroke-dasharray="6 5"/>' +
    '<g stroke="' + INK + '" stroke-width="1.1"><polygon points="100,98 116,98 116,88 108,81 100,88" fill="#f2e2c4"/><polygon points="98,89 108,79 118,89" fill="#c0392b"/>' +
    '<polygon points="262,116 278,116 278,106 270,99 262,106" fill="#f2e2c4" transform="rotate(8 270 108)"/><polygon points="260,107 270,97 280,107" fill="#c0392b" transform="rotate(8 270 108)"/></g>' +
    '<circle cx="158" cy="215" r="20" fill="none" stroke="#c0392b" stroke-width="1.4" stroke-dasharray="4 3"/><circle cx="158" cy="215" r="38" fill="none" stroke="#c0392b" stroke-width="1.4" stroke-dasharray="4 3" opacity=".8"/><circle cx="158" cy="215" r="58" fill="none" stroke="#c0392b" stroke-width="1.4" stroke-dasharray="4 3" opacity=".6"/>' +
    '<line x1="158" y1="210" x2="166" y2="126" stroke="#c0392b" stroke-width="1.4" stroke-dasharray="2 3"/>' +
    '<ellipse cx="166" cy="124" rx="9" ry="3.5" fill="none" stroke="#c0392b" stroke-width="2"/>' + star(158, 215, 9, '#ffd23f') +
    arr(150, 186, 156, 160, '#1d1d1d', 2.2) + arr(180, 170, 174, 196, '#1d1d1d', 2.2) +
    L(166, 122, 118, 42, 'epicentrum\n(a fészek fölött)', 'middle') +
    L(214, 94, 258, 40, 'vető (törésvonal)', 'start') +
    L(120, 108, 52, 64, 'elcsúszott út', 'middle') +
    L(158, 220, 86, 262, 'fészek\n(hipocentrum)', 'middle') +
    L(206, 200, 210, 274, 'rengéshullámok', 'middle') +
    L(262, 196, 362, 256, 'elcsúszott\nrétegek', 'middle'),
    'Földrengés tömbszelvényben: vető, fészek, epicentrum, rengéshullámok, elcsúszott rétegek és út');

  /* ---------- 9. Szeizmográf ---------- */
  var coil = 'M220 62';
  for (i = 0; i < 8; i++) coil += ' L' + (i % 2 ? 212 : 228) + ' ' + (68 + i * 6);
  coil += ' L220 116';
  var rows = '';
  [134, 150, 182, 198].forEach(function (y) { rows += '<path d="M268 ' + y + ' H348" stroke="#3a6fb0" stroke-width="1.2"/>'; });
  var p9 = K.svg(paper('#f5f1e8') +
    '<rect x="0" y="252" width="400" height="48" fill="' + K.grad('l', ['#b89a76', '#977a5a']) + '"/><rect x="0" y="252" width="400" height="48" fill="' + K.pat('hatch', '#5a4026', { op: 0.35 }) + '"/><line x1="0" y1="252" x2="400" y2="252" stroke="' + INK + '" stroke-width="1.5"/>' +
    P('M34 238 L366 238 L366 252 L34 252 Z', K.body('#6f6f78'), 1.6) +
    P('M70 238 L70 54 L92 54 L92 238 Z', K.body('#8a8a94', { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6) +
    P('M70 50 L236 50 L236 62 L70 62 Z', K.body('#8a8a94'), 1.6) +
    '<path d="' + coil + '" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/>' +
    P('M196 116 L244 116 L244 164 L196 164 Z', K.body('#5a5a66', { k: 0.3 }), 1.8) + T(220, 145, '5 kg', { s: 12, w: 700, c: '#ffffff' }) +
    '<path d="M244 156 L268 166" stroke="' + INK + '" stroke-width="2.4"/><polygon points="266,163 272,168 265,169" fill="#c0392b" stroke="' + INK + '" stroke-width=".8"/>' +
    '<path d="M300 238 L292 214 M330 238 L338 214" stroke="' + INK + '" stroke-width="3"/>' +
    '<rect x="262" y="122" width="92" height="92" rx="6" fill="' + K.grad('l', ['#ffffff', '#ece6d6', '#cfc6b0'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="' + INK + '" stroke-width="1.8"/>' +
    '<ellipse cx="262" cy="168" rx="6" ry="46" fill="#d8d0bc" stroke="' + INK + '" stroke-width="1.4"/>' + rows +
    '<path d="M268 166 H284 L288 156 L292 180 L296 146 L300 188 L304 152 L308 176 L312 160 L316 170 H348" fill="none" stroke="#c0392b" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M358 140 C368 156 368 180 358 196" fill="none" stroke="' + INK + '" stroke-width="1.6"/>' + arr(362, 188, 357, 198, INK, 1.6) +
    arr(150, 274, 110, 274, '#c0392b', 3) + arr(170, 274, 210, 274, '#c0392b', 3) +
    L(81, 120, 36, 96, 'keret: együtt\nrázkódik a földdel', 'start') +
    L(228, 88, 262, 100, 'rugó', 'start') +
    L(198, 150, 140, 190, 'nehéz súly:\nszinte helyben marad', 'middle') +
    L(256, 160, 250, 210, 'toll', 'middle') +
    L(320, 122, 330, 80, 'forgó henger\npapírral', 'middle') +
    L(300, 184, 380, 228, 'szeizmogram', 'end') +
    T(160, 293, 'a talaj rázkódik', { s: 11.5, w: 700 }),
    'Hagyományos szeizmográf: keret, rugó, nehéz súly, toll, forgó henger és a szeizmogram');

  /* ---------- 10. Cunami ---------- */
  var p10 = K.svg(K.sky('#cfe8fb', '#f4f9fd') +
    '<path d="M0 92 C20 92 40 84 70 84 C100 84 118 92 140 92 C160 92 180 86 200 86 C220 86 236 92 250 92 C268 92 280 88 290 60 C296 40 312 30 328 36 C318 42 312 52 318 66 L338 92 L338 300 L0 300 Z" fill="' + K.grad('l', ['#6fb0e6', '#2a5f9a', '#1d3f6a']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M290 60 C296 40 312 30 328 36 C318 42 312 52 318 66" fill="#ffffff" opacity=".85"/>' +
    P('M0 262 L94 262 L94 250 L230 250 C270 240 300 180 330 120 L350 92 L400 92 L400 300 L0 300 Z', K.grad('l', ['#d8c08e', '#a8885e']), 1.6) +
    '<path d="M0 262 L94 262 L94 250 L230 250" fill="none" stroke="#7a5a3a" stroke-width="1"/>' +
    '<rect x="350" y="62" width="50" height="30" fill="' + K.grad('l', ['#b9d98a', '#8ab45a']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<g stroke="' + INK + '" stroke-width="1.1"><rect x="362" y="72" width="14" height="12" fill="#f2e2c4"/><polygon points="360,73 369,65 378,73" fill="#c0392b"/></g>' +
    '<path d="M390 92 L392 66" stroke="#7a5233" stroke-width="3"/><path d="M392 66 c-8 -6 -16 -2 -20 4 M392 66 c8 -6 16 -2 20 4 M392 66 c-4 -8 -10 -12 -16 -12 M392 66 c4 -8 10 -12 14 -12" fill="none" stroke="#3f7a2e" stroke-width="3" stroke-linecap="round"/>' +
    star(90, 272, 9, '#ffd23f') + arr(80, 262, 80, 240, '#ffd23f', 2.6) + arr(110, 236, 110, 218, '#ffd23f', 2.6) +
    '<g transform="translate(200 84)" stroke="' + INK + '" stroke-width="1.2"><path d="M-16 0 L16 0 L12 7 L-12 7 Z" fill="#c0392b"/><line x1="0" y1="0" x2="0" y2="-20"/><polygon points="1,-19 12,-6 1,-6" fill="#fff"/></g>' +
    arr(130, 104, 186, 104, '#ffffff', 2.2) + arr(250, 110, 280, 100, '#ffffff', 2.2) +
    L(94, 252, 104, 196, 'a tengerfenék\nmegemelkedik', 'middle') +
    L(150, 92, 120, 30, 'mély víz: akár 800 km/h,\nde alig 1 m magas', 'middle') +
    L(204, 74, 240, 46, 'a hajó alig érzi', 'start') +
    L(316, 46, 330, 140, 'sekély víz: lelassul\nés magasra nő', 'middle') +
    L(370, 78, 386, 30, 'part', 'middle') +
    T(150, 292, 'a rengés fészke a tengerfenék alatt', { s: 11.5, c: '#1d1d1d' }),
    'A cunami: a tengerfenék megemelkedik, a hullám a mély vízen gyors és alacsony, a part közelében lassul és magasra nő');

  /* ---------- 11. Magyarország ---------- */
  function MP(lon, lat) { return [20 + (lon - 16) * 52, 40 + (48.7 - lat) * 76]; }
  function vmark(lon, lat, t, a) {
    var q = MP(lon, lat), x = f1(q[0]), y = f1(q[1]);
    return '<polygon points="' + x + ',' + f1(q[1] - 8) + ' ' + f1(q[0] + 8) + ',' + f1(q[1] + 5) + ' ' + f1(q[0] - 8) + ',' + f1(q[1] + 5) + '" fill="#8a5a3a" stroke="' + INK + '" stroke-width="1.2"/>' +
      T(+f1(q[0] + (a === 'end' ? -11 : 11)), +f1(q[1] + 4), t, { s: 12, a: a || 'start', w: 700 });
  }
  function qmark(lon, lat, t, a) { var q = MP(lon, lat); return star(+f1(q[0]), +f1(q[1]), 9, '#e8402a') + T(+f1(q[0] + (a === 'end' ? -11 : 11)), +f1(q[1] + 4), t, { s: 12, a: a || 'start', w: 700 }); }
  var p11 = K.svg(paper('#f4f7f9') + K.huMap([], { fill: '#e9f0d8' }) +
    vmark(17.49, 46.80, 'Badacsony', 'end') + vmark(17.10, 47.26, 'Ság-hegy', 'end') + vmark(19.84, 48.17, 'Somoskő', 'end') + vmark(20.01, 47.87, 'Mátra', 'start') + vmark(21.38, 48.13, 'Tokaji-hegy', 'start') +
    qmark(18.12, 47.76, 'Komárom, 1763', 'start') + qmark(19.09, 47.35, 'Dunaharaszti, 1956', 'start') +
    T(200, 22, 'Kialudt vulkánok és erős földrengések', { w: 700 }) +
    '<rect x="290" y="236" width="106" height="56" rx="6" fill="#ffffff" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<polygon points="302,248 310,261 294,261" fill="#8a5a3a" stroke="' + INK + '" stroke-width="1.2"/>' + T(316, 259, 'kialudt vulkán', { s: 11, a: 'start' }) +
    star(302, 278, 8, '#e8402a') + T(316, 282, 'földrengés', { s: 11, a: 'start' }),
    'Magyarország térképe a kialudt vulkáni hegyekkel és a két legismertebb földrengés helyével');

  /* ---------- 12. Óriás vulkánok ---------- */
  var p12 = K.svg(K.sky('#e9f2fb', '#fbf7ee') +
    '<path d="M0 50 H400 M0 150 H400 M0 250 H400" stroke="#b9c4d0" stroke-width="1" stroke-dasharray="4 4"/>' +
    T(4, 46, '22 km', { s: 10, a: 'start' }) + T(4, 146, '12 km', { s: 10, a: 'start' }) +
    '<rect x="0" y="210" width="190" height="60" fill="' + K.grad('l', ['#7fb8e6', '#2f6fae']) + '"/>' +
    P('M40 270 L58 196 L68 206 L80 182 L92 200 L104 192 L122 270 Z', K.body('#8a8a96'), 1.5) + '<path d="M72 196 L80 182 L88 194 L82 192 Z" fill="#fff"/>' +
    P('M100 270 C126 250 140 190 152 168 L162 168 C176 190 186 250 196 270 Z', K.body('#6e5444', { k: 0.25 }), 1.5) +
    '<line x1="0" y1="210" x2="190" y2="210" stroke="#1d4f8a" stroke-width="1.6"/>' + T(6, 222, 'tengerszint', { s: 10, a: 'start', c: '#ffffff' }) +
    P('M196 270 C240 240 262 70 288 52 L310 52 C330 70 356 240 400 262 L400 270 Z', K.body('#c0643a', { k: 0.25 }), 1.6) +
    '<path d="M288 52 Q299 60 310 52" fill="#8a3a1a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<line x1="0" y1="270" x2="400" y2="270" stroke="' + INK + '" stroke-width="1.6"/>' +
    L(70, 192, 12, 120, 'Mount Everest:\n8,8 km', 'start') +
    L(156, 170, 150, 104, 'Mauna Kea:\n10,2 km a\ntengerfenéktől', 'middle') +
    L(304, 54, 330, 34, 'Olympus Mons (Mars):\nkb. 22 km', 'middle') +
    T(200, 290, 'Magasságok összehasonlítása (a talpuktól mérve)', { s: 11.5 }),
    'Magasság-összehasonlítás: Mount Everest 8,8 km, Mauna Kea a tengerfenéktől 10,2 km, a marsi Olympus Mons kb. 22 km');

  S.addFuzet({
    id: 'vulkanok',
    order: 9,
    title: 'Vulkánok és földrengések',
    icon: '🌋',
    color: '#a8401f',
    blurb: 'Mi rejtőzik a lábunk alatt? Tüzes hegyek, mozgó kőzetlemezek, remegő föld és óriáshullámok.',
    cover: cover,
    links: [
      { href: '#/felfedezo/vulkan', label: '🌋 A vulkán – modell' },
      { href: '#/felfedezo/fold', label: '🌍 A Föld szerkezete – modell' },
      { href: '#/lecke/foldrajz/fold-szerkezete', label: '🗺️ A Föld szerkezete – földrajz lecke' },
      { href: '#/fuzetek/oceanok', label: '🌊 Füzet: Óceánok és tengerek' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Mi van a Föld belsejében?',
        text: [
          'A Föld olyan, mint egy őszibarack. Kívül van a vékony **kéreg** – ezen élünk mi. A szárazföldek alatt vastagabb, az óceánok alatt vékonyabb.',
          'Alatta a **köpeny** következik: forró kőzet, ami nagyon-nagyon lassan áramlik, mint a sűrű gyurma. Legbelül a **mag** van, ami főleg vasból áll. A külső része folyékony, a belső része szilárd.',
          'Senki sem járt még a Föld belsejében. A kutatók a földrengések hullámaiból tudják, mi van odalent.'
        ],
        art: p1, caption: 'A Föld szelete: kéreg, köpeny, külső mag, belső mag (a kéreg vastagsága a rajzon nagyítva).',
        tudtad: 'A Föld középpontja kb. 6370 km mélyen van. Ha lefelé lehetne autózni 100 km/h-val, több mint 2,5 napig tartana az út.',
        extra: 'A belső mag azért szilárd, bár forróbb a külső magnál, mert ott óriási a nyomás. A Föld mágneses terét a folyékony külső mag áramlásai keltik.'
      },
      {
        type: 'abra', title: 'A kőzetlemezek határai',
        art: p2, caption: 'Ahol a lemezek távolodnak, új kéreg születik; ahol az egyik a másik alá bukik, ott vulkánok és rengések vannak.',
        text: [
          'A Föld kérge nem egyetlen darab, hanem óriási **kőzetlemezekből** áll, mint egy összerakott kirakós. A lemezek évente néhány centiméterrel mozdulnak el – nagyjából olyan lassan, ahogy a körmöd nő.',
          'A legtöbb vulkán és földrengés a lemezek **határán** van, ahol a lemezek távolodnak, ütköznek vagy elcsúsznak egymás mellett.'
        ],
        extra: 'A lemezek mozgását a köpeny lassú áramlása és az alábukó lemez saját súlya hajtja. A Csendes-óceánt körülvevő „Tűzgyűrűben” van a Föld működő vulkánjainak nagy része.'
      },
      {
        type: 'abra', title: 'Egy vulkán belseje',
        art: p3, caption: 'Egy rétegvulkán metszete. A magma a magmakamrából a kürtőn át jut a felszínre.',
        text: [
          'Mélyen a vulkán alatt van a **magmakamra**, tele olvadt kőzettel. Kitöréskor a magma a **kürtőn** át felszalad a **kráterig**. Ami kifolyik, az a **láva**; ami szétporlad, az a **vulkáni hamu**.',
          'A rétegvulkán sok-sok kitörés láva- és hamurétegeiből épül fel, mint egy torta.'
        ]
      },
      {
        type: 'kerdes', title: 'Miért tör ki a vulkán?',
        text: [
          'A magmában sok gáz van feloldva – ugyanúgy, ahogy a szódában a buborékok. Amíg a magma mélyen van, a nagy nyomás miatt a gáz oldva marad.',
          'Ahogy a magma felfelé nyomul, csökken a nyomás. A gázból **buborékok** lesznek, amelyek egyre nagyobbra nőnek, és kifelé lökik a magmát – pont úgy, mint amikor egy felrázott szódásüveget kinyitsz.',
          'Ha a magma híg, a gáz könnyen távozik, és a láva csendesen folyik. Ha a magma sűrű, a gáz bennreked, és a vulkán **robbanásszerűen** tör ki.'
        ],
        art: p4, caption: 'A szódásüveg és a vulkán ugyanúgy működik: a nyomás csökken, a buborékok kitágulnak.',
        tudtad: 'A vulkánok főleg vízgőzt fújnak ki, de szén-dioxid és kénes gázok is vannak benne – ezért van a kitörésnek „záptojásszaga”.'
      },
      {
        type: 'kerdes', title: 'Milyen vulkánok vannak?',
        text: [
          'A **pajzsvulkánok** híg lávából épülnek: a láva messzire folyik, ezért a hegy lapos és nagyon széles, mint egy lefektetett pajzs.',
          'A **rétegvulkánok** meredek kúpok. Sűrű láva és hamu rétegei váltakoznak bennük. Ilyen a japán Fudzsi és az olasz Vezúv.',
          'A **salakkúpok** kicsik és meredekek: a kilövellt lávadarabok kihűlve salakként hullanak vissza a kürtő köré.'
        ],
        art: p5, caption: 'Pajzsvulkán, rétegvulkán és salakkúp (nem méretarányos).',
        tudtad: 'A mexikói Paricutín vulkán 1943-ban egy kukoricaföld közepén született, és egy év alatt több mint 300 méter magasra nőtt.'
      },
      {
        type: 'kerdes', title: 'Mi lesz a lávából?',
        text: [
          'A láva nagyon forró: kb. **700 és 1200 °C** közötti. A híg láva sima, ráncos **kötélláva** lesz, a sűrűbb láva darabos **tömbláva**.',
          'Ahogy kihűl, kőzet lesz belőle. A lassan hűlő lávából a sötét **bazalt** lesz, gyakran szép oszlopokkal. A hirtelen hűlő lávából fekete, üvegszerű **obszidián** lehet.',
          'A gázbuborékokkal teli habos lávából **horzsakő** lesz – annyi benne a lyuk, hogy úszik a vízen!'
        ],
        art: p6, caption: 'Kötélláva, tömbláva és három vulkáni kőzet: bazalt, obszidián, horzsakő.',
        tudtad: 'Az ókorban az obszidiánból nagyon éles késeket és nyílhegyeket készítettek.'
      },
      {
        type: 'idovonal', title: 'Híres kitörések és rengések',
        text: ['Néhány esemény, amelyről a mai napig sokat tanulnak a kutatók.'],
        art: p7, caption: 'A Vezúv és Pompeji romjai.',
        items: [
          { y: 'i. sz. 79', t: 'A **Vezúv** kitörése hamuval temeti be **Pompejit**. A régészek ma is ásnak ott.' },
          { y: '1815', t: 'Az indonéz **Tambora** kitörése – az emberiség írott történelmének legnagyobb kitörése. 1816 lett az „év nyár nélkül”.' },
          { y: '1883', t: 'A **Krakatau** robbanását kb. 4800 km-re is hallották.' },
          { y: '1960', t: 'Chilében a valaha mért legerősebb földrengés: **9,5-ös** erősségű.' },
          { y: '1980', t: 'Az amerikai **Mount St. Helens** oldala kirobban.' },
          { y: '2010', t: 'Az izlandi **Eyjafjallajökull** hamufelhője miatt napokig nem repültek a repülők Európa nagy részén.' }
        ]
      },
      {
        type: 'abra', title: 'Mi történik földrengéskor?',
        art: p8, caption: 'A rengés a fészekben indul, a felszínen az epicentrumban a legerősebb.',
        text: [
          'A kőzetlemezek nem csúsznak simán: összeakadnak, és a kőzetben feszültség gyűlik, mint egy megfeszített gumiban. Egyszer csak a kőzet a **vető** mentén hirtelen elmozdul – ez a földrengés.',
          'A rengés helye a mélyben a **fészek**, a fölötte lévő pont a felszínen az **epicentrum**. Innen indulnak szét a rengéshullámok.'
        ],
        tudtad: 'Földrengéskor bent a házban: **bújj** egy erős asztal alá, **takard** a fejed, és **kapaszkodj**, amíg a remegés el nem múlik. Ablaktól, polctól maradj távol!'
      },
      {
        type: 'kerdes', title: 'Hogyan mérik a földrengést?',
        text: [
          'A rengést **szeizmográffal** mérik. A régi szeizmográfban egy nehéz súly függ egy rugón. Ha a föld megrázkódik, a keret mozog, de a súly a tehetetlensége miatt szinte helyben marad. A rajta lévő toll így „lerajzolja” a rezgést.',
          'A rengés erősségét a **magnitúdóval** adják meg. Egy egész számmal nagyobb rengés kb. **32-szer** annyi energiát szabadít fel. A 3-as rengést alig érezzük, a 7-es nagyon pusztító.'
        ],
        art: p9, caption: 'Egy hagyományos szeizmográf. Ma már elektronikus érzékelők mérnek, és számítógép rajzolja a görbét.',
        extra: 'A magnitúdó logaritmikus skála: egy egységnyi növekedés a kitérés tízszeresét és kb. 10^1,5 ≈ 31,6-szoros energiát jelent. A régi Richter-skála helyett ma főleg a momentum-magnitúdót használják.'
      },
      {
        type: 'kerdes', title: 'Mi az a cunami?',
        text: [
          'Ha a tenger alatt erős földrengés van, a tengerfenék egy darabja hirtelen megemelkedik, és megmozdítja a fölötte lévő hatalmas vízoszlopot. Így születik a **cunami**.',
          'A mély óceánon a cunami olyan gyors lehet, mint egy repülőgép (akár **800 km/h**), mégis alig látszik – a hajók észre sem veszik. A part közelében a sekély vízben **lelassul, és magasra nő**.',
          'Ha a tenger hirtelen messzire visszahúzódik a parttól, az figyelmeztető jel: azonnal magasabb helyre kell menni!'
        ],
        art: p10, caption: 'A cunami a mélyben gyors és lapos, a partnál lassú és magas.',
        tudtad: 'A „cunami” japán szó, jelentése: kikötői hullám.'
      },
      {
        type: 'kerdes', title: 'Vannak vulkánok Magyarországon?',
        text: [
          'Ma nincs működő vulkán Magyarországon, de régen sok volt! A Balaton-felvidék szép kúpos hegyei, például a **Badacsony**, néhány millió éve vulkánok voltak. A kemény bazalt megmaradt, a puhább kőzet lepusztult körülöttük – így lettek **tanúhegyek**.',
          'A **Mátra**, a **Tokaji-hegy** és a **Somoskő** bazaltorgonái is vulkáni eredetűek.',
          'Erős földrengés ritkán van nálunk. A legerősebb ismert az **1763-as komáromi** volt, de az **1956-os dunaharaszti** rengés is sok kárt okozott.'
        ],
        art: p11, caption: 'Néhány kialudt vulkáni hegyünk és a két legismertebb hazai földrengés helye.',
        tudtad: 'A Badacsony oldalán a bazalt hatszögletű oszlopokba hűlt – ezeket „kőorgonának” is hívják.'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🔴', t: 'A Naprendszer legnagyobb ismert vulkánja a Marson van: az **Olympus Mons** kb. 22 km magas – két és félszer olyan magas, mint a Mount Everest.' },
          { icon: '🌊', t: 'A hawaii **Mauna Kea** a tengerfenéktől mérve több mint 10 km magas. Nagyobbik része a víz alatt van.' },
          { icon: '🌋', t: 'A Földön kb. **1350** vulkán számít lehetséges működőnek – és sok-sok további rejtőzik az óceánok mélyén.' },
          { icon: '♨️', t: 'Izlandon a föld melegével fűtik a házak többségét, és a forró vízből áramot is termelnek.' }
        ],
        art: p12
      }
    ],
    quiz: [
      { q: 'Hogyan nevezzük a magmát, amikor kiömlik a Föld felszínére?', options: ['Kőzetlemez', 'Láva', 'Kéreg', 'Kráter'], answer: 1, explain: 'A felszínre kiömlő olvadt kőzet neve láva; a mélyben magmának hívjuk.' },
      { q: 'Mi a neve annak a pontnak a felszínen, amely közvetlenül a földrengés fészke fölött van?', options: ['Epicentrum', 'Kürtő', 'Magmakamra', 'Mélytengeri árok'], answer: 0, explain: 'Az epicentrum a fészek fölötti pont a felszínen; ott a legerősebb a rengés.' },
      { q: 'Melyik műszer rögzíti a föld rezgését egy görbe formájában?', options: ['Higrométer', 'Hőmérő', 'Szeizmográf', 'Magnetométer'], answer: 2, explain: 'A szeizmográf rajzolja meg a rengés görbéjét, a szeizmogramot.' },
      { q: 'Melyik ókori várost temette be hamuval a Vezúv kitörése i. sz. 79-ben?', options: ['Athént', 'Pompejit', 'Alexandriát', 'Spártát'], answer: 1, explain: 'A Vezúv hamuja temette be Pompejit, ezért maradt meg olyan jól.' },
      { q: 'Mi történik a cunamival, amikor a mély óceánból a part menti sekély vízbe ér?', options: ['Lelassul és magasra nő', 'Felgyorsul és eltűnik', 'Megfordul és visszamegy', 'Semmi sem változik'], answer: 0, explain: 'A sekély vízben a cunami lelassul, és az energiája miatt magasra tornyosul.' }
    ],
    stickers: {
      read: { name: 'Tüzes vulkán', svg: '<g><path d="M14 84 L40 34 L60 34 L86 84 Z" fill="#7e6450" stroke="#2b2b2b" stroke-width="2.5" stroke-linejoin="round"/><path d="M40 34 L60 34 L56 42 L44 42 Z" fill="#ff8a1a"/><path d="M44 36 C40 56 34 66 30 84 L40 84 C44 66 48 54 52 38 Z" fill="#f59a23" stroke="#2b2b2b" stroke-width="1.5"/><circle cx="40" cy="20" r="9" fill="#9a9a9a" stroke="#2b2b2b" stroke-width="1.5"/><circle cx="56" cy="16" r="10" fill="#aaaaaa" stroke="#2b2b2b" stroke-width="1.5"/><circle cx="66" cy="26" r="7" fill="#8e8e8e" stroke="#2b2b2b" stroke-width="1.5"/></g>' },
      quiz: { name: 'Szeizmográf', svg: '<g><rect x="12" y="26" width="76" height="48" rx="6" fill="#fffdf5" stroke="#2b2b2b" stroke-width="2.5"/><path d="M16 50 H34 L38 40 L42 62 L46 30 L50 70 L54 36 L58 58 L62 46 L66 54 H84" fill="none" stroke="#c0392b" stroke-width="3" stroke-linejoin="round"/><path d="M20 82 l8 -6 M80 82 l-8 -6" stroke="#2b2b2b" stroke-width="2.5"/></g>' }
    }
  });
})();
