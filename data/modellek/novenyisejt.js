/* Modell: a növényi sejt – sematikus metszeti rajz (egy levél alapszöveti sejtje a szomszédos sejtek darabjaival).
 * Nem méretarányos: a riboszómák és a plazmodezmák a valóságban sokkal kisebbek.
 * Párja az állati sejt (data/modellek/sejt.js); a különbségeket a szövegek kiemelik. */
(function () {
  var NS = ' pointer-events="none"';
  function f(v) { return (+v).toFixed(1); }
  function rnd(i) { var x = Math.sin(i * 12.9898 + 7.3) * 43758.5453; return x - Math.floor(x); }
  /* lekerekített téglalap útvonala */
  function rr(x0, y0, x1, y1, r) {
    return 'M' + (x0 + r) + ' ' + y0 + ' H' + (x1 - r) + ' Q' + x1 + ' ' + y0 + ' ' + x1 + ' ' + (y0 + r) + ' V' + (y1 - r) + ' Q' + x1 + ' ' + y1 + ' ' + (x1 - r) + ' ' + y1 +
      ' H' + (x0 + r) + ' Q' + x0 + ' ' + y1 + ' ' + x0 + ' ' + (y1 - r) + ' V' + (y0 + r) + ' Q' + x0 + ' ' + y0 + ' ' + (x0 + r) + ' ' + y0 + ' Z';
  }
  /* sima zárt görbe pontokon át (felezőpontos másodfokú Bézier-lánc) */
  function closed(pts) {
    var n = pts.length, d = '', i;
    function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
    var m0 = mid(pts[n - 1], pts[0]);
    d = 'M' + f(m0[0]) + ' ' + f(m0[1]);
    for (i = 0; i < n; i++) { var m = mid(pts[i], pts[(i + 1) % n]); d += ' Q' + f(pts[i][0]) + ' ' + f(pts[i][1]) + ' ' + f(m[0]) + ' ' + f(m[1]); }
    return d + ' Z';
  }
  function open(pts) {
    var d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += ' Q' + f(pts[i][0]) + ' ' + f(pts[i][1]) + ' ' + f(mx) + ' ' + f(my);
    }
    var l = pts[pts.length - 1];
    return d + ' L' + f(l[0]) + ' ' + f(l[1]);
  }
  function tube(d, outer, inner, w) {
    return '<path d="' + d + '" fill="none" stroke="transparent" stroke-width="' + (w + 9) + '" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + outer + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + inner + '" stroke-width="' + (w * 0.42).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  /* A sejt geometriája: a fal külső széle (W0), a sejthártya (M), a vakuólum. */
  var W0 = [62, 70, 698, 458], WT = 16;                    // fal: x0, y0, x1, y1, vastagság
  var M = [W0[0] + WT, W0[1] + WT, W0[2] - WT, W0[3] - WT];   // a sejthártya (78, 86, 682, 442)
  var NUC = { x: 160, y: 205, rx: 60, ry: 54 };

  var defs = '<defs>' +
    '<linearGradient id="nv-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9e9a6"/><stop offset=".5" stop-color="#bcd57a"/><stop offset="1" stop-color="#9dbb57"/></linearGradient>' +
    '<radialGradient id="nv-cyto" cx="40%" cy="40%" r="75%"><stop offset="0" stop-color="#eef7d6"/><stop offset="1" stop-color="#d4eab0"/></radialGradient>' +
    '<radialGradient id="nv-vac" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#f3fbff"/><stop offset=".65" stop-color="#cfe9f7"/><stop offset="1" stop-color="#a5d2ec"/></radialGradient>' +
    '<radialGradient id="nv-nuc" cx="38%" cy="34%" r="72%"><stop offset="0" stop-color="#e6dafb"/><stop offset=".6" stop-color="#c3aaee"/><stop offset="1" stop-color="#9a7bd8"/></radialGradient>' +
    '<radialGradient id="nv-nucl" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#a77be6"/><stop offset=".6" stop-color="#6a3fb5"/><stop offset="1" stop-color="#47237f"/></radialGradient>' +
    '<radialGradient id="nv-chl" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#9ee07a"/><stop offset=".55" stop-color="#4fa83a"/><stop offset="1" stop-color="#2c7424"/></radialGradient>' +
    '<radialGradient id="nv-mito" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#ffd0ad"/><stop offset="1" stop-color="#ee8a57"/></radialGradient>' +
    '<radialGradient id="nv-nb" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#e6f1cf"/><stop offset="1" stop-color="#cfe3a7"/></radialGradient>' +
    '</defs>';

  /* Háttér: a szomszédos sejtek darabjai és a falak közötti középlemez */
  var backdrop = defs +
    '<rect x="0" y="0" width="760" height="530" fill="none"/>' +
    '<g' + NS + ' opacity=".85">' +
    '<path d="' + rr(-30, -60, 760, W0[1] - 2, 18) + '" fill="url(#nv-nb)" stroke="#8fae4a" stroke-width="10"/>' +   // felső szomszéd
    '<path d="' + rr(-30, W0[3] + 2, 760, 600, 18) + '" fill="url(#nv-nb)" stroke="#8fae4a" stroke-width="10"/>' +   // alsó szomszéd
    '<path d="' + rr(-60, W0[1] + 4, W0[0] - 2, W0[3] - 4, 18) + '" fill="url(#nv-nb)" stroke="#8fae4a" stroke-width="10"/>' +
    '<path d="' + rr(W0[2] + 2, W0[1] + 4, 820, W0[3] - 4, 18) + '" fill="url(#nv-nb)" stroke="#8fae4a" stroke-width="10"/>' +
    [[30, 40], [210, 28], [420, 44], [640, 30], [120, 494], [380, 500], [600, 492], [30, 250], [732, 210], [736, 360]].map(function (c, i) {
      return '<ellipse cx="' + c[0] + '" cy="' + c[1] + '" rx="17" ry="8" transform="rotate(' + (i * 37 % 180) + ' ' + c[0] + ' ' + c[1] + ')" fill="#6dbb4f" opacity=".55"/>';
    }).join('') +
    '</g>' +
    '<rect x="8" y="6" width="280" height="44" rx="8" fill="rgba(255,255,255,.72)"' + NS + '/>' +
    '<text class="lbl" x="16" y="25" font-size="16" fill="#1f2d12" style="fill:#1f2d12">Növényi sejt – metszet</text>' +
    '<text x="16" y="42" font-size="11" fill="#4d5b3d" font-family="sans-serif"' + NS + '>sematikus rajz, nem méretarányos (kb. 10–100 µm)</text>';

  /* 1. Sejtfal: cellulózrostok, középlemez a szomszédok felé */
  var wallPath = rr(W0[0], W0[1], W0[2], W0[3], 26) + ' ' + rr(M[0], M[1], M[2], M[3], 18);
  var wall = '<path d="' + wallPath + '" fill="url(#nv-wall)" fill-rule="evenodd" stroke="#6f8f2f" stroke-width="1.4"/>';
  // cellulóz-mikrofibrillumok: rövid ferde vonalkák a fal mentén
  var fib = '';
  for (var k = 0; k < 150; k++) {
    var t = k / 150, x, y, horiz;
    var per = 2 * ((W0[2] - W0[0]) + (W0[3] - W0[1])), s = t * per, L1 = W0[2] - W0[0], L2 = W0[3] - W0[1];
    if (s < L1) { x = W0[0] + s; y = W0[1] + WT / 2; horiz = 1; }
    else if (s < L1 + L2) { x = W0[2] - WT / 2; y = W0[1] + (s - L1); horiz = 0; }
    else if (s < 2 * L1 + L2) { x = W0[2] - (s - L1 - L2); y = W0[3] - WT / 2; horiz = 1; }
    else { x = W0[0] + WT / 2; y = W0[3] - (s - 2 * L1 - L2); horiz = 0; }
    if ((x < W0[0] + 24 || x > W0[2] - 24) && (y < W0[1] + 24 || y > W0[3] - 24)) continue;
    var o = (rnd(k) - 0.5) * 8;
    fib += horiz ? '<path d="M' + f(x - 5) + ' ' + f(y + o - 3) + ' L' + f(x + 5) + ' ' + f(y + o + 3) + '"/>' : '<path d="M' + f(x + o - 3) + ' ' + f(y - 5) + ' L' + f(x + o + 3) + ' ' + f(y + 5) + '"/>';
  }
  wall += '<g stroke="#5f7d26" stroke-width="1" opacity=".55"' + NS + '>' + fib + '</g>';
  wall += '<path d="' + rr(W0[0] + 1.5, W0[1] + 1.5, W0[2] - 1.5, W0[3] - 1.5, 25) + '" fill="none" stroke="#4e6a1c" stroke-width="2.2"' + NS + '/>';   // középlemez (pektin)
  wall += '<text x="600" y="' + (W0[3] - 4.5) + '" font-size="9" font-family="sans-serif" fill="#3f5716"' + NS + '>cellulóz sejtfal</text>';

  /* 2. Plazmodezmák: csatornák a falon át, közepükön az ER-csövecskével */
  var PDZ = [[W0[0], 150, 'v'], [W0[0], 300, 'v'], [W0[0], 370, 'v'], [W0[2] - WT, 190, 'v'], [W0[2] - WT, 330, 'v'], [250, W0[1], 'h'], [470, W0[1], 'h'], [330, W0[3] - WT, 'h'], [560, W0[3] - WT, 'h']];
  var pdz = '';
  PDZ.forEach(function (p) {
    var w = WT, hx = p[2] === 'v';
    var X = p[0], Y = p[1];
    if (hx) {
      pdz += '<rect x="' + (X - 6) + '" y="' + (Y - 9) + '" width="' + (w + 12) + '" height="18" fill="transparent"/>' +
        '<rect x="' + (X - 2) + '" y="' + (Y - 3.2) + '" width="' + (w + 4) + '" height="6.4" rx="3" fill="#eef7d6" stroke="#d6578e" stroke-width="1.3"/>' +
        '<path d="M' + (X - 3) + ' ' + Y + ' H' + (X + w + 3) + '" stroke="#3f7fbf" stroke-width="1.6"/>';
    } else {
      pdz += '<rect x="' + (X - 9) + '" y="' + (Y - 6) + '" width="18" height="' + (w + 12) + '" fill="transparent"/>' +
        '<rect x="' + (X - 3.2) + '" y="' + (Y - 2) + '" width="6.4" height="' + (w + 4) + '" rx="3" fill="#eef7d6" stroke="#d6578e" stroke-width="1.3"/>' +
        '<path d="M' + X + ' ' + (Y - 3) + ' V' + (Y + w + 3) + '" stroke="#3f7fbf" stroke-width="1.6"/>';
    }
  });

  /* 3. Sejthártya: kettős vonal (foszfolipid kettős réteg) a fal belső oldalán */
  var mem = '<path d="' + rr(M[0] + 2, M[1] + 2, M[2] - 2, M[3] - 2, 17) + '" fill="none" stroke="transparent" stroke-width="12"/>' +
    '<path d="' + rr(M[0] + 2, M[1] + 2, M[2] - 2, M[3] - 2, 17) + '" fill="none" stroke="#f0d48e" stroke-width="4.5"/>' +
    '<path d="' + rr(M[0] + 0.3, M[1] + 0.3, M[2] - 0.3, M[3] - 0.3, 18) + '" fill="none" stroke="#d6578e" stroke-width="1.6" stroke-dasharray="2.2 1.4"/>' +
    '<path d="' + rr(M[0] + 3.8, M[1] + 3.8, M[2] - 3.8, M[3] - 3.8, 15.5) + '" fill="none" stroke="#d6578e" stroke-width="1.6" stroke-dasharray="2.2 1.4"/>';
  [[300, M[1] + 2], [520, M[1] + 2], [M[2] - 2, 260], [420, M[3] - 2], [M[0] + 2, 330]].forEach(function (q, i) {   // membránfehérjék
    var rot = (q[1] === M[1] + 2 || q[1] === M[3] - 2) ? 0 : 90;
    mem += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="7" ry="4.2" transform="rotate(' + rot + ' ' + q[0] + ' ' + q[1] + ')" fill="#7d62c7" stroke="#4b3390" stroke-width=".8"/>';
  });

  /* 4. Sejtplazma: a hártya és a vakuólum közötti vékony réteg (és a vakuólumot átszelő plazmaszálak) */
  var cyto = '<path d="' + rr(M[0] + 4, M[1] + 4, M[2] - 4, M[3] - 4, 15) + '" fill="url(#nv-cyto)"/>';
  for (k = 0; k < 70; k++) {   // apró szemcsék a citoszolban
    var cx = M[0] + 10 + rnd(k + 300) * (M[2] - M[0] - 20), cy = M[1] + 10 + rnd(k + 500) * (M[3] - M[1] - 20);
    cyto += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(0.8 + rnd(k) * 0.9) + '" fill="#9ab86a" opacity=".5"' + NS + '/>';
  }
  cyto += '<text x="128" y="430" font-size="10" font-style="italic" font-family="sans-serif" fill="#5d7340"' + NS + '>citoszol</text>';
  // plazmaszálak a vakuólumon át (rajzolva a vakuólum fölé is: külön réteg a vakuólum részeként)

  /* 5. Központi vakuólum a tonoplaszttal */
  var VAC = [[262, 112], [420, 106], [600, 110], [650, 150], [654, 280], [648, 400], [600, 418], [430, 420], [270, 416], [236, 392], [246, 300], [232, 252], [250, 150]];
  var vacD = closed(VAC);
  var vac = '<path d="' + vacD + '" fill="url(#nv-vac)" stroke="#4f8fb8" stroke-width="2.6"/>' +
    '<path d="' + vacD + '" fill="none" stroke="#e8f6ff" stroke-width="1" transform="translate(1.5 1.5)" opacity=".9"' + NS + '/>';
  vac += '<path d="M300 140 Q380 128 470 140" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".55"' + NS + '/>';   // csillanás
  // kristályok és oldott festékanyag-foltok
  [[540, 360, 0], [400, 380, 1], [330, 200, 2]].forEach(function (c) {
    vac += '<path d="M' + c[0] + ' ' + (c[1] - 7) + ' l6 7 l-6 7 l-6 -7 z" fill="#ffffff" stroke="#7fb3d4" stroke-width=".8" opacity=".9"' + NS + '/>';
  });
  for (k = 0; k < 18; k++) {
    vac += '<circle cx="' + f(300 + rnd(k + 40) * 320) + '" cy="' + f(150 + rnd(k + 90) * 230) + '" r="' + f(1.2 + rnd(k + 7) * 1.6) + '" fill="#8fc4e3" opacity=".6"' + NS + '/>';
  }
  // plazmaszál (transzvakuoláris szál) a vakuólumon át
  vac += '<path d="M600 112 Q520 240 560 416" fill="none" stroke="#d4eab0" stroke-width="5" opacity=".9"' + NS + '/>' +
    '<path d="M600 112 Q520 240 560 416" fill="none" stroke="#4f8fb8" stroke-width="5.8" opacity=".25"' + NS + '/>';
  vac += '<text x="440" y="272" text-anchor="middle" font-size="12" font-family="sans-serif" fill="#2f6f99" font-style="italic"' + NS + '>sejtnedv</text>';

  /* 6. Sejtmag: kettős hártya pórusokkal, kromatin, sejtmagvacska */
  var nuc = '<ellipse cx="' + NUC.x + '" cy="' + NUC.y + '" rx="' + NUC.rx + '" ry="' + NUC.ry + '" fill="url(#nv-nuc)" stroke="#5c3c9e" stroke-width="2.4"/>' +
    '<ellipse cx="' + NUC.x + '" cy="' + NUC.y + '" rx="' + (NUC.rx - 5) + '" ry="' + (NUC.ry - 5) + '" fill="none" stroke="#7a59c0" stroke-width="1.4"/>';
  for (k = 0; k < 14; k++) {
    t = k / 14 * 2 * Math.PI + 0.2;
    var px = NUC.x + (NUC.rx - 2.5) * Math.cos(t), py = NUC.y + (NUC.ry - 2.5) * Math.sin(t);
    var rp = Math.atan2(NUC.rx * Math.sin(t), NUC.ry * Math.cos(t)) * 180 / Math.PI;
    nuc += '<g transform="translate(' + f(px) + ' ' + f(py) + ') rotate(' + f(rp) + ')"><rect x="-4" y="-3" width="8" height="6" rx="1.4" fill="#e4d8fa"/><path d="M-4 -3 h8 M-4 3 h8" stroke="#4a2c86" stroke-width="1.3"/></g>';
  }
  for (var c = 0; c < 8; c++) {
    var a0 = rnd(c + 11) * 6.283, rr0 = 0.2 + rnd(c + 41) * 0.5;
    var xx = NUC.x + Math.cos(a0) * (NUC.rx - 14) * rr0, yy = NUC.y + Math.sin(a0) * (NUC.ry - 14) * rr0, dir = rnd(c + 71) * 6.283, pts = [[xx, yy]];
    for (var st = 0; st < 12; st++) {
      dir += (rnd(c * 17 + st) - 0.5) * 1.8;
      var nx = xx + Math.cos(dir) * 7, ny = yy + Math.sin(dir) * 7;
      if (Math.pow((nx - NUC.x) / (NUC.rx - 13), 2) + Math.pow((ny - NUC.y) / (NUC.ry - 13), 2) > 1 || Math.pow(nx - NUC.x - 14, 2) + Math.pow(ny - NUC.y + 10, 2) < 400) { dir += 2.3; continue; }
      xx = nx; yy = ny; pts.push([xx, yy]);
    }
    if (pts.length > 2) nuc += '<path d="' + open(pts) + '" fill="none" stroke="#5a2f9e" stroke-width="2" stroke-linecap="round" opacity=".8"' + NS + '/>';
  }
  nuc += '<circle cx="' + (NUC.x + 14) + '" cy="' + (NUC.y - 10) + '" r="15" fill="url(#nv-nucl)" stroke="#3a1c6c" stroke-width="1.1"/>' +
    '<circle cx="' + (NUC.x + 9) + '" cy="' + (NUC.y - 15) + '" r="4" fill="rgba(255,255,255,.35)"' + NS + '/>';

  /* 7. Durva endoplazmatikus retikulum a sejtmag körül (8. riboszómák rajta) */
  var er = '', ribo = '';
  var erPaths = [];
  for (k = 0; k < 3; k++) {
    var d0 = 76 + k * 11, pp = [];
    for (var j = 0; j <= 10; j++) {
      var tt = 0.35 + j * 0.16;
      pp.push([NUC.x + d0 * Math.cos(tt) + Math.sin(j * 1.7 + k) * 3, NUC.y + (d0 - 6) * Math.sin(tt) + Math.cos(j * 1.3) * 3]);
    }
    erPaths.push(pp);
    er += tube(open(pp), '#3f7fbf', '#bcdcf6', 6.5);
  }
  // sima ER: kanyargó csövecskék lejjebb
  var serP = [[96, 330], [118, 318], [140, 336], [162, 322], [186, 340], [204, 326]];
  er += tube(open(serP), '#2f8a8a', '#b6e6e0', 5);
  erPaths.forEach(function (pp, i) {
    for (var j2 = 1; j2 < pp.length - 1; j2++) {
      var a = pp[j2], b = pp[j2 + 1];
      for (var q = 0; q < 2; q++) {
        var u = q / 2, rx0 = a[0] + (b[0] - a[0]) * u, ry0 = a[1] + (b[1] - a[1]) * u, ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, side = (q + j2) % 2 ? 4.8 : -4.8;
        ribo += '<circle cx="' + f(rx0 + Math.cos(ang) * side) + '" cy="' + f(ry0 + Math.sin(ang) * side) + '" r="1.9" fill="#34408f"/>';
      }
    }
  });
  // szabad riboszómák (a bökhetőség miatt átlátszó nagyobb körrel)
  [[110, 120], [214, 112], [118, 270], [216, 250], [200, 420], [300, 432], [470, 98], [664, 220], [664, 360], [520, 432], [100, 400]].forEach(function (q, i) {
    ribo += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="7" fill="transparent"/>' +
      '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="2.3" fill="#34408f"/><circle cx="' + (q[0] + 3.2) + '" cy="' + (q[1] - 1.6) + '" r="1.6" fill="#5361b8"/>' +
      (i % 3 === 0 ? '<circle cx="' + (q[0] - 6) + '" cy="' + (q[1] + 3) + '" r="2" fill="#34408f"/>' : '');
  });

  /* 9. Golgi-készülék: egymásra rakott, ívelt ciszternák lefűződő hólyagokkal */
  var GX = 160, GY = 384;
  var golgi = '<ellipse cx="' + GX + '" cy="' + GY + '" rx="46" ry="30" fill="transparent"/>';
  for (k = 0; k < 5; k++) {
    var wdt = 66 - Math.abs(k - 2) * 8, yk = GY - 16 + k * 8;
    golgi += '<path d="M' + (GX - wdt / 2) + ' ' + (yk + 5) + ' Q' + GX + ' ' + (yk - 7) + ' ' + (GX + wdt / 2) + ' ' + (yk + 5) + '" fill="none" stroke="#c77a1e" stroke-width="5.4" stroke-linecap="round"/>' +
      '<path d="M' + (GX - wdt / 2) + ' ' + (yk + 5) + ' Q' + GX + ' ' + (yk - 7) + ' ' + (GX + wdt / 2) + ' ' + (yk + 5) + '" fill="none" stroke="#f7c77a" stroke-width="2.2" stroke-linecap="round"/>';
  }
  [[GX - 40, GY + 12], [GX + 40, GY + 10], [GX + 46, GY - 2], [GX - 30, GY + 24], [GX + 28, GY + 26]].forEach(function (v) {
    golgi += '<circle cx="' + v[0] + '" cy="' + v[1] + '" r="3.6" fill="#f7c77a" stroke="#c77a1e" stroke-width="1.2"/>';
  });

  /* 10. Mitokondriumok */
  function mito(x, y, rot, s) {
    s = s || 1;
    var w = 17 * s, h = 8 * s, z = '';
    for (var i = 0; i < 6; i++) { var xi = -w + 4 + i * (2 * w - 8) / 5; z += (i ? ' L' : 'M') + f(xi) + ' ' + (i % 2 ? f(h - 2.5) : f(-h + 2.5)); }
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' +
      '<ellipse rx="' + w + '" ry="' + h + '" fill="url(#nv-mito)" stroke="#b4532a" stroke-width="1.6"/>' +
      '<ellipse rx="' + (w - 2.4) + '" ry="' + (h - 2.2) + '" fill="#ffe3cf" opacity=".55"/>' +
      '<path d="' + z + '" fill="none" stroke="#b4532a" stroke-width="1.4" stroke-linejoin="round"/></g>';
  }
  var mitos = mito(118, 112, -10) + mito(220, 300, 60) + mito(372, 433, 4, 0.9) + mito(665, 300, 92, 0.9) + mito(110, 360, 20, 0.9) + mito(560, 97, -4, 0.9);

  /* 11. Kloroplasztiszok (zöld színtestek) a sejt peremén, gránumokkal és keményítőszemmel */
  function chl(x, y, rot) {
    var g = '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' +
      '<ellipse rx="26" ry="12" fill="url(#nv-chl)" stroke="#1f5a1a" stroke-width="1.6"/>' +
      '<ellipse rx="23.5" ry="9.6" fill="none" stroke="#bfe8a6" stroke-width=".8" opacity=".8"/>' +
      '<path d="M-20 0 H20 M-16 -4 Q0 -2 16 -4 M-16 4 Q0 2 16 4" stroke="#2c7424" stroke-width=".9" fill="none" opacity=".8"/>';
    [-14, -4, 7, 16].forEach(function (gx, i) {
      var hh = i % 2 ? 9 : 11;
      for (var l = 0; l < 4; l++) g += '<rect x="' + (gx - 3.2) + '" y="' + (-hh / 2 + l * hh / 4) + '" width="6.4" height="' + (hh / 4 - 0.6).toFixed(2) + '" rx=".8" fill="#1d5c1a"/>';
    });
    g += '<ellipse cx="3" cy="5.5" rx="4" ry="2.4" fill="#f6f2dc" opacity=".95"/></g>';
    return g;
  }
  var CHL = [[300, 101, -3], [380, 99, 2], [470, 112, -4], [636, 120, 35], [665, 175, 88], [666, 410, -70], [610, 430, 6], [455, 432, -2], [282, 432, 5], [214, 420, -30], [100, 270, 82], [96, 160, 90], [226, 205, 84]];
  var chls = '';
  CHL.forEach(function (c) { chls += chl(c[0], c[1], c[2]); });

  STUDIE.addModel({
    id: 'novenyisejt',
    title: 'A növényi sejt',
    icon: '🌱',
    color: '#4f9a2f',
    category: 'Biológia',
    keywords: 'növényi sejt sejtfal cellulóz pektin középlemez sejthártya plazmalemma sejtmag kloroplasztisz zöld színtest klorofill gránum tilakoid sztróma keményítő mitokondrium vakuólum sejtnedvűr tonoplaszt turgor ozmózis plazmolízis endoplazmatikus retikulum Golgi diktioszóma riboszóma plazmodezma szimplaszt citoplazma fotoszintézis sejtlégzés állati sejt különbség',
    summary: 'A növényi sejt ugyanazokból az alapalkatrészekből épül, mint az állati, de három dolog megkülönbözteti: merev cellulóz sejtfal, zöld színtestek, amelyek a napfényből cukrot készítenek, és egy hatalmas, vízzel teli vakuólum, amely feszesen tartja.',
    scale: 'kb. 10–100 µm (egy levélsejt kb. 0,02–0,1 mm)',
    viewBox: '0 0 760 530',
    backdrop: backdrop,
    intro: 'A növényi sejt is egy **apró gyár**, akárcsak az állati sejt: van **sejtmagja** (irányítás), **mitokondriumai** (energia), **riboszómái** és **endoplazmatikus retikuluma** (gyártás) és **Golgi-készüléke** (csomagolás). Három dologban viszont más:\n\n- **Sejtfal** veszi körül: egy merev, cellulózból szőtt „doboz” a sejthártyán kívül. Állati sejtnek ilyen nincs.\n- **Zöld színtestjei** (kloroplasztiszai) vannak, amelyek napfény, víz és szén-dioxid felhasználásával **cukrot** készítenek. Ez a **fotoszintézis**.\n- A belsejét egy **hatalmas vakuólum** tölti ki, amely vizet szív magába, és belülről a falnak feszíti a sejtet. Ettől feszes a saláta levele, és ezért konyul le a szomjas virág.\n\nA szomszédos sejteket a falon átfúródó apró csatornák, a **plazmodezmák** kötik össze. Hasonlítsd össze a rajzot az **állati sejttel** is!',
    parts: [
      {
        id: 'sejtfal', z: 2, name: 'Sejtfal', svg: wall, explode: [0, 0], badge: [W0[0] + 8, 110], latin: 'paries cellularis (lamella media)', en: 'cell wall (primary wall, middle lamella)',
        lesson: 'biologia/sejt', terms: ['szerves-kemia/szenhidrat', 'szerves-kemia/polimer'],
        what: 'A sejthártyán **kívül** lévő merev, mégis kissé rugalmas burok. **Megtartja a sejt alakját**, védi, és nem engedi, hogy a sejt vízfelvételkor szétpukkadjon. A növény szilárdságát (a fa keménységét, a szár tartását) is a sejtfalak adják. **Az állati sejtnek nincs sejtfala**: ezért puha a hús, és ezért tud egy állati sejt alakot változtatni.',
        madeOf: 'Főleg **cellulózból**: hosszú, el nem ágazó szőlőcukorláncokból, amelyek erős rostokká (mikrofibrillumokká) állnak össze. A rostokat **hemicellulóz** és **pektin** ragasztja egymáshoz. A szomszédos sejtek falát a pektinben gazdag **középlemez** (a rajzon a sötét szegély) ragasztja össze. A fás részekben a falba **lignin** is rakódik, ettől lesz kemény.',
        how: 'Sejtosztódáskor a két utódsejt között először egy **sejtlemez** épül (a Golgi hólyagjai szállítják az anyagát), ebből lesz a középlemez. Erre rakja le a sejt a cellulózt: a sejthártyában ülő **cellulózszintáz** enzimkomplexek a hártyán kívülre „fonják” a cukorláncokat. A fiatal fal nyújtható, így a sejt még nőhet; később egyes sejtek belül egy vastagabb **másodlagos falat** is építenek.',
        uni: 'A **primer fal** kb. 0,1–1 µm vastag: cellulóz-mikrofibrillumok (β-1,4-glükán láncok, egy fibrillumban kb. 18–36 lánc) hemicellulóz-xiloglükán hálóval és pektinmátrixszal. A növekedést a **savas növekedés** hipotézise írja le: az auxin a plazmamembrán H⁺-ATPázát serkenti, a fal pH-ja csökken, az **expanzinok** fellazítják a hemicellulóz–cellulóz kötéseket, és a turgor nyújtani tudja a falat (Lockhart-egyenlet: `dV/dt = φ·(P − Y)`, φ a fal nyúlékonysága, Y a folyáshatár-nyomás). A szekunder falban lignin (fenilpropanoid polimer) teszi a falat nyomásállóvá és vízzáróvá.',
        fact: 'Robert Hooke 1665-ben parafa vékony szeletében a sejtfalakat látta meg: az üres „kamrácskákról” nevezte el a sejtet (cell). Valójában tehát a legelső „sejt”, amit ember látott, csak a növényi sejtfal váza volt.'
      },
      {
        id: 'plazmodezma', z: 3, name: 'Plazmodezmák', svg: pdz, explode: [0, 0], badge: [W0[0] - 6, 372], latin: 'plasmodesmata', en: 'plasmodesmata (desmotubule, symplast)',
        what: 'Apró **csatornák**, amelyek átfúrják a sejtfalat, és a szomszédos sejtek **sejtplazmáját összekötik**. Rajtuk keresztül víz, cukrok, ionok, sőt bizonyos fehérjék és RNS-ek is átjuthatnak egyik sejtből a másikba. A növény sejtjei így egyetlen összefüggő hálózatot alkotnak. Az állati sejtekben a hasonló feladatot a **réskapcsolatok** látják el, de azok egészen másképp épülnek fel.',
        madeOf: 'A csatornát a két szomszédos sejt **közös sejthártyája** béleli ki (a rajzon rózsaszín). A közepén egy vékony, összenyomott **ER-csövecske** (dezmotubulus, kék vonal) fut át, amely a két sejt endoplazmatikus retikulumát köti össze. Átmérőjük csak néhányszor tíz nanométer.',
        how: 'A legtöbb plazmodezma már **sejtosztódáskor** kialakul: az épülő sejtlemezbe beszorulnak az ER csövecskéi, és körülöttük nyílás marad. Később a meglévő falakon át is fúródhatnak újak. A növény a nyílásukat szabályozza: **kallóz** nevű cukorpolimer lerakásával szűkíteni vagy el is zárni tudja őket, például vírusfertőzéskor.',
        uni: 'A plazmodezmák a **szimplasztot** alkotják (az összekapcsolt protoplasztok folytonos rendszerét), szemben az **apoplaszttal** (sejtfalak és sejtközötti terek). Átmérőjük tipikusan kb. 20–40 nm; az átengedési határ (SEL, size exclusion limit) normál állapotban kb. 1 kDa, de egyes fehérjék (pl. transzkripciós faktorok, vírusok **mozgási fehérjéi**) tágítani tudják. A nyílást a nyakrészben lerakódó **kallóz** (β-1,3-glükán) szabályozza. Leírásuk Eduard Tangl nevéhez fűződik (1879), a nevet Eduard Strasburger adta (1901).',
        fact: 'A növényi vírusok egy része azért tud sejtről sejtre terjedni, mert olyan „mozgási fehérjét” termel, amely kitágítja a plazmodezmákat.'
      },
      {
        id: 'sejthartya', z: 4, name: 'Sejthártya', svg: mem, explode: [0, 0], badge: [M[2] - 4, 250], latin: 'plasmalemma (membrana cellularis)', en: 'plasma membrane', link: 'sejt',
        lesson: 'biologia/sejt', terms: ['kemia-bsc/ozmozis', 'szerves-kemia/lipid'],
        what: 'A sejtfal belső oldalára simuló vékony **hártya**, amely ugyanúgy **válogat**, mint az állati sejtben: egyes anyagokat átenged, másokat nem (féligáteresztő). A sejtfal szinte mindent átenged, ezért a növényi sejtben is a sejthártya dönti el, mi jut be és mi nem. Vízfelvételkor a sejtfalhoz préselődik; ha a sejt vizet veszít, elválik a faltól (**plazmolízis**).',
        madeOf: '**Foszfolipid kettős rétegből**, beágyazott **fehérjékkel** (csatornák, pumpák, receptorok). A növényi sejthártyában a koleszterin helyett más szterolok vannak, és sok benne a **vízcsatorna** (akvaporin) és a protonokat kipumpáló **H⁺-ATPáz**.',
        how: 'A foszfolipidek vízben maguktól kettős réteggé rendeződnek. A hártya új anyagai az ER-ben készülnek, és a Golgiról lefűződő hólyagok viszik a felszínre: beleolvadva a hártya részévé válnak. Ugyanezek a hólyagok viszik ki a sejtfal anyagait (pektint, hemicellulózt) is.',
        uni: 'A növényi plazmalemma elsődleges aktív transzportere a **P-típusú H⁺-ATPáz** (az állati Na⁺/K⁺-ATPáz helyett): −120… −200 mV membránpotenciált és kb. 2 pH-egységnyi gradienst tart fenn, ez hajtja a H⁺-kotranszportereket (szacharóz, nitrát, aminosavak). A vízáramot a **vízpotenciál** különbsége hajtja: `Ψ = Ψ_s + Ψ_p` (ozmotikus + nyomáspotenciál); az akvaporinok (PIP) a membrán hidraulikus vezetőképességét nagyságrendekkel növelik.',
        fact: 'Ha egy hagyma bőrszövetét tömény sóoldatba teszed, mikroszkóppal látod, ahogy a sejthártya a sejttartalommal együtt elválik a faltól: ez a plazmolízis.'
      },
      {
        id: 'sejtplazma', z: 0, name: 'Sejtplazma (citoplazma)', svg: cyto, explode: [0, 0], badge: [520, 100], latin: 'cytoplasma (cytosolum)', en: 'cytoplasm, cytosol',
        what: 'A sejthártyán belüli kocsonyás anyag, amelyben a sejtalkotók „úsznak”. A növényi sejtben gyakran csak **vékony réteg** a fal mentén, mert a középső részt a vakuólum foglalja el. Itt zajlik a cukorlebontás első szakasza, sok fehérje elkészülése, és ez szállítja a sejtalkotókat. Élő növényi sejtben a citoplazma látványosan **körbeáramlik** (citoplazma-áramlás), és viszi magával a színtesteket.',
        madeOf: 'Főleg **vízből** (kb. 70–80%), benne oldott ionokból, cukrokból, aminosavakból és rengeteg **enzimből**. A **sejtváz** fonalai (aktin, mikrotubulusok) hálózzák be: ezek mentén mozognak a sejtalkotók.',
        how: 'A sejt a sejthártyán át veszi fel a vizet és az ionokat; a fehérjéket a saját riboszómáin gyártja. A citoplazma-áramlást **miozin** motorfehérjék hajtják, amelyek a sejtalkotókat az aktinfonalak mentén húzzák.',
        uni: 'A növényi citoplazmában a **citoplazma-áramlás** (cyclosis) sebessége a Chara-algák óriássejtjeiben elérheti a kb. 100 µm/s-ot (miozin XI az aktinkábeleken), ami a nagy sejtekben a diffúziónál sokkal gyorsabb keverést ad. A citoszol pH-ja kb. 7,3–7,5, míg a vakuólumé és az apoplaszté savas (kb. 5–5,5): a H⁺-gradiens a másodlagos aktív transzport energiaforrása.',
        fact: 'Az átokhínár levélsejtjeiben mikroszkóppal is szépen látszik, ahogy a zöld színtestek körbe-körbe „keringenek” a sejtben.'
      },
      {
        id: 'vakuolum', z: 1, name: 'Központi vakuólum (sejtnedvűr)', svg: vac, explode: [36, 0], badge: [600, 400], latin: 'vacuola centralis (tonoplastus)', en: 'central vacuole, tonoplast, turgor pressure',
        terms: ['kemia-bsc/ozmozis', 'kemia-bsc/kolligativ'],
        what: 'Egy nagy, hártyával (**tonoplaszt**) körülvett, folyadékkal teli zsák, amely egy kifejlett növényi sejt térfogatának akár **90%-át** is kitöltheti. Vizet szív magába, és belülről a sejtfalnak feszíti a sejtet: ez a **turgor** (sejtnedvnyomás), ettől feszes a növény. Raktár is (cukrok, ionok, festékek) és „szemétlerakó” (bomlástermékek). **Az állati sejtben ilyen nagy, központi vakuólum nincs**, ott csak kis hólyagok vannak.',
        madeOf: 'A **sejtnedv** víz, benne oldott cukrok, sók, szerves savak és sokszor **színanyagok**: a cékla, a lila káposzta vagy sok virágszirom színét a vakuólumban oldott **antociánok** adják. Gyakran **kristályok** is kiválnak benne (pl. kalcium-oxalát).',
        how: 'A fiatal sejtben még sok apró vakuólum van; ahogy a sejt nő, ezek **összeolvadnak** egy naggyá. A tonoplasztban ülő pumpák ionokat és cukrokat töltenek a vakuólumba, a víz pedig **ozmózissal** utánuk áramlik. Így a sejt olcsón, „vízzel” tudja megnövelni a térfogatát.',
        uni: 'A tonoplasztban két protonpumpa működik: a **V-ATPáz** és a **V-PPáz** (pirofoszfatáz), ezek savasítják a vakuólumot (pH kb. 5, a citromé ennél is savasabb), és ez hajtja a H⁺-antiportereket (pl. Na⁺/H⁺, Ca²⁺/H⁺). A turgornyomás `Ψ_p` tipikusan kb. 0,5–1 MPa nagyságú (több bar), ezt a fal mechanikai ellenállása tartja egyensúlyban: `Ψ_w = Ψ_s + Ψ_p`. Vízvesztéskor `Ψ_p → 0` (**hervadás**, határeset a plazmolízis). A sejt így a térfogatnövekedést nagyrészt vízzel, kevés citoplazma-szintézissel oldja meg.',
        fact: 'A hervadt saláta azért lesz újra ropogós a hideg vízben, mert a sejtek vakuólumai ozmózissal visszaszívják a vizet, és a turgor helyreáll.'
      },
      {
        id: 'sejtmag', z: 6, name: 'Sejtmag', svg: nuc, explode: [-36, -12], badge: [NUC.x - 46, NUC.y + 40], latin: 'nucleus (involucrum nucleare, nucleolus)', en: 'nucleus, nuclear envelope, nucleolus', link: 'dns',
        lesson: 'biologia/genetika', terms: ['msc-molbio-farma/transzkripcio', 'szerves-kemia/nukleotid'],
        what: 'A sejt **irányítóközpontja**, itt van a **DNS**, a sejt „tervrajza”. Kettős **maghártya** veszi körül, rajta pórusokkal; belül a **sejtmagvacska** (a sötét gömb) készíti a riboszómák alkatrészeit. Felépítése ugyanolyan, mint az állati sejtben, de a kifejlett növényi sejtben a vakuólum gyakran **a fal mellé szorítja**.',
        madeOf: 'Két foszfolipid hártyából (a külső az ER folytatása), magpórus-fehérjékből, a DNS-ből és a köré tekeredő **hisztonfehérjékből** (együtt: kromatin), valamint a sejtmagvacska RNS-éből és fehérjéiből.',
        how: 'A sejtmag osztódással jön létre: osztódás előtt a DNS megkettőződik, a maghártya szétesik, a kromoszómákat a **húzófonalak** két felé húzzák, majd körülöttük új maghártya épül. A növényi sejtekben nincs centriólum: a húzófonalakat a maghártya környékén szerveződő mikrotubulusok adják.',
        uni: 'A növényi genomok mérete rendkívül változatos: a lúdfű (Arabidopsis thaliana) kb. 135 Mbp, a kenyérbúza hexaploid genomja kb. 16 Gbp, ami az emberinek ötszöröse. A növényi mitózis sajátságai: a **preprofázis gyűrű** kijelöli az osztódás síkját, a centroszóma hiányzik (acentroszomális orsó), a citokinézis pedig a **fragmoplaszt** mikrotubulusai mentén a sejtlemez kiépítésével történik (nem befűződéssel).',
        fact: 'A sejtmagot Robert Brown skót botanikus írta le 1831-ben orchideák bőrszöveti sejtjeiben (a közlés 1833-ban jelent meg nyomtatásban).'
      },
      {
        id: 'er', z: 5, name: 'Endoplazmatikus retikulum (ER)', svg: er, explode: [-22, 22], badge: [246, 268], latin: 'reticulum endoplasmaticum', en: 'endoplasmic reticulum (rough and smooth ER)',
        what: 'Hártyás **csatornák és lapos zsákok** hálózata a sejtmag körül. A **durva ER**-t (kék) riboszómák borítják: itt készülnek a sejthártyába, a vakuólumba szánt és a kiválasztott fehérjék. A **sima ER** (zöldeskék) zsírokat és hártyaanyagokat gyárt. A növényi sejtben az ER-csövecskék a plazmodezmákon át a szomszédos sejtekbe is áthúzódnak.',
        madeOf: 'Egyetlen, összefüggő foszfolipid hártyából, amelynek belső tere (lumen) a sejtmag két hártyája közötti réssel folytonos. A hártyában és a lumenben enzimek és a fehérjék feltekeredését segítő **dajkafehérjék** vannak.',
        how: 'Az ER nem újonnan épül, hanem **növekszik és osztódik**: a meglévő hártyába épülnek be az új lipidek. Sejtosztódáskor szétdarabolódik, és a darabok a két utódsejtbe kerülnek.',
        uni: 'A növényi ER sajátossága az olajtestek (oleoszómák) és fehérjeraktárak képzése a magvakban, valamint az ER–plazmamembrán kontaktpontok és a dezmotubulus, amely a szimplasztban az ER-t is folytonossá teszi. A kortikális ER hálózatát az aktin–miozin XI rendszer folyamatosan átrendezi. A fehérjék transzlokációja a Sec61-csatornán át, glikozilálásuk és minőségellenőrzésük (kalnexin/kalretikulin ciklus) az állati sejtekével megegyező.',
        fact: 'Az olajos magvak (napraforgó, repce) olaját apró „olajtestek” tárolják, amelyek az ER hártyájából fűződnek le.'
      },
      {
        id: 'riboszoma', z: 7, name: 'Riboszómák', svg: ribo, explode: [-22, 22], badge: [214, 112], latin: 'ribosoma (80S)', en: 'ribosomes (80S cytosolic; 70S in plastids and mitochondria)',
        terms: ['msc-molbio-farma/transzlacio', 'szerves-kemia/peptidkotes'],
        what: 'Parányi **fehérjegyárak**: az mRNS „receptje” alapján aminosavakból fehérjeláncot raknak össze. Egy részük szabadon úszik a citoplazmában, más részük a durva ER-hez tapad. A rajzon apró kék pöttyök; valójában csak elektronmikroszkóppal láthatók.',
        madeOf: '**Riboszomális RNS-ből** és fehérjékből álló két alegységből (egy nagyobb és egy kisebb). Érdekesség: a színtestekben és a mitokondriumokban **saját, kisebb** riboszómák is vannak, amelyek a baktériumokéra hasonlítanak.',
        how: 'Alegységeik a **sejtmagvacskában** állnak össze, és a magpórusokon át jutnak ki a citoplazmába. Ott, amikor egy mRNS-hez kapcsolódnak, a két alegység egyesül, és megkezdődik a fehérje „összefűzése”.',
        uni: 'A citoszolikus riboszóma **80S** (60S + 40S), a plasztiszok és mitokondriumok riboszómái **70S** típusúak (50S + 30S), ami az **endoszimbiózis** egyik bizonyítéka. Ezért gátolják egyes baktériumellenes antibiotikumok (pl. kloramfenikol, linkomicin) a színtestek fehérjeszintézisét is. A peptidkötés kialakítását a nagy alegység rRNS-e katalizálja (a riboszóma **ribozim**).',
        fact: 'A kloroplasztisz saját riboszómái jobban hasonlítanak a cianobaktériumokéra, mint a saját sejtjük többi riboszómájára.'
      },
      {
        id: 'golgi', z: 5, name: 'Golgi-készülék', svg: golgi, explode: [24, 18], badge: [GX + 58, GY - 6], latin: 'apparatus golgiensis (dictyosoma)', en: 'Golgi apparatus (dictyosomes)',
        what: 'Lapos, egymásra rakott hártyazsákok (**ciszternák**) halma: a sejt **csomagoló- és szállítóüzeme**. Az ER-ből érkező fehérjéket átalakítja, „címkével” látja el, és hólyagokba csomagolva elküldi rendeltetési helyükre. A növényi sejtben van egy különleges feladata is: ez gyártja a **sejtfal** pektinjét és hemicellulózát.',
        madeOf: 'Foszfolipid hártyából álló ciszternákból és a róluk lefűződő **hólyagokból** (a rajzon sárga körök). A növényi sejtben gyakran **sok kis Golgi-halom** (diktioszóma) van szétszórva, nem egyetlen nagy, mint az állati sejtekben.',
        how: 'Az ER-ről lefűződő hólyagok a Golgi fogadó oldalán beleolvadnak a ciszternákba; az anyag ciszternáról ciszternára halad, majd a túloldalon új hólyagokba csomagolva távozik. A ciszternák így folyamatosan megújulnak.',
        uni: 'A növényi Golgi-halmok mobilisak: az aktinfonalakon „siklanak” a kortikális ER mentén. Fő bioszintetikus feladatuk a sejtfal **mátrixpoliszacharidjainak** (pektinek: homogalakturonán, ramnogalakturonán; xiloglükán) szintézise glikozil-transzferázokkal, és a glikoproteinek N-glikánjainak módosítása. Sejtosztódáskor a Golgi-hólyagok a **fragmoplaszt** mentén összeolvadva építik a sejtlemezt. A cellulózt viszont nem a Golgi, hanem a plazmamembrán cellulózszintáz-komplexei gyártják.',
        fact: 'Camillo Golgi olasz orvos 1898-ban írta le idegsejtekben a róla elnevezett készüléket; 1906-ban orvosi Nobel-díjat kapott (Ramón y Cajallal megosztva).'
      },
      {
        id: 'mitokondrium', z: 6, name: 'Mitokondriumok', svg: mitos, explode: [-10, 30], badge: [236, 318], latin: 'mitochondrium', en: 'mitochondria (cellular respiration)',
        lesson: 'biologia/sejt',
        what: 'A sejt **erőművei**: a cukor lebontásával (**sejtlégzés**) energiát termelnek a sejtnek, ATP formájában. Sokan azt hiszik, hogy a növénynek nincs rá szüksége, mert fotoszintetizál, de ez **tévhit**: a növényi sejtekben is vannak mitokondriumok, és éjjel-nappal lélegeznek. A színtest a napfény energiáját cukorba „csomagolja”, a mitokondrium pedig ebből a cukorból szabadítja fel a mindennapi energiát.',
        madeOf: '**Kettős hártyából**: a belső hártya erősen redőzött (a redők a **kriszták**, a rajzon a cikcakk vonal). Belül saját, gyűrű alakú **DNS** és saját riboszómák vannak.',
        how: 'Új mitokondrium nem a semmiből lesz: a meglévők **kettéosztódnak**, mint a baktériumok. Ez annak a nyoma, hogy ősük egykor szabadon élő baktérium volt, amelyet egy ősi sejt bekebelezett (**endoszimbiózis**).',
        uni: 'A növényi mitokondriumok elektronszállító lánca az állatiét kiegészítő utakkal bővül: **alternatív oxidáz** (AOX, cianidrezisztens légzés) és a mátrixon kívüli NAD(P)H-dehidrogenázok; ezek energiát „pazarolnak” hő formájában, de védenek a túlredukciótól. Szerepük van a **fotorespirációban** is (glicin → szerin átalakítás). Genomjuk nagy és változékony: néhány száz kbp-tól (a lúdfűé kb. 367 kbp) több Mbp-ig.',
        fact: 'A kontyvirágfélék egyes fajai virágzáskor a mitokondriumok alternatív légzésével annyi hőt termelnek, hogy virágzatuk a környezetnél több fokkal melegebb lesz, és a felszálló illat a beporzókat csalogatja.'
      },
      {
        id: 'kloroplasztisz', z: 7, name: 'Zöld színtestek (kloroplasztiszok)', svg: chls, explode: [0, -14], badge: [380, 120], latin: 'chloroplastus (thylacoidea, granum, stroma)', en: 'chloroplasts (thylakoids, grana, stroma)', link: 'level',
        lesson: 'termeszet/novenyek', terms: ['fizika-bsc/fotoeffektus', 'szerves-kemia/szenhidrat'],
        what: 'A **fotoszintézis** helyszínei: a **klorofill** nevű zöld festék segítségével elnyelik a napfényt, és energiájával a vízből és a levegő szén-dioxidjából **cukrot** készítenek, miközben **oxigén** szabadul fel. Ettől zöld a növény. **Állati sejtben nincs színtest**: az állatoknak (és nekünk) a táplálékot meg kell enniük. Egy levélsejtben jellemzően több tucat színtest van.',
        madeOf: '**Kettős hártya** veszi körül. Belül lapos, korong alakú zsákok, a **tilakoidok** vannak, amelyek pénzérme-oszlopokként **gránumokba** rendeződnek (a rajzon a sötétzöld kis oszlopok). A hártyákban ül a klorofill. A köztük lévő folyadék a **sztróma**, itt épül a cukor; a felesleg **keményítőszemként** (a rajzon a fehér folt) raktározódik. Saját gyűrű alakú DNS-e és riboszómái is vannak.',
        how: 'A színtestek, akárcsak a mitokondriumok, **osztódással** szaporodnak. A fiatal sejtekben még színtelen előszíntestek (proplasztiszok) vannak, amelyek **fény hatására** alakulnak zöld színtestté. Ezért sárgás a sötétben csírázó hajtás. Az ősük egy **cianobaktérium** volt, amelyet egy ősi sejt bekebelezett és megtartott.',
        uni: 'A fényszakasz a **tilakoidmembránban** zajlik (PSII → citokróm b₆f → PSI, kemiozmotikus ATP-szintézis), a **Calvin-ciklus** a sztrómában (RuBisCO). A színtest genomja kb. 120–160 kbp, kb. 100–120 gént kódol; fehérjéinek nagy része a sejtmagban kódolt, és a TOC/TIC importkomplexeken át jut be. Az **endoszimbionta elméletet** a színtestre Konsztantyin Merezskovszkij vetette fel (1905), a modern formájában Lynn Margulis (1967) népszerűsítette. A részletes fotoszintézis-folyamatot a **levél** modelljében találod.',
        fact: 'Egy kloroplasztisz csak kb. 5–10 µm hosszú; egy négyzetmilliméternyi levélfelület alatt több százezer is lehet belőle.'
      }
    ],
    uni: {
      text: 'A növényi sejt az eukarióta sejt alapterve, három nagy kiegészítéssel. **1. Sejtfal és turgor:** a vízmozgást a vízpotenciál írja le, `Ψ_w = Ψ_s + Ψ_p`, ahol az ozmotikus potenciál `Ψ_s ≈ −c·R·T` (van ’t Hoff), a nyomáspotenciál `Ψ_p` a fal ellenereje. A sejt addig vesz fel vizet, amíg `Ψ_w` a környezetével kiegyenlítődik; a nyomás 0,5–1 MPa nagyságrendű. A növekedés a turgor és a fal fellazítása (expanzinok, savas növekedés) egyensúlya: `dV/dt = φ·(P − Y)` (Lockhart). **2. Plasztiszok:** a kloroplasztisz cianobakteriális eredetű (primer endoszimbiózis), kettős membránnal, saját 70S riboszómával és erősen redukált genommal; a génjeinek többsége a sejtmagba vándorolt (endoszimbiotikus géntranszfer). Rokon formái: amiloplasztisz (keményítőraktár), kromoplasztisz (karotinoidok, pl. paradicsom, répa), etioplasztisz (sötétben). **3. Vakuólum:** litikus és raktározó kompartment, V-ATPáz és V-PPáz savasítja; a sejt térfogatnövekedésének fő motorja. **Kapcsolatok:** a plazmodezmák szimplasztikus utat adnak (SEL kb. 1 kDa, kallóz szabályozza), szemben az apoplasztikus úttal (falak, sejtközötti terek). **Állati sejthez képest hiányzik** jellemzően a centriólum, a lizoszómák szerepét a vakuólum veszi át, és nincs sejtfal nélküli alakváltoztató képesség (fagocitózis).',
      terms: ['kemia-bsc/ozmozis', 'kemia-bsc/kolligativ', 'szerves-kemia/szenhidrat', 'szerves-kemia/polimer', 'msc-molbio-farma/transzlacio', 'fizika-bsc/fotoeffektus']
    },
    steps: [
      { icon: '☀️', title: '1. Fény érkezik a színtestbe', text: 'A napfény átjut a sejtfalon és a sejthártyán, és eléri a **zöld színtesteket**. A tilakoidok **klorofillja** elnyeli a kék és a vörös fényt.', parts: ['kloroplasztisz', 'sejtfal'] },
      { icon: '💧', title: '2. Víz áramlik be', text: 'A szomszédos sejtekből víz érkezik, részben a **plazmodezmákon**, részben a sejtfalon és a **sejthártya** vízcsatornáin át. A **vakuólum** oldott anyagai ozmózissal szívják a vizet.', parts: ['plazmodezma', 'sejthartya', 'vakuolum'] },
      { icon: '🎈', title: '3. Turgor: feszes lesz a sejt', text: 'A megtelt **vakuólum** a sejtplazmát a **sejtfalhoz** nyomja. A fal visszatart, így nyomás (turgor) alakul ki: ettől áll egyenesen a szár és feszes a levél.', parts: ['vakuolum', 'sejtfal', 'sejtplazma'] },
      { icon: '🍬', title: '4. Cukor készül', text: 'A **színtestek** a fény energiájával a vízből és a szén-dioxidból **szőlőcukrot** készítenek, közben oxigén szabadul fel. A felesleget keményítőként raktározzák.', parts: ['kloroplasztisz'] },
      { icon: '⚡', title: '5. Energia a mindennapokra', text: 'A cukor egy része a **sejtplazmában** kezd lebomlani, majd a **mitokondriumokban** ég el oxigénnel: ATP keletkezik. A növényi sejt is lélegzik, éjjel-nappal!', parts: ['sejtplazma', 'mitokondrium'] },
      { icon: '📜', title: '6. Utasítás a sejtmagból', text: 'Ha a sejtnek új fehérje kell (pl. egy enzim vagy a sejtfal építéséhez), a **sejtmag** a megfelelő génről mRNS-másolatot küld ki a magpórusokon.', parts: ['sejtmag'] },
      { icon: '🏭', title: '7. Gyártás és csomagolás', text: 'A **riboszómák** elkészítik a fehérjét, a **durva ER** továbbítja, a **Golgi-készülék** pedig átalakítja és hólyagokba csomagolja. A Golgi a sejtfal anyagait (pektin, hemicellulóz) is itt állítja elő.', parts: ['riboszoma', 'er', 'golgi'] },
      { icon: '🚚', title: '8. Szállítás a szomszédokhoz', text: 'A hólyagok a **sejthártyába** olvadva kiürítik tartalmukat: így nő a **sejtfal**. A felesleges cukor a **plazmodezmákon** át sejtről sejtre vándorol a levélerek felé.', parts: ['sejthartya', 'sejtfal', 'plazmodezma'] }
    ],
    history: [
      { year: '1665', text: 'Robert **Hooke** a „Micrographia” című könyvében leírja a parafa szeletében látott „kamrácskákat”, és **sejtnek** (cell) nevezi őket. Valójában a halott sejtek falait látta.' },
      { year: '1831', text: 'Robert **Brown** orchideák bőrszöveti sejtjeiben leírja a **sejtmagot** (nyomtatásban 1833-ban jelent meg).' },
      { year: '1838', text: 'Anselme **Payen** francia vegyész a növényi sejtfal anyagából elkülöníti a **cellulózt** (a nevet 1839-ben kapja). Ugyanebben az évben Matthias **Schleiden** kimondja, hogy minden növény sejtekből épül fel.' },
      { year: '1839', text: 'Theodor **Schwann** kiterjeszti a gondolatot az állatokra: megszületik a **sejtelmélet**, amely szerint a növényi és az állati sejt ugyanannak az alaptervnek két változata.' },
      { year: '1879', text: 'Eduard **Tangl** leírja a szomszédos sejteket összekötő csatornákat; 1901-ben Eduard **Strasburger** nevezi el őket **plazmodezmának**.' },
      { year: '1905', text: 'Konsztantyin **Merezskovszkij** felveti, hogy a színtestek egykor önálló, a sejtbe bekebelezett **kék baktériumok** voltak (endoszimbiózis).' },
      { year: '1950-es évek', text: 'Az **elektronmikroszkóp** feltárja a színtestek tilakoidjait és gránumait, az ER-t és a plazmodezmák szerkezetét. Melvin **Calvin** és munkatársai feltérképezik a cukorkészítés körfolyamatát (Nobel-díj 1961).' },
      { year: '1967', text: 'Lynn **Margulis** részletesen kidolgozza az **endoszimbionta elméletet**; a színtestek és a mitokondriumok saját DNS-e később meggyőző bizonyítéknak bizonyul.' },
      { year: '2000', text: 'Elkészül az első növény, a **lúdfű** (Arabidopsis thaliana) teljes genomjának leírása: a növényi sejt génjeinek kutatása új korszakba lép.' }
    ],
    quiz: [
      { q: 'Az alábbiak közül melyik sejtalkotó van meg a növényi sejtben, de az állati sejtben nincs?', options: ['Sejtfal', 'Sejthártya', 'Mitokondrium', 'Riboszóma'], answer: 0, explain: 'A sejthártya, a mitokondrium és a riboszóma mindkét sejttípusban megtalálható. A cellulóz sejtfal (a színtestekkel és a nagy központi vakuólummal együtt) a növényi sejt jellegzetessége.' },
      { q: 'Miért lesz újra ropogós a hervadt saláta, ha hideg vízbe teszik?', options: ['A vakuólumok ozmózissal vizet vesznek fel, visszaáll a turgor', 'A hideg víztől a sejtfal megkeményedik és merev lesz', 'A színtestek a hideg vízben több cukrot termelnek, ettől feszes lesz', 'A sejtek gyorsan osztódni kezdenek a vízben'], answer: 0, explain: 'A vakuólum sejtnedve töményebb a víznél, ezért a víz ozmózissal beáramlik. A megtelt vakuólum a sejtfalhoz nyomja a sejtet, és ez a turgor teszi a levelet feszessé.' },
      { q: 'Igaz-e, hogy a növényi sejtnek nincs mitokondriuma, mert a színtest helyettesíti?', options: ['Nem igaz: a növényi sejtben is van mitokondrium, éjjel-nappal lélegzik', 'Igaz: a színtest éjjel-nappal ellátja a mitokondrium feladatát is, ezért az felesleges', 'Csak a gyökérsejtekben van mitokondrium, a levélsejtekben soha', 'Csak éjszaka keletkeznek mitokondriumok, nappal lebomlanak'], answer: 0, explain: 'A színtest a fény energiáját cukorba köti, a mitokondrium ebből a cukorból szabadít fel energiát (ATP). A kettő kiegészíti egymást, és a levélsejtekben is mindkettő megvan.' },
      { q: 'Mi a plazmodezmák feladata?', options: ['Átfúrják a sejtfalat, és összekötik a szomszédos sejtek plazmáját', 'A fényt nyelik el a fotoszintézishez a sejtfal közelében', 'A sejtnedvet tárolják a vakuólum mellett', 'A sejtmagot rögzítik a sejtfalhoz, hogy osztódáskor se mozduljon el'], answer: 0, explain: 'A plazmodezmák a falon átfutó, sejthártyával bélelt csatornák. Rajtuk át víz, cukrok, ionok és bizonyos fehérjék is átjutnak a szomszéd sejtbe.' },
      { q: 'Miből áll főként a növényi sejtfal?', options: ['Cellulózból', 'Keményítőből', 'Kitinből', 'Fehérjéből'], answer: 0, explain: 'A növényi sejtfal váza cellulóz: hosszú, egyenes szőlőcukorláncok kötegei, amelyeket hemicellulóz és pektin ragaszt össze. A kitin a gombák sejtfalában és a rovarok vázában van, a keményítő pedig raktározott tápanyag.' }
    ]
  });
})();
