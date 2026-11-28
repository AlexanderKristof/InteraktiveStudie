/* „Miért? Hogyan?” képes füzet – 6. Állatok világa (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf;
  var L = K.lab, T = K.t;
  var O = ' stroke="#2b2b2b" stroke-width="1.6"';

  function bee(x, y, s) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<ellipse cx="-6" cy="-10" rx="8" ry="11" fill="#e3f2fd"' + O + ' transform="rotate(-25 -6 -10)"/>' +
      '<ellipse cx="6" cy="-10" rx="8" ry="11" fill="#e3f2fd"' + O + ' transform="rotate(25 6 -10)"/>' +
      '<ellipse cx="0" cy="0" rx="14" ry="9" fill="#ffc93c"' + O + '/>' +
      '<path d="M-4 -8 L-4 8 M4 -8 L4 8" stroke="#2b2b2b" stroke-width="3"/>' +
      '<circle cx="14" cy="0" r="5" fill="#2b2b2b"/></g>';
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#f6e7c8"/>' +
    '<circle cx="330" cy="60" r="32" fill="#fff4b0"' + O + '/>' +
    '<rect x="0" y="230" width="400" height="70" fill="#c8a96b"/>' +
    '<path d="M0 230 Q100 215 200 230 T400 230" fill="#a8c66c"' + O + '/>' +
    /* gepárd */
    '<path d="M70 200 Q80 160 140 158 Q200 156 230 170 Q250 150 272 150 Q292 152 296 170 Q298 186 282 190 L262 192 Q250 205 232 205 L226 245 L214 245 L214 208 L150 210 L140 245 L128 245 L126 210 Q100 212 90 230 Q86 244 70 246 Q82 232 78 220 Q74 210 70 200 Z" fill="#e6b450"' + O + '/>' +
    '<circle cx="150" cy="180" r="3" fill="#2b2b2b"/><circle cx="175" cy="175" r="3" fill="#2b2b2b"/><circle cx="200" cy="185" r="3" fill="#2b2b2b"/><circle cx="120" cy="190" r="3" fill="#2b2b2b"/><circle cx="165" cy="195" r="3" fill="#2b2b2b"/><circle cx="215" cy="178" r="3" fill="#2b2b2b"/><circle cx="135" cy="172" r="3" fill="#2b2b2b"/>' +
    '<circle cx="280" cy="166" r="3" fill="#2b2b2b"/><path d="M280 170 Q276 182 268 186" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    '<polygon points="262,152 266,140 272,151" fill="#e6b450"' + O + '/>' +
    bee(80, 80, 1.3) +
    /* denevér */
    '<path d="M300 110 Q315 98 330 110 Q345 98 360 110 Q350 112 345 120 Q338 114 330 122 Q322 114 315 120 Q310 112 300 110 Z" fill="#4a3f55"' + O + '/>',
    'Borító: gepárd, méh és denevér');

  /* ---------- 1. Érzékek: macskafej ---------- */
  var p1 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fbf3e4"/>' +
    '<polygon points="125,95 140,35 180,80" fill="#f0a04b"' + O + '/><polygon points="275,95 260,35 220,80" fill="#f0a04b"' + O + '/>' +
    '<polygon points="137,80 145,52 165,78" fill="#f7c9b8"/>' +
    '<ellipse cx="200" cy="155" rx="95" ry="80" fill="#f0a04b"' + O + '/>' +
    '<ellipse cx="160" cy="135" rx="18" ry="14" fill="#c7e27a"' + O + '/><ellipse cx="240" cy="135" rx="18" ry="14" fill="#c7e27a"' + O + '/>' +
    '<ellipse cx="160" cy="135" rx="3.5" ry="12" fill="#1d1d1d"/><ellipse cx="240" cy="135" rx="3.5" ry="12" fill="#1d1d1d"/>' +
    '<polygon points="190,168 210,168 200,180" fill="#e07a8a"' + O + '/>' +
    '<path d="M200 180 Q200 195 186 198 M200 180 Q200 195 214 198" fill="none" stroke="#2b2b2b" stroke-width="1.6"/>' +
    '<path d="M196 203 Q200 214 204 203 Z" fill="#e07a8a"' + O + '/>' +
    '<path d="M175 185 L95 170 M175 190 L95 195 M175 195 L100 218 M225 185 L305 170 M225 190 L305 195 M225 195 L300 218" stroke="#2b2b2b" stroke-width="1.3"/>' +
    L(150, 60, 95, 40, 'fül: külön-külön\nforgatható', 'end') +
    L(255, 128, 300, 100, 'szem: sötétben\nis jól lát', 'start') +
    L(206, 172, 318, 160, 'orr: szagol', 'start') +
    L(290, 216, 330, 258, 'bajusz: tapint,\nméri a rést', 'middle') +
    L(200, 208, 200, 260, 'érdes nyelv: ízlelés', 'middle') +
    L(108, 150, 98, 180, 'szőr: hő és\nérintés', 'end'),
    'Felcímkézett macskafej: az érzékszervek');

  /* ---------- 2. Macskaszem ---------- */
  var p2 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fbf3e4"/>' +
    '<circle cx="170" cy="150" r="95" fill="#ffffff"' + O + '/>' +
    '<path d="M170 55 A95 95 0 0 1 170 245" fill="none" stroke="#c0392b" stroke-width="6"/>' +
    '<path d="M174 60 A90 90 0 0 1 174 240" fill="none" stroke="#7fd3c0" stroke-width="5"/>' +
    '<path d="M92 95 Q60 150 92 205" fill="#d7eefa"' + O + '/>' +
    '<path d="M95 112 L95 135 M95 165 L95 188" stroke="#7a9a3a" stroke-width="8"/>' +
    '<ellipse cx="118" cy="150" rx="16" ry="30" fill="#f2f2e6"' + O + '/>' +
    '<path d="M265 150 L330 150" stroke="#f2c14e" stroke-width="10"/>' +
    '<path d="M20 135 L118 140 L262 120 M20 165 L118 160 L262 180" fill="none" stroke="#f2b01e" stroke-width="2" stroke-dasharray="5 3"/>' +
    '<path d="M262 125 L200 140" fill="none" stroke="#f2b01e" stroke-width="2"/>' +
    T(355, 40, 'nappal', { s: 11, a: 'middle', c: '#1d1d1d' }) + '<ellipse cx="355" cy="62" rx="16" ry="14" fill="#c7e27a"' + O + '/><ellipse cx="355" cy="62" rx="2" ry="12" fill="#1d1d1d"/>' +
    T(355, 95, 'éjjel', { s: 11, a: 'middle', c: '#1d1d1d' }) + '<ellipse cx="355" cy="117" rx="16" ry="14" fill="#c7e27a"' + O + '/><circle cx="355" cy="117" r="11" fill="#1d1d1d"/>' +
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
  var p3 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#eef6ea"/>' +
    '<ellipse cx="95" cy="160" rx="55" ry="45" fill="#4a4a4a"' + O + '/>' +
    '<ellipse cx="70" cy="140" rx="26" ry="32" fill="#b6523f"' + O + '/><ellipse cx="120" cy="140" rx="26" ry="32" fill="#b6523f"' + O + '/>' +
    '<circle cx="95" cy="125" r="3" fill="#f2c14e"' + O + '/>' +
    '<path d="M88 182 L84 215 M102 182 L106 215" stroke="#2b2b2b" stroke-width="4"/>' +
    '<path d="M85 110 L80 92 M105 110 L110 92" stroke="#2b2b2b" stroke-width="2"/>' +
    '<rect x="235" y="68" width="148" height="172" fill="#ffffff"' + O + '/>' + hexes +
    '<path d="M146 140 L235 80 M146 140 L235 240" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="4 3"/>' +
    L(120, 140, 150, 40, 'összetett szem', 'start') +
    L(95, 123, 60, 40, 'pontszemek', 'middle') +
    L(80, 95, 34, 100, 'csáp', 'end') +
    L(84, 210, 60, 255, 'szívókás száj', 'middle') +
    L(282, 160, 300, 265, 'egy szemecske:\nsaját kis lencse', 'middle') +
    T(309, 58, 'nagyítva', { s: 11, a: 'middle', c: '#1d1d1d' }),
    'Légyfej összetett szemmel, és a szem nagyítva: sok hatszögletű szemecske');

  /* ---------- 4. Látómezők ---------- */
  function field(cx, cy, from, to, r, c) {
    var a1 = from * Math.PI / 180, a2 = to * Math.PI / 180, large = (to - from) > 180 ? 1 : 0;
    return '<path d="M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(a1)).toFixed(1) + ' ' + (cy + r * Math.sin(a1)).toFixed(1) +
      ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + (cx + r * Math.cos(a2)).toFixed(1) + ' ' + (cy + r * Math.sin(a2)).toFixed(1) + ' Z" fill="' + c + '" opacity="0.55" stroke="#2b2b2b" stroke-width="1"/>';
  }
  var p4 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fbf7ee"/>' +
    T(100, 22, 'Bagoly (ragadozó)', { s: 13, a: 'middle', w: 700, c: '#1d1d1d' }) +
    field(100, 165, 205, 335, 95, '#9ad0f5') +
    field(100, 165, 245, 295, 95, '#3d8fd1') +
    '<ellipse cx="100" cy="175" rx="26" ry="30" fill="#a07850"' + O + '/><circle cx="90" cy="160" r="6" fill="#ffd34d"' + O + '/><circle cx="110" cy="160" r="6" fill="#ffd34d"' + O + '/>' +
    T(300, 22, 'Nyúl (zsákmányállat)', { s: 13, a: 'middle', w: 700, c: '#1d1d1d' }) +
    field(300, 165, 110, 430, 95, '#9ad0f5') +
    field(300, 165, 255, 285, 95, '#3d8fd1') +
    '<ellipse cx="300" cy="175" rx="20" ry="28" fill="#c9b8a0"' + O + '/><ellipse cx="292" cy="140" rx="5" ry="16" fill="#c9b8a0"' + O + '/><ellipse cx="308" cy="140" rx="5" ry="16" fill="#c9b8a0"' + O + '/>' +
    '<circle cx="282" cy="165" r="4" fill="#1d1d1d"/><circle cx="318" cy="165" r="4" fill="#1d1d1d"/>' +
    L(100, 78, 100, 58, 'térlátás: mindkét\nszem látja', 'middle') +
    L(40, 140, 40, 215, 'csak egy\nszem látja', 'middle') +
    L(100, 205, 100, 262, 'nem lát hátra:\nforgatja a fejét', 'middle') +
    L(360, 230, 330, 270, 'szinte körbe lát', 'middle') +
    L(300, 78, 300, 48, 'kis közös rész elöl', 'middle'),
    'A bagoly és a nyúl látómezeje felülnézetből');

  /* ---------- 5. Kígyó ---------- */
  var p5 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#f3f0e2"/>' +
    '<path d="M20 230 Q60 200 110 210 Q160 220 180 190 Q195 160 240 150 Q290 140 320 150 Q345 160 340 178 Q332 195 300 198 Q250 200 220 215 Q190 235 140 240 Q80 246 20 260 Z" fill="#8fae5a"' + O + '/>' +
    '<path d="M60 220 L70 236 M100 214 L110 232 M140 218 L148 236 M185 195 L200 210" stroke="#5f7d36" stroke-width="3"/>' +
    '<circle cx="290" cy="160" r="8" fill="#f2c14e"' + O + '/><ellipse cx="290" cy="160" rx="2" ry="7" fill="#1d1d1d"/>' +
    '<ellipse cx="310" cy="170" rx="5" ry="3.5" fill="#2b2b2b"/>' +
    '<circle cx="328" cy="160" r="2.5" fill="#2b2b2b"/>' +
    '<path d="M338 182 L372 186 L384 178 M372 186 L384 194" fill="none" stroke="#c0392b" stroke-width="2.5"/>' +
    '<path d="M235 100 Q250 85 265 100 Q280 85 295 100" fill="none" stroke="#e07a2a" stroke-width="2"/>' +
    '<path d="M60 70 Q70 50 90 60 Q105 70 95 85 Q80 95 65 88 Z" fill="#c9b8a0"' + O + '/>' +
    '<path d="M65 75 Q20 70 30 40" fill="none" stroke="#c9b8a0" stroke-width="3"/>' +
    '<path d="M100 75 Q170 90 270 150" fill="none" stroke="#e07a2a" stroke-width="2" stroke-dasharray="6 4"/>' +
    L(290, 160, 250, 115, 'szem: függőleges\npupilla', 'end') +
    L(310, 170, 240, 222, 'hőérzékelő gödör: a meleg\ntestet „látja” sötétben is', 'middle') +
    L(328, 158, 345, 115, 'orrlyuk', 'middle') +
    L(384, 194, 380, 275, 'villás nyelv:\nszagot gyűjt', 'end') +
    L(80, 70, 120, 35, 'meleg testű egér', 'start') +
    L(160, 95, 160, 60, 'hősugárzás', 'middle') +
    L(100, 228, 80, 280, 'pikkelyes bőr', 'middle'),
    'Gödörkésfejű kígyó (például csörgőkígyó) hőérzékelő gödörrel');

  /* ---------- 6. Denevér ---------- */
  function warc(cx, cy, r, c, flip) { var d = flip ? -1 : 1; return '<path d="M' + cx + ' ' + (cy - r) + ' Q' + (cx + d * r * 0.7) + ' ' + cy + ' ' + cx + ' ' + (cy + r) + '" fill="none" stroke="' + c + '" stroke-width="2.5"/>'; }
  var p6 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#5a6b94"/>' +
    '<circle cx="360" cy="40" r="20" fill="#fff4b0"' + O + '/>' +
    '<path d="M40 150 Q70 100 100 140 Q110 120 120 140 Q150 100 180 150 Q160 148 150 160 Q140 152 128 160 Q120 150 112 162 Q104 150 92 160 Q80 150 70 160 Q60 148 40 150 Z" fill="#6b5a7a"' + O + '/>' +
    '<ellipse cx="110" cy="148" rx="12" ry="16" fill="#8a7898"' + O + '/>' +
    '<polygon points="104,134 100,118 109,132" fill="#8a7898"' + O + '/><polygon points="116,134 122,118 113,132" fill="#8a7898"' + O + '/>' +
    '<circle cx="106" cy="142" r="1.8" fill="#1d1d1d"/><circle cx="114" cy="142" r="1.8" fill="#1d1d1d"/>' +
    warc(200, 140, 14, '#ffd34d') + warc(220, 140, 24, '#ffd34d') + warc(240, 140, 34, '#ffd34d') +
    '<g transform="translate(320,140)"><ellipse cx="0" cy="0" rx="5" ry="10" fill="#d9c9a3"' + O + '/><ellipse cx="-12" cy="-4" rx="12" ry="9" fill="#efe3c4"' + O + '/><ellipse cx="12" cy="-4" rx="12" ry="9" fill="#efe3c4"' + O + '/></g>' +
    warc(290, 190, 14, '#7fd3ff', true) + warc(270, 190, 24, '#7fd3ff', true) + warc(250, 190, 34, '#7fd3ff', true) +
    '<path d="M120 150 Q200 120 300 140" fill="none" stroke="#ffd34d" stroke-width="1" stroke-dasharray="3 4"/>' +
    L(116, 122, 110, 84, 'nagy fülek', 'middle') +
    L(70, 152, 40, 215, 'szárny: bőrhártya\naz ujjak között', 'start') +
    L(225, 118, 225, 60, 'ultrahang kiáltás (oda)', 'middle') +
    L(260, 205, 250, 255, 'visszhang (vissza)', 'middle') +
    L(320, 130, 345, 95, 'lepke', 'start') +
    L(110, 162, 120, 270, 'agy: a visszhangból\nképet rak össze', 'middle'),
    'A denevér ultrahanggal és visszhanggal vadászik');

  /* ---------- 7. Hallástartomány ---------- */
  var p7 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fbf7ee"/>' +
    '<rect x="20" y="40" width="90" height="34" fill="#c9b8e8"' + O + '/>' + T(65, 62, 'INFRAHANG', { s: 12, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<rect x="110" y="40" width="160" height="34" fill="#9ad0f5"' + O + '/>' + T(190, 62, 'AMIT MI HALLUNK', { s: 12, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<rect x="270" y="40" width="110" height="34" fill="#f7c9a6"' + O + '/>' + T(325, 62, 'ULTRAHANG', { s: 12, a: 'middle', w: 700, c: '#1d1d1d' }) +
    T(110, 92, '20 Hz', { s: 11, a: 'middle', c: '#1d1d1d' }) + T(270, 92, '20 000 Hz', { s: 11, a: 'middle', c: '#1d1d1d' }) +
    T(30, 92, 'mély', { s: 11, a: 'start', c: '#1d1d1d' }) + T(370, 92, 'magas', { s: 11, a: 'end', c: '#1d1d1d' }) +
    '<rect x="25" y="110" width="200" height="16" fill="#a0a0a0"' + O + '/>' +
    '<rect x="110" y="140" width="160" height="16" fill="#3d8fd1"' + O + '/>' +
    '<rect x="112" y="170" width="208" height="16" fill="#d9a441"' + O + '/>' +
    '<rect x="125" y="200" width="225" height="16" fill="#e8735a"' + O + '/>' +
    '<rect x="160" y="230" width="220" height="16" fill="#6b5a7a"' + O + '/>' +
    '<rect x="150" y="260" width="230" height="16" fill="#5aa9d6"' + O + '/>' +
    T(30, 122, 'elefánt', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    T(115, 152, 'ember', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    T(117, 182, 'kutya', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    T(130, 212, 'macska', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    T(165, 242, 'denevér', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    T(155, 272, 'delfin', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    T(200, 22, 'Ki milyen hangokat hall? (vázlatos, nem pontos skála)', { s: 12, a: 'middle', c: '#1d1d1d' }),
    'Hallástartományok: elefánt, ember, kutya, macska, denevér, delfin');

  /* ---------- 8. Kutyaorr ---------- */
  var p8 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fbf3e4"/>' +
    '<path d="M40 120 Q60 60 150 55 Q230 52 270 90 Q300 110 340 125 Q370 135 372 160 Q370 185 340 190 Q300 196 260 210 Q200 240 120 235 Q50 228 40 180 Z" fill="#c99a6a"' + O + '/>' +
    '<ellipse cx="360" cy="150" rx="16" ry="20" fill="#2b2b2b"/>' +
    '<path d="M250 120 Q300 125 345 140 L345 168 Q300 175 250 175 Z" fill="#f7dcc6"' + O + '/>' +
    '<path d="M260 132 Q280 125 300 135 Q280 142 260 132 Z M262 150 Q285 142 310 150 Q285 160 262 150 Z M262 166 Q280 160 300 166" fill="#e5b89a" stroke="#2b2b2b" stroke-width="1.2"/>' +
    '<path d="M215 118 Q235 112 250 122 L250 168 Q235 170 215 160 Z" fill="#f2c14e" opacity="0.8"' + O + '/>' +
    '<ellipse cx="140" cy="125" rx="55" ry="38" fill="#f1c6c6"' + O + '/>' +
    '<ellipse cx="200" cy="130" rx="14" ry="10" fill="#e8735a"' + O + '/>' +
    '<path d="M214 130 L250 140" stroke="#e8735a" stroke-width="3"/>' +
    '<circle cx="230" cy="92" r="6" fill="#2b2b2b"/>' +
    '<path d="M40 130 Q20 150 30 200 Q50 190 60 150 Z" fill="#8a6a4a"' + O + '/>' +
    L(362, 170, 372, 250, 'nedves orrtükör:\nmegköti a\nszagokat', 'end') +
    L(280, 135, 300, 95, 'orrkagylók', 'middle') +
    L(232, 140, 200, 205, 'szaglóhám: illatérzékelő\nsejtek százmilliói', 'middle') +
    L(200, 130, 200, 30, 'szaglógumó', 'middle') +
    L(140, 125, 100, 40, 'agy', 'middle') +
    L(230, 92, 260, 30, 'szem', 'start'),
    'A kutya orrának felcímkézett metszete (vázlatos)');

  /* ---------- 9. Méhtánc ---------- */
  var p9 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fbf3e4"/>' +
    '<circle cx="80" cy="45" r="22" fill="#ffd34d"' + O + '/>' +
    '<rect x="20" y="215" width="60" height="70" fill="#d9a441"' + O + '/>' + '<path d="M20 235 L80 235 M20 255 L80 255" stroke="#8a6420" stroke-width="2"/>' +
    '<g transform="translate(260,60)"><circle cx="0" cy="0" r="10" fill="#ffd34d"' + O + '/><circle cx="-12" cy="0" r="8" fill="#ef7fa6"' + O + '/><circle cx="12" cy="0" r="8" fill="#ef7fa6"' + O + '/><circle cx="0" cy="-12" r="8" fill="#ef7fa6"' + O + '/><circle cx="0" cy="12" r="8" fill="#ef7fa6"' + O + '/></g>' +
    '<path d="M50 215 L80 45" stroke="#2b2b2b" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    '<path d="M50 215 L260 60" stroke="#2b2b2b" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    '<path d="M60 160 Q80 150 95 165" fill="none" stroke="#c0392b" stroke-width="2"/>' +
    '<rect x="200" y="120" width="180" height="170" fill="#f2c14e"' + O + '/>' +
    '<path d="M290 280 L290 130" stroke="#2b2b2b" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    '<path d="M290 230 L340 175" stroke="#c0392b" stroke-width="3"/>' +
    '<path d="M340 175 Q350 230 290 230 M340 175 Q280 170 290 230" fill="none" stroke="#2b2b2b" stroke-width="1.6" stroke-dasharray="5 3"/>' +
    '<path d="M296 222 L302 216 L308 222 L314 210 L320 206 L326 196 L332 190" fill="none" stroke="#2b2b2b" stroke-width="1.5"/>' +
    '<path d="M290 200 Q302 196 308 207" fill="none" stroke="#c0392b" stroke-width="2"/>' +
    bee(316, 202, 0.6) +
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
    return '<g transform="translate(' + x + ',' + y + ') rotate(' + r + ')"><circle cx="-6" cy="0" r="3.5" fill="#2b2b2b"/><circle cx="0" cy="0" r="2.5" fill="#2b2b2b"/><circle cx="5" cy="0" r="3" fill="#2b2b2b"/><path d="M-2 -5 L2 5 M2 -5 L-2 5 M0 -5 L0 5" stroke="#2b2b2b" stroke-width="1"/></g>';
  }
  var p10 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#eef3df"/>' +
    '<path d="M20 260 Q60 200 100 260 Z" fill="#b08a5a"' + O + '/>' + '<ellipse cx="60" cy="255" rx="8" ry="5" fill="#2b2b2b"/>' +
    '<path d="M100 245 Q160 150 230 170 Q300 190 330 90" fill="none" stroke="#e8b04b" stroke-width="14" opacity="0.6"/>' +
    '<path d="M100 245 Q160 150 230 170 Q300 190 330 90" fill="none" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="2 6"/>' +
    ant(120, 214, -55) + ant(150, 178, -40) + ant(190, 163, 0) + ant(240, 172, 10) + ant(285, 168, -50) + ant(312, 125, -70) +
    '<path d="M320 70 Q340 50 365 65 Q375 90 350 100 Q325 98 320 70 Z" fill="#ff6b6b"' + O + '/><path d="M343 55 L346 42" stroke="#5f7d36" stroke-width="3"/>' +
    L(60, 240, 40, 195, 'boly', 'middle') +
    L(170, 170, 124, 120, 'illatnyom (feromon):\naz útjelző „festék”', 'end') +
    L(350, 80, 380, 130, 'élelem', 'middle') +
    L(240, 172, 260, 230, 'hazafelé jövet\nújra illatot hagynak', 'middle') +
    L(312, 125, 250, 100, 'csáp: ezzel szagol', 'end'),
    'Hangyák illatnyomon az élelemhez');

  /* ---------- 11. Sebesség ---------- */
  function bar(y, w, c, name, val, white) {
    return '<rect x="110" y="' + y + '" width="' + w + '" height="26" fill="' + c + '"' + O + '/>' +
      T(104, y + 18, name, { s: 12, a: 'end', w: 700, c: '#1d1d1d' }) +
      T(116 + w, y + 18, val, { s: 12, a: 'start', c: '#1d1d1d' });
  }
  var p11 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fbf7ee"/>' +
    T(200, 24, 'Csúcssebesség (km/h, kerekítve)', { s: 13, a: 'middle', w: 700, c: '#1d1d1d' }) +
    bar(45, 39, '#9ad0f5', 'ember', 'kb. 44') +
    bar(85, 62, '#c99a6a', 'versenyló', 'kb. 70') +
    bar(125, 88, '#e6b450', 'gepárd', 'kb. 100') +
    bar(165, 230, '#6b7f8f', 'vándorsólyom', '') +
    '<path d="M250 160 L240 196 M262 160 L252 196" stroke="#fbf7ee" stroke-width="6"/>' +
    T(225, 214, 'több mint 300 – zuhanórepülésben', { s: 12, a: 'middle', c: '#1d1d1d' }) +
    '<line x1="110" y1="40" x2="110" y2="200" stroke="#2b2b2b" stroke-width="1.5"/>' +
    T(200, 250, 'A vándorsólyom csíkja meg van törve,', { s: 11, a: 'middle', c: '#444' }) +
    T(200, 265, 'különben nem férne ki a lapra.', { s: 11, a: 'middle', c: '#444' }),
    'Csúcssebességek összehasonlítása: ember, ló, gepárd, vándorsólyom');

  /* ---------- 12. Magasság ---------- */
  var p12 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fbf7ee"/>' +
    '<line x1="20" y1="275" x2="390" y2="275" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M30 275 L30 55" stroke="#2b2b2b" stroke-width="1"/>' +
    '<g font-size="10">' + T(26, 279, '0 m', { s: 10, a: 'end' }) + T(26, 199, '2 m', { s: 10, a: 'end' }) + T(26, 119, '4 m', { s: 10, a: 'end' }) + T(26, 59, '5,5 m', { s: 10, a: 'end' }) + '</g>' +
    '<path d="M30 195 L390 195 M30 115 L390 115" stroke="#cfcfcf" stroke-width="1" stroke-dasharray="4 4"/>' +
    /* ember 1,7 m = 68 px */
    '<circle cx="80" cy="216" r="9" fill="#f2c9a0"' + O + '/><path d="M80 225 L80 252 M80 232 L68 244 M80 232 L92 244 M80 252 L70 275 M80 252 L90 275" stroke="#2b2b2b" stroke-width="3"/>' +
    /* elefánt kb. 3,5 m = 140 px */
    '<path d="M120 275 L120 205 Q118 150 170 140 Q230 135 250 165 Q256 190 250 215 L250 275 L232 275 L230 230 L150 232 L148 275 Z" fill="#a0a4ab"' + O + '/>' +
    '<path d="M126 175 Q110 200 116 255 L106 258 Q100 200 116 170 Z" fill="#a0a4ab"' + O + '/>' +
    '<path d="M140 160 Q160 150 165 185 Q150 200 138 190 Z" fill="#8c9099"' + O + '/>' +
    /* zsiráf kb. 5,5 m = 220 px */
    '<path d="M290 275 L292 190 Q300 170 340 172 Q362 175 362 195 L362 275 L352 275 L350 210 L304 212 L302 275 Z" fill="#e6b450"' + O + '/>' +
    '<path d="M342 175 L330 75 L345 72 L356 178 Z" fill="#e6b450"' + O + '/>' +
    '<path d="M330 75 Q320 58 340 55 Q358 58 360 72 L345 76 Z" fill="#e6b450"' + O + '/>' +
    '<circle cx="306" cy="200" r="5" fill="#9c6a2a"/><circle cx="330" cy="190" r="6" fill="#9c6a2a"/><circle cx="345" cy="205" r="5" fill="#9c6a2a"/><circle cx="337" cy="120" r="4" fill="#9c6a2a"/><circle cx="342" cy="150" r="4" fill="#9c6a2a"/>' +
    L(80, 214, 80, 160, 'ember: 1,7 m', 'middle') +
    L(185, 140, 190, 100, 'afrikai elefánt:\nkb. 3,5 m', 'middle') +
    L(338, 56, 290, 40, 'zsiráf: kb. 5,5 m', 'end'),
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
      { q: 'Mit használ a denevér, hogy a sötétben is megtalálja a repülő lepkét?', options: ['Erős fényt bocsát ki', 'Ultrahang visszhangját', 'A bajuszát', 'A szaglását'], answer: 1, explain: 'A denevér ultrahangot kiált, és a visszaverődő hangból tudja, hol van a lepke.' },
      { q: 'Miért villan fel a macska szeme éjjel, ha zseblámpával rávilágítunk?', options: ['A szeme saját fényt termel', 'A retina mögötti réteg visszatükrözi a fényt', 'Mert éppen pislog', 'Mert könnyes a szeme'], answer: 1, explain: 'A fényvisszaverő réteg (tapétum) tükörként visszaveri a fényt.' },
      { q: 'Mit árul el a méh riszáló tánca a kaptár többi méhének?', options: ['Hogy merre és milyen messze van az élelem', 'Hogy hány éves a táncoló méh', 'Hogy esni fog-e az eső', 'Hogy ki a királynő'], answer: 0, explain: 'A tánc iránya a Naphoz viszonyított irányt, a riszálás hossza a távolságot jelzi.' },
      { q: 'A négy közül melyik állat éri el a legnagyobb sebességet (zuhanórepülésben)?', options: ['Gepárd', 'Versenyló', 'Vándorsólyom', 'Ember'], answer: 2, explain: 'A vándorsólyom zuhanórepülésben több mint 300 km/h-ra gyorsul; a gepárd futva kb. 100 km/h.' },
      { q: 'Mivel érzékeli a csörgőkígyó a sötétben a meleg testű egeret?', options: ['A fülével', 'A szeme és orrlyuka közötti hőérzékelő gödörrel', 'A farkán lévő csörgővel', 'A pikkelyeivel'], answer: 1, explain: 'A gödör a meleg test hősugárzását érzékeli, mint egy hőkamera.' }
    ],
    stickers: {
      read: { name: 'Gepárd', svg: '<g><circle cx="50" cy="54" r="30" fill="#e6b450" stroke="#2b2b2b" stroke-width="2"/><polygon points="26,34 30,16 42,28" fill="#e6b450" stroke="#2b2b2b" stroke-width="2"/><polygon points="74,34 70,16 58,28" fill="#e6b450" stroke="#2b2b2b" stroke-width="2"/><circle cx="40" cy="48" r="4" fill="#2b2b2b"/><circle cx="60" cy="48" r="4" fill="#2b2b2b"/><path d="M40 52 Q36 66 42 74 M60 52 Q64 66 58 74" fill="none" stroke="#2b2b2b" stroke-width="2.5"/><polygon points="45,62 55,62 50,68" fill="#2b2b2b"/><circle cx="30" cy="66" r="2.5" fill="#2b2b2b"/><circle cx="70" cy="66" r="2.5" fill="#2b2b2b"/><circle cx="50" cy="34" r="2.5" fill="#2b2b2b"/></g>' },
      quiz: { name: 'Táncoló méh', svg: '<g><ellipse cx="40" cy="36" rx="12" ry="18" fill="#e3f2fd" stroke="#2b2b2b" stroke-width="2" transform="rotate(-25 40 36)"/><ellipse cx="60" cy="36" rx="12" ry="18" fill="#e3f2fd" stroke="#2b2b2b" stroke-width="2" transform="rotate(25 60 36)"/><ellipse cx="50" cy="58" rx="24" ry="16" fill="#ffc93c" stroke="#2b2b2b" stroke-width="2"/><path d="M42 44 L42 72 M56 43 L56 73" stroke="#2b2b2b" stroke-width="5"/><circle cx="76" cy="56" r="8" fill="#2b2b2b"/></g>' }
    }
  });
})();
