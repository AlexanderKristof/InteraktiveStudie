/* Képes füzet: Lovagok és várak (magyar várakkal). Formátum: js/kepesfuzet.js.
 * Tények: tatárjárás 1241–1242, utána IV. Béla kővárépítési programja; Kőszeg ostroma 1532 (Jurisics Miklós);
 * Eger ostroma 1552 ősze – október 18. (Dobó István, kb. 2000 védő, sokszoros török túlerő; Tinódi Lantos Sebestyén éneke);
 * Szigetvár 1566 (Zrínyi Miklós; I. Szulejmán szultán az ostrom alatt meghalt); Eger 1596-ban került török kézre. */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, t = K.t, lab = K.lab;
  var INK = '#2b2b2b', STONE = '#cfc6b4', STONE2 = '#b8ae99', ROOF = '#a0442c', STEEL = '#c3cad3', STEEL2 = '#9aa3ad';
  function sky() { return '<rect width="400" height="300" fill="#e3f0f7"/>'; }
  function merlons(x1, x2, y, w) { var h = ''; for (var x = x1; x + w <= x2 + .1; x += w * 2) h += '<rect x="' + x + '" y="' + (y - w) + '" width="' + w + '" height="' + w + '" fill="' + STONE + '" stroke="' + INK + '" stroke-width="1.2"/>'; return h; }
  function slit(x, y) { return '<rect x="' + x + '" y="' + y + '" width="4" height="14" rx="1" fill="#333"/>'; }
  function castle(ox, oy, s, flag) { /* kis vár ikon (borító, térkép) */
    return '<g transform="translate(' + ox + ' ' + oy + ') scale(' + s + ')"><rect x="-30" y="-30" width="60" height="30" fill="' + STONE + '" stroke="' + INK + '" stroke-width="2"/>' + merlons(-30, 30, -30, 6) +
      '<rect x="-12" y="-62" width="24" height="32" fill="' + STONE + '" stroke="' + INK + '" stroke-width="2"/><path d="M-16 -62 L0 -82 L16 -62 Z" fill="' + ROOF + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M-7 0 V-14 A7 7 0 0 1 7 -14 V0 Z" fill="#5a3a1a"/>' + (flag ? '<path d="M0 -82 V-98 L14 -93 L0 -88" fill="#c0392b" stroke="' + INK + '" stroke-width="1.2"/>' : '') + '</g>';
  }

  var knight = K.svg(sky() + '<rect x="0" y="270" width="400" height="30" fill="#9cc78a"/>' +
    '<path d="M166 172 L160 238 L240 238 L234 172 Z" fill="' + STEEL2 + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M166 172 L160 238 L240 238 L234 172 Z" fill="none" stroke="#6b737c" stroke-width="1" stroke-dasharray="2 2"/>' +
    '<rect x="172" y="238" width="22" height="34" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="2"/><rect x="206" y="238" width="22" height="34" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M168 272 h30 v6 h-34 Z M202 272 h30 v6 h-30 Z" fill="' + STEEL2 + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M164 90 C180 80 220 80 236 90 L240 176 L160 176 Z" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="2.2"/>' +
    '<path d="M200 92 V170" stroke="' + STEEL2 + '" stroke-width="2"/>' +
    '<ellipse cx="156" cy="96" rx="20" ry="14" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="2"/><ellipse cx="244" cy="96" rx="20" ry="14" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<rect x="242" y="106" width="16" height="60" rx="6" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<rect x="240" y="164" width="22" height="18" rx="5" fill="' + STEEL2 + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M251 172 L251 60" stroke="#999" stroke-width="6" stroke-linecap="round"/><path d="M251 172 L251 60" stroke="' + INK + '" stroke-width="1" fill="none"/><rect x="238" y="176" width="26" height="6" fill="#8a6a30" stroke="' + INK + '"/><rect x="248" y="182" width="6" height="16" fill="#5a3a1a"/>' +
    '<path d="M108 104 L156 104 L156 160 C156 186 132 200 132 200 C132 200 108 186 108 160 Z" fill="#2e6fb0" stroke="' + INK + '" stroke-width="2.2"/>' +
    '<path d="M132 112 V188 M114 140 H150" stroke="#f6c443" stroke-width="7"/>' +
    '<path d="M174 40 C174 14 226 14 226 40 L226 80 L174 80 Z" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="2.2"/>' +
    '<path d="M180 50 H220 M180 58 H220" stroke="#333" stroke-width="3"/>' + [186, 194, 202, 210].map(function (x) { return '<circle cx="' + x + '" cy="70" r="1.6" fill="#333"/>'; }).join('') +
    '<path d="M200 14 C196 4 208 0 214 6 C210 8 206 10 204 16" fill="#c0392b" stroke="' + INK + '" stroke-width="1.5"/>' +
    lab(206, 30, 280, 20, 'sisak', 'start') + lab(214, 54, 280, 46, 'rostély (szemrés)', 'start') + lab(236, 96, 300, 80, 'vállvért', 'start') +
    lab(200, 130, 300, 116, 'mellvért', 'start') + lab(252, 172, 300, 160, 'páncélkesztyű', 'start') +
    lab(251, 140, 300, 138, 'kard', 'start') + lab(214, 210, 300, 214, 'sodronying\n(fémkarikákból)', 'start') +
    lab(132, 150, 92, 130, 'pajzs a lovag\ncímerével', 'end') + lab(180, 260, 100, 250, 'lábvért', 'end'),
    'Páncélos lovag felcímkézve: sisak, rostély, vállvért, mellvért, páncélkesztyű, kard, sodronying, pajzs, lábvért');

  function figure(x, h, c, item) {
    var s = h / 100;
    return '<g transform="translate(' + x + ' 250) scale(' + s + ')"><circle cx="0" cy="-88" r="11" fill="#f2c9a5" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M-14 -76 L14 -76 L18 -30 L-18 -30 Z" fill="' + c + '" stroke="' + INK + '" stroke-width="2"/><rect x="-12" y="-30" width="9" height="30" fill="#555"/><rect x="3" y="-30" width="9" height="30" fill="#555"/>' + (item || '') + '</g>';
  }
  var steps = K.svg('<rect width="400" height="300" fill="#fdf8ec"/><rect x="0" y="250" width="400" height="50" fill="#d9c79a"/>' +
    figure(70, 80, '#8fb3d9', '<rect x="16" y="-62" width="16" height="12" fill="#f6c443" stroke="' + INK + '"/>') +
    figure(200, 100, '#a9cba3', '<path d="M22 -70 L22 -10" stroke="#999" stroke-width="4"/><path d="M-36 -72 L-16 -72 L-16 -44 L-26 -36 L-36 -44 Z" fill="#c0392b" stroke="' + INK + '"/>') +
    figure(330, 122, STEEL, '<path d="M-20 -78 L20 -78" stroke="' + STEEL2 + '" stroke-width="6"/><path d="M26 -80 L40 -110" stroke="#999" stroke-width="4"/>') +
    t(70, 280, '1. apród', { s: 13, w: 700 }) + t(200, 280, '2. fegyverhordozó', { s: 13, w: 700 }) + t(330, 280, '3. lovag', { s: 13, w: 700 }) +
    t(70, 120, 'kb. 7 évesen', { s: 11.5 }) + t(200, 110, 'kb. 14 évesen', { s: 11.5 }) + t(330, 90, 'kb. 21 évesen', { s: 11.5 }) +
    '<path d="M110 200 C130 186 150 186 168 196" fill="none" stroke="' + INK + '" stroke-width="2"/><path d="M240 196 C262 182 282 182 296 190" fill="none" stroke="' + INK + '" stroke-width="2"/>',
    'A lovaggá válás lépései: apród, fegyverhordozó, lovag');

  var castleBig = K.svg(sky() + '<path d="M0 250 C80 236 320 236 400 250 L400 300 L0 300 Z" fill="#9cc78a" stroke="' + INK + '" stroke-width="1.2"/>' +
    /* lakótorony a fal mögött */
    '<rect x="236" y="56" width="54" height="100" fill="' + STONE2 + '" stroke="' + INK + '" stroke-width="2"/>' + merlons(236, 290, 56, 6) + slit(254, 80) + slit(268, 110) +
    '<path d="M263 50 V22 L284 28 L263 34" fill="#c0392b" stroke="' + INK + '" stroke-width="1.5"/>' +
    /* várfal */
    '<rect x="70" y="150" width="260" height="88" fill="' + STONE + '" stroke="' + INK + '" stroke-width="2"/>' + merlons(70, 330, 150, 8) +
    [100, 140, 260, 296].map(function (x) { return slit(x, 180); }).join('') +
    '<path d="M70 166 H330" stroke="' + STONE2 + '" stroke-width="1.5" stroke-dasharray="6 3"/>' +
    /* saroktornyok */
    '<rect x="44" y="120" width="40" height="118" fill="' + STONE + '" stroke="' + INK + '" stroke-width="2"/><path d="M40 120 L64 84 L88 120 Z" fill="' + ROOF + '" stroke="' + INK + '" stroke-width="2"/>' + slit(62, 150) +
    '<rect x="316" y="120" width="40" height="118" fill="' + STONE + '" stroke="' + INK + '" stroke-width="2"/><path d="M312 120 L336 84 L360 120 Z" fill="' + ROOF + '" stroke="' + INK + '" stroke-width="2"/>' + slit(334, 150) +
    /* kaputorony */
    '<rect x="168" y="112" width="64" height="126" fill="' + STONE + '" stroke="' + INK + '" stroke-width="2"/>' + merlons(168, 232, 112, 8) + slit(198, 130) +
    '<path d="M184 238 V200 A16 16 0 0 1 216 200 V238 Z" fill="#3a2a1a" stroke="' + INK + '" stroke-width="2"/>' +
    [190, 198, 206, 214].map(function (x) { return '<line x1="' + x + '" y1="190" x2="' + x + '" y2="216" stroke="#888" stroke-width="2"/>'; }).join('') + '<line x1="184" y1="204" x2="216" y2="204" stroke="#888" stroke-width="2"/><line x1="184" y1="214" x2="216" y2="214" stroke="#888" stroke-width="2"/>' +
    /* árok és felvonóhíd */
    '<rect x="30" y="242" width="340" height="16" rx="6" fill="#5b9bd5" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<rect x="182" y="238" width="36" height="24" fill="#8a5a2a" stroke="' + INK + '" stroke-width="1.5"/><path d="M186 238 L172 200 M214 238 L228 200" stroke="#555" stroke-width="1.5"/>' +
    lab(262, 70, 320, 40, 'lakótorony\n(öregtorony)', 'start') + lab(120, 144, 176, 80, 'pártázat\n(fogazott fal)', 'middle') +
    lab(102, 186, 20, 280, 'lőrés', 'start') + lab(150, 160, 30, 62, 'gyilokjáró\n(a fal tetején)', 'start') +
    lab(200, 120, 200, 22, 'kaputorony', 'middle') + lab(212, 196, 280, 196, 'csapórács', 'start') +
    lab(200, 254, 230, 286, 'felvonóhíd', 'start') + lab(330, 250, 380, 280, 'várárok', 'end') +
    lab(280, 200, 296, 222, 'várfal', 'start'),
    'Egy középkori vár részei: lakótorony, pártázat, lőrés, gyilokjáró, kaputorony, csapórács, felvonóhíd, várárok, saroktorony, várfal');

  var hill = K.svg(sky() +
    '<path d="M0 260 C60 250 90 120 170 100 C230 90 260 150 300 230 C320 260 360 262 400 262 L400 300 L0 300 Z" fill="#a9cba3" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M110 160 C120 150 140 140 150 136 M210 120 C230 140 240 160 250 180" fill="none" stroke="#7aa66a" stroke-width="3"/>' +
    castle(180, 102, 1, true) +
    '<path d="M196 50 L380 200 M196 50 L20 230" stroke="#c0392b" stroke-width="1.5" stroke-dasharray="6 4"/>' +
    [[330, 250], [356, 254], [60, 262]].map(function (p) { return '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><circle cx="0" cy="-20" r="5" fill="#555"/><rect x="-4" y="-15" width="8" height="15" fill="#555"/></g>'; }).join('') +
    lab(180, 60, 110, 40, 'messzire ellátnak', 'end') + lab(260, 160, 300, 120, 'meredek oldal:\nnehéz feljutni', 'start') +
    lab(342, 238, 320, 200, 'támadók', 'middle') + lab(184, 92, 250, 70, 'kőfal, torony', 'start'),
    'Hegytetőn álló vár: messzire ellátnak, a meredek oldalon nehéz feljutni a támadóknak');

  var mail = K.svg('<rect width="400" height="300" fill="#fdf8ec"/>' +
    (function () { var h = ''; for (var r = 0; r < 7; r++) for (var c = 0; c < 9; c++) { var x = 30 + c * 18 + (r % 2) * 9, y = 50 + r * 15; h += '<circle cx="' + x + '" cy="' + y + '" r="9" fill="none" stroke="' + STEEL2 + '" stroke-width="3"/><circle cx="' + x + '" cy="' + y + '" r="9" fill="none" stroke="' + INK + '" stroke-width=".6"/>'; } return h; })() +
    t(105, 180, 'SODRONYING', { s: 13, w: 700 }) + t(105, 196, 'egymásba fűzött fémkarikák', { s: 11 }) + t(105, 211, 'kb. 10–15 kg', { s: 11, w: 700 }) +
    '<path d="M250 40 C270 30 330 30 350 40 L356 150 L244 150 Z" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="2"/><path d="M300 44 V146" stroke="' + STEEL2 + '" stroke-width="2"/>' +
    '<ellipse cx="300" cy="96" rx="40" ry="10" fill="none" stroke="' + STEEL2 + '" stroke-width="1"/>' +
    t(300, 180, 'LEMEZPÁNCÉL', { s: 13, w: 700 }) + t(300, 196, 'kovácsolt acéllemezek', { s: 11 }) + t(300, 211, 'teljes páncél: kb. 15–25 kg', { s: 11, w: 700 }) +
    '<rect x="40" y="232" width="320" height="50" rx="10" fill="#fff" stroke="' + INK + '"/>' +
    t(200, 254, 'Összehasonlításul: egy mai tűzoltó felszerelése', { s: 11.5 }) + t(200, 271, 'a légzőkészülékkel együtt kb. 20–25 kg.', { s: 11.5 }) +
    lab(130, 80, 170, 110, 'karika', 'start') + '',
    'A sodronying egymásba fűzött karikákból áll, a lemezpáncél acéllemezekből');

  var joust = K.svg(sky() + '<rect x="0" y="220" width="400" height="80" fill="#d9c79a"/>' +
    '<rect x="20" y="190" width="360" height="16" fill="#8a5a2a" stroke="' + INK + '" stroke-width="1.5"/>' + [40, 120, 200, 280, 360].map(function (x) { return '<rect x="' + (x - 3) + '" y="206" width="6" height="30" fill="#6a4a22" stroke="' + INK + '"/>'; }).join('') +
    '<g><ellipse cx="90" cy="176" rx="42" ry="22" fill="#ffffff" stroke="' + INK + '" stroke-width="2"/><path d="M120 166 C140 150 150 140 158 132 L168 140 C160 152 150 166 132 178 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M60 190 V236 M78 194 V236 M104 194 V236 M120 190 V236" stroke="' + INK + '" stroke-width="6"/><path d="M60 190 V236 M78 194 V236 M104 194 V236 M120 190 V236" stroke="#fff" stroke-width="3.5"/>' +
    '<path d="M60 160 L120 160 L124 186 L56 186 Z" fill="#2e6fb0" stroke="' + INK + '"/>' +
    '<rect x="82" y="118" width="20" height="40" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="1.5"/><rect x="82" y="100" width="20" height="18" rx="6" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M100 132 L210 120" stroke="#c0392b" stroke-width="6" stroke-linecap="round"/><path d="M100 132 L210 120" stroke="#fff" stroke-width="2" stroke-dasharray="6 6"/><circle cx="212" cy="120" r="5" fill="#fff" stroke="' + INK + '"/></g>' +
    '<g><ellipse cx="310" cy="176" rx="42" ry="22" fill="#6b4a2a" stroke="' + INK + '" stroke-width="2"/><path d="M280 166 C260 150 250 140 242 132 L232 140 C240 152 250 166 268 178 Z" fill="#6b4a2a" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M280 190 V236 M296 194 V236 M322 194 V236 M340 190 V236" stroke="' + INK + '" stroke-width="6"/><path d="M280 190 V236 M296 194 V236 M322 194 V236 M340 190 V236" stroke="#6b4a2a" stroke-width="3.5"/>' +
    '<path d="M280 160 L340 160 L344 186 L276 186 Z" fill="#c0392b" stroke="' + INK + '"/>' +
    '<rect x="298" y="118" width="20" height="40" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="1.5"/><rect x="298" y="100" width="20" height="18" rx="6" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M300 132 L222 124" stroke="#2e6fb0" stroke-width="6" stroke-linecap="round"/></g>' +
    lab(160, 126, 160, 60, 'kopja (lándzsa)\ntompa véggel', 'middle') + lab(300, 198, 330, 268, 'palánk:\nelválasztja a lovakat', 'middle') +
    lab(90, 172, 40, 268, 'díszes lótakaró', 'start') + lab(92, 106, 40, 40, 'zárt sisak', 'start') + lab(310, 112, 320, 50, 'a cél: kiütni a\nmásikat a nyeregből', 'middle'),
    'Lovagi torna: két lovas kopjával vágtat egymás felé, a palánk két oldalán');

  var SH = 'M0 0 H160 V120 C160 180 80 212 80 212 C80 212 0 180 0 120 Z';
  var arms = K.svg('<rect width="400" height="300" fill="#fdf8ec"/>' +
    '<defs><clipPath id="kf-lv-cimer"><path d="' + SH + '"/></clipPath></defs>' +
    '<g transform="translate(110 56)"><g clip-path="url(#kf-lv-cimer)"><rect x="0" y="0" width="80" height="220" fill="#fff"/>' +
    [0, 1, 2, 3].map(function (i) { return '<rect x="0" y="' + (i * 53) + '" width="80" height="26.5" fill="#c8102e"/>'; }).join('') +
    '<rect x="80" y="0" width="80" height="220" fill="#c8102e"/>' +
    '<path d="M82 172 C88 146 100 142 106 152 C110 126 130 126 134 152 C140 142 152 146 160 172 Z" fill="#2e7d32" stroke="' + INK + '" stroke-width="1.2"/></g>' +
    '<path d="M108 142 L108 132 L114 137 L120 127 L126 137 L132 132 L132 142 Z" fill="#f6c443" stroke="' + INK + '"/>' +
    '<rect x="115" y="40" width="10" height="90" fill="#fff" stroke="' + INK + '"/><rect x="100" y="56" width="40" height="9" fill="#fff" stroke="' + INK + '"/><rect x="104" y="78" width="32" height="9" fill="#fff" stroke="' + INK + '"/>' +
    '<path d="' + SH + '" fill="none" stroke="' + INK + '" stroke-width="2.5"/>' +
    '<g transform="translate(80 -6)"><path d="M-30 0 C-30 -20 30 -20 30 0 Z" fill="#f6c443" stroke="' + INK + '" stroke-width="1.5"/><rect x="-32" y="-2" width="64" height="7" fill="#f6c443" stroke="' + INK + '"/>' +
    '<path d="M0 -17 L4 -30 M-3 -26 L9 -24" stroke="' + INK + '" stroke-width="2"/><circle cx="-14" cy="2" r="2" fill="#c8102e"/><circle cx="14" cy="2" r="2" fill="#2e6fb0"/><circle cx="0" cy="2" r="2" fill="#2e7d32"/></g></g>' +
    lab(150, 82, 60, 50, 'Árpád-sávok\n(vörös–ezüst)', 'middle') + lab(235, 116, 312, 100, 'kettős kereszt', 'start') +
    lab(252, 210, 312, 236, 'hármas halom', 'start') + lab(240, 192, 312, 196, 'kis korona', 'start') + lab(200, 34, 290, 28, 'Szent Korona', 'start') +
    t(200, 290, 'Magyarország címere – a címer elemeit jelképnek hívjuk.', { s: 11.5 }),
    'Magyarország címere: balra Árpád-sávok, jobbra zöld hármas halmon arany korona, abból ezüst kettős kereszt; fölötte a Szent Korona');

  var siege = K.svg(sky() + '<rect x="0" y="250" width="400" height="50" fill="#9cc78a"/>' +
    '<rect x="300" y="90" width="100" height="160" fill="' + STONE + '" stroke="' + INK + '" stroke-width="2"/>' + merlons(300, 400, 90, 10) + slit(330, 140) + slit(370, 180) +
    '<path d="M296 104 C286 120 286 140 290 150" fill="none" stroke="#d9534f" stroke-width="3"/><path d="M286 152 l4 6 l4 -6" fill="#d9534f"/>' +
    '<g transform="translate(70 250)"><path d="M-40 0 L40 0 L20 -20 L-20 -20 Z" fill="#8a5a2a" stroke="' + INK + '" stroke-width="1.5"/><path d="M0 -20 L0 -110" stroke="#6a4a22" stroke-width="6"/>' +
    '<path d="M-40 -100 L50 -130" stroke="#8a5a2a" stroke-width="6" stroke-linecap="round"/><rect x="38" y="-140" width="20" height="22" fill="#555" stroke="' + INK + '"/><path d="M-40 -100 L-46 -70" stroke="' + INK + '"/><circle cx="-46" cy="-64" r="7" fill="#888" stroke="' + INK + '"/></g>' +
    '<g transform="translate(200 250)"><rect x="-26" y="-150" width="52" height="150" fill="#b07a44" stroke="' + INK + '" stroke-width="2"/>' + [-120, -90, -60, -30].map(function (y) { return '<line x1="-26" y1="' + y + '" x2="26" y2="' + y + '" stroke="' + INK + '"/>'; }).join('') +
    '<circle cx="-16" cy="0" r="8" fill="#6a4a22" stroke="' + INK + '"/><circle cx="16" cy="0" r="8" fill="#6a4a22" stroke="' + INK + '"/><path d="M26 -150 L70 -160" stroke="#8a5a2a" stroke-width="5"/></g>' +
    '<g transform="translate(262 250)"><rect x="-26" y="-26" width="52" height="16" fill="#8a5a2a" stroke="' + INK + '"/><path d="M-40 -18 L40 -18" stroke="#6a4a22" stroke-width="10" stroke-linecap="round"/><path d="M40 -24 l8 6 l-8 6" fill="#555"/><circle cx="-14" cy="-6" r="6" fill="#6a4a22"/><circle cx="14" cy="-6" r="6" fill="#6a4a22"/></g>' +
    '<path d="M286 248 L330 96" stroke="#8a5a2a" stroke-width="4"/><path d="M296 248 L340 96" stroke="#8a5a2a" stroke-width="4"/>' + [0.2, 0.4, 0.6, 0.8].map(function (k) { return '<line x1="' + (286 + 44 * k) + '" y1="' + (248 - 152 * k) + '" x2="' + (296 + 44 * k) + '" y2="' + (248 - 152 * k) + '" stroke="#8a5a2a" stroke-width="3"/>'; }).join('') +
    '<path d="M120 120 C160 60 230 50 300 70" fill="none" stroke="' + INK + '" stroke-dasharray="4 4"/><circle cx="120" cy="120" r="2" fill="' + INK + '"/>' +
    lab(40, 150, 20, 40, 'ellensúlyos\nhajítógép', 'start') + lab(200, 160, 130, 200, 'ostromtorony', 'end') + lab(262, 236, 236, 272, 'faltörő kos', 'middle') +
    lab(320, 130, 380, 60, 'létra', 'end') + lab(290, 140, 250, 100, 'a védők forró\nvizet öntenek', 'end'),
    'Ostromgépek: ellensúlyos hajítógép, ostromtorony, faltörő kos, létra; a védők a falról védekeznek');

  var eger = K.svg(sky() + '<path d="M0 250 C80 230 140 160 220 150 C300 144 340 220 400 236 L400 300 L0 300 Z" fill="#a9cba3" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M150 170 L170 140 L300 140 L320 170 Z" fill="' + STONE + '" stroke="' + INK + '" stroke-width="2"/>' + merlons(170, 300, 140, 7) +
    '<rect x="200" y="104" width="30" height="36" fill="' + STONE + '" stroke="' + INK + '" stroke-width="2"/><path d="M196 104 L215 84 L234 104 Z" fill="' + ROOF + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M215 84 V66 L232 72 L215 78" fill="#c8102e" stroke="' + INK + '"/><path d="M215 72 H232" stroke="#fff" stroke-width="2"/>' +
    [[40, 262], [72, 268], [104, 262], [340, 262], [372, 268]].map(function (p) { return '<path d="M' + (p[0] - 14) + ' ' + p[1] + ' L' + p[0] + ' ' + (p[1] - 22) + ' L' + (p[0] + 14) + ' ' + p[1] + ' Z" fill="#f2e2b4" stroke="' + INK + '" stroke-width="1.5"/>'; }).join('') +
    '<path d="M120 220 C140 200 150 190 160 180" stroke="' + INK + '" stroke-width="1.5" stroke-dasharray="4 3" fill="none"/>' +
    '<path d="M230 200 C250 210 270 210 286 200" fill="none" stroke="#6a4a22" stroke-width="3" stroke-dasharray="3 3"/>' +
    lab(215, 120, 300, 60, 'Dobó István és\nkb. 2000 védő', 'start') + lab(72, 252, 60, 200, 'török sátrak:\nsokszoros túlerő', 'middle') +
    lab(258, 206, 318, 220, 'akna a fal alá', 'start') + lab(176, 156, 126, 120, 'falak, bástyák:\nnapról napra javítják', 'end'),
    'Eger vára 1552-ben: a védők a várban, körülöttük a török tábor; a támadók aknát ásnak a fal alá');

  var map = K.svg('<rect width="400" height="300" fill="#e3f0f7"/>' + K.huMap([
      { lon: 20.38, lat: 47.9, t: 'Eger', a: 'start' },
      { lon: 16.54, lat: 47.39, t: 'Kőszeg', a: 'start' },
      { lon: 17.8, lat: 46.05, t: 'Szigetvár', a: 'start' },
      { lon: 18.97, lat: 47.79, t: 'Visegrád', a: 'end' },
      { lon: 20.69, lat: 48.1, t: 'Diósgyőr', a: 'start' },
      { lon: 19.04, lat: 47.5, t: 'Budai vár', a: 'end' }
    ]),
    'Vázlatos Magyarország-térkép: Eger, Kőszeg, Szigetvár, Visegrád, Diósgyőr, Budai vár');

  var hussar = K.svg(sky() + '<rect x="0" y="250" width="400" height="50" fill="#9cc78a"/>' +
    '<ellipse cx="190" cy="196" rx="70" ry="26" fill="#3a2a1a" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M250 186 C270 160 286 140 292 126 L306 132 C302 150 290 172 266 196 Z" fill="#3a2a1a" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M140 212 L130 250 M160 216 L156 250 M220 216 L226 250 M240 212 L250 250" stroke="#3a2a1a" stroke-width="8" stroke-linecap="round"/>' +
    '<path d="M122 190 C100 196 92 214 96 230" fill="none" stroke="#3a2a1a" stroke-width="6"/>' +
    '<path d="M172 182 L172 120 L206 120 L208 182 Z" fill="#2e6fb0" stroke="' + INK + '" stroke-width="2"/>' + [132, 142, 152, 162].map(function (y) { return '<path d="M176 ' + y + ' H204" stroke="#f6c443" stroke-width="2"/>'; }).join('') +
    '<path d="M168 120 C150 130 146 160 150 176 L164 176 C162 160 166 140 176 128 Z" fill="#c0392b" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<circle cx="190" cy="106" r="12" fill="#f2c9a5" stroke="' + INK + '" stroke-width="2"/><rect x="178" y="74" width="24" height="24" fill="#222" stroke="' + INK + '"/><path d="M190 74 V62" stroke="#fff" stroke-width="3"/>' +
    '<path d="M206 136 C240 120 262 96 270 70" fill="none" stroke="#bbb" stroke-width="4"/><path d="M206 136 C240 120 262 96 270 70" fill="none" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M180 182 L188 230" stroke="#6a4a22" stroke-width="4"/>' +
    lab(190, 80, 134, 50, 'csákó (magas sapka)', 'end') + lab(160, 150, 120, 130, 'mente\n(vállra vetett kabát)', 'end') +
    lab(196, 150, 280, 164, 'dolmány\n(zsinóros zubbony)', 'start') + lab(262, 90, 320, 60, 'szablya\n(ívelt kard)', 'start') +
    lab(240, 210, 296, 230, 'gyors, könnyű ló', 'start') + t(200, 284, 'Így néztek ki a huszárok a későbbi századokban.', { s: 11.5 }),
    'Huszár lovon: csákó, mente, dolmány, szablya, könnyű ló');

  var cover = K.svg(sky() + '<path d="M0 230 C80 180 140 130 220 120 C300 114 350 190 400 200 L400 300 L0 300 Z" fill="#9cc78a" stroke="' + INK + '" stroke-width="1.2"/>' +
    castle(230, 130, 1.6, true) + '<circle cx="60" cy="56" r="22" fill="#f6c443" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<g transform="translate(90 260)"><path d="M-16 -70 L16 -70 L16 -20 C16 -6 0 0 0 0 C0 0 -16 -6 -16 -20 Z" fill="#2e6fb0" stroke="' + INK + '" stroke-width="2"/><path d="M0 -66 V-6 M-12 -46 H12" stroke="#f6c443" stroke-width="5"/>' +
    '<path d="M24 -10 L24 -110" stroke="#bbb" stroke-width="5"/><rect x="14" y="-14" width="20" height="5" fill="#8a6a30"/></g>',
    'Vár a dombtetőn, lovagi pajzs és kard');

  var stickerRead = '<circle cx="50" cy="50" r="46" fill="#e3f0f7"/><path d="M28 18 H72 V52 C72 72 50 84 50 84 C50 84 28 72 28 52 Z" fill="#2e6fb0" stroke="#2b2b2b" stroke-width="2.5"/>' +
    '<path d="M50 22 V80 M32 44 H68" stroke="#f6c443" stroke-width="7"/><path d="M28 18 H72 V52 C72 72 50 84 50 84 C50 84 28 72 28 52 Z" fill="none" stroke="#2b2b2b" stroke-width="2.5"/>';
  var stickerQuiz = '<circle cx="50" cy="50" r="46" fill="#e3f0f7"/><path d="M8 78 C30 70 70 70 92 78 L92 100 L8 100 Z" fill="#9cc78a"/>' +
    '<rect x="34" y="36" width="32" height="42" fill="#cfc6b4" stroke="#2b2b2b" stroke-width="2"/>' + merlons(34, 66, 36, 5.3).replace(/stroke-width="1.2"/g, 'stroke-width="1.5"') +
    '<path d="M44 78 V66 A6 6 0 0 1 56 66 V78 Z" fill="#5a3a1a"/><rect x="47" y="44" width="4" height="10" fill="#333"/>' +
    '<path d="M50 31 V14 L64 19 L50 24" fill="#c8102e" stroke="#2b2b2b" stroke-width="1.2"/>';

  S.addFuzet({
    id: 'lovagok-varak', order: 4, title: 'Lovagok és várak', icon: '🏰', color: '#7a4a2a',
    blurb: 'Páncél, címer, lovagi torna – és a magyar várak hős védői Egertől Szigetvárig.',
    cover: cover,
    links: [
      { href: '#/tantargy/tori-alap', label: '📜 Történelem alapok' },
      { href: '#/lecke/tori-alap/kozepkor', label: '🏰 Lecke: a középkor' },
      { href: '#/lecke/tortenelem/torok-kor', label: '⚔️ Lecke: a török kor' },
      { href: '#/idovonal', label: '⏳ Idővonal-játék' }
    ],
    pages: [
      { type: 'abra', title: 'Kik voltak a lovagok?', art: knight, caption: 'Egy késő középkori lovag teljes fegyverzetben (egyszerűsített rajz).',
        text: ['A **lovagok** a középkor páncélos, lovon harcoló katonái voltak, többnyire nemesek. Gyerekkoruktól tanulták a lovaglást, a kardvívást és a jó modort.',
          'A lovagnak esküt kellett tennie: hűséges lesz az uralkodójához, védi a gyengéket, és becsülettel harcol.'] },
      { type: 'idovonal', title: 'Hogyan lett valakiből lovag?', art: steps, caption: 'A lovaggá válás hosszú tanulással járt (az életkorok tájékoztató jellegűek).',
        items: [
          { y: 'kb. 7 évesen', t: '**Apród**: egy lovag vagy egy főúr udvarába került. Felszolgált, üzeneteket vitt, és megtanulta a jó modort.' },
          { y: 'kb. 14 évesen', t: '**Fegyverhordozó**: a lovag segítője lett. Gondozta a lovát és a fegyvereit, vele tartott a csatákba, és edzett.' },
          { y: 'kb. 21 évesen', t: '**Lovaggá ütés**: ünnepélyes szertartáson a kard lapjával megérintették a vállát – ettől kezdve lovag volt.' }
        ],
        text: ['Senki sem született lovagnak: sok évig kellett tanulni és szolgálni.'] },
      { type: 'abra', title: 'Egy középkori vár részei', art: castleBig, caption: 'Egy elképzelt kővár elölről. A valódi várak nagyon különbözőek voltak.',
        text: ['A vár egyszerre volt **otthon** és **erőd**. A vastag fal mögött lakott a várúr a családjával, a katonák és a szolgák. Volt benne kút, kamra, istálló, kovácsműhely és kápolna is.'],
        tudtad: 'A várfal tetején futó folyosó neve **gyilokjáró**. A fogazott falrész, a pártázat mögé bújva lőttek a védők.' },
      { type: 'kerdes', title: 'Miért épültek a várak hegytetőre?', art: hill, caption: 'A hegytetőről messzire ellátni, felfelé pedig nehéz támadni.',
        text: ['A hegytetőről **messzire el lehetett látni**, így a védők időben észrevették az ellenséget. A meredek hegyoldalon a támadók nehezen jutottak fel, ostromgépeiket sem tudták könnyen odavinni.',
          'Magyarországon a **tatárjárás** (1241–1242) után épült sok kővár. A tatárok a fából és földből épült erősségeket könnyen elfoglalták, de a kővárakkal nem bírtak. Ezért **IV. Béla király** arra biztatta a nemeseket, hogy kővárakat építsenek.'],
        extra: 'IV. Béla a tatárjárás után birtokadományokkal ösztönözte a kővárak építését; a 13. század második felében tucatjával emelkedtek új várak (pl. Visegrád fellegvára is ekkor épült). A várak egy részét a későbbi évszázadokban – a török háborúk idején – korszerű, földdel töltött bástyákkal erősítették meg.' },
      { type: 'kerdes', title: 'Milyen nehéz volt a páncél?', art: mail, caption: 'A sodronying és a lemezpáncél.',
        text: ['Sokan azt hiszik, hogy a páncélos lovagot daruval kellett a lóra emelni. Ez nem igaz! Egy teljes lemezpáncél kb. **15–25 kg** volt, és a súlya eloszlott az egész testen.',
          'Egy edzett lovag páncélban is fel tudott ugrani a lovára, futni és harcolni tudott. A korábbi **sodronying** több ezer apró, egymásba fűzött fémkarikából készült.'],
        tudtad: 'A páncél alá vastag, bélelt ruhát vettek: ez felfogta az ütéseket, és megóvta a bőrt a fém dörzsölésétől.' },
      { type: 'kerdes', title: 'Mi az a lovagi torna?', art: joust, caption: 'Kopjatörés: a lovasok a palánk két oldalán vágtatnak egymás felé.',
        text: ['A **lovagi torna** a lovagok versenye volt, sok nézővel, zászlókkal és zenével. A legismertebb versenyszám a **kopjatörés**: két lovas teljes vágtában, tompa végű kopjával próbálta kiütni egymást a nyeregből.',
          'A tornán a lovagok gyakoroltak, és megmutathatták ügyességüket. A győztes díjat és nagy dicsőséget kapott.'] },
      { type: 'kerdes', title: 'Mit jelent a címer?', art: arms, caption: 'Magyarország címere (egyszerűsített rajz).',
        text: ['Páncélban, zárt sisakban nem lehetett látni, ki kicsoda. Ezért a lovagok a pajzsukra **címert** festettek: színekből és jelképekből álló, egyedi jelet. A címert apáról fiúra örökítették.',
          'Az országoknak is van címerük. **Magyarország címerének** bal oldalán a vörös–ezüst **Árpád-sávok** láthatók. A jobb oldalon, vörös mezőben, a zöld **hármas halom** közepén arany korona van, és abból emelkedik ki az ezüst **kettős kereszt**. A pajzs fölött a **Szent Korona** áll.'],
        tudtad: 'Te is tervezhetsz saját címert! Gondold ki, mi jellemez téged – egy állat, egy szín, egy tárgy –, és rajzold egy pajzsra.' },
      { type: 'abra', title: 'Hogyan ostromoltak egy várat?', art: siege, caption: 'Középkori ostromeszközök (egyszerűsített rajz).',
        text: ['Az **ellensúlyos hajítógép** nagy köveket repített a falakra. A **faltörő kossal** a kaput döngették, az **ostromtornyokból** és **létrákról** a falakra próbáltak feljutni. Később megjelentek az **ágyúk** is.',
          'A védők lőrésekből lőttek, köveket dobtak, forró vizet öntöttek a támadókra, és éjjel kijavították a falakat. Az ostromlók néha hónapokig ostromoltak egy várat, hogy a védőknek elfogyjon az élelme.'] },
      { type: 'kerdes', title: 'Mi történt Egerben 1552-ben?', art: eger, caption: 'Eger vára az ostrom idején (elképzelt, egyszerűsített rajz).',
        text: ['1552-ben hatalmas **török sereg** vonult Eger vára alá. A várat **Dobó István** várkapitány védte, mindössze kb. **2000 védővel** – a támadók sokszorosan többen voltak.',
          'A törökök hetekig lőtték ágyúkkal a falakat, aknákat ástak alájuk, és többször rohamra indultak. A védők – a hagyomány szerint az **egri asszonyok** segítségével is – minden rohamot visszavertek. **Október 18-án** a török sereg feladta, és elvonult. Eger megmaradt!'],
        tudtad: 'Az ostromról Gárdonyi Géza írt híres regényt: az Egri csillagokat. Az ostrom után nem sokkal Tinódi Lantos Sebestyén énekben is elmesélte a történetét.',
        extra: 'A török hadat Kara Ahmed és Ali pasa vezette; a létszámbecslések bizonytalanok (a több tízezres becslések a gyakoriak). Az ostrom 1552 szeptemberének elejétől október 18-ig, több mint öt hétig tartott. A védők között volt Mekcsey István várkapitány-társ és Bornemissza Gergely, aki gyújtószerkezeteket készített. Eger 1596-ban került török kézre.' },
      { type: 'abra', title: 'Híres magyar várak', art: map, caption: 'Vázlatos térkép néhány híres magyar várral.',
        text: ['**Eger** (1552): Dobó István és katonái megvédték a török ellen. **Kőszeg** (1532): Jurisics Miklós kis csapata több mint három hétig feltartotta a hatalmas török sereget. **Szigetvár** (1566): Zrínyi Miklós hősi kitörésben esett el; az ostrom alatt meghalt Szulejmán szultán is.',
          '**Visegrád** fellegvárában őrizték egy ideig a Szent Koronát. **Diósgyőr** várát Nagy Lajos király építtette át pompás lakóhellyé.'] },
      { type: 'kerdes', title: 'Kik voltak a huszárok?', art: hussar, caption: 'Huszár a 18–19. századi viseletben.',
        text: ['A **huszárok** gyors, könnyű fegyverzetű magyar lovas katonák voltak. Nem viseltek nehéz páncélt: a sebesség és a meglepetés volt az erejük.',
          'A huszárság olyan híres lett, hogy sok ország átvette – a nevével együtt. A „huszár” szó magyarból került be például az angolba (hussar) és a németbe (Husar) is.'] },
      { type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🚽', t: 'A várak „vécéje”, az **árnyékszék**, gyakran egy kis kiugró fülke volt a fal oldalán – alul nyitott, és lefelé szabadon esett ki minden!' },
          { icon: '🛡️', t: 'A lovaggá ütéskor a kard **lapjával** érintették meg a vállat – sosem az élével.' },
          { icon: '🐎', t: 'A lovag legdrágább „felszerelése” a jól kiképzett harci ló volt. Egy ilyen ló többet érhetett, mint egy egész falu egy évi termése.' },
          { icon: '🔔', t: 'A déli harangszót III. Callixtus pápa rendelte el 1456-ban imára a török elleni harcért; Hunyadi János nándorfehérvári győzelme után a győzelem emlékévé is vált.' }
        ] }
    ],
    quiz: [
      { q: 'Ki volt Eger várkapitánya az 1552-es török ostrom idején?', options: ['Zrínyi Miklós', 'Dobó István', 'Jurisics Miklós', 'Hunyadi János'], answer: 1, explain: 'Dobó István kb. 2000 védővel tartotta meg a várat.' },
      { q: 'Melyik évben védték meg sikerrel Eger várát a török sereg ellen?', options: ['1241', '1456', '1552', '1848'], answer: 2, explain: '1552 őszén; a török sereg október 18-án vonult el.' },
      { q: 'Mi volt a lovaggá válás ELSŐ lépése?', options: ['Apród', 'Fegyverhordozó', 'Király', 'Huszár'], answer: 0, explain: 'Apród → fegyverhordozó → lovag.' },
      { q: 'Mire való a felvonóhíd?', options: ['Ezen húzták fel a lovakat a toronyba', 'Felhúzva elzárja a várárok feletti utat a kapuhoz', 'Ezen mosták a ruhákat', 'Ezen gurultak le az ágyúgolyók'], answer: 1, explain: 'Ha felhúzták, az árok fölött nem lehetett a kapuhoz jutni.' },
      { q: 'Melyik király biztatta kővárak építésére a nemeseket a tatárjárás után?', options: ['Mátyás király', 'Szent István', 'IV. Béla', 'Nagy Lajos'], answer: 2, explain: 'IV. Béla a tatárjárás (1241–1242) tanulságai alapján.' }
    ],
    stickers: { read: { name: 'Lovagi pajzs', svg: stickerRead }, quiz: { name: 'Vártorony', svg: stickerQuiz } }
  });
})();
