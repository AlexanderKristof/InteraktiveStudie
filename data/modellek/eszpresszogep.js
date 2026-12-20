/* Modell: eszpresszó kávéfőző (egykazános, vibrációs szivattyús otthoni gép) – ferde (kavalier jellegű) nézet
 * elölről-jobbról-felülről. A burkolat jobb oldala, teteje és eleje le van véve (szaggatott vonal), így látszik
 * a víz útja: víztartály → szivattyú → túlnyomásszelep → kazán → főzőfej → szűrőtartó → csésze.
 * Koordináták centiméterben: x jobbra, y felfelé, z befelé (a gép mélysége felé). */
(function () {
  var NS = ' pointer-events="none"';
  var K = 8.2, OX = 212, OY = 492, DX = 0.6, DY = 0.32;
  var shade = STUDIE.draw.shade;
  var VIEW = [-DX, -DY, 1], LIGHT = norm([-0.5, 0.75, -0.45]);
  function f(n) { return (+n).toFixed(1); }
  function norm(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function P(x, y, z) { return [OX + K * (x + z * DX), OY - K * (y + z * DY)]; }
  function Pa(p) { return P(p[0], p[1], p[2]); }
  function pts(a) { return a.map(function (p) { var q = Pa(p); return f(q[0]) + ',' + f(q[1]); }).join(' '); }
  function quad(a, fill, extra) { return '<polygon points="' + pts(a) + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.35)" stroke-width=".8" stroke-linejoin="round"' : extra) + '/>'; }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function lit(n) { return 0.66 + 0.42 * Math.max(0, dot(n, LIGHT)); }
  /* Doboz: a látható három lap (elöl z0, felül y1, jobbra x1) árnyalva. */
  function box(x0, x1, y0, y1, z0, z1, col, extra) {
    return quad([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], shade(col, 0.86), extra) +
      quad([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], col, extra) +
      quad([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], shade(col, 0.7), extra);
  }
  /* Tetszőleges tengelyű henger c0 → c1: a néző felé eső palástcsíkok fényárnyalással + a látható véglap. */
  function cyl(c0, c1, r, col, opt) {
    opt = opt || {};
    var u = norm([c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]]);
    var a = norm(cross(u, Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), b = cross(u, a);
    var n = opt.n || 28, s = '', i;
    function ring(c, t) { return [c[0] + r * (a[0] * Math.cos(t) + b[0] * Math.sin(t)), c[1] + r * (a[1] * Math.cos(t) + b[1] * Math.sin(t)), c[2] + r * (a[2] * Math.cos(t) + b[2] * Math.sin(t))]; }
    for (i = 0; i < n; i++) {
      var t0 = i / n * 2 * Math.PI, t1 = (i + 1) / n * 2 * Math.PI, m = (t0 + t1) / 2;
      var nm = [a[0] * Math.cos(m) + b[0] * Math.sin(m), a[1] * Math.cos(m) + b[1] * Math.sin(m), a[2] * Math.cos(m) + b[2] * Math.sin(m)];
      if (dot(nm, VIEW) >= 0.02) continue;
      var c = shade(col, lit(nm));
      s += '<polygon points="' + pts([ring(c0, t0), ring(c0, t1), ring(c1, t1), ring(c1, t0)]) + '" fill="' + c + '" stroke="' + c + '" stroke-width=".5"' + (opt.op ? ' opacity="' + opt.op + '"' : '') + '/>';
    }
    if (opt.noCap) return s;
    var cc = dot(u, VIEW) < 0 ? c1 : c0, cn = dot(u, VIEW) < 0 ? u : [-u[0], -u[1], -u[2]], cap = [];
    for (i = 0; i < n; i++) cap.push(ring(cc, i / n * 2 * Math.PI));
    return s + '<polygon points="' + pts(cap) + '" fill="' + (opt.cap || shade(col, lit(cn) * 1.04)) + '" stroke="rgba(0,0,0,.4)" stroke-width=".7"' + (opt.op ? ' opacity="' + opt.op + '"' : '') + '/>';
  }
  /* Cső térbeli töréspontokon át: sötét kontúr, színes mag, világos csillanás. */
  function pipe(list, col, w, extra) {
    var d = list.map(function (p, i) { var q = Pa(p); return (i ? 'L' : 'M') + f(q[0]) + ' ' + f(q[1]); }).join(' ');
    return '<path d="' + d + '" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="' + (w + 2) + '" stroke-linejoin="round" stroke-linecap="round"' + (extra || '') + '/>' +
      '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"' + (extra || '') + '/>' +
      '<path d="' + d + '" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="' + Math.max(1, w * 0.3) + '" stroke-linejoin="round" stroke-linecap="round" transform="translate(-' + f(w * 0.18) + ' -' + f(w * 0.18) + ')"' + NS + '/>';
  }
  function circ(p, r, fill, extra) { var q = Pa(p); return '<circle cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" r="' + f(r) + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.45)" stroke-width=".8"' : extra) + '/>'; }

  var CHROME = '#c3ccd5', BRASS = '#c9a14a', COPPER = '#c8742f', DARK = '#2d3238';

  var defs = '<defs>' +
    '<radialGradient id="ep-shadow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="ep-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9dfe5"/><stop offset="1" stop-color="#9ea8b2"/></linearGradient>' +
    '<linearGradient id="ep-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4ec" stop-opacity=".55"/><stop offset="1" stop-color="#2f86c4" stop-opacity=".6"/></linearGradient>' +
    '<linearGradient id="ep-steam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#d7eef9" stop-opacity=".9"/></linearGradient>' +
    '<radialGradient id="ep-coffee" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#7a5030"/><stop offset="1" stop-color="#3f2716"/></radialGradient>' +
    '</defs>';

  var backdrop = defs +
    txt(14, 26, 'Eszpresszógép – burkolat nélkül', 'lbl', ' font-size="16"') +
    txt(14, 44, 'a burkolat eleje, teteje és jobb oldala levéve (szaggatott vonal)', 'lbl-muted') +
    '<g' + NS + '><rect x="606" y="18" width="212" height="96" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(618, 38, 'Egy eszpresszó (közelítőleg)', 'lbl', ' font-size="12"') +
    txt(618, 56, '7–9 g őrölt kávé · ~9 bar nyomás', 'lbl-muted', ' font-size="11"') +
    txt(618, 72, '90–96 °C-os víz · 25–30 másodperc', 'lbl-muted', ' font-size="11"') +
    txt(618, 88, 'kb. 25–40 ml ital, tetején crema', 'lbl-muted', ' font-size="11"') +
    txt(618, 104, 'a víz útja: 2 → 3 → 4 → 5 → 7 → 8', 'lbl-muted', ' font-size="11"') + '</g>' +
    '<ellipse cx="420" cy="500" rx="280" ry="24" fill="url(#ep-shadow)"' + NS + '/>';

  /* ---------- 1. Ház: talplemez, lábak, bal és hátsó belső fal ---------- */
  var haz = box(-0.5, 30.5, -1.5, 0, -1, 30.5, '#3a4048') +
    quad([[0, 0, 0], [0, 0, 30], [0, 36, 30], [0, 36, 0]], 'url(#ep-wall)') +                       // bal oldalfal (belülről)
    quad([[0, 0, 30], [30, 0, 30], [30, 36, 30], [0, 36, 30]], '#c3cbd3');                           // hátfal (belülről)
  for (var hy = 4; hy < 34; hy += 2.4) haz += '<polyline points="' + pts([[0.02, hy, 6], [0.02, hy, 26]]) + '" stroke="rgba(0,0,0,.06)" stroke-width="1.2" fill="none"' + NS + '/>';
  haz += quad([[0, 0, 15], [0, 0, 16.2], [0, 36, 16.2], [0, 36, 15]], 'rgba(0,0,0,.08)', '');            // merevítő borda
  [[1, -1], [29, -1]].forEach(function (c) { var p = P(c[0], -1.5, c[1]); haz += '<ellipse cx="' + f(p[0]) + '" cy="' + f(p[1] + 3) + '" rx="10" ry="4" fill="#1b1e22"/>'; });
  // tápkábel a hátfalon át
  haz += pipe([[4, 3, 30], [4, 3, 33], [-3, 1, 36]], '#1d1f22', 3.2);

  /* ---------- 2. Víztartály (áttetsző, hátul) ---------- */
  var tank = quad([[2, 3, 29], [28, 3, 29], [28, 33, 29], [2, 33, 29]], 'rgba(150,205,235,.18)', ' stroke="rgba(70,140,190,.6)" stroke-width="1"') +
    // a víz: elöl, felül (vízfelszín), jobbra
    quad([[2.3, 3.2, 22.3], [27.7, 3.2, 22.3], [27.7, 24, 22.3], [2.3, 24, 22.3]], 'url(#ep-water)', '') +
    quad([[2.3, 24, 22.3], [27.7, 24, 22.3], [27.7, 24, 28.7], [2.3, 24, 28.7]], 'rgba(160,215,245,.65)', ' stroke="rgba(47,134,196,.6)" stroke-width=".8"') +
    quad([[27.7, 3.2, 22.3], [27.7, 3.2, 28.7], [27.7, 24, 28.7], [27.7, 24, 22.3]], 'rgba(47,134,196,.45)', '') +
    // a tartály fala (áttetsző műanyag)
    quad([[2, 3, 22], [28, 3, 22], [28, 33, 22], [2, 33, 22]], 'rgba(190,225,245,.22)', ' stroke="rgba(70,140,190,.9)" stroke-width="1.3"') +
    quad([[28, 3, 22], [28, 3, 29], [28, 33, 29], [28, 33, 22]], 'rgba(150,200,230,.25)', ' stroke="rgba(70,140,190,.9)" stroke-width="1.3"') +
    box(1.8, 28.2, 33, 34.2, 21.8, 29.2, '#3a4048');                                                   // fedél
  // MAX / MIN jelölés
  tank += '<polyline points="' + pts([[3.2, 29, 21.98], [6, 29, 21.98]]) + '" stroke="#2f6f9c" stroke-width="1.4"' + NS + '/>' +
    '<polyline points="' + pts([[3.2, 7, 21.98], [6, 7, 21.98]]) + '" stroke="#2f6f9c" stroke-width="1.4"' + NS + '/>';
  var mx = P(6.6, 28.6, 22), mn = P(6.6, 6.6, 22);
  tank += '<text x="' + f(mx[0]) + '" y="' + f(mx[1]) + '" font-family="sans-serif" font-size="8" font-weight="800" fill="#2f6f9c"' + NS + '>MAX</text>' +
    '<text x="' + f(mn[0]) + '" y="' + f(mn[1]) + '" font-family="sans-serif" font-size="8" font-weight="800" fill="#2f6f9c"' + NS + '>MIN</text>';
  // szívócső szűrővel (a tartály alján)
  tank += cyl([8, 3.3, 25], [8, 6.5, 25], 0.8, '#f0f2f4', { op: 0.9 }) +
    quad([[13, 24.02, 23], [20, 24.02, 23], [20, 24.02, 28], [13, 24.02, 28]], 'rgba(255,255,255,.35)', '');

  /* ---------- 3. Vibrációs szivattyú (szilikoncsővel a tartályból) ---------- */
  var pump = pipe([[8, 3.3, 25], [8, 1.6, 24.5], [8, 1.6, 17], [12, 4.6, 16], [14.2, 5.2, 16]], 'rgba(150,205,235,.9)', 4.2) +
    box(15.5, 26, 1.5, 3, 14.2, 17.8, '#1f2327') +                                                     // gumibakos tartó
    cyl([14, 5.2, 16], [16.2, 5.2, 16], 0.85, BRASS) +
    cyl([16.2, 5.2, 16], [24.8, 5.2, 16], 2.2, '#272b30') +
    cyl([18.2, 5.2, 16], [22.6, 5.2, 16], 2.32, COPPER, { noCap: true }) +                             // tekercs
    cyl([24.8, 5.2, 16], [26.8, 5.2, 16], 0.85, BRASS);
  for (var wx = 18.6; wx < 22.5; wx += 0.55) pump += '<polyline points="' + pts([[wx, 7.5, 16], [wx, 5.2, 13.7]]) + '" stroke="rgba(255,220,180,.4)" stroke-width=".8" fill="none"' + NS + '/>';
  var lab = P(23.4, 6.1, 13.9);
  pump += '<text x="' + f(lab[0]) + '" y="' + f(lab[1]) + '" font-family="sans-serif" font-size="7" font-weight="800" fill="#d8dde2"' + NS + '>230V~</text>';

  /* ---------- 4. Túlnyomásszelep (OPV) és visszavezető cső ---------- */
  var opv = pipe([[26.8, 5.2, 16], [27.6, 5.2, 14], [27.6, 5.2, 10.6]], 'rgba(235,238,240,.95)', 3.4) +
    box(26.2, 29, 3.6, 6.8, 7.6, 10.4, BRASS) +
    cyl([27.6, 6.8, 9], [27.6, 8.4, 9], 0.65, '#9aa3ad') +
    cyl([27.6, 8.4, 9], [27.6, 8.9, 9], 1.0, '#6d7783') +
    pipe([[29, 5.2, 9], [29.4, 5.2, 9], [29.3, 2.2, 13], [26, 2.2, 20.5], [26, 3.6, 23]], 'rgba(240,244,248,.7)', 2.4);

  /* ---------- 5. Kazán fűtőszállal (kivágott ablakkal: víz és gőz) ---------- */
  var KC = [15, 12], KR = 5;
  var kaz = cyl([KC[0], 12, KC[1]], [KC[0], 25, KC[1]], KR, BRASS);
  function kring(t, y, r) { return [KC[0] + (r || KR) * Math.cos(t), y, KC[1] + (r || KR) * Math.sin(t)]; }
  function arc(ta, tb, y, r) { var a = []; for (var i = 0; i <= 12; i++) a.push(kring(ta + (tb - ta) * i / 12, y, r)); return a; }
  var wa = -Math.PI / 2 - 0.95, wb = -Math.PI / 2 + 0.75;
  kaz += '<polygon points="' + pts(arc(wa, wb, 13.4).concat(arc(wb, wa, 20.4))) + '" fill="url(#ep-water)" stroke="#6b5420" stroke-width="1"/>' +
    '<polygon points="' + pts(arc(wa, wb, 20.4).concat(arc(wb, wa, 23.4))) + '" fill="url(#ep-steam)" stroke="#6b5420" stroke-width="1"/>';
  // fűtőszál (U alakú, vörösen izzik)
  var hs = [kring(-Math.PI / 2 - 0.6, 14.2, KR + 0.01), kring(-Math.PI / 2 - 0.6, 18.4, KR + 0.01), kring(-Math.PI / 2 + 0.4, 18.4, KR + 0.01), kring(-Math.PI / 2 + 0.4, 14.2, KR + 0.01)];
  kaz += '<path d="M' + pts(hs).replace(/ /g, ' L') + '" fill="none" stroke="#7a1f0c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>' +
    '<path d="M' + pts(hs).replace(/ /g, ' L') + '" fill="none" stroke="#ff6a2b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"' + NS + '/>';
  // buborékok a víz felszíne alatt
  [[-1.9, 19.2], [-1.6, 17.6], [-1.2, 19.6], [-1.75, 16.2]].forEach(function (b) { kaz += circ(kring(b[0], b[1], KR + 0.02), 2.2, 'rgba(255,255,255,.8)', NS); });
  // bandázsok, csonkok, biztonsági szelep
  kaz += cyl([KC[0], 12, KC[1]], [KC[0], 12.6, KC[1]], KR + 0.15, '#a98236', { noCap: true }) +
    cyl([KC[0], 24.4, KC[1]], [KC[0], 25, KC[1]], KR + 0.15, '#a98236', { noCap: true }) +
    cyl([13, 25, 14], [13, 26.8, 14], 0.7, BRASS) + cyl([13, 26.8, 14], [13, 27.4, 14], 1.0, '#d64545');
  // vezetékek: kazán → főzőfej (forró víz), kazán → gőzszelep (gőz), szivattyú → kazán
  kaz += pipe([[27.6, 5.2, 7.6], [27.6, 5.2, 6], [21, 8.5, 9], [16, 11.2, 11]], 'rgba(235,238,240,.95)', 3.2) +
    pipe([[KC[0], 21.5, KC[1] - KR], [KC[0], 21.5, 3], [KC[0], 27.6, 0.2]], COPPER, 3.6) +
    pipe([[17, 25, 13], [17, 27.6, 13], [27.5, 27.6, 13], [27.5, 30.2, 3], [27.5, 30.2, 0]], COPPER, 3.6);

  /* ---------- 6. Hőmérséklet-szabályozás: termosztátok, érzékelő, vezérlőpanel (PID) ---------- */
  var hom = cyl([11.4, 25, 11.2], [11.4, 25.7, 11.2], 1.05, '#b9c1ca') + cyl([18.4, 25, 10.2], [18.4, 25.7, 10.2], 1.05, '#b9c1ca');
  [[11.4, 11.2], [18.4, 10.2]].forEach(function (c) {
    hom += box(c[0] - 0.7, c[0] - 0.4, 25.7, 26.5, c[1] - 0.2, c[1] + 0.2, '#d9c27a') + box(c[0] + 0.4, c[0] + 0.7, 25.7, 26.5, c[1] - 0.2, c[1] + 0.2, '#d9c27a');
  });
  hom += box(26.1, 26.8, 13.5, 24.5, 2.2, 11.5, '#2f8a4a') +
    quad([[26.81, 19.5, 4], [26.81, 19.5, 7.5], [26.81, 22.5, 7.5], [26.81, 22.5, 4]], '#1d1f22', '') +
    quad([[26.81, 15, 3.5], [26.81, 15, 5.5], [26.81, 17.5, 5.5], [26.81, 17.5, 3.5]], '#3d4249', '') +
    quad([[26.81, 15, 7.5], [26.81, 15, 10.2], [26.81, 18, 10.2], [26.81, 18, 7.5]], '#d8d8d8', '');
  hom += '<path d="M' + f(P(18.4, 26.5, 10.2)[0]) + ' ' + f(P(18.4, 26.5, 10.2)[1]) + ' Q' + f(P(24, 30, 8)[0]) + ' ' + f(P(24, 30, 8)[1]) + ' ' + f(P(26.4, 23.5, 7)[0]) + ' ' + f(P(26.4, 23.5, 7)[1]) + '" fill="none" stroke="#d62828" stroke-width="1.6"/>' +
    '<path d="M' + f(P(11.4, 26.5, 11.2)[0]) + ' ' + f(P(11.4, 26.5, 11.2)[1]) + ' Q' + f(P(20, 31, 9)[0]) + ' ' + f(P(20, 31, 9)[1]) + ' ' + f(P(26.4, 24, 9)[0]) + ' ' + f(P(26.4, 24, 9)[1]) + '" fill="none" stroke="#1d1f22" stroke-width="1.6"/>';

  /* ---------- 7. Főzőfej ---------- */
  var fej = box(10.5, 19.5, 27, 29.6, -3.8, 0.4, CHROME) +
    cyl([15, 21.9, -2.6], [15, 22.4, -2.6], 3.4, '#1d1f22', { noCap: true }) +
    cyl([15, 22.3, -2.6], [15, 27, -2.6], 3.3, CHROME, { noCap: true });
  for (var gy = 23.2; gy < 26.6; gy += 1.1) fej += '<polyline points="' + pts([[12, gy, -5.4], [18, gy, -5.4]]) + '" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="1"' + NS + '/>';

  /* ---------- 8. Szűrőtartó szűrőkosárral és kávépogácsával ---------- */
  var sz = cyl([15, 16.8, -2.6], [15, 18.6, -2.6], 1.0, '#9aa3ad') +
    cyl([13.2, 15.6, -2.6], [13.2, 16.9, -2.6], 0.42, '#7d8792') + cyl([16.8, 15.6, -2.6], [16.8, 16.9, -2.6], 0.42, '#7d8792') +
    cyl([15, 18.6, -2.6], [15, 22, -2.6], 3.6, CHROME, { cap: '#9aa3ad' });
  var pc = [], pr = [];
  for (var pi = 0; pi < 30; pi++) { var tt = pi / 30 * 2 * Math.PI; pc.push([15 + 3.0 * Math.cos(tt), 22.01, -2.6 + 3.0 * Math.sin(tt)]); pr.push([15 + 2.3 * Math.cos(tt), 22.02, -2.6 + 2.3 * Math.sin(tt)]); }
  sz += '<polygon points="' + pts(pc) + '" fill="url(#ep-coffee)" stroke="#2a1a0e" stroke-width=".8"/>' +
    '<polygon points="' + pts(pr) + '" fill="none" stroke="rgba(255,255,255,.15)" stroke-width=".8"' + NS + '/>' +
    box(10.6, 11.5, 20.6, 21.6, -3.6, -1.6, CHROME) + box(18.5, 19.4, 20.6, 21.6, -3.6, -1.6, CHROME) +       // bajonettfülek
    cyl([15, 20.3, -5.8], [15, 20.1, -7.6], 0.95, CHROME) +
    cyl([15, 20.1, -7.6], [15, 19.0, -17], 1.3, '#23272c', { cap: '#3a4048' });

  /* ---------- 9. Gőzcső és gőzszelep ---------- */
  var goz = cyl([26.5, 32.8, -0.7], [26.5, 32.8, -2.9], 1.55, '#23272c') +
    circ([27.5, 29.2, -1.2], 5, CHROME) +
    pipe([[27.5, 29.2, -1.2], [27.9, 21, -3], [28.4, 13.4, -4.8]], CHROME, 5.6) +
    pipe([[27.7, 25.6, -2], [27.8, 21.5, -2.9]], '#23272c', 8.5) +
    pipe([[28.4, 13.4, -4.8], [28.45, 12.7, -5]], '#8e97a2', 4.2);
  // gőzpamacs
  var gp = P(28.5, 11.4, -5);
  goz += '<g opacity=".55"' + NS + '><circle cx="' + f(gp[0]) + '" cy="' + f(gp[1] + 4) + '" r="4" fill="#fff"/><circle cx="' + f(gp[0] - 5) + '" cy="' + f(gp[1] + 9) + '" r="5" fill="#fff"/><circle cx="' + f(gp[0] + 4) + '" cy="' + f(gp[1] + 12) + '" r="4.5" fill="#fff"/></g>';

  /* ---------- 10. Nyomásmérő ---------- */
  var gc = P(15, 32.75, -0.85), GR = 21;
  var nym = '<circle cx="' + f(gc[0]) + '" cy="' + f(gc[1]) + '" r="' + (GR + 3.5) + '" fill="' + CHROME + '" stroke="#5d6672" stroke-width="1"/>' +
    '<circle cx="' + f(gc[0]) + '" cy="' + f(gc[1]) + '" r="' + GR + '" fill="#fbfbf7" stroke="#8a929b" stroke-width=".8"/>';
  function gang(v) { return (-225 + v / 16 * 270) * Math.PI / 180; }
  function gpt(v, r) { var a = gang(v); return [gc[0] + r * Math.cos(a), gc[1] + r * Math.sin(a)]; }
  // zöld tartomány 8–11 bar
  var g1 = gpt(8, GR - 3.5), g2 = gpt(11, GR - 3.5);
  nym += '<path d="M' + f(g1[0]) + ' ' + f(g1[1]) + ' A' + (GR - 3.5) + ' ' + (GR - 3.5) + ' 0 0 1 ' + f(g2[0]) + ' ' + f(g2[1]) + '" fill="none" stroke="#3fae5a" stroke-width="4"' + NS + '/>';
  for (var gv = 0; gv <= 16; gv++) { var q1 = gpt(gv, GR - 1.5), q2 = gpt(gv, GR - (gv % 4 ? 4 : 6)); nym += '<line x1="' + f(q1[0]) + '" y1="' + f(q1[1]) + '" x2="' + f(q2[0]) + '" y2="' + f(q2[1]) + '" stroke="#2a2e33" stroke-width="' + (gv % 4 ? 0.7 : 1.3) + '"' + NS + '/>'; }
  [0, 4, 8, 12, 16].forEach(function (v) { var q = gpt(v, GR - 10.5); nym += '<text x="' + f(q[0]) + '" y="' + f(q[1] + 2.4) + '" text-anchor="middle" font-family="sans-serif" font-size="6.5" font-weight="700" fill="#2a2e33"' + NS + '>' + v + '</text>'; });
  var nd = gpt(9, GR - 4);
  nym += '<text x="' + f(gc[0]) + '" y="' + f(gc[1] + 12) + '" text-anchor="middle" font-family="sans-serif" font-size="6" fill="#5d6672"' + NS + '>bar</text>' +
    '<line x1="' + f(gc[0]) + '" y1="' + f(gc[1]) + '" x2="' + f(nd[0]) + '" y2="' + f(nd[1]) + '" stroke="#d62828" stroke-width="1.8" stroke-linecap="round"' + NS + '/>' +
    '<circle cx="' + f(gc[0]) + '" cy="' + f(gc[1]) + '" r="2.2" fill="#2a2e33"' + NS + '/>';

  /* ---------- 11. Kezelőpanel: homloklap kapcsolókkal és jelzőfényekkel ---------- */
  var kez = box(0, 30, 29.6, 36, -0.8, 0, '#b4bdc7') +
    quad([[0, 36, 0], [30, 36, 0], [30, 36, 1.2], [0, 36, 1.2]], '#8d96a1');
  [[3.4, '#3fae5a', '⏻'], [6.8, '#f0a020', '☕'], [10.2, '#d64545', '♨']].forEach(function (b) {
    var c = P(b[0], 31.9, -0.81), l = P(b[0], 34.4, -0.81);
    kez += '<circle cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="10.5" fill="#2a2e33" stroke="#111" stroke-width=".8"/>' +
      '<circle cx="' + f(c[0] - 1.5) + '" cy="' + f(c[1] - 1.5) + '" r="8" fill="#3d434b"' + NS + '/>' +
      '<text x="' + f(c[0]) + '" y="' + f(c[1] + 4) + '" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#e8eaed"' + NS + '>' + b[2] + '</text>' +
      '<circle cx="' + f(l[0]) + '" cy="' + f(l[1]) + '" r="3" fill="' + b[1] + '" stroke="rgba(0,0,0,.5)" stroke-width=".6"/>';
  });

  /* ---------- 12. Csepegtetőtálca ráccsal ---------- */
  var talca = box(3, 27, 0, 2.6, -9.5, 0.5, '#8d96a1') +
    quad([[3.6, 2.62, -9], [26.4, 2.62, -9], [26.4, 2.62, 0], [3.6, 2.62, 0]], '#5d6672', ' stroke="#3a4048" stroke-width=".8"');
  for (var tz = -8.4; tz < 0; tz += 1.05) talca += '<polyline points="' + pts([[4.2, 2.64, tz], [25.8, 2.64, tz]]) + '" stroke="#c3ccd5" stroke-width="2.2" fill="none"' + NS + '/>';
  var tl = P(4, 0.6, -9.5);
  talca += '<rect x="' + f(tl[0] + 6) + '" y="' + f(tl[1] - 12) + '" width="22" height="7" rx="2" fill="#d64545"' + NS + '/>';   // „tele” jelző úszó ablaka

  /* A levett burkolat körvonala (felül, nem kattintható) */
  var G = ' stroke="#8b95a3" stroke-width="1.4" stroke-dasharray="5 4" fill="none"' + NS;
  var overlay = '<polyline points="' + pts([[0, 0, 0], [0, 36, 0], [30, 36, 0], [30, 0, 0]]) + '"' + G + '/>' +
    '<polyline points="' + pts([[30, 36, 0], [30, 36, 30], [0, 36, 30]]) + '"' + G + '/>' +
    '<polyline points="' + pts([[30, 0, 0], [30, 0, 30], [30, 36, 30]]) + '"' + G + '/>';

  STUDIE.addModel({
    id: 'eszpresszogep',
    title: 'Eszpresszógép',
    icon: '☕',
    color: '#8a5a36',
    category: 'Háztartás',
    keywords: 'eszpresszógép eszpresszó kávéfőző presszógép kávégép víztartály vibrációs szivattyú túlnyomásszelep OPV kazán termoblokk fűtőszál termosztát PID főzőfej zuhanyszita szűrőtartó szűrőkosár kávépogácsa crema gőzcső tejhabosítás nyomásmérő bar csepegtetőtálca vízkő Darcy Moriondo Bezzera Pavoni Gaggia Faema E61',
    summary: 'Kb. 9 bar nyomással, 90–96 °C-os vizet présel át egy tömörített kávépogácsán, kb. fél perc alatt. A szivattyú adja a nyomást, a kazán a hőt, a szűrőtartó tartja a kávét – a gőzcső pedig tejet habosít.',
    scale: 'kb. 30 × 36 × 30 cm, 6–10 kg; fűtőteljesítmény kb. 1–1,5 kW, víztartály 1–2 liter',
    viewBox: '0 0 830 580',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'Az eszpresszó lényege, hogy a forró víz **nem csak átfolyik** a kávén (mint a filteres kávénál), hanem **nagy nyomással préselődik át** egy finomra őrölt, összetömörített kávérétegen. Ehhez a gép **szivattyúja** kb. **9 bar** nyomást állít elő – ez nagyjából kilencszerese a légköri nyomásnak, akkora, mint 90 méter mélyen a víz alatt. A **kazán** (vagy átfolyós **termoblokk**) a vizet **90–96 °C**-ra melegíti, a **termosztát** pedig ezen a hőmérsékleten tartja.\n\nA víz útja: **víztartály → szivattyú → kazán → főzőfej → szűrőtartó → csésze**. A nagy nyomás miatt a vízben olyan olajok és apró részecskék is a kávéba jutnak, amelyek a filteres kávéban nem: ezektől lesz sűrű az ital, és ettől keletkezik a tetején a barnás hab, a **crema**. A **gőzcső** ugyanabból a kazánból (vagy egy második kazánból) gőzt ad a tejhabosításhoz. ⚠ A gép **forró** és **nyomás alatt** van: a gőzcsövet és a szűrőtartót működés közben ne fogd meg a fém részénél, és főzés közben ne vedd ki a szűrőtartót!',
    parts: [
      {
        id: 'haz', z: 0, name: 'Ház és váz', svg: haz, explode: [0, 30], badge: P(30, -0.7, 22), en: 'housing and chassis',
        what: 'A fémház tartja össze a gépet: a **talplemezre** csavarozzák a szivattyút és a kazánt, az oldal- és hátfalak védik a belső részeket és a felhasználót a forró alkatrészektől. A ház a **védőföldeléshez** csatlakozik, mert a gépben víz és 230 V-os feszültség van egymás közelében: ha hiba miatt a fémház feszültség alá kerülne, a földelésen át folyó áram leoldja a biztosítékot vagy az áram-védőkapcsolót (FI-relét). A rajzon a burkolat **eleje, teteje és jobb oldala le van véve** (szaggatott vonal).',
        madeOf: 'Rozsdamentes vagy festett **acéllemez**, olcsóbb gépeknél **műanyag** burkolat fém vázon. Gumilábak, hogy a rezgő szivattyú ne „sétáltassa” a gépet a pulton.',
        how: 'A lemezeket kivágják, hajlítják, csiszolják vagy festik, majd csavarokkal állítják össze. A gépházba a gyártósoron először a vázat, majd a vízrendszert és végül az elektromos vezetékeket szerelik be.',
        fact: 'A drága gépek nehéz, vastag fémháza nem csak dísz: a nagy tömeg tompítja a szivattyú rezgését, és hőt is tárol, így a gép hőmérséklete stabilabb.'
      },
      {
        id: 'viztartaly', z: 1, name: 'Víztartály', svg: tank, explode: [70, -20], badge: P(24, 29, 22), en: 'water reservoir',
        lesson: 'haztartas/fozes-alapok',
        what: 'Innen indul a víz. A gép alján lévő **szívócső** egy kis **szűrőn** át szívja ki a vizet. A tartályt kiemelve lehet feltölteni; a **MIN** jel alatt a gép leáll vagy figyelmeztet, mert levegőt szívna, és a szárazon futó szivattyú tönkremehet. Egyes gépekben a tartályban **vízlágyító betét** is van, hogy kevesebb **vízkő** rakódjon le.',
        madeOf: 'Átlátszó, élelmiszer-biztonságos **műanyag** (pl. BPA-mentes kopoliészter), fedél, szívócső szilikonból vagy műanyagból, finom szitaszűrő.',
        how: 'A tartályt fröccsöntéssel készítik: a megolvasztott műanyagot nagy nyomással acél szerszámba préselik, majd kihűlés után kiveszik. A MAX/MIN jelölést a szerszámba vésik, így a tartályon domborúan jelenik meg.',
        fact: 'Kemény vízből a melegítés során vízkő (főleg kalcium-karbonát) válik ki – a kazánban és a csövekben ez szűkíti az utat és rontja a hőátadást. Ezért kell a gépet rendszeresen vízkőteleníteni.'
      },
      {
        id: 'szivattyu', z: 2, name: 'Vibrációs szivattyú', svg: pump, explode: [-10, 62], badge: P(20.4, 7.6, 16), en: 'vibratory pump',
        terms: ['fizika-bsc/faraday-indukcio'],
        lesson: 'fiz-alap/nyomas',
        what: 'A gép „szíve”: ez préseli át a vizet a kávén. Belsejében egy **tekercs** és egy **vasdugattyú** van. Ha áram folyik a tekercsen, mágnesként behúzza a dugattyút; ha megszűnik, egy **rugó** visszalöki. Ez másodpercenként kb. **50-szer** ismétlődik (a hálózati áram ritmusában), ezért zümmög a gép. Minden lökésnél egy kis adag víz egy **visszacsapószelepen** át továbbjut. A szivattyú akár **15 bar**-t is tud, de a kávéhoz kb. **9 bar** kell – ezt a túlnyomásszelep állítja be.',
        madeOf: 'Fém (sárgaréz, acél) szivattyútest, **rézhuzal** tekercs műanyag házban, vas dugattyú, acélrugó, gumi tömítések és szelepek. Gumibakokon ül, hogy a rezgés ne jusson át a házra.',
        how: 'A tekercset gépen csévélik, a műanyag tokot fröccsöntik, a dugattyút esztergálják és edzik. Összeszerelés után minden szivattyút nyomáspróbának vetnek alá: mérik, mekkora nyomást és mennyi vizet ad percenként.',
        uni: 'A vibrációs (elektromágneses dugattyús) szivattyú egy **szolenoid**: a tekercs mágneses tere a vasdugattyúra a légrés csökkentése irányában ható erőt fejt ki (`F ≈ −dW_m/dx`). A tekercset egy **dióda** sorosan kapcsolva csak az egyik félperiódusban táplálja, így 50 Hz-es hálózaton kb. **50 löket/másodperc** az ütem. A szivattyú **térfogat-kiszorításos**: kis térfogatáramnál nagy nyomást tud, a jelleggörbéje meredeken esik a térfogatárammal (pl. 0 ml/s-nál 15 bar, 5 ml/s-nál már csak néhány bar). Eszpresszókészítéskor a kávépogácsa nagy áramlási ellenállása miatt a térfogatáram kicsi (kb. 1–2 ml/s), így a szivattyú a jelleggörbéje nagynyomású végén dolgozik. Nagyobb gépekben csendesebb, egyenletesebb **rotációs (lapátos) szivattyú** van.',
        fact: 'A dobozon látható „15 bar” vagy „19 bar” felirat a szivattyú legnagyobb nyomását jelzi, nem azt, amivel a kávé készül – több nyomás nem jelent jobb kávét.'
      },
      {
        id: 'tulnyomas', z: 3, name: 'Túlnyomásszelep (OPV)', svg: opv, explode: [120, 62], badge: P(28.6, 8.8, 9), en: 'over-pressure valve (OPV)',
        what: 'Egy **rugós szelep** a szivattyú után. Ha a nyomás a beállított értéknél (kb. **9–10 bar**) nagyobb lenne, a rugó enged, a szelep kinyit, és a felesleges víz egy csövön **visszafolyik a tartályba**. Így a kávéra mindig nagyjából ugyanakkora nyomás jut, akármilyen erős a szivattyú. Felül egy **állítócsavar** van: ezzel a rugó feszességét, vagyis a nyitási nyomást lehet beállítani.',
        madeOf: '**Sárgaréz** szeleptest, rozsdamentes acél rugó, gumi vagy teflon szelepülés, állítócsavar.',
        how: 'A szeleptestet sárgarézből esztergálják és fúrják, a furatokba menetet vágnak. A rugót úgy választják meg, hogy a kívánt nyomásnál nyisson; a kész szelepet nyomásmérővel ellenőrzik és beállítják.',
        uni: 'A szelep akkor nyit, amikor a nyomásból származó erő eléri a rugó előfeszítését: `p·A = k·x₀`. Ha a szelepülés furata 2 mm átmérőjű (A ≈ 3,1 mm²), 9 bar = 0,9 N/mm² nyomásnál az erő kb. **2,8 N** – ekkora előfeszítésű rugó kell. A nyitás után a szelep **nyomáshatároló**ként dolgozik: a szivattyú többletvizét elvezeti, így a kávépogácsára jutó nyomás közel állandó, függetlenül a szivattyú jelleggörbéjétől.',
        fact: 'Sok olcsóbb gépben gyárilag 12–15 bar-ra van állítva a túlnyomásszelep; a kávérajongók gyakran visszaállítják 9 bar körülire.'
      },
      {
        id: 'kazan', z: 2, name: 'Kazán és fűtőszál', svg: kaz, explode: [-30, -15], badge: P(19.6, 22.6, 12), en: 'boiler with heating element',
        terms: ['fizika-bsc/elso-fotetel', 'fizika-bsc/belso-energia'],
        lesson: 'fiz-alap/hotan',
        what: 'Egy kis zárt **tartály** (itt a kivágáson belelátsz), benne egy **fűtőszál** (fűtőpatron) melegíti a vizet. Kávéfőzéshez kb. **90–96 °C** kell. Gőzhöz a vizet tovább hevítik: a zárt kazánban a nyomás nő, ezért a víz csak **100 °C felett** forr fel, és nagy nyomású gőz keletkezik. A kazán tetején egy **biztonsági szelep** van: ha valami elromlik, és túl nagy lenne a nyomás, kiengedi a gőzt. Sok otthoni gépben kazán helyett **termoblokk** van: egy fűtött fémtömbben kanyargó csatorna, amelyben a víz átfolyás közben melegszik fel – gyorsabban bemelegszik, de a hőmérséklete kevésbé stabil.',
        madeOf: '**Sárgaréz**, **vörösréz** vagy **rozsdamentes acél** tartály, a fűtőszál fémköpenyes patron (belül krómnikkel ellenálláshuzal, körülötte magnézium-oxid szigetelőpor). Hőszigetelő burkolat, sárgaréz csonkok.',
        how: 'A kazántestet lemezből mélyhúzzák vagy csőből vágják, a fedeleket ráforrasztják vagy hegesztik. A csonkokat és a fűtőpatront becsavarják, majd az egészet a működési nyomás többszörösével **nyomáspróbának** vetik alá.',
        uni: 'A víz forráspontja a nyomással nő (Clausius–Clapeyron-egyenlet): kb. **1 bar túlnyomásnál** (2 bar abszolút) **120 °C**, 1,5 bar túlnyomásnál kb. 127 °C. Egykazános gépnél ezért a gőzüzemhez a termosztát magasabb hőmérsékletre kapcsol. A felfűtés idejére jó becslés az **energiamérleg**: `Q = c·m·ΔT`. 0,3 liter víz 20 °C-ról 95 °C-ra: Q ≈ 4,19 kJ/(kg·K) · 0,3 kg · 75 K ≈ **94 kJ**; 1200 W-os fűtéssel ez veszteségek nélkül kb. **80 s**. A valóságban a fém tömegét is fel kell melegíteni, és hő is távozik, ezért a gépek 5–20 perc alatt melegszenek be teljesen.',
        fact: 'A profi, kétkazános gépekben az egyik kazán csak a kávévizet, a másik a gőzt adja – így egyszerre lehet kávét főzni és tejet habosítani.'
      },
      {
        id: 'homerseklet', z: 3, name: 'Hőmérséklet-szabályozás (termosztát, PID)', svg: hom, explode: [40, -105], badge: P(26.8, 24, 4.5), en: 'thermostats and PID controller',
        terms: ['elektronika/negativ-visszacsatolas'],
        what: 'A kazán hőmérsékletét **termosztátok** tartják a helyén: ha a víz kihűl, bekapcsolják a fűtést, ha elég meleg, kikapcsolják. Egyszerű gépekben ezek **bimetall** kapcsolók: két különböző mértékben táguló fémlap összeragasztva, amely melegedéskor elhajlik, és szétnyitja az érintkezőt. Az egyik termosztát a kávé-, a másik a gőzhőmérsékletre van állítva. Jobb gépekben egy **hőmérséklet-érzékelő** és egy **PID-vezérlő** (kis elektronika) adagolja finoman a fűtést, így a hőmérséklet akár ±1 °C-on belül marad.',
        madeOf: 'Bimetall termosztátok fémtokban, kerámia vagy műanyag alap, ezüstözött érintkezők. Az elektronikus változatban **NTC**-ellenállás vagy hőelem érzékelő, nyomtatott áramköri lap mikrovezérlővel és **triakkal** vagy relével.',
        how: 'A bimetall lapokat két fém (pl. acél és nikkelötvözet) összehengerlésével készítik, majd kis tárcsává sajtolják. A kész termosztátot hőkamrában ellenőrzik: pontosan a megadott hőmérsékleten kell kapcsolnia.',
        uni: 'A kétállású (be-ki) szabályozás hiszterézise miatt a kazán hőmérséklete néhány fokot ingadozik. A **PID-szabályozó** a beavatkozó jelet (a fűtés kitöltési tényezőjét) az eltérés arányos (P), integrált (I) és deriválti (D) tagjából számolja: `u(t) = K_p·e + K_i·∫e dt + K_d·de/dt`. Az I tag megszünteti a maradó eltérést, a D tag csillapítja a túllövést. A kazán jól közelíthető egy **elsőrendű, holtidős** szakasszal, erre a hangolás jól ismert módszerekkel elvégezhető.',
        fact: 'A biztonsági hőkioldó egy harmadik termosztát: ha minden más elromlik és a kazán túlhevül, véglegesen megszakítja a fűtést, és csak kézzel (vagy cserével) lehet visszaállítani.'
      },
      {
        id: 'fozofej', z: 4, name: 'Főzőfej (zuhanyszitával)', svg: fej, explode: [-135, -5], badge: P(19.5, 28.2, -3.8), en: 'group head with shower screen',
        what: 'Ide csatlakozik a szűrőtartó. A kazánból érkező forró víz a főzőfejben egy **szelepen** át egy perforált fémlemezhez, a **zuhanyszitához** jut, amely a vizet egyenletesen, sok kis sugárban teríti szét a kávépogácsa teljes felületén. A szita körül egy **gumitömítés** van: ehhez szorul a szűrőtartó pereme, hogy a 9 bar nyomás mellett se szivárogjon a víz. A főzés végén egy **háromjáratú szelep** a pogácsa feletti nyomást a csepegtetőtálcába engedi le, ezért lesz „száraz” a kiütött kávézacc.',
        madeOf: 'Krómozott **sárgaréz** test (a nagy tömeg hőt tárol), rozsdamentes acél zuhanyszita, hőálló **szilikon** vagy gumitömítés.',
        how: 'A főzőfejet sárgarézből öntik vagy kovácsolják, majd forgácsolással alakítják ki a bajonettpályát és a furatokat; galvanizálással krómozzák. A zuhanyszitát vékony acéllemezből lyukasztják vagy maratják.',
        fact: 'A legendás 1961-es Faema E61 főzőfejében a víz folyamatosan kering a kazán és a fej között (termoszifon), így a fej mindig meleg – ezt a megoldást ma is sok gép használja.'
      },
      {
        id: 'szurotarto', z: 3, name: 'Szűrőtartó szűrőkosárral', svg: sz, explode: [-150, 55], badge: P(15, 19.7, -13), en: 'portafilter with filter basket',
        what: 'A nyeles fém „csészébe” egy **szűrőkosár** kerül, abba az őrölt kávé (egy adaghoz kb. 7–9 g, duplához kb. 14–18 g). A kávét **tömörítővel** (tamperrel) egyenletesen lenyomják, így lesz belőle **kávépogácsa**. A szűrőtartót **bajonettzárral** a főzőfejbe tekerik. A víz átpréselődik a pogácsán, és a kosár aljának több száz apró lyukán, majd a **kifolyócsőrön** át a csészébe folyik. Ha túl finom az őrlés vagy túl erős a tömörítés, lassan csöpög; ha túl durva, a víz „átszalad” – a jó lövés kb. **25–30 másodperc**.',
        madeOf: 'Krómozott **sárgaréz** vagy rozsdamentes acél test, rozsdamentes acél szűrőkosár (lézerrel vagy lyukasztással készült furatokkal), hőszigetelő **műanyag vagy fa nyél**.',
        how: 'A testet öntik vagy kovácsolják, majd esztergálják, a bajonettfüleket marással alakítják ki. A szűrőkosarat mélyhúzással formázzák, és a fenekébe kb. 0,3 mm-es lyukakat ütnek. A nyelet fröccsöntik vagy esztergálják, és menettel csatlakoztatják.',
        uni: 'A víz áramlása a pogácsán át jól leírható a porózus közegekre vonatkozó **Darcy-törvénnyel**: `Q = k·A·Δp / (μ·L)`, ahol k a permeabilitás (az őrlés finomságától függ), A a felület, L a pogácsa vastagsága, μ a víz viszkozitása (90 °C-on kb. 0,31 mPa·s). Az őrlés finomításával k gyorsan csökken, ezért az őrlés a lefolyási idő legerősebb „csavarja”. A **kivonatolási arány** (extrakció) jellemzően a kávé tömegének **18–22%-a**; ha a víz csatornákat talál a pogácsában (**channeling**), egyes részek túl-, mások alulextrahálódnak.',
        fact: 'A barista nyelvén egy eszpresszó elkészítése a „lövés” (angolul shot) – és a jó lövést a csészébe folyó sűrű, mézszerű sugárról lehet felismerni.'
      },
      {
        id: 'gozcso', z: 5, name: 'Gőzcső és gőzszelep', svg: goz, explode: [235, 40], badge: P(28.6, 18, -4.2), en: 'steam wand and steam valve',
        what: 'A gőzcső a kazán felső részéből, a víz feletti térből veszi a **gőzt**. A **gőzszelep** gombjával nyitod: a vékony fúvókán át nagy sebességgel kiáramló gőz a tejbe levegőt kever, és közben **felmelegíti** (kb. 60–65 °C-ra). Így lesz habos tej a cappuccinóhoz. A cső egy **gömbcsuklón** fordítható, a markolat hőszigetelt. Használat után mindig fújd ki és töröld le, különben a tej rászárad és eltömíti.',
        madeOf: 'Rozsdamentes acél cső, sárgaréz szelep és gömbcsukló, egy- vagy többlyukú fúvóka, hőszigetelő gumi vagy műanyag markolat.',
        how: 'A csövet hajlítógéppel formázzák, a fúvókát esztergálják és kifúrják. A szelep a csappal (vagy gombbal) együtt a gép homlokfalába kerül, a csőhöz tömítő anyával csatlakozik.',
        uni: 'A tej melegítését a **kondenzáció** végzi: 1 g gőz lecsapódásakor kb. **2,26 kJ** párolgáshő szabadul fel, ez 5-ször több, mint amennyi 1 g víz 0 °C-ról 100 °C-ra melegítéséhez kell. 150 ml tej (c ≈ 3,9 kJ/(kg·K)) 5 °C-ról 65 °C-ra melegítéséhez kb. 35 kJ kell, amit nagyjából 14–15 g gőz ad le – ennyivel hígul is a tej. A habképzésben a tejfehérjék (kazein, savófehérjék) stabilizálják a buborékokat.',
        fact: 'A gőzcső hegye működés közben 100 °C fölötti – ezért soha ne fogd meg, és ne irányítsd senki felé!'
      },
      {
        id: 'nyomasmero', z: 5, name: 'Nyomásmérő (manométer)', svg: nym, explode: [-70, -75], badge: P(19.2, 35.2, -0.85), en: 'pressure gauge (manometer)',
        lesson: 'fiz-alap/nyomas',
        what: 'Megmutatja, mekkora nyomással préselődik a víz a kávén. Főzés közben a mutatónak a **zöld tartományban** (kb. 8–11 bar) kell lennie. Ha alacsony marad, túl durva az őrlés vagy kevés a kávé; ha nagyon magas, túl finom az őrlés vagy túl erős a tömörítés. Belsejében egy **Bourdon-cső** van: egy hajlított, lapos, zárt végű fémcső, amely a nyomás hatására kissé kiegyenesedik, és egy fogaskerekes áttétel ezt a kis mozgást a mutató elfordulásává alakítja.',
        madeOf: 'Sárgaréz vagy bronz Bourdon-cső és fogaskerék-áttétel, fém vagy műanyag ház, üveg vagy akril fedőlap, festett számlap.',
        how: 'A Bourdon-csövet lapított csőből hajlítják, egyik végét lezárják, a másikat a csatlakozóba forrasztják. Az összeszerelt műszert ismert nyomásokkal **kalibrálják**: a mutatót úgy állítják be, hogy pontosan mutasson.',
        fact: 'A „bar” egység: 1 bar = 100 000 Pa, közel a tengerszinti légnyomás. A gép nyomásmérője túlnyomást mutat, vagyis azt, hogy mennyivel nagyobb a nyomás a légkörinél.'
      },
      {
        id: 'kezelo', z: 4, name: 'Kezelőpanel (kapcsolók, jelzőfények)', svg: kez, explode: [-95, -45], badge: P(5, 35.1, -0.8), en: 'control panel (switches and indicator lamps)',
        lesson: 'villanyszereles/biztonsag',
        what: 'Három fő kapcsoló: **főkapcsoló** (be/ki), **kávé** (elindítja a szivattyút) és **gőz** (a magasabb hőmérsékletű termosztátra vált). A **jelzőfények** mutatják, hogy a gép bekapcsolt-e, és elérte-e a kívánt hőmérsékletet – főzni csak akkor érdemes, ha a „kész” fény jelez. Modernebb gépekben a kapcsolók helyett nyomógombok és egy **elektronikus vezérlő** van, amely a kávé mennyiségét is adagolja (egy **átfolyásmérővel** számolja a vizet).',
        madeOf: 'Hálózati feszültségre méretezett billenő- vagy nyomókapcsolók műanyag tokban, jelzőlámpák (LED vagy glimmlámpa), rozsdamentes acél homloklap, hőálló vezetékek.',
        how: 'A kapcsolókat és lámpákat a homloklap kivágásaiba pattintják, a vezetékeket hőálló szigetelésű kábelkorbácsként előre elkészítik, és csatlakozósarukkal kötik be.',
        fact: 'A gépben a víz és a 230 V közel van egymáshoz, ezért javítani csak áramtalanítva, és csak szakember javíthatja – a vízkőtelenítést viszont mindenki elvégezheti a használati útmutató szerint.'
      },
      {
        id: 'csepptalca', z: 4, name: 'Csepegtetőtálca ráccsal', svg: talca, explode: [-70, 45], badge: P(23, 2.6, -7), en: 'drip tray with grate',
        what: 'A rács alatti tálca fogja fel a kicsöpögő kávét, a gőzcső kifújásakor kiáramló vizet és a háromjáratú szelep által leengedett vizet. Sok tálcában egy kis **úszó** van: ha a tálca megtelik, a piros jelzés felemelkedik. Naponta érdemes kiüríteni és elmosni.',
        madeOf: 'Műanyag vagy rozsdamentes acél tálca, **rozsdamentes acél rács**, műanyag úszó.',
        how: 'A tálcát fröccsöntik vagy acéllemezből mélyhúzzák, a rácsot lyukasztással vagy lézervágással készítik.',
        fact: 'Az úszós jelző az Arkhimédész-törvényt használja: a víz felhajtóereje emeli meg a könnyű műanyag úszót.'
      }
    ],
    uni: {
      text: 'Az eszpresszókészítés egy **nyomás alatti, rövid idejű extrakció**: a cél a kávé oldható anyagainak (savak, cukrok, Maillard-termékek, koffein) és emulgeált olajainak kioldása. Két fontos mérőszám: az ital **oldott szárazanyag-tartalma** (TDS, eszpresszónál jellemzően kb. 8–12%) és a **kivonatolási arány** (extraction yield, kb. 18–22%), amelyek között a **főzési arány** teremt kapcsolatot: `EY = TDS · m_ital / m_kávé`. Egy 18 g-os adagból 36 g italt főzve (1:2 arány), 10% TDS mellett EY = 0,10 · 36 / 18 = **20%**.\n\nAz áramlást a pogácsa **Darcy-féle** hidraulikus ellenállása szabja meg (`Q = k·A·Δp/(μ·L)`), de a pogácsa főzés közben változik: a finom részecskék vándorolnak, a duzzadás és a kioldódás miatt a permeabilitás nő. A **crema** a nyomás alatt oldott CO₂ felszabadulásával keletkezik: 9 bar-on a vízben sokkal több gáz oldódik (Henry-törvény), a csészébe érve a nyomás lecsökken, és a felszabaduló gáz a felületaktív anyagok által stabilizált mikrobuborékos habot képez. A hőmérséklet hatása erős: 1–2 °C különbség is érezhetően más ízt ad, ezért kell a PID-szabályozás.',
      terms: ['fizika-bsc/elso-fotetel', 'fizika-bsc/belso-energia', 'fizika-bsc/faraday-indukcio']
    },
    steps: [
      { icon: '🔩', title: '1. Váz és ház', text: 'Acéllemezből kivágják és hajlítják a **talplemezt**, a vázat és a burkolat elemeit; a lemezeket csiszolják vagy festik.', parts: ['haz'] },
      { icon: '🔥', title: '2. Kazán', text: 'Elkészül a **kazán** sárgarézből vagy rozsdamentes acélból, belecsavarják a **fűtőpatront** és a **biztonsági szelepet**, majd nyomáspróbának vetik alá.', parts: ['kazan'] },
      { icon: '⚙️', title: '3. Főzőfej és szűrőtartó', text: 'Öntéssel és forgácsolással elkészül a **főzőfej** és a **szűrőtartó**, krómozás után a fejbe kerül a **zuhanyszita** és a gumitömítés.', parts: ['fozofej', 'szurotarto'] },
      { icon: '💧', title: '4. A vízrendszer', text: 'A talplemezre kerül a gumibakos **szivattyú**, a **túlnyomásszelep**, és csövekkel összekötik a **víztartállyal**, a **kazánnal** és a főzőfejjel.', parts: ['szivattyu', 'tulnyomas', 'viztartaly', 'kazan'] },
      { icon: '🌡️', title: '5. Hő és vezérlés', text: 'Felkerülnek a **termosztátok** vagy a hőérzékelő a **PID-vezérlővel**, a **kezelőpanel** kapcsolói és a **nyomásmérő**; bekötik a vezetékeket.', parts: ['homerseklet', 'kezelo', 'nyomasmero'] },
      { icon: '♨️', title: '6. Gőzcső és tálca', text: 'Beszerelik a **gőzszelepet** és a **gőzcsövet**, a gép aljára kerül a **csepegtetőtálca**.', parts: ['gozcso', 'csepptalca'] },
      { icon: '✅', title: '7. Végellenőrzés', text: 'Minden kész gépen ellenőrzik a **földelést** és a szigetelést, felfűtik, mérik a főzési **nyomást** és **hőmérsékletet**, és megnézik, nem szivárog-e sehol. Utána kiszárítják és becsomagolják.', parts: ['haz', 'nyomasmero', 'kazan'] }
    ],
    history: [
      { year: '1884', text: 'A torinói **Angelo Moriondo** szabadalmat kap egy gőzzel és vízzel működő kávéfőző gépre, amely nagy mennyiségben készített kávét – az első ismert „eszpresszó-elődöt”.' },
      { year: '1901', text: 'A milánói **Luigi Bezzera** szabadalmaztat egy gépet, amely egyetlen adagot főz közvetlenül a csészébe, szűrőtartóval. Ez már nagyon hasonlít a mai elrendezésre.' },
      { year: '1905', text: 'A **Desiderio Pavoni** által megvett szabadalom alapján elkészül a **La Pavoni „Ideale”** gép, az első sorozatban gyártott, kávéházi eszpresszógép. A nyomást még a kazán gőze adja (kb. 1–2 bar).' },
      { year: '1940-es évek', text: '**Achille Gaggia** rugós, karos dugattyús gépe kb. **9 bar** nyomással préseli a vizet a kávén – a nagy nyomás miatt jelenik meg a csésze tetején a **crema**. Ez a mai értelemben vett eszpresszó születése.' },
      { year: '1961', text: 'A **Faema E61** az első elterjedt gép, amelyben **elektromos szivattyú** adja a nyomást, a főzőfejet pedig folyamatosan keringő forró víz melegíti. Ezt a fejtípust ma is gyártják.' },
      { year: '1970–1990-es évek', text: 'Elterjednek a kisebb, olcsóbb otthoni gépek **vibrációs szivattyúval** és **termoblokkal**, majd a darálót is tartalmazó **automata** kávégépek.' },
      { year: '2000-es évek', text: 'A **kapszulás** gépek és a precíz, **PID-szabályozott** otthoni gépek elterjedése. Megjelennek a főzés közben a nyomást is változtatni tudó („nyomásprofilos”) gépek.' }
    ],
    quiz: [
      { q: 'Nagyjából mekkora nyomással préselődik a víz a kávén egy eszpresszógépben főzéskor?', options: ['Kb. 9 bar', 'Kb. 1 bar', 'Kb. 90 bar', 'Kb. 0,1 bar'], answer: 0, explain: 'A klasszikus eszpresszó kb. 9 bar (a légköri nyomás kb. kilencszerese) mellett készül; ezt a túlnyomásszelep állítja be.' },
      { q: 'Mi a túlnyomásszelep (OPV) feladata az eszpresszógépben?', options: ['Visszaengedi a többletvizet a tartályba', 'Kiengedi a gőzt a gőzcsövön, amikor megnyomod a gőz gombot', 'Felmelegíti a vizet, mielőtt az a kazánba jutna', 'Megszűri a vizet, hogy ne kerüljön vízkő a gépbe'], answer: 0, explain: 'A rugós szelep a beállított nyomás (kb. 9–10 bar) felett kinyit, és a szivattyú többletvizét visszavezeti a tartályba.' },
      { q: 'Miért forrhat fel a víz a zárt kazánban csak 100 °C felett?', options: ['A kazánban nagyobb a nyomás, és a forráspont a nyomással nő', 'A kazán falának sárgaréz anyaga megemeli a víz forráspontját', 'A fűtőszál áramot vezet a vízbe, ez megakadályozza a forrást', 'A vízben oldott kávéolajok miatt később forr fel'], answer: 0, explain: 'A forráspont nyomásfüggő: kb. 1 bar túlnyomásnál a víz kb. 120 °C-on forr. Ezért ad a zárt kazán 100 °C feletti, nagy nyomású gőzt.' },
      { q: 'Mi történik, ha túl finomra darált kávét nagyon erősen tömörítenek a szűrőkosárba?', options: ['Lassan, csöpögve folyik ki a kávé', 'A kávé a szokásosnál gyorsabban folyik ki', 'A víz a gőzcsövön keresztül távozik', 'A szivattyú kisebb nyomást kezd előállítani'], answer: 0, explain: 'A finom, tömör pogácsa nagyobb ellenállást jelent (kisebb a permeabilitás), ezért lassabban folyik át rajta a víz.' },
      { q: 'Hogyan működik a kis otthoni gépek vibrációs szivattyúja?', options: ['Egy tekercs mágnesként húz egy vasdugattyút', 'Egy forgó lapátkerék szívja és nyomja a vizet', 'A kazánban keletkező gőz nyomja ki a vizet a tartályból', 'A víztartályt kézzel kell megemelni a nyomáshoz'], answer: 0, explain: 'A szivattyúban egy tekercs elektromágnesként behúzza a vasdugattyút, egy rugó visszalöki; ez másodpercenként kb. 50-szer ismétlődik.' },
      { q: 'Mit mutat a nyomásmérő zöld tartománya főzés közben?', options: ['A kávéfőzéshez megfelelő, kb. 8–11 bar nyomást', 'Hogy a víztartályban elég víz van-e még', 'A kazánban lévő víz pillanatnyi hőmérsékletét fokban', 'Hogy mennyi idő telt el a főzés kezdete óta'], answer: 0, explain: 'A manométer a túlnyomást mutatja bar-ban; főzés közben a mutatónak a kb. 8–11 bar közötti zöld sávban kell lennie.' }
    ]
  });
})();
