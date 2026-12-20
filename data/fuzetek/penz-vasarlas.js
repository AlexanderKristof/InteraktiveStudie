/* „Miért? Hogyan?” képes füzet – A pénz és a vásárlás (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var GOLD = '#e0b53a', SILV = '#c8ccd0', COPP = '#c98a4a', GRN = '#3a8a5a';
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
  /* érme: (x, y) közép, r sugár, felirat, c szín, c2 belső mag színe (kétszínű érme) */
  function coin(x, y, r, txt, c, c2, fs) {
    var g = '<ellipse cx="' + (x + r * 0.12) + '" cy="' + (y + r * 0.14) + '" rx="' + r + '" ry="' + r + '" fill="#000" opacity=".15"/>';
    g += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + K.ball(c || GOLD, { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="1.4"/>';
    if (c2) g += '<circle cx="' + x + '" cy="' + y + '" r="' + f1(r * 0.66) + '" fill="' + K.ball(c2, { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="1"/>';
    else g += '<circle cx="' + x + '" cy="' + y + '" r="' + f1(r * 0.82) + '" fill="none" stroke="' + mix(c || GOLD, -0.35) + '" stroke-width="1"/>';
    if (txt) g += T(x, y + (fs || r * 0.5) * 0.36, txt, { s: fs || r * 0.5, w: 700, c: mix(c2 || c || GOLD, -0.6), h: false });
    return g;
  }
  /* bankjegy: (x, y) bal felső sarok, w, h, érték, alapszín */
  function note(x, y, w, h, val, c, rot) {
    var g = '<g' + (rot ? ' transform="rotate(' + rot + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')"' : '') + '>';
    g += R(x, y, w, h, K.grad('l', [mix(c, 0.55), mix(c, 0.25)], { x1: 0, y1: 0, x2: 1, y2: 1 }), 3, 1.4);
    g += '<rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="2" fill="none" stroke="' + mix(c, -0.25) + '" stroke-width=".8"/>';
    g += '<ellipse cx="' + f1(x + w * 0.3) + '" cy="' + f1(y + h * 0.5) + '" rx="' + f1(w * 0.14) + '" ry="' + f1(h * 0.3) + '" fill="' + mix(c, 0.1) + '" stroke="' + mix(c, -0.3) + '" stroke-width=".8"/>';
    g += T(x + w * 0.74, y + h * 0.58, val, { s: Math.min(h * 0.38, 18), w: 700, c: mix(c, -0.55), h: false });
    return g + '</g>';
  }
  function kid(x, y, h, c, hair, arm) { return K.human(x, y, h, { c: c, p: '#3d4a66', hair: hair || '#5a3b22', arm: arm }); }
  function piggy(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.5" stroke-linejoin="round">' +
      '<path d="M-30 6 v12 h8 v-8 M14 8 v10 h8 v-12" fill="#f2a0b0"/>' +
      '<ellipse cx="0" cy="0" rx="36" ry="24" fill="' + K.ball('#f6b4c2', { k: 0.35 }) + '"/>' +
      '<path d="M-14 -20 L-8 -32 L-2 -22 Z" fill="#f2a0b0"/>' +
      '<ellipse cx="38" cy="2" rx="8" ry="9" fill="#f2a0b0"/><circle cx="36" cy="0" r="1.6" fill="' + INK + '" stroke="none"/><circle cx="40" cy="4" r="1.6" fill="' + INK + '" stroke="none"/>' +
      '<circle cx="20" cy="-8" r="2.4" fill="' + INK + '" stroke="none"/>' +
      '<path d="M-36 -2 c-8 -4 -10 6 -4 6 c4 0 2 -6 -2 -4" fill="none"/>' +
      '<rect x="-12" y="-25" width="18" height="4" rx="2" fill="#5a2a3a" stroke="none"/></g>';
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(K.sky('#ffe3a8', '#fff6e0') +
    '<g opacity=".5">' + [[30, 40], [340, 60], [80, 230], [300, 230]].map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 Z" fill="#ffffff"/>'; }).join('') + '</g>' +
    note(40, 70, 150, 70, '10000', '#6a8ac8', -12) + note(210, 60, 150, 70, '2000', '#c88a4a', 10) +
    piggy(200, 190, 2.1) +
    coin(80, 236, 30, '100', SILV, GOLD) + coin(320, 240, 28, '200', GOLD, SILV) + coin(130, 270, 20, '50', SILV) + coin(270, 276, 18, '20', COPP) + coin(200, 110, 16, '10', SILV) +
    '<path d="M190 120 L196 138" stroke="' + INK + '" stroke-width="1" stroke-dasharray="2 3"/>',
    'Borító: rózsaszín malacpersely, körülötte forintérmék és két bankjegy');

  /* ---------- 1. Cserekereskedelem ---------- */
  function hen(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.3" stroke-linejoin="round">' +
      '<path d="M-4 0 v-8 M4 0 v-8" stroke="#e8a33a" stroke-width="2"/>' +
      '<path d="M-18 -18 C-20 -34 -4 -40 8 -34 C12 -44 22 -44 22 -36 L28 -32 L22 -30 C24 -20 16 -8 0 -8 C-10 -8 -16 -12 -18 -18 Z" fill="' + K.body('#b0642a', { k: 0.25 }) + '"/>' +
      '<path d="M-18 -18 C-28 -24 -30 -36 -22 -40 C-20 -32 -16 -26 -14 -24 Z" fill="#5a3a1a"/>' +
      '<path d="M12 -44 q3 -6 6 0 q3 -5 5 2" fill="#d84a3a"/><circle cx="18" cy="-36" r="1.4" fill="' + INK + '" stroke="none"/></g>';
  }
  function sack(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.4" stroke-linejoin="round">' +
      '<path d="M-18 0 C-24 -14 -20 -30 -10 -36 L-12 -42 H12 L10 -36 C20 -30 24 -14 18 0 Z" fill="' + K.body('#d8c08a', { k: 0.2 }) + '"/>' +
      '<path d="M-10 -36 H10" stroke-width="2"/><path d="M-12 -44 l4 -6 m4 6 l0 -8 m4 8 l4 -6" stroke="#c8a040" stroke-width="2"/></g>';
  }
  function pot(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.4" stroke-linejoin="round">' +
      '<path d="M-12 0 C-22 -8 -22 -26 -10 -32 L-8 -38 H8 L10 -32 C22 -26 22 -8 12 0 Z" fill="' + K.body('#c0643a', { k: 0.25 }) + '"/>' +
      '<path d="M-16 -18 H16" stroke="#f2d8a0" stroke-width="2.4"/><path d="M-14 -12 l4 -4 l4 4 l4 -4 l4 4 l4 -4 l4 4" fill="none" stroke="#f2d8a0" stroke-width="1.4"/></g>';
  }
  var p1 = K.svg(K.sky('#cfe8f7', '#fbf5e4') +
    K.ground(220, { c: '#c8b88a', pat: 'sand' }) +
    '<path d="M150 120 L200 70 L250 120 Z" fill="' + K.body('#c0503a') + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M160 120 V200 M240 120 V200" stroke="#7a5233" stroke-width="4"/>' +
    R(150, 196, 100, 30, K.body('#a8743a'), 2, 1.4) +
    K.human(90, 250, 90, { c: '#5a8a4a', p: '#5a4a3a', hair: '#3a2a1a', arm: 'up' }) +
    K.human(310, 250, 86, { c: '#8a5aa0', p: '#4a3a5a', hair: '#8a5a2a' }) +
    hen(130, 196, 1.1) + sack(270, 196, 1.1) + pot(190, 196, 0.9) +
    arr(150, 150, 240, 150, '#2f6bb4', 2.6) + arr(250, 170, 160, 170, '#c0392b', 2.6) +
    '<g stroke="' + INK + '" stroke-width="1.3">' + R(40, 40, 90, 44, '#ffffff', 14, 1.4) + '<path d="M80 84 L86 96 L94 84" fill="#ffffff"/></g>' +
    T(85, 58, 'Adok egy tyúkot,', { s: 11 }) + T(85, 74, 'ha kapok gabonát!', { s: 11 }) +
    '<g stroke="' + INK + '" stroke-width="1.3">' + R(262, 30, 128, 44, '#ffffff', 14, 1.4) + '<path d="M310 74 L316 86 L324 74" fill="#ffffff"/></g>' +
    T(326, 48, 'De nekem tyúk', { s: 11 }) + T(326, 64, 'helyett kancsó kell…', { s: 11 }) +
    L(130, 182, 60, 200, 'tyúk', 'end') +
    L(282, 176, 340, 108, 'zsák\ngabona', 'middle') +
    L(190, 176, 200, 270, 'cserépkancsó', 'middle'),
    'Két ember egy piaci standnál: az egyik tyúkot ajánl gabonáért, a másiknak viszont inkább cserépkancsó kellene; nyilak mutatják a cserét');

  /* ---------- 2. Az első érmék ---------- */
  function denar(x, y, r) {
    var g = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + K.ball(SILV, { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="1.4"/>';
    g += '<circle cx="' + x + '" cy="' + y + '" r="' + f1(r * 0.72) + '" fill="none" stroke="#5a5a5a" stroke-width="1" stroke-dasharray="2 2"/>';
    g += '<path d="M' + x + ' ' + f1(y - r * 0.55) + ' V' + f1(y + r * 0.55) + ' M' + f1(x - r * 0.55) + ' ' + y + ' H' + f1(x + r * 0.55) + '" stroke="#4a4a4a" stroke-width="' + f1(r * 0.12) + '"/>';
    g += [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(function (d) { return '<circle cx="' + f1(x + d[0] * r * 0.3) + '" cy="' + f1(y + d[1] * r * 0.3) + '" r="' + f1(r * 0.07) + '" fill="#4a4a4a"/>'; }).join('');
    return g;
  }
  function lump(x, y, r) { return '<path d="M' + (x - r) + ' ' + y + ' C' + (x - r) + ' ' + (y - r * 0.9) + ' ' + (x + r * 0.2) + ' ' + (y - r * 1.1) + ' ' + (x + r) + ' ' + (y - r * 0.3) + ' C' + (x + r * 1.1) + ' ' + (y + r * 0.6) + ' ' + (x + r * 0.2) + ' ' + (y + r) + ' ' + (x - r * 0.4) + ' ' + (y + r * 0.8) + ' C' + (x - r * 0.9) + ' ' + (y + r * 0.6) + ' ' + (x - r) + ' ' + (y + r * 0.3) + ' ' + (x - r) + ' ' + y + ' Z" fill="' + K.ball('#e8c860', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M' + (x - r * 0.3) + ' ' + (y - r * 0.2) + ' c4 -6 10 -6 12 0" fill="none" stroke="#8a6a1a" stroke-width="1.6"/>'; }
  function shell(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="1.2"><ellipse cx="0" cy="0" rx="14" ry="10" fill="' + K.ball('#f6ead0', { k: 0.3 }) + '"/><path d="M-9 0 H9" stroke-width="1.6"/><path d="M-6 -2 v4 M-2 -2 v4 M2 -2 v4 M6 -2 v4" stroke-width=".8"/></g>'; }
  var p2 = K.svg(paper('#f6efe0') +
    R(14, 30, 372, 240, K.grad('l', ['#7a2a3a', '#5a1a2a']), 12, 1.6) +
    '<rect x="14" y="30" width="372" height="240" rx="12" fill="' + K.pat('cross', '#3a0a1a', { op: 0.25 }) + '"/>' +
    shell(60, 90, 1.3) + shell(96, 76, 1.1) + shell(82, 112, 1.2) +
    '<path d="M150 70 L176 64 L196 70 L196 110 L150 110 Z" fill="' + K.body('#f4f4f4', { k: 0.12 }) + '" stroke="' + INK + '" stroke-width="1.3"/><path d="M156 80 l6 -4 M166 90 l8 -4 M176 100 l6 -2" stroke="#c8c8c8" stroke-width="1.2"/>' +
    lump(250, 92, 24) +
    denar(330, 92, 26) +
    coin(110, 200, 40, '', SILV, GOLD) +
    T(110, 196, '100', { s: 18, w: 700, c: '#3a3a3a', h: false }) + T(110, 214, 'FORINT', { s: 8.5, w: 700, c: '#3a3a3a', h: false }) +
    R(210, 176, 150, 66, K.grad('l', ['#c8dcf0', '#8ab0d8'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 4, 1.4) +
    '<ellipse cx="250" cy="209" rx="22" ry="22" fill="#d8e8f8" stroke="#5a7aa0" stroke-width="1"/><path d="M246 200 v18 M254 200 v18 M244 209 h20" stroke="#5a7aa0" stroke-width="1.3"/>' +
    T(320, 214, 'MINTA', { s: 15, w: 700, c: '#2a4a7a', h: false }) +
    L(82, 112, 40, 150, 'kagylók', 'middle') +
    L(176, 70, 176, 140, 'sótömb', 'middle') +
    L(250, 110, 250, 150, 'aranyrög', 'middle') +
    L(330, 66, 330, 48, 'Szent István dénárja', 'middle') +
    L(110, 240, 110, 258, 'mai érme', 'middle') +
    L(286, 242, 286, 258, 'mai bankjegy (vázlat)', 'middle'),
    'Pénz régen és ma egy bársonnyal bélelt tálcán: kagylók, sótömb, aranyrög, Szent István keresztes ezüstdénárja, egy mai forintérme és egy bankjegyvázlat');

  /* ---------- 3. Egy érme közelről ---------- */
  var p3 = K.svg(paper('#f3f3f5') +
    /* előlap */
    '<ellipse cx="128" cy="160" rx="96" ry="96" fill="#000" opacity=".12" transform="translate(6 8)"/>' +
    '<circle cx="128" cy="160" r="96" fill="' + K.ball(SILV, { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<circle cx="128" cy="160" r="62" fill="' + K.ball(GOLD, { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    T(128, 166, '100', { s: 40, w: 700, c: '#5a4410', h: false }) + T(128, 194, 'FORINT', { s: 13, w: 700, c: '#5a4410', h: false }) +
    T(128, 84, 'MAGYARORSZÁG', { s: 12, w: 700, c: '#3a3a3a', h: false }) + T(128, 246, '2026', { s: 12, w: 700, c: '#3a3a3a', h: false }) +
    /* perem nagyítva */
    '<g transform="translate(320 160)">' +
    '<path d="M-44 -70 H44 V70 H-44 Z" fill="' + K.grad('l', [mix(SILV, 0.3), mix(SILV, -0.25)], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    (function () { var h = '', y; for (y = -66; y <= 66; y += 6) h += '<path d="M-44 ' + y + ' H44" stroke="#7a7e84" stroke-width="1.6"/>'; return h; })() +
    '</g>' +
    '<path d="M222 140 L276 90 M222 180 L276 230" stroke="#c0392b" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    '<circle cx="222" cy="160" r="12" fill="none" stroke="#c0392b" stroke-width="1.6"/>' +
    L(60, 92, 30, 40, 'külső gyűrű', 'start') +
    L(160, 120, 196, 40, 'belső mag (más fém)', 'start') +
    L(128, 166, 22, 290, 'címlet: 100 forint', 'start') +
    L(128, 80, 150, 18, 'felirat', 'middle') +
    L(140, 244, 180, 276, 'verés éve', 'start') +
    L(336, 210, 330, 256, 'recézett perem\n(nagyítva)', 'middle'),
    'Egy kétszínű 100 forintos érme rajza: külső gyűrű, más fémből készült belső mag, címlet, felirat és verési év; mellette nagyítva a recézett perem');

  /* ---------- 4. A forint címletei ---------- */
  var p4 = K.svg(paper('#f5f8f2') +
    T(200, 24, 'Érmék', { s: 14, w: 700 }) +
    coin(40, 64, 16, '5', '#d8c080') + coin(86, 64, 18, '10', SILV) + coin(138, 64, 20, '20', COPP) + coin(196, 64, 22, '50', SILV) + coin(258, 64, 24, '100', SILV, GOLD) + coin(326, 64, 26, '200', GOLD, SILV) +
    T(200, 124, 'Bankjegyek', { s: 14, w: 700 }) +
    note(14, 136, 120, 56, '500', '#b8505a') + note(140, 136, 120, 56, '1000', '#5a7ac8') + note(266, 136, 120, 56, '2000', '#c08040') +
    note(14, 202, 120, 56, '5000', '#a06ac0') + note(140, 202, 120, 56, '10000', '#6a9ac0') + note(266, 202, 120, 56, '20000', '#8a6a5a') +
    T(200, 284, 'Készpénznél a végösszeget 0-ra vagy 5-re kerekítik.', { s: 11.5, w: 700, c: '#2a5a3a' }),
    'A forint mai címletei: 5, 10, 20, 50, 100 és 200 forintos érmék; 500, 1000, 2000, 5000, 10 000 és 20 000 forintos bankjegyek (színes vázlatok)');

  /* ---------- 5. A bankjegy védelme ---------- */
  var p5 = K.svg(paper('#f2f4f8') +
    '<rect x="34" y="66" width="332" height="166" rx="6" fill="#000" opacity=".12" transform="translate(5 6)"/>' +
    R(34, 66, 332, 166, K.grad('l', ['#e6eefa', '#b8cce8'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 6, 1.8) +
    '<rect x="42" y="74" width="316" height="150" rx="4" fill="' + K.pat('waves', '#7a90b8', { op: 0.3 }) + '" stroke="#7a90b8" stroke-width="1"/>' +
    /* vízjel helye */
    '<ellipse cx="96" cy="150" rx="36" ry="48" fill="#f6f9fd" stroke="#9ab0d0" stroke-width="1"/>' +
    '<path d="M80 140 C80 120 112 120 112 140 C112 162 96 170 96 170 C96 170 80 162 80 140 Z M74 186 C80 172 112 172 118 186" fill="none" stroke="#c4d0e0" stroke-width="3"/>' +
    /* biztonsági szál */
    '<path d="M160 66 V232" stroke="#5a6a8a" stroke-width="3" stroke-dasharray="6 4"/>' +
    /* hologram fólia */
    R(300, 82, 46, 60, K.grad('l', ['#f8d0f0', '#c0f0f0', '#f8f0b0', '#c0d8f8'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 4, 1.2) +
    '<path d="M310 100 l10 -8 l10 8 l-10 8 Z M310 124 h26" fill="none" stroke="#8a7aa0" stroke-width="1.2"/>' +
    /* színváltó szám */
    T(250, 214, '1000', { s: 26, w: 700, c: '#3a6a5a', h: false }) +
    T(206, 120, 'MINTA', { s: 22, w: 700, c: '#2a4a7a', h: false }) + T(206, 140, 'nem igazi pénz', { s: 11, c: '#2a4a7a', h: false }) +
    /* mikroírás */
    '<path d="M180 168 H290" stroke="#3a4a6a" stroke-width="2.2" stroke-dasharray="1 1"/>' +
    /* kitapintható jel */
    '<path d="M52 92 h14 M52 100 h14 M52 108 h14" stroke="#2a3a5a" stroke-width="2.4" stroke-linecap="round"/>' +
    /* UV-rostok */
    '<path d="M320 170 l8 4 M334 196 l6 -6 M300 200 l8 2 M348 160 l4 8" stroke="#e8a020" stroke-width="1.6"/>' +
    L(96, 170, 40, 280, 'vízjel (fény felé tartva látszik)', 'start') +
    L(160, 222, 180, 258, 'biztonsági szál', 'start') +
    L(323, 82, 344, 30, 'csillogó fólia', 'middle') +
    L(250, 206, 300, 268, 'színváltó szám', 'start') +
    L(240, 168, 236, 30, 'apró mikroírás', 'middle') +
    L(59, 100, 40, 40, 'kitapintható jel\n(látássérülteknek)', 'start') +
    L(340, 190, 396, 162, 'UV-fényben\nvilágító szálak', 'end'),
    'Egy MINTA feliratú bankjegyvázlat felcímkézett védelmekkel: vízjel, biztonsági szál, csillogó fólia, színváltó szám, mikroírás, kitapintható jel és UV-fényben világító szálak');

  /* ---------- 6. Ki gyártja a pénzt? ---------- */
  var p6 = K.svg(paper('#f4f2ee') +
    /* nyomdagép */
    R(30, 110, 200, 110, K.body('#7a8a9a', { k: 0.2 }), 6, 1.6) +
    C(80, 160, 30, K.ball('#a8b0b8', { k: 0.35 }), 1.5) + C(150, 160, 30, K.ball('#a8b0b8', { k: 0.35 }), 1.5) + C(80, 160, 6, '#4a4a4a', 1) + C(150, 160, 6, '#4a4a4a', 1) +
    R(186, 128, 30, 20, '#2a3a4a', 2, 1.2) + '<circle cx="194" cy="138" r="3" fill="#4ad06a"/><circle cx="206" cy="138" r="3" fill="#e8a020"/>' +
    R(20, 220, 220, 16, K.body('#5a5a5a'), 2, 1.3) +
    /* ív bankjegyekkel */
    '<g transform="translate(230 150) rotate(-6)">' + R(0, 0, 150, 96, '#f8f8f4', 2, 1.4) +
    [0, 1, 2].map(function (r) { return [0, 1].map(function (c) { return note(6 + c * 72, 6 + r * 30, 66, 26, '', '#6a9ac0'); }).join(''); }).join('') + '</g>' +
    arr(232, 140, 262, 128, '#2a5a3a', 2.4) +
    /* pénzverés */
    '<g stroke="' + INK + '" stroke-width="1.4">' + R(290, 30, 40, 50, K.body('#8a8a8a'), 2, 1.4) + R(300, 80, 20, 20, K.body('#5a5a5a'), 0, 1.2) + R(280, 102, 60, 10, K.body('#5a5a5a'), 0, 1.2) + '</g>' +
    arr(352, 56, 352, 92, '#c0392b', 2.4) +
    coin(370, 116, 12, '', SILV, GOLD) + coin(346, 122, 10, '', COPP) +
    K.human(40, 290, 54, { c: '#ffffff', p: '#3a4a6a', hair: '#3a2a1a' }) +
    L(115, 160, 110, 70, 'nagy nyomóhengerek', 'middle') +
    L(305, 150, 300, 282, 'egy ívre sok bankjegy kerül', 'middle') +
    L(310, 56, 250, 40, 'érmeverő prés', 'end') +
    L(200, 138, 260, 250, 'ellenőrzés', 'start') +
    L(40, 240, 80, 286, 'szakember', 'start'),
    'Pénzgyártás: bankjegynyomó gép nagy hengerekkel, egy ív, amelyre több bankjegy kerül, és egy érmeverő prés, amely fémkorongokból érmét ver');

  /* ---------- 7. A bank ---------- */
  var p7 = K.svg(K.sky('#d8ecf8', '#f6fbfe') +
    '<path d="M0 260 H400 V300 H0 Z" fill="' + K.body('#c8c0b0') + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    P('M90 90 L200 40 L310 90 Z', K.body('#e8e0d0', { k: 0.15 }), 1.6) +
    R(96, 90, 208, 14, K.body('#e8e0d0'), 0, 1.4) +
    [116, 156, 244, 284].map(function (x) { return R(x - 8, 104, 16, 128, K.body('#f4efe4', { k: 0.2, x1: 0, y1: 0, x2: 1, y2: 0 }), 0, 1.2); }).join('') +
    R(96, 232, 208, 14, K.body('#e8e0d0'), 0, 1.4) + R(86, 246, 228, 14, K.body('#d8d0c0'), 0, 1.4) +
    T(200, 76, 'BANK', { s: 16, w: 700, c: '#3a3a3a' }) +
    /* páncélterem ajtó */
    C(200, 168, 34, K.ball('#a8b0b8', { k: 0.35 }), 2) + C(200, 168, 24, 'none', 1.2) +
    '<path d="M200 150 V186 M182 168 H218 M188 156 L212 180 M212 156 L188 180" stroke="' + INK + '" stroke-width="2"/>' + C(200, 168, 6, '#5a5a5a', 1.2) +
    kid(40, 260, 70, '#e8762a', '#8a5a2a') + kid(360, 260, 74, '#3a6aa0', '#2a1a0a') +
    arr(64, 196, 110, 196, GRN, 3) + coin(84, 184, 9, '', GOLD) +
    arr(290, 214, 336, 214, '#c0392b', 3) + coin(316, 202, 9, '', GOLD) +
    L(222, 186, 250, 270, 'páncélterem', 'start') +
    L(84, 192, 30, 150, 'betét: pénzt\nteszel be', 'start') +
    L(316, 210, 330, 150, 'hitel: kölcsön, amit\nvissza kell adni', 'middle') +
    L(240, 70, 300, 24, 'számlát nyitnak neked', 'middle'),
    'Egy bank épülete páncélteremmel: balra egy gyerek pénzt tesz be (betét), jobbra valaki hitelt kap, amit vissza kell fizetnie');

  /* ---------- 8. A bankkártya ---------- */
  function cardFront(x, y) {
    return R(x, y, 170, 108, K.grad('l', ['#3a6aa8', '#1f3f6a'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 10, 1.8) +
      '<path d="M' + x + ' ' + (y + 70) + ' C' + (x + 50) + ' ' + (y + 50) + ' ' + (x + 110) + ' ' + (y + 90) + ' ' + (x + 170) + ' ' + (y + 60) + '" fill="none" stroke="#5a8ac8" stroke-width="6" opacity=".6"/>' +
      R(x + 18, y + 32, 28, 22, K.grad('l', ['#f4dc8a', '#c8a040'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 4, 1.2) +
      '<path d="M' + (x + 18) + ' ' + (y + 43) + ' h28 M' + (x + 32) + ' ' + (y + 32) + ' v22 M' + (x + 26) + ' ' + (y + 32) + ' v8 M' + (x + 38) + ' ' + (y + 46) + ' v8" stroke="#8a6a1a" stroke-width="1"/>' +
      '<path d="M' + (x + 140) + ' ' + (y + 34) + ' q6 9 0 18 M' + (x + 147) + ' ' + (y + 30) + ' q8 13 0 26 M' + (x + 154) + ' ' + (y + 26) + ' q10 17 0 34" fill="none" stroke="#ffffff" stroke-width="2"/>' +
      T(x + 14, y + 76, '1234 5678 9012 3456', { s: 12.5, w: 700, c: '#ffffff', a: 'start' }) +
      T(x + 14, y + 96, 'KISS ANNA', { s: 10.5, w: 700, c: '#ffffff', a: 'start' }) + T(x + 120, y + 96, '12/29', { s: 10.5, w: 700, c: '#ffffff', a: 'start' }) +
      T(x + 156, y + 18, 'BANK', { s: 11, w: 700, c: '#ffffff', a: 'end' });
  }
  function cardBack(x, y) {
    return R(x, y, 170, 108, K.grad('l', ['#3a6aa8', '#1f3f6a'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 10, 1.8) +
      '<rect x="' + x + '" y="' + (y + 14) + '" width="170" height="22" fill="#1a1a1a"/>' +
      R(x + 14, y + 50, 104, 20, '#f4f0e4', 2, 1) + '<path d="M' + (x + 20) + ' ' + (y + 62) + ' c8 -8 14 6 22 -2 s12 4 18 -2" fill="none" stroke="#2a3a8a" stroke-width="1.4"/>' +
      R(x + 124, y + 50, 32, 20, '#ffffff', 2, 1) + T(x + 140, y + 64, '***', { s: 12, w: 700, c: '#3a3a3a', h: false });
  }
  var p8 = K.svg(paper('#eef2f7') +
    cardFront(20, 60) + cardBack(210, 120) +
    T(105, 46, 'előlap', { s: 12, w: 700 }) + T(295, 106, 'hátoldal', { s: 12, w: 700 }) +
    L(52, 103, 30, 210, 'chip: ebben vannak\na titkos adatok', 'start') +
    L(147, 116, 180, 30, 'érintéses fizetés jele', 'start') +
    L(70, 136, 70, 270, 'kártyaszám', 'middle') +
    L(150, 152, 170, 270, 'lejárat (hónap/év)', 'middle') +
    L(270, 145, 260, 260, 'mágnescsík', 'middle') +
    L(260, 182, 330, 280, 'aláírás', 'middle') +
    L(350, 180, 380, 240, 'biztonsági kód', 'end'),
    'Bankkártya előlapja és hátoldala felcímkézve: chip, érintéses fizetés jele, kártyaszám, név, lejárati dátum, mágnescsík, aláírási csík és biztonsági kód');

  /* ---------- 9. Honnan jön a pénz a kártyán? ---------- */
  var p9 = K.svg(paper('#f3f6fa') +
    /* számla doboz */
    R(20, 80, 120, 140, K.body('#e8eef6', { k: 0.1 }), 8, 1.6) + T(80, 104, 'a te számlád', { s: 12, w: 700 }) +
    coin(56, 150, 16, '', GOLD) + coin(92, 140, 14, '', SILV) + coin(76, 178, 15, '', SILV, GOLD) + coin(108, 182, 12, '', COPP) +
    T(80, 210, 'egyenleg: 8000 Ft', { s: 11, w: 700 }) +
    /* fizetőterminál */
    R(270, 100, 80, 120, K.body('#3a3a3a', { k: 0.25 }), 10, 1.6) + R(282, 112, 56, 30, '#bfe8c0', 3, 1.2) + T(310, 132, '2500 Ft', { s: 11, w: 700, c: '#1a4a2a', h: false }) +
    [0, 1, 2].map(function (r) { return [0, 1, 2].map(function (c) { return R(284 + c * 18, 150 + r * 18, 14, 12, '#8a8a8a', 2, 1); }).join(''); }).join('') +
    '<g transform="translate(232 70) rotate(-20)">' + R(0, 0, 60, 38, K.grad('l', ['#3a6aa8', '#1f3f6a']), 4, 1.4) + R(8, 12, 10, 8, '#e8c860', 1, .8) + '</g>' +
    arr(150, 160, 260, 160, GRN, 3) +
    T(205, 150, '−2500 Ft', { s: 13, w: 700, c: '#1a5a3a' }) +
    T(205, 190, 'maradt: 5500 Ft', { s: 12, w: 700, c: '#3a3a3a' }) +
    L(310, 128, 340, 40, 'kijelző', 'middle') +
    L(296, 174, 330, 250, 'PIN-kód beütése\n(titkos!)', 'middle') +
    L(250, 84, 190, 40, 'kártya', 'end') +
    L(56, 150, 40, 250, 'a pénz a bankban van', 'start'),
    'A bankkártyás fizetés: a kártya a terminálon jelzi a bankodnak, hogy a számládról 2500 forint menjen át a boltnak; a 8000 forintos egyenlegből 5500 marad');

  /* ---------- 10. Spórolás ---------- */
  function jar(x, y, lbl, c, n) {
    var g = '<path d="M' + (x - 34) + ' ' + (y - 96) + ' H' + (x + 34) + ' V' + (y - 88) + ' C' + (x + 44) + ' ' + (y - 84) + ' ' + (x + 44) + ' ' + (y - 76) + ' ' + (x + 44) + ' ' + (y - 70) + ' V' + (y - 8) + ' C' + (x + 44) + ' ' + (y - 2) + ' ' + (x + 38) + ' ' + y + ' ' + (x + 32) + ' ' + y + ' H' + (x - 32) + ' C' + (x - 38) + ' ' + y + ' ' + (x - 44) + ' ' + (y - 2) + ' ' + (x - 44) + ' ' + (y - 8) + ' V' + (y - 70) + ' C' + (x - 44) + ' ' + (y - 76) + ' ' + (x - 44) + ' ' + (y - 84) + ' ' + (x - 34) + ' ' + (y - 88) + ' Z" fill="#e8f4fb" stroke="' + INK + '" stroke-width="1.6" opacity=".95"/>', i;
    for (i = 0; i < n; i++) g += coin(x - 22 + (i % 3) * 22, y - 12 - Math.floor(i / 3) * 12, 10, '', i % 2 ? SILV : GOLD);
    g += R(x - 36, y - 106, 72, 12, c, 3, 1.4);
    g += R(x - 34, y - 66, 68, 20, '#ffffff', 3, 1.2) + T(x, y - 51, lbl, { s: 12, w: 700, c: mix(c, -0.4) });
    g += '<path d="M' + (x - 36) + ' ' + (y - 80) + ' V' + (y - 16) + '" stroke="#ffffff" stroke-width="4" opacity=".6"/>';
    return g;
  }
  var p10 = K.svg(paper('#fbf6ea') +
    R(0, 232, 400, 68, K.body('#c8a070', { k: 0.12 }), 0, 1.4) + '<rect y="232" width="400" height="68" fill="' + K.pat('wood', '#7a5233', { op: 0.35 }) + '"/>' +
    jar(70, 240, 'KÖLTÉS', '#e8762a', 4) + jar(190, 240, 'SPÓROLÁS', GRN, 9) + jar(310, 240, 'ADAKOZÁS', '#c04a7a', 2) +
    /* célkártya */
    '<g transform="translate(250 22)">' + R(0, 0, 140, 92, '#ffffff', 6, 1.4) + T(70, 18, 'Célom: társasjáték', { s: 11.5, w: 700 }) + T(70, 34, '4000 Ft', { s: 12, w: 700, c: GRN }) +
    [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return R(10 + i * 15.5, 46, 12, 12, i < 5 ? '#8fd0a0' : '#ffffff', 2, 1); }).join('') +
    T(70, 80, '5 hét kész, még 3!', { s: 11 }) + '</g>' +
    piggy(80, 70, 0.9) + coin(58, 30, 9, '', GOLD) +
    L(262, 74, 240, 70, 'minden hét\negy kocka', 'end') +
    L(190, 160, 150, 120, 'a legnagyobb rész\nmegy a célra', 'middle'),
    'Három befőttesüveg felirattal: költés, spórolás, adakozás; a spórolós üvegben van a legtöbb érme; mellette célkártya egy 4000 forintos társasjátékhoz, ahol 8-ból 5 kocka már be van színezve');

  /* ---------- 11. Ár és érték: két csomag ---------- */
  function box(x, y, w, h, c, lbl, wgt) {
    return R(x, y, w, h, K.body(c, { k: 0.2 }), 4, 1.6) + P('M' + x + ' ' + y + ' L' + (x + 12) + ' ' + (y - 10) + ' H' + (x + w + 12) + ' L' + (x + w) + ' ' + y + ' Z', mix(c, 0.25), 1.4) + P('M' + (x + w) + ' ' + y + ' L' + (x + w + 12) + ' ' + (y - 10) + ' V' + (y + h - 10) + ' L' + (x + w) + ' ' + (y + h) + ' Z', mix(c, -0.25), 1.4) +
      '<circle cx="' + (x + w / 2) + '" cy="' + (y + h * 0.42) + '" r="' + (w * 0.26) + '" fill="#ffe680" stroke="' + INK + '" stroke-width="1.2"/>' +
      T(x + w / 2, y + h * 0.42 + 5, lbl, { s: 14, w: 700, c: '#5a3a1a', h: false }) + T(x + w / 2, y + h - 12, wgt, { s: 12, w: 700, c: '#ffffff' });
  }
  function tag(x, y, price, sub) {
    return R(x, y, 96, 46, '#ffffff', 4, 1.4) + T(x + 48, y + 20, price, { s: 15, w: 700, c: '#c0392b' }) + T(x + 48, y + 37, sub, { s: 10.5, c: '#3a3a3a' });
  }
  var p11 = K.svg(paper('#f6f8f2') +
    R(10, 214, 380, 12, K.body('#a8a8a8'), 2, 1.3) +
    box(50, 104, 80, 110, '#d8743a', 'A', '500 g') + box(236, 54, 110, 160, '#3a7ac0', 'B', '1 kg') +
    tag(40, 236, '800 Ft', '1600 Ft / kg') + tag(244, 236, '1400 Ft', '1400 Ft / kg') +
    '<g stroke="' + INK + '" stroke-width="1.6"><path d="M200 50 V170" /><path d="M150 70 H250" stroke-width="2.4"/>' + C(200, 46, 6, GOLD, 1.3) +
    '<path d="M150 70 L136 110 H164 Z M250 70 L236 120 H264 Z" fill="none" stroke-width="1"/><path d="M130 110 H170 Q150 124 130 110 Z M230 120 H270 Q250 134 230 120 Z" fill="' + K.body('#c8a040') + '" stroke-width="1.3"/>' +
    '<path d="M184 170 H216 L222 180 H178 Z" fill="' + K.body('#8a8a8a') + '" stroke-width="1.3"/></g>' +
    coin(150, 102, 7, '', GOLD) + coin(250, 112, 7, '', GOLD) + coin(244, 108, 7, '', SILV) +
    L(120, 272, 150, 250, 'egységár:\n1 kg ára', 'start') +
    L(290, 268, 360, 206, 'olcsóbb\nkilónként!', 'middle') +
    L(200, 70, 120, 30, 'hasonlítsd össze!', 'end'),
    'Két csomag gabonapehely a polcon: az „A” 500 grammos, 800 forint (kilónként 1600 Ft), a „B” 1 kilós, 1400 forint (kilónként 1400 Ft); középen mérleg');

  /* ---------- 12. Az árcédula ---------- */
  var p12 = K.svg(paper('#f1f3f6') +
    R(20, 40, 280, 210, '#ffffff', 8, 2) +
    R(20, 40, 280, 38, K.body('#f0c020', { k: 0.15 }), 8, 2) + '<rect x="20" y="62" width="280" height="16" fill="#f0c020"/>' +
    T(36, 66, 'AKCIÓ', { s: 20, w: 700, c: '#a02a1a', a: 'start', h: false }) +
    T(36, 104, 'Ropogós müzli', { s: 17, w: 700, a: 'start' }) +
    T(36, 128, '500 g', { s: 14, a: 'start', c: '#3a3a3a' }) +
    T(36, 172, '999 Ft', { s: 18, a: 'start', c: '#7a7a7a' }) + '<path d="M34 166 L104 160" stroke="#c0392b" stroke-width="2.6"/>' +
    T(284, 194, '799 Ft', { s: 46, w: 700, a: 'end', c: '#c0392b' }) +
    T(36, 222, 'Egységár: 1598 Ft/kg', { s: 14, w: 700, a: 'start' }) +
    '<g>' + [0, 2, 3, 5, 6, 7, 9, 11, 12, 14].map(function (k) { return '<rect x="' + (226 + k * 5) + '" y="204" width="' + (k % 3 ? 2 : 3) + '" height="32" fill="#1a1a1a"/>'; }).join('') + '</g>' +
    T(36, 242, 'Az akció december 31-ig tart.', { s: 11, a: 'start', c: '#5a5a5a' }) +
    L(160, 98, 306, 96, 'a termék neve', 'start') +
    L(78, 124, 110, 124, 'kiszerelés (mennyiség)', 'start') +
    L(104, 163, 112, 140, 'régi ár (áthúzva)', 'start') +
    L(250, 176, 306, 166, 'akciós ár', 'start') +
    L(120, 226, 140, 272, 'egységár', 'start') +
    L(250, 230, 306, 266, 'vonalkód', 'start') +
    L(180, 240, 236, 290, 'meddig tart az akció', 'start'),
    'Felcímkézett árcédula: akció felirat, termék neve, kiszerelés (500 g), áthúzott régi ár (999 Ft), nagy akciós ár (799 Ft), egységár (1598 Ft/kg), vonalkód és az akció határideje');

  /* ---------- 13. A reklám ---------- */
  var p13 = K.svg(paper('#f6f2fa') +
    /* tévé */
    R(30, 30, 220, 150, K.body('#3a3a3a', { k: 0.2 }), 12, 1.8) + R(44, 42, 192, 124, K.grad('l', ['#7ac8f0', '#f0a0d0'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 6, 1.2) +
    '<path d="M110 180 L100 200 H180 L170 180" fill="' + K.body('#5a5a5a') + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    /* robotjáték a tévében */
    '<g stroke="' + INK + '" stroke-width="1.3">' + R(116, 70, 48, 40, K.body('#c0c8d0'), 6, 1.3) + C(130, 88, 6, '#4ad0f0', 1) + C(150, 88, 6, '#4ad0f0', 1) + R(122, 110, 36, 40, K.body('#e8762a'), 4, 1.3) + '<path d="M140 70 V58" /><circle cx="140" cy="56" r="4" fill="#f04a4a"/></g>' +
    [[70, 60], [200, 70], [80, 140], [210, 140], [180, 54]].map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 Z" fill="#fff6a0" stroke="#c8a020" stroke-width=".8"/>'; }).join('') +
    '<g transform="rotate(-14 200 64)">' + R(168, 50, 64, 28, '#f04a4a', 14, 1.3) + T(200, 69, 'CSAK MA!', { s: 11, w: 700, c: '#ffffff' }) + '</g>' +
    T(140, 162, '9999 Ft', { s: 14, w: 700, c: '#ffffff' }) +
    /* pénztár melletti polc */
    R(280, 150, 110, 110, K.body('#c8a070', { k: 0.15 }), 2, 1.4) + R(280, 190, 110, 6, '#8a6a4a', 0, 1) + R(280, 226, 110, 6, '#8a6a4a', 0, 1) +
    [[290, 170, '#f04a6a'], [314, 170, '#4a8af0'], [338, 170, '#f0c020'], [362, 170, '#4ac06a'], [290, 206, '#a04ad0'], [314, 206, '#f08a2a'], [338, 206, '#f04a6a'], [362, 206, '#4a8af0']].map(function (c) { return R(c[0], c[1], 20, 18, K.body(c[2]), 3, 1.1); }).join('') +
    kid(250, 280, 74, '#4a8ac0', '#c8902a') +
    '<path d="M250 206 L290 196" stroke="#c0392b" stroke-width="1.4" stroke-dasharray="3 3"/>' +
    L(90, 150, 60, 214, 'csillogó, színes kép', 'start') +
    L(200, 64, 330, 30, 'sürgetés: „Csak ma!”', 'middle') +
    L(140, 162, 60, 250, '9-re végződő ár:\nolcsóbbnak tűnik', 'start') +
    L(336, 180, 330, 120, 'édesség a pénztárnál,\nszemmagasságban', 'middle'),
    'Reklámfogások: egy tévében csillogó robotjáték „Csak ma!” matricával és 9999 forintos árral; mellette a pénztár melletti polcon színes édességek egy gyerek szemmagasságában');

  /* ---------- 14. Hihetetlen (rajz) ---------- */
  var p14 = K.svg(K.sky('#cfe8f7', '#f6fbfe') +
    K.ground(230, { c: '#9ac06a', pat: 'grass' }) +
    K.tree(40, 232, 1.2) + K.tree(370, 230, 1, 'lomb') +
    /* kőpénz */
    '<g stroke="' + INK + '" stroke-width="1.8">' +
    '<ellipse cx="200" cy="140" rx="96" ry="96" fill="' + K.ball('#c8bca8', { k: 0.3 }) + '"/>' +
    '<ellipse cx="200" cy="140" rx="96" ry="96" fill="' + K.pat('stones', '#7a6a5a', { op: 0.35 }) + '"/>' +
    '<ellipse cx="200" cy="140" rx="22" ry="22" fill="' + K.grad('l', ['#b8dcf4', '#e6f2fb']) + '"/>' +
    '<path d="M120 236 H280" stroke-width="2.4"/></g>' +
    K.human(320, 236, 70, { c: '#e8762a', p: '#3a4a6a', hair: '#2a1a0a' }) +
    L(130, 110, 90, 56, 'kőpénz a Csendes-óceán\nYap szigetéről', 'middle') +
    L(200, 140, 260, 40, 'lyuk a közepén:\nrúddal vitték', 'start'),
    'Hatalmas, közepén lyukas kerek kőkorong a fűben, mellette egy ember: a Yap-szigeti kőpénz');

  S.addFuzet({
    id: 'penz-vasarlas',
    order: 24,
    title: 'A pénz és a vásárlás',
    icon: '🪙',
    color: '#2f6b4a',
    blurb: 'Cserekereskedelem, érme és bankjegy, forint és bankkártya – no meg a zsebpénz, a spórolás és a reklám trükkjei.',
    cover: cover,
    links: [
      { href: '#/tantargy/penzugy', label: '💰 Pénzügyi ismeretek tantárgy' },
      { href: '#/penzterv', label: '📊 Pénzügyi terv' },
      { href: '#/szamolas', label: '🧮 Számolás' },
      { href: '#/fuzetek/szamok-meres', label: '🔢 Füzet: A számok és a mérés története' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Hogyan vásároltak pénz nélkül?',
        text: [
          'Nagyon régen nem volt pénz. Az emberek **cseréltek**: aki tyúkot tartott, az tyúkot adott gabonáért. Ezt **cserekereskedelemnek** hívjuk.',
          'A csere azonban sokszor nehéz. Mi van, ha a gabonás embernek nem tyúk kell, hanem cserépkancsó? És hány tojás ér egy kancsót?',
          'Ezért kezdtek az emberek olyan dolgokat használni, amelyet **mindenki szívesen elfogad**: kagylót, sót, fémet. Ebből lett később a **pénz**.'
        ],
        art: p1, caption: 'Csere a piacon. Mi van, ha a másiknak nem az kell, amit adni tudsz?',
        tudtad: 'A só régen olyan értékes volt, hogy egyes helyeken fizetségként is adták.'
      },
      {
        type: 'kerdes', title: 'Mi volt pénz régen?',
        text: [
          'Afrika és Ázsia egyes részein kis, fényes **kagylókkal** fizettek. Máshol **sótömbökkel**, **fémrudakkal** vagy darab **arannyal** és **ezüsttel**.',
          'Kb. **2600 éve** kezdtek kis, lepecsételt fémkorongokat, **érméket** verni. Az érmét nem kellett lemérni: rajta volt, mennyit ér.',
          'Magyarországon **Szent István** király veretett először pénzt, kb. ezer éve: ez a kis ezüst **dénár** volt. A **papírpénzt** Kínában találták fel.'
        ],
        art: p2, caption: 'Pénz régen és ma.'
      },
      {
        type: 'abra', title: 'Egy érme közelről',
        art: p3, caption: 'Egy kétszínű 100 forintos érme (vázlat).',
        text: [
          'Az érméken mindig ott van a **címlet** (mennyit ér), az ország neve és a **verés éve**. A 100 és a 200 forintos érme **kétszínű**: a gyűrű és a belső mag más fémből készül.',
          'Sok érme pereme **recézett**. Ez megnehezíti a hamisítást, és a látássérültek is könnyebben kitapintják, melyik érme van a kezükben.'
        ]
      },
      {
        type: 'kerdes', title: 'Milyen pénz a forint?',
        text: [
          'Magyarország pénze a **forint**. Az ország mai forintját **1946. augusztus 1-jén** vezették be. Egy forint régen **100 fillér** volt, de fillért ma már nem használunk.',
          'Ma ezek az **érmék** vannak forgalomban: 5, 10, 20, 50, 100 és 200 forintos. **Bankjegyek**: 500, 1000, 2000, 5000, 10 000 és 20 000 forintos.',
          'Az 1 és 2 forintos érmét **2008-ban** kivonták. Ezért ha készpénzzel fizetsz, a végösszeget **0-ra vagy 5-re** kerekítik: a 2-re végződő összeget például lefelé, 0-ra, a 3-ra végződőt felfelé, 5-re.'
        ],
        art: p4, caption: 'A forint érméi és bankjegyei (színes vázlat, nem pontos kép).',
        tudtad: 'A forint neve az olasz **Firenze** városának aranypénzéből, a „fiorinóból” ered. **Károly Róbert** király **1325-ben** veretett először aranyforintot.'
      },
      {
        type: 'abra', title: 'Hogyan védik a bankjegyet?',
        art: p5, caption: 'Egy kitalált bankjegy MINTA – a védelmek helye a valódiakon más lehet.',
        text: [
          'A bankjegyeket sokféle **rejtett jel** védi a hamisítás ellen. Ha a pénzt a fény felé tartod, megjelenik a **vízjel** és a **biztonsági szál**.',
          'Ha megdöntöd, a **csillogó fólia** képe és egyes számok színe megváltozik. Vannak **kitapintható** jelek is, és olyan szálak, amelyek csak **UV-fényben** világítanak.'
        ],
        extra: 'A pénz hamisítása súlyos bűncselekmény. Ha valaki gyanús bankjegyet kap, ne adja tovább, hanem vigye bankba vagy szóljon a rendőrségnek.'
      },
      {
        type: 'kerdes', title: 'Ki gyártja a pénzt?',
        text: [
          'Magyarországon pénzt csak a **Magyar Nemzeti Bank**, a jegybank bocsáthat ki. A bankjegyeket egy különleges **nyomda** nyomtatja nagy ívekre, az érméket pedig a **pénzverő** veri préssel fémkorongokból.',
          'Miért nem nyomtatnak egyszerűen sok pénzt, hogy mindenki gazdag legyen? Mert ha sokkal több pénz lenne, de ugyanannyi áru, akkor az **árak megemelkednének**. Ezt hívjuk **inflációnak**.'
        ],
        art: p6, caption: 'Bankjegynyomás és pénzverés (vázlat).',
        tudtad: '**1946-ban**, a forint előtt a **pengő** annyira elértéktelenedett, hogy az árak egyes napokon kevesebb mint egy nap alatt megduplázódtak.'
      },
      {
        type: 'kerdes', title: 'Mit csinál a bank?',
        text: [
          'A bank **biztonságban őrzi** az emberek pénzét. Ha valaki pénzt tesz a bankba, a saját **számlájára** kerül. Ezt hívjuk **betétnek**.',
          'A bank kölcsön is ad, ezt **hitelnek** hívjuk. A hitelt vissza kell fizetni, ráadásul **kamattal**: egy kicsit többet, mint amennyit kaptál.',
          'Ha viszont te teszel be pénzt, a bank fizethet neked kamatot. Ha például 10 000 forintot évi 5%-os kamatra teszel be, egy év múlva 500 forinttal több lesz.'
        ],
        art: p7, caption: 'Betét és hitel a bankban.',
        tudtad: 'A kölcsön sosem „ingyen pénz”: amit felveszel, azt később – kamattal együtt – vissza kell adnod.'
      },
      {
        type: 'abra', title: 'Mi van a bankkártyán?',
        art: p8, caption: 'Egy kitalált bankkártya előlapja és hátoldala.',
        text: [
          'A bankkártya olyan, mint egy **kulcs a számládhoz**. A **chip** és a **mágnescsík** titkos adatokat tárol, ezekből tudja a bolt gépe, melyik számláról kell fizetni.',
          'A kártyához egy négyjegyű **PIN-kód** tartozik. Ezt **soha senkinek** nem szabad elárulni, és nem szabad a kártyára sem felírni.'
        ],
        extra: 'A hátoldali biztonsági kódot internetes vásárlásnál kérik. Ha valaki telefonon, üzenetben vagy e-mailben kéri a kártyaadatokat vagy a PIN-kódot – még ha a bank nevében is –, az csaló.'
      },
      {
        type: 'kerdes', title: 'Honnan jön a pénz a kártyán?',
        text: [
          'Sokan azt hiszik, hogy a kártyából „kifogyhatatlanul” jön a pénz. Pedig nem: a kártyával csak a **saját számládon lévő** pénzt tudod elkölteni.',
          'Amikor fizetsz, a bolt gépe, a **terminál** üzen a bankodnak. A bank ellenőrzi, van-e elég pénz a számlán, és ha igen, átküldi a boltnak.',
          'Ha 8000 forint van a számládon, és 2500 forintért vásárolsz, utána **5500** forint marad. Ha elfogy, a kártya sem fizet többet.'
        ],
        art: p9, caption: 'Fizetés kártyával: a pénz a számláról megy a boltnak.',
        tudtad: 'Telefonnal és okosórával is lehet fizetni: ezek is ugyanahhoz a számlához kapcsolódnak, mint a kártya.'
      },
      {
        type: 'kerdes', title: 'Hogyan lehet spórolni?',
        text: [
          'Ha **zsebpénzt** kapsz, érdemes **három részre** osztani: egy részét elköltheted, egy részét **félreteszed**, egy kis részével pedig **segíthetsz** másoknak.',
          'Spórolni könnyebb, ha van egy **célod**. Mondjuk egy társasjáték 4000 forintba kerül, és hetente 500 forintot teszel félre. Hány hét kell? 4000 : 500 = **8 hét**.',
          'Rajzolj egy **célkártyát** 8 kockával, és minden héten színezz ki egyet! Jó érzés látni, ahogy közeledsz a célhoz.'
        ],
        art: p10, caption: 'Három üveg: költés, spórolás, adakozás.',
        tudtad: 'Ha valamire spórolsz, és közben rájössz, hogy már nem is kell, akkor sem vesztettél: a pénzed megmaradt valami másra!'
      },
      {
        type: 'kerdes', title: 'Mi az olcsóbb: a kicsi vagy a nagy?',
        text: [
          'A boltban az **ár** megmutatja, mennyit kell fizetni. De hogy melyik a jobb vétel, azt az **egységárból** látod: mennyibe kerülne 1 kg vagy 1 liter.',
          'Az „A” csomag 500 gramm, 800 forint. Két ilyen lenne 1 kg, vagyis kilónként **1600 Ft**. A „B” csomag 1 kg, 1400 forint. A nagyobb itt **olcsóbb kilónként**.',
          'De vigyázz: a nagy csomag csak akkor jó vétel, ha **el is fogy**. Ha a fele megromlik, mégis drágább lett.'
        ],
        art: p11, caption: 'Hasonlítsd össze az egységárat!',
        tudtad: 'Az **érték** nem mindig ugyanaz, mint az ár. Egy olcsó, de hamar elromló játék végül drágább lehet, mint egy tartós.'
      },
      {
        type: 'abra', title: 'Mit árul el az árcédula?',
        art: p12, caption: 'Egy árcédula részei (kitalált termék).',
        text: [
          'Az árcédulán sok hasznos információ van. Nemcsak az **ár**, hanem a **kiszerelés** (mennyi van a csomagban) és az **egységár** is.',
          'Ha akció van, gyakran a **régi ár** is látszik áthúzva. Érdemes megnézni, **meddig tart** az akció, és tényleg szükséged van-e a termékre.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan csábít a reklám?',
        text: [
          'A **reklám** feladata, hogy **kedvet csináljon** a vásárláshoz. Ezért csillogó képeket, vidám zenét, híres embereket mutat.',
          'Gyakori trükk a **sürgetés** („Csak ma!”, „Utolsó darabok!”) és a 9-re végződő ár: a **9999 Ft** majdnem 10 000, mégis olcsóbbnak tűnik. A pénztár mellett az édességek gyakran épp a gyerekek **szemmagasságában** vannak.',
          'Jó tipp: ha valamit nagyon meg akarsz venni, **várj vele egy napot**, és kérdezd meg magadtól: **szükségem van rá, vagy csak szeretném?**'
        ],
        art: p13, caption: 'Néhány reklámfogás. Te észreveszed őket?',
        tudtad: 'A **szükséglet** az, ami kell (étel, ruha, tanszer). A **vágy** az, amit szeretnénk. Mindkettő rendben van, csak tudjuk, melyik melyik!'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🪨', t: 'A csendes-óceáni **Yap** szigeten hatalmas, közepén lyukas **kőkorongokat** használtak pénzként. Némelyik nagyobb volt egy embernél!' },
          { icon: '💸', t: '**1946-ban** kiadtak egy **százmillió billió pengős** bankjegyet: ez 1 után **20 nulla**. Mégis alig lehetett venni rajta valamit.' },
          { icon: '🐚', t: 'A **kauri** nevű kis kagyló évszázadokig volt pénz Afrikában és Ázsiában. Kicsi, tartós és nehéz hamisítani.' },
          { icon: '📱', t: 'Ma már sokan **készpénz nélkül** fizetnek: kártyával vagy telefonnal. A pénz ilyenkor csak „számként” mozog a bankok között.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Mit jelent a cserekereskedelem?', options: ['Pénzt kérünk kölcsön a banktól', 'Az interneten rendelünk árut', 'Árut árura cserélünk pénz nélkül', 'Bankkártyával fizetünk a boltban'], answer: 2, explain: 'Cserekereskedelemnél pénz nélkül, árut árura cserélnek – például tyúkot gabonára.' },
      { q: 'Hány fillér volt egy forint?', options: ['10', '100', '1000', '50'], answer: 1, explain: 'Egy forint 100 fillér volt; fillért ma már nem használunk.' },
      { q: 'Melyik érmével NEM lehet ma fizetni Magyarországon?', options: ['5 forintos', '100 forintos', '200 forintos', '1 forintos'], answer: 3, explain: 'Az 1 és 2 forintos érmét 2008-ban kivonták, ezért kerekítenek 0-ra vagy 5-re.' },
      { q: 'Telefonon valaki a bank nevében elkéri a bankkártyád PIN-kódját. Mit teszel?', options: ['Megmondom, ha nagyon kedvesen kéri', 'Elküldöm neki egy rövid üzenetben', 'Nem adom meg, szólok a szüleimnek', 'Megadom, ha a bank nevét mondja'], answer: 2, explain: 'A PIN-kódot soha senkinek nem adjuk meg. A bank sosem kéri telefonon – aki mégis, az csaló.' },
      { q: 'Az „A” csomag 500 g és 800 Ft, a „B” csomag 1 kg és 1400 Ft. Melyik olcsóbb kilónként?', options: ['A „B” csomag', 'Az „A” csomag', 'Egyforma a kilóáruk', 'Nem lehet kiszámolni'], answer: 0, explain: 'Az „A” kilónként 2 × 800 = 1600 Ft, a „B” 1400 Ft. Kilónként a „B” olcsóbb.' },
      { q: 'Hetente 500 Ft-ot teszel félre. Hány hét alatt gyűlik össze egy 4000 Ft-os társasjáték ára?', options: ['4 hét', '8 hét', '10 hét', '40 hét'], answer: 1, explain: '4000 : 500 = 8, tehát 8 hét alatt.' }
    ],
    stickers: {
      read: { name: 'Malacpersely', svg: '<g stroke="#2b2b2b" stroke-width="2.2" stroke-linejoin="round"><path d="M26 66 v12 h8 v-8 M62 68 v10 h8 v-12" fill="#f2a0b0"/><ellipse cx="48" cy="56" rx="32" ry="22" fill="#f6b4c2"/><path d="M34 38 L38 26 L44 36 Z" fill="#f2a0b0"/><ellipse cx="82" cy="58" rx="8" ry="9" fill="#f2a0b0"/><circle cx="80" cy="56" r="1.6" fill="#2b2b2b"/><circle cx="84" cy="60" r="1.6" fill="#2b2b2b"/><circle cx="66" cy="48" r="2.4" fill="#2b2b2b"/><rect x="38" y="33" width="18" height="4" rx="2" fill="#5a2a3a"/><circle cx="47" cy="18" r="9" fill="#e0b53a"/></g>' },
      quiz: { name: 'Aranyérme', svg: '<g stroke="#2b2b2b" stroke-width="2.4"><circle cx="50" cy="50" r="38" fill="#e0b53a"/><circle cx="50" cy="50" r="30" fill="none" stroke="#a8801a" stroke-width="2"/><path d="M50 30 L55 44 L70 44 L58 53 L62 68 L50 59 L38 68 L42 53 L30 44 L45 44 Z" fill="#f6d870" stroke-width="1.6"/><path d="M28 34 Q36 24 48 22" fill="none" stroke="#ffffff" stroke-width="3" opacity=".7"/></g>' }
    }
  });
})();
