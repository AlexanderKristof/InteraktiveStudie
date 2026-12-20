/* Modell: hőlégballon repülés közben, oldalnézetben: burok (színes cikkelyek, teherhordó szalagok), ejtőernyő-szelep
 * a szelepkötéllel, szoknya és torok, égőfej lánggal, tartókeret és sodronyok, fonott kosár a propántartályokkal
 * (a kosár fala felnyitva), műszerek. Jobbra: miért emelkedik (a meleg levegő sűrűsége) és hogyan „kormányoz”
 * a pilóta a szélrétegekkel. Vázlatos, nem méretarányos rajz. */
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
  /* kis ballon-ikon a szélrétegek betétrajzához */
  function miniBalloon(x, y, s) {
    return '<path d="M' + x + ' ' + (y - 14 * s) + ' C' + (x + 11 * s) + ' ' + (y - 14 * s) + ' ' + (x + 12 * s) + ' ' + (y + 2 * s) + ' ' + (x + 3 * s) + ' ' + (y + 8 * s) + ' L' + (x - 3 * s) + ' ' + (y + 8 * s) + ' C' + (x - 12 * s) + ' ' + (y + 2 * s) + ' ' + (x - 11 * s) + ' ' + (y - 14 * s) + ' ' + x + ' ' + (y - 14 * s) + ' Z" fill="#e0533d" stroke="#7a1e12" stroke-width=".8"/>' +
      '<rect x="' + (x - 2.5 * s) + '" y="' + (y + 11 * s) + '" width="' + (5 * s) + '" height="' + (4 * s) + '" fill="#a8743a"/>';
  }

  /* a burok körvonala és cikkelyei: meridiánok a csúcstól a torokig */
  var TOP = [250, 56], MOUTH_Y = 376;
  function meridian(t) {   // t: -1 … 1
    return 'C' + f(250 + 190 * t) + ' 66 ' + f(250 + 150 * t) + ' 300 ' + f(250 + 32 * t) + ' ' + MOUTH_Y;
  }
  function meridianBack(t) {
    return 'C' + f(250 + 150 * t) + ' 300 ' + f(250 + 190 * t) + ' 66 250 56';
  }
  var ENV = 'M250 56 ' + meridian(1) + ' L218 376 ' + meridianBack(-1) + ' Z';

  var defs = '<defs>' +
    '<clipPath id="hb-env"><path d="' + ENV + '"/></clipPath>' +
    '<radialGradient id="hb-shade" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>' +
    '<linearGradient id="hb-wicker" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a866"/><stop offset="1" stop-color="#8a5c2c"/></linearGradient>' +
    '<linearGradient id="hb-tank" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a939d"/><stop offset=".45" stop-color="#f2f4f6"/><stop offset="1" stop-color="#6b7380"/></linearGradient>' +
    '<linearGradient id="hb-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2f6fd0"/><stop offset=".25" stop-color="#f6d27a"/><stop offset=".7" stop-color="#f08a2a"/><stop offset="1" stop-color="#d64545" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="hb-nomex" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a3f46"/><stop offset=".5" stop-color="#6b7380"/><stop offset="1" stop-color="#2a2e33"/></linearGradient>' +
    '<linearGradient id="hb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb2d6" stop-opacity=".18"/><stop offset="1" stop-color="#f6d27a" stop-opacity=".12"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér: cím, ég, felhők, táj, betétkeretek ---------- */
  function cloud(x, y, s) {
    return '<path d="M' + x + ' ' + y + ' c' + f(-14 * s) + ' 0 ' + f(-14 * s) + ' ' + f(-16 * s) + ' 0 ' + f(-16 * s) + ' c' + f(2 * s) + ' ' + f(-12 * s) + ' ' + f(20 * s) + ' ' + f(-12 * s) + ' ' + f(22 * s) + ' ' + f(-2 * s) + ' c' + f(14 * s) + ' ' + f(-4 * s) + ' ' + f(20 * s) + ' ' + f(16 * s) + ' ' + f(6 * s) + ' ' + f(18 * s) + ' Z" fill="#fff" opacity=".55" stroke="#c3ccd5" stroke-width=".8"' + NS + '/>';
  }
  var backdrop = defs +
    '<rect x="0" y="0" width="592" height="560" fill="url(#hb-sky)"' + NS + '/>' +
    txt(14, 24, 'Hőlégballon', 'lbl', ' font-size="16"') +
    txt(14, 42, 'repülés közben; a kosár fala felnyitva', 'lbl-muted') +
    cloud(470, 120, 1.6) + cloud(80, 470, 1.2) + cloud(520, 330, 1.1) +
    // a táj messze lent
    '<path d="M0 540 C80 530 160 536 240 532 C330 528 430 538 592 530 L592 560 L0 560 Z" fill="#8fb35a" opacity=".55"' + NS + '/>' +
    '<path d="M0 548 C120 544 260 552 592 544" stroke="#6b8a3a" stroke-width="1.4" fill="none" opacity=".6"' + NS + '/>' +
    '<g' + NS + ' opacity=".7"><circle cx="420" cy="534" r="6" fill="#4f7a2a"/><circle cx="432" cy="536" r="5" fill="#5d8a32"/><circle cx="150" cy="538" r="5" fill="#4f7a2a"/></g>' +
    // betétkeretek
    '<g' + NS + '><rect x="600" y="16" width="250" height="292" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"/>' +
    txt(610, 36, 'Miért emelkedik?', 'lbl', ' font-size="12"') +
    '<rect x="600" y="320" width="250" height="228" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"/>' +
    txt(610, 340, 'Kormány nincs – csak fel és le', 'lbl', ' font-size="12"') + '</g>';

  /* ---------- 1. Burok (cikkelyek, teherhordó szalagok) ---------- */
  var COLS = ['#e0533d', '#f2c94c', '#e0533d', '#2f6fd0', '#f2f4f6', '#2f6fd0', '#e0533d', '#f2c94c', '#e0533d'];
  var burok = '<path d="' + ENV + '" fill="#e0533d" stroke="#5a1a12" stroke-width="1.6"/><g clip-path="url(#hb-env)">';
  for (var i = 0; i < 9; i++) {
    var t0 = -1 + i * 2 / 9, t1 = -1 + (i + 1) * 2 / 9;
    burok += '<path d="M250 56 ' + meridian(t1) + ' L' + f(250 + 32 * t0) + ' ' + MOUTH_Y + ' ' + meridianBack(t0) + ' Z" fill="' + COLS[i] + '"/>';
  }
  for (var m = 1; m < 9; m++) burok += '<path d="M250 56 ' + meridian(-1 + m * 2 / 9) + '" fill="none" stroke="rgba(60,20,10,.55)" stroke-width="1.4"/>';
  // vízszintes varratok
  [110, 170, 230, 290, 340].forEach(function (y) {
    burok += '<path d="M90 ' + y + ' Q250 ' + (y + 22) + ' 410 ' + y + '" fill="none" stroke="rgba(60,20,10,.35)" stroke-width="1"/>';
  });
  burok += '<rect x="90" y="40" width="330" height="350" fill="url(#hb-shade)"/></g>';

  /* ---------- 2. Ejtőernyő-szelep és szelepkötél ---------- */
  var szelep = '<g clip-path="url(#hb-env)"><path d="M178 92 Q250 112 322 92 L322 40 L178 40 Z" fill="#b83a2a" opacity=".55"/></g>' +
    '<path d="M178 92 Q250 112 322 92" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="5 3"/>' +
    '<path d="M196 98 L250 150 L304 98 M222 104 L250 150 L278 104" fill="none" stroke="#f2f4f6" stroke-width="1" opacity=".9"/>' +
    // a szelepkötél (piros) a burok belsejében, a kosárig
    '<path d="M250 150 C252 220 256 300 260 376 L262 444" fill="none" stroke="#d64545" stroke-width="2" stroke-dasharray="6 3"/>' +
    '<circle cx="262" cy="446" r="3" fill="#d64545"/>';

  /* ---------- 3. Szoknya és torok ---------- */
  var torok = '<path d="M218 376 L282 376 L298 404 L202 404 Z" fill="url(#hb-nomex)" stroke="#111" stroke-width="1.2"/>' +
    '<path d="M218 376 L282 376" stroke="#f2f4f6" stroke-width="2"/>' +
    '<path d="M226 380 L216 400 M240 380 L236 402 M260 380 L264 402 M274 380 L284 400" stroke="rgba(255,255,255,.18)" stroke-width="1.2"' + NS + '/>';

  /* ---------- 4. Égőfej (láng, tekercs, gőzölögtető) ---------- */
  var egofej = '<path d="M236 408 C226 372 244 344 250 318 C256 344 274 372 264 408 Z" fill="url(#hb-flame)" opacity=".95"/>' +
    '<path d="M244 408 C240 388 248 372 250 360 C252 372 260 388 256 408 Z" fill="#fff4c0" opacity=".8"' + NS + '/>' +
    '<rect x="226" y="408" width="48" height="16" rx="3" fill="#5d6672" stroke="#111" stroke-width="1"/>';
  for (var c = 0; c < 6; c++) egofej += '<ellipse cx="250" cy="' + (411 + c * 2.2) + '" rx="20" ry="2.6" fill="none" stroke="#c3ccd5" stroke-width="1.1"' + NS + '/>';
  egofej += '<rect x="244" y="424" width="12" height="10" fill="#3a3f46"/>' +
    '<path d="M262 430 L272 436 L270 440 L260 434 Z" fill="#d64545" stroke="#5e1c16" stroke-width=".6"/>';

  /* ---------- 5. Tartókeret és sodronyok ---------- */
  var sodronyok = '<path d="M202 404 L224 416 M298 404 L276 416 M224 424 L212 452 M276 424 L288 452 M234 424 L232 452 M266 424 L268 452" stroke="#3a3f46" stroke-width="1.6"/>' +
    '<path d="M218 420 L282 420" stroke="#9aa4ae" stroke-width="3"/>' +
    '<path d="M222 424 L222 446 M278 424 L278 446" stroke="#2a2e33" stroke-width="2.2"/>' +
    '<rect x="218" y="438" width="8" height="10" rx="2" fill="#2a3a66"/><rect x="274" y="438" width="8" height="10" rx="2" fill="#2a3a66"/>';

  /* ---------- 6. Propántartályok (a kosárban) ---------- */
  var propan = '';
  [228, 272].forEach(function (x) {
    propan += '<rect x="' + (x - 11) + '" y="466" width="22" height="42" rx="7" fill="url(#hb-tank)" stroke="#3a3f46" stroke-width="1"/>' +
      '<rect x="' + (x - 4) + '" y="460" width="8" height="6" fill="#3a3f46"/>' +
      '<circle cx="' + x + '" cy="470" r="2.4" fill="#d64545"/>';
  });
  propan += '<path d="M228 460 C228 446 238 440 246 434 M272 460 C272 446 262 440 254 434" fill="none" stroke="#111" stroke-width="2.4"/>';

  /* ---------- 7. Kosár (fonott vessző, felnyitott fal) ---------- */
  var kosar = '<path d="M208 452 L292 452 L288 514 L212 514 Z" fill="url(#hb-wicker)" stroke="#5a3d1c" stroke-width="1.4"/>';
  for (var w = 0; w < 6; w++) kosar += '<path d="M209 ' + (462 + w * 9) + ' L291 ' + (462 + w * 9) + '" stroke="rgba(90,61,28,.55)" stroke-width="1.2" stroke-dasharray="4 2"' + NS + '/>';
  for (var v = 0; v < 8; v++) kosar += '<path d="M' + (214 + v * 10) + ' 454 L' + (215 + v * 10) + ' 512" stroke="rgba(90,61,28,.35)" stroke-width="1"' + NS + '/>';
  kosar += '<rect x="204" y="446" width="92" height="8" rx="4" fill="#6b3a1a" stroke="#3a1e0a" stroke-width="1"/>' +
    // felnyitott ablak a tartályokra (a tartályok fölé rajzolt keret)
    '<rect x="214" y="458" width="72" height="52" rx="3" fill="rgba(42,30,20,.45)" stroke="#f2e6cc" stroke-width="1" stroke-dasharray="4 3"/>' +
    // a pilóta
    '<circle cx="252" cy="436" r="8" fill="#f1c7aa" stroke="#8a5a3a" stroke-width="1"/><path d="M244 432 C246 424 258 424 260 432" fill="#2f6fd0"/>' +
    '<path d="M240 446 C242 440 262 440 264 446" fill="#2a3a66"/>';

  /* ---------- 8. Műszerek ---------- */
  var muszerek = '<rect x="290" y="428" width="26" height="20" rx="3" fill="#2a2e33" stroke="#111" stroke-width="1"/>' +
    '<rect x="293" y="431" width="20" height="9" rx="1" fill="#9fe09a"/>' +
    '<text x="303" y="438.5" text-anchor="middle" font-family="sans-serif" font-size="6.5" font-weight="700" fill="#1d3a1a"' + NS + '>512 m</text>' +
    '<circle cx="297" cy="444" r="1.6" fill="#f2c94c"/><circle cx="303" cy="444" r="1.6" fill="#d64545"/>' +
    '<path d="M296 448 L296 452" stroke="#111" stroke-width="2"/>';

  /* ---------- 9. A meleg levegő (betétrajz: sűrűség és felhajtóerő) ---------- */
  function cube(x, y, col, n, seed) {
    var s = '<rect x="' + x + '" y="' + y + '" width="86" height="86" rx="4" fill="' + col + '" stroke="#2a2e33" stroke-width="1.4"/>';
    var cols = Math.ceil(Math.sqrt(n)), step = 70 / (cols - 1);
    for (var k = 0; k < n; k++) {
      var px = x + 8 + (k % cols) * step + 4 * Math.sin(k * 2.7 + seed), py = y + 10 + Math.floor(k / cols) * step + 4 * Math.cos(k * 1.9 + seed * 2);
      s += '<circle cx="' + px + '" cy="' + py + '" r="2.4" fill="#2a2e33" opacity=".75"' + NS + '/>';
    }
    return s;
  }
  var levego = '<g>' + cube(616, 56, 'rgba(79,154,214,.25)', 25, 1) + cube(738, 56, 'rgba(240,138,42,.25)', 16, 3) + '</g>' +
    txt(659, 160, '20 °C', 'lbl', ' font-size="11" text-anchor="middle"') + txt(659, 174, '1 m³ ≈ 1,20 kg', 'lbl-muted', ' font-size="10" text-anchor="middle"') +
    txt(781, 160, '100 °C', 'lbl', ' font-size="11" text-anchor="middle"') + txt(781, 174, '1 m³ ≈ 0,95 kg', 'lbl-muted', ' font-size="10" text-anchor="middle"') +
    txt(610, 198, 'A forró levegő ritkább: kevesebb részecske', 'lbl-muted', ' font-size="10"') +
    txt(610, 212, 'jut 1 m³-re, ezért könnyebb (kb. 0,26 kg-mal).', 'lbl-muted', ' font-size="10"') +
    txt(610, 234, 'felhajtóerő = a kiszorított hideg levegő súlya', 'lbl', ' font-size="10"') +
    txt(610, 256, 'Egy 2500 m³-es burokban ez kb. 650 kg', 'lbl-muted', ' font-size="10"') +
    txt(610, 270, '„emelőerő” – ebből jön le a burok, a kosár,', 'lbl-muted', ' font-size="10"') +
    txt(610, 284, 'a gáz és az utasok tömege.', 'lbl-muted', ' font-size="10"') +
    arrow(781, 120, 781, 92, '#d64545', 2.4);

  /* ---------- 10. Szélrétegek (betétrajz) ---------- */
  var szel = '<path d="M640 392 L842 392 M640 446 L842 446 M640 500 L842 500" stroke="#7f8db0" stroke-width="1" stroke-dasharray="4 4"/>' +
    arrow(690, 380, 780, 380, '#2f6fd0', 2.4) + arrow(780, 434, 690, 434, '#c96a12', 2.4) + arrow(690, 492, 760, 480, '#2f6fd0', 2.4) +
    txt(842, 366, 'fent: kelet felé', 'lbl-muted', ' font-size="9.5" text-anchor="end"') +
    txt(842, 420, 'középen: nyugat felé', 'lbl-muted', ' font-size="9.5" text-anchor="end"') +
    txt(842, 474, 'lent: északkelet felé', 'lbl-muted', ' font-size="9.5" text-anchor="end"') +
    miniBalloon(626, 372, 1) + miniBalloon(626, 470, 1) +
    '<path d="M626 456 L626 400" stroke="#2a2e33" stroke-width="1.2" stroke-dasharray="3 3"/>' +
    txt(610, 522, 'Melegítéssel vagy hűléssel a pilóta azt', 'lbl-muted', ' font-size="9.5"') +
    txt(610, 536, 'a magasságot keresi, ahol jó irányba fúj a szél.', 'lbl-muted', ' font-size="9.5"');

  /* ---------- Feliratok ---------- */
  var overlay =
    otx(342, 70, 'ejtőernyő-szelep', 'start') + lead(340, 66, 312, 90) +
    otx(14, 140, 'burok', 'start') + lead(48, 136, 120, 150) +
    otx(14, 156, '(nejlonszövet)', 'start', 10) +
    otx(14, 330, 'teherhordó szalag', 'start', 10.5) + lead(108, 326, 162, 300) +
    otx(352, 250, 'szelepkötél', 'start', 10.5) + lead(350, 246, 254, 240) +
    otx(14, 392, 'szoknya és torok', 'start') + lead(112, 388, 208, 392) +
    otx(352, 342, 'láng', 'start') + lead(350, 338, 262, 352) +
    otx(352, 416, 'égőfej', 'start') + lead(350, 412, 276, 414) +
    otx(14, 432, 'tartókeret, sodronyok', 'start', 10.5) + lead(138, 428, 214, 436) +
    otx(352, 446, 'műszerek', 'start', 10.5) + lead(350, 442, 318, 438) +
    otx(14, 490, 'propántartály', 'start') + lead(96, 486, 216, 486) +
    otx(352, 504, 'fonott kosár', 'start') + lead(350, 500, 290, 496);

  STUDIE.addModel({
    id: 'holegballon',
    title: 'Hőlégballon',
    icon: '🎈',
    color: '#d14a35',
    category: 'Járművek',
    keywords: 'hőlégballon léggömb ballon ballonozás burok cikkely nejlon poliészter teherhordó szalag ejtőernyő-szelep szelepkötél szoknya torok égő égőfej láng propán propántartály gőzölögtető kosár fonott vessző sodrony műszer magasságmérő variométer felhajtóerő Arkhimédész sűrűség meleg levegő hőtágulás ideális gáz szél szélrétegek Montgolfier Pilâtre de Rozier Yost hot air balloon envelope burner propane basket buoyancy',
    summary: 'A hőlégballon azért emelkedik, mert a burokban lévő forró levegő ritkább és könnyebb, mint a körülötte lévő hideg levegő – ugyanúgy, ahogy egy fadarab feljön a víz felszínére. Az égőfej propángázzal melegíti a levegőt; ha a pilóta melegít, a ballon emelkedik, ha hagyja hűlni vagy kienged a tetején egy kis meleg levegőt, süllyed. Kormánya nincs: az irányt a szél adja.',
    scale: 'egy 2–4 személyes ballon burka kb. 2000–3000 m³ térfogatú és kb. 20–25 m magas; a kosár kb. 1–1,5 m-es',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Ha melegítjük, a levegő **kitágul**: ugyanannyi levegő nagyobb helyet foglal, tehát 1 köbméter **forró** levegő **könnyebb**, mint 1 köbméter hideg. A ballon **burka** egy hatalmas zsák forró levegővel. Mivel könnyebb, mint az általa kiszorított hideg levegő, **felhajtóerő** emeli – ez **Arkhimédész törvénye**, ugyanaz, ami a hajót a vízen tartja.\n\nA pilóta a **propánégővel** melegít: ilyenkor a ballon emelkedik. Ha nem melegít, a levegő lassan kihűl, és a ballon süllyed; gyors süllyedéshez a tetején lévő **ejtőernyő-szelepet** nyitja ki egy kötéllel. **Kormánya nincs**: a ballon a széllel együtt sodródik. Mivel a szél különböző magasságban más-más irányba fújhat, a pilóta a magasság változtatásával „választ” irányt.\n\n⚠ Ballonozni csak jó időben, gyenge szélben szabad; a legnagyobb veszélyt a villamos-távvezetékek és a hirtelen feltámadó szél jelentik.',
    parts: [
      {
        id: 'burok', z: 1, name: 'Burok', svg: burok, explode: [0, -8], badge: [196, 210], en: 'envelope',
        lesson: 'fiz-alap/hotan',
        what: 'A burok egy hatalmas, könnyű **szövetzsák**, amely a forró levegőt tartja. Függőleges **cikkelyekből** varrják össze; a varratok mentén **teherhordó szalagok** futnak, ezek viselik a terhet, és ezekre függesztik a kosarat. Egy kétszemélyes ballon burkában kb. 2000–3000 köbméter levegő van – nagyjából egy kisebb családi ház térfogatának többszöröse.',
        madeOf: 'Vékony, szakadásgátló („ripstop”) **nejlon** vagy poliészter szövet, amelyet bevonat tesz légzáróvá; az alsó, lánghoz közeli rész hőálló anyagból készül.',
        how: 'A cikkelyeket kiterített szövetből szabják ki, majd ipari varrógépekkel varrják össze. A burok tetején a levegő jellemzően 100 °C körüli; a nejlonszövet nagyjából 120 °C fölött már károsodik, ezért a tetőn hőmérséklet-érzékelő vagy olvadó jelzőszalag figyeli.',
        uni: 'A felhajtóerő `F = (ρ_k − ρ_b)·V·g`. Állandó nyomáson az ideális gáz sűrűsége `ρ = p·M/(R·T)`, tehát `ρ_b/ρ_k = T_k/T_b`. 20 °C (293 K) külső és 100 °C (373 K) belső hőmérsékletnél `ρ_k ≈ 1,20 kg/m³`, `ρ_b ≈ 0,95 kg/m³`, a különbség kb. 0,26 kg/m³; 2500 m³-es buroknál ez kb. 650 kg-nyi emelőerő. Hideg téli időben ugyanez a burok többet emel, nyári melegben kevesebbet – és a magassággal csökkenő légnyomás is csökkenti.',
        fact: 'A hőlégballon a világ legrégebbi emberszállító repülőeszköze: 1783-ban emelkedett fel vele először ember.'
      },
      {
        id: 'szelep', z: 3, name: 'Ejtőernyő-szelep', svg: szelep, explode: [0, 6], badge: [250, 128], en: 'parachute valve (and rip line)', link: 'helikopter',
        what: 'A burok tetején egy kerek **nyílás**, amelyet belülről egy ejtőernyőhöz hasonló **szövetkorong** zár le. A belső túlnyomás a korongot a nyílásra szorítja. Ha a pilóta meghúzza a piros **szelepkötelet**, a korong lejjebb húzódik, és forró levegő szökik ki: a ballon **süllyed**. Ha elengedi, a korong visszaáll a helyére.',
        madeOf: 'A burokkal megegyező szövet, a széleihez kötött zsinórok („pók”), és a kosárig érő, jól látható piros kötél.',
        how: 'Leszállás után a szelepet teljesen kinyitják, és a forró levegő gyorsan kiáramlik, hogy a szél ne vonszolja tovább a kosarat.',
        fact: 'A szelep teljes nyitásával a ballon gyorsan veszít a meleg levegőjéből – ezért ezt csak leszálláskor, a föld közelében használják.'
      },
      {
        id: 'torok', z: 2, name: 'Szoknya és torok', svg: torok, explode: [0, 10], badge: [180, 366], en: 'skirt and throat (mouth)',
        what: 'A burok alsó, nyitott része a **torok**: ezen át fúj az égő lángja a burokba. Körülötte a **szoknya** egy lefelé kiszélesedő gallér, amely felfogja a szelet, és **befelé tereli** a lángot, hogy az ne lobbanjon a szövet mellé. A ballon itt van a legközelebb a tűzhöz.',
        madeOf: '**Hőálló**, nehezen éghető aramidszálas szövet (pl. Nomex), amely a láng közelében sem olvad meg.',
        how: 'Felfújáskor a földön fekvő burokba először egy nagy ventilátor fúj hideg levegőt, a torkon át. Amikor a burok félig kitelt, az égővel melegítik, és a ballon felegyenesedik.',
        fact: 'A felfújás és a felállítás egy 3–4 fős földi csapat összehangolt munkája; egy ballon kb. negyedóra alatt áll fel.'
      },
      {
        id: 'egofej', z: 5, name: 'Égőfej', svg: egofej, explode: [0, -18], badge: [212, 360], en: 'burner (with vaporizing coil and pilot light)', link: 'raketa',
        what: 'Az égő hatalmas, zúgó **lánggal** melegíti a burok levegőjét. A cseppfolyós propán egy **tekercsen** halad át, amelyet maga a láng melegít: itt a propán **elpárolog**, és gázként sokkal erősebben ég. Egy kis **őrláng** folyamatosan ég, a pilóta pedig egy szeleppel néhány másodperces lángcsóvákat ad.',
        madeOf: 'Rozsdamentes acél tekercs és fúvókák, szelepek, piezo-gyújtó; a legtöbb ballonon két független égő van a biztonság kedvéért.',
        how: 'Egy égő teljesítménye több megawatt – sokszorosa egy családi ház kazánjának. A pilóta rövid lángcsóvákkal adagolja a hőt, és figyeli, hogyan reagál a ballon: a nagy tömegű levegő miatt a változás csak fél perc–egy perc múlva érződik.',
        fact: 'Az első hőlégballonok szalmát és gyapjút égettek; a modern propánégős ballont Ed Yost repítette először 1960-ban.'
      },
      {
        id: 'sodronyok', z: 4, name: 'Tartókeret és sodronyok', svg: sodronyok, explode: [-14, 6], badge: [186, 452], en: 'load frame and flying wires',
        what: 'A burok teherhordó szalagjai **acélsodronyokban** folytatódnak, amelyek egy merev **tartókeretre** futnak össze. A keret tartja az égőfejet a torok alatt, a kosár pedig további sodronyokon lóg rajta. Így a teher egyenletesen oszlik el a burok teljes kerületén.',
        madeOf: 'Rozsdamentes acélsodronyok, karabinerek, rozsdamentes acél vagy alumínium keret, párnázott merevítő rudak.',
        how: 'A keret merevítő rudai távol tartják az égőt a pilóta fejétől, és megtartják a sodronyok helyes szögét. A karabinereket minden repülés előtt ellenőrzik.',
        fact: 'A sodronyok és szalagok jóval nagyobb terhet is elbírnak, mint amennyi repülés közben rájuk nehezedik – így egy hirtelen lökés sem okoz szakadást.'
      },
      {
        id: 'propan', z: 5, name: 'Propántartályok', svg: propan, explode: [0, 22], badge: [250, 496], en: 'propane cylinders',
        what: 'A kosárban általában 2–4 **propántartály** áll. A propán nyomás alatt **cseppfolyós**, így kis helyen sok energia fér el. A tartályokat tömlők kötik az égőhöz; az üres tartályt menet közben át lehet kapcsolni a következőre. A propán mennyisége szabja meg, meddig repülhet a ballon.',
        madeOf: 'Rozsdamentes acél vagy alumínium nyomástartály szeleppel, szintjelzővel, a kosár falához szíjazva; sokszor hőszigetelő huzattal.',
        how: 'Hideg időben a propán nyomása kisebb, ezért egyes ballonosok nitrogénnel növelik a tartály nyomását, hogy az égő jól működjön.',
        fact: 'A propán a háztartási gázpalackokban is használt gáz – a ballonos tartályok ugyanígy cseppfolyós propánt tárolnak, csak nagyobb, repülésre minősített kivitelben.'
      },
      {
        id: 'kosar', z: 3, name: 'Fonott kosár', svg: kosar, explode: [0, 30], badge: [194, 500], en: 'wicker basket (gondola)',
        what: 'A kosár, a pilóta és az utasok „szobája”, **fonott vesszőből** készül, mint egy nagy kosár. Ennek jó oka van: a fonat **könnyű**, **erős** és **rugalmas**: leszálláskor kicsit összenyomódik, és **elnyeli az ütést**, aztán visszanyeri az alakját. A felső peremét bőr vagy párnázott anyag borítja.',
        madeOf: 'Rattan- vagy fűzvesszőből font oldalfal, rétegelt lemez padló, acélsodronyok a fonatba szőve, bőr perem; nagyobb ballonoknál válaszfalakkal elkülönített rekeszek.',
        how: 'A kosarat ma is nagyrészt **kézzel** fonják, a teherhordó sodronyokat pedig közvetlenül a fonatba és a padlóba vezetik.',
        fact: 'Leszálláskor az utasok a kosárban guggolva, a fogantyúkba kapaszkodva, a menetiránynak háttal állnak – mert a kosár még csúszhat, sőt fel is dőlhet a földön.'
      },
      {
        id: 'muszerek', z: 6, name: 'Műszerek', svg: muszerek, explode: [18, 0], badge: [330, 466], en: 'instruments (altimeter, variometer, envelope temperature)',
        what: 'A pilóta legfontosabb műszerei: a **magasságmérő**, a **variométer** (megmutatja, emelkedik vagy süllyed-e, és milyen gyorsan), a **burok hőmérséklete** és az üzemanyag-szint. Emellett rádióval tartja a kapcsolatot a földi kísérőcsapattal, amely autóval követi a ballont, és a leszállás után összeszedi.',
        madeOf: 'Elektronikus, elemes kijelző nyomásérzékelővel és hőmérséklet-érzékelővel (a burok tetejéről rádió- vagy vezetékes jel), GPS, kézi rádió.',
        how: 'A magasságmérő a légnyomás csökkenéséből számolja a magasságot: felfelé haladva a légnyomás csökken, kb. 100 méterenként nagyjából egy százalékkal.',
        fact: 'A legtöbb ballonrepülés napkelte után vagy napnyugta előtt indul, amikor a legnyugodtabb a levegő.'
      },
      {
        id: 'levego', z: 2, name: 'Meleg levegő és felhajtóerő', svg: levego, explode: [0, 8], badge: [836, 70], en: 'hot air and buoyancy', link: 'tengeralattjaro',
        lesson: 'fiz-alap/nyomas',
        terms: ['fizika-bsc/idealis-gaz'],
        what: 'A melegítés hatására a levegő részecskéi gyorsabban mozognak, és távolabb kerülnek egymástól: a meleg levegő **ritkább**, 1 köbméterének kisebb a **tömege**. A burok annyi hideg levegőt **szorít ki**, amennyi a térfogata; ha a benne lévő forró levegő és a teher együtt könnyebb a kiszorított hideg levegőnél, a ballon **emelkedik** – ez **Arkhimédész törvénye** gázokra.',
        madeOf: 'Maga a levegő: kb. 78% nitrogén, 21% oxigén és kevés más gáz; a burokban a propán égéstermékei (szén-dioxid, vízgőz) is keverednek vele.',
        how: 'Ha a pilóta melegít, nő a felhajtóerő, és a ballon emelkedik; ha a levegő hűl, csökken. A ballon ott áll meg, ahol a felhajtóerő és a súly éppen egyenlő.',
        uni: 'Egyensúlyi magasságban `(ρ_k − ρ_b)·V = m_teher`. Mivel `ρ_b = ρ_k·T_k/T_b`, a szükséges belső hőmérséklet `T_b = T_k / (1 − m/(ρ_k·V))`. A magassággal csökkenő külső nyomás és sűrűség (barometrikus magasságformula) miatt ugyanakkora emelőerőhöz egyre melegebb belső levegő kellene – ez szabja meg a ballon „plafonját”, amit a burok anyagának hőtűrése korlátoz.',
        fact: 'A tengeralattjáró és a hal úszóhólyagja ugyanezt a törvényt használja vízben: a súlyuk és a kiszorított víz súlya közti különbség dönti el, merre mozdulnak.'
      },
      {
        id: 'szel', z: 2, name: 'Szélrétegek és irányítás', svg: szel, explode: [0, 8], badge: [626, 418], en: 'wind layers (steering by altitude)', link: 'vitorlashajo',
        lesson: 'foldrajz/legkor',
        what: 'A hőlégballonnak **nincs kormánya**: a széllel együtt sodródik, ezért a kosárban szélcsendet érzel. A szél azonban különböző magasságokban **más irányba** és más sebességgel fújhat. A pilóta emelkedéssel vagy süllyedéssel olyan rétegbe viszi a ballont, ahol a szél a kívánt irányba fúj – így tudja valamennyire megválasztani az útját.',
        madeOf: 'A levegő mozgása: a szél a légnyomás-különbségek miatt alakul ki, és a talaj közelében a súrlódás lassítja és el is fordítja.',
        how: 'Felszállás előtt a pilóta időjárás-előrejelzést néz, és gyakran kis héliumos léggömbökkel ellenőrzi, merre fúj a szél a különböző magasságokban.',
        fact: 'A ballonosok versenyein a feladat gyakran egy földi célpont minél pontosabb megközelítése – csak a szélrétegek ügyes kihasználásával.'
      }
    ],
    uni: {
      text: 'A hőlégballon a **sztatikus felhajtóerőt** használja: `F = (ρ_k − ρ_b)·V·g`. Ideális gázra, közel azonos nyomáson `ρ ∝ 1/T`, így a fajlagos emelőerő `Δρ = ρ_k·(1 − T_k/T_b)`. 20 °C és 100 °C esetén `Δρ ≈ 0,26 kg/m³` – ez hússzor-harmincszor kevesebb, mint a héliumos gázballonok kb. 1 kg/m³-es emelőereje, ezért kell a hőlégballonnak ilyen óriási burok.\n\n**Dinamika:** a burok hővesztesége (konvekció, sugárzás) miatt a pilóta időszakosan pótolja a hőt; a nagy hőkapacitás miatt a rendszer lassan reagál (időállandója tíz másodpercek–perc nagyságrendű), ezért a ballon vezetése előrelátó szabályozást kíván. Az égő a cseppfolyós propánt hőcserélő tekercsben párologtatja el; a fűtőérték kb. 46 MJ/kg.\n\n**Légköri háttér:** a nyomás a magassággal közel exponenciálisan csökken (barometrikus formula), a hőmérséklet a troposzférában átlagosan kb. 6,5 °C/km-rel. A szélirány magasság szerinti változását a súrlódási réteg (határréteg) és a nagyléptékű nyomási mező együtt alakítja.',
      terms: ['fizika-bsc/idealis-gaz', 'kemia-bsc/idealis-gaz-kem', 'fizika-bsc/boltzmann-eloszlas', 'fizika-bsc/belso-energia', 'fizika-bsc/elso-fotetel']
    },
    steps: [
      { icon: '🌬️', title: '1. Felfújás', text: 'A földön fekvő **burokba** ventilátor fúj hideg levegőt a **torkon** át.', parts: ['burok', 'torok'] },
      { icon: '🔥', title: '2. Melegítés', text: 'Az **égőfej** lángja a **propántartályokból** érkező gázzal felmelegíti a levegőt; a ballon felegyenesedik.', parts: ['egofej', 'propan'] },
      { icon: '⬆️', title: '3. Felszállás', text: 'A forró **levegő** könnyebb a kiszorított hidegnél: a felhajtóerő felemeli a **kosarat**.', parts: ['levego', 'kosar'] },
      { icon: '📟', title: '4. Figyelés', text: 'A pilóta a **műszereken** követi a magasságot, az emelkedést és a burok hőmérsékletét.', parts: ['muszerek'] },
      { icon: '🧭', title: '5. Irány választása', text: 'Melegítéssel vagy hűléssel olyan **szélrétegbe** megy, ahol a szél jó irányba fúj.', parts: ['szel', 'egofej'] },
      { icon: '⬇️', title: '6. Süllyedés', text: 'A **szelepkötél** meghúzásával az **ejtőernyő-szelep** meleg levegőt enged ki felül.', parts: ['szelep'] },
      { icon: '🧺', title: '7. Leszállás', text: 'A rugalmas **kosár** elnyeli az ütést; a **sodronyok** és a keret egyben tartják a terhet.', parts: ['kosar', 'sodronyok'] },
      { icon: '🎈', title: '8. Leeresztés', text: 'A szelepet teljesen kinyitják, a **burok** kiürül, és a csapat összecsomagolja.', parts: ['szelep', 'burok'] }
    ],
    history: [
      { year: '1783. jún. 4.', text: 'A **Montgolfier** testvérek Annonay-ban nyilvánosan felbocsátanak egy pilóta nélküli, forró levegővel töltött ballont.' },
      { year: '1783. szept. 19.', text: 'Versailles-ban, a király előtt egy **birka, egy kacsa és egy kakas** repül a ballonnal – mind épségben földet érnek.' },
      { year: '1783. nov. 21.', text: '**Pilâtre de Rozier** és d’Arlandes márki Párizs fölött kb. 25 percig repül: ez az első emberes, szabad ballonrepülés.' },
      { year: '1783. dec. 1.', text: 'Jacques **Charles** hidrogénnel töltött gázballonnal száll fel – megszületik a hőlégballon „testvére”.' },
      { year: '1785', text: 'Pilâtre de Rozier a La Manche-csatorna átrepülésére tett kísérletben, hidrogén és meleg levegő kombinálásával épített ballonjával lezuhan és meghal.' },
      { year: '1960. okt. 22.', text: 'Ed **Yost** Nebraskában repíti az első modern, propánégős, nejlonburkú hőlégballont.' },
      { year: '1999', text: 'Bertrand **Piccard** és Brian Jones a Breitling Orbiter 3 vegyes (gáz- és hőlég-) ballonnal először kerüli meg leszállás nélkül a Földet.' },
      { year: '2005', text: 'Vijaypat **Singhania** hőlégballonnal kb. 21 km magasra emelkedik – a máig emlegetett magassági rekord.' }
    ],
    quiz: [
      { q: 'Miért emelkedik a hőlégballon?', options: ['A forró levegő könnyebb a hidegnél', 'A láng sugara felfelé tolja a ballont', 'A burok tele van héliumgázzal', 'A szél mindig felfelé fújja a ballont'], answer: 0, explain: 'A forró levegő ritkább, ezért könnyebb a kiszorított hideg levegőnél; a különbség a felhajtóerő (Arkhimédész törvénye).' },
      { q: 'Mit tesz a pilóta, ha emelkedni szeretne?', options: ['Kinyitja a tetőszelepet', 'Begyújtja az égőt', 'Lehúzza a szoknyát', 'Eloltja az őrlángot'], answer: 1, explain: 'Az égővel melegíti a burokban lévő levegőt; a melegebb, ritkább levegő nagyobb felhajtóerőt ad.' },
      { q: 'Mire való az ejtőernyő-szelep?', options: ['Ezen jut be a láng a burokba', 'Ez fékezi a ballont, ha zuhanni kezd', 'Ezen engednek ki meleg levegőt', 'Ez szívja be a hideg levegőt felül'], answer: 2, explain: 'A szelepkötél meghúzásával a burok tetején meleg levegő szökik ki, így a ballon süllyed.' },
      { q: 'Hogyan választhat irányt a hőlégballon pilótája?', options: ['Kormánylapáttal', 'Légcsavarral', 'A kosár elforgatásával', 'Más magasságba megy'], answer: 3, explain: 'Kormánya nincs; a szél különböző magasságban más irányba fúj, így a pilóta a magasság változtatásával választ irányt.' },
      { q: 'Mivel működik a modern hőlégballon égője?', options: ['Propángázzal', 'Hidrogéngázzal', 'Benzinnel', 'Égő faszénnel'], answer: 0, explain: 'A kosárban lévő tartályokban cseppfolyós propán van; az égő tekercsében elpárolog, és gázként ég.' },
      { q: 'Kik voltak a Montgolfier-ballon első utasai 1783 szeptemberében Versailles-ban?', options: ['Két francia katona és egy tiszt', 'Egy birka, egy kacsa és egy kakas', 'A két Montgolfier testvér maga', 'Egy kutya, egy macska és egy majom'], answer: 1, explain: 'Az első utasok állatok voltak; épségben értek földet, ezért mertek két hónappal később embereket is felküldeni.' },
      { q: 'Miért fonott vesszőből készül a kosár?', options: ['Mert így mutat jól a fényképeken', 'Mert a fonat nem ég meg soha', 'Mert ez a legolcsóbb anyag a világon', 'Rugalmas, elnyeli az ütést'], answer: 3, explain: 'A fonat könnyű, erős és rugalmas: leszálláskor kicsit összenyomódik, elnyeli az ütést, majd visszanyeri alakját.' },
      { q: '1 m³ 20 °C-os levegő kb. 1,20 kg, 1 m³ 100 °C-os kb. 0,95 kg. Kb. mennyivel könnyebb 1000 m³ forró levegő a hidegnél?', options: ['25 kg-mal', '250 kg-mal', '2,5 kg-mal', '2500 kg-mal'], answer: 1, explain: 'A különbség köbméterenként kb. 0,25 kg; 1000 m³-re ez kb. 250 kg.' }
    ]
  });
})();
