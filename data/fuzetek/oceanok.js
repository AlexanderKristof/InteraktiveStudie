/* „Miért? Hogyan?” képes füzet – 5. Óceánok és tengerek (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf;
  var L = K.lab, T = K.t;
  var O = ' stroke="#2b2b2b" stroke-width="1.6"';

  function fish(x, y, s, c, flip) {
    var d = flip ? -1 : 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (d * s) + ',' + s + ')">' +
      '<ellipse cx="0" cy="0" rx="14" ry="7" fill="' + c + '"' + O + '/>' +
      '<polygon points="-13,0 -22,-7 -22,7" fill="' + c + '"' + O + '/>' +
      '<circle cx="8" cy="-2" r="1.6" fill="#1d1d1d"/></g>';
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#bfe3f5"/>' +
    '<rect x="0" y="60" width="400" height="240" fill="#5aa9d6"/>' +
    '<rect x="0" y="170" width="400" height="130" fill="#2f7fb3"/>' +
    '<path d="M0 60 Q25 50 50 60 T100 60 T150 60 T200 60 T250 60 T300 60 T350 60 T400 60" fill="none"' + O + '/>' +
    '<circle cx="340" cy="28" r="16" fill="#ffd34d"' + O + '/>' +
    /* bálna */
    '<path d="M60 120 Q120 85 200 105 Q235 112 250 122 Q262 100 285 92 Q275 118 290 140 Q262 132 248 130 Q215 150 140 148 Q80 146 60 120 Z" fill="#5c7894"' + O + '/>' +
    '<path d="M66 126 Q120 142 190 138" fill="none" stroke="#c9d6e2" stroke-width="3"/>' +
    '<circle cx="88" cy="118" r="2.5" fill="#1d1d1d"/>' +
    '<path d="M120 145 Q130 165 112 172 Q118 158 108 148 Z" fill="#5c7894"' + O + '/>' +
    /* korallok */
    '<path d="M30 300 L30 250 M30 262 L15 240 M30 270 L46 246 M15 240 L10 228 M46 246 L52 232" stroke="#e8735a" stroke-width="7" stroke-linecap="round" fill="none"/>' +
    '<ellipse cx="110" cy="292" rx="34" ry="20" fill="#d9a441"' + O + '/>' +
    '<path d="M86 290 Q98 280 110 290 Q122 280 134 290" fill="none" stroke="#8a6420" stroke-width="2"/>' +
    '<path d="M330 300 Q326 260 340 240 M352 300 Q356 262 372 246" stroke="#a564c9" stroke-width="6" stroke-linecap="round" fill="none"/>' +
    fish(220, 210, 1.2, '#ff9f1c') + fish(255, 228, 0.9, '#ffd166') + fish(300, 196, 1, '#ef476f', true) +
    '<circle cx="292" cy="80" r="3" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="298" cy="70" r="2" fill="none" stroke="#fff" stroke-width="1.5"/>',
    'Borító: bálna, halak és korallok a tengerben');

  /* ---------- 1. Kék bolygó ---------- */
  var p1 = K.svg(
    '<circle cx="105" cy="150" r="88" fill="#3d8fd1"' + O + '/>' +
    '<path d="M60 90 Q85 70 110 85 Q120 110 95 120 Q80 140 62 125 Q50 108 60 90 Z" fill="#7cbf5a"' + O + '/>' +
    '<path d="M125 150 Q150 135 165 155 Q170 185 150 205 Q132 210 128 185 Q118 168 125 150 Z" fill="#7cbf5a"' + O + '/>' +
    '<path d="M70 190 Q85 182 95 195 Q90 210 75 208 Z" fill="#7cbf5a"' + O + '/>' +
    L(80, 150, 60, 268, 'víz: kb. 71%', 'middle') +
    L(150, 175, 180, 268, 'szárazföld: kb. 29%', 'middle') +
    T(300, 40, 'A legnagyobb óceánok', { s: 14, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<rect x="215" y="58" width="170" height="20" fill="#1f6fa8"' + O + '/>' + T(220, 73, 'Csendes-óceán', { s: 12, w: 700, c: '#1d1d1d', a: 'start' }) +
    '<rect x="215" y="88" width="86" height="20" fill="#3d8fd1"' + O + '/>' + T(306, 103, 'Atlanti-óceán', { s: 12, c: '#1d1d1d', a: 'start' }) +
    '<rect x="215" y="118" width="71" height="20" fill="#5aa9d6"' + O + '/>' + T(291, 133, 'Indiai-óceán', { s: 12, c: '#1d1d1d', a: 'start' }) +
    '<rect x="215" y="148" width="23" height="20" fill="#8cc6e6"' + O + '/>' + T(243, 163, 'Déli-óceán', { s: 12, c: '#1d1d1d', a: 'start' }) +
    '<rect x="215" y="178" width="15" height="20" fill="#bfe3f5"' + O + '/>' + T(235, 193, 'Északi-sarki-óceán', { s: 12, c: '#1d1d1d', a: 'start' }) +
    T(300, 225, 'A csík hossza a terület', { s: 11, a: 'middle', c: '#444' }) + T(300, 239, 'nagyságát mutatja.', { s: 11, a: 'middle', c: '#444' }),
    'A Föld felszínének kb. 71%-a víz; az öt óceán nagyság szerint');

  /* ---------- 2. Miért sós? ---------- */
  var p2 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#e8f4fb"/>' +
    '<polygon points="0,230 70,90 140,230" fill="#9c8a74"' + O + '/>' +
    '<polygon points="60,230 120,130 190,230" fill="#b5a389"' + O + '/>' +
    '<path d="M110 190 Q150 205 170 225 Q200 248 240 250" fill="none" stroke="#3d8fd1" stroke-width="7" stroke-linecap="round"/>' +
    '<rect x="230" y="235" width="170" height="65" fill="#3d8fd1"' + O + '/>' +
    '<rect x="0" y="230" width="230" height="70" fill="#c9b48e"' + O + '/>' +
    '<path d="M120 192 Q150 205 170 225" fill="none" stroke="#3d8fd1" stroke-width="6"/>' +
    '<ellipse cx="110" cy="40" rx="45" ry="18" fill="#ffffff"' + O + '/><ellipse cx="140" cy="32" rx="30" ry="15" fill="#ffffff"' + O + '/>' +
    '<line x1="90" y1="62" x2="84" y2="78" stroke="#3d8fd1" stroke-width="2"/><line x1="110" y1="62" x2="104" y2="78" stroke="#3d8fd1" stroke-width="2"/><line x1="130" y1="60" x2="124" y2="76" stroke="#3d8fd1" stroke-width="2"/>' +
    '<circle cx="360" cy="40" r="18" fill="#ffd34d"' + O + '/>' +
    '<path d="M255 225 L255 160 M247 170 L255 158 L263 170" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M285 225 L285 150 M277 160 L285 148 L293 160" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    '<circle cx="268" cy="270" r="3" fill="#ffffff"' + O + '/><circle cx="300" cy="282" r="3" fill="#ffffff"' + O + '/><circle cx="340" cy="266" r="3" fill="#ffffff"' + O + '/><circle cx="372" cy="284" r="3" fill="#ffffff"' + O + '/>' +
    '<circle cx="150" cy="208" r="2.5" fill="#ffffff"' + O + '/><circle cx="196" cy="238" r="2.5" fill="#ffffff"' + O + '/>' +
    L(104, 76, 30, 70, 'eső', 'end') +
    L(68, 160, 60, 238, 'a kőzetekből\nsó oldódik ki', 'middle') +
    L(196, 238, 175, 262, 'a folyó elviszi\na sót a tengerbe', 'middle') +
    L(270, 165, 240, 118, 'párolgás: csak a víz\nszáll fel, a só nem', 'end') +
    L(345, 262, 345, 215, 'a só a tengerben\nmarad és gyűlik', 'middle'),
    'Hogyan kerül só a tengerbe: eső, kőzetek, folyó, párolgás');

  /* ---------- 3. A tenger emeletei ---------- */
  function zone(y, h, c) { return '<rect x="20" y="' + y + '" width="230" height="' + h + '" fill="' + c + '"' + O + '/>'; }
  var p3 = K.svg(
    zone(20, 50, '#8cd0f0') + zone(70, 50, '#4f9fd0') + zone(120, 65, '#2a6799') + zone(185, 55, '#1d4870') + zone(240, 50, '#13304d') +
    '<path d="M20 290 L70 290 L95 250 L130 290 L250 290" fill="#6b5a48"' + O + '/>' +
    fish(70, 40, 1, '#ff9f1c') + fish(130, 52, 0.8, '#ffd166', true) +
    '<ellipse cx="200" cy="45" rx="20" ry="10" fill="#6fa36a"' + O + '/><circle cx="222" cy="43" r="5" fill="#6fa36a"' + O + '/>' +
    '<path d="M60 85 Q75 75 90 85 L90 90 L60 90 Z" fill="#f4d0e8"' + O + '/><path d="M65 90 Q63 105 67 110 M75 90 Q75 108 73 114 M85 90 Q88 104 84 110" fill="none" stroke="#f4d0e8" stroke-width="1.5"/>' +
    '<path d="M140 150 Q175 128 215 145 Q228 150 236 140 L236 160 Q225 152 214 156 Q175 168 140 150 Z" fill="#6b7f8f"' + O + '/>' +
    '<ellipse cx="95" cy="215" rx="16" ry="11" fill="#3b3b4a"' + O + '/><path d="M100 205 Q110 190 118 196" fill="none" stroke="#2b2b2b" stroke-width="1.5"/><circle cx="118" cy="196" r="3.5" fill="#ffe66d"' + O + '/>' +
    '<ellipse cx="185" cy="268" rx="22" ry="10" fill="#f2c14e"' + O + '/><rect x="178" y="252" width="14" height="8" fill="#f2c14e"' + O + '/><circle cx="205" cy="268" r="4" fill="#bfe3f5"' + O + '/>' +
    L(250, 45, 268, 45, 'Napfényes zóna\n0–200 m', 'start') +
    L(250, 95, 268, 95, 'Alkonyati zóna\n200–1000 m', 'start') +
    L(250, 152, 268, 152, 'Éjféli zóna\n1000–4000 m', 'start') +
    L(250, 212, 268, 212, 'Mélységi zóna\n4000–6000 m', 'start') +
    L(250, 265, 268, 265, 'Árkok\n6000–11 000 m', 'start') +
    L(160, 148, 160, 132, 'ámbráscet', 'middle') +
    L(118, 196, 150, 196, 'horgászhal', 'start') +
    L(185, 260, 150, 236, 'tengeralattjáró', 'end'),
    'A tenger mélységi zónái a felszíntől az árkokig');

  /* ---------- 4. Horgászhal ---------- */
  var p4 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#2c5378"/>' +
    '<circle cx="250" cy="62" r="26" fill="#3c5f7a" opacity="0.6"/>' +
    '<path d="M110 160 Q115 95 190 95 Q255 98 270 150 Q275 200 220 225 Q150 245 115 205 Q105 185 110 160 Z" fill="#4a4a5e"' + O + '/>' +
    '<polygon points="112,170 60,130 72,170 60,210" fill="#4a4a5e"' + O + '/>' +
    '<path d="M268 150 Q290 165 268 200 Q248 215 225 210" fill="#8b3a4a"' + O + '/>' +
    '<path d="M266 154 L258 168 L270 172 L256 182 L268 190 L252 198" fill="none" stroke="#ffffff" stroke-width="2"/>' +
    '<circle cx="230" cy="135" r="6" fill="#ffffff"' + O + '/><circle cx="231" cy="135" r="3" fill="#1d1d1d"/>' +
    '<path d="M200 98 Q215 40 255 50" fill="none" stroke="#2b2b2b" stroke-width="3"/>' +
    '<circle cx="250" cy="62" r="9" fill="#ffe66d"' + O + '/>' +
    '<path d="M170 200 Q150 230 135 225 Q150 212 155 195 Z" fill="#5a5a70"' + O + '/>' +
    '<rect x="2" y="2" width="396" height="296" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    L(259, 62, 290, 62, 'világító csali', 'start') + T(293, 79, '(fénylő baktériumok)', { s: 11, a: 'start', c: '#1d1d1d' }) +
    L(214, 66, 160, 40, 'horgászbot\n(átalakult úszósugár)', 'end') +
    L(232, 135, 330, 115, 'apró szem', 'start') +
    L(262, 176, 330, 170, 'tűhegyes\nfogak', 'start') +
    L(255, 205, 300, 258, 'hatalmas száj:\nnagy falatot\nis lenyel', 'start') +
    L(150, 210, 110, 268, 'mellúszó', 'middle') +
    L(170, 120, 120, 70, 'sötét, sima bőr', 'end'),
    'Felcímkézett horgászhal a mélytenger sötétjében');

  /* ---------- 5. Nyomás ---------- */
  function gauge(y, t1, t2) {
    return '<circle cx="95" cy="' + y + '" r="16" fill="#ffffff"' + O + '/>' +
      '<line x1="95" y1="' + y + '" x2="' + 105 + '" y2="' + (y - 9) + '" stroke="#c0392b" stroke-width="2.5"/>' +
      T(122, y - 2, t1, { s: 12, w: 700, c: '#1d1d1d', a: 'start' }) + T(122, y + 13, t2, { s: 11, c: '#1d1d1d', a: 'start' });
  }
  var p5 = K.svg(
    '<rect x="20" y="20" width="360" height="40" fill="#bfe3f5"' + O + '/>' +
    '<rect x="20" y="60" width="360" height="225" fill="#2f7fb3"' + O + '/>' +
    '<rect x="20" y="200" width="360" height="85" fill="#1d4870"/>' +
    '<rect x="117" y="62" width="258" height="216" fill="#ffffff" opacity="0.85"/>' +
    gauge(42, 'felszín', 'a levegő nyomása: 1×') +
    gauge(95, '10 m mélyen', 'kétszeres nyomás') +
    gauge(150, '1000 m mélyen', 'kb. 100-szoros nyomás') +
    gauge(205, '10 000 m mélyen', 'kb. 1000-szeres nyomás') +
    '<polygon points="300,240 330,240 324,270 306,270" fill="#f7f3e8"' + O + '/>' +
    '<polygon points="345,256 357,256 355,270 347,270" fill="#f7f3e8"' + O + '/>' +
    L(316, 255, 260, 256, 'habpohár a felszínen', 'end') +
    L(351, 263, 360, 292, 'ugyanaz 3000 m mélyről', 'end') +
    'A víz nyomása 10 méterenként egy légköri nyomással nő');

  /* ---------- 6. Kék bálna ---------- */
  var p6 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#dff0f9"/>' +
    '<path d="M20 150 Q60 110 150 112 Q250 115 300 135 Q320 142 330 150 Q345 120 372 108 Q360 145 378 178 Q350 165 330 160 Q300 185 200 190 Q80 192 20 150 Z" fill="#6a86a3"' + O + '/>' +
    '<path d="M24 156 Q80 186 200 186" fill="none" stroke="#c9d6e2" stroke-width="4"/>' +
    '<path d="M40 168 L180 182 M45 174 L170 186 M38 162 L190 177" fill="none" stroke="#4a6680" stroke-width="1.2"/>' +
    '<path d="M24 152 L60 152" fill="none" stroke="#2b2b2b" stroke-width="1.6"/>' +
    '<path d="M28 154 L32 160 L36 154 L40 160 L44 154 L48 160 L52 154" fill="none" stroke="#3b3b3b" stroke-width="1.2"/>' +
    '<circle cx="70" cy="140" r="3" fill="#1d1d1d"/>' +
    '<ellipse cx="88" cy="114" rx="5" ry="2.5" fill="#2b2b2b"/>' +
    '<path d="M86 110 Q80 85 70 75 M90 110 Q92 82 100 72 M88 110 Q88 88 86 68" fill="none" stroke="#7fb3d5" stroke-width="2"/>' +
    '<path d="M120 185 Q130 215 108 228 Q112 205 100 188 Z" fill="#6a86a3"' + O + '/>' +
    '<path d="M270 128 L282 116 L288 132 Z" fill="#6a86a3"' + O + '/>' +
    L(88, 112, 120, 50, 'fúvólyuk (orrnyílás\na fej tetején)', 'start') +
    L(40, 157, 14, 232, 'szilák: szűrőlemezek\na krill kiszűréséhez', 'start') +
    L(150, 182, 200, 240, 'torokredők: kitágul,\nha vizet nyel', 'start') +
    L(112, 210, 70, 268, 'mellúszó', 'middle') +
    L(282, 122, 290, 80, 'kicsi hátúszó', 'middle') +
    L(360, 140, 370, 200, 'vízszintes\nfarokúszó', 'middle') +
    L(70, 140, 40, 105, 'szem', 'end'),
    'Felcímkézett kék bálna oldalnézetből');

  /* ---------- 7. Delfin ---------- */
  function arc(cx, cy, r, c) { return '<path d="M' + cx + ' ' + (cy - r) + ' Q' + (cx + r * 0.6) + ' ' + cy + ' ' + cx + ' ' + (cy + r) + '" fill="none" stroke="' + c + '" stroke-width="2.5"/>'; }
  var p7 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#cfe9f6"/>' +
    '<path d="M10 170 Q40 120 110 118 Q150 118 170 140 Q190 148 205 152 Q190 162 165 162 Q140 190 80 195 Q30 195 10 170 Z" fill="#8aa1b5"' + O + '/>' +
    '<ellipse cx="135" cy="133" rx="24" ry="13" fill="#f2c14e" opacity="0.8"' + O + '/>' +
    '<circle cx="150" cy="150" r="3" fill="#1d1d1d"/>' +
    '<path d="M168 160 Q130 172 100 170" fill="none" stroke="#c0392b" stroke-width="2.5"/>' +
    arc(220, 140, 14, '#c0392b') + arc(240, 140, 22, '#c0392b') + arc(260, 140, 30, '#c0392b') +
    fish(340, 140, 1.4, '#ff9f1c', true) +
    '<path d="M300 185 Q282 178 300 172" fill="none" stroke="#1f6fa8" stroke-width="2.5"/>' +
    '<path d="M280 192 Q256 180 280 168" fill="none" stroke="#1f6fa8" stroke-width="2.5"/>' +
    '<path d="M258 198 Q228 182 258 164" fill="none" stroke="#1f6fa8" stroke-width="2.5"/>' +
    L(135, 124, 135, 95, 'dinnye (zsírpárna)', 'middle') + T(135, 74, 'a hangot nyalábba fókuszálja', { s: 11, a: 'middle', c: '#1d1d1d' }) +
    L(240, 125, 260, 70, 'kattanások (oda)', 'start') +
    L(270, 188, 250, 250, 'visszhang (vissza)', 'middle') +
    L(120, 170, 80, 240, 'alsó állkapocs: ezen át\njut a visszhang a fülhöz', 'middle') +
    L(340, 135, 350, 95, 'hal', 'middle') +
    L(150, 150, 178, 110, 'szem', 'start'),
    'Delfin visszhangos tájékozódása (echolokáció)');

  /* ---------- 8. Korallpolip ---------- */
  var p8 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#e7f5f2"/>' +
    '<path d="M40 300 L40 220 L120 220 L120 300 Z M280 300 L280 220 L360 220 L360 300 Z" fill="#efe6d2"' + O + '/>' +
    '<path d="M130 300 L130 170 L270 170 L270 300 Z" fill="#efe6d2"' + O + '/>' +
    '<path d="M150 300 L150 190 L250 190 L250 300" fill="none" stroke="#b8a67c" stroke-width="2" stroke-dasharray="4 3"/>' +
    '<path d="M160 180 Q160 120 200 112 Q240 120 240 180 Z" fill="#f1a27a"' + O + '/>' +
    '<path d="M180 175 Q180 140 200 135 Q220 140 220 175 Z" fill="#f7d0b5"' + O + '/>' +
    '<path d="M165 125 Q140 80 150 60 M178 114 Q168 70 178 45 M200 110 Q200 65 200 38 M222 114 Q232 70 222 45 M235 125 Q260 80 250 60" fill="none" stroke="#f1a27a" stroke-width="9" stroke-linecap="round"/>' +
    '<circle cx="150" cy="60" r="3" fill="#ffffff"' + O + '/><circle cx="178" cy="45" r="3" fill="#ffffff"' + O + '/><circle cx="250" cy="60" r="3" fill="#ffffff"' + O + '/>' +
    '<ellipse cx="200" cy="112" rx="10" ry="4" fill="#8b3a3a"' + O + '/>' +
    '<circle cx="170" cy="150" r="3" fill="#7a9a3a"/><circle cx="175" cy="165" r="3" fill="#7a9a3a"/><circle cx="230" cy="150" r="3" fill="#7a9a3a"/><circle cx="226" cy="166" r="3" fill="#7a9a3a"/><circle cx="168" cy="135" r="3" fill="#7a9a3a"/>' +
    '<path d="M60 220 Q60 195 80 192 Q100 195 100 220 Z" fill="#f1a27a"' + O + '/><path d="M300 220 Q300 195 320 192 Q340 195 340 220 Z" fill="#f1a27a"' + O + '/>' +
    '<path d="M100 215 L160 178 M240 178 L300 215" fill="none" stroke="#f1a27a" stroke-width="5"/>' +
    L(178, 45, 120, 30, 'csápok', 'end') +
    L(250, 60, 275, 75, 'csalánsejtek:\napró mérges\nszigonyok', 'start') +
    L(206, 112, 300, 112, 'száj', 'start') +
    L(200, 160, 300, 142, 'gyomorüreg', 'start') +
    L(170, 150, 140, 140, 'algák a szövetben:\ncukrot adnak és színt', 'end') +
    L(140, 262, 120, 286, 'mészváz (kehely)', 'end') +
    L(330, 200, 352, 226, 'szomszéd polip', 'middle') +
    L(130, 196, 80, 175, 'közös szövet', 'end'),
    'Egy korallpolip keresztmetszete');

  /* ---------- 9. Korallzátony ---------- */
  var p9 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#7cc4e4"/>' +
    '<rect x="0" y="250" width="400" height="50" fill="#e6d3a3"' + O + '/>' +
    '<path d="M40 252 L40 200 M40 215 L22 185 M40 225 L60 190 M22 185 L18 170 M60 190 L70 175" stroke="#e8735a" stroke-width="8" stroke-linecap="round" fill="none"/>' +
    '<ellipse cx="140" cy="248" rx="40" ry="24" fill="#d9a441"' + O + '/>' +
    '<path d="M110 245 Q125 232 140 245 Q155 232 170 245 M115 256 Q140 244 165 256" fill="none" stroke="#8a6420" stroke-width="2"/>' +
    '<path d="M330 252 L330 200 M330 215 L312 188 M330 225 L350 192" stroke="#f2f2f2" stroke-width="8" stroke-linecap="round" fill="none"/>' +
    '<path d="M330 252 L330 200 M330 215 L312 188 M330 225 L350 192" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="3 3" fill="none"/>' +
    '<ellipse cx="230" cy="245" rx="22" ry="8" fill="#a564c9"' + O + '/>' +
    '<path d="M212 240 Q208 222 214 214 M222 238 Q220 216 226 208 M234 238 Q236 214 242 210 M246 240 Q252 222 250 214" fill="none" stroke="#c98ae6" stroke-width="4" stroke-linecap="round"/>' +
    '<g transform="translate(232,218)"><ellipse cx="0" cy="0" rx="12" ry="7" fill="#ff8c1a"' + O + '/><rect x="-3" y="-7" width="4" height="14" fill="#ffffff"/><polygon points="-11,0 -18,-6 -18,6" fill="#ff8c1a"' + O + '/></g>' +
    fish(260, 150, 1.6, '#45b39d', true) +
    '<g transform="translate(110,90)"><ellipse cx="0" cy="0" rx="34" ry="20" fill="#6fa36a"' + O + '/><path d="M-20 -8 L20 -8 M-26 4 L26 4 M-10 -18 L-10 18 M10 -18 L10 18" stroke="#3f6e3b" stroke-width="1.5"/><ellipse cx="40" cy="-4" rx="10" ry="8" fill="#9cc48e"' + O + '/><path d="M-20 14 L-34 30 M20 14 L34 30 M-22 -14 L-38 -24 M22 -14 L38 -26" stroke="#9cc48e" stroke-width="6" stroke-linecap="round"/></g>' +
    L(30, 205, 20, 150, 'ágas korall', 'start') +
    L(140, 235, 140, 205, 'agykorall', 'middle') +
    L(232, 218, 210, 180, 'bohóchal', 'end') +
    L(230, 248, 270, 280, 'tengerirózsa:\na bohóchal háza', 'start') +
    L(270, 150, 300, 120, 'papagájhal', 'start') +
    L(110, 75, 150, 40, 'tengeri teknős', 'start') +
    L(330, 205, 360, 160, 'kifehéredett\nkorall', 'middle'),
    'Élet egy korallzátonyon');

  /* ---------- 10. Árapály ---------- */
  var p10 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#2c5378"/>' +
    '<ellipse cx="140" cy="150" rx="105" ry="70" fill="#5aa9d6" opacity="0.9"' + O + '/>' +
    '<circle cx="140" cy="150" r="62" fill="#7cbf5a"' + O + '/>' +
    '<path d="M110 120 Q130 100 160 115 Q175 140 150 160 Q125 175 108 150 Z" fill="#5b9a3f"/>' +
    '<circle cx="345" cy="150" r="22" fill="#d7d7d7"' + O + '/><circle cx="338" cy="144" r="4" fill="#b5b5b5"/><circle cx="352" cy="158" r="3" fill="#b5b5b5"/>' +
    '<path d="M260 150 L315 150 M305 143 L317 150 L305 157" fill="none" stroke="#ffd34d" stroke-width="2.5"/>' +
    '<path d="M100 72 Q140 58 180 72 M174 66 L182 72 L174 78" fill="none" stroke="#ffffff" stroke-width="2"/>' +
    L(245, 150, 250, 205, 'dagály\n(a Hold felőli oldal)', 'start') +
    L(35, 150, 30, 230, 'dagály\n(a túlsó oldalon is!)', 'start') +
    L(140, 80, 100, 42, 'apály', 'end') +
    L(140, 220, 150, 275, 'apály', 'middle') +
    L(345, 128, 345, 95, 'Hold', 'middle') +
    L(285, 150, 290, 120, 'a Hold vonzása', 'middle') +
    L(160, 66, 230, 40, 'a Föld forog:\nnaponta kétszer dagály', 'start') +
    'Az árapály: a Hold vonzása két víztükör-dudort húz a Földön (nem méretarányos)');

  /* ---------- 11. Szökőár és vakár ---------- */
  function mini(y, moonX, moonY, big, title) {
    return T(200, y - 50, title, { s: 13, a: 'middle', w: 700, c: '#1d1d1d' }) +
      '<circle cx="40" cy="' + y + '" r="20" fill="#ffd34d"' + O + '/>' +
      '<ellipse cx="200" cy="' + y + '" rx="' + (big ? 48 : 36) + '" ry="' + (big ? 26 : 32) + '" fill="#5aa9d6"' + O + '/>' +
      '<circle cx="200" cy="' + y + '" r="22" fill="#7cbf5a"' + O + '/>' +
      '<circle cx="' + moonX + '" cy="' + moonY + '" r="10" fill="#d7d7d7"' + O + '/>';
  }
  var p11 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#2c5378"/>' +
    mini(80, 320, 80, true, 'Nap, Föld és Hold egy vonalban') +
    mini(215, 200, 278, false, 'A Hold derékszögben áll') +
    L(40, 100, 40, 117, 'Nap', 'middle') +
    L(320, 90, 320, 108, 'Hold (újhold\nvagy telihold)', 'middle') +
    L(200, 106, 200, 120, 'szökőár: nagy dagály', 'middle') +
    L(210, 278, 250, 278, 'Hold (félhold)', 'start') +
    L(236, 215, 270, 215, 'vakár:\nkisebb dagály', 'start') +
    L(40, 235, 40, 252, 'Nap', 'middle'),
    'Szökőár, amikor a Nap és a Hold egy irányba húz; vakár, amikor derékszögben (nem méretarányos)');

  /* ---------- 12. Plankton ---------- */
  var p12 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#e7f5f2"/>' +
    '<circle cx="200" cy="150" r="110" fill="#ffffff"' + O + '/>' +
    '<ellipse cx="160" cy="125" rx="40" ry="18" fill="#c8e09a"' + O + '/><path d="M125 125 L195 125 M135 115 L135 135 M150 110 L150 140 M165 108 L165 142 M180 112 L180 138" stroke="#6a8a3a" stroke-width="1.2"/>' +
    '<circle cx="245" cy="120" r="24" fill="#b8dc8a"' + O + '/><circle cx="245" cy="120" r="14" fill="none" stroke="#6a8a3a" stroke-width="1.5"/><circle cx="245" cy="120" r="5" fill="#6a8a3a"/>' +
    '<path d="M150 190 L190 170 L230 190 L190 210 Z" fill="#d7e8a8"' + O + '/>' +
    '<path d="M245 185 Q255 165 270 185 Q260 205 245 185 Z" fill="#9cc48e"' + O + '/><path d="M270 185 Q285 175 292 160" fill="none" stroke="#2b2b2b" stroke-width="1.2"/>' +
        L(140, 118, 120, 62, 'kovamoszat\n(üvegszerű héj)', 'end') +
    L(258, 112, 300, 72, 'kerek\nkovamoszat', 'start') +
    L(170, 195, 140, 255, 'szilánkos alga', 'end') +
    L(280, 190, 300, 232, 'ostoros alga\n(ostorral úszik)', 'start') +
    T(200, 285, 'mikroszkópos nagyítás – a valóságban parányiak', { s: 11, a: 'middle', c: '#1d1d1d' }),
    'Növényi plankton (fitoplankton) mikroszkóp alatt');

  S.addFuzet({
    id: 'oceanok',
    order: 5,
    title: 'Óceánok és tengerek',
    icon: '🌊',
    color: '#1f6fa8',
    blurb: 'Miért sós a tenger, hogyan világít a horgászhal, és mit csinál a Hold a dagállyal?',
    cover: cover,
    links: [
      { href: '#/lecke/foldrajz/vizburok', label: '🌊 A vízburok – földrajz lecke' },
      { href: '#/felfedezo/fold', label: '🌍 A Föld szerkezete – modell' },
      { href: '#/lecke/termeszet/allatok', label: '🐾 Az állatok – természetismeret' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Miért kék bolygó a Föld?',
        text: [
          'Ha egy űrhajós lenéz a Földre, főleg kéket lát. A Föld felszínének **kb. 71%-át víz borítja**, és ennek legnagyobb része az óceánokban hullámzik.',
          'Öt óceánt különböztetünk meg. A **Csendes-óceán** a legnagyobb: egymagában nagyobb, mint az összes szárazföld együtt! A tengerek az óceánok kisebb, a szárazföldbe benyúló részei, például a Földközi-tenger.',
          'A víz azért látszik kéknek, mert elnyeli a vörös fényt, a kék fényt pedig jobban visszaszórja. Egy pohár vízben ez nem látszik, de sok méter vízben már igen.'
        ],
        art: p1, caption: 'A Föld nagy része víz. A csíkok az öt óceán nagyságát hasonlítják össze.',
        tudtad: 'A Föld összes vizének kb. 97%-a sós tengervíz. Édesvíz alig 3%, és annak is nagy része jégben van.',
        extra: 'A Déli-óceánt (az Antarktisz körüli vizeket) csak 2000 óta tartja a Nemzetközi Hidrográfiai Szervezet ötödik óceánnak, és a határait ma sem fogadja el mindenki egységesen.'
      },
      {
        type: 'kerdes', title: 'Miért sós a tenger?',
        text: [
          'Az eső a hegyeken lefolyva a kőzetekből **apró sószemcséket old ki**. A patakok és folyók ezt a sót mind a tengerbe viszik.',
          'A tenger felszínén a nap melegétől a víz elpárolog, de **a só nem párolog el**, ott marad. Így évmilliók alatt sok só gyűlt össze.',
          'Egy liter tengervízben átlagosan kb. 35 gramm só van – ez körülbelül 7 kávéskanálnyi.'
        ],
        art: p2, caption: 'A só útja: kőzet → folyó → tenger. A párolgás csak a vizet viszi el.',
        tudtad: 'A Holt-tenger olyan sós, hogy az ember szinte magától lebeg a felszínén.',
        extra: 'A tengervíz sóinak nagy része nátrium- és kloridion (ez a konyhasó), de magnézium, szulfát, kalcium és kálium is van benne. A tengerfenék forró forrásai és a vulkánok is hoznak oldott anyagokat.'
      },
      {
        type: 'abra', title: 'A tenger emeletei',
        art: p3, caption: 'Minél mélyebbre megyünk, annál sötétebb, hidegebb lesz a víz, és annál nagyobb a nyomás.',
        text: [
          'A napfény csak kb. 200 méter mélyre jut le, ott élnek a növényi planktonok. Lejjebb egyre sötétebb lesz, 1000 méter alatt pedig már **örök éjszaka** van. A legmélyebb árkok alja több mint 10 kilométerre van a felszíntől.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan világít a horgászhal?',
        text: [
          'A mélytengerben koromsötét van. A nőstény horgászhal fején egy hosszú „horgászbot” nő, a végén pedig egy **világító csali** lóg.',
          'A csaliban parányi **fénylő baktériumok** élnek. A kíváncsi kis halak odaúsznak a fényhez – és a horgászhal hatalmas szájával egyetlen pillanat alatt bekapja őket.',
          'Ha egy élőlény maga állít elő fényt, azt **biolumineszcenciának** hívjuk. A mélyben élő állatok nagyon sokan tudnak világítani: így vadásznak, így ijesztik el az ellenséget, vagy így találnak társat.'
        ],
        art: p4, caption: 'A horgászhal teste a sötét mélységhez alkalmazkodott.',
        tudtad: 'Egyes horgászhal-fajoknál a hím sokkal kisebb a nősténynél, és egész életére hozzánő a testéhez.'
      },
      {
        type: 'kerdes', title: 'Miért nem nyomja össze őket a víz?',
        text: [
          'A víz súlya nyom mindent, ami benne van. **Minden 10 méterrel** mélyebben a nyomás eggyel nagyobb légköri nyomással nő. A legmélyebb árkok alján kb. ezerszer nagyobb a nyomás, mint a felszínen!',
          'A mélytengeri állatok testében **nincs összenyomható levegő**, ezért a nyomás nem lapítja össze őket. Testük sok vizet tartalmaz, puha és kocsonyás, belül és kívül ugyanakkora a nyomás.',
          'Az ember csak erős, vastag falú tengeralattjáróban juthat le a mélybe.'
        ],
        art: p5, caption: 'A nyomás a mélységgel nő. Egy levitt habpohár zsugorodva tér vissza.',
        tudtad: 'A kutatók néha habpoharakat kötnek a merülő eszközre: mire visszajönnek, a pohár a nyomástól gyűszű méretűre zsugorodik.'
      },
      {
        type: 'abra', title: 'A kék bálna',
        art: p6, caption: 'A kék bálna a valaha élt legnagyobb állat: akár 30 méter hosszú is lehet.',
        text: [
          'A bálna nem hal, hanem **emlős**: levegőt lélegzik, a kicsinyét megszüli és tejjel táplálja. Fogai nincsenek: a szájában lógó szilákkal szűri ki a vízből a parányi rákokat, a krillt.'
        ],
        extra: 'A bálnák két nagy csoportja: a sziláscetek (pl. kék bálna, hosszúszárnyú bálna) szűrögetnek, a fogascetek (pl. ámbráscet, delfinek, kardszárnyú delfin) vadásznak. A farokúszójuk vízszintes, és fel-le mozgatva úsznak, míg a halak farka függőleges.'
      },
      {
        type: 'kerdes', title: 'Hogyan „látnak” hanggal a delfinek?',
        text: [
          'A delfinek gyors **kattanó hangokat** adnak ki. A hang nekiütközik egy halnak, és **visszhangként** visszaverődik.',
          'A visszhangból a delfin megtudja, milyen messze van a hal, mekkora és merre úszik – még zavaros vízben is. Ezt **visszhangos tájékozódásnak** (echolokációnak) hívjuk.',
          'A delfinek fütyüléssel „beszélgetnek” is. Minden delfinnek van egy saját, jellegzetes füttye, olyan, mint egy név.'
        ],
        art: p7, caption: 'A kattanások elindulnak, a visszhang visszaérkezik.',
        tudtad: 'A hosszúszárnyú bálnák hímjei hosszú, ismétlődő dalokat énekelnek, és ezek a dalok évről évre lassan változnak.'
      },
      {
        type: 'abra', title: 'Egy korallpolip közelről',
        art: p8, caption: 'A korall nem kő és nem növény: apró állatok, polipok ezreinek telepe.',
        text: [
          'A polip csápjaival apró élőlényeket fog. A szövetében **parányi algák** laknak: napfényből cukrot készítenek, és megosztják a koralllal. Cserébe védett otthont kapnak. A polipok mészvázat építenek – ebből nő a zátony.'
        ]
      },
      {
        type: 'kerdes', title: 'Miért fontosak a korallzátonyok?',
        text: [
          'A korallzátonyok a tenger „esőerdői”. Az óceán aljzatának **kevesebb mint 1%-át** borítják, mégis a tengeri fajok kb. negyede él rajtuk vagy mellettük.',
          'Ha a víz túl meleg lesz, a polipok kilökik magukból az algákat, és **kifehérednek**. Ha a meleg sokáig tart, a korall éhezik és elpusztulhat.',
          'A zátonyok a partot is védik: megtörik a nagy hullámokat.'
        ],
        art: p9, caption: 'Egy zátony lakói. A fehér korall kifehéredett, beteg.',
        tudtad: 'Ausztrália mellett a Nagy-korallzátony több mint 2300 km hosszan húzódik – ez a világ legnagyobb, élőlények építette képződménye.'
      },
      {
        type: 'abra', title: 'Hogyan húzza a Hold a tengert?',
        art: p10, caption: 'A Hold vonzása két „vízpúpot” húz a Földön. A Föld forog alattuk, ezért a partokon kb. 12 óra 25 percenként jön dagály.',
        text: [
          'Ahol a púp van, ott **dagály** van: a víz feljön a parton. Közöttük **apály** van: a víz visszahúzódik. A túlsó oldalon is púp van, mert ott a Hold gyengébben húzza a vizet, mint a Föld közepét.'
        ],
        extra: 'A két dagálypúpot az árapálykeltő erő okozza: a Hold vonzása a Föld különböző pontjain eltérő erősségű. A dagály naponta kb. 50 perccel később érkezik, mert a Hold közben továbbhalad a pályáján.'
      },
      {
        type: 'kerdes', title: 'Mikor a legnagyobb a dagály?',
        text: [
          'A Nap is vonzza a tengert, csak gyengébben, mint a Hold. Újholdkor és teliholdkor a Nap és a Hold **egy irányba húz**: ilyenkor nagyobb a dagály és kisebb az apály. Ezt **szökőárnak** nevezzük.',
          'Félholdkor a Nap és a Hold **derékszögben** húz, a két hatás kicsit gyengíti egymást. Ez a kisebb árapály a **vakár**.',
          'Figyelem: a földrengés okozta óriáshullám neve **cunami** – annak semmi köze az árapályhoz!'
        ],
        art: p11, caption: 'Fent: szökőár. Lent: vakár. (A rajz nem méretarányos.)',
        tudtad: 'Kanadában, a Fundy-öbölben a dagály és az apály között akár 16 méter is lehet a vízszint különbsége – ez egy ötemeletes ház magassága!'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '⛰️', t: 'A legmélyebb pont, a Mariana-árokban levő Challenger-mélység kb. 10 900 m mély. Ha a Mount Everestet (8849 m) beletennénk, a csúcsa felett még 2 km víz lenne.' },
          { icon: '🐋', t: 'Az ámbráscet több mint 2 kilométer mélyre is lemerül, és egy órán át is a víz alatt maradhat, hogy óriás tintahalra vadásszon.' },
          { icon: '🌿', t: 'A tengerek parányi növényi planktonjai termelik a Föld oxigénjének kb. felét. Minden második lélegzetünket nekik köszönhetjük!' },
          { icon: '♻️', t: 'Sok műanyag szemét a tengerbe kerül, és a teknősök medúzának nézik a zacskókat. Amit mi tehetünk: kevesebb eldobható műanyag, és szemét soha ne maradjon a parton.' }
        ],
        art: p12
      }
    ],
    quiz: [
      { q: 'Melyik a legnagyobb óceán a Földön?', options: ['Atlanti-óceán', 'Indiai-óceán', 'Csendes-óceán', 'Északi-sarki-óceán'], answer: 2, explain: 'A Csendes-óceán a legnagyobb – nagyobb, mint az összes szárazföld együtt.' },
      { q: 'Mi okozza elsősorban a tenger árapályát (a dagályt és az apályt)?', options: ['A szél', 'A Hold vonzása', 'A halak úszása', 'A folyók vize'], answer: 1, explain: 'A Hold vonzása két vízpúpot húz a Földön; a Nap kisebb mértékben segít.' },
      { q: 'A bálnák emlősök. Hogyan jutnak levegőhöz?', options: ['Kopoltyúval szűrik ki a vízből', 'A felszínen a fejük tetején lévő fúvólyukon lélegeznek be', 'A bőrükön keresztül', 'Egyáltalán nem kell levegő nekik'], answer: 1, explain: 'A bálnák tüdővel lélegeznek, ezért fel kell jönniük a felszínre; a fúvólyuk az orrnyílásuk.' },
      { q: 'Kik laknak a korallpolipok szövetében, és adnak nekik táplálékot és színt?', options: ['Parányi algák', 'Bohóchalak', 'Rákok', 'Medúzák'], answer: 0, explain: 'Az algák napfényből cukrot készítenek a korallnak. Ha a víz túl meleg, a korall kilöki őket és kifehéredik.' },
      { q: 'Mire használja a horgászhal a fején lógó világító csalit?', options: ['Hogy lásson a sötétben olvasni', 'Hogy magához csalogassa a zsákmányt', 'Hogy melegen tartsa magát', 'Hogy jelezze a hajóknak, hol van'], answer: 1, explain: 'A kis halak odaúsznak a fényhez, a horgászhal pedig bekapja őket.' }
    ],
    stickers: {
      read: { name: 'Kék bálna', svg: '<g><path d="M12 52 Q30 34 58 38 Q70 40 76 46 Q82 34 92 30 Q88 46 94 60 Q84 54 76 54 Q64 66 40 66 Q20 66 12 52 Z" fill="#6a86a3" stroke="#2b2b2b" stroke-width="2"/><path d="M14 55 Q30 64 50 64" fill="none" stroke="#c9d6e2" stroke-width="3"/><circle cx="24" cy="49" r="2" fill="#1d1d1d"/><path d="M30 36 Q26 24 20 20 M32 36 Q34 22 40 18" fill="none" stroke="#7fb3d5" stroke-width="2.5"/></g>' },
      quiz: { name: 'Korallzátony', svg: '<g><rect x="10" y="74" width="80" height="12" fill="#e6d3a3" stroke="#2b2b2b" stroke-width="1.5"/><path d="M30 76 L30 46 M30 56 L18 36 M30 62 L44 40" stroke="#e8735a" stroke-width="6" stroke-linecap="round" fill="none"/><ellipse cx="66" cy="72" rx="18" ry="12" fill="#d9a441" stroke="#2b2b2b" stroke-width="1.5"/><g transform="translate(64,40)"><ellipse cx="0" cy="0" rx="10" ry="6" fill="#ff8c1a" stroke="#2b2b2b" stroke-width="1.5"/><rect x="-2" y="-6" width="3" height="12" fill="#fff"/><polygon points="-9,0 -15,-5 -15,5" fill="#ff8c1a" stroke="#2b2b2b" stroke-width="1.5"/></g></g>' }
    }
  });
})();
