/* „Miért? Hogyan?” képes füzet – 8. Időjárás (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var O = ' stroke="#2b2b2b" stroke-width="1.6"';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function cg(c) { return K.grad('l', [mix(c, 0.35), c, mix(c, -0.18)]); }
  function cloud(x, y, s, c) {
    c = c || '#ffffff';
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M-40 10 Q-48 -6 -30 -10 Q-28 -28 -8 -24 Q2 -40 22 -28 Q42 -30 40 -10 Q54 -4 44 10 Z" fill="' + (c === '#ffffff' ? K.grad('l', ['#ffffff', '#ffffff', '#d6e2ec']) : cg(c)) + '" stroke="#4a5664" stroke-width="' + (1.5 / s).toFixed(2) + '"/>' +
      '<path d="M-26 -8 Q-22 -20 -10 -18 M4 -26 Q14 -30 22 -24" fill="none" stroke="#fff" stroke-width="' + (2 / s).toFixed(2) + '" opacity=".8" stroke-linecap="round"/></g>';
  }
  function drop(x, y, s) {
    return '<path transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')" d="M0 -8 Q6 0 4 4 Q0 9 -4 4 Q-6 0 0 -8 Z" fill="' + K.grad('r', ['#e6f6ff', '#5aa9d6', '#2a6a9a'], { cx: 0.35, cy: 0.5 }) + '" stroke="#2b2b2b" stroke-width="1"/>';
  }
  function bolt(pts, w) { return '<polygon points="' + pts + '" fill="' + K.grad('l', ['#fffbe0', '#ffe14d', '#f2b01e']) + '" stroke="#2b2b2b" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"/>'; }
  function glowAt(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + K.grad('r', [[0, c || '#fff6a0', 0.7], [1, c || '#fff6a0', 0]]) + '"/>'; }
  function grass(y, w) { return '<rect x="0" y="' + y + '" width="' + (w || 400) + '" height="' + (300 - y) + '" fill="' + K.grad('l', ['#9fd27a', '#6aa84f']) + '"' + O + '/><rect x="0" y="' + y + '" width="' + (w || 400) + '" height="' + (300 - y) + '" fill="' + K.pat('grass', '#3a6a2a', { op: 0.5 }) + '"/>'; }
  function seaRect(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + K.grad('l', ['#5aaee0', '#1f5f9a']) + '"' + O + '/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + K.pat('waves', '#ffffff', { op: 0.45 }) + '"/>'; }
  function storm(d) { return P(d, K.grad('l', ['#b9c2cf', '#8a96a8', '#5e6a7c']), 1.6) + '<path d="' + d + '" fill="' + K.pat('waves', '#4a5664', { op: 0.25, s: 1.4 }) + '"/>'; }

  /* ---------- Borító ---------- */
  var cover = K.svg(
    K.sky('#bfe0f5', '#eaf5fb') +
    K.sun(80, 80, 36) +
    [['#e74c3c', 120], ['#f39c12', 112], ['#f1c40f', 104], ['#2ecc71', 96], ['#3498db', 88], ['#8e44ad', 80]].map(function (b) { return '<path d="M' + (270 - b[1]) + ' 260 A' + b[1] + ' ' + b[1] + ' 0 0 1 ' + (270 + b[1]) + ' 260" fill="none" stroke="' + b[0] + '" stroke-width="8" opacity=".9"/>'; }).join('') +
    glowAt(292, 140, 50) + cloud(290, 70, 1.6, '#8a96a8') +
    bolt('290,95 270,140 288,140 275,185 315,125 295,125 310,95') +
    drop(240, 110) + drop(330, 115) + drop(255, 140) + drop(345, 150) +
    grass(260) +
    '<g transform="translate(60,215)">' + [0, 60, 120].map(function (a) { return '<g transform="rotate(' + a + ')"><path d="M0 -26 L0 26 M0 -16 l-6 -6 M0 -16 l6 -6 M0 16 l-6 6 M0 16 l6 6" stroke="#2b2b2b" stroke-width="5.5" stroke-linecap="round"/><path d="M0 -26 L0 26 M0 -16 l-6 -6 M0 -16 l6 -6 M0 16 l-6 6 M0 16 l6 6" stroke="#e6f4ff" stroke-width="3" stroke-linecap="round"/></g>'; }).join('') + '</g>',
    'Borító: nap, viharfelhő villámmal, szivárvány és hópehely');

  /* ---------- 1. Légkör rétegei ---------- */
  function layer(y, h, c1, c2) { return '<rect x="20" y="' + y + '" width="160" height="' + h + '" fill="' + K.grad('l', [c1, c2]) + '"' + O + '/>'; }
  var p1 = K.svg('<rect width="400" height="300" fill="#fdf8ec"/>' +
    layer(20, 60, '#0f1a38', '#1d2f55') + layer(80, 60, '#1d2f55', '#2f4f87') + layer(140, 70, '#3a62a0', '#6a96d0') + layer(210, 70, '#8fc4ea', '#d6ecf8') +
    [[30, 28], [60, 36], [100, 26], [170, 30], [120, 72], [40, 74], [170, 90], [30, 120]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1" fill="#fff"/>'; }).join('') +
    '<rect x="20" y="280" width="160" height="12" fill="' + K.grad('l', ['#9fd27a', '#6aa84f']) + '"' + O + '/>' +
    '<path d="M30 56 Q55 30 75 52 Q95 30 120 54 L120 64 Q95 42 75 62 Q55 40 30 66 Z" fill="' + K.grad('l', ['#c8ffe0', '#3fd88a', '#1a8a5a']) + '" opacity=".9"/>' +
    '<g transform="translate(150 40)"><rect x="-14" y="-3" width="28" height="6" fill="' + K.grad('l', ['#6a8ad0', '#2a4a90']) + '" stroke="#fff" stroke-width=".6"/><rect x="-4" y="-4" width="8" height="8" rx="2" fill="#e6e6e6" stroke="#2b2b2b" stroke-width="1"/></g>' +
    '<path d="M100 92 L140 120" stroke="' + K.grad('l', [[0, '#ffd34d', 0], [1, '#fff6c0', 1]], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '" stroke-width="4" stroke-linecap="round"/><circle cx="142" cy="122" r="3.5" fill="#fffbe0" stroke="#f0a020"/>' +
    '<rect x="28" y="183" width="144" height="10" rx="3" fill="' + K.grad('l', [[0, '#bfe9ff', 0.3], [0.5, '#9ad0f5', 1], [1, '#bfe9ff', 0.3]], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"/>' +
    cloud(60, 262, 0.55) + cloud(140, 258, 0.45) +
    '<g transform="translate(-60,10)"><path d="M140 214 L170 210 L176 204 L180 210 L200 212 L180 216 L176 222 L170 216 Z" fill="' + K.grad('l', ['#ffffff', '#c9d1db']) + '"' + O + '/></g>' +
    L(180, 50, 192, 50, 'termoszféra (85 km fölött):\nsarki fény, űrállomás', 'start') +
    L(180, 110, 192, 110, 'mezoszféra (50–85 km):\nitt égnek el a meteorok', 'start') +
    L(180, 175, 192, 175, 'sztratoszféra (kb. 12–50 km):\nózonréteg', 'start') +
    L(180, 245, 192, 245, 'troposzféra (0 – kb. 12 km):\nitt van az IDŐJÁRÁS', 'start') +
    L(75, 45, 75, 68, 'sarki fény', 'middle') +
    L(150, 43, 150, 66, 'űrállomás', 'middle') +
    L(142, 122, 110, 122, 'meteor', 'end') +
    L(60, 185, 60, 162, 'ózonréteg', 'middle') +
    L(82, 223, 72, 223, 'repülőgép', 'end'),
    'A légkör rétegei (a magasság nem méretarányos)');

  /* ---------- 2. Víz körforgása ---------- */
  var MNT = 'M0 300 L0 160 L60 90 L120 160 L160 140 L230 220 L230 300 Z';
  var p2 = K.svg(
    K.sky('#cfe8f7', '#f2f8fb') + K.sun(360, 40, 18) +
    seaRect(230, 220, 170, 80) +
    P(MNT, K.grad('l', ['#b3a38c', '#7d6c58'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6) + '<path d="' + MNT + '" fill="' + K.pat('stones', '#5a4a38', { s: 0.6, op: 0.3 }) + '"/>' +
    '<path d="M46 106 L60 90 L74 106 L66 102 L60 110 L54 102 Z M150 150 L160 140 L170 152 L164 150 L160 156 Z" fill="#fff" stroke="#2b2b2b" stroke-width="1"/>' +
    '<path d="M0 300 L0 230 Q100 215 230 225 L230 300 Z" fill="' + K.grad('l', ['#9fd27a', '#6aa84f']) + '"' + O + '/><path d="M0 300 L0 230 Q100 215 230 225 L230 300 Z" fill="' + K.pat('grass', '#3a6a2a', { op: 0.45 }) + '"/>' +
    '<path d="M60 150 Q100 190 140 200 Q190 215 232 228" fill="none" stroke="#2b2b2b" stroke-width="8.5" stroke-linecap="round"/><path d="M60 150 Q100 190 140 200 Q190 215 232 228" fill="none" stroke="#3d8fd1" stroke-width="6" stroke-linecap="round"/>' +
    cloud(110, 50, 1.2, '#dfe6ee') + cloud(250, 60, 1) +
    '<path d="M95 80 L88 100 M110 80 L103 100 M125 80 L118 100" stroke="#3d8fd1" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path d="M320 210 L320 110 M312 122 L320 108 L328 122 M360 210 L360 120 M352 132 L360 118 L368 132" fill="none" stroke="#2b2b2b" stroke-width="2" stroke-dasharray="5 3"/>' +
    '<path d="M330 200 q4 -6 0 -12 q-4 -6 0 -12 M370 200 q4 -6 0 -12 q-4 -6 0 -12" fill="none" stroke="#8fc3e8" stroke-width="1.5"/>' +
    '<path d="M210 60 L160 55 M170 49 L158 55 L170 61" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M40 245 Q80 270 140 265 L220 260" fill="none" stroke="#3d8fd1" stroke-width="2" stroke-dasharray="4 4"/>' +
    K.tree(180, 215, 0.75) +
    L(340, 118, 340, 98, 'párolgás', 'middle') +
    L(250, 50, 260, 42, 'lecsapódás:\nfelhő lesz', 'middle') +
    L(95, 95, 82, 112, 'csapadék', 'end') +
    L(140, 200, 120, 125, 'lefolyás:\npatak, folyó', 'middle') +
    L(100, 262, 70, 288, 'beszivárgás: talajvíz', 'start') +
    L(186, 185, 232, 150, 'a növények is\npárologtatnak', 'start') +
    L(186, 58, 186, 75, 'a szél viszi', 'middle'),
    'A víz körforgása: párolgás, felhőképződés, csapadék, lefolyás');

  /* ---------- 3. Felhőtípusok ---------- */
  var CB = 'M250 280 L250 200 Q240 170 260 150 Q250 110 280 95 Q275 65 300 55 L230 45 L380 40 L340 60 Q360 80 345 110 Q370 130 350 160 Q365 190 350 280 Z';
  var p3 = K.svg(
    K.sky('#9fcff0', '#e3f2fb') + grass(280) +
    '<path d="M0 100 L400 100 M0 190 L400 190" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="6 4"/>' +
    T(4, 95, 'kb. 6 km', { s: 10, a: 'start', c: '#1d1d1d' }) + T(4, 185, 'kb. 2 km', { s: 10, a: 'start', c: '#1d1d1d' }) +
    '<path d="M30 50 Q60 30 90 40 C96 42 100 40 104 36 M40 62 Q75 45 110 52 C116 53 120 50 122 46 M60 74 Q85 60 120 64" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M30 50 Q60 30 90 40 M40 62 Q75 45 110 52 M60 74 Q85 60 120 64" fill="none" stroke="#7a8a9a" stroke-width="0.8"/>' +
    '<g>' + cloud(60, 140, 0.45) + cloud(100, 135, 0.45) + cloud(140, 145, 0.45) + cloud(80, 160, 0.4) + cloud(120, 165, 0.4) + '</g>' +
    '<rect x="20" y="235" width="140" height="18" rx="9" fill="' + K.grad('l', ['#e6eaf0', '#a9b4c2']) + '"' + O + '/>' +
    cloud(120, 265, 0.7) +
    storm(CB) + '<path d="M262 150 Q300 140 340 150 M262 200 Q300 190 346 200" fill="none" stroke="#4a5664" stroke-width="1" opacity=".6"/>' +
    '<path d="M265 280 L262 290 M285 280 L282 290 M305 280 L302 290 M325 280 L322 290" stroke="#3d8fd1" stroke-width="2"/>' +
    bolt('300,190 288,215 298,215 290,240 315,205 303,205 312,190', 1.3) +
    L(90, 45, 150, 30, 'pehelyfelhő\n(cirrus)', 'start') +
    L(100, 140, 160, 125, 'párnafelhő\n(altocumulus)', 'start') +
    L(90, 244, 70, 215, 'rétegfelhő (stratus)', 'middle') +
    L(130, 258, 168, 212, 'gomolyfelhő\n(cumulus)', 'start') +
    L(310, 45, 300, 15, 'üllő a felhő tetején', 'middle') +
    L(345, 120, 395, 140, 'zivatarfelhő\n(cumulonimbus)', 'end'),
    'A főbb felhőfajták magasság szerint');

  /* ---------- 4. Esőcsepp alakja ---------- */
  var W = function () { return K.grad('r', ['#ffffff', '#9fd2f0', '#3d8fd1'], { cx: 0.35, cy: 0.3, r: 0.8 }); };
  var p4 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#f4f9fc', '#e2eff7']) + '"/>' +
    '<path d="M60 40 Q90 100 80 125 Q60 150 40 125 Q30 100 60 40 Z" fill="#ffffff" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 3"/>' +
    '<path d="M35 45 L85 135 M85 45 L35 135" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="160" cy="110" r="10" fill="' + W() + '"' + O + '/>' +
    '<ellipse cx="230" cy="110" rx="22" ry="19" fill="' + W() + '"' + O + '/>' +
    '<path d="M282 115 Q282 82 320 82 Q358 82 358 115 Q320 108 282 115 Z" fill="' + W() + '"' + O + '/>' +
    '<path d="M300 210 Q320 175 340 210 Q320 225 300 210 Z" fill="' + W() + '"' + O + '/><circle cx="290" cy="235" r="7" fill="' + W() + '"' + O + '/><circle cx="320" cy="240" r="9" fill="' + W() + '"' + O + '/><circle cx="348" cy="235" r="6" fill="' + W() + '"' + O + '/>' +
    '<path d="M306 200 L296 190 M334 200 L344 190 M320 196 L320 184" stroke="#3d8fd1" stroke-width="1.5" stroke-linecap="round"/>' +
    '<path d="M250 150 L250 170 M245 160 L250 172 L255 160" stroke="#2b2b2b" stroke-width="1.5" fill="none"/>' +
    T(320, 165, 'túl nagy: szétszakad', { s: 11, a: 'middle', c: '#1d1d1d' }) +
    L(60, 125, 60, 175, 'NEM ilyen!\n(könnycsepp)', 'middle') +
    L(160, 120, 160, 160, 'kicsi:\ngömb', 'middle') +
    L(230, 129, 230, 165, 'közepes:\nkicsit lapos', 'middle') +
    L(320, 84, 320, 45, 'nagy: alul lapos,\nmint egy zsemle', 'middle') +
    '<path d="M300 280 L300 270 M320 280 L320 270" stroke="#2b2b2b" stroke-width="1"/>' +
    L(320, 240, 360, 280, 'kis cseppek lesznek belőle', 'end'),
    'Az esőcseppek valódi alakja méret szerint');

  /* ---------- 5. Villám ---------- */
  var CL5 = 'M60 175 Q50 140 80 120 Q75 90 110 75 Q120 40 170 40 L80 30 L330 25 L250 42 Q300 50 300 85 Q330 100 320 130 Q345 150 320 175 Z';
  var p5 = K.svg(K.sky('#c9d4e0', '#eef2f6') +
    storm(CL5) +
    T(140, 60, '+  +  +  +', { s: 16, a: 'middle', w: 700, c: '#c0392b' }) + T(230, 55, '+  +  +', { s: 16, a: 'middle', w: 700, c: '#c0392b' }) +
    T(130, 160, '–  –  –  –', { s: 18, a: 'middle', w: 700, c: '#1f4e8c' }) + T(250, 160, '–  –  –', { s: 18, a: 'middle', w: 700, c: '#1f4e8c' }) +
    '<polyline points="190,175 180,200 195,212 178,235 190,248 175,280" fill="none" stroke="#fff6a0" stroke-width="12" opacity=".5" stroke-linejoin="round"/>' +
    '<polyline points="190,175 180,200 195,212 178,235 190,248 175,280" fill="none" stroke="#2b2b2b" stroke-width="6.5" stroke-linejoin="round"/>' +
    '<polyline points="190,175 180,200 195,212 178,235 190,248 175,280" fill="none" stroke="#ffe14d" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M180 200 L165 215 M195 212 L210 225" stroke="#2b2b2b" stroke-width="3" stroke-linecap="round"/><path d="M180 200 L165 215 M195 212 L210 225" stroke="#ffe14d" stroke-width="1.5" stroke-linecap="round"/>' +
    grass(280) +
    T(120, 295, '+   +   +', { s: 13, a: 'middle', w: 700, c: '#c0392b' }) + T(300, 295, '+   +   +', { s: 13, a: 'middle', w: 700, c: '#c0392b' }) +
    '<path d="M280 260 L280 200 M273 210 L280 198 L287 210" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    L(200, 60, 250, 75, 'felül: pozitív töltés\n(apró jégkristályok)', 'start') +
    L(110, 160, 40, 210, 'alul: negatív töltés\n(nehezebb jégdara)', 'start') +
    L(290, 30, 330, 22, 'üllő', 'start') +
    L(183, 225, 110, 245, 'villámcsatorna', 'end') +
    L(280, 215, 288, 215, 'feláramló meleg,\nnedves levegő', 'start') +
    L(197, 214, 230, 240, 'oldalágak', 'start'),
    'Töltések egy zivatarfelhőben és a villám');

  /* ---------- 6. Mennydörgés ---------- */
  var p6 = K.svg(K.sky('#d9e2ec', '#f2f5f8') +
    cloud(70, 50, 1.2, '#8a96a8') +
    '<polyline points="70,70 60,110 75,120 55,170 68,175 52,230" fill="none" stroke="#fff6a0" stroke-width="10" opacity=".5"/><polyline points="70,70 60,110 75,120 55,170 68,175 52,230" fill="none" stroke="#2b2b2b" stroke-width="6"/><polyline points="70,70 60,110 75,120 55,170 68,175 52,230" fill="none" stroke="#ffe14d" stroke-width="3.5"/>' +
    grass(230) +
    '<path d="M100 150 L300 150 M290 143 L302 150 L290 157" fill="none" stroke="#f2b01e" stroke-width="3"/>' +
    '<path d="M100 185 L300 185 M290 178 L302 185 L290 192" fill="none" stroke="#2b2b2b" stroke-width="2" stroke-dasharray="6 5"/>' +
    K.human(335, 232, 48, { c: '#4f86c6', arm: 'up' }) +
    '<rect x="350" y="178" width="30" height="18" rx="3" fill="' + K.grad('l', ['#ffffff', '#dfe6ee']) + '"' + O + '/>' + T(365, 192, '3 s', { s: 12, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<path d="M60 260 L330 260 M60 254 L60 266 M330 254 L330 266" stroke="#2b2b2b" stroke-width="2"/>' +
    L(200, 150, 200, 120, 'fény: szinte azonnal ideér', 'middle') +
    L(200, 185, 200, 215, 'hang (dörgés): lassabban ér ide', 'middle') +
    L(200, 260, 200, 272, 'kb. 1 km', 'middle') +
    L(62, 150, 90, 125, 'villám', 'start') +
    L(372, 187, 372, 160, 'stopper', 'middle'),
    'A villanás és a dörgés közti idő a vihar távolságát mutatja');

  /* ---------- 7. Szivárvány ---------- */
  var p7 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#fbfdff', '#eef3f8']) + '"/>' +
    '<circle cx="200" cy="150" r="95" fill="' + K.grad('r', ['#ffffff', '#e6f5fd', '#b9def3'], { cx: 0.4, cy: 0.35, r: 0.7 }) + '"' + O + '/>' +
    '<path d="M140 80 C160 66 186 60 208 64" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M0 110 L135 110" stroke="#fff" stroke-width="9"/><path d="M0 110 L135 110" stroke="' + K.grad('l', ['#ff5a4a', '#ffb02a', '#ffe94a', '#5ac85a', '#4a8cff', '#9a5ad8']) + '" stroke-width="5"/>' +
    '<path d="M135 110 L272 205" stroke="#f2b01e" stroke-width="3"/>' +
    '<path d="M272 205 L150 228 M272 205 L160 236" stroke="#9a9a9a" stroke-width="2"/>' +
    '<path d="M150 228 L20 262" stroke="#e74c3c" stroke-width="4"/>' +
    '<path d="M152 230 L25 269" stroke="#f39c12" stroke-width="2.5"/><path d="M155 232 L30 276" stroke="#2ecc71" stroke-width="3"/><path d="M158 234 L35 283" stroke="#3498db" stroke-width="2.5"/>' +
    '<path d="M160 236 L40 290" stroke="#8e44ad" stroke-width="4"/>' +
    T(30, 100, 'napfény', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    L(135, 110, 120, 60, 'törés: a fény\nirányt vált', 'middle') +
    L(272, 205, 284, 250, 'visszaverődés\na csepp hátoldalán', 'start') +
    L(155, 232, 175, 275, 'második törés: a\nszínek szétválnak', 'start') +
    L(60, 252, 40, 240, 'piros', 'end') +
    L(70, 276, 45, 290, 'ibolya', 'end') +
    L(250, 70, 300, 40, 'esőcsepp\n(nagyítva)', 'start'),
    'A fény útja egy esőcseppben: törés, visszaverődés, újabb törés');

  /* ---------- 8. Hópehely ---------- */
  var arms = '', i;
  for (i = 0; i < 6; i++) {
    arms += '<g transform="rotate(' + (i * 60) + ' 150 150)">' +
      '<path d="M150 150 L150 50 M150 115 L132 100 M150 115 L168 100 M150 85 L136 72 M150 85 L164 72 M150 62 L142 54 M150 62 L158 54 M141 107 L136 110 M159 107 L164 110" stroke="#2b5f99" stroke-width="7" stroke-linecap="round" fill="none"/>' +
      '<path d="M150 150 L150 50 M150 115 L132 100 M150 115 L168 100 M150 85 L136 72 M150 85 L164 72 M150 62 L142 54 M150 62 L158 54 M141 107 L136 110 M159 107 L164 110" stroke="' + K.grad('l', ['#e6f6ff', '#7fc0ee'], { x1: 0, y1: 0, x2: 1, y2: 0, u: false }) + '" stroke-width="4.5" stroke-linecap="round" fill="none"/>' +
      '<path d="M150 140 L150 56" stroke="#ffffff" stroke-width="1.2"/></g>';
  }
  var p8 = K.svg('<rect width="400" height="300" fill="' + K.grad('r', ['#f4f9ff', '#d6e6f6'], { cx: 0.38, cy: 0.5, r: 0.8 }) + '"/>' + arms +
    '<polygon points="150,132 166,141 166,159 150,168 134,159 134,141" fill="' + K.grad('r', ['#ffffff', '#bfe3f5']) + '"' + O + '/><polygon points="150,140 159,145 159,155 150,160 141,155 141,145" fill="none" stroke="#7fc0ee" stroke-width="1"/>' +
    '<g transform="translate(340,118)"><polygon points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15" fill="' + K.grad('l', ['#ffffff', '#cfe8f8', '#9fd0f0'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '"' + O + '/><path d="M0 -30 L0 30 M-26 -15 L26 15 M-26 15 L26 -15" stroke="#9ab" stroke-width="1"/></g>' +
    '<g transform="translate(330,220)"><rect x="-10" y="-30" width="20" height="60" fill="' + K.grad('l', ['#ffffff', '#cfe8f8', '#9fd0f0'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/><polygon points="-10,-30 0,-36 10,-30" fill="#e6f4fc"' + O + '/><path d="M0 -36 L0 30" stroke="#9ab" stroke-width="1"/></g>' +
    L(150, 150, 60, 160, 'középső\nhatszög', 'end') +
    L(150, 55, 210, 25, 'fő ág (hat van)', 'start') +
    L(164, 72, 225, 95, 'mellékágak', 'start') +
    L(340, 88, 340, 72, 'lapos hatszög:\nkb. −2 °C', 'middle') +
    L(330, 250, 330, 275, 'oszlopka: kb. −6 °C', 'middle'),
    'Egy hópehely felcímkézve, és két másik jégkristály-forma');

  /* ---------- 9. Jégeső ---------- */
  var CL9 = 'M20 230 Q10 190 40 170 Q30 120 70 100 Q75 60 120 50 L40 40 L250 35 L190 52 Q230 70 225 110 Q250 140 230 170 Q250 200 230 230 Z';
  var p9 = K.svg(K.sky('#d9e2ec', '#f2f5f8') +
    storm(CL9) +
    '<path d="M110 220 L110 80 M102 92 L110 78 L118 92" fill="none" stroke="#c0392b" stroke-width="3"/>' +
    '<path d="M140 80 Q170 140 150 200 Q130 170 140 120 Q150 100 160 160 Q165 210 170 270" fill="none" stroke="#2b2b2b" stroke-width="1.6" stroke-dasharray="5 3"/>' +
    '<circle cx="170" cy="275" r="7" fill="' + K.ball('#ffffff', { k: -0.15 }) + '"' + O + '/>' +
    '<g transform="translate(320,150)"><circle r="60" fill="' + K.grad('r', ['#ffffff', '#eef6fc']) + '"' + O + '/><circle r="46" fill="#cfe8f8"' + O + '/><circle r="32" fill="#f7fbff"' + O + '/><circle r="18" fill="#cfe8f8"' + O + '/><circle r="7" fill="#9ad0f5"' + O + '/><circle r="60" fill="' + K.pat('dots', '#ffffff', { op: 0.6, s: 0.6 }) + '"/><path d="M-30 -44 A54 54 0 0 1 20 -54" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>' +
    '<path d="M177 275 L262 175" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="3 3"/>' +
    L(110, 150, 60, 260, 'erős feláramlás:\nfelviszi a jégszemet', 'middle') +
    L(150, 120, 190, 30, 'fel-le utazik a\nfelhőben, és hízik', 'middle') +
    L(170, 275, 210, 290, 'jégszem leesik', 'start') +
    L(320, 150, 320, 262, 'mag: fagyott csepp', 'middle') +
    L(352, 150, 368, 225, 'átlátszó\nréteg', 'middle') +
    L(330, 107, 300, 68, 'tejfehér réteg', 'middle') +
    T(330, 30, 'jégszem metszete', { s: 11, a: 'middle', c: '#1d1d1d' }),
    'A jégeső útja a zivatarfelhőben, és egy jégszem rétegei');

  /* ---------- 10. Tengeri szellő ---------- */
  function arrow(d, c, w, head) { return '<path d="' + d + '" stroke="#2b2b2b" stroke-width="' + (w + 2.5) + '" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="' + c + '" stroke-width="' + w + '" fill="none" stroke-linecap="round"/>' + '<path d="' + head + '" fill="' + c + '" stroke="#2b2b2b" stroke-width="1.2" stroke-linejoin="round"/>'; }
  var p10 = K.svg(K.sky('#cfe8f7', '#f2f8fb') +
    K.sun(60, 40, 20) +
    '<rect x="0" y="210" width="200" height="90" fill="' + K.grad('l', ['#efd9a6', '#c9a86a']) + '"' + O + '/><rect x="0" y="210" width="200" height="90" fill="' + K.pat('sand', '#7a5a2a', { op: 0.5 }) + '"/>' +
    K.tree(40, 212, 0.6) + '<path d="M150 210 L150 196 L170 196 L170 210 M146 196 L160 186 L174 196" fill="#e8dcc0" stroke="#2b2b2b" stroke-width="1.2"/>' +
    seaRect(200, 215, 200, 85) +
    '<path d="M70 196 q4 -8 0 -16 q-4 -8 0 -16 M120 196 q4 -8 0 -16 q-4 -8 0 -16" fill="none" stroke="#e8735a" stroke-width="1.5" opacity=".8"/>' +
    arrow('M100 200 L100 96', '#e74c3c', 4, 'M92 102 L100 86 L108 102 Z') +
    arrow('M110 80 L294 80', '#9a9a9a', 4, 'M288 72 L304 80 L288 88 Z') +
    arrow('M310 90 L310 184', '#3d8fd1', 4, 'M302 178 L310 194 L318 178 Z') +
    arrow('M300 200 L130 200', '#1f6fa8', 5, 'M136 191 L118 200 L136 209 Z') +
    L(100, 150, 94, 140, 'a meleg levegő\nfelszáll', 'end') +
    L(200, 80, 200, 55, 'fent visszaáramlik', 'middle') +
    L(310, 140, 300, 140, 'a hűvös levegő\nlesüllyed', 'end') +
    L(210, 200, 230, 240, 'tengeri szellő\n(a part felé fúj)', 'start') +
    L(60, 250, 60, 258, 'nappal gyorsan\nfelmelegedő part', 'middle') +
    L(300, 260, 300, 270, 'lassan melegedő víz', 'middle'),
    'A nappali tengeri szellő keletkezése');

  /* ---------- 11. Mérőállomás ---------- */
  var WH = K.grad('l', ['#ffffff', '#e6eaee', '#c9d0d8'], { x1: 0, y1: 0, x2: 1, y2: 0 });
  var p11 = K.svg(K.sky('#cfe8f7', '#f2f8fb') +
    grass(260) +
    '<path d="M60 180 L60 260 M100 180 L100 260" stroke="#2b2b2b" stroke-width="4"/><path d="M60 180 L60 260 M100 180 L100 260" stroke="#f2f2f2" stroke-width="2"/>' +
    '<rect x="40" y="120" width="80" height="60" fill="' + WH + '"' + O + '/>' +
    '<path d="M48 130 L112 130 M48 140 L112 140 M48 150 L112 150 M48 160 L112 160 M48 170 L112 170" stroke="#9a9a9a" stroke-width="2.4"/><path d="M48 132 L112 132 M48 142 L112 142 M48 152 L112 152 M48 162 L112 162 M48 172 L112 172" stroke="#fff" stroke-width="1"/>' +
    '<path d="M35 120 L80 105 L125 120 Z" fill="' + WH + '"' + O + '/>' +
    '<line x1="200" y1="260" x2="200" y2="60" stroke="#2b2b2b" stroke-width="4.5"/><line x1="200" y1="260" x2="200" y2="60" stroke="#c9d0d8" stroke-width="2"/>' +
    '<path d="M200 60 L170 60 M200 60 L230 60 M200 60 L200 40" stroke="#2b2b2b" stroke-width="2"/>' +
    [[168, 62], [232, 62], [200, 38]].map(function (p) { return '<path d="M' + (p[0] - 7) + ' ' + p[1] + ' A7 7 0 0 1 ' + (p[0] + 7) + ' ' + p[1] + ' Z" fill="' + K.ball('#e74c3c') + '"' + O + '/><path d="M' + (p[0] - 7) + ' ' + p[1] + ' A7 4 0 0 0 ' + (p[0] + 7) + ' ' + p[1] + '" fill="#a02a1e" stroke="#2b2b2b" stroke-width="1"/>'; }).join('') +
    '<path d="M200 100 L240 100" stroke="#2b2b2b" stroke-width="3"/><path d="M240 92 L254 100 L240 108 Z" fill="' + K.body('#d9a441') + '" stroke="#2b2b2b" stroke-width="1.6"/><path d="M180 100 L170 90 L170 110 Z" fill="' + K.body('#d9a441') + '" stroke="#2b2b2b" stroke-width="1.6"/><path d="M180 100 L200 100" stroke="#2b2b2b" stroke-width="3"/>' +
    '<path d="M138 235 L138 200 L162 200 L162 235 Z" fill="' + K.grad('l', ['#e6eaee', '#9aa6b4'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/><ellipse cx="150" cy="200" rx="12" ry="4" fill="#9ad0f5"' + O + '/><line x1="150" y1="235" x2="150" y2="260" stroke="#2b2b2b" stroke-width="3"/>' +
    '<ellipse cx="360" cy="40" rx="18" ry="22" fill="' + K.ball('#ffffff', { k: -0.15 }) + '"' + O + '/><path d="M360 62 L360 85" stroke="#2b2b2b" stroke-width="1.2"/><rect x="353" y="85" width="14" height="10" fill="' + K.body('#d9a441') + '"' + O + '/>' +
    L(80, 105, 80, 80, 'hőmérőház: árnyékban,\nkb. 2 m magasan', 'middle') +
    L(168, 60, 150, 25, 'szélmérő: forgó\nkanalak (szélerő)', 'end') +
    L(250, 100, 270, 115, 'szélzászló (irány)', 'start') +
    L(162, 218, 210, 240, 'csapadékmérő', 'start') +
    L(360, 95, 360, 125, 'rádiószonda', 'middle') +
    L(343, 35, 300, 20, 'léggömb', 'end'),
    'Egy meteorológiai mérőállomás eszközei');

  /* ---------- 12. Hurrikán ---------- */
  var HL = 'M20 250 Q20 160 80 130 Q120 110 170 100 L170 250 Z', HR = 'M380 250 Q380 160 320 130 Q280 110 230 100 L230 250 Z';
  var p12 = K.svg(K.sky('#d9e2ec', '#f2f5f8') +
    '<path d="M170 100 L230 100 L230 250 L170 250 Z" fill="' + K.grad('l', ['#9fcff0', '#e3f2fb']) + '"/>' +
    seaRect(0, 250, 400, 50) +
    storm(HL) + storm(HR) +
    '<path d="M170 100 Q200 90 230 100" fill="none" stroke="#2b2b2b" stroke-width="1"/>' +
    '<path d="M150 240 L150 120 M142 132 L150 118 L158 132 M250 240 L250 120 M242 132 L250 118 L258 132" fill="none" stroke="#c0392b" stroke-width="3"/>' +
    '<path d="M200 110 L200 220 M192 208 L200 222 L208 208" fill="none" stroke="#2b2b2b" stroke-width="2" stroke-dasharray="4 3"/>' +
    '<path d="M60 250 L56 232 M80 250 L76 232 M100 250 L96 232 M300 250 L296 232 M320 250 L316 232 M340 250 L336 232" stroke="#3d8fd1" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M40 210 q20 -10 40 0 M300 200 q20 -10 40 0 M60 170 q20 -10 40 0" fill="none" stroke="#4a5664" stroke-width="1.5" opacity=".6"/>' +
    L(200, 150, 200, 60, 'szem: nyugodt, gyakran\nderült is', 'middle') +
    L(160, 180, 100, 100, 'szemfal: itt a\nlegerősebb a szél', 'middle') +
    L(80, 240, 40, 285, 'esősávok', 'start') +
    L(250, 160, 300, 60, 'meleg, nedves\nlevegő felszáll', 'start') +
    L(330, 150, 360, 110, 'felhőtorony', 'middle') +
    L(250, 262, 262, 272, 'meleg tenger: ebből\nnyeri az erejét', 'start'),
    'A trópusi ciklon (hurrikán) metszete');

  S.addFuzet({
    id: 'idojaras',
    order: 8,
    title: 'Időjárás',
    icon: '⛅',
    color: '#2a6f97',
    blurb: 'Miért dörög az ég, hogyan születik a szivárvány, és miért hatágú a hópehely?',
    cover: cover,
    links: [
      { href: '#/lecke/foldrajz/legkor', label: '🌤️ A légkör – földrajz lecke' },
      { href: '#/lecke/fizika/hullamok-feny', label: '🌈 Hullámok és fény – fizika lecke' },
      { href: '#/felfedezo/szelturbina', label: '🌬️ A szélturbina – modell' }
    ],
    pages: [
      {
        type: 'abra', title: 'A levegőburok emeletei',
        art: p1, caption: 'Az időjárás szinte teljesen a legalsó rétegben, a troposzférában zajlik.',
        text: [
          'A Földet vékony levegőréteg, a **légkör** veszi körül. Minél magasabbra megyünk, annál ritkább a levegő. A felhők, az eső, a szél és a villám mind a legalsó emeleten születnek – ott, ahol mi is élünk.'
        ],
        extra: 'A troposzféra vastagsága a sarkoknál kb. 8 km, az Egyenlítőnél kb. 16–18 km. Benne felfelé haladva a hőmérséklet átlagosan kb. 6,5 °C-kal csökken kilométerenként. Az ózonréteg nyeli el a Nap káros ultraibolya sugárzásának nagy részét.'
      },
      {
        type: 'kerdes', title: 'Hogyan lesz a pocsolyából felhő?',
        text: [
          'A Nap melegétől a víz a tengerekből, tavakból, pocsolyákból **elpárolog**: láthatatlan vízgőzzé válik, és felszáll.',
          'Fent hidegebb van. A vízgőz apró **vízcseppecskékké** vagy jégkristályokká **csapódik le** – ezekből áll a felhő.',
          'Ha a cseppek elég nagyra nőnek, **eső** vagy **hó** formájában lehullanak. A víz a folyókkal visszajut a tengerbe – és kezdődik minden elölről. Ez a **víz körforgása**.'
        ],
        art: p2, caption: 'A víz körforgása soha nem áll meg.',
        tudtad: 'A víz, amit ma iszol, már sokszor volt felhő, eső és tenger – talán még egy dinoszaurusz is ivott belőle!'
      },
      {
        type: 'abra', title: 'A felhők családja',
        art: p3, caption: 'A felhőket alakjuk és magasságuk szerint nevezzük el.',
        text: [
          'A **gomolyfelhő** olyan, mint egy vattacukor – szép időben jön. A **rétegfelhő** szürke takaróként borítja be az eget. A magas **pehelyfelhő** jégkristályokból áll. A legnagyobb a **zivatarfelhő**: tornyos, a teteje lapos, mint egy üllő, és villámlik belőle.'
        ],
        extra: 'A felhők nemzetközi osztályozása 10 fő felhőfajt különít el (pl. cirrus, cirrostratus, altocumulus, nimbostratus, cumulonimbus). Az alapjait Luke Howard angol természetkutató rakta le 1802–1803-ban, latin nevekkel.'
      },
      {
        type: 'kerdes', title: 'Milyen alakú az esőcsepp?',
        text: [
          'A felhőben a cseppecskék parányiak. Rengeteg – akár egymillió – kis cseppecskének kell összeállnia, hogy egyetlen esőcsepp legyen belőlük.',
          'Az esőcsepp **nem könnycsepp alakú**! A kicsik szinte tökéletes **gömbök**. A nagyobbakat zuhanás közben alulról nyomja a levegő, ezért alul **ellapulnak**, mint egy zsemle.',
          'Ha egy csepp túl nagyra nő, a levegő **szétszakítja** kisebb cseppekre.'
        ],
        art: p4, caption: 'Az esőcsepp valódi alakja a méretétől függ.',
        tudtad: 'Az esőillat egyik oka egy talajlakó baktériumok termelte anyag: a száraz földre hulló esőcseppek a levegőbe juttatják.'
      },
      {
        type: 'abra', title: 'Hogyan születik a villám?',
        art: p5, caption: 'A villám egy óriási elektromos szikra a felhő és a föld (vagy két felhőrész) között.',
        text: [
          'A zivatarfelhőben erős szél fújja fel-le a jégszemcséket. Ezek egymáshoz ütköznek és **elektromosan feltöltődnek**: a felhő teteje pozitív, az alja negatív lesz. Ha a töltés elég nagy, kisül: ez a **villám**.'
        ],
        extra: 'A villám csatornájában a levegő egy pillanatra kb. 30 000 °C-ra hevül – ez nagyjából ötször melegebb, mint a Nap felszíne. A Földön átlagosan másodpercenként kb. 40–50 villám cikázik.'
      },
      {
        type: 'kerdes', title: 'Miért dörög az ég?',
        text: [
          'A villám egy szempillantás alatt **nagyon forróra** hevíti a levegőt. A forró levegő robbanásszerűen kitágul – ezt a hatalmas durranást halljuk **mennydörgésnek**.',
          'A fény szinte azonnal ideér, a hang viszont lassabb: **kb. 3 másodperc alatt tesz meg 1 kilométert**. Számold meg a villanás és a dörgés közti másodperceket, oszd el hárommal – és megtudod, hány kilométerre van a vihar!',
          'Ha dörgést hallasz, menj **épületbe vagy autóba**. Ne állj magányos fa alá, és gyere ki a vízből.'
        ],
        art: p6, caption: 'Villanás – számolj – dörgés. 3 másodperc ≈ 1 km.',
        tudtad: 'Az autó azért véd, mert a fém karosszéria körbeveszi az utasokat, és a villám árama a külső fémburkon fut le a földbe.'
      },
      {
        type: 'abra', title: 'Hogyan lesz szivárvány?',
        art: p7, caption: 'Minden esőcsepp egy parányi prizma: színekre bontja a fehér napfényt.',
        text: [
          'Szivárványt akkor látsz, ha **a Nap a hátad mögött** süt, előtted pedig esik az eső. A fény belép a cseppbe, megtörik, visszaverődik a csepp hátoldaláról, és kilépéskor **színekre bomlik**. A külső szélén mindig a **piros**, a belsőn az **ibolya** van.'
        ],
        extra: 'A fő szivárvány a Nappal átellenes ponttól kb. 42°-os szögben látszik. Néha egy halványabb mellékszivárvány is megjelenik fölötte, fordított színsorrenddel – ott a fény kétszer verődik vissza a cseppben.'
      },
      {
        type: 'kerdes', title: 'Miért hatágú a hópehely?',
        text: [
          'Ha a felhő nagyon hideg, a vízgőz nem cseppekké, hanem **jégkristályokká** fagy. A vízmolekulák úgy kapaszkodnak egymásba, hogy mindig **hatszöget** formáznak – ezért van a hópehelynek hat ága.',
          'Ahogy a pehely zuhan, hol melegebb, hol hidegebb, hol nedvesebb levegőn halad át. Ettől minden ág kicsit másképp nő, ezért szinte **nincs két egyforma hópehely**.',
          'A hőmérséklettől függ az alakja is: lehet lapos hatszög, csillag vagy akár apró oszlopka.'
        ],
        art: p8, caption: 'A csillag alakú, ágas hópehely kb. −15 °C körül nő a legszebben. Melegebb hidegben lapocskák és oszlopkák is keletkeznek.',
        tudtad: 'A hó azért fehér, mert a sok apró kristály minden színű fényt visszaver. Egyetlen jégkristály valójában átlátszó.'
      },
      {
        type: 'kerdes', title: 'Hogyan lesz jégeső?',
        text: [
          'Jégeső csak **zivatarfelhőből** esik, többnyire nyáron. A felhőben erős szél, **feláramlás** fújja felfelé a vízcseppeket, ahol azok megfagynak.',
          'A kis jégszem a felhőben **többször fel-le utazik**. Minden útján újabb jégréteg fagy rá, ezért egyre nagyobb lesz – mint a hagyma, rétegekből áll.',
          'Amikor már túl nehéz, és a szél nem bírja tartani, **lehullik**. Néha borsó, ritkán akár dió vagy még nagyobb méretű is lehet.'
        ],
        art: p9, caption: 'A jégszem rétegei elárulják, hányszor utazott fel és le a felhőben.',
        tudtad: 'Ha egy jégszemet kettévágsz, a rétegeit meg is számolhatod, mint egy fa évgyűrűit.'
      },
      {
        type: 'kerdes', title: 'Honnan fúj a szél?',
        text: [
          'A szél a **levegő mozgása**. A meleg levegő könnyebb, felszáll; a helyére máshonnan hidegebb levegő áramlik – ezt érezzük szélnek.',
          'A tengerparton nappal a homok gyorsabban melegszik, mint a víz. A part fölött a meleg levegő felszáll, a tenger felől hűvös **tengeri szellő** fúj a part felé. Éjjel fordítva történik.',
          'Nagyban is így van: a levegő a **magas légnyomású** helyekről az **alacsony légnyomású** helyek felé áramlik.'
        ],
        art: p10, caption: 'Nappal a hűvös tengeri levegő a felmelegedett part felé áramlik.',
        tudtad: 'A Föld forgása eltéríti a szeleket, ezért kavarognak örvényként a nagy ciklonok.'
      },
      {
        type: 'kerdes', title: 'Hogyan készül az előrejelzés?',
        text: [
          'A **mérőállomásokon** folyamatosan mérik a hőmérsékletet, a légnyomást, a szelet és a csapadékot. **Léggömbök** viszik fel a mérőműszert (rádiószondát) több kilométer magasra, a **műholdak** felülről fényképezik a felhőket, a **radarok** pedig látják, hol esik.',
          'Ezt a rengeteg adatot **szuperszámítógépek** dolgozzák fel: kiszámolják, hogyan mozog majd a légkör. Magyarországon ezt a **HungaroMet** végzi.',
          'Néhány napra előre elég pontos az előrejelzés, egy-két hétre előre viszont már sokkal bizonytalanabb.'
        ],
        art: p11, caption: 'Egy mérőállomás: hőmérőház, szélmérő, szélzászló, csapadékmérő – és a rádiószondás léggömb.',
        tudtad: 'A hőmérőház azért fehér és rácsos, hogy a napfény ne melegítse fel, de a levegő átjárja.'
      },
      {
        type: 'tudtad', title: 'Szélsőséges időjárás',
        items: [
          { icon: '🌀', t: 'A hurrikán (trópusi ciklon) a meleg tengerből nyeri az energiáját. A közepén, a „szemében” szinte szélcsend van, körülötte tombol a vihar.' },
          { icon: '🔥', t: 'Magyarországon a legmagasabb mért hőmérséklet 42,0 °C (Szécsény, 2026. június 30.). Az előző rekord 41,9 °C volt (Kiskunhalas, 2007).' },
          { icon: '🥶', t: 'A hazai hidegrekord −35,0 °C: Miskolc-Görömbölytapolcán mérték 1940. február 16-án.' },
          { icon: '⚡', t: 'Egy villám áramlökése a másodperc töredékéig tart, mégis annyira felhevíti a levegőt, hogy a dörgése kilométerekre elhallatszik.' }
        ],
        art: p12
      }
    ],
    quiz: [
      { q: 'A légkör melyik rétegében alakul ki szinte az összes időjárás (felhő, eső, szél)?', options: ['Termoszféra', 'Mezoszféra', 'Sztratoszféra', 'Troposzféra'], answer: 3, explain: 'A troposzféra a legalsó réteg, kb. 12 km vastag; itt keletkeznek a felhők.' },
      { q: 'A villanás után 9 másodperccel hallod a dörgést. Nagyjából milyen messze van a villám, ha a hang kb. 3 másodperc alatt tesz meg 1 km-t?', options: ['Kb. 1 km', 'Kb. 3 km', 'Kb. 9 km', 'Kb. 27 km'], answer: 1, explain: '9 másodperc : 3 = 3, tehát kb. 3 km-re van a villám.' },
      { q: 'Hol kell lennie a Napnak, hogy szivárványt láss az esőfüggönyön?', options: ['A hátad mögött', 'Pontosan előtted', 'Közvetlenül a fejed fölött', 'Nem számít, hol van'], answer: 0, explain: 'A szivárvány mindig a Nappal átellenes oldalon látszik, ezért a Napnak a hátad mögött kell lennie.' },
      { q: 'Miért van a hópehelynek mindig hat ága?', options: ['Mert hat felhőből áll össze', 'Mert a vízmolekulák fagyáskor hatszögletű rácsba rendeződnek', 'Mert a szél hat irányból fúj', 'Mert a hópehely hat kisebb jégkristályból fagy össze a felhőben'], answer: 1, explain: 'A jég kristályrácsa hatszöges, ezért a hópehely hat irányba nő.' },
      { q: 'Melyik felhőből esik jégeső és csap le villám?', options: ['Pehelyfelhő (cirrus)', 'Zivatarfelhő (cumulonimbus)', 'Esőrétegfelhő (nimbostratus)', 'Párnafelhő (altocumulus)'], answer: 1, explain: 'A tornyos, üllő tetejű zivatarfelhőben vannak a jégesőt és villámot okozó erős feláramlások.' }
    ],
    stickers: {
      read: { name: 'Szivárvány', svg: '<g><path d="M14 72 A36 36 0 0 1 86 72" fill="none" stroke="#e74c3c" stroke-width="7"/><path d="M21 72 A29 29 0 0 1 79 72" fill="none" stroke="#f1c40f" stroke-width="7"/><path d="M28 72 A22 22 0 0 1 72 72" fill="none" stroke="#2ecc71" stroke-width="7"/><path d="M35 72 A15 15 0 0 1 65 72" fill="none" stroke="#3498db" stroke-width="7"/><path d="M8 78 Q4 66 16 64 Q20 56 30 62 Q36 70 30 78 Z M92 78 Q96 66 84 64 Q80 56 70 62 Q64 70 70 78 Z" fill="#ffffff" stroke="#2b2b2b" stroke-width="1.5"/></g>' },
      quiz: { name: 'Villám', svg: '<g><path d="M14 40 Q10 24 28 22 Q34 8 52 14 Q70 6 78 22 Q94 24 88 40 Z" fill="#8a96a8" stroke="#2b2b2b" stroke-width="2"/><polygon points="50,40 36,66 48,66 40,92 66,58 54,58 62,40" fill="#ffe14d" stroke="#2b2b2b" stroke-width="2"/></g>' }
    }
  });
})();
