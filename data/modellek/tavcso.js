/* Modell: amatőr csillagászati távcső – lencsés (refraktor, kb. 90 mm-es objektív, 900 mm fókusz) német típusú
 * ekvatoriális mechanikán, háromlábú állványon, oldalnézetben; a tubus égre emelve. Jobbra fent a lencsés távcső
 * fényútja és a nagyítás képlete, jobbra lent a tükrös (Newton-) távcső metszete. Vázlatos, nem méretarányos rajz. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function lead(x1, y1, x2, y2) { return '<path d="M' + f(x1) + ' ' + f(y1) + ' L' + f(x2) + ' ' + f(y2) + '" stroke="#7f8db0" stroke-width="1"' + NS + '/><circle cx="' + f(x2) + '" cy="' + f(y2) + '" r="2" fill="#7f8db0"' + NS + '/>'; }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra == null ? ' stroke="#2a2e33" stroke-width="1"' : extra) + '/>'; }
  function arrowHead(x, y, ang, col) {
    var h = 6;
    return '<path d="M' + f(x - h * Math.cos(ang - 0.45)) + ' ' + f(y - h * Math.sin(ang - 0.45)) + ' L' + x + ' ' + y + ' L' + f(x - h * Math.cos(ang + 0.45)) + ' ' + f(y - h * Math.sin(ang + 0.45)) + '" fill="none" stroke="' + col + '" stroke-width="1.4"' + NS + '/>';
  }
  function knob(cx, cy, r, col) {
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + col + '" stroke="#111" stroke-width="1"/>';
    for (var i = 0; i < 10; i++) { var a = i / 10 * 2 * Math.PI; s += '<path d="M' + f(cx + (r - 0.5) * Math.cos(a)) + ' ' + f(cy + (r - 0.5) * Math.sin(a)) + ' L' + f(cx + (r - 3) * Math.cos(a)) + ' ' + f(cy + (r - 3) * Math.sin(a)) + '" stroke="#5d6672" stroke-width="1"' + NS + '/>'; }
    return s;
  }

  /* a tubus vízszintesen van megrajzolva, majd a (PX, PY) pont körül ROT fokkal az égre emelve */
  var PX = 300, PY = 238, ROT = -26;
  function R(s) { return '<g transform="rotate(' + ROT + ' ' + PX + ' ' + PY + ')">' + s + '</g>'; }
  function rp(x, y) { var a = ROT * Math.PI / 180, dx = x - PX, dy = y - PY; return [PX + dx * Math.cos(a) - dy * Math.sin(a), PY + dx * Math.sin(a) + dy * Math.cos(a)]; }

  var defs = '<defs>' +
    '<linearGradient id="tv-tube" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#e6eaee"/><stop offset="1" stop-color="#9aa4ae"/></linearGradient>' +
    '<linearGradient id="tv-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5058"/><stop offset=".5" stop-color="#2a2e33"/><stop offset="1" stop-color="#111316"/></linearGradient>' +
    '<linearGradient id="tv-alu" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d8792"/><stop offset=".4" stop-color="#eef2f6"/><stop offset="1" stop-color="#6b7380"/></linearGradient>' +
    '<linearGradient id="tv-aluv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef2f6"/><stop offset=".5" stop-color="#a9b3be"/><stop offset="1" stop-color="#5d6672"/></linearGradient>' +
    '<linearGradient id="tv-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fd0f2"/><stop offset=".5" stop-color="#e6f5ff"/><stop offset="1" stop-color="#6fa3cf"/></linearGradient>' +
    '<linearGradient id="tv-mirror" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#eef2f6"/><stop offset=".5" stop-color="#c3ccd5"/><stop offset="1" stop-color="#7d8792"/></linearGradient>' +
    '<radialGradient id="tv-sky" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#2a3a66" stop-opacity=".35"/><stop offset="1" stop-color="#2a3a66" stop-opacity="0"/></radialGradient>' +
    '</defs>';

  /* ---------- Háttér: cím, éjszakai égbolt, keretek, a Newton-távcső tubusa ---------- */
  var stars = [[60, 90], [140, 64], [210, 110], [420, 70], [470, 120], [520, 60], [560, 150], [380, 40], [30, 170], [100, 200]].map(function (s, i) {
    return '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' + (i % 3 ? 1.2 : 1.8) + '" fill="#f2c94c" opacity=".8"' + NS + '/>';
  }).join('');
  var backdrop = defs +
    '<rect x="0" y="0" width="590" height="400" fill="url(#tv-sky)"' + NS + '/>' + stars +
    txt(14, 24, 'Csillagászati távcső – lencsés (refraktor)', 'lbl', ' font-size="16"') +
    txt(14, 42, 'kb. 90 mm-es objektív, ekvatoriális mechanikán', 'lbl-muted') +
    // a talaj
    '<path d="M14 548 L590 548" stroke="#8a9a6a" stroke-width="2" opacity=".6"' + NS + '/>' +
    // mit látsz vele?
    '<g' + NS + '><rect x="14" y="408" width="196" height="130" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(24, 427, 'Mit mutat egy ilyen távcső?', 'lbl', ' font-size="12"') +
    txt(24, 446, '• a Hold krátereit, hegyeit', 'lbl-muted', ' font-size="10.5"') +
    txt(24, 462, '• a Jupiter 4 nagy holdját', 'lbl-muted', ' font-size="10.5"') +
    txt(24, 478, '• a Szaturnusz gyűrűjét', 'lbl-muted', ' font-size="10.5"') +
    txt(24, 494, '• a Vénusz fázisait', 'lbl-muted', ' font-size="10.5"') +
    txt(24, 510, '• kettőscsillagokat,', 'lbl-muted', ' font-size="10.5"') +
    txt(24, 526, '  csillaghalmazokat', 'lbl-muted', ' font-size="10.5"') + '</g>' +
    // keretek
    '<rect x="600" y="16" width="250" height="252" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(610, 36, 'Lencsés távcső: a fény útja', 'lbl', ' font-size="12"') +
    '<rect x="600" y="278" width="250" height="270" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(610, 298, 'Tükrös távcső (Newton-rendszer)', 'lbl', ' font-size="12"') +
    // a Newton-távcső tubusa (háttér)
    '<rect x="620" y="356" width="214" height="78" rx="4" fill="rgba(42,58,102,.12)" stroke="#2a3a66" stroke-width="1.6"' + NS + '/>' +
    '<path d="M620 356 L620 434" stroke="#2a3a66" stroke-width="1" stroke-dasharray="3 3"' + NS + '/>' +
    txt(608, 350, 'nyitott vége', 'lbl-muted', ' font-size="10"') +
    // a Newton fényútja: be, a főtükörről vissza a segédtükörre, onnan fel
    '<g' + NS + ' stroke="#e0b52d" stroke-width="1.2" fill="none">' +
    '<path d="M606 366 L826 366 L686 393"/><path d="M606 424 L826 424 L692 397"/><path d="M606 395 L826 395 L690 395"/>' +
    '<path d="M686 393 L689 350 M692 397 L691 350 M690 395 L690 350"/></g>' +
    arrowHead(634, 366, 0, '#e0b52d') + arrowHead(634, 424, 0, '#e0b52d') +
    txt(610, 456, 'a homorú főtükör gyűjti össze a fényt,', 'lbl-muted', ' font-size="10"') +
    txt(610, 470, 'a kis síktükör oldalra, az okulárba tereli', 'lbl-muted', ' font-size="10"') +
    txt(610, 494, '+ nincs színhiba, olcsóbb nagy átmérőben', 'lbl-muted', ' font-size="10"') +
    txt(610, 508, '– a segédtükör kitakar egy kis részt,', 'lbl-muted', ' font-size="10"') +
    txt(610, 522, '  a tükröket időnként be kell állítani', 'lbl-muted', ' font-size="10"') +
    txt(610, 540, 'a nagy csillagvizsgálók mind tükrösek', 'lbl', ' font-size="10"');

  /* ---------- 10. Háromlábú állvány tálcával ---------- */
  var allvany = '<path d="M334 350 L236 540 M334 350 L432 540 M334 350 L340 546" stroke="#2a2e33" stroke-width="9" stroke-linecap="round"/>' +
    '<path d="M334 350 L236 540 M334 350 L432 540 M334 350 L340 546" stroke="url(#tv-alu)" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M290 436 L262 490 M378 436 L406 490" stroke="#1d2024" stroke-width="10" stroke-linecap="round" opacity=".35"' + NS + '/>' +
    // rögzítőcsavarok és a tálca
    '<circle cx="282" cy="452" r="4" fill="#d64545" stroke="#5e1c16" stroke-width=".8"/><circle cx="386" cy="452" r="4" fill="#d64545" stroke="#5e1c16" stroke-width=".8"/>' +
    '<path d="M286 470 L384 470 L376 480 L294 480 Z" fill="#5d6672" stroke="#1d2024" stroke-width="1"/>' +
    '<circle cx="312" cy="468" r="5" fill="#9aa4ae" stroke="#1d2024" stroke-width=".6"/><circle cx="330" cy="468" r="5" fill="#9aa4ae" stroke="#1d2024" stroke-width=".6"/>' +
    rect(312, 340, 44, 14, 'url(#tv-aluv)', ' stroke="#1d2024" stroke-width="1" rx="3"');

  /* ---------- 8. Ekvatoriális mechanika (pólustengely, deklinációs tengely, finommozgatók) ---------- */
  var mechanika = // pólustengely háza (a földrajzi szélességnek megfelelően döntve)
    '<g transform="rotate(-120 322 322)"><rect x="284" y="308" width="76" height="28" rx="6" fill="url(#tv-aluv)" stroke="#1d2024" stroke-width="1.2"/>' +
    '<path d="M290 314 L354 314" stroke="rgba(255,255,255,.7)" stroke-width="2"' + NS + '/>' +
    '<rect x="352" y="312" width="10" height="20" rx="2" fill="#2a2e33"/></g>' +
    // deklinációs fej
    '<path d="M286 248 L320 248 L326 288 L292 296 Z" fill="url(#tv-aluv)" stroke="#1d2024" stroke-width="1.2"/>' +
    // finommozgató gombok és flexibilis kábelek
    knob(352, 310, 6, '#3a3f46') + '<path d="M352 316 C356 336 352 352 346 362" fill="none" stroke="#2a2e33" stroke-width="2"/>' +
    knob(330, 274, 5, '#3a3f46') +
    // szélességi fokbeállító
    '<path d="M338 334 L362 342" stroke="#c9a227" stroke-width="3" stroke-linecap="round"/>' +
    '<text x="362" y="356" font-family="sans-serif" font-size="8" fill="#5d6672"' + NS + '>47°</text>';

  /* ---------- 9. Ellensúly a tengelyen ---------- */
  var ellensuly = '<path d="M300 290 L206 344" stroke="#1d2024" stroke-width="6" stroke-linecap="round"/><path d="M300 290 L206 344" stroke="url(#tv-alu)" stroke-width="4" stroke-linecap="round"/>' +
    '<g transform="rotate(-60 234 328)"><rect x="212" y="312" width="44" height="32" rx="5" fill="url(#tv-aluv)" stroke="#1d2024" stroke-width="1.2"/><path d="M216 318 L252 318" stroke="rgba(255,255,255,.7)" stroke-width="2"' + NS + '/></g>' +
    '<circle cx="204" cy="345" r="5" fill="#d64545" stroke="#5e1c16" stroke-width=".8"/>';

  /* ---------- 13. Tubusbilincsek és prizmasín ---------- */
  var bilincs = R(rect(244, 172, 14, 58, 'url(#tv-dark)', ' stroke="#111" stroke-width="1" rx="3"') + rect(346, 172, 14, 58, 'url(#tv-dark)', ' stroke="#111" stroke-width="1" rx="3"') +
    rect(230, 230, 144, 10, 'url(#tv-aluv)', ' stroke="#1d2024" stroke-width="1"') +
    '<circle cx="251" cy="168" r="4" fill="#9aa4ae" stroke="#111" stroke-width=".6"/><circle cx="353" cy="168" r="4" fill="#9aa4ae" stroke="#111" stroke-width=".6"/>');

  /* ---------- 3. Tubus ---------- */
  var tubus = R(rect(130, 178, 340, 48, 'url(#tv-tube)', ' stroke="#5d6672" stroke-width="1.2"') +
    '<path d="M136 184 L464 184" stroke="rgba(255,255,255,.95)" stroke-width="3" stroke-linecap="round"' + NS + '/>' +
    rect(126, 176, 8, 52, 'url(#tv-dark)', ' stroke="#111" stroke-width="1" rx="2"') +
    // belső fényterelő gyűrűk (szaggatottan)
    '<path d="M190 182 L190 222 M250 182 L250 222 M310 182 L310 222 M370 182 L370 222 M430 182 L430 222" stroke="#2a2e33" stroke-width="1" stroke-dasharray="2 3" opacity=".5"' + NS + '/>');

  /* ---------- 2. Harmatsapka ---------- */
  var harmatsapka = R('<path d="M466 172 L566 168 L566 236 L466 232 Z" fill="url(#tv-dark)" stroke="#111" stroke-width="1.2" opacity=".92"/>' +
    '<path d="M470 176 L562 173" stroke="rgba(255,255,255,.35)" stroke-width="2"' + NS + '/>' +
    '<ellipse cx="566" cy="202" rx="5" ry="34" fill="#15181b" stroke="#111" stroke-width="1"/>');

  /* ---------- 1. Objektívlencse (akromát) + a fényút betétrajza ---------- */
  var objektiv = R('<ellipse cx="478" cy="202" rx="5" ry="24" fill="url(#tv-glass)" stroke="#2a5a80" stroke-width="1"/>' +
    '<ellipse cx="486" cy="202" rx="4" ry="24" fill="#b7dcf5" stroke="#2a5a80" stroke-width="1" opacity=".9"/>' +
    rect(472, 176, 20, 4, '#2a2e33', ' stroke="none"') + rect(472, 224, 20, 4, '#2a2e33', ' stroke="none"'));
  // betétrajz: párhuzamos sugarak → objektív → fókusz → okulár → szem
  var OY = 130, LX = 640, FX = 770, EX = 810;
  objektiv += '<g' + NS + '>' +
    // bejövő sugarak és fénykúp
    '<path d="M604 ' + (OY - 40) + ' L' + LX + ' ' + (OY - 40) + ' L' + FX + ' ' + OY + ' L' + EX + ' ' + f(OY + 40 * 40 / 130) + ' M604 ' + (OY + 40) + ' L' + LX + ' ' + (OY + 40) + ' L' + FX + ' ' + OY + ' L' + EX + ' ' + f(OY - 40 * 40 / 130) + '" fill="none" stroke="#e0b52d" stroke-width="1.4"/>' +
    '<path d="M' + EX + ' ' + f(OY + 12.3) + ' L846 ' + f(OY + 12.3) + ' M' + EX + ' ' + f(OY - 12.3) + ' L846 ' + f(OY - 12.3) + '" stroke="#e0b52d" stroke-width="1.4"/>' +
    arrowHead(624, OY - 40, 0, '#e0b52d') + arrowHead(624, OY + 40, 0, '#e0b52d') + arrowHead(840, OY + 12.3, 0, '#e0b52d') +
    '</g>' +
    // objektívlencse (kétlencsés) és okulárlencse
    '<path d="M' + (LX - 6) + ' ' + (OY - 46) + ' Q' + (LX + 6) + ' ' + OY + ' ' + (LX - 6) + ' ' + (OY + 46) + ' Q' + (LX - 18) + ' ' + OY + ' ' + (LX - 6) + ' ' + (OY - 46) + ' Z" fill="url(#tv-glass)" stroke="#2a5a80" stroke-width="1.2"/>' +
    '<path d="M' + (LX - 4) + ' ' + (OY - 46) + ' Q' + (LX + 8) + ' ' + OY + ' ' + (LX - 4) + ' ' + (OY + 46) + ' L' + (LX + 4) + ' ' + (OY + 46) + ' Q' + (LX + 0) + ' ' + OY + ' ' + (LX + 4) + ' ' + (OY - 46) + ' Z" fill="#b7dcf5" stroke="#2a5a80" stroke-width="1" opacity=".9"/>' +
    '<path d="M' + EX + ' ' + (OY - 20) + ' Q' + (EX + 7) + ' ' + OY + ' ' + EX + ' ' + (OY + 20) + ' Q' + (EX - 7) + ' ' + OY + ' ' + EX + ' ' + (OY - 20) + ' Z" fill="url(#tv-glass)" stroke="#2a5a80" stroke-width="1.2"/>' +
    '<circle cx="' + FX + '" cy="' + OY + '" r="2.6" fill="#d64545"' + NS + '/>' +
    '<g' + NS + '>' + txt(LX, OY + 62, 'objektív', 'lbl', ' font-size="10" text-anchor="middle"') + txt(FX, OY + 24, 'fókusz', 'lbl-muted', ' font-size="10" text-anchor="middle"') +
    txt(EX + 2, OY - 28, 'okulár', 'lbl', ' font-size="10" text-anchor="middle"') + txt(846, OY + 28, 'szem', 'lbl-muted', ' font-size="10" text-anchor="end"') +
    '<path d="M' + LX + ' ' + (OY + 72) + ' L' + FX + ' ' + (OY + 72) + ' M' + LX + ' ' + (OY + 68) + ' L' + LX + ' ' + (OY + 76) + ' M' + FX + ' ' + (OY + 68) + ' L' + FX + ' ' + (OY + 76) + '" stroke="#7f8db0" stroke-width="1"/>' +
    txt((LX + FX) / 2, OY + 86, 'f(objektív), pl. 900 mm', 'lbl-muted', ' font-size="10" text-anchor="middle"') +
    txt(610, 242, 'nagyítás = f(objektív) / f(okulár)', 'lbl', ' font-size="10.5"') +
    txt(610, 258, 'pl. 900 mm / 10 mm = 90×', 'lbl-muted', ' font-size="10.5"') + '</g>';

  /* ---------- 7. Keresőtávcső ---------- */
  var kereso = R(rect(318, 164, 6, 16, '#2a2e33', ' stroke="none"') + rect(378, 164, 6, 16, '#2a2e33', ' stroke="none"') +
    rect(296, 146, 112, 18, 'url(#tv-tube)', ' stroke="#5d6672" stroke-width="1" rx="3"') +
    rect(404, 143, 14, 24, 'url(#tv-dark)', ' stroke="#111" stroke-width="1" rx="2"') +
    rect(286, 150, 12, 10, 'url(#tv-dark)', ' stroke="#111" stroke-width="1" rx="2"') +
    '<path d="M302 150 L400 150" stroke="rgba(255,255,255,.9)" stroke-width="2"' + NS + '/>');

  /* ---------- 4. Fókuszírozó (kihuzat) ---------- */
  var fokuszalo = R(rect(100, 188, 30, 28, 'url(#tv-aluv)', ' stroke="#1d2024" stroke-width="1"') +
    '<path d="M104 192 L126 192" stroke="rgba(255,255,255,.8)" stroke-width="2"' + NS + '/>' +
    rect(112, 216, 10, 8, '#2a2e33', ' stroke="none"') + knob(117, 232, 8, '#2a2e33') +
    '<path d="M100 202 L130 202" stroke="#5d6672" stroke-width="1" stroke-dasharray="2 2"' + NS + '/>');

  /* ---------- 5. Zenittükör ---------- */
  var zenit = R('<path d="M74 192 L100 192 L100 214 L82 214 Z" fill="url(#tv-dark)" stroke="#111" stroke-width="1"/>' +
    '<path d="M78 196 L96 212" stroke="#9fd0f2" stroke-width="2.4"/>');

  /* ---------- 6. Okulár ---------- */
  var okular = R(rect(74, 156, 22, 36, 'url(#tv-dark)', ' stroke="#111" stroke-width="1"') +
    rect(70, 146, 30, 12, '#15181b', ' stroke="#000" stroke-width="1" rx="4"') +
    '<path d="M76 150 L94 150" stroke="#9fd0f2" stroke-width="2"' + NS + '/>' +
    '<text x="85" y="178" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="700" fill="#fff" transform="rotate(90 85 175)"' + NS + '>10 mm</text>');

  /* ---------- 11. Főtükör (Newton, parabolikus) ---------- */
  var fotukor = '<path d="M826 356 Q818 395 826 434 L840 434 L840 356 Z" fill="url(#tv-mirror)" stroke="#2a2e33" stroke-width="1.2"/>' +
    '<path d="M826 356 Q818 395 826 434" fill="none" stroke="#f6f9fc" stroke-width="2"' + NS + '/>' +
    rect(840, 362, 6, 66, '#3a3f46', ' stroke="#111" stroke-width=".6"') +
    '<path d="M846 372 L850 372 M846 418 L850 418" stroke="#2a2e33" stroke-width="2"' + NS + '/>';

  /* ---------- 12. Segédtükör (45°-os síktükör) és a Newton okulárja ---------- */
  var segedtukor = '<path d="M680 386 L700 404" stroke="#2a2e33" stroke-width="5" stroke-linecap="round"/><path d="M680 386 L700 404" stroke="url(#tv-mirror)" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M690 395 L690 358 M690 395 L690 432" stroke="#2a2e33" stroke-width=".8"' + NS + '/>' +
    // fókuszírozó és okulár a tubus oldalán
    rect(678, 338, 24, 18, 'url(#tv-aluv)', ' stroke="#1d2024" stroke-width="1"') +
    rect(682, 316, 16, 22, 'url(#tv-dark)', ' stroke="#111" stroke-width="1"') +
    rect(679, 310, 22, 8, '#15181b', ' stroke="#000" stroke-width="1" rx="3"');

  /* ---------- Feliratok ---------- */
  function L(px, py, tx, ty, s, anchor, lx) { var p = rp(px, py); return otx(tx, ty, s, anchor || 'start', 10.5) + lead(lx != null ? lx : tx + (anchor === 'end' ? 2 : -2), ty - 4, p[0], p[1]); }
  var overlay =
    L(560, 172, 520, 104, 'harmatsapka', 'start') +
    L(482, 182, 470, 156, 'objektív', 'start') +
    L(420, 178, 410, 118, 'tubus', 'start') +
    L(350, 150, 290, 76, 'keresőtávcső', 'start') +
    L(116, 224, 14, 374, 'fókuszírozó', 'start', 76) +
    L(82, 206, 14, 352, 'zenittükör', 'start', 70) +
    L(84, 150, 48, 190, 'okulár', 'end') +
    L(250, 234, 190, 238, 'tubusbilincs', 'end') +
    otx(396, 300, 'ekvatoriális mechanika', 'start', 10.5) + lead(394, 296, 360, 300) +
    otx(396, 326, 'pólustengely', 'start', 10.5) + lead(394, 322, 340, 320) +
    otx(150, 392, 'ellensúly', 'middle', 10.5) + lead(160, 382, 222, 344) +
    otx(470, 520, 'állvány', 'start', 10.5) + lead(468, 516, 420, 518) +
    otx(806, 344, 'főtükör', 'end', 10) + lead(808, 340, 824, 360) +
    otx(712, 340, 'segédtükör', 'start', 10) + lead(710, 344, 698, 392) +
    otx(676, 326, 'okulár', 'end', 10);

  var b = function (x, y) { var p = rp(x, y); return [Math.round(p[0]), Math.round(p[1])]; };

  STUDIE.addModel({
    id: 'tavcso',
    title: 'Csillagászati távcső',
    icon: '🔭',
    color: '#2a3a66',
    category: 'Természettudomány',
    keywords: 'távcső teleszkóp csillagászati távcső lencsés távcső refraktor tükrös távcső reflektor Newton-távcső objektív objektívlencse akromát apokromát főtükör segédtükör okulár zenittükör fókuszírozó kihuzat harmatsapka keresőtávcső tubus ekvatoriális mechanika pólustengely deklináció rektaszcenzió ellensúly állvány nagyítás fókusztávolság fénygyűjtés felbontás színhiba Galilei Kepler Newton Herschel Hubble James Webb Konkoly Piszkéstető telescope refractor reflector eyepiece objective lens mirror mount',
    summary: 'A csillagászati távcső fő feladata nem is a nagyítás, hanem a fénygyűjtés: nagy objektívlencséje vagy tükre sokkal több fényt fog fel, mint a szemünk pupillája, ezért halvány égitesteket is láthatóvá tesz. Az objektív képet alkot a fókuszban, az okulár pedig ezt felnagyítja. A nagyítás az objektív és az okulár fókusztávolságának hányadosa.',
    scale: 'egy kezdő távcső objektívje kb. 70–150 mm átmérőjű, fókusztávolsága kb. 500–1200 mm; a tubus 0,5–1,2 m hosszú, mechanikával és állvánnyal 10–25 kg',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Az éjszakai égen a legtöbb égitest **halvány** és **messze** van. A távcső nagy **objektívlencséje** (vagy tükre) sokkal **több fényt gyűjt** össze, mint a szemed pupillája – ezért látsz vele olyan csillagokat is, amelyek szabad szemmel láthatatlanok.\n\nAz objektív a beérkező fényt egy pontba, a **fókuszba** gyűjti, és ott képet alkot. Ezt a képet nézed meg az **okulárral**, amely nagyítóként működik. A **nagyítás = az objektív fókusztávolsága / az okulár fókusztávolsága** (pl. 900 mm / 10 mm = 90×). A **zenittükör** kényelmesebb szögbe tereli a fényt, a **keresőtávcsővel** pedig megcélzod az égitestet.\n\nA Föld forog, ezért az égitestek lassan elvándorolnak a látómezőből. Az **ekvatoriális mechanika** egyik tengelye párhuzamos a Föld tengelyével: elég ezt az egy tengelyt forgatni a követéshez. ⚠ Soha ne nézz a távcsővel (és a keresővel sem!) a **Napba** vagy annak közelébe – egy pillanat alatt maradandó vakságot okoz! A Napot csak a távcső elé szerelt, minősített napszűrővel szabad megfigyelni.',
    parts: [
      {
        id: 'objektiv', z: 6, name: 'Objektívlencse', svg: objektiv, explode: [0, -10], badge: b(490, 262), en: 'objective lens (achromatic doublet)', link: 'mikroszkop',
        lesson: 'fizika/hullamok-feny',
        terms: ['fizika-bsc/fenytores'],
        what: 'A tubus elején lévő nagy **gyűjtőlencse** a távcső „szeme”. Ettől függ, mennyi **fényt** gyűjt a távcső, és mennyi **részletet** mutat. A párhuzamosan érkező csillagfényt a **fókuszpontba** gyűjti (jobbra fent). Minél nagyobb az átmérője, annál halványabb égitesteket és annál finomabb részleteket látsz. Egy 90 mm-es objektív kb. 165-ször több fényt gyűjt, mint egy 7 mm-es, sötéthez szokott pupilla.',
        madeOf: 'Két, egymás mögött álló lencse (**akromát**): egy koronaüveg gyűjtőlencse és egy flintüveg szórólencse; tükröződésgátló bevonattal, fém foglalatban.',
        how: 'A lencséket nagy pontossággal csiszolják és polírozzák, majd a két lencsét pontos távolságra, egy tengelybe állítva szerelik a foglalatba.',
        uni: 'Egyetlen lencse a különböző hullámhosszakat eltérő helyre fókuszálja (**kromatikus aberráció**), mert az üveg törésmutatója függ a hullámhossztól (diszperzió). Az akromát két eltérő Abbe-számú üveggel két hullámhosszra (pl. vörös és kék) azonos fókuszt ad; az apokromát (pl. ED- vagy fluoritüveggel) hármat. A felbontóképesség határa `θ ≈ 1,22·λ/D`; gyakorlati alakja a Dawes-határ `θ ≈ 116″/D[mm]` – 90 mm-nél kb. 1,3″. A fénygyűjtés `D²`-tel arányos.',
        fact: 'A fénygyűjtés miatt a csillagászok a távcsöveket elsősorban az átmérőjükkel jellemzik, nem a nagyításukkal.'
      },
      {
        id: 'harmatsapka', z: 5, name: 'Harmatsapka', svg: harmatsapka, explode: [30, -14], badge: b(540, 236), en: 'dew shield',
        what: 'Az objektív előtt kinyúló **cső**. Éjszaka a lencse lehűl, és harmat csapódhat rá, mint a fűre – a harmatsapka ezt késlelteti. Emellett **árnyékol**: megakadályozza, hogy oldalról (pl. utcai lámpából) szórt fény jusson a lencsére és rontsa a kép kontrasztját.',
        madeOf: 'Fém vagy műanyag cső, belül matt fekete bevonattal; néha fűthető szalag is kerül rá.',
        how: 'A harmatsapkát a tubusra húzzák vagy csavarozzák; szállításkor sok távcsövön visszatolható.',
        fact: 'Hideg, párás éjszakákon a csillagászok fűtőszalaggal, néhány fokkal a környezet fölé melegítik a lencsét, hogy ne harmatozzon be.'
      },
      {
        id: 'tubus', z: 3, name: 'Tubus', svg: tubus, explode: [0, -20], badge: b(400, 226), en: 'optical tube',
        what: 'A tubus tartja pontos távolságban az **objektívet** és a **fókuszírozót**. Belül matt fekete, és **fényterelő gyűrűk** vannak benne, hogy a falairól ne verődjön vissza szórt fény a képbe. A lencsés távcső tubusa zárt, ezért a por nem jut be, és a levegő sem örvénylik benne.',
        madeOf: 'Festett alumínium vagy acél cső, belül matt fekete festékkel és fényterelő gyűrűkkel; drágább távcsöveknél szénszálas cső.',
        how: 'A csövet méretre vágják, belül feketére festik, majd beszerelik a fényterelőket, a lencsefoglalatot és a fókuszírozót.',
        fact: 'A tubus hossza nagyjából a fókusztávolsággal egyezik: egy 900 mm-es fókuszú lencsés távcső közel egy méter hosszú.'
      },
      {
        id: 'fokuszalo', z: 4, name: 'Fókuszírozó (kihuzat)', svg: fokuszalo, explode: [-24, 12], badge: b(118, 252), en: 'focuser (draw tube)',
        what: 'A tubus végén egy **kihúzható cső**, amelyet egy **gombbal** finoman lehet előre-hátra mozgatni. Ezzel állítod **élesre** a képet: az okulárt pontosan oda kell vinni, ahol az objektív képet alkot. Más okulárhoz vagy fényképezőgéphez újra élesíteni kell.',
        madeOf: 'Fém kihuzatcső, fogasléc és fogaskerék (vagy súrlódásos, Crayford-típusú hajtás), recézett gombok, rögzítőcsavar.',
        how: 'A gomb tengelyén lévő fogaskerék a kihuzat fogaslécét mozgatja; a jobb fókuszírozók áttétele finomabb, és nem „lötyög”.',
        link: 'fenykepezogep',
        fact: 'Az okulár helyére fényképezőgépet is lehet tenni: így készülnek az amatőr csillagászati fotók.'
      },
      {
        id: 'zenit', z: 5, name: 'Zenittükör', svg: zenit, explode: [-28, 4], badge: b(60, 190), en: 'star diagonal (zenith mirror)',
        what: 'Egy kis doboz, benne **45°-ban álló tükör** (vagy prizma), amely a fényt **derékszögben** eltéríti. Ha a távcső magasra, az ég teteje (a **zenit**) felé néz, enélkül a földre kellene feküdnöd, hogy belenézz – a zenittükörrel kényelmesen, oldalról nézhetsz bele.',
        madeOf: 'Fém ház, nagy pontosságú síktükör vagy üvegprizma, nagy visszaverő képességű bevonattal.',
        how: 'A tükröt pontosan 45°-ban rögzítik a házban; az egyik oldala a fókuszírozóba, a másikba az okulár csúszik.',
        fact: 'A zenittükör miatt a kép tükrözött: ami a valóságban jobbra van, az a távcsőben balra látszik – a csillagtérképet ezért néha fordítva kell nézni.'
      },
      {
        id: 'okular', z: 6, name: 'Okulár', svg: okular, explode: [-30, -10], badge: b(100, 136), en: 'eyepiece', link: 'szem',
        lesson: 'csillagaszat/egbolt',
        what: 'Az okulár egy kis **nagyító**, amellyel az objektív által alkotott képet nézed. Az okulárok **cserélhetők**: a rövidebb fókuszú okulár (pl. 10 mm) **nagyobbat** nagyít, a hosszabb (pl. 25 mm) kisebbet, de **nagyobb látómezőt** ad. Kezdésnél mindig a kis nagyítású okulárral keresd meg az égitestet!',
        madeOf: 'Fém hüvelyben 2–8 üveglencse, tükröződésgátló bevonattal, gumi szemkagylóval. Szabványos hüvelyátmérő: 1,25″ (31,7 mm) vagy 2″ (50,8 mm).',
        how: 'A lencsecsoportokat pontosan beállított távolságban szerelik a hüvelybe; a jobb okulárok sokelemesek, és széles, éles látómezőt adnak.',
        uni: 'A nagyítás `N = f_obj / f_ok`. A kilépő pupilla `d = D/N`: ha nagyobb, mint a szem pupillája (kb. 5–7 mm), fény vész el; ha 0,5 mm alá csökken, a kép homályos lesz. A hasznos legnagyobb nagyítás ezért kb. `2·D[mm]` (90 mm-es objektívnél kb. 180×), és a légköri nyugtalanság (seeing) gyakran ennél is kevesebbet enged.',
        fact: 'A túl nagy nagyítás nem mutat több részletet, csak homályosabb, remegő képet – a távcsöveket hirdető „600×” felirat ezért félrevezető.'
      },
      {
        id: 'kereso', z: 5, name: 'Keresőtávcső', svg: kereso, explode: [0, -26], badge: b(352, 126), en: 'finder scope',
        what: 'Egy kis, **kis nagyítású** távcső a nagy tubuson, **szálkereszttel**. Nagy **látómezeje** miatt ebben könnyű megtalálni egy égitestet; ha a szálkereszt közepén van, a nagy távcsőben is látszani fog. Használat előtt nappal egy távoli tárgyra (pl. templomtoronyra) be kell állítani, hogy a kettő egy irányba nézzen.',
        madeOf: 'Kis lencsés távcső (pl. 6×30-as) szálkereszttel, állítócsavaros tartóban; vagy vörös pontos (reflexes) kereső.',
        how: 'A tartó két csavargyűrűjével a kereső iránya finoman állítható, amíg pontosan párhuzamos nem lesz a főtávcsővel.',
        fact: '⚠ Napfényben a keresőre is mindig tedd fel a védősapkát: a lencséje fókuszpontja égési sérülést, akár tüzet is okozhat.'
      },
      {
        id: 'mechanika', z: 2, name: 'Ekvatoriális mechanika', svg: mechanika, explode: [0, 10], badge: [292, 372], en: 'German equatorial mount',
        lesson: 'csillagaszat/egbolt',
        what: 'A távcsövet tartó és forgató szerkezet két tengellyel. A **pólustengelyt** úgy állítják be, hogy **párhuzamos legyen a Föld tengelyével**, és a Sarkcsillag felé mutasson (Magyarországon kb. 46–48°-os szögben, a földrajzi szélességnek megfelelően). Mivel az ég látszólag e tengely körül fordul, elég **egyetlen gombot** forgatni – vagy egy kis motort járatni –, hogy az égitest a látómezőben maradjon.',
        madeOf: 'Fém tengelyek, csapágyak, csigahajtások, finommozgató gombok vagy léptetőmotorok, szélességi fokbeállító.',
        how: 'A pólustengely dőlésszögét a földrajzi szélességre állítják, a mechanikát északra fordítják. A modern, számítógépes („GoTo”) mechanikák motorjai maguktól megkeresik és követik a kiválasztott égitestet.',
        uni: 'Az égbolt csillagnapi periódussal (kb. 23 óra 56 perc) fordul, azaz kb. 15 ívmásodperc másodpercenként (15°/óra) szögsebességgel. Az ekvatoriális mechanika két tengelye az égi egyenlítői koordinátarendszerhez illeszkedik: a pólustengely körüli forgás a **rektaszcenziót** (óraszöget), a deklinációs tengely körüli a **deklinációt** változtatja. Az alt-azimutális (vízszintes–függőleges) szerelés egyszerűbb, de követéskor mindkét tengelyt nem egyenletes sebességgel kell mozgatni, és a látómező elfordul.',
        fact: 'Nagy nagyításnál egy bolygó kevesebb mint egy perc alatt kivándorol a látómezőből, ha a távcső áll – ennyire gyorsan forog a Föld.'
      },
      {
        id: 'ellensuly', z: 1, name: 'Ellensúly', svg: ellensuly, explode: [-18, 18], badge: [196, 300], en: 'counterweight',
        what: 'A tengely másik végén lévő **nehéz súly** egyensúlyban tartja a tubust. Így a távcső bármilyen állásban **megmarad**, nem billen le, és a mechanika motorjainak, gombjainak sem kell túl nagy erőt kifejteniük. A súly a rúdon eltolható, amíg az egyensúly tökéletes.',
        madeOf: 'Öntöttvas vagy acél henger rögzítőcsavarral, acél rúd biztonsági végcsavarral.',
        how: 'Beállításkor a deklinációs tengely rögzítését kioldják, és addig tolják a súlyt, amíg a tubus bármilyen helyzetben magától meg nem áll.',
        fact: '⚠ Összerakáskor mindig előbb az ellensúly kerül fel, és utána a tubus – szétszedéskor fordítva –, különben a mechanika hirtelen átfordulhat.'
      },
      {
        id: 'allvany', z: 0, name: 'Állvány', svg: allvany, explode: [0, 24], badge: [400, 452], en: 'tripod',
        what: 'A **háromlábú állvány** stabilan tartja a mechanikát és a távcsövet. A lábak hossza állítható, így egyenetlen talajon is vízszintbe állítható. A lábak közti **tálca** merevíti az állványt, és tartja az okulárokat. Minél merevebb az állvány, annál gyorsabban csillapodik a remegés, ha a távcsőhöz érsz.',
        madeOf: 'Alumínium vagy acél csőlábak, néha fa; rögzítőcsavarok, öntött fej, tálca.',
        how: 'A lábak teleszkóposan kihúzhatók, csavarokkal rögzíthetők; a fejre csavarozzák fel a mechanikát.',
        fact: 'A csillagászok a megfigyelőhelyen gyakran deszkákat tesznek a lábak alá, hogy puha talajon se süllyedjenek el.'
      },
      {
        id: 'fotukor', z: 4, name: 'Főtükör (tükrös távcső)', svg: fotukor, explode: [0, 14], badge: [828, 452], en: 'primary mirror (Newtonian reflector)',
        lesson: 'csillagaszat/szondak-tavcsovek',
        terms: ['fizika-bsc/em-hullam'],
        what: 'A tükrös távcsőben lencse helyett egy **homorú (parabolikus) tükör** gyűjti a fényt a tubus alján. A fény nem halad át rajta, csak visszaverődik a felszínéről, ezért **nincs színhibája**, és nagy átmérőben is **olcsóbb**, mint egy lencse. Ezért az óriás csillagvizsgálók és az űrtávcsövek – például a Hubble és a James Webb – mind tükrösek.',
        madeOf: 'Üveg- vagy kerámiatest, amelynek homorú felületét vékony, párologtatott **alumíniumréteg** és védőréteg borítja; a James Webb tükrei aranyozott berilliumból készültek.',
        how: 'A tükörüveget hónapokig csiszolják és polírozzák parabola alakúra; az eltérés a hullámhossz töredéke lehet csak. Ezután vákuumkamrában alumíniumot párologtatnak rá.',
        uni: 'A parabolatükör a tengellyel párhuzamos sugarakat gömbi eltérés nélkül egy pontba gyűjti, de a tengelytől távol **kóma** (üstökös alakú csillagkép) lép fel. Nagy távcsöveknél a Cassegrain- és Ritchey–Chrétien-rendszerek két görbült tükörrel rövid tubust és jól korrigált látómezőt adnak. A földi óriástávcsövek **adaptív optikával** (deformálható tükörrel) a légköri nyugtalanságot is valós időben kompenzálják.',
        fact: 'A James Webb űrtávcső 6,5 m-es főtükre 18 hatszögletű darabból áll, amelyeket az indítás után az űrben bontottak ki.'
      },
      {
        id: 'segedtukor', z: 5, name: 'Segédtükör (tükrös távcső)', svg: segedtukor, explode: [0, -16], badge: [722, 388], en: 'secondary (diagonal) mirror',
        what: 'A Newton-távcső tubusának elején egy kis, **45°-ban döntött síktükör** a főtükörről visszavert fénykúpot **oldalra**, a tubus oldalán lévő okulárba tereli. Vékony tartókarokon („pók”) áll, és egy kis részt kitakar a beérkező fényből – ez a fényes csillagok körül halvány tüskéket is okozhat a képen.',
        madeOf: 'Ellipszis alakú üveg síktükör alumíniumbevonattal, állítócsavaros tartó, vékony fém tartókarok.',
        how: 'A segéd- és a főtükör tengelyét állítócsavarokkal pontosan egy vonalba kell hozni (kollimálás) – ezt a Newton-távcső tulajdonosa időnként maga végzi el.',
        fact: 'A fényes csillagok fényképein látható négyágú „tüskék” a segédtükör tartókarjairól elhajló fénytől származnak.'
      },
      {
        id: 'bilincs', z: 3, name: 'Tubusbilincsek és prizmasín', svg: bilincs, explode: [0, 14], badge: b(320, 256), en: 'tube rings and dovetail bar',
        what: 'Két **gyűrű** fogja körbe a tubust, ezeket egy **prizmasín** köti össze, amely a mechanika nyergébe csúszik. A gyűrűk meglazításával a tubus előre-hátra tolható – így állítható be az egyensúly –, és el is forgatható, hogy az okulár kényelmes szögben álljon.',
        madeOf: 'Öntött alumínium gyűrűk filcbéléssel, rögzítőcsavarok, alumínium prizmasín (szabványos profil).',
        how: 'A prizmasín ferde oldalait a mechanika nyergének pofái szorítják; a szabványos profil miatt sokféle tubus felszerelhető ugyanarra a mechanikára.',
        fact: 'Az egyensúly beállításakor a tubust az okulárral és a keresővel együtt kell kiegyensúlyozni – egy nehéz okulár is felboríthatja.'
      }
    ],
    uni: {
      text: 'A csillagászati távcső két fő jellemzője a **fénygyűjtő képesség** (∝ D², ahol D az objektív vagy főtükör átmérője) és a **felbontóképesség** (`θ ≈ 1,22·λ/D`, a látható fényre gyakorlatban `θ ≈ 116″/D[mm]`). A nagyítás (`N = f_obj/f_ok`) csak harmadlagos: a hasznos tartományt a kilépő pupilla (`D/N`) és a légköri nyugtalanság (seeing, jellemzően 1–3″) korlátozza.\n\n**Lencsés távcső:** a diszperzió miatt színhibás; ezt akromát (két üvegfajta) vagy apokromát (különleges kis diszperziójú üvegek) objektívvel csökkentik. Zárt tubusa miatt a kép nyugodt, de nagy átmérőben a lencse nehéz és drága (a legnagyobb, a Yerkes Obszervatórium refraktora 102 cm-es, 1897).\n\n**Tükrös távcső:** a tükör nem színhibás, és hátulról alátámasztható, ezért a nagy távcsövek mind tükrösek. Newton-rendszerben a parabolikus főtükör képét síktükör vezeti oldalra; a Cassegrain- és Ritchey–Chrétien-rendszerek domború segédtükrükkel hosszú fókuszt adnak rövid tubusban. A földi óriástávcsövek szegmentált főtükröt és adaptív optikát használnak, az űrtávcsövek pedig a légkör fölött a légköri elnyelést és nyugtalanságot is elkerülik (Hubble: 2,4 m; James Webb: 6,5 m, infravörösben).',
      terms: ['fizika-bsc/fenytores', 'fizika-bsc/interferencia', 'fizika-bsc/em-hullam']
    },
    steps: [
      { icon: '🧭', title: '1. Felállítás', text: 'Az **állványt** vízszintbe állítod, a **mechanika** pólustengelyét észak felé, a földrajzi szélességnek megfelelő szögbe fordítod.', parts: ['allvany', 'mechanika'] },
      { icon: '⚖️', title: '2. Kiegyensúlyozás', text: 'Először az **ellensúlyt**, majd a **tubusbilincsekben** a tubust teszed fel, és addig tolod, amíg egyensúlyban nem lesz.', parts: ['ellensuly', 'bilincs', 'tubus'] },
      { icon: '🎯', title: '3. A kereső beállítása', text: 'Nappal egy távoli tárgyra irányítod a távcsövet, és a **keresőtávcső** szálkeresztjét ugyanoda állítod. (Soha ne a Nap felé!)', parts: ['kereso'] },
      { icon: '🔍', title: '4. Kis nagyítással kezdj', text: 'A **zenittükörbe** a hosszú fókuszú **okulárt** teszed, és a **keresővel** megcélzod az égitestet.', parts: ['zenit', 'okular', 'kereso'] },
      { icon: '🎚️', title: '5. Élesítés', text: 'A **fókuszírozó** gombjával addig mozgatod a kihuzatot, amíg a csillagok apró, éles pontok nem lesznek.', parts: ['fokuszalo'] },
      { icon: '💡', title: '6. Fénygyűjtés', text: 'Az **objektív** a fényt a fókuszba gyűjti; a **harmatsapka** védi a szórt fénytől és a harmattól.', parts: ['objektiv', 'harmatsapka'] },
      { icon: '🔄', title: '7. Követés', text: 'A **mechanika** finommozgatójával (vagy motorjával) követed az égitestet, ahogy a Föld forog.', parts: ['mechanika'] },
      { icon: '🪞', title: '8. Ha tükrös a távcső', text: 'A Newton-távcsőben a **főtükör** gyűjti a fényt, a **segédtükör** oldalra, az okulárba tereli.', parts: ['fotukor', 'segedtukor'] }
    ],
    history: [
      { year: '1608', text: 'A holland szemüvegkészítő Hans **Lipperhey** szabadalmat kér egy messzelátóra – az első ismert távcső-szabadalmi kérelem.' },
      { year: '1609–1610', text: 'Galileo **Galilei** saját távcsövével az égre néz: felfedezi a Hold hegyeit, a Jupiter négy nagy holdját és a Vénusz fázisait.' },
      { year: '1668', text: 'Isaac **Newton** megépíti az első működő **tükrös távcsövet**, hogy elkerülje a lencsék színhibáját.' },
      { year: '1781', text: 'William **Herschel** saját építésű tükrös távcsövével felfedezi az **Uránuszt** – az első távcsővel talált bolygót.' },
      { year: '1871', text: '**Konkoly-Thege Miklós** csillagvizsgálót alapít ógyallai birtokán; ebből nőtt ki a mai Konkoly Obszervatórium.' },
      { year: '1897', text: 'Elkészül a Yerkes Obszervatórium 102 cm-es objektívű távcsöve – ma is a **legnagyobb lencsés távcső**, amellyel rendszeresen kutattak.' },
      { year: '1974', text: 'A Mátrában, a **piszkéstetői** állomáson üzembe áll az 1 m-es Ritchey–Chrétien-távcső, az ország legnagyobb optikai távcsöve.' },
      { year: '1990', text: 'Pályára áll a **Hubble-űrtávcső** 2,4 m-es főtükörrel: a légkör fölül soha nem látott éles képeket készít.' },
      { year: '2021', text: 'Felbocsátják a **James Webb-űrtávcsövet**: 6,5 m-es, 18 darabból álló aranyozott főtükrével infravörösben figyeli a legkorábbi galaxisokat.' }
    ],
    quiz: [
      { q: 'Mekkora a nagyítás, ha az objektív fókusztávolsága 900 mm, az okuláré 10 mm?', options: ['90×', '9000×', '910×', '9×'], answer: 0, explain: 'A nagyítás az objektív és az okulár fókusztávolságának hányadosa: 900 / 10 = 90.' },
      { q: 'Mi egy csillagászati távcső legfontosabb jellemzője?', options: ['Az objektív átmérője', 'A legnagyobb elérhető nagyítás', 'A tubus színe és hossza', 'Az állvány magassága'], answer: 0, explain: 'Az átmérő szabja meg, mennyi fényt gyűjt a távcső és mennyi részletet mutat; a túl nagy nagyítás csak homályos képet ad.' },
      { q: 'Melyik okulárral nagyít jobban ugyanaz a távcső?', options: ['A 10 mm-es okulárral', 'A 25 mm-es okulárral', 'A 40 mm-es okulárral', 'Mindegyikkel ugyanannyit'], answer: 0, explain: 'Rövidebb fókuszú okulárral nagyobb a nagyítás (N = f_objektív / f_okulár), de kisebb a látómező.' },
      { q: 'Miért nincs színhibája a tükrös távcső főtükrének?', options: ['A fény nem halad át rajta', 'Mert színes bevonata van', 'Mert kisebb, mint egy lencse', 'Mert csak éjszaka használják'], answer: 0, explain: 'A színhibát az okozza, hogy az üvegben a különböző színek eltérően törnek meg. A tükör felszínéről minden szín egyformán verődik vissza.' },
      { q: 'Hogyan szabad a Napot távcsővel megfigyelni?', options: ['Napszűrővel az objektív előtt', 'Napszemüvegben, a legkisebb nagyítással', 'Csak a keresőtávcsövön keresztül', 'Délben, amikor a legmagasabban jár'], answer: 0, explain: 'A Napot csak az objektív elé szerelt, minősített napszűrővel szabad nézni; a napszemüveg, a kis nagyítás vagy a kereső nem véd, maradandó vakság lehet a következménye.' },
      { q: 'Merre kell néznie az ekvatoriális mechanika pólustengelyének?', options: ['A Sarkcsillag felé', 'A Hold felé', 'Pontosan függőlegesen fel', 'Keletre, a napfelkelte felé'], answer: 0, explain: 'A pólustengely párhuzamos a Föld forgástengelyével, ezért az északi égi pólus, vagyis nagyjából a Sarkcsillag felé mutat.' },
      { q: 'Mire való a keresőtávcső?', options: ['Megcélozni vele az égitestet', 'Ez gyűjti a legtöbb fényt', 'Ezzel fényképeznek a csillagászok', 'Ez melegíti a fő lencsét'], answer: 0, explain: 'A kereső kis nagyítású, nagy látómezejű távcső szálkereszttel – könnyű vele megtalálni az égitestet.' },
      { q: 'Ki fedezte fel 1781-ben az Uránuszt saját tükrös távcsövével?', options: ['William Herschel', 'Galileo Galilei', 'Isaac Newton', 'Christiaan Huygens'], answer: 0, explain: 'William Herschel 1781-ben fedezte fel az Uránuszt – ez volt az első távcsővel felfedezett bolygó.' }
    ]
  });
})();
