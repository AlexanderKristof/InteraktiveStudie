/* Modell: az emberi fog – egy alsó nagyőrlő fog hosszmetszete az állcsontban (korona, fognyak, két gyökér).
 * Rétegek: zománc, dentin, fogbél (pulpa) az idegekkel és erekkel, cement, gyökérhártya, íny, állcsont (fogmeder);
 * a rágófelületen kezdődő szuvasodás és egy tömés, a fognyaknál fogkő. Jobbra fent a maradó fogazat (felső fogív),
 * jobbra lent egy tejfog a csontban fejlődő maradó fog csírájával. Vázlatos, nem méretarányos rajz. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  /* felirat a háttér színével körberajzolva: világos és sötét módban is olvasható */
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function lead(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#7f8db0" stroke-width="1"' + NS + '/><circle cx="' + x2 + '" cy="' + y2 + '" r="2" fill="#7f8db0"' + NS + '/>'; }
  /* a fő rajz 30 px-lel jobbra tolva, hogy balra elférjenek a feliratok */
  function T(s) { return '<g transform="translate(30 0)">' + s + '</g>'; }

  /* ---------- Alakzatok (eltolás előtti koordináták) ---------- */
  // a teljes fog körvonala (zománc kívül + gyökerek)
  var CROWN = 'M150 262 C140 220 136 170 150 132 C158 112 176 104 192 112 C204 118 212 128 228 124 C244 120 254 110 270 106 C290 102 306 114 312 134 C324 170 320 220 310 262';
  var DENT = 'M154 262 C152 222 152 182 162 150 C170 132 184 128 196 134 C206 140 216 146 230 144 C244 142 256 130 270 126 C286 124 296 136 300 152 C308 186 308 224 306 262 ' +
    'C308 320 304 400 296 462 C292 478 280 478 276 462 C270 400 262 330 252 302 C244 288 218 288 208 302 C198 330 192 400 186 466 C182 482 168 482 166 466 C158 400 152 320 154 262 Z';
  var ROOT = 'M152 262 C150 320 156 400 166 468 C168 484 184 484 188 468 C194 400 200 330 208 302 C218 288 244 288 252 302 C262 330 270 400 276 464 C280 480 294 480 298 464 C306 400 310 320 308 262';
  var PULP = 'M182 252 C178 222 180 192 188 174 C192 166 198 168 200 178 C204 190 218 196 232 194 C246 192 258 186 262 174 C266 164 274 166 278 178 C286 202 286 230 282 252 ' +
    'C284 300 288 380 286 458 L282 458 C280 390 272 322 264 294 C252 278 212 278 198 294 C190 322 184 390 180 462 L176 462 C174 382 176 302 182 252 Z';

  var defs = '<defs>' +
    '<linearGradient id="fg-enamel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#eef3f7"/><stop offset="1" stop-color="#c6d2dc"/></linearGradient>' +
    '<linearGradient id="fg-dentin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6e4b4"/><stop offset=".5" stop-color="#f2d99a"/><stop offset="1" stop-color="#d8b768"/></linearGradient>' +
    '<linearGradient id="fg-pulp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f08a8a"/><stop offset=".5" stop-color="#e86a72"/><stop offset="1" stop-color="#b8434f"/></linearGradient>' +
    '<linearGradient id="fg-gum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4a3ab"/><stop offset="1" stop-color="#d9707d"/></linearGradient>' +
    '<linearGradient id="fg-bone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe4cf"/><stop offset="1" stop-color="#d6c4a2"/></linearGradient>' +
    '<pattern id="fg-spong" width="22" height="18" patternUnits="userSpaceOnUse"><path d="M2 4 C6 0 12 2 12 7 C12 12 6 13 3 10 Z M14 12 C17 9 21 11 20 15 C19 18 14 18 14 15 Z" fill="none" stroke="#b89f74" stroke-width="1"/></pattern>' +
    '<linearGradient id="fg-ins" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd9e2"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér ---------- */
  var backdrop = defs +
    txt(14, 24, 'Az emberi fog – hosszmetszet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'alsó nagyőrlő fog az állcsontban', 'lbl-muted') +
    // korona / fognyak / gyökér jelölése
    '<g' + NS + '><path d="M16 268 L152 268" stroke="#7f8db0" stroke-width="1" stroke-dasharray="5 4"/>' +
    txt(16, 98, 'KORONA', 'lbl-muted', ' font-size="10" font-weight="700" letter-spacing="1"') +
    txt(16, 262, 'fognyak', 'lbl-muted', ' font-size="10"') +
    txt(16, 508, 'GYÖKÉR', 'lbl-muted', ' font-size="10" font-weight="700" letter-spacing="1"') + '</g>' +
    // inzetek keretei
    '<rect x="478" y="54" width="372" height="244" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(490, 74, 'A maradó fogazat – a felső fogív alulról', 'lbl', ' font-size="12"') +
    '<rect x="478" y="308" width="372" height="242" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(490, 328, 'Tejfog, alatta a maradó fog csírája', 'lbl', ' font-size="12"');

  /* ---------- 8. Állcsont (fogmeder) – szivacsos csontállomány, a mandibulacsatornával ---------- */
  var BONE = 'M100 306 C120 298 136 294 150 300 L310 300 C326 294 344 298 364 306 L364 540 L100 540 Z';
  var allcsont = T('<path d="' + BONE + '" fill="url(#fg-bone)" stroke="#9c8358" stroke-width="2.4"/>' +
    '<path d="' + BONE + '" fill="url(#fg-spong)"' + NS + '/>' +
    // tömör kéregállomány a szélén
    '<path d="M104 540 L104 310 C120 302 136 298 150 304" fill="none" stroke="#e8dcc2" stroke-width="5"' + NS + '/>' +
    '<path d="M360 540 L360 310 C344 302 326 298 310 304" fill="none" stroke="#e8dcc2" stroke-width="5"' + NS + '/>' +
    // a mandibulacsatorna (az állkapocsban futó ideg és erek csöve)
    '<rect x="104" y="498" width="256" height="22" rx="11" fill="#e6d6b8" stroke="#9c8358" stroke-width="1"/>');

  /* ---------- 6. Gyökérhártya (periodontium) – rostok a gyökér és a csont között ---------- */
  var gyokerhartya = T('<path d="' + ROOT + '" fill="none" stroke="#f6d2c4" stroke-width="20" stroke-linejoin="round"/>' +
    '<path d="' + ROOT + '" fill="none" stroke="#d98a7a" stroke-width="18" stroke-dasharray="1.2 4" stroke-linejoin="round"' + NS + '/>');

  /* ---------- 5. Cement – vékony réteg a gyökér dentinjén ---------- */
  var cement = T('<path d="' + ROOT + '" fill="none" stroke="#9c8a5a" stroke-width="9" stroke-linejoin="round"/>' +
    '<path d="' + ROOT + '" fill="none" stroke="#e2cd8e" stroke-width="7" stroke-linejoin="round"/>');

  /* ---------- 2. Dentin (fogcsont) ---------- */
  var dentin = T('<path d="' + DENT + '" fill="url(#fg-dentin)" stroke="#a88a44" stroke-width="1"/>');
  // dentincsatornácskák: finom, a pulpától kifelé futó vonalkák
  var tub = '';
  [[196, 214, 168, 206], [204, 222, 172, 236], [262, 206, 292, 196], [258, 226, 292, 236], [214, 206, 206, 168], [246, 204, 256, 164], [192, 250, 164, 258], [272, 250, 300, 258]].forEach(function (l) {
    tub += '<path d="M' + l[0] + ' ' + l[1] + ' Q' + f((l[0] + l[2]) / 2 + 3) + ' ' + f((l[1] + l[3]) / 2 - 3) + ' ' + l[2] + ' ' + l[3] + '" fill="none" stroke="#c9a85a" stroke-width=".8"' + NS + '/>';
  });
  dentin += T(tub);

  /* ---------- 1. Zománc ---------- */
  var zomanc = T('<path d="' + CROWN + ' L306 262 C308 224 308 186 300 152 C296 136 286 124 270 126 C256 130 244 142 230 144 C216 146 206 140 196 134 C184 128 170 132 162 150 C152 182 152 222 154 262 Z" fill="url(#fg-enamel)" stroke="#7d8a96" stroke-width="1.4"/>' +
    // zománcprizmák jelzése és csillanás
    '<path d="M160 138 C166 124 178 116 190 118" fill="none" stroke="rgba(255,255,255,.95)" stroke-width="3" stroke-linecap="round"' + NS + '/>' +
    '<path d="M276 112 C290 110 300 118 304 128" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2.4" stroke-linecap="round"' + NS + '/>' +
    '<path d="M150 190 L158 192 M148 214 L156 214 M150 238 L156 238 M312 190 L304 192 M314 214 L306 214 M312 238 L306 238" stroke="#b9c6d2" stroke-width="1"' + NS + '/>');

  /* ---------- 3. Fogbél (pulpa) ---------- */
  var pulpa = T('<path d="' + PULP + '" fill="url(#fg-pulp)" stroke="#8a2a36" stroke-width="1.2"/>' +
    '<path d="M196 200 C214 206 250 206 268 200" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"' + NS + '/>' +
    // odontoblaszt-réteg: pöttyök a pulpa szélén
    '<path d="M186 236 L188 186 M278 186 L280 236" stroke="#f7c0b0" stroke-width="2" stroke-dasharray="1 3"' + NS + '/>');

  /* ---------- 4. Ideg és erek (a gyökércsatornában, a gyökércsúcsnyíláson át) ---------- */
  function nv(path) {
    return '<path d="' + path + '" fill="none" stroke="#d63a3a" stroke-width="2" transform="translate(-2 0)"/>' +
      '<path d="' + path + '" fill="none" stroke="#3a64c8" stroke-width="2" transform="translate(2 0)"/>' +
      '<path d="' + path + '" fill="none" stroke="#f2c94c" stroke-width="1.6"/>';
  }
  var ideg = T(nv('M178 512 L178 470 C180 400 182 320 190 270 C196 240 204 220 214 210') +
    nv('M284 512 L284 466 C284 400 282 320 276 270 C270 240 262 220 250 210') +
    '<path d="M110 504 L354 504" stroke="#f2c94c" stroke-width="3.2"/><path d="M110 510 L354 510" stroke="#d63a3a" stroke-width="3"/><path d="M110 516 L354 516" stroke="#3a64c8" stroke-width="3"/>' +
    // elágazások a pulpakamrában
    '<path d="M214 210 C206 196 196 186 190 180 M214 210 C224 200 236 200 246 206 M250 210 C260 198 270 188 274 182" fill="none" stroke="#f2c94c" stroke-width="1.2"' + NS + '/>');

  /* ---------- 7. Íny ---------- */
  var iny = T('<path d="M96 312 C96 290 116 272 134 262 C142 256 148 248 150 236 C152 250 154 270 152 290 L150 300 C136 294 120 298 100 306 Z" fill="url(#fg-gum)" stroke="#a84858" stroke-width="1.2"/>' +
    '<path d="M310 236 C312 248 318 256 326 262 C344 272 366 290 368 312 L364 306 C344 298 326 294 310 300 L308 290 C306 270 308 250 310 236 Z" fill="url(#fg-gum)" stroke="#a84858" stroke-width="1.2"/>' +
    '<path d="M120 284 C130 272 140 264 146 256 M344 284 C334 272 324 264 318 256" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2"' + NS + '/>');

  /* ---------- 11. Fogkő a fognyaknál ---------- */
  var fogko = T('<path d="M150 232 C144 238 142 248 146 254 C150 256 152 252 152 246 C152 240 152 236 150 232 Z" fill="#c9b26a" stroke="#7c6a2c" stroke-width="1"/>' +
    '<path d="M147 244 L150 246 M146 250 L150 251" stroke="#7c6a2c" stroke-width=".8"' + NS + '/>');

  /* ---------- 9. Lepedék és szuvasodás a rágófelület barázdájában ---------- */
  var szuvasodas = T('<path d="M206 136 C216 132 224 128 228 124 C232 128 238 128 244 126 L240 132 C232 134 220 136 210 140 Z" fill="#e9d36a" opacity=".85"/>' +
    '<path d="M214 146 C220 176 240 176 246 146 Z" fill="#b07a3a" opacity=".55"/>' +
    '<path d="M220 128 C224 136 234 136 238 128 L236 148 C232 160 226 160 222 148 Z" fill="#4a2c12" stroke="#2a1608" stroke-width=".8"/>' +
    '<circle cx="216" cy="134" r="1.6" fill="#8a6a1a"' + NS + '/><circle cx="242" cy="128" r="1.4" fill="#8a6a1a"' + NS + '/>');

  /* ---------- 10. Tömés (fogszínű kompozit) a másik csücsökben ---------- */
  var tomes = T('<path d="M262 116 C270 112 284 110 292 114 L290 130 C282 136 270 136 264 130 Z" fill="#dfe6ea" stroke="#5d6672" stroke-width="1.4"/>' +
    '<path d="M268 118 L286 116" stroke="rgba(255,255,255,.9)" stroke-width="1.6"' + NS + '/>');

  /* ---------- 12. A maradó fogazat (inzet) ---------- */
  var TYPES = [['metszőfog', '#5b8fd6'], ['szemfog', '#3aa76d'], ['kisőrlő', '#e0922d'], ['nagyőrlő', '#9a62c6']];
  // fogak a középvonaltól hátrafelé: [szélesség (mm), mélység (mm), típus]
  var SEQ = [[8.5, 7, 0], [6.5, 6.5, 0], [7.5, 8, 1], [7, 9, 2], [6.5, 9, 2], [10, 11, 3], [9, 11, 3], [8.5, 10, 3]];
  var ACX = 600, ACY = 108, ARX = 82, ARY = 150, KM = 2.9;
  function ell(t) { return [ACX + ARX * Math.cos(t), ACY + ARY * Math.sin(t)]; }
  /* ívhossz szerinti elhelyezés az ellipszis alsó felén (t = 90° elöl) */
  function atArc(len, side) {
    var t = Math.PI / 2, acc = 0, dt = 0.002, p = ell(t);
    while (acc < len && t > -0.2 && t < Math.PI + 0.2) { t += side * dt; var q = ell(t); acc += Math.sqrt((q[0] - p[0]) * (q[0] - p[0]) + (q[1] - p[1]) * (q[1] - p[1])); p = q; }
    return t;
  }
  var gumD = 'M' + ell(Math.PI + 0.12).map(f).join(' ');
  for (var gt = Math.PI + 0.12; gt >= -0.12; gt -= 0.05) gumD += ' L' + ell(gt).map(f).join(' ');
  var fogazat = '<path d="' + gumD + '" fill="none" stroke="#f0a2ad" stroke-width="40" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>';
  [-1, 1].forEach(function (side) {
    var pos = 0;
    SEQ.forEach(function (s, i) {
      var t = atArc((pos + s[0] / 2) * KM, side); pos += s[0];
      var c = ell(t), col = TYPES[s[2]][1];
      // érintő iránya
      var dx = -ARX * Math.sin(t), dy = ARY * Math.cos(t), rot = Math.atan2(dy, dx) * 180 / Math.PI;
      var w = s[0] * KM * 0.9, h = s[1] * 2.1;
      fogazat += '<g transform="rotate(' + f(rot) + ' ' + f(c[0]) + ' ' + f(c[1]) + ')"' + (i === 7 ? ' opacity=".5"' : '') + '>' +
        '<rect x="' + f(c[0] - w / 2) + '" y="' + f(c[1] - h / 2) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + f(Math.min(w, h) * (s[2] === 0 ? 0.3 : 0.4)) + '" fill="url(#fg-ins)" stroke="' + col + '" stroke-width="2.2"/>' +
        (s[2] >= 2 ? '<path d="M' + f(c[0] - w * 0.3) + ' ' + f(c[1]) + ' L' + f(c[0] + w * 0.3) + ' ' + f(c[1]) + '" stroke="' + col + '" stroke-width="1" opacity=".8"/>' : '') +
        (s[2] === 3 ? '<path d="M' + f(c[0]) + ' ' + f(c[1] - h * 0.3) + ' L' + f(c[0]) + ' ' + f(c[1] + h * 0.3) + '" stroke="' + col + '" stroke-width="1" opacity=".8"/>' : '') + '</g>';
    });
  });
  fogazat += '<g' + NS + '>' + TYPES.map(function (t, i) {
    var y = 104 + i * 22, n = ['8', '4', '8', '12'][i];
    return '<rect x="722" y="' + (y - 10) + '" width="14" height="12" rx="4" fill="url(#fg-ins)" stroke="' + t[1] + '" stroke-width="2.4"/>' + txt(742, y, n + ' ' + t[0], 'lbl', ' font-size="11"');
  }).join('') +
    txt(722, 200, 'összesen 32 fog', 'lbl', ' font-size="11"') +
    txt(722, 218, 'halvány: bölcsességfog', 'lbl-muted', ' font-size="10.5"') +
    txt(722, 240, 'tejfogazat: 20 fog,', 'lbl-muted', ' font-size="10.5"') +
    txt(722, 254, 'kisőrlő nélkül', 'lbl-muted', ' font-size="10.5"') +
    txt(600, 292, 'elöl', 'lbl-muted', ' font-size="10" text-anchor="middle"') + '</g>';

  /* ---------- 13. Tejfog és a maradó fog csírája (inzet) ---------- */
  var tejfog = '<path d="M500 404 C520 396 540 398 560 400 L640 400 C660 398 680 396 700 404 L700 538 L500 538 Z" fill="url(#fg-bone)" stroke="#9c8358" stroke-width="1.6"/>' +
    '<path d="M500 404 C520 396 540 398 560 400 L640 400 C660 398 680 396 700 404 L700 538 L500 538 Z" fill="url(#fg-spong)"' + NS + '/>' +
    '<path d="M500 404 C520 390 548 384 560 376 L640 376 C652 384 680 390 700 404 L700 410 L500 410 Z" fill="url(#fg-gum)" stroke="#a84858" stroke-width="1"/>' +
    // a tejfog: kicsi korona, szétálló, már részben felszívódott gyökerek
    '<path d="M566 380 C562 360 566 346 578 342 C590 340 596 346 600 346 C606 346 612 340 624 342 C636 346 640 360 634 380 L634 392 C640 410 650 424 654 436 L646 438 C636 424 624 412 612 408 L588 408 C576 412 564 424 554 438 L546 436 C550 424 560 410 566 392 Z" fill="url(#fg-enamel)" stroke="#7d8a96" stroke-width="1.2"/>' +
    '<path d="M574 384 C572 366 576 356 584 354 C592 354 596 358 600 358 C606 358 610 354 618 354 C626 356 630 366 628 384 C630 398 620 404 600 404 C580 404 572 398 574 384 Z" fill="url(#fg-dentin)" stroke="#a88a44" stroke-width=".8"/>' +
    '<path d="M588 386 C586 372 592 366 600 368 C608 366 614 372 612 386 Z" fill="url(#fg-pulp)" stroke="#8a2a36" stroke-width=".8"/>' +
    // a maradó fog csírája a csontüregben (még gyökér nélkül)
    '<ellipse cx="600" cy="476" rx="48" ry="42" fill="rgba(255,255,255,.5)" stroke="#9c8358" stroke-width="1.2" stroke-dasharray="4 3"/>' +
    '<path d="M570 496 C564 470 568 448 582 442 C592 438 596 446 600 446 C604 446 608 438 618 442 C632 448 636 470 630 496 Z" fill="url(#fg-enamel)" stroke="#7d8a96" stroke-width="1.2"/>' +
    '<path d="M578 496 C574 474 578 458 588 454 C594 452 597 458 600 458 C603 458 606 452 612 454 C622 458 626 474 622 496 Z" fill="url(#fg-dentin)" stroke="#a88a44" stroke-width=".8"/>' +
    '<path d="M590 496 C588 480 592 470 600 472 C608 470 612 480 610 496 Z" fill="url(#fg-pulp)"/>' +
    '<path d="M600 438 L600 418" stroke="#d63a3a" stroke-width="1.6" stroke-dasharray="3 2"/>' +
    '<g' + NS + '>' + txt(714, 356, 'tejfogak: 20 darab', 'lbl', ' font-size="11"') +
    txt(714, 374, 'az első kb. 6 hónapos', 'lbl-muted', ' font-size="10.5"') +
    txt(714, 388, 'korban bújik elő', 'lbl-muted', ' font-size="10.5"') +
    txt(714, 410, 'fogváltás: kb.', 'lbl-muted', ' font-size="10.5"') +
    txt(714, 424, '6 és 12 éves kor', 'lbl-muted', ' font-size="10.5"') +
    txt(714, 438, 'között', 'lbl-muted', ' font-size="10.5"') +
    txt(714, 462, 'a maradó fog nő,', 'lbl-muted', ' font-size="10.5"') +
    txt(714, 476, 'a tejfog gyökere', 'lbl-muted', ' font-size="10.5"') +
    txt(714, 490, 'felszívódik, és', 'lbl-muted', ' font-size="10.5"') +
    txt(714, 504, 'a tejfog kiesik', 'lbl-muted', ' font-size="10.5"') + '</g>';

  /* ---------- Feliratok ---------- */
  var overlay =
    otx(112, 146, 'zománc', 'end', 10.5) + lead(116, 142, 182, 150) +
    otx(112, 196, 'dentin', 'end', 10.5) + lead(116, 192, 196, 206) +
    otx(112, 240, 'fogkő', 'end', 10.5) + lead(116, 236, 176, 244) +
    otx(84, 300, 'íny', 'end', 10.5) + lead(88, 296, 140, 290) +
    otx(90, 380, 'állcsont', 'end', 10.5) + lead(94, 376, 136, 380) +
    otx(380, 120, 'szuvasodás', 'start', 10.5) + lead(376, 116, 260, 138) +
    otx(380, 96, 'tömés', 'start', 10.5) + lead(376, 92, 312, 118) +
    otx(376, 210, 'fogbél', 'start', 10.5) + lead(372, 206, 300, 214) +
    otx(404, 352, 'cement', 'start', 10.5) + lead(400, 348, 336, 340) +
    otx(404, 410, 'gyökérhártya', 'start', 10.5) + lead(400, 406, 340, 400) +
    otx(404, 470, 'ideg és erek', 'start', 10.5) + lead(400, 466, 316, 486) +
    otx(600, 422, 'tejfog', 'middle', 10) + otx(600, 532, 'maradó fog csírája', 'middle', 10);

  STUDIE.addModel({
    id: 'fog',
    title: 'Az emberi fog és a fogazat',
    icon: '🦷',
    color: '#5b8fd6',
    category: 'Biológia',
    keywords: 'fog fogazat zománc fogzománc dentin fogcsont fogbél pulpa gyökér gyökércsatorna cement gyökérhártya periodontium fogmeder állcsont íny korona fognyak metszőfog szemfog kisőrlő nagyőrlő bölcsességfog tejfog maradó fog fogváltás fogszuvasodás caries lepedék plakk fogkő tömés gyökérkezelés fluorid hidroxiapatit fogorvos fogmosás tooth teeth enamel dentin pulp cementum periodontal ligament caries Fauchard',
    summary: 'A fog kívül a test legkeményebb anyagából, a zománcból áll, alatta a sárgás dentin, legbelül az idegeket és ereket tartalmazó fogbél. A gyökereket a gyökérhártya rostjai rögzítik az állcsont fogmedrében. Gyerekkorban 20 tejfogunk van, ezeket 6 és 12 éves kor között 28–32 maradó fog váltja fel.',
    scale: 'egy nagyőrlő fog kb. 2 cm hosszú (koronával és gyökérrel); a zománc a rágócsücskökön kb. 2–2,5 mm vastag',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A fogaiddal **harapod** és **őrlöd** az ételt – ez az emésztés első lépése. Minden fognak van **koronája** (ezt látod a szádban), **fognyaka** az ínynél és **gyökere**, amely az állcsontban rejtőzik.\n\nA fog több rétegből áll: kívül a nagyon kemény **zománc**, alatta a **dentin** (fogcsont), legbelül pedig a puha **fogbél**, amelyben **idegek és erek** futnak – ezért fáj, ha egy szuvas lyuk eléri. A gyökeret vékony **cement** borítja, és a **gyökérhártya** rostjai rögzítik a **fogmederhez**.\n\nGyerekkorban 20 **tejfogad** van; 6 és 12 éves kor között ezeket felváltják a **maradó fogak** (jobbra). ⚠ A maradó fogaid már nem nőnek újra: naponta kétszer moss fogat fluoridos fogkrémmel, ritkán egyél édességet, és évente kétszer menj fogorvoshoz. Ha egy fogad kitörik vagy kiesik, azonnal szólj egy felnőttnek!',
    parts: [
      {
        id: 'zomanc', z: 6, name: 'Zománc (fogzománc)', svg: zomanc, explode: [0, -26], badge: [202, 124], en: 'enamel', latin: 'enamelum',
        what: 'A zománc a korona kemény, fehéres **külső rétege** – ez a **test legkeményebb anyaga**, keményebb a csontnál is. Szinte csak **ásványi anyagból** áll, ezért bírja a sok évtizednyi rágást. Nincsenek benne élő sejtek és idegek, ezért a zománc **nem fáj** – de azt sem tudja kijavítani a szervezet, ha egyszer megsérült.',
        madeOf: 'Kb. 96%-ban **hidroxiapatit** (kalcium-foszfát kristályok), a többi víz és kevés fehérje. A kristályok hosszú, sűrűn egymás mellé rendezett **zománcprizmákba** állnak össze.',
        how: 'A zománcot a fog fejlődése közben, még az állcsontban, különleges sejtek (zománcképző sejtek, ameloblasztok) rakják le rétegről rétegre. Amikor a fog előbújik, ezek a sejtek már elpusztultak – ezért a zománc később nem tud újranőni.',
        uni: 'A zománc 96 tömeg% ásványi anyag, főleg nem sztöchiometrikus, karbonátot tartalmazó **hidroxiapatit** (`Ca₁₀(PO₄)₆(OH)₂`). A néhány µm vastag prizmák hullámos lefutása (Hunter–Schreger-sávok) akadályozza a repedések terjedését. Savas közegben a kristályok oldódnak (demineralizáció); a kritikus pH hidroxiapatitra kb. 5,5. A fluoridion az OH⁻ helyére beépülve **fluorapatitot** képez, amelynek oldhatósága kisebb (kritikus pH kb. 4,5) – a fluoridos fogkrém hatása ezen alapul.',
        fact: 'A zománc a keménységi skálán kb. 5-ös, mint az apatit ásvány – nem véletlenül: gyakorlatilag ugyanabból az anyagból van.'
      },
      {
        id: 'dentin', z: 3, name: 'Dentin (fogcsont)', svg: dentin, explode: [-8, -8], badge: [282, 160], en: 'dentin', latin: 'dentinum',
        what: 'A zománc alatti **sárgás, kissé rugalmas** réteg adja a fog tömegének nagy részét – a koronában és a gyökérben is. Puhább a zománcnál, ezért ha egy szuvas lyuk eléri, ott **gyorsabban halad**. A dentinben apró **csatornácskák** futnak a fogbél felé; ezek miatt **érzékeny** a fog a hidegre és az édesre, ha a dentin szabaddá válik (pl. visszahúzódott ínynél).',
        madeOf: 'Kb. 70%-ban ásványi anyag (hidroxiapatit), kb. 20%-ban szerves anyag (főleg **kollagén**), a többi víz – összetétele a csonthoz hasonló.',
        how: 'A dentint a fogbél szélén ülő **dentinképző sejtek** (odontoblasztok) termelik egész életünkben, lassan. Erős inger (pl. szuvasodás) hatására védő, „javító” dentint is raknak le a fogbél felé.',
        uni: 'A dentint 1–3 µm átmérőjű **dentintubulusok** járják át, bennük az odontoblasztok nyúlványaival és folyadékkal. A szabaddá vált dentin fájdalomérzékenységét a **hidrodinamikai elmélet** (Brännström) magyarázza: a hideg, a hő vagy az ozmotikus inger a tubulusfolyadékot elmozdítja, és ez ingerli a pulpa szélén lévő idegvégződéseket. Primer, szekunder (élethosszig képződő) és tercier (reparatív) dentint különböztetünk meg.',
        fact: 'Az elefánt agyara valójában egy hatalmasra nőtt metszőfog, és főleg dentinből áll – ezt hívják elefántcsontnak.'
      },
      {
        id: 'pulpa', z: 4, name: 'Fogbél (pulpa)', svg: pulpa, explode: [0, 0], badge: [262, 252], en: 'dental pulp', latin: 'pulpa dentis',
        what: 'A fog belsejében lévő **puha, élő szövet**: a koronában egy kis **kamra**, a gyökérben pedig vékony **gyökércsatornák**. Ide futnak be a fog **erei** és **idegei**. A fogbél táplálja a dentint, és ez érzi a **fájdalmat**. Ha egy szuvas lyuk eléri, a fogbél **begyullad**, és ez erősen fáj – ilyenkor **gyökérkezelés** kell.',
        madeOf: 'Laza kötőszövet, erek, idegrostok, a szélén a dentinképző sejtek sora.',
        how: 'A fogbél a fog fejlődése során a dentin belsejében marad meg; az évek alatt egyre kisebb lesz, mert a dentin befelé vastagodik.',
        uni: 'A pulpa merev falú üregben van, ezért gyulladáskor (**pulpitis**) az ödéma megemeli a szöveti nyomást, összenyomja a vénákat, és ez a fokozódó, lüktető fájdalom oka; súlyos esetben a pulpa elhal (nekrózis). **Gyökérkezelésnél** (endodoncia) a fogorvos eltávolítja a pulpát, a csatornákat kitágítja, fertőtleníti és tömőanyaggal (pl. guttaperchával) hermetikusan lezárja.',
        fact: 'Az idősebb emberek fogai kevésbé érzékenyek, mert a fogbél kamrája az évek alatt összeszűkül.'
      },
      {
        id: 'ideg', z: 5, name: 'Ideg és erek', svg: ideg, explode: [0, 22], badge: [214, 478], en: 'nerve, artery and vein', link: 'agy',
        what: 'A fogat egy **ideg** (sárga), egy **artéria** (piros) és egy **véna** (kék) látja el. A gyökér csúcsán lévő apró **nyíláson** lépnek be a gyökércsatornába, és a fogbélben szétágaznak. Az állkapocsban egy **csatornában** futnak, és innen kap ágat minden alsó fog. Ezért érzéstelenítéskor a fogorvos ennek az idegnek a környékére ad injekciót – utána az ajkad is zsibbad.',
        madeOf: 'Idegrostok, artéria és véna, nyirokerek, kötőszövet.',
        how: 'A fog fejlődésekor az erek és az idegek a gyökérrel együtt nőnek a fogba; a gyökér csúcsán lévő nyílás a gyökér kialakulásának végére szűkül le.',
        uni: 'Az alsó fogakat a **n. alveolaris inferior** (a n. mandibularis, vagyis a háromosztatú ideg – n. trigeminus – harmadik ágának ága) idegzi be, a csatorna a **canalis mandibulae**; a felső fogakat a n. maxillaris ágai. A pulpában főleg Aδ-rostok (éles, gyors fájdalom) és C-rostok (tompa, lüktető fájdalom) vannak – ez magyarázza a kétféle fogfájást.',
        fact: 'A fogbél idegei szinte csak fájdalmat tudnak jelezni – a fog akkor is „fáj”, ha hideg, meleg vagy édes éri.'
      },
      {
        id: 'cement', z: 2, name: 'Cement (gyökércement)', svg: cement, explode: [-14, 10], badge: [342, 300], en: 'cementum', latin: 'cementum',
        what: 'Vékony, csontszerű réteg, amely a **gyökér dentinjét borítja** – ott, ahol a koronán a zománc van. Ebbe kapaszkodnak bele a gyökérhártya rostjai, így a cement köti össze a fogat a rögzítő rendszerrel.',
        madeOf: 'Kb. 45–50%-ban ásványi anyag (hidroxiapatit), a többi kollagén és víz – puhább a dentinnél.',
        how: 'A cementet a gyökér felszínén cementképző sejtek rakják le; a gyökércsúcs környékén egész életen át vékony rétegekben vastagodik.',
        fact: 'A cement rétegei kicsit úgy rakódnak le, mint a fák évgyűrűi – régészek és törvényszéki szakértők ezekből is becsülik egy ember életkorát.'
      },
      {
        id: 'gyokerhartya', z: 1, name: 'Gyökérhártya (fogrögzítő rostok)', svg: gyokerhartya, explode: [-22, 14], badge: [180, 430], en: 'periodontal ligament', latin: 'periodontium',
        what: 'A gyökér és a csont között egy **vékony rost-réteg**: ezek a rostok **függesztik fel** a fogat a fogmederben, mint egy kis hálóban. A fog így nincs mereven a csonthoz nőve, hanem **kicsit rugalmasan** tud mozdulni, ami tompítja a rágás ütéseit. A gyökérhártyában érzékelők is vannak, ezért érzed, ha valami keményre harapsz.',
        madeOf: 'Kollagénrostok kötegei, erek, idegvégződések, sejtek – a réteg mindössze kb. 0,2 mm vastag.',
        how: 'A rostok a fog előbújásával egy időben alakulnak ki, és egész életen át megújulnak; a fogszabályozó készülék is ezt használja ki: tartós, gyenge erővel a fog lassan elvándorol a csontban.',
        uni: 'A fog–csont kapcsolat egy különleges, rostos ízesülés (**gomphosis**). A ferde lefutású rostok (a csontba és a cementbe ágyazott Sharpey-rostok) a rágóerő nagy részét húzóerőként adják át a csontnak. Fogszabályozáskor a nyomott oldalon csontleépítés (oszteoklasztok), a húzott oldalon csontépítés (oszteoblasztok) zajlik – a fog így halad a csontban.',
        fact: 'A fogak egy rágás alatt néhány század millimétert mozdulnak a fogmederben – éppen a gyökérhártya miatt.'
      },
      {
        id: 'iny', z: 7, name: 'Íny', svg: iny, explode: [-16, 0], badge: [150, 288], en: 'gum (gingiva)', latin: 'gingiva',
        what: 'Az íny a **rózsaszín nyálkahártya**, amely körbeöleli a fognyakat és befedi az állcsontot. Szorosan tapad a foghoz, így elzárja a baktériumok útját a gyökér felé. Ha a fognyaknál lepedék vagy fogkő marad, az íny **begyullad**: piros lesz, megduzzad, és fogmosáskor **vérzik** – ez az ínygyulladás.',
        madeOf: 'Többrétegű hám és alatta kötőszövet, sok érrel.',
        how: 'Az íny a fog előbújásakor átszakad a korona fölött, majd a fognyak köré záródik. Gyorsan megújul, a kisebb sérülései néhány nap alatt meggyógyulnak.',
        fact: 'A fogselyem és a fogközkefe azért fontos, mert a fogkefe a fogak közé és az íny alá alig ér be – ott kezdődik a legtöbb ínygyulladás.'
      },
      {
        id: 'allcsont', z: 0, name: 'Állcsont (fogmeder)', svg: allcsont, explode: [0, 26], badge: [372, 460], en: 'jawbone, tooth socket (alveolar bone)', latin: 'processus alveolaris',
        link: 'csontvaz',
        terms: ['anatomia/csont'],
        what: 'A fog gyökerei az állcsont **fogmedreiben** ülnek. Kívül tömör, belül **szivacsos** csontállomány van. Az alsó állkapocsban fut az a **csatorna** is, amelyben a fogak idegei és erei haladnak. Ha egy fog kiesik vagy kihúzzák, a fogmedret néhány hónap alatt új csont tölti ki – és a fog nélküli csontrész lassan **sorvadni** kezd.',
        madeOf: 'Csontszövet: kollagénrostok és hidroxiapatit kristályok, a szivacsos részben vörös csontvelő.',
        how: 'A fogmedrek a fogakkal együtt fejlődnek ki; a fogváltáskor a csont átépül, és a maradó fogaknak új medret ad.',
        uni: 'A processus alveolaris „fogfüggő” csont: fogvesztés után a rágóterhelés hiányában reszorbeálódik. A **fogimplantátum** (titáncsavar) azért tud beépülni, mert a csontsejtek közvetlenül a titán felszínére tapadnak (**osszeointegráció**, Brånemark, 1950–60-as évek) – az implantátum körül nincs gyökérhártya, ezért mereven ül.',
        fact: 'A fogászati implantátum egy kis titáncsavar, amelyre később a műkorona kerül – a csont szorosan hozzánő.'
      },
      {
        id: 'szuvasodas', z: 8, name: 'Lepedék és fogszuvasodás', svg: szuvasodas, explode: [0, -40], badge: [230, 92], en: 'dental plaque and caries',
        lesson: 'biologia/ideg-hormon-emesztes',
        what: 'A fogakon folyton **lepedék** (plakk) képződik: ragacsos réteg, tele **baktériumokkal**. Amikor cukrot eszel, a baktériumok **savat** termelnek belőle, és ez lassan kioldja a zománcot. Ha ez gyakran ismétlődik, lyuk keletkezik – ez a **fogszuvasodás**. A rágófelület mély **barázdái** és a fogak közötti rések a legveszélyesebbek, mert oda nehezen ér be a fogkefe.',
        madeOf: 'A lepedék: baktériumok, nyálfehérjék és ételmaradék ragacsos rétege. A szuvas terület: kioldott, megpuhult, elszíneződött zománc és dentin.',
        how: 'Minden cukros étkezés után kb. 20–30 percig savas a szájban a lepedék. A nyál lassan közömbösíti a savat, és ásványi anyagot épít vissza – ezért számít, **milyen gyakran** eszel édességet, nem csak az, hogy mennyit.',
        uni: 'A szuvasodást főleg a Streptococcus mutans és a laktobacillusok okozzák, amelyek a cukrokból tejsavat erjesztenek. A plakk pH-ja cukorfogyasztás után percek alatt 5,5 alá esik, majd kb. fél–egy óra alatt áll helyre (**Stephan-görbe**). A kezdeti, fehér foltos zománcléziók még visszafordíthatók (remineralizáció fluoriddal); ha a felszín beszakad és kavitáció alakul ki, már tömés kell.',
        fact: 'A fogszuvasodás nem öröklődik: a baktériumok a nyállal terjednek – ezért nem jó ötlet a kisgyerek cumiját „tisztára nyalni”.'
      },
      {
        id: 'tomes', z: 8, name: 'Tömés', svg: tomes, explode: [18, -40], badge: [328, 74], en: 'dental filling (composite)',
        what: 'Ha a szuvasodás már lyukat okozott, a fogorvos **kifúrja** a megpuhult, fertőzött részt, és a helyét **tömőanyaggal** tölti ki. Ma főleg **fogszínű tömést** használnak, amelyet kék fénnyel keményítenek meg; régebben ezüstszínű amalgámtömés is készült. A tömés megállítja a szuvasodást, de az elveszett zománc nem nő vissza.',
        madeOf: 'Kompozit: műgyanta, amelyben apró üveg- vagy kerámiaszemcsék vannak; régebben amalgám (ezüst, ón, réz és higany ötvözete).',
        how: 'A fogorvos érzéstelenít, kifúrja a szuvas részt, a fog felszínét savval „megérdesíti”, ragasztót visz fel, majd rétegenként betölti a kompozitot, és mindegyiket kék fénnyel kikeményíti. Végül csiszolja és fényesíti.',
        uni: 'A kompozit gyanta (pl. Bis-GMA alapú) **fényre induló gyökös polimerizációval** keményedik (kb. 470 nm-es kék fény, kámforkinon fotoiniciátor). A polimerizációs zsugorodás feszültséget kelt a fog és a tömés határán, ezért rétegezve töltik. A zománchoz mikromechanikusan, savas maratás (foszforsav) után kialakuló érdesség révén tapad.',
        fact: 'Az Európai Unióban 2025-től általában már nem szabad új amalgámtömést készíteni – a higany miatt.'
      },
      {
        id: 'fogko', z: 8, name: 'Fogkő', svg: fogko, explode: [-30, 0], badge: [150, 254], en: 'tartar (dental calculus)',
        what: 'Ha a lepedéket nem mosod le, néhány nap alatt a nyál ásványi anyagaitól **megkeményedik** – ez a fogkő. Sárgás vagy barnás, érdes réteg, főleg a **fognyakon** és az alsó metszőfogak belső oldalán. Fogkefével már **nem lehet eltávolítani**, csak a fogorvos vagy a dentálhigiénikus tudja leszedni. Érdes felszínén még több lepedék tapad meg, és ínygyulladást okoz.',
        madeOf: 'Elmeszesedett lepedék: kalcium-foszfát kristályok, elhalt baktériumok, fehérjék.',
        how: 'A fogkő ott keletkezik a legkönnyebben, ahol a nyálmirigyek kivezetőcsövei a szájba nyílnak – az alsó metszőfogak mögött és a felső nagyőrlők külső oldalán.',
        fact: 'A régészek a régi koponyák fogkövében ételmaradékok nyomait is megtalálják – így tudják meg, mit ettek az emberek több ezer éve.'
      },
      {
        id: 'fogazat', z: 0, name: 'A fogazat: fogtípusok', svg: fogazat, explode: [16, -10], badge: [700, 104], en: 'permanent dentition (incisors, canines, premolars, molars)',
        lesson: 'bio-alap/emberi-test-1',
        what: 'A felnőtt fogazatban **32 fog** van, állcsontonként 16. Elöl a vésőszerű **metszőfogak** (8) harapnak, mellettük a hegyes **szemfogak** (4) tépnek, hátul a széles **kisőrlők** (8) és **nagyőrlők** (12) őrölnek. A leghátsó nagyőrlők a **bölcsességfogak**: ezek csak kb. 17–25 éves korban bújnak elő, sokaknál nem is fejlődnek ki, vagy nincs elég helyük.',
        madeOf: 'Minden fog ugyanazokból a rétegekből áll (zománc, dentin, fogbél, cement) – csak az alakjuk és a gyökereik száma különbözik: a metszőfogaknak általában 1, a nagyőrlőknek 2–3 gyökerük van.',
        how: 'A fogak alakja az étrendhez igazodik: a növényevők őrlőfogai szélesek, a ragadozók szemfogai hosszúak. Az ember vegyes táplálkozású, ezért mindegyik típus megvan nála.',
        uni: 'A fogak jelölésére a **FDI-rendszert** használják: az első számjegy a negyedet (1–4: maradó, 5–8: tejfog), a második a fog helyét jelöli a középvonaltól (pl. 11 = jobb felső középső metszőfog, 36 = bal alsó első nagyőrlő). A maradó fogazat képlete negyedenként `2–1–2–3` (metsző–szem–kisőrlő–nagyőrlő), a tejfogazaté `2–1–0–2`.',
        fact: 'A szemfogak gyökere a leghosszabb az emberi fogak közül – ezért ezek maradnak meg a legtovább idős korban is.'
      },
      {
        id: 'tejfog', z: 0, name: 'Tejfog és fogváltás', svg: tejfog, explode: [16, 10], badge: [534, 360], en: 'primary (milk) tooth and permanent tooth germ',
        what: 'A kisgyerekek **20 tejfoga** kb. 6 hónapos kortól 2,5–3 éves korig bújik elő. Már a tejfogak alatt, az állcsontban fejlődnek a **maradó fogak csírái**. Ahogy a maradó fog nő, a tejfog **gyökere felszívódik**, a tejfog meglazul és kiesik – ez a **fogváltás**, kb. 6 és 12 éves kor között. Az első maradó nagyőrlő, a „**hatéves fog**”, a tejfogak mögött bújik elő, és **nem cserélődik**.',
        madeOf: 'Ugyanazok a rétegek, mint a maradó fogon, de a tejfog zománca és dentinje **vékonyabb**, a fogbéle nagyobb – ezért a szuvasodás gyorsabban eléri a fogbelet.',
        how: 'A tejfogak gyökerét különleges sejtek (fogbontó sejtek) lebontják; a koronát végül csak az íny tartja, ezért esik ki szinte magától.',
        fact: 'A tejfogakat is ápolni kell: tartják a helyet a maradó fogaknak, és ha egy tejfog túl korán elvész, a maradó fog ferdén bújhat elő.'
      }
    ],
    uni: {
      text: 'A fog három kemény szövete eltérő eredetű és összetételű: a **zománc** (96% ásványi anyag) a szájhám eredetű ameloblasztok terméke, a **dentin** (kb. 70%) és a **cement** (kb. 45–50%) mezenchimális (velőcsíra-) eredetű sejteké. A zománc sejtmentes és nem regenerálódik; a dentin a pulpa szélén ülő odontoblasztok révén élő, érző szövetként viselkedik (**pulpa–dentin komplex**).\n\n**Rögzítés:** a fogat a gyökérhártya (periodontium) kollagénrostjai rugalmasan függesztik a fogmederbe (gomphosis). Ez tompítja és elosztja a rágóerőt, és lehetővé teszi a fogszabályozást (nyomott oldalon csontleépítés, húzott oldalon csontépítés).\n\n**Fogszuvasodás:** a plakk baktériumai (főleg S. mutans) a szénhidrátokból savat termelnek; a pH 5,5 alá esésekor a hidroxiapatit oldódik. A folyamat a demineralizáció és a nyál általi remineralizáció egyensúlyán múlik – a cukorfogyasztás **gyakorisága** ezért döntő. A fluorid fluorapatitot képez és a remineralizációt segíti.\n\n**Fogazat:** a maradó fogazat képlete negyedenként 2–1–2–3 (32 fog), a tejfogazaté 2–1–0–2 (20 fog). Jelölésük az FDI-rendszer szerint kétjegyű számmal történik.',
      terms: ['anatomia/csont']
    },
    steps: [
      { icon: '🌱', title: '1. A fogcsíra', text: 'A fogak csírái már **születés előtt** kialakulnak az állcsontban: a **zománc** és a **dentin** még a csontban, a fog előbújása előtt képződik.', parts: ['zomanc', 'dentin', 'allcsont'] },
      { icon: '👶', title: '2. Előbújnak a tejfogak', when: 'kb. 6 hónapos kortól', text: 'Az első **tejfogak** átbújnak az **ínyen**; 2,5–3 éves korra mind a 20 kibújik.', parts: ['tejfog', 'iny'] },
      { icon: '🔄', title: '3. Fogváltás', when: 'kb. 6–12 éves kor', text: 'A maradó fog csírája nő, a tejfog gyökere felszívódik, a tejfog kiesik. Közben előbújik a „hatéves” első **nagyőrlő**.', parts: ['tejfog', 'fogazat'] },
      { icon: '⚓', title: '4. A gyökér rögzül', text: 'A gyökér befejezi a növekedését, a **cementbe** és a **csontba** kapaszkodó **gyökérhártya** rostjai rögzítik; az **ideg és erek** a gyökércsúcson lépnek be.', parts: ['cement', 'gyokerhartya', 'allcsont', 'ideg'] },
      { icon: '🍬', title: '5. Lepedék és sav', text: 'A **lepedék** baktériumai a cukorból savat termelnek, ami kioldja a **zománcot**; a meg nem tisztított lepedékből **fogkő** lesz.', parts: ['szuvasodas', 'zomanc', 'fogko'] },
      { icon: '🦷', title: '6. A lyuk eléri a dentint', text: 'A puhább **dentinben** a szuvasodás gyorsabban terjed, és a fog érzékeny lesz. A fogorvos kitisztítja, és **tömést** készít.', parts: ['dentin', 'tomes'] },
      { icon: '⚡', title: '7. Ha a fogbél begyullad', text: 'Ha a szuvasodás eléri a **fogbelet**, az **ideg** begyullad és erősen fáj – ilyenkor **gyökérkezelés** menti meg a fogat.', parts: ['pulpa', 'ideg'] },
      { icon: '🪥', title: '8. Megelőzés', text: 'Napi kétszeri fogmosás fluoridos fogkrémmel, fogselyem, kevés nassolás és évi két fogorvosi vizit védi a **zománcot** és az **ínyt**.', parts: ['zomanc', 'iny'] }
    ],
    history: [
      { year: 'kb. 9000–7500 éve', text: 'A mai Pakisztán területén, **Mehrgarhban** talált őrlőfogakon apró, fúrt lyukak vannak – a fogorvoslás legrégebbi ismert nyomai. Valószínűleg íjjal hajtott, kőhegyű fúróval készültek.' },
      { year: '1728', text: 'Pierre **Fauchard** francia sebész kiadja „A fogsebész” (Le Chirurgien Dentiste) című könyvét: leírja a fogszuvasodást, a tömést és a fogpótlást. Őt tartják a **modern fogorvoslás atyjának**.' },
      { year: '1844', text: 'Horace **Wells** amerikai fogorvos dinitrogén-oxiddal (kéjgázzal) **érzéstelenítve** húzat ki egy fogat – az altatás egyik első kísérlete.' },
      { year: '1896', text: 'Otto **Walkhoff** német fogorvos – két héttel Röntgen bejelentése után – elkészíti az első **fogászati röntgenfelvételt** a saját fogairól, 25 perces megvilágítással.' },
      { year: '1938', text: 'Megjelennek a **nejlonsörtéjű fogkefék**; korábban a fogkefék sörtéje állati szőrből készült.' },
      { year: '1945', text: 'Az amerikai Grand Rapids városában elsőként adnak **fluoridot** az ivóvízhez, hogy csökkentsék a fogszuvasodást.' },
      { year: '1960-as évek', text: 'Elterjednek a **fogszínű kompozit** tömőanyagok és a nagy fordulatszámú, levegővel hajtott fúrók, amelyekkel a kezelés gyorsabb és kevésbé kellemetlen.' }
    ],
    quiz: [
      { q: 'Melyik az emberi test legkeményebb anyaga?', options: ['A fogzománc', 'A combcsont belseje', 'A fogbél', 'A koponya csontja'], answer: 0, explain: 'A zománc kb. 96%-ban ásványi anyag (hidroxiapatit), ezért keményebb minden csontnál.' },
      { q: 'Hány maradó foga van egy felnőttnek a bölcsességfogakkal együtt?', options: ['32', '20', '28', 'kb. 40'], answer: 0, explain: 'Állcsontonként 16, összesen 32 maradó fog van; a 4 bölcsességfog nélkül 28.' },
      { q: 'Melyik fogtípus nincs meg a tejfogazatban?', options: ['A kisőrlő', 'A metszőfog', 'A szemfog', 'A nagyőrlő fog'], answer: 0, explain: 'A 20 tejfog között 8 metsző, 4 szem és 8 nagyőrlő van – kisőrlő nincs. A maradó kisőrlők a tejnagyőrlők helyére nőnek.' },
      { q: 'Mi oldja ki a zománcot a fogszuvasodás során?', options: ['A lepedékbaktériumok savja', 'A túl hideg ételek és italok', 'A fogkefe sörtéinek kopása', 'A túl sok kalcium a nyálban'], answer: 0, explain: 'A lepedék baktériumai a cukorból savat termelnek, és ez oldja ki a zománc ásványi anyagát.' },
      { q: 'A fog melyik részében futnak az idegek és az erek?', options: ['A fogbélben', 'A zománcrétegben', 'A fogkőben', 'A gyökér cementjében'], answer: 0, explain: 'Az ideg és az erek a gyökércsúcson lépnek be, és a fogbélben (pulpában) ágaznak szét. A zománcban nincsenek élő sejtek.' },
      { q: 'Miért van fluorid a legtöbb fogkrémben?', options: ['Savállóbbá teszi a zománcot', 'Tartósan fehérre festi a fogakat', 'Elpusztít minden szájbaktériumot', 'Pótolja a kiesett tejfogakat'], answer: 0, explain: 'A fluorid beépül a zománcba (fluorapatit), amely nehezebben oldódik savban, és segíti a kezdődő károsodás visszaépülését.' },
      { q: 'Mi tartja a fogat a fogmederben?', options: ['A gyökérhártya rostjai', 'Egy vékony ragasztóréteg', 'A fogbél belső nyomása', 'Az íny szoros szorítása'], answer: 0, explain: 'A gyökérhártya kollagénrostjai egyik végükkel a cementbe, a másikkal a csontba kapaszkodnak, és rugalmasan függesztik fel a fogat.' },
      { q: 'A 6 éves kor körül előbújó első nagyőrlő…', options: ['maradó fog, nem cserélődik', 'tejfog, 12 éves korban kiesik', 'bölcsességfog, később kiesik', 'tejfog, 8 éves korban kiesik'], answer: 0, explain: 'A „hatéves fog” a tejfogak mögött, új helyen bújik elő, és már maradó fog – ezért különösen vigyázni kell rá.' }
    ]
  });
})();
