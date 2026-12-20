/* „Miért? Hogyan?” képes füzet – Hogyan épül a ház, a híd és a torony? (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var BRICK = '#c4643a', CONC = '#b8b4aa', STEEL = '#5a7a9a', YEL = '#f0b429';
  function f1(n) { return (+n).toFixed(1); }
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, rx, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function C(x, y, r, f, sw) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#fbf6ea', mix(c || '#fbf6ea', -0.06)]) + '"/>'; }
  function arr(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  function water(y, c1, c2) { return '<rect x="0" y="' + y + '" width="400" height="' + (300 - y) + '" fill="' + K.grad('l', [c1 || '#7fb6de', c2 || '#3f7fb4']) + '"/><line x1="0" y1="' + y + '" x2="400" y2="' + y + '" stroke="' + INK + '" stroke-width="1.3"/>'; }
  function ripples(list, c) { return list.map(function (r) { return '<path d="M' + r[0] + ' ' + r[1] + ' q8 -4 16 0 t16 0" fill="none" stroke="' + (c || '#ffffff') + '" stroke-width="1.3" opacity=".8"/>'; }).join(''); }
  /* téglafal-téglalap mintával */
  function wall(x, y, w, h, c) { return R(x, y, w, h, K.body(c || BRICK, { k: 0.15 }), 0, 1.4) + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + K.pat('bricks', '#f4e6d0', { op: 0.85, w: 1.1 }) + '"/>'; }
  /* beton (szürke + homokszem-minta) */
  function conc(x, y, w, h) { return R(x, y, w, h, K.body(CONC, { k: 0.12 }), 0, 1.4) + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + K.pat('sand', '#6a665e', { op: 0.6 }) + '"/>'; }
  function earth(y, h) { return '<rect x="0" y="' + y + '" width="400" height="' + (h || 300 - y) + '" fill="' + K.grad('l', ['#a47a52', '#7a5636']) + '"/><rect x="0" y="' + y + '" width="400" height="' + (h || 300 - y) + '" fill="' + K.pat('stones', '#5a3a22', { op: 0.35 }) + '"/>'; }
  /* munkás védősisakban */
  function worker(x, y, h, c) {
    var k = h / 100;
    return K.human(x, y, h, { c: c || '#f08a24', p: '#2f4a7a', hair: '#4a3020' }) +
      '<path d="M' + f1(x - 8.5 * k) + ' ' + f1(y - 97 * k) + ' C' + f1(x - 8 * k) + ' ' + f1(y - 108 * k) + ' ' + f1(x + 8 * k) + ' ' + f1(y - 108 * k) + ' ' + f1(x + 8.5 * k) + ' ' + f1(y - 97 * k) + ' L' + f1(x + 11 * k) + ' ' + f1(y - 96 * k) + ' L' + f1(x - 11 * k) + ' ' + f1(y - 96 * k) + ' Z" fill="' + YEL + '" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<path d="M' + f1(x - 11 * k) + ' ' + f1(y - 66 * k) + ' H' + f1(x + 11 * k) + '" stroke="#e8f060" stroke-width="' + f1(3 * k) + '"/>';
  }
  /* toronydaru: (x, y) a torony talppontja, h a torony magassága; jib: gém hossza jobbra, cjib: ellengém balra, hook: a futómacska távolsága, drop: kötélhossz */
  function crane(x, y, h, jib, cjib, hook, drop, load) {
    var top = y - h, g = '', k, w = 14;
    for (k = 0; k < h - 4; k += 14) g += '<path d="M' + (x - w / 2) + ' ' + (y - k) + ' L' + (x + w / 2) + ' ' + (y - k - 14) + ' M' + (x + w / 2) + ' ' + (y - k) + ' L' + (x - w / 2) + ' ' + (y - k - 14) + '" stroke="#a8781a" stroke-width="1"/>';
    g = '<rect x="' + (x - w / 2) + '" y="' + top + '" width="' + w + '" height="' + h + '" fill="none" stroke="' + INK + '" stroke-width="1.6"/>' + g;
    g = '<path d="M' + (x - w / 2) + ' ' + top + ' V' + y + ' M' + (x + w / 2) + ' ' + top + ' V' + y + '" stroke="' + YEL + '" stroke-width="3"/>' + g;
    /* gém és ellengém */
    var jy = top - 10;
    g += '<path d="M' + (x - cjib) + ' ' + jy + ' H' + (x + jib) + ' L' + (x + jib) + ' ' + (jy + 8) + ' H' + (x - cjib) + ' Z" fill="' + YEL + '" stroke="' + INK + '" stroke-width="1.4"/>';
    for (k = x - cjib; k < x + jib - 8; k += 10) g += '<path d="M' + k + ' ' + (jy + 8) + ' L' + (k + 5) + ' ' + jy + ' L' + (k + 10) + ' ' + (jy + 8) + '" fill="none" stroke="#a8781a" stroke-width=".9"/>';
    g += '<path d="M' + (x - 5) + ' ' + jy + ' L' + x + ' ' + (jy - 26) + ' L' + (x + 5) + ' ' + jy + ' Z" fill="' + YEL + '" stroke="' + INK + '" stroke-width="1.3"/>';
    g += '<path d="M' + x + ' ' + (jy - 26) + ' L' + (x + jib * 0.7) + ' ' + jy + ' M' + x + ' ' + (jy - 26) + ' L' + (x - cjib + 6) + ' ' + jy + '" stroke="' + INK + '" stroke-width="1"/>';
    g += R(x - cjib, jy + 8, 26, 18, K.body('#8a8a8a', { k: 0.25 }), 0, 1.3) + '<path d="M' + (x - cjib) + ' ' + (jy + 14) + ' h26 M' + (x - cjib) + ' ' + (jy + 20) + ' h26" stroke="#5a5a5a" stroke-width="1"/>';
    g += R(x + w / 2, top - 4, 14, 14, K.body('#e8e8e8'), 2, 1.3) + '<rect x="' + (x + w / 2 + 3) + '" y="' + (top - 1) + '" width="8" height="6" fill="#7fb0d8" stroke="' + INK + '" stroke-width=".8"/>';
    /* futómacska, kötél, horog */
    var hx = x + hook;
    g += R(hx - 6, jy + 8, 12, 6, '#5a5a5a', 1, 1.1);
    g += '<path d="M' + (hx - 2) + ' ' + (jy + 14) + ' V' + (jy + 14 + drop) + ' M' + (hx + 2) + ' ' + (jy + 14) + ' V' + (jy + 14 + drop) + '" stroke="' + INK + '" stroke-width=".9"/>';
    var hy = jy + 14 + drop;
    g += R(hx - 5, hy, 10, 7, '#e8a33a', 1, 1.1) + '<path d="M' + hx + ' ' + (hy + 7) + ' v5 q0 6 -5 5" fill="none" stroke="' + INK + '" stroke-width="2"/>';
    if (load) g += '<path d="M' + hx + ' ' + (hy + 14) + ' L' + (hx - 26) + ' ' + (hy + 28) + ' M' + hx + ' ' + (hy + 14) + ' L' + (hx + 26) + ' ' + (hy + 28) + '" stroke="' + INK + '" stroke-width="1"/>' + R(hx - 32, hy + 28, 64, 10, K.body(STEEL), 1, 1.3);
    return { svg: g, jy: jy, hx: hx, hy: hy };
  }
  function house(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + wall(-40, -50, 80, 50) +
      P('M-48 -50 L0 -86 L48 -50 Z', K.body('#a8432a', { k: 0.2 }), 1.5) + R(-28, -38, 16, 16, '#9cc8ec', 0, 1.2) + R(10, -30, 16, 30, '#7a5233', 0, 1.2) + '</g>';
  }

  /* ---------- Borító ---------- */
  var cr0 = crane(120, 262, 190, 200, 56, 160, 52, true);
  var cover = K.svg(K.sky('#9fd0f0', '#eef8fd') + K.sun(350, 50, 20) + K.cloud(230, 50, 0.6) +
    '<g opacity=".5">' + R(300, 120, 40, 140, '#9ab0c8', 0, 1) + R(344, 90, 34, 170, '#8aa0b8', 0, 1) + R(256, 150, 40, 110, '#a8bccf', 0, 1) + '</g>' +
    cr0.svg +
    /* félkész épület vasbeton vázzal */
    conc(190, 250, 160, 12) +
    [0, 1, 2].map(function (i) { var yy = 250 - i * 40; return conc(196, yy - 6, 148, 6) + [200, 246, 292, 334].map(function (cx) { return conc(cx, yy - 40, 8, 34); }).join(''); }).join('') +
    wall(196, 214, 46, 30) + wall(292, 214, 42, 30) + '<rect x="250" y="220" width="36" height="24" fill="#9cc8ec" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M180 262 V120 M186 262 V120 M180 250 H186 M180 210 H186 M180 170 H186 M180 130 H186 M180 250 L186 210 M180 210 L186 170 M180 170 L186 130" stroke="#7a7a7a" stroke-width="1.3"/>' +
    earth(262) + '<path d="M0 262 H400" stroke="' + INK + '" stroke-width="1.4"/>' +
    worker(60, 286, 46) + worker(260, 205, 34, '#3f8a5a') +
    '<g stroke="' + INK + '" stroke-width="1.2">' + R(16, 268, 26, 14, BRICK, 0, 1.1) + R(18, 256, 26, 12, BRICK, 0, 1.1) + '</g>',
    'Borító: sárga toronydaru acélgerendát emel egy épülő, vasbeton vázas ház fölé; a földön védősisakos munkások és tégla');

  /* ---------- 1. Az alap ---------- */
  var p1 = K.svg(K.sky('#cfe8f7', '#f4fafd') +
    earth(130) + '<path d="M0 130 H400" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<rect x="0" y="122" width="400" height="10" fill="' + K.body('#6aa84f', { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<line x1="0" y1="204" x2="400" y2="204" stroke="#2f6bb4" stroke-width="1.6" stroke-dasharray="7 5"/>' +
    T(392, 198, 'fagyhatár (kb. 80 cm)', { a: 'end', s: 11.5, c: '#1f4f80', w: 700 }) +
    [[310, 150], [350, 176], [380, 140], [330, 190]].map(function (c) { return '<path d="M' + c[0] + ' ' + c[1] + ' l4 4 m0 -4 l-4 4" stroke="#bfe0f8" stroke-width="1.6"/>'; }).join('') +
    /* sávalap és fal */
    conc(120, 160, 110, 70) +
    '<path d="M130 220 H220 M130 170 H220" stroke="#4a4a4a" stroke-width="1.6" stroke-dasharray="2 3"/>' +
    conc(140, 112, 70, 48) +
    '<rect x="140" y="110" width="70" height="4" fill="#2a2a2a"/>' +
    wall(144, 20, 62, 90) + '<rect x="206" y="20" width="12" height="94" fill="' + K.body('#f2e6c8', { k: 0.1 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<rect x="206" y="20" width="12" height="94" fill="' + K.pat('dots', '#c8b48a', { op: 0.6 }) + '"/>' +
    arr(80, 20, 80, 56, '#c0392b', 2.6) + arr(270, 20, 270, 56, '#c0392b', 2.6) +
    T(80, 72, 'a ház súlya', { s: 11.5, c: '#a02a1a', w: 700 }) + T(270, 72, 'a ház súlya', { s: 11.5, c: '#a02a1a', w: 700 }) +
    arr(175, 236, 150, 256, '#6a4a2a', 1.8) + arr(175, 236, 200, 256, '#6a4a2a', 1.8) + arr(175, 236, 175, 262, '#6a4a2a', 1.8) +
    L(156, 60, 60, 100, 'téglafal', 'end') +
    L(212, 40, 300, 100, 'hőszigetelés', 'start') +
    L(142, 111, 108, 150, 'vízszigetelés', 'end') +
    L(200, 140, 300, 140, 'lábazat', 'start') +
    L(126, 196, 100, 180, 'sávalap\n(vasbeton)', 'end') +
    L(150, 256, 210, 284, 'a talaj elosztja a terhet', 'start'),
    'Ház alapjának metszete: téglafal hőszigeteléssel, vízszigetelés, betonlábazat és a fagyhatár alá nyúló vasbeton sávalap; nyilak mutatják, hogyan oszlik el a ház súlya a talajban');

  /* ---------- 2. Egy családi ház metszete ---------- */
  var p2 = K.svg(K.sky('#d8ecf8', '#f6fbfe') +
    earth(250) + '<path d="M0 250 H400" stroke="' + INK + '" stroke-width="1.4"/>' +
    conc(70, 250, 260, 26) +
    '<rect x="70" y="244" width="260" height="6" fill="#2a2a2a"/>' +
    /* falak */
    wall(80, 140, 18, 104) + wall(302, 140, 18, 104) +
    '<rect x="62" y="140" width="18" height="104" fill="' + K.body('#f2e6c8', { k: 0.1 }) + '" stroke="' + INK + '" stroke-width="1.2"/><rect x="62" y="140" width="18" height="104" fill="' + K.pat('dots', '#c8b48a', { op: 0.6 }) + '"/>' +
    '<rect x="320" y="140" width="18" height="104" fill="' + K.body('#f2e6c8', { k: 0.1 }) + '" stroke="' + INK + '" stroke-width="1.2"/><rect x="320" y="140" width="18" height="104" fill="' + K.pat('dots', '#c8b48a', { op: 0.6 }) + '"/>' +
    /* belső tér */
    '<rect x="98" y="140" width="204" height="104" fill="#fbf3df" stroke="' + INK + '" stroke-width="1"/>' +
    R(98, 234, 204, 10, K.body('#b88a52'), 0, 1.1) + '<rect x="98" y="234" width="204" height="10" fill="' + K.pat('wood', '#6a4a2a', { op: 0.5 }) + '"/>' +
    R(300, 166, 22, 44, '#9cc8ec', 0, 1.2) + '<path d="M311 166 V210 M300 188 H322" stroke="' + INK + '" stroke-width="1"/>' +
    '<g stroke="' + INK + '" stroke-width="1.2">' + R(130, 200, 50, 6, '#a8743a', 0, 1) + '<path d="M136 206 V234 M174 206 V234" stroke-width="2.4"/>' + R(220, 190, 36, 44, K.body('#8fbf5a'), 4, 1.2) + '</g>' +
    '<path d="M150 140 V150 M146 150 Q150 160 154 150 Z" fill="#ffe680" stroke="' + INK + '" stroke-width="1"/>' +
    /* födém */
    conc(62, 126, 276, 14) + '<path d="M66 134 H334" stroke="#4a4a4a" stroke-width="1.4" stroke-dasharray="2 3"/>' +
    /* tetőszerkezet */
    '<path d="M50 128 L200 34 L350 128" fill="#f2e0b8" stroke="none"/>' +
    '<path d="M70 126 L200 46 L330 126 M120 126 L120 96 M280 126 L280 96 M200 46 V126 M150 126 L200 46 M250 126 L200 46 M110 102 H290" fill="none" stroke="#8a5a2a" stroke-width="3.4" stroke-linecap="round"/>' +
    '<path d="M70 126 L200 46 L330 126" fill="none" stroke="' + INK + '" stroke-width=".8"/>' +
    P('M40 132 L200 30 L360 132 L350 136 L200 42 L50 136 Z', K.body('#a8432a', { k: 0.2 }), 1.4) +
    '<path d="M40 132 L200 30 L360 132 L350 136 L200 42 L50 136 Z" fill="' + K.pat('scales', '#6a1a0a', { op: 0.6 }) + '"/>' +
    R(258, 40, 20, 60, K.body(BRICK), 0, 1.4) + '<rect x="258" y="40" width="20" height="60" fill="' + K.pat('bricks', '#f4e6d0', { op: 0.85 }) + '"/>' + R(254, 34, 28, 8, '#7a7a7a', 0, 1.2) +
    L(120, 82, 60, 50, 'cserép', 'end') +
    L(150, 110, 92, 80, 'tetőszerkezet\n(szarufák)', 'end') +
    L(268, 60, 320, 30, 'kémény', 'start') +
    L(200, 134, 240, 152, 'födém', 'start') +
    L(89, 190, 34, 210, 'téglafal', 'middle') +
    L(329, 200, 396, 176, 'hőszigetelés', 'end') +
    L(311, 176, 372, 150, 'ablak', 'middle') +
    L(220, 264, 250, 288, 'alap (beton)', 'start') +
    L(100, 247, 40, 286, 'vízszigetelés', 'start'),
    'Családi ház metszete felcímkézve: cseréptető, szarufás tetőszerkezet, kémény, födém, téglafal kívül hőszigeteléssel, ablak, vízszigetelés és betonalap');

  /* ---------- 3. A tégla és a fal ---------- */
  function isoBrick(x, y, w, d, h, holes) {
    /* (x, y) az elülső alsó bal sarok; w szélesség, d mélység (ferdén), h magasság */
    var dx = d * 0.6, dy = d * 0.4, g = '';
    g += P('M' + x + ' ' + (y - h) + ' L' + (x + dx) + ' ' + (y - h - dy) + ' L' + (x + w + dx) + ' ' + (y - h - dy) + ' L' + (x + w) + ' ' + (y - h) + ' Z', mix(BRICK, 0.2), 1.5);
    g += P('M' + (x + w) + ' ' + y + ' L' + (x + w + dx) + ' ' + (y - dy) + ' L' + (x + w + dx) + ' ' + (y - h - dy) + ' L' + (x + w) + ' ' + (y - h) + ' Z', mix(BRICK, -0.2), 1.5);
    g += P('M' + x + ' ' + y + ' H' + (x + w) + ' V' + (y - h) + ' H' + x + ' Z', BRICK, 1.5);
    if (holes) {
      var i, j;
      for (i = 0; i < 6; i++) for (j = 0; j < 3; j++) {
        var hx = x + 10 + i * (w - 20) / 5.6 + j * dx / 3.2, hy = y - h - 6 - j * dy / 3.2;
        g += '<path d="M' + f1(hx) + ' ' + f1(hy) + ' h' + f1((w - 40) / 6.5) + ' l3 -2 h-' + f1((w - 40) / 6.5) + ' Z" fill="#5a2a1a" stroke="none"/>';
      }
      for (i = 0; i < 5; i++) g += '<rect x="' + f1(x + 8 + i * (w - 16) / 5) + '" y="' + (y - h + 6) + '" width="' + f1((w - 16) / 5 - 5) + '" height="' + (h - 12) + '" fill="#8a3a1a" opacity=".25"/>';
    }
    return g;
  }
  var p3 = K.svg(paper('#f6f1e6') +
    isoBrick(30, 150, 150, 80, 70, true) +
    T(105, 176, 'üreges (lyukacsos) tégla', { s: 12, w: 700 }) +
    /* fal kötésben */
    '<g transform="translate(220 40)">' +
    [0, 1, 2, 3, 4, 5].map(function (r) { var off = r % 2 ? -22 : 0, y = r * 24, s = ''; for (var c = 0; c < 4; c++) { var x0 = off + c * 46; if (x0 + 44 < 0) continue; var xa = Math.max(0, x0), xb = Math.min(160, x0 + 44); if (xb > xa) s += R(xa, y, xb - xa, 20, K.body(BRICK, { k: 0.15 }), 1, 1.2); } return s; }).join('') +
    '<rect x="0" y="0" width="160" height="140" fill="none" stroke="' + INK + '" stroke-width=".6"/>' +
    '</g>' +
    '<rect x="220" y="40" width="160" height="140" fill="#d8d0c0" opacity="0"/>' +
    '<path d="M244 60 V64 M244 108 V112 M266 84 V88" stroke="#c0392b" stroke-width="0"/>' +
    /* habarcs-csík kiemelés */
    '<path d="M220 62 H380" stroke="#e8e0d0" stroke-width="3" opacity=".9"/>' +
    /* kőműveskanál és vízmérték */
    '<g transform="translate(60 230) rotate(-12)" stroke="' + INK + '" stroke-width="1.3" stroke-linejoin="round"><path d="M0 0 L60 -10 L64 6 Z" fill="' + K.body('#b8c0c8') + '"/><path d="M62 -2 L80 -6" stroke-width="2"/><rect x="78" y="-10" width="30" height="9" rx="3" fill="#8a5a2a"/></g>' +
    '<g stroke="' + INK + '" stroke-width="1.3">' + R(220, 236, 160, 18, K.body(YEL), 2, 1.3) + R(290, 240, 20, 10, '#d8f0a0', 4, 1) + '<line x1="300" y1="241" x2="300" y2="249" stroke-width="1"/><circle cx="302" cy="245" r="3" fill="#ffffff" stroke-width=".6"/></g>' +
    L(70, 64, 20, 26, 'lyukak: a bennük\nlévő levegő szigetel', 'start') +
    L(300, 62, 300, 22, 'habarcs (a téglák közt)', 'middle') +
    L(266, 136, 226, 204, 'eltolt fugák: a fal\n„kötésben” áll', 'start') +
    L(100, 222, 60, 280, 'kőműveskanál', 'start') +
    L(300, 245, 300, 286, 'vízmérték', 'middle'),
    'Egy nagy üreges tégla közelről, mellette téglafal eltolt fugákkal és habarccsal, előtérben kőműveskanál és vízmérték');

  /* ---------- 4. A vasbeton ---------- */
  function beam(x, y, w, h, rebar, crack) {
    var g = conc(x, y, w, h);
    if (rebar) g += '<path d="M' + (x + 6) + ' ' + (y + h - 8) + ' H' + (x + w - 6) + ' M' + (x + 6) + ' ' + (y + h - 14) + ' H' + (x + w - 6) + '" stroke="#7a3a1a" stroke-width="3" stroke-linecap="round"/><path d="M' + (x + 6) + ' ' + (y + h - 8) + ' H' + (x + w - 6) + ' M' + (x + 6) + ' ' + (y + h - 14) + ' H' + (x + w - 6) + '" stroke="#c08060" stroke-width="1" stroke-dasharray="2 2"/>';
    if (crack) g += '<path d="M' + (x + w / 2) + ' ' + (y + h) + ' l-3 -8 l4 -6 l-3 -8 l3 -6" fill="none" stroke="#2a2a2a" stroke-width="1.8"/><path d="M' + (x + w / 2 - 30) + ' ' + (y + h) + ' l2 -8 l-3 -6" fill="none" stroke="#2a2a2a" stroke-width="1.4"/><path d="M' + (x + w / 2 + 30) + ' ' + (y + h) + ' l-2 -7 l3 -6" fill="none" stroke="#2a2a2a" stroke-width="1.4"/>';
    return g;
  }
  function support(x, y) { return P('M' + (x - 12) + ' ' + (y + 20) + ' L' + x + ' ' + y + ' L' + (x + 12) + ' ' + (y + 20) + ' Z', '#8a8a8a', 1.3); }
  var p4 = K.svg(paper('#f3f5f7') +
    T(200, 22, 'Ugyanaz a teher – két gerenda', { s: 13, w: 700 }) +
    beam(40, 70, 320, 34, false, true) + support(56, 104) + support(344, 104) +
    R(180, 44, 40, 26, K.body('#6a6a7a'), 2, 1.3) + T(200, 62, '1 t', { s: 12, c: '#ffffff', w: 700 }) +
    arr(120, 70, 140, 70, '#c0392b', 2) + arr(280, 70, 260, 70, '#c0392b', 2) +
    arr(160, 110, 130, 110, '#2f6bb4', 2) + arr(240, 110, 270, 110, '#2f6bb4', 2) +
    T(40, 136, 'csak beton: alul megreped', { a: 'start', s: 12, w: 700, c: '#a02a1a' }) +
    beam(40, 190, 320, 34, true, false) + support(56, 224) + support(344, 224) +
    R(180, 164, 40, 26, K.body('#6a6a7a'), 2, 1.3) + T(200, 182, '1 t', { s: 12, c: '#ffffff', w: 700 }) +
    T(40, 256, 'vasbeton: a betonacél tartja a húzást', { a: 'start', s: 12, w: 700, c: '#2a6a3a' }) +
    L(130, 72, 100, 44, 'felül: nyomás', 'end') +
    L(140, 110, 90, 160, 'alul: húzás', 'end') +
    L(200, 104, 262, 150, 'repedés', 'start') +
    L(300, 216, 330, 280, 'betonacél (vasrúd)', 'middle') +
    L(100, 200, 60, 286, 'beton', 'start'),
    'Két gerenda azonos teherrel: a csak betonból készült alul megreped, mert ott húzás ébred; a vasbeton gerendában az alsó részbe tett betonacél veszi fel a húzást');

  /* ---------- 5. A toronydaru ---------- */
  var cr = crane(130, 270, 190, 230, 70, 170, 70, true);
  var p5 = K.svg(K.sky('#b8dcf4', '#f0f8fd') +
    cr.svg +
    conc(98, 268, 64, 20) + '<path d="M0 288 C100 284 300 290 400 286 V300 H0 Z" fill="#9a7a52" stroke="' + INK + '" stroke-width="1.2"/>' +
    L(130, 200, 200, 210, 'torony (rácsos acél)', 'start') +
    L(260, 66, 270, 30, 'gém (a daru karja)', 'middle') +
    L(73, 82, 40, 124, 'ellensúly\n(betontömbök)', 'middle') +
    L(144, 68, 190, 120, 'kezelőfülke', 'start') +
    L(300, 76, 350, 44, 'futómacska', 'middle') +
    L(304, 154, 360, 170, 'horog', 'middle') +
    L(300, 200, 300, 236, 'acélgerenda', 'middle') +
    L(130, 278, 60, 260, 'betonalap', 'end'),
    'Felcímkézett toronydaru: rácsos acéltorony betonalapon, hosszú gém, ellensúly betontömbökkel, kezelőfülke, futómacska, horog és egy felemelt acélgerenda');

  /* ---------- 6. A boltív ---------- */
  function archStones(cx, cy, r1, r2, n) {
    var g = '', i;
    for (i = 0; i < n; i++) {
      var a1 = Math.PI - i * Math.PI / n, a2 = Math.PI - (i + 1) * Math.PI / n;
      var key = i === (n - 1) / 2;
      g += P('M' + f1(cx + Math.cos(a1) * r1) + ' ' + f1(cy - Math.sin(a1) * r1) + ' L' + f1(cx + Math.cos(a1) * r2) + ' ' + f1(cy - Math.sin(a1) * r2) + ' A' + r2 + ' ' + r2 + ' 0 0 1 ' + f1(cx + Math.cos(a2) * r2) + ' ' + f1(cy - Math.sin(a2) * r2) + ' L' + f1(cx + Math.cos(a2) * r1) + ' ' + f1(cy - Math.sin(a2) * r1) + ' A' + r1 + ' ' + r1 + ' 0 0 0 ' + f1(cx + Math.cos(a1) * r1) + ' ' + f1(cy - Math.sin(a1) * r1) + ' Z', K.body(key ? '#d8b86a' : '#d8ccb0', { k: 0.15 }), 1.4);
    }
    return g;
  }
  var p6 = K.svg(K.sky('#cfe6f5', '#f5fafd') +
    '<path d="M0 250 H400 V300 H0 Z" fill="' + K.body('#8fbf5a', { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    R(60, 150, 50, 100, K.body('#d8ccb0', { k: 0.15 }), 0, 1.4) + '<rect x="60" y="150" width="50" height="100" fill="' + K.pat('stones', '#8a7a5a', { op: 0.6 }) + '"/>' +
    R(290, 150, 50, 100, K.body('#d8ccb0', { k: 0.15 }), 0, 1.4) + '<rect x="290" y="150" width="50" height="100" fill="' + K.pat('stones', '#8a7a5a', { op: 0.6 }) + '"/>' +
    archStones(200, 150, 90, 130, 9) +
    arr(200, 20, 200, 42, '#c0392b', 2.6) + T(200, 14, 'teher', { s: 11.5, w: 700, c: '#a02a1a' }) +
    arr(176, 40, 122, 70, '#c0392b', 2) + arr(224, 40, 278, 70, '#c0392b', 2) +
    arr(84, 200, 84, 236, '#c0392b', 2.4) + arr(316, 200, 316, 236, '#c0392b', 2.4) +
    L(200, 32, 260, 24, 'zárókő', 'start') +
    L(122, 104, 44, 60, 'ívkövek', 'middle') +
    L(85, 230, 30, 280, 'pillér', 'start') +
    L(200, 200, 200, 250, 'a kövek egymásnak feszülnek,\na terhet a pillérekre adják', 'middle'),
    'Kőből rakott boltív: középen a zárókő, kétoldalt ívkövek; piros nyilak mutatják, hogyan vezetik a kövek a terhet a pillérekbe');

  /* ---------- 7. Hídtípusok ---------- */
  function panel(x, y, title) { return R(x, y, 186, 128, '#f4f9fc', 6, 1.2) + T(x + 93, y + 18, title, { s: 12.5, w: 700 }); }
  function riverIn(x, y) { return '<rect x="' + (x + 1) + '" y="' + (y + 96) + '" width="184" height="31" rx="5" fill="' + K.grad('l', ['#7fb6de', '#3f7fb4']) + '"/>'; }
  var bA = panel(8, 10, 'gerendahíd') + riverIn(8, 10) +
    R(16, 84, 30, 52, K.body('#a89a7a'), 0, 1.2) + R(170, 84, 16, 52, K.body('#a89a7a'), 0, 1.2) + R(90, 90, 14, 46, K.body('#a8a8a8'), 0, 1.2) +
    R(16, 76, 170, 10, K.body(CONC), 0, 1.3);
  var bB = panel(206, 10, 'ívhíd') + riverIn(206, 10) +
    R(206 + 8, 84, 22, 52, K.body('#a89a7a'), 0, 1.2) + R(206 + 156, 84, 22, 52, K.body('#a89a7a'), 0, 1.2) +
    '<path d="M' + (206 + 26) + ' 110 Q' + (206 + 93) + ' 26 ' + (206 + 160) + ' 110" fill="none" stroke="' + INK + '" stroke-width="5"/><path d="M' + (206 + 26) + ' 110 Q' + (206 + 93) + ' 26 ' + (206 + 160) + ' 110" fill="none" stroke="#c0503a" stroke-width="3"/>' +
    [40, 60, 80, 106, 126, 146].map(function (dx) { var t = (dx - 20) / 140, yy = 110 - (1 - Math.pow(2 * t - 1, 2)) * 42; return '<line x1="' + (206 + dx) + '" y1="' + f1(yy) + '" x2="' + (206 + dx) + '" y2="62" stroke="' + INK + '" stroke-width="1.4"/>'; }).join('') +
    R(206 + 8, 56, 170, 8, K.body(CONC), 0, 1.3);
  var bC = panel(8, 152, 'függőhíd') + riverIn(8, 152) +
    R(50, 176, 8, 80, K.body('#8a8a8a'), 0, 1.2) + R(136, 176, 8, 80, K.body('#8a8a8a'), 0, 1.2) +
    '<path d="M12 230 Q34 200 54 178 Q97 236 140 178 Q160 200 184 230" fill="none" stroke="' + INK + '" stroke-width="2.6"/>' +
    [68, 82, 97, 112, 126].map(function (x) { var t = (x - 54) / 86, yy = 178 + 4 * 29 * t * (1 - t) * 2 * 0.98; return '<line x1="' + x + '" y1="' + f1(Math.min(yy, 230)) + '" x2="' + x + '" y2="232" stroke="' + INK + '" stroke-width="1"/>'; }).join('') +
    R(12, 232, 172, 7, K.body(CONC), 0, 1.3);
  var bD = panel(206, 152, 'ferdekábeles híd') + riverIn(206, 152) +
    R(206 + 88, 182, 10, 74, K.body('#a8a8a8'), 0, 1.2) +
    [20, 40, 60, 80].map(function (d) { return '<line x1="' + (206 + 93) + '" y1="' + (188 + d / 10) + '" x2="' + (206 + 93 - d) + '" y2="232" stroke="' + INK + '" stroke-width="1.1"/><line x1="' + (206 + 93) + '" y1="' + (188 + d / 10) + '" x2="' + (206 + 93 + d) + '" y2="232" stroke="' + INK + '" stroke-width="1.1"/>'; }).join('') +
    R(206 + 6, 232, 174, 7, K.body(CONC), 0, 1.3);
  var p7 = K.svg('<rect width="400" height="300" fill="#ffffff"/>' + bA + bB + bC + bD +
    L(60, 81, 70, 50, 'merev gerenda', 'middle') +
    L(299, 56, 330, 40, 'pálya', 'start') +
    L(56, 250, 30, 268, 'pilon', 'middle') +
    L(160, 201, 166, 188, 'kábel', 'start') +
    L(299, 190, 330, 196, 'pilon', 'start') +
    L(266, 222, 228, 262, 'ferde kábelek', 'start') + L(250, 96, 226, 80, 'ív', 'end') + L(97, 112, 120, 124, 'pillér', 'start'),
    'Négy hídtípus: gerendahíd pillérekkel, ívhíd, függőhíd két pilonnal és tartókábellel, valamint ferdekábeles híd, ahol a kábelek közvetlenül a pilonból indulnak');

  /* ---------- 8. A Lánchíd ---------- */
  function tower(x, top, base) {
    return R(x - 24, top, 48, base - top, K.body('#e0d2b0', { k: 0.15 }), 0, 1.5) +
      '<rect x="' + (x - 24) + '" y="' + top + '" width="48" height="' + (base - top) + '" fill="' + K.pat('stones', '#8a7a5a', { op: 0.5 }) + '"/>' +
      P('M' + (x - 13) + ' ' + base + ' V' + (top + 46) + ' Q' + x + ' ' + (top + 30) + ' ' + (x + 13) + ' ' + (top + 46) + ' V' + base + ' Z', '#4a6a8a', 1.2) +
      R(x - 28, top - 6, 56, 8, K.body('#d0c2a0'), 0, 1.3);
  }
  function lion(x, y, flip) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -1 : 1) + ' 1)" stroke="' + INK + '" stroke-width="1.1" stroke-linejoin="round">' + R(-16, -6, 32, 6, '#c8bca0', 0, 1) +
      '<path d="M-12 -6 C-14 -14 -6 -18 2 -16 L8 -18 C14 -22 18 -16 16 -10 L14 -6 Z" fill="' + K.body('#c8c0a8') + '"/><circle cx="10" cy="-17" r="5" fill="#b8b098"/></g>';
  }
  var chain = 'M14 170 Q70 110 120 84 Q200 168 280 84 Q330 110 386 170';
  var p8 = K.svg(K.sky('#f3c9a0', '#fdf0de') +
    '<path d="M0 150 C60 140 100 150 160 144 C220 138 300 150 400 142 V190 H0 Z" fill="#b8b0a0" opacity=".4"/>' +
    water(190, '#7aa8cc', '#3a6a96') + ripples([[30, 210], [150, 240], [260, 220], [330, 262], [90, 274]]) +
    R(0, 166, 30, 24, K.body('#d0c2a0'), 0, 1.3) + R(370, 166, 30, 24, K.body('#d0c2a0'), 0, 1.3) +
    tower(120, 84, 200) + tower(280, 84, 200) +
    [140, 160, 180, 200, 220, 240, 260].map(function (x) { var t = (x - 120) / 160, yy = (1 - t) * (1 - t) * 84 + 2 * (1 - t) * t * 168 + t * t * 84; return '<line x1="' + x + '" y1="' + f1(yy) + '" x2="' + x + '" y2="170" stroke="' + INK + '" stroke-width="1.1"/>'; }).join('') +
    [40, 60, 80, 100, 300, 320, 340, 360].map(function (x) { var y0 = x < 200 ? 170 - (x - 14) * 86 / 106 : 84 + (x - 280) * 86 / 106; return '<line x1="' + x + '" y1="' + f1(Math.min(y0 + 8, 168)) + '" x2="' + x + '" y2="170" stroke="' + INK + '" stroke-width="1.1"/>'; }).join('') +
    R(10, 168, 380, 8, K.body('#5a6a6a'), 0, 1.3) +
    '<path d="' + chain + '" fill="none" stroke="' + INK + '" stroke-width="5.4"/><path d="' + chain + '" fill="none" stroke="#7a8a8a" stroke-width="3" stroke-dasharray="6 2"/>' +
    lion(16, 166, false) + lion(384, 166, true) +
    L(120, 120, 60, 60, 'kőtorony (pillér)', 'middle') +
    L(198, 125, 200, 48, 'vasláncok', 'middle') +
    L(240, 134, 300, 40, 'függesztőrudak', 'start') +
    L(170, 172, 180, 220, 'a híd pályája', 'start') +
    L(14, 170, 20, 250, 'a lánc vége a parton\nle van horgonyozva', 'start') +
    L(380, 160, 360, 120, 'kőoroszlán', 'middle'),
    'A Lánchíd oldalról: két kőtorony, rajtuk átvetett vasláncok, függesztőrudak, a híd pályája, a parton lehorgonyzott láncvégek és kőoroszlánok');

  /* ---------- 9. A felhőkarcoló ---------- */
  var sk = '', k, flo;
  for (flo = 0; flo < 10; flo++) {
    var yy = 270 - flo * 22;
    if (flo < 6) sk += '<rect x="130" y="' + (yy - 22) + '" width="140" height="22" fill="' + K.grad('l', ['#bfe0f4', '#7fb0d8'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '" stroke="' + INK + '" stroke-width="1"/>' +
      [160, 190, 220, 250].map(function (x) { return '<line x1="' + x + '" y1="' + (yy - 22) + '" x2="' + x + '" y2="' + yy + '" stroke="#5a7a9a" stroke-width="1"/>'; }).join('') +
      '<path d="M136 ' + (yy - 18) + ' l10 -2" stroke="#ffffff" stroke-width="2" opacity=".7"/>';
    else {
      sk += '<path d="M130 ' + yy + ' H270" stroke="' + STEEL + '" stroke-width="3.4"/>';
      for (k = 130; k <= 270; k += 35) sk += '<path d="M' + k + ' ' + yy + ' V' + (yy - 22) + '" stroke="' + STEEL + '" stroke-width="3.4"/>';
      sk += '<path d="M130 ' + yy + ' L165 ' + (yy - 22) + ' M270 ' + yy + ' L235 ' + (yy - 22) + '" stroke="' + STEEL + '" stroke-width="1.4"/>';
    }
  }
  var cr2 = crane(200, 50, 22, 90, 40, 70, 30, true);
  var p9 = K.svg(K.sky('#a8d4f2', '#eef8fd') + K.cloud(80, 60, 0.7) +
    '<g opacity=".45">' + R(20, 160, 50, 110, '#9ab0c8', 0, 1) + R(330, 130, 46, 140, '#9ab0c8', 0, 1) + '</g>' +
    '<path d="M0 270 H400 V300 H0 Z" fill="' + K.body('#9a7a52') + '"/>' +
    R(180, 50, 40, 220, K.body(CONC, { k: 0.2 }), 0, 1.4) + '<rect x="180" y="50" width="40" height="220" fill="' + K.pat('sand', '#6a665e', { op: 0.5 }) + '"/>' +
    R(190, 60, 20, 200, '#8a867e', 0, 1) +
    sk + '<path d="M130 50 H270" stroke="' + STEEL + '" stroke-width="3.4"/>' +
    cr2.svg +
    '<path d="M140 270 V296 M170 270 V296 M230 270 V296 M260 270 V296" stroke="#6a6a6a" stroke-width="6"/><path d="M140 270 V296 M170 270 V296 M230 270 V296 M260 270 V296" stroke="' + INK + '" stroke-width="1" />' +
    L(250, 100, 320, 80, 'acélváz', 'start') +
    L(214, 150, 286, 150, 'betonmag (benne\na liftaknák)', 'start') +
    L(250, 230, 320, 210, 'üvegfal', 'start') +
    L(160, 30, 100, 18, 'daru a tetőn', 'end') +
    L(140, 290, 80, 286, 'mélyalap\n(cölöpök)', 'end'),
    'Épülő felhőkarcoló metszete: alul már üvegfalas emeletek, fölöttük csupasz acélváz, középen betonmag a liftaknákkal, a tetőn daru, a föld alatt cölöpök');

  /* ---------- 10. Szél és lengés ---------- */
  var p10 = K.svg(K.sky('#9cc4e4', '#e8f3fb') +
    '<path d="M0 280 H400 V300 H0 Z" fill="' + K.body('#8fbf5a') + '"/>' +
    '<path d="M150 280 L246 34 L286 34 L250 280 Z" fill="none" stroke="#5a7a9a" stroke-width="1.4" stroke-dasharray="6 4"/>' +
    P('M150 280 L160 30 H240 L250 280 Z', K.grad('l', ['#bfe0f4', '#6a9ac8'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6) +
    [60, 90, 120, 150, 180, 210, 240].map(function (y) { return '<line x1="' + f1(160 - (y - 30) * 10 / 250) + '" y1="' + y + '" x2="' + f1(240 + (y - 30) * 10 / 250) + '" y2="' + y + '" stroke="#4a6a8a" stroke-width=".8"/>'; }).join('') +
    /* lengéscsillapító gömb */
    '<path d="M184 52 L192 76 M216 52 L208 76 M200 50 V76" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<circle cx="200" cy="92" r="20" fill="' + K.ball('#e0b53a', { k: 0.45 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M180 112 L174 124 M220 112 L226 124" stroke="#c0392b" stroke-width="3"/>' +
    arr(20, 80, 110, 80, '#2f6bb4', 3) + arr(20, 120, 120, 120, '#2f6bb4', 3) + arr(20, 160, 110, 160, '#2f6bb4', 3) +
    T(64, 66, 'szél', { s: 13, w: 700, c: '#1f4f80' }) +
    L(220, 92, 296, 124, 'acélgolyó:\nlengéscsillapító', 'start') +
    L(226, 122, 296, 170, 'csillapító\ndugattyúk', 'start') +
    L(284, 40, 300, 74, 'a csúcs kicsit\nkileng', 'start') +
    L(156, 240, 140, 226, 'rugalmas acélváz', 'end'),
    'Felhőkarcoló a szélben: szaggatott vonal mutatja a kis kilengést; a felső emeleteken lógó nagy acélgolyó és dugattyúk csillapítják a lengést');

  /* ---------- 11. Földrengésbiztos épület ---------- */
  var p11 = K.svg(K.sky('#d8ecf8', '#f6fbfe') +
    earth(244) +
    '<path d="M0 244 H400" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M30 270 l12 -6 l6 10 l14 -8 M330 262 l-10 8 l8 6 l-12 8" fill="none" stroke="#3a2a1a" stroke-width="1.6"/>' +
    conc(100, 224, 200, 18) +
    [130, 200, 270].map(function (x) { return R(x - 16, 208, 32, 16, '#3a3a3a', 3, 1.2) + '<path d="M' + (x - 14) + ' 212 H' + (x + 14) + ' M' + (x - 14) + ' 216 H' + (x + 14) + ' M' + (x - 14) + ' 220 H' + (x + 14) + '" stroke="#bfbfbf" stroke-width="1"/>'; }).join('') +
    conc(100, 198, 200, 10) +
    R(110, 40, 180, 158, K.body('#f2ead8', { k: 0.1 }), 0, 1.6) +
    [70, 110, 150].map(function (y) { return conc(110, y, 180, 6); }).join('') +
    [[110, 46, 200, 70], [200, 46, 110, 70], [200, 116, 290, 150], [290, 116, 200, 150], [110, 156, 200, 198], [200, 156, 110, 198]].map(function (l) { return '<line x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[3] + '" stroke="' + STEEL + '" stroke-width="3"/>'; }).join('') +
    [[226, 80], [256, 80], [130, 120], [160, 120], [226, 160], [256, 160]].map(function (w) { return R(w[0], w[1], 22, 22, '#9cc8ec', 0, 1.1); }).join('') +
    '<path d="M270 156 L290 176" stroke="#c0392b" stroke-width="4"/><circle cx="270" cy="156" r="3" fill="#c0392b"/><circle cx="290" cy="176" r="3" fill="#c0392b"/>' +
    arr(40, 232, 90, 232, '#a02a1a', 3) + arr(360, 232, 310, 232, '#a02a1a', 3) +
    T(64, 290, 'a talaj ide-oda mozog', { s: 12, w: 700, c: '#ffffff' }) +
    L(130, 216, 100, 180, 'gumi-acél\nrétegű alátét', 'end') +
    L(155, 58, 100, 40, 'átlós acél-\nmerevítés', 'end') +
    L(280, 166, 300, 120, 'csillapító', 'start') +
    L(290, 110, 296, 70, 'erős födémek', 'start') +
    L(280, 232, 396, 262, 'mély betonalap', 'end'),
    'Földrengésbiztos épület metszete: az épület gumi-acél alátéteken áll a betonalap fölött, a falakban átlós acélmerevítés és csillapító van, a talaj vízszintesen mozog');

  /* ---------- 12. A pisai torony ---------- */
  var pisa = '', fl;
  for (fl = 0; fl < 7; fl++) {
    var y0 = -fl * 26;
    pisa += R(-34, y0 - 26, 68, 26, K.body('#f4efe2', { k: 0.12, x1: 0, y1: 0, x2: 1, y2: 0 }), 0, 1.2);
    for (k = -28; k <= 28; k += 11) pisa += '<path d="M' + (k - 3) + ' ' + y0 + ' V' + (y0 - 16) + ' Q' + k + ' ' + (y0 - 22) + ' ' + (k + 3) + ' ' + (y0 - 16) + ' V' + y0 + '" fill="#9a9a8a" stroke="' + INK + '" stroke-width=".7"/>';
  }
  pisa += R(-24, -208, 48, 26, K.body('#f4efe2', { k: 0.12 }), 0, 1.2) + '<path d="M-10 -182 V-200 Q0 -208 10 -200 V-182" fill="#6a6a5a" stroke="' + INK + '" stroke-width="1"/><path d="M-5 -196 q5 10 10 0" fill="#c9a24a" stroke="' + INK + '" stroke-width=".8"/>';
  var p12 = K.svg(K.sky('#a8d4f2', '#f0f8fd') +
    '<rect x="0" y="230" width="400" height="70" fill="' + K.grad('l', ['#b8a07a', '#8a7a62']) + '"/>' +
    '<path d="M0 258 C100 254 300 262 400 256 V300 H0 Z" fill="' + K.grad('l', ['#9a8aa0', '#7a6a82']) + '"/>' +
    '<rect x="0" y="258" width="400" height="42" fill="' + K.pat('waves', '#5a4a62', { op: 0.4 }) + '"/>' +
    '<path d="M0 230 H400" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<g transform="translate(200 230) rotate(4)">' + pisa + '</g>' +
    '<line x1="200" y1="230" x2="200" y2="20" stroke="#c0392b" stroke-width="1.4" stroke-dasharray="5 4"/>' +
    '<path d="M200 120 A110 110 0 0 1 207.7 120.3" fill="none" stroke="#c0392b" stroke-width="2"/>' +
    T(150, 112, 'kb. 4°', { s: 12, w: 700, c: '#a02a1a', a: 'end' }) +
    L(212, 36, 280, 30, 'harangok', 'start') +
    L(226, 120, 300, 110, 'oszlopsoros\nemeletek', 'start') +
    L(120, 244, 110, 206, 'felső talajréteg', 'end') +
    L(150, 276, 250, 290, 'puha, agyagos talaj', 'start') +
    L(200, 60, 120, 50, 'függőleges', 'end'),
    'A pisai ferde torony kb. 4 fokos dőléssel, mellette szaggatott függőleges vonal; alatta a felszín közelében puha, agyagos talajréteg');

  /* ---------- 13. Hihetetlen, de igaz (rajz) ---------- */
  var p13 = K.svg(paper('#eef4f8') +
    '<path d="M0 270 H400" stroke="' + INK + '" stroke-width="1.4"/>' +
    P('M55 270 L90 226 L125 270 Z', K.body('#e0c890', { k: 0.2 }), 1.4) + T(90, 284, 'piramis\n(kb. 146 m)', { s: 11 }) +
    P('M194 270 L206 179 L212 179 L224 270 Z', K.body('#9a7a5a'), 1.3) + '<path d="M199 240 H219 M203 210 H215" stroke="' + INK + '" stroke-width="1"/>' + T(209, 284, 'Eiffel-torony\n(kb. 300 m)', { s: 11 }) +
    P('M316 270 V40 L322 20 L328 40 V270 Z', K.grad('l', ['#cfe6f5', '#6a9ac8'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.4) + '<path d="M308 270 V90 H316 M336 270 V120 H328" fill="none" stroke="' + INK + '" stroke-width="1.2"/>' + T(322, 284, 'Burdzs Kalifa\n(828 m)', { s: 11 }) +
    T(200, 22, 'Mekkorák? (vázlat, kb. méretarányos)', { s: 12, w: 700 }),
    'Méretösszehasonlítás: a gízai nagy piramis, az Eiffel-torony és a Burdzs Kalifa egymás mellett');

  S.addFuzet({
    id: 'epitkezes',
    order: 22,
    title: 'Hogyan épül a ház, a híd és a torony?',
    icon: '🏗️',
    color: '#9a5a1a',
    blurb: 'Alap, tégla, vasbeton és toronydaru – meg az, hogyan tart a Lánchíd, és miért nem dől el a felhőkarcoló.',
    cover: cover,
    links: [
      { href: '#/tantargy/epitoipar', label: '🧱 Építőipar tantárgy' },
      { href: '#/tantargy/fiz-alap', label: '⚖️ Fizika alapok (erők)' },
      { href: '#/fuzetek/magyarorszag', label: '🌷 Füzet: Magyarország csodái (Lánchíd)' },
      { href: '#/fuzetek/feltalalasok', label: '💡 Füzet: Feltalálások' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Miért kell a háznak alap?',
        text: [
          'Egy családi ház több száz tonnát is nyomhat. Ha a falakat egyszerűen a fűre állítanánk, a ház lassan **besüllyedne**, és a falak megrepednének.',
          'Ezért először árkot ásnak, és **betonból alapot** öntenek bele. Az alap szélesebb a falnál, így a súlyt **nagyobb területen** adja át a talajnak – ahogy a hótalp sem süllyed bele a hóba.',
          'Az alapnak a **fagyhatár** alá kell érnie. Fölötte télen megfagyhat a talajban lévő víz; a jég kitágul, és megemelné a házat.'
        ],
        art: p1, caption: 'Egy ház alapja metszetben. A nyilak a ház súlyát mutatják.',
        tudtad: 'Magyarországon a fagyhatár nagyjából **80 cm** mélyen van. Az alapot ennél mélyebbre kell vinni.'
      },
      {
        type: 'abra', title: 'Egy családi ház belülről',
        art: p2, caption: 'Egy családi ház metszete: mintha kettévágtuk volna.',
        text: [
          'A háznak minden része feladatot kap. Az **alap** tart, a **falak** a födémet és a tetőt hordják, a **födém** elválasztja a szinteket.',
          'A **tetőszerkezet** fagerendái, a **szarufák** hordják a **cserepet**, amelyről lefolyik az eső. A falon kívül a **hőszigetelés** télen bent tartja a meleget, nyáron kint tartja a hőséget.'
        ]
      },
      {
        type: 'kerdes', title: 'Miért lyukacsos a tégla?',
        text: [
          'A **tégla** agyagból készül: formára nyomják, megszárítják, majd nagy kemencében **kiégetik**. A mai falazótéglák belsejében sok kis **lyuk** van.',
          'A lyukak miatt a tégla **könnyebb**, a bennük lévő levegő pedig **szigetel**, így a fal nem engedi ki könnyen a meleget.',
          'A kőműves a téglákat **habarccsal** ragasztja össze, és mindig **eltolva** rakja őket, mint a lego-elemeket. Így egy repedés nem tud egyenesen végigfutni a falon.'
        ],
        art: p3, caption: 'Üreges tégla és egy fal, „kötésben” rakva.',
        tudtad: 'A tégla nagyon régi építőanyag: már több ezer évvel ezelőtt is égettek téglát a Közel-Keleten.'
      },
      {
        type: 'kerdes', title: 'Mi az a vasbeton?',
        text: [
          'A **beton** cement, homok, kavics és víz keveréke. Nem egyszerűen megszárad, hanem a cement és a víz **vegyi reakcióba** lép, és a keverék kőkeményre köt.',
          'A beton nagyon jól bírja, ha **nyomják**, de könnyen elreped, ha **húzzák**. Egy meghajló gerendában alul éppen húzás ébred.',
          'Ezért a betonba **acélrudakat** tesznek: a **betonacél** jól bírja a húzást. Az így készült **vasbeton** erős és tartós. Ebből készülnek a födémek, oszlopok és sok híd.'
        ],
        art: p4, caption: 'Ugyanaz a teher: a sima beton megreped, a vasbeton kibírja.',
        tudtad: 'A vasbeton egyik úttörője **Joseph Monier** francia kertész volt. **1867-ben** szabadalmaztatta drótbetétes virágládáit.'
      },
      {
        type: 'abra', title: 'Hogyan emel a toronydaru?',
        art: p5, caption: 'A toronydaru felcímkézve. Az ellensúly nélkül a daru előrebillenne.',
        text: [
          'A **toronydaru** olyan, mint egy óriási **mérleghinta**. Az egyik oldalon a hosszú **gém** viszi a terhet, a másik oldalon nehéz **betontömbök** tartanak egyensúlyt.',
          'A daruskezelő magasan, a **fülkében** ül. A **futómacskát** előre-hátra mozgatja a gémen, a **horgot** pedig kötéllel engedi le vagy húzza fel.'
        ],
        extra: 'A daru teherbírása a horog távolságától függ: minél kijjebb van a futómacska, annál kisebb terhet szabad emelni, mert annál nagyobb a forgatónyomaték. A modern darukban elektronika figyeli és tiltja a túlterhelést.'
      },
      {
        type: 'kerdes', title: 'Hogyan tart egy kőhíd ragasztó nélkül?',
        text: [
          'Nézd meg a kőből rakott **boltívet**! A kövek ék alakúak. Mindegyik a szomszédjának **feszül**, és a terhet oldalra-lefelé továbbadja.',
          'A legfelső kő a **zárókő**. Amíg nincs a helyén, az ívet fából készült **állvány** tartja. Ha a zárókő bekerül, az ív megáll magától.',
          'A rómaiak sok boltíves hidat és vízvezetéket építettek. Némelyik **kétezer év** után is áll.'
        ],
        art: p6, caption: 'A boltív a terhet a pillérekre vezeti.',
        tudtad: 'Próbáld ki: ha két könyvet egymásnak döntesz, úgy, hogy a tetejük összeér, „sátrat” kapsz – ez is a nyomóerővel áll meg.'
      },
      {
        type: 'abra', title: 'Milyen hidak vannak?',
        art: p7, caption: 'Négy gyakori hídtípus.',
        text: [
          'A **gerendahíd** a legegyszerűbb: merev gerenda fekszik a pilléreken. Az **ívhíd** íve a terhet a partokra nyomja.',
          'A **függőhídnál** a pálya hosszú kábeleken lóg, amelyek a magas **pilonokon** futnak át. A **ferdekábeles hídnál** a kábelek egyenesen a pilonból indulnak a pályához.'
        ],
        extra: 'Budapesten függőhíd a Széchenyi Lánchíd és az Erzsébet híd, ferdekábeles híd pedig a Megyeri híd. A gerendahidaknál a pálya hajlítva dolgozik, az ívnél és a pilonnál a nyomás, a kábeleknél a húzás a fő igénybevétel.'
      },
      {
        type: 'kerdes', title: 'Hogyan tart a Lánchíd?',
        text: [
          'A **Széchenyi Lánchíd** függőhíd. A két kőtornyon hatalmas **vasláncok** futnak át. A híd pályája **függesztőrudakon** lóg a láncokon.',
          'A láncokat a teher **húzza**, a tornyokat **nyomja**. A lánc két vége a parton, mélyen a föld alatt **le van horgonyozva**, hogy ne csússzon el.',
          'A hidat **1849-ben** adták át. **William Tierney Clark** tervezte, és **Clark Ádám** vezette az építését. Ő volt Budapest első állandó Duna-hídja.'
        ],
        art: p8, caption: 'A Lánchíd oldalnézetből (vázlat).',
        tudtad: 'A hídfőknél négy kőoroszlán áll. A legenda szerint nincs nyelvük – pedig van, csak alulról nem látszik.'
      },
      {
        type: 'kerdes', title: 'Hogyan épül a felhőkarcoló?',
        text: [
          'A felhőkarcolót nem a falai tartják, hanem egy belső **váz**: acél- vagy vasbeton oszlopok és gerendák rácsa. A külső **üvegfal** csak egy könnyű „bőr” rajta.',
          'A közepén erős **betonmag** áll, benne a **liftek** és a lépcsők. Lift nélkül senki sem gyalogolna fel a 80. emeletre!',
          'A nehéz épület alatt **cölöpök** nyúlnak mélyre a földbe, sokszor egészen a kemény kőzetig.'
        ],
        art: p9, caption: 'Épülő felhőkarcoló: lent már kész az üvegfal, fent még csak a váz áll.',
        tudtad: 'A világ legmagasabb épülete a dubaji **Burdzs Kalifa**: **828 méter** magas, 2010-ben adták át.'
      },
      {
        type: 'kerdes', title: 'Miért nem dől el a felhőkarcoló a szélben?',
        text: [
          'Magasban a szél nagyon erősen fúj. A felhőkarcoló ilyenkor kicsit **kileng**, mint egy fűszál – ez szándékos! A rugalmas váz **hajlik**, és nem törik el.',
          'Hogy a bent lévők ne érezzék a lengést, sok toronyba **lengéscsillapítót** építenek. A tajvani **Taipei 101** felhőkarcolóban egy kb. **660 tonnás** acélgolyó lóg kötélen. Amikor a torony kileng, a golyó lemarad, és visszafogja a mozgást.'
        ],
        art: p10, caption: 'A szaggatott vonal a lengést mutatja (eltúlozva).',
        extra: 'Az ilyen hangolt tömegcsillapító (TMD) a torony saját rezgésére van „hangolva”: fázisban késve mozog, és a lengés energiáját a hidraulikus csillapítók hővé alakítják.'
      },
      {
        type: 'abra', title: 'Hogyan áll meg egy ház földrengéskor?',
        art: p11, caption: 'Földrengésbiztos épület metszete.',
        text: [
          'Földrengéskor a talaj **ide-oda rázkódik**. A merev épület ilyenkor megrepedhet, ezért a veszélyes helyeken különleges módon építenek.',
          'Az épület állhat **gumi és acél rétegekből** álló alátéteken: ezek elnyelik a rázkódás egy részét. A falakban **átlós merevítések** és **csillapítók** segítenek, hogy az épület együtt mozogjon, de ne dőljön össze.'
        ],
        extra: 'Ez az alapszigetelés (báziszigetelés): a rugalmas sarukon az épület rezgési periódusa megnő, így a földrengés legerősebb rezgései kevésbé „hajtják meg”. Japánban és Új-Zélandon sok kórház és középület készül így.'
      },
      {
        type: 'kerdes', title: 'Miért ferde a pisai torony?',
        text: [
          'Az olasz **Pisa** városában álló harangtornyot **1173-ban** kezdték építeni. Alatta **puha, agyagos talaj** van, amely az egyik oldalon jobban összenyomódott.',
          'A torony már építés közben **dőlni kezdett**. Az építők a felsőbb emeleteket kicsit „visszafelé” hajlították, ezért a torony enyhén **ívelt** is.',
          '**1990 és 2001** között mérnökök megmentették: a magasabb oldal alól óvatosan földet szedtek ki. A torony kicsit **visszaegyenesedett**, és ma kb. **4 fokkal** dől.'
        ],
        art: p12, caption: 'A pisai torony dőlése (vázlat).',
        tudtad: 'A torony építése a háborúk és szünetek miatt kb. **200 évig** tartott. A szünetekben a talaj összetömörödött – talán ezért nem dőlt össze.'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🔺', t: 'Az egyiptomi **Kheopsz-piramis** kb. 4500 éves. Közel **3800 évig** ez volt a Föld legmagasabb építménye.' },
          { icon: '🗼', t: 'Az **Eiffel-torony** vasból készült, és nyári hőségben néhány centivel **magasabb**, mert a fém melegben kitágul.' },
          { icon: '🏛️', t: 'A római **Pantheon** betonkupolája kb. 1900 éve áll – ma is a világ legnagyobb **vasalatlan** betonkupolája.' },
          { icon: '🧱', t: 'Az **Országház** építéséhez kb. **40 millió** téglát használtak fel.' }
        ],
        art: p13
      },
      {
        type: 'idovonal', title: 'Híres építmények időrendben',
        text: ['Az ember mindig magasabbat és merészebbet akart építeni.'],
        items: [
          { y: 'Kr. e. 2560 körül', t: 'Elkészül a gízai **Kheopsz-piramis**.' },
          { y: 'Kr. u. 125 körül', t: 'Rómában felépül a **Pantheon** betonkupolája.' },
          { y: '1173', t: 'Elkezdik építeni a **pisai tornyot**.' },
          { y: '1849', t: 'Átadják a budapesti **Lánchidat**.' },
          { y: '1885', t: 'Chicagóban elkészül az egyik első **acélvázas felhőkarcoló**, a 10 emeletes Home Insurance Building.' },
          { y: '1889', t: 'Párizsban felépül az **Eiffel-torony**.' },
          { y: '1931', t: 'New Yorkban átadják az **Empire State Buildinget**.' },
          { y: '2010', t: 'Dubajban megnyílik a 828 méteres **Burdzs Kalifa**.' }
        ]
      }
    ],
    quiz: [
      { q: 'Miért kell a ház alapját a fagyhatár alá vinni?', options: ['Hogy a pince nagyobb és tágasabb legyen', 'Hogy a fagy ne emelje meg a házat', 'Hogy több tégla férjen el a falakba', 'Hogy a ház teteje könnyebb lehessen'], answer: 1, explain: 'A megfagyó víz kitágul, és megemelheti az alapot. A fagyhatár alatt a talaj nem fagy meg.' },
      { q: 'Mi kerül a betonba, hogy vasbeton legyen belőle?', options: ['Fadeszkák', 'Papírlapok', 'Acélrudak', 'Szalmaszálak'], answer: 2, explain: 'A betonacél (acélrúd) veszi fel a húzást, amit a beton egyedül nem bírna.' },
      { q: 'Mire való a toronydaru ellensúlya?', options: ['Hogy a daru ne billenjen előre', 'Hogy a daru gyorsabban forogjon', 'Hogy a darus melegben legyen', 'Hogy a horog hosszabb legyen'], answer: 0, explain: 'Az ellensúly a gém másik oldalán egyensúlyt tart, így a daru nem dől a teher felé.' },
      { q: 'Hogy hívják a boltív legfelső, középső kövét?', options: ['Sarokkő', 'Zárókő', 'Malomkő', 'Határkő'], answer: 1, explain: 'A zárókő az ív tetején ül; amíg nincs a helyén, az ívet állvány tartja.' },
      { q: 'Milyen hídtípus a budapesti Lánchíd?', options: ['Ívhíd', 'Gerendahíd', 'Ferdekábeles híd', 'Függőhíd'], answer: 3, explain: 'A Lánchíd pályája függesztőrudakon lóg a tornyokon átvetett láncokon – ez függőhíd.' },
      { q: 'Mi okozza a pisai torony dőlését?', options: ['Egy erős, régi vihar', 'Egy hatalmas villámcsapás', 'A puha, agyagos talaj', 'A sok nehéz harang'], answer: 2, explain: 'A torony alatt puha, agyagos talaj van, amely az egyik oldalon jobban összenyomódott.' }
    ],
    stickers: {
      read: { name: 'Védősisak', svg: '<g stroke="#2b2b2b" stroke-width="2.4" stroke-linejoin="round"><path d="M18 64 C18 34 82 34 82 64 Z" fill="#f0b429"/><path d="M44 36 C44 30 56 30 56 36 V58 H44 Z" fill="#f6c84a"/><path d="M10 64 H90 V72 H10 Z" fill="#e0a020"/><path d="M28 50 C30 44 36 40 42 38" fill="none" stroke="#ffffff" stroke-width="3" opacity=".7"/></g>' },
      quiz: { name: 'Toronydaru', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><rect x="36" y="26" width="10" height="64" fill="none"/><path d="M36 34 L46 42 M46 34 L36 42 M36 50 L46 58 M46 50 L36 58 M36 66 L46 74 M46 66 L36 74" stroke="#a8781a"/><path d="M14 18 H90 V24 H14 Z" fill="#f0b429"/><path d="M38 18 L41 6 L44 18" fill="#f0b429"/><rect x="14" y="24" width="12" height="10" fill="#8a8a8a"/><path d="M78 24 V52" /><rect x="68" y="52" width="20" height="8" fill="#5a7a9a"/><rect x="28" y="88" width="26" height="6" fill="#b8b4aa"/></g>' }
    }
  });
})();
