/* Képes füzet: Dinoszauruszok (magyar leletekkel). Formátum: js/kepesfuzet.js.
 * Források a tényekhez: Ősi A. és mtsai (Hungarosaurus tormai 2005, Ajkaceratops kozmai 2010, Bakonydraco galaczi 2005 – Iharkút, Csehbánya Formáció, késő kréta, santoni korszak);
 * a földtörténeti korok határai: Nemzetközi Rétegtani Bizottság (252 – 201 – 145 – 66 millió év). */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, t = K.t, lab = K.lab, mix = K.mix;
  var INK = '#2b2b2b', PAPER = '#fdf8ec', BONE = '#f1e6c8';
  function sw(s) { return (1.7 / s).toFixed(2); }
  function G(x, y, s, flip) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')" stroke="' + INK + '" stroke-width="' + sw(s) + '" stroke-linejoin="round" stroke-linecap="round">'; }
  /* hüllőbőr: hátul sötétebb, a has világos + pikkelyminta */
  function skin(c) { return K.grad('l', [mix(c, -0.25), c, mix(c, 0.38)], { x1: 0, y1: 0, x2: 0, y2: 1 }); }
  function scl(d, c, s) { return '<path d="' + d + '" fill="' + K.pat('scales', mix(c, -0.5), { s: s || 0.8, op: 0.35 }) + '" stroke="none"/>'; }
  /* csont: sötét körvonal + világos belső */
  function bone(x1, y1, x2, y2, w) {
    return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="' + INK + '" stroke-width="' + (w + 3) + '" stroke-linecap="round"/>' +
      '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="' + BONE + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }
  function ground(y, c) { return K.ground(y, { c: c || '#c9b07a', pat: 'sand' }); }
  function plant(x, y, s) { /* páfrány */
    var h = G(x, y, s) + '<path d="M0 0 C-2 -20 2 -40 10 -56" fill="none" stroke-width="' + (2 / s).toFixed(2) + '"/>';
    for (var i = 0; i < 6; i++) { var yy = -8 - i * 8, xx = i * 1.6; h += '<path d="M' + xx + ' ' + yy + ' q-14 -2 -20 6 q10 2 20 -6 Z M' + (xx + 1) + ' ' + yy + ' q14 -6 20 0 q-10 6 -20 0 Z" fill="#5c9a4e"/>'; }
    return h + '</g>';
  }
  function cycad(x, y, s) { /* pálmapáfrány (cikász) */
    var h = G(x, y, s) + '<path d="M-6 0 C-6 -14 -4 -26 -3 -34 L3 -34 C4 -26 6 -14 6 0 Z" fill="' + K.pat('scales', '#5a3a1e', { s: 0.6, op: 0.6 }) + '" stroke-width="' + sw(s) + '"/><path d="M-6 0 C-6 -14 -4 -26 -3 -34 L3 -34 C4 -26 6 -14 6 0 Z" fill="#8a6a42" opacity=".55"/>';
    [[-40, -20], [-30, -44], [0, -56], [30, -44], [40, -20]].forEach(function (p) { h += '<path d="M0 -34 Q' + (p[0] * 0.5) + ' ' + (p[1] - 18) + ' ' + p[0] + ' ' + p[1] + ' Q' + (p[0] * 0.4) + ' ' + (p[1] - 6) + ' 0 -34 Z" fill="' + K.body('#4f8f45') + '"/>'; });
    return h + '</g>';
  }

  /* T. rex oldalnézetben, jobbra néz; talppont (x, y), s = méret (1 ≈ 340 egység hosszú, 150 magas) */
  var TREX_BODY = 'M-178 -96 C-130 -112 -80 -130 -40 -137 C-10 -143 30 -142 62 -128 C76 -122 86 -126 96 -136 C104 -147 126 -151 148 -146 C160 -143 168 -136 167 -124 L122 -120 L160 -114 C162 -110 160 -106 154 -105 L120 -104 C108 -105 100 -108 96 -110 C88 -102 80 -94 72 -88 C62 -74 48 -66 28 -64 C6 -62 -14 -68 -34 -78 C-70 -94 -120 -97 -178 -96 Z';
  var TREX_LEG = 'M-44 -128 C-62 -104 -42 -76 -16 -66 C-22 -56 -28 -42 -26 -30 L-14 -6 C-14 -1 -10 1 -4 1 L26 1 Q33 0 28 -4 L6 -8 C0 -14 -8 -24 -10 -32 C-6 -46 2 -58 10 -70 C22 -86 18 -112 0 -126 C-12 -134 -32 -134 -44 -128 Z';
  function trex(x, y, s, c) {
    c = c || '#b8733f';
    var far = mix(c, -0.3);
    return G(x, y, s) +
      '<g transform="translate(22 -2)"><path d="' + TREX_LEG + '" fill="' + far + '"/></g>' +
      '<path d="M56 -86 C62 -80 66 -76 70 -74 L76 -73 L71 -70 L75 -66 L68 -68 C62 -72 56 -78 52 -82 Z" fill="' + far + '"/>' +
      '<path d="' + TREX_BODY + '" fill="' + skin(c) + '"/>' + scl(TREX_BODY, c) +
      /* csíkok a háton */
      [[-100, -116], [-70, -128], [-40, -136], [-10, -140], [22, -138]].map(function (p) { return '<path d="M' + p[0] + ' ' + (p[1] + 1) + ' q4 10 -2 18 q10 -8 8 -19 Z" fill="' + mix(c, -0.35) + '" stroke="none" opacity=".7"/>'; }).join('') +
      /* fej részletei */
      '<path d="M124 -120 L127 -114 L130 -120 L133 -114 L136 -120 L139 -114 L142 -120 L145 -114 L148 -120 L151 -115 L154 -119" fill="#fffbe9" stroke-width="' + (1 / s).toFixed(2) + '"/>' +
      '<path d="M126 -104 L129 -110 L132 -104 L135 -110 L138 -104 L141 -110 L144 -104 L147 -110 L150 -105" fill="#fffbe9" stroke-width="' + (1 / s).toFixed(2) + '"/>' +
      '<path d="M112 -122 C100 -122 98 -112 104 -108" fill="none" stroke-width="' + (1.2 / s).toFixed(2) + '"/>' +
      '<ellipse cx="128" cy="-137" rx="4" ry="3.2" fill="#f2c94c"/><circle cx="129" cy="-137" r="1.6" fill="' + INK + '" stroke="none"/>' +
      '<path d="M120 -142 Q128 -146 136 -141" fill="none" stroke-width="' + (2.2 / s).toFixed(2) + '"/><ellipse cx="160" cy="-138" rx="2.2" ry="1.4" fill="' + INK + '"/>' +
      '<path d="M56 -86 C62 -80 66 -76 70 -74 L76 -73 L71 -70 L75 -66 L68 -68 C62 -72 56 -78 52 -82 Z" fill="' + c + '"/>' +
      '<path d="' + TREX_LEG + '" fill="' + skin(c) + '"/>' + scl(TREX_LEG, c) +
      '<path d="M26 1 l5 1 M16 1 l4 2" stroke-width="' + (1.4 / s).toFixed(2) + '"/>' +
      '<path d="M-30 -112 C-20 -100 -4 -96 6 -102" fill="none" stroke-width="' + (1 / s).toFixed(2) + '" opacity=".6"/></g>';
  }

  /* hosszú nyakú növényevő (sauropoda) oldalnézetben, jobbra néz; talppont (x, y); 1 ≈ 480 széles, 280 magas */
  var SAURO_BODY = 'M-290 -58 C-210 -82 -140 -128 -80 -148 C-40 -162 20 -164 62 -150 C100 -170 128 -222 150 -262 C158 -274 178 -278 190 -268 C196 -263 196 -256 190 -254 L172 -251 C160 -246 154 -238 146 -224 C124 -180 104 -140 82 -110 C74 -96 66 -86 54 -80 C20 -70 -30 -70 -64 -84 C-110 -100 -200 -82 -290 -58 Z';
  function column(x, top, w, f) {
    return '<path d="M' + x + ' ' + top + ' C' + (x - 4) + ' ' + (top + 40) + ' ' + (x + 3) + ' -34 ' + (x + 1) + ' -8 Q' + (x - 2) + ' 1 ' + (x + 4) + ' 1 L' + (x + w - 2) + ' 1 Q' + (x + w + 3) + ' 1 ' + (x + w) + ' -8 C' + (x + w - 2) + ' -34 ' + (x + w + 4) + ' ' + (top + 40) + ' ' + (x + w) + ' ' + top + ' Z" fill="' + f + '"/>' +
      '<path d="M' + (x + 6) + ' 1 v-5 M' + (x + w / 2) + ' 1 v-5 M' + (x + w - 6) + ' 1 v-5" fill="none" stroke-width="1.2"/>';
  }
  var SH = 'M-100 -122 C-92 -146 -40 -146 -24 -118 C-20 -100 -26 -70 -26 -40 C-26 -24 -24 -12 -22 -6 Q-22 1 -28 1 L-62 1 Q-70 1 -68 -6 C-66 -20 -64 -40 -66 -70 C-68 -90 -96 -100 -100 -122 Z';
  var SF = 'M36 -126 C50 -140 84 -136 86 -110 C86 -80 80 -50 80 -8 Q80 1 74 1 L48 1 Q42 1 42 -8 C42 -40 40 -70 36 -90 C32 -104 30 -116 36 -126 Z';
  function nails(x0, x1) { return '<path d="M' + (x0 + 6) + ' 1 v-5 M' + ((x0 + x1) / 2) + ' 1 v-5 M' + (x1 - 6) + ' 1 v-5" fill="none" stroke-width="1.2"/>'; }
  function sauro(x, y, s, c) {
    c = c || '#8aa56a';
    var far = mix(c, -0.28), f = skin(c);
    return G(x, y, s) +
      '<g transform="translate(22 -3)"><path d="' + SH + '" fill="' + far + '"/><path d="' + SF + '" fill="' + far + '"/></g>' +
      '<path d="' + SAURO_BODY + '" fill="' + f + '"/>' + scl(SAURO_BODY, c, 1.1) +
      '<path d="M60 -150 C40 -132 40 -104 54 -82" fill="none" stroke-width="1.3" opacity=".6"/>' +
      '<path d="M-60 -150 C-90 -130 -86 -100 -64 -84" fill="none" stroke-width="1.3" opacity=".6"/>' +
      '<circle cx="178" cy="-263" r="3.2" fill="' + INK + '"/><path d="M174 -252 L188 -255" fill="none" stroke-width="1.2"/>' +
      '<path d="' + SH + '" fill="' + f + '"/>' + scl(SH, c, 1.1) + nails(-66, -24) + '<path d="' + SF + '" fill="' + f + '"/>' + scl(SF, c, 1.1) + nails(42, 80) + '</g>';
  }

  var cover = K.svg(K.sky('#9fd0ec', '#fbe9c4') + K.sun(338, 58, 24) +
    '<path d="M150 190 L196 98 L214 104 L228 92 L276 190 Z" fill="' + K.grad('l', ['#8c7f78', '#5f5450']) + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M196 98 L214 104 L228 92 L222 120 L206 114 L200 126 Z" fill="#e06b35" stroke="' + INK + '" stroke-width="1.2"/>' +
    K.cloud(214, 82, 0.55, '#cfcfcf') + K.cloud(196, 62, 0.4, '#bdbdbd') +
    '<path d="M0 196 C60 168 110 186 170 172 C230 156 300 178 400 160 L400 300 L0 300 Z" fill="' + K.grad('l', ['#a7cf86', '#6f9e57']) + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    K.tree(28, 200, 1.1, 'fenyo') + K.tree(54, 198, 0.8, 'fenyo') + K.tree(380, 172, 0.9, 'fenyo') +
    '<path d="M0 262 C80 250 140 268 220 262 S340 250 400 258 L400 300 L0 300 Z" fill="' + K.grad('l', ['#7cb8de', '#4f8fc0']) + '" stroke="' + INK + '" stroke-width="1.3"/><path d="M0 262 C80 250 140 268 220 262 S340 250 400 258 L400 300 L0 300 Z" fill="' + K.pat('waves', '#ffffff', { op: 0.6 }) + '"/>' +
    K.shadow(160, 238, 70, 8) + sauro(170, 236, 0.5, '#7fa36b') +
    cycad(372, 254, 0.9) + K.shadow(312, 254, 46, 6) + trex(300, 254, 0.42, '#b8733f') + plant(130, 262, 0.8) + plant(16, 262, 0.7),
    'Kréta időszaki táj: hosszú nyakú dinoszaurusz és egy Tyrannosaurus a folyóparton, háttérben vulkán');

  var timeline = K.svg('<rect width="400" height="300" fill="' + PAPER + '"/>' +
    '<rect x="20" y="110" width="80" height="50" fill="' + K.grad('l', ['#f2c7b4', '#d99a82']) + '" stroke="' + INK + '" stroke-width="1.5"/><rect x="100" y="110" width="80" height="50" fill="' + K.grad('l', ['#c3dfbd', '#8dba86']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<rect x="180" y="110" width="110" height="50" fill="' + K.grad('l', ['#c6dbee', '#8fb6d8']) + '" stroke="' + INK + '" stroke-width="1.5"/><rect x="290" y="110" width="90" height="50" fill="#eee" stroke="' + INK + '" stroke-width="1.5" stroke-dasharray="5 3"/>' +
    t(60, 140, 'TRIÁSZ', { s: 13, w: 700 }) + t(140, 140, 'JURA', { s: 13, w: 700 }) + t(235, 140, 'KRÉTA', { s: 13, w: 700 }) + t(335, 132, 'dinoszauruszok', { s: 11 }) + t(335, 147, 'nélkül', { s: 11 }) +
    [[20, '252'], [100, '201'], [180, '145'], [290, '66'], [380, 'ma']].map(function (p) { return '<line x1="' + p[0] + '" y1="160" x2="' + p[0] + '" y2="176" stroke="' + INK + '" stroke-width="1.5"/>' + t(p[0], 192, p[1], { s: 13, w: 700 }); }).join('') +
    t(200, 215, 'millió évvel ezelőtt', { s: 12 }) +
    /* kis alakok az időszakok fölött */
    trex(52, 108, 0.1, '#9a8a5a') + sauro(140, 108, 0.075, '#7fa36b') + trex(244, 108, 0.12, '#b8733f') +
    lab(66, 96, 60, 62, 'első kis\ndinoszauruszok', 'middle') + lab(146, 92, 150, 58, 'óriás\nnövényevők', 'middle') + lab(244, 96, 238, 60, 'T. rex,\nIharkút', 'middle') +
    '<path d="M318 50 L296 100" stroke="' + K.grad('l', ['#ffe08a', '#e8572a'], { x1: 1, y1: 0, x2: 0, y2: 1 }) + '" stroke-width="7" stroke-linecap="round"/><circle cx="294" cy="104" r="6" fill="' + K.ball('#7d6e60') + '" stroke="' + INK + '" stroke-width="1.2"/>' + t(326, 50, 'kisbolygó', { s: 12, a: 'start', c: '#a02a1e', w: 700 }) +
    t(200, 255, 'Mezozoikum (középidő) – a dinoszauruszok kora', { s: 13, w: 700 }), 'Idővonal: triász, jura, kréta, a kihalás 66 millió éve');

  /* T. rex csontváz: gerinc-pontok egy görbén */
  function bez(p0, p1, p2, p3, u) { var v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; }
  var skeleton = (function () {
    var h = '<rect width="400" height="300" fill="' + PAPER + '"/>' + ground(262, '#d9c79a');
    /* halvány testkörvonal a csontok mögött */
    h += '<g transform="translate(182 262) scale(1.12)" opacity=".5"><path d="' + TREX_BODY + '" fill="#e9dcc0" stroke="#b9a988" stroke-width="1" stroke-dasharray="4 3"/><path d="' + TREX_LEG + '" fill="#e9dcc0" stroke="#b9a988" stroke-width="1" stroke-dasharray="4 3"/></g>';
    /* gerinc: farok – hát – nyak */
    var A = [-14, 156], B = [80, 132], C = [150, 106], D = [196, 106], N = [[196, 106], [226, 106], [240, 118], [262, 112]], i, p, q;
    for (i = 0; i <= 26; i++) {
      p = bez(A, B, C, D, i / 26); q = bez(A, B, C, D, Math.min(1, i / 26 + 0.02));
      var r = 2 + i * 0.16, ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
      var nx = Math.sin(ang), ny = -Math.cos(ang), spine = 3 + i * 0.35;
      h += '<path d="M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' l' + (nx * spine).toFixed(1) + ' ' + (-Math.abs(ny) * spine).toFixed(1) + '" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>';
      if (i < 18) h += '<path d="M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' l' + (-nx * spine * 0.8).toFixed(1) + ' ' + (Math.abs(ny) * spine * 0.8).toFixed(1) + '" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round"/>';
      h += '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" rx="' + (r + 1).toFixed(1) + '" ry="' + r.toFixed(1) + '" transform="rotate(' + (ang * 180 / Math.PI).toFixed(0) + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')" fill="' + BONE + '" stroke="' + INK + '" stroke-width="1.3"/>';
    }
    for (i = 0; i <= 6; i++) { p = bez(N[0], N[1], N[2], N[3], i / 6); h += '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" rx="5.4" ry="4.4" fill="' + BONE + '" stroke="' + INK + '" stroke-width="1.3"/>'; }
    /* bordák és hasi bordák */
    for (i = 0; i < 9; i++) { var bx = 168 + i * 8.5, by = 106 + (i > 6 ? (i - 6) * 3 : 0); h += '<path d="M' + bx + ' ' + by + ' C' + (bx - 8) + ' ' + (by + 22) + ' ' + (bx - 4) + ' ' + (by + 44 - i * 2.5) + ' ' + (bx + 4) + ' ' + (by + 56 - i * 3.6) + '" fill="none" stroke="' + INK + '" stroke-width="4.2" stroke-linecap="round"/><path d="M' + bx + ' ' + by + ' C' + (bx - 8) + ' ' + (by + 22) + ' ' + (bx - 4) + ' ' + (by + 44 - i * 2.5) + ' ' + (bx + 4) + ' ' + (by + 56 - i * 3.6) + '" fill="none" stroke="' + BONE + '" stroke-width="1.8" stroke-linecap="round"/>'; }
    for (i = 0; i < 7; i++) h += '<path d="M' + (176 + i * 9) + ' ' + (172 - i * 2) + ' l7 2" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>';
    /* koponya */
    h += '<path d="M258 98 C270 86 300 84 322 88 C336 90 346 96 348 106 L346 116 L300 120 L262 122 C254 116 252 106 258 98 Z" fill="' + BONE + '" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<path d="M266 122 L300 122 L342 120 C342 128 334 134 322 134 L284 134 C272 134 266 128 266 122 Z" fill="' + mix(BONE, -0.06) + '" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<path d="M268 104 C270 96 280 94 284 100 C284 108 274 112 268 104 Z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="1.6"/>' +
      '<circle cx="292" cy="98" r="6" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="1.8"/>' +
      '<path d="M302 104 C310 98 324 98 330 104 C324 110 310 112 302 104 Z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="1.6"/>' +
      '<path d="M276 126 C282 122 292 124 296 128 C290 131 282 131 276 126 Z" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="1.3"/>' +
      [300, 307, 314, 321, 328, 335].map(function (x) { return '<path d="M' + x + ' 119 l2.5 7 l2.5 -7" fill="#fff" stroke="' + INK + '" stroke-width="1"/>'; }).join('') +
      /* medence: csípőlapát, szeméremcsont („csizma”), ülőcsont */
      '<path d="M150 98 C162 92 196 92 206 100 C204 112 188 116 172 116 C160 116 150 110 150 98 Z" fill="' + BONE + '" stroke="' + INK + '" stroke-width="2"/>' +
      bone(184, 114, 200, 160, 6) + '<path d="M192 160 C200 158 214 160 214 166 C206 170 194 168 190 164 Z" fill="' + BONE + '" stroke="' + INK + '" stroke-width="1.8"/>' + bone(166, 114, 150, 146, 4) +
      /* láb: combcsont, sípcsont, lábközép, ujjak */
      '<circle cx="178" cy="112" r="5" fill="' + BONE + '" stroke="' + INK + '" stroke-width="1.6"/>' +
      bone(178, 112, 196, 178, 8) + bone(196, 178, 180, 226, 6.5) + bone(184, 178, 172, 222, 3) + bone(180, 226, 194, 256, 5) + bone(194, 256, 214, 259, 3) + bone(192, 256, 206, 262, 2.5) +
      '<path d="M214 259 l5 2 l-5 1.5 Z" fill="' + INK + '"/>' +
      /* mellső láb */
      bone(240, 132, 250, 150, 3.5) + bone(250, 150, 260, 148, 2.5) + bone(260, 148, 266, 152, 1.6) +
      lab(304, 87, 330, 46, 'koponya\n(akár 1,5 m)', 'middle') + lab(330, 126, 372, 144, 'fűrészes\nfogak', 'middle') +
      lab(264, 151, 290, 205, 'apró mellső láb\n(2 ujjal)', 'start') + lab(214, 144, 262, 236, 'bordák', 'start') +
      lab(188, 146, 136, 206, 'combcsont', 'end') + lab(214, 259, 260, 282, 'karmos lábujjak', 'start') +
      lab(60, 140, 40, 100, 'hosszú farok –\negyensúlyoz', 'start') + lab(176, 96, 150, 66, 'medence', 'end');
    return K.svg(h, 'Felcímkézett Tyrannosaurus csontváz: koponya, fogak, mellső láb, bordák, medence, combcsont, farok');
  })();

  /* fekvő csontváz kicsiben (a kövületes ábrához) */
  function bones(x, y, s, c) {
    c = c || BONE;
    var h = G(x, y, s) + '<path d="M-36 0 C-20 -4 0 -6 18 -4" fill="none" stroke="' + INK + '" stroke-width="' + (5 / s) + '"/><path d="M-36 0 C-20 -4 0 -6 18 -4" fill="none" stroke="' + c + '" stroke-width="' + (2.6 / s) + '" stroke-dasharray="3 1"/>';
    for (var i = 0; i < 5; i++) h += '<path d="M' + (0 + i * 3.5) + ' -5 q-2 6 1 9" fill="none" stroke="' + c + '" stroke-width="' + (1.6 / s) + '"/>';
    return h + '<path d="M18 -6 C22 -12 34 -12 36 -6 C34 -1 22 0 18 -4 Z" fill="' + c + '"/><circle cx="26" cy="-7" r="1.6" fill="' + INK + '" stroke="none"/>' +
      '<path d="M-4 -2 L-10 8 L-2 12 M4 -2 L8 8 L16 10" fill="none" stroke="' + c + '" stroke-width="' + (2.4 / s) + '"/></g>';
  }
  var fossil = K.svg('<rect width="400" height="300" fill="' + PAPER + '"/>' +
    [0, 1, 2, 3].map(function (i) {
      var x = 8 + i * 97, h = '<rect x="' + x + '" y="40" width="90" height="200" rx="8" fill="' + K.grad('l', ['#cfe6f5', '#f4f8f2']) + '" stroke="' + INK + '" stroke-width="1.5"/>';
      if (i === 0) h += '<rect x="' + x + '" y="170" width="90" height="70" fill="' + K.grad('l', ['#d6bf86', '#b99d63']) + '"/>' + K.tree(x + 72, 172, 0.55) +
        '<g transform="translate(' + (x + 40) + ' 170)"><path d="M-30 0 C-24 -10 -6 -14 10 -12 C20 -14 28 -10 30 -4 C24 0 12 0 0 0 Z" fill="' + skin('#b8733f') + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M-6 -2 l-4 6 M6 -2 l4 5" stroke="' + INK + '" stroke-width="2"/><circle cx="22" cy="-8" r="1.3" fill="' + INK + '"/></g>';
      if (i === 1) h += '<rect x="' + x + '" y="110" width="90" height="130" fill="' + K.grad('l', ['#9fc8e6', '#5e93bd']) + '"/><rect x="' + x + '" y="110" width="90" height="12" fill="' + K.pat('waves', '#ffffff', { op: 0.7 }) + '"/>' +
        '<rect x="' + x + '" y="188" width="90" height="52" fill="' + K.grad('l', ['#b9a06a', '#8f784a']) + '"/><rect x="' + x + '" y="188" width="90" height="52" fill="' + K.pat('sand', '#5d4a2a', { op: 0.5 }) + '"/>' + bones(x + 45, 196, 1) +
        '<path d="M' + (x + 10) + ' 170 q8 6 16 0 M' + (x + 50) + ' 160 q8 6 16 0" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8"/>';
      if (i === 2) h += [0, 1, 2, 3, 4].map(function (k) { var c = ['#dcc590', '#c7ab72', '#b9985e', '#a88850', '#977846'][k]; return '<rect x="' + x + '" y="' + (100 + k * 28) + '" width="90" height="28" fill="' + c + '"/><rect x="' + x + '" y="' + (100 + k * 28) + '" width="90" height="28" fill="' + K.pat(k % 2 ? 'sand' : 'hatch', mix(c, -0.4), { op: 0.35 }) + '"/>'; }).join('') + bones(x + 45, 216, 1, '#8a8278');
      if (i === 3) h += '<path d="M' + x + ' 160 L' + (x + 20) + ' 150 L' + (x + 34) + ' 124 L' + (x + 48) + ' 150 L' + (x + 90) + ' 156 L' + (x + 90) + ' 240 L' + x + ' 240 Z" fill="' + K.grad('l', ['#d1b67e', '#a88850']) + '"/><path d="M' + x + ' 160 L' + (x + 20) + ' 150 L' + (x + 34) + ' 124 L' + (x + 48) + ' 150 L' + (x + 90) + ' 156" fill="none" stroke="' + INK + '" stroke-width="1.2"/>' +
        '<rect x="' + x + '" y="160" width="90" height="80" fill="' + K.pat('hatch', '#6d5530', { op: 0.25 }) + '"/>' + bones(x + 38, 180, 0.9, '#8a8278') + K.human(x + 76, 158, 40, { c: '#d9822b', p: '#556b2f' });
      return h + '<circle cx="' + (x + 14) + '" cy="56" r="11" fill="' + K.ball('#f5b400', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.5"/>' + t(x + 14, 61, String(i + 1), { s: 13, w: 700 });
    }).join('') +
    t(53, 262, 'elpusztul', { s: 12, w: 700 }) + t(150, 262, 'iszap fedi be', { s: 12, w: 700 }) + t(247, 262, 'kővé válik', { s: 12, w: 700 }) + t(344, 262, 'előkerül', { s: 12, w: 700 }) +
    t(150, 278, '(levegő nélkül)', { s: 10.5 }) + t(247, 278, '(évmilliók alatt)', { s: 10.5 }) + t(344, 278, '(kutatók kiássák)', { s: 10.5 }),
    'Négy lépés: az állat elpusztul, iszap fedi be, a csont kővé válik, a kutatók kiássák');

  var sizes = K.svg('<rect width="400" height="300" fill="' + PAPER + '"/>' +
    sauro(232, 250, 0.62, '#b9d3ae') +
    [0, 5, 10, 15, 20, 25, 30].map(function (m) { var x = 20 + m * 12; return '<line x1="' + x + '" y1="250" x2="' + x + '" y2="257" stroke="' + INK + '"/>' + t(x, 271, m + ' m', { s: 10.5 }); }).join('') +
    trex(92, 250, 0.42, '#d39a62') +
    /* busz */
    '<g stroke="' + INK + '" stroke-width="1.5"><path d="M196 246 L196 220 Q196 212 204 212 L334 212 Q342 212 342 222 L342 246 Z" fill="' + K.grad('l', ['#ffd86a', '#e5a92a']) + '"/>' +
    [204, 226, 248, 270, 292, 314].map(function (x) { return '<rect x="' + x + '" y="217" width="17" height="12" rx="1.5" fill="' + K.grad('l', ['#e7f3fb', '#a9cbe3']) + '" stroke-width="1"/>'; }).join('') +
    '<rect x="333" y="217" width="7" height="22" fill="#a9cbe3" stroke-width="1"/><path d="M196 234 H342" stroke-width="1"/><circle cx="222" cy="247" r="6" fill="#444"/><circle cx="222" cy="247" r="2.5" fill="#bbb"/><circle cx="316" cy="247" r="6" fill="#444"/><circle cx="316" cy="247" r="2.5" fill="#bbb"/></g>' +
    '<line x1="20" y1="250" x2="380" y2="250" stroke="' + INK + '" stroke-width="1.5"/>' + K.human(366, 250, 22, { c: '#c0392b' }) +
    lab(332, 96, 270, 40, 'óriás hosszú nyakú növényevő:\nakár 30 m fölött', 'end') +
    lab(120, 196, 110, 130, 'T. rex: kb. 12 m', 'middle') + lab(366, 230, 380, 196, 'ember:\n1,8 m', 'end') +
    lab(268, 212, 250, 180, 'busz: 12 m', 'middle') + t(200, 292, 'Egy kocka a vonalzón 5 méter.', { s: 11 }),
    'Méret-összehasonlítás vonalzóval: óriás növényevő, T. rex, busz és ember');

  /* lábtartás szemből: gyík (vállból oldalra kinyúló, könyökben lefelé hajló lábak, alacsony test) és
     dinoszaurusz (oszlopszerű lábak a test alatt; a combcsont feje oldalról illik a medence üregébe) */
  var LZ = '#7fae5c', DN = '#6f9a92';
  function boneHint(x1, y1, x2, y2, x3, y3) { /* áttetsző csont a végtagban: felső csont gömbfejjel + alsó csont */
    var d = 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + (x3 != null ? ' L' + x3 + ' ' + y3 : '');
    return '<g opacity=".75"><path d="' + d + '" fill="none" stroke="#6b5a3a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + BONE + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="' + x1 + '" cy="' + y1 + '" r="3.6" fill="' + BONE + '" stroke="#6b5a3a" stroke-width="1.2"/></g>';
  }
  function lizLeg(m) {
    var X = function (v) { return (100 + m * v).toFixed(1); };
    return '<path d="M' + X(30) + ' 210 C' + X(44) + ' 202 ' + X(60) + ' 198 ' + X(72) + ' 201 C' + X(82) + ' 204 ' + X(84) + ' 214 ' + X(82) + ' 224 L' + X(81) + ' 234 L' + X(69) + ' 234 L' + X(70) + ' 220 C' + X(70) + ' 214 ' + X(66) + ' 212 ' + X(60) + ' 213 C' + X(50) + ' 215 ' + X(40) + ' 220 ' + X(30) + ' 226 Z" fill="' + skin(LZ) + '"/>' +
      '<path d="M' + X(70) + ' 233 l' + (-m * 10) + ' 5 M' + X(73) + ' 235 l' + (-m * 4) + ' 6 M' + X(76) + ' 235 l' + (m * 1) + ' 6 M' + X(79) + ' 235 l' + (m * 6) + ' 5 M' + X(81) + ' 233 l' + (m * 11) + ' 3" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
      (m > 0 ? boneHint(X(34), 214, X(72), 207, X(76), 230) : '');
  }
  function dinoLeg(m) {
    var X = function (v) { return (300 + m * v).toFixed(1); };
    return '<path d="M' + X(16) + ' 150 C' + X(14) + ' 176 ' + X(18) + ' 204 ' + X(16) + ' 228 Q' + X(15) + ' 238 ' + X(24) + ' 238 L' + X(46) + ' 238 Q' + X(54) + ' 238 ' + X(52) + ' 228 C' + X(50) + ' 204 ' + X(54) + ' 176 ' + X(52) + ' 144 Z" fill="' + skin(DN) + '"/>' +
      '<path d="M' + X(23) + ' 238 v-5 M' + X(34) + ' 238 v-6 M' + X(45) + ' 238 v-5 M' + X(17) + ' 192 q16 5 34 0" fill="none" stroke="' + INK + '" stroke-width="1.2"/>' +
      (m > 0 ? boneHint(X(24), 140, X(34), 186, X(34), 230) : '');
  }
  var LZB = 'M54 218 C54 206 76 200 100 200 C124 200 146 206 146 218 C146 228 124 232 100 232 C76 232 54 228 54 218 Z';
  var LZH = 'M80 210 C84 200 116 200 120 210 C120 220 112 232 100 233 C88 232 80 220 80 210 Z';
  var DNB = 'M246 130 C246 100 270 84 300 84 C330 84 354 100 354 130 C354 154 332 166 300 166 C268 166 246 154 246 130 Z';
  var legs = K.svg('<rect width="400" height="300" fill="' + PAPER + '"/>' + ground(240) +
    t(100, 30, 'GYÍK', { s: 14, w: 700 }) + t(300, 30, 'DINOSZAURUSZ', { s: 14, w: 700 }) +
    '<line x1="200" y1="45" x2="200" y2="236" stroke="#bbb" stroke-dasharray="5 4"/>' +
    /* gyík */
    K.shadow(100, 241, 84, 5, 0.22) +
    '<g stroke="' + INK + '" stroke-width="1.7" stroke-linejoin="round">' +
    '<path d="M70 206 C80 198 120 198 130 206" fill="none" stroke-width="1"/>' +
    lizLeg(-1) + lizLeg(1) +
    '<path d="' + LZB + '" fill="' + skin(LZ) + '"/>' + scl(LZB, LZ, 0.6) +
    '<path d="' + LZH + '" fill="' + K.ball(LZ, { k: 0.3, cy: 0.2 }) + '"/>' + scl(LZH, LZ, 0.45) +
    '<ellipse cx="83" cy="211" rx="3.6" ry="3.2" fill="#e8c34a"/><ellipse cx="117" cy="211" rx="3.6" ry="3.2" fill="#e8c34a"/><path d="M83 209 v4 M117 209 v4" stroke-width="1.8"/>' +
    '<path d="M86 225 Q100 231 114 225" fill="none" stroke-width="1.3"/><circle cx="96" cy="227" r=".9" fill="' + INK + '"/><circle cx="104" cy="227" r=".9" fill="' + INK + '"/></g>' +
    /* dinoszaurusz (hosszú nyakú növényevő szemből) */
    K.shadow(300, 240, 70, 5, 0.22) +
    '<g stroke="' + INK + '" stroke-width="1.7" stroke-linejoin="round">' +
    '<path d="M334 150 C350 170 366 200 384 232 C366 228 346 200 326 160 Z" fill="' + mix(DN, -0.2) + '"/>' +
    '<path d="M262 112 C268 90 282 76 286 62 L314 62 C318 76 332 90 338 112 Z" fill="' + skin(DN) + '"/>' + scl('M262 112 C268 90 282 76 286 62 L314 62 C318 76 332 90 338 112 Z', DN, 0.6) +
    '<path d="M282 60 C280 48 288 42 300 42 C312 42 320 48 318 60 C316 72 310 78 300 78 C290 78 284 72 282 60 Z" fill="' + K.ball(DN, { k: 0.3 }) + '"/>' +
    '<path d="M290 50 Q300 40 310 50" fill="' + mix(DN, -0.15) + '" stroke-width="1.2"/><circle cx="296" cy="50" r="1.2" fill="' + INK + '"/><circle cx="304" cy="50" r="1.2" fill="' + INK + '"/>' +
    '<ellipse cx="284.5" cy="59" rx="3" ry="3.4" fill="#e8c34a"/><ellipse cx="315.5" cy="59" rx="3" ry="3.4" fill="#e8c34a"/><circle cx="284" cy="59" r="1.4" fill="' + INK + '"/><circle cx="316" cy="59" r="1.4" fill="' + INK + '"/>' +
    '<path d="M290 71 Q300 75 310 71" fill="none" stroke-width="1.2"/>' +
    dinoLeg(-1) + dinoLeg(1) +
    '<path d="' + DNB + '" fill="' + skin(DN) + '"/>' + scl(DNB, DN, 0.8) + '<path d="M266 152 C288 162 312 162 334 152" fill="none" stroke-width="1" opacity=".5"/>' +
    boneHint(324, 140, 334, 186) + '<path d="M314 134 C316 128 322 126 328 130" fill="none" stroke="#6b5a3a" stroke-width="2" opacity=".8"/></g>' +
    lab(42, 222, 40, 120, 'a láb oldalra áll,\na test szinte a földön', 'start') +
    lab(266, 200, 240, 212, 'a láb egyenesen\na test alatt', 'end') + lab(300, 118, 256, 96, 'a test magasan', 'end') +
    t(100, 265, 'kúszva, tekeregve megy', { s: 12 }) + t(300, 265, 'gyorsan, kitartóan jár', { s: 12 }) + t(200, 288, '(szemből nézve)', { s: 11 }),
    'Szemből nézve: a gyík lába vállból oldalra áll és könyökben lefelé hajlik, a dinoszauruszé egyenes oszlopként a teste alatt van');

  var IV = K.grad('l', ['#fffaf0', '#efe2c0', '#d9c79a'], { x1: 0, y1: 0, x2: 1, y2: 0 });
  var teeth = K.svg('<rect width="400" height="300" fill="' + PAPER + '"/>' +
    '<path d="M44 210 C46 150 62 96 94 58 C98 104 110 158 118 210 Z" fill="' + IV + '" stroke="' + INK + '" stroke-width="2.2"/>' +
    '<path d="M44 210 C46 186 50 170 54 160 L108 160 C112 176 116 192 118 210 Z" fill="#c9a77a" opacity=".55"/><path d="M54 160 C70 164 92 164 108 160" fill="none" stroke="' + INK + '" stroke-width="1.2" stroke-dasharray="3 2"/>' +
    [70, 80, 90, 100, 110, 120, 130, 140, 150].map(function (y) { var x = 94 + (y - 58) * 0.11; return '<path d="M' + x.toFixed(1) + ' ' + y + ' l4 2 l-3.4 2.4" fill="none" stroke="' + INK + '" stroke-width="1"/>'; }).join('') +
    '<path d="M60 150 C64 116 74 90 88 70" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>' +
    '<path d="M166 210 C166 176 172 138 198 112 C224 138 230 176 230 210 Z" fill="' + IV + '" stroke="' + INK + '" stroke-width="2.2"/>' +
    '<path d="M166 210 C166 196 168 186 170 180 L226 180 C228 188 230 198 230 210 Z" fill="#c9a77a" opacity=".55"/>' +
    '<path d="M176 140 l4 -6 l3 5 l4 -8 l4 7 l4 -10 l4 10 l4 -7 l4 8 l3 -5 l4 6" fill="none" stroke="' + INK + '" stroke-width="1.2"/><path d="M180 170 C182 150 190 132 198 122" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>' +
    /* csőrös (ceratopsia) koponya */
    '<path d="M262 160 C262 132 286 118 316 120 C338 122 356 132 366 146 L384 164 L362 168 C352 182 330 190 300 188 C278 186 262 178 262 160 Z" fill="' + K.body('#d8c08e') + '" stroke="' + INK + '" stroke-width="2.2"/>' +
    '<path d="M262 160 C252 142 258 118 276 108 C280 124 282 136 284 150 Z" fill="' + K.body('#c9b07c') + '" stroke="' + INK + '" stroke-width="1.8"/>' +
    '<circle cx="320" cy="142" r="8" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="1.8"/><circle cx="321" cy="143" r="3.4" fill="' + INK + '"/>' +
    '<path d="M360 140 C372 144 380 152 386 164 L366 170 C362 160 360 150 360 140 Z" fill="' + K.body('#6b4a26') + '" stroke="' + INK + '" stroke-width="1.6"/><path d="M356 170 L380 172 L362 182 Z" fill="#6b4a26" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M300 168 C318 170 336 168 350 164" fill="none" stroke="' + INK + '" stroke-width="1.2"/>' +
    lab(98, 80, 140, 52, 'fűrészes él – hús tépéséhez', 'start') + lab(80, 210, 80, 238, 'húsevő foga\n(banán alakú, éles)', 'middle') +
    lab(214, 128, 232, 80, 'recés szél – levelek\nlecsípéséhez', 'start') + lab(198, 210, 198, 238, 'növényevő foga\n(levél alakú)', 'middle') +
    lab(378, 160, 386, 112, 'szaruval\nborított csőr', 'end') + lab(320, 184, 320, 240, 'csőrös száj\n(pl. Ajkaceratops)', 'middle'),
    'Három fog és száj összehasonlítása: húsevő fog, növényevő fog, csőr');

  var map = K.svg(K.sky('#e3f0f7', '#f6f1e2') + K.huMap([
      { lon: 17.65, lat: 47.22, t: 'Iharkút (Bakony)', a: 'start', c: '#c0392b' },
      { lon: 19.04, lat: 47.5, t: 'Budapest', a: 'start', c: '#555' },
      { lon: 17.59, lat: 47.1, t: 'Ajka', a: 'end', c: '#777' }
    ]) + '<path d="M108 120 l8 -10 l7 6 l8 -9 l9 13 Z" fill="' + K.body('#8bab6a') + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    t(200, 26, 'Itt találták a magyar dinoszauruszokat', { s: 14, w: 700 }) +
    '<g transform="translate(272 214)"><rect x="-6" y="-10" width="126" height="72" rx="8" fill="#fff" stroke="' + INK + '"/>' +
    '<rect x="4" y="2" width="106" height="12" fill="#c7ab72"/><rect x="4" y="14" width="106" height="14" fill="#a88850"/><rect x="4" y="28" width="106" height="14" fill="#8e9a5a"/>' +
    '<rect x="4" y="2" width="106" height="40" fill="' + K.pat('sand', '#4d3b1e', { op: 0.5 }) + '" stroke="' + INK + '" stroke-width="1"/>' + bones(42, 25, 0.62, BONE) + t(57, 56, 'rétegek a bányában', { s: 10.5 }) + '</g>',
    'Vázlatos Magyarország-térkép, rajta Iharkút a Bakonyban, Ajka és Budapest');

  /* Ajkaceratops: kis csőrös, nyakfodros növényevő (oldalnézet, jobbra néz) – méretarányosan a 1,2 m-es gyerek mellett */
  var AJ = '#c98f5a';
  var AJB = 'M-170 -60 C-130 -70 -100 -90 -70 -104 C-30 -122 30 -124 70 -108 C80 -104 84 -100 86 -98 C76 -124 94 -150 120 -152 C138 -152 146 -136 140 -108 C152 -110 170 -104 178 -92 L198 -80 C194 -74 186 -70 178 -68 L184 -62 C170 -56 150 -58 140 -62 C120 -60 104 -56 96 -44 C60 -34 -20 -34 -60 -44 C-100 -50 -140 -56 -170 -60 Z';
  var AJH = 'M-70 -90 C-40 -100 -20 -80 -26 -52 C-30 -36 -30 -16 -28 -6 Q-28 1 -34 1 L-56 1 Q-62 1 -60 -6 C-58 -20 -60 -36 -66 -50 C-80 -62 -84 -80 -70 -90 Z';
  var AJF = 'M60 -70 C76 -72 84 -60 82 -46 C80 -30 80 -16 82 -6 Q82 1 76 1 L58 1 Q52 1 54 -6 C56 -20 54 -36 50 -48 C48 -60 52 -68 60 -70 Z';
  var ajka = K.svg(K.sky('#cfe7f5', '#f5f2df') + K.tree(30, 252, 1.3, 'fenyo') + cycad(262, 252, 0.8) + ground(250, '#b9c98a') +
    K.shadow(140, 251, 88, 5) +
    G(130, 250, 0.5) +
    '<g transform="translate(14 -2)"><path d="' + AJH + '" fill="' + mix(AJ, -0.3) + '"/><path d="' + AJF + '" fill="' + mix(AJ, -0.3) + '"/></g>' +
    '<path d="' + AJB + '" fill="' + skin(AJ) + '"/>' + scl(AJB, AJ, 1.2) +
    '<path d="M92 -102 C92 -126 106 -142 124 -144 M102 -106 C104 -122 114 -132 128 -134" fill="none" stroke-width="2"/>' +
    '<path d="M172 -98 L198 -80 L180 -68 C176 -78 174 -88 172 -98 Z M176 -68 L188 -63 C184 -58 178 -58 174 -62 Z" fill="' + K.body('#5e4024') + '"/>' +
    '<circle cx="152" cy="-94" r="5" fill="#f2d35b"/><circle cx="153" cy="-94" r="2.4" fill="' + INK + '" stroke="none"/><path d="M142 -102 Q152 -108 162 -101" fill="none" stroke-width="3"/>' +
    '<path d="M154 -74 l6 8 l3 -10" fill="#e8dcc0" stroke-width="2"/><path d="M-40 -110 C0 -118 40 -116 70 -104" fill="none" stroke-width="2" opacity=".5"/>' +
    '<path d="' + AJH + '" fill="' + skin(AJ) + '"/>' + scl(AJH, AJ, 1.2) + '<path d="' + AJF + '" fill="' + skin(AJ) + '"/>' + scl(AJF, AJ, 1.2) +
    '<path d="M-58 1 l5 -6 l5 6 l5 -6 l5 6 M56 1 l5 -6 l5 6 l5 -6 l5 6" fill="none" stroke-width="2.4"/></g>' +
    '<path d="M45 160 V170 M45 165 H229 M229 160 V170" fill="none" stroke="#a02a1e" stroke-width="1.5"/>' +
    K.human(350, 250, 200, { c: '#e0a23a', p: '#3d5a80' }) +
    lab(228, 207, 250, 150, 'papagájszerű csőr', 'middle') + lab(186, 180, 200, 100, 'kis nyakfodor\n(feltételezett)', 'middle') +
    lab(120, 165, 120, 142, 'kb. 1 méter hosszú', 'middle') + lab(338, 58, 290, 48, 'gyerek: 1,2 m', 'end') +
    t(200, 280, 'Ajkaceratops kozmai – a „szarvas arcú” dinoszauruszok rokona', { s: 12, w: 700 }),
    'Az Ajkaceratops rekonstrukciója méretarányosan egy 1,2 méteres gyerek mellett: csőr, kis nyakfodor, kb. 1 méteres test');

  /* Hungarosaurus: alacsony, széles, páncélos növényevő */
  var HG = '#8e9a5a';
  var HGB = 'M40 200 C52 158 140 132 226 140 C268 144 296 158 312 176 L342 182 C356 184 364 192 358 202 L332 210 C304 216 282 214 262 210 C200 222 120 224 60 214 C34 212 12 206 2 196 C18 200 30 202 40 200 Z';
  var hungaro = K.svg(K.sky('#cfe7f5', '#f5f2df') + plant(30, 252, 0.9) + cycad(370, 252, 0.7) + ground(250, '#b9c98a') +
    K.shadow(190, 251, 150, 7) +
    '<g stroke="' + INK + '" stroke-width="1.8" stroke-linejoin="round">' +
    '<path d="M108 210 C104 226 108 240 104 249 L122 250 C124 238 126 224 126 212 Z" fill="' + mix(HG, -0.3) + '"/><path d="M262 206 C266 222 264 238 262 249 L278 250 C280 236 282 222 280 208 Z" fill="' + mix(HG, -0.3) + '"/>' +
    '<path d="' + HGB + '" fill="' + skin(HG) + '"/>' + scl(HGB, HG, 0.6) +
    /* csontlemez-sorok (osteodermák) taréjjal */
    [[70, 176, 9], [96, 162, 11], [126, 152, 12], [158, 146, 12], [190, 144, 12], [222, 148, 11], [250, 156, 10], [84, 190, 9], [114, 180, 10], [146, 174, 11], [178, 172, 11], [210, 174, 10], [238, 180, 9], [270, 172, 8]].map(function (p) {
      return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + p[2] + '" ry="' + (p[2] * 0.62).toFixed(1) + '" fill="' + K.ball('#c9cf8e', { k: 0.3 }) + '" stroke-width="1.3"/><path d="M' + (p[0] - p[2] * 0.6) + ' ' + p[1] + ' L' + p[0] + ' ' + (p[1] - p[2] * 0.4) + ' L' + (p[0] + p[2] * 0.6) + ' ' + p[1] + '" fill="none" stroke-width="1"/>';
    }).join('') +
    [[280, 156, -12], [294, 164, 2], [306, 174, 16]].map(function (p) { return '<path d="M' + (p[0] - 6) + ' ' + (p[1] + 4) + ' L' + p[0] + ' ' + (p[1] - 22) + ' L' + (p[0] + 6) + ' ' + (p[1] + 4) + ' Z" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')" fill="' + K.grad('l', ['#fff7e6', '#cdbf9c'], { x1: 0, x2: 1, y2: 0 }) + '" stroke-width="1.4"/>'; }).join('') +
    [[30, 196], [16, 196]].map(function (p) { return '<path d="M' + p[0] + ' ' + (p[1] - 2) + ' l4 -7 l4 7" fill="#cdbf9c" stroke-width="1"/>'; }).join('') +
    '<circle cx="344" cy="188" r="2.6" fill="' + INK + '"/><path d="M350 200 L358 202" fill="none" stroke-width="1.2"/>' +
    '<path d="M86 210 C80 226 86 240 80 249 L100 250 C104 238 106 224 106 212 Z" fill="' + skin(HG) + '"/><path d="M236 206 C240 222 240 238 236 249 L254 250 C256 236 258 222 256 206 Z" fill="' + skin(HG) + '"/>' +
    '<path d="M80 250 l5 -3 l5 3 l5 -3 l5 3 M236 250 l5 -3 l4 3 l5 -3 l4 3" fill="none" stroke-width="1.2"/></g>' +
    lab(158, 146, 60, 92, 'csontlemezek a bőrben (páncél)', 'start') + lab(294, 146, 300, 100, 'tüskék a vállon', 'start') +
    lab(22, 197, 22, 132, 'farok –\nbuzogány nélkül', 'start') + lab(352, 196, 372, 236, 'keskeny fej\n(növényevő)', 'end') +
    t(200, 280, 'Hungarosaurus tormai – kb. 4–4,5 m hosszú', { s: 12, w: 700 }),
    'A Hungarosaurus páncélos rekonstrukciója: csontlemezek, vállüskék, farok buzogány nélkül');

  /* Bakonydraco (azhdarchida pteroszaurusz) repülés közben, felülről-szemből */
  var WG = '#b48ac8';
  var flight = K.svg(K.sky('#a9d4ef', '#eef6fb') + K.cloud(70, 260, 0.9) + K.cloud(350, 210, 0.6) +
    '<g stroke="' + INK + '" stroke-width="1.7" stroke-linejoin="round">' +
    /* bal szárny: a hosszú 4. ujj feszíti ki a bőrt */
    '<path d="M196 124 C170 104 120 84 64 86 C46 87 32 92 26 98 C60 100 100 112 132 124 C150 130 170 136 186 138 Z" fill="' + K.grad('l', [mix(WG, 0.35), WG, mix(WG, -0.2)], { x1: 0, y1: 0, x2: 0, y2: 1 }) + '"/>' +
    '<path d="M214 124 C240 104 290 84 346 86 C364 87 378 92 384 98 C350 100 310 112 278 124 C260 130 240 136 224 138 Z" fill="' + K.grad('l', [mix(WG, 0.35), WG, mix(WG, -0.2)], { x1: 0, y1: 0, x2: 0, y2: 1 }) + '"/>' +
    '<path d="M194 122 C160 98 100 84 30 96 M216 122 C250 98 310 84 380 96" fill="none" stroke-width="2.4"/>' +
    '<path d="M150 106 l-4 -5 M146 106 l-6 -2 M260 106 l4 -5 M264 106 l6 -2" fill="none" stroke-width="1.4"/>' +
    '<path d="M100 104 C110 112 120 118 132 124 M310 104 C300 112 290 118 278 124" fill="none" stroke-width=".8" opacity=".6"/>' +
    /* törzs, nyak, fej */
    '<path d="M186 136 C186 122 196 116 206 116 C218 116 226 124 226 136 C226 146 216 150 206 150 C196 150 186 146 186 136 Z" fill="' + K.ball('#9a70b0') + '"/>' +
    '<path d="M192 146 l-6 6 M220 146 l6 6" fill="none" stroke-width="2.2"/>' +
    '<path d="M214 122 C226 112 238 108 250 108 L256 116 C244 118 232 124 222 132 Z" fill="' + K.body('#9a70b0') + '"/>' +
    '<path d="M246 104 C254 98 266 100 272 104 L320 116 L272 116 C262 118 250 118 246 112 Z" fill="' + K.body('#e2c46a') + '"/><path d="M256 104 C262 92 270 92 276 98 C270 100 264 102 260 104 Z" fill="#c0563b"/>' +
    '<circle cx="258" cy="108" r="2.2" fill="' + INK + '"/><path d="M272 112 L318 116" fill="none" stroke-width="1"/></g>' +
    '<line x1="30" y1="152" x2="380" y2="152" stroke="#c0392b" stroke-width="1.5"/><path d="M30 147 v10 M380 147 v10" stroke="#c0392b" stroke-width="1.5"/>' +
    t(205, 170, 'szárnyfesztávolság: kb. 3,5 m', { s: 12.5, w: 700, c: '#a02a1e' }) +
    lab(100, 100, 90, 60, 'bőrszárny (nem toll!)', 'middle') + lab(296, 114, 320, 70, 'fogatlan, hosszú csőr', 'middle') +
    /* galamb */
    '<g transform="translate(300 236)" stroke="' + INK + '" stroke-width="1.4" stroke-linejoin="round">' +
    '<path d="M-26 4 L-40 0 L-38 10 Z" fill="#7d8790"/><path d="M-26 2 C-22 -8 2 -12 14 -8 C20 -6 22 2 18 8 C8 14 -14 14 -26 8 Z" fill="' + K.body('#a9b3bc') + '"/>' +
    '<path d="M-14 -2 C-8 -24 -26 -30 -38 -22 C-30 -16 -22 -8 -16 4 Z" fill="' + K.body('#c3ccd4') + '"/><path d="M-30 -20 l4 6 M-24 -24 l3 8" stroke-width="1" fill="none"/>' +
    '<path d="M10 -6 C10 -16 22 -18 24 -10 C25 -6 22 -2 18 -2" fill="#8a96a0"/><path d="M8 0 C12 2 16 2 18 -2" fill="#6aa58f" stroke="none"/><circle cx="18" cy="-11" r="1.6" fill="#e07b2a"/><path d="M24 -11 l6 1.5 l-6 1.5 Z" fill="#e0a030"/>' +
    '<path d="M-2 12 l-2 8 M6 12 l2 8" stroke="#c0564b" stroke-width="1.8"/></g>' +
    lab(318, 226, 300, 192, 'galamb –\nmai dinoszaurusz!', 'end') +
    t(110, 230, 'Bakonydraco', { s: 14, w: 700 }) + t(110, 248, 'repülő hüllő Iharkútról', { s: 12 }),
    'A Bakonydraco repülő hüllő bőrszárnnyal, szárnyfesztávolság kb. 3,5 m, mellette egy galamb');

  var impact = K.svg('<rect width="400" height="300" fill="' + K.grad('r', ['#26304f', '#0d1226'], { cx: 0.6, cy: 0.6, r: 0.8 }) + '"/>' +
    [[30, 30], [80, 60], [140, 20], [360, 40], [320, 90], [250, 30], [60, 250], [370, 260], [110, 120], [20, 180], [180, 70], [390, 150]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 3 ? 1.2 : 1.8) + '" fill="#fff" opacity=".8"/>'; }).join('') +
    '<circle cx="230" cy="190" r="106" fill="#6fa8e8" opacity=".25"/>' +
    '<circle cx="230" cy="190" r="100" fill="' + K.ball('#3f7fc0', { k: 0.4, cx: 0.32, cy: 0.3 }) + '" stroke="#1a2a3a" stroke-width="1.5"/>' +
    '<path d="M170 120 C200 112 230 120 236 140 C240 160 220 176 200 172 C186 196 176 210 182 236 C160 226 150 200 154 176 C140 160 146 136 170 120 Z" fill="' + K.body('#86b068') + '" stroke="#2b3b2b" stroke-width="1.2"/>' +
    '<path d="M260 110 C290 112 312 130 316 160 C300 150 280 140 266 128 Z M250 236 C272 238 290 250 296 270 C276 272 258 262 250 236 Z" fill="' + K.body('#9cbf78') + '" stroke="#2b3b2b" stroke-width="1"/>' +
    '<path d="M140 200 C160 160 210 120 290 110 M150 240 C190 220 240 230 300 220" fill="none" stroke="#fff" stroke-width="5" opacity=".35" stroke-linecap="round"/>' +
    '<circle cx="230" cy="190" r="100" fill="' + K.grad('l', [[0, '#000', 0], [0.6, '#000', 0], [1, '#000', 0.45]], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '"/>' +
    '<circle cx="196" cy="168" r="11" fill="' + K.grad('r', [[0, '#fff3b0'], [0.5, '#ff9a2a'], [1, '#ff5a1a', 0]]) + '"/><circle cx="196" cy="168" r="7" fill="none" stroke="#ffd447" stroke-width="2.5"/>' +
    '<path d="M48 30 L190 162" stroke="' + K.grad('l', [[0, '#ff6a2a', 0], [1, '#ffd447', 1]], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '" stroke-width="12" stroke-linecap="round"/>' +
    '<circle cx="60" cy="40" r="14" fill="' + K.ball('#8a7a6a') + '" stroke="#fff" stroke-width="1.5"/><circle cx="56" cy="38" r="3" fill="#6a5a4a"/><circle cx="65" cy="45" r="2" fill="#6a5a4a"/>' +
    '<g class="kf-lab"><circle cx="60" cy="40" r="2.4" fill="#fff"/><line x1="74" y1="40" x2="120" y2="40" stroke="#fff"/></g>' + t(124, 44, 'kisbolygó: kb. 10 km széles', { s: 12.5, a: 'start', c: '#ffffff' }) +
    '<line x1="203" y1="166" x2="262" y2="100" stroke="#fff"/>' + t(266, 96, 'Chicxulub-kráter', { s: 12.5, a: 'start', c: '#ffffff' }) + t(266, 111, '(Mexikó), kb. 180 km', { s: 12, a: 'start', c: '#ffffff' }) +
    t(200, 285, '66 millió évvel ezelőtt', { s: 14, w: 700, c: '#ffffff' }),
    'Kisbolygó csapódik a Földbe a mai Mexikó területén, 66 millió éve');

  var stickerRead = '<circle cx="50" cy="50" r="46" fill="#e3f0f7"/>' +
    '<path d="M18 70 C22 52 44 46 60 50 L74 48 C82 48 86 54 84 60 L76 66 C68 72 60 72 54 70 C42 74 28 76 18 70 Z" fill="#c98f5a" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M58 52 C58 40 66 34 74 36 C70 42 68 46 68 50 Z" fill="#b5784a" stroke="#2b2b2b" stroke-width="1.6"/><path d="M84 58 L92 62 L84 64 Z" fill="#6b4a26" stroke="#2b2b2b"/>' +
    '<circle cx="74" cy="54" r="2" fill="#2b2b2b"/><rect x="30" y="70" width="6" height="14" rx="2" fill="#c98f5a" stroke="#2b2b2b" stroke-width="1.4"/><rect x="58" y="68" width="6" height="16" rx="2" fill="#c98f5a" stroke="#2b2b2b" stroke-width="1.4"/>' +
    '<path d="M19 84 H81 A46 46 0 0 1 19 84 Z" fill="#d9c79a"/>';
  var stickerQuiz = '<path d="M50 14 C30 14 22 40 22 58 C22 76 34 88 50 88 C66 88 78 76 78 58 C78 40 70 14 50 14 Z" fill="#f4ead2" stroke="#2b2b2b" stroke-width="2.5"/>' +
    '<path d="M24 52 L34 46 L42 54 L50 44 L58 54 L66 46 L76 52" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    [[38, 66], [58, 72], [46, 30], [62, 36]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#a9cba3"/>'; }).join('') +
    '<path d="M44 46 C44 34 56 30 60 38 C64 30 70 40 64 46" fill="#7aa66a" stroke="#2b2b2b" stroke-width="1.6"/><circle cx="56" cy="38" r="1.8" fill="#2b2b2b"/>';

  S.addFuzet({
    id: 'dinoszauruszok', order: 1, title: 'Dinoszauruszok', icon: '🦕', color: '#3f7a46',
    blurb: 'Óriások, tollas futók és magyar leletek a Bakonyból – mit árulnak el a csontok?',
    cover: cover,
    links: [
      { href: '#/felfedezo/csontvaz', label: '🦴 Az emberi csontváz – szétszedhető modell' },
      { href: '#/tantargy/bio-alap', label: '🌿 Biológia alapok' },
      { href: '#/fuzetek/emberi-test', label: '🫀 Füzet: Az emberi test' },
      { href: '#/tudtad', label: '💡 Tudtad? – meglepő tények' }
    ],
    pages: [
      { type: 'kerdes', title: 'Kik voltak a dinoszauruszok?', art: legs, caption: 'A lábtartás a dinoszauruszok egyik legfontosabb ismertetőjele.',
        text: ['A dinoszauruszok **hüllők** voltak, amelyek sok millió évvel ezelőtt uralták a szárazföldet. Volt köztük apró, tyúk méretű futó, és olyan óriás is, amelyik hosszabb volt három busznál.',
          'Lábuk egyenesen a testük **alatt** állt, nem oldalra, mint a gyíkoké. Ezért gyorsan és kitartóan tudtak járni. A nevük azt jelenti: „félelmetes gyík”.'],
        tudtad: 'A „dinoszaurusz” szót Richard Owen angol tudós alkotta meg 1842-ben, két görög szóból: deinosz = félelmetes, szaurosz = gyík.',
        extra: 'A dinoszauruszok egyik ismertetőjegye a csípőízület átfúrt („nyitott”) ízvápája és az oszlopszerű, test alatti lábtartás. A repülő hüllők (pteroszauruszok) és a tengeri hüllők (pl. moszaszauruszok) rokonok, de nem dinoszauruszok.' },
      { type: 'idovonal', title: 'Mikor éltek?', art: timeline, caption: 'A három időszak együtt a mezozoikum, vagyis a középidő.',
        text: ['A dinoszauruszok kora nagyon-nagyon hosszú volt: több mint 150 millió évig tartott. A tudósok három részre osztják:'],
        items: [
          { y: '252–201 millió éve', t: '**Triász**: megjelennek az első, kisebb dinoszauruszok.' },
          { y: '201–145 millió éve', t: '**Jura**: óriás, hosszú nyakú növényevők és a Stegosaurus kora.' },
          { y: '145–66 millió éve', t: '**Kréta**: virágos növények, a Tyrannosaurus rex – és a bakonyi dinoszauruszok.' },
          { y: '66 millió éve', t: 'Kisbolygó csapódik a Földbe – a madarak kivételével kihalnak a dinoszauruszok.' },
          { y: 'kb. 300 ezer éve', t: 'Megjelenik a mai ember. Ember és dinoszaurusz soha nem találkozott!' }
        ] },
      { type: 'abra', title: 'Egy óriás csontváza', art: skeleton, caption: 'Tyrannosaurus rex csontváza egyszerűsítve, oldalnézetben.',
        text: ['A **Tyrannosaurus rex** kb. 12 méter hosszú húsevő volt. Hatalmas fejét a hosszú, nehéz farka egyensúlyozta ki, mint egy mérleghinta két vége.'],
        tudtad: 'A T. rex legnagyobb fogai a gyökerükkel együtt kb. 30 centiméteresek voltak – akkorák, mint egy iskolai vonalzó.' },
      { type: 'kerdes', title: 'Honnan tudjuk, milyenek voltak?', art: fossil, caption: 'Így lesz egy csontból kövület.',
        text: ['Senki sem látott élő dinoszauruszt. Mégis sokat tudunk róluk a **kövületekből**. Ha egy állat elpusztult, és a testét gyorsan iszap vagy homok fedte be, a csontjai nem korhadtak el.',
          'Millió évek alatt a víz ásványokat vitt a csontokba, és a csont lassan **kővé** vált. Ma a kutatók – a paleontológusok – ecsettel és vésővel bontják ki a kőzetből.'],
        tudtad: 'Nemcsak csont marad meg: lábnyomok, tojások, sőt kővé vált ürülék is! Ebből derül ki, mit evett az állat.' },
      { type: 'kerdes', title: 'Mit ettek a dinoszauruszok?', art: teeth, caption: 'A fog elárulja, mit evett a gazdája.',
        text: ['A legtöbb dinoszaurusz **növényevő** volt: páfrányokat, tűlevelű fák ágait, később virágos növényeket legelt.',
          'A **húsevők** foga hajlott és fűrészes szélű volt, mint egy kenyérvágó késé. A növényevőké inkább levél alakú, recés – vagy fog helyett éles csőrük volt, mint a teknősöknek.'] },
      { type: 'kerdes', title: 'Miért nőtt némelyik ilyen óriásira?', art: sizes, caption: 'A hosszú nyakú óriások a legnagyobb szárazföldi állatok voltak, amelyek valaha éltek.',
        text: ['A hosszú nyakú növényevők a fák tetejét is elérték, és egy helyben állva hatalmas területet legeltek le. A nagy testet a ragadozók sem merték könnyen megtámadni.',
          'Csontjaikban **légzsákok** voltak, mint a mai madarakéban – így a csontváz erős, de könnyebb volt, mint amilyennek látszik.'],
        tudtad: 'A legnagyobbak tojásai mégis kicsik voltak: nagyjából egy focilabda méretűek. A kicsinyek gyorsan nőttek.' },
      { type: 'abra', title: 'Dinoszauruszok a Bakonyban', art: map,
        caption: 'Az iharkúti lelőhely egy régi bauxitbányában van, Veszprém megyében.',
        text: ['Magyarországon is éltek dinoszauruszok! **2000-ben** Torma András amatőr gyűjtő csontokra bukkant a Bakonyban, **Iharkút** mellett. Azóta Ősi Attila és csapata minden nyáron ás ott.',
          'A leletek kb. **85 millió évesek**, a kréta időszakból valók. Akkor itt szigetek voltak, folyókkal és tavakkal.'],
        extra: 'Az iharkúti csontok a késő kréta (santoni korszak) Csehbánya Formációjából kerülnek elő; a lelőhely halak, kétéltűek, teknősök, krokodilok, gyíkok, repülő hüllők és dinoszauruszok maradványait is őrzi. A korabeli Európa szigettenger volt.' },
      { type: 'kerdes', title: 'Ki volt az Ajkaceratops?', art: ajka, caption: 'Rekonstrukció: a teste nagy része még nem került elő, ezért a rajz feltételezés.',
        text: ['Az **Ajkaceratops kozmai** egy kicsi, nagyjából **egy méter** hosszú növényevő volt. Papagájszerű csőrrel csipegette a növényeket.',
          'A híres Triceratops távoli rokona, csak sokkal kisebb. A közeli **Ajka** városáról kapta a nevét. 2010-ben írták le, és sokáig ez volt az első ilyen „szarvas arcú” dinoszaurusz-rokon Európából.'],
        tudtad: 'A rokonai főleg Ázsiában és Észak-Amerikában éltek. Az Ajkaceratops őse valószínűleg szigetről szigetre jutott el Európába.' },
      { type: 'kerdes', title: 'Miért volt páncélja a Hungarosaurusnak?', art: hungaro, caption: 'A Hungarosaurus a legteljesebb csontvázzal ismert iharkúti dinoszaurusz.',
        text: ['A **Hungarosaurus tormai** neve azt jelenti: „magyar gyík”, a második szó pedig Torma Andrást, a lelőhely felfedezőjét tiszteli. 2005-ben kapta a nevét.',
          'Kb. **4–4,5 méter** hosszú növényevő volt. A hátát csontlemezek borították, mint egy lovag páncélja, a vállán tüskék nőttek. Így a ragadozók nehezen tudták megharapni.'],
        extra: 'A Hungarosaurus a nodoszauridák családjába tartozik: ezeknek – az ankiloszauridákkal ellentétben – nincs farokbuzogányuk. Agykoponyájának vizsgálata alapján viszonylag nagy, fejlett agya volt a rokonaihoz képest.' },
      { type: 'kerdes', title: 'Tudtak repülni a dinoszauruszok?', art: flight, caption: 'A Bakonydraco repülő hüllő volt, a galamb pedig dinoszaurusz – furcsa, de igaz!',
        text: ['Az ősidők nagy repülői, a **pteroszauruszok**, nem dinoszauruszok, csak rokonaik voltak. Bőrből volt a szárnyuk. Iharkútról is ismerünk egyet: a **Bakonydraco** szárnya kb. 3,5 méter széles volt.',
          'Igazi repülő dinoszauruszok viszont ma is élnek: a **madarak**! A madarak kis, tollas, húsevő dinoszauruszokból fejlődtek ki.'],
        tudtad: 'Sok dinoszaurusznak volt tolla, például a Velociraptornak is. Ez csak kb. pulyka nagyságú volt, nem óriás.' },
      { type: 'kerdes', title: 'Hogyan haltak ki?', art: impact, caption: 'A becsapódás nyoma ma a föld és a tenger alatt rejtőzik.',
        text: ['**66 millió évvel** ezelőtt egy kb. 10 kilométeres kisbolygó csapódott a Földbe, a mai Mexikó területén. Óriási por- és koromfelhő takarta el a Napot, lehűlt az idő, a növények elpusztultak.',
          'Előbb a növényevők, aztán a húsevők maradtak élelem nélkül. A kisebb állatok – köztük madarak, emlősök, teknősök, krokodilok – közül sokan túlélték.'],
        extra: 'A becsapódás bizonyítéka a világszerte megtalálható, irídiumban gazdag vékony agyagréteg és a Yucatán-félsziget alatt rejlő Chicxulub-kráter. A kihalásban a korabeli indiai (Dekkán) vulkanizmus is szerepet játszhatott.' },
      { type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🐦', t: 'A tyúk és a veréb is dinoszaurusz-leszármazott. A tudósok szerint a madarak a **ma élő dinoszauruszok**.' },
          { icon: '⏳', t: 'A Stegosaurus kb. 150 millió éve élt. Hozzá képest a T. rex (68–66 millió éve) időben **közelebb** él hozzánk, mint a Stegosaurushoz!' },
          { icon: '🥚', t: 'Minden dinoszaurusz **tojásból** kelt ki. Egyes fajok fészket raktak, és vigyáztak a kicsinyeikre.' },
          { icon: '🔎', t: 'Új dinoszauruszfajokat ma is fedeznek fel – évente több tucatot. Talán te is felfedezel egyet!' }
        ] }
    ],
    quiz: [
      { q: 'Mikor haltak ki a dinoszauruszok (a madarak kivételével)?', options: ['6 millió éve', '66 millió éve', '666 millió éve', '6600 éve'], answer: 1, explain: 'A kisbolygó 66 millió éve csapódott be, ekkor zárult le a kréta időszak.' },
      { q: 'Melyik magyar lelőhelyen találták meg az Ajkaceratops és a Hungarosaurus csontjait?', options: ['Iharkút (Bakony)', 'Tihany (Balaton)', 'Hortobágy', 'Mecsek'], answer: 0, explain: 'Iharkút a Bakonyban van; a leletek kb. 85 millió évesek.' },
      { q: 'Melyik ma élő állatcsoport fejlődött ki dinoszauruszokból?', options: ['A békák', 'A halak', 'A madarak', 'A pókok'], answer: 2, explain: 'A madarak kis, tollas, húsevő dinoszauruszokból fejlődtek ki.' },
      { q: 'Mi védte a Hungarosaurust a ragadozóktól?', options: ['Mérges fullánk', 'Csontlemezekből álló páncél és tüskék', 'Hosszú szárny', 'Vastag bunda'], answer: 1, explain: 'A hátát csontlemezek borították, a vállán tüskék nőttek.' },
      { q: 'Hogyan lesz a dinoszaurusz csontjából kövület?', options: ['Megfagy a jégben', 'A Nap kiszárítja', 'Iszap fedi be, és millió évek alatt ásványok töltik ki, kővé válik', 'A kutatók festik be'], answer: 2, explain: 'Gyors betemetődés, majd az ásványok lassú beépülése kell hozzá.' }
    ],
    stickers: { read: { name: 'Ajkaceratops', svg: stickerRead }, quiz: { name: 'Dinotojás', svg: stickerQuiz } }
  });
})();
