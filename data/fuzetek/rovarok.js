/* „Miért? Hogyan?” képes füzet – Rovarok világa (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#fbf3e4', mix(c || '#fbf3e4', -0.05)]) + '"/>'; }
  function f1(n) { return (+n).toFixed(1); }
  function G(x, y, s, r, inner) { return '<g transform="translate(' + x + ' ' + y + ')' + (r ? ' rotate(' + r + ')' : '') + ' scale(' + s + ')" stroke-linejoin="round" stroke-linecap="round">' + inner + '</g>'; }
  function arr(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  /* ízelt láb: pontsor, sötét kontúr + világosabb belső */
  function leg(pts, w, c, s) {
    var d = 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L');
    return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + f1(w + 2 / (s || 1)) + '"/><path d="' + d + '" fill="none" stroke="' + (c || '#5a4030') + '" stroke-width="' + w + '"/>';
  }
  function mirror(h) { return h + '<g transform="scale(-1 1)">' + h + '</g>'; }
  var WING = function () { return K.grad('l', [[0, '#ffffff', 0.85], [1, '#cfe6f7', 0.6]], { x1: 0, y1: 0, x2: 1, y2: 1 }); };

  /* ---------- mézelő méh felülnézetben (fej fent); kind: 'dolgozo' | 'kiralyno' | 'here' ---------- */
  function beeTop(x, y, s, rot, kind) {
    var w = f1(1.4 / s), ab = kind === 'kiralyno' ? 1.35 : 1, wide = kind === 'here' ? 1.18 : 1;
    var A = function (v) { return f1(26 + (v - 26) * ab); };
    var abd = 'M0 26 C' + f1(36 * wide) + ' 26 ' + f1(40 * wide) + ' ' + A(70) + ' ' + f1(36 * wide) + ' ' + A(98) + ' C' + f1(32 * wide) + ' ' + A(126) + ' 14 ' + A(142) + ' 0 ' + A(146) + ' C-14 ' + A(142) + ' ' + f1(-32 * wide) + ' ' + A(126) + ' ' + f1(-36 * wide) + ' ' + A(98) + ' C' + f1(-40 * wide) + ' ' + A(70) + ' ' + f1(-36 * wide) + ' 26 0 26 Z';
    var side = leg([[-24, -8], [-46, -20], [-60, 0], [-74, 6]], 3.2, '#5a4030', s) + leg([[-26, 8], [-54, 20], [-66, 48], [-78, 58]], 3.2, '#5a4030', s) + leg([[-24, 20], [-50, 50], [-60, 90], [-68, 112]], 3.6, '#5a4030', s) +
      (kind ? '' : '<ellipse cx="-55" cy="71" rx="7" ry="11" fill="' + K.ball('#ffb52e') + '" stroke="' + INK + '" stroke-width="' + w + '"/>');
    var wings = '<path d="M-22 -16 C-60 -40 -120 -42 -140 -24 C-150 -10 -130 4 -90 4 C-60 4 -36 -2 -22 -8 Z" fill="' + WING() + '" stroke="' + INK + '" stroke-width="' + w + '"/>' +
      '<path d="M-26 -12 C-60 -26 -100 -28 -126 -20 M-40 -8 C-70 -10 -100 -6 -120 -10 M-70 -24 L-82 -2" fill="none" stroke="#6a7a8a" stroke-width="' + f1(0.8 / s) + '"/>' +
      '<path d="M-20 2 C-50 6 -90 20 -96 32 C-98 42 -76 44 -54 34 C-38 26 -24 16 -18 8 Z" fill="' + WING() + '" stroke="' + INK + '" stroke-width="' + w + '"/>';
    var stripes = '', ys = [56, 80, 104, 126];
    ys.forEach(function (yy, i) { var y2 = f1(26 + (yy - 26) * ab), hw = [35, 37, 33, 20][i] * wide; stripes += '<path d="M' + f1(-hw) + ' ' + y2 + ' Q0 ' + f1(+y2 + 10) + ' ' + f1(hw) + ' ' + y2 + '" fill="none" stroke="#3a2412" stroke-width="' + (8 - i) + '"/>'; });
    var eyes = kind === 'here' ? '<path d="M-26 -50 C-28 -70 -10 -74 0 -70 C10 -74 28 -70 26 -50 C24 -40 14 -40 8 -50 L-8 -50 C-14 -40 -24 -40 -26 -50 Z" fill="' + K.ball('#3a2a20', { k: 0.5 }) + '" stroke="' + INK + '" stroke-width="' + w + '"/>' :
      '<ellipse cx="-19" cy="-52" rx="9" ry="15" fill="' + K.ball('#3a2a20', { k: 0.5 }) + '" stroke="' + INK + '" stroke-width="' + w + '"/><ellipse cx="19" cy="-52" rx="9" ry="15" fill="' + K.ball('#3a2a20', { k: 0.5 }) + '" stroke="' + INK + '" stroke-width="' + w + '"/>' +
      '<circle cx="-6" cy="-64" r="2.2" fill="#d9b25a"/><circle cx="0" cy="-67" r="2.2" fill="#d9b25a"/><circle cx="6" cy="-64" r="2.2" fill="#d9b25a"/>';
    return G(x, y, s, rot, '<g stroke-width="' + w + '">' +
      mirror(side) +
      '<path d="M-8 -68 L-22 -92 L-48 -106 M8 -68 L22 -92 L48 -106" fill="none" stroke="' + INK + '" stroke-width="' + f1(3.4) + '"/>' +
      '<path d="' + abd + '" fill="' + K.grad('l', ['#ffe08a', '#f2b233', '#c98a1a'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '" stroke="' + INK + '" stroke-width="' + w + '"/>' + stripes +
      '<path d="' + abd + '" fill="none" stroke="' + INK + '" stroke-width="' + w + '"/>' +
      (kind === 'here' ? '' : '<path d="M-3 ' + f1(26 + 118 * ab) + ' L0 ' + f1(26 + 130 * ab) + ' L3 ' + f1(26 + 118 * ab) + ' Z" fill="#3a2412" stroke="' + INK + '" stroke-width="' + f1(0.8 / s) + '"/>') +
      '<ellipse cx="0" cy="0" rx="30" ry="28" fill="' + K.ball('#8a6236', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="' + w + '"/><ellipse cx="0" cy="0" rx="30" ry="28" fill="' + K.pat('fur', '#3a2412', { op: 0.5 }) + '"/>' +
      '<ellipse cx="0" cy="-50" rx="26" ry="22" fill="' + K.ball('#6a4a2a', { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="' + w + '"/>' + eyes +
      mirror(wings) + '</g>');
  }

  /* ---------- méh oldalnézetben (jobbra néz); (x,y) a tor közepe ---------- */
  function beeSide(x, y, s, o) {
    o = o || {};
    var w = f1(1.3 / s), abd = 'M-6 -4 C-20 -16 -46 -12 -52 2 C-56 14 -44 24 -24 22 C-12 21 -4 14 -6 -4 Z';
    return G(x, y, s, o.r || 0, '<g stroke-width="' + w + '">' +
      leg([[10, 10], [16, 22], [22, 30]], 2.4, '#5a4030', s) + leg([[2, 12], [2, 24], [-2, 32]], 2.4, '#5a4030', s) + leg([[-4, 10], [-16, 22], [-20, 34]], 2.8, '#5a4030', s) +
      (o.pollen ? '<ellipse cx="-12" cy="22" rx="5" ry="4" fill="#ffb52e" stroke="' + INK + '" stroke-width="' + w + '"/>' : '') +
      '<path d="' + abd + '" fill="' + K.grad('l', ['#ffe08a', '#f2b233', '#c98a1a']) + '" stroke="' + INK + '"/>' +
      '<path d="M-18 -10 C-22 0 -22 12 -18 22 M-30 -11 C-34 0 -34 12 -30 22 M-42 -8 C-46 2 -46 12 -42 18" fill="none" stroke="#3a2412" stroke-width="5"/><path d="' + abd + '" fill="none" stroke="' + INK + '"/>' +
      '<path d="M-52 4 L-60 6 L-52 8 Z" fill="#3a2412"/>' +
      '<ellipse cx="0" cy="2" rx="15" ry="13" fill="' + K.ball('#8a6236') + '" stroke="' + INK + '"/><ellipse cx="0" cy="2" rx="15" ry="13" fill="' + K.pat('fur', '#3a2412', { op: 0.5, s: 0.6 }) + '"/>' +
      '<ellipse cx="22" cy="4" rx="10" ry="11" fill="' + K.ball('#6a4a2a') + '" stroke="' + INK + '"/><ellipse cx="24" cy="1" rx="5" ry="8" fill="' + K.ball('#2a1a10', { k: 0.6 }) + '"/>' +
      '<path d="M26 -6 L30 -18 L42 -24" fill="none" stroke="' + INK + '" stroke-width="' + f1(2 / s * 0.9) + '"/>' +
      (o.tongue ? '<path d="M28 12 L40 26" stroke="#7a4a2a" stroke-width="2.4"/>' : '') +
      (o.fan ? '<path d="M-2 -10 C-8 -40 -30 -50 -40 -40 C-44 -30 -22 -16 -2 -10 Z" fill="' + WING() + '" stroke="' + INK + '" opacity=".55"/><path d="M-2 -10 C10 -38 -6 -54 -18 -50 C-26 -42 -14 -22 -2 -10 Z" fill="' + WING() + '" stroke="' + INK + '"/>'
        : '<path d="M-2 -10 C-8 -40 -36 -48 -44 -38 C-48 -28 -24 -14 -2 -10 Z" fill="' + WING() + '" stroke="' + INK + '"/><path d="M-6 -8 C-16 -24 -32 -28 -36 -22 C-38 -16 -22 -10 -6 -8 Z" fill="' + WING() + '" stroke="' + INK + '"/>') +
      '</g>');
  }

  /* ---------- hangya oldalnézetben (jobbra néz), talppont (x,y) ---------- */
  function ant(x, y, s, c, o) {
    o = o || {};
    c = c || '#7a3a1e';
    var w = f1(1.3 / s), B = function () { return K.ball(c, { k: 0.4 }); };
    return G(x, y, s, o.r || 0, '<g stroke-width="' + w + '">' +
      leg([[30, -16], [40, -10], [48, 0]], 2.2, mix(c, -0.2), s) + leg([[22, -16], [24, -8], [20, 0]], 2.2, mix(c, -0.2), s) + leg([[14, -16], [2, -8], [-8, 0]], 2.2, mix(c, -0.2), s) +
      '<ellipse cx="-14" cy="-20" rx="15" ry="11" fill="' + B() + '" stroke="' + INK + '"/>' +
      '<ellipse cx="3" cy="-21" rx="3.5" ry="4.5" fill="' + B() + '" stroke="' + INK + '"/>' +
      '<path d="M8 -24 C16 -34 32 -32 34 -24 C32 -16 18 -14 8 -18 Z" fill="' + B() + '" stroke="' + INK + '"/>' +
      '<ellipse cx="42" cy="-24" rx="9" ry="8.5" fill="' + B() + '" stroke="' + INK + '"/><circle cx="45" cy="-27" r="2.2" fill="#111"/>' +
      '<path d="M49 -20 L56 -16 L50 -15" fill="none" stroke="' + INK + '"/>' +
      '<path d="M44 -32 L48 -46 L62 -44" fill="none" stroke="' + INK + '" stroke-width="' + f1(1.6 / s * 1.1) + '"/>' +
      (o.load || '') + '</g>');
  }

  /* ---------- katica ---------- */
  function ladybug(x, y, s, rot) {
    var w = f1(1.4 / s);
    return G(x, y, s, rot, '<g stroke-width="' + w + '">' +
      mirror(leg([[-14, -6], [-24, -14], [-28, -22]], 2, '#222', s) + leg([[-16, 2], [-28, 4], [-34, 0]], 2, '#222', s) + leg([[-14, 10], [-24, 18], [-28, 26]], 2, '#222', s)) +
      '<path d="M-6 -22 L-12 -34 M6 -22 L12 -34" stroke="' + INK + '" stroke-width="' + f1(1.6 / s) + '"/>' +
      '<ellipse cx="0" cy="-20" rx="11" ry="8" fill="#1d1d1d" stroke="' + INK + '"/><circle cx="-6" cy="-21" r="2.8" fill="#fff"/><circle cx="6" cy="-21" r="2.8" fill="#fff"/>' +
      '<ellipse cx="0" cy="4" rx="22" ry="24" fill="' + K.ball('#e23a2a', { k: 0.45 }) + '" stroke="' + INK + '"/>' +
      '<line x1="0" y1="-20" x2="0" y2="28" stroke="' + INK + '"/>' +
      [[-10, -6, 4.5], [10, -6, 4.5], [-13, 10, 4], [13, 10, 4], [-6, 20, 3.5], [6, 20, 3.5], [0, -14, 4]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#1d1d1d"/>'; }).join('') +
      '<ellipse cx="-9" cy="-6" rx="5" ry="3" fill="#fff" opacity=".35" stroke="none"/></g>');
  }

  /* ---------- fecskefarkú lepke felülről; (x,y) a test közepe ---------- */
  function butterfly(x, y, s, rot) {
    var w = f1(1.3 / s);
    var fw = 'M3 -14 C26 -40 70 -54 88 -46 C84 -26 64 -4 6 2 Z';
    var hw = 'M4 2 C40 0 64 10 62 30 C58 44 46 50 36 48 L32 68 L26 48 C16 44 8 30 4 10 Z';
    var half = '<path d="' + fw + '" fill="' + K.grad('l', ['#fff2a8', '#f6d35a'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '" stroke="' + INK + '"/>' +
      '<path d="M70 -50 C80 -48 86 -46 88 -46 C84 -26 70 -12 52 -6 C66 -16 76 -30 70 -50 Z" fill="#1d1d1d"/>' +
      '<path d="M10 -18 L40 -42 M8 -12 L56 -40 M10 -6 L66 -26 M8 -2 L58 -8 M20 -30 L22 -6 M34 -40 L36 -14" fill="none" stroke="#1d1d1d" stroke-width="' + f1(1.8) + '"/>' +
      '<path d="M8 -10 L28 -36 L36 -40 L18 -8 Z" fill="#1d1d1d" opacity=".9"/>' +
      '<path d="' + hw + '" fill="' + K.grad('l', ['#fff2a8', '#f6d35a']) + '" stroke="' + INK + '"/>' +
      '<path d="M30 46 C46 46 56 40 60 30 C62 22 60 16 58 14 C50 28 42 38 30 40 Z" fill="#1d1d1d"/>' +
      '<circle cx="44" cy="40" r="3" fill="#4a7cc9"/><circle cx="54" cy="32" r="3" fill="#4a7cc9"/><circle cx="58" cy="22" r="2.6" fill="#4a7cc9"/>' +
      '<circle cx="14" cy="30" r="5" fill="#e8402a" stroke="#1d1d1d" stroke-width="1.6"/>' +
      '<path d="M6 6 L44 14 M6 12 L36 34" fill="none" stroke="#1d1d1d" stroke-width="1.6"/>';
    return G(x, y, s, rot, '<g stroke-width="' + w + '">' + mirror(half) +
      '<ellipse cx="0" cy="4" rx="4" ry="24" fill="' + K.body('#3a3026') + '" stroke="' + INK + '"/><circle cx="0" cy="-22" r="5" fill="#2a2420" stroke="' + INK + '"/>' +
      '<path d="M-2 -26 C-6 -40 -12 -50 -16 -54 M2 -26 C6 -40 12 -50 16 -54" fill="none" stroke="' + INK + '" stroke-width="' + f1(1.2) + '"/><circle cx="-16" cy="-54" r="2" fill="#1d1d1d"/><circle cx="16" cy="-54" r="2" fill="#1d1d1d"/></g>');
  }

  /* ---------- fecskefarkú lepke hernyója (oldalnézet, jobbra mászik); (x,y) a talp ---------- */
  function caterpillar(x, y, s) {
    var h = '', i, cx;
    for (i = 0; i < 12; i++) {
      cx = i * 8.5;
      var cy = -8 - Math.sin(i / 11 * Math.PI) * 3;
      h += '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + (i === 11 ? 7 : 8) + '" fill="' + K.ball('#8ccf5a', { k: 0.35 }) + '" stroke="' + INK + '" stroke-width="' + f1(1.1 / s) + '"/>';
      if (i > 0 && i < 11) h += '<path d="M' + f1(cx - 3) + ' ' + f1(cy - 7.5) + ' Q' + f1(cx - 4.5) + ' ' + f1(cy) + ' ' + f1(cx - 3) + ' ' + f1(cy + 7.5) + '" fill="none" stroke="#1d1d1d" stroke-width="2.4"/><circle cx="' + f1(cx - 3.5) + '" cy="' + f1(cy - 3) + '" r="1.6" fill="#ff8a1a"/>';
      if (i < 11 && i % 2 === 0) h += '<path d="M' + f1(cx) + ' ' + f1(cy + 7) + ' l0 3" stroke="' + INK + '" stroke-width="2.2"/>';
    }
    h += '<circle cx="96" cy="-8" r="5.5" fill="' + K.ball('#6aa83a') + '" stroke="' + INK + '" stroke-width="' + f1(1.1 / s) + '"/><circle cx="98" cy="-10" r="1.2" fill="#111"/>';
    return G(x, y, s, 0, h);
  }

  /* ---------- szitakötő felülről ---------- */
  function dragonfly(x, y, s, rot, c) {
    c = c || '#2f8fb0';
    var w = f1(1.2 / s);
    var wf = 'M-4 -8 C-30 -20 -80 -22 -96 -14 C-100 -8 -80 -2 -4 -2 Z', wh = 'M-4 2 C-30 2 -78 6 -92 14 C-94 22 -60 18 -4 8 Z';
    var seg = '', i;
    for (i = 0; i < 9; i++) seg += '<rect x="-3" y="' + (14 + i * 9) + '" width="6" height="9" rx="2" fill="' + (i % 2 ? c : mix(c, 0.25)) + '" stroke="' + INK + '" stroke-width="' + w + '"/>';
    return G(x, y, s, rot, mirror('<path d="' + wf + '" fill="' + WING() + '" stroke="' + INK + '" stroke-width="' + w + '"/><path d="' + wh + '" fill="' + WING() + '" stroke="' + INK + '" stroke-width="' + w + '"/><path d="M-8 -6 L-90 -12 M-8 4 L-86 14" stroke="#7a8a9a" stroke-width="' + f1(0.7 / s) + '"/><path d="M-84 -16 l8 -1 l0 3 l-8 1 Z" fill="#3a3a3a"/>') +
      seg + '<ellipse cx="0" cy="2" rx="7" ry="13" fill="' + K.ball(c) + '" stroke="' + INK + '" stroke-width="' + w + '"/>' +
      '<circle cx="-6" cy="-14" r="7" fill="' + K.ball('#3fb08a') + '" stroke="' + INK + '" stroke-width="' + w + '"/><circle cx="6" cy="-14" r="7" fill="' + K.ball('#3fb08a') + '" stroke="' + INK + '" stroke-width="' + w + '"/>');
  }

  /* virág (felülnézet), (x,y) közép */
  function flower(x, y, r, c, cc) {
    var h = '', i, a;
    for (i = 0; i < 6; i++) { a = i * 60; h += '<ellipse cx="0" cy="' + f1(-r * 0.62) + '" rx="' + f1(r * 0.36) + '" ry="' + f1(r * 0.55) + '" transform="rotate(' + a + ')" fill="' + K.grad('l', [mix(c, 0.35), c]) + '" stroke="' + INK + '" stroke-width="1.2"/>'; }
    return '<g transform="translate(' + x + ' ' + y + ')">' + h + '<circle r="' + f1(r * 0.3) + '" fill="' + K.ball(cc || '#f2b233') + '" stroke="' + INK + '" stroke-width="1.2"/><circle r="' + f1(r * 0.3) + '" fill="' + K.pat('dots', '#8a5a1a', { op: 0.6, s: 0.5 }) + '"/></g>';
  }
  function leafShape(x1, y1, x2, y2, wdt) {
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, l = Math.sqrt(dx * dx + dy * dy), nx = -dy / l * wdt, ny = dx / l * wdt;
    return 'M' + x1 + ' ' + y1 + ' Q' + f1(mx + nx) + ' ' + f1(my + ny) + ' ' + x2 + ' ' + y2 + ' Q' + f1(mx - nx) + ' ' + f1(my - ny) + ' ' + x1 + ' ' + y1 + ' Z';
  }
  function leaf(x1, y1, x2, y2, wdt, c) {
    return P(leafShape(x1, y1, x2, y2, wdt), K.grad('l', [mix(c || '#6aa84f', 0.2), mix(c || '#6aa84f', -0.15)]), 1.3) + '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="' + mix(c || '#6aa84f', -0.35) + '" stroke-width="1.1"/>';
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(K.sky('#cfeaf7', '#f4fbef') +
    K.sun(350, 46, 20) +
    '<path d="M0 230 C80 214 160 226 240 216 C300 210 350 220 400 214 L400 300 L0 300 Z" fill="' + K.grad('l', ['#a6d07a', '#6fa84a']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M0 230 C80 214 160 226 240 216 C300 210 350 220 400 214 L400 300 L0 300 Z" fill="' + K.pat('grass', '#3f6a2a', { op: 0.5 }) + '"/>' +
    '<path d="M300 300 C300 250 296 200 290 150" fill="none" stroke="#4f8a3a" stroke-width="4"/>' + flower(290, 140, 34, '#f28ab0', '#f2c14e') +
    '<path d="M80 300 C84 260 70 220 60 196" fill="none" stroke="#4f8a3a" stroke-width="4"/>' + flower(60, 186, 26, '#ffffff', '#f2b233') +
    leaf(150, 300, 200, 196, 30, '#6aa84f') + leaf(196, 300, 260, 230, 18, '#5f9a48') +
    ladybug(186, 240, 1.1, -30) +
    butterfly(120, 92, 0.85, -12) +
    beeTop(292, 136, 0.32, 20) +
    dragonfly(320, 230, 0.55, -70, '#2f8fb0'),
    'Borító: rét virágokkal, katicával, fecskefarkú lepkével, méhhel és szitakötővel');

  /* ---------- 1. Egy rovar testfelépítése (méh) ---------- */
  var p1 = K.svg(paper('#f6f2e4') +
    K.shadow(200, 288, 70, 6) +
    beeTop(200, 120, 1, 0) +
    L(166, 24, 140, 14, 'csáp: szagol, tapint', 'end') +
    L(222, 62, 290, 34, 'összetett szem', 'start') +
    L(186, 80, 112, 56, 'fej', 'end') +
    L(320, 96, 352, 132, 'szárnyak:\n2 pár', 'middle') +
    L(226, 128, 300, 206, 'tor', 'start') +
    L(234, 218, 300, 240, 'potroh', 'start') +
    L(200, 270, 250, 288, 'fullánk', 'start') +
    L(122, 178, 112, 200, '6 láb (3 pár)', 'end') +
    L(145, 192, 70, 250, 'virágporkosár', 'middle') +
    L(170, 230, 60, 272, 'kemény külső váz', 'middle'),
    'A mézelő méh felülnézetből felcímkézve: fej, tor, potroh, csáp, összetett szem, két pár szárny, hat láb, fullánk, virágporkosár');

  /* ---------- 2. Rovar vagy pók? ---------- */
  var spLegs = '';
  [[-14, -10, -40, -34, -58, -30], [-16, -4, -46, -10, -66, 2], [-16, 4, -44, 14, -62, 30], [-14, 10, -36, 30, -46, 52]].forEach(function (l) {
    spLegs += leg([[l[0], l[1]], [l[2], l[3]], [l[4], l[5]]], 3, '#5a4a3a', 1);
  });
  var p2 = K.svg(paper('#f3f5ec') +
    '<line x1="200" y1="14" x2="200" y2="290" stroke="#b9b39a" stroke-width="1.5" stroke-dasharray="6 5"/>' +
    T(100, 26, 'Hangya – rovar', { w: 700 }) + T(300, 26, 'Keresztes pók – nem rovar', { w: 700 }) +
    '<rect x="10" y="190" width="180" height="6" rx="3" fill="#c9b48a"/>' +
    ant(74, 190, 1.85, '#8a3a1e') +
    G(300, 150, 1.5, 0, mirror(spLegs) +
      '<path d="M-6 -22 L-8 -30 M6 -22 L8 -30" stroke="' + INK + '" stroke-width="3"/>' +
      '<ellipse cx="0" cy="30" rx="26" ry="32" fill="' + K.ball('#b07a3a', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<path d="M0 12 V48 M-12 26 H12 M-8 38 H8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="26" r="3" fill="#fff"/>' +
      '<ellipse cx="0" cy="-6" rx="17" ry="18" fill="' + K.ball('#8a5a2a', { k: 0.4 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
      [[-5, -19], [5, -19], [-9, -15], [9, -15], [-3, -13], [3, -13], [-12, -20], [12, -20]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" fill="#111"/>'; }).join('')) +
    L(172, 106, 186, 64, 'csáp', 'middle') +
    L(152, 142, 140, 64, 'fej', 'middle') +
    L(112, 146, 96, 64, 'tor', 'middle') +
    L(46, 152, 40, 64, 'potroh', 'middle') +
    T(100, 226, '3 testrész · 6 láb · csáp', { s: 12.5, w: 700, c: '#2f6a2a' }) +
    T(300, 270, '2 testrész · 8 láb · nincs csáp', { s: 12.5, w: 700, c: '#a8401f' }) +
    L(306, 136, 356, 92, 'fejtor', 'start') +
    L(318, 200, 392, 224, 'potroh', 'end') +
    L(292, 122, 250, 60, '8 egyszerű szem', 'middle') +
    L(215, 106, 214, 236, '8 láb', 'start'),
    'Összehasonlítás: a hangya rovar (3 testrész, 6 láb, csáp), a keresztes pók nem rovar (2 testrész, 8 láb, nincs csáp)');

  /* ---------- 3. Teljes átalakulás (fecskefarkú lepke) ---------- */
  function cyc(a1, a2) { var r = 98, cx = 200, cy = 152, t1 = a1 * Math.PI / 180, t2 = a2 * Math.PI / 180; var x2 = cx + r * Math.cos(t2), y2 = cy + r * Math.sin(t2) * 0.9; return '<path d="M' + f1(cx + r * Math.cos(t1)) + ' ' + f1(cy + r * Math.sin(t1) * 0.9) + ' A' + r + ' ' + f1(r * 0.9) + ' 0 0 1 ' + f1(x2) + ' ' + f1(y2) + '" fill="none" stroke="#8a6a3a" stroke-width="3" stroke-dasharray="7 5"/>' + arr(f1(cx + r * Math.cos(t2 - 0.12)), f1(cy + r * Math.sin(t2 - 0.12) * 0.9), f1(x2), f1(y2), '#8a6a3a', 3); }
  var p3 = K.svg(paper('#f4f6ea') +
    cyc(-62, -28) + cyc(28, 62) + cyc(118, 152) + cyc(208, 242) +
    /* 1. pete a levélen */
    leaf(150, 62, 250, 40, 22, '#7ab85a') + [[188, 46], [198, 50], [208, 44], [194, 40]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.2" fill="' + K.ball('#f6e27a', { k: 0.5 }) + '" stroke="' + INK + '" stroke-width="1"/>'; }).join('') +
    /* 2. hernyó egy száron */
    '<path d="M290 168 C320 162 350 166 386 158" fill="none" stroke="#5f8a3a" stroke-width="5" stroke-linecap="round"/>' + caterpillar(290, 164, 0.95) +
    /* 3. báb */
    '<path d="M168 286 C180 240 210 220 236 210" fill="none" stroke="#6a4a2a" stroke-width="5" stroke-linecap="round"/>' +
    P('M200 226 C212 222 222 232 222 246 C222 262 214 272 206 276 C198 270 190 258 190 244 C190 234 194 228 200 226 Z', K.grad('l', ['#cfe6a0', '#8aba5a', '#5f8a3a'], { x1: 0, y1: 0, x2: 1, y2: 0 }), 1.4) +
    '<path d="M196 236 C204 240 212 240 220 236 M198 252 L214 254" fill="none" stroke="#4a6a2a" stroke-width="1"/><path d="M198 228 C204 218 214 216 222 220" fill="none" stroke="#e8e0c8" stroke-width="1.4"/>' +
    /* 4. lepke */
    butterfly(70, 140, 0.72, -8) +
    T(200, 22, '1. pete', { w: 700 }) + T(340, 132, '2. hernyó', { w: 700 }) + T(260, 290, '3. báb', { w: 700 }) + T(70, 214, '4. lepke', { w: 700 }) +
    L(208, 44, 250, 70, 'apró peték\na tápnövényen', 'start') +
    L(330, 156, 336, 196, 'eszik és nő,\ntöbbször vedlik', 'middle') +
    L(220, 250, 300, 262, 'kemény burok:\nbelül átalakul', 'start') +
    L(194, 228, 120, 250, 'selyemöv', 'end') +
    L(98, 120, 56, 78, 'szárny\npikkelyekkel', 'middle'),
    'A fecskefarkú lepke teljes átalakulása körben: pete, hernyó, báb, kifejlett lepke');

  /* ---------- 4. Szitakötő: átalakulás báb nélkül ---------- */
  function larva(x, y, s, r) {
    return G(x, y, s, r, '<g stroke-width="' + f1(1.2 / s) + '">' + mirror(leg([[-6, -4], [-18, -12], [-24, -4]], 2.4, '#4a4a2a', s) + leg([[-6, 4], [-18, 8], [-22, 18]], 2.4, '#4a4a2a', s) + leg([[-6, 10], [-16, 22], [-18, 34]], 2.4, '#4a4a2a', s)) +
      '<path d="M0 6 C14 10 14 40 6 50 L0 54 L-6 50 C-14 40 -14 10 0 6 Z" fill="' + K.grad('l', ['#a8a06a', '#6a6a3a']) + '" stroke="' + INK + '"/>' +
      '<path d="M-10 20 H10 M-11 30 H11 M-9 40 H9" stroke="#4a4a2a" stroke-width="1"/>' +
      '<ellipse cx="0" cy="0" rx="10" ry="10" fill="' + K.ball('#8a8a52') + '" stroke="' + INK + '"/><path d="M-6 -4 L-4 6 M6 -4 L4 6" stroke="#5a5a30" stroke-width="2"/>' +
      '<ellipse cx="0" cy="-12" rx="11" ry="8" fill="' + K.ball('#8a8a52') + '" stroke="' + INK + '"/><circle cx="-8" cy="-15" r="4.2" fill="' + K.ball('#5a6a3a') + '" stroke="' + INK + '"/><circle cx="8" cy="-15" r="4.2" fill="' + K.ball('#5a6a3a') + '" stroke="' + INK + '"/></g>');
  }
  var p4 = K.svg(K.sky('#d8eef9', '#eef8f2') +
    '<rect x="0" y="150" width="400" height="150" fill="' + K.grad('l', ['#8fc6e6', '#3f7fae']) + '"/>' +
    '<path d="M0 150 q12 -4 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="#fff" stroke-width="1.6" opacity=".8"/>' +
    '<path d="M0 282 C80 274 160 286 240 278 C320 272 360 282 400 276 L400 300 L0 300 Z" fill="#a8906a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M150 300 C152 220 156 120 160 40" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M150 300 C152 220 156 120 160 40" fill="none" stroke="#8ab45a" stroke-width="4.5" stroke-linecap="round"/>' +
    '<path d="M200 300 C204 230 210 160 220 90" fill="none" stroke="' + INK + '" stroke-width="6"/><path d="M200 300 C204 230 210 160 220 90" fill="none" stroke="#9cc26a" stroke-width="3.5"/>' +
    leaf(158, 80, 122, 30, 6, '#7aa84a') + leaf(206, 180, 240, 120, 6, '#7aa84a') +
    larva(88, 236, 1.2, 160) +
    larva(155, 120, 0.95, 0).replace('<g transform', '<g opacity=".55" transform') +
    '<path d="M70 262 C76 254 84 250 92 252" fill="none" stroke="#fff" stroke-width="1.4" opacity=".7"/>' +
    [[60, 214], [110, 260], [74, 196]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.5" fill="none" stroke="#fff" stroke-width="1" opacity=".8"/>'; }).join('') +
    dragonfly(300, 80, 0.95, 70, '#2f8fb0') +
    [[260, 274], [268, 270], [276, 276]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="3" ry="2" fill="#f6e27a" stroke="' + INK + '" stroke-width=".8"/>'; }).join('') +
    T(36, 24, 'pete → lárva → kifejlett szitakötő (nincs báb!)', { a: 'start', w: 700, s: 12 }) +
    L(268, 272, 300, 252, 'peték', 'start') +
    L(98, 220, 40, 172, 'lárva: évekig a vízben él', 'start') +
    L(155, 108, 92, 84, 'levedlett\nlárvabőr', 'end') +
    L(318, 64, 344, 140, 'kifejlett szitakötő', 'middle') +
    L(270, 70, 236, 54, '4 szárny', 'end') +
    L(212, 140, 250, 170, 'nád', 'start'),
    'A szitakötő átalakulása: peték a vízben, vízi lárva, levedlett lárvabőr a nádon és a kifejlett szitakötő');

  /* ---------- 5. Hogyan lélegzik? Sáska ---------- */
  var tr = '';
  [[100, 140], [124, 142], [148, 146], [172, 150], [196, 154], [220, 158], [244, 160]].forEach(function (p, i) {
    tr += '<path d="M' + p[0] + ' ' + p[1] + ' C' + (p[0] - 4) + ' ' + (p[1] - 18) + ' ' + (p[0] + 6) + ' ' + (p[1] - 30) + ' ' + (p[0] + 10) + ' 104 M' + p[0] + ' ' + p[1] + ' C' + (p[0] + 8) + ' ' + (p[1] - 8) + ' ' + (p[0] + 12) + ' ' + (p[1] - 2) + ' ' + (p[0] + 14) + ' ' + (p[1] + 6) + '" fill="none" stroke="#2f7fb8" stroke-width="1.6"/>';
  });
  var spir = [[100, 140], [124, 142], [148, 146], [172, 150], [196, 154], [220, 158], [244, 160], [282, 136]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="2.6" ry="3.4" fill="#1d1d1d" stroke="#fff" stroke-width=".8"/>'; }).join('');
  var BODY = 'M56 130 C70 112 120 100 200 100 C240 101 280 104 304 108 L304 156 C270 172 220 176 170 168 C120 160 72 148 56 130 Z';
  var p5 = K.svg(paper('#f1f5e8') +
    '<rect x="0" y="250" width="400" height="50" fill="' + K.grad('l', ['#c9b48a', '#a8906a']) + '"/>' +
    leg([[250, 160], [262, 200], [250, 248], [262, 250]], 4, '#6a8a3a') + leg([[276, 160], [296, 210], [300, 248], [310, 250]], 4, '#6a8a3a') +
    P('M86 132 C140 154 200 160 254 150 C262 148 270 154 264 160 C210 176 140 172 84 146 Z', K.grad('l', ['#d8b878', '#a8885a']), 1.4) +
    P(BODY, K.grad('l', ['#c6dc8a', '#8ab45a', '#5f8a3a']), 1.8) +
    '<path d="M100 104 V160 M124 102 V164 M148 101 V168 M172 101 V170 M196 102 V172 M220 103 V172 M244 104 V170" stroke="#4a6a2a" stroke-width="1" opacity=".6"/>' +
    '<path d="M266 100 L270 160" stroke="#4a6a2a" stroke-width="1.2"/>' +
    P('M100 120 C130 96 190 100 236 112 C190 112 140 116 100 128 Z', K.grad('l', ['#e2d8a8', '#b8aa72']), 1.2) +
    P('M300 104 C320 92 348 96 356 116 C362 134 352 156 334 160 C318 162 306 156 304 140 Z', K.ball('#a8c86a', { k: 0.3 }), 1.8) +
    '<ellipse cx="332" cy="114" rx="9" ry="12" fill="' + K.ball('#6a5a3a', { k: 0.5 }) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M336 104 C346 80 360 66 380 58" fill="none" stroke="' + INK + '" stroke-width="2.4"/>' +
    P('M350 152 L356 166 L346 164 Z', '#7a6a3a', 1) +
    '<path d="M104 104 C140 60 220 50 300 108" fill="none" stroke="' + INK + '" stroke-width="0" />' +
    P('M116 94 C124 150 136 200 144 246 L153 246 C145 200 133 150 125 90 Z', '#7aa04a', 1.4) +
    '<path d="M144 246 l-9 3 M150 246 l4 3" stroke="' + INK + '" stroke-width="1.6"/>' +
    P('M256 152 C246 120 190 92 128 82 C112 80 108 96 120 99 C170 112 222 136 240 158 Z', K.grad('l', ['#c6e08a', '#6a9a3a']), 1.6) +
    '<path d="M240 142 C210 120 170 100 130 90 M226 130 l-8 6 M206 118 l-8 6 M186 108 l-8 6 M166 100 l-8 6" fill="none" stroke="#4a6a2a" stroke-width="1"/>' +
    leg([[312, 156], [320, 196], [312, 248], [322, 250]], 3.4, '#7aa04a') +
    tr + spir +
    '<ellipse cx="94" cy="126" rx="6" ry="8" fill="#e8e0c8" stroke="' + INK + '" stroke-width="1.2"/>' +
    L(124, 142, 166, 214, 'légzőnyílások\n(a test oldalán)', 'middle') +
    L(168, 122, 150, 46, 'légcsövek: a levegőt\nminden sejthez viszik', 'middle') +
    L(196, 112, 250, 40, 'ugróláb', 'middle') +
    L(334, 118, 370, 190, 'összetett\nszem', 'middle') +
    L(370, 62, 366, 24, 'rövid csáp', 'middle') +
    L(94, 126, 46, 214, 'hallószerv\n(dobhártya)', 'middle') +
    L(150, 112, 70, 64, 'szárny', 'end'),
    'Sáska oldalnézetben: a test oldalán légzőnyílások, belül elágazó légcsövek; ugróláb, összetett szem, rövid csáp, hallószerv');

  /* ---------- 6. A méhek lépe ---------- */
  function hexPts(cx, cy, r) { var p = [], i, a; for (i = 0; i < 6; i++) { a = Math.PI / 3 * i + Math.PI / 6; p.push(f1(cx + r * Math.cos(a)) + ',' + f1(cy + r * Math.sin(a))); } return p.join(' '); }
  var comb = '', cr = 17, colW = cr * Math.sqrt(3), cells = {}, ci, cj;
  var content = function (i, j) {
    if (j <= 1 && i >= 6) return 'mez';
    if (j <= 1 && i < 6) return i < 3 ? 'fedmez' : 'mez';
    if (j === 2 && i > 7) return 'por';
    if (i >= 2 && i <= 5 && j >= 3 && j <= 5) return 'fedfias';
    if (i >= 6 && i <= 8 && j >= 3 && j <= 5) return 'larva';
    if (j >= 3 && i > 8) return 'pete';
    if (i < 2 && j >= 3) return 'por';
    return 'ures';
  };
  for (cj = 0; cj < 7; cj++) for (ci = 0; ci < 12; ci++) {
    var hx = 12 + ci * colW + (cj % 2) * colW / 2, hy = 40 + cj * cr * 1.5, kind = content(ci, cj);
    cells[ci + ',' + cj] = [hx, hy];
    comb += '<polygon points="' + hexPts(hx, hy, cr) + '" fill="' + K.grad('l', ['#f7e0a0', '#e8bf62']) + '" stroke="#a8782a" stroke-width="1.6"/>';
    if (kind === 'mez') comb += '<polygon points="' + hexPts(hx, hy, cr - 4) + '" fill="' + K.grad('r', ['#ffe9a0', '#f2a81a', '#c97a10'], { cx: 0.4, cy: 0.35 }) + '" stroke="#a86a10" stroke-width=".8"/><circle cx="' + f1(hx - 4) + '" cy="' + f1(hy - 4) + '" r="2.4" fill="#fff" opacity=".6"/>';
    else if (kind === 'fedmez') comb += '<polygon points="' + hexPts(hx, hy, cr - 3) + '" fill="' + K.grad('l', ['#fffbe8', '#efe2b8']) + '" stroke="#b8a070" stroke-width=".8"/>';
    else if (kind === 'fedfias') comb += '<polygon points="' + hexPts(hx, hy, cr - 3) + '" fill="' + K.grad('r', ['#e8c27a', '#c08a3a']) + '" stroke="#8a5a20" stroke-width=".8"/>';
    else if (kind === 'por') comb += '<polygon points="' + hexPts(hx, hy, cr - 4) + '" fill="' + K.pat('dots', '#b8501a', { op: 1, s: 0.5 }) + '"/><polygon points="' + hexPts(hx, hy, cr - 4) + '" fill="#f08a2a" opacity=".55"/>';
    else if (kind === 'larva') comb += '<polygon points="' + hexPts(hx, hy, cr - 4) + '" fill="#fff6e0"/><path d="M' + f1(hx + 6) + ' ' + f1(hy - 2) + ' A7 7 0 1 1 ' + f1(hx - 1) + ' ' + f1(hy - 7) + '" fill="none" stroke="#2b2b2b" stroke-width="7"/><path d="M' + f1(hx + 6) + ' ' + f1(hy - 2) + ' A7 7 0 1 1 ' + f1(hx - 1) + ' ' + f1(hy - 7) + '" fill="none" stroke="#fffdf4" stroke-width="5"/>';
    else if (kind === 'pete') comb += '<polygon points="' + hexPts(hx, hy, cr - 4) + '" fill="#fff6e0"/><ellipse cx="' + f1(hx) + '" cy="' + f1(hy) + '" rx="1.6" ry="4.5" fill="#ffffff" stroke="#6a5a4a" stroke-width=".8"/>';
    else comb += '<polygon points="' + hexPts(hx, hy, cr - 4) + '" fill="#d8a64a" opacity=".5"/>';
  }
  function C(i, j) { return cells[i + ',' + j]; }
  var p6 = K.svg('<rect width="400" height="300" fill="#e8c27a"/>' + comb +
    beeTop(92, 226, 0.36, -20, 'kiralyno') + beeTop(196, 210, 0.3, 30, 'here') + beeTop(316, 226, 0.27, 160) + beeTop(262, 236, 0.25, -60) + beeTop(140, 262, 0.25, 70) +
    L(C(10, 4)[0], C(10, 4)[1], 392, 184, 'pete', 'end') +
    L(C(7, 4)[0] + 3, C(7, 4)[1], 262, 190, 'lárva', 'start') +
    L(C(4, 3)[0], C(4, 3)[1], 30, 108, 'fedett sejt:\nbenne báb', 'start') +
    L(C(8, 0)[0], C(8, 0)[1], 300, 12, 'méz', 'start') +
    L(C(1, 0)[0], C(1, 0)[1], 30, 12, 'viaszfedél alatt méz', 'start') +
    L(C(10, 2)[0], C(10, 2)[1], 392, 112, 'virágpor', 'end') +
    L(92, 230, 40, 272, 'királynő', 'middle') +
    L(196, 200, 196, 272, 'here (hím)', 'middle') +
    L(318, 226, 360, 268, 'dolgozó', 'middle'),
    'A lép hatszögletű sejtjei: peték, lárvák, fedett báb, méz, virágpor; a királynő, egy here és dolgozó méhek');

  /* ---------- 7. Hogyan készül a méz? ---------- */
  var p7 = K.svg(paper('#f7f2e2') +
    '<path d="M70 300 C72 250 70 200 66 160" fill="none" stroke="#4f8a3a" stroke-width="5"/>' + leaf(68, 230, 24, 200, 12, '#6aa84f') +
    G(66, 140, 1, 0, '<path d="M-40 -10 C-46 -40 -20 -50 0 -36 C20 -50 46 -40 40 -10 C30 14 -30 14 -40 -10 Z" fill="' + K.grad('l', ['#ffb8d0', '#e86a98']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<path d="M-30 -6 C-20 6 20 6 30 -6 C20 16 -20 16 -30 -6 Z" fill="#d04a7a" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<path d="M-8 -14 L-10 -34 M0 -14 L0 -38 M8 -14 L10 -34" stroke="' + INK + '" stroke-width="1.2"/><circle cx="-10" cy="-36" r="3" fill="#ffb52e"/><circle cx="0" cy="-40" r="3" fill="#ffb52e"/><circle cx="10" cy="-36" r="3" fill="#ffb52e"/>' +
      '<ellipse cx="0" cy="-6" rx="9" ry="4" fill="#bfe6ff" stroke="' + INK + '" stroke-width="1"/>') +
    beeSide(40, 104, 0.95, { tongue: true, r: 20, pollen: true }) +
    arr(120, 120, 168, 120, '#8a6a3a', 3) +
    G(230, 104, 1.6, 0, '<ellipse cx="0" cy="0" rx="22" ry="16" fill="' + K.ball('#f2b233', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width=".9"/>' +
      '<ellipse cx="-4" cy="2" rx="9" ry="7" fill="' + K.grad('r', ['#fff3c0', '#ffc94a']) + '" stroke="' + INK + '" stroke-width=".8"/>' +
      '<path d="M-22 0 C-30 0 -32 2 -40 2 M22 0 L30 0" stroke="' + INK + '" stroke-width="1" fill="none"/>') +
    T(230, 148, 'mézgyomor', { s: 11 }) +
    arr(268, 120, 300, 150, '#8a6a3a', 3) +
    '<rect x="248" y="166" width="140" height="120" fill="' + K.grad('l', ['#f7e0a0', '#e0b050']) + '" stroke="#a8782a" stroke-width="2"/>' +
    [0, 1, 2].map(function (k) { var x = 262 + k * 44; return '<path d="M' + x + ' 200 L' + x + ' 278 L' + (x + 30) + ' 278 L' + (x + 30) + ' 200" fill="#fff6e0" stroke="#a8782a" stroke-width="2"/>' +
      '<rect x="' + (x + 2) + '" y="' + (k === 0 ? 232 : k === 1 ? 214 : 204) + '" width="26" height="' + (k === 0 ? 45 : k === 1 ? 63 : 73) + '" fill="' + K.grad('l', ['#ffd65a', '#d98a10']) + '"/>' + (k === 2 ? '<rect x="' + (x - 1) + '" y="198" width="32" height="7" rx="2" fill="#fffbe8" stroke="' + INK + '" stroke-width="1.2"/>' : ''); }).join('') +
    beeSide(292, 182, 0.75, { fan: true }) +
    '<path d="M248 214 C236 206 236 196 246 188 M240 230 C226 220 228 204 240 196" fill="none" stroke="#7fb3d8" stroke-width="1.6"/>' +
    L(76, 136, 40, 210, 'nektár: édes virágnedv', 'start') +
    L(64, 128, 104, 84, 'szívóka', 'start') +
    L(226, 104, 190, 64, 'a méh a nektárt a\nmézgyomrában viszi', 'middle') +
    L(286, 152, 340, 150, 'legyezés:\npárolog a víz', 'middle') +
    L(280, 240, 190, 236, 'sűrűsödő méz', 'end') +
    L(378, 200, 392, 180, 'viaszfedél', 'end'),
    'A mézkészítés: a méh szívókával nektárt szív, a mézgyomrában a kaptárba viszi, a sejtben szárnyával legyezve párologtatja, végül viasszal lezárja');

  /* ---------- 8. A hangyaboly ---------- */
  var tunnel = 'M196 70 C196 100 180 120 170 140 C160 160 120 168 100 190 M170 140 C200 156 240 150 270 170 C290 186 300 210 296 236 M200 160 C210 190 200 220 180 246 M100 190 C90 214 92 236 110 254';
  var p8 = K.svg(K.sky('#d8eef9', '#f2f8ef', [400, 70]) +
    '<rect y="70" width="400" height="230" fill="' + K.grad('l', ['#a8805a', '#7a5a40']) + '"/><rect y="70" width="400" height="230" fill="' + K.pat('sand', '#3a2414', { op: 0.35 }) + '"/>' +
    P('M120 72 C150 28 240 26 276 72 Z', K.grad('l', ['#c9a070', '#9a744c']), 1.6) + '<path d="M120 72 C150 28 240 26 276 72 Z" fill="' + K.pat('hatch', '#5a3a1a', { op: 0.4 }) + '"/>' +
    '<path d="M0 72 C60 68 100 74 120 72 M276 72 C320 70 360 74 400 70" fill="none" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M0 72 C60 68 100 74 120 72 M276 72 C320 70 360 74 400 70" fill="none" stroke="#5f9a3a" stroke-width="5" stroke-dasharray="2 3"/>' +
    '<path d="' + tunnel + '" fill="none" stroke="' + INK + '" stroke-width="15" stroke-linecap="round"/><path d="' + tunnel + '" fill="none" stroke="#3a2618" stroke-width="12" stroke-linecap="round"/>' +
    '<ellipse cx="300" cy="244" rx="46" ry="20" fill="#3a2618" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<ellipse cx="170" cy="252" rx="44" ry="18" fill="#3a2618" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<ellipse cx="96" cy="196" rx="40" ry="18" fill="#3a2618" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<ellipse cx="116" cy="262" rx="34" ry="16" fill="#3a2618" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<ellipse cx="290" cy="170" rx="40" ry="16" fill="#3a2618" stroke="' + INK + '" stroke-width="1.6"/>' +
    /* királynő + peték */
    ant(280, 254, 0.95, '#a8502a') + [[310, 250], [316, 246], [320, 252], [326, 248], [314, 254]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="2.2" ry="3" fill="#fffbe8" stroke="#6a5a4a" stroke-width=".6"/>'; }).join('') +
    /* lárvák */
    [[146, 254], [162, 258], [178, 252], [194, 258]].map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' a6 7 0 1 1 8 -2" fill="none" stroke="#fffbe8" stroke-width="5" stroke-linecap="round"/>'; }).join('') +
    /* bábok */
    [[78, 196], [92, 192], [106, 198], [118, 192]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="5" ry="8" fill="' + K.ball('#e8d8b0') + '" stroke="' + INK + '" stroke-width=".8"/>'; }).join('') +
    /* magraktár */
    [[100, 262], [108, 258], [116, 264], [124, 260], [132, 266], [112, 268], [104, 268]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="4" ry="2.6" fill="#d8b070" stroke="' + INK + '" stroke-width=".6"/>'; }).join('') +
    /* zöld levéldarab gombához helyett: dolgozók a járatokban */
    ant(176, 146, 0.45, '#b8602a', { r: 20 }) + ant(240, 160, 0.45, '#b8602a', { r: 10 }) + ant(196, 210, 0.45, '#b8602a', { r: 110 }) + ant(286, 176, 0.45, '#b8602a') +
    ant(330, 70, 0.55, '#7a3a1e', { load: '<ellipse cx="62" cy="-30" rx="6" ry="4" fill="#d8b070" stroke="#2b2b2b" stroke-width="1.5"/>' }) +
    L(200, 40, 250, 18, 'boly (földhalom)', 'start') +
    L(140, 160, 40, 120, 'járatok', 'start') +
    L(290, 246, 330, 280, 'királynő', 'start') +
    L(176, 254, 220, 286, 'lárvák', 'start') +
    L(92, 192, 26, 150, 'bábok', 'start') +
    L(116, 264, 40, 290, 'élelemraktár', 'start') +
    L(290, 168, 340, 140, 'dolgozók', 'start') +
    L(350, 64, 360, 100, 'élelmet hoz', 'middle'),
    'A hangyaboly metszete: járatok és kamrák, a királynő petékkel, lárvák, bábok, élelemraktár, dolgozók');

  /* ---------- 9. Szentjánosbogár ---------- */
  var glows = [[40, 120], [80, 80], [120, 150], [60, 200], [150, 100], [30, 250], [110, 230]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#e9ff7a" opacity=".25"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="#f6ffb0"/>'; }).join('');
  var p9 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#20294a', '#3a4a6a', '#4a5a5a']) + '"/>' +
    '<circle cx="150" cy="40" r="14" fill="#fffbe0" opacity=".9"/>' +
    '<path d="M0 270 C40 250 80 262 120 256 C150 252 170 262 190 258 L190 300 L0 300 Z" fill="#1d2a24"/>' +
    '<path d="M20 300 L24 250 M40 300 L36 240 M60 300 L64 256 M100 300 L96 246 M140 300 L146 252 M170 300 L166 248" stroke="#2f4a3a" stroke-width="3"/>' + glows +
    '<rect x="194" y="12" width="198" height="276" rx="12" fill="#fffdf5" stroke="' + INK + '" stroke-width="1.6"/>' +
    G(292, 150, 1.25, -8, '<g stroke-width="1.1">' +
      leg([[10, 18], [20, 34], [30, 40]], 2.2, '#3a2a20', 1.25) + leg([[-4, 20], [-6, 36], [-12, 44]], 2.2, '#3a2a20', 1.25) + leg([[-18, 20], [-30, 34], [-40, 40]], 2.2, '#3a2a20', 1.25) +
      '<ellipse cx="-48" cy="14" rx="28" ry="22" fill="#e9ff7a" opacity=".45"/>' +
      '<path d="M-30 4 C-48 4 -62 10 -62 18 C-62 26 -48 28 -30 26 Z" fill="' + K.grad('r', ['#ffffd0', '#e6ff5a', '#b8d42a']) + '" stroke="' + INK + '"/>' +
      '<path d="M-28 -6 C-48 -4 -58 4 -58 10" fill="none" stroke="' + INK + '"/>' +
      '<path d="M30 -2 C10 -14 -30 -14 -52 -2 C-40 8 -20 12 30 8 Z" fill="' + K.grad('l', ['#6a5a48', '#2f2620']) + '" stroke="' + INK + '"/>' +
      '<path d="M-48 -2 C-30 -6 0 -6 26 0" fill="none" stroke="#c9a860" stroke-width="1.6"/>' +
      '<path d="M26 -10 C42 -16 54 -6 52 4 C50 12 40 14 28 10 Z" fill="' + K.grad('l', ['#f6c0a0', '#d0705a']) + '" stroke="' + INK + '"/><ellipse cx="38" cy="-4" rx="5" ry="4" fill="#2a1a12"/>' +
      '<circle cx="54" cy="6" r="5" fill="#2a2020" stroke="' + INK + '"/><circle cx="56" cy="4" r="1.8" fill="#888"/>' +
      '<path d="M56 0 C64 -10 72 -16 82 -18 M54 -1 C60 -14 64 -24 70 -30" fill="none" stroke="' + INK + '" stroke-width="1.6"/></g>') +
    T(292, 36, 'Szentjánosbogár nagyítva', { w: 700, s: 12.5 }) +
    L(222, 168, 222, 240, 'világítószerv\na potroh végén', 'middle') +
    L(270, 144, 260, 82, 'szárnyfedő', 'middle') +
    L(338, 134, 344, 96, 'nyakpajzs', 'middle') +
    L(380, 125, 372, 60, 'csáp', 'middle') +
    L(310, 196, 330, 250, 'hat láb', 'start'),
    'Esti rét világító szentjánosbogarakkal, és egy szentjánosbogár nagyítva: világítószerv a potroh végén, szárnyfedő, nyakpajzs, csáp, lábak');

  /* ---------- 10. Rejtőzködés és utánzás ---------- */
  function wasp(x, y, s, fly) {
    var w = f1(1.3 / s);
    var abd = fly ? 'M0 10 C22 10 26 30 24 50 C22 66 12 74 0 76 C-12 74 -22 66 -24 50 C-26 30 -22 10 0 10 Z' : 'M0 18 C16 18 20 34 18 52 C16 68 8 78 0 82 C-8 78 -16 68 -18 52 C-20 34 -16 18 0 18 Z';
    var bands = fly ? [24, 40, 56] : [32, 48, 62];
    var wing = fly ? '<path d="M-14 -6 C-40 -14 -70 -4 -74 10 C-74 22 -48 22 -16 6 Z" fill="' + WING() + '" stroke="' + INK + '"/>'
      : '<path d="M-10 -8 C-26 -2 -36 30 -30 64 C-26 70 -20 66 -18 58 C-16 30 -12 8 -6 -2 Z" fill="' + K.grad('l', [[0, '#d8c8a0', 0.8], [1, '#b8a878', 0.6]]) + '" stroke="' + INK + '"/>';
    return G(x, y, s, 0, '<g stroke-width="' + w + '">' +
      mirror(leg([[-10, -6], [-26, -14], [-34, -4]], 2.2, '#d8a020', s) + leg([[-10, 2], [-30, 8], [-36, 22]], 2.2, '#d8a020', s) + leg([[-8, 8], [-26, 26], [-30, 44]], 2.2, '#d8a020', s)) +
      (fly ? '' : '<ellipse cx="0" cy="13" rx="3" ry="6" fill="#1d1d1d"/>') +
      '<path d="' + abd + '" fill="' + K.grad('l', ['#ffe05a', '#f2b81a']) + '" stroke="' + INK + '"/>' +
      bands.map(function (b, i) { var hw = [17, 18, 12][i] * (fly ? 1.25 : 1); return '<path d="M' + f1(-hw) + ' ' + b + ' Q0 ' + (b + 6) + ' ' + f1(hw) + ' ' + b + '" fill="none" stroke="#1d1d1d" stroke-width="' + (fly ? 6 : 5) + '"/>'; }).join('') +
      '<path d="' + abd + '" fill="none" stroke="' + INK + '"/>' +
      (fly ? '' : '<path d="M-2 80 L0 88 L2 80 Z" fill="#1d1d1d"/>') +
      '<ellipse cx="0" cy="0" rx="14" ry="13" fill="' + K.ball(fly ? '#4a4030' : '#2a2420') + '" stroke="' + INK + '"/>' +
      (fly ? '' : '<path d="M-6 -8 L6 -8 M-8 4 L8 4" stroke="#f2c81a" stroke-width="2.4"/>') +
      '<ellipse cx="0" cy="-20" rx="' + (fly ? 15 : 12) + '" ry="10" fill="' + K.ball(fly ? '#e8c84a' : '#f2c81a') + '" stroke="' + INK + '"/>' +
      (fly ? '<path d="M-15 -20 C-16 -34 -2 -34 0 -28 C2 -34 16 -34 15 -20 C14 -12 4 -12 0 -16 C-4 -12 -14 -12 -15 -20 Z" fill="' + K.ball('#8a2a1a', { k: 0.4 }) + '" stroke="' + INK + '"/><path d="M-2 -30 L-4 -36 M2 -30 L4 -36" stroke="' + INK + '" stroke-width="1.6"/>'
        : '<ellipse cx="-9" cy="-22" rx="4" ry="7" fill="#1d1d1d"/><ellipse cx="9" cy="-22" rx="4" ry="7" fill="#1d1d1d"/><path d="M-4 -28 C-10 -42 -18 -50 -26 -52 M4 -28 C10 -42 18 -50 26 -52" fill="none" stroke="' + INK + '" stroke-width="2.4"/>') +
      mirror(wing) + '</g>');
  }
  var p10 = K.svg(paper('#f1f4e8') +
    '<line x1="140" y1="14" x2="140" y2="290" stroke="#b9b39a" stroke-width="1.5" stroke-dasharray="6 5"/>' +
    T(70, 24, 'Botsáska', { w: 700 }) + T(270, 24, 'Ki szúr? Ki nem?', { w: 700 }) +
    '<path d="M20 290 L40 200 L52 150 L60 60 M40 200 L94 170 L120 120 M52 150 L20 110" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><path d="M20 290 L40 200 L52 150 L60 60 M40 200 L94 170 L120 120 M52 150 L20 110" fill="none" stroke="#9a7a4a" stroke-width="6.5" stroke-linecap="round"/>' +
    '<path d="M62 232 L74 198 L84 168 L94 124 L100 98" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M62 232 L74 198 L84 168 L94 124 L100 98" fill="none" stroke="#a88a5a" stroke-width="4.5" stroke-linecap="round"/>' +
    '<path d="M86 160 L108 150 L120 160 M88 150 L104 132 L124 132 M92 128 L114 112 L118 92 M80 178 L60 168 L50 176 M84 160 L64 146 L58 132 M94 116 L76 104 L72 88 M100 98 L106 74 L116 60 M98 98 L92 74 L88 60" fill="none" stroke="#7a5a3a" stroke-width="2"/>' +
    wasp(210, 120, 1.2, false) + wasp(330, 120, 1.2, true) +
    T(210, 236, 'Darázs', { w: 700 }) + T(210, 252, 'van fullánkja', { s: 11 }) +
    T(330, 236, 'Zengőlégy', { w: 700 }) + T(330, 252, 'ártalmatlan, csak utánozza', { s: 11 }) +
    L(96, 110, 70, 270, 'a botsáska ágnak\nlátszik', 'middle') +
    L(222, 74, 242, 44, 'hosszú csáp', 'start') +
    L(196, 140, 160, 182, '2 pár szárny', 'middle') +
    L(210, 205, 254, 214, 'fullánk', 'start') +
    L(344, 94, 364, 44, 'nagy szem,\nkis csáp', 'middle') +
    L(266, 132, 292, 184, '1 pár szárny', 'start'),
    'Rejtőzködés és utánzás: botsáska az ágon, valamint a darázs és az ártalmatlan, darázsnak öltözött zengőlégy összehasonlítása');

  /* ---------- 11. Beporzás ---------- */
  function sideFlower(x, y, s) {
    return G(x, y, s, 0, '<path d="M0 0 C0 40 -2 80 0 120" fill="none" stroke="#4f8a3a" stroke-width="5"/>' +
      '<path d="M-36 -40 C-60 -70 -30 -96 -6 -70 Z M36 -40 C60 -70 30 -96 6 -70 Z" fill="' + K.grad('l', ['#ffb8d0', '#e86a98']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<path d="M-44 -30 C-60 -10 -30 6 0 0 C30 6 60 -10 44 -30 C30 -40 -30 -40 -44 -30 Z" fill="' + K.grad('l', ['#ffcce0', '#f08ab0']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
      '<path d="M-14 -4 C-14 -20 -6 -26 0 -26 C6 -26 14 -20 14 -4 C14 4 -14 4 -14 -4 Z" fill="' + K.grad('l', ['#d8f0a0', '#8ab45a']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
      '<path d="M0 -26 L0 -62" stroke="#6a8a3a" stroke-width="3"/><ellipse cx="0" cy="-64" rx="6" ry="3.5" fill="#9ad05a" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<path d="M-10 -22 L-26 -58 M10 -22 L26 -58" stroke="#e8d8a0" stroke-width="2.2"/><ellipse cx="-27" cy="-60" rx="5" ry="7" fill="#ffb52e" stroke="' + INK + '" stroke-width="1.2"/><ellipse cx="27" cy="-60" rx="5" ry="7" fill="#ffb52e" stroke="' + INK + '" stroke-width="1.2"/>');
  }
  var p11 = K.svg(K.sky('#e2f2fb', '#f6fbef') +
    K.ground(268, { c: '#9cc874', pat: 'grass' }) +
    sideFlower(90, 168, 1) + sideFlower(310, 168, 1) +
    beeSide(186, 72, 0.9, { pollen: true }) +
    [[176, 84], [182, 92], [192, 88], [200, 94], [168, 92]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="#ffb52e" stroke="' + INK + '" stroke-width=".6"/>'; }).join('') +
    '<path d="M100 104 C130 60 150 52 176 66" fill="none" stroke="#c98a1a" stroke-width="2" stroke-dasharray="5 4"/>' +
    '<path d="M226 76 C260 70 290 80 304 98" fill="none" stroke="#c98a1a" stroke-width="2" stroke-dasharray="5 4"/>' + arr(296, 88, 306, 100, '#c98a1a', 2) +
    [[306, 102], [312, 100]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="#ffb52e" stroke="' + INK + '" stroke-width=".6"/>'; }).join('') +
    G(350, 238, 1, 0, '<circle cx="0" cy="0" r="16" fill="' + K.ball('#d9302a') + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M0 -14 C2 -24 6 -28 10 -30" fill="none" stroke="#5a3a1a" stroke-width="2"/><path d="M4 -24 C12 -32 20 -28 22 -22 C14 -20 8 -20 4 -24 Z" fill="#6aa84f" stroke="' + INK + '" stroke-width="1"/>') +
    L(63, 108, 24, 70, 'porzó:\nvirágpor', 'middle') +
    L(310, 104, 352, 70, 'bibe: ide kell\njutnia a pornak', 'middle') +
    L(176, 86, 140, 120, 'virágpor a\nméh szőrén', 'middle') +
    L(90, 152, 150, 196, 'nektár a virág\nmélyén', 'start') +
    L(346, 250, 300, 276, 'termés lesz belőle', 'middle'),
    'Beporzás: a méh az egyik virág porzóiról a virágport a szőrén átviszi a másik virág bibéjére; ebből termés fejlődik');

  /* ---------- 12. Rekorderek: levélvágó hangya ---------- */
  var p12 = K.svg(paper('#f3f6ea') +
    '<rect x="0" y="236" width="400" height="64" fill="' + K.grad('l', ['#c9b48a', '#a8906a']) + '"/>' +
    ant(120, 236, 1.8, '#a8502a', { load: '<path d="M44 -32 L56 -60 C60 -80 76 -100 96 -104 C106 -94 112 -74 116 -58 C100 -48 70 -40 50 -30 Z" fill="' + K.grad('l', ['#8acb5a', '#4f8a3a']) + '" stroke="#2b2b2b" stroke-width=".7"/><path d="M52 -32 L88 -78" stroke="#3f6a2a" stroke-width=".6"/>' }) +
    L(264, 110, 330, 40, 'levéldarab: sokkal\nnehezebb a hangyánál', 'middle') +
    L(216, 206, 250, 262, 'erős rágó', 'start') +
    T(200, 280, 'Levélvágó hangya', { w: 700 }),
    'Levélvágó hangya cipel egy nagy levéldarabot');

  S.addFuzet({
    id: 'rovarok',
    order: 10,
    title: 'Rovarok világa',
    icon: '🐞',
    color: '#3d7a34',
    blurb: 'Hat láb, három testrész és rengeteg meglepetés: ismerd meg a méheket, hangyákat, lepkéket és társaikat!',
    cover: cover,
    links: [
      { href: '#/lecke/bio-alap/allatok', label: '🐾 Az állatok – biológia alapok' },
      { href: '#/lecke/termeszet/allatok', label: '🌿 Az állatok – természetismeret' },
      { href: '#/fuzetek/allatok', label: '🦁 Füzet: Állatok világa' },
      { href: '#/fuzetek/novenyek', label: '🌱 Füzet: Növények titkai' }
    ],
    pages: [
      {
        type: 'abra', title: 'Milyen egy rovar teste?',
        art: p1, caption: 'A mézelő méh teste: fej, tor, potroh – mint minden rovarnál.',
        text: [
          'Minden kifejlett rovar teste **három részből** áll: **fej**, **tor** és **potroh**. A torhoz kapcsolódik a **hat láb** és – a legtöbb rovarnál – a **két pár szárny**.',
          'A rovaroknak nincs belső csontvázuk. Testüket kemény **külső váz** védi, mint egy páncél. Ezért nőni csak úgy tudnak, ha időnként levedlik a régi „páncéljukat”.'
        ],
        extra: 'A külső váz fő anyaga a kitin. A rovarok az ízeltlábúak törzsébe tartoznak, csakúgy, mint a pókok, a rákok és a százlábúak.'
      },
      {
        type: 'kerdes', title: 'Rovar-e a pók?',
        text: [
          'Nem! A pók **pókszabású**, nem rovar. Számold meg a lábait: a póknak **nyolc** lába van, a rovarnak csak **hat**.',
          'A pók teste **két részből** áll (fejtor és potroh), és nincs csápja. A legtöbb póknak nyolc egyszerű szeme van.',
          'A pók hálót sző, és rovarokat zsákmányol – így a kertben sok kártevőtől megszabadít minket.'
        ],
        art: p2, caption: 'Hangya és keresztes pók: számold meg a lábakat és a testrészeket!',
        tudtad: 'A pókselyem az anyagához képest nagyon erős: egy ugyanolyan vastag acélszálnál is nehezebb elszakítani.'
      },
      {
        type: 'abra', title: 'Hogyan lesz a hernyóból lepke?',
        art: p3, caption: 'A teljes átalakulás négy lépése a fecskefarkú lepkénél.',
        text: [
          'A lepke **petéből** kel ki, de nem lepkeként, hanem **hernyóként**. A hernyó egész nap eszik, nő, és többször levedlik.',
          'Aztán **bábbá** alakul. A báb kemény burka alatt a test szinte teljesen átrendeződik. Végül kibújik belőle a szárnyas **lepke**. Ezt hívjuk **teljes átalakulásnak**.'
        ],
        extra: 'Teljes átalakulással fejlődnek például a lepkék, a bogarak, a legyek és a hártyásszárnyúak (méhek, darazsak, hangyák) is. A lárva és a kifejlett állat így nem versenyez egymással ugyanazért az élelemért.'
      },
      {
        type: 'kerdes', title: 'Van, akinek nincs bábja?',
        text: [
          'Igen! A **szitakötő**, a **sáska** vagy a **szöcske** átalakulása **bábállapot nélküli**. A petéből kikelő lárva már hasonlít a szüleire, csak kisebb, és nincs még szárnya.',
          'A szitakötő lárvája a **vízben** él, akár éveken át, és ügyes vadász. Amikor eljön az ideje, felmászik egy nádszálra, utoljára levedlik, és kibontja a szárnyait.'
        ],
        art: p4, caption: 'A szitakötő a vízben nő fel; a nádon marad utána az üres lárvabőr.',
        tudtad: 'A szitakötő négy szárnyát egymástól függetlenül tudja mozgatni, ezért egy helyben lebegni, sőt hátrafelé repülni is tud.'
      },
      {
        type: 'kerdes', title: 'Hogyan lélegzik egy rovar?',
        text: [
          'A rovaroknak **nincs tüdejük**. A testük oldalán apró lyukak sorakoznak: ezek a **légzőnyílások**.',
          'A légzőnyílásokból vékony, elágazó csövek, a **légcsövek** indulnak. Ezek a levegőt egyenesen a test minden részéhez elviszik – a rovar vérének ezért nem kell oxigént szállítania.',
          'Ez a módszer csak kis testben működik jól. Ezért nincsenek ma ember nagyságú rovarok.'
        ],
        art: p5, caption: 'Egy sáska oldalról: a kék vonalak a légcsövek, a fekete pöttyök a légzőnyílások.',
        tudtad: 'A sáskák hallószerve a potrohuk elején, a szöcskéké pedig az első lábukon van!'
      },
      {
        type: 'abra', title: 'A méhek lépe',
        art: p6, caption: 'A viaszból épített hatszögletű sejtekben laknak a fiókák és tárolják a mézet.',
        text: [
          'Egy méhcsaládban egyetlen **királynő** él, aki petéket rak, nyáron több tízezer **dolgozó** és néhány száz **here** (hím). A dolgozók építik a lépet, gondozzák a fiókákat és gyűjtik az élelmet.',
          'A lép sejtjei **hatszögletűek**: így a legkevesebb viaszból a legtöbb hely jut, és nem marad rés a sejtek között.'
        ],
        tudtad: 'Egy erős méhcsaládban nyáron akár 60 000 méh is él egyetlen kaptárban.'
      },
      {
        type: 'kerdes', title: 'Hogyan készül a méz?',
        text: [
          'A méh a szívókájával **nektárt** szív a virágokból, és a **mézgyomrában** a kaptárba viszi. Ott átadja a többi méhnek, akik tovább dolgozzák.',
          'A nektár még nagyon vizes. A méhek a sejtekbe teszik, és a **szárnyukkal legyeznek**, hogy a víz elpárologjon. Közben a nektár cukrai is átalakulnak.',
          'Amikor a méz elég sűrű, a méhek a sejtet **viaszfedéllel** lezárják. Ez a téli éléskamra.'
        ],
        art: p7, caption: 'Virágból a kaptárba: nektár → mézgyomor → legyezés → lezárt méz.',
        tudtad: 'A jól lezárt méz nagyon sokáig eláll, mert túl tömény ahhoz, hogy a baktériumok és a penész megélhessen benne.'
      },
      {
        type: 'kerdes', title: 'Mi van egy hangyabolyban?',
        text: [
          'A hangyaboly egy föld alatti város! Járatok kötik össze a kamrákat: van, ahol a **királynő** petéket rak, van, ahol a **lárvákat** és a **bábokat** gondozzák, és van **élelemraktár** is.',
          'A dolgozók mind nőstények. Van, aki takarít, van, aki őrzi a bejáratot, és van, aki élelmet keres.',
          'A hangyák a fejükkel, a csápjukkal és illatanyagokkal „beszélgetnek”, és együtt olyan nagy munkát is elvégeznek, amire egyedül sosem lennének képesek.'
        ],
        art: p8, caption: 'Egy hangyaboly metszete. A valódi bolyban sokkal több kamra és járat van.',
        tudtad: 'Egy hangya a saját testtömegének sokszorosát is meg tudja emelni és cipelni.'
      },
      {
        type: 'kerdes', title: 'Miért világít a szentjánosbogár?',
        text: [
          'A szentjánosbogár potrohának végén **világítószerv** van. Benne egy különleges anyag, a **luciferin** oxigénnel lép reakcióba, és ettől fény keletkezik.',
          'Ez **hideg fény**: szinte egyáltalán nem melegszik, nem úgy, mint egy régi villanykörte.',
          'A bogarak a villogással üzennek egymásnak: így találnak párt a nyári éjszakákban.'
        ],
        art: p9, caption: 'Nyáresti rét és egy szentjánosbogár nagyítva.',
        tudtad: 'Magyarországon a nőstény kis szentjánosbogár nem tud repülni: a fűben ülve világít, és a repülő hímek keresik meg.'
      },
      {
        type: 'kerdes', title: 'Hogyan bújnak el a rovarok?',
        text: [
          'Sok rovar **rejtőzködik**: a botsáska száraz ágnak, mások falevélnek vagy fakéregnek látszanak. Ha nem mozdulnak, a madarak egyszerűen nem veszik észre őket.',
          'Mások épp ellenkezőleg: feltűnő **figyelmeztető színeket** viselnek. A sárga-fekete csíkok azt üzenik: „vigyázz, szúrok!”',
          'Az ártalmatlan **zengőlégy** pedig **utánozza** a darazsat. Nincs fullánkja, de a madarak inkább elkerülik.'
        ],
        art: p10, caption: 'Botsáska az ágon, és a darázs meg az ártalmatlan zengőlégy.',
        tudtad: 'A zengőlegyet könnyű felismerni: egy helyben lebeg a levegőben, mint egy kis helikopter – a darázs erre nem képes.'
      },
      {
        type: 'kerdes', title: 'Miért fontosak a rovarok?',
        text: [
          'A méhek, poszméhek, lepkék és más rovarok **beporozzák** a virágokat: a virágport az egyik virágról a másikra viszik. Csak így lesz a virágból **termés** – alma, cseresznye, uborka.',
          'A világ fontos élelmiszernövényeinek nagyjából **háromnegyede** hasznát veszi a beporzóknak.',
          'A rovarok ezenkívül lebontják az elhalt növényeket és állatokat, és sok madár, béka és hal táplálékai.'
        ],
        art: p11, caption: 'A méh szőrén a virágpor egyik virágról a másikra jut.',
        tudtad: 'Segíthetsz a beporzóknak: ültess virágokat, és hagyj a kertben egy kis vadvirágos sarkot!'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🐜', t: 'A tudósok eddig kb. **egymillió** rovarfajt írtak le – ez több, mint az összes többi ismert állatfaj együttvéve. És még sok ismeretlen faj vár felfedezésre.' },
          { icon: '🐝', t: 'A mézelő méh szárnya másodpercenként kb. **230-szor** csap le – ettől a jellegzetes zümmögés.' },
          { icon: '🦋', t: 'Az amerikai **pompás királylepke** ősszel több ezer kilométert repül Mexikóig. Az utat oda-vissza több nemzedék teszi meg.' },
          { icon: '🪲', t: 'Kb. 300 millió éve élt a **Meganeura** nevű ősi rovar, amelynek szárnyfesztávolsága elérte a 70 cm-t.' }
        ],
        art: p12
      }
    ],
    quiz: [
      { q: 'Hány lába van egy kifejlett rovarnak?', options: ['4', '6', '8', '10'], answer: 1, explain: 'Minden kifejlett rovarnak 6 lába van, 3 pár.' },
      { q: 'A felsorolt állatok közül melyik NEM rovar?', options: ['Méh', 'Katica', 'Keresztes pók', 'Hangya'], answer: 2, explain: 'A póknak 8 lába és 2 testrésze van – ő pókszabású, nem rovar.' },
      { q: 'Mi a helyes sorrend a lepke teljes átalakulásában?', options: ['pete → hernyó → báb → lepke', 'pete → báb → hernyó → lepke', 'hernyó → pete → báb → lepke', 'báb → pete → hernyó → lepke'], answer: 0, explain: 'A petéből hernyó kel ki, ebből báb lesz, a bábból bújik elő a lepke.' },
      { q: 'Min keresztül jut a levegő a rovar testébe?', options: ['A tüdején', 'A kopoltyúján', 'A test oldalán lévő légzőnyílásokon', 'A csápjain'], answer: 2, explain: 'A légzőnyílásokból légcsövek viszik a levegőt a test minden részébe.' },
      { q: 'Mit szív ki a méh a virágból, amiből aztán mézet készít?', options: ['Virágport', 'Nektárt', 'Gyantát', 'Harmatot'], answer: 1, explain: 'A mézet a virágok édes nektárjából készítik a méhek.' }
    ],
    stickers: {
      read: { name: 'Katica', svg: '<g><path d="M24 34 L14 28 M24 50 L10 50 M26 66 L14 74 M76 34 L86 28 M76 50 L90 50 M74 66 L86 74" stroke="#2b2b2b" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="24" rx="15" ry="10" fill="#1d1d1d"/><circle cx="43" cy="22" r="3.5" fill="#fff"/><circle cx="57" cy="22" r="3.5" fill="#fff"/><ellipse cx="50" cy="56" rx="30" ry="32" fill="#e23a2a" stroke="#2b2b2b" stroke-width="2.5"/><line x1="50" y1="26" x2="50" y2="88" stroke="#2b2b2b" stroke-width="2.5"/><circle cx="37" cy="44" r="6" fill="#1d1d1d"/><circle cx="63" cy="44" r="6" fill="#1d1d1d"/><circle cx="34" cy="64" r="5.5" fill="#1d1d1d"/><circle cx="66" cy="64" r="5.5" fill="#1d1d1d"/><circle cx="43" cy="78" r="4.5" fill="#1d1d1d"/><circle cx="57" cy="78" r="4.5" fill="#1d1d1d"/></g>' },
      quiz: { name: 'Mézelő méh', svg: '<g><ellipse cx="34" cy="34" rx="16" ry="10" fill="#e3f2fd" stroke="#2b2b2b" stroke-width="2" transform="rotate(-30 34 34)"/><ellipse cx="62" cy="30" rx="16" ry="10" fill="#e3f2fd" stroke="#2b2b2b" stroke-width="2" transform="rotate(20 62 30)"/><ellipse cx="46" cy="58" rx="26" ry="18" fill="#f2b233" stroke="#2b2b2b" stroke-width="2.5"/><path d="M34 42 C30 52 30 64 34 74 M48 40 C44 52 44 64 48 76 M60 44 C57 52 57 64 60 72" fill="none" stroke="#3a2412" stroke-width="5"/><circle cx="76" cy="56" r="10" fill="#6a4a2a" stroke="#2b2b2b" stroke-width="2"/><path d="M80 47 L86 36 M83 50 L92 42" stroke="#2b2b2b" stroke-width="2"/><path d="M20 58 L12 60 L20 62 Z" fill="#2b2b2b"/></g>' }
    }
  });
})();
