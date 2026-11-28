/* „Miért? Hogyan?” képes füzet – 7. Feltalálások (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf;
  var L = K.lab, T = K.t;
  var O = ' stroke="#2b2b2b" stroke-width="1.6"';

  /* ---------- Borító ---------- */
  var cover = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fdf1d8"/>' +
    /* kerék */
    '<circle cx="85" cy="200" r="55" fill="#c99a6a"' + O + '/><circle cx="85" cy="200" r="45" fill="#fdf1d8"' + O + '/>' +
    '<path d="M85 155 L85 245 M40 200 L130 200 M53 168 L117 232 M53 232 L117 168" stroke="#8a6a4a" stroke-width="5"/>' +
    '<circle cx="85" cy="200" r="10" fill="#8a6a4a"' + O + '/>' +
    /* izzó */
    '<circle cx="200" cy="90" r="45" fill="#fff4b0"' + O + '/><rect x="185" y="130" width="30" height="28" fill="#b5b5b5"' + O + '/>' +
    '<path d="M190 140 L210 140 M190 148 L210 148" stroke="#2b2b2b" stroke-width="1.5"/>' +
    '<path d="M190 125 L193 95 L198 85 L202 95 L207 85 L210 95 L210 125" fill="none" stroke="#e07a2a" stroke-width="2"/>' +
    '<path d="M200 30 L200 15 M150 50 L140 40 M250 50 L260 40 M140 90 L125 90 M260 90 L275 90" stroke="#e0a020" stroke-width="3" stroke-linecap="round"/>' +
    /* Rubik-kocka */
    '<polygon points="270,200 320,175 370,200 320,225" fill="#ffffff"' + O + '/>' +
    '<polygon points="270,200 320,225 320,285 270,260" fill="#e74c3c"' + O + '/>' +
    '<polygon points="320,225 370,200 370,260 320,285" fill="#3d8fd1"' + O + '/>' +
    '<path d="M287 192 L337 217 M303 184 L353 209 M287 208 L337 183 M303 216 L353 191 M270 220 L320 245 M270 240 L320 265 M287 208 L287 268 M303 216 L303 276 M320 245 L370 220 M320 265 L370 240 M337 217 L337 277 M353 209 L353 269" stroke="#2b2b2b" stroke-width="1.5"/>' +
    /* golyóstoll */
    '<g transform="rotate(-30 200 230)"><rect x="140" y="222" width="110" height="14" fill="#3d8fd1"' + O + '/><polygon points="250,222 270,229 250,236" fill="#d7d7d7"' + O + '/><rect x="130" y="222" width="12" height="14" fill="#2b2b2b"/></g>',
    'Borító: kerék, izzólámpa, bűvös kocka és golyóstoll');

  /* ---------- 2. Kerék ---------- */
  var p2 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fdf7ea"/>' +
    T(95, 30, 'Tömör korongkerék', { s: 13, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<circle cx="95" cy="140" r="70" fill="#c99a6a"' + O + '/>' +
    '<path d="M35 115 L155 115 M30 145 L160 145 M38 175 L152 175" stroke="#8a6a4a" stroke-width="1.5"/>' +
    '<rect x="85" y="130" width="20" height="20" fill="#5a4030"' + O + '/>' +
    T(290, 30, 'Küllős kerék', { s: 13, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<circle cx="290" cy="140" r="70" fill="#6b6b6b"' + O + '/><circle cx="290" cy="140" r="60" fill="#fdf7ea"' + O + '/>' +
    '<path d="M290 80 L290 200 M230 140 L350 140 M248 98 L332 182 M248 182 L332 98" stroke="#a07850" stroke-width="5"/>' +
    '<circle cx="290" cy="140" r="14" fill="#a07850"' + O + '/>' +
    '<rect x="200" y="135" width="180" height="10" fill="#5a4030"' + O + '/>' +
    '<circle cx="290" cy="140" r="5" fill="#2b2b2b"/>' +
    L(60, 120, 45, 240, 'fadeszkákból\nösszeillesztve', 'middle') +
    L(95, 140, 140, 255, 'tengelynyílás', 'middle') +
    L(345, 165, 360, 240, 'abroncs\n(külső pánt)', 'middle') +
    L(310, 115, 360, 60, 'küllő', 'start') +
    L(290, 150, 270, 250, 'kerékagy', 'middle') +
    L(215, 140, 200, 70, 'tengely', 'middle'),
    'A tömör korongkerék és a könnyebb küllős kerék részei');

  /* ---------- 3. Nyomdagép ---------- */
  var p3 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fdf7ea"/>' +
    '<rect x="70" y="20" width="18" height="260" fill="#8a6a4a"' + O + '/><rect x="232" y="20" width="18" height="260" fill="#8a6a4a"' + O + '/>' +
    '<rect x="60" y="20" width="200" height="24" fill="#a07850"' + O + '/>' +
    '<rect x="88" y="150" width="144" height="16" fill="#a07850"' + O + '/>' +
    '<rect x="150" y="44" width="20" height="70" fill="#c9b8a0"' + O + '/>' +
    '<path d="M150 54 L170 62 M150 66 L170 74 M150 78 L170 86 M150 90 L170 98 M150 102 L170 110" stroke="#2b2b2b" stroke-width="1.3"/>' +
    '<rect x="110" y="114" width="100" height="14" fill="#8a6a4a"' + O + '/>' +
    '<path d="M170 80 L260 70" stroke="#5a4030" stroke-width="6" stroke-linecap="round"/>' +
    '<rect x="100" y="134" width="120" height="8" fill="#ffffff"' + O + '/>' +
    '<rect x="105" y="142" width="110" height="8" fill="#3b3b3b"/>' +
    '<rect x="270" y="200" width="110" height="80" fill="#ffffff"' + O + '/>' +
    T(325, 222, 'ABC', { s: 18, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<rect x="282" y="232" width="20" height="26" fill="#b5b5b5"' + O + '/>' + T(292, 252, 'A', { s: 16, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<rect x="306" y="232" width="20" height="26" fill="#b5b5b5"' + O + '/>' + T(316, 252, 'Ɐ', { s: 16, a: 'middle', w: 700, c: '#1d1d1d' }) +
    T(325, 274, 'fémbetűk (tükörírás)', { s: 10, a: 'middle', c: '#1d1d1d' }) +
    '<ellipse cx="30" cy="250" rx="18" ry="10" fill="#3b3b3b"' + O + '/><rect x="26" y="200" width="8" height="45" fill="#a07850"' + O + '/>' +
    L(160, 70, 120, 60, 'csavarorsó', 'end') +
    L(250, 72, 300, 50, 'kar: ezzel\nhúzzák le', 'start') +
    L(160, 121, 300, 110, 'nyomólap', 'start') +
    L(104, 135, 40, 95, 'papírív', 'middle') +
    L(200, 146, 300, 150, 'kiszedett sor\nfémbetűkből', 'start') +
    L(30, 205, 50, 175, 'festékező\nlabda', 'start'),
    'Egy korai könyvnyomtató prés felcímkézve');

  /* ---------- 4. Jedlik motorja ---------- */
  var p4 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fdf7ea"/>' +
    '<rect x="60" y="250" width="280" height="16" fill="#a07850"' + O + '/>' +
    '<path d="M110 250 L110 120 Q110 80 150 80 L250 80 Q290 80 290 120 L290 250" fill="none" stroke="#9a9a9a" stroke-width="16"/>' +
    '<path d="M102 140 L118 140 M102 155 L118 155 M102 170 L118 170 M102 185 L118 185 M102 200 L118 200 M282 140 L298 140 M282 155 L298 155 M282 170 L298 170 M282 185 L298 185 M282 200 L298 200" stroke="#c46a2a" stroke-width="3"/>' +
    '<line x1="200" y1="100" x2="200" y2="250" stroke="#2b2b2b" stroke-width="3"/>' +
    '<rect x="140" y="150" width="120" height="30" rx="6" fill="#d9a441"' + O + '/>' +
    '<path d="M150 155 L150 175 M160 155 L160 175 M170 155 L170 175 M230 155 L230 175 M240 155 L240 175 M250 155 L250 175" stroke="#8a4a1a" stroke-width="2"/>' +
    '<rect x="190" y="205" width="20" height="16" fill="#c46a2a"' + O + '/><line x1="200" y1="205" x2="200" y2="221" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M175 213 L190 213 M210 213 L225 213" stroke="#2b2b2b" stroke-width="3"/>' +
    '<rect x="20" y="200" width="36" height="50" fill="#5aa9d6"' + O + '/><rect x="30" y="192" width="6" height="8" fill="#2b2b2b"/><rect x="42" y="192" width="6" height="8" fill="#2b2b2b"/>' +
    '<path d="M33 192 Q33 170 120 200 L175 213 M45 192 Q60 280 225 213" fill="none" stroke="#c0392b" stroke-width="1.8"/>' +
    '<path d="M215 120 Q245 130 240 150 M236 142 L240 152 L248 145" fill="none" stroke="#2b2b2b" stroke-width="1.6"/>' +
    L(250, 80, 300, 45, 'állórész:\nelektromágnes', 'start') +
    L(250, 165, 330, 180, 'forgórész:\ntekercs', 'start') +
    L(200, 213, 260, 235, 'kommutátor:\náramfordító', 'start') +
    L(180, 213, 140, 236, 'kefék\n(érintkezők)', 'end') +
    L(38, 200, 30, 160, 'elem', 'middle') +
    L(200, 110, 160, 50, 'forgó tengely', 'middle'),
    'Egy egyszerű egyenáramú villanymotor részei – Jedlik motorjában is megvoltak');

  /* ---------- 5. Transzformátor ---------- */
  var p5 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fdf7ea"/>' +
    '<path d="M110 60 L290 60 L290 240 L110 240 Z M140 90 L260 90 L260 210 L140 210 Z" fill="#9a9a9a" fill-rule="evenodd"' + O + '/>' +
    '<path d="M98 100 L152 100 M98 112 L152 112 M98 124 L152 124 M98 136 L152 136 M98 148 L152 148 M98 160 L152 160 M98 172 L152 172 M98 184 L152 184 M98 196 L152 196" stroke="#c46a2a" stroke-width="5"/>' +
    '<path d="M248 120 L302 120 M248 140 L302 140 M248 160 L302 160 M248 180 L302 180" stroke="#3d8fd1" stroke-width="5"/>' +
    '<path d="M98 100 L40 100 M98 196 L40 196" stroke="#c46a2a" stroke-width="2.5"/>' +
    '<path d="M302 120 L360 120 M302 180 L360 180" stroke="#3d8fd1" stroke-width="2.5"/>' +
    '<path d="M30 130 Q38 120 46 130 T62 130" fill="none" stroke="#2b2b2b" stroke-width="2"/><path d="M338 145 Q346 138 354 145 T370 145" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    L(200, 60, 200, 30, 'zárt vasmag', 'middle') +
    L(125, 160, 70, 250, 'első tekercs:\nsok menet', 'middle') +
    L(275, 170, 320, 250, 'második tekercs:\nkevés menet', 'middle') +
    L(40, 100, 40, 45, 'nagy feszültség be', 'start') +
    L(360, 120, 360, 45, 'kisebb feszültség ki', 'end') +
    L(46, 134, 46, 220, 'váltakozó áram', 'middle'),
    'A zárt vasmagos transzformátor részei');

  /* ---------- 6. Kandó-mozdony ---------- */
  var p6 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#e9f2f8"/>' +
    '<line x1="0" y1="40" x2="400" y2="40" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M30 20 L30 260 M370 20 L370 260" stroke="#7a7a7a" stroke-width="6"/>' +
    '<path d="M150 110 L180 60 L220 60 L250 110" fill="none" stroke="#2b2b2b" stroke-width="2.5"/><path d="M175 40 L225 40" stroke="#2b2b2b" stroke-width="5"/>' +
    '<path d="M70 110 L330 110 L345 140 L345 220 L55 220 L55 140 Z" fill="#7a3b2e"' + O + '/>' +
    '<rect x="75" y="125" width="40" height="30" fill="#bfe3f5"' + O + '/><rect x="285" y="125" width="40" height="30" fill="#bfe3f5"' + O + '/>' +
    '<rect x="135" y="130" width="60" height="70" fill="#d9a441"' + O + '/><rect x="205" y="130" width="60" height="70" fill="#9a9a9a"' + O + '/>' +
    '<circle cx="110" cy="230" r="18" fill="#3b3b3b"' + O + '/><circle cx="170" cy="230" r="18" fill="#3b3b3b"' + O + '/><circle cx="230" cy="230" r="18" fill="#3b3b3b"' + O + '/><circle cx="290" cy="230" r="18" fill="#3b3b3b"' + O + '/>' +
    '<path d="M110 230 L290 230" stroke="#9a9a9a" stroke-width="4"/>' +
    '<rect x="0" y="248" width="400" height="8" fill="#6b6b6b"' + O + '/>' +
    L(360, 40, 345, 70, 'felsővezeték', 'end') +
    L(200, 50, 120, 70, 'áramszedő', 'end') +
    L(165, 165, 160, 262, 'fázisváltó: átalakítja\naz áramot a motornak', 'middle') +
    L(235, 165, 290, 272, 'villanymotor', 'middle') +
    L(345, 252, 392, 285, 'sín', 'end') +
    L(100, 240, 40, 265, 'hajtott kerék', 'middle'),
    'Villamos mozdony felcímkézve, Kandó-féle fázisváltóval (vázlatos)');

  /* ---------- 7. Telefonközpont ---------- */
  function phone(x, y) {
    return '<rect x="' + (x - 18) + '" y="' + (y - 12) + '" width="36" height="24" rx="5" fill="#3b3b3b"' + O + '/>' +
      '<path d="M' + (x - 20) + ' ' + (y - 14) + ' Q' + x + ' ' + (y - 26) + ' ' + (x + 20) + ' ' + (y - 14) + '" fill="none" stroke="#3b3b3b" stroke-width="6" stroke-linecap="round"/>';
  }
  var p7 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fdf7ea"/>' +
    phone(50, 60) + phone(50, 150) + phone(50, 240) + phone(350, 60) + phone(350, 150) + phone(350, 240) +
    '<rect x="140" y="80" width="120" height="140" fill="#a07850"' + O + '/>' +
    '<circle cx="165" cy="105" r="5" fill="#2b2b2b"/><circle cx="165" cy="150" r="5" fill="#2b2b2b"/><circle cx="165" cy="195" r="5" fill="#2b2b2b"/>' +
    '<circle cx="235" cy="105" r="5" fill="#2b2b2b"/><circle cx="235" cy="150" r="5" fill="#2b2b2b"/><circle cx="235" cy="195" r="5" fill="#2b2b2b"/>' +
    '<path d="M70 60 L165 105 M70 150 L165 150 M70 240 L165 195 M330 60 L235 105 M330 150 L235 150 M330 240 L235 195" stroke="#2b2b2b" stroke-width="1.5"/>' +
    '<path d="M165 105 Q200 170 235 195" fill="none" stroke="#c0392b" stroke-width="3"/>' +
    '<circle cx="200" cy="255" r="12" fill="#f2c9a0"' + O + '/><path d="M200 267 L200 290 M200 275 L180 262 M200 275 L220 262" stroke="#2b2b2b" stroke-width="3"/>' +
    L(50, 50, 90, 25, 'előfizető (hívó)', 'start') +
    L(350, 230, 330, 285, 'előfizető (hívott)', 'end') +
    L(118, 83, 105, 120, 'vezeték', 'middle') +
    L(260, 90, 300, 100, 'kapcsolótábla', 'start') +
    L(200, 160, 290, 32, 'dugaszos zsinór:\nösszeköti a két vonalat', 'middle') +
    L(188, 255, 120, 268, 'kezelő', 'end'),
    'Kézi telefonközpont: a kezelő zsinórral köti össze a hívót és a hívottat');

  /* ---------- 8. Izzólámpa ---------- */
  var p8 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fdf7ea"/>' +
    '<path d="M200 20 Q270 20 275 90 Q278 140 235 175 L235 200 L165 200 L165 175 Q122 140 125 90 Q130 20 200 20 Z" fill="#fffbe0"' + O + '/>' +
    '<path d="M185 190 L185 110 M215 190 L215 110" stroke="#7a7a7a" stroke-width="2"/>' +
    '<path d="M185 110 L190 95 L195 110 L200 95 L205 110 L210 95 L215 110" fill="none" stroke="#e07a2a" stroke-width="2.5"/>' +
    '<path d="M200 190 L200 125 M193 125 L207 125" stroke="#9a9a9a" stroke-width="1.5"/>' +
    '<rect x="165" y="200" width="70" height="50" fill="#b5b5b5"' + O + '/>' +
    '<path d="M165 210 L235 216 M165 222 L235 228 M165 234 L235 240" stroke="#2b2b2b" stroke-width="1.5"/>' +
    '<path d="M175 250 L225 250 L215 265 L185 265 Z" fill="#3b3b3b"' + O + '/><rect x="193" y="265" width="14" height="8" fill="#c46a2a"' + O + '/>' +
    L(190, 100, 110, 40, 'izzószál\n(volfrám)', 'end') +
    L(255, 60, 330, 25, 'üvegbura', 'start') +
    L(215, 150, 300, 140, 'tartóhuzalok', 'start') +
    L(150, 120, 60, 90, 'semleges gáz\n(nem ég el a szál)', 'middle') +
    L(170, 225, 150, 235, 'menetes foglalat', 'end') +
    L(200, 270, 280, 285, 'talpérintkező', 'start'),
    'Egy izzólámpa felcímkézve');

  /* ---------- 9. Paprika ---------- */
  var p9 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fdf7ea"/>' +
    '<path d="M150 70 Q90 80 90 150 Q92 230 150 270 Q200 290 250 270 Q308 230 310 150 Q310 80 250 70 Q200 60 150 70 Z" fill="#d63a2a"' + O + '/>' +
    '<path d="M160 90 Q115 100 115 155 Q118 220 160 250 Q200 265 240 250 Q282 220 285 155 Q285 100 240 90 Q200 80 160 90 Z" fill="#fbe3cf"' + O + '/>' +
    '<path d="M200 95 Q190 140 200 190 Q210 140 200 95 Z" fill="#f2e6b0"' + O + '/>' +
    '<ellipse cx="190" cy="140" rx="4" ry="6" fill="#f2c14e"' + O + '/><ellipse cx="210" cy="130" rx="4" ry="6" fill="#f2c14e"' + O + '/><ellipse cx="205" cy="160" rx="4" ry="6" fill="#f2c14e"' + O + '/><ellipse cx="193" cy="170" rx="4" ry="6" fill="#f2c14e"' + O + '/>' +
    '<path d="M200 68 Q195 40 210 25" fill="none" stroke="#4f8a3a" stroke-width="8" stroke-linecap="round"/>' +
    '<g transform="translate(345,240)"><polygon points="0,-18 16,-9 16,9 0,18 -16,9 -16,-9" fill="#e8f4fb"' + O + '/><polygon points="0,-8 7,-4 7,4 0,8 -7,4 -7,-4" fill="#ffffff"' + O + '/></g>' +
    L(296, 150, 312, 120, 'húsos\ntermésfal:\nsok C-vitamin', 'start') +
    L(200, 140, 120, 30, 'magház', 'middle') +
    L(205, 160, 60, 200, 'magok', 'end') +
    L(205, 30, 280, 30, 'kocsány', 'start') +
    L(120, 230, 60, 260, 'héj', 'end') +
    L(345, 222, 345, 200, 'C-vitamin kristály', 'middle'),
    'Paprika keresztmetszete: a húsos termésfal nagyon sok C-vitamint tartalmaz');

  /* ---------- 10. Golyóstoll ---------- */
  var p10 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fdf7ea"/>' +
    '<rect x="30" y="120" width="270" height="40" rx="8" fill="#d7eefa"' + O + '/>' +
    '<rect x="40" y="132" width="240" height="16" fill="#ffffff"' + O + '/>' +
    '<rect x="150" y="133" width="130" height="14" fill="#2a4aa0"/>' +
    '<polygon points="300,124 340,136 340,144 300,156" fill="#b5b5b5"' + O + '/>' +
    '<polygon points="280,134 335,138 335,142 280,146" fill="#9a9a9a"' + O + '/>' +
    '<circle cx="344" cy="140" r="5" fill="#d7d7d7"' + O + '/>' +
    '<rect x="20" y="118" width="14" height="44" rx="4" fill="#2a4aa0"' + O + '/>' +
    '<circle cx="60" cy="140" r="2" fill="#2b2b2b"/>' +
    '<g transform="translate(300,230)"><circle cx="0" cy="0" r="34" fill="#d7d7d7"' + O + '/><path d="M-34 0 L34 0" stroke="#2a4aa0" stroke-width="0"/>' +
    '<path d="M-28 -20 Q0 -34 28 -20" fill="none" stroke="#2a4aa0" stroke-width="6"/><line x1="-50" y1="34" x2="50" y2="34" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M-20 30 Q0 40 20 30" fill="none" stroke="#2a4aa0" stroke-width="3"/></g>' +
    '<path d="M344 146 L310 196" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="3 3"/>' +
    L(344, 140, 370, 100, 'golyó', 'middle') +
    L(320, 140, 320, 95, 'hegy: foglalat', 'end') +
    L(210, 140, 210, 80, 'sűrű, gyorsan száradó\npaszta (tinta)', 'middle') +
    L(90, 140, 90, 90, 'tintacső', 'middle') +
    L(60, 145, 40, 205, 'kis lyuk: levegő jut be,\nígy a tinta lecsúszhat', 'start') +
    L(250, 158, 250, 190, 'tolltest', 'middle') +
    L(268, 215, 262, 245, 'a golyó forog: felül\nfestékes lesz, alul a\npapírra görgeti', 'end'),
    'A golyóstoll felcímkézett metszete és a forgó golyó nagyítva');

  /* ---------- 11. Rubik-kocka ---------- */
  var p11 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fdf7ea"/>' +
    '<polygon points="140,80 220,45 300,80 220,115" fill="#ffffff"' + O + '/>' +
    '<polygon points="140,80 220,115 220,235 140,200" fill="#e74c3c"' + O + '/>' +
    '<polygon points="220,115 300,80 300,200 220,235" fill="#3d8fd1"' + O + '/>' +
    '<path d="M167 68 L247 103 M193 57 L273 92 M167 92 L247 57 M193 103 L273 68" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M140 120 L220 155 M140 160 L220 195 M167 92 L167 212 M193 103 L193 223" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M220 155 L300 120 M220 195 L300 160 M247 103 L247 223 M273 92 L273 212" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M310 160 Q340 180 325 215 M318 210 L325 217 L333 208" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    L(180, 155, 134, 120, 'középső elem: mindig\nugyanott marad', 'end') +
    L(232, 96, 300, 30, 'élelem: 2 színe van', 'middle') +
    L(150, 195, 90, 240, 'sarokelem: 3 színe van', 'middle') +
    L(260, 82, 340, 70, 'fehér lap', 'start') +
    L(285, 175, 360, 250, 'a rétegek\nelfordíthatók', 'middle') +
    L(220, 235, 220, 270, 'belül: kereszt alakú tengely tartja', 'middle'),
    'A bűvös kocka elemei');

  /* ---------- 12. Okostelefon ---------- */
  var p12 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#fdf7ea"/>' +
    '<rect x="140" y="20" width="120" height="260" rx="16" fill="#3b3b3b"' + O + '/>' +
    '<rect x="150" y="45" width="100" height="200" rx="4" fill="#9ad0f5"' + O + '/>' +
    '<rect x="160" y="140" width="80" height="70" fill="#7cbf5a"' + O + '/>' +
    '<rect x="172" y="60" width="56" height="30" fill="#2b2b2b"' + O + '/><path d="M176 64 L224 64 M176 70 L224 70 M176 76 L224 76 M176 82 L224 82" stroke="#d9a441" stroke-width="1"/>' +
    '<rect x="178" y="100" width="44" height="30" fill="#6b6b6b"' + O + '/>' +
    '<circle cx="230" cy="32" r="5" fill="#1d1d1d"' + O + '/>' +
    '<rect x="180" y="28" width="30" height="5" rx="2" fill="#1d1d1d"/>' +
    '<rect x="185" y="262" width="30" height="5" rx="2" fill="#1d1d1d"/>' +
    '<path d="M150 230 L250 230" stroke="#c46a2a" stroke-width="3"/>' +
    L(200, 175, 80, 180, 'akkumulátor', 'end') +
    L(200, 75, 310, 70, 'processzor:\na „agya”', 'start') +
    L(200, 115, 310, 120, 'GPS, mozgás-\nérzékelők', 'start') +
    L(230, 32, 300, 25, 'kamera', 'start') +
    L(195, 30, 100, 25, 'hangszóró', 'end') +
    L(200, 265, 300, 280, 'mikrofon', 'start') +
    L(160, 230, 80, 240, 'antenna', 'end') +
    L(150, 120, 135, 110, 'érintőképernyő', 'end'),
    'Okostelefon belseje felcímkézve (vázlatos)');

  S.addFuzet({
    id: 'feltalalasok',
    order: 7,
    title: 'Feltalálások',
    icon: '💡',
    color: '#b5651d',
    blurb: 'A keréktől az okostelefonig – és a magyar feltalálók: Jedlik, Kandó, Bíró, Rubik és a többiek.',
    cover: cover,
    links: [
      { href: '#/felfedezo/villanymotor', label: '⚙️ A villanymotor – modell' },
      { href: '#/felfedezo/okostelefon', label: '📱 Az okostelefon – modell' },
      { href: '#/felfedezo/tranzisztor', label: '🔌 A tranzisztor – modell' },
      { href: '#/lecke/fizika/elektromossag', label: '⚡ Elektromosság – fizika lecke' }
    ],
    pages: [
      {
        type: 'idovonal', title: 'A kerékről az okostelefonig',
        text: ['Egy találmány mindig valami régire épül. Nézd meg, hogyan követték egymást a nagy ötletek!'],
        items: [
          { y: 'i. e. 3500 körül', t: 'Megjelenik a kerék (fazekaskorong, majd szekér)' },
          { y: 'i. sz. 105 körül', t: 'Papír Kínában (a hagyomány Caj Lunnak tulajdonítja)' },
          { y: '1450 körül', t: 'Gutenberg nyomtatása mozgatható fémbetűkkel' },
          { y: '1769', t: 'James Watt szabadalmaztatja továbbfejlesztett gőzgépét' },
          { y: '1827–28', t: 'Jedlik Ányos villanymotorja' },
          { y: '1876', t: 'Bell szabadalmaztatja a telefont' },
          { y: '1885', t: 'A Ganz gyár mérnökei: transzformátor' },
          { y: '1903', t: 'A Wright fivérek motoros repülőgépe felszáll' },
          { y: '1938', t: 'Bíró László golyóstoll-szabadalma' },
          { y: '1974', t: 'Rubik Ernő megépíti a bűvös kockát' },
          { y: '2007', t: 'Az érintőképernyős okostelefonok elterjedése kezdődik' }
        ],
        extra: 'A feltalálás (valami új eszköz létrehozása) és a felfedezés (valami már létező dolog megismerése) nem ugyanaz. A C-vitamint például felfedezték, a golyóstollat feltalálták.'
      },
      {
        type: 'kerdes', title: 'Miért olyan fontos a kerék?',
        text: [
          'A kerék előtt a nehéz terhet vonszolni vagy cipelni kellett. A kereket kb. **5500 éve** kezdték használni: először a fazekasok korongjaként, aztán a szekereken.',
          'A titok nem is maga a kerék, hanem a **tengely**: a kerék a tengely körül forog, és így sokkal kisebb a súrlódás, mint ha a terhet húznánk a földön.',
          'Az első kerekek **tömör fa korongok** voltak. Később feltalálták a könnyebb **küllős kereket** – ezzel gyorsabbak lettek a kocsik.'
        ],
        art: p2, caption: 'Balra a régi tömör korongkerék, jobbra a könnyebb küllős kerék.',
        tudtad: 'Az egyik legrégebbi ismert fakereket Szlovéniában, egy Ljubljana melletti mocsárban találták meg: kb. 5000 éves.'
      },
      {
        type: 'kerdes', title: 'Hogyan lett egy könyvből sok könyv?',
        text: [
          'Régen minden könyvet **kézzel másoltak**: egyetlen könyv elkészítése hónapokig tartott.',
          '1450 körül Johannes Gutenberg Mainzban kitalálta, hogy **apró fémbetűkből** rakja ki a sorokat. A betűket befestékezte, papírt tett rájuk, és egy **csavaros préssel** rányomta. A betűket utána szétszedte, és új oldalt rakott ki belőlük.',
          'Így sok egyforma könyv készülhetett gyorsan és olcsóbban – a tudás eljuthatott sokkal több emberhez.'
        ],
        art: p3, caption: 'A fémbetűk tükörírással készültek, hogy a papíron jó irányban jelenjenek meg.',
        tudtad: 'Gutenberg leghíresebb munkája egy latin nyelvű Biblia; ma már csak néhány tucat példánya maradt fenn.'
      },
      {
        type: 'kerdes', title: 'Ki építette az első villanymotort?',
        text: [
          '**Jedlik Ányos** (1800–1895) bencés szerzetes és fizikatanár volt. 1827–28 körül megépítette a világ egyik első **villanymotorját**, amit ő „villamdelejes forgonynak” nevezett.',
          'Később rájött a **dinamó** elvére is: hogyan lehet mozgásból áramot termelni úgy, hogy a gép a saját áramával erősíti a mágnesét. Ezt nem hozta nyilvánosságra, ezért ma sokan másoknak tulajdonítják.',
          'Jedlik a **szódavíz** (szikvíz) hazai gyártásának módszerét is kidolgozta.'
        ],
        art: p4, caption: 'Az egyenáramú motor alapelemei: állórész, forgórész és kommutátor.',
        tudtad: 'Jedlik motorja ma is működőképes: Budapesten, múzeumban őrzik.'
      },
      {
        type: 'abra', title: 'A transzformátor',
        art: p5, caption: 'A tekercsek menetszámának aránya szerint változik meg a feszültség.',
        text: [
          '1885-ben a budapesti **Ganz gyár** három mérnöke, **Bláthy Ottó, Déri Miksa és Zipernowsky Károly** megalkotta a zárt vasmagos transzformátort. Ezzel lehetett az áramot nagy feszültségen messzire vezetni, aztán a házak előtt biztonságos feszültségre alakítani. Ma is minden villamos hálózat így működik.'
        ],
        extra: 'A szabadalmi bejelentések 1885 elején történtek. Bláthy a zárt vasmagot, Zipernowsky a fogyasztók párhuzamos kapcsolását javasolta, Déri végezte a kísérleteket. A transzformátor csak váltakozó árammal működik, ezért terjedt el a váltakozó áramú hálózat.'
      },
      {
        type: 'kerdes', title: 'Ki vitte villanyra a vonatot?',
        text: [
          '**Kandó Kálmán** (1869–1931) a Ganz gyár mérnöke volt. Az ő tervei alapján villamosították az olaszországi **Valtellina-vasutat**, amely 1902-ben indult: ez volt Európa első villamosított fővasútvonala, nagyfeszültségű váltakozó árammal.',
          'Később feltalálta a **fázisváltós mozdonyt**: ez a mozdony közvetlenül az országos hálózat áramát tudta használni, és a fedélzetén alakította át a motorok számára.',
          'Magyarországon a Budapest–Hegyeshalom vonalon jártak Kandó-mozdonyok, közel 40 évig.'
        ],
        art: p6, caption: 'Az áramszedő a felsővezetékből veszi az áramot, a fázisváltó átalakítja a motorok számára.',
        tudtad: 'Kandó tervei alapján a világ számos országában közel 700 villamos mozdony készült.'
      },
      {
        type: 'kerdes', title: 'Hogyan kapcsolták össze a telefonokat?',
        text: [
          'Alexander Graham Bell 1876-ban szabadalmaztatta a **telefont**. De ha mindenkinek mindenkivel külön dróton kellett volna beszélnie, a város tele lett volna vezetékkel!',
          '**Puskás Tivadar**, Edison munkatársa, kitalálta a **telefonközpontot**: minden telefon egy központba fut be, ahol egy kezelő dugaszos zsinórral összeköti a hívót a hívottal. Budapesten 1881-ben nyílt meg az első telefonközpont.',
          'Puskás 1893-ban elindította a **Telefonhírmondót**: telefonon hallgatható „beszélő újságot”, a rádió egyik ősét.'
        ],
        art: p7, caption: 'A kezelő a zsinórral köti össze a két előfizető vonalát.',
        tudtad: 'Edison egy dedikált fényképén Puskás Tivadart nevezte meg a telefonközpont ötletének első gazdájaként.'
      },
      {
        type: 'kerdes', title: 'Hogyan világít az izzólámpa?',
        text: [
          'Ha áram folyik egy nagyon vékony drótszálon, a szál felforrósodik és **fehéren izzik**: világít. A gond az volt, hogy a szál hamar elégett.',
          'Thomas Edison 1879-ben készített tartós, **szénszálas** izzót. 1904-ben **Just Sándor és Hanaman Ferenc** szabadalmaztatta a **volfrámszálas** izzót: a volfrám nagyon magas hőmérsékletet is kibír, így az izzó fényesebb és tartósabb lett. A budapesti Tungsram gyár ilyen izzókkal lett világhírű.',
          'A búrában nincs oxigén, ezért a szál nem ég el.'
        ],
        art: p8, caption: 'Az izzószál a búra belsejében, oxigén nélkül izzik.',
        tudtad: 'A régi izzók az áram nagy részét hővé alakították, nem fénnyé. Ezért cseréljük le őket ma takarékos LED-es lámpákra.'
      },
      {
        type: 'kerdes', title: 'Mit fedezett fel Szent-Györgyi Albert?',
        text: [
          'Régen a hosszú hajóutakon a tengerészek gyakran megbetegedtek **skorbutban**: vérzett az ínyük, kihullott a foguk. A gyógyszer a friss gyümölcs és zöldség volt – de senki nem tudta, mi van bennük.',
          '**Szent-Györgyi Albert** Szegeden rájött, hogy egy általa vizsgált anyag maga a **C-vitamin**. Sok kellett belőle a kísérletekhez, és kiderült, hogy a **szegedi paprika** nagyon gazdag forrása!',
          'Munkájáért **1937-ben Nobel-díjat** kapott. Ez **felfedezés** volt, nem feltalálás: a C-vitamin már létezett, ő ismerte meg.'
        ],
        art: p9, caption: 'A paprika húsos termésfala tele van C-vitaminnal.',
        tudtad: 'Az ember szervezete nem tud C-vitamint előállítani, ezért ennünk kell: zöldségben és gyümölcsben van sok.'
      },
      {
        type: 'abra', title: 'A golyóstoll belseje',
        art: p10, caption: 'A toll hegyén egy parányi golyó forog, és egyenletesen viszi fel a tintát a papírra.',
        text: [
          '**Bíró László** (1899–1985) újságíró volt. Bosszantotta, hogy a töltőtoll tintája lassan szárad és elkenődik, míg a nyomdafesték gyorsan szárad. Ötlete: sűrű festék és a hegyén **egy forgó golyó**. 1938-ban szabadalmaztatta, később Argentínában tökéletesítette.'
        ],
        tudtad: 'Argentínában Bíró László születésnapján, szeptember 29-én ünneplik a feltalálók napját. Ott a golyóstollat ma is „birome”-nak hívják.'
      },
      {
        type: 'kerdes', title: 'Hogyan született a bűvös kocka?',
        text: [
          '**Rubik Ernő** építész és tanár 1974-ben építette meg a **bűvös kockát**, hogy a tanítványainak megmutassa, hogyan mozoghatnak a részek egymáshoz képest a térben. 1975-ben szabadalmaztatta.',
          'A kocka 26 kis elemből látszik: **6 középső**, **12 él-** és **8 sarokelem**. Mindegyik réteget el lehet forgatni, mégsem esik szét – egy belső kereszt alakú tengely tartja.',
          'Rubik Ernő maga is kb. egy hónapig dolgozott, mire először sikerült kiraknia!'
        ],
        art: p11, caption: 'A középső elemek nem mozdulnak el egymáshoz képest – ezek mutatják az oldal színét.',
        tudtad: 'A bűvös kockának kb. 43 trillió (43 · 10¹⁸) különböző állása van. Ha minden másodpercben egyet kipróbálnál, több mint ezer milliárd évig tartana!'
      },
      {
        type: 'abra', title: 'Mi van az okostelefonban?',
        art: p12, caption: 'Egy okostelefon egyszerre telefon, fényképezőgép, térkép, zseblámpa és számítógép.',
        text: [
          'Az okostelefon mögött sok-sok találmány áll: a **tranzisztor** (1947), az elektronikus számítógép, a rádió és a mobilhálózat. A magyar származású **Neumann János** írta le, hogyan tárolja a számítógép a programot és az adatot ugyanabban a memóriában – a telefonod is így működik.'
        ],
        extra: 'Az első érintőképernyős „okostelefonnak” sokan az 1994-es IBM Simont tartják. A mai formájú, ujjal kezelhető okostelefonok a 2007-ben bemutatott első iPhone után terjedtek el.'
      }
    ],
    quiz: [
      { q: 'Melyik eszközt találták fel a Ganz gyár mérnökei – Bláthy Ottó, Déri Miksa és Zipernowsky Károly – 1885-ben?', options: ['A telefont', 'A zárt vasmagos transzformátort', 'A golyóstollat', 'A villanykörtét'], answer: 1, explain: 'A transzformátorral lehet a feszültséget átalakítani, ezért vezethető az áram messzire.' },
      { q: 'Ki találta fel a golyóstollat?', options: ['Rubik Ernő', 'Kandó Kálmán', 'Bíró László', 'Puskás Tivadar'], answer: 2, explain: 'Bíró László újságíró 1938-ban szabadalmaztatta a golyóstollat.' },
      { q: 'Szent-Györgyi Albert melyik vitamint ismerte fel, és ezért 1937-ben Nobel-díjat kapott?', options: ['A-vitamin', 'C-vitamin', 'D-vitamin', 'B12-vitamin'], answer: 1, explain: 'A C-vitamint vizsgálta, és szegedi paprikából állított elő belőle sokat.' },
      { q: 'Mi Puskás Tivadar egyik legismertebb ötlete?', options: ['A telefonközpont', 'A gőzgép', 'A bűvös kocka', 'A dinamó'], answer: 0, explain: 'A telefonközpontban minden vonal egy helyre fut be, és ott kötik össze a hívót a hívottal.' },
      { q: 'Kinek a nevéhez fűződik a világ egyik első villanymotorja (1827–28 körül)?', options: ['Jedlik Ányos', 'Thomas Edison', 'Johannes Gutenberg', 'Neumann János'], answer: 0, explain: 'Jedlik Ányos bencés szerzetes motorja ma is működőképes, Budapesten őrzik.' }
    ],
    stickers: {
      read: { name: 'Villanykörte', svg: '<g><path d="M50 14 Q76 14 77 40 Q78 58 62 70 L62 78 L38 78 L38 70 Q22 58 23 40 Q24 14 50 14 Z" fill="#fff4b0" stroke="#2b2b2b" stroke-width="2"/><path d="M42 70 L42 46 L46 40 L50 46 L54 40 L58 46 L58 70" fill="none" stroke="#e07a2a" stroke-width="2.5"/><rect x="38" y="78" width="24" height="12" fill="#b5b5b5" stroke="#2b2b2b" stroke-width="2"/></g>' },
      quiz: { name: 'Bűvös kocka', svg: '<g><polygon points="20,32 50,18 80,32 50,46" fill="#ffffff" stroke="#2b2b2b" stroke-width="2"/><polygon points="20,32 50,46 50,86 20,72" fill="#e74c3c" stroke="#2b2b2b" stroke-width="2"/><polygon points="50,46 80,32 80,72 50,86" fill="#3d8fd1" stroke="#2b2b2b" stroke-width="2"/><path d="M30 27 L60 41 M40 23 L70 37 M30 37 L60 23 M40 41 L70 27 M20 45 L50 59 M20 59 L50 73 M30 37 L30 77 M40 41 L40 81 M50 59 L80 45 M50 73 L80 59 M60 41 L60 81 M70 37 L70 77" stroke="#2b2b2b" stroke-width="1.5"/></g>' }
    }
  });
})();
