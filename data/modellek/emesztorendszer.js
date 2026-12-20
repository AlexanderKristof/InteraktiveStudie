/* Modell: az emberi emésztőrendszer elölnézetben (a test jobb oldala a rajz bal oldalán): száj és nyálmirigyek,
 * nyelőcső, gyomor, máj, epehólyag, hasnyálmirigy, nyombél, vékonybél, vastagbél a féregnyúlvánnyal, végbél.
 * Jobbra fent nagyított bélbolyhok, jobbra lent táblázat: melyik tápanyag hol bomlik le. Vázlatos, nem méretarányos rajz. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  /* felirat a háttér színével körberajzolva: világos és sötét módban is olvasható */
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function lead(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#7f8db0" stroke-width="1"' + NS + '/><circle cx="' + x2 + '" cy="' + y2 + '" r="2" fill="#7f8db0"' + NS + '/>'; }
  /* cső (bél, vezeték): sötét kontúr, színes mag, világos csillanás */
  function tube(d, col, w, edge, shine) {
    return '<path d="' + d + '" fill="none" stroke="' + edge + '" stroke-width="' + f(w + 2.4) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + f(w) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + (shine || 'rgba(255,255,255,.45)') + '" stroke-width="' + f(Math.max(0.7, w * 0.25)) + '" stroke-linecap="round" stroke-linejoin="round" transform="translate(-' + f(w * 0.16) + ' -' + f(w * 0.16) + ')"' + NS + '/>';
  }

  var defs = '<defs>' +
    '<radialGradient id="em-liver" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#c8665a"/><stop offset=".65" stop-color="#9c3b33"/><stop offset="1" stop-color="#6e221d"/></radialGradient>' +
    '<radialGradient id="em-stom" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#f6c2b4"/><stop offset=".7" stop-color="#e39484"/><stop offset="1" stop-color="#b8665a"/></radialGradient>' +
    '<radialGradient id="em-gall" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#b6d96a"/><stop offset="1" stop-color="#5d8a22"/></radialGradient>' +
    '<linearGradient id="em-panc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe3a0"/><stop offset="1" stop-color="#d9a94a"/></linearGradient>' +
    '<radialGradient id="em-gland" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fbe0c0"/><stop offset="1" stop-color="#d99a6a"/></radialGradient>' +
    '<linearGradient id="em-muc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4b6a6"/><stop offset="1" stop-color="#c9786a"/></linearGradient>' +
    '<linearGradient id="em-villus" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e99c8c"/><stop offset=".45" stop-color="#fbd2c6"/><stop offset="1" stop-color="#d98676"/></linearGradient>' +
    '<radialGradient id="em-skin" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#f1c7aa" stop-opacity=".30"/><stop offset="1" stop-color="#d9a27e" stop-opacity=".16"/></radialGradient>' +
    '</defs>';

  /* ---------- Háttér: cím, testkontúr, rekeszizom, adatdoboz, betétkeretek ---------- */
  var backdrop = defs +
    txt(14, 24, 'Az emberi emésztőrendszer', 'lbl', ' font-size="16"') +
    txt(14, 42, 'elölnézet; a test jobb oldala a rajz bal oldalán', 'lbl-muted') +
    // testkontúr
    '<g' + NS + '><ellipse cx="290" cy="94" rx="38" ry="46" fill="url(#em-skin)" stroke="#c9a08a" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    '<path d="M274 136 L274 158 M306 136 L306 158" stroke="#c9a08a" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    '<path d="M274 158 C230 160 176 166 156 196 C146 214 148 250 150 300 C152 360 160 420 176 468 C188 508 224 540 290 546 C356 540 392 508 404 468 C420 420 428 360 430 300 C432 250 434 214 424 196 C404 166 350 160 306 158" fill="url(#em-skin)" stroke="#c9a08a" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    // rekeszizom
    '<path d="M154 236 C206 196 374 196 426 236" fill="none" stroke="#b07a6a" stroke-width="2" stroke-dasharray="6 4" opacity=".7"/></g>' +
    // adatdoboz
    '<g' + NS + '><rect x="10" y="54" width="212" height="96" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(20, 73, 'Néhány szám (felnőtt)', 'lbl', ' font-size="12"') +
    txt(20, 90, 'nyál: naponta kb. 1–1,5 liter', 'lbl-muted', ' font-size="10.5"') +
    txt(20, 105, 'gyomornedv pH: kb. 1,5–3,5 (savas)', 'lbl-muted', ' font-size="10.5"') +
    txt(20, 120, 'a bél belső felülete: kb. 32 m²', 'lbl-muted', ' font-size="10.5"') +
    txt(20, 135, 'a táplálék útja: általában 1–3 nap', 'lbl-muted', ' font-size="10.5"') + '</g>' +
    // betétkeretek
    '<rect x="600" y="16" width="250" height="248" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(610, 36, 'Bélbolyhok – nagyítva', 'lbl', ' font-size="12"') +
    '<rect x="600" y="276" width="250" height="272" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(610, 296, 'Mi hol bomlik le?', 'lbl', ' font-size="12"') +
    // a táblázat rácsa
    '<g' + NS + '>' + txt(700, 320, 'száj', 'lbl-muted', ' font-size="10.5" text-anchor="middle"') + txt(752, 320, 'gyomor', 'lbl-muted', ' font-size="10.5" text-anchor="middle"') +
    txt(810, 320, 'vékonybél', 'lbl-muted', ' font-size="10.5" text-anchor="middle"') +
    '<path d="M610 328 L842 328 M610 362 L842 362 M610 396 L842 396 M610 430 L842 430 M676 312 L676 430 M726 312 L726 430 M778 312 L778 430" stroke="#7f8db0" stroke-width=".8" opacity=".6"/>' +
    txt(612, 349, 'keményítő', 'lbl', ' font-size="10.5"') + txt(612, 383, 'fehérje', 'lbl', ' font-size="10.5"') + txt(612, 417, 'zsír', 'lbl', ' font-size="10.5"') +
    txt(752, 349, '–', 'lbl-muted', ' font-size="11" text-anchor="middle"') + txt(700, 383, '–', 'lbl-muted', ' font-size="11" text-anchor="middle"') +
    txt(700, 417, '–', 'lbl-muted', ' font-size="11" text-anchor="middle"') + txt(752, 417, '–', 'lbl-muted', ' font-size="11" text-anchor="middle"') +
    txt(610, 452, 'végtermékek, amelyek felszívódnak:', 'lbl', ' font-size="10.5"') +
    txt(610, 470, 'keményítő → glükóz (szőlőcukor)', 'lbl-muted', ' font-size="10.5"') +
    txt(610, 486, 'fehérje → aminosavak', 'lbl-muted', ' font-size="10.5"') +
    txt(610, 502, 'zsír → zsírsavak + glicerin', 'lbl-muted', ' font-size="10.5"') +
    txt(610, 526, 'a víz nagy része a vékonybélben,', 'lbl-muted', ' font-size="10"') +
    txt(610, 539, 'a maradék a vastagbélben szívódik fel', 'lbl-muted', ' font-size="10"') + '</g>';

  /* a táblázat pöttyei (a lebontás helye, az enzim nevével) */
  function dot(x, y, s, col) {
    return '<circle cx="' + x + '" cy="' + (y - 8) + '" r="5" fill="' + col + '" stroke="#333" stroke-width=".6"' + NS + '/>' +
      txt(x, y + 6, s, 'lbl-muted', ' font-size="8.5" text-anchor="middle"');
  }

  /* ---------- 1. Száj (ajkak, fogak, nyelv) ---------- */
  var szaj = '<path d="M272 116 C280 110 300 110 308 116 C300 126 280 126 272 116 Z" fill="#b8434a" stroke="#6e1c22" stroke-width="1"/>' +
    '<path d="M276 116 L304 116" stroke="#fff" stroke-width="2.4" stroke-dasharray="3 1"/>' +
    '<path d="M282 119 C288 123 294 123 298 119" fill="none" stroke="#e98a8f" stroke-width="2"' + NS + '/>' +
    '<path d="M278 112 C286 110 294 110 302 112" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.2"' + NS + '/>';

  /* ---------- 2. Nyálmirigyek (fültőmirigy, állkapocs alatti, nyelv alatti) ---------- */
  function gland(cx, cy, rx, ry) {
    var s = '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#em-gland)" stroke="#9a6440" stroke-width="1"/>';
    for (var i = -1; i <= 1; i++) s += '<path d="M' + (cx - rx + 2) + ' ' + f(cy + i * ry * 0.45) + ' Q' + cx + ' ' + f(cy + i * ry * 0.45 + 3) + ' ' + (cx + rx - 2) + ' ' + f(cy + i * ry * 0.45) + '" fill="none" stroke="rgba(154,100,64,.5)" stroke-width=".8"' + NS + '/>';
    return s;
  }
  var nyalmirigy = gland(254, 98, 8, 15) + gland(326, 98, 8, 15) + gland(266, 130, 9, 6) + gland(314, 130, 9, 6) +
    '<path d="M258 104 C266 108 272 112 276 115 M322 104 C314 108 308 112 304 115 M272 128 L282 121 M308 128 L298 121" fill="none" stroke="#c98a5a" stroke-width="1.2"/>';

  /* ---------- 3. Nyelőcső ---------- */
  var ESO = 'M290 124 C290 150 288 180 292 205 C296 224 312 238 332 246';
  var nyelocso = tube(ESO, '#e6a090', 10, '#9a5246') +
    '<path d="M284 162 L296 162 M284 182 L296 182 M286 200 L298 198" stroke="rgba(154,82,70,.45)" stroke-width="1"' + NS + '/>';

  /* ---------- 4. Gyomor ---------- */
  var STOM = 'M330 244 C334 222 374 216 394 232 C416 248 420 292 406 314 C392 336 352 342 322 328 L318 314 C336 316 352 306 356 288 C360 270 344 258 330 244 Z';
  var gyomor = '<path d="' + STOM + '" fill="url(#em-stom)" stroke="#8e4a3e" stroke-width="1.4"/>' +
    // gyomorredők
    '<path d="M346 240 C366 236 388 244 398 262 M352 252 C372 252 390 266 396 286 M362 296 C378 296 392 304 398 312 M340 324 C360 330 380 326 392 318" fill="none" stroke="rgba(142,74,62,.45)" stroke-width="1.1"' + NS + '/>' +
    '<path d="M346 232 C364 226 382 230 392 240" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-linecap="round"' + NS + '/>' +
    // gyomorszáj és gyomorkapu (záróizom)
    '<ellipse cx="320" cy="321" rx="4" ry="8" fill="#c26a5c" stroke="#6e2a22" stroke-width="1"/>';

  /* ---------- 5. Máj ---------- */
  var maj = '<path d="M166 236 C188 210 262 204 318 212 C338 216 344 230 334 240 C320 252 296 258 282 266 C256 280 224 296 198 298 C176 296 164 280 162 262 C162 250 163 242 166 236 Z" fill="url(#em-liver)" stroke="#5a1a16" stroke-width="1.4"/>' +
    // a jobb és bal lebeny határa (sarlós szalag)
    '<path d="M270 212 C272 232 276 250 282 266" fill="none" stroke="#5a1a16" stroke-width="1" opacity=".7"' + NS + '/>' +
    '<path d="M182 238 C206 222 240 216 262 216" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="4" stroke-linecap="round"' + NS + '/>';

  /* ---------- 6. Epehólyag (+ epevezeték) ---------- */
  var epeholyag = '<path d="M254 282 C260 302 266 322 270 346" fill="none" stroke="#3d6a14" stroke-width="3.4" stroke-linecap="round"/>' +
    '<path d="M254 282 C260 302 266 322 270 346" fill="none" stroke="#8fbf3a" stroke-width="1.8" stroke-linecap="round"/>' +
    '<path d="M242 270 C252 264 266 270 266 286 C266 302 256 308 248 304 C238 298 234 280 242 270 Z" fill="url(#em-gall)" stroke="#3d6a14" stroke-width="1.2"/>' +
    '<path d="M244 276 C248 272 254 272 258 276" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="1.6"' + NS + '/>';

  /* ---------- 7. Hasnyálmirigy ---------- */
  var hasnyal = '<path d="M276 352 C286 338 318 344 348 340 C372 336 394 328 410 326 C418 328 416 340 406 344 C384 354 356 360 330 362 C310 364 292 370 282 366 C272 362 272 358 276 352 Z" fill="url(#em-panc)" stroke="#9a7224" stroke-width="1.2"/>';
  for (var pi = 0; pi < 9; pi++) { var px = 292 + pi * 13; hasnyal += '<path d="M' + px + ' ' + (346 - pi * 1.6) + ' l4 12" stroke="rgba(154,114,36,.45)" stroke-width="1"' + NS + '/>'; }
  hasnyal += '<path d="M404 334 C370 344 330 350 300 354 L272 350" fill="none" stroke="#b9862a" stroke-width="1.4"' + NS + '/>';

  /* ---------- 8. Nyombél (patkóbél) ---------- */
  var nyombel = tube('M320 322 C302 322 280 326 272 340 C266 356 270 374 286 380 C302 386 318 380 330 372', '#f0b3a2', 11, '#9a5246') +
    '<circle cx="270" cy="350" r="3" fill="#3d6a14"' + NS + '/>';

  /* ---------- 9. Vékonybél (éhbél és csípőbél kanyarulatai) ---------- */
  var SI = 'M330 372 C338 392 352 404 370 414';
  var rows = [416, 434, 452, 470];
  rows.forEach(function (y, i) {
    var dir = i % 2 === 0 ? -1 : 1, x0 = dir < 0 ? 372 : 232, x1 = dir < 0 ? 232 : 372;
    for (var k = 1; k <= 4; k++) { var xa = x0 + (x1 - x0) * (k - 0.5) / 4, xb = x0 + (x1 - x0) * k / 4; SI += ' Q' + f(xa) + ' ' + (y + (k % 2 ? 5 : -5)) + ' ' + f(xb) + ' ' + y; }
    if (i < rows.length - 1) SI += ' C' + (x1 + dir * 12) + ' ' + y + ' ' + (x1 + dir * 12) + ' ' + rows[i + 1] + ' ' + x1 + ' ' + rows[i + 1];
  });
  SI += ' C344 488 300 496 266 494 C240 492 222 494 206 490';
  var vekonybel = tube(SI, '#f2b8a8', 12, '#a35a4c', 'rgba(255,255,255,.5)');

  /* ---------- 10. Vastagbél (vakbél, féregnyúlvány, felszálló, haránt, leszálló, szigmabél) ---------- */
  var COL = 'M204 500 L198 470 C192 440 194 420 198 404 C202 392 214 390 230 392 L372 392 C392 392 404 398 404 414 L404 470 C404 490 392 496 360 498 C334 500 312 498 300 504';
  var vastagbel = tube(COL, '#d9a77e', 20, '#8a5a34', 'rgba(255,255,255,.35)');
  // a haustrumok (öblösödések) befűződései
  [[188, 470, 208, 470], [186, 446, 206, 446], [188, 422, 208, 422], [250, 382, 250, 402], [282, 382, 282, 402], [314, 382, 314, 402], [346, 382, 346, 402], [394, 424, 414, 424], [394, 450, 414, 450], [394, 474, 414, 474], [362, 488, 362, 508], [332, 490, 330, 510]].forEach(function (h) {
    vastagbel += '<path d="M' + h[0] + ' ' + h[1] + ' L' + h[2] + ' ' + h[3] + '" stroke="rgba(138,90,52,.6)" stroke-width="1.2"' + NS + '/>';
  });
  vastagbel += '<path d="M198 508 C192 520 198 532 210 534" fill="none" stroke="#8a5a34" stroke-width="6.4" stroke-linecap="round"/>' +
    '<path d="M198 508 C192 520 198 532 210 534" fill="none" stroke="#d9a77e" stroke-width="4" stroke-linecap="round"/>' +
    '<ellipse cx="204" cy="504" rx="13" ry="10" fill="#d9a77e" stroke="#8a5a34" stroke-width="1.2"/>';

  /* ---------- 11. Végbél és végbélnyílás ---------- */
  var vegbel = tube('M300 504 C296 512 294 522 294 532', '#c99070', 18, '#7a4a2a') +
    '<path d="M286 538 L302 538" stroke="#6e2a22" stroke-width="3" stroke-linecap="round"/>';

  /* ---------- 12. Bélbolyhok (betétrajz) ---------- */
  var bolyhok = '<path d="M610 206 L842 206 L842 244 L610 244 Z" fill="url(#em-muc)" stroke="#9a5246" stroke-width="1"/>' +
    '<path d="M610 226 L842 226" stroke="rgba(154,82,70,.4)" stroke-width="1" stroke-dasharray="4 3"' + NS + '/>';
  [632, 676, 720, 764, 808].forEach(function (x, i) {
    var top = 70 + (i % 2) * 10;
    bolyhok += '<path d="M' + (x - 15) + ' 208 L' + (x - 15) + ' ' + (top + 14) + ' C' + (x - 15) + ' ' + (top - 4) + ' ' + (x + 15) + ' ' + (top - 4) + ' ' + (x + 15) + ' ' + (top + 14) + ' L' + (x + 15) + ' 208 Z" fill="url(#em-villus)" stroke="#9a5246" stroke-width="1.1"/>' +
      // kapilláris háló: artéria (piros) fel, véna (kék) le
      '<path d="M' + (x - 9) + ' 206 L' + (x - 9) + ' ' + (top + 18) + ' C' + (x - 9) + ' ' + (top + 6) + ' ' + (x + 9) + ' ' + (top + 6) + ' ' + (x + 9) + ' ' + (top + 18) + ' L' + (x + 9) + ' 206" fill="none" stroke="#d23a43" stroke-width="1.6"' + NS + '/>' +
      '<path d="M' + (x - 9) + ' ' + (top + 50) + ' L' + (x + 9) + ' ' + (top + 62) + ' M' + (x - 9) + ' ' + (top + 90) + ' L' + (x + 9) + ' ' + (top + 102) + '" stroke="#7a62b0" stroke-width="1.2"' + NS + '/>' +
      // központi nyirokér
      '<path d="M' + x + ' 206 L' + x + ' ' + (top + 24) + '" stroke="#fff6d6" stroke-width="3" stroke-linecap="round"' + NS + '/>' +
      '<path d="M' + x + ' 206 L' + x + ' ' + (top + 24) + '" stroke="#d9c27a" stroke-width="1" stroke-linecap="round"' + NS + '/>';
  });
  // kefeszegély (mikrobolyhok) az egyik boholy csúcsán
  for (var mv = 0; mv < 9; mv++) { var a = Math.PI * (1.1 + mv * 0.1); bolyhok += '<path d="M' + f(720 + 15 * Math.cos(a)) + ' ' + f(84 + 10 * Math.sin(a) + 4) + ' l' + f(3 * Math.cos(a)) + ' ' + f(3 * Math.sin(a)) + '" stroke="#9a5246" stroke-width="1"' + NS + '/>'; }
  bolyhok += txt(725, 258, 'bolyhok + mikrobolyhok: 60–120× nagyobb felület', 'lbl-muted', ' font-size="9.5" text-anchor="middle"');

  /* ---------- Feliratok ---------- */
  var overlay =
    otx(442, 92, 'nyálmirigyek', 'start') + lead(440, 88, 334, 96) +
    otx(442, 120, 'száj', 'start') + lead(440, 116, 310, 117) +
    otx(442, 180, 'nyelőcső', 'start') + lead(440, 176, 296, 184) +
    otx(442, 262, 'gyomor', 'start') + lead(440, 258, 410, 262) +
    otx(442, 338, 'hasnyálmirigy', 'start') + lead(440, 334, 414, 334) +
    otx(442, 456, 'vékonybél', 'start') + lead(440, 452, 380, 452) +
    otx(442, 486, 'vastagbél', 'start') + lead(440, 482, 416, 480) +
    otx(442, 528, 'végbél', 'start') + lead(440, 524, 304, 524) +
    otx(140, 250, 'máj', 'end') + lead(142, 246, 172, 252) +
    otx(140, 316, 'epehólyag', 'end') + lead(142, 312, 240, 292) +
    otx(140, 352, 'nyombél', 'end') + lead(142, 348, 266, 350) +
    otx(140, 534, 'féregnyúlvány', 'end') + lead(142, 530, 196, 526) +
    otx(160, 226, 'rekeszizom', 'end', 9.5) +
    // betét: feliratok
    otx(846, 62, 'bélboholy', 'end', 10) + lead(806, 58, 794, 72) +
    otx(614, 60, 'mikrobolyhok', 'start', 10) + lead(676, 62, 706, 76) +
    otx(614, 150, 'hajszálerek', 'start', 9.5) + lead(642, 146, 663, 140) +
    otx(846, 150, 'nyirokér', 'end', 9.5) + lead(806, 154, 808, 170) +
    otx(846, 238, 'bélfal', 'end', 9.5) +
    dot(700, 352, 'nyál-amiláz', '#2f6fd0') + dot(810, 352, 'hasnyál', '#2f6fd0') +
    dot(752, 386, 'pepszin', '#c96a12') + dot(810, 386, 'tripszin', '#c96a12') +
    dot(810, 420, 'epe + lipáz', '#d9a521');

  STUDIE.addModel({
    id: 'emesztorendszer',
    title: 'Az emésztőrendszer',
    icon: '🍽️',
    color: '#b5574a',
    category: 'Biológia',
    keywords: 'emésztés emésztőrendszer táplálkozás tápcsatorna száj fog nyelv nyál nyálmirigy amiláz nyelés garat nyelőcső perisztaltika gyomor gyomorsav sósav pepszin gyomorkapu máj epe epehólyag epekő hasnyálmirigy hasnyál tripszin lipáz inzulin Langerhans-szigetek nyombél patkóbél vékonybél bélboholy bolyhok mikrobolyhok felszívódás vastagbél vakbél féregnyúlvány vakbélgyulladás bélbaktériumok bélflóra rost végbél széklet enzim glükóz aminosav zsírsav Helicobacter digestive system stomach liver pancreas intestine villi Beaumont Pavlov',
    summary: 'Az emésztőrendszer egy több méter hosszú cső a szájtól a végbélnyílásig, mellette pedig nagy mirigyek: a nyálmirigyek, a máj és a hasnyálmirigy. Az étel útja során a fogak és a gyomor mechanikusan aprítják, az emésztőnedvek enzimjei pedig kémiailag apró építőkövekre – glükózra, aminosavakra, zsírsavakra – bontják. Ezek a vékonybél bolyhain át jutnak a vérbe; a maradékból a vastagbél visszaszívja a vizet.',
    scale: 'a tápcsatorna a szájtól a végbélnyílásig több méter hosszú; a gyomor kb. 1–1,5 liter ételt fogad be, a máj kb. 1,5 kg, egy bélboholy kb. 0,5–1 mm magas',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A szendvicsed nem tud egyben bejutni a sejtjeidbe: előbb apró, vízben oldódó **építőkövekre** kell bontani. Ezt végzi az **emésztőrendszer**. A **fogak** és a **gyomor** izmai mechanikusan aprítanak és kevernek, az emésztőnedvekben lévő **enzimek** pedig kémiailag bontanak: a keményítőből **glükóz**, a fehérjéből **aminosavak**, a zsírból **zsírsavak** és **glicerin** lesznek.\n\nAz étel útja: **száj → garat → nyelőcső → gyomor → vékonybél → vastagbél → végbél**. A **máj** epét, a **hasnyálmirigy** hasnyálat termel; ezek a **nyombélbe** ömlenek. A lebontott tápanyagok a **vékonybél bolyhain** át a vérbe és a nyirokba **szívódnak fel**, a **vastagbél** pedig a megmaradt anyagból visszaszívja a vizet, így képződik a széklet.\n\n⚠ Ha erős, tartós hasfájásod van – főleg jobb oldalt lent, lázzal vagy hányással –, szólj egy felnőttnek, és forduljatok orvoshoz: vakbélgyulladás is lehet.',
    parts: [
      {
        id: 'szaj', z: 6, name: 'Száj (fogak, nyelv)', svg: szaj, explode: [24, -16], badge: [290, 146], en: 'mouth (oral cavity)', latin: 'cavum oris', link: 'fog',
        lesson: 'bio-alap/emberi-test-1',
        what: 'Az emésztés a **szájban** kezdődik. A **fogak** feldarabolják és megőrlik az ételt, a **nyelv** forgatja és összekeveri a **nyállal**, majd a falatot hátratolja a garatba. Minél alaposabban rágsz, annál nagyobb felületen támadhatnak az enzimek – és annál könnyebb lenyelni a falatot.',
        madeOf: 'Az ajkak és az arc izmokból, a nyelv harántcsíkolt **izomból** áll, ízlelőbimbókkal; a szájüreget nyálkahártya béleli. A fogak zománcból, dentinből és fogbélből épülnek fel.',
        how: 'Nyeléskor a lágy szájpad felemelkedik és elzárja az orrüreget, a **gégefedő** pedig lecsukódik, hogy a falat ne a légcsőbe, hanem a nyelőcsőbe jusson. Ezért nem jó evés közben beszélni vagy nevetni.',
        fact: 'Ha egy darab kenyeret sokáig rágsz, egyre édesebb lesz: a nyál enzimje a keményítőt cukorrá kezdi bontani.'
      },
      {
        id: 'nyalmirigy', z: 6, name: 'Nyálmirigyek', svg: nyalmirigy, explode: [0, -20], badge: [348, 128], en: 'salivary glands', latin: 'glandulae salivariae',
        what: 'Három pár nagy nyálmirigy van: a **fültőmirigy** (a fül előtt), az **állkapocs alatti** és a **nyelv alatti** mirigy. A **nyál** nedvesíti és síkossá teszi a falatot, oldja az ízanyagokat, a benne lévő **nyál-amiláz** pedig elkezdi a **keményítő** lebontását. A nyál a baktériumok ellen is véd, és öblíti a fogakat.',
        madeOf: 'Mirigyhámsejtek bogyószerű csoportjai, amelyekből kivezetőcsövek futnak a szájüregbe; köztük kötőszövet, erek és idegek.',
        how: 'A nyáltermelést az idegrendszer irányítja: már az étel látványa, illata, sőt a rágondolás is beindítja („összefut a nyál a szádban”). Egy felnőtt naponta kb. 1–1,5 liter nyálat termel.',
        uni: 'A parotis főleg savós (szerózus), α-amiláz-gazdag nyálat termel; a glandula submandibularis vegyes, a sublingualis főleg nyákos (mucinos) váladékot. A nyálelválasztást főleg a paraszimpatikus rendszer serkenti (bő, híg nyál), a szimpatikus aktivitás kevés, sűrű nyálat okoz (száraz száj izgalomkor). A nyál hipotóniás, HCO₃⁻-tartalma pufferel; lizozim, laktoferrin és IgA is van benne.',
        fact: 'A mumpsz vírusa a fültőmirigyet támadja meg – ezért dagad meg tőle az arc a fül előtt.'
      },
      {
        id: 'nyelocso', z: 3, name: 'Nyelőcső', svg: nyelocso, explode: [-20, 0], badge: [270, 196], en: 'oesophagus (esophagus)', latin: 'oesophagus', link: 'tudo',
        what: 'Kb. 25 cm hosszú izmos cső a garattól a gyomorig. A légcső **mögött** fut, és átfúrja a **rekeszizmot**. Az ételt nem a gravitáció viszi le, hanem a fal izmainak **hullámszerű összehúzódása**, a **perisztaltika** – ezért fejen állva is le tudnál nyelni egy falatot.',
        madeOf: 'Belül réteges laphám nyálkahártya, kívül körkörös és hosszanti izomréteg; a felső harmadában harántcsíkolt, lejjebb simaizom.',
        how: 'A gyomor bejáratánál egy **záróizom** (gyomorszáj) zárja el az utat visszafelé. Ha ez nem zár jól, a savas gyomortartalom visszafolyik, és égő érzést, **gyomorégést** okoz.',
        fact: 'Egy falat kb. 5–10 másodperc alatt jut le a nyelőcsövön a gyomorba.'
      },
      {
        id: 'gyomor', z: 4, name: 'Gyomor', svg: gyomor, explode: [40, -14], badge: [376, 300], en: 'stomach', latin: 'ventriculus (gaster)',
        lesson: 'biologia/ideg-hormon-emesztes',
        terms: ['anatomia/emesztes'],
        what: 'Rugalmas, J alakú izmos zsák a has bal felső részén. **Tárolja** az ételt, izmaival **gyúrja** és keveri, a **gyomornedv** pedig bontja. A gyomornedvben **sósav** van (pH kb. 1,5–3,5), amely elpusztítja a legtöbb baktériumot, és működésbe hozza a fehérjebontó **pepszint**. A pépes gyomortartalom adagonként jut át a **gyomorkapun** a nyombélbe.',
        madeOf: 'Három irányú simaizomréteg, belül redőzött nyálkahártya, benne milliónyi gyomormiriggyel; a felszínt vastag **nyákréteg** védi a saját savától.',
        how: 'Egy kiadós ebéd kb. 2–4 óráig marad a gyomorban; a zsíros étel tovább, a folyadék gyorsabban halad át. Az éhségérzetet részben a gyomor üresedése és a belőle felszabaduló hormon, a ghrelin kelti.',
        uni: 'A fedősejtek (parietális sejtek) H⁺/K⁺-ATPáz protonpumpával választják ki a H⁺-t, a fősejtek pepszinogént termelnek, amelyet a savas közeg pepszinné aktivál. A fedősejtek termelik az intrinsic faktort is, amely nélkül a B₁₂-vitamin nem szívódik fel. Az elválasztás fázisai: kefalikus (vagus), gasztrikus (gasztrin, hisztamin) és intesztinális (szekretin, CCK gátol). A protonpumpa-gátló gyógyszerek (pl. omeprazol) ezt a pumpát blokkolják.',
        fact: 'A gyomor nyálkahártyájának felszíni sejtjei néhány naponta megújulnak, így a sav nem tudja „megemészteni” a gyomrot.'
      },
      {
        id: 'maj', z: 5, name: 'Máj', svg: maj, explode: [-40, -16], badge: [214, 262], en: 'liver', latin: 'hepar', link: 'sziv',
        lesson: 'termeszet/emberi-test',
        what: 'A test **legnagyobb belső mirigye** (kb. 1,5 kg), a has jobb felső részén, a rekeszizom alatt. Termeli az **epét**, amely a zsírokat apró cseppekre bontja (emulgeálja). Ide jut a bélből felszívódott tápanyagokkal teli vér: a máj **raktároz** (glikogén, vitaminok, vas), **méregtelenít** (pl. az alkoholt és a gyógyszereket bontja), és fehérjéket gyárt a vérnek.',
        madeOf: 'Hatszögletű **májlebenykékből** áll, ezekben májsejtek sorai között vér folyik; a lebenykék között epecsatornácskák gyűjtik az epét. Kétféle vér jön ide: oxigéndús a májartériából, tápanyagdús a **kapuérből**.',
        how: 'A máj képes **megújulni**: ha egy részét eltávolítják, a megmaradt rész néhány hónap alatt közel eredeti méretűre nő vissza. Ezért lehetséges élő donoros májátültetés is.',
        uni: 'A vena portae a gyomor, a belek, a lép és a hasnyálmirigy vérét gyűjti, így a felszívódott anyagok először a májon haladnak át (first-pass metabolizmus – ezért szájon át adva egyes gyógyszerek nagy része hatástalanná válik). A hepatociták glikogént raktároznak és glükoneogenezist végeznek, albumint és alvadási faktorokat szintetizálnak, az ammóniából karbamidot képeznek (ureaciklus), és a CYP enzimrendszerrel metabolizálják a xenobiotikumokat.',
        fact: 'A máj nap mint nap kb. fél–egy liter epét termel.'
      },
      {
        id: 'epeholyag', z: 6, name: 'Epehólyag', svg: epeholyag, explode: [-30, 18], badge: [226, 298], en: 'gallbladder', latin: 'vesica fellea',
        what: 'Kis, körte alakú zsák a máj alsó felszínén. **Tárolja és besűríti** a máj által termelt **epét**. Ha zsíros étel érkezik a nyombélbe, az epehólyag összehúzódik, és az epe az **epevezetéken** át a nyombélbe ömlik. Az epe nem enzim: mint a mosogatószer, apró cseppekre szedi szét a zsírt, így az enzimek könnyebben bontják.',
        madeOf: 'Simaizmos fal, belül redőzött nyálkahártya, amely vizet szív vissza az epéből; az epe zöldessárga színét a festékanyagai (pl. bilirubin) adják.',
        how: 'Ha az epében túl sok a koleszterin, kristályok, majd **epekövek** képződhetnek, amelyek elzárhatják a vezetéket, és erős fájdalmat okoznak. Az epehólyag eltávolítható; ilyenkor az epe közvetlenül a májból csorog a bélbe.',
        fact: 'A széklet barna színe az epe festékanyagainak átalakult termékeitől származik.'
      },
      {
        id: 'hasnyalmirigy', z: 1, name: 'Hasnyálmirigy', svg: hasnyal, explode: [36, 34], badge: [398, 362], en: 'pancreas', latin: 'pancreas',
        terms: ['anatomia/inzulin-glukagon'],
        what: 'Kb. 15 cm hosszú, sárgás mirigy a gyomor mögött. Kétféle munkát végez. A **hasnyál** – naponta kb. 1,5 liter – a legsokoldalúbb emésztőnedv: mindhárom tápanyagcsoportot bontja (amiláz, tripszin, lipáz), és lúgos, így semlegesíti a gyomorból érkező savat. Emellett a **Langerhans-szigetek** hormonokat, **inzulint** és **glukagont** termelnek, amelyek a vércukorszintet szabályozzák.',
        madeOf: 'Mirigyhám-bogyócskák (ezek a hasnyálat termelik) és köztük szétszórva a hormontermelő Langerhans-szigetek; a hasnyál egy fő vezetéken jut a nyombélbe.',
        how: 'A fehérjebontó enzimeket hatástalan formában termeli, és csak a bélben aktiválódnak – különben a mirigy saját magát emésztené meg (ez történik a súlyos hasnyálmirigy-gyulladásban).',
        uni: 'Az acinussejtek zimogénként választják ki a proteázokat (tripszinogén, kimotripszinogén); a tripszinogént a nyombél enterokináza (enteropeptidáz) aktiválja, a tripszin pedig a többit. A ductus-sejtek szekretin hatására HCO₃⁻-dús folyadékot termelnek, a CCK az enzimelválasztást és az epehólyag-összehúzódást serkenti. Az endokrin rész β-sejtjei inzulint, α-sejtjei glukagont, δ-sejtjei szomatosztatint termelnek; az 1-es típusú cukorbetegségben a β-sejtek autoimmun pusztulása okoz inzulinhiányt.',
        fact: 'A Langerhans-szigetek a hasnyálmirigy tömegének csak kb. 1–2%-át teszik ki, mégis ezek nélkül nem tudnánk életben maradni.'
      },
      {
        id: 'nyombel', z: 2, name: 'Nyombél (patkóbél)', svg: nyombel, explode: [-14, 26], badge: [300, 396], en: 'duodenum', latin: 'duodenum',
        what: 'A vékonybél első, kb. 25 cm-es, patkó alakú szakasza. Itt találkozik a gyomorból érkező savas pép az **epével** és a **hasnyállal**: a kettő egy közös nyíláson ömlik ide. A hasnyál lúgos kémhatása semlegesíti a savat, és itt indul be a tápanyagok fő lebontása.',
        madeOf: 'Simaizmos fal, bolyhos nyálkahártya és sok nyáktermelő mirigy, amely a savtól védi a falat.',
        how: 'A nyombél falában lévő sejtek hormonokat (pl. szekretint) termelnek, amelyek a vérrel eljutva jelzik a hasnyálmirigynek és az epehólyagnak, hogy itt az étel – ez volt az első felfedezett hormon.',
        fact: 'A neve onnan ered, hogy régen hossza „tizenkét ujjnyi”-nak tűnt – latin neve, a duodenum, is tizenkettőt jelent.'
      },
      {
        id: 'vekonybel', z: 0, name: 'Vékonybél', svg: vekonybel, explode: [0, 30], badge: [302, 442], en: 'small intestine (jejunum, ileum)', latin: 'intestinum tenue',
        lesson: 'bio-alap/emberi-test-1',
        what: 'A tápcsatorna **leghosszabb** szakasza, élő emberben több méter hosszú, szorosan felkanyarodva fér el a hasüregben. Itt fejeződik be a lebontás, és itt **szívódik fel** a tápanyagok nagy része. A fal **perisztaltikus** mozgása lassan továbbtolja és keveri a bél tartalmát.',
        madeOf: 'Belső felszíne körkörös **redőkbe** gyűrődik, ezeken ülnek a **bélbolyhok**, a bolyhok sejtjein pedig a **mikrobolyhok**. A fal simaizmokból, erekből, nyirokerekből és idegfonatokból áll.',
        how: 'A glükóz és az aminosavak a hajszálerekbe kerülnek, és a **kapuéren** át először a májba jutnak. A zsírok nagy része a nyirokerekbe jut, és csak később ömlik a vérbe.',
        uni: 'A felszívódás javarészt aktív és másodlagos aktív transzporttal zajlik: a glükózt és a galaktózt az SGLT1 Na⁺-kotranszporter, a fruktózt a GLUT5 viszi be az enterocitába, a bazolaterális oldalon GLUT2 adja le a vérnek. Az aminosavak Na⁺-függő hordozókkal, a di- és tripeptidek H⁺-kotranszporttal (PEPT1) jutnak be. A zsírsavak micellákból diffundálnak, az enterocitában trigliceriddé épülnek vissza, és kilomikronként a nyirokba kerülnek. A B₁₂-vitamin és az epesavak a csípőbél végén szívódnak fel.',
        fact: 'Egy 2014-es svéd mérés szerint az egész bél belső felülete kb. 32 m² – nagyjából egy kis lakás alapterülete, és ennek túlnyomó része a vékonybélé.'
      },
      {
        id: 'bolyhok', z: 2, name: 'Bélbolyhok', svg: bolyhok, explode: [0, -12], badge: [826, 112], en: 'intestinal villi', latin: 'villi intestinales', link: 'sejt',
        terms: ['msc-elettan/gi-szekrecio-motilitas'],
        what: 'A vékonybél nyálkahártyáján milliónyi, kb. 0,5–1 mm-es **ujjszerű nyúlvány**. Ezek, és a sejtjeik felszínén ülő parányi **mikrobolyhok** (kefeszegély) óriásira növelik a felszívó felületet. Minden boholy belsejében **hajszálérháló** és egy **nyirokér** fut: a cukrok és aminosavak a vérbe, a zsírok a nyirokba jutnak.',
        madeOf: 'Egyetlen sejtsornyi **hengerhám** (felszívó sejtek és nyáktermelő kehelysejtek), alatta laza kötőszövet, hajszálerek, egy központi nyirokér és simaizomrostok.',
        how: 'A bolyhok tövében lévő mélyedésekben (kriptákban) folyamatosan osztódnak az őssejtek; az új sejtek felfelé vándorolnak, és néhány nap alatt lecserélődnek – a bélhám a test leggyorsabban megújuló szövetei közé tartozik.',
        fact: 'A lisztérzékenységben (cöliákiában) a glutén hatására a bolyhok ellaposodnak, ezért romlik a tápanyagok felszívódása.'
      },
      {
        id: 'vastagbel', z: 3, name: 'Vastagbél és féregnyúlvány', svg: vastagbel, explode: [-26, 10], badge: [176, 420], en: 'large intestine (colon) and appendix', latin: 'intestinum crassum, appendix vermiformis',
        what: 'Kb. 1,5 m hosszú, vastagabb bél, amely keretként veszi körül a vékonybelet: **felszálló**, **haránt** és **leszálló** szakaszból és a **szigmabélből** áll. Fő feladata a **víz és a sók visszaszívása**, így a híg béltartalomból formált széklet lesz. Itt él a **bélflóra**: baktériumok billiói, amelyek a rostok egy részét lebontják, és például K-vitamint termelnek. Az elején, a **vakbélen** lóg a kis **féregnyúlvány**.',
        madeOf: 'Simaizmos fal, amelynek hosszanti izmai három szalagba tömörülnek, ezért a bél öblösödésekre (haustrumokra) tagolódik; a nyálkahártya sima, bolyhok nélküli, sok nyáktermelő sejttel.',
        how: 'A **rostban** gazdag étel (zöldség, gyümölcs, teljes kiőrlésű gabona) táplálja a hasznos baktériumokat, és segíti a bélmozgást. Ha a féregnyúlvány begyullad (**vakbélgyulladás**), általában műtéttel eltávolítják.',
        uni: 'A colon Na⁺-ot aktívan (ENaC, aldoszteron-szabályozottan) szív vissza, a víz ozmotikusan követi; naponta a beérkező kb. 1–1,5 liter béltartalomból csak kb. 0,1–0,2 liter víz távozik a széklettel. A mikrobiota a nem emészthető poliszacharidokat rövid szénláncú zsírsavakká (acetát, propionát, butirát) erjeszti; a butirát a colonhámsejtek fő energiaforrása.',
        fact: 'A bélben élő baktériumok sejtszáma nagyjából akkora, mint a saját testünk sejtjeinek száma.'
      },
      {
        id: 'vegbel', z: 3, name: 'Végbél', svg: vegbel, explode: [0, 12], badge: [270, 512], en: 'rectum and anus', latin: 'rectum, anus',
        what: 'A tápcsatorna utolsó, kb. 12–15 cm-es szakasza. Itt gyűlik össze a **széklet**, amíg ki nem ürül. Ha a végbél megtelik, a falában lévő érzékelők jeleznek az agynak. A végbélnyílást két **záróizom** zárja: a belsőt nem tudjuk akarattal irányítani, a külsőt igen – ezt tanulják meg a kisgyerekek szobatisztaságkor.',
        madeOf: 'Erős simaizomfal, nyálkahártya, a végén harántcsíkolt külső záróizom és gazdag érfonat.',
        how: 'A székletürítés reflexét a gerincvelő irányítja, de az agy késleltetni tudja. Ha valaki sokáig visszatartja, a vastagbél egyre több vizet von ki, és a széklet kemény lesz (székrekedés).',
        fact: 'A béltartalom útja a vastagbélen a leglassabb: általában ez teszi ki a táplálék 1–3 napos útjának nagy részét.'
      }
    ],
    uni: {
      text: 'Az emésztés két szinten zajlik. A **mechanikai** emésztést a rágás, a gyomor perisztaltikája és a bél szegmentáló mozgása végzi; a **kémiai** emésztés hidrolízis, amelyet enzimek katalizálnak: a keményítőt az α-amiláz (nyál, hasnyál), majd a kefeszegély diszacharidázai (maltáz, szacharáz, laktáz) bontják monoszacharidokká; a fehérjéket a pepszin, a tripszin, a kimotripszin és a karboxipeptidázok, végül a kefeszegély peptidázai; a triglicerideket az epesavak emulgeálják, a hasnyál-lipáz pedig monogliceridre és zsírsavakra hasítja.\n\n**Szabályozás:** a bélidegrendszer (enterális idegrendszer, „második agy”) önállóan is irányítja a motilitást és az elválasztást, amit a vegetatív idegrendszer módosít. A legfontosabb gasztrointesztinális hormonok: a **gasztrin** (savelválasztás ↑), a **szekretin** (hasnyál-HCO₃⁻ ↑), a **CCK** (enzimek és epehólyag-összehúzódás ↑, gyomorürülés ↓) és a **GIP/GLP-1** (inkretinek: az inzulinelválasztást fokozzák – a GLP-1-analóg gyógyszerek erre épülnek).\n\n**Felszívódás:** a felület a redők, bolyhok és mikrobolyhok miatt sokszorosa egy sima csőének; a víz kb. 80%-a a vékonybélben szívódik fel, a monoszacharidok és aminosavak a vena portae útján a májba, a kilomikronok a nyirokba kerülnek.',
      terms: ['anatomia/emesztes', 'anatomia/inzulin-glukagon', 'msc-elettan/gi-szekrecio-motilitas', 'msc-elettan/glukoz-homeosztazis', 'szerves-kemia/szenhidrat', 'szerves-kemia/aminosav', 'szerves-kemia/lipid']
    },
    steps: [
      { icon: '🦷', title: '1. Rágás', text: 'A **fogak** felaprítják az ételt, a **nyelv** összekeveri a **nyállal**; a nyál-amiláz elkezdi bontani a keményítőt.', parts: ['szaj', 'nyalmirigy'] },
      { icon: '⬇️', title: '2. Nyelés', text: 'A falat a garatból a **nyelőcsőbe** jut, és perisztaltikus hullámok tolják le a gyomorba.', parts: ['nyelocso'] },
      { icon: '🌀', title: '3. Gyúrás és savas bontás', text: 'A **gyomor** órákig keveri az ételt a sósavas gyomornedvvel; a pepszin bontani kezdi a fehérjéket.', parts: ['gyomor'] },
      { icon: '🟢', title: '4. Epe és hasnyál', text: 'A pép a **nyombélbe** jut; ide ömlik az **epehólyagból** az epe és a **hasnyálmirigyből** a hasnyál.', parts: ['nyombel', 'epeholyag', 'hasnyalmirigy', 'maj'] },
      { icon: '✂️', title: '5. Teljes lebontás', text: 'A **vékonybélben** az enzimek a tápanyagokat glükózzá, aminosavakká, zsírsavakká és glicerinné bontják.', parts: ['vekonybel'] },
      { icon: '🩸', title: '6. Felszívódás', text: 'A **bélbolyhokon** át a tápanyagok a vérbe és a nyirokba jutnak; a vér először a **májba** viszi őket.', parts: ['bolyhok', 'maj'] },
      { icon: '💧', title: '7. Vízvisszaszívás', text: 'A **vastagbél** visszaszívja a vizet és a sókat, a baktériumok lebontják a rostok egy részét.', parts: ['vastagbel'] },
      { icon: '🚪', title: '8. Ürítés', text: 'A széklet a **végbélben** gyűlik össze, és a záróizmok elernyedésekor ürül.', parts: ['vegbel'] }
    ],
    history: [
      { year: '1780-as évek', text: 'Lazzaro **Spallanzani** olasz természettudós kísérletekkel mutatja ki, hogy a gyomornedv kémiailag bontja az ételt – nem csak „összezúzza”.' },
      { year: '1822', text: 'Egy puskalövés gyomorsipolyt hagy Alexis St. Martin testén. William **Beaumont** amerikai orvos éveken át ezen át figyeli az emésztést; eredményeit 1833-ban adja ki.' },
      { year: '1869', text: 'Paul **Langerhans** német orvostanhallgató leírja a hasnyálmirigy apró sejtcsoportjait – ma Langerhans-szigeteknek hívjuk őket.' },
      { year: '1902', text: 'William Bayliss és Ernest Starling felfedezi a **szekretint**: ez az első ismert hormon, és tőlük ered maga a „hormon” szó is (1905).' },
      { year: '1904', text: 'Ivan **Pavlov** orosz fiziológus Nobel-díjat kap az emésztőmirigyek működésének kutatásáért.' },
      { year: '1922', text: 'Frederick Banting és Charles Best munkája nyomán először kezelnek cukorbeteg gyereket **inzulinnal** Torontóban.' },
      { year: '1937', text: '**Szent-Györgyi Albert** Nobel-díjat kap; a C-vitamin kutatása a táplálkozástudomány egyik magyar mérföldköve.' },
      { year: '1982', text: 'Barry Marshall és Robin Warren kimutatja, hogy a gyomorfekély fő okozója a **Helicobacter pylori** baktérium (Nobel-díj: 2005).' },
      { year: '2014', text: 'Svéd kutatók új mérése szerint a bél belső felülete kb. **32 m²** – sokkal kisebb, mint a korábban emlegetett „teniszpálya”.' }
    ],
    quiz: [
      { q: 'Hol kezdődik a keményítő lebontása?', options: ['A gyomorban', 'A szájban', 'A vastagbélben', 'A májban'], answer: 1, explain: 'A nyálban lévő nyál-amiláz már a szájban bontani kezdi a keményítőt – ezért lesz édes a sokáig rágott kenyér.' },
      { q: 'Melyik szerv termeli az epét?', options: ['A máj', 'Az epehólyag', 'A hasnyálmirigy', 'A gyomor'], answer: 0, explain: 'Az epét a máj termeli; az epehólyag csak tárolja és besűríti.' },
      { q: 'Mi a bélbolyhok fő szerepe?', options: ['Sósavat termelnek a gyomornedvbe', 'Tárolják a székletet ürítésig', 'Növelik a felszívó felületet', 'Apró darabokra zúzzák az ételt'], answer: 2, explain: 'A bolyhok és a mikrobolyhok sokszorosára növelik a vékonybél felületét, így gyorsabb a tápanyagok felszívódása.' },
      { q: 'Mi a gyomorsav egyik fontos szerepe?', options: ['Elpusztítja a baktériumokat', 'A zsírt apró cseppekre szedi szét', 'Vizet szív vissza a béltartalomból', 'Inzulint termel a vércukorhoz'], answer: 0, explain: 'A sósav a legtöbb baktériumot elpusztítja, és aktiválja a fehérjebontó pepszint. A zsírt az epe emulgeálja.' },
      { q: 'Hogyan jut le a falat a nyelőcsövön a gyomorba?', options: ['A gravitáció húzza le a gyomorba', 'A gyomor szívja magához, mint egy pumpa', 'A nyál sodorja le magával', 'Az izmok hullámai tolják'], answer: 3, explain: 'A nyelőcső falának hullámszerű összehúzódása, a perisztaltika viszi le a falatot – fejen állva is működik.' },
      { q: 'Melyik szakasz szívja vissza a megmaradt víz jelentős részét, és ad otthont a bélbaktériumoknak?', options: ['A nyelőcső', 'A vastagbél', 'A nyombél (patkóbél)', 'A gyomor alsó része'], answer: 1, explain: 'A vastagbél sót és vizet szív vissza, így formált széklet keletkezik; itt él a bélflóra is.' },
      { q: 'Melyik hormont termelik a hasnyálmirigy Langerhans-szigetei?', options: ['Adrenalint', 'Tiroxint', 'Inzulint', 'Pepszint'], answer: 2, explain: 'A Langerhans-szigetek inzulint és glukagont termelnek, ezek szabályozzák a vércukorszintet. A pepszin a gyomor enzime, nem hormon.' },
      { q: 'Hová viszi a vér először a bélből felszívódott glükózt?', options: ['Az agyba', 'A vesébe', 'A szívbe', 'A májba'], answer: 3, explain: 'A bélből elfolyó vér a kapuéren át először a májba jut, amely raktároz, átalakít és méregtelenít.' }
    ]
  });
})();
