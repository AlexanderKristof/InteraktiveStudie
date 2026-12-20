/* Modell: felhőkarcoló homlokzati nézete, jobb oldalán felnyitva: cölöpalapozás és alaplemez a talajban, vasbeton mag
 * liftaknával, acélváz pillérekkel és gerendákkal, födémek, üveg függönyfal, merevítő (gépészeti) emelet, hangolt
 * rezgéscsillapító inga a csúcs közelében, antenna villámhárítóval; balra a szélterhelés. Jobbra: hogyan működik
 * a rezgéscsillapító, és néhány híres épület magassága. Vázlatos, nem méretarányos rajz. */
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
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + f(x2 - h * Math.cos(a - 0.5)) + ' ' + f(y2 - h * Math.sin(a - 0.5)) + ' L' + x2 + ' ' + y2 + ' L' + f(x2 - h * Math.cos(a + 0.5)) + ' ' + f(y2 - h * Math.sin(a + 0.5)) + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  }

  var TOPY = 96, GROUND = 420, FH = 12, BX0 = 200, BX1 = 360, CUT = 252, CX0 = 262, CX1 = 298;
  var floors = [];
  for (var y = TOPY; y <= GROUND; y += FH) floors.push(y);

  var defs = '<defs>' +
    '<linearGradient id="fk-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe0f6"/><stop offset=".5" stop-color="#6fa8d6"/><stop offset="1" stop-color="#2f5f8f"/></linearGradient>' +
    '<linearGradient id="fk-concrete" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a9a96"/><stop offset=".5" stop-color="#d4d2cc"/><stop offset="1" stop-color="#8a8a86"/></linearGradient>' +
    '<linearGradient id="fk-conc2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4d2cc"/><stop offset="1" stop-color="#8a8a86"/></linearGradient>' +
    '<linearGradient id="fk-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a4a5a"/><stop offset=".5" stop-color="#7d93a8"/><stop offset="1" stop-color="#2a3644"/></linearGradient>' +
    '<radialGradient id="fk-ball" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#e0b52d"/><stop offset="1" stop-color="#8a6a10"/></radialGradient>' +
    '<linearGradient id="fk-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b08a5a" stop-opacity=".55"/><stop offset="1" stop-color="#8a6a40" stop-opacity=".55"/></linearGradient>' +
    '<linearGradient id="fk-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a8a96" stop-opacity=".6"/><stop offset="1" stop-color="#5d5d6a" stop-opacity=".6"/></linearGradient>' +
    '<linearGradient id="fk-int" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f4f6"/><stop offset="1" stop-color="#dfe4ea"/></linearGradient>' +
    '<clipPath id="fk-wall"><rect x="' + BX0 + '" y="' + TOPY + '" width="' + (CUT - BX0) + '" height="' + (GROUND - TOPY) + '"/></clipPath>' +
    '</defs>';

  /* ---------- Háttér: cím, talajrétegek, a belső tér alapja, betétkeretek, magasság-diagram ---------- */
  var backdrop = defs +
    txt(14, 24, 'Felhőkarcoló – a jobb oldala felnyitva', 'lbl', ' font-size="16"') +
    txt(14, 42, 'vázlatos, nem méretarányos; balra a szél ereje', 'lbl-muted') +
    // talaj és kőzet
    '<rect x="0" y="' + GROUND + '" width="592" height="100" fill="url(#fk-soil)"' + NS + '/>' +
    '<path d="M0 470 C120 466 240 474 360 468 C460 464 540 470 592 468" fill="none" stroke="#8a6a40" stroke-width="1" stroke-dasharray="5 4"' + NS + '/>' +
    '<path d="M0 520 C100 512 240 526 380 516 C480 510 540 518 592 514 L592 560 L0 560 Z" fill="url(#fk-rock)"' + NS + '/>' +
    '<path d="M0 ' + GROUND + ' L592 ' + GROUND + '" stroke="#6b8a3a" stroke-width="3"' + NS + '/>' +
    txt(586, 440, 'feltöltés, talaj', 'lbl-muted', ' font-size="10" text-anchor="end"') +
    txt(586, 496, 'agyag, homok', 'lbl-muted', ' font-size="10" text-anchor="end"') +
    txt(586, 548, 'kemény kőzet', 'lbl-muted', ' font-size="10" text-anchor="end"') +
    // a felnyitott belső tér alapszíne
    '<rect x="' + CUT + '" y="' + TOPY + '" width="' + (BX1 - CUT) + '" height="' + (GROUND - TOPY) + '" fill="url(#fk-int)" stroke="#5d6672" stroke-width="1"' + NS + '/>' +
    // betétkeretek
    '<g' + NS + '><rect x="600" y="16" width="250" height="252" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"/>' +
    txt(610, 36, 'Hangolt rezgéscsillapító', 'lbl', ' font-size="12"') +
    '<rect x="600" y="280" width="250" height="268" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"/>' +
    txt(610, 300, 'Milyen magas? (méter)', 'lbl', ' font-size="12"') + '</g>';
  // magasság-oszlopdiagram
  var BARS = [['MOL Campus', '2022', 143, '#7f8db0'], ['Empire State', '1931', 381, '#9aa4ae'], ['Taipei 101', '2004', 508, '#4f8a6a'], ['Burj Khalifa', '2010', 828, '#2f6fd0']];
  var BASE = 506, K = 0.215;
  backdrop += '<g' + NS + '><path d="M612 ' + BASE + ' L842 ' + BASE + '" stroke="#7f8db0" stroke-width="1.2"/>';
  BARS.forEach(function (b, i) {
    var x = 618 + i * 58, h = b[2] * K;
    backdrop += '<rect x="' + x + '" y="' + f(BASE - h) + '' + '" width="40" height="' + f(h) + '" rx="2" fill="' + b[3] + '" opacity=".85"/>' +
      txt(x + 20, f(BASE - h - 5), b[2], 'lbl', ' font-size="10.5" text-anchor="middle"') +
      txt(x + 20, BASE + 14, b[0].split(' ')[0], 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
      txt(x + 20, BASE + 26, b[0].split(' ').slice(1).join(' '), 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
      txt(x + 20, BASE + 38, b[1], 'lbl-muted', ' font-size="9" text-anchor="middle"');
  });
  backdrop += txt(696, 407, '(tetőig)', 'lbl-muted', ' font-size="8.5" text-anchor="middle"') + '</g>';

  /* ---------- 1. Cölöpök ---------- */
  var colopok = '';
  [186, 220, 254, 306, 340, 374].forEach(function (x) {
    colopok += '<rect x="' + (x - 6) + '" y="446" width="12" height="100" fill="url(#fk-concrete)" stroke="#5d5d5a" stroke-width="1"/>' +
      '<path d="M' + (x - 2) + ' 450 L' + (x - 2) + ' 542 M' + (x + 2) + ' 450 L' + (x + 2) + ' 542" stroke="#7a3a2a" stroke-width=".8" opacity=".6"' + NS + '/>';
  });

  /* ---------- 2. Alaplemez (és pinceszint) ---------- */
  var alaplemez = '<rect x="170" y="420" width="220" height="28" fill="url(#fk-conc2)" stroke="#5d5d5a" stroke-width="1.2"/>' +
    '<path d="M176 428 L384 428 M176 440 L384 440" stroke="#7a3a2a" stroke-width="1" stroke-dasharray="2 3" opacity=".7"' + NS + '/>';

  /* ---------- 3. Vasbeton mag ---------- */
  var mag = '<rect x="' + CX0 + '" y="' + TOPY + '" width="' + (CX1 - CX0) + '" height="' + (GROUND - TOPY) + '" fill="url(#fk-concrete)" stroke="#5d5d5a" stroke-width="1.2"/>';
  for (var hy = TOPY + 8; hy < GROUND; hy += 16) mag += '<path d="M' + (CX0 + 2) + ' ' + hy + ' l4 -4 M' + (CX1 - 6) + ' ' + hy + ' l4 -4" stroke="#6b6b66" stroke-width=".8"' + NS + '/>';
  mag += '<rect x="268" y="' + (TOPY + 2) + '" width="24" height="' + (GROUND - TOPY - 4) + '" fill="#4a5058" stroke="#2a2e33" stroke-width=".8"/>';

  /* ---------- 4. Lift (fülke, kötelek, ellensúly, gépház) ---------- */
  var lift = '<rect x="270" y="98" width="20" height="8" fill="#2a2e33"/>' +
    '<path d="M276 106 L276 300 M280 106 L280 300 M287 106 L287 360" stroke="#c3ccd5" stroke-width=".9"/>' +
    '<rect x="270" y="300" width="15" height="18" rx="1.5" fill="#f2c94c" stroke="#8a6a10" stroke-width="1"/>' +
    '<rect x="272" y="303" width="11" height="10" fill="#fff6d6"' + NS + '/>' +
    '<rect x="285" y="360" width="5" height="14" fill="#8a939d" stroke="#2a2e33" stroke-width=".6"/>' +
    '<circle cx="280" cy="102" r="3" fill="#9aa4ae"' + NS + '/>';

  /* ---------- 5. Acélváz (pillérek és gerendák) ---------- */
  var acelvaz = '';
  [310, 334, 357].forEach(function (x) { acelvaz += '<rect x="' + (x - 2) + '" y="' + TOPY + '" width="4" height="' + (GROUND - TOPY) + '" fill="url(#fk-steel)"/>'; });
  floors.forEach(function (fy, i) {
    if (i === 0) return;
    acelvaz += '<path d="M' + CX1 + ' ' + (fy - 1) + ' L' + BX1 + ' ' + (fy - 1) + '" stroke="#3a4a5a" stroke-width="1.6"/>' +
      '<path d="M' + CUT + ' ' + (fy - 1) + ' L' + CX0 + ' ' + (fy - 1) + '" stroke="#3a4a5a" stroke-width="1.6"/>';
  });
  acelvaz += '<path d="M310 300 L334 324 M334 300 L310 324 M310 372 L334 396 M334 372 L310 396" stroke="#3a4a5a" stroke-width="1.2"/>';

  /* ---------- 6. Födémek ---------- */
  var fodem = '';
  floors.forEach(function (fy, i) {
    if (i === 0) return;
    fodem += '<rect x="' + CUT + '" y="' + (fy - 4) + '" width="' + (BX1 - CUT) + '" height="2.6" fill="#b8b6b0"/>';
  });
  fodem += '<path d="M302 280 L304 270 L306 280 M344 352 L346 342 L348 352 M320 400 L323 388 L326 400" stroke="#7d93a8" stroke-width="1" fill="none"' + NS + '/>';

  /* ---------- 7. Függönyfal (üveghomlokzat) ---------- */
  var fuggonyfal = '<rect x="' + BX0 + '" y="' + TOPY + '" width="' + (CUT - BX0) + '" height="' + (GROUND - TOPY) + '" fill="url(#fk-glass)" stroke="#1d3a5a" stroke-width="1.2"/>' +
    '<g clip-path="url(#fk-wall)">';
  floors.forEach(function (fy) { fuggonyfal += '<path d="M' + BX0 + ' ' + fy + ' L' + CUT + ' ' + fy + '" stroke="#d8e4ee" stroke-width="1.4"/>'; });
  for (var mx = BX0 + 13; mx < CUT; mx += 13) fuggonyfal += '<path d="M' + mx + ' ' + TOPY + ' L' + mx + ' ' + GROUND + '" stroke="#d8e4ee" stroke-width="1"/>';
  fuggonyfal += '<path d="M180 180 L270 100 M180 230 L270 150 M180 330 L270 250" stroke="rgba(255,255,255,.4)" stroke-width="10"' + NS + '/></g>' +
    // korona és földszinti előcsarnok
    '<path d="M196 ' + TOPY + ' L364 ' + TOPY + ' L356 84 L204 84 Z" fill="#5d6672" stroke="#2a2e33" stroke-width="1"/>' +
    '<rect x="' + BX0 + '" y="400" width="' + (CUT - BX0) + '" height="20" fill="#2a3a4a" opacity=".85"/>' +
    '<path d="M214 402 L214 420 M228 402 L228 420 M242 402 L242 420" stroke="#9fd0f2" stroke-width="1"' + NS + '/>' +
    '<path d="M190 398 L262 398" stroke="#3a3f46" stroke-width="4"/>' +
    '<path d="' + 'M' + BX1 + ' ' + TOPY + ' L' + BX1 + ' ' + GROUND + '" stroke="#6fa8d6" stroke-width="3"/>';

  /* ---------- 8. Merevítő (gépészeti) emelet ---------- */
  var merevito = '<rect x="' + CX1 + '" y="216" width="' + (BX1 - CX1) + '" height="24" fill="rgba(240,138,42,.18)" stroke="#c96a12" stroke-width="1"/>' +
    '<rect x="' + CUT + '" y="216" width="' + (CX0 - CUT) + '" height="24" fill="rgba(240,138,42,.18)" stroke="#c96a12" stroke-width="1"/>' +
    '<path d="M298 216 L334 240 L358 216 M298 240 L334 216 L358 240" fill="none" stroke="#c96a12" stroke-width="2.2"/>' +
    '<rect x="314" y="226" width="10" height="10" fill="#8a939d" stroke="#2a2e33" stroke-width=".6"/><rect x="340" y="226" width="10" height="10" fill="#8a939d" stroke="#2a2e33" stroke-width=".6"/>' +
    '<rect x="' + BX0 + '" y="216" width="' + (CUT - BX0) + '" height="24" fill="#3a4a5a" opacity=".55"/>' +
    '<path d="M202 220 L250 220 M202 226 L250 226 M202 232 L250 232" stroke="#9aa4ae" stroke-width="1.2"' + NS + '/>';

  /* ---------- 9. Hangolt rezgéscsillapító + betétrajz ---------- */
  var csillapito = '<path d="M318 102 L328 138 M340 102 L330 138" stroke="#2a2e33" stroke-width="1.4"/>' +
    '<rect x="312" y="98" width="34" height="5" fill="#3a4a5a"/>' +
    '<circle cx="329" cy="142" r="13" fill="url(#fk-ball)" stroke="#6a4a08" stroke-width="1.2"/>' +
    '<path d="M320 152 L310 166 M338 152 L348 166" stroke="#d64545" stroke-width="2.4"/>' +
    '<path d="M306 166 L352 166" stroke="#3a4a5a" stroke-width="2"/>';
  // betét: csillapító nélkül és csillapítóval
  function tower(x, bend, col) {
    return '<path d="M' + x + ' 220 C' + x + ' 170 ' + (x + bend * 0.6) + ' 110 ' + (x + bend) + ' 70 L' + (x + bend + 26) + ' 70 C' + (x + 26 + bend * 0.6) + ' 110 ' + (x + 26) + ' 170 ' + (x + 26) + ' 220 Z" fill="' + col + '" stroke="#1d3a5a" stroke-width="1.2"/>';
  }
  csillapito += '<g><path d="M612 222 L842 222" stroke="#6b8a3a" stroke-width="2"/>' +
    '<path d="M640 220 L640 70 L666 70 L666 220" fill="none" stroke="#7f8db0" stroke-width="1" stroke-dasharray="3 3"/>' +
    tower(640, 24, 'url(#fk-glass)') +
    '<path d="M770 220 L770 70 L796 70 L796 220" fill="none" stroke="#7f8db0" stroke-width="1" stroke-dasharray="3 3"/>' +
    tower(770, 8, 'url(#fk-glass)') +
    '<path d="M790 80 L778 106" stroke="#2a2e33" stroke-width="1.2"/><circle cx="777" cy="110" r="7" fill="url(#fk-ball)" stroke="#6a4a08" stroke-width="1"/></g>' +
    arrow(694, 88, 710, 88, '#d64545', 2) + arrow(806, 84, 814, 84, '#d64545', 2) + arrow(770, 124, 762, 124, '#2f6fd0', 2) +
    txt(666, 240, 'csillapító nélkül', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(790, 240, 'csillapítóval', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(725, 258, 'az inga ellentétesen leng, és fékezi a kilengést', 'lbl-muted', ' font-size="9" text-anchor="middle"');

  /* ---------- 10. Antenna és villámhárító ---------- */
  var csucs = '<path d="M276 84 L280 58 L284 84 Z" fill="url(#fk-steel)" stroke="#2a3644" stroke-width="1"/>' +
    '<path d="M280 58 L280 52" stroke="#2a3644" stroke-width="1.6"/>' +
    '<circle cx="280" cy="51" r="3" fill="#d64545"/><circle cx="280" cy="51" r="6" fill="#d64545" opacity=".25"' + NS + '/>' +
    '<path d="M273 74 L287 74 M275 66 L285 66" stroke="#2a3644" stroke-width="1.2"/>';

  /* ---------- 11. Szélterhelés ---------- */
  var szel = '';
  [[120, 150], [180, 132], [240, 114], [300, 96], [360, 78]].forEach(function (w) {
    szel += arrow(190 - w[1], w[0], 186, w[0], '#2f6fd0', 3);
  });
  szel += '<path d="M40 120 C60 200 90 300 112 380" fill="none" stroke="#2f6fd0" stroke-width="1" stroke-dasharray="3 3" opacity=".6"' + NS + '/>';

  /* ---------- Feliratok ---------- */
  var overlay =
    otx(372, 50, 'antenna, villámhárító', 'start') + lead(370, 46, 284, 64) +
    otx(372, 120, 'rezgéscsillapító inga', 'start') + lead(370, 124, 344, 140) +
    otx(372, 176, 'acélváz', 'start') + lead(370, 172, 358, 180) +
    otx(372, 190, '(pillérek, gerendák)', 'start', 10) +
    otx(372, 232, 'merevítő emelet', 'start') + lead(370, 228, 358, 228) +
    otx(372, 246, '(gépészet)', 'start', 10) +
    otx(372, 284, 'födém', 'start') + lead(370, 280, 356, 274) +
    otx(372, 330, 'vasbeton mag', 'start') + lead(370, 326, 296, 340) +
    otx(372, 372, 'lift', 'start') + lead(370, 368, 286, 312) +
    otx(398, 436, 'alaplemez', 'start') + lead(396, 432, 388, 432) +
    otx(398, 486, 'cölöpök', 'start') + lead(396, 482, 380, 482) +
    otx(14, 70, 'függönyfal', 'start') + lead(76, 74, 212, 110) +
    otx(14, 84, '(üveghomlokzat)', 'start', 10) +
    otx(14, 404, 'szélterhelés', 'start') + otx(14, 418, '(fent erősebb)', 'start', 10);

  STUDIE.addModel({
    id: 'felhokarcolo',
    title: 'Felhőkarcoló',
    icon: '🏙️',
    color: '#2f5f8f',
    category: 'Természettudomány',
    keywords: 'felhőkarcoló toronyház magasház épület statika alapozás cölöp cölöpalapozás alaplemez lemezalap vasbeton beton acél acélváz pillér gerenda födém mag merevítés függönyfal üveghomlokzat lift felvonó gépház szél szélterhelés rezgés kilengés rezgéscsillapító hangolt tömegcsillapító inga földrengés merevítő emelet outrigger antenna villámhárító tűzvédelem menekülés skyscraper foundation pile raft core steel frame curtain wall elevator tuned mass damper Otis Jenney Burj Khalifa Taipei 101 Empire State MOL Campus',
    summary: 'A felhőkarcoló súlyát mély cölöpök és egy vastag alaplemez adja át a kemény talajnak. Gerince a vasbeton mag, amelyben a liftek és a lépcsők futnak; körülötte acél pillérek és gerendák tartják a födémeket. A homlokzat könnyű üveg függönyfal, amely nem hordja az épületet. A legnagyobb ellenfél nem is a súly, hanem a szél: a magas épület kileng, ezt merevítés és – sok toronyban – hatalmas rezgéscsillapító inga fékezi.',
    scale: 'a mai felhőkarcolók jellemzően 150–500 m magasak, a legmagasabb (Burj Khalifa) 828 m; egy emelet kb. 3,5–4,5 m',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Egy felhőkarcoló több százezer tonnás lehet. Ezt a hatalmas súlyt a **cölöpök** és az **alaplemez** vezetik le a mélyben fekvő kemény talajba vagy kőzetbe. Az épület **gerince** a **vasbeton mag**: egy merev, üreges „oszlop” a közepén, benne a **liftaknákkal** és a **lépcsőházakkal**. A mag körül **acél pillérek** és **gerendák** tartják a **födémeket**, kívül pedig könnyű **üveg függönyfal** zárja le az épületet.\n\nMinél magasabb egy épület, annál nagyobb ellenfél a **szél**: fent erősebben fúj, és az épület – mint egy fa – kileng. A merev mag, a **merevítő emeletek** és sok toronyban egy óriási **rezgéscsillapító inga** gondoskodik róla, hogy a kilengés kicsi maradjon, és a felső emeleteken se legyen kellemetlen.\n\nA felhőkarcolók a **biztonságos lift** nélkül nem létezhetnének: senki sem gyalogolna fel naponta a 80. emeletre. ⚠ Tűz esetén viszont tilos liftet használni: a jelzett menekülési útvonalon, lépcsőn kell lemenni.',
    parts: [
      {
        id: 'colopok', z: 1, name: 'Cölöpök', svg: colopok, explode: [0, 20], badge: [254, 500], en: 'piles (pile foundation)',
        lesson: 'epitoipar/falazas',
        what: 'A felszín közelében a talaj gyakran túl gyenge egy felhőkarcolóhoz. Ezért a talajba **mély, vasbeton cölöpöket** fúrnak, amelyek a terhet lejjebb, a **teherbíró** rétegekbe vagy a kőzetig vezetik. A cölöpök két módon tartanak: a **talpukkal** támaszkodnak, és az oldalukon a **súrlódás** is tartja őket.',
        madeOf: 'Fúrt vagy vert **vasbeton**: a lyukba acél **betonacél-kosarat** engednek, majd betonnal töltik ki.',
        how: 'A nagy cölöpöket óriási fúrógépek fúrják; a lyuk falát gyakran folyadékkal (bentonitszuszpenzióval) támasztják meg, amíg a beton be nem kerül. Készítés után próbaterheléssel ellenőrzik, mennyit bírnak.',
        fact: 'A Burj Khalifa alatt közel 200 fúrt cölöp van, egyenként 1,5 m átmérőjű, és több mint 40 méter mélyre nyúlnak.'
      },
      {
        id: 'alaplemez', z: 2, name: 'Alaplemez', svg: alaplemez, explode: [0, 12], badge: [182, 434], en: 'raft (mat) foundation',
        lesson: 'epitoipar/beton',
        what: 'Az épület alatt egy **vastag, vasalt betonlemez** fekszik a cölöpök tetején. Ez gyűjti össze az egész épület terhét a magból és a pillérekből, és **egyenletesen** osztja el a cölöpök között. Ha egy cölöp kicsit jobban süllyedne, a merev lemez „áthidalja”, így az épület nem dől meg.',
        madeOf: 'Sok ezer köbméter **vasbeton**, sűrűn elhelyezett, vastag acélbetétekkel; alatta és körülötte vízszigetelés.',
        how: 'A nagy lemezt gyakran részletekben, folyamatosan betonozzák. A beton kötés közben **melegszik**, ezért hűtik vagy speciális, lassan kötő betont használnak, hogy a hőfeszültség ne repessze meg.',
        uni: 'A cölöpökkel kombinált lemezalap (cölöplemez-alap) terhét részben a lemez alatti talaj, részben a cölöpök palástsúrlódása és talpellenállása viseli. A tervezés kulcsa a **süllyedéskülönbség** korlátozása, mert a magas épület ferdesége a dőlés miatt másodrendű hatásokat (P–Δ) okoz.',
        fact: 'A Burj Khalifa alaplemeze kb. 3,7 m vastag – egy egész emeletnyi beton fekszik a cölöpök tetején.'
      },
      {
        id: 'mag', z: 3, name: 'Vasbeton mag', svg: mag, explode: [0, 0], badge: [280, 404], en: 'reinforced concrete core',
        what: 'Az épület közepén végigfutó, zárt **vasbeton cső**: benne vannak a **liftaknák**, a **lépcsőházak**, a vezetékek aknái. A mag az épület „gerince”: viseli a súly egy részét, és főleg ez áll ellen a **szél** oldalirányú nyomásának. A lépcsőházak a mag erős falai között tűz esetén is védett menekülési utat adnak.',
        madeOf: 'Nagy szilárdságú **vasbeton**, sűrű acélbetéttel; a falak lent vastagabbak, felfelé vékonyodnak.',
        how: 'A magot gyakran **csúszó- vagy kúszózsaluzattal** építik: a zsalu a beton kötése után hidraulikusan feljebb emelkedik, így a mag néhány naponta egy emelettel nő – sokszor előbbre jár, mint a körülötte lévő födémek.',
        uni: 'A mag konzolként (befogott tartóként) viselkedik: a szélteher hajlítónyomatékot okoz, amely a befogásnál a legnagyobb (`M ≈ q·H²/2` egyenletes teherre). A hajlítási merevséget a keresztmetszet másodrendű nyomatéka (`I`) határozza meg – ezért előnyös a zárt, nagy méretű csőkeresztmetszet. A nagyon magas tornyoknál a mag egyedül túl hajlékony lenne, ezért merevítő emeletekkel a külső pillérekhez kapcsolják.',
        fact: 'A magasépületekben a lépcsőházakat túlnyomással szellőztetik, hogy tűz esetén a füst ne jusson be a menekülési útvonalba.'
      },
      {
        id: 'lift', z: 5, name: 'Lift', svg: lift, explode: [10, 0], badge: [280, 338], en: 'elevator (lift)', link: 'felvono',
        what: 'A lift **fülkéjét** acél **kötelek** vagy hevederek tartják, amelyek a tetőn lévő **gépházban** egy hajtótárcsán futnak át; a másik végükön egy **ellensúly** lóg. Az ellensúly miatt a motornak csak a különbséget kell mozgatnia. A felhőkarcolókban gyors liftek visznek a felső zónákba, ott **átszállószinteken** (égi előcsarnokokban) lehet helyi liftre váltani.',
        madeOf: 'Acél fülke és vezetősínek, acélsodronyok vagy szénszálas hevederek, villanymotor, fékek, biztonsági fogószerkezet, számítógépes vezérlés.',
        how: 'Ha a kötél elszakadna vagy a fülke túl gyorsan menne, a **biztonsági fogószerkezet** a vezetősínekbe kapaszkodik, és megállítja a fülkét. Ezt Elisha Otis mutatta be 1854-ben – ez tette lehetővé, hogy az emberek nyugodtan beszálljanak a liftbe.',
        fact: 'A világ leggyorsabb liftjei (pl. a Shanghai Tower liftjei) kb. 20 m/s sebességgel – több mint 70 km/h-val – haladnak.'
      },
      {
        id: 'acelvaz', z: 4, name: 'Acélváz (pillérek és gerendák)', svg: acelvaz, explode: [24, 0], badge: [346, 344], en: 'steel frame (columns and beams)',
        what: 'A mag körül függőleges **acél pillérek** állnak, ezeket minden emeleten vízszintes **gerendák** kötik össze a maggal. A gerendák tartják a födémeket, a pillérek pedig lefelé vezetik a terhet az alapozásig. Az acél **erős és rugalmas**, ezért nagy fesztávot hidal át, és vihar vagy földrengés esetén is inkább hajlik, mint törik.',
        madeOf: 'Hengerelt **acélszelvények** (I-gerendák, zártszelvények), csavarozott vagy hegesztett kapcsolatokkal; a pillérek gyakran betonnal kitöltött acélcsövek (öszvérszerkezet).',
        how: 'Az elemeket gyárban készítik, és a toronydaruk emelik a helyükre, ahol csavarozzák vagy hegesztik őket. ⚠ Tűzben az acél felmelegszik és veszít a szilárdságából, ezért **tűzvédő bevonattal** vagy burkolattal látják el.',
        uni: 'A karcsú, nyomott pilléreknél a mértékadó gyakran nem a szilárdság, hanem a **kihajlás** (Euler: `F_kr = π²·E·I / (ν·L)²`). Az acél–beton öszvérpillérek a beton nyomószilárdságát és az acél húzószilárdságát egyesítik. A diagonális rácsozás (merevítő átlók) a keretet háromszögekre bontja, ezzel nagyságrendekkel növeli az oldalirányú merevséget.',
        fact: 'A Home Insurance Building (Chicago, 1885) volt az egyik első épület, amelynek terhét nagyrészt fém váz hordta – sokan ezt tartják az első felhőkarcolónak.'
      },
      {
        id: 'fodem', z: 3, name: 'Födémek', svg: fodem, explode: [14, 0], badge: [326, 286], en: 'floor slabs',
        what: 'A födémek az **emeletek padlói**: vékony, de erős lemezek, amelyek a gerendákra támaszkodnak. Ők viselik az emberek, a bútorok és a gépek súlyát. Emellett **összekötik** a magot a külső pillérekkel, így az egész épület egy egységként dolgozik, és a födémek a tüzet is elválasztják az emeletek között.',
        madeOf: 'Hullámos acél trapézlemezre öntött **vasbeton** (öszvérfödém), vagy előregyártott betonelemek; a padló és az álmennyezet között vezetékek futnak.',
        how: 'A trapézlemez egyben zsalu is: lerakják a gerendákra, és ráöntik a betont, így nem kell alá állványzat. Ezért épülhet egy-egy emelet néhány nap alatt.',
        fact: 'Az Empire State Building (1931) kb. 13 és fél hónap alatt épült fel – volt hét, amikor több emelet is elkészült.'
      },
      {
        id: 'fuggonyfal', z: 4, name: 'Függönyfal (üveghomlokzat)', svg: fuggonyfal, explode: [-24, 0], badge: [226, 168], en: 'curtain wall (glass facade)',
        what: 'A felhőkarcoló fala **nem teherhordó**: a födémek széléről „lóg” le, mint egy függöny – innen a neve. Fő feladata, hogy **lezárja** az épületet a szél, az eső és a hideg elől, és fényt engedjen be. Mivel nem tartja az épületet, lehet könnyű és szinte teljesen üveg.',
        madeOf: 'Alumínium keretek, **többrétegű hőszigetelő üveg** (gyakran napfényvédő bevonattal), tömítések; egyes homlokzatok kettős, szellőző üveghéjjal készülnek.',
        how: 'A homlokzati elemeket gyárban szerelik össze, és darus emelővel, kívülről akasztják fel. A tartók kis mozgást engednek, hogy a kilengő épület és a hőtágulás ne törje össze az üveget.',
        fact: 'A felhőkarcolók ablakait kötélről vagy a tetőn futó, automata ablaktisztító gondolákról tisztítják.'
      },
      {
        id: 'merevito', z: 5, name: 'Merevítő (gépészeti) emelet', svg: merevito, explode: [0, -10], badge: [226, 228], en: 'outrigger and mechanical floor',
        what: 'Néhány emeletenként egy-két emelet magasságú **acél rácsos szerkezet** köti össze a **magot** a **külső pillérekkel**. Így szélben nemcsak a mag dolgozik, hanem a külső pillérek is – az épület sokkal merevebb lesz. Ezeken az emeleteken kapnak helyet a **gépészeti** berendezések is: szellőzők, szivattyúk, transzformátorok. Kívülről sokszor sötétebb sávként látszanak.',
        madeOf: 'Nagy acél rácsos tartók (átlós rudakkal), gépek, csövek, víztartályok; a homlokzat itt sokszor szellőzőrácsos.',
        how: 'A víz a nagy magasságba nem jut fel egyetlen szivattyúval, ezért a gépészeti emeleteken tartályok és átemelő szivattyúk adják tovább felfelé, zónáról zónára.',
        fact: 'Egyes felhőkarcolókban a gépészeti emeleteken menekülési (tűzbiztos) várakozószinteket is kialakítanak.'
      },
      {
        id: 'csillapito', z: 6, name: 'Hangolt rezgéscsillapító', svg: csillapito, explode: [0, 8], badge: [304, 128], en: 'tuned mass damper',
        terms: ['mechanika/rezonancia', 'mechanika/csillapitas'],
        what: 'A torony tetejéhez közel egy **óriási inga** vagy csúszó tömeg lóg, amelyet az épület rezgésére **hangolnak**. Ha a szél kilendíti az épületet, az inga **lemaradva, ellentétesen** leng, és a hozzá kapcsolt **csillapítók** (mint egy autó lengéscsillapítói) a mozgás energiáját hővé alakítják. Így az épület kilengése sokkal kisebb lesz, és a felső emeleteken nem lesz „tengeri betegség” érzés.',
        madeOf: 'Több száz tonnás acél tömeg (gömb vagy blokk), acélkötelek vagy csúszó alátét, hidraulikus csillapítók, ütközők.',
        how: 'Az inga lengésidejét a kötelek hosszával állítják be pontosan az épület saját lengésidejére. A Taipei 101 kb. 660 tonnás aranyszínű acélgömbje látogatható – turistalátványosság lett.',
        uni: 'A hangolt tömegcsillapító (TMD) egy kis tömegű, a főszerkezet sajátfrekvenciájára hangolt másodlagos lengőrendszer. Matematikai ingánál `f = (1/2π)·√(g/L)`. Rezonancia közelében a TMD a főtömeggel közel 90°-os fáziskéséssel leng, a csillapító erő a főszerkezet sebességével ellentétes, így a rezonanciacsúcs két kisebb csúcsra hasad, és a válasz jelentősen csökken (Den Hartog-féle optimális hangolás). A tömegarány jellemzően csak 1% körüli vagy kisebb.',
        fact: 'A Taipei 101 csillapítója 660 tonnás – a világ egyik legnagyobb ilyen ingája.'
      },
      {
        id: 'csucs', z: 5, name: 'Antenna és villámhárító', svg: csucs, explode: [0, -5], badge: [254, 66], en: 'spire / antenna and lightning rod',
        what: 'A csúcson **antennák** (rádió, tévé, mobilhálózat) és a **villámhárító** van. A magas épületbe sokszor csap villám – a villámhárító ezt egy vastag vezetőn át a **földbe** vezeti, így a villám nem okoz kárt. A piros **jelzőfény** a repülőgépeket figyelmezteti.',
        madeOf: 'Acél árboc, réz vagy alumínium levezetők, amelyek az épület acélvázán és külön vezetékeken át a földelésig érnek.',
        how: 'Sok épületnél a díszes csúcs (torony) nem használható tér, csak az építészeti magasságot növeli – ezért a rekordlistákon külön szerepel a „tetőmagasság” és az „építészeti magasság”.',
        fact: 'Az Empire State Buildingbe egy évben átlagosan kb. 20–25 villám csap – a villámhárító miatt baj nélkül.'
      },
      {
        id: 'szel', z: 6, name: 'Szélterhelés', svg: szel, explode: [-14, 0], badge: [60, 210], en: 'wind load', link: 'szelturbina',
        what: 'A szél nyomja az épület oldalát, és ez a nyomás a magassággal **nő**, mert fent erősebben fúj a szél (balra a nyilak). Ráadásul a szél **erőhatása a sebesség négyzetével** nő: kétszer erősebb szél négyszer akkora nyomást jelent. Ezért a felhőkarcolók tervezésénél a szél gyakran fontosabb, mint a saját súly.',
        madeOf: 'A szél a levegő mozgása; az épület mögött örvények is leválnak, amelyek oldalirányban, ütemesen rángatják a tornyot.',
        how: 'A mérnökök a tornyok kicsinyített modelljét **szélcsatornában** vizsgálják. A ferde, lépcsőzetes vagy csavarodó formák „összezavarják” a szelet, így kisebbek az örvények – a Burj Khalifa lépcsős, háromágú alakja is emiatt ilyen.',
        uni: 'A torlónyomás `q = ½·ρ·v²`; a szélsebesség magasság szerinti profilját gyakran hatványfüggvénnyel (`v(z) = v_ref·(z/z_ref)^α`) közelítik. A leváló örvények frekvenciája `f = St·v/D` (Strouhal-szám); ha ez közel kerül az épület sajátfrekvenciájához, a keresztirányú rezgés felerősödhet (örvénygerjesztés). Hüvelykujjszabály szerint egy N emeletes épület alaplengésideje nagyjából `T ≈ N/10` másodperc.',
        fact: 'Egy nagyon magas torony teteje viharban akár méteres nagyságrendben is kitérhet – a szerkezet ezt baj nélkül bírja, a csillapítás inkább a kényelemért kell.'
      }
    ],
    uni: {
      text: 'A felhőkarcoló statikailag egy talajba befogott, függőleges **konzol**. A függőleges terhek (önsúly, hasznos teher) a födémekről a gerendákon és a pilléreken, illetve a magon át jutnak az alapozásra; a vízszintes terhek (szél, földrengés) **hajlítást** és **nyírást** okoznak, amelyek a befogásnál a legnagyobbak.\n\n**Szerkezeti rendszerek:** a magasság növelésével a merev keret → mag + keret → merevítő emeletes (outrigger) → csőszerkezet (perimeter tube, „kötegelt cső”) → megtámasztott mag (buttressed core, pl. Burj Khalifa) sorrendben nő a hatékonyság. A mérvadó sokszor nem a szilárdság, hanem a **merevség**: a tető kitérése és a gyorsulás (komfort) korlátozása, valamint a másodrendű P–Δ hatás.\n\n**Dinamika:** az épület alaplengésideje jellemzően több másodperc (hüvelykujjszabály: `T ≈ N/10`). Az örvényleválás (`f = St·v/D`) és a szél lökései rezonanciát kelthetnek; ezt alakformálással (lépcsőzés, csavarodás, sarkok lekerekítése), csillapítással (TMD, folyadékcsillapító) és merevítéssel csökkentik.',
      terms: ['mechanika/hajlitonyomatek', 'mechanika/masodrendu-nyomatek', 'mechanika/kihajlas', 'mechanika/szabad-rezges', 'mechanika/rezonancia', 'mechanika/csillapitas']
    },
    steps: [
      { icon: '🕳️', title: '1. Cölöpözés', text: 'A gyenge felső talajon át mély **cölöpöket** fúrnak a teherbíró rétegig.', parts: ['colopok'] },
      { icon: '🧱', title: '2. Alaplemez', text: 'A cölöpök tetejére vastag, vasalt **alaplemezt** betonoznak, amely elosztja a terhet.', parts: ['alaplemez'] },
      { icon: '🏗️', title: '3. A mag nő', text: 'Kúszózsaluval épül a **vasbeton mag**, benne a liftaknákkal és a lépcsőházakkal.', parts: ['mag'] },
      { icon: '🔩', title: '4. Acélváz', text: 'A toronydaruk felemelik az **acél pilléreket** és **gerendákat**, a dolgozók összecsavarozzák őket.', parts: ['acelvaz'] },
      { icon: '⬜', title: '5. Födémek', text: 'A gerendákra trapézlemezt raknak, és ráöntik a **födém** betonját.', parts: ['fodem'] },
      { icon: '🪟', title: '6. Homlokzat', text: 'Kívülről felakasztják a **függönyfal** üvegelemeit; a **merevítő emeletek** a magot a pillérekhez kötik.', parts: ['fuggonyfal', 'merevito'] },
      { icon: '🛗', title: '7. Liftek és csúcs', text: 'Beszerelik a **lifteket**, a tetőre kerül az **antenna** és a villámhárító.', parts: ['lift', 'csucs'] },
      { icon: '🌬️', title: '8. Szél ellen', text: 'A **szél** kilendíti a tornyot – a **rezgéscsillapító inga** ellentétesen lengve fékezi a mozgást.', parts: ['szel', 'csillapito'] }
    ],
    history: [
      { year: '1854', text: 'Elisha **Otis** New Yorkban bemutatja a biztonsági fogószerkezetes liftet: elvágatja a kötelet, és a fülke mégsem zuhan le.' },
      { year: '1885', text: 'Chicagóban elkészül William Le Baron **Jenney** Home Insurance Buildingje, amelynek terhét nagyrészt fémváz hordja.' },
      { year: '1913', text: 'New Yorkban átadják a 241 m-es **Woolworth Buildinget** – évekig a világ legmagasabb épülete.' },
      { year: '1931', text: 'Kb. 13 és fél hónapnyi építés után átadják az **Empire State Buildinget** (tetőig 381 m).' },
      { year: '1974', text: 'Chicagóban elkészül a 442 m-es **Sears Tower** (ma Willis Tower), Fazlur Khan „kötegelt cső” szerkezetével.' },
      { year: '2004', text: 'Tajpejben átadják az 508 m-es **Taipei 101**-et, csúcsa közelében egy kb. 660 tonnás rezgéscsillapító ingával.' },
      { year: '2010', text: 'Dubajban megnyílik a 828 m-es **Burj Khalifa**, a világ legmagasabb épülete.' },
      { year: '2022', text: 'Budapesten átadják a 143 m magas **MOL Campust**, Magyarország legmagasabb épületét.' }
    ],
    quiz: [
      { q: 'Mi vezeti le a felhőkarcoló súlyát a kemény talajrétegekig?', options: ['A függönyfal', 'A mély cölöpök', 'Az antenna', 'A lift ellensúlya'], answer: 1, explain: 'A cölöpök a gyenge felső talajon át a teherbíró rétegekig vezetik a terhet; tetejükön az alaplemez osztja el.' },
      { q: 'Miért hívják az üveghomlokzatot függönyfalnak?', options: ['Mert mindig függöny lóg az üveg mögött', 'Mert anyaga textil', 'Mert nem teherhordó, csak „lóg”', 'Mert este elhúzható'], answer: 2, explain: 'A függönyfal a födémek széléről lóg le, nem tartja az épületet – csak lezárja és fényt enged be.' },
      { q: 'Mire való a hangolt rezgéscsillapító inga?', options: ['Csökkenti a kilengést', 'Ez hajtja a lifteket', 'Ez méri a szél sebességét', 'Áramot termel a szélből'], answer: 0, explain: 'Az inga az épülettel ellentétesen leng, csillapítói elnyelik a rezgés energiáját, így kisebb lesz a kilengés.' },
      { q: 'Mi található általában a vasbeton magban?', options: ['Az irodák nagy része', 'A föld alatti parkoló', 'A homlokzati üvegek tartalék készlete', 'Liftaknák és lépcsőházak'], answer: 3, explain: 'A mag a zárt, merev „gerinc”: benne futnak a liftaknák, a lépcsőházak és a vezetékek aknái.' },
      { q: 'Melyik találmány nélkül nem épülhettek volna felhőkarcolók?', options: ['A biztonságos lift', 'A dugattyús gőzgép', 'A vezetékes telefon', 'Az elektromos izzólámpa'], answer: 0, explain: 'Elisha Otis biztonsági fogószerkezete (1854) tette elfogadottá a személyliftet – enélkül senki sem járna fel a felső emeletekre.' },
      { q: 'Hogyan változik a szél ereje egy magas épület mentén?', options: ['Lent a legerősebb', 'Mindenhol egyforma', 'Felfelé nő', 'Csak éjjel fúj'], answer: 2, explain: 'A talaj közelében a súrlódás lassítja a szelet, ezért fent erősebben fúj, és a nyomás a sebesség négyzetével nő.' },
      { q: 'Melyik épület 828 méter magas?', options: ['Empire State Building', 'Burj Khalifa', 'Taipei 101', 'MOL Campus'], answer: 1, explain: 'A dubaji Burj Khalifa 828 m magas (2010); a Taipei 101 508 m, az Empire State tetőig 381 m, a MOL Campus 143 m.' },
      { q: 'Mit kell tenni, ha tűz üt ki egy felhőkarcolóban?', options: ['Lifttel gyorsan lemenni', 'Felmenni a tetőre', 'Kinyitni az ablakokat', 'A lépcsőn lemenekülni'], answer: 3, explain: 'Tűz esetén tilos liftet használni; a jelzett menekülési útvonalon, a védett lépcsőházon kell távozni.' }
    ]
  });
})();
