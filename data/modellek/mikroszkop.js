/* Modell: iskolai fénymikroszkóp (egyenes tubusú, monokuláris, LED-es megvilágítással) – oldalnézet.
 * A fény alulról, a talpban lévő LED-től indul: kondenzor és rekesz → tárgylemez → objektív → tubus → okulár → szem
 * (sárga szaggatott vonal). Jobbra a látótér (festett hagymahártya), a nagyítás kiszámítása és a méretskála. */
(function () {
  var NS = ' pointer-events="none"';
  var shade = STUDIE.draw.shade;
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.45)" stroke-width=".8"' : extra) + '/>'; }
  function poly(pts, fill, extra) { return '<polygon points="' + pts.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ') + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.5)" stroke-width="1" stroke-linejoin="round"' : extra) + '/>'; }
  /* recézett forgatógomb oldalnézetből (kör, sugárirányú bordákkal) */
  function knob(cx, cy, r, col, n) {
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + col + '" stroke="#1d1f22" stroke-width="1.2"/>';
    for (var i = 0; i < n; i++) {
      var a = i / n * 2 * Math.PI;
      s += '<path d="M' + f(cx + (r - 1) * Math.cos(a)) + ' ' + f(cy + (r - 1) * Math.sin(a)) + ' L' + f(cx + (r - 5) * Math.cos(a)) + ' ' + f(cy + (r - 5) * Math.sin(a)) + '" stroke="' + shade(col, 0.55) + '" stroke-width="1.6"' + NS + '/>';
    }
    return s + '<circle cx="' + f(cx - r * 0.25) + '" cy="' + f(cy - r * 0.3) + '" r="' + f(r * 0.35) + '" fill="rgba(255,255,255,.18)"' + NS + '/>';
  }
  /* objektív: henger a revolvertől lefelé, színes gyűrűvel, keskenyedő véggel; rot = elforgatás a revolver középpontja körül */
  function objective(len, band, label, rot, op) {
    var x = 330, y0 = 238;
    var s = '<g transform="rotate(' + rot + ' 330 230)"' + (op ? ' opacity="' + op + '"' : '') + '>' +
      rect(x - 12, y0, 24, len, 'url(#mi-chrome)', ' stroke="#4a5058" stroke-width="1"') +
      rect(x - 12, y0 + len * 0.45, 24, 5, band, ' stroke="none"') +
      poly([[x - 12, y0 + len], [x + 12, y0 + len], [x + 7, y0 + len + 12], [x - 7, y0 + len + 12]], 'url(#mi-chrome)', ' stroke="#4a5058" stroke-width="1"') +
      rect(x - 5, y0 + len + 12, 10, 3, '#bfe3f5', ' stroke="#3f7fa6" stroke-width=".6"');
    if (label) s += '<text x="' + x + '" y="' + f(y0 + len * 0.3) + '" text-anchor="middle" font-family="sans-serif" font-size="7" font-weight="700" fill="#2a2e33"' + NS + '>' + label + '</text>';
    return s + '</g>';
  }

  var FOV = [690, 196], FR = 104;
  var defs = '<defs>' +
    '<linearGradient id="mi-body" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4f1ea"/><stop offset=".55" stop-color="#d9d3c6"/><stop offset="1" stop-color="#a9a293"/></linearGradient>' +
    '<linearGradient id="mi-body2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f1ea"/><stop offset="1" stop-color="#b9b2a3"/></linearGradient>' +
    '<linearGradient id="mi-chrome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a939c"/><stop offset=".35" stop-color="#eef2f6"/><stop offset="1" stop-color="#7d8792"/></linearGradient>' +
    '<linearGradient id="mi-dark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a5058"/><stop offset=".4" stop-color="#6b7380"/><stop offset="1" stop-color="#2a2e33"/></linearGradient>' +
    '<linearGradient id="mi-stage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5058"/><stop offset="1" stop-color="#1d2024"/></linearGradient>' +
    '<radialGradient id="mi-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffe680" stop-opacity=".7"/><stop offset="1" stop-color="#ffd54a" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="mi-fov" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff8df"/><stop offset=".85" stop-color="#f6e7b8"/><stop offset="1" stop-color="#cdb57a"/></radialGradient>' +
    '<clipPath id="mi-clip"><circle cx="' + FOV[0] + '" cy="' + FOV[1] + '" r="' + FR + '"/></clipPath>' +
    '</defs>';

  /* ---------- Háttér: cím, nagyítás-táblázat, méretskála ---------- */
  var backdrop = defs +
    txt(14, 24, 'Fénymikroszkóp – oldalnézet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'a sárga szaggatott vonal a fény útja', 'lbl-muted') +
    '<g' + NS + '><rect x="560" y="336" width="290" height="112" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(572, 356, 'Nagyítás = okulár × objektív', 'lbl', ' font-size="12"') +
    [['#d64545', '4×', '10 × 4 = 40×'], ['#e0b12d', '10×', '10 × 10 = 100×'], ['#3fb6e0', '40×', '10 × 40 = 400×'], ['#f4f4f4', '100×', '10 × 100 = 1000× (olajjal)']].map(function (r, i) {
      var y = 374 + i * 18;
      return '<rect x="574" y="' + (y - 9) + '" width="22" height="10" rx="2" fill="' + r[0] + '" stroke="#5d6672" stroke-width=".6"/>' + txt(602, y, r[1], 'lbl', ' font-size="11"') + txt(640, y, r[2], 'lbl-muted', ' font-size="11"');
    }).join('') + '</g>' +
    '<g' + NS + '><rect x="560" y="458" width="290" height="90" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(572, 477, 'Mekkorák? (1 µm = 0,001 mm)', 'lbl', ' font-size="12"') +
    txt(572, 494, 'növényi sejt: kb. 20–100 µm · látható', 'lbl-muted', ' font-size="11"') +
    txt(572, 509, 'baktérium: kb. 1–5 µm · nagy nagyítással', 'lbl-muted', ' font-size="11"') +
    txt(572, 524, 'a fénymikroszkóp határa: kb. 0,2 µm', 'lbl-muted', ' font-size="11"') +
    txt(572, 539, 'a legtöbb vírus ennél kisebb: nem látszik', 'lbl-muted', ' font-size="11"') + '</g>';

  /* ---------- 12. Állvány: talp és kar ---------- */
  var allvany = '<path d="M206 480 L474 480 Q486 480 486 492 L486 508 Q486 516 476 516 L204 516 Q194 516 194 508 L194 492 Q194 480 206 480 Z" fill="url(#mi-body2)" stroke="#6b6557" stroke-width="1.4"/>' +
    '<path d="M206 484 L470 484" stroke="rgba(255,255,255,.7)" stroke-width="2"' + NS + '/>' +
    '<path d="M450 480 C468 404 474 314 462 250 C454 206 424 168 378 142 L364 178 C398 198 420 226 428 262 C438 320 432 410 414 480 Z" fill="url(#mi-body)" stroke="#6b6557" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M452 420 C462 360 464 300 456 256" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linecap="round"' + NS + '/>' +
    rect(300, 136, 80, 46, 'url(#mi-body2)', ' stroke="#6b6557" stroke-width="1.4" rx="8"');               // fej (a tubus tartója)

  /* ---------- 9. Fényforrás (LED a talpban) ---------- */
  var feny = '<circle cx="330" cy="472" r="26" fill="url(#mi-glow)"' + NS + '/>' +
    rect(316, 470, 28, 10, '#d9d3c6', ' stroke="#6b6557" stroke-width="1"') +
    '<path d="M318 472 Q330 466 342 472" fill="#bfe3f5" stroke="#3f7fa6" stroke-width="1"/>' +
    rect(322, 482, 16, 8, '#f0f0f0', ' stroke="#6b6557" stroke-width=".8"') + '<circle cx="330" cy="486" r="3.5" fill="#fff6b0" stroke="#c9a14a" stroke-width=".8"/>' +
    knob(232, 498, 10, '#5d6672', 10) +
    '<text x="232" y="526" text-anchor="middle" font-family="sans-serif" font-size="7" fill="#6b6557"' + NS + '>fényerő</text>';

  /* ---------- 8. Rekesz (írisz) – a kondenzor alatt, karral ---------- */
  var irisz = rect(302, 394, 56, 8, '#3a3f46', ' stroke="#1d1f22" stroke-width=".8" rx="2"') +
    '<path d="M302 398 L282 404" stroke="#2a2e33" stroke-width="3" stroke-linecap="round"/><circle cx="280" cy="405" r="3.5" fill="#d64545" stroke="#5e1c16" stroke-width=".6"/>';

  /* ---------- 7. Kondenzor ---------- */
  var kondenzor = rect(308, 358, 44, 36, 'url(#mi-dark)', ' stroke="#1d1f22" stroke-width="1" rx="3"') +
    '<path d="M312 358 Q330 348 348 358 Z" fill="#bfe3f5" stroke="#3f7fa6" stroke-width="1"/>' +
    rect(352, 366, 66, 10, '#5d6672', ' stroke="#2a2e33" stroke-width=".8"') +
    knob(372, 396, 7, '#4a5058', 8);

  /* ---------- 5. Tárgyasztal ---------- */
  var targyasztal = poly([[232, 336], [430, 336], [440, 328], [242, 328]], '#3a3f46', ' stroke="#1d1f22" stroke-width="1"') +
    rect(232, 336, 198, 12, 'url(#mi-stage)', ' stroke="#1d1f22" stroke-width="1"') +
    '<ellipse cx="335" cy="332" rx="14" ry="2.6" fill="#fff6b0" opacity=".9"' + NS + '/>' +
    rect(410, 336, 34, 46, '#4a5058', ' stroke="#1d1f22" stroke-width="1"') +
    '<path d="M414 340 L414 378" stroke="#9aa4ae" stroke-width="2" stroke-dasharray="2 2"' + NS + '/>';

  /* ---------- 13. Tárgymozgató (kereszt-asztal) csavarjaival ---------- */
  var mozgato = rect(250, 324, 22, 6, '#9aa4ae', ' stroke="#3a3f46" stroke-width=".8"') +
    '<path d="M268 326 L292 322" stroke="#c3ccd5" stroke-width="3" stroke-linecap="round"/>' +
    rect(394, 324, 30, 6, '#9aa4ae', ' stroke="#3a3f46" stroke-width=".8"') +
    rect(400, 348, 6, 34, '#7d8792', ' stroke="#3a3f46" stroke-width=".6"') +
    knob(403, 390, 7, '#5d6672', 8) + knob(403, 408, 5, '#7d8792', 6);

  /* ---------- 6. Tárgylemez a preparátummal + a látótér ---------- */
  var targylemez = rect(266, 321, 128, 4, '#cfeaf7', ' stroke="#5d9cc2" stroke-width=".8" opacity=".95"') +
    rect(318, 319, 26, 2, '#e8f6fd', ' stroke="#5d9cc2" stroke-width=".5"') +
    '<ellipse cx="331" cy="321" rx="7" ry="1.6" fill="#b5893a"/>';
  // látótér: jóddal festett hagymahártya kb. 100×-os nagyításban
  var cells = '<circle cx="' + FOV[0] + '" cy="' + FOV[1] + '" r="' + FR + '" fill="url(#mi-fov)"/>' + '<g clip-path="url(#mi-clip)">';
  for (var row = 0; row < 9; row++) {
    var cy0 = FOV[1] - FR + row * 24 - 4, off = (row % 2) * 30;
    for (var col = -1; col < 5; col++) {
      var cx0 = FOV[0] - FR + col * 62 + off;
      cells += '<rect x="' + cx0 + '" y="' + cy0 + '" width="62" height="24" fill="rgba(232,196,120,.35)" stroke="#8a5a24" stroke-width="2"/>' +
        '<ellipse cx="' + (cx0 + 18 + ((row + col) % 3) * 12) + '" cy="' + (cy0 + 12) + '" rx="6" ry="4.5" fill="#9a6428" stroke="#6b3e12" stroke-width=".8"/>' +
        '<circle cx="' + (cx0 + 17 + ((row + col) % 3) * 12) + '" cy="' + (cy0 + 11) + '" r="1.4" fill="#5a3410"' + NS + '/>';
    }
  }
  cells += '</g><circle cx="' + FOV[0] + '" cy="' + FOV[1] + '" r="' + FR + '" fill="none" stroke="#2a2e33" stroke-width="4"/>' +
    '<rect x="' + (FOV[0] + 4) + '" y="' + (FOV[1] + 62) + '" width="52" height="26" rx="4" fill="rgba(255,248,223,.9)"' + NS + '/>' +
    '<path d="M' + (FOV[0] + 10) + ' ' + (FOV[1] + 70) + ' L' + (FOV[0] + 50) + ' ' + (FOV[1] + 70) + '" stroke="#1d1f22" stroke-width="2.4"' + NS + '/>' +
    '<text x="' + (FOV[0] + 30) + '" y="' + (FOV[1] + 84) + '" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700" fill="#1d1f22"' + NS + '>100 µm</text>';
  targylemez += cells;

  /* ---------- 4. Objektívek ---------- */
  var objektiv = objective(40, '#e0b12d', '10×', 32, 0.9) + objective(30, '#d64545', '4×', -32, 0.9) + objective(58, '#3fb6e0', '40×', 0);

  /* ---------- 3. Objektívrevolver ---------- */
  var revolver = '<path d="M284 236 C284 218 304 210 330 210 C358 210 378 218 378 232 L378 240 C368 246 350 248 330 248 C304 248 288 244 284 240 Z" fill="url(#mi-chrome)" stroke="#4a5058" stroke-width="1.2"/>' +
    '<path d="M290 236 C300 242 318 244 330 244 C350 244 366 242 374 236" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1"' + NS + '/>' +
    '<path d="M296 222 L366 222" stroke="#6b7380" stroke-width="2" stroke-dasharray="3 3"' + NS + '/>';

  /* ---------- 2. Tubus ---------- */
  var tubus = rect(318, 84, 24, 132, 'url(#mi-chrome)', ' stroke="#4a5058" stroke-width="1"') +
    rect(314, 204, 32, 10, '#9aa4ae', ' stroke="#4a5058" stroke-width=".8"') + rect(316, 84, 28, 6, '#9aa4ae', ' stroke="#4a5058" stroke-width=".8"');

  /* ---------- 1. Okulár ---------- */
  var okular = rect(314, 46, 32, 40, 'url(#mi-dark)', ' stroke="#1d1f22" stroke-width="1" rx="2"') +
    rect(310, 36, 40, 12, '#1d2024', ' stroke="#000" stroke-width="1" rx="4"') +
    '<path d="M318 40 Q330 34 342 40" fill="#bfe3f5" stroke="#3f7fa6" stroke-width="1"/>' +
    '<text x="330" y="70" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700" fill="#fff"' + NS + '>10×</text>';

  /* ---------- 10–11. Durva és finom élességállító (egytengelyű gombok a karon) ---------- */
  var durva = knob(452, 392, 26, '#2f343b', 18);
  var finom = knob(452, 392, 12, '#5d6672', 12) + '<circle cx="452" cy="392" r="3" fill="#c3ccd5"' + NS + '/>';

  /* ---------- Feliratok és a fény útja ---------- */
  var overlay = '<path d="M330 470 L330 30" stroke="#ffb300" stroke-width="2" stroke-dasharray="6 4" opacity=".75"' + NS + '/>' +
    '<path d="M324 38 L330 28 L336 38" fill="none" stroke="#ffb300" stroke-width="2" opacity=".9"' + NS + '/>' +
    otx(306, 30, 'a szemedbe', 'end', 10.5) +
    otx(306, 64, 'okulár', 'end', 10.5) + otx(310, 160, 'tubus', 'end', 10.5) + otx(274, 222, 'revolver', 'end', 10.5) +
    otx(258, 290, 'objektívek', 'end', 10.5) + otx(226, 344, 'tárgyasztal', 'end', 10.5) + otx(262, 316, 'tárgylemez', 'end', 10) +
    otx(296, 388, 'kondenzor', 'end', 10.5) + otx(272, 414, 'rekesz', 'end', 10.5) + otx(300, 462, 'LED', 'end', 10.5) +
    otx(482, 360, 'durva', 'start', 10.5) + otx(470, 454, 'finom', 'start', 10.5) + otx(488, 226, 'kar', 'start', 10.5) +
    otx(FOV[0], 80, 'a látótérben: festett hagymahártya, kb. 100×', 'middle', 10.5);

  STUDIE.addModel({
    id: 'mikroszkop',
    title: 'Fénymikroszkóp',
    icon: '🔬',
    color: '#5b6b80',
    category: 'Természettudomány',
    keywords: 'mikroszkóp fénymikroszkóp nagyítás okulár szemlencse objektív tárgylencse objektívrevolver tubus tárgyasztal tárgylemez fedőlemez preparátum festés kondenzor rekesz írisz fényforrás LED tükör durva élességállító finom élességállító makrocsavar mikrocsavar tárgymozgató felbontás numerikus apertúra immerziós olaj látótér sejt hagymahártya Hooke Leeuwenhoek Abbe Zeiss Köhler microscope',
    summary: 'A fénymikroszkóp két lencserendszerrel nagyít: az objektív a vékony mintáról nagyított képet alkot, az okulár pedig ezt tovább nagyítja, mint egy nagyító. A teljes nagyítás a kettő szorzata (pl. 10 × 40 = 400×). Az alulról érkező fény átvilágítja a mintát, a csavarokkal pedig élesre állítod a képet.',
    scale: 'kb. 30–40 cm magas, 2–5 kg; iskolai nagyítás kb. 40×–400× (olajimmerzióval 1000×)',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A sejtek, a baktériumok és sok apró élőlény szabad szemmel nem látható, mert túl kicsik. A **fénymikroszkóp** több száz­szorosra nagyítja őket.\n\nA fény alulról indul: a **fényforrás** (LED) fényét a **kondenzor** a mintára gyűjti, a **rekesz** állítja a fénykúp szélességét. A fény átvilágítja a **tárgylemezen** lévő vékony mintát, majd az **objektív** (tárgylencse) nagyított képet alkot róla. Ezt a képet a **tubus** tetején lévő **okulár** (szemlencse) tovább nagyítja – ezt látod.\n\nA **teljes nagyítás = okulár nagyítása × objektív nagyítása**, pl. 10× · 40× = **400×**. Az **objektívrevolverrel** váltasz az objektívek között, a **durva** és a **finom élességállítóval** pedig élesre állítod a képet. ⚠ Soha ne nézz a mikroszkóppal (vagy más lencsével) a Napba, mert az tartós szemkárosodást okoz! A mikroszkópot két kézzel vidd: egyikkel a karját fogd, a másikkal alulról tartsd a talpát.',
    parts: [
      {
        id: 'okular', z: 6, name: 'Okulár (szemlencse)', svg: okular, explode: [0, -16], badge: [362, 56], en: 'eyepiece (ocular)', latin: 'ocularium',
        lesson: 'fizika/hullamok-feny',
        what: 'Ebbe nézel bele. Az okulár úgy működik, mint egy **nagyító**: az objektív által alkotott képet tovább nagyítja. Az iskolai mikroszkópok okulárja általában **10×**-es (a nagyítás rá van írva). Benne gyakran egy kis **mutató** is van, amellyel megmutathatod másnak, mire gondolsz. Két okulárral (binokuláris fej) kényelmesebb, két szemmel lehet nézni.',
        madeOf: 'Fém vagy műanyag hüvelyben két (vagy több) **üveglencse**, a tetején gumi szemkagyló.',
        how: 'A lencséket csiszolják, polírozzák, tükröződésgátló réteggel vonják be, és pontos távolságban a hüvelybe szerelik. Az okulár kihúzható és cserélhető, így más nagyításúra is kicserélhető.',
        uni: 'Az okulár szögnagyítása `N_ok ≈ 250 mm / f_ok` (a 250 mm a tiszta látás szokásos távolsága), így f = 25 mm-es okulár 10×-es. A **látómezőszám** (FN, mm-ben, pl. 18–22) a köztes kép látható átmérője; a mintán látott terület átmérője `FN / N_objektív` – pl. FN = 18 mm és 40×-es objektív esetén kb. 0,45 mm.',
        fact: 'Ha szemüveges vagy, sok mikroszkópnál levetheted a szemüveget: az élességállítás a rövid- vagy távollátást is kiegyenlíti (a szemtengelyferdülést nem).'
      },
      {
        id: 'tubus', z: 5, name: 'Tubus', svg: tubus, explode: [0, -20], badge: [362, 120], en: 'body tube', latin: 'tubus',
        what: 'A tubus egy cső, amely az okulárt és az objektíveket **pontos távolságban** tartja egymástól. Belül matt fekete, hogy a fény ne verődjön vissza a falairól. A fény a tubus tengelye mentén halad felfelé. Sok mikroszkópnál a tubus ferde, és benne egy **prizma** töri meg a fény útját, hogy kényelmesebb legyen belenézni.',
        madeOf: 'Fém (alumínium, sárgaréz) vagy műanyag cső, belül fekete bevonattal; ferde fejnél prizmák.',
        how: 'A csövet pontosan méretre vágják és esztergálják; a régebbi mikroszkópoknál a szabványos „mechanikai tubushossz” 160 mm volt.',
        uni: 'A régebbi, véges tubushosszra korrigált objektívek a köztes képet kb. 160 mm-re alkotják meg. A modern kutatómikroszkópok **végtelenre korrigált** (∞) objektíveket használnak: az objektív után a nyaláb párhuzamos, és egy külön **tubuslencse** alkot képet. A párhuzamos szakaszba szűrők, osztótükrök, polarizátorok tehetők a kép elmozdulása nélkül.',
        fact: 'A legelső mikroszkópok tubusa bőrrel vagy papírral bevont fa- vagy kartoncső volt.'
      },
      {
        id: 'revolver', z: 4, name: 'Objektívrevolver', svg: revolver, explode: [0, -12], badge: [392, 226], en: 'revolving nosepiece (objective turret)',
        what: 'Forgatható korong, amelybe 3–4 különböző nagyítású **objektív** van csavarva. Elforgatva **kattanásig** a kívánt objektív pontosan a fényútba kerül. Mindig a **recézett gyűrűnél** forgasd, ne az objektíveknél fogva! Egy jó mikroszkópnál az objektívek úgy vannak beállítva, hogy váltás után a kép **nagyjából éles maradjon**, csak a finom élességállítóval kell utánaállítani.',
        madeOf: 'Fém (krómozott sárgaréz vagy alumínium) korong menetes furatokkal, rugós golyós rögzítő (ez kattan), csapágy.',
        how: 'A korong furatait egyetlen befogásban, nagyon pontosan fúrják és menetezik, hogy minden objektív optikai tengelye ugyanoda essen.',
        fact: 'Azt, hogy objektívváltás után a kép éles marad, élességtartásnak (parfokalitás) nevezik – ehhez az objektívek hossza pontosan össze van hangolva.'
      },
      {
        id: 'objektiv', z: 3, name: 'Objektívek (tárgylencsék)', svg: objektiv, explode: [0, 20], badge: [366, 290], en: 'objective lenses (4×, 10×, 40×, 100× oil)',
        terms: ['fizika-bsc/fenytores', 'fizika-bsc/interferencia'],
        what: 'Az objektív a mintához legközelebbi lencserendszer: ez végzi a **nagyítás nagyobb részét**, és ettől függ leginkább, mennyi **részlet** látszik. Egy iskolai mikroszkópon általában **4×, 10×, 40×** és néha **100×**-os objektív van. Színes gyűrűjük is jelzi a nagyításukat (piros, sárga, világoskék, fehér). Minél nagyobb a nagyítás, annál **közelebb** kell lennie a mintához – a 40×-es csak kb. fél milliméterre van tőle, ezért rugós a vége. A 100×-os objektív és a fedőlemez közé egy csepp **immerziós olajat** kell tenni.',
        madeOf: 'Fém hüvelyben sok, pontosan csiszolt **üveglencse** (a nagy nagyításúakban 6–10 darab is), egymáshoz ragasztott lencsepárok, bevonatok; a legkisebb elülső lencse alig 1–2 mm-es.',
        how: 'A lencséket egyenként csiszolják, központosítják és tisztatérben szerelik be. Az objektíven fel van tüntetve a nagyítás, a numerikus apertúra (pl. 40/0,65), a tubushossz és a fedőlemez vastagsága.',
        uni: 'Az objektív felbontóképességét a **numerikus apertúra** (`NA = n·sin α`) szabja meg. Az Abbe-féle feloldási határ `d = λ / (2·NA)`, a Rayleigh-kritérium szerint `d = 0,61·λ / NA`. 550 nm-en NA = 0,65 (40×) esetén d ≈ 0,5 µm; olajimmerzióval (n ≈ 1,515, NA ≈ 1,25–1,4) kb. 0,2 µm. A hasznos nagyítás felső határa kb. 1000·NA: efölött a kép csak nagyobb, de nem részletesebb (**üres nagyítás**). A mélységélesség kb. `λ·n / NA²`, 40×-nél csak 1–2 µm.',
        fact: 'Az objektívek színkódja nemzetközi: piros = 4×, sárga = 10×, világoskék = 40×, fehér = 100×.'
      },
      {
        id: 'targyasztal', z: 2, name: 'Tárgyasztal', svg: targyasztal, explode: [0, 8], badge: [218, 360], en: 'stage', latin: 'mensa',
        what: 'Erre a lapos asztalra teszed a **tárgylemezt**. Közepén egy **lyuk** van, amelyen át alulról a fény a mintára jut. A legtöbb mai mikroszkópnál élességállításkor az **asztal mozog** fel-le, nem a tubus. Az asztal szélén lévő csipeszek vagy a tárgymozgató tartják a lemezt.',
        madeOf: 'Fém (öntött alumínium vagy acél) lap, kopásálló fekete bevonattal; alatta fogasléces emelőszerkezet.',
        how: 'Az asztalt öntik és síkra marják, majd fekete, vegyszerálló festékkel vonják be, hogy a kiömlő festékek se ártsanak neki.',
        fact: 'Az asztal mozgását egy fogaskerék és egy fogazott rúd (fogasléc) végzi – ugyanaz az elv, mint egy vonat fogaskerekes pályáján.'
      },
      {
        id: 'targylemez', z: 7, name: 'Tárgylemez a mintával (és a látótér)', svg: targylemez, explode: [0, -10], badge: [400, 314], en: 'microscope slide, cover slip and specimen',
        link: 'novenyisejt',
        lesson: 'biologia/sejt',
        what: 'A vizsgálandó mintát (**preparátumot**) egy kb. 76 × 26 mm-es **üveglapra**, a tárgylemezre teszik, egy csepp vízbe, és egy vékony **fedőlemezzel** takarják le. A mintának **nagyon vékonynak** kell lennie, hogy a fény át tudjon haladni rajta – ezért például a hagymának csak a hártyáját vizsgáljuk. A sejtek nagyrészt átlátszók, ezért gyakran **megfestik** őket (pl. jódoldattal vagy metilénkékkel), így jobban látszik a sejtfal és a sejtmag. Jobbra fent látod, mit mutat a mikroszkóp: téglaszerű hagymahártya-sejteket sötét sejtmaggal.',
        madeOf: 'Üveg tárgylemez (kb. 1 mm vastag) és nagyon vékony (kb. 0,17 mm-es) fedőlemez; a minta, víz vagy beágyazó anyag, festék.',
        how: 'Hagymahártya-preparátum: a hagyma egyik leveléről csipesszel lehúzod a belső, áttetsző hártyát, egy csepp vízbe teszed a tárgylemezen, ráengeded a fedőlemezt (ferdén, hogy ne maradjon alatta buborék), és a szélére cseppentett jódoldatot itatóspapírral alászívod.',
        fact: '⚠ A fedőlemez nagyon vékony és törékeny, a széle éles: óvatosan fogd meg a szélénél, és a törött üveget ne kézzel szedd össze.'
      },
      {
        id: 'kondenzor', z: 2, name: 'Kondenzor', svg: kondenzor, explode: [0, 12], badge: [292, 356], en: 'condenser (Abbe condenser)',
        what: 'A tárgyasztal alatt lévő lencserendszer, amely a fényforrás fényét **a mintára gyűjti**, egy keskeny fénykúpba. Így a minta egyenletesen és elég erősen van megvilágítva. Sok mikroszkópnál a kondenzor egy kis gombbal fel-le mozgatható: általában az asztal alatt, felső állásban a legjobb.',
        madeOf: 'Fém hüvelyben 2 (vagy több) gyűjtőlencse, alatta a rekesz; tartókar fogasléccel.',
        how: 'A legegyszerűbb, kétlencsés változatát Ernst Abbe tervezte meg; ma is „Abbe-kondenzornak” hívják.',
        uni: 'A felbontáshoz a megvilágítás numerikus apertúrája is számít: ha a kondenzor apertúrája kisebb az objektívénél, az effektív feloldás romlik (`d ≈ 1,22·λ / (NA_obj + NA_kond)`). A **Köhler-megvilágítás** (August Köhler, 1893) során a fényforrás képét a kondenzor apertúrasíkjába, a mezőrekesz képét a mintasíkba vetítik: így a megvilágítás egyenletes, és a lámpa szerkezete nem látszik a képen.',
        fact: 'Ha a kondenzort túl lentre engeded, a kép halvány és szemcsés lesz – sokszor ez a „homályos kép” oka, nem az élesség.'
      },
      {
        id: 'irisz', z: 3, name: 'Rekesz (íriszrekesz)', svg: irisz, explode: [-20, 20], badge: [276, 430], en: 'aperture iris diaphragm',
        what: 'A kondenzor alján egy **állítható nyílás**, amelyet egy kis karral lehet nyitni és szűkíteni – úgy, mint a szemed pupilláját. **Szűkítve** a kép **kontrasztosabb**, az átlátszó sejtek jobban látszanak, de kevesebb finom részlet. **Nyitva** több a fény és a részlet, de az átlátszó minták szinte eltűnnek. Kipróbálással érdemes megkeresni a legjobb állást.',
        madeOf: 'Vékony fém lamellák (az fényképezőgép rekeszéhez hasonlóan), forgatógyűrű, kis kar.',
        how: 'A lamellákat vékony acéllemezből sajtolják, feketére színezik, és egy gyűrűbe illesztik, amelyet a kar elfordít.',
        fact: 'A fényerőt elsősorban a lámpa fényerő-szabályzójával állítsd, a rekeszt pedig a kontraszthoz: így kapod a legjobb képet.'
      },
      {
        id: 'feny', z: 1, name: 'Fényforrás (LED, fényerő-szabályzóval)', svg: feny, explode: [0, 24], badge: [360, 466], en: 'illuminator (LED) with brightness control',
        what: 'A talpba épített **LED-lámpa** alulról világítja át a mintát. Egy forgatógombbal állítható a **fényereje**. A régebbi mikroszkópokon a lámpa helyén egy **tükör** volt, amellyel az ablakon beáramló nappali fényt kellett a mintára irányítani; később izzólámpát, majd halogénlámpát használtak.',
        madeOf: 'LED, lencse (kollektor), elektronikus fényerő-szabályzó, tápegység vagy akkumulátor.',
        how: 'A LED kevés hőt termel és nagyon hosszú életű, ezért a mai mikroszkópok szinte mindegyike ilyen; a fehér LED fényét gyakran egy fényszórólap teszi egyenletessé.',
        fact: 'A mikroszkópok egy részében a fény nem alulról, hanem felülről, a mintára esik – így vizsgálják például a köveket vagy a fémeket, amelyeken a fény nem hatol át.'
      },
      {
        id: 'durva', z: 5, name: 'Durva élességállító (makrocsavar)', svg: durva, explode: [20, 0], badge: [490, 392], en: 'coarse focus knob',
        what: 'A nagy gomb, amellyel a tárgyasztalt **gyorsan, nagyot** mozdíthatod fel vagy le. Csak a **kis nagyítású** objektívvel használd az első élesítéshez! Fontos szabály: amikor az asztalt az objektív felé közelíted, **oldalról nézd**, nehogy az objektív a tárgylemeznek ütközzön; ezután a szemed az okulárnál, és a távolítás irányába állíts élesre.',
        madeOf: 'Fém vagy műanyag gomb, tengely, fogaskerék, fogasléc, súrlódó fék (hogy az asztal ne csússzon le magától).',
        how: 'A durva és a finom élességállító gombja általában egy tengelyen ül (koaxiális): kívül a nagy durva, középen a kisebb finom gomb.',
        fact: 'Sok mikroszkópon egy kis ütköző (élességállító-határoló) is beállítható, amely megakadályozza, hogy az asztal túl magasra menjen, és összetörje a tárgylemezt.'
      },
      {
        id: 'finom', z: 6, name: 'Finom élességállító (mikrocsavar)', svg: finom, explode: [20, 0], badge: [474, 432], en: 'fine focus knob',
        what: 'A kisebb gomb, amellyel az asztal **nagyon kicsit** mozdul: egy teljes fordulat is csak töredék milliméter. **Nagy nagyításnál** (40×, 100×) csak ezzel állíts élesre! Nagy nagyításnál a minta csak egy nagyon vékony rétegben éles, ezért a finom csavarral „végig tudsz lapozni” a mintán: hol a sejt teteje, hol a közepe, hol az alja éles.',
        madeOf: 'Fém vagy műanyag gomb, finom áttételű fogaskerekek vagy csiga-csigakerék hajtás, osztásokkal ellátott skála.',
        how: 'A finom állítás nagy áttételű hajtóművön át mozgatja ugyanazt az asztalt, mint a durva; a skálán leolvasható az elmozdulás.',
        fact: '40×-es objektívnél a minta csak kb. 1–2 mikrométer vastag rétegben éles – ez egy hajszál vastagságának kb. ötvened része.'
      },
      {
        id: 'allvany', z: 0, name: 'Állvány (talp és kar)', svg: allvany, explode: [0, 0], badge: [470, 250], en: 'stand (base and arm)',
        what: 'A nehéz, stabil **talp** és a hajlított **kar** tartja a mikroszkóp minden részét. A talp súlya miatt a mikroszkóp nem billen fel és nem rezeg. A karnál fogva lehet a mikroszkópot vinni – de mindig **két kézzel**: az egyik kezeddel a kart fogd, a másikkal alulról a talpat támaszd.',
        madeOf: 'Öntöttvas vagy öntött alumínium, festett felülettel; a talpban az elektronika és a lámpa.',
        how: 'Az állványt öntik, majd a csatlakozó felületeket pontosan megmunkálják, hogy minden alkatrész egy tengelyben legyen.',
        fact: 'Használat után a mikroszkópot porvédő huzattal takard le: a lencsékre rakódó por rontja a képet.'
      },
      {
        id: 'mozgato', z: 8, name: 'Tárgymozgató (kereszt-asztal)', svg: mozgato, explode: [20, -10], badge: [436, 312], en: 'mechanical stage with X–Y controls',
        what: 'A tárgymozgató egy kis szerkezet az asztalon, amely rugós karral fogja a tárgylemezt, és két csavarjával a lemezt **előre-hátra** és **jobbra-balra** tudod tolni. Így a minta egy-egy részletét pontosan a látótér közepére állíthatod. Vigyázz: a képen minden **fordítva** mozog – ha a lemezt jobbra tolod, a kép balra mozdul, ha előre, a kép hátra!',
        madeOf: 'Fém sínek és csúszkák, rugós tartókar, fogasléces hajtás, mm-beosztású skálák (nóniusszal).',
        how: 'A két egymásra merőleges sínpár a tárgyasztalra csavarozva készül; a skálán leolvasott számokkal egy érdekes részletet később újra meg lehet találni.',
        uni: 'A fordított mozgás oka, hogy az objektív valódi, **fordított** köztes képet alkot, amelyet az okulár egyenes állásúként nagyít tovább – így a teljes kép 180°-kal elfordított a tárgyhoz képest.',
        fact: 'Az egyszerűbb mikroszkópokon tárgymozgató helyett csak két csipesz tartja a lemezt; ilyenkor kézzel kell tolni – és nagy nagyításnál ez nagyon nehéz.'
      }
    ],
    uni: {
      text: 'A fénymikroszkóp **kétlépcsős leképezés**: az objektív a tárgyról valódi, fordított, nagyított **köztes képet** alkot, az okulár ezt nagyítóként szemléli. A teljes nagyítás `M = M_obj · M_ok`.\n\n**Felbontás:** a fény hullámtermészete miatt egy pontot a mikroszkóp egy kis elhajlási korongként (Airy-korong) képez le. Két pont akkor különböztethető meg, ha távolságuk eléri az Abbe-határt (`d = λ/(2·NA)`), látható fénnyel és olajimmerzióval kb. **0,2 µm**. Ezért a fénymikroszkóppal a sejtek és a baktériumok jól, a legtöbb vírus és a molekulák nem láthatók; ezekhez **elektronmikroszkóp** (jóval kisebb hullámhossz) vagy szuperrezolúciós fluoreszcens módszerek (STED, PALM/STORM – 2014-es kémiai Nobel-díj) kellenek.\n\n**Kontraszt:** a festetlen sejtek főleg a fény **fázisát** módosítják, nem az amplitúdóját, ezért világos látótérben alig látszanak. A **fáziskontraszt** (Zernike, 1953-as fizikai Nobel-díj), a differenciál-interferenciakontraszt (DIC) és a **sötét látótér** a fáziskülönbséget fényerő-különbséggé alakítja. A **fluoreszcens** mikroszkópia a jelölt molekulák kibocsátott fényét figyeli, szűrőkkel elválasztva a gerjesztő fénytől.',
      terms: ['fizika-bsc/fenytores', 'fizika-bsc/interferencia']
    },
    steps: [
      { icon: '💡', title: '1. Bekapcsolás és megvilágítás', text: 'Kapcsold be a **fényforrást**, állítsd közepes fényerőre; a **kondenzort** emeld fel, a **rekeszt** nyisd ki.', parts: ['feny', 'kondenzor', 'irisz'] },
      { icon: '🧫', title: '2. A minta a helyére', text: 'Tedd a **tárgylemezt** az **asztalra** úgy, hogy a minta a lyuk fölé kerüljön, és rögzítsd a **tárgymozgatóval**.', parts: ['targylemez', 'targyasztal', 'mozgato'] },
      { icon: '🔄', title: '3. A legkisebb objektív', text: 'Az **objektívrevolvert** forgasd el kattanásig a legkisebb (4×-es, piros gyűrűs) **objektívre**.', parts: ['revolver', 'objektiv'] },
      { icon: '👀', title: '4. Közelítés oldalról nézve', text: 'Oldalról nézve a **durva élességállítóval** emeld az asztalt az objektív közelébe – vigyázz, hogy ne érjenek össze!', parts: ['durva', 'targyasztal'] },
      { icon: '🔍', title: '5. Élesítés', text: 'Nézz bele az **okulárba**, és a **durva élességállítóval** lassan távolítsd az asztalt, amíg a kép éles nem lesz.', parts: ['okular', 'durva'] },
      { icon: '🎯', title: '6. A részlet középre', text: 'A **tárgymozgatóval** tedd a látótér közepére, amit nagyobban szeretnél látni (a kép fordítva mozog!).', parts: ['mozgato'] },
      { icon: '➕', title: '7. Nagyobb nagyítás', text: 'Forgasd be a 10×-es, majd a 40×-es **objektívet**, és innentől csak a **finom élességállítóval** állíts.', parts: ['revolver', 'objektiv', 'finom'] },
      { icon: '🌓', title: '8. Kontraszt', text: 'A **rekesszel** és a fényerővel állítsd be, hogy az átlátszó sejtek is jól látsszanak.', parts: ['irisz', 'feny'] }
    ],
    history: [
      { year: '1590 körül', text: 'Hollandiában szemüvegkészítők (a hagyomány szerint Zacharias **Janssen** és apja) két lencsét egy csőbe téve megépítik az első **összetett mikroszkópokat**.' },
      { year: '1665', text: 'Robert **Hooke** angol tudós „Micrographia” című könyvében mikroszkópos rajzokat közöl, és a parafában látott kis üregeket **sejtnek** (cell) nevezi el.' },
      { year: '1670-es évek', text: 'Antoni **van Leeuwenhoek** holland kereskedő saját készítésű, egyetlen apró lencsés mikroszkópjaival elsőként figyel meg **baktériumokat** és egysejtűeket.' },
      { year: '1873', text: 'Ernst **Abbe** a Zeiss-műhelyben megalkotja a mikroszkópi képalkotás elméletét, és megadja a **felbontóképesség határát**. Később Otto Schott üvegeivel készülnek a színhibától mentes (apokromát) objektívek.' },
      { year: '1893', text: 'August **Köhler** kidolgozza a róla elnevezett, egyenletes **megvilágítási** módszert – ma is ezt tanítják.' },
      { year: '1930-as évek', text: 'Frits **Zernike** feltalálja a **fáziskontraszt-mikroszkópot**, amellyel festés nélkül is láthatók az élő sejtek (Nobel-díj, 1953). Ugyanebben az évtizedben elkészül az első elektronmikroszkóp is.' },
      { year: '2014', text: 'Eric Betzig, Stefan Hell és William E. Moerner kémiai **Nobel-díjat** kap a **szuperrezolúciós** fluoreszcens mikroszkópiáért, amely átlépi a fény felbontási határát.' }
    ],
    quiz: [
      { q: 'Mekkora a teljes nagyítás, ha az okulár 10×-es és az objektív 40×-es?', options: ['400×', '50×', '40×', '4000×'], answer: 0, explain: 'A teljes nagyítás a két nagyítás szorzata: 10 · 40 = 400.' },
      { q: 'Melyik csavarral állítják élesre a képet nagy (pl. 40×-es) objektívnél?', options: ['A finom élességállítóval', 'A durva élességállítóval', 'Az objektívrevolverrel', 'A rekesz kis karjával'], answer: 0, explain: 'Nagy nagyításnál csak a finom élességállítót használd: a durva túl nagyot mozdítana, és az objektív a tárgylemeznek ütközhetne.' },
      { q: 'Miért a legkisebb nagyítású objektívvel kezdjük a vizsgálatot?', options: ['Mert így nagyobb részt látunk a mintából', 'Mert így erősebb lesz a fényforrás', 'Mert a nagy objektív csak olajjal működik', 'Mert így színesebb lesz a kép'], answer: 0, explain: 'Kis nagyításnál nagy a látótér, így könnyű megtalálni és középre állítani a keresett részletet; utána válthatunk nagyobbra.' },
      { q: 'A tárgylemezt jobbra tolják. Merre mozdul a kép a látótérben?', options: ['Balra', 'Jobbra', 'Felfelé', 'Nem mozdul'], answer: 0, explain: 'A mikroszkóp képe fordított (180°-kal elforgatott), ezért a kép mindig ellentétes irányba mozdul, mint a tárgylemez.' },
      { q: 'Mire való a kondenzor?', options: ['A fényt a mintára gyűjti', 'Tízszeresére nagyítja a képet', 'Lehűti a mintát a lámpa alatt', 'Rögzíti a tárgylemezt az asztalon'], answer: 0, explain: 'A kondenzor lencséi a fényforrás fényét egy keskeny fénykúpba gyűjtik a mintára, így az egyenletesen és erősen megvilágított lesz.' },
      { q: 'Miért nem érdemes egy fénymikroszkópot 5000×-esre nagyítani?', options: ['Mert a fény miatt nem látszik több részlet', 'Mert a lencsék attól túlmelegednének', 'Mert a sejtek ekkora nagyításnál összezsugorodnak', 'Mert a szem nem lát ilyen nagy képet'], answer: 0, explain: 'A fény hullámtermészete miatt kb. 0,2 µm-nél kisebb részleteket a fénymikroszkóp nem tud szétválasztani: e fölött a kép csak nagyobb, de nem részletesebb.' },
      { q: 'Miért kell nagyon vékony mintát (pl. hagymahártyát) tenni a tárgylemezre?', options: ['Hogy a fény át tudjon haladni rajta', 'Hogy ne legyen túl nehéz az asztalnak', 'Hogy gyorsabban megszáradjon', 'Hogy ne kelljen rá fedőlemez'], answer: 0, explain: 'A fénymikroszkóp alulról világítja át a mintát: egy vastag darabon a fény nem jut át, és egymásra csúszna sok sejtréteg képe.' },
      { q: 'Ki nevezte el először „sejtnek” a parafában látott kis üregeket 1665-ben?', options: ['Robert Hooke', 'Isaac Newton', 'Charles Darwin', 'Louis Pasteur'], answer: 0, explain: 'Robert Hooke a Micrographia című könyvében írta le a parafa „celláit” – innen ered a sejt angol neve (cell).' }
    ]
  });
})();
