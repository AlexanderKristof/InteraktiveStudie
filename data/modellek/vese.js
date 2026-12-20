/* Modell: az emberi vese és a kiválasztás – a jobb vese elölnézeti hosszmetszete (a test jobb oldala a rajz bal oldalán):
 * tok, kéreg, velőpiramisok, vesekelyhek, vesemedence, húgyvezeték, húgyhólyag, veseartéria és -véna (az aortával és az
 * alsó üres visszérrel), mellékvese; jobbra nagyított nefron (érgomolyag + Bowman-tok, proximális csatorna, Henle-kacs,
 * disztális és gyűjtőcsatorna). Vázlatos, nem méretarányos rajz. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  /* felirat a háttér színével körberajzolva: világos és sötét módban is olvasható */
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function lead(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#7f8db0" stroke-width="1"' + NS + '/><circle cx="' + x2 + '" cy="' + y2 + '" r="2" fill="#7f8db0"' + NS + '/>'; }
  /* cső (ér, csatorna): sötét kontúr, színes mag, világos csillanás */
  function tube(d, col, w, edge, shine) {
    return '<path d="' + d + '" fill="none" stroke="' + edge + '" stroke-width="' + f(w + 2.4) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + f(w) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + (shine || 'rgba(255,255,255,.45)') + '" stroke-width="' + f(Math.max(0.7, w * 0.28)) + '" stroke-linecap="round" stroke-linejoin="round" transform="translate(-' + f(w * 0.15) + ' -' + f(w * 0.15) + ')"' + NS + '/>';
  }
  /* kis nyíl (folyamatjelzés a nefronon) */
  function arrow(x1, y1, x2, y2, col) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + f(x2 - h * Math.cos(a - 0.5)) + ' ' + f(y2 - h * Math.sin(a - 0.5)) + ' L' + x2 + ' ' + y2 + ' L' + f(x2 - h * Math.cos(a + 0.5)) + ' ' + f(y2 - h * Math.sin(a + 0.5)) + '" fill="none" stroke="' + col + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  }

  /* ---------- Alakzatok ---------- */
  var KID = 'M252 84 C334 84 380 140 380 204 C380 232 356 242 354 264 C352 288 380 298 380 328 C378 396 330 444 252 444 C166 444 114 372 114 264 C114 152 168 84 252 84 Z';
  var CX = 244, CY = 264, RX = 100, RY = 140;      // a kéreg–velő határ (közelítő ellipszis)
  var AX = 314, AY = 264, ARX = 40, ARY = 62;      // a papillák csúcsai ezen az ellipszisen ülnek
  var ANG = [70, 100, 130, 160, 200, 230, 260, 290];
  function rad(d) { return d * Math.PI / 180; }
  function onE(cx, cy, rx, ry, d) { return [cx + rx * Math.cos(rad(d)), cy + ry * Math.sin(rad(d))]; }

  var defs = '<defs>' +
    '<radialGradient id="vs-cortex" cx="40%" cy="38%" r="70%"><stop offset="0" stop-color="#e7a08e"/><stop offset=".7" stop-color="#c86a5a"/><stop offset="1" stop-color="#9c4337"/></radialGradient>' +
    '<linearGradient id="vs-pyr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a3b38"/><stop offset="1" stop-color="#c0675d"/></linearGradient>' +
    '<radialGradient id="vs-fat" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#fff3c9"/><stop offset="1" stop-color="#ecd28a"/></radialGradient>' +
    '<linearGradient id="vs-pelvis" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf4e6"/><stop offset="1" stop-color="#e2cfae"/></linearGradient>' +
    '<radialGradient id="vs-blad" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fbe9dc"/><stop offset=".6" stop-color="#eec3aa"/><stop offset="1" stop-color="#c88f74"/></radialGradient>' +
    '<linearGradient id="vs-adr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6cf6a"/><stop offset="1" stop-color="#d79a2a"/></linearGradient>' +
    '<linearGradient id="vs-inset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8a08a" stop-opacity=".10"/><stop offset=".46" stop-color="#e8a08a" stop-opacity=".16"/><stop offset=".47" stop-color="#c8705a" stop-opacity=".24"/><stop offset="1" stop-color="#c8705a" stop-opacity=".34"/></linearGradient>' +
    '<radialGradient id="vs-glom" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f08080"/><stop offset="1" stop-color="#a9262f"/></radialGradient>' +
    '<clipPath id="vs-clipK"><path d="' + KID + '"/></clipPath>' +
    '</defs>';

  /* ---------- Háttér: cím, nagyító-keret, adatdoboz, mögöttes hajszálérháló ---------- */
  var backdrop = defs +
    txt(14, 24, 'Az emberi vese – hosszmetszet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'jobb vese elölről; jobbra egy nefron nagyítva', 'lbl-muted') +
    // a másik húgyvezeték halványan (a bal vese felől)
    '<path d="M230 452 C236 466 246 476 256 484" fill="none" stroke="#d9b38c" stroke-width="7" stroke-linecap="round" stroke-dasharray="5 4" opacity=".7"' + NS + '/>' +
    // nagyítás jelzése
    '<circle cx="152" cy="196" r="12" fill="none" stroke="#7f8db0" stroke-width="1.4" stroke-dasharray="3 2"' + NS + '/>' +
    '<path d="M163 190 L478 78 M163 203 L478 486" stroke="#7f8db0" stroke-width="1" stroke-dasharray="4 3" opacity=".7"' + NS + '/>' +
    '<rect x="478" y="56" width="372" height="430" rx="12" fill="url(#vs-inset)" stroke="#7f8db0" stroke-width="2"' + NS + '/>' +
    '<path d="M480 262 L848 262" stroke="#a46a5a" stroke-width="1" stroke-dasharray="5 4"' + NS + '/>' +
    // a nefront körülvevő hajszálérháló (peritubuláris kapillárisok, vasa recta) – halványan
    '<g opacity=".45"' + NS + '>' +
    '<path d="M500 170 C520 182 540 176 560 190 C580 204 596 196 610 214 C624 232 640 226 660 242 C672 252 690 246 700 236" fill="none" stroke="#c4505a" stroke-width="1.6"/>' +
    '<path d="M600 120 C620 110 640 126 660 118 C680 110 700 124 724 116" fill="none" stroke="#7a62b0" stroke-width="1.6"/>' +
    '<path d="M666 262 L666 438 C666 452 690 452 692 440 M726 262 L726 438 C726 456 702 460 698 446" fill="none" stroke="#c4505a" stroke-width="1.4"/>' +
    '<path d="M674 250 C664 238 652 248 646 236 M720 248 C734 236 744 250 756 238" fill="none" stroke="#7a62b0" stroke-width="1.4"/>' +
    '</g>' +
    txt(490, 78, 'Egy nefron – nagyítva', 'lbl', ' font-size="12"') +
    txt(488, 256, 'kéreg', 'lbl-muted', ' font-size="10.5"') + txt(488, 276, 'velő', 'lbl-muted', ' font-size="10.5"') +
    // adatdoboz
    '<g' + NS + '><rect x="10" y="452" width="200" height="98" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(20, 471, 'Egy nap alatt (felnőtt)', 'lbl', ' font-size="12"') +
    txt(20, 488, 'kb. 180 liter szűrlet keletkezik,', 'lbl-muted', ' font-size="11"') +
    txt(20, 503, 'ebből kb. 99% visszaszívódik;', 'lbl-muted', ' font-size="11"') +
    txt(20, 518, 'vizelet: kb. 1–2 liter', 'lbl-muted', ' font-size="11"') +
    txt(20, 533, 'nefron: vesénként kb. 1 millió', 'lbl-muted', ' font-size="11"') + '</g>';

  /* ---------- 2. Vesekéreg (a teljes vese alapja + a vesemedence körüli zsír) ---------- */
  var kereg = '<path d="' + KID + '" fill="url(#vs-cortex)" stroke="#7a2e26" stroke-width="1.4"/>' +
    '<ellipse cx="320" cy="266" rx="50" ry="78" fill="url(#vs-fat)" stroke="#c9a75a" stroke-width=".8" clip-path="url(#vs-clipK)"/>' +
    '<g clip-path="url(#vs-clipK)"' + NS + '>';
  for (var gi = 0; gi < 70; gi++) {      // a kéreg „szemcsézettsége”: apró érgomolyagok
    var ga = (gi * 137.5) % 360, gr = 0.86 + ((gi * 7) % 10) / 100;
    var gp = onE(CX, CY, RX * gr + 22, RY * gr + 28, ga);
    if (ga > 300 || ga < 60) continue;
    kereg += '<circle cx="' + f(gp[0]) + '" cy="' + f(gp[1]) + '" r="1.6" fill="#8e2f2a" opacity=".55"/>';
  }
  kereg += '<ellipse cx="200" cy="170" rx="34" ry="56" fill="rgba(255,255,255,.16)" transform="rotate(24 200 170)"/></g>';

  /* ---------- 3. Velőállomány: vesepiramisok ---------- */
  var piramis = '';
  ANG.forEach(function (d) {
    var b = onE(CX, CY, RX, RY, d), a = onE(AX, AY, ARX, ARY, d);
    var tx = -RX * Math.sin(rad(d)), ty = RY * Math.cos(rad(d)), tl = Math.sqrt(tx * tx + ty * ty); tx /= tl; ty /= tl;
    var hw = 25, ox = Math.cos(rad(d)) * 12, oy = Math.sin(rad(d)) * 12;
    var b1 = [b[0] + tx * hw, b[1] + ty * hw], b2 = [b[0] - tx * hw, b[1] - ty * hw];
    var p1 = [a[0] + tx * 7, a[1] + ty * 7], p2 = [a[0] - tx * 7, a[1] - ty * 7];
    piramis += '<path d="M' + f(b1[0]) + ' ' + f(b1[1]) + ' Q' + f(b[0] + ox) + ' ' + f(b[1] + oy) + ' ' + f(b2[0]) + ' ' + f(b2[1]) +
      ' L' + f(p2[0]) + ' ' + f(p2[1]) + ' Q' + f(a[0] - ox * 0.6) + ' ' + f(a[1] - oy * 0.6) + ' ' + f(p1[0]) + ' ' + f(p1[1]) + ' Z" fill="url(#vs-pyr)" stroke="#6e2420" stroke-width="1"/>';
    for (var k = -2; k <= 2; k++) {          // csíkozottság: a gyűjtőcsatornák kötegei
      var s = [b[0] + tx * hw * k * 0.36, b[1] + ty * hw * k * 0.36], e = [a[0] + tx * k * 1.6, a[1] + ty * k * 1.6];
      piramis += '<path d="M' + f(s[0]) + ' ' + f(s[1]) + ' L' + f(e[0]) + ' ' + f(e[1]) + '" stroke="rgba(255,220,200,.35)" stroke-width="1"' + NS + '/>';
    }
  });

  /* ---------- 8. Veseartéria (+ aorta) és 9. vesevéna (+ alsó üres visszér) ---------- */
  var RED = '#d23a43', RED_D = '#7e1820', BLUE = '#4f78c9', BLUE_D = '#22417e';
  var COLS = [85, 115, 145, 180, 215, 245, 275];
  function vesselTree(col, edge, w, off) {
    var s = '';
    COLS.forEach(function (d) {
      var dd = d + off, p = onE(CX, CY, RX - 4, RY - 4, dd), m = onE(AX, AY, ARX + 4, ARY + 6, dd);
      var a1 = onE(CX, CY, RX + 2, RY + 2, dd - 10), a2 = onE(CX, CY, RX + 2, RY + 2, dd + 10);
      s += tube('M326 ' + (250 + off) + ' L' + f(m[0]) + ' ' + f(m[1]) + ' L' + f(p[0]) + ' ' + f(p[1]), col, w, edge) +
        tube('M' + f(a1[0]) + ' ' + f(a1[1]) + ' Q' + f(p[0] + Math.cos(rad(dd)) * 6) + ' ' + f(p[1] + Math.sin(rad(dd)) * 6) + ' ' + f(a2[0]) + ' ' + f(a2[1]), col, w * 0.7, edge);
      var o = onE(CX, CY, RX + 13, RY + 16, dd);
      s += tube('M' + f(p[0]) + ' ' + f(p[1]) + ' L' + f(o[0]) + ' ' + f(o[1]), col, w * 0.45, edge);
    });
    return s;
  }
  var arteria = tube('M446 70 L446 430', RED, 20, RED_D) +
    '<path d="M440 70 L440 426" stroke="rgba(255,255,255,.25)" stroke-width="4"' + NS + '/>' +
    tube('M436 246 C410 244 380 238 354 238 L330 246', RED, 8, RED_D) +
    '<g clip-path="url(#vs-clipK)">' + vesselTree(RED, RED_D, 3.2, -4) + '</g>' +
    '<path d="M436 432 L456 432" stroke="none"/>';
  var vena = tube('M410 70 L410 430', BLUE, 22, BLUE_D) +
    tube('M398 268 C384 266 366 264 352 264 L330 262', BLUE, 10, BLUE_D) +
    '<g clip-path="url(#vs-clipK)">' + vesselTree(BLUE, BLUE_D, 2.2, 5) + '</g>';

  /* ---------- 4. Vesekelyhek ---------- */
  var kelyhek = '';
  var JOIN = { 70: [322, 222], 100: [322, 222], 130: [322, 222], 160: [314, 262], 200: [314, 262], 230: [322, 304], 260: [322, 304], 290: [322, 304] };
  ANG.forEach(function (d) {
    var a = onE(AX, AY, ARX - 2, ARY - 2, d), j = JOIN[d];
    kelyhek += tube('M' + f(a[0]) + ' ' + f(a[1]) + ' L' + j[0] + ' ' + j[1], '#f3e6cf', 7, '#b79a6b');
    var c = onE(AX, AY, ARX - 6, ARY - 8, d);
    kelyhek += '<circle cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="8.5" fill="#f6ead6" stroke="#b79a6b" stroke-width="1.2"/>';
  });
  kelyhek += tube('M322 222 L334 250 M322 304 L336 282 M314 262 L330 264', '#f3e6cf', 11, '#b79a6b');

  /* ---------- 5. Vesemedence ---------- */
  var medence = '<path d="M326 236 C342 232 354 244 358 260 C364 282 372 296 378 312 L366 318 C358 306 348 296 336 296 C324 296 318 284 320 268 C318 254 316 242 326 236 Z" fill="url(#vs-pelvis)" stroke="#a88b5c" stroke-width="1.4"/>' +
    '<path d="M330 246 C340 248 348 260 352 276" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2.2" stroke-linecap="round"' + NS + '/>';

  /* ---------- 6. Húgyvezeték ---------- */
  var hugyvezeto = tube('M372 314 C388 352 384 400 364 436 C352 458 338 472 326 482', '#ecd2a8', 7, '#a88152', 'rgba(255,255,255,.6)');

  /* ---------- 7. Húgyhólyag ---------- */
  var hugyholyag = '<path d="M244 500 C244 474 270 464 300 466 C334 468 358 478 358 502 C358 530 334 546 300 546 C266 546 244 528 244 500 Z" fill="url(#vs-blad)" stroke="#9a6650" stroke-width="1.4"/>' +
    '<path d="M300 546 L300 558" stroke="#9a6650" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M300 546 L300 558" stroke="#eec3aa" stroke-width="4.6" stroke-linecap="round"' + NS + '/>' +
    '<path d="M262 494 C268 482 282 476 296 476" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-linecap="round"' + NS + '/>' +
    '<path d="M262 516 C280 524 320 526 340 512" fill="none" stroke="rgba(154,102,80,.45)" stroke-width="1" stroke-dasharray="3 3"' + NS + '/>';

  /* ---------- 10. Mellékvese ---------- */
  var mellekvese = '<path d="M190 102 C206 70 244 52 282 56 C312 60 330 78 326 102 C306 94 278 90 252 90 C228 90 206 96 190 102 Z" fill="url(#vs-adr)" stroke="#9c6a12" stroke-width="1.3"/>' +
    '<path d="M214 92 C232 76 260 70 290 74 C306 76 314 84 314 92 C294 86 270 84 250 84 C236 84 224 88 214 92 Z" fill="#b86a2a" opacity=".75"/>' +
    '<path d="M214 78 C228 68 248 62 266 62" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2.4" stroke-linecap="round"' + NS + '/>';

  /* ---------- 1. Vesetok (a vese körüli fényes kötőszöveti hártya) ---------- */
  var tok = '<path d="' + KID + '" fill="none" stroke="#efe6dc" stroke-width="6" opacity=".95"/>' +
    '<path d="' + KID + '" fill="none" stroke="#9b8a7c" stroke-width="1" transform="translate(252 264) scale(1.018) translate(-252 -264)"' + NS + '/>' +
    '<path d="M150 140 C170 112 200 96 236 90" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"' + NS + '/>';

  /* ---------- 11–14. A nefron részei (nagyítás) ---------- */
  var glomerulus = tube('M480 140 L528 144', RED, 5, RED_D) + tube('M530 164 L480 182', '#a04c86', 4, '#5a2048') +
    '<circle cx="556" cy="152" r="33" fill="#f8efe8" stroke="#b8846c" stroke-width="5"/>' +
    '<circle cx="556" cy="152" r="33" fill="none" stroke="#e7c9b6" stroke-width="2"' + NS + '/>' +
    '<circle cx="556" cy="152" r="23" fill="url(#vs-glom)" stroke="#7e1820" stroke-width="1"/>';
  [[548, 142, 8], [562, 140, 7], [568, 154, 8], [556, 164, 8], [544, 156, 7], [556, 152, 5]].forEach(function (l) {
    glomerulus += '<circle cx="' + l[0] + '" cy="' + l[1] + '" r="' + l[2] + '" fill="none" stroke="rgba(255,210,210,.75)" stroke-width="1.6"' + NS + '/>';
  });
  var TUB = '#f2c46b', TUB_D = '#9a6a1c';
  var proximalis = tube('M584 168 C600 182 614 178 622 168 C634 154 650 166 646 182 C642 198 616 196 618 212 C620 228 650 230 660 216 C668 204 680 206 682 222 L682 246', TUB, 10, TUB_D, 'rgba(255,255,255,.6)');
  var henle = tube('M682 246 L682 440 C682 462 712 462 712 440 L712 262', '#f7e3b0', 5, '#9a7a3a') +
    tube('M712 330 L712 178', '#e9a24a', 8.5, '#8a5414');
  var gyujto = tube('M712 178 C712 120 640 100 590 118 C620 96 690 90 742 102 C780 112 770 142 800 142 L826 140', '#e9a24a', 8, '#8a5414') +
    tube('M828 70 L828 478', '#d7c3a0', 12, '#87704a', 'rgba(255,255,255,.55)') +
    tube('M848 190 C840 196 834 200 830 204 M848 320 C840 326 834 330 830 334', '#d7c3a0', 6, '#87704a');

  /* ---------- Feliratok és folyamatnyilak (a nefronon) ---------- */
  var BL = '#2f6fd0', OR = '#c96a12';
  var overlay =
    otx(104, 150, 'vesekéreg', 'end') + lead(106, 146, 132, 160) +
    otx(104, 292, 'vesepiramis', 'end') + lead(106, 288, 150, 286) +
    otx(104, 392, 'vesetok', 'end') + lead(106, 388, 136, 380) +
    otx(336, 54, 'mellékvese', 'start') +
    otx(372, 470, 'húgyvezeték', 'start') + otx(366, 532, 'húgyhólyag', 'start') +
    '<text x="410" y="380" transform="rotate(-90 410 380)" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#fff"' + NS + '>alsó üres visszér</text>' +
    '<text x="446" y="380" transform="rotate(-90 446 380)" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#fff"' + NS + '>aorta</text>' +
    // nefron: folyamatok
    arrow(538, 150, 552, 150, BL) +
    otx(490, 210, 'szűrés', 'start', 10.5) + otx(490, 224, '(vérplazma → szűrlet)', 'start', 10) +
    arrow(640, 196, 640, 214, BL) + arrow(626, 218, 610, 228, BL) +
    otx(490, 302, 'proximális csatorna: a glükóz,', 'start', 10) +
    otx(490, 316, 'az aminosavak, a víz és a só', 'start', 10) +
    otx(490, 330, 'nagy része visszaszívódik', 'start', 10) +
    arrow(678, 350, 662, 350, BL) + otx(658, 354, 'víz ki', 'end', 10) +
    arrow(716, 392, 734, 392, OR) + otx(738, 388, 'só ki,', 'start', 10) + otx(738, 401, 'víz nem', 'start', 10) +
    arrow(824, 240, 806, 240, BL) + otx(802, 226, 'ADH esetén', 'end', 10) + otx(802, 240, 'több víz', 'end', 10) + otx(802, 254, 'jut vissza', 'end', 10) +
    otx(820, 478, 'vizelet ↓', 'end', 10.5) +
    otx(752, 162, 'disztális csatorna', 'middle', 10) +
    otx(488, 430, 'kék nyíl: a vérbe vissza', 'start', 10) + otx(488, 444, 'narancs: a sejtközötti térbe', 'start', 10) +
    otx(488, 470, 'Henle-kacs', 'start', 10.5) + lead(546, 466, 680, 452);

  STUDIE.addModel({
    id: 'vese',
    title: 'Az emberi vese és a kiválasztás',
    icon: '🫘',
    color: '#b0493d',
    category: 'Biológia',
    keywords: 'vese kiválasztás vizelet vizeletképzés nefron érgomolyag glomerulus Bowman-tok szűrés szűrlet visszaszívás proximális csatorna Henle-kacs disztális csatorna gyűjtőcsatorna vesekéreg velőállomány vesepiramis vesekehely vesemedence húgyvezeték húgyhólyag húgycső veseartéria vesevéna mellékvese ADH antidiuretikus hormon aldoszteron renin vérnyomás dialízis művese vesekő veseátültetés GFR clearance ellenáramlás ozmolaritás homeosztázis kidney nephron urine dialysis Malpighi Bowman Henle Kolff',
    summary: 'A két bab alakú vese naponta kb. 180 liter folyadékot szűr ki a vérből, majd ennek kb. 99%-át visszaszívja. Ami marad – a fölösleges víz, só és a bomlástermékek, például a karbamid –, az a vizelet. Közben a vese a vér víz- és sótartalmát, kémhatását és a vérnyomást is szabályozza.',
    scale: 'egy felnőtt vese kb. 11–12 cm hosszú, 5–6 cm széles és kb. 130–160 g; egy nefron csatornarendszere kibontva néhány cm hosszú',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A sejtjeidben folyton keletkeznek **bomlástermékek** (pl. a fehérjékből **karbamid**), és a táplálékkal is több víz és só jut be, mint amennyi kell. Ezeket a **vesék** távolítják el a vérből – ez a **kiválasztás**.\n\nA vese munkája két lépés: először az **érgomolyagokban** a vér folyékony részéből rengeteg folyadék **kiszűrődik**, aztán a hosszú **vesecsatornákban** a hasznos anyagok – a glükóz, a só és a víz nagy része – **visszaszívódnak** a vérbe. A szűrés és visszaszívás egysége a **nefron**; minden vesében kb. egymillió van.\n\nA kész vizelet a **vesekelyhekbe** és a **vesemedencébe** gyűlik, a **húgyvezetéken** a **húgyhólyagba** csorog, onnan pedig a húgycsövön át ürül. ⚠ Ha nagyon kevés vagy furcsa színű (pl. véres) a vizeleted, vagy erősen fáj a derekad oldalt, szólj egy felnőttnek, és forduljatok orvoshoz.',
    parts: [
      {
        id: 'tok', z: 6, name: 'Vesetok', svg: tok, explode: [-30, 0], badge: [124, 226], en: 'renal capsule', latin: 'capsula fibrosa renis',
        what: 'Vékony, fényes, de erős **kötőszöveti hártya**, amely szorosan körülveszi a vesét. Védi a sérülésektől és a fertőzésektől, és megtartja a vese alakját. Kívül még egy **zsírpárna** is körülöleli a vesét, amely tompítja az ütéseket, és a helyén tartja.',
        madeOf: 'Sűrű, kollagénrostos **kötőszövetből**; kívül zsírtok és egy hártyás pólya (vesepólya) veszi körül.',
        how: 'A vese a hasüreg hátsó falán, a gerinc két oldalán, a hashártya **mögött** fekszik, kb. a legalsó hátsó bordák magasságában. A jobb vese kicsit lejjebb van, mert fölötte a **máj** foglal helyet.',
        uni: 'A capsula fibrosa körül a capsula adiposa (perirenalis zsír), majd a fascia renalis (Gerota-fascia) helyezkedik el; a vese retroperitonealis szerv. A tok feszülése (pl. heveny gyulladásban vagy vizeletpangásban) a derékfájdalom egyik forrása, mert a tok érzőidegekkel gazdagon ellátott, míg maga a vese-parenchyma alig fájdalomérzékeny.',
        fact: 'Ha nagyon lefogy valaki, a vese körüli zsír is megfogyhat, és a vese lejjebb süllyedhet („vándorvese”).'
      },
      {
        id: 'kereg', z: 1, name: 'Vesekéreg', svg: kereg, explode: [0, 0], badge: [176, 120], en: 'renal cortex', latin: 'cortex renis',
        terms: ['anatomia/nefron'],
        lesson: 'termeszet/emberi-test',
        what: 'A vese külső, kb. 1 cm vastag, vöröses-barnás, szemcsés rétege. Itt van a nefronok **érgomolyagjainak** és **kanyarulatos csatornáinak** nagy része – a pöttyök a rajzon az apró érgomolyagokat jelzik. A kéreg a piramisok közé is benyúlik (**vesehasábok**), ott futnak az erek.',
        madeOf: 'Nefronok érgomolyagjaiból, kanyarulatos csatornáiból és sűrű **hajszálérhálózatból**, köztük kevés kötőszövetből.',
        how: 'A nefronok a születés előtt alakulnak ki (kb. a 36. terhességi hétig); később már nem képződik új nefron, csak a meglévők nőnek meg. Ezért a vese sérüléseit a szervezet nem tudja új nefronokkal pótolni.',
        uni: 'A nefronok kb. 85%-a kortikális (rövid Henle-kaccsal), kb. 15%-a juxtamedulláris (hosszú, mélyen a velőbe nyúló kaccsal) – az utóbbiak a vizelet koncentrálásában kulcsfontosságúak. A kéreg kapja a renális véráramlás zömét; a véráramlást a vese autoreguláció (miogén válasz és tubuloglomeruláris visszacsatolás) nagyjából 80–180 Hgmm-es artériás középnyomás között állandó szinten tartja.',
        fact: 'A két vese együtt a testtömegnek csak kb. fél százaléka, mégis a szív által kipumpált vér kb. ötödét kapja – percenként kb. 1 liternél is többet.'
      },
      {
        id: 'piramis', z: 2, name: 'Velőállomány (vesepiramisok)', svg: piramis, explode: [-12, 0], badge: [212, 300], en: 'renal medulla, renal pyramids', latin: 'medulla renis, pyramides renales',
        terms: ['msc-elettan/ellenaramlasos-koncentralas'],
        what: 'A kéreg alatt sötétebb, csíkos, **kúp alakú** részek, a **vesepiramisok** sorakoznak – egy vesében kb. 8–18. Széles alapjuk a kéreg felé néz, csúcsuk (a **vesekehely** felé nyíló **papilla**) befelé. A csíkokat a párhuzamosan futó **Henle-kacsok** és **gyűjtőcsatornák** adják. A velő belseje felé haladva a szövetnedv egyre **sósabb** – ez segít a víz visszanyerésében.',
        madeOf: 'Egyenes vesecsatornákból (Henle-kacsok, gyűjtőcsatornák) és velük párhuzamos egyenes hajszálerekből; a sejtek között sós, karbamidban gazdag szövetnedv.',
        how: 'A papillák csúcsán apró nyílásokon csöpög ki a kész vizelet a vesekelyhekbe – percenként csak kb. 1 ml mindkét veséből együtt.',
        uni: 'A velő interstitiumának ozmolaritása a kéreg kb. 300 mosmol/l-éről a papilláig kb. 1200 mosmol/l-ig nő. A gradienst a Henle-kacs ellenáramlásos sokszorozója (a vastag felszálló szár aktív NaCl-kiválasztása, víz nélkül) és a karbamid-recirkuláció építi fel; a vasa recta ellenáramlásos cseréje (ellenáramlásos kicserélő) megakadályozza, hogy a vér elmossa a gradienst.',
        fact: 'A vese és a vesepiramis szó is a latin, illetve görög „ren” és „pyramis” szavakból ered – ezért hívják a vesével kapcsolatos dolgokat „renális”-nak.'
      },
      {
        id: 'kelyhek', z: 4, name: 'Vesekelyhek', svg: kelyhek, explode: [14, 0], badge: [284, 180], en: 'renal calyces (minor and major)', latin: 'calices renales minores et majores',
        what: 'Tölcsér alakú, vékony falú **csövecskék**, amelyek kehelyként ráborulnak a piramisok csúcsára (papillájára), és felfogják az ott kicsöpögő **kész vizeletet**. A kis kelyhek 2–3 **nagy kehellyé** egyesülnek, és ezek nyílnak a vesemedencébe.',
        madeOf: 'Belül **átmeneti hámmal** (amely nyúlik, ha telik), kívül **simaizommal** borított falból.',
        how: 'A kelyhek falának simaizma ritmikusan összehúzódik, így a vizeletet aktívan a vesemedence felé továbbítja – nem csak a gravitáció viszi.',
        uni: 'A calices minores száma általában 7–14; a nyomásfokozódás (pl. elzáródás miatti hydronephrosis) először a kelyhek kiöblösödésével jár, ami ultrahanggal jól látható. A peristaltica pacemakere a kis kelyhek falában lévő, a szív ingerképző rendszeréhez hasonló sejtcsoport.',
        fact: 'A vesekő gyakran a kelyhekben vagy a vesemedencében képződik, és csak akkor okoz igazán nagy fájdalmat (vesegörcs), ha elindul, és elakad a húgyvezetékben.'
      },
      {
        id: 'medence', z: 5, name: 'Vesemedence', svg: medence, explode: [26, 0], badge: [346, 286], en: 'renal pelvis', latin: 'pelvis renalis',
        what: 'A nagy vesekelyhek összefolyásából kialakuló, **tölcsér alakú üreg** a vese befelé néző oldalán, a **vesekapuban**. Ide gyűlik össze a vese minden vizelete, és innen indul lefelé a **húgyvezeték**. A vesemedence körül zsír tölti ki a helyet, és itt lépnek be és ki az erek is.',
        madeOf: 'Mint a kelyheké: átmeneti hám, alatta simaizom és kötőszövet.',
        how: 'A vesekapun (hilus) át lép be a vesébe a **veseartéria** és az idegek, és lép ki a **vesevéna**, a nyirokerek és a vesemedence–húgyvezeték.',
        uni: 'A pyelon és az ureter átmenete (pyeloureteralis junctio) az egyik fiziológiás szűkület, ahol kő megakadhat; veleszületett szűkülete gyermekkori hydronephrosis gyakori oka. A vesemedence a hilusban elölről hátrafelé a v. renalis, az a. renalis és a pelvis sorrendjében található (a rajzon egymás alatt ábrázolva).',
        fact: 'A vesemedencét és a húgyutakat orvosok röntgen-kontrasztanyaggal vagy CT-vel tudják láthatóvá tenni – így derül ki például, hol akadt el egy vesekő.'
      },
      {
        id: 'hugyvezeto', z: 5, name: 'Húgyvezeték', svg: hugyvezeto, explode: [26, 12], badge: [392, 410], en: 'ureter', latin: 'ureter',
        what: 'Kb. **25–30 cm** hosszú, ceruzányi vastagságú cső, amely a vesemedencéből a **húgyhólyagba** vezeti a vizeletet. Nem egyszerűen lefolyik benne a vizelet: a fal **simaizma** hullámszerűen (perisztaltikusan) összehúzódik, és apró adagokban „pumpálja” a vizeletet lefelé – ezért fekve vagy fejjel lefelé is működik.',
        madeOf: 'Belül átmeneti hám, a falában több réteg **simaizom**, kívül kötőszövet.',
        how: 'A húgyvezeték ferdén fúródik be a hólyag falába. Ahogy a hólyag megtelik, a fal összenyomja ezt a ferde szakaszt, és ez szelepként megakadályozza, hogy a vizelet visszafelé, a vese felé áramoljon.',
        uni: 'Az ureteren a perisztaltikus hullámok percenként kb. 1–5-ször futnak végig. Három fiziológiás szűkülete (pyeloureteralis átmenet, a vasa iliaca keresztezése, az intramuralis szakasz) a kövek tipikus elakadási helye. A vesicoureteralis reflux (a szelepműködés zavara) gyermekeknél ismétlődő vesemedence-gyulladáshoz vezethet.',
        fact: 'A vesegörcs fájdalma hullámokban jön, mert a húgyvezeték izma újra és újra megpróbálja továbbnyomni az elakadt követ.'
      },
      {
        id: 'hugyholyag', z: 2, name: 'Húgyhólyag', svg: hugyholyag, explode: [0, 14], badge: [266, 528], en: 'urinary bladder', latin: 'vesica urinaria',
        lesson: 'termeszet/emberi-test',
        what: 'Rugalmas falú, izmos **tároló zsák** a kismedencében. Mindkét húgyvezeték ide vezeti a vizeletet, így nem kell folyamatosan pisilni. Felnőttnél néhány deciliternyi (kb. 2–4 dl) vizeletnél jelentkezik az inger, hogy ki kellene menni. Ürítéskor a hólyagfal izma összehúzódik, a záróizmok elernyednek, és a vizelet a **húgycsövön** át távozik.',
        madeOf: 'Belül redőzött **átmeneti hám** (nyúláskor kisimul), a falban háromrétegű **simaizom**, a kivezetésnél belső és akaratlagos külső **záróizom**.',
        how: 'Kisbabáknál a hólyagürítés még reflex: ha megtelik, magától kiürül. Az akaratlagos szabályozást – hogy várni tudjunk – a gyerekek általában 2–4 éves koruk körül tanulják meg.',
        uni: 'A detrusor izmot paraszimpatikus (kolinerg, M3-receptor) idegek húzzák össze; a szimpatikus rendszer a tárolási fázist segíti (β3-relaxáció, α1 a belső záróizmon). A vizeletürítést a híd vizeletürítési központja (pontine micturition centre) hangolja össze; a külső záróizmot a n. pudendus akaratlagosan zárja.',
        fact: 'A rajzon a hólyag közelebb van a veséhez, mint a valóságban: a vesék a derék magasságában, a hólyag pedig mélyen, a szeméremcsont mögött fekszik.'
      },
      {
        id: 'arteria', z: 3, name: 'Veseartéria (és aorta)', svg: arteria, explode: [0, -16], badge: [400, 226], en: 'renal artery (and abdominal aorta)', latin: 'arteria renalis, aorta abdominalis',
        link: 'sziv',
        terms: ['anatomia/vernyomas', 'msc-elettan/gfr-clearance'],
        what: 'A hasi **főverőérből** (aortából) közvetlenül ágazik le, ezért nagy nyomással érkezik benne a vér a vesébe. A vesében egyre kisebb ágakra oszlik: a piramisok között futnak, a kéreg–velő határon íveket alkotnak, és végül minden nefron **érgomolyagjába** jut egy-egy apró ág. A rajzon látszik, hogy a jobb veseartéria az alsó üres visszér **mögött** halad el.',
        madeOf: 'Izmos falú artériából: belül endothel, középen vastag **simaizomréteg**, kívül kötőszövet.',
        how: 'A vesébe percenként kb. 1–1,2 liter vér áramlik – ez nagyjából a szív perctérfogatának ötöde. Ennyi vérre nem az oxigén miatt van szükség, hanem hogy sok vért lehessen megszűrni.',
        uni: 'A glomeruláris filtrációs ráta (GFR, egészséges felnőttnél kb. 120 ml/perc) a filtrációs nyomás és a szűrőfelület szorzatán múlik: `GFR = Kf · (P_GC − P_BS − π_GC)`. A vese saját vérnyomásérzékelő sejtjei (az afferens arteriola juxtaglomeruláris sejtjei) csökkent perfúzióra **renint** választanak el, ami a renin–angiotenzin–aldoszteron rendszeren át emeli a vérnyomást – ezért a veseartéria szűkülete magas vérnyomást okozhat.',
        fact: 'A vese naponta több mint 1700 liter vért kap – vagyis a teljes vérmennyiség naponta kb. 300-szor halad át rajta.'
      },
      {
        id: 'vena', z: 4, name: 'Vesevéna (és alsó üres visszér)', svg: vena, explode: [0, 16], badge: [392, 300], en: 'renal vein (and inferior vena cava)', latin: 'vena renalis, vena cava inferior',
        what: 'A vesében megtisztított vért gyűjti össze, és az **alsó üres visszérbe** vezeti, amely a szív jobb pitvarába viszi vissza. A vesevénában a vér már kevesebb karbamidot és felesleges sót tartalmaz, mint a veseartériában – a vese elvégezte a „szűrést”. A rajzon a kék szín a visszereket jelöli.',
        madeOf: 'Vékonyabb, kevésbé izmos falú visszérből; az ágai a vesében az artériák mellett futnak.',
        how: 'A vér útja: aorta → veseartéria → ágak → érgomolyag → a csatornák körüli hajszálerek → vesevéna-ágak → vesevéna → alsó üres visszér. A vér a vesében két hajszálérhálózaton halad át egymás után.',
        uni: 'A vese kettős kapillárishálózata (glomeruláris + peritubuláris) portális rendszer: a glomeruláris kapillárisokban a nyomás magas (kb. 50–60 Hgmm), ami a filtrációt segíti, a peritubuláris kapillárisokban alacsony, az onkotikus nyomás pedig a szűrés után megnőtt – ez a reabszorpciónak kedvez (Starling-erők). A bal v. renalis hosszabb, és az aorta előtt halad el.',
        fact: 'A bal vesevéna hosszabb a jobbnál, ezért veseátültetéskor a sebészek gyakran a bal vesét választják a donortól.'
      },
      {
        id: 'mellekvese', z: 2, name: 'Mellékvese', svg: mellekvese, explode: [0, -12], badge: [320, 80], en: 'adrenal (suprarenal) gland', latin: 'glandula suprarenalis',
        terms: ['anatomia/mellekvese-stressz', 'anatomia/raas'],
        lesson: 'biologia/ideg-hormon-emesztes',
        what: 'A vese tetején ülő, sárgás, kis **hormontermelő mirigy** – nem a vizeletképzés része, csak a szomszédja. Külső része, a **kéreg**, többek közt az **aldoszteront** termeli, amely a vesét több só (és vele víz) visszatartására utasítja, és a **kortizolt** (stresszhormon). Belső része, a **velő**, az **adrenalint** termeli, amely veszélyhelyzetben felpörgeti a szervezetet.',
        madeOf: 'Kívül háromrétegű **mirigykéreg** (sárgás, zsírszerű anyagokban gazdag), belül sötétebb **velőállomány**, amely idegrendszeri eredetű sejtekből áll.',
        how: 'A mellékvesekéreg és a velő eltérő eredetű: a kéreg a hasüreg falának szövetéből, a velő az idegrendszert is adó idegléc sejtjeiből fejlődik ki – két mirigy egy tokban.',
        uni: 'A zona glomerulosa az aldoszteront (szabályozója főleg az angiotenzin II és a plazma K⁺-szintje), a zona fasciculata a kortizolt (ACTH-függő), a zona reticularis androgéneket termel. Az aldoszteron a disztális nefron fő sejtjeiben fokozza az ENaC-csatornák és a Na⁺/K⁺-ATPáz működését: Na⁺-visszaszívást és K⁺-kiválasztást okoz.',
        fact: 'Az adrenalint 1901-ben Takamine Jókicsi japán vegyész állította elő tisztán – ez volt az egyik első tisztán előállított hormon.'
      },
      {
        id: 'glomerulus', z: 8, name: 'Érgomolyag és Bowman-tok', svg: glomerulus, explode: [-14, -10], badge: [520, 116], en: 'glomerulus and Bowman’s capsule (renal corpuscle)', latin: 'glomerulus, capsula glomeruli (Bowman)',
        terms: ['anatomia/nefron', 'anatomia/vizeletkepzes', 'msc-elettan/gfr-clearance'],
        lesson: 'termeszet/emberi-test',
        what: 'Itt kezdődik a vizeletképzés. Az **érgomolyag** (glomerulus) egy hajszálér-gombolyag, amelyet kettős falú, pohár alakú **Bowman-tok** ölel körül. A gomolyagban nagy a vérnyomás, ezért a vér folyékony részéből víz, só, glükóz, karbamid és más **kis molekulák** préselődnek át a tokba – ez a **szűrés**. A vérsejtek és a nagy **fehérjék** viszont nem férnek át a szűrőn, a vérben maradnak. A kiszűrt folyadék a **szűrlet** (elővizelet).',
        madeOf: 'Lyukacsos falú **hajszálerekből**, egy alaphártyából és a tok belső lemezének különleges, „lábacskás” sejtjeiből (podociták) – ez a háromrétegű szűrő.',
        how: 'A gomolyagba a **vezető érből** (afferens) jut a vér, és a **elvezető éren** (efferens) hagyja el. Mivel az elvezető ér szűkebb, a gomolyagban megnő a nyomás – ezért szűrődik ki ilyen sok folyadék.',
        uni: 'A filtrációs barrier: fenesztrált endothel → glomeruláris bazálmembrán (negatív töltésű) → podociták réskapcsoló membránja (nefrin). Kb. 70 kDa felett és a negatív töltésű molekuláknál a szűrés erősen gátolt, ezért az albumin alig jut át. A filtrációs frakció `FF = GFR / RPF ≈ 120/600 ≈ 0,2`. A GFR klinikai becslése a szérum-kreatininből (pl. CKD-EPI egyenlet) vagy inulin-clearance-szel történik: `C = U·V̇ / P`.',
        fact: 'Az érgomolyagot Marcello Malpighi írta le a 17. században (ezért régen Malpighi-testecskének hívták), a tokot pedig William Bowman 1842-ben.'
      },
      {
        id: 'proximalis', z: 7, name: 'Proximális kanyarulatos csatorna', svg: proximalis, explode: [4, -12], badge: [652, 250], en: 'proximal convoluted tubule', latin: 'tubulus contortus proximalis',
        terms: ['anatomia/vizeletkepzes'],
        what: 'A Bowman-tokból induló, kígyózó csatorna – a nefron „nagy visszaszívó” szakasza. Itt jut vissza a vérbe a szűrletből szinte az **összes glükóz** és **aminosav**, valamint a víz és a só kb. **kétharmada**. A csatornát sűrű hajszálérháló veszi körül, így a visszaszívott anyagok gyorsan a vérbe kerülnek.',
        madeOf: 'Egyrétegű köbhámból, amelynek a csatorna felé néző oldalán sűrű **kefeszegély** (apró nyúlványok) növeli a felületet; a sejtek tele vannak energiát termelő **mitokondriumokkal**.',
        how: 'A visszaszívás jórészt energiát igényel: a sejtek pumpái kiszivattyúzzák a nátriumot, és ehhez kapcsolva veszik fel a glükózt és az aminosavakat; a víz a só után áramlik. Ha a vércukor nagyon magas (cukorbetegség), a pumpák nem győzik, és cukor kerül a vizeletbe.',
        uni: 'A glükózt az SGLT2 (és kisebb részben az SGLT1) kotranszporter szívja vissza a luminális oldalon, a bazolaterális oldalon GLUT2 adja le; a transzport maximuma (Tm) kb. 375 mg/perc, a vese glükózküszöbe kb. 180–200 mg/dl vércukorszint. Az SGLT2-gátló gyógyszerek ezt használják ki a cukorbetegség kezelésében. A proximális tubulus választja ki a szerves savakat és bázisokat (pl. sok gyógyszert), és itt szívódik vissza a HCO₃⁻ kb. 80%-a.',
        fact: 'A régi orvosok megkóstolták a vizeletet: a cukorbetegek vizelete édes volt. Innen ered a betegség latin neve, a diabetes mellitus („mézédes átfolyás”).'
      },
      {
        id: 'henle', z: 7, name: 'Henle-kacs', svg: henle, explode: [0, 16], badge: [697, 470], en: 'loop of Henle', latin: 'ansa nephroni (Henle)',
        terms: ['msc-elettan/ellenaramlasos-koncentralas', 'msc-elettan/ozmolaritas'],
        what: 'Hajtűszerű kanyar, amely a kéregből mélyen lenyúlik a **velőbe**, majd visszafordul. A **leszálló szára** átengedi a vizet, de a sót nem: mivel a velő szövetnedve sós, a víz kiáramlik belőle. A **felszálló szára** fordítva működik: a vizet nem engedi át, de a **sót kipumpálja** – ez teszi a velőt sóssá. A kettő együtt egy „sótöltő gép”, amely lehetővé teszi, hogy a vese **tömény** vizeletet tudjon készíteni, és vizet takarítson meg.',
        madeOf: 'A leszálló és a vékony felszálló szár nagyon lapos hámsejtekből, a vastag felszálló szár mitokondriumokban gazdag köbhámból áll.',
        how: 'A sivatagi állatok – pl. a kengurupatkány – különösen hosszú Henle-kacsokkal nagyon tömény vizeletet készítenek, így szinte inniuk sem kell.',
        uni: 'A vastag felszálló szár luminális NKCC2-kotranszportere (Na⁺–K⁺–2Cl⁻) a szűrt NaCl kb. 25%-át szívja vissza, víz nélkül – ezért ez a „hígító szegmens”. A kacs-diuretikumok (pl. furoszemid) ezt a transzportert gátolják, és erős vízhajtó hatásúak. Az ellenáramlásos sokszorozó elve: a két szár közötti kis (kb. 200 mosmol/l) horizontális különbség a folyadék áramlásával vertikálisan sokszorozódik, így a papilláig kb. 1200 mosmol/l alakul ki.',
        fact: 'A kacsot Friedrich Gustav Jakob Henle német anatómus írta le 1862-ben; hogy pontosan hogyan sűríti a vizeletet, azt csak az 1950-es években értették meg.'
      },
      {
        id: 'gyujto', z: 7, name: 'Disztális és gyűjtőcsatorna', svg: gyujto, explode: [14, 0], badge: [828, 300], en: 'distal convoluted tubule and collecting duct', latin: 'tubulus contortus distalis, ductus colligens',
        terms: ['anatomia/raas', 'anatomia/homeosztazis', 'msc-elettan/vese-sav-bazis'],
        lesson: 'biologia/ideg-hormon-emesztes',
        what: 'A felszálló szár a saját érgomolyagja mellé tér vissza, majd a **disztális kanyarulatos csatornában** folytatódik, amely több nefronnal együtt egy **gyűjtőcsatornába** torkollik. Itt történik a **finomhangolás** hormonok segítségével: az **ADH** (antidiuretikus hormon, az agyalapi mirigyből) hatására a gyűjtőcsatorna fala átjárhatóvá válik a víz számára, és a víz a sós velőbe, onnan a vérbe szívódik vissza – így kevesebb, de töményebb vizelet lesz. Ha sokat iszol, kevés az ADH, és sok, híg vizelet keletkezik.',
        madeOf: 'Köbhámból; a gyűjtőcsatornában kétféle sejt van: a **fő sejtek** (víz és nátrium) és a **köztes sejtek** (a vér kémhatásának szabályozása).',
        how: 'A gyűjtőcsatornák a piramisokon át a papillák csúcsáig futnak, és ott a vesekelyhekbe ürítik a már kész vizeletet. Ami innen kicsöpög, az már nem változik.',
        uni: 'Az ADH (vazopresszin) a fő sejtek V2-receptorán át cAMP-függő módon az **aquaporin-2** csatornákat a luminális membránba helyezi. Az aldoszteron az ENaC-on át Na⁺-visszaszívást és K⁺-szekréciót okoz. Az α-köztes sejtek H⁺-ATPázzal savat választanak ki, és HCO₃⁻-ot juttatnak a vérbe (sav–bázis egyensúly). A disztális tubulus kezdetén a macula densa érzékeli a NaCl-kínálatot, és tubuloglomeruláris visszacsatolással szabályozza saját glomerulusa GFR-jét.',
        fact: 'Az alkohol gátolja az ADH elválasztását – ezért kell alkoholfogyasztás után sokat pisilni, és ezért okoz kiszáradást.'
      }
    ],
    uni: {
      text: 'A vese a test belső környezetének (**homeosztázis**) fő szabályozója: a víz- és elektrolitháztartást, az ozmolaritást, a sav–bázis egyensúlyt, a vérnyomást (renin), a vörösvérsejt-képzést (eritropoetin) és a D-vitamin aktiválását is irányítja.\n\n**Vizeletképzés = filtráció − reabszorpció + szekréció.** A GFR kb. 120 ml/perc (180 l/nap), a vizelet kb. 1–2 l/nap, vagyis a szűrt víz több mint 99%-a visszaszívódik. Egy anyag **clearance**-e: `C = U·V̇ / P`; az inulin csak filtrálódik, ezért clearance-e = GFR; a PAH-é szinte teljesen kiválasztódik, ezért a renális plazmaáramlást (kb. 600 ml/perc) adja.\n\n**Szakaszok:** a proximális tubulus izoozmotikusan szívja vissza a szűrlet kb. kétharmadát (Na⁺-gradiens hajtja; SGLT2, NHE3); a Henle-kacs az ellenáramlásos sokszorozással felépíti a velő ozmotikus gradiensét (NKCC2); a disztális tubulus (NCC – a tiazidok célpontja) és a gyűjtőcsatorna (ENaC, aquaporin-2) végzi a hormonálisan szabályozott finomhangolást.\n\n**Szabályozás:** az ADH a vízvisszaszívást, a RAAS a Na⁺-visszatartást és a vérnyomást, a pitvari natriuretikus peptid (ANP) a nátriumürítést növeli. A vese autoregulációja (miogén válasz + tubuloglomeruláris visszacsatolás) a GFR-t széles vérnyomás-tartományban állandó szinten tartja. Krónikus vesebetegségben a GFR csökkenése szerint stádiumokat különítenek el; végstádiumban dialízis vagy veseátültetés szükséges.',
      terms: ['anatomia/nefron', 'anatomia/vizeletkepzes', 'anatomia/raas', 'msc-elettan/gfr-clearance', 'msc-elettan/ellenaramlasos-koncentralas', 'msc-elettan/vese-sav-bazis', 'msc-elettan/ozmolaritas']
    },
    steps: [
      { icon: '❤️', title: '1. Vér érkezik a vesébe', text: 'A szív a vért az **aortába** pumpálja, onnan a **veseartéria** viszi a vesébe – percenként kb. 1 litert. A vesében az ér egyre kisebb ágakra oszlik, egészen a nefronok **érgomolyagjáig**.', parts: ['arteria', 'kereg'] },
      { icon: '🧪', title: '2. Szűrés az érgomolyagban', when: 'percenként kb. 120 ml', text: 'Az **érgomolyagban** a nagy nyomás miatt a vér folyékony részéből víz, só, glükóz és karbamid szűrődik át a **Bowman-tokba**. A vérsejtek és a nagy fehérjék a vérben maradnak.', parts: ['glomerulus'] },
      { icon: '♻️', title: '3. Visszaszívás: a hasznos anyagok vissza', text: 'A **proximális csatornában** a glükóz, az aminosavak, valamint a víz és a só nagy része visszajut a csatornát körülvevő hajszálerekbe.', parts: ['proximalis'] },
      { icon: '🧂', title: '4. Sóslé a velőben', text: 'A **Henle-kacs** felszálló szára sót pumpál a **velőbe**, a leszálló szárból pedig víz áramlik ki. Így a velő mélye egyre sósabb lesz.', parts: ['henle', 'piramis'] },
      { icon: '🎚️', title: '5. Finomhangolás hormonokkal', text: 'A **disztális** és a **gyűjtőcsatornában** az ADH és az aldoszteron (a **mellékvese** hormonja) dönti el, mennyi víz és só jusson még vissza. Kevés ivás után tömény, sok ivás után híg vizelet keletkezik.', parts: ['gyujto', 'mellekvese'] },
      { icon: '💧', title: '6. A vizelet összegyűlik', text: 'A kész vizelet a papillákon át a **vesekelyhekbe**, majd a **vesemedencébe** csöpög. A megtisztított vér a **vesevénán** át távozik.', parts: ['kelyhek', 'medence', 'vena'] },
      { icon: '🚽', title: '7. Tárolás és ürítés', text: 'A **húgyvezeték** izma hullámszerű mozgással a **húgyhólyagba** nyomja a vizeletet. Amikor a hólyagban már néhány deciliter vizelet van, érezzük az ingert, és a húgycsövön át kiürítjük.', parts: ['hugyvezeto', 'hugyholyag'] }
    ],
    history: [
      { year: 'ókor', text: 'Az ókori orvosok – például a görög **Hippokratész** követői – már a vizelet színéből, szagából és üledékéből próbáltak következtetni a betegségekre.' },
      { year: '1666', text: 'Marcello **Malpighi** mikroszkóppal felfedezi a vesében az apró **érgomolyagokat**.' },
      { year: '1842', text: 'William **Bowman** angol orvos leírja az érgomolyag körüli tokot, és felveti, hogy ott szűrődik ki a vizelet.' },
      { year: '1862', text: 'Jakob **Henle** német anatómus leírja a nefron hajtű alakú kanyarulatát, a **Henle-kacsot**.' },
      { year: '1943–1945', text: 'Willem **Kolff** holland orvos a megszállt Hollandiában megépíti az első használható **művesét** (dializáló gépet); 1945-ben egy betegét már sikerrel kezeli vele.' },
      { year: '1954', text: 'Bostonban Joseph **Murray** csapata elvégzi az első tartósan sikeres **veseátültetést** egypetéjű ikrek között.' },
      { year: '1951', text: 'Bartholomew **Hargitay** és Werner **Kuhn** felveti az **ellenáramlásos sokszorozó** elvét: a Henle-kacs teszi lehetővé a tömény vizelet képzését.' },
      { year: 'napjaink', text: 'A dialízis világszerte sok százezer embert tart életben; a veseátültetés az egyik leggyakoribb szervátültetés, és a cukorbetegség kezelésére a vese glükóz-visszaszívását gátló gyógyszereket is használnak.' }
    ],
    quiz: [
      { q: 'Hol szűrődik ki a vérből a szűrlet (elővizelet)?', options: ['Az érgomolyagban', 'A húgyhólyag falában', 'A mellékvesében', 'A vesemedencében'], answer: 0, explain: 'Az érgomolyag hajszálereiből a nagy nyomás miatt víz és kis molekulák préselődnek át a Bowman-tokba.' },
      { q: 'Naponta kb. mennyi szűrlet keletkezik egy felnőtt két veséjében?', options: ['Kb. 180 liter', 'Kb. 1,5 liter', 'Kb. 18 liter', 'Kb. 1800 liter'], answer: 0, explain: 'Kb. 180 liter szűrlet keletkezik, de ennek kb. 99%-a visszaszívódik – így lesz belőle napi 1–2 liter vizelet.' },
      { q: 'Melyik anyag NEM jut át egészséges vesében a szűrőn, hanem a vérben marad?', options: ['A vörösvérsejt', 'A glükóz', 'A karbamid', 'A konyhasó (nátrium-klorid)'], answer: 0, explain: 'A vérsejtek és a nagy fehérjék túl nagyok a szűrőhöz. Ha vér vagy sok fehérje van a vizeletben, az betegségre utalhat.' },
      { q: 'Mit csinál az ADH (antidiuretikus hormon) a vesében?', options: ['Több vizet juttat vissza a vérbe', 'Több cukrot választ ki a vizeletbe', 'Gyorsítja a szívverést futás közben', 'Kitágítja a húgyhólyag falát'], answer: 0, explain: 'Az ADH hatására a gyűjtőcsatorna átjárható lesz a víz számára, így kevesebb, de töményebb vizelet keletkezik.' },
      { q: 'Mi vezeti a vizeletet a vesemedencéből a húgyhólyagba?', options: ['A húgyvezeték', 'A húgycső', 'A vesevéna', 'A Henle-kacs leszálló szára'], answer: 0, explain: 'A húgyvezeték izmos fala hullámszerű összehúzódásokkal „pumpálja” lefelé a vizeletet. A húgycső a hólyagból vezet kifelé.' },
      { q: 'A cukorbeteg ember vizeletében miért jelenhet meg cukor?', options: ['A csatornák nem tudják mind visszaszívni', 'A húgyhólyag fala cukrot termel belülről', 'A mellékvese a vizeletbe küldi', 'A Bowman-tok minden cukrot visszatart a vérben'], answer: 0, explain: 'Ha a vércukor nagyon magas, a proximális csatorna pumpái nem győzik visszaszívni az összes glükózt, és a maradék a vizeletbe kerül.' },
      { q: 'Mi a Henle-kacs legfontosabb szerepe?', options: ['A velő sóssá tétele a víz megtartásához', 'A vér megalvadásának segítése a vese ereiben', 'A vörösvérsejtek szűrése és lebontása', 'A vizelet tárolása az ürítésig'], answer: 0, explain: 'A felszálló szár sót pumpál a velőbe. A sós velő vizet „szív el” a csatornákból, így tömény vizelet készülhet.' },
      { q: 'Melyik hormont termeli a vese tetején ülő mellékvese?', options: ['Az adrenalint', 'Az inzulint', 'Az ADH-t', 'A tiroxint (pajzsmirigyhormont)'], answer: 0, explain: 'A mellékvese velője adrenalint, a kérge pl. aldoszteront és kortizolt termel. Az inzulint a hasnyálmirigy, az ADH-t az agyalapi mirigy, a tiroxint a pajzsmirigy adja.' }
    ]
  });
})();
