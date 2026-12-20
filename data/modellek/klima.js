/* Modell: osztott (split) klímaberendezés – balra a szobában a beltéri egység oldalmetszete (szűrő, elpárologtató,
 * keresztáramú ventilátor, kondenzvíz-tálca, lamella), középen a fal, jobbra lent a kültéri egység elölnézete a burkolat
 * egy részének levételével (kondenzátor, axiális ventilátor, kompresszor, négyutas szelep, expanziós szelep, inverter).
 * Jobbra fent a hűtőkör vázlata. Hűtési üzem; vázlatos, nem méretarányos rajz. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function lead(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#7f8db0" stroke-width="1"' + NS + '/><circle cx="' + x2 + '" cy="' + y2 + '" r="2" fill="#7f8db0"' + NS + '/>'; }
  function pipe(d, col, w) {
    return '<path d="' + d + '" fill="none" stroke="#5a3a18" stroke-width="' + f(w + 2) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="' + f(Math.max(0.8, w * 0.3)) + '" stroke-linecap="round" stroke-linejoin="round" transform="translate(-.6 -.6)"' + NS + '/>';
  }
  function arrow(x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 7;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + f(x2 - h * Math.cos(a - 0.45)) + ' ' + f(y2 - h * Math.sin(a - 0.45)) + ' L' + x2 + ' ' + y2 + ' L' + f(x2 - h * Math.cos(a + 0.45)) + ' ' + f(y2 - h * Math.sin(a + 0.45)) + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 2.4) + '" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  }
  var HOT = '#e0452b', WARM = '#f08a24', COLD = '#2f6fd0', COOL = '#6fb0e8';

  var defs = '<defs>' +
    '<linearGradient id="kl-case" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e9edf1"/><stop offset="1" stop-color="#c3ccd6"/></linearGradient>' +
    '<linearGradient id="kl-case2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f4f7"/><stop offset="1" stop-color="#c9d0d8"/></linearGradient>' +
    '<linearGradient id="kl-fin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9dee4"/><stop offset=".5" stop-color="#aeb8c3"/><stop offset="1" stop-color="#d9dee4"/></linearGradient>' +
    '<linearGradient id="kl-brick" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c98a6a"/><stop offset="1" stop-color="#a66548"/></linearGradient>' +
    '<radialGradient id="kl-comp" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#5d6672"/><stop offset=".6" stop-color="#2a2e33"/><stop offset="1" stop-color="#0d1013"/></radialGradient>' +
    '<linearGradient id="kl-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2cf6a"/><stop offset=".5" stop-color="#c9962a"/><stop offset="1" stop-color="#8e6012"/></linearGradient>' +
    '<linearGradient id="kl-ins" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f4f2"/><stop offset="1" stop-color="#bdbdb6"/></linearGradient>' +
    '<pattern id="kl-finp" width="4" height="10" patternUnits="userSpaceOnUse"><rect width="4" height="10" fill="#c3ccd6"/><path d="M0 0 L0 10" stroke="#7f8a96" stroke-width="1"/></pattern>' +
    '</defs>';

  /* ---------- Háttér: fal, talaj, légáramok, a hűtőkör vázlata, adatdoboz ---------- */
  var cyc = '<g' + NS + '><rect x="480" y="52" width="370" height="170" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.6"/>' +
    '<path d="M604 183 L782 183" stroke="' + COOL + '" stroke-width="5" fill="none"/>' +
    '<path d="M800 165 L800 108" stroke="' + HOT + '" stroke-width="5" fill="none"/>' +
    '<path d="M736 93 L562 93" stroke="' + WARM + '" stroke-width="5" fill="none"/>' +
    '<path d="M550 101 L550 168" stroke="' + COLD + '" stroke-width="5" fill="none"/>' +
    '<rect x="736" y="78" width="104" height="30" rx="4" fill="url(#kl-fin)" stroke="#5d6672"/>' +
    '<rect x="500" y="168" width="104" height="30" rx="4" fill="url(#kl-fin)" stroke="#5d6672"/>' +
    '<circle cx="800" cy="183" r="18" fill="url(#kl-comp)" stroke="#000"/>' +
    '<path d="M538 85 L562 101 L562 85 L538 101 Z" fill="url(#kl-brass)" stroke="#6a4a0a"/></g>' +
    arrow(686, 183, 700, 183, COOL) + arrow(800, 146, 800, 132, HOT) + arrow(660, 93, 646, 93, WARM) + arrow(550, 126, 550, 140, COLD) +
    arrow(770, 76, 770, 62, HOT, 2) + arrow(806, 76, 806, 62, HOT, 2) +
    arrow(530, 216, 530, 200, COLD, 2) + arrow(574, 216, 574, 200, COLD, 2) +
    txt(492, 72, 'A hűtőkör (hűtés üzemben)', 'lbl', ' font-size="12"') +
    txt(788, 97, 'kondenzátor', 'lbl', ' font-size="10" text-anchor="middle"') +
    txt(552, 187, 'elpárologtató', 'lbl', ' font-size="10" text-anchor="middle"') +
    txt(800, 214, 'kompresszor', 'lbl-muted', ' font-size="10" text-anchor="middle"') +
    txt(570, 116, 'expanziós szelep', 'lbl-muted', ' font-size="10"') +
    txt(790, 128, 'forró gáz', 'lbl-muted', ' font-size="10" text-anchor="end"') + txt(790, 141, 'kb. 60–90 °C', 'lbl-muted', ' font-size="10" text-anchor="end"') +
    txt(652, 86, 'meleg folyadék, kb. 40 °C', 'lbl-muted', ' font-size="10" text-anchor="middle"') +
    txt(560, 140, 'hideg keverék', 'lbl-muted', ' font-size="10"') + txt(560, 153, 'kb. 5 °C', 'lbl-muted', ' font-size="10"') +
    txt(690, 176, 'hűvös gáz, kb. 10 °C', 'lbl-muted', ' font-size="10" text-anchor="middle"') +
    txt(694, 68, 'hő ki a szabadba', 'lbl-muted', ' font-size="10" text-anchor="middle"') +
    txt(608, 214, 'hő be a szobából', 'lbl-muted', ' font-size="10"');

  var wall = '<rect x="410" y="52" width="50" height="508" fill="url(#kl-brick)"' + NS + '/>';
  for (var wy = 60; wy < 560; wy += 16) wall += '<path d="M410 ' + wy + ' L460 ' + wy + (wy % 32 ? ' M435 ' + (wy - 16) + ' L435 ' + wy : '') + '" stroke="rgba(255,255,255,.28)" stroke-width="1"' + NS + '/>';

  var backdrop = defs +
    txt(14, 24, 'Klímaberendezés (split klíma)', 'lbl', ' font-size="16"') +
    txt(14, 42, 'balra a szoba, jobbra kint; hűtés üzemben', 'lbl-muted') +
    wall + cyc +
    txt(370, 300, 'SZOBA', 'lbl-muted', ' font-size="11" text-anchor="end"') + txt(474, 300, 'KINT', 'lbl-muted', ' font-size="11"') +
    '<path d="M460 520 L860 520" stroke="#8a9a6a" stroke-width="3"' + NS + '/>' +
    '<path d="M0 548 L410 548" stroke="#8a7656" stroke-width="2" opacity=".6"' + NS + '/>' +
    // légáramok a szobában: meleg be felül, hideg ki alul
    arrow(236, 62, 268, 82, HOT) + arrow(270, 58, 290, 80, HOT) + txt(176, 66, 'meleg szobalevegő', 'lbl-muted', ' font-size="10.5" text-anchor="end"') +
    arrow(222, 262, 168, 300, COLD) + arrow(242, 270, 202, 322, COLD) + arrow(196, 252, 130, 270, COLD) + txt(92, 300, 'hűtött levegő', 'lbl-muted', ' font-size="10.5" text-anchor="middle"') +
    // meleg levegő a kültéri egységből
    arrow(560, 300, 560, 284, HOT) + arrow(612, 300, 612, 284, HOT) +
    '<g' + NS + '><rect x="10" y="420" width="250" height="112" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(20, 439, 'Egy 3,5 kW-os lakásklíma (kb.)', 'lbl', ' font-size="12"') +
    txt(20, 456, 'hűtőteljesítmény: 3,5 kW', 'lbl-muted', ' font-size="11"') +
    txt(20, 471, 'felvett villamos teljesítmény: kb. 1 kW', 'lbl-muted', ' font-size="11"') +
    txt(20, 486, '→ 1 kWh áramért kb. 3–4 kWh hőt szállít', 'lbl-muted', ' font-size="11"') +
    txt(20, 501, 'hűtőközeg: pl. R32, kb. 1 kg', 'lbl-muted', ' font-size="11"') +
    txt(20, 516, 'kondenzvíz: nyáron literek naponta', 'lbl-muted', ' font-size="11"') + '</g>';

  /* ---------- 1. Beltéri egység háza és lamellája ---------- */
  var belteri = '<path d="M404 84 L252 84 C224 84 204 102 204 130 L204 212 C204 236 220 250 244 250 L404 250 Z" fill="url(#kl-case)" stroke="#6b7380" stroke-width="1.4"/>' +
    '<path d="M222 100 L390 100 L390 236 L296 236 L296 248 L222 248 C214 236 212 224 212 212 L212 130 C212 116 216 106 222 100 Z" fill="#eef2f5" stroke="#9aa4ae" stroke-width="1"/>' +
    '<rect x="404" y="80" width="8" height="174" fill="#9aa4ae" stroke="#5d6672"/>';
  for (var gx = 262; gx < 396; gx += 10) belteri += '<path d="M' + gx + ' 84 L' + (gx + 6) + ' 84" stroke="#5d6672" stroke-width="3"/>';
  belteri += '<path d="M212 236 L300 236" stroke="#5d6672" stroke-width="1"/>' +
    '<path d="M218 252 C236 256 260 262 284 272" fill="none" stroke="#5d6672" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M218 252 C236 256 260 262 284 272" fill="none" stroke="#f4f7fa" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M214 118 C214 104 226 92 246 90" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="3" stroke-linecap="round"' + NS + '/>';

  /* ---------- 2. Légszűrő ---------- */
  var szuro = '<path d="M226 122 C226 106 236 96 254 94 L398 94" fill="none" stroke="#5d6672" stroke-width="6.5" stroke-linecap="round"/>' +
    '<path d="M226 122 C226 106 236 96 254 94 L398 94" fill="none" stroke="#dfe7ee" stroke-width="4.5" stroke-linecap="round"/>' +
    '<path d="M226 122 C226 106 236 96 254 94 L398 94" fill="none" stroke="#7f8a96" stroke-width="4.5" stroke-dasharray="1 2"' + NS + '/>';

  /* ---------- 3. Elpárologtató (beltéri hőcserélő) ---------- */
  var COIL = 'M234 200 L234 132 C234 116 246 108 262 108 L338 108 L392 152';
  var elparologtato = '<path d="' + COIL + '" fill="none" stroke="#5d6672" stroke-width="17" stroke-linejoin="round"/>' +
    '<path d="' + COIL + '" fill="none" stroke="url(#kl-fin)" stroke-width="14" stroke-linejoin="round"/>' +
    '<path d="' + COIL + '" fill="none" stroke="#7f8a96" stroke-width="14" stroke-dasharray="1 2.4" stroke-linejoin="round"' + NS + '/>';
  [[234, 190], [234, 172], [234, 154], [234, 136], [252, 112], [272, 108], [292, 108], [312, 108], [332, 108], [352, 120], [368, 133], [384, 146]].forEach(function (c) {
    elparologtato += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="2.6" fill="#c97a3a" stroke="#6a3a12" stroke-width=".7"/>';
  });
  elparologtato += '<path d="M246 206 L246 214 M258 206 L256 216" stroke="#6fb0e8" stroke-width="2" stroke-linecap="round"' + NS + '/>';

  /* ---------- 4. Keresztáramú ventilátor ---------- */
  var ventilator_bel = '<path d="M262 222 C262 188 288 168 316 170 C342 172 356 190 356 214" fill="none" stroke="#9aa4ae" stroke-width="3"/>' +
    '<circle cx="304" cy="204" r="26" fill="#dfe5ea" stroke="#3a3f46" stroke-width="1.4"/>';
  for (var b = 0; b < 18; b++) {
    var t = b / 18 * 2 * Math.PI;
    ventilator_bel += '<path d="M' + f(304 + 18 * Math.cos(t)) + ' ' + f(204 + 18 * Math.sin(t)) + ' Q' + f(304 + 25 * Math.cos(t + 0.18)) + ' ' + f(204 + 25 * Math.sin(t + 0.18)) + ' ' + f(304 + 25 * Math.cos(t + 0.42)) + ' ' + f(204 + 25 * Math.sin(t + 0.42)) + '" fill="none" stroke="#5d6672" stroke-width="1.6"/>';
  }
  ventilator_bel += '<circle cx="304" cy="204" r="16" fill="#eef2f5" stroke="#5d6672"/><circle cx="304" cy="204" r="4" fill="#3a3f46"/>' +
    '<path d="M286 196 A20 20 0 0 1 300 184" fill="none" stroke="' + COLD + '" stroke-width="1.6"' + NS + '/>';

  /* ---------- 5. Kondenzvíz-tálca és -cső ---------- */
  var kondenzviz = '<path d="M222 206 L222 216 L264 216 L264 206" fill="#c9e2f5" stroke="#3a6a96" stroke-width="1.4"/>' +
    '<path d="M376 158 L380 168 L404 168 L404 154" fill="#c9e2f5" stroke="#3a6a96" stroke-width="1.4"/>' +
    '<path d="M398 168 L398 240 L470 240 C478 240 482 250 482 262 L482 540" fill="none" stroke="#3a3f46" stroke-width="5"/>' +
    '<path d="M398 168 L398 240 L470 240 C478 240 482 250 482 262 L482 540" fill="none" stroke="#9aa4ae" stroke-width="3"/>' +
    '<circle cx="482" cy="546" r="2.4" fill="#6fb0e8"/><circle cx="482" cy="554" r="1.8" fill="#6fb0e8"/>';

  /* ---------- 6. Vezérlőpanel és távirányító ---------- */
  var vezerlo = '<rect x="362" y="200" width="30" height="30" rx="2" fill="#1f6b46" stroke="#0b2a1c"/>' +
    '<rect x="368" y="206" width="10" height="8" fill="#1d2024"/><path d="M366 222 L388 222 M366 226 L382 226" stroke="#f2cf6a" stroke-width="1"' + NS + '/>' +
    '<circle cx="216" cy="230" r="3" fill="#2f9e6a" stroke="#14532d"/>' +
    // távirányító
    '<rect x="300" y="340" width="40" height="86" rx="10" fill="url(#kl-case2)" stroke="#5d6672" stroke-width="1.4"/>' +
    '<rect x="307" y="350" width="26" height="18" rx="2" fill="#bfe3c4" stroke="#2a4a30"/>' +
    '<text x="320" y="364" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#1d3a22"' + NS + '>24°</text>' +
    '<circle cx="312" cy="382" r="4" fill="#2f6fd0"/><circle cx="328" cy="382" r="4" fill="#e0452b"/>' +
    '<rect x="308" y="394" width="24" height="5" rx="2" fill="#9aa4ae"/><rect x="308" y="404" width="24" height="5" rx="2" fill="#9aa4ae"/>' +
    '<path d="M320 336 L300 300 M320 336 L320 298 M320 336 L340 300" stroke="#7f8db0" stroke-width="1" stroke-dasharray="2 3"' + NS + '/>';

  /* ---------- 7. Hűtőközeg-csövek ---------- */
  var csovek = pipe('M392 152 L400 160 L400 232 L836 232 L836 466 L820 466', COOL, 6) +
    '<path d="M402 236 L834 236" stroke="url(#kl-ins)" stroke-width="12" opacity=".9"/>' +
    '<path d="M840 236 L840 470" stroke="url(#kl-ins)" stroke-width="12" opacity=".9"/>' +
    pipe('M234 204 L234 226 L392 226 L392 244 L826 244 L826 486 L820 486', COLD, 3.2) +
    '<rect x="812" y="460" width="12" height="12" rx="2" fill="url(#kl-brass)" stroke="#6a4a0a"/>' +
    '<rect x="812" y="480" width="12" height="12" rx="2" fill="url(#kl-brass)" stroke="#6a4a0a"/>';
  for (var tx = 474; tx < 830; tx += 46) csovek += '<rect x="' + tx + '" y="228" width="6" height="22" rx="1" fill="#3a3f46"' + NS + '/>';

  /* ---------- 14. Kültéri egység háza és konzol ---------- */
  var kulteri = '<rect x="490" y="314" width="336" height="190" rx="8" fill="url(#kl-case)" stroke="#6b7380" stroke-width="1.4"/>' +
    '<rect x="498" y="322" width="196" height="174" rx="4" fill="#3a3f46"/>' +
    '<rect x="700" y="322" width="118" height="174" rx="3" fill="#d9dee4" stroke="#9aa4ae"/>' +
    '<path d="M490 504 L490 516 L826 516 L826 504" fill="none" stroke="#5d6672" stroke-width="3"/>' +
    '<rect x="506" y="504" width="40" height="16" fill="#5d6672" stroke="#2a2e33"/><rect x="770" y="504" width="40" height="16" fill="#5d6672" stroke="#2a2e33"/>' +
    '<path d="M462 330 L496 330 L462 380 Z" fill="none" stroke="#5d6672" stroke-width="4"/>' +
    '<path d="M494 318 L820 318" stroke="rgba(255,255,255,.9)" stroke-width="2"' + NS + '/>';

  /* ---------- 10. Kondenzátor (kültéri hőcserélő) ---------- */
  var kondenzator = '<rect x="502" y="326" width="188" height="166" fill="url(#kl-finp)" stroke="#5d6672" stroke-width="1"/>';
  for (var cy2 = 340; cy2 < 490; cy2 += 18) kondenzator += '<path d="M504 ' + cy2 + ' L688 ' + cy2 + '" stroke="#c97a3a" stroke-width="2.4" opacity=".75"/>';
  kondenzator += '<path d="M690 340 C698 340 698 358 690 358 M690 376 C698 376 698 394 690 394 M690 412 C698 412 698 430 690 430" fill="none" stroke="#c97a3a" stroke-width="2.4"/>';

  /* ---------- 11. Axiális ventilátor ---------- */
  var ventilator_kul = '<circle cx="596" cy="410" r="76" fill="none" stroke="#2a2e33" stroke-width="5"/>';
  [0, 120, 240].forEach(function (a) {
    ventilator_kul += '<path d="M596 410 C' + '606 380 640 364 662 372 C660 394 632 410 596 410 Z" fill="#5d6672" stroke="#1d2024" stroke-width="1.2" transform="rotate(' + a + ' 596 410)"/>';
  });
  ventilator_kul += '<circle cx="596" cy="410" r="12" fill="#2a2e33" stroke="#000"/>';
  [30, 52, 72].forEach(function (r) { ventilator_kul += '<circle cx="596" cy="410" r="' + r + '" fill="none" stroke="#1d2024" stroke-width="1.4" opacity=".8"/>'; });
  ventilator_kul += '<path d="M520 410 L672 410 M596 334 L596 486" stroke="#1d2024" stroke-width="1.4" opacity=".8"/>';

  /* ---------- 8. Kompresszor ---------- */
  var kompresszor = '<path d="M714 420 C714 404 728 396 744 396 C760 396 774 404 774 420 L774 486 L714 486 Z" fill="url(#kl-comp)" stroke="#000" stroke-width="1.2"/>' +
    '<rect x="708" y="484" width="72" height="8" rx="2" fill="#3a3f46" stroke="#000"/>' +
    '<path d="M724 410 C730 404 740 402 748 402" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2.4" stroke-linecap="round"' + NS + '/>' +
    '<rect x="780" y="418" width="16" height="50" rx="7" fill="url(#kl-comp)" stroke="#000"/>' +
    pipe('M788 418 L788 404 L770 404', COOL, 3) + pipe('M744 396 L744 384', HOT, 3.4) +
    '<rect x="736" y="440" width="18" height="12" rx="2" fill="#2a2e33" stroke="#5d6672"' + NS + '/>';

  /* ---------- 9. Négyutas szelep ---------- */
  var negyutas = '<rect x="726" y="370" width="40" height="14" rx="6" fill="url(#kl-brass)" stroke="#6a4a0a" stroke-width="1.2"/>' +
    pipe('M736 370 L736 360 L700 360', HOT, 3) + pipe('M756 370 L756 360 L800 360 L800 404', COOL, 3) +
    '<rect x="766" y="372" width="14" height="10" rx="2" fill="#2a2e33" stroke="#000"/>';

  /* ---------- 12. Expanziós szelep ---------- */
  var expanzios = pipe('M690 470 L706 470 L706 500', WARM, 2.6) +
    '<rect x="796" y="436" width="14" height="22" rx="2" fill="url(#kl-brass)" stroke="#6a4a0a"/>' +
    '<rect x="794" y="424" width="18" height="14" rx="3" fill="#2a2e33" stroke="#000"/>' +
    pipe('M803 458 L803 486 L812 486', COLD, 2.6) + pipe('M803 436 L803 432', WARM, 2);

  /* ---------- 13. Inverteres vezérlés ---------- */
  var inverter = '<rect x="706" y="328" width="106" height="26" rx="2" fill="#1f6b46" stroke="#0b2a1c" stroke-width="1.2"/>' +
    '<rect x="712" y="332" width="30" height="18" fill="#9aa4ae" stroke="#3a3f46"/>';
  for (var hf = 714; hf < 742; hf += 4) inverter += '<path d="M' + hf + ' 332 L' + hf + ' 350" stroke="#5d6672" stroke-width="1"' + NS + '/>';
  inverter += '<rect x="750" y="336" width="12" height="10" fill="#1d2024"/><rect x="768" y="336" width="18" height="10" fill="#1d2024"/>' +
    '<circle cx="798" cy="341" r="5" fill="#2a4a8a" stroke="#0b1a3a"/>' +
    '<path d="M760 354 L760 396" stroke="#d64545" stroke-width="1.6" stroke-dasharray="3 2"/>';

  var overlay =
    otx(212, 128, 'szűrő', 'end', 10.5) +
    otx(392, 74, 'elpárologtató', 'end', 10.5) + lead(394, 76, 372, 132) +
    otx(170, 210, 'ventilátor', 'end', 10.5) + lead(172, 206, 278, 204) +
    otx(170, 240, 'lamella', 'end', 10.5) + lead(172, 238, 222, 254) +
    otx(640, 268, 'csővezetékek', 'middle', 10.5) +
    otx(496, 548, 'kondenzvíz', 'start', 10.5) +
    otx(350, 446, 'távirányító', 'middle', 10.5) +
    otx(740, 540, 'kültéri egység', 'middle', 10.5);

  STUDIE.addModel({
    id: 'klima',
    title: 'Klímaberendezés',
    icon: '❄️',
    color: '#2f6fd0',
    category: 'Háztartás',
    keywords: 'klíma klímaberendezés légkondicionáló split klíma beltéri egység kültéri egység kompresszor kondenzátor elpárologtató expanziós szelep négyutas szelep hűtőkör hűtőközeg R32 inverter ventilátor keresztáramú ventilátor légszűrő kondenzvíz lamella távirányító hőszivattyú fűtés hűtés párátlanítás COP EER SEER Carrier Montreali jegyzőkönyv F-gáz air conditioner compressor condenser evaporator expansion valve refrigerant',
    summary: 'A klíma nem „gyártja” a hideget: a hőt egy zárt csőkörben keringő hűtőközeggel a szobából kiszállítja a szabadba. A hűtőközeg a beltéri hőcserélőben elpárolog, és közben hőt vesz fel; a kompresszor összesűríti, a kültéri hőcserélőben lecsapódik, és ott leadja a hőt. A legtöbb mai klíma fordítva is tud működni, és fűteni is képes.',
    scale: 'a beltéri egység kb. 80–90 cm széles, 30 cm magas; a kültéri egység kb. 70–90 cm széles és 30–50 kg; a csőkörben kb. 1 kg hűtőközeg kering',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Ha vizes kézzel kiállsz a szélbe, fázol: a párolgó víz **hőt von el** a bőrödtől. A klíma ugyanezt használja ki, csak zárt csőkörben, egy könnyen párolgó **hűtőközeggel**.\n\nA hűtőkör négy fő része: a beltéri **elpárologtató**, ahol a hideg hűtőközeg elpárolog, és hőt vesz fel a szoba levegőjéből; a kültéri **kompresszor**, amely a gázt összesűríti és felforrósítja; a kültéri **kondenzátor**, ahol a forró gáz lecsapódik, és leadja a hőt a kinti levegőnek; végül az **expanziós szelep**, ahol a nyomás hirtelen leesik, és a közeg újra lehűl. Ugyanígy működik a **hűtőszekrény** és a **hőszivattyú** is.\n\nA klíma közben **párátlanít** is: a hideg elpárologtatón a levegő párája lecsapódik, és a kondenzvízcsövön távozik. ⚠ A hűtőközeg-kör nyomás alatt áll – szerelni, tölteni csak képesített szakember szabad. A beltéri és a kinti hőmérséklet között ne legyen nagy különbség, és a szűrőt rendszeresen tisztítsd!',
    parts: [
      {
        id: 'belteri', z: 1, name: 'Beltéri egység háza és lamellája', svg: belteri, explode: [-10, 0], badge: [214, 168], en: 'indoor unit casing and louver',
        what: 'A falra szerelt beltéri egység **műanyag háza**. Felül a rácson szívja be a meleg szobalevegőt, alul a nyíláson fújja ki a lehűtöttet. A kifúvónyílásban lévő **lamella** (légterelő) motorral fordul: le-föl terelheti a levegőt, vagy lengve szétszórja. Hűtéskor érdemes **felfelé**, a mennyezet felé fújatni, mert a hideg levegő magától lesüllyed – így nem fúj közvetlenül senkire.',
        madeOf: 'Fröccsöntött **műanyag** házból, belül fém tartólemezből; a lamellák műanyagok, kis léptetőmotor mozgatja őket.',
        how: 'A beltéri egységet a fal felső részére, egy fém szerelőlapra akasztják. Fontos, hogy enyhén a kondenzvíz-kifolyó felé lejtsen, különben a víz kicsöpöghet a szobába.',
        uni: 'A beltéri egység légszállítása tipikusan néhány száz m³/óra; a kifúvás iránya és sebessége a hőkomfortot erősen befolyásolja (huzatérzet, a helyiség hőmérséklet-rétegződése). Fűtéskor a meleg levegő felszáll, ezért ilyenkor a lamellát lefelé állítják.',
        fact: 'A sok helyen „klímás megfázásnak” nevezett panaszok jó része a közvetlenül ránk fújó, nagyon hideg levegőtől és a kiszáradt nyálkahártyától ered – ezért jobb mérsékelt hőmérséklet és terelt légáram.'
      },
      {
        id: 'szuro', z: 5, name: 'Légszűrő', svg: szuro, explode: [-14, -22], badge: [228, 100], en: 'air filter',
        lesson: 'haztartas/energiatakarekossag',
        what: 'A beszívott levegő először egy finom **hálós szűrőn** halad át, amely felfogja a port, a szöszöket és a háziállatok szőrét. Így tiszta marad a hőcserélő, és tisztább levegő jut vissza a szobába. A szűrőt **rendszeresen ki kell venni és kimosni** – egy eltömődött szűrő miatt a klíma rosszabbul hűt, és több áramot fogyaszt.',
        madeOf: 'Műanyag keretre feszített finom **műanyag hálóból**; egyes készülékekben kiegészítő aktívszenes vagy finomszűrő is van.',
        how: 'Használat közben kb. 2–4 hetente érdemes a szűrőt kivenni, langyos vízzel kimosni, és megszárítva visszatenni. A hőcserélőt és a ventilátort évente szakember tisztítja fertőtlenítővel.',
        uni: 'Az eltömődés növeli a szűrő nyomásesését, csökkenti a légáramot; kisebb légáramnál romlik a hőátadás, csökken az elpárolgási hőmérséklet, és jegesedhet az elpárologtató – mindez rontja a fajlagos teljesítményt (EER).',
        fact: 'Egy régóta nem tisztított klíma szűrőjén és hőcserélőjén penész és baktériumok is megtelepedhetnek – ettől lehet a bekapcsoláskor érezhető dohos szag.'
      },
      {
        id: 'elparologtato', z: 4, name: 'Elpárologtató (beltéri hőcserélő)', svg: elparologtato, explode: [0, -10], badge: [292, 132], en: 'evaporator (indoor heat exchanger)',
        link: 'hutoszekreny',
        terms: ['kemia-bsc/fazisdiagram', 'kemia-bsc/entalpia'],
        lesson: 'fiz-alap/hotan',
        what: 'Vékony **alumíniumlemezek** (lamellák) sűrű sora, amelyeken **rézcsövek** kígyóznak át. A csövekben hideg, alacsony nyomású hűtőközeg **forr el**, és ehhez **hőt von el** a lamellák között átáramló szobalevegőtől – a levegő lehűl. A hideg lamellákon a levegő páratartalmának egy része **kicsapódik**, mint a hideg pohár oldalán: ezért párátlanít a klíma.',
        madeOf: '**Rézcsövekből** és rájuk préselt, vékony **alumínium lamellákból**, korrózió elleni bevonattal.',
        how: 'A csöveket a lamellakötegbe tolják, majd belülről kitágítják, hogy szorosan felfeküdjenek – így jó a hőátadás. A hajlatokat keményforrasztással kötik össze.',
        uni: 'Az elpárologtatóban a hűtőközeg állandó nyomáson, közel állandó hőmérsékleten forr; a felvett hő a párolgáshő: `Q̇ = ṁ·(h₁ − h₄)`. A kilépő gázt néhány fokkal túlhevítik, hogy a kompresszorba biztosan ne jusson folyadék. A levegőoldalon érzékelhető (hőmérséklet-) és latens (páralecsapódás) hő is elvonásra kerül; ezek arányát az érzékelhető hőtényező (SHR) adja.',
        fact: 'Egy nyári napon egy lakásklíma akár több liter vizet is „kiszed” a levegőből – ez folyik ki a kondenzvízcsövön.'
      },
      {
        id: 'ventilator_bel', z: 4, name: 'Keresztáramú ventilátor', svg: ventilator_bel, explode: [0, 14], badge: [342, 190], en: 'cross-flow (tangential) fan',
        what: 'Hosszú, henger alakú **lapátkerék**, amely a beltéri egység teljes szélességében fut végig. Felülről, a hőcserélőn át szívja be a levegőt, és alul, egy széles, lapos sugárban fújja ki. Halk, és egyenletes légáramot ad – ezért használják a keskeny falra szerelt egységekben.',
        madeOf: 'Sok keskeny, ívelt **műanyag lapátból** álló hengerből, amelyet egy kis, változtatható fordulatszámú **villanymotor** forgat.',
        how: 'A ventilátor sebességét a távirányítóval vagy automatikusan állítjuk; „csendes” üzemmódban lassabban forog, és kevésbé zúg.',
        uni: 'A keresztáramú (tangenciális) ventilátorban a levegő kétszer halad át a lapátsoron, a forgórész belsejében örvény alakul ki; nagy légszállítást ad kis nyomásemelés mellett, hosszú, keskeny kiömléssel. Zajszintje erősen függ a lapátszámtól és a ház geometriájától.',
        fact: 'A légfüggönyök – például bolti bejáratok fölött – is ilyen hosszú, henger alakú ventilátorokkal működnek.'
      },
      {
        id: 'kondenzviz', z: 5, name: 'Kondenzvíz-tálca és -cső', svg: kondenzviz, explode: [-12, 16], badge: [250, 224], en: 'condensate drain pan and hose',
        what: 'Az elpárologtatón lecsapódó víz cseppekben lefolyik egy **tálcába**, onnan pedig egy **csövön** a szabadba vagy a csatornába vezetik. Ha a cső eltömődik vagy megtörik, a víz a beltéri egységből a szobába csöpöghet.',
        madeOf: 'Műanyag tálcából és rugalmas **műanyag csőből**; ha nincs elég lejtés, kis kondenzvízszivattyút is beépítenek.',
        how: 'A csövet folyamatos lejtéssel kell vezetni. Fűtési üzemben a kültéri egységből is folyik víz, mert ott a hideg hőcserélőn csapódik ki a pára (és időnként a jég is leolvad róla).',
        uni: 'A lecsapódó víz mennyisége a levegő be- és kilépő abszolút nedvességtartalmának különbségéből (`ṁ_víz = ṁ_levegő·(x₁ − x₂)`) számolható, ami a Mollier-féle h–x diagramon jól követhető.',
        fact: 'A kondenzvíz desztillálthoz hasonlóan kevés ásványi anyagot tartalmaz, de inni nem szabad, mert a hőcserélőről baktériumokat és szennyeződést moshat le.'
      },
      {
        id: 'vezerlo', z: 5, name: 'Vezérlőpanel és távirányító', svg: vezerlo, explode: [-12, 12], badge: [362, 360], en: 'control board and remote control',
        terms: ['szabalyozas/visszacsatolas', 'szabalyozas/alapjel-hibajel'],
        what: 'A **távirányítóval** állítod be a kívánt hőmérsékletet és az üzemmódot (hűtés, fűtés, párátlanítás, ventilátor). A jel infravörös fénnyel jut a beltéri egység **vezérlőpaneljére**, amely egy hőmérséklet-érzékelővel méri a beszívott levegőt, és ennek alapján utasítja a kültéri egységet: hűtsön erősebben vagy gyengébben.',
        madeOf: 'Nyomtatott áramköri lapból, mikrovezérlőből, hőmérséklet-érzékelőkből (termisztorokból) és infravörös vevőből; a távirányító elemmel működik.',
        how: 'A vezérlés folyamatosan összeveti a mért és a kívánt hőmérsékletet; minél nagyobb a különbség, annál nagyobb teljesítményt kér. Sok mai klíma már wifin, telefonos alkalmazással is irányítható.',
        uni: 'Visszacsatolt szabályozás: az alapjel és a mért hőmérséklet különbsége (hibajel) alapján a vezérlő (gyakran PI-jellegű algoritmus) határozza meg a kompresszor fordulatszámát, a ventilátor sebességét és az expanziós szelep nyitását. A régi, nem inverteres gépek kétállású (be/ki) szabályozással dolgoztak.',
        fact: 'Minden fok számít: ha hűtéskor 1 °C-kal magasabbra állítod a klímát, a fogyasztás nagyságrendileg néhány százalékkal csökken.'
      },
      {
        id: 'csovek', z: 2, name: 'Hűtőközeg-csövek', svg: csovek, explode: [0, 0], badge: [652, 238], en: 'refrigerant lines (liquid and suction line)',
        lesson: 'hoszivattyu/hutokozegek',
        what: 'Két **rézcső** köti össze a beltéri és a kültéri egységet a falon át. A **vékonyabb** csőben (folyadékvezeték) a hűtőközeg folyadékként vagy hideg keverékként megy befelé, a **vastagabb** csőben (gázvezeték) gázként jön vissza a kompresszorhoz. A vastag csövet **hőszigetelés** borítja, hogy ne vegyen fel hőt, és ne csöpögjön róla a lecsapódó pára.',
        madeOf: 'Lágy, hajlítható **rézcsövekből**, habszigeteléssel; a végeiken peremezett (holland anyás) csatlakozás vagy forrasztás.',
        how: 'Szereléskor a csöveket vákuumszivattyúval kiszívják, hogy ne maradjon bennük levegő és nedvesség, csak utána engedik bele a hűtőközeget. A hűtőközeggel töltött kört csak **F-gáz-képesítéssel** rendelkező szakember szerelheti.',
        uni: 'A csővezeték nyomásesése és hőfelvétele rontja a körfolyamatot: a szívóvezeték nyomásesése csökkenti a kompresszor szívónyomását és így a hűtőteljesítményt; hosszú csőnél kiegészítő töltet kell. A hűtőközeg (pl. R32) globális felmelegítő potenciálja (GWP) kb. 675, a korábbi R410A-é kb. 2090 – ezért és a kisebb töltet miatt tértek át rá.',
        fact: 'A klímacsövek hosszának is van korlátja: ha túl messze van a kültéri egység, a hűtőteljesítmény csökken, és több hűtőközeget kell betölteni.'
      },
      {
        id: 'kompresszor', z: 4, name: 'Kompresszor', svg: kompresszor, explode: [0, 16], badge: [744, 424], en: 'compressor (rotary or scroll)',
        link: 'villanymotor',
        terms: ['fizika-bsc/elso-fotetel', 'fizika-bsc/idealis-gaz'],
        lesson: 'hoszivattyu/hutokor',
        what: 'A klíma „szíve” a kültéri egységben. A beltérből visszatérő **hűvös, alacsony nyomású gázt** beszívja és erősen **összesűríti**. Ahogy egy biciklipumpa is felmelegszik pumpálás közben, a sűrített gáz is **forró** lesz – melegebb a kinti levegőnél, ezért a kondenzátorban le tudja adni a hőjét. A kompresszor mellett egy kis tartály (folyadékleválasztó) gondoskodik róla, hogy csak gáz jusson bele.',
        madeOf: 'Hermetikusan zárt **acélházban** egy villanymotor és egy forgódugattyús vagy spirálkompresszor (scroll) dolgozik, olajjal kenve.',
        how: 'A kompresszort a gyárban hegesztett, zárt házba építik, így a hűtőközeg nem szivároghat el a tengely mellett. A ház alján olaj van, amely a hűtőközeggel együtt kering.',
        uni: 'Ideális esetben a sűrítés izentropikus: `w = h₂ − h₁`. A tényleges kompresszor izentropikus hatásfoka kb. 0,6–0,75. A nyomásviszony hűtéskor kb. 3–4 (pl. R32-vel kb. 9 bar szívó- és 28 bar nyomóoldali abszolút nyomás). A COP = Q̇_hűtés / P_villamos; az elméleti felső korlát a Carnot-érték `T_hideg/(T_meleg − T_hideg)`.',
        fact: 'A kompresszor zümmögése a kültéri egység fő zaja – ezért nem mindegy, hová szerelik: a szomszéd hálószobája alá nem ideális.'
      },
      {
        id: 'negyutas', z: 5, name: 'Négyutas szelep', svg: negyutas, explode: [0, -14], badge: [716, 378], en: 'four-way reversing valve',
        link: 'hoszivattyu',
        what: 'Ez a szelep teszi lehetővé, hogy a klíma **fűteni** is tudjon. Egy elektromágnes átkapcsolásával **megfordítja** a hűtőközeg áramlását: fűtéskor a forró gáz nem a kültéri, hanem a **beltéri** hőcserélőbe megy, és ott adja le a hőt, a kültéri hőcserélő pedig a hideg kinti levegőből veszi fel. Ilyenkor a klíma **levegő–levegő hőszivattyúként** működik.',
        madeOf: '**Sárgaréz** szelepházból, benne csúszó tolattyúval, rajta egy kis vezérlőszelep és mágnestekercs.',
        how: 'Fűtés közben a kültéri hőcserélő nagyon hideg lesz, és ráfagyhat a pára. Ilyenkor a klíma időnként rövid időre „leolvasztó” üzemre vált: a szelep visszakapcsol, és a forró gáz leolvasztja a jeget.',
        uni: 'A négyutas szelep a kompresszor nyomó- és szívóoldalát cseréli fel a két hőcserélő között; a tolattyút maga a nyomáskülönbség mozgatja, amelyet a mágnesszelepes vezérlőszelep irányít. Fűtéskor a COP a kinti hőmérséklet csökkenésével romlik, mert nő a hőmérséklet-különbség, amelyen át a hőt „szivattyúzni” kell.',
        fact: 'Egy modern klíma enyhe téli időben 1 kWh áramból 3–4 kWh hőt is a lakásba tud juttatni – sokkal többet, mint egy ugyanennyi áramot fogyasztó villanyhősugárzó.'
      },
      {
        id: 'kondenzator', z: 2, name: 'Kondenzátor (kültéri hőcserélő)', svg: kondenzator, explode: [0, 0], badge: [516, 340], en: 'condenser (outdoor heat exchanger)',
        terms: ['fizika-bsc/entropia', 'kemia-bsc/fazisdiagram'],
        what: 'A kültéri egység nagy hőcserélője, ugyanúgy rézcsövekből és alumíniumlamellákból, mint a beltéri. Ide érkezik a kompresszorból a **forró, nagy nyomású gáz**. A ventilátor a kinti levegőt fújja át a lamellákon, a gáz lehűl és **lecsapódik** (kondenzál) – folyadékká válik, és közben leadja azt a hőt, amelyet bent a szobából felvett, plusz a kompresszor munkáját. Ezért fúj **meleg levegőt** a kültéri egység.',
        madeOf: '**Rézcsövekből** és **alumínium lamellákból**; tengerparton korrózióálló bevonattal.',
        how: 'A kondenzátornak szabad levegőáramlás kell: ha a kültéri egységet bezsúfolják, vagy a lamellák eltömődnek levelekkel, porral, a klíma rosszabbul hűt és többet fogyaszt.',
        uni: 'A kondenzátorban leadott hő `Q̇_k = Q̇_e + P_kompresszor` (az első főtétel szerint). A kondenzációs hőmérséklet néhány fokkal (kb. 8–15 K) a külső levegőé fölött van; a kilépő folyadékot kissé utóhűtik (subcooling), hogy az expanziós szelep előtt ne legyen benne gőzbuborék.',
        fact: 'Hőhullám idején a kondenzátor nehezebben adja le a hőt, ezért a klíma hatásfoka a legnagyobb melegben a legrosszabb.'
      },
      {
        id: 'ventilator_kul', z: 3, name: 'Axiális ventilátor', svg: ventilator_kul, explode: [-16, 0], badge: [596, 410], en: 'axial fan (outdoor unit)',
        what: 'A nagy, légcsavarszerű **ventilátor** a kültéri egység hőcserélőjén át fújja a kinti levegőt, hogy az gyorsan elvigye a hőt. Elöl egy **védőrács** óvja, hogy ne nyúlhasson bele senki. Az inverteres gépekben a fordulatszáma is változik a hőmérséklettől függően.',
        madeOf: 'Műanyag lapátkerékből és egy kis villanymotorból (gyakran egyenáramú, változtatható fordulatú motor), fém védőráccsal.',
        how: 'A lapátok alakját úgy tervezik, hogy minél halkabban mozgassanak sok levegőt – a kültéri egység zajának egy része innen ered.',
        uni: 'Az axiális ventilátor nagy térfogatáramot ad kis nyomásemeléssel; a ventilátortörvények szerint a térfogatáram a fordulatszámmal, a nyomás annak négyzetével, a felvett teljesítmény a köbével arányos – ezért a fordulatszám kis csökkentése jelentős energiamegtakarítást hoz.',
        fact: 'Soha ne dugj semmit a ventilátor rácsán át: a lapátok forgás közben alig látszanak, de komoly sérülést okozhatnak.'
      },
      {
        id: 'expanzios', z: 5, name: 'Expanziós szelep', svg: expanzios, explode: [16, 10], badge: [826, 420], en: 'electronic expansion valve (EEV)',
        link: 'hutoszekreny',
        what: 'A kondenzátorból kilépő **meleg, nagy nyomású folyadék** egy szűk szelepen préselődik át. Utána a nyomás hirtelen leesik, a folyadék egy része azonnal **elforr**, és ettől az egész közeg **erősen lehűl** – mint amikor a spraydobozból kiáramló gáz hidegnek érződik. Ez a hideg keverék megy a beltéri elpárologtatóba. A mai klímákban a szelepet egy kis **léptetőmotor** nyitja-zárja pontosan.',
        madeOf: '**Sárgaréz** szeleptestből, tűszeleppel, rajta léptetőmotor-tekerccsel (elektronikus expanziós szelep); régebbi gépekben egyszerű **kapilláriscső**.',
        how: 'A vezérlés az elpárologtató kilépő gázának hőmérsékletéből és nyomásából számolja ki, mennyire kell nyitni a szelepet, hogy éppen annyi hűtőközeg jusson be, amennyi el is tud párologni.',
        uni: 'A fojtás közel állandó entalpiájú (izentalpikus, `h₃ = h₄`) folyamat: a nyomásesés során a közeg a nedves gőz tartományba kerül, a gőzhányad nő, a hőmérséklet a telítési hőmérsékletre csökken. A szelep a túlhevítést szabályozza: túl kicsi túlhevítés folyadék-visszaáramlást, túl nagy rossz hőcserélő-kihasználást okoz.',
        fact: 'A hűtőszekrényekben gyakran egy hajszálvékony, hosszú rézcső – a kapilláriscső – végzi ugyanezt a feladatot, mozgó alkatrész nélkül.'
      },
      {
        id: 'inverter', z: 5, name: 'Inverteres vezérlés', svg: inverter, explode: [0, -16], badge: [762, 312], en: 'inverter drive (variable-speed control)',
        terms: ['e-mobilitas/inverter', 'e-mobilitas/pwm'],
        what: 'A régi klímák kompresszora csak **be- vagy kikapcsolt**: teljes erővel ment, amíg el nem érte a beállított hőmérsékletet, aztán leállt. Az **inverteres** klíma elektronikája a kompresszor motorjának **fordulatszámát** folyamatosan változtatja: eleinte gyorsan hűt, aztán lassan, de egyenletesen tartja a hőmérsékletet. Ez **halkabb**, kényelmesebb, és kevesebb áramot fogyaszt.',
        madeOf: 'Nyomtatott áramköri lapból, nagy teljesítményű **félvezető kapcsolókból** (tranzisztorokból) és mikrovezérlőből, a hőt elvezető alumínium **hűtőbordával**.',
        how: 'Az inverter a hálózati váltakozó áramot először egyenárammá alakítja, majd a tranzisztorok gyors kapcsolgatásával változtatható frekvenciájú áramot állít elő a motornak.',
        uni: 'A változtatható fordulatszámú hajtás PWM-mel előállított, változó frekvenciájú és feszültségű táplálást ad (gyakran állandómágneses szinkronmotorhoz). Részterhelésen a kisebb hőmérséklet-különbségek miatt a COP nő, ezért a szezonális mutatók (SEER, SCOP) inverteres gépeknél jóval kedvezőbbek. Az egyenirányító bemenet felharmonikusait aktív teljesítménytényező-javítás csökkenti.',
        fact: 'Az inverteres klímák az 1980-as években jelentek meg Japánban, ma pedig szinte minden új lakásklíma ilyen.'
      },
      {
        id: 'kulteri', z: 1, name: 'Kültéri egység háza és konzolja', svg: kulteri, explode: [0, 10], badge: [660, 500], en: 'outdoor unit casing and wall bracket',
        what: 'A kültéri egység **fémháza** véd az esőtől és a naptól, és két részre oszlik: a nagyobb részben a ventilátor és a kondenzátor van, a kisebben – egy válaszfal mögött – a kompresszor és az elektronika. Az egység **konzolon** áll a falon vagy a földön, rezgéscsillapító lábakon.',
        madeOf: 'Festett, horganyzott **acéllemezből**; a konzol acélból, gumi rezgéscsillapítókkal.',
        how: 'A kültéri egységet úgy kell elhelyezni, hogy körülötte szabadon áramolhasson a levegő, és a ventilátor ne a saját meleg levegőjét szívja vissza. Árnyékos helyen jobban működik.',
        uni: 'A szerkezeti rezgések (kompresszor, ventilátor) a konzolon át a falba juthatnak, és testhangként terjedhetnek; a rugalmas ágyazás sajátfrekvenciáját a gerjesztő frekvenciák alá kell hangolni. A kültéri egység zajkibocsátására települési és szomszédjogi előírások vonatkoznak.',
        fact: 'A kültéri egység teteje ne legyen virágtartó vagy polc: a meleg levegőt felfelé is kifújhatja, és a lehulló tárgyak megsérthetik.'
      }
    ],
    uni: {
      text: 'A klíma **gőzkompressziós hűtőkörfolyamat** (fordított Rankine-körfolyamat): 1→2 izentropikus sűrítés a kompresszorban, 2→3 hőleadás és kondenzáció (állandó nagy nyomáson), 3→4 izentalpikus fojtás az expanziós szelepben, 4→1 hőfelvétel és elpárolgás (állandó kis nyomáson). A log p–h diagramon a hűtőteljesítmény `Q̇_e = ṁ(h₁ − h₄)`, a kompresszor teljesítménye `P = ṁ(h₂ − h₁)/η`.\n\n**Hatékonyság:** `EER = Q̇_e / P` (hűtés), `COP = Q̇_k / P` (fűtés); az elméleti határ a Carnot-érték `T_e/(T_k − T_e)` (kelvinben). Pl. T_e = 278 K (5 °C) és T_k = 318 K (45 °C) esetén ≈ 7; a valós gépek ennek kb. 40–55%-át érik el. A szezonális mutatók (SEER, SCOP) a változó külső hőmérséklet és a részterhelés figyelembevételével adják meg az éves átlagot.\n\n**Pszichrometria:** az elpárologtatón a levegő harmatpont alá hűl, ezért az érzékelhető mellett latens hőt is elvon (párátlanítás); ezt a Mollier-féle h–x diagram írja le.\n\n**Hűtőközegek:** a CFC-ket (ózonkárosítás) a Montreali jegyzőkönyv kivezette; a HFC-k magas GWP-je miatt a Kigali-módosítás és az EU F-gáz rendelete fokozatos kivezetést ír elő. A trend az alacsony GWP-jű közegek (R32, R290 – propán, R744 – CO₂) felé mutat, amelyeknél a gyúlékonyság vagy a nagy nyomás új műszaki követelményeket támaszt.',
      terms: ['fizika-bsc/elso-fotetel', 'fizika-bsc/entropia', 'fizika-bsc/carnot-korfolyamat', 'kemia-bsc/entalpia', 'kemia-bsc/fazisdiagram', 'e-mobilitas/inverter']
    },
    steps: [
      { icon: '📱', title: '1. Beállítod a hőmérsékletet', text: 'A **távirányítón** pl. 25 °C-ot választasz. A **vezérlőpanel** méri a szoba levegőjét, és utasítja a kültéri egység **inverterét**, hogy indítsa a kompresszort.', parts: ['vezerlo', 'inverter'] },
      { icon: '🗜️', title: '2. Sűrítés: forró gáz', text: 'A **kompresszor** összesűríti a hűtőközeg-gázt, amely ettől felforrósodik. A **négyutas szelep** hűtés üzemben a kondenzátor felé engedi.', parts: ['kompresszor', 'negyutas'] },
      { icon: '🌡️', title: '3. Hőleadás kint', text: 'A **kondenzátorban** a forró gáz lehűl és folyadékká csapódik le; a hőt az **axiális ventilátor** fújja ki a szabadba. Ezért meleg a kültéri egység előtt.', parts: ['kondenzator', 'ventilator_kul', 'kulteri'] },
      { icon: '💨', title: '4. Nyomásesés: lehűlés', text: 'Az **expanziós szelepen** átpréselődve a folyadék nyomása leesik, egy része elforr, és a közeg erősen lehűl. A vékonyabb **csövön** megy be a lakásba.', parts: ['expanzios', 'csovek'] },
      { icon: '❄️', title: '5. Hőfelvétel bent', text: 'A **ventilátor** a **szűrőn** át beszívja a meleg szobalevegőt, és átfújja az **elpárologtatón**. A hideg hűtőközeg elforr, hőt von el – a levegő lehűl.', parts: ['ventilator_bel', 'szuro', 'elparologtato'] },
      { icon: '💧', title: '6. Párátlanítás', text: 'A hideg lamellákon kicsapódó pára a **tálcába** csöpög, és a **kondenzvízcsövön** távozik. A lehűtött, szárazabb levegőt a **lamella** a szobába tereli.', parts: ['kondenzviz', 'belteri'] },
      { icon: '🔁', title: '7. A kör bezárul', text: 'Az elpárolgott, hűvös gáz a vastag, szigetelt **csövön** visszajut a **kompresszorhoz**, és minden kezdődik elölről – percenként sokszor.', parts: ['csovek', 'kompresszor'] }
    ],
    history: [
      { year: '1851', text: 'John **Gorrie** amerikai orvos szabadalmat kap egy jéggyártó gépre, amellyel lázas betegei kórtermét akarta hűteni.' },
      { year: '1902', text: 'Willis **Carrier** egy brooklyni nyomdában megépíti az első modern légkondicionáló berendezést – elsősorban azért, hogy a páratartalmat szabályozza, és a papír ne vetemedjen.' },
      { year: '1906', text: 'Stuart **Cramer** textilgyári mérnök használja először az „air conditioning” (légkondicionálás) kifejezést.' },
      { year: '1920–1930-as évek', text: 'A légkondicionálás megjelenik a mozikban és az áruházakban; a nyári „kasszasikerfilmek” részben a hűvös mozitermeknek köszönhetik népszerűségüket.' },
      { year: '1930', text: 'Bemutatják a **freont** (CFC-12), a nem gyúlékony, nem mérgező hűtőközeget – később kiderül, hogy károsítja az ózonréteget.' },
      { year: '1980-as évek', text: 'Japánban megjelennek az **inverteres** klímák, amelyek változtatható fordulatszámmal, takarékosabban dolgoznak.' },
      { year: '1987', text: 'A **Montreali jegyzőkönyv** elrendeli az ózonkárosító hűtőközegek fokozatos betiltását.' },
      { year: '2016', text: 'A **Kigali-módosítás** az erős üvegházhatású HFC-hűtőközegek visszaszorítását is előírja; az új klímák egyre inkább alacsony GWP-jű közeggel (pl. R32) készülnek.' }
    ],
    quiz: [
      { q: 'Hol veszi fel a hűtőközeg a hőt a szoba levegőjéből?', options: ['A beltéri elpárologtatóban', 'A kültéri kondenzátorban', 'A kompresszor villanymotorjának tekercsében', 'A távirányító elemében'], answer: 0, explain: 'A beltéri hőcserélőben (elpárologtató) a hideg hűtőközeg elforr, és közben hőt von el az átáramló szobalevegőtől.' },
      { q: 'Miért fúj meleg levegőt a kültéri egység nyáron?', options: ['Ott adja le a szobából elvitt hőt', 'Mert a kompresszor fűtőszálat tartalmaz', 'Mert a napfény felmelegíti a burkolatát', 'Mert ott ég el a hűtőközeg egy része'], answer: 0, explain: 'A klíma a hőt kiszállítja: a kondenzátorban a forró hűtőközeg lecsapódik, és a szobából felvett hőt (plusz a kompresszor munkáját) a kinti levegőnek adja át.' },
      { q: 'Mi történik a hűtőközeggel az expanziós szelepen áthaladva?', options: ['Leesik a nyomása, és lehűl', 'Felforrósodik, és megnő a nyomása', 'Kiszűrődik belőle a por és a pára', 'Árammá alakul, és táplálja a motort'], answer: 0, explain: 'A szűk szelepen a nyomás hirtelen leesik, a folyadék egy része elforr, és az egész közeg erősen lehűl.' },
      { q: 'Miért csöpög víz a klíma kondenzvízcsövéből?', options: ['A levegő párája a hideg lamellákon lecsapódik', 'A hűtőközeg egy része lassan vízzé alakul át a csőben', 'Az eső befolyik a beltéri egységbe', 'A kompresszor olaja kicsapódik és lefolyik'], answer: 0, explain: 'Ahogy a hideg pohár oldalán, a hideg elpárologtatón is kicsapódik a levegő páratartalma – ezért párátlanít a klíma.' },
      { q: 'Mit tesz lehetővé a négyutas szelep?', options: ['Hogy a klíma fűteni is tudjon', 'Hogy négy szobát hűtsön egyszerre', 'Hogy a kondenzvíz négy irányba folyjon', 'Hogy kevesebb hűtőközeg kelljen bele'], answer: 0, explain: 'A négyutas szelep megfordítja a hűtőközeg áramlását: ilyenkor a beltéri hőcserélő ad le hőt, és a klíma hőszivattyúként fűt.' },
      { q: 'Miért takarékosabb az inverteres klíma?', options: ['Változtatja a kompresszor fordulatszámát', 'Napelem van a kültéri egység tetején', 'Nincs benne kompresszor, csak egy nagy ventilátor', 'Csak éjszaka, olcsó árammal működik'], answer: 0, explain: 'Az inverter folyamatosan szabályozza a kompresszor fordulatszámát, így nem kell állandóan teljes erővel be- és kikapcsolnia.' },
      { q: 'Miért kell rendszeresen kimosni a beltéri egység légszűrőjét?', options: ['Az eltömődött szűrő rontja a hűtést', 'Hogy a hűtőközeg ne szökjön el a csövekből', 'Hogy a kompresszor halkabb legyen', 'Mert a szűrő maga termeli a hideget'], answer: 0, explain: 'A poros szűrőn kevesebb levegő jut át, a klíma rosszabbul hűt, többet fogyaszt, és a hőcserélő is gyorsabban szennyeződik.' },
      { q: 'Kb. mennyi hőt szállít ki egy jó klíma 1 kWh elhasznált áramért?', options: ['Kb. 3–4 kWh-t', 'Kb. 0,1 kWh-t', 'Pontosan 1 kWh-t', 'Kb. 100 kWh-t'], answer: 0, explain: 'A klíma nem hőt termel, hanem szállít, ezért 1 kWh áramért több kWh hőt mozgat át – ez az EER/COP értéke, jellemzően 3–4 vagy több.' }
    ]
  });
})();
