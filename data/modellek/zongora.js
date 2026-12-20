/* Modell: hangversenyzongora (szárnyas zongora) vázlatos hosszmetszete – balra a billentyűzet, jobbra a farok; a fedél nyitva.
 * A káva felvágva: látszik a szegtőke a hangolószegekkel, az öntöttvas keret, a húr, a húrláb és a rezonánsfenék
 * a bordákkal. Jobbra a kalapácsmechanika (kettős kiváltású, ismétlő mechanika) nagyítva. Nem méretarányos rajz. */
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
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + f(x2 - h * Math.cos(a - 0.45)) + ' ' + f(y2 - h * Math.sin(a - 0.45)) + ' L' + x2 + ' ' + y2 + ' L' + f(x2 - h * Math.cos(a + 0.45)) + ' ' + f(y2 - h * Math.sin(a + 0.45)) + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  }
  function pivot(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="3.2" fill="#c9d0d8" stroke="#2a2e33" stroke-width="1"/>'; }

  var defs = '<defs>' +
    '<linearGradient id="zg-black" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4f57"/><stop offset=".35" stop-color="#1b1d21"/><stop offset="1" stop-color="#050607"/></linearGradient>' +
    '<linearGradient id="zg-lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6069"/><stop offset=".5" stop-color="#1b1d21"/><stop offset="1" stop-color="#08090a"/></linearGradient>' +
    '<linearGradient id="zg-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dc8a"/><stop offset=".5" stop-color="#d4a83a"/><stop offset="1" stop-color="#8e6a14"/></linearGradient>' +
    '<linearGradient id="zg-spruce" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3dfb0"/><stop offset=".5" stop-color="#e8cc8e"/><stop offset="1" stop-color="#d8b670"/></linearGradient>' +
    '<linearGradient id="zg-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c99a62"/><stop offset="1" stop-color="#8a5f30"/></linearGradient>' +
    '<linearGradient id="zg-inner" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5e4128"/><stop offset="1" stop-color="#3a2716"/></linearGradient>' +
    '<linearGradient id="zg-felt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#d9c79a"/></linearGradient>' +
    '<linearGradient id="zg-ivory" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9dde2"/></linearGradient>' +
    '</defs>';

  /* ---------- Háttér ---------- */
  var backdrop = defs +
    txt(14, 24, 'Hangversenyzongora – hosszmetszet', 'lbl', ' font-size="16"') +
    txt(14, 42, 'balra a billentyűzet, jobbra a farok; a fedél nyitva', 'lbl-muted') +
    '<path d="M0 452 L566 452" stroke="#8a7656" stroke-width="2" opacity=".7"' + NS + '/>' +
    '<rect x="572" y="56" width="278" height="404" rx="12" fill="rgba(127,141,176,.10)" stroke="#7f8db0" stroke-width="1.6"' + NS + '/>' +
    txt(584, 76, 'Kalapácsmechanika – nagyítva', 'lbl', ' font-size="12"') +
    txt(584, 92, 'egyetlen billentyű és húr', 'lbl-muted', ' font-size="10.5"') +
    '<circle cx="186" cy="240" r="16" fill="none" stroke="#7f8db0" stroke-width="1.4" stroke-dasharray="3 2"' + NS + '/>' +
    '<path d="M201 234 L572 120 M200 250 L572 440" stroke="#7f8db0" stroke-width="1" stroke-dasharray="4 3" opacity=".6"' + NS + '/>' +
    '<g' + NS + '><rect x="10" y="466" width="270" height="84" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(20, 485, 'Egy hangversenyzongora', 'lbl', ' font-size="12"') +
    txt(20, 502, '88 billentyű (52 fehér, 36 fekete)', 'lbl-muted', ' font-size="11"') +
    txt(20, 517, 'kb. 230 húr, együtt kb. 15–20 t húzóerő', 'lbl-muted', ' font-size="11"') +
    txt(20, 532, 'hossz kb. 2,7 m · tömeg kb. 500 kg', 'lbl-muted', ' font-size="11"') + '</g>' +
    '<g' + NS + '><rect x="292" y="466" width="268" height="84" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(302, 485, 'Hangterjedelem', 'lbl', ' font-size="12"') +
    txt(302, 502, 'legmélyebb A: kb. 27,5 Hz', 'lbl-muted', ' font-size="11"') +
    txt(302, 517, 'zenei A (a¹): 440 Hz', 'lbl-muted', ' font-size="11"') +
    txt(302, 532, 'legmagasabb C: kb. 4186 Hz', 'lbl-muted', ' font-size="11"') + '</g>';

  /* ---------- 2. Káva (a zongora teste) ---------- */
  var kava = '<rect x="118" y="206" width="440" height="94" fill="url(#zg-inner)"/>' +
    '<path d="M112 200 L562 200 L562 302 L112 302 Z M120 210 L554 210 L554 294 L120 294 Z" fill="url(#zg-black)" fill-rule="evenodd" stroke="#000" stroke-width="1.2"/>' +
    '<path d="M116 203 L558 203" stroke="rgba(255,255,255,.35)" stroke-width="1.6"' + NS + '/>' +
    '<rect x="22" y="278" width="12" height="36" rx="2" fill="url(#zg-black)" stroke="#000"/>' +
    '<rect x="26" y="312" width="200" height="12" fill="url(#zg-black)" stroke="#000"/>' +
    '<path d="M30 316 L220 316" stroke="rgba(255,255,255,.25)" stroke-width="1.4"' + NS + '/>';

  /* ---------- 12. Lábak és görgők ---------- */
  function leg(x) {
    return '<path d="M' + (x - 12) + ' 302 L' + (x + 12) + ' 302 L' + (x + 8) + ' 436 L' + (x - 8) + ' 436 Z" fill="url(#zg-black)" stroke="#000" stroke-width="1"/>' +
      '<rect x="' + (x - 14) + '" y="302" width="28" height="12" rx="3" fill="#2a2e33" stroke="#000"/>' +
      '<rect x="' + (x - 10) + '" y="434" width="20" height="6" fill="#b08a3a" stroke="#4a3810"/>' +
      '<circle cx="' + x + '" cy="445" r="6" fill="#d4a83a" stroke="#4a3810"/>' +
      '<path d="M' + (x - 6) + ' 310 L' + (x - 4) + ' 430" stroke="rgba(255,255,255,.25)" stroke-width="1.6"' + NS + '/>';
  }
  var labak = leg(70) + leg(520);

  /* ---------- 11. Pedálok (líra) ---------- */
  var pedalok = '<path d="M244 302 L284 302 L280 424 L248 424 Z" fill="url(#zg-black)" stroke="#000" stroke-width="1"/>' +
    '<path d="M252 312 C246 350 246 386 252 418 M276 312 C282 350 282 386 276 418" fill="none" stroke="#3a3f46" stroke-width="3"/>' +
    '<rect x="240" y="424" width="48" height="12" rx="3" fill="#1b1d21" stroke="#000"/>' +
    '<path d="M242 432 L214 438 L214 443 L244 438 Z" fill="url(#zg-gold)" stroke="#6a4a0a"/>' +
    '<path d="M250 434 L224 446 L226 450 L252 440 Z" fill="url(#zg-gold)" stroke="#6a4a0a" opacity=".85"/>' +
    '<path d="M264 302 L264 216" stroke="#9aa4ae" stroke-width="2" stroke-dasharray="4 3"' + NS + '/>';

  /* ---------- 6. Rezonánsfenék (bordákkal) ---------- */
  var rezonans = '<path d="M200 238 L552 240 L552 246 L200 244 Z" fill="url(#zg-spruce)" stroke="#8a6a30" stroke-width="1"/>';
  for (var rx = 230; rx < 545; rx += 36) rezonans += '<rect x="' + rx + '" y="245" width="10" height="9" rx="2" fill="#d8b670" stroke="#8a6a30" stroke-width=".8"/>';
  for (var gx = 214; gx < 548; gx += 9) rezonans += '<path d="M' + gx + ' 239.5 L' + (gx + 4) + ' 244" stroke="rgba(140,100,40,.35)" stroke-width=".7"' + NS + '/>';
  rezonans += '<path d="M200 238 L200 290 M552 240 L552 290" stroke="#6a4a20" stroke-width="2"' + NS + '/>';

  /* ---------- 7. Húrláb ---------- */
  var hurlab = '<path d="M420 238 L446 238 L444 229 L422 229 Z" fill="url(#zg-wood)" stroke="#5a3a18" stroke-width="1.1"/>' +
    '<circle cx="428" cy="229" r="1.6" fill="#c9d0d8"' + NS + '/><circle cx="438" cy="229" r="1.6" fill="#c9d0d8"' + NS + '/>';

  /* ---------- 5. Szegtőke és hangolószegek ---------- */
  var szegtoke = '<rect x="134" y="216" width="58" height="20" rx="2" fill="url(#zg-wood)" stroke="#5a3a18" stroke-width="1.2"/>';
  for (var ly = 219; ly < 236; ly += 4) szegtoke += '<path d="M136 ' + ly + ' L190 ' + ly + '" stroke="rgba(90,58,24,.4)" stroke-width=".8"' + NS + '/>';
  [146, 160, 174].forEach(function (x) { szegtoke += '<rect x="' + (x - 2.5) + '" y="196" width="5" height="30" fill="#c9d0d8" stroke="#2a2e33" stroke-width=".8"/><rect x="' + (x - 3.5) + '" y="194" width="7" height="6" rx="1" fill="#e8edf2" stroke="#2a2e33" stroke-width=".8"/>'; });

  /* ---------- 4. Húrok ---------- */
  var hurok = '<path d="M146 222 L200 226 L548 230" fill="none" stroke="#b87333" stroke-width="3.2"/>' +
    '<path d="M146 222 L200 226 L548 230" fill="none" stroke="#e8a35a" stroke-width="1.4" stroke-dasharray="2 1.4"' + NS + '/>' +
    '<path d="M160 218 L200 223 L546 226" fill="none" stroke="#c9d0d8" stroke-width="1.4"/>' +
    '<path d="M174 220 L200 224.5 L546 228" fill="none" stroke="#e8edf2" stroke-width="1.2"/>';

  /* ---------- 3. Öntöttvas keret ---------- */
  var keret = '<path d="M128 206 L196 206 L200 222 L548 226 L554 236 L540 236 L536 230 L204 228 L190 214 L128 214 Z" fill="url(#zg-gold)" stroke="#6a4a0a" stroke-width="1.1"/>' +
    '<rect x="538" y="222" width="14" height="14" rx="2" fill="url(#zg-gold)" stroke="#6a4a0a"/>';
  [[260, 206], [340, 204], [420, 204], [500, 206]].forEach(function (b) {
    keret += '<path d="M' + (b[0] - 6) + ' 226 L' + (b[0] - 3) + ' ' + b[1] + ' L' + (b[0] + 3) + ' ' + b[1] + ' L' + (b[0] + 6) + ' 226 Z" fill="url(#zg-gold)" stroke="#6a4a0a" stroke-width=".9"/>';
  });
  keret += '<path d="M200 206 L520 206" stroke="#d4a83a" stroke-width="5"/><path d="M200 206 L520 206" stroke="#f6dc8a" stroke-width="1.6"' + NS + '/>' +
    '<circle cx="544" cy="229" r="2" fill="#6a4a0a"' + NS + '/>';

  /* ---------- 9. Tompítók ---------- */
  var tompitok = '<rect x="206" y="212" width="16" height="10" rx="2" fill="#2a2e33" stroke="#000"/>' +
    '<rect x="206" y="219" width="16" height="4" fill="#d9c79a"' + NS + '/>' +
    '<path d="M214 212 L214 200 L226 200" fill="none" stroke="#9aa4ae" stroke-width="1.6"/>' +
    '<path d="M226 200 L226 286" stroke="#9aa4ae" stroke-width="1.6"/>';

  /* ---------- 8. Billentyűzet ---------- */
  var billentyuk = '<rect x="36" y="296" width="190" height="6" fill="url(#zg-wood)" stroke="#5a3a18" stroke-width=".8"/>' +
    '<rect x="34" y="286" width="78" height="10" rx="1.5" fill="url(#zg-ivory)" stroke="#6b7380" stroke-width="1"/>' +
    '<rect x="62" y="278" width="44" height="9" rx="2" fill="url(#zg-black)" stroke="#000" stroke-width=".8"/>' +
    '<path d="M66 280 L102 280" stroke="rgba(255,255,255,.4)" stroke-width="1"' + NS + '/>' +
    '<path d="M124 302 L130 310 L136 302 Z" fill="#9aa4ae" stroke="#2a2e33" stroke-width=".8"/>';

  /* ---------- 10. Kalapácsmechanika (a zongorában + a nagyított rajz) ---------- */
  var mechanika = '<rect x="150" y="270" width="50" height="22" rx="2" fill="#a9b3be" stroke="#3a3f46" stroke-width="1"/>' +
    '<path d="M150 262 L192 252" stroke="#c99a62" stroke-width="3"/>' +
    '<path d="M188 242 C186 234 196 232 198 240 L196 252 L188 252 Z" fill="url(#zg-felt)" stroke="#8a6a30" stroke-width="1"/>' +
    '<path d="M170 270 L170 260" stroke="#5a3a18" stroke-width="3"/>';
  // nagyítás
  var IX = 0;
  mechanika +=
    // húr
    '<path d="M584 190 L842 190" stroke="#6b7380" stroke-width="4"/><path d="M584 189 L842 189" stroke="#e8edf2" stroke-width="1.4"' + NS + '/>' +
    // billentyű és mérlegpont
    '<path d="M590 378 L846 378 L846 390 L590 390 Z" fill="url(#zg-wood)" stroke="#5a3a18" stroke-width="1.2"/>' +
    '<rect x="588" y="370" width="50" height="9" rx="1.5" fill="url(#zg-ivory)" stroke="#6b7380"/>' +
    '<path d="M674 390 L682 404 L690 390 Z" fill="#9aa4ae" stroke="#2a2e33"/>' +
    '<rect x="736" y="364" width="8" height="14" rx="1" fill="#c9d0d8" stroke="#2a2e33"/>' +
    // emelő (wippen) és ugró, ismétlőkar
    '<path d="M640 342 L760 350 L760 360 L640 352 Z" fill="url(#zg-wood)" stroke="#5a3a18" stroke-width="1.1"/>' + pivot(640, 347) +
    '<path d="M736 360 L744 364" stroke="#2a2e33" stroke-width="2"/>' +
    '<path d="M698 346 L698 286 L708 286 L708 348 Z" fill="#e0b878" stroke="#5a3a18" stroke-width="1"/>' +
    '<path d="M708 300 L722 296" stroke="#5a3a18" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M660 296 L742 290 L742 296 L660 302 Z" fill="#d7b27a" stroke="#5a3a18" stroke-width="1"/>' + pivot(690, 300) +
    '<path d="M666 318 C676 312 680 322 690 314" fill="none" stroke="#9aa4ae" stroke-width="1.4"/>' +
    // kiváltógomb
    '<rect x="722" y="272" width="16" height="8" rx="3" fill="#a07a4a" stroke="#3a2716"/>' +
    // kalapácsnyél, görgő, kalapácsfej
    '<path d="M618 272 L732 266" stroke="#5a3a18" stroke-width="6" stroke-linecap="round"/><path d="M618 272 L732 266" stroke="#e0b878" stroke-width="4" stroke-linecap="round"/>' + pivot(618, 272) +
    '<ellipse cx="703" cy="276" rx="9" ry="6" fill="#efe2c4" stroke="#5a3a18"/>' +
    '<path d="M720 260 L746 260 L746 272 L720 272 Z" fill="url(#zg-wood)" stroke="#5a3a18"/>' +
    '<path d="M720 260 C716 236 724 214 733 206 C742 214 750 236 746 260 Z" fill="url(#zg-felt)" stroke="#8a6a30" stroke-width="1.2"/>' +
    '<path d="M726 248 C724 232 728 220 733 214" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1.6"' + NS + '/>' +
    // fogókar
    '<path d="M790 378 L790 300" stroke="#5a3a18" stroke-width="3"/><path d="M780 300 L800 296 L800 312 L780 314 Z" fill="#7a5a34" stroke="#3a2716"/>' +
    // tompító és tompítókar
    '<rect x="796" y="166" width="30" height="22" rx="3" fill="#2a2e33" stroke="#000"/><rect x="796" y="182" width="30" height="7" fill="#d9c79a"' + NS + '/>' +
    '<path d="M811 166 L811 150 L834 150 L834 330" fill="none" stroke="#9aa4ae" stroke-width="2.2"/>' +
    '<path d="M806 330 L846 326 L846 334 L806 338 Z" fill="url(#zg-wood)" stroke="#5a3a18"/>' + pivot(810, 334) +
    '<path d="M840 338 L842 378" stroke="#5a3a18" stroke-width="3"/>';

  /* ---------- 13. Kottatartó ---------- */
  var kottatarto = '<path d="M150 204 L126 150 L134 148 L158 202 Z" fill="url(#zg-black)" stroke="#000" stroke-width="1"/>' +
    '<path d="M134 196 L114 154 L136 150 L156 192 Z" fill="#fdfbf4" stroke="#9aa4ae" stroke-width=".8"/>' +
    '<path d="M124 160 L138 157 M126 166 L140 163 M129 172 L143 169 M131 178 L145 175" stroke="#3a3f46" stroke-width=".8"' + NS + '/>';

  /* ---------- 1. Fedél és fedéltámasz ---------- */
  var fedel = '<path d="M196 198 L560 98 L564 110 L200 206 Z" fill="url(#zg-lid)" stroke="#000" stroke-width="1.2"/>' +
    '<path d="M206 198 L556 102" stroke="rgba(255,255,255,.4)" stroke-width="1.6"' + NS + '/>' +
    '<path d="M470 200 L488 134" stroke="#000" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M470 200 L488 134" stroke="#3a3f46" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="186" y="196" width="16" height="6" rx="1" fill="#d4a83a" stroke="#6a4a0a"/>';

  var overlay =
    otx(560, 90, 'fedél', 'end', 10.5) +
    otx(478, 160, 'támasz', 'start', 10.5) +
    otx(100, 140, 'kotta', 'end', 10.5) + lead(102, 142, 120, 156) +
    otx(150, 186, 'hangolószegek', 'end', 10.5) + lead(146, 188, 158, 196) +
    otx(330, 196, 'öntöttvas keret', 'middle', 10.5) +
    otx(300, 222, 'húrok', 'middle', 10) +
    otx(434, 264, 'húrláb', 'middle', 10.5) + lead(434, 256, 434, 238) +
    otx(372, 326, 'rezonánsfenék (lucfenyő)', 'middle', 10.5) + lead(372, 316, 372, 254) +
    otx(498, 280, 'káva', 'middle', 10.5) +
    otx(36, 350, 'billentyű', 'start', 10.5) + lead(70, 340, 76, 296) +
    otx(204, 452, 'pedálok', 'end', 10.5) +
    otx(94, 420, 'láb', 'start', 10.5) +
    // nagyított mechanika feliratai
    otx(778, 208, 'filckalapács', 'start', 10.5) + lead(776, 210, 748, 230) +
    otx(590, 182, 'húr', 'start', 10.5) +
    otx(796, 160, 'tompító', 'end', 10.5) +
    otx(586, 262, 'kalapácsnyél', 'start', 10.5) +
    otx(752, 278, 'kiváltógomb', 'start', 10) + lead(750, 276, 738, 276) +
    otx(586, 318, 'ugró és', 'start', 10.5) + otx(586, 332, 'ismétlőkar', 'start', 10.5) + lead(640, 326, 696, 318) +
    otx(748, 334, 'emelő', 'start', 10.5) + lead(756, 338, 752, 350) +
    otx(796, 296, 'fogó', 'end', 10) +
    otx(590, 412, 'billentyű', 'start', 10.5) + otx(698, 412, 'mérlegpont', 'start', 10.5) +
    otx(846, 406, 'tompítókar', 'end', 10) +
    arrow(612, 346, 612, 366, '#d64545', 2.4) + otx(620, 360, 'ujj', 'start', 10) +
    arrow(733, 202, 733, 194, '#d64545', 2) +
    otx(584, 440, 'A billentyű lenyomásakor az ugró felveti', 'start', 10) +
    otx(584, 453, 'a kalapácsot, majd kiugrik alóla.', 'start', 10);

  STUDIE.addModel({
    id: 'zongora',
    title: 'Zongora',
    icon: '🎹',
    color: '#d4a83a',
    category: 'Finommechanika',
    keywords: 'zongora hangversenyzongora szárnyas zongora pianínó billentyű billentyűzet kalapács kalapácsmechanika ugró kettős kiváltás ismétlő mechanika tompító húr húrláb rezonánsfenék hangszekrény lucfenyő öntöttvas keret szegtőke hangolószeg hangolás pedál zengetőpedál una corda sostenuto káva fedél rezgés felhang frekvencia kiegyenlített hangolás Cristofori Érard Steinway Bösendorfer piano hammer action string soundboard',
    summary: 'A zongora billentyűs ütőhangszer: a billentyű lenyomásakor egy filckalapács megüti a feszes acélhúrt, és azonnal visszapattan róla, hogy a húr szabadon rezeghessen. A húr rezgését a húrláb a nagy rezonánsfenékre viszi, ez rezegteti meg a levegőt. A billentyű elengedésekor a tompító elnémítja a húrt.',
    scale: 'egy hangversenyzongora kb. 2,7 m hosszú, 1,6 m széles és kb. 480–500 kg; egy pianínó kb. 1,1–1,3 m magas',
    viewBox: '0 0 860 560',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A zongora neve az olasz **pianoforte** rövidítése: „halk-hangos”. A korábbi csembalóval szemben ugyanis aszerint szól halkan vagy hangosan, hogy **milyen erősen** nyomod le a billentyűt.\n\nMi történik egy billentyű lenyomásakor? A billentyű egy **emelőt** mozdít meg, ez a **kalapácsot** a húr felé dobja. Közvetlenül a húr előtt az **ugró** kiugrik a kalapács alól, így a filckalapács csak egy pillanatra érinti a húrt, és visszapattan – a húr szabadon **rezeghet**. Közben a **tompító** felemelkedik a húrról; ha elengeded a billentyűt, visszaesik, és elnémítja.\n\nA vékony húr magában alig hallható. A rezgést a **húrláb** a nagy, vékony **rezonánsfenékre** vezeti, amely sokkal több levegőt mozgat meg – ettől szól a zongora erősen. A húrokat óriási erővel kell kifeszíteni, ezt az **öntöttvas keret** bírja. ⚠ A zongora fedele nehéz: csak a támasz biztonságos rögzítése után nyúlj be alá!',
    parts: [
      {
        id: 'fedel', z: 7, name: 'Fedél és fedéltámasz', svg: fedel, explode: [0, -26], badge: [380, 128], en: 'lid and lid prop',
        what: 'A nagy, nehéz **fedél** nyitva **hangvisszaverő** lapként működik: a rezonánsfenékről felszálló hangot a közönség felé tereli. Hangversenyen ezért teljesen kinyitják, és a pianista jobb oldala felé, a nézőtér irányába fordítják. A **támasz** tartja meg nyitott helyzetben; csukva a fedél védi a húrokat a portól.',
        madeOf: 'Rétegelt **falemezből**, kívül fényes (gyakran fekete) lakkal; a zsanérok és a támasz fémből vagy keményfából.',
        how: 'A támasznak többnyire két hossza van: a rövidebbel félig nyitott fedél halkabb, „kamarazenei” hangzást ad, a hosszabbal teljesen nyitott fedél a legnagyobb hangerőt.',
        uni: 'A fedél akusztikai reflektorként a felfelé sugárzott energiát oldalirányba téríti; a sugárzási karakterisztika így erősen irányfüggő. Ezért a teremben és stúdióban a mikrofonokat a fedél nyílása elé, a reflexió irányába helyezik.',
        fact: 'Felvételeken és koncerteken néha teljesen leveszik a fedelet, hogy a hang minden irányba egyformán terjedjen.'
      },
      {
        id: 'kava', z: 1, name: 'Káva (a zongora teste)', svg: kava, explode: [0, 0], badge: [536, 284], en: 'rim (case)',
        what: 'A szárnyas zongora jellegzetes, ívelt oldalfala, a **káva** fogja össze az egész hangszert. Ebben ül a rezonánsfenék, erre csavarozzák az öntöttvas keretet, és ez tartja a lábakat. A rajzon a káva oldala fel van vágva, ezért látni a belsejét.',
        madeOf: 'Sok vékony, egymásra ragasztott **keményfa** rétegből (pl. juhar, bükk), amelyeket egy formán hajlítanak a végleges alakra; kívül furnér és lakk borítja.',
        how: 'A ragasztott rétegeket egy nagy, prés jellegű formán hajlítják meg, majd hetekig pihentetik, hogy megtartsák az alakjukat. Ezután belül merevítő gerendázatot építenek bele.',
        uni: 'A káva tömege és merevsége a rezonánsfenék peremfeltételét adja: a merev, nagy tömegű perem a rezgési energiát a rezonánsfenékben tartja, ami a hang kitartását segíti. A káva ívét az egyre hosszabb basszushúrok geometriája határozza meg.',
        fact: 'A zongora szárny alakja egyszerű okból alakult ki: a mély hangokhoz hosszú, a magasakhoz rövid húr kell, a húrok végei így egy ívet rajzolnak ki.'
      },
      {
        id: 'keret', z: 5, name: 'Öntöttvas keret', svg: keret, explode: [0, -36], badge: [270, 194], en: 'cast-iron frame (plate)',
        lesson: 'fiz-alap/ero-tomeg',
        terms: ['mechanika/feszultseg'],
        what: 'A húrokat együtt kb. **15–20 tonnányi** erővel feszítik ki – ennyi súly egy fából készült szerkezetet összeroppantana. Ezt az óriási terhelést veszi fel a gyakran **aranyszínűre** festett **öntöttvas keret**. A keret bordázott, lyukas öntvény: a bordák merevítenek, a lyukak könnyítenek, és rajtuk át jut el a hangolókulcs a szegekhez.',
        madeOf: '**Szürke öntöttvasból** öntik homokformában; egy hangversenyzongora keretje akár 150–200 kg is lehet.',
        how: 'Az öntvényt lassan hűtik, majd megmunkálják, festik, és pontosan beillesztik a kávába. A 19. században az öntöttvas keret tette lehetővé a vastagabb, erősebben feszített húrokat – így lett a zongora hangja sokkal erősebb.',
        uni: 'A húrerők összege nagy hajlító- és nyomóigénybevételt okoz a keretben; a szürke öntöttvas nyomószilárdsága és rezgéscsillapító képessége jó, húzószilárdsága kisebb, ezért a keretet bordázatával úgy alakítják, hogy főleg nyomás érje. A keret merevsége a hangolás stabilitásához is kell.',
        fact: 'Az öntöttvas keret miatt egy hangversenyzongora szállításához általában több erős ember és speciális kocsi kell.'
      },
      {
        id: 'hurok', z: 4, name: 'Húrok', svg: hurok, explode: [0, -16], badge: [480, 214], en: 'strings (plain steel and copper-wound bass)',
        terms: ['fizika-bsc/allohullam', 'mechanika/szabad-rezges'],
        lesson: 'fizika/hullamok-feny',
        what: 'A zongorában kb. **230 acélhúr** van. A magas hangoknál hangonként **három**, a középen **kettő**, a legmélyebbeknél **egy** húr szól – így minden hang kb. egyformán erős. A mély húrokat **rézdróttal tekercselik**, hogy nehezebbek legyenek, és lassabban rezegjenek. Minél **hosszabb, nehezebb és lazább** egy húr, annál **mélyebb** a hangja.',
        madeOf: 'Különlegesen erős, nagy széntartalmú **acélhuzalból**; a basszushúrok acélmagját vörösrézhuzal tekercseli.',
        how: 'A húr egyik vége a hangolószegre tekeredik, a másik az öntöttvas keret végén lévő akasztószegre akad. Hangoláskor a hangoló a szeget picit elfordítja, és így feszesebbre vagy lazábbra húzza a húrt.',
        uni: 'Az ideális húr alapfrekvenciája `f₁ = (1/2L)·√(T/μ)` (L hossz, T húzóerő, μ hosszegységre eső tömeg). A valódi acélhúr hajlítómerevsége miatt a felhangok kissé magasabbak a pontos egész számú többszörösöknél (inharmonicitás: `fₙ ≈ n·f₁·√(1 + B·n²)`), ezért a hangolók a magas hangokat kissé feljebb, a mélyeket lejjebb hangolják („nyújtott hangolás”). A hármas húrok közötti apró elhangolás a hang kétfázisú lecsengését okozza.',
        fact: 'Egy-egy zongorahúrt kb. 700–900 N erővel feszítenek ki – nagyjából mintha egy felnőtt ember lógna rajta.'
      },
      {
        id: 'szegtoke', z: 4, name: 'Hangolószegek és szegtőke', svg: szegtoke, explode: [-10, -20], badge: [140, 248], en: 'tuning pins and pinblock (wrest plank)',
        what: 'A **szegtőke** egy vastag, többrétegű keményfa blokk a billentyűzet fölött. Ebbe a fába vannak szorosan befúrva a **hangolószegek**, amelyekre a húrok egyik vége tekeredik. A fa olyan erősen szorítja a szegeket, hogy a hatalmas húrfeszítés ellenére sem fordulnak vissza – csak a hangolókulccsal lehet őket elforgatni.',
        madeOf: 'Keresztben egymásra ragasztott **juhar-** vagy **bükkfa** rétegekből; a szegek recézett, edzett acélból.',
        how: 'A szegek furatai valamivel szűkebbek a szegeknél, ezért a szegeket kalapáccsal verik be. Ha a fa idővel kiszárad és meglazul, a zongora nem tartja a hangolást.',
        uni: 'A szegtartó nyomaték a fa és az acél közötti súrlódásból és a fa rugalmas szorításából adódik; a megfelelő tartónyomaték néhány N·m nagyságrendű. A rétegelt szerkezet (különböző szálirányokkal) egyenletes szorítást ad, és csökkenti a repedés veszélyét.',
        fact: 'A zongorát évente legalább egyszer-kétszer illik behangolni – a fa a páratartalom változásával „mozog”, és a húrok feszessége is lassan változik.'
      },
      {
        id: 'rezonans', z: 2, name: 'Rezonánsfenék', svg: rezonans, explode: [0, 20], badge: [300, 258], en: 'soundboard (with ribs)',
        terms: ['mechanika/rezonancia'],
        what: 'A zongora „hangszórója”: egy nagy, csak kb. **1 cm vastag** falemez a húrok alatt. A rezgő húr magában nagyon halk, mert vékony, és alig mozgatja a levegőt. A húrláb a rezgést a nagy felületű rezonánsfenékre viszi, amely így **sokkal több levegőt** rezegtet meg – ettől lesz a zongora hangja erős és telt. Alul **bordák** merevítik.',
        madeOf: 'Egyenes szálú, lassan nőtt **lucfenyőből** (könnyű és merev), keskeny lécekből összeragasztva; a bordák is lucfenyőből.',
        how: 'A rezonánsfeneket enyhén felfelé domborúra készítik (bombírozás), hogy a húrok lefelé nyomó erejének ellenálljon. Ha ez a domborúság idővel elvész, a zongora hangja gyengül.',
        uni: 'A rezonánsfenék a húr nagy impedanciájú rezgését illeszti a levegő kis impedanciájához (impedanciaillesztés). Számos sajátrezgési módusa (módusa) van, amelyek sűrűsége a hangszer egyenletes hangzásához szükséges; a lucfenyő nagy rugalmassági modulus/sűrűség aránya miatt ideális. Ha a rezonánsfenék túl könnyen veszi át az energiát, a hang erős, de rövid; ha nehezen, a hang hosszú, de halk – ez a hangszerépítés egyik alapdilemmája.',
        fact: 'Hangszerkészítéshez a lucfenyőt sokszor hideg, magas hegyvidéki erdőkből választják: ott a fa lassan nő, ezért egyenletes, sűrű évgyűrűi vannak.'
      },
      {
        id: 'hurlab', z: 3, name: 'Húrláb', svg: hurlab, explode: [0, 10], badge: [398, 264], en: 'bridge',
        what: 'Keskeny, hosszú **faléc** a rezonánsfenékre ragasztva. A húrok enyhén lefelé nyomódva átfutnak rajta, és két kis tűvel rögzülnek. A húrláb „hídként” viszi át a húr rezgését a rezonánsfenékre – ugyanazt a feladatot látja el, mint a hegedű lába.',
        madeOf: 'Kemény **juharfából**, a tetején a húrok helyén apró **acéltűkkel**.',
        how: 'A basszushúroknak külön, rövidebb húrláb jut, amely a rezonánsfenék közepesebb, jobban rezgő részére esik, mert a nagyon hosszú húrok vége már túlnyúlna a jól rezgő területen.',
        uni: 'A húrlábon a húr lefelé irányuló nyomóereje (downbearing) a húr kis törési szögéből adódik; ez biztosítja a jó csatolást a rezonánsfenékhez. A húrláb helyzete határozza meg a húrok rezgő hosszát (a szegtőke felőli végponttól, az agraffától vagy a capo-tól a húrlábig).',
        fact: 'A régi zongorák húrlábán gyakran látni a hangszerkészítő kézzel beütött tűsorát – minden tű helye gondos mérés eredménye.'
      },
      {
        id: 'billentyuk', z: 4, name: 'Billentyűzet', svg: billentyuk, explode: [-16, 10], badge: [92, 268], en: 'keyboard (keys)',
        what: 'A zongorán **88 billentyű** van: **52 fehér** és **36 fekete**. Minden billentyű valójában egy hosszú **emelő** (kétkarú emelő): egy **mérlegpont** körül billen, így ha elöl lenyomod, a hátsó vége felemelkedik, és megmozdítja a kalapácsmechanikát. Hogy halkan vagy hangosan szól, azt az dönti el, milyen **gyorsan** nyomod le.',
        madeOf: 'A billentyűtest **fából** (pl. hárs, luc) készül; a fehér billentyűk teteje műanyag (régen elefántcsont), a feketéké műanyag vagy ébenfa. Ólomsúlyokkal kiegyensúlyozzák.',
        how: 'A billentyűket egyetlen nagy falapból vágják ki, így sorban pontosan illeszkednek. Az ólomsúlyok beállításával a billentyűk „nehézségét” egyenletesre hangolják.',
        uni: 'A billentyű kétkarú emelő: a mérlegpont két oldalán lévő karok arányából és a mechanika áttételéből adódik, hogy a kalapács sebessége kb. 5–6-szorosa a billentyű ujjhegynél mért sebességének. A hangerőt a kalapács becsapódási sebessége határozza meg; a pianista ezt a billentés gyorsításával szabályozza („billentés”).',
        fact: 'A fehér billentyűk régen elefántcsontból készültek; ma ez tilos, és műanyagot vagy ásványi anyagot használnak helyette.'
      },
      {
        id: 'tompitok', z: 5, name: 'Tompítók', svg: tompitok, explode: [0, -24], badge: [214, 188], en: 'dampers',
        what: 'Puha **filcpárnák**, amelyek nyugalomban a húrokon fekszenek, és nem engedik őket rezegni. Amikor lenyomsz egy billentyűt, a hozzá tartozó tompító **felemelkedik**, a húr szabadon szólhat. Ha elengeded a billentyűt, a tompító visszaesik, és **elnémítja** a hangot. A jobb pedállal az összes tompító egyszerre felemelhető.',
        madeOf: 'Fa fejecskékből, alul puha **gyapjúfilccel**; huzalokkal és karokkal kapcsolódnak a mechanikához.',
        how: 'A legmagasabb hangoknak nincs tompítójuk: ezek a rövid húrok magától is gyorsan elhalkulnak.',
        uni: 'A tompító a húr energiáját súrlódással és a filc belső csillapításával vonja el; a csillapítás erőssége (a lecsengés gyorsasága) befolyásolja a játszott hang artikulációját. A zengetőpedál lenyomásakor a nem megütött húrok is szabadon rezeghetnek, és a megütött hangok felhangjaira együttrezegnek (szimpatikus rezonancia).',
        fact: 'Ha lenyomod a jobb pedált, és egy hangot hangosan megütsz, a többi húr is halkan együttzeng – hallani lehet a „zengést”.'
      },
      {
        id: 'mechanika', z: 6, name: 'Kalapácsmechanika', svg: mechanika, explode: [0, 0], badge: [762, 120], en: 'hammer action (double escapement / repetition action)',
        terms: ['mechanika/nyomatek', 'mechanika/utkozes'],
        what: 'A zongora legfinomabb része: kb. **50–100 apró alkatrész billentyűnként**. A billentyű a **mérlegponton** billenve felemeli az **emelőt**, az emelőn álló **ugró** a **kalapácsnyelet** fölfelé dobja. Közvetlenül a húr előtt az ugró a **kiváltógombnak** ütközik, és **kiugrik** a kalapács alól – a **filckalapács** már csak a lendülettől repül tovább, megüti a húrt, és visszapattan. Az **ismétlőkar** megtartja a kalapácsot félúton, így a hangot nagyon gyorsan újra meg lehet ütni, a **fogó** pedig elkapja, hogy ne pattogjon.',
        madeOf: 'Főleg **fából** (gyertyán, juhar), **filcből**, bőrből és apró acélrugókból, csapszegekből; a kalapácsfej fa mag, rápréselt kemény **gyapjúfilccel**.',
        how: 'A mechanikát a zongorakészítő milliméter töredékére állítja be („szabályozás”): a kalapács emelkedése, a kiváltás pontja és a billentyű mélysége mind számít. Ha a filc a sok ütéstől keményebb lesz, a hang „csilingelőbb” – a hangoló ilyenkor tűkkel lazítja (intonálás).',
        uni: 'A kettős kiváltás (Érard, 1821) lényege, hogy a kalapácsot az ismétlőkar a kiváltás után is megemelt helyzetben tartja, így az ugró már a billentyű részleges felengedése után visszaáll alá – a hang gyorsan ismételhető. A kalapács a húrral rövid (kb. ms nagyságrendű) érintkezés alatt adja át az impulzust; a filc nemlineáris, keményedő rugalmassága miatt erősebb ütésnél a hang felhangdúsabb (fényesebb) lesz. A becsapódás helye (a húr hosszának kb. 1/7–1/9-énél) bizonyos felhangokat elnyom.',
        fact: 'Egy gyakorlott zongorista másodpercenként sokszor is meg tudja ütni ugyanazt a billentyűt – ezt az ismétlő mechanika teszi lehetővé.'
      },
      {
        id: 'pedalok', z: 2, name: 'Pedálok', svg: pedalok, explode: [0, 12], badge: [264, 380], en: 'pedals (sustain, sostenuto, una corda)',
        what: 'A legtöbb zongorának **három pedálja** van, a lábakat összekötő **lírában**. A **jobb** (zengető) pedál minden tompítót felemel: a hangok tovább szólnak, összefolynak. A **bal** pedál a szárnyas zongorán oldalra tolja a mechanikát, így a kalapácsok kevesebb húrt ütnek meg – a hang **halkabb, puhább**. A **középső** (sostenuto) csak azoknak a hangoknak a tompítóit tartja fent, amelyek lenyomása közben le voltak nyomva.',
        madeOf: 'Fényes sárgaréz pedálokból, fa líraházból, rudakból és rugókból, amelyek a mechanikához vezetnek.',
        how: 'A pedálok a líra belsejében függőleges rudakkal emelik a tompítósort, illetve tolják el a mechanikát.',
        uni: 'Az „una corda” (egy húron) elnevezés abból az időből maradt, amikor a mechanika eltolásával a háromhúros hangoknál ténylegesen csak egy húrt ütött meg a kalapács; ma többnyire kettőt. Ilyenkor a kalapács a filc kevésbé tömörödött részével is üt, ami a hangszínt is lágyítja. A sostenuto pedált az 1870-es években tette általánossá a Steinway cég.',
        fact: 'A kottában a „Ped.” jel azt mutatja, hol kell lenyomni a jobb pedált, a csillag pedig azt, hol kell felengedni.'
      },
      {
        id: 'labak', z: 1, name: 'Lábak és görgők', svg: labak, explode: [0, 14], badge: [520, 404], en: 'legs and casters',
        what: 'A szárnyas zongorát **három erős láb** tartja (a rajzon kettő látszik), mindegyiken réz **görgővel**. A lábak csavarokkal rögzülnek a kávához, szállításkor leszerelhetők. A görgőkkel a zongora kis távolságra elgurítható – nagyobb utat viszont csak szakemberek tehetnek meg vele.',
        madeOf: 'Keményfából, fekete lakkal vagy furnérral; a görgők rézből vagy műanyagból.',
        how: 'Szállításkor a zongorát az oldalára fordítják, a lábakat és a pedállírát leszerelik, és egy speciális deszkán, szíjakkal rögzítve viszik.',
        uni: 'A három alátámasztási pont statikailag határozott megtámasztást ad: egyenetlen padlón is mindhárom láb terhelt marad, nem billeg – ugyanezért stabil a háromlábú szék és a fényképezőállvány.',
        fact: 'A koncerttermekben a zongorát gyakran görgős platformon tárolják, hogy a színpadra gurítva ne kelljen a lábain mozgatni.'
      },
      {
        id: 'kottatarto', z: 3, name: 'Kottatartó', svg: kottatarto, explode: [-14, -14], badge: [164, 150], en: 'music desk (music stand)',
        what: 'A billentyűzet fölötti, döntött tartó, amelyre a pianista a **kottát** teszi. Előre-hátra tolható, és le is hajtható, ha a fedelet becsukják. Koncerten a nagy művészek gyakran kotta nélkül, „fejből” játszanak, ilyenkor le is veszik.',
        madeOf: 'Fából, fekete lakkal; a dőlésszöget kis támasz vagy fogazott léc állítja.',
        how: 'A kottatartó alatt a billentyűzet fedele van: csukva védi a billentyűket a portól.',
        uni: 'Ergonómiai szempontból a kotta távolsága és dőlése a látótávolsághoz és a fejtartáshoz igazítandó; a modern hangszereken gyakran digitális (tabletes) kotta kerül a tartóra, lapozópedállal.',
        fact: 'Régen a koncerteken külön ember, a „lapozó” állt a pianista mellett, hogy a megfelelő pillanatban lapozzon.'
      }
    ],
    uni: {
      text: 'A zongora **csatolt rezgőrendszer**: kalapács → húr → húrláb → rezonánsfenék → levegő. **A gerjesztés:** a filckalapács rövid ideig érintkezik a húrral; a filc keményedő (nemlineáris) rugalmassága miatt erősebb ütésnél rövidebb az érintkezés, ezért magasabb felhangok is gerjesztődnek – a fortissimo fényesebb.\n\n**A húr:** az ideális húr módusai `fₙ = n·(1/2L)·√(T/μ)`; az acélhúr hajlítómerevsége miatt `fₙ ≈ n·f₁·√(1 + B·n²)` (inharmonicitás, B a merevségi együttható). Ezt a hangolók nyújtott hangolással kompenzálják (Railsback-görbe). A kiegyenlített hangolásban szomszédos félhangok aránya `2^(1/12) ≈ 1,0595`; a zenei A (a¹) 440 Hz.\n\n**A lecsengés:** a hármas húrok enyhe elhangolása és a húrláb mozgásán keresztüli csatolás miatt a hang kétfázisú: gyors kezdeti („prompt”), majd lassú („aftersound”) lecsengés (Weinreich). A húr vertikális és horizontális polarizációja is eltérő ütemben csillapodik.\n\n**Sugárzás:** a rezonánsfenék impedanciaillesztést végez; módussűrűsége és csillapítása határozza meg a hangszer hangerejét, kitartását és hangszínét. A teljes húrerő (kb. 15–20 t) hordozása az öntöttvas keret feladata.',
      terms: ['fizika-bsc/allohullam', 'fizika-bsc/harmonikus-rezges', 'mechanika/rezonancia', 'mechanika/szabad-rezges', 'analizis/fourier-sor']
    },
    steps: [
      { icon: '👇', title: '1. Lenyomod a billentyűt', when: 'néhány ezredmásodperc', text: 'A **billentyű** a mérlegpontján billen: elöl lemegy, hátul felemelkedik. Közben a **tompító** felemelkedik a húrról.', parts: ['billentyuk', 'tompitok'] },
      { icon: '🔨', title: '2. Repül a kalapács', text: 'A **mechanika** emelője és ugrója a filckalapácsot a húr felé dobja. A húr előtt az ugró kiugrik – a kalapács a lendülettől repül tovább.', parts: ['mechanika'] },
      { icon: '〰️', title: '3. Megüti a húrt', text: 'A kalapács megüti a **húrokat**, és azonnal visszapattan. A húrok – a **hangolószegek** és az akasztószegek között kifeszítve – rezegni kezdenek.', parts: ['hurok', 'szegtoke'] },
      { icon: '🌉', title: '4. A rezgés a húrlábra jut', text: 'A **húrláb** a húr rezgését a **rezonánsfenékre** vezeti, amely nagy felületével megrezegteti a levegőt.', parts: ['hurlab', 'rezonans'] },
      { icon: '📢', title: '5. Megszólal a zongora', text: 'A hang a **kávában** rezgő rezonánsfenékről felfelé száll, a nyitott **fedél** a hallgatók felé veri vissza. A húrok óriási feszítését közben az **öntöttvas keret** tartja.', parts: ['kava', 'fedel', 'keret'] },
      { icon: '🦶', title: '6. Pedálozás', text: 'A jobb **pedállal** az összes tompító felemelkedik: a hangok tovább zengenek. A bal pedál halkít, a középső kiválasztott hangokat tart ki.', parts: ['pedalok', 'tompitok'] },
      { icon: '🤫', title: '7. Elengeded a billentyűt', text: 'A **billentyű** visszaemelkedik, a **tompító** visszaesik a húrra, és elnémítja – a hang elhallgat.', parts: ['billentyuk', 'tompitok'] }
    ],
    history: [
      { year: 'kb. 1700', text: 'Bartolomeo **Cristofori** Firenzében megépíti az első kalapácsos billentyűs hangszert („gravicembalo col piano e forte”), amely halkan és hangosan is tud szólni. Három hangszere ma is megvan (1720-as évekből).' },
      { year: '18. század', text: 'A **fortepiano** elterjed: Mozart és a fiatal Beethoven már ilyen könnyű, bőrborítású kalapácsos hangszereken játszik.' },
      { year: '1821', text: 'Sébastien **Érard** francia hangszerkészítő szabadalmaztatja a **kettős kiváltású** mechanikát: a hangok sokkal gyorsabban ismételhetők.' },
      { year: '1825', text: 'Alpheus **Babcock** egy darabból öntött **vaskeretet** szabadalmaztat; a fémkeret erősebben feszített húrokat és nagyobb hangerőt tesz lehetővé.' },
      { year: '1859', text: 'A **Steinway** cég szabadalmaztatja a keresztezett húrozású szárnyas zongorát öntöttvas kerettel – ez a modern hangversenyzongora alapja.' },
      { year: '1870-es évek', text: 'Elterjed a középső, **sostenuto** pedál; a zongora nagyjából elnyeri mai, 88 billentyűs formáját.' },
      { year: '20. század eleje', text: 'A bécsi **Bösendorfer** elkészíti „Imperial” hangversenyzongoráját, amelyen a mély hangok tovább bővülnek (összesen 97 billentyű).' },
      { year: '20–21. század', text: 'Megjelennek az **elektromos** és a **digitális zongorák**: a hangot mintavételezett felvételek vagy hangszermodellek adják, és fejhallgatóval is lehet gyakorolni.' }
    ],
    quiz: [
      { q: 'Mi szólaltatja meg a zongora húrját egy billentyű lenyomásakor?', options: ['Egy filckalapács megüti', 'Egy toll megpengeti', 'Egy vonó végighúzódik rajta', 'A pedál megrázza a keretet'], answer: 0, explain: 'A zongora kalapácsos húros hangszer: a filckalapács megüti a húrt. A csembalóban pengetik, a hegedűn vonóval szólaltatják meg.' },
      { q: 'Miért kell, hogy a kalapács azonnal visszapattanjon a húrról?', options: ['Hogy a húr szabadon rezeghessen', 'Hogy a billentyű könnyebb legyen', 'Hogy a pedál működni tudjon', 'Hogy a húr ne melegedjen fel túlságosan'], answer: 0, explain: 'Ha a kalapács a húron maradna, elfojtaná a rezgést. Az ugró kiugrik alóla, így a kalapács csak egy pillanatra érinti a húrt.' },
      { q: 'Melyik húr szól mélyebben (ha minden más egyforma)?', options: ['A hosszabb', 'A rövidebb', 'A feszesebb', 'A vékonyabb'], answer: 0, explain: 'A hosszabb, nehezebb és lazább húr lassabban rezeg, ezért mélyebb a hangja – ezért hosszabbak a basszushúrok.' },
      { q: 'Mi a rezonánsfenék feladata?', options: ['Erősebbé teszi a hangot', 'Elnémítja a húrokat', 'Tartja a húrok feszítését', 'Visszaemeli a billentyűket'], answer: 0, explain: 'A vékony húr magában alig mozgatja a levegőt; a nagy felületű rezonánsfenék sokkal több levegőt rezegtet meg.' },
      { q: 'Mi történik, ha lenyomják a jobb (zengető) pedált?', options: ['Minden tompító felemelkedik', 'Minden kalapács kicsit oldalra tolódik', 'A zongora hangja egy oktávval magasabb lesz', 'A fedél magától kinyílik'], answer: 0, explain: 'A jobb pedál az összes tompítót felemeli a húrokról, ezért a hangok tovább szólnak, és összezengenek. A bal pedál tolja el a mechanikát.' },
      { q: 'Miért öntöttvasból készül a zongora kerete?', options: ['A húrok húzóereje óriási', 'Mert így a zongora könnyebb', 'Mert a vas szebben cseng', 'Mert a fa nem ragasztható'], answer: 0, explain: 'A kb. 230 húr együtt 15–20 tonnányi erővel húzza a keretet – ezt a fa nem bírná, az öntöttvas keret igen.' },
      { q: 'Hány billentyű van egy szokásos zongorán?', options: ['88', '61', '76', '100'], answer: 0, explain: 'A szokásos zongorán 88 billentyű van: 52 fehér és 36 fekete, a legmélyebb A-tól a legmagasabb C-ig.' },
      { q: 'Mivel hangolja a hangoló a zongorát?', options: ['A szegek elfordításával', 'A kalapácsok kicserélésével', 'A rezonánsfenék megfúrásával', 'A pedálok megrövidítésével'], answer: 0, explain: 'A szeg elforgatásával a hangoló feszesebbre vagy lazábbra húzza a húrt, így magasabb vagy mélyebb lesz a hangja.' }
    ]
  });
})();
