/* Képes füzet: Az emberi test. Formátum: js/kepesfuzet.js.
 * A számadatok kerekített, tankönyvi értékek (felnőtt ember): 206 csont, nyugalmi pulzus 60–100/perc, kb. 5 liter vér,
 * több mint 600 izom, kb. 86 milliárd idegsejt az agyban, 20 tejfog és 32 maradó fog. */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, t = K.t, lab = K.lab;
  var INK = '#2b2b2b', RED = '#d9534f', BLUE = '#4a7cc9', BONE = '#f4ead2', SKIN = '#f2c9a5';
  function bone(x1, y1, x2, y2, w) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + INK + '" stroke-width="' + (w + 3) + '" stroke-linecap="round"/>' +
      '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + BONE + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }
  function head(x, y, dx, dy, c) { /* nyílhegy az (x,y) pontban, (dx,dy) irányba */
    var l = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / l, uy = dy / l, px = -uy, py = ux;
    return '<polygon points="' + x + ',' + y + ' ' + (x - ux * 10 + px * 5).toFixed(1) + ',' + (y - uy * 10 + py * 5).toFixed(1) + ' ' + (x - ux * 10 - px * 5).toFixed(1) + ',' + (y - uy * 10 - py * 5).toFixed(1) + '" fill="' + c + '" stroke="' + INK + '" stroke-width=".8"/>';
  }
  function paper(c) { return '<rect width="400" height="300" fill="' + (c || '#fdf8ec') + '"/>'; }

  /* csontváz elölnézetben */
  function side(sg) { /* sg = 1: a rajz jobb fele, -1: bal fele */
    function X(x) { return 200 + sg * x; }
    return bone(X(6), 72, X(38), 74, 4) + bone(X(40), 78, X(48), 134, 6) + bone(X(48), 136, X(54), 184, 4) +
      '<ellipse cx="' + X(56) + '" cy="196" rx="6" ry="10" fill="' + BONE + '" stroke="' + INK + '" stroke-width="2"/>' +
      bone(X(16), 178, X(20), 230, 7) + '<circle cx="' + X(20) + '" cy="232" r="5" fill="' + BONE + '" stroke="' + INK + '" stroke-width="2"/>' +
      bone(X(20), 238, X(20), 276, 5) + bone(X(20), 280, X(34), 284, 4);
  }
  var skeleton = K.svg(paper() +
    '<ellipse cx="200" cy="38" rx="20" ry="23" fill="' + BONE + '" stroke="' + INK + '" stroke-width="2.2"/>' +
    '<circle cx="192" cy="36" r="4.5" fill="#555"/><circle cx="208" cy="36" r="4.5" fill="#555"/><path d="M193 52 h14" stroke="' + INK + '" stroke-width="2"/>' +
    '<line x1="200" y1="62" x2="200" y2="166" stroke="' + INK + '" stroke-width="8"/><line x1="200" y1="62" x2="200" y2="166" stroke="' + BONE + '" stroke-width="5" stroke-dasharray="5 2"/>' +
    [84, 94, 104, 114, 124].map(function (y, i) { var w = 26 - Math.abs(i - 1.5) * 2; return '<path d="M200 ' + y + ' C' + (200 - w - 8) + ' ' + (y - 2) + ' ' + (200 - w - 8) + ' ' + (y + 12) + ' ' + (200 - w + 4) + ' ' + (y + 14) + ' M200 ' + y + ' C' + (200 + w + 8) + ' ' + (y - 2) + ' ' + (200 + w + 8) + ' ' + (y + 12) + ' ' + (200 + w - 4) + ' ' + (y + 14) + '" fill="none" stroke="' + INK + '" stroke-width="2.4"/>'; }).join('') +
    side(1) + side(-1) +
    '<path d="M174 160 C178 150 222 150 226 160 L222 178 C214 172 186 172 178 178 Z" fill="' + BONE + '" stroke="' + INK + '" stroke-width="2.2"/>' +
    lab(186, 30, 120, 22, 'koponya', 'end') + lab(214, 73, 300, 52, 'kulcscsont', 'start') + lab(226, 100, 300, 92, 'bordák', 'start') +
    lab(200, 140, 120, 140, 'gerincoszlop', 'end') + lab(244, 110, 300, 128, 'felkarcsont', 'start') + lab(222, 168, 300, 166, 'medence', 'start') +
    lab(217, 205, 300, 204, 'combcsont\n(a leghosszabb)', 'start') + lab(180, 256, 120, 256, 'sípcsont', 'end') + lab(149, 160, 110, 186, 'alkar\n(2 csont)', 'end') +
    lab(256, 196, 300, 244, 'kéz: 27 csont', 'start'),
    'A felnőtt csontváz elölnézetben, felcímkézve: koponya, kulcscsont, bordák, gerinc, felkarcsont, medence, combcsont, sípcsont');

  var heart = K.svg(paper() +
    '<path d="M150 70 L150 30 M150 70" stroke="' + BLUE + '" stroke-width="18" stroke-linecap="round" fill="none"/>' +
    '<path d="M232 76 C232 30 300 22 316 60 L316 92" stroke="' + INK + '" stroke-width="22" fill="none"/><path d="M232 76 C232 30 300 22 316 60 L316 92" stroke="' + RED + '" stroke-width="17" fill="none"/>' +
    '<path d="M196 80 C196 46 150 40 118 52" stroke="' + INK + '" stroke-width="19" fill="none"/><path d="M196 80 C196 46 150 40 118 52" stroke="' + BLUE + '" stroke-width="14" fill="none"/>' +
    '<path d="M200 270 C150 240 104 200 104 140 C104 100 130 76 164 76 C182 76 194 84 200 92 C206 84 222 76 240 76 C276 76 300 100 300 140 C300 200 250 240 200 270 Z" fill="#f0b9b4" stroke="' + INK + '" stroke-width="2.5"/>' +
    '<path d="M200 96 C200 96 112 100 116 142 C120 168 150 140 196 146 Z" fill="#9dbbe8" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M200 96 C200 96 290 100 288 142 C284 168 250 140 204 146 Z" fill="#f2918c" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M196 152 C150 150 120 170 132 200 C150 232 180 248 196 256 Z" fill="#7da6e0" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M204 152 C250 150 288 170 276 204 C262 234 226 250 204 258 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M150 146 l8 8 l8 -8 M240 146 l8 8 l8 -8" fill="none" stroke="#fff" stroke-width="3"/>' +
    lab(150, 34, 90, 30, 'gyűjtőér\n(a testből)', 'end') + lab(118, 52, 80, 80, 'tüdőverőér\n(a tüdőbe)', 'end') + lab(300, 40, 340, 20, 'aorta (főverőér)', 'end') +
    lab(140, 118, 72, 120, 'jobb pitvar', 'end') + lab(150, 200, 76, 210, 'jobb kamra', 'end') + lab(260, 118, 330, 112, 'bal pitvar', 'start') +
    lab(250, 200, 310, 214, 'bal kamra\n(a legerősebb)', 'start') + lab(248, 152, 330, 160, 'billentyű\n(szelep)', 'start') +
    t(200, 292, 'Szemből nézzük: a szív JOBB fele a rajz bal oldalán van.', { s: 11 }),
    'A szív metszete: két pitvar, két kamra, billentyűk, aorta, tüdőverőér, gyűjtőér');

  var circulation = K.svg(paper() +
    '<path d="M150 30 C110 30 100 60 104 90 C108 110 150 110 160 96 L170 40 Z" fill="#f4b6c2" stroke="' + INK + '" stroke-width="2"/><path d="M250 30 C290 30 300 60 296 90 C292 110 250 110 240 96 L230 40 Z" fill="#f4b6c2" stroke="' + INK + '" stroke-width="2"/>' +
    t(200, 22, 'TÜDŐ', { s: 13, w: 700 }) +
    '<path d="M200 170 C176 150 150 140 150 124 C150 110 170 104 186 112 L200 120 L214 112 C230 104 250 110 250 124 C250 140 224 150 200 170 Z" fill="#f0b9b4" stroke="' + INK + '" stroke-width="2"/>' +
    '<line x1="200" y1="120" x2="200" y2="166" stroke="' + INK + '" stroke-width="1.5"/>' + t(200, 144, 'SZÍV', { s: 11, w: 700 }) +
    '<rect x="110" y="228" width="180" height="50" rx="12" fill="#f2d6b3" stroke="' + INK + '" stroke-width="2"/>' + t(200, 250, 'A TEST', { s: 13, w: 700 }) + t(200, 266, 'izmok, agy, szervek', { s: 11 }) +
    '<path d="M168 120 C120 120 110 110 120 98" fill="none" stroke="' + BLUE + '" stroke-width="5"/>' + head(122, 96, 1, -2, BLUE) +
    '<path d="M300 76 C330 92 326 128 252 132" fill="none" stroke="' + RED + '" stroke-width="5"/>' + head(250, 132, -1, 0, RED) +
    '<path d="M232 150 C300 160 320 200 290 236" fill="none" stroke="' + RED + '" stroke-width="5"/>' + head(288, 240, -1, 2, RED) +
    '<path d="M110 240 C70 210 90 160 166 150" fill="none" stroke="' + BLUE + '" stroke-width="5"/>' + head(168, 150, 2, -.2, BLUE) +
    '<rect x="300" y="236" width="94" height="56" rx="8" fill="#fff" stroke="' + INK + '"/><line x1="308" y1="252" x2="330" y2="252" stroke="' + RED + '" stroke-width="5"/>' + t(334, 256, 'sok oxigén', { s: 10.5, a: 'start' }) +
    '<line x1="308" y1="276" x2="330" y2="276" stroke="' + BLUE + '" stroke-width="5"/>' + t(334, 280, 'kevés oxigén', { s: 10.5, a: 'start' }) +
    t(200, 92, 'kis vérkör', { s: 11.5, w: 700 }) + t(340, 176, 'nagy vérkör', { s: 11.5, w: 700 }),
    'A vérkeringés vázlata: a szív a tüdőbe és a testbe pumpálja a vért; piros: sok oxigén, kék: kevés oxigén');

  var lungs = K.svg(paper() +
    '<rect x="192" y="18" width="16" height="78" rx="6" fill="#e8d5c0" stroke="' + INK + '" stroke-width="2"/>' + [28, 40, 52, 64, 76].map(function (y) { return '<line x1="193" y1="' + y + '" x2="207" y2="' + y + '" stroke="' + INK + '"/>'; }).join('') +
    '<path d="M196 100 C150 92 120 120 110 170 C104 210 112 236 140 236 C170 236 186 214 190 180 Z" fill="#f4b6c2" stroke="' + INK + '" stroke-width="2.2"/>' +
    '<path d="M204 100 C250 92 284 120 292 170 C298 210 290 236 262 236 C236 236 214 214 210 180 Z" fill="#f4b6c2" stroke="' + INK + '" stroke-width="2.2"/>' +
    '<path d="M200 94 L174 120 L160 150 M174 120 L150 132 M160 150 L144 176 M160 150 L170 186 M200 94 L226 120 L240 150 M226 120 L252 132 M240 150 L256 178 M240 150 L230 188" fill="none" stroke="#b05a6e" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M90 250 C150 220 250 220 310 250" fill="none" stroke="#c9844e" stroke-width="7" stroke-linecap="round"/>' +
    '<circle cx="345" cy="70" r="40" fill="#fff" stroke="' + INK + '" stroke-width="1.5"/><path d="M256 178 L310 92" stroke="' + INK + '" stroke-dasharray="3 3"/>' +
    '<path d="M345 32 L345 60" stroke="#b05a6e" stroke-width="3"/>' + [[333, 70], [345, 66], [357, 70], [339, 82], [351, 82], [345, 94], [329, 86], [361, 86]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#f4b6c2" stroke="' + INK + '" stroke-width="1.2"/>'; }).join('') +
    lab(192, 40, 120, 36, 'légcső\n(porcgyűrűkkel)', 'end') + lab(160, 150, 70, 120, 'hörgők', 'end') + lab(120, 200, 60, 200, 'tüdő', 'end') +
    lab(200, 230, 200, 272, 'rekeszizom – ez húzza le a tüdőt belégzéskor', 'middle') + t(345, 126, 'léghólyagocskák', { s: 11.5, w: 700 }),
    'A légzőszervek: légcső, hörgők, két tüdő, rekeszizom; nagyítva a léghólyagocskák');

  var digest = K.svg(paper() +
    '<path d="M150 20 C150 4 250 4 250 20 L250 60 C300 70 320 100 320 140 L320 290 L80 290 L80 140 C80 100 100 70 150 60 Z" fill="#f7e3cf" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M200 22 C200 40 200 70 204 110" fill="none" stroke="#c0505a" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M110 118 C150 100 200 108 196 140 C192 164 140 170 110 150 Z" fill="#8b4a3a" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M204 110 C250 100 274 120 262 150 C250 176 214 172 206 160 C220 156 238 150 236 136 C232 124 214 124 204 128 Z" fill="#e88a7d" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M120 270 L120 190 C120 176 132 172 146 172 L256 172 C272 172 282 180 282 194 L282 260" fill="none" stroke="#c98f5a" stroke-width="13" stroke-linecap="round"/>' +
    '<path d="M150 196 C170 186 190 206 210 196 C230 186 250 206 256 200 M150 214 C170 204 190 224 210 214 C230 204 250 224 256 218 M150 232 C170 222 190 242 210 232 C230 222 250 242 256 236 M150 250 C170 240 190 260 210 250" fill="none" stroke="#e8a99a" stroke-width="7" stroke-linecap="round"/>' +
    lab(200, 50, 120, 44, 'nyelőcső', 'end') + lab(140, 130, 60, 112, 'máj', 'end') + lab(250, 130, 340, 104, 'gyomor', 'start') +
    lab(200, 224, 318, 230, 'vékonybél\n(több méter!)', 'start') + lab(120, 230, 60, 240, 'vastagbél', 'end') + t(200, 16, 'száj ↓', { s: 11 }),
    'Az emésztőrendszer: nyelőcső, gyomor, máj, vékonybél, vastagbél');

  var brain = K.svg(paper() +
    '<defs><clipPath id="kf-et-agy"><path d="M70 150 C60 80 130 40 210 44 C290 46 340 90 336 150 C334 180 310 196 280 196 L120 196 C90 196 74 176 70 150 Z"/></clipPath></defs>' +
    '<g clip-path="url(#kf-et-agy)"><rect x="0" y="0" width="190" height="150" fill="#f2b880"/><rect x="190" y="0" width="100" height="150" fill="#a9cba3"/><rect x="290" y="0" width="110" height="200" fill="#a8c6e0"/>' +
    '<path d="M60 160 C120 140 200 140 290 150 L290 200 L60 200 Z" fill="#e8b4d0"/>' +
    '<path d="M110 80 c20 -10 30 10 50 0 M120 110 c20 -10 30 10 50 0 M220 70 c20 -10 30 10 50 0 M230 110 c20 -10 30 10 40 0 M300 120 c10 -10 20 10 26 0 M150 170 c20 -8 40 8 60 0" fill="none" stroke="#8a6a50" stroke-width="1.6"/></g>' +
    '<path d="M70 150 C60 80 130 40 210 44 C290 46 340 90 336 150 C334 180 310 196 280 196 L120 196 C90 196 74 176 70 150 Z" fill="none" stroke="' + INK + '" stroke-width="2.5"/>' +
    '<path d="M250 200 C260 236 300 244 320 226 C340 210 330 190 300 192 Z" fill="#d8c38a" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M230 196 L236 270 L256 270 L256 198" fill="#cfb08a" stroke="' + INK + '" stroke-width="2"/>' +
    lab(120, 100, 40, 40, 'homloklebeny:\ngondolkodás, tervezés', 'start') + lab(240, 90, 250, 20, 'fali lebeny: tapintás', 'start') +
    lab(316, 140, 360, 120, 'nyakszirti\nlebeny: látás', 'middle') + lab(160, 178, 80, 230, 'halántéklebeny:\nhallás, emlékek', 'middle') +
    lab(300, 220, 350, 262, 'kisagy:\negyensúly', 'middle') + lab(246, 250, 170, 270, 'agytörzs: légzés, szívverés', 'end') +
    t(40, 168, '← ELÖL', { s: 11, a: 'start', w: 700 }),
    'Az agy oldalnézetben a lebenyekkel és feladataikkal; alatta a kisagy és az agytörzs');

  var eye = K.svg(paper() +
    '<circle cx="230" cy="150" r="100" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' +
    '<path d="M230 52 A98 98 0 0 1 230 248" fill="none" stroke="#e07a5f" stroke-width="7"/>' +
    '<path d="M142 104 C118 124 118 176 142 196" fill="#dff1fb" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M148 100 L148 132 M148 168 L148 200" stroke="#5a8f5a" stroke-width="8"/>' +
    '<ellipse cx="168" cy="150" rx="12" ry="28" fill="#f6e7a6" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M326 140 L390 132 L390 168 L326 160 Z" fill="#f2d18b" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M20 100 L168 140 L326 186 M20 200 L168 160 L326 114" fill="none" stroke="#f0a020" stroke-width="2" stroke-dasharray="6 3"/>' +
    '<path d="M20 200 L20 100 M12 112 L20 100 L28 112" fill="none" stroke="#2e7d32" stroke-width="4"/>' +
    '<path d="M318 114 L318 186 M310 174 L318 186 L326 174" fill="none" stroke="#2e7d32" stroke-width="4"/>' +
    lab(130, 150, 60, 236, 'szaruhártya', 'middle') + lab(148, 116, 110, 40, 'szivárványhártya\n(a szem színe)', 'middle') + lab(150, 150, 120, 280, 'pupilla (nyílás)', 'end') +
    lab(170, 172, 200, 270, 'lencse', 'start') + lab(286, 82, 330, 40, 'ideghártya\n(retina)', 'middle') + lab(370, 150, 370, 210, 'látóideg\n→ agy', 'middle') +
    t(20, 90, 'tárgy', { s: 11.5, a: 'start' }) + lab(318, 150, 280, 150, 'fordított kép', 'end'),
    'A szem metszete: szaruhártya, szivárványhártya, pupilla, lencse, retina és látóideg; a retinán fordított kép keletkezik');

  var ear = K.svg(paper() +
    '<path d="M40 60 C80 30 110 60 100 100 C94 124 110 140 110 160 C110 200 80 230 52 220 C70 200 60 180 60 160 C60 120 30 100 40 60 Z" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="2.2"/>' +
    '<path d="M100 140 L210 140 L210 164 L100 164 Z" fill="#f7e3cf" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M212 132 L212 172" stroke="#c0505a" stroke-width="4"/>' +
    '<path d="M216 140 l14 -8 l6 12 Z" fill="' + BONE + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M236 138 l10 -4 l2 14 l-8 4 Z" fill="' + BONE + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M250 146 l14 0 l0 10 l-14 0 Z" fill="' + BONE + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M300 150 m0 0 a10 10 0 1 1 10 10 a20 20 0 1 1 -20 -20 a30 30 0 1 1 30 30" fill="none" stroke="#7a5ca8" stroke-width="7"/>' +
    '<path d="M330 170 C350 180 370 180 392 172" fill="none" stroke="#f2b134" stroke-width="5"/>' +
    '<path d="M14 150 q6 -8 12 0 t12 0 t12 0" fill="none" stroke="' + BLUE + '" stroke-width="2.5"/>' +
    lab(60, 80, 30, 34, 'fülkagyló', 'start') + lab(150, 152, 150, 210, 'hallójárat', 'middle') + lab(212, 168, 200, 240, 'dobhártya', 'middle') +
    lab(242, 136, 236, 56, 'hallócsontok: kalapács,\nüllő, kengyel', 'middle') + lab(300, 130, 312, 100, 'csiga\n(hallószerv)', 'middle') + lab(380, 175, 370, 230, 'hallóideg → agy', 'end') +
    t(30, 136, 'hang', { s: 11, a: 'start' }),
    'A fül felépítése: fülkagyló, hallójárat, dobhártya, hallócsontok, csiga, hallóideg');

  var arm = K.svg(paper() +
    bone(80, 120, 220, 150, 12) + bone(222, 156, 300, 60, 9) + '<circle cx="222" cy="152" r="9" fill="' + BONE + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M100 112 C140 70 200 80 218 132 C190 128 150 126 100 124 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M100 132 C140 150 190 170 214 162 C180 172 130 168 100 144 Z" fill="#e89a96" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M300 60 l16 -18 l8 6 l-12 22 Z" fill="' + BONE + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M218 132 L232 128" stroke="#f5f0e0" stroke-width="4"/><path d="M218 132 L232 128" stroke="' + INK + '" stroke-width="1" fill="none"/>' +
    '<path d="M178 54 C190 44 200 44 206 56" fill="none" stroke="' + INK + '" stroke-width="2"/>' + head(207, 58, .4, 1, INK) +
    lab(160, 92, 150, 40, 'bicepsz: ÖSSZEHÚZÓDIK\n(megrövidül, megvastagszik)', 'middle') + lab(160, 158, 140, 210, 'tricepsz: elernyed', 'middle') +
    lab(222, 160, 250, 210, 'könyökízület', 'start') + lab(226, 130, 280, 140, 'ín: izmot a\ncsonthoz köti', 'start') +
    lab(120, 122, 90, 190, 'felkarcsont', 'middle') + lab(270, 100, 330, 110, 'alkar', 'start') +
    t(200, 272, 'Az izom csak HÚZNI tud – ezért dolgoznak párban.', { s: 12, w: 700 }),
    'A kar izmai: a bicepsz összehúzódik, a tricepsz elernyed, az ín a csonthoz rögzíti az izmot');

  var skin = K.svg(paper('#e3f0f7') +
    '<rect x="20" y="80" width="360" height="22" fill="#f2c9a5" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<rect x="20" y="102" width="360" height="100" fill="#f4b6b0" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<rect x="20" y="202" width="360" height="70" fill="#f8e3a0" stroke="' + INK + '" stroke-width="1.6"/>' +
    [40, 80, 120, 160, 200, 240, 280, 320, 360].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (226 + (i % 2) * 22) + '" r="16" fill="none" stroke="#c9a640" stroke-width="1.5"/>'; }).join('') +
    '<path d="M110 80 C108 70 112 66 116 70" fill="#f2c9a5" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M114 170 L114 30" stroke="#5a3a1a" stroke-width="3"/><ellipse cx="114" cy="170" rx="9" ry="14" fill="#d98c7a" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M118 150 L150 118" stroke="' + RED + '" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M270 80 L270 160" stroke="#3b7fc4" stroke-width="2.5"/><path d="M270 160 c-14 4 -14 16 0 18 c14 2 14 14 0 16 c-14 2 -14 -10 0 -12" fill="none" stroke="#3b7fc4" stroke-width="3"/>' +
    '<path d="M330 102 C330 130 340 170 336 200" fill="none" stroke="' + RED + '" stroke-width="3"/><path d="M342 102 C342 130 352 170 348 200" fill="none" stroke="' + BLUE + '" stroke-width="3"/>' +
    lab(60, 90, 40, 46, 'hám (felhám)', 'start') + t(60, 150, 'irha', { s: 13, w: 700 }) + t(60, 240, 'bőralja (zsír)', { s: 12, w: 700, a: 'start' }) +
    lab(114, 40, 150, 30, 'szőrszál', 'start') + lab(140, 128, 190, 140, 'szőrmerevítő izom:\nhidegben összehúzódik', 'start') +
    lab(270, 180, 300, 230, 'verejtékmirigy', 'start') + lab(336, 150, 380, 44, 'erek', 'end') + lab(112, 74, 196, 62, 'libabőr: kis dudor', 'start'),
    'A bőr rétegei: hám, irha, bőralja; szőrszál a szőrmerevítő izommal, verejtékmirigy, erek');

  var tooth = K.svg(paper() +
    '<rect x="100" y="150" width="200" height="140" fill="#e8a5a0"/><rect x="100" y="190" width="200" height="100" fill="#e8dcc0"/>' +
    '<path d="M140 60 C140 40 170 34 200 44 C230 34 260 40 260 60 L258 150 C256 200 240 260 226 270 C216 240 210 200 200 190 C190 200 184 240 174 270 C160 260 144 200 142 150 Z" fill="#fffef6" stroke="' + INK + '" stroke-width="2.5"/>' +
    '<path d="M152 66 C152 54 172 50 200 58 C228 50 248 54 248 66 L246 150 C244 190 234 240 226 256 C218 232 212 196 200 180 C188 196 182 232 174 256 C166 240 156 190 154 150 Z" fill="#f2e2b4" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M176 90 C176 80 224 80 224 90 L222 150 C220 176 214 200 212 236 L208 236 C206 200 202 186 200 176 C198 186 194 200 192 236 L188 236 C186 200 180 176 178 150 Z" fill="#e57373" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M190 236 L188 290 M210 236 L212 290" stroke="' + RED + '" stroke-width="2"/>' +
    lab(148, 60, 12, 24, 'zománc – a test\nlegkeményebb anyaga', 'start') + lab(160, 110, 90, 110, 'dentin\n(fogcsont)', 'end') +
    lab(200, 120, 276, 70, 'fogbél: erek, idegek', 'start') + lab(270, 170, 330, 160, 'íny', 'start') + lab(232, 240, 330, 230, 'gyökér a\nállcsontban', 'start') +
    t(330, 30, 'KORONA', { s: 12, w: 700 }),
    'Egy őrlőfog metszete: zománc, dentin, fogbél, íny, gyökér');

  var cover = K.svg(paper('#fde9e4') +
    '<circle cx="200" cy="62" r="34" fill="' + SKIN + '" stroke="' + INK + '" stroke-width="2"/><path d="M168 52 C170 26 230 22 232 52 C220 40 186 38 168 52 Z" fill="#7a4a2a" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<circle cx="188" cy="62" r="3" fill="' + INK + '"/><circle cx="212" cy="62" r="3" fill="' + INK + '"/><path d="M190 78 C196 84 204 84 210 78" fill="none" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M150 104 C150 98 250 98 250 104 L262 210 L138 210 Z" fill="#7fb3e0" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M150 108 L110 180 M250 108 L290 180" stroke="' + SKIN + '" stroke-width="16" stroke-linecap="round"/><path d="M150 108 L110 180 M250 108 L290 180" stroke="' + INK + '" stroke-width="1" fill="none"/>' +
    '<rect x="152" y="210" width="40" height="70" fill="#4a5a7a" stroke="' + INK + '" stroke-width="2"/><rect x="208" y="210" width="40" height="70" fill="#4a5a7a" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M172 128 C160 124 156 150 168 166 C178 176 190 164 192 150 Z M228 128 C240 124 244 150 232 166 C222 176 210 164 208 150 Z" fill="#f4b6c2" stroke="' + INK + '" stroke-width="1.5" opacity=".95"/>' +
    '<path d="M210 168 C200 160 192 166 196 176 C200 184 210 190 212 192 C214 190 226 182 226 174 C228 164 218 160 210 168 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<circle cx="60" cy="80" r="26" fill="#fff" stroke="' + INK + '"/>' + t(60, 86, '206', { s: 16, w: 700, c: '#3b6ea5' }) + t(60, 122, 'csont', { s: 11 }) +
    '<circle cx="340" cy="80" r="26" fill="#fff" stroke="' + INK + '"/>' + t(340, 86, '600+', { s: 15, w: 700, c: '#c0392b' }) + t(340, 122, 'izom', { s: 11 }),
    'Gyerek, akinek átlátszó mellkasában a tüdő és a szív látszik');

  var stickerRead = '<path d="M50 84 C30 70 14 56 14 38 C14 24 26 16 36 16 C44 16 48 22 50 26 C52 22 56 16 64 16 C74 16 86 24 86 38 C86 56 70 70 50 84 Z" fill="' + RED + '" stroke="#2b2b2b" stroke-width="2.5"/>' +
    '<path d="M22 48 H36 L42 36 L50 62 L56 44 H78" fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>';
  var stickerQuiz = '<path d="M30 24 C30 14 44 12 50 18 C56 12 70 14 70 24 L68 52 C66 70 62 84 58 88 C54 80 54 64 50 60 C46 64 46 80 42 88 C38 84 34 70 32 52 Z" fill="#fffef6" stroke="#2b2b2b" stroke-width="2.5"/>' +
    '<circle cx="42" cy="36" r="2.5" fill="#2b2b2b"/><circle cx="58" cy="36" r="2.5" fill="#2b2b2b"/><path d="M42 44 C46 50 54 50 58 44" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M70 14 l3 7 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1 Z" fill="#f6c443" stroke="#2b2b2b" stroke-width="1.2"/>';

  S.addFuzet({
    id: 'emberi-test', order: 2, title: 'Az emberi test', icon: '🫀', color: '#b5473f',
    blurb: 'Csontok, szív, tüdő, agy és társaik – nézz be a saját testedbe!',
    cover: cover,
    links: [
      { href: '#/felfedezo/csontvaz', label: '🦴 Csontváz – szétszedhető modell' },
      { href: '#/felfedezo/sziv', label: '🫀 Szív – szétszedhető modell' },
      { href: '#/felfedezo/agy', label: '🧠 Agy – modell' },
      { href: '#/felfedezo/szem', label: '👁️ Szem – modell' },
      { href: '#/felfedezo/sejt', label: '🔬 Sejt – modell' },
      { href: '#/lecke/bio-alap/emberi-test-1', label: '📗 Lecke: az emberi test' }
    ],
    pages: [
      { type: 'abra', title: 'A csontváz – a test váza', art: skeleton, caption: 'Egy felnőtt csontváza elölről. Nézd meg forgatható modellen is: [[csontvaz|csontváz modell]].',
        text: ['Egy felnőtt embernek **206 csontja** van. A csontok tartják a testet, védik a belső szerveket – a koponya az agyat, a bordák a szívet és a tüdőt –, és az izmokkal együtt mozgatnak bennünket.'],
        tudtad: 'Egy újszülöttnek csaknem 300 csontja van! Növés közben sok kis csont összenő – így lesz belőlük végül 206.',
        extra: 'A csontváz élő szövet: folyamatosan épül és bomlik, kb. tízévente nagyjából teljesen megújul. A vörös csontvelőben naponta sok milliárd új vérsejt keletkezik.' },
      { type: 'kerdes', title: 'Miért ver a szívünk?', art: heart, caption: 'A szív négy üregből áll: két pitvarból és két kamrából. Modellen is megnézheted: [[sziv|szív modell]].',
        text: ['A szív egy **izom**, nagyjából akkora, mint az ökölbe szorított kezed. Minden dobbanásnál összehúzódik, és kipréseli magából a vért az erekbe – mint amikor egy vizes szivacsot összenyomsz.',
          'Egy felnőtt szíve nyugalomban percenként kb. **60–100-szor** ver, egy gyereké egy kicsit gyorsabban. A szívhang a becsukódó **billentyűk** hangja: ezek a szelepek nem engedik visszafolyni a vért.'],
        tudtad: 'A szíved egy nap alatt kb. százezerszer dobban – és egész életedben egyszer sem pihen meg.' },
      { type: 'abra', title: 'Utazás a vérrel', art: circulation, caption: 'Két kör: a kis vérkör a tüdőbe, a nagy vérkör az egész testbe viszi a vért.',
        text: ['A vér a tüdőben **oxigént** vesz fel, a szív a testbe pumpálja, ott leadja az oxigént, és visszaviszi a felesleges szén-dioxidot. Egy felnőtt testében kb. **5 liter** vér kering.'],
        tudtad: 'Ha egy ember összes erét – a legvékonyabb hajszálereket is – egymás után fektetnénk, becslések szerint akár 100 000 km hosszú csövet kapnánk. Ez kétszer is körbeérné a Földet!' },
      { type: 'kerdes', title: 'Miért kell lélegeznünk?', art: lungs, caption: 'A levegő a légcsövön és a hörgőkön át a léghólyagocskákba jut.',
        text: ['A testünk minden sejtjének **oxigén** kell, hogy „elégesse” a táplálékot és energiát nyerjen belőle. Az oxigént a levegőből a **tüdő** veszi fel.',
          'Belégzéskor a **rekeszizom** lefelé húzódik, a mellkas kitágul, és a levegő beáramlik. A tüdőben sok százmillió apró **léghólyagocska** van: itt lép át az oxigén a vérbe.'],
        tudtad: 'Ha a léghólyagocskák falát kiteríthetnénk, nagyjából 70 négyzetméteres felületet kapnánk – mint egy nagyobb lakás alapterülete.' },
      { type: 'kerdes', title: 'Hová lesz az ebéd?', art: digest, caption: 'Az emésztőrendszer: a táplálék útja a szájtól a vastagbélig.',
        text: ['Az emésztés már a **szájban** kezdődik: a fogak összeaprítják, a nyál megpuhítja a falatot. A **nyelőcső** izmai lenyomják a gyomorba.',
          'A **gyomorban** savas emésztőnedv bontja tovább az ételt. A hosszú, tekervényes **vékonybélben** a tápanyagok átjutnak a vérbe, a **vastagbél** pedig vizet szív vissza a maradékból.'],
        tudtad: 'Fejjel lefelé is tudnál nyelni! A nyelőcső izmai hullámszerűen tolják le a falatot, nem a gravitáció.' },
      { type: 'abra', title: 'Az agy – a test irányítóközpontja', art: brain, caption: 'Az agy fő részei és néhány feladatuk (egyszerűsítve). Modell: [[agy|agy modell]].',
        text: ['Az agyad irányít mindent: a gondolkodást, a mozgást, az érzékelést, de a légzést és a szívverést is. Egy felnőtt agya kb. **1,3–1,4 kg**, és kb. **86 milliárd** idegsejt alkotja.'],
        tudtad: 'Az agyad egyik fele a test másik oldalát irányítja: a bal agyfélteke a jobb kezedet mozgatja.',
        extra: 'A lebenyek „feladatai” csak durva térképet adnak: a legtöbb működés (pl. a beszéd vagy az emlékezés) több agyterület hálózatán múlik. A kisagy a mozgások finomhangolásáért és az egyensúlyért felel, az agytörzs az életfontosságú automatikus működésekért.' },
      { type: 'kerdes', title: 'Hogyan látunk?', art: eye, caption: 'A szem úgy működik, mint egy fényképezőgép. Modell: [[szem|szem modell]].',
        text: ['A fény a **pupillán**, a szivárványhártya közepén lévő nyíláson jut be a szembe. A **lencse** összegyűjti, és éles képet vetít a szem hátsó falára, az **ideghártyára** (retinára).',
          'Ez a kép **fejjel lefelé** áll! A látóideg elviszi a jeleket az agyba, és az agy „megfordítja” a képet, így egyenesen látjuk a világot.'],
        tudtad: 'Percenként kb. 15–20-szor pislogsz. A könny minden pislogáskor letörli és nedvesen tartja a szemed felszínét.' },
      { type: 'kerdes', title: 'Hogyan hallunk?', art: ear, caption: 'A hang útja a fülkagylótól a hallóidegig.',
        text: ['A hang valójában a levegő **rezgése**. A fülkagyló összegyűjti, a hallójárat a **dobhártyához** vezeti, ami a hang ritmusára megrezdül.',
          'A rezgést három apró csontocska – a **kalapács, az üllő és a kengyel** – felerősíti és a **csigába** viszi. A csigában lévő érzékelő sejtek idegjellé alakítják, és az agy hangként „hallja”.'],
        tudtad: 'A kengyel a test legkisebb csontja: csak kb. 3 milliméteres – elférne egy rizsszemen.' },
      { type: 'kerdes', title: 'Hogyan mozognak az izmaink?', art: arm, caption: 'Hajlításkor a bicepsz dolgozik, nyújtáskor a tricepsz.',
        text: ['Több mint **600 izmunk** van. Az izom csak **húzni** tud, tolni nem: összehúzódik, és az **ín** segítségével magával húzza a csontot.',
          'Ezért az izmok **párban** dolgoznak. Ha behajlítod a karod, a felkar elülső izma, a bicepsz rövidül meg. Kinyújtáskor a hátsó, a tricepsz húz vissza.'],
        tudtad: 'Egy mosolyhoz is egy csomó arcizmot használsz. Az izmok munka közben hőt is termelnek – ezért melegszel fel futás közben.' },
      { type: 'kerdes', title: 'Miért leszünk libabőrösek?', art: skin, caption: 'A bőr metszete: hám, irha és bőralja.',
        text: ['A **bőr** a test legnagyobb szerve. Véd a kórokozóktól és a napsugárzástól, érzékeli a tapintást, a meleget és a hideget, és szabályozza a test hőmérsékletét.',
          'Minden szőrszál tövénél van egy pici **izom**. Hidegben (vagy ha nagyon meghatódunk) összehúzódik, felállítja a szőrszálat, és a bőrön kis dudor lesz: ez a **libabőr**. Szőrös állatoknál ez melegebb „bundát” ad.'],
        tudtad: 'Melegben a verejtékmirigyek izzadságot termelnek. Ahogy az elpárolog, hűti a bőrt – ez a test saját légkondija.' },
      { type: 'kerdes', title: 'Miért hullik ki a tejfogunk?', art: tooth, caption: 'Egy őrlőfog metszete.',
        text: ['A kisgyereknek **20 tejfoga** van. Az állkapocs nő, a tejfogak alatt pedig már készülnek a nagyobb, erősebb **maradó fogak**. Ezek kitolják a tejfogakat, ezért azok meglazulnak és kiesnek.',
          'Egy felnőttnek **32 maradó foga** lehet (a bölcsességfogakkal együtt). Ezekből már nem nő új – ezért vigyázz rájuk, moss fogat naponta kétszer!'],
        tudtad: 'A tejfogak csírái már születés előtt elkezdenek kialakulni az állkapocsban – jóval azelőtt, hogy kibújnának.' },
      { type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '👆', t: 'Az ujjlenyomatod egyedi: még az egypetéjű ikreké is különbözik.' },
          { icon: '📏', t: 'Reggel kb. 1 centivel magasabb vagy, mint este! Napközben a csigolyák közötti porckorongok kicsit összenyomódnak.' },
          { icon: '🩸', t: 'Egy vörösvértest kb. 120 napig él, és ezalatt sokszor körbeutazza a testedet.' },
          { icon: '🧫', t: 'A testedet több tízezer milliárd sejt építi fel – és mind egyetlen sejtből, egy megtermékenyített petesejtből fejlődött ki.' }
        ] }
    ],
    quiz: [
      { q: 'Hány csontból áll egy felnőtt ember csontváza?', options: ['106', '206', '306', '1006'], answer: 1, explain: 'Felnőttkorban 206 csontunk van; az újszülöttnek több, mert sok csont később összenő.' },
      { q: 'Melyik a test legkisebb csontja?', options: ['A kengyel a fülben', 'A kisujj körme', 'A térdkalács', 'A kulcscsont'], answer: 0, explain: 'A kengyel kb. 3 mm-es hallócsont a középfülben. (A köröm nem csont.)' },
      { q: 'Melyik szerv veszi fel a levegőből az oxigént?', options: ['A gyomor', 'A máj', 'A tüdő', 'A vese'], answer: 2, explain: 'A tüdő léghólyagocskáiban jut át az oxigén a vérbe.' },
      { q: 'Mit csinál a bicepsz, amikor behajlítod a karodat?', options: ['Elernyed', 'Összehúzódik', 'Eltörik', 'Semmit, a csont mozog magától'], answer: 1, explain: 'Az izom csak húzni tud: a bicepsz összehúzódik, a tricepsz elernyed.' },
      { q: 'Hány tejfoga van egy kisgyereknek, amikor mind kinőtt?', options: ['10', '20', '32', '44'], answer: 1, explain: '20 tejfog van; a felnőttnek legfeljebb 32 maradó foga lehet.' }
    ],
    stickers: { read: { name: 'Dobogó szív', svg: stickerRead }, quiz: { name: 'Mosolygó fog', svg: stickerQuiz } }
  });
})();
