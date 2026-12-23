/* „Miért? Hogyan?” képes füzet – Sport és a test (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var O = ' stroke="#2b2b2b" stroke-width="1.6"';
  var SKIN = '#f1c7a1', MUS = '#c4473c', BONE = '#f3ead2';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + O + (ex || '') + '/>'; }
  function C(cx, cy, r, f, ex) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '"' + O + (ex || '') + '/>'; }
  function paper() { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', ['#fdf7ea', '#f6ecd4']) + '"/>'; }
  function metal(dir) { return K.grad('l', ['#e3e6ea', '#ffffff', '#aab1b9', '#7d858e'], dir || { x1: 0, y1: 0, x2: 0, y2: 1 }); }
  function arrow(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 9 + (w || 3), s = 0.45;
    var p1 = [x2 - h * Math.cos(a - s), y2 - h * Math.sin(a - s)], p2 = [x2 - h * Math.cos(a + s), y2 - h * Math.sin(a + s)];
    return '<path d="M' + x1 + ' ' + y1 + ' L' + (x2 - h * 0.6 * Math.cos(a)).toFixed(1) + ' ' + (y2 - h * 0.6 * Math.sin(a)).toFixed(1) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round"/>' +
      '<path d="M' + x2 + ' ' + y2 + ' L' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' L' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + ' Z" fill="' + (c || INK) + '" stroke="' + INK + '" stroke-width="1"/>';
  }
  /* végtag: lekerekített „kapszula” két pont között */
  function seg(a, b, w, c, ex) { var d = 'M' + a[0] + ' ' + a[1] + ' L' + b[0] + ' ' + b[1]; return '<path d="' + d + '" stroke="#2b2b2b" stroke-width="' + (w + 3) + '" stroke-linecap="round"/><path d="' + d + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"' + (ex || '') + '/>'; }
  /* izomhas egy szakasz mentén: t = hol (0–1), off = eltolás merőlegesen, len/th = hossz/vastagság */
  function bulge(a, b, t, off, len, th, c) {
    var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy), nx = -dy / l, ny = dx / l, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    var cx = a[0] + dx * t + nx * off, cy = a[1] + dy * t + ny * off;
    return '<ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" rx="' + (len / 2) + '" ry="' + (th / 2) + '" transform="rotate(' + ang.toFixed(1) + ' ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ')" fill="' + K.grad('l', [mix(c, 0.3), c, mix(c, -0.25)]) + '" stroke="#2b2b2b" stroke-width="1.1"/>' +
      '<path d="M' + (cx - dx / l * len * 0.35).toFixed(1) + ' ' + (cy - dy / l * len * 0.35).toFixed(1) + ' L' + (cx + dx / l * len * 0.35).toFixed(1) + ' ' + (cy + dy / l * len * 0.35).toFixed(1) + '" stroke="' + mix(c, 0.45) + '" stroke-width="1" opacity=".8"/>';
  }
  function pt(o, p) { return [+(o.x + p[0] * o.s).toFixed(1), +(o.y + p[1] * o.s).toFixed(1)]; }

  /* ---------- futó alak (oldalnézet, jobbra fut) ---------- */
  var RUN = { H: [0, 0], S: [10, -60], Hd: [20, -80], K1: [32, 18], A1: [22, 54], T1: [36, 57], K2: [-8, 38], A2: [-30, 62], T2: [-20, 73], E1: [28, -38], W1: [42, -54], E2: [-10, -36], W2: [-22, -20] };
  /* elvékonyodó, középen kissé domború végtag (comb, lábszár, kar) */
  function taper(a, b, w1, w2, bf, fill) {
    var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l, ny = dx / l, r1 = w1 / 2, r2 = w2 / 2, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, rm = ((r1 + r2) / 2 + bf) * 1.15;
    function f(x) { return x.toFixed(1); }
    var d = 'M' + f(a[0] + nx * r1) + ' ' + f(a[1] + ny * r1) + ' Q' + f(mx + nx * rm) + ' ' + f(my + ny * rm) + ' ' + f(b[0] + nx * r2) + ' ' + f(b[1] + ny * r2) +
      ' A' + f(r2) + ' ' + f(r2) + ' 0 0 0 ' + f(b[0] - nx * r2) + ' ' + f(b[1] - ny * r2) + ' Q' + f(mx - nx * rm) + ' ' + f(my - ny * rm) + ' ' + f(a[0] - nx * r1) + ' ' + f(a[1] - ny * r1) +
      ' A' + f(r1) + ' ' + f(r1) + ' 0 0 0 ' + f(a[0] + nx * r1) + ' ' + f(a[1] + ny * r1) + ' Z';
    return P(d, fill, 1.4);
  }
  function runner(o, mode, J) {
    J = J || RUN;
    var q = {}, k; for (k in J) q[k] = pt(o, J[k]);
    var s = o.s, ms = mode === 'muscle', h = '';
    var shirt = ms ? MUS : (o.shirt || '#e04a3a'), shorts = ms ? MUS : (o.shorts || '#2f4a8a'), skin = ms ? MUS : (o.skin || SKIN), shoe = o.shoe || '#3d8fd1';
    var limb = ms ? K.grad('l', [mix(MUS, 0.22), MUS, mix(MUS, -0.22)], { x1: 0, y1: 0, x2: 1, y2: 1 }) : K.body(skin), limbB = ms ? K.grad('l', [MUS, mix(MUS, -0.3)]) : K.body(mix(skin, -0.08));
    function part(p) { return pt(o, p); }
    function midp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    /* hátsó kar, hátsó láb */
    h += taper(q.S, q.E2, 10 * s, 8 * s, 0.6 * s, limbB) + taper(q.E2, q.W2, 8 * s, 6 * s, 0.6 * s, limbB) + C(q.W2[0], q.W2[1], 4.5 * s, ms ? '#e8b8a0' : skin, ' stroke-width="1.2"');
    h += taper(q.H, q.K2, 17 * s, 10.5 * s, 1.5 * s, limbB) + taper(q.K2, q.A2, 11 * s, 6 * s, 1.6 * s, limbB) + seg(q.A2, q.T2, 6 * s, ms ? '#e8d8c0' : shoe);
    if (!ms) h += taper(q.H, part(midp(J.H, J.K2, 0.45)), 19 * s, 15 * s, 0.5 * s, K.body(shorts));
    /* törzs, nyak, fej */
    var tp = [[2, -66], [-6, -60], [-10, -42], [-8, -26], [-7, -14], [-12, -4], [-7, 6], [0, 12], [12, 10], [15, 2], [18, -10], [22, -22], [20, -34], [24, -46], [26, -58], [16, -66]].map(function (p) { return part([p[0] + (J.S[0] - 10) * (1 + p[1] / 66) * -1 * 0 + (J.S[0] - 10) * (-p[1] / 60), p[1] + (J.S[1] + 60) * (-p[1] / 60)]); });
    h += seg(part([J.S[0] + 2, J.S[1] - 4]), q.Hd, 7 * s, ms ? '#d9584c' : skin);
    h += P('M' + tp[0].join(' ') + ' C' + tp[1].join(' ') + ' ' + tp[2].join(' ') + ' ' + tp[3].join(' ') + ' C' + tp[4].join(' ') + ' ' + tp[5].join(' ') + ' ' + tp[6].join(' ') + ' C' + tp[7].join(' ') + ' ' + tp[8].join(' ') + ' ' + tp[9].join(' ') +
      ' C' + tp[10].join(' ') + ' ' + tp[11].join(' ') + ' ' + tp[12].join(' ') + ' C' + tp[13].join(' ') + ' ' + tp[14].join(' ') + ' ' + tp[15].join(' ') + ' Z', ms ? K.grad('l', [mix(MUS, 0.2), MUS, mix(MUS, -0.25)], { x1: 0, y1: 0, x2: 1, y2: 0 }) : K.body(shirt), 1.5);
    h += C(q.Hd[0], q.Hd[1], 11 * s, ms ? '#ecd8c4' : K.ball(SKIN, { k: 0.25 }));
    if (!ms) h += P('M' + (q.Hd[0] - 11 * s).toFixed(1) + ' ' + (q.Hd[1] - 1 * s).toFixed(1) + ' A' + (11 * s).toFixed(1) + ' ' + (11 * s).toFixed(1) + ' 0 0 1 ' + (q.Hd[0] + 9 * s).toFixed(1) + ' ' + (q.Hd[1] - 7 * s).toFixed(1) + ' Q' + q.Hd[0] + ' ' + (q.Hd[1] - 6 * s).toFixed(1) + ' ' + (q.Hd[0] - 11 * s).toFixed(1) + ' ' + (q.Hd[1] - 1 * s).toFixed(1) + ' Z', o.hair || '#5a3b22', 1.2);
    else h += '<path d="M' + (q.Hd[0] - 8 * s).toFixed(1) + ' ' + (q.Hd[1] + 2 * s).toFixed(1) + ' Q' + (q.Hd[0]).toFixed(1) + ' ' + (q.Hd[1] + 12 * s).toFixed(1) + ' ' + (q.Hd[0] + 9 * s).toFixed(1) + ' ' + (q.Hd[1] + 3 * s).toFixed(1) + '" fill="none" stroke="#c9b098" stroke-width="1.2"/>';
    h += '<circle cx="' + (q.Hd[0] + 6 * s).toFixed(1) + '" cy="' + (q.Hd[1] - 1 * s).toFixed(1) + '" r="' + (1.3 * s).toFixed(1) + '" fill="#2b2b2b"/>';
    /* első láb, első kar */
    h += taper(q.H, q.K1, 17 * s, 10.5 * s, 1.5 * s, limb) + taper(q.K1, q.A1, 11 * s, 6 * s, 1.6 * s, limb) + seg(q.A1, q.T1, 6 * s, ms ? '#e8d8c0' : shoe);
    if (!ms) h += taper(q.H, part(midp(J.H, J.K1, 0.45)), 19 * s, 15 * s, 0.5 * s, K.body(shorts));
    h += taper(q.S, q.E1, 10.5 * s, 8 * s, 0.8 * s, ms ? limb : K.body(o.sleeve || skin)) + taper(q.E1, q.W1, 8 * s, 6 * s, 0.6 * s, limb) + C(q.W1[0], q.W1[1], 4.5 * s, ms ? '#e8b8a0' : skin, ' stroke-width="1.2"');
    if (!ms && o.num) h += '<rect x="' + (q.S[0] - 4 * s).toFixed(1) + '" y="' + (q.S[1] + 22 * s).toFixed(1) + '" width="' + (14 * s).toFixed(1) + '" height="' + (11 * s).toFixed(1) + '" fill="#fff" stroke="#2b2b2b" stroke-width="1"/>' + T(+(q.S[0] + 3 * s).toFixed(1), +(q.S[1] + 31 * s).toFixed(1), o.num, { s: 8 * s, w: 700, h: false });
    return h;
  }

  /* ---------- érem ---------- */
  function medal(x, y, r, c, ribbon) {
    c = c || '#e8b830';
    return (ribbon === false ? '' : P('M' + (x - r * 0.7) + ' ' + (y - r * 2.4) + ' L' + (x - r * 0.1) + ' ' + (y - r * 0.8) + ' L' + (x + r * 0.5) + ' ' + (y - r * 0.9) + ' L' + (x - r * 0.1) + ' ' + (y - r * 2.4) + ' Z', '#c0392b', 1) + P('M' + (x + r * 0.7) + ' ' + (y - r * 2.4) + ' L' + (x + r * 0.1) + ' ' + (y - r * 0.8) + ' L' + (x - r * 0.4) + ' ' + (y - r * 0.9) + ' L' + (x + r * 0.1) + ' ' + (y - r * 2.4) + ' Z', '#2a7a3a', 1)) +
      C(x, y, r, K.grad('r', [mix(c, 0.55), c, mix(c, -0.35)], { cx: 0.38, cy: 0.34, r: 0.8 })) + '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.68) + '" fill="none" stroke="' + mix(c, -0.35) + '" stroke-width="1"/>';
  }
  function rings(x, y, r) {
    var cs = ['#0081c8', '#1d1d1d', '#ee334e', '#fcb131', '#00a651'], pos = [[0, 0], [2.2, 0], [4.4, 0], [1.1, 1], [3.3, 1]], h = '';
    pos.forEach(function (p, i) { h += '<circle cx="' + (x + p[0] * r) + '" cy="' + (y + p[1] * r) + '" r="' + r + '" fill="none" stroke="#fff" stroke-width="' + (r * 0.34) + '"/><circle cx="' + (x + p[0] * r) + '" cy="' + (y + p[1] * r) + '" r="' + r + '" fill="none" stroke="' + cs[i] + '" stroke-width="' + (r * 0.2) + '"/>'; });
    return h;
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(K.sky('#bfe2f6', '#f2f9fd') +
    '<path d="M0 236 C120 228 280 240 400 230 V300 H0 Z" fill="' + K.grad('l', ['#d8643a', '#b84a2a']) + '" stroke="#2b2b2b" stroke-width="1.3"/>' +
    '<path d="M0 256 C120 248 280 260 400 250 M0 280 C120 272 280 284 400 274" fill="none" stroke="#fff" stroke-width="2.4"/>' +
    rings(150, 40, 18) +
    K.shadow(170, 246, 44, 5, 0.18) + runner({ x: 170, y: 160, s: 1.12, num: '7' }, 'kit') +
    medal(330, 140, 30) + T(330, 146, '1', { s: 22, w: 700, c: '#7a5a10' }) +
    P('M52 150 C40 132 18 136 20 156 C22 172 42 182 52 194 C62 182 82 172 84 156 C86 136 64 132 52 150 Z', K.ball('#e04a4a'), 1.6) +
    '<path d="M10 210 H34 L40 198 L48 222 L56 190 L62 210 H96" fill="none" stroke="#c0392b" stroke-width="2.4" stroke-linejoin="round"/>',
    'Borító: futó a rekortánon, olimpiai karikák, aranyérem és dobogó szív');

  /* ---------- 1. Kar: kétfejű és háromfejű karizom ---------- */
  function boneSeg(a, b, w) {
    return seg(a, b, w, BONE) + '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + (w * 0.85) + '" fill="' + BONE + '" stroke="#2b2b2b" stroke-width="1.4"/><circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + (w * 0.8) + '" fill="' + BONE + '" stroke="#2b2b2b" stroke-width="1.4"/>';
  }
  var p1 = K.svg(paper() + '<g transform="translate(36 0)">' +
    /* bőr körvonal */
    P('M70 40 C92 30 132 36 140 64 C150 96 170 140 186 160 C214 150 250 120 280 96 L306 104 C312 126 300 150 280 154 C250 176 214 214 182 230 C150 244 116 232 108 200 C96 150 70 110 60 72 C56 56 60 46 70 40 Z', K.grad('l', [mix(SKIN, 0.25), SKIN]), 1.2, ' opacity=".55"') +
    /* csontok */
    boneSeg([100, 62], [150, 196], 9) + boneSeg([156, 198], [282, 120], 6) + boneSeg([150, 206], [276, 132], 5) +
    /* háromfejű (hátul) */
    P('M84 74 C70 110 92 170 132 204 L142 198 C118 166 104 112 100 76 Z', K.grad('l', [mix('#a8443c', 0.25), '#a8443c', mix('#a8443c', -0.2)]), 1.3) +
    /* kétfejű (elöl, összehúzva) */
    P('M112 66 C140 70 182 112 186 150 C188 170 178 184 166 188 L160 180 C168 160 152 120 118 86 Z', K.grad('l', [mix(MUS, 0.3), MUS, mix(MUS, -0.25)], { x1: 0, y1: 0, x2: 1, y2: 1 }), 1.4) +
    '<path d="M126 84 C150 104 170 132 176 160 M120 92 C140 110 158 136 166 166" fill="none" stroke="#e8897e" stroke-width="1.1"/>' +
    '<path d="M166 188 L174 196" stroke="#f2efe6" stroke-width="5"/><path d="M166 188 L174 196" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="2 2"/>' +
    /* kéz és súlyzó */
    P('M280 104 C290 96 306 100 308 112 C310 126 300 136 288 134 C278 132 274 116 280 104 Z', SKIN, 1.4) +
    R(258, 112, 76, 8, metal(), ' rx="2"') + R(244, 96, 16, 40, K.grad('l', ['#5a5a5a', '#2a2a2a'], { x1: 0, y1: 0, x2: 1, y2: 0 }), ' rx="3"') + R(332, 96, 16, 40, K.grad('l', ['#5a5a5a', '#2a2a2a'], { x1: 0, y1: 0, x2: 1, y2: 0 }), ' rx="3"') +
    P('M286 108 C294 104 300 108 298 114 L286 118 Z', SKIN, 1.2) +
    arrow(204, 90, 176, 112, '#c0392b', 2.4) + '</g>' +
    L(161, 129, 84, 176, 'felkarcsont', 'end') +
    L(186, 110, 232, 52, 'kétfejű karizom:\nösszehúzódik', 'middle') +
    L(132, 120, 84, 110, 'háromfejű\nkarizom:\nelernyed', 'end') +
    L(206, 192, 216, 262, 'ín: az izmot\na csonthoz köti', 'middle') +
    L(186, 202, 126, 258, 'könyök-\nízület', 'middle') +
    L(266, 158, 316, 210, 'alkarcsontok:\norsó- és singcsont', 'middle') +
    L(376, 116, 376, 70, 'súlyzó', 'middle'),
    'A behajlított kar: a kétfejű karizom összehúzódik, a háromfejű elernyed');

  /* ---------- 2. Izmok futás közben ---------- */
  var o2 = { x: 186, y: 150, s: 1.55 };
  function Q(p) { return pt(o2, p); }
  var p2 = K.svg(paper() + K.shadow(170, 270, 60, 6, 0.15) + '<path d="M60 270 H330" stroke="#8a7a5a" stroke-width="2"/>' +
    runner(o2, 'muscle') +
    bulge(Q(RUN.S), Q(RUN.E1), 0.18, -1, 22, 18, '#d4574c') +
    bulge(Q(RUN.S), Q(RUN.H), 0.28, -11, 30, 16, '#d4574c') +
    bulge(Q(RUN.S), Q(RUN.H), 0.7, -10, 36, 14, '#d86a5c') +
    '<path d="M' + Q([19, -30]).join(' ') + ' L' + Q([16, -6]).join(' ') + ' M' + Q([22, -20]).join(' ') + ' L' + Q([13, -20]).join(' ') + ' M' + Q([21, -12]).join(' ') + ' L' + Q([13, -12]).join(' ') + '" stroke="#f2c4b8" stroke-width="1.2"/>' +
    bulge(Q(RUN.H), Q(RUN.K2), 0.1, 9, 30, 22, '#b8403a') +
    bulge(Q(RUN.H), Q(RUN.K1), 0.5, -7, 48, 18, '#e0675a') +
    bulge(Q(RUN.H), Q(RUN.K2), 0.55, 7, 46, 14, '#a83a34') +
    bulge(Q(RUN.K1), Q(RUN.A1), 0.33, 6, 30, 12, '#d4574c') +
    bulge(Q(RUN.K2), Q(RUN.A2), 0.3, 6, 30, 12, '#d4574c') +
    '<path d="M' + Q([22, 38]).join(' ') + ' L' + Q([18, 53]).join(' ') + '" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/><path d="M' + Q([22, 38]).join(' ') + ' L' + Q([18, 53]).join(' ') + '" stroke="#f6efe0" stroke-width="3" stroke-linecap="round"/>' +
    L(Q([12, -57])[0], Q([12, -57])[1], 150, 22, 'deltaizom', 'end') +
    L(Q([22, -42])[0], Q([22, -42])[1], 290, 30, 'mellizom', 'start') +
    L(Q([19, -18])[0], Q([19, -18])[1], 300, 82, 'hasizmok', 'start') +
    L(Q([-6, 4])[0], Q([-6, 4])[1], 80, 100, 'nagy farizom', 'end') +
    L(Q([18, 6])[0], Q([18, 6])[1], 300, 130, 'négyfejű\ncombizom', 'start') +
    L(Q([-4, 24])[0], Q([-4, 24])[1], 80, 150, 'comb-\nhajlítók', 'end') +
    L(Q([-20, 46])[0], Q([-20, 46])[1], 80, 212, 'vádli: elrúgja\na talajt', 'end') +
    L(Q([20, 46])[0], Q([20, 46])[1], 300, 236, 'Achilles-ín', 'start') +
    L(Q([33, -46])[0], Q([33, -46])[1], 300, 180, 'kétfejű karizom', 'start'),
    'A futó izmai: deltaizom, mellizom, hasizmok, farizom, négyfejű combizom, combhajlítók, vádli és Achilles-ín');

  /* ---------- 3. Térdízület ---------- */
  var p3 = K.svg(paper() +
    /* ízületi tok */
    P('M110 110 C100 150 104 190 118 214 L250 214 C262 190 264 150 252 110 Z', '#fbe6d8', 1.3, ' stroke-dasharray="5 3"') +
    /* combcsont */
    P('M140 10 L220 10 L222 96 C246 104 252 132 238 150 C226 160 206 152 200 140 L190 140 C182 154 160 160 146 150 C130 134 136 104 140 96 Z', K.grad('l', ['#fffaf0', BONE, '#d9cca8'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6) +
    '<rect x="140" y="10" width="82" height="90" fill="' + K.pat('dots', '#b8a478', { op: 0.3 }) + '"/>' +
    /* sípcsont, szárkapocs */
    P('M134 176 C140 168 168 164 186 168 C206 164 230 168 238 176 C240 190 232 202 222 206 L218 296 L150 296 L148 206 C138 200 132 190 134 176 Z', K.grad('l', ['#fffaf0', BONE, '#d9cca8'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.6) +
    P('M236 206 C246 206 252 214 250 224 L246 296 L232 296 L234 224 Z', K.grad('l', ['#fffaf0', '#d9cca8'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.4) +
    /* porcok */
    '<path d="M146 150 C160 160 182 154 190 142 M200 142 C206 154 226 160 238 150" fill="none" stroke="#6ab0e0" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M136 176 C150 170 172 168 186 170 C204 168 226 170 236 176" fill="none" stroke="#6ab0e0" stroke-width="5" stroke-linecap="round"/>' +
    /* meniszkusz */
    P('M140 168 L162 162 L170 168 L144 174 Z M232 168 L210 162 L202 168 L228 174 Z', '#f2d860', 1.1) +
    /* keresztszalagok */
    '<path d="M180 146 L204 172 M206 146 L180 172" stroke="#2b2b2b" stroke-width="6" stroke-linecap="round"/><path d="M180 146 L204 172 M206 146 L180 172" stroke="#e8e0c8" stroke-width="3.6" stroke-linecap="round"/>' +
    /* térdkalács + ín (elöl = jobbra) */
    '<path d="M222 20 C250 50 262 90 262 112" fill="none" stroke="#2b2b2b" stroke-width="10" stroke-linecap="round"/><path d="M222 20 C250 50 262 90 262 112" fill="none" stroke="#f2efe6" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M262 150 C262 174 246 196 230 206" fill="none" stroke="#2b2b2b" stroke-width="10" stroke-linecap="round"/><path d="M262 150 C262 174 246 196 230 206" fill="none" stroke="#f2efe6" stroke-width="7" stroke-linecap="round"/>' +
    P('M254 108 C270 106 278 124 276 140 C274 154 262 160 254 152 C246 140 246 118 254 108 Z', K.grad('l', ['#fffaf0', BONE, '#d9cca8'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.5) +
    /* combizom vázlat */
    P('M226 12 C246 14 262 40 264 70 C250 50 236 34 222 26 Z', MUS, 1.1, ' opacity=".85"') +
    L(180, 50, 90, 40, 'combcsont', 'end') +
    L(186, 250, 90, 250, 'sípcsont', 'end') +
    L(242, 260, 396, 268, 'szárkapocscsont', 'end') +
    L(266, 130, 310, 120, 'térdkalács', 'start') +
    L(160, 156, 92, 120, 'porc: sima,\ncsúszós', 'end') +
    L(150, 170, 90, 190, 'meniszkusz:\nporckorong', 'end') +
    L(194, 160, 300, 170, 'keresztszalagok', 'start') +
    L(254, 186, 310, 216, 'térdszalag', 'start') +
    L(250, 70, 304, 60, 'combizom ina', 'start') +
    L(116, 200, 90, 226, 'ízületi tok', 'end'),
    'A térdízület metszete oldalról: combcsont, sípcsont, térdkalács, porc, meniszkusz és szalagok');

  /* ---------- 4. Pulzus edzés közben ---------- */
  function gx(m) { return 50 + m * 8.2; } function gy(b) { return 266 - (b - 40) * 1.55; }
  var hr = [[0, 72], [4, 72], [5, 90], [9, 112], [11, 150], [13, 162], [27, 165], [29, 140], [32, 112], [36, 92], [40, 80]];
  var hrd = hr.map(function (p, i) { return (i ? 'L' : 'M') + gx(p[0]).toFixed(1) + ' ' + gy(p[1]).toFixed(1); }).join(' ');
  var p4 = K.svg(paper() +
    [[4, 11, '#e8f4fc'], [11, 27, '#fde2dc'], [27, 40, '#eef6e4']].map(function (z) { return '<rect x="' + gx(z[0]) + '" y="' + gy(190) + '" width="' + (gx(z[1]) - gx(z[0])) + '" height="' + (gy(40) - gy(190)) + '" fill="' + z[2] + '"/>'; }).join('') +
    [60, 80, 100, 120, 140, 160, 180].map(function (b) { return '<path d="M50 ' + gy(b) + ' H386" stroke="#d9ccae" stroke-width="1"/>' + T(44, gy(b) + 4, String(b), { s: 10, a: 'end' }); }).join('') +
    [0, 10, 20, 30, 40].map(function (m) { return '<path d="M' + gx(m) + ' 266 v5" stroke="#2b2b2b"/>' + T(gx(m), 284, m + ' perc', { s: 10 }); }).join('') +
    '<path d="M50 30 V266 H390" fill="none" stroke="#2b2b2b" stroke-width="1.6"/>' + T(14, 22, 'pulzus (ütés/perc)', { s: 11, a: 'start', w: 700 }) +
    '<path d="' + hrd + '" fill="none" stroke="#2b2b2b" stroke-width="5.4" stroke-linejoin="round"/><path d="' + hrd + '" fill="none" stroke="#e0403a" stroke-width="3.4" stroke-linejoin="round"/>' +
    T((gx(4) + gx(11)) / 2, 44, 'bemelegítés', { s: 10.5, w: 700, c: '#1f5f9e' }) + T((gx(11) + gx(27)) / 2, 44, 'futás', { s: 10.5, w: 700, c: '#a0281a' }) + T((gx(27) + gx(40)) / 2, 44, 'levezetés', { s: 10.5, w: 700, c: '#2a7a3a' }) +
    P('M346 76 C338 64 322 66 322 80 C322 92 336 100 346 110 C356 100 370 92 370 80 C370 66 354 64 346 76 Z', K.ball('#e04a4a'), 1.4) +
    L(gx(2), gy(72), 70, 210, 'nyugalomban:\nkb. 70', 'start') +
    L(gx(10), gy(140), 70, 120, 'egyre gyorsul', 'start') +
    L(gx(20), gy(164), 180, 90, 'futás közben: 150–170', 'start') +
    L(gx(33), gy(108), 300, 200, 'lassan visszaáll', 'start') +
    L(346, 92, 310, 126, 'a szív\njobban dolgozik', 'end'),
    'Grafikon: a pulzus pihenéskor, bemelegítéskor, futás közben és levezetéskor');

  /* ---------- 5. Kis és nagy vérkör ---------- */
  var RED = '#d63a2a', BLUE = '#3a6ac0';
  function vessel(d, c) { return '<path d="' + d + '" fill="none" stroke="#2b2b2b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function lung(cx, cy, flip) {
    var f = flip ? -1 : 1;
    return P('M' + cx + ' ' + (cy - 36) + ' C' + (cx + f * 38) + ' ' + (cy - 40) + ' ' + (cx + f * 46) + ' ' + (cy + 10) + ' ' + (cx + f * 40) + ' ' + (cy + 34) + ' C' + (cx + f * 26) + ' ' + (cy + 40) + ' ' + (cx + f * 4) + ' ' + (cy + 36) + ' ' + cx + ' ' + (cy + 26) + ' Z', K.grad('r', ['#fbd4d0', '#f2a8a0', '#d8807a'], { cx: 0.4, cy: 0.35, r: 0.8 }), 1.5) +
      '<path d="M' + cx + ' ' + (cy - 10) + ' l' + (f * 16) + ' 8 M' + cx + ' ' + (cy + 4) + ' l' + (f * 20) + ' 10 M' + cx + ' ' + (cy - 10) + ' l' + (f * 12) + ' -10" stroke="#b8605a" stroke-width="1.4"/>' +
      [[18, -16], [28, 0], [26, 18], [14, 24], [34, -10]].map(function (p) { return '<circle cx="' + (cx + f * p[0]) + '" cy="' + (cy + p[1]) + '" r="3" fill="none" stroke="#b8605a" stroke-width="1"/>'; }).join('');
  }
  var p5 = K.svg(paper() +
    vessel('M176 136 C150 126 130 90 132 64', BLUE) + vessel('M268 64 C270 90 250 126 224 136', RED) +
    vessel('M232 176 C300 180 330 210 320 244', RED) + vessel('M80 244 C70 210 100 180 168 172', BLUE) +
    lung(132, 60, true) + lung(268, 60, false) +
    '<path d="M168 30 H232" stroke="#2b2b2b" stroke-width="9" stroke-linecap="round"/><path d="M200 8 V30" stroke="#2b2b2b" stroke-width="9"/><path d="M200 8 V30 M168 30 H232" stroke="#f2c4b8" stroke-width="6" stroke-linecap="round"/>' +
    /* szív */
    P('M200 132 C190 116 160 118 160 144 C160 168 186 186 200 200 C214 186 240 168 240 144 C240 118 210 116 200 132 Z', '#fff', 1.6) +
    P('M200 132 C190 116 160 118 160 144 C160 168 186 186 200 200 Z', K.grad('l', ['#7a9ae0', BLUE]), 1.4) +
    P('M200 132 C210 116 240 118 240 144 C240 168 214 186 200 200 Z', K.grad('l', ['#f08070', RED]), 1.4) +
    '<path d="M162 150 H238" stroke="#2b2b2b" stroke-width="1.2" stroke-dasharray="3 2"/>' +
    /* izom */
    P('M60 250 C120 236 280 236 340 250 C350 270 330 286 300 288 L100 288 C70 286 50 270 60 250 Z', K.grad('l', [mix(MUS, 0.3), MUS, mix(MUS, -0.25)]), 1.5) +
    [252, 262, 272].map(function (y) { return '<path d="M80 ' + y + ' C150 ' + (y - 8) + ' 250 ' + (y - 8) + ' 320 ' + y + '" fill="none" stroke="#e8897e" stroke-width="1.2"/>'; }).join('') +
    arrow(146, 110, 138, 92, BLUE, 2) + arrow(262, 92, 256, 110, RED, 2) + arrow(292, 186, 312, 204, RED, 2) + arrow(92, 204, 116, 186, BLUE, 2) +
    L(110, 40, 20, 16, 'tüdő: itt kap oxigént a vér', 'start') +
    L(178, 150, 140, 118, 'szív jobb fele', 'end') +
    L(222, 150, 262, 118, 'szív bal fele', 'start') +
    L(316, 220, 380, 196, 'artéria', 'end') +
    L(78, 226, 22, 196, 'véna', 'start') +
    L(200, 270, 200, 222, 'dolgozó izom: elhasználja az oxigént', 'middle') +
    L(232, 30, 330, 22, 'légcső', 'start'),
    'A kis és a nagy vérkör: tüdő, szív két fele, artériák, vénák és a dolgozó izom');

  /* ---------- 6. Belégzés és kilégzés ---------- */
  function chest(ox, inh) {
    var dy = inh ? 14 : 0, k = inh ? 1.08 : 1;
    var h = P('M' + (ox + 20) + ' 60 C' + (ox + 8) + ' 120 ' + (ox + 8) + ' 190 ' + (ox + 24) + ' 236 L' + (ox + 156) + ' 236 C' + (ox + 172) + ' 190 ' + (ox + 172) + ' 120 ' + (ox + 160) + ' 60 Z', '#fbeee2', 1.4);
    for (var i = 0; i < 6; i++) { var y = 86 + i * 22 - (inh ? 6 - i : 0); h += '<path d="M' + (ox + 22 - (inh ? 4 : 0)) + ' ' + y + ' Q' + (ox + 90) + ' ' + (y + 18) + ' ' + (ox + 158 + (inh ? 4 : 0)) + ' ' + y + '" fill="none" stroke="#c9b88e" stroke-width="3"/>'; }
    h += '<path d="M' + (ox + 90) + ' 24 V70 M' + (ox + 90) + ' 70 L' + (ox + 66) + ' 92 M' + (ox + 90) + ' 70 L' + (ox + 114) + ' 92" fill="none" stroke="#2b2b2b" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M' + (ox + 90) + ' 24 V70 M' + (ox + 90) + ' 70 L' + (ox + 66) + ' 92 M' + (ox + 90) + ' 70 L' + (ox + 114) + ' 92" fill="none" stroke="#f2c4b8" stroke-width="6" stroke-linecap="round"/>';
    h += '<g transform="translate(' + (ox + 90) + ' 0) scale(' + k + ' 1) translate(' + (-(ox + 90)) + ' 0)">' +
      P('M' + (ox + 82) + ' 80 C' + (ox + 50) + ' 76 ' + (ox + 30) + ' 120 ' + (ox + 30) + ' ' + (180 + dy) + ' C' + (ox + 46) + ' ' + (190 + dy) + ' ' + (ox + 70) + ' ' + (186 + dy) + ' ' + (ox + 84) + ' ' + (176 + dy) + ' Z', K.grad('r', ['#fbd4d0', '#f2a8a0', '#d8807a'], { cx: 0.4, cy: 0.35, r: 0.8 }), 1.4) +
      P('M' + (ox + 98) + ' 80 C' + (ox + 130) + ' 76 ' + (ox + 150) + ' 120 ' + (ox + 150) + ' ' + (180 + dy) + ' C' + (ox + 134) + ' ' + (190 + dy) + ' ' + (ox + 110) + ' ' + (186 + dy) + ' ' + (ox + 96) + ' ' + (176 + dy) + ' Z', K.grad('r', ['#fbd4d0', '#f2a8a0', '#d8807a'], { cx: 0.4, cy: 0.35, r: 0.8 }), 1.4) + '</g>';
    h += inh ? P('M' + (ox + 14) + ' 214 C' + (ox + 60) + ' 196 ' + (ox + 120) + ' 196 ' + (ox + 166) + ' 214 L' + (ox + 166) + ' 222 C' + (ox + 120) + ' 204 ' + (ox + 60) + ' 204 ' + (ox + 14) + ' 222 Z', MUS, 1.3)
      : P('M' + (ox + 14) + ' 214 C' + (ox + 40) + ' 160 ' + (ox + 140) + ' 160 ' + (ox + 166) + ' 214 L' + (ox + 166) + ' 222 C' + (ox + 140) + ' 168 ' + (ox + 40) + ' 168 ' + (ox + 14) + ' 222 Z', MUS, 1.3);
    h += inh ? arrow(ox + 90, 2, ox + 90, 30, '#3d8fd1', 2.6) + arrow(ox + 90, 186, ox + 90, 206, '#c0392b', 2.4) : arrow(ox + 90, 30, ox + 90, 4, '#7a7a7a', 2.6) + arrow(ox + 90, 196, ox + 90, 172, '#c0392b', 2.4);
    return h;
  }
  var p6 = K.svg(paper() + chest(10, true) + chest(210, false) +
    T(100, 292, 'BELÉGZÉS', { s: 13, w: 700, c: '#1f5f9e' }) + T(300, 292, 'KILÉGZÉS', { s: 13, w: 700, c: '#5a5a5a' }) +
    L(100, 40, 150, 22, 'légcső', 'start') +
    L(122, 90, 170, 60, 'hörgők', 'start') +
    L(56, 130, 50, 40, 'tüdő: kitágul', 'middle') +
    L(386, 108, 394, 62, 'bordák', 'end') +
    L(140, 212, 100, 244, 'rekeszizom: összehúzódik,\nlesüllyed', 'middle') +
    L(330, 190, 300, 244, 'rekeszizom: elernyed,\nfelboltosul', 'middle') +
    L(260, 140, 236, 40, 'tüdő: összébb húzódik', 'start'),
    'Belégzéskor a rekeszizom lesüllyed és a tüdő kitágul, kilégzéskor a rekeszizom felboltosul');

  /* ---------- 7. Izom felépítése ---------- */
  var p7 = K.svg(paper() +
    /* izom */
    P('M20 150 L40 150 C60 110 110 110 130 150 C110 190 60 190 40 150 Z', K.grad('l', [mix(MUS, 0.3), MUS, mix(MUS, -0.25)]), 1.5) +
    '<path d="M4 150 H40 M130 150 H150" stroke="#2b2b2b" stroke-width="8" stroke-linecap="round"/><path d="M4 150 H40 M130 150 H150" stroke="#f2efe6" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M50 140 C70 130 100 130 120 142 M50 160 C70 170 100 170 120 158 M46 150 H124" fill="none" stroke="#e8897e" stroke-width="1.2"/>' +
    '<circle cx="96" cy="150" r="12" fill="none" stroke="#2b2b2b" stroke-width="1.4" stroke-dasharray="3 2"/>' +
    '<path d="M104 141 L170 82 M104 159 L170 218" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="3 3"/>' +
    /* köteg keresztmetszet */
    C(214, 150, 64, '#f6e6d0') +
    (function () { var h = ''; [[0, 0], [-34, -24], [34, -24], [-34, 24], [34, 24], [0, -42], [0, 42]].forEach(function (c) { h += C(214 + c[0], 150 + c[1], 19, K.grad('r', ['#e8897e', MUS], { cx: 0.4, cy: 0.35 }), ' stroke-width="1.1"'); for (var i = 0; i < 7; i++) { var a = i * Math.PI / 3.5; h += '<circle cx="' + (214 + c[0] + Math.cos(a) * 9).toFixed(1) + '" cy="' + (150 + c[1] + Math.sin(a) * 9).toFixed(1) + '" r="4" fill="#f2a8a0" stroke="#8a2a20" stroke-width=".6"/>'; } }); return h; })() +
    '<circle cx="240" cy="158" r="2" fill="#d63a2a"/><circle cx="188" cy="140" r="2" fill="#d63a2a"/><circle cx="214" cy="174" r="2" fill="#d63a2a"/>' +
    '<circle cx="250" cy="126" r="9" fill="none" stroke="#2b2b2b" stroke-width="1.4" stroke-dasharray="3 2"/>' +
    '<path d="M258 120 L290 40 M258 132 L290 96" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="3 3"/>' +
    /* izomrost */
    R(290, 40, 104, 56, K.grad('l', ['#f2a8a0', '#d8706a']), ' rx="26"') +
    (function () { var h = ''; for (var x = 300; x < 390; x += 5) h += '<path d="M' + x + ' 44 V92" stroke="#a8443c" stroke-width="' + (x % 10 ? 0.7 : 1.4) + '"/>'; return h; })() +
    '<ellipse cx="316" cy="50" rx="7" ry="3.5" fill="#6a3a8a" stroke="#2b2b2b" stroke-width=".8"/><ellipse cx="360" cy="88" rx="7" ry="3.5" fill="#6a3a8a" stroke="#2b2b2b" stroke-width=".8"/>' +
    /* rostocska nagyítva */
    R(290, 210, 104, 60, '#fdf3e8', ' rx="6"') +
    [222, 234, 246, 258].map(function (y) { return '<path d="M296 ' + y + ' H388" stroke="#c0392b" stroke-width="1.4"/>'; }).join('') +
    [228, 240, 252].map(function (y) { return [300, 330, 360].map(function (x) { return '<rect x="' + (x + 4) + '" y="' + (y - 2) + '" width="18" height="4" rx="2" fill="#3a6ac0"/>'; }).join(''); }).join('') +
    '<path d="M342 96 L342 210" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="3 3"/>' +
    L(70, 124, 60, 60, 'izom', 'middle') +
    L(8, 150, 16, 210, 'ín', 'middle') +
    L(214, 104, 180, 34, 'izomkötegek', 'middle') +
    L(240, 158, 236, 250, 'hajszálerek:\noxigént hoznak', 'middle') +
    L(394, 70, 390, 22, 'izomrost (sejt)', 'end') +
    L(316, 50, 300, 124, 'sejtmag', 'middle') +
    L(380, 234, 396, 200, 'fehérjeszálak', 'end'),
    'Az izom felépítése: izomkötegek, izomrostok és a fehérjeszálak');

  /* ---------- 8. Ókori Olümpia ---------- */
  var tunic = { H: [0, 0], S: [8, -60], Hd: [16, -80], K1: [30, 18], A1: [18, 54], T1: [32, 57], K2: [-10, 36], A2: [-30, 58], T2: [-22, 70], E1: [26, -38], W1: [40, -52], E2: [-12, -36], W2: [-24, -22] };
  var p8 = K.svg(K.sky('#cfe8f7', '#fbf4e2') + K.sun(360, 34, 14) +
    /* domb, templom */
    '<path d="M0 120 C60 100 120 104 180 112 L180 160 L0 160 Z" fill="' + K.grad('l', ['#b8cf8a', '#8aa86a']) + '" stroke="#2b2b2b" stroke-width="1.2"/>' +
    P('M18 72 L96 54 L174 72 Z', K.grad('l', ['#f6efe0', '#d9cca8']), 1.4) + R(22, 72, 148, 8, '#efe6d0') +
    [30, 52, 74, 96, 118, 140, 158].map(function (x) { return R(x, 80, 9, 44, K.grad('l', ['#ffffff', '#e6dcc4', '#bfb08a'], { x1: 0, y1: 0, x2: 1, y2: 0 }), ' stroke-width="1"'); }).join('') + R(18, 124, 156, 8, '#e6dcc4') +
    /* nézők a sáncon */
    '<path d="M180 112 C260 100 340 106 400 100 L400 170 L180 170 Z" fill="' + K.grad('l', ['#c9d89a', '#9ab06a']) + '" stroke="#2b2b2b" stroke-width="1.2"/>' +
    (function () { var h = '', cs = ['#e05a3a', '#3d8fd1', '#e8b830', '#6aa84f', '#9a5ab0', '#f2f2f2']; for (var i = 0; i < 22; i++) { var x = 192 + i * 9.4, y = 128 + (i % 3) * 9; h += '<circle cx="' + x.toFixed(1) + '" cy="' + (y - 8) + '" r="3.2" fill="' + SKIN + '" stroke="#2b2b2b" stroke-width=".8"/><rect x="' + (x - 3.5).toFixed(1) + '" y="' + (y - 5) + '" width="7" height="9" rx="2" fill="' + cs[i % 6] + '" stroke="#2b2b2b" stroke-width=".8"/>'; } return h; })() +
    /* pálya */
    '<path d="M0 160 H400 V300 H0 Z" fill="' + K.grad('l', ['#ecd3a0', '#d4b478']) + '" stroke="#2b2b2b" stroke-width="1.2"/>' + '<path d="M0 160 H400 V300 H0 Z" fill="' + K.pat('sand', '#a88a4a', { op: 0.5 }) + '"/>' +
    R(40, 268, 22, 26, K.grad('l', ['#f6efe0', '#c9bfa6']), ' stroke-width="1.2"') + R(40, 164, 22, 100, '#e6dcc4', ' stroke-width="1"') + '<path d="M51 168 V290" stroke="#8a7a5a" stroke-width="2" stroke-dasharray="4 3"/>' +
    K.shadow(196, 286, 30, 4, 0.18) + runner({ x: 190, y: 220, s: 0.82, shirt: '#f2f2f2', shorts: '#f2f2f2', sleeve: '#f2f2f2', shoe: '#c9a678', hair: '#2a1a10' }, 'kit', tunic) +
    K.shadow(296, 286, 30, 4, 0.18) + runner({ x: 290, y: 220, s: 0.82, shirt: '#e8d8b8', shorts: '#e8d8b8', shoe: '#c9a678', hair: '#5a3b22' }, 'kit', tunic) +
    /* koszorú */
    '<circle cx="348" cy="214" r="34" fill="#fffdf6" stroke="#2b2b2b" stroke-width="1.2"/>' +
    (function () { var h = ''; for (var i = 0; i < 14; i++) { var a = Math.PI * 0.75 + i * Math.PI * 1.5 / 13, x = 348 + 22 * Math.cos(a), y = 214 + 22 * Math.sin(a); h += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="7" ry="3" transform="rotate(' + (a * 180 / Math.PI + 70).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" fill="#6a8a3a" stroke="#2b2b2b" stroke-width=".8"/>'; } return h; })() +
    L(96, 60, 120, 24, 'Zeusz temploma', 'start') +
    L(270, 120, 300, 70, 'nézők a\nföldsáncon', 'middle') +
    L(51, 270, 90, 276, 'kőből rakott\nrajtvonal', 'start') +
    L(150, 200, 110, 196, 'sztadion:\nkb. 192 m-es\nfutópálya', 'end') +
    L(348, 192, 394, 166, 'olajág-\nkoszorú', 'end') +
    L(214, 186, 244, 250, 'futó', 'start'),
    'Az ókori Olümpia: Zeusz temploma, a sztadion futópályája, nézők és az olajágkoszorú');

  /* ---------- 9. Olimpiai karikák ---------- */
  var p9 = K.svg(paper() + '<rect x="70" y="40" width="260" height="150" rx="6" fill="#ffffff" stroke="#2b2b2b" stroke-width="1.4"/>' + rings(118, 96, 30) +
    '<path d="M70 40 V290" stroke="#5a5a5a" stroke-width="4"/>' + T(200, 226, 'Citius, Altius, Fortius – Communiter', { s: 13, w: 700 }) + T(200, 246, 'gyorsabban, magasabbra, erősebben – együtt', { s: 11.5, c: '#5a4a3a' }),
    'Az ötkarikás olimpiai zászló és az olimpiai jelmondat');

  /* ---------- 10. Magyar olimpiai legendák ---------- */
  var LEG = [['Gerevich Aladár', 'vívás', 7], ['Kárpáti Rudolf', 'vívás', 6], ['Kozák Danuta', 'kajak', 6], ['Egerszegi Krisztina', 'úszás', 5], ['Papp László', 'ökölvívás', 3], ['Hajós Alfréd', 'úszás', 2]];
  var p10 = K.svg(paper() + T(200, 22, 'Olimpiai aranyérmek', { s: 13, w: 700 }) +
    LEG.map(function (x, i) {
      var y = 52 + i * 42, h = T(150, y - 1, x[0], { s: 12, a: 'end', w: 700 }) + T(150, y + 13, x[1], { s: 10.5, a: 'end', c: '#5a4a3a' });
      for (var k = 0; k < x[2]; k++) h += medal(176 + k * 29, y, 12, '#e8b830', false);
      return h + T(166 + x[2] * 29, y + 5, x[2] + '×', { s: 12, a: 'start', w: 700, c: '#7a5a10' });
    }).join(''),
    'Oszlopszerű ábra: magyar olimpiai bajnokok aranyérmeinek száma');

  /* ---------- 11. Vívó ---------- */
  var FEN = { H: [0, 0], S: [2, -56], Hd: [8, -74], K1: [30, 26], A1: [34, 62], T1: [50, 64], K2: [-26, 26], A2: [-38, 62], T2: [-26, 66], E1: [26, -40], W1: [48, -44], E2: [-16, -40], W2: [-6, -22] };
  var o11 = { x: 150, y: 176, s: 1.55 };
  function F(p) { return pt(o11, p); }
  var lame = K.grad('l', ['#eef1f4', '#b9c0c8', '#8a929b'], { x1: 0, y1: 0, x2: 1, y2: 1 });
  var p11 = K.svg(paper() +
    /* páston */
    '<path d="M0 274 H400 V292 H0 Z" fill="' + K.grad('l', ['#c9cdd2', '#8a9098']) + '" stroke="#2b2b2b" stroke-width="1.3"/>' + '<path d="M20 274 V292 M200 274 V292 M380 274 V292" stroke="#fff" stroke-width="2"/>' +
    /* találatjelző */
    R(290, 14, 104, 44, '#2b2b2b', ' rx="5"') + C(314, 36, 11, K.ball('#e04a3a')) + C(370, 36, 11, K.ball('#3ac050')) + T(342, 40, '5:4', { s: 12, w: 700, c: '#ffffff' }) +
    /* testzsinór */
    '<path d="' + 'M' + F([-10, -30]).join(' ') + ' C70 150 40 230 20 270' + '" fill="none" stroke="#2b2b2b" stroke-width="2.2"/>' + R(6, 262, 28, 12, '#5a5a5a', ' rx="3"') +
    runner({ x: o11.x, y: o11.y, s: o11.s, skin: '#f4f4f4', shirt: '#bfc5cc', sleeve: '#bfc5cc', shorts: '#f4f4f4', shoe: '#2f4a8a' }, 'kit', FEN) +
    /* lamé mellény a törzsön és a fegyveres karon */
    /* maszk */
    C(F(FEN.Hd)[0], F(FEN.Hd)[1], 12 * o11.s, '#3a3a3a') + '<circle cx="' + F(FEN.Hd)[0] + '" cy="' + F(FEN.Hd)[1] + '" r="' + (12 * o11.s) + '" fill="' + K.pat('cross', '#c9cdd2', { op: 0.8, s: 0.7 }) + '"/>' +
    P('M' + F([0, -66]).join(' ') + ' L' + F([10, -62]).join(' ') + ' L' + F([4, -56]).join(' ') + ' L' + F([-4, -60]).join(' ') + ' Z', lame, 1.2) +
    /* kesztyű és kard */
    C(F(FEN.W1)[0], F(FEN.W1)[1], 5.5 * o11.s, '#f2f2f2') +
    '<path d="M' + F([52, -44]).join(' ') + ' Q' + F([90, -58]).join(' ') + ' ' + F([128, -82]).join(' ') + '" fill="none" stroke="#2b2b2b" stroke-width="4.2" stroke-linecap="round"/><path d="M' + F([52, -44]).join(' ') + ' Q' + F([90, -58]).join(' ') + ' ' + F([128, -82]).join(' ') + '" fill="none" stroke="#e3e6ea" stroke-width="2.2" stroke-linecap="round"/>' +
    P('M' + F([50, -54]).join(' ') + ' Q' + F([60, -46]).join(' ') + ' ' + F([52, -34]).join(' ') + ' Q' + F([46, -36]).join(' ') + ' ' + F([46, -44]).join(' ') + ' Z', metal({ x1: 0, y1: 0, x2: 1, y2: 0 }), 1.3) +
    L(F(FEN.Hd)[0] + 6, F(FEN.Hd)[1] - 6, 120, 24, 'vívómaszk (rácsos)', 'end') +
    L(F([110, -72])[0], F([110, -72])[1], 300, 96, 'kard', 'start') +
    L(F([54, -46])[0], F([54, -46])[1], 300, 136, 'kosár (kézvédő)', 'start') +
    L(F([8, -30])[0], F([8, -30])[1], 300, 180, 'fémszálas\nmellény', 'start') +
    L(F(FEN.W1)[0], F(FEN.W1)[1] + 6, 300, 220, 'vívókesztyű', 'start') +
    L(60, 200, 40, 150, 'testzsinór', 'start') +
    L(120, 282, 150, 262, 'vívópálya (páston)', 'start') +
    L(304, 30, 282, 24, 'találatjelző', 'end'),
    'Kardvívó vívóállásban: maszk, kard, kosár, fémszálas mellény, testzsinór és a találatjelző');

  S.addFuzet({
    id: 'sport-test',
    order: 16,
    title: 'Sport és a test',
    icon: '🏅',
    color: '#b8461e',
    blurb: 'Mi történik az izmokban, a szívben és a tüdőben sportolás közben – és hogyan lettek a magyarok olimpiai nagyhatalom?',
    cover: cover,
    links: [
      { href: '#/tantargy/sport', label: '⚽ Sport tantárgy' },
      { href: '#/lecke/sport/test-edzes', label: '💪 Mi történik a testben sportolás közben? – lecke' },
      { href: '#/lecke/sport/olimpia', label: '🏟️ Az olimpiák és a magyar sport – lecke' },
      { href: '#/fuzetek/emberi-test', label: '🫀 Az emberi test – képes füzet' },
      { href: '#/felfedezo/csontvaz', label: '🦴 A csontváz – modell' },
      { href: '#/felfedezo/sziv', label: '❤️ A szív – modell' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Hogyan mozgatják az izmok a csontokat?',
        text: [
          'Az izmok csak **húzni** tudnak, tolni nem. Ezért mindig **párban** dolgoznak: amikor az egyik **összehúzódik**, a párja **elernyed**.',
          'Ha behajlítod a karodat, a felkar elején lévő **kétfejű karizom** összehúzódik, megrövidül és megvastagodik – ez a „bicepsz”. Ha kinyújtod, a hátul lévő **háromfejű karizom** húz.',
          'Az izmokat erős, fehér **inak** kötik a csontokhoz. A csontok **emelőként** működnek, az ízületek körül fordulnak el.'
        ],
        art: p1, caption: 'Behajlított kar súlyzóval: elöl a megfeszült kétfejű, hátul az elernyedt háromfejű karizom.',
        tudtad: 'A testünkben több mint 600 izom van, és ezek adják a testtömegünk nagyjából kétötödét.'
      },
      {
        type: 'abra', title: 'Izmok futás közben',
        art: p2, caption: 'A futó izmai „bőr nélkül”, oldalnézetből.',
        text: [
          'Futáskor szinte az egész test dolgozik. A **farizom** és a **combhajlítók** hátrafelé lendítik a lábat, a **négyfejű combizom** kinyújtja a térdet, a **vádli** pedig az **Achilles-ínon** át elrúgja a talajt. A karok lendülete és a **hasizmok** tartják egyensúlyban a törzset.'
        ],
        tudtad: 'Az Achilles-ín a test legerősebb ina. Nevét a görög monda hőséről kapta, akinek egyetlen sebezhető pontja a sarka volt.'
      },
      {
        type: 'kerdes', title: 'Mit csinálnak a csontok és az ízületek?',
        text: [
          'A felnőtt ember csontváza általában **206 csontból** áll. A csontok tartják a testet, védik a belső szerveket, és rögzítési pontot adnak az izmoknak.',
          'Ahol két csont mozgathatóan találkozik, ott **ízület** van. A csontvégeket sima, csúszós **porc** borítja, a tokban **ízületi folyadék** „olajozza” a mozgást, a **szalagok** pedig összetartják a csontokat.',
          'A **térd** a test egyik legnagyobb és legjobban igénybe vett ízülete: futáskor és ugráskor a testsúly többszörösét is meg kell tartania.'
        ],
        art: p3, caption: 'A térd oldalról, kettévágva: elöl (jobbra) a térdkalács.',
        tudtad: 'A **combcsont** a test leghosszabb és legerősebb csontja. A kisbabáknak még több csontjuk van, mert egyes csontjaik csak később forrnak össze.'
      },
      {
        type: 'kerdes', title: 'Miért ver gyorsabban a szív edzéskor?',
        text: [
          'A dolgozó izmoknak sok **oxigénre** és tápanyagra van szükségük, és ezt a **vér** szállítja. Ezért edzés közben a szív **gyorsabban és erősebben** ver.',
          'Egy felnőtt szíve nyugalomban percenként kb. **60–100-at** ver, gyerekeknél ez több. Erős terhelésnél a szív **négyszer-ötször** annyi vért is kipumpálhat percenként, mint nyugalomban.',
          'Edzés után a pulzus lassan visszaáll. A rendszeres sporttól a szív **erősebb** lesz, így nyugalomban kevesebbet kell vernie.'
        ],
        art: p4, caption: 'Egy 40 perces futóedzés pulzusgörbéje (példa).',
        tudtad: 'A szív naponta kb. 100 000-szer dobban. A pulzusodat a csuklódon vagy a nyakadon tapinthatod ki.'
      },
      {
        type: 'abra', title: 'A vér útja: kis és nagy vérkör',
        art: p5, caption: 'Piros: oxigéndús vér, kék: oxigénszegény vér.',
        text: [
          'A szív **jobb fele** az oxigénszegény vért a **tüdőbe** pumpálja (kis vérkör). Ott a vér oxigént vesz fel, és visszatér a szív **bal felébe**. Innen az **artériák** a testbe, a dolgozó **izmokba** viszik (nagy vérkör). Az izmok elhasználják az oxigént, és a **vénák** visszaviszik a vért a szívbe.'
        ],
        extra: 'A szén-dioxid az izmokban keletkezik, és a tüdőben távozik a kilélegzett levegővel. Edzéskor a sok szén-dioxid az egyik fő jel, ami gyorsabb légzésre készteti az agytörzs légzőközpontját.'
      },
      {
        type: 'kerdes', title: 'Miért lihegünk futás után?',
        text: [
          'Nyugalomban percenként kb. **12–20-szor** lélegzünk. Futáskor az izmoknak sokkal több oxigén kell, és több **szén-dioxidtól** is meg kell szabadulni – ezért mélyebben és gyorsabban lélegzünk.',
          'A legfontosabb légzőizom a **rekeszizom**. Belégzéskor összehúzódik és lesüllyed, a bordák megemelkednek: a mellkas kitágul, és a tüdőbe beáramlik a levegő. Kilégzéskor elernyed és felboltosul.',
          'Edzés után még egy ideig lihegünk: a test „pótolja” az oxigént, és helyreállítja az izmokat.'
        ],
        art: p6, caption: 'Balra belégzés, jobbra kilégzés.',
        tudtad: 'A tüdő apró léghólyagocskáinak összfelülete akkora, mint egy kisebb lakás alapterülete!'
      },
      {
        type: 'kerdes', title: 'Mitől lesz erősebb az izom?',
        text: [
          'Az izom sok-sok hosszú **izomrostból** áll, ezek kötegekbe rendeződnek. A rostokban vékony és vastag **fehérjeszálak** vannak: amikor az izom összehúzódik, ezek egymásba csúsznak.',
          'Edzéskor a rostokban apró sérülések keletkeznek. Pihenés közben a szervezet ezeket kijavítja – és egy kicsit **erősebbre** építi. Ezért ugyanolyan fontos a **pihenés**, az **alvás** és a jó **táplálkozás**, mint maga az edzés.',
          'A **bemelegítés** felmelegíti és rugalmasabbá teszi az izmokat, így kisebb a sérülés esélye.'
        ],
        art: p7, caption: 'Egyre nagyobb nagyításban: izom → izomkötegek → izomrost → fehérjeszálak.',
        tudtad: 'Az edzés utáni napokban jelentkező izomlázat ma a kutatók főleg a rostok apró sérüléseivel magyarázzák, nem a tejsavval.'
      },
      {
        type: 'kerdes', title: 'Hogyan kezdődtek az olimpiák?',
        text: [
          'Az ókori görögök a hagyomány szerint **i. e. 776-ban** rendezték meg az első feljegyzett játékokat **Olümpiában**, Zeusz szentélyénél. Négyévente tartották őket.',
          'Sokáig egyetlen versenyszám volt: a **sztadion**, egy kb. 192 méteres futás. Később jött a birkózás, az ökölvívás, a kocsiverseny és az ötpróba.',
          'A győztes **olajágkoszorút** kapott – de otthon hősként ünnepelték. A játékok idejére **fegyvernyugvást** hirdettek. Több mint ezer év után, i. sz. 393/394 körül értek véget.'
        ],
        art: p8, caption: 'Így képzelhetjük el az ókori Olümpia futóversenyét.',
        tudtad: 'A „stadion” szó innen ered: eredetileg egy hosszmérték és egy futószám neve volt.'
      },
      {
        type: 'idovonal', title: 'Az újkori olimpiák',
        art: p9, caption: 'Az öt összefonódó karika az öt földrészt jelképezi.',
        items: [
          { y: '1894', t: 'Pierre de Coubertin kezdeményezésére megalakul a NOB; alapító tagja a magyar Kemény Ferenc' },
          { y: '1896', t: 'Athén: az első újkori olimpia; Hajós Alfréd két úszószámban nyer' },
          { y: '1900', t: 'Párizs: először indulhatnak nők' },
          { y: '1920', t: 'Antwerpen: először leng az ötkarikás zászló' },
          { y: '1924', t: 'Chamonix: az első téli olimpia' },
          { y: '1928', t: 'Amszterdam: először ég olimpiai láng' },
          { y: '1952', t: 'Helsinki: 16 magyar aranyérem – a legsikeresebb magyar olimpia' },
          { y: '1960', t: 'Róma: az első paralimpiai játékok' },
          { y: '2024', t: 'Párizs: Magyarország 6 arany-, 7 ezüst- és 6 bronzérmet nyer' }
        ]
      },
      {
        type: 'kerdes', title: 'Kik a magyar olimpiai legendák?',
        text: [
          '**Hajós Alfréd** 1896-ban, Athénban a hideg, hullámzó tengerben nyert két úszószámot: ő az **első magyar olimpiai bajnok**. **Gerevich Aladár** kardvívó **7 aranyérmet** nyert, hat egymást követő olimpián. **Papp László** a világon elsőként lett háromszoros olimpiai bajnok ökölvívásban.',
          '**Egerszegi Krisztina** 14 évesen, 1988-ban lett olimpiai bajnok, összesen 5 aranyat nyert. **Kozák Danuta** kajakos 6 aranyával a legsikeresebb magyar női olimpikon.',
          'A magyar **férfi vízilabda-válogatott** 9 olimpiai aranyával a sportág legsikeresebb csapata.'
        ],
        art: p10, caption: 'Néhány magyar bajnok olimpiai aranyérmeinek száma.',
        tudtad: 'Hajós Alfréd később építész lett: 1924-ben a párizsi olimpia művészeti versenyén stadiontervével ezüstérmet nyert.'
      },
      {
        type: 'abra', title: 'A vívás: a legsikeresebb magyar sportág',
        art: p11, caption: 'Kardvívó vívóállásban. A találatot elektromos jelzőberendezés mutatja.',
        text: [
          'A magyar sportolók a legtöbb olimpiai aranyat **vívásban** nyerték. Három fegyvernem van: **tőr**, **párbajtőr** és **kard**. Kardban a deréktól felfelé szúrással és vágással is lehet találatot adni. A vívó a **fémszálas mellényen** át kapcsolódik a jelzőhöz: ha a penge hozzáér, kigyullad a lámpa.'
        ]
      },
      {
        type: 'tudtad', title: 'Csodálatos test, csodálatos sport',
        items: [
          { t: 'A felnőtt ember csontváza általában **206 csontból** áll, a test legkisebb csontja a fülben lévő kengyel.', icon: '🦴' },
          { t: 'A testünkben **több mint 600 izom** dolgozik; a legnagyobb a **nagy farizom**.', icon: '💪' },
          { t: 'A szív egy nap alatt kb. **100 000-szer** dobban – egy élet alatt több mint két és félmilliárdszor.', icon: '❤️' },
          { t: 'Az 1952-es helsinki olimpián a magyar csapat **16 aranyérmet** nyert, és a harmadik lett az éremtáblázaton.', icon: '🥇' }
        ]
      }
    ],
    quiz: [
      { q: 'Amikor behajlítod a könyöködet, melyik izom húzódik össze a felkarod elülső oldalán?', options: ['A kétfejű karizom', 'A háromfejű karizom', 'A vádli', 'A deltaizom'], answer: 0, explain: 'A kétfejű karizom („bicepsz”) összehúzódik, a háromfejű elernyed.' },
      { q: 'Ki volt az első magyar olimpiai bajnok (1896, Athén, úszás)?', options: ['Hajós Alfréd', 'Papp László', 'Gerevich Aladár', 'Puskás Ferenc'], answer: 0, explain: 'Hajós Alfréd 100 és 1200 méteres gyorsúszásban nyert.' },
      { q: 'Hány aranyérmet nyert Magyarország az 1952-es helsinki nyári olimpián?', options: ['6', '10', '16', '26'], answer: 2, explain: '16 aranyéremmel a harmadik helyen végzett – ez a legsikeresebb magyar olimpia.' },
      { q: 'Miért ver gyorsabban a szívünk futás közben?', options: ['Mert a dolgozó izmoknak több oxigénre van szükségük', 'Mert a szív elfárad', 'Mert futás közben a vér hígabb, és gyorsabban kell keringetni', 'Mert a csontok ilyenkor nőnek'], answer: 0, explain: 'A vér viszi az oxigént az izmokhoz, ezért a szívnek többet kell pumpálnia.' },
      { q: 'Általában hány csontból áll egy felnőtt ember csontváza?', options: ['106', '206', '306', 'Több mint 600'], answer: 1, explain: 'Kb. 206 csontból; a több mint 600 az izmok száma.' }
    ],
    stickers: {
      read: { name: 'Futócipő', svg: '<g><path d="M14 62 L18 40 Q20 32 28 34 L42 38 Q50 46 60 48 L78 54 Q90 58 88 68 L86 72 L16 72 Q12 70 14 62 Z" fill="#3d8fd1" stroke="#2b2b2b" stroke-width="2"/><path d="M14 72 L88 72 L86 80 L18 80 Q14 78 14 72 Z" fill="#f2f2f2" stroke="#2b2b2b" stroke-width="2"/><path d="M34 42 L40 54 M40 40 L46 52 M46 42 L52 52" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M60 60 Q70 56 82 64" fill="none" stroke="#fff" stroke-width="3"/></g>' },
      quiz: { name: 'Aranyérem', svg: '<g><path d="M30 8 L46 44 L56 40 L42 8 Z" fill="#c0392b" stroke="#2b2b2b" stroke-width="2"/><path d="M70 8 L54 44 L44 40 L58 8 Z" fill="#2a7a3a" stroke="#2b2b2b" stroke-width="2"/><circle cx="50" cy="64" r="26" fill="#e8b830" stroke="#2b2b2b" stroke-width="2.4"/><circle cx="50" cy="64" r="18" fill="none" stroke="#9a7010" stroke-width="2"/><path d="M50 52 L54 61 L63 61 L56 67 L59 76 L50 70 L41 76 L44 67 L37 61 L46 61 Z" fill="#fff3b0" stroke="#9a7010" stroke-width="1.4"/></g>' }
    }
  });
})();
