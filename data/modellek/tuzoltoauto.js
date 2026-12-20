/* Modell: gépjárműfecskendő (általános tűzoltóautó) oldalnézetben, orral jobbra; a málhaterek redőnyei részben felhúzva,
 * a víz- és habtartály, a motor és a mellékhajtás szaggatottan. Jobbra: a centrifugális szivattyú metszete, a sugárcső
 * kötött és szórt sugara, valamint a szívás nyílt vízből. Vázlatos, nem méretarányos rajz. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function lead(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#7f8db0" stroke-width="1"' + NS + '/><circle cx="' + x2 + '" cy="' + y2 + '" r="2" fill="#7f8db0"' + NS + '/>'; }
  function arrow(x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 7;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + f(x2 - h * Math.cos(a - 0.45)) + ' ' + f(y2 - h * Math.sin(a - 0.45)) + ' L' + x2 + ' ' + y2 + ' L' + f(x2 - h * Math.cos(a + 0.45)) + ' ' + f(y2 - h * Math.sin(a + 0.45)) + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra == null ? ' stroke="#2a2e33" stroke-width="1"' : extra) + '/>'; }
  function gauge(cx, cy, r, ang) {
    var a = (ang - 90) * Math.PI / 180;
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f6f6f2" stroke="#2a2e33" stroke-width="1.2"/>' +
      '<path d="M' + f(cx - r * 0.7) + ' ' + f(cy + r * 0.4) + ' A' + f(r * 0.8) + ' ' + f(r * 0.8) + ' 0 1 1 ' + f(cx + r * 0.7) + ' ' + f(cy + r * 0.4) + '" fill="none" stroke="#d64545" stroke-width=".8"' + NS + '/>' +
      '<path d="M' + cx + ' ' + cy + ' L' + f(cx + r * 0.75 * Math.cos(a)) + ' ' + f(cy + r * 0.75 * Math.sin(a)) + '" stroke="#1d2024" stroke-width="1.2"/>';
  }
  function storz(x, y) { return rect(x - 6, y - 7, 12, 14, 'url(#tz-alu)', ' stroke="#2a2e33" stroke-width=".8" rx="2"') + '<path d="M' + (x - 6) + ' ' + y + ' L' + (x + 6) + ' ' + y + '" stroke="#2a2e33" stroke-width=".7"' + NS + '/>'; }
  function wheel(cx, cy) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="32" fill="#1d2024"/><circle cx="' + cx + '" cy="' + cy + '" r="31" fill="none" stroke="#3a3f46" stroke-width="3" stroke-dasharray="4 3"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="18" fill="url(#tz-alu)" stroke="#2a2e33" stroke-width="1"/><circle cx="' + cx + '" cy="' + cy + '" r="6" fill="#5d6672"/>' +
      [0, 1, 2, 3, 4, 5].map(function (k) { var a = k * Math.PI / 3; return '<circle cx="' + f(cx + 11 * Math.cos(a)) + '" cy="' + f(cy + 11 * Math.sin(a)) + '" r="1.6" fill="#2a2e33"/>'; }).join('');
  }

  var defs = '<defs>' +
    '<linearGradient id="tz-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0503c"/><stop offset=".5" stop-color="#d62c1e"/><stop offset="1" stop-color="#9a1a10"/></linearGradient>' +
    '<linearGradient id="tz-alu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f4f6"/><stop offset=".5" stop-color="#b9c2cc"/><stop offset="1" stop-color="#7d8792"/></linearGradient>' +
    '<linearGradient id="tz-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dff2ff"/><stop offset="1" stop-color="#6fa3cf"/></linearGradient>' +
    '<linearGradient id="tz-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4ef" stop-opacity=".55"/><stop offset="1" stop-color="#2a7ac0" stop-opacity=".7"/></linearGradient>' +
    '<linearGradient id="tz-foam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2a8" stop-opacity=".8"/><stop offset="1" stop-color="#e0b52d" stop-opacity=".85"/></linearGradient>' +
    '<linearGradient id="tz-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f46"/><stop offset="1" stop-color="#15181b"/></linearGradient>' +
    '<radialGradient id="tz-light" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#dff0ff"/><stop offset=".5" stop-color="#3a8ef0" stop-opacity=".8"/><stop offset="1" stop-color="#3a8ef0" stop-opacity="0"/></radialGradient>' +
    '</defs>';

  /* ---------- Háttér ---------- */
  var backdrop = defs +
    txt(14, 24, 'Tűzoltóautó (gépjárműfecskendő) – oldalnézet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'a redőnyök egy része felhúzva; a tartályok és a hajtás szaggatottan', 'lbl-muted') +
    '<path d="M14 442 L600 442" stroke="#8a8f96" stroke-width="2.4"' + NS + '/>' +
    '<path d="M30 448 L80 448 M140 450 L200 450 M300 448 L360 448 M470 450 L530 450" stroke="#8a8f96" stroke-width="1.2" opacity=".6"' + NS + '/>' +
    '<rect x="612" y="16" width="238" height="196" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(622, 36, 'Centrifugális szivattyú', 'lbl', ' font-size="12"') +
    '<rect x="612" y="222" width="238" height="160" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(622, 242, 'Sugárcső: kötött és szórt sugár', 'lbl', ' font-size="12"') +
    '<rect x="612" y="392" width="238" height="156" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(622, 412, 'Szívás nyílt vízből', 'lbl', ' font-size="12"');

  /* ---------- 3. Alváz és kerekek ---------- */
  var alvaz = rect(30, 366, 584, 14, 'url(#tz-dark)', ' stroke="#000" stroke-width="1"') +
    '<path d="M128 378 C140 362 210 362 232 378 Z M470 378 C482 362 552 362 568 378 Z" fill="#1d2024"/>' +
    wheel(180, 408) + wheel(520, 408) +
    rect(30, 380, 20, 16, '#2a2e33', ' stroke="none"') + '<path d="M40 396 L40 410" stroke="#5d6672" stroke-width="3"/>';

  /* ---------- 2. Motor és mellékhajtás (a fülke alatt, szaggatottan) ---------- */
  var motor = '<g opacity=".95"><rect x="496" y="300" width="80" height="58" rx="6" fill="rgba(60,66,74,.35)" stroke="#1d2024" stroke-width="1.4" stroke-dasharray="5 3"/>' +
    [508, 522, 536, 550, 564].map(function (x) { return '<rect x="' + (x - 4) + '" y="306" width="8" height="12" rx="2" fill="#5d6672" opacity=".7"/>'; }).join('') +
    '<path d="M496 350 L74 350" stroke="#2a2e33" stroke-width="5" stroke-dasharray="10 5"/><path d="M496 350 L74 350" stroke="#e0922d" stroke-width="2" stroke-dasharray="10 5"/>' +
    '<rect x="380" y="342" width="22" height="16" rx="3" fill="#5d6672" stroke="#1d2024" stroke-width="1"/></g>';

  /* ---------- 4. Víztartály (a felépítmény belsejében) ---------- */
  var viztartaly = '<rect x="120" y="162" width="262" height="76" rx="8" fill="url(#tz-water)" stroke="#1f5f9a" stroke-width="1.6" stroke-dasharray="6 3"/>' +
    '<path d="M124 180 Q160 174 196 180 Q232 186 268 180 Q304 174 340 180 Q360 184 378 180" fill="none" stroke="#e8f4fc" stroke-width="1.6"' + NS + '/>' +
    '<path d="M190 166 L190 236 M260 166 L260 236 M330 166 L330 236" stroke="#1f5f9a" stroke-width="1" stroke-dasharray="3 3" opacity=".6"' + NS + '/>' +
    otx(251, 216, 'víz: kb. 2000–4000 liter', 'middle', 10.5);

  /* ---------- 5. Habképzőanyag-tartály ---------- */
  var habtartaly = '<rect x="390" y="162" width="66" height="76" rx="8" fill="url(#tz-foam)" stroke="#9a7a10" stroke-width="1.6" stroke-dasharray="6 3"/>' +
    '<path d="M396 186 Q412 180 428 186 Q444 192 452 186" fill="none" stroke="#fffbe0" stroke-width="1.4"' + NS + '/>' +
    otx(423, 216, 'hab', 'middle', 10.5);

  /* ---------- 14. Felépítmény és málhaterek (redőnyökkel) ---------- */
  var malhater = '<path d="M36 156 Q36 148 44 148 L462 148 Q468 148 468 156 L468 366 L36 366 Z" fill="url(#tz-red)" stroke="#5a0c06" stroke-width="1.4"/>' +
    // nyitott málhaterek sötét belseje
    rect(118, 246, 92, 116, '#2a2e33', ' stroke="#111" stroke-width="1"') + rect(216, 246, 92, 116, '#2a2e33', ' stroke="#111" stroke-width="1"') +
    // csukott redőnyök (alumínium lamellák)
    rect(314, 246, 70, 116, 'url(#tz-alu)', ' stroke="#2a2e33" stroke-width="1"') + rect(390, 246, 72, 116, 'url(#tz-alu)', ' stroke="#2a2e33" stroke-width="1"');
  for (var ly = 252; ly < 360; ly += 6) malhater += '<path d="M314 ' + ly + ' L384 ' + ly + ' M390 ' + ly + ' L462 ' + ly + '" stroke="#7d8792" stroke-width=".8"' + NS + '/>';
  malhater += rect(342, 352, 14, 6, '#2a2e33', ' stroke="none" rx="2"') + rect(419, 352, 14, 6, '#2a2e33', ' stroke="none" rx="2"') +
    // a felhúzott redőnyök tekercsei
    rect(118, 240, 92, 6, '#9aa4ae', ' stroke="#2a2e33" stroke-width=".6"') + rect(216, 240, 92, 6, '#9aa4ae', ' stroke="#2a2e33" stroke-width=".6"') +
    // fényvisszaverő csíkok
    '<path d="M36 244 L468 244" stroke="#f2e05a" stroke-width="4"' + NS + '/>' +
    // feszítővágó-jel a csukott ajtón (felszerelés címke)
    '<circle cx="426" cy="300" r="10" fill="#f6f6f2" stroke="#2a2e33" stroke-width="1"/><path d="M420 304 L426 294 L432 304" fill="none" stroke="#d62c1e" stroke-width="1.6"' + NS + '/>' +
    '<path d="M46 160 L456 160" stroke="rgba(255,255,255,.3)" stroke-width="3"' + NS + '/>';

  /* ---------- 1. Legénységi fülke ---------- */
  var CAB = '<g transform="translate(470 0) scale(0.9 1) translate(-470 0)">';
  var fulke = CAB + '<path d="M470 380 L470 196 Q470 184 484 184 L566 184 Q584 184 590 200 L606 286 Q612 300 612 318 L612 372 Q612 380 602 380 Z" fill="url(#tz-red)" stroke="#5a0c06" stroke-width="1.4"/>' +
    '<path d="M574 196 L590 200 L602 280 L584 280 Z" fill="url(#tz-glass)" stroke="#1d2a36" stroke-width="1"/>' +
    rect(540, 198, 36, 54, 'url(#tz-glass)', ' stroke="#1d2a36" stroke-width="1" rx="4"') + rect(484, 198, 48, 54, 'url(#tz-glass)', ' stroke="#1d2a36" stroke-width="1" rx="4"') +
    '<path d="M536 196 L536 372 M480 196 L480 372" stroke="#5a0c06" stroke-width="1.4"' + NS + '/>' +
    rect(522, 268, 10, 4, '#2a2e33', ' stroke="none" rx="1"') + rect(566, 268, 10, 4, '#2a2e33', ' stroke="none" rx="1"') +
    '<path d="M470 316 L612 316" stroke="#f2e05a" stroke-width="5"' + NS + '/><path d="M470 324 L612 324" stroke="#f6f6f2" stroke-width="3"' + NS + '/>' +
    // fellépők, lökhárító, fényszóró, tükör
    rect(484, 360, 40, 6, '#9aa4ae', ' stroke="#2a2e33" stroke-width=".6"') + rect(540, 360, 36, 6, '#9aa4ae', ' stroke="#2a2e33" stroke-width=".6"') +
    rect(600, 352, 18, 24, 'url(#tz-alu)', ' stroke="#2a2e33" stroke-width="1" rx="3"') +
    '<rect x="600" y="330" width="12" height="10" rx="3" fill="#fffbe0" stroke="#2a2e33" stroke-width=".8"/>' +
    '<path d="M598 214 L614 210 L616 238 L606 240" fill="none" stroke="#2a2e33" stroke-width="2"/>' +
    '<text x="508" y="300" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="800" fill="#fff"' + NS + '>112</text>' +
    '<path d="M488 190 C520 186 560 186 580 192" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="3" stroke-linecap="round"' + NS + '/></g>';

  /* ---------- 13. Megkülönböztető jelzés: kék villogók és sziréna ---------- */
  var jelzes = CAB + '<ellipse cx="536" cy="174" rx="60" ry="14" fill="url(#tz-light)"' + NS + '/>' +
    rect(496, 172, 80, 12, '#2a68d0', ' stroke="#0e2a5a" stroke-width="1" rx="4"') +
    rect(500, 174, 20, 7, '#8ec2ff', ' stroke="none" rx="2"') + rect(552, 174, 20, 7, '#8ec2ff', ' stroke="none" rx="2"') +
    rect(600, 300, 14, 10, '#2a68d0', ' stroke="#0e2a5a" stroke-width=".8" rx="2"') +
    '</g>' + rect(38, 152, 12, 10, '#2a68d0', ' stroke="#0e2a5a" stroke-width=".8" rx="2"');

  /* ---------- 11. Hordozható létra a tetőn ---------- */
  var letra = '<path d="M50 126 L452 126 M50 138 L452 138" stroke="#7d8792" stroke-width="3.6"/><path d="M50 126 L452 126 M50 138 L452 138" stroke="#e8edf2" stroke-width="1.8"/>';
  for (var lx = 60; lx < 452; lx += 18) letra += '<path d="M' + lx + ' 127 L' + lx + ' 137" stroke="#9aa4ae" stroke-width="2"/>';
  letra += rect(80, 138, 8, 10, '#2a2e33', ' stroke="none"') + rect(420, 138, 8, 10, '#2a2e33', ' stroke="none"');

  /* ---------- 12. Szívótömlők a tetőn + a szívás betétrajza ---------- */
  var szivo = '<rect x="96" y="140" width="250" height="7" rx="3.5" fill="#2a2e33"/>';
  for (var sx = 100; sx < 344; sx += 6) szivo += '<path d="M' + sx + ' 140 L' + sx + ' 147" stroke="#5d6672" stroke-width="1"' + NS + '/>';
  szivo += storz(96, 143) + storz(346, 143) +
    // betétrajz: talaj, tó, autó vázlat, szívótömlő, szívókosár, magasság
    '<path d="M622 470 L720 470 L736 500 L836 500" fill="none" stroke="#8a8f96" stroke-width="2"/>' +
    '<path d="M720 470 L736 500 L740 540 L840 540 L840 500 L736 500" fill="none"/>' +
    '<path d="M738 506 L840 506 L840 540 L742 540 Z" fill="url(#tz-water)" stroke="#1f5f9a" stroke-width="1"/>' +
    '<path d="M738 506 Q748 502 758 506 Q768 510 778 506 Q788 502 798 506 Q808 510 818 506 Q828 502 838 506" fill="none" stroke="#1f5f9a" stroke-width="1"' + NS + '/>' +
    rect(630, 440, 64, 26, 'url(#tz-red)', ' stroke="#5a0c06" stroke-width="1" rx="4"') + '<circle cx="644" cy="468" r="6" fill="#1d2024"/><circle cx="680" cy="468" r="6" fill="#1d2024"/>' +
    '<path d="M694 456 C730 456 760 470 770 500 L776 528" fill="none" stroke="#2a2e33" stroke-width="5"/>' +
    '<rect x="770" y="526" width="14" height="10" rx="2" fill="url(#tz-alu)" stroke="#2a2e33" stroke-width=".8"/>' +
    '<path d="M772 536 L782 536" stroke="#2a2e33" stroke-width="1" stroke-dasharray="1 1.5"' + NS + '/>' +
    arrow(812, 520, 812, 462, '#e0922d', 1.6) + arrow(812, 462, 812, 520, '#e0922d', 1.6) +
    txt(820, 446, 'max.', 'lbl-muted', ' font-size="10" text-anchor="end"') + txt(838, 458, 'kb. 7–8 m', 'lbl-muted', ' font-size="10" text-anchor="end"') +
    txt(622, 428, 'a légnyomás tolja fel a vizet', 'lbl-muted', ' font-size="10"') +
    txt(780, 526, 'szívókosár', 'lbl-muted', ' font-size="9.5" text-anchor="end"');

  /* ---------- 8. Gyorsbeavatkozó tömlődob ---------- */
  var tomlodob = '<circle cx="164" cy="300" r="40" fill="#5d6672" stroke="#1d2024" stroke-width="1.4"/>' +
    [36, 31, 26, 21].map(function (r) { return '<circle cx="164" cy="300" r="' + r + '" fill="none" stroke="#d62c1e" stroke-width="5"/><circle cx="164" cy="300" r="' + r + '" fill="none" stroke="#f0503c" stroke-width="1.6"' + NS + '/>'; }).join('') +
    '<circle cx="164" cy="300" r="12" fill="url(#tz-alu)" stroke="#2a2e33" stroke-width="1"/><circle cx="164" cy="300" r="3" fill="#2a2e33"/>' +
    '<path d="M196 320 C204 336 202 352 192 360" fill="none" stroke="#d62c1e" stroke-width="5"/>' +
    rect(184, 356, 16, 8, '#2a2e33', ' stroke="#000" stroke-width=".6" rx="2"');

  /* ---------- 9. Nyomótömlők (feltekercselve, Storz-kapoccsal) ---------- */
  var tomlo = [[240, 272, 20, '#e8e4d8'], [284, 272, 20, '#e8e4d8'], [240, 316, 20, '#d9d2bf'], [284, 316, 20, '#d9d2bf']].map(function (t) {
    return '<circle cx="' + t[0] + '" cy="' + t[1] + '" r="' + t[2] + '" fill="' + t[3] + '" stroke="#5d5a50" stroke-width="1"/>' +
      [15, 10, 5].map(function (r) { return '<circle cx="' + t[0] + '" cy="' + t[1] + '" r="' + r + '" fill="none" stroke="#9a9484" stroke-width=".8"/>'; }).join('') +
      storz(t[0] + t[2] - 2, t[1]);
  }).join('');

  /* ---------- 10. Sugárcső (a málhatérben + betétrajz a sugarakkal) ---------- */
  var sugarcso = '<path d="M226 350 L270 350 L282 346 L282 358 L270 354 L226 354 Z" fill="url(#tz-alu)" stroke="#2a2e33" stroke-width="1"/>' +
    rect(220, 346, 10, 12, '#d62c1e', ' stroke="#2a2e33" stroke-width=".8" rx="2"') +
    // betétrajz: nagy sugárcső
    '<path d="M628 304 L652 304 L652 296 L700 300 L716 298 L716 318 L700 316 L652 320 L652 312 L628 312 Z" fill="url(#tz-alu)" stroke="#2a2e33" stroke-width="1.2"/>' +
    rect(660, 286, 10, 14, '#2a2e33', ' stroke="#000" stroke-width=".6" rx="2"') +
    '<path d="M665 286 L676 276" stroke="#d62c1e" stroke-width="3" stroke-linecap="round"/>' +
    rect(700, 296, 16, 24, '#d62c1e', ' stroke="#5a0c06" stroke-width="1" rx="3"') +
    // kötött sugár (felső) és szórt sugár (alsó, kúpos)
    '<path d="M718 300 C760 296 800 296 840 300" fill="none" stroke="#3a8ef0" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M718 316 L840 286 L840 372 Z" fill="rgba(58,142,240,.18)" stroke="#3a8ef0" stroke-width="1" stroke-dasharray="3 2"/>';
  for (var d = 0; d < 26; d++) { var px = 730 + (d * 37) % 108, py = 318 + ((d * 23) % 46) * (px - 718) / 122 - 6; sugarcso += '<circle cx="' + px + '" cy="' + f(py) + '" r="1.3" fill="#3a8ef0"' + NS + '/>'; }
  sugarcso += txt(780, 290, 'kötött sugár: messzire', 'lbl-muted', ' font-size="10" text-anchor="middle"') +
    txt(622, 352, 'szórt sugár (vízköd): jobban', 'lbl-muted', ' font-size="10"') +
    txt(622, 366, 'hűt, és védőfalat ad', 'lbl-muted', ' font-size="10"');

  /* ---------- 6. Tűzoltószivattyú (a jármű végén + metszetrajz) ---------- */
  var szivattyu = '<path d="M74 312 C56 312 50 330 58 342 C66 354 88 354 94 340 L94 318 Z" fill="url(#tz-alu)" stroke="#2a2e33" stroke-width="1.2"/>' +
    '<circle cx="74" cy="332" r="12" fill="#9aa4ae" stroke="#2a2e33" stroke-width="1"/>' +
    // a metszetrajz: csigaház, járókerék, szívó- és nyomócsonk
    '<path d="M731 128 m-62 0 a62 62 0 1 1 62 62 L760 190 L760 214" fill="none"/>' +
    '<path d="M700 120 C700 82 730 64 760 70 C792 76 808 104 802 136 C796 166 770 184 740 186 L740 196 L802 196 L802 154" fill="none" stroke="none"/>' +
    '<path d="M728 186 C690 184 668 154 672 122 C676 88 706 64 740 66 C776 68 800 96 800 128 L800 150 L840 150 L840 174 L800 174 C790 186 766 190 744 188 Z" fill="url(#tz-alu)" stroke="#2a2e33" stroke-width="1.4"/>' +
    '<circle cx="736" cy="126" r="40" fill="#e8f4fc" stroke="#2a2e33" stroke-width="1"/>';
  for (var b = 0; b < 6; b++) {
    var a0 = b * Math.PI / 3;
    szivattyu += '<path d="M' + f(736 + 12 * Math.cos(a0)) + ' ' + f(126 + 12 * Math.sin(a0)) + ' Q' + f(736 + 26 * Math.cos(a0 + 0.35)) + ' ' + f(126 + 26 * Math.sin(a0 + 0.35)) + ' ' + f(736 + 36 * Math.cos(a0 + 0.9)) + ' ' + f(126 + 36 * Math.sin(a0 + 0.9)) + '" fill="none" stroke="#2a68d0" stroke-width="3.4" stroke-linecap="round"/>';
  }
  szivattyu += '<circle cx="736" cy="126" r="11" fill="#9fd0f2" stroke="#1f5f9a" stroke-width="1.4"/>' +
    arrow(752, 112, 760, 104, '#2a68d0', 1.4) +
    '<path d="M760 96 A34 34 0 0 1 770 140" fill="none" stroke="#e0922d" stroke-width="1.6"' + NS + '/>' + arrow(772, 132, 770, 140, '#e0922d', 1.6) +
    arrow(806, 162, 846, 162, '#3a8ef0', 2.4) +
    txt(736, 130, 'be', 'lbl', ' font-size="9" text-anchor="middle"') +
    txt(844, 192, 'ki: nyomás', 'lbl-muted', ' font-size="10" text-anchor="end"') +
    txt(622, 204, 'a forgó járókerék kifelé hajítja a vizet', 'lbl-muted', ' font-size="10"');

  /* ---------- 7. Szivattyú-kezelőpanel (a jármű végén, nyitott redőnnyel) ---------- */
  var kezelo = rect(40, 246, 72, 116, '#3a3f46', ' stroke="#111" stroke-width="1"') +
    rect(40, 240, 72, 6, '#9aa4ae', ' stroke="#2a2e33" stroke-width=".6"') +
    gauge(58, 266, 10, 60) + gauge(84, 266, 10, -40) +
    rect(98, 256, 8, 26, '#f6f6f2', ' stroke="#2a2e33" stroke-width=".8"') + rect(99, 268, 6, 13, '#3a8ef0', ' stroke="none"') +
    '<path d="M50 292 L64 286 M74 292 L88 286" stroke="#e0922d" stroke-width="3" stroke-linecap="round"/>' +
    storz(104, 312) + storz(104, 336) +
    '<circle cx="46" cy="300" r="3" fill="#2fd16a"/><circle cx="46" cy="310" r="3" fill="#d64545"/>';

  /* ---------- Feliratok ---------- */
  var overlay =
    otx(250, 104, 'hordozható létra', 'middle', 10.5) + lead(250, 108, 250, 126) +
    otx(392, 104, 'szívótömlők', 'start', 10.5) + lead(398, 108, 340, 142) +
    otx(540, 150, 'kék villogók', 'middle', 10.5) +
    otx(120, 74, 'víztartály', 'middle', 10.5) + lead(120, 78, 140, 166) +
    otx(470, 74, 'habképzőanyag', 'middle', 10.5) + lead(470, 78, 440, 166) +
    otx(28, 470, 'kezelőpanel', 'start', 10.5) + lead(60, 460, 64, 352) +
    otx(28, 500, 'szivattyú', 'start', 10.5) + lead(60, 490, 74, 346) +
    otx(124, 520, 'tömlődob', 'start', 10.5) + lead(160, 510, 164, 342) +
    otx(222, 470, 'nyomótömlők', 'start', 10.5) + lead(250, 460, 248, 336) +
    otx(222, 500, 'sugárcső', 'start', 10.5) + lead(252, 490, 254, 356) +
    otx(330, 470, 'málhaterek (redőny)', 'start', 10.5) + lead(350, 460, 350, 362) +
    otx(330, 520, 'mellékhajtás a szivattyúhoz', 'start', 10.5) + lead(400, 510, 391, 358) +
    otx(548, 470, 'motor', 'middle', 10.5) + lead(548, 460, 540, 358) +
    otx(548, 500, 'legénységi fülke', 'middle', 10.5) + lead(548, 490, 556, 380) +
    otx(680, 166, 'csigaház', 'end', 10) +
    otx(694, 84, 'járókerék', 'end', 10) + lead(696, 88, 712, 104) +
    otx(704, 456, 'szívótömlő', 'start', 10);

  STUDIE.addModel({
    id: 'tuzoltoauto',
    title: 'Tűzoltóautó',
    icon: '🚒',
    color: '#d62c1e',
    category: 'Járművek',
    keywords: 'tűzoltóautó gépjárműfecskendő fecskendő tűzoltóság tűzoltó szivattyú centrifugális szivattyú járókerék csigaház víztartály habképzőanyag hab tömlődob gyorsbeavatkozó tömlő nyomótömlő B-tömlő C-tömlő Storz-kapocs sugárcső kötött sugár szórt sugár vízköd szívótömlő szívókosár szívómagasság tűzcsap létra málhatér redőny legénységi fülke megkülönböztető jelzés kék villogó sziréna mellékhajtás motor 112 105 oltás hűtés fire engine fire truck pump hose nozzle ladder siren Storz Széchenyi Ödön',
    summary: 'A gépjárműfecskendő a tűzoltók „mindenese”: vizet és habképzőanyagot visz, egy nagy teljesítményű centrifugális szivattyúval nagy nyomásra hozza, és tömlőkön, sugárcsöveken át a tűzre juttatja. A fülkében utazik a raj, a málhaterekben pedig létra, tömlők, mentőeszközök és műszaki felszerelés van.',
    scale: 'egy gépjárműfecskendő kb. 8–9 m hosszú, 3–3,5 m magas, 13–18 tonna; víztartálya kb. 2000–4000 liter, szivattyúja kb. 10 bar nyomáson percenként kb. 2000 litert ad',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Amikor riasztás jön, a tűzoltók perceken belül útnak indulnak. A **legénységi fülkében** utazik a raj, a **kék villogó** és a **sziréna** utat kér a forgalomban.\n\nA helyszínen a víz először a jármű saját **víztartályából** jön. A motor a **mellékhajtáson** át meghajtja a **szivattyút**, amely nagy nyomásra hozza a vizet. Gyors oltáshoz a **tömlődobról** letekert tömlőt használják; nagyobb tűznél **nyomótömlőket** fektetnek le, a végükre **sugárcső** kerül. Ha a tartály kiürül, egy **tűzcsapról** vagy **szívótömlővel** egy tóból, patakból vesznek vizet. Olaj- és folyadéktüzeket **habbal** oltanak.\n\nA víz főleg **hűtéssel** olt: elpárologva rengeteg hőt von el. ⚠ Tűz esetén hívd a **112**-t (vagy a 105-öt), menj ki a szabadba, és ne a lépcsőházba, ha az füsttel telt! Égő olajra soha ne önts vizet!',
    parts: [
      {
        id: 'fulke', z: 3, name: 'Legénységi fülke', svg: fulke, explode: [26, 0], badge: [578, 236], en: 'crew cab',
        what: 'A jármű elején a **duplafülke**: elöl a gépjárművezető és a parancsnok, hátul a raj többi tagja ül. Gyakran már útközben felveszik a **légzőkészüléket**, amely az ülések háttámlájában van – így a helyszínen azonnal bevethetők. A fülkében rádió, térképes navigáció és a riasztási adatok kijelzője is van.',
        madeOf: 'Acél vagy alumínium fülke, biztonsági üvegek, ülésekbe épített légzőkészülék-tartók, rádió és navigáció.',
        how: 'A tűzoltóautót egy teherautó-alvázra építik: a gyári fülkét meghosszabbítják (duplafülke), vagy eleve személyzeti fülkével rendelik; a felépítményt egy erre szakosodott gyártó készíti.',
        fact: 'A szokásos magyar gépjárműfecskendőben általában 6 fő utazik: a gépjárművezető és egy 5 fős raj.'
      },
      {
        id: 'motor', z: 7, name: 'Motor és mellékhajtás', svg: motor, explode: [0, 26], badge: [566, 344], en: 'engine and power take-off (PTO)', link: 'benzinmotor',
        what: 'A fülke alatti **dízelmotor** nemcsak a kerekeket hajtja: a helyszínen egy **mellékhajtáson** (kardántengelyen) át a **tűzoltószivattyút** is forgatja. Szivattyúzáskor a jármű áll, a motor viszont dolgozik – a gépjárművezető ilyenkor szivattyúkezelő („gépkezelő”) lesz.',
        madeOf: 'Turbófeltöltős dízelmotor, sebességváltó, mellékhajtás (teljesítményleadó tengely), kardántengely.',
        how: 'A mellékhajtást a sebességváltóra vagy a motorra szerelik; bekapcsolásakor a forgatónyomaték a kardántengelyen át a jármű végén lévő szivattyúba jut.',
        fact: 'Hosszú oltásnál a motor órákig jár egy helyben – ezért a tűzoltóautók hűtőrendszerét erre külön méretezik.'
      },
      {
        id: 'alvaz', z: 0, name: 'Alváz és kerekek', svg: alvaz, explode: [0, 20], badge: [266, 404], en: 'chassis and wheels',
        what: 'A tűzoltóautó egy erős **teherautó-alvázra** épül. Sok víz van rajta (1 liter víz 1 kg!), ezért nehéz: kb. 13–18 tonna. A terepen is járnia kell, ezért sok tűzoltóautó **összkerékhajtású**, nagy hasmagassággal.',
        madeOf: 'Acél alvázkeret, rugózás, futómű, nagy teherbírású abroncsok, légfék.',
        how: 'A felépítményt rugalmas rögzítéssel szerelik az alvázra, hogy a keret csavarodása ne tegye tönkre a tartályt és a dobozt.',
        fact: 'A tele tartályos tűzoltóautó kanyarban könnyebben megdől – ezért a víztartályt hullámtörő falak osztják részekre, hogy a víz ne lötyögjön.'
      },
      {
        id: 'viztartaly', z: 2, name: 'Víztartály', svg: viztartaly, explode: [0, -36], badge: [252, 178], en: 'water tank',
        lesson: 'fiz-alap/nyomas',
        what: 'A felépítmény belsejében egy nagy **víztartály** van: kb. **2000–4000 liter** víz. Ezzel a tűzoltók azonnal oltani kezdhetnek, amíg kiépítik a tömlővezetéket egy tűzcsaphoz. Belül **hullámtörő falak** osztják rekeszekre, hogy a víz ne lötyögjön ide-oda kanyarodáskor és fékezéskor.',
        madeOf: 'Üvegszál-erősítésű műanyag vagy rozsdamentes acél, belső hullámtörő falakkal.',
        how: 'A tartályt a felépítmény közepére, a hátsó tengely fölé építik, hogy a súlya jól eloszoljon. Tűzcsapról vagy szívással menet közben is újratölthető.',
        uni: 'A víz oltóhatása főleg a **hűtés**: 1 kg víz 20 °C-ról 100 °C-ra melegítése kb. 0,34 MJ, elpárologtatása további kb. 2,26 MJ hőt von el. A finom cseppekből álló szórt sugár nagy fajlagos felülete miatt gyorsan párolog, ezért egységnyi vízzel több hőt von el, mint a kötött sugár. A keletkező gőz (kb. 1700-szoros térfogat) a levegő oxigénjét is kiszorítja.',
        fact: 'Egy tele, 3000 literes tartály vize kb. 1,5 perc alatt el is fogyhat, ha a szivattyú teljes teljesítménnyel dolgozik.'
      },
      {
        id: 'habtartaly', z: 2, name: 'Habképzőanyag-tartály', svg: habtartaly, explode: [10, -36], badge: [470, 200], en: 'foam concentrate tank',
        what: 'Egy kisebb tartályban **habképzőanyag** van. A szivattyú ezt kevés arányban a vízhez keveri, a sugárcső pedig levegőt kever bele – így **hab** keletkezik. A hab **befedi** az égő folyadékot (pl. benzint, olajat), elzárja a levegőtől, és megakadályozza, hogy a gőze tovább égjen. Vízzel az ilyen tüzet nem lehet eloltani, mert a víz lesüllyed, az égő folyadék pedig szétterül rajta.',
        madeOf: 'Műanyag tartály, adagoló (bekeverő), habképzőanyag (felületaktív anyagok vizes oldata).',
        how: 'A bekeverő a víz áramlásába a beállított arányban (általában néhány százaléknyi) habképzőanyagot szív be; a habsugárcső levegőt kever a habosítandó oldathoz.',
        fact: 'A habokat a habszám szerint osztják: a nehézhab sűrű és messzire lőhető, a könnyűhab egész termeket, pincéket tölthet ki.'
      },
      {
        id: 'szivattyu', z: 4, name: 'Tűzoltószivattyú (centrifugális)', svg: szivattyu, explode: [-20, 10], badge: [646, 64], en: 'centrifugal fire pump', link: 'vizeromu',
        lesson: 'fiz-alap/nyomas',
        what: 'A jármű végén egy **centrifugális szivattyú** van. Belsejében a **járókerék** – egy lapátokkal ellátott kerék – gyorsan forog, és a középen beáramló vizet **kifelé hajítja**. A **csigaház** összegyűjti a vizet, és a nyomócsonkhoz vezeti – közben a víz sebessége **nyomássá** alakul. Egy szokásos gépjárműfecskendő szivattyúja kb. **10 bar** nyomáson percenként kb. **2000 liter** vizet ad.',
        madeOf: 'Könnyűfém vagy bronz csigaház, bronz vagy rozsdamentes járókerék, tengelytömítés, légtelenítő (vákuum-) szivattyú a szíváshoz.',
        how: 'A járókereket öntik és kiegyensúlyozzák; a szivattyút a mellékhajtás forgatja. Mivel a centrifugális szivattyú levegőt nem tud szívni, szíváskor egy külön **légtelenítő** szívja ki a levegőt a szívótömlőből.',
        uni: 'A centrifugális szivattyú emelőmagassága a kerületi sebesség négyzetével arányos (Euler-egyenlet: `H = (u₂·c₂u − u₁·c₁u)/g`). Az affinitási törvények szerint a fordulatszámmal `Q ∝ n`, `H ∝ n²`, `P ∝ n³`. A munkapont a szivattyú Q–H jelleggörbéjének és a csővezeték (tömlők) jelleggörbéjének metszéspontja; a tömlők súrlódási nyomásvesztesége közelítőleg a térfogatáram négyzetével nő. Szíváskor a szívóoldali nyomás nem eshet a víz gőznyomása alá, különben **kavitáció** lép fel (NPSH-feltétel).',
        fact: 'A szivattyú nyomásával a víz kb. 100 m magasra emelkedne – 1 bar nyomás kb. 10 m vízoszlopnak felel meg.'
      },
      {
        id: 'kezelo', z: 3, name: 'Szivattyú-kezelőpanel', svg: kezelo, explode: [-16, 0], badge: [76, 226], en: 'pump operator panel',
        what: 'A jármű végén, a redőny mögött vannak a szivattyú **műszerei és kezelőszervei**. A **nyomásmérő** a kimenő víz nyomását, a **vákuummérő** a szívást mutatja, a függőleges skála a **tartály vízszintjét**. A karokkal a gépkezelő nyitja-zárja a **nyomócsonkokat** (Storz-kapcsokkal) és állítja a motor fordulatszámát.',
        madeOf: 'Nyomás- és vákuummérők, tartályszint-kijelző, csapok és karok, elektronikus vezérlés, megvilágítás.',
        how: 'A modern járműveken elektronika szabályozza a nyomást: ha egy sugárcsövet elzárnak, a fordulatszám magától csökken, hogy a többi sugárcsőnél ne ugorjon meg a nyomás.',
        fact: 'A gépkezelőnek folyamatosan figyelnie kell a műszereket: ha egy tömlő megtörik vagy kiürül a tartály, azonnal be kell avatkoznia.'
      },
      {
        id: 'tomlodob', z: 4, name: 'Gyorsbeavatkozó tömlődob', svg: tomlodob, explode: [0, 30], badge: [204, 262], en: 'hose reel (first-attack hose)',
        what: 'Egy dobra feltekert, **merev falú** tömlő, amely mindig a szivattyúhoz van kötve. Mivel nem lapul össze, víz van benne, és csak le kell tekerni: a tűzoltók **másodperceken belül** olthatnak vele – innen a neve. Kisebb tüzekhez (autó, konténer, szobatűz kezdete) gyakran ez is elég.',
        madeOf: 'Formatartó gumi- vagy műanyag tömlő (kb. 25–33 mm belső átmérő), forgatható dob, kézi vagy villanymotoros felcsévélés, pisztolysugárcső.',
        how: 'A dob tengelyén egy forgó csatlakozó vezeti a vizet a tömlőbe, így tekerés közben is nyomás alatt maradhat.',
        fact: 'A gyorsbeavatkozó tömlő kis átmérője miatt kevesebb vizet ad, de sokkal gyorsabban bevethető, mint a lefektetendő nyomótömlők.'
      },
      {
        id: 'tomlo', z: 4, name: 'Nyomótömlők (Storz-kapoccsal)', svg: tomlo, explode: [0, 30], badge: [262, 294], en: 'lay-flat delivery hoses with Storz couplings',
        what: 'A lapos, feltekercselt **nyomótömlőkből** építik ki a vízvezetéket a szivattyútól a tűzig. Nagyobb átmérőjű (**B**, 75 mm) tömlő viszi a vizet egy elosztóig, onnan vékonyabb (**C**, 52 mm) tömlők a sugárcsövekig. A darabok végén **Storz-kapocs** van: két egyforma fele van, ezért bármelyik végük összeilleszthető, egy negyed fordulattal.',
        madeOf: 'Szőtt poliészter köpeny belül gumi- vagy műanyag béléssel; alumínium Storz-kapcsok.',
        how: 'A tömlőket általában 20 m-es darabokban, dupla tekercsben tárolják, hogy egy mozdulattal lefektethetők legyenek. Használat után kimossák, kiszárítják és nyomáspróbának vetik alá.',
        fact: 'A Storz-kapcsot a 19. század végén szabadalmaztatták Németországban – ma szinte egész Európában ezt használják.'
      },
      {
        id: 'sugarcso', z: 5, name: 'Sugárcső', svg: sugarcso, explode: [0, 30], badge: [640, 270], en: 'fire nozzle (straight stream and spray)',
        lesson: 'tulelotudas/otthoni-veszhelyzet',
        what: 'A tömlő végén lévő **sugárcsővel** irányítják a vizet. Elzárható, és a fejét elforgatva állítható: a **kötött sugár** messzire és mélyre hatol, a **szórt sugár** (vízköd) finom cseppjei gyorsabban párolognak, jobban **hűtenek**, és **védőfalat** adnak a hő ellen. A víz kiáramlása erősen **visszalöki** a sugárcsövet – ezért két kézzel, biztos állásban fogják.',
        madeOf: 'Alumínium vagy rozsdamentes acél test, forgatható fej, elzárókar, Storz-kapocs, gumírozott markolat.',
        how: 'A fejben egy állítható résen vagy turbinaszerű fogaskoszorún át áramlik ki a víz; ennek elforgatásával változik a kúp szöge.',
        uni: 'A kiáramló víz impulzusárama `F = ρ·Q·v` reakcióerőt ad: pl. 200 l/perc (3,3 kg/s) és 30 m/s kiáramlási sebesség esetén kb. 100 N, ami tartósan megterhelő. A kötött sugár hatótávolsága a kiáramlási sebességtől (`v ≈ √(2p/ρ)`) és a légellenállástól függ.',
        fact: '⚠ Áram alatt lévő berendezést csak erre kijelölt eszközzel és biztonsági távolságból szabad oltani – a vízsugár vezetheti az áramot.'
      },
      {
        id: 'letra', z: 6, name: 'Hordozható létra', svg: letra, explode: [0, -26], badge: [40, 112], en: 'portable extension ladder',
        what: 'A tetőn egy **többrészes, összetolható létra** van. Ezzel jutnak fel az emeleti ablakokhoz, tetőkre, vagy hidat képeznek árkok fölött. Magasabb épületekhez külön járművet, **magasból mentő** (forgó létrás vagy emelőkosaras) autót riasztanak.',
        madeOf: 'Könnyűfém (alumínium) vagy fa szárak és fokok, csúszógörgők, kötél és biztosító kampók.',
        how: 'A létrát gyorsan levehető tartókban rögzítik a tetőn; a részek egymásba tolva szállíthatók, és kötéllel húzhatók ki a kívánt hosszra.',
        fact: 'Egy létrát kb. 70°-os szögben kell a falnak támasztani: túl meredeken hátrabillenhet, túl laposan megcsúszhat.'
      },
      {
        id: 'szivo', z: 5, name: 'Szívótömlők (szívás nyílt vízből)', svg: szivo, explode: [0, -36], badge: [644, 520], en: 'hard suction hoses and suction strainer',
        what: 'Ha nincs tűzcsap, a tűzoltók egy **tóból, patakból** vagy kútból is tudnak vizet venni. Ehhez **merev falú szívótömlőket** kapcsolnak össze, a végükre **szívókosarat** tesznek. A szivattyú kiszívja a levegőt a tömlőből, és a **külső légnyomás** tolja fel a vizet. Ezért legfeljebb kb. **7–8 m** mélyről lehet szívni – a légnyomás elméletileg is csak kb. 10 m-es vízoszlopot tud megtartani.',
        madeOf: 'Spirálmerevítéses gumi- vagy műanyag tömlő (nem lapul össze a vákuumtól), Storz-kapcsok, szívókosár visszacsapó szeleppel és szűrővel.',
        how: 'A szívókosár szűrője kiszűri az iszapot, a köveket és a halakat; a visszacsapó szelep megakadályozza, hogy a víz kifolyjon a tömlőből, amikor a szivattyú leáll.',
        uni: 'A szívómagasság felső határa `h_max = (p_légk − p_gőz)/(ρ·g) − h_veszt − NPSH_r`. Tengerszinten `p_légk ≈ 101 kPa`, ez kb. 10,3 m vízoszlop; ebből le kell vonni a víz gőznyomását, a szívóoldali súrlódási veszteséget és a szivattyú NPSH-igényét – így a gyakorlatban kb. 7–8 m marad. Magasabb hőmérsékletű víznél és nagy tengerszint feletti magasságban ez tovább csökken.',
        fact: 'A régi kézi „fecskendők” is már a 17–18. században szívtak vizet tömlőn át – a dugattyúkat a tűzoltók pumpálták.'
      },
      {
        id: 'jelzes', z: 6, name: 'Megkülönböztető jelzés', svg: jelzes, explode: [0, -20], badge: [470, 152], en: 'blue emergency lights and siren',
        what: 'A tetőn és elöl a **kék villogók**, a lökhárítóban a **sziréna** hangszórója jelzi, hogy a jármű sürgős riasztásra megy. Ilyenkor a többi járműnek **utat kell adnia**: félrehúzódni, megállni – akár a piros lámpánál is óvatosan továbbengedni.',
        madeOf: 'LED-es fényhíd és villogók, elektronikus szirénavezérlő, nagy teljesítményű hangszóró.',
        how: 'A villogók és a sziréna a fülkéből kapcsolható; a modern LED-es fényhidak villogási mintája nappal is jól látható.',
        fact: 'A tűzoltóautó vörös színe hagyomány: régen a vörös festék volt a legolcsóbb és a legfeltűnőbb.'
      },
      {
        id: 'malhater', z: 1, name: 'Felépítmény és málhaterek', svg: malhater, explode: [0, 0], badge: [348, 286], en: 'body and equipment lockers (roller shutters)',
        what: 'A felépítmény oldalán **redőnyökkel** zárt **málhaterek** vannak, bennük minden eszközzel pontosan a helyén: tömlők, sugárcsövek, elosztó, légzőkészülékek, áramfejlesztő, világítás, **feszítővágó** és más műszaki mentőeszközök (pl. autóbalesethez). Így a tűzoltók sötétben is tudják, mit hol találnak.',
        madeOf: 'Alumínium vagy üvegszálas doboz, alumínium redőnyök, kihúzható és lehajtható tartók, belső világítás.',
        how: 'A málhatereket a jármű feladataihoz tervezik: a nehéz eszközök alulra, a gyakran használtak könnyen elérhető helyre kerülnek. A redőny gyorsabban nyílik, mint egy ajtó, és nem áll ki az útra.',
        fact: 'Egy mai tűzoltóautó felszerelése több száz tételből áll – a tűzoltók rendszeresen gyakorolják, hogy vakon is megtalálják őket.'
      }
    ],
    uni: {
      text: 'A gépjárműfecskendő hidraulikai rendszere egy **centrifugális szivattyú** köré épül, amelyet a jármű motorja mellékhajtáson át hajt. A szivattyú munkapontját a Q–H jelleggörbe és a tömlőrendszer jelleggörbéje (geodetikus emelés + súrlódási veszteség, közelítőleg `Δp ∝ Q²`) metszéspontja adja. Az affinitási törvények (`Q ∝ n`, `H ∝ n²`, `P ∝ n³`) szerint a fordulatszám kis növelése is jelentősen növeli a nyomást és a teljesítményigényt.\n\n**Szívás:** a centrifugális szivattyú levegőt nem szállít, ezért légtelenítő (vákuum-) szivattyú teszi szívóképessé. A szívómagasságot a légköri nyomás (kb. 10,3 m vízoszlop), a víz gőznyomása, a súrlódás és a szivattyú NPSH-igénye korlátozza; a határ átlépésekor kavitáció lép fel.\n\n**Oltáselmélet:** az égéshez éghető anyag, oxigén és gyulladási hőmérséklet kell (tűzháromszög). A víz főleg hűt (párolgáshő kb. 2,26 MJ/kg), a hab elszigetel és elfojt, a szén-dioxid és a por az oxigént szorítja ki, illetve a láncreakciót gátolja. A sugárcső reakcióereje `F = ρ·Q·v`, ezért a nagy térfogatáramú sugárcsöveket két ember vagy állvány tartja.',
      terms: ['mechanika/ero']
    },
    steps: [
      { icon: '🚨', title: '1. Riasztás és vonulás', text: 'A raj beszáll a **legénységi fülkébe**, a **motor** indul, a **kék villogó** és a sziréna utat kér.', parts: ['fulke', 'motor', 'jelzes'] },
      { icon: '⚙️', title: '2. Szivattyú bekapcsolása', text: 'A helyszínen a gépkezelő bekapcsolja a **mellékhajtást**: a motor most a **szivattyút** forgatja. A műszereket a **kezelőpanelen** figyeli.', parts: ['motor', 'szivattyu', 'kezelo'] },
      { icon: '💧', title: '3. Első beavatkozás', text: 'A **gyorsbeavatkozó tömlőt** letekerik, a víz a **víztartályból** jön – másodperceken belül olthatnak.', parts: ['tomlodob', 'viztartaly'] },
      { icon: '🧯', title: '4. Tömlővezeték kiépítése', text: 'A **málhaterekből** kiveszik a **nyomótömlőket**, Storz-kapcsokkal összekötik, a végére **sugárcső** kerül.', parts: ['malhater', 'tomlo', 'sugarcso'] },
      { icon: '🚰', title: '5. Utánpótlás', text: 'Ha fogy a víz, tűzcsapra kapcsolódnak, vagy **szívótömlővel** nyílt vízből szívnak.', parts: ['szivo', 'szivattyu', 'viztartaly'] },
      { icon: '🫧', title: '6. Folyadéktűz: hab', text: 'Olaj- vagy benzintűznél a **habképzőanyagot** a vízhez keverik, és habbal fedik be az égő folyadékot.', parts: ['habtartaly', 'sugarcso'] },
      { icon: '🪜', title: '7. Mentés magasból', text: 'A **létrát** levéve az emeleti ablakhoz támasztják, és kimentik a bennrekedteket.', parts: ['letra'] },
      { icon: '🧹', title: '8. Visszaállás', text: 'Oltás után a tömlőket feltekerik, a **víztartályt** feltöltik – az autó újra bevethető.', parts: ['tomlo', 'viztartaly', 'alvaz'] }
    ],
    history: [
      { year: 'Kr. e. 3. század', text: 'Az alexandriai **Ktészibioszt** tartják a dugattyús szivattyú feltalálójának; Hérón később egy ilyen elven működő, tűzoltásra is használható fecskendőt ír le.' },
      { year: 'Kr. u. 6', text: 'Augustus császár Rómában megszervezi a **vigiles** nevű, éjjel-nappal szolgálatot teljesítő őr- és tűzoltó testületet.' },
      { year: '1672', text: 'Jan **van der Heyden** holland festő és feltaláló Amszterdamban bemutatja a hajlékony, **bőrből készült tömlőt** – a víz így a tűz közelébe vihető, nem kell vödörrel hordani.' },
      { year: '1829–1830', text: 'Londonban Braithwaite és Ericsson megépíti az egyik első **gőzhajtású tűzoltófecskendőt**.' },
      { year: '1870', text: 'Budapesten gróf **Széchenyi Ödön** – Széchenyi István fia – vezetésével megkezdi szolgálatát a fővárosi önkéntes és hivatásos tűzoltóság.' },
      { year: '19. század vége', text: 'Elterjed a **Storz-kapocs**, amellyel a tömlők gyorsan, egyformán összekapcsolhatók.' },
      { year: '20. század eleje', text: 'Megjelennek az első **benzinmotoros** tűzoltóautók; a lovas fecskendőket néhány évtized alatt felváltják a motoros járművek.' }
    ],
    quiz: [
      { q: 'Milyen elven működik a tűzoltóautó szivattyúja?', options: ['Forgó járókerék hajítja kifelé a vizet', 'Két dugattyú felváltva préseli ki a vizet', 'Sűrített levegő préseli ki a tartályból', 'A víz súlya miatt magától kifolyik'], answer: 0, explain: 'A centrifugális szivattyú járókereke a középen belépő vizet kifelé hajítja, a csigaház pedig a sebességet nyomássá alakítja.' },
      { q: 'Kb. milyen mélyről tud vizet szívni egy tűzoltószivattyú?', options: ['Kb. 7–8 m-ről', 'Akár 50 m-ről is', 'Legfeljebb 1 m-ről', 'Bármilyen mélyről'], answer: 0, explain: 'A vizet a külső légnyomás tolja fel a kiürített tömlőben; ez elméletileg kb. 10 m-es vízoszlopot tart meg, a gyakorlatban kb. 7–8 m-ről lehet szívni.' },
      { q: 'Miért nem szabad égő olajra vizet önteni?', options: ['Szétfröccsenti a lángoló olajat', 'Mert a víz maga is meggyullad az olajtól', 'Mert a víz túl hideg hozzá', 'Mert az olaj elnyeli a vizet'], answer: 0, explain: 'A víz lesüllyed az olaj alá, hirtelen gőzzé válik, és szétrobbantja az égő olajat. Olajtüzet le kell fedni (fedővel, habbal).' },
      { q: 'Hogyan olt elsősorban a víz?', options: ['Hűt', 'Megköti az oxigént vegyileg', 'Elektromosan kioltja a lángot', 'Lefedi, mint egy takaró'], answer: 0, explain: 'A víz felmelegedve és elpárologva rengeteg hőt von el, így az égő anyag a gyulladási hőmérséklete alá hűl.' },
      { q: 'Mire jó a gyorsbeavatkozó tömlődob?', options: ['Azonnal lehet vele oltani', 'Ezzel szívnak vizet a közeli patakból', 'Ezen tárolják a mentőkötelet', 'Ezzel töltik fel a habtartályt'], answer: 0, explain: 'A dobon lévő merev falú tömlő mindig a szivattyúhoz van kötve és víz van benne: csak le kell tekerni.' },
      { q: 'Mi a különleges a Storz-kapocsban?', options: ['A két fele egyforma', 'Csavarmenettel kell sokáig tekerni', 'Csak egy irányba szerelhető össze', 'Mágnes tartja össze a két tömlőt'], answer: 0, explain: 'A Storz-kapocs két fele egyforma, ezért bármelyik tömlővég bármelyikhez csatlakoztatható egy negyed fordulattal.' },
      { q: 'Mit jelent a sugárcső „szórt sugár” állása?', options: ['Apró cseppekben, kúpban permetez', 'A sugár messzebbre jut, mint kötve', 'A víz habbá alakul át a fejben', 'A sugárcső teljesen el van zárva'], answer: 0, explain: 'A szórt sugár finom cseppjei gyorsan párolognak, jobban hűtenek, és védőfalat adnak a hő ellen; a kötött sugár jut messzebbre.' },
      { q: 'Melyik az egységes európai segélyhívó szám?', options: ['112', '104', '911', '1812'], answer: 0, explain: 'A 112 az egész Európai Unióban hívható; Magyarországon a tűzoltóság közvetlen száma a 105.' }
    ]
  });
})();
