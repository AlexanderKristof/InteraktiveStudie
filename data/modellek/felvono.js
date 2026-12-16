/* Modell: vonóköteles személyfelvonó gépházzal – az akna elölről (az elülső fal nélkül), balra a folyosó az emeleti ajtókkal.
 * A fülke az alsó szinten áll, ezért az ellensúly fent van. Méretarány: kb. 1 m ≈ 70 képpont (az akna mélysége nem méretarányos). */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" font-family="system-ui, sans-serif" font-size="' + (size || 11) + '" font-weight="600" fill="#2b3340" stroke="#f4f1ea" stroke-width="3" paint-order="stroke"' + NS + '>' + s + '</text>';
  }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.45)" stroke-width="1"' : extra) + '/>'; }
  function line(x1, y1, x2, y2, col, w, extra) { return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" stroke="' + col + '" stroke-width="' + w + '"' + (extra || '') + '/>'; }
  function circ(x, y, r, fill, extra) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + r + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.5)" stroke-width="1"' : extra) + '/>'; }

  var FLOOR_UP = 360, FLOOR = 570, PIT = 670;      // felső és alsó emeletszint, aknagödör alja
  var CAR = [200, 410, 200, 160];                 // fülke: x, y, szélesség, magasság
  var SH = [334, 112, 32], DF = [520, 152, 25];   // hajtótárcsa és terelőtárcsa: középpont, sugár
  var CW = [500, 230, 90, 132];                   // ellensúly

  var defs = '<defs>' +
    '<pattern id="fv-concrete" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#c9ccd1"/><circle cx="4" cy="5" r="1.2" fill="#b3b7bd"/><circle cx="13" cy="12" r="1.5" fill="#b8bcc2"/><circle cx="12" cy="3" r=".8" fill="#a9adb4"/><circle cx="5" cy="14" r=".9" fill="#aeb2b8"/></pattern>' +
    '<linearGradient id="fv-shaft" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3e6ea"/><stop offset=".5" stop-color="#eef0f3"/><stop offset="1" stop-color="#dcdfe4"/></linearGradient>' +
    '<linearGradient id="fv-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d97a3"/><stop offset=".45" stop-color="#e4e8ed"/><stop offset="1" stop-color="#7d8793"/></linearGradient>' +
    '<linearGradient id="fv-door" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9c1ca"/><stop offset=".5" stop-color="#e9edf1"/><stop offset="1" stop-color="#aab3bd"/></linearGradient>' +
    '<linearGradient id="fv-cab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4e7cf"/><stop offset="1" stop-color="#d9c29a"/></linearGradient>' +
    '<radialGradient id="fv-motor" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#6d8fb8"/><stop offset="1" stop-color="#2f4b70"/></radialGradient>' +
    '<radialGradient id="fv-sheave" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f2f4f6"/><stop offset="1" stop-color="#8a939e"/></radialGradient>' +
    '<linearGradient id="fv-cw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b6f75"/><stop offset=".5" stop-color="#9ca1a8"/><stop offset="1" stop-color="#5f636a"/></linearGradient>' +
    '<linearGradient id="fv-oil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8322f"/><stop offset=".5" stop-color="#e86a5f"/><stop offset="1" stop-color="#a62b28"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér: épület, akna, gépház, folyosó ---------- */
  var backdrop = defs +
    txt(14, 22, 'Vonóköteles felvonó gépházzal', 'lbl', ' font-size="16"') +
    txt(14, 40, 'az akna elölről, elülső fal nélkül · balra a folyosó', 'lbl-muted') +
    // gépház
    rect(110, 56, 560, 114, '#eef1f4', ' stroke="#9aa3ad" stroke-width="1.2"') +
    rect(110, 170, 560, 14, 'url(#fv-concrete)') +
    // akna és gödör
    rect(112, 184, 556, 486, 'url(#fv-shaft)', ' stroke="none"') +
    rect(104, 184, 8, 500, 'url(#fv-concrete)', ' stroke="rgba(0,0,0,.25)" stroke-width="1"') + rect(668, 184, 8, 500, 'url(#fv-concrete)', ' stroke="rgba(0,0,0,.25)" stroke-width="1"') +
    rect(104, PIT, 572, 16, 'url(#fv-concrete)') +
    // folyosó: födémek
    rect(8, FLOOR_UP, 96, 12, 'url(#fv-concrete)') + rect(8, FLOOR, 96, 12, 'url(#fv-concrete)') +
    '<path d="M112 ' + FLOOR_UP + ' L668 ' + FLOOR_UP + ' M112 ' + FLOOR + ' L668 ' + FLOOR + '" stroke="#9aa3ad" stroke-width="1" stroke-dasharray="6 5"' + NS + '/>' +
    txt(14, FLOOR_UP + 28, '1. emelet', 'lbl-muted', ' font-size="11"') + txt(14, FLOOR + 28, 'földszint', 'lbl-muted', ' font-size="11"') +
    otx(120, 74, 'gépház', 'start', 11) + otx(340, PIT - 8, 'aknagödör', 'start', 11) +
    // a kötelek átvezetése a födémen
    rect(292, 170, 16, 14, '#dfe3e8', ' stroke="none"') + rect(536, 170, 16, 14, '#dfe3e8', ' stroke="none"');

  /* ---------- 1. Hajtógép (hajtómű nélküli, állandó mágneses motor) ---------- */
  var machine = rect(250, 160, 180, 10, '#3d4651') + rect(258, 166, 14, 4, '#20252b') + rect(408, 166, 14, 4, '#20252b') +   // alapkeret rezgéscsillapító betétekkel
    circ(SH[0], SH[1], 50, 'url(#fv-motor)', ' stroke="#1d2f47" stroke-width="1.4"') +
    '<path d="M' + (SH[0] - 50) + ' ' + (SH[1] + 48) + ' L' + (SH[0] - 30) + ' ' + (SH[1] + 26) + ' L' + (SH[0] + 30) + ' ' + (SH[1] + 26) + ' L' + (SH[0] + 50) + ' ' + (SH[1] + 48) + ' Z" fill="#33506f" stroke="#1d2f47" stroke-width="1"/>';
  for (var fi = 0; fi < 16; fi++) {
    var fa = fi / 16 * 2 * Math.PI;
    machine += line(SH[0] + 42 * Math.cos(fa), SH[1] + 42 * Math.sin(fa), SH[0] + 49 * Math.cos(fa), SH[1] + 49 * Math.sin(fa), '#1d2f47', 1.4, NS);
  }
  machine += rect(SH[0] + 40, SH[1] - 8, 26, 16, '#20252b') + otx(SH[0] + 53, SH[1] + 26, 'M', 'middle', 10);   // kapocsdoboz

  /* ---------- 2. Fék (két rugós fékpofa) ---------- */
  function brakeUnit(ang) {
    var a = ang * Math.PI / 180, cx = SH[0] + 56 * Math.cos(a), cy = SH[1] + 56 * Math.sin(a);
    return '<g transform="rotate(' + (ang + 90) + ' ' + f(cx) + ' ' + f(cy) + ')">' +
      rect(f(cx - 13), f(cy - 9), 26, 18, '#c0392b', ' stroke="#6d1a12" stroke-width="1"') +
      rect(f(cx - 10), f(cy + 7), 20, 4, '#2b2f35', ' stroke="none"') +
      '<path d="M' + f(cx - 8) + ' ' + f(cy - 9) + ' l3 -6 l3 6 l3 -6 l3 6 l3 -6" fill="none" stroke="#e6c15a" stroke-width="1.6"/>' +
      '</g>';
  }
  var brake = brakeUnit(-140) + brakeUnit(-40);

  /* ---------- 3. Hajtótárcsa (vonótárcsa) ---------- */
  var sheave = circ(SH[0], SH[1], SH[2], 'url(#fv-sheave)', ' stroke="#4a525c" stroke-width="1.4"') +
    circ(SH[0], SH[1], SH[2] - 4, 'none', ' stroke="#5d6672" stroke-width="1"') + circ(SH[0], SH[1], SH[2] - 8, 'none', ' stroke="#5d6672" stroke-width="1"') +
    circ(SH[0], SH[1], 9, '#6d7784') + circ(SH[0], SH[1], 3.5, '#2b3138');

  /* ---------- 4. Kötelek (3 acélsodrony) – a hajtótárcsáról a fülkére, a terelőtárcsán át az ellensúlyra ---------- */
  // külső érintő a hajtótárcsa és a terelőtárcsa „felső-jobb” oldalán
  var dx = DF[0] - SH[0], dy = DF[1] - SH[1], L = Math.sqrt(dx * dx + dy * dy), phi = Math.atan2(dy, dx), th = Math.acos((SH[2] - DF[2]) / L);
  var na = phi - th;   // a normális iránya (felfelé-jobbra mutató)
  function ropes(off) {
    var r1 = SH[2] + off, r2 = DF[2] + off, s = '';
    var t1 = [SH[0] + r1 * Math.cos(na), SH[1] + r1 * Math.sin(na)], t2 = [DF[0] + r2 * Math.cos(na), DF[1] + r2 * Math.sin(na)];
    var carX = SH[0] - r1, cwX = DF[0] + r2;
    s += 'M' + f(carX) + ' 396 L' + f(carX) + ' ' + SH[1] +
      ' A' + f(r1) + ' ' + f(r1) + ' 0 0 1 ' + f(t1[0]) + ' ' + f(t1[1]) +
      ' L' + f(t2[0]) + ' ' + f(t2[1]) +
      ' A' + f(r2) + ' ' + f(r2) + ' 0 0 1 ' + f(cwX) + ' ' + DF[1] + ' L' + f(cwX) + ' ' + CW[1];
    return s;
  }
  var ropeSvg = '<path d="' + ropes(1) + '" fill="none" stroke="transparent" stroke-width="14"/>';
  [-2, 1, 4].forEach(function (o) {
    ropeSvg += '<path d="' + ropes(o) + '" fill="none" stroke="#3a3f46" stroke-width="2.2"/>' +
      '<path d="' + ropes(o) + '" fill="none" stroke="#c6ccd3" stroke-width=".8" stroke-dasharray="2 2"' + NS + '/>';
  });
  // terelőtárcsa (a kötélrendszer része)
  ropeSvg = circ(DF[0], DF[1], DF[2] - 3, 'url(#fv-sheave)', ' stroke="#4a525c" stroke-width="1.2"') + circ(DF[0], DF[1], 5, '#5d6672') +
    rect(DF[0] - 4, DF[1] - 2, 8, 20, '#4a525c', ' stroke="none"') + rect(DF[0] - 22, 166, 44, 4, '#3d4651', ' stroke="none"') + ropeSvg;
  // kötélvégek (rugós kötélbefogók) a fülkén és az ellensúlyon
  ropeSvg += rect(SH[0] - SH[2] - 9, 386, 16, 10, '#6d7784') + rect(DF[0] + DF[2] - 6, CW[1] - 10, 16, 10, '#6d7784');

  /* ---------- 5. Fülke és fülkeváz ---------- */
  var cx0 = CAR[0], cy0 = CAR[1], cw0 = CAR[2], ch0 = CAR[3];
  var cab = rect(184, 384, 232, 12, 'url(#fv-steel)') +                                   // felső kereszttartó
    rect(184, 384, 10, 206, 'url(#fv-steel)') + rect(406, 384, 10, 206, 'url(#fv-steel)') +   // oldaltartók
    rect(184, 578, 232, 12, 'url(#fv-steel)') +                                            // alsó tartó (padló alatt)
    rect(cx0, cy0, cw0, ch0, 'url(#fv-cab)', ' stroke="#7b6640" stroke-width="1.4"') +
    rect(cx0 + 8, cy0 + 8, cw0 - 16, ch0 - 20, '#efe1c4', ' stroke="#c9b48a" stroke-width="1"') +     // hátfal
    rect(cx0 + 40, cy0 + 4, cw0 - 80, 4, '#fffbe6', ' stroke="#d8c690" stroke-width=".8"') +            // mennyezeti lámpa
    line(cx0 + 12, cy0 + 100, cx0 + cw0 - 12, cy0 + 100, '#8a7448', 3) +                               // kapaszkodó
    rect(cx0, cy0 + ch0 - 6, cw0, 6, '#6b5a40', ' stroke="none"') +                                    // padló
    // vezetőpapucsok a sínek mentén
    rect(178, 388, 8, 14, '#2b3138') + rect(178, 572, 8, 14, '#2b3138') + rect(414, 388, 8, 14, '#2b3138') + rect(414, 572, 8, 14, '#2b3138');

  /* ---------- 6. Fülkeajtó + ajtómozgató a fülke tetején ---------- */
  var cdoor = rect(cx0 + 30, 400, cw0 - 60, 10, '#41505f') + circ(cx0 + 40, 405, 4, '#7d8894') + circ(cx0 + cw0 - 40, 405, 4, '#7d8894') +
    line(cx0 + 40, 401, cx0 + cw0 - 40, 401, '#1e252c', 1.2) + line(cx0 + 40, 409, cx0 + cw0 - 40, 409, '#1e252c', 1.2) +
    rect(cx0 + 18, cy0 + 12, 52, ch0 - 18, 'url(#fv-door)', ' stroke="#6d7784" stroke-width="1.2"') +
    rect(cx0 + cw0 - 70, cy0 + 12, 52, ch0 - 18, 'url(#fv-door)', ' stroke="#6d7784" stroke-width="1.2"') +
    rect(cx0 + 66, cy0 + 12, 5, ch0 - 18, '#2b3138', ' stroke="none"') + rect(cx0 + cw0 - 71, cy0 + 12, 5, ch0 - 18, '#2b3138', ' stroke="none"') +   // fényfüggöny-lécek
    '<path d="M' + (cx0 + 72) + ' ' + (cy0 + 40) + ' L' + (cx0 + cw0 - 72) + ' ' + (cy0 + 40) + ' M' + (cx0 + 72) + ' ' + (cy0 + 80) + ' L' + (cx0 + cw0 - 72) + ' ' + (cy0 + 80) + ' M' + (cx0 + 72) + ' ' + (cy0 + 120) + ' L' + (cx0 + cw0 - 72) + ' ' + (cy0 + 120) + '" stroke="#e5484d" stroke-width="1" stroke-dasharray="3 3" opacity=".75"' + NS + '/>';

  /* ---------- 7. Emeleti ajtók és hívógombok (a folyosó felől nézve) ---------- */
  function landing(floorY, open) {
    var top = floorY - 150, s = rect(12, top - 4, 76, 154, '#8f9aa6') + rect(16, top, 68, 150, open ? 'url(#fv-cab)' : '#cfd5dc', ' stroke="#5d6672" stroke-width="1"');
    if (open) s += rect(16, top, 14, 150, 'url(#fv-door)', ' stroke="#6d7784" stroke-width="1"') + rect(70, top, 14, 150, 'url(#fv-door)', ' stroke="#6d7784" stroke-width="1"') + line(30, top + 104, 70, top + 104, '#8a7448', 2);
    else s += rect(16, top, 34, 150, 'url(#fv-door)', ' stroke="#6d7784" stroke-width="1"') + rect(50, top, 34, 150, 'url(#fv-door)', ' stroke="#6d7784" stroke-width="1"');
    s += rect(28, top - 22, 44, 14, '#14202c', ' stroke="#5d6672" stroke-width=".8"') + '<text x="50" y="' + (top - 11) + '" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="800" fill="#ff9f43"' + NS + '>▼ 0</text>' +
      rect(90, top + 60, 10, 26, '#d9dee5', ' stroke="#8a95a3" stroke-width=".8"') + circ(95, top + 67, 3, '#e5e9ee', ' stroke="#5d6672" stroke-width=".7"') + circ(95, top + 79, 3, open ? '#ffd166' : '#e5e9ee', ' stroke="#5d6672" stroke-width=".7"');
    return s;
  }
  var ldoor = landing(FLOOR_UP, false) + landing(FLOOR, true);

  /* ---------- 8. Ellensúly ---------- */
  var cwSvg = rect(CW[0], CW[1], CW[2], CW[3], 'url(#fv-cw)', ' stroke="#2f3338" stroke-width="1.4"') +
    rect(CW[0], CW[1], CW[2], 8, '#4a4f56') + rect(CW[0], CW[1] + CW[3] - 8, CW[2], 8, '#4a4f56');
  for (var ci = 1; ci < 9; ci++) cwSvg += line(CW[0] + 6, CW[1] + 8 + ci * 13, CW[0] + CW[2] - 6, CW[1] + 8 + ci * 13, '#3b3f45', 1, NS);
  cwSvg += rect(CW[0] - 6, CW[1] + 4, 6, 12, '#2b3138') + rect(CW[0] + CW[2], CW[1] + 4, 6, 12, '#2b3138') + rect(CW[0] - 6, CW[1] + CW[3] - 16, 6, 12, '#2b3138') + rect(CW[0] + CW[2], CW[1] + CW[3] - 16, 6, 12, '#2b3138');

  /* ---------- 9. Vezetősínek (T-profil) ---------- */
  function rail(x, w) {
    var s = rect(x, 184, w, PIT - 184, 'url(#fv-steel)', ' stroke="#4a525c" stroke-width="1"');
    for (var y = 230; y < PIT; y += 120) s += rect(x - 4, y, w + 8, 4, '#4a525c', ' stroke="none"') + line(x - 10, y + 2, x - 4, y + 2, '#4a525c', 3, NS);   // konzolok a falhoz
    return s;
  }
  var rails = rail(172, 6) + rail(422, 6) + rail(492, 5) + rail(593, 5);

  /* ---------- 10. Sebességkorlátozó + kötele + feszítőgörgő ---------- */
  var GX = 135;
  var gov = circ(GX, 120, 16, 'url(#fv-sheave)', ' stroke="#4a525c" stroke-width="1.2"') + circ(GX, 120, 4, '#2b3138') +
    line(GX - 9, 113, GX + 9, 127, '#c0392b', 3) + circ(GX - 9, 113, 3, '#c0392b', ' stroke="none"') + circ(GX + 9, 127, 3, '#c0392b', ' stroke="none"') +   // röpsúlyok
    rect(GX - 20, 138, 40, 32, '#d0d6dd') + rect(GX - 4, 166, 8, 4, '#2b3138', ' stroke="none"') +
    line(GX - 16, 120, GX - 16, 655, '#3a3f46', 1.6) + line(GX + 16, 120, GX + 16, 655, '#3a3f46', 1.6) +
    line(GX - 16, 300, GX - 16, 500, 'transparent', 12) +
    circ(GX, 655, 16, 'url(#fv-sheave)', ' stroke="#4a525c" stroke-width="1.2"') + circ(GX, 655, 4, '#2b3138') + rect(GX + 14, 652, 18, 8, '#6d7784') +
    line(GX + 16, 584, 178, 588, '#c0392b', 3);   // a kötél befogása a fogókészülék karjához

  /* ---------- 11. Fogókészülék (két ékes fogó a fülke alján) ---------- */
  function gear(x) {
    return rect(x - 12, 582, 24, 26, '#e0a526', ' stroke="#7a5a10" stroke-width="1.2"') +
      '<path d="M' + (x - 8) + ' 586 L' + (x - 3) + ' 586 L' + (x - 3) + ' 604 L' + (x - 6) + ' 604 Z M' + (x + 8) + ' 586 L' + (x + 3) + ' 586 L' + (x + 3) + ' 604 L' + (x + 6) + ' 604 Z" fill="#6d4c09"/>';
  }
  var safety = gear(175) + gear(425) + line(187, 600, 413, 600, '#7a5a10', 2.4) + circ(178, 588, 3, '#7a5a10', ' stroke="none"');

  /* ---------- 12. Ütközők (olajos a fülke alatt, rugós az ellensúly alatt) ---------- */
  var buf = rect(286, 640, 28, 30, 'url(#fv-oil)', ' stroke="#6d1a12" stroke-width="1"') + rect(294, 616, 12, 24, 'url(#fv-steel)') + rect(288, 610, 24, 6, '#2b3138') +
    rect(526, 666, 38, 4, '#4a525c');
  var spr = 'M532 666';
  for (var si = 0; si < 9; si++) spr += ' L' + (si % 2 ? 532 : 558) + ' ' + (662 - si * 4);
  buf += '<path d="' + spr + '" fill="none" stroke="#c0392b" stroke-width="2.4"/>' + rect(528, 626, 34, 4, '#2b3138') +
    '<path d="M528 626 L562 670" stroke="transparent" stroke-width="30"/>';

  /* ---------- 13. Vezérlés: szekrény a gépházban + fülkekezelő tabló + kábel ---------- */
  var ctrl = rect(580, 74, 74, 96, '#5d6b7a', ' stroke="#2f3a45" stroke-width="1.2"') + rect(586, 80, 62, 84, '#6f7f90', ' stroke="#3e4a56" stroke-width="1"') +
    rect(594, 88, 30, 12, '#14202c') + '<text x="609" y="97.5" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="800" fill="#5fe3a1"' + NS + '>OK</text>' +
    circ(636, 94, 3, '#2f9e6a', ' stroke="none"') + rect(594, 108, 46, 4, '#3e4a56', ' stroke="none"') + rect(594, 116, 46, 4, '#3e4a56', ' stroke="none"') + rect(594, 124, 46, 4, '#3e4a56', ' stroke="none"') +
    circ(640, 150, 5, '#e5484d', ' stroke="#7a1d22" stroke-width="1"') +
    // függőkábel a fülkéhez
    '<path d="M640 170 L640 300 C640 380 470 470 416 480" fill="none" stroke="#1e252c" stroke-width="3"/>' +
    '<path d="M640 170 L640 300 C640 380 470 470 416 480" fill="none" stroke="transparent" stroke-width="12"/>' +
    // fülkekezelő tabló a fülkében
    rect(cx0 + cw0 - 16, cy0 + 40, 10, 54, '#c3cad3', ' stroke="#6d7784" stroke-width=".8"') +
    circ(cx0 + cw0 - 11, cy0 + 50, 2.6, '#fff', ' stroke="#5d6672" stroke-width=".6"') + circ(cx0 + cw0 - 11, cy0 + 60, 2.6, '#ffd166', ' stroke="#5d6672" stroke-width=".6"') +
    circ(cx0 + cw0 - 11, cy0 + 70, 2.6, '#fff', ' stroke="#5d6672" stroke-width=".6"') + circ(cx0 + cw0 - 11, cy0 + 84, 3, '#e5484d', ' stroke="#7a1d22" stroke-width=".6"');

  /* ---------- Feliratok ---------- */
  var overlay = otx(SH[0] + 74, 64, 'hajtógép', 'start', 10.5) +
    otx(CW[0] + CW[2] / 2, CW[1] + CW[3] + 18, 'ellensúly', 'middle', 10.5) +
    otx(300, 470, 'fülke', 'middle', 12) +
    otx(GX + 22, 640, 'feszítőgörgő', 'start', 10) +
    otx(282, 660, 'olajos', 'end', 10) + otx(522, 660, 'rugós', 'end', 10);

  STUDIE.addModel({
    id: 'felvono',
    title: 'Felvonó (lift)',
    icon: '🛗',
    color: '#5b6b80',
    category: 'Közlekedés',
    keywords: 'felvonó lift személyfelvonó vonóköteles kötélvontatású gépház gépház nélküli hajtógép motor hajtómű nélküli állandó mágneses szinkronmotor frekvenciaváltó fék fékpofa hajtótárcsa vonótárcsa terelőtárcsa acélsodrony kötél heveder fülke fülkeváz ellensúly vezetősín T-sín vezetőpapucs fogókészülék sebességkorlátozó ütköző olajos ütköző rugós ütköző fülkeajtó emeleti ajtó ajtómozgató fényfüggöny ajtózár hívógomb vezérlés gyűjtő vezérlés Otis Euler–Eytelwein kötélsúrlódás',
    summary: 'A fülkét acélkötelek tartják, amelyek a gépház hajtótárcsáján át egy ellensúlyhoz futnak. A motor a súrlódással „húzza” a köteleket, az ellensúly miatt csak a különbséget kell mozgatnia – és ha bármi elromlik, fék, fogókészülék és ütközők állítják meg a fülkét.',
    scale: 'egy szint kb. 3 m, a fülke kb. 2,2 m magas; 8 személyes lift: 630 kg teherbírás',
    viewBox: '0 0 820 700',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A mai liftek többsége **vonóköteles**: a **fülke** és az **ellensúly** a **kötelek** két végén lóg, a kötelek pedig a gépházban egy hornyos **hajtótárcsán** futnak át. A motor a tárcsát forgatja, a kötelet a hornyokban ébredő **súrlódás** viszi magával – nincs feltekerő dob.\n\nAz **ellensúly** nagyjából a fülke tömegével és a megengedett teher felével egyenlő, ezért a motornak csak a kettő **különbségét** kell emelnie: a lift így sokkal kevesebb energiát fogyaszt. A fülkét és az ellensúlyt **vezetősínek** tartják a helyükön.\n\nA biztonságról több, egymástól független rendszer gondoskodik: a **fék** rugóval zár, ha nincs áram; ha a fülke túl gyorsan menne lefelé, a **sebességkorlátozó** működteti a **fogókészüléket**, amely a sínbe kapaszkodva megállítja; legalul **ütközők** fogják fel. Az **ajtózárak** miatt pedig a lift csak csukott ajtókkal indulhat el.',
    parts: [
      {
        id: 'hajtogep', z: 2, name: 'Hajtógép (motor)', svg: machine, explode: [0, -26], badge: [372, 152], en: 'traction machine (gearless PMSM)',
        terms: ['e-mobilitas/pmsm', 'e-mobilitas/inverter', 'mechanika/nyomatek', 'e-mobilitas/rekuperacio'],
        what: 'A lift „izma”: ez forgatja a hajtótárcsát. A modern liftekben **hajtómű nélküli**, lapos, lassan forgó **villanymotor** van, a hajtótárcsa közvetlenül a tengelyén ül. Régebbi liftekben gyors motor és **csigahajtómű** (fogaskerék-áttétel) forgatta a tárcsát – ezek hangosabbak és több energiát fogyasztanak.',
        madeOf: 'Öntöttvas vagy acél ház, benne réztekercses **állórész** és **állandó mágneses forgórész** (neodímium mágnesekkel). A gép rezgéscsillapító gumibetéteken álló acél alapkereten ül, hogy a zaja ne terjedjen át az épületre.',
        how: 'Az állórész lemezeit kivágják és összepréselik, beletekercselik a rézhuzalt; a forgórészre ragasztják a mágneseket. A gépet gyárban próbapadon mérik, majd a helyszínen az aknára vagy a gépház födémére szerelik.',
        uni: 'A motort **frekvenciaváltó** (inverter) táplálja, amely a fordulatszámot és a nyomatékot szabályozza: a lift lágyan gyorsul (jellemzően kb. 0,5–1 m/s²) és pontosan áll meg a szint magasságában (kb. ±10 mm). Ha a könnyű fülke felfelé vagy a megrakott lefelé megy, a motor **generátorként** fékez; az energiát fékellenálláson hővé alakítják, vagy korszerű hajtásnál **visszatáplálják** a hálózatba.',
        fact: 'Egy hajtómű nélküli liftmotor percenként csak kb. 100–300 fordulatot tesz – az autómotorok töredékét –, de ehhez nagy nyomatékot ad.'
      },
      {
        id: 'fek', z: 3, name: 'Fék', svg: brake, explode: [0, -40], badge: [300, 66], en: 'machine brake (fail-safe, spring-applied)',
        what: 'A hajtógépen lévő **rugós fék** tartja a fülkét álló helyzetben. Különlegessége, hogy **rugó zárja és áram nyitja**: menet közben egy elektromágnes széthúzza a fékpofákat, de ha a lift megáll, vagy **elmegy az áram**, a rugók azonnal rászorítják a pofákat a fékdobra. Így áramszünetben a fülke nem tud elindulni.',
        madeOf: 'Acél fékpofák súrlódó betéttel, erős **nyomórugók**, elektromágnes (tekercs és vasmag). A biztonság kedvéért legalább **két, egymástól függetlenül** működő fékpofa (fékkör) van: ha az egyik nem fog, a másik is képes megtartani a fülkét.',
        how: 'A fékegységeket a motorházra csavarozzák, és a légrést (a nyitott pofák és a dob közti távolságot) pontosan beállítják. Átadáskor és a rendszeres vizsgálatokon kipróbálják, hogy a fék a megengedett teher felett is megtartja-e a fülkét.',
        uni: 'A fék **„fail-safe”**, azaz biztonságos irányba hibázó elv szerint működik: a működtető energia elvesztése a biztonságos állapotot (zárt fék) eredményezi. A modern szabványok a gépi féket a **nem szándékos fülkemozgás** (pl. nyitott ajtóval elinduló fülke) elleni védelemben is felhasználják, ehhez a két fékkör állapotát a vezérlés folyamatosan figyeli.',
        fact: 'Áramszünet után a beszorult utasokat úgy szabadítják ki, hogy a szerelő kézzel, lépésenként nyitja a féket, és az ellensúly és a fülke tömegkülönbsége lassan a legközelebbi szintre mozgatja a fülkét.'
      },
      {
        id: 'vonotarcsa', z: 4, name: 'Hajtótárcsa (vonótárcsa)', svg: sheave, explode: [-36, -20], badge: [334, 112], en: 'traction sheave',
        terms: ['mechanika/kotelsurlodas', 'mechanika/surlodas'],
        what: 'A motor tengelyén ülő, **hornyos kerék**. Minden kötél a saját hornyában fut át rajta. A tárcsa nem tekeri fel a kötelet, hanem **súrlódással** viszi magával: amerre forog, arra húzza a kötelet, így az egyik oldalon a fülke, a másikon az ellensúly emelkedik.',
        madeOf: 'Kopásálló **öntöttvas** vagy acél. A hornyok alakja (pl. aláfúrt U- vagy V-horony) határozza meg, mennyire szorul bele a kötél – azaz mekkora a súrlódás.',
        how: 'Öntik, majd esztergán pontos méretre munkálják a hornyokat. Ha a hornyok elkopnak, a kötél megcsúszhat, ezért a tárcsát vizsgálják, és szükség esetén cserélik.',
        uni: 'A kötél akkor nem csúszik meg, ha a két kötélág erőinek aránya kisebb, mint amit az **Euler–Eytelwein-összefüggés** megenged: `T₁ / T₂ ≤ e^(μ·α)`, ahol `μ` a horony alakjától függő egyenértékű súrlódási tényező, `α` az átfogási szög. Ezért kell az ellensúly: üres fülkénél ugyanis a fülke- és az ellensúlyág aránya nem lehet túl nagy. A tárcsa átmérője a kötélátmérő legalább kb. **40-szerese**, hogy a kötél ne fáradjon ki a sok hajlítástól.',
        fact: 'Ha a fülke vagy az ellensúly felül az ütközőre ül, a súrlódás elveszik, és a tárcsa a kötél alatt „megcsúszik” – ez is biztonsági elem: így a gép nem tudja a fülkét az akna tetejének húzni.'
      },
      {
        id: 'kotelek', z: 3, name: 'Acélkötelek (és terelőtárcsa)', svg: ropeSvg, explode: [0, 0], badge: [440, 128], en: 'steel wire suspension ropes, deflector sheave',
        terms: ['mechanika/biztonsagi-tenyezo', 'mechanika/faradas', 'mechanika/feszultseg'],
        what: 'A fülkét és az ellensúlyt **több, párhuzamos acélsodrony** tartja – általában 3–8 darab. Bármelyik kötél **egymagában is elbírná** a megrakott fülkét, mégis több van, hogy legyen tartalék. A **terelőtárcsa** a kötelet oldalra vezeti, hogy az ellensúly ne a fülke fölött lógjon.',
        madeOf: 'Vékony, nagy szilárdságú **acélhuzalokból** pászmákba, a pászmákból kötélbe sodorva, a közepén kenőanyaggal átitatott szál- vagy acélmaggal. Újabb liftekben acélszálas **lapos, bevonatos heveder** is lehet.',
        how: 'A huzalokat sodrógépek csavarják pászmává, majd kötéllé. A kötélvégeket **rugós kötélbefogók** rögzítik a fülkéhez és az ellensúlyhoz; a rugók kiegyenlítik a kötelek közötti kis erőkülönbségeket.',
        uni: 'A szabvány a tartókötelekre (három vagy több kötélnél) legalább **12-szeres biztonsági tényezőt** ír elő a szakítóerőhöz képest; a tényleges méretezés a hajlítási fáradást is figyelembe veszi (a tárcsákon átfutások száma, ellenhajlítások). A kötél élettartamát főleg a **hajlítási fáradás** és a horonyban fellépő felületi nyomás határozza meg, ezért a kötelet rendszeresen vizsgálják huzaltörésekre és átmérőcsökkenésre.',
        fact: 'A felhőkarcolók expressz liftjeinél a több száz méter hosszú acélkötél tömege már nagyobb gond, mint a fülkéé – ezért fejlesztettek könnyű szénszálas köteleket is.'
      },
      {
        id: 'fulke', z: 2, name: 'Fülke és fülkeváz', svg: cab, explode: [0, 0], badge: [232, 455], en: 'car and car frame (sling)',
        what: 'Az utasok „szobája”. A fülke maga egy viszonylag könnyű doboz, amely egy erős **acélvázban** (fülkeváz) ül: felül kereszttartó a kötelek befogásával, két oldalt függőleges tartók a **vezetőpapucsokkal**, alul a padló alatti tartó a fogókészülékkel. A padló alatt **mérlegelő érzékelő** méri a terhelést: túlterhelésnél a lift sípol és nem indul el.',
        madeOf: 'A váz hegesztett vagy csavarozott **acélszelvény**, a fülke falai festett vagy rozsdamentes acéllemez, üveg, laminált lap; a padló gumi, kő vagy műanyag burkolat. A fülkében lámpa, szellőző, kapaszkodó, tükör és **vészhívó** van.',
        how: 'A vázat az aknában szerelik össze a vezetősínek között, utána építik rá a fülke falait, tetejét és ajtaját. A fülke teteje járható: a szerelő innen dolgozik az aknában, ezért korláttal és vezérlő kapcsolóval is el van látva.',
        uni: 'A fülke alapterülete és a **névleges teherbírás** szabványosan összefügg (pl. 630 kg ≈ 8 személy, 1000 kg ≈ 13 személy, egy személy 75 kg-mal számolva); a túl nagy padlóterület túlterhelést tenne lehetővé. A fülke és a váz rezgéscsillapító elemeken kapcsolódik, hogy a sínek illesztéseinél keletkező rezgés ne jusson az utasokig.',
        fact: 'A liftfülke tükre nemcsak szépítés: kis fülkében tágasabbnak tűnik tőle a tér, és a kerekesszékkel tolatva beszálló ember is látja, mi van mögötte.'
      },
      {
        id: 'fulkeajto', z: 4, name: 'Fülkeajtó és ajtómozgató', svg: cdoor, explode: [0, 14], badge: [300, 434], en: 'car door and door operator',
        what: 'A fülkén lévő **tolóajtó**, amelyet a fülke tetején ülő kis motor, az **ajtómozgató** nyit és zár. Amikor a fülke beáll egy szintre, az ajtómozgató egy kapcsolóelemmel (ún. ajtókés) magával viszi az **emeleti ajtót** is, így a kettő együtt nyílik. Az ajtóél mentén **fényfüggöny** (infravörös fénysorompó) figyel: ha valaki belép a nyílásba, az ajtó azonnal visszanyílik.',
        madeOf: 'Festett vagy rozsdamentes **acéllemez** panelek, felül görgős függesztő sínen, alul vezetőhoronyban. Az ajtómozgató egy kis szabályozott villanymotor fogasszíjjal.',
        how: 'A paneleket a fülkére szerelik, beállítják, hogy egyenletesen fussanak, és beprogramozzák a mozgatót: gyorsan indul, a végén lelassít, hogy ne csapódjon.',
        uni: 'A záródó ajtó **mozgási energiáját** és a **záróerőt** a szabvány korlátozza (a záródást megakadályozó erő legfeljebb 150 N lehet), mert az ajtó beszoríthatja a beszállót. A fülkeajtó **elektromos biztonsági kapcsolója** a biztonsági lánc része: ha nincs csukva, a vezérlés nem indítja el a fülkét.',
        fact: 'A „becsukás” gomb sok liftben csak bizonyos üzemmódokban működik – az ajtó zárási idejét a vezérlés szabja meg.'
      },
      {
        id: 'emeletiajto', z: 2, name: 'Emeleti ajtók és hívógombok', svg: ldoor, explode: [-6, 0], badge: [50, 300], en: 'landing doors and call buttons',
        what: 'Minden szinten van egy ajtó az akna falában – ez választ el minket a nagy, sötét aknától. Csak akkor nyílhat ki, ha **éppen ott áll a fülke**, és ezt egy **mechanikus ajtózár** biztosítja: a fülkeajtó viszi magával. A falon lévő **hívógombbal** kérhetjük, hogy a lift jöjjön értünk; fölötte a **kijelző** mutatja, hol jár a fülke és merre megy.',
        madeOf: 'Acéllemez ajtólapok tűzálló kivitelben (az akna tűzszakaszt választ el), acél ajtókeret, zárszerkezet elektromos érintkezővel, nyomógombok és LED-kijelző.',
        how: 'Az ajtókereteket az aknafalhoz rögzítik, a vezetősínekhez és egymáshoz mérve pontosan függőlegesen beállítják. Minden emeleti ajtó zárját bekötik a biztonsági láncba.',
        uni: 'Az emeleti ajtó **reteszelése** kettős: mechanikusan zár, és egy elektromos kapcsoló csak akkor zárja a biztonsági láncot, ha a retesz legalább egy meghatározott mélységig bekapaszkodott. A szerelők az aknába vészkioldó kulccsal (háromszögkulcs) jutnak be; az ajtó a kulcs elengedése után magától visszazár.',
        fact: 'A korszerű vezérlés úgy dönt a hívások sorrendjéről, mint egy jó taxis: a fülke menetirányában lévő hívásokat sorban felveszi, és csak utána fordul.'
      },
      {
        id: 'ellensuly', z: 2, name: 'Ellensúly', svg: cwSvg, explode: [70, 0], badge: [545, 296], en: 'counterweight',
        terms: ['mechanika/munka-energia', 'mechanika/egyensuly'],
        what: 'A kötelek másik végén lógó **nehéz súlytömb**. Úgy választják meg, hogy a **fülke tömegével plusz a teherbírás kb. felével** egyezzen. Így a motornak sosem a teljes fülkét kell felemelnie, csak a különbséget: félig megrakott fülkénél a kettő épp egyensúlyban van. Ez **energiát takarít meg**, és a hajtótárcsán is kisebb az erőkülönbség, így a kötél nem csúszik meg.',
        madeOf: 'Acél keret, benne egymásra rakott **öntöttvas** vagy **betonnal töltött acél** súlylapok. A lapokat rögzítő pálca tartja, hogy ne ugorhassanak ki.',
        how: 'A keretet az ellensúly-sínek közé szerelik, a kötelek bekötése után a lapokat egyenként rakják bele a kiszámított tömegig; a pontos kiegyenlítést a motor áramának mérésével ellenőrzik.',
        uni: 'Kiegyenlítési tényező `q` mellett `m_ellensúly = m_fülke + q·Q`, ahol `Q` a teherbírás, `q ≈ 0,4–0,5`. A szükséges motornyomaték a két ág erőkülönbségével (és a gyorsítással) arányos: `M ≈ (|m_f + m_terh − m_e|·(g + a) + …)·D/2`. Magas épületekben a kötelek saját tömege is számít – ezt alul a fülkéhez és az ellensúlyhoz akasztott **kiegyenlítő lánc vagy kötél** egyensúlyozza ki.',
        fact: 'Egy átlagos lakóházi liftben az ellensúly kb. egy tonna – ezért nem szabad az ellensúly alatti részre lépni, ha az aknában dolgoznak.'
      },
      {
        id: 'vezetosinek', z: 1, name: 'Vezetősínek', svg: rails, explode: [0, 0], badge: [176, 250], en: 'guide rails (T-section)',
        what: 'Az akna teljes magasságában futó, függőleges **acélsínek** – két sín a fülkének, kettő az ellensúlynak. A fülke és az ellensúly **vezetőpapucsai** (csúszó- vagy görgős vezetők) ezeken futnak, így nem tudnak lengeni vagy egymásnak ütközni. A fülke sínjei a fogókészülék „kapaszkodói” is.',
        madeOf: 'Hengerelt, majd megmunkált **T-szelvényű acél**, kb. 5 m-es darabokban; a darabokat hevederlemezekkel csavarozzák össze, és konzolokkal rögzítik az aknafalhoz.',
        how: 'Szereléskor a sínt lézerrel vagy függőónnal milliméteres pontossággal függőlegesre állítják. Minél egyenesebb a sín, annál csendesebb és simább a menet.',
        uni: 'A síneket nemcsak a vezetésre, hanem a **fogókészülék megfogására** is méretezni kell: fogáskor a sínre ható erő a fülke és a teher tömegének többszöröse lehet, és a sínnek nem szabad **kihajlania** vagy maradandóan alakváltoznia. Az épület ülepedése és hőtágulása miatt a konzolok a sín hosszirányú elmozdulását engedik.',
        fact: 'Felhőkarcolókban a sínek beállítása a legnehezebb munkák egyike: a magas épület szélben és napsütésben centimétereket is elmozdul.'
      },
      {
        id: 'sebessegkorlato', z: 3, name: 'Sebességkorlátozó', svg: gov, explode: [-18, 0], badge: [112, 214], en: 'overspeed governor',
        what: 'A gépházban egy **külön kis kötélkorong**, amelyet egy **saját, zárt kötélhurok** forgat: a kötél az aknagödör **feszítőgörgőjéig** fut le, és egy ponton a fülke fogókészülékének karjához van fogva. Ha a fülke a megengedettnél gyorsabban halad, a korong **röpsúlyai** a forgás miatt kinyílnak, és **megfogják a kötelet**. A fülke tovább megy, a megfogott kötél viszont visszahúzza a kart – ez **kioldja a fogókészüléket**.',
        madeOf: 'Öntött kötélkorong röpsúlyokkal és rugókkal, kötélfogó pofa, vékony acélkötél és súllyal feszített görgő a gödörben. Egy elektromos kapcsoló már a fogás előtt lekapcsolja a motort.',
        how: 'Gyárilag beállítják a kioldási sebességre és leplombálják; a helyszínen a rendszeres vizsgálatkor kipróbálják.',
        uni: 'A kioldás a névleges sebesség legalább **115%-ánál** történik (a felső határ a sebességtől és a fogókészülék típusától függ). A röpsúlyok centrifugális ereje `m·ω²·r`, ami a rugóerővel tart egyensúlyt – a működés tisztán mechanikus, áram nélkül is megy.',
        fact: 'A sebességkorlátozó a fogás előtt egy kicsivel elektromosan is jelez: ilyenkor a motor áramot veszít, és behúz a fék – sokszor már ez is elég a megálláshoz.'
      },
      {
        id: 'fogokeszulek', z: 4, name: 'Fogókészülék', svg: safety, explode: [0, 34], badge: [212, 614], en: 'safety gear (progressive)',
        terms: ['mechanika/surlodas', 'mechanika/munka-energia'],
        what: 'A fülkeváz alján, mindkét sínnél ülő **ékes fogó**. Ha a sebességkorlátozó kioldja, az ékek felcsúsznak, és **beszorulnak a fülke és a sín közé**: a fülke megáll, akkor is, ha az összes kötél elszakadna. Ez **Elisha Otis** 1850-es évekbeli találmányának mai utóda – ez tette a liftet biztonságossá.',
        madeOf: 'Edzett acél vagy keményfém **fékékek**, rugós ház, összekötő rúd a két oldal között, hogy egyszerre fogjanak.',
        how: 'A fogót a fülkeváz alsó tartójára szerelik, és beállítják a rést a sín és az ékek között. Átadáskor **teherrel kipróbálják**: a fülkét szándékosan „elengedik”, és mérik a megállást.',
        uni: 'Kis sebességű liftekben (kb. 0,63 m/s-ig) **pillanatműködésű** fogó is lehet, nagyobb sebességnél **fokozatos fékezésű** (rugóval szabályozott szorítóerő) kell, hogy a lassulás elviselhető maradjon: terhelt fülkével az átlagos lassulás `0,2 g` és `1 g` között legyen. A felemésztett energia a `½·m·v² + m·g·s` mozgási és helyzeti energia, ami súrlódási hővé alakul a sín felületén.',
        fact: 'Az első biztonsági liftfogó egy egyszerű rugós szerkezet volt: ha a kötél elernyedt, a rugó a sín fogaiba akasztotta a reteszeket.'
      },
      {
        id: 'utkozok', z: 3, name: 'Ütközők', svg: buf, explode: [0, 18], badge: [300, 655], en: 'buffers (oil and spring)',
        what: 'Az aknagödör alján álló **rugós vagy olajos csillapítók**, a fülke és az ellensúly alatt. Ha a fülke valamiért túlfutna a legalsó szinten, ezek **fogják fel puhán**. Az ellensúly ütközője arra az esetre kell, ha a fülke felül futna túl – ilyenkor ugyanis az ellensúly ér le a gödör aljára.',
        madeOf: 'Lassú liftekben **acélrugó** vagy **poliuretán** tömb; gyorsabb liftekben **olajos (hidraulikus) ütköző**: egy dugattyú szűk nyílásokon nyomja át az olajat, ami elnyeli az energiát.',
        how: 'A gödör betonjára csavarozzák, pontosan a fülkeváz és az ellensúly ütközőfelülete alá. Az olajos ütközőt átadás előtt feltöltik és a szintjét rendszeresen ellenőrzik.',
        uni: 'A rugós ütköző **energiatároló** (visszarugózik), az olajos **energiaelnyelő**. A szükséges löket a fékút a megengedett 1 g átlagos lassulással: `s ≥ v² / (2g) ≈ 0,051·v²`, ahol a szabvány a névleges sebesség 115%-ával számol: `s ≥ 0,067·v²` (méterben, `v` m/s-ban). 2 m/s-os liftnél ez kb. 27 cm.',
        fact: 'A filmekben látott „zuhanó lift” a valóságban szinte lehetetlen: a fék, a fogókészülék és az ütközők három külön védelmi vonal.'
      },
      {
        id: 'vezerles', z: 3, name: 'Vezérlés', svg: ctrl, explode: [30, -16], badge: [617, 140], en: 'controller (drive and dispatching)',
        terms: ['szabalyozas/vezerles-szabalyozas', 'szabalyozas/plc', 'msc-beagyazott/funkcionalis-biztonsag'],
        what: 'A lift „agya”: a gépházi **vezérlőszekrény** és a fülkében lévő **kezelőtabló**. Összegyűjti a hívásokat, eldönti a sorrendet, utasítja a motort és az ajtót, és állandóan figyeli a **biztonsági láncot**: egy sor sorba kötött kapcsolót (ajtózárak, sebességkorlátozó, vészleállító, ütközők, fékérzékelők). Ha bármelyik megszakad, a lift azonnal megáll. A fülkét egy **függőkábel** köti össze a vezérléssel.',
        madeOf: 'Mikroprocesszoros vezérlőpanel, **frekvenciaváltó**, mágneskapcsolók, biztonsági relék; az aknában helyzetérzékelők (mágneses vagy optikai szintkapcsolók, abszolút útmérő). A fülkében gombok, kijelző, **vészhívó** (a nap 24 órájában ügyeletre kapcsol), vészvilágítás.',
        how: 'A szekrényt a gépházba szerelik, bekötik a motort, a biztonsági lánc minden elemét és a függőkábelt; egy „betanuló menetben” a vezérlés végigmegy az aknán, és megjegyzi a szintek pontos helyét.',
        uni: 'A biztonsági funkciók egy része ma már programozható elektronikával valósul meg (pl. biztonsági PLC, kétcsatornás feldolgozás), amelyre szigorú **funkcionális biztonsági** követelmények vonatkoznak. Csoportvezérlésnél (több lift egy előtérben) **célhívásos** rendszerek is vannak: az utas már a folyosón megadja a célszintet, és a vezérlés az ugyanoda tartókat egy fülkébe osztja, csökkentve a várakozási és utazási időt.',
        fact: 'Az aknában a fülke helyét ma gyakran egy végigfutó kódolt szalag és egy leolvasó határozza meg – milliméter pontosan.'
      }
    ],
    uni: {
      text: 'A **vonóköteles** hajtás lényege a **kötélsúrlódás**: a hajtótárcsán átfutó kötél két ágában ébredő erők aránya legfeljebb `e^(μ·α)` lehet (Euler–Eytelwein). Az ellensúly `m_e = m_f + q·Q` (`q ≈ 0,4–0,5`) úgy választandó, hogy a megcsúszás mentes működés a terhelés teljes tartományában (üres fülke fent, teli fülke lent, fékezés, gyorsítás) teljesüljön.\n\nA hajtáshoz szükséges teljesítmény durván `P ≈ (1 − q)·Q·g·v / η` (teli fülke emelése); egy 630 kg-os, 1 m/s-os liftnél kb. 4–5 kW. A **mozgásprofil** (gyorsulás, rántás, `jerk` – jellemzően 0,5–1 m/s² és kb. 1 m/s³) a komfortot és a menetidőt állítja be.\n\nA biztonsági rendszer **többszörös, független** gátakból áll: biztonsági lánc (elektromos), rugós fék (fail-safe), sebességkorlátozó + fogókészülék (mechanikus), ütközők; a **nem szándékos fülkemozgás** elleni védelem és az ajtózárak reteszelése egészíti ki. Az Európai Unióban a felvonókat a felvonó-irányelv és az EN 81-es szabványcsalád (pl. EN 81-20, EN 81-50) szabályozza.',
      terms: ['mechanika/kotelsurlodas', 'mechanika/biztonsagi-tenyezo', 'mechanika/munka-energia', 'e-mobilitas/pmsm', 'e-mobilitas/rekuperacio', 'szabalyozas/vezerles-szabalyozas', 'msc-beagyazott/funkcionalis-biztonsag']
    },
    steps: [
      { icon: '🏗️', title: '1. Akna és gödör', text: 'Az épülettel együtt elkészül a vasbeton **akna**, alul a mélyebb **aknagödör**, felül a **gépház**. Az aknának pontosan függőlegesnek kell lennie.', parts: ['utkozok'] },
      { icon: '📏', title: '2. Vezetősínek', text: 'A szerelők lézerrel vagy függőónnal kijelölik a sínek helyét, majd alulról felfelé, darabonként felszerelik és beállítják a **vezetősíneket**.', parts: ['vezetosinek'] },
      { icon: '⚙️', title: '3. Hajtógép és fék', text: 'A gépházba (vagy gépház nélküli liftnél az akna tetejébe) daruval beemelik a **hajtógépet** a **hajtótárcsával** és a **fékkel**.', parts: ['hajtogep', 'fek', 'vonotarcsa'] },
      { icon: '🛗', title: '4. Fülkeváz és fogókészülék', text: 'A gödörben összeszerelik a **fülkevázat** a **fogókészülékkel** és a vezetőpapucsokkal, majd ráépítik a fülkét.', parts: ['fulke', 'fogokeszulek'] },
      { icon: '🧱', title: '5. Ellensúly és kötelek', text: 'Beállítják az **ellensúly** keretét, felhúzzák a **köteleket**, és a súlylapokkal beállítják a kiegyenlítést.', parts: ['ellensuly', 'kotelek'] },
      { icon: '🚪', title: '6. Ajtók', text: 'Felszerelik a **fülkeajtót** az ajtómozgatóval és minden szinten az **emeleti ajtót** a zárral.', parts: ['fulkeajto', 'emeletiajto'] },
      { icon: '🔌', title: '7. Vezérlés és biztonsági lánc', text: 'Bekötik a **vezérlést**, a **sebességkorlátozót** és a biztonsági lánc minden kapcsolóját, majd betanítják a szinteket.', parts: ['vezerles', 'sebessegkorlato'] },
      { icon: '✅', title: '8. Vizsgálat és karbantartás', text: 'Használatba vétel előtt szakértő vizsgálja: kipróbálják a **féket**, a **fogókészüléket** teherrel és az **ütközőket**. Ezután a liftet rendszeresen karbantartják és időszakosan újra vizsgálják.', parts: ['fek', 'fogokeszulek', 'utkozok'] }
    ],
    history: [
      { year: 'ókor', text: 'Kötéllel és csigával, emberi vagy állati erővel mozgatott emelőszerkezetek: a római Colosseumban a vadállatokat ilyen „liftek” emelték az aréna szintjére.' },
      { year: '1852–1854', text: '**Elisha Otis** megalkotja a biztonsági fogót, és 1854-ben New Yorkban, a Kristálypalota kiállításon látványosan bemutatja: a peronját tartó kötelet elvágatja, a peron mégsem zuhan le.' },
      { year: '1857', text: 'New Yorkban, az E. V. Haughwout áruházban üzembe áll az első, biztonsági fogóval ellátott **személyfelvonó** (gőzgéppel hajtva).' },
      { year: '1880', text: '**Werner von Siemens** Mannheimban bemutatja az első **villamos meghajtású** felvonót.' },
      { year: '1903', text: 'Megjelenik a **hajtómű nélküli vonóköteles** lift: lehetővé teszi a nagyon magas épületeket, mert a kötél hossza már nem függ a dob méretétől.' },
      { year: '1950-es évek', text: 'Elterjednek a **liftkezelő nélküli**, automata vezérlésű liftek nyomógombokkal és automata ajtókkal.' },
      { year: '1996', text: 'A finn Kone bemutatja az első elterjedt **gépház nélküli** felvonót: a lapos, állandó mágneses motor elfér az akna tetejében.' },
      { year: '2000-es évek', text: 'Megjelennek a **lapos, bevonatos acélhevederek** a kötelek helyett, a felhőkarcolókban pedig a kb. **20 m/s** (70 km/h fölötti) sebességű expressz liftek.' }
    ],
    quiz: [
      { q: 'Miért van a felvonóban ellensúly?', options: ['Hogy a fülke vészhelyzetben a saját súlyától lassabban essen le', 'Hogy a motornak csak a fülke és az ellensúly különbségét kelljen emelnie', 'Hogy a kötelek ne lengjenek ki oldalra, amikor a fülke nagyon gyorsan halad', 'Hogy az akna alja stabil legyen, és az épület ne billenjen meg'], answer: 1, explain: 'Az ellensúly a fülke tömegét és a teherbírás kb. felét egyenlíti ki, ezért a motor kisebb lehet, kevesebb energiát fogyaszt, és a hajtótárcsán a kötél sem csúszik meg.' },
      { q: 'Egy lift fülkéje 700 kg, teherbírása 630 kg. Mekkora az ellensúly tömege, ha a teherbírás 50%-ával számolnak (ellensúly = fülke + a teherbírás fele)?', options: ['315 kg', '700 kg', '1015 kg', '1330 kg'], answer: 2, explain: '700 kg + 0,5 · 630 kg = 700 + 315 = 1015 kg.' },
      { q: 'Egy vonóköteles liftnél mi viszi magával a kötelet, amikor a motor forog?', options: ['A dob, amelyre a kötél feltekeredik', 'A hornyos hajtótárcsán ébredő súrlódás', 'Egy hidraulikus henger, ami tolja a fülkét', 'A sínbe kapaszkodó fogaskerék a fülkén'], answer: 1, explain: 'A kötél a hajtótárcsa hornyaiban fut, és a súrlódás miatt követi a tárcsa forgását – fel nem tekeredik, ezért magas épületekben is használható.' },
      { q: 'Mi történik a lift rugós fékével, ha menet közben elmegy az áram?', options: ['Kioldva marad, a fülke lassan legurul a legalsó szintre', 'A rugók azonnal rászorítják a fékpofákat, a fülke megáll', 'A tartalék akkumulátor nyitva tartja, a lift befejezi az utat', 'A fék csak akkor zár, ha a fülke túllépte a sebességhatárt'], answer: 1, explain: 'A fék „rugó zárja, áram nyitja” elven működik: az áramszünet maga a biztonságos állapotot, a zárt féket hozza létre.' },
      { q: 'Mi indítja el a fogókészüléket, amely a sínbe kapaszkodva megállítja a fülkét?', options: ['A fülke padlója alatti mérlegelő érzékelő', 'A vezetőpapucsok kopását jelző érzékelő', 'A sebességkorlátozó, ha a fülke túl gyorsan halad', 'Az aknagödör ütközője, amikor a fülke hozzáér a tetejéhez'], answer: 2, explain: 'A sebességkorlátozó röpsúlyai túl nagy sebességnél megfogják a saját kötelüket, és ez a kötél húzza meg a fogókészülék karját.' },
      { q: 'A szabvány szerint a sebességkorlátozó legkorábban a névleges sebesség 115%-ánál oldhat ki. Egy 1,6 m/s névleges sebességű liftnél ez mekkora sebesség?', options: ['1,60 m/s', '1,84 m/s', '2,40 m/s', '3,20 m/s'], answer: 1, explain: '1,6 m/s · 1,15 = 1,84 m/s.' },
      { q: 'Miért nyílik vissza a liftajtó, ha a záródó ajtók közé nyúlunk?', options: ['Mert a gumiél érzi a hőt', 'Mert a fényfüggöny megszakad', 'Mert a fülke mérlege jelez', 'Mert a hívógomb újra bekapcsol'], answer: 1, explain: 'Az ajtó szélén infravörös fénysorompók sora (fényfüggöny) figyel; ha valami megszakítja a sugarakat, a vezérlés visszanyitja az ajtót.' },
      { q: 'Mit tartanak a vezetősínek?', options: ['A gépház födémét és a hajtógép súlyát', 'A fülkét és az ellensúlyt oldalirányban, a pályájukon', 'Az emeleti ajtók zárszerkezetét és a hívógombokat a falban', 'Az aknagödörben álló olajos ütközőket'], answer: 1, explain: 'A fülke és az ellensúly vezetőpapucsai a sínen futnak; a fülke sínjeibe kapaszkodik vészhelyzetben a fogókészülék is.' }
    ]
  });
})();
