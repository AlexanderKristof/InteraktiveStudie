/* Modell: digitális fényképezőgép (tükör nélküli rendszerfényképező cserélhető objektívvel) – oldalnézeti metszet.
 * A fény balról érkezik: objektív (lencsetagok, fókuszcsoport, rekesz) → bajonett → zár → érzékelő.
 * Mögötte a processzor, az akkumulátor, a memóriakártya, felül az elektronikus kereső, hátul a kijelző.
 * Méretarány: kb. 1 mm ≈ 2,9 képpont (a teljes formátumú, 36 × 24 mm-es érzékelő 69 képpont magas). */
(function () {
  var NS = ' pointer-events="none"';
  var shade = STUDIE.draw.shade;
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.45)" stroke-width=".8"' : extra) + '/>'; }
  /* tükrözés az optikai tengelyre (y = 300): a metszet alsó fele */
  function mir(pts) { return pts.map(function (p) { return [p[0], 600 - p[1]]; }); }
  function poly(pts, fill, extra) { return '<polygon points="' + pts.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ') + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.5)" stroke-width=".9" stroke-linejoin="round"' : extra) + '/>'; }
  /* lencse: bal és jobb felület ívével (cl, cr: a felület középének x-eltolása a szélhez képest; + = jobbra domborodik) */
  function lens(x0, x1, r, cl, cr, tint) {
    var d = 'M' + x0 + ' ' + (300 - r) + ' Q' + (x0 + cl) + ' 300 ' + x0 + ' ' + (300 + r) + ' L' + x1 + ' ' + (300 + r) + ' Q' + (x1 + cr) + ' 300 ' + x1 + ' ' + (300 - r) + ' Z';
    return '<path d="' + d + '" fill="url(#fk-glass' + (tint || '') + ')" stroke="#3f7fa6" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M' + f(x0 + 3 + cl * 0.35) + ' ' + (300 - r * 0.7) + ' Q' + f(x0 + 3 + cl * 0.6) + ' ' + (300 - r * 0.2) + ' ' + f(x0 + 3 + cl * 0.55) + ' ' + (300 - r * 0.05) + '" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1.6" stroke-linecap="round"' + NS + '/>';
  }

  var defs = '<defs>' +
    '<linearGradient id="fk-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3f5ff" stop-opacity=".9"/><stop offset="1" stop-color="#8fc6e6" stop-opacity=".75"/></linearGradient>' +
    '<linearGradient id="fk-glass2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9f0ff" stop-opacity=".9"/><stop offset="1" stop-color="#a5b3ec" stop-opacity=".75"/></linearGradient>' +
    '<linearGradient id="fk-barrel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5059"/><stop offset=".5" stop-color="#2b3036"/><stop offset="1" stop-color="#1c1f24"/></linearGradient>' +
    '<linearGradient id="fk-body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b5159"/><stop offset="1" stop-color="#25292e"/></linearGradient>' +
    '<linearGradient id="fk-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef2f6"/><stop offset=".5" stop-color="#9aa4ae"/><stop offset="1" stop-color="#d6dce2"/></linearGradient>' +
    '<linearGradient id="fk-pcb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f8a4a"/><stop offset="1" stop-color="#1d5e31"/></linearGradient>' +
    '<linearGradient id="fk-beamA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd54a" stop-opacity=".18"/><stop offset="1" stop-color="#ffb300" stop-opacity=".42"/></linearGradient>' +
    '<linearGradient id="fk-beamB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8a65" stop-opacity=".14"/><stop offset="1" stop-color="#f4511e" stop-opacity=".36"/></linearGradient>' +
    '<linearGradient id="fk-screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d8fd6"/><stop offset="1" stop-color="#22355f"/></linearGradient>' +
    '<linearGradient id="fk-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb7ea"/><stop offset="1" stop-color="#cfe6f7"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér: cím, fénynyalábok, szem, adatdobozok ---------- */
  var backdrop = defs +
    txt(14, 24, 'Digitális fényképezőgép – metszet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'tükör nélküli gép cserélhető objektívvel; a fény balról érkezik', 'lbl-muted') +
    // két fénynyaláb: a tárgy két pontjából érkező fény a lencsék után az érzékelőn egy-egy pontba gyűlik (a kép fordított)
    '<polygon points="14,201 95,215 440,324 95,385 14,371" fill="url(#fk-beamA)"' + NS + '/>' +
    '<polygon points="14,229 95,215 440,276 95,385 14,399" fill="url(#fk-beamB)"' + NS + '/>' +
    '<circle cx="440" cy="324" r="3" fill="#ffb300"' + NS + '/><circle cx="440" cy="276" r="3" fill="#f4511e"' + NS + '/>' +
    '<path d="M14 300 L460 300" stroke="#7f8db0" stroke-width=".8" stroke-dasharray="6 4"' + NS + '/>' +
    txt(14, 436, 'a tárgyról érkező fény →', 'lbl-muted', ' font-size="11"') +
    // a szem a kereső mögött
    '<g' + NS + '><path d="M590 142 C602 128 626 128 638 142 C626 156 602 156 590 142 Z" fill="#fff" stroke="#6b7685" stroke-width="1.2"/>' +
    '<circle cx="614" cy="142" r="7" fill="#5a7fa8"/><circle cx="614" cy="142" r="3" fill="#1d1f22"/>' +
    '<path d="M560 142 L586 142" stroke="#7fd36b" stroke-width="2" stroke-dasharray="4 3"/></g>' +
    txt(614, 172, 'szem', 'lbl-muted', ' text-anchor="middle" font-size="11"') +
    // adatdobozok
    '<g' + NS + '><rect x="12" y="446" width="300" height="102" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(22, 465, 'Az expozíció három beállítása', 'lbl', ' font-size="12"') +
    txt(22, 482, 'rekesz: f/1,4 · 2 · 2,8 · 4 · 5,6 · 8 · 11 · 16', 'lbl-muted', ' font-size="11"') +
    txt(22, 497, '(minden lépés felezi a bejutó fényt)', 'lbl-muted', ' font-size="11"') +
    txt(22, 513, 'záridő: pl. 1/1000 s · 1/250 s · 1/30 s', 'lbl-muted', ' font-size="11"') +
    txt(22, 529, 'ISO (erősítés): 100 · 200 · 400 · 800 …', 'lbl-muted', ' font-size="11"') +
    txt(22, 543, 'példa napfényben: f/8 · 1/250 s · ISO 100', 'lbl-muted', ' font-size="10.5"') + '</g>' +
    '<g' + NS + '><rect x="600" y="446" width="248" height="102" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(610, 465, 'Egy kattintás útja', 'lbl', ' font-size="12"') +
    txt(610, 482, 'fény → objektív → rekesz → zár', 'lbl-muted', ' font-size="11"') +
    txt(610, 497, '→ érzékelő (fény → töltés)', 'lbl-muted', ' font-size="11"') +
    txt(610, 513, '→ processzor (színek, zajszűrés)', 'lbl-muted', ' font-size="11"') +
    txt(610, 529, '→ memóriakártya és kijelző', 'lbl-muted', ' font-size="11"') +
    txt(610, 543, 'mindez kb. egy másodperc alatt', 'lbl-muted', ' font-size="10.5"') + '</g>';

  /* ---------- 1. Váz és ház (metszetben: csak a fal) ---------- */
  var OUT = 'M392 170 L412 170 L418 112 L516 112 L524 170 L540 170 Q552 170 552 182 L552 418 Q552 432 538 432 L398 432 Q385 432 385 418 L385 184 Q385 170 392 170 Z';
  var INN = 'M399 178 L419 178 L425 120 L509 120 L515 178 L537 178 Q544 178 544 186 L544 414 Q544 424 534 424 L402 424 Q393 424 393 414 L393 186 Q393 178 399 178 Z';
  var haz = '<path d="' + OUT + ' ' + INN + ' M385.5 236 L393.5 236 L393.5 364 L385.5 364 Z" fill="url(#fk-body)" fill-rule="evenodd" stroke="#15181b" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<path d="M420 116 L512 116" stroke="rgba(255,255,255,.25)" stroke-width="2"' + NS + '/>' +
    '<path d="M389 190 L389 230 M389 372 L389 414" stroke="rgba(255,255,255,.18)" stroke-width="2"' + NS + '/>';
  // gumírozott markolatfelület mintázata a ház alján
  for (var hy = 380; hy < 422; hy += 6) haz += '<path d="M395 ' + hy + ' L405 ' + hy + '" stroke="rgba(255,255,255,.12)" stroke-width="1.5"' + NS + '/>';

  /* ---------- 2. Objektív: tubus, fókusz- és zoomgyűrű ---------- */
  var TOP = [[60, 190], [292, 190], [304, 214], [385, 214], [385, 228], [300, 228], [288, 206], [60, 206]];
  var objektiv = poly(TOP, 'url(#fk-barrel)') + poly(mir(TOP), 'url(#fk-barrel)') +
    rect(56, 186, 10, 228, '#23272c', ' stroke="#111" stroke-width=".8" rx="2"');
  // fókuszgyűrű (bordázott gumi) és zoomgyűrű (skálával)
  [180, 410].forEach(function (y0) {
    objektiv += rect(110, y0, 80, 10, '#16181b', ' stroke="#000" stroke-width=".6" rx="2"');
    for (var gx = 114; gx < 188; gx += 4) objektiv += '<path d="M' + gx + ' ' + (y0 + 1) + ' L' + gx + ' ' + (y0 + 9) + '" stroke="#3a3f46" stroke-width="1.6"' + NS + '/>';
  });
  objektiv += rect(208, 180, 74, 10, '#2a2e33', ' stroke="#000" stroke-width=".6" rx="2"') + rect(208, 410, 74, 10, '#2a2e33', ' stroke="#000" stroke-width=".6" rx="2"');
  ['24', '35', '50', '70'].forEach(function (z, i) { objektiv += '<text x="' + (216 + i * 19) + '" y="200" font-family="sans-serif" font-size="7" fill="#e8eaed"' + NS + '>' + z + '</text>'; });
  objektiv += '<path d="M66 198 L286 198" stroke="rgba(255,255,255,.12)" stroke-width="1"' + NS + '/>' +
    '<rect x="70" y="194" width="34" height="3" fill="#d64545"' + NS + '/>';

  /* ---------- 3. Lencsetagok ---------- */
  var lencsek = lens(84, 98, 92, -26, -10) +              // elülső, homorú-domború (meniszkusz) lencse
    lens(118, 140, 76, 14, -14, '2') +                     // szóró (kétszer homorú) lencse
    lens(296, 312, 62, -16, 16) + lens(312, 322, 62, 16, 10, '2') +   // ragasztott lencsepár (akromát)
    lens(350, 362, 56, -10, 8);

  /* ---------- 4. Autofókusz-motor és fókuszáló lencsecsoport ---------- */
  var fokusz = lens(194, 206, 58, -16, 16) +
    rect(186, 236, 4, 128, '#5d6672', ' stroke="#2a2e33" stroke-width=".6"') + rect(210, 236, 4, 128, '#5d6672', ' stroke="#2a2e33" stroke-width=".6"') +
    '<path d="M150 368 L250 368" stroke="url(#fk-chrome)" stroke-width="4" stroke-linecap="round"/>' +
    rect(186, 362, 28, 12, '#7d8792', ' stroke="#2a2e33" stroke-width=".8" rx="2"') +
    rect(226, 374, 44, 16, '#c9a14a', ' stroke="#6b5420" stroke-width=".8" rx="3"') +
    '<path d="M232 382 L264 382" stroke="#8a6a24" stroke-width="1" stroke-dasharray="2 2"' + NS + '/>' +
    '<path d="M166 352 L178 352 M166 352 L171 348 M166 352 L171 356 M234 352 L222 352 M234 352 L229 348 M234 352 L229 356" stroke="#d64545" stroke-width="1.8" stroke-linecap="round" fill="none"' + NS + '/>';

  /* ---------- 5. Rekesz: a metszetben a lamellák, bal felül szemből (írisz) ---------- */
  var rekesz = rect(242, 206, 8, 56, '#2a2e33', ' stroke="#000" stroke-width=".6"') + rect(242, 338, 8, 56, '#2a2e33', ' stroke="#000" stroke-width=".6"') +
    rect(240, 204, 12, 6, '#7d8792', ' stroke="#2a2e33" stroke-width=".6"') + rect(240, 390, 12, 6, '#7d8792', ' stroke="#2a2e33" stroke-width=".6"');
  var IC = [96, 112], IR = 40, iris = '<circle cx="' + IC[0] + '" cy="' + IC[1] + '" r="' + (IR + 5) + '" fill="#2b3036" stroke="#111" stroke-width="1"/>';
  var hole = [];
  for (var b = 0; b < 7; b++) {
    var a0 = b / 7 * 2 * Math.PI - Math.PI / 2, a1 = (b + 1) / 7 * 2 * Math.PI - Math.PI / 2, rh = 15;
    var p0 = [IC[0] + rh * Math.cos(a0), IC[1] + rh * Math.sin(a0)], p1 = [IC[0] + rh * Math.cos(a1), IC[1] + rh * Math.sin(a1)];
    hole.push(p0);
    var o0 = [IC[0] + IR * Math.cos(a0 - 0.5), IC[1] + IR * Math.sin(a0 - 0.5)], o1 = [IC[0] + IR * Math.cos(a1 + 0.2), IC[1] + IR * Math.sin(a1 + 0.2)];
    iris += poly([p0, p1, o1, o0], shade('#5b636d', 0.8 + (b % 3) * 0.12), ' stroke="#1a1d21" stroke-width=".8" stroke-linejoin="round"');
  }
  iris += poly(hole, 'url(#fk-sky)', ' stroke="#1a1d21" stroke-width=".8"') +
    '<text x="' + IC[0] + '" y="' + (IC[1] + 4) + '" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700" fill="#1d3550"' + NS + '>f/8</text>';
  rekesz += iris;

  /* ---------- 6. Bajonett elektromos érintkezőkkel ---------- */
  var bajonett = rect(378, 222, 16, 14, 'url(#fk-chrome)', ' stroke="#5d6672" stroke-width=".8"') + rect(378, 364, 16, 14, 'url(#fk-chrome)', ' stroke="#5d6672" stroke-width=".8"') +
    rect(370, 228, 8, 6, '#9aa4ae', ' stroke="#5d6672" stroke-width=".6"') + rect(370, 366, 8, 6, '#9aa4ae', ' stroke="#5d6672" stroke-width=".6"');
  for (var ci = 0; ci < 4; ci++) bajonett += rect(381 + ci * 3, 359, 2, 5, '#e0b12d', ' stroke="none"');

  /* ---------- 7. Redőnyzár (két függöny) ---------- */
  var zar = rect(420, 236, 10, 128, '#3a3f46', ' stroke="#15181b" stroke-width=".8"') + rect(422, 262, 6, 76, '#1d2024', ' stroke="none"');
  for (var sy = 0; sy < 4; sy++) {
    zar += rect(416, 240 + sy * 5, 18, 3.6, '#16181b', ' stroke="#4a5059" stroke-width=".5"') +    // felcsukott hátsó függöny
      rect(416, 342 + sy * 5, 18, 3.6, '#16181b', ' stroke="#4a5059" stroke-width=".5"');          // lecsukott első függöny
  }

  /* ---------- 8. Képérzékelő (metszetben + jobb felül szemből) ---------- */
  var erzekelo = rect(432, 262, 4, 76, '#bfe3f5', ' stroke="#5d9cc2" stroke-width=".6" opacity=".9"') +   // IR-szűrő és fedőüveg
    rect(437, 266, 7, 68, '#4b3f78', ' stroke="#221a40" stroke-width=".8"') +                               // szilíciumlapka
    rect(444, 250, 8, 100, '#c9b48a', ' stroke="#7a6640" stroke-width=".8"') +                             // kerámiatok
    '<path d="M438 270 L438 330" stroke="#c39bff" stroke-width="1.2" opacity=".8"' + NS + '/>';
  // szemből: fordított kép a Bayer-mozaikkal
  var SX = 652, SY = 66, SW = 140, SH = 94;
  erzekelo += rect(SX - 8, SY - 8, SW + 16, SH + 16, '#c9b48a', ' stroke="#7a6640" stroke-width="1" rx="4"') +
    rect(SX, SY, SW, SH, '#2c2350', ' stroke="#130d2a" stroke-width="1"') +
    '<g' + NS + '><rect x="' + SX + '" y="' + SY + '" width="' + SW + '" height="' + (SH * 0.45) + '" fill="#5a7a3a" opacity=".9"/>' +
    '<rect x="' + SX + '" y="' + f(SY + SH * 0.45) + '" width="' + SW + '" height="' + f(SH * 0.55) + '" fill="#7fb7ea" opacity=".9"/>' +
    '<rect x="' + (SX + 66) + '" y="' + (SY + 40) + '" width="8" height="24" fill="#6b4a2b"/>' +
    '<circle cx="' + (SX + 70) + '" cy="' + (SY + 70) + '" r="16" fill="#3e8e41"/><circle cx="' + (SX + 60) + '" cy="' + (SY + 78) + '" r="10" fill="#4caf50"/><circle cx="' + (SX + 81) + '" cy="' + (SY + 77) + '" r="10" fill="#43a047"/>' +
    '<circle cx="' + (SX + 118) + '" cy="' + (SY + 80) + '" r="7" fill="#ffd54a"/></g>';
  // Bayer-mozaik nagyítva
  var BX = 806, BY = 70, BC = 9;
  for (var by = 0; by < 4; by++) for (var bx = 0; bx < 4; bx++) {
    var col = (by % 2 === 0) ? (bx % 2 === 0 ? '#e53935' : '#43a047') : (bx % 2 === 0 ? '#43a047' : '#1e63d6');
    erzekelo += rect(BX + bx * BC, BY + by * BC, BC - 1, BC - 1, col, ' stroke="none"');
  }
  erzekelo += '<path d="M792 72 L806 72 M792 158 L806 104" stroke="#7f8db0" stroke-width=".8"' + NS + '/>';

  /* ---------- 9. Képfeldolgozó processzor és alaplap ---------- */
  var processzor = rect(456, 188, 8, 228, 'url(#fk-pcb)', ' stroke="#123d1f" stroke-width=".8"') +
    rect(464, 212, 12, 34, '#1d1f22', ' stroke="#000" stroke-width=".6"') + rect(464, 254, 8, 16, '#2a2e33', ' stroke="#000" stroke-width=".6"') +
    rect(464, 380, 10, 20, '#2a2e33', ' stroke="#000" stroke-width=".6"');
  for (var pp = 0; pp < 6; pp++) processzor += '<path d="M476 ' + (215 + pp * 5) + ' L479 ' + (215 + pp * 5) + '" stroke="#c9a14a" stroke-width="1"' + NS + '/>';
  processzor += '<path d="M460 196 L460 408" stroke="#c9a14a" stroke-width=".6" stroke-dasharray="3 5"' + NS + '/>';

  /* ---------- 10. Elektronikus kereső: OLED-mikrokijelző + okulár + szemkagyló ---------- */
  var kereso = rect(428, 126, 6, 34, '#1d1f22', ' stroke="#000" stroke-width=".6"') + rect(434, 130, 2, 26, '#7fd36b', ' stroke="none"') +
    '<path d="M436 143 L556 143" stroke="#7fd36b" stroke-width="1.2" stroke-dasharray="4 3" opacity=".8"' + NS + '/>' +
    '<path d="M468 127 Q460 143 468 159 L478 159 Q486 143 478 127 Z" fill="url(#fk-glass)" stroke="#3f7fa6" stroke-width="1"/>' +
    '<path d="M494 125 Q488 143 494 161 L502 161 Q508 143 502 125 Z" fill="url(#fk-glass2)" stroke="#3f7fa6" stroke-width="1"/>' +
    '<path d="M516 118 L540 114 Q560 114 562 124 L562 162 Q560 172 540 172 L516 168 Z" fill="#1c1f23" stroke="#000" stroke-width="1"/>' +
    '<path d="M524 128 L556 128 M524 158 L556 158" stroke="#3a3f46" stroke-width="2"' + NS + '/>' +
    rect(520, 132, 4, 22, '#bfe3f5', ' stroke="#5d9cc2" stroke-width=".5" opacity=".8"');

  /* ---------- 11. Hátsó kijelző (billenthető érintőképernyő) ---------- */
  var kijelzo = rect(552, 222, 6, 186, '#2a2e33', ' stroke="#000" stroke-width=".6"') + rect(558, 218, 12, 194, '#1d1f22', ' stroke="#000" stroke-width=".8" rx="3"') +
    rect(568, 226, 3, 178, 'url(#fk-screen)', ' stroke="none"') +
    '<circle cx="555" cy="398" r="4" fill="#5d6672" stroke="#111" stroke-width=".6"/>';

  /* ---------- 12. Akkumulátor ---------- */
  var akku = rect(486, 300, 48, 116, '#3d4249', ' stroke="#111" stroke-width="1" rx="4"') +
    rect(490, 306, 40, 30, '#f0a020', ' stroke="none" rx="2"') +
    '<text x="510" y="325" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700" fill="#1d1f22"' + NS + '>Li-ion</text>' +
    '<text x="510" y="360" text-anchor="middle" font-family="sans-serif" font-size="8" fill="#c3ccd5"' + NS + '>7,2 V</text>' +
    rect(494, 296, 6, 4, '#c9a14a', ' stroke="none"') + rect(520, 296, 6, 4, '#c9a14a', ' stroke="none"');

  /* ---------- 13. Memóriakártya a foglalatban ---------- */
  var kartya = rect(486, 262, 50, 26, '#2a2e33', ' stroke="#111" stroke-width=".8" rx="2"') +
    '<path d="M490 266 L526 266 L532 272 L532 284 L490 284 Z" fill="#2156b8" stroke="#0f2d66" stroke-width=".8"/>' +
    '<text x="508" y="279" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="700" fill="#fff"' + NS + '>SD</text>';

  /* ---------- 14. Exponáló gomb és tárcsák ---------- */
  var gombok = rect(394, 160, 18, 10, '#9aa4ae', ' stroke="#3a3f46" stroke-width=".8" rx="3"') + rect(397, 155, 12, 6, '#c3ccd5', ' stroke="#3a3f46" stroke-width=".8" rx="3"') +
    rect(524, 160, 24, 10, '#2a2e33', ' stroke="#000" stroke-width=".8" rx="2"');
  for (var kx = 526; kx < 547; kx += 3) gombok += '<path d="M' + kx + ' 161 L' + kx + ' 169" stroke="#5d6672" stroke-width="1"' + NS + '/>';

  /* ---------- Feliratok ---------- */
  var overlay = otx(150, 174, 'fókuszgyűrű', 'middle', 10.5) + otx(245, 174, 'zoomgyűrű', 'middle', 10.5) +
    otx(246, 432, 'rekesz', 'middle', 10.5) + otx(372, 206, 'bajonett', 'end', 10.5) +
    otx(426, 450, 'zár', 'end', 10.5) + otx(440, 450, 'érzékelő', 'start', 10.5) +
    otx(566, 112, 'kereső', 'start', 10.5) + otx(576, 318, 'kijelző', 'start', 10.5) +
    otx(722, 186, 'az érzékelő szemből: fordított kép', 'middle', 10.5) + otx(824, 120, 'színszűrők', 'middle', 9.5) +
    otx(96, 64, 'rekesz szemből', 'middle', 10.5) + otx(210, 400, 'AF-motor', 'start', 9.5);

  STUDIE.addModel({
    id: 'fenykepezogep',
    title: 'Digitális fényképezőgép',
    icon: '📷',
    color: '#3b4a5e',
    category: 'Finommechanika',
    keywords: 'fényképezőgép fotó fotózás kamera digitális tükör nélküli MILC DSLR tükörreflexes objektív lencse lencsetag zoom gyújtótávolság fókusz autofókusz fázisérzékelés kontrasztérzékelés rekesz írisz f-szám mélységélesség zár redőnyzár záridő elektronikus zár ISO érzékelő CMOS CCD pixel képpont Bayer-szűrő színszűrő mikrolencse képstabilizátor processzor RAW JPEG memóriakártya SD kereső EVF kijelző akkumulátor bajonett expozíció Petzval Niépce Daguerre Sasson camera',
    summary: 'Az objektív lencséi a tárgyról érkező fényt éles, fordított képpé gyűjtik az érzékelőn. A rekesz szabja meg, mekkora nyíláson, a zár pedig, hogy mennyi ideig jut be a fény. Az érzékelő milliónyi képpontja a fényt elektromos jellé alakítja, a processzor pedig ebből színes képet készít.',
    scale: 'váz kb. 13 × 9 × 7 cm (objektív nélkül), tömege objektívvel kb. 0,7–1,5 kg; teljes formátumú érzékelő: 36 × 24 mm',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A fényképezőgép egy **sötét doboz**, amelynek az egyik oldalán lencsékkel kiegészített nyílás van, a másik oldalán pedig egy **fényérzékeny lap**. A régi gépekben ez **film** volt, a digitálisakban egy **képérzékelő** chip.\n\nAz **objektív** lencséi a tárgy egy-egy pontjából érkező fényt az érzékelő egy-egy pontjába gyűjtik: így keletkezik az **éles, fordított** kép (a rajzon a sárga és a narancs nyaláb). Az **autofókusz** egy lencsecsoport eltolásával állítja be, hogy a téma legyen éles.\n\nA bejutó fény mennyiségét két dolog szabja meg: a **rekesz** (mekkora a nyílás) és a **zár** (mennyi ideig van nyitva). Ha kevés a fény, a gép az érzékelő jelét jobban felerősítheti (**ISO**). A kép végül a **processzoron** át a **memóriakártyára** kerül, és megjelenik a **kijelzőn**.',
    parts: [
      {
        id: 'haz', z: 1, name: 'Váz és ház', svg: haz, explode: [0, 30], badge: [400, 400], en: 'camera body, housing',
        what: 'A ház tartja össze és védi a gép belsejét, és **fényzáró**: csak az objektíven át juthat fény az érzékelőre. A belseje matt fekete, hogy a fény ne verődjön vissza össze-vissza. A drágább gépek ház-illesztéseinél **gumitömítések** vannak a por és a fröccsenő víz ellen. A markolat gumírozott, hogy biztosan fogjuk.',
        madeOf: 'Könnyű, de merev **magnéziumötvözet** váz vagy erős **műanyag** (polikarbonát) burkolat, gumi markolatbevonat, acél csavarok, tömítések.',
        how: 'A magnéziumvázat **présöntéssel** készítik (az olvadt fémet nagy nyomással acélformába préselik), majd megmunkálják és festik. A műanyag részeket fröccsöntik. A belső alkatrészeket ebbe a vázba szerelik be.',
        fact: 'A „kamera” szó a latin camera obscura (sötét kamra) kifejezésből jön: egy sötét szoba falán egy kis lyukon át fordított kép jelenik meg – ezt a jelenséget már az ókorban ismerték.'
      },
      {
        id: 'objektiv', z: 3, name: 'Objektív (tubus, fókusz- és zoomgyűrű)', svg: objektiv, explode: [-40, 0], badge: [76, 428], en: 'lens barrel, focus ring, zoom ring',
        lesson: 'fizika/hullamok-feny',
        what: 'Az objektív a gép „szeme”: egy csőben (tubusban) több lencsét tart pontos távolságban. A **zoomgyűrű** elforgatásával néhány lencsetag elmozdul, és változik a **gyújtótávolság**: kis gyújtótávolságnál (pl. 24 mm) széles látószögben sok minden belefér a képbe, nagynál (pl. 200 mm) a távoli dolgokat „hozza közel”. A **fókuszgyűrűvel** kézzel is élesre lehet állítani. Az objektív cserélhető: a gép elejéről lecsavarható.',
        madeOf: 'Fém (alumínium, sárgaréz) vagy erős műanyag tubus, benne csúszópályák és vezetőcsavarok, gumi gyűrűk, sok **üveglencse**, finommechanika és kis motorok, elektronika.',
        how: 'A tubus belső részeit nagy pontossággal esztergálják és fröccsöntik; a lencsetagokat tisztatérben, mikrométeres pontossággal szerelik be és állítják be. A kész objektívet optikai mérőpadon ellenőrzik (élesség, torzítás).',
        uni: 'A látószög a gyújtótávolságból és az érzékelő méretéből adódik: `α = 2·arctan(d / 2f)`, ahol d az érzékelő átlója (teljes formátumnál 43,3 mm). Egy 50 mm-es objektív átlós látószöge így kb. 47°, ami nagyjából az emberi látás „természetes” képkivágásának felel meg. Kisebb érzékelőn ugyanaz az objektív kisebb látószöget ad (**crop-faktor**, pl. APS-C-nél kb. 1,5).',
        fact: 'Egy jó minőségű zoomobjektívben gyakran 15–20 lencsetag is van – mind azért, hogy a kép a széleken és minden gyújtótávolságnál éles és torzításmentes legyen.'
      },
      {
        id: 'lencsek', z: 4, name: 'Lencsetagok', svg: lencsek, explode: [-20, -30], badge: [98, 300], en: 'lens elements, achromatic doublet',
        terms: ['fizika-bsc/fenytores'],
        what: 'A lencsék a **fénytörés** miatt gyűjtik össze a fényt: a domború (**gyűjtő**) lencse a párhuzamos fénysugarakat egy pontba, a **fókuszpontba** irányítja. Egyetlen lencse azonban nem ad tökéletes képet: a különböző színű fényt kicsit eltérően töri (színhiba), és a széleken torzít. Ezért több, eltérő alakú és anyagú lencsét raknak egymás mögé, amelyek egymás hibáit javítják – például egy **gyűjtő** és egy **szóró** lencséből összeragasztott párral.',
        madeOf: '**Optikai üvegből** (különböző törésmutatójú és színszórású fajták), néha különleges kis szórású (ED) üvegből vagy műanyagból; a felületeken több rétegű **tükröződésgátló bevonat**.',
        how: 'A lencséket üvegtömbből durván kicsiszolják, majd egyre finomabb csiszolóporral **polírozzák**, amíg a felület a fény hullámhosszánál is pontosabb nem lesz. A nem gömb alakú (aszférikus) lencséket gyakran felmelegített üvegből préselik. Végül vákuumban vékony bevonatrétegeket párologtatnak rájuk.',
        uni: 'Vékony lencsére `1/f = 1/t + 1/k` (t: tárgytávolság, k: képtávolság). Távoli tárgynál k ≈ f, a kép valódi, fordított és kicsinyített. A **kromatikus aberrációt** az akromát pár csökkenti: egy kis diszperziójú (nagy Abbe-számú) gyűjtő- és egy nagy diszperziójú szórólencse együttes színszórása kioltható, miközben a törőerejük összege pozitív marad. A bevonatlan üveg-levegő határfelület a fény kb. 4%-át veri vissza; egy sok felületű objektívben ez csillogást és kontrasztcsökkenést okozna, ezért többrétegű, interferencián alapuló reflexiócsökkentő bevonatot használnak.',
        fact: 'A tükröződésgátló bevonat miatt látszanak a lencsék oldalról zöldes vagy lilás árnyalatúnak.'
      },
      {
        id: 'fokusz', z: 5, name: 'Autofókusz-motor és fókuszáló lencsecsoport', svg: fokusz, explode: [0, 46], badge: [200, 220], en: 'autofocus motor and focusing group',
        what: 'Az **autofókusz** (AF) eltol egy könnyű **lencsecsoportot** előre vagy hátra, amíg a téma élessé nem válik – ezt egy apró **motor** végzi (a rajzon a sárga doboz és a vezetőrúd). Honnan tudja a gép, merre kell mozdítani? A mai gépek érzékelőjén különleges **fókuszmérő képpontok** vannak, amelyek a fényt két irányból nézik: ha a kép nem éles, a két kép kicsit elcsúszik egymáshoz képest, és ebből kiszámolható, merre és mennyit kell állítani. Az **exponáló gomb félig lenyomásakor** élesít a gép.',
        madeOf: 'Léptetőmotor, ultrahangos motor vagy lineáris motor; acél vezetőrudak, műanyag lencsetartó, helyzetérzékelők.',
        how: 'A motor és a lencsetartó a tubus belsejébe kerül; a gép a bajonett érintkezőin át küld neki parancsokat. Egy mai gép másodpercenként sokszor újraméri az élességet, így a mozgó témát is követni tudja.',
        uni: 'A **fázisérzékelő** AF a kilépő pupilla két ellentétes felén áthaladó fénynyalábok által alkotott két részképet hasonlítja össze; a részképek eltolódásának előjele és nagysága megadja az életlenség irányát és mértékét, így egy lépésben a helyes helyre lehet állni. A **kontrasztérzékelő** AF a kép élességmértékét (pl. a nagyfrekvenciás komponensek energiáját) maximalizálja „hegymászó” kereséssel – pontos, de lassabb, és nem tudja előre, merre kell indulni. A mai gépek a kettőt kombinálják, a témát (arc, szem, állat, jármű) pedig neurális hálós felismerés választja ki.',
        fact: 'Az első tömeggyártott, automatikusan élesítő fényképezőgép a Konica C35 AF volt 1977-ben.'
      },
      {
        id: 'rekesz', z: 6, name: 'Rekesz (írisz)', svg: rekesz, explode: [0, 24], badge: [140, 80], en: 'aperture diaphragm (iris)',
        what: 'A rekesz egymásra csúszó vékony **lemezkékből** (lamellákból) álló, állítható nyílás – úgy működik, mint a szem pupillája. **Nagy nyílásnál** sok fény jut be, és csak a téma éles, a háttér szépen elmosódik. **Kis nyílásnál** kevesebb a fény, de az előtér és a háttér is éles lesz (nagy a **mélységélesség**). A nyílás méretét az **f-számmal** jelölik: minél **nagyobb** az f-szám, annál **kisebb** a nyílás! Az f/1,4 – 2 – 2,8 – 4 – 5,6 – 8 – 11 – 16 sorban minden lépés **felezi** a bejutó fényt.',
        madeOf: 'Vékony, matt fekete **acél** vagy műanyag lamellák (általában 7–11 darab), forgatható állítógyűrű, kis léptetőmotor.',
        how: 'A lamellákat vékony lemezből sajtolják ki, feketére színezik, majd egy gyűrűbe illesztik, amelyet a motor elfordít: ettől a lamellák egyszerre befelé vagy kifelé csúsznak.',
        uni: 'Az f-szám `N = f / D` (gyújtótávolság / belépő pupilla átmérője). A megvilágítás ∝ 1/N², ezért a sor √2-es szorzóval lép. A mélységélesség közelítőleg ∝ N·c·t² / f² (c: megengedett szórási kör, t: tárgytávolság), tehát szűkítéssel nő. Nagyon kis nyílásnál viszont az **elhajlás** (diffrakció) rontja az élességet: az Airy-korong átmérője ≈ 2,44·λ·N, ami 550 nm-en f/16-nál kb. 21 µm – ez már sok képpontnyi. Ezért van minden objektívnek egy „legélesebb” rekeszértéke, jellemzően a teljes nyílásnál 2–3 lépéssel szűkebben.',
        fact: 'Ha a háttérben pontszerű fények vannak, az elmosódott fényfoltok alakja a rekesz alakját követi – kevés lamellánál sokszögletű, sok, ívelt lamellánál szinte kerek.'
      },
      {
        id: 'bajonett', z: 7, name: 'Bajonett (objektívcsatlakozó)', svg: bajonett, explode: [-20, 0], badge: [370, 252], en: 'lens mount with electrical contacts',
        what: 'A bajonett egy gyors, csavaros-pattintós csatlakozó: az objektívet ráilleszted, egy kicsit elfordítod, és bekattan. Fémfülei pontosan a helyén tartják, hogy az objektív és az érzékelő távolsága tizedmilliméterre pontos legyen. Az aranyszínű **érintkezőkön** át kap áramot az objektív, és ezeken „beszélget” a géppel: fókuszparancsokat, rekeszbeállítást és adatokat küldenek egymásnak.',
        madeOf: 'Kopásálló **rozsdamentes acél** vagy sárgaréz gyűrű, aranyozott rugós érintkezők, rögzítő retesz.',
        how: 'A bajonettgyűrűt pontosan megmunkálják, hogy a felfekvő felülete sík és a gép optikai tengelyére merőleges legyen; minden gépnél beállítják a távolságát az érzékelőtől.',
        uni: 'A tükör nélküli rendszerek bajonett–érzékelő távolsága (**flange focal distance**) jellemzően kb. 16–20 mm, a tükörreflexes gépeké – a lengő tükör miatt – kb. 44–47 mm. A rövid távolság kompaktabb, nagy fényerejű objektívtervezést tesz lehetővé, és adapterrel szinte bármilyen régi objektív felhasználható.',
        fact: 'Minden gyártó saját bajonettet használ, ezért egy objektív csak a hozzá illő gépre tehető – vagy egy átalakító gyűrűvel (adapterrel).'
      },
      {
        id: 'zar', z: 8, name: 'Redőnyzár', svg: zar, explode: [0, -50], badge: [424, 222], en: 'focal-plane shutter',
        what: 'A zár határozza meg, **mennyi ideig** éri fény az érzékelőt (**záridő**). Két „függönyből” áll, közvetlenül az érzékelő előtt: az első függöny lecsúszik, és szabaddá teszi az érzékelőt, a második pedig utána zárja. **Rövid záridő** (pl. 1/1000 s) „megfagyasztja” a mozgást; **hosszú záridővel** (pl. 1 s) a mozgó dolgok elmosódnak, sötétben pedig több fény gyűlik össze – ilyenkor állvány kell. Sok gép **elektronikus zárral** is tud fényképezni: ilyenkor az érzékelő maga kapcsolja be és ki a képpontokat, teljesen hangtalanul.',
        madeOf: 'Vékony, könnyű **alumínium** vagy **szénszálas** lamellák, erős rugók, elektromágnesek, acél váz.',
        how: 'A zárszerkezetet külön egységként gyártják és tesztelik, majd az érzékelő elé szerelik. A gyártók megadják, hány exponálást bír ki – a jobb gépeknél több százezret.',
        uni: 'Nagyon rövid záridőknél a második függöny már azelőtt elindul, hogy az első végigért volna: az érzékelőn egy **keskeny rés** fut végig, így minden sor ugyanannyi ideig kap fényt, de nem egyszerre. Ezért van a vakunak egy legrövidebb szinkronidője (jellemzően kb. 1/200–1/250 s), amelynél még a teljes kép egyszerre szabad. Az elektronikus zár soronként olvas ki (**rolling shutter**), ezért gyors mozgásnál a függőleges vonalak megdőlhetnek; a **globális zárú** érzékelők minden képpontot egyszerre exponálnak.',
        fact: 'A Sony 2023-ban mutatta be az első teljes formátumú, globális zárú érzékelővel készült cserélhető objektíves fényképezőgépet (α9 III).'
      },
      {
        id: 'erzekelo', z: 9, name: 'Képérzékelő (CMOS)', svg: erzekelo, explode: [14, 0], badge: [452, 236], en: 'image sensor (CMOS) with Bayer colour filter array',
        terms: ['fizika-bsc/fotoeffektus'],
        lesson: 'vizualis/digitalis-kep',
        what: 'Egy szilíciumlapka, amelyen **milliónyi** apró fényérzékelő cella, **képpont** (pixel) van – egy 24 megapixeles érzékelőn 6000 × 4000. Minden képpontba érkező fény **elektronokat** szabadít ki: minél több fény, annál több elektron gyűlik össze. A képpontok csak a fény **erősségét** mérik, színt nem! Ezért mindegyikük fölött egy apró **piros, zöld vagy kék színszűrő** van (Bayer-mozaik), a hiányzó színeket pedig a processzor a szomszédokból számolja ki. A lencsék fordított képet vetítenek az érzékelőre – a gép ezt „visszafordítja”.',
        madeOf: 'Nagy tisztaságú **szilícium** lapka, rajta fotodiódák és tranzisztorok, fölöttük színszűrők és **mikrolencsék**; előtte infravörös fényt kiszűrő üveg; kerámia- vagy műanyag tok. Sok gépben az érzékelő mozgatható (**szenzorstabilizátor**), hogy a kézremegést kiegyenlítse.',
        how: 'Az érzékelőt ugyanúgy gyártják, mint a processzorokat: szilíciumszeleten fényérzékeny lakkal, levilágítással, maratással és adalékolással, sok száz lépésben, porszegény **tisztatérben**. Az elkészült lapkákat feldarabolják, tokozzák és egyenként bevizsgálják.',
        uni: 'A beeső foton a **belső fényelektromos hatás** révén elektron–lyuk párt kelt; a kvantumhatásfok (QE) a mai, hátoldali megvilágítású (**BSI**) érzékelőknél a látható tartományban akár 60–80%. A képpont **töltéskapacitása** (full well) és a **kiolvasási zaj** határozza meg a dinamikatartományt. Az **ISO** nem az érzékenységet növeli, hanem a jel erősítését a digitalizálás előtt vagy után; a sötét képek zaját főleg a fotonok érkezésének véletlenszerűsége (**sörétzaj**, ∝ √N) okozza. A Bayer-mozaikban a zöld képpontok aránya 50%, mert a szem a zöldre a legérzékenyebb; a színinterpoláció (**demosaicing**) a processzorban történik.',
        fact: 'A teljes formátumú érzékelő (36 × 24 mm) a régi kisfilmes negatív méretét követi; a legtöbb mobiltelefon érzékelője ennél sokszor kisebb.'
      },
      {
        id: 'processzor', z: 10, name: 'Képfeldolgozó processzor és alaplap', svg: processzor, explode: [24, 0], badge: [470, 192], en: 'image processor and main board',
        link: 'processzor',
        what: 'A processzor egy kis számítógép a gépben. Az érzékelő nyers adataiból **színes képet** számol, csökkenti a **zajt**, beállítja a fehéregyensúlyt, kijavítja az objektív kis hibáit, majd a képet **JPEG**-fájllá tömöríti – vagy változtatás nélkül, **nyers (RAW)** fájlként menti. Közben vezérli az autofókuszt, a kijelzőt, a keresőt és a gombokat, és felismeri az arcokat, szemeket a képen.',
        madeOf: 'Szilíciumchipekből (processzor, memória), többrétegű **nyomtatott áramköri lapon** (zöld), rézvezetékekkel.',
        how: 'A chipeket a processzorgyártás lépéseivel készítik, majd gépek forrasztják az áramköri lapra. A gép programját (firmware) a gyártó később is frissítheti.',
        fact: 'Egy mai gép másodpercenként akár több tucat teljes felbontású képet is fel tud dolgozni sorozatfelvételnél.'
      },
      {
        id: 'kereso', z: 11, name: 'Elektronikus kereső', svg: kereso, explode: [0, -28], badge: [452, 160], en: 'electronic viewfinder (EVF)',
        what: 'A keresőbe nézve látod, mit fog lefényképezni a gép. Az **elektronikus keresőben** egy apró, kb. 1–1,5 cm-es, nagyon éles **OLED-kijelző** mutatja az érzékelő képét, egy nagyító **okulár** pedig úgy felnagyítja, mintha egy nagy képernyőt néznél. Előnye, hogy azonnal látszik rajta, milyen világos vagy sötét lesz a kép. A szemkagyló melletti érzékelő észreveszi, ha a szemedhez emeled a gépet, és átkapcsol a hátsó kijelzőről.',
        madeOf: 'OLED mikrokijelző, több lencséből álló okulár, gumi szemkagyló, közelítésérzékelő, dioptriaállító kerék (szemüvegeseknek).',
        how: 'A tükörreflexes (DSLR) gépekben nincs kijelző a keresőben: ott egy lengő **tükör** és egy **pentaprizma** vetíti a szemedbe közvetlenül az objektív képét; exponáláskor a tükör felcsapódik.',
        fact: 'A dioptriaállító kerékkel a kereső élességét a szemedhez lehet igazítani – sok szemüveges így szemüveg nélkül is élesen lát a keresőben.'
      },
      {
        id: 'kijelzo', z: 12, name: 'Hátsó kijelző (érintőképernyő)', svg: kijelzo, explode: [40, 0], badge: [582, 252], en: 'rear touchscreen display',
        what: 'A gép hátoldalán lévő kijelzőn látod az élőképet, a menüket, és visszanézheted az elkészült képeket. Sok gépnél **kihajtható vagy forgatható**, így a fej fölött vagy a föld közeléből is kényelmesen lehet fotózni. **Érintőképernyő**: egy koppintással kijelölheted, mire élesítsen a gép. Hasznos a **hisztogram** is: ez megmutatja, mennyi sötét és világos rész van a képen.',
        madeOf: 'Folyadékkristályos (LCD) vagy OLED kijelző, érintésérzékelő üvegréteg, csuklópánt, hajlékony szalagkábel.',
        how: 'A kijelzőt kész modulként szerelik be; a csuklópántot és a szalagkábelt úgy tervezik, hogy sok ezer kihajtást is kibírjon.',
        fact: 'Napsütésben a kijelző képe nehezen látható – ezért hasznos a kereső, amelybe nem süt be a nap.'
      },
      {
        id: 'akku', z: 10, name: 'Akkumulátor', svg: akku, explode: [30, 50], badge: [510, 392], en: 'lithium-ion battery pack',
        link: 'akkucella',
        what: 'Az újratölthető **lítiumion-akkumulátor** ad áramot a gép minden részének. Jellemzően két cella van benne sorba kapcsolva (kb. **7,2 V**). Egy töltéssel típustól függően néhány száz kép készíthető; az elektronikus kereső és a videózás gyorsabban meríti. Hidegben az akkumulátor gyorsabban lemerül, ezért télen érdemes a tartalékot a kabát belső zsebében tartani.',
        madeOf: 'Lítiumion-cellák, védőáramkör (túltöltés, túlmelegedés ellen), műanyag tok, fém érintkezők.',
        how: 'A cellákat külön gyártják, majd a védőelektronikával együtt tokba szerelik; a gép az akkumulátor chipjéről olvassa le a töltöttségét.',
        fact: '⚠ Sérült, felpuffadt akkumulátort ne használj és ne tölts, a használtat pedig elektronikai hulladékgyűjtőbe vidd.'
      },
      {
        id: 'kartya', z: 11, name: 'Memóriakártya', svg: kartya, explode: [30, -10], badge: [546, 286], en: 'memory card (SD)',
        what: 'A kész képek a cserélhető **memóriakártyára** kerülnek (leggyakrabban SD-kártyára). Ez **flash memória**: áram nélkül is megőrzi az adatokat. Egy JPEG-kép általában néhány megabájt, egy nyers (RAW) kép jellemzően 20–60 MB. Sorozatfelvételnél és videónál fontos, hogy a kártya elég **gyorsan** tudjon írni.',
        madeOf: 'Műanyag tok, benne flash memóriachip és vezérlőchip, aranyozott érintkezők.',
        how: 'A memóriachipeket ugyanazzal a technológiával gyártják, mint a számítógépek tárolóit; a kártyába a chipeket rétegesen egymásra rakva tokozzák.',
        fact: 'Az SD-kártya oldalán lévő kis tolókapcsoló csak jelzés: „írásvédett” állásban a gép nem ír rá, és nem törli a képeket.'
      },
      {
        id: 'gombok', z: 12, name: 'Exponáló gomb és tárcsák', svg: gombok, explode: [0, -30], badge: [404, 140], en: 'shutter button and control dials',
        what: 'Az **exponáló gombnak** két állása van: **félig lenyomva** a gép élesít és fényt mér, **teljesen lenyomva** elkészíti a képet. A **tárcsákkal** a beállításokat lehet gyorsan változtatni: az üzemmódtárcsán választhatsz automatikus (A, AUTO) vagy kézi (M) módot, illetve olyat, ahol te adod meg a rekeszt (A vagy Av), és a gép választja hozzá a záridőt – vagy fordítva (S vagy Tv).',
        madeOf: 'Fém vagy műanyag gombok, apró mikrokapcsolók, forgójeladók (enkóderek), rugók.',
        how: 'A gombok alatt kétfokozatú kapcsoló van: az első fokozat ébreszti az autofókuszt, a második indítja az exponálást.',
        fact: 'A félig lenyomott gombbal „rögzítheted” az élességet: élesíts a témára, tartsd lenyomva, majd komponáld át a képet, és csak utána nyomd le teljesen.'
      }
    ],
    uni: {
      text: 'A fényképezőgép egyetemi szemmel egy **leképező optikai rendszer** és egy **kvantált fotondetektor** összekapcsolása.\n\n**Leképezés:** távoli tárgynál a kép a gyújtósíkban keletkezik; a vékonylencse-egyenlet (`1/f = 1/t + 1/k`) és a nagyítás (`m = k/t`) adja a geometriai alapot. A valós objektívek a Seidel-féle aberrációk (gömbi, kóma, asztigmatizmus, képmező-görbület, torzítás) és a színhibák egyensúlyára vannak tervezve. Az elérhető felbontást végül a **diffrakció** korlátozza: a rekesszel nő a mélységélesség, de nő az Airy-korong is.\n\n**Expozíció:** az érzékelőt érő fénymennyiség ∝ t/N² (t: záridő, N: f-szám). Az **expozíciós érték** `EV = log₂(N²/t)`: egy lépés (1 Fé) a fénymennyiség kétszerese/fele. Az ISO a jelerősítés; a képzaj szempontjából a beérkező fotonok száma a döntő, ezért „több fény = jobb kép”.\n\n**Mintavételezés:** az érzékelő képpontrácsa térbeli mintavételezés. Ha a leképezett kép a Nyquist-frekvenciánál finomabb részleteket tartalmaz, **moiré** (álnevesítés) jelenik meg – ezt korábban optikai aluláteresztő szűrővel tompították. A színinformációt a Bayer-mozaik mintavételezi, a demosaicing algoritmus interpolálja.',
      terms: ['fizika-bsc/fenytores', 'fizika-bsc/fotoeffektus', 'fizika-bsc/interferencia']
    },
    steps: [
      { icon: '👆', title: '1. Félig lenyomod a gombot', text: 'A gép megméri a fényt, a **processzor** kiválasztja a témát (pl. egy arcot), és az **autofókusz-motor** a lencsecsoportot az éles állásba tolja.', parts: ['gombok', 'fokusz', 'processzor'] },
      { icon: '⚫', title: '2. Beáll a rekesz', text: 'A **rekesz** lamellái a beállított nyílásra (pl. f/8) zárnak. A gép ezt a **bajonett** érintkezőin át parancsolja meg az objektívnek.', parts: ['rekesz', 'bajonett'] },
      { icon: '⏱️', title: '3. Nyílik és zárul a zár', when: 'pl. 1/250 s', text: 'Teljes lenyomáskor a **zár** első függönye szabaddá teszi az érzékelőt, a második a záridő végén ismét eltakarja.', parts: ['zar'] },
      { icon: '☀️', title: '4. A fény töltéssé alakul', text: 'Az **objektív lencséi** éles, fordított képet vetítenek az **érzékelőre**. Minden képpontban annyi elektron gyűlik össze, amennyi fény érte.', parts: ['lencsek', 'erzekelo'] },
      { icon: '🔢', title: '5. Kiolvasás és számolás', text: 'Az érzékelő soronként kiolvassa és számokká alakítja a töltéseket. A **processzor** ebből kiszámolja a színeket, csökkenti a zajt, és elkészíti a képfájlt.', parts: ['erzekelo', 'processzor'] },
      { icon: '💾', title: '6. Mentés és megjelenítés', text: 'A kép a **memóriakártyára** kerül, és megjelenik a **kijelzőn** vagy a **keresőben**. Mindehhez az energiát az **akkumulátor** adja.', parts: ['kartya', 'kijelzo', 'kereso', 'akku'] }
    ],
    history: [
      { year: '1826 körül', text: 'Joseph Nicéphore **Niépce** elkészíti a ma ismert legrégebbi, megmaradt fényképet; a felvételhez órákig tartó megvilágítás kellett.' },
      { year: '1839', text: 'Louis **Daguerre** eljárását (**dagerrotípia**) nyilvánosan bemutatják Párizsban – ettől számítják a fényképezés korát.' },
      { year: '1840', text: 'A Szepesbélán született **Petzval József** megtervezi a róla elnevezett, nagy fényerejű **portréobjektívet**: a megvilágítási idő perceken belülire rövidül, a portréfotózás elterjed.' },
      { year: '1888', text: 'George Eastman **Kodak** gépe tekercsfilmmel: „Ön megnyomja a gombot, a többit mi végezzük.” A fényképezés mindenki számára elérhetővé válik.' },
      { year: '1925', text: 'Megjelenik a **Leica I**, amely a mozifilm 35 mm-es szalagját használja: ebből lett a 36 × 24 mm-es **kisfilmes** formátum – a mai teljes formátumú érzékelő mérete.' },
      { year: '1969', text: 'Willard **Boyle** és George E. **Smith** feltalálja a **CCD**-t, az első jól használható képérzékelőt (2009-ben fizikai Nobel-díjat kapnak érte).' },
      { year: '1975–1976', text: 'Steven **Sasson** a Kodaknál megépíti az első digitális fényképezőgépet (0,01 megapixeles kép, kazettára mentve); Bryce **Bayer** szabadalmaztatja a ma is használt színszűrő-mozaikot.' },
      { year: '1977 és 1985', text: 'Az első tömeggyártott autofókuszos kompakt gép (**Konica C35 AF**), majd az első, vázba épített autofókuszos tükörreflexes gép (**Minolta 7000**).' },
      { year: '2008', text: 'A **Panasonic Lumix G1**: az első tükör nélküli, cserélhető objektíves rendszerfényképező. Ma a legtöbb új rendszer ilyen.' }
    ],
    quiz: [
      { q: 'Mit szabályoz a fényképezőgép rekesze?', options: ['Mekkora nyíláson jut be a fény', 'Mennyi ideig éri fény az érzékelőt', 'Milyen színűek lesznek a képpontok', 'Hány kép fér a memóriakártyára'], answer: 0, explain: 'A rekesz egy állítható nyílás, mint a szem pupillája. Azt, hogy mennyi ideig jut be a fény, a zár szabja meg.' },
      { q: 'Melyik alkatrész szabja meg, hogy mennyi ideig éri fény az érzékelőt?', options: ['A zár', 'A rekesz', 'Az autofókusz-motor', 'A kereső'], answer: 0, explain: 'A zár két függönye nyitja és zárja az utat az érzékelő előtt; ez az idő a záridő.' },
      { q: 'Hogyan lesz színes a kép, ha a képpontok csak a fény erősségét mérik?', options: ['Apró piros, zöld, kék szűrők vannak rajtuk', 'Az objektív lencséi festik meg a fényt', 'A memóriakártya tárolja a színeket külön, utólag', 'A kijelző találja ki a színeket utólag'], answer: 0, explain: 'Minden képpont fölött egy kis színszűrő van (Bayer-mozaik); a processzor a szomszédos képpontokból számolja ki a teljes színt.' },
      { q: 'Egy távoli fát fényképeznek. Milyen kép keletkezik az érzékelőn?', options: ['Fordított és kicsinyített', 'Egyenes állású és kicsinyített', 'Egyenes állású és nagyított', 'Fordított és nagyított'], answer: 0, explain: 'A gyűjtőlencse a távoli tárgyról valódi, fordított és kicsinyített képet ad – ezt a gép elektronikusan visszafordítja.' },
      { q: 'Az f/4-es rekeszt f/5,6-ra szűkítik. Mi történik a bejutó fénnyel (ugyanakkora záridőnél)?', options: ['Kb. a felére csökken', 'Kb. a kétszeresére nő', 'Pontosan ugyanannyi marad', 'Kb. a tizedére csökken'], answer: 0, explain: 'Az f/1,4 – 2 – 2,8 – 4 – 5,6 – 8 sorban minden lépés felezi a fényt; nagyobb f-szám kisebb nyílást jelent.' },
      { q: 'Mit csinál az autofókusz, amikor élesre állít?', options: ['Elmozdít egy lencsecsoportot', 'Felnagyítja a képet a kijelzőn', 'Bezárja a rekeszt a legkisebbre', 'Megnöveli az ISO-értéket'], answer: 0, explain: 'Egy kis motor előre-hátra tolja az objektív fókuszáló lencsecsoportját, amíg a téma éles nem lesz.' },
      { q: 'Ha egy száguldó autót úgy akarnak lefényképezni, hogy ne mosódjon el, mit kell beállítani?', options: ['Rövid záridőt, pl. 1/1000 s-ot', 'Hosszú záridőt, pl. 1 s-ot', 'Kisebb képfelbontást', 'Nagyobb rekeszértéket, pl. f/16-ot'], answer: 0, explain: 'A rövid záridő alatt az autó alig mozdul el, így éles marad; hosszú záridőnél elmosódik.' },
      { q: 'Melyik magyar származású tudós tervezett 1840-ben nagy fényerejű portréobjektívet?', options: ['Petzval József', 'Eötvös Loránd', 'Jedlik Ányos', 'Bláthy Ottó Titusz'], answer: 0, explain: 'A Szepesbélán született Petzval József objektívjével a megvilágítási idő perceken belülire rövidült, így elterjedtek a fényképes portrék.' }
    ]
  });
})();
