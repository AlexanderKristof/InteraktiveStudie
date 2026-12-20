/* Modell: felülcsapott vízimalom metszetben – a vízkerék oldalról, a tengely a malomházba fut (a jobb láthatóság
 * kedvéért a kerék és a bütykös kerék síkja el van fordítva): zsilip és vízvezető vályú, vízkerék, tengely,
 * bütykös kerék, orsókerék a malomorsóval, futókő és fekvőkő, garat, lisztcső és lisztláda szitával, alvízcsatorna.
 * Jobbra: alulcsapott és felülcsapott kerék, a fekvőkő rovátkázása és az áttétel. Vázlatos, nem méretarányos rajz. */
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
  function P(cx, cy, r, a) { return f(cx + r * Math.cos(a)) + ' ' + f(cy + r * Math.sin(a)); }
  /* egyszerű vízkerék a betétrajzhoz: lapátok vagy cellák */
  function miniWheel(cx, cy, r, buckets) {
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#6b4a26" stroke-width="3"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 9) + '" fill="none" stroke="#6b4a26" stroke-width="1.6"/>';
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * 2 * Math.PI;
      s += '<path d="M' + P(cx, cy, 5, a) + ' L' + P(cx, cy, r - 9, a) + '" stroke="#8a6234" stroke-width="1.4"/>';
      s += buckets ? '<path d="M' + P(cx, cy, r - 9, a) + ' L' + P(cx, cy, r, a + 0.12) + '" stroke="#6b4a26" stroke-width="1.6"/>'
        : '<path d="M' + P(cx, cy, r - 9, a) + ' L' + P(cx, cy, r + 7, a) + '" stroke="#6b4a26" stroke-width="2.4"/>';
    }
    return s + '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#3a2a16"/>';
  }

  var defs = '<defs>' +
    '<linearGradient id="vm-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a866"/><stop offset=".5" stop-color="#a8743a"/><stop offset="1" stop-color="#6b4a26"/></linearGradient>' +
    '<linearGradient id="vm-woodh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5c2c"/><stop offset=".45" stop-color="#d9a866"/><stop offset="1" stop-color="#6b4a26"/></linearGradient>' +
    '<linearGradient id="vm-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc4ef"/><stop offset="1" stop-color="#2f78b8"/></linearGradient>' +
    '<linearGradient id="vm-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8d4cc"/><stop offset=".5" stop-color="#a8a298"/><stop offset="1" stop-color="#6e695f"/></linearGradient>' +
    '<radialGradient id="vm-stoneface" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#e2ded6"/><stop offset="1" stop-color="#9a9488"/></radialGradient>' +
    '<linearGradient id="vm-wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#efe3cc"/><stop offset="1" stop-color="#d8c6a4"/></linearGradient>' +
    '<linearGradient id="vm-roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b5573a"/><stop offset="1" stop-color="#7a3420"/></linearGradient>' +
    '<linearGradient id="vm-flour" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e8e2d4"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér: cím, part, malomház metszete, betétkeretek ---------- */
  var backdrop = defs +
    txt(14, 24, 'Vízimalom – metszet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'felülcsapott kerék; a malomház fala felnyitva', 'lbl-muted') +
    // part és talaj
    '<path d="M288 500 L592 500 L592 556 L288 556 Z" fill="#a98a5a" opacity=".35"' + NS + '/>' +
    '<path d="M288 500 L592 500" stroke="#6b8a3a" stroke-width="3"' + NS + '/>' +
    '<path d="M10 284 L40 284 L40 556" stroke="#6b8a3a" stroke-width="2" fill="none" opacity=".6"' + NS + '/>' +
    // malomház: tető, falak, belső tér, födém
    '<path d="M282 124 L440 56 L598 124 Z" fill="url(#vm-roof)" stroke="#5a2414" stroke-width="1.4"' + NS + '/>' +
    '<path d="M300 124 L580 124 L580 500 L300 500 Z" fill="url(#vm-wall)" stroke="#8a7550" stroke-width="1.4"' + NS + '/>' +
    '<path d="M312 132 L568 132 L568 494 L312 494 Z" fill="rgba(90,70,40,.08)" stroke="#8a7550" stroke-width="1" stroke-dasharray="5 4"' + NS + '/>' +
    '<rect x="312" y="300" width="256" height="10" fill="url(#vm-wood)" stroke="#5a3d1c" stroke-width="1"' + NS + '/>' +
    // a malomorsó alsó csapágygerendája
    '<rect x="410" y="362" width="44" height="8" fill="url(#vm-wood)" stroke="#5a3d1c" stroke-width="1"' + NS + '/>' +
    txt(320, 148, 'kőpadlás', 'lbl-muted', ' font-size="10"') + txt(320, 326, 'kerékház', 'lbl-muted', ' font-size="10"') +
    // betétkeretek
    '<g' + NS + '><rect x="600" y="16" width="250" height="240" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"/>' +
    txt(610, 36, 'Alulcsapott és felülcsapott kerék', 'lbl', ' font-size="12"') +
    '<rect x="600" y="268" width="250" height="280" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"/>' +
    txt(610, 288, 'A malomkő és az áttétel', 'lbl', ' font-size="12"') + '</g>';

  /* ---------- 1. Zsilip és vízvezető vályú (felvíz) ---------- */
  var zsilip = '<path d="M10 268 L176 268 L176 286 L10 286 Z" fill="url(#vm-wood)" stroke="#5a3d1c" stroke-width="1.2"/>' +
    '<path d="M12 270 L174 270 L174 278 L12 278 Z" fill="url(#vm-water)" opacity=".9"/>' +
    '<path d="M20 274 L40 274 M70 274 L92 274 M120 274 L140 274" stroke="rgba(255,255,255,.7)" stroke-width="1.4"' + NS + '/>' +
    // tartóoszlopok
    '<path d="M60 286 L60 330 M140 286 L140 300" stroke="#6b4a26" stroke-width="5"/>' +
    // zsiliptábla fogaslécen, kerékkel
    '<rect x="94" y="232" width="10" height="46" fill="url(#vm-woodh)" stroke="#3a2a16" stroke-width="1"/>' +
    '<path d="M90 228 L108 228 L108 236 L90 236 Z" fill="#3a3f46"/>' +
    '<circle cx="99" cy="222" r="7" fill="none" stroke="#3a3f46" stroke-width="2"/><path d="M92 222 L106 222 M99 215 L99 229" stroke="#3a3f46" stroke-width="1.4"/>' +
    // a lezúduló víz a kerékre
    '<path d="M176 272 C186 274 192 282 194 296" fill="none" stroke="#5aa6dc" stroke-width="7" stroke-linecap="round" opacity=".85"/>' +
    arrow(30, 262, 70, 262, '#2f78b8', 2);

  /* ---------- 2. Vízkerék (felülcsapott, cellás) + betétrajz ---------- */
  var WX = 160, WY = 404, WR = 104, WI = 86;
  var vizkerek = '<circle cx="' + WX + '" cy="' + WY + '" r="' + WR + '" fill="none" stroke="#3a2a16" stroke-width="5"/>' +
    '<circle cx="' + WX + '" cy="' + WY + '" r="' + WR + '" fill="none" stroke="#a8743a" stroke-width="3"/>' +
    '<circle cx="' + WX + '" cy="' + WY + '" r="' + WI + '" fill="none" stroke="#3a2a16" stroke-width="3.4"/>' +
    '<circle cx="' + WX + '" cy="' + WY + '" r="' + WI + '" fill="none" stroke="#c48a4a" stroke-width="2"/>';
  for (var i = 0; i < 20; i++) {
    var a = i / 20 * 2 * Math.PI, b = a + 0.2;
    // cella: sugárirányú deszka + ferde perem; a lefelé haladó (jobb) oldalon víz
    var full = Math.cos(a) > 0.05 && Math.sin(a) > -0.95 && Math.sin(a) < 0.75;
    if (full) vizkerek += '<path d="M' + P(WX, WY, WI, a) + ' L' + P(WX, WY, WR - 3, a) + ' L' + P(WX, WY, WR - 8, a - 0.16) + ' L' + P(WX, WY, WI + 2, a - 0.2) + ' Z" fill="#4f9ad6" opacity=".85"' + NS + '/>';
    vizkerek += '<path d="M' + P(WX, WY, WI, a) + ' L' + P(WX, WY, WR - 6, a) + ' L' + P(WX, WY, WR, b - 0.06) + '" fill="none" stroke="#3a2a16" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M' + P(WX, WY, WI, a) + ' L' + P(WX, WY, WR - 6, a) + ' L' + P(WX, WY, WR, b - 0.06) + '" fill="none" stroke="#c48a4a" stroke-width="1.2" stroke-linejoin="round"' + NS + '/>';
  }
  for (var k = 0; k < 8; k++) {
    var c = k / 8 * 2 * Math.PI + 0.2;
    vizkerek += '<path d="M' + P(WX, WY, 16, c) + ' L' + P(WX, WY, WI, c) + '" stroke="#3a2a16" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M' + P(WX, WY, 16, c) + ' L' + P(WX, WY, WI, c) + '" stroke="url(#vm-wood)" stroke-width="4.6" stroke-linecap="round"/>';
  }
  vizkerek += '<circle cx="' + WX + '" cy="' + WY + '" r="18" fill="url(#vm-wood)" stroke="#3a2a16" stroke-width="1.6"/>' +
    '<path d="M' + P(WX, WY, WR + 14, -2.4) + ' A' + (WR + 14) + ' ' + (WR + 14) + ' 0 0 1 ' + P(WX, WY, WR + 14, -1.3) + '" fill="none" stroke="#2f6fd0" stroke-width="2"' + NS + '/>' +
    arrow(+P(WX, WY, WR + 14, -1.42).split(' ')[0], +P(WX, WY, WR + 14, -1.42).split(' ')[1], +P(WX, WY, WR + 14, -1.3).split(' ')[0], +P(WX, WY, WR + 14, -1.3).split(' ')[1], '#2f6fd0', 2);
  // betét: alulcsapott (balra) és felülcsapott (jobbra)
  vizkerek += '<g>' + miniWheel(668, 116, 40, false) +
    '<path d="M612 150 L724 150 L724 174 L612 174 Z" fill="url(#vm-water)" opacity=".7"/>' +
    miniWheel(790, 128, 40, true) +
    '<path d="M730 76 L786 76 L786 84 L730 84 Z" fill="url(#vm-wood)" stroke="#5a3d1c" stroke-width="1"/>' +
    '<path d="M786 80 C794 82 798 88 800 96" fill="none" stroke="#5aa6dc" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M806 110 L826 116 L824 138 L806 146 Z" fill="#4f9ad6" opacity=".8"/>' +
    '<path d="M752 184 L846 184 L846 196 L752 196 Z" fill="url(#vm-water)" opacity=".75"/>' +
    '</g>' +
    arrow(616, 166, 652, 166, '#1d4f80', 2) + arrow(808, 96, 818, 106, '#2f78b8', 2) +
    txt(668, 212, 'alulcsapott', 'lbl', ' font-size="10.5" text-anchor="middle"') +
    txt(668, 226, 'a víz lendülete hajtja', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(668, 240, 'régen kb. 20–25%', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(790, 212, 'felülcsapott', 'lbl', ' font-size="10.5" text-anchor="middle"') +
    txt(790, 226, 'a víz súlya hajtja', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(790, 240, 'kb. 60–70% vagy több', 'lbl-muted', ' font-size="9.5" text-anchor="middle"');

  /* ---------- 3. Tengely (főtengely) ---------- */
  var tengely = '<rect x="160" y="396" width="236" height="16" fill="url(#vm-wood)" stroke="#3a2a16" stroke-width="1.2"/>' +
    '<path d="M164 400 L392 400" stroke="rgba(255,255,255,.4)" stroke-width="2"' + NS + '/>' +
    '<rect x="292" y="390" width="26" height="28" fill="#5d6672" stroke="#1d2024" stroke-width="1"/>' +
    '<path d="M240 396 L240 412 M260 396 L260 412" stroke="#3a3f46" stroke-width="3"/>';

  /* ---------- 4. Bütykös kerék (a tengelyen) + az áttétel szövege ---------- */
  var butykos = '<ellipse cx="386" cy="404" rx="12" ry="72" fill="url(#vm-woodh)" stroke="#3a2a16" stroke-width="1.6"/>' +
    '<ellipse cx="386" cy="404" rx="7" ry="58" fill="none" stroke="#5a3d1c" stroke-width="1.2"' + NS + '/>';
  for (var bi = 0; bi < 11; bi++) {
    var ang = -Math.PI / 2 + bi * 0.29, by = 404 + 72 * Math.sin(ang) * 0.98, bx = 386 + 12 * Math.cos(ang);
    butykos += '<rect x="' + f(bx) + '" y="' + f(by - 2.5) + '" width="9" height="5" rx="1.5" fill="#e0b070" stroke="#3a2a16" stroke-width=".8"/>';
  }
  butykos += txt(610, 438, 'Áttétel (példa):', 'lbl', ' font-size="10.5"') +
    txt(610, 455, 'bütykös kerék: 48 bütyök', 'lbl-muted', ' font-size="10"') +
    txt(610, 470, 'orsókerék: 8 pálca', 'lbl-muted', ' font-size="10"') +
    txt(610, 485, '48 / 8 = 6 → a kő hatszor gyorsabban', 'lbl-muted', ' font-size="10"') +
    txt(610, 500, 'forog, mint a lassú vízkerék', 'lbl-muted', ' font-size="10"');

  /* ---------- 5. Orsókerék (lámpáskerék) és malomorsó ---------- */
  var orsokerek = '<rect x="428" y="250" width="8" height="114" fill="url(#vm-woodh)" stroke="#3a2a16" stroke-width="1"/>' +
    '<ellipse cx="432" cy="320" rx="22" ry="5" fill="#a8743a" stroke="#3a2a16" stroke-width="1.2"/>' +
    '<ellipse cx="432" cy="346" rx="22" ry="5" fill="#8a5c2c" stroke="#3a2a16" stroke-width="1.2"/>';
  [-18, -9, 0, 9, 18].forEach(function (dx) { orsokerek += '<path d="M' + (432 + dx) + ' 322 L' + (432 + dx) + ' 344" stroke="#3a2a16" stroke-width="3"/>'; });
  orsokerek += '<path d="M424 250 L440 250 L436 244 L428 244 Z" fill="#5d6672" stroke="#1d2024" stroke-width=".8"/>';

  /* ---------- 6. Futókő (felső, forgó kő) ---------- */
  var futoko = '<path d="M364 258 L500 258 L498 280 L366 280 Z" fill="url(#vm-stone)" stroke="#4a463e" stroke-width="1.4"/>' +
    '<path d="M370 262 L494 262" stroke="rgba(255,255,255,.6)" stroke-width="2"' + NS + '/>' +
    '<path d="M380 266 L392 276 M404 264 L414 278 M450 264 L460 278 M474 266 L484 276" stroke="rgba(74,70,62,.4)" stroke-width="1"' + NS + '/>' +
    '<rect x="424" y="256" width="16" height="8" fill="#2a2e33"/>' +
    arrow(462, 248, 494, 248, '#d64545', 1.6);

  /* ---------- 7. Fekvőkő (alsó, álló kő) + kőköpeny + a rovátkázás betétrajza ---------- */
  var fekvoko = '<path d="M362 282 L502 282 L502 300 L362 300 Z" fill="url(#vm-stone)" stroke="#4a463e" stroke-width="1.4"/>' +
    '<path d="M362 282 L502 282" stroke="#4a463e" stroke-width="1"/>' +
    // kőköpeny (fa burkolat, félig felnyitva)
    '<path d="M352 300 L352 250 L360 250 L360 300 M504 300 L504 250 L512 250 L512 300" fill="url(#vm-woodh)" stroke="#5a3d1c" stroke-width="1"/>';
  // betét: a fekvőkő felülnézete rovátkákkal
  var SX = 690, SY = 358, SR = 54;
  fekvoko += '<circle cx="' + SX + '" cy="' + SY + '" r="' + SR + '" fill="url(#vm-stoneface)" stroke="#4a463e" stroke-width="1.6"/>';
  for (var s = 0; s < 8; s++) {
    var a0 = s / 8 * 2 * Math.PI;
    for (var j = 0; j < 3; j++) {
      var off = j * 8, ux = Math.cos(a0), uy = Math.sin(a0), vx = -uy, vy = ux;
      var x1 = SX + ux * 12 + vx * off, y1 = SY + uy * 12 + vy * off, x2 = SX + ux * (SR - 4) + vx * (off - 14), y2 = SY + uy * (SR - 4) + vy * (off - 14);
      fekvoko += '<path d="M' + f(x1) + ' ' + f(y1) + ' L' + f(x2) + ' ' + f(y2) + '" stroke="#5d584e" stroke-width="2.2" stroke-linecap="round"/>';
    }
  }
  fekvoko += '<circle cx="' + SX + '" cy="' + SY + '" r="10" fill="#4a463e"/>' +
    txt(758, 336, 'a fekvőkő', 'lbl', ' font-size="10"') + txt(758, 350, 'felülről:', 'lbl', ' font-size="10"') +
    txt(758, 368, 'a rovátkák vágják', 'lbl-muted', ' font-size="9.5"') + txt(758, 381, 'a magot, és kifelé', 'lbl-muted', ' font-size="9.5"') +
    txt(758, 394, 'terelik a lisztet', 'lbl-muted', ' font-size="9.5"');

  /* ---------- 8. Garat (adagolótölcsér) és rázócsatorna ---------- */
  var garat = '<path d="M396 166 L468 166 L440 224 L424 224 Z" fill="url(#vm-woodh)" stroke="#3a2a16" stroke-width="1.4"/>' +
    '<path d="M402 172 L462 172 L452 190 L412 190 Z" fill="#e3c06a"' + NS + '/>' +
    '<path d="M414 180 l3 2 M426 178 l3 2 M440 180 l3 2 M450 176 l3 2 M420 186 l3 2 M434 186 l3 2" stroke="#a8801a" stroke-width="1.6"' + NS + '/>' +
    '<path d="M424 224 L436 224 L446 244 L432 248 Z" fill="url(#vm-wood)" stroke="#3a2a16" stroke-width="1"/>' +
    '<path d="M392 166 L392 238 M472 166 L472 238" stroke="#6b4a26" stroke-width="4"/>' +
    '<path d="M436 248 l2 4 M440 250 l1 5" stroke="#c9a040" stroke-width="1.6"' + NS + '/>';

  /* ---------- 9. Lisztcső, szita és lisztláda ---------- */
  var lisztlada = '<path d="M502 290 L516 290 L524 412 L512 412 Z" fill="url(#vm-woodh)" stroke="#3a2a16" stroke-width="1"/>' +
    '<rect x="476" y="412" width="88" height="82" rx="3" fill="url(#vm-wood)" stroke="#3a2a16" stroke-width="1.4"/>' +
    '<path d="M484 424 L556 440" stroke="#f2ead8" stroke-width="3" stroke-dasharray="2 1.5"/>' +
    '<path d="M482 470 C500 456 540 456 558 470 L558 488 L482 488 Z" fill="url(#vm-flour)" stroke="#c9c0a8" stroke-width="1"/>' +
    '<path d="M500 432 l0 6 M512 436 l0 8 M526 440 l0 7 M540 442 l0 6" stroke="#fff" stroke-width="1.6" stroke-dasharray="1.5 2"' + NS + '/>' +
    // liszteszsák
    '<path d="M452 448 C446 470 446 486 450 494 L472 494 C476 486 476 470 470 448 Z" fill="#f2ead8" stroke="#a89a78" stroke-width="1.2"/>' +
    '<path d="M450 448 L472 448" stroke="#8a7a58" stroke-width="2"/>';

  /* ---------- 10. Alvízcsatorna (a kerékről lefolyó víz) ---------- */
  var alviz = '<path d="M40 512 L300 512 L300 556 L40 556 Z" fill="url(#vm-water)" opacity=".75"/>' +
    '<path d="M50 520 L80 520 M120 528 L156 528 M200 520 L236 520 M260 534 L290 534" stroke="rgba(255,255,255,.7)" stroke-width="1.6"' + NS + '/>' +
    '<path d="M230 470 C240 486 244 498 246 512" fill="none" stroke="#5aa6dc" stroke-width="5" stroke-linecap="round" opacity=".8"/>' +
    arrow(140, 544, 90, 544, '#1d4f80', 2);

  /* ---------- Feliratok ---------- */
  var overlay =
    otx(14, 196, 'zsilip', 'start') + lead(52, 192, 92, 226) +
    otx(14, 316, 'vízvezető vályú', 'start', 10.5) + lead(96, 310, 120, 286) +
    otx(14, 332, '(felvíz)', 'start', 10) +
    otx(236, 236, 'felülcsapott vízkerék', 'middle') + lead(236, 242, 222, 316) +
    otx(276, 470, 'tengely', 'end') + lead(260, 458, 250, 412) +
    otx(170, 550, 'alvízcsatorna', 'middle', 10.5) +
    otx(486, 160, 'garat', 'start') + lead(484, 164, 464, 178) +
    otx(516, 268, 'futókő', 'start', 10.5) + lead(514, 264, 500, 266) +
    otx(516, 296, 'fekvőkő', 'start', 10.5) + lead(514, 292, 502, 292) +
    otx(470, 350, 'orsókerék', 'start', 10.5) + lead(468, 346, 452, 336) +
    otx(372, 498, 'bütykös kerék', 'middle', 10.5) + lead(372, 488, 384, 476) +
    otx(530, 382, 'lisztcső', 'start', 10) + lead(528, 378, 520, 372) +
    otx(566, 486, 'lisztláda', 'end', 10) +
    otx(470, 232, 'malomorsó', 'start', 10) + lead(468, 236, 436, 300);

  STUDIE.addModel({
    id: 'vizimalom',
    title: 'Vízimalom',
    icon: '🌾',
    color: '#8a5c2c',
    category: 'Energia',
    keywords: 'vízimalom malom molnár vízkerék felülcsapott alulcsapott középcsapott lapát cella zsilip malomárok vályú felvíz alvíz tengely fogaskerék bütykös kerék orsókerék lámpáskerék áttétel malomorsó malomkő futókő fekvőkő rovátka garat liszt szita lisztláda őrlés gabona búza hengerszék hajómalom szélmalom turbina vízenergia helyzeti energia hatásfok Vitruvius Barbegal Domesday Smeaton Mechwart Ganz water mill waterwheel millstone gear',
    summary: 'A vízimalom a folyó vizének energiáját alakítja át forgássá, és ezzel gabonát őröl. A felülcsapott kereket a cellákba ömlő víz súlya forgatja; a lassú forgást fogaskerekek felgyorsítják, és a malomorsó a felső malomkövet, a futókövet forgatja az álló fekvőkő fölött. A garatból a kövek közé hulló gabonából liszt lesz. Évszázadokig ez volt az emberiség egyik legfontosabb gépe.',
    scale: 'egy falusi vízimalom kereke jellemzően 3–6 m átmérőjű, néhány kW teljesítményű; a malomkövek 1–1,5 m átmérőjűek és több száz kilósak',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Mielőtt villanymotorok lettek volna, a **vízimalom** volt a falu „gyára”. A **zsilippel** szabályozott víz a **vízvezető vályún** a **vízkerékre** zúdul. A felülcsapott kerék cellái megtelnek vízzel, és a víz **súlya** lefelé húzza a kerék egyik oldalát – így forog a kerék és a **tengely**.\n\nA vízkerék lassan forog, a malomkőnek viszont gyorsan kell. Ezért a tengelyen ülő nagy **bütykös kerék** egy kis **orsókereket** hajt: ez a **fogaskerék-áttétel** többszörösére gyorsítja a forgást. Az orsókerék függőleges tengelye, a **malomorsó** a felső követ, a **futókövet** forgatja az álló **fekvőkő** fölött.\n\nA **garatból** adagolt gabona a két kő közé hullik, a kövek **rovátkái** megőrlik, és kifelé terelik. Az őrlemény a **lisztcsövön** a **lisztládába** és a szitára jut, a víz pedig az **alvízcsatornán** folyik tovább – a folyó energiájából így lett kenyér.',
    parts: [
      {
        id: 'zsilip', z: 3, name: 'Zsilip és vízvezető vályú', svg: zsilip, explode: [-10, -24], badge: [128, 248], en: 'sluice gate and flume (headrace)',
        what: 'A malom vizét általában egy **malomárok** vezeti el a patakból vagy folyóból, és **duzzasztással** magasabban tartja, mint a kerék. A **vízvezető vályú** a kerék tetejére viszi a vizet. A **zsilip** egy fel-le húzható tábla: ezzel szabályozza a molnár, mennyi víz jusson a kerékre – vagy teljesen elzárja, ha a malom megáll.',
        madeOf: 'Deszkákból ácsolt vályú, tölgyfa zsiliptábla, fogasléces emelőszerkezet kerékkel vagy rúddal; később vasból is készültek.',
        how: 'A felvíz és az alvíz szintkülönbsége az **esés**: minél nagyobb, és minél több víz folyik, annál nagyobb a malom teljesítménye. Árvízkor a fölösleges vizet egy mellékzsilipen engedték el a kerék mellett.',
        fact: 'Régen a vízhasználat joga értékes kiváltság volt: a földesúr malomjoga meghatározta, ki és hol építhet malmot.'
      },
      {
        id: 'vizkerek', z: 2, name: 'Vízkerék', svg: vizkerek, explode: [-8, 0], badge: [110, 404], en: 'waterwheel (overshot)', link: 'vizeromu',
        lesson: 'fiz-alap/energia-munka',
        what: 'A malom „motorja”. Az **alulcsapott** kereket a patak alatta elfolyó, sodró vize lapátjainál fogva tolja – ez a víz **lendületét** (mozgási energiáját) használja. A **felülcsapott** kerék celláiba felülről ömlik a víz, és a víz **súlya** (helyzeti energiája) forgatja – így jóval **jobb a hatásfoka**, de nagyobb esés kell hozzá. A kerék lassan, percenként csak néhányszor fordul körbe.',
        madeOf: 'Tölgy- vagy vörösfenyő küllők, koszorúk és cellafalak, fa vagy később vas tengelyre ékelve; a 19. századtól sok kerék készült vasból.',
        how: 'A kerekét az ácsok és a malomépítő mesterek (molnárok, „malomácsok”) helyben építették. A fát vízben tartva kell üzemeltetni: ha a kerék sokáig száraz, a deszkák összeszáradnak, és a kerék megvetemedhet.',
        uni: 'A víz hidraulikus teljesítménye `P = ρ·g·Q·H`. Például `Q = 0,2 m³/s` vízhozam és `H = 3 m` esés esetén ez kb. 5,9 kW; kb. 60%-os hatásfokkal a tengelyen kb. 3,5 kW jut. John Smeaton 1759-es modellkísérletei megmutatták, hogy a felülcsapott kerék (ahol a víz főleg a súlyával hat) nagyjából kétszer olyan hatékony, mint a régi, sík lapátos alulcsapott kerék, ahol a víz becsapódása örvényekkel és fröcsköléssel sok energiát veszít.',
        fact: 'Az ókori Barbegalban (Dél-Franciaország) a 2. században 16 vízkereket építettek egymás alá egy domboldalon – ez volt az ókor egyik legnagyobb „gépüzeme”.'
      },
      {
        id: 'tengely', z: 1, name: 'Tengely (főtengely)', svg: tengely, explode: [0, 26], badge: [272, 380], en: 'main shaft (axle)',
        what: 'Vastag, kerek vagy sokszögletű **gerenda**, amely a vízkerék forgását a falon át a malomházba viszi. A végein **csapágyakon** forog, amelyeket zsírral kentek. A tengelyre ékelték a vízkereket kívül, és a **bütykös kereket** belül.',
        madeOf: 'Egyetlen hatalmas tölgyfa törzsből faragták; a végeibe vas csapokat ütöttek, amelyek kő vagy bronz csapágyakban forogtak. Vasabroncsok akadályozták meg a repedést.',
        how: 'A tengely óriási forgatónyomatékot visz át lassú forgás mellett. A falon átvezető nyílást gondosan tömítették, hogy a víz és a hideg ne jusson be a malomházba.',
        fact: 'Egy nagy malom főtengelye több tonnás is lehetett – a kicserélése az egész falu összefogását igényelte.'
      },
      {
        id: 'butykos', z: 3, name: 'Bütykös kerék', svg: butykos, explode: [10, 28], badge: [358, 452], en: 'pit wheel (cog wheel)', link: 'kerekpar',
        what: 'A főtengelyre szerelt **nagy fogaskerék**, amelynek oldalába fa fogakat, úgynevezett **bütyköket** illesztettek. A bütykök a kis **orsókerék** pálcái közé kapaszkodnak. Mivel a nagy keréken sok bütyök van, a kis keréken pedig kevés pálca, az orsókerék **többször** fordul körbe, mint a vízkerék: ez a **gyorsító áttétel** (jobbra lent).',
        madeOf: 'Keményfa koszorú és küllők; a bütykök kemény, szívós fából (pl. gyertyán, akác, almafa) készültek, hogy kopás esetén egyenként cserélhetők legyenek.',
        how: 'A bütyköket kézzel faragták és pontosan beállították; a kopott bütyköt kiütötték, és újat illesztettek a helyére. A fa a fém fogaskeréknél csendesebben jár, és kevésbé törik el ütéstől.',
        uni: 'Az áttétel `i = z₁/z₂` (fogszámok aránya): a kimenő fordulatszám `n₂ = n₁·i`, a nyomaték ideális esetben `M₂ = M₁/i` – a teljesítmény (`P = M·ω`) a súrlódási veszteségektől eltekintve változatlan. A bütykös kerék és az orsókerék egymásra merőleges tengelyű hajtás: a mai kúpfogaskerék-hajtás elődje.',
        fact: 'A malmok fakerekes hajtóművei a középkor legbonyolultabb gépei közé tartoztak; a malomépítők tapasztalata később a gyárak gépeinek építésében is hasznos lett.'
      },
      {
        id: 'orsokerek', z: 4, name: 'Orsókerék és malomorsó', svg: orsokerek, explode: [24, 12], badge: [432, 384], en: 'lantern pinion and stone spindle',
        what: 'A kis **orsókerék** két tárcsából és köztük álló **pálcákból** áll, mint egy kis lámpás vagy kalitka. A bütykös kerék fogai ezeket a pálcákat tolják, így az orsókerék a **függőleges malomorsóval** együtt gyorsan forog. A malomorsó a födémen át felmegy a kőpadlásra, és a **futókövet** forgatja.',
        madeOf: 'Keményfa tárcsák és pálcák, vas malomorsó; az orsó alsó vége egy csapágyon áll, amelyet állítani lehetett.',
        how: 'Az orsó alsó csapágyát egy emelőrúddal kicsit meg lehetett emelni vagy süllyeszteni: így állította a molnár a két kő közti rést, és ezzel azt, hogy durvább vagy finomabb legyen az őrlemény.',
        fact: 'Az orsókerék pálcái és a bütykök kopó alkatrészek: úgy tervezték őket, hogy a drága tengely és a nagy kerék helyett ezek kopjanak el – és könnyen pótolhatók legyenek.'
      },
      {
        id: 'futoko', z: 6, name: 'Futókő (felső kő)', svg: futoko, explode: [0, -30], badge: [378, 236], en: 'runner stone (upper millstone)',
        what: 'A **felső, forgó** malomkő. A közepén lévő nyíláson, a **kőszemen** át hullik be a gabona. A futókő súlya és forgása a két kő közé került magot széttöri, majd lisztté őrli. A két kő nem ér össze: a köztük lévő rés szabja meg az őrlemény finomságát.',
        madeOf: 'Kemény, szívós kőzet, pl. édesvízi kvarcit vagy homokkő; gyakran több darabból illesztették össze, és vasabronccsal fogták össze. Átmérője jellemzően 1–1,5 m.',
        how: 'A malomkő felületét rendszeresen **élesíteni** kellett: a molnár kiemelte a futókövet, és kalapáccsal újravágta a rovátkákat. A kő forgását pontosan ki kellett egyensúlyozni, különben ütött és rázta az egész malmot.',
        fact: 'Ha a kövek túl közel futottak vagy üresen jártak, szikra pattanhatott – a lisztpor pedig robbanásveszélyes, ezért a malomtüzek gyakoriak voltak.'
      },
      {
        id: 'fekvoko', z: 5, name: 'Fekvőkő (alsó kő) és kőköpeny', svg: fekvoko, explode: [0, 16], badge: [606, 316], en: 'bed stone (lower millstone) and stone casing',
        what: 'Az **alsó, álló** malomkő. Felületén sugárirányú, ferde **rovátkák** és közöttük sima **mezők** váltakoznak (jobbra). Ahogy a futókő forog, a két kő rovátkái **ollóként** keresztezik egymást, vágják a magot, és lassan **kifelé terelik** az őrleményt, amely a kőköpenyben gyűlik össze, majd a lisztcsőbe jut.',
        madeOf: 'Ugyanolyan kemény kőből, mint a futókő; körülötte a **kőköpeny** fa burkolat, amely összegyűjti a lisztet, és megakadályozza, hogy szétszóródjon.',
        how: 'A fekvőkövet pontosan vízszintbe állították. A rovátkák mintáját a kő élesítésekor a molnár újra kivéste; ez a munka órákig tartott, és nagy szakértelmet kívánt.',
        uni: 'A rovátkák mintázata (pl. negyedekre osztott, „harmonikus” elrendezés) úgy van kialakítva, hogy a forgás közben a két kő rovátkái egymást ollószerűen keresztezzék, a centrifugális hatás és a rovátkák iránya pedig az anyagot sugárirányban kifelé szállítsa. Az őrlés finomságát a résméret, a kerületi sebesség és az adagolás együtt határozza meg.',
        fact: 'A régi malmok lisztjében mindig volt egy kis kőpor – ezért koptak a régi emberek fogai sokkal jobban, mint a mieink.'
      },
      {
        id: 'garat', z: 6, name: 'Garat', svg: garat, explode: [0, -30], badge: [380, 196], en: 'hopper (and feed shoe)',
        what: 'A **garat** egy fa **tölcsér** a kövek fölött, ide öntik a gabonát. Az alján egy kis ferde **rázócsatorna** (garatpapucs) adagolja a magot a futókő közepébe. A futókő forgása ütögeti és rázza a csatornát, így a gabona **egyenletesen** csorog – ha gyorsabban forog a kő, több gabona jut a kövek közé.',
        madeOf: 'Deszkákból ácsolt tölcsér, garatszékre (állványra) szerelve; a rázócsatorna hajlása zsinórral állítható.',
        how: 'Sok garatba kis csengőt szereltek: ha a gabona elfogyott, a csengő megszólalt, és figyelmeztette a molnárt, hogy a kövek ne járjanak üresen.',
        fact: 'Az „aki előbb jön, előbb őröl” szólás a malomból ered: aki előbb ért a malomba a gabonájával, annak őröltek előbb.'
      },
      {
        id: 'lisztlada', z: 4, name: 'Lisztcső, szita és lisztláda', svg: lisztlada, explode: [26, 10], badge: [520, 452], en: 'meal spout, bolting sieve and flour chest',
        lesson: 'pek/alapanyagok',
        what: 'A kőköpenyből a **lisztcsövön** csorog le az őrlemény a **lisztládába**. A ládában egy rázott **szita** választja szét a finom **lisztet** és a durvább **korpát** (a mag héját). A molnár a lisztet zsákokba töltötte, és megtartotta belőle a fizetségét, a **vámot**.',
        madeOf: 'Fa csövek és láda, selyem- vagy szőrszövetből készült szitaszövet, vászonzsákok.',
        how: 'A szitálás minősége határozta meg a liszt fajtáját: a többször szitált, korpától megtisztított liszt finom, fehér „lángliszt” lett, a durvább őrlemény kenyér- vagy takarmányliszt.',
        fact: 'A molnár bérét régen nem pénzben, hanem a megőrölt gabona egy részében kapta – ezt nevezték **vámnak**.'
      },
      {
        id: 'alviz', z: 0, name: 'Alvízcsatorna', svg: alviz, explode: [0, 10], badge: [270, 540], en: 'tailrace',
        what: 'Miután a víz leadta energiáját a keréknek, az **alvízcsatornán** folyik vissza a patakba. A felvíz és az alvíz **szintkülönbsége** az **esés**: ez a magasság adja a víz helyzeti energiáját. A víz közben nem fogy el és nem szennyeződik – csak az energiájából ad le.',
        madeOf: 'Kiásott, kővel vagy fával bélelt meder.',
        how: 'Az alvíznek gyorsan el kell folynia: ha a víz visszaduzzad a kerékhez, „fojtja” a kereket, és csökken a malom teljesítménye.',
        fact: 'A vízimalom megújuló energiát használ: ugyanazt az elvet ma a vízerőművek turbinái hasznosítják áramtermelésre.'
      }
    ],
    uni: {
      text: 'A vízimalom energiaátalakítási lánca: a víz **helyzeti energiája** (`E = m·g·H`) a kerék cellái vagy lapátjai révén **mechanikai munkává** alakul, a hajtómű ezt a kőre viszi át, ahol a munka az őrlés során főleg a magok felaprítására és hővé fordítódik. A hidraulikus teljesítmény `P = ρ·g·Q·H`; a tengelyen `P_t = η·P`, ahol a felülcsapott keréknél a régi méréseket idézve η kb. 60–70%, a régi alulcsapott keréknél csak kb. 20–25%.\n\n**Áttétel:** a vízkerék lassan, nagy nyomatékkal forog (`P = M·ω`); a bütykös kerék és az orsókerék (`i = z₁/z₂`) a fordulatszámot többszörösére emeli, a nyomatékot ugyanannyiszor csökkenti. A futókő tehetetlenségi nyomatéka (`Θ = ½·m·r²` közelítéssel) lendkerékként egyenletesíti a járást.\n\n**Fejlődés:** a 19. században a vízkereket fokozatosan felváltotta a **turbina** (Fourneyron, 1827), a köveket pedig a **hengerszék**: a Ganz-gyárban Mechwart András által továbbfejlesztett, kéregöntésű, rovátkolt hengerek fokozatos őrlése finomabb, egyenletesebb lisztet adott, és a magyar malomipart világhírűvé tette.',
      terms: ['mechanika/munka-energia', 'mechanika/nyomatek', 'mechanika/tehetetlensegi-nyomatek', 'mechanika/surlodas']
    },
    steps: [
      { icon: '🚪', title: '1. Zsilipnyitás', text: 'A molnár felhúzza a **zsilipet**, és a víz a **vályún** a kerékhez folyik.', parts: ['zsilip'] },
      { icon: '💧', title: '2. A kerék forog', text: 'A víz megtölti a **vízkerék** celláit, és súlyával lefelé húzza a kerék egyik oldalát.', parts: ['vizkerek'] },
      { icon: '🪵', title: '3. Erőátvitel', text: 'A **tengely** a falon át a malomházba viszi a lassú, erős forgást.', parts: ['tengely'] },
      { icon: '⚙️', title: '4. Gyorsítás', text: 'A nagy **bütykös kerék** a kis **orsókereket** hajtja – a forgás többszörösére gyorsul.', parts: ['butykos', 'orsokerek'] },
      { icon: '🌾', title: '5. Adagolás', text: 'A **garatból** a rázócsatorna egyenletesen adagolja a gabonát a kő közepébe.', parts: ['garat'] },
      { icon: '🪨', title: '6. Őrlés', text: 'A **futókő** az álló **fekvőkő** fölött forog; a rovátkák megőrlik és kifelé terelik a magot.', parts: ['futoko', 'fekvoko'] },
      { icon: '🥖', title: '7. Szitálás', text: 'Az őrlemény a **lisztcsövön** a **lisztládába** jut; a szita szétválasztja a lisztet és a korpát.', parts: ['lisztlada'] },
      { icon: '🌊', title: '8. A víz továbbfolyik', text: 'A víz az **alvízcsatornán** visszatér a patakba – csak az energiáját adta le.', parts: ['alviz'] }
    ],
    history: [
      { year: 'Kr. e. 1. sz.', text: 'A római **Vitruvius** leírja a függőleges vízkereket, amely fogaskerekekkel malomkövet hajt.' },
      { year: '2. század', text: 'A dél-franciaországi **Barbegalban** 16 vízkerékből álló malomrendszer épül egy domboldalon.' },
      { year: '1086', text: 'Az angol **Domesday Book** országos összeírása több ezer – a legtöbb számítás szerint ötezernél is több – malmot sorol fel.' },
      { year: 'Középkor', text: 'A vízimalmok Európa-szerte elterjednek; patakparton, folyókon pedig **hajómalmok** őrölnek, a Dunán is.' },
      { year: '1759', text: 'John **Smeaton** modellkísérletekkel kimutatja, hogy a felülcsapott kerék sokkal hatékonyabb az alulcsapottnál.' },
      { year: '1827', text: 'Benoît **Fourneyron** megépíti az első gyakorlatban is jól használható vízturbinát – a vízkerék utódját.' },
      { year: '1874', text: 'A budapesti Ganz-gyár gyártani kezdi a **Mechwart András** által tökéletesített, kéregöntésű hengerszéket.' },
      { year: '19. sz. vége', text: 'Budapest a világ egyik legnagyobb **malomipari** központja; a hengermalmok fokozatosan kiszorítják a kis vízimalmokat.' }
    ],
    quiz: [
      { q: 'Mi forgatja elsősorban a felülcsapott vízkereket?', options: ['A szél ereje', 'A cellákba ömlő víz súlya', 'A víz alatta elfolyó sodrása', 'Egy gőzgép'], answer: 1, explain: 'A felülcsapott kerék celláiba felülről ömlik a víz, és főleg a súlya forgatja a kereket. Az alulcsapott kereket hajtja a sodrás.' },
      { q: 'Melyik malomkő forog a kettő közül?', options: ['A fekvőkő', 'Egyik sem, csak a garat forog', 'A futókő', 'Mindkettő ellenkező irányba'], answer: 2, explain: 'A felső kő, a futókő forog; az alsó, a fekvőkő áll.' },
      { q: 'Mi a garat feladata?', options: ['Adagolja a gabonát a kövek közé', 'Szabályozza a víz mennyiségét a keréken', 'Elválasztja a lisztet a korpától', 'Tárolja a kész lisztet zsákolásig'], answer: 0, explain: 'A garatba öntött gabonát a rázócsatorna egyenletesen adagolja a futókő közepébe.' },
      { q: 'A bütykös keréken 48 bütyök, az orsókeréken 8 pálca van. Hányat fordul a kő, amíg a vízkerék egyet?', options: ['Nyolcat', 'Negyvennyolcat', 'Egyet', 'Hatot'], answer: 3, explain: 'Az áttétel 48 / 8 = 6, tehát a malomorsó és a futókő hatszor fordul körbe a vízkerék egy fordulata alatt.' },
      { q: 'Mire szolgál a zsilip?', options: ['Megőrli a gabonát a kövek között', 'A kerékre jutó vizet szabályozza', 'Megkeni a tengely csapágyait', 'Kiszitálja a korpát a kész lisztből'], answer: 1, explain: 'A zsiliptábla emelésével vagy süllyesztésével szabályozható, mennyi víz jusson a kerékre – vagy teljesen elzárható.' },
      { q: 'Miért vannak rovátkák a malomköveken?', options: ['Vágják a magot és kifelé terelik', 'Hogy könnyebb legyen a nehéz kő', 'Díszítésből, a molnár saját jeleként', 'Hogy a víz átfolyhasson a köveken'], answer: 0, explain: 'A két kő rovátkái ollószerűen keresztezik egymást, vágják a magot, és az őrleményt a kő széle felé terelik.' },
      { q: 'Milyen energiát hasznosít elsősorban a felülcsapott vízimalom?', options: ['A gabona kémiai energiáját', 'A napfény sugárzási energiáját', 'A víz helyzeti energiáját', 'A szél mozgási energiáját'], answer: 2, explain: 'A felvíz magasabban van, mint az alvíz; ez az esés, azaz a víz helyzeti energiája forgatja a kereket.' },
      { q: 'Ki tökéletesítette a Ganz-gyárban a kéregöntésű hengerszéket?', options: ['Ganz Ábrahám egyedül', 'Jedlik Ányos', 'Bláthy Ottó', 'Mechwart András'], answer: 3, explain: 'Mechwart András a Ganz-gyárban porcelán helyett kéregöntésű, rovátkolt hengerekkel tette tartóssá a hengerszéket (1874-től gyártották).' }
    ]
  });
})();
