/* „Miért? Hogyan?” képes füzet – Robotok és számítógépek (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, rx, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.6) + '"/>'; }
  function C(x, y, r, f, sw) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#f2f5fa', mix(c || '#f2f5fa', -0.05)]) + '"/>'; }
  function f1(n) { return (+n).toFixed(1); }
  function arr(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  /* áramköri vezetékminta (díszítés) */
  function traces(c, op) {
    return '<path d="M0 40 H60 L80 60 H140 M0 250 H40 L60 230 H120 M400 60 H330 L310 80 H260 M400 240 H350 L330 260 H280 M20 0 V30 M380 300 V270" fill="none" stroke="' + c + '" stroke-width="2" opacity="' + (op || 0.35) + '"/>' +
      '<circle cx="140" cy="60" r="3" fill="' + c + '" opacity="' + (op || 0.35) + '"/><circle cx="120" cy="230" r="3" fill="' + c + '" opacity="' + (op || 0.35) + '"/><circle cx="260" cy="80" r="3" fill="' + c + '" opacity="' + (op || 0.35) + '"/><circle cx="280" cy="260" r="3" fill="' + c + '" opacity="' + (op || 0.35) + '"/>';
  }
  /* mikrocsip lábakkal */
  function chip(x, y, w, h, lbl) {
    var g = '', i, n = Math.floor(w / 9);
    for (i = 0; i < n; i++) { var px = x + 5 + i * (w - 10) / Math.max(1, n - 1); g += '<line x1="' + f1(px) + '" y1="' + (y - 5) + '" x2="' + f1(px) + '" y2="' + y + '" stroke="#9a9a9a" stroke-width="2"/><line x1="' + f1(px) + '" y1="' + (y + h) + '" x2="' + f1(px) + '" y2="' + (y + h + 5) + '" stroke="#9a9a9a" stroke-width="2"/>'; }
    return g + R(x, y, w, h, K.body('#3a3f48', { k: 0.3 }), 3, 1.4) + (lbl ? T(x + w / 2, y + h / 2 + 4, lbl, { s: 10, c: '#ffffff', w: 700 }) : '');
  }
  /* barátságos robotfej (x,y = fej közepe, s = méret) */
  function robotHead(x, y, s) {
    var w = 60 * s, h = 46 * s;
    return '<line x1="' + x + '" y1="' + f1(y - h / 2) + '" x2="' + x + '" y2="' + f1(y - h / 2 - 16 * s) + '" stroke="' + INK + '" stroke-width="' + f1(2 * s) + '"/>' + C(x, f1(y - h / 2 - 19 * s), f1(5 * s), K.ball('#ff6b5a'), 1.4) +
      R(f1(x - w / 2), f1(y - h / 2), f1(w), f1(h), K.body('#cfd8e3', { k: 0.25 }), f1(10 * s), 1.8) +
      R(f1(x - w / 2 + 7 * s), f1(y - h / 2 + 7 * s), f1(w - 14 * s), f1(h - 14 * s), '#1f3550', f1(6 * s), 1.2) +
      '<circle cx="' + f1(x - 12 * s) + '" cy="' + f1(y - 3 * s) + '" r="' + f1(5 * s) + '" fill="#7fe3ff"/><circle cx="' + f1(x + 12 * s) + '" cy="' + f1(y - 3 * s) + '" r="' + f1(5 * s) + '" fill="#7fe3ff"/>' +
      '<path d="M' + f1(x - 9 * s) + ' ' + f1(y + 7 * s) + ' Q' + x + ' ' + f1(y + 13 * s) + ' ' + f1(x + 9 * s) + ' ' + f1(y + 7 * s) + '" fill="none" stroke="#7fe3ff" stroke-width="' + f1(2 * s) + '" stroke-linecap="round"/>' +
      R(f1(x - w / 2 - 6 * s), f1(y - 7 * s), f1(6 * s), f1(14 * s), '#9aa7b6', f1(2 * s), 1.2) + R(f1(x + w / 2), f1(y - 7 * s), f1(6 * s), f1(14 * s), '#9aa7b6', f1(2 * s), 1.2);
  }

  /* ---------- Borító ---------- */
  var bits = '', i, j;
  var BITS = '101101001110100101101100100111010110010110011010';
  for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) bits += T(48 + i * 13, 124 + j * 14, BITS.charAt((j * 6 + i) % BITS.length), { s: 11, c: '#7fe3ff', h: false, w: 700 });
  var cover = K.svg(
    K.sky('#1f3a63', '#4f7fb8') + traces('#9fd3ff', 0.35) +
    '<circle cx="330" cy="58" r="30" fill="#ffffff" opacity=".08"/><circle cx="330" cy="58" r="18" fill="#ffffff" opacity=".08"/>' +
    K.shadow(200, 270, 70, 8, 0.3) +
    /* laptop balra */
    P('M26 214 L134 214 L146 232 L14 232 Z', K.body('#b8c2cf'), 1.6) + R(34, 104, 92, 110, '#2b3340', 6, 1.6) + R(40, 110, 80, 98, '#0f2238', 3, 1) + bits +
    /* robot középen */
    R(150, 236, 100, 26, K.body('#7d8a9a'), 8, 1.8) + C(166, 262, 10, '#3a3f48') + C(200, 262, 10, '#3a3f48') + C(234, 262, 10, '#3a3f48') +
    R(156, 150, 88, 88, K.body('#e3e9f0', { k: 0.25 }), 14, 2) +
    R(176, 168, 48, 32, '#1f3550', 5, 1.2) + '<path d="M182 186 L192 186 L196 176 L202 196 L206 182 L218 182" fill="none" stroke="#7fe3ff" stroke-width="2"/>' +
    C(182, 216, 6, '#ffd23f') + C(200, 216, 6, '#5ad17a') + C(218, 216, 6, '#ff6b5a') +
    P('M156 160 C144 176 140 196 142 214 L154 214 C152 198 156 182 160 172 Z', K.body('#9aa7b6'), 1.6) + C(148, 220, 8, K.ball('#cfd8e3')) +
    P('M244 164 C266 152 280 132 286 112 L274 108 C270 126 258 140 242 150 Z', K.body('#9aa7b6'), 1.6) + C(282, 104, 8, K.ball('#cfd8e3')) +
    robotHead(200, 112, 1.25) +
    /* bináris szalag jobbra */
    R(300, 150, 84, 90, '#fffdf5', 6, 1.4) + T(342, 172, '1 0 1 1', { s: 15, w: 700, c: '#1f3a63' }) + T(342, 194, '0 1 1 0', { s: 15, w: 700, c: '#1f3a63' }) + T(342, 216, '1 1 0 1', { s: 15, w: 700, c: '#1f3a63' }) +
    '<path d="M300 232 H384" stroke="#c0392b" stroke-width="1.5"/>',
    'Borító: mosolygó robot, mellette laptop és nullákból-egyesekből álló kódok');

  /* ---------- 1. Bemenet – feldolgozás – kimenet ---------- */
  var keys = '';
  for (j = 0; j < 3; j++) for (i = 0; i < 8; i++) keys += '<rect x="' + (22 + i * 11 + j * 3) + '" y="' + (196 + j * 11) + '" width="9" height="9" rx="1.5" fill="#f4f6f9" stroke="#6a7380" stroke-width=".8"/>';
  var p1 = K.svg(paper('#eef3f8') +
    T(70, 30, 'BEMENET', { w: 700, s: 14, c: '#1f5f9e' }) + T(200, 30, 'FELDOLGOZÁS', { w: 700, s: 14, c: '#a8401f' }) + T(330, 30, 'KIMENET', { w: 700, s: 14, c: '#2f7a3a' }) +
    '<rect x="10" y="42" width="120" height="236" rx="10" fill="#dbe9f7" stroke="#1f5f9e" stroke-width="1.4" stroke-dasharray="5 4"/>' +
    '<rect x="140" y="42" width="120" height="236" rx="10" fill="#f9e3d8" stroke="#a8401f" stroke-width="1.4" stroke-dasharray="5 4"/>' +
    '<rect x="270" y="42" width="120" height="236" rx="10" fill="#dcf0de" stroke="#2f7a3a" stroke-width="1.4" stroke-dasharray="5 4"/>' +
    /* mikrofon, kamera */
    R(34, 64, 16, 28, K.body('#7d8a9a'), 8) + '<path d="M30 84 Q42 100 54 84 M42 96 V108 M34 108 H50" fill="none" stroke="' + INK + '" stroke-width="1.6"/>' +
    R(78, 70, 34, 22, K.body('#3a3f48'), 5) + C(95, 81, 7, K.ball('#5a8fc7')) +
    /* egér */
    P('M88 140 C88 124 112 124 112 140 L112 160 C112 174 88 174 88 160 Z', K.body('#d4dbe4'), 1.6) + '<path d="M100 126 V142 M88 142 H112" stroke="' + INK + '" stroke-width="1.2"/><path d="M100 126 C100 116 92 112 84 112" fill="none" stroke="' + INK + '" stroke-width="1.4"/>' +
    /* billentyűzet */
    R(16, 190, 108, 42, K.body('#9aa7b6'), 5) + keys +
    /* processzor és memória */
    '<rect x="160" y="90" width="80" height="140" rx="6" fill="' + K.body('#4a5566') + '" stroke="' + INK + '" stroke-width="1.8"/>' +
    chip(176, 112, 48, 40, 'CPU') +
    R(170, 176, 60, 14, '#2f7a3a', 2, 1.2) + R(170, 196, 60, 14, '#2f7a3a', 2, 1.2) +
    '<path d="M176 183 h6 M186 183 h6 M196 183 h6 M206 183 h6 M216 183 h6 M176 203 h6 M186 203 h6 M196 203 h6 M206 203 h6 M216 203 h6" stroke="#111" stroke-width="5"/>' +
    /* képernyő, hangszóró, nyomtató */
    R(284, 58, 92, 62, '#2b3340', 5) + R(290, 64, 80, 50, K.grad('l', ['#7fd0ff', '#3b7fc4']), 2, 1) + '<path d="M296 104 L316 84 L330 98 L344 80 L364 104 Z" fill="#5ad17a" stroke="' + INK + '" stroke-width="1"/>' + C(352, 76, 5, '#ffd23f', 1) +
    '<path d="M322 120 L338 120 L342 132 L318 132 Z" fill="#9aa7b6" stroke="' + INK + '" stroke-width="1.4"/>' +
    R(288, 154, 30, 46, K.body('#3a3f48'), 4) + C(303, 168, 7, '#6a7380') + C(303, 188, 9, '#6a7380') +
    '<path d="M324 166 q6 10 0 20 M330 160 q10 16 0 32" fill="none" stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round"/>' +
    R(296, 222, 76, 30, K.body('#d4dbe4'), 4) + R(306, 208, 56, 16, '#fffdf5', 1, 1.2) + R(308, 248, 52, 22, '#fffdf5', 1, 1.2) + '<path d="M314 256 h36 M314 262 h28" stroke="#6a7380" stroke-width="1.2"/>' +
    arr(130, 160, 156, 160, '#1f5f9e', 3) + arr(244, 160, 268, 160, '#2f7a3a', 3) +
    L(34, 84, 18, 124, 'mikrofon', 'start') + L(95, 76, 100, 54, 'kamera', 'middle') +
    L(88, 150, 52, 150, 'egér', 'end') + L(70, 232, 70, 268, 'billentyűzet', 'middle') +
    L(200, 112, 200, 70, 'processzor\n(a „gondolkodó”)', 'middle') + L(230, 203, 200, 262, 'memória', 'middle') +
    L(370, 89, 378, 140, 'képernyő', 'end') + L(303, 188, 344, 188, 'hang-\nszóró', 'start') + L(352, 262, 384, 286, 'nyomtató', 'end'),
    'A számítógép három része: bemenet (mikrofon, kamera, egér, billentyűzet), feldolgozás (processzor, memória), kimenet (képernyő, hangszóró, nyomtató)');

  /* ---------- 2. A gépház belseje ---------- */
  var ramS = '';
  for (i = 0; i < 4; i++) ramS += R(236 + i * 9, 54, 6, 84, i % 2 ? '#2f6b8a' : '#3a7fa4', 1, 1) + '<path d="M237 ' + (70) + ' h4 M237 90 h4 M237 110 h4" stroke="#111" stroke-width="3" transform="translate(' + (i * 9) + ' 0)"/>';
  var fanB = function (x, y, r) {
    var b = '', a;
    for (a = 0; a < 5; a++) b += '<path d="M' + x + ' ' + y + ' q' + f1(r * 0.9 * Math.cos(a * 1.2566)) + ' ' + f1(r * 0.9 * Math.sin(a * 1.2566)) + ' ' + f1(r * 0.85 * Math.cos(a * 1.2566 + 0.7)) + ' ' + f1(r * 0.85 * Math.sin(a * 1.2566 + 0.7)) + '" fill="none" stroke="#5a6472" stroke-width="' + f1(r / 4) + '" stroke-linecap="round"/>';
    return C(x, y, r, '#c9d1db', 1.4) + b + C(x, y, r * 0.28, '#3a3f48', 1);
  };
  var p2 = K.svg(paper('#eef1f5') + '<g transform="translate(-20 0)">' +
    K.shadow(205, 284, 110, 6) +
    R(110, 20, 190, 262, K.body('#3c434e', { k: 0.18 }), 8, 2) +
    R(122, 32, 166, 238, '#22272f', 4, 1) +
    /* alaplap */
    R(132, 40, 146, 160, K.body('#2f7a4a', { k: 0.2 }), 3, 1.4) +
    '<path d="M140 60 H170 M140 70 H160 L168 78 M200 150 H230 L236 156 H270 M140 180 H190 M240 46 V52 M150 120 H182" stroke="#e0c050" stroke-width="1.2" opacity=".7" fill="none"/>' +
    /* processzorhűtő */
    R(150, 62, 70, 70, K.body('#aab3bf'), 4) + fanB(185, 97, 28) +
    ramS +
    /* videokártya */
    R(136, 150, 140, 34, K.body('#4a4f58'), 4) + fanB(172, 167, 13) + fanB(236, 167, 13) + R(136, 184, 140, 5, '#c9a23a', 1, 1) +
    /* tápegység és SSD */
    R(122, 218, 86, 48, K.body('#2b2f36'), 3) + '<path d="M132 230 h30 M132 238 h30 M132 246 h30 M132 254 h30" stroke="#6a7380" stroke-width="2"/>' +
    '<path d="M208 228 C222 228 228 214 236 204" fill="none" stroke="#e0402a" stroke-width="3"/><path d="M208 236 C230 236 250 214 262 192" fill="none" stroke="#ffd23f" stroke-width="3"/>' +
    R(232, 226, 46, 30, K.body('#cfd6df'), 3) + T(255, 245, 'SSD', { s: 10, w: 700 }) +
    L(185, 97, 96, 70, 'processzor\na hűtő alatt', 'end') +
    L(240, 96, 316, 52, 'memória (RAM):\nrövid távú\nemlékezet', 'start') +
    L(236, 167, 316, 130, 'videokártya:\nképet rajzol', 'start') +
    L(150, 192, 96, 146, 'alaplap:\nmindent\nösszeköt', 'end') +
    L(255, 256, 316, 232, 'háttértár:\nőrzi a\nfájlokat', 'start') +
    L(150, 260, 96, 246, 'tápegység:\náramot ad', 'end') +
    L(222, 214, 316, 186, 'kábelek', 'start') +
    L(200, 76, 316, 18, 'ventilátor: hűt', 'start') + '</g>',
    'A számítógép gépháza belülről: alaplap, processzor hűtővel, memória, videokártya, háttértár (SSD), tápegység és kábelek');

  /* ---------- 3. Program = lépések sorozata ---------- */
  function box(x, y, w, h, t, c) { return R(x, y, w, h, c || '#fffdf5', 8, 1.6) + T(x + w / 2, y + h / 2 + 4, t, { s: 12, w: 600 }); }
  var p3 = K.svg(paper('#f6f2ea') +
    '<ellipse cx="110" cy="34" rx="54" ry="18" fill="#cfe8d4" stroke="' + INK + '" stroke-width="1.6"/>' + T(110, 39, 'Indulás', { w: 700 }) +
    arr(110, 52, 110, 76) +
    box(40, 78, 140, 32, 'Kinézek az ablakon.', '#e6eef8') +
    arr(110, 110, 110, 128) +
    P('M110 128 L176 164 L110 200 L44 164 Z', '#fff2bf', 1.8) + T(110, 160, 'Esik', { w: 700 }) + T(110, 176, 'az eső?', { w: 700 }) +
    arr(44, 164, 30, 164) + '<path d="M30 164 V214" stroke="' + INK + '" stroke-width="2"/>' + arr(30, 214, 30, 226) + T(36, 156, 'igen', { s: 11, a: 'end' }) +
    arr(176, 164, 196, 164) + '<path d="M196 164 V214" stroke="' + INK + '" stroke-width="2"/>' + arr(196, 214, 196, 226) + T(186, 156, 'nem', { s: 11, a: 'start' }) +
    box(4, 228, 90, 34, 'Esernyő!', '#dbe9f7') + box(150, 228, 96, 34, 'Napsapka!', '#fde6c8') +
    /* jobb oldal: a processzor */
    R(268, 70, 112, 150, '#22272f', 10, 1.8) + chip(294, 100, 60, 48, 'CPU') +
    T(324, 178, 'milliárdnyi', { s: 12, c: '#ffffff', w: 700 }) + T(324, 194, 'lépés', { s: 12, c: '#ffffff', w: 700 }) + T(324, 210, 'másodpercenként', { s: 11, c: '#ffffff' }) +
    L(160, 172, 206, 204, 'kérdés:\nelágazás', 'start') +
    L(180, 94, 240, 46, 'egy lépés\n(utasítás)', 'start') +
    L(160, 30, 234, 20, 'kezdet', 'start') +
    L(324, 220, 324, 262, 'processzor: követi\na program lépéseit', 'middle'),
    'Folyamatábra: Indulás, Kinézek az ablakon, Esik az eső? Igen: esernyő, nem: napsapka. Mellette egy processzor, amely milliárdnyi lépést tesz másodpercenként');

  /* ---------- 4. Bináris számok lámpákkal ---------- */
  var vals = [16, 8, 4, 2, 1], on = [0, 1, 1, 0, 1], lamps = '';
  vals.forEach(function (v, k) {
    var x = 22 + k * 74, lit = on[k];
    lamps += R(x, 70, 62, 132, lit ? '#fff8d8' : '#e3e6ea', 8, 1.6) +
      (lit ? '<circle cx="' + (x + 31) + '" cy="104" r="24" fill="#ffe680" opacity=".6"/>' : '') +
      P('M' + (x + 19) + ' 104 C' + (x + 19) + ' 88 ' + (x + 43) + ' 88 ' + (x + 43) + ' 104 C' + (x + 43) + ' 112 ' + (x + 37) + ' 116 ' + (x + 37) + ' 124 L' + (x + 25) + ' 124 C' + (x + 25) + ' 116 ' + (x + 19) + ' 112 ' + (x + 19) + ' 104 Z', lit ? K.ball('#ffd23f', { k: 0.5 }) : '#b9bec6', 1.5) +
      R(x + 25, 124, 12, 10, '#8a8f98', 1, 1.2) +
      (lit ? '<path d="M' + (x + 10) + ' 84 l-6 -6 M' + (x + 52) + ' 84 l6 -6 M' + (x + 31) + ' 78 v-8" stroke="#e0a020" stroke-width="2" stroke-linecap="round"/>' : '') +
      T(x + 31, 160, String(v), { s: 22, w: 700, c: lit ? '#a8401f' : '#8a8f98' }) +
      T(x + 31, 190, lit ? 'BE' : 'KI', { s: 12, w: 700, c: lit ? '#2f7a3a' : '#6a7380' }) +
      R(x + 13, 216, 36, 36, lit ? '#1f3a63' : '#ffffff', 6, 1.6) + T(x + 31, 242, String(lit), { s: 22, w: 700, c: lit ? '#ffffff' : '#1d1d1d' });
  });
  var p4 = K.svg(paper('#f3f6f9') +
    T(200, 28, 'Melyik szám ez? Add össze az égő lámpák számait!', { s: 13, w: 700 }) +
    lamps +
    T(200, 284, '8 + 4 + 1 = 13   →   kettes számrendszerben: 01101', { s: 14, w: 700, c: '#1f3a63' }) +
    L(122, 82, 150, 52, 'ég a lámpa = 1', 'start') +
    L(42, 120, 18, 50, 'nem ég = 0', 'start'),
    'Öt lámpa 16, 8, 4, 2 és 1 értékkel; a 8-as, a 4-es és az 1-es ég, ez együtt 13, kettes számrendszerben 01101');

  /* ---------- 5. Képpontok: egy szív nullákból és egyesekből ---------- */
  var heart = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000'], px = '';
  heart.forEach(function (row, r) {
    row.split('').forEach(function (b, c) { px += '<rect x="' + (30 + c * 22) + '" y="' + (50 + r * 22) + '" width="22" height="22" fill="' + (b === '1' ? '#e0402a' : '#ffffff') + '" stroke="#9aa3ad" stroke-width="1"/>'; });
  });
  var rowsTxt = '';
  heart.forEach(function (row, r) { rowsTxt += T(300, 66 + r * 22, row.split('').join(' '), { s: 14, w: r === 0 ? 700 : 400, c: r === 0 ? '#a8401f' : '#1d1d1d' }); });
  var p5 = K.svg(paper('#f7f3ec') +
    '<rect x="29" y="49" width="178" height="178" fill="none" stroke="' + INK + '" stroke-width="2"/>' + px +
    '<rect x="226" y="50" width="148" height="176" rx="6" fill="#fffdf5" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<rect x="227" y="51" width="146" height="21" fill="#ffd9cc"/>' + rowsTxt +
    arr(208, 61, 228, 61, '#a8401f', 2) +
    T(118, 34, 'kép', { w: 700 }) + T(300, 34, 'amit a gép tárol', { w: 700 }) +
    L(63, 63, 60, 260, 'egy képpont\n(pixel)', 'middle') +
    L(162, 138, 180, 260, 'piros = 1\nfehér = 0', 'middle') +
    L(300, 214, 300, 262, 'nyolc sor,\nsoronként nyolc jel', 'middle'),
    'Egy 8×8 képpontos szív: a piros kockák egyesek, a fehérek nullák; mellette a nyolc sor nullákból és egyesekből álló kódja');

  /* ---------- 6. ENIAC (idővonalhoz) ---------- */
  var tubes = '';
  for (i = 0; i < 3; i++) for (j = 0; j < 7; j++) tubes += '<rect x="' + (34 + i * 104 + j * 12) + '" y="76" width="7" height="16" rx="3" fill="' + K.grad('l', ['#fff3c0', '#f0a040']) + '" stroke="' + INK + '" stroke-width=".8"/>';
  var dials = '';
  for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) dials += C(42 + i * 104 + j * 18, 120, 6, '#f4f6f9', 1) + '<line x1="' + (42 + i * 104 + j * 18) + '" y1="120" x2="' + (44 + i * 104 + j * 18) + '" y2="115" stroke="' + INK + '" stroke-width="1"/>';
  var p6 = K.svg(paper('#f1ede4') +
    '<rect y="230" width="400" height="70" fill="#c9b49a"/><line x1="0" y1="230" x2="400" y2="230" stroke="' + INK + '" stroke-width="1.4"/>' +
    R(24, 56, 96, 174, K.body('#4a4f58', { k: 0.15 }), 2) + R(128, 56, 96, 174, K.body('#4a4f58', { k: 0.15 }), 2) + R(232, 56, 96, 174, K.body('#4a4f58', { k: 0.15 }), 2) +
    tubes + dials +
    '<path d="M40 150 C60 190 90 150 110 190 M144 146 C170 200 190 150 214 196 M246 150 C270 186 300 160 318 196" fill="none" stroke="#ffd23f" stroke-width="2.4"/>' +
    '<path d="M40 150 C60 190 90 150 110 190 M144 146 C170 200 190 150 214 196 M246 150 C270 186 300 160 318 196" fill="none" stroke="#e0402a" stroke-width="2.4" stroke-dasharray="6 10"/>' +
    K.human(362, 232, 92, { c: '#6a4a8a', p: '#3a2a4a', hair: '#3a2a20' }) +
    L(64, 84, 64, 34, 'elektroncsövek', 'middle') + L(60, 120, 150, 30, 'kapcsolók,\ntárcsák', 'start') +
    L(214, 196, 250, 260, 'dugaszos kábelek:\nígy „programozták”', 'middle') + L(362, 180, 380, 120, 'kezelő', 'end'),
    'Az ENIAC szobányi szekrényei elektroncsövekkel, kapcsolókkal, kábelekkel és egy kezelővel');

  /* ---------- 7. Egy robot részei ---------- */
  var p7 = K.svg(paper('#eef3f8') + traces('#9ab8d6', 0.25) +
    K.shadow(200, 272, 80, 7) +
    /* lánctalp */
    R(128, 238, 144, 32, K.body('#3a3f48'), 16, 1.8) + C(146, 254, 11, '#7d8a9a') + C(176, 254, 9, '#7d8a9a') + C(200, 254, 9, '#7d8a9a') + C(224, 254, 9, '#7d8a9a') + C(254, 254, 11, '#7d8a9a') +
    R(176, 222, 48, 18, '#7d8a9a', 3) +
    /* törzs */
    R(150, 124, 100, 100, K.body('#e3e9f0', { k: 0.25 }), 12, 2) +
    R(166, 138, 40, 30, '#1f3550', 4, 1.2) + chip(212, 140, 28, 24, '') +
    R(164, 180, 72, 30, K.body('#5ad17a'), 4, 1.4) + '<path d="M236 188 h5 v14 h-5" fill="#5ad17a" stroke="' + INK + '" stroke-width="1.2"/><path d="M172 186 h14 v18 h-14 Z M190 186 h14 v18 h-14 Z M208 186 h14 v18 h-14 Z" fill="#2f9a4a" opacity=".8"/>' +
    /* karok */
    C(146, 142, 8, K.ball('#ffd23f'), 1.4) + P('M140 148 L104 184 L112 192 L148 156 Z', K.body('#9aa7b6'), 1.5) + C(106, 188, 7, K.ball('#ffd23f'), 1.4) +
    P('M102 194 L86 214 L94 218 L106 200 Z', K.body('#9aa7b6'), 1.4) + '<path d="M90 214 L76 222 L78 234 M96 218 L94 232 L86 240" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M90 214 L76 222 L78 234 M96 218 L94 232 L86 240" fill="none" stroke="#9aa7b6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    C(254, 142, 8, K.ball('#ffd23f'), 1.4) + P('M260 148 L296 120 L302 128 L266 156 Z', K.body('#9aa7b6'), 1.5) + C(300, 122, 7, K.ball('#ffd23f'), 1.4) +
    /* fej */
    R(186, 108, 28, 16, '#9aa7b6', 2) +
    robotHead(200, 78, 1.05) +
    '<path d="M224 46 q10 -8 20 0 M220 40 q14 -14 28 0" fill="none" stroke="#3b7fc4" stroke-width="2" stroke-linecap="round"/>' +
    L(187, 75, 110, 50, 'kamera-szem:\nlát', 'end') +
    L(232, 78, 300, 72, 'mikrofon: hall', 'start') +
    L(240, 42, 300, 28, 'antenna:\nwifi-jel', 'start') +
    L(226, 152, 300, 168, 'vezérlő:\naz „agya”', 'start') +
    L(200, 196, 300, 212, 'akkumulátor:\nerőt ad', 'start') +
    L(146, 142, 96, 120, 'motor az\nízületben', 'end') +
    L(78, 232, 40, 250, 'megfogó', 'middle') +
    L(146, 262, 110, 282, 'lánctalp: halad', 'end'),
    'Egy robot részei: kamera, mikrofon, antenna, vezérlő számítógép, akkumulátor, motoros ízületek, megfogó és lánctalp');

  /* ---------- 8. Szenzorok: robotporszívó és denevér ---------- */
  function waves(x, y, dir, c, n) { var h = '', k; for (k = 1; k <= (n || 3); k++) h += '<path d="M' + (x + dir * k * 12) + ' ' + (y - k * 9) + ' q' + (dir * 7) + ' ' + (k * 9) + ' 0 ' + (k * 18) + '" fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round"/>'; return h; }
  var p8 = K.svg(paper('#f4f0f7') +
    '<rect y="226" width="400" height="74" fill="' + K.pat('wood', '#8a6a46', { op: 0.35 }) + '"/><rect y="226" width="400" height="74" fill="#d8b98e" opacity=".5"/><line x1="0" y1="226" x2="400" y2="226" stroke="' + INK + '" stroke-width="1.5"/>' +
    /* fal és kanapé lába */
    R(330, 120, 70, 106, K.body('#c46a5a', { k: 0.2 }), 8) + R(340, 210, 12, 16, '#6a4a2a', 1, 1.2) + R(384, 210, 12, 16, '#6a4a2a', 1, 1.2) +
    /* porszívó */
    K.shadow(160, 228, 64, 5) +
    P('M96 222 C96 196 124 186 160 186 C196 186 224 196 224 222 Z', K.body('#3a3f48', { k: 0.3 }), 1.8) +
    R(98, 216, 124, 8, '#7d8a9a', 3, 1.2) + C(160, 196, 8, '#7fe3ff', 1.2) +
    R(214, 200, 14, 14, '#ffd23f', 3, 1.2) +
    '<path d="M90 226 l10 -6 M92 230 l10 -4" stroke="' + INK + '" stroke-width="1.4"/>' +
    waves(232, 206, 1, '#3b7fc4', 3) + waves(322, 206, -1, '#e0402a', 2) +
    '<path d="M150 230 L150 246 M170 230 L170 246" stroke="#e08020" stroke-width="2" stroke-dasharray="3 2"/>' +
    /* denevér */
    P('M60 70 C48 56 30 60 18 52 C24 66 22 78 30 86 C40 80 52 82 60 88 C68 82 80 80 90 86 C98 78 96 66 102 52 C90 60 72 56 60 70 Z', K.body('#5a4a5a'), 1.6) +
    '<path d="M53 66 L52 54 L58 62 Z M67 66 L68 54 L62 62 Z" fill="#5a4a5a" stroke="' + INK + '" stroke-width="1.2" stroke-linejoin="round"/>' + '<ellipse cx="60" cy="70" rx="9" ry="8" fill="#6a5a6a" stroke="' + INK + '" stroke-width="1.3"/><circle cx="57" cy="68" r="1.5" fill="#fff"/><circle cx="63" cy="68" r="1.5" fill="#fff"/>' +
    waves(104, 70, 1, '#3b7fc4', 4) + '<rect x="176" y="40" width="20" height="60" fill="' + K.pat('bricks', '#8a6a4a', { op: 0.6 }) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    T(220, 40, 'A denevér is így „lát”', { s: 12, a: 'start', w: 700 }) + T(220, 58, 'a sötétben!', { s: 12, a: 'start', w: 700 }) +
    L(260, 206, 260, 150, 'kimegy a hang', 'middle') +
    L(306, 210, 306, 104, 'visszaverődik', 'middle') +
    L(221, 207, 230, 270, 'lökhárító:\nérintést érez', 'middle') +
    L(160, 196, 160, 142, 'kamera', 'middle') +
    L(150, 244, 80, 270, 'lépcsőérzékelő:\nnem esik le', 'middle') +
    L(96, 226, 30, 212, 'kefe', 'end'),
    'Robotporszívó: hangot küld, a hang visszaverődik a kanapéról. Lökhárító, kamera, lépcsőérzékelő, kefe. Felül egy denevér ugyanígy tájékozódik');

  /* ---------- 9. Ipari robotkar ---------- */
  var spark = '';
  [[0, -1], [0.8, -0.6], [1, 0.1], [0.6, 0.8], [-0.4, -0.9], [-0.9, -0.3]].forEach(function (d) { spark += '<line x1="' + (298 + d[0] * 6) + '" y1="' + (176 + d[1] * 6) + '" x2="' + (298 + d[0] * 20) + '" y2="' + (176 + d[1] * 20) + '" stroke="#ffb020" stroke-width="2" stroke-linecap="round"/>'; });
  var p9 = K.svg(paper('#eef0f3') +
    '<rect y="250" width="400" height="50" fill="' + K.grad('l', ['#a8b0ba', '#8a929c']) + '"/><line x1="0" y1="250" x2="400" y2="250" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M0 262 H400" stroke="#ffd23f" stroke-width="4" stroke-dasharray="16 12"/>' +
    /* autókaroszéria */
    P('M240 236 L250 198 C258 184 278 176 300 176 L340 176 C356 176 368 186 376 200 L394 204 L396 236 Z', K.body('#d9534f', { k: 0.25 }), 1.8) +
    '<path d="M262 198 C268 188 280 184 296 184 L308 184 L308 200 Z M316 184 L338 184 C348 184 356 190 362 200 L316 200 Z" fill="#cfe8f7" stroke="' + INK + '" stroke-width="1.2"/>' +
    C(266, 238, 14, '#2b2f36') + C(366, 238, 14, '#2b2f36') + C(266, 238, 6, '#c9d1db', 1) + C(366, 238, 6, '#c9d1db', 1) +
    /* robotkar */
    R(54, 226, 76, 24, K.body('#ff9a1a'), 4) + P('M66 226 L76 196 L108 196 L118 226 Z', K.body('#ff9a1a'), 1.6) +
    C(92, 192, 16, K.ball('#3a3f48'), 1.6) +
    P('M84 184 L150 70 L170 82 L104 198 Z', K.body('#ff9a1a', { k: 0.22 }), 1.8) +
    C(160, 76, 14, K.ball('#3a3f48'), 1.6) +
    P('M156 64 L268 128 L258 146 L146 84 Z', K.body('#ff9a1a', { k: 0.22 }), 1.8) +
    C(264, 138, 10, K.ball('#3a3f48'), 1.4) +
    P('M268 142 L294 170 L286 176 L262 150 Z', K.body('#9aa7b6'), 1.4) + C(298, 176, 4, '#ffffff', 1) +
    '<circle cx="298" cy="176" r="10" fill="#fff6b0" opacity=".6"/>' + spark +
    L(84, 186, 10, 150, 'váll-ízület', 'start') +
    L(160, 76, 110, 30, 'könyök-ízület', 'end') +
    L(264, 138, 290, 92, 'csukló', 'start') +
    L(282, 162, 236, 196, 'hegesztőfej', 'end') +
    L(310, 168, 330, 120, 'szikrák', 'start') +
    L(84, 238, 64, 284, 'talapzat (forog)', 'middle') +
    L(350, 214, 330, 284, 'autókaroszéria', 'middle'),
    'Narancssárga ipari robotkar váll-, könyök- és csuklóízülettel; a hegesztőfeje szikrázva hegeszt egy autókaroszériát');

  /* ---------- 10. Marsjáró ---------- */
  var p10 = K.svg(K.sky('#e9b58e', '#f6dcc4') +
    '<path d="M0 170 C60 150 110 164 160 150 C210 140 260 160 320 146 C350 140 380 150 400 146 L400 300 L0 300 Z" fill="#c9764a" opacity=".55"/>' +
    K.ground(222, { c: '#c46a3e', pat: 'sand' }) +
    '<circle cx="350" cy="40" r="10" fill="#fff3dc" stroke="#c9861a" stroke-width="1"/>' +
    K.shadow(178, 266, 110, 7, 0.2) +
    /* futómű */
    '<path d="M86 250 L120 214 L160 214 L196 250 M196 250 L230 214 L268 250" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M86 250 L120 214 L160 214 L196 250 M196 250 L230 214 L268 250" fill="none" stroke="#c9d1db" stroke-width="2.5" stroke-linejoin="round"/>' +
    [86, 140, 196, 268].map(function (x) { return C(x, 252, 16, K.ball('#5a5f68', { k: 0.3 }), 1.6) + C(x, 252, 6, '#c9d1db', 1) + '<path d="M' + (x - 14) + ' 246 h28 M' + (x - 14) + ' 258 h28" stroke="#3a3f48" stroke-width="1.5"/>'; }).join('') +
    /* törzs */
    R(96, 170, 164, 48, K.body('#e8e8e2', { k: 0.2 }), 4, 1.8) + R(96, 170, 164, 10, '#c9a23a', 2, 1.2) +
    /* nukleáris áramforrás hátul */
    P('M260 176 L292 166 L300 196 L268 206 Z', K.body('#5a5f68'), 1.5) + '<path d="M270 172 l6 28 M280 170 l6 28 M290 168 l6 28" stroke="#9aa3ad" stroke-width="1.4"/>' +
    /* árboc és kamerafej */
    R(126, 96, 8, 74, K.body('#c9d1db'), 1, 1.4) + R(108, 76, 46, 24, K.body('#e8e8e2'), 4, 1.6) + C(120, 88, 6, '#1f3550', 1.2) + C(140, 88, 6, '#1f3550', 1.2) +
    /* antennatányér */
    '<path d="M210 170 L214 150" stroke="' + INK + '" stroke-width="2.5"/>' + P('M190 150 Q214 168 238 146 Z', K.body('#e8e8e2'), 1.5) +
    /* robotkar fúróval */
    P('M96 200 L62 186 L58 194 L92 208 Z', K.body('#c9d1db'), 1.4) + C(60, 190, 5, '#5a5f68', 1.2) + P('M56 194 L48 226 L58 228 L64 196 Z', K.body('#c9d1db'), 1.4) + R(44, 226, 18, 12, '#5a5f68', 2, 1.2) + '<path d="M53 238 v10" stroke="' + INK + '" stroke-width="2.5"/>' +
    /* helikopter */
    K.shadow(338, 238, 18, 3, 0.2) + '<path d="M326 236 L332 222 M350 236 L344 222" stroke="' + INK + '" stroke-width="1.6"/>' + R(328, 210, 20, 14, K.body('#c9d1db'), 3, 1.4) +
    '<path d="M338 210 V194" stroke="' + INK + '" stroke-width="2"/><path d="M310 196 H366 M314 202 H362" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
    L(120, 88, 20, 52, 'kamerák:\na szemei', 'start') +
    L(214, 152, 240, 110, 'antenna:\nüzen a Földre', 'start') +
    L(286, 190, 300, 282, 'áramforrás', 'start') +
    L(53, 244, 24, 282, 'fúró a karon', 'start') +
    L(176, 200, 180, 146, 'műszerek', 'middle') +
    L(196, 252, 212, 290, '6 kerék', 'start') +
    L(338, 196, 330, 150, 'kis helikopter', 'middle'),
    'Marsjáró robot hat kerékkel, kameraárboccal, antennával, áramforrással és fúrós robotkarral, mellette egy kis helikopter a vörös talajon');

  /* ---------- 11. Robotok otthon ---------- */
  var p11 = K.svg(K.sky('#cfe8fb', '#eef7fd') +
    K.ground(236, { c: '#8fc46a', pat: 'grass' }) +
    /* ház */
    P('M60 236 L60 120 L170 50 L280 120 L280 236 Z', '#fff3df', 1.8) + P('M44 128 L170 40 L296 128 L284 136 L170 56 L56 136 Z', K.body('#c0503a'), 1.6) +
    '<line x1="60" y1="170" x2="280" y2="170" stroke="' + INK + '" stroke-width="1.6"/><line x1="170" y1="170" x2="170" y2="236" stroke="' + INK + '" stroke-width="1.4"/>' +
    R(70, 228, 94, 8, '#c9a07a', 0, 1) + R(176, 228, 98, 8, '#c9a07a', 0, 1) +
    /* okoshangszóró a polcon */
    R(84, 144, 60, 6, '#8a6a46', 1, 1.2) + R(104, 120, 22, 24, K.body('#3a3f48'), 8, 1.4) + '<ellipse cx="115" cy="122" rx="9" ry="2.5" fill="#7fe3ff"/>' +
    /* robotporszívó */
    P('M82 228 C82 216 96 212 112 212 C128 212 142 216 142 228 Z', K.body('#3a3f48'), 1.6) + C(112, 218, 3, '#7fe3ff', 1) +
    /* mosogatógép-szerű konyhai robot? helyette okostermosztát */
    R(226, 100, 22, 30, '#fffdf5', 4, 1.4) + C(237, 112, 7, '#f0a040', 1.2) +
    /* robotkutya-játék */
    R(196, 200, 44, 20, K.body('#cfd8e3'), 6, 1.5) + R(232, 188, 20, 16, K.body('#cfd8e3'), 4, 1.4) + C(244, 195, 2.4, '#1f3550', 0.8) +
    '<path d="M202 220 v10 M214 220 v10 M224 220 v10 M234 220 v10" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/><path d="M196 204 l-8 -8" stroke="' + INK + '" stroke-width="2"/>' +
    /* fűnyíró robot */
    K.shadow(340, 264, 30, 4) + P('M310 262 C312 244 326 238 340 238 C354 238 368 244 370 262 Z', K.body('#2f8a4a'), 1.6) + C(318, 264, 6, '#3a3f48', 1.2) + C(362, 264, 6, '#3a3f48', 1.2) +
    '<path d="M300 280 L400 280" stroke="#d9534f" stroke-width="2" stroke-dasharray="6 4"/>' +
    /* drón */
    '<path d="M318 60 H366 M342 60 V70" stroke="' + INK + '" stroke-width="2"/>' + R(330, 66, 24, 12, K.body('#3a3f48'), 3, 1.4) + '<ellipse cx="318" cy="56" rx="14" ry="3" fill="#c9d1db" stroke="' + INK + '" stroke-width="1.2"/><ellipse cx="366" cy="56" rx="14" ry="3" fill="#c9d1db" stroke="' + INK + '" stroke-width="1.2"/>' +
    L(110, 122, 40, 60, 'okos-\nhangszóró', 'middle') +
    L(98, 220, 60, 262, 'robot-\nporszívó', 'middle') +
    L(244, 112, 296, 150, 'okos-\ntermosztát', 'start') +
    L(220, 206, 196, 262, 'robotjáték', 'middle') +
    L(340, 244, 340, 202, 'fűnyíró robot', 'middle') +
    L(350, 282, 390, 296, 'határvezeték', 'end') +
    L(354, 72, 372, 104, 'drón', 'middle'),
    'Egy ház és kert okos gépekkel: okoshangszóró, robotporszívó, okostermosztát, robotjáték, fűnyíró robot határvezetékkel és drón');

  /* ---------- 12. Hogyan tanul a gép? ---------- */
  function cat(x, y, s) {
    return P('M' + (x - 14 * s) + ' ' + (y - 8 * s) + ' L' + (x - 12 * s) + ' ' + (y - 24 * s) + ' L' + (x - 3 * s) + ' ' + (y - 14 * s) + ' L' + (x + 3 * s) + ' ' + (y - 14 * s) + ' L' + (x + 12 * s) + ' ' + (y - 24 * s) + ' L' + (x + 14 * s) + ' ' + (y - 8 * s) + ' C' + (x + 16 * s) + ' ' + (y + 8 * s) + ' ' + (x - 16 * s) + ' ' + (y + 8 * s) + ' ' + (x - 14 * s) + ' ' + (y - 8 * s) + ' Z', K.body('#f0a040'), 1.3) +
      '<circle cx="' + (x - 5 * s) + '" cy="' + (y - 6 * s) + '" r="' + (1.8 * s) + '" fill="' + INK + '"/><circle cx="' + (x + 5 * s) + '" cy="' + (y - 6 * s) + '" r="' + (1.8 * s) + '" fill="' + INK + '"/><path d="M' + (x - 10 * s) + ' ' + (y - 1 * s) + ' h-8 M' + (x + 10 * s) + ' ' + (y - 1 * s) + ' h8" stroke="' + INK + '" stroke-width="1"/>';
  }
  function dog(x, y, s) {
    return '<ellipse cx="' + x + '" cy="' + (y - 6 * s) + '" rx="' + (13 * s) + '" ry="' + (14 * s) + '" fill="' + K.body('#c9a07a') + '" stroke="' + INK + '" stroke-width="1.3"/>' +
      P('M' + (x - 12 * s) + ' ' + (y - 16 * s) + ' C' + (x - 22 * s) + ' ' + (y - 14 * s) + ' ' + (x - 22 * s) + ' ' + (y) + ' ' + (x - 15 * s) + ' ' + (y + 2 * s) + ' Z', '#7a5233', 1.2) +
      P('M' + (x + 12 * s) + ' ' + (y - 16 * s) + ' C' + (x + 22 * s) + ' ' + (y - 14 * s) + ' ' + (x + 22 * s) + ' ' + (y) + ' ' + (x + 15 * s) + ' ' + (y + 2 * s) + ' Z', '#7a5233', 1.2) +
      '<circle cx="' + (x - 5 * s) + '" cy="' + (y - 9 * s) + '" r="' + (1.8 * s) + '" fill="' + INK + '"/><circle cx="' + (x + 5 * s) + '" cy="' + (y - 9 * s) + '" r="' + (1.8 * s) + '" fill="' + INK + '"/><ellipse cx="' + x + '" cy="' + (y - 1 * s) + '" rx="' + (4 * s) + '" ry="' + (3 * s) + '" fill="' + INK + '"/>';
  }
  function card(x, y, inner) { return R(x - 22, y - 30, 44, 44, '#fffdf5', 4, 1.3) + inner; }
  var p12 = K.svg(paper('#f3f1f8') +
    card(40, 70, cat(40, 70, 0.9)) + card(92, 70, dog(92, 70, 0.9)) + card(40, 124, dog(40, 124, 0.9)) + card(92, 124, cat(92, 124, 0.9)) + card(40, 178, cat(40, 178, 0.9)) + card(92, 178, dog(92, 178, 0.9)) +
    T(32, 212, 'macska', { s: 9.5, c: '#a8401f' }) + T(98, 212, 'kutya', { s: 9.5, c: '#7a5233' }) +
    arr(124, 124, 162, 124, INK, 3) +
    R(166, 74, 100, 100, K.body('#4a5566', { k: 0.2 }), 12, 1.8) +
    '<path d="M186 104 C186 92 204 88 212 96 C220 86 240 92 238 106 C250 110 248 128 236 130 C238 144 220 150 212 142 C202 152 184 146 186 132 C174 128 174 108 186 104 Z" fill="#f4b6c8" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M212 96 V142 M196 112 C204 116 206 124 200 132 M228 110 C220 116 220 124 226 132" fill="none" stroke="#b0607a" stroke-width="1.4"/>' +
    chip(196, 154, 40, 12, '') +
    arr(270, 124, 300, 124, INK, 3) +
    card(342, 124, cat(342, 124, 1.0)) + T(342, 166, '„Ez macska!”', { s: 13, w: 700, c: '#2f7a3a' }) +
    '<circle cx="366" cy="94" r="10" fill="#5ad17a" stroke="' + INK + '" stroke-width="1.2"/><path d="M360 94 l4 4 l8 -8" fill="none" stroke="#ffffff" stroke-width="2.4"/>' +
    L(40, 40, 30, 22, 'sok-sok példa\nfelirattal', 'start') +
    L(216, 100, 230, 44, 'tanuló program:\nmintákat keres', 'start') +
    L(342, 140, 342, 236, 'új kép, amit még\nsosem látott', 'middle') +
    L(216, 166, 216, 236, 'számítógép', 'middle') +
    L(60, 178, 66, 262, 'ha rossz a példa,\nrossz lesz a válasz is', 'middle'),
    'Gépi tanulás: sok felcímkézett macskás és kutyás képből a program mintákat tanul, majd egy új képről megmondja, hogy macska');

  /* ---------- 13. Biztonságos internetezés ---------- */
  var p13 = K.svg(paper('#eef6f0') +
    K.shadow(160, 262, 110, 7) +
    P('M50 250 L270 250 L290 270 L30 270 Z', K.body('#b8c2cf'), 1.6) + R(64, 96, 192, 154, '#2b3340', 8, 1.6) + R(72, 104, 176, 138, '#f7fbff', 3, 1) +
    T(160, 128, 'Belépés', { s: 13, w: 700 }) +
    R(92, 140, 136, 22, '#ffffff', 4, 1.2) + T(100, 156, 'Felhasználó: Csillag42', { s: 9.5, a: 'start' }) +
    R(92, 170, 136, 22, '#ffffff', 4, 1.2) + T(100, 186, 'Jelszó: ● ● ● ● ● ● ● ●', { s: 8.5, a: 'start' }) +
    R(92, 200, 136, 8, '#e6e9ee', 4, 0.8) + '<rect x="92" y="200" width="118" height="8" rx="4" fill="#5ad17a"/>' + T(160, 226, 'erős jelszó', { s: 10, c: '#2f7a3a', w: 700 }) +
    /* pajzs lakattal */
    P('M300 22 L340 10 L380 22 L380 56 C380 86 358 104 340 112 C322 104 300 86 300 56 Z', K.body('#3b7fc4', { k: 0.25 }), 1.8) +
    '<path d="M330 54 V46 C330 32 350 32 350 46 V54" fill="none" stroke="' + INK + '" stroke-width="4"/>' + R(322, 52, 36, 28, K.body('#ffd23f'), 4, 1.6) + C(340, 64, 3.5, INK, 0.8) + '<path d="M340 66 v7" stroke="' + INK + '" stroke-width="2.2"/>' +
    /* gyerek és felnőtt */
    K.human(318, 262, 62, { c: '#f0a040', p: '#3d4a66', hair: '#7a4a22' }) + K.human(364, 262, 88, { c: '#5a8a6a', p: '#3a3f48', hair: '#3a2a20' }) +
    /* gyanús üzenet */
    R(20, 24, 150, 50, '#fff3d6', 8, 1.4) + T(95, 44, '„Nyertél! Kattints ide,', { s: 10.5 }) + T(95, 60, 'és add meg a címed!”', { s: 10.5 }) +
    '<path d="M24 28 L166 70 M166 28 L24 70" stroke="#d9442a" stroke-width="3" opacity=".75"/>' +
    L(94, 181, 56, 190, 'titkos,\nhosszú\njelszó', 'end') +
    L(94, 151, 56, 140, 'becenév', 'end') +
    L(166, 50, 186, 50, 'ne kattints rá!', 'start') +
    L(366, 180, 396, 140, 'kérdezd meg\na felnőttet!', 'end'),
    'Laptop belépő képernyővel, becenév és erős jelszó; áthúzott gyanús üzenet; kék pajzs lakattal; egy gyerek és egy felnőtt együtt');

  /* ---------- 14. Kempelen sakkozógépe (tudtad oldal) ---------- */
  var board = '';
  for (i = 0; i < 6; i++) for (j = 0; j < 3; j++) board += '<polygon points="' + [[0, 0], [1, 0], [1, 1], [0, 1]].map(function (q) { var u = i + q[0], v = j + q[1]; return f1(150 + u * 18 - v * 8) + ',' + f1(150 - 0 + v * 6); }).join(' ') + '" fill="' + ((i + j) % 2 ? '#3a2a20' : '#f4e6c8') + '" stroke="#3a2a20" stroke-width=".5"/>';
  var p14 = K.svg(paper('#f6efe2') +
    '<rect y="250" width="400" height="50" fill="#b48a6a"/><line x1="0" y1="250" x2="400" y2="250" stroke="' + INK + '" stroke-width="1.4"/>' +
    K.shadow(200, 254, 120, 6) +
    /* szekrény */
    P('M110 160 L270 160 L290 150 L130 150 Z', K.body('#a8743a'), 1.6) + board +
    R(110, 160, 160, 90, K.body('#8a5a2a', { k: 0.18 }), 2, 1.8) +
    '<path d="M163 160 V250 M216 160 V250" stroke="' + INK + '" stroke-width="1.2"/>' + C(156, 205, 3, '#ffd23f', 1) + C(170, 205, 3, '#ffd23f', 1) +
    /* rejtett ember a szekrényben (szaggatott) */
    '<path d="M186 238 C184 220 190 206 206 204 C222 204 232 214 234 232 M206 204 C200 196 202 186 210 184 C218 184 222 192 218 200" fill="none" stroke="#d9442a" stroke-width="2" stroke-dasharray="4 3"/>' +
    /* figura */
    P('M270 160 L272 104 C272 94 300 94 302 104 L304 160 Z', K.body('#2f6b8a'), 1.6) +
    '<ellipse cx="287" cy="84" rx="12" ry="13" fill="' + K.ball('#e0b080') + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    P('M273 78 C272 62 302 62 301 78 C296 72 278 72 273 78 Z', '#fffdf5', 1.4) + C(287, 66, 3, '#d9442a', 1) +
    P('M272 112 C252 120 236 132 222 146 L228 152 C244 140 258 130 276 124 Z', K.body('#2f6b8a'), 1.4) + C(222, 148, 5, K.ball('#e0b080'), 1.2) +
    '<path d="M218 140 L218 132 L224 132 L224 140 Z" fill="#fffdf5" stroke="' + INK + '" stroke-width="1"/>' +
    L(180, 154, 150, 110, 'sakktábla', 'end') +
    L(296, 84, 330, 48, 'figura', 'start') +
    L(208, 228, 250, 276, 'a titok: egy ember ült benne!', 'middle') +
    L(163, 214, 80, 214, 'ajtók: „üres\nbelül” – csak\nlátszólag', 'end'),
    'Kempelen Farkas sakkozógépe: szekrény sakktáblával és egy gépember figurával; benne szaggatott vonallal a rejtőző sakkozó');

  S.addFuzet({
    id: 'robotok-szamitogepek',
    order: 19,
    title: 'Robotok és számítógépek',
    icon: '🤖',
    color: '#2a4f7e',
    blurb: 'Mi van a gép belsejében, hogyan számol nullákkal és egyesekkel, és mit csinálnak a robotok a gyárban, otthon és a Marson?',
    cover: cover,
    links: [
      { href: '#/felfedezo/alaplap', label: '🖥️ Az alaplap – modell' },
      { href: '#/felfedezo/processzor', label: '🔲 A processzor – modell' },
      { href: '#/felfedezo/robotporszivo', label: '🤖 A robotporszívó – modell' },
      { href: '#/lecke/informatika/szamrendszerek', label: '0️⃣1️⃣ Számrendszerek – informatika lecke' },
      { href: '#/lecke/digitalis/jelszavak', label: '🔐 Jelszavak – lecke' },
      { href: '#/fuzetek/feltalalasok', label: '💡 Füzet: Feltalálások' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Mi az a számítógép?',
        text: [
          'A számítógép olyan gép, amely **adatokat fogad, feldolgoz és visszaad**. A billentyűzeten, az egéren, a mikrofonon és a kamerán keresztül jut be az adat – ez a **bemenet**.',
          'Bent a **processzor** dolgozik vele, és a **memóriában** jegyzi meg, amire épp szüksége van. Ez a **feldolgozás**.',
          'Az eredményt a képernyő, a hangszóró vagy a nyomtató mutatja meg – ez a **kimenet**. A telefon, a tablet és a játékkonzol is számítógép!'
        ],
        art: p1, caption: 'Bemenet → feldolgozás → kimenet: így működik minden számítógép.',
        tudtad: 'Egy autóban több tucat kis számítógép is dolgozhat: figyelik a motort, a fékeket és a légzsákokat.'
      },
      {
        type: 'abra', title: 'Mi van a gépházban?',
        art: p2, caption: 'Egy asztali számítógép belseje oldalról (az oldallapot levettük).',
        text: [
          'Minden alkatrész az **alaplapra** csatlakozik, ez köti össze őket. A **processzort** egy ventilátoros hűtő takarja, mert munka közben felmelegszik.',
          'A **memória** csak addig emlékszik, amíg a gép be van kapcsolva. A **háttértáron** viszont kikapcsolás után is megmaradnak a képek, a játékok és a dolgozatok.'
        ],
        extra: 'A RAM (véletlen elérésű memória) gyors, de áram nélkül elfelejti a tartalmát. Az SSD flash-memóriában, a régebbi merevlemez forgó mágneses lemezen tárolja az adatot.'
      },
      {
        type: 'kerdes', title: 'Hogyan „gondolkodik” a gép?',
        text: [
          'A számítógép valójában nem gondolkodik úgy, mint te. **Lépésről lépésre** végrehajtja az utasításokat, amelyeket egy ember előre leírt. Az utasítások listája a **program**.',
          'A program olyan, mint egy recept vagy egy útvonalterv. Néha kérdés is van benne: „Esik az eső?” A választól függ, merre megy tovább.',
          'A gép titka a **sebesség**: a processzor másodpercenként milliárdnyi apró lépést tesz meg. Ezért tűnik okosnak.'
        ],
        art: p3, caption: 'Egy egyszerű program folyamatábrája. A rombusz egy kérdés, ott elágazik az út.',
        tudtad: 'A pontos lépéssort, ami egy feladatot megold, **algoritmusnak** hívják. A fogmosás is egy algoritmus!',
        extra: 'A folyamatábra az algoritmus rajzos leírása: ovális a kezdet és a vég, téglalap a művelet, rombusz az elágazás (feltétel). A programozási nyelvek ugyanezt szöveggel írják le.'
      },
      {
        type: 'kerdes', title: 'Mi az a kettes számrendszer?',
        text: [
          'A gép belsejében apró kapcsolók vannak, amelyek csak kétfélék lehetnek: **be** vagy **ki**. A bekapcsolt jele **1**, a kikapcsolté **0**. Ezért a gép mindent **nullákkal és egyesekkel** ír le.',
          'Képzelj el öt lámpát! Mindegyik kétszer annyit ér, mint a jobb oldali szomszédja: **16, 8, 4, 2, 1**. Add össze az égő lámpák számait, és megkapod a számot.',
          'A rajzon a 8-as, a 4-es és az 1-es ég: 8 + 4 + 1 = **13**. Kettes számrendszerben ez így néz ki: **01101**.'
        ],
        art: p4, caption: 'Öt lámpával 0-tól 31-ig minden számot ki lehet rakni.',
        tudtad: 'Egy nulla vagy egyes a **bit**. Nyolc bit együtt egy **bájt** – ennyiben elfér egy betű.',
        extra: 'A kettes (bináris) számrendszer helyiértékei a 2 hatványai: 1, 2, 4, 8, 16… Öt biten 2⁵ = 32 különböző érték írható le (0–31). [[#/lecke/informatika/szamrendszerek|Számrendszerek – lecke]]'
      },
      {
        type: 'kerdes', title: 'Hogyan lesz kép a nullákból?',
        text: [
          'A képernyő képe apró négyzetekből, **képpontokból** (pixelekből) áll. Ha nagyon közel hajolsz egy régi kijelzőhöz, néha látod is őket.',
          'A rajzon minden piros képpont 1, minden fehér 0. Soronként leírva a gép így tárolja a szívet. Színes képnél minden képponthoz több szám tartozik: mennyi benne a vörös, a zöld és a kék.',
          'A betűknek is van számuk. Ha üzenetet írsz, a gép a betűket számokká, a számokat nullákká és egyesekké alakítja.'
        ],
        art: p5, caption: 'Egy 8 × 8 képpontos szív és az első sorának kódja.',
        tudtad: 'Egy mai telefon képernyőjén több millió képpont világít egyszerre.'
      },
      {
        type: 'idovonal', title: 'A számítógép története',
        text: ['Az első elektronikus számítógépek akkorák voltak, mint egy terem. Ma a zsebünkben hordunk sokkal erősebbet.'],
        art: p6, caption: 'Az ENIAC 1946-ban: elektroncsövekkel teli szekrénysor.',
        items: [
          { y: '1837', t: '**Charles Babbage** megtervez egy gőzzel hajtott számológépet. Sosem készült el, de **Ada Lovelace** már programot írt rá.' },
          { y: '1946', t: 'Bemutatják az **ENIAC**-ot: kb. 18 000 elektroncső, kb. 27 tonna.' },
          { y: '1947', t: 'Egy amerikai számítógépből valódi **molylepkét** szednek ki – a hibát azóta is „bugnak” (bogárnak) hívják.' },
          { y: '1964', t: '**Kemény János** és társa megalkotja a **BASIC** nyelvet, hogy diákok is programozhassanak.' },
          { y: '1971', t: 'Megjelenik az első **mikroprocesszor**: egy egész processzor egyetlen kis csipen.' },
          { y: '1991', t: 'Elindul a **világháló** (web) első weboldala.' },
          { y: '2007 körül', t: 'Elterjednek az **okostelefonok**: számítógép a zsebben.' }
        ],
        extra: '**Neumann János** 1945-ben írta le, hogy a program és az adat ugyanabban a memóriában legyen. A mai számítógépek nagy része ma is erre a „Neumann-elvre” épül.'
      },
      {
        type: 'abra', title: 'Egy robot részei',
        art: p7, caption: 'Egy játékos robot felcímkézve.',
        text: [
          'A robot olyan gép, amely **érzékel, „dönt” és mozog**. Szenzoraival figyeli a környezetét, a vezérlő számítógépe a program szerint eldönti, mit tegyen, a **motorjai** pedig megmozdítják.',
          'A „robot” szót egy cseh író, **Karel Čapek** színdarabja tette ismertté **1920-ban**. A szó a cseh „robota” (kényszermunka) szóból ered.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan érzékel a robot?',
        text: [
          'A robot „érzékszervei” a **szenzorok**. A kamera lát, a mikrofon hall, a lökhárító megérzi, ha nekiment valaminek.',
          'Sok robot **hanggal méri a távolságot**, mint a denevér: kiküld egy nagyon magas hangot, és figyeli, mennyi idő múlva jön vissza a visszhang. Minél hamarabb jön, annál közelebb van az akadály.',
          'A robotporszívó alján **lépcsőérzékelő** is van, hogy ne essen le a lépcsőn.'
        ],
        art: p8, caption: 'A robotporszívó és a denevér is a visszhangból tudja, hol van az akadály.',
        tudtad: 'Az okostelefonban is sok szenzor van: érzi, ha elforgatod, ha a füledhez emeled, és még a fényt is méri.'
      },
      {
        type: 'kerdes', title: 'Mit csinálnak a robotok a gyárban?',
        text: [
          'A gyári **robotkar** úgy hajlik, mint a te karod: van **válla, könyöke és csuklója**. Mindegyik ízületben egy motor forog.',
          'A robotkar nem fárad el, és ezerszer is pontosan ugyanoda nyúl. Ezért hegeszt, festékez és csomagol az autógyárakban.',
          'Az első gyári robot, a **Unimate**, **1961-ben** kezdett dolgozni egy amerikai autógyárban.'
        ],
        art: p9, caption: 'Robotkar hegeszt egy autókaroszériát. A robotok körül kerítés véd: oda munka közben ember nem mehet be.',
        tudtad: 'Vannak „együttműködő robotok” is: lassabbak, és megállnak, ha egy ember hozzájuk ér.'
      },
      {
        type: 'kerdes', title: 'Robotok az űrben',
        text: [
          'A Marsra még nem jutott el ember, de robotok már igen! A **Perseverance** marsjáró **2021-ben** szállt le. Kamerákkal fényképez, fúróval kőzetmintát vesz, és nyomokat keres, volt-e régen élet a Marson.',
          'Vele érkezett az **Ingenuity** nevű kis helikopter. Ez volt az első gép, amely egy másik bolygón repült.',
          'A Nemzetközi Űrállomáson egy kb. **17 méteres robotkar** segít: elkapja az érkező teherűrhajókat.'
        ],
        art: p10, caption: 'Egy marsjáró és a kis helikopter a vörös talajon (nem méretarányos).',
        tudtad: 'A Mars olyan messze van, hogy egy rádióüzenet több percig utazik. Ezért a marsjáró sok mindent magától dönt el.',
        extra: 'A rádiójel a Föld–Mars távolságtól függően kb. 3–22 perc alatt ér át. Közvetlen „távirányítás” ezért nem lehetséges: a rover napi parancssorozatot kap, és útközben maga kerüli ki az akadályokat.'
      },
      {
        type: 'kerdes', title: 'Robotok körülöttünk',
        text: [
          'Otthon a **robotporszívó** feltakarít, a **fűnyíró robot** lenyírja a füvet. A kertben egy földbe ásott drót jelzi neki, meddig mehet.',
          'Az **okoshangszóró** meghallja a kérdésedet, és válaszol. Az **okostermosztát** magától kapcsolja a fűtést.',
          'A kórházban robotkar segíthet az orvosnak a pontos műtétben – de a robotot mindig az orvos irányítja.'
        ],
        art: p11, caption: 'Okos gépek a házban és a kertben.',
        tudtad: 'A drónok tájképet fényképeznek, csomagot szállítanak és mezőket figyelnek. A legtöbb drónt egy ember irányítja.'
      },
      {
        type: 'kerdes', title: 'Okos-e a robot?',
        text: [
          'Ma sok gép „tanul” is. Ezt **mesterséges intelligenciának** (MI) hívják. A program sok-sok példát néz meg, és **mintákat** keres bennük.',
          'Ha ezer felcímkézett macskás és kutyás képet mutatunk neki, utána egy új képről is gyakran eltalálja, mi van rajta. Néha azonban téved!',
          'A gép nem érez, nem örül és nem szomorkodik. Azt tudja, amire a példák megtanították. Ezért fontos, hogy **mindig gondolkodj** azon, amit egy gép mond.'
        ],
        art: p12, caption: 'Sok példából tanul, aztán egy új képről dönt.',
        tudtad: 'A beszélgető programok is sok-sok szövegből tanultak. Ügyesen fogalmaznak, de tévedhetnek – érdemes ellenőrizni, amit mondanak.'
      },
      {
        type: 'kerdes', title: 'Biztonságosan az interneten',
        text: [
          '**Jelszavad** legyen hosszú, és csak a szüleid tudják. **Becenevet** használj, ne add meg a lakcímedet, az iskoládat vagy a telefonszámodat.',
          'Ha egy üzenet azt írja, hogy **„Nyertél! Kattints ide!”**, ne kattints rá! Ismeretlennel ne találkozz, és ne küldj magadról képet.',
          'Ha valami **furcsa, kellemetlen vagy ijesztő**, szólj egy felnőttnek. Ez nem árulkodás – ez okos dolog!'
        ],
        art: p13, caption: 'Becenév, erős jelszó, gyanús üzenet: ne kattints! Ha bizonytalan vagy, kérdezz meg egy felnőttet.',
        tudtad: 'A böngészőben a kis **lakat** azt jelzi, hogy titkosítva utaznak az adatok – de azt nem, hogy az oldal megbízható.'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '♟️', t: '**Kempelen Farkas** 1769-ben bemutatott egy sakkozó „gépet”. Sok embert legyőzött – de a titka az volt, hogy egy ügyes sakkozó rejtőzött benne!' },
          { icon: '🗣️', t: 'Kempelen igazi gépet is épített: a **beszélőgépe** egy fújtató és egy puha, formálható „száj” segítségével szavakat tudott kimondani.' },
          { icon: '🚀', t: 'Egy mai okostelefon sokkal többet számol, mint az a számítógép, amely 1969-ben a Holdra vezette az űrhajót.' },
          { icon: '🐞', t: 'A programhibát azért hívják „bugnak” (bogárnak), mert 1947-ben egy valódi molylepke akadt be egy számítógépbe.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'A számítógép melyik része hajtja végre a program utasításait?', options: ['A memória', 'A processzor', 'A merevlemez', 'A videokártya'], answer: 1, explain: 'A processzor követi lépésről lépésre a program utasításait.' },
      { q: 'Öt lámpa értéke balról jobbra 16, 8, 4, 2, 1. Ha csak a 8-as és a 2-es ég, melyik számot jelentik együtt?', options: ['10', '82', '6', '12'], answer: 0, explain: 'Az égő lámpák értékét összeadjuk: 8 + 2 = 10.' },
      { q: 'Hogyan méri sok robot a távolságot úgy, mint a denevér?', options: ['Kamerával lefényképezi, és megbecsüli a méretét', 'Hangot küld ki, és figyeli a visszhangját', 'Rádióval jelet kér a közeli akadályoktól', 'Megméri a fény erősségét, és ebből számol'], answer: 1, explain: 'A kiküldött hang visszaverődik az akadályról; minél hamarabb jön vissza, annál közelebb van.' },
      { q: 'Mit tegyél, ha egy ismeretlen üzenet azt írja: „Nyertél! Kattints ide, és add meg a címed!”?', options: ['Rögtön kattintok, és beírom a címemet', 'Továbbküldöm a barátaimnak, hátha ők is nyernek', 'Nem kattintok rá, és szólok egy felnőttnek', 'Válaszolok, és megkérdezem, mit nyertem'], answer: 2, explain: 'Az ilyen üzenet csalás lehet: ne kattints, és kérj segítséget egy felnőttől.' },
      { q: 'Hogyan hívják a Perseverance marsjáróval együtt érkezett kis helikoptert?', options: ['Ingenuity', 'Curiosity', 'Sojourner', 'Opportunity'], answer: 0, explain: 'Az Ingenuity volt az első gép, amely egy másik bolygón repült.' }
    ],
    stickers: {
      read: { name: 'Kis robot', svg: '<g><line x1="50" y1="22" x2="50" y2="12" stroke="#2b2b2b" stroke-width="3"/><circle cx="50" cy="10" r="5" fill="#ff6b5a" stroke="#2b2b2b" stroke-width="2"/><rect x="26" y="22" width="48" height="36" rx="9" fill="#cfd8e3" stroke="#2b2b2b" stroke-width="2.5"/><rect x="32" y="28" width="36" height="24" rx="5" fill="#1f3550"/><circle cx="42" cy="38" r="4" fill="#7fe3ff"/><circle cx="58" cy="38" r="4" fill="#7fe3ff"/><path d="M43 46 Q50 51 57 46" fill="none" stroke="#7fe3ff" stroke-width="2.5" stroke-linecap="round"/><rect x="32" y="60" width="36" height="24" rx="6" fill="#e3e9f0" stroke="#2b2b2b" stroke-width="2.5"/><circle cx="44" cy="72" r="3.5" fill="#5ad17a"/><circle cx="56" cy="72" r="3.5" fill="#ffd23f"/><rect x="34" y="84" width="32" height="8" rx="4" fill="#3a3f48" stroke="#2b2b2b" stroke-width="2"/></g>' },
      quiz: { name: 'Mikrocsip', svg: '<g><path d="M30 18 v10 M40 18 v10 M50 18 v10 M60 18 v10 M70 18 v10 M30 72 v10 M40 72 v10 M50 72 v10 M60 72 v10 M70 72 v10 M18 30 h10 M18 40 h10 M18 50 h10 M18 60 h10 M18 70 h10 M72 30 h10 M72 40 h10 M72 50 h10 M72 60 h10 M72 70 h10" stroke="#9a9a9a" stroke-width="3"/><rect x="26" y="26" width="48" height="48" rx="5" fill="#3a3f48" stroke="#2b2b2b" stroke-width="2.5"/><text x="50" y="47" font-size="11" text-anchor="middle" fill="#ffffff" font-weight="700">0101</text><text x="50" y="61" font-size="11" text-anchor="middle" fill="#7fe3ff" font-weight="700">1010</text></g>' }
    }
  });
})();
