/* Modell: mezőgazdasági traktor oldalnézetben (balra a hátulja): dízelmotor, hűtő, kipufogó, üzemanyagtartály,
 * sebességváltó és hátsó híd, nagy hátsó és kormányzott első kerék, vezetőfülke bukócső-kerettel, hidraulikus emelő,
 * hárompont-függesztés és TLT-csonk kardántengellyel. Jobbra három betétrajz: a dízelmotor sűrítéses gyújtása,
 * a hidraulika elve (Pascal-törvény) és a TLT-csonkok szabványai. Vázlatos, nem méretarányos rajz. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function lead(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#7f8db0" stroke-width="1"' + NS + '/><circle cx="' + x2 + '" cy="' + y2 + '" r="2" fill="#7f8db0"' + NS + '/>'; }
  function arrow(x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + f(x2 - h * Math.cos(a - 0.5)) + ' ' + f(y2 - h * Math.sin(a - 0.5)) + ' L' + x2 + ' ' + y2 + ' L' + f(x2 - h * Math.cos(a + 0.5)) + ' ' + f(y2 - h * Math.sin(a + 0.5)) + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  }
  /* rúd (kar, tengely): sötét kontúr + fémes mag */
  function rod(x1, y1, x2, y2, w, col) {
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#1d2024" stroke-width="' + (w + 2) + '" stroke-linecap="round"/>' +
      '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="' + (col || '#9aa4ae') + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }
  /* kerék: gumiabroncs bordázattal, felni, agy */
  function wheel(cx, cy, r, rim, lugs) {
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#tr-tyre)" stroke="#0d0f11" stroke-width="1.4"/>';
    for (var i = 0; i < lugs; i++) {
      var a = i / lugs * 2 * Math.PI, b = a + 0.09;
      s += '<path d="M' + f(cx + (r - 9) * Math.cos(a)) + ' ' + f(cy + (r - 9) * Math.sin(a)) + ' L' + f(cx + (r + 3) * Math.cos(b)) + ' ' + f(cy + (r + 3) * Math.sin(b)) + '" stroke="#0d0f11" stroke-width="' + f(r / 11) + '" stroke-linecap="round"/>';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 12) + '" fill="none" stroke="#3a3f46" stroke-width="1"' + NS + '/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + rim + '" fill="url(#tr-rim)" stroke="#5d6672" stroke-width="1.4"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + f(rim * 0.72) + '" fill="none" stroke="#8a929c" stroke-width="1.2"' + NS + '/>';
    for (var k = 0; k < 8; k++) { var c = k / 8 * 2 * Math.PI; s += '<circle cx="' + f(cx + rim * 0.55 * Math.cos(c)) + '" cy="' + f(cy + rim * 0.55 * Math.sin(c)) + '" r="' + f(rim * 0.09) + '" fill="#6b7380"' + NS + '/>'; }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + f(rim * 0.34) + '" fill="url(#tr-hub)" stroke="#3a3f46" stroke-width="1.2"/>' +
      '<path d="M' + f(cx - r * 0.62) + ' ' + f(cy - r * 0.62) + ' A' + r + ' ' + r + ' 0 0 1 ' + f(cx + r * 0.2) + ' ' + f(cy - r * 0.86) + '" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="4"' + NS + '/>';
    return s;
  }
  /* bordás tengelyvég (TLT-csonk) elölnézetben */
  function spline(cx, cy, r, n) {
    var d = '';
    for (var i = 0; i < n; i++) {
      var a0 = i / n * 2 * Math.PI, a1 = (i + 0.5) / n * 2 * Math.PI, a2 = (i + 1) / n * 2 * Math.PI;
      d += (i ? ' L' : 'M') + f(cx + r * Math.cos(a0)) + ' ' + f(cy + r * Math.sin(a0)) + ' L' + f(cx + r * Math.cos(a1)) + ' ' + f(cy + r * Math.sin(a1)) +
        ' L' + f(cx + r * 0.8 * Math.cos(a1)) + ' ' + f(cy + r * 0.8 * Math.sin(a1)) + ' L' + f(cx + r * 0.8 * Math.cos(a2)) + ' ' + f(cy + r * 0.8 * Math.sin(a2));
    }
    return '<path d="' + d + ' Z" fill="url(#tr-hub)" stroke="#2a2e33" stroke-width="1"/>' + '<circle cx="' + cx + '" cy="' + cy + '" r="' + f(r * 0.22) + '" fill="#3a3f46"' + NS + '/>';
  }

  var BODY = '#d2452a';
  var defs = '<defs>' +
    '<linearGradient id="tr-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f07a5c"/><stop offset=".5" stop-color="#d2452a"/><stop offset="1" stop-color="#8e2614"/></linearGradient>' +
    '<radialGradient id="tr-tyre" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#4a4f56"/><stop offset=".8" stop-color="#26292d"/><stop offset="1" stop-color="#141618"/></radialGradient>' +
    '<radialGradient id="tr-rim" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f2f4f6"/><stop offset=".6" stop-color="#bfc6ce"/><stop offset="1" stop-color="#7d8792"/></radialGradient>' +
    '<radialGradient id="tr-hub" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#eef2f6"/><stop offset="1" stop-color="#6b7380"/></radialGradient>' +
    '<linearGradient id="tr-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3ccd5"/><stop offset=".5" stop-color="#8a939d"/><stop offset="1" stop-color="#4a5058"/></linearGradient>' +
    '<linearGradient id="tr-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8eefc" stop-opacity=".85"/><stop offset="1" stop-color="#7fb2d6" stop-opacity=".75"/></linearGradient>' +
    '<linearGradient id="tr-oil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c35a"/><stop offset="1" stop-color="#c98a1a"/></linearGradient>' +
    '<linearGradient id="tr-eng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7380"/><stop offset="1" stop-color="#2f3439"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér: cím, talaj, a motorház és az alváz, betétkeretek ---------- */
  var backdrop = defs +
    txt(14, 24, 'Traktor – oldalnézet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'a motorház és a váltó „átlátszó”; balra a traktor hátulja', 'lbl-muted') +
    '<path d="M10 520 L590 520" stroke="#8a6a3a" stroke-width="2.4"' + NS + '/>' +
    '<path d="M10 524 L590 524" stroke="#b08a4a" stroke-width="1" stroke-dasharray="2 6" opacity=".7"' + NS + '/>' +
    // alváz (a motor és a váltó tartója) és a motorház
    '<rect x="300" y="384" width="262" height="10" fill="#2f3439"' + NS + '/>' +
    '<path d="M344 318 L540 318 C552 318 560 324 560 334 L560 384 L344 384 Z" fill="url(#tr-body)" stroke="#6e1c10" stroke-width="1.4"' + NS + '/>' +
    '<path d="M350 324 L540 324" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linecap="round"' + NS + '/>' +
    '<path d="M350 352 L556 352" stroke="#6e1c10" stroke-width="1" opacity=".5"' + NS + '/>' +
    // betétkeretek
    '<g' + NS + '><rect x="600" y="16" width="250" height="190" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"/>' +
    txt(610, 36, 'Dízelmotor: sűrítéses gyújtás', 'lbl', ' font-size="12"') +
    '<rect x="600" y="216" width="250" height="166" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"/>' +
    txt(610, 236, 'Hidraulika: kis erőből nagy erő', 'lbl', ' font-size="12"') +
    '<rect x="600" y="392" width="250" height="156" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"/>' +
    txt(610, 412, 'TLT-csonk: két szabványos fordulat', 'lbl', ' font-size="12"') + '</g>';

  /* ---------- 1. Dízelmotor (kivágás a motorházon + motorblokk) + betétrajz ---------- */
  var motor = '<rect x="356" y="384" width="180" height="46" rx="4" fill="url(#tr-eng)" stroke="#15181b" stroke-width="1.2"/>' +
    '<path d="M362 396 L530 396 M362 406 L530 406 M362 416 L530 416" stroke="rgba(255,255,255,.15)" stroke-width="1"' + NS + '/>' +
    '<path d="M376 430 L516 430 L506 444 L386 444 Z" fill="#2f3439" stroke="#15181b" stroke-width="1"/>' +
    // kivágás: négy henger dugattyúkkal és befecskendezőkkel
    '<rect x="372" y="328" width="150" height="54" rx="4" fill="#2a2e33" stroke="#e7d9a8" stroke-width="1.2" stroke-dasharray="4 3"/>';
  for (var ci = 0; ci < 4; ci++) {
    var cx = 380 + ci * 36, py = ci % 2 ? 360 : 346;
    motor += '<rect x="' + cx + '" y="336" width="26" height="44" fill="#5d6672" stroke="#15181b" stroke-width="1"/>' +
      '<rect x="' + (cx + 2) + '" y="' + py + '" width="22" height="12" fill="url(#tr-steel)" stroke="#15181b" stroke-width=".8"/>' +
      '<rect x="' + (cx + 10) + '" y="330" width="6" height="8" fill="#111"/>';
  }
  // betét: 1. sűrítés  2. befecskendezés
  motor += '<g>' +
    '<rect x="636" y="58" width="56" height="100" fill="#e6eaee" stroke="#2a2e33" stroke-width="1.6"/>' +
    '<rect x="638" y="96" width="52" height="30" fill="url(#tr-steel)" stroke="#2a2e33" stroke-width="1"/>' +
    '<rect x="638" y="60" width="52" height="36" fill="#f6b48a" opacity=".85"/>' +
    '<path d="M664 126 L664 156" stroke="#2a2e33" stroke-width="5"/>' +
    '<rect x="756" y="58" width="56" height="100" fill="#e6eaee" stroke="#2a2e33" stroke-width="1.6"/>' +
    '<rect x="758" y="100" width="52" height="30" fill="url(#tr-steel)" stroke="#2a2e33" stroke-width="1"/>' +
    '<rect x="758" y="60" width="52" height="40" fill="#f08a4a" opacity=".85"/>' +
    '<path d="M784 130 L784 156" stroke="#2a2e33" stroke-width="5"/>' +
    '<rect x="779" y="48" width="10" height="14" fill="#111"/>' +
    '<path d="M784 62 L770 84 M784 62 L784 86 M784 62 L798 84" stroke="#b8860b" stroke-width="1.6"' + NS + '/>' +
    '<path d="M772 88 L778 78 L784 90 L790 76 L796 88" fill="none" stroke="#d64545" stroke-width="1.6"' + NS + '/>' +
    '</g>' +
    arrow(664, 144, 664, 108, '#2f6fd0', 2) + arrow(784, 104, 784, 138, '#d64545', 2) +
    txt(664, 172, '1. sűrítés', 'lbl', ' font-size="10" text-anchor="middle"') +
    txt(664, 185, 'a levegő felforrósodik', 'lbl-muted', ' font-size="9" text-anchor="middle"') +
    txt(784, 172, '2. befecskendezés', 'lbl', ' font-size="10" text-anchor="middle"') +
    txt(784, 185, 'a gázolaj magától gyullad', 'lbl-muted', ' font-size="9" text-anchor="middle"') +
    txt(725, 200, 'nincs gyújtógyertya', 'lbl-muted', ' font-size="9.5" text-anchor="middle"');

  /* ---------- 2. Hűtő (rács, hűtőradiátor, ventilátor) ---------- */
  var huto = '<rect x="548" y="320" width="16" height="108" rx="3" fill="#2a2e33" stroke="#111" stroke-width="1"/>';
  for (var hi = 0; hi < 9; hi++) huto += '<path d="M550 ' + (328 + hi * 11) + ' L562 ' + (328 + hi * 11) + '" stroke="#8a939d" stroke-width="2"' + NS + '/>';
  huto += '<ellipse cx="540" cy="372" rx="4" ry="22" fill="#5d6672" stroke="#111" stroke-width=".8" opacity=".9"/>' +
    '<rect x="560" y="300" width="8" height="12" rx="2" fill="#f6d27a" stroke="#6e5a10" stroke-width=".8"/>';

  /* ---------- 3. Kipufogó (és légszűrő) ---------- */
  var kipufogo = '<rect x="374" y="210" width="12" height="110" fill="url(#tr-steel)" stroke="#1d2024" stroke-width="1"/>' +
    '<rect x="370" y="246" width="20" height="44" rx="5" fill="#3a3f46" stroke="#111" stroke-width="1"/>' +
    '<path d="M372 210 L388 204 L388 212 L372 214 Z" fill="#5d6672" stroke="#111" stroke-width=".8"/>' +
    '<path d="M386 202 C396 190 392 176 404 166 M382 196 C388 186 384 174 392 162" fill="none" stroke="#9aa4ae" stroke-width="2" stroke-linecap="round" opacity=".55"' + NS + '/>' +
    '<rect x="448" y="290" width="16" height="30" rx="3" fill="#2a2e33" stroke="#111" stroke-width="1"/><rect x="444" y="284" width="24" height="8" rx="3" fill="#3a3f46"/>';

  /* ---------- 4. Üzemanyagtartály (gázolaj + AdBlue) ---------- */
  var tartaly = '<rect x="300" y="334" width="44" height="50" rx="7" fill="url(#tr-steel)" stroke="#1d2024" stroke-width="1.2"/>' +
    '<path d="M306 340 L338 340" stroke="rgba(255,255,255,.7)" stroke-width="2"' + NS + '/>' +
    '<circle cx="312" cy="334" r="5" fill="#2a2e33" stroke="#111" stroke-width=".8"/><circle cx="334" cy="334" r="4" fill="#2f6fd0" stroke="#163a7a" stroke-width=".8"/>' +
    '<rect x="306" y="352" width="10" height="26" fill="#f6d27a" opacity=".7"' + NS + '/>';

  /* ---------- 5. Sebességváltó és hátsó híd (differenciálmű) ---------- */
  var valto = '<rect x="290" y="390" width="62" height="50" rx="5" fill="url(#tr-eng)" stroke="#15181b" stroke-width="1.2"/>' +
    '<circle cx="306" cy="414" r="11" fill="none" stroke="#e7d9a8" stroke-width="2" stroke-dasharray="2.4 2"/>' +
    '<circle cx="330" cy="408" r="8" fill="none" stroke="#e7d9a8" stroke-width="2" stroke-dasharray="2.4 2"/>' +
    '<circle cx="334" cy="426" r="7" fill="none" stroke="#e7d9a8" stroke-width="2" stroke-dasharray="2.4 2"/>' +
    // hajtás a hátsó hídhoz (szaggatott: a kerék mögött)
    '<path d="M290 424 L196 424" stroke="#e7d9a8" stroke-width="3" stroke-dasharray="6 4"/>' +
    '<circle cx="196" cy="424" r="26" fill="none" stroke="#e7d9a8" stroke-width="2" stroke-dasharray="5 4"/>';

  /* ---------- 6. Hátsó kerék ---------- */
  var hatsokerek = wheel(196, 424, 94, 56, 26);

  /* ---------- 7. Első kerék (kormányzott, hajtott) + homloksúlyok ---------- */
  var elsokerek = wheel(500, 470, 50, 30, 16) +
    '<rect x="566" y="384" width="22" height="46" rx="3" fill="#3a3f46" stroke="#111" stroke-width="1"/>' +
    '<path d="M566 396 L588 396 M566 408 L588 408 M566 420 L588 420" stroke="#6b7380" stroke-width="1.2"' + NS + '/>' +
    '<rect x="480" y="436" width="40" height="12" rx="3" fill="#2f3439" stroke="#111" stroke-width="1"/>';

  /* ---------- 8. Vezetőfülke bukócső-kerettel (+ sárvédő) ---------- */
  var fulke = '<path d="M84 420 A112 112 0 0 1 308 420 L294 420 A98 98 0 0 0 98 420 Z" fill="url(#tr-body)" stroke="#6e1c10" stroke-width="1.2"/>' +
    '<g transform="translate(0 -18)">' +
    '<path d="M116 322 L296 322 L300 334 L112 334 Z" fill="url(#tr-body)" stroke="#6e1c10" stroke-width="1"/>' +
    '<path d="M124 162 L118 322 L300 322 L298 176 Z" fill="url(#tr-glass)" stroke="#1d2024" stroke-width="1.2"/>' +
    '<path d="M150 180 L136 260 M260 186 L244 280" stroke="rgba(255,255,255,.7)" stroke-width="5" stroke-linecap="round"' + NS + '/>' +
    // ülés és kormánykerék
    '<path d="M164 264 L176 300 L222 300 L224 290 L184 290 L176 258 Z" fill="#2a2e33" stroke="#111" stroke-width="1"/>' +
    '<path d="M246 300 L262 254" stroke="#2a2e33" stroke-width="4"/>' +
    '<ellipse cx="262" cy="252" rx="16" ry="4" transform="rotate(-62 262 252)" fill="none" stroke="#111" stroke-width="3"/>' +
    // bukócső-keret oszlopai és tető
    '<path d="M124 162 L118 322 M298 176 L300 322 M210 160 L210 322" stroke="#1d2024" stroke-width="5"/>' +
    '<path d="M112 148 L306 150 L304 172 L118 168 Z" fill="#f2f4f6" stroke="#5d6672" stroke-width="1.2"/>' +
    '<path d="M120 152 L300 154" stroke="#fff" stroke-width="2"' + NS + '/>' +
    '<rect x="282" y="140" width="14" height="8" rx="2" fill="#f2a81d" stroke="#8a5a10" stroke-width=".8"/>' +
    // lépcső
    '<path d="M300 336 L300 372 M300 350 L284 350 M300 364 L284 364" stroke="#2a2e33" stroke-width="2.4"/></g>';

  /* ---------- 9. Hidraulikus emelő (munkahenger, emelőkar, gyorscsatlakozók) + betétrajz ---------- */
  var hidraulika = '<path d="M104 350 L132 330" stroke="#1d2024" stroke-width="11" stroke-linecap="round"/><path d="M104 350 L132 330" stroke="url(#tr-oil)" stroke-width="8" stroke-linecap="round"/>' +
    rod(90, 360, 108, 348, 4, '#d8dde2') +
    rod(118, 352, 74, 362, 5, BODY) +
    '<circle cx="118" cy="352" r="5" fill="#3a3f46" stroke="#111" stroke-width="1"/>' +
    '<path d="M108 376 C98 380 94 386 92 394 M114 380 C106 386 104 392 104 398" fill="none" stroke="#111" stroke-width="2.4"/>' +
    '<circle cx="92" cy="396" r="3.4" fill="#d64545"/><circle cx="104" cy="400" r="3.4" fill="#2f6fd0"/>';
  // betét: Pascal-elv
  hidraulika += '<g>' +
    '<path d="M640 260 L640 350 L790 350 L790 270 M664 260 L664 330 L750 330 L750 270" fill="none" stroke="#2a2e33" stroke-width="2"/>' +
    '<path d="M642 292 L662 292 L662 332 L752 332 L752 300 L788 300 L788 348 L642 348 Z" fill="url(#tr-oil)" opacity=".9"/>' +
    '<rect x="641" y="282" width="22" height="10" fill="url(#tr-steel)" stroke="#2a2e33" stroke-width="1"/>' +
    '<rect x="751" y="290" width="38" height="10" fill="url(#tr-steel)" stroke="#2a2e33" stroke-width="1"/>' +
    '<rect x="746" y="262" width="48" height="28" rx="3" fill="#8a939d" stroke="#2a2e33" stroke-width="1"/>' +
    '</g>' +
    arrow(652, 252, 652, 278, '#d64545', 2.4) + arrow(820, 300, 820, 262, '#d64545', 3.2) +
    txt(672, 276, 'F₁ kicsi', 'lbl', ' font-size="10"') + txt(846, 258, 'F₂ nagy', 'lbl', ' font-size="10" text-anchor="end"') +
    txt(704, 344, 'olaj', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(610, 362, 'a nyomás mindenhol ugyanaz: F₂ = F₁ · A₂ / A₁', 'lbl-muted', ' font-size="9.5"') +
    txt(610, 374, 'traktoron jellemzően kb. 150–200 bar', 'lbl-muted', ' font-size="9.5"');

  /* ---------- 10. Hárompont-függesztés (alsó karok, felső rúd, emelőrudak) ---------- */
  var harompont = rod(104, 452, 40, 466, 6, BODY) + rod(110, 376, 46, 392, 4, '#d8dde2') +
    '<path d="M60 382 L60 360 M60 360 C60 354 70 354 70 360" fill="none" stroke="#1d2024" stroke-width="2"/>' +
    rod(76, 364, 70, 456, 3, '#9aa4ae') +
    '<circle cx="40" cy="466" r="6" fill="#f2f4f6" stroke="#111" stroke-width="1.4"/><circle cx="46" cy="392" r="5" fill="#f2f4f6" stroke="#111" stroke-width="1.4"/>' +
    // a felkapcsolt munkagép kerete (szaggatva)
    '<path d="M44 384 L22 400 L22 486 L44 486 L44 470" fill="none" stroke="#7f8db0" stroke-width="1.6" stroke-dasharray="5 4"' + NS + '/>' +
    '<path d="M22 486 L14 506 M34 486 L26 506" stroke="#7f8db0" stroke-width="1.6" stroke-dasharray="3 3"' + NS + '/>';

  /* ---------- 11. TLT-csonk és kardántengely + betétrajz ---------- */
  var tlt = '<rect x="100" y="430" width="12" height="12" fill="#f2a81d" stroke="#8a5a10" stroke-width="1"/>' +
    rod(100, 436, 56, 444, 5, '#c3ccd5') +
    '<circle cx="96" cy="437" r="5" fill="#3a3f46" stroke="#111" stroke-width="1"/><circle cx="58" cy="444" r="5" fill="#3a3f46" stroke="#111" stroke-width="1"/>' +
    '<path d="M64 436 L94 430 L96 446 L66 452 Z" fill="#f2c94c" opacity=".55" stroke="#8a5a10" stroke-width=".8"/>' +
    spline(668, 462, 24, 6) + spline(782, 462, 24, 21) +
    txt(668, 502, '6 bordás', 'lbl', ' font-size="10" text-anchor="middle"') + txt(668, 515, '540 fordulat/perc', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(782, 502, '21 bordás', 'lbl', ' font-size="10" text-anchor="middle"') + txt(782, 515, '1000 fordulat/perc', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(725, 538, '⚠ forgó tengelyhez soha ne nyúlj!', 'lbl', ' font-size="10" text-anchor="middle"');

  /* ---------- Feliratok ---------- */
  var overlay =
    otx(14, 100, 'vezetőfülke', 'start') + lead(78, 104, 128, 152) +
    otx(14, 116, '(bukócső-keret)', 'start', 10) +
    otx(398, 202, 'kipufogó', 'start') + lead(396, 198, 386, 224) +
    otx(470, 278, 'légszűrő', 'start', 10) + lead(468, 282, 462, 290) +
    otx(440, 308, 'dízelmotor', 'end') + lead(442, 312, 448, 334) +
    otx(590, 294, 'hűtő', 'end') + lead(574, 298, 558, 330) +
    otx(14, 300, 'hidraulikus emelő', 'start') + lead(112, 304, 120, 336) +
    otx(360, 470, 'üzemanyagtartály', 'start') + lead(358, 466, 326, 382) +
    otx(360, 492, 'sebességváltó', 'start') + lead(358, 488, 316, 438) +
    otx(196, 546, 'nagy hátsó kerék', 'middle') + lead(196, 536, 196, 512) +
    otx(500, 546, 'kormányzott első kerék', 'middle') + lead(500, 536, 500, 516) +
    otx(590, 452, 'homloksúly', 'end', 10) +
    otx(14, 538, 'hárompont-függesztés', 'start', 10.5) + lead(40, 528, 40, 474) +
    otx(14, 554, 'TLT + kardántengely', 'start', 10.5) + lead(118, 550, 80, 446) +
    otx(158, 432, 'hátsó híd', 'middle', 9.5);

  STUDIE.addModel({
    id: 'traktor',
    title: 'Traktor',
    icon: '🚜',
    color: '#b8432a',
    category: 'Járművek',
    keywords: 'traktor erőgép mezőgazdaság mezőgazdasági gép dízelmotor dízel sűrítéses gyújtás befecskendező turbó hűtő kipufogó AdBlue részecskeszűrő üzemanyagtartály gázolaj sebességváltó tengelykapcsoló kuplung differenciálmű differenciálzár véghajtás hátsó kerék első kerék összkerékhajtás kormányzás homloksúly ballaszt vezetőfülke bukócső ROPS hidraulika hidraulikus emelő munkahenger Pascal-törvény hárompont-függesztés Ferguson TLT teljesítményleadó tengely kardántengely munkagép eke talajművelés vonóerő kerékcsúszás talajtömörödés GPS automata kormányzás tractor diesel PTO three-point hitch hydraulics Hofherr-Schrantz Fordson',
    summary: 'A traktor a mezőgazdaság „erőgépe”: nem a gyorsaságra, hanem a nagy vonóerőre és a munkagépek hajtására tervezték. Dízelmotorja alacsony fordulaton is nagy nyomatékot ad, sok fokozatú váltója lassan, de erővel hajt. A nagy hátsó kerék jól tapad, a hidraulika és a hárompont-függesztés emeli a munkagépet, a TLT-csonk pedig forgatja is: így lehet ugyanazzal a traktorral szántani, kaszálni vagy bálázni.',
    scale: 'egy közepes traktor kb. 4–5 m hosszú, 2,5–3 m magas, 4–8 tonna; a hátsó kerék átmérője kb. 1,5–2 m',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A traktor nem azért van, hogy gyorsan menjen, hanem hogy **húzzon** és **hajtson**: ekét, vetőgépet, pótkocsit, kaszát, bálázót. Ehhez három dolog kell: nagy **nyomaték**, jó **tapadás** és sokféle **csatlakozó**.\n\nA **dízelmotor** alacsony fordulaton is nagy erővel forgat. A **sebességváltó** sok fokozattal lassú, erős haladást ad, a **nagy hátsó kerék** széles felületen támaszkodik a talajra, így jól tapad és kevésbé tömöríti a földet. A munkagépet a **hárompont-függesztés** tartja, a **hidraulika** emeli, a **TLT-csonk** (teljesítményleadó tengely) pedig a motor erejével meg is forgatja.\n\n⚠ A traktor **felborulhat** – főleg lejtőn vagy hirtelen kanyarban –, ezért a vezetőt **bukócső-keret** és **biztonsági öv** védi. A forgó **kardántengely** életveszélyes: menet közben senki ne menjen a közelébe!',
    parts: [
      {
        id: 'motor', z: 3, name: 'Dízelmotor', svg: motor, explode: [10, 0], badge: [446, 404], en: 'diesel engine', link: 'benzinmotor',
        lesson: 'fiz-alap/energia-munka',
        what: 'A traktor szíve egy 3–6 hengeres **dízelmotor**. Nincs benne gyújtógyertya: a dugattyú csak **levegőt** sűrít össze nagyon erősen, ettől az felforrósodik, és a belefecskendezett **gázolaj magától meggyullad** (jobbra fent). A dízelmotor **alacsony fordulaton is nagy nyomatékot** ad, és takarékosabb, mint egy hasonló benzinmotor – ezért ideális a lassú, nehéz munkára.',
        madeOf: 'Öntöttvas vagy acél motorblokk és hengerfej, acél főtengely, alumínium dugattyúk; nagynyomású (common-rail) befecskendező rendszer, turbófeltöltő, olajszivattyú és olajteknő.',
        how: 'A modern traktormotorok turbófeltöltővel több levegőt préselnek a hengerekbe, a befecskendezést pedig számítógép vezérli. A traktorokon a motorblokk gyakran **teherhordó elem** is: hozzá csavarozzák az első tengelyt és a váltót.',
        uni: 'A dízel-körfolyamat (Diesel-ciklus) elméleti hatásfoka a kompresszióviszonytól (ε) és a töltési aránytól függ; mivel a dízelmotor csak levegőt sűrít, ε jóval nagyobb lehet, mint az Otto-motornál (kopogásveszély nélkül), ezért a hatásfoka is jobb. A leadott teljesítmény `P = M·ω`: a traktormotor nagy nyomatékát a széles „nyomatéktartalék” jellemzi – terhelés hatására csökkenő fordulaton a nyomaték nő, így a motor nem fullad le könnyen.',
        fact: 'Rudolf Diesel első jól működő motorja (1897) kb. 26%-os hatásfokkal dolgozott – az akkori gőzgépeknél jóval többel.'
      },
      {
        id: 'huto', z: 4, name: 'Hűtő', svg: huto, explode: [30, -10], badge: [574, 352], en: 'radiator and cooling fan',
        what: 'A traktor elején, a rács mögött van a **hűtőradiátor**. A motorban keringő hűtőfolyadék itt adja le a hőt a levegőnek, amelyet egy **ventilátor** szív át a vékony lamellák között. Mivel a traktor lassan halad, és sokszor órákig teljes erővel dolgozik, a menetszél nem elég – a ventilátor és a nagy hűtőfelület nélkülözhetetlen.',
        madeOf: 'Alumínium csövek és vékony lamellák, műanyag tartályok; a hűtőfolyadék víz és fagyálló (glikol) keveréke. Mellette gyakran olajhűtő és a turbó utáni levegőhűtő (intercooler) is van.',
        how: 'A termosztát csak akkor engedi a folyadékot a hűtőbe, ha a motor már bemelegedett. A rácsot rendszeresen tisztítani kell, mert aratáskor, kaszáláskor a por és a pelyva eltömíti.',
        fact: 'Egy dízelmotor az üzemanyag energiájának nagyobb részét hőként adja le – ezt a hőt a hűtőnek és a kipufogónak kell elvezetnie.'
      },
      {
        id: 'kipufogo', z: 4, name: 'Kipufogó és légszűrő', svg: kipufogo, explode: [0, -36], badge: [356, 262], en: 'exhaust stack and air filter',
        what: 'A függőleges **kipufogócső** a vezető feje fölé vezeti a füstöt, így az nem a földre és nem a vezetőre fúj. A modern traktorok kipufogójában **részecskeszűrő** és **katalizátor** tisztítja a gázt; a nitrogén-oxidokat egy karbamidos oldat, az **AdBlue** befecskendezésével alakítják ártalmatlan nitrogénné és vízzé. A **légszűrő** a poros levegőt tisztítja meg, mielőtt a motorba jutna.',
        madeOf: 'Acél cső és hangtompító, kerámia részecskeszűrő és katalizátor, papír- vagy műanyagszálas légszűrőbetét.',
        how: 'A mezőgazdaságban sok a por, ezért a légszűrőt gyakran kell ellenőrizni; sok traktoron előszűrő is van, amely forgatással kipörgeti a nagyobb szemcséket.',
        fact: 'Az AdBlue 32,5%-os karbamidoldat – a karbamid ugyanaz az anyag, amelyet a vesénk a vizelettel kiválaszt.'
      },
      {
        id: 'tartaly', z: 4, name: 'Üzemanyagtartály', svg: tartaly, explode: [10, -26], badge: [322, 362], en: 'fuel tank (diesel and AdBlue)',
        what: 'A **gázolajat** tároló tartály a fülke alatt vagy mellett van, hogy egy tankolással egy egész napot dolgozhasson a gép. Mellette egy kisebb, **kék kupakos** tartály tárolja az **AdBlue**-t – a két betöltőnyílást a színe és a mérete különbözteti meg, nehogy összecseréljék.',
        madeOf: 'Acél vagy vastag falú műanyag tartály, szintmérő, szűrő és üzemanyag-szivattyú.',
        how: 'A gázolajból a szűrő kiválasztja a vizet és a szennyeződést, mert a nagynyomású befecskendezők nagyon érzékenyek. Télen „téli” gázolajat tankolnak, mert a nyári hidegben kocsonyásodhat.',
        fact: 'A mezőgazdaságban gyakran a gazdaság saját kútjáról tankolnak, és a traktor órákban, nem kilométerben számolja a munkát: a fogyasztást liter/üzemóra egységben adják meg.'
      },
      {
        id: 'valto', z: 2, name: 'Sebességváltó és hátsó híd', svg: valto, explode: [16, 30], badge: [322, 416], en: 'transmission, differential and final drive', link: 'hajtomu',
        lesson: 'autoszereles/eroatvitel',
        terms: ['mechanika/nyomatek'],
        what: 'A váltó sok – akár több tucat – **fokozattal** alakítja át a motor forgását: lassan, nagy erővel szántáshoz, gyorsan a közúti szállításhoz. Sok traktorban **fokozatmentes váltó** van. A **hátsó hídban** a **differenciálmű** engedi, hogy kanyarban a két kerék eltérő sebességgel forogjon; a **differenciálzár** viszont összeköti őket, ha az egyik kerék sárban kipörögne. A kerékagyakban egy utolsó fogaskerék-áttétel (véghajtás) még tovább lassít és erősít.',
        madeOf: 'Edzett acél fogaskerekek és tengelyek, tengelykapcsolók (kuplungok), olajfürdő; a váltóház öntöttvasból készül, és a traktor vázának része.',
        how: 'A fogaskerék-áttétel elve: ha kis kerék hajt nagyot, a fordulat csökken, a nyomaték ugyanannyiszorosára nő. A traktor ezért tud lassan, de hatalmas erővel húzni.',
        fact: 'A legtöbb traktor váltóház-blokkja egyben a gép gerince: a motor, a váltó és a hátsó híd együtt alkotja a vázat, külön alváz nélkül.'
      },
      {
        id: 'hatsokerek', z: 1, name: 'Hátsó kerék', svg: hatsokerek, explode: [-20, 10], badge: [196, 366], en: 'rear wheel (drive wheel)',
        what: 'A hátsó kerék **nagy átmérőjű és széles**, mély, ferde **bordázattal**. A nagy kerék hosszabb és szélesebb felületen fekszik fel a talajon, ezért **jobban tapad**, és ugyanakkora súlyt kisebb nyomással ad át a földnek – így **kevésbé tömöríti** a talajt, amely a növények gyökereinek fontos. A bordák a laza földbe kapaszkodnak, mint a cipő stoplija.',
        madeOf: 'Gumi abroncs szövet- és acélbetétekkel, acél felni; a nehéz munkához a kerekekre súlyokat szerelnek, régen a gumit részben vízzel is feltöltötték.',
        how: 'A gumi nyomását a munkához állítják: a szántóföldön kisebb nyomás nagyobb felfekvő felületet ad, a közúton nagyobb nyomás kisebb kopást. Nagy gépekre **ikerkereket** is szerelnek.',
        uni: 'A vonóerő a kerékre ható függőleges terhelés és a talaj–abroncs kapcsolat függvénye: `F_vonó ≈ μ_eff · G`, ahol μ_eff a csúszástól is függ. Kis mértékű kerékcsúszás (szlip) kell a vonóerő kifejtéséhez, a túl nagy csúszás viszont energiát pazarol, és rontja a talajszerkezetet. A felfekvési nyomás `p ≈ G / A`: a nagy, alacsony nyomású abroncs kisebb talajtömörödést okoz.',
        fact: 'A traktorok csak az 1930-as években kaptak légtömlős gumikereket; előtte acélkerekekkel, kapaszkodó tüskékkel jártak, amelyek közúton tönkretették az utat.'
      },
      {
        id: 'elsokerek', z: 2, name: 'Első kerék és homloksúly', svg: elsokerek, explode: [26, 14], badge: [536, 492], en: 'front wheel, front axle and front ballast',
        what: 'A kisebb **első kerekekkel kormányoz** a traktor. A legtöbb mai traktor **összkerékhajtású**: szükség esetén az első tengely is hajt, így még jobban húz. Elöl **homloksúlyok** vannak: ha hátul nehéz munkagépet emel a hidraulika, ezek tartják a földön az első kerekeket, hogy a traktor ne ágaskodjon fel, és kormányozható maradjon.',
        madeOf: 'Lengő első híd (hogy egyenetlen talajon is mind a négy kerék a földön maradjon), hidraulikus szervokormány, öntöttvas súlyok.',
        how: 'A kormánykerék elfordítását hidraulika erősíti fel, így a több tonnás gép is könnyen kormányozható. Sok traktor ma GPS-es automata kormányzással néhány centiméteres pontossággal halad a táblán.',
        fact: '⚠ Ha a traktor hátul túl nehéz, az eleje megemelkedhet, és a gép hátrafelé átfordulhat – ezért kötelező a megfelelő ballasztolás.'
      },
      {
        id: 'fulke', z: 3, name: 'Vezetőfülke és bukócső-keret', svg: fulke, explode: [0, -24], badge: [180, 196], en: 'cab with ROPS (roll-over protective structure)',
        what: 'A fülke védi a vezetőt a portól, zajtól, időjárástól – és ami a legfontosabb, a **felborulástól**. A fülke vázát **bukócső-keretnek** tervezik: ha a traktor felborul, a keret nem nyomódik össze, és a **biztonsági övvel** bekötött vezető a védett térben marad. Bent vannak a kezelőszervek: kormány, pedálok, váltókarok, a hidraulika és a TLT kapcsolói.',
        madeOf: 'Hegesztett acél csővázas keret, biztonsági üvegezés, rezgéscsillapított rögzítés; légkondicionáló, rugózott ülés.',
        how: 'A bukóvédő keretet törésteszttel minősítik. A fülke gumibakokon ül, hogy a motor és a talaj rezgése kevésbé fárassza a vezetőt.',
        fact: 'A mezőgazdasági halálos balesetek egyik leggyakoribb oka a traktorborulás – bukócső-keret és bekapcsolt öv mellett a vezető túlélési esélye sokkal nagyobb.'
      },
      {
        id: 'hidraulika', z: 5, name: 'Hidraulika', svg: hidraulika, explode: [0, 6], badge: [86, 334], en: 'hydraulic system (lift cylinder, remote valves)',
        lesson: 'fiz-alap/nyomas',
        what: 'A motor egy **olajszivattyút** hajt, amely nagy nyomású olajat küld a **munkahengerekbe**. A **hidraulikus emelő** munkahengere emeli és süllyeszti a hárompont-függesztés karjait, a hátul lévő **gyorscsatlakozókon** át pedig a munkagépek saját hengereit is működteti (pl. egy billenőkocsi platóját). Az elv a **Pascal-törvény**: a zárt olajban a nyomás mindenhol ugyanaz, ezért a nagy felületű dugattyú sokszor nagyobb erőt fejt ki (jobbra).',
        madeOf: 'Fogaskerék- vagy dugattyús szivattyú, acél munkahengerek, vezérlőszelepek, nagynyomású gumitömlők, olajtartály (gyakran a váltóházzal közös olaj).',
        how: 'A traktor hidraulikájában jellemzően kb. 150–200 bar a legnagyobb nyomás. A csatlakozók színkódjai segítenek, hogy az előre- és hátramenő ágat ne cseréljék össze.',
        uni: 'Pascal-törvény: `p = F₁/A₁ = F₂/A₂`, így `F₂ = F₁·A₂/A₁`. Az energia nem keletkezik: a nagy dugattyú annyiszor kisebb utat tesz meg (`s₂ = s₁·A₁/A₂`), ahányszor nagyobb erőt fejt ki. A hidraulikus teljesítmény `P = p·Q` (nyomás × térfogatáram). A modern traktorok terhelésérzékelő (load-sensing) rendszere csak annyi olajat szállít, amennyi kell, ezzel energiát takarít meg.',
        fact: '⚠ A nagynyomású olajsugár egy apró lyukon át a bőrön is áthatolhat – szivárgó tömlőt soha ne kézzel keress!'
      },
      {
        id: 'harompont', z: 6, name: 'Hárompont-függesztés', svg: harompont, explode: [-30, 6], badge: [86, 412], en: 'three-point hitch',
        what: 'A traktor hátulján **két alsó kar** és egy **felső rúd** – három pont – tartja a munkagépet (pl. ekét, kultivátort). A három pont egy merev háromszöget alkot, így a gép nem billeg, és a hidraulika egy mozdulattal **kiemeli** a földből a fordulóban. A munkagép súlya és a talaj ellenállása így a hátsó kerekekre nehezedik, amitől azok **jobban tapadnak**.',
        madeOf: 'Kovácsolt acél karok gömbcsuklós végekkel, állítható hosszúságú felső rúd és emelőrudak, gyorskapcsoló horgok; a csatlakozó méreteket szabvány (kategóriák) rögzíti.',
        how: 'A vonóerő-szabályozás érzékeli, ha az eke túl mélyre megy, és a nagyobb húzóerő miatt kicsit megemeli – így a szántás mélysége és a traktor terhelése egyenletes marad.',
        uni: 'A felső rúd és az alsó karok meghosszabbítása a traktor előtt egy virtuális forgáspontban (pillanatnyi póluson) metszi egymást; ennek helyzete szabja meg, mekkora függőleges terhet ad át a munkagép a hátsó tengelyre. A Ferguson-rendszer vonóerő-szabályozása a felső rúd nyomóerejét méri, és ennek alapján vezérli az emelőhenger szelepét – egy korai, mechanikus–hidraulikus visszacsatolt szabályozás.',
        fact: 'Az ír Harry Ferguson 1925-ben nyújtotta be, 1926-ban kapta meg brit szabadalmát; ma szinte minden traktoron ilyen függesztés van.'
      },
      {
        id: 'tlt', z: 6, name: 'TLT-csonk és kardántengely', svg: tlt, explode: [-10, 6], badge: [128, 470], en: 'power take-off (PTO) and drive shaft',
        what: 'A **TLT** (teljesítményleadó tengely) egy bordázott tengelyvég a traktor hátulján, amelyet a motor forgat. Egy **kardántengely** viszi tovább a forgást a munkagépbe: így forog a fűkasza, a bálázó, a permetező szivattyúja. A fordulatszám **szabványos**, így bármelyik gyártó gépe csatlakoztatható: **540** vagy **1000 fordulat/perc**, és a két szabványnak eltérő a bordázata, nehogy összecseréljék (jobbra lent).',
        madeOf: 'Edzett acél bordás csonk, két kardáncsuklós, teleszkópos acél kardántengely, forgó műanyag **védőburkolattal**.',
        how: 'A kardáncsuklók miatt a tengely szögben is tud forgatni, a teleszkópos rész pedig követi a hosszváltozást, amikor a munkagépet emelik vagy kanyarodnak.',
        fact: '⚠ A forgó kardántengely egy pillanat alatt elkapja a laza ruhát, a cipőfűzőt vagy a hajat – ezért kötelező a védőburkolat, és bekapcsolt TLT mellett senki nem léphet át rajta.'
      }
    ],
    uni: {
      text: 'A traktor teljesítménymérlege: a motor `P = M·ω` teljesítménye a váltón, a differenciálművön és a véghajtáson át a kerekekre jut (a fogaskerék-áttételek hatásfoka egyenként kb. 97–99%), majd a kerék–talaj kapcsolat a vonóerőt állítja elő. A **vonóhatásfok** a csúszásból (szlip) és a gördülési ellenállásból adódó veszteségek miatt laza talajon jóval kisebb, mint közúton; a gyakorlatban a ballasztolással, az abroncsnyomással és az összkerékhajtással optimalizálják.\n\n**Hidraulika:** a zárt rendszerben `p = F/A`, a teljesítmény `P = p·Q`. A hárompont-függesztés vonóerő-szabályozása (draft control) visszacsatolt szabályozókör: alapjel a kívánt munkamélység vagy vonóerő, a mért jel a felső rúd vagy az alsó karok erője, a beavatkozó az emelőhenger szelepe.\n\n**Dízelmotor:** a sűrítéses gyújtás nagy kompresszióviszonyt tesz lehetővé, ami jobb hatásfokot ad, mint az Otto-motoré. A kipufogógáz-utókezelés (DPF a koromra, SCR az NOₓ-re AdBlue-val) a mai kibocsátási szabályok miatt kötelező.',
      terms: ['mechanika/nyomatek', 'mechanika/surlodas', 'mechanika/munka-energia', 'fizika-bsc/elso-fotetel', 'szabalyozas/visszacsatolas']
    },
    steps: [
      { icon: '🔑', title: '1. Indítás', text: 'A **dízelmotor** beindul; a **légszűrő** tisztítja a levegőt, a **kipufogó** a fejünk fölé vezeti a füstöt.', parts: ['motor', 'kipufogo'] },
      { icon: '⛽', title: '2. Üzemanyag és hűtés', text: 'A **tartályból** gázolaj jut a befecskendezőkhöz, a **hűtő** elvezeti a motor hőjét.', parts: ['tartaly', 'huto'] },
      { icon: '⚙️', title: '3. Fokozat kiválasztása', text: 'A **váltóban** lassú, erős fokozatot választunk a szántáshoz – a nyomaték megsokszorozódik.', parts: ['valto'] },
      { icon: '🛞', title: '4. Tapadás', text: 'A **nagy hátsó kerék** belekapaszkodik a talajba, az **első kerék** kormányoz és szükség esetén hajt.', parts: ['hatsokerek', 'elsokerek'] },
      { icon: '🔗', title: '5. Munkagép felkapcsolása', text: 'A **hárompont-függesztés** karjaira akasztjuk az ekét vagy a kaszát.', parts: ['harompont'] },
      { icon: '⬆️', title: '6. Emelés', text: 'A **hidraulika** munkahengere emeli vagy leengedi a munkagépet.', parts: ['hidraulika', 'harompont'] },
      { icon: '🔄', title: '7. Hajtás', text: 'A **TLT-csonk** és a **kardántengely** 540 vagy 1000 fordulattal forgatja a munkagépet.', parts: ['tlt'] },
      { icon: '🦺', title: '8. Biztonság', text: 'A vezető a **bukócső-keretes fülkében**, bekötött övvel dolgozik; a forgó tengely közelébe senki nem mehet.', parts: ['fulke', 'tlt'] }
    ],
    history: [
      { year: '1892', text: 'John **Froelich** az USA-ban megépíti az egyik első, benzinmotoros, önjáró mezőgazdasági vontatót.' },
      { year: '1897', text: 'Elkészül Rudolf **Diesel** első jól működő motorja – a dízelmotor később a traktorok szabványos erőforrása lesz.' },
      { year: '1917', text: 'Megkezdődik a **Fordson** traktor sorozatgyártása: olcsó, kis traktor, amelyből hamarosan százezrek készülnek.' },
      { year: '1923–1924', text: 'A kispesti **Hofherr-Schrantz-Clayton-Shuttleworth** gyár megkezdi a traktorgyártást; korai típusai egyhengeres, izzófejes motorral készülnek.' },
      { year: '1926', text: 'Harry **Ferguson** brit szabadalmat kap a hárompont-függesztésre (a bejelentés 1925-ös).' },
      { year: '1930-as évek', text: 'A traktorok **légtömlős gumikereket** kapnak, így gyorsabbak, kényelmesebbek, és közúton is járhatnak.' },
      { year: '1939', text: 'Megjelenik a **Ford 9N** a Ferguson-féle hidraulikus hárompont-függesztéssel – ez a megoldás lesz a világszabvány.' },
      { year: 'ma', text: 'A traktorok **GPS-es automata kormányzással**, fokozatmentes váltóval és számítógépes motorvezérléssel dolgoznak; egyre több a robottraktor-kísérlet.' }
    ],
    quiz: [
      { q: 'Mi gyújtja meg a gázolajat a dízelmotor hengerében?', options: ['Egy gyújtógyertya szikrája', 'Egy izzó fémszál a hengerfejben', 'Az erősen sűrített, forró levegő', 'A kipufogóból visszavezetett láng'], answer: 2, explain: 'A dízelmotor csak levegőt sűrít; ettől az annyira felforrósodik, hogy a befecskendezett gázolaj magától meggyullad.' },
      { q: 'Mekkora a TLT-csonk két szabványos fordulatszáma?', options: ['540 és 1000 fordulat/perc', '100 és 200 fordulat/perc', '3000 és 6000 fordulat/perc', '50 és 60 fordulat/perc'], answer: 0, explain: 'A TLT szabványos fordulatszáma 540 vagy 1000 fordulat/perc; a két csonk bordázata eltér, nehogy összecseréljék.' },
      { q: 'Miért nagy és széles a traktor hátsó kereke?', options: ['Hogy gyorsabban menjen az úton', 'Hogy jól tapadjon a talajon', 'Mert így olcsóbb legyártani', 'Hogy magasabban üljön a vezető'], answer: 1, explain: 'A nagy kerék nagyobb felületen fekszik fel: jobban tapad, és kevésbé tömöríti a talajt.' },
      { q: 'Egy hidraulikus emelőben a nagy dugattyú felülete 10-szer akkora, mint a kicsié. Hányszoros erőt fejt ki?', options: ['Ugyanakkorát', '100-szorosát', 'A tizedét', '10-szeresét'], answer: 3, explain: 'A Pascal-törvény szerint a nyomás mindenhol ugyanaz, így az erő a felülettel arányos: tízszeres felület – tízszeres erő (de tizedannyi út).' },
      { q: 'Mire való a hárompont-függesztés?', options: ['A munkagép felkapcsolására', 'A motor hűtésére menet közben', 'Az üzemanyag szűrésére', 'Az első kerekek kormányzására'], answer: 0, explain: 'A két alsó kar és a felső rúd tartja a munkagépet, a hidraulika pedig ezekkel emeli ki és engedi le.' },
      { q: 'Mire való a differenciálzár?', options: ['Megállítja és rögzíti a traktort a lejtőn', 'Lezárja a tankot tankolás után, hogy ne folyjon', 'Együtt forgatja a két hátsó kereket', 'Kikapcsolja a TLT-t, ha vészhelyzet van'], answer: 2, explain: 'Ha az egyik kerék sárban kipörögne, a differenciálzár összeköti a két hátsó kereket, így mindkettő hajt.' },
      { q: 'Mi az AdBlue szerepe a modern traktorokban?', options: ['A motor kenése és a kopás csökkentése', 'A kipufogógáz tisztítása', 'A gumik felfújása nagy nyomásra', 'A fülke hűtése nyári melegben'], answer: 1, explain: 'Az AdBlue karbamidoldat; a kipufogóba fecskendezve a mérgező nitrogén-oxidokat nitrogénné és vízzé alakítja.' },
      { q: 'Miért szerelnek homloksúlyt a traktor elejére?', options: ['Hogy szebben nézzen ki a traktor', 'Hogy kevesebb gázolajat fogyasszon', 'Hogy jobban hűljön a motor a hűtőn át', 'Hogy ne ágaskodjon fel az eleje'], answer: 3, explain: 'Ha hátul nehéz munkagépet emelnek, a homloksúly a földön tartja az első kerekeket, így a traktor kormányozható marad és nem borul hátra.' }
    ]
  });
})();
