/* Képes füzet: Dinoszauruszok (magyar leletekkel). Formátum: js/kepesfuzet.js.
 * Források a tényekhez: Ősi A. és mtsai (Hungarosaurus tormai 2005, Ajkaceratops kozmai 2010, Bakonydraco galaczi 2005 – Iharkút, Csehbánya Formáció, késő kréta, santoni korszak);
 * a földtörténeti korok határai: Nemzetközi Rétegtani Bizottság (252 – 201 – 145 – 66 millió év). */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, t = K.t, lab = K.lab;
  var INK = '#2b2b2b';
  /* csont: sötét körvonal + világos belső */
  function bone(x1, y1, x2, y2, w) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + INK + '" stroke-width="' + (w + 3) + '" stroke-linecap="round"/>' +
      '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#f4ead2" stroke-width="' + w + '" stroke-linecap="round"/>';
  }
  function ground(y) { return '<rect x="0" y="' + y + '" width="400" height="' + (300 - y) + '" fill="#d9c79a"/><line x1="0" y1="' + y + '" x2="400" y2="' + y + '" stroke="' + INK + '" stroke-width="1.5"/>'; }
  function sky() { return '<rect width="400" height="300" fill="#e3f0f7"/>'; }
  function person(x, yb, h) { /* egyszerű emberalak, talppont (x, yb), magasság h */
    var s = h / 100;
    return '<g transform="translate(' + x + ' ' + yb + ') scale(' + s + ')" fill="#555" stroke="none"><circle cx="0" cy="-90" r="9"/><rect x="-8" y="-80" width="16" height="40" rx="6"/><rect x="-8" y="-42" width="6.5" height="42" rx="3"/><rect x="1.5" y="-42" width="6.5" height="42" rx="3"/><rect x="-14" y="-78" width="5" height="34" rx="2.5"/><rect x="9" y="-78" width="5" height="34" rx="2.5"/></g>';
  }
  /* hosszú nyakú növényevő sziluett (sauropoda) – bal-jobb irányú, talp y=0 */
  function sauropod(x, y, s, fill) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-95 -52 C-140 -40 -175 -20 -200 -12 C-170 -26 -140 -44 -98 -62 Z" fill="' + fill + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M-100 -60 C-90 -100 40 -105 70 -70 C95 -105 120 -175 150 -190 C165 -196 178 -190 176 -182 C170 -176 160 -178 156 -172 C140 -150 120 -100 95 -50 C80 -40 -60 -30 -100 -60 Z" fill="' + fill + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<rect x="-70" y="-55" width="22" height="55" rx="8" fill="' + fill + '" stroke="' + INK + '" stroke-width="2"/><rect x="-35" y="-50" width="20" height="50" rx="8" fill="' + fill + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<rect x="40" y="-60" width="22" height="60" rx="8" fill="' + fill + '" stroke="' + INK + '" stroke-width="2"/><rect x="70" y="-58" width="20" height="58" rx="8" fill="' + fill + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<circle cx="166" cy="-184" r="2.5" fill="' + INK + '"/></g>';
  }
  /* két lábon járó húsevő sziluett (jobbra néz), talp y=0, kb. 260 egység hosszú */
  function theropod(x, y, s, fill) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-130 -88 C-90 -96 -40 -110 0 -112 C30 -116 50 -128 70 -140 L112 -142 C124 -140 130 -130 128 -120 L96 -112 C100 -104 112 -104 118 -100 C110 -92 90 -92 72 -98 C60 -92 52 -84 44 -76 C30 -60 10 -56 -10 -60 C-50 -66 -100 -80 -130 -88 Z" fill="' + fill + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M-10 -70 C0 -50 -4 -30 -18 -14 L-10 0 L8 0 L0 -12 C14 -30 20 -50 14 -72 Z" fill="' + fill + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M50 -82 L62 -66 L58 -62" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/><circle cx="98" cy="-128" r="3" fill="' + INK + '"/></g>';
  }

  var cover = K.svg(sky() + '<circle cx="340" cy="52" r="26" fill="#f6c443" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M0 210 C60 170 110 190 160 165 C220 140 280 175 400 150 L400 300 L0 300 Z" fill="#9cc78a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M20 205 L28 150 L36 205 Z M34 205 L46 135 L58 205 Z" fill="#4e8a4c" stroke="' + INK + '" stroke-width="1.2"/>' +
    sauropod(150, 235, 0.72, '#7aa66a') + theropod(320, 262, 0.55, '#c9844e') + ground(262), 'Hosszú nyakú dinoszaurusz és egy két lábon járó húsevő a kréta időszaki tájon');

  var timeline = K.svg('<rect width="400" height="300" fill="#fdf8ec"/>' +
    '<rect x="20" y="110" width="80" height="50" fill="#e8b4a0" stroke="' + INK + '" stroke-width="1.5"/><rect x="100" y="110" width="80" height="50" fill="#a9cba3" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<rect x="180" y="110" width="110" height="50" fill="#a8c6e0" stroke="' + INK + '" stroke-width="1.5"/><rect x="290" y="110" width="90" height="50" fill="#eee" stroke="' + INK + '" stroke-width="1.5" stroke-dasharray="5 3"/>' +
    t(60, 140, 'TRIÁSZ', { s: 13, w: 700 }) + t(140, 140, 'JURA', { s: 13, w: 700 }) + t(235, 140, 'KRÉTA', { s: 13, w: 700 }) + t(335, 132, 'dinoszauruszok', { s: 11 }) + t(335, 147, 'nélkül', { s: 11 }) +
    [[20, '252'], [100, '201'], [180, '145'], [290, '66'], [380, 'ma']].map(function (p) { return '<line x1="' + p[0] + '" y1="160" x2="' + p[0] + '" y2="176" stroke="' + INK + '" stroke-width="1.5"/>' + t(p[0], 192, p[1], { s: 13, w: 700 }); }).join('') +
    t(200, 215, 'millió évvel ezelőtt', { s: 12 }) +
    lab(60, 110, 60, 70, 'első kis\ndinoszauruszok', 'middle') + lab(140, 110, 150, 62, 'óriás\nnövényevők', 'middle') + lab(235, 110, 235, 62, 'T. rex,\nIharkút', 'middle') +
    '<path d="M290 100 L282 70 L298 76 L292 50" fill="none" stroke="#c0392b" stroke-width="3"/>' + t(318, 50, 'kisbolygó', { s: 12, a: 'start', c: '#a02a1e', w: 700 }) +
    t(200, 255, 'Mezozoikum (középidő) – a dinoszauruszok kora', { s: 13, w: 700 }), 'Idővonal: triász, jura, kréta, a kihalás 66 millió éve');

  var skeleton = K.svg('<rect width="400" height="300" fill="#fdf8ec"/>' + ground(262) +
    /* farok és gerinc */
    '<path d="M18 178 C70 160 120 140 175 132 C210 128 240 130 262 118" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/>' +
    '<path d="M18 178 C70 160 120 140 175 132 C210 128 240 130 262 118" fill="none" stroke="#f4ead2" stroke-width="5" stroke-linecap="round" stroke-dasharray="7 2"/>' +
    /* bordák */
    [200, 212, 224, 236, 248].map(function (x, i) { return '<path d="M' + x + ' ' + (130 - i * 2) + ' C' + (x - 4) + ' 160 ' + (x + 2) + ' 175 ' + (x + 8) + ' 180" fill="none" stroke="' + INK + '" stroke-width="3"/>'; }).join('') +
    /* koponya */
    '<path d="M262 104 L318 96 C334 96 342 104 340 114 L312 122 C318 128 330 128 334 132 C322 140 300 138 282 134 C272 130 264 124 260 116 Z" fill="#f4ead2" stroke="' + INK + '" stroke-width="2.5"/>' +
    '<circle cx="292" cy="108" r="6" fill="#fdf8ec" stroke="' + INK + '" stroke-width="2"/><path d="M304 112 L316 110" stroke="' + INK + '" stroke-width="2"/>' +
    [300, 308, 316, 324, 332].map(function (x) { return '<path d="M' + x + ' 121 l3 7 l3 -7" fill="#fff" stroke="' + INK + '" stroke-width="1"/>'; }).join('') +
    /* mellső láb (kicsi) */
    bone(246, 150, 256, 166, 4) + bone(256, 166, 266, 160, 3) +
    /* hátsó láb */
    '<ellipse cx="190" cy="140" rx="24" ry="12" fill="#f4ead2" stroke="' + INK + '" stroke-width="2.5"/>' +
    bone(190, 146, 204, 200, 8) + bone(204, 200, 188, 238, 6) + bone(188, 238, 200, 258, 5) + bone(200, 258, 222, 260, 3) +
    lab(310, 100, 330, 46, 'koponya\n(akár 1,5 m)', 'middle') + lab(322, 127, 352, 160, 'fűrészes\nfogak', 'middle') +
    lab(264, 161, 290, 205, 'apró mellső láb\n(2 ujjal)', 'start') + lab(222, 148, 262, 236, 'bordák', 'start') +
    lab(196, 172, 140, 210, 'combcsont', 'end') + lab(214, 260, 260, 282, 'karmos lábujjak', 'start') +
    lab(80, 157, 40, 112, 'hosszú farok –\negyensúlyoz', 'start') + lab(186, 134, 150, 78, 'medence', 'end'),
    'Felcímkézett Tyrannosaurus csontváz: koponya, fogak, mellső láb, bordák, medence, combcsont, farok');

  var fossil = K.svg('<rect width="400" height="300" fill="#fdf8ec"/>' +
    [0, 1, 2, 3].map(function (i) {
      var x = 8 + i * 97, h = '<rect x="' + x + '" y="40" width="90" height="200" rx="8" fill="#e3f0f7" stroke="' + INK + '" stroke-width="1.5"/>';
      if (i === 0) h += '<rect x="' + x + '" y="170" width="90" height="70" fill="#c9b27c"/><path d="M' + (x + 14) + ' 168 c10 -14 50 -14 62 -2" fill="#c9844e" stroke="' + INK + '" stroke-width="1.5"/>';
      if (i === 1) h += '<rect x="' + x + '" y="120" width="90" height="120" fill="#9ec3de"/><rect x="' + x + '" y="190" width="90" height="50" fill="#b9a06a"/><path d="M' + (x + 16) + ' 186 h56" stroke="#f4ead2" stroke-width="5" stroke-linecap="round"/><path d="M' + (x + 16) + ' 186 h56" stroke="' + INK + '" stroke-width="1" fill="none"/>';
      if (i === 2) h += [0, 1, 2, 3, 4].map(function (k) { return '<rect x="' + x + '" y="' + (100 + k * 28) + '" width="90" height="28" fill="' + ['#d8c08a', '#c7ab72', '#b9985e', '#a88850', '#977846'][k] + '"/>'; }).join('') + '<path d="M' + (x + 16) + ' 212 h56" stroke="#777" stroke-width="5" stroke-linecap="round"/>';
      if (i === 3) h += '<rect x="' + x + '" y="150" width="90" height="90" fill="#c7ab72"/><path d="M' + (x + 22) + ' 150 l12 -26 l12 26" fill="#c7ab72" stroke="' + INK + '" stroke-width="1"/><path d="M' + (x + 16) + ' 176 h56" stroke="#777" stroke-width="5" stroke-linecap="round"/>' + person(x + 70, 150, 34);
      return h + '<circle cx="' + (x + 14) + '" cy="56" r="11" fill="#f5b400" stroke="' + INK + '" stroke-width="1.5"/>' + t(x + 14, 61, String(i + 1), { s: 13, w: 700 });
    }).join('') +
    t(53, 262, 'elpusztul', { s: 12, w: 700 }) + t(150, 262, 'iszap fedi be', { s: 12, w: 700 }) + t(247, 262, 'kővé válik', { s: 12, w: 700 }) + t(344, 262, 'előkerül', { s: 12, w: 700 }) +
    t(150, 278, '(levegő nélkül)', { s: 10.5 }) + t(247, 278, '(évmilliók alatt)', { s: 10.5 }) + t(344, 278, '(kutatók kiássák)', { s: 10.5 }),
    'Négy lépés: az állat elpusztul, iszap fedi be, a csont kővé válik, a kutatók kiássák');

  var sizes = K.svg('<rect width="400" height="300" fill="#fdf8ec"/>' +
    sauropod(210, 250, 0.95, '#cfe3c9') +
    [0, 5, 10, 15, 20, 25, 30].map(function (m) { var x = 20 + m * 12; return '<line x1="' + x + '" y1="250" x2="' + x + '" y2="257" stroke="' + INK + '"/>' + t(x, 271, m + ' m', { s: 10.5 }); }).join('') +
    '<line x1="20" y1="250" x2="380" y2="250" stroke="' + INK + '" stroke-width="1.5"/>' +
    theropod(100, 250, 0.52, '#e3a46e') +
    '<rect x="196" y="214" width="144" height="34" rx="5" fill="#f6c443" stroke="' + INK + '" stroke-width="1.5"/>' +
    [204, 226, 248, 270, 292, 314].map(function (x) { return '<rect x="' + x + '" y="219" width="16" height="11" fill="#e3f0f7" stroke="' + INK + '" stroke-width="1"/>'; }).join('') +
    '<circle cx="222" cy="249" r="6" fill="#555"/><circle cx="314" cy="249" r="6" fill="#555"/>' + person(366, 250, 22) +
    lab(330, 80, 270, 40, 'óriás hosszú nyakú növényevő:\nakár 30 m fölött', 'end') +
    lab(140, 182, 110, 130, 'T. rex: kb. 12 m', 'middle') + lab(366, 229, 380, 196, 'ember:\n1,8 m', 'end') +
    lab(268, 214, 250, 180, 'busz: 12 m', 'middle') + t(200, 292, 'Egy kocka a vonalzón 5 méter.', { s: 11 }),
    'Méret-összehasonlítás vonalzóval: óriás növényevő, T. rex, busz és ember');

  var legs = K.svg('<rect width="400" height="300" fill="#fdf8ec"/>' + ground(240) +
    t(100, 30, 'GYÍK', { s: 14, w: 700 }) + t(300, 30, 'DINOSZAURUSZ', { s: 14, w: 700 }) +
    '<line x1="200" y1="45" x2="200" y2="236" stroke="#bbb" stroke-dasharray="5 4"/>' +
    '<ellipse cx="100" cy="200" rx="40" ry="20" fill="#9cc78a" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M64 198 L30 200 L26 238 M136 198 L170 200 L174 238" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M64 198 L30 200 L26 238 M136 198 L170 200 L174 238" fill="none" stroke="#9cc78a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<ellipse cx="300" cy="110" rx="42" ry="30" fill="#e3a46e" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M276 128 L272 236 M324 128 L328 236" fill="none" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/>' +
    '<path d="M276 128 L272 236 M324 128 L328 236" fill="none" stroke="#e3a46e" stroke-width="7.5" stroke-linecap="round"/>' +
    lab(32, 200, 40, 120, 'a láb oldalra áll,\na test szinte a földön', 'start') +
    lab(273, 200, 240, 212, 'a láb egyenesen\na test alatt', 'end') + lab(300, 90, 262, 60, 'a test magasan', 'end') +
    t(100, 265, 'kúszva, tekeregve megy', { s: 12 }) + t(300, 265, 'gyorsan, kitartóan jár', { s: 12 }) + t(200, 288, '(szemből nézve)', { s: 11 }),
    'Szemből nézve: a gyík lába oldalra áll, a dinoszauruszé egyenesen a teste alatt');

  var teeth = K.svg('<rect width="400" height="300" fill="#fdf8ec"/>' +
    '<path d="M40 210 C44 150 60 90 92 60 C100 110 112 160 120 210 Z" fill="#f4ead2" stroke="' + INK + '" stroke-width="2.5"/>' +
    [80, 92, 104, 116, 128, 140, 152, 164, 176].map(function (y) { return '<path d="M' + (92 + (y - 60) * 0.18) + ' ' + y + ' l5 3" stroke="' + INK + '" stroke-width="1.2"/>'; }).join('') +
    '<path d="M160 210 C162 170 170 130 198 110 C226 130 234 170 236 210 Z" fill="#f4ead2" stroke="' + INK + '" stroke-width="2.5"/>' +
    [0, 1, 2, 3, 4].map(function (k) { return '<path d="M' + (176 + k * 9) + ' ' + (128 - (k === 2 ? 6 : 0)) + ' l4 -8 l4 8" fill="none" stroke="' + INK + '" stroke-width="1.2"/>'; }).join('') +
    '<path d="M270 150 C300 120 350 120 370 140 L384 162 L356 160 C340 176 300 184 276 172 Z" fill="#c9b27c" stroke="' + INK + '" stroke-width="2.5"/>' +
    '<path d="M362 146 L384 162 L360 166" fill="#7a5c2e" stroke="' + INK + '" stroke-width="1.5"/>' +
    lab(96, 80, 140, 52, 'fűrészes él – hús tépéséhez', 'start') + lab(80, 210, 80, 238, 'húsevő foga\n(banán alakú, éles)', 'middle') +
    lab(214, 130, 232, 80, 'recés szél – levelek\nlecsípéséhez', 'start') + lab(198, 210, 198, 238, 'növényevő foga\n(levél alakú)', 'middle') +
    lab(378, 160, 386, 122, 'szaruval\nborított csőr', 'end') + lab(320, 170, 320, 240, 'csőrös száj\n(pl. Ajkaceratops)', 'middle'),
    'Három fog és száj összehasonlítása: húsevő fog, növényevő fog, csőr');

  var map = K.svg('<rect width="400" height="300" fill="#e3f0f7"/>' + K.huMap([
      { lon: 17.65, lat: 47.22, t: 'Iharkút (Bakony)', a: 'start', c: '#c0392b' },
      { lon: 19.04, lat: 47.5, t: 'Budapest', a: 'start', c: '#555' },
      { lon: 17.59, lat: 47.1, t: 'Ajka', a: 'end', c: '#777' }
    ]) + t(200, 26, 'Itt találták a magyar dinoszauruszokat', { s: 14, w: 700 }) +
    '<g transform="translate(272 214)"><rect x="-6" y="-10" width="126" height="72" rx="8" fill="#fff" stroke="' + INK + '"/>' +
    '<rect x="4" y="2" width="106" height="12" fill="#c7ab72"/><rect x="4" y="14" width="106" height="14" fill="#a88850"/><rect x="4" y="28" width="106" height="14" fill="#8e9a5a"/>' +
    '<path d="M20 22 h22" stroke="#f4ead2" stroke-width="4" stroke-linecap="round"/>' + t(57, 56, 'rétegek a bányában', { s: 10.5 }) + '</g>',
    'Vázlatos Magyarország-térkép, rajta Iharkút a Bakonyban, Ajka és Budapest');

  var ajka = K.svg(sky() + ground(250) +
    '<path d="M70 200 C80 160 140 150 190 156 C230 160 250 170 262 176 L300 168 C316 168 326 176 328 186 L318 204 C300 214 282 210 272 204 C250 214 220 220 190 218 C150 220 100 222 70 200 Z" fill="#c98f5a" stroke="' + INK + '" stroke-width="2.2"/>' +
    '<path d="M262 176 C262 150 280 136 300 140 C292 150 288 160 286 170 Z" fill="#b5784a" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M70 200 C40 196 20 190 6 178 C30 196 50 206 76 210 Z" fill="#c98f5a" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M318 186 L338 194 L318 202 Z" fill="#6b4a26" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<circle cx="302" cy="180" r="3" fill="' + INK + '"/>' +
    '<rect x="110" y="210" width="16" height="40" rx="6" fill="#c98f5a" stroke="' + INK + '" stroke-width="2"/><rect x="150" y="212" width="16" height="38" rx="6" fill="#c98f5a" stroke="' + INK + '" stroke-width="2"/>' +
    '<rect x="215" y="208" width="14" height="42" rx="6" fill="#c98f5a" stroke="' + INK + '" stroke-width="2"/><rect x="245" y="204" width="14" height="46" rx="6" fill="#c98f5a" stroke="' + INK + '" stroke-width="2"/>' +
    person(372, 250, 120) +
    lab(334, 194, 316, 232, 'papagájszerű csőr', 'middle') + lab(286, 152, 256, 104, 'kis nyakfodor\n(feltételezett)', 'end') +
    lab(160, 170, 130, 120, 'kb. 1 méter hosszú', 'end') + lab(372, 140, 380, 96, 'gyerek: 1,2 m', 'end') +
    t(200, 280, 'Ajkaceratops kozmai – a „szarvas arcú” dinoszauruszok rokona', { s: 12, w: 700 }),
    'Az Ajkaceratops rekonstrukciója egy gyerek mellett: csőr, kis nyakfodor, kb. 1 méteres test');

  var hungaro = K.svg(sky() + ground(250) +
    '<path d="M40 196 C60 150 150 128 230 140 C270 146 296 160 312 176 L346 180 C360 182 366 192 360 200 L330 208 C300 216 280 214 262 210 C200 222 120 224 60 214 C30 210 10 204 4 196 C20 198 30 198 40 196 Z" fill="#8e9a5a" stroke="' + INK + '" stroke-width="2.2"/>' +
    [[90, 168], [120, 156], [150, 150], [180, 148], [210, 150], [240, 156], [105, 186], [140, 178], [175, 174], [210, 176], [240, 182]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="11" ry="7" fill="#b9c37c" stroke="' + INK + '" stroke-width="1.4"/>'; }).join('') +
    [[262, 152], [278, 160], [292, 168]].map(function (p) { return '<path d="M' + (p[0] - 6) + ' ' + (p[1] + 4) + ' L' + p[0] + ' ' + (p[1] - 18) + ' L' + (p[0] + 6) + ' ' + (p[1] + 4) + ' Z" fill="#e8dcc0" stroke="' + INK + '" stroke-width="1.4"/>'; }).join('') +
    '<circle cx="346" cy="188" r="2.6" fill="' + INK + '"/>' +
    '<rect x="90" y="212" width="20" height="38" rx="7" fill="#8e9a5a" stroke="' + INK + '" stroke-width="2"/><rect x="130" y="214" width="20" height="36" rx="7" fill="#8e9a5a" stroke="' + INK + '" stroke-width="2"/>' +
    '<rect x="230" y="208" width="18" height="42" rx="7" fill="#8e9a5a" stroke="' + INK + '" stroke-width="2"/><rect x="262" y="206" width="18" height="44" rx="7" fill="#8e9a5a" stroke="' + INK + '" stroke-width="2"/>' +
    lab(150, 150, 60, 92, 'csontlemezek a bőrben (páncél)', 'start') + lab(278, 144, 300, 100, 'tüskék a vállon', 'start') +
    lab(22, 196, 22, 132, 'farok –\nbuzogány nélkül', 'start') + lab(358, 198, 372, 240, 'keskeny fej\n(növényevő)', 'end') +
    t(200, 280, 'Hungarosaurus tormai – kb. 4–4,5 m hosszú', { s: 12, w: 700 }),
    'A Hungarosaurus páncélos rekonstrukciója: csontlemezek, vállüskék, farok buzogány nélkül');

  var flight = K.svg(sky() +
    '<path d="M200 120 C170 100 110 80 30 96 C80 110 130 120 180 132 Z" fill="#b48ac8" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M210 120 C240 100 300 80 380 96 C330 110 280 120 230 132 Z" fill="#b48ac8" stroke="' + INK + '" stroke-width="2"/>' +
    '<ellipse cx="205" cy="128" rx="22" ry="11" fill="#9a70b0" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M222 122 L268 112 L282 116 L270 124 L224 132 Z" fill="#9a70b0" stroke="' + INK + '" stroke-width="2"/><circle cx="234" cy="122" r="2.4" fill="' + INK + '"/>' +
    '<path d="M30 96 C20 94 14 98 20 104" fill="none" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<line x1="30" y1="150" x2="380" y2="150" stroke="#c0392b" stroke-width="1.5"/><path d="M30 145 v10 M380 145 v10" stroke="#c0392b" stroke-width="1.5"/>' +
    t(205, 168, 'szárnyfesztávolság: kb. 3,5 m', { s: 12.5, w: 700, c: '#a02a1e' }) +
    lab(110, 98, 90, 60, 'bőrszárny (nem toll!)', 'middle') + lab(276, 116, 320, 70, 'fogatlan, hosszú csőr', 'middle') +
    '<g transform="translate(300 230)"><ellipse cx="0" cy="0" rx="16" ry="9" fill="#9aa4ad" stroke="' + INK + '" stroke-width="1.5"/><path d="M-4 -4 C-18 -26 -30 -22 -36 -14 C-20 -12 -12 -6 -6 2 Z" fill="#b6bfc7" stroke="' + INK + '" stroke-width="1.5"/><circle cx="12" cy="-6" r="6" fill="#9aa4ad" stroke="' + INK + '" stroke-width="1.5"/><path d="M17 -6 l7 2 l-7 2" fill="#e0a030" stroke="' + INK + '"/></g>' +
    lab(316, 226, 300, 192, 'galamb –\nmai dinoszaurusz!', 'end') +
    t(110, 230, 'Bakonydraco', { s: 14, w: 700 }) + t(110, 248, 'repülő hüllő Iharkútról', { s: 12 }),
    'A Bakonydraco repülő hüllő bőrszárnnyal, szárnyfesztávolság kb. 3,5 m, mellette egy galamb');

  var impact = K.svg('<rect width="400" height="300" fill="#dbe3f0"/>' +
    [[30, 30], [80, 60], [140, 20], [360, 40], [320, 90], [250, 30], [60, 250], [370, 260]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2" fill="#8a94ab"/>'; }).join('') +
    '<circle cx="230" cy="190" r="100" fill="#5b9bd5" stroke="#2b2b2b" stroke-width="1.5"/>' +
    '<path d="M170 120 C200 112 230 120 236 140 C240 160 220 176 200 172 C186 196 176 210 182 236 C160 226 150 200 154 176 C140 160 146 136 170 120 Z" fill="#7cae64" stroke="#2b2b2b" stroke-width="1.2"/>' +
    '<circle cx="196" cy="168" r="7" fill="none" stroke="#f6c443" stroke-width="3"/>' +
    '<path d="M60 40 L186 158" stroke="#f6a443" stroke-width="5" stroke-linecap="round" opacity=".7"/><circle cx="60" cy="40" r="14" fill="#8a7a6a" stroke="#fff" stroke-width="1.5"/>' +
    '<g class="kf-lab"><circle cx="60" cy="40" r="2.4" fill="#2b2b2b"/><line x1="74" y1="40" x2="120" y2="40" stroke="#2b2b2b"/></g>' + t(124, 44, 'kisbolygó: kb. 10 km széles', { s: 12.5, a: 'start' }) +
    '<line x1="203" y1="168" x2="262" y2="100" stroke="#2b2b2b"/>' + t(266, 96, 'Chicxulub-kráter', { s: 12.5, a: 'start' }) + t(266, 111, '(Mexikó), kb. 180 km', { s: 12, a: 'start' }) +
    t(200, 285, '66 millió évvel ezelőtt', { s: 14, w: 700 }),
    'Kisbolygó csapódik a Földbe a mai Mexikó területén, 66 millió éve');

  var stickerRead = '<circle cx="50" cy="50" r="46" fill="#e3f0f7"/>' +
    '<path d="M18 70 C22 52 44 46 60 50 L74 48 C82 48 86 54 84 60 L76 66 C68 72 60 72 54 70 C42 74 28 76 18 70 Z" fill="#c98f5a" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M58 52 C58 40 66 34 74 36 C70 42 68 46 68 50 Z" fill="#b5784a" stroke="#2b2b2b" stroke-width="1.6"/><path d="M84 58 L92 62 L84 64 Z" fill="#6b4a26" stroke="#2b2b2b"/>' +
    '<circle cx="74" cy="54" r="2" fill="#2b2b2b"/><rect x="30" y="70" width="6" height="14" rx="2" fill="#c98f5a" stroke="#2b2b2b" stroke-width="1.4"/><rect x="58" y="68" width="6" height="16" rx="2" fill="#c98f5a" stroke="#2b2b2b" stroke-width="1.4"/>' +
    '<path d="M19 84 H81 A46 46 0 0 1 19 84 Z" fill="#d9c79a"/>';
  var stickerQuiz = '<path d="M50 14 C30 14 22 40 22 58 C22 76 34 88 50 88 C66 88 78 76 78 58 C78 40 70 14 50 14 Z" fill="#f4ead2" stroke="#2b2b2b" stroke-width="2.5"/>' +
    '<path d="M24 52 L34 46 L42 54 L50 44 L58 54 L66 46 L76 52" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    [[38, 66], [58, 72], [46, 30], [62, 36]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#a9cba3"/>'; }).join('') +
    '<path d="M44 46 C44 34 56 30 60 38 C64 30 70 40 64 46" fill="#7aa66a" stroke="#2b2b2b" stroke-width="1.6"/><circle cx="56" cy="38" r="1.8" fill="#2b2b2b"/>';

  S.addFuzet({
    id: 'dinoszauruszok', order: 1, title: 'Dinoszauruszok', icon: '🦕', color: '#3f7a46',
    blurb: 'Óriások, tollas futók és magyar leletek a Bakonyból – mit árulnak el a csontok?',
    cover: cover,
    links: [
      { href: '#/felfedezo/csontvaz', label: '🦴 Az emberi csontváz – szétszedhető modell' },
      { href: '#/tantargy/bio-alap', label: '🌿 Biológia alapok' },
      { href: '#/fuzetek/emberi-test', label: '🫀 Füzet: Az emberi test' },
      { href: '#/tudtad', label: '💡 Tudtad? – meglepő tények' }
    ],
    pages: [
      { type: 'kerdes', title: 'Kik voltak a dinoszauruszok?', art: legs, caption: 'A lábtartás a dinoszauruszok egyik legfontosabb ismertetőjele.',
        text: ['A dinoszauruszok **hüllők** voltak, amelyek sok millió évvel ezelőtt uralták a szárazföldet. Volt köztük apró, tyúk méretű futó, és olyan óriás is, amelyik hosszabb volt három busznál.',
          'Lábuk egyenesen a testük **alatt** állt, nem oldalra, mint a gyíkoké. Ezért gyorsan és kitartóan tudtak járni. A nevük azt jelenti: „félelmetes gyík”.'],
        tudtad: 'A „dinoszaurusz” szót Richard Owen angol tudós alkotta meg 1842-ben, két görög szóból: deinosz = félelmetes, szaurosz = gyík.',
        extra: 'A dinoszauruszok egyik ismertetőjegye a csípőízület átfúrt („nyitott”) ízvápája és az oszlopszerű, test alatti lábtartás. A repülő hüllők (pteroszauruszok) és a tengeri hüllők (pl. moszaszauruszok) rokonok, de nem dinoszauruszok.' },
      { type: 'idovonal', title: 'Mikor éltek?', art: timeline, caption: 'A három időszak együtt a mezozoikum, vagyis a középidő.',
        text: ['A dinoszauruszok kora nagyon-nagyon hosszú volt: több mint 150 millió évig tartott. A tudósok három részre osztják:'],
        items: [
          { y: '252–201 millió éve', t: '**Triász**: megjelennek az első, kisebb dinoszauruszok.' },
          { y: '201–145 millió éve', t: '**Jura**: óriás, hosszú nyakú növényevők és a Stegosaurus kora.' },
          { y: '145–66 millió éve', t: '**Kréta**: virágos növények, a Tyrannosaurus rex – és a bakonyi dinoszauruszok.' },
          { y: '66 millió éve', t: 'Kisbolygó csapódik a Földbe – a madarak kivételével kihalnak a dinoszauruszok.' },
          { y: 'kb. 300 ezer éve', t: 'Megjelenik a mai ember. Ember és dinoszaurusz soha nem találkozott!' }
        ] },
      { type: 'abra', title: 'Egy óriás csontváza', art: skeleton, caption: 'Tyrannosaurus rex csontváza egyszerűsítve, oldalnézetben.',
        text: ['A **Tyrannosaurus rex** kb. 12 méter hosszú húsevő volt. Hatalmas fejét a hosszú, nehéz farka egyensúlyozta ki, mint egy mérleghinta két vége.'],
        tudtad: 'A T. rex legnagyobb fogai a gyökerükkel együtt kb. 30 centiméteresek voltak – akkorák, mint egy iskolai vonalzó.' },
      { type: 'kerdes', title: 'Honnan tudjuk, milyenek voltak?', art: fossil, caption: 'Így lesz egy csontból kövület.',
        text: ['Senki sem látott élő dinoszauruszt. Mégis sokat tudunk róluk a **kövületekből**. Ha egy állat elpusztult, és a testét gyorsan iszap vagy homok fedte be, a csontjai nem korhadtak el.',
          'Millió évek alatt a víz ásványokat vitt a csontokba, és a csont lassan **kővé** vált. Ma a kutatók – a paleontológusok – ecsettel és vésővel bontják ki a kőzetből.'],
        tudtad: 'Nemcsak csont marad meg: lábnyomok, tojások, sőt kővé vált ürülék is! Ebből derül ki, mit evett az állat.' },
      { type: 'kerdes', title: 'Mit ettek a dinoszauruszok?', art: teeth, caption: 'A fog elárulja, mit evett a gazdája.',
        text: ['A legtöbb dinoszaurusz **növényevő** volt: páfrányokat, tűlevelű fák ágait, később virágos növényeket legelt.',
          'A **húsevők** foga hajlott és fűrészes szélű volt, mint egy kenyérvágó késé. A növényevőké inkább levél alakú, recés – vagy fog helyett éles csőrük volt, mint a teknősöknek.'] },
      { type: 'kerdes', title: 'Miért nőtt némelyik ilyen óriásira?', art: sizes, caption: 'A hosszú nyakú óriások a legnagyobb szárazföldi állatok voltak, amelyek valaha éltek.',
        text: ['A hosszú nyakú növényevők a fák tetejét is elérték, és egy helyben állva hatalmas területet legeltek le. A nagy testet a ragadozók sem merték könnyen megtámadni.',
          'Csontjaikban **légzsákok** voltak, mint a mai madarakéban – így a csontváz erős, de könnyebb volt, mint amilyennek látszik.'],
        tudtad: 'A legnagyobbak tojásai mégis kicsik voltak: nagyjából egy focilabda méretűek. A kicsinyek gyorsan nőttek.' },
      { type: 'abra', title: 'Dinoszauruszok a Bakonyban', art: map,
        caption: 'Az iharkúti lelőhely egy régi bauxitbányában van, Veszprém megyében.',
        text: ['Magyarországon is éltek dinoszauruszok! **2000-ben** Torma András amatőr gyűjtő csontokra bukkant a Bakonyban, **Iharkút** mellett. Azóta Ősi Attila és csapata minden nyáron ás ott.',
          'A leletek kb. **85 millió évesek**, a kréta időszakból valók. Akkor itt szigetek voltak, folyókkal és tavakkal.'],
        extra: 'Az iharkúti csontok a késő kréta (santoni korszak) Csehbánya Formációjából kerülnek elő; a lelőhely halak, kétéltűek, teknősök, krokodilok, gyíkok, repülő hüllők és dinoszauruszok maradványait is őrzi. A korabeli Európa szigettenger volt.' },
      { type: 'kerdes', title: 'Ki volt az Ajkaceratops?', art: ajka, caption: 'Rekonstrukció: a teste nagy része még nem került elő, ezért a rajz feltételezés.',
        text: ['Az **Ajkaceratops kozmai** egy kicsi, nagyjából **egy méter** hosszú növényevő volt. Papagájszerű csőrrel csipegette a növényeket.',
          'A híres Triceratops távoli rokona, csak sokkal kisebb. A közeli **Ajka** városáról kapta a nevét. 2010-ben írták le, és sokáig ez volt az első ilyen „szarvas arcú” dinoszaurusz-rokon Európából.'],
        tudtad: 'A rokonai főleg Ázsiában és Észak-Amerikában éltek. Az Ajkaceratops őse valószínűleg szigetről szigetre jutott el Európába.' },
      { type: 'kerdes', title: 'Miért volt páncélja a Hungarosaurusnak?', art: hungaro, caption: 'A Hungarosaurus a legteljesebb csontvázzal ismert iharkúti dinoszaurusz.',
        text: ['A **Hungarosaurus tormai** neve azt jelenti: „magyar gyík”, a második szó pedig Torma Andrást, a lelőhely felfedezőjét tiszteli. 2005-ben kapta a nevét.',
          'Kb. **4–4,5 méter** hosszú növényevő volt. A hátát csontlemezek borították, mint egy lovag páncélja, a vállán tüskék nőttek. Így a ragadozók nehezen tudták megharapni.'],
        extra: 'A Hungarosaurus a nodoszauridák családjába tartozik: ezeknek – az ankiloszauridákkal ellentétben – nincs farokbuzogányuk. Agykoponyájának vizsgálata alapján viszonylag nagy, fejlett agya volt a rokonaihoz képest.' },
      { type: 'kerdes', title: 'Tudtak repülni a dinoszauruszok?', art: flight, caption: 'A Bakonydraco repülő hüllő volt, a galamb pedig dinoszaurusz – furcsa, de igaz!',
        text: ['Az ősidők nagy repülői, a **pteroszauruszok**, nem dinoszauruszok, csak rokonaik voltak. Bőrből volt a szárnyuk. Iharkútról is ismerünk egyet: a **Bakonydraco** szárnya kb. 3,5 méter széles volt.',
          'Igazi repülő dinoszauruszok viszont ma is élnek: a **madarak**! A madarak kis, tollas, húsevő dinoszauruszokból fejlődtek ki.'],
        tudtad: 'Sok dinoszaurusznak volt tolla, például a Velociraptornak is. Ez csak kb. pulyka nagyságú volt, nem óriás.' },
      { type: 'kerdes', title: 'Hogyan haltak ki?', art: impact, caption: 'A becsapódás nyoma ma a föld és a tenger alatt rejtőzik.',
        text: ['**66 millió évvel** ezelőtt egy kb. 10 kilométeres kisbolygó csapódott a Földbe, a mai Mexikó területén. Óriási por- és koromfelhő takarta el a Napot, lehűlt az idő, a növények elpusztultak.',
          'Előbb a növényevők, aztán a húsevők maradtak élelem nélkül. A kisebb állatok – köztük madarak, emlősök, teknősök, krokodilok – közül sokan túlélték.'],
        extra: 'A becsapódás bizonyítéka a világszerte megtalálható, irídiumban gazdag vékony agyagréteg és a Yucatán-félsziget alatt rejlő Chicxulub-kráter. A kihalásban a korabeli indiai (Dekkán) vulkanizmus is szerepet játszhatott.' },
      { type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🐦', t: 'A tyúk és a veréb is dinoszaurusz-leszármazott. A tudósok szerint a madarak a **ma élő dinoszauruszok**.' },
          { icon: '⏳', t: 'A Stegosaurus kb. 150 millió éve élt. Hozzá képest a T. rex (68–66 millió éve) időben **közelebb** él hozzánk, mint a Stegosaurushoz!' },
          { icon: '🥚', t: 'Minden dinoszaurusz **tojásból** kelt ki. Egyes fajok fészket raktak, és vigyáztak a kicsinyeikre.' },
          { icon: '🔎', t: 'Új dinoszauruszfajokat ma is fedeznek fel – évente több tucatot. Talán te is felfedezel egyet!' }
        ] }
    ],
    quiz: [
      { q: 'Mikor haltak ki a dinoszauruszok (a madarak kivételével)?', options: ['6 millió éve', '66 millió éve', '666 millió éve', '6600 éve'], answer: 1, explain: 'A kisbolygó 66 millió éve csapódott be, ekkor zárult le a kréta időszak.' },
      { q: 'Melyik magyar lelőhelyen találták meg az Ajkaceratops és a Hungarosaurus csontjait?', options: ['Iharkút (Bakony)', 'Tihany (Balaton)', 'Hortobágy', 'Mecsek'], answer: 0, explain: 'Iharkút a Bakonyban van; a leletek kb. 85 millió évesek.' },
      { q: 'Melyik ma élő állatcsoport fejlődött ki dinoszauruszokból?', options: ['A békák', 'A halak', 'A madarak', 'A pókok'], answer: 2, explain: 'A madarak kis, tollas, húsevő dinoszauruszokból fejlődtek ki.' },
      { q: 'Mi védte a Hungarosaurust a ragadozóktól?', options: ['Mérges fullánk', 'Csontlemezekből álló páncél és tüskék', 'Hosszú szárny', 'Vastag bunda'], answer: 1, explain: 'A hátát csontlemezek borították, a vállán tüskék nőttek.' },
      { q: 'Hogyan lesz a dinoszaurusz csontjából kövület?', options: ['Megfagy a jégben', 'A Nap kiszárítja', 'Iszap fedi be, és millió évek alatt ásványok töltik ki, kővé válik', 'A kutatók festik be'], answer: 2, explain: 'Gyors betemetődés, majd az ásványok lassú beépülése kell hozzá.' }
    ],
    stickers: { read: { name: 'Ajkaceratops', svg: stickerRead }, quiz: { name: 'Dinotojás', svg: stickerQuiz } }
  });
})();
