/* Modell: az emberi tüdő és a légzés – sematikus elölnézet: gége, légcső, főhörgők, a tüdőkbe „átlátszó” hörgőfa,
 * a két tüdő lebenyekkel, mellhártya, bordák, rekeszizom és a tüdőerek; jobbra lent nagyított léghólyagocska-fürt
 * a hajszálérhálózattal (gázcsere). A test jobb oldala a rajz BAL oldalán van (mintha szemben állnánk valakivel).
 * Vázlatos, nem pontos méretarányú rajz. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  /* felirat a háttér színével körberajzolva: világos és sötét módban is olvasható, a rajz fölött is */
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function lead(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#7f8db0" stroke-width="1"' + NS + '/><circle cx="' + x2 + '" cy="' + y2 + '" r="2" fill="#7f8db0"' + NS + '/>'; }
  /* cső (ér, hörgő): sötét kontúr, színes mag, világos csillanás */
  function tube(d, col, w, edge, shine) {
    return '<path d="' + d + '" fill="none" stroke="' + edge + '" stroke-width="' + f(w + 2.6) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + f(w) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + (shine || 'rgba(255,255,255,.5)') + '" stroke-width="' + f(Math.max(0.8, w * 0.28)) + '" stroke-linecap="round" stroke-linejoin="round" transform="translate(-' + f(w * 0.16) + ' -' + f(w * 0.16) + ')"' + NS + '/>';
  }

  /* ---------- Alakzatok ---------- */
  var LUNG_R = 'M338 148 C300 150 272 185 260 240 C248 295 238 380 236 462 C262 440 300 420 336 422 C366 424 392 438 404 450 C410 400 412 330 406 285 C402 230 384 160 338 148 Z';
  var LUNG_L = 'M522 148 C560 150 588 185 600 240 C612 295 622 380 624 462 C600 446 566 430 532 430 C505 432 488 442 478 452 C492 440 506 425 508 400 C510 372 492 352 466 342 C458 300 454 240 462 200 C470 168 495 150 522 148 Z';

  var defs = '<defs>' +
    '<radialGradient id="tu-lung" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#fbd3d6"/><stop offset=".55" stop-color="#ee9ea7"/><stop offset="1" stop-color="#c76273"/></radialGradient>' +
    '<radialGradient id="tu-lung2" cx="62%" cy="30%" r="80%"><stop offset="0" stop-color="#fbd3d6"/><stop offset=".55" stop-color="#ee9ea7"/><stop offset="1" stop-color="#c76273"/></radialGradient>' +
    '<linearGradient id="tu-trach" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c98f8a"/><stop offset=".35" stop-color="#f3d2c8"/><stop offset="1" stop-color="#b9786f"/></linearGradient>' +
    '<linearGradient id="tu-dia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d0675c"/><stop offset="1" stop-color="#8e3128"/></linearGradient>' +
    '<radialGradient id="tu-heart" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#e98585"/><stop offset="1" stop-color="#9c2a30"/></radialGradient>' +
    '<radialGradient id="tu-alv" cx="38%" cy="32%" r="72%"><stop offset="0" stop-color="#fff4f2"/><stop offset=".6" stop-color="#f7c4c4"/><stop offset="1" stop-color="#d98993"/></radialGradient>' +
    '<radialGradient id="tu-zoom" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fff9f6"/><stop offset="1" stop-color="#f3e2dc"/></radialGradient>' +
    '<clipPath id="tu-clipR"><path d="' + LUNG_R + '"/></clipPath>' +
    '<clipPath id="tu-clipL"><path d="' + LUNG_L + '"/></clipPath>' +
    '<clipPath id="tu-clipZ"><circle cx="765" cy="400" r="80"/></clipPath>' +
    '</defs>';

  /* ---------- Háttér: cím, törzs körvonala, szív, nagyító, adatdobozok ---------- */
  var backdrop = defs +
    txt(14, 24, 'Az emberi tüdő – elölnézet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'a test jobb oldala a rajz bal oldalán; a hörgőfa „átlátszik”', 'lbl-muted') +
    '<path d="M402 30 L458 30 L462 96 C560 104 650 124 670 176 L670 548 L190 548 L190 176 C210 124 300 104 398 96 Z" fill="rgba(222,170,140,.14)" stroke="rgba(170,120,100,.45)" stroke-width="1.2"' + NS + '/>' +
    // szív a két tüdő között (nem kattintható)
    '<path d="M432 362 C466 340 520 350 532 384 C544 420 508 452 470 456 C440 444 420 410 432 362 Z" fill="url(#tu-heart)" stroke="#6e1a1f" stroke-width="1.2" opacity=".9"' + NS + '/>' +
    '<path d="M448 376 C470 366 500 370 510 386" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3" stroke-linecap="round"' + NS + '/>' +
    // nagyító: léghólyagocskák
    '<path d="M592 352 L700 334 M600 372 L690 452" stroke="#7f8db0" stroke-width="1" stroke-dasharray="4 3"' + NS + '/>' +
    '<circle cx="765" cy="400" r="84" fill="url(#tu-zoom)" stroke="#7f8db0" stroke-width="2"' + NS + '/>' +
    // adatdobozok
    '<g' + NS + '><rect x="10" y="452" width="176" height="96" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(20, 471, 'Egy nyugodt légvétel', 'lbl', ' font-size="12"') +
    txt(20, 488, 'kb. 0,5 liter levegő', 'lbl-muted', ' font-size="11"') +
    txt(20, 503, 'felnőttnél 12–20 légvétel/perc', 'lbl-muted', ' font-size="11"') +
    txt(20, 518, 'be: 21% O₂ · 0,04% CO₂', 'lbl-muted', ' font-size="11"') +
    txt(20, 533, 'ki: kb. 16% O₂ · kb. 4% CO₂', 'lbl-muted', ' font-size="11"') + '</g>' +
    '<g' + NS + '><rect x="682" y="56" width="168" height="96" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(692, 75, 'Gázcserélő felület', 'lbl', ' font-size="12"') +
    txt(692, 92, 'kb. 300–500 millió', 'lbl-muted', ' font-size="11"') +
    txt(692, 107, 'léghólyagocska, együtt', 'lbl-muted', ' font-size="11"') +
    txt(692, 122, 'kb. 50–100 m² felület;', 'lbl-muted', ' font-size="11"') +
    txt(692, 137, 'a fal kb. 0,5 µm vékony', 'lbl-muted', ' font-size="11"') + '</g>';

  /* ---------- 9. Bordák és bordaközi izmok (leghátul) ---------- */
  var bordak = '';
  [1, -1].forEach(function (sd) {
    function X(x) { return sd > 0 ? x : 860 - x; }
    bordak += '<path d="M' + X(410) + ' 160 C' + X(330) + ' 126 ' + X(226) + ' 150 ' + X(212) + ' 236 L' + X(208) + ' 486 L' + X(410) + ' 486 Z" fill="rgba(190,92,80,.30)" stroke="none"/>';
    for (var i = 0; i < 10; i++) {
      var y = 150 + i * 30;
      var d = 'M' + X(410) + ' ' + (y + 14) + ' C' + X(350) + ' ' + (y - 18) + ' ' + X(242) + ' ' + (y - 14) + ' ' + X(220) + ' ' + (y + 46);
      bordak += '<path d="' + d + '" fill="none" stroke="#8a7653" stroke-width="10.5" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="#efe2c4" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round" transform="translate(0 -1.6)"' + NS + '/>';
      if (i < 9) for (var k = 0; k < 3; k++) {   // külső bordaközi izmok rostjai: ferdén lefelé-előre
        var xx = X(214 + k * 6), yy = y + 52 + k * 2;
        bordak += '<path d="M' + xx + ' ' + yy + ' L' + f(xx + sd * 7) + ' ' + (yy + 14) + '" stroke="#9c3a31" stroke-width="1.3" opacity=".7"' + NS + '/>';
      }
    }
  });

  /* ---------- 7. Mellhártya: vékony kettős hártya a tüdő körül ---------- */
  var mell = '<path d="' + LUNG_R + '" fill="#d7e6f4" stroke="#a9c3e0" stroke-width="18" stroke-linejoin="round" opacity=".85"/>' +
    '<path d="' + LUNG_L + '" fill="#d7e6f4" stroke="#a9c3e0" stroke-width="18" stroke-linejoin="round" opacity=".85"/>' +
    '<path d="' + LUNG_R + '" fill="none" stroke="#6f93bd" stroke-width="1" stroke-dasharray="3 3" transform="translate(338 300) scale(1.05) translate(-338 -300)"' + NS + '/>' +
    '<path d="' + LUNG_L + '" fill="none" stroke="#6f93bd" stroke-width="1" stroke-dasharray="3 3" transform="translate(540 300) scale(1.05) translate(-540 -300)"' + NS + '/>';

  /* ---------- 8. Rekeszizom (kettős kupola, középen az ínas rész) ---------- */
  var DIA_TOP = 'M224 482 C236 448 284 432 336 432 C384 432 410 452 430 458 C452 452 486 434 532 436 C584 436 626 450 636 482';
  var rekesz = '<path d="M420 474 C418 502 412 524 404 546 L420 546 C428 524 432 502 432 474 Z M440 474 C440 502 444 524 452 546 L468 546 C458 524 452 502 452 474 Z" fill="#a8453b" stroke="#5e1c16" stroke-width="1"/>' +
    '<path d="' + DIA_TOP + ' L640 500 C624 466 584 452 532 452 C486 452 452 470 430 474 C408 470 384 448 336 448 C286 448 242 466 220 500 Z" fill="url(#tu-dia)" stroke="#5e1c16" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M372 436 C398 442 414 453 430 458 C450 453 470 442 494 438 L494 451 C470 454 452 468 430 473 C410 468 396 456 372 450 Z" fill="#ecd9c4" stroke="#9c7a5a" stroke-width=".8"/>';
  [[252, 456, 246, 476], [282, 442, 278, 460], [312, 436, 310, 452], [342, 434, 342, 450], [522, 438, 522, 454], [552, 438, 554, 454], [584, 442, 588, 458], [612, 452, 618, 470]].forEach(function (l) {
    rekesz += '<path d="M' + l[0] + ' ' + l[1] + ' L' + l[2] + ' ' + l[3] + '" stroke="rgba(255,255,255,.22)" stroke-width="1.2"' + NS + '/>';
  });

  /* ---------- 5–6. A két tüdő lebenyekkel ---------- */
  var jobb = '<path d="' + LUNG_R + '" fill="url(#tu-lung)" stroke="#9d4a59" stroke-width="1.6"/>' +
    '<ellipse cx="292" cy="230" rx="20" ry="46" fill="rgba(255,255,255,.28)" transform="rotate(14 292 230)"' + NS + '/>' +
    '<path d="M248 292 C270 340 300 390 326 422" fill="none" stroke="#8a3a49" stroke-width="1.8"' + NS + '/>' +
    '<path d="M258 312 C310 306 360 300 406 296" fill="none" stroke="#8a3a49" stroke-width="1.8"' + NS + '/>';
  var bal = '<path d="' + LUNG_L + '" fill="url(#tu-lung2)" stroke="#9d4a59" stroke-width="1.6"/>' +
    '<ellipse cx="572" cy="230" rx="20" ry="46" fill="rgba(255,255,255,.28)" transform="rotate(-14 572 230)"' + NS + '/>' +
    '<path d="M612 296 C590 350 562 396 540 432" fill="none" stroke="#8a3a49" stroke-width="1.8"' + NS + '/>';

  /* ---------- 12. Tüdőartériák (kék) és tüdővénák (piros) ---------- */
  var BLUE = '#4f78c9', BLUE_D = '#22417e', RED = '#d23a43', RED_D = '#7e1820';
  var erek = '<g clip-path="url(#tu-clipR)">' +
    tube('M404 302 C380 298 352 300 330 312 M370 300 C352 280 340 250 334 222 M356 304 C334 330 318 362 300 392', BLUE, 4.2, BLUE_D) +
    tube('M404 330 C380 336 356 344 334 360 M384 336 C366 360 356 388 350 410', RED, 3.8, RED_D) + '</g>' +
    '<g clip-path="url(#tu-clipL)">' +
    tube('M470 296 C500 292 530 296 556 308 M512 294 C528 272 538 244 540 216 M528 300 C552 330 570 360 588 392', BLUE, 4.2, BLUE_D) +
    tube('M470 326 C496 330 522 338 548 352 M512 334 C528 356 540 382 552 404', RED, 3.8, RED_D) + '</g>' +
    tube('M462 376 C458 352 454 332 448 318', BLUE, 15, BLUE_D) +
    tube('M448 318 C430 306 418 302 404 302 M448 318 C458 304 466 298 472 296', BLUE, 9, BLUE_D) +
    tube('M404 330 C424 336 438 346 446 360 M470 326 C466 338 464 350 462 362', RED, 7, RED_D);

  /* ---------- 4. Hörgőfa és hörgőcskék (ágról ágra keskenyedik, a tüdő alakjára vágva) ---------- */
  var tree = { R: '', L: '' }, ends = { R: '', L: '' }, seq = 0;
  function branch(side, x, y, ang, len, w, depth) {
    var x2 = x + len * Math.cos(ang), y2 = y + len * Math.sin(ang);
    var d = 'M' + f(x) + ' ' + f(y) + ' L' + f(x2) + ' ' + f(y2);
    tree[side] += '<path d="' + d + '" stroke="#a07b6a" stroke-width="' + f(w + 1.8) + '" stroke-linecap="round" fill="none"/>' +
      '<path d="' + d + '" stroke="#f6e6da" stroke-width="' + f(w) + '" stroke-linecap="round" fill="none"/>';
    if (depth <= 0) {
      ends[side] += '<circle cx="' + f(x2) + '" cy="' + f(y2) + '" r="2.6" fill="#f2b6bc" stroke="#b06a76" stroke-width=".6"/>';
      return;
    }
    seq++;
    var j = ((seq * 37) % 11) / 11 - 0.5;   // determinisztikus „természetes” szórás
    branch(side, x2, y2, ang - 0.42 + j * 0.16, len * 0.74, w * 0.7, depth - 1);
    branch(side, x2, y2, ang + 0.38 + j * 0.12, len * 0.7, w * 0.68, depth - 1);
  }
  [[-2.45, 40, 7.5], [2.55, 44, 7.5], [1.78, 64, 8.5], [3.0, 36, 6.5]].forEach(function (s) { branch('R', 392, 266, s[0], s[1], s[2], 4); });
  [[-0.72, 44, 7], [0.55, 48, 7], [1.32, 64, 8], [0.05, 36, 6]].forEach(function (s) { branch('L', 490, 262, s[0], s[1], s[2], 4); });
  var horgofa = '<g clip-path="url(#tu-clipR)">' + tree.R + ends.R + '</g><g clip-path="url(#tu-clipL)">' + tree.L + ends.L + '</g>';

  /* ---------- 3. Főhörgők ---------- */
  function ringed(x1, y1, x2, y2, w) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L, s = '';
    s += '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#9a6a5e" stroke-width="' + (w + 3) + '" stroke-linecap="round"/>' +
      '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#f0cfc4" stroke-width="' + w + '" stroke-linecap="round"/>';
    for (var t = 0.18; t < 0.95; t += 7 / L) {
      var cx = x1 + dx * t, cy = y1 + dy * t;
      s += '<path d="M' + f(cx + nx * w * 0.5) + ' ' + f(cy + ny * w * 0.5) + ' L' + f(cx - nx * w * 0.5) + ' ' + f(cy - ny * w * 0.5) + '" stroke="#fff5ec" stroke-width="2.2"' + NS + '/>';
    }
    return s;
  }
  var foborgok = ringed(430, 222, 392, 266, 17) + ringed(430, 222, 490, 262, 14);

  /* ---------- 2. Légcső porcgyűrűkkel ---------- */
  var legcso = '<path d="M413 100 L447 100 L447 214 C447 222 440 226 430 226 C420 226 413 222 413 214 Z" fill="url(#tu-trach)" stroke="#8f5c52" stroke-width="1.4"/>';
  for (var ty = 106; ty < 218; ty += 9) {
    legcso += '<path d="M414 ' + ty + ' Q430 ' + (ty + 5) + ' 446 ' + ty + '" fill="none" stroke="#fff3ea" stroke-width="4.2" stroke-linecap="round"/>' +
      '<path d="M414 ' + (ty + 2.6) + ' Q430 ' + (ty + 7.6) + ' 446 ' + (ty + 2.6) + '" fill="none" stroke="rgba(120,70,60,.35)" stroke-width="1"' + NS + '/>';
  }

  /* ---------- 1. Gége: pajzsporc, gyűrűporc, gégefedő ---------- */
  var gege = '<path d="M423 58 C420 44 425 34 430 31 C435 34 440 44 437 58 Z" fill="#f0c9a8" stroke="#a7745a" stroke-width="1"/>' +
    '<path d="M404 56 L425 56 L430 64 L435 56 L456 56 L453 74 C449 88 440 96 430 100 C420 96 411 88 407 74 Z" fill="#e9d4b6" stroke="#9d7d58" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M412 62 L424 62 M436 62 L448 62" stroke="rgba(255,255,255,.6)" stroke-width="2" stroke-linecap="round"' + NS + '/>' +
    '<rect x="412" y="96" width="36" height="9" rx="4" fill="#e3c9a8" stroke="#9d7d58" stroke-width="1.2"/>';

  /* ---------- 10. Léghólyagocskák (nagyítva) ---------- */
  var ALV = [[746, 394, 19], [774, 378, 19], [800, 398, 18], [760, 424, 19], [790, 428, 19], [772, 452, 17], [740, 448, 15], [814, 446, 14], [722, 420, 14]];
  var alv = '<g clip-path="url(#tu-clipZ)">' + tube('M690 330 C712 346 732 362 748 378', '#f6e6da', 16, '#a07b6a', 'rgba(255,255,255,.7)');
  ALV.forEach(function (a) {
    alv += '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + a[2] + '" fill="url(#tu-alv)" stroke="#b46f7c" stroke-width="1.4"/>' +
      '<circle cx="' + (a[0] - a[2] * 0.3) + '" cy="' + (a[1] - a[2] * 0.32) + '" r="' + f(a[2] * 0.3) + '" fill="rgba(255,255,255,.55)"' + NS + '/>';
  });
  alv += '</g>';

  /* ---------- 11. Hajszálerek: a gázcsere helye ---------- */
  var kap = '<g clip-path="url(#tu-clipZ)">';
  var nets = [
    ['M690 404 C710 396 724 410 740 404 C752 398 760 410 770 406', '#4f78c9'],
    ['M694 436 C712 428 724 440 738 434 C752 428 762 438 776 432', '#5a6ec2'],
    ['M716 380 C730 372 744 382 756 376 C770 370 782 380 794 374', '#8a5aa8'],
    ['M736 470 C752 462 766 472 780 466 C794 460 806 470 820 464', '#a04c86'],
    ['M770 406 C782 400 794 412 806 406 C818 400 830 410 846 404', '#d23a43'],
    ['M776 432 C790 426 802 438 816 432 C828 426 838 436 848 430', '#d23a43'],
    ['M746 394 C744 410 752 422 760 424 M774 378 C770 394 778 404 790 428 M800 398 C798 414 806 430 814 446', '#a04c86']
  ];
  nets.forEach(function (n) { kap += tube(n[0], n[1], 2.6, 'rgba(60,20,40,.55)', 'rgba(255,255,255,.35)'); });
  kap += '</g>' +
    '<g' + NS + ' font-family="sans-serif" font-weight="700" font-size="11">' +
    '<path d="M736 352 L756 372" stroke="#2f86c4" stroke-width="2.4" marker-end=""/><path d="M750 372 L756 372 L756 366" fill="none" stroke="#2f86c4" stroke-width="2.4"/>' +
    '<text x="716" y="352" fill="#1f6aa4">O₂</text>' +
    '<path d="M812 418 L830 398" stroke="#6b6f75" stroke-width="2.4"/><path d="M824 398 L830 398 L830 404" fill="none" stroke="#6b6f75" stroke-width="2.4"/>' +
    '<text x="806" y="392" fill="#4a4e55">CO₂</text></g>';

  /* ---------- Feliratok ---------- */
  function lungLabel(x, y, t) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#7a2f3b" style="paint-order:stroke;stroke:#f6cfd3;stroke-width:3px;stroke-linejoin:round"' + NS + '>' + t + '</text>'; }
  var overlay = lungLabel(300, 196, 'felső lebeny') + lungLabel(352, 380, 'középső lebeny') + lungLabel(258, 418, 'alsó') +
    lungLabel(560, 196, 'felső lebeny') + lungLabel(598, 424, 'alsó lebeny') + otx(442, 38, 'gégefedő', 'start', 10.5) + otx(462, 80, 'gége', 'start') + otx(454, 120, 'légcső', 'start') +
    otx(182, 196, 'jobb tüdő', 'end') + lead(184, 200, 252, 214) +
    otx(678, 196, 'bal tüdő', 'start') + lead(676, 200, 606, 214) +
    otx(182, 300, 'bordák', 'end') + lead(184, 304, 214, 304) +
    otx(182, 372, 'mellhártya', 'end') + lead(184, 376, 232, 380) +
    otx(660, 520, 'rekeszizom', 'start') + lead(658, 516, 628, 486) +
    '<text x="470" y="440" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#fff"' + NS + '>szív</text>' +
    otx(765, 304, 'léghólyagocskák, nagyítva', 'middle', 11) +
    '<circle cx="596" cy="362" r="11" fill="none" stroke="#7f8db0" stroke-width="1.4" stroke-dasharray="3 2"' + NS + '/>';

  STUDIE.addModel({
    id: 'tudo',
    title: 'Az emberi tüdő és a légzés',
    icon: '🫁',
    color: '#c76273',
    category: 'Biológia',
    keywords: 'tüdő légzés belégzés kilégzés légzőrendszer gége gégefedő hangszalag légcső porcgyűrű főhörgő hörgő hörgőcske hörgőfa léghólyagocska alveolus surfactant felületaktív anyag gázcsere diffúzió oxigén szén-dioxid hajszálér kapilláris tüdőartéria tüdővéna lebeny mellhártya pleura légmell pneumothorax rekeszizom bordaközi izom borda vitálkapacitás spirometria asztma dohányzás csillós hám nyák Malpighi Priestley Lavoisier Hutchinson lung respiration alveoli',
    summary: 'A tüdő a légcsövön és a folyton elágazó hörgőkön át több száz millió apró léghólyagocskába vezeti a levegőt. Ezek vékony falán az oxigén a vérbe, a szén-dioxid a vérből a kilélegzett levegőbe jut. A légzést főleg a rekeszizom és a bordaközi izmok mozgatják.',
    scale: 'felnőttnél a két tüdő együtt kb. 1–1,3 kg; teljes befogadóképesség kb. 6 liter, nyugodt légvételenként kb. 0,5 liter levegő',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Minden sejtednek **oxigénre** van szüksége, hogy energiát nyerjen a táplálékból – és közben **szén-dioxid** keletkezik, amitől meg kell szabadulni. Ezt a cserét végzi a **tüdő**.\n\nA levegő útja: **orr (vagy száj) → garat → gége → légcső → főhörgők → egyre vékonyabb hörgők és hörgőcskék → léghólyagocskák**. Útközben a levegő felmelegszik, párás lesz, a por pedig a légutak **nyákjába** ragad.\n\nA tüdőnek nincs saját izma: azt, hogy levegőt veszel, a **rekeszizom** és a **bordaközi izmok** végzik. Amikor a mellkas kitágul, a hozzá **mellhártyával** „tapadó” tüdő is kitágul, és beszívja a levegőt. A léghólyagocskák vékony falán át az oxigén a **hajszálerekben** áramló vérbe megy, a szén-dioxid pedig fordítva. ⚠ A dohányzás és a füst tönkreteszi a légutak tisztító csillóit és a léghólyagocskák falát – ezek a károsodások jórészt nem gyógyulnak vissza.',
    parts: [
      {
        id: 'gege', z: 6, name: 'Gége és gégefedő', svg: gege, explode: [0, -40], badge: [404, 78], en: 'larynx and epiglottis', latin: 'larynx, epiglottis',
        terms: ['anatomia/legzesmechanika'],
        what: 'A gége a légcső „kapuja” a nyakban. Porcokból áll: a legnagyobb a **pajzsporc** – ez a férfiaknál jól kitapintható **ádámcsutka**. Benne feszülnek a **hangszalagok**: ha a kilélegzett levegő megrezegteti őket, hang keletkezik. Fölötte a **gégefedő** (epiglottis) nyelés közben ráborul a gége bejáratára, így az étel a nyelőcsőbe megy, nem a légcsőbe. Ha mégis „félremegy” valami, erős **köhögés** löki ki.',
        madeOf: '**Porcokból** (pajzsporc, gyűrűporc, kannaporcok, a gégefedő rugalmas porca), amelyeket szalagok és apró izmok kötnek össze; belül nyálkahártya borítja.',
        how: 'Az embrióban a gége és a légcső az **előbél** (a későbbi nyelőcső) falából egy bimbóként fűződik le a 4. hét körül. Kamaszkorban a hormonok hatására a gége megnő – a fiúknál jobban –, ezért **mutál** a hang: mélyebb lesz.',
        uni: 'A larynx vázát a cartilago thyroidea, cricoidea, a páros arytaenoidea és az epiglottis adja. A hangképzés (fonáció) mioelasztikus–aerodinamikus folyamat: a zárt hangrés alatt nő a nyomás, a levegő szétnyitja a plicae vocalest, majd a Bernoulli-hatás és a szövetek rugalmassága visszazárja; a rezgés alapfrekvenciája férfiaknál kb. 100–120 Hz, nőknél kb. 200–220 Hz. A hangrést tágító egyetlen izom a m. cricoarytaenoideus posterior; a beidegzést a n. laryngeus recurrens adja (pajzsmirigyműtétnél sérülhet, rekedtséget okozva).',
        fact: 'Pajzsporca mindenkinek van, nem csak a férfiaknak: a férfiakén a két porclemez élesebb szögben (kb. 90°-ban) találkozik, a nőkén tompábban (kb. 120°-ban), ezért a férfiak ádámcsutkája jobban kiáll.'
      },
      {
        id: 'legcso', z: 5, name: 'Légcső', svg: legcso, explode: [0, -22], badge: [430, 160], en: 'trachea (windpipe)', latin: 'trachea',
        lesson: 'biologia/keringes-legzes',
        what: 'Kb. **10–12 cm** hosszú, kb. **2 cm** átmérőjű cső, amely a gégétől a mellkasba vezet. Falában **16–20 patkó alakú porcgyűrű** van: ezek tartják nyitva, hogy belégzéskor ne lapuljon össze, mint egy szívószál. A gyűrűk hátul nyitottak, ott a légcső a **nyelőcsőhöz** simul – így nyeléskor a falat el tud haladni mellette. Belül **csillós hám** és **nyák** borítja: a nyák megköti a port és a kórokozókat, a csillók pedig percenként sokszor csapva a torok felé söprik.',
        madeOf: '**Üvegporc** gyűrűk, köztük rugalmas kötőszövet, hátul **simaizom**; belül csillós hengerhám nyáktermelő **kehelysejtekkel**.',
        how: 'A légcső alsó végén egy éles taréj (carina) választja ketté az utat a két főhörgőre. Itt a nyálkahártya különösen érzékeny: ha ide bármi bejut, erős köhögési reflex indul.',
        uni: 'A légcső és a nagy hörgők a **vezető zóna** részei: nem vesznek részt a gázcserében, ezért ezek térfogata az **anatómiai holttér** (felnőttnél kb. 150 ml, nagyjából 2 ml/testtömeg-kg). A mukociliáris clearance-t a periciliáris folyadékréteg és a nyákréteg együtt biztosítja; a CFTR-csatorna hibája (cisztás fibrózis) besűríti a nyákot, és megbénítja a tisztítást.',
        fact: 'Egy-egy csilló másodpercenként kb. 10–20-at csap, és a nyákot percenként néhány milliméterrel viszi feljebb. A dohányfüst ezeket a csillókat megbénítja – ezért köhögnek sokat a dohányosok.'
      },
      {
        id: 'foborgok', z: 5, name: 'Főhörgők', svg: foborgok, explode: [0, -12], badge: [470, 240], en: 'main (primary) bronchi', latin: 'bronchi principales',
        what: 'A légcső két ágra válik: a **jobb** és a **bal főhörgőre**, amelyek a két tüdőbe vezetnek. A jobb főhörgő **rövidebb, szélesebb és meredekebb** (inkább lefelé tart), a bal hosszabb és vízszintesebb, mert a szív felé kell kitérnie. Ezért ha egy gyerek félrenyel egy apró tárgyat (pl. mogyorót), az gyakrabban a **jobb** főhörgőbe kerül.',
        madeOf: 'Mint a légcső: porcgyűrűk (a tüdőben már szabálytalan porclemezek), simaizom és csillós nyálkahártya.',
        how: 'A főhörgők a **tüdőkapun** (hilus) lépnek be a tüdőbe az erekkel és az idegekkel együtt. Itt rögtön lebenyhörgőkre ágaznak: jobbra háromra, balra kettőre.',
        fact: '⚠ Ha valaki félrenyel és nem kap levegőt, nem tud beszélni vagy köhögni, azonnal hívj segítséget (112), felnőttnél pedig a hátba ütések és a hasi lökések (Heimlich-műfogás) segíthetnek – ezt elsősegély-tanfolyamon érdemes megtanulni.'
      },
      {
        id: 'horgofa', z: 4, name: 'Hörgőfa és hörgőcskék', svg: horgofa, explode: [0, 0], badge: [560, 286], en: 'bronchial tree, bronchioles', latin: 'arbor bronchialis, bronchioli',
        terms: ['anatomia/legzesmechanika'],
        what: 'A hörgők a tüdőben újra és újra kettéágaznak, mint egy fejjel lefelé fordított **fa** ágai – a légcsőtől a léghólyagocskákig kb. **23 elágazás** követi egymást. Minden elágazás után az ágak vékonyabbak, de egyre többen vannak. A legvékonyabbak, a **hörgőcskék** már csak kb. 1 mm-esek: ezek falában nincs porc, csak **simaizom**. Ha ez az izom görcsösen összehúzódik (pl. **asztmás** rohamnál), a légutak beszűkülnek, és nehéz kifújni a levegőt.',
        madeOf: 'A nagyobb hörgőkben porclemezek, simaizom és csillós hám; a hörgőcskékben porc nélküli simaizom-fal és egyre laposabb hám.',
        how: 'Az embrióban a két kis tüdőbimbó a környező szövetbe nőve újra és újra kettéágazik – mint egy fa ágai. Kb. a 16. hétre kész a vezető légutak teljes elágazási rendszere; a léghólyagocskák csak ezután, főleg a magzati élet végén és a születés után alakulnak ki.',
        uni: 'A Weibel-modell szerint a légutak kb. 23 dichotóm generációból állnak: a 0–16. generáció a **vezető zóna**, a 17–19. a respiratorikus bronchiolusok (átmeneti zóna), a 20–23. az alveolusjáratok és -zsákok (**respiratorikus zóna**). Bár egy-egy ág egyre szűkebb, az összesített keresztmetszet a periféria felé meredeken nő, ezért a légáramlás sebessége ott nagyon kicsi, és a gáz mozgását ott már a **diffúzió** uralja. A légúti ellenállás zöme a középső hörgőkben keletkezik; a Poiseuille-törvény szerint R ∝ 1/r⁴, így kis szűkület is nagy ellenállás-növekedést okoz (asztma, COPD).',
        fact: 'A hörgőfa és a tüdőartériák ágai „kéz a kézben” futnak: minden hörgőág mellett ott fut a tüdőartéria egy ága is, egészen a léghólyagocskákig.'
      },
      {
        id: 'jobbtudo', z: 2, name: 'Jobb tüdő (3 lebeny)', svg: jobb, explode: [-34, 0], badge: [286, 290], en: 'right lung (upper, middle and lower lobe)', latin: 'pulmo dexter (lobus superior, medius, inferior)',
        lesson: 'bio-alap/emberi-test-1',
        what: 'A jobb tüdő **három lebenyből** áll (felső, középső, alsó), amelyeket mély **rések** választanak el. Kicsit nagyobb és szélesebb a balnál, de rövidebb, mert alatta a **máj** a rekeszizmot magasabbra tolja. A tüdő szivacsos, rugalmas szerv: ha kivennék a mellkasból, magától összeesne – a mellkasban a mellhártya tartja kifeszítve.',
        madeOf: 'Hörgőkből, a léghólyagocskák százmillióiból, **rugalmas rostokból**, erekből és nyirokerekből; kívül a zsigeri mellhártya borítja. Egészséges állapotban rózsaszín, a városi levegőt vagy dohányfüstöt belélegzőknél szürkés-feketés foltos.',
        how: 'A tüdő a magzatban folyadékkal telt, és még nem lélegzik: az oxigént a **méhlepényen** át kapja. Az első felsíráskor a levegő kitágítja a léghólyagocskákat, a folyadék felszívódik, és a vérkeringés átáll a tüdőn át vezető útra.',
        uni: 'A lebenyek tovább **szegmentumokra** (jobbra 10 bronchopulmonalis szegmentum) oszlanak; mindegyiknek saját szegmentumhörgője és artériaága van, ezért a sebész egy-egy szegmentumot külön is el tud távolítani. A tüdő rugalmas visszahúzó ereje (a rugalmas rostok és főleg a felületi feszültség) a mellkasfal tágulni akaró hajlamával tart egyensúlyt a nyugalmi kilégzés végén (funkcionális reziduális kapacitás, kb. 2,5–3 l).',
        fact: 'A légzéshez nem kell a teljes tüdő: egy tüdővel is lehet teljes életet élni, csak nagy terheléskor fogy el hamarabb a levegő.'
      },
      {
        id: 'baltudo', z: 2, name: 'Bal tüdő (2 lebeny)', svg: bal, explode: [34, 0], badge: [576, 300], en: 'left lung (upper and lower lobe), cardiac notch', latin: 'pulmo sinister, incisura cardiaca',
        what: 'A bal tüdő csak **két lebenyből** áll (felső és alsó), és kisebb a jobbnál, mert helyet ad a **szívnek**: az elülső szélén egy bemélyedés, a **szívbevágás** van. A szív ugyanis kissé balra helyezkedik el a mellkasban.',
        madeOf: 'Ugyanazokból, mint a jobb tüdő: hörgők, léghólyagocskák, rugalmas rostok, erek; kívül zsigeri mellhártya.',
        how: 'A bal tüdő felső lebenyének alsó, nyelv alakú része (lingula) nagyjából a jobb oldali középső lebeny „párja”.',
        uni: 'A bal tüdő 8–10 szegmentumra oszlik (egyes szegmentumok összeolvadnak). A két tüdőn együtt nyugalomban percenként kb. 5 liter vér folyik át – ugyanannyi, mint a teljes nagyvérkörön (a jobb kamra perctérfogata). A tüdő érrendszere **kis nyomású** (az artéria pulmonalis középnyomása kb. 15 Hgmm), és a csúcsoktól a bázisok felé a gravitáció miatt a vérátáramlás és a ventiláció is nő (West-zónák).',
        fact: 'A két tüdő együtt kb. 6 liter levegőt tud befogadni, de nyugodt légzéskor egy-egy légvétellel csak kb. fél liter cserélődik.'
      },
      {
        id: 'mellhartya', z: 1, name: 'Mellhártya', svg: mell, explode: [0, 0], badge: [232, 352], en: 'pleura (visceral and parietal)', latin: 'pleura visceralis et parietalis',
        what: 'Vékony, sima, **kettős hártya**: a belső lemeze a tüdőt borítja, a külső a mellkasfalat és a rekeszizmot béleli. A kettő között csak egy hajszálvékony rés van, benne kevés **folyadékkal**. Ez a folyadék úgy „tapasztja” egymáshoz a két lemezt, mint két nedves üveglapot: elcsúszhatnak egymáson, de szétválni nem tudnak. Ezért követi a tüdő a mellkas mozgását.',
        madeOf: 'Egyrétegű lapos hámból (mesothelium) és alatta vékony kötőszövetből; a résben néhány milliliter savós folyadék.',
        how: 'Ha a mellkasfal vagy a tüdő megsérül, és levegő jut a két lemez közé (**légmell**), a tüdő a saját rugalmasságától összeesik – ilyenkor sürgős orvosi ellátás kell.',
        uni: 'Az intrapleurális nyomás nyugalmi kilégzés végén kb. −5 vízcm (a légköri nyomáshoz képest), belégzéskor kb. −8 vízcm-re csökken: a negatív nyomást a tüdő befelé és a mellkasfal kifelé ható rugalmas ereje hozza létre. Pneumothoraxban ez a nyomáskülönbség megszűnik; feszülő légmellben szelepmechanizmus miatt a nyomás pozitívvá válik, a mediastinum áttolódik, és a vénás visszaáramlás csökken – életveszélyes állapot.',
        fact: 'A mellhártya-gyulladás azért fáj légzéskor, mert a begyulladt, érdes lemezek minden levegővételnél egymáshoz dörzsölődnek – az orvos ezt néha hallgatóval „dörzszörejként” hallja is.'
      },
      {
        id: 'rekesz', z: 3, name: 'Rekeszizom', svg: rekesz, explode: [0, 34], badge: [300, 444], en: 'diaphragm', latin: 'diaphragma',
        terms: ['anatomia/legzesmechanika'],
        lesson: 'biologia/keringes-legzes',
        what: 'Kupola alakú, lapos izom, amely elválasztja a **mellüreget** a **hasüregtől**. Ez a légzés legfontosabb izma: **belégzéskor összehúzódik és lesüllyed** (laposabb lesz), így a mellüreg megnagyobbodik, és a levegő beáramlik a tüdőbe. **Kilégzéskor elernyed**, és visszadomborodik. Nyugodt légzésnél a kilégzéshez nem is kell izommunka: a tüdő rugalmassága magától kipréseli a levegőt. A **csuklás** a rekeszizom hirtelen, akaratlan rándulása.',
        madeOf: 'Széle körben **harántcsíkolt izom**, közepe erős ínlemez (**ínas közép**); átbújik rajta a nyelőcső, az aorta és az alsó üres visszér.',
        how: 'A rekeszizmot a nyakból induló **rekeszideg** mozgatja – ezért tud lélegezni az, akinek a gerincvelője a nyak alsó részén sérült. A légzést az agytörzs légzőközpontja automatikusan vezérli, de akarattal is visszatarthatod vagy gyorsíthatod.',
        uni: 'A diaphragma kontrakciója nyugodt belégzéskor kb. 1–2 cm-t süllyeszti a kupolát (mély belégzésnél akár 7–10 cm-t), és a nyugalmi ventiláció kb. 70–80%-át adja. Beidegzése a n. phrenicus (C3–C5 gerincvelői szegmentumok). Nyugodt légzésnél a kilégzés passzív; erőltetett kilégzéskor a hasizmok és a mm. intercostales interni aktívak. A légzésszabályozás bemenetei: a nyúltvelői kemoreceptorok (főleg a liquor pH-ja, azaz a PaCO₂), a perifériás kemoreceptorok (glomus caroticum, főleg alacsony PaO₂ esetén) és a tüdő feszülési receptorai.',
        fact: 'A mély, „hasi” légzés valójában rekeszlégzés: a lesüllyedő rekeszizom előrenyomja a hasi szerveket, ezért emelkedik a hasad.'
      },
      {
        id: 'bordak', z: 0, name: 'Bordák és bordaközi izmok', svg: bordak, explode: [0, 0], badge: [212, 270], en: 'ribs and intercostal muscles', latin: 'costae, musculi intercostales',
        what: 'A **12 pár borda** a gerinccel és a szegycsonttal együtt a **mellkast** alkotja, amely védi a tüdőt és a szívet. A bordák között a **bordaközi izmok** feszülnek: a **külső** bordaközi izmok belégzéskor **felemelik és kifelé fordítják** a bordákat (mint egy vödör fülét), így a mellkas előre és oldalra is tágul. Erőltetett kilégzéskor (pl. fújáskor) a **belső** bordaközi izmok és a hasizmok segítenek.',
        madeOf: 'A bordák **csontból**, elöl **porcból** (bordaporc) állnak – a porc rugalmassága engedi a mellkas mozgását. A bordaközi izmok harántcsíkolt izmok.',
        how: 'A rajzon a bordák a tüdő mögött látszanak, hogy a tüdő jól kivehető legyen; a valóságban elöl is körülveszik. A bordaközi izmok rostjai ferdén futnak: a külsők lefelé-előre, a belsők erre merőlegesen.',
        fact: 'Sportolásnál és nehézlégzésnél a nyak- és a mellizmok is besegítenek (segédlégzőizmok): ezért támaszkodik a térdére sok futó a cél után – így ezek az izmok könnyebben emelik a mellkast.'
      },
      {
        id: 'alveolus', z: 7, name: 'Léghólyagocskák (alveolusok)', svg: alv, explode: [-16, 24], badge: [700, 402], en: 'alveoli, alveolar sac', latin: 'alveoli pulmonis',
        terms: ['anatomia/gazcsere', 'msc-elettan/alveolaris-gazcsere'],
        lesson: 'biologia/keringes-legzes',
        what: 'A legvékonyabb hörgőcskék végén apró, szőlőfürtszerű **léghólyagocskák** ülnek – egy felnőtt tüdejében **több száz millió**. Egy-egy csak kb. 0,2–0,3 mm-es, de együtt kb. **50–100 m²** felületet adnak – nagyjából egy kisebb lakás alapterületét. Ez a hatalmas felület kell a gyors **gázcseréhez**. Belül egy **felületaktív anyag** (surfactant) vonja be őket: ez nem engedi, hogy kilégzéskor összeessenek és összetapadjanak.',
        madeOf: 'Nagyon vékony falból: főleg lapos **I. típusú hámsejtekből**, köztük a surfactantot termelő **II. típusú sejtekből**; a falban rugalmas rostok, belül pedig takarító **falósejtek** (alveoláris makrofágok), amelyek bekebelezik a beszívott port és a baktériumokat.',
        how: 'A surfactant termelése a magzatban kb. a 24. hét körül indul meg, és a terhesség végére lesz elég. Ezért lehet a nagyon koraszülött babáknak légzési nehézsége – ma mesterséges surfactanttal és lélegeztetéssel segítenek nekik. A léghólyagocskák száma a születés után, gyerekkorban is tovább nő.',
        uni: 'A felületi feszültség a Laplace-törvény szerint (`P = 2T/r`) a kis alveolusokban nagyobb nyomást hozna létre, így azok a nagyobbakba ürülnének (instabilitás). A surfactant (főleg dipalmitoil-foszfatidilkolin és surfactant-fehérjék) a felület csökkenésével arányosan jobban csökkenti T-t, ezért stabilizál, és növeli a tüdő **compliance**-ét. Az alveoláris gázegyenlet szerint `PAO₂ = FiO₂·(Pb − PH₂O) − PaCO₂/R` = 0,21·(760 − 47) − 40/0,8 ≈ **100 Hgmm**. Az alveoláris ventiláció `V̇A = (VT − VD)·f` – pl. (500 − 150) ml · 12/perc = 4,2 l/perc –, ezért a felületes, szapora légzés a holttér miatt rosszabb hatásfokú.',
        fact: 'A léghólyagocskákat Marcello Malpighi írta le először 1661-ben, béka tüdejét vizsgálva mikroszkóppal.'
      },
      {
        id: 'kapillaris', z: 8, name: 'Hajszálerek – itt történik a gázcsere', svg: kap, explode: [12, 24], badge: [832, 362], en: 'pulmonary capillaries, gas exchange', latin: 'vasa capillaria pulmonis',
        terms: ['anatomia/gazcsere', 'msc-elettan/alveolaris-gazcsere'],
        what: 'Minden léghólyagocskát sűrű **hajszálérháló** fon körül. A léghólyagocska fala és a hajszálér fala együtt is csak kb. **0,5 µm** (ezredmilliméter) vékony. Az **oxigén** ott van nagyobb „töménységben”, ahol kevesebb van belőle a másik oldalon: ezért a léghólyagocskából magától, **diffúzióval** a vérbe megy, és a **vörösvérsejtek hemoglobinjához** kötődik. A **szén-dioxid** ugyanígy, csak ellenkező irányban: a vérből a léghólyagocskába, és onnan kilélegezzük. A rajzon a kék vér a hajszálérben pirossá válik.',
        madeOf: 'Egyetlen sejtréteg vastag falú erekből (endothel), alattuk vékony alaphártya, amely részben közös a léghólyagocska falával.',
        how: 'A vér nyugalomban kb. 0,75 másodpercig halad át egy hajszálérben, de a gázcsere már kb. 0,25 másodperc alatt kiegyenlítődik – így erős terheléskor, amikor gyorsabban folyik a vér, is marad tartalék.',
        uni: 'A diffúzió Fick-törvénye: `V̇gáz = (A/T)·D·(P₁ − P₂)`, ahol A a felület, T a vastagság, D a diffúziós állandó (∝ oldékonyság/√moláris tömeg). A CO₂ kb. 20-szor jobban diffundál, mint az O₂, ezért kisebb parciálisnyomás-különbség (venás kb. 46 → alveoláris kb. 40 Hgmm) is elég neki, míg az O₂-nél kb. 40 → 100 Hgmm. A gázcsere hatékonyságát a ventiláció–perfúzió arány (V̇/Q̇, egész tüdőre kb. 0,8) is meghatározza; a hipoxiás vazokonstrikció a rosszul szellőzött területekről elirányítja a vért. A diffúziós kapacitást CO-val mérik (DLCO).',
        fact: 'A tüdő hajszálereiben egyszerre csak kb. 70–100 ml vér van – kevesebb, mint egy pohárnyi –, de olyan vékony rétegben terül szét a hatalmas felületen, hogy a gázcsere szinte azonnali.'
      },
      {
        id: 'erek', z: 3, name: 'Tüdőartériák és tüdővénák', svg: erek, explode: [0, 16], badge: [448, 336], en: 'pulmonary arteries and pulmonary veins', latin: 'arteriae et venae pulmonales',
        link: 'sziv',
        what: 'A **tüdőartériák** a szív **jobb kamrájából** hozzák a testből visszatérő, **oxigénszegény** vért a tüdőbe (a rajzon kék) – ezek az egyetlen artériák, amelyekben oxigénszegény vér folyik. A tüdőben a hörgők mentén ágaznak el a hajszálerekig. Ott a vér felveszi az oxigént, és a **tüdővénák** (piros) viszik vissza a szív **bal pitvarába**, ahonnan a bal kamra a test minden részébe pumpálja. Ez a **kis vérkör**.',
        madeOf: 'Rugalmas falú erekből; a tüdőartériák fala vékonyabb, mint a nagyvérköri artériáké, mert a kis vérkörben kisebb a nyomás.',
        how: 'A magzatban a vér nagy része elkerüli a még nem lélegző tüdőt (egy nyíláson a pitvarok között és egy rövid éren, a Botallo-vezetéken át). Születés után ezek bezáródnak, és minden vér a tüdőn át halad.',
        fact: 'A szív és a tüdő szorosan összedolgozik: a szív minden egyes összehúzódásával kb. ugyanannyi vért pumpál a tüdőbe, mint a test többi részébe – a tüdő a vérkör „töltőállomása”.'
      }
    ],
    uni: {
      text: 'A légzés egyetemi szemmel három egymásra épülő folyamat: **ventiláció** (a levegő mozgatása a légutakban), **diffúzió** (gázcsere az alveolokapilláris membránon) és **perfúzió** (a vér áramlása a tüdőn át), amelyet az agytörzsi **légzésszabályozás** hangol össze.\n\n**Mechanika:** a belégzés aktív, a nyugodt kilégzés passzív. A tüdő **compliance**-e (`C = ΔV/ΔP`, egészségesen kb. 200 ml/vízcm) a rugalmas rostokon és főleg a surfactanton múlik. Spirometriával mérhető a légzési térfogat (VT ≈ 500 ml), a vitálkapacitás (VC, felnőttnél kb. 3–5 l) és az első másodperces erőltetett kilégzési térfogat (FEV₁); az **FEV₁/FVC** arány obstruktív betegségben (asztma, COPD) csökken, restriktív betegségben (pl. tüdőfibrózis) normális vagy nő, miközben a térfogatok kisebbek.\n\n**Gázcsere:** az alveoláris gázegyenlet (`PAO₂ ≈ FiO₂·(Pb − 47) − PaCO₂/0,8`) szerint tengerszinten PAO₂ ≈ 100 Hgmm. A **V̇/Q̇** illeszkedés zavara a hipoxémia leggyakoribb oka; a holttérszerű (magas V̇/Q̇) és a söntszerű (alacsony V̇/Q̇) területek eltérően reagálnak az oxigénadásra. Az O₂ a vérben szinte teljesen a hemoglobinhoz kötve szállítódik (szigmoid disszociációs görbe), a CO₂ főleg hidrogén-karbonátként (szénsav-anhidráz).\n\n**Szabályozás:** a ventilációt nyugalomban elsősorban a **PaCO₂** (a liquor pH-ján át, centrális kemoreceptorok) vezérli; az alacsony PaO₂-re a perifériás kemoreceptorok reagálnak, főleg 60 Hgmm alatt.',
      terms: ['anatomia/legzesmechanika', 'anatomia/gazcsere', 'msc-elettan/alveolaris-gazcsere', 'msc-elettan/legzesszabalyozas']
    },
    steps: [
      { icon: '🧠', title: '1. Jel az agytörzsből', when: 'kb. 3–5 másodpercenként', text: 'Az agytörzs **légzőközpontja** magától, ritmikusan jelet küld a **rekeszidegen** és a bordaközi idegeken át. Ha a vérben megnő a szén-dioxid, a jelek gyakoribbak lesznek – ezért lihegsz futás után.', parts: ['rekesz', 'bordak'] },
      { icon: '⬇️', title: '2. Belégzés: tágul a mellkas', text: 'A **rekeszizom** összehúzódik és lesüllyed, a **külső bordaközi izmok** felemelik a bordákat. A mellüreg megnagyobbodik, és a **mellhártya** miatt a **tüdő** is vele tágul. A tüdőben a nyomás egy kicsit a külső légnyomás alá csökken – ezért áramlik be a levegő.', parts: ['rekesz', 'bordak', 'mellhartya', 'jobbtudo', 'baltudo'] },
      { icon: '🌬️', title: '3. A levegő útja befelé', text: 'A levegő a **gégén**, a **légcsövön** és a **főhörgőkön** át a **hörgőfa** egyre vékonyabb ágaiba jut. Útközben felmelegszik, párás lesz, a por pedig a nyákba ragad.', parts: ['gege', 'legcso', 'foborgok', 'horgofa'] },
      { icon: '🔄', title: '4. Gázcsere a léghólyagocskákban', when: 'kb. 0,25 s alatt', text: 'A **léghólyagocskákban** az oxigén a vékony falon át a **hajszálerek** vérébe diffundál, a szén-dioxid pedig a vérből a léghólyagocskába.', parts: ['alveolus', 'kapillaris'] },
      { icon: '❤️', title: '5. Az oxigéndús vér elindul', text: 'A felfrissült vér a **tüdővénákon** át a szív bal pitvarába jut, a bal kamra pedig a test minden sejtjéhez elküldi. Közben a jobb kamra már a következő adag oxigénszegény vért pumpálja a **tüdőartériákba**.', parts: ['erek'] },
      { icon: '⬆️', title: '6. Kilégzés', text: 'Nyugalomban a **rekeszizom** egyszerűen elernyed, a rugalmas **tüdő** pedig visszahúzódik, és kinyomja a levegőt. Erőltetett kilégzéskor (fújás, éneklés, köhögés) a belső bordaközi izmok és a hasizmok is dolgoznak.', parts: ['rekesz', 'jobbtudo', 'baltudo', 'bordak'] }
    ],
    history: [
      { year: '1661', text: 'Marcello **Malpighi** olasz orvos mikroszkóppal felfedezi a béka tüdejében a **léghólyagocskákat** és a **hajszálereket**.' },
      { year: '1770-es évek', text: 'Joseph **Priestley** és Carl Wilhelm **Scheele** egymástól függetlenül előállítja az **oxigént**; Antoine **Lavoisier** megmutatja, hogy a légzés az égéshez hasonló folyamat, amelyben oxigén fogy és szén-dioxid keletkezik.' },
      { year: '1846', text: 'John **Hutchinson** angol orvos megépíti a **spirométert**, és bevezeti a **vitálkapacitás** fogalmát – ma is ez a tüdőfunkciós vizsgálat alapja.' },
      { year: '1929', text: 'Kurt **von Neergaard** svájci orvos rájön, hogy a tüdő rugalmasságának nagy részét a léghólyagocskák belső felületén ható **felületi feszültség** adja.' },
      { year: '1959', text: 'Mary Ellen **Avery** és Jere **Mead** kimutatja, hogy a koraszülöttek súlyos légzési zavarát a **surfactant hiánya** okozza. Ma mesterséges surfactanttal gyógyítják.' },
      { year: 'napjaink', text: 'A **CT** és a **spirometria** mellett a molekuláris vizsgálatok segítenek az asztma, a COPD és a tüdőrák korai felismerésében; a súlyos betegeken tüdőátültetés is segíthet.' }
    ],
    quiz: [
      { q: 'Hol jut át az oxigén a belélegzett levegőből a vérbe?', options: ['A léghólyagocskák falán', 'A légcső porcgyűrűinél', 'A gégében, a hangszalagoknál', 'A rekeszizom izomrostjaiban'], answer: 0, explain: 'A gázcsere a léghólyagocskák és a körülöttük lévő hajszálerek hajszálvékony falán át történik, diffúzióval.' },
      { q: 'Mit csinál a rekeszizom, amikor levegőt veszünk (belégzéskor)?', options: ['Összehúzódik és lesüllyed', 'Elernyed és felemelkedik', 'Oldalra húzódik és megnyúlik', 'Nem mozdul, csak a bordák mozognak'], answer: 0, explain: 'Belégzéskor a kupola alakú rekeszizom összehúzódik és lelapul; így nő a mellüreg, és beáramlik a levegő.' },
      { q: 'Mi tartja nyitva a légcsövet, hogy belégzéskor ne lapuljon össze?', options: ['A falában lévő porcgyűrűk', 'A benne lévő sűrű nyákréteg', 'A körülötte lévő bordák', 'A gégefedő, amely felemeli'], answer: 0, explain: 'A légcső falában 16–20 patkó alakú porcgyűrű van, ezek merevítik – mint a porszívócső bordázata.' },
      { q: 'Melyik tüdőnek van csak KÉT lebenye?', options: ['A bal tüdőnek', 'A jobb tüdőnek', 'Mindkettőnek kettő van', 'Egyiknek sincs lebenye'], answer: 0, explain: 'A jobb tüdő háromlebenyes, a bal csak kétlebenyes, mert helyet ad a kissé balra álló szívnek.' },
      { q: 'Kb. hány százalék oxigén van a belélegzett (tiszta, külső) levegőben?', options: ['Kb. 21%', 'Kb. 4%', 'Kb. 50%', 'Kb. 78%'], answer: 0, explain: 'A levegő kb. 21%-a oxigén és kb. 78%-a nitrogén. A kilélegzett levegőben még kb. 16% oxigén marad.' },
      { q: 'Gázcserénél mi jut a léghólyagocskából a vérbe, és mi a vérből a léghólyagocskába?', options: ['Oxigén a vérbe, szén-dioxid ki', 'Szén-dioxid a vérbe, oxigén ki', 'Nitrogén a vérbe, oxigén ki', 'Oxigén és szén-dioxid is a vérbe'], answer: 0, explain: 'Az oxigén a léghólyagocskából a vérbe, a szén-dioxid a vérből a léghólyagocskába diffundál – mindkettő arra, ahol kevesebb van belőle.' },
      { q: 'Mire jó a léghólyagocskák belsejét bevonó felületaktív anyag (surfactant)?', options: ['Nem engedi összeesni őket', 'Megköti a belélegzett port', 'Oxigént termel a vér számára', 'Felmelegíti a hideg levegőt'], answer: 0, explain: 'A surfactant csökkenti a felületi feszültséget, így a léghólyagocskák kilégzéskor sem esnek össze. Koraszülötteknél ez még hiányozhat.' },
      { q: 'Miért kerül egy félrenyelt apró tárgy gyakrabban a JOBB főhörgőbe?', options: ['Mert az szélesebb és meredekebb', 'Mert a jobb tüdő több levegőt szív', 'Mert a bal főhörgőt a szív elzárja', 'Mert a gégefedő jobbra terel mindent'], answer: 0, explain: 'A jobb főhörgő rövidebb, szélesebb, és inkább lefelé tart, így a beszívott tárgy könnyebben arra „esik”.' }
    ]
  });
})();
