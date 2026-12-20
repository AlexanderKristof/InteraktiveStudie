/* „Miért? Hogyan?” képes füzet – Biztonságosan az utcán: gyalogosan, kerékpárral, autóban (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var ROAD = '#6a6e76', WALK = '#c8c4bc', RED = '#d8322a', AMB = '#f0a820', GRN = '#2aa84a', BLUE = '#2a5ab0', VEST = '#d8f02a';
  function f1(n) { return (+n).toFixed(1); }
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function R(x, y, w, h, f, rx, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function C(x, y, r, f, sw) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#f6f4ee', mix(c || '#f6f4ee', -0.06)]) + '"/>'; }
  function arr(x1, y1, x2, y2, c, w, dash) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  function G(x, y, s, inner, rot, flip) { return '<g transform="translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + ' scale(' + (flip ? -s : s) + ' ' + s + ')" stroke="' + INK + '" stroke-width="' + f1(1.4 / s) + '" stroke-linejoin="round">' + inner + '</g>'; }
  function lamp(c, on) { return on ? K.ball(c, { k: 0.55 }) : mix(c, -0.65); }
  /* ---- járművek ---- */
  function car(x, y, s, c, flip, lights) {
    c = c || '#3a78c8';
    return G(x, y, s, (lights ? '<path d="M58 -24 L190 -60 L190 20 Z" fill="' + K.grad('l', [[0, '#fff6c0', 0.85], [1, '#fff6c0', 0]], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '" stroke="none"/>' : '') +
      '<path d="M-60 -12 C-62 -26 -56 -30 -42 -32 L-26 -50 C-22 -54 18 -54 24 -48 L40 -32 C54 -30 62 -26 60 -12 Z" fill="' + K.body(c, { k: 0.3 }) + '"/>' +
      '<path d="M-22 -34 L-14 -46 H-2 V-34 Z M4 -34 V-46 H16 L28 -34 Z" fill="' + K.grad('l', ['#e8f4fb', '#9ac0d8']) + '"/>' +
      '<path d="M-60 -18 H60" stroke="' + mix(c, -0.4) + '" stroke-width="1"/><path d="M54 -26 h6 v6 h-6 Z" fill="' + (lights ? '#fff6c0' : '#f4f0d0') + '"/><path d="M-60 -26 h5 v6 h-5 Z" fill="' + RED + '"/>' +
      C(-34, -10, 11, '#2a2a2a') + C(-34, -10, 5, '#b8b8b8') + C(36, -10, 11, '#2a2a2a') + C(36, -10, 5, '#b8b8b8'), 0, flip);
  }
  function bus(x, y, s, flip) {
    var g = '<path d="M-90 -12 V-74 C-90 -80 -86 -82 -80 -82 H84 C90 -82 94 -78 94 -70 V-12 Z" fill="' + K.body('#e8b030', { k: 0.25 }) + '"/>', i;
    for (i = 0; i < 6; i++) g += '<rect x="' + (-82 + i * 24) + '" y="-74" width="20" height="24" fill="' + K.grad('l', ['#e8f4fb', '#9ac0d8']) + '"/>';
    g += '<path d="M66 -74 H90 V-44 H66 Z" fill="' + K.grad('l', ['#e8f4fb', '#9ac0d8']) + '"/><path d="M60 -46 V-14 H40 V-46 Z" fill="' + K.grad('l', ['#d8e8f4', '#8ab0c8']) + '"/><path d="M50 -46 V-14" stroke-width="1"/>' +
      '<path d="M-90 -40 H94" stroke="#a87a20" stroke-width="1"/>' + C(-60, -10, 12, '#2a2a2a') + C(-60, -10, 5, '#b8b8b8') + C(58, -10, 12, '#2a2a2a') + C(58, -10, 5, '#b8b8b8');
    return G(x, y, s, g, 0, flip);
  }
  /* kerékpár oldalnézetben, talppont (0,0) a két kerék között */
  function bike(x, y, s, c, flip, o) {
    o = o || {};
    c = c || '#c8322a';
    var A = [-32, -20], B = [34, -20], Cc = [-4, -20], D = [-12, -52], E = [24, -54], F = [28, -40];
    function wheel(p) {
      var sp = '', i;
      for (i = 0; i < 8; i++) { var a = i * Math.PI / 4; sp += 'M' + p[0] + ' ' + p[1] + ' L' + f1(p[0] + Math.cos(a) * 17) + ' ' + f1(p[1] + Math.sin(a) * 17); }
      return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="19" fill="none" stroke="#2a2a2a" stroke-width="4"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="17" fill="none" stroke="#9a9a9a" stroke-width="1.2"/><path d="' + sp + '" stroke="#9a9a9a" stroke-width=".7"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="#5a5a5a"/>';
    }
    var fr = 'M' + A + ' L' + Cc + ' L' + D + ' Z M' + D + ' L' + E + ' L' + F + ' L' + Cc + ' M' + F + ' L' + B;
    var g = wheel(A) + wheel(B) +
      '<path d="' + fr + '" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="' + fr + '" fill="none" stroke="' + c + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="M-12 -52 V-58 M24 -54 L22 -62 H34" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/><path d="M-22 -60 C-16 -63 -6 -63 -2 -60 L-4 -57 H-20 Z" fill="#2a2a2a"/>' +
      '<circle cx="-4" cy="-20" r="5" fill="#8a8a8a"/><path d="M-4 -20 L4 -10 M2 -10 h6" stroke="' + INK + '" stroke-width="2"/>';
    if (o.gear) g += '<path d="M38 -50 h8 v8 h-8 Z" fill="#fff6c0"/><path d="M-26 -50 h7 v6 h-7 Z" fill="' + RED + '"/><path d="M-48 -32 h7 v7 h-7 Z" fill="#c8202a"/><path d="M-36 -36 h8 v-5 h-8 Z" fill="none"/><path d="M-48 -36 H-36 L-30 -24" fill="none" stroke="' + INK + '" stroke-width="1.6"/>' +
      '<path d="M40 -14 h9 v4 h-9 Z" fill="' + AMB + '"/><circle cx="30" cy="-64" r="3" fill="#e8d050"/>' +
      '<path d="M30 -36 l4 -3 M-22 -40 l-4 -3" stroke="' + INK + '" stroke-width="2.4"/>';
    return G(x, y, s, g, 0, flip);
  }
  /* kerékpáros gyerek (a bike() fölé) */
  function rider(x, y, s, shirt, flip, arm, vest) {
    var top = vest ? VEST : (shirt || '#3a78c8');
    var g = '<path d="M-12 -58 L-2 -42 L-4 -20" fill="none" stroke="' + INK + '" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-12 -58 L-2 -42 L-4 -20" fill="none" stroke="#3d4a66" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M-16 -56 L-2 -92 L8 -88 L-2 -56 Z" fill="' + K.body(top) + '"/>' + (vest ? '<path d="M-10 -66 L-2 -86 M-6 -62 L2 -82" stroke="#c8c8c8" stroke-width="2.4"/>' : '') +
      (arm === 'out' ? '<path d="M2 -86 L36 -96" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="M2 -86 L36 -96" stroke="' + top + '" stroke-width="4" stroke-linecap="round"/><circle cx="38" cy="-96" r="3" fill="#f1c7a1"/>'
        : '<path d="M2 -86 L28 -64" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="M2 -86 L28 -64" stroke="' + top + '" stroke-width="4" stroke-linecap="round"/><circle cx="29" cy="-63" r="3" fill="#f1c7a1"/>') +
      '<circle cx="6" cy="-100" r="9" fill="' + K.ball('#f1c7a1', { k: 0.25 }) + '"/><path d="M-4 -102 C-4 -116 18 -116 16 -100 Z" fill="' + K.body('#e8402a') + '"/><path d="M0 -112 l4 -2 M6 -114 l4 0" stroke="#ffffff" stroke-width="1.4"/><circle cx="11" cy="-100" r="1.3" fill="#1d1d1d" stroke="none"/>';
    return G(x, y, s, g, 0, flip);
  }
  function tlight(x, y, s, on) {
    return G(x, y, s, '<rect x="-3" y="-20" width="6" height="140" fill="#5a5a5a"/>' + R(-16, -78, 32, 78, K.body('#3a3a3a', { k: 0.2 }), 6) +
      C(0, -64, 9, lamp(RED, on === 0 || on === 3)) + C(0, -39, 9, lamp(AMB, on === 1 || on === 3)) + C(0, -14, 9, lamp(GRN, on === 2)));
  }
  function plight(x, y, s, on) {
    var man = function (cy, walk, c) {
      return walk ? '<g fill="' + c + '" stroke="none"><circle cx="0" cy="' + (cy - 8) + '" r="2.6"/><path d="M-2 ' + (cy - 5) + ' h4 l3 7 l3 6 h-3 l-3 -5 l-2 7 h-3 l1 -8 l-3 3 l-2 -2 Z"/></g>'
        : '<g fill="' + c + '" stroke="none"><circle cx="0" cy="' + (cy - 9) + '" r="2.6"/><path d="M-3 ' + (cy - 6) + ' h6 v8 h-1 v7 h-1.5 v-7 h-1 v7 h-1.5 v-7 h-1 Z"/></g>';
    };
    return G(x, y, s, '<rect x="-3" y="-4" width="6" height="140" fill="#5a5a5a"/>' + R(-14, -60, 28, 56, K.body('#3a3a3a', { k: 0.2 }), 5) +
      '<rect x="-10" y="-56" width="20" height="22" rx="3" fill="#1a1a1a"/><rect x="-10" y="-30" width="20" height="22" rx="3" fill="#1a1a1a"/>' +
      man(-40, false, on === 0 ? '#ff3a2a' : '#5a2a2a') + man(-14, true, on === 1 ? '#3aff6a' : '#1a4a2a'));
  }
  function zebraTop(x, y, w, h, n) {
    var g = '', i, sw = w / (n * 2 - 1);
    for (i = 0; i < n; i++) g += '<rect x="' + f1(x + i * sw * 2) + '" y="' + y + '" width="' + f1(sw) + '" height="' + h + '" fill="#f4f4f0" stroke="#9a9a9a" stroke-width=".6"/>';
    return g;
  }
  function zebraSide(x, y, w) {
    var g = '', i;
    for (i = 0; i < 6; i++) g += '<path d="M' + (x + i * w / 6) + ' ' + y + ' h' + f1(w / 12) + ' l-6 16 h-' + f1(w / 12) + ' Z" fill="#f4f4f0" stroke="#9a9a9a" stroke-width=".6"/>';
    return g;
  }
  function vestKid(x, y, h, vest, c) {
    var k = h / 100;
    return K.human(x, y, h, { c: c || '#3a4a6a', p: '#2a2a3a' }) + (vest ? '<path d="M' + f1(x - 11 * k) + ' ' + f1(y - 80 * k) + ' L' + f1(x + 11 * k) + ' ' + f1(y - 80 * k) + ' L' + f1(x + 12 * k) + ' ' + f1(y - 50 * k) + ' L' + f1(x - 12 * k) + ' ' + f1(y - 50 * k) + ' Z" fill="' + VEST + '" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<path d="M' + f1(x - 12 * k) + ' ' + f1(y - 62 * k) + ' H' + f1(x + 12 * k) + ' M' + f1(x - 12 * k) + ' ' + f1(y - 56 * k) + ' H' + f1(x + 12 * k) + '" stroke="#d8d8d8" stroke-width="' + f1(3 * k) + '"/>' : '');
  }
  /* ---- táblák ---- */
  function signStop(x, y, r) {
    var d = '', i;
    for (i = 0; i < 8; i++) { var a = Math.PI / 8 + i * Math.PI / 4; d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * r) + ' ' + f1(y + Math.sin(a) * r); }
    return '<path d="' + d + 'Z" fill="' + K.body(RED, { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.5"/><path d="' + d + 'Z" fill="none" stroke="#ffffff" stroke-width="2.4" transform="translate(' + x + ' ' + y + ') scale(.9) translate(' + (-x) + ' ' + (-y) + ')"/>' + T(x, y + r * 0.22, 'STOP', { s: f1(r * 0.56), w: 800, c: '#ffffff' });
  }
  function signYield(x, y, r) {
    return '<path d="M' + (x - r) + ' ' + f1(y - r * 0.6) + ' H' + (x + r) + ' L' + x + ' ' + f1(y + r) + ' Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M' + f1(x - r * 0.66) + ' ' + f1(y - r * 0.4) + ' H' + f1(x + r * 0.66) + ' L' + x + ' ' + f1(y + r * 0.66) + ' Z" fill="#ffffff"/>';
  }
  function signNoEntry(x, y, r) { return C(x, y, r, K.body(RED, { k: 0.15 })) + '<rect x="' + f1(x - r * 0.7) + '" y="' + f1(y - r * 0.18) + '" width="' + f1(r * 1.4) + '" height="' + f1(r * 0.36) + '" fill="#ffffff"/>'; }
  function bikeIcon(x, y, k, c) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="none" stroke="' + c + '" stroke-width="2.6"><circle cx="-11" cy="5" r="7"/><circle cx="11" cy="5" r="7"/><path d="M-11 5 L-3 -6 H8 L11 5 M-3 -6 L1 5 L8 -6 M-6 -9 h6 M8 -6 L6 -11 h5"/></g>';
  }
  function signBike(x, y, r) { return C(x, y, r, K.body(BLUE, { k: 0.2 })) + '<circle cx="' + x + '" cy="' + y + '" r="' + f1(r * 0.9) + '" fill="none" stroke="#ffffff" stroke-width="1.5"/>' + bikeIcon(x, y, r / 22, '#ffffff'); }
  function signCross(x, y, r) {
    return R(x - r, y - r, r * 2, r * 2, K.body(BLUE, { k: 0.2 }), 3) + '<path d="M' + x + ' ' + f1(y - r * 0.78) + ' L' + f1(x + r * 0.8) + ' ' + f1(y + r * 0.66) + ' H' + f1(x - r * 0.8) + ' Z" fill="#ffffff"/>' +
      '<g fill="#1d1d1d"><rect x="' + f1(x - r * 0.5) + '" y="' + f1(y + r * 0.4) + '" width="' + f1(r * 0.18) + '" height="' + f1(r * 0.14) + '"/><rect x="' + f1(x - r * 0.18) + '" y="' + f1(y + r * 0.4) + '" width="' + f1(r * 0.18) + '" height="' + f1(r * 0.14) + '"/><rect x="' + f1(x + r * 0.14) + '" y="' + f1(y + r * 0.4) + '" width="' + f1(r * 0.18) + '" height="' + f1(r * 0.14) + '"/>' +
      '<circle cx="' + x + '" cy="' + f1(y - r * 0.3) + '" r="' + f1(r * 0.1) + '"/><path d="M' + f1(x - r * 0.06) + ' ' + f1(y - r * 0.18) + ' h' + f1(r * 0.14) + ' l' + f1(r * 0.12) + ' ' + f1(r * 0.3) + ' l' + f1(r * 0.08) + ' ' + f1(r * 0.24) + ' h-' + f1(r * 0.1) + ' l-' + f1(r * 0.12) + ' -' + f1(r * 0.2) + ' l-' + f1(r * 0.08) + ' ' + f1(r * 0.2) + ' h-' + f1(r * 0.1) + ' l' + f1(r * 0.04) + ' -' + f1(r * 0.3) + ' Z"/></g>';
  }
  function signKids(x, y, r) {
    return '<path d="M' + x + ' ' + f1(y - r) + ' L' + f1(x + r) + ' ' + f1(y + r * 0.72) + ' H' + f1(x - r) + ' Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M' + x + ' ' + f1(y - r * 0.6) + ' L' + f1(x + r * 0.66) + ' ' + f1(y + r * 0.5) + ' H' + f1(x - r * 0.66) + ' Z" fill="#ffffff"/>' +
      '<g fill="#1d1d1d"><circle cx="' + f1(x - r * 0.16) + '" cy="' + f1(y - r * 0.08) + '" r="' + f1(r * 0.08) + '"/><path d="M' + f1(x - r * 0.24) + ' ' + f1(y + r * 0.02) + ' h' + f1(r * 0.14) + ' l' + f1(r * 0.04) + ' ' + f1(r * 0.4) + ' h-' + f1(r * 0.08) + ' l-' + f1(r * 0.04) + ' -' + f1(r * 0.18) + ' l-' + f1(r * 0.08) + ' ' + f1(r * 0.18) + ' h-' + f1(r * 0.08) + ' Z"/>' +
      '<circle cx="' + f1(x + r * 0.18) + '" cy="' + f1(y + r * 0.02) + '" r="' + f1(r * 0.07) + '"/><path d="M' + f1(x + r * 0.12) + ' ' + f1(y + r * 0.1) + ' h' + f1(r * 0.12) + ' l' + f1(r * 0.03) + ' ' + f1(r * 0.32) + ' h-' + f1(r * 0.07) + ' l-' + f1(r * 0.03) + ' -' + f1(r * 0.14) + ' l-' + f1(r * 0.06) + ' ' + f1(r * 0.14) + ' h-' + f1(r * 0.07) + ' Z"/></g>';
  }
  function post(x, y1, y2) { return '<rect x="' + (x - 2.5) + '" y="' + y1 + '" width="5" height="' + (y2 - y1) + '" fill="#8a8a8a" stroke="' + INK + '" stroke-width="1"/>'; }
  function street(yTop) {
    return '<path d="M0 ' + yTop + ' H400 V' + (yTop + 16) + ' H0 Z" fill="' + K.grad('l', [mix(WALK, 0.2), WALK]) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<path d="M0 ' + (yTop + 16) + ' H400 V300 H0 Z" fill="' + K.grad('l', [mix(ROAD, 0.1), mix(ROAD, -0.1)]) + '" stroke="' + INK + '" stroke-width="1.2"/>';
  }

  /* ---------- borító ---------- */
  var cover = K.svg(K.sky('#a8d4ee', '#eef6fb') +
    '<path d="M0 150 H120 V60 H200 V150 H260 V90 H340 V150 H400 V190 H0 Z" fill="' + K.grad('l', ['#d8c8b8', '#b8a898']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    [[132, 74], [164, 74], [132, 110], [164, 110], [272, 104], [304, 104]].map(function (p) { return R(p[0], p[1], 20, 22, K.grad('l', ['#e8f4fb', '#9ac0d8']), 0, 1); }).join('') +
    '<path d="M0 190 H400 V210 H0 Z" fill="' + K.grad('l', [mix(WALK, 0.2), WALK]) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M0 210 H400 V300 H0 Z" fill="' + K.grad('l', [ROAD, mix(ROAD, -0.15)]) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    zebraSide(150, 214, 120) + zebraSide(146, 234, 130) + zebraSide(142, 254, 140) + zebraSide(138, 274, 150) +
    tlight(320, 150, 0.8, 0) + plight(124, 150, 0.8, 1) +
    car(360, 292, 0.9, '#d8402a', true) +
    vestKid(200, 268, 70, true, '#3a78c8') + K.human(226, 262, 92, { c: '#5a8a4a', p: '#3a3a4a' }) +
    bike(60, 206, 0.8, '#2a8ad8', false, { gear: true }) + rider(60, 206, 0.8, '#e8902a'),
    'Borító: gyerek és felnőtt kel át a zebrán zöld jelzésnél, a piros lámpánál megálló autó, a járdán sisakos kerékpáros gyerek');

  /* ---------- 1. Kik közlekednek? ---------- */
  var p1 = K.svg(K.sky('#b8dcf0', '#f4f8fb') +
    '<path d="M0 120 H90 V50 H170 V120 H230 V70 H310 V120 H400 V170 H0 Z" fill="' + K.grad('l', ['#e0d0c0', '#c0b0a0']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    K.tree(370, 168, 1.2) + K.tree(206, 168, 1) +
    '<path d="M0 168 H400 V186 H0 Z" fill="' + K.grad('l', [mix(WALK, 0.2), WALK]) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 186 H400 V200 H0 Z" fill="' + K.grad('l', ['#d86a5a', '#b84a3a']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 200 H400 V300 H0 Z" fill="' + K.grad('l', [ROAD, mix(ROAD, -0.15)]) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M0 250 H400" stroke="#f4f4f0" stroke-width="3" stroke-dasharray="20 14"/>' +
    K.human(60, 182, 60, { c: '#c8402a' }) + K.human(80, 182, 44, { c: '#3a78c8', p: '#e8b030' }) +
    bike(260, 198, 0.7, '#2a8a4a') + rider(260, 198, 0.7, '#e8902a') +
    car(120, 244, 0.9, '#3a78c8') + bus(300, 292, 0.85, true) +
    L(60, 130, 40, 96, 'gyalogosok', 'middle') + L(266, 126, 290, 90, 'kerékpáros', 'middle') +
    L(150, 176, 150, 142, 'járda', 'middle') + L(340, 193, 380, 150, 'kerékpárút', 'end') +
    L(120, 222, 186, 222, 'autó', 'start') + L(230, 250, 186, 256, 'úttest', 'end') + L(300, 230, 360, 216, 'busz', 'start'),
    'Egy utca: járdán gyalogosok, kerékpárúton kerékpáros gyerek, az úttesten autó és busz');

  /* ---------- 2. Felülnézetben ---------- */
  var p2 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#a8c88a', '#8ab070']) + '"/>' +
    '<path d="M0 20 H400 V66 H0 Z" fill="' + K.grad('l', [mix(WALK, 0.2), WALK]) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 66 H400 V206 H0 Z" fill="' + ROAD + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M0 136 H140 M260 136 H400" stroke="#f4f4f0" stroke-width="3" stroke-dasharray="18 12"/>' +
    '<path d="M0 206 H400 V244 H0 Z" fill="' + K.grad('l', [mix(WALK, 0.2), WALK]) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 244 H400 V270 H0 Z" fill="' + K.grad('l', ['#d86a5a', '#b84a3a']) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M0 257 H400" stroke="#f4f4f0" stroke-width="1.6" stroke-dasharray="10 8"/>' +
    zebraTop(160, 66, 80, 140, 1).replace(/width="80"/, 'width="0"') +
    (function () { var g = '', i; for (i = 0; i < 8; i++) g += '<rect x="160" y="' + (70 + i * 17) + '" width="80" height="10" fill="#f4f4f0" stroke="#9a9a9a" stroke-width=".6"/>'; return g; })() +
    bikeIcon(330, 257, 0.5, '#ffffff') +
    '<g transform="translate(70 170)">' + '<path d="M-40 -16 H36 C44 -16 46 -10 46 0 C46 10 44 16 36 16 H-40 C-46 16 -48 10 -48 0 C-48 -10 -46 -16 -40 -16 Z" fill="' + K.body('#3a78c8') + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M10 -13 H26 C30 -8 30 8 26 13 H10 Z M-30 -13 H-20 V13 H-30 Z" fill="#cfe4f4" stroke="' + INK + '" stroke-width="1"/></g>' +
    '<g transform="translate(330 100) scale(-1 1)">' + '<path d="M-40 -16 H36 C44 -16 46 -10 46 0 C46 10 44 16 36 16 H-40 C-46 16 -48 10 -48 0 C-48 -10 -46 -16 -40 -16 Z" fill="' + K.body('#d8402a') + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M10 -13 H26 C30 -8 30 8 26 13 H10 Z M-30 -13 H-20 V13 H-30 Z" fill="#cfe4f4" stroke="' + INK + '" stroke-width="1"/></g>' +
    C(150, 52, 7, '#3a3a3a') + C(150, 52, 3, lamp(GRN, 1), 1) + C(250, 220, 7, '#3a3a3a') + C(250, 220, 3, lamp(GRN, 1), 1) +
    '<path d="M300 210 H370 V222 H300 Z" fill="' + K.body('#e8b030') + '" stroke="' + INK + '" stroke-width="1.2"/><circle cx="296" cy="216" r="6" fill="#2a5ab0" stroke="' + INK + '"/>' +
    L(300, 34, 330, 42, 'járda', 'start') + L(100, 120, 36, 150, 'úttest', 'start') + L(230, 182, 300, 188, 'zebra', 'start') +
    L(150, 52, 110, 40, 'jelzőlámpa', 'end') + L(370, 216, 392, 236, 'buszmegálló', 'end') + L(100, 257, 60, 286, 'kerékpárút', 'start'),
    'Egy utca felülnézetben: két járda, úttest felezővonallal, zebra jelzőlámpákkal, buszmegálló és piros kerékpárút');

  /* ---------- 3. Átkelés a zebrán ---------- */
  /* hátulról látott ember: a K.human fejét hajjal takarjuk */
  function backKid(x, y, h, o) {
    o = o || {};
    var k = h / 100, hair = o.hair || '#5a3b22';
    return vestKid(x, y, h, o.vest, o.c) + '<ellipse cx="' + x + '" cy="' + f1(y - 96 * k) + '" rx="' + f1(7.6 * k) + '" ry="' + f1(8.6 * k) + '" fill="' + K.ball(hair, { k: 0.2 }) + '" stroke="' + INK + '" stroke-width="1.2"/>';
  }
  var p3 = K.svg(K.sky('#cfe4f4', '#f4f8fb') +
    '<path d="M0 40 H90 V90 H0 Z M110 30 H220 V90 H110 Z M250 50 H400 V90 H250 Z" fill="' + K.grad('l', ['#e0d0c0', '#c0b0a0']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 90 H400 V104 H0 Z" fill="' + K.grad('l', [mix(WALK, 0.2), WALK]) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 104 H400 V236 H0 Z" fill="' + K.grad('l', [mix(ROAD, 0.15), ROAD]) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M0 168 H130 M270 168 H400" stroke="#f4f4f0" stroke-width="3" stroke-dasharray="18 12"/>' +
    (function () { var g = '', i; for (i = 0; i < 6; i++) { var y0 = 108 + i * 21, w0 = 46 + i * 9; g += '<path d="M' + (200 - w0) + ' ' + y0 + ' H' + (200 + w0) + ' L' + (200 + w0 + 4) + ' ' + (y0 + 13) + ' H' + (200 - w0 - 4) + ' Z" fill="#f4f4f0" stroke="#9a9a9a" stroke-width=".6"/>'; } return g; })() +
    '<path d="M0 236 H400 V300 H0 Z" fill="' + K.grad('l', [mix(WALK, 0.2), WALK]) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M110 238 H290" stroke="#f0c020" stroke-width="4"/>' +
    car(50, 222, 0.8, '#3a78c8') + car(352, 160, 0.6, '#e8a030', true) +
    backKid(200, 292, 96, { c: '#c8402a', p: '#3a4a6a' }) +
    arr(188, 196, 110, 186, '#d8322a', 3.4) + arr(212, 196, 290, 186, '#2a5ab0', 3.4) + arr(188, 206, 116, 206, '#d8322a', 3, '6 4') +
    T(146, 178, '1. balra', { s: 14, w: 700, c: '#a8221a' }) + T(330, 190, '2. jobbra', { s: 14, w: 700, c: '#1a3a8a' }) + T(76, 252, '3. újra balra', { s: 14, w: 700, c: '#a8221a' }) +
    L(240, 239, 300, 270, 'a járda szélén\nállj meg!', 'start') + L(250, 140, 300, 120, 'zebra', 'start') +
    L(50, 196, 40, 130, 'megálló autó', 'start'),
    'A gyerek háttal áll a zebra előtt a járda szélén, és először balra, aztán jobbra, majd újra balra néz; a közelebbi sávban balról érkező autó megáll');

  /* ---------- 4. Jelzőlámpák ---------- */
  var p4 = K.svg(paper() +
    tlight(60, 120, 1, 0) + tlight(140, 120, 1, 3) + tlight(220, 120, 1, 2) +
    plight(310, 120, 1, 0) + plight(368, 120, 1, 1) +
    T(100, 268, 'autók lámpája', { s: 13, w: 700 }) + T(339, 268, 'gyalogoslámpa', { s: 13, w: 700 }) +
    '<path d="M20 248 H240 M290 248 H390" stroke="' + INK + '" stroke-width="1.2"/>' +
    L(68, 56, 60, 24, 'piros: Állj!', 'middle') + L(148, 81, 150, 220, 'piros + sárga:\nmindjárt zöld', 'middle') +
    L(228, 106, 256, 30, 'zöld: szabad', 'middle') + L(310, 80, 300, 186, 'piros: tilos\nátmenni', 'middle') +
    L(368, 106, 360, 42, 'zöld: átmehetsz', 'end') + L(68, 81, 60, 186, 'sárga: állj meg,\nha még lehet', 'middle'),
    'Két jelzőlámpa-fajta: az autók lámpáján piros, piros-sárga és zöld jelzés; a gyalogoslámpán piros álló és zöld sétáló emberke');

  /* ---------- 5. Gyalogos lakott területen kívül ---------- */
  function carFront(x, y, s, c) {
    c = c || '#e8402a';
    return G(x, y, s, '<path d="M-34 0 V-22 C-34 -30 -30 -34 -24 -36 L-18 -52 C-16 -56 16 -56 18 -52 L24 -36 C30 -34 34 -30 34 -22 V0 Z" fill="' + K.body(c, { k: 0.3 }) + '"/>' +
      '<path d="M-16 -36 L-12 -48 H12 L16 -36 Z" fill="' + K.grad('l', ['#e8f4fb', '#9ac0d8']) + '"/>' + C(-24, -24, 6, K.ball('#fff6c0', { k: 0.5 }), 1.2) + C(24, -24, 6, K.ball('#fff6c0', { k: 0.5 }), 1.2) +
      '<rect x="-12" y="-16" width="24" height="7" rx="2" fill="#f4f4f0"/><rect x="-34" y="-4" width="10" height="8" fill="#2a2a2a"/><rect x="24" y="-4" width="10" height="8" fill="#2a2a2a"/>');
  }
  var p5 = K.svg(K.sky('#e8c8a8', '#c8d8e8') +
    '<path d="M0 150 C100 140 300 140 400 150 V300 H0 Z" fill="' + K.grad('l', ['#9ab86a', '#6a904a']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M180 150 L220 150 L340 300 L60 300 Z" fill="' + K.grad('l', [mix(ROAD, 0.2), ROAD]) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M180 150 L170 150 L0 300 L60 300 Z M220 150 L230 150 L400 300 L340 300 Z" fill="' + K.grad('l', ['#c8b890', '#a89870']) + '" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M200 156 V166 M200 178 V196 M200 212 V240 M200 260 V300" stroke="#f4f4f0" stroke-width="4"/>' +
    K.tree(110, 150, 0.8) + K.tree(320, 152, 1, 'fenyo') + K.tree(360, 148, 0.8) +
    carFront(150, 232, 1) +
    backKid(70, 286, 100, { vest: true, c: '#3a4a6a' }) + backKid(36, 270, 74, { vest: true, c: '#c8402a', hair: '#8a5a2a' }) +
    arr(150, 246, 150, 286, '#ffffff', 3) + arr(70, 200, 82, 168, '#ffffff', 3) +
    L(78, 226, 120, 262, 'láthatósági\nmellény', 'start') + L(26, 286, 20, 220, 'útpadka', 'start') +
    L(170, 196, 250, 110, 'szembejövő\nautó', 'middle') + L(84, 176, 100, 110, 'bal oldalon, szemben\na forgalommal', 'middle'),
    'Lakott területen kívül, járda nélküli úton két gyerek láthatósági mellényben a bal oldalon halad, szemben a forgalommal; elöl egy szembejövő autó');

  /* ---------- 6. A kerékpár felszerelése ---------- */
  var p6 = K.svg(paper('#eef4f8') + '<path d="M0 262 H400" stroke="' + INK + '" stroke-width="1.5"/>' +
    K.shadow(200, 264, 130, 6) + bike(200, 262, 3, '#c8322a', false, { gear: true }) +
    L(320, 108, 360, 60, 'fehér első\nlámpa', 'middle') + L(122, 108, 60, 40, 'piros hátsó\nlámpa', 'middle') +
    L(62, 158, 30, 200, 'piros prizma', 'start') + L(338, 226, 360, 286, 'sárga küllőprizma', 'end') +
    L(290, 70, 240, 30, 'csengő', 'end') + L(294, 150, 330, 186, 'első fék', 'start') + L(136, 168, 120, 230, 'hátsó fék', 'end'),
    'Felcímkézett kerékpár: fehér első lámpa, piros hátsó lámpa, piros prizma, sárga küllőprizma, csengő, első és hátsó fék');

  /* ---------- 7. Bukósisak ---------- */
  function head(x, y, s, ok) {
    return G(x, y, s, '<path d="M-20 34 C-24 50 -16 60 0 60 C16 60 24 50 20 34" fill="' + K.body('#3a78c8') + '"/>' +
      '<ellipse cx="0" cy="0" rx="30" ry="36" fill="' + K.ball('#f1c7a1', { k: 0.25 }) + '"/><circle cx="-11" cy="2" r="2.6" fill="#1d1d1d" stroke="none"/><circle cx="11" cy="2" r="2.6" fill="#1d1d1d" stroke="none"/><path d="M-18 -8 q7 -4 12 0 M6 -8 q7 -4 12 0" fill="none" stroke-width="1.6"/><path d="M-8 18 Q0 24 8 18" fill="none" stroke-width="1.6"/>' +
      (ok ? '<path d="M-36 -10 C-40 -50 40 -50 36 -10 C30 -16 -30 -16 -36 -10 Z" fill="' + K.body('#e8402a', { k: 0.3 }) + '"/><path d="M-20 -40 C-14 -46 -4 -48 4 -46 M8 -44 C14 -42 20 -38 24 -32" fill="none" stroke="#1d1d1d" stroke-width="4" stroke-linecap="round"/><path d="M-30 -24 h10 v4 h-10 Z" fill="#f4f4c0"/><path d="M-32 -10 L-26 28 L0 36 L26 28 L32 -10" fill="none" stroke-width="2"/><rect x="-4" y="32" width="8" height="6" fill="#2a2a2a"/>'
        : '<g transform="rotate(-24 0 -30)"><path d="M-36 -26 C-40 -66 40 -66 36 -26 C30 -32 -30 -32 -36 -26 Z" fill="' + K.body('#e8402a', { k: 0.3 }) + '"/></g><path d="M-34 -10 L-38 30 M30 -30 L40 20" fill="none" stroke-width="2"/>'));
  }
  var p7 = K.svg(paper('#f4f8ec') +
    head(110, 150, 1.6, true) + head(310, 150, 1.2, false) +
    T(110, 284, 'így jó', { s: 14, w: 700, c: '#1a6a2a' }) + T(310, 284, 'így nem véd!', { s: 14, w: 700, c: '#a8221a' }) +
    L(70, 96, 20, 70, 'a homlokot\nis takarja', 'start') + L(140, 92, 200, 60, 'szellőzőnyílás', 'start') +
    L(66, 118, 18, 140, 'fényvisszaverő', 'start') + L(110, 206, 180, 236, 'szoros csat\naz áll alatt', 'start') +
    L(296, 110, 392, 50, 'hátracsúszott:\nszabad a homlok', 'end') + L(340, 160, 360, 230, 'laza szíj', 'middle'),
    'Két gyerekfej: balra a helyesen viselt bukósisak takarja a homlokot és szorosan be van csatolva, jobbra a hátracsúszott, laza sisak nem véd');

  /* ---------- 8. Kerékpárral az úton ---------- */
  var p8 = K.svg(K.sky('#b8dcf0', '#f4f8fb') + K.tree(40, 150, 1.4) + K.tree(330, 150, 1.2) +
    '<path d="M0 150 H400 V170 H0 Z" fill="' + K.grad('l', [mix(WALK, 0.2), WALK]) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M0 170 H400 V236 H0 Z" fill="' + K.grad('l', ['#d86a5a', '#b84a3a']) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M0 203 H400" stroke="#f4f4f0" stroke-width="2" stroke-dasharray="14 10"/>' +
    '<path d="M0 236 H400 V300 H0 Z" fill="' + K.grad('l', ['#9ac46a', '#7aa84a']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    post(370, 100, 168) + signBike(370, 96, 22) +
    bike(170, 226, 1.1, '#2a8ad8', false, { gear: true }) + rider(170, 226, 1.1, '#3a78c8', false, 'out') +
    L(206, 120, 250, 80, 'kinyújtott kar:\nkanyarodom', 'start') + L(178, 114, 120, 70, 'bukósisak', 'end') +
    L(370, 74, 330, 40, 'kerékpárút tábla', 'middle') + L(60, 210, 40, 266, 'kerékpárút', 'start'),
    'Sisakos gyerek kerékpározik a kerékpárúton, és kinyújtott bal karjával jelzi, hogy kanyarodni fog; mellette kék kerékpárút-tábla');

  /* ---------- 9. Láthatóság sötétben ---------- */
  var p9 = K.svg('<rect width="400" height="300" fill="' + K.grad('l', ['#0a1230', '#1a2448']) + '"/>' +
    '<path d="M0 190 H400 V300 H0 Z" fill="' + K.grad('l', ['#2a2e3a', '#14161e']) + '" stroke="#000" stroke-width="1"/>' +
    car(60, 266, 0.85, '#5a6a8a', false, true) +
    '<g opacity=".35">' + K.human(250, 262, 100, { c: '#2a2a3a', p: '#1a1a2a', hair: '#1a1a1a', skin: '#8a7a6a' }) + '</g>' +
    vestKid(340, 262, 100, true, '#2a2a3a') +
    '<path d="M328 194 H352 M328 200 H352" stroke="#ffffff" stroke-width="3"/>' +
    '<path d="M320 196 l-14 -6 M360 196 l14 -6 M340 180 v-12" stroke="#fff6c0" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M300 40 a16 16 0 1 0 20 20 a12 12 0 1 1 -20 -20 Z" fill="#f4eecc"/>' +
    L(250, 200, 220, 120, 'sötét ruha:\nalig látszik', 'middle') + L(340, 208, 366, 120, 'mellény:\nmessziről\nlátszik', 'middle') +
    L(118, 232, 80, 150, 'a fényszóró fénye', 'middle') + L(340, 196, 380, 286, 'fényvisszaverő csík', 'end'),
    'Éjszaka egy autó fényszórója megvilágítja az utat: a sötét ruhás gyerek alig látszik, a láthatósági mellényes gyerek csíkjai fényesen visszaverik a fényt');

  /* ---------- 10. Biztonsági öv ---------- */
  function seatPerson(x, y, s, belt, lean) {
    return G(x, y, s, '<path d="M-30 0 L-40 -90 C-42 -100 -30 -104 -26 -94 L-16 -10 H40 V10 H-30 Z" fill="' + K.body('#5a5a6a') + '"/><path d="M-46 -96 h22 v-22 h-22 Z" fill="' + K.body('#5a5a6a') + '" rx="4"/>' +
      '<g transform="rotate(' + (lean || 0) + ' -10 -10)">' +
      '<path d="M-20 -10 L-28 -70 C-28 -80 -10 -84 -6 -74 L4 -14 Z" fill="' + K.body('#3a78c8') + '"/>' +
      '<circle cx="-18" cy="-92" r="14" fill="' + K.ball('#f1c7a1', { k: 0.25 }) + '"/><path d="M-32 -94 C-32 -108 -6 -110 -4 -96 C-12 -100 -24 -100 -32 -94 Z" fill="#5a3b22"/><circle cx="-10" cy="-92" r="1.6" fill="#1d1d1d" stroke="none"/>' +
      '<path d="M-12 -70 L10 -50" stroke-width="7" stroke-linecap="round"/><path d="M-12 -70 L10 -50" stroke="#3a78c8" stroke-width="5" stroke-linecap="round"/>' +
      (belt ? '<path d="M-30 -80 L4 -16" stroke="#2a2a2a" stroke-width="5"/><path d="M-22 -14 H12" stroke="#2a2a2a" stroke-width="5"/><rect x="0" y="-20" width="10" height="10" fill="#c8c8c8"/>' : '') + '</g>' +
      '<path d="M-4 -14 H40 L44 30" fill="none" stroke="#3a4a66" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>');
  }
  var p10 = K.svg(paper('#eef2f6') +
    '<path d="M10 40 H190 V250 H10 Z M210 40 H390 V250 H210 Z" fill="' + K.grad('l', ['#e8eef4', '#d0d8e0']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    seatPerson(80, 200, 1, true, 0) + seatPerson(280, 200, 1, true, 0) +
    arr(230, 120, 290, 120, '#d8322a', 4) +
    T(100, 272, 'Az öv be van kapcsolva', { s: 13, w: 700 }) + T(300, 272, 'Fékezéskor megtart', { s: 13, w: 700 }) +
    T(330, 64, 'hirtelen fékezés!', { s: 12.5, w: 700, c: '#a8221a' }) +
    L(68, 140, 30, 80, 'vállöv', 'middle') + L(74, 186, 140, 236, 'medenceöv', 'start') + L(87, 183, 150, 150, 'csat', 'start') +
    L(44, 106, 120, 60, 'fejtámla', 'start') + L(262, 120, 232, 196, 'a test\nelőrelendülne', 'middle'),
    'Autóülésen ülő gyerek bekapcsolt biztonsági övvel: vállöv, medenceöv, csat, fejtámla; hirtelen fékezéskor az öv megtartja');

  /* ---------- 11. Gyerekülés ---------- */
  var p11 = K.svg(paper('#eef2f6') +
    '<path d="M60 250 L50 90 C48 70 80 64 84 84 L100 200 H230 V250 Z" fill="' + K.body('#5a5a6a') + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M90 214 H200 V240 H90 Z" fill="' + K.body('#2a2a3a') + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M90 200 C90 190 104 186 110 196 V214 H90 Z M180 196 C186 186 200 190 200 200 V214 H180 Z" fill="' + K.body('#2a2a3a') + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M112 210 L100 140 C98 128 120 120 126 134 L140 206 Z" fill="' + K.body('#e8902a') + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<circle cx="112" cy="112" r="16" fill="' + K.ball('#f1c7a1', { k: 0.25 }) + '" stroke="' + INK + '" stroke-width="1.5"/><path d="M96 108 C96 92 126 92 128 108 C118 102 106 102 96 108 Z" fill="#8a5a2a" stroke="' + INK + '" stroke-width="1.2"/><circle cx="120" cy="112" r="1.6" fill="#1d1d1d"/>' +
    '<path d="M134 206 H190 L196 250" fill="none" stroke="#3a4a66" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M126 144 L132 150 L170 178" fill="none" stroke="#2a2a2a" stroke-width="5"/><path d="M84 140 L126 144" stroke="#2a2a2a" stroke-width="5"/><path d="M118 204 H176" stroke="#2a2a2a" stroke-width="5"/><rect x="170" y="196" width="10" height="12" fill="#c8c8c8" stroke="' + INK + '"/>' +
    '<path d="M336 260 V60" stroke="' + INK + '" stroke-width="2"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<path d="M336 ' + (260 - i * 25) + ' h' + (i % 2 ? 6 : 12) + '" stroke="' + INK + '" stroke-width="1.4"/>'; }).join('') +
    '<path d="M332 85 H396" stroke="' + RED + '" stroke-width="3"/>' + T(364, 78, '150 cm', { s: 14, w: 700, c: '#a8221a' }) +
    K.human(372, 260, 120, { c: '#3a78c8', p: '#2a2a3a' }) +
    L(120, 150, 40, 40, 'öv a vállon,\nnem a nyakon', 'start') + L(150, 204, 250, 262, 'öv a csípőn,\nnem a hason', 'start') +
    L(100, 226, 30, 270, 'ülésmagasító', 'start') + L(220, 230, 250, 180, 'hátsó ülés', 'middle'),
    'Gyerek ülésmagasítón a hátsó ülésen: az öv a vállán és a csípőjén fut; mellette mérőléc 150 centiméternél jelöléssel');

  /* ---------- 12. Közlekedési táblák ---------- */
  var p12 = K.svg(paper() +
    signStop(70, 66, 34) + signYield(200, 60, 38) + signNoEntry(330, 66, 34) +
    signBike(70, 190, 34) + signCross(200, 190, 32) + signKids(330, 186, 38) +
    T(70, 122, 'Állj! Elsőbbség-', { s: 11.5, w: 700 }) + T(70, 136, 'adás kötelező', { s: 11.5, w: 700 }) +
    T(200, 122, 'Elsőbbségadás', { s: 11.5, w: 700 }) + T(200, 136, 'kötelező', { s: 11.5, w: 700 }) +
    T(330, 122, 'Behajtani tilos', { s: 11.5, w: 700 }) + T(330, 136, '(tilalmi tábla)', { s: 11 }) +
    T(70, 246, 'Kerékpárút', { s: 11.5, w: 700 }) + T(70, 260, '(utasítást adó)', { s: 11 }) +
    T(200, 246, 'Kijelölt gyalogos-', { s: 11.5, w: 700 }) + T(200, 260, 'átkelőhely (tájékoztató)', { s: 11 }) +
    T(330, 246, 'Gyermekek', { s: 11.5, w: 700 }) + T(330, 260, '(veszélyt jelző)', { s: 11 }) +
    L(98, 46, 130, 18, 'nyolcszög', 'start') + L(226, 36, 262, 18, 'csúcsán áll', 'start') + L(362, 54, 392, 24, 'piros kör', 'end') +
    L(100, 176, 130, 158, 'kék kör', 'start') + L(228, 168, 254, 154, 'kék négyzet', 'start') + L(368, 210, 392, 226, 'piros háromszög', 'end') +
    T(200, 290, 'A tábla alakja és színe is elárulja, mit jelent!', { s: 12.5, w: 700, c: '#2a4a8a' }),
    'Hat közlekedési tábla: STOP, elsőbbségadás kötelező, behajtani tilos, kerékpárút, kijelölt gyalogos-átkelőhely, gyermekek');

  /* ---------- 13. Busszal ---------- */
  var p13 = K.svg(K.sky('#cfe4f4', '#f4f8fb') +
    '<path d="M0 100 H400 V180 H0 Z" fill="' + K.grad('l', ['#e0d0c0', '#c0b0a0']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    street(200) + '<path d="M0 216 H400" stroke="#f0c020" stroke-width="3" stroke-dasharray="10 6"/>' +
    '<path d="M20 120 H120 V126 H20 Z" fill="' + K.body('#2a5ab0') + '" stroke="' + INK + '" stroke-width="1.2"/>' + post(30, 126, 200) + post(110, 126, 200) +
    '<path d="M28 132 H112 V170 H28 Z" fill="#cfe4f4" opacity=".6" stroke="' + INK + '" stroke-width="1"/>' +
    post(140, 70, 200) + C(140, 66, 14, '#ffffff') + T(140, 71, 'BUSZ', { s: 8.5, w: 800, c: BLUE, h: false }) +
    bus(290, 270, 1.05) +
    K.human(70, 200, 64, { c: '#e8902a', p: '#2a2a3a' }) + K.human(90, 200, 80, { c: '#5a8a4a', p: '#3a3a4a' }) +
    L(70, 150, 40, 70, 'várj a járdán,\nnem a szélén', 'middle') + L(130, 213, 180, 236, 'sárga vonal', 'start') +
    L(140, 66, 180, 40, 'buszmegálló tábla', 'start') + L(300, 230, 330, 160, 'ajtó: csak ha\nmegállt a busz', 'middle'),
    'A gyerekek a buszmegállóban a járdán, a sárga vonal mögött várnak; a busz megáll, ajtaja még csukva');

  /* ---------- 14. Az első jelzőlámpa ---------- */
  var p14 = K.svg(K.sky('#d8c8b0', '#f4ece0') +
    '<path d="M0 260 H400 V300 H0 Z" fill="' + K.grad('l', ['#8a8070', '#6a6050']) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M0 260 H400 V300 H0 Z" fill="' + K.pat('stones', '#4a4030', { op: 0.4 }) + '"/>' +
    '<path d="M190 262 L194 60 H206 L210 262 Z" fill="' + K.body('#4a5a4a') + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M180 262 h40 v-14 h-40 Z" fill="#3a4a3a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M206 74 L290 56 L292 66 L206 86 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.4"/><path d="M194 74 L110 90 L110 100 L194 86 Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.4" opacity=".9"/>' +
    '<path d="M186 104 H214 L210 140 H190 Z" fill="' + K.body('#3a4a3a') + '" stroke="' + INK + '" stroke-width="1.4"/>' + C(200, 122, 8, K.ball('#e8402a', { k: 0.5 })) +
    '<path d="M196 104 L200 92 L204 104" fill="#2a3a2a" stroke="' + INK + '"/>' +
    K.human(280, 262, 110, { c: '#1a2a5a', p: '#1a1a3a', hair: '#2a2a2a' }) + '<path d="M266 160 C266 140 294 140 294 160 Z" fill="#1a2a5a" stroke="' + INK + '" stroke-width="1.2"/>' +
    T(80, 230, 'London, 1868', { s: 15, w: 700, c: '#5a3a1a' }) +
    L(250, 62, 300, 30, 'jelzőkar', 'start') + L(200, 122, 120, 140, 'gázlámpa', 'end') + L(290, 190, 388, 140, 'rendőr\nkezelte', 'end'),
    'A világ első forgalmi jelzője Londonban, 1868-ban: oszlop jelzőkarokkal és gázlámpával, amelyet egy rendőr kezelt');

  S.addFuzet({
    id: 'kozlekedes-biztonsag',
    order: 35,
    title: 'Biztonságosan az utcán',
    icon: '🚦',
    color: '#2a5a9a',
    blurb: 'Merre nézz a zebra előtt, mit jelent a villogó zöld, mi kell a biciklire, és miért kell a sisak, az öv és a láthatósági mellény?',
    cover: cover,
    links: [
      { href: '#/felfedezo/kerekpar', label: '🚲 A kerékpár – modell' },
      { href: '#/fuzetek/vonatok-autok-repulok', label: '🚗 Füzet: Vonatok, autók, repülők' },
      { href: '#/fuzetek/tuzoltok-mentok', label: '🚒 Füzet: Tűzoltók és mentők' },
      { href: '#/lecke/tulelotudas/serulesek', label: '🩹 Sérülések ellátása – lecke' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Kik közlekednek az utcán?',
        text: [
          'Az utcán sokan közlekednek egyszerre: **gyalogosok**, **kerékpárosok**, **autók**, **buszok**, villamosok. Hogy ne ütközzenek össze, mindenkinek ugyanazokat a **szabályokat** kell betartania.',
          'Ezeket a szabályokat a **KRESZ** (a Közúti Közlekedés Szabályai) tartalmazza.',
          'A **gyalogos** helye a **járda**, az autóké az **úttest**, a kerékpárosoké a **kerékpárút** – ha van ilyen.'
        ],
        art: p1, caption: 'Mindenkinek megvan a helye.',
        tudtad: 'A KRESZ-t nemcsak az autósoknak kell ismerniük: a gyalogosokra és a kerékpárosokra is vonatkozik.'
      },
      {
        type: 'abra', title: 'Az utca felülről',
        art: p2, caption: 'Egy utca madártávlatból.',
        text: [
          'Felülről jól látszik, hogy az utca **sávokra** oszlik. A két szélén a **járda** van, középen az **úttest**, amelyet a **felezővonal** két irányra oszt.',
          'Az úttesten a **zebrán** (kijelölt gyalogos-átkelőhelyen) kelhetünk át, ahol gyakran **jelzőlámpa** is segít. A **kerékpárutat** sokszor piros színű burkolat jelzi.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan kelj át a zebrán?',
        text: [
          'Állj meg a **járda szélén**, és nézz körül: **balra**, **jobbra**, majd **újra balra**. Nálunk jobb oldalon haladnak az autók, ezért a hozzánk közelebbi sávban balról érkeznek.',
          'A zebrán a gyalogosnak **elsőbbsége** van, de soha ne lépj le **váratlanul**! Várd meg, amíg az autók megállnak.',
          'Átkelés közben ne nézd a telefonodat, és vedd ki a fülhallgatót, hogy halld a forgalmat!'
        ],
        art: p3, caption: 'Balra – jobbra – balra.',
        tudtad: 'Az átkelőhelyet a fekete-fehér csíkjai miatt hívjuk **zebrának**, akárcsak a csíkos afrikai lovat.'
      },
      {
        type: 'abra', title: 'Mit mond a jelzőlámpa?',
        art: p4, caption: 'Járművek és gyalogosok jelzőlámpái.',
        text: [
          'Az autók lámpáján a **piros** azt jelenti: **Állj!** A **sárga** szintén megállást jelent, ha az autó még biztonságosan meg tud állni. A **piros és sárga együtt** azt jelzi, hogy hamarosan zöld lesz. **Zöldnél** szabad az út.',
          'A gyalogoslámpán **zöld** emberkénél átmehetsz, **piros** emberkénél nem. Ha a zöld **villog**, már ne lépj le az úttestre; aki már az úton van, az gyorsan menjen át.'
        ]
      },
      {
        type: 'kerdes', title: 'Hol menjen a gyalogos, ha nincs járda?',
        text: [
          'Városban a gyalogos a **járdán** megy. Ha nincs járda, az **útpadkán** vagy az úttest szélén kell haladni, egymás mögött, libasorban.',
          'Lakott területen kívül a gyalogos a menetirány szerinti **bal oldalon** haladjon, **szemben a forgalommal**. Így látja a felé érkező autókat, és időben félre tud állni.',
          'Sötétben viselj **láthatósági mellényt** vagy fényvisszaverő kiegészítőt, hogy az autósok messziről észrevegyenek!'
        ],
        art: p5, caption: 'Szemben a forgalommal.',
        tudtad: 'A parkoló autók közül soha ne lépj ki az útra: a kocsik mögül nem látnak téged a közeledő autósok!'
      },
      {
        type: 'abra', title: 'Mi kell a kerékpárra?',
        art: p6, caption: 'Egy közlekedésre felszerelt kerékpár.',
        text: [
          'Közúton csak jól felszerelt kerékpárral szabad közlekedni. Kell rá **két fék**, **csengő**, elöl **fehér lámpa**, hátul **piros lámpa** és **piros prizma**, a kerekekre pedig **sárga küllőprizma**.',
          'A lámpákat **sötétben** és **rossz látási viszonyok** (köd, eső) között be kell kapcsolni. Indulás előtt mindig nézd meg, működik-e a fék!'
        ],
        tudtad: 'A **prizma** nem világít magától: a ráeső fényt veri vissza, ezért látszik messziről az autók lámpájának fényében.'
      },
      {
        type: 'kerdes', title: 'Miért kell bukósisak?',
        text: [
          'Ha leesel a kerékpárról, a **fejed** a legsebezhetőbb. A **bukósisak** felfogja az ütést, és megvédi a koponyádat és az agyadat.',
          'A sisak akkor véd, ha **jól ül**: takarja a homlokot, nem billeg, és a szíja **szorosan** be van csatolva az állad alatt.',
          'A KRESZ nem minden esetben írja elő, de a szakemberek szerint **mindig** érdemes viselni – rolleren és gördeszkán is!'
        ],
        art: p7, caption: 'Jól és rosszul felvett sisak.',
        tudtad: 'Egy nagyobb esés után a sisakot **ki kell cserélni**, akkor is, ha nem látszik rajta repedés.'
      },
      {
        type: 'kerdes', title: 'Hol kerékpározhatnak a gyerekek?',
        text: [
          'A legbiztonságosabb a **kerékpárút** és a csendes, kis forgalmú utca. A KRESZ szerint **12 éves kor alatt főútvonalon tilos kerékpározni**.',
          'Hogy hol tekerhetsz, azt mindig beszéld meg a szüleiddel, és gyakorold velük együtt a szabályokat!',
          'Kanyarodás előtt **nézz hátra**, és **kinyújtott karral** jelezd, merre fordulsz.'
        ],
        art: p8, caption: 'Karjelzés a kerékpárúton.',
        tudtad: 'A kék, kerek tábla fehér kerékpárral azt jelzi, hogy ott **kerékpárút** van.'
      },
      {
        type: 'kerdes', title: 'Miért jó a láthatósági mellény?',
        text: [
          'Sötétben a sötét ruhás gyalogost vagy kerékpárost az autós **csak nagyon közelről** veszi észre – sokszor már túl későn.',
          'A **láthatósági mellény** élénk színű, és **fényvisszaverő csíkjai** visszaverik a fényszórók fényét. Így messziről, időben látszik.',
          'A KRESZ szerint a kerékpárosnak **lakott területen kívül éjjel és rossz látási viszonyok között** kötelező fényvisszaverő mellényt viselnie.'
        ],
        art: p9, caption: 'Ki látszik jobban?',
        tudtad: 'Sok iskolatáskán és kabáton is van **fényvisszaverő csík** vagy matrica. Ez is segít, hogy észrevegyenek!'
      },
      {
        type: 'kerdes', title: 'Miért kell becsatolni az övet?',
        text: [
          'Ha az autó hirtelen **fékez**, a benne ülők teste a lendület miatt **tovább repülne előre**. A **biztonsági öv** ilyenkor megtart az ülésben.',
          'Az autóban **mindenkinek** be kell csatolnia az övet, elöl és hátul is, rövid úton is.',
          'Az öv akkor jó, ha **szorosan** fekszik a testeden, és nincs megcsavarodva.'
        ],
        art: p10, caption: 'Az öv megtart.',
        tudtad: 'Az övet **indulás előtt** csatold be, és csak akkor csatold ki, ha az autó már megállt.'
      },
      {
        type: 'kerdes', title: 'Mikor kell gyerekülés?',
        text: [
          'A felnőtteknek készült öv a kisebb gyerekeknek a **nyakára** és a **hasára** szorulna. Ezért a KRESZ szerint a **150 cm-nél alacsonyabb** gyereket a testméretének megfelelő **gyerekülésben** vagy **ülésmagasítón** kell utaztatni.',
          'Az ülésmagasító megemel, így az öv jó helyen fut: a **vállad** közepén és a **csípődön**.',
          'A legkisebbek **menetiránynak háttal** fordított babahordozóban vagy gyerekülésben utaznak.'
        ],
        art: p11, caption: 'Jó helyen fut az öv.',
        tudtad: 'Ha a háttal fordított gyerekülés az első ülésre kerül, az ott lévő **légzsákot ki kell kapcsolni**!'
      },
      {
        type: 'abra', title: 'Mit jelentenek a táblák?',
        art: p12, caption: 'Néhány fontos közlekedési tábla.',
        text: [
          'A **piros keretes háromszög** veszélyre figyelmeztet, a **piros keretes kör** tilt valamit, a **kék kör** utasít (például: itt kerékpárút van), a **kék négyzet** tájékoztat.',
          'Két tábla különleges alakú, hogy messziről felismerjük: a nyolcszögletű **STOP** tábla, amelynél mindig meg kell állni, és a csúcsára állított **háromszög**: elsőbbséget kell adni.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan utazz biztonságosan busszal?',
        text: [
          'A buszmegállóban a járdán, a szélétől **távolabb** várj, ne lökdösődj, és ne szaladj a busz után!',
          'Csak akkor szállj fel, ha a busz **teljesen megállt** és kinyitotta az ajtaját. Menet közben **kapaszkodj**, vagy ülj le.',
          'Leszállás után **ne a busz előtt vagy mögött** lépj ki az útra: várd meg, amíg elmegy, és a zebrán kelj át.'
        ],
        art: p13, caption: 'Várakozás a megállóban.',
        tudtad: 'A busz mögül kilépő gyereket a szembejövő autósok nem látják, mert eltakarja őt a busz.'
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🚦', t: 'A világ első forgalmi jelzőjét **1868-ban** állították fel Londonban. Jelzőkarjai voltak, éjjel gázlámpa világított rajta, és egy **rendőr** kezelte.' },
          { icon: '📞', t: 'Baleset esetén a **112**-t kell hívni. Mondd el nyugodtan, mi történt, és hol vagy!' },
          { icon: '🦓', t: 'A zebra csíkjai azért fehérek a sötét aszfalton, hogy a sofőrök **messziről** észrevegyék az átkelőhelyet.' },
          { icon: '🧒', t: 'A kisebb gyerekek nehezen becsülik meg, milyen **gyorsan** jön egy autó. Ezért fontos, hogy az átkelést mindig **csak biztonságos** helyen kezdd el.' }
        ],
        art: p14
      }
    ],
    quiz: [
      { q: 'Merre nézz, mielőtt lelépsz a zebrára?', options: ['Balra, jobbra, majd újra balra', 'Csak egyenesen előre, a túlsó járdára', 'Csak felfelé, a jelzőlámpa színére', 'Lefelé, a zebra fehér csíkjaira'], answer: 0, explain: 'Nálunk jobb oldalon haladnak az autók, ezért balra, jobbra, majd újra balra kell nézni.' },
      { q: 'Mit jelent a villogó zöld gyalogos jelzőlámpa?', options: ['Most kell gyorsan elindulni', 'Már ne lépj le az úttestre', 'A lámpa biztosan elromlott', 'Az autók most mind megállnak'], answer: 1, explain: 'Villogó zöldnél már nem szabad lelépni; aki már az úttesten van, az siessen át.' },
      { q: 'Milyen színű lámpa kell a kerékpár hátuljára?', options: ['Fehér', 'Világoskék', 'Zöld', 'Piros'], answer: 3, explain: 'Hátul piros lámpa és piros prizma, elöl fehér lámpa kell.' },
      { q: 'A KRESZ szerint hány centinél alacsonyabb gyereknek kell gyerekülés vagy ülésmagasító?', options: ['80 cm', '2 méter', '150 cm', '100 centi'], answer: 2, explain: 'A 150 cm-nél alacsonyabb gyereket testméretének megfelelő gyerekülésben kell utaztatni.' },
      { q: 'Mit jelent a kék, kerek tábla, rajta fehér kerékpárral?', options: ['Kerékpárút', 'Kerékpárral behajtani tilos', 'Kerékpárbolt a közelben', 'Kerékpárverseny lesz itt'], answer: 0, explain: 'A kék kör utasítást ad: ez a tábla a kerékpárutat jelzi.' },
      { q: 'Miért jó sötétben a láthatósági mellény?', options: ['Mert nagyon melegen tart a hidegben', 'Mert vízálló, és nem ázol el', 'Visszaveri a lámpák fényét', 'Mert így a rendőr nem állít meg'], answer: 2, explain: 'A fényvisszaverő csíkok visszaverik a fényszórók fényét, így az autósok messziről észrevesznek.' }
    ],
    stickers: {
      read: { name: 'Jelzőlámpa', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><rect x="46" y="74" width="8" height="20" fill="#6a6a6a"/><rect x="32" y="8" width="36" height="70" rx="8" fill="#3a3a3a"/><circle cx="50" cy="24" r="9" fill="#5a1a1a"/><circle cx="50" cy="43" r="9" fill="#5a4010"/><circle cx="50" cy="62" r="9" fill="#3ae06a"/><path d="M45 58 a6 6 0 0 1 6 -2" fill="none" stroke="#c8ffd8" stroke-width="2" stroke-linecap="round"/></g>' },
      quiz: { name: 'Bukósisak', svg: '<g stroke="#2b2b2b" stroke-width="2" stroke-linejoin="round"><path d="M12 66 C8 28 92 28 88 66 C76 58 24 58 12 66 Z" fill="#e8402a"/><path d="M30 38 C36 32 44 30 52 30 M60 32 C68 34 74 40 78 46" fill="none" stroke="#1d1d1d" stroke-width="5" stroke-linecap="round"/><path d="M20 54 h12 v5 h-12 Z" fill="#f4f4c0"/><path d="M18 66 L30 86 H70 L82 66" fill="none" stroke-width="2.4"/><rect x="44" y="82" width="12" height="8" fill="#2a2a2a"/></g>' }
    }
  });
})();
