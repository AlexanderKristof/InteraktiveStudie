/* Modell: a madár teste a repülés szemszögéből – házigalamb (Columba livia domestica) oldalnézetben, felemelt szárnnyal,
 * „röntgenképként”: a test tollazata áttetsző, mögötte a csontok, izmok, légzsákok és a táplálkozás szervei.
 * A fej balra néz. Vázlatos, a belső szervek helye megközelítő; jobbra lent egy üreges csont nagyított metszete.
 * Méretarány: a galamb kb. 32 cm hosszú, kb. 1 cm ≈ 16 képpont. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  /* felirat a háttéren: a téma színeit követi (világos és sötét módban is olvasható) */
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px"' + NS + '>' + s + '</text>';
  }
  /* toll: elkeskenyedő zászló a tolltengellyel (b = tő, t = hegy, w = szélesség) */
  function feather(b, t, w, col, edge, tipCol) {
    var dx = t[0] - b[0], dy = t[1] - b[1], L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L;
    function p(k, s) { return f(b[0] + dx * k + nx * w * s) + ' ' + f(b[1] + dy * k + ny * w * s); }
    var d = 'M' + p(0, 0.15) + ' Q' + p(0.55, 0.78) + ' ' + p(0.94, 0.22) + ' Q' + p(1.02, 0) + ' ' + p(0.94, -0.18) + ' Q' + p(0.55, -0.6) + ' ' + p(0, -0.15) + ' Z';
    var s = '<path d="' + d + '" fill="' + col + '" stroke="' + edge + '" stroke-width="1" stroke-linejoin="round"/>';
    if (tipCol) s += '<path d="M' + p(0.78, 0.5) + ' Q' + p(0.97, 0.12) + ' ' + p(1, 0) + ' Q' + p(0.97, -0.1) + ' ' + p(0.78, -0.42) + ' Z" fill="' + tipCol + '"' + NS + '/>';
    return s + '<path d="M' + p(0.02, 0) + ' L' + p(0.97, 0) + '" stroke="rgba(255,255,255,.55)" stroke-width="1"' + NS + '/>';
  }
  function bez(p0, p1, p2, t) { var u = 1 - t; return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  /* csont: sötét kontúr + csontszín + világos „üreg” közép */
  function bone(a, b, w) {
    var d = 'M' + f(a[0]) + ' ' + f(a[1]) + ' L' + f(b[0]) + ' ' + f(b[1]);
    return '<path d="' + d + '" stroke="transparent" stroke-width="' + (w + 10) + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" stroke="#8a7653" stroke-width="' + (w + 2) + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" stroke="#efe2c4" stroke-width="' + w + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" stroke="#fffaf0" stroke-width="' + f(w * 0.42) + '" stroke-linecap="round"' + NS + '/>';
  }

  var defs = '<defs>' +
    '<linearGradient id="md-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa6ba" stop-opacity=".62"/><stop offset="1" stop-color="#c3cad6" stop-opacity=".5"/></linearGradient>' +
    '<linearGradient id="md-neck" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f9a78"/><stop offset=".55" stop-color="#7d5aa6"/><stop offset="1" stop-color="#8f9bb0" stop-opacity=".6"/></linearGradient>' +
    '<radialGradient id="md-head" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#a8b2c3"/><stop offset="1" stop-color="#6f7b90"/></radialGradient>' +
    '<linearGradient id="md-covert" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfd6e0"/><stop offset="1" stop-color="#a9b3c2"/></linearGradient>' +
    '<radialGradient id="md-muscle" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#e06a63"/><stop offset="1" stop-color="#9c2f2c"/></radialGradient>' +
    '<radialGradient id="md-heart" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#f0807a"/><stop offset="1" stop-color="#8e1c24"/></radialGradient>' +
    '<radialGradient id="md-lung" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#f7c1c6"/><stop offset="1" stop-color="#d8818c"/></radialGradient>' +
    '<radialGradient id="md-sac" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#d8efff" stop-opacity=".85"/><stop offset="1" stop-color="#7fb6e0" stop-opacity=".6"/></radialGradient>' +
    '<radialGradient id="md-gizz" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#b65a4e"/><stop offset="1" stop-color="#6d2620"/></radialGradient>' +
    '<radialGradient id="md-crop" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fbe3cf"/><stop offset="1" stop-color="#e0b08c"/></radialGradient>' +
    '<pattern id="md-scale" width="14" height="10" patternUnits="userSpaceOnUse"><path d="M0 10 Q7 2 14 10" fill="none" stroke="rgba(80,90,110,.28)" stroke-width="1"/></pattern>' +
    '</defs>';

  /* ---------- Háttér: cím, lábak (behúzva), bél ---------- */
  var backdrop = defs +
    txt(14, 24, 'A madár teste – házigalamb repülés közben', 'lbl', ' font-size="16"') +
    txt(14, 42, 'oldalnézet, „röntgenkép”: a tollazat áttetsző', 'lbl-muted') +
    // nyelőcső
    '<path d="M180 262 C220 276 262 296 288 314 M312 330 C360 350 420 362 478 372" fill="none" stroke="#e7b7a0" stroke-width="5" stroke-linecap="round" opacity=".9"' + NS + '/>';

  /* ---------- 1. Evezőtollak (kéz- és karevezők) ---------- */
  var wrist = [470, 138], handEnd = [575, 86], elbow = [412, 214], shoulder = [362, 282];
  var prim = '';
  for (var i = 0; i < 10; i++) {   // 10 kézevező: belülről kifelé
    var bt = lerp(wrist, handEnd, i / 9 * 0.95);
    var tp = bez([612, 178], [690, 128], [706, 40], i / 9);
    prim += feather(bt, tp, 22 - i * 0.6, i > 6 ? '#4a515e' : '#5c6475', '#2f343d', '#2b3038');
  }
  var sec = '';
  for (var j = 0; j < 10; j++) {   // karevezők az alkar mentén
    var bs = lerp(elbow, wrist, 1 - j / 9);
    var ts = bez([604, 182], [540, 250], [448, 300], j / 9);
    sec += feather(bs, ts, 26, '#8e98a8', '#5a6372', '#6a7383');
  }
  var flight = '<g>' + sec + prim + '</g>';

  /* ---------- 2. Fattyúszárny (alula) ---------- */
  var alula = feather([466, 136], [500, 96], 12, '#555d6b', '#2f343d') + feather([468, 140], [508, 104], 11, '#5f6776', '#2f343d') + feather([470, 143], [512, 113], 10, '#6a7281', '#2f343d');

  /* ---------- 3. Kormánytollak (farok) ---------- */
  var tail = '';
  [[790, 300], [806, 322], [814, 346], [812, 370], [800, 392], [782, 410]].forEach(function (t, k) {
    tail += feather([626, 326 + k * 6], t, 30, '#7d8798', '#4a5262', '#2b3038');
  });
  tail += '<path d="M622 318 C640 316 650 340 640 366 C632 370 620 360 620 340 Z" fill="#8f9bb0" stroke="#5a6372" stroke-width="1"/>';   // farcsík a fartőmirigynél

  /* ---------- 4. Fedőtollak: testtollazat (áttetsző) + szárnyfedők + fej ---------- */
  var bodyD = 'M236 222 C270 214 304 238 332 262 C420 238 560 256 640 312 L648 348 C600 382 560 426 470 442 C384 456 312 424 286 356 C268 318 240 300 214 290 Z';
  var coverts = 'M356 272 C372 240 392 214 410 200 C430 176 452 150 470 128 C500 104 540 86 578 80 C592 96 590 110 576 120 C548 136 520 150 500 168 C470 196 452 228 440 262 C420 280 396 292 372 292 Z';
  var plumage = '<path d="' + bodyD + '" fill="url(#md-body)" stroke="#5f6a7d" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="' + bodyD + '" fill="url(#md-scale)" opacity=".7"' + NS + '/>' +
    '<path d="M236 222 C270 214 304 238 332 262 C318 300 300 330 286 356 C268 318 240 300 214 290 Z" fill="url(#md-neck)" opacity=".75" stroke="none"/>' +   // irizáló nyaktollak
    '<path d="' + coverts + '" fill="url(#md-covert)" stroke="#6f7a8c" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<path d="' + coverts + '" fill="url(#md-scale)"' + NS + '/>' +
    '<path d="M408 246 C430 220 458 196 492 172 M424 262 C446 236 472 210 506 186" fill="none" stroke="#2b3038" stroke-width="5" stroke-linecap="round"/>' +   // a két fekete szárnyszalag
    '<circle cx="212" cy="248" r="38" fill="url(#md-head)" stroke="#5f6a7d" stroke-width="1.4"/>' +
    '<circle cx="198" cy="238" r="8" fill="#f08a24" stroke="#8a4a10" stroke-width="1"/><circle cx="197" cy="237" r="3.6" fill="#111"/><circle cx="195.5" cy="235.5" r="1.2" fill="#fff"' + NS + '/>';

  /* ---------- 5. Csőr (orrviasszal) ---------- */
  var beak = '<path d="M178 246 C160 246 140 252 126 260 C140 262 160 266 178 266 Z" fill="#3a3a40" stroke="#111" stroke-width="1"/>' +
    '<path d="M178 244 C172 240 162 242 160 248 C166 252 174 252 180 250 Z" fill="#f2efe8" stroke="#bdb7aa" stroke-width="1"/>' +
    '<path d="M150 256 L176 256" stroke="#7a7a82" stroke-width="1"' + NS + '/>';

  /* ---------- 6. Szárnycsontok (üreges) + nagyított metszet ---------- */
  var cmcEnd = [546, 100];
  var wingBones = bone(shoulder, elbow, 10) + bone(elbow, wrist, 7) + bone([elbow[0] + 6, elbow[1] + 5], [wrist[0] + 6, wrist[1] + 4], 4) + bone(wrist, cmcEnd, 6) + bone(cmcEnd, handEnd, 4) +
    '<circle cx="' + elbow[0] + '" cy="' + elbow[1] + '" r="6" fill="#efe2c4" stroke="#8a7653" stroke-width="1"/><circle cx="' + wrist[0] + '" cy="' + wrist[1] + '" r="5" fill="#efe2c4" stroke="#8a7653" stroke-width="1"/>';
  // nagyított metszet: vékony csontfal belső merevítő „rácsokkal”
  var IC = [724, 470], IR = 46;
  var inset = '<path d="M386 250 C470 330 600 420 ' + (IC[0] - IR) + ' ' + IC[1] + '" fill="none" stroke="#8a7653" stroke-width="1.2" stroke-dasharray="4 3"' + NS + '/>' +
    '<circle cx="' + IC[0] + '" cy="' + IC[1] + '" r="' + (IR + 6) + '" fill="#f6efe0" stroke="#8a7653" stroke-width="1.4"/>' +
    '<circle cx="' + IC[0] + '" cy="' + IC[1] + '" r="' + IR + '" fill="#e8f3fb" stroke="#d9c39a" stroke-width="7"/>';
  [[-40, -26, 36, 22], [-34, 30, 30, -34], [-8, -48, 10, 48], [-48, 4, 46, -12], [16, -46, 40, 26], [-44, -18, -4, 46]].forEach(function (s) {
    inset += '<path d="M' + (IC[0] + s[0]) + ' ' + (IC[1] + s[1]) + ' L' + (IC[0] + s[2]) + ' ' + (IC[1] + s[3]) + '" stroke="#d9c39a" stroke-width="3" stroke-linecap="round"/>';
  });
  wingBones += inset;

  /* ---------- 7. Mellcsont a taréjjal ---------- */
  var keel = '<path d="M326 366 C380 388 440 402 504 410 C496 420 482 432 466 440 C420 456 370 452 344 418 C334 402 326 384 326 366 Z" fill="#efe2c4" fill-opacity=".9" stroke="#8a7653" stroke-width="1.4"/>' +
    '<path d="M330 372 C384 392 440 404 500 412" fill="none" stroke="#8a7653" stroke-width="2.4"' + NS + '/>' +
    '<path d="M352 420 C380 440 430 444 464 432" fill="none" stroke="#fffaf0" stroke-width="2"' + NS + '/>';

  /* ---------- 8. Villacsont és hollócsőrcsont ---------- */
  var furcula = bone([364, 284], [334, 362], 5) + bone([372, 290], [352, 372], 7) + '<circle cx="334" cy="364" r="4.5" fill="#efe2c4" stroke="#8a7653" stroke-width="1"/>';

  /* ---------- 9. Repülőizmok: nagy mellizom + kis mellizom inával ---------- */
  var muscles = '<path d="M368 286 C340 304 330 350 342 392 C352 420 390 432 440 428 C476 424 486 400 470 370 C450 334 410 300 368 286 Z" fill="url(#md-muscle)" stroke="#6d1a17" stroke-width="1.2"/>' +
    '<path d="M376 300 C420 320 450 352 462 392 M360 320 C400 340 430 374 440 412 M350 352 C380 370 402 396 410 424" fill="none" stroke="rgba(255,210,200,.45)" stroke-width="1.2"' + NS + '/>' +
    '<path d="M356 384 C366 408 392 420 424 420 C440 418 438 400 420 392 C400 382 378 374 356 384 Z" fill="#7a1f1d" stroke="#4d0f0e" stroke-width="1"/>' +
    // a kis mellizom ina: fel a vállhoz, átfordulva a felkarcsont tetejére
    '<path d="M390 398 C372 360 362 320 364 292 C366 280 374 274 380 272" fill="none" stroke="#f6f1e6" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M390 398 C372 360 362 320 364 292 C366 280 374 274 380 272" fill="none" stroke="#9a8a70" stroke-width=".8" stroke-dasharray="3 3"' + NS + '/>';

  /* ---------- 10. Légzsákok ---------- */
  var SAC = ' fill="url(#md-sac)" stroke="#4f86ab" stroke-width="1.2" stroke-opacity=".8"';
  var sacs = '<ellipse cx="312" cy="282" rx="22" ry="14"' + SAC + '/>' +           // nyaki
    '<ellipse cx="350" cy="334" rx="24" ry="18"' + SAC + '/>' +                      // kulcscsont alatti (interclavicularis)
    '<ellipse cx="490" cy="330" rx="26" ry="20"' + SAC + '/>' +                      // elülső mellkasi
    '<ellipse cx="534" cy="322" rx="24" ry="20"' + SAC + '/>' +                      // hátulsó mellkasi
    '<path d="M560 312 C600 310 630 336 628 370 C626 400 596 416 572 404 C550 392 544 330 560 312 Z"' + SAC + '/>' +   // hasi
    '<path d="M362 318 C366 300 368 290 368 284" fill="none" stroke="#4f86ab" stroke-width="2" stroke-dasharray="3 2"' + NS + '/>';   // nyúlvány a felkarcsontba

  /* ---------- 11. Tüdő ---------- */
  var lung = '<path d="M414 276 C440 262 486 262 508 276 C514 290 500 306 470 306 C440 306 416 296 414 276 Z" fill="url(#md-lung)" stroke="#a24f5a" stroke-width="1.2"/>';
  for (var li = 0; li < 7; li++) lung += '<path d="M' + (424 + li * 12) + ' 274 L' + (428 + li * 12) + ' 300" stroke="rgba(160,70,85,.45)" stroke-width="1.2"' + NS + '/>';   // paraventrobronchusok sávjai

  /* ---------- 12. Szív ---------- */
  var heart = '<path d="M378 330 C392 318 412 322 418 336 C424 352 410 372 392 378 C384 366 374 350 378 330 Z" fill="url(#md-heart)" stroke="#5a0f14" stroke-width="1.2"/>' +
    '<path d="M396 322 C398 310 404 302 414 298 M386 326 C380 312 378 302 382 292" fill="none" stroke="#b02a35" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M396 330 C402 342 402 356 394 368" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.4"' + NS + '/>';

  /* ---------- 13. Begy ---------- */
  var crop = '<ellipse cx="300" cy="322" rx="26" ry="20" fill="url(#md-crop)" stroke="#a5704c" stroke-width="1.2"/>';
  [[292, 316], [302, 326], [310, 316], [296, 330], [308, 334], [288, 324]].forEach(function (g) { crop += '<ellipse cx="' + g[0] + '" cy="' + g[1] + '" rx="3" ry="2" fill="#c8a14a" stroke="#8a6a20" stroke-width=".5"' + NS + '/>'; });

  /* ---------- 14. Zúza és mirigyes gyomor ---------- */
  var gizzard = '<path d="M472 366 C484 360 500 362 506 372 C504 382 488 386 474 382 Z" fill="#d48a7a" stroke="#7a3a30" stroke-width="1"/>' +   // mirigyes gyomor
    '<ellipse cx="524" cy="396" rx="32" ry="26" fill="url(#md-gizz)" stroke="#3d110e" stroke-width="1.4"/>' +
    '<ellipse cx="524" cy="396" rx="14" ry="10" fill="#b9c8d8" stroke="#7d93a8" stroke-width="1"/>';
  [[516, 392], [528, 398], [522, 402], [532, 392]].forEach(function (g) { gizzard += '<circle cx="' + g[0] + '" cy="' + g[1] + '" r="1.8" fill="#6b6f75"' + NS + '/>'; });

  /* ---------- Feliratok ---------- */
  var overlay = otx(IC[0], IC[1] - IR - 14, 'üreges csont belseje (nagyítva)', 'middle', 10.5) +
    otx(720, 70, 'kézevezők', 'start', 10.5) + otx(560, 236, 'karevezők', 'start', 10.5) +
    otx(150, 360, 'nagy mellizom: le', 'start', 10.5) + otx(150, 374, 'kis mellizom: fel', 'start', 10.5) +
    '<path d="M246 368 L340 372" stroke="#6b7685" stroke-width="1"' + NS + '/>' +
    otx(150, 392, 'légzsákok: kék', 'start', 10.5);

  STUDIE.addModel({
    id: 'madar',
    title: 'A madár teste: repülésre tervezve',
    icon: '🕊️',
    color: '#6f7b90',
    category: 'Biológia',
    keywords: 'madár galamb házigalamb repülés szárny toll evezőtoll kézevező karevező kormánytoll farok fedőtoll pehelytoll fattyúszárny alula csontváz üreges csont pneumatizált csont mellcsont taréj villacsont hollócsőrcsont felkarcsont nagy mellizom kis mellizom repülőizom légzsák tüdő egyirányú légzés parabronchus szív begy begytej zúza mirigyes gyomor csőr keratin Archaeopteryx dinoszaurusz evolúció',
    summary: 'A madár teste szinte minden részletében a repülést szolgálja: könnyű és merev váz, egy hatalmas mellcsont-taréjra tapadó erős repülőizmok, tollakból épített szárny és farok, légzsákokkal kiegészített, folyamatosan átszellőző tüdő – és fog helyett zúza, hogy a fej könnyű maradjon.',
    scale: 'a galamb kb. 32 cm hosszú, szárnyfesztávolsága kb. 65 cm, tömege kb. 300–550 g',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A repüléshez három dolog kell: **kis tömeg**, **nagy teljesítmény** és **jó szárny**. A madár mindhármat a testébe építette.\n\n**Könnyű, de erős váz:** sok csontja **üreges** és belül merevítőkkel bordázott, a csontok részben **összenőttek**, a nehéz fogak és állkapocs helyett könnyű **csőr** van. A **mellcsont** nagy **taréjára** tapadnak a **repülőizmok**, amelyek lefelé csapják és felemelik a szárnyat.\n\n**Tollak:** az **evezőtollak** adják a szárny felületét és a tolóerőt, a **kormánytollak** a farokban kormányoznak és fékeznek, a **fedőtollak** áramvonalassá és melegen tartják a testet.\n\n**Motor és üzemanyag:** a **tüdőt** a **légzsákok** folyamatosan, egy irányban szellőztetik át, a nagy **szív** gyorsan szállítja az oxigént. A táplálék a **begyben** gyűlik, a **zúza** pedig apró kavicsokkal őrli meg – a madárnak nincs foga.',
    parts: [
      {
        id: 'evezotollak', z: 1, name: 'Evezőtollak', svg: flight, explode: [40, -40], badge: [640, 120], en: 'flight feathers (primaries, secondaries)', latin: 'remiges (primariae, secundariae)',
        terms: ['fizika-bsc/impulzus'],
        what: 'A szárny nagy, erős tollai. A **kézevezők** (a galambnál 10 hosszú toll) a szárny külső részén, a „kézen” ülnek: lecsapáskor ezek adják a **tolóerőt**, mint egy propeller lapátjai. A **karevezők** az alkaron sorakoznak, és a szárny belső, **felhajtóerőt** adó felületét képezik. Felcsapáskor a kézevezők kicsit elfordulnak és szétnyílnak, mint a zsalu, így a levegő átáramlik köztük, és a szárny könnyebben jön fel.',
        madeOf: '**Keratin**ből (a köröm és a szaru anyagához hasonló, de madárspecifikus béta-keratin) épülnek. A középső **tolltengelyből** oldalra **tollágak**, azokról **sugarak** ágaznak, amelyek apró **horgocskákkal** akadnak egymásba – ettől lesz a zászló egybefüggő, mint egy tépőzár. Ha szétszakad, a madár a csőrével „összecipzározza”.',
        how: 'Minden toll egy bőrbe süllyedt **tollüszőből** nő, mint a haj a hajhagymából. Növekedés közben vérellátott (ilyenkor „vértoll”), kifejlődve élettelen. Évente egyszer-kétszer **vedléskor** kicserélődnek – a galamb egyszerre csak egy-két evezőtollat vált, így közben is tud repülni.',
        uni: 'A kézevezők **aszimmetrikus zászlója** (a külső, élen futó zászló keskenyebb) miatt a toll aerodinamikailag stabil: a nyomásközéppont a tengely elé esik, és a toll terhelés alatt úgy csavarodik, hogy maga is kis szárnyként működjön. A lecsapás során a szárny állásszöge a kéz felé nő (csavarodás), így a kézrész előre irányuló erőkomponenst (tolóerőt) is termel. Az aszimmetrikus evezőtoll a fosszíliákban (pl. az Archaeopteryxnél) a repülőképesség egyik jele.',
        fact: 'A galamb szárnycsapása felszálláskor jól hallható csattanással jár: a két szárny a háta fölött összeér, és a tollak „tapsolnak”.'
      },
      {
        id: 'fattyuszarny', z: 3, name: 'Fattyúszárny (alula)', svg: alula, explode: [10, -46], badge: [500, 86], en: 'alula (bastard wing)', latin: 'alula',
        what: 'A csuklónál, a szárny elülső élén ülő **kis tollcsokor**, amelyet a madár a „hüvelykujjával” mozgat. **Lassú repülésnél és leszálláskor** kissé kiemeli: ilyenkor a szárny nagy szögben áll a levegővel szemben, és a levegő könnyen leválna a felső felületéről – a madár „átesne”. A fattyúszárny mögött a levegő felgyorsul, és a szárnyhoz simulva marad.',
        madeOf: '3–4 kisebb, merev toll az első ujj csontján.',
        how: 'Ugyanúgy nő, mint a többi toll; csontja az embrióban az első ujj kezdeményéből alakul ki.',
        uni: 'Régen a repülőgépek orrsegédszárnyához (slat) hasonlították; újabb mérések szerint nagy állásszögnél inkább az elülső élen keletkező **örvényt** erősíti és a szárnyhoz köti, ami növeli a felhajtóerőt és késlelteti az átesést.',
        fact: 'A repülőgépek szárnyának elülső élén kinyíló segédszárnyak ugyanazt a feladatot látják el leszállásnál, mint a madár fattyúszárnya.'
      },
      {
        id: 'kormanytollak', z: 1, name: 'Kormánytollak (farok)', svg: tail, explode: [60, 0], badge: [752, 352], en: 'tail feathers (rectrices)', latin: 'rectrices',
        what: 'A farok legyezőszerűen szétnyitható tollai – a galambnál általában **12** van. A madár ezekkel **kormányoz**, egyensúlyoz, és leszálláskor szétterítve **fékez** és plusz felhajtóerőt kap, hogy lassan is a levegőben maradjon. Egyenes repülésnél összecsukja, hogy kisebb legyen a légellenállás.',
        madeOf: 'Keratintollak, amelyek a gerinc végén lévő összenőtt csigolyákra, a **farcsíkcsontra** (pygostylus) tapadnak. Ezt erős izmok mozgatják. A galamb farkának vége előtt széles sötét sáv fut.',
        how: 'Mint az evezőtollak: tollüszőkből nőnek, és vedléskor párosával, fokozatosan cserélődnek, hogy a farok ne veszítse el a formáját.',
        uni: 'A rövid, összenőtt farokcsigolyák (pygostylus) a hosszú, csontos hüllőfarok helyett csak a tollakat tartják: így a test **súlypontja** előre, a szárnyak alá kerül, ami a stabil repüléshez kell. A legyezőszerűen kiterített farok kis oldalviszonyú szárnyként működik, főleg lassú repülésben és fordulóban.',
        fact: 'Az ősmadár, az Archaeopteryx farka még hosszú, csontos farok volt, két oldalán tollakkal – a mai madarak rövid farcsíkcsontja később alakult ki.'
      },
      {
        id: 'fedotollak', z: 2, name: 'Fedőtollak és pehelytollak', svg: plumage, explode: [0, 0], badge: [584, 286], en: 'contour feathers and down', latin: 'pennae tectrices, plumae',
        what: 'A test és a szárny tövét borító, cserépszerűen egymásra boruló tollak. **Áramvonalassá** teszik a testet, a szárnyon kitöltik a rést az evezőtollak töve fölött, és sima, ívelt felületet adnak. Alattuk puha **pehelytollak** vannak, amelyek levegőt zárnak magukba, és **melegen tartják** a madarat – a galamb testhőmérséklete kb. 41–42 °C.',
        madeOf: 'Keratin. A galamb nyakán a tollak apró szerkezete a fényt szétszórja és visszaveri, ezért **zöldes-lilás fényben irizál** – ez szerkezeti szín, nem festék. A fedőtollak közé szórt **púdertollak** finom porrá morzsolódnak, ez teszi vízlepergetővé a tollazatot.',
        how: 'Tollüszőkből nőnek, sorokba rendezett bőrterületeken (tollmezőkön), köztük csupasz sávok vannak. A madár naponta sokat **tollászkodik**: rendbe teszi és beolajozza őket.',
        uni: 'A tollazat a testtömeg kb. 5–10%-a, de a hőszigetelés és az aerodinamika miatt nélkülözhetetlen. A toll **béta-keratin** (pontosabban szarusodó béta-fehérjék) szálas szerkezete egyesíti a kis sűrűséget és a nagy szakítószilárdságot. A nyak irizáló színe vékonyréteg-interferenciából ered (keratin- és melaninrétegek).',
        fact: 'A galamb nyakának zöldes-lilás csillogása szerkezeti szín: ha a tollat porrá őrölnénk, a por szürke lenne.'
      },
      {
        id: 'csor', z: 3, name: 'Csőr', svg: beak, explode: [-40, 0], badge: [148, 274], en: 'beak (bill) with cere', latin: 'rostrum, cera',
        what: 'A madárnak **nincs foga**: helyette könnyű, szaruborítású **csőr** van. Ez sokkal könnyebb, mint egy fogazott állkapocs, így a fej könnyű, és a súlypont a test közepén, a szárnyak alatt marad. A galamb csőrének tövén fehér, puha dudor, az **orrviasz** van, benne az orrnyílásokkal.',
        madeOf: 'Vékony, üreges **csontváz** (állkapocs- és állközti csontok), rajta folyamatosan növő, kopó **keratin** szaruhüvely.',
        how: 'A szaruhüvely egész életen át nő és kopik, mint a köröm. Kikeléskor a fióka csőrén egy apró **tojásfog** van, amellyel áttöri a tojáshéjat; ez néhány nap alatt leesik.',
        uni: 'A madarak ősi vonalaiban a fogak többször is elvesztek; a mai madarak közös őse már fogatlan volt, és a mai madarakban a fogképzésért felelős gének egy része működésképtelen. Az emésztés „őrlő” szakasza a fejből a test közepére, a zúzába került – ez is a súlypont áthelyezését szolgálja.',
        fact: 'A galamb a madarak közül azon kevesek egyike, amely a csőrét szívószálként használva, a fejét fel sem emelve tud inni.'
      },
      {
        id: 'szarnycsontok', z: 6, name: 'Üreges szárnycsontok', svg: wingBones, explode: [0, -24], badge: [412, 214], en: 'pneumatized wing bones (humerus, ulna, radius, carpometacarpus)', latin: 'humerus, ulna, radius, carpometacarpus',
        terms: ['anatomia/csont', 'mechanika/masodrendu-nyomatek', 'mechanika/hajlitonyomatek'],
        what: 'A szárny csontjai ugyanazok, mint a mi karunkéi: **felkarcsont**, az alkar két csontja (**singcsont** és **orsócsont**), és a **kéz** – de a kézcsontok nagyrészt egyetlen merev csonttá **nőttek össze**, és csak három ujj maradt. A felkarcsont **üreges**, belül **légzsáknyúlvány** tölti ki, a falát vékony csontrudak merevítik keresztbe – mint egy hídszerkezet (a nagyított metszeten látszik).',
        madeOf: 'Vékony falú, nagyon **sűrű csontszövet**; az üregeket légzsák-nyúlványok bélelik. A belső merevítő gerendák (trabekulák) a terhelés irányában rendeződnek.',
        how: 'Az embrióban porcból csontosodnak el. Az üregesedés (**pneumatizáció**) nagy része **kikelés után** történik: a légzsákok nyúlványai benőnek a csontokba, és a csontvelő helyére levegő kerül.',
        uni: 'A cső keresztmetszet hajlításra és csavarásra adott tömeg mellett sokkal merevebb, mint a tömör rúd (a **másodrendű nyomaték** a tengelytől távoli anyaggal nő). Egy 2010-es vizsgálat szerint a madarak csontjai azonban **sűrűbbek**, mint a hasonló méretű emlősökéi, és a csontváz a testtömegnek nagyjából ugyanakkora részét adja: a madárcsontváz tehát nem egyszerűen „könnyebb”, hanem azonos tömegből **merevebb és erősebb**.',
        fact: 'A felkarcsont légzsáknyúlványa összeköttetésben van a légzőrendszerrel: régi kísérletek szerint elzárt légcsövű madár a megnyitott felkarcsonton át is kapott levegőt.'
      },
      {
        id: 'mellcsont', z: 5, name: 'Mellcsont és taréj', svg: keel, explode: [0, 100], badge: [418, 446], en: 'sternum with keel (carina)', latin: 'sternum, carina sterni',
        what: 'A madár mellcsontja nagy, csónakszerű lemez, közepén egy lefelé álló **taréjjal**, mint egy hajó gerince. Erre tapadnak a **repülőizmok**: a taréj nagy felületet és erős támasztékot ad nekik. Minél jobb repülő egy madár, általában annál nagyobb a taréja. A röpképtelen strucc vagy emu mellcsontján nincs taréj.',
        madeOf: 'Csontszövet, a fiatal madárban részben porc. A bordák mozgatható ízülettel kapcsolódnak hozzá, így légzéskor a mellcsont előre-lefelé lendülhet.',
        how: 'Az embrióban két porcos lemezből olvad össze, a taréj középen nő ki. A fiókában még porcos, csak a kirepülés körül csontosodik el teljesen.',
        uni: 'A taréjos mellcsont (carina) a nagy **mellizom** eredési felülete; a mellcsont, a hollócsőrcsont és a villacsont együtt merev **vállövet** alkot, amely a lecsapás hatalmas erőit a törzsre vezeti. A mellcsont a légzésben is mozog: a légzsákok térfogatát a mellcsont és a bordák mozgása változtatja, mert a madártüdő maga szinte nem tágul.',
        fact: 'A mellcsont taréja a csirkecomb mellett a legismertebb madárcsont – a sült csirkemell „közepén” futó csontlemez éppen ez.'
      },
      {
        id: 'villacsont', z: 6, name: 'Villacsont és hollócsőrcsont', svg: furcula, explode: [-60, 20], badge: [326, 340], en: 'furcula (wishbone) and coracoid', latin: 'furcula, os coracoideum',
        what: 'A **villacsont** a két összenőtt kulcscsontból álló, V alakú, rugalmas csont a nyak tövénél. A **hollócsőrcsont** erős oszlopként támasztja a vállat a mellcsonthoz, hogy a repülőizmok húzása ne nyomja össze a mellkast. A két csont és a lapocka találkozásánál van egy nyílás (**háromcsonti nyílás**): ezen fut át a szárnyat emelő kis mellizom ina.',
        madeOf: 'Rugalmas, vékony csontszövet (villacsont) és tömör, erős oszlopcsont (hollócsőrcsont).',
        how: 'A villacsont az embrióban a két kulcscsont-kezdemény összenövésével jön létre.',
        uni: 'Röntgenfilmes vizsgálatok szerint a villacsont szárai a lecsapás során szétnyílnak, a felcsapáskor visszarugóznak: **rugóként** energiát tárol és ad vissza, és a mozgás a légzsákok szellőzését is segítheti. Villacsontja a tollas dinoszauruszok egy részének (pl. a Velociraptor rokonainak) is volt – ez is a madarak dinoszaurusz-eredetét támasztja alá.',
        fact: 'A „kívánságcsont”, amit a sült csirke maradékából ketten széthúznak, a villacsont.'
      },
      {
        id: 'repuloizmok', z: 4, name: 'Repülőizmok', svg: muscles, explode: [-20, 66], badge: [404, 372], en: 'flight muscles: pectoralis, supracoracoideus', latin: 'm. pectoralis, m. supracoracoideus',
        terms: ['anatomia/izomszovet', 'anatomia/izomosszehuzodas', 'msc-elettan/izomkontrakcio'],
        what: 'A madár „motorja”. A **nagy mellizom** a mellcsontról a felkarcsont aljára fut, és **lecsapja** a szárnyat. A **kis mellizom** is a mellcsonton ül, alatta – mégis **felemeli** a szárnyat: az ina felfut a vállig, a háromcsonti nyíláson át **átfordul, mint a kötél a csigán**, és a felkarcsont tetején tapad. Így mindkét nagy izom lent, a test közepén van, ami stabilabbá teszi a repülést. A galambnál a két oldal repülőizmai együtt a testtömeg kb. **ötödét** teszik ki.',
        madeOf: '**Vörös izomrostok**, sok mioglobinnal és mitokondriummal, sűrű hajszálérhálózattal – ezért sötétebb a galamb húsa, mint a csirkemell. A vörös rostok sokáig fáradás nélkül dolgoznak.',
        how: 'A kikelés után a fióka repülőizmai rohamosan nőnek; a kirepülés idejére érik el a működőképes méretet. A fiatal galamb szárnytornával (helyben csapkodással) erősíti őket.',
        uni: 'Galambban egy oldali nagy mellizom a testtömeg kb. 9%-a, a kis mellizom ennek kb. ötöde. A nagy mellizom a lecsapás közben aktívan rövidül és nagy **mechanikai munkát** végez; a kis mellizom főleg lassú repülésben és lebegésben fontos, gyors repülésben a felcsapást részben az aerodinamikai erők is segítik. A nagy aerob teljesítményt a magas mitokondrium-sűrűség és a zsírsav-oxidáció biztosítja.',
        fact: 'A kolibriknél a felcsapás is ad felhajtóerőt, ezért náluk a kis mellizom aránya sokkal nagyobb, mint a galambnál.'
      },
      {
        id: 'legzsakok', z: 3, name: 'Légzsákok', svg: sacs, explode: [0, 0], badge: [592, 366], en: 'air sacs', latin: 'sacci pneumatici',
        terms: ['anatomia/legzesmechanika', 'anatomia/gazcsere'],
        what: 'Vékony falú, **levegővel telt zsákok** a testüregben – a legtöbb madárnak 9 van –, és nyúlványaik a csontokba is benyúlnak. Nem végeznek gázcserét, hanem **fújtatóként** működnek: belégzéskor megtelnek, kilégzéskor kiürülnek, és közben a levegőt **mindig egy irányban** préselik át a tüdőn. Így a tüdőn belégzéskor és kilégzéskor is friss levegő áramlik át.',
        madeOf: 'Néhány sejtréteg vastag, áttetsző hártya, kevés érrel.',
        how: 'Az embrióban a tüdő kezdeményéből bimbóznak ki; a csontokba nyúló ágaik kikelés után nőnek bele a csontokba.',
        uni: 'A levegő egy adag útja **két légzési cikluson** át tart: 1. belégzés: a hátsó légzsákokba; 1. kilégzés: onnan a tüdő parabronchusaiba; 2. belégzés: a tüdőből az elülső légzsákokba; 2. kilégzés: ki. Az egyirányú áramlás a tüdőben **szelep nélkül**, a hörgők elágazásainak aerodinamikai kialakítása miatt jön létre. A légzsákok a test hűtésében is részt vesznek (párolgás), és csökkentik a test átlagsűrűségét.',
        fact: 'Az egyirányú tüdőáramlást ma már krokodiloknál és egyes gyíkoknál is kimutatták – valószínűleg nem a repüléssel együtt alakult ki, csak a madarak a légzsákokkal tökéletesítették.'
      },
      {
        id: 'tudo', z: 4, name: 'Tüdő', svg: lung, explode: [0, -40], badge: [462, 286], en: 'lung (parabronchial)', latin: 'pulmo',
        terms: ['anatomia/gazcsere', 'msc-elettan/alveolaris-gazcsere', 'msc-elettan/o2-disszociacio'],
        what: 'A madár tüdeje **kicsi, merev**, a háti bordák közé simul, és szinte **nem tágul** – a levegőt a légzsákok mozgatják át rajta. Belsejében nincsenek léghólyagocskák (mint nálunk), hanem ezernyi apró, mindkét végén nyitott **csövecske** (parabronchus), amelyeken a levegő átfolyik. A csövek falában a vér és a levegő egészen közel kerül egymáshoz.',
        madeOf: 'Szivacsos szövet: parabronchusok, körülöttük **légkapillárisok** és vérkapillárisok sűrű hálózata, rendkívül vékony vér–levegő határhártyával.',
        how: 'Az embrióban a bélcső kitüremkedéséből fejlődik; a parabronchusok hálózata a kikelés előtti napokban nyílik meg, amikor a fióka átfúrja a tojás légkamráját, és először lélegzik levegőt.',
        uni: 'A parabronchusokban a vér a levegő áramlási irányára nagyjából merőlegesen halad (**keresztáramú** gázcsere), ezért a kilépő vér oxigénszintje meghaladhatja a kilélegzett levegőét – ez a mi alveoláris, „kevert” rendszerünkben nem lehetséges. A vér–levegő határ vastagsága a madarakban jóval kisebb, mint az emlősökben, ami nagy magasságban is hatékony oxigénfelvételt tesz lehetővé.',
        fact: 'Egyes vonuló madarak, például a lúdfélék, a Himalája fölött is átrepülnek – ilyen ritka levegőben egy ember alig tudna járni.'
      },
      {
        id: 'sziv', z: 5, name: 'Szív', svg: heart, explode: [-34, -4], badge: [400, 350], en: 'heart', latin: 'cor',
        terms: ['anatomia/sziv-ciklus', 'anatomia/percterfogat'],
        link: 'sziv',
        what: 'Négyüregű, mint a miénk: a test és a tüdő vérkeringése teljesen elválik, így a szervekhez csak oxigéndús vér jut. A madarak szíve a testükhöz képest **nagy**, és nagyon gyorsan tud verni: repülés közben a pihenő érték többszörösére gyorsul.',
        madeOf: 'Szívizom, vastag falú bal kamrával; a nagy vérnyomás miatt erős erek. A madarak vérében magvas vörösvértestek keringenek.',
        how: 'Az embrióban a 2. nap körül kezd verni – a tojásba világítva (lámpázáskor) már az első napokban látszik a kis dobogó pont és a vérerek.',
        uni: 'A nagy **perctérfogatot** a nagy pulzustérfogat és szívfrekvencia együtt adja. A madarakban a jobb pitvar-kamrai billentyű izmos lemez, és a jobb oldali aortaív maradt meg (az emlősökben a bal). A magasabb vérnyomás összefügg a nagy anyagcserével és a gyors oxigénszállítás igényével.',
        fact: 'A kolibrik szíve repülés közben percenként több mint ezret is ver.'
      },
      {
        id: 'begy', z: 4, name: 'Begy', svg: crop, explode: [-44, 22], badge: [292, 300], en: 'crop', latin: 'ingluvies',
        terms: ['anatomia/emesztes'],
        what: 'A nyelőcső kitágult zsákja a nyak tövénél. A galamb gyorsan sok magot csíphet fel, és azokat a **begyben tárolja**, majd biztonságos helyen lassan, adagonként emészti meg. A begyben a magvak meg is puhulnak. A galamboknál a begy falából fióka-etetéskor **begytej** válik le: ezzel **mindkét szülő** eteti a fiókákat az első napokban.',
        madeOf: 'Vékony, tágulékony falú izmos nyálkahártya-zsák. Költéskor a hám megvastagszik, és fehérjében és zsírban gazdag, túrószerű sejteket termel.',
        how: 'A nyelőcső kitüremkedéséből fejlődik. A begytej termelését a **prolaktin** hormon indítja be – ugyanaz, amelyik az emlősökben a tejelválasztást.',
        uni: 'A begytej nem mirigyváladék, hanem a lelökődő, zsírral telt **hámsejtekből** áll; fehérje- és zsírtartalma magas, szénhidrát alig van benne. Begytejszerű táplálékot a galambokon kívül a flamingók (mindkét szülő) és a császárpingvin hímje is termel, de a nyelőcső más szakaszában. A tárolás és a fokozatos emésztés lehetővé teszi, hogy a madár keveset tartózkodjon a ragadozóknak kitett táplálkozóhelyen.',
        fact: 'A galambfiókák az első napokban kizárólag begytejet kapnak, és néhány nap alatt a tömegük többszörösére nőnek.'
      },
      {
        id: 'zuza', z: 4, name: 'Zúza és mirigyes gyomor', svg: gizzard, explode: [44, 56], badge: [530, 420], en: 'gizzard (muscular stomach) and proventriculus', latin: 'ventriculus (pars muscularis), proventriculus',
        what: 'A madár gyomra két részből áll. Az elülső **mirigyes gyomor** emésztőnedvet (savat és enzimet) termel. Mögötte a **zúza** vastag falú, erős izomzsák, kemény belső bevonattal: a madár által lenyelt **apró kavicsokkal** együtt **megőrli a magvakat** – ez helyettesíti a fogakat. Mivel nehéz szerv, a test közepén, a súlypont közelében van.',
        madeOf: 'Két pár erős, vörös izom, belül szaruszerű, kemény **koilin** réteg, amely folyamatosan kopik és újraképződik. Benne a lenyelt **kavicsok** (gasztrolitok).',
        how: 'Az embrióban a bélcső gyomorszakaszából alakul ki. A galamb a kavicsot tudatosan csipegeti fel, és a kopott kavicsokat időnként újakra cseréli.',
        uni: 'A zúza ritmikus összehúzódásai néhány másodpercenként őrlik a tartalmat; az őrlés és a mirigyes gyomor savas emésztése között a táplálék oda-vissza is mozoghat. Gasztrolitokat a dinoszauruszok egy részénél is találtak a gyomortájékon – a fogatlan emésztés tehát a madarak ősei között is előfordult.',
        fact: 'Lazzaro Spallanzani a 18. században kimutatta, hogy a pulyka zúzája még a lenyelt üveggolyókat és fémcsövecskéket is összeroppantja.'
      }
    ],
    uni: {
      text: 'A madárrepülés energetikája: a szükséges teljesítmény a sebesség függvényében **U alakú** görbe – lassan az indukált (felhajtóerő-termelési) teljesítmény, gyorsan a profil- és parazitaellenállás dominál; a legkisebb teljesítményű sebességnél (`V_mp`) a legkisebb az óránkénti, a legnagyobb hatótávú sebességnél (`V_mr`) az egységnyi útra jutó energiafelhasználás.\n\nA **csapásciklus**: lecsapáskor a nagy mellizom (m. pectoralis) aktív rövidülésben dolgozik; felcsapáskor a kis mellizom (m. supracoracoideus) ina a **háromcsonti nyíláson** (foramen triosseum) átfordulva emeli és pronálja a felkarcsontot. A galambban az egyik oldali m. pectoralis a testtömeg kb. 9%-a, a m. supracoracoideus kb. 2%-a.\n\nA **légzés** keresztáramú, egyirányú parabronchusos gázcserével történik, amelyet a légzsákok mint fújtatók tartanak fenn; a teljes rendszer a vérbe jutó oxigén szempontjából hatékonyabb az emlősök alveoláris tüdejénél.\n\nA váz könnyítése és merevítése: csontok összenövése (synsacrum, carpometacarpus, pygostylus, csőr), pneumatizált csontok, sűrű csontanyag; a tömeg a súlypont közelébe (mellizom, zúza) koncentrálódik. Evolúciós háttér: a madarak a **theropoda dinoszauruszok** egy ágából erednek; a tollak, a villacsont és a légzsákrendszer egyes elemei már a nem repülő ősöknél megjelentek.',
      terms: ['anatomia/izomosszehuzodas', 'anatomia/legzesmechanika', 'msc-elettan/alveolaris-gazcsere', 'anatomia/csont', 'mechanika/masodrendu-nyomatek', 'fizika-bsc/impulzus']
    },
    steps: [
      { icon: '🥚', title: '1. A tojás', when: '0. nap', text: 'A galamb általában **két tojást** rak. A szülők felváltva kotlanak, a tojó többet. A kotlás kb. **17–19 napig** tart.', parts: ['fedotollak'] },
      { icon: '❤️', title: '2. Dobogó szív', when: '2. nap körül', text: 'Az embrióban megkezdi működését a **szív**, és kialakulnak a szikzacskót behálózó erek.', parts: ['sziv'] },
      { icon: '🦴', title: '3. Csontok és izmok', when: 'kb. 4–10. nap', text: 'A végtagbimbókból **szárny** és láb lesz, a porcos vázban megkezdődik a csontosodás; kialakul a **mellcsont** és a **villacsont**.', parts: ['szarnycsontok', 'mellcsont', 'villacsont'] },
      { icon: '🪶', title: '4. Tollkezdemények', text: 'A bőrben sorokba rendeződve megjelennek a **tollüszők**, amelyekből a pehely, majd a valódi tollak nőnek.', parts: ['fedotollak', 'evezotollak', 'kormanytollak'] },
      { icon: '🐣', title: '5. Kikelés', when: 'kb. 18. nap', text: 'A fióka a **tojásfogával** átfúrja a légkamrát, megtelik a **tüdeje** levegővel, majd feltöri a héjat. Csupasz és vak, teljesen a szüleire szorul.', parts: ['csor', 'tudo', 'legzsakok'] },
      { icon: '🍼', title: '6. Begytej', when: 'az első napok', text: 'Mindkét szülő **begytejjel** eteti, később egyre több puhított magot ad. A fióka **zúzája** fokozatosan megerősödik.', parts: ['begy', 'zuza'] },
      { icon: '💪', title: '7. Tollasodás és izmosodás', when: 'kb. 1–4. hét', text: 'Kinőnek az **evező-** és **kormánytollak**, rohamosan nőnek a **repülőizmok**, a légzsákok nyúlványai benőnek a csontokba.', parts: ['evezotollak', 'kormanytollak', 'repuloizmok', 'szarnycsontok', 'legzsakok'] },
      { icon: '🕊️', title: '8. Kirepülés', when: 'kb. 25–30. nap', text: 'A fiatal galamb elhagyja a fészket. Az első napokban még ügyetlenül száll le – a **fattyúszárny** és a **farok** használatát gyakorlással tanulja meg.', parts: ['fattyuszarny', 'kormanytollak'] }
    ],
    history: [
      { year: 'több mint 5000 éve', text: 'A Közel-Keleten háziasítják a sziklagalambot; a házigalamb utódai ma a városi galambok.' },
      { year: 'Kr. e. 4. század', text: '**Arisztotelész** állattani műveiben leírja a madarak testét, a begyet és a zúzát, és a madarakat a többi állattól elkülönítve tárgyalja.' },
      { year: 'kb. 1505', text: '**Leonardo da Vinci** a madarak repüléséről írt kódexében a szárnymozgást és a légáramlást elemzi, hogy repülőgépet tervezzen.' },
      { year: '1861', text: 'Bajorországban (Solnhofen) előkerül az **Archaeopteryx** csontváza: fogas állkapocs, hosszú csontos farok – és tollas szárny. Kb. 150 millió éves.' },
      { year: '1868', text: '**Thomas Henry Huxley** a madarak és a kis ragadozó dinoszauruszok csontvázának hasonlóságára hívja fel a figyelmet.' },
      { year: '1889', text: '**Otto Lilienthal** kiadja „A madárrepülés mint a repülés művészetének alapja” című könyvét; vitorlázórepülőit a gólya szárnya ihlette.' },
      { year: '1893', text: '**Herman Ottó** megalapítja a Magyar Ornithológiai Központot, a magyar madártani kutatás és madárvédelem bölcsőjét.' },
      { year: '1996', text: 'Kínában leírják a tollas **Sinosauropteryx**ot: az első nem madár dinoszauruszt, amelynek tollszerű bőrfüggelékei voltak.' },
      { year: '2010', text: 'Egy amerikai vizsgálat kimutatja, hogy a madarak csontjai sűrűbbek, és a csontvázuk nem könnyebb arányaiban, mint a hasonló méretű emlősöké – „csak” okosabban épített.' }
    ],
    quiz: [
      { q: 'Melyik izom csapja le a galamb szárnyát?', options: ['A kis mellizom', 'A nagy mellizom', 'A hát és a farok izmai', 'A nyakizmok'], answer: 1, explain: 'A nagy mellizom a mellcsont taréjáról a felkarcsont aljára fut, és lefelé húzza a szárnyat; a kis mellizom felemeli.' },
      { q: 'Hogyan tudja a mellcsonton, a test hasi oldalán ülő kis mellizom FELEMELNI a szárnyat?', options: ['Rugalmas szalagot feszít meg, ami a lecsapás után rugóként azonnal visszadobja a szárnyat', 'Az ina a vállnál egy csontos nyíláson átfordul, és felülről húzza a felkarcsontot', 'A légzsákok felfújásával emeli meg belülről a szárnyat, mint egy felfújt léggömb', 'Sehogy: a szárnyat csak a menetszél emeli fel, a kis mellizom a fejet mozgatja'], answer: 1, explain: 'Az ín a háromcsonti nyíláson (villacsont, hollócsőrcsont és lapocka között) átfordulva csigaként működik, és a felkarcsont tetején tapad.' },
      { q: 'Mire való a madár mellcsontjának taréja?', options: ['Ide tapadnak az erős repülőizmok', 'Ez tárolja a tartalék zsírt', 'Ebben termelődik a fiókáknak a begytej', 'Ez védi a zúzát az ütésektől'], answer: 0, explain: 'A taréj nagy felületet és erős támasztékot ad a nagy és a kis mellizomnak; a röpképtelen futómadaraknál hiányzik.' },
      { q: 'Mi a légzsákok fő feladata a madár légzésében?', options: ['Ezekben történik a gázcsere, ezek a madár valódi tüdői', 'Felhajtóerőt adnak, mint egy léggömb, hogy a madár lebegjen', 'Fújtatóként egy irányban áramoltatják a levegőt a tüdőn át', 'Vizet tárolnak, hogy a madár hosszú utakon se szomjazzon'], answer: 2, explain: 'A légzsákok nem végeznek gázcserét: be- és kilégzéskor is ugyanabban az irányban préselik át a levegőt a merev, csövecskés tüdőn.' },
      { q: 'Miért nyel apró kavicsokat a galamb?', options: ['Hogy nehezebb legyen, és szélben stabilabban repüljön', 'Mert nincs foga: a zúzában a kavics őrli meg a magvakat', 'Mert a kavicsból nyeri a tojáshéjhoz kellő összes meszet', 'Hogy a begyében a kavics a magvakat melegen tartsa'], answer: 1, explain: 'A zúza erős izomfala a kavicsokkal együtt dörzsöli szét a kemény magvakat – a fogak helyett.' },
      { q: 'A galamboknál ki eteti begytejjel a fiókákat?', options: ['Csak a tojó', 'Csak a hím', 'Mindkét szülő', 'Egyik sem, a fiókák a tojásban kapják meg'], answer: 2, explain: 'A begytejet a prolaktin hormon hatására mindkét szülő begyének fala termeli, és mindketten etetik vele a fiókákat.' },
      { q: 'Egy 2010-es vizsgálat egyforma testtömegű kis énekesmadarak és rágcsálók csontvázát hasonlította össze. Mit talált?', options: ['A madár csontváza feleannyit nyom', 'A madár csontváza tizedannyit nyom', 'A két csontváz nagyjából ugyanannyit nyom', 'A madár csontváza nagyjából kétszer annyit nyom'], answer: 2, explain: 'A madárcsontok üregesek, de az anyaguk sűrűbb, így a csontváz tömegaránya hasonló; a madárváz azonos tömegből merevebb és erősebb.' },
      { q: 'Mikor emeli ki a galamb a fattyúszárnyat (alulát)?', options: ['Gyors, egyenes vonalú utazórepülésben', 'Lassú repülésnél, leszálláskor', 'Amikor a földön alszik', 'Amikor tollászkodik'], answer: 1, explain: 'Nagy állásszögnél, lassan repülve a levegő leválna a szárny felső felületéről; a fattyúszárny ezt késlelteti.' }
    ]
  });
})();
