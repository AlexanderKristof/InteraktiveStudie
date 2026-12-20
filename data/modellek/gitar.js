/* Modell: acélhúros akusztikus gitár felülnézetben (fejjel balra), a fedőlap alatti X-merevítéssel és a nyakmerevítő
 * rúddal szaggatottan; alatta a hangszekrény keresztmetszete. Balra lent egy tömörtestű elektromos gitár három
 * hangszedővel, jobbra a hangszedő működése közelről, valamint a hangolás és a bundok. Vázlatos, nem méretarányos rajz. */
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
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + f(x2 - h * Math.cos(a - 0.45)) + ' ' + f(y2 - h * Math.sin(a - 0.45)) + ' L' + x2 + ' ' + y2 + ' L' + f(x2 - h * Math.cos(a + 0.45)) + ' ' + f(y2 - h * Math.sin(a + 0.45)) + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 1.8) + '" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  }

  /* ---------- Méretek ---------- */
  var NUT = 96, SAD = 538, L = SAD - NUT;               // menzúra: nyereg → húrláb-nyereg
  var FB_END = 366;                                       // a fogólap vége
  function fretX(n) { return NUT + L * (1 - Math.pow(2, -n / 12)); }
  function fbTop(x) { return 228 - 6 * (x - NUT) / (FB_END - NUT); }
  function fbBot(x) { return 252 + 6 * (x - NUT) / (FB_END - NUT); }
  function sY(i, x) { var a = 230 + i * 4, b = 222 + i * 7.2; return a + (b - a) * (x - NUT) / (SAD - NUT); }  // i. húr y-a
  var BODY = 'M330 200 C336 150 400 130 432 160 C446 172 462 174 476 160 C510 120 606 116 620 240 C606 364 510 360 476 320 C462 306 446 308 432 320 C400 350 336 330 330 280 Z';

  var defs = '<defs>' +
    '<radialGradient id="gt-top" cx="55%" cy="45%" r="65%"><stop offset="0" stop-color="#f7dca4"/><stop offset=".7" stop-color="#e8bd72"/><stop offset="1" stop-color="#b9833a"/></radialGradient>' +
    '<linearGradient id="gt-neck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9783e"/><stop offset=".5" stop-color="#d89a5a"/><stop offset="1" stop-color="#8a5226"/></linearGradient>' +
    '<linearGradient id="gt-fb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2c1c"/><stop offset=".5" stop-color="#5e3a24"/><stop offset="1" stop-color="#2e1a10"/></linearGradient>' +
    '<linearGradient id="gt-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef2f6"/><stop offset=".5" stop-color="#a9b3be"/><stop offset="1" stop-color="#5d6672"/></linearGradient>' +
    '<linearGradient id="gt-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a4f24"/><stop offset=".5" stop-color="#b06a34"/><stop offset="1" stop-color="#6a3a18"/></linearGradient>' +
    '<linearGradient id="gt-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2503b"/><stop offset="1" stop-color="#8e1f14"/></linearGradient>' +
    '<linearGradient id="gt-copper" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a5a22"/><stop offset=".4" stop-color="#e0a060"/><stop offset="1" stop-color="#8a4a18"/></linearGradient>' +
    '<clipPath id="gt-clip"><path d="' + BODY + '"/></clipPath>' +
    '</defs>';

  /* ---------- Háttér: cím, keretek, hangolás ---------- */
  var TUNE = [['E', 'mély E', '82 Hz', '#c0392b'], ['A', 'A', '110 Hz', '#e0922d'], ['D', 'D', '147 Hz', '#c9a227'], ['G', 'G', '196 Hz', '#3aa76d'], ['H', 'H', '247 Hz', '#3a7bd5'], ['e', 'magas e', '330 Hz', '#8e5cc4']];
  var tuneBox = '<g' + NS + '><rect x="642" y="318" width="208" height="230" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"/>' +
    txt(652, 338, 'Hangolás és bundok', 'lbl', ' font-size="12"') +
    TUNE.map(function (t, i) {
      var y = 358 + i * 17;
      return '<path d="M654 ' + (y - 4) + ' L684 ' + (y - 4) + '" stroke="' + t[3] + '" stroke-width="' + f(3.2 - i * 0.4) + '"/>' +
        txt(692, y, t[1], 'lbl', ' font-size="10.5"') + txt(840, y, t[2], 'lbl-muted', ' font-size="10.5" text-anchor="end"');
    }).join('') +
    txt(652, 476, '1 bund = fél hang', 'lbl-muted', ' font-size="10.5"') +
    txt(652, 492, '12. bund: a húr fele rezeg', 'lbl-muted', ' font-size="10.5"') +
    txt(652, 506, '→ oktávval magasabb hang', 'lbl-muted', ' font-size="10.5"') +
    txt(652, 522, '(kétszeres frekvencia)', 'lbl-muted', ' font-size="10.5"') +
    txt(652, 538, 'a bundok egyre sűrűbbek', 'lbl-muted', ' font-size="10.5"') + '</g>';

  /* elektromos gitár (vázlat, háttér): fej, nyak, test, húrláb */
  var EY = 474;
  var electricBody = '<g' + NS + '>' +
    '<path d="M24 ' + (EY - 9) + ' L62 ' + (EY - 6) + ' L62 ' + (EY + 6) + ' L30 ' + (EY + 12) + ' Q22 ' + (EY + 12) + ' 22 ' + (EY + 4) + ' Z" fill="url(#gt-neck)" stroke="#5a3418" stroke-width="1"/>' +
    [30, 38, 46, 54].map(function (x) { return '<circle cx="' + x + '" cy="' + (EY - 11) + '" r="2.4" fill="url(#gt-chrome)" stroke="#2a2e33" stroke-width=".6"/>'; }).join('') +
    '<path d="M62 ' + (EY - 6) + ' L196 ' + (EY - 7) + ' L196 ' + (EY + 7) + ' L62 ' + (EY + 6) + ' Z" fill="url(#gt-fb)" stroke="#2e1a10" stroke-width="1"/>';
  for (var en = 1; en <= 21; en++) { var ex = 62 + 222 * (1 - Math.pow(2, -en / 12)); if (ex < 196) electricBody += '<path d="M' + f(ex) + ' ' + (EY - 6.5) + ' L' + f(ex) + ' ' + (EY + 6.5) + '" stroke="#c3ccd5" stroke-width=".8"/>'; }
  electricBody += '<path d="M186 ' + (EY - 14) + ' C176 ' + (EY - 40) + ' 186 ' + (EY - 58) + ' 204 ' + (EY - 56) + ' C220 ' + (EY - 54) + ' 222 ' + (EY - 36) + ' 236 ' + (EY - 34) + ' C262 ' + (EY - 40) + ' 300 ' + (EY - 52) + ' 308 ' + (EY - 20) + ' C314 ' + (EY + 4) + ' 314 ' + (EY + 24) + ' 300 ' + (EY + 44) + ' C286 ' + (EY + 62) + ' 238 ' + (EY + 56) + ' 216 ' + (EY + 40) + ' C200 ' + (EY + 52) + ' 180 ' + (EY + 48) + ' 186 ' + (EY + 14) + ' Z" fill="url(#gt-red)" stroke="#5a120a" stroke-width="1.4"/>' +
    '<path d="M196 ' + (EY - 7) + ' L196 ' + (EY + 7) + ' L206 ' + (EY + 8) + ' L206 ' + (EY - 8) + ' Z" fill="url(#gt-fb)"/>' +
    '<path d="M200 ' + (EY - 44) + ' C206 ' + (EY - 50) + ' 214 ' + (EY - 48) + ' 218 ' + (EY - 40) + '" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2.4" stroke-linecap="round"/>' +
    '<rect x="278" y="' + (EY - 14) + '" width="10" height="28" rx="2" fill="url(#gt-chrome)" stroke="#2a2e33" stroke-width=".8"/>';
  for (var es = 0; es < 6; es++) { var y1 = EY - 5 + es * 2, y2 = EY - 9 + es * 3.6; electricBody += '<path d="M62 ' + f(y1) + ' L283 ' + f(y2) + '" stroke="#e8e8e8" stroke-width=".6"/>'; }
  electricBody += '</g>';

  var backdrop = defs +
    txt(14, 24, 'Akusztikus és elektromos gitár', 'lbl', ' font-size="16"') +
    txt(14, 42, 'acélhúros akusztikus gitár felülről; szaggatottan a belső részek', 'lbl-muted') +
    // keretek
    '<rect x="14" y="392" width="304" height="156" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(24, 412, 'Elektromos gitár (tömör test)', 'lbl', ' font-size="12"') +
    '<rect x="328" y="392" width="304" height="156" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(338, 412, 'A hangszekrény keresztmetszete', 'lbl', ' font-size="12"') +
    '<rect x="642" y="54" width="208" height="254" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(652, 74, 'A hangszedő közelről', 'lbl', ' font-size="12"') +
    electricBody + tuneBox;

  /* ---------- 7. Fedőlap (a test teteje, koptatólappal) ---------- */
  var fedolap = '<path d="' + BODY + '" fill="url(#gt-top)" stroke="#3a2210" stroke-width="3"/>' +
    '<path d="' + BODY + '" fill="none" stroke="#f4ead6" stroke-width="1.2" transform="translate(0 0)" opacity=".7"' + NS + '/>' +
    // fa erezete
    '<g clip-path="url(#gt-clip)" opacity=".28"' + NS + '>' + [150, 172, 196, 222, 258, 284, 306, 330].map(function (y) { return '<path d="M320 ' + y + ' C420 ' + (y + 3) + ' 520 ' + (y - 3) + ' 630 ' + y + '" fill="none" stroke="#9a6526" stroke-width="1"/>'; }).join('') + '</g>' +
    // koptatólap (teknőcmintás)
    '<path d="M436 268 C452 268 470 282 476 300 C480 316 470 326 452 322 C436 318 426 304 424 290 C422 278 428 268 436 268 Z" fill="#5a2a14" opacity=".8" stroke="#2a1208" stroke-width=".8"/>' +
    '<path d="M440 278 C450 282 460 294 462 306" fill="none" stroke="#a0582c" stroke-width="2" opacity=".6"' + NS + '/>' +
    '<path d="M500 140 C540 128 590 140 606 180" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="3" stroke-linecap="round"' + NS + '/>';

  /* ---------- 8. Merevítők (a fedőlap alatt, X alakban) ---------- */
  var merevito = '<g clip-path="url(#gt-clip)">' +
    '<path d="M436 170 L576 318 M436 310 L576 162" stroke="#7a4a1c" stroke-width="6" stroke-dasharray="7 4" opacity=".55"/>' +
    '<path d="M360 150 L360 330" stroke="#7a4a1c" stroke-width="6" stroke-dasharray="7 4" opacity=".55"/>' +
    '<path d="M556 270 L606 290 M548 286 L596 314" stroke="#7a4a1c" stroke-width="4" stroke-dasharray="6 4" opacity=".5"/>' +
    '<rect x="512" y="200" width="56" height="80" fill="none" stroke="#7a4a1c" stroke-width="2" stroke-dasharray="4 3" opacity=".5"/>' +
    '</g>';

  /* ---------- 6. Hanglyuk és rozetta ---------- */
  var hanglyuk = '<circle cx="402" cy="240" r="40" fill="none" stroke="#3a2210" stroke-width="2.4"/>' +
    '<circle cx="402" cy="240" r="36" fill="none" stroke="#2a7a5a" stroke-width="3" stroke-dasharray="3 2"/>' +
    '<circle cx="402" cy="240" r="33" fill="none" stroke="#f4ead6" stroke-width="1.6"/>' +
    '<circle cx="402" cy="240" r="30" fill="#1a0e06" stroke="#3a2210" stroke-width="1.4"/>' +
    '<path d="M384 222 C392 216 404 214 414 218" fill="none" stroke="#4a2a14" stroke-width="2"' + NS + '/>';

  /* ---------- 9. Húrláb a nyereggel és a húrrögzítő tüskékkel ---------- */
  var hurlab = '<path d="M526 196 Q520 196 520 204 L520 276 Q520 284 526 284 L560 284 Q566 284 566 276 L566 204 Q566 196 560 196 Z" fill="url(#gt-fb)" stroke="#1a0e06" stroke-width="1.2"/>' +
    '<path d="M' + (SAD - 1) + ' 212 L' + (SAD + 2) + ' 268" stroke="#f6f2e6" stroke-width="3" stroke-linecap="round"/>';
  for (var bp = 0; bp < 6; bp++) hurlab += '<circle cx="552" cy="' + f(sY(bp, SAD)) + '" r="3.4" fill="#f6f2e6" stroke="#2a2e33" stroke-width=".8"/>';

  /* ---------- 3. Nyak és fogólap (bundjelölő pöttyökkel) ---------- */
  var fogolap = '<path d="M' + NUT + ' 226 L334 220 L334 260 L' + NUT + ' 254 Z" fill="url(#gt-neck)" stroke="#5a3418" stroke-width="1.2"/>' +
    '<path d="M' + NUT + ' 228 L' + FB_END + ' 222 L' + FB_END + ' 258 L' + NUT + ' 252 Z" fill="url(#gt-fb)" stroke="#1a0e06" stroke-width="1.2"/>';
  [3, 5, 7, 9, 15].forEach(function (n) { var x = (fretX(n) + fretX(n - 1)) / 2; fogolap += '<circle cx="' + f(x) + '" cy="240" r="3" fill="#f4ead6"/>'; });
  var x12 = (fretX(12) + fretX(11)) / 2;
  fogolap += '<circle cx="' + f(x12) + '" cy="233" r="3" fill="#f4ead6"/><circle cx="' + f(x12) + '" cy="247" r="3" fill="#f4ead6"/>';

  /* ---------- 4. Bundok ---------- */
  var bund = '';
  for (var n = 1; n <= 16; n++) { var x = fretX(n); bund += '<path d="M' + f(x) + ' ' + f(fbTop(x) + 0.6) + ' L' + f(x) + ' ' + f(fbBot(x) - 0.6) + '" stroke="#1d2024" stroke-width="2.8"/><path d="M' + f(x) + ' ' + f(fbTop(x) + 0.6) + ' L' + f(x) + ' ' + f(fbBot(x) - 0.6) + '" stroke="url(#gt-chrome)" stroke-width="1.8"/>'; }
  bund += '<text x="' + f(fretX(12) + 2) + '" y="' + f(fbBot(fretX(12)) + 12) + '" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="700" fill="#5a3418"' + NS + '>12</text>';

  /* ---------- 11. Nyakmerevítő rúd (a nyak belsejében) ---------- */
  var rud = '<path d="M' + (NUT + 6) + ' 240 L352 240" stroke="#2a2e33" stroke-width="4.4" stroke-dasharray="9 4" opacity=".85"/>' +
    '<path d="M' + (NUT + 6) + ' 240 L352 240" stroke="#c3ccd5" stroke-width="2.2" stroke-dasharray="9 4"/>' +
    '<path d="M' + (NUT + 1) + ' 236 L' + (NUT + 7) + ' 236 L' + (NUT + 9) + ' 240 L' + (NUT + 7) + ' 244 L' + (NUT + 1) + ' 244 Z" fill="#c9a227" stroke="#5a4a10" stroke-width=".8"/>';

  /* ---------- 2. Nyereg ---------- */
  var nyereg = '<path d="M' + (NUT - 4) + ' 226.6 L' + NUT + ' 226.4 L' + NUT + ' 253.6 L' + (NUT - 4) + ' 253.4 Z" fill="#f6f2e6" stroke="#2a2e33" stroke-width=".8"/>';
  for (var ns = 0; ns < 6; ns++) nyereg += '<path d="M' + (NUT - 4) + ' ' + f(sY(ns, NUT)) + ' L' + NUT + ' ' + f(sY(ns, NUT)) + '" stroke="#8a8a8a" stroke-width="1"' + NS + '/>';

  /* ---------- 1. Fej és hangolókulcsok ---------- */
  var POSTS = [[42, 224], [62, 226], [82, 228], [82, 252], [62, 254], [42, 256]];
  var hangolo = '<path d="M' + (NUT - 4) + ' 226 L32 214 Q20 212 20 224 L20 256 Q20 268 32 266 L' + (NUT - 4) + ' 254 Z" fill="url(#gt-neck)" stroke="#5a3418" stroke-width="1.4"/>' +
    '<path d="M' + (NUT - 4) + ' 228 L34 218 Q26 217 25 226 L25 254 Q26 263 34 262 L' + (NUT - 4) + ' 252 Z" fill="#2a1a10" opacity=".85"/>';
  POSTS.forEach(function (p, i) {
    var up = i < 3, ky = up ? 192 : 288, sy = up ? 212 : 268;
    hangolo += '<rect x="' + (p[0] - 3) + '" y="' + (up ? ky + 8 : sy) + '" width="6" height="' + (up ? sy - ky - 8 : ky - 8 - sy) + '" fill="url(#gt-chrome)" stroke="#2a2e33" stroke-width=".6"/>' +
      '<rect x="' + (p[0] - 7) + '" y="' + (up ? sy : sy - 8) + '" width="14" height="8" rx="2" fill="url(#gt-chrome)" stroke="#2a2e33" stroke-width=".7"/>' +
      '<ellipse cx="' + p[0] + '" cy="' + ky + '" rx="7" ry="9" fill="#f2efe6" stroke="#5d6672" stroke-width="1"/>' +
      '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.2" fill="url(#gt-chrome)" stroke="#2a2e33" stroke-width=".7"/>';
  });

  /* ---------- 5. Húrok ---------- */
  var hur = '';
  for (var i = 0; i < 6; i++) {
    var w = 1.9 - i * 0.26, col = i < 4 ? '#c99a4a' : '#d8dde3';
    // fej: nyergen át a hangolócsapig
    hur += '<path d="M' + POSTS[i][0] + ' ' + POSTS[i][1] + ' L' + NUT + ' ' + f(sY(i, NUT)) + ' L' + SAD + ' ' + f(sY(i, SAD)) + ' L552 ' + f(sY(i, SAD)) + '" fill="none" stroke="#3a2e20" stroke-width="' + f(w + 0.8) + '" stroke-linejoin="round" opacity=".55"/>' +
      '<path d="M' + POSTS[i][0] + ' ' + POSTS[i][1] + ' L' + NUT + ' ' + f(sY(i, NUT)) + ' L' + SAD + ' ' + f(sY(i, SAD)) + ' L552 ' + f(sY(i, SAD)) + '" fill="none" stroke="' + col + '" stroke-width="' + f(w) + '" stroke-linejoin="round"/>';
  }
  // a rezgő húr jelzése a hanglyuk fölött
  hur += '<path d="M372 ' + f(sY(0, 372) - 0.5) + ' Q402 ' + f(sY(0, 402) - 6) + ' 432 ' + f(sY(0, 432) - 0.5) + '" fill="none" stroke="#c99a4a" stroke-width="1" opacity=".6"' + NS + '/>';

  /* ---------- 10. Káva és hát (keresztmetszet) ---------- */
  var kava = '<g transform="translate(0 10)"><path d="M352 436 L612 436 Q622 436 622 446 L622 498 Q622 510 610 512 C540 518 420 518 352 512 Q340 510 340 498 L340 446 Q340 436 352 436 Z" fill="rgba(255,240,210,.35)" stroke="none"/>' +
    // káva (oldalak) és hát
    '<path d="M346 438 L346 500 Q346 510 358 511 C430 516 540 516 606 511 Q616 510 616 500 L616 438" fill="none" stroke="url(#gt-side)" stroke-width="7"/>' +
    '<path d="M346 438 L346 500 Q346 510 358 511 C430 516 540 516 606 511 Q616 510 616 500 L616 438" fill="none" stroke="#3a2210" stroke-width="1" transform="translate(0 4)"' + NS + '/>' +
    // fedőlap a keresztmetszeten (a hanglyuknál megszakítva)
    '<path d="M342 436 L384 436 M424 436 L620 436" stroke="#e8bd72" stroke-width="5"/><path d="M342 436 L384 436 M424 436 L620 436" stroke="#8a5a26" stroke-width="1" transform="translate(0 3)"' + NS + '/>' +
    // merevítők a fedőlap alatt
    '<rect x="440" y="438" width="8" height="10" fill="#b9833a" stroke="#5a3418" stroke-width=".6"/><rect x="490" y="438" width="8" height="10" fill="#b9833a" stroke="#5a3418" stroke-width=".6"/><rect x="560" y="438" width="8" height="8" fill="#b9833a" stroke="#5a3418" stroke-width=".6"/>' +
    // húrláb, húr
    '<rect x="520" y="428" width="24" height="8" rx="2" fill="#3a2214"/><path d="M528 428 L530 422" stroke="#f6f2e6" stroke-width="2.4"/>' +
    '<path d="M346 420 L530 421" stroke="#c99a4a" stroke-width="1.4"/>' +
    // a hanglyukon kiáramló hang
    '<path d="M394 430 Q404 424 414 430 M388 424 Q404 414 420 424" fill="none" stroke="#3a7bd5" stroke-width="1.4"' + NS + '/>' +
    // a fedőlap és a levegő rezgése
    '<path d="M470 472 Q480 466 490 472 Q500 478 510 472 Q520 466 530 472" fill="none" stroke="#3a7bd5" stroke-width="1.2" stroke-dasharray="3 2"' + NS + '/>' +
    txt(480, 492, 'a bezárt levegő is rezeg', 'lbl-muted', ' font-size="10" text-anchor="middle"') +
    txt(480, 530, 'káva (oldal) · hát · fedőlap', 'lbl-muted', ' font-size="10" text-anchor="middle"') + '</g>';

  /* ---------- 12. Hangszedő (az elektromos gitáron + közelről) ---------- */
  var hangszedo = [222, 242, 264].map(function (x) {
    return '<rect x="' + x + '" y="' + (EY - 20) + '" width="11" height="40" rx="4" fill="#f4f2ec" stroke="#2a2e33" stroke-width="1"/>' +
      [0, 1, 2, 3, 4, 5].map(function (k) { return '<circle cx="' + (x + 5.5) + '" cy="' + (EY - 15 + k * 6) + '" r="1.5" fill="#9aa4ae"/>'; }).join('');
  }).join('');
  // közeli nézet: húr, mágnes, tekercs, mezővonalak, kimenő jel
  hangszedo += '<path d="M654 104 L840 104" stroke="#d8dde3" stroke-width="4"/><path d="M654 104 L840 104" stroke="#8a8f96" stroke-width="1"/>' +
    '<path d="M680 104 Q746 92 812 104" fill="none" stroke="#9aa4ae" stroke-width="2" stroke-dasharray="4 3"/>' +
    arrow(746, 88, 746, 80, '#3a7bd5', 1.4) + arrow(746, 112, 746, 120, '#3a7bd5', 1.4) +
    // mezővonalak
    '<path d="M738 132 C700 126 690 180 720 214 M754 132 C792 126 802 180 772 214 M740 132 C720 110 772 110 752 132" fill="none" stroke="#e0922d" stroke-width="1.2" stroke-dasharray="3 3"/>' +
    // mágnes (pólus)
    '<rect x="738" y="132" width="16" height="44" fill="#d64545" stroke="#5e1c16" stroke-width="1"/><rect x="738" y="176" width="16" height="44" fill="#3a64c8" stroke="#1d3d6e" stroke-width="1"/>' +
    '<text x="746" y="148" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#fff"' + NS + '>É</text><text x="746" y="214" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#fff"' + NS + '>D</text>' +
    // tekercs
    '<rect x="716" y="150" width="60" height="52" rx="6" fill="url(#gt-copper)" stroke="#5a2a08" stroke-width="1" opacity=".85"/>';
  for (var ty = 154; ty < 200; ty += 4) hangszedo += '<path d="M718 ' + ty + ' L774 ' + ty + '" stroke="#5a2a08" stroke-width=".7" opacity=".7"' + NS + '/>';
  hangszedo += '<rect x="738" y="150" width="16" height="52" fill="none" stroke="#2a2e33" stroke-width=".6" stroke-dasharray="2 2"' + NS + '/>' +
    '<path d="M720 202 C716 226 700 236 690 248 M772 202 C776 226 790 236 800 248" fill="none" stroke="#b06a34" stroke-width="1.6"/>' +
    '<path d="M692 268 Q704 248 716 268 Q728 288 740 268 Q752 248 764 268 Q776 288 788 268 Q800 248 806 262" fill="none" stroke="#3a7bd5" stroke-width="1.8"/>' +
    txt(746, 296, 'váltakozó feszültség → erősítő', 'lbl-muted', ' font-size="10" text-anchor="middle"');

  /* ---------- 13. Hangerő- és hangszínszabályzó, kapcsoló, kimenet ---------- */
  var elektronika = '<circle cx="270" cy="' + (EY + 30) + '" r="5.5" fill="#f4f2ec" stroke="#2a2e33" stroke-width="1"/><circle cx="286" cy="' + (EY + 22) + '" r="5" fill="#f4f2ec" stroke="#2a2e33" stroke-width="1"/>' +
    '<circle cx="298" cy="' + (EY + 10) + '" r="4.5" fill="#f4f2ec" stroke="#2a2e33" stroke-width="1"/>' +
    '<path d="M252 ' + (EY + 18) + ' L262 ' + (EY + 12) + '" stroke="#2a2e33" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="304" cy="' + (EY + 36) + '" r="4" fill="url(#gt-chrome)" stroke="#2a2e33" stroke-width="1"/>' +
    '<path d="M308 ' + (EY + 38) + ' C316 ' + (EY + 44) + ' 312 ' + (EY + 60) + ' 300 ' + (EY + 64) + '" fill="none" stroke="#1d2024" stroke-width="2.4"/>';

  /* ---------- Feliratok ---------- */
  var overlay =
    otx(48, 150, 'fej, hangolókulcsok', 'start', 10.5) + lead(60, 154, 58, 186) +
    otx(104, 186, 'nyereg', 'start', 10.5) + lead(106, 190, 94, 226) +
    otx(170, 300, 'fogólap a nyakon', 'start', 10.5) + lead(172, 290, 172, 254) +
    otx(236, 196, 'bundok', 'start', 10.5) + lead(250, 200, 262, 226) +
    otx(150, 214, 'húrok', 'end', 10.5) + lead(152, 214, 160, 232) +
    otx(300, 136, 'nyakmerevítő rúd (belül)', 'start', 10.5) + lead(316, 140, 316, 238) +
    otx(392, 120, 'hanglyuk', 'middle', 10.5) + lead(392, 124, 400, 202) +
    otx(560, 108, 'fedőlap', 'start', 10.5) + lead(574, 112, 566, 150) +
    otx(612, 352, 'merevítők', 'end', 10.5) + lead(596, 344, 566, 304) +
    otx(580, 182, 'húrláb', 'start', 10.5) + lead(578, 186, 560, 200) +
    otx(46, 512, 'fej', 'middle', 10) + otx(120, 496, 'nyak', 'middle', 10) +
    otx(228, 536, 'hangszedők', 'middle', 10) +
    otx(312, 540, 'gombok', 'end', 10) +
    otx(696, 96, 'acélhúr', 'end', 10) + otx(660, 140, 'mágnes', 'start', 10) + lead(684, 144, 736, 160) +
    otx(806, 176, 'tekercs', 'start', 10) + lead(804, 172, 778, 172) +
    otx(840, 132, 'mágneses', 'end', 10) + otx(840, 144, 'mező', 'end', 10);

  STUDIE.addModel({
    id: 'gitar',
    title: 'Akusztikus és elektromos gitár',
    icon: '🎸',
    color: '#b9783e',
    category: 'Finommechanika',
    keywords: 'gitár akusztikus gitár elektromos gitár klasszikus gitár húr acélhúr nejlonhúr bund fogólap nyak nyereg fej hangolókulcs hangoló hanglyuk rozetta fedőlap merevítő X-merevítés legyezőmerevítés húrláb káva hát hangszekrény rezonancia nyakmerevítő rúd hangszedő humbucker single coil mágnes tekercs indukció erősítő hangerő hangszín jack menzúra oktáv frekvencia állóhullám felhang Torres Martin Fender Gibson Les Paul guitar fret pickup soundhole bridge truss rod',
    summary: 'A gitár hangját a megpendített húrok rezgése adja. Az akusztikus gitárnál a húrláb a rezgést a vékony fedőlapra viszi, a hangszekrény pedig felerősíti. Az elektromos gitár tömör testén mágneses hangszedők alakítják elektromos jellé a húrok rezgését, amit egy erősítő tesz hangossá. A bundokra lefogott húr rövidebb, ezért magasabban szól.',
    scale: 'egy akusztikus gitár kb. 100–105 cm hosszú, a rezgő húrhossz (menzúra) kb. 63–65 cm; 6 húr, kb. 82–330 Hz-es alaphangokkal üres húron',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Ha megpendítesz egy **húrt**, az másodpercenként sokszor ide-oda rezeg. Egy magában rezgő húr azonban nagyon halk – ezért kell a **hangszekrény**: a **húrláb** a rezgést a vékony **fedőlapra** viszi, ami nagy felületen mozgatja a levegőt, a test belsejében lévő levegő a **hanglyukon** át együtt rezeg vele.\n\nA hang magasságát a húr **hossza**, **feszessége** és **vastagsága** szabja meg. A **hangolókulcsokkal** a feszességet állítod. Ha egy húrt a **fogólapon** lenyomsz, a **bund** lesz a húr új vége: a rezgő rész rövidebb, a hang **magasabb**. Egy bund éppen **fél hang**.\n\nAz **elektromos gitár** teste tömör, magától halk. Rajta **hangszedők** vannak: a rezgő acélhúr a mágneses mezőben elektromos jelet kelt egy tekercsben, ezt egy **erősítő** és hangszóró teszi hangossá. ⚠ Új húr felrakásakor a húr vége éles, és a túlhúzott húr elpattanhat: ne hajolj a húrok fölé hangolás közben, és vigyázz a szemedre!',
    parts: [
      {
        id: 'hangolo', z: 4, name: 'Fej és hangolókulcsok', svg: hangolo, explode: [-24, 0], badge: [30, 300], en: 'headstock and tuning machines',
        what: 'A gitár **fején** ülnek a **hangolókulcsok**. Minden húr egy kis tengely (**csap**) köré tekeredik; a kulcsot elfordítva a csap feltekeri vagy leengedi a húrt. Feszesebb húr → **magasabb** hang, lazább → **mélyebb**. A kulcsban egy **csiga-csigakerék** áttétel van, ezért nagyon finoman lehet hangolni, és a húr nem tekeredik vissza magától.',
        madeOf: 'Fa fej (a nyakkal egy darabban vagy hozzáragasztva), krómozott fém hangolómechanikák csigahajtással, műanyag vagy fém fogantyúval.',
        how: 'A mechanikákat a fej furataiba illesztik és csavarozzák. A fej általában hátrafelé dől a nyakhoz képest, hogy a húrok kellő erővel nyomódjanak a nyeregre.',
        uni: 'A csigahajtás áttétele jellemzően 14:1 vagy 18:1; a csiga önzáró, ezért a húr feszítőereje nem tudja visszaforgatni a kulcsot. A hangmagasság érzékeny a feszítésre: `f ∝ √F`, ezért 1%-os feszítőerő-változás kb. 0,5%-os, azaz kb. 9 centes hangmagasság-változást okoz.',
        fact: 'Az elektronikus csiptetős hangolók a fejre csíptetve a fa rezgéséből „hallják” a hangot – zajos teremben is működnek.'
      },
      {
        id: 'nyereg', z: 6, name: 'Nyereg', svg: nyereg, explode: [-12, 0], badge: [96, 210], en: 'nut',
        what: 'A fej és a fogólap határán lévő kis **léc**, apró vájatokkal. Ez a húrok rezgő részének egyik **vége** (a másik a húrláb nyerge). A vájatok tartják a húrokat a helyükön, egyforma távolságra egymástól, és megfelelő magasságban a fogólap fölött.',
        madeOf: 'Csont, műanyag, grafittal kevert műanyag vagy fém.',
        how: 'A vájatokat finom reszelőkkel kézzel reszelik ki: ha túl mélyek, a húr a bundokon zörög, ha túl magasak, nehéz lefogni az első bundokon.',
        fact: 'Hangoláskor a „pattogó” hang gyakran azt jelzi, hogy a húr beszorul a nyereg vájatába – egy kis grafit (ceruzabél) segít.'
      },
      {
        id: 'fogolap', z: 2, name: 'Nyak és fogólap', svg: fogolap, explode: [0, -24], badge: [210, 270], en: 'neck and fretboard (fingerboard)',
        what: 'A hosszú **nyakra** ragasztott sötét falap a **fogólap**: erre nyomod le az ujjaiddal a húrokat. A **pöttyök** segítenek tájékozódni (3., 5., 7., 9. bund és a 12.-nél dupla pötty, ott kezdődik az oktáv). A nyak a gitár hátulján kényelmesen markolható – ennek vastagsága és formája hangszerenként eltér.',
        madeOf: 'Nyak: juhar, mahagóni vagy más kemény fa; fogólap: rózsafa, ében, juhar vagy hasonló kemény, kopásálló fa; gyöngyház vagy műanyag pöttyök.',
        how: 'A nyakat egy darabból vagy több rétegből ragasztva marják ki; a fogólapot síkra csiszolják, majd enyhén ívesre formázzák, és kivágják benne a bundok helyét.',
        fact: 'A klasszikus gitárok fogólapja lapos és széles, az elektromos gitároké keskenyebb és ívelt – így könnyebb rajta akkordot fogni.'
      },
      {
        id: 'bund', z: 3, name: 'Bundok', svg: bund, explode: [0, -24], badge: [270, 210], en: 'frets',
        lesson: 'enek-zene/hangkozok-skalak',
        what: 'A fogólapba vert **fémpálcikák**. Ha egy húrt két bund között lenyomsz, a húr a következő bundon fekszik fel, és csak onnan a húrlábig rezeg. Minden bund **fél hanggal** emeli a hangot. A **12. bund** pont a húr **felénél** van: ott a hang egy **oktávval** magasabb. A bundok a test felé haladva egyre **sűrűbbek**.',
        madeOf: 'Nikkel-ezüst (réz–nikkel–cink) ötvözet vagy rozsdamentes acél T alakú profil, a fogólapba vájt résekbe préselve.',
        how: 'A bundhuzalt kalapáccsal vagy prés segítségével beütik a résekbe, a végeiket levágják, lereszelik, végül egyforma magasságúra csiszolják és polírozzák.',
        uni: 'A kiegyenlített hangolás miatt minden bund 2^(1/12) ≈ 1,0595-szörösére emeli a frekvenciát, azaz a rezgő hosszt ennyiszeresére rövidíti: az n-edik bund távolsága a nyeregtől `d_n = L·(1 − 2^(−n/12))`, ahol L a menzúra. (Régi gyakorlati szabály: a maradék hossz 1/17,817-ed részét kell lépni.) Lenyomáskor a húr kicsit megfeszül, ezért a húrláb nyerge általában kicsit hátrébb van (kompenzáció), hogy a magas bundokon se legyen hamis a hang.',
        fact: 'Egy 65 cm-es menzúrájú gitáron az első bund kb. 3,6 cm-re van a nyeregtől, a 12. bund pedig pontosan 32,5 cm-re.'
      },
      {
        id: 'hur', z: 8, name: 'Húrok', svg: hur, explode: [0, 0], badge: [484, 212], en: 'strings',
        link: 'zongora',
        lesson: 'fizika/hullamok-feny',
        terms: ['fizika-bsc/allohullam', 'mechanika/szabad-rezges'],
        what: 'A gitáron **6 húr** van, a legmélyebbtől a legmagasabbig: **E, A, D, G, H, e** (jobbra lent). A mély húrok vastagabbak, és **fémhuzallal körbetekertek**, hogy nehezebbek legyenek – a nehezebb húr lassabban rezeg, mélyebben szól. Megpendítve a húr egésze és a részei is rezegnek (**felhangok**): ezek keveréke adja a gitár hangszínét.',
        madeOf: 'Akusztikus gitáron acél (a mélyek bronz vagy foszforbronz tekeréssel), klasszikus gitáron **nejlon** (a mélyek ezüstözött rézzel tekerve), elektromos gitáron nikkelezett vagy rozsdamentes acél.',
        how: 'A húr magja egy kemény acél- vagy nejlonszál; a mély húroknál erre gépek tekerik szorosan a vékony burkolóhuzalt. A húrok idővel kifáradnak és oxidálódnak, ezért néhány havonta cserélni kell őket.',
        uni: 'A megfeszített húr alapfrekvenciája `f₁ = (1/2L)·√(F/μ)`, ahol F a feszítőerő, μ a hosszegységre jutó tömeg. A rögzített végű húron **állóhullámok** alakulnak ki, frekvenciáik f₁ egész számú többszörösei. A pengetés helye meghatározza, mely felhangok erősek: a húr közepén pengetve a páros felhangok hiányoznak (lágy hang), a húrláb közelében a magas felhangok erősek (fényes, éles hang).',
        fact: 'Egy acélhúros akusztikus gitár hat húrja együtt nagyjából 70–80 kg-nyi erővel húzza a nyakat – ezért kell bele merevítő rúd.'
      },
      {
        id: 'hanglyuk', z: 3, name: 'Hanglyuk és rozetta', svg: hanglyuk, explode: [0, 0], badge: [364, 196], en: 'soundhole and rosette',
        what: 'A fedőlapon lévő **kerek nyílás**. A hangszekrényben lévő **levegő** ezen át mozog ki-be, amikor a fedőlap rezeg – ez különösen a **mély hangokat** erősíti. A nyílás körüli díszes gyűrű a **rozetta**: szép, de fontos szerepe is van: erősíti a fedőlap szélét, hogy ne repedjen meg.',
        madeOf: 'A rozetta fa- vagy gyöngyházberakás, műanyag csíkok.',
        how: 'A hanglyukat a fedőlap kivágása előtt körzővágóval vágják ki; a rozetta helyét egy sekély gyűrű alakú horonyba marják, ebbe ragasztják a berakást.',
        uni: 'A test és a hanglyuk **Helmholtz-rezonátort** alkot: a hanglyukban lévő levegő „dugó” tömegként, a bezárt levegő rugóként viselkedik. Rezonanciafrekvenciája `f_H = (c/2π)·√(A/(V·l_eff))`, ahol A a nyílás területe, V a térfogat, l_eff a nyílás effektív hossza – egy akusztikus gitárnál kb. 90–110 Hz, a mély hangok tartományában.',
        fact: 'Ha egy gitár hanglyukát letakarod, a mély hangok sokkal halkabbak lesznek – próbáld ki!'
      },
      {
        id: 'fedolap', z: 0, name: 'Fedőlap', svg: fedolap, explode: [0, 0], badge: [600, 236], en: 'soundboard (top)',
        what: 'A gitár testének **teteje**: egy mindössze kb. **2,5–3 mm vastag** falap. Ez a gitár „hangszórója”: a húrláb átadja neki a húrok rezgését, és nagy felületén ez mozgatja meg a levegőt. Minél könnyebb és rugalmasabb, de mégis erős, annál szebben szól a gitár. Az ütésektől egy vékony **koptatólap** védi a hanglyuk alatt.',
        madeOf: 'Hagyományosan **lucfenyő** vagy **cédrus**: könnyű, de hosszában nagyon merev fa; olcsóbb gitárokon rétegelt lemez (furnér).',
        how: 'Két, egymás tükörképeként kettévágott (egy rönkből származó) deszkát ragasztanak össze középen, így az erezet szimmetrikus. Ezután vékonyra gyalulják és csiszolják; a hangszerész sokszor kopogtatva hallgatja, hogyan „cseng” a lap.',
        fact: 'A tömörfa fedőlapú gitárok hangja az évek alatt kicsit „beérik”, mert a fa lassan szárad és a játéktól is változik.'
      },
      {
        id: 'merevito', z: 1, name: 'Merevítők (X-merevítés)', svg: merevito, explode: [0, 0], badge: [548, 318], en: 'bracing (X-bracing)',
        what: 'A fedőlap **alsó oldalára** ragasztott vékony **faléceket** nem látod, csak a hanglyukon belesve. Ezek tartják meg a vékony lapot a húrok nagy húzóerejével szemben, és alakítják, hogyan rezeg. Az acélhúros gitárokon a merevítők jellemzően **X alakban** keresztezik egymást a hanglyuk és a húrláb között; a klasszikus gitárokon **legyező** alakban állnak.',
        madeOf: 'Lucfenyő vagy más könnyű, merev fa lécek.',
        how: 'A hangszerész a léceket a fedőlapra ragasztja, majd vésővel és csiszolóval vékonyítja és formázza („tapping”: kopogtatással hallgatja, hogyan változik a hang).',
        uni: 'A fedőlap egy bonyolult, anizotróp lemez, sajátrezgés-módusai (pl. a (0,0) „monopól” módus kb. 150–250 Hz körül) határozzák meg a hangszer hangszínét. A merevítők a lemez helyi merevségét és tömegét, ezáltal a módusok frekvenciáit és alakját hangolják. A sajátrezgések Chladni-ábrákkal (homok a rezgetett lapon) láthatóvá tehetők.',
        fact: 'A merevítők elhelyezése a hangszerészek egyik legféltettebb titka – két ugyanúgy kinéző gitár ettől is szólhat egészen másképp.'
      },
      {
        id: 'hurlab', z: 5, name: 'Húrláb és nyereg', svg: hurlab, explode: [18, 0], badge: [584, 210], en: 'bridge and saddle',
        what: 'A fedőlapra ragasztott **sötét falap**: ebben vannak rögzítve a húrok (acélhúros gitáron **tüskékkel**, klasszikus gitáron csomóval). A tetején a fehér **nyereg** a húrok rezgő részének másik **vége**. A húrláb adja át a húrok rezgését a fedőlapnak – ezért a gitár „szívének” is szokták nevezni.',
        madeOf: 'Kemény fa (ében, rózsafa), csont vagy műanyag nyereg, műanyag vagy csont tüskék.',
        how: 'A húrlábat a fedőlap pontos helyére ragasztják (ha rossz helyen van, a gitár hamisan szól); a nyerget a magasságához és a kompenzációhoz ferdén vagy lépcsősen alakítják.',
        fact: 'A nyereg sokszor kicsit ferde: a mély húrok rezgő része egy kicsit hosszabb, hogy a magasabb bundokon is tisztán szóljon a hangszer.'
      },
      {
        id: 'kava', z: 1, name: 'Káva és hát (hangszekrény)', svg: kava, explode: [0, 12], badge: [626, 478], en: 'sides and back (sound box)',
        what: 'A gitár **oldala** (káva) és **hátlapja** a fedőlappal együtt egy üreges dobozt alkot: ez a **hangszekrény**. A bezárt levegő a fedőlappal együtt rezeg, és a hanglyukon át kifelé sugározza a hangot. A hátlap is rezeg, és a hangszer anyaga is befolyásolja a hangszínt.',
        madeOf: 'Kemény fa: rózsafa, mahagóni, juhar vagy diófa; belül a kávát rovátkolt ragasztólécek (bélés) erősítik a fedőlap és a hát illesztésénél.',
        how: 'A kávát vékony falécből nedvesítve, forró hajlítóvassal hajlítják a gitár alakjára, formában rögzítik, majd ráragasztják a fedőlapot és a merevített hátlapot. Végül a széleket szegőléccel zárják le és lakkozzák.',
        fact: 'A gitárlakk nemcsak szép: védi a fát a nedvességtől. A gitárt a hirtelen hőmérséklet- és páratartalom-változás megrepesztheti – nyáron se hagyd a forró autóban!'
      },
      {
        id: 'rud', z: 7, name: 'Nyakmerevítő rúd', svg: rud, explode: [0, 34], badge: [344, 240], en: 'truss rod',
        what: 'A nyak belsejében egy **acélrúd** fut, amit kívülről nem látsz. A húrok nagy húzóereje hajlamos előre görbíteni a nyakat; a rúd ennek ellenáll. Végén egy **anyát** – a fejnél vagy a hanglyukon belül – kulccsal **utána lehet állítani**, ha a nyak a páratartalom vagy a húrcsere miatt kicsit elgörbült.',
        madeOf: 'Acélrúd menetes véggel és anyával, gyakran kettős (két irányba is állítható) kivitelben.',
        how: 'A rudat a nyakba mart vájatba fektetik, mielőtt a fogólapot ráragasztják. Állításkor csak kis lépésekben (negyed fordulatonként) szabad forgatni.',
        uni: 'A rúd egy ívelt csatornában fekszik vagy egyenes, de excentrikusan feszül: meghúzva a nyakra a húrok hajlítónyomatékával ellentétes nyomatékot fejt ki. Kis előre hajlás (relief, néhány tized mm a 7–8. bundnál) kívánatos, hogy a rezgő húr ne érjen a bundokhoz.',
        fact: 'Az állítható nyakmerevítő rudat az 1920-as évek elején egy Gibson-mérnök, Thaddeus McHugh fejlesztette ki.'
      },
      {
        id: 'hangszedo', z: 6, name: 'Hangszedő (elektromos gitár)', svg: hangszedo, explode: [0, -14], badge: [690, 238], en: 'electromagnetic pickup',
        link: 'hangszoro',
        terms: ['fizika-bsc/faraday-indukcio'],
        lesson: 'fiz-alap/elektromossag-feny',
        what: 'A hangszedő egy kis **mágnes**, amely köré vékony rézhuzalból sokezer menetes **tekercs** van tekerve. A **vasból (acélból)** készült húr a mágnes fölött rezeg, és közben megváltoztatja a mágneses mezőt. A változó mágneses mező a tekercsben **váltakozó feszültséget** kelt (**indukció**) – pont olyan ütemben, ahogy a húr rezeg. Ezt a gyenge jelet az **erősítő** erősíti fel. Nejlonhúrral ezért nem működik!',
        madeOf: 'Alnico (alumínium–nikkel–kobalt) vagy kerámia mágnes, több ezer menet hajszálvékony szigetelt rézhuzal, műanyag vagy fém burkolat.',
        how: 'A huzalt géppel tekerik a mágnespólusok köré, majd a tekercset viasszal vagy lakkal itatják át, hogy a menetek ne rezegjenek (különben gerjedne, „sípolna” a gitár).',
        uni: 'A tekercsben indukált feszültség `U = −N·dΦ/dt`, a fluxusváltozás a húr sebességével arányos. Az egytekercses (single coil) hangszedő a hálózati zavarokat (50 Hz-es zúgás) is felfogja. A **humbucker** két tekercse ellentétes tekercselésű és ellentétes mágneses polaritású: a külső zajt kioltják, a húr jelét összeadják (Seth Lover, Gibson, 1955). A hangszedő tekercse kb. néhány H induktivitású, a kábel kapacitásával rezonanciát alkot, ez is formálja a hangszínt.',
        fact: 'A hangszedők helye a hangot is befolyásolja: a nyakhoz közeli lágyabb, a húrlábhoz közeli élesebb hangot ad – ezért van sok gitáron hangszedő-választó kapcsoló.'
      },
      {
        id: 'elektronika', z: 6, name: 'Szabályzók és kimenet', svg: elektronika, explode: [14, 14], badge: [300, 448], en: 'volume and tone controls, selector switch, output jack',
        what: 'Az elektromos gitáron **gombokkal** állítod a **hangerőt** és a **hangszínt** (a magas hangok erősségét), egy **kapcsolóval** azt, melyik hangszedő szóljon. A jel egy **kimeneti aljzaton** (jack) és kábelen át jut az **erősítőbe**, amely egy nagy hangszórót hajt meg.',
        madeOf: 'Potenciométerek, kondenzátor, választókapcsoló, 6,3 mm-es jack aljzat, árnyékolt vezetékek.',
        how: 'Az alkatrészeket a test kimart üregébe vagy a fedőlemezre szerelik és összeforrasztják; az üreget a zaj ellen gyakran vezető festékkel vagy fóliával árnyékolják.',
        fact: 'Az elektromos gitár „torzított” hangját nem a gitár, hanem az erősítő vagy egy effektpedál adja – ezek szándékosan túlvezérlik a jelet.'
      }
    ],
    uni: {
      text: 'A gitár **húrja** két rögzített vége között állóhullámokat alakít ki: `f_n = n·(1/2L)·√(F/μ)`. A hangmagasság tehát a rezgő hossz (L), a feszítőerő (F) és a hosszegységre jutó tömeg (μ) függvénye. A bundok a rezgő hosszt a kiegyenlített hangolás szerint rövidítik: `d_n = L·(1 − 2^(−n/12))`.\n\n**Akusztikus gitár:** a húr maga alig sugároz (kicsi a felülete), ezért a rezgést a húrláb a fedőlapra vezeti. A fedőlap, a hangszekrény bezárt levegője (Helmholtz-rezonancia, kb. 100 Hz) és a hátlap csatolt rezgőrendszert alkot, amelynek frekvenciamenete (formánsai) adja a hangszer jellegzetes hangszínét. A merevítés a lemez sajátrezgéseit hangolja.\n\n**Elektromos gitár:** a tömör test kevéssé csillapítja a húrt, ezért hosszan zeng (sustain). A **mágneses hangszedő** a Faraday-féle indukció elvén működik: a ferromágneses húr rezgése megváltoztatja a mágneskör fluxusát, `U = −N·dΦ/dt`. A humbucker két ellentétes tekercse a külső zajt kioltja. A hangszedő tekercsének induktivitása és a kábel kapacitása egy aluláteresztő rezonanciát (kb. 2–5 kHz) képez.',
      terms: ['fizika-bsc/allohullam', 'fizika-bsc/harmonikus-rezges', 'fizika-bsc/faraday-indukcio', 'mechanika/szabad-rezges']
    },
    steps: [
      { icon: '🎛️', title: '1. Hangolás', text: 'A **hangolókulcsokkal** megfeszíted vagy lazítod a **húrokat**, amíg el nem érik a helyes hangot (E, A, D, G, H, e).', parts: ['hangolo', 'hur'] },
      { icon: '👆', title: '2. Pengetés', text: 'Megpendíted a **húrt**: a **nyereg** és a **húrláb** között rezegni kezd, másodpercenként 82–330-szor (üres húron).', parts: ['hur', 'nyereg', 'hurlab'] },
      { icon: '🎵', title: '3. Lefogás', text: 'A **fogólapon** lenyomod a húrt egy **bund** mögött: a rezgő rész rövidebb, a hang magasabb.', parts: ['fogolap', 'bund'] },
      { icon: '📡', title: '4. A rezgés átadása', text: 'A **húrláb** a rezgést a **fedőlapra** viszi; a **merevítők** tartják és hangolják a vékony lapot.', parts: ['hurlab', 'fedolap', 'merevito'] },
      { icon: '🔊', title: '5. Felerősítés', text: 'A **hangszekrény** levegője együtt rezeg, a hang a **hanglyukon** át erősebben szól.', parts: ['kava', 'hanglyuk'] },
      { icon: '🧲', title: '6. Elektromos gitáron', text: 'A **hangszedő** tekercsében a rezgő acélhúr feszültséget kelt; a jel a **szabályzókon** és a kimeneten át az erősítőbe jut.', parts: ['hangszedo', 'elektronika'] },
      { icon: '🔧', title: '7. Karbantartás', text: 'Húrcsere után, ha a nyak meggörbült, a **nyakmerevítő rúddal** állítható utána – csak kis lépésekben!', parts: ['rud', 'fogolap'] }
    ],
    history: [
      { year: '19. század közepe', text: 'A spanyol hangszerész, Antonio de **Torres** Jurado kialakítja a **klasszikus gitár** mai formáját: nagyobb testet és legyező alakú merevítést ad neki.' },
      { year: '1840–50-es évek', text: 'Az Amerikába kivándorolt C. F. **Martin** műhelye **X alakú merevítést** kezd használni – később ez teszi lehetővé az erősebb acélhúrokat.' },
      { year: '1920-as évek eleje', text: 'Thaddeus **McHugh** (Gibson) kifejleszti az állítható **nyakmerevítő rudat**.' },
      { year: '1932', text: 'Megjelenik a Rickenbacker „**Frying Pan**” („serpenyő”) – az egyik első kereskedelmi forgalomba került elektromos (ölbe fektetett, slide-) gitár, mágneses hangszedővel.' },
      { year: '1947', text: 'Albert **Augustine** Andrés Segovia gitárművésszel együttműködve bemutatja az első **nejlonhúrokat** – addig a klasszikus gitár húrjai bélhúrok voltak.' },
      { year: '1950', text: 'Leo **Fender** cége piacra dobja a Broadcastert (később Telecaster) – az első sorozatban gyártott tömörtestű elektromos gitárok egyikét. 1952-ben megjelenik a Gibson Les Paul, 1954-ben a Fender Stratocaster.' },
      { year: '1955', text: 'Seth **Lover** a Gibsonnál megtervezi a zajkioltó kéttekercses hangszedőt, a **humbuckert**.' }
    ],
    quiz: [
      { q: 'Mit tesz a húrral egy bund, ha a húrt mögötte lenyomják?', options: ['Megrövidíti a rezgő részt', 'Megnöveli a húr feszességét', 'Elnémítja a húr rezgését', 'Vastagabbá teszi a húrt'], answer: 0, explain: 'A lenyomott húr a bundon fekszik fel, így csak a bundtól a húrlábig rezeg: rövidebb rezgő rész, magasabb hang.' },
      { q: 'Hányadik bundnál szól a húr egy oktávval magasabban, mint üresen?', options: ['A 12.-nél', 'Az 5.-nél', 'A 7.-nél', 'Az utolsó bundnál'], answer: 0, explain: 'A 12. bund a húr felénél van: a fele olyan hosszú rezgő rész kétszeres frekvencián, egy oktávval magasabban szól.' },
      { q: 'Mi történik a hanggal, ha egy húrt a hangolókulccsal feszesebbre húznak?', options: ['Magasabb lesz', 'Mélyebb lesz', 'Halkabb lesz', 'Semmi sem változik'], answer: 0, explain: 'A feszesebb húr gyorsabban rezeg, ezért magasabb a hangja.' },
      { q: 'Miért nem működik a mágneses hangszedő nejlonhúrokkal?', options: ['Nem vasból vagy acélból van', 'A nejlon túl puha a pengetéshez', 'A nejlonhúr túl halkan rezeg', 'A nejlon elszigeteli a tekercset'], answer: 0, explain: 'A hangszedő csak akkor kelt feszültséget, ha a rezgő húr megváltoztatja a mágneses mezőt – ehhez acél (vas) húr kell.' },
      { q: 'Melyik rész adja át a húrok rezgését a fedőlapnak?', options: ['A húrláb', 'A nyereg a fejnél', 'A hanglyuk rozettája', 'A hangolókulcsok'], answer: 0, explain: 'A húrok a húrlábban vannak rögzítve, a húrláb pedig a fedőlapra van ragasztva – rajta át jut a rezgés a lapra.' },
      { q: 'Miért vannak a mély húrok fémhuzallal körbetekerve?', options: ['Hogy nehezebbek legyenek', 'Hogy ne rozsdásodjanak meg', 'Hogy jobban csillogjanak', 'Hogy könnyebb legyen hangolni'], answer: 0, explain: 'A nagyobb tömegű húr ugyanakkora feszítés mellett lassabban rezeg, így mélyebb hangot ad, de nem lesz túl merev.' },
      { q: 'Mi a nyakmerevítő rúd feladata?', options: ['Ellenáll a húrok húzásának', 'Ez köti össze a húrokat a testtel', 'Ez vezeti a jelet az erősítőbe', 'Ez rögzíti a bundokat a helyükön'], answer: 0, explain: 'A húrok együtt sok tíz kilogrammnyi erővel húzzák a nyakat; a rúd ennek ellenáll, és állítható is.' },
      { q: 'Melyik a legmélyebb húr a szokásos hangolású gitáron?', options: ['Az E húr (82 Hz)', 'Az A húr (110 Hz)', 'A G húr (196 Hz)', 'A H húr (kb. 247 Hz)'], answer: 0, explain: 'A szokásos hangolás mélyről magasra: E, A, D, G, H, e – a mély E alaphangja kb. 82 Hz.' }
    ]
  });
})();
