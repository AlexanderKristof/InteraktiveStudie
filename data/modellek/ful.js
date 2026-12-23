/* Modell: az emberi fül – a jobb fül vázlatos homlokmetszete elölről nézve (a fej külső oldala balra, az agy felé jobbra).
 * A fülkagyló oldalnézetben, a hallójárat, a középfül és a belső fül metszetben; a középfül és a belső fül
 * a jobb láthatóság kedvéért kb. 1,5–2-szeresre nagyítva (1 cm ≈ 90–150 képpont). */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) {
    extra = (extra || '').replace(/font-size="([\d.]+)"/, 'style="font-size:$1px"');
    return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + extra + NS + '>' + s + '</text>';
  }
  /* Csőszerű „szalag”: sötét kontúr + világos belső (+ opcionális folyadékcsík középen) + láthatatlan, széles fogó sáv. */
  function band(d, w, col, dark, inner, innerW) {
    return '<path d="' + d + '" fill="none" stroke="transparent" stroke-width="' + (w + 8) + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + dark + '" stroke-width="' + (w + 2.4) + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>' +
      (inner ? '<path d="' + d + '" fill="none" stroke="' + inner + '" stroke-width="' + innerW + '" stroke-linecap="round"' + NS + '/>' : '');
  }
  var BONE = '#8a7653';

  var defs = '<defs>' +
    '<pattern id="fu-bone" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#ecdcbc"/><circle cx="3" cy="4" r="1.3" fill="#d9c39a"/><circle cx="10" cy="10" r="1.6" fill="#dcc7a0"/><circle cx="11" cy="3" r=".8" fill="#d2ba8d"/></pattern>' +
    '<linearGradient id="fu-skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6cfb5"/><stop offset=".6" stop-color="#eeb596"/><stop offset="1" stop-color="#dd9a7b"/></linearGradient>' +
    '<radialGradient id="fu-concha" cx="65%" cy="55%" r="70%"><stop offset="0" stop-color="#b86d55"/><stop offset="1" stop-color="#e3a587"/></radialGradient>' +
    '<linearGradient id="fu-canal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d98f7c"/><stop offset=".5" stop-color="#f7d9cc"/><stop offset="1" stop-color="#d98f7c"/></linearGradient>' +
    '<radialGradient id="fu-oss" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#efe0c2"/><stop offset="1" stop-color="#cdb48a"/></radialGradient>' +
    '<radialGradient id="fu-air" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#eef7fc"/><stop offset="1" stop-color="#bcdcee"/></radialGradient>' +
    '<radialGradient id="fu-coch" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fde9da"/><stop offset=".6" stop-color="#f1c4a6"/><stop offset="1" stop-color="#d99a78"/></radialGradient>' +
    '<linearGradient id="fu-nerve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7a1"/><stop offset=".5" stop-color="#f1cd5a"/><stop offset="1" stop-color="#d2a832"/></linearGradient>' +
    '<linearGradient id="fu-tube" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2b8b0"/><stop offset="1" stop-color="#d9877e"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér: cím, régiók, lágy részek, folyamatlánc ---------- */
  function bracket(x1, x2, label) {
    return '<path d="M' + x1 + ' 86 L' + x1 + ' 78 L' + x2 + ' 78 L' + x2 + ' 86" fill="none" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
      txt((x1 + x2) / 2, 72, label, 'lbl', ' font-size="12.5" text-anchor="middle"');
  }
  var backdrop = defs +
    txt(14, 22, 'Az emberi fül – homlokmetszet', 'lbl', ' font-size="16"') +
    txt(14, 40, 'jobb fül elölről · a középfül és a belső fül nagyítva', 'lbl-muted') +
    bracket(24, 398, 'külső fül') + bracket(404, 528, 'középfül') + bracket(534, 806, 'belső fül') +
    // lágy részek (bőr, porc) a hallójárat külső szakasza körül
    '<path d="M160 96 C200 92 250 96 292 104 C284 200 282 360 300 520 C250 528 200 528 160 522 Z" fill="#f4cdb9" stroke="#d9a28a" stroke-width="1"' + NS + '/>' +
    '<path d="M178 230 C220 222 262 224 290 230 M178 318 C220 322 262 322 292 318" fill="none" stroke="#c9d9e6" stroke-width="7" stroke-linecap="round" opacity=".9"' + NS + '/>' +
    // a jelátalakítás lánca
    txt(14, 556, 'levegő rezgése → dobhártya → hallócsontok → folyadék a csigában → szőrsejtek → idegjel', 'lbl-muted', ' font-size="11.5"');

  /* ---------- 1. Halántékcsont (sziklacsont) ---------- */
  var bone = '<path d="M288 104 C360 96 440 92 820 92 L820 538 L430 538 C366 520 310 470 296 380 C290 320 286 200 288 104 Z" fill="url(#fu-bone)" stroke="' + BONE + '" stroke-width="1.4"/>' +
    // csecsnyúlvány légsejtjei a bal alsó részen
    '<path d="M318 410 C330 392 352 392 360 406 C368 420 356 436 340 434 C324 432 312 424 318 410 Z M352 448 C362 436 380 438 384 450 C388 464 374 472 362 468 C350 464 346 456 352 448 Z M322 450 C330 444 340 448 340 458 C340 468 328 470 322 464 C318 460 318 454 322 450 Z" fill="#f7efe0" stroke="#bfa57a" stroke-width="1"/>' +
    '<path d="M300 120 C380 112 460 110 560 112" fill="none" stroke="rgba(138,118,83,.35)" stroke-width="1.2"' + NS + '/>';

  /* ---------- 2. Fülkagyló ---------- */
  var pinna = '<path d="M172 112 C150 84 100 74 64 94 C34 112 24 160 28 206 C32 252 50 288 68 320 C84 348 82 382 88 412 C94 444 118 462 142 456 C162 450 170 430 170 406 L172 330 Z" fill="url(#fu-skin)" stroke="#b97b60" stroke-width="1.4"/>' +
    '<path d="M162 106 C140 90 100 86 72 102 C46 118 38 160 41 202 C44 244 60 280 78 312" fill="none" stroke="#f9dcc8" stroke-width="9" stroke-linecap="round"' + NS + '/>' +   // a fülkarima (helix) világos pereme
    '<path d="M150 122 C124 112 96 120 80 140 C66 160 64 196 70 226" fill="none" stroke="rgba(150,80,60,.45)" stroke-width="2.2"' + NS + '/>' +
    '<path d="M154 150 C120 148 98 180 98 220 C98 254 114 280 130 300" fill="none" stroke="#f7d2bc" stroke-width="9" stroke-linecap="round"/>' +                      // ellenkarima (antihelix)
    '<path d="M112 168 C112 150 120 136 132 126" fill="none" stroke="#f7d2bc" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M150 158 C126 160 112 186 112 220 C112 248 122 268 136 286" fill="none" stroke="rgba(150,80,60,.35)" stroke-width="1.6"' + NS + '/>' +
    '<path d="M170 212 C138 210 124 236 128 262 C132 290 150 306 172 300 Z" fill="url(#fu-concha)" stroke="#a7604a" stroke-width="1.1"/>' +                                       // fülkagyló-üreg (concha)
    '<path d="M170 300 C184 300 188 316 176 326 C168 330 164 320 166 312 Z" fill="#eeb596" stroke="#b97b60" stroke-width="1.1"/>' +                                       // tragus
    '<path d="M98 410 C102 432 118 446 136 444" fill="none" stroke="rgba(150,80,60,.35)" stroke-width="1.6"' + NS + '/>';                                                    // fülcimpa

  /* ---------- 3. Külső hallójárat (szőrszálakkal, fülzsírral) ---------- */
  var canalD = 'M168 246 C220 236 290 238 340 244 C368 248 386 236 398 234 L402 338 C386 332 362 316 336 314 C286 308 226 306 168 302 Z';
  var canal = '<path d="' + canalD + '" fill="url(#fu-canal)" stroke="#b9705f" stroke-width="1.6"/>' +
    '<path d="M176 260 C230 252 300 254 352 262 C370 266 386 258 396 256" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="3"' + NS + '/>';
  for (var hx = 178; hx < 282; hx += 9) {
    canal += '<path d="M' + hx + ' ' + (243 - (hx - 168) * 0.05).toFixed(1) + ' l5 9 M' + (hx + 4) + ' ' + (304 + (hx - 168) * 0.02).toFixed(1) + ' l5 -9" stroke="#8a5a44" stroke-width="1"' + NS + '/>';
  }
  [[214, 254], [246, 296], [262, 258], [230, 288]].forEach(function (c) { canal += '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="4" ry="2.6" fill="#d9a441" stroke="#9a6d1e" stroke-width=".7"' + NS + '/>'; });

  /* ---------- 4. Dobhártya ---------- */
  var drumD = 'M397 232 Q424 286 400 340';
  var drum = '<path d="' + drumD + '" fill="none" stroke="transparent" stroke-width="18"/>' +
    '<path d="M394 232 Q418 286 397 340 Q428 286 401 232 Z" fill="#d9d2e8" stroke="#8a7ca8" stroke-width="1.2"/>' +
    '<path d="' + drumD + '" fill="none" stroke="#9c8fbf" stroke-width="5" stroke-linecap="round" opacity=".85"/>' +
    '<path d="M398 240 Q416 280 404 300" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.6"' + NS + '/>';

  /* ---------- 5. Középfül (dobüreg) – levegővel telt üreg, ovális és kerek ablakkal ---------- */
  var mid = '<path d="M408 236 C406 208 412 176 430 160 C452 144 498 144 518 160 C532 172 534 196 532 222 L534 300 C536 332 520 352 498 360 L478 364 C456 368 432 360 418 344 C410 330 406 300 408 236 Z" fill="url(#fu-air)" stroke="#6f97b3" stroke-width="1.4"/>' +
    '<path d="M532 312 C540 318 540 330 532 336" fill="none" stroke="#5f7f99" stroke-width="3"/>' +                                    // kerek ablak membránja
    '<path d="M418 340 C430 352 450 358 470 358" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2"' + NS + '/>';

  /* ---------- 6–8. Hallócsontocskák ---------- */
  var OSS = ' fill="url(#fu-oss)" stroke="#6b5634" stroke-width="1.4" stroke-linejoin="round"';
  var HALO = ' fill="none" stroke="transparent" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"';
  var malleus = '<path d="M444 180 L426 230 L412 290"' + HALO + '/>' +
    '<path d="M430 186 C432 172 448 166 458 174 C468 182 464 200 452 204 C446 214 438 224 432 232 L426 244 C424 260 420 276 418 292 C416 297 410 297 410 291 C411 274 414 256 418 240 L414 236 C412 232 416 228 420 230 L428 216 C432 208 434 202 432 196 C430 192 429 189 430 186 Z"' + OSS + '/>' +
    '<path d="M438 180 C444 176 452 178 454 184" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1.6"' + NS + '/>';
  var incus = '<path d="M470 196 L500 186 M474 206 L484 262"' + HALO + '/>' +
    '<path d="M458 178 C464 170 478 170 486 178 L506 184 C510 186 508 192 504 192 L488 196 C488 206 486 216 486 228 L486 258 C490 260 494 262 494 266 C494 272 486 274 482 270 C480 266 480 262 482 258 L478 230 C476 218 472 210 466 206 C460 202 456 196 458 188 Z"' + OSS + '/>' +
    '<path d="M462 182 C468 176 478 176 482 182" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1.6"' + NS + '/>';
  var stapes = '<path d="M494 268 L532 268"' + HALO + '/>' +
    '<path d="M492 263 C496 260 502 262 503 266 C504 270 500 274 495 273 C491 272 490 266 492 263 Z"' + OSS + '/>' +
    '<path d="M503 266 C512 258 522 252 530 252 L530 256 C522 257 514 262 506 268 Z M503 269 C512 278 522 283 530 284 L530 280 C522 279 514 274 506 268 Z"' + OSS + '/>' +
    '<rect x="529" y="249" width="7" height="38" rx="2.5"' + OSS + '/>' +
    '<path d="M530 252 C522 256 512 262 505 268 C512 274 522 280 530 282 Z" fill="rgba(255,255,255,.25)"' + NS + '/>';

  /* ---------- 9. Fülkürt (Eustach-kürt) ---------- */
  var tubeD = 'M478 360 C500 392 526 420 566 446 C620 480 680 510 760 534';
  var tube = '<path d="' + tubeD + '" fill="none" stroke="transparent" stroke-width="30"/>' +
    '<path d="' + tubeD + '" fill="none" stroke="#a8574f" stroke-width="22" stroke-linecap="round"/>' +
    '<path d="' + tubeD + '" fill="none" stroke="url(#fu-tube)" stroke-width="18" stroke-linecap="round"/>' +
    '<path d="' + tubeD + '" fill="none" stroke="#7d3a34" stroke-width="3" stroke-dasharray="0" opacity=".55"' + NS + '/>' +
    '<path d="M600 468 C640 490 690 510 744 526" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="3"' + NS + '/>';

  /* ---------- 10. Előcsarnok (tömlőcske és zsákocska) ---------- */
  var vest = '<path d="M536 236 C548 222 590 220 604 236 C616 250 614 286 600 298 C586 310 552 312 540 300 C534 288 532 252 536 236 Z" fill="url(#fu-coch)" stroke="#b07856" stroke-width="1.4"/>' +
    '<ellipse cx="574" cy="252" rx="20" ry="11" fill="#9cc7e2" stroke="#4f86ab" stroke-width="1.1"/>' +          // tömlőcske (utriculus)
    '<ellipse cx="562" cy="285" rx="12" ry="9" fill="#9cc7e2" stroke="#4f86ab" stroke-width="1.1"/>' +           // zsákocska (sacculus)
    '<path d="M560 252 l3 -5 M568 252 l2 -6 M576 252 l2 -6 M584 252 l3 -5 M555 285 l2 -5 M562 285 l1 -6 M569 285 l2 -5" stroke="#2f5f80" stroke-width="1"' + NS + '/>';

  /* ---------- 11. Félkörös ívjáratok (három, egymásra merőleges) ---------- */
  var CB = '#efd2b6', CD = '#b07856', EN = '#7fb6d8';
  var canals = band('M548 234 C540 204 550 150 590 140 C628 130 646 170 640 200 C636 222 616 232 604 236', 13, CB, CD, EN, 4) +          // elülső (felső) ívjárat
    band('M604 244 C632 220 676 208 690 236 C704 266 686 302 652 304 C632 306 616 296 606 286', 13, CB, CD, EN, 4) +                       // hátsó ívjárat
    band('M604 262 C626 252 672 250 690 260 C704 270 690 282 662 284 C640 286 620 280 608 274', 11, CB, CD, EN, 3.4) +                    // oldalsó (vízszintes) ívjárat
    '<circle cx="552" cy="226" r="9" fill="' + CB + '" stroke="' + CD + '" stroke-width="1.2"/><circle cx="612" cy="246" r="8.5" fill="' + CB + '" stroke="' + CD + '" stroke-width="1.2"/><circle cx="612" cy="290" r="8" fill="' + CB + '" stroke="' + CD + '" stroke-width="1.2"/>' +   // ampullák
    '<circle cx="552" cy="226" r="4" fill="' + EN + '"' + NS + '/><circle cx="612" cy="246" r="3.6" fill="' + EN + '"' + NS + '/><circle cx="612" cy="290" r="3.4" fill="' + EN + '"' + NS + '/>';

  /* ---------- 12. Csiga (2,5 kanyarulat) ---------- */
  var C = [614, 364], R0 = 62, R1 = 13, TURNS = 2.5, th0 = Math.PI * 1.08;
  var kk = Math.log(R0 / R1) / (TURNS * 2 * Math.PI);
  function sp(t, off) { var r = R0 * Math.exp(-kk * t) * (1 + off); var a = th0 + t; return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; }
  var outer = [], inner = [], mid2 = [], N = 140, T = TURNS * 2 * Math.PI, i;
  for (i = 0; i <= N; i++) { var t = i / N * T; outer.push(sp(t, 0.24)); inner.push(sp(t, -0.24)); mid2.push(sp(t, 0)); }
  function poly(a) { return a.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' '); }
  var coch = '<path d="M572 300 C566 320 560 340 558 352" fill="none" stroke="' + CD + '" stroke-width="24" stroke-linecap="round"/>' +
    '<path d="M572 300 C566 320 560 340 558 352" fill="none" stroke="#f1c4a6" stroke-width="21" stroke-linecap="round"/>' +
    '<polygon points="' + poly(outer.concat(inner.slice().reverse())) + '" fill="url(#fu-coch)" stroke="' + CD + '" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<polyline points="' + poly(mid2) + '" fill="none" stroke="#8fc0de" stroke-width="3.2" stroke-linecap="round"' + NS + '/>' +
    '<polyline points="' + poly(mid2.map(function (p, j) { return sp(j / N * T, 0.08); })) + '" fill="none" stroke="#c9564a" stroke-width="1.1"' + NS + '/>' +   // alaphártya + Corti-szerv
    '<circle cx="' + C[0] + '" cy="' + C[1] + '" r="7" fill="#f6dcc4" stroke="' + CD + '" stroke-width="1"/>';
  for (i = 8; i < N; i += 10) { var a1 = sp(i / N * T, 0.22), a2 = sp(i / N * T, -0.22); coch += '<path d="M' + f(a1[0]) + ' ' + f(a1[1]) + ' L' + f(a2[0]) + ' ' + f(a2[1]) + '" stroke="rgba(176,120,86,.35)" stroke-width="1"' + NS + '/>'; }

  /* ---------- 13. Hallóideg és egyensúlyideg (VIII. agyideg) ---------- */
  var nerve = band('M' + C[0] + ' ' + C[1] + ' C650 352 680 320 720 300 C750 286 780 282 812 280', 16, 'url(#fu-nerve)', '#b88c1e') +
    band('M600 232 C640 236 676 258 720 274 C750 282 780 280 812 276', 12, 'url(#fu-nerve)', '#b88c1e') +
    '<path d="M640 344 C676 320 700 304 730 294 M650 250 C684 262 704 274 730 282" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"' + NS + '/>' +
    '<path d="M720 286 C750 282 780 280 812 278" fill="none" stroke="#9a7417" stroke-width=".8" stroke-dasharray="3 3"' + NS + '/>';


  /* ---------- Feliratok a rajz fölött (a csonton is olvashatóan, mindkét témában) ---------- */
  function otx(x, y, s, anchor) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="#5b4a2e" stroke="#f3e7cf" stroke-width="3" paint-order="stroke"' + NS + '>' + s + '</text>';
  }
  var overlay = otx(812, 258, 'agytörzs felé →', 'end') +
    otx(800, 526, 'orrgarat felé ↘', 'end') +
    otx(394, 500, 'Csiga: alap → magas hang (≈ 20 kHz)') +
    otx(394, 516, 'csúcs → mély hang (≈ 20 Hz)') +
    otx(206, 222, 'porc', 'middle') + otx(330, 226, 'csont', 'middle');

  STUDIE.addModel({
    id: 'ful',
    title: 'Az emberi fül',
    icon: '👂',
    color: '#c9765f',
    category: 'Biológia',
    keywords: 'fül hallás egyensúly fülkagyló hallójárat fülzsír dobhártya középfül dobüreg hallócsontok kalapács üllő kengyel ovális ablak kerek ablak fülkürt Eustach-kürt belső fül csiga Corti-szerv szőrsejt alaphártya előcsarnok tömlőcske zsákocska félkörös ívjárat hallóideg VIII. agyideg decibel frekvencia Békésy cochleáris implantátum',
    summary: 'A fül két érzékszerv egyben: a hallás és az egyensúlyérzés szerve. A levegő parányi nyomásingadozásait a dobhártya és a három hallócsontocska a csiga folyadékába közvetíti, ahol a szőrsejtek idegjellé alakítják őket.',
    scale: 'a hallójárat kb. 2,5 cm hosszú, a dobhártya kb. 1 cm átmérőjű, a kengyel kb. 3 mm-es; a csiga kiterítve kb. 3,5 cm',
    viewBox: '0 0 820 566',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A fül három részből áll. A **külső fül** (fülkagyló és hallójárat) összegyűjti a hangot, és a **dobhártyához** vezeti. A **középfülben** három apró csontocska – **kalapács, üllő, kengyel** – a dobhártya rezgését felerősítve átadja a belső fülnek. A **belső fül** csontos „labirintusában” van a **csiga**, amelyben a folyadék mozgása **szőrsejteket** hajlít meg – ezek alakítják a rezgést **idegjellé**, amely a **hallóidegen** át az agyba jut. Ugyanitt van az **egyensúlyszerv** is: az **előcsarnok** és a három **félkörös ívjárat** érzékeli a fej helyzetét és forgását.\n\nAz ember kb. **20 Hz és 20 000 Hz** közötti hangokat hall (a felső határ az életkorral csökken). A fülkürt a középfül és a garat között egyenlíti ki a légnyomást – ezért „pattan” a fülünk lift- vagy repülőúton, amikor nyelünk.',
    parts: [
      {
        id: 'csont', z: 0, name: 'Halántékcsont (sziklacsont)', svg: bone, explode: [0, 0], badge: [760, 150], en: 'temporal bone (petrous part)', latin: 'os temporale, pars petrosa',
        link: 'csontvaz',
        what: 'A koponya oldalsó, alsó részét alkotó csont. Ennek legkeményebb része, a **sziklacsont** (a test egyik legtömörebb csontja) zárja magába a középfület és a belső fület: a csiga és az ívjáratok valójában **üregek** ebben a csontban, ezért nevezik **csontos labirintusnak**. A fül mögött kitapintható dudor, a **csecsnyúlvány** belsejében levegővel telt kis üregek (légsejtek) vannak.',
        madeOf: 'Tömör és szivacsos **csontszövet**: kollagénrostok és kalcium-foszfát (hidroxiapatit) kristályok, benne csontsejtek. A csecsnyúlvány légsejtjeit nyálkahártya béleli, és összeköttetésben állnak a középfüllel.',
        how: 'Az embrióban a belső fület körülvevő **porcos tok** (fülhólyag-tok) a magzati élet 4–6. hónapja körül több csontosodási magból csontosodik el. A belső fül csontos tokja ezután **egész életen át alig épül át** – ezért olyan stabil a csiga alakja.',
        fact: 'A belső fül csontos labirintusa már születéskor eléri a felnőtt méretét – a test kevés olyan része közé tartozik, amely utána már nem nő.'
      },
      {
        id: 'fulkagylo', z: 2, name: 'Fülkagyló', svg: pinna, explode: [-18, 0], badge: [64, 180], en: 'auricle (pinna)', latin: 'auricula',
        what: 'A fej oldalán látható, kagylóra emlékeztető rész. **Összegyűjti** a hanghullámokat, és a hallójárat felé tereli őket, mint egy tölcsér. A gyűrődései a hangot a beérkezés irányától függően kicsit másképp módosítják – ebből az agy kiszámolja, hogy **elölről vagy hátulról, fentről vagy lentről** jön-e a hang.',
        madeOf: '**Rugalmas porc** váz, amelyet vékony bőr borít; a **fülcimpában** nincs porc, csak zsír- és kötőszövet. Néhány apró, nálunk szinte működésképtelen fülmozgató izom is tapad rá.',
        how: 'Az embrió 6. hetétől a nyaki kopoltyúívek két szomszédos ívéből hat kis dudor (fülhalmocska) nő ki, ezek olvadnak össze a fülkagylóvá; a fül ekkor még a nyak magasságában van, és csak később „vándorol” fel a helyére.',
        uni: 'A fülkagyló és a fej együtt irányfüggő szűrőként működik: ez a **fejhez kötött átviteli függvény** (HRTF). A kagyló üregeiben kb. 3–10 kHz között irányfüggő rezonanciák és bemélyedések (spektrális „notch”-ok) jönnek létre, ezek kódolják a hang **függőleges irányát**. A vízszintes irányt az agy főleg a két fül közti **időkülönbségből** (ITD, legfeljebb kb. 0,6–0,7 ms) és **szintkülönbségből** (ILD) határozza meg.',
        fact: 'A fülkagyló és a fülcimpa egész életen át lassan nő (vagy legalábbis megnyúlik), ezért az idősebb embereknek általában nagyobb a fülük.'
      },
      {
        id: 'hallojarat', z: 1, name: 'Külső hallójárat', svg: canal, explode: [-8, 0], badge: [232, 272], en: 'external auditory canal', latin: 'meatus acusticus externus',
        what: 'Kb. **2,5 cm hosszú**, enyhén S alakú cső a fülkagylótól a dobhártyáig. A külső harmadában apró **szőrszálak** és **fülzsírmirigyek** vannak: a fülzsír megköti a port, védi a bőrt, és a bőr lassú „vándorlásával” magától kifelé tolódik. Ezért **nem kell fültisztító pálcikával** a hallójáratba nyúlni – a pálcika inkább betömi a zsírt a dobhártya felé.',
        madeOf: 'A külső harmada **porc**, a belső kétharmada a **halántékcsontban** fut; az egészet vékony **bőr** béleli, a külső szakaszon faggyú- és fülzsírmirigyekkel.',
        how: 'Az embrióban az első kopoltyúbarázdából alakul ki: egy ideig egy tömör sejtdugó tölti ki, amely a magzati élet 7. hónapja körül kiürül, és így nyílik meg a járat.',
        uni: 'A hallójárat egyik végén nyitott, a másikon (a dobhártyánál) zárt csőként **negyedhullámú rezonátor**: `f ≈ c / (4·L)`; L ≈ 2,5 cm-re kb. 3,4 kHz. Ez a rezonancia (a kagylóéval együtt) kb. 2–5 kHz között 10–20 dB-lel megemeli a hangnyomást a dobhártyánál – éppen a beszédérthetőség szempontjából fontos tartományban, ahol a hallásunk a legérzékenyebb.',
        fact: 'A hallójárat bőre a dobhártyától kifelé kb. napi 0,05 mm-t „vándorol” – így a fül magától tisztul.'
      },
      {
        id: 'dobhartya', z: 3, name: 'Dobhártya', svg: drum, explode: [-6, 0], badge: [416, 324], en: 'eardrum (tympanic membrane)', latin: 'membrana tympani',
        what: 'Vékony, kissé tölcsér alakú, gyöngyházszürke **hártya** a hallójárat végén. A hang nyomásingadozása **rezgésbe hozza**, mint egy dob bőrét. Közepéhez a kalapács nyele nőtt hozzá, így a rezgés közvetlenül a hallócsontokra jut. Átmérője kb. **1 cm**, vastagsága csak kb. 0,1 mm.',
        madeOf: 'Három réteg: kívül **bőr**, középen **kollagénrostok** (sugaras és körkörös irányban – ettől feszes), belül **nyálkahártya**. Nagyobbik része feszes, a felső kis része lazább.',
        how: 'Az embrióban ott alakul ki, ahol a külső fül felől benyúló barázda és a középfül felől érkező garattasak találkozik: így lesz kívül bőr, belül nyálkahártya, köztük kötőszövet. A kisebb dobhártya-sérülések hetek alatt maguktól is begyógyulnak.',
        uni: 'A dobhártya és a hallócsontlánc **impedanciaillesztést** végez a levegő és a belső fül folyadéka között (ezek akusztikai impedanciája kb. 3700-szoros arányban különbözik; illesztés nélkül a hangenergia kb. 99,9%-a visszaverődne). A dobhártya effektív felülete kb. 55 mm², a kengyeltalpé kb. 3,2 mm²: a **felületarány** kb. 17, a hallócsontok **emelőaránya** kb. 1,3, együtt kb. **22-szeres** nyomásnövelés (≈ 27 dB) – ez egyszerűsített modell, a valóságban frekvenciafüggő.',
        fact: 'A dobhártyának már a hidrogénatom átmérőjénél is kisebb kitérése is hallható hangot ad – olyan érzékeny, hogy a hallásküszöbön alig mozdul.'
      },
      {
        id: 'kozepful', z: 1, name: 'Középfül (dobüreg)', svg: mid, explode: [0, 0], badge: [516, 336], en: 'middle ear (tympanic cavity)', latin: 'cavitas tympani',
        terms: ['villamosmernoki/impedancia'],
        what: 'A dobhártya mögötti, kb. 1–2 cm³-es, **levegővel teli üreg**. Ebben vannak a hallócsontocskák. A belső fül felé két „ablak” nyílik: az **ovális ablakot** a kengyel talpa zárja el, a **kerek ablakot** egy vékony hártya – ezen a folyadék nyomása „kitérhet”, amikor a kengyel benyomódik. Az üreg a **fülkürtön** át a garattal közlekedik.',
        madeOf: '**Nyálkahártyával** bélelt csontüreg a halántékcsontban. A falán két apró izom is tapad: a dobhártyafeszítő izom és a kengyelizom, amelyek nagyon hangos hangra összehúzódva csillapítják a csontocskák mozgását.',
        how: 'Az embrióban az első **garattasakból** fejlődik: ez a garatból oldalra kitüremkedő zseb tágul ki dobüreggé, a nyele pedig a fülkürt lesz. Az üreget eleinte kocsonyás kötőszövet tölti ki, amely a születés körül szívódik fel.',
        uni: 'Gyermekkorban gyakori a **középfülgyulladás** (otitis media): a fülkürt rövidebb és vízszintesebb, a garati mandula is elzárhatja, ezért a garatból könnyen bejutnak a kórokozók, és váladék gyűlik az üregben. A **kengyelreflex** (stapedius-reflex) kb. 70–90 dB feletti hangra kétoldalt kiváltódik, de kb. 10 ms késéssel – a hirtelen robajok ellen ezért csak részben véd.',
        fact: 'A középfül légnyomása egyensúlyban kell legyen a külső légnyomással; ha nem az (pl. náthánál repülés közben), a dobhártya befelé vagy kifelé feszül, és fáj.'
      },
      {
        id: 'kalapacs', z: 5, name: 'Kalapács', svg: malleus, explode: [-46, -66], badge: [452, 188], en: 'malleus (hammer)', latin: 'malleus',
        what: 'A legkülső hallócsontocska, kb. **8–9 mm** hosszú. **Nyele** a dobhártyához nőtt, **feje** fent az üllővel ízesül. Amikor a dobhártya rezeg, a kalapács vele együtt mozog, és továbbadja a mozgást az üllőnek – a két csont kis **emelőként** működik.',
        madeOf: 'Kemény, tömör **csontszövet**, ízületi felszínein porccal; szalagok függesztik fel a dobüreg falához.',
        how: 'Az embrióban az **első kopoltyúív porcából** (Meckel-porc) fejlődik – ugyanabból, amelyből a halaknál és hüllőknél az állkapocs része lesz. Már a születéskor felnőtt méretű.',
        fact: 'Az emlősök hallócsontjai a hüllők állkapocsízületének csontjaiból alakultak ki az evolúció során – a kalapács és az üllő egykor rágócsont volt.'
      },
      {
        id: 'ullo', z: 5, name: 'Üllő', svg: incus, explode: [-12, -80], badge: [498, 214], en: 'incus (anvil)', latin: 'incus',
        what: 'A középső hallócsontocska, a kalapács és a kengyel között. Teste a kalapács fejével ízesül, **hosszú nyúlványa** lefelé ér, és a végén egy apró gombbal kapcsolódik a kengyel fejéhez. A kalapáccsal együtt billen, és a rezgést a kengyelnek adja tovább.',
        madeOf: 'Tömör **csontszövet**, ízületi porccal; a kalapáccsal és a kengyellel valódi kis **ízületek** kötik össze.',
        how: 'Ugyancsak az első kopoltyúív porcából fejlődik, a kalapáccsal közös telepből. A felnőttkori méretét már a születés előtt eléri.',
        fact: 'Az üllő nevét a kovácsüllőről kapta – latin neve, az incus is üllőt jelent; a kalapács (malleus) és a kengyel (stapes) neve is a hasonlóságukra utal.'
      },
      {
        id: 'kengyel', z: 5, name: 'Kengyel', svg: stapes, explode: [20, -74], badge: [508, 296], en: 'stapes (stirrup)', latin: 'stapes',
        what: 'Az emberi test **legkisebb csontja**: kb. **3 mm** hosszú, és néhány milligramm a tömege. Alakja egy lovaglókengyelhez hasonlít. Lapos **talpa** az **ovális ablakba** illeszkedik, és dugattyúként mozogva a belső fül folyadékát hullámoztatja meg.',
        madeOf: 'Tömör **csont**; a talpát egy rugalmas **gyűrűszalag** rögzíti az ovális ablak pereméhez, így az ablak mozgathatóan, mégis vízmentesen zárt.',
        how: 'A második kopoltyúív porcából (Reichert-porc) és részben a fülhólyag-tokból fejlődik. Ha felnőttkorban a talpát rögzítő szalag elcsontosodik (**otosclerosis**), a kengyel nem tud mozogni, és vezetéses halláscsökkenés alakul ki – ilyenkor a kengyelt műtéttel apró protézisre cserélhetik.',
        fact: 'A kengyel nagyjából akkora, mint egy rizsszem – mégis nélküle a hangenergia nagy része visszaverődne a belső fül folyadékáról.'
      },
      {
        id: 'fulkurt', z: 2, name: 'Fülkürt (Eustach-kürt)', svg: tube, explode: [-16, 22], badge: [620, 482], en: 'Eustachian tube (auditory tube)', latin: 'tuba auditiva',
        what: 'Kb. **3,5–4 cm** hosszú cső, amely a középfület az **orrgarattal** köti össze. Általában zárva van, de **nyeléskor és ásításkor** kinyílik, és kiegyenlíti a középfül légnyomását a külső légnyomással. Ezért segít a nyelés vagy a rágógumi repülőgép felszállásakor és leszálláskor.',
        madeOf: 'A középfülhöz közeli harmada **csontos** (a halántékcsontban fut), a garat felőli kétharmada **porcos**; belül csillós **nyálkahártya** béleli, amely a váladékot a garat felé hajtja. A szájpad izmai nyitják.',
        how: 'Az első garattasak „nyeléből” fejlődik. Csecsemőkben és kisgyerekekben rövidebb, szélesebb és vízszintesebb, mint felnőttekben – ezért kerülnek be a garatból könnyebben kórokozók a középfülbe.',
        fact: 'A fülkürtöt Bartolomeo Eustachi itáliai anatómusról nevezték el, aki a 16. század közepén írta le.'
      },
      {
        id: 'csiga', z: 3, name: 'Csiga', svg: coch, explode: [58, 64], badge: [650, 360], en: 'cochlea', latin: 'cochlea',
        terms: ['anatomia/hallas-egyensuly', 'mechanika/rezonancia'],
        lesson: 'bio-alap/emberi-test-2',
        what: 'A **hallás valódi érzékszerve**: csigaházra emlékeztető, kb. **2,5 kanyarulatú**, folyadékkal teli csatorna a csontban. Hosszában egy rugalmas **alaphártya** osztja ketté, rajta ül a **Corti-szerv** kb. **15 000 szőrsejttel**. Amikor a kengyel megmozgatja a folyadékot, az alaphártyán hullám fut végig; a **magas hangok** a csiga **alapjánál**, a **mély hangok** a **csúcsánál** rezegtetik a legjobban. Így a csiga a hangot **hangmagasság szerint szétbontja**, mint egy zongora billentyűsora.',
        madeOf: 'Csontos csigatengely körül három folyadékkal teli csatorna: kettőben **perilimfa** (nátriumban gazdag), a középsőben **endolimfa** (káliumban gazdag). A szőrsejtek tetején apró, merev „szőrkötegek” (sztereocíliák) vannak; egy belső és három külső sorban állnak.',
        how: 'Az embrióban a **fülhólyag** alsó részéből nő ki egy csatorna, amely a 10. hét körül eléri a 2,5 kanyarulatot, majd körülötte a porc csonttá alakul. A szőrsejtek a magzati élet második felére érnek be: a magzat a 24–26. hét körül már reagál a hangokra.',
        uni: 'Az alaphártya az alapnál keskeny és merev, a csúcsnál széles és laza: **helyfüggő rezonátor**. **Békésy György** kimutatta, hogy a gerjesztés **vándorló hullámként** halad, amelynek maximuma a frekvenciától függő helyen van (**tonotópia**, Greenwood-függvény). A kb. 3500 **belső szőrsejt** a tulajdonképpeni érzékelő (a kb. 30 000 hallóideg-rost kb. 95%-a ezekhez fut), a kb. 12 000 **külső szőrsejt** pedig a **prestin** fehérje segítségével hosszváltozással aktívan erősíti a gyenge hangok rezgését („kochleáris erősítő”). Ennek mellékterméke a fülből mérhető **otoakusztikus emisszió**, amelyet újszülöttek hallásszűrésére használnak.',
        fact: 'Az emberi szőrsejtek nem pótlódnak: ami a túl hangos zene vagy zaj miatt elpusztul, az végleg elvész. Ezért fontos a fülvédő és a fülhallgató hangerejének mérséklése.'
      },
      {
        id: 'elocsarnok', z: 3, name: 'Előcsarnok (tömlőcske és zsákocska)', svg: vest, explode: [30, 4], badge: [586, 272], en: 'vestibule (utricle and saccule)', latin: 'vestibulum (utriculus, sacculus)',
        terms: ['anatomia/hallas-egyensuly'],
        what: 'A belső fül középső része, a csiga és az ívjáratok között. Két kis zsák van benne, a **tömlőcske** és a **zsákocska**. Belső falukon szőrsejtek vannak, amelyeket egy kocsonyás réteg fed, benne apró **„fülkövekkel”** (kalcium-karbonát kristályokkal). Ha megdöntöd a fejed, vagy gyorsul a jármű, a nehezebb fülkövek elmozdulnak, és meghajlítják a szőrsejteket: így érzékeled a **gravitáció irányát** és a **gyorsulást**.',
        madeOf: 'Hártyás zsákok a csontos előcsarnokban, **endolimfával** töltve; az érzékhámban szőrsejtek és támasztósejtek, felettük a fülkőhártya **kalcium-karbonát kristályokkal** (otoconia).',
        how: 'A fülhólyagból fejlődik, a csigával és az ívjáratokkal együtt; a fülkövek a magzati korban képződnek, és egész életen át lassan cserélődnek.',
        fact: 'Ha egy fülkő leválik és bekerül egy ívjáratba, fejmozdításra rövid, heves szédülés jelentkezik (jóindulatú helyzeti szédülés) – ez egyszerű fejmozgató gyakorlattal sokszor gyorsan rendbe hozható.'
      },
      {
        id: 'ivjaratok', z: 2, name: 'Félkörös ívjáratok', svg: canals, explode: [70, -56], badge: [590, 148], en: 'semicircular canals', latin: 'canales semicirculares',
        terms: ['anatomia/hallas-egyensuly', 'fizika-bsc/impulzusmomentum'],
        what: 'Három, egymásra nagyjából **merőleges** síkban álló, folyadékkal teli gyűrű: így a tér mindhárom irányában érzékelik a **fej forgását**. Ha elfordítod a fejed, a csontos gyűrű mozdul, a benne lévő folyadék viszont a tehetetlensége miatt kicsit lemarad, és meghajlítja az ívjárat tövében (az **ampullában**) lévő kocsonyás „vitorlát” a szőrsejtekkel. Hosszú pörgés után a folyadék lendületben marad – ezért szédülsz, amikor hirtelen megállsz.',
        madeOf: 'Csontos csatornák a halántékcsontban, bennük hártyás csövek **endolimfával**; az ampullákban szőrsejtes érzékhám és a kocsonyás **cupula**.',
        how: 'A fülhólyag felső részéből lapos kitüremkedések nőnek ki, amelyek közepe összenő és felszívódik – a peremükből lesz a három gyűrű. A végleges alakjukat már a magzati korban elérik.',
        uni: 'Az ívjáratok **szöggyorsulásra** érzékenyek; az endolimfa–cupula rendszer túlcsillapított torziós ingaként írható le, ezért a szokásos fejmozgások frekvenciatartományában (kb. 0,1–10 Hz) a kimenet a **szögsebességgel** arányos. Az ívjáratok jele a **vestibulo-okuláris reflexen** át a szemet a fejmozgással ellentétesen forgatja, így a kép menet közben sem mosódik el.',
        fact: 'A három ívjárat síkja nagyjából egy szoba két falának és padlójának síkjára hasonlít egymáshoz képest.'
      },
      {
        id: 'hallideg', z: 1, name: 'Hallóideg és egyensúlyideg (VIII. agyideg)', svg: nerve, explode: [100, 0], badge: [740, 300], en: 'vestibulocochlear nerve (cranial nerve VIII)', latin: 'nervus vestibulocochlearis',
        terms: ['anatomia/idegszovet', 'anatomia/akcios-potencial', 'anatomia/neuron'],
        link: 'agy',
        what: 'A **VIII. agyideg** két ágból áll: a **csigaideg** (hallóideg) a csigából, az **egyensúlyideg** az előcsarnokból és az ívjáratokból viszi az **elektromos idegjeleket**. A két ág a belső hallójáratban egyesül, és az **agytörzsbe** fut. Az agytörzsből a hallópálya több átkapcsolással a **halántéklebeny** hallókérgéig jut, ahol a hangot tudatosan érzékeljük.',
        madeOf: 'Kb. **30 000** hallóideg-rost és kb. 20 000 egyensúlyideg-rost; a rostok **idegsejtek nyúlványai**, zsírszerű **velőshüvellyel** borítva. Az idegsejtek sejtteste a csigatengelyben (csigadúc) és a belső hallójáratban (egyensúlydúc) van.',
        how: 'Az idegsejtek az embrióban a fülhólyag falából vándorolnak ki, és nyúlványaikat egyrészt a szőrsejtekhez, másrészt az agytörzshöz növesztik. A velőshüvely kialakulása a születés után is folytatódik.',
        uni: 'A hallóideg-rostok **fázistartó** módon tüzelnek: kb. 4–5 kHz-ig az akciós potenciálok a hanghullám egy adott fázisához kötődnek, így az idegjel nemcsak a hely (tonotópia), hanem az **időzítés** révén is kódolja a frekvenciát. A hangerőt a tüzelési frekvencia és a bevont rostok száma kódolja. A **cochleáris implantátum** a csigába vezetett elektródasorral közvetlenül ezeket a rostokat ingerli, megkerülve a sérült szőrsejteket.',
        fact: 'A cochleáris implantátum az első olyan orvosi eszköz, amely egy érzékszerv működését részben pótolni tudja: siketen született gyerekek is megtanulhatnak vele beszélni.'
      }
    ],
    uni: {
      text: 'A fül **mechanoelektromos átalakító**. A hang a levegőben nyomáshullám; a hallásküszöb 1 kHz-en kb. **20 µPa**, a fájdalomküszöb kb. 20 Pa – a millió-szoros nyomás-tartomány miatt használjuk a logaritmikus **decibel**skálát: `L = 20·lg(p / 20 µPa)` dB SPL.\n\nA **középfül** impedanciaillesztő: a levegő (Z ≈ 415 Pa·s/m) és a belső fül folyadéka (Z ≈ 1,5·10⁶ Pa·s/m) között illesztés nélkül a beeső energia csak kb. 0,1%-a jutna át. A felületarány (≈ 17) és az emelőarány (≈ 1,3) kb. 27 dB-es nyomásnövelést ad.\n\nA **csigában** az alaphártya helyfüggő merevsége (az alaptól a csúcsig kb. 100-szoros csökkenés) **frekvencia–hely leképezést** hoz létre; a **külső szőrsejtek** aktív, nemlineáris erősítése miatt a hallás dinamikatartománya kb. 120 dB, a frekvenciafelbontás pedig a passzív alaphártya alapján várhatónál sokkal élesebb. A **belső szőrsejtek** sztereocíliáinak kitérése mechanikusan nyitja a csúcsukon lévő **ioncsatornákat** (tip-link), a K⁺-ban gazdag endolimfából beáramló kálium depolarizálja a sejtet, és glutamát szabadul fel a hallóideg-rostok felé.\n\nAz **egyensúlyszerv** a fülkövek révén **lineáris gyorsulást** és a gravitáció irányát, az ívjáratokkal **szöggyorsulást** érzékel; a jeleit az agy a látással és az izmok-ízületek helyzetérzékelésével veti össze.',
      terms: ['anatomia/hallas-egyensuly', 'anatomia/akcios-potencial', 'anatomia/szinapszis', 'mechanika/rezonancia', 'fizika-bsc/hullamegyenlet', 'villamosmernoki/impedancia']
    },
    steps: [
      { icon: '🫧', title: '1. A fülhólyag', when: 'kb. 4. embrionális hét', text: 'A fej két oldalán a felszíni hámréteg megvastagszik (fülplakód), majd befűződik, és egy kis üreges **fülhólyag** lesz belőle. Ebből fejlődik a teljes **belső fül**: a **csiga**, az **előcsarnok** és az **ívjáratok**, sőt a **hallóideg** idegsejtjei is.', parts: ['csiga', 'elocsarnok', 'ivjaratok', 'hallideg'] },
      { icon: '🐚', title: '2. A csiga feltekeredik', when: 'kb. 6–10. hét', text: 'A fülhólyag alsó részéből egy csatorna nő ki, és fokozatosan **2,5 kanyarulatnyira** tekeredik fel. A felső részből lapos tasakok nőnek, amelyekből a három **félkörös ívjárat** lesz.', parts: ['csiga', 'ivjaratok'] },
      { icon: '🦴', title: '3. Csontos tok', when: 'kb. 8–23. hét', text: 'A hártyás labirintust előbb **porcos tok** veszi körül, ez később csonttá alakul: így jön létre a **sziklacsont** csontos labirintusa.', parts: ['csont', 'csiga'] },
      { icon: '🫁', title: '4. Garattasak: középfül és fülkürt', text: 'A garatból oldalra egy zseb türemkedik ki (első **garattasak**): a tágabb vége a **dobüreg** (középfül), a keskeny nyele a **fülkürt** lesz.', parts: ['kozepful', 'fulkurt'] },
      { icon: '🔨', title: '5. Hallócsontok a kopoltyúívekből', text: 'A **kalapács** és az **üllő** az első, a **kengyel** a második kopoltyúív porcából fejlődik. Hamar elérik a felnőtt méretüket, de csak a születés körül szabadulnak fel a dobüregben, amikor az azt kitöltő kocsonyás szövet felszívódik.', parts: ['kalapacs', 'ullo', 'kengyel'] },
      { icon: '👂', title: '6. Külső fül és dobhártya', when: 'kb. 6. héttől', text: 'Az első kopoltyúbarázdából a **hallójárat**, a körülötte lévő hat kis dudorból a **fülkagyló** fejlődik. Ahol a hallójárat a garattasakkal találkozik, ott alakul ki a **dobhártya**.', parts: ['fulkagylo', 'hallojarat', 'dobhartya'] },
      { icon: '🎵', title: '7. A magzat már hall', when: 'kb. 24–26. héttől', text: 'A szőrsejtek beérnek, a **hallóideg** kapcsolatai kiépülnek: a magzat reagál a hangokra, megismeri az anyja hangját. Születés után az újszülöttek **hallásszűrést** kapnak (otoakusztikus emisszió mérése), hogy a halláscsökkenést minél korábban felismerjék.', parts: ['csiga', 'hallideg'] },
      { icon: '🔊', title: '8. Egész életen át: vigyázz rá!', text: 'A szőrsejtek nem pótlódnak. A túl hangos zaj (pl. hosszan 85 dB felett) és az életkor lassan csökkenti a hallást, főleg a **magas hangokét**. Fülvédő, mérsékelt fülhallgató-hangerő és szünetek a hangos helyeken: ezek a legjobb védelem.', parts: ['csiga'] }
    ],
    history: [
      { year: 'Kr. e. 5–4. század', text: 'Az ókori görög orvosok (pl. a hippokratészi iratok szerzői) már összefüggésbe hozzák a fület és a hallást, de a belső fület még nem ismerik; úgy vélik, a fülben „bezárt levegő” közvetíti a hangot.' },
      { year: '1543', text: '**Andreas Vesalius** De humani corporis fabrica című művében leírja a **kalapácsot** és az **üllőt**; a **kengyelt** néhány évvel később itáliai anatómusok (köztük Giovanni Filippo Ingrassia) írják le.' },
      { year: '1560-as évek', text: '**Bartolomeo Eustachi** részletesen leírja a középfület a garattal összekötő csövet – róla nevezik el **Eustach-kürtnek**.' },
      { year: '1704', text: '**Antonio Maria Valsalva** De aure humana című könyvében átfogóan leírja a fül anatómiáját; nevét őrzi a nyomáskiegyenlítő **Valsalva-manőver**.' },
      { year: '1851', text: '**Alfonso Corti** mikroszkóppal leírja a csiga érzékhámját a szőrsejtekkel – azóta hívják **Corti-szervnek**.' },
      { year: '1863', text: '**Hermann von Helmholtz** megjelenteti a hangérzetekről szóló könyvét; rezonanciaelmélete szerint a csiga egyes részei egy-egy hangmagasságra rezonálnak.' },
      { year: '1961', text: 'A magyar **Békésy György** **orvosi Nobel-díjat** kap, mert kimutatta, hogyan fut végig a **vándorló hullám** a csiga alaphártyáján, és hogyan bontja szét a hangot frekvencia szerint.' },
      { year: '1957–1961', text: 'André Djourno és Charles Eyriès Franciaországban elektróddal ingerli a hallóideget; 1961-ben **William House** beülteti az első egycsatornás **cochleáris implantátumot**.' },
      { year: '1970-es évek vége', text: 'Bécsben (Hochmair házaspár, 1977) és Melbourne-ben (**Graeme Clark**, 1978) beültetik az első többcsatornás cochleáris implantátumokat; ma világszerte több százezren hallanak velük.' },
      { year: '1978', text: '**David Kemp** felfedezi, hogy a fül maga is bocsát ki halk hangokat (**otoakusztikus emisszió**) – ez a külső szőrsejtek aktív erősítésének bizonyítéka, és ma az újszülöttkori hallásszűrés alapja.' }
    ],
    quiz: [
      { q: 'Milyen sorrendben halad a hangrezgés a fülben a hallójárat után?', options: ['Dobhártya → kalapács → üllő → kengyel → csiga', 'Kengyel → üllő → kalapács → dobhártya → csiga', 'Dobhártya → csiga → kalapács → üllő → kengyel', 'Kalapács → dobhártya → kengyel → üllő → csiga'], answer: 0, explain: 'A dobhártya rezgését a kalapács veszi át, az üllőn át a kengyel adja tovább, amelynek talpa az ovális ablakon át a csiga folyadékát mozgatja.' },
      { q: 'Melyik az emberi test legkisebb csontja?', options: ['A kengyel', 'A kalapács', 'Az üllő', 'A kisujj utolsó ujjperce'], answer: 0, explain: 'A kengyel kb. 3 mm hosszú, és csak néhány milligramm a tömege.' },
      { q: 'Mi a fülkürt (Eustach-kürt) fő feladata?', options: ['Kiegyenlíti a középfül légnyomását a külső légnyomással', 'A hangot vezeti a dobhártyától a csigához', 'Termeli a fülzsírt, és tisztítja a hallójáratot a portól', 'Érzékeli a fej forgását és az egyensúlyt'], answer: 0, explain: 'A fülkürt nyeléskor és ásításkor kinyílik, és a garaton át levegőt enged a középfülbe vagy onnan ki – ezért „pattan” a fülünk.' },
      { q: 'A csiga melyik részén érzékeljük a legmagasabb hangokat?', options: ['Az alapjánál, az ovális ablak közelében', 'A csúcsánál, a csiga legbelső kanyarulatában', 'A félkörös ívjáratokban', 'A dobhártyán, a hallójárat végén'], answer: 0, explain: 'Az alaphártya az alapnál keskeny és merev, ezért ott a magas, a csúcsnál – ahol széles és laza – a mély hangok rezegtetik a legjobban.' },
      { q: 'Melyik része érzékeli a belső fülnek a fej elfordulását (forgását)?', options: ['A félkörös ívjáratok', 'A csiga és a hallóideg', 'A dobhártya', 'A fülkagyló porca'], answer: 0, explain: 'A három, egymásra merőleges ívjáratban a folyadék a tehetetlensége miatt lemarad, és meghajlítja az ampullák szőrsejtjeit. A fej dőlését és a lineáris gyorsulást a tömlőcske és a zsákocska érzékeli.' }
    ]
  });
})();
