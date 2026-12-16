/* Modell: mechanikus (kézi felhúzású) karóra szerkezete – a hátlap felől, ferdén felülről nézve, a hátlap levéve.
 * Bal lent külön kis rajz mutatja a számlapoldalt. Az erő útja: korona → kilincskerék → rugóház (főrugó) →
 * kerékmű (közép-, harmad-, negyedkerék) → gátlókerék → horgony → billegő hajszálrugóval.
 * Koordináták milliméterben: x jobbra, y felfelé (a szerkezet vastagsága), z hátrafelé (a képen felfelé). */
(function () {
  var NS = ' pointer-events="none"';
  var K = 13.5, OX = 470, OY = 356, SY = 0.85, SZ = 0.5;
  var shade = STUDIE.draw.shade;
  var VIEW = [0, -SZ, SY], LIGHT = norm([-0.45, 0.8, -0.4]);
  function f(n) { return (+n).toFixed(1); }
  function norm(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function P(x, y, z) { return [OX + K * x, OY - K * (SY * y + SZ * z)]; }
  function Pa(p) { return P(p[0], p[1], p[2]); }
  function pts(a) { return a.map(function (p) { var q = Pa(p); return f(q[0]) + ',' + f(q[1]); }).join(' '); }
  function dpath(a) { return 'M' + pts(a).replace(/ /g, ' L') + ' Z'; }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function lit(n) { return 0.66 + 0.42 * Math.max(0, dot(n, LIGHT)); }
  /* kör a vízszintes (y = állandó) síkban */
  function ring(cx, cz, y, r, n, a0, a1) { var a = [], N = n || 40; a0 = a0 || 0; a1 = a1 == null ? 2 * Math.PI : a1; for (var i = 0; i < N; i++) { var t = a0 + (a1 - a0) * i / N; a.push([cx + r * Math.cos(t), y, cz + r * Math.sin(t)]); } return a; }
  function disc(cx, cz, y, r, fill, extra) { return '<polygon points="' + pts(ring(cx, cz, y, r)) + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.4)" stroke-width=".7"' : extra) + '/>'; }
  function annulus(cx, cz, y, r0, r1, fill, extra) { return '<path fill-rule="evenodd" d="' + dpath(ring(cx, cz, y, r1, 48)) + ' ' + dpath(ring(cx, cz, y, r0, 48)) + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.35)" stroke-width=".6"' : extra) + '/>'; }
  /* Tetszőleges tengelyű henger: a néző felé eső palástcsíkok + a látható véglap. */
  function cyl(c0, c1, r, col, opt) {
    opt = opt || {};
    var u = norm([c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]]);
    var a = norm(cross(u, Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), b = cross(u, a);
    var n = opt.n || 32, s = '', i;
    function rg(c, t) { return [c[0] + r * (a[0] * Math.cos(t) + b[0] * Math.sin(t)), c[1] + r * (a[1] * Math.cos(t) + b[1] * Math.sin(t)), c[2] + r * (a[2] * Math.cos(t) + b[2] * Math.sin(t))]; }
    for (i = 0; i < n; i++) {
      var t0 = i / n * 2 * Math.PI, t1 = (i + 1) / n * 2 * Math.PI, m = (t0 + t1) / 2;
      var nm = [a[0] * Math.cos(m) + b[0] * Math.sin(m), a[1] * Math.cos(m) + b[1] * Math.sin(m), a[2] * Math.cos(m) + b[2] * Math.sin(m)];
      if (dot(nm, VIEW) >= 0.02) continue;
      var c = opt.stripes && i % 2 ? shade(col, lit(nm) * 0.82) : shade(col, lit(nm));
      s += '<polygon points="' + pts([rg(c0, t0), rg(c0, t1), rg(c1, t1), rg(c1, t0)]) + '" fill="' + c + '" stroke="' + c + '" stroke-width=".5"/>';
    }
    if (opt.noCap) return s;
    var up = dot(u, VIEW) < 0, cc = up ? c1 : c0, cn = up ? u : [-u[0], -u[1], -u[2]], cap = [];
    if (Math.abs(dot(u, VIEW)) < 0.05) return s;
    for (i = 0; i < n; i++) cap.push(rg(cc, i / n * 2 * Math.PI));
    return s + '<polygon points="' + pts(cap) + '" fill="' + (opt.cap || shade(col, lit(cn) * 1.04)) + '" stroke="rgba(0,0,0,.4)" stroke-width=".7"/>';
  }
  /* Fogaskerék a vízszintes síkban: alsó (sötét) és felső kontúr, küllőablakok, agy. */
  function gearPts(cx, cz, y, R, teeth, h, esc) {
    var a = [], step = 2 * Math.PI / teeth;
    for (var i = 0; i < teeth; i++) {
      var t = i * step;
      if (esc) { a.push([cx + (R - h) * Math.cos(t), y, cz + (R - h) * Math.sin(t)]); a.push([cx + R * Math.cos(t + step * 0.55), y, cz + R * Math.sin(t + step * 0.55)]); a.push([cx + R * Math.cos(t + step * 0.72), y, cz + R * Math.sin(t + step * 0.72)]); a.push([cx + (R - h * 0.7) * Math.cos(t + step * 0.8), y, cz + (R - h * 0.7) * Math.sin(t + step * 0.8)]); }
      else { a.push([cx + (R - h) * Math.cos(t), y, cz + (R - h) * Math.sin(t)]); a.push([cx + R * Math.cos(t + step * 0.2), y, cz + R * Math.sin(t + step * 0.2)]); a.push([cx + R * Math.cos(t + step * 0.5), y, cz + R * Math.sin(t + step * 0.5)]); a.push([cx + (R - h) * Math.cos(t + step * 0.7), y, cz + (R - h) * Math.sin(t + step * 0.7)]); }
    }
    return a;
  }
  function gear(cx, cz, y0, y1, R, teeth, col, opt) {
    opt = opt || {};
    var h = opt.h || Math.min(0.45, R * 0.1), s = '';
    s += '<polygon points="' + pts(gearPts(cx, cz, y0, R, teeth, h, opt.esc)) + '" fill="' + shade(col, 0.55) + '"/>';
    s += '<polygon points="' + pts(gearPts(cx, cz, y1, R, teeth, h, opt.esc)) + '" fill="' + col + '" stroke="' + shade(col, 0.6) + '" stroke-width=".5"/>';
    var sp = opt.spokes == null ? 4 : opt.spokes;
    if (sp) {
      var rO = R - h - Math.max(0.35, R * 0.1), rH = Math.max(0.6, R * 0.26), w = Math.min(0.3, 0.9 / R);
      for (var i = 0; i < sp; i++) {
        var a0 = i / sp * 2 * Math.PI + w + (opt.rot || 0), a1 = (i + 1) / sp * 2 * Math.PI - w + (opt.rot || 0);
        s += '<polygon points="' + pts(ring(cx, cz, y1, rO, 10, a0, a1).concat([[cx + rO * Math.cos(a1), y1, cz + rO * Math.sin(a1)]]).concat(ring(cx, cz, y1, rH, 6, a1, a0)).concat([[cx + rH * Math.cos(a0), y1, cz + rH * Math.sin(a0)]])) + '" fill="rgba(28,24,18,.62)"/>';
      }
    }
    s += disc(cx, cz, y1 + 0.01, Math.max(0.35, R * 0.12), shade(col, 0.8));
    return s;
  }
  /* Kapszula alakú lap (a, b középpontok, w szélesség) – a hidakhoz. */
  function capsule(a, b, w) {
    var dx = b[0] - a[0], dz = b[1] - a[1], ang = Math.atan2(dz, dx), r = w / 2, out = [], i;
    for (i = 0; i <= 10; i++) { var t = ang + Math.PI / 2 + i / 10 * Math.PI; out.push([a[0] + r * Math.cos(t), a[1] + r * Math.sin(t)]); }
    for (i = 0; i <= 10; i++) { var t2 = ang - Math.PI / 2 + i / 10 * Math.PI; out.push([b[0] + r * Math.cos(t2), b[1] + r * Math.sin(t2)]); }
    return out;
  }
  /* Hasáb: 2D sokszög (x, z) kihúzva y0 → y1 között; a néző felé eső oldalak + a tető. */
  function prism(poly, y0, y1, col, topExtra) {
    var s = '', n = poly.length, cw = 0, i;
    for (i = 0; i < n; i++) { var p = poly[i], q = poly[(i + 1) % n]; cw += (q[0] - p[0]) * (q[1] + p[1]); }
    var sgn = cw > 0 ? 1 : -1;
    for (i = 0; i < n; i++) {
      var a = poly[i], b = poly[(i + 1) % n], nx = (b[1] - a[1]) * sgn, nz = -(b[0] - a[0]) * sgn;
      if (nz * SY >= -0.0001) continue;
      var c = shade(col, 0.62 + 0.15 * Math.max(0, -nx));
      s += '<polygon points="' + pts([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]]) + '" fill="' + c + '" stroke="' + c + '" stroke-width=".4"/>';
    }
    return s + '<polygon points="' + pts(poly.map(function (p) { return [p[0], y1, p[1]]; })) + '" fill="' + col + '"' + (topExtra || ' stroke="rgba(0,0,0,.35)" stroke-width=".7" stroke-linejoin="round"') + '/>';
  }
  function screw(x, z, y, r) {
    var c = Pa([x, y, z]);
    return disc(x, z, y, r || 0.6, '#2f5a9a', ' stroke="#132a4d" stroke-width=".6"') +
      '<line x1="' + f(c[0] - (r || 0.6) * K * 0.8) + '" y1="' + f(c[1] + 1) + '" x2="' + f(c[0] + (r || 0.6) * K * 0.8) + '" y2="' + f(c[1] - 1) + '" stroke="#0d1a30" stroke-width="1.2"' + NS + '/>';
  }
  function jewel(x, z, y, r) {
    var c = Pa([x, y, z]);
    return disc(x, z, y, r || 0.55, '#c3123f', ' stroke="#6d0a24" stroke-width=".6"') +
      '<ellipse cx="' + f(c[0] - 1.6) + '" cy="' + f(c[1] - 0.8) + '" rx="1.6" ry="0.8" fill="rgba(255,255,255,.75)"' + NS + '/>';
  }

  var BRASS = '#d1a84e', GOLD = '#d9b860', STEEL = '#aab4bf', RHOD = '#cfd5db';
  /* a kerekek és tengelyek helye (x, z) */
  var B = [-4.8, 3.6], C = [0, 0], T = [2.76, -3.68], F = [6.44, -3.31], E = [7.85, -7.77], H = [5.07, -8.58], BW = [1.5, -9.6];

  var defs = '<defs>' +
    '<radialGradient id="ko-shadow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="ko-dial" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fbfaf5"/><stop offset="1" stop-color="#e4e1d6"/></radialGradient>' +
    '<linearGradient id="ko-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".5" stop-color="#aab4bf"/><stop offset="1" stop-color="#6d7783"/></linearGradient>' +
    '</defs>';

  var backdrop = defs +
    txt(14, 26, 'Mechanikus karóra – szerkezet', 'lbl', ' font-size="16"') +
    txt(14, 44, 'a hátlap felől, a hátlapot levéve · bal lent: a számlapoldal', 'lbl-muted') +
    '<g' + NS + '><rect x="604" y="18" width="214" height="96" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(616, 38, 'Az óra „ütemadója”', 'lbl', ' font-size="12"') +
    txt(616, 56, 'billegő: 4 teljes lengés / s (4 Hz)', 'lbl-muted', ' font-size="11"') +
    txt(616, 72, '= 28 800 „tikk” óránként', 'lbl-muted', ' font-size="11"') +
    txt(616, 88, 'járástartalék: kb. 40–50 óra', 'lbl-muted', ' font-size="11"') +
    txt(616, 104, 'az erő útja: 12 → 4 → 5 → 6 → 7 → 8', 'lbl-muted', ' font-size="11"') + '</g>' +
    '<ellipse cx="470" cy="400" rx="280" ry="80" fill="url(#ko-shadow)"' + NS + '/>';

  /* ---------- 1. Tok (tokközép, csatok) ---------- */
  var tok = '';
  [[-9.6, 15], [6.6, 15]].forEach(function (l) { tok += prism([[l[0], l[1]], [l[0] + 3, l[1]], [l[0] + 3, l[1] + 6.5], [l[0], l[1] + 6.5]], -2.8, 0.6, '#b9c2cc'); });   // hátsó csatok
  tok += cyl([0, -3, 0], [0, 1.2, 0], 17.5, '#b9c2cc', { noCap: true, n: 48 }) +
    annulus(0, 0, 1.2, 14.4, 17.5, 'url(#ko-steel)', ' stroke="#5d6672" stroke-width=".8"') +
    '<path fill-rule="evenodd" d="' + dpath(ring(0, 0, 1.2, 14.4, 48)) + '" fill="none" stroke="#3a4048" stroke-width="1"' + NS + '/>' +
    annulus(0, 0, 1.22, 15.4, 15.55, 'rgba(0,0,0,.18)', '');
  [[-9.6, -21.5], [6.6, -21.5]].forEach(function (l) { tok += prism([[l[0], l[1]], [l[0] + 3, l[1]], [l[0] + 3, l[1] + 6.5], [l[0], l[1] + 6.5]], -2.8, 0.6, '#b9c2cc'); });  // elülső csatok
  [[-8.1, 19.6], [8.1, 19.6], [-8.1, -19.6], [8.1, -19.6]].forEach(function (s) { var c = Pa([s[0], 0.61, s[1]]); tok += '<ellipse cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" rx="5" ry="2.5" fill="#4a525c"' + NS + '/>'; });

  /* ---------- 2. Számlap és mutatók (külön kis rajz, elölről) ---------- */
  var DC = [116, 484], DR = 60;
  var szam = '<circle cx="' + DC[0] + '" cy="' + DC[1] + '" r="' + (DR + 9) + '" fill="url(#ko-steel)" stroke="#5d6672" stroke-width="1"/>' +
    '<rect x="' + (DC[0] + DR + 7) + '" y="' + (DC[1] - 7) + '" width="10" height="14" rx="2" fill="#9aa3ad" stroke="#5d6672" stroke-width=".8"/>' +
    '<circle cx="' + DC[0] + '" cy="' + DC[1] + '" r="' + DR + '" fill="url(#ko-dial)" stroke="#8a929b" stroke-width="1"/>';
  for (var hi = 0; hi < 60; hi++) {
    var ha = hi / 60 * 2 * Math.PI - Math.PI / 2, big = hi % 5 === 0, r1 = DR - 4, r2 = DR - (big ? 13 : 7);
    if (big && hi === 30) continue;
    szam += '<line x1="' + f(DC[0] + r1 * Math.cos(ha)) + '" y1="' + f(DC[1] + r1 * Math.sin(ha)) + '" x2="' + f(DC[0] + r2 * Math.cos(ha)) + '" y2="' + f(DC[1] + r2 * Math.sin(ha)) + '" stroke="#2a2e33" stroke-width="' + (big ? 2.6 : 0.8) + '"' + NS + '/>';
  }
  szam += '<text x="' + DC[0] + '" y="' + (DC[1] - DR + 30) + '" text-anchor="middle" font-family="serif" font-size="14" font-weight="700" fill="#2a2e33"' + NS + '>12</text>' +
    '<text x="' + DC[0] + '" y="' + (DC[1] - 18) + '" text-anchor="middle" font-family="sans-serif" font-size="6.5" letter-spacing="1" fill="#5d6672"' + NS + '>MECHANIKUS</text>';
  // kis másodperc-számlap a 6-os helyén
  var SC = [DC[0], DC[1] + 30];
  szam += '<circle cx="' + SC[0] + '" cy="' + SC[1] + '" r="15" fill="#efece3" stroke="#a7a294" stroke-width=".8"/>';
  for (var si = 0; si < 12; si++) { var sa = si / 12 * 2 * Math.PI; szam += '<line x1="' + f(SC[0] + 13 * Math.cos(sa)) + '" y1="' + f(SC[1] + 13 * Math.sin(sa)) + '" x2="' + f(SC[0] + 10.5 * Math.cos(sa)) + '" y2="' + f(SC[1] + 10.5 * Math.sin(sa)) + '" stroke="#5d6672" stroke-width=".7"' + NS + '/>'; }
  function hand(cx, cy, ang, len, w, col) { var a = ang * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a), px = -uy, py = ux; return '<polygon points="' + [[cx - ux * len * 0.18, cy - uy * len * 0.18], [cx + px * w, cy + py * w], [cx + ux * len, cy + uy * len], [cx - px * w, cy - py * w]].map(function (q) { return f(q[0]) + ',' + f(q[1]); }).join(' ') + '" fill="' + col + '" stroke="#111" stroke-width=".5"/>'; }
  szam += hand(SC[0], SC[1], 200, 12, 1, '#c62828') + '<circle cx="' + SC[0] + '" cy="' + SC[1] + '" r="1.6" fill="#2a2e33"/>' +
    hand(DC[0], DC[1], 305, 40, 3.4, '#2f3a48') + hand(DC[0], DC[1], 60, 56, 2.6, '#2f3a48') +
    '<circle cx="' + DC[0] + '" cy="' + DC[1] + '" r="3.4" fill="#2f3a48" stroke="#111" stroke-width=".6"/>' +
    txt(DC[0] - 78, DC[1] - DR - 16, 'a számlapoldal (elölről)', 'lbl-muted', ' font-size="11"');

  /* ---------- 3. Platina (alaplap) perlázással ---------- */
  var plat = cyl([0, -0.4, 0], [0, 1.6, 0], 14, RHOD, { n: 56 });
  for (var gx = -13; gx <= 13; gx += 1.35) for (var gz = -13; gz <= 13; gz += 1.35) {
    if (gx * gx + gz * gz > 12.8 * 12.8) continue;
    plat += '<polygon points="' + pts(ring(gx, gz, 1.61, 0.8, 12)) + '" fill="rgba(255,255,255,.12)" stroke="rgba(90,100,112,.2)" stroke-width=".5"' + NS + '/>';
  }
  plat += cyl([C[0], 1.6, C[1]], [C[0], 2.2, C[1]], 0.9, '#9aa3ad');

  /* ---------- 4. Rugóház a főrugóval (a fedél kivágva) ---------- */
  var rh = cyl([B[0], 1.6, B[1]], [B[0], 3.9, B[1]], 4.75, BRASS, { noCap: true }) +
    disc(B[0], B[1], 3.5, 4.45, '#3a3226', '');
  var spr = [];
  for (var sp = 0; sp <= 7 * 40; sp++) { var st = sp / 40 * 2 * Math.PI, srad = 1.1 + (4.25 - 1.1) * sp / 280; spr.push([B[0] + srad * Math.cos(st), 3.52, B[1] + srad * Math.sin(st)]); }
  rh += '<polyline points="' + pts(spr) + '" fill="none" stroke="#8fa6bf" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<polyline points="' + pts(spr) + '" fill="none" stroke="#d5e2ef" stroke-width=".7" stroke-linejoin="round"' + NS + '/>' +
    cyl([B[0], 3.5, B[1]], [B[0], 4.0, B[1]], 1.0, '#6d7783') +
    '<path fill-rule="evenodd" d="' + dpath(gearPts(B[0], B[1], 3.75, 5.05, 72, 0.32)) + ' ' + dpath(ring(B[0], B[1], 3.75, 4.45, 48)) + '" fill="' + shade(BRASS, 0.55) + '"/>' +
    '<path fill-rule="evenodd" d="' + dpath(gearPts(B[0], B[1], 4.05, 5.05, 72, 0.32)) + ' ' + dpath(ring(B[0], B[1], 4.05, 4.45, 48)) + '" fill="' + BRASS + '" stroke="' + shade(BRASS, 0.6) + '" stroke-width=".4"/>';

  /* ---------- 5. Kerékmű: harmadkerék, negyedkerék (másodperc), középkerék (perc) ---------- */
  var kerek = cyl([T[0], 1.6, T[1]], [T[0], 3.0, T[1]], 0.45, '#8e97a2') + gear(T[0], T[1], 2.75, 3.0, 3.1, 60, GOLD, { spokes: 4, rot: 0.4 }) +
    cyl([F[0], 1.6, F[1]], [F[0], 3.6, F[1]], 0.4, '#8e97a2') + gear(F[0], F[1], 3.35, 3.6, 2.6, 60, GOLD, { spokes: 4, rot: 0.1 }) +
    gear(C[0], C[1], 4.35, 4.65, 3.9, 64, GOLD, { spokes: 4, rot: 0.75 }) +
    cyl([T[0], 3.0, T[1]], [T[0], 4.1, T[1]], 0.62, '#7d8792', { stripes: true }) +                     // harmadkerék fogaskereke (hajtókerék a középkeréktől)
    cyl([F[0], 3.6, F[1]], [F[0], 4.4, F[1]], 0.5, '#7d8792', { stripes: true });

  /* ---------- 6. Gátlókerék ---------- */
  var gatlo = cyl([E[0], 1.6, E[1]], [E[0], 3.2, E[1]], 0.35, '#8e97a2') +
    gear(E[0], E[1], 2.95, 3.2, 2.15, 15, '#b8c2cd', { esc: true, h: 0.7, spokes: 5 }) +
    cyl([E[0], 3.2, E[1]], [E[0], 3.8, E[1]], 0.5, '#7d8792', { stripes: true });

  /* ---------- 7. Horgony (a raklapkövekkel) ---------- */
  var hdir = norm([BW[0] - H[0], 0, BW[1] - H[1]]), hx = hdir[0], hz = hdir[2];
  var horn = [H[0] + hx * 2.6, H[1] + hz * 2.6];
  var ea = Math.atan2(H[1] - E[1], H[0] - E[0]);
  var pIn = [E[0] + 2.45 * Math.cos(ea + 0.62), E[1] + 2.45 * Math.sin(ea + 0.62)], pOut = [E[0] + 2.45 * Math.cos(ea - 0.62), E[1] + 2.45 * Math.sin(ea - 0.62)];
  var horgony = prism(capsule(H, horn, 0.55), 3.3, 3.55, '#b8c2cd') +
    prism(capsule(H, pIn, 0.6), 3.3, 3.55, '#b8c2cd') + prism(capsule(H, pOut, 0.6), 3.3, 3.55, '#b8c2cd') +
    prism([[horn[0] - 0.35, horn[1] - 0.45], [horn[0] + 0.35, horn[1] - 0.45], [horn[0] + 0.35, horn[1] + 0.45], [horn[0] - 0.35, horn[1] + 0.45]], 3.3, 3.6, '#c3ccd5') +
    prism(capsule(pIn, [pIn[0] - (pIn[0] - E[0]) * 0.18, pIn[1] - (pIn[1] - E[1]) * 0.18], 0.45), 3.3, 3.62, '#d6204a') +
    prism(capsule(pOut, [pOut[0] - (pOut[0] - E[0]) * 0.18, pOut[1] - (pOut[1] - E[1]) * 0.18], 0.45), 3.3, 3.62, '#d6204a') +
    cyl([H[0], 3.3, H[1]], [H[0], 3.75, H[1]], 0.45, '#7d8792');

  /* ---------- 8. Billegő (lendkerék) ---------- */
  var bil = disc(BW[0], BW[1], 3.55, 0.9, '#9aa3ad') + jewel(BW[0] + hx * -0.1 + (horn[0] - BW[0]) * 0.32, BW[1] + (horn[1] - BW[1]) * 0.32, 3.58, 0.22) +
    cyl([BW[0], 3.9, BW[1]], [BW[0], 4.3, BW[1]], 3.6, GOLD, { noCap: true, n: 48 }) +
    annulus(BW[0], BW[1], 4.3, 3.1, 3.6, GOLD, ' stroke="#8a6a20" stroke-width=".6"');
  for (var ai = 0; ai < 3; ai++) {
    var aa = ai / 3 * 2 * Math.PI + 0.5, ax = Math.cos(aa), az = Math.sin(aa);
    bil += prism(capsule([BW[0] + ax * 0.5, BW[1] + az * 0.5], [BW[0] + ax * 3.2, BW[1] + az * 3.2], 0.5), 4.05, 4.3, GOLD);
  }
  for (var bs = 0; bs < 12; bs++) { var ba = bs / 12 * 2 * Math.PI; bil += disc(BW[0] + 3.35 * Math.cos(ba), BW[1] + 3.35 * Math.sin(ba), 4.31, 0.2, '#7a5c1c', ''); }
  bil += cyl([BW[0], 3.5, BW[1]], [BW[0], 4.6, BW[1]], 0.3, '#7d8792');

  /* ---------- 9. Hajszálrugó ---------- */
  var hsp = [];
  for (var hs = 0; hs <= 12 * 36; hs++) { var ht = hs / 36 * 2 * Math.PI, hr = 0.55 + (2.55 - 0.55) * hs / (12 * 36); hsp.push([BW[0] + hr * Math.cos(ht), 4.6, BW[1] + hr * Math.sin(ht)]); }
  var hstud = [BW[0] - 3.0, BW[1] + 1.6];
  hsp.push([hstud[0], 4.6, hstud[1]]);
  var haj = '<polyline points="' + pts(hsp) + '" fill="none" stroke="#3f5f8f" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<polyline points="' + pts(hsp) + '" fill="none" stroke="#9fb7d8" stroke-width=".45" stroke-linejoin="round"' + NS + '/>' +
    disc(BW[0], BW[1], 4.61, 0.55, '#6d7783') + prism([[hstud[0] - 0.35, hstud[1] - 0.35], [hstud[0] + 0.35, hstud[1] - 0.35], [hstud[0] + 0.35, hstud[1] + 0.35], [hstud[0] - 0.35, hstud[1] + 0.35]], 4.4, 5.0, '#9aa3ad');

  /* ---------- 10. Hidak (rugóházhíd, kerékhíd, horgonyhíd, billegőhíd) csavarokkal ---------- */
  var HY0 = 5.0, HY1 = 5.55, BRG = '#d7dce1';
  var hid = prism(capsule([-12.3, 6.4], [-3.2, 2.0], 3.4), HY0, HY1, BRG) +
    prism(capsule([-10.6, 0.4], [-5.2, 3.2], 2.6), HY0, HY1, BRG) +
    prism(capsule([0, 0], T, 2.4), HY0, HY1, BRG) + prism(capsule(T, F, 2.4), HY0, HY1, BRG) + prism(capsule(F, [12.2, -3.4], 2.4), HY0, HY1, BRG) +
    prism(capsule([0, 0], [4.5, 2.6], 2.4), HY0, HY1, BRG) +
    prism(capsule(E, H, 1.9), HY0, HY1, BRG) + prism(capsule(E, [10.6, -8.6], 1.9), HY0, HY1, BRG) +
    prism(capsule([-7.0, -11.0], [-3.6, -10.6], 3.0), HY0 + 0.5, HY1 + 0.5, BRG) + prism(capsule([-3.6, -10.6], BW, 1.7), HY0 + 0.5, HY1 + 0.5, BRG) +
    prism(ring(BW[0], BW[1], 0, 1.35, 20).map(function (p) { return [p[0], p[2]]; }), HY0 + 0.5, HY1 + 0.5, BRG);
  // genfi csíkozás a kerékhídon (díszítés)
  for (var gs = -0.4; gs < 12; gs += 1.3) hid += '<polyline points="' + pts([[gs, HY1 + 0.01, 1.2 - gs * 0.28], [gs + 0.7, HY1 + 0.01, -1.2 - gs * 0.28]]) + '" stroke="rgba(255,255,255,.35)" stroke-width="2.2" fill="none"' + NS + '/>';
  // szabályozó (finomállító) a billegőhídon és az ütésvédő rugó helye
  hid += prism(capsule(BW, [BW[0] + 2.4, BW[1] + 2.0], 0.5), HY1 + 0.5, HY1 + 0.65, '#9aa3ad');
  var lyre = Pa([BW[0], HY1 + 0.52, BW[1]]);
  hid += '<path d="M' + f(lyre[0] - 9) + ' ' + f(lyre[1] + 2) + ' C' + f(lyre[0] - 9) + ' ' + f(lyre[1] - 7) + ' ' + f(lyre[0] + 9) + ' ' + f(lyre[1] - 7) + ' ' + f(lyre[0] + 9) + ' ' + f(lyre[1] + 2) + '" fill="none" stroke="#c9a14a" stroke-width="1.5"' + NS + '/>';
  [[-11.2, 5.6], [-10.3, 1.0], [11.4, -3.2], [10.0, -8.4], [-6.6, -10.8], [3.9, 2.3]].forEach(function (s) { hid += screw(s[0], s[1], s[0] < -6 && s[1] < -9 ? HY1 + 0.52 : HY1 + 0.02, 0.62); });

  /* ---------- 11. Kövek (szintetikus rubin csapágyak) ---------- */
  var kov = jewel(C[0], C[1], HY1 + 0.03, 0.62) + jewel(T[0], T[1], HY1 + 0.03) + jewel(F[0], F[1], HY1 + 0.03) +
    jewel(E[0], E[1], HY1 + 0.03, 0.48) + jewel(H[0], H[1], HY1 + 0.03, 0.48) + jewel(BW[0], BW[1], HY1 + 0.54, 0.5);

  /* ---------- 12. Felhúzószerkezet: korona, felhúzószár, koronakerék, kilincskerék, kilincs ---------- */
  var CW = [-9.6, 4.1];
  var felh = cyl([-14.2, 0.7, 0.6], [-18.3, 0.7, 0.6], 0.42, '#9aa3ad') +
    cyl([-18.2, 0.7, 0.6], [-21.2, 0.7, 0.6], 2.1, '#c3ccd5', { stripes: true, n: 40 }) +
    gear(CW[0], CW[1], 5.6, 5.95, 1.45, 18, '#b8c2cd', { spokes: 0 }) +
    gear(B[0], B[1], 5.6, 6.0, 3.0, 48, '#c3ccd5', { spokes: 0, h: 0.25 });
  for (var sb = 0; sb < 24; sb++) { var sa2 = sb / 24 * 2 * Math.PI; felh += '<polyline points="' + pts([[B[0] + 0.9 * Math.cos(sa2), 6.01, B[1] + 0.9 * Math.sin(sa2)], [B[0] + 2.55 * Math.cos(sa2), 6.01, B[1] + 2.55 * Math.sin(sa2)]]) + '" stroke="rgba(255,255,255,.35)" stroke-width=".7" fill="none"' + NS + '/>'; }
  felh += screw(B[0], B[1], 6.02, 0.85) + screw(CW[0], CW[1], 5.97, 0.5) +
    prism(capsule([B[0] + 3.4, B[1] - 1.9], [B[0] + 2.1, B[1] - 3.0], 0.45), 5.6, 5.95, '#9aa3ad');            // kilincs (visszaforgásgátló)

  STUDIE.addModel({
    id: 'karora',
    title: 'Mechanikus karóra',
    icon: '⌚',
    color: '#7a6a3a',
    category: 'Finommechanika',
    keywords: 'mechanikus karóra óra óraszerkezet kaliber szerkezet rugóház főrugó felhúzás korona felhúzószár kilincskerék koronakerék kerékmű középkerék harmadkerék negyedkerék fogaskerék gátlókerék horgony svájci horgonyos gátlás billegő hajszálrugó lendkerék kő rubin csapágy platina híd ütésvédelem Incabloc automata rotor tourbillon Huygens Mudge Breguet Harwood kvarc rezgés frekvencia 28800',
    summary: 'Egy felhúzott rugó, néhány fogaskerék és egy másodpercenként négyszer ide-oda lengő kis kerék: elem nélkül is pontosan mutatja az időt. A billegő a „szív”, a gátlás adagolja a rugó erejét lépésenként.',
    scale: 'a szerkezet kb. 25–30 mm átmérőjű és 4–6 mm vastag; kb. 100–200 alkatrész, a billegő 4 Hz-cel leng',
    viewBox: '0 0 830 580',
    backdrop: backdrop,
    intro: 'A mechanikus óra energiája egy feltekert **főrugóban** tárolódik, amely a **rugóházban** van. Ha a **koronát** tekered, felhúzod a rugót. A rugó lassan kitekeredne, és forgatná a **fogaskerekeket** – de ha semmi sem fékezné, pár másodperc alatt lepörögne. Ezért van az órában **gátlás**: a **gátlókerék** és a **horgony** csak apró lépésekben engedi tovább a kerekeket, a lépések ütemét pedig a **billegő** adja, amely a **hajszálrugóval** együtt egyenletesen leng ide-oda, mint egy inga. Minden lengésnél a horgony egy fogat enged tovább, és közben egy kis lökést ad a billegőnek, hogy ne álljon meg. Ez a jellegzetes **tik-tak**.\n\nA fogaskerekek áttételei úgy vannak méretezve, hogy a **középkerék** óránként, a **negyedkerék** percenként egyet forduljon – ezekre kerül a perc-, illetve a másodpercmutató. A tengelyek **kövekben** (szintetikus rubinokban) forognak, mert azok kemények és kicsi rajtuk a súrlódás. Egy jó szerkezet naponta csak néhány másodpercet tér el.',
    parts: [
      {
        id: 'tok', z: 0, name: 'Tok (tokközép, csatok)', svg: tok, explode: [0, 34], badge: P(-15.9, 1.2, -6), en: 'watch case (case middle, lugs)',
        what: 'A tok védi a szerkezetet a portól, a víztől és az ütésektől. A **tokközépbe** illesztik a szerkezetet, elöl az **üveg**, hátul a **hátlap** zárja (a rajzon le van véve). A **csatokhoz** (fülekhez) rugós tüskékkel rögzítik a szíjat. A korona mellett **tömítőgyűrűk** akadályozzák meg, hogy víz jusson be.',
        madeOf: 'Rozsdamentes acél (gyakran 316L), titán, arany vagy kerámia tok; az üveg **zafírkristály** (mesterséges korund, nagyon karcálló) vagy ásványi üveg; gumi (O-gyűrű) tömítések.',
        how: 'A tokot acélrúdból vagy kovácsolt nyersdarabból **CNC-gépen marják** és esztergálják, majd csiszolják és polírozzák – a szálcsiszolt és fényes felületek váltakozása kézi munka. A kész tokot nyomás alatt **vízállóságra** tesztelik.',
        fact: 'A „vízálló 30 m” felirat nem azt jelenti, hogy 30 méterre le lehet merülni vele: ez egy laboratóriumi nyomáspróba értéke, a gyakorlatban csak fröccsenő víz ellen véd.'
      },
      {
        id: 'szamlap', z: 1, name: 'Számlap és mutatók (mutatómű)', svg: szam, explode: [0, 0], badge: [DC[0] - 48, DC[1] - 46], en: 'dial and hands (motion works)',
        what: 'A számlap a szerkezet **másik oldalán** van, ezért külön rajz mutatja. A **percmutató** közvetlenül a középkerék tengelyén ül (óránként egyet fordul), az **óramutatót** egy kis fogaskerék-áttétel, a **mutatómű** lassítja 12-szer. A **másodpercmutató** ennél az órán egy kis külön számlapon, a 6-os helyén van, mert a negyedkerék tengelye nem középen van („kis másodperc”). Ha kihúzod a koronát, a mutatók állíthatók.',
        madeOf: 'Sárgaréz vagy ezüst **számlaplap** galvanizált, festett vagy lakkozott felülettel; felrakott fém indexek; acél vagy sárgaréz mutatók, a sötétben világító jelölésekhez fénytároló festék (pl. stroncium-aluminát).',
        how: 'A számlap korongját kistancolják, a felületét (pl. napsugár-mintát) gépen vagy kézzel csiszolják, majd galvanizálják vagy lakkozzák. A feliratokat **tampon­nyomással** viszik fel, az indexeket apró lábaikkal a lapba szegecselik. A mutatókat vékony lemezből vágják, polírozzák vagy hőkezeléssel kékre színezik.',
        uni: 'A mutatómű 12:1 áttétele két lépésben valósul meg, pl. `(10/30)·(8/32) = 1/12`. Mivel a perccső és az órakerék közös tengelyen forog, a két fogaskerékpár **tengelytávolságának** azonosnak kell lennie: azonos modul mellett ez a fogszám-összegek egyenlőségét jelenti (10 + 30 = 8 + 32 = 40).',
        fact: 'A reklámfotókon az órák szinte mindig 10:10-et mutatnak: így a mutatók nem takarják el a márkajelzést, és a számlap „mosolygósnak” látszik.'
      },
      {
        id: 'platina', z: 1, name: 'Platina (alaplap)', svg: plat, explode: [0, 34], badge: P(-9.5, 1.6, -9), en: 'main plate (pillar plate)',
        what: 'A szerkezet „alaplapja”: egy kerek fémlap, amelyben pontos helyre fúrt furatok és mélyedések vannak. Erre épül fel minden: a kerekek tengelyei ide és a felettük lévő **hidakba** illeszkednek. A felületén látható pici, egymásba érő körök a **perlázás** – díszítés, de a port is jobban megfogja.',
        madeOf: '**Sárgaréz** (réz–cink ötvözet), amelyet a korrózió ellen **ródiummal** vagy nikkellel bevonnak – ettől ezüstös. Olcsóbb szerkezetekben egyszerűbb bevonat.',
        how: 'A lapot sárgaréz lemezből kivágják, majd **CNC-gépen** mikrométeres pontossággal kifúrják és kimarják a furatokat és a kerekeknek való mélyedéseket. A perlázást egy forgó csiszolócsap készíti, sok egymást átfedő pöttyel. Végül galvanizálják.',
        fact: 'Egy platinán gyakran több mint száz különféle furat, menet és mélyedés van – a pontosság a mikrométer (ezred milliméter) nagyságrendjében van.'
      },
      {
        id: 'rugohaz', z: 2, name: 'Rugóház és főrugó', svg: rh, explode: [-96, -10], badge: P(-9.6, 3.9, 1.5), en: 'barrel and mainspring',
        terms: ['mechanika/hooke', 'mechanika/nyomatek'],
        what: 'Egy dob alakú, fogazott peremű „doboz”, benne egy hosszú, feltekert acélszalag: a **főrugó** (a rajzon a fedél ki van vágva, hogy látsszon). Felhúzáskor a rugó belső vége a tengellyel együtt feltekeredik, és **energiát tárol**. A rugó aztán lassan forgatja a rugóházat, annak fogazata pedig hajtja a kerekeket. Egy teljes felhúzás kb. **40–50 órára** elég (ez a járástartalék).',
        madeOf: 'Sárgaréz rugóház; a főrugó különleges, rugalmas **kobalt–nikkel–króm ötvözet** (pl. Nivaflex), régen szénacél. A rugó vastagsága kb. 0,1 mm, hossza akár 30–50 cm.',
        how: 'A rugószalagot többször hengerlik és hőkezelik, majd S alakban vagy spirálisan előformázzák, és gép tekeri a rugóházba. A rugóház belső falára kenőanyag kerül, hogy a rugó egyenletesen csússzon.',
        uni: 'A rugó által tárolt energia `W = ½·M·φ` (ha a nyomaték lineárisan nő az elfordulással: `M = c·φ`). A gyakorlatban a nyomaték–elfordulás jelleggörbe nem lineáris: a teljesen felhúzott és a majdnem lejárt rugó nyomatéka eltér, ami a billegő **amplitúdóját**, és kis mértékben a járást is befolyásolja. Ezért gyakran csak a jelleggörbe középső, laposabb szakaszát használják. Automata órákban a rugó vége egy **csúszó kapocs**, hogy a teljesen felhúzott rugó ne szakadjon el.',
        fact: 'Az automata órákban egy félkör alakú lengősúly (**rotor**) a kéz mozgásából húzza fel a főrugót – így az óra viselés közben magától fel van húzva.'
      },
      {
        id: 'kerekmu', z: 3, name: 'Kerékmű (közép-, harmad- és negyedkerék)', svg: kerek, explode: [10, -46], badge: P(2.6, 4.7, 2.8), en: 'going train (centre, third and fourth wheels)',
        terms: ['mechanika/nyomatek'],
        what: 'A fogaskerekek sora viszi tovább a rugó erejét a gátlásig. Minden nagy kerék egy kis fogaskereket (**kiskereket** vagy fogaskerék-tengelyt) hajt, így a forgás lépésről lépésre gyorsul. A **középkerék** óránként fordul egyet (a percmutató tengelye), a **harmadkerék** közvetít, a **negyedkerék** percenként fordul egyet (ezen a másodpercmutató van). A kerekek **küllős** kialakításúak, hogy könnyebbek legyenek.',
        madeOf: 'A kerekek **sárgarézből** vagy aranyozott rézötvözetből, a kiskerekek (fogaskerék-tengelyek) **edzett acélból** készülnek, mert ezek fogai kopnak jobban.',
        how: 'A kerekeket vékony lemezből kistancolják, majd **lefejtőmarással** vágják a fogakat; a küllőket és a felületet csiszolják vagy díszítik. A kiskerekeket acélrúdból esztergálják, edzik és polírozzák, majd a kerekeket rászegecselik.',
        uni: 'Az áttétel a hajtó kerék és a hajtott kiskerék fogszámának hányadosa. Egy tipikus sor: középkerék 80 fog → harmadkerék kiskereke 10 fog (8×), harmadkerék 75 fog → negyedkerék kiskereke 10 fog (7,5×), így a negyedkerék `8 · 7,5 = 60`-szor gyorsabban forog, mint a középkerék: **óránként 60-szor**, azaz percenként egyszer. A nyomaték közben ugyanennyiszer csökken (veszteségek nélkül `M₁·ω₁ = M₂·ω₂`). Az óraiparban a fogprofil gyakran **cikloisos**, mert kis fogszámú kiskerekeknél ez kedvezőbb a súrlódás szempontjából.',
        fact: 'A középkerék tengelye „lyukas”: a csövön át vezet a percmutató tengelye a számlap felé – ezért van a perc- és óramutató egy középpontban.'
      },
      {
        id: 'gatlokerek', z: 4, name: 'Gátlókerék', svg: gatlo, explode: [128, -16], badge: P(10.4, 3.2, -6.6), en: 'escape wheel',
        what: 'Különleges, ferde, horog alakú fogakkal rendelkező kerék, amelyet a negyedkerék hajt. Ő az utolsó a kerékmű sorában: a **horgony** nem engedi szabadon forogni, csak **fogról fogra**. A svájci horgonyos gátlásban a gátlókeréknek **15 foga** van.',
        madeOf: 'Edzett **acél** vagy újabban **szilícium** (nem mágnesezhető, könnyű, kenés nélkül is kevés a súrlódása).',
        how: 'Acélból finomstancolással vagy **szikraforgácsolással** (elektroeróziós vágás) készül, utána edzik és polírozzák. A szilícium kerekeket a mikrochipgyártáshoz hasonló **maratással** állítják elő egy szilíciumlapkából, egyszerre százával.',
        uni: '4 Hz-es billegőnél másodpercenként 4 teljes lengés (8 „tikk”) van; a gátlókerék minden teljes lengésnél egy fognyit lép. 15 fognál így a gátlókerék `4 · 60 / 15 = 16` fordulatot tesz percenként – ezért a negyedkerék és a gátlókerék közti áttétel 16.',
        fact: 'A gátlókerék fogai egyszerre csak egy-egy rubin raklapkőhöz érnek – a „tik” és a „tak” hang a fog és a kő találkozásából jön.'
      },
      {
        id: 'horgony', z: 4, name: 'Horgony (raklapkövekkel)', svg: horgony, explode: [140, -4], badge: P(6.4, 3.6, -10.2), en: 'pallet fork (lever) with pallet stones',
        what: 'Egy kis billenő kar, a gátlás „kapuőre”. Az egyik végén két **raklapkő** (rubin) van: felváltva beleakadnak a gátlókerék fogaiba, és megállítják. A másik vége, a **villa**, a billegőhöz ér. Amikor a billegő átleng, egy kis tüskével (**impulzuskő**) meglöki a villát: a horgony átbillen, a gátlókerék egy fogat lép, és a fog a raklapkő ferde felületén csúszva **visszalöki** a billegőt – így pótolja az elvesztett energiát. Ezért hívják **szabad horgonyos gátlásnak**: a billegő a lengése nagy részében szabadon mozog.',
        madeOf: 'Acél horgonytest és tengely, két **szintetikus rubin** raklapkő (beragasztva sellakkal), újabban szilícium horgony.',
        how: 'A horgonyt vékony acéllemezből vágják ki és csiszolják. A raklapköveket külön csiszolják pontos szögre, majd beillesztik és rögzítik; a végső beállítás (hogy mennyire „mélyen” akadjanak a fogakba) aprólékos órásmunka.',
        uni: 'A gátlás ciklusa: **zárás** (a fog a raklapkő nyugalmi felületén áll), **kioldás** (a billegő impulzuskője átbillenti a villát – ez energiát vesz el a billegőtől), **impulzus** (a fog a raklapkő emelőfelületén csúszva energiát ad), **esés** (a következő fog a másik kőre esik), majd **húzás**: a raklapkő szöge a fogat a kő mélyére, a horgonyt pedig a határolócsaphoz húzza, így ütés nem billenti ki. A gátlás hatásfoka a súrlódás miatt csak kb. 30–40%.',
        fact: 'A szabad horgonyos gátlást Thomas Mudge angol órásmester találta fel az 1750-es években; kis módosításokkal ma is szinte minden mechanikus karórában ez van.'
      },
      {
        id: 'billego', z: 5, name: 'Billegő (lendkerék)', svg: bil, explode: [96, -86], badge: P(-2.3, 4.3, -10.4), en: 'balance wheel',
        terms: ['fizika-bsc/harmonikus-rezges', 'mechanika/tehetetlensegi-nyomatek', 'mechanika/szabad-rezges'],
        what: 'Az óra **ütemadója**, a „szíve”. Egy finoman kiegyensúlyozott kis kerék, amely a hajszálrugóval együtt ide-oda leng – egy irányba elfordul, a rugó visszahúzza, átlendül a másik irányba, és így tovább, mint egy hinta. Egy mai karórában a billegő **másodpercenként 4 teljes lengést** tesz (4 Hz), ez óránként 28 800 „tikk”. Minél egyenletesebben leng, annál pontosabb az óra. A peremén lévő pici csavarok vagy súlyok a **kiegyensúlyozást** és a finomhangolást szolgálják.',
        madeOf: 'Hőmérsékletre kevéssé érzékeny ötvözet, pl. **Glucydur** (berillium-bronz), alatta az acél **impulzuskő-tárcsa** egy pici rubin impulzuskővel. A tengely csúcsai edzett, polírozott acél.',
        how: 'A billegőt esztergálják és csiszolják, majd egy gép **dinamikusan kiegyensúlyozza**: kis anyagot távolít el a nehezebb oldalról, vagy a súlycsavarokat állítja. Utána a hajszálrugóval párosítják, hogy együtt pontosan a kívánt frekvencián lengjenek.',
        uni: 'A billegő–hajszálrugó egy **torziós harmonikus oszcillátor**: `T = 2π·√(I/κ)`, ahol I a billegő tehetetlenségi nyomatéka, κ a hajszálrugó szögdirekciós állandója. 4 Hz-hez T = 0,25 s. A pontosság kulcsa az **izokronizmus**: a periódus ne függjön az amplitúdótól (jellemzően 220–300°). A jósági tényező (Q) egy billegőnél néhány száz – ezért nem kell nagy energia a lengés fenntartásához. Nagyobb frekvencia (pl. 5 Hz) jobban ellenáll a zavaroknak, de több energiát fogyaszt és jobban koptat.',
        fact: 'A billegő egy nap alatt kb. 345 600 teljes lengést tesz (4 · 86 400) – egy év alatt több mint 120 milliót.'
      },
      {
        id: 'hajszalrugo', z: 6, name: 'Hajszálrugó', svg: haj, explode: [96, -128], badge: P(3.9, 4.6, -8.2), en: 'balance spring (hairspring)',
        terms: ['mechanika/hooke', 'mechanika/rugalmassagi-modulus'],
        what: 'Egy hajszálnál alig vastagabb, spirál alakú rugó, a billegő tengelyére rögzítve; a külső vége a billegőhídhoz van erősítve. Ez húzza vissza a billegőt a középhelyzetbe – nélküle a billegő nem lengene egyenletesen. A **szabályozó** (finomállító) a rugó hatásos hosszát változtatja picit: rövidebb rugó → gyorsabb lengés → az óra siet.',
        madeOf: 'Különleges ötvözet, amelynek a rugalmassága alig változik a hőmérséklettel, pl. **Nivarox** (vas–nikkel alapú ötvözet); újabban **szilícium**, amely nem mágnesezhető.',
        how: 'A huzalt rendkívül vékonyra húzzák, majd lapos szalaggá hengerlik (vastagsága néhány század milliméter), spirálba tekerik és hőkezeléssel rögzítik a formáját. A rugókat párosítják a billegőkkel, és a hosszukat úgy választják, hogy a lengés pontosan 4 Hz legyen.',
        uni: 'Egy lapos spirálrugó szögdirekciós állandója közelítőleg `κ = E·b·h³ / (12·L)`, ahol E a rugalmassági modulus, b a szalag szélessége, h a vastagsága, L a hossza. A frekvencia `f ∝ √κ`, ezért a hőmérséklet okozta modulusváltozás közvetlenül járáshibát okoz: az acél E-je melegedéskor csökken, az óra késne. A Nivarox-típusú ötvözetek **hőfokszabályozott** (termokompenzált) rugalmassági modulusa ezt szinte teljesen kiküszöböli.',
        fact: 'A hajszálrugót Christiaan Huygens holland tudós alkalmazta 1675-ben a billegőhöz – ettől lettek a hordozható órák néhány perc helyett néhány másodperc pontosságúak naponta.'
      },
      {
        id: 'hidak', z: 7, name: 'Hidak és csavarok', svg: hid, explode: [0, -108], badge: P(-12.2, 5.55, 7.6), en: 'bridges and screws (barrel bridge, train bridge, balance cock)',
        what: 'A kerekek tengelyei két ponton csapágyazva forognak: alul a platinában, felül a **hidakban**. A hidak csavarokkal rögzített fémlapok: **rugóházhíd**, **kerékhíd**, **horgonyhíd** és a billegőt tartó **billegőhíd**. A billegőhíd végén egy **ütésvédelem** (pl. lant alakú rugó) tartja a követ: ha leejted az órát, a kő kicsit elmozdulhat, így a vékony billegőtengely nem törik el. A kékre hőkezelt csavarok díszek is.',
        madeOf: 'Ródiumozott vagy aranyozott **sárgaréz** hidak, gyakran **genfi csíkozással** díszítve; edzett acél csavarok, amelyeket hevítéssel kékre futtatnak.',
        how: 'A hidakat a platinához hasonlóan CNC-gépen marják, majd díszítik (csíkozás, gyöngyözés, élek letörése és polírozása) és galvanizálják. Összeszereléskor az órás a hidakat a kerekek tengelyeire illeszti, majd a csavarokat meghúzza – ha egy kerék nem forog szabadon, valami nincs a helyén.',
        fact: 'A csavarok kék színe nem festék: a polírozott acélt kb. 290 °C-ra hevítik, és a felületén kialakuló vékony oxidréteg a fény interferenciája miatt látszik kéknek.'
      },
      {
        id: 'kovek', z: 8, name: 'Kövek (rubin csapágyak)', svg: kov, explode: [0, -128], badge: P(-1.7, 5.6, -1.7), en: 'jewel bearings (synthetic rubies)',
        terms: ['mechanika/surlodas'],
        what: 'A hidakban és a platinában a kerekek tengelyei apró, piros, átfúrt **kövekben** forognak – ezek szintetikus **rubinok**. Azért kellenek, mert a rubin nagyon kemény, nem kopik, és a polírozott acéltengely kevés súrlódással forog benne (kis olajcseppel). Egy egyszerű kézi felhúzású szerkezetben jellemzően **17 kő** van; a számlapon vagy a hídon a „17 Jewels” felirat ezt jelzi. Ez nem díszítés: a kövek értéke kicsi, de a pontosság és a hosszú élettartam szempontjából nagyon fontosak.',
        madeOf: 'Mesterséges **korund** (alumínium-oxid, Al₂O₃) kevés krómmal – ettől piros. Ugyanaz az anyag, mint a természetes rubin, csak gyárban készül.',
        how: 'A szintetikus rubint a **Verneuil-eljárással** gyártják: finom alumínium-oxid port lángban megolvasztanak, és az csepegve egy kristálytömbbé nő. Ezt szeletelik, a korongokat lézerrel vagy gyémánttal átfúrják, csiszolják és polírozzák, majd **préseléssel** illesztik a hidak furataiba.',
        uni: 'A csapágy súrlódási nyomatéka a csapsugárral arányos: `M_s ≈ μ·F·r`. Az órákban ezért nagyon vékony (0,07–0,15 mm sugarú) csapokat használnak, és a kemény, sima rubin–acél párosítás kis és állandó súrlódási tényezőt ad. A billegő csapjánál a fedőkő (zárókő) a tengely végét is megtámasztja, így a súrlódás a fekvő és álló helyzetben eltérően alakul – ezért vizsgálják a pontosságot több helyzetben.',
        fact: 'A szintetikus rubin előállítását Auguste Verneuil francia vegyész mutatta be 1902-ben – azóta az órakövek szinte kizárólag mesterségesek.'
      },
      {
        id: 'felhuzo', z: 9, name: 'Felhúzószerkezet (korona, szár, kilincskerék)', svg: felh, explode: [-110, -68], badge: P(-21.4, 0.7, 3.2), en: 'winding mechanism (crown, stem, ratchet wheel, click)',
        what: 'A **korona** tekerésekor a **felhúzószár** egy kis fogaskereket forgat, amely a **koronakeréken** át a rugóház tetején ülő **kilincskerekét** hajtja – ez tekeri fel a főrugót. Egy rugós **kilincs** (visszaforgásgátló) akadályozza meg, hogy a rugó visszaforgassa a kilincskereket: ez kattog felhúzáskor. Ha a koronát **kihúzod**, a szár egy kapcsolóművel a mutatóművet hajtja, és a mutatók állíthatók.',
        madeOf: 'Acél korona (gyakran tömítéssel), edzett acél felhúzószár, acél korona- és kilincskerék, rugóacél kilincs.',
        how: 'A szárat automata esztergán gyártják, a korona- és kilincskereket kistancolják, majd fogazzák; a kilincskereket gyakran napsugár mintával díszítik. A korona külső felületét recézik, hogy kézzel jól fogható legyen.',
        fact: 'A kézi felhúzású órát naponta egyszer, nagyjából ugyanakkor érdemes felhúzni – a teljesen felhúzott rugó a végén „megáll”, ezért nem lehet túlhúzni, de erőltetni sem szabad.'
      }
    ],
    uni: {
      text: 'A mechanikus óra **csillapított oszcillátor + energiapótló visszacsatolás** rendszer. A billegő–hajszálrugó sajátfrekvenciája `f = (1/2π)·√(κ/I)`, a gátlás pedig minden félperiódusban egy rövid **impulzust** ad, amikor a billegő a középhelyzet közelében halad át – itt zavarja legkevésbé a periódust (az **Airy-tétel** szerint a középhelyzetben adott impulzus nem változtatja meg a periódust, attól eltérő helyen igen).\n\nA járáshiba (s/nap) fő forrásai: az amplitúdó változása (nem tökéletes izokronizmus), a **helyzethiba** (a billegő súlypontjának és a csapsúrlódásnak a hatása a gravitáció irányától függ), a hőmérséklet (a hajszálrugó modulusa és a billegő mérete), és a **mágnesesség**. A **tourbillon** (Breguet, 1801) a teljes gátlást egy forgó kalitkába helyezi, így a függőleges helyzetekben fellépő helyzethibák kiátlagolódnak. Az egyik fontos minősítés a svájci **COSC**-kronométer-vizsgálat: több helyzetben és hőmérsékleten mérve az átlagos napi járás −4 és +6 s között legyen.\n\nÖsszehasonlításképp: egy kvarcóra rezgőkristálya 32 768 Hz-en (2¹⁵) rezeg, és a jósági tényezője tízezres nagyságrendű; ezért pontosabb (jellemzően ±15 s/hónap), de a mechanikus óra elem nélkül, tisztán mechanikus energiából működik.',
      terms: ['fizika-bsc/harmonikus-rezges', 'mechanika/szabad-rezges', 'mechanika/csillapitas', 'mechanika/rezonancia', 'mechanika/tehetetlensegi-nyomatek', 'elektronika/oszcillator', 'digitalis-technika/orajel']
    },
    steps: [
      { icon: '📐', title: '1. Platina és hidak', text: 'Sárgaréz lemezből CNC-gépen elkészül a **platina** és a **hidak** a több száz pontos furattal; díszítik (perlázás, genfi csíkozás) és galvanizálják.', parts: ['platina', 'hidak'] },
      { icon: '⚙️', title: '2. Kerekek és kiskerekek', text: 'Stancolással és lefejtőmarással elkészülnek a **kerekek**, esztergálással és edzéssel az acél kiskerekek; a kettőt összeszegecselik.', parts: ['kerekmu', 'gatlokerek'] },
      { icon: '💎', title: '3. Kövek', text: 'A szintetikus rubin **köveket** átfúrják, polírozzák, és préseléssel beillesztik a platina és a hidak furataiba.', parts: ['kovek', 'platina', 'hidak'] },
      { icon: '🌀', title: '4. Rugóház és felhúzás', text: 'A **főrugót** a **rugóházba** tekerik, beépítik a **felhúzószerkezetet**: szárat, koronakereket, kilincskereket és a kilincset.', parts: ['rugohaz', 'felhuzo'] },
      { icon: '⏱️', title: '5. Gátlás és billegő', text: 'Felkerül a **gátlókerék** és a **horgony**, majd a **billegő** a párosított **hajszálrugóval**. Ez a legkényesebb lépés: a raklapkövek mélységét és a billegő „nullpontját” pontosan be kell állítani.', parts: ['gatlokerek', 'horgony', 'billego', 'hajszalrugo'] },
      { icon: '🛢️', title: '6. Kenés', text: 'A csapágyakba, a raklapkövekre és a rugóházba különböző **olajokból és zsírokból** parányi, pontosan adagolt cseppek kerülnek – túl sok olaj ugyanolyan rossz, mint a túl kevés.', parts: ['kovek', 'horgony', 'rugohaz'] },
      { icon: '📊', title: '7. Szabályozás és tokozás', text: 'Időmérő műszeren több helyzetben mérik a járást, és a **szabályozóval** finomhangolják. Felkerül a **számlap** és a mutatók, a szerkezet a **tokba** kerül, majd vízállósági próba következik.', parts: ['hajszalrugo', 'szamlap', 'tok'] }
    ],
    history: [
      { year: '1500-as évek eleje', text: 'Dél-Németországban (Nürnberg) megjelennek az első **hordozható, rugós hajtású órák** – a hagyomány Peter Henlein lakatosmesterhez köti őket. Még csak óramutatójuk van, és naponta akár negyedórákat tévednek.' },
      { year: '1675', text: '**Christiaan Huygens** a billegőhöz **spirális hajszálrugót** kapcsol. A billegő így valódi rezgőrendszer lesz, és a zsebórák pontossága ugrásszerűen javul.' },
      { year: '1750-es évek', text: '**Thomas Mudge** angol órásmester feltalálja a **szabad horgonyos gátlást**, amely a mai mechanikus órák alapja.' },
      { year: '1801', text: '**Abraham-Louis Breguet** szabadalmat kap a **tourbillonra**, amely a gátlást forgó kalitkába helyezve csökkenti a helyzethibát.' },
      { year: '1902', text: '**Auguste Verneuil** bemutatja a **szintetikus rubin** gyártását; az órakövek ettől kezdve olcsók és egyformák.' },
      { year: '1923', text: 'A brit **John Harwood** szabadalmat kér az első sorozatgyártott **automata (önfelhúzó) karórára**.' },
      { year: '1930-as évek', text: 'Megjelennek a billegőtengelyt védő **ütésvédelmek** (pl. Incabloc), és a hőmérsékletre alig érzékeny **Nivarox**-típusú hajszálrugó-ötvözetek.' },
      { year: '1969', text: 'A Seiko piacra dobja az első **kvarc karórát** (Astron). A következő évtizedekben a kvarcórák olcsósága miatt a mechanikus óragyártás válságba kerül („kvarcválság”).' },
      { year: '2000-es évek', text: 'Megjelennek a **szilícium** hajszálrugók, gátlókerekek és horgonyok: nem mágnesezhetők, könnyűek, és kevesebb kenést igényelnek. A mechanikus óra ma inkább műszaki „ékszer”, mint időmérő eszköz.' }
    ],
    quiz: [
      { q: 'Honnan kapja az energiát egy kézi felhúzású mechanikus karóra?', options: ['A felhúzott főrugóból', 'Egy apró gombelemből', 'A billegő hajszálrugójából', 'A napfényből, a számlapon át'], answer: 0, explain: 'A korona tekerésével a rugóházban lévő főrugót húzzuk fel; ez tárolja az energiát, amelyet a kerékmű továbbvisz.' },
      { q: 'Mi a gátlás (gátlókerék és horgony) feladata?', options: ['A billegő ütemében, lépésenként engedi a kerekeket', 'Megakadályozza, hogy víz és por jusson a szerkezetbe', 'Felhúzza a főrugót, amikor a kar mozog', 'A mutatókat állítja, amikor kihúzod a koronát'], answer: 0, explain: 'A gátlás a rugó erejét fogról fogra adagolja, és közben minden lengésnél egy kis lökést ad a billegőnek, hogy ne álljon meg.' },
      { q: 'Hány teljes lengést tesz másodpercenként egy 28 800 A/h ütemszámú óra billegője?', options: ['4', '8', '28', '480'], answer: 0, explain: '28 800 „tikk” óránként = 8 tikk másodpercenként; egy teljes lengés (oda-vissza) két tikk, tehát 4 teljes lengés másodpercenként, vagyis 4 Hz.' },
      { q: 'Miért forognak a kerekek tengelyei rubin kövekben?', options: ['A kemény, sima rubinon kicsi és állandó a súrlódás, és alig kopik', 'Mert a rubin vezeti az áramot, és így működik a szerkezet', 'Mert a piros szín miatt az órás könnyebben megtalálja a furatokat', 'Mert a rubin mágneses, és ez tartja a helyén a tengelyt'], answer: 0, explain: 'A szintetikus rubin (korund) nagyon kemény és jól polírozható; a polírozott acélcsap benne kevés, állandó súrlódással forog, és a csapágy alig kopik.' },
      { q: 'Mi történik, ha a szabályozóval a hajszálrugó hatásos hosszát rövidebbre állítják?', options: ['A billegő gyorsabban leng, az óra siet', 'A billegő lassabban leng, az óra késik', 'Az óra járástartaléka a duplájára nő', 'Semmi, a hossz nem befolyásolja a járást'], answer: 0, explain: 'A rövidebb rugó merevebb (nagyobb κ), így a billegő frekvenciája nő: az óra gyorsabban jár.' },
      { q: 'Ki alkalmazta először a spirális hajszálrugót a billegőhöz (1675)?', options: ['Christiaan Huygens', 'Thomas Mudge', 'Abraham-Louis Breguet', 'John Harwood'], answer: 0, explain: 'Huygens 1675-ben kapcsolta a hajszálrugót a billegőhöz. Mudge a szabad horgonyos gátlást, Breguet a tourbillont, Harwood az automata karórát alkotta meg.' }
    ]
  });
})();
