/* Modell: a háziméh (dolgozó) oldalnézetben, nagyítva: fej összetett szemekkel és pontszemekkel, csápok, rágó és
 * szívókáj, tor, két pár szárny, lábak pollenkosárral, potroh, fullánk. Balra lent egy lép-részlet (méz, fiasítás,
 * virágpor, anyabölcső), középen lent egy keretes kaptár metszete. Jobbra: a család tagjai és a beporzás.
 * Vázlatos, nem méretarányos rajz. */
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
  /* láb: ízelt, szőrös szakaszok */
  function leg(pts, w) {
    var d = 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L');
    var s = '<path d="' + d + '" fill="none" stroke="#2a1a0a" stroke-width="' + (w + 2) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#6b4416" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
    for (var i = 0; i < pts.length - 1; i++) {
      var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      s += '<path d="M' + f(mx) + ' ' + f(my) + ' l-4 2 M' + f(mx + 3) + ' ' + f(my + 3) + ' l-4 2" stroke="#c9a050" stroke-width=".8"' + NS + '/>';
    }
    return s;
  }
  /* kis méh-sziluett a betétrajzokhoz (jobbra néz): fej, tor, potroh */
  function miniBee(x, y, abdLen, eyeR, s) {
    s = s || 1;
    var out = '<ellipse cx="' + f(x - 10 * s) + '" cy="' + f(y - 9 * s) + '" rx="' + f(11 * s) + '" ry="' + f(5 * s) + '" fill="rgba(220,235,250,.75)" stroke="#7f8db0" stroke-width=".8" transform="rotate(-18 ' + f(x - 10 * s) + ' ' + f(y - 9 * s) + ')"/>' +
      '<ellipse cx="' + f(x - abdLen / 2 * s - 6 * s) + '" cy="' + f(y + 2 * s) + '" rx="' + f(abdLen / 2 * s) + '" ry="' + f(7.5 * s) + '" fill="url(#mh-abd)" stroke="#3a2208" stroke-width="1"/>';
    for (var i = 1; i < 4; i++) out += '<path d="M' + f(x - 6 * s - i * abdLen / 4 * s) + ' ' + f(y - 5 * s) + ' l0 ' + f(14 * s) + '" stroke="#2a1a0a" stroke-width="' + f(2.6 * s) + '" opacity=".8"' + NS + '/>';
    out += '<circle cx="' + x + '" cy="' + y + '" r="' + f(8 * s) + '" fill="#8a5a1c" stroke="#3a2208" stroke-width="1"/>' +
      '<circle cx="' + f(x + 10 * s) + '" cy="' + f(y + 1 * s) + '" r="' + f(6 * s) + '" fill="#6b4416" stroke="#3a2208" stroke-width="1"/>' +
      '<circle cx="' + f(x + 11 * s) + '" cy="' + f(y) + '" r="' + f(eyeR * s) + '" fill="#2a1a0a"' + NS + '/>' +
      '<path d="M' + f(x + 13 * s) + ' ' + f(y - 4 * s) + ' l' + f(5 * s) + ' ' + f(-6 * s) + ' l' + f(4 * s) + ' ' + f(-1 * s) + '" fill="none" stroke="#2a1a0a" stroke-width="1"' + NS + '/>';
    return out;
  }
  function flower(cx, cy) {
    var s = '';
    for (var i = 0; i < 5; i++) {
      var a = i / 5 * 2 * Math.PI - Math.PI / 2;
      s += '<ellipse cx="' + f(cx + 16 * Math.cos(a)) + '" cy="' + f(cy + 16 * Math.sin(a)) + '" rx="13" ry="10" transform="rotate(' + f(a * 180 / Math.PI) + ' ' + f(cx + 16 * Math.cos(a)) + ' ' + f(cy + 16 * Math.sin(a)) + ')" fill="url(#mh-petal)" stroke="#c86a8a" stroke-width=".8"/>';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="8" fill="#9ac44a" stroke="#4f7a2a" stroke-width=".8"/>';
    for (var k = 0; k < 8; k++) { var b = k / 8 * 2 * Math.PI; s += '<path d="M' + cx + ' ' + cy + ' L' + f(cx + 11 * Math.cos(b)) + ' ' + f(cy + 11 * Math.sin(b)) + '" stroke="#e0b52d" stroke-width="1"/><circle cx="' + f(cx + 11 * Math.cos(b)) + '" cy="' + f(cy + 11 * Math.sin(b)) + '" r="1.8" fill="#f2c94c"/>'; }
    return s + '<circle cx="' + cx + '" cy="' + cy + '" r="2.6" fill="#4f7a2a"/>' + '<path d="M' + cx + ' ' + (cy + 24) + ' L' + cx + ' ' + (cy + 70) + '" stroke="#4f7a2a" stroke-width="3"/>';
  }

  var defs = '<defs>' +
    '<linearGradient id="mh-abd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c35a"/><stop offset=".55" stop-color="#d9921a"/><stop offset="1" stop-color="#8a5210"/></linearGradient>' +
    '<radialGradient id="mh-fur" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#d9a866"/><stop offset=".7" stop-color="#8a5a1c"/><stop offset="1" stop-color="#5a3608"/></radialGradient>' +
    '<radialGradient id="mh-eye" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#6b6b74"/><stop offset=".6" stop-color="#2a2a30"/><stop offset="1" stop-color="#111"/></radialGradient>' +
    '<linearGradient id="mh-wing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef6ff" stop-opacity=".85"/><stop offset="1" stop-color="#b8d4ec" stop-opacity=".55"/></linearGradient>' +
    '<radialGradient id="mh-honey" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffd66b"/><stop offset="1" stop-color="#d98a0a"/></radialGradient>' +
    '<radialGradient id="mh-petal" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#f6c2d4"/></radialGradient>' +
    '<linearGradient id="mh-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2d8a8"/><stop offset="1" stop-color="#c49a5a"/></linearGradient>' +
    '<clipPath id="mh-abdclip"><ellipse cx="130" cy="196" rx="86" ry="52" transform="rotate(-12 130 196)"/></clipPath>' +
    '<clipPath id="mh-comb"><rect x="22" y="342" width="274" height="196" rx="4"/></clipPath>' +
    '</defs>';

  /* ---------- Háttér: cím, keretek ---------- */
  var backdrop = defs +
    txt(14, 24, 'A háziméh és a kaptár', 'lbl', ' font-size="16"') +
    txt(14, 42, 'dolgozó méh oldalnézetben, nagyítva; lent: lép és kaptár', 'lbl-muted') +
    '<path d="M14 324 L590 324" stroke="#7f8db0" stroke-width="1" stroke-dasharray="3 4" opacity=".6"' + NS + '/>' +
    txt(590, 316, 'egy dolgozó kb. 12–15 mm hosszú', 'lbl-muted', ' font-size="10" text-anchor="end"') +
    '<g' + NS + '><rect x="600" y="16" width="250" height="256" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"/>' +
    txt(610, 36, 'Egy méhcsalád tagjai', 'lbl', ' font-size="12"') +
    '<rect x="600" y="284" width="250" height="264" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"/>' +
    txt(610, 304, 'Beporzás', 'lbl', ' font-size="12"') + '</g>';

  /* ---------- 1. Potroh (csíkos, viaszmirigyek) ---------- */
  var potroh = '<ellipse cx="130" cy="196" rx="86" ry="52" transform="rotate(-12 130 196)" fill="url(#mh-abd)" stroke="#3a2208" stroke-width="1.4"/>' +
    '<g clip-path="url(#mh-abdclip)">';
  [[64, 12], [98, 14], [134, 14], [170, 12]].forEach(function (b) {
    potroh += '<path d="M' + b[0] + ' 120 C' + (b[0] + 10) + ' 170 ' + (b[0] + 10) + ' 220 ' + (b[0] - 4) + ' 270" fill="none" stroke="#2a1a0a" stroke-width="' + b[1] + '" opacity=".85"/>';
  });
  potroh += '<ellipse cx="120" cy="170" rx="60" ry="14" transform="rotate(-12 120 170)" fill="rgba(255,255,255,.28)"/>' +
    // viaszlemezkék a hasi oldalon
    '<path d="M110 236 l12 -2 M140 230 l12 -2 M170 222 l10 -2" stroke="#fff6d6" stroke-width="3" stroke-linecap="round"/></g>';

  /* ---------- 2. Fullánk ---------- */
  var fullank = '<path d="M50 210 L22 224 L50 218 Z" fill="#2a1a0a" stroke="#111" stroke-width=".8"/>' +
    '<path d="M30 220 l3 -3 M36 217 l3 -3 M42 214 l3 -3" stroke="#d9a866" stroke-width=".8"' + NS + '/>';

  /* ---------- 3. Tor (szőrös, itt erednek a szárnyak és a lábak) ---------- */
  var tor = '<ellipse cx="262" cy="168" rx="52" ry="48" fill="url(#mh-fur)" stroke="#3a2208" stroke-width="1.4"/>';
  for (var hi = 0; hi < 26; hi++) {
    var ha = hi / 26 * 2 * Math.PI;
    tor += '<path d="M' + f(262 + 46 * Math.cos(ha)) + ' ' + f(168 + 42 * Math.sin(ha)) + ' l' + f(7 * Math.cos(ha)) + ' ' + f(7 * Math.sin(ha)) + '" stroke="#c9a050" stroke-width="1.2" stroke-linecap="round"' + NS + '/>';
  }
  tor += '<path d="M232 144 C248 132 272 132 288 142" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="4" stroke-linecap="round"' + NS + '/>' +
    // nyél (a tor és a potroh közti vékony derék)
    '<ellipse cx="212" cy="180" rx="8" ry="10" fill="#5a3608" stroke="#3a2208" stroke-width="1"/>';

  /* ---------- 4. Szárnyak (két pár) ---------- */
  var szarny = '<path d="M244 132 C204 84 124 58 64 70 C42 76 46 96 70 104 C130 118 200 130 244 142 Z" fill="url(#mh-wing)" stroke="#5a7a9a" stroke-width="1.2"/>' +
    '<path d="M238 136 C180 104 120 86 72 86 M230 134 C186 116 150 110 110 108 M180 112 L166 92 M140 104 L124 80 M110 96 L98 78" fill="none" stroke="#7a94ae" stroke-width="1"' + NS + '/>' +
    '<path d="M236 146 C196 128 144 120 104 128 C88 132 92 146 108 150 C150 156 200 154 236 152 Z" fill="url(#mh-wing)" stroke="#5a7a9a" stroke-width="1.1"/>' +
    '<path d="M230 148 C190 138 150 134 116 138" fill="none" stroke="#7a94ae" stroke-width=".9"' + NS + '/>';

  /* ---------- 5. Lábak és pollenkosár ---------- */
  var labak = leg([[292, 206], [316, 238], [332, 278], [344, 294]], 4) +
    leg([[262, 214], [264, 252], [248, 288], [240, 302]], 4) +
    leg([[234, 206], [200, 236], [178, 276], [158, 300]], 5) +
    '<ellipse cx="190" cy="256" rx="13" ry="9" transform="rotate(-58 190 256)" fill="#f2a81d" stroke="#8a5a10" stroke-width="1"/>' +
    '<ellipse cx="186" cy="252" rx="5" ry="3" transform="rotate(-58 186 252)" fill="#ffd66b"' + NS + '/>';

  /* ---------- 6. Fej ---------- */
  var fej = '<ellipse cx="344" cy="178" rx="34" ry="40" transform="rotate(15 344 178)" fill="url(#mh-fur)" stroke="#3a2208" stroke-width="1.4"/>' +
    '<path d="M322 150 C330 140 344 138 352 142" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="3"' + NS + '/>';

  /* ---------- 7. Összetett szem és pontszemek ---------- */
  var szem = '<ellipse cx="352" cy="166" rx="14" ry="26" transform="rotate(15 352 166)" fill="url(#mh-eye)" stroke="#111" stroke-width="1"/>';
  for (var ei = 0; ei < 5; ei++) szem += '<path d="M' + (342 + ei * 4) + ' ' + (146 + ei * 2) + ' l6 30" stroke="rgba(255,255,255,.12)" stroke-width="1"' + NS + '/>';
  szem += '<ellipse cx="348" cy="152" rx="4" ry="7" transform="rotate(15 348 152)" fill="rgba(255,255,255,.35)"' + NS + '/>' +
    '<circle cx="328" cy="140" r="3" fill="#2a2a30" stroke="#111" stroke-width=".6"/><circle cx="336" cy="135" r="3" fill="#2a2a30" stroke="#111" stroke-width=".6"/><circle cx="344" cy="134" r="3" fill="#2a2a30" stroke="#111" stroke-width=".6"/>';

  /* ---------- 8. Csápok ---------- */
  var csap = '<path d="M366 150 L380 114 C392 100 410 90 432 82" fill="none" stroke="#2a1a0a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M370 156 L392 124 C404 112 420 106 440 102" fill="none" stroke="#3a2208" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>';
  for (var ci = 0; ci < 6; ci++) csap += '<circle cx="' + (388 + ci * 8) + '" cy="' + (104 - ci * 3.6) + '" r="1.2" fill="#c9a050"' + NS + '/>';

  /* ---------- 9. Szájszervek: rágó és szívókáj ---------- */
  var szajszerv = '<path d="M362 208 C372 206 378 212 374 218 C368 220 362 216 362 208 Z" fill="#5a3608" stroke="#2a1a0a" stroke-width="1"/>' +
    '<path d="M360 214 C364 232 370 248 380 266" fill="none" stroke="#2a1a0a" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M360 214 C364 232 370 248 380 266" fill="none" stroke="#c98a3a" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M366 218 C372 232 378 242 384 254" fill="none" stroke="#3a2208" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>';

  /* ---------- 10. Lép (sejtek: méz, fiasítás, virágpor, anyabölcső) ---------- */
  var R = 12, HW = R * Math.sqrt(3);
  function hex(cx, cy) {
    var d = '';
    for (var k = 0; k < 6; k++) { var a = Math.PI / 6 + k * Math.PI / 3; d += (k ? ' L' : 'M') + f(cx + R * Math.cos(a)) + ' ' + f(cy + R * Math.sin(a)); }
    return d + ' Z';
  }
  var POLLEN = ['#f2a81d', '#e0533d', '#9ac44a', '#f2c94c', '#c96a12'];
  var lep = '<rect x="18" y="338" width="282" height="204" rx="6" fill="url(#mh-wood)" stroke="#8a6234" stroke-width="2"/>' +
    '<g clip-path="url(#mh-comb)"><rect x="22" y="342" width="274" height="196" fill="#e8c46a"/>';
  for (var row = 0; row < 12; row++) {
    for (var col = 0; col < 14; col++) {
      var cx = 26 + col * HW + (row % 2 ? HW / 2 : 0), cy = 348 + row * 1.5 * R;
      var fill = '#f6dd9a', extra = '';
      if (col < 4) {                                     // méz (egy része befedve)
        fill = (row + col) % 3 === 0 ? '#f8efd2' : 'url(#mh-honey)';
      } else if (col < 10) {                             // fiasítás: pete, lárva, fedett báb
        var k = (row * 7 + col * 3) % 5;
        if (row > 6 || k === 0) { fill = '#d9b27a'; extra = '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + (R - 5) + '" fill="#c99a5a" opacity=".6"/>'; }
        else if (k < 3) extra = '<path d="M' + f(cx - 5) + ' ' + f(cy + 1) + ' C' + f(cx - 5) + ' ' + f(cy - 6) + ' ' + f(cx + 5) + ' ' + f(cy - 6) + ' ' + f(cx + 5) + ' ' + f(cy + 1) + '" fill="none" stroke="#fffaf0" stroke-width="3.4" stroke-linecap="round"/>';
        else extra = '<path d="M' + f(cx) + ' ' + f(cy - 3) + ' L' + f(cx) + ' ' + f(cy + 3) + '" stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round"/>';
      } else {                                           // virágpor
        fill = POLLEN[(row + col * 2) % POLLEN.length];
      }
      lep += '<path d="' + hex(cx, cy) + '" fill="' + fill + '" stroke="#b8862a" stroke-width="1.4"/>' + extra;
    }
  }
  lep += '</g>' +
    // anyabölcső a lép szélén
    '<path d="M170 516 C160 518 158 536 164 546 C168 552 176 552 180 546 C186 536 182 518 170 516 Z" fill="#d9b27a" stroke="#8a6234" stroke-width="1.2"/>' +
    '<path d="M164 528 l12 0 M163 536 l14 0" stroke="#b8862a" stroke-width="1"' + NS + '/>';

  /* ---------- 11. Kaptár (keretes, metszet) ---------- */
  var kaptar = '<path d="M326 334 L586 334 L580 356 L332 356 Z" fill="#8a939d" stroke="#3a3f46" stroke-width="1.4"/>' +
    '<path d="M332 338 L580 338" stroke="rgba(255,255,255,.6)" stroke-width="2"' + NS + '/>' +
    '<rect x="340" y="358" width="232" height="62" fill="url(#mh-wood)" stroke="#8a6234" stroke-width="1.4"/>' +
    '<rect x="340" y="424" width="232" height="92" fill="url(#mh-wood)" stroke="#8a6234" stroke-width="1.4"/>';
  for (var fi = 0; fi < 8; fi++) {
    var fx = 352 + fi * 28;
    kaptar += '<rect x="' + fx + '" y="364" width="16" height="52" fill="url(#mh-honey)" stroke="#8a6234" stroke-width="1"/>' +
      '<rect x="' + (fx - 2) + '" y="362" width="20" height="3" fill="#a8743a"/>' +
      '<rect x="' + fx + '" y="430" width="16" height="82" fill="#e8c46a" stroke="#8a6234" stroke-width="1"/>' +
      '<rect x="' + (fx + 3) + '" y="446" width="10" height="46" rx="4" fill="#c99a5a" opacity=".85"/>' +
      '<rect x="' + (fx - 2) + '" y="428" width="20" height="3" fill="#a8743a"/>';
  }
  kaptar += '<path d="M340 422 L572 422" stroke="#3a3f46" stroke-width="2" stroke-dasharray="3 2"/>' +
    '<rect x="334" y="516" width="244" height="12" fill="#a8743a" stroke="#5a3d1c" stroke-width="1"/>' +
    '<rect x="548" y="516" width="24" height="5" fill="#2a1a0a"/>' +
    '<path d="M572 528 L596 536 L572 536 Z" fill="#a8743a" stroke="#5a3d1c" stroke-width="1"/>' +
    '<path d="M346 528 L346 548 M566 528 L566 548" stroke="#5a3d1c" stroke-width="5"/>' +
    miniBee(588, 506, 12, 2, 0.7);

  /* ---------- 12. A család tagjai (betétrajz) ---------- */
  var kasztok = miniBee(652, 100, 38, 2.4, 1.15) + miniBee(738, 104, 22, 2.8, 1.15) + miniBee(822, 102, 24, 5.6, 1.3) +
    txt(640, 150, 'királynő', 'lbl', ' font-size="10.5" text-anchor="middle"') +
    txt(728, 150, 'dolgozó', 'lbl', ' font-size="10.5" text-anchor="middle"') +
    txt(810, 150, 'here (hím)', 'lbl', ' font-size="10.5" text-anchor="middle"') +
    txt(640, 166, '1 db', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(728, 166, '20–60 ezer', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(810, 166, 'néhány száz', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(640, 182, '16 nap', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(728, 182, '21 nap', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(810, 182, '24 nap', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(610, 204, 'felül: létszám nyáron · alul: fejlődés petétől', 'lbl-muted', ' font-size="9"') +
    txt(610, 228, 'A királynő akár napi 1500–2000 petét rak.', 'lbl-muted', ' font-size="9.5"') +
    txt(610, 244, 'A lárvák közül az lesz királynő, amelyet végig', 'lbl-muted', ' font-size="9.5"') +
    txt(610, 258, 'méhpempővel etetnek.', 'lbl-muted', ' font-size="9.5"');

  /* ---------- 13. Beporzás (betétrajz) ---------- */
  var beporzas = flower(656, 390) + flower(800, 404) +
    '<path d="M672 374 C700 330 752 330 782 384" fill="none" stroke="#c96a12" stroke-width="1.6" stroke-dasharray="4 3"/>' +
    arrow(774, 370, 782, 384, '#c96a12', 1.6) + miniBee(730, 346, 20, 2.6, 0.9) +
    '<circle cx="716" cy="354" r="2" fill="#f2c94c"/><circle cx="722" cy="358" r="2" fill="#f2c94c"/><circle cx="790" cy="396" r="2" fill="#f2c94c"/>' +
    txt(610, 488, '1. nektárt gyűjt, a virágpor rátapad', 'lbl-muted', ' font-size="10"') +
    txt(610, 504, '2. a következő virág bibéjére viszi', 'lbl-muted', ' font-size="10"') +
    txt(610, 520, '3. megtermékenyítés → mag és termés', 'lbl-muted', ' font-size="10"') +
    txt(610, 540, 'pl. alma, cseresznye, napraforgó, repce', 'lbl', ' font-size="10"');

  /* ---------- Feliratok ---------- */
  var overlay =
    otx(14, 66, 'két pár szárny', 'start') + lead(100, 70, 120, 84) +
    otx(444, 76, 'csápok', 'start') + lead(442, 80, 430, 84) +
    otx(444, 120, 'pontszemek', 'start') + lead(442, 116, 346, 132) +
    otx(444, 160, 'összetett szem', 'start') + lead(442, 156, 362, 166) +
    otx(444, 208, 'rágó', 'start') + lead(442, 204, 376, 212) +
    otx(444, 262, 'szívókáj (nyelv)', 'start') + lead(442, 258, 382, 262) +
    otx(300, 112, 'tor', 'start') + lead(298, 116, 286, 132) +
    otx(372, 300, 'fej', 'start') + lead(370, 296, 340, 214) +
    otx(14, 286, 'potroh', 'start') + lead(56, 282, 96, 236) +
    otx(14, 250, 'fullánk', 'start') + lead(38, 240, 30, 222) +
    otx(120, 316, 'pollenkosár', 'middle') + lead(150, 306, 182, 266) +
    otx(52, 362, 'méz', 'middle', 10.5) + otx(160, 362, 'fiasítás', 'middle', 10.5) + otx(262, 362, 'virágpor', 'middle', 10.5) +
    otx(204, 554, 'anyabölcső', 'start', 10) +
    otx(456, 346, 'tető', 'middle', 10) + otx(456, 392, 'mézkamra', 'middle', 10.5) +
    otx(456, 426, 'anyarács', 'middle', 9.5) + otx(456, 472, 'fészekkamra (fiasítás)', 'middle', 10.5) +
    otx(540, 546, 'kijáró', 'end', 10) + lead(542, 542, 556, 520);

  STUDIE.addModel({
    id: 'meh',
    title: 'A háziméh és a kaptár',
    icon: '🐝',
    color: '#d9921a',
    category: 'Biológia',
    keywords: 'méh háziméh mézelő méh krajnai méh rovar ízeltlábú fej tor potroh szárny csáp összetett szem pontszem rágó szívókáj nyelv pollenkosár virágpor nektár méz mézgyomor fullánk méreg viasz viaszmirigy lép sejt hatszög fiasítás pete lárva báb anyabölcső királynő anya dolgozó here méhpempő kaptár keret mézkamra fészekkamra anyarács kijáró méhész rajzás táncnyelv rezgőtánc beporzás virág bibe porzó varroa atka honey bee beehive honeycomb queen worker drone pollination waggle dance Langstroth Karl von Frisch',
    summary: 'A háziméh társas rovar: egy család egy királynőből, nyáron több tízezer dolgozóból és néhány száz heréből áll. A dolgozók nektárt és virágport gyűjtenek, viaszból hatszögletű sejteket építenek, nevelik a fiasítást, és mézzé alakítják a nektárt. Közben virágról virágra hordják a virágport, így beporozzák a növényeket – sok gyümölcs és mag nélkülük alig teremne.',
    scale: 'egy dolgozó kb. 12–15 mm hosszú és kb. 0,1 g; a királynő hosszabb, kb. 18–20 mm; egy lépsejt kb. 5 mm széles',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A méh **rovar**: teste **fejre**, **torra** és **potrohra** tagolódik, hat lába és két pár szárnya van. Egyedül nem élhet: a **méhcsalád** egyetlen nagy „szuperorganizmusként” működik. A **királynő** (anya) petéket rak, a **herék** a fiatal királynők párosodását szolgálják, minden más munkát a **dolgozók** végeznek – életkoruk szerint: sejttakarítás, a lárvák etetése, viaszépítés, őrködés, végül a gyűjtés.\n\nA gyűjtő méh **szívókájával** nektárt szív, a **virágport** a hátsó lábán lévő **pollenkosárban** hordja haza. A nektárból a kaptárban, a víz elpárologtatásával és enzimekkel **méz** lesz, amelyet a **lép** hatszögletű sejtjeiben tárolnak. Miközben virágról virágra jár, a méh virágport visz egyik virágról a másikra: ez a **beporzás**, amely nélkül sok növény nem hozna termést.\n\n⚠ A méh csak védekezésből szúr. Ha valaki **allergiás** a méhcsípésre (erősen dagad, nehezen kap levegőt, rosszul lesz), azonnal hívjatok segítséget: **112**!',
    parts: [
      {
        id: 'fej', z: 3, name: 'Fej', svg: fej, explode: [16, 0], badge: [326, 196], en: 'head', latin: 'caput',
        lesson: 'bio-alap/allatok',
        what: 'A fejen vannak az érzékszervek és a szájszervek: két **összetett szem**, három **pontszem**, két **csáp**, a **rágók** és a **szívókáj**. A fejben van az agy (dúcok), és a fiatal dolgozók fejében vannak azok a mirigyek is, amelyek a **méhpempőt** termelik a lárvák és a királynő számára.',
        madeOf: 'Kemény, **kitinből** álló külső váz (kültakaró), amelyet sűrű érzékszőrök borítanak; belül agydúcok, izmok és mirigyek.',
        how: 'A méh – mint minden rovar – a vázát kívül hordja. Nem nő folyamatosan: a lárva vedlik, a báb-állapotban alakul ki a kifejlett méh végleges teste, amely utána már nem nő.',
        fact: 'A méh agya kisebb egy kölesszemnél, mégis meg tud jegyezni színeket, illatokat, útvonalakat – és kísérletekben még egyszerű számolási feladatokat is megold.'
      },
      {
        id: 'szem', z: 4, name: 'Összetett szem és pontszemek', svg: szem, explode: [16, -6], badge: [404, 140], en: 'compound eyes and ocelli', link: 'szem',
        what: 'A két nagy **összetett szem** több ezer apró, hatszögletű egységszemből (ommatídiumból) áll; mindegyik a kép egy kis darabját látja, és ezekből áll össze a mozaikszerű kép. A méh látja az **ultraibolya** fényt – sok virágon UV-ben „leszállópálya” mutatja az utat a nektárhoz –, a **vöröset** viszont nem érzékeli. A fej tetején lévő három **pontszem** a fényerősséget érzékeli, és segít a tájékozódásban.',
        madeOf: 'Kitinlencsék, alattuk fényérzékelő sejtek; a szemfelületen apró szőrök is nőnek.',
        how: 'Az összetett szem a gyors mozgást nagyon jól érzékeli, és a méh a **polarizált égbolt** mintázatából akkor is tudja, merre van a Nap, ha felhő takarja.',
        fact: 'A herék összetett szeme sokkal nagyobb, mint a dolgozóké, és a fej tetején szinte összeér: így messziről észreveszik a röptében párosodó királynőt.'
      },
      {
        id: 'csap', z: 4, name: 'Csápok', svg: csap, explode: [16, -8], badge: [414, 100], en: 'antennae',
        what: 'A két **könyökben megtört csáp** a méh „orra és keze”: rajtuk ezernyi apró **érzékelő** van, amelyek **szagokat**, ízeket, tapintást, páratartalmat és hőmérsékletet érzékelnek. A sötét kaptárban a méhek főleg szagokkal és tapintással „beszélgetnek”, és a csápjukkal érzik a táncoló társ mozgását is.',
        madeOf: 'Ízekből álló kitincső; az első íz hosszú, utána könyökszerű ízület és egy sok ízből álló ostor következik.',
        how: 'Minden méhcsaládnak saját illata van; az őrök a kijárónál a csápjukkal ellenőrzik, hogy a beérkező méh közülük való-e.',
        fact: 'A királynő illatanyaga (feromonja) tartja össze a családot: ha elvész, a dolgozók órák alatt „észreveszik”, és új királynőt kezdenek nevelni.'
      },
      {
        id: 'szajszerv', z: 4, name: 'Rágó és szívókáj', svg: szajszerv, explode: [16, 12], badge: [404, 234], en: 'mandibles and proboscis (tongue)',
        what: 'A méh **nyaló-szívó** szájszervvel él. A hosszú, szőrös **szívókáj** (nyelv) belenyúl a virág kelyhébe, és felszívja a **nektárt**; nyugalomban a fej alá hajtja. A két **rágó** nem rágja a táplálékot, hanem szerszám: ezekkel formálja a **viaszt**, rágja szét a virágport, és tisztítja a sejteket.',
        madeOf: 'Kitinből álló, ízelt szájszervek; a szívókáj vége kanál alakú, szőrös „nyelvecske”.',
        how: 'A felszívott nektár a **mézgyomorba** kerül, ahol enzimek kezdik átalakítani. Hazaérve a gyűjtő továbbadja egy fiatal méhnek, amely sejtbe rakja; a víz elpárolog, és sűrű, tartós **méz** lesz belőle.',
        fact: 'Egyetlen gyűjtőúton egy méh a saját testtömegének jelentős részét kitevő nektárt is hazavihet a mézgyomrában.'
      },
      {
        id: 'tor', z: 2, name: 'Tor', svg: tor, explode: [0, -8], badge: [262, 190], en: 'thorax', latin: 'thorax',
        what: 'A tor a test **mozgatóközpontja**: itt ered a **két pár szárny** és a **három pár láb**, és itt vannak a hatalmas **repülőizmok**. A tort sűrű szőr borítja, amelyhez virágporszemek tapadnak. A tor és a potroh között egy vékony **nyél** („darázsderék”) van, amitől a potroh mozgékony.',
        madeOf: 'Három szelvényből összenőtt kitinváz, belül erős izmok, légcsövek és idegdúcok.',
        how: 'A méh a repülőizmait remegtetve **hőt termel** anélkül, hogy a szárnyát mozgatná: így melegíti fel magát hideg reggeleken, és így fűtik a dolgozók télen a méhfürtöt.',
        uni: 'A repülőizmok aszinkron (fibrilláris) izmok: egyetlen idegimpulzusra többszöri összehúzódással válaszolnak, a tor kitinvázának rugalmas rezonanciáját kihasználva – így érhető el a kb. 230 Hz-es szárnycsapás. A „didergő” hőtermelés (shivering thermogenesis) során a két izomcsoport egyszerre feszül, a szárny mozdulatlan marad, a kémiai energia hővé alakul.',
        fact: 'A fiasítást a dolgozók egész évben kb. 34–35 °C-on tartják – télen fűtéssel, nyáron vízpárologtatással és szárnyukkal szellőztetve.'
      },
      {
        id: 'szarny', z: 1, name: 'Két pár szárny', svg: szarny, explode: [-6, -6], badge: [170, 104], en: 'forewings and hindwings', link: 'madar',
        what: 'A méhnek **két pár** hártyás szárnya van: az első pár nagyobb, a hátsó kisebb. Repüléskor a hátsó szárny elején lévő apró **horgocskák** beakadnak az első szárny szélébe, így a két szárny egyetlen felületként mozog. A méh szárnya másodpercenként kb. **230-szor** csap – ettől a jellegzetes **zümmögés**.',
        madeOf: 'Vékony kitinhártya, amelyet merevítő **erek** feszítenek ki; a szárnyerezet mintázata alapján a méhfajták is megkülönböztethetők.',
        how: 'A szárnyak kopnak: az idős gyűjtőméhek szárnya rojtossá válik. Ez is szabja meg, hogy nyáron egy dolgozó csak kb. 5–6 hétig él.',
        fact: 'Sokáig tartotta magát a tévhit, hogy „a fizika szerint a méh nem tudna repülni” – a valóságban a gyors, rövid ívű szárnycsapások örvényei adják a szükséges felhajtóerőt.'
      },
      {
        id: 'labak', z: 3, name: 'Lábak és pollenkosár', svg: labak, explode: [-6, 26], badge: [218, 286], en: 'legs and pollen basket (corbicula)',
        what: 'A méhnek három pár **ízelt lába** van, és mindegyik pár „szerszámkészlet”. Az első lábon egy kis bemélyedés a **csáptisztító**. A **hátsó lábak** szárán egy szőrökkel körülvett, homorú rész a **pollenkosár**: a méh ide kaparja és tömöríti a testére tapadt virágport, és így viszi haza a jellegzetes **„pollennadrágot”**.',
        madeOf: 'Kitinből álló ízek, rajtuk merev szőrsorok (kefék és fésűk), a lábfej végén karmok és tapadókorong.',
        how: 'Gyűjtés közben a méh lábaival átfésüli a szőrét, a virágport kevés nektárral nedvesíti meg, hogy összeálljon. Otthon a virágporcsomót egy sejtbe rúgja le, a fiatal méhek pedig betömörítik.',
        fact: 'A virágpor színe elárulja, honnan jön a méh: a napraforgó virágpora sárga, a pipacsé sötét, szinte fekete.'
      },
      {
        id: 'potroh', z: 1, name: 'Potroh', svg: potroh, explode: [-14, 4], badge: [108, 168], en: 'abdomen', latin: 'abdomen',
        what: 'A csíkos **potrohban** van a **mézgyomor**, a bél, a szív (egy hosszú csőszív), a légcsövek nagy része és a fullánk mirigyei. A dolgozó potrohának hasi oldalán négy pár **viaszmirigy** van: ezek vékony **viaszlemezkéket** választanak ki, amelyekből a méhek a lépet építik.',
        madeOf: 'Egymásra csúszó kitingyűrűk (szelvények), amelyek között rugalmas hártya van; a csíkokat a gyűrűk szőrözöttsége és színe adja.',
        how: 'A méh a potroh pumpáló mozgásával szellőzteti a **légcsőrendszerét**: a rovarok nem tüdővel lélegeznek, hanem a testük oldalán lévő nyílásokból kiinduló, elágazó légcsövekkel.',
        fact: 'A méhek kb. 1 kg viasz előállításához sok kilogramm mézet használnak fel – ezért a méhész a kipörgetett lépet sokszor visszaadja nekik.'
      },
      {
        id: 'fullank', z: 2, name: 'Fullánk', svg: fullank, explode: [-10, 4], badge: [30, 192], en: 'sting',
        what: 'A fullánk egy átalakult **tojócső**, ezért csak a nőstényeknek, vagyis a **dolgozóknak** és a **királynőnek** van; a **heréknek nincs**. A dolgozó fullánkja **horgas**: ha emlőst – például embert – szúr meg, a fullánk beakad a rugalmas bőrbe, és a méregmiriggyel együtt kiszakad. A méh ezt nem éli túl. A királynő fullánkja sima, ezt csak más királynők ellen használja.',
        madeOf: 'Kitintű a szúrócsatornával, horgos lándzsákkal, hozzá kapcsolódó méregzacskó és riasztó illatanyagot termelő mirigy.',
        how: 'Ha megszúr egy méh, a fullánkot minél gyorsabban, oldalról kaparva távolítsd el, mert a méregzacskó még pumpálja a mérget. A kiszabaduló riasztó illat a többi méhet is támadásra ösztönözheti, ezért érdemes nyugodtan távolabb menni.',
        fact: '⚠ A legtöbb ember számára egy méhcsípés csak fájdalmas, de allergiásoknak életveszélyes lehet – nekik orvos által felírt adrenalin-injekciót kell maguknál tartaniuk.'
      },
      {
        id: 'lep', z: 2, name: 'Lép (viaszsejtek)', svg: lep, explode: [-4, 8], badge: [40, 520], en: 'honeycomb (wax cells)', link: 'sejt',
        lesson: 'bio-alap/okologia',
        what: 'A **lép** a méhek viaszból épített, **hatszögletű sejtjeiből** áll, mindkét oldalán. A sejtekben **mézet** és **virágport** tárolnak, és itt nevelik a **fiasítást**: a petékből lárvák kelnek, majd a viaszfedél alatt bebábozódnak. A királynőt egy különleges, nagy, lefelé lógó sejtben, az **anyabölcsőben** nevelik.',
        madeOf: '**Méhviasz**, amelyet a dolgozók potrohának mirigyei termelnek; a sejtfalak egészen vékonyak, mégis meglepően erősek.',
        how: 'A hatszög a legjobb forma: a sejtek **hézag nélkül** illeszkednek egymáshoz, és a legkevesebb viaszból adják a legnagyobb térfogatot. A mézzel teli sejteket a méhek viaszfedéllel zárják le, ha a méz eléggé besűrűsödött.',
        uni: 'Az ún. méhsejt-sejtés (honeycomb conjecture) azt állítja, hogy a síkot egyenlő területű részekre osztó alakzatok közül a szabályos hatszögrács kerülete a legkisebb; Thomas Hales 1999-ben bizonyította. A fedett méz víztartalma kb. 18% alatti: ilyen tömény cukoroldatban az ozmotikus vízelvonás és a glükóz-oxidáz enzim által termelt kevés hidrogén-peroxid gátolja a mikrobák szaporodását, ezért a méz nem romlik meg.',
        fact: 'A régészek ősi egyiptomi sírokban több ezer éves mézet is találtak – a jól lezárt méz gyakorlatilag nem romlik meg.'
      },
      {
        id: 'kaptar', z: 2, name: 'Kaptár', svg: kaptar, explode: [6, 6], badge: [328, 446], en: 'beehive (frame hive)',
        what: 'A **keretes kaptár** a méhész által készített „lakás”. A méhek a fakeretekbe építik a lépet, így a keretek egyenként kiemelhetők és átvizsgálhatók, a lép pedig nem sérül. Alul a **fészekkamrában** nevelik a fiasítást, fölötte a **mézkamrában** gyűjtik a mézet; közöttük az **anyarács** résein a dolgozók átférnek, a nagyobb királynő nem – így a mézes keretekben nincs fiasítás. A méhek a **kijárón** közlekednek.',
        madeOf: 'Fa vagy szigetelt műanyag kaptárfiókok, fa keretek viaszlappal (műlép), fém anyarács, bádoggal borított tető.',
        how: 'A keretek között pontosan akkora rés, ún. **méhrés** van, amelyet a méhek nem építenek be és nem ragasztanak össze – ezt az 1850-es évek elején Lorenzo Langstroth ismerte fel. A mézet a keretekből **pörgetéssel** (centrifugával) nyerik ki.',
        fact: 'Magyarországon a krajnai méhet tartják; a magyar akácméz hungarikum.'
      },
      {
        id: 'kasztok', z: 2, name: 'Királynő, dolgozó, here', svg: kasztok, explode: [0, 6], badge: [836, 70], en: 'castes: queen, worker, drone',
        terms: ['msc-molbio-farma/epigenetika'],
        what: 'A **királynő** a család egyetlen ivarérett nősténye: hosszú potrohú, akár napi **1500–2000 petét** rak, és több évig élhet. A **dolgozók** meddő nőstények; nyáron csak kb. 5–6 hétig élnek, a téli méhek több hónapig. A **herék** a hímek: nincs fullánkjuk, nem gyűjtenek, csak a fiatal királynőt termékenyítik meg; ősszel a dolgozók kiűzik őket. Ugyanabból a megtermékenyített petéből az lesz királynő, amelyet végig **méhpempővel** etetnek.',
        madeOf: 'Mindhárom ugyanabból a fajból való; a dolgozók és a királynő megtermékenyített petéből, a herék megtermékenyítetlen petéből fejlődnek.',
        how: 'Fejlődésük a petétől a kifejlett méhig: királynő kb. 16, dolgozó kb. 21, here kb. 24 nap. A fiatal királynő a kaptáron kívül, röptében párosodik több herével, és a kapott hímivarsejteket élete végéig tárolja.',
        uni: 'A méhek ivarmeghatározása haplodiploid: a herék haploidok (megtermékenyítetlen petéből), a nőstények diploidok. Emiatt a testvér dolgozók rokonsági foka (azonos apa esetén) 3/4 – ez Hamilton rokonszelekciós elméletében az önfeláldozó, meddő munkáskaszt evolúciójának egyik klasszikus magyarázata. A királynő és a dolgozó között nem a genetikai, hanem a táplálásban rejlő különbség dönt: a táplálék epigenetikai (pl. DNS-metilációs) mintázatváltozásokon át más fejlődési programot kapcsol be.',
        fact: 'Ha a királynő elpusztul, a dolgozók néhány napos lárvákat kezdenek méhpempővel etetni, és nagy anyabölcsőt építenek köréjük – így nevelnek új királynőt.'
      },
      {
        id: 'beporzas', z: 2, name: 'Beporzás', svg: beporzas, explode: [0, 6], badge: [836, 330], en: 'pollination', link: 'level',
        lesson: 'termeszet/allatok',
        what: 'Amikor a méh nektárt gyűjt, a szőrös testére **virágpor** tapad. A következő virágon ebből egy kevés a **bibére** kerül: ez a **beporzás**. Ezután a virágpor a magkezdeményhez juttatja a hímivarsejtet, megtörténik a **megtermékenyítés**, és kifejlődik a **mag** és a **termés**. A méhek „virághűek”: egy gyűjtőúton általában ugyanannak a növényfajnak a virágait látogatják – ezért olyan jó beporzók.',
        madeOf: 'A virágpor mikroszkopikus szemcséiből, amelyeket kemény fal véd; a nektár cukros nedv, a virágok ezzel „fizetnek” a beporzásért.',
        how: 'A gyümölcsösökbe a virágzás idejére sokszor méhcsaládokat szállítanak a méhészek, hogy jobb legyen a termés. A beporzást a vadméhek, poszméhek, legyek és lepkék is segítik.',
        uni: 'A világ fő élelmiszernövényeinek nagy része (az FAO szerint kb. 75%-a) legalább részben az állati beporzáson múlik; a beporzás a termés mennyiségét és minőségét (pl. a gyümölcs alakját, magszámát) is javítja. A méhek „táncnyelvvel” közlik a jó forrás helyét: a rezgőtánc egyenes szakaszának a függőlegessel bezárt szöge a Naphoz viszonyított irányt, időtartama a távolságot kódolja (Karl von Frisch).',
        fact: 'A méhcsaládokat ma sok veszély fenyegeti: a varroa atka, a vírusok, egyes növényvédő szerek és a virágos élőhelyek eltűnése. Ezért fontos a virágzó sövény, a vadvirágos rét – és a méhbarát kert.'
      }
    ],
    uni: {
      text: 'A méhcsalád **szuperorganizmus**: a munkamegosztás életkor szerint (temporális polietizmus) alakul – a fiatal dolgozók dajkák és építők, az idősebbek őrök és gyűjtők –, a családot feromonok (pl. a királynő mandibulamirigyének anyaferomonja) és a táncnyelv hangolják össze.\n\n**Kommunikáció:** Karl von Frisch kimutatta, hogy a gyűjtő a sötét kaptárban a függőleges lépen **rezgőtánccal** közli a forrás irányát (a tánc egyenes szakaszának a függőlegessel bezárt szöge = a forrás irányának a Nap azimutjával bezárt szöge) és távolságát (a rezgőszakasz időtartama). A közeli forrásokat körtánc jelzi.\n\n**Hőszabályozás:** a fiasítás hőmérséklete kb. 34–35 °C-on állandó; hideg ellen a dolgozók izomremegéssel termelnek hőt, és fürtbe tömörülnek, meleg ellen szárnyukkal szellőztetnek, és vízcseppeket párologtatnak.\n\n**Genetika:** a haplodiploid ivarmeghatározás miatt a herék apa nélküli, megtermékenyítetlen petéből fejlődnek (partenogenezis; Dzierzon, 1845). A kaszt (királynő vagy dolgozó) táplálással, epigenetikai úton dől el.',
      terms: ['msc-elettan/termoregulacio', 'msc-molbio-farma/epigenetika', 'szerves-kemia/szenhidrat', 'kemia-bsc/ozmozis']
    },
    steps: [
      { icon: '🥚', title: '1. Petétől a méhig', text: 'A **királynő** petét rak a **lép** sejtjeibe; a lárvákat a dolgozók etetik, majd a sejtet lefedik.', parts: ['kasztok', 'lep'] },
      { icon: '🧹', title: '2. Fiatal dolgozó', text: 'A frissen kikelt dolgozó sejteket takarít, dajkaként etet, majd **viaszmirigyeivel** építkezik.', parts: ['potroh', 'lep'] },
      { icon: '🛫', title: '3. Kirepülés', text: 'Néhány hét múlva gyűjtő lesz: **két pár szárnyával** kirepül, a **szemével** és a **csápjaival** tájékozódik.', parts: ['szarny', 'szem', 'csap'] },
      { icon: '🌼', title: '4. Gyűjtés', text: '**Szívókájával** nektárt szív, a virágport a **pollenkosárba** tömöríti.', parts: ['szajszerv', 'labak'] },
      { icon: '🌸', title: '5. Beporzás', text: 'Virágról virágra járva virágport visz a **bibére** – így lesz termés.', parts: ['beporzas'] },
      { icon: '💃', title: '6. Tánc a kaptárban', text: 'Hazatérve rezgőtánccal mutatja meg társainak a jó virágos rét irányát és távolságát.', parts: ['tor', 'fej'] },
      { icon: '🍯', title: '7. Mézkészítés', text: 'A nektárból vízpárologtatással méz lesz; a **mézkamra** sejtjeit viasszal fedik le.', parts: ['kaptar', 'lep'] },
      { icon: '🛡️', title: '8. Védekezés', text: 'Az őrök a kijárónál vigyáznak; szükség esetén a **fullánkjukkal** védik a családot.', parts: ['fullank', 'kaptar'] }
    ],
    history: [
      { year: 'Kr. e. 2400 k.', text: 'Az ókori **Egyiptomban** egy naptemplom domborművei már méhészkedést, a méz kiszedését és tárolását ábrázolják.' },
      { year: '1609', text: 'Charles **Butler** angol méhész leírja, hogy a család vezetője nőstény – a „méhkirályról” kiderül, hogy királynő.' },
      { year: '1845', text: 'Jan **Dzierzon** sziléziai lelkész-méhész felismeri, hogy a herék megtermékenyítetlen petéből fejlődnek.' },
      { year: '1852', text: 'Lorenzo **Langstroth** szabadalmaztatja a kiemelhető keretes kaptárt, amely a „méhrésre” épül.' },
      { year: '1865', text: 'Franz von **Hruschka** feltalálja a mézpergetőt: a mézet centrifugával, a lép összetörése nélkül lehet kinyerni.' },
      { year: '1973', text: 'Karl **von Frisch** Nobel-díjat kap (Lorenzzel és Tinbergennel), többek között a méhek táncnyelvének megfejtéséért.' },
      { year: '2006–2007', text: 'Az USA-ban tömegesen pusztulnak el méhcsaládok („méhcsalád-összeomlás”) – a beporzók védelme világszerte figyelmet kap.' },
      { year: '2018', text: 'Az Európai Unió szabadföldi használatra betilt három, a méhekre veszélyes neonikotinoid rovarölő szert.' }
    ],
    quiz: [
      { q: 'Hány pár szárnya van a háziméhnek?', options: ['Egy pár', 'Három pár', 'Két pár', 'Négy pár'], answer: 2, explain: 'Két pár hártyás szárnya van; repüléskor a hátsó szárny horgocskái összekapcsolják őket.' },
      { q: 'Hol szállítja haza a méh a virágport?', options: ['A szívókájában', 'A hátsó lábán', 'A fullánkjában', 'A csápján'], answer: 1, explain: 'A hátsó lábán lévő pollenkosárba tömöríti a virágport („pollennadrág”).' },
      { q: 'Melyik méh rakja a petéket a családban?', options: ['A királynő', 'A here', 'A legidősebb dolgozó', 'Az őrméh'], answer: 0, explain: 'A család egyetlen ivarérett nősténye a királynő; akár napi 1500–2000 petét is rakhat.' },
      { q: 'Melyik méhnek nincs fullánkja?', options: ['A királynőnek', 'A gyűjtő dolgozónak', 'Az őr dolgozónak', 'A herének'], answer: 3, explain: 'A fullánk átalakult tojócső, ezért csak a nőstényeknek van; a here hím, neki nincs.' },
      { q: 'Miért hatszögletűek a lép sejtjei?', options: ['Kevés viaszból sokat tárolnak', 'Mert a méh feje hatszögletű', 'Mert így szebben csillog a méz', 'Mert a királynő így tudja megszámolni őket'], answer: 0, explain: 'A hatszögek hézag nélkül illeszkednek, és a legkevesebb viaszból adják a legnagyobb térfogatot.' },
      { q: 'Hogyan közli a gyűjtő méh a társaival a virágos rét helyét?', options: ['Zümmögő dallal', 'Tánccal', 'Színes jelekkel', 'Rajzolással'], answer: 1, explain: 'Rezgőtánccal: a tánc iránya a Naphoz viszonyított irányt, a hossza a távolságot jelzi (Karl von Frisch).' },
      { q: 'Mi dönti el, hogy egy lárvából királynő lesz?', options: ['A lépsejt színe', 'A kaptár mérete és alakja', 'A méhpempős etetés', 'A pete mérete és súlya'], answer: 2, explain: 'Az a lárva lesz királynő, amelyet végig méhpempővel etetnek, és nagy anyabölcsőben nevelnek.' },
      { q: 'Mit jelent a beporzás?', options: ['A méh viaszt hord a virágra', 'A virág nektárt termel', 'A méh megeszi a virágport', 'Virágpor jut a bibére'], answer: 3, explain: 'Beporzáskor virágpor jut egy virág bibéjére; ezt követi a megtermékenyítés, majd a mag és a termés fejlődése.' }
    ]
  });
})();
