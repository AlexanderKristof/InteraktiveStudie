/* Modell: szertartályos gőzmozdony (általános, 1-3-1 jellegű tengelyelrendezés) – oldalnézet, balra halad.
 * A kazán és a tűzszekrény oldala felvágva: látszanak a füstcsövek, a víz és a gőztér, a tűz és a rostély.
 * Jobbra fent a kettős működésű gőzhenger vázlata, lent a gőz útja és egy adatdoboz. Vázlatos, nem méretarányos rajz. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function lead(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#7f8db0" stroke-width="1"' + NS + '/><circle cx="' + x2 + '" cy="' + y2 + '" r="2" fill="#7f8db0"' + NS + '/>'; }
  function rod(x1, y1, x2, y2, w, col) {
    var d = 'M' + f(x1) + ' ' + f(y1) + ' L' + f(x2) + ' ' + f(y2);
    return '<path d="' + d + '" stroke="#15181b" stroke-width="' + f(w + 2.4) + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" stroke="' + (col || 'url(#gm-steel)') + '" stroke-width="' + w + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" stroke="rgba(255,255,255,.45)" stroke-width="' + f(Math.max(0.8, w * 0.25)) + '" stroke-linecap="round" transform="translate(0 -' + f(w * 0.2) + ')"' + NS + '/>';
  }
  function pin(x, y, r) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + r + '" fill="#c9d0d8" stroke="#15181b" stroke-width="1.2"/><circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * 0.4) + '" fill="#3a3f46"' + NS + '/>'; }
  function arrow(x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + f(x2 - h * Math.cos(a - 0.45)) + ' ' + f(y2 - h * Math.sin(a - 0.45)) + ' L' + x2 + ' ' + y2 + ' L' + f(x2 - h * Math.cos(a + 0.45)) + ' ' + f(y2 - h * Math.sin(a + 0.45)) + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  }
  /* küllős kerék ellensúllyal; a = a forgattyúcsap szöge (fok) */
  function wheel(cx, cy, r, a, cw) {
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#1d2024" stroke="#000" stroke-width="1.2"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + f(r - 5) + '" fill="#b3261e" stroke="#5a0f0a" stroke-width="1"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + f(r - 9) + '" fill="#2a2e33"/>';
    var n = r > 30 ? 14 : 8;
    for (var i = 0; i < n; i++) {
      var t = i / n * 2 * Math.PI;
      s += '<path d="M' + cx + ' ' + cy + ' L' + f(cx + (r - 9) * Math.cos(t)) + ' ' + f(cy + (r - 9) * Math.sin(t)) + '" stroke="#b3261e" stroke-width="' + (r > 30 ? 3.4 : 2.6) + '"/>';
    }
    if (cw) {   // ellensúly a csappal szemben
      var b = (a + 180) * Math.PI / 180, w = 0.75;
      s += '<path d="M' + f(cx + (r - 9) * Math.cos(b - w)) + ' ' + f(cy + (r - 9) * Math.sin(b - w)) + ' A' + (r - 9) + ' ' + (r - 9) + ' 0 0 1 ' + f(cx + (r - 9) * Math.cos(b + w)) + ' ' + f(cy + (r - 9) * Math.sin(b + w)) + ' Q' + f(cx + 10 * Math.cos(b)) + ' ' + f(cy + 10 * Math.sin(b)) + ' ' + f(cx + (r - 9) * Math.cos(b - w)) + ' ' + f(cy + (r - 9) * Math.sin(b - w)) + ' Z" fill="#8e1d16" stroke="#3a0a06" stroke-width=".8"/>';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r > 30 ? 9 : 6) + '" fill="#c9d0d8" stroke="#15181b" stroke-width="1.2"/>' +
      '<path d="M' + f(cx - r * 0.7) + ' ' + f(cy - r * 0.72) + ' A' + r + ' ' + r + ' 0 0 1 ' + f(cx + r * 0.3) + ' ' + f(cy - r * 0.95) + '" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"' + NS + '/>';
    return s;
  }

  var defs = '<defs>' +
    '<linearGradient id="gm-boiler" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5560"/><stop offset=".3" stop-color="#2c343c"/><stop offset=".75" stop-color="#1a1f24"/><stop offset="1" stop-color="#0d1013"/></linearGradient>' +
    '<linearGradient id="gm-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef2f5"/><stop offset=".5" stop-color="#a9b3be"/><stop offset="1" stop-color="#5d6672"/></linearGradient>' +
    '<linearGradient id="gm-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc3ea"/><stop offset="1" stop-color="#3f7fb8"/></linearGradient>' +
    '<linearGradient id="gm-steam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f6f9"/><stop offset="1" stop-color="#cfdbe6"/></linearGradient>' +
    '<radialGradient id="gm-fire" cx="50%" cy="80%" r="70%"><stop offset="0" stop-color="#fff3a0"/><stop offset=".45" stop-color="#ffab2e"/><stop offset="1" stop-color="#c8361a"/></radialGradient>' +
    '<linearGradient id="gm-brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a6a12"/><stop offset=".4" stop-color="#f2cf6a"/><stop offset="1" stop-color="#a8761a"/></linearGradient>' +
    '<linearGradient id="gm-cab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4a3e"/><stop offset="1" stop-color="#1f2a22"/></linearGradient>' +
    '<linearGradient id="gm-coal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4f55"/><stop offset="1" stop-color="#121417"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér: füst, sínek, alváz, henger-ábra, adatdoboz, a gőz útja ---------- */
  var inset = '<g' + NS + '><rect x="606" y="12" width="244" height="180" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    // tolattyúszekrény
    '<rect x="636" y="66" width="150" height="26" rx="3" fill="#c9d0d8" stroke="#3a3f46"/>' +
    '<path d="M686 72 L736 72 L742 92 L680 92 Z" fill="#7a8592" stroke="#2a2e33"/>' +
    '<path d="M700 92 L722 92 L722 80 L700 80 Z" fill="#c9d0d8" stroke="#2a2e33" stroke-width=".8"/>' +
    // henger
    '<rect x="636" y="92" width="150" height="56" rx="4" fill="#d9dee4" stroke="#3a3f46" stroke-width="1.4"/>' +
    '<rect x="642" y="98" width="138" height="44" fill="#eef2f5" stroke="#9aa4ae"/>' +
    '<path d="M650 92 L650 98 L664 98 L664 92 M758 92 L758 98 L772 98 L772 92" fill="#eef2f5" stroke="#9aa4ae"/>' +
    '<rect x="642" y="98" width="54" height="44" fill="rgba(240,120,90,.35)"/>' +
    '<rect x="696" y="98" width="16" height="44" fill="#6b7380" stroke="#2a2e33"/>' +
    '<rect x="712" y="117" width="128" height="7" fill="#c9d0d8" stroke="#2a2e33" stroke-width=".8"/>' +
    '<rect x="828" y="110" width="12" height="20" rx="2" fill="#9aa4ae" stroke="#2a2e33"/></g>' +
    arrow(660, 56, 660, 104, '#d64545', 2.4) + arrow(708, 132, 760, 132, '#d64545', 2.4) +
    arrow(766, 104, 766, 52, '#7f8db0', 2.4) + arrow(712, 84, 712, 56, '#7f8db0', 2) +
    txt(616, 30, 'Kettős működésű gőzhenger', 'lbl', ' font-size="12"') +
    txt(616, 48, 'friss gőz', 'lbl-muted', ' font-size="10.5"') + txt(776, 48, 'fáradt gőz', 'lbl-muted', ' font-size="10.5" text-anchor="middle"') +
    txt(704, 164, 'a dugattyú', 'lbl-muted', ' font-size="10.5" text-anchor="middle"') +
    txt(704, 178, 'jobbra halad', 'lbl-muted', ' font-size="10.5" text-anchor="middle"') +
    txt(814, 148, 'rúd', 'lbl-muted', ' font-size="10.5" text-anchor="middle"');

  var backdrop = defs +
    txt(14, 24, 'Gőzmozdony – oldalnézet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'a kazán és a tűzszekrény oldala felvágva', 'lbl-muted') +
    // füst és gőz a kémény fölött
    '<g' + NS + ' opacity=".55">' +
    '<circle cx="100" cy="138" r="14" fill="#9aa4ae"/><circle cx="122" cy="122" r="18" fill="#a9b3be"/><circle cx="152" cy="110" r="20" fill="#b9c2cc"/><circle cx="190" cy="102" r="22" fill="#c9d0d8"/><circle cx="230" cy="98" r="18" fill="#d9dee4"/></g>' +
    inset +
    // sínek és talpfák
    '<path d="M0 438 L860 438" stroke="#6b5a48" stroke-width="10"' + NS + '/>' +
    '<path d="M0 432 L860 432" stroke="#9aa4ae" stroke-width="5"' + NS + '/>';
  for (var sx = 8; sx < 860; sx += 34) backdrop += '<rect x="' + sx + '" y="436" width="20" height="6" fill="#4a3a2a"' + NS + '/>';
  backdrop +=
    // alváz és futólemez
    '<path d="M60 306 L600 306 L600 314 L60 314 Z" fill="#2a2e33" stroke="#111"' + NS + '/>' +
    '<path d="M150 314 L560 314 L560 356 L150 356 Z" fill="#1d2024"' + NS + '/>' +
    '<rect x="40" y="326" width="22" height="40" fill="#b3261e" stroke="#3a0a06"' + NS + '/>' +
    '<rect x="26" y="334" width="16" height="8" fill="#9aa4ae" stroke="#2a2e33"' + NS + '/><rect x="26" y="352" width="16" height="8" fill="#9aa4ae" stroke="#2a2e33"' + NS + '/>' +
    '<rect x="20" y="330" width="8" height="16" rx="3" fill="#3a3f46"' + NS + '/><rect x="20" y="348" width="8" height="16" rx="3" fill="#3a3f46"' + NS + '/>' +
    '<rect x="598" y="352" width="16" height="10" fill="#2a2e33"' + NS + '/>' +
    // adatdoboz
    '<g' + NS + '><rect x="10" y="452" width="230" height="98" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(20, 471, 'Egy nagy gőzmozdony (kb.)', 'lbl', ' font-size="12"') +
    txt(20, 488, 'kazánnyomás: kb. 12–16 bar', 'lbl-muted', ' font-size="11"') +
    txt(20, 503, 'túlhevített gőz: kb. 300–400 °C', 'lbl-muted', ' font-size="11"') +
    txt(20, 518, 'hatásfok: többnyire 10% alatt', 'lbl-muted', ' font-size="11"') +
    txt(20, 533, 'vízfogyasztás: óránként tonnák', 'lbl-muted', ' font-size="11"') + '</g>' +
    '<g' + NS + '><rect x="256" y="452" width="594" height="98" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(266, 471, 'A gőz útja', 'lbl', ' font-size="12"') +
    txt(266, 490, 'tűz a tűzszekrényben → forró füstgáz a füstcsövekben → a víz forr a kazánban →', 'lbl-muted', ' font-size="11"') +
    txt(266, 507, 'gőz a gőzdómban → szabályozó → túlhevítő → tolattyú → henger: a gőz tolja a dugattyút →', 'lbl-muted', ' font-size="11"') +
    txt(266, 524, 'dugattyúrúd → keresztfej → hajtórúd → forgattyúcsap → a kerék forog;', 'lbl-muted', ' font-size="11"') +
    txt(266, 541, 'a fáradt gőz a kéményen át távozik, és huzatot csinál a tűznek', 'lbl-muted', ' font-size="11"') + '</g>';

  /* ---------- Geometria: kerekek és a hajtómű ---------- */
  var WY = 384, WR = 46, CR = 26, CA = 150;                // hajtókerekek középvonala, sugara, forgattyúsugár, csapszög
  var WX = [210, 310, 410];
  function cpin(x) { return [x + CR * Math.cos(CA * Math.PI / 180), WY + CR * Math.sin(CA * Math.PI / 180)]; }
  var MAIN = cpin(310), XH = [MAIN[0] - Math.sqrt(120 * 120 - Math.pow(MAIN[1] - 340, 2)), 340];   // keresztfej

  /* ---------- 9. Hajtókerekek ---------- */
  var kerekek = WX.map(function (x) { return wheel(x, WY, WR, CA, true); }).join('');

  /* ---------- 10. Futókerekek (elöl és hátul) ---------- */
  var futokerekek = wheel(108, 410, 22, 0, false) + wheel(520, 410, 22, 0, false) +
    '<path d="M86 398 L130 398 L130 404 L86 404 Z M498 398 L542 398 L542 404 L498 404 Z" fill="#2a2e33"/>';

  /* ---------- 8. Hajtórúd és csatolórúd ---------- */
  var hajtorud = rod(cpin(210)[0], cpin(210)[1], cpin(410)[0], cpin(410)[1], 6, '#c9d0d8') +
    rod(XH[0], XH[1], MAIN[0], MAIN[1], 7, '#dfe5ea') +
    pin(cpin(210)[0], cpin(210)[1], 5) + pin(cpin(410)[0], cpin(410)[1], 5) + pin(MAIN[0], MAIN[1], 6) + pin(XH[0], XH[1], 4.5);

  /* ---------- 6. Gőzhenger és tolattyúszekrény ---------- */
  var henger = '<rect x="86" y="318" width="80" height="44" rx="6" fill="url(#gm-boiler)" stroke="#000" stroke-width="1.2"/>' +
    '<rect x="92" y="296" width="70" height="22" rx="3" fill="#3a434c" stroke="#000" stroke-width="1"/>' +
    '<rect x="82" y="322" width="8" height="36" rx="2" fill="#5d6672" stroke="#111"/>' +
    '<rect x="162" y="322" width="8" height="36" rx="2" fill="#5d6672" stroke="#111"/>' +
    '<path d="M94 324 L158 324" stroke="rgba(255,255,255,.3)" stroke-width="2"' + NS + '/>' +
    '<path d="M96 300 L158 300" stroke="rgba(255,255,255,.3)" stroke-width="1.6"' + NS + '/>';
  [100, 118, 136, 154].forEach(function (x) { henger += '<circle cx="' + x + '" cy="358" r="1.8" fill="#9aa4ae"' + NS + '/>'; });

  /* ---------- 7. Dugattyú, dugattyúrúd, keresztfej és csúszkapályák ---------- */
  var dugattyu = '<path d="M150 333 L250 333 M150 347 L250 347" stroke="#2a2e33" stroke-width="4"/>' +
    '<path d="M150 333 L250 333 M150 347 L250 347" stroke="url(#gm-steel)" stroke-width="2.4"/>' +
    rod(166, 340, XH[0], 340, 4, '#eef2f5') +
    '<rect x="' + f(XH[0] - 12) + '" y="331" width="24" height="18" rx="3" fill="#9aa4ae" stroke="#15181b" stroke-width="1.2"/>' +
    // a felvágott hengerben a dugattyú
    '<rect x="112" y="324" width="12" height="32" fill="#c9d0d8" stroke="#2a2e33" stroke-width="1"/>' +
    '<path d="M112 330 L124 330 M112 350 L124 350" stroke="#2a2e33" stroke-width=".8"' + NS + '/>' +
    '<path d="M124 340 L166 340" stroke="#eef2f5" stroke-width="3"/>';

  /* ---------- 11. Vezérmű (Heusinger–Walschaerts) ---------- */
  var RET = [MAIN[0] + 14, MAIN[1] - 16], LINK = [254, 322];
  var vezermu = rod(MAIN[0], MAIN[1], RET[0], RET[1], 3, '#c9d0d8') + rod(RET[0], RET[1], LINK[0], LINK[1] + 8, 3, '#c9d0d8') +
    '<path d="M250 306 C256 316 256 330 250 340" fill="none" stroke="#15181b" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M250 306 C256 316 256 330 250 340" fill="none" stroke="#9aa4ae" stroke-width="4" stroke-linecap="round"/>' +
    rod(252, 318, 172, 310, 2.6, '#dfe5ea') +
    rod(172, 304, XH[0] + 4, 352, 2.4, '#c9d0d8') +
    rod(162, 308, 176, 308, 3, '#dfe5ea') +
    pin(RET[0], RET[1], 3) + pin(252, 318, 3) + pin(172, 310, 2.6);

  /* ---------- 2. Kazán (felvágva: víz, gőztér, füstcsövek) ---------- */
  var kazan = '<rect x="120" y="204" width="336" height="94" rx="8" fill="url(#gm-boiler)" stroke="#000" stroke-width="1.4"/>' +
    '<rect x="134" y="214" width="310" height="76" fill="url(#gm-water)" stroke="#15181b" stroke-width="1.2"/>' +
    '<rect x="134" y="214" width="310" height="16" fill="url(#gm-steam)"/>' +
    '<path d="M134 230 C160 226 180 233 206 229 C232 225 252 233 280 229 C306 225 330 233 356 229 C382 225 410 233 444 229" fill="none" stroke="#2f6fa8" stroke-width="1.2"' + NS + '/>';
  for (var ty = 238; ty <= 284; ty += 7.5) kazan += '<path d="M136 ' + f(ty) + ' L442 ' + f(ty) + '" stroke="#5a4a3e" stroke-width="4.6"/><path d="M136 ' + f(ty) + ' L442 ' + f(ty) + '" stroke="#9a7f66" stroke-width="2.6"/>';
  [[170, 250], [214, 266], [262, 244], [318, 272], [372, 256], [410, 270]].forEach(function (b) { kazan += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="2.4" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1"' + NS + '/>'; });
  [168, 230, 292, 354, 416].forEach(function (x) { kazan += '<path d="M' + x + ' 204 L' + x + ' 214 M' + x + ' 290 L' + x + ' 298" stroke="#5d6672" stroke-width="3"' + NS + '/>'; });
  kazan += '<path d="M126 208 L450 208" stroke="rgba(255,255,255,.3)" stroke-width="2.4"' + NS + '/>';

  /* ---------- 14. Gőzvezeték és túlhevítő ---------- */
  var tulhevito = rod(256, 196, 256, 220, 5, '#e98a3a') + rod(256, 220, 140, 220, 5, '#e98a3a') +
    '<path d="M150 224 L420 224 L420 228 L150 228" fill="none" stroke="#c0371f" stroke-width="2"/>' +
    rod(116, 222, 116, 296, 6, '#e98a3a') + rod(116, 222, 140, 222, 6, '#e98a3a') +
    '<rect x="104" y="214" width="24" height="16" rx="3" fill="#c0371f" stroke="#4a1208"/>';

  /* ---------- 5. Füstszekrény és kémény ---------- */
  var fustszekreny = '<rect x="68" y="198" width="58" height="104" rx="6" fill="#1a1f24" stroke="#000" stroke-width="1.4"/>' +
    '<ellipse cx="68" cy="250" rx="10" ry="50" fill="#2c343c" stroke="#000" stroke-width="1.2"/>' +
    '<circle cx="62" cy="250" r="4" fill="#c9d0d8" stroke="#111"/>' +
    '<rect x="84" y="154" width="26" height="46" fill="url(#gm-boiler)" stroke="#000" stroke-width="1.2"/>' +
    '<rect x="80" y="150" width="34" height="8" rx="2" fill="#2c343c" stroke="#000"/>' +
    '<path d="M97 290 L97 214 L92 206 L102 206 L97 214" fill="none" stroke="#9aa4ae" stroke-width="3"/>' +
    '<path d="M90 160 L90 196" stroke="rgba(255,255,255,.25)" stroke-width="3"' + NS + '/>' +
    '<rect x="56" y="218" width="12" height="16" rx="3" fill="#f2cf6a" stroke="#6a4a0a"/>';

  /* ---------- 3. Gőzdóm (benne a szabályozószelep) ---------- */
  var gozdom = '<path d="M232 206 C232 184 242 174 256 174 C270 174 280 184 280 206 Z" fill="url(#gm-boiler)" stroke="#000" stroke-width="1.2"/>' +
    '<path d="M236 206 C236 190 244 182 256 182" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="2"' + NS + '/>' +
    '<rect x="248" y="186" width="16" height="12" rx="2" fill="#e98a3a" stroke="#4a1208"/>' +
    '<rect x="228" y="200" width="56" height="8" rx="2" fill="url(#gm-brass)" stroke="#6a4a0a" stroke-width=".8"/>';

  /* ---------- 4. Biztonsági szelep és gőzsíp ---------- */
  var biztonsagi = '<rect x="404" y="192" width="20" height="14" rx="2" fill="url(#gm-brass)" stroke="#6a4a0a"/>' +
    '<rect x="408" y="182" width="12" height="12" rx="2" fill="url(#gm-brass)" stroke="#6a4a0a"/>' +
    '<rect x="440" y="186" width="8" height="20" fill="url(#gm-brass)" stroke="#6a4a0a"/>' +
    '<rect x="436" y="170" width="16" height="18" rx="3" fill="url(#gm-brass)" stroke="#6a4a0a"/>' +
    '<path d="M444 166 L444 170" stroke="#6a4a0a" stroke-width="2"/>';

  /* ---------- 1. Tűzszekrény (felvágva: tűz, rostély, tűzajtó) ---------- */
  var tuzszekreny = '<rect x="452" y="200" width="90" height="134" rx="6" fill="url(#gm-boiler)" stroke="#000" stroke-width="1.4"/>' +
    '<rect x="460" y="210" width="74" height="114" fill="url(#gm-water)" stroke="#15181b"/>' +
    '<rect x="468" y="226" width="58" height="88" rx="4" fill="#3a1a10" stroke="#15181b" stroke-width="1.4"/>' +
    '<path d="M472 306 C474 276 486 268 484 246 C494 262 498 252 500 238 C508 258 516 262 514 280 C522 270 524 288 522 306 Z" fill="url(#gm-fire)"/>' +
    '<path d="M470 310 L524 310" stroke="#6b7380" stroke-width="4" stroke-dasharray="4 2"/>' +
    '<path d="M474 306 L520 306" stroke="#2a2e33" stroke-width="5"/>';
  [[480, 302], [492, 300], [506, 302], [516, 300], [486, 296], [500, 294], [512, 296]].forEach(function (c) { tuzszekreny += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="3.4" fill="#ff7a2e" stroke="#2a1006" stroke-width=".6"/>'; });
  tuzszekreny += '<rect x="526" y="270" width="12" height="24" rx="2" fill="#5d6672" stroke="#111"/>' +
    '<path d="M468 226 L468 314" stroke="#15181b" stroke-width="3"' + NS + '/>';

  /* ---------- 12. Vezetőállás (fülke) ---------- */
  var fulke = '<path d="M470 302 L470 150 L600 150 L600 302 Z" fill="url(#gm-cab)" stroke="#0b0d0f" stroke-width="1.4"/>' +
    '<path d="M462 152 C500 136 570 136 608 152 L608 158 L462 158 Z" fill="#2a2e33" stroke="#000"/>' +
    '<rect x="552" y="172" width="38" height="44" rx="4" fill="#cfe6f5" stroke="#15181b" stroke-width="1.2"/>' +
    '<path d="M556 178 L572 178" stroke="#fff" stroke-width="2"' + NS + '/>' +
    '<path d="M560 236 L560 300 M592 236 L592 300" stroke="#2a3a2e" stroke-width="2"' + NS + '/>' +
    '<circle cx="572" cy="250" r="8" fill="#eef2f5" stroke="#6a4a0a" stroke-width="2"/>' +
    '<path d="M572 250 L577 246" stroke="#d64545" stroke-width="1.6"' + NS + '/>' +
    '<path d="M556 274 L590 262" stroke="#9aa4ae" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="476" y="190" width="70" height="4" fill="#5a6a5e"' + NS + '/>';

  /* ---------- 13. Szerkocsi ---------- */
  var szerkocsi = '<path d="M612 236 L840 236 L840 372 L612 372 Z" fill="url(#gm-cab)" stroke="#0b0d0f" stroke-width="1.4"/>' +
    '<path d="M616 236 C630 206 664 198 690 204 C712 196 730 214 736 236 Z" fill="url(#gm-coal)" stroke="#000"/>';
  [[640, 222], [660, 212], [684, 214], [706, 220], [722, 228], [650, 230], [674, 226], [698, 230]].forEach(function (c) { szerkocsi += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="4" fill="#3a3f46" stroke="#000" stroke-width=".6"/>'; });
  szerkocsi += '<rect x="744" y="248" width="88" height="114" fill="rgba(0,0,0,.25)" stroke="#15181b"/>' +
    '<rect x="746" y="272" width="84" height="88" fill="url(#gm-water)"/>' +
    '<path d="M746 272 C760 268 774 276 788 272 C802 268 816 276 830 272" fill="none" stroke="#2f6fa8" stroke-width="1.2"/>' +
    '<path d="M612 250 L740 250" stroke="rgba(255,255,255,.15)" stroke-width="3"' + NS + '/>' +
    '<rect x="606" y="372" width="240" height="14" fill="#1d2024" stroke="#000"/>' +
    wheel(660, 410, 22, 0, false) + wheel(730, 410, 22, 0, false) + wheel(800, 410, 22, 0, false);

  var overlay =
    otx(60, 140, 'kémény', 'end', 10.5) + lead(62, 138, 84, 160) +
    otx(256, 164, 'gőzdóm', 'middle', 10.5) +
    otx(398, 164, 'biztonsági szelep', 'end', 10.5) + lead(400, 162, 412, 182) +
    otx(462, 132, 'síp', 'end', 10.5) + lead(452, 134, 444, 166) +
    otx(290, 188, 'gőzvezeték', 'start', 10) +
    otx(290, 246, 'füstcsövek a vízben', 'middle', 10.5) +
    otx(497, 344, 'tűz', 'middle', 10.5) +
    otx(52, 380, 'henger', 'end', 10.5) + lead(54, 376, 88, 352) +
    otx(256, 296, 'vezérmű', 'start', 10.5) +
    otx(352, 372, 'hajtórúd', 'start', 10.5) +
    otx(748, 228, 'szerkocsi', 'start', 10.5) +
    otx(688, 330, 'víz', 'start', 10.5) + otx(676, 196, 'szén', 'start', 10.5);

  STUDIE.addModel({
    id: 'gozmozdony',
    title: 'Gőzmozdony',
    icon: '🚂',
    color: '#b3261e',
    category: 'Járművek',
    keywords: 'gőzmozdony gőzgép mozdony vasút kazán tűzszekrény füstcső füstszekrény kémény fúvócső gőzdóm szabályozó túlhevítő biztonsági szelep gőzsíp henger tolattyú dugattyú dugattyúrúd keresztfej hajtórúd csatolórúd forgattyú hajtókerék ellensúly futókerék vezérmű Heusinger Walschaerts szerkocsi szén víz hőerőgép hatásfok Watt Trevithick Stephenson Rocket MÁV 424 steam locomotive boiler piston crank',
    summary: 'A gőzmozdony egy kerekeken guruló hőerőgép: a tűzszekrényben szenet éget, a forró füstgáz a kazán vizét gőzzé forralja, a nagy nyomású gőz a hengerekben dugattyúkat mozgat, a hajtórúd pedig a dugattyúk oda-vissza mozgását a kerekek forgásává alakítja.',
    scale: 'egy nagy gőzmozdony szerkocsival kb. 20–25 m hosszú és 100–200 tonna; a hajtókerekek átmérője kb. 1,4–2 m',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A gőzmozdony a **hőt mozgássá** alakítja – ugyanúgy, mint régen a gyárak gőzgépei, csak kerekeken. A tűzszekrényben a fűtő **szenet éget**, a forró füstgáz a **kazán** sok **füstcsövén** áramlik át, és felforralja a körülöttük lévő vizet.\n\nA **gőz** nagy nyomáson összegyűlik a **gőzdómban**. A mozdonyvezető a **szabályozóval** engedi a **hengerekbe**, ahol a gőz felváltva a **dugattyú** egyik, majd a másik oldalát nyomja. A **dugattyúrúd**, a **keresztfej** és a **hajtórúd** – mint a kerékpár pedálja – az oda-vissza mozgást **forgássá** alakítja, a **csatolórúd** pedig a többi hajtókereket is meghajtja.\n\nA hengerből kiáramló „fáradt” gőz a **kéményen** át távozik – közben szívó **huzatot** csinál a tűznek, ezért pöfékel a mozdony az indulásnál. ⚠ Az üzemelő gőzmozdony kazánja nagy nyomás alatt álló, forró tartály: múzeumi vasúton is csak a kijelölt helyről nézd!',
    parts: [
      {
        id: 'tuzszekreny', z: 3, name: 'Tűzszekrény', svg: tuzszekreny, explode: [10, 0], badge: [497, 236], en: 'firebox (with grate and fire door)',
        lesson: 'fizika/energia-munka',
        what: 'A mozdony „kályhája” a vezetőállás elején. Benne a **rostélyon** ég a szén; a fűtő a **tűzajtón** át lapátolja be. A tűzszekrény fala kettős: a belső és a külső fal között is **víz** van, így a láng hője a falon keresztül közvetlenül a vízbe jut – itt a legerősebb a forralás.',
        madeOf: 'A belső tűzszekrény régen gyakran **vörösrézből** (jó hővezető), később acélból készült; a két falat ezernyi **támcsavar** köti össze, hogy a gőznyomás ne nyomja össze.',
        how: 'A levegő a rostély alól áramlik a tűzbe. Minél gyorsabban halad a mozdony, annál erősebben szív a kémény, és annál hevesebben ég a tűz – a fűtőnek ehhez kell igazítania a szénadagolást.',
        uni: 'A tűzszekrényben a hőátadás főleg sugárzással történik (a sugárzott hőáram ∝ T⁴), a füstcsövekben konvekcióval. A tűzszekrény felülete a teljes fűtőfelületnek csak kis része, de a gőztermelés jelentős hányadát adja. Kritikus pont a tűzszekrény teteje (koronalemez): ha a víz szintje alá csökken, a lemez túlhevül és beszakadhat – ennek kivédésére olvadó dugókat (fusible plug) is beépítettek.',
        fact: 'Egy nagy gőzmozdony fűtője egy műszak alatt több tonna szenet is be tudott lapátolni – ezért a legnagyobb gépeken később szénadagoló csigát (mechanikus tüzelőt) használtak.'
      },
      {
        id: 'kazan', z: 2, name: 'Kazán és füstcsövek', svg: kazan, explode: [0, -12], badge: [184, 262], en: 'boiler barrel and fire tubes',
        terms: ['fizika-bsc/belso-energia', 'kemia-bsc/fazisdiagram'],
        lesson: 'fiz-alap/hotan',
        what: 'A hosszú, hengeres **kazán** vízzel van tele. A tűzszekrényből a forró füstgáz **több száz füstcsövön** át áramlik előre a füstszekrény felé, a csövek körül pedig a **víz forr**. A sok vékony cső óriási felületen adja át a hőt – ez volt a 19. századi „füstcsöves kazán” nagy újítása. Fent, a víz fölött gyűlik a **gőz**.',
        madeOf: 'Vastag **acéllemezekből** szegecselve vagy hegesztve; a csövek acélból vannak, és mindkét végükön a csőfalba hengerelve tömítenek. Kívül hőszigetelés és vékony burkolat borítja.',
        how: 'A víz forráspontja a nyomással nő: kb. 15 bar nyomáson a víz csak kb. 200 °C körül forr – ezért ilyen forró a kazán belseje. A kazánt rendszeresen víztelenítik és tisztítják, mert a vízkő rontja a hőátadást.',
        uni: 'A telített gőz nyomása és hőmérséklete összefügg (Clausius–Clapeyron-egyenlet); a gőzképzéshez az elpárolgási hő (kb. 2000 kJ/kg ezen a nyomáson) szükséges. A kazán tárolt energiája nagy: hirtelen nyomásvesztéskor a túlhevült víz egy része azonnal gőzzé válik (flash), ami robbanásszerű – a kazánrobbanások ezért voltak oly veszélyesek, és ezért kötelező a rendszeres hatósági nyomáspróba.',
        fact: 'A füstcsöves kazán ötlete tette sikeressé Stephenson Rocket nevű mozdonyát 1829-ben: a sok cső sokkal több gőzt adott, mint a korábbi egyetlen nagy lángcső.'
      },
      {
        id: 'gozdom', z: 4, name: 'Gőzdóm és szabályozó', svg: gozdom, explode: [0, -26], badge: [218, 188], en: 'steam dome and regulator',
        what: 'A kazán tetején lévő **kupola**. Benne gyűlik a legszárazabb gőz, olyan magasan, hogy a forrásban lévő víz cseppjei ne jussanak a hengerekbe. Itt van a **szabályozószelep** is: a mozdonyvezető a fülkéből egy karral nyitja, és így adagolja a gőzt – ez a mozdony „gázpedálja”.',
        madeOf: 'Acél vagy öntött burkolatból, alatta a kazánhoz illesztett gyűrűből; a szabályozó tolattyúja bronzból vagy acélból.',
        how: 'Sok mozdonyon két kupola van: az egyik a gőzdóm, a másik a **homokdóm**. A homokot csövön a kerekek elé szórják, hogy csúszós sínen ne pörögjenek ki.',
        uni: 'A szabályozó fojtással csökkenti a hengerbe jutó gőz nyomását; gazdaságosabb üzemben a szabályozót teljesen kinyitják, és a teljesítményt a töltés (a vezérműves expanzió) mértékével állítják, mert a fojtás exergiaveszteséggel jár.',
        fact: 'A „teljes gőzzel előre” kifejezés a gőzgépek korából maradt meg: azt jelenti, hogy a szabályozót teljesen kinyitják.'
      },
      {
        id: 'biztonsagi', z: 4, name: 'Biztonsági szelep és gőzsíp', svg: biztonsagi, explode: [0, -26], badge: [426, 152], en: 'safety valve and steam whistle',
        what: 'A **biztonsági szelep** rugóval (régebben súllyal) zárt szelep a kazán tetején. Ha a gőz nyomása túl nagyra nő, a szelep kinyit, és sistergő gőzfelhővel kiengedi a többletet – így a kazán nem robbanhat fel. A **gőzsíp** a mozdony „hangja”: a gőz egy csengő alakú üregben megrezegteti a levegőt.',
        madeOf: '**Sárgarézből** és bronzból, acél rugóval; a síp öblös rézharang.',
        how: 'Minden kazánon legalább két, egymástól független biztonsági szelep van, és a nyomásmérő óra a fülkében mutatja a nyomást.',
        uni: 'A rugóterhelésű szelep nyitónyomása `p = F_rugó / A_szelep`; a szelepet úgy méretezik, hogy a legnagyobb gőztermelésnél is elvezesse a gőzt, mielőtt a nyomás érdemben a beállított érték fölé nőne. A síp hangmagassága az üreg hosszától függ (negyedhullámú rezonátor), több üreggel akkordot is szólaltathat.',
        fact: 'A régi vasutasok a síp jeleiből tudták, mit akar a mozdonyvezető: egy hosszú sípszó például „figyelj!”, több rövid pedig veszélyt jelzett.'
      },
      {
        id: 'fustszekreny', z: 3, name: 'Füstszekrény és kémény', svg: fustszekreny, explode: [-20, 0], badge: [64, 286], en: 'smokebox, blast pipe and chimney',
        what: 'A kazán elején lévő **füstszekrénybe** érkezik a füstcsövekből a füstgáz, és onnan a **kéményen** át távozik. Középen fölfelé néz a **fúvócső**: ezen áramlik ki a hengerekből a „fáradt” gőz, és erősen kifelé szívja a füstgázt – így **huzat** keletkezik, amely a tüzet élénkíti. Ezért pöfög ütemesen a mozdony.',
        madeOf: 'Vastag acéllemezből, kerek, csavarokkal szorosan záró ajtóval; a kémény öntött vas vagy acél.',
        how: 'A füstszekrény alján gyűlik a pernye és a salak, amelyet a fordulók végén kilapátolnak. A szikrafogó rács megakadályozza, hogy izzó parazsat szórjon a mozdony a sínek mellé.',
        uni: 'A fúvócső ejektorként (sugárszivattyúként) működik: a nagy sebességű gőzsugár impulzust ad át a füstgáznak, és depressziót kelt a füstszekrényben. A huzat így önszabályozó: nagyobb terhelés → több fáradt gőz → erősebb huzat → több gőz. A 20. századi továbbfejlesztések (pl. Kylchap) több fúvókával csökkentették az ellennyomást.',
        fact: 'Az ütemes „csuff-csuff” hang a kéményből jön: egy kerékfordulat alatt egy két hengeres mozdony négyszer pöfög, mert mindkét henger mindkét oldaláról kifúj a gőz.'
      },
      {
        id: 'henger', z: 5, name: 'Gőzhenger és tolattyú', svg: henger, explode: [-16, 10], badge: [74, 308], en: 'steam cylinder and valve chest',
        terms: ['fizika-bsc/elso-fotetel', 'fizika-bsc/idealis-gaz'],
        what: 'Ebben az erős hengerben tolja a gőz a **dugattyút**. A henger **kettős működésű**: a gőz felváltva hol az egyik, hol a másik oldalra jut, így a dugattyú mindkét irányba erővel mozog (lásd a jobb felső ábrát). A henger fölötti **tolattyúszekrényben** egy csúszó szelep, a **tolattyú** dönti el, melyik oldalra jusson friss gőz, és melyik oldalról távozzon a fáradt gőz.',
        madeOf: 'Öntöttvasból vagy acélból, belül pontosan kifúrt és csiszolt hengerfelülettel; a dugattyú gyűrűi tömítenek.',
        how: 'A legtöbb mozdonynak két hengere van (a két oldalon), egymáshoz képest negyed fordulattal eltolva – így a mozdony bármilyen kerékállásból el tud indulni. Nagy gépeken három vagy négy henger is lehet.',
        uni: 'A hengerben a gőz egy része csak a löket elején áramlik be (töltés), utána kiterjed (expanzió); a munka a p–V diagram alatti terület (indikátordiagram). A korai töltésmegszakítás növeli a gőz expanzióját és a hatásfokot, de csökkenti a teljesítményt. A kompaundmozdonyokban a gőz két fokozatban (nagy- és kisnyomású hengerben) terjed ki.',
        fact: 'James Watt találta ki, hogy a henger mindkét oldalát érdemes a gőzzel nyomni – a kettős működés a gőzgépet sokkal erősebbé tette.'
      },
      {
        id: 'dugattyu', z: 6, name: 'Dugattyú, dugattyúrúd és keresztfej', svg: dugattyu, explode: [0, 14], badge: [128, 378], en: 'piston, piston rod and crosshead',
        what: 'A **dugattyú** a hengerben csúszó korong, amelyet a gőz előre-hátra tol. A rajta lévő **dugattyúrúd** a henger végén tömítésen át kilép, és a **keresztfejhez** kapcsolódik. A keresztfej két **csúszkapálya** között egyenesen előre-hátra fut – így a dugattyúrudat nem éri oldalirányú erő, nem hajlik el, és nem kopik a tömítés.',
        madeOf: 'Kovácsolt **acélból**; a keresztfej csúszófelületei bronzzal vagy fehérfémmel béleltek, és olajozni kell őket.',
        how: 'A dugattyú percenként sokszor teszi meg az utat: ha a mozdony kb. 100 km/h-val halad 2 m átmérőjű kerekekkel, a kerék másodpercenként kb. négyszer fordul körbe, a dugattyú tehát nyolcszor vált irányt.',
        uni: 'A keresztfejre a hajtórúd ferde helyzete miatt a dugattyúerő mellett oldalirányú (normál) erő is hat, amelyet a csúszkapálya vesz fel – ez a forgattyús hajtómű egyik kinematikai sajátossága. A dugattyú gyorsulása a holtpontokon a legnagyobb, ami jelentős tömegerőket és rezgéseket okoz.',
        fact: 'A gőzmozdonyok jellegzetes „imbolygása” részben a nagy, oda-vissza mozgó tömegekből ered, amelyeket nem lehet tökéletesen kiegyensúlyozni.'
      },
      {
        id: 'hajtorud', z: 8, name: 'Hajtórúd és csatolórúd', svg: hajtorud, explode: [0, 20], badge: [348, 418], en: 'connecting rod and coupling rods',
        terms: ['mechanika/nyomatek'],
        what: 'A **hajtórúd** köti össze a keresztfejet a középső hajtókerék **forgattyúcsapjával**. Ahogy a keresztfej előre-hátra mozog, a rúd a csapot körbe-körbe tolja – pontosan úgy, ahogy a lábad a kerékpár pedálját. A **csatolórúd** a hajtókerekek csapjait köti össze, így mindhárom kerék együtt forog, és mind húz.',
        madeOf: 'Kovácsolt, I-keresztmetszetű **acélrudakból** (könnyű, de merev), a végeiken bronz csapágyperselyekkel.',
        how: 'Ha valamelyik kerék megcsúszna, a csatolórúd a többit is magával vinné – ezért a csatolt kerekeknek pontosan egyforma átmérőjűnek kell lenniük.',
        uni: 'A forgattyús hajtómű a dugattyú lineáris mozgását `x(φ) ≈ r(1 − cos φ) + (r²/2L)·sin² φ` közelítéssel alakítja forgássá (r forgattyúsugár, L hajtórúdhossz). A holtpontokon a hajtórúd nem tud nyomatékot adni – ezért kell a másik oldali henger 90°-os eltolással.',
        fact: 'A két oldal forgattyúcsapjai 90°-kal el vannak tolva: ha az egyik oldal éppen holtponton áll, a másik a legjobb helyzetben tud húzni.'
      },
      {
        id: 'kerekek', z: 7, name: 'Hajtókerekek', svg: kerekek, explode: [0, 14], badge: [210, 384], en: 'driving wheels with counterweights',
        terms: ['mechanika/surlodas'],
        what: 'A nagy, küllős **hajtókerekek** viszik át a dugattyúk erejét a sínre. Hogy a kerék ne pörögjön ki, sok súlynak kell rajta nyugodnia – a tapadás a súrlódáson múlik. A sötétebb, félhold alakú **ellensúlyok** a forgattyúcsappal szemben kiegyensúlyozzák a forgó és mozgó rudakat, így a kerék nem „ugrál”.',
        madeOf: '**Acélöntvény** kerékközépből és rásajtolt, kopáskor cserélhető **acél abroncsból**, amelynek belső peremét a sín vezeti.',
        how: 'A gyorsvonati mozdonyoknak nagy (kb. 2 m) kerekei voltak, hogy kisebb fordulatszámmal is gyorsan haladjanak; a tehervonati gépeknek kisebb, de több kerekük, hogy nagy legyen a vonóerő.',
        uni: 'A legnagyobb vonóerő a tapadási határ: `F ≤ μ · G_tapadó`, ahol μ száraz sínen kb. 0,25–0,3, nedvesen lényegesen kisebb. A kiegyensúlyozatlan alternáló tömegek miatt a kerékre ható dinamikus függőleges erő („hammer blow”) változik, ami a felépítményt és a hidakat is terheli.',
        fact: 'A tengelyelrendezést számokkal írják le: a „1-3-1” azt jelenti, hogy elöl egy futótengely, középen három hajtótengely, hátul egy futótengely van – mint ezen a rajzon.'
      },
      {
        id: 'futokerekek', z: 7, name: 'Futókerekek', svg: futokerekek, explode: [0, 8], badge: [142, 422], en: 'leading and trailing (carrying) wheels',
        what: 'A kisebb **futókerekek** nem hajtanak, csak hordozzák a mozdony elejét és hátulját. Az elsők **vezetik** a gépet a kanyarokba, hogy a nagy hajtókerekek ne másszanak fel a sínre; a hátsók a nehéz tűzszekrényt és a fülkét tartják.',
        madeOf: 'Tömör vagy küllős acélkerekekből, oldalra kitérni képes, rugózott **forgóvázban** vagy futóállványban.',
        how: 'A futókerekek oldalirányban elmozdulhatnak, ezért a hosszú, merev mozdony is be tud fordulni a kanyarokba.',
        uni: 'A vezető futótengely (Bissel-állvány vagy kéttengelyes forgóváz) visszatérítő erővel irányítja a mozdony elejét, csökkentve a hajtókerekek nyomkarima-erőit és a kisiklás veszélyét nagy sebességnél.',
        fact: 'A leggyorsabb gőzmozdonyok szinte mind kéttengelyes elülső forgóvázzal épültek – nagy sebességnél ez adta a legbiztosabb futást.'
      },
      {
        id: 'vezermu', z: 8, name: 'Vezérmű', svg: vezermu, explode: [0, -14], badge: [254, 346], en: 'valve gear (Walschaerts / Heusinger)',
        what: 'Ez a rúd- és karrendszer mozgatja a **tolattyút** a kerék forgásával összehangolva, hogy a gőz mindig a megfelelő pillanatban jusson a henger megfelelő oldalára. A fülkéből egy karral (irányváltó) állítható: így lehet a mozdonyt **előre** és **hátra** is hajtani, és azt is beállítani, a dugattyú útjának mekkora részén át áramoljon be gőz.',
        madeOf: 'Acél rudakból, emelőkből és egy ívelt **lengőhimbából** (kulisszából), sok kis csapszeggel.',
        how: 'Indításkor a mozdonyvezető „hosszú töltéssel” indul (sok gőz, nagy erő), majd gyorsulás után a töltést csökkenti – így a gőz a hengerben kitágulva többet dolgozik, és kevesebb víz és szén fogy.',
        uni: 'A Walschaerts–Heusinger-vezérmű a tolattyú mozgását két összetevőből állítja elő: a forgattyúról (ellenforgattyú) származó, 90°-kal eltolt mozgásból és a keresztfejről származó, előtolást biztosító mozgásból (kombinációs emelő). A kulisszakő helyzete a lengőhimbában határozza meg a töltésarányt és a menetirányt.',
        fact: 'A vezérművet egymástól függetlenül találta ki a belga Egide Walschaerts (1844) és a német Edmund Heusinger von Waldegg – ezért Magyarországon Heusinger-vezérműnek is hívják.'
      },
      {
        id: 'fulke', z: 1, name: 'Vezetőállás', svg: fulke, explode: [0, 0], badge: [584, 286], en: 'driver’s cab (footplate)',
        what: 'A mozdony „irányítóközpontja”. Itt dolgozik a **mozdonyvezető** és a **fűtő**: előttük a tűzszekrény ajtaja, a **nyomásmérő**, a **vízállásmutató**, a **szabályozókar**, az **irányváltó**, a fékszelep és a síp kötele. A vezető az oldalablakon néz ki – előre a hosszú kazán miatt nehéz látni.',
        madeOf: 'Acéllemez falakból és tetőből, fa padlóval; a szerelvények sárgarézből.',
        how: 'A fűtő dolga a tűz táplálása és a kazán vízszintjének tartása (tápszivattyúval vagy injektorral), a mozdonyvezetőé a gőz adagolása, a fékezés és a jelzések figyelése.',
        uni: 'A kazán tápvizét gőzinjektor juttatja a nyomás alatti kazánba (Giffard, 1858): a gőzsugár mozgási energiája elegendő ahhoz, hogy a hideg vízzel kondenzálódva a kazánnyomásnál nagyobb nyomást hozzon létre – mozgó alkatrész nélkül.',
        fact: 'A vízállásmutató üvegcsövét a fűtő folyamatosan figyelte: ha a víz túl alacsonyra csökken, a tűzszekrény teteje túlhevülhet – ez a gőzmozdony egyik legnagyobb veszélye.'
      },
      {
        id: 'szerkocsi', z: 1, name: 'Szerkocsi', svg: szerkocsi, explode: [24, 0], badge: [700, 300], en: 'tender (coal and water)',
        what: 'A mozdony mögé kapcsolt kocsi, amely a **szenet** és a **vizet** szállítja. A gőzmozdony nagyon sok vizet fogyaszt – a vizet gőzként a kéményen át elfújja –, ezért a szerkocsi tartályát útközben gyakran újra kell tölteni a **vízdarunál**. A szenet a fűtő a szerkocsi elejéről lapátolja a tűzbe.',
        madeOf: 'Acéllemez tartályból, alul rugózott kerekeken; a víztartály patkó alakban öleli körül a szénteret.',
        how: 'Rövid vonalakon „szertartályos” mozdonyokat is használtak: ezeken a víz és a szén magán a mozdonyon, oldaltartályokban volt, így szerkocsi nem kellett, és mindkét irányba jól tudtak menni.',
        uni: 'A fajlagos gőzfogyasztás jellemzően kb. 8–12 kg gőz/kWh nagyságrendű; a víz a kéményen távozik (nyílt ciklus, nincs kondenzátor), ezért a gőzmozdony körfolyamata gyenge hatásfokú a kondenzációs gőzerőművekhez képest.',
        fact: 'Angliában a sínek közé épített vályúkból menet közben is tudtak vizet felmeríteni: a szerkocsi alól leengedett „merítőkanalat” a sebesség nyomta fel a tartályba.'
      },
      {
        id: 'tulhevito', z: 3, name: 'Gőzvezeték és túlhevítő', svg: tulhevito, explode: [0, -36], badge: [174, 196], en: 'steam pipe and superheater',
        terms: ['fizika-bsc/entropia', 'kemia-bsc/entalpia'],
        what: 'A gőzdómból a szabályozón át a gőz a **gőzvezetékbe** jut, majd a **túlhevítő** csöveibe, amelyek a nagyobb füstcsövekben futnak vissza a tűz felé. Itt a gőz – már víz nélkül – tovább melegszik, **túlhevített**, „száraz” gőz lesz. Ebből a hengerben kevesebb csapódik le vízzé, így ugyanannyi szénből több munka nyerhető. Végül a gőz a füstszekrényből a **hengerekhez** jut.',
        madeOf: 'Hőálló **acélcsövekből**; a túlhevítő elemei vékony, hajlított csőkígyók.',
        how: 'A túlhevítést a 20. század elején vezették be széles körben; azóta szinte minden új nagy gőzmozdony túlhevítővel épült.',
        uni: 'A túlhevítés növeli a gőz entalpiáját és a körfolyamat közepes hőbevezetési hőmérsékletét, ami a Rankine-körfolyamat hatásfokát javítja, és csökkenti a hengerfal-kondenzációból adódó veszteséget. A túlhevített gőz magasabb hőmérséklete viszont jobb kenőanyagokat és ellenállóbb tömítéseket igényelt.',
        fact: 'A túlhevítő úttörője Wilhelm Schmidt német mérnök volt; az ő rendszere a 20. század elejétől terjedt el világszerte.'
      }
    ],
    uni: {
      text: 'A gőzmozdony egy nyitott **Rankine-típusú** gőzkörfolyamat: a tápvizet a kazánban felmelegítik, elgőzölögtetik és túlhevítik, a gőz a hengerekben expandál, majd kondenzáció helyett a kéményen át a légkörbe távozik. A kondenzátor hiánya miatt a kiömlési nyomás a légköri felett marad, ezért a hasznosítható entalpiaesés kicsi – a gőzmozdonyok összhatásfoka jellemzően csak kb. 6–10%.\n\n**Munka a hengerben:** az indikátordiagram (p–V) alatti terület adja a löketenkénti munkát; az indikált teljesítmény `P = p_közép · A · s · n_löket`. A töltés (cutoff) csökkentésével nő az expanzió és a hatásfok.\n\n**Hőátadás:** a tűzszekrényben főleg sugárzás, a füstcsövekben konvekció; a huzatot a fúvócső ejektorhatása kelti, így a gőztermelés önszabályozó módon követi a terhelést.\n\n**Vonóerő és tapadás:** `F_max ≈ μ · G_tapadó`; a vonóerő a sebességgel csökken, mert a kazán gőztermelése korlátozza a teljesítményt. A forgattyús hajtómű tömegerői miatt a kiegyensúlyozás kompromisszum. A gőzvontatást a 20. század második felében a nagyobb hatásfokú dízel- és villamos vontatás váltotta fel.',
      terms: ['fizika-bsc/elso-fotetel', 'fizika-bsc/entropia', 'fizika-bsc/carnot-korfolyamat', 'kemia-bsc/entalpia', 'mechanika/surlodas']
    },
    steps: [
      { icon: '🔥', title: '1. Felfűtés', when: 'több óra', text: 'A fűtő tüzet rak a **tűzszekrényben**. A forró füstgáz a **kazán** füstcsövein át a **füstszekrénybe** és a kéménybe áramlik, és lassan felforralja a vizet.', parts: ['tuzszekreny', 'kazan', 'fustszekreny'] },
      { icon: '♨️', title: '2. Nő a gőznyomás', text: 'A gőz a **gőzdómban** gyűlik, a nyomás nő. Ha túl nagy lenne, a **biztonsági szelep** kifújja a többletet.', parts: ['gozdom', 'biztonsagi'] },
      { icon: '🎚️', title: '3. A vezető gőzt ad', text: 'A **vezetőállásban** a mozdonyvezető beállítja az irányváltót, és kinyitja a szabályozót. A gőz a **gőzvezetéken** és a **túlhevítőn** át a hengerekhez áramlik.', parts: ['fulke', 'tulhevito', 'gozdom'] },
      { icon: '⬅️', title: '4. Dolgozik a henger', text: 'A **vezérmű** mozgatta tolattyú a gőzt a **henger** egyik oldalára engedi: a gőz tolja a **dugattyút**, majd a másik oldalra jut, és visszatolja.', parts: ['vezermu', 'henger', 'dugattyu'] },
      { icon: '⚙️', title: '5. Az oda-vissza mozgásból forgás', text: 'A keresztfejről a **hajtórúd** a középső **hajtókerék** csapját forgatja, a csatolórúd a többi hajtókereket is viszi. Elöl a **futókerekek** vezetik a mozdonyt.', parts: ['hajtorud', 'kerekek', 'futokerekek'] },
      { icon: '💨', title: '6. Pöfög a kémény', text: 'A fáradt gőz a fúvócsövön át a **kéményen** távozik, és erős huzatot csinál: a tűz hevesebben ég, több gőz keletkezik.', parts: ['fustszekreny', 'tuzszekreny'] },
      { icon: '🪣', title: '7. Utánpótlás', text: 'A fűtő a **szerkocsiból** lapátolja a szenet, és a kazánba tölti a vizet. Az állomásokon a vízdarunál a szerkocsit újratöltik.', parts: ['szerkocsi', 'kazan'] }
    ],
    history: [
      { year: '1712', text: 'Thomas **Newcomen** atmoszferikus gőzgépe vizet szivattyúz a bányákból – lassú és sok szenet fogyaszt, de működik.' },
      { year: '1769', text: 'James **Watt** szabadalmaztatja a külön **kondenzátort**, később a kettős működésű, forgó mozgást adó gőzgépet: a gőzgép a gyárak motorja lesz.' },
      { year: '1804', text: 'Richard **Trevithick** gőzmozdonya Walesben (Penydarren) síneken vontat egy vasércvonatot – ez az első vasúti gőzmozdony.' },
      { year: '1825', text: 'Megnyílik az angliai **Stockton–Darlington** vasút; George **Stephenson** mozdonya vontatja az első vonatot.' },
      { year: '1829', text: 'A Rainhilli versenyt Stephensonék **Rocket** nevű mozdonya nyeri: füstcsöves kazánja és fúvócsöve a későbbi gőzmozdonyok mintája lesz.' },
      { year: '1846', text: 'Megnyílik az első magyarországi gőzüzemű vasútvonal **Pest és Vác** között.' },
      { year: '1938', text: 'A brit **Mallard** gőzmozdony kb. 203 km/h-s sebességgel máig érvényes gőzmozdony-sebességi világcsúcsot állít fel.' },
      { year: '1924–1958', text: 'A MÁVAG gyártja a **MÁV 424** sorozatot („Bivaly”) – a magyar gőzmozdonyok egyik legismertebb, sok országban használt típusát.' },
      { year: '20. század második fele', text: 'A **dízel-** és a **villamos** mozdonyok kiszorítják a gőzmozdonyokat; ma főleg nosztalgiavonatokon és múzeumokban láthatók.' }
    ],
    quiz: [
      { q: 'Milyen energiaátalakítás történik egy gőzmozdonyban?', options: ['Kémiai → hő → mozgási', 'Elektromos → hő → mozgási', 'Mozgási → kémiai → hő', 'Helyzeti → elektromos → hő'], answer: 0, explain: 'A szén kémiai energiája égéskor hővé alakul, a hő gőzt fejleszt, a gőz nyomása a dugattyún át mozgást hoz létre.' },
      { q: 'Mire való a kazánban a sok füstcső?', options: ['Nagy felületen adja át a hőt a víznek', 'Elvezeti a vizet a szerkocsiból', 'Lehűti a gőzt, mielőtt a hengerekbe jutna', 'Szenet szállít a tűzszekrénybe'], answer: 0, explain: 'A forró füstgáz a csövekben áramlik, a víz körülöttük forr. Sok vékony cső sokkal nagyobb hőátadó felületet ad.' },
      { q: 'Mi alakítja a dugattyú oda-vissza mozgását a kerekek forgásává?', options: ['A hajtórúd és a forgattyúcsap', 'A biztonsági szelep és a gőzsíp', 'A gőzdóm és a szabályozó', 'A füstszekrény és a kémény'], answer: 0, explain: 'A keresztfejről a hajtórúd a kerék forgattyúcsapját forgatja körbe – mint a láb a kerékpár pedálját.' },
      { q: 'Miért nem robban fel a kazán, ha túl nagyra nő benne a gőz nyomása?', options: ['Kinyit a biztonsági szelep', 'Kialszik magától a tűz', 'A kémény magától bezárul', 'A víz egy része azonnal megfagy'], answer: 0, explain: 'A rugóval zárt biztonsági szelep a beállított nyomásnál kinyit, és kiengedi a többletgőzt.' },
      { q: 'Mit jelent, hogy a gőzhenger „kettős működésű”?', options: ['Mindkét oldalról, felváltva tolja a gőz', 'Két külön tűzszekrény fűti a hengert', 'A henger gőzt és áramot is termel egyszerre', 'Két mozdonyvezető kezeli egyszerre'], answer: 0, explain: 'A tolattyú felváltva az egyik, majd a másik oldalra enged gőzt, így a dugattyú mindkét irányba erővel mozog.' },
      { q: 'Miért pöfög ütemesen a gőzmozdony kéménye?', options: ['A hengerekből ütemesen fúj ki a fáradt gőz', 'A fűtő ütemesen nyitja és csukja a tűzajtót', 'A kerekek ütemesen megcsúsznak a sínen', 'A síp ütemesen szól menet közben'], answer: 0, explain: 'A fáradt gőz minden löket végén a fúvócsövön és a kéményen át távozik – ez az ütemes pöfögés, és ez kelti a huzatot is.' },
      { q: 'Mit szállít a szerkocsi?', options: ['Szenet és vizet', 'Utasokat és poggyászt', 'Olajat és homokot', 'Áramot és sűrített levegőt'], answer: 0, explain: 'A gőzmozdony sok szenet éget és sok vizet párologtat el, ezt a mozdony mögé kapcsolt szerkocsi viszi.' },
      { q: 'Kb. mekkora volt egy gőzmozdony hatásfoka?', options: ['Kb. 6–10%', 'Kb. 40–50%', 'Kb. 75–80%', 'Kb. 95–99%'], answer: 0, explain: 'A szén energiájának nagy része hőként vész el, főleg a kéményen távozó gőzzel és füstgázzal – ezért váltották le a jobb hatásfokú dízel- és villamos mozdonyok.' }
    ]
  });
})();
