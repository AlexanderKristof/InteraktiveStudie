/* Képes füzet: Lovagok és várak (magyar várakkal). Formátum: js/kepesfuzet.js.
 * Tények: tatárjárás 1241–1242, utána IV. Béla kővárépítési programja; Kőszeg ostroma 1532 (Jurisics Miklós);
 * Eger ostroma 1552 ősze – október 18. (Dobó István, kb. 2000 védő, sokszoros török túlerő; Tinódi Lantos Sebestyén éneke);
 * Szigetvár 1566 (Zrínyi Miklós; I. Szulejmán szultán az ostrom alatt meghalt); Eger 1596-ban került török kézre. */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, t = K.t, lab = K.lab, mix = K.mix;
  var INK = '#2b2b2b', STONE = '#d3cab6', STONE2 = '#b8ae99', ROOF = '#a8482e', STEEL = '#c3cad3', STEEL2 = '#9aa3ad';
  function sky() { return K.sky('#cfe6f5', '#f2f6f0'); }
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.8) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function steel() { return K.grad('l', ['#eef2f6', '#c3cad3', '#8f99a4', '#c9d0d8'], { x1: 0, y1: 0, x2: 1, y2: 0.2 }); }
  /* kőfal: alapszín + kváderminta + oldalárnyék */
  function wall(x, y, w, h, c, sh) {
    c = c || STONE;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + K.grad('l', [mix(c, 0.12), c, mix(c, -0.12)], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="' + INK + '" stroke-width="1.8"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + K.pat('bricks', mix(c, -0.45), { s: sh || 0.8, op: 0.5 }) + '"/>';
  }
  function merlons(x1, x2, y, w) { var h = ''; for (var x = x1; x + w <= x2 + .1; x += w * 2) h += '<rect x="' + x + '" y="' + (y - w) + '" width="' + w + '" height="' + w + '" fill="' + STONE + '" stroke="' + INK + '" stroke-width="1.2"/>'; return h; }
  function slit(x, y) { return '<rect x="' + x + '" y="' + y + '" width="4" height="14" rx="2" fill="#2a2420" stroke="' + mix(STONE, -0.4) + '" stroke-width=".8"/>'; }
  function roof(x1, x2, yb, h) { var m = (x1 + x2) / 2; return P('M' + (x1 - 4) + ' ' + yb + ' L' + m + ' ' + (yb - h) + ' L' + (x2 + 4) + ' ' + yb + ' Z', K.grad('l', [mix(ROOF, 0.2), ROOF, mix(ROOF, -0.3)], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.8) + '<path d="M' + (x1 - 4) + ' ' + yb + ' L' + m + ' ' + (yb - h) + ' L' + (x2 + 4) + ' ' + yb + ' Z" fill="' + K.pat('scales', '#5a1a0a', { s: 0.7, op: 0.45 }) + '"/>'; }
  function flag(x, y, c) { return '<path d="M' + x + ' ' + y + ' V' + (y - 18) + '" stroke="' + INK + '" stroke-width="1.5"/>' + P('M' + x + ' ' + (y - 18) + ' C' + (x + 6) + ' ' + (y - 21) + ' ' + (x + 12) + ' ' + (y - 15) + ' ' + (x + 18) + ' ' + (y - 17) + ' L' + (x + 18) + ' ' + (y - 9) + ' C' + (x + 12) + ' ' + (y - 7) + ' ' + (x + 6) + ' ' + (y - 13) + ' ' + x + ' ' + (y - 10) + ' Z', c || '#c0392b', 1.2); }
  function castle(ox, oy, s, fl) { /* kis vár ikon (borító, térkép) */
    return '<g transform="translate(' + ox + ' ' + oy + ') scale(' + s + ')">' + wall(-30, -30, 60, 30) + merlons(-30, 30, -30, 6) +
      wall(-12, -62, 24, 32) + roof(-12, 12, -62, 20) +
      '<path d="M-7 0 V-14 A7 7 0 0 1 7 -14 V0 Z" fill="#4a2e14" stroke="' + INK + '"/>' + slit(-2, -54) + (fl ? flag(0, -82) : '') + '</g>';
  }
  /* ló oldalnézetben (jobbra néz); talppont (x, y), s méret (1 ≈ 220 hosszú, 180 magas) */
  var HORSE = 'M-70 -112 C-40 -118 10 -112 40 -116 C60 -128 80 -150 92 -164 L94 -180 L101 -170 C110 -166 122 -150 132 -130 C136 -122 134 -114 126 -112 C116 -114 108 -122 100 -124 C90 -124 78 -110 70 -98 C64 -88 62 -80 58 -70 C40 -62 -20 -62 -46 -66 C-66 -68 -84 -80 -84 -100 C-82 -108 -76 -112 -70 -112 Z';
  function fleg(x, top) { return 'M' + (x - 8) + ' ' + top + ' C' + (x - 9) + ' ' + (top + 18) + ' ' + (x - 7) + ' -46 ' + (x - 7) + ' -40 L' + (x - 5) + ' -14 C' + (x - 7) + ' -8 ' + (x - 7) + ' -4 ' + (x - 7) + ' 0 L' + (x + 8) + ' 0 L' + (x + 5) + ' -7 C' + (x + 3) + ' -11 ' + (x + 3) + ' -14 ' + (x + 3) + ' -16 L' + (x + 3) + ' -40 C' + (x + 5) + ' -46 ' + (x + 8) + ' ' + (top + 18) + ' ' + (x + 8) + ' ' + top + ' Z'; }
  function hleg(x, top) { return 'M' + (x - 16) + ' ' + top + ' C' + (x - 22) + ' ' + (top + 28) + ' ' + (x - 14) + ' -52 ' + (x - 11) + ' -46 L' + (x - 6) + ' -14 C' + (x - 8) + ' -8 ' + (x - 8) + ' -4 ' + (x - 8) + ' 0 L' + (x + 7) + ' 0 L' + (x + 4) + ' -7 C' + (x + 2) + ' -12 ' + (x + 2) + ' -14 ' + (x + 2) + ' -16 L' + (x + 2) + ' -44 C' + (x + 6) + ' -56 ' + (x + 14) + ' ' + (top + 20) + ' ' + (x + 16) + ' ' + top + ' Z'; }
  function horse(x, y, s, c, o) {
    o = o || {};
    var flip = o.flip ? -1 : 1, far = mix(c, -0.3), body = K.grad('l', [mix(c, 0.18), c, mix(c, -0.2)]), mane = o.mane || mix(c, -0.55);
    var h = '<g transform="translate(' + x + ' ' + y + ') scale(' + (s * flip) + ' ' + s + ')" stroke-linejoin="round">' +
      P(fleg(48, -72), far, 1.6 / s) + P(hleg(-54, -78), far, 1.6 / s) +
      P('M-82 -102 C-102 -98 -106 -66 -98 -38 C-94 -60 -90 -80 -76 -96 Z', mane, 1.4 / s) +
      P(HORSE, body, 1.8 / s) +
      P('M40 -116 C60 -128 80 -150 92 -164 L98 -166 C92 -150 80 -132 70 -120 C62 -114 52 -112 40 -112 Z', mane, 1.2 / s) +
      '<circle cx="106" cy="-150" r="2.6" fill="' + INK + '"/><path d="M124 -122 q3 -2 5 1 M118 -113 L128 -114" fill="none" stroke="' + INK + '" stroke-width="' + (1.2 / s).toFixed(2) + '"/>' +
      '<path d="M-40 -100 C-20 -96 0 -96 20 -100" fill="none" stroke="' + INK + '" stroke-width="' + (0.8 / s).toFixed(2) + '" opacity=".4"/>' +
      (o.cloth ? o.cloth : '') +
      P(fleg(36, -72), body, 1.6 / s) + P(hleg(-40, -80), body, 1.6 / s) +
      '<path d="M29 0 h15 M-48 0 h15" stroke="#3a2a1a" stroke-width="' + (4 / s).toFixed(1) + '"/>' + (o.extra || '') + '</g>';
    return h;
  }

  /* álló lovag szemből, teljes vértben */
  var knight = K.svg(sky() + K.ground(270, { c: '#9cc78a', pat: 'grass' }) + K.shadow(200, 278, 70, 6) +
    '<g stroke="' + INK + '" stroke-linejoin="round">' +
    /* sodronying szoknya */
    '<path d="M164 172 L158 238 L242 238 L236 172 Z" fill="' + STEEL2 + '" stroke-width="2"/><path d="M164 172 L158 238 L242 238 L236 172 Z" fill="' + K.pat('scales', '#4a525c', { s: 0.55, op: 0.8 }) + '" stroke="none"/>' +
    /* lábvért */
    '<path d="M172 236 L170 272 L194 272 L196 236 Z M206 236 L204 272 L228 272 L230 236 Z" fill="' + steel() + '" stroke-width="2"/>' +
    '<ellipse cx="183" cy="252" rx="10" ry="6" fill="' + steel() + '" stroke-width="1.5"/><ellipse cx="217" cy="252" rx="10" ry="6" fill="' + steel() + '" stroke-width="1.5"/>' +
    '<path d="M166 272 h30 l2 8 h-36 Z M204 272 h30 l4 8 h-36 Z" fill="' + STEEL2 + '" stroke-width="1.5"/>' +
    /* mellvért */
    '<path d="M164 90 C180 80 220 80 236 90 L240 176 C220 184 180 184 160 176 Z" fill="' + steel() + '" stroke-width="2.2"/>' +
    '<path d="M200 92 C196 120 196 150 200 174" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/><path d="M200 92 C204 120 204 150 200 174" fill="none" stroke="' + STEEL2 + '" stroke-width="1.5"/>' +
    '<path d="M162 156 C180 162 220 162 238 156 M161 166 C180 172 220 172 239 166" fill="none" stroke-width="1.2"/>' +
    [[170, 98], [230, 98], [168, 150], [232, 150]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.8" fill="#6b737c"/>'; }).join('') +
    /* vállvértek, kar */
    '<path d="M136 96 C136 80 160 78 172 88 L170 112 C158 116 140 112 136 96 Z M264 96 C264 80 240 78 228 88 L230 112 C242 116 260 112 264 96 Z" fill="' + steel() + '" stroke-width="2"/>' +
    '<path d="M140 100 C150 106 160 106 170 102 M260 100 C250 106 240 106 230 102" fill="none" stroke-width="1"/>' +
    '<path d="M242 110 L258 110 L258 166 L242 166 Z" fill="' + steel() + '" stroke-width="2"/><ellipse cx="250" cy="138" rx="10" ry="6" fill="' + steel() + '" stroke-width="1.4"/>' +
    '<path d="M238 164 L262 164 L264 182 L240 184 Z" fill="' + K.body(STEEL2) + '" stroke-width="2"/><path d="M244 170 h16 M244 176 h16" stroke-width="1"/>' +
    /* kard */
    '<path d="M248 60 L254 60 L254 170 L248 170 Z" fill="' + K.grad('l', ['#ffffff', '#aab3bc'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke-width="1.2"/><path d="M248 60 L251 50 L254 60 Z" fill="#dfe5ea" stroke-width="1.2"/>' +
    '<rect x="236" y="176" width="30" height="6" rx="2" fill="' + K.body('#c9a040') + '" stroke-width="1.2"/><rect x="248" y="182" width="6" height="16" fill="#5a3a1a" stroke-width="1"/><circle cx="251" cy="201" r="4" fill="' + K.ball('#c9a040') + '" stroke-width="1"/>' +
    /* pajzs */
    '<path d="M104 104 L160 104 L160 160 C160 188 132 204 132 204 C132 204 104 188 104 160 Z" fill="' + K.grad('l', ['#4f8fd0', '#2e6fb0', '#1f4f88'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '" stroke-width="2.4"/>' +
    '<path d="M132 112 V192 M112 142 H152" stroke="#f6c443" stroke-width="8"/><path d="M132 112 V192 M112 142 H152" stroke="#c9961a" stroke-width="1" fill="none"/>' +
    '<path d="M108 108 L156 108 L156 160 C156 184 132 198 132 198" fill="none" stroke="#fff" stroke-width="1.5" opacity=".5"/>' +
    /* sisak */
    '<path d="M176 42 C176 14 224 14 224 42 L226 82 C214 88 186 88 174 82 Z" fill="' + steel() + '" stroke-width="2.2"/>' +
    '<path d="M178 50 H222 L222 58 H178 Z" fill="#2a2a2a" stroke-width="1"/><path d="M200 18 V84" fill="none" stroke="' + STEEL2 + '" stroke-width="1.5"/>' +
    [186, 192, 208, 214].map(function (x) { return '<circle cx="' + x + '" cy="70" r="1.6" fill="#333" stroke="none"/>'; }).join('') +
    '<path d="M200 16 C194 2 210 -4 218 6 C212 8 206 10 204 18 Z" fill="' + K.body('#d0453a') + '" stroke-width="1.5"/></g>' +
    lab(206, 30, 280, 20, 'sisak', 'start') + lab(214, 54, 280, 46, 'rostély (szemrés)', 'start') + lab(250, 92, 300, 80, 'vállvért', 'start') +
    lab(214, 130, 300, 116, 'mellvért', 'start') + lab(258, 176, 300, 160, 'páncélkesztyű', 'start') +
    lab(251, 132, 300, 138, 'kard', 'start') + lab(222, 212, 300, 214, 'sodronying\n(fémkarikákból)', 'start') +
    lab(132, 150, 92, 130, 'pajzs a lovag\ncímerével', 'end') + lab(182, 262, 100, 250, 'lábvért', 'end'),
    'Páncélos lovag felcímkézve: sisak, rostély, vállvért, mellvért, páncélkesztyű, kard, sodronying, pajzs, lábvért');

  var steps = K.svg('<rect width="400" height="300" fill="#fdf8ec"/>' + K.ground(250, { c: '#d9c79a', pat: 'sand' }) +
    K.shadow(70, 251, 22, 3) + K.shadow(200, 251, 26, 3) + K.shadow(330, 251, 30, 4) +
    /* apród: tálcát visz */
    K.human(70, 250, 80, { c: '#8fb3d9', p: '#6a5a4a', hair: '#c08a3a' }) +
    '<rect x="78" y="196" width="18" height="5" rx="2" fill="' + K.body('#c9a040') + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M82 196 c0 -6 10 -6 10 0" fill="#e0a060" stroke="' + INK + '" stroke-width="1"/>' +
    /* fegyverhordozó: pajzs és lándzsa */
    '<path d="M224 252 L224 140" stroke="#8a6a3a" stroke-width="3.5"/><path d="M221 140 L224 128 L227 140 Z" fill="#ccd" stroke="' + INK + '" stroke-width="1"/>' +
    K.human(200, 250, 100, { c: '#a9cba3', p: '#5a4a3a' }) +
    P('M164 176 L186 176 L186 200 C186 210 175 216 175 216 C175 216 164 210 164 200 Z', K.body('#c0392b'), 1.6) + '<path d="M175 180 V210" stroke="#fff" stroke-width="3"/>' +
    /* lovag vértben */
    K.human(330, 250, 122, { c: '#c3cad3', p: '#9aa3ad', hair: '#9aa3ad', skin: '#f1c7a1' }) +
    '<path d="M318 150 C324 144 336 144 342 150 L340 176 L320 176 Z" fill="' + steel() + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M320 132 C320 120 340 120 340 132 L340 138 L320 138 Z" fill="' + steel() + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M347 196 L372 140" stroke="#dfe5ea" stroke-width="4" stroke-linecap="round"/><path d="M347 196 L372 140" stroke="' + INK + '" stroke-width=".8"/><path d="M342 192 l12 6" stroke="#c9a040" stroke-width="3"/>' +
    t(70, 280, '1. apród', { s: 13, w: 700 }) + t(200, 280, '2. fegyverhordozó', { s: 13, w: 700 }) + t(330, 280, '3. lovag', { s: 13, w: 700 }) +
    t(70, 150, 'kb. 7 évesen', { s: 11.5 }) + t(200, 118, 'kb. 14 évesen', { s: 11.5 }) + t(330, 100, 'kb. 21 évesen', { s: 11.5 }) +
    '<path d="M110 200 C130 186 150 186 168 196" fill="none" stroke="' + INK + '" stroke-width="2"/><path d="M162 190 l6 6 l-8 2" fill="none" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M240 196 C262 182 282 182 296 190" fill="none" stroke="' + INK + '" stroke-width="2"/><path d="M290 184 l6 6 l-8 2" fill="none" stroke="' + INK + '" stroke-width="2"/>',
    'A lovaggá válás lépései: apród, fegyverhordozó, lovag');

  var castleBig = K.svg(sky() + K.cloud(108, 40, 0.5) + K.ground(248, { c: '#9cc78a', pat: 'grass' }) +
    /* lakótorony a fal mögött */
    wall(236, 56, 54, 100, STONE2) + merlons(236, 290, 56, 6) + slit(254, 80) + slit(268, 110) + flag(263, 50) +
    /* várfal */
    wall(70, 150, 260, 88) + merlons(70, 330, 150, 8) +
    [100, 140, 260, 296].map(function (x) { return slit(x, 180); }).join('') +
    '<path d="M70 162 H330" stroke="#7a6a4a" stroke-width="2" stroke-dasharray="6 3"/>' +
    /* saroktornyok */
    wall(44, 120, 40, 118) + roof(44, 84, 120, 38) + slit(62, 150) +
    wall(316, 120, 40, 118) + roof(316, 356, 120, 38) + slit(334, 150) +
    /* kaputorony */
    wall(168, 112, 64, 126) + merlons(168, 232, 112, 8) + slit(198, 130) +
    '<path d="M184 238 V200 A16 16 0 0 1 216 200 V238 Z" fill="#2a1e12" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M182 238 V198 A18 18 0 0 1 218 198 V238" fill="none" stroke="' + mix(STONE, -0.3) + '" stroke-width="4"/>' +
    [190, 198, 206, 214].map(function (x) { return '<line x1="' + x + '" y1="188" x2="' + x + '" y2="220" stroke="#8a8a8a" stroke-width="2.4"/><path d="M' + (x - 1.5) + ' 220 l1.5 4 l1.5 -4" fill="#8a8a8a"/>'; }).join('') + '<line x1="184" y1="200" x2="216" y2="200" stroke="#8a8a8a" stroke-width="2"/><line x1="184" y1="212" x2="216" y2="212" stroke="#8a8a8a" stroke-width="2"/>' +
    /* árok és felvonóhíd */
    '<rect x="30" y="242" width="340" height="16" rx="6" fill="' + K.grad('l', ['#7fb4e0', '#3f7fb8']) + '" stroke="' + INK + '" stroke-width="1.5"/><rect x="30" y="242" width="340" height="16" rx="6" fill="' + K.pat('waves', '#ffffff', { op: 0.6, s: 0.7 }) + '"/>' +
    '<rect x="182" y="238" width="36" height="24" fill="' + K.grad('l', ['#a8743a', '#6a4420']) + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M182 238 h36 M182 246 h36 M182 254 h36" stroke="#4a2e14" stroke-width=".8"/><path d="M186 238 L172 200 M214 238 L228 200" stroke="#555" stroke-width="1.5"/>' +
    lab(262, 70, 320, 40, 'lakótorony\n(öregtorony)', 'start') + lab(120, 144, 176, 80, 'pártázat\n(fogazott fal)', 'middle') +
    lab(102, 186, 20, 280, 'lőrés', 'start') + lab(150, 160, 30, 62, 'gyilokjáró\n(a fal tetején)', 'start') +
    lab(200, 120, 200, 22, 'kaputorony', 'middle') + lab(212, 196, 280, 196, 'csapórács', 'start') +
    lab(200, 254, 230, 286, 'felvonóhíd', 'start') + lab(330, 250, 380, 280, 'várárok', 'end') +
    lab(280, 210, 296, 222, 'várfal', 'start'),
    'Egy középkori vár részei: lakótorony, pártázat, lőrés, gyilokjáró, kaputorony, csapórács, felvonóhíd, várárok, saroktorony, várfal');

  function soldier(x, y) { return '<g transform="translate(' + x + ' ' + y + ')"><path d="M-6 0 L-5 -16 L5 -16 L6 0 Z" fill="#6a5a4a" stroke="' + INK + '" stroke-width="1"/><circle cx="0" cy="-20" r="4.5" fill="#f1c7a1" stroke="' + INK + '" stroke-width="1"/><path d="M-5 -22 C-5 -28 5 -28 5 -22 Z" fill="#8a96a0" stroke="' + INK + '" stroke-width="1"/><path d="M8 2 L8 -30" stroke="#8a6a3a" stroke-width="1.6"/></g>'; }
  var hill = K.svg(sky() + K.cloud(350, 40, 0.55) +
    '<path d="M0 260 C60 250 90 120 170 100 C230 90 260 150 300 230 C320 260 360 262 400 262 L400 300 L0 300 Z" fill="' + K.grad('l', ['#b9d8a6', '#7fae6a'], { x1: 0, y1: 0, x2: 0.3, y2: 1 }) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M0 260 C60 250 90 120 170 100 C230 90 260 150 300 230 C320 260 360 262 400 262 L400 300 L0 300 Z" fill="' + K.pat('grass', '#4a7a3a', { op: 0.4 }) + '"/>' +
    '<path d="M196 130 C210 150 230 190 250 230 L270 230 C250 190 226 150 210 128 Z" fill="#8a9a7a" opacity=".5"/>' +
    '<path d="M150 128 L166 140 L158 160 L172 170 M230 140 L240 162 L232 176" fill="none" stroke="#8a7a5a" stroke-width="1.5"/>' +
    K.tree(70, 238, 0.7) + K.tree(96, 214, 0.6, 'fenyo') + K.tree(286, 214, 0.6, 'fenyo') + K.tree(340, 256, 0.8) +
    castle(180, 102, 1, true) +
    '<path d="M196 50 L380 200 M196 50 L20 230" stroke="#c0392b" stroke-width="1.5" stroke-dasharray="6 4"/>' +
    soldier(330, 250) + soldier(356, 254) + soldier(60, 262) +
    lab(180, 60, 110, 40, 'messzire ellátnak', 'end') + lab(260, 160, 300, 120, 'meredek oldal:\nnehéz feljutni', 'start') +
    lab(342, 232, 320, 200, 'támadók', 'middle') + lab(184, 92, 250, 70, 'kőfal, torony', 'start'),
    'Hegytetőn álló vár: messzire ellátnak, a meredek oldalon nehéz feljutni a támadóknak');

  var mail = K.svg('<rect width="400" height="300" fill="#fdf8ec"/>' +
    (function () {
      var h = '<rect x="18" y="38" width="176" height="114" rx="10" fill="' + K.grad('l', ['#e9edf1', '#c9d0d8']) + '" stroke="' + INK + '" stroke-width="1"/>';
      for (var r = 0; r < 7; r++) for (var c = 0; c < 9; c++) {
        var x = 30 + c * 18 + (r % 2) * 9, y = 50 + r * 15;
        h += '<ellipse cx="' + x + '" cy="' + y + '" rx="9" ry="8" fill="none" stroke="' + INK + '" stroke-width="4.2"/><ellipse cx="' + x + '" cy="' + y + '" rx="9" ry="8" fill="none" stroke="' + K.grad('l', ['#ffffff', '#9aa3ad', '#6b737c'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '" stroke-width="2.4"/>';
      }
      return h;
    })() +
    t(105, 180, 'SODRONYING', { s: 13, w: 700 }) + t(105, 196, 'egymásba fűzött fémkarikák', { s: 11 }) + t(105, 211, 'kb. 10–15 kg', { s: 11, w: 700 }) +
    '<path d="M250 40 C270 30 330 30 350 40 L356 136 C340 150 260 150 244 136 Z" fill="' + steel() + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M300 40 C296 80 296 110 300 146" fill="none" stroke="#fff" stroke-width="3" opacity=".85"/><path d="M302 40 C306 80 306 110 302 146" fill="none" stroke="' + STEEL2 + '" stroke-width="1.5"/>' +
    '<path d="M262 40 C274 50 284 52 300 52 C316 52 326 50 338 40" fill="none" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M246 120 C270 132 330 132 354 120 M245 104 C270 116 330 116 355 104" fill="none" stroke="' + INK + '" stroke-width="1.2"/>' +
    [[258, 50], [342, 50], [252, 126], [348, 126], [300, 136]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.2" fill="' + K.ball('#c9a040') + '" stroke="' + INK + '" stroke-width=".6"/>'; }).join('') +
    t(300, 180, 'LEMEZPÁNCÉL', { s: 13, w: 700 }) + t(300, 196, 'kovácsolt acéllemezek', { s: 11 }) + t(300, 211, 'teljes páncél: kb. 15–25 kg', { s: 11, w: 700 }) +
    '<rect x="40" y="232" width="320" height="50" rx="10" fill="#fff" stroke="' + INK + '"/>' +
    t(200, 254, 'Összehasonlításul: egy mai tűzoltó felszerelése', { s: 11.5 }) + t(200, 271, 'a légzőkészülékkel együtt kb. 20–25 kg.', { s: 11.5 }) +
    lab(130, 80, 170, 110, 'karika', 'start') + '',
    'A sodronying egymásba fűzött karikákból áll, a lemezpáncél acéllemezekből');

  /* lovas lovag (oldalnézet, jobbra néz) a ló hátán; a koordináták a ló csoportjában értendők */
  function rider(c, lance) {
    return '<g transform="translate(8 -114) scale(1.6) translate(-8 114)">' + P('M-6 -112 C-6 -124 22 -124 24 -112 Z', '#6a4420', 1.4) +
      P('M-2 -116 L-4 -150 C-4 -158 18 -158 20 -150 L16 -116 Z', steel(), 1.6) +
      P('M2 -118 L6 -96 L14 -70 L22 -70 L18 -96 L14 -118 Z', steel(), 1.6) + P('M12 -72 L26 -72 L26 -66 L10 -66 Z', '#5a5a5a', 1.2) +
      P('M-2 -150 C-4 -170 18 -172 18 -152 L18 -146 L-2 -146 Z', steel(), 1.6) + '<path d="M4 -160 h14" stroke="#222" stroke-width="2.4"/>' +
      P('M6 -170 C2 -180 14 -184 18 -176 C14 -176 10 -174 10 -170 Z', c, 1.2) +
      (lance ? '<path d="M14 -132 L104 -142" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M14 -132 L104 -142" stroke="' + lance + '" stroke-width="3.4" stroke-linecap="round"/><path d="M30 -134 L42 -135.3 M56 -136.8 L68 -138.2 M82 -139.6 L94 -141" stroke="#fff" stroke-width="3.4"/>' +
        '<path d="M14 -130 L30 -142 L34 -126 Z" fill="' + STEEL2 + '" stroke="' + INK + '" stroke-width="1.2"/>' : '') +
      P('M-14 -150 L8 -150 L8 -124 C8 -114 -3 -108 -3 -108 C-3 -108 -14 -114 -14 -124 Z', K.body(c), 1.4) + '</g>';
  }
  function caparison(c) {
    return P('M-84 -100 C-84 -110 -76 -114 -66 -114 C-40 -120 10 -114 40 -118 C56 -126 70 -140 80 -150 L86 -140 C76 -124 70 -110 64 -96 C62 -80 60 -60 58 -40 L50 -44 L42 -38 L34 -44 L26 -38 L18 -44 L10 -38 L2 -44 L-6 -38 L-14 -44 L-22 -38 L-30 -44 L-38 -38 L-46 -44 L-54 -38 L-62 -44 L-70 -38 L-78 -44 L-84 -40 Z', K.grad('l', [mix(c, 0.25), c, mix(c, -0.25)]), 1.4) +
      '<path d="M-84 -100 C-84 -110 -76 -114 -66 -114 C-40 -120 10 -114 40 -118 C56 -126 70 -140 80 -150 L86 -140 C76 -124 70 -110 64 -96 C62 -80 60 -60 58 -40 L-84 -40 Z" fill="' + K.pat('cross', '#ffffff', { s: 1.6, op: 0.25 }) + '"/>' +
      '<path d="M-80 -50 L56 -50" stroke="#f6c443" stroke-width="3"/>';
  }
  var joust = K.svg(sky() + K.ground(222, { c: '#d9c79a', pat: 'sand' }) +
    '<rect x="20" y="186" width="360" height="16" fill="' + K.grad('l', ['#b07a44', '#7a4e24']) + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M20 194 H380" stroke="#5a3a1a" stroke-width=".8"/>' + [40, 120, 200, 280, 360].map(function (x) { return '<rect x="' + (x - 3) + '" y="202" width="6" height="32" fill="#6a4a22" stroke="' + INK + '"/>'; }).join('') +
    K.shadow(98, 246, 60, 5) + K.shadow(302, 246, 60, 5) +
    horse(84, 244, 0.62, '#f2efe8', { cloth: caparison('#2e6fb0'), extra: rider('#2e6fb0', '#c0392b') }) +
    horse(316, 244, 0.62, '#6b4a2a', { flip: true, cloth: caparison('#c0392b'), extra: rider('#c0392b', '#2e6fb0') }) +
    lab(160, 148, 160, 60, 'kopja (lándzsa)\ntompa véggel', 'middle') + lab(300, 196, 330, 268, 'palánk:\nelválasztja a lovakat', 'middle') +
    lab(70, 212, 40, 268, 'díszes lótakaró', 'start') + lab(90, 126, 40, 40, 'zárt sisak', 'start') + lab(312, 150, 320, 50, 'a cél: kiütni a\nmásikat a nyeregből', 'middle'),
    'Lovagi torna: két lovas kopjával vágtat egymás felé, a palánk két oldalán');

  var SH = 'M0 0 H160 V120 C160 180 80 212 80 212 C80 212 0 180 0 120 Z';
  var arms = K.svg('<rect width="400" height="300" fill="#fdf8ec"/>' +
    '<defs><clipPath id="kf-lv-cimer"><path d="' + SH + '"/></clipPath></defs>' +
    '<g transform="translate(110 56)"><path d="' + SH + '" transform="translate(4 5)" fill="#000" opacity=".15"/><g clip-path="url(#kf-lv-cimer)"><rect x="0" y="0" width="80" height="220" fill="#fff"/>' +
    [0, 1, 2, 3].map(function (i) { return '<rect x="0" y="' + (i * 53) + '" width="80" height="26.5" fill="#c8102e"/>'; }).join('') +
    '<rect x="80" y="0" width="80" height="220" fill="#c8102e"/>' +
    '<path d="M82 172 C88 146 100 142 106 152 C110 126 130 126 134 152 C140 142 152 146 160 172 Z" fill="' + K.grad('l', ['#4caf50', '#1f6a28']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<rect x="0" y="0" width="160" height="220" fill="' + K.grad('l', [[0, '#fff', 0.35], [0.45, '#fff', 0], [1, '#000', 0.18]], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '"/></g>' +
    '<path d="M108 142 L108 132 L114 137 L120 127 L126 137 L132 132 L132 142 Z" fill="' + K.body('#f6c443') + '" stroke="' + INK + '"/>' +
    '<rect x="115" y="40" width="10" height="90" fill="#fff" stroke="' + INK + '"/><rect x="100" y="56" width="40" height="9" fill="#fff" stroke="' + INK + '"/><rect x="104" y="78" width="32" height="9" fill="#fff" stroke="' + INK + '"/>' +
    '<path d="' + SH + '" fill="none" stroke="' + INK + '" stroke-width="2.5"/><path d="M6 6 H154 V120 C154 172 80 204 80 204 C80 204 6 172 6 120 Z" fill="none" stroke="#c9961a" stroke-width="1.2" opacity=".8"/>' +
    '<g transform="translate(80 -6)"><path d="M-30 0 C-32 -14 -20 -22 0 -22 C20 -22 32 -14 30 0 Z" fill="' + K.grad('l', ['#ffe58a', '#e0a91a']) + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M-14 -2 C-16 -12 -8 -20 0 -21 C8 -20 16 -12 14 -2" fill="none" stroke="#a87a10" stroke-width="1"/><rect x="-32" y="-2" width="64" height="8" rx="2" fill="' + K.body('#f6c443') + '" stroke="' + INK + '"/>' +
    '<path d="M0 -22 L3 -32 M-3 -28 L9 -26" stroke="' + INK + '" stroke-width="2"/><circle cx="-18" cy="2" r="2" fill="#c8102e"/><circle cx="18" cy="2" r="2" fill="#2e6fb0"/><circle cx="0" cy="2" r="2.2" fill="#2e7d32"/><circle cx="-9" cy="2" r="1.3" fill="#fff"/><circle cx="9" cy="2" r="1.3" fill="#fff"/></g></g>' +
    lab(150, 82, 60, 50, 'Árpád-sávok\n(vörös–ezüst)', 'middle') + lab(235, 116, 312, 100, 'kettős kereszt', 'start') +
    lab(252, 210, 312, 236, 'hármas halom', 'start') + lab(240, 192, 312, 196, 'kis korona', 'start') + lab(200, 34, 290, 28, 'Szent Korona', 'start') +
    t(200, 290, 'Magyarország címere – a címer elemeit jelképnek hívjuk.', { s: 11.5 }),
    'Magyarország címere: balra Árpád-sávok, jobbra zöld hármas halmon arany korona, abból ezüst kettős kereszt; fölötte a Szent Korona');

  var WOOD = function () { return K.grad('l', ['#c08a50', '#8a5a2a'], { x1: 0, y1: 0, x2: 1, y2: 0 }); };
  var siege = K.svg(sky() + K.ground(250, { c: '#9cc78a', pat: 'grass' }) +
    wall(300, 90, 100, 160) + merlons(300, 400, 90, 10) + slit(330, 140) + slit(370, 180) +
    '<path d="M296 104 C286 120 286 140 290 150" fill="none" stroke="#d9534f" stroke-width="3"/><path d="M286 152 l4 6 l4 -6" fill="#d9534f"/><path d="M290 160 q-2 6 0 10 M286 166 q-2 4 0 8" fill="none" stroke="#8fc3e8" stroke-width="2"/>' +
    /* ellensúlyos hajítógép */
    '<g transform="translate(70 250)" stroke="' + INK + '" stroke-linejoin="round">' + P('M-40 0 L40 0 L30 -10 L-30 -10 Z', WOOD(), 1.5) +
    P('M-24 -10 L-4 -112 L4 -112 L24 -10 L16 -10 L0 -96 L-16 -10 Z', WOOD(), 1.4) +
    '<path d="M-44 -96 L56 -128" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M-44 -96 L56 -128" stroke="#a8743a" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-110" r="4" fill="#666"/>' +
    P('M40 -134 L62 -134 L64 -112 L38 -112 Z', K.body('#7a7a7a'), 1.4) + '<path d="M44 -130 h14 M44 -122 h16" stroke-width="1"/>' +
    '<path d="M-44 -96 L-48 -70" stroke-width="1.2"/><circle cx="-48" cy="-64" r="7" fill="' + K.ball('#9a9a9a') + '"/></g>' +
    /* ostromtorony */
    '<g transform="translate(200 250)" stroke="' + INK + '">' + P('M-26 -150 L26 -150 L28 0 L-28 0 Z', WOOD(), 2) + '<path d="M-28 -150 h56 v150 h-56 Z" fill="' + K.pat('wood', '#4a2e14', { op: 0.5, s: 0.8 }) + '" stroke="none"/>' +
    [-120, -90, -60, -30].map(function (y) { return '<line x1="-27" y1="' + y + '" x2="27" y2="' + y + '" stroke-width="1.5"/>'; }).join('') + '<path d="M-26 -150 L26 -120 M26 -150 L-26 -120" stroke-width="1" opacity=".6"/>' +
    P('M-30 -150 L30 -150 L26 -162 L-26 -162 Z', '#8a5a2a', 1.4) +
    '<circle cx="-16" cy="0" r="9" fill="' + K.ball('#6a4a22') + '" stroke-width="1.5"/><circle cx="16" cy="0" r="9" fill="' + K.ball('#6a4a22') + '" stroke-width="1.5"/><path d="M26 -150 L70 -160" stroke="#8a5a2a" stroke-width="5"/></g>' +
    /* faltörő kos */
    '<g transform="translate(262 250)" stroke="' + INK + '">' + P('M-30 -34 L30 -34 L26 -12 L-26 -12 Z', WOOD(), 1.4) + P('M-34 -34 L0 -48 L34 -34 Z', '#7a4e24', 1.4) +
    '<path d="M-44 -20 L44 -20" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/><path d="M-44 -20 L44 -20" stroke="#8a5a2a" stroke-width="9" stroke-linecap="round"/>' + P('M42 -26 L52 -20 L42 -14 Z', '#666', 1.2) +
    '<circle cx="-14" cy="-6" r="6" fill="' + K.ball('#6a4a22') + '"/><circle cx="14" cy="-6" r="6" fill="' + K.ball('#6a4a22') + '"/></g>' +
    '<path d="M286 248 L330 96" stroke="' + INK + '" stroke-width="6"/><path d="M296 248 L340 96" stroke="' + INK + '" stroke-width="6"/><path d="M286 248 L330 96" stroke="#a8743a" stroke-width="4"/><path d="M296 248 L340 96" stroke="#a8743a" stroke-width="4"/>' + [0.2, 0.4, 0.6, 0.8].map(function (k) { return '<line x1="' + (286 + 44 * k) + '" y1="' + (248 - 152 * k) + '" x2="' + (296 + 44 * k) + '" y2="' + (248 - 152 * k) + '" stroke="#8a5a2a" stroke-width="3"/>'; }).join('') +
    '<path d="M126 116 C160 60 230 50 300 70" fill="none" stroke="' + INK + '" stroke-dasharray="4 4"/><circle cx="300" cy="70" r="5" fill="' + K.ball('#9a9a9a') + '" stroke="' + INK + '"/>' +
    lab(40, 150, 20, 40, 'ellensúlyos\nhajítógép', 'start') + lab(200, 160, 130, 200, 'ostromtorony', 'end') + lab(262, 230, 236, 272, 'faltörő kos', 'middle') +
    lab(320, 130, 380, 60, 'létra', 'end') + lab(290, 140, 250, 100, 'a védők forró\nvizet öntenek', 'end'),
    'Ostromgépek: ellensúlyos hajítógép, ostromtorony, faltörő kos, létra; a védők a falról védekeznek');

  function tent(x, y, c) { return P('M' + (x - 15) + ' ' + y + ' L' + x + ' ' + (y - 24) + ' L' + (x + 15) + ' ' + y + ' Z', K.grad('l', [mix(c, 0.2), mix(c, -0.15)], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.4) + '<path d="M' + x + ' ' + (y - 24) + ' L' + x + ' ' + y + ' M' + x + ' ' + (y - 24) + ' v-6" stroke="' + INK + '" stroke-width="1"/><path d="M' + (x - 4) + ' ' + y + ' L' + x + ' ' + (y - 10) + ' L' + (x + 4) + ' ' + y + ' Z" fill="#5a3a1a"/>'; }
  var eger = K.svg(sky() + '<path d="M0 250 C80 230 140 160 220 150 C300 144 340 220 400 236 L400 300 L0 300 Z" fill="' + K.grad('l', ['#b9d8a6', '#7fae6a']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M0 250 C80 230 140 160 220 150 C300 144 340 220 400 236 L400 300 L0 300 Z" fill="' + K.pat('grass', '#4a7a3a', { op: 0.35 }) + '"/>' +
    P('M150 170 L170 140 L300 140 L320 170 Z', K.grad('l', [STONE, mix(STONE, -0.2)]), 2) + '<path d="M150 170 L170 140 L300 140 L320 170 Z" fill="' + K.pat('bricks', '#6a5a3a', { s: 0.6, op: 0.45 }) + '"/>' + merlons(170, 300, 140, 7) +
    '<path d="M150 170 L140 176 L330 176 L320 170" fill="#a89a7a" stroke="' + INK + '" stroke-width="1"/>' +
    wall(200, 104, 30, 36) + roof(200, 230, 104, 20) + slit(213, 114) +
    '<path d="M215 84 V66" stroke="' + INK + '" stroke-width="1.5"/><path d="M215 66 L232 69 L232 75 L215 78 Z" fill="#c8102e" stroke="' + INK + '"/><path d="M215 72 H232" stroke="#fff" stroke-width="2"/>' +
    [[40, 262, '#f2e2b4'], [72, 268, '#e8c9a0'], [104, 262, '#f2e2b4'], [340, 262, '#e8c9a0'], [372, 268, '#f2e2b4']].map(function (p) { return tent(p[0], p[1], p[2]); }).join('') +
    '<path d="M120 220 C140 200 150 190 160 180" stroke="' + INK + '" stroke-width="1.5" stroke-dasharray="4 3" fill="none"/>' +
    '<path d="M230 200 C250 210 270 210 286 200" fill="none" stroke="#6a4a22" stroke-width="3" stroke-dasharray="3 3"/>' +
    lab(215, 120, 300, 60, 'Dobó István és\nkb. 2000 védő', 'start') + lab(72, 252, 60, 200, 'török sátrak:\nsokszoros túlerő', 'middle') +
    lab(258, 206, 318, 220, 'akna a fal alá', 'start') + lab(176, 156, 126, 120, 'falak, bástyák:\nnapról napra javítják', 'end'),
    'Eger vára 1552-ben: a védők a várban, körülöttük a török tábor; a támadók aknát ásnak a fal alá');

  var map = K.svg(K.sky('#e3f0f7', '#f6f1e2') + K.huMap([
      { lon: 20.38, lat: 47.9, t: 'Eger', a: 'start' },
      { lon: 16.54, lat: 47.39, t: 'Kőszeg', a: 'start' },
      { lon: 17.8, lat: 46.05, t: 'Szigetvár', a: 'start' },
      { lon: 18.97, lat: 47.79, t: 'Visegrád', a: 'end' },
      { lon: 20.69, lat: 48.1, t: 'Diósgyőr', a: 'start' },
      { lon: 19.04, lat: 47.5, t: 'Budai vár', a: 'end' }
    ]) + castle(350, 268, 0.55, true) + castle(40, 290, 0.45),
    'Vázlatos Magyarország-térkép: Eger, Kőszeg, Szigetvár, Visegrád, Diósgyőr, Budai vár');

  /* huszár lovon (a ló jobbra néz) */
  var hussarRider = '<g transform="translate(8 -114) scale(1.25) translate(-8 114)">' +
    P('M-18 -112 C-18 -124 24 -124 26 -112 Z', '#7a1a1a', 1.4) +
    P('M2 -116 L6 -86 L16 -60 L24 -60 L18 -88 L16 -116 Z', K.body('#c8102e'), 1.6) + P('M14 -62 L28 -62 L28 -54 L12 -54 Z', '#1a1a1a', 1.2) +
    P('M-4 -118 L-6 -160 C-6 -168 18 -168 20 -160 L18 -118 Z', K.body('#2e6fb0'), 1.6) +
    [-150, -142, -134, -126].map(function (y) { return '<path d="M-2 ' + y + ' H16" stroke="#f6c443" stroke-width="2"/>'; }).join('') +
    P('M-6 -162 C-18 -152 -22 -132 -20 -114 L-10 -114 C-12 -130 -8 -146 -2 -158 Z', K.body('#c0392b'), 1.4) + '<path d="M-20 -116 h12" stroke="#f2f2f2" stroke-width="3"/>' +
    '<circle cx="6" cy="-174" r="9" fill="' + K.ball('#f1c7a1', { k: 0.25 }) + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M8 -168 c4 0 8 -2 9 -4" fill="none" stroke="#3a2a1a" stroke-width="2"/>' +
    P('M-4 -180 L-4 -200 L16 -200 L16 -180 Z', K.body('#222222'), 1.4) + '<path d="M-4 -184 H16" stroke="#f6c443" stroke-width="1.5"/><path d="M6 -200 V-214" stroke="#fff" stroke-width="4"/><path d="M6 -200 V-214" stroke="' + INK + '" stroke-width=".6"/>' +
    '<path d="M18 -146 C50 -170 70 -200 76 -232" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M18 -146 C50 -170 70 -200 76 -232" fill="none" stroke="#e6ebf0" stroke-width="3" stroke-linecap="round"/><path d="M12 -142 l12 -8" stroke="#c9a040" stroke-width="4"/></g>';
  var hussar = K.svg(sky() + K.ground(250, { c: '#9cc78a', pat: 'grass' }) + K.shadow(196, 252, 80, 6) +
    horse(186, 250, 0.82, '#4a3220', { extra: hussarRider + P('M-40 -116 C-30 -126 20 -126 30 -114 L26 -100 C10 -94 -24 -94 -40 -100 Z', K.body('#2e4a7a'), 1.2) + '<path d="M-38 -104 C-20 -98 10 -98 26 -104" stroke="#f6c443" stroke-width="2" fill="none"/>' }) +
    lab(191, 78, 134, 50, 'csákó (magas sapka)', 'end') + lab(170, 134, 120, 130, 'mente\n(vállra vetett kabát)', 'end') +
    lab(194, 126, 280, 164, 'dolmány\n(zsinóros zubbony)', 'start') + lab(246, 80, 320, 60, 'szablya\n(ívelt kard)', 'start') +
    lab(240, 214, 296, 230, 'gyors, könnyű ló', 'start') + t(200, 284, 'Így néztek ki a huszárok a későbbi századokban.', { s: 11.5 }),
    'Huszár lovon: csákó, mente, dolmány, szablya, könnyű ló');

  var cover = K.svg(sky() + K.sun(60, 56, 22) + K.cloud(330, 60, 0.7) +
    '<path d="M0 230 C80 180 140 130 220 120 C300 114 350 190 400 200 L400 300 L0 300 Z" fill="' + K.grad('l', ['#b9d8a6', '#6f9e57']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 230 C80 180 140 130 220 120 C300 114 350 190 400 200 L400 300 L0 300 Z" fill="' + K.pat('grass', '#3a6a2a', { op: 0.35 }) + '"/>' +
    K.tree(320, 196, 0.9, 'fenyo') + K.tree(350, 206, 0.7, 'fenyo') + K.tree(150, 170, 0.6) +
    castle(230, 130, 1.6, true) +
    '<g transform="translate(90 262)"><path d="M24 -10 L24 -112" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M24 -10 L24 -112" stroke="#e6ebf0" stroke-width="5" stroke-linecap="round"/><rect x="12" y="-14" width="24" height="6" rx="2" fill="' + K.body('#c9a040') + '" stroke="' + INK + '"/>' +
    '<path d="M-18 -74 L18 -74 L18 -22 C18 -8 0 0 0 0 C0 0 -18 -8 -18 -22 Z" fill="' + K.grad('l', ['#4f8fd0', '#2e6fb0', '#1f4f88'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '" stroke="' + INK + '" stroke-width="2"/><path d="M0 -70 V-6 M-14 -48 H14" stroke="#f6c443" stroke-width="5"/></g>',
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
      { q: 'Mire való a felvonóhíd?', options: ['Ezen húzták fel a lovakat és a terheket a toronyba', 'Felhúzva elzárja a várárok feletti utat a kapuhoz', 'Ezen mosták a ruhákat', 'Ezen gurultak le az ágyúgolyók'], answer: 1, explain: 'Ha felhúzták, az árok fölött nem lehetett a kapuhoz jutni.' },
      { q: 'Melyik király biztatta kővárak építésére a nemeseket a tatárjárás után?', options: ['Mátyás király', 'Szent István', 'IV. Béla', 'Nagy Lajos'], answer: 2, explain: 'IV. Béla a tatárjárás (1241–1242) tanulságai alapján.' }
    ],
    stickers: { read: { name: 'Lovagi pajzs', svg: stickerRead }, quiz: { name: 'Vártorony', svg: stickerQuiz } }
  });
})();
