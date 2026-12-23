/* Modell: hidraulikus lánctalpas kotrógép (markoló) – oldalnézet, a motortér burkolata levéve.
 * Balra fent a Pascal-törvény két dugattyús ábrája; a gép jobbra néz, a kanál egy gödörben ás.
 * Piros vonal: nagy nyomású olaj, kék: visszafolyó olaj. Kb. 20 tonnás géposztály, nem pontos méretarány. */
(function () {
  var NS = ' pointer-events="none"';
  var shade = STUDIE.draw.shade;
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function wtx(x, y, s, col, anchor, size) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" font-family="sans-serif" font-weight="700" font-size="' + (size || 11) + '" fill="' + col + '"' + NS + '>' + s + '</text>';
  }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.45)" stroke-width=".8"' : extra) + '/>'; }
  function poly(pts, fill, extra) { return '<polygon points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.55)" stroke-width="1.2" stroke-linejoin="round"' : extra) + '/>'; }
  function pin(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#9aa4ae" stroke="#2a2e33" stroke-width="1.2"/><circle cx="' + x + '" cy="' + y + '" r="' + f(r * 0.4) + '" fill="#3a3f46"' + NS + '/>'; }
  /* hidraulikus munkahenger: henger (cső) + krómozott dugattyúrúd; k = a henger hosszának aránya */
  function cylinder(x1, y1, x2, y2, k, w) {
    var xm = x1 + (x2 - x1) * k, ym = y1 + (y2 - y1) * k;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f(xm) + ' ' + f(ym) + '" stroke="#2a2e33" stroke-width="' + (w + 3) + '" stroke-linecap="round"/>' +
      '<path d="M' + x1 + ' ' + y1 + ' L' + f(xm) + ' ' + f(ym) + '" stroke="url(#mk-yel)" stroke-width="' + w + '" stroke-linecap="round"/>' +
      '<path d="M' + f(xm) + ' ' + f(ym) + ' L' + x2 + ' ' + y2 + '" stroke="#5d6672" stroke-width="' + f(w * 0.5 + 2) + '" stroke-linecap="round"/>' +
      '<path d="M' + f(xm) + ' ' + f(ym) + ' L' + x2 + ' ' + y2 + '" stroke="#e8edf2" stroke-width="' + f(w * 0.5) + '" stroke-linecap="round"/>' +
      pin(x1, y1, 5) + pin(x2, y2, 4.5);
  }

  var Y = '#f2b81c';
  var defs = '<defs>' +
    '<linearGradient id="mk-yel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd75a"/><stop offset=".55" stop-color="#f2b81c"/><stop offset="1" stop-color="#b8820c"/></linearGradient>' +
    '<linearGradient id="mk-yel2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd75a"/><stop offset="1" stop-color="#c98d0e"/></linearGradient>' +
    '<linearGradient id="mk-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a07a50"/><stop offset="1" stop-color="#5e4329"/></linearGradient>' +
    '<linearGradient id="mk-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9f0ff" stop-opacity=".85"/><stop offset="1" stop-color="#7fb0d6" stop-opacity=".7"/></linearGradient>' +
    '<linearGradient id="mk-iron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7380"/><stop offset="1" stop-color="#2f343b"/></linearGradient>' +
    '<linearGradient id="mk-oil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8b84a"/><stop offset="1" stop-color="#b07a1a"/></linearGradient>' +
    '<linearGradient id="mk-bay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9edf1"/><stop offset="1" stop-color="#c9d0d8"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér: talaj gödörrel, Pascal-ábra, adatdoboz ---------- */
  var pas = '<g' + NS + '>' +
    '<rect x="12" y="54" width="290" height="148" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(22, 73, 'Pascal-törvény: a nyomás mindenhová eljut', 'lbl', ' font-size="12"') +
    // kis henger
    '<rect x="40" y="104" width="22" height="70" fill="url(#mk-oil)" stroke="#5d6672" stroke-width="1.4"/>' +
    '<rect x="38" y="96" width="26" height="10" fill="#9aa4ae" stroke="#3a3f46"/>' +
    '<path d="M51 80 L51 94 M46 88 L51 94 L56 88" fill="none" stroke="#d64545" stroke-width="2.2" stroke-linecap="round"/>' +
    // összekötő cső és nagy henger
    '<rect x="62" y="166" width="104" height="10" fill="url(#mk-oil)" stroke="#5d6672" stroke-width="1.2"/>' +
    '<rect x="166" y="124" width="74" height="52" fill="url(#mk-oil)" stroke="#5d6672" stroke-width="1.4"/>' +
    '<rect x="162" y="114" width="82" height="12" fill="#9aa4ae" stroke="#3a3f46"/>' +
    '<path d="M203 112 L203 88 M197 96 L203 88 L209 96" fill="none" stroke="#2f9e6a" stroke-width="2.6" stroke-linecap="round"/>' +
    '</g>' +
    txt(70, 92, 'F₁ = 100 N', 'lbl-muted', ' font-size="10.5"') + txt(70, 106, 'A₁ = 1 cm²', 'lbl-muted', ' font-size="10.5"') +
    txt(214, 92, 'F₂ = 5000 N', 'lbl-muted', ' font-size="10.5"') + txt(250, 140, 'A₂ =', 'lbl-muted', ' font-size="10.5"') + txt(250, 153, '50 cm²', 'lbl-muted', ' font-size="10.5"') +
    txt(22, 194, 'p = F₁/A₁ = 100 N / 1 cm² = 10 bar mindenütt', 'lbl-muted', ' font-size="10.5"');
  var backdrop = defs +
    txt(14, 24, 'Hidraulikus markológép (lánctalpas kotró)', 'lbl', ' font-size="16"') +
    txt(14, 42, 'oldalnézet, a motortér burkolata levéve', 'lbl-muted') + pas +
    '<g' + NS + '><rect x="690" y="54" width="160" height="96" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(700, 73, 'Egy kb. 20 t-s gép', 'lbl', ' font-size="12"') +
    txt(700, 90, 'motor: kb. 100–120 kW', 'lbl-muted', ' font-size="11"') +
    txt(700, 105, 'olajnyomás: kb. 300–350 bar', 'lbl-muted', ' font-size="10.5"') +
    txt(700, 120, 'kanál: kb. 1 m³', 'lbl-muted', ' font-size="11"') +
    txt(700, 135, 'ásási mélység: kb. 6–7 m', 'lbl-muted', ' font-size="11"') + '</g>' +
    '<g' + NS + '><path d="M690 164 L712 164" stroke="#d64545" stroke-width="3"/>' + txt(718, 168, 'nagy nyomású olaj', 'lbl-muted', ' font-size="10.5"') +
    '<path d="M690 180 L712 180" stroke="#2f6fd0" stroke-width="3"/>' + txt(718, 184, 'visszafolyó olaj', 'lbl-muted', ' font-size="10.5"') + '</g>' +
    '<path d="M0 470 L604 470 C624 500 656 524 700 526 C748 526 782 504 800 470 L860 470 L860 560 L0 560 Z" fill="url(#mk-soil)" stroke="#4a3520" stroke-width="1.2"' + NS + '/>' +
    '<path d="M20 490 L60 490 M120 506 L170 506 M260 494 L300 494 M480 512 L520 512 M820 498 L850 498" stroke="rgba(0,0,0,.18)" stroke-width="2" stroke-linecap="round"' + NS + '/>' +
    '<g fill="#7a5a38"' + NS + '>' + [[630, 500, 5], [760, 506, 6], [680, 518, 4], [24, 520, 5], [210, 530, 6]].map(function (s) { return '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' + s[2] + '"/>'; }).join('') + '</g>';

  /* ---------- 1. Lánctalpas futómű ---------- */
  var TRACK = 'M159 412 L421 412 A29 29 0 0 1 421 470 L159 470 A29 29 0 0 1 159 412 Z';
  var lanctalp = '<path d="' + TRACK + '" fill="#1d2024" stroke="#0b0d0f" stroke-width="1.4"/>' +
    '<path d="' + TRACK + '" fill="none" stroke="#3a3f46" stroke-width="5" stroke-dasharray="7 5"' + NS + '/>' +
    rect(170, 420, 240, 40, 'url(#mk-yel2)', ' stroke="#7a5a08" stroke-width="1" rx="8"');
  for (var gx = 140; gx < 442; gx += 12) lanctalp += rect(gx, 470, 6, 5, '#15181b', ' stroke="none"');   // talplemezek bordái
  lanctalp += '<circle cx="159" cy="441" r="25" fill="#3a3f46" stroke="#111" stroke-width="1.2"/>';
  for (var t = 0; t < 12; t++) { var a = t / 12 * 2 * Math.PI; lanctalp += '<circle cx="' + f(159 + 25 * Math.cos(a)) + '" cy="' + f(441 + 25 * Math.sin(a)) + '" r="3.4" fill="#3a3f46" stroke="#111" stroke-width=".6"/>'; }
  lanctalp += '<circle cx="159" cy="441" r="14" fill="#6b7380" stroke="#2a2e33" stroke-width="1"/><circle cx="159" cy="441" r="5" fill="#2a2e33"/>' +
    '<circle cx="421" cy="441" r="22" fill="#4a5058" stroke="#111" stroke-width="1.2"/><circle cx="421" cy="441" r="7" fill="#9aa4ae" stroke="#2a2e33"/>';
  [204, 248, 292, 336, 378].forEach(function (x) { lanctalp += '<circle cx="' + x + '" cy="458" r="8" fill="#5d6672" stroke="#111" stroke-width="1"/><circle cx="' + x + '" cy="458" r="3" fill="#2a2e33"' + NS + '/>'; });
  [240, 340].forEach(function (x) { lanctalp += '<circle cx="' + x + '" cy="420" r="5" fill="#5d6672" stroke="#111" stroke-width=".8"/>'; });

  /* ---------- 2. Forgózsámoly és a felsőváz alváza ---------- */
  var forgo = rect(236, 398, 112, 14, '#3a3f46', ' stroke="#111" stroke-width="1"');
  for (var zx = 240; zx < 346; zx += 6) forgo += '<path d="M' + zx + ' 400 L' + zx + ' 410" stroke="#7d8792" stroke-width="2"' + NS + '/>';
  forgo += poly([[104, 380], [440, 380], [446, 398], [104, 398]], 'url(#mk-yel)') +
    rect(306, 368, 20, 12, '#5d6672', ' stroke="#2a2e33" stroke-width=".8" rx="2"') + rect(312, 380, 8, 20, '#7d8792', ' stroke="#2a2e33" stroke-width=".6"');   // forgatómotor fogaskerékkel

  /* ---------- 3. Ellensúly ---------- */
  var ellensuly = '<path d="M152 300 L120 300 Q96 300 96 326 L96 380 Q96 398 116 398 L152 398 Z" fill="url(#mk-iron)" stroke="#111" stroke-width="1.4"/>' +
    '<path d="M104 316 Q104 306 116 306" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="2"' + NS + '/>' +
    rect(104, 386, 40, 5, '#f2b81c', ' stroke="none"') + rect(104, 386, 8, 5, '#1d1f22', ' stroke="none"') + rect(120, 386, 8, 5, '#1d1f22', ' stroke="none"') + rect(136, 386, 8, 5, '#1d1f22', ' stroke="none"');

  /* ---------- 4. Dízelmotor (hűtővel és kipufogóval) ---------- */
  var motor = rect(152, 300, 182, 80, 'url(#mk-bay)', ' stroke="#8a929b" stroke-width="1"') +       // nyitott motortér
    rect(156, 312, 8, 60, '#5d6672', ' stroke="#2a2e33" stroke-width=".6"');                           // hűtő
  for (var ry = 314; ry < 372; ry += 4) motor += '<path d="M157 ' + ry + ' L163 ' + ry + '" stroke="#9aa4ae" stroke-width="1"' + NS + '/>';
  motor += '<circle cx="172" cy="342" r="14" fill="none" stroke="#3a3f46" stroke-width="3"/><path d="M172 330 L172 354 M160 342 L184 342" stroke="#3a3f46" stroke-width="3"/>' +
    rect(186, 326, 52, 46, '#6b7380', ' stroke="#2a2e33" stroke-width="1" rx="3"');
  for (var cy = 0; cy < 4; cy++) motor += rect(190 + cy * 12, 316, 10, 12, '#4a5058', ' stroke="#2a2e33" stroke-width=".6"');
  motor += '<path d="M206 316 L206 286 L214 286 L214 316" fill="#3a3f46" stroke="#1d1f22" stroke-width="1"/>' + rect(204, 280, 12, 8, '#2a2e33', ' stroke="none" rx="2"') +
    '<circle cx="232" cy="362" r="6" fill="#3a3f46" stroke="#1d1f22" stroke-width=".8"/>';

  /* ---------- 5. Hidraulikaszivattyú ---------- */
  var szivattyu = rect(238, 336, 10, 20, '#3a3f46', ' stroke="#1d1f22" stroke-width=".6"') +
    rect(248, 332, 30, 28, '#3f6fa8', ' stroke="#1c3354" stroke-width="1" rx="4"') +
    rect(254, 326, 18, 6, '#5d6874', ' stroke="#1c3354" stroke-width=".6"') +
    '<path d="M252 340 L274 340 M252 346 L274 346 M252 352 L274 352" stroke="rgba(255,255,255,.3)" stroke-width="1.2"' + NS + '/>';

  /* ---------- 6. Hidraulikaolaj-tartály ---------- */
  var tartaly = rect(282, 304, 36, 70, '#5d6672', ' stroke="#2a2e33" stroke-width="1" rx="2"') +
    rect(286, 330, 28, 40, 'url(#mk-oil)', ' stroke="none" opacity=".9"') +
    rect(292, 298, 14, 6, '#2a2e33', ' stroke="none" rx="2"') +
    rect(312, 318, 4, 30, '#e8f4fb', ' stroke="#2a2e33" stroke-width=".5"') + rect(312, 330, 4, 18, '#c98d0e', ' stroke="none"');

  /* ---------- 7. Vezérlőtömb (útváltó szelepek) ---------- */
  var szelep = rect(404, 340, 36, 30, '#b8c0c8', ' stroke="#3a3f46" stroke-width="1" rx="2"');
  for (var sv = 0; sv < 5; sv++) szelep += rect(406 + sv * 7, 334, 4, 8, '#3a3f46', ' stroke="none"') + '<circle cx="' + (408 + sv * 7) + '" cy="356" r="2" fill="#5d6672"' + NS + '/>';

  /* ---------- 8. Vezetőfülke ---------- */
  var fulke = '<path d="M336 380 L336 222 Q336 212 346 212 L392 212 Q402 212 404 224 L410 300 L410 380 Z" fill="url(#mk-yel)" stroke="#7a5a08" stroke-width="1.4"/>' +
    '<path d="M344 226 Q344 220 350 220 L388 220 Q396 220 397 228 L402 296 L344 296 Z" fill="url(#mk-glass)" stroke="#2a2e33" stroke-width="1.6"/>' +
    '<path d="M346 304 L402 304 L402 340 L346 340 Z" fill="url(#mk-glass)" stroke="#2a2e33" stroke-width="1.4" opacity=".8"/>' +
    // kezelő az ülésben, botkormánnyal
    '<path d="M352 296 L352 270 Q352 262 360 262 L366 262 L366 296 Z" fill="#2a2e33"/>' +
    '<circle cx="374" cy="250" r="8" fill="#f0c9a8" stroke="#8a5a3c" stroke-width=".8"/>' +
    '<path d="M368 242 Q374 234 382 242 L382 246 L366 246 Z" fill="#f2b81c" stroke="#7a5a08" stroke-width=".8"/>' +
    '<path d="M368 260 L380 260 L384 290 L366 290 Z" fill="#e65c1e" stroke="#8a3410" stroke-width=".8"/>' +
    '<path d="M382 270 L392 282 L392 290" fill="none" stroke="#f0c9a8" stroke-width="3" stroke-linecap="round"/>' +
    rect(390, 284, 4, 12, '#1d1f22', ' stroke="none"') + '<circle cx="392" cy="283" r="3" fill="#d64545"/>' +
    '<path d="M346 230 L362 226" stroke="rgba(255,255,255,.7)" stroke-width="2" stroke-linecap="round"' + NS + '/>';

  /* ---------- 9. Gém ---------- */
  var gem = poly([[414, 362], [524, 176], [552, 166], [664, 194], [662, 220], [556, 206], [446, 386]], 'url(#mk-yel)') +
    '<path d="M424 360 L530 186 L552 178 L654 202" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"' + NS + '/>' +
    poly([[486, 262], [500, 252], [508, 270], [494, 276]], '#c98d0e', ' stroke="#7a5a08" stroke-width=".8"') +
    poly([[540, 168], [556, 160], [560, 172]], '#c98d0e', ' stroke="#7a5a08" stroke-width=".8"') +
    poly([[420, 360], [448, 360], [452, 398], [420, 398]], '#c98d0e', ' stroke="#7a5a08" stroke-width="1"') +
    pin(430, 374, 9) + pin(656, 208, 8);

  /* ---------- 10. Gémemelő munkahengerek ---------- */
  var gemhenger = cylinder(452, 394, 500, 264, 0.62, 16);

  /* ---------- 11. Kanálszár (karral és karhengerrel) ---------- */
  var kar = poly([[630, 146], [652, 138], [680, 206], [720, 418], [700, 424], [640, 212]], 'url(#mk-yel)') +
    '<path d="M640 148 L668 208 L708 414" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"' + NS + '/>' +
    poly([[660, 246], [674, 240], [678, 256]], '#c98d0e', ' stroke="#7a5a08" stroke-width=".8"') +
    cylinder(552, 168, 640, 148, 0.6, 14) + pin(710, 422, 7);

  /* ---------- 12. Kanál fogakkal (kanálhengerrel és csuklórúddal) ---------- */
  var kanal = '<path d="M698 414 L740 408 C764 420 768 458 750 482 L728 498 L704 504 L712 490 L728 480 C742 462 740 438 722 428 L702 428 Z" fill="url(#mk-yel)" stroke="#7a5a08" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M712 432 C732 438 736 462 724 478 L712 488 C706 470 700 450 712 432 Z" fill="#7a5a38" opacity=".9"' + NS + '/>';
  [[704, 504], [714, 498], [724, 492]].forEach(function (p) { kanal += poly([[p[0], p[1]], [p[0] - 12, p[1] + 6], [p[0] - 2, p[1] - 6]], '#6b7380', ' stroke="#2a2e33" stroke-width=".8"'); });
  kanal += cylinder(668, 250, 716, 396, 0.55, 12) +
    '<path d="M716 396 L730 410 M716 396 L702 408" stroke="#5d6672" stroke-width="5" stroke-linecap="round"/>' + pin(730, 410, 4) + pin(702, 408, 4);

  /* ---------- 13. Hidraulikatömlők ---------- */
  var tomlok = '<path d="M414 344 C404 330 394 322 300 322 L278 340" fill="none" stroke="#d64545" stroke-width="3"/>' +
    '<path d="M420 344 C420 318 300 316 296 330" fill="none" stroke="#2f6fd0" stroke-width="3"/>' +
    '<path d="M430 342 L456 388 M436 342 L462 386" fill="none" stroke="#d64545" stroke-width="2.6"/>' +
    '<path d="M440 346 L520 196 L546 180" fill="none" stroke="#d64545" stroke-width="2.6"/>' +
    '<path d="M446 350 L526 202 L556 186" fill="none" stroke="#2f6fd0" stroke-width="2.6"/>' +
    '<path d="M552 178 L656 202 L664 244" fill="none" stroke="#d64545" stroke-width="2.4"/>' +
    '<path d="M556 186 L652 210 L660 250" fill="none" stroke="#2f6fd0" stroke-width="2.4"/>';

  /* ---------- Feliratok ---------- */
  var overlay = wtx(124, 350, 'ellen-', '#e8eaed', 'middle', 10) + wtx(124, 362, 'súly', '#e8eaed', 'middle', 10) +
    wtx(212, 352, 'dízel-', '#ffffff', 'middle', 9.5) + wtx(212, 363, 'motor', '#ffffff', 'middle', 9.5) +
    otx(262, 296, 'szivattyú', 'middle', 10) + otx(300, 388, 'olaj', 'middle', 9.5) +
    otx(422, 330, 'szelepek', 'middle', 9.5) + otx(372, 206, 'fülke', 'middle', 10.5) +
    otx(604, 242, 'gém', 'middle', 11) + otx(462, 300, 'gémhenger', 'end', 10) +
    otx(694, 300, 'kanálszár', 'start', 10.5) + otx(772, 468, 'kanál', 'start', 11) +
    otx(290, 492, 'lánctalp', 'middle', 11) + otx(596, 140, 'karhenger', 'middle', 10);

  STUDIE.addModel({
    id: 'markolo',
    title: 'Hidraulikus markológép',
    icon: '🚜',
    color: '#c98d0e',
    category: 'Járművek',
    keywords: 'markoló markológép kotró kotrógép exkavátor lánctalpas hidraulika hidraulikus Pascal-törvény nyomás munkahenger dugattyú dugattyúrúd szivattyú axiáldugattyús olaj olajtartály szűrő vezérlőtömb útváltó szelep tolattyú botkormány joystick gém gémhenger kanálszár karhenger kanál kanálhenger fog forgózsámoly forgatómotor ellensúly dízelmotor lánctalp lánckerék feszítőkerék talpgörgő hidromotor építőgép földmunka Bramah excavator hydraulics',
    summary: 'A markoló minden mozdulata olajjal történik: a dízelmotor egy szivattyút hajt, amely nagy nyomású olajat nyom a munkahengerekbe. A Pascal-törvény szerint a nyomás a zárt olajban mindenhová eljut, és a nagy felületű dugattyúkon óriási erővé alakul – ez emeli a gémet, húzza a kanalat, forgatja a felsővázat és hajtja a lánctalpat.',
    scale: 'egy közepes, kb. 20 tonnás gép kb. 9–10 m hosszú szállítási helyzetben, kb. 3 m magas; kanál kb. 1 m³',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Hogyan emel fel egy kar több tonnás földet, miközben a kezelő csak két kis botkormányt mozgat? A titok a **hidraulika**: zárt csövekben áramló **olaj**, amely szinte összenyomhatatlan.\n\nA **Pascal-törvény** szerint a zárt folyadékra kifejtett nyomás **minden irányban változatlanul** terjed. Ha egy kis dugattyút kis erővel nyomsz, ugyanaz a nyomás egy **nagy felületű** dugattyút annyiszor nagyobb erővel tol, ahányszor nagyobb a felülete (balra fent: 100 N-ból 5000 N lesz).\n\nA gépben a **dízelmotor** hajtja a **szivattyút**, amely kb. **300–350 bar** nyomású olajat ad. A kezelő a **botkormányokkal** a **vezérlőtömb** szelepeit állítja: ezek döntik el, melyik **munkahengerbe** és melyik oldalára folyjon az olaj. A hengerek tolják és húzzák a **gémet**, a **kanálszárat** és a **kanalat**; hidraulikus motorok forgatják a **felsővázat** és hajtják a **lánctalpakat**. ⚠ Működő markoló hatósugarába soha ne menj be: a kezelő nem lát mindenhová, és a forgó felsőváz hátulja is elüthet!',
    parts: [
      {
        id: 'lanctalp', z: 1, name: 'Lánctalpas futómű', svg: lanctalp, explode: [0, 40], badge: [452, 452], en: 'crawler undercarriage (track, sprocket, idler, rollers)',
        what: 'A lánctalp egy körbefutó, acél **talplemezekből** álló lánc. Mivel nagy felületen fekszik a földön, a gép súlya **szétoszlik**: a nyomás a talajra kicsi, így a nehéz gép sem süllyed bele a sárba, és stabilan áll ásás közben. Hátul a **hajtó lánckerék** hajtja (egy hidraulikus motor forgatja), elöl a **feszítőkerék** feszesen tartja, alul **talpgörgők** viszik a súlyt. Kanyarodáskor a két lánctalp eltérő sebességgel vagy ellentétes irányban halad – így a gép a helyében is meg tud fordulni.',
        madeOf: 'Edzett **acél** talplemezek és lánctagok csapokkal, öntött acél lánckerék, görgők, hidraulikus hajtómotor bolygóművel; nagyon puha talajhoz vagy aszfalthoz **gumi** lánctalp is van.',
        how: 'A lánctagokat kovácsolják és edzik, hogy kopásállók legyenek; a csapokat sajtolják a helyükre. A lánc feszességét egy zsírral töltött munkahenger állítja a feszítőkerék mögött.',
        uni: 'A talajnyomás `p = m·g / A`: egy 20 tonnás gép két, egyenként kb. 0,6 m széles és kb. 3,5 m hosszan felfekvő lánctalpon kb. `196 kN / 4,2 m² ≈ 47 kPa` – ez csak kb. kétszerese annak, amit egy álló ember talpa fejt ki (70 kg kb. 300 cm²-en kb. 23 kPa), pedig a gép kb. 280-szor nehezebb. A haladás hajtása **hidrosztatikus**: a szivattyú olajárama a hidromotor nyelési térfogatán át szabja meg a fordulatszámot, a nyomás pedig a nyomatékot.',
        fact: 'A lánctalpat a 20. század elején mezőgazdasági traktorokon kezdték használni, később harckocsik is ezzel kaptak terepjáró képességet.'
      },
      {
        id: 'forgozsamoly', z: 2, name: 'Forgózsámoly és forgatómotor', svg: forgo, explode: [0, 20], badge: [226, 404], en: 'slewing ring (swing bearing) and swing motor',
        what: 'A forgózsámoly egy hatalmas **golyóscsapágy** a futómű és a felsőváz között. Belső **fogaskoszorúján** egy kis fogaskerék gördül, amelyet egy **hidraulikus motor** hajt (a rajzon a szürke doboz a felsővázon). Így a gép teljes felső része a fülkével, a gémmel és a kanállal **körbe-körbe forgatható**, miközben a lánctalpak állnak.',
        madeOf: 'Edzett **acél** gyűrűk, acélgolyók, belső fogazás, tömítések; a forgatómotor mellett bolygómű és rögzítőfék.',
        how: 'A csapágygyűrűket kovácsolják, esztergálják, a golyópályákat és a fogakat edzik és köszörülik. A felsőváz csavarokkal kapcsolódik a gyűrűhöz.',
        fact: 'A forgatáskor a kanál teljes rakománya körbe lendül – ezért a kezelők finoman indítják és fékezik a forgást, különben a gép megbillenhet.'
      },
      {
        id: 'ellensuly', z: 3, name: 'Ellensúly', svg: ellensuly, explode: [-30, 0], badge: [96, 294], en: 'counterweight',
        lesson: 'fiz-alap/energia-munka',
        what: 'A gép hátulján lévő nehéz **öntöttvas** tömb. Amikor a gém messzire előrenyúlik és teli kanalat emel, a gép **előre billenne** – az ellensúly hátul ezt kiegyensúlyozza, mint a mérleghinta másik végén ülő gyerek. A gém, a kanál és a rakomány **forgatónyomatéka** így nem borítja fel a gépet.',
        madeOf: 'Öntöttvas vagy betonnal töltött acélszekrény, akár több tonnás.',
        how: 'Homokformába öntik, majd csavarokkal rögzítik a felsőváz hátuljára; szállításhoz egyes gépeknél leszerelhető.',
        uni: 'A billenési határ a billenőél (a lánctalp első vagy oldalsó görgője) körüli nyomatékok egyensúlya: `Σ M = m_ellensúly·g·a − (m_gém+kar+kanál+teher)·g·b ≥ 0`. A gyártók emelési táblázatai a megengedett terhet a kinyúlás és a forgási szög (oldalt kisebb a támasz!) függvényében adják meg, az ISO 10567 szabvány szerint a billenési teher 75%-ára vagy a hidraulikus emelőképesség 87%-ára korlátozva (a kisebbik számít).',
        fact: 'Oldalra fordulva a markoló könnyebben felborul, mint előre: oldalra csak a lánctalp szélessége ad támaszt, előre a teljes hossza.'
      },
      {
        id: 'motor', z: 4, name: 'Dízelmotor (hűtővel)', svg: motor, explode: [0, -30], badge: [196, 288], en: 'diesel engine with radiator',
        what: 'A gép „szíve” egy **dízelmotor**, de a markolónál nem a kerekeket hajtja, hanem egyetlen dolgot: a **hidraulikaszivattyút**. A motor állandó, beállított fordulatszámon jár, a hidraulika pedig a szükséges munkát onnan veszi el. A motor előtt egy **hűtő** és ventilátor hűti a motor hűtővizét és a hidraulikaolajat is.',
        madeOf: 'Öntöttvas motorblokk, acél főtengely, hengerek, turbófeltöltő, üzemanyag-befecskendezés, hűtőrács alumíniumból.',
        how: 'A motort gyárban teljesen összeszerelik és kipróbálják, majd rugalmas bakokra ültetve szerelik be a felsővázba, közvetlenül összekapcsolva a szivattyúval.',
        fact: 'Már léteznek akkumulátoros, elektromos markolók is: városban, beltérben és alagútban nagy előny, hogy nincs kipufogógáz, és sokkal halkabbak.'
      },
      {
        id: 'szivattyu', z: 5, name: 'Hidraulikaszivattyú', svg: szivattyu, explode: [0, -46], badge: [290, 318], en: 'variable-displacement axial piston pump',
        terms: ['e-mobilitas/hatasfok'],
        what: 'A szivattyú a motor forgását **olajáramlássá** alakítja: a tartályból szívja az olajat, és nagy nyomással a vezérlőtömbbe nyomja. Belsejében sok kis **dugattyú** van egy forgó hengerdobban; egy ferde lap (a „billenő tárcsa”) állásától függ, hogy fordulatonként mennyi olajat szállítanak. Így a szivattyú csak annyi olajat ad, amennyi éppen kell – ez üzemanyagot spórol.',
        madeOf: 'Edzett és csiszolt **acél** dugattyúk és hengerdob, bronz csúszófelületek, öntöttvas ház, tömítések.',
        how: 'A dugattyúkat és a hengerfuratokat mikrométer pontossággal köszörülik, hogy alig legyen köztük rés – különben a 300 bar nyomású olaj elszivárogna.',
        uni: 'Az axiáldugattyús szivattyú fordulatonkénti térfogata (nyelési térfogata) `V = z·A_d·D·tan α` (z: dugattyúszám, A_d: dugattyúfelület, D: osztókör-átmérő, α: a tárcsa szöge). Teljesítménye `P = p·Q / η` – pl. 300 bar és 200 l/perc mellett `P = 3·10⁷ Pa · 3,33·10⁻³ m³/s ≈ 100 kW`, ezért kell ekkora motor. A **terhelésérzékelő** (load sensing) szabályozás a szivattyú nyomását mindig csak a legnagyobb igényű fogyasztó nyomása fölé állítja egy kis különbséggel, csökkentve a fojtási veszteséget.',
        fact: 'A hidraulikaolaj egy-egy csepp szivárgása is komoly jel: a 300 bar-os olajsugár olyan vékony és erős lehet, hogy átszúrja a bőrt – ezért tömlőt soha nem szabad kézzel „tapogatva” keresni.'
      },
      {
        id: 'tartaly', z: 4, name: 'Olajtartály és szűrő', svg: tartaly, explode: [0, -60], badge: [326, 296], en: 'hydraulic oil tank with filter',
        what: 'A hidraulikaolaj **tárolója**: innen szívja a szivattyú az olajat, és ide folyik vissza a hengerekből a már „elhasznált”, kis nyomású olaj. A tartályban az olaj megnyugszik, a légbuborékok és a szennyeződések kiválnak, a **szűrő** pedig kiszűri a kopásból származó apró fémszemcséket. Oldalt egy **kémlelőablakon** lehet ellenőrizni az olajszintet.',
        madeOf: 'Acéllemez tartály, papír vagy üvegszálas szűrőbetét, légszűrős betöltőnyílás, kémlelőablak; a rendszerben jellemzően néhány száz liter hidraulikaolaj kering.',
        how: 'A tartályt hegesztik és belül festik; a visszatérő olaj útjába terelőlemezeket tesznek, hogy hosszabb úton, lassan érjen a szívóoldalhoz.',
        fact: 'A hidraulika ellensége a piszok: egyetlen homokszem is megkarcolhatja a szelepeket, ezért a szűrőt rendszeresen cserélik, és az olajat is elemzik.'
      },
      {
        id: 'szelep', z: 6, name: 'Vezérlőtömb (útváltó szelepek)', svg: szelep, explode: [20, 30], badge: [452, 330], en: 'main control valve (directional spool valves)',
        what: 'A vezérlőtömb a hidraulika „elosztó központja”. Benne több **tolattyús szelep** van – minden mozgásnak (gém, kar, kanál, forgatás, haladás) egy. Amikor a kezelő megmozdítja a botkormányt, a hozzá tartozó szelep tolattyúja elcsúszik, és az olajat a munkahenger **egyik vagy másik oldalára** engedi, a másik oldalról pedig visszavezeti a tartályba. Minél jobban kitéríti a kezelő a botkormányt, annál több olaj folyik, annál **gyorsabb** a mozgás.',
        madeOf: 'Öntöttvas vagy acél tömb pontosan illesztett **acél tolattyúkkal**, rugókkal, nyomáshatároló szelepekkel.',
        how: 'A tömb furatait és a tolattyúkat nagyon pontosan megmunkálják, majd párban illesztik őket. Egy **nyomáshatároló szelep** védi a rendszert: ha a nyomás túl nagy lenne, kinyit és visszaengedi az olajat a tartályba.',
        fact: 'A botkormány a legtöbb gépen nem közvetlenül a nagy szelepet mozgatja, hanem egy kis nyomású „vezérlőolajat” – így a kezelőnek nem kell nagy erőt kifejtenie.'
      },
      {
        id: 'fulke', z: 5, name: 'Vezetőfülke botkormányokkal', svg: fulke, explode: [-20, -40], badge: [420, 228], en: 'operator cab with joysticks',
        what: 'A kezelő a fülkében ül, két **botkormánnyal** (joystickkal) irányítja a gém, a kanálszár, a kanál mozgását és a forgatást, két **pedállal vagy karral** pedig a lánctalpakat. A fülke erős acélvázas, hogy borulás vagy leeső tárgy esetén is védje a kezelőt. Kijelzőn látja a motor és a hidraulika adatait, sok gépen kamerák mutatják a gép mögötti területet is.',
        madeOf: '**Acélvázas** biztonsági fülke (borulás- és ráesés-védelem), edzett vagy ütésálló üveg, rugózott ülés, klíma, kijelzők.',
        how: 'A fülkét külön gyártják és rugalmas bakokra ültetik, hogy a rezgés kevésbé jusson el a kezelőhöz.',
        fact: 'A gyakorlott kezelők annyira finoman bánnak a géppel, hogy a kanállal akár egy tojást is fel tudnak emelni összetörés nélkül – ezt versenyeken is bemutatják.'
      },
      {
        id: 'gem', z: 6, name: 'Gém', svg: gem, explode: [0, -24], badge: [566, 196], en: 'boom',
        what: 'A gém a gép „felkarja”: egy hajlított, üreges acélgerenda, amely a felsőváz elején egy csapon fordul el. A **gémemelő hengerek** emelik és engedik le. A hajlított, „banán” alak segít abban, hogy a kanál a gép előtt mélyre és messzire is elérjen.',
        madeOf: 'Nagy szilárdságú **acéllemezekből** hegesztett, belül üreges szekrényszerkezet, edzett acél csapok és perselyek.',
        how: 'A lemezeket lézerrel vágják, hajlítják, majd robotok hegesztik össze. A csapfuratokat a hegesztés után fúrják ki pontosan egy vonalba.',
        uni: 'Az üreges szekrénykeresztmetszet hajlításra és csavarásra is merev, kis tömeg mellett: a hajlítófeszültség `σ = M/K`, ahol a keresztmetszeti tényező (K) a falak tengelytől való távolságával négyzetesen nő. A gém tömegét minimalizálni kell, mert minden kilogrammja „elveszi” a hasznos emelőképességet és az ellensúly szükségletét növeli.',
        fact: 'A gém és a kanálszár hegesztési varratait rendszeresen ellenőrzik, mert a sok ezer ismétlődő terhelés miatt fáradásos repedések keletkezhetnek.'
      },
      {
        id: 'gemhenger', z: 7, name: 'Gémemelő munkahenger', svg: gemhenger, explode: [20, 10], badge: [494, 316], en: 'boom hydraulic cylinder',
        lesson: 'fiz-alap/nyomas',
        what: 'A **munkahenger** egy acélcső, benne egy **dugattyúval** és a hozzá erősített, fényesre krómozott **dugattyúrúddal**. Ha a dugattyú **egyik oldalára** nyomják az olajat, a rúd **kitolódik**, ha a **másik oldalára**, **behúzódik** (kettős működésű henger). A gémet általában két egymás mellett lévő henger emeli. Az erő a nyomás és a dugattyú felületének szorzata: `F = p · A`.',
        madeOf: 'Hidegen húzott, belül csiszolt **acélcső**, edzett és **krómozott** acél dugattyúrúd, dugattyú tömítésekkel, csapszemek.',
        how: 'A cső belsejét tükörsimára hónolják, a rudat köszörülik és krómbevonattal védik a kopástól és a rozsdától. Végül minden hengert nyomáspróbának vetnek alá.',
        uni: 'Kitolásnál a teljes dugattyúfelület dolgozik, behúzásnál csak a rúd körüli **gyűrűfelület**: `F_ki = p·π·D²/4`, `F_be = p·π·(D² − d²)/4`. Egy 140 mm-es furatú henger 300 bar-on kb. `3·10⁷ Pa · 0,0154 m² ≈ 462 kN` erőt fejt ki – ez kb. 47 tonna súlyának felel meg. A kitolási sebesség `v = Q/A`, ezért ugyanannyi olajjal a henger behúzáskor gyorsabb.',
        fact: 'A krómozott dugattyúrudat nem szabad megsérteni: egy kis karcolás is tönkreteheti a tömítést, és a henger szivárogni kezd.'
      },
      {
        id: 'kar', z: 7, name: 'Kanálszár és karhenger', svg: kar, explode: [24, -10], badge: [688, 272], en: 'arm (stick, dipper) and arm cylinder',
        what: 'A kanálszár a gép „alkarja”: a gém végén egy csapon fordul el. A gém tetején ülő **karhenger** húzza a gép felé (ez az ásás fő mozdulata: a kanál „behúz” a földbe) vagy tolja ki előre. Minél hosszabb a kanálszár, annál mélyebbre és messzebbre ér a gép – cserébe kisebb erővel ás.',
        madeOf: 'Hegesztett acél szekrényszerkezet, edzett acél csapok, kopásálló perselyek.',
        how: 'A gémhez hasonlóan készül; a nagy kopásnak kitett helyeken vastagabb lemezzel erősítik.',
        fact: 'A kanálszár végére a kanál helyett más szerszámot is lehet tenni: bontókalapácsot, markolót (polipot), fúrót, betonvágót – ezért sokoldalú gép a kotró.'
      },
      {
        id: 'kanal', z: 8, name: 'Kanál és kanálhenger', svg: kanal, explode: [30, 20], badge: [782, 432], en: 'bucket with teeth and bucket cylinder',
        what: 'A kanál a talajba vágó és a földet befogadó „marok”. Élén cserélhető **fogak** vannak, amelyek könnyen beleharapnak a kemény talajba. A **kanálhenger** egy csuklós rúdszerkezeten át forgatja a kanalat: behúzáskor a kanál megtelik, kifelé fordítva pedig kiönti a földet. Egy 20 tonnás gép kanala kb. 1 m³-es – ez kb. 1,5–2 tonna földet jelent.',
        madeOf: 'Kopásálló, nagy keménységű **acéllemez**, öntött acél fogak és foghegyek, hegesztett erősítések.',
        how: 'A kanalat lemezekből hegesztik; a fogakat csak egy csappal rögzítik, így elkopás után gyorsan cserélhetők.',
        fact: 'Egy köbméter föld tömege a talaj fajtájától és nedvességétől függ: a laza homok könnyebb, a nedves agyag és a kő nehezebb.'
      },
      {
        id: 'tomlok', z: 9, name: 'Hidraulikatömlők és csövek', svg: tomlok, explode: [0, 0], badge: [534, 238], en: 'hydraulic hoses and pipes',
        what: 'Az olaj a vezérlőtömbtől a munkahengerekig acélcsöveken és hajlékony **tömlőkön** jut el. Minden hengerhez **két** vezeték megy: az egyiken jön a **nagy nyomású** olaj (piros), a másikon folyik vissza a tartályba (kék). Ha a henger irányt vált, a két vezeték szerepe is felcserélődik.',
        madeOf: 'Belső gumicső, több réteg **acélhuzal-fonat** erősítés, külső kopásálló gumiburkolat; a végeken préselt acél csatlakozók.',
        how: 'A tömlőket a kívánt hosszra vágják, a csatlakozókat géppel rájuk préselik, majd minden tömlőt nyomáspróbának vetnek alá.',
        fact: '⚠ Nyomás alatt lévő hidraulikarendszert soha ne bonts meg: az előbb engedd le a gém és a kanál nyomását a földre, és kapcsold ki a gépet.'
      }
    ],
    uni: {
      text: 'A hidraulikus kotró egyetemi szemmel **hidrosztatikus hajtás**: a mechanikai teljesítményt (motor) a szivattyú hidraulikus teljesítménnyé (`P = p·Q`) alakítja, amelyet a munkahengerek (`F = p·A`, `v = Q/A`) és hidromotorok (`M = p·V/2π`) alakítanak vissza mechanikaivá.\n\n**Pascal-törvény:** nyugvó, zárt folyadékban a nyomás minden irányban egyformán terjed; a nyomás a folyadékban csak a magassággal (`ρ·g·h`) változik, ami 300 bar mellett elhanyagolható. Az erőátvitel „ára” az út: ha a nagy dugattyú 50-szer nagyobb erőt fejt ki, 50-szer kisebb utat tesz meg – az **energia megmarad** (`F₁·s₁ = F₂·s₂`, veszteségek nélkül).\n\n**Veszteségek:** a szelepeken fellépő **fojtási veszteség** (`ΔP = Δp·Q`) hővé alakul, ezért kell olajhűtő. A terhelésérzékelő rendszerek, az elektrohidraulikus vezérlés és a hibrid megoldások (pl. a forgatás fékezési energiájának visszanyerése) ezt csökkentik. Az olaj kis, de nem nulla összenyomhatósága (kompressziómodulus kb. 1,4–1,8 GPa) és a tömlők rugalmassága a rendszer dinamikáját (lengések) is befolyásolja.',
      terms: ['e-mobilitas/hatasfok', 'mechanika/nyomatek', 'mechanika/hajlitonyomatek']
    },
    steps: [
      { icon: '🔥', title: '1. Jár a motor', text: 'A **dízelmotor** állandó fordulaton hajtja a **szivattyút**, amely a **tartályból** szívja az olajat.', parts: ['motor', 'szivattyu', 'tartaly'] },
      { icon: '🕹️', title: '2. A kezelő mozdít', text: 'A **fülkében** a kezelő megmozdítja a botkormányt; a **vezérlőtömb** megfelelő szelepe kinyit.', parts: ['fulke', 'szelep'] },
      { icon: '➡️', title: '3. Áramlik az olaj', text: 'A nagy nyomású olaj a **tömlőkön** át a kiválasztott **munkahenger** egyik oldalára áramlik, a másik oldalról az olaj visszafolyik a tartályba.', parts: ['tomlok', 'gemhenger'] },
      { icon: '💪', title: '4. Mozdul a gém, a kar, a kanál', text: 'A hengerek tolják és húzzák a **gémet**, a **kanálszárat** és a **kanalat**: a kanál beleharap a földbe és megtelik.', parts: ['gem', 'kar', 'kanal'] },
      { icon: '🔄', title: '5. Fordulás', text: 'A **forgózsámolyon** a forgatómotor elfordítja a felsővázat a teherautó felé; az **ellensúly** közben megakadályozza a billenést.', parts: ['forgozsamoly', 'ellensuly'] },
      { icon: '🚚', title: '6. Ürítés és haladás', text: 'A kanál kifordul, a föld a platóra hullik. Ha a gépnek arrébb kell mennie, hidromotorok hajtják a **lánctalpakat**.', parts: ['kanal', 'lanctalp'] }
    ],
    history: [
      { year: '1650-es évek', text: 'Blaise **Pascal** francia tudós leírja, hogy a zárt folyadékban a nyomás minden irányban egyformán terjed – ez a **Pascal-törvény**.' },
      { year: '1795', text: 'Joseph **Bramah** angol feltaláló szabadalmaztatja a **hidraulikus prést**: a Pascal-törvény első nagy gyakorlati alkalmazása.' },
      { year: '1839', text: 'William **Otis** amerikai mérnök szabadalmat kap a **gőzkotróra**, amely kötelekkel mozgatott kanállal ásott – vasútépítéseken használták.' },
      { year: '20. század eleje', text: 'A gőzgépet felváltja a dízel- és benzinmotor; a kotrók még kötelekkel és csörlőkkel mozgatják a kanalat.' },
      { year: '1950–1960-as évek', text: 'Európában megjelennek és gyorsan elterjednek a **teljesen hidraulikus** kotrógépek (pl. a francia Poclain gépei): a kötélszerkezetet a munkahengerek váltják fel.' },
      { year: '2008', text: 'Megjelenik az első sorozatgyártású **hibrid** hidraulikus kotró, amely a felsőváz forgatásakor fékezéskor visszanyert energiát kondenzátorban tárolja.' },
      { year: 'napjaink', text: 'GPS-es gépirányítás, kamerák és radarok segítik a kezelőt; megjelennek az **akkumulátoros** és a távirányítású vagy részben önműködő gépek.' }
    ],
    quiz: [
      { q: 'Mit mond ki a Pascal-törvény (zárt, nyugvó folyadékra)?', options: ['A nyomás minden irányban ugyanúgy terjed', 'A nyomás csak lefelé, az edény aljára hat', 'A nyomás a folyadék színétől függ', 'A nyomás útközben mindig a felére csökken'], answer: 0, explain: 'A zárt folyadékra kifejtett nyomás változatlanul eljut a folyadék minden pontjára és az edény minden falára.' },
      { q: 'A kis dugattyú felülete 1 cm², a nagyé 50 cm². A kicsit 100 N erővel nyomják. Mekkora erő hat a nagy dugattyúra (súrlódás nélkül)?', options: ['5000 N', '100 N', '50 N', '150 N'], answer: 0, explain: 'A nyomás mindkét dugattyúnál ugyanakkora, ezért az erő a felülettel arányos: 100 N · 50 = 5000 N.' },
      { q: 'Mi hajtja a markoló hidraulikaszivattyúját?', options: ['A dízelmotor', 'A kanál mozgása', 'A lánctalp gördülése', 'Egy kézi pumpa a fülkében'], answer: 0, explain: 'A dízelmotor egyetlen fő feladata a szivattyú hajtása; minden mozgás a szivattyú által adott olajjal történik.' },
      { q: 'Miért van a markoló hátulján nagy, nehéz ellensúly?', options: ['Hogy teherrel se boruljon előre', 'Hogy gyorsabban haladjon a lánctalpon', 'Hogy a motor jobban lehűljön', 'Hogy kevesebb üzemanyagot fogyasszon'], answer: 0, explain: 'Az előrenyúló gém és a teli kanál előre billentené a gépet; a hátsó ellensúly ezt kiegyensúlyozza, mint a mérleghinta másik oldalán ülő gyerek.' },
      { q: 'Miért jobb a lánctalp a puha, sáros talajon, mint a kerék?', options: ['Nagy felületen oszlik el a gép súlya', 'Mert a lánctalp gyorsabb, mint a kerék', 'Mert a lánctalp könnyebb, mint a kerék', 'Mert a lánctalpat nem kell karbantartani'], answer: 0, explain: 'A nagy felfekvési felület miatt kicsi a talajra ható nyomás, ezért a nehéz gép sem süllyed bele a sárba.' },
      { q: 'Mit csinál a munkahenger, amikor olajat nyomnak bele?', options: ['Kitolja vagy behúzza a dugattyúrudat', 'Felmelegíti a motor hűtővizét', 'Körbeforgatja a gép felsővázát a zsámolyon', 'Megszűri az olajat a portól'], answer: 0, explain: 'Attól függően, hogy a dugattyú melyik oldalára jut az olaj, a rúd kitolódik vagy behúzódik. A forgatást hidraulikus motor végzi.' },
      { q: 'Melyik mozdulatért felel a forgózsámoly a forgatómotorral?', options: ['A felsőváz körbefordításáért', 'A kanál kinyitásáért', 'A gém felemeléséért és leengedéséért', 'A lánctalp megfeszítéséért'], answer: 0, explain: 'A forgózsámoly egy nagy csapágy a futómű és a felsőváz között; a forgatómotor ezen fordítja körbe a gép felső részét.' },
      { q: 'Miért olajat és nem levegőt használnak a markoló hidraulikájában?', options: ['Mert az olaj szinte összenyomhatatlan', 'Mert az olaj könnyebb a levegőnél', 'Mert a levegő túl drága lenne', 'Mert a levegő nem áramlik a csövekben'], answer: 0, explain: 'Az összenyomhatatlan olaj a nyomást azonnal és pontosan továbbítja, így a mozgás erős és jól irányítható. A levegő összenyomódna, mint egy rugó.' }
    ]
  });
})();
