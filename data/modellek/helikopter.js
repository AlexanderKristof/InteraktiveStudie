/* Modell: könnyű, egymotoros helikopter (gázturbinás, egy főrotor + farokrotor) – oldalnézet, a bal oldali ajtó és a
 * motortér burkolata levéve. Balra lent felülnézeti vázlat a nyomaték-kiegyenlítésről, jobbra lent a tányérkapcsoló
 * működése (kollektív és ciklikus vezérlés). Vázlatos, nem méretarányos rajz. */
(function () {
  var NS = ' pointer-events="none"';
  var shade = STUDIE.draw.shade;
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function lead(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#7f8db0" stroke-width="1"' + NS + '/><circle cx="' + x2 + '" cy="' + y2 + '" r="2" fill="#7f8db0"' + NS + '/>'; }
  function rod(x1, y1, x2, y2, w, col, edge) {
    var d = 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2;
    return '<path d="' + d + '" stroke="' + (edge || '#2a2e33') + '" stroke-width="' + f(w + 2) + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" stroke="' + (col || '#b9c2cc') + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }
  function arrow(x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 7;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + f(x2 - h * Math.cos(a - 0.45)) + ' ' + f(y2 - h * Math.sin(a - 0.45)) + ' L' + x2 + ' ' + y2 + ' L' + f(x2 - h * Math.cos(a + 0.45)) + ' ' + f(y2 - h * Math.sin(a + 0.45)) + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  }
  function bolt(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="2.2" fill="#9aa4ae" stroke="#2a2e33" stroke-width=".7"' + NS + '/>'; }

  var defs = '<defs>' +
    '<linearGradient id="hk-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a5c"/><stop offset=".45" stop-color="#e2452b"/><stop offset="1" stop-color="#9c2414"/></linearGradient>' +
    '<linearGradient id="hk-boom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f06a4d"/><stop offset="1" stop-color="#a42a18"/></linearGradient>' +
    '<linearGradient id="hk-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dff2ff" stop-opacity=".75"/><stop offset="1" stop-color="#6fa3cf" stop-opacity=".55"/></linearGradient>' +
    '<linearGradient id="hk-blade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6672"/><stop offset=".5" stop-color="#2f343b"/><stop offset="1" stop-color="#15181b"/></linearGradient>' +
    '<linearGradient id="hk-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8edf2"/><stop offset=".5" stop-color="#a9b3be"/><stop offset="1" stop-color="#6b7380"/></linearGradient>' +
    '<linearGradient id="hk-eng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8dde3"/><stop offset=".5" stop-color="#9aa4ae"/><stop offset="1" stop-color="#5d6672"/></linearGradient>' +
    '<linearGradient id="hk-fuel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e08a"/><stop offset="1" stop-color="#c99a1e"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér ---------- */
  var topView = '<g' + NS + '><rect x="10" y="400" width="300" height="150" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(20, 419, 'Felülről: miért kell farokrotor?', 'lbl', ' font-size="12"') +
    '<circle cx="78" cy="482" r="50" fill="rgba(127,141,176,.12)" stroke="#7f8db0" stroke-dasharray="4 3"/>' +
    '<path d="M70 470 L86 470 L84 500 L72 500 Z" fill="#e2452b" stroke="#7a1a0e"/>' +
    '<path d="M78 500 L78 538" stroke="#c0371f" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M72 538 L84 538" stroke="#2f343b" stroke-width="3"/>' +
    '<path d="M38 452 A50 50 0 0 1 112 448" fill="none" stroke="#2f6fd0" stroke-width="2.4"/>' +
    '<path d="M40 444 L37 453 L46 455" fill="none" stroke="#2f6fd0" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M60 512 A30 30 0 0 0 96 512" fill="none" stroke="#d64545" stroke-width="2.4"/>' +
    '<path d="M90 506 L96 512 L88 516" fill="none" stroke="#d64545" stroke-width="2.4" stroke-linecap="round"/></g>' +
    arrow(88, 538, 114, 538, '#2f9e6a', 2.6) +
    txt(142, 446, 'kék: a rotor forgása', 'lbl-muted', ' font-size="10.5"') +
    txt(142, 466, 'piros: a törzs ellenkező', 'lbl-muted', ' font-size="10.5"') +
    txt(142, 480, 'irányba fordulna', 'lbl-muted', ' font-size="10.5"') +
    txt(142, 500, 'zöld: a farokrotor', 'lbl-muted', ' font-size="10.5"') +
    txt(142, 514, 'oldalra tol, és ezt', 'lbl-muted', ' font-size="10.5"') +
    txt(142, 528, 'a fordulást kiegyenlíti', 'lbl-muted', ' font-size="10.5"');

  var backdrop = defs +
    txt(14, 24, 'Helikopter – oldalnézet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'könnyű, gázturbinás; az ajtó és a motortér burkolata levéve', 'lbl-muted') +
    // a forgó rotorkorong elmosódott képe
    '<ellipse cx="324" cy="110" rx="292" ry="20" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1" stroke-dasharray="6 4"' + NS + '/>' +
    '<circle cx="742" cy="192" r="46" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1" stroke-dasharray="5 4"' + NS + '/>' +
    // talaj
    '<path d="M0 392 L460 392" stroke="#8a9a6a" stroke-width="2" opacity=".6"' + NS + '/>' +
    '<path d="M20 398 L60 398 M110 400 L150 400 M220 398 L270 398 M330 400 L380 400" stroke="#8a9a6a" stroke-width="1.4" opacity=".5"' + NS + '/>' +
    topView +
    // adatdoboz
    '<g' + NS + '><rect x="652" y="10" width="198" height="98" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(662, 29, 'Egy könnyű helikopter', 'lbl', ' font-size="12"') +
    txt(662, 46, 'főrotor: kb. 400–550 ford./perc', 'lbl-muted', ' font-size="10.5"') +
    txt(662, 61, 'farokrotor: kb. 5–7-szer gyorsabban', 'lbl-muted', ' font-size="10.5"') +
    txt(662, 76, 'utazósebesség: kb. 200–250 km/h', 'lbl-muted', ' font-size="10.5"') +
    txt(662, 91, 'felszálló tömeg: kb. 1,5–2,5 t', 'lbl-muted', ' font-size="10.5"') + '</g>';

  /* ---------- 9. Kabin és törzs ---------- */
  var CAB = 'M120 300 C112 262 130 222 176 204 C214 190 262 186 300 188 L392 192 C410 194 418 208 418 226 L418 300 C418 322 404 334 384 334 L170 334 C140 334 124 322 120 300 Z';
  var kabin = '<path d="' + CAB + '" fill="url(#hk-body)" stroke="#5a140a" stroke-width="1.6"/>' +
    // a levett ajtó helyén a belső tér
    '<path d="M136 296 C130 266 144 234 178 218 C206 206 236 202 262 202 L330 202 L330 318 L150 318 C142 314 138 306 136 296 Z" fill="#3a3f46" stroke="#1d2024" stroke-width="1"/>' +
    '<path d="M150 318 L330 318 L330 326 L150 326 Z" fill="#555c66"/>' +
    // ülés
    '<path d="M268 312 L312 312 L316 300 L272 300 Z" fill="#6e5a3a" stroke="#2a2016" stroke-width="1"/>' +
    '<path d="M300 300 L316 300 L322 236 C322 228 312 226 306 232 Z" fill="#7d6644" stroke="#2a2016" stroke-width="1"/>' +
    '<path d="M306 300 L318 300 L316 312 L304 312 Z" fill="#4e3f28"/>' +
    // műszerfal
    '<path d="M150 262 C160 254 176 250 190 252 L196 276 L156 282 Z" fill="#2a2e33" stroke="#111" stroke-width="1"/>' +
    '<circle cx="166" cy="266" r="5" fill="#cfe6f5" stroke="#111" stroke-width=".8"/><circle cx="182" cy="264" r="5" fill="#cfe6f5" stroke="#111" stroke-width=".8"/>' +
    // szélvédő (átlátszó)
    '<path d="M128 292 C122 258 140 224 178 208 C204 198 230 194 254 194 L250 214 C224 214 196 220 176 232 C150 246 140 268 142 292 Z" fill="url(#hk-glass)" stroke="#2a4a66" stroke-width="1.2"/>' +
    '<path d="M150 236 C164 220 186 210 212 204" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2.4" stroke-linecap="round"' + NS + '/>' +
    // hátsó ablak, ajtókeret
    '<path d="M340 202 L390 204 L392 250 L340 250 Z" fill="url(#hk-glass)" stroke="#2a4a66" stroke-width="1.2"/>' +
    '<path d="M330 200 L330 326" stroke="#5a140a" stroke-width="3"/>' +
    '<path d="M170 334 L384 334" stroke="rgba(0,0,0,.3)" stroke-width="2"' + NS + '/>' +
    '<path d="M180 200 C230 190 300 190 392 196" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3" stroke-linecap="round"' + NS + '/>' +
    '<rect x="350" y="296" width="44" height="6" rx="2" fill="#5a140a"' + NS + '/>';

  /* ---------- 14. Üzemanyagtartály (a kabin mögött, a padló alatt) ---------- */
  var tartaly = '<rect x="344" y="258" width="62" height="58" rx="8" fill="#d8dde3" stroke="#3a3f46" stroke-width="1.4"/>' +
    '<rect x="347" y="276" width="56" height="37" rx="6" fill="url(#hk-fuel)"/>' +
    '<path d="M348 276 L402 276" stroke="#fff3b0" stroke-width="1.4"' + NS + '/>' +
    '<path d="M394 258 L394 232 L410 226" fill="none" stroke="#3a3f46" stroke-width="2.4"/>' +
    '<rect x="352" y="262" width="20" height="8" rx="2" fill="#9aa4ae" stroke="#3a3f46" stroke-width=".7"/>';

  /* ---------- 8. Farokgerenda, függőleges és vízszintes vezérsík ---------- */
  var farok = '<path d="M404 198 L724 210 L724 228 L410 240 Z" fill="url(#hk-boom)" stroke="#5a140a" stroke-width="1.4"/>' +
    '<path d="M412 204 L720 214" stroke="rgba(255,255,255,.35)" stroke-width="2.4"' + NS + '/>' +
    '<path d="M704 214 L714 146 L748 140 L740 172 L738 226 L750 262 L728 262 L716 230 Z" fill="url(#hk-boom)" stroke="#5a140a" stroke-width="1.4"/>' +
    '<path d="M716 150 L744 146" stroke="rgba(255,255,255,.4)" stroke-width="2"' + NS + '/>' +
    '<path d="M640 226 L700 222 L702 232 L644 238 Z" fill="#c0371f" stroke="#5a140a" stroke-width="1.2"/>' +
    '<path d="M640 216 L644 246" stroke="#5a140a" stroke-width="3" stroke-linecap="round"/>';
  for (var rv = 440; rv < 700; rv += 40) farok += '<path d="M' + rv + ' ' + f(200 + (rv - 404) * 0.0375) + ' L' + rv + ' ' + f(239 - (rv - 404) * 0.034) + '" stroke="rgba(0,0,0,.25)" stroke-width="1"' + NS + '/>';

  /* ---------- 6. Faroktengely ---------- */
  var faroktengely = '<path d="M414 205 L734 197" stroke="#2a2e33" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M414 205 L734 197" stroke="url(#hk-steel)" stroke-width="4" stroke-linecap="round"/>';
  [470, 540, 610, 680].forEach(function (x) { var y = 205 - (x - 414) * 0.025; faroktengely += '<rect x="' + (x - 5) + '" y="' + f(y - 5) + '" width="10" height="11" rx="2" fill="#5d6672" stroke="#1d2024" stroke-width=".8"/>'; });
  faroktengely += '<rect x="726" y="186" width="20" height="18" rx="4" fill="#6b7380" stroke="#1d2024" stroke-width="1"/>';

  /* ---------- 7. Farokrotor ---------- */
  var farokrotor = '<path d="M742 192 L770 158" stroke="#15181b" stroke-width="9" stroke-linecap="round"/><path d="M742 192 L770 158" stroke="url(#hk-blade)" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M742 192 L714 226" stroke="#15181b" stroke-width="9" stroke-linecap="round"/><path d="M742 192 L714 226" stroke="url(#hk-blade)" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M766 162 L770 158 M718 222 L714 226" stroke="#f2b81c" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="742" cy="192" r="9" fill="url(#hk-steel)" stroke="#2a2e33" stroke-width="1.2"/><circle cx="742" cy="192" r="3" fill="#2a2e33"/>';

  /* ---------- 5. Gázturbinás hajtómű ---------- */
  var hajtomu = '<path d="M362 158 L462 158 C472 158 476 166 476 176 C476 186 472 194 462 194 L362 194 C354 194 350 186 350 176 C350 166 354 158 362 158 Z" fill="url(#hk-eng)" stroke="#2a2e33" stroke-width="1.4"/>' +
    '<ellipse cx="356" cy="176" rx="7" ry="16" fill="#3a3f46" stroke="#111" stroke-width="1"/>' +
    '<ellipse cx="356" cy="176" rx="3" ry="9" fill="#9aa4ae"' + NS + '/>';
  for (var hx = 372; hx < 460; hx += 10) hajtomu += '<path d="M' + hx + ' 160 L' + hx + ' 192" stroke="rgba(0,0,0,.18)" stroke-width="1"' + NS + '/>';
  hajtomu += '<path d="M462 166 L494 152 L500 166 L474 186 Z" fill="#5d6672" stroke="#2a2e33" stroke-width="1.2"/>' +
    '<path d="M366 164 L456 164" stroke="rgba(255,255,255,.55)" stroke-width="2"' + NS + '/>' +
    '<rect x="392" y="190" width="40" height="8" rx="2" fill="#4a5058" stroke="#1d2024" stroke-width=".8"/>' +
    '<path d="M350 182 L340 182" stroke="#2a2e33" stroke-width="5"/>';

  /* ---------- 4. Fő reduktor és rotortengely ---------- */
  var reduktor = '<path d="M296 192 L352 192 L346 166 L302 166 Z" fill="url(#hk-eng)" stroke="#2a2e33" stroke-width="1.4"/>' +
    bolt(304, 186) + bolt(344, 186) + bolt(324, 172) +
    '<path d="M318 166 L318 108 L330 108 L330 166 Z" fill="url(#hk-steel)" stroke="#2a2e33" stroke-width="1.2"/>' +
    '<path d="M321 160 L321 112" stroke="rgba(255,255,255,.7)" stroke-width="1.4"' + NS + '/>' +
    '<path d="M296 192 L290 198 M352 192 L358 198" stroke="#2a2e33" stroke-width="3"/>';

  /* ---------- 3. Tányérkapcsoló (a tengelyen + a nagyított betétrajz) ---------- */
  function swash(cx, top, tilt, lift, label1, label2) {
    // tilt: a lemez dőlése (px a két szélen), lift: a lemez emelése
    var y = top + 90 - lift, s = '';
    s += '<path d="M' + cx + ' ' + (top + 10) + ' L' + cx + ' ' + (top + 160) + '" stroke="#2a2e33" stroke-width="9"/>' +
      '<path d="M' + cx + ' ' + (top + 10) + ' L' + cx + ' ' + (top + 160) + '" stroke="url(#hk-steel)" stroke-width="7"/>';
    // lapátok csonkja és szögük (kis profilokkal a végeken)
    var aL = -12 - lift * 0.5 - tilt * 0.9, aR = -12 - lift * 0.5 + tilt * 0.9;
    s += '<path d="M' + (cx - 52) + ' ' + (top + 18) + ' L' + (cx + 52) + ' ' + (top + 18) + '" stroke="#15181b" stroke-width="6" stroke-linecap="round"/>' +
      '<rect x="' + (cx - 10) + '" y="' + (top + 10) + '" width="20" height="16" rx="3" fill="#6b7380" stroke="#1d2024"/>' +
      '<ellipse cx="' + (cx - 64) + '" cy="' + (top + 18) + '" rx="12" ry="4" fill="#3a3f46" stroke="#111" transform="rotate(' + f(aL) + ' ' + (cx - 64) + ' ' + (top + 18) + ')"/>' +
      '<ellipse cx="' + (cx + 64) + '" cy="' + (top + 18) + '" rx="12" ry="4" fill="#3a3f46" stroke="#111" transform="rotate(' + f(-aR) + ' ' + (cx + 64) + ' ' + (top + 18) + ')"/>';
    // lapátszögállító rudak
    s += rod(cx - 34, y - tilt - 4, cx - 34, top + 22, 2.4, '#d9dee4') + rod(cx + 34, y + tilt - 4, cx + 34, top + 22, 2.4, '#d9dee4');
    // forgó (felső) és álló (alsó) lemez
    s += '<g transform="rotate(' + f(Math.atan2(2 * tilt, 80) * 180 / Math.PI) + ' ' + cx + ' ' + y + ')">' +
      '<ellipse cx="' + cx + '" cy="' + (y - 4) + '" rx="42" ry="8" fill="#5b8fd6" stroke="#1d3d6e" stroke-width="1.2"/>' +
      '<ellipse cx="' + cx + '" cy="' + (y + 6) + '" rx="40" ry="8" fill="#9aa4ae" stroke="#2a2e33" stroke-width="1.2"/>' +
      '<ellipse cx="' + cx + '" cy="' + (y - 6) + '" rx="30" ry="4" fill="rgba(255,255,255,.35)"/></g>';
    // vezérlőrudak a pilóta karjai felől
    s += rod(cx - 30, y + 10 - tilt, cx - 30, top + 160, 2.4, '#b9c2cc') + rod(cx + 30, y + 10 + tilt, cx + 30, top + 160, 2.4, '#b9c2cc');
    s += txt(cx, top + 182, label1, 'lbl', ' font-size="11" text-anchor="middle"') + txt(cx, top + 196, label2, 'lbl-muted', ' font-size="10.5" text-anchor="middle"');
    return s;
  }
  var tanyer = '<ellipse cx="324" cy="140" rx="20" ry="5" fill="#5b8fd6" stroke="#1d3d6e" stroke-width="1"/>' +
    '<ellipse cx="324" cy="148" rx="19" ry="5" fill="#9aa4ae" stroke="#2a2e33" stroke-width="1"/>' +
    rod(306, 138, 302, 114, 1.8, '#d9dee4') + rod(342, 138, 346, 114, 1.8, '#d9dee4') +
    rod(310, 152, 306, 166, 1.8, '#b9c2cc') + rod(338, 152, 342, 166, 1.8, '#b9c2cc') +
    // betétrajz
    '<rect x="470" y="300" width="380" height="250" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.6"/>' +
    txt(482, 320, 'Tányérkapcsoló: így vezérel a pilóta', 'lbl', ' font-size="12"') +
    swash(570, 330, 0, 18, 'kollektív: a lemez emelkedik', 'mindkét lapát szöge nő') +
    swash(756, 330, 12, 0, 'ciklikus: a lemez megdől', 'a lapátszög körben változik');

  /* ---------- 2. Rotoragy ---------- */
  var rotoragy = '<path d="M300 102 L348 102 L352 116 L296 116 Z" fill="url(#hk-steel)" stroke="#2a2e33" stroke-width="1.3"/>' +
    '<rect x="284" y="104" width="18" height="10" rx="3" fill="#6b7380" stroke="#1d2024"/>' +
    '<rect x="346" y="104" width="18" height="10" rx="3" fill="#6b7380" stroke="#1d2024"/>' +
    '<circle cx="324" cy="98" r="6" fill="#9aa4ae" stroke="#2a2e33"/>' + bolt(310, 109) + bolt(338, 109);

  /* ---------- 1. Főrotor lapátjai ---------- */
  var forotor = '<path d="M286 106 L60 113 C46 114 40 118 44 121 L286 114 Z" fill="url(#hk-blade)" stroke="#0b0d0f" stroke-width="1"/>' +
    '<path d="M362 106 L600 100 C612 100 618 104 614 107 L362 114 Z" fill="url(#hk-blade)" stroke="#0b0d0f" stroke-width="1"/>' +
    '<path d="M44 121 L62 120 L60 113 C50 114 44 117 44 121 Z" fill="#f2b81c"/>' +
    '<path d="M614 107 L598 108 L600 100 C608 100 614 103 614 107 Z" fill="#f2b81c"/>' +
    '<path d="M280 108 L70 114 M370 108 L590 102" stroke="rgba(255,255,255,.28)" stroke-width="1.4"' + NS + '/>';

  /* ---------- 10–12. Kezelőszervek ---------- */
  var ciklikus = '<path d="M206 318 L234 318 L230 308 L210 308 Z" fill="#1d2024"/>' +
    '<path d="M220 310 L226 262" stroke="#15181b" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M220 310 L226 262" stroke="#6b7380" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="220" y="246" width="12" height="20" rx="4" fill="#2a2e33" stroke="#000" stroke-width=".8"/>' +
    '<circle cx="228" cy="250" r="2" fill="#d64545"' + NS + '/>';
  var kollektiv = '<circle cx="292" cy="316" r="5" fill="#6b7380" stroke="#111"/>' +
    '<path d="M292 316 L246 296" stroke="#15181b" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M292 316 L246 296" stroke="#9aa4ae" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M258 301 L240 293" stroke="#1d2024" stroke-width="9" stroke-linecap="round"/>' +
    '<path d="M250 297 L244 294" stroke="#d64545" stroke-width="3" stroke-linecap="round"' + NS + '/>';
  var pedalok = '<path d="M156 318 L164 292" stroke="#15181b" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M174 318 L180 296" stroke="#15181b" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="158" y="284" width="14" height="10" rx="2" fill="#4a5058" stroke="#111" transform="rotate(-20 165 289)"/>' +
    '<rect x="176" y="290" width="14" height="10" rx="2" fill="#5d6672" stroke="#111" transform="rotate(-20 183 295)"/>';

  /* ---------- 13. Csúszótalp ---------- */
  var talp = '<path d="M134 368 C140 378 150 380 162 380 L440 380" fill="none" stroke="#1d2024" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M134 368 C140 378 150 380 162 380 L440 380" fill="none" stroke="url(#hk-steel)" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M150 362 C156 370 164 372 176 372 L452 372" fill="none" stroke="#3a3f46" stroke-width="5" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M196 334 C192 350 188 366 190 380 M374 334 C380 350 384 366 384 380" fill="none" stroke="#1d2024" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M196 334 C192 350 188 366 190 380 M374 334 C380 350 384 366 384 380" fill="none" stroke="url(#hk-steel)" stroke-width="5" stroke-linecap="round"/>';

  var overlay =
    otx(40, 96, 'főrotor', 'start') + lead(80, 100, 120, 112) +
    otx(498, 140, 'kipufogó', 'start', 10.5) + lead(512, 144, 494, 158) +
    otx(560, 182, 'farokgerenda', 'middle', 10.5) +
    otx(796, 154, 'farok-', 'start', 10.5) + otx(796, 167, 'rotor', 'start', 10.5) + lead(794, 164, 768, 166) +
    otx(470, 270, 'vízszintes vezérsík', 'start', 10.5) + lead(560, 262, 652, 236) +
    otx(222, 240, 'ciklikus', 'end', 10.5) +
    otx(262, 352, 'kollektív kar', 'start', 10.5) + lead(262, 348, 252, 302) +
    otx(116, 352, 'pedálok', 'start', 10.5) + lead(146, 342, 164, 306) +
    otx(392, 408, 'csúszótalp', 'start', 10.5);

  STUDIE.addModel({
    id: 'helikopter',
    title: 'Helikopter',
    icon: '🚁',
    color: '#e2452b',
    category: 'Járművek',
    keywords: 'helikopter forgószárnyas főrotor rotorlapát rotoragy tányérkapcsoló ciklikus kollektív botkormány pedál farokrotor nyomaték-kiegyenlítés farokgerenda gázturbina turbótengelyes hajtómű reduktor faroktengely csúszótalp lebegés autorotáció felhajtóerő állásszög Sikorsky Cierva Cornu Asboth autogiro helicopter rotor swashplate cyclic collective tail rotor autorotation hover',
    summary: 'A helikopter forgó szárnyakkal – a főrotor lapátjaival – állítja elő a felhajtóerőt, ezért helyből fel tud szállni, és egy helyben lebeghet. A pilóta a lapátok szögét állítja: a kollektív karral emelkedik vagy süllyed, a ciklikus botkormánnyal megdönti a rotort, a pedálokkal a farokrotoron át fordul.',
    scale: 'egy könnyű helikopter kb. 10–12 m hosszú (rotorral), a főrotor átmérője kb. 8–11 m, felszálló tömege kb. 1,5–2,5 tonna',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A repülőgép szárnya csak akkor ad felhajtóerőt, ha a gép gyorsan előre halad. A helikopter ehelyett a **szárnyait forgatja**: a főrotor lapátjai keskeny, hosszú szárnyak, amelyek percenként több százszor körbefordulnak, így a gép **egy helyben is lebeghet**.\n\nA pilóta három kezelőszervvel irányít: a **kollektív karral** minden lapát szögét egyszerre növeli (emelkedés) vagy csökkenti (süllyedés); a **ciklikus botkormánnyal** megdönti a forgó rotorkorongot, és arra repül a gép, amerre a korong dől; a **pedálokkal** a **farokrotor** tolóerejét állítja, és így fordul jobbra-balra.\n\nA farokrotor nélkül a törzs a rotorral ellenkező irányba pörögne – ezt mutatja a bal alsó felülnézeti ábra. ⚠ Forgó rotor közelébe soha ne menj, és csak a személyzet jelzésére közelíts egy helikopterhez!',
    parts: [
      {
        id: 'forotor', z: 6, name: 'Főrotor lapátjai', svg: forotor, explode: [0, -30], badge: [170, 96], en: 'main rotor blades',
        terms: ['fizika-bsc/impulzusmomentum'],
        lesson: 'fizika/newton',
        what: 'Hosszú, keskeny, **szárnyprofilú lapátok** – a helikopter valódi szárnyai. Forgás közben a levegő a profil fölött és alatt eltérően áramlik, és a lapát a levegőt **lefelé löki**. Newton III. törvénye szerint a levegő ugyanakkora erővel felfelé tolja a lapátot – ez a **felhajtóerő**. Minél nagyobb a lapát **állásszöge** és a forgás sebessége, annál nagyobb a felhajtóerő. A lapátvégek sárgára festve jól láthatók.',
        madeOf: 'Ma főleg **szálerősített kompozitból** (üveg- vagy szénszál műgyantában), belül könnyű habbal vagy méhsejtszerkezettel; a belépőélen kopásálló fém védőcsík van. Régen fából, majd alumíniumból készültek.',
        how: 'A lapátokat formában rétegezik és sütik ki, majd egyenként kiegyensúlyozzák. A lapátok tömegének és alakjának szinte pontosan egyformának kell lennie, különben a rotor rázkódik – ezt a karbantartók rendszeresen be is állítják („tracking”, „balancing”).',
        uni: 'A lebegéshez szükséges ideális teljesítmény az impulzus- (sugár-) elmélet szerint `P = T^(3/2) / √(2ρA)`, ahol T a tolóerő (lebegésben = mg), A a rotorkorong területe – ezért nagy átmérőjű, kis terhelésű korong a gazdaságos. A lapátvég sebessége (kb. 200 m/s) nem közelítheti meg a hangsebességet; előrerepülésben a haladó lapát végének sebessége összeadódik, a hátráló lapáté csökken. Ezt az aszimmetriát a csapkodó (flapping) mozgás és a ciklikus lapátszög egyenlíti ki; a hátráló lapát átesése korlátozza a hagyományos helikopterek sebességét.',
        fact: 'Lebegésben a lapátok kissé felfelé hajlanak (kúpszög), mert a felhajtóerő felfelé húzza, a centrifugális hatás pedig kifelé feszíti őket – a kettő egyensúlya adja a „kúp” alakot.'
      },
      {
        id: 'rotoragy', z: 7, name: 'Rotoragy', svg: rotoragy, explode: [0, -20], badge: [324, 80], en: 'main rotor hub',
        what: 'A rotortengely tetején ülő, rendkívül erős szerkezet, amely a lapátokat a tengelyhez rögzíti. **Csuklókkal** vagy rugalmas elemekkel úgy tartja őket, hogy a lapátok a hossztengelyük körül **elfordulhassanak** (szögállítás), és kissé fel-le **csapkodhassanak**. A lapátokra ható hatalmas erők – a felhajtóerő és a forgásból adódó húzóerő – mind itt találkoznak.',
        madeOf: 'Nagy szilárdságú **titánból** vagy acélból, egyre gyakrabban kompozitból; a csuklók helyén sok modern gépen rugalmas, elasztomer csapágyak vannak.',
        how: 'A forgó lapátokat a centrifugális hatás erősen kifelé húzza – egy-egy lapátnál ez több tonnányi erő is lehet. Ezt az erőt a rotoragy veszi fel, ezért kovácsolt, gondosan ellenőrzött darab.',
        uni: 'Rotoragy-típusok: teljesen csuklós (flap-, lead-lag- és pitch-csukló), billenő (teetering, kétlapátos gépeken, pl. Robinson, Bell 206) és csuklómentes/csapágymentes (hingeless/bearingless, rugalmas kompozit elemekkel). Az ólom-késés (lead-lag) mozgást a Coriolis-hatás okozza a csapkodás közben; ezt lengéscsillapítók tompítják, különben veszélyes „földrezonancia” alakulhat ki.',
        fact: 'A rotoragy tetejét a pilóták néha tréfásan „Jézus-anyának” hívják (Jesus nut) – arra utalva, hogy ha ez az anya meglazulna, már csak imádkozni lehetne.'
      },
      {
        id: 'tanyer', z: 5, name: 'Tányérkapcsoló', svg: tanyer, explode: [0, -8], badge: [836, 318], en: 'swashplate',
        terms: ['mechanika/merev-test'],
        what: 'Ez a helikopter „ügyes keze”. Két egymáson elcsúszó lemezből áll: az alsó **nem forog**, és a pilóta karjaihoz kapcsolódik, a felső **a rotorral együtt forog**, és rudakkal a lapátok szögét állítja. Ha a pilóta a **kollektív kart** húzza, az egész lemez felemelkedik, és **minden lapát** szöge egyszerre nő. Ha a **ciklikus botot** mozdítja, a lemez **megdől**: a forgó lapát szöge körbefordulás közben változik – az egyik oldalon nagyobb, a másikon kisebb –, ezért a rotorkorong megdől, és a gép arra indul el.',
        madeOf: 'Acél- és alumíniumötvözet lemezekből, köztük nagy golyóscsapággyal; a lapátszögállító rudak gömbcsuklókkal kapcsolódnak.',
        how: 'A pilóta karjait a legtöbb gépen **hidraulikus szervók** segítik, amelyek a tányérkapcsoló alá három ponton kapcsolódnak – így könnyű a kormányzás.',
        uni: 'A lapátszög a azimutszög (ψ) függvényében: `θ(ψ) = θ₀ + θ₁c·cos ψ + θ₁s·sin ψ` – θ₀ a kollektív, θ₁c és θ₁s a ciklikus tagok. A rotor mint pörgettyű miatt a csapkodás válasza kb. 90°-kal késik a ciklikus bemenethez képest (giroszkópos precesszió jellegű fáziskésés), ezért a tényleges szögállítást a kívánt dőlésirányhoz képest elforgatva vezetik be.',
        fact: 'A legtöbb vezérlési elvet már az 1900-as évek elején kitalálták, de megbízható tányérkapcsolót csak az 1930–40-es évekre sikerült építeni – ez kellett ahhoz, hogy a helikopter jól irányítható legyen.'
      },
      {
        id: 'reduktor', z: 4, name: 'Fő reduktor és rotortengely', svg: reduktor, explode: [0, -4], badge: [292, 172], en: 'main gearbox (transmission) and rotor mast',
        terms: ['mechanika/nyomatek'],
        what: 'A hajtómű tengelye percenként több ezerszer fordul, a főrotor viszont csak néhány százszor. A **fő reduktor** fogaskerekei **lelassítják** a forgást, és közben **megnövelik a forgatónyomatékot**, majd a függőleges **rotortengelyen** a rotorhoz vezetik. Egy kihajtás innen hajtja a faroktengelyt is.',
        madeOf: 'Edzett **acél fogaskerekekből** (gyakran bolygóműves fokozattal), könnyűfém házban, saját olajkenéssel és -hűtéssel.',
        how: 'A reduktorba **szabadonfutó** is kerül: ha a hajtómű leáll, a rotor tovább foroghat, és a gép **autorotációval** biztonságosan le tud szállni.',
        uni: 'Teljesítmény = nyomaték × szögsebesség (`P = M·ω`): azonos teljesítménynél a tizedére lassított tengely kb. tízszeres nyomatékot ad (a veszteségeket leszámítva). A főreduktor a helikopter egyik legkritikusabb eleme; állapotát rezgésdiagnosztikával és az olajban lévő fémrészecskék figyelésével (chip detector) követik.',
        fact: 'A rotortengely tartja az egész helikoptert: repülés közben a gép teljes súlya ezen a tengelyen „lóg” a forgó rotoron.'
      },
      {
        id: 'hajtomu', z: 4, name: 'Gázturbinás hajtómű', svg: hajtomu, explode: [18, -16], badge: [414, 176], en: 'turboshaft engine',
        link: 'hajtomu',
        lesson: 'fizika/energia-munka',
        what: 'A legtöbb mai helikopter hajtóműve egy **gázturbina** (turbótengelyes hajtómű): beszívja a levegőt, összesűríti, üzemanyagot (kerozint) éget el benne, és a forró gáz **turbinát forgat**. A sugárhajtású repülőgépekkel ellentétben itt nem a kiáramló gáz tolja a gépet, hanem a turbina egy **tengelyt** forgat, és az hajtja a rotorokat. A forró gáz a **kipufogón** távozik.',
        madeOf: 'Kompresszor- és turbinakerekekből, égőtérből; a forró részek **hőálló nikkelötvözetből** készülnek, a ház könnyűfémből.',
        how: 'Kis helikopterekben **dugattyús motor** is lehet (mint egy autóban), de a gázturbina sokkal könnyebb ugyanakkora teljesítményhez. A hajtómű teljesítményét egy elektronika (vagy régebben mechanikus szabályzó) úgy szabályozza, hogy a rotor fordulatszáma mindig közel állandó maradjon.',
        uni: 'A turbótengelyes hajtómű Brayton-körfolyamaton működik: a gázgenerátor (kompresszor + égőtér + gázgenerátor-turbina) mögött egy mechanikusan független szabadturbina (power turbine) hajtja a kihajtó tengelyt. Így a rotor fordulatszáma a gázgenerátor fordulatától függetlenül tartható. A teljesítmény-tömeg arány jellemzően több kW/kg, nagyobb, mint a dugattyús motoroké.',
        fact: 'Az első gázturbinás helikopter 1951-ben repült; a gázturbina sokkal könnyebb volt a korábbi dugattyús motoroknál, így a helikopterek többet tudtak szállítani.'
      },
      {
        id: 'faroktengely', z: 3, name: 'Faroktengely', svg: faroktengely, explode: [0, -14], badge: [600, 204], en: 'tail rotor drive shaft',
        what: 'Hosszú, vékony **hajtótengely**, amely a fő reduktortól a farokgerenda tetején végigfutva a **farokrotort** hajtja. Több darabból áll, és csapágyak tartják, hogy ne rezegjen. A végén egy kis **szöghajtómű** 90°-ban elfordítja a forgást a farokrotor felé.',
        madeOf: 'Vékony falú **alumínium-** vagy acélcsövekből, rugalmas tengelykapcsolókkal és golyóscsapágyakkal.',
        how: 'A farokrotort mindig a főrotorral együtt, állandó áttétellel hajtja – akkor is, ha a motor leáll –, így autorotáció közben is lehet kormányozni.',
        uni: 'A hosszú, karcsú tengely kritikus fordulatszám körül rezonanciába jöhet; a megtámasztások távolságát úgy választják meg, hogy az üzemi fordulatszám messze essen a sajátfrekvenciáktól (szub- vagy szuperkritikus tengely).',
        fact: 'Ha a faroktengely eltörik, a törzs forogni kezd – ezért a pilóták begyakorolják, hogyan szálljanak le „farokrotor nélkül”, például autorotációban.'
      },
      {
        id: 'farokrotor', z: 5, name: 'Farokrotor', svg: farokrotor, explode: [26, 0], badge: [782, 214], en: 'tail rotor (anti-torque rotor)',
        terms: ['mechanika/nyomatek', 'mechanika/perdulet'],
        lesson: 'fizika/newton',
        what: 'Kis, oldalra fújó légcsavar a farok végén. Amikor a motor a főrotort forgatja, a törzset az ellenkező irányba igyekszik elforgatni (hatás–ellenhatás). A farokrotor **oldalirányú tolóereje** ezt kiegyenlíti, és mivel messze van a rotortengelytől, kis erővel is nagy forgatóhatást ad. A **pedálokkal** a pilóta a lapátok szögét állítja: így tudja jobbra vagy balra fordítani a gép orrát.',
        madeOf: 'Kompozit vagy alumínium lapátokból, saját kis rotoragyon, szögállító mechanizmussal.',
        how: 'Vannak helikopterek farokrotor nélkül is: a **koaxiális** gépeken két, ellentétesen forgó főrotor van egymás fölött, a **tandem** gépeken kettő egymás mögött. Egyes típusokon a farokrotor egy burkolatba épített sokszárnyú légcsavar (fenestron).',
        uni: 'A farokrotor nyomatékegyensúlya: `T_tr · l_tr = M_rotor = P / Ω`, ahol l_tr a farokrotor karja. A farokrotor a teljes teljesítmény kb. 10–15%-át is elviheti lebegésben. A pedálok forgatónyomatéka a lebegés irányától, a széltől és a teljesítménytől függ; erős oldalszélben előfordulhat a farokrotor hatékonyságvesztése (LTE).',
        fact: 'A farokrotor lapátjai sokkal kisebbek, de jóval gyorsabban forognak, mint a főrotoréi – egy könnyű helikopteren kb. ötször-hétszer gyorsabban.'
      },
      {
        id: 'farok', z: 2, name: 'Farokgerenda és vezérsíkok', svg: farok, explode: [14, 0], badge: [690, 252], en: 'tail boom, vertical fin and horizontal stabilizer',
        what: 'A **farokgerenda** hosszú karként a törzstől távol tartja a farokrotort – minél hosszabb, annál kisebb tolóerő kell a nyomaték kiegyenlítéséhez. A **függőleges vezérsík** előrerepülésben a széliránykakashoz hasonlóan egyenesben tartja a gépet, és tehermentesíti a farokrotort. A **vízszintes vezérsík** előrerepülésben a gép orrának bólintását csillapítja.',
        madeOf: 'Könnyű **alumínium** héjszerkezetből (bordák és szegecselt lemezek) vagy kompozitból.',
        how: 'A farokgerenda belsejében vagy tetején fut a faroktengely és a vezetékek. A végén lévő kis „talp” megvédi a farokrotort, ha a pilóta leszálláskor túl hátra billentené a gépet.',
        uni: 'A vízszintes vezérsík a rotor leáramlásába kerül; lebegésről előrerepülésre váltáskor a leáramlás iránya változik, ami bólintó nyomatékot okoz (pitch-up) – ezért a vezérsík helyzetét és szögét gondosan hangolják, néha mozgatható is.',
        fact: 'A farokrotor forgó lapátjai alig láthatók – a földi személyzet számára ez az egyik legveszélyesebb rész, ezért élénk színű csíkokkal festik.'
      },
      {
        id: 'kabin', z: 1, name: 'Kabin és törzs', svg: kabin, explode: [0, 0], badge: [140, 236], en: 'cockpit and fuselage',
        what: 'A helikopter „teste”: elöl a **pilótafülke** nagy, buborékszerű üvegezéssel, hogy a pilóta lefelé és oldalra is jól lásson (leszálláskor ez nagyon fontos), mögötte az utastér vagy a raktér. A törzs tetején ül a hajtómű és a reduktor, alján a csúszótalp. A rajzon az ajtó le van véve, így látszik az ülés és a kezelőszervek.',
        madeOf: '**Alumínium**ötvözet vázból és borításból, egyre több kompozit elemmel; az üvegezés átlátszó **polikarbonát** vagy akrilüveg.',
        how: 'A törzs vázát a rotor és a futómű rögzítési pontjainál erősítik meg a legjobban; a padlóban és a tető alatt futnak a vezérlőrudak és a vezetékek.',
        uni: 'A sárkányszerkezetet a rotor periodikus gerjesztése (a lapátszám-szorosaként jelentkező, „N/rev” rezgés) terheli; a sajátfrekvenciákat el kell hangolni ezektől, és rezgéscsillapítókat, rezgéselnyelőket alkalmaznak. Ütközésre (crashworthiness) a szerkezetet és az üléseket energiaelnyelőre tervezik.',
        fact: 'A mentőhelikopterek a balesetek helyszínén szinte bárhol le tudnak szállni – ezért életmentők ott, ahol a mentőautó lassan érne oda.'
      },
      {
        id: 'ciklikus', z: 3, name: 'Ciklikus botkormány', svg: ciklikus, explode: [0, 12], badge: [206, 282], en: 'cyclic stick',
        what: 'A pilóta lábai között álló **botkormány**. Ha előre tolja, a tányérkapcsoló előre dől, vele a forgó **rotorkorong is előre dől**, és a gép előre repül. Oldalra vagy hátra ugyanígy: a gép arra mozdul, amerre a botot dönti. Azért „ciklikus”, mert a lapátok szöge minden körbefordulás (ciklus) alatt egyszer nő és egyszer csökken.',
        madeOf: 'Fém rúdból, a markolaton kapcsolókkal (rádió, robotpilóta, csörlő stb.).',
        how: 'Lebegésben a pilóta a ciklikus bottal folyamatosan, apró mozdulatokkal korrigál – a helikopter magától nem marad egy helyben, ezért a lebegés tanulása a legnehezebb rész.',
        uni: 'A ciklikus bemenet a rotorkorong síkját (tip-path plane) dönti meg; a tolóerő-vektor vízszintes komponense gyorsítja a gépet. A helikopter alapvetően dinamikusan instabil (lebegésben lassan növekvő lengések), ezért a modern gépeken stabilitásnövelő rendszer (SAS) és robotpilóta segít.',
        fact: 'A lebegést a pilóták gyakran ahhoz hasonlítják, mintha egy labdán próbálnának egyensúlyozni – minden kezelőszerv mozdulata hat a többire is.'
      },
      {
        id: 'kollektiv', z: 3, name: 'Kollektív kar', svg: kollektiv, explode: [0, 12], badge: [282, 290], en: 'collective lever (with twist-grip throttle)',
        what: 'A pilóta bal keze mellett lévő, felfelé húzható **kar**. Ha felhúzza, a tányérkapcsoló felemelkedik, és **az összes lapát** szöge egyszerre („kollektíven”) megnő: nagyobb lesz a felhajtóerő, a gép **emelkedik**. Lenyomva a lapátszög csökken, a gép **süllyed**. Mivel nagyobb lapátszöghöz több teljesítmény kell, a karon gyakran **gázmarkolat** is van.',
        madeOf: 'Fém karból, forgatható gázmarkolattal és kapcsolókkal; súrlódófék tartja a beállított helyzetben.',
        how: 'Ha a motor leáll, a pilóta azonnal lenyomja a kollektív kart: így a lapátok szöge lecsökken, és a felfelé áramló levegő tovább forgatja a rotort – ez az **autorotáció**. Közvetlenül a talaj fölött a kart felhúzva a rotor lendületét felhasználva puhán leszáll.',
        uni: 'A kollektív lapátszög növelése növeli a tolóerőt és az indukált teljesítményt is; a hajtómű-szabályzó (governor, FADEC) a megnövekedett terhelést érzékelve teljesítményt ad, hogy a rotor fordulatszáma állandó maradjon. Autorotációban a rotor a leszálló áramlásból nyer energiát; a lebegés és a talajhatás (ground effect) teljesítményigénye eltér.',
        fact: 'Autorotációt minden helikopterpilóta-tanuló gyakorol: ez az a manőver, amellyel motorhiba után is biztonságosan földet lehet érni.'
      },
      {
        id: 'pedalok', z: 3, name: 'Lábpedálok', svg: pedalok, explode: [-10, 10], badge: [190, 312], en: 'anti-torque pedals',
        what: 'Két **pedál** a pilóta lába előtt. Ezekkel a **farokrotor** lapátjainak szögét állítja: a bal pedál lenyomására a gép orra balra, a jobbéra jobbra fordul. Lebegésben a pilóta a pedálokkal tartja a gépet egy irányban, mert minden teljesítményváltoztatás a törzset is elfordítaná.',
        madeOf: 'Fém pedálokból, amelyeket rudak vagy drótkötelek kötnek a farokrotor szögállító mechanizmusához.',
        how: 'Amikor a pilóta felhúzza a kollektív kart, több teljesítmény kell a főrotornak, így nagyobb lesz a törzsre ható ellennyomaték is – ezért ilyenkor a pedállal is korrigálnia kell. A kezelőszervek tehát mind „összedolgoznak”.',
        uni: 'A pedálbemenet a farokrotor kollektív lapátszögét változtatja (a farokrotornak nincs ciklikus vezérlése). A lebegésbeli irányegyensúly és a kollektív–pedál csatolás miatt sok gépen a két bemenetet mechanikusan vagy elektronikusan összekapcsolják.',
        fact: 'A repülőgépeken is vannak pedálok (oldalkormány), de ott sokkal ritkábban kell használni őket, mint egy lebegő helikopterben.'
      },
      {
        id: 'talp', z: 1, name: 'Csúszótalp', svg: talp, explode: [0, 22], badge: [300, 372], en: 'skid landing gear',
        what: 'Két hosszú, hajlított **csőtalp**, amelyen a helikopter áll. Egyszerű, könnyű, és szinte bármilyen talajon – füvön, havon, sziklán – megáll. Leszálláskor a keresztcsövek kissé **rugalmasan meghajlanak**, és csillapítják az ütést. Nagyobb helikoptereken kerekes futómű van, sokszor behúzható.',
        madeOf: 'Hajlított **alumíniumcsövekből**; a talpak alján kopásálló acél csúszólemezekkel. Vízre szálláshoz felfújható úszók is szerelhetők rá.',
        how: 'A csúszótalpas helikoptert a földön külön kerekekkel (földi szállítókerék) vagy kis vontatóval mozgatják.',
        uni: 'A talp keresztcsövei rugóként és – képlékeny alakváltozással – energiaelnyelőként működnek kemény leszálláskor. A futómű merevsége és a rotor lengései közötti csatolás okozhatja a veszélyes földrezonanciát a csuklós rotorú gépeken.',
        fact: 'Hóban a csúszótalp előnyös: nem süllyed be annyira, mint egy kerék, mert nagyobb felületen oszlik el a súly.'
      },
      {
        id: 'tartaly', z: 2, name: 'Üzemanyagtartály', svg: tartaly, explode: [0, 12], badge: [376, 300], en: 'fuel tank',
        what: 'A **kerozint** (repülőgép-üzemanyagot) tároló tartály a kabin mögött, a padló alatt, közel a gép **súlypontjához**. Így ahogy fogy az üzemanyag, a gép egyensúlya alig változik. Egy könnyű helikopter tartálya néhány száz litert fogad be, ez kb. 2–3 órás repüléshez elég.',
        madeOf: 'Ütésálló, rugalmas **gumiszerű tartályból** vagy műanyagból, amely baleset esetén sem reped könnyen szét.',
        how: 'A tartályból szivattyú és szűrő juttatja az üzemanyagot a hajtóműbe. A pilóta a műszerfalon mindig látja, mennyi maradt, és kötelezően tartalékkal kell leszállnia.',
        uni: 'A modern katonai és sok polgári helikopter ütésálló üzemanyag-rendszert (crash-resistant fuel system) használ, önzáró csatlakozókkal; ez jelentősen csökkenti a baleset utáni tűz esélyét. A súlypont hossz- és keresztirányú helyzete a rotortengelyhez képest szűk határok közt kell legyen, különben a ciklikus vezérlés tartaléka elfogyhat.',
        fact: 'A helikopter rakományt is vihet a törzse alá akasztva, kötélen – ilyenkor a súlypont-számítást is újra kell gondolni.'
      }
    ],
    uni: {
      text: 'A helikopter aerodinamikája a forgószárnyakon alapul. **Lebegésben** a rotor egy aktuátorkorongként leírható: a sugárelmélet szerint a tolóerő `T = 2ρA·v_i²` (v_i az indukált sebesség), az ideális teljesítmény `P_i = T·v_i = T^(3/2)/√(2ρA)`. A valós rotor hatékonyságát a **figure of merit** (FM ≈ 0,7–0,8) jellemzi; a lapátelem-elmélet (BEMT) a lapát mentén integrálja a profilerőket.\n\n**Előrerepülés:** a haladó és a hátráló lapát relatív sebessége eltér (`V_tip ± V`), ezért a felhajtóerő-aszimmetriát a lapátok csapkodása és a ciklikus lapátszög egyenlíti ki. A sebességhatárt a hátráló lapát átesése és a haladó lapátvég kompresszibilitási hatásai szabják meg (előrehaladási arány μ = V/ΩR).\n\n**Vezérlés:** a lapátszög `θ = θ₀ + θ₁c cos ψ + θ₁s sin ψ`; a csapkodás válasza a rotor pörgettyűszerű viselkedése miatt fáziskéséssel jelentkezik. A nyomatékegyensúlyt farokrotor, koaxiális vagy tandem elrendezés, illetve NOTAR rendszer biztosítja. **Autorotációban** a rotor a felfelé átáramló levegőből nyer energiát; a biztonságos autorotáció a magasság–sebesség diagram („dead man’s curve”) által tiltott tartományon kívül lehetséges.',
      terms: ['fizika-bsc/impulzusmomentum', 'mechanika/perdulet', 'mechanika/nyomatek', 'fizika-bsc/tehetetlensegi-nyomatek']
    },
    steps: [
      { icon: '🔥', title: '1. Indul a hajtómű', text: 'A pilóta elindítja a **gázturbinás hajtóművet**. A forgás a **fő reduktoron** át a **rotortengelyre**, a **faroktengelyen** át a **farokrotorra** jut.', parts: ['hajtomu', 'tartaly', 'reduktor', 'faroktengely'] },
      { icon: '🌀', title: '2. Felpörög a rotor', when: 'kb. 1–2 perc', text: 'A **főrotor** lapátjai a lehető legkisebb szögben állnak, így alig adnak felhajtóerőt, amíg el nem érik az üzemi fordulatszámot.', parts: ['forotor', 'rotoragy'] },
      { icon: '⬆️', title: '3. Felszállás a kollektívvel', text: 'A pilóta lassan felhúzza a **kollektív kart**: a **tányérkapcsoló** felemelkedik, minden lapát szöge nő, és a gép felemelkedik a **csúszótalpról**.', parts: ['kollektiv', 'tanyer', 'talp'] },
      { icon: '↔️', title: '4. Irány tartása pedállal', text: 'Több teljesítménynél a törzs jobban fordulna. A **pedálokkal** a pilóta a **farokrotor** tolóerejét állítja, és egyenesben tartja a gépet.', parts: ['pedalok', 'farokrotor'] },
      { icon: '🕹️', title: '5. Előre a ciklikussal', text: 'A **ciklikus botot** előre tolva a tányérkapcsoló és a rotorkorong előre dől: a gép gyorsít és előre repül. A **vezérsíkok** stabilizálják.', parts: ['ciklikus', 'tanyer', 'farok'] },
      { icon: '🛬', title: '6. Leszállás', text: 'A pilóta lelassít, lebegésbe vált, majd a **kollektív kar** lassú leengedésével óvatosan leteszi a gépet. A **kabinból** jól látja a leszállóhelyet.', parts: ['kollektiv', 'kabin', 'talp'] },
      { icon: '🍃', title: '7. Ha leáll a motor: autorotáció', text: 'A szabadonfutó leválasztja a hajtóművet, a pilóta lenyomja a kollektívet. A felfelé áramló levegő forgásban tartja a **főrotort**, és a gép siklórepülésben ereszkedik; a földet érés előtt a kart felhúzva fékez.', parts: ['forotor', 'reduktor', 'kollektiv'] }
    ],
    history: [
      { year: '1480-as évek', text: 'Leonardo **da Vinci** felrajzol egy csavar alakú „légcsavaros” szerkezetet – repülni nem tudott volna, de az ötlet a forgó szárnyé.' },
      { year: '1907', text: 'A francia Paul **Cornu** gépe néhány másodpercre a levegőbe emelkedik pilótával – az első szabad helikopterrepülések egyike, bár irányítani még alig lehetett.' },
      { year: '1923', text: 'Juan **de la Cierva** spanyol mérnök autogirója repül: a szabadon forgó rotor csapkodó csuklói a későbbi helikoptereket is megalapozzák.' },
      { year: '1928', text: '**Asboth Oszkár** magyar mérnök ellentétes forgású rotoros gépei Budapesten rövid, függőleges felszállásokat végeznek – a stabil irányítást azonban még nem sikerült megoldani.' },
      { year: '1936', text: 'Németországban repül a **Focke-Wulf Fw 61**, az első igazán jól irányítható helikopter (két, oldalt elhelyezett rotorral).' },
      { year: '1939–1942', text: 'Igor **Sikorsky** VS-300-as gépe megmutatja az **egy főrotor + farokrotor** elrendezést, amely máig a legelterjedtebb; az R-4 lesz az első sorozatban gyártott helikopter.' },
      { year: '1946', text: 'Az amerikai **Bell 47** az első polgári célra engedélyezett helikopter.' },
      { year: '1950-es évek', text: 'Megjelennek a **gázturbinás** helikopterek: sokkal könnyebb hajtóművel többet tudnak szállítani; elterjednek a mentő- és a hegyimentő-helikopterek.' }
    ],
    quiz: [
      { q: 'Mi adja a helikopter felhajtóerejét?', options: ['A forgó főrotor lapátjai', 'A farokrotor oldalirányú tolása', 'A kipufogóból kiáramló gáz', 'A törzs alatti csúszótalp'], answer: 0, explain: 'A főrotor lapátjai forgó szárnyak: a levegőt lefelé lökik, így felhajtóerő keletkezik.' },
      { q: 'Mire való a farokrotor?', options: ['Kiegyenlíti a törzs elfordulását', 'Felemeli a gép farkát lebegéskor', 'Hűti a hajtóművet repülés közben', 'Előre tolja a gépet nagy sebességnél'], answer: 0, explain: 'A főrotort forgató motor a törzset ellenkező irányba fordítaná; a farokrotor oldalirányú tolóereje ezt ellensúlyozza.' },
      { q: 'Mi történik, ha a pilóta felhúzza a kollektív kart?', options: ['Minden lapát szöge nő, és a gép emelkedik', 'A rotorkorong előre dől, és a gép előre gyorsít', 'A farokrotor leáll, és a gép megfordul', 'A hajtómű kikapcsol, és a gép süllyed'], answer: 0, explain: 'A kollektív kar a tányérkapcsolót emeli: az összes lapát szöge egyszerre nő, így nő a felhajtóerő.' },
      { q: 'Melyik kezelőszervvel dönti meg a pilóta a rotorkorongot, hogy előre repüljön?', options: ['A ciklikus botkormánnyal', 'A kollektív karral', 'A lábpedálokkal', 'A kollektív karon lévő gázmarkolattal'], answer: 0, explain: 'A ciklikus bot a tányérkapcsolót dönti meg, így a lapátszög körbeforgás közben változik, és a korong megdől.' },
      { q: 'Mit nevezünk autorotációnak?', options: ['A rotort a felfelé áramló levegő forgatja', 'A farokrotor magától visszafelé kezd forogni', 'A gép egy helyben körbe-körbe pörög', 'A pilóta robotpilótára kapcsol'], answer: 0, explain: 'Motorhiba esetén a szabadonfutó leválasztja a hajtóművet, és ereszkedés közben a levegő tartja forgásban a rotort – így biztonságosan le lehet szállni.' },
      { q: 'Miért van a hajtómű és a főrotor között reduktor?', options: ['Mert a rotor sokkal lassabban forog', 'Mert így kevesebb üzemanyag fogy el útközben', 'Mert a reduktor termeli az áramot', 'Mert így a farokrotor nem kell'], answer: 0, explain: 'A hajtómű tengelye percenként több ezerszer fordul, a főrotor csak néhány százszor; a reduktor lassít, és közben növeli a nyomatékot.' },
      { q: 'Melyik fizikai törvény magyarázza, miért fordulna el a törzs a főrotor forgásával szemben?', options: ['A hatás–ellenhatás törvénye', 'Az energiamegmaradás törvénye', 'Archimédész törvénye', 'Ohm törvénye'], answer: 0, explain: 'Newton III. törvénye: ha a motor forgatónyomatékkal hajtja a rotort, a rotor ugyanakkora, ellentétes nyomatékkal hat vissza a törzsre.' },
      { q: 'Mi a tányérkapcsoló feladata?', options: ['A pilóta mozdulatait a lapátszögre viszi', 'A rotor forgását lassítja le a felére', 'Az üzemanyagot osztja szét a hajtómű égőterében', 'A kabin ablakait párátlanítja'], answer: 0, explain: 'Az álló alsó lemezt a pilóta karjai mozgatják, a forgó felső lemez rudakon át a lapátok szögét állítja.' }
    ]
  });
})();
