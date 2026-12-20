/* Modell: háztartási varrógép (elektromos, zártöltéses, forgó hurokfogós) – elölnézet, a gépház egyes részei átlátszóan.
 * Balra a fej a tűrúddal, a tűvel, a varrótalppal és a szálemelővel; lent az alaplapban kivágva a hurokfogó és az orsó;
 * az oszlopban a motor és a fogasszíj, jobbra a lendkerék. Jobbra a zártöltés kialakulása négy lépésben és az öltéstípusok.
 * Vázlatos, nem méretarányos rajz. */
(function () {
  var NS = ' pointer-events="none"';
  function f(n) { return (+n).toFixed(1); }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function otx(x, y, s, anchor, size) {
    return '<text class="lbl" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '" style="font-size:' + (size || 11) + 'px;paint-order:stroke;stroke:var(--stage);stroke-width:3px;stroke-linejoin:round"' + NS + '>' + s + '</text>';
  }
  function lead(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#7f8db0" stroke-width="1"' + NS + '/><circle cx="' + x2 + '" cy="' + y2 + '" r="2" fill="#7f8db0"' + NS + '/>'; }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra == null ? ' stroke="#2a2e33" stroke-width="1"' : extra) + '/>'; }
  function screw(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="2.4" fill="#c3ccd5" stroke="#2a2e33" stroke-width=".7"' + NS + '/><path d="M' + (x - 1.6) + ' ' + y + ' L' + (x + 1.6) + ' ' + y + '" stroke="#2a2e33" stroke-width=".6"' + NS + '/>'; }
  /* fogaskerék / fogas szíjtárcsa oldalnézetből */
  function pulley(cx, cy, r, col) {
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + col + '" stroke="#1d2024" stroke-width="1"/>';
    for (var i = 0; i < 12; i++) { var a = i / 12 * 2 * Math.PI; s += '<path d="M' + f(cx + (r - 2) * Math.cos(a)) + ' ' + f(cy + (r - 2) * Math.sin(a)) + ' L' + f(cx + (r + 1.5) * Math.cos(a)) + ' ' + f(cy + (r + 1.5) * Math.sin(a)) + '" stroke="#1d2024" stroke-width="1.6"' + NS + '/>'; }
    return s + '<circle cx="' + cx + '" cy="' + cy + '" r="2.5" fill="#1d2024"' + NS + '/>';
  }

  var NX = 150;                    // a tű tengelye
  var defs = '<defs>' +
    '<linearGradient id="vg-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbf8"/><stop offset=".6" stop-color="#e7e5de"/><stop offset="1" stop-color="#bfbcb2"/></linearGradient>' +
    '<linearGradient id="vg-body2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4f2ec"/><stop offset=".7" stop-color="#dcd9d0"/><stop offset="1" stop-color="#aeaaa0"/></linearGradient>' +
    '<linearGradient id="vg-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d8792"/><stop offset=".4" stop-color="#eef2f6"/><stop offset="1" stop-color="#6b7380"/></linearGradient>' +
    '<linearGradient id="vg-steelv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef2f6"/><stop offset=".6" stop-color="#a9b3be"/><stop offset="1" stop-color="#5d6672"/></linearGradient>' +
    '<linearGradient id="vg-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f46"/><stop offset="1" stop-color="#15181b"/></linearGradient>' +
    '<radialGradient id="vg-hook" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".6" stop-color="#a9b3be"/><stop offset="1" stop-color="#5d6672"/></radialGradient>' +
    '<linearGradient id="vg-accent" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fa0d8"/><stop offset="1" stop-color="#1f6aa0"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér: cím, az öltésképzés betétrajza, öltéstípusok ---------- */
  function frame(x, y, n, title1, title2, body) {
    return '<g' + NS + '><rect x="' + x + '" y="' + y + '" width="120" height="150" rx="8" fill="var(--stage)" stroke="#7f8db0" stroke-width="1"/>' +
      txt(x + 6, y + 15, n + ' ' + title1, 'lbl', ' font-size="10.5"') + txt(x + 6, y + 28, title2, 'lbl-muted', ' font-size="10"') + body + '</g>';
  }
  // közös elemek egy kockán belül: anyag (két réteg), hurokfogó köre, orsó
  function fabric(x, y) { return '<rect x="' + (x + 6) + '" y="' + (y + 62) + '" width="108" height="7" fill="#d9a7c7" stroke="#8a4a72" stroke-width=".6"/><rect x="' + (x + 6) + '" y="' + (y + 69) + '" width="108" height="7" fill="#c78db3" stroke="#8a4a72" stroke-width=".6"/>'; }
  function hookC(x, y) { return '<circle cx="' + (x + 60) + '" cy="' + (y + 112) + '" r="24" fill="none" stroke="#7d8792" stroke-width="5"/><path d="M' + (x + 84) + ' ' + (y + 112) + ' L' + (x + 74) + ' ' + (y + 100) + '" stroke="#5d6672" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="' + (x + 60) + '" cy="' + (y + 112) + '" r="11" fill="#bcd8f2" stroke="#1f6aa0" stroke-width="1.4"/><circle cx="' + (x + 60) + '" cy="' + (y + 112) + '" r="3" fill="#1f6aa0"/>'; }
  function needle(x, y, low) { return '<rect x="' + (x + 58) + '" y="' + (y + 32) + '" width="4" height="' + (low ? 58 : 26) + '" fill="#c3ccd5" stroke="#2a2e33" stroke-width=".6"/><path d="M' + (x + 58) + ' ' + (y + (low ? 90 : 58)) + ' L' + (x + 60) + ' ' + (y + (low ? 96 : 64)) + ' L' + (x + 62) + ' ' + (y + (low ? 90 : 58)) + '" fill="#c3ccd5" stroke="#2a2e33" stroke-width=".6"/>'; }
  var RED = '#d63a3a', BLUE = '#1f6aa0';
  var IX = 604, IY = 58;
  var f1 = frame(IX, IY, '1.', 'A tű leszúr,', 'viszi a felső szálat',
    fabric(IX, IY) + hookC(IX, IY) + needle(IX, IY, true) +
    '<path d="M' + (IX + 56) + ' ' + (IY + 34) + ' L' + (IX + 56) + ' ' + (IY + 86) + ' L' + (IX + 60) + ' ' + (IY + 88) + ' L' + (IX + 64) + ' ' + (IY + 86) + ' L' + (IX + 64) + ' ' + (IY + 34) + '" fill="none" stroke="' + RED + '" stroke-width="1.6"/>' +
    '<path d="M' + (IX + 8) + ' ' + (IY + 73) + ' L' + (IX + 56) + ' ' + (IY + 73) + '" stroke="' + BLUE + '" stroke-width="1.6"/>');
  var f2 = frame(IX + 126, IY, '2.', 'A hurokfogó', 'elkapja a hurkot',
    fabric(IX + 126, IY) + hookC(IX + 126, IY) + needle(IX + 126, IY, true) +
    '<path d="M' + (IX + 182) + ' ' + (IY + 34) + ' L' + (IX + 182) + ' ' + (IY + 84) + ' C' + (IX + 186) + ' ' + (IY + 92) + ' ' + (IX + 200) + ' ' + (IY + 96) + ' ' + (IX + 210) + ' ' + (IY + 104) + ' M' + (IX + 190) + ' ' + (IY + 34) + ' L' + (IX + 190) + ' ' + (IY + 84) + ' C' + (IX + 194) + ' ' + (IY + 88) + ' ' + (IX + 204) + ' ' + (IY + 94) + ' ' + (IX + 210) + ' ' + (IY + 104) + '" fill="none" stroke="' + RED + '" stroke-width="1.6"/>' +
    '<path d="M' + (IX + 134) + ' ' + (IY + 73) + ' L' + (IX + 182) + ' ' + (IY + 73) + '" stroke="' + BLUE + '" stroke-width="1.6"/>');
  var f3 = frame(IX, IY + 156, '3.', 'A hurok körbe-', 'öleli az orsót',
    fabric(IX, IY + 156) + hookC(IX, IY + 156) + needle(IX, IY + 156, false) +
    '<path d="M' + (IX + 58) + ' ' + (IY + 196) + ' L' + (IX + 58) + ' ' + (IY + 234) + ' C' + (IX + 18) + ' ' + (IY + 250) + ' ' + (IX + 22) + ' ' + (IY + 302) + ' ' + (IX + 60) + ' ' + (IY + 304) + ' C' + (IX + 98) + ' ' + (IY + 302) + ' ' + (IX + 102) + ' ' + (IY + 250) + ' ' + (IX + 62) + ' ' + (IY + 234) + ' L' + (IX + 62) + ' ' + (IY + 196) + '" fill="none" stroke="' + RED + '" stroke-width="1.6"/>' +
    '<path d="M' + (IX + 8) + ' ' + (IY + 229) + ' L' + (IX + 56) + ' ' + (IY + 229) + ' L' + (IX + 60) + ' ' + (IY + 260) + '" fill="none" stroke="' + BLUE + '" stroke-width="1.6"/>');
  var st = '';
  for (var k = 0; k < 3; k++) {
    var sx = IX + 140 + k * 30, by = IY + 156;
    st += '<path d="M' + sx + ' ' + (by + 59) + ' L' + (sx + 30) + ' ' + (by + 59) + '" stroke="' + RED + '" stroke-width="2"/>' +
      '<path d="M' + sx + ' ' + (by + 79) + ' L' + (sx + 30) + ' ' + (by + 79) + '" stroke="' + BLUE + '" stroke-width="2"/>' +
      '<path d="M' + (sx + 30) + ' ' + (by + 59) + ' L' + (sx + 30) + ' ' + (by + 69) + '" stroke="' + RED + '" stroke-width="2"/><path d="M' + (sx + 30) + ' ' + (by + 69) + ' L' + (sx + 30) + ' ' + (by + 79) + '" stroke="' + BLUE + '" stroke-width="2"/>' +
      '<circle cx="' + (sx + 30) + '" cy="' + (by + 69) + '" r="2.6" fill="none" stroke="#2a2e33" stroke-width="1"/>';
  }
  var f4 = frame(IX + 126, IY + 156, '4.', 'A szálemelő', 'meghúzza: kész',
    fabric(IX + 126, IY + 156) + st +
    txt(IX + 186, IY + 254, 'a két szál az anyag', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(IX + 186, IY + 266, 'közepén fonódik össze', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(IX + 186, IY + 290, 'piros: felső szál', 'lbl-muted', ' font-size="9.5" text-anchor="middle"') +
    txt(IX + 186, IY + 302, 'kék: orsószál', 'lbl-muted', ' font-size="9.5" text-anchor="middle"'));

  var backdrop = defs +
    txt(14, 24, 'Varrógép – elölnézet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'háztartási, elektromos; a gépház egy része átlátszó', 'lbl-muted') +
    '<rect x="596" y="16" width="258" height="374" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"' + NS + '/>' +
    txt(606, 40, 'Így készül egy öltés (zártöltés)', 'lbl', ' font-size="12"') +
    f1 + f2 + f3 + f4 +
    '<g' + NS + '><rect x="596" y="400" width="258" height="148" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.4"/>' +
    txt(606, 422, 'Öltéstípusok (felülről)', 'lbl', ' font-size="12"') +
    '<path d="M612 446 L842 446" stroke="' + RED + '" stroke-width="2.4" stroke-dasharray="14 5"/>' +
    txt(612, 466, 'egyenes öltés – erős varrat', 'lbl-muted', ' font-size="10.5"') +
    '<path d="M612 494 L624 480 L636 494 L648 480 L660 494 L672 480 L684 494 L696 480 L708 494 L720 480 L732 494 L744 480 L756 494 L768 480 L780 494 L792 480 L804 494 L816 480 L828 494 L840 480" fill="none" stroke="' + RED + '" stroke-width="2"/>' +
    txt(612, 514, 'cikcakk – a tű jobbra-balra lép;', 'lbl-muted', ' font-size="10.5"') +
    txt(612, 528, 'rugalmas anyaghoz, szegély eldolgozásához', 'lbl-muted', ' font-size="10.5"') + '</g>' +
    // asztallap
    '<path d="M14 476 L586 476" stroke="#9a7b55" stroke-width="3"' + NS + '/><path d="M14 480 L586 480" stroke="#c9a77a" stroke-width="4" opacity=".5"' + NS + '/>';

  /* ---------- 14. Gépház: alaplap, oszlop, kar, fej ---------- */
  var vaz =
    // alaplap (a hurokfogó-ablak helyén nyitott)
    '<path d="M40 404 L580 404 L580 466 Q580 474 572 474 L48 474 Q40 474 40 466 Z" fill="url(#vg-body)" stroke="#6b6557" stroke-width="1.4"/>' +
    '<path d="M44 396 L576 396 L580 404 L40 404 Z" fill="#f7f6f2" stroke="#6b6557" stroke-width="1"/>' +
    rect(86, 410, 128, 58, 'rgba(30,34,40,.85)', ' stroke="#2a2e33" stroke-width="1.2" rx="6"') +
    // oszlop és kar
    '<path d="M430 396 L430 150 L196 150 L196 112 Q196 96 212 96 L520 96 Q540 96 540 116 L540 396 Z" fill="url(#vg-body2)" stroke="#6b6557" stroke-width="1.4"/>' +
    '<path d="M206 104 L526 104" stroke="rgba(255,255,255,.85)" stroke-width="3" stroke-linecap="round"' + NS + '/>' +
    '<path d="M196 150 L430 150" stroke="#6b6557" stroke-width="1"' + NS + '/>' +
    // a kar alsó része ívesen az oszlopba fut
    '<path d="M430 150 Q430 170 446 176" fill="none" stroke="#6b6557" stroke-width="1"' + NS + '/>' +
    // fej
    '<path d="M108 112 Q108 96 124 96 L200 96 L200 336 Q200 346 190 346 L118 346 Q108 346 108 336 Z" fill="url(#vg-body2)" stroke="#6b6557" stroke-width="1.4"/>' +
    '<path d="M116 108 L116 330" stroke="rgba(255,255,255,.8)" stroke-width="3"' + NS + '/>' +
    // díszcsík
    rect(196, 132, 234, 8, 'url(#vg-accent)', ' stroke="none"') + rect(108, 132, 92, 8, 'url(#vg-accent)', ' stroke="none"') +
    // szálvezetők a fej tetején
    '<path d="M296 96 L296 86 L304 86" fill="none" stroke="#5d6672" stroke-width="2.4"/>' +
    // talpemelő kar a fej hátoldalán
    '<path d="M200 300 L222 296 L224 304 L200 310 Z" fill="#5d6672" stroke="#2a2e33" stroke-width=".8"/>' +
    screw(122, 330) + screw(186, 330) + screw(470, 380) + screw(520, 380);

  /* ---------- 12. Főtengely, fogasszíj, alsó tengely (átlátszóan) ---------- */
  var tengely = '<g opacity=".9">' +
    '<path d="M150 118 L548 118" stroke="#3a3f46" stroke-width="6" stroke-dasharray="10 3"/>' +
    '<path d="M150 118 L548 118" stroke="#c3ccd5" stroke-width="3"/>' +
    pulley(462, 118, 11, '#7d8792') + pulley(462, 440, 11, '#7d8792') +
    '<path d="M451 118 L451 440 M473 118 L473 440" stroke="#2a2e33" stroke-width="3"/>' +
    '<path d="M451 118 L451 440 M473 118 L473 440" stroke="#5d6672" stroke-width="1.6" stroke-dasharray="2 2"/>' +
    '<path d="M150 440 L462 440" stroke="#3a3f46" stroke-width="6"/>' +
    '<path d="M150 440 L462 440" stroke="#c3ccd5" stroke-width="3"/>' +
    // forgattyú a tűrúdhoz
    '<circle cx="150" cy="118" r="10" fill="#7d8792" stroke="#1d2024" stroke-width="1"/><circle cx="156" cy="124" r="3" fill="#1d2024"/>' +
    '<path d="M156 124 L152 196" stroke="#2a2e33" stroke-width="5" stroke-linecap="round"/><path d="M156 124 L152 196" stroke="#a9b3be" stroke-width="3" stroke-linecap="round"/></g>';

  /* ---------- 11. Motor és pedál ---------- */
  var motor = '<rect x="482" y="290" width="48" height="66" rx="8" fill="url(#vg-dark)" stroke="#000" stroke-width="1"/>' +
    '<path d="M488 300 L524 300 M488 310 L524 310 M488 320 L524 320 M488 330 L524 330 M488 340 L524 340" stroke="#5d6672" stroke-width="1.4"' + NS + '/>' +
    '<circle cx="506" cy="286" r="6" fill="#7d8792" stroke="#1d2024"/>' +
    '<path d="M500 286 L506 140 M512 286 L512 140" stroke="#1d2024" stroke-width="2"/>' +
    '<circle cx="509" cy="140" r="9" fill="#7d8792" stroke="#1d2024"/>' +
    // kábel a pedálhoz
    '<path d="M530 340 C560 360 566 420 560 474 C556 510 520 520 470 522" fill="none" stroke="#1d2024" stroke-width="2.4"/>' +
    '<path d="M380 540 L470 540 L472 528 L392 512 Z" fill="url(#vg-dark)" stroke="#000" stroke-width="1"/>' +
    '<path d="M396 516 L466 530" stroke="#6b7380" stroke-width="2"' + NS + '/>' +
    '<path d="M376 546 L476 546" stroke="#9a7b55" stroke-width="2" opacity=".6"' + NS + '/>';

  /* ---------- 10. Lendkerék ---------- */
  var lendkerek = '<path d="M542 112 Q542 100 552 100 L566 100 Q574 100 574 112 L574 232 Q574 244 566 244 L552 244 Q542 244 542 232 Z" fill="url(#vg-steelv)" stroke="#2a2e33" stroke-width="1.2"/>';
  for (var ly = 108; ly < 240; ly += 6) lendkerek += '<path d="M566 ' + ly + ' L573 ' + ly + '" stroke="#5d6672" stroke-width="1"' + NS + '/>';
  lendkerek += '<path d="M548 108 L548 236" stroke="rgba(255,255,255,.8)" stroke-width="2"' + NS + '/>';

  /* ---------- 13. Cérnatartó tüske és orsózó ---------- */
  var cerna = '<path d="M400 96 L400 52" stroke="#5d6672" stroke-width="3"/>' +
    '<rect x="388" y="58" width="24" height="34" rx="2" fill="#d64545" stroke="#5e1c16" stroke-width="1"/>' +
    '<rect x="384" y="54" width="32" height="6" rx="2" fill="#f2e6c9" stroke="#8a7a52" stroke-width=".8"/><rect x="384" y="90" width="32" height="6" rx="2" fill="#f2e6c9" stroke="#8a7a52" stroke-width=".8"/>';
  for (var cy = 62; cy < 90; cy += 3) cerna += '<path d="M390 ' + cy + ' L410 ' + (cy + 1) + '" stroke="#a82a2a" stroke-width=".7"' + NS + '/>';
  // orsózó: tüske, rajta orsó, ütköző
  cerna += '<path d="M478 96 L478 74" stroke="#5d6672" stroke-width="3"/>' +
    '<rect x="468" y="76" width="20" height="14" rx="2" fill="#bcd8f2" stroke="#1f6aa0" stroke-width="1"/><path d="M470 83 L486 83" stroke="#1f6aa0" stroke-width="3"' + NS + '/>' +
    '<rect x="494" y="84" width="16" height="12" rx="3" fill="#5d6672" stroke="#2a2e33" stroke-width=".8"/>';

  /* ---------- 8. Felső szálfeszítő (tárcsák a fej elején, számozott gombbal) ---------- */
  var feszito = '<circle cx="172" cy="178" r="17" fill="url(#vg-steelv)" stroke="#2a2e33" stroke-width="1.2"/>' +
    '<circle cx="172" cy="178" r="11" fill="#e7e5de" stroke="#5d6672" stroke-width=".8"/>' +
    '<text x="172" y="182" text-anchor="middle" font-family="sans-serif" font-size="10" font-weight="700" fill="#2a2e33"' + NS + '>4</text>' +
    '<path d="M172 160 L172 164" stroke="#d64545" stroke-width="2"' + NS + '/>';

  /* ---------- 9. Szálemelő (a fej oldalán kilógó, fel-le járó kar) ---------- */
  var szalemelo = '<path d="M112 190 L112 236" stroke="#2a2e33" stroke-width="4"/>' +
    '<path d="M148 202 L104 198 Q96 198 96 206 Q96 212 104 212 L150 212 Z" fill="url(#vg-steel)" stroke="#2a2e33" stroke-width="1"/>' +
    '<circle cx="102" cy="205" r="2.6" fill="var(--stage)" stroke="#2a2e33" stroke-width=".8"/>';

  /* ---------- 2. Tűrúd és tűszorító ---------- */
  var turud = rect(NX - 4, 196, 8, 164, 'url(#vg-steel)', ' stroke="#2a2e33" stroke-width="1"') +
    rect(NX - 8, 350, 16, 14, '#7d8792', ' stroke="#2a2e33" stroke-width="1" rx="2"') + screw(NX + 9, 357) +
    // szálvezető a tűrúdon
    '<path d="M' + (NX - 8) + ' 340 L' + (NX - 14) + ' 340 L' + (NX - 14) + ' 346" fill="none" stroke="#5d6672" stroke-width="1.6"/>';

  /* ---------- 1. Tű (a fokkal a hegyénél) ---------- */
  var tu = rect(NX - 3, 364, 6, 10, '#c3ccd5', ' stroke="#2a2e33" stroke-width=".8"') +
    '<path d="M' + (NX - 2) + ' 374 L' + (NX - 1.6) + ' 398 L' + NX + ' 404 L' + (NX + 1.6) + ' 398 L' + (NX + 2) + ' 374 Z" fill="url(#vg-steel)" stroke="#2a2e33" stroke-width=".8"/>' +
    '<ellipse cx="' + NX + '" cy="394" rx="1" ry="2.6" fill="var(--stage)" stroke="#2a2e33" stroke-width=".5"/>';

  /* ---------- a felső szál útja (díszítés: a cérnatartótól a tű fokáig) ---------- */
  var thread = '<path d="M394 58 C360 70 320 80 300 88 L190 94 L190 160 L172 168 L168 190 L102 205 L110 230 L' + (NX - 14) + ' 344 L' + (NX - 1) + ' 394" fill="none" stroke="#d63a3a" stroke-width="1.4" stroke-dasharray="4 2" opacity=".9"' + NS + '/>';

  /* ---------- 3. Varrótalp és talprúd ---------- */
  var talp = rect(170, 340, 6, 36, 'url(#vg-steel)', ' stroke="#2a2e33" stroke-width=".8"') +
    '<path d="M124 380 L184 380 Q190 380 190 386 L190 390 L120 390 Q116 390 118 386 Z" fill="url(#vg-steelv)" stroke="#2a2e33" stroke-width="1"/>' +
    rect(164, 374, 18, 8, '#7d8792', ' stroke="#2a2e33" stroke-width=".8" rx="2"') + screw(173, 378) +
    '<path d="M' + (NX - 5) + ' 381 L' + (NX - 5) + ' 389 M' + (NX + 5) + ' 381 L' + (NX + 5) + ' 389" stroke="#2a2e33" stroke-width=".8"' + NS + '/>';

  /* ---------- anyag a talp alatt (díszítés) ---------- */
  var anyag = '<path d="M60 392 L240 392 L244 396 L56 396 Z" fill="#c78db3" stroke="#8a4a72" stroke-width=".6"' + NS + '/>';

  /* ---------- 4. Tűlap ---------- */
  var tulap = '<path d="M96 396 L216 396 L218 402 L94 402 Z" fill="url(#vg-steel)" stroke="#2a2e33" stroke-width="1"/>' +
    '<path d="M' + (NX - 10) + ' 398 L' + (NX - 24) + ' 398 M' + (NX + 10) + ' 398 L' + (NX + 24) + ' 398" stroke="#2a2e33" stroke-width="1.4"' + NS + '/>' +
    '<path d="M180 398 L186 398 M190 398 L196 398 M200 398 L206 398" stroke="#5d6672" stroke-width="1"' + NS + '/>' + screw(104, 399) + screw(208, 399);

  /* ---------- 5. Anyagtovábbító (fogazott léc a tűlap alatt) ---------- */
  var transzporter = '<path d="M122 412 L178 412 L178 420 L122 420 Z" fill="#7d8792" stroke="#2a2e33" stroke-width="1"/>' +
    '<path d="M124 412 L128 404 L132 412 L136 404 L140 412 M160 412 L164 404 L168 412 L172 404 L176 412" fill="#9aa4ae" stroke="#2a2e33" stroke-width=".8"/>' +
    '<path d="M150 420 L150 428" stroke="#2a2e33" stroke-width="2"/>' +
    // mozgásának jelölése (téglalap alakú pálya)
    '<path d="M196 410 L212 410 L212 418 L196 418 Z" fill="none" stroke="#e0922d" stroke-width="1.2" stroke-dasharray="2 2"' + NS + '/>' +
    '<path d="M196 410 L204 410" stroke="#e0922d" stroke-width="1.6"' + NS + '/>';

  /* ---------- 6. Hurokfogó (forgó) ---------- */
  var hurokfogo = '<circle cx="' + NX + '" cy="446" r="20" fill="url(#vg-hook)" stroke="#2a2e33" stroke-width="1.2"/>' +
    '<path d="M' + (NX + 20) + ' 446 Q' + (NX + 22) + ' 432 ' + (NX + 10) + ' 428" fill="none" stroke="#2a2e33" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M' + (NX + 10) + ' 428 L' + (NX + 4) + ' 427" stroke="#2a2e33" stroke-width="1.6" stroke-linecap="round"/>' +
    '<path d="M' + (NX - 14) + ' 434 A18 18 0 0 1 ' + (NX + 6) + ' 428" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2"' + NS + '/>' +
    '<path d="M' + (NX - 26) + ' 452 A27 27 0 0 0 ' + (NX + 14) + ' 470" fill="none" stroke="#e0922d" stroke-width="1.6"' + NS + '/><path d="M' + (NX + 8) + ' 471 L' + (NX + 15) + ' 470 L' + (NX + 12) + ' 464" fill="none" stroke="#e0922d" stroke-width="1.6"' + NS + '/>';

  /* ---------- 7. Orsó és orsótok ---------- */
  var orso = '<circle cx="' + NX + '" cy="446" r="11" fill="#5d6672" stroke="#1d2024" stroke-width="1"/>' +
    '<circle cx="' + NX + '" cy="446" r="8" fill="#bcd8f2" stroke="#1f6aa0" stroke-width="1"/>' +
    '<circle cx="' + NX + '" cy="446" r="5" fill="#1f6aa0"/><circle cx="' + NX + '" cy="446" r="1.8" fill="#e8eef4"/>' +
    '<path d="M' + (NX + 6) + ' 440 L' + NX + ' 404" stroke="#1f6aa0" stroke-width="1.2" stroke-dasharray="3 2"' + NS + '/>';

  /* ---------- 15. Öltésválasztó tárcsa az oszlopon ---------- */
  var oltes = '<circle cx="486" cy="200" r="28" fill="url(#vg-steelv)" stroke="#2a2e33" stroke-width="1.4"/>' +
    '<circle cx="486" cy="200" r="20" fill="#f4f2ec" stroke="#5d6672" stroke-width="1"/>' +
    '<path d="M474 196 L498 196" stroke="#d64545" stroke-width="2" stroke-dasharray="4 2"' + NS + '/>' +
    '<path d="M474 208 L478 202 L482 208 L486 202 L490 208 L494 202 L498 208" fill="none" stroke="#d64545" stroke-width="1.4"' + NS + '/>' +
    '<path d="M486 172 L486 180" stroke="#2a2e33" stroke-width="3" stroke-linecap="round"' + NS + '/>';

  /* ---------- Feliratok ---------- */
  var overlay = thread +
    otx(90, 206, 'szálemelő', 'end', 10.5) +
    otx(236, 186, 'szálfeszítő', 'start', 10.5) + lead(234, 182, 190, 180) +
    otx(92, 268, 'tűrúd', 'end', 10.5) + lead(96, 264, 146, 264) +
    otx(92, 370, 'tű', 'end', 10.5) + lead(96, 366, 146, 384) +
    otx(236, 362, 'varrótalp', 'start', 10.5) + lead(234, 358, 178, 360) +
    otx(258, 392, 'tűlap', 'start', 10.5) + lead(256, 390, 214, 399) +
    otx(258, 424, 'anyagtovábbító', 'start', 10.5) + lead(256, 420, 180, 416) +
    otx(74, 432, 'hurok-', 'end', 10.5) + otx(74, 445, 'fogó', 'end', 10.5) + lead(78, 438, 128, 446) +
    otx(74, 470, 'orsó', 'end', 10.5) + lead(78, 466, 142, 452) +
    otx(352, 76, 'cérna', 'end', 10.5) +
    otx(526, 66, 'orsózó', 'start', 10.5) + lead(524, 70, 504, 84) +
    otx(250, 112, 'főtengely', 'middle', 10.5) +
    otx(440, 270, 'fogasszíj', 'end', 10.5) + lead(442, 266, 451, 266) +
    otx(552, 300, 'motor', 'start', 10.5) + lead(550, 304, 530, 312) +
    otx(560, 90, 'lendkerék', 'middle', 10.5) +
    otx(372, 530, 'pedál', 'end', 10.5) +
    otx(486, 248, 'öltésválasztó', 'middle', 10.5) +
    otx(300, 462, 'alsó tengely', 'middle', 10.5) +
    '';

  STUDIE.addModel({
    id: 'varrogep',
    title: 'Varrógép',
    icon: '🧵',
    color: '#1f6aa0',
    category: 'Finommechanika',
    keywords: 'varrógép varrás öltés zártöltés láncöltés cikcakk tű tűfok tűrúd varrótalp talprúd tűlap anyagtovábbító transzportőr hurokfogó forgó hurokfogó orsó orsótok orsózó szálfeszítő szálemelő cérna felső szál alsó szál orsószál lendkerék főtengely fogasszíj motor pedál öltésválasztó öltéshossz Howe Singer Thimonnier Wilson Saint sewing machine lockstitch needle bobbin hook feed dogs presser foot take-up lever',
    summary: 'A varrógép két szálból köt öltést: a tű a felső szálat leviszi az anyagon át, alul a forgó hurokfogó elkapja a hurkot, és körbeviszi az orsó körül, így a felső és az alsó (orsó-) szál az anyag közepén összefonódik. Az anyagtovábbító minden öltés után egy kicsit előbbre tolja az anyagot.',
    scale: 'egy háztartási varrógép kb. 40 cm hosszú, 30 cm magas, 6–10 kg; az öltéshossz általában 0–4 mm között állítható',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Kézzel varrva a tűt az egész fonallal együtt mindig átbújtatjuk az anyagon. A **varrógép tűje** ezzel szemben soha nem megy át teljesen: a **foka a hegyénél** van, és csak egy szálhurkot visz le az anyag alá.\n\nAlul a **hurokfogó** elkapja ezt a hurkot, és körbeviszi az **orsó** körül, amelyen a második, alsó szál van. Közben a **szálemelő** felhúzza a felső szálat, és a két szál az anyag közepén **összefonódik** – ez a **zártöltés** (jobbra, négy lépésben). A **varrótalp** az anyagot a **tűlaphoz** szorítja, az **anyagtovábbító** fogazott léce pedig minden öltés után előbbre tolja.\n\nMindezt egyetlen **motor** hajtja a **főtengelyen** és a **fogasszíjon** át, a sebességet a **pedállal** szabályozod. ⚠ Varrás közben az ujjad soha ne legyen a tű előtt vagy alatt, és tűcsere, befűzés vagy takarítás előtt mindig kapcsold ki a gépet!',
    parts: [
      {
        id: 'tu', z: 7, name: 'Tű (foka a hegyénél)', svg: tu, explode: [0, 16], badge: [176, 396], en: 'machine needle',
        what: 'A varrógéptű egyik legfontosabb különlegessége, hogy a **foka a hegye közelében** van – így viszi le a felső szálat az anyagon át. A tű egyik oldalán egy hosszanti **barázda** fut, amelyben a szál szúráskor védetten csúszik. Felső vége, a **tűszár** egyik oldalon lapos, ezért csak egyféleképpen lehet behelyezni. Más tű kell a vékony selyemhez, a farmerhoz és a kötött anyaghoz.',
        madeOf: 'Edzett **acélhuzal**, gyakran krómozott vagy titán-nitriddel bevont felülettel.',
        how: 'A tűket acélhuzalból sajtolják, köszörülik, kilyukasztják a fokot, edzik, majd polírozzák. A tű vastagságát számmal jelölik (pl. 70, 80, 90: minél nagyobb, annál vastagabb).',
        uni: 'A háztartási tűk szabványos rendszere a 130/705 H. A tűfok mögött a hurokfogó felőli oldalon egy **kivágás** (scarf) van, hogy a hurokfogó csőre közel férjen a tűhöz és biztosan elkapja a hurkot. A hegy kialakítása anyagfüggő: kerekített (ball point) hegy a kötött anyagok szemeit szétnyomja, éles hegy a szőtt anyagot átszúrja; a bőrtű vágóéllel vág.',
        fact: 'A tű egy perc varrás alatt több százszor szúr le – a hegye ezért kopik: érdemes néhány varrási óránként kicserélni.'
      },
      {
        id: 'turud', z: 6, name: 'Tűrúd és tűszorító', svg: turud, explode: [0, -24], badge: [126, 300], en: 'needle bar and needle clamp',
        what: 'A fej belsejében egy függőleges **rúd** fel-le jár, alján a **tűszorító** csavarral fogja a tűt. A főtengely egy **forgattyún** keresztül mozgatja: ahogy a tengely egyet fordul, a tűrúd egyszer le, majd fel megy – vagyis **egy fordulat = egy öltés**. Cikcakk öltéskor a tűrúd minden öltésnél kicsit jobbra vagy balra is kilép.',
        madeOf: 'Edzett, köszörült acélrúd, csúszóperselyek, tűszorító csavar.',
        how: 'A tűrúd a fejben két perselyben csúszik, a forgattyús hajtás pontosan meghatározza a tű legalsó helyzetét – ehhez van beállítva a hurokfogó is.',
        uni: 'A forgattyús hajtás miatt a tű mozgása közel szinuszos. A hurokfogó a tű legalsó helyzete után kb. 2–3 mm emelkedésnél ér a tűhöz: ekkor a szál súrlódása miatt a tű mögött egy kis **hurok** nyílik ki, ezt kapja el a hurokfogó csőre. A tű–hurokfogó időzítés (timing) a varrógép-javítás leggyakoribb beállítása.',
        fact: 'Ha a gép kihagy öltéseket, sokszor csak a tű van rosszul behelyezve (fordítva vagy nem ütközésig) – nem a gép rossz.'
      },
      {
        id: 'talp', z: 7, name: 'Varrótalp és talprúd', svg: talp, explode: [26, 16], badge: [208, 340], en: 'presser foot and presser bar',
        what: 'A varrótalp egy rugóval lenyomott **fém talp**, amely az anyagot a **tűlaphoz szorítja**, hogy a tű kihúzásakor ne emelkedjen fel vele. A gép hátulján lévő karral **felemelhető** – így tudod alá tenni az anyagot. A talpak **cserélhetők**: van cipzárvarró, gomblyukvarró, szegővarró és láthatatlan öltésű talp is.',
        madeOf: 'Krómozott acél vagy műanyag talp, acél talprúd, nyomórugó.',
        how: 'A talp a talprúd végére pattintható vagy csavarozható; a rugó erejét vastag anyaghoz kisebbre, vékonyhoz nagyobbra lehet állítani.',
        fact: '⚠ Ha a talpat elfelejted leengedni, a felső szál nem feszül meg, és az anyag alján összegubancolódott szálcsomó („madárfészek”) keletkezik.'
      },
      {
        id: 'tulap', z: 5, name: 'Tűlap', svg: tulap, explode: [0, 20], badge: [234, 404], en: 'needle plate (throat plate)',
        what: 'Az alaplap tetején lévő **fémlap**, amelyen az anyag csúszik. Közepén egy **lyuk** (cikcakkos gépeken széles rés) van a tű számára, mellette **hasítékok**, amelyeken át az anyagtovábbító fogai felbukkannak. A tűlapon **vonalak** mutatják a varrásszélességet, hogy egyenesen tudj varrni.',
        madeOf: 'Polírozott, krómozott acél vagy rozsdamentes acél.',
        how: 'A tűlapot pontosan kivágják és polírozzák, hogy az anyag ne akadjon meg rajta; csavarral rögzítik, és levehető a hurokfogó tisztításához.',
        fact: 'Ha a tű a tűlaphoz ér (pl. rossz talp vagy elhajlott tű miatt), eltörhet – ezért kell mindig a géphez illő tűlapot és talpat használni.'
      },
      {
        id: 'transzporter', z: 4, name: 'Anyagtovábbító (transzportőr)', svg: transzporter, explode: [0, 34], badge: [104, 422], en: 'feed dogs',
        what: 'A tűlap alatt egy **fogazott léc**, amely minden öltés után egy **téglalap alakú pályán** mozog: felbukkan a tűlap fölé, megfogja az anyagot, előre (a géphez képest hátra) **tolja**, lesüllyed, majd visszamegy. Így halad az anyag **magától** – neked csak vezetned kell, nem húznod. Az **öltéshossz** azt állítja, mekkorát tol egyszerre.',
        madeOf: 'Edzett acél fogazott léc, bütykös tengely és emelőkarok.',
        how: 'A mozgást két bütyök adja: az egyik emeli-süllyeszti, a másik előre-hátra tolja a lécet. Hímzéshez és szabadkézi foltvarráshoz az anyagtovábbító lesüllyeszthető.',
        uni: 'Ez az ún. **négymozgásos** anyagtovábbítás (Allen B. Wilson, 1850-es évek). Csúszós vagy több rétegű anyagnál a felső réteg lemarad, mert csak az alsót tolják a fogak – ezért van **felső anyagtovábbító** (kettős továbbító, „walking foot”) is, amely felülről is lépteti az anyagot.',
        fact: 'Hátrafelé varráskor a gép a fogazott léc mozgásának irányát fordítja meg – így lehet a varrat elejét és végét „elvarrni”.'
      },
      {
        id: 'hurokfogo', z: 3, name: 'Hurokfogó (forgó)', svg: hurokfogo, explode: [-30, 38], badge: [190, 452], en: 'rotary hook',
        what: 'A varrógép „titka”: egy **forgó gyűrű**, amelynek **hegyes csőre** van. Amikor a tű a legalsó pontjáról visszaindul, a felső szál egy kis **hurkot** vet; a csőr ezt elkapja, és körbeviszi az **orsótok** körül. Így a felső szál átbújik az alsó szál körül – ettől lesz a két szálból egy **zárt öltés**. A hurokfogót az **alsó tengely** hajtja.',
        madeOf: 'Edzett, finomra köszörült acél vagy (olcsóbb gépekben) részben műanyag gyűrű; a csőrnek nagyon simának kell lennie, hogy ne tépje a szálat.',
        how: 'A háztartási gépekben a hurokfogó általában **vízszintesen** fekszik (felülről betehető orsóval), régebbi és ipari gépekben **függőlegesen** áll.',
        uni: 'A forgó hurokfogó egy öltés alatt általában **két** fordulatot tesz: az első fordulatban viszi körbe a hurkot az orsótok körül, a másodikban a szálemelő kihúzza a hurkot. A billenő (lengő) hurokfogó ehelyett előre-hátra leng. A csőr és a tű közötti hézag mindössze kb. 0,05–0,1 mm.',
        fact: 'A legtöbb régi, lábbal hajtott varrógép (pl. a nagymamák „Singer”-je) még lengő hurokfogós volt – a forgó változat csendesebb és gyorsabb.'
      },
      {
        id: 'orso', z: 4, name: 'Orsó és orsótok (alsó szál)', svg: orso, explode: [-30, 38], badge: [112, 454], en: 'bobbin and bobbin case',
        what: 'Az **orsó** egy kis tekercs, amelyre az **alsó szál** van feltekerve. Az **orsótokban** ül, a hurokfogó közepén – a hurokfogóval együtt **nem forog**, csak az orsó tekeredik le róla. A tokon egy kis **rugó** fékezi az alsó szálat; ennek és a felső szálfeszítőnek az egyensúlyától függ, hogy szép-e az öltés.',
        madeOf: 'Átlátszó műanyag vagy fém orsó; fém vagy műanyag orsótok, kis laprugóval és állítócsavarral.',
        how: 'Az orsót a gép tetején lévő **orsózóval** tekercseled fel ugyanarról a cérnáról. Mindig a géphez való orsótípust használd – egy kicsit más orsó is öltéshibát okoz.',
        fact: 'Egy orsóra csak néhányszor tíz méter cérna fér – hosszú varrásnál ezért az alsó szál fogy el előbb.'
      },
      {
        id: 'feszito', z: 6, name: 'Felső szálfeszítő', svg: feszito, explode: [-10, -16], badge: [196, 214], en: 'upper thread tension (tension discs)',
        what: 'Két kis **tárcsa** között halad a felső szál; a **számozott gombbal** azt állítod, mennyire szorítják. Ha túl laza, a felső szál hurkokban látszik az anyag **alján**; ha túl szoros, az alsó szál húzódik fel az anyag **tetejére**. Jó beállításnál a két szál pont az anyag **közepén** fonódik össze.',
        madeOf: 'Két acéltárcsa, nyomórugó, számozott állítógomb, kis visszahúzó (ellenőrző) rugó.',
        how: 'Amikor felemeled a varrótalpat, a tárcsák **szétnyílnak** – ezért kell befűzéskor a talpat felemelni, hogy a szál a tárcsák közé kerüljön.',
        uni: 'A felső és az alsó szál feszítőereje együtt határozza meg az összefonódás helyét. Gyakorlati beállítás: először az orsótok rugóját állítják be (a tokot a szálnál fogva lógatva épp csak lassan csússzon), majd a felső feszítést hangolják az anyaghoz. A szálemelő és az ellenőrző rugó a hurok kihúzásakor rövid ideig nagyobb húzást ad, ez húzza be a csomót az anyag közepére.',
        fact: 'A legtöbb gépen a „4” körüli szám a középállás – a legtöbb anyaghoz ezen nem is kell változtatni.'
      },
      {
        id: 'szalemelo', z: 6, name: 'Szálemelő', svg: szalemelo, explode: [-24, -10], badge: [100, 230], en: 'thread take-up lever',
        what: 'A fej elején kilógó, **fel-le járó kar** egy lyukkal. Amikor a tű lemegy, a szálemelő lefelé mozdul, és **szálat enged** a huroknak; amikor a hurok megkerülte az orsót, **felrántja** a szálat, és ezzel **meghúzza az öltést**. Befűzéskor a szálnak mindig át kell mennie rajta – ha kimarad, a gép azonnal összegubancolja a cérnát.',
        madeOf: 'Acél kar, amelyet a főtengelyen lévő bütyök vagy forgattyú mozgat.',
        how: 'A szálemelő mozgása pontosan a tű és a hurokfogó mozgásához van hangolva: egy öltés alatt kb. annyi szálat ad le és húz vissza, amennyi a hurokhoz kell.',
        fact: 'Befűzés előtt a lendkerékkel állítsd a szálemelőt a legfelső helyzetébe – így a legkönnyebb befűzni, és a szál sem csúszik ki a tűből.'
      },
      {
        id: 'lendkerek', z: 5, name: 'Lendkerék (kézikerék)', svg: lendkerek, explode: [24, 0], badge: [558, 176], en: 'handwheel',
        what: 'A gép jobb oldalán lévő kerék a **főtengely végén** ül, és a motorral együtt forog. Kézzel is forgathatod – **mindig magad felé** –, hogy lassan, egyetlen öltést varrj, vagy a tűt fel- vagy leengedd. Régi varrógépeken nagy lendkerék segítette a lábbal hajtott gép egyenletes járását.',
        madeOf: 'Fém vagy műanyag kerék recézett peremmel; régebbi gépeken orsózó-kioldó gyűrűvel.',
        how: 'A lendkerék tehetetlensége kiegyenlíti a forgattyús hajtás egyenetlen terhelését, így a gép szúráskor sem lassul le.',
        fact: 'Ha a lendkereket rossz irányba (magadtól el) forgatod, a szál összegubancolódhat a hurokfogóban.'
      },
      {
        id: 'motor', z: 2, name: 'Motor és pedál', svg: motor, explode: [26, 20], badge: [506, 322], en: 'electric motor and foot control', link: 'villanymotor',
        what: 'Egy kis **villanymotor** hajtja a gépet egy szíjon keresztül. A **pedállal** szabályozod a sebességét: minél jobban lenyomod, annál gyorsabban varr. Sok gépen egy csúszkával a legnagyobb sebesség is korlátozható – kezdőknek hasznos.',
        madeOf: 'Kommutátoros vagy elektronikusan vezérelt motor, szíjtárcsa, pedál elektronikus sebességszabályozóval, kábel.',
        how: 'A pedálban régen egy változtatható ellenállás, ma elektronikus szabályozó van. A modern számítógépes gépek motorját mikrovezérlő irányítja, így lassan is nagy erővel szúr át vastag anyagot.',
        fact: 'Az első varrógépeket kézzel tekerték vagy lábbal hajtották (taposóval) – a villanymotor csak a 19. század végén jelent meg rajtuk.'
      },
      {
        id: 'tengely', z: 1, name: 'Főtengely, fogasszíj, alsó tengely', svg: tengely, explode: [0, -30], badge: [330, 104], en: 'main shaft, timing belt and lower (hook) shaft',
        what: 'A kar belsejében fut a **főtengely**: egyik végén a lendkerék, másikon a tűrúdat mozgató forgattyú van. Egy **fogasszíj** viszi át a forgást az alaplapban futó **alsó tengelyre**, amely a hurokfogót forgatja. A fogasszíj azért fogazott, hogy ne csússzon meg: a tűnek és a hurokfogónak minden pillanatban **pontosan együtt** kell mozognia.',
        madeOf: 'Edzett acéltengelyek, csapágyak, fogazott gumi (vagy műanyag) szíj, fogas szíjtárcsák; régebbi gépekben kúpkerekek és függőleges tengely.',
        how: 'Gyártáskor és javításkor a szíjtárcsákat úgy rögzítik a tengelyeken, hogy a hurokfogó csőre pontosan a megfelelő pillanatban érjen a tűhöz.',
        fact: 'Ha a gépet erős ütés éri vagy a tű keményen beakad, a szíj átugorhat egy fogat – ilyenkor a gép nem fog öltést, amíg szerelő be nem állítja.'
      },
      {
        id: 'cerna', z: 5, name: 'Cérnatartó és orsózó', svg: cerna, explode: [0, -26], badge: [438, 66], en: 'spool pin and bobbin winder',
        what: 'A gép tetején egy **tüskére** kerül a cérnatekercs; innen indul a **felső szál** a vezetőkön, a szálfeszítőn és a szálemelőn át a tűig (a piros szaggatott vonal). Mellette az **orsózó**: ha ráteszed az üres orsót és bekapcsolod, a gép felteker rá cérnát az alsó szálhoz, majd egy ütköző magától leállítja, ha megtelt.',
        madeOf: 'Fém vagy műanyag tüske, filc alátét, orsózó tengely kis gumikerékkel és ütközővel.',
        how: 'Orsózás közben a tű általában nem mozog: a lendkerék belső gyűrűjével vagy egy kapcsolóval a tűrúd hajtását le lehet választani.',
        fact: 'Ha a cérnatekercs szálát a tekercs vágása felé vezeted, a szál beakadhat a bevágásba és elszakadhat – ezért vannak tekercssapkák.'
      },
      {
        id: 'vaz', z: 0, name: 'Gépház és öltésválasztó', svg: vaz + oltes, explode: [0, 0], badge: [380, 418], en: 'machine body (bed, pillar, arm, head)',
        what: 'A gépház egy **„C” alakú** váz: lent az **alaplap**, jobbra az **oszlop**, felül a **kar**, balra a **fej**. A kar alatti nyílásba fér az anyag – minél hosszabb a kar, annál nagyobb darabot (pl. paplant) lehet varrni. Az alaplap **elülső része** a legtöbb gépen leszedhető: alatta keskeny „szabadkar” marad, amire a nadrágszárat vagy az ujjat is fel lehet húzni. Az oszlop elején lévő **öltésválasztó** tárcsával az öltés fajtáját (egyenes, cikcakk, gomblyuk), hosszát és szélességét állítod.',
        madeOf: 'Öntött alumínium vagy acél belső váz, kívül műanyag burkolat; az öltésválasztó mögött bütyökcsomag vagy (számítógépes gépen) elektronika.',
        how: 'A fém vázba fúrják a tengelyek csapágyhelyeit; ezek pontos helyzete adja meg, hogy a tű, a hurokfogó és az anyagtovábbító együtt tudjon dolgozni.',
        fact: 'A régi varrógépek váza öntöttvasból készült, és 10–15 kg-ot is nyomott – ezért sokszor ma is működnek.'
      }
    ],
    uni: {
      text: 'A **zártöltés** (lockstitch, ISO 4915 szerint 301-es öltés) két szálból áll: a felső szál hurkát a hurokfogó az orsótok körül vezeti, így a két szál az anyag belsejében hurkolódik össze. Mindkét oldalon egyforma, nem bomlik fel láncszerűen, ezért a háztartási gépek ezt varrják. Az egyszálas **láncöltés** (101) gyors, de egy szál meghúzásával felbomlik; a **szegőgépek** (overlock) több szálból a szélt is körbeöltik.\n\n**Kinematika:** egy főtengely-fordulat alatt (egy öltés) a tű forgattyús hajtással fel-le mozog; a forgó hurokfogó általában 2:1 áttétellel forog; a szálemelő bütykös vagy csuklós mechanizmussal pontosan akkora szálat ad és húz vissza, amekkora a hurokhoz kell; az anyagtovábbító négymozgásos pályát ír le. A hurokfogó csőre akkor éri el a tűt, amikor az a legalsó helyzete után néhány mm-t emelkedett, és a súrlódás miatt a szál hurkot vet.\n\n**Szálfeszítés:** az öltés minőségét a felső és az alsó szál feszítőerejének aránya szabja meg; a varrat szilárdsága a szál szakítószilárdságától, az öltéssűrűségtől és az anyag rétegeinek összenyomásától függ. Ipari gépek percenként több ezer öltést is készítenek.',
      terms: ['mechanika/surlodas']
    },
    steps: [
      { icon: '🧵', title: '1. A felső szál befűzése', text: 'A **cérnatartóról** a szálat a vezetőkön át a **szálfeszítő** tárcsái közé, majd a **szálemelőn** át a **tű** fokába fűzöd (a talp legyen felemelve!).', parts: ['cerna', 'feszito', 'szalemelo', 'tu'] },
      { icon: '🔵', title: '2. Az alsó szál', text: 'Az **orsózóval** feltekercselt **orsót** az orsótokba teszed; a lendkerékkel egy öltést teszel, és a tűvel felhozod az alsó szálat.', parts: ['cerna', 'orso', 'lendkerek'] },
      { icon: '⚙️', title: '3. Öltés kiválasztása', text: 'A **gépház** elején, az **öltésválasztón** beállítod az öltés fajtáját és hosszát; az anyagot a **varrótalp** alá teszed, és leengeded.', parts: ['vaz', 'talp'] },
      { icon: '⬇️', title: '4. A tű leszúr', text: 'A **motor** a **főtengelyen** át lenyomja a **tűrudat**: a **tű** a felső szálat leviszi a **tűlap** nyílásán át.', parts: ['motor', 'tengely', 'turud', 'tu', 'tulap'] },
      { icon: '🪝', title: '5. A hurok elkapása', text: 'A tű visszaindul, a szál hurkot vet; az **alsó tengely** által forgatott **hurokfogó** elkapja, és körbeviszi az **orsó** körül.', parts: ['hurokfogo', 'orso', 'tengely'] },
      { icon: '⬆️', title: '6. Az öltés meghúzása', text: 'A **szálemelő** felrántja a felső szálat; a **szálfeszítő** és az orsótok rugója miatt a két szál az anyag közepén fonódik össze.', parts: ['szalemelo', 'feszito'] },
      { icon: '➡️', title: '7. Továbbítás', text: 'Amíg a tű fent van, az **anyagtovábbító** fogai felbukkannak, és egy öltéshossznyit előretolják az anyagot – kezdődik a következő öltés.', parts: ['transzporter', 'talp'] }
    ],
    history: [
      { year: '1790', text: 'Az angol Thomas **Saint** szabadalmat kap egy cipőkészítő varrógépre – az első ismert varrógép-terv, de nem tudni, valóban megépült-e.' },
      { year: '1830', text: 'A francia szabó, Barthélemy **Thimonnier** szabadalmaztatja egyszálas, láncöltéses gépét, és katonai egyenruhák varrására használja. Szabók, akik féltették a munkájukat, később feldúlják a műhelyét és összetörik a gépeit.' },
      { year: '1846', text: 'Az amerikai Elias **Howe** szabadalmat kap a **zártöltéses** varrógépre, amelynek tűje a hegyénél fűzött. (Walter Hunt már korábban épített hasonlót, de nem szabadalmaztatta.)' },
      { year: '1851', text: 'Isaac **Singer** szabadalmaztatja a függőlegesen szúró tűs, lábbal is hajtható gépét; Howe pert nyer ellene, így Singer licencdíjat fizet. Ugyanebben az évben Allen B. **Wilson** szabadalmaztatja a **forgó hurokfogót**.' },
      { year: '1889', text: 'Megjelennek az első **villanymotoros** háztartási varrógépek (Singer).' },
      { year: '20. század közepe', text: 'Elterjednek a **cikcakköltésű** háztartási gépek, majd a szabadkaros kialakítás és a cserélhető talpak.' },
      { year: '1970–80-as évek', text: 'Megjelennek a mikroprocesszorral vezérelt, **számítógépes varrógépek**, később a hímzőgépek is – ezek több száz öltésmintát tárolnak.' }
    ],
    quiz: [
      { q: 'Hol van a varrógéptű foka?', options: ['A hegyénél', 'A tű tetején, a szárnál', 'A tű közepén', 'Nincs foka, a szál ráragad'], answer: 0, explain: 'A gépi tű foka a hegye közelében van: így csak egy hurkot visz le az anyag alá, a tű maga sosem bújik át.' },
      { q: 'Melyik alkatrész kapja el a felső szál hurkát az anyag alatt?', options: ['A hurokfogó', 'A szálfeszítő', 'A varrótalp', 'A lendkerék tengelye'], answer: 0, explain: 'A forgó hurokfogó csőre elkapja a hurkot, és körbeviszi az orsótok körül – így fonódik össze a két szál.' },
      { q: 'Hány szálból készül a háztartási gépek zártöltése?', options: ['Kettőből', 'Egyből', 'Háromból', 'Négyből, párban'], answer: 0, explain: 'A zártöltéshez egy felső szál (cérnatekercsről) és egy alsó szál (az orsóról) kell.' },
      { q: 'Melyik alkatrész lépteti előre a varrandó darabot minden öltés után?', options: ['Az anyagtovábbító', 'A tű, miközben szúr', 'Maga a varrótalp', 'A cérna húzóereje'], answer: 0, explain: 'A tűlap alatti fogazott léc minden öltés után felbukkan, előretolja az anyagot, majd lesüllyed.' },
      { q: 'Az alsó szál hurkokban az anyag tetején látszik. Mi a legvalószínűbb oka?', options: ['Túl szoros a felső szál', 'Túl nagyra állított öltéshossz', 'Rossz a pedál kábele', 'Túl vékony az anyag'], answer: 0, explain: 'Ha a felső szálat túl erősen fékezi a szálfeszítő, felhúzza az alsó szálat az anyag tetejére. Lazítani kell rajta.' },
      { q: 'Merre kell kézzel forgatni a lendkereket?', options: ['Magad felé', 'Magadtól el', 'Mindegy, merre', 'Csak a motor forgathatja'], answer: 0, explain: 'A lendkereket mindig magad felé forgasd; fordítva a szál összegubancolódhat a hurokfogóban.' },
      { q: 'Mi a szálemelő feladata?', options: ['Meghúzza az öltést', 'Feltekeri a cérnát az orsóra', 'Kiválasztja a cikcakk öltést', 'Lenyomja az anyagot a tűlapra'], answer: 0, explain: 'A szálemelő a hurok megkerülése után felhúzza a felső szálat, így a két szál összehúzódik az anyag közepén.' },
      { q: 'Ki kapott 1846-ban szabadalmat a zártöltéses varrógépre?', options: ['Elias Howe', 'Isaac Singer', 'Thomas Edison', 'James Watt'], answer: 0, explain: 'Elias Howe szabadalma 1846-os; Singer gépe 1851-es, és Howe később pert is nyert ellene.' }
    ]
  });
})();
