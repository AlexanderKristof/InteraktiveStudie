/* Modell: WC-öblítőtartály (monoblokk kerámia tartály, kétmennyiségű öblítéssel) – ferde (kavalier jellegű) nézet
 * elölről-jobbról-felülről. A tartály elülső fala le van vágva (vonalkázott metszet), a fedél a nyomógombbal felemelve.
 * Jobbra külön rajz: a csésze oldalnézeti metszete a bűzelzáróval.
 * Koordináták centiméterben: x jobbra, y felfelé, z befelé (a fal felé). */
(function () {
  var NS = ' pointer-events="none"';
  var K = 8, OX = 96, OY = 512, DX = 0.55, DY = 0.3;
  var shade = STUDIE.draw.shade;
  var VIEW = [-DX, -DY, 1], LIGHT = norm([-0.5, 0.75, -0.45]);
  function f(n) { return (+n).toFixed(1); }
  function norm(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function P(x, y, z) { return [OX + K * (x + z * DX), OY - K * (y + z * DY)]; }
  function Pa(p) { return P(p[0], p[1], p[2]); }
  function pts(a) { return a.map(function (p) { var q = Pa(p); return f(q[0]) + ',' + f(q[1]); }).join(' '); }
  function quad(a, fill, extra) { return '<polygon points="' + pts(a) + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.3)" stroke-width=".8" stroke-linejoin="round"' : extra) + '/>'; }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  function lit(n) { return 0.66 + 0.42 * Math.max(0, dot(n, LIGHT)); }
  function box(x0, x1, y0, y1, z0, z1, col, extra) {
    return quad([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], shade(col, 0.88), extra) +
      quad([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], col, extra) +
      quad([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], shade(col, 0.72), extra);
  }
  function cyl(c0, c1, r, col, opt) {
    opt = opt || {};
    var u = norm([c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]]);
    var a = norm(cross(u, Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), b = cross(u, a);
    var n = opt.n || 28, s = '', i;
    function rg(c, t) { return [c[0] + r * (a[0] * Math.cos(t) + b[0] * Math.sin(t)), c[1] + r * (a[1] * Math.cos(t) + b[1] * Math.sin(t)), c[2] + r * (a[2] * Math.cos(t) + b[2] * Math.sin(t))]; }
    for (i = 0; i < n; i++) {
      var t0 = i / n * 2 * Math.PI, t1 = (i + 1) / n * 2 * Math.PI, m = (t0 + t1) / 2;
      var nm = [a[0] * Math.cos(m) + b[0] * Math.sin(m), a[1] * Math.cos(m) + b[1] * Math.sin(m), a[2] * Math.cos(m) + b[2] * Math.sin(m)];
      if (dot(nm, VIEW) >= 0.02) continue;
      var c = opt.slots && i % 3 === 1 ? shade(opt.slots, lit(nm)) : shade(col, lit(nm));
      s += '<polygon points="' + pts([rg(c0, t0), rg(c0, t1), rg(c1, t1), rg(c1, t0)]) + '" fill="' + c + '" stroke="' + c + '" stroke-width=".5"/>';
    }
    if (opt.noCap) return s;
    var up = dot(u, VIEW) < 0, cc = up ? c1 : c0, cn = up ? u : [-u[0], -u[1], -u[2]], cap = [];
    for (i = 0; i < n; i++) cap.push(rg(cc, i / n * 2 * Math.PI));
    s += '<polygon points="' + pts(cap) + '" fill="' + (opt.cap || shade(col, lit(cn) * 1.04)) + '" stroke="rgba(0,0,0,.4)" stroke-width=".7"/>';
    if (opt.open) { var inner = []; for (i = 0; i < n; i++) { var p = rg(cc, i / n * 2 * Math.PI); inner.push([cc[0] + (p[0] - cc[0]) * opt.open, cc[1] + (p[1] - cc[1]) * opt.open, cc[2] + (p[2] - cc[2]) * opt.open]); } s += '<polygon points="' + pts(inner) + '" fill="#3a4048"/>'; }
    return s;
  }
  function pipe(list, col, w, extra) {
    var d = list.map(function (p, i) { var q = Pa(p); return (i ? 'L' : 'M') + f(q[0]) + ' ' + f(q[1]); }).join(' ');
    return '<path d="' + d + '" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="' + (w + 2) + '" stroke-linejoin="round" stroke-linecap="round"' + (extra || '') + '/>' +
      '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"' + (extra || '') + '/>' +
      '<path d="' + d + '" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="' + Math.max(1, w * 0.3) + '" stroke-linejoin="round" stroke-linecap="round" transform="translate(-' + f(w * 0.18) + ' -' + f(w * 0.18) + ')"' + NS + '/>';
  }
  function hring(cx, y, cz, r, n) { var a = []; for (var i = 0; i < (n || 32); i++) { var t = i / (n || 32) * 2 * Math.PI; a.push([cx + r * Math.cos(t), y, cz + r * Math.sin(t)]); } return a; }

  var CER = '#eef1f4', PLAST = '#e3e7eb';
  var W = 27.5;                                   // nyugalmi vízszint (cm) – kb. 2–3 cm-rel a túlfolyó pereme alatt
  var FV = [6, 8], BV = [22, 8];                  // töltőszelep és öblítőszelep tengelye (x, z)

  var defs = '<defs>' +
    '<pattern id="wc-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#dfe4e9"/><line x1="0" y1="0" x2="0" y2="6" stroke="#9aa3ad" stroke-width="1.4"/></pattern>' +
    '<linearGradient id="wc-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f8fa"/><stop offset="1" stop-color="#c9d1d9"/></linearGradient>' +
    '<radialGradient id="wc-shadow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="wc-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb0e6" stop-opacity=".55"/><stop offset="1" stop-color="#2f86c4" stop-opacity=".7"/></linearGradient>' +
    '<clipPath id="wc-wl"><rect x="590" y="355" width="230" height="200"/></clipPath>' +
    '</defs>';

  var backdrop = defs +
    txt(14, 26, 'WC-öblítőtartály – metszetben', 'lbl', ' font-size="16"') +
    txt(14, 44, 'az elülső fal levágva (vonalkázott metszet), a fedél felemelve', 'lbl-muted') +
    '<g' + NS + '><rect x="590" y="18" width="226" height="96" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(602, 38, 'Kétmennyiségű öblítés', 'lbl', ' font-size="12"') +
    txt(602, 56, 'nagy gomb: kb. 6 liter (régen 9 l)', 'lbl-muted', ' font-size="11"') +
    txt(602, 72, 'kis gomb: kb. 3 liter', 'lbl-muted', ' font-size="11"') +
    txt(602, 88, 'a hálózati nyomás: kb. 2–5 bar', 'lbl-muted', ' font-size="11"') +
    txt(602, 104, 'megtelt: az úszó elzárja a töltést', 'lbl-muted', ' font-size="11"') + '</g>' +
    '<g' + NS + '><rect x="590" y="128" width="226" height="420" rx="10" fill="rgba(127,141,176,.06)" stroke="#7f8db0" stroke-dasharray="4 3"/>' +
    txt(602, 148, 'A csésze metszete (oldalnézet)', 'lbl', ' font-size="12"') + '</g>' +
    // a csésze hátsó része, amelyre a tartály ül (háttér)
    box(-2, 42, -7, -1.2, -4, 18, '#dfe4e9', ' stroke="rgba(0,0,0,.2)" stroke-width=".8"') +
    '<ellipse cx="300" cy="566" rx="250" ry="14" fill="url(#wc-shadow)"' + NS + '/>' +
    // fal (csempe) a tartály mögött
    '<polygon points="' + pts([[-8, -7, 18.2], [46, -7, 18.2], [46, 46, 18.2], [-8, 46, 18.2]]) + '" fill="rgba(150,165,180,.12)" stroke="rgba(120,135,150,.35)" stroke-width="1"' + NS + '/>';
  for (var ti = -8 + 9; ti < 46; ti += 9) backdrop += '<polyline points="' + pts([[ti, -7, 18.2], [ti, 46, 18.2]]) + '" stroke="rgba(120,135,150,.22)" fill="none"' + NS + '/>';
  for (var tj = -7 + 9; tj < 46; tj += 9) backdrop += '<polyline points="' + pts([[-8, tj, 18.2], [46, tj, 18.2]]) + '" stroke="rgba(120,135,150,.22)" fill="none"' + NS + '/>';

  /* ---------- 1. Tartály: kerámia falak (a levágott elülső fal metszete vonalkázva) ---------- */
  var tart = quad([[1, 1, 16], [39, 1, 16], [39, 38, 16], [1, 38, 16]], '#d7dde3') +                          // hátfal belül
    quad([[1, 1, 1], [1, 1, 16], [1, 38, 16], [1, 38, 1]], 'url(#wc-wall)') +                                // bal fal belül
    quad([[1, 1, 0], [39, 1, 0], [39, 1, 16], [1, 1, 16]], '#cfd6dd') +                                      // fenék
    box(39, 40, 0, 38, 0, 17, CER) +                                                                         // jobb fal
    quad([[0, 38, 0], [1, 38, 0], [1, 38, 17], [0, 38, 17]], CER) + quad([[1, 38, 16], [39, 38, 16], [39, 38, 17], [1, 38, 17]], CER) +   // falak teteje
    // metszet: a levágott elülső fal síkjában a bal fal, a fenék és a jobb fal keresztmetszete
    quad([[0, 0, 0], [1, 0, 0], [1, 38, 0], [0, 38, 0]], 'url(#wc-hatch)', ' stroke="#7d8792" stroke-width=".8"') +
    quad([[0, 0, 0], [40, 0, 0], [40, 1, 0], [0, 1, 0]], 'url(#wc-hatch)', ' stroke="#7d8792" stroke-width=".8"') +
    quad([[39, 0, 0], [40, 0, 0], [40, 38, 0], [39, 38, 0]], 'url(#wc-hatch)', ' stroke="#7d8792" stroke-width=".8"');
  // vízszint jelölése a hátfalon
  tart += '<polyline points="' + pts([[1, W, 16], [39, W, 16]]) + '" stroke="#2f6f9c" stroke-width="1.2" stroke-dasharray="4 3" fill="none"' + NS + '/>';
  var wl = P(1.6, W + 0.6, 16);
  tart += '<text x="' + f(wl[0]) + '" y="' + f(wl[1]) + '" font-family="sans-serif" font-size="9" font-weight="700" fill="#2f6f9c"' + NS + '>vízszint</text>';

  /* ---------- 2. Bekötés: sarokszelep és fonott flexibilis cső ---------- */
  var bek = cyl([-5, -3, 18.2], [-5, -3, 15.6], 1.0, '#c3ccd5') +
    box(-6.4, -3.6, -4.4, -1.6, 13.2, 15.6, '#c3ccd5') +
    cyl([-5, -1.6, 14.4], [-5, 0.6, 14.4], 0.55, '#9aa3ad') + cyl([-5, 0.6, 14.4], [-5, 1.4, 14.4], 1.5, '#2f6fbf') +   // forgatógomb
    cyl([-3.6, -3, 14.4], [-2.4, -3, 14.4], 0.9, '#c3ccd5') +
    pipe([[-2.4, -3, 14.4], [1.5, -3.6, 12.5], [FV[0], -3.8, FV[1]], [FV[0], -2.4, FV[1]]], '#c3ccd5', 5.5) +
    cyl([FV[0], -2.6, FV[1]], [FV[0], -0.2, FV[1]], 1.55, '#9aa3ad');
  // a fonat mintázata
  var hb = Pa([0, -3.3, 13.4]), he = Pa([FV[0], -3.8, FV[1]]);
  bek += '<path d="M' + f(hb[0]) + ' ' + f(hb[1]) + ' L' + f(he[0]) + ' ' + f(he[1]) + '" stroke="rgba(90,100,112,.6)" stroke-width="4" stroke-dasharray="1.2 1.6" fill="none"' + NS + '/>';

  /* ---------- 3. Töltőszelep (az utántöltő csővel) ---------- */
  var tolt = cyl([FV[0], -0.2, FV[1]], [FV[0], 1.6, FV[1]], 1.9, '#5d6672') +                               // ellenanya a fenék alatt
    cyl([FV[0], 1.0, FV[1]], [FV[0], 30, FV[1]], 1.15, PLAST) +
    box(FV[0] - 2.2, FV[0] + 2.6, 30, 33.6, FV[1] - 2, FV[1] + 2, '#c9d0d7') +
    cyl([FV[0] + 2.6, 31.2, FV[1]], [FV[0] + 4, 31.2, FV[1]], 0.45, '#2a2e33') +                              // kifolyó csonk
    cyl([FV[0] - 1.6, 21, FV[1] - 2.4], [FV[0] - 1.6, 33.6, FV[1] - 2.4], 0.28, '#7d8792');                  // úszóállító rúd
  // utántöltő cső: a töltőszeleptől a túlfolyócső szájáig – a csésze vízzárját tölti vissza
  tolt += pipe([[FV[0] + 2.6, 32.6, FV[1] + 0.6], [12, 34.6, FV[1] + 0.6], [BV[0] - 1.2, 33.2, BV[1]], [BV[0] - 0.4, 31.6, BV[1]]], '#2a2e33', 2.6);
  // vízsugár a kifolyóból
  var vs = Pa([FV[0] + 4, 31.2, FV[1]]);
  tolt += '<path d="M' + f(vs[0]) + ' ' + f(vs[1]) + ' q 10 2 12 18" fill="none" stroke="rgba(90,170,230,.7)" stroke-width="2.4" stroke-dasharray="3 3"' + NS + '/>';

  /* ---------- 4. Úszó ---------- */
  var usz = cyl([FV[0], 23, FV[1]], [FV[0], 28.6, FV[1]], 2.7, '#4f86c6', { open: 0.48 }) +
    cyl([FV[0], 28.6, FV[1]], [FV[0], 30, FV[1]], 1.15, PLAST, { noCap: true }) +
    box(FV[0] - 2.1, FV[0] - 1.1, 27.6, 28.8, FV[1] - 2.9, FV[1] - 1.9, '#2f5f9a');                          // ütköző az állítórúdon

  /* ---------- 5. Öblítőszelep (emelőszelep / „harang” kosárral és tömítéssel) ---------- */
  var obl = cyl([BV[0], 1.0, BV[1]], [BV[0], 2.8, BV[1]], 4.8, '#cfd5db') +
    cyl([BV[0], 2.8, BV[1]], [BV[0], 3.4, BV[1]], 3.9, '#23272c', { noCap: true }) +                          // gumi tömítőtányér (a harang alja)
    cyl([BV[0], 3.4, BV[1]], [BV[0], 19.6, BV[1]], 3.6, PLAST, { slots: '#8d97a3', n: 30 }) +
    cyl([BV[0], 19.6, BV[1]], [BV[0], 21.2, BV[1]], 4.1, '#c9d0d7');
  for (var oy = 6; oy < 19; oy += 3.2) obl += '<polyline points="' + pts([[BV[0] - 3.3, oy, BV[1] - 1.5], [BV[0] + 2.2, oy, BV[1] - 2.8]]) + '" stroke="rgba(0,0,0,.08)" stroke-width="1" fill="none"' + NS + '/>';

  /* ---------- 6. Túlfolyócső ---------- */
  var tulf = cyl([BV[0], 21.2, BV[1]], [BV[0], 30.6, BV[1]], 1.25, '#f3f5f7', { open: 0.72 });
  // a túlfolyó pereme és a vízszint különbsége
  var tp = P(BV[0] + 1.6, 30.6, BV[1]);
  tulf += '<line x1="' + f(tp[0]) + '" y1="' + f(tp[1]) + '" x2="' + f(tp[0] + 30) + '" y2="' + f(tp[1]) + '" stroke="#d62828" stroke-width="1" stroke-dasharray="3 2"' + NS + '/>' +
    '<text x="' + f(tp[0] + 32) + '" y="' + f(tp[1] + 3) + '" font-family="sans-serif" font-size="9" font-weight="700" fill="#d62828"' + NS + '>túlfolyó pereme</text>';

  /* ---------- 7. Kis öblítés szerkezete (állítható úszó a kosár oldalán) ---------- */
  var kis = box(BV[0] + 3.5, BV[0] + 4.2, 4, 18, BV[1] - 0.6, BV[1] + 0.6, '#9aa3ad') +
    box(BV[0] + 3.7, BV[0] + 6.6, 9.2, 13.4, BV[1] - 1.6, BV[1] + 1.6, '#f0a020') +
    box(BV[0] + 3.7, BV[0] + 6.6, 13.4, 14.2, BV[1] - 1.6, BV[1] + 1.6, '#c27a10');
  var kl = P(BV[0] + 6.6, 11.6, BV[1] - 1.6);
  kis += '<text x="' + f(kl[0] - 12) + '" y="' + f(kl[1] + 3) + '" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="800" fill="#5a3200"' + NS + '>3 l</text>';

  /* ---------- 8. Fedél a kétmennyiségű nyomógombbal és a működtető rudakkal ---------- */
  var gomb = pipe([[BV[0] - 0.9, 40.4, BV[1]], [BV[0] - 0.9, 21.2, BV[1]]], '#9aa3ad', 2.6) +
    pipe([[BV[0] + 1.1, 40.4, BV[1] - 0.6], [BV[0] + 1.1, 22.2, BV[1] - 0.6], [BV[0] + 4.0, 18.2, BV[1] - 0.6]], '#f0a020', 2.6) +
    box(-0.4, 40.4, 40.4, 42.4, -0.4, 17.4, CER) +
    '<polygon points="' + pts(hring(BV[0], 42.42, BV[1], 4.2, 40)) + '" fill="#c3ccd5" stroke="#7d8792" stroke-width="1"/>';
  var half1 = [], half2 = [];
  for (var hi = 0; hi <= 20; hi++) { var ha = Math.PI / 2 + hi / 20 * Math.PI, hb2 = -Math.PI / 2 + hi / 20 * Math.PI; half1.push([BV[0] - 0.25 + 3.6 * Math.cos(ha), 42.6, BV[1] + 3.6 * Math.sin(ha)]); half2.push([BV[0] + 0.25 + 3.6 * Math.cos(hb2), 42.6, BV[1] + 3.6 * Math.sin(hb2)]); }
  gomb += '<polygon points="' + pts(half1) + '" fill="#f4f6f8" stroke="#7d8792" stroke-width=".8"/>' +
    '<polygon points="' + pts(half2) + '" fill="#e6eaee" stroke="#7d8792" stroke-width=".8"/>';
  var g1 = P(BV[0] - 1.9, 42.6, BV[1]), g2 = P(BV[0] + 1.9, 42.6, BV[1]);
  gomb += '<text x="' + f(g1[0]) + '" y="' + f(g1[1] + 3) + '" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="800" fill="#2f6f9c"' + NS + '>●●</text>' +
    '<text x="' + f(g2[0]) + '" y="' + f(g2[1] + 3) + '" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="800" fill="#2f6f9c"' + NS + '>●</text>';

  /* ---------- 9. Tömítés és rögzítőcsavarok a tartály alatt ---------- */
  var tom = cyl([BV[0], -1.2, BV[1]], [BV[0], 0, BV[1]], 4.6, '#23272c') +
    cyl([BV[0], -3.6, BV[1]], [BV[0], -1.2, BV[1]], 2.6, '#cfd5db', { noCap: true });
  [11, 33].forEach(function (x) {
    tom += cyl([x, -4.8, 8], [x, 1.8, 8], 0.4, '#b0b9c3') + cyl([x, 1.0, 8], [x, 1.8, 8], 1.0, '#23272c') +
      cyl([x, -4.6, 8], [x, -3.6, 8], 1.05, '#9aa3ad') + box(x - 1.8, x + 1.8, -3.6, -3.2, 6.6, 9.4, '#23272c');
  });

  /* ---------- 10–11. A csésze metszete és a bűzelzáró (külön oldalnézeti rajz) ---------- */
  var csesze = '<path d="M598 236 L806 236 L806 300 C 814 340 814 400 812 448 L812 486 L686 486 L686 450 C 640 430 606 360 598 280 Z" fill="#e7ebef" stroke="#8a939d" stroke-width="1.4"/>' +
    // az üreg (medence): a felület, amelyet az öblítővíz lemos
    '<path d="M612 246 L790 246 C 770 254 758 284 756 312 L 752 352 C 746 372 724 380 706 378 C 664 372 626 330 612 260 Z" fill="#c3ccd6" stroke="#8a939d" stroke-width="1"/>' +
    // öblítőperem (üreges perem a csésze tetején, ahonnan a víz körben lefolyik)
    '<ellipse cx="611" cy="246" rx="7" ry="6" fill="#c3ccd6" stroke="#8a939d" stroke-width="1"/><ellipse cx="792" cy="246" rx="7" ry="6" fill="#c3ccd6" stroke="#8a939d" stroke-width="1"/>' +
    // a tartály helye a csésze hátsó részén
    '<rect x="736" y="176" width="70" height="58" rx="4" fill="none" stroke="#7f8db0" stroke-dasharray="4 3" stroke-width="1.2"/>' +
    '<path d="M771 234 L771 246" stroke="#2f86c4" stroke-width="5"/>' +
    '<line x1="590" y1="488" x2="816" y2="488" stroke="#7d8792" stroke-width="2"/>' +
    txt(746, 196, 'tartály', 'lbl-muted', ' font-size="10.5"') +
    txt(606, 228, 'öblítőperem', 'lbl-muted', ' font-size="10.5"') +
    txt(686, 504, 'padló', 'lbl-muted', ' font-size="10.5"');
  // öblítés iránya: nyilak a peremből
  csesze += '<path d="M620 254 q 8 40 34 70" fill="none" stroke="#2f86c4" stroke-width="1.6" stroke-dasharray="4 3"' + NS + '/><path d="M650 318 l6 8 l2 -10 z" fill="#2f86c4"' + NS + '/>';

  var trapD1 = 'M716 372 C 712 440, 752 448, 756 388 C 758 334, 780 330, 786 360';
  var buz = '<path d="' + trapD1 + ' L 790 440 L 816 440" fill="none" stroke="#8a939d" stroke-width="30" stroke-linecap="butt" stroke-linejoin="round"/>' +
    '<path d="' + trapD1 + ' L 790 440 L 816 440" fill="none" stroke="#c3ccd6" stroke-width="26" stroke-linecap="butt" stroke-linejoin="round"/>' +
    '<path d="M706 378 C 724 380, 746 372, 752 352" fill="none" stroke="#c3ccd6" stroke-width="10"' + NS + '/>' +
    // víz: a medence alja és a szifon első szára a bukógát magasságáig (y ≈ 355)
    '<g clip-path="url(#wc-wl)"><path d="M612 246 L790 246 C 770 254 758 284 756 312 L 752 352 C 746 372 724 380 706 378 C 664 372 626 330 612 260 Z" fill="url(#wc-water)"/>' +
    '<path d="M716 372 C 712 440, 752 448, 756 388 C 757 361, 763 346.5, 769.5 342.5" fill="none" stroke="#4c9fd8" stroke-width="26" stroke-opacity=".85"/></g>' +
    '<line x1="660" y1="355" x2="775" y2="355" stroke="#1f5f96" stroke-width="1.4"' + NS + '/>' +
    txt(600, 418, 'vízzár', 'lbl', ' font-size="11"') + txt(600, 432, '(bűzelzáró)', 'lbl-muted', ' font-size="10.5"') +
    '<path d="M650 424 L726 430" stroke="#7d8792" stroke-width="1"' + NS + '/>' +
    txt(758, 470, '→ lefolyó', 'lbl-muted', ' font-size="10.5"');

  /* A vízzel teli rész áttetsző „víztükre” (felül, nem kattintható): a víz alatti részeket kékre színezi */
  var overlay = '<g' + NS + '>' +
    '<polygon points="' + pts([[1, 1, 0], [39, 1, 0], [39, W, 0], [1, W, 0]]) + '" fill="rgba(70,160,225,.16)"/>' +
    '<polygon points="' + pts([[1, W, 0], [39, W, 0], [39, W, 16], [1, W, 16]]) + '" fill="rgba(110,190,240,.22)" stroke="rgba(47,134,196,.7)" stroke-width="1"/>' +
    '<polyline points="' + pts([[0, 38, 0], [0, 38, 0.01], [40, 38, 0]]) + '" stroke="#8b95a3" stroke-width="1.2" stroke-dasharray="5 4" fill="none"/>' +
    '<polyline points="' + pts([[0, 38, 0], [40, 38, 0]]) + '" stroke="#8b95a3" stroke-width="1.2" stroke-dasharray="5 4" fill="none"/>' +
    '</g>';

  STUDIE.addModel({
    id: 'wc-tartaly',
    title: 'WC-öblítőtartály',
    icon: '🚽',
    color: '#3f8fc4',
    category: 'Háztartás',
    keywords: 'WC tartály öblítőtartály vécé toalett vécétartály töltőszelep úszó úszószelep öblítőszelep harang emelőszelep túlfolyó túlfolyócső nyomógomb kétmennyiségű öblítés takaréköblítés kis öblítés sarokszelep flexibilis cső tömítés csésze bűzelzáró szifon vízzár Arkhimédész felhajtóerő Torricelli Harington Cumming Thompson Caroma víztakarékosság csöpögő WC javítás',
    summary: 'Egy úszó, két szelep és egy cső: a tartály magától megtelik, és magától el is zárja a vizet. Gombnyomásra egy szelep felemelkedik, a víz a csészébe zúdul, a csésze bűzelzárója pedig vízzárral tartja vissza a csatorna szagát.',
    scale: 'tartály kb. 40 × 38 × 17 cm, 6–9 liter víz; öblítésenként kb. 3 vagy 6 liter',
    viewBox: '0 0 830 580',
    backdrop: backdrop,
    overlay: overlay,
    intro: 'A WC-tartály két, egymástól független feladatot old meg: **megtelik és megáll**, illetve **gombnyomásra kiürül**. A töltést a **töltőszelep** végzi, amelyet egy **úszó** vezérel: ahogy a víz emelkedik, a felhajtóerő megemeli az úszót, és amikor a víz elérte a beállított szintet, az úszó **elzárja** a szelepet. Ez egy egyszerű **szabályozókör**: a vízszint maga kapcsolja ki a töltést.\n\nA **nyomógomb** egy rúddal felemeli az **öblítőszelepet** (harangot): a tartály alján lévő nagy nyílás megnyílik, és a víz a gravitáció hatására a **csészébe** zúdul. A **kétmennyiségű** gombnál a kis gomb csak egy részét engedi le (kb. 3 litert), a nagy gomb a teljes mennyiséget (kb. 6 litert). Ha a töltőszelep egyszer nem zárna el, a víz a **túlfolyócsövön** át a csészébe folyik, és nem a fürdőszoba padlójára. A csésze alján a **bűzelzáró** (szifon) mindig vizet tart: ez a **vízzár** akadályozza meg, hogy a csatorna szaga a lakásba jöjjön.',
    parts: [
      {
        id: 'tartaly', z: 0, name: 'Tartály (kerámia test)', svg: tart, explode: [0, 0], badge: P(39.5, 34, 10), en: 'cistern (ceramic tank)',
        lesson: 'vizszereles/viz-a-hazban',
        what: 'A tartály egy zárt, kb. 6–9 liter víz befogadására alkalmas edény. A rajzon az **elülső fala le van vágva** (vonalkázott rész a fal keresztmetszete), hogy belelássunk. Alján két nyílás van: a **töltőszelep** bekötése és a nagy **öblítőnyílás** a csésze felé. A víz nyugalmi szintje (szaggatott kék vonal) mindig a túlfolyócső pereme alatt marad.',
        madeOf: 'Mázas **kerámia** (szaniterporcelán), mert vízzáró, könnyen tisztítható és nem korrodál; újabban falba épített (rejtett) tartályoknál **műanyag**.',
        how: 'A kerámia tartályt **öntik**: folyékony agyagmasszát (öntőiszapot) gipszformába öntenek, a gipsz kiszívja a víz egy részét, és a fal megszilárdul. Szárítás után mázzal bevonják, majd kb. 1200 °C-on **kiégetik**. Kiégetéskor a darab kb. 10%-ot zsugorodik – ezt a formatervezésnél előre figyelembe veszik.',
        fact: 'A falba épített (rejtett) tartályok műanyagból készülnek, és a falon csak a nyomógomb látszik – a gombot kivéve ugyanazok a szelepek érhetők el, mint egy hagyományos tartályban.'
      },
      {
        id: 'bekotes', z: 1, name: 'Sarokszelep és bekötőcső', svg: bek, explode: [-28, 28], badge: P(-5.2, 3.2, 14.4), en: 'angle stop valve and braided supply hose',
        lesson: 'vizszereles/csovek-kotesek',
        what: 'A falból kijövő vízvezetékre egy **sarokszelep** csatlakozik: ezzel a tartály vízellátása külön elzárható (javításhoz, vagy ha a tartály folyik). Innen egy hajlékony, **fémfonatos cső** vezet a töltőszelep aljához. A vezetékben **hálózati nyomás** van, lakásokban jellemzően kb. 2–5 bar.',
        madeOf: 'Krómozott **sárgaréz** sarokszelep, a flexibilis cső belül gumi vagy EPDM tömlő, kívül rozsdamentes acélfonat; tömítőgyűrűk és menetes anyák.',
        how: 'A szeleptestet sárgarézből sajtolják vagy öntik, megmunkálják és krómozzák. A flexibilis csőre gépen fonják rá az acélhuzal-burkot, a végére sajtolják a menetes csatlakozókat.',
        fact: 'Ha a WC folyamatosan folyik, a sarokszelep elzárásával azonnal megállítható a pazarlás – egy csöpögő tartály naponta akár több száz liter vizet is elfolyathat.'
      },
      {
        id: 'toltoszelep', z: 2, name: 'Töltőszelep (utántöltő csővel)', svg: tolt, explode: [-62, -26], badge: P(FV[0] - 2.4, 31.8, FV[1] - 2), en: 'fill valve (with refill tube)',
        what: 'Egy függőleges cső a tartály bal oldalán, tetején a **szelepfejjel**. Amíg az úszó lent van, a szelep nyitva van, és a víz a vezetékből a tartályba áramlik. Ha az úszó felemelkedik, a szelep **elzár**. Egy vékony **utántöltő cső** töltés közben egy kevés vizet a túlfolyócsőbe vezet: ez a víz a csészébe jut, és **visszatölti a bűzelzárót**, amely öblítés után kissé kiürül.',
        madeOf: 'Műanyag (pl. POM, ABS) szeleptest és cső, gumi vagy szilikon membrán és tömítések, fémmenetes vagy műanyag bekötőcsonk.',
        how: 'A műanyag elemeket fröccsöntik, a membránt gumiból sajtolják. Összeszerelés után minden szelepet nyomáspróbának vetnek alá, és ellenőrzik, hogy a beállított szinten szivárgás nélkül zár-e.',
        uni: 'A korszerű töltőszelepek **szervo-membrános** (pilotvezérelt) felépítésűek: az úszó nem közvetlenül a fő nyílást zárja (ehhez nagy erő kellene a hálózati nyomás ellen), hanem csak egy kis vezérlőfuratot. Ha a vezérlőfurat zárt, a membrán mögötti térben a nyomás megnő, és a nyomáskülönbség zárja a membránt. Így egy kis felhajtóerő is képes biztonságosan elzárni egy 2–5 bar nyomású vezetéket. Számpélda: egy 5 mm átmérőjű nyílásnál (A ≈ 19,6 mm²) 4 bar = 0,4 N/mm² nyomásnál a közvetlen záróerő kb. 7,9 N lenne.',
        fact: 'A régi tartályokban hosszú kar végén golyó alakú úszó („úszógolyó”) volt; a kar emelőként felnagyította az úszó erejét, hogy a szelep a vízvezeték nyomása ellenére elzárjon.'
      },
      {
        id: 'uszo', z: 3, name: 'Úszó', svg: usz, explode: [44, -82], badge: P(FV[0] + 2.6, 25.6, FV[1] - 2.6), en: 'float',
        terms: ['mechanika/ero'],
        lesson: 'fiz-alap/nyomas',
        what: 'Egy könnyű, belül üreges műanyag test, amely a töltőszelep csövén csúszik fel-le. A víz **felhajtóereje** megemeli; amikor a víz eléri a beállított szintet, az úszó egy karon vagy rúdon át **elzárja** a töltőszelepet. Az úszó magassága egy csavarral vagy pattintóval **állítható** – így állítható be, mennyi víz legyen a tartályban.',
        madeOf: 'Könnyű, vízálló **műanyag** (pl. polipropilén), üreges vagy zárt cellás kialakítással; állítórúd és ütköző műanyagból.',
        how: 'Fröccsöntéssel készül, két félből összehegesztve vagy egy darabból fúvással. Az állítórúdon rovátkák vannak, amelyekbe az ütközőt pattintják.',
        uni: '**Arkhimédész** törvénye: a felhajtóerő `F = ρ_víz·g·V_bemerült`. Egy 0,2 liter bemerülő térfogatú úszóra F ≈ 1000 · 9,81 · 0,0002 ≈ **2 N** hat. A szabályozás szempontjából a tartály egy **integráló** szakasz (a vízszint a be- és kifolyó térfogatáram különbségének integrálja), a töltőszelep pedig egy úszóval vezérelt **arányos** (P) szabályozó: ahogy a szint közelít az alapjelhez, a szelep egyre jobban zár.',
        fact: 'Az úszós szintszabályozás nagyon régi ötlet: már az ókori görög vízórákban (Ktészibiosz, Kr. e. 3. sz.) is úszó tartotta állandó szinten a vizet.'
      },
      {
        id: 'oblitoszelep', z: 2, name: 'Öblítőszelep (harang)', svg: obl, explode: [150, 14], badge: P(BV[0] - 3.4, 15, BV[1] - 3.6), en: 'flush valve (lift valve, “bell”)',
        what: 'A tartály alján lévő nagy (kb. 5–8 cm-es) nyílás zárószelepe. Nyugalomban egy **gumi tömítőtányér** zárja a nyílást – a felette lévő víz súlya is rányomja. A nyomógomb egy rúddal **felemeli** a harangot: a nyílás megnyílik, és a víz gyorsan a csészébe zúdul. Amikor a víz elfogyott (vagy a kis öblítésnél egy része), a harang a saját súlyától **visszaesik** a helyére és zár. A **kosár** (rácsos henger) vezeti a harangot, hogy pontosan a helyére üljön.',
        madeOf: 'Műanyag kosár és harang (ABS, POM), **gumi** vagy szilikon tömítőtányér, a tartály aljához menetes anyával rögzítve.',
        how: 'A részeket fröccsöntik, a tömítőtányért gumiból sajtolják. Összeszereléskor a szelepet a tartály aljába csavarják, a tömítés alá kerül a tartály és a csésze közötti nagy gumigyűrű.',
        uni: 'A kiáramlás sebessége a **Torricelli-tétel** szerint `v = √(2·g·h)`: 25 cm vízoszlopnál v ≈ 2,2 m/s. Egy 6 cm-es nyíláson (A ≈ 28 cm²) ez kb. 6 l/s elméleti térfogatáramot ad, a valóságban (kontrakció, csökkenő vízszint) jóval kevesebbet – egy öblítés pár másodperc alatt lezajlik. Az erős, rövid vízlöket fontos: a csészében ez indítja be a szifonhatást, amely a tartalmat a bűzelzárón át „kiszívja”.',
        fact: 'A WC folyásának leggyakoribb oka a megkeményedett vagy vízköves tömítőtányér: ha nem zár tökéletesen, a víz vékonyan, folyamatosan szivárog a csészébe – ezt cserével olcsón meg lehet javítani.'
      },
      {
        id: 'tulfolyo', z: 3, name: 'Túlfolyócső', svg: tulf, explode: [150, -40], badge: P(BV[0] - 1.6, 25.5, BV[1]), en: 'overflow pipe',
        what: 'A harang közepén felfelé nyúló cső, amelynek **nyitott a teteje**. Ha a töltőszelep valamiért nem zár el, a víz a perem fölé emelkedve ebbe a csőbe folyik, és a csészén át a csatornába távozik – így a tartály soha nem folyik túl a fürdőszobába. A tetejébe torkollik az **utántöltő cső** is. A nyugalmi vízszintnek kb. **2–3 cm-rel a perem alatt** kell lennie; ha a víz a peremen folyik át, a tartály „folyik”, és az úszót lejjebb kell állítani.',
        madeOf: 'Műanyag cső, a harang része vagy hozzá pattintva.',
        how: 'Fröccsöntéssel vagy extrudálással (folyamatos kisajtolással) készül, és a harangba ragasztják vagy pattintják. Egyes típusoknál a hossza a tartálymagassághoz levágással igazítható.',
        fact: 'Ha a csészében a víz állandóan vékonyan csordogál, nézz bele a tartályba: ha a víz a túlfolyócsövön folyik át, a töltőszelep nem zár (rossz a beállítás vagy a membrán), ha nem, akkor az öblítőszelep tömítése ereszt.'
      },
      {
        id: 'kisoblites', z: 4, name: 'Kis öblítés szerkezete (takaréköblítés)', svg: kis, explode: [194, 44], badge: P(BV[0] + 6.6, 15, BV[1] - 1.6), en: 'partial (dual) flush mechanism',
        lesson: 'haztartas/energiatakarekossag',
        what: 'A **kis gomb** megnyomásakor a harang ugyanúgy felemelkedik, de egy kis **úszó** vagy reteszelő elem a kosár oldalán hamarabb visszaengedi: amikor a vízszint az úszó magasságáig csökken, a harang visszaesik és zár. Így csak a víz egy része – kb. **3 liter** – folyik le. Az úszó magasságának állításával a kis öblítés mennyisége beállítható.',
        madeOf: 'Műanyag úszó (narancs a rajzon) és vezetősín, a nyomógombtól külön rúd vagy bowdenkábel működteti.',
        how: 'A műanyag elemeket fröccsöntik, és a szelep kosarára pattintják. A gyárban a kis és a nagy öblítés mennyiségét is beállítják és ellenőrzik.',
        fact: 'A kétmennyiségű öblítést az ausztrál Caroma cég mérnöke, **Bruce Thompson** fejlesztette ki 1980 körül; ma a legtöbb új WC-ben ilyen van, és egy háztartás vízfogyasztását jelentősen csökkenti.'
      },
      {
        id: 'nyomogomb', z: 5, name: 'Fedél és kétmennyiségű nyomógomb', svg: gomb, explode: [0, -36], badge: P(BV[0] + 5.6, 42.4, BV[1] - 2), en: 'lid and dual push button with actuating rods',
        what: 'A fedélbe épített **kettéosztott gomb**: a nagyobb fél a teljes öblítés, a kisebb a takaréköblítés. A gombok alatt egy-egy **rúd** (vagy bowdenkábel) adja tovább a mozdulatot az öblítőszelepnek: a nagy gomb rúdja közvetlenül a harangot emeli, a kis gombé a kis öblítés szerkezetét működteti. Régebbi tartályokon oldalsó **kar** vagy felülről **húzható gomb** volt.',
        madeOf: 'Kerámia fedél; a gomb krómozott vagy fehér **műanyag** (ABS), rugóval visszaálló; műanyag működtetőrudak.',
        how: 'A fedél a tartállyal együtt öntéssel és égetéssel készül, a gombhoz egy kerek nyílás marad benne. A gombegységet fröccsöntött részekből szerelik össze, és menetes gyűrűvel rögzítik a fedélben; a rudak hossza a tartálymagassághoz igazítható.',
        fact: 'Sok gombon a nagy fél két pöttyel vagy nagyobb jellel, a kis fél egy pöttyel van jelölve – így vakon is megkülönböztethetők.'
      },
      {
        id: 'tomites', z: 1, name: 'Tartálytömítés és rögzítőcsavarok', svg: tom, explode: [0, 34], badge: P(BV[0] + 5.2, -1.2, BV[1] - 2), en: 'tank-to-bowl gasket and bolts',
        what: 'A tartály és a csésze között egy vastag **gumigyűrű** tömít az öblítőnyílás körül, a két **csavar** pedig összeszorítja a kettőt. A csavarokon is van alátét és tömítés, mert átmennek a tartály fenekén. Ha a tartály alja körül víz szivárog, általában ezek a tömítések öregedtek el.',
        madeOf: 'Gumi (EPDM) vagy habosított gumi tömítőgyűrű, korrózióálló (rozsdamentes vagy horganyzott) acél csavarok, gumi és fém alátétek, szárnyas anyák.',
        how: 'A tömítéseket gumikeverékből sajtolják és vulkanizálják, a csavarokat hidegen sajtolják és menetet hengerelnek rájuk. Szereléskor a csavarokat egyenletesen, óvatosan húzzák meg, mert a kerámia túlhúzásra megrepedhet.',
        fact: 'A kerámiát nem szabad „ész nélkül” meghúzni: a porcelán kemény, de rideg anyag – egy túlhúzott csavar alatt hajszálrepedés keletkezhet.'
      },
      {
        id: 'csesze', z: 0, name: 'Csésze (metszet)', svg: csesze, explode: [0, 0], badge: [628, 300], en: 'toilet bowl (cross-section)',
        lesson: 'vizszereles/szennyviz',
        what: 'Az öblítővíz a tartályból a csésze **öblítőperemébe** jut: ez egy üreges perem a csésze tetején, alul sok kis nyílással vagy egy résszel, így a víz **körben** mossa le a csésze falát. A medence alján a víz a **bűzelzáróba** és onnan a lefolyóba távozik. A modern, „perem nélküli” csészékben a víz egy terelőn át spirálban mossa körbe a falat, ami könnyebben tisztítható.',
        madeOf: 'Mázas **szaniterporcelán** (kerámia). A máz sima, nem nedvszívó felülete miatt nem tapad meg rajta a szennyeződés.',
        how: 'A csészét gipsz- vagy nagynyomású műgyanta formában öntik több darabból, a belső csatornákat (perem, szifon) is beleértve. Szárítás és mázazás után kb. 1200 °C-on égetik ki; a kész darabot öblítési próbán tesztelik.',
        fact: 'Egy csésze összetett belső csatornái miatt a kerámiaöntés egyik legnehezebb feladata – a forma akár tucatnyi darabból áll.'
      },
      {
        id: 'buzelzaro', z: 1, name: 'Bűzelzáró (szifon, vízzár)', svg: buz, explode: [0, 0], badge: [780, 404], en: 'trap (water seal)',
        lesson: 'vizszereles/szennyviz',
        what: 'A csésze alján lévő **kanyarulat**, amelyben mindig víz áll. Ez a **vízzár** lezárja az utat a csatorna felé, így a csatorna szaga és gázai nem jönnek fel a lakásba. Öblítéskor a lezúduló víz átbukik a kanyarulat felső pontján (**bukógát**), magával viszi a tartalmat, a végén pedig az **utántöltő cső** vize újra feltölti a vízzárat. A víz szintje a csészében azért nem lehet magasabb, mert ami a bukógát fölé emelkedik, az lefolyik.',
        madeOf: 'A csésze kerámiatestébe öntött csatorna; a lefolyó felé műanyag csatlakozó idom gumitömítéssel.',
        how: 'A csészével együtt öntik ki. A csatorna keresztmetszetét és a kanyarulatok alakját úgy tervezik, hogy az öblítővíz szifonhatást indítson, és a vízzár magassága elég legyen (szabvány szerint általában legalább 5 cm).',
        uni: 'A vízzár egy U-csőként működik: a két szár vízszintkülönbsége legfeljebb akkora **nyomáskülönbséget** tud megtartani, mint a vízzár magassága: `Δp = ρ·g·h`. 5 cm-es vízzárnál ez kb. **490 Pa**. Ha a lefolyóvezetékben ennél nagyobb szívás vagy túlnyomás keletkezik (pl. egy másik készülék nagy vízmennyisége miatt), a vízzár „kiszívódhat” – ezért kell a lefolyórendszert **szellőztetni**. A szifonos csészékben a lezúduló víz rövid időre teljesen kitölti a csatornát, és a kialakuló szívóhatás (szifonhatás) üríti ki a csészét.',
        fact: 'Az S alakú bűzelzárót Alexander Cumming skót órásmester szabadalmaztatta 1775-ben – ez tette igazán használhatóvá a vízöblítéses WC-t, mert megszüntette a csatornaszagot.'
      }
    ],
    uni: {
      text: 'A tartály egy **kétállapotú hidraulikus rendszer**. Töltéskor a töltőszelep térfogatárama `Q_be` (néhány l/perc), a szintváltozás `dh/dt = Q_be / A_tartály`. Egy 38 × 15 cm-es belső alapterületű tartályban (A ≈ 570 cm²) 6 liter kb. 10,5 cm szintváltozást jelent; 6 l/perc töltéssel ez kb. 1 perc. A zárást az úszóra ható **felhajtóerő** végzi (`F = ρ·g·V`), egy erősítő (emelő vagy szervomembrán) közbeiktatásával.\n\nÜrítéskor a kifolyás **Torricelli** szerint `v = C_d·√(2·g·h)`, ahol a C_d kifolyási tényező kb. 0,6–0,8. Mivel a h szint csökken, a térfogatáram is csökken; a tartály kiürülési ideje a magasság négyzetgyökével arányos (`t ∝ √h`). Az öblítés hatékonysága nem csak a víz mennyiségén, hanem a **csúcs-térfogatáramon** múlik: ezért kell nagy nyílású szelep, és ezért kerül a tartály a csésze fölé.\n\nVízgazdálkodási szempontból a WC egy háztartás ivóvízfogyasztásának jelentős része; a 9 literes egymennyiségű öblítésről a 6/3 literes kétmennyiségűre váltás személyenként naponta több tíz liter megtakarítást is jelenthet. Ezt érdemes egy egyszerű számolással ellenőrizni: napi 5 öblítés, ebből 4 kicsi: 9·5 = 45 l helyett 6 + 4·3 = 18 l.',
      terms: ['mechanika/ero']
    },
    steps: [
      { icon: '🏺', title: '1. Kerámiaöntés', text: 'Folyékony agyagmasszát gipszformába öntenek: így készül a **tartály** és a **csésze** a belső csatornákkal együtt. Kiszáradás után a formát szétszedik.', parts: ['tartaly', 'csesze', 'buzelzaro'] },
      { icon: '🔥', title: '2. Mázazás és égetés', text: 'A szárított darabokat mázzal bevonják, és kb. 1200 °C-on kiégetik. A kerámia ekkor zsugorodik, a máz üvegszerű, sima réteggé olvad.', parts: ['tartaly', 'csesze', 'nyomogomb'] },
      { icon: '🔧', title: '3. Szelepek gyártása', text: 'Fröccsöntéssel készülnek a **töltőszelep**, az **úszó**, az **öblítőszelep**, a **túlfolyócső** és a **kis öblítés** műanyag elemei; gumiból a tömítések.', parts: ['toltoszelep', 'uszo', 'oblitoszelep', 'tulfolyo', 'kisoblites'] },
      { icon: '🧩', title: '4. Beszerelés a tartályba', text: 'Az **öblítőszelepet** és a **töltőszelepet** a tartály aljába csavarozzák, alájuk kerül a **tömítés**; a fedélbe a **nyomógomb**.', parts: ['oblitoszelep', 'toltoszelep', 'tomites', 'nyomogomb'] },
      { icon: '🚰', title: '5. Felszerelés a lakásban', text: 'A tartályt csavarokkal a csészére rögzítik, a **sarokszelepet** a flexibilis csővel a töltőszelephez kötik. Az **úszó** magasságával beállítják a vízszintet, a **kis öblítéssel** a takarék mennyiséget.', parts: ['tomites', 'bekotes', 'uszo', 'kisoblites'] },
      { icon: '✅', title: '6. Próba', text: 'Feltöltik, többször öblítenek: ellenőrzik, hogy a töltőszelep a megfelelő szinten **elzár-e**, a víz nem folyik-e a **túlfolyón**, és sehol nem szivárog.', parts: ['toltoszelep', 'tulfolyo', 'tomites'] }
    ],
    history: [
      { year: 'Ókor', text: 'Már az ókori városokban (pl. az Indus-völgyi civilizációban és a római fürdőkben) voltak folyóvízzel öblített árnyékszékek – folyamatos vízáramlással, tartály nélkül.' },
      { year: '1596', text: 'Az angol **John Harington** leírja vízöblítéses árnyékszékét, amelyhez egy magasan lévő víztartály és egy szelep tartozik. Bűzelzáró még nincs benne.' },
      { year: '1775', text: 'A skót **Alexander Cumming** szabadalmaztatja az **S alakú bűzelzárót** (vízzárat): ez akadályozza meg a csatornaszag visszajutását.' },
      { year: '1778', text: '**Joseph Bramah** javított szelepes WC-t szabadalmaztat, amelyből évtizedekig sokat gyártanak.' },
      { year: '19. század', text: 'Kiépülnek a városi **csatornahálózatok**, és a vízöblítéses WC elterjed. Az **úszós töltőszelep** és a magasan a falra szerelt, lánccal húzható tartály általánossá válik; a 19. század végén **Thomas Crapper** londoni szerelő cége sok újítást népszerűsít.' },
      { year: '20. század', text: 'Megjelenik a csészére ülő, alacsony **monoblokk tartály**, majd a falba épített rejtett tartály. Az öblítési mennyiség fokozatosan csökken: a korábbi 9–12 literről 6 literre.' },
      { year: '1980 körül', text: 'Az ausztrál Caroma cég mérnöke, **Bruce Thompson** kifejleszti a kétgombos, **kétmennyiségű** öblítést; később 6/3 literes változatban terjed el világszerte.' },
      { year: '21. század', text: 'Takaréköblítésű (pl. 4,5/3 vagy 4/2 literes) és perem nélküli csészék, érintés nélküli öblítés; egyes helyeken a WC-t esővízzel vagy szürkevízzel öblítik.' }
    ],
    quiz: [
      { q: 'Mi zárja el a töltőszelepet, amikor a tartály megtelt?', options: ['A víz által megemelt úszó', 'Egy időzítő, amely egy perc után kikapcsol', 'A túlfolyócső, amely felfelé tolja a szelepet', 'A nyomógomb rugója, amikor visszaugrik'], answer: 0, explain: 'A víz felhajtóereje megemeli az úszót, és a beállított szinten az úszó elzárja a töltőszelepet.' },
      { q: 'Mi a túlfolyócső feladata a tartályban?', options: ['Elvezeti a csészébe a túl magasra emelkedő vizet', 'Ezen keresztül jut a víz a vízvezetékből a tartályba', 'Levegőt enged a tartályba, hogy gyorsabban teljen', 'A kis öblítéskor ezen át folyik le a 3 liter víz'], answer: 0, explain: 'A túlfolyócső nyitott teteje a nyugalmi vízszint felett van: ha a víz túl magasra emelkedne, a csészébe folyik, így a tartály nem önt ki.' },
      { q: 'Miért van mindig víz a csésze alján lévő kanyarulatban (bűzelzáróban)?', options: ['A vízzár elzárja a csatornaszag útját', 'Hogy a csésze ne repedjen meg a hidegben', 'Mert a töltőszelep sosem zár el teljesen', 'Hogy az öblítővíz lassabban folyjon le'], answer: 0, explain: 'A kanyarulatban álló víz légmentesen lezárja a lefolyót, így a csatornagázok és a szag nem jutnak a lakásba.' },
      { q: 'Mi történik, ha a kétmennyiségű öblítés kis gombját nyomják meg?', options: ['A harang hamarabb zár, csak a víz egy része folyik le', 'A töltőszelep zár el, és a tartály csak félig telik fel', 'A víz a túlfolyócsövön át folyik le, lassabban', 'Ugyanannyi víz folyik le, csak kisebb sebességgel'], answer: 0, explain: 'Kis öblítésnél egy úszó vagy retesz a harangot korábban visszaengedi, így csak kb. 3 liter víz folyik le a teljes kb. 6 helyett.' },
      { q: 'A csésze vékonyan, folyamatosan csordogál, de a víz NEM folyik át a túlfolyócsövön. Mi a legvalószínűbb ok?', options: ['Ereszt az öblítőszelep tömítése', 'Túl magasra van állítva az úszó', 'Elzárták a sarokszelepet', 'Túl kicsi a vízvezeték nyomása'], answer: 0, explain: 'Ha a túlfolyón nem folyik át víz, a töltőszelep rendben elzár; a szivárgás tehát a tartály alján, a harang tömítésénél van.' },
      { q: 'Ki szabadalmaztatta 1775-ben az S alakú bűzelzárót?', options: ['Alexander Cumming', 'John Harington', 'Thomas Crapper', 'Leonardo da Vinci'], answer: 0, explain: 'Cumming 1775-ös szabadalma tette szagmentessé a vízöblítéses WC-t. Harington 1596-ban írta le az öblítős árnyékszéket, Crapper cége a 19. század végén népszerűsített újításokat.' }
    ]
  });
})();
