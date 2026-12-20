/* „Miért? Hogyan?” képes füzet – Tűzoltók, mentők és rendőrök (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var RED = '#c8302a', YEL = '#f2cf1d', BLUE = '#2f6bb4', REFL = '#e8f060';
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
  function wheel(x, y, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + K.ball('#3a3a3a', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + f1(r * 0.48) + '" fill="' + K.ball('#c8ccd0', { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + f1(r * 0.14) + '" fill="#5a5a5a"/>';
  }
  function road(y) {
    return '<rect x="0" y="' + y + '" width="400" height="' + (300 - y) + '" fill="' + K.grad('l', ['#8a8e94', '#6a6e74']) + '"/><line x1="0" y1="' + y + '" x2="400" y2="' + y + '" stroke="' + INK + '" stroke-width="1.4"/>' +
      '<path d="M0 ' + (y + 26) + ' H400" stroke="#f4f4f4" stroke-width="3" stroke-dasharray="22 18"/>';
  }
  function flash(x, y, c) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="16" ry="9" fill="' + c + '" opacity=".22"/><path d="M' + (x - 20) + ' ' + (y - 6) + ' l-8 -4 M' + (x + 20) + ' ' + (y - 6) + ' l8 -4 M' + x + ' ' + (y - 10) + ' v-8" stroke="' + c + '" stroke-width="2" stroke-linecap="round"/>';
  }
  /* tűzoltóautó oldalnézetben; eredeti koordináták: talaj y=254, x 30…376 */
  function truckRaw() {
    var g = '';
    g += K.shadow(200, 256, 175, 6, 0.25);
    g += R(30, 120, 272, 110, K.body(RED, { k: 0.22 }), 4, 1.6);
    g += P('M300 230 V112 Q300 100 312 100 H348 Q360 100 365 118 L374 160 V230 Z', K.body(RED, { k: 0.22 }));
    g += P('M310 110 H346 Q353 110 357 124 L363 152 H310 Z', K.grad('l', ['#e8f4fc', '#9cc4e4'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.3);
    g += '<path d="M310 160 H362 M308 112 V226" stroke="' + mix(RED, -0.45) + '" stroke-width="1.2" fill="none"/>';
    g += R(296, 226, 82, 10, K.body('#b8bcc2'), 2, 1.3) + C(368, 196, 6, '#fff6c2', 1.2);
    g += R(314, 92, 34, 8, BLUE, 2, 1.2) + '<rect x="318" y="93" width="10" height="6" fill="#9cc8ff"/><rect x="334" y="93" width="10" height="6" fill="#9cc8ff"/>';
    /* rekeszek redőnnyel */
    [44, 94, 144].forEach(function (x) {
      g += R(x, 136, 44, 70, K.body('#d8dadc', { k: 0.15 }), 2, 1.3);
      for (var y = 142; y < 204; y += 6) g += '<path d="M' + (x + 2) + ' ' + y + ' H' + (x + 42) + '" stroke="#9a9ea4" stroke-width="1"/>';
      g += R(x + 16, 196, 12, 5, '#5a5a5a', 1, 0.8);
    });
    /* tömlődob */
    g += C(222, 170, 27, K.ball('#b8bcc2', { k: 0.3 }), 1.5) + '<circle cx="222" cy="170" r="21" fill="none" stroke="#8a3a2a" stroke-width="5"/><circle cx="222" cy="170" r="14" fill="none" stroke="#a84a3a" stroke-width="5"/>' + C(222, 170, 6, '#5a5a5a', 1.2);
    /* szivattyú-kezelőpult */
    g += R(256, 138, 40, 70, K.body('#c8ccd0', { k: 0.15 }), 3, 1.3) + C(268, 152, 6, '#ffffff', 1) + C(284, 152, 6, '#ffffff', 1) +
      '<path d="M268 152 l3 -3 M284 152 l-2 -4" stroke="#c0392b" stroke-width="1.2"/>' + R(262, 168, 28, 8, '#5a5a5a', 2, 1) + C(276, 192, 8, '#e0b53a', 1.2) + C(276, 192, 3, '#5a5a5a', 1);
    /* fényvisszaverő csík */
    g += '<rect x="31" y="212" width="270" height="6" fill="' + REFL + '"/><rect x="301" y="212" width="72" height="6" fill="' + REFL + '"/>';
    g += T(166, 131, 'TŰZOLTÓSÁG', { s: 8.5, w: 700, c: '#ffffff' });
    /* létra */
    g += R(56, 114, 8, 8, '#5a5a5a', 0, 1) + R(276, 114, 8, 8, '#5a5a5a', 0, 1);
    g += '<path d="M40 104 H298 M40 114 H298" stroke="#b8bcc2" stroke-width="3"/><path d="M40 104 H298 M40 114 H298" stroke="' + INK + '" stroke-width=".8"/>';
    for (var x = 44; x < 298; x += 12) g += '<path d="M' + x + ' 104 V114" stroke="#8a8e94" stroke-width="2"/>';
    g += wheel(82, 232, 22) + wheel(150, 232, 22) + wheel(334, 232, 22);
    return g;
  }
  function truck(tx, ty, s) { return '<g transform="translate(' + tx + ' ' + ty + ') scale(' + s + ') translate(-30 -254)">' + truckRaw() + '</g>'; }
  /* mentőautó oldalnézetben; talaj y=254, x 40…360 */
  function ambRaw(inside) {
    var g = K.shadow(200, 256, 165, 6, 0.25);
    g += P('M40 232 V100 Q40 90 50 90 H262 Q272 90 276 100 L284 128 H316 Q332 130 346 156 L360 182 V232 Z', K.body(YEL, { k: 0.2 }));
    g += P('M286 134 H314 Q326 136 336 154 L346 174 H286 Z', K.grad('l', ['#e8f4fc', '#9cc4e4'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.3);
    g += '<path d="M282 130 V228" stroke="' + mix(YEL, -0.5) + '" stroke-width="1.2"/>';
    /* kockás csík */
    for (var i = 0; i < 20; i++) g += '<rect x="' + (41 + i * 16) + '" y="196" width="8" height="8" fill="' + (i % 2 ? '#2a7a4a' : '#ffffff') + '"/><rect x="' + (49 + i * 16) + '" y="196" width="8" height="8" fill="' + (i % 2 ? '#ffffff' : '#2a7a4a') + '"/>';
    g += '<path d="M40 196 H358 M40 204 H358" stroke="' + INK + '" stroke-width=".8"/>';
    g += R(118, 82, 40, 8, BLUE, 2, 1.2) + R(250, 82, 22, 8, BLUE, 2, 1.2) + C(354, 214, 6, '#fff6c2', 1.2) + R(340, 226, 24, 8, '#9a9ea4', 2, 1.2);
    if (!inside) {
      g += R(60, 104, 60, 40, K.grad('l', ['#e8f4fc', '#9cc4e4']), 4, 1.3) + '<path d="M190 98 V228 M250 98 V228" stroke="' + mix(YEL, -0.5) + '" stroke-width="1.2"/>';
      g += T(160, 176, 'MENTŐK', { s: 22, w: 700, c: '#c0392b' });
    }
    g += wheel(96, 232, 22) + wheel(300, 232, 22);
    return g;
  }
  function amb(tx, ty, s) { return '<g transform="translate(' + tx + ' ' + ty + ') scale(' + s + ') translate(-40 -254)">' + ambRaw() + '</g>'; }
  /* rendőrautó; talaj y=254, x 40…360 */
  function policeRaw() {
    var g = K.shadow(200, 256, 165, 6, 0.25);
    g += P('M40 226 V176 Q42 164 60 160 L110 152 L150 114 Q156 108 170 108 H262 Q276 108 286 118 L320 152 L346 158 Q360 162 360 178 V226 Z', K.body('#f2f4f6', { k: 0.12 }));
    g += P('M160 120 H210 V152 H126 Z', K.grad('l', ['#e8f4fc', '#9cc4e4']), 1.3) + P('M220 120 H262 Q272 120 280 128 L304 152 H220 Z', K.grad('l', ['#e8f4fc', '#9cc4e4']), 1.3);
    g += '<rect x="41" y="184" width="318" height="16" fill="' + BLUE + '"/><path d="M40 184 H360 M40 200 H360" stroke="' + INK + '" stroke-width=".8"/>';
    g += T(200, 196, 'RENDŐRSÉG', { s: 12, w: 700, c: '#ffffff' });
    g += R(176, 100, 60, 8, BLUE, 2, 1.2) + '<path d="M215 154 V224" stroke="#9a9ea4" stroke-width="1.2"/>' + C(352, 172, 5, '#fff6c2', 1.1);
    g += wheel(100, 228, 24) + wheel(300, 228, 24);
    return g;
  }
  function police(tx, ty, s) { return '<g transform="translate(' + tx + ' ' + ty + ') scale(' + s + ') translate(-40 -254)">' + policeRaw() + '</g>'; }
  /* tűzoltó (sisak, védőruha, fényvisszaverő csíkok) */
  function fireman(x, y, h, o) {
    var k = h / 100; o = o || {};
    return K.human(x, y, h, { c: '#3a3f4a', p: '#3a3f4a', hair: '#3a2a1a', arm: o.arm }) +
      '<path d="M' + f1(x - 11 * k) + ' ' + f1(y - 66 * k) + ' H' + f1(x + 11 * k) + ' M' + f1(x - 10 * k) + ' ' + f1(y - 20 * k) + ' H' + f1(x + 10 * k) + '" stroke="' + REFL + '" stroke-width="' + f1(3 * k) + '"/>' +
      '<path d="M' + f1(x - 9 * k) + ' ' + f1(y - 97 * k) + ' C' + f1(x - 9 * k) + ' ' + f1(y - 110 * k) + ' ' + f1(x + 9 * k) + ' ' + f1(y - 110 * k) + ' ' + f1(x + 9 * k) + ' ' + f1(y - 97 * k) + ' L' + f1(x + 11 * k) + ' ' + f1(y - 95 * k) + ' H' + f1(x - 11 * k) + ' Z" fill="' + K.body(o.helmet || '#f0f0f0', { k: 0.25 }) + '" stroke="' + INK + '" stroke-width="1.3"/>';
  }
  function flame(x, y, s, op) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"' + (op ? ' opacity="' + op + '"' : '') + '>' +
      '<path d="M0 0 C-22 0 -26 -22 -14 -38 C-12 -28 -6 -26 -6 -26 C-10 -44 0 -58 8 -66 C8 -50 22 -44 22 -24 C24 -10 16 0 0 0 Z" fill="' + K.grad('l', ['#ffcf3a', '#f08a24', '#d8402a'], { x1: 0, y1: 1, x2: 0, y2: 0 }) + '" stroke="#a8301a" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M0 -4 C-10 -4 -12 -16 -4 -26 C-2 -18 4 -20 4 -28 C12 -20 12 -4 0 -4 Z" fill="#fff2a0"/></g>';
  }
  function phone(x, y, w, h, scr) {
    return R(x, y, w, h, K.body('#3a3f4a', { k: 0.25 }), 8, 1.6) + R(x + 5, y + 10, w - 10, h - 22, scr || '#e8f4fc', 3, 1) + '<rect x="' + (x + w / 2 - 8) + '" y="' + (y + 4) + '" width="16" height="3" rx="1.5" fill="#8a8e94"/>';
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(K.sky('#ffd9b8', '#fff4e6') +
    '<path d="M0 150 H40 V90 H70 V120 H100 V70 H140 V150 H260 V100 H300 V60 H330 V150 H400 V200 H0 Z" fill="#d8c4b0" stroke="' + INK + '" stroke-width="1.2" opacity=".7"/>' +
    road(212) +
    truck(150, 236, 0.58) + amb(20, 286, 0.42) + police(232, 288, 0.42) +
    flash(258, 175, '#2f6bb4') + flash(74, 216, '#2f6bb4') + flash(290, 220, '#2f6bb4') +
    C(52, 60, 34, K.ball('#e74c3c', { k: 0.3 }), 2) + T(52, 69, '112', { s: 26, w: 700, c: '#ffffff' }),
    'Borító: tűzoltóautó, mentőautó és rendőrautó villogóval az úton, sarokban a 112-es segélyhívó szám');

  /* ---------- 1. 112 ---------- */
  function badge(x, y, ic, num, c) {
    return C(x, y, 26, K.ball(c, { k: 0.3 }), 1.6) + T(x, y + 7, ic, { s: 20, h: false }) + R(x - 22, y + 32, 44, 20, '#ffffff', 10, 1.3) + T(x, y + 47, num, { s: 13, w: 700 });
  }
  var p1 = K.svg(paper('#eef4fb') +
    phone(150, 40, 100, 200) +
    T(200, 96, '112', { s: 40, w: 700, c: '#c0392b' }) +
    '<g>' + [0, 1, 2].map(function (r) { return [0, 1, 2].map(function (c) { return C(175 + c * 25, 120 + r * 26, 9, '#ffffff', 1); }).join(''); }).join('') + '</g>' +
    C(200, 204, 12, K.ball('#3aa85a', { k: 0.3 }), 1.3) + '<path d="M194 204 q6 -8 12 0" stroke="#ffffff" stroke-width="2.4" fill="none"/>' +
    badge(60, 70, '🚒', '105', '#e8584a') + badge(60, 180, '🚑', '104', '#f2cf1d') + badge(340, 125, '🚓', '107', '#6a9ad8') +
    '<path d="M86 84 L146 112 M86 186 L146 170 M314 130 L254 136" stroke="' + INK + '" stroke-width="1.4" stroke-dasharray="4 4"/>' +
    L(222, 204, 300, 230, 'hívás gomb', 'start') +
    L(200, 70, 270, 40, 'egy szám\nminden bajra', 'start') +
    L(162, 236, 120, 270, 'ingyenes hívás', 'end'),
    'Mobiltelefon a kijelzőn a 112-vel; körülötte a tűzoltóság (105), a mentők (104) és a rendőrség (107) régi számai');

  /* ---------- 2. Mit mondj? ---------- */
  function bubble(x, y, w, h, tx, n) {
    return R(x, y, w, h, '#ffffff', 12, 1.4) + C(x + 4, y + 4, 11, '#c0392b', 1.2) + T(x + 4, y + 8.5, String(n), { s: 12, w: 700, c: '#ffffff' }) + T(x + 22, y + h / 2 + 4.5, tx, { s: 12.5, a: 'start' });
  }
  var p2 = K.svg(paper('#fbf3e6') +
    K.human(70, 280, 150, { c: '#5a8ac8', p: '#3d4a66', hair: '#8a5a2a' }) +
    R(84, 112, 12, 22, '#3a3f4a', 3, 1.2) +
    bubble(150, 26, 220, 34, 'Hol vagy? (cím, település)', 1) +
    bubble(150, 74, 220, 34, 'Mi történt?', 2) +
    bubble(150, 122, 220, 34, 'Hány ember sérült meg?', 3) +
    bubble(150, 170, 220, 34, 'Ki vagy, milyen számon érnek el?', 4) +
    bubble(150, 218, 220, 34, 'Ne tedd le, amíg nem kérik!', 5) +
    '<path d="M100 118 C120 100 130 70 146 50" stroke="#8a8e94" stroke-width="1.4" stroke-dasharray="3 4" fill="none"/>' +
    L(90, 116, 60, 60, 'telefon a fülnél', 'middle'),
    'Egy gyerek telefonál; öt buborék mutatja, mit kell elmondani: hol vagy, mi történt, hányan sérültek meg, ki vagy, és hogy ne tedd le a telefont');

  /* ---------- 3. Tűzháromszög ---------- */
  var p3 = K.svg(paper('#fff6ea') +
    P('M200 34 L356 262 H44 Z', '#ffffff', 2.4) +
    '<path d="M200 34 L356 262" stroke="#e8584a" stroke-width="9" stroke-linecap="round" opacity=".85"/>' +
    '<path d="M200 34 L44 262" stroke="#5a9ad8" stroke-width="9" stroke-linecap="round" opacity=".85"/>' +
    '<path d="M44 262 H356" stroke="#8a5a2a" stroke-width="9" stroke-linecap="round" opacity=".85"/>' +
    P('M160 246 L240 230 M160 230 L240 246', 'none', 6) + '<path d="M160 246 L240 230 M160 230 L240 246" stroke="#8a5a2a" stroke-width="5" stroke-linecap="round"/>' +
    flame(200, 236, 1.25) +
    T(306, 120, '🔥 HŐ', { s: 15, w: 700, c: '#a8301a', a: 'start' }) +
    T(94, 120, 'OXIGÉN 💨', { s: 15, w: 700, c: '#1f5f9e', a: 'end' }) +
    T(200, 290, 'ÉGHETŐ ANYAG 🪵', { s: 15, w: 700, c: '#5a3a1a' }) +
    L(292, 148, 310, 186, 'gyufa, szikra,\nforró tűzhely', 'start') +
    L(108, 148, 92, 186, 'a levegőben\nvan', 'end') +
    L(164, 244, 130, 218, 'fa, papír,\nolaj, ruha', 'end'),
    'A tűzháromszög: a tűzhöz hő, oxigén és éghető anyag kell; a háromszög közepén egy tábortűz ég');

  /* ---------- 4. Tűzoltóautó ---------- */
  var p4 = K.svg(K.sky('#dfeefa', '#f7fbff') + road(254) + truckRaw() +
    flash(331, 88, '#2f6bb4') +
    L(120, 108, 120, 40, 'létra', 'middle') +
    L(320, 92, 290, 30, 'kék villogó', 'end') +
    L(346, 130, 384, 62, 'vezetőfülke', 'end') +
    L(66, 180, 66, 268, 'felszerelésrekeszek', 'middle') +
    L(222, 190, 215, 268, 'tömlődob', 'middle') +
    L(276, 192, 292, 268, 'vízszivattyú', 'middle'),
    'Egy tűzoltóautó oldalnézetben: tetején létra és kék villogó, oldalán felszerelésrekeszek, tömlődob és a vízszivattyú kezelőpultja, elöl a vezetőfülke');

  /* ---------- 5. A tűzoltó felszerelése ---------- */
  var p5 = K.svg(paper('#f1f3f6') +
    K.shadow(200, 284, 60, 7, 0.2) +
    fireman(200, 282, 250) +
    /* légzőpalack a hátán, maszk */
    R(222, 90, 22, 70, K.body('#c8ccd0'), 10, 1.4) + '<path d="M233 90 V80 M226 80 H240" stroke="' + INK + '" stroke-width="2"/>' +
    '<ellipse cx="200" cy="44" rx="16" ry="18" fill="' + K.grad('l', ['#cfe4f4', '#8ab0d0'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '" stroke="' + INK + '" stroke-width="1.6" opacity=".9"/>' +
    C(200, 56, 5, '#5a5a5a', 1.2) + '<path d="M204 60 C214 70 222 74 226 88" stroke="' + INK + '" stroke-width="2" fill="none"/>' +
    /* kesztyű, csizma */
    C(166, 170, 7, '#8a6a3a', 1.3) + C(234, 170, 7, '#8a6a3a', 1.3) +
    R(170, 262, 26, 20, '#1d1d1d', 3, 1.2) + R(204, 262, 26, 20, '#1d1d1d', 3, 1.2) +
    L(200, 16, 120, 20, 'védősisak', 'end') +
    L(188, 46, 120, 64, 'arcvédő maszk', 'end') +
    L(240, 110, 280, 84, 'levegőpalack', 'start') +
    L(214, 124, 276, 136, 'fényvisszaverő csík', 'start') +
    L(166, 170, 120, 180, 'tűzálló kesztyű', 'end') +
    L(185, 210, 120, 230, 'lángálló védőruha', 'end') +
    L(220, 272, 276, 266, 'acélbetétes csizma', 'start'),
    'Tűzoltó teljes felszerelésben: sisak, arcvédő maszk, hátán levegőpalack, lángálló védőruha fényvisszaverő csíkkal, kesztyű és csizma');

  /* ---------- 6. Hogyan oltják el? ---------- */
  function extinguisher(x, y) {
    return R(x - 18, y - 96, 36, 96, K.body(RED, { k: 0.3 }), 14, 1.6) + R(x - 14, y - 70, 28, 34, '#ffffff', 2, 1) + T(x, y - 48, 'POR', { s: 10, w: 700 }) +
      P('M' + (x - 8) + ' ' + (y - 96) + ' V' + (y - 108) + ' H' + (x + 8) + ' V' + (y - 96) + ' Z', '#5a5a5a', 1.3) +
      P('M' + (x - 8) + ' ' + (y - 106) + ' L' + (x + 22) + ' ' + (y - 116) + ' L' + (x + 22) + ' ' + (y - 110) + ' L' + (x + 6) + ' ' + (y - 103) + ' Z', '#3a3a3a', 1.2) +
      '<path d="M' + (x + 8) + ' ' + (y - 102) + ' C' + (x + 34) + ' ' + (y - 96) + ' ' + (x + 34) + ' ' + (y - 50) + ' ' + (x + 20) + ' ' + (y - 30) + '" stroke="#1d1d1d" stroke-width="3.5" fill="none"/>' +
      C(x - 4, y - 84, 5, '#ffffff', 1) + '<path d="M' + (x - 4) + ' ' + (y - 84) + ' l3 -2" stroke="#2a8a4a" stroke-width="1.2"/>';
  }
  var p6 = K.svg(paper('#f6f1ea') +
    R(20, 190, 200, 90, K.body('#d8dadc', { k: 0.12 }), 3, 1.6) + R(26, 182, 188, 10, '#3a3a3a', 2, 1.2) +
    '<path d="M110 182 h60" stroke="#e8584a" stroke-width="3"/>' +
    P('M100 178 H180 L174 196 H106 Z', K.body('#5a5e64'), 1.4) + '<path d="M180 184 H214" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
    P('M96 170 C96 152 184 152 184 170 Z', K.body('#8a8e94', { k: 0.3 }), 1.5) + C(140, 152, 5, '#3a3a3a', 1.2) +
    flame(118, 176, 0.4, 0.75) + flame(162, 176, 0.35, 0.75) +
    R(40, 212, 160, 54, K.body('#c8ccd0', { k: 0.1 }), 2, 1.2) + C(184, 232, 5, '#ffffff', 1) +
    extinguisher(310, 280) +
    '<path d="M240 60 L270 90 M270 60 L240 90" stroke="#c0392b" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M248 50 C246 34 262 26 262 14 M256 66 c-3 -6 5 -8 2 -14" stroke="#3a7fc4" stroke-width="3" fill="none"/>' +
    T(255, 112, 'Olajra soha\nne önts vizet!', { s: 12, w: 700, c: '#a8301a' }) +
    L(140, 158, 90, 100, 'fedő: elzárja\naz oxigént', 'middle') +
    L(150, 186, 180, 120, 'égő olaj\na serpenyőben', 'end') +
    L(300, 230, 350, 150, 'poroltó', 'start') +
    L(184, 232, 230, 266, 'kapcsold ki\na tűzhelyet', 'start'),
    'Konyhai tűz oltása: az égő olajos serpenyőt fedővel kell letakarni és a tűzhelyet kikapcsolni; mellette egy poroltó, és figyelmeztetés: olajra soha ne önts vizet');

  /* ---------- 7. Ha tűz van ---------- */
  var p7 = K.svg('<rect width="400" height="300" fill="#f2ead8"/>' +
    '<rect x="0" y="0" width="400" height="300" fill="' + K.pat('wood', '#d8c8a8', { op: 0.5 }) + '"/>' +
    R(0, 256, 400, 44, K.body('#b08858', { k: 0.12 }), 0, 1.4) +
    /* ajtó */
    R(320, 110, 70, 146, K.body('#a8743a', { k: 0.15 }), 2, 1.6) + C(332, 186, 4, '#e0b53a', 1) + '<path d="M332 230 V252" stroke="' + INK + '" stroke-width=".8"/>' +
    '<rect x="326" y="88" width="58" height="16" rx="3" fill="#2a8a4a" stroke="' + INK + '" stroke-width="1"/>' + T(355, 100, 'KIJÁRAT', { s: 10, w: 700, c: '#ffffff' }) +
    /* füstréteg */
    '<path d="M0 0 H400 V64 C360 80 320 58 280 76 C240 92 200 66 160 82 C120 96 80 70 40 86 C20 92 8 84 0 88 Z" fill="#5a5e64" opacity=".82"/>' +
    '<path d="M20 30 c10 -10 24 -10 30 2 M120 40 c12 -12 28 -8 30 4 M240 26 c10 -10 26 -8 28 4" stroke="#8a8e94" stroke-width="3" fill="none"/>' +
    /* kúszó gyerek */
    '<g transform="translate(150 256)" stroke="' + INK + '" stroke-width="1.5" stroke-linejoin="round">' +
    '<path d="M-60 -2 L-30 -24 L-24 -16 L-48 2 Z" fill="' + K.body('#3d4a66') + '"/>' +
    '<path d="M-36 -22 C-30 -36 10 -40 20 -30 L20 -18 C0 -14 -20 -12 -30 -14 Z" fill="' + K.body('#e8584a') + '"/>' +
    '<path d="M14 -24 L28 -2 L36 -2 L24 -28 Z" fill="' + K.body('#e8584a') + '"/><circle cx="34" cy="-2" r="3.4" fill="#f1c7a1"/>' +
    '<ellipse cx="34" cy="-34" rx="9" ry="8" fill="' + K.ball('#f1c7a1', { k: 0.25 }) + '"/><path d="M26 -36 C26 -44 40 -46 42 -38 C36 -40 30 -40 26 -36 Z" fill="#5a3b22"/>' +
    '<path d="M36 -32 h8 v4 h-8 Z" fill="#ffffff" stroke-width="1"/></g>' +
    arr(200, 230, 300, 230, '#2a8a4a', 3) +
    /* láng a sarokban */
    flame(50, 256, 0.9) + flame(80, 256, 0.6) +
    L(200, 70, 230, 120, 'a forró füst\nfelül gyűlik össze', 'start') +
    L(176, 226, 110, 170, 'hajolj le, kússz', 'middle') +
    L(330, 186, 280, 154, 'zárt ajtót előbb\nkézfejjel érints', 'end') +
    L(184, 226, 220, 196, 'orrod elé ruhát', 'start'),
    'Egy füstös szobában gyerek kúszik a padló közelében a zöld kijárat felé; a forró füst a mennyezet alatt gyűlik össze, a sarokban tűz ég');

  /* ---------- 8. Füstérzékelő ---------- */
  var p8 = K.svg('<rect width="400" height="300" fill="#f4efe6"/>' + R(0, 0, 400, 30, K.body('#e8e4dc', { k: 0.1 }), 0, 1.4) +
    '<ellipse cx="200" cy="44" rx="70" ry="16" fill="' + K.body('#ffffff', { k: 0.1 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    P('M130 30 H270 V44 H130 Z', K.body('#f4f4f4', { k: 0.1 }), 1.4) +
    '<path d="M150 44 v8 M170 46 v8 M190 46 v8 M210 46 v8 M230 46 v8 M250 44 v8" stroke="#8a8e94" stroke-width="2"/>' +
    C(244, 38, 4, '#e74c3c', 1) +
    /* belső vázlat nagyítva */
    C(110, 186, 74, '#ffffff', 1.6) + '<path d="M150 60 L150 112 M230 60 L170 130" stroke="' + INK + '" stroke-width="1" stroke-dasharray="3 3"/>' +
    R(60, 176, 20, 20, '#e74c3c', 3, 1.2) + '<path d="M80 186 H150" stroke="#e74c3c" stroke-width="2.4" stroke-dasharray="5 3"/>' + R(150, 176, 20, 20, '#5a9ad8', 3, 1.2) +
    '<g fill="#8a8e94" opacity=".85"><circle cx="104" cy="182" r="5"/><circle cx="116" cy="192" r="6"/><circle cx="126" cy="178" r="4"/><circle cx="98" cy="196" r="4"/></g>' +
    /* hanghullámok */
    '<path d="M286 70 q10 12 0 24 M298 64 q16 18 0 36 M310 58 q22 24 0 48" stroke="#c0392b" stroke-width="2.4" fill="none"/>' +
    T(340, 92, 'BÍÍP!', { s: 15, w: 700, c: '#c0392b' }) +
    /* füstgomoly */
    '<path d="M240 270 c-10 -20 10 -30 0 -50 c-10 -20 14 -30 6 -56 c-6 -20 14 -36 4 -60" stroke="#8a8e94" stroke-width="10" fill="none" stroke-linecap="round" opacity=".6"/>' +
    flame(240, 292, 0.5) +
    L(214, 38, 230, 18, 'füstérzékelő', 'start') +
    L(70, 186, 30, 280, 'fényforrás', 'start') +
    L(160, 186, 196, 280, 'fényérzékelő', 'start') +
    L(116, 192, 116, 240, 'füstrészecskék', 'middle') +
    L(244, 38, 330, 142, 'jelzőfény', 'middle'),
    'Mennyezeti füstérzékelő hangos jelzéssel; nagyítva a belseje: a füstrészecskék eltérítik a fényt, és ezt egy érzékelő észreveszi');

  /* ---------- 9. Mentőautó belülről ---------- */
  var p9 = K.svg(K.sky('#e6f0f6', '#f8fbfd') + road(254) + ambRaw(true) +
    /* belső tér */
    R(52, 100, 222, 92, K.grad('l', ['#f6fafc', '#dfe8ee']), 4, 1.3) +
    R(70, 156, 150, 14, K.body('#e8584a', { k: 0.2 }), 4, 1.3) + '<path d="M80 170 V184 M210 170 V184" stroke="' + INK + '" stroke-width="2"/>' + R(70, 184, 150, 6, '#8a8e94', 2, 1) +
    R(72, 148, 30, 10, '#ffffff', 4, 1) +
    R(232, 122, 22, 58, K.body('#3a9a5a', { k: 0.25 }), 9, 1.3) + '<path d="M243 122 V114" stroke="' + INK + '" stroke-width="3"/>' +
    R(140, 108, 44, 30, '#2a2e34', 3, 1.3) + '<path d="M144 126 l8 0 l4 -10 l4 18 l4 -8 h20" stroke="#3ae07a" stroke-width="1.6" fill="none"/>' +
    R(196, 108, 30, 26, K.body('#f2cf1d'), 3, 1.3) + '<path d="M204 116 l6 6 l-4 0 l6 6" stroke="' + INK + '" stroke-width="1.3" fill="none"/>' +
    R(60, 106, 66, 36, K.body('#e4e8ec', { k: 0.1 }), 2, 1.2) + '<path d="M60 118 H126 M60 130 H126 M93 106 V142" stroke="#8a8e94" stroke-width="1"/>' +
    L(146, 163, 150, 220, 'hordágy', 'middle') +
    L(243, 150, 272, 50, 'oxigénpalack', 'start') +
    L(162, 116, 150, 50, 'betegfigyelő\nmonitor', 'middle') +
    L(211, 121, 236, 30, 'defibrillátor', 'middle') +
    L(80, 120, 50, 50, 'gyógyszerek,\nkötszerek', 'middle') +
    L(126, 84, 100, 72, 'kék villogó', 'end') +
    L(320, 180, 360, 280, 'sárga szín: messziről látszik', 'end'),
    'Egy sárga mentőautó metszete: hordágy, oxigénpalack, betegfigyelő monitor, defibrillátor és szekrények gyógyszerrel, kötszerrel');

  /* ---------- 10. Elsősegélydoboz ---------- */
  var p10 = K.svg(paper('#eef6ee') +
    P('M40 120 L360 120 L346 270 H54 Z', K.body('#3aa85a', { k: 0.2 }), 1.8) +
    P('M40 120 L70 40 H330 L360 120 Z', K.body('#5ac07a', { k: 0.2 }), 1.6) +
    R(176, 66, 48, 30, '#ffffff', 4, 1.3) + '<path d="M200 70 V92 M189 81 H211" stroke="#3aa85a" stroke-width="6"/>' +
    R(56, 130, 288, 130, '#f4f8f4', 6, 1.3) +
    /* tartalom */
    R(70, 146, 60, 22, K.body('#e8c8a0', { k: 0.15 }), 6, 1.2) + R(92, 149, 16, 16, '#ffffff', 2, 0.8) +
    R(70, 180, 60, 60, '#ffffff', 4, 1.3) + '<path d="M78 192 H122 M78 204 H122 M78 216 H122 M78 228 H122" stroke="#c8ccd0" stroke-width="2"/>' +
    P('M150 236 L190 150 L198 154 L162 240 Z', '#c8ccd0', 1.2) + P('M166 236 L190 150 L198 152 L176 238 Z', '#e0e4e8', 1) + C(152, 244, 8, 'none', 2.4) + C(172, 246, 8, 'none', 2.4) +
    P('M214 160 h28 v6 c6 4 6 70 0 76 h-28 c-6 -6 -6 -72 0 -76 Z', K.body('#5a9ad8', { k: 0.2 }), 1.3) + R(218, 150, 20, 10, '#ffffff', 2, 1) +
    P('M266 150 h56 l6 30 h-68 Z', K.grad('l', ['#f4e08a', '#c8a020'], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.2) + P('M262 184 h70 v52 h-70 Z', K.grad('l', ['#f6e8a0', '#d8b030']), 1.2) +
    '<path d="M270 196 l12 30 M300 192 l14 36" stroke="#ffffff" stroke-width="2" opacity=".8"/>' +
    L(100, 146, 100, 112, 'sebtapasz', 'middle') +
    L(100, 210, 30, 284, 'kötszer, géz', 'start') +
    L(176, 200, 150, 280, 'olló', 'end') +
    L(228, 200, 236, 280, 'fertőtlenítő', 'middle') +
    L(296, 162, 380, 100, 'gumikesztyű', 'end') +
    L(296, 210, 300, 280, 'mentőfólia', 'start'),
    'Nyitott zöld elsősegélydoboz: sebtapasz, kötszer és géz, olló, fertőtlenítő, gumikesztyű és aranyszínű mentőfólia');

  /* ---------- 11. A rendőr ---------- */
  function cop(x, y, h, arm) {
    var k = h / 100;
    return K.human(x, y, h, { c: '#3a5a8a', p: '#2a3a5a', hair: '#3a2a1a', arm: arm }) +
      '<path d="M' + f1(x - 9 * k) + ' ' + f1(y - 98 * k) + ' H' + f1(x + 9 * k) + ' L' + f1(x + 12 * k) + ' ' + f1(y - 106 * k) + ' H' + f1(x - 12 * k) + ' Z" fill="#2a3a5a" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<path d="M' + f1(x - 9 * k) + ' ' + f1(y - 98 * k) + ' H' + f1(x + 11 * k) + '" stroke="#1d1d1d" stroke-width="' + f1(2.5 * k) + '"/>' +
      '<path d="M' + f1(x - 11 * k) + ' ' + f1(y - 62 * k) + ' H' + f1(x + 11 * k) + '" stroke="' + REFL + '" stroke-width="' + f1(5 * k) + '"/>' +
      C(f1(x - 5 * k), f1(y - 76 * k), f1(2.2 * k), '#e0b53a', 0.8) +
      R(f1(x + 3 * k), f1(y - 80 * k), f1(5 * k), f1(9 * k), '#1d1d1d', 1, 0.8);
  }
  var p11 = K.svg(K.sky('#d8ecf8', '#f4f9fc') +
    '<path d="M0 120 H50 V60 H110 V120 H290 V40 H350 V120 H400 V170 H0 Z" fill="#d8ccc0" stroke="' + INK + '" stroke-width="1.2"/>' +
    [64, 84, 304, 324].map(function (x) { return R(x, 76, 14, 18, '#9cc4e4', 1, 1); }).join('') +
    road(170) +
    [0, 1, 2, 3, 4, 5].map(function (i) { return '<rect x="' + (140 + i * 22) + '" y="172" width="12" height="126" fill="#f4f4f4"/>'; }).join('') +
    R(30, 60, 20, 56, '#3a3a3a', 3, 1.2) + C(40, 72, 6, '#e74c3c', 1) + C(40, 88, 6, '#5a5a5a', 1) + C(40, 104, 6, '#5a5a5a', 1) + '<path d="M40 116 V170" stroke="' + INK + '" stroke-width="3"/>' +
    police(250, 270, 0.42) +
    cop(200, 268, 120, 'up') +
    K.human(100, 290, 80, { c: '#e8a33a', p: '#3d4a66', hair: '#a8642a' }) +
    L(200, 140, 190, 60, 'sapka', 'end') +
    L(208, 186, 280, 140, 'fényvisszaverő\nmellény', 'middle') +
    L(194, 177, 120, 150, 'jelvény', 'end') +
    L(222, 141, 280, 40, 'feltartott kéz:\nmegállj!', 'start') +
    L(160, 220, 150, 290, 'zebra', 'end') +
    L(40, 72, 74, 30, 'piros lámpa', 'start'),
    'Egy rendőr a zebránál feltartott kézzel megállítja a forgalmat, hogy a gyerek átkelhessen; mögötte rendőrautó és jelzőlámpa');

  /* ---------- 12. Utat adni ---------- */
  function car(x, y, c, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + INK + '" stroke-width="' + f1(1.4 / s) + '">' +
      '<path d="M-40 0 V-16 Q-38 -24 -26 -26 L-14 -40 H16 L30 -26 Q40 -24 40 -14 V0 Z" fill="' + K.body(c) + '"/><path d="M-12 -36 H14 L24 -26 H-20 Z" fill="#cfe4f4"/>' +
      '<circle cx="-24" cy="0" r="8" fill="#3a3a3a"/><circle cx="24" cy="0" r="8" fill="#3a3a3a"/></g>';
  }
  var p12 = K.svg(K.sky('#e2f0f8', '#f6fbfd') +
    '<rect x="0" y="120" width="400" height="180" fill="' + K.grad('l', ['#8a8e94', '#6a6e74']) + '"/>' +
    '<path d="M0 120 H400 M0 290 H400" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<rect x="0" y="110" width="400" height="10" fill="#c8c0b0"/><rect x="0" y="290" width="400" height="10" fill="#c8c0b0"/>' +
    '<path d="M0 205 H400" stroke="#f4f4f4" stroke-width="3" stroke-dasharray="22 18"/>' +
    car(60, 180, '#5a9ad8', 0.9) + car(330, 180, '#a85ad8', 0.9) +
    car(330, 262, '#e8a33a', 0.9) + car(60, 270, '#5ac07a', 0.9) +
    '<g opacity=".5">' + arr(300, 238, 300, 274, '#ffffff', 2) + arr(90, 246, 90, 282, '#ffffff', 2) + '</g>' +
    '<g transform="translate(150 248) scale(.36) translate(-40 -254)">' + ambRaw() + '</g>' +
    flash(196, 214, '#2f6bb4') +
    '<path d="M286 232 q6 6 0 12 M294 226 q12 12 0 24" stroke="#c0392b" stroke-width="2" fill="none"/>' +
    K.human(360, 112, 60, { c: '#5a8ac8', p: '#3d4a66', hair: '#3a2a1a' }) +
    L(196, 210, 200, 80, 'villog és szól a sziréna', 'middle') +
    L(60, 250, 20, 50, 'az autók félrehúzódnak', 'start') +
    L(354, 70, 340, 30, 'a gyalogos megvár', 'end') +
    L(250, 240, 250, 150, 'szabad út a mentőnek', 'middle'),
    'Úttest felülnézet-szerű rajza: a villogó mentőautó előtt az autók félrehúzódnak, a járdán egy gyalogos megvárja, amíg elhalad');

  /* ---------- 13. Idővonal rajza ---------- */
  var p13 = K.svg(paper('#f6efe2') +
    K.ground(250, { c: '#c8b88a', pat: 'sand' }) +
    /* kézi kocsifecskendő */
    '<g transform="translate(60 236)">' +
    P('M0 0 H140 V-36 H0 Z', K.body('#c0392b', { k: 0.2 }), 1.5) + '<rect x="4" y="-30" width="132" height="24" fill="' + K.pat('wood', '#7a2a1a', { op: 0.5 }) + '"/>' +
    R(50, -76, 40, 40, K.body('#c8a040'), 6, 1.3) + '<path d="M70 -76 V-92 M30 -92 H110" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' +
    P('M90 -60 C120 -62 130 -40 150 -40', 'none', 3) + '<path d="M140 -20 L210 -40" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
    wheel(24, 8, 20) + wheel(116, 8, 20) + '</g>' +
    K.human(290, 252, 96, { c: '#3a5a8a', p: '#4a3a2a', hair: '#3a2a1a' }) +
    K.human(340, 252, 92, { c: '#3a5a8a', p: '#4a3a2a', hair: '#8a5a2a' }) +
    '<path d="M270 196 L276 206 M300 200 L330 206" stroke="' + INK + '" stroke-width="2"/>' +
    T(200, 36, 'Régen: kézzel húzott kocsifecskendő', { s: 14, w: 700 }) +
    L(130, 160, 130, 70, 'kézi pumpa: két ember pumpálta', 'middle') +
    L(80, 218, 40, 120, 'víztartály', 'middle') +
    L(210, 196, 240, 120, 'tömlő', 'middle') +
    L(340, 210, 360, 120, 'tűzoltók', 'middle'),
    'Régi, kézzel húzott tűzoltókocsi kézi pumpával és víztartállyal; két tűzoltó húzza');

  /* ---------- 14. Tudtad rajza ---------- */
  var p14 = K.svg(K.sky('#cfe6f6', '#eef6fc') +
    K.ground(240, { c: '#9ac06a', pat: 'grass' }) +
    /* mentőhelikopter */
    '<g transform="translate(200 120)" stroke="' + INK + '" stroke-width="1.5" stroke-linejoin="round">' +
    '<path d="M-110 -56 H110" stroke-width="4"/><path d="M0 -56 V-40" stroke-width="4"/>' +
    '<path d="M-60 -40 H40 Q76 -40 80 -10 Q80 20 40 20 H-40 Q-60 20 -62 0 L-140 -10 L-146 -30 L-130 -30 L-110 -16 L-62 -16 Z" fill="' + K.body(YEL, { k: 0.2 }) + '"/>' +
    '<path d="M30 -32 H46 Q70 -30 72 -8 H30 Z" fill="#cfe4f4"/>' +
    '<path d="M-40 30 H50 M-30 20 V30 M40 20 V30" stroke-width="3" fill="none"/>' +
    '<path d="M-150 -40 V-18" stroke-width="3"/>' + '</g>' +
    T(170, 128, 'MENTŐK', { s: 14, w: 700, c: '#c0392b' }) +
    L(250, 100, 290, 40, 'mentőhelikopter', 'start') +
    L(140, 64, 80, 30, 'forgószárny', 'end') +
    L(60, 104, 40, 200, 'farokrotor', 'middle'),
    'Sárga mentőhelikopter repül a mező felett');

  S.addFuzet({
    id: 'tuzoltok-mentok',
    order: 25,
    title: 'Tűzoltók, mentők és rendőrök',
    icon: '🚒',
    color: '#b0302a',
    blurb: 'Kit hívjunk bajban, miért ég a tűz, mi van a mentőautóban, és hogyan segíthetsz te is? Ismerd meg a hősöket, akik vigyáznak ránk!',
    cover: cover,
    links: [
      { href: '#/lecke/tulelotudas/otthoni-veszhelyzet', label: '🏠 Vészhelyzet otthon – lecke' },
      { href: '#/lecke/tulelotudas/serulesek', label: '🩹 Sérülések ellátása – lecke' },
      { href: '#/fuzetek/emberi-test', label: '🫀 Füzet: Az emberi test' },
      { href: '#/fuzetek/vonatok-autok-repulok', label: '🚗 Füzet: Vonatok, autók, repülők' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Kit hívjunk, ha baj van?',
        text: [
          'Ha valaki megsérült, rosszul lett, tüzet látsz, vagy nagy bajban vagy, hívd az **egységes segélyhívó számot: 112**. Ezt egész Európában ugyanígy kell hívni.',
          'A hívás **ingyenes**, és sok telefonon a **lezárt képernyőről** is indítható. A 112-n dolgozó ügyintéző kikérdez, és már küldi is a segítséget: a **mentőket**, a **tűzoltókat** vagy a **rendőröket**.',
          'A 112-t **csak igazi bajban** szabad hívni. Aki tréfából hívja, elveszi a vonalat azok elől, akiknek tényleg segítség kell.'
        ],
        art: p1, caption: 'Egy szám minden bajra: 112.',
        tudtad: 'A régi számok is működnek: **104** a mentők, **105** a tűzoltók, **107** a rendőrség száma.'
      },
      {
        type: 'abra', title: 'Mit mondj a telefonba?',
        art: p2, caption: 'Az öt legfontosabb dolog a segélyhívásnál.',
        text: [
          'Maradj **nyugodt**, és beszélj érthetően. A legfontosabb, hogy **hol vagy**: a település, az utca és a házszám. Ha nem tudod, mondd el, mit látsz magad körül.',
          'Utána mondd el, **mi történt**, és hány embernek kell segítség. **Ne tedd le** a telefont, amíg az ügyintéző nem mondja: ő tanácsot is adhat, mit tegyél, amíg a segítség megérkezik.'
        ]
      },
      {
        type: 'abra', title: 'Mi kell a tűzhöz? A tűzháromszög',
        art: p3, caption: 'A tűzhöz három dolog kell egyszerre.',
        text: [
          'A tűz csak akkor ég, ha **három dolog** együtt van: **éghető anyag** (fa, papír, olaj), **oxigén** a levegőből és elég **hő**.',
          'Ha a háromból akár **egyet elveszünk**, a tűz kialszik. A víz **lehűti** a tüzet, a takaró vagy a fedő **elzárja az oxigént**, és ha az éghető anyagot elvisszük, nincs mi tovább égjen.'
        ],
        extra: 'A tűzoltásban a tűzháromszöget gyakran tűz-tetraédernek bővítik: a negyedik elem a láncreakció, amelyet egyes oltóporok vegyileg megszakítanak.'
      },
      {
        type: 'abra', title: 'Mi van a tűzoltóautón?',
        art: p4, caption: 'Egy tűzoltóautó oldalnézetben.',
        text: [
          'A tűzoltóautó egy **guruló szerszámoskamra**. A rekeszekben tömlők, szivattyú, feszítővágó, létrák, lámpák és légzőkészülékek vannak.',
          'Sok tűzoltóautóban **víztartály** is van, így a tűzoltók azonnal olthatnak, amíg a tömlőt a tűzcsapra kötik. A **szivattyú** nagy nyomással hajtja a vizet a tömlőbe.'
        ]
      },
      {
        type: 'kerdes', title: 'Mit visel a tűzoltó?',
        text: [
          'A tűzoltó ruhája **lángálló**: nem gyullad meg könnyen, és védi a testét a hőtől. A rajta lévő **fényvisszaverő csíkok** sötétben és füstben is láthatóvá teszik.',
          'A füst nagyon veszélyes, ezért égő házba **levegőpalackkal** és **arcvédő maszkkal** mennek be. Így tiszta levegőt lélegeznek.',
          'Fejükön **védősisak**, kezükön **tűzálló kesztyű**, lábukon erős **csizma** van. A teljes felszerelés sok kilót nyom, ezért a tűzoltóknak sokat kell edzeniük.'
        ],
        art: p5, caption: 'A tűzoltó felszerelése.',
        tudtad: 'A tűzoltók védőszentje **Szent Flórián**. Ünnepe **május 4.**, ekkor van a tűzoltók napja is.'
      },
      {
        type: 'kerdes', title: 'Mivel lehet eloltani a tüzet?',
        text: [
          'A legtöbb tüzet **vízzel** oltják: a víz lehűti az égő anyagot. De vannak tüzek, amelyekre **tilos vizet** önteni!',
          'Ha a konyhában **olaj** gyullad meg a serpenyőben, a víz szétfröccsentené az égő olajat. Ilyenkor egy felnőtt **fedővel** letakarja, és **kikapcsolja** a tűzhelyet. Az **elektromos** készülékek tüzét sem szabad vízzel oltani.',
          'Ezekre a tüzekre jó a **poroltó** vagy a **habbal** oltó készülék. Tűzoltó készüléket csak felnőtt használjon!'
        ],
        art: p6, caption: 'Égő olaj: fedőt rá, tűzhelyet ki!',
        tudtad: 'Az **oltóhab** ráterül az égő folyadékra, mint egy takaró, és elzárja a levegőtől.'
      },
      {
        type: 'kerdes', title: 'Mit tegyél, ha tűz van?',
        text: [
          'Ha tüzet vagy füstöt látsz, **szólj azonnal egy felnőttnek**, és menjetek ki a lakásból. Ne bújj el az ágy alá vagy a szekrénybe, mert ott nem találnak meg!',
          'A forró füst **felfelé száll**, és a mennyezet alatt gyűlik össze. Ezért **hajolj le**, vagy **kússz a padlón**, ahol tisztább a levegő. Csukott ajtót előbb **kézfejjel** érints meg: ha forró, ne nyisd ki!',
          'Lifttel soha ne menekülj. Ha kiértél, **hívd a 112-t**, és **ne menj vissza** semmiért, még a játékaidért sem.'
        ],
        art: p7, caption: 'Füstben: hajolj le, és indulj a kijárat felé.',
        tudtad: 'Ha a ruhád meggyullad: **Állj meg! Feküdj le! Gurulj!** A gurulás elfojtja a lángokat.'
      },
      {
        type: 'kerdes', title: 'Mire jó a füstérzékelő?',
        text: [
          'A **füstérzékelő** egy kis kerek doboz a mennyezeten. Ha füst jut bele, **hangosan sípolni** kezd, akár éjjel is felébreszt mindenkit.',
          'Belül egy **kis fény** világít. Ha füst kerül a dobozba, az apró füstrészecskék **eltérítik a fényt**, és az ráesik az érzékelőre: ekkor szól a riasztó.',
          'A füstérzékelőnek **elem** kell. Kérd meg a szüleidet, hogy havonta nyomják meg a **teszt gombot**, és nézzék meg, működik-e!'
        ],
        art: p8, caption: 'A füstérzékelő belülről (nagyítva).',
        tudtad: 'A tűz idején a legtöbb baj nem a lángoktól, hanem a **füsttől** történik. Ezért ilyen fontos a korai figyelmeztetés.'
      },
      {
        type: 'abra', title: 'Mi van a mentőautóban?',
        art: p9, caption: 'A mentőautó egy kis, guruló kórház.',
        text: [
          'A mentőautóban a **mentőtiszt** vagy az **orvos** már útközben elkezdi gyógyítani a beteget. Van benne **hordágy**, **oxigén**, gyógyszerek és kötszerek.',
          'A **monitor** mutatja a szívverést, a **defibrillátor** pedig áramütéssel újra szabályosan dobogóvá teheti a megállt szívet. Ma a magyar mentőautók többsége **sárga**, mert ez a szín messziről jól látszik.'
        ]
      },
      {
        type: 'kerdes', title: 'Mi van az elsősegélydobozban?',
        text: [
          'Az **elsősegély** az a segítség, amit bárki adhat, amíg a mentők megérkeznek. A legfontosabb: **szólj egy felnőttnek**, és ha kell, **hívd a 112-t**.',
          'Az elsősegélydobozban **sebtapasz**, **kötszer**, **olló**, **fertőtlenítő** és **gumikesztyű** van. A **mentőfólia** egy vékony, fényes takaró: melegen tartja a sérültet.',
          'Egy kis horzsolást tiszta vízzel kimosunk, és sebtapaszt teszünk rá. Nagyobb sérülésnél mindig felnőtt segítsen!'
        ],
        art: p10, caption: 'Egy elsősegélydoboz tartalma.',
        tudtad: 'Autóban kötelező elsősegélydobozt tartani. Ellenőrizd a családi autóban, hol van!'
      },
      {
        type: 'kerdes', title: 'Mit csinál a rendőr?',
        text: [
          'A **rendőrök** vigyáznak az emberek **biztonságára** és a **rendre**. Elkapják a tolvajokat, segítenek, ha baleset történt, és **irányítják a forgalmat**.',
          'Ha a rendőr **feltartja a kezét**, mindenkinek meg kell állnia, még akkor is, ha a lámpa zöld. A rendőr jelzése **erősebb**, mint a jelzőlámpa.',
          'Ha **eltévedtél**, bátran fordulj egy rendőrhöz! Jó, ha fejből tudod a **lakcímedet** és a szüleid **telefonszámát**.'
        ],
        art: p11, caption: 'A rendőr a zebránál.',
        tudtad: 'A **rendőrkutyák** szaglása sokszor jobb az emberénél: eltűnt embereket és elrejtett dolgokat is megtalálnak.'
      },
      {
        type: 'kerdes', title: 'Miért kell utat adni a villogó autónak?',
        text: [
          'A **kék villogó** és a **sziréna** azt jelenti: sürgős a dolga! Egy mentőautó lehet, hogy éppen egy beteg ember életét menti.',
          'Ilyenkor az autók **félrehúzódnak**, és szabad utat hagynak. A **gyalogosok** a járdán megvárják, amíg elhalad, és csak utána lépnek a zebrára.',
          'Ha villogást és szirénát hallasz, **állj meg és nézz körül**: honnan jön? Biciklivel is húzódj félre.'
        ],
        art: p12, caption: 'Utat adunk a mentőnek.',
        tudtad: 'A sziréna hangja **változik**, ahogy az autó elhalad melletted: közeledéskor magasabbnak, távolodáskor mélyebbnek hallod.'
      },
      {
        type: 'idovonal', title: 'A segítők története',
        text: ['Régen a falvakban az emberek **vödrökkel** adták kézről kézre a vizet, ha tűz ütött ki. Aztán megszülettek az első szervezett csapatok.'],
        art: p13, caption: 'Régi, kézzel húzott kocsifecskendő (vázlat).',
        items: [
          { y: '1870', t: '**Széchenyi Ödön** – „a tűzoltó gróf” – vezetésével megkezdi munkáját a pesti **önkéntes tűzoltóság**.' },
          { y: '1887', t: '**Kresz Géza** orvos megalapítja a **Budapesti Önkéntes Mentőegyesületet**.' },
          { y: '1948', t: 'Megalakul az **Országos Mentőszolgálat**.' },
          { y: '2012', t: 'Budapesten szolgálatba állnak az első **sárga mentőautók**.' }
        ]
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🚁', t: 'A **mentőhelikopter** gyorsan odaér oda is, ahová az autó nehezen jut el, és a sérültet egyenesen a kórházba viszi.' },
          { icon: '🐕', t: 'A **mentőkutyák** a romok alatt rekedt embereket is megtalálják a szaglásukkal.' },
          { icon: '🧯', t: 'A **tűzoltók** nemcsak tüzet oltanak: kimentik a beszorult embereket, és a fára mászott **cicát** is lehozzák.' },
          { icon: '📞', t: 'A **112** egész Európában ugyanaz. Ha a családdal külföldön nyaraltok, ott is ezt kell hívni.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Melyik az egységes segélyhívó szám, amely egész Európában működik?', options: ['111', '112', '911', '123'], answer: 1, explain: 'A 112 az egységes európai segélyhívó szám: mentőt, tűzoltót és rendőrt is hívhatsz rajta.' },
      { q: 'A tűzhöz három dolog kell. Melyik NEM tartozik a tűzháromszögbe?', options: ['Az oxigén', 'A hő', 'A víz', 'Az éghető anyag'], answer: 2, explain: 'A tűzhöz éghető anyag, oxigén és hő kell. A víz épp ellenkezőleg: lehűti és eloltja a tüzet.' },
      { q: 'Füstös szobában hol a legtisztább a levegő?', options: ['A padló közelében', 'A plafon alatt', 'A szekrény tetején', 'Az ágy alatt elbújva'], answer: 0, explain: 'A forró füst felfelé száll, ezért lent, a padló közelében tisztább a levegő. Elbújni nem szabad!' },
      { q: 'Meggyulladt az olaj a serpenyőben. Mit tesz ilyenkor egy felnőtt?', options: ['Vizet önt rá', 'Megfújja', 'Kiviszi az udvarra', 'Fedővel letakarja'], answer: 3, explain: 'A fedő elzárja az oxigént, és a láng kialszik. Égő olajra vizet önteni nagyon veszélyes!' },
      { q: 'Villogó, szirénázó mentőautó jön mögöttetek. Mit csinálnak az autók?', options: ['Gyorsítanak', 'Félrehúzódnak', 'Dudálnak', 'Versenyre kelnek vele'], answer: 1, explain: 'Az autók félrehúzódnak, hogy a mentő szabad utat kapjon.' },
      { q: 'Mit tegyél a 112-es hívásnál, amikor már mindent elmondtál?', options: ['Rögtön tedd le', 'Hívd fel újra a számot', 'Ne tedd le, várj', 'Kapcsold ki a telefont'], answer: 2, explain: 'Ne tedd le, amíg az ügyintéző nem mondja: lehet, hogy még kérdezni akar, vagy tanácsot ad.' }
    ],
    stickers: {
      read: { name: 'Tűzoltóautó', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><path d="M10 34 H84 L90 46 V70 H10 Z" fill="#c8302a"/><path d="M66 38 H80 L86 50 H66 Z" fill="#cfe4f4"/><path d="M12 28 H62 M12 34 H62" stroke="#c8ccd0" stroke-width="3"/><path d="M18 28 v6 M28 28 v6 M38 28 v6 M48 28 v6 M58 28 v6" stroke="#8a8e94" stroke-width="1.6"/><rect x="66" y="28" width="12" height="5" fill="#2f6bb4"/><path d="M10 60 H90" stroke="#e8f060" stroke-width="3"/><circle cx="26" cy="72" r="9" fill="#3a3a3a"/><circle cx="72" cy="72" r="9" fill="#3a3a3a"/><circle cx="26" cy="72" r="3.5" fill="#c8ccd0"/><circle cx="72" cy="72" r="3.5" fill="#c8ccd0"/></g>' },
      quiz: { name: 'Tűzoltósisak', svg: '<g stroke="#2b2b2b" stroke-width="2.2" stroke-linejoin="round"><path d="M14 66 C10 30 50 16 74 30 C86 38 90 52 88 66 Z" fill="#f2f2f2"/><path d="M8 66 H92 Q94 74 86 74 H12 Q6 74 8 66 Z" fill="#c8ccd0"/><path d="M30 22 C44 16 60 16 72 26" fill="none" stroke="#c8302a" stroke-width="5"/><path d="M16 54 H86" stroke="#e8f060" stroke-width="5"/><path d="M60 74 C62 88 84 88 88 74 Z" fill="#9cc4e4"/><path d="M24 42 Q30 32 42 28" fill="none" stroke="#ffffff" stroke-width="3"/></g>' }
    }
  });
})();
