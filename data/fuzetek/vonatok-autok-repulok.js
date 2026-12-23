/* „Miért? Hogyan?” képes füzet – Vonatok, autók és repülők (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var O = ' stroke="#2b2b2b" stroke-width="1.6"';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + O + (ex || '') + '/>'; }
  function C(cx, cy, r, f, ex) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '"' + O + (ex || '') + '/>'; }
  function paper() { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', ['#fdf7ea', '#f6ecd4']) + '"/>'; }
  function metal(dir) { return K.grad('l', ['#e3e6ea', '#ffffff', '#aab1b9', '#7d858e'], dir || { x1: 0, y1: 0, x2: 0, y2: 1 }); }
  function glass() { return K.grad('l', ['#d8eefb', '#8fc3e6', '#5d97c2'], { x1: 0, y1: 0, x2: 0.4, y2: 1 }); }
  function arrow(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 9 + (w || 3), s = 0.45;
    var p1 = [x2 - h * Math.cos(a - s), y2 - h * Math.sin(a - s)], p2 = [x2 - h * Math.cos(a + s), y2 - h * Math.sin(a + s)];
    return '<path d="M' + x1 + ' ' + y1 + ' L' + (x2 - h * 0.6 * Math.cos(a)).toFixed(1) + ' ' + (y2 - h * 0.6 * Math.sin(a)).toFixed(1) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round"/>' +
      '<path d="M' + x2 + ' ' + y2 + ' L' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' L' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + ' Z" fill="' + (c || INK) + '" stroke="' + INK + '" stroke-width="1"/>';
  }
  /* küllős (fém) kerék */
  function wheel(cx, cy, r, c, n) {
    var h = C(cx, cy, r, K.grad('r', [mix(c || '#4a4a4a', 0.25), c || '#4a4a4a', mix(c || '#4a4a4a', -0.35)], { cx: 0.4, cy: 0.35, r: 0.8 })) +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.78) + '" fill="none" stroke="' + mix(c || '#4a4a4a', 0.45) + '" stroke-width="1.2"/>';
    n = n || 10;
    for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n; h += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(a) * r * 0.76).toFixed(1) + '" y2="' + (cy + Math.sin(a) * r * 0.76).toFixed(1) + '" stroke="' + mix(c || '#4a4a4a', 0.5) + '" stroke-width="' + Math.max(1, r * 0.07).toFixed(1) + '"/>'; }
    return h + C(cx, cy, r * 0.2, K.ball('#9a9a9a'));
  }
  /* gumiabroncsos autókerék */
  function tyre(cx, cy, r) {
    return C(cx, cy, r, K.grad('r', ['#5a5a5a', '#2a2a2a', '#141414'], { cx: 0.45, cy: 0.4, r: 0.75 })) +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.62) + '" fill="' + metal({ x1: 0, y1: 0, x2: 1, y2: 1 }) + '"' + O + '/>' +
      [0, 1, 2, 3, 4].map(function (i) { var a = i * 2 * Math.PI / 5 - Math.PI / 2; return '<circle cx="' + (cx + Math.cos(a) * r * 0.36).toFixed(1) + '" cy="' + (cy + Math.sin(a) * r * 0.36).toFixed(1) + '" r="' + (r * 0.08).toFixed(1) + '" fill="#6d747b"/>'; }).join('') +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.14) + '" fill="#555"' + O + '/>';
  }
  function rails(y, x1, x2) {
    var h = '<rect x="' + x1 + '" y="' + (y + 4) + '" width="' + (x2 - x1) + '" height="9" fill="' + K.grad('l', ['#b8a88a', '#8a7a5a']) + '"/>';
    for (var x = x1 + 6; x < x2; x += 22) h += '<rect x="' + x + '" y="' + (y + 3) + '" width="13" height="7" fill="#7a5233" stroke="#2b2b2b" stroke-width="1"/>';
    return h + '<rect x="' + x1 + '" y="' + (y - 3) + '" width="' + (x2 - x1) + '" height="6" fill="' + metal() + '" stroke="#2b2b2b" stroke-width="1.2"/>';
  }
  function cloud(x, y, s) { return K.cloud(x, y, s); }

  /* ---------- gőzmozdony (oldalnézet, jobbra néz); o = { x, y (sínfelső), s }, cut: metszet ---------- */
  function loco(ox, oy, s, cut) {
    var g = '<g transform="translate(' + ox + ' ' + oy + ') scale(' + s + ')">';
    var boil = K.grad('l', ['#3d4a3f', '#1f2a22', '#121a14']), red = '#a63a2a';
    /* szerkocsi */
    g += P('M2 -14 L2 -70 L60 -70 L60 -14 Z', K.body('#2f4a3a')) + P('M6 -70 Q18 -86 32 -80 Q44 -90 56 -70 Z', K.grad('l', ['#555', '#1a1a1a'])) +
      '<path d="M8 -50 H54" stroke="#c9a640" stroke-width="2"/>' + wheel(16, -12, 12, '#3a3a3a', 8) + wheel(46, -12, 12, '#3a3a3a', 8);
    /* fülke */
    g += P('M62 -14 L62 -110 L112 -110 L112 -14 Z', K.body('#2f4a3a')) + P('M56 -110 L118 -110 L116 -117 L58 -117 Z', '#1d1d1d') +
      R(72, -100, 26, 26, glass()) + '<path d="M66 -60 H108" stroke="#c9a640" stroke-width="2"/>';
    /* kazán */
    g += P('M112 -88 L222 -88 L222 -38 L112 -38 Z', boil) + '<path d="M118 -82 H218" stroke="#5d7a63" stroke-width="2" opacity=".8"/>' +
      [140, 175, 205].map(function (x) { return '<path d="M' + x + ' -88 V-38" stroke="#c9a640" stroke-width="2.2"/>'; }).join('');
    if (cut) {
      g += P('M118 -84 L218 -84 L218 -42 L118 -42 Z', '#e8f2f8', 1.2) + '<path d="M119 -64 H217 V-43 H119 Z" fill="' + K.grad('l', ['#8fc6ea', '#3f86c0']) + '"/>' +
        
        [-58, -52, -46].map(function (y) { return '<path d="M120 ' + y + ' H216" stroke="#5a5a5a" stroke-width="2.2"/><path d="M120 ' + y + ' H216" stroke="#d2d6da" stroke-width="1"/>'; }).join('') +
        P('M96 -82 L118 -82 L118 -30 L96 -30 Z', K.grad('l', ['#ffe48a', '#ff9a2a', '#c8401a']), 1.2) +
        P('M99 -36 Q103 -60 107 -48 Q110 -66 114 -40 Z', '#fff3b0', 0.8) + '<path d="M97 -32 H117" stroke="#3a2a1a" stroke-width="4"/>';
    }
    /* füstszekrény, kémény, dóm */
    g += P('M222 -90 L238 -90 Q242 -64 238 -36 L222 -36 Z', K.grad('l', ['#3a3a3a', '#111'], { x1: 0, y1: 0, x2: 1, y2: 0 })) +
      P('M206 -88 L208 -112 L203 -120 L227 -120 L222 -112 L222 -88 Z', K.grad('l', ['#444', '#111'], { x1: 0, y1: 0, x2: 1, y2: 0 })) +
      P('M160 -88 Q160 -102 170 -102 Q180 -102 180 -88 Z', K.grad('l', ['#e7c45a', '#b8862a'], { x1: 0, y1: 0, x2: 1, y2: 0 })) +
      '<path d="M170 -102 v-6" stroke="#2b2b2b" stroke-width="2"/>';
    /* keret, henger */
    g += P('M60 -38 L248 -38 L248 -30 L60 -30 Z', red) +
      P('M206 -40 L242 -40 L242 -18 L206 -18 Z', K.grad('l', ['#7a7a7a', '#3a3a3a'])) +
      (cut ? P('M209 -37 L239 -37 L239 -21 L209 -21 Z', '#f1ede4', 1) + R(224, -36, 7, 14, metal({ x1: 0, y1: 0, x2: 1, y2: 0 })) + '<path d="M224 -29 H190" stroke="#2b2b2b" stroke-width="3"/>' : '') +
      P('M248 -32 L262 -4 L240 -4 L240 -32 Z', '#7a2a1a');
    /* kerekek, rudak */
    g += wheel(135, -24, 24, '#a63a2a', 12) + wheel(188, -24, 24, '#a63a2a', 12) + wheel(230, -11, 11, '#a63a2a', 8) +
      '<path d="M127 -20 L180 -20" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/><path d="M127 -20 L180 -20" stroke="#c9ccd0" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M180 -20 L222 -29" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/><path d="M180 -20 L222 -29" stroke="#c9ccd0" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="180" cy="-20" r="2.5" fill="#2b2b2b"/><circle cx="127" cy="-20" r="2.5" fill="#2b2b2b"/>';
    return g + '</g>';
  }
  /* utasszállító repülőgép oldalnézetből (jobbra néz), (x, y) a törzs közepe, s méret */
  function plane(x, y, s, col) {
    col = col || '#2f6db5';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      P('M-70 -6 L-92 -40 L-80 -40 L-52 -8 Z', K.body(col)) +
      P('M-88 0 L-70 -6 L-60 -2 L-86 4 Z', K.body(col)) +
      P('M-90 -6 C-60 -12 40 -13 62 -10 C78 -8 86 -3 88 1 C86 6 74 9 60 9 L-60 9 C-78 8 -88 4 -90 -6 Z', K.grad('l', ['#ffffff', '#e6eaee', '#b9c2cb'])) +
      '<path d="M-60 5 H60" stroke="' + col + '" stroke-width="3"/>' +
      [-46, -36, -26, -16, -6, 4, 14, 24, 34, 44].map(function (xx) { return '<rect x="' + xx + '" y="-5" width="5" height="4" rx="1.5" fill="#35506b"/>'; }).join('') +
      P('M70 -6 L82 -5 L84 -1 L72 -2 Z', '#35506b', 1) +
      P('M-14 3 L22 3 L-24 22 L-34 22 Z', K.body('#c9d1d9')) +
      P('M-8 10 L14 10 Q18 14 14 18 L-8 18 Q-12 14 -8 10 Z', K.grad('l', ['#e8ecef', '#8f99a3'])) + '</g>';
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(K.sky('#a9d3f0', '#eef7fd') + K.sun(340, 52, 20) + cloud(90, 70, 0.8) + cloud(250, 98, 0.6) +
    plane(205, 58, 1.05) +
    '<path d="M0 205 C90 196 180 206 260 198 C320 192 370 200 400 196 V300 H0 Z" fill="' + K.grad('l', ['#bcd89a', '#8fb86a']) + '" stroke="#2b2b2b" stroke-width="1.3"/>' +
    rails(214, 0, 400) + loco(12, 213, 0.92) +
    '<path d="M213 98 Q200 80 216 70 Q206 54 226 50" fill="none" stroke="#9aa3ab" stroke-width="7" stroke-linecap="round" opacity=".55"/>' +
    '<rect x="0" y="238" width="400" height="40" fill="' + K.grad('l', ['#8a8f96', '#5f646b']) + '" stroke="#2b2b2b" stroke-width="1.3"/>' +
    '<path d="M10 258 H60 M90 258 H140 M170 258 H220 M250 258 H300 M330 258 H380" stroke="#fff" stroke-width="3"/>' +
    '<g transform="translate(262 246)">' + P('M0 0 L2 -16 Q4 -22 14 -23 L32 -24 L46 -38 Q50 -41 58 -41 L92 -41 Q99 -41 104 -35 L116 -24 L128 -22 Q136 -20 136 -12 L136 0 Z', K.body('#d63a2a')) +
    P('M50 -24 L58 -36 L74 -36 L74 -24 Z M80 -24 L80 -36 L94 -36 Q98 -36 101 -32 L108 -24 Z', glass(), 1.2) + tyre(26, 0, 13) + tyre(108, 0, 13) + '</g>',
    'Borító: gőzmozdony a síneken, piros autó az úton és repülőgép az égen');

  /* ---------- 2. Gőzmozdony metszete ---------- */
  var g2 = { x: 30, y: 236, s: 1.3 };
  function A2(x, y) { return [g2.x + g2.s * x, g2.y + g2.s * y]; }
  function L2(x, y, x2, y2, t, a) { var p = A2(x, y); return L(+p[0].toFixed(1), +p[1].toFixed(1), x2, y2, t, a); }
  var p2 = K.svg(paper() + rails(236, 0, 400) + loco(g2.x, g2.y, g2.s, true) +
    '<path d="M310 76 Q298 58 316 46 Q306 30 330 24" fill="none" stroke="#9aa3ab" stroke-width="9" stroke-linecap="round" opacity=".5"/>' +
    L2(107, -60, 150, 46, 'tűztér: itt ég\na szén', 'middle') +
    L2(150, -54, 236, 46, 'kazán: a víz\ngőzzé forr', 'middle') +
    L2(130, -46, 92, 28, 'füstcsövek', 'end') +
    L2(170, -100, 236, 70, 'gőzdóm', 'start') +
    L2(214, -116, 360, 30, 'kémény', 'end') +
    L2(232, -26, 330, 262, 'henger és\ndugattyú', 'middle') +
    L2(200, -23, 262, 268, 'hajtórúd', 'middle') +
    L2(135, -12, 190, 268, 'hajtókerék', 'middle') +
    L2(30, -40, 60, 268, 'szerkocsi:\nszén és víz', 'middle') +
    L2(85, -90, 40, 70, 'mozdony-\nvezető fülke', 'middle'),
    'A gőzmozdony metszete: tűztér, kazán, füstcsövek, henger, hajtórúd és hajtókerekek');

  /* ---------- 3. Magyar közlekedéstörténeti térkép ---------- */
  var p3 = K.svg(paper() + K.huMap([
    { lon: 19.04, lat: 47.5, t: 'Pest (Budapest)', a: 'start', c: '#c0392b' },
    { lon: 19.13, lat: 47.78, t: 'Vác', a: 'start', c: '#c0392b' },
    { lon: 17.27, lat: 47.92, t: 'Hegyeshalom', a: 'middle', c: '#2f6db5' },
    { lon: 18.41, lat: 47.19, t: 'Székesfehérvár', a: 'end', c: '#e08a1a' },
    { lon: 20.48, lat: 46.22, t: 'Makó', a: 'start', c: '#6a3d9a' }
  ], { names: true }) +
    '<path d="M178 132 L182.8 110.7" stroke="#2b2b2b" stroke-width="5"/><path d="M178 132 L182.8 110.7" stroke="#fff" stroke-width="2.6" stroke-dasharray="4 3"/>' +
    '<path d="M178 132 L150 124 L120 116 L86 99" fill="none" stroke="#2f6db5" stroke-width="2.4" stroke-dasharray="7 4"/>' +
    '<rect x="6" y="4" width="166" height="76" rx="8" fill="#fffdf6" stroke="#2b2b2b" stroke-width="1.2"/>' +
    '<circle cx="18" cy="18" r="5" fill="#c0392b" stroke="#fff"/>' + T(28, 22, '1846: az első gőzvasút', { s: 10.5, a: 'start' }) +
    '<circle cx="18" cy="35" r="5" fill="#2f6db5" stroke="#fff"/>' + T(28, 39, '1932: Kandó-mozdonyok', { s: 10.5, a: 'start' }) +
    '<circle cx="18" cy="52" r="5" fill="#e08a1a" stroke="#fff"/>' + T(28, 56, 'Ikarus buszgyár', { s: 10.5, a: 'start' }) +
    '<circle cx="18" cy="69" r="5" fill="#6a3d9a" stroke="#fff"/>' + T(28, 73, 'Galamb József szülővárosa', { s: 10.5, a: 'start' }),
    'Térkép: Pest–Vác vasút, Budapest–Hegyeshalom vonal, Székesfehérvár és Makó');

  /* ---------- 4. Villanymozdony és felsővezeték ---------- */
  function bogie(x) { return R(x - 34, 206, 68, 12, K.grad('l', ['#5a5a5a', '#2a2a2a'])) + wheel(x - 18, 222, 14, '#3a3a3a', 8) + wheel(x + 18, 222, 14, '#3a3a3a', 8); }
  var p4 = K.svg(K.sky('#dcecf7', '#f6fafc') +
    '<path d="M0 236 H400 V300 H0 Z" fill="' + K.grad('l', ['#c9c0a8', '#a89c80']) + '"/>' + rails(236, 0, 400) +
    /* oszlopok és vezetékek */
    R(14, 22, 8, 214, metal({ x1: 0, y1: 0, x2: 1, y2: 0 })) + R(378, 22, 8, 214, metal({ x1: 0, y1: 0, x2: 1, y2: 0 })) +
    '<path d="M18 30 H60 M382 30 H340" stroke="#2b2b2b" stroke-width="4"/>' +
    '<path d="M0 30 Q200 52 400 30" fill="none" stroke="#2b2b2b" stroke-width="1.6"/>' +
    '<path d="M0 62 H400" stroke="#2b2b2b" stroke-width="2.2"/>' +
    [60, 120, 180, 240, 300, 340].map(function (x) { var y = 30 + 22 * (1 - Math.pow((x - 200) / 200, 2)); return '<path d="M' + x + ' ' + y.toFixed(1) + ' V62" stroke="#2b2b2b" stroke-width="1"/>'; }).join('') +
    /* áramszedő */
    '<path d="M150 112 L178 84 L156 64 M186 112 L178 84" fill="none" stroke="#2b2b2b" stroke-width="3.4"/><path d="M150 112 L178 84 L156 64 M186 112 L178 84" fill="none" stroke="#c0392b" stroke-width="1.8"/>' +
    '<path d="M140 63 H176" stroke="#2b2b2b" stroke-width="4" stroke-linecap="round"/>' + R(146, 110, 44, 6, '#5a5a5a') +
    /* mozdonytest */
    P('M58 206 L58 140 Q60 118 86 116 L314 116 Q340 118 342 140 L342 206 Z', K.grad('l', ['#e05040', '#b8281a', '#8a1a10'])) +
    P('M58 160 L66 128 Q70 122 84 122 L98 122 L98 160 Z', glass(), 1.3) + P('M342 160 L334 128 Q330 122 316 122 L302 122 L302 160 Z', glass(), 1.3) +
    '<path d="M58 176 H342" stroke="#f3f3f3" stroke-width="5"/>' +
    /* kivágás: belső gépek */
    P('M110 128 L290 128 L290 200 L110 200 Z', '#f4efe2', 1.4) + '<path d="M110 128 L290 128 L290 200 L110 200 Z" fill="none" stroke="#2b2b2b" stroke-width="1.4" stroke-dasharray="5 3"/>' +
    R(120, 140, 56, 54, K.grad('l', ['#8a939c', '#4c545c'], { x1: 0, y1: 0, x2: 1, y2: 0 })) + [128, 136, 144, 152, 160, 168].map(function (x) { return '<path d="M' + x + ' 144 V190" stroke="#2b2b2b" stroke-width="1.2"/>'; }).join('') +
    R(186, 140, 46, 54, K.grad('l', ['#6ab0e0', '#2a6ab0'])) + '<path d="M192 152 H226 M192 162 H226 M192 172 H226 M192 182 H226" stroke="#e8f4fc" stroke-width="2"/>' +
    R(242, 146, 40, 48, K.grad('l', ['#c9cdd2', '#8a9098'])) + '<path d="M246 160 L278 160 M246 172 L278 172" stroke="#5a5a5a" stroke-width="2"/>' +
    '<path d="M168 116 V140" stroke="#c0392b" stroke-width="2.4"/>' + '<path d="M208 194 Q208 204 112 206 M262 194 Q262 204 290 206" fill="none" stroke="#c0392b" stroke-width="1.8"/>' +
    bogie(112) + bogie(290) + '<rect x="97" y="208" width="30" height="9" rx="2" fill="#e09a2a" stroke="#2b2b2b"/>' + '<rect x="275" y="208" width="30" height="9" rx="2" fill="#e09a2a" stroke="#2b2b2b"/>' +
    L(30, 31, 46, 104, 'tartó-\noszlop', 'start') +
    L(250, 42, 262, 16, 'hordozósodrony', 'start') +
    L(350, 62, 392, 82, 'munkavezeték: 25 000 V', 'end') +
    L(160, 72, 128, 80, 'áramszedő', 'end') +
    L(148, 190, 158, 262, 'transzformátor:\nkisebb feszültség', 'middle') +
    L(210, 186, 250, 262, 'áramátalakító', 'middle') +
    L(290, 212, 345, 262, 'vontatómotor\na forgóvázban', 'middle') +
    L(56, 238, 46, 262, 'sín: itt folyik\nvissza az áram', 'middle'),
    'Villanymozdony a felsővezeték alatt, belső gépeivel');

  /* ---------- 5. Négyütemű benzinmotor ---------- */
  function cyl(ox, ph) {
    /* ph: 0 szívás (le), 1 sűrítés (fel), 2 munka (le), 3 kipufogás (fel) */
    var top = 54, py = (ph === 0 || ph === 2) ? 136 : 84, crankY = 196, cx = ox + 45, ang = (ph === 0 || ph === 2) ? Math.PI / 2 : -Math.PI / 2;
    var kx = cx + 16 * Math.cos(ang + 0.3), ky = crankY + 16 * Math.sin(ang + 0.3);
    var gas = ph === 0 ? '#cfe8a8' : ph === 1 ? '#a8d878' : ph === 2 ? K.grad('r', ['#fff3a0', '#ffb030', '#e0501a'], { cx: 0.5, cy: 0.1, r: 0.9 }) : '#b0aaa0';
    var h = R(ox + 18, top, 54, 140, K.grad('l', ['#c9cdd2', '#9aa1a8'], { x1: 0, y1: 0, x2: 1, y2: 0 })) +
      '<rect x="' + (ox + 24) + '" y="' + (top + 2) + '" width="42" height="' + (py - top - 2) + '" fill="' + gas + '"/>' +
      P('M' + (ox + 10) + ' ' + top + ' L' + (ox + 80) + ' ' + top + ' L' + (ox + 80) + ' ' + (top - 16) + ' L' + (ox + 10) + ' ' + (top - 16) + ' Z', K.grad('l', ['#b9bec4', '#7f868e'])) +
      /* szelepek */
      '<path d="M' + (ox + 31) + ' ' + (top - 30) + ' V' + (top + (ph === 0 ? 6 : 0)) + ' M' + (ox + 59) + ' ' + (top - 30) + ' V' + (top + (ph === 3 ? 6 : 0)) + '" stroke="#2b2b2b" stroke-width="2.4"/>' +
      P('M' + (ox + 25) + ' ' + (top + (ph === 0 ? 6 : 0)) + ' h12 l-2 -3 h-8 Z', '#5a5a5a', 1) + P('M' + (ox + 53) + ' ' + (top + (ph === 3 ? 6 : 0)) + ' h12 l-2 -3 h-8 Z', '#5a5a5a', 1) +
      /* gyertya */
      R(ox + 41, top - 30, 8, 16, '#f2f2f2') + '<path d="M' + (ox + 45) + ' ' + (top - 14) + ' V' + (top + 2) + '" stroke="#2b2b2b" stroke-width="2"/>' +
      (ph === 2 ? '<path d="M' + (ox + 45) + ' ' + (top + 3) + ' l-4 6 l6 -1 l-3 7" fill="none" stroke="#ffe24a" stroke-width="2.4"/>' : '') +
      /* dugattyú, hajtórúd, főtengely */
      R(ox + 24, py, 42, 22, K.grad('l', ['#e3e6ea', '#9aa1a8'], { x1: 0, y1: 0, x2: 1, y2: 0 })) + '<path d="M' + (ox + 24) + ' ' + (py + 6) + ' H' + (ox + 66) + ' M' + (ox + 24) + ' ' + (py + 11) + ' H' + (ox + 66) + '" stroke="#5a5a5a" stroke-width="1"/>' +
      '<path d="M' + cx + ' ' + (py + 12) + ' L' + kx.toFixed(1) + ' ' + ky.toFixed(1) + '" stroke="#2b2b2b" stroke-width="6" stroke-linecap="round"/><path d="M' + cx + ' ' + (py + 12) + ' L' + kx.toFixed(1) + ' ' + ky.toFixed(1) + '" stroke="#b9bec4" stroke-width="3.4" stroke-linecap="round"/>' +
      C(cx, crankY, 20, K.grad('r', ['#c9cdd2', '#6d747b'])) + C(kx.toFixed(1), ky.toFixed(1), 4, '#2b2b2b') + C(cx, crankY, 4, '#555');
    if (ph === 0) h += arrow(ox + 8, top - 24, ox + 28, top - 4, '#4a9a3a', 2.6);
    if (ph === 3) h += arrow(ox + 62, top - 4, ox + 84, top - 26, '#7a7a7a', 2.6);
    h += arrow(ox + 87, (ph === 0 || ph === 2) ? 100 : 140, ox + 87, (ph === 0 || ph === 2) ? 140 : 100, '#c0392b', 2.4);
    return h;
  }
  var p5 = K.svg(paper() +
    [['1. szívás', 0], ['2. sűrítés', 1], ['3. munka', 2], ['4. kipufogás', 3]].map(function (x, i) { return cyl(4 + i * 99, x[1]) + T(4 + i * 99 + 45, 16, x[0], { s: 12.5, w: 700 }); }).join('') +
    L(35, 30, 45, 232, 'szívószelep', 'middle') +
    L(149, 32, 150, 232, 'gyújtógyertya', 'middle') +
    L(263, 30, 262, 232, 'kipufogószelep', 'middle') +
    L(66, 202, 94, 266, 'főtengely', 'middle') +
    L(236, 152, 205, 266, 'dugattyú', 'middle') +
    L(340, 150, 322, 266, 'hajtórúd', 'middle'),
    'A négyütemű benzinmotor ütemei: szívás, sűrítés, munka, kipufogás');

  /* ---------- 6. Mi van egy autóban? ---------- */
  var carBody = 'M38 205 L36 172 Q38 152 62 150 L140 146 L186 98 Q190 94 198 94 L280 94 Q288 94 292 99 L338 146 L356 150 Q366 154 366 170 L364 205 L341 207 A36 36 0 0 0 269 207 L131 207 A36 36 0 0 0 59 207 Z';
  var p6 = K.svg(paper() + K.shadow(200, 246, 175, 8, 0.2) + '<path d="M0 245 H400" stroke="#8a7a5a" stroke-width="2"/>' +
    P(carBody, K.grad('l', ['#7fb0e0', '#3d7ec0', '#245a96'])) +
    P('M150 146 L190 104 L236 104 L236 146 Z', glass(), 1.3) + P('M244 146 L244 104 L282 104 L322 146 Z', glass(), 1.3) +
    /* kivágás: motortér */
    P('M44 196 L44 172 Q46 160 64 158 L134 156 L134 196 Z', '#f4efe2', 1.2) +
    R(66, 162, 50, 30, K.grad('l', ['#9aa1a8', '#5a6168'])) + '<path d="M72 162 V154 M84 162 V154 M96 162 V154 M108 162 V154" stroke="#2b2b2b" stroke-width="3"/>' +
    R(46, 162, 10, 32, K.pat('cross', '#2b2b2b', { op: 0.6 }), '') + '<rect x="46" y="162" width="10" height="32" fill="#c0392b" opacity=".35"/>' +
    R(118, 160, 14, 12, '#2b2b2b') + '<rect x="120" y="157" width="3" height="3" fill="#c0392b"/><rect x="127" y="157" width="3" height="3" fill="#2b2b2b"/>' +
    R(116, 178, 24, 16, K.grad('l', ['#b9bec4', '#7f868e'])) +
    '<path d="M140 190 L280 196" stroke="#2b2b2b" stroke-width="4"/><path d="M140 190 L280 196" stroke="#c9cdd2" stroke-width="2"/>' +
    C(290, 197, 9, '#8a9098') +
    R(244, 182, 40, 14, K.grad('l', ['#e8c46a', '#b8862a'])) +
    '<path d="M110 200 Q140 212 200 212 L330 212" fill="none" stroke="#2b2b2b" stroke-width="3.4"/><path d="M110 200 Q140 212 200 212 L330 212" fill="none" stroke="#9aa1a8" stroke-width="1.6"/>' +
    R(318, 206, 34, 12, '#8a9098') + '<path d="M352 212 H364" stroke="#2b2b2b" stroke-width="3"/>' +
    /* ülések, kormány */
    P('M196 180 L196 146 Q196 138 204 140 L210 142 L208 168 L232 168 L232 180 Z', K.body('#6a4a3a')) +
    P('M262 180 L262 146 Q262 138 270 140 L276 142 L274 168 L300 168 L300 180 Z', K.body('#6a4a3a')) +
    '<path d="M170 150 L186 132" stroke="#2b2b2b" stroke-width="3"/><ellipse cx="186" cy="130" rx="4" ry="10" fill="none" stroke="#2b2b2b" stroke-width="3" transform="rotate(30 186 130)"/>' +
    tyre(95, 210, 30) + tyre(305, 210, 30) + '<circle cx="95" cy="210" r="15" fill="none" stroke="#c0392b" stroke-width="3"/>' + R(104, 196, 8, 12, '#c0392b') +
    '<path d="M38 176 h6 M362 170 h-6" stroke="#ffd447" stroke-width="5"/>' +
    L(90, 175, 66, 44, 'motor', 'middle') +
    L(51, 182, 22, 120, 'hűtő', 'middle') +
    L(125, 164, 140, 44, 'akkumulátor', 'middle') +
    L(186, 125, 222, 62, 'kormány', 'middle') +
    L(128, 186, 40, 284, 'sebességváltó', 'start') +
    L(220, 193, 210, 262, 'kardántengely', 'middle') +
    L(264, 189, 300, 40, 'üzemanyag-\ntartály', 'middle') +
    L(335, 212, 340, 262, 'kipufogó és\nhangtompító', 'middle') +
    L(108, 202, 100, 262, 'tárcsafék', 'middle') +
    L(330, 226, 381, 120, 'gumi-\nabroncs', 'end'),
    'Egy autó metszete: motor, hűtő, akkumulátor, sebességváltó, kardántengely, üzemanyagtartály, kipufogó, fék');

  /* ---------- 7. Ford T-modell ---------- */
  function woodWheel(cx, cy, r) {
    var h = C(cx, cy, r, '#1d1d1d') + '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 5) + '" fill="#f6ecd4" stroke="#2b2b2b" stroke-width="1.4"/>';
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; h += '<path d="M' + cx + ' ' + cy + ' L' + (cx + Math.cos(a) * (r - 5)).toFixed(1) + ' ' + (cy + Math.sin(a) * (r - 5)).toFixed(1) + '" stroke="#2b2b2b" stroke-width="5"/><path d="M' + cx + ' ' + cy + ' L' + (cx + Math.cos(a) * (r - 6)).toFixed(1) + ' ' + (cy + Math.sin(a) * (r - 6)).toFixed(1) + '" stroke="#c9a46a" stroke-width="3"/>'; }
    return h + C(cx, cy, r * 0.22, K.ball('#b8862a'));
  }
  var p7 = K.svg(paper() + K.shadow(200, 252, 160, 7, 0.2) + '<path d="M0 252 H400" stroke="#8a7a5a" stroke-width="2"/>' +
    /* vászontető */
    P('M168 70 Q230 52 300 72 L318 138 L296 138 L282 82 Q232 70 182 84 L176 138 L166 138 Z', K.grad('l', ['#5a5048', '#2a2420'])) +
    '<path d="M250 70 L262 138" stroke="#1d1d1d" stroke-width="2"/>' +
    /* szélvédő */
    '<path d="M176 88 L180 140" stroke="#2b2b2b" stroke-width="3"/>' + P('M170 92 L178 92 L182 140 L172 140 Z', glass(), 1) +
    /* karosszéria */
    P('M60 196 L60 150 L170 140 L170 128 L316 128 L320 196 Z', K.grad('l', ['#4a4a4a', '#1e1e1e', '#0e0e0e'])) +
    P('M182 140 L182 112 Q196 104 206 112 L206 140 Z', K.body('#5a3a2a')) + P('M262 140 L262 108 Q280 100 300 110 L300 140 Z', K.body('#5a3a2a')) +
    /* motorháztető, hűtő */
    P('M66 150 L66 122 L164 116 L168 146 Z', K.grad('l', ['#555', '#1e1e1e'])) + '<path d="M80 128 V144 M88 127 V144 M96 127 V144 M104 126 V144 M112 126 V143" stroke="#777" stroke-width="1.4"/>' +
    P('M48 156 L48 112 Q48 106 54 106 L66 106 L66 156 Z', K.grad('l', ['#f6d98a', '#d4a23a', '#9a6a1a'], { x1: 0, y1: 0, x2: 1, y2: 0 })) + '<rect x="51" y="112" width="12" height="40" fill="' + K.pat('cross', '#6a4a1a', { op: 0.7 }) + '"/>' +
    /* sárvédők, fellépő */
    P('M40 214 Q40 168 88 168 Q130 168 136 214 L148 214 L148 206 L262 206 L262 214 L272 214 Q276 170 316 170 Q352 170 358 214 L360 220 L36 220 Z', K.grad('l', ['#3a3a3a', '#0e0e0e'])) +
    '<path d="M148 208 H262" stroke="#8a8a8a" stroke-width="2"/>' +
    /* lámpa, kormány */
    C(46, 150, 8, K.ball('#e8c46a')) + C(46, 150, 4.5, '#fffbe0') +
    '<path d="M170 136 L190 118" stroke="#2b2b2b" stroke-width="3"/><ellipse cx="192" cy="116" rx="11" ry="3.5" fill="none" stroke="#2b2b2b" stroke-width="3" transform="rotate(-20 192 116)"/>' +
    woodWheel(88, 222, 32) + woodWheel(316, 222, 32) +
    L(57, 130, 34, 80, 'hűtő\n(sárgaréz)', 'middle') +
    L(115, 125, 118, 60, 'motorháztető', 'middle') +
    L(176, 100, 150, 90, 'szélvédő', 'end') +
    L(240, 66, 260, 30, 'összecsukható vászontető', 'middle') +
    L(194, 115, 230, 98, 'kormány', 'start') +
    L(46, 150, 18, 190, 'lámpa', 'middle') +
    L(205, 208, 205, 276, 'fellépő', 'middle') +
    L(340, 186, 370, 260, 'sárvédő', 'middle') +
    L(88, 240, 62, 278, 'fa küllős kerék', 'middle'),
    'A Ford T-modell részei');

  /* ---------- 8. Ikarus csuklós busz ---------- */
  function door(x) { return R(x, 150, 28, 76, K.grad('l', ['#cfe6f5', '#7fb0d6'])) + '<path d="M' + (x + 14) + ' 150 V226 M' + (x + 7) + ' 150 V226 M' + (x + 21) + ' 150 V226" stroke="#2b2b2b" stroke-width="1"/>'; }
  var busBlue = K.grad('l', ['#6aa6e0', '#2f6db5', '#1f4f88']);
  var p8 = K.svg(paper() + '<path d="M0 252 H400" stroke="#8a7a5a" stroke-width="2"/>' + K.shadow(200, 252, 190, 6, 0.2) +
    /* első kocsirész */
    P('M14 232 L14 124 Q14 110 28 110 L236 110 L236 232 Z', busBlue) +
    /* hátsó kocsirész */
    P('M256 232 L256 110 L376 110 Q388 110 388 124 L388 232 Z', busBlue) +
    /* harmonika */
    P('M236 114 L256 114 L256 230 L236 230 Z', '#3a3a3a') + [240, 245, 250].map(function (x) { return '<path d="M' + x + ' 114 V230" stroke="#888" stroke-width="1.5"/>'; }).join('') +
    /* ablakok */
    P('M14 196 L14 124 Q14 116 24 116 L40 116 L40 196 Z', glass(), 1.3) +
    [[74, 34], [112, 34], [182, 50], [294, 46]].map(function (x) { return R(x[0], 118, x[1], 48, glass(), ' rx="3"'); }).join('') +
    door(42) + door(150) + door(262) + door(345) +
    '<path d="M14 200 H236 M256 200 H388" stroke="#f2f2f2" stroke-width="4"/>' +
    R(60, 102, 50, 8, '#d9dde2') + R(290, 102, 50, 8, '#d9dde2') +
    R(18, 112, 22, 10, '#1d1d1d') + T(29, 120.5, '7', { s: 9, c: '#ffd447', w: 700, h: false }) +
    '<path d="M14 140 L4 140 L4 156" fill="none" stroke="#2b2b2b" stroke-width="2.4"/><rect x="0" y="152" width="7" height="14" rx="2" fill="#2b2b2b"/>' +
    '<rect x="10" y="212" width="8" height="6" fill="#ffd447" stroke="#2b2b2b"/>' +
    tyre(84, 232, 20) + tyre(196, 232, 20) + tyre(326, 232, 20) +
    L(29, 118, 40, 62, 'viszonylat-\nszám tábla', 'middle') +
    L(4, 150, 14, 100, 'tükör', 'start') +
    L(84, 106, 120, 62, 'tetőszellőző', 'middle') +
    L(246, 160, 246, 62, 'csukló\n(„harmonika”)', 'middle') +
    L(164, 190, 160, 280, 'utasajtó', 'middle') +
    L(320, 142, 330, 62, 'nagy ablakok', 'middle') +
    L(326, 232, 360, 282, 'kerék', 'start') +
    L(30, 160, 60, 282, 'vezetőfülke', 'middle'),
    'Egy csuklós Ikarus busz oldalnézetben');

  /* ---------- 9. Hogyan repül a repülőgép? ---------- */
  var foil = 'M40 150 C44 128 80 112 140 112 C200 112 250 132 290 156 C250 152 200 152 140 156 C90 160 50 162 40 150 Z';
  var p9 = K.svg(K.sky('#e4f1fa', '#f8fbfd') +
    [96, 82, 68].map(function (y, i) { return '<path d="M0 ' + y + ' C60 ' + y + ' 90 ' + (y - 22 + i * 6) + ' 150 ' + (y - 22 + i * 6) + ' C210 ' + (y - 22 + i * 6) + ' 250 ' + (y + 10) + ' 300 ' + (y + 30) + '" fill="none" stroke="#3d8fd1" stroke-width="1.6"/>'; }).join('') +
    [178, 196, 214].map(function (y) { return '<path d="M0 ' + y + ' C80 ' + y + ' 160 ' + (y + 2) + ' 300 ' + (y + 22) + '" fill="none" stroke="#3d8fd1" stroke-width="1.6"/>'; }).join('') +
    [[300, 126], [300, 112], [300, 98], [300, 218], [300, 200]].map(function (p) { return arrow(p[0] - 14, p[1] - 6, p[0], p[1], '#3d8fd1', 1.6); }).join('') +
    P(foil, K.grad('l', ['#f3f5f7', '#c3cbd3', '#8f99a3'])) + '<path d="M60 140 C100 124 160 120 220 130" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>' +
    T(80, 90, '–  –  –', { s: 14, c: '#c0392b', w: 700 }) + T(110, 192, '+  +  +', { s: 14, c: '#2a7a3a', w: 700 }) +
    arrow(160, 132, 160, 58, '#2a8a3a', 4.5) +
    '<rect x="300" y="18" width="94" height="138" rx="8" fill="#fffdf6" stroke="#2b2b2b" stroke-width="1.2"/>' +
    '<g transform="translate(347 90) scale(0.42)">' + P('M-80 -4 L-92 -30 L-82 -30 L-60 -6 Z', '#2f6db5') + P('M-90 -4 C-60 -10 40 -12 62 -9 C80 -6 88 -2 88 2 C86 7 74 9 60 9 L-60 9 C-80 8 -88 4 -90 -4 Z', '#e8ecef') + P('M-14 2 L20 2 L-20 18 L-30 18 Z', '#9aa3ab') + '</g>' +
    arrow(347, 82, 347, 40, '#2a8a3a', 3) + arrow(347, 98, 347, 140, '#7a4a2a', 3) + arrow(372, 90, 392, 90, '#c0392b', 3) + arrow(322, 90, 304, 90, '#6a6a6a', 3) +
    T(347, 34, 'felhajtóerő', { s: 9.5, w: 700, c: '#1d6a2a' }) + T(347, 152, 'súly', { s: 9.5, w: 700, c: '#5a3a1a' }) + T(386, 80, 'toló-\nerő', { s: 9, w: 700, c: '#a0281a' }) + T(312, 80, 'lég-\nellenállás', { s: 9, w: 700, c: '#4a4a4a' }) +
    L(100, 76, 20, 30, 'felül gyorsabban áramlik\na levegő: kisebb a nyomás', 'start') +
    L(120, 184, 230, 252, 'alul nagyobb\na nyomás', 'start') +
    L(286, 170, 300, 202, 'a szárny lefelé\nterel levegőt', 'start') +
    L(160, 72, 196, 64, 'felhajtóerő', 'start') +
    L(50, 152, 14, 252, 'szárnymetszet (profil)', 'start'),
    'A szárny körül áramló levegő felhajtóerőt hoz létre; a repülőgépre négy erő hat');

  /* ---------- 10. Utasszállító repülőgép felülnézetből ---------- */
  var p10 = K.svg(paper() +
    /* szárnyak */
    P('M168 140 L250 32 L272 32 L236 140 Z', K.grad('l', ['#e8ecef', '#aab3bb'], { x1: 0, y1: 0, x2: 1, y2: 0 })) +
    P('M168 160 L250 268 L272 268 L236 160 Z', K.grad('l', ['#e8ecef', '#aab3bb'], { x1: 0, y1: 0, x2: 1, y2: 0 })) +
    /* csűrő, fékszárny (felső szárny) */
    P('M259 44 L271 44 L262 62 L249 62 Z', '#e09a2a', 1.2) + P('M244 76 L256 76 L242 108 L228 108 Z', '#3d8fd1', 1.2) +
    P('M259 256 L271 256 L262 238 L249 238 Z', '#e09a2a', 1.2) + P('M244 224 L256 224 L242 192 L228 192 Z', '#3d8fd1', 1.2) +
    /* hajtóművek */
    P('M186 92 L222 92 Q226 98 222 104 L186 104 Q182 98 186 92 Z', K.grad('l', ['#d9dde2', '#7f868e'])) + P('M186 196 L222 196 Q226 202 222 208 L186 208 Q182 202 186 196 Z', K.grad('l', ['#d9dde2', '#7f868e'])) +
    /* vízszintes vezérsík */
    P('M330 142 L370 98 L382 98 L372 142 Z', K.grad('l', ['#e8ecef', '#aab3bb'], { x1: 0, y1: 0, x2: 1, y2: 0 })) + P('M330 158 L370 202 L382 202 L372 158 Z', K.grad('l', ['#e8ecef', '#aab3bb'], { x1: 0, y1: 0, x2: 1, y2: 0 })) +
    P('M372 104 L381 104 L374 140 L366 140 Z', '#c0392b', 1.1) + P('M372 196 L381 196 L374 160 L366 160 Z', '#c0392b', 1.1) +
    /* törzs */
    P('M22 150 C22 138 40 132 70 132 L340 134 Q372 138 392 150 Q372 162 340 166 L70 168 C40 168 22 162 22 150 Z', K.grad('l', ['#ffffff', '#e3e7eb', '#aab3bb'])) +
    '<path d="M60 150 H380" stroke="#2f6db5" stroke-width="2"/>' +
    P('M28 146 Q34 140 44 140 L50 146 L50 154 L44 160 Q34 160 28 154 Z', '#35506b', 1.2) +
    /* függőleges vezérsík felülről */
    P('M330 147 L392 149 L392 151 L330 153 Z', '#2f6db5', 1.2) + P('M378 148 L392 149 L392 151 L378 152 Z', '#5aa04a', 1) +
    L(36, 150, 30, 60, 'pilótafülke', 'middle') +
    L(110, 136, 110, 60, 'törzs: utastér', 'middle') +
    L(212, 120, 150, 30, 'szárny', 'end') +
    L(200, 98, 140, 86, 'hajtómű', 'end') +
    L(264, 50, 300, 30, 'csűrő: a gép\noldalra dől', 'start') +
    L(238, 206, 210, 262, 'fékszárny: több\nfelhajtóerő lassan', 'middle') +
    L(350, 180, 320, 240, 'vízszintes\nvezérsík', 'middle') +
    L(376, 112, 390, 74, 'magassági\nkormány', 'end') +
    L(386, 151, 393, 284, 'függőleges vezérsík\noldalkormánnyal', 'end') +
    L(150, 167, 92, 250, 'futómű\n(alul, behúzva)', 'middle'),
    'Egy utasszállító repülőgép felülnézetből, a kormányfelületekkel');

  /* ---------- 11. Sugárhajtómű ---------- */
  function blades(x, h, n, c) { var s = ''; for (var i = 0; i < n; i++) s += P('M' + (x + i * 9) + ' ' + (150 - h) + ' L' + (x + i * 9 + 5) + ' ' + (150 - h) + ' L' + (x + i * 9 + 5) + ' ' + (150 + h) + ' L' + (x + i * 9) + ' ' + (150 + h) + ' Z', c, 1); return s; }
  var p11 = K.svg(paper() +
    /* gondola */
    P('M30 62 Q30 50 46 50 L320 62 Q330 64 330 72 L330 80 L60 80 L44 80 Q30 80 30 70 Z', K.grad('l', ['#e3e6ea', '#9aa1a8'])) +
    P('M30 238 Q30 250 46 250 L320 238 Q330 236 330 228 L330 220 L60 220 L44 220 Q30 220 30 230 Z', K.grad('l', ['#9aa1a8', '#e3e6ea'])) +
    /* belső mag burkolat */
    P('M92 100 L300 112 L370 136 L370 164 L300 188 L92 200 Z', K.grad('l', ['#cfd4d9', '#8a9098', '#cfd4d9'])) +
    P('M100 108 L296 118 L296 182 L100 192 Z', '#f6efe2', 1.2) +
    /* tengely */
    '<path d="M56 150 H330" stroke="#2b2b2b" stroke-width="6"/><path d="M56 150 H330" stroke="#c9cdd2" stroke-width="3"/>' +
    /* ventilátor */
    P('M50 150 Q50 136 64 134 L70 150 L64 166 Q50 164 50 150 Z', K.ball('#9aa1a8')) +
    P('M66 82 L80 82 L80 218 L66 218 Z', K.grad('l', ['#7fb0e0', '#2a6ab0'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.2) +
    '<path d="M70 84 V216 M75 84 V216" stroke="#cfe6f5" stroke-width="1"/>' +
    /* kompresszor */
    blades(104, 38, 6, '#7fb0e0') + blades(160, 26, 5, '#5a9ad0') +
    /* égőtér */
    P('M208 124 L252 124 L252 176 L208 176 Z', K.grad('l', ['#fff3a0', '#ffb030', '#e0501a']), 1.2) + P('M214 150 Q222 132 228 146 Q236 128 244 150 Q236 170 228 156 Q222 168 214 150 Z', '#fff7c8', 1) +
    /* turbina */
    blades(258, 26, 4, '#c0703a') +
    /* fúvóka kúp */
    P('M300 136 L360 150 L300 164 Z', K.grad('l', ['#7a7a7a', '#3a3a3a'])) +
    /* nyilak */
    arrow(2, 110, 44, 110, '#3d8fd1', 3) + arrow(2, 190, 44, 190, '#3d8fd1', 3) +
    arrow(150, 90, 300, 90, '#3d8fd1', 2.6) + arrow(150, 210, 300, 210, '#3d8fd1', 2.6) +
    arrow(334, 92, 396, 92, '#3d8fd1', 3) + arrow(334, 208, 396, 208, '#3d8fd1', 3) +
    arrow(366, 150, 398, 150, '#e0501a', 4) +
    L(73, 80, 34, 36, 'ventilátor', 'middle') +
    L(125, 120, 128, 36, 'kompresszor', 'middle') +
    L(232, 128, 236, 36, 'égőtér', 'middle') +
    L(268, 172, 262, 262, 'turbina: hajtja\na kompresszort', 'middle') +
    L(200, 150, 158, 262, 'közös tengely', 'middle') +
    L(340, 150, 356, 262, 'forró gáz ki:\ntolóerő', 'middle') +
    L(220, 210, 56, 262, 'megkerülő\nhideg levegő', 'middle'),
    'A sugárhajtómű metszete: ventilátor, kompresszor, égőtér, turbina és fúvóka');

  /* ---------- 12. Sebességek összehasonlítása ---------- */
  var sp = [['gyalogos', 5, '#8fbf6a'], ['kerékpár', 20, '#6aa84f'], ['autó az autópályán', 130, '#3d8fd1'], ['TGV – rekord (2007)', 575, '#c0392b'], ['utasszállító gép', 900, '#7a5ab0'], ['hang a levegőben', 1235, '#e08a1a']];
  var p12 = K.svg(paper() + T(200, 22, 'Milyen gyors? (km/h)', { s: 13, w: 700 }) +
    sp.map(function (x, i) {
      var y = 40 + i * 42, w = Math.max(4, x[1] * 0.205);
      return T(130, y + 17, x[0], { s: 11.5, a: 'end' }) + '<rect x="136" y="' + (y + 4) + '" width="' + w.toFixed(1) + '" height="20" rx="4" fill="' + K.body(x[2]) + '"' + O + '/>' +
        (w > 70 ? T(136 + w - 6, y + 18.5, x[1] + ' km/h', { s: 11, a: 'end', w: 700, c: '#ffffff' }) : T(136 + w + 6, y + 18.5, x[1] + ' km/h', { s: 11, a: 'start', w: 700 }));
    }).join('') + '<path d="M136 34 V292" stroke="#2b2b2b" stroke-width="1.5"/>',
    'Oszlopdiagram: gyalogos, kerékpár, autó, TGV-rekord, repülőgép és a hang sebessége');

  S.addFuzet({
    id: 'vonatok-autok-repulok',
    order: 13,
    title: 'Vonatok, autók és repülők',
    icon: '🚂',
    color: '#8a3324',
    blurb: 'Hogyan húz a gőzmozdony, mitől megy az autó, miért repül a repülő – és mit adtak hozzá a magyar mérnökök?',
    cover: cover,
    links: [
      { href: '#/felfedezo/villanymozdony', label: '🚆 A villanymozdony – modell' },
      { href: '#/felfedezo/benzinmotor', label: '⚙️ A benzinmotor – modell' },
      { href: '#/felfedezo/elektromos-auto', label: '🔋 Az elektromos autó – modell' },
      { href: '#/felfedezo/repulogep', label: '✈️ A repülőgép – modell' },
      { href: '#/felfedezo/hajtomu', label: '🌀 A sugárhajtómű – modell' },
      { href: '#/fuzetek/feltalalasok', label: '💡 Feltalálások – képes füzet' },
      { href: '#/tantargy/autoszereles', label: '🔧 Autószerelés tantárgy' }
    ],
    pages: [
      {
        type: 'idovonal', title: 'A szekértől a szuperexpresszig',
        text: ['Évezredekig a ló és a vitorla volt a leggyorsabb. Aztán kétszáz év alatt megjelent a vonat, az autó és a repülőgép!'],
        items: [
          { y: '1825', t: 'Angliában megindul az első nyilvános gőzvasút (Stockton–Darlington)' },
          { y: '1829', t: 'Stephenson „Rocket” nevű mozdonya megnyeri a rainhilli versenyt' },
          { y: '1846', t: 'Pest és Vác között elindul az első magyar gőzvonat' },
          { y: '1886', t: 'Carl Benz szabadalmaztatja benzinmotoros kocsiját' },
          { y: '1893', t: 'Bánki Donát és Csonka János szabadalma: porlasztó a motorhoz' },
          { y: '1903', t: 'A Wright fivérek motoros repülőgépe felszáll' },
          { y: '1908', t: 'Elkészül a Ford T-modell – főtervezője a makói Galamb József' },
          { y: '1932', t: 'Kandó Kálmán mozdonyai a Budapest–Hegyeshalom vonalon' },
          { y: '1947', t: 'Chuck Yeager repülőgéppel először lépi át a hangsebességet' },
          { y: '1964', t: 'Japánban elindul az első nagysebességű vasút, a Sinkanszen' },
          { y: '2007', t: 'Francia TGV-vonat: 574,8 km/h – sínen futó vonat rekordja' }
        ],
        extra: 'A közlekedés fejlődését mindig az energiaforrás határozta meg: izomerő, szél, gőz (szén), kőolajtermékek, villamos energia. Ma az akkumulátoros és a hidrogénes járművek jelentik a következő lépést.'
      },
      {
        type: 'abra', title: 'Hogyan húz a gőzmozdony?',
        art: p2, caption: 'A tűztérből a forró füst csöveken át melegíti a vizet, a gőz a hengerbe jut, és mozgatja a dugattyút.',
        text: [
          'A mozdonyvezető mellett a **fűtő** lapátolta a szenet a tűztérbe. A kazánban a víz **gőzzé** forrt. A gőz nagy erővel nyomta előre-hátra a **dugattyút**, a **hajtórúd** pedig ezt a mozgást a kerekek **forgásává** alakította. A felhasznált gőz a kéményen át távozott – ezért pöfögött a vonat!'
        ],
        tudtad: 'Stephenson Rocket mozdonya 1829-ben teher nélkül kb. 48 km/h-val is tudott menni – akkoriban ez hihetetlen gyorsaság volt.'
      },
      {
        type: 'kerdes', title: 'Mikor indult az első magyar vonat?',
        text: [
          '**1846. július 15-én** indult az első menetrend szerinti gőzvonat **Pest és Vác** között. A kb. 33 km-es utat nagyjából egy óra alatt tette meg. Az utasok között volt Petőfi Sándor is.',
          'A pesti indóház helyén ma a **Nyugati pályaudvar** áll. Később a vasút az egész országot behálózta.',
          'A vasúthoz kerék is kell: **Ganz Ábrahám** budai öntödéje különleges, nagyon kemény felületű **kéregöntésű vasúti kerekeivel** lett híres. Ebből a műhelyből nőtt ki a világhírű **Ganz gyár**.'
        ],
        art: p3, caption: 'Néhány fontos hely a magyar közlekedés történetéből.',
        tudtad: 'A Ganz gyár 1867 novemberére elkészítette a 100 000. kéregöntésű vasúti kerekét.'
      },
      {
        type: 'abra', title: 'Hogyan kap áramot a villanyvonat?',
        art: p4, caption: 'Az áram a felsővezetékből az áramszedőn át jut a mozdonyba, és a síneken folyik vissza.',
        text: [
          'A villanymozdony nem visz magával üzemanyagot: a **felsővezetékből** kapja az áramot. **Kandó Kálmán**, a Ganz gyár mérnöke azt találta ki, hogy a vonat közvetlenül az országos hálózat **50 hertzes** váltakozó áramával fusson. Az ő **fázisváltós** mozdonyai 1932-től közel 40 évig húzták a vonatokat a Budapest–Hegyeshalom vonalon. A mai villamos vasutak is az ő ötletét fejlesztik tovább.'
        ],
        extra: 'A Kandó-féle V40-es mozdonyokban egy forgó gép, a fázisváltó alakította a felsővezeték 16 kV-os, 50 Hz-es egyfázisú áramát többfázisú, kisebb feszültségű árammá az aszinkron motorok számára. Ma Magyarországon 25 kV, 50 Hz-es rendszer működik, a mozdonyokban félvezetős áramátalakítókkal.'
      },
      {
        type: 'kerdes', title: 'Mitől megy a benzinmotor?',
        text: [
          'A motor **hengerében** a benzin és a levegő keverékét egy **szikra** lobbantja be. A kis „robbanás” lenyomja a **dugattyút**, ez a **főtengelyt** forgatja, a főtengely pedig – a sebességváltón át – a kerekeket.',
          'Ez négy lépésben, **ütemben** ismétlődik: szívás, sűrítés, munka, kipufogás. Egy autómotorban ez percenként több ezerszer történik meg!',
          'A benzin és a levegő keverését a **porlasztó** végezte. Ezt 1893-ban két magyar mérnök, **Bánki Donát és Csonka János** szabadalmaztatta.'
        ],
        art: p5, caption: 'A négy ütem: a dugattyú kétszer megy le és kétszer fel, a főtengely két fordulatot tesz.',
        tudtad: 'A mai autókban a porlasztó helyett már többnyire befecskendező juttatja az üzemanyagot a motorba, de az elv ugyanaz: üzemanyag és levegő keveréke ég el.'
      },
      {
        type: 'abra', title: 'Mi van egy autóban?',
        art: p6, caption: 'Egy hagyományos, elöl motoros, hátsókerék-hajtású autó vázlatos metszete.',
        text: [
          'A **motor** ereje a **sebességváltón** és a **kardántengelyen** át jut a hajtott kerekekhez. A **hűtő** elvezeti a motor hőjét, az **akkumulátor** indítja a motort, a **fékek** lassítják a kerekeket. Az **elektromos autóban** motor helyett villanymotor, üzemanyagtartály helyett nagy akkumulátor van.'
        ]
      },
      {
        type: 'kerdes', title: 'Ki tervezte a Ford T-modellt?',
        text: [
          '**Galamb József** 1881-ben született **Makón**. Gépésznek tanult, majd Amerikába ment, és Henry Ford gyárában lett **főtervező**. Ő tervezte a híres **Ford T-modell** sok részét; az első példány **1908-ban** készült el.',
          'A T-modell egyszerű, strapabíró és olcsó autó volt. Ford 1913-tól **futószalagon** gyártotta: az autó haladt a munkások előtt, és mindenki ugyanazt a mozdulatot végezte. Így gyorsan és olcsón készült el – egyre több család engedhette meg magának.'
        ],
        art: p7, caption: 'A Ford T-modell nyitott, vászontetős változata.',
        tudtad: 'A T-modellből 1927-ig több mint 15 millió darab készült. Galamb József szülővárosában, Makón ma is őrzik az emlékét.'
      },
      {
        type: 'kerdes', title: 'Miért lett híres az Ikarus busz?',
        text: [
          'Az Ikarus története egy **1895-ös** budapesti kovács- és kocsigyártó műhelyben kezdődött. A gyár Budapesten és **Székesfehérváron** működött, és sok-sok országba szállított buszokat.',
          'Az 1980-as években, a csúcson, **évente több mint 13 000** Ikarus busz készült – ezzel a világ egyik legnagyobb buszgyára volt.',
          'A leghíresebb a **csuklós** busz: két kocsirészét egy hajlékony „**harmonika**” köti össze, így a hosszú busz is be tud kanyarodni a sarkokon.'
        ],
        art: p8, caption: 'Csuklós Ikarus busz: két kocsirész, közöttük a harmonika.',
        tudtad: 'Budapesten évtizedekig a kék Ikarus csuklós buszok voltak az utcakép jellegzetes szereplői.'
      },
      {
        type: 'kerdes', title: 'Hogyan repül a repülőgép?',
        text: [
          'A repülőgép **szárnya** különleges alakú: felül domború. Amikor a gép nagy sebességgel halad, a szárny a levegőt **lefelé tereli**, és a szárny felett kisebb, alatta nagyobb lesz a nyomás. Ez együtt **felfelé emeli** a szárnyat: ez a **felhajtóerő**.',
          'A gépre négy erő hat: a **felhajtóerő** felfelé, a **súly** lefelé, a hajtómű **tolóereje** előre, a **légellenállás** hátra. Ha a felhajtóerő legyőzi a súlyt, a gép emelkedik.'
        ],
        art: p9, caption: 'Balra a szárny metszete az áramló levegővel, jobbra a repülőgépre ható négy erő.',
        tudtad: 'A Wright fivérek első repülése 1903-ban 12 másodpercig tartott, és kb. 37 métert tett meg – ez rövidebb, mint egy mai nagy utasszállító szárnyfesztávolsága!'
      },
      {
        type: 'abra', title: 'Egy utasszállító gép részei',
        art: p10, caption: 'A pilóta a kormányfelületek kitérítésével irányítja a gépet.',
        text: [
          'A **csűrőkkel** oldalra dönti, a **magassági kormánnyal** emeli vagy süllyeszti az orrát, az **oldalkormánnyal** jobbra-balra fordítja a gépet. Leszálláskor a **fékszárnyakat** kiengedi, így a gép lassan is repülhet.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan működik a sugárhajtómű?',
        text: [
          'Elöl egy nagy **ventilátor** szívja be a levegőt. A levegő egy részét a **kompresszor** erősen összenyomja, az **égőtérben** üzemanyagot égetnek el benne, és a forró gáz nagy sebességgel áramlik ki hátul. A kiáramló gáz **előre löki** a gépet – mint amikor egy felfújt lufit elengedsz.',
          'A forró gáz útközben megforgatja a **turbinát**, ez pedig – egy tengelyen át – a kompresszort és a ventilátort hajtja.'
        ],
        art: p11, caption: 'A mai utasszállítók hajtóműveiben a levegő nagyobb része az égőtér mellett áramlik el, és így is tolóerőt ad.',
        tudtad: 'Chuck Yeager 1947-ben rakétahajtású géppel lépte át először a hangsebességet.'
      },
      {
        type: 'tudtad', title: 'Gyorsabban, mint gondolnád!',
        art: p12, caption: 'Az oszlopok hossza a sebességet mutatja.',
        items: [
          { t: 'A francia **TGV** 2007-ben **574,8 km/h**-val száguldott: ez a hagyományos, kerekeken guruló vonatok világrekordja.', icon: '🚄' },
          { t: 'A japán **Sinkanszen** 1964 óta szállítja az utasokat Tokió és Oszaka között – ez volt a világ első nagysebességű vasútja.', icon: '🗾' },
          { t: 'A **hang** a levegőben kb. **1235 km/h**-val terjed. Aki ennél gyorsabban repül, az hangrobbanást okoz.', icon: '💥' },
          { t: 'Az Ikarus az 1980-as évek közepén **évente több mint 13 000** buszt gyártott.', icon: '🚌' }
        ]
      }
    ],
    quiz: [
      { q: 'Melyik két település között indult el 1846-ban az első magyar gőzvasút?', options: ['Budapest és Győr', 'Pest és Vác', 'Szeged és Makó', 'Buda és Esztergom'], answer: 1, explain: '1846. július 15-én indult az első gőzvonat Pest és Vác között.' },
      { q: 'Melyik magyar születésű mérnök volt a Ford T-modell főtervezője?', options: ['Galamb József', 'Kandó Kálmán', 'Bánki Donát', 'Jendrassik György'], answer: 0, explain: 'A makói Galamb József Henry Ford gyárában lett főtervező.' },
      { q: 'A négyütemű benzinmotor melyik ütemében lobbantja be a gyújtógyertya szikrája a keveréket, és nyomja le a dugattyút?', options: ['Szívás', 'Sűrítés', 'Munka', 'Kipufogás'], answer: 2, explain: 'A munkaütemben ég el a keverék, és a forró gáz lenyomja a dugattyút.' },
      { q: 'Melyik erő emeli fel a repülőgépet a levegőbe?', options: ['A légellenállás', 'A súly', 'A felhajtóerő', 'A súrlódás'], answer: 2, explain: 'A szárny körül áramló levegő hozza létre a felfelé ható felhajtóerőt.' },
      { q: 'Mit talált fel 1893-ban Bánki Donát és Csonka János?', options: ['A porlasztót', 'A villanymozdonyt', 'A csuklós buszt', 'A sugárhajtóművet'], answer: 0, explain: 'A porlasztó keveri össze a benzint a levegővel a motorban.' }
    ],
    stickers: {
      read: { name: 'Gőzmozdony', svg: '<g><rect x="12" y="34" width="22" height="34" fill="#2f4a3a" stroke="#2b2b2b" stroke-width="2"/><rect x="16" y="40" width="12" height="10" fill="#bfe0f5" stroke="#2b2b2b" stroke-width="1.5"/><rect x="34" y="44" width="44" height="22" rx="3" fill="#1f2a22" stroke="#2b2b2b" stroke-width="2"/><path d="M64 44 L62 28 L74 28 L72 44 Z" fill="#333" stroke="#2b2b2b" stroke-width="2"/><path d="M68 24 Q60 14 72 10" fill="none" stroke="#9aa3ab" stroke-width="5" stroke-linecap="round"/><rect x="8" y="66" width="80" height="6" fill="#a63a2a" stroke="#2b2b2b" stroke-width="1.5"/><circle cx="30" cy="78" r="9" fill="#a63a2a" stroke="#2b2b2b" stroke-width="2"/><circle cx="56" cy="78" r="9" fill="#a63a2a" stroke="#2b2b2b" stroke-width="2"/><circle cx="78" cy="80" r="6" fill="#a63a2a" stroke="#2b2b2b" stroke-width="2"/><path d="M30 78 H56" stroke="#ddd" stroke-width="2.5"/></g>' },
      quiz: { name: 'Repülőgép', svg: '<g><path d="M12 50 C20 42 70 42 84 46 C92 48 94 52 92 54 C88 58 30 58 18 56 Z" fill="#f3f5f7" stroke="#2b2b2b" stroke-width="2"/><path d="M16 48 L8 28 L18 28 L30 46 Z" fill="#2f6db5" stroke="#2b2b2b" stroke-width="2"/><path d="M44 54 L64 54 L40 78 L30 78 Z" fill="#9aa3ab" stroke="#2b2b2b" stroke-width="2"/><path d="M46 46 L58 46 L40 26 L32 26 Z" fill="#c3cbd3" stroke="#2b2b2b" stroke-width="2"/><path d="M28 50 H80" stroke="#35506b" stroke-width="3" stroke-dasharray="3 3"/><path d="M84 47 L90 49" stroke="#35506b" stroke-width="3"/></g>' }
    }
  });
})();
