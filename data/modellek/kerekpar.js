/* Modell: Kerékpár (országúti, dobókormányos, peremfékes) – oldalnézet a hajtásoldalról (a bicikli jobb oldala),
 * a menetirány a rajzon jobbra mutat. Kb. 1 képpont ≈ 2,9 mm (700c-s kerék: kb. 68 cm külső átmérő).
 * A két kerék alkatrészei (gumi, felni, küllők, agy) közös alkatrészként, mindkét keréken egyszerre jelölődnek ki. */
(function () {
  var NS = ' pointer-events="none"';
  var R = [210, 390], F = [628, 390], BB = [375, 410];
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  /* Henger alakú cső oldalnézetben: sötét kontúr, alapszín, csillanás a felső oldalán. */
  function tube(a, b, w, col, dark, hi) {
    var d = 'M' + f(a[0]) + ' ' + f(a[1]) + ' L' + f(b[0]) + ' ' + f(b[1]);
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L;
    if (ny > 0) { nx = -nx; ny = -ny; }          // a csillanás mindig a cső felső/bal oldalára kerüljön
    var o = w * 0.22;
    return '<path d="' + d + '" stroke="' + (dark || '#6e1218') + '" stroke-width="' + (w + 2.2) + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" stroke="' + (hi || 'rgba(255,255,255,.45)') + '" stroke-width="' + f(w * 0.28) + '" stroke-linecap="round" transform="translate(' + f(nx * o) + ' ' + f(ny * o) + ')"' + NS + '/>';
  }
  /* Fogaskerék (lánckerék) kontúrja n foggal. */
  function gear(cx, cy, r, n, fill, stroke, depth) {
    var pts = [], k, dd = depth || 3.2;
    for (k = 0; k < n * 4; k++) {
      var a = k / (n * 4) * 2 * Math.PI, rr = (k % 4 === 1 || k % 4 === 2) ? r : r - dd;
      pts.push(f(cx + rr * Math.cos(a)) + ',' + f(cy + rr * Math.sin(a)));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '" stroke="' + (stroke || '#3a3f46') + '" stroke-width=".8" stroke-linejoin="round"/>';
  }
  function circ(c, r, fill, stroke, sw, extra) {
    return '<circle cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="' + r + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (sw || 1) + '"' : '') + (extra || '') + '/>';
  }
  function along(c, ang, r) { var a = ang * Math.PI / 180; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; }

  var defs = '<defs>' +
    '<radialGradient id="kp-hub" cx="38%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c9ced6"/><stop offset="1" stop-color="#7b838f"/></radialGradient>' +
    '<linearGradient id="kp-saddle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4f57"/><stop offset=".5" stop-color="#23262b"/><stop offset="1" stop-color="#121417"/></linearGradient>' +
    '<linearGradient id="kp-crank" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9edf2"/><stop offset=".5" stop-color="#a9b0ba"/><stop offset="1" stop-color="#6c737e"/></linearGradient>' +
    '<radialGradient id="kp-ring" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#d7dbe1"/><stop offset=".7" stop-color="#9aa2ad"/><stop offset="1" stop-color="#6a717c"/></radialGradient>' +
    '<radialGradient id="kp-shadow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
    '</defs>';

  /* ---------- Háttér: cím, talaj, árnyék, áttétel-doboz ---------- */
  var backdrop = defs +
    txt(14, 26, 'Kerékpár – oldalnézet a hajtásoldalról', 'lbl', ' font-size="16"') +
    txt(14, 44, 'országúti kerékpár dobókormánnyal és peremfékkel · a menetirány jobbra', 'lbl-muted') +
    '<ellipse cx="420" cy="512" rx="330" ry="14" fill="url(#kp-shadow)"/>' +
    '<line x1="40" y1="509" x2="800" y2="509" stroke="#9aa3ad" stroke-width="1.2" stroke-dasharray="2 5"/>' +
    '<g' + NS + '><rect x="14" y="56" width="222" height="104" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(26, 76, 'Áttétel – mennyit gurulsz egy tekeréssel?', 'lbl', ' font-size="11.5"') +
    txt(26, 94, 'elöl 50 fog, hátul 20 fog → 50 : 20 = 2,5', 'lbl-muted', ' font-size="11"') +
    txt(26, 110, '1 hajtókar-fordulat = 2,5 kerékfordulat', 'lbl-muted', ' font-size="11"') +
    txt(26, 126, 'a kerék kerülete kb. 2,1 m', 'lbl-muted', ' font-size="11"') +
    txt(26, 146, '→ kb. 5,3 m egyetlen tekeréssel', 'lbl', ' font-size="11.5"') + '</g>';

  /* ---------- 1. Gumiabroncs (külső + belső tömlő), szelepszár ---------- */
  function tire(c) {
    var s = circ(c, 111, 'none', '#1d1f22', 15) +
      circ(c, 111, 'none', '#34373c', 11) +
      circ(c, 117.4, 'none', 'rgba(255,255,255,.10)', 1.2, NS) +
      circ(c, 105.2, 'none', '#b78c57', 2.6, NS);                 // „gumifal” (barna oldalfal-csík)
    for (var k = 0; k < 72; k++) {                               // futófelület-mintázat
      var a = k * 5, p = along(c, a, 114.5), q = along(c, a + 2, 117.5);
      s += '<path d="M' + f(p[0]) + ' ' + f(p[1]) + ' L' + f(q[0]) + ' ' + f(q[1]) + '" stroke="#101113" stroke-width="1.3"' + NS + '/>';
    }
    return s;
  }
  var tires = tire(R) + tire(F);

  /* ---------- 2. Felni (kerékabroncs) – alumínium, fékfelülettel, szelepszárral ---------- */
  function rim(c, valveAng) {
    var v1 = along(c, valveAng, 96), v2 = along(c, valveAng, 86);
    return circ(c, 99.5, 'none', '#5f6670', 11) + circ(c, 99.5, 'none', '#b9c0c9', 8.4) +
      circ(c, 101.6, 'none', '#e8ecf1', 2.2, NS) + circ(c, 96.2, 'none', '#7c848f', 1.2, NS) +
      '<path d="M' + f(v1[0]) + ' ' + f(v1[1]) + ' L' + f(v2[0]) + ' ' + f(v2[1]) + '" stroke="#40454c" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M' + f(v1[0]) + ' ' + f(v1[1]) + ' L' + f(v2[0]) + ' ' + f(v2[1]) + '" stroke="#c9b26b" stroke-width="1.6" stroke-linecap="round"' + NS + '/>';
  }
  var rims = rim(R, 205) + rim(F, 320);

  /* ---------- 3. Küllők (2-keresztezésű fűzés), küllőprizmák az első keréken ---------- */
  function spokes(c, prism) {
    var s = '', hit = '';
    for (var k = 0; k < 32; k++) {
      var a = k * 360 / 32, side = k % 2 ? 1 : -1, h = along(c, a, k % 4 < 2 ? 17 : 14), e = along(c, a + side * 29, 95);
      var d = 'M' + f(h[0]) + ' ' + f(h[1]) + ' L' + f(e[0]) + ' ' + f(e[1]);
      hit += '<path d="' + d + '" stroke="transparent" stroke-width="5"/>';
      s += '<path d="' + d + '" stroke="' + (k % 4 < 2 ? '#9aa2ab' : '#c8cdd3') + '" stroke-width="1.25"/>';
      var n = along(c, a + side * 29, 92.5);                       // küllőanya (nipli)
      s += circ(n, 1.5, '#d9c27a', '#8d7a3c', 0.5, NS);
    }
    if (prism) [62, 242].forEach(function (a) {                      // két borostyánsárga küllőprizma egy átmérő mentén
      var p = along(c, a, 64);
      s += '<g transform="translate(' + f(p[0]) + ' ' + f(p[1]) + ') rotate(' + (a + 90) + ')"><rect x="-11" y="-4" width="22" height="8" rx="3" fill="#f0a020" stroke="#9a5b00" stroke-width="1"/>' +
        '<path d="M-8 -1.5 L8 -1.5" stroke="#ffd98a" stroke-width="1.4"' + NS + '/></g>';
    });
    return hit + s;
  }
  var spk = spokes(R, false) + spokes(F, true);

  /* ---------- 4. Agyak (kerékagy, gyorskioldóval) ---------- */
  function hub(c, qr) {
    var s = circ(c, 20, 'url(#kp-hub)', '#5b626c', 1.2) + circ(c, 12, '#a7aeb8', '#5b626c', 0.8) +
      circ(c, 4.2, '#4a5058', '#2a2e33', 0.8);
    for (var k = 0; k < 16; k++) s += circ(along(c, k * 22.5 + 6, 16.5), 1.2, '#3c4148', null, 0, NS);   // küllőfuratok a karimán
    if (qr) s += '<path d="M' + f(c[0]) + ' ' + f(c[1]) + ' L' + f(c[0] + 30) + ' ' + f(c[1] - 9) + '" stroke="#2a2e33" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path d="M' + f(c[0]) + ' ' + f(c[1]) + ' L' + f(c[0] + 30) + ' ' + f(c[1] - 9) + '" stroke="#c9ced6" stroke-width="3.2" stroke-linecap="round"/>';
    return s;
  }
  var hubs = hub(F, true) + hub(R, false);

  /* ---------- 5. Váz: felső cső, alsó cső, nyeregcső, kormánycső, hátsó villák ---------- */
  var ST = [311, 200], HT = [560, 190], HB = [577, 246], SS = [316, 220];
  var RD = [R[0] + 3, R[1] + 2];
  var frame = tube(BB, RD, 9, '#c4323b') +                         // láncvilla (alsó hátsó villa)
    tube(SS, RD, 8, '#c4323b') +                                     // ülésvilla (felső hátsó villa)
    tube(BB, [574, 238], 15, '#d23a43') +                            // alsó cső
    tube([309, 206], [561, 198], 11.5, '#d23a43') +                  // felső cső
    tube(BB, [313, 196], 12, '#d23a43') +                            // nyeregcső
    tube(HT, HB, 15, '#c4323b') +                                    // kormánycső (fejcső)
    '<path d="M' + (R[0] - 4) + ' ' + (R[1] - 7) + ' L' + (R[0] + 13) + ' ' + (R[1] - 9) + ' L' + (R[0] + 15) + ' ' + (R[1] + 8) + ' L' + (R[0] + 2) + ' ' + (R[1] + 10) + ' Z" fill="#9aa1ab" stroke="#4c525a" stroke-width="1"/>' +   // hátsó kerékvájat
    circ(BB, 13, '#3a3f46', '#202328', 1.2) + circ(BB, 7, '#6d747e', null) +                                     // középcsapágyház
    '<path d="M448 312 L500 268" stroke="#fff" stroke-width="3.2" stroke-linecap="round"' + NS + '/>' +
    '<path d="M462 312 L506 274" stroke="#1d2025" stroke-width="2.2" stroke-linecap="round"' + NS + '/>';

  /* ---------- 6. Első villa (villafejjel, villavégekkel) ---------- */
  var fork = '<path d="M572 244 C584 292 600 342 624 388" stroke="#6e1218" stroke-width="10.5" stroke-linecap="round" fill="none"/>' +
    '<path d="M572 244 C584 292 600 342 624 388" stroke="#d23a43" stroke-width="8" stroke-linecap="round" fill="none"/>' +
    '<path d="M570 246 C582 292 597 340 620 386" stroke="rgba(255,255,255,.45)" stroke-width="2.2" stroke-linecap="round" fill="none"' + NS + '/>' +
    '<path d="M564 240 L590 236 L592 252 L568 257 Z" fill="#b52d36" stroke="#6e1218" stroke-width="1"/>' +                  // villafej (koronája)
    '<path d="M620 382 L634 384 L633 396 L622 395 Z" fill="#9aa1ab" stroke="#4c525a" stroke-width="1"/>';                    // villavég

  /* ---------- 7. Kormány: kormányszár, dobókormány bandázzsal, csengő, első fényvisszaverő ---------- */
  var bar = tube([556, 194], [557, 176], 8, '#3d434b', '#1d2025', 'rgba(255,255,255,.3)') +            // villanyak + távtartók
    tube([555, 176], [600, 168], 8, '#4b525b', '#1d2025', 'rgba(255,255,255,.35)') +                      // kormányszár (stucni)
    '<path d="M600 168 C620 166 632 176 631 194 C630 214 618 224 598 222 L586 221" fill="none" stroke="#14161a" stroke-width="10" stroke-linecap="round"/>' +
    '<path d="M600 168 C620 166 632 176 631 194 C630 214 618 224 598 222 L586 221" fill="none" stroke="#2e3238" stroke-width="7.5" stroke-linecap="round"/>' +
    '<path d="M601 166.5 C619 165 630 174 629.5 190" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.6"' + NS + '/>' +
    circ([600, 168], 6.5, '#5d646e', '#1d2025', 1) +
    '<path d="M592 158 C590 150 600 146 604 152 L606 160 Z" fill="#e3c74b" stroke="#8a7420" stroke-width="1"/>' + circ([598, 160], 2, '#8a7420', null, 0, NS) +  // csengő
    '<rect x="605" y="174" width="9" height="13" rx="2" fill="#f4f6f8" stroke="#8b929b" stroke-width="1"/>' +                   // első fehér fényvisszaverő
    '<path d="M607 177 L612 177 M607 180 L612 180 M607 183 L612 183" stroke="#c8ced6" stroke-width=".8"' + NS + '/>';

  /* ---------- 8. Nyereg és nyeregcső (hátsó piros fényvisszaverővel) ---------- */
  var saddle = tube([313, 198], [302, 160], 7.5, '#aab1bb', '#5b626c', 'rgba(255,255,255,.6)') +
    '<path d="M296 165 L312 165" stroke="#2a2e33" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M252 150 C258 142 286 141 304 146 C318 149 334 151 344 153 C348 155 346 160 340 160 C326 160 314 162 300 164 C280 166 262 165 254 160 C249 157 249 153 252 150 Z" fill="url(#kp-saddle)" stroke="#0c0d0f" stroke-width="1.2"/>' +
    '<path d="M258 148 C280 143 310 148 338 153" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.6"' + NS + '/>' +
    '<path d="M262 161 C280 163 300 162 318 160" fill="none" stroke="#c4323b" stroke-width="1.6"' + NS + '/>' +
    '<rect x="298" y="174" width="7" height="14" rx="2" fill="#d61f26" stroke="#7a0f13" stroke-width="1"/>' +      // hátsó piros prizma
    '<path d="M299.5 177 L303.5 177 M299.5 181 L303.5 181 M299.5 185 L303.5 185" stroke="#ff8a8f" stroke-width=".8"' + NS + '/>';

  /* ---------- 9. Lánckerekek: két első lánctányér (50/34) és a hátsó fogaskeréksor (11–34) ---------- */
  var rings = gear(BB[0], BB[1], 35, 34, '#7d858f', '#3a3f46', 3) +
    gear(BB[0], BB[1], 45, 50, 'url(#kp-ring)', '#3a3f46', 3.4) +
    circ(BB, 38.5, 'none', 'rgba(255,255,255,.35)', 1.4, NS) + circ(BB, 30, '#868e99', '#4c525a', 1);
  for (var k = 0; k < 5; k++) {                         // 5 küllős „pók”, csavarokkal
    var sp = along(BB, k * 72 - 90, 30);
    rings += '<path d="M' + BB[0] + ' ' + BB[1] + ' L' + f(sp[0]) + ' ' + f(sp[1]) + '" stroke="#5a616b" stroke-width="7" stroke-linecap="round"/>' + circ(sp, 2.4, '#d0d5dc', '#4c525a', 0.6);
  }
  [27, 24, 21, 18.5, 16, 14, 12].forEach(function (r, i) {
    rings += gear(R[0], R[1], r, Math.round(r * 1.25 + 0.5), i % 2 ? '#a9b0ba' : '#c5cbd3', '#4c525a', 2.2);
  });
  rings += circ(R, 7, '#6c737e', '#3a3f46', 0.8) + circ(R, 3, '#2a2e33', null);

  /* ---------- 10. Lánc ---------- */
  var chainD = 'M' + BB[0] + ' ' + (BB[1] - 45) + ' L' + R[0] + ' ' + (R[1] - 20) + ' A20 20 0 0 0 ' + (R[0] - 6) + ' ' + (R[1] + 19) +
    ' L' + (R[0] + 9) + ' ' + (R[1] + 33) + ' L' + (R[0] - 10) + ' ' + (R[1] + 64) + ' A7.5 7.5 0 0 0 ' + (R[0] - 2) + ' ' + (R[1] + 73) + ' L' + BB[0] + ' ' + (BB[1] + 45);
  var chain = '<path d="' + chainD + '" fill="none" stroke="transparent" stroke-width="10"/>' +
    '<path d="' + chainD + '" fill="none" stroke="#202327" stroke-width="5.6" stroke-linejoin="round"/>' +
    '<path d="' + chainD + '" fill="none" stroke="#9ba3ad" stroke-width="3.4" stroke-dasharray="3.2 1.6" stroke-linejoin="round"/>' +
    '<path d="' + chainD + '" fill="none" stroke="#e1e5ea" stroke-width="1" stroke-dasharray="1 3.8" stroke-linejoin="round"' + NS + '/>';

  /* ---------- 11. Hajtókarok (a túloldali kar vége a lánctányér mögül kilóg) ---------- */
  var P1 = along(BB, 30, 62), P2 = along(BB, 210, 62), P2a = along(BB, 210, 44);
  var crank = '<path d="M' + f(P2a[0]) + ' ' + f(P2a[1]) + ' L' + f(P2[0]) + ' ' + f(P2[1]) + '" stroke="#3c4148" stroke-width="11" stroke-linecap="round"/>' +
    '<path d="M' + f(P2a[0]) + ' ' + f(P2a[1]) + ' L' + f(P2[0]) + ' ' + f(P2[1]) + '" stroke="#80878f" stroke-width="8" stroke-linecap="round"/>' +
    '<path d="M' + BB[0] + ' ' + BB[1] + ' L' + f(P1[0]) + ' ' + f(P1[1]) + '" stroke="#3c4148" stroke-width="17" stroke-linecap="round"/>' +
    '<path d="M' + BB[0] + ' ' + BB[1] + ' L' + f(P1[0]) + ' ' + f(P1[1]) + '" stroke="url(#kp-crank)" stroke-width="14" stroke-linecap="round"/>' +
    '<path d="M' + (BB[0] - 1.5) + ' ' + (BB[1] + 1) + ' L' + f(P1[0] - 1.5) + ' ' + f(P1[1] + 1) + '" stroke="rgba(255,255,255,.5)" stroke-width="2.4" stroke-linecap="round"' + NS + '/>' +
    circ(BB, 9, '#c7cdd4', '#3c4148', 1.2) + circ(BB, 4, '#4a5058', null);

  /* ---------- 12. Pedálok (sárga fényvisszaverővel) ---------- */
  function pedal(p, back) {
    var c1 = back ? '#3a3e44' : '#25282d', c2 = back ? '#5b616a' : '#474c54';
    return '<rect x="' + f(p[0] - 23) + '" y="' + f(p[1] - 7.5) + '" width="46" height="15" rx="5" fill="' + c1 + '" stroke="#0e0f11" stroke-width="1"/>' +
      '<rect x="' + f(p[0] - 19) + '" y="' + f(p[1] - 5) + '" width="38" height="4" rx="2" fill="' + c2 + '"' + NS + '/>' +
      '<rect x="' + f(p[0] - 6) + '" y="' + f(p[1] + 1) + '" width="12" height="4" rx="1" fill="#f0a020" stroke="#9a5b00" stroke-width=".6"' + NS + '/>' +
      circ(p, 3, '#b8bec6', '#3c4148', 0.8);
  }
  var pedals = pedal(P2, true) + pedal(P1, false);

  /* ---------- 13. Váltók: hátsó (paralelogrammás, két görgővel) és első ---------- */
  var J1 = [R[0] + 9, R[1] + 33], J2 = [R[0] - 2, R[1] + 65];
  var shifter = '<path d="M' + (R[0] + 8) + ' ' + (R[1] + 4) + ' L' + (R[0] + 22) + ' ' + (R[1] + 10) + ' L' + (R[0] + 26) + ' ' + (R[1] + 26) + ' L' + (R[0] + 14) + ' ' + (R[1] + 28) + ' Z" fill="#596069" stroke="#262a2f" stroke-width="1.2"/>' +      // paralelogramma-test
    '<path d="M' + (R[0] + 12) + ' ' + (R[1] + 10) + ' L' + (R[0] + 22) + ' ' + (R[1] + 24) + '" stroke="#aeb5be" stroke-width="2"' + NS + '/>' +
    '<path d="M' + (J1[0] + 9) + ' ' + (J1[1] - 7) + ' C' + (J1[0] + 12) + ' ' + (J1[1] + 10) + ' ' + (J2[0] + 12) + ' ' + (J2[1] - 4) + ' ' + (J2[0] + 8) + ' ' + (J2[1] + 9) +
    ' C' + (J2[0] + 2) + ' ' + (J2[1] + 14) + ' ' + (J2[0] - 9) + ' ' + (J2[1] + 10) + ' ' + (J2[0] - 9) + ' ' + (J2[1] + 2) +
    ' C' + (J2[0] - 6) + ' ' + (J2[1] - 14) + ' ' + (J1[0] - 9) + ' ' + (J1[1] + 6) + ' ' + (J1[0] - 6) + ' ' + (J1[1] - 6) + ' C' + (J1[0] - 2) + ' ' + (J1[1] - 11) + ' ' + (J1[0] + 6) + ' ' + (J1[1] - 11) + ' ' + (J1[0] + 9) + ' ' + (J1[1] - 7) + ' Z" fill="rgba(150,158,168,.55)" stroke="#3c4148" stroke-width="1.2"/>' +    // görgőtartó lemez (kalitka)
    gear(J1[0], J1[1], 6.5, 11, '#2a2e33', '#111', 1.4) + circ(J1, 2.2, '#c9ced6', null) +
    gear(J2[0], J2[1], 7.5, 11, '#2a2e33', '#111', 1.4) + circ(J2, 2.2, '#c9ced6', null) +
    '<path d="M' + (R[0] + 24) + ' ' + (R[1] + 12) + ' C' + (R[0] + 50) + ' ' + (R[1] + 0) + ' ' + (R[0] + 70) + ' ' + (R[1] - 12) + ' ' + (R[0] + 95) + ' ' + (R[1] + 5) + '" fill="none" stroke="#1d2025" stroke-width="2.4"/>' +   // váltóbowden
    // első váltó: a nyeregcsőre bilincselt terelővilla a nagy lánctányér fölött
    '<path d="M354 352 L366 350 L367 362 L356 365 Z" fill="#596069" stroke="#262a2f" stroke-width="1"/>' +
    '<path d="M343 360 C356 356 378 356 396 362 L395 369 C378 364 357 364 345 368 Z" fill="#b9c0c9" stroke="#3c4148" stroke-width="1.1"/>';

  /* ---------- 14. Fékek: két oldalhúzós peremfék, fékkarok a kormányon, bowdenek ---------- */
  function caliper(bolt, pad, ang) {
    return '<g transform="translate(' + f(bolt[0]) + ' ' + f(bolt[1]) + ') rotate(' + ang + ')">' +
      '<path d="M-5 -6 C6 -9 12 -2 10 8 L8 ' + f(pad - 10) + ' C8 ' + f(pad - 4) + ' 4 ' + f(pad) + ' -2 ' + f(pad) + ' L-6 ' + f(pad - 3) + ' L-3 6 C-8 4 -9 -3 -5 -6 Z" fill="#c9ced6" stroke="#3c4148" stroke-width="1.1"/>' +
      '<path d="M2 -2 L3 ' + f(pad - 10) + '" stroke="rgba(255,255,255,.7)" stroke-width="1.4"' + NS + '/>' +
      '<rect x="-9" y="' + f(pad - 4) + '" width="9" height="13" rx="2" fill="#26292d" stroke="#0e0f11" stroke-width=".8"/>' +
      circ([0, 0], 3.4, '#6c737e', '#2a2e33', 0.8) + '</g>';
  }
  var brakes = caliper([583, 254], 44, -19) + caliper([287, 270], 40, 33) +
    // fékkar: fekete markolat (hood) a kormány elején, alatta ezüst fékkarlap
    '<path d="M628 192 C634 202 632 214 624 226 C622 229 618 228 619 224 C624 212 625 202 621 192 Z" fill="#b9c0c9" stroke="#3c4148" stroke-width="1"/>' +
    '<path d="M624 196 C628 204 627 213 622 222" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1.1"' + NS + '/>' +
    '<path d="M618 166 C626 160 638 164 638 174 C638 184 632 192 622 194 C616 190 614 174 618 166 Z" fill="#2c3036" stroke="#0e0f11" stroke-width="1"/>' +
    '<path d="M621 167 C628 163 635 167 635 173" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.3"' + NS + '/>' +
    // bowdenek: az első a villafejhez, a hátsó a felső cső mentén a hátsó fékhez
    '<path d="M610 176 C620 190 600 206 594 222 C590 232 588 240 586 248" fill="none" stroke="#1d2025" stroke-width="2.6"/>' +
    '<path d="M604 177 C592 188 572 191 552 192 L330 200 C306 200 296 230 289 262" fill="none" stroke="#1d2025" stroke-width="2.6"/>';

  STUDIE.addModel({
    id: 'kerekpar',
    title: 'Kerékpár',
    icon: '🚲',
    color: '#d23a43',
    category: 'Járművek',
    keywords: 'kerékpár bicikli bringa országúti dobókormány váz villa kormány nyereg kerék agy küllő felni gumi belső tömlő szelep hajtás pedál hajtókar lánc lánckerék lánctányér fogaskeréksor kazetta váltó áttétel fék peremfék tárcsafék bowden KRESZ prizma csengő Drais Starley Rover Dunlop Campagnolo Shimano',
    summary: 'Az ember egyik leghatékonyabb közlekedési eszköze: a lábunk ereje pedálon, hajtókaron, láncon és fogaskerekeken át jut a hátsó kerékre, a küllős kerék pedig könnyű, mégis meglepően erős.',
    scale: 'kb. 170–175 cm hosszú, 700c-s kerék (kb. 68 cm külső átmérő), egy országúti kerékpár tömege kb. 7–10 kg',
    viewBox: '0 0 820 580',
    backdrop: backdrop,
    intro: 'A kerékpár egyszerűnek látszik, de minden darabja egy-egy fizikai elvet használ ki. A **váz** háromszögekből áll, mert a háromszög nem tud eldeformálódni. A **kerekek** küllői húzásra vannak megfeszítve, mint egy hálózat, így a vékony drótok is elbírják a lovas súlyát. A **hajtásban** a pedálra nyomott erő a hajtókaron forgatónyomatékká válik, a **lánc** átviszi a hátsó fogaskerékre, a **váltó** pedig azt választja ki, hányszor forduljon a kerék egy tekerésre (**áttétel**).\n\nMagyarországon a KRESZ szerint a közúti kerékpáron **két, egymástól független fék** (egy elöl, egy hátul), **csengő**, elöl fehér, hátul piros **fényvisszaverő** és az első keréken legalább két borostyánsárga **küllőprizma** kötelező; sötétben és rossz látási viszonyok között világítás is kell.',
    parts: [
      {
        id: 'vaz', z: 3, name: 'Váz', svg: frame, explode: [0, -64], badge: [440, 300], en: 'frame (diamond frame)',
        terms: ['mechanika/masodrendu-nyomatek', 'mechanika/rugalmassagi-modulus', 'mechanika/racsos-tarto'],
        what: 'A kerékpár „gerince”, amelyhez minden más alkatrész csatlakozik. A klasszikus **gyémántváz** két háromszögből áll: az elsőt a **felső cső**, az **alsó cső** és a **nyeregcső** adja, a hátsót a nyeregcső és a két pár **hátsó villa** (ülésvilla és láncvilla). A háromszög merev alakzat: az oldalai hossza meghatározza a szögeit, ezért terhelés alatt sem „csuklik össze”.',
        madeOf: 'Ma leggyakrabban **alumíniumötvözet** csövekből hegesztik; a könnyebb versenygépek **szénszálas kompozitból** (szénszál + műgyanta), a hagyományos és túrakerékpárok **krómmolibdén acélból**, egyes drága vázak **titánból** készülnek. A csövek gyakran változó falvastagságúak („duplán húzott”): a végeiken vastagabbak, ahol nagyobb a terhelés.',
        how: 'A csöveket méretre vágják, a végeiket a csatlakozó cső alakjára kimarják, majd sablonban összeillesztik és **hegesztik** (alumíniumnál ezután hőkezelik is). A szénvázat előimpregnált szénszálas lapokból rétegzik egy formába, és nyomás alatt kemencében kikeményítik. Végül egyengetik, a csapágyfészkeket megmunkálják, festik és matricázzák.',
        uni: 'A váz csövei főként **hajlításra és csavarásra** vannak igénybe véve. Egy cső hajlítómerevsége `E·I`, ahol vékony falú csőnél `I ≈ π·r³·t` (r a középsugár, t a falvastagság): a merevség az átmérő **köbével** nő, a tömeg csak lineárisan. Ezért a modern vázak nagy átmérőjű, vékony falú csövekből állnak. Az anyagválasztás szempontja a **fajlagos merevség** `E/ρ` – ez acélnál, alumíniumnál és titánnál meglepően hasonló (≈ 25 MJ/kg), a szénszálas kompozité többszöröse, és a szálirány tervezhető. A dinamikus terhelés miatt a méretezés döntő része **kifáradásra** történik.',
        fact: 'A gyémántváz alakja az 1890-es évek óta alig változott: már akkor kiderült, hogy két háromszöggel lehet a legkönnyebben a legmerevebb vázat építeni.'
      },
      {
        id: 'villa', z: 3, name: 'Első villa', svg: fork, explode: [40, -40], badge: [602, 330], en: 'fork',
        terms: ['mechanika/hajlitonyomatek', 'mechanika/lehajlas'],
        what: 'A két szárú villa tartja az első kereket, és a **kormánycsőben** forgó villanyakon keresztül a kormánnyal együtt fordul. A szárai kissé előrehajlanak (ez az **előredőlés** vagy villaeltolás): ettől lesz a kerékpár menet közben stabil, magától egyenesbe áll.',
        madeOf: 'Országúti kerékpáron többnyire **szénszálas** villaszárak, gyakran szénszálas vagy alumínium villanyakkal; városi és régebbi kerékpáron acél. Hegyi kerékpáron **teleszkópos rugós villa**: rugó (acél vagy légrugó) és olajos csillapító nyeli el az ütéseket.',
        how: 'A szénszálas villát rétegezett lapokból formában sajtolják és kemencében keményítik, majd a villanyakat ragasztják bele és a villavégeket megmunkálják. Acélvillánál a szárakat hajlítják, a villakoronához és a villavégekhez forrasztják vagy hegesztik.',
        uni: 'A kormányzás stabilitását az **utánfutás** (trail) határozza meg: az a távolság a talajon, amennyivel a kerék talppontja a kormánytengely talajjal való metszéspontja mögött van. `t = (R·cos α − d) / sin α`, ahol R a kerék sugara, α a kormánycső szöge a vízszinteshez (kb. 72–73°), d a villaeltolás (rake, kb. 40–50 mm). A pozitív utánfutás (kb. 55–60 mm) miatt a kerék oldalirányú zavaráskor visszatérítő nyomatékot kap, mint a bevásárlókocsi kereke.',
        fact: 'Egy jó országúti villa ma kevesebb mint 400 grammot is nyomhat – kevesebbet, mint egy fél liter víz.'
      },
      {
        id: 'kormany', z: 4, name: 'Kormány (kormányszárral)', svg: bar, explode: [44, -84], badge: [616, 206], en: 'handlebar and stem',
        what: 'Ezzel irányítod a kerékpárt, és ezen támaszkodsz meg. A **kormányszár** (stucni) köti a villanyakhoz. Az országúti **dobókormány** íves, lefelé hajló vége többféle fogást enged: hosszú úton váltogathatod, széllel szemben pedig mélyebbre hajolhatsz. A kormányon van a **csengő** és az első **fehér fényvisszaverő**.',
        madeOf: '**Alumíniumötvözet** vagy szénszálas cső, a fogási felületen tapadós, párnázott **bandázs** (kormányszalag). A kormányszár alumínium, acélcsavarokkal szorítja a kormányt és a villanyakat.',
        how: 'Az alumínium csövet hajlítógépen, szerszámban hajlítják a kívánt formára, majd hőkezelik és felületkezelik (eloxálják vagy festik). A szénszálas kormányt formában rétegzik. A bandázst a végén kézzel tekerik fel, átfedéssel, a kormány végétől a közepe felé.',
        fact: 'A kerékpárt menet közben nem annyira a kormány elfordításával, hanem inkább a test és a kerékpár bedöntésével kanyarítjuk – a kormány csak kis mértékben segít.'
      },
      {
        id: 'nyereg', z: 4, name: 'Nyereg és nyeregcső', svg: saddle, explode: [16, -92], badge: [276, 154], en: 'saddle and seatpost',
        what: 'A nyeregre ülsz; a **nyeregcső** a vázba csúszik, így a magassága állítható. Jó a beállítás, ha alsó pedálállásban a lábad **majdnem teljesen kinyújtott**, de nem kell lebillenned érte. A nyeregcsőn van a kötelező **hátsó piros fényvisszaverő**.',
        madeOf: 'A nyereg vázát **műanyag héj** adja, rajta hab­párnázás és műbőr vagy bőr borítás; alatta két acél, titán vagy szénszálas **sín** fogja a nyeregcső bilincséhez. A nyeregcső alumínium vagy szénszálas cső.',
        how: 'A műanyag héjat fröccsöntik, a habot ráöntik vagy ragasztják, a borítást ráfeszítik és a héj aljához tűzik. A sínt hajlítják és a héjba préselik. A nyeregcsövet extrudált csőből vágják, a fejét kovácsolják vagy marják.',
        fact: 'A régi bőrnyergek évek alatt „beülnek”: a bőr felveszi a lovas alakját, ezért sokan nem cserélik le őket évtizedekig.'
      },
      {
        id: 'agy', z: 2, name: 'Kerékagyak', svg: hubs, explode: [0, 0], badge: [F[0] - 22, F[1] + 18], en: 'hubs',
        terms: ['mechanika/surlodas', 'mechanika/gordules'],
        what: 'A kerék közepén lévő agy a **tengely körül csapágyakon forog**, és két peremére (karimájára) fűzik a küllőket. A hátsó agy különleges: rajta van a **szabadonfutó**, amely csak előre viszi a kereket – ha nem tekersz, a kerék tovább gurul, a pedál pedig áll (ezt hallod kattogásnak). Az első agyon itt egy **gyorskioldó** kar is látszik, amellyel szerszám nélkül ki lehet venni a kereket.',
        madeOf: '**Alumínium** agytest, edzett **acél golyóscsapágyak** (konus-kónuszos vagy ipari zárt csapágy), acél vagy alumínium tengely. A szabadonfutóban kilincsművek (rugós „körmök”) és fogazott gyűrű van.',
        how: 'Az agytestet alumíniumrúdból esztergálják vagy kovácsolják, a küllőfuratokat fúrják. A csapágyfészkeket nagy pontossággal megmunkálják, a csapágyakat bepréselik, és zsírral töltik. A hátsó agyba a szabadonfutó-mechanizmust (racsnis kilincseket) szerelik.',
        uni: 'A gördülőcsapágy súrlódása rendkívül kicsi: a gördülő-ellenállási tényező kb. `μ ≈ 0,001–0,002`, szemben a csúszó persely 0,05–0,1-ével. A szabadonfutó **kilincsműves egyirányú tengelykapcsoló**: a fogazott gyűrű fogszáma és a kilincsek száma határozza meg a **bekapási szöget** (pl. 36 fog és 3 egyszerre kapó kilincs esetén 10°).',
        fact: 'A szabadonfutó nélküli, ún. fix kerekes kerékpáron a pedál mindig forog, ha a kerék forog – a pályakerékpárok ma is így működnek.'
      },
      {
        id: 'kullok', z: 1, name: 'Küllők', svg: spk, explode: [0, 0], badge: [F[0] - 52, F[1] - 54], en: 'spokes',
        terms: ['mechanika/feszultseg', 'mechanika/hooke'],
        what: 'A vékony drótküllők kötik össze az agyat és a felnit. Meglepő, de a kerék **nem a küllőkön „áll”**: a küllők **húzásra** vannak előfeszítve, és a lovas súlya alatt a **felső** küllők tartják a kerékagyat, az alsók csak kicsit lazulnak. Kerekenként általában 20–36 küllő van. Az első keréken a két **borostyánsárga küllőprizma** a KRESZ szerint kötelező.',
        madeOf: 'Rozsdamentes **acélhuzal**, kb. 2 mm vastag; a vége menetes, és egy kis anyával (**küllőanya**, „nipli”) csavarozzák a felnihez. Sokszor a közepükön vékonyabbak (bütykös küllő), hogy könnyebbek és rugalmasabbak legyenek.',
        how: 'A huzalt hidegen húzzák, méretre vágják, az egyik végét kalapácsfejjé zömítik és behajlítják, a másikra menetet hengerelnek. A kerékfűzés (centírozás) során a küllőanyák fokozatos húzásával állítják be, hogy a felni ne üssön oldalra és felfelé se.',
        uni: 'A küllős kerék **előfeszített szerkezet**: minden küllőben kb. 800–1200 N húzóerő ébred. Terheléskor az alsó küllők feszültsége csökken, de előfeszítés miatt nem lazulnak ki, ezért nem kell nyomásnak ellenállniuk (vékony huzalként kihajlanának). A küllők húzófeszültsége `σ = F/A`; 2 mm-es küllőnél (A ≈ 3,14 mm²) 1000 N mellett kb. 320 MPa, ami a nagy szilárdságú rozsdamentes acél folyáshatára alatt marad. A tönkremenetel tipikusan a fejnél jelentkező **kifáradás**.',
        fact: 'Egy jól fűzött, kevesebb mint 2 kg-os kerékpárkerék a saját tömegének sokszorosát is elbírja.'
      },
      {
        id: 'felni', z: 2, name: 'Felnik (kerékabroncsok)', svg: rims, explode: [0, 0], badge: [R[0] - 70, R[1] - 70], en: 'rims',
        what: 'A kerék külső „karikája”, amelybe a gumiabroncs belefekszik, és amelybe a küllők csatlakoznak. Peremfékes kerékpáron a felni oldala egyben **fékfelület** is: ide nyomódnak a fékbetétek. A felnin megy át a **szelepszár**, amelyen a belső tömlőt fel lehet fújni.',
        madeOf: 'Többnyire **alumíniumötvözet** üreges profil, a versenyfelnik **szénszálas kompozitból** is készülnek. A küllőfuratoknál gyakran acél vagy sárgaréz hüvely erősíti.',
        how: 'Az alumíniumot hosszú profilrúddá **sajtolják** (extrudálják), karikává hengerlik, a két végét összeillesztik és hegesztik vagy csapozzák. Ezután kifúrják a küllő- és szelepfuratokat, a fékfelületet esztergálják, végül eloxálják.',
        fact: 'Esős időben a peremfék gyengébben fog, mert a víz kenőanyagként működik a betét és a felni között; ezért terjedtek el a tárcsafékek.'
      },
      {
        id: 'gumi', z: 0, name: 'Gumiabroncsok és belső tömlők', svg: tires, explode: [0, 0], badge: [R[0] - 112, R[1] - 28], en: 'tyres and inner tubes',
        terms: ['mechanika/gordules', 'mechanika/surlodas'],
        what: 'A gumi az egyetlen kapcsolat a kerékpár és az út között. Belül a **belső tömlőben** sűrített levegő van – ez rugózik, és ettől gurul a kerék könnyen. Az országúti gumi keskeny és sima, a terepgumi széles és bütykös. A megfelelő nyomás az oldalára van írva (országútin kb. 5–8 bar, terepen 1,5–2,5 bar).',
        madeOf: 'A külső gumi **szövetvázból** (nejlon vagy pamut szálak), ezt borító **természetes és szintetikus kaucsukból**, koromból és szilícium-dioxidból kevert futófelületből, valamint a felnibe akadó **peremhuzalból** (acél vagy kevlár) áll. A belső tömlő butilgumi.',
        how: 'A gumikeveréket hengereken lapokká alakítják, a szövetrétegeket gumival bevonják, majd egy dobon rétegenként felépítik a nyers abroncsot a peremhuzallal együtt. Ezt fűtött formában **vulkanizálják**: a hő és a kén hatására a gumi molekulái összekötődnek, és kialakul a mintázat.',
        uni: 'A gördülési ellenállás fő oka a gumi **hiszterézise**: a tapadási felületnél deformálódó gumi a ráfordított munka egy részét hővé alakítja. `F_g = C_rr · N`, jó országúti gumira `C_rr ≈ 0,003–0,005`. Nagyobb nyomás kisebb deformációt és ellenállást ad, de durva úton a rezgések elnyelése (ún. impedanciaveszteség) miatt egy határon túl a túl kemény gumi már lassabb.',
        fact: 'A levegővel töltött gumi ötletét Robert William Thomson már 1845-ben szabadalmaztatta, de csak John Boyd Dunlop 1888-as kerékpárgumija tette sikeressé.'
      },
      {
        id: 'pedal', z: 7, name: 'Pedálok', svg: pedals, explode: [40, 66], badge: [P1[0] + 30, P1[1] + 4], en: 'pedals',
        lesson: 'fiz-alap/energia-munka',
        what: 'Ide teszed a lábad: a pedálon keresztül jut az erőd a kerékpárba. A pedál a hajtókar végén **saját tengelye körül forog**, így a talpad végig vízszintes maradhat. A sárga fényvisszaverők a pedálon oldalról és hátulról jól láthatóvá tesznek.',
        madeOf: '**Alumínium** vagy erős **műanyag** pedáltest, acél tengely, csapágyak. Sportkerékpárokon gyakori a **patentpedál**: a cipő talpára csavart stopli bekattan, így húzni is lehet vele.',
        how: 'A pedáltestet alumíniumból kovácsolják vagy marják, illetve műanyagból fröccsöntik; a tengelyt acélrúdból esztergálják és edzik, a csapágyakat bepréselik. Fontos: a bal pedál menete **balmenetes**, hogy tekerés közben ne csavarodjon ki.',
        fact: 'Egy átlagos ember hosszabb ideig kb. 100–200 W teljesítménnyel tud tekerni, egy profi kerékpáros sokkal többel: egy hosszabb emelkedőn akár 400 W felett is.'
      },
      {
        id: 'hajtokar', z: 6, name: 'Hajtókarok', svg: crank, explode: [40, 66], badge: [BB[0] + 34, BB[1] + 12], en: 'crank arms',
        terms: ['mechanika/nyomatek', 'mechanika/faradas'],
        what: 'A két hajtókar **emelőként** működik: a pedálra nyomott erőt **forgatónyomatékká** alakítja a középcsapágy tengelye körül. Minél hosszabb a kar, annál nagyobb a nyomaték ugyanakkora erőnél – de annál nagyobb kört is kell leírnia a lábnak. Felnőtt kerékpáron a hajtókar általában 165–175 mm hosszú. A két kar egymással szemben áll, így a két láb felváltva nyom.',
        madeOf: '**Kovácsolt alumíniumötvözet**, újabban szénszálas kompozit vagy üreges alumínium. A jobb oldali karhoz csavarozott „pók” tartja a lánctányérokat; a kettőt a **középcsapágy** tengelye köti össze.',
        how: 'Az alumíniumot hevítve, nagy erővel **süllyesztékben kovácsolják**, ettől a fém szálai a kar alakját követik, és erősebb lesz. Ezután marják a menetes pedálfuratot és a tengelyfészket, végül polírozzák vagy eloxálják.',
        uni: 'A nyomaték `M = F·r·sin φ`, ahol φ a kar és az erő hatásvonala közti szög: vízszintes karállásnál (3 óránál) a legnagyobb, a holtpontokban (fent és lent) nulla. A pedálerő ezért ciklikusan változik; a hajtókar váltakozó hajlító- és csavaróigénybevétele miatt a méretezés **kifáradásra** történik (≥ 10⁶–10⁷ ciklus).',
        fact: 'Egy 170 mm-es hajtókar pedálja egy körülfordulás alatt kb. 1,07 métert tesz meg – egy 100 km-es túrán ez több tízezer kör.'
      },
      {
        id: 'lanckerekek', z: 4, name: 'Lánckerekek (lánctányér és fogaskeréksor)', svg: rings, explode: [10, 66], badge: [BB[0] - 30, BB[1] + 22], en: 'chainrings and cassette',
        terms: ['mechanika/nyomatek'],
        lesson: 'autoszereles/eroatvitel',
        what: 'Elöl a hajtókaron vannak a nagy **lánctányérok** (itt 50 és 34 fogas), hátul a hátsó agyon a **fogaskeréksor** (kazetta, itt 11–34 fogas, 7 lánckerékkel rajzolva). Az **áttétel** a kettő fogszámának aránya: ha elöl 50, hátul 20 fog van, egy tekerés alatt a hátsó kerék 2,5-szer fordul. Nagy elöl és kicsi hátul: gyors, de nehéz tekerés; kicsi elöl és nagy hátul: könnyű, emelkedőre való.',
        madeOf: 'A lánctányérok többnyire **alumíniumötvözetből**, a hátsó fogaskerekek a kopás miatt **edzett acélból** vagy titánból készülnek; a nagyobb hátsó lánckerekeket gyakran alumínium tartó fogja össze.',
        how: 'A lánckerekeket lemezből kivágják vagy CNC-vel marják, majd a fogakat formára munkálják: a fogakon apró lejtők és mélyedések segítik a lánc átugrását váltáskor. Az acél fogaskerekeket edzik és korrózióvédő bevonattal látják el.',
        uni: 'Ideális esetben a lánc és a fogaskerekek a teljesítményt veszteség nélkül adják át: `P = M₁·ω₁ = M₂·ω₂`, és `ω₂/ω₁ = z₁/z₂`. A hátsó keréken a nyomaték tehát `M₂ = M₁·z₂/z₁`. A „fejlesztés” (egy hajtókar-fordulat alatti út) `s = π·D·z₁/z₂`; 50/20 áttétel és 2,1 m kerület esetén kb. 5,3 m. A jó láncos hajtás hatásfoka kb. 95–98%.',
        fact: 'Mai versenykerékpárokon akár 2 × 12 = 24 „sebesség” is van, de ezek közül több áttétel szinte ugyanakkora – a valódi különböző fokozatok száma kevesebb.'
      },
      {
        id: 'lanc', z: 5, name: 'Lánc', svg: chain, explode: [0, 34], badge: [292, 365], en: 'chain (roller chain)',
        terms: ['mechanika/faradas', 'mechanika/surlodas'],
        what: 'A lánc viszi át a hajtást az első lánctányérról a hátsó fogaskerékre. Mindig a **felső ága** feszes, ez húzza a hátsó kereket; az alsó ág lazán fut vissza a váltó görgőin át. A lánc kenést igényel, különben csikorog, gyorsabban kopik, és több erőt emészt fel.',
        madeOf: 'Edzett **acélból**: belső és külső **lemezpárok** váltakoznak, ezeket **csapok** kötik össze, a csapokon **görgők** forognak – ezek gördülnek a fogaskerék fogai között. A szemosztás (két csap távolsága) szabványosan fél hüvelyk, azaz 12,7 mm.',
        how: 'A lemezeket acélszalagból sajtolják ki, a csapokat huzalból vágják, majd minden darabot **edzenek**. Gépek fűzik össze óriási hosszakban, és a csapvégeket szegecselik; a végén méretre vágják. A kerékpárra csavarás helyett egy különleges szem (patentszem) vagy szegecs zárja össze.',
        fact: 'A lánc idővel „megnyúlik”: valójában a csapok és a hüvelyek kopnak. A megnyúlt lánc a fogaskerekeket is koptatja, ezért érdemes időben cserélni.'
      },
      {
        id: 'valto', z: 6, name: 'Váltók (hátsó és első)', svg: shifter, explode: [-26, 70], badge: [R[0] + 34, R[1] + 52], en: 'derailleurs (rear and front)',
        what: 'A váltók teszik át a láncot egyik fogaskerékről a másikra. A **hátsó váltó** egy rugós paralelogramma két kis görgővel: oldalra mozdulva a lánc egy másik hátsó lánckerékre fut fel, közben a görgőtartó felveszi a lánc lazulását. Az **első váltó** terelőlemeze a láncot a kis és a nagy lánctányér között mozgatja. Váltani csak **tekerés közben** lehet.',
        madeOf: 'Alumínium és acél karok, rugók, műanyag vagy kerámia csapágyas **görgők**; a működtetés acél **bowdennel** (huzal + burkolat) történik a kormányon lévő váltókarról, a drága típusokon elektromosan, kis motorral.',
        how: 'A paralelogramma karjait alumíniumból kovácsolják vagy öntik, a csapokat és rugókat beszerelik, a görgőket fröccsöntik. A gyárban minden váltót beállítanak: az ütközőcsavarok határolják, meddig mozdulhat a lánc kifelé és befelé.',
        fact: 'Az ma is használt paralelogrammás hátsó váltó alapelvét a Campagnolo 1949-es Gran Sport váltója tette általánossá; a „kattanós”, indexelt váltást a Shimano 1984-es rendszere hozta el a tömegeknek.'
      },
      {
        id: 'fekek', z: 5, name: 'Fékek (peremfékek, fékkar, bowdenek)', svg: brakes, explode: [0, -36], badge: [296, 248], en: 'rim brakes, brake levers and cables',
        terms: ['mechanika/surlodas', 'mechanika/munka-energia'],
        lesson: 'autoszereles/fekrendszer',
        what: 'A fékkar meghúzásakor a **bowden** acélhuzala összehúzza a **fékpofák** karjait, és a gumi **fékbetétek** a felni oldalához szorulnak. A súrlódás a mozgási energiát **hővé** alakítja. A KRESZ szerint két, egymástól független fék kell: egy az első, egy a hátsó kerékre. Erős fékezéskor az első fék a fontosabb, mert a súly előre tolódik – de óvatosan, nehogy átbukj a kormányon!',
        madeOf: 'Alumínium fékpofa-karok, acél rugó és csavarok, **gumikeverékből** készült fékbetét, acélhuzalos bowden műanyag burkolatban. A tárcsafékes kerékpárokon az agyra csavart acél **féktárcsához** hidraulikus vagy mechanikus nyereg szorítja a betéteket.',
        how: 'A karokat alumíniumból kovácsolják vagy öntik, megmunkálják és felületkezelik. A fékbetéteket gumikeverékből sajtolják és vulkanizálják. A bowden huzalát sok vékony acélszálból sodorják, a burkolata acélspirál vagy hosszanti acélszálak műanyag köpennyel.',
        uni: 'A fékezés során a mozgási energia `E = ½·m·v²` alakul hővé: 80 kg (lovas + kerékpár) 30 km/h-ról megállításakor kb. 2,8 kJ. A maximális lassulás `a = μ·g`-vel becsülhető (száraz aszfalton μ ≈ 0,7–0,8), de a kerékpár hamarabb átbukik: ha a tömegközéppont h magasan és az első kerék talppontja mögött b távolságra van, az átbukás határa `a ≈ g·b/h`, országútin kb. 0,5–0,6 g.',
        fact: 'Hosszú lejtőn tartós fékezéskor a peremfékes felni olyan forró lehet, hogy a belső tömlő akár ki is durranhat – ezért érdemes szakaszosan fékezni.'
      }
    ],
    uni: {
      text: 'A kerékpár a **mechanika** szinte minden fejezetét felvonultatja. A hajtás egy **nyomatékátalakító**: a pedálerő `F` a hajtókaron (r ≈ 0,17 m) `M = F·r` nyomatékot ad, a lánc a fogszámok arányában `z₂/z₁` módosítja, a kerék sugarán (R ≈ 0,34 m) pedig vonóerő lesz: `F_v = F·(r/R)·(z₂/z₁)`. Egyenletes haladáskor ez egyenlő a menetellenállással:\n\n`P = v·(C_rr·m·g + ½·ρ·C_d·A·v² + m·g·sin α)`\n\nSík úton 30 km/h felett a **légellenállás** dominál (országúti testtartásban `C_d·A ≈ 0,3 m²`), ezért a teljesítményigény a sebesség **köbével** nő.\n\nA kerékpár **stabilitása** nem egyszerűen a kerekek pörgettyűhatásából (perdületéből) adódik: Kooijman és munkatársai 2011-ben építettek egy kerékpárt, amelynél a pörgettyűhatást ellenforgó kerekek, az utánfutást pedig a geometria kioltotta – és mégis önstabil maradt. A stabilitás a kormányzott első rész tömegeloszlásának, az utánfutásnak és a pörgettyűhatásnak az együttes eredménye; a bedöntéskor a kormány önmagától a dőlés irányába fordul, és ez „aláviszi” a kerekeket a tömegközéppont alá.',
      terms: ['mechanika/nyomatek', 'mechanika/surlodas', 'mechanika/gordules', 'fizika-bsc/impulzusmomentum', 'mechanika/faradas', 'mechanika/masodrendu-nyomatek']
    },
    steps: [
      { icon: '🧱', title: '1. Csövek és anyagok', text: 'Az alumíniumot hengeres tömbökből **csővé sajtolják** és húzzák, a falvastagságot a cső mentén változtatják. Szénszálas váznál a szálakat műgyantával itatott **lapokká** (prepreg) dolgozzák fel, és hűtve tárolják, hogy ne keményedjenek ki idő előtt.', parts: ['vaz', 'villa'] },
      { icon: '🔥', title: '2. A váz hegesztése vagy laminálása', text: 'A csövek végeit kimarják, sablonban összeillesztik és **AWI-hegesztéssel** összehegesztik, majd az alumíniumvázat hőkezelik. Szénszálas váznál a lapokat formába rétegzik, felfújható maggal belülről nyomják, és kemencében **kikeményítik**.', parts: ['vaz'] },
      { icon: '🎨', title: '3. Megmunkálás és festés', text: 'Az egyengetés után kimarják a **csapágyfészkeket** (kormánycső, középcsapágy), menetet vágnak, majd porfestés vagy lakkozás, matricázás következik. A villát ugyanígy készítik elő.', parts: ['vaz', 'villa'] },
      { icon: '🛞', title: '4. Kerékfűzés', text: 'Az **agyakat** és a **felniket** a **küllőkkel** fűzik össze, gépi vagy kézi centírozással: a küllőanyák húzásával érik el, hogy a felni se oldalra, se felfelé ne üssön, és minden küllőben közel azonos legyen a feszítés. Ezután kerül rá a **gumiabroncs** a belső tömlővel.', parts: ['agy', 'kullok', 'felni', 'gumi'] },
      { icon: '⚙️', title: '5. A hajtás beszerelése', text: 'Bepréselik a **középcsapágyat**, felkerülnek a **hajtókarok** a lánctányérokkal, a hátsó agyra a **fogaskeréksor**, a vázra az első és a hátsó **váltó**. A **láncot** pontos hosszúságra szabják és összezárják.', parts: ['hajtokar', 'lanckerekek', 'valto', 'lanc'] },
      { icon: '🛑', title: '6. Kormány, nyereg, fékek', text: 'Beépítik a villát a kormánycsapággyal, rá a **kormányszárat** és a **kormányt**; felszerelik a **fékeket**, a fék- és váltókarokat, behúzzák a **bowdeneket**. A nyeregcsőre kerül a **nyereg**, végül a **pedálok**.', parts: ['kormany', 'fekek', 'nyereg', 'pedal'] },
      { icon: '🔧', title: '7. Beállítás és ellenőrzés', text: 'A szerelő beállítja a **váltókat** (ütközőcsavarok, bowdenfeszítés), a **fékeket** (betétek a fékfelületre), ellenőrzi a csavarok nyomatékát és a **csengő**, a **fényvisszaverők** meglétét. Az első 100–300 km után érdemes egy átvizsgálás, mert a bowdenek megnyúlnak.', parts: ['valto', 'fekek'] },
      { icon: '♻️', title: '8. Karbantartás és újrahasznosítás', text: 'A **lánc** rendszeres tisztítása és kenése, a **gumi** nyomásának ellenőrzése és a fékbetétek cseréje évekkel meghosszabbítja a kerékpár életét. Egy kiszolgált kerékpár alumínium- és acélrészei jól újrahasznosíthatók, a használható alkatrészeket pedig sokszor új gépekbe szerelik.', parts: ['lanc', 'gumi'] }
    ],
    history: [
      { year: '1817', text: '**Karl Drais** német erdész Mannheimben bemutatja a **futógépet** (Laufmaschine, draisine): fából készült, pedál nélküli kétkerekű, amelyet a lábbal a földről lökve hajtottak.' },
      { year: '1860-as évek', text: 'Franciaországban (Pierre és Ernest **Michaux** műhelyében és mások által) megjelenik a **velocipéd**: hajtókarok és pedálok az első keréken. Kemény, vasabroncsos kerekei miatt angolul „csontrázónak” is hívták.' },
      { year: '1870-es évek', text: 'Az **óriáskerekű kerékpár** (penny-farthing, „magas kerék”) korszaka: mivel a pedál közvetlenül az első kereket hajtotta, nagyobb kerékkel gyorsabban lehetett haladni – de nagyon könnyű volt előrebukni.' },
      { year: '1885', text: '**John Kemp Starley** angol mérnök megépíti a **Rover** „biztonsági kerékpárt”: két közel azonos méretű, küllős kerék és **láncos hátsókerék-hajtás**. Ez a mai kerékpár őse.' },
      { year: '1888', text: '**John Boyd Dunlop** skót állatorvos levegővel töltött gumit készít fia triciklijére. A **pneumatikus gumi** néhány év alatt szinte minden új kerékpáron megjelenik.' },
      { year: '1890-es évek', text: 'Kerékpár-láz Európában és Amerikában: megjelenik a **szabadonfutó** és a **gyémántváz**. A kerékpár sok embernek – köztük a nőknek – addig sosem tapasztalt szabadságot ad.' },
      { year: '1949', text: 'A **Campagnolo** bemutatja a Gran Sport paralelogrammás hátsó váltót; ennek elve a mai napig minden hátsó váltóban megtalálható.' },
      { year: '1984', text: 'A **Shimano** bevezeti az **indexelt** (kattanós) váltást (SIS): a váltókar minden kattanása pontosan egy fogaskeréknyi lépést tesz meg.' },
      { year: '2000-es évek', text: 'A **szénszálas** vázak elterjednek a versenysportban, a hegyi kerékpárokon általánossá válik a **tárcsafék**; a 2010-es évektől egyre több országúti kerékpár is tárcsafékkel készül.' },
      { year: '2010-es évek', text: 'Rohamosan terjednek az **elektromos rásegítésű kerékpárok** (pedelec): a motor csak akkor segít, ha tekersz, az EU-ban legfeljebb 25 km/h-ig.' }
    ],
    quiz: [
      { q: 'Elöl 50 fogas lánctányér, hátul 25 fogas lánckerék van. Hányszor fordul a hátsó kerék, amíg a hajtókar egyszer körbefordul?', options: ['Kétszer', 'Egyszer', 'Fél fordulatot tesz', 'Ötször'], answer: 0, explain: 'Az áttétel a fogszámok aránya: 50 : 25 = 2, tehát egy tekerés alatt a hátsó kerék kétszer fordul körbe.' },
      { q: 'Hogyan viselik a lovas súlyát a küllők egy hagyományos drótküllős kerékben?', options: ['A felső küllők húzással tartják az agyat, mert mind elő vannak feszítve', 'Az alsó küllők nyomással támasztják alá az agyat, mint egy-egy kis oszlop', 'A küllők nem viselnek terhet, a súlyt csak a felni hordozza', 'Csak a vízszintes küllők tartják, a többi csak merevít'], answer: 0, explain: 'A vékony küllők nyomásra kihajlanának; az előfeszítés miatt a terhelés alatt az alsó küllők csak kicsit lazulnak, az agy lényegében a felső küllőkön „lóg”.' },
      { q: 'Mit csinál a hátsó agyban lévő szabadonfutó?', options: ['Ha nem tekersz, a kerék tovább forog, a pedál pedig állhat', 'Rugózza a hátsó kereket az úthibákon', 'Automatikusan kiválasztja a megfelelő áttételt a lánckerekeken', 'Felfújja a gumit menet közben, ha leereszt'], answer: 0, explain: 'A szabadonfutó egyirányú tengelykapcsoló: előre viszi a kereket, de gurulás közben a kerék „lekattog” a hajtásról.' },
      { q: 'Miért háromszögekből áll a klasszikus kerékpárváz?', options: ['Mert a háromszög merev: oldalai rögzítik a szögeit, így terhelve sem torzul', 'Mert így olcsóbb a festés, és kevesebb festék kell', 'Mert a háromszög rugalmas: hajlik a terhelés alatt, ezért kényelmesebb rajta ülni', 'Mert így kevesebb hegesztés kell, mint egy egyenes rúdnál'], answer: 0, explain: 'Egy négyszög a sarkainál elmozdulhat (paralelogrammává torzul), a háromszög nem; ezért könnyű és merev a gyémántváz.' },
      { q: 'A magyar KRESZ szerint melyik fékkiépítés kötelező egy közúton használt kerékpáron?', options: ['Két, egymástól független fék: elöl és hátul egy-egy', 'Elég egyetlen fék bármelyik keréken, ha elég erősen fog', 'Csak kontrafék a hátsó keréken, kézifék nem kell', 'Tárcsafék mindkét keréken, peremfék nem elég'], answer: 0, explain: 'A KRESZ két, egymástól függetlenül működtethető, száraz és nedves időben is hatásos féket ír elő, amelyek közül az egyik az első, a másik a hátsó kerékre hat. Hogy perem- vagy tárcsafék, az mindegy.' }
    ]
  });
})();
